/**
 * Native 9:16 Shorts (1080×1920). Built as vertical from the start: no letterbox, no blur bars.
 * Rules: character fills the frame, one physical action in the first second, faces between 15% and 60% of the height,
 * captions at ~66% (above the Shorts UI), nothing important in the right 120 px or bottom 380 px.
 *   <VShortKeys/>  one opening frame per Short (layout check)
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LightRig } from "../../lib/lighting/LightRig";
import { CameraDirector } from "../../lib/camera/CameraDirector";
import { Cam } from "../../lib/camera/rig";
import { loadBrandFonts } from "../../lib/util/fonts";
import { rng } from "../../lib/util/random";
import { Vignette } from "../v04/overlays";
import { animate } from "../v04/anim";
import * as T from "../v04/tex";
import { getSet7 } from "../v07/world";
import { buildMaxV4, buildPerson } from "../v04/people";
import { buildGrandpaNoCane } from "../v09/people";
import { buildHorse, horseAt } from "../v08/props";
import type { ActorSpec, PropSpec, ShotDef } from "../v08/shots";
import type { LightPreset } from "../../lib/lighting/presets";

export const VS = { fps: 30, width: 1080, height: 1920 };
const AM: LightPreset = { sky: 0xffe6c0, hemi: { sky: 0xfff0dc, ground: 0x8a7a6a, intensity: 1.05 }, key: { color: 0xffe6c0, intensity: 2.0, dir: [1.2, 2.4, 2.6], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffd9a0, intensity: 1.1, dir: [-2, 3, -5] }, exposure: 1.0 };

// ------------------------------------------------------------------ props
const M = (c: number, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
export function buildSandwich() {
  const g = new THREE.Group();
  const layer = (c: number, y: number, h: number, s: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3 * s, h, 0.28 * s), M(c)); m.position.y = y; m.castShadow = true; g.add(m); };
  layer(0xd9a05a, 0, 0.055, 1); layer(0x6ab04a, 0.04, 0.025, 1.12); layer(0xd8483a, 0.065, 0.025, 0.96); layer(0xf2c230, 0.09, 0.02, 1.08); layer(0xe6b070, 0.13, 0.06, 1);
  const r = rng(4);
  for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.022), M([0xd9a05a, 0x6ab04a, 0xd8483a][i % 3])); c.position.set((r() - 0.3) * 0.75, (r() - 0.35) * 0.55, (r() - 0.5) * 0.3); c.rotation.set(r() * 3, r() * 3, 0); g.add(c); }
  return g;
}
export const billTex = () => T.canvasTex("bill1", 256, 112, (g, w, h) => { g.fillStyle = "#b9cfa0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#4a6a3a"; g.lineWidth = 7; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = "#3a5a2a"; g.beginPath(); g.arc(w / 2, h / 2, 30, 0, 7); g.stroke(); g.font = "900 44px Nunito"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1", w / 2, h / 2 + 3); g.fillText("1", 32, h / 2); g.fillText("1", w - 32, h / 2); });
/** a heap of one-dollar bills (instanced) plus bills in the air */
export function buildMoney(n = 2600, air = 60, seed = 5) {
  const g = new THREE.Group(), r = rng(seed), o = new THREE.Object3D();
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.004, 0.088), new THREE.MeshStandardMaterial({ map: billTex(), roughness: 0.9 }), n + air);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1.5, top = 0.95 * Math.exp(-d * d * 0.55);
    o.position.set(Math.cos(a) * d, top * (0.75 + 0.25 * r()), Math.sin(a) * d * 0.8); o.rotation.set((r() - 0.5) * 0.9, r() * 6.3, (r() - 0.5) * 0.9); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
  }
  for (let i = 0; i < air; i++) { o.position.set((r() - 0.5) * 2.2, 0.9 + r() * 1.7, (r() - 0.5) * 1.6 - 0.2); o.rotation.set(r() * 6, r() * 6, r() * 6); o.updateMatrix(); im.setMatrixAt(n + i, o.matrix); }
  im.castShadow = true; im.receiveShadow = true; g.add(im); return g;
}
export function buildKeepBox() {
  const g = new THREE.Group(), c = M(0xb98a56);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.34), c); b.castShadow = true; g.add(b);
  [-1, 1].forEach((s) => { const f = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.17), c); f.position.set(0, 0.17, 0.21 * s); f.rotation.x = 0.7 * s; g.add(f); });
  [0xd84a4a, 0x4a9ad8, 0xf2c230, 0x5ab06a].forEach((k, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.1), M(k)); m.position.set(-0.15 + i * 0.1, 0.16, 0); m.rotation.z = (i - 1.5) * 0.12; g.add(m); });
  return g;
}

