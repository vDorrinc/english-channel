/**
 * Video 08 master composition (1920×1080, 30 fps, silent: the mix is muxed afterwards).
 *   <V08Loader/> full episode   <V08ShotSheet/> one frame per shot
 * Wish tags: 3D sprites placed above each actor's head every frame (they follow the camera).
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
import { animate } from "../v04/anim";
import type { Rig } from "../v04/people";
import { Letterbox, Vignette, Flash } from "../v04/overlays";
import { MemoryTint } from "../v06/overlays";
import { getSet7, tagTexture, morph, scramble } from "../v07/world";
import { SHOTS, CUTS, END, THUMB8B, type ActorSpec, type ShotDef, type WishTag, type PropSpec } from "./shots";
import { BlueHud } from "./overlays";

export const V08 = { fps: 30, seconds: END, width: 1920, height: 1080 };

const pw = (tab: [number, number][], t: number) => {
  if (t <= tab[0][0]) return tab[0][1];
  for (let i = 0; i + 1 < tab.length; i++) { const [a, va] = tab[i], [b, vb] = tab[i + 1]; if (t < b) return va + (vb - va) * ((t - a) / (b - a)); }
  return tab[tab.length - 1][1];
};
// story clock (seconds left until midnight) and sentences that came true. Jumps at time skips.
import { CLOCK, WORDS, HUD_ON } from "./shots";
const hudOn = HUD_ON;

/** the text a wish tag shows at time t */
function tagText(tg: WishTag, t: number) {
  if (tg.scr && t >= tg.scr[0] && t < tg.scr[1]) return scramble(tg.text.length, t);
  if (tg.scr && t >= tg.scr[1] && t < tg.scr[1] + 1.0) return morph(scramble(tg.text.length, tg.scr[1]), tg.text, clamp01((t - tg.scr[1]) / 0.9), 3);
  if (tg.to && tg.ch !== undefined && t >= tg.ch) { const p = clamp01((t - tg.ch) / (tg.chd ?? 2)); return p >= 1 ? tg.to : morph(tg.text, tg.to, p, 5); }
  return tg.text;
}

const Stage: React.FC<{ def: ShotDef; t: number; dur: number }> = ({ def, t, dur }) => {
  const { scene } = useThree();
  const S = getSet7(def.set);
  useLayoutEffect(() => { scene.add(S.g); return () => { scene.remove(S.g); }; }, [scene, S]);
  useLayoutEffect(() => { S.reset(); def.update?.(S.h, t, dur); });
  return null;
};

const HEAD = new THREE.Vector3();
const Actor: React.FC<{ spec: ActorSpec; t: number }> = ({ spec, t }) => {
  const { scene } = useThree();
  const a = useMemo(() => {
    const rig = spec.build(); spec.attach?.(rig); const mover = new THREE.Group(); mover.add(rig.root);
    let sprite: THREE.Sprite | null = null;
    if (spec.tag) { sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTexture(spec.tag.text), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); sprite.renderOrder = 999; }
    return { rig, mover, sprite };
  }, [spec]);
  useLayoutEffect(() => { scene.add(a.mover); if (a.sprite) scene.add(a.sprite); return () => { scene.remove(a.mover); if (a.sprite) { scene.remove(a.sprite); a.sprite.material.dispose(); } a.rig.dispose(); }; }, [scene, a]);
  useLayoutEffect(() => {
    const at = typeof spec.at === "function" ? spec.at(t) : spec.at;
    a.mover.position.set(at.x, at.y ?? 0, at.z); a.mover.rotation.set(0, at.yaw, 0);
    animate(a.rig as Rig, spec.perf, t);
    if (a.sprite && spec.tag) {
      const tg = spec.tag, k = smoothstep((t - tg.at) / 0.28);
      a.sprite.visible = k > 0;
      if (k > 0) {
        a.mover.updateMatrixWorld(true); a.rig.head.getWorldPosition(HEAD);
        const H = a.rig.root.scale.y, s = (tg.scale ?? 1) * (k + 0.18 * Math.sin(k * Math.PI)) * Math.max(0.75, H);
        a.sprite.position.set(HEAD.x, HEAD.y + (0.5 + 0.08 * (tg.scale ?? 1)) * Math.max(0.75, H) - (tg.drop ?? 0) + 0.015 * Math.sin(t * 2.2), HEAD.z);
        a.sprite.scale.set(0.95 * s, 0.33 * s, 1);
        const mat = a.sprite.material; const tex = tagTexture(tagText(tg, t), tg.dim ?? 0);
        if (mat.map !== tex) { mat.map = tex; mat.needsUpdate = true; }
        mat.opacity = tg.dim ? 0.6 : 1;
      }
    }
  });
  return null;
};

