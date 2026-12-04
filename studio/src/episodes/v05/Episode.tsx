/**
 * Video 05 master composition (1920×1080, 30 fps, silent: the mix is muxed afterwards).
 *   <V05Episode/>  full episode    <V05Sheet/>  one frame per shot for contact sheets
 * LIE tags are 3D sprites parented to a character's head, so they follow the actor in every camera angle.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LightRig } from "../../lib/lighting/LightRig";
import { CameraDirector } from "../../lib/camera/CameraDirector";
import { Subtitles } from "../../lib/subtitles/Subtitles";
import type { Word } from "../../lib/subtitles/phrases";
import { loadBrandFonts } from "../../lib/util/fonts";
import { smoothstep, clamp01 } from "../../lib/util/random";
import { getSet, type SetName } from "../v04/sets";
import { animate } from "../v04/anim";
import type { Rig } from "../v04/people";
import { Letterbox, Vignette, Flash } from "../v04/overlays";
import { SHOTS, CUTS, THUMB, type ActorSpec, type ShotDef } from "./shots";
import { LieHud } from "./overlays";

export const V05 = { fps: 30, seconds: CUTS[CUTS.length - 1], width: 1920, height: 1080 };

// ------------------------------------------------------------------ LIE tag sprite
let lieTex: THREE.CanvasTexture | null = null;
function getLieTex() {
  if (lieTex) return lieTex;
  const c = document.createElement("canvas"); c.width = 512; c.height = 240;
  const g = c.getContext("2d")!;
  const r = 70, x = 20, y = 20, w = 472, h = 200;
  g.fillStyle = "#1a0b0b"; g.beginPath(); g.roundRect(x + 8, y + 10, w, h, r); g.fill();
  g.fillStyle = "#E3241B"; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.lineWidth = 12; g.strokeStyle = "#ffffff"; g.stroke();
  g.font = "900 150px Nunito, 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 14; g.strokeStyle = "#5a0a06"; g.strokeText("LIE", 256, 128); g.fillStyle = "#ffffff"; g.fillText("LIE", 256, 128);
  lieTex = new THREE.CanvasTexture(c); lieTex.colorSpace = THREE.SRGBColorSpace;
  return lieTex;
}

/** story clock (seconds left in the 24 hours) and the running lie count, both piecewise over global time */
const CLOCK: [number, number][] = [[1.2, 86399], [23.6, 86370], [23.7, 61200], [53.9, 61140], [54.0, 54000], [68.9, 53950], [69.0, 43200], [92.9, 43120], [93.0, 38700], [113.3, 38640], [113.4, 32400],
  [158.2, 32300], [158.3, 8400], [215.0, 8300], [215.1, 120], [225.7, 0]];
const LIES: [number, number][] = [[0, 0], [26.2, 1], [31.5, 2], [51.5, 3], [58.75, 3], [59.45, 33], [66.15, 34], [69.4, 34], [71.0, 212], [73.75, 213], [77.45, 214], [80.3, 215], [123.9, 216], [174.4, 217], [179.3, 218], [193.0, 219]];
const pw = (tab: [number, number][], t: number, step = false) => {
  if (t <= tab[0][0]) return tab[0][1];
  for (let i = 0; i + 1 < tab.length; i++) { const [a, va] = tab[i], [b, vb] = tab[i + 1]; if (t < b) return step ? va : va + (vb - va) * ((t - a) / (b - a)); }
  return tab[tab.length - 1][1];
};
// counts only jump on lie events except the two "fast count" ramps (30 hands, lunch)
const lieCount = (t: number) => {
  for (let i = LIES.length - 1; i >= 0; i--) if (t >= LIES[i][0]) {
    const next = LIES[i + 1]; const ramp = next && ((LIES[i][0] === 58.75) || (LIES[i][0] === 69.4));
    return Math.round(ramp ? LIES[i][1] + (next[1] - LIES[i][1]) * clamp01((t - LIES[i][0]) / (next[0] - LIES[i][0])) : LIES[i][1]);
  }
  return 0;
};
const lastLieEvent = (t: number) => { let e = -99; LIES.forEach(([a]) => { if (a <= t) e = a; }); return e; };

const Stage: React.FC<{ set: SetName; idx: number; t: number; dur: number; def?: ShotDef }> = ({ set, idx, t, dur, def }) => {
  const { scene } = useThree();
  const S = getSet(set);
  useLayoutEffect(() => { scene.add(S.g); return () => { scene.remove(S.g); }; }, [scene, S]);
  useLayoutEffect(() => { S.reset(); (def ?? SHOTS[idx]).update?.(S.h, t, dur); });
  return null;
};

const Actor: React.FC<{ spec: ActorSpec; t: number; gt: number }> = ({ spec, t, gt }) => {
  const { scene } = useThree();
  const a = useMemo(() => {
    const rig = spec.build(); spec.attach?.(rig); const mover = new THREE.Group(); mover.add(rig.root);
    let tag: THREE.Sprite | null = null;
    if (spec.lie?.length) {
      tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: getLieTex(), transparent: true, depthTest: false, depthWrite: false }));
      tag.renderOrder = 20; tag.visible = false; tag.position.set(0, 0.5, 0); rig.head.add(tag);
    }
    return { rig, mover, tag };
  }, [spec]);
  useLayoutEffect(() => { scene.add(a.mover); return () => { scene.remove(a.mover); a.tag?.material.dispose(); a.rig.dispose(); }; }, [scene, a]);
  useLayoutEffect(() => {
    const at = typeof spec.at === "function" ? spec.at(t) : spec.at;
    a.mover.position.set(at.x, at.y ?? 0, at.z); a.mover.rotation.set(0, at.yaw, 0);
    animate(a.rig as Rig, spec.perf, t);
    if (a.tag && spec.lie) {
      const m = [...spec.lie].reverse().find((l) => gt >= l.at);
      if (!m) { a.tag.visible = false; return; }
      const u = gt - m.at, k = smoothstep(u / 0.14), pop = 1 + 0.35 * Math.sin(clamp01(u / 0.32) * Math.PI);
      const big = m.big ? 1.75 : 1, sc = 0.42 * big * k * pop;
      a.tag.visible = true; a.tag.scale.set(sc, sc * 0.47, 1);
      const shake = m.big ? 0.02 * Math.sin(u * 70) * (1 - clamp01(u / 1.6)) : 0;
      a.tag.position.set(shake, (m.big ? 0.5 : 0.4) + 0.015 * Math.sin(u * 3), 0);
    }
  });
  return null;
};

