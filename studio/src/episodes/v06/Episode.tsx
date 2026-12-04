/**
 * Video 06 master composition (1920×1080, 30 fps, silent: the mix is muxed afterwards).
 *   <V06Episode/>  full episode    <V06Sheet/>  one frame per shot for contact sheets
 * New vs V05: split-screen shots (def.split = right half), blush on any actor, pink LINK HUD.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LightRig } from "../../lib/lighting/LightRig";
import { CameraDirector } from "../../lib/camera/CameraDirector";
import type { CamPreset } from "../../lib/camera/rig";
import { Subtitles } from "../../lib/subtitles/Subtitles";
import type { Word } from "../../lib/subtitles/phrases";
import { loadBrandFonts } from "../../lib/util/fonts";
import { smoothstep, clamp01 } from "../../lib/util/random";
import { getSet, type SetName } from "../v04/sets";
import { animate } from "../v04/anim";
import type { Rig } from "../v04/people";
import { Letterbox, Vignette, Flash } from "../v04/overlays";
import { SHOTS, CUTS, THUMB, type ActorSpec, type ShotDef } from "./shots";
import { LinkHud, SplitLabels, PINK } from "./overlays";

export const V06 = { fps: 30, seconds: CUTS[CUTS.length - 1], width: 1920, height: 1080 };

/** HUD state over global time */
const pw = (tab: [number, number][], t: number) => {
  if (t <= tab[0][0]) return tab[0][1];
  for (let i = 0; i + 1 < tab.length; i++) { const [a, va] = tab[i], [b, vb] = tab[i + 1]; if (t < b) return va + (vb - va) * ((t - a) / (b - a)); }
  return tab[tab.length - 1][1];
};
// story clock: midnight at 1.2 s; jumps at time cards; real-time minute at the end (549.75 → 577.71)
const CLOCK: [number, number][] = [[1.2, 86399], [12.0, 86390], [12.1, 86395], [48.9, 86380], [49.0, 61080], [85.9, 61000], [86.0, 59400], [155.8, 59300], [155.9, 54000], [211.7, 53900], [211.8, 43200],
  [271.9, 43100], [272.0, 36000], [370.8, 35900], [370.9, 22000], [414.9, 21950], [415.0, 5400], [438.4, 5300], [438.5, 4380], [549.6, 4300], [549.75, 60], [577.71, 0]];
const SECOND: [number, number][] = [[462.3, 0], [462.6, 0.03], [481.0, 0.03], [488, 0.09], [496, 0.21], [503, 0.34], [700, 0.34]];
const noraLevel = (gt: number) => (gt < 577.71 ? 1 : Math.max(0, 1 - (gt - 577.71) / 1.6));

const Stage: React.FC<{ set: SetName; t: number; dur: number; def: ShotDef }> = ({ set, t, dur, def }) => {
  const { scene } = useThree();
  const S = getSet(set);
  useLayoutEffect(() => { scene.add(S.g); return () => { scene.remove(S.g); }; }, [scene, S]);
  useLayoutEffect(() => { S.reset(); def.update?.(S.h, t, dur); });
  return null;
};

const Actor: React.FC<{ spec: ActorSpec; t: number }> = ({ spec, t }) => {
  const { scene } = useThree();
  const a = useMemo(() => {
    const rig = spec.build(); spec.attach?.(rig); const mover = new THREE.Group(); mover.add(rig.root);
    let cheeks: THREE.Mesh[] = [];
    if (spec.blush) {
      const m = new THREE.MeshBasicMaterial({ color: 0xff4f8a, transparent: true, opacity: 0, depthWrite: false });
      cheeks = [-1, 1].map((s) => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 10), m); c.scale.set(1, 0.6, 0.3); c.position.set(0.15 * s, -0.06, 0.225); c.rotation.y = 0.5 * s; rig.head.add(c); return c; });
    }
    return { rig, mover, cheeks };
  }, [spec]);
  useLayoutEffect(() => { scene.add(a.mover); return () => { scene.remove(a.mover); a.rig.dispose(); }; }, [scene, a]);
  useLayoutEffect(() => {
    const at = typeof spec.at === "function" ? spec.at(t) : spec.at;
    a.mover.position.set(at.x, at.y ?? 0, at.z); a.mover.rotation.set(0, at.yaw, 0);
    animate(a.rig as Rig, spec.perf, t);
    if (a.cheeks.length && spec.blush) (a.cheeks[0].material as THREE.MeshBasicMaterial).opacity = 0.85 * clamp01(spec.blush(t));
  });
  return null;
};