const PropObj: React.FC<{ spec: PropSpec; t: number }> = ({ spec, t }) => {
  const { scene } = useThree();
  const o = useMemo(() => spec.build(), [spec]);
  useLayoutEffect(() => { scene.add(o); return () => { scene.remove(o); }; }, [scene, o]);
  useLayoutEffect(() => {
    const at = typeof spec.at === "function" ? spec.at(t) : spec.at ?? { x: 0, z: 0, yaw: 0 };
    o.position.set(at.x, at.y ?? 0, at.z); o.rotation.set(0, at.yaw, 0); o.scale.setScalar(at.s ?? 1); o.visible = at.hide ? false : true;
    spec.update?.(o, t);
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
      <Stage key={"set" + k} def={s} t={t} dur={dur} />
      {(s.actors ?? []).map((a) => <Actor key={k + a.id} spec={a} t={t} />)}
      {(s.props ?? []).map((p) => <PropObj key={k + "p" + p.id} spec={p} t={t} />)}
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
      <AbsoluteFill>{s.ov?.(t, dur)}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const shotAt = (gt: number) => { let i = 0; while (i + 1 < SHOTS.length && gt >= CUTS[i + 1]) i++; return i; };
const KEYWORDS = ["horse.", "true,", "dogs.", "pigsty.", "times!", "home.", "paid.", "Paid.", "go.", "okay,", "Max.", "D.", "voice", "see.", "midnight.", "perfect.", "braid.", "Christmas.", "dad", ];
const _OLDKW = ["Christmas.", "forever.", "Max.", "alone.", "gold.", "sleep.", "own.", "car.", "mistake.", "itching.", "room.", "hurts.", "Nora.", "first.", "better.", "change.", "forgive", "home.", "Danny", "true.", "driving.", "twice.", "fire.", "Hi,", "years.", "heartbeat.", "me.", "back.", "Dad,", "safe.", "midnight.", "Blue.", "D.", "fast.", "why."];

export const V08Episode: React.FC<{ words: Word[]; clean?: boolean }> = ({ words, clean }) => {
  loadBrandFonts();
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const gt = frame / fps, idx = shotAt(gt), t = gt - CUTS[idx];
  const s = SHOTS[idx];
  const enter = hudOn(gt) && !s.noHud ? smoothstep((gt - 0.8) / 0.35) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ShotView idx={idx} t={t} />
      <BlueHud remaining={pw(CLOCK, gt)} words={Math.floor(pw(WORDS, gt))} enter={enter} pulse={s.hudPulse?.(t) ?? 0} />
      <Flash k={1 - smoothstep(gt / 0.6)} color="#000" />
      
      <Letterbox />
      {!clean && <Subtitles words={words} keywords={KEYWORDS} style={{ fontSize: 46, bottom: 22, maxWidth: 1500 }} />}
    </AbsoluteFill>
  );
};

export const V08Loader: React.FC<{ clean?: boolean }> = ({ clean }) => {
  const [words, setWords] = React.useState<Word[] | null>(null);
  const [handle] = React.useState(() => delayRender("Loading V08 word timings"));
  React.useEffect(() => { fetch(staticFile("episodes/video08/words.json")).then((r) => r.json()).then((w) => { setWords(w); continueRender(handle); }); }, [handle]);
  return words ? <V08Episode words={words} clean={clean} /> : null;
};

export const V08ShotSheet: React.FC<{ at?: number }> = ({ at = 0.7 }) => {
  loadBrandFonts();
  const i = useCurrentFrame();
  const dur = CUTS[i + 1] - CUTS[i], t = dur * at;
  return (
    <AbsoluteFill>
      <ShotView idx={i} t={t} />
      <Letterbox />
      <div style={{ position: "absolute", left: 20, bottom: 20, font: "900 44px Nunito", color: "#6aa8ff" }}>{String(i + 1).padStart(3, "0")} · {CUTS[i].toFixed(1)}s</div>
    </AbsoluteFill>
  );
};
export const V08_SHOT_COUNT = SHOTS.length;

/** YouTube thumbnail: Mom with her hands over her mouth, the horse behind her, "DON'T SAY IT" */
export const V08Thumb: React.FC = () => {
  loadBrandFonts();
  const ink = "#1B1A1F";
  const outline = { WebkitTextStroke: `18px ${ink}`, paintOrder: "stroke fill", textShadow: `12px 12px 0 ${ink}` } as React.CSSProperties;
  return (
    <AbsoluteFill style={{ background: "#05070d" }}>
      <ShotView idx={-1} t={0.6} def={THUMB8B} />
      <div style={{ position: "absolute", right: 50, top: 40, font: "400 165px 'Archivo Black'", lineHeight: 1, color: "#F6F1E7", textAlign: "right", ...outline }}>DON'T<br /><span style={{ color: "#6aa8ff" }}>SAY IT</span></div>
    </AbsoluteFill>
  );
};