export const ShotView: React.FC<{ idx: number; t: number; gt: number; def?: ShotDef }> = ({ idx, t, gt, def }) => {
  const { width, height } = useVideoConfig();
  const s = def ?? SHOTS[idx], dur = def ? 5 : CUTS[idx + 1] - CUTS[idx];
  const sat = s.sat ?? 1;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070d" }}>
      <AbsoluteFill style={{ filter: sat < 1 ? `saturate(${sat})` : undefined }}>
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 36, near: 0.03, far: 600, position: [3, 1.6, 4] }}>
          <LightRig preset={s.light} focus={s.focus ?? [0, 0, 0]} shadowSize={s.shadow ?? 8} />
          <Stage key={"set" + idx} set={s.set} idx={idx} t={t} dur={dur} def={def} />
          {(s.actors ?? []).map((a) => <Actor key={idx + a.id} spec={a} t={t} gt={gt} />)}
          <CameraDirector t={t} shots={[{ start: 0, end: dur, cam: s.cam }]} ctx={{}} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Vignette />
      <AbsoluteFill>{s.ov?.(t, dur)}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const shotAt = (gt: number) => { let i = 0; while (i + 1 < SHOTS.length && gt >= CUTS[i + 1]) i++; return i; };

const KEYWORDS = ["lie", "Lie", "Lie.", "your mom", "No tag", "face to face", "Thirty lies", "popcorn", "biggest lie", "Danny Hale", "best student", "say nothing", "which month", "before you were born", "your own head", "December twenty fourth", "I made him go", "never comes", "no face", "meets his dad"];

export const V05Episode: React.FC<{ words: Word[]; clean?: boolean }> = ({ words, clean }) => {
  loadBrandFonts();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const gt = frame / fps, idx = shotAt(gt), t = gt - CUTS[idx];
  const endCard = idx === SHOTS.length - 1;
  const enter = gt < 1.2 ? 0 : smoothstep((gt - 1.2) / 0.35) * (1 - smoothstep((gt - 225.2) / 0.5));
  const ev = lastLieEvent(gt), bump = 1 - smoothstep((gt - ev) / 0.35);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ShotView idx={idx} t={t} gt={gt} />
      {!endCard && <LieHud gt={gt} lies={lieCount(gt)} remaining={pw(CLOCK, gt)} enter={enter} bump={ev > 0 ? bump : 0} />}
      <Flash k={1 - smoothstep(gt / 0.6)} color="#000" />
      <Letterbox />
      {!clean && <Subtitles words={words} keywords={KEYWORDS} style={{ fontSize: 46, bottom: 22, maxWidth: 1500 }} />}
    </AbsoluteFill>
  );
};

export const V05Loader: React.FC<{ clean?: boolean }> = ({ clean }) => {
  const [words, setWords] = React.useState<Word[] | null>(null);
  const [handle] = React.useState(() => delayRender("Loading V05 word timings"));
  React.useEffect(() => { fetch(staticFile("episodes/video05/words.json")).then((r) => r.json()).then((w) => { setWords(w); continueRender(handle); }); }, [handle]);
  return words ? <V05Episode words={words} clean={clean} /> : null;
};

/** contact sheet: frame i = shot i at fraction `at` of its length */
export const V05Sheet: React.FC<{ at?: number }> = ({ at = 0.7 }) => {
  loadBrandFonts();
  const i = useCurrentFrame();
  const dur = CUTS[i + 1] - CUTS[i], t = dur * at;
  return (
    <AbsoluteFill>
      <ShotView idx={i} t={t} gt={CUTS[i] + t} />
      <Letterbox />
      <div style={{ position: "absolute", left: 20, bottom: 20, font: "900 44px Nunito", color: "#E8B04A" }}>{String(i + 1).padStart(2, "0")} · {CUTS[i].toFixed(1)}s</div>
    </AbsoluteFill>
  );
};
export const V05_SHOT_COUNT = SHOTS.length;

export const V05Thumb: React.FC = () => {
  loadBrandFonts();
  const ink = "#1B1A1F";
  const outline = { WebkitTextStroke: `18px ${ink}`, paintOrder: "stroke fill", textShadow: `12px 12px 0 ${ink}` } as React.CSSProperties;
  return (
    <AbsoluteFill>
      <ShotView idx={-1} t={1.5} gt={1.0} def={THUMB} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,7,13,.78) 0%, rgba(5,7,13,.4) 30%, rgba(5,7,13,0) 48%)" }} />
      <div style={{ position: "absolute", left: 56, top: 150, font: "400 175px 'Archivo Black'", color: "#F6F1E7", lineHeight: 0.95, ...outline }}>MOM</div>
      <div style={{ position: "absolute", left: 56, top: 330, font: "400 175px 'Archivo Black'", color: "#ff4a3d", lineHeight: 0.95, ...outline }}>LIED?</div>
    </AbsoluteFill>
  );
};