/** Mom (same colours as V07/V08) with lashes, a high bun and earrings, so she reads as Mom from the front at phone size */
export function buildMomV() {
  const rig = buildPerson({ skin: 0xe2a57c, hair: 0x4a3020, hairStyle: "bun", lashes: true, top: 0xb8262a, topStyle: "tee", pants: 0x3a4258, shoes: 0xf3efe6, height: 0.97 });
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), M(0x4a3020)); bun.position.set(0, 0.36, -0.03); bun.castShadow = true; rig.head.add(bun);
  [-1, 1].forEach((k) => {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 8, 12), M(0x4a3020)); lock.position.set(0.262 * k, 0.0, 0.06); lock.rotation.z = 0.08 * k; rig.head.add(lock);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 8), M(0xe8b04a, 0.35)); e.position.set(0.275 * k, -0.15, 0.08); rig.head.add(e);
  });
  return rig;
}

// ------------------------------------------------------------------ stage
const Stage: React.FC<{ def: ShotDef; t: number; dur: number }> = ({ def, t, dur }) => {
  const { scene } = useThree(); const S = getSet7(def.set);
  useLayoutEffect(() => { scene.add(S.g); return () => { scene.remove(S.g); }; }, [scene, S]);
  useLayoutEffect(() => { S.reset(); def.update?.(S.h, t, dur); });
  return null;
};
const Actor: React.FC<{ spec: ActorSpec; t: number }> = ({ spec, t }) => {
  const { scene } = useThree();
  const a = useMemo(() => { const rig = spec.build(); spec.attach?.(rig); const mover = new THREE.Group(); mover.add(rig.root); return { rig, mover }; }, [spec]);
  useLayoutEffect(() => { scene.add(a.mover); return () => { scene.remove(a.mover); a.rig.dispose(); }; }, [scene, a]);
  useLayoutEffect(() => { const p = typeof spec.at === "function" ? spec.at(t) : spec.at; a.mover.position.set(p.x, p.y ?? 0, p.z); a.mover.rotation.set(0, p.yaw, 0); animate(a.rig, spec.perf, t); });
  return null;
};
const Prop: React.FC<{ spec: PropSpec; t: number }> = ({ spec, t }) => {
  const { scene } = useThree(); const o = useMemo(() => spec.build(), [spec]);
  useLayoutEffect(() => { scene.add(o); return () => { scene.remove(o); }; }, [scene, o]);
  useLayoutEffect(() => { const p = typeof spec.at === "function" ? spec.at(t) : spec.at; if (p) { o.position.set(p.x, p.y ?? 0, p.z); o.rotation.set(0, p.yaw, 0); o.scale.setScalar(p.s ?? 1); o.visible = !p.hide; } spec.update?.(o, t); });
  return null;
};
export const VShot: React.FC<{ s: ShotDef; t: number; dur: number; k: string }> = ({ s, t, dur, k }) => (
  <AbsoluteFill style={{ backgroundColor: "#05070d" }}>
    <ThreeCanvas width={VS.width} height={VS.height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.03, far: 600, position: [0, 1.4, 3] }}>
      <LightRig preset={s.light} focus={s.focus ?? [0, 1, 0]} shadowSize={s.shadow ?? 4} />
      <Stage key={"s" + k} def={s} t={t} dur={dur} />
      {(s.actors ?? []).map((a) => <Actor key={k + a.id} spec={a} t={t} />)}
      {(s.props ?? []).map((p) => <Prop key={k + p.id} spec={p} t={t} />)}
      <CameraDirector t={t} shots={[{ start: 0, end: dur, cam: s.cam }]} ctx={{}} />
    </ThreeCanvas>
    <Vignette />
    <AbsoluteFill>{s.ov?.(t, dur)}</AbsoluteFill>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ overlays
