/**
 * Video 09 master composition (1920×1080, 30 fps, silent: the mix is muxed afterwards).
 *   <V09Episode/> full episode   <V09ShotSheet/> one frame per shot   <V09Thumb/> thumbnail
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
import { smoothstep } from "../../lib/util/random";
import { getSet, type SetName } from "../v04/sets";
import { animate } from "../v04/anim";
import type { Rig } from "../v04/people";
import { Letterbox, Vignette, Flash } from "../v04/overlays";
import { MemoryTint } from "../v06/overlays";
import { SHOTS, CUTS, THUMB_GP, THUMB_BABY, THUMB2, type ActorSpec, type ShotDef } from "./shots";
import { AmberHud, InsideTag } from "./overlays";

export const V09 = { fps: 30, seconds: CUTS[CUTS.length - 1], width: 1920, height: 1080 };

const pw = (tab: [number, number][], t: number) => {
  if (t <= tab[0][0]) return tab[0][1];
  for (let i = 0; i + 1 < tab.length; i++) { const [a, va] = tab[i], [b, vb] = tab[i + 1]; if (t < b) return va + (vb - va) * ((t - a) / (b - a)); }
  return tab[tab.length - 1][1];
};
// story clock (seconds left in DAY 1). Jumps at time skips; real time in the last 10 s.
const CLOCK: [number, number][] = [[0, 86399], [16.7, 86395], [39.0, 86399], [90.9, 86340], [91.0, 82800], [118.2, 82700], [118.3, 79200], [175.3, 79000], [175.4, 72000], [200.2, 71900], [200.3, 57600],
  [263.0, 57400], [263.1, 15600], [300.9, 15400], [301.0, 4360], [352.4, 3700], [352.5, 3600], [415.2, 3300], [415.3, 600], [438.6, 500], [438.81, 10], [448.56, 0]];
const hudOn = (gt: number) => (gt >= 1.2 && gt < 16.7) || (gt >= 39.0 && gt < 448.56);

const Stage: React.FC<{ set: SetName; t: number; dur: number; def: ShotDef }> = ({ set, t, dur, def }) => {
  const { scene } = useThree();
  const S = getSet(set);
  useLayoutEffect(() => { scene.add(S.g); return () => { scene.remove(S.g); }; }, [scene, S]);
  useLayoutEffect(() => { S.reset(); def.update?.(S.h, t, dur); });
  return null;
};

const Actor: React.FC<{ spec: ActorSpec; t: number }> = ({ spec, t }) => {
  const { scene } = useThree();
  const a = useMemo(() => { const rig = spec.build(); spec.attach?.(rig); const mover = new THREE.Group(); mover.add(rig.root); return { rig, mover }; }, [spec]);
  useLayoutEffect(() => { scene.add(a.mover); return () => { scene.remove(a.mover); a.rig.dispose(); }; }, [scene, a]);
  useLayoutEffect(() => {
    const at = typeof spec.at === "function" ? spec.at(t) : spec.at;
    a.mover.position.set(at.x, at.y ?? 0, at.z); a.mover.rotation.set(0, at.yaw, 0);
    animate(a.rig as Rig, spec.perf, t);
  });
  return null;
};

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

export const ShotView: React.FC<{ idx: number; t: number; def?: ShotDef }> = ({ idx, t, def }) => {
  const s = def ?? SHOTS[idx], dur = def ? 5 : CUTS[idx + 1] - CUTS[idx];
  const sat = s.sat ?? 1;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070d" }}>
      <AbsoluteFill style={{ filter: sat < 1 ? `saturate(${sat})` : undefined }}><Scene3D s={s} t={t} dur={dur} k={String(idx)} /></AbsoluteFill>
      {s.memory && <MemoryTint />}
      <Vignette />
      {s.inside && <InsideTag t={t} />}
      <AbsoluteFill>{s.ov?.(t, dur)}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const shotAt = (gt: number) => { let i = 0; while (i + 1 < SHOTS.length && gt >= CUTS[i + 1]) i++; return i; };
const KEYWORDS = ["grandchild", "you.", "Max.", "D.", "stone", "scream.", "Hale.", "grandpa?", "drones", "twenty eighty six.", "daughter.", "S O S,", "gas.", "patch.", "yourself.", "Cubs.", "raincoat.", "Yet.", "crib.", "sixty", "Danny.", "safe.", "four words", "Dad", "twice.", "white.", "warm."];

export const V09Episode: React.FC<{ words: Word[]; clean?: boolean }> = ({ words, clean }) => {
  loadBrandFonts();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const gt = frame / fps, idx = shotAt(gt), t = gt - CUTS[idx];
  const s = SHOTS[idx];
  const enter = hudOn(gt) && !s.noHud ? smoothstep(Math.min(gt - 1.2, gt - 39.0 >= 0 ? gt - 39.0 + 1 : 9) / 0.35) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ShotView idx={idx} t={t} />
      <AmberHud remaining={pw(CLOCK, gt)} enter={enter} pulse={s.hudPulse?.(t) ?? 0} />
      <Flash k={1 - smoothstep(gt / 0.6)} color="#000" />
      <Letterbox />
      {!clean && <Subtitles words={words} keywords={KEYWORDS} style={{ fontSize: 46, bottom: 22, maxWidth: 1500 }} />}
    </AbsoluteFill>
  );
};

export const V09Loader: React.FC<{ clean?: boolean }> = ({ clean }) => {
  const [words, setWords] = React.useState<Word[] | null>(null);
  const [handle] = React.useState(() => delayRender("Loading V09 word timings"));
  React.useEffect(() => { fetch(staticFile("episodes/video09/words.json")).then((r) => r.json()).then((w) => { setWords(w); continueRender(handle); }); }, [handle]);
  return words ? <V09Episode words={words} clean={clean} /> : null;
};

export const V09ShotSheet: React.FC<{ at?: number }> = ({ at = 0.7 }) => {
  loadBrandFonts();
  const i = useCurrentFrame();
  const dur = CUTS[i + 1] - CUTS[i], t = dur * at;
  return (
    <AbsoluteFill>
      <ShotView idx={i} t={t} />
      <Letterbox />
      <div style={{ position: "absolute", left: 20, bottom: 20, font: "900 44px Nunito", color: "#E8B04A" }}>{String(i + 1).padStart(3, "0")} · {CUTS[i].toFixed(1)}s</div>
    </AbsoluteFill>
  );
};
export const V09_SHOT_COUNT = SHOTS.length;

/** YouTube thumbnail: Grandpa Max (79) | Baby Max, split face to face + "SAME PERSON?" */
export const V09Thumb: React.FC = () => {
  loadBrandFonts();
  const ink = "#1B1A1F";
  const outline = { WebkitTextStroke: `16px ${ink}`, paintOrder: "stroke fill", textShadow: `10px 10px 0 ${ink}` } as React.CSSProperties;
  const half = (def: ShotDef, left: number) => (
    <div style={{ position: "absolute", left, top: 0, width: 960, height: 1080, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -480, top: 0, width: 1920, height: 1080 }}><ShotView idx={-1} t={0.6} def={def} /></div>
    </div>
  );
  const lab = (x: number, t: string, c: string) => <div style={{ position: "absolute", left: x, bottom: 60, width: 960, textAlign: "center", font: "400 96px 'Archivo Black'", color: c, ...outline }}>{t}</div>;
  return (
    <AbsoluteFill style={{ background: "#05070d" }}>
      {half(THUMB_GP, 0)}{half(THUMB_BABY, 960)}
      <div style={{ position: "absolute", left: 952, top: 0, width: 16, height: 1080, background: "#E8B04A", boxShadow: "0 0 30px #E8B04A" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 36, textAlign: "center", font: "400 150px 'Archivo Black'", lineHeight: 1, color: "#F6F1E7", ...outline }}>
        SAME <span style={{ color: "#E8B04A" }}>PERSON?</span>
      </div>
      {lab(0, "AGE 79", "#F6F1E7")}{lab(960, "AGE 0", "#E8B04A")}
    </AbsoluteFill>
  );
};