/** keeps close-ups at a readable distance (>= MIN_D from the look point), unless the shot is a macro insert */
const MIN_D = 2.0;
const clampCam = (c: CamPreset): CamPreset => (t, u, ctx) => {
  const p = c(t, u, ctx); const d = p.pos.distanceTo(p.look);
  if (d >= MIN_D) return p;
  const dir = p.pos.clone().sub(p.look).normalize();
  return { ...p, pos: p.look.clone().add(dir.multiplyScalar(MIN_D)) };
};

const Scene3D: React.FC<{ s: ShotDef; t: number; dur: number; k: string }> = ({ s, t, dur, k }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 36, near: 0.03, far: 600, position: [3, 1.6, 4] }}>
      <LightRig preset={s.light} focus={s.focus ?? [0, 0, 0]} shadowSize={s.shadow ?? 8} />
      <Stage key={"set" + k} set={s.set} t={t} dur={dur} def={s} />
      {(s.actors ?? []).map((a) => <Actor key={k + a.id} spec={a} t={t} />)}
      <CameraDirector t={t} shots={[{ start: 0, end: dur, cam: s.macro ? s.cam : clampCam(s.cam) }]} ctx={{}} />
    </ThreeCanvas>
  );
};

export const ShotView: React.FC<{ idx: number; t: number; gt: number; def?: ShotDef }> = ({ idx, t, def }) => {
  const s = def ?? SHOTS[idx], dur = def ? 5 : CUTS[idx + 1] - CUTS[idx];
  const sat = s.sat ?? 1;
  const filt = sat < 1 ? `saturate(${sat})` : undefined;
  if (s.split) {
    // two half-width windows onto two full-frame renders; each scene's subject should sit in the middle of its frame
    const half = (d: ShotDef, side: "l" | "r") => (
      <div style={{ position: "absolute", top: 0, bottom: 0, left: side === "l" ? 0 : 960, width: 960, overflow: "hidden", filter: (d.sat ?? 1) < 1 ? `saturate(${d.sat})` : undefined }}>
        <div style={{ position: "absolute", left: -480, top: 0, width: 1920, height: 1080 }}><Scene3D s={d} t={t} dur={dur} k={idx + side} /></div>
      </div>
    );
    return (
      <AbsoluteFill style={{ backgroundColor: "#05070d" }}>
        {half(s, "l")}{half(s.split, "r")}
        <Vignette />
        <SplitLabels left={s.splitLabels?.[0] ?? "MAX"} right={s.splitLabels?.[1] ?? "NORA"} />
        <AbsoluteFill>{s.ov?.(t, dur)}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070d" }}>
      <AbsoluteFill style={{ filter: filt }}><Scene3D s={s} t={t} dur={dur} k={String(idx)} /></AbsoluteFill>
      <Vignette />
      <AbsoluteFill>{s.ov?.(t, dur)}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const shotAt = (gt: number) => { let i = 0; while (i + 1 < SHOTS.length && gt >= CUTS[i + 1]) i++; return i; };

const KEYWORDS = ["Nora", "Nora.", "feels", "everything", "pink", "stone", "pinch", "It's you.", "warm", "heavy", "sand", "heartbeat", "Dad?", "sorry", "yes.", "lucky", "midnight", "Christmas Eve", "her", "you."];

export const V06Episode: React.FC<{ words: Word[]; clean?: boolean }> = ({ words, clean }) => {
  loadBrandFonts();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const gt = frame / fps, idx = shotAt(gt), t = gt - CUTS[idx];
  const s = SHOTS[idx];
  const endCard = idx === SHOTS.length - 1;
  const enter = (gt < 1.2 ? 0 : smoothstep((gt - 1.2) / 0.35)) * (endCard ? 0 : 1) * (s.noHud ? 0 : 1);
  const second = gt >= 462.3 ? pw(SECOND, gt) : null;
  const flicker = gt > 549.75 && gt < 577.71 ? 1 : 0;
  const dim = smoothstep((gt - 346) / 1.5) * (1 - smoothstep((gt - 361) / 1.5));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ShotView idx={idx} t={t} gt={gt} />
      <LinkHud nora={noraLevel(gt)} second={second} remaining={pw(CLOCK, gt)} enter={enter} flicker={flicker} pulse={s.hudPulse?.(t) ?? 0} dim={dim} />
      <Flash k={1 - smoothstep(gt / 0.6)} color="#000" />
      <Letterbox />
      {!clean && <Subtitles words={words} keywords={KEYWORDS} style={{ fontSize: 46, bottom: 22, maxWidth: 1500 }} />}
    </AbsoluteFill>
  );
};

export const V06Loader: React.FC<{ clean?: boolean }> = ({ clean }) => {
  const [words, setWords] = React.useState<Word[] | null>(null);
  const [handle] = React.useState(() => delayRender("Loading V06 word timings"));
  React.useEffect(() => { fetch(staticFile("episodes/video06/words.json")).then((r) => r.json()).then((w) => { setWords(w); continueRender(handle); }); }, [handle]);
  return words ? <V06Episode words={words} clean={clean} /> : null;
};

/** contact sheet: frame i = shot i at fraction `at` of its length */
export const V06Sheet: React.FC<{ at?: number }> = ({ at = 0.7 }) => {
  loadBrandFonts();
  const i = useCurrentFrame();
  const dur = CUTS[i + 1] - CUTS[i], t = dur * at;
  return (
    <AbsoluteFill>
      <ShotView idx={i} t={t} gt={CUTS[i] + t} />
      <Letterbox />
      <div style={{ position: "absolute", left: 20, bottom: 20, font: "900 44px Nunito", color: "#E8B04A" }}>{String(i + 1).padStart(3, "0")} · {CUTS[i].toFixed(1)}s</div>
    </AbsoluteFill>
  );
};
export const V06_SHOT_COUNT = SHOTS.length;

/** YouTube thumbnail: split close-ups + "SHE FEELS IT" */
export const V06Thumb: React.FC = () => {
  loadBrandFonts();
  const ink = "#1B1A1F";
  const outline = { WebkitTextStroke: `18px ${ink}`, paintOrder: "stroke fill", textShadow: `12px 12px 0 ${ink}` } as React.CSSProperties;
  return (
    <AbsoluteFill>
      <ShotView idx={-1} t={0.6} gt={1.0} def={THUMB} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,13,.7) 0%, rgba(5,7,13,.25) 26%, rgba(5,7,13,0) 40%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", font: "400 170px 'Archivo Black'", lineHeight: 1, color: "#F6F1E7", ...outline }}>
        SHE <span style={{ color: PINK }}>FEELS</span> IT
      </div>
      <div style={{ position: "absolute", left: 960 - 70, top: 620, width: 140, height: 140, borderRadius: 70, background: ink, border: `8px solid ${PINK}`, boxShadow: `0 0 40px ${PINK}`, display: "flex", alignItems: "center", justifyContent: "center", font: "900 84px Nunito", color: PINK }}>♥</div>
    </AbsoluteFill>
  );
};