const INK = "#1B1A1F", AMB = "#E8B04A", CREAM = "#F6F1E7";
/** hook line: big two-colour text at the top, stays inside the safe width */
export const HookText: React.FC<{ a: string; b: string; y?: number; size?: number }> = ({ a, b, y = 130, size = 100 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", font: `400 ${size}px 'Archivo Black'`, lineHeight: 1.04, color: CREAM, WebkitTextStroke: `${Math.round(size * 0.16)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${Math.round(size * 0.08)}px 0 ${INK}` } as React.CSSProperties}>
    {a}<br /><span style={{ color: AMB }}>{b}</span>
  </div>
);
export const PriceTag: React.FC<{ x: number; y: number; text: string; hot?: boolean; size?: number }> = ({ x, y, text, hot, size = 60 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%) rotate(-3deg)", background: hot ? AMB : CREAM, color: INK, border: `7px solid ${INK}`, borderRadius: 20, padding: "8px 30px", font: `400 ${size}px 'Archivo Black'`, whiteSpace: "nowrap" }}>{text}</div>
);

// ------------------------------------------------------------------ opening frames
const noEnv = (h: Record<string, any>) => { h.envelope.visible = false; };
export const OPENINGS: ShotDef[] = [
  // S1 sandwich: older Max slaps the sandwich out of Max's hand
  { at: 0, set: "kitchen", light: AM, focus: [1.6, 1.2, 0.7], cam: Cam.static([1.95, 1.5, 2.85], [1.95, 1.4, 0.0], 46),
    actors: [
      { id: "max", build: buildMaxV4, at: { x: 1.55, z: 0.0, yaw: 0.75 }, perf: { keys: [[0, "stand", { sL: [-0.9, 0, 0], eL: [-1.3, 0, 0], sR: [-0.7, 0, 0.1], eR: [-1.2, 0, 0], h: [-0.08, 0, 0] }]], face: [[0, "shock"]] } },
      { id: "old", build: buildGrandpaNoCane, at: { x: 2.4, z: -0.05, yaw: -0.85 }, perf: { keys: [[0, "stand", { sR: [-1.75, 0, -0.35], eR: [-0.15, 0, 0], sL: [0.3, 0, -0.3], h: [0.05, 0, 0] }]], face: [[0, "focus"]], seed: 4 } }],
    props: [{ id: "sw", build: buildSandwich, at: { x: 1.96, y: 1.2, z: 0.5, yaw: 0.6, s: 0.8 }, update: (o) => { o.rotation.z = 0.7; o.rotation.x = 0.5; } }],
    update: noEnv, ov: () => <HookText a="WHY DID HE" b="SLAP IT?" /> },
  // S2 dollar: bills burst up around Max
  { at: 0, set: "bedroom", light: AM, focus: [0.3, 1, 0.6], cam: Cam.static([0.3, 1.6, 2.75], [0.3, 1.38, -0.3], 43),
    actors: [{ id: "max", build: buildMaxV4, at: { x: 0.3, z: -0.5, yaw: 0 }, perf: { keys: [[0, "shock"]], face: [[0, "shock"]] } }],
    props: [{ id: "money", build: () => buildMoney(), at: { x: 0.3, y: 0, z: -0.35, yaw: 0 } }],
    ov: () => <><HookText a="IT DOUBLES" b="EVERY MINUTE" /><PriceTag x={540} y={1330} text="MINUTE 20: $1,048,576" hot size={54} /></> },
  // S3 box: Mom about to drop the box, only Max sees the tag
  { at: 0, set: "kitchen", light: AM, focus: [1.6, 1.2, 0.7], cam: Cam.static([1.92, 1.5, 2.85], [1.92, 1.4, 0.0], 46),
    actors: [
      { id: "mom", build: buildMomV, at: { x: 2.3, z: 0.0, yaw: -0.35 }, perf: { keys: [[0, "stand", { sL: [-0.9, 0, 0.1], sR: [-0.9, 0, -0.1], eL: [-0.7, 0, 0], eR: [-0.7, 0, 0] }]], face: [[0, "confused"]], seed: 5 } },
      { id: "max", build: buildMaxV4, at: { x: 1.5, z: -0.25, yaw: 0.8 }, perf: { keys: [[0, "stand", { sL: [-1.5, 0, 0.1], sR: [-1.5, 0, -0.1], eL: [-0.1, 0, 0], eR: [-0.1, 0, 0] }]], face: [[0, "shock"]] } }],
    props: [{ id: "box", build: buildKeepBox, at: { x: 2.17, y: 1.02, z: 0.48, yaw: -0.3 } }],
    update: noEnv, ov: () => <><HookText a="MOM, DON'T" b="THROW THAT!" /><PriceTag x={735} y={1340} text="$400,000" hot size={76} /></> },
  // S4 horse: Max's hand over Mom's mouth, horse behind
  { at: 0, set: "kitchen", light: AM, focus: [0.9, 1.2, 0.7], cam: Cam.static([1.95, 1.55, 2.85], [1.95, 1.42, -0.1], 48),
    actors: [
      { id: "mom", build: buildMomV, at: { x: 1.5, z: 0.15, yaw: 0.2 }, perf: { keys: [[0, "handsMouth"]], face: [[0, "shock"]], seed: 5 } }],
    props: [{ id: "horse", build: buildHorse, at: { x: 2.45, y: 0, z: -1.15, yaw: -0.35, s: 1.05 }, update: (o, t) => horseAt(o, t, { towel: true, chew: true }) }],
    update: noEnv, ov: () => <><HookText a={"\"I COULD EAT"} b={"A HORSE.\""} /></> },
];
export const VShortKeys: React.FC = () => { loadBrandFonts(); const i = useCurrentFrame(); useVideoConfig(); return <VShot s={OPENINGS[i]} t={0.6} dur={3} k={"o" + i} />; };
