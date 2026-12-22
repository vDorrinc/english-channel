/**
 * The vertical Shorts (1080×1920, 30 fps, silent; the mix is muxed afterwards).
 *   <VShort n={1..8}/>   the full Short with captions     <VShortSheet n/>  two frames per shot (layout check)
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LightRig } from "../../lib/lighting/LightRig";
import { CameraDirector } from "../../lib/camera/CameraDirector";
import { Subtitles } from "../../lib/subtitles/Subtitles";
import type { Word } from "../../lib/subtitles/phrases";
import { loadBrandFonts } from "../../lib/util/fonts";
import { Vignette } from "../v04/overlays";
import { animate } from "../v04/anim";
import { getSet7 } from "../v07/world";
import { SHORTS as BATCH1 } from "./shots";
import { SHORTS2 } from "./shots2";
import type { TFn, VActor, VDef, VProp } from "./kit";
import s1 from "../../../public/episodes/vshorts/s1.json";
import s2 from "../../../public/episodes/vshorts/s2.json";
import s3 from "../../../public/episodes/vshorts/s3.json";
import s4 from "../../../public/episodes/vshorts/s4.json";
import s5 from "../../../public/episodes/vshorts/s5.json";
import s6 from "../../../public/episodes/vshorts/s6.json";
import s7 from "../../../public/episodes/vshorts/s7.json";
import s8 from "../../../public/episodes/vshorts/s8.json";

const SHORTS = [...BATCH1, ...SHORTS2];
const DATA = [s1, s2, s3, s4, s5, s6, s7, s8] as { estimated: boolean; seconds: number; lines: Word[][] }[];
const FPS = 30;
const KEYS = [
  ["ten seconds", "poison.", "four minutes", "bus.", "sandwich.", "Sixty years."],
  ["doubled", "thousand", "million.", "two thousand pounds.", "Minute twenty nine.", "twice"],
  ["trash?", "twenty years.", "Zero.", "Four dollars.", "Four hundred thousand.", "voicemail,", "call her back."],
  ["mouth?", "comes true.", "horse.", "cats and dogs.", "baby."],
  ["twice?", "both,\"", "lights", "Grandma", "Max.\"", "July.", "dark.", "every light", "for you.", "two gifts."],
  ["one second\"?", "lamp.", "trouble.", "phone.", "same day.", "your room", "printer.", "arm", "lets you.", "Longest second"],
  ["without you?", "middle child.", "eleven miles", "dog's name.", "elbow.", "blue.", "four days.", "both call you.", "Twice.", "anybody"],
  ["plugged in?", "youngest child.", "two other names", "\"Sure.\"", "EIGHT!\"", "a week.", "measured", "surgeon.", "plugged in.", "three seconds.", "unplug it."],
];

const FILMS = SHORTS.map((shots, n) => {
  const d = DATA[n];
  const T: TFn = (l, w = 0) => { const word = d.lines[l]?.[w]; if (!word) throw new Error(`S${n + 1}: no word ${w} in line ${l}`); return word.start; };
  const cuts = shots.map((s, i) => (i === 0 ? 0 : T(s.line, s.word ?? 0) - 0.1 + (s.off ?? 0)));
  cuts.push(d.seconds);
  const defs = shots.map((s, i) => s.make((l, w) => T(l, w) - cuts[i]));
  return { cuts, defs, words: d.lines.flat(), frames: Math.round(d.seconds * FPS) };
});
export const VS_FRAMES = FILMS.map((f) => f.frames);
export const VS_SHOTS = FILMS.map((f) => f.defs.length);

const Stage: React.FC<{ def: VDef; t: number }> = ({ def, t }) => {
  const { scene } = useThree(); const S = getSet7(def.set);
  useLayoutEffect(() => { scene.add(S.g); return () => { scene.remove(S.g); }; }, [scene, S]);
  useLayoutEffect(() => { S.reset(); def.update?.(S.h, t); });
  return null;
};
const Actor: React.FC<{ spec: VActor; t: number }> = ({ spec, t }) => {
  const { scene } = useThree();
  const a = useMemo(() => {
    const rig = spec.build(), mover = new THREE.Group(), mats: THREE.Material[] = []; mover.add(rig.root);
    if (spec.fade) {
      const seen = new Map<THREE.Material, THREE.Material>(), all: THREE.Mesh[] = [];
      rig.root.traverse((o) => {
        const m = o as THREE.Mesh; if (!m.isMesh || Array.isArray(m.material)) return;
        if (!seen.has(m.material)) { const c = m.material.clone(); c.transparent = true; c.userData.o = m.material.opacity; seen.set(m.material, c); mats.push(c); }
        m.material = seen.get(m.material)!; all.push(m);
      });
      // depth-only copy first, so overlapping inner shapes do not show through each other
      const depth = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
      all.forEach((m) => { const c = new THREE.Mesh(m.geometry, depth); c.renderOrder = 1; m.renderOrder = 2; m.add(c); });
    }
    return { rig, mover, mats };
  }, [spec]);
  useLayoutEffect(() => { scene.add(a.mover); return () => { scene.remove(a.mover); a.rig.dispose(); }; }, [scene, a]);
  useLayoutEffect(() => {
    const p = typeof spec.at === "function" ? spec.at(t) : spec.at;
    a.mover.position.set(p.x, p.y ?? 0, p.z); a.mover.rotation.set(0, p.yaw, 0);
    animate(a.rig, spec.perf, t * (spec.rate ?? 1));
    if (spec.fade) { const k = spec.fade(t); a.mats.forEach((m) => { m.opacity = m.userData.o * k; }); }
  });
  return null;
};
const Prop: React.FC<{ spec: VProp; t: number }> = ({ spec, t }) => {
  const { scene } = useThree(); const o = useMemo(() => spec.build(), [spec]);
  useLayoutEffect(() => { scene.add(o); return () => { scene.remove(o); }; }, [scene, o]);
  useLayoutEffect(() => { spec.update?.(o, t); });
  return null;
};
const View: React.FC<{ n: number; i: number; t: number }> = ({ n, i, t }) => {
  const f = FILMS[n], s = f.defs[i], dur = f.cuts[i + 1] - f.cuts[i], k = `${n}-${i}-`;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070d" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 44, near: 0.03, far: 600, position: [0, 1.4, 3] }}>
        <LightRig preset={s.light} focus={s.focus ?? [0, 1, 0]} shadowSize={s.shadow ?? 4} />
        <Stage key={k + "set"} def={s} t={t} />
        {(s.actors ?? []).map((a) => <Actor key={k + a.id} spec={a} t={t} />)}
        {(s.props ?? []).map((p) => <Prop key={k + p.id} spec={p} t={t} />)}
        <CameraDirector t={t} shots={[{ start: 0, end: dur, cam: s.cam }]} ctx={{}} />
      </ThreeCanvas>
      <Vignette k={0.35} />
      <AbsoluteFill>{s.ov?.(t, dur)}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const VShort: React.FC<{ n: number }> = ({ n }) => {
  loadBrandFonts(); const gt = useCurrentFrame() / FPS, f = FILMS[n - 1];
  let i = 0; while (i + 1 < f.defs.length && gt >= f.cuts[i + 1]) i++;
  return (
    <AbsoluteFill>
      <View n={n - 1} i={i} t={gt - f.cuts[i]} />
      <Subtitles words={f.words} keywords={KEYS[n - 1]} style={{ fontSize: 80, bottom: 430, maxWidth: 860 }} />
    </AbsoluteFill>
  );
};
export const VShortSheet: React.FC<{ n: number }> = ({ n }) => {
  loadBrandFonts(); const fr = useCurrentFrame(), i = fr >> 1, f = FILMS[n - 1], dur = f.cuts[i + 1] - f.cuts[i];
  return <AbsoluteFill><View n={n - 1} i={i} t={dur * (fr % 2 ? 0.85 : 0.2)} /></AbsoluteFill>;
};
/** covers: the opening action with its hook text, no captions (frame n-1 = Short n) */
export const VShortCovers: React.FC = () => { loadBrandFonts(); const n = useCurrentFrame(); return <View n={n} i={0} t={[0.98, 0.55, 0.5, 0.7][n]} />; };