/** YouTube thumbnail v2 (9 Dec): one night frame, Grandpa cradling Baby Max, ghost MAX behind, "HE'S ME". */
export type V09Thumb2Props = { cam: [[number, number, number], [number, number, number], number]; gpFace?: string; ghost?: { x: number; z: number; yaw: number; y?: number }; eve?: boolean; babyY?: number; textX?: number; textY?: number; size?: number };
export const V09Thumb2: React.FC<V09Thumb2Props> = (p) => {
  loadBrandFonts();
  const ink = "#1B1A1F";
  const outline = { WebkitTextStroke: `18px ${ink}`, paintOrder: "stroke fill", textShadow: `12px 12px 0 ${ink}` } as React.CSSProperties;
  const def = useMemo(() => THUMB2({ cam: p.cam, gpFace: p.gpFace, ghost: p.ghost, eve: p.eve, babyY: p.babyY }), [JSON.stringify(p)]);
  return (
    <AbsoluteFill style={{ background: "#05070d" }}>
      <ShotView idx={-1} t={0.6} def={def} />
      <div style={{ position: "absolute", left: p.textX ?? 70, top: p.textY ?? 50, font: `400 ${p.size ?? 230}px 'Archivo Black'`, lineHeight: 1, color: "#F6F1E7", ...outline }}>
        HE'S <span style={{ color: "#E8B04A" }}>ME</span>
      </div>
    </AbsoluteFill>
  );
};
