/**
 * Video 04 master composition (1920×1080, 30 fps, silent video: the mix is muxed by mix.py).
 *   <V04Episode/>  full episode
 *   <V04Sheet/>    one frame per shot (mid-shot) for contact-sheet review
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
import { getSet, type SetName } from "./sets";
import { animate } from "./anim";
import type { Rig } from "./people";
import { SHOTS, CUTS, THUMB, type ActorSpec, type ShotDef } from "./shots";
import { Letterbox, Vignette, IqHud, Flash, LETTERBOX } from "./overlays";

export const V04 = { fps: 30, seconds: CUTS[CUTS.length - 1], width: 1920, height: 1080 };
const MIDNIGHT = 218.62;

/** story clock: global time → seconds of IQ remaining (piecewise linear) */
const CLOCK: [number, number][] = [
  [1.2, 86399], [27.9, 86372], [28.0, 86400 - 47 * 60], [42.9, 86400 - 52 * 60], [43.2, 61200], [60.9, 61160], [61.0, 54000], [82.1, 53940],
  [82.2, 43200], [100.8, 43160], [100.9, 38700], [114.2, 38640], [114.3, 36000], [136.0, 35800], [136.1, 28800], [144.0, 28740],
  [144.1, 19800], [162.4, 19700], [162.5, 13800], [210.5, 300], [210.62, 299], [215.3, 295], [215.34, 10], [216.44, 3], [217.12, 2], [217.80, 1], [MIDNIGHT, 0],
];
function remainingAt(t: number) {
  if (t <= CLOCK[0][0]) return CLOCK[0][1];
  for (let i = 0; i + 1 < CLOCK.length; i++) { const [a, va] = CLOCK[i], [b, vb] = CLOCK[i + 1]; if (t < b) return va + (vb - va) * ((t - a) / (b - a)); }
  return 0;
}

const Stage: React.FC<{ set: SetName; idx: number; t: number; dur: number; def?: ShotDef }> = ({ set, idx, t, dur, def }) => {
  const { scene } = useThree();
  const S = getSet(set);
  useLayoutEffect(() => { scene.add(S.g); return () => { scene.remove(S.g); }; }, [scene, S]);
  useLayoutEffect(() => { S.reset(); (def ?? SHOTS[idx]).update?.(S.h, t, dur); });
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
          {(s.actors ?? []).map((a) => <Actor key={idx + a.id} spec={a} t={t} />)}
          <CameraDirector t={t} shots={[{ start: 0, end: dur, cam: s.cam }]} ctx={{}} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Vignette />
      <AbsoluteFill>{s.ov?.(t, dur)}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const shotAt = (gt: number) => { let i = 0; while (i + 1 < SHOTS.length && gt >= CUTS[i + 1]) i++; return i; };

const KEYWORDS = ["infinite IQ", "midnight", "Forever", "shorthand", "FINAL", "nine seconds", "lonely", "eleven moves", "twice", "hot", "spirals", "message", "addressed to you", "December twenty fourth", "five minutes", "single word", "Don't go alone", "come alone"];

export const V04Episode: React.FC<{ words: Word[]; clean?: boolean }> = ({ words, clean }) => {
  loadBrandFonts();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const gt = frame / fps, idx = shotAt(gt), t = gt - CUTS[idx];
  const rem = remainingAt(gt);
  const mode = gt < 1.2 ? "off" : gt < MIDNIGHT ? "inf" : gt < 224 ? "max" : "off";
  const enter = mode === "inf" ? smoothstep((gt - 1.2) / 0.35) : mode === "max" ? 1 - smoothstep((gt - 223) / 0.6) : 0;
  const glitch = (gt > 144 && gt < 154) || (gt > 214 && gt < MIDNIGHT) ? 1 : 0;
  const flash = gt >= MIDNIGHT - 0.04 ? 1 - smoothstep((gt - MIDNIGHT) / 0.9) : 0;
  const endCard = idx === SHOTS.length - 1;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ShotView idx={idx} t={t} gt={gt} />
      {!endCard && <IqHud gt={gt} remaining={rem} mode={mode} glitch={glitch} red={rem < 310 && mode === "inf"} enter={enter} />}
      <Flash k={flash} />
      <Flash k={1 - smoothstep(gt / 0.6)} color="#000" />
      <Letterbox />
      {!clean && <Subtitles words={words} keywords={KEYWORDS} style={{ fontSize: 46, bottom: 22, maxWidth: 1500 }} />}
    </AbsoluteFill>
  );
};

export const V04Loader: React.FC<{ clean?: boolean }> = ({ clean }) => {
  const [words, setWords] = React.useState<Word[] | null>(null);
  const [handle] = React.useState(() => delayRender("Loading V04 word timings"));
  React.useEffect(() => { fetch(staticFile("episodes/video04/words.json")).then((r) => r.json()).then((w) => { setWords(w); continueRender(handle); }); }, [handle]);
  return words ? <V04Episode words={words} clean={clean} /> : null;
};

/** contact sheet: frame i = middle of shot i (+ an optional offset fraction via props) */
export const V04Sheet: React.FC<{ at?: number }> = ({ at = 0.55 }) => {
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
/** YouTube thumbnail (render as a still at 1920x1080, downscale to 1280x720) */
export const V04Thumb: React.FC = () => {
  loadBrandFonts();
  const ink = "#1B1A1F";
  const outline = { WebkitTextStroke: `16px ${ink}`, paintOrder: "stroke fill", textShadow: `12px 12px 0 ${ink}` } as React.CSSProperties;
  return (
    <AbsoluteFill>
      <ShotView idx={-1} t={1.5} gt={0} def={THUMB} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,7,13,.72) 0%, rgba(5,7,13,.35) 38%, rgba(5,7,13,0) 55%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 900px 600px at 420px 420px, rgba(232,176,74,.22), rgba(232,176,74,0) 70%)" }} />
      <div style={{ position: "absolute", left: 80, top: 120, font: "400 300px 'Archivo Black'", color: "#E8B04A", lineHeight: 0.95, ...outline }}>IQ:</div>
      <svg style={{ position: "absolute", left: 560, top: 150, width: 400, height: 260, overflow: "visible" }} viewBox="0 0 400 260">
        <path d="M200 130 C150 40, 40 40, 40 130 C40 220, 150 220, 200 130 C250 40, 360 40, 360 130 C360 220, 250 220, 200 130 Z" transform="translate(12 12)" fill="none" stroke="#1B1A1F" strokeWidth={96} strokeLinejoin="round" />
        <path d="M200 130 C150 40, 40 40, 40 130 C40 220, 150 220, 200 130 C250 40, 360 40, 360 130 C360 220, 250 220, 200 130 Z" fill="none" stroke="#1B1A1F" strokeWidth={96} strokeLinejoin="round" />
        <path d="M200 130 C150 40, 40 40, 40 130 C40 220, 150 220, 200 130 C250 40, 360 40, 360 130 C360 220, 250 220, 200 130 Z" fill="none" stroke="#E8B04A" strokeWidth={62} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 96, top: 560, padding: "18px 40px", borderRadius: 26, background: ink, border: "8px solid #ff4d3d",
        font: "700 150px 'JetBrains Mono', 'Consolas', monospace", color: "#ff4d3d", letterSpacing: 4, boxShadow: "12px 12px 0 rgba(0,0,0,.5)" }}>00:00:03</div>
    </AbsoluteFill>
  );
};
export const V04_SHOT_COUNT = SHOTS.length;
void LETTERBOX; void clamp01;
