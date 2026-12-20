/**
 * Shared kit for the vertical Shorts: types, lights, poses, actors, props and big-type overlays.
 * Everything is a pure function of shot time, so Remotion can render frames in any order.
 */
import React from "react";
import * as THREE from "three";
import { Cam, type CamPreset } from "../../lib/camera/rig";
import { rng, smoothstep, clamp01, lerp } from "../../lib/util/random";
import type { LightPreset } from "../../lib/lighting/presets";
import type { Perf, Pose } from "../v04/anim";
import { buildMaxV4, type Rig } from "../v04/people";
import { buildGrandpaNoCane } from "../v09/people";
import * as TX from "../v04/tex";
import { buildHorse, horseAt } from "../v08/props";
import type { SetName7 } from "../v07/world";
import { phoneR } from "../v07/people";
import { HookText, buildSandwich, buildMoney, buildKeepBox, buildMomV, billTex } from "./Vertical";

export type V3 = [number, number, number];
export type At = { x: number; z: number; yaw: number; y?: number };
export type VActor = { id: string; build: () => Rig; at: At | ((t: number) => At); perf: Perf; rate?: number; fade?: (t: number) => number };
export type VProp = { id: string; build: () => THREE.Object3D; update?: (o: THREE.Object3D, t: number) => void };
export type VDef = {
  set: SetName7; light: LightPreset; focus?: V3; shadow?: number; cam: CamPreset; actors?: VActor[]; props?: VProp[];
  update?: (h: Record<string, any>, t: number) => void; ov?: (t: number, dur: number) => React.ReactNode;
};
export type TFn = (line: number, word?: number) => number;
/** the shot starts at word (line, word) + off; make(r) gets r(): the time of any word relative to this shot's start */
export type VMake = { line: number; word?: number; off?: number; make: (r: TFn) => VDef };

// ------------------------------------------------------------------ light
export const AM: LightPreset = { sky: 0xffe6c0, hemi: { sky: 0xfff0dc, ground: 0x8a7a6a, intensity: 1.05 }, key: { color: 0xffe6c0, intensity: 2.0, dir: [1.2, 2.4, 2.6], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffd9a0, intensity: 1.1, dir: [-2, 3, -5] }, exposure: 1.0 };
export const DAY: LightPreset = { sky: 0xbcd4ec, fog: { color: 0xcfdfee, density: 0.02 }, hemi: { sky: 0xf4f8ff, ground: 0xb8c0cc, intensity: 1.0 }, key: { color: 0xfff0d8, intensity: 1.8, dir: [3, 5, 4], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffffff, intensity: 0.9, dir: [-2, 3, -6] }, exposure: 1.0 };
export const SOFT: LightPreset = { ...AM, sky: 0x2a2030, hemi: { sky: 0xffe0c0, ground: 0x4a3a34, intensity: 0.75 }, key: { color: 0xffc890, intensity: 1.7, dir: [-1.5, 2.2, 2.4], shadow: true }, exposure: 1.05 };

// ------------------------------------------------------------------ helpers
export const PI = Math.PI;
export const ease = (t: number, a: number, b: number) => smoothstep((t - a) / (b - a));
export const D = (from: V3, to: V3, look: V3, fov = 44, lookTo?: V3) => Cam.dolly(from, to, look, { fov, lookTo, ease: "smooth" });
export const push = (pos: V3, look: V3, fov = 44, k = 0.1): CamPreset => D(pos, [lerp(pos[0], look[0], k), lerp(pos[1], look[1], k), lerp(pos[2], look[2], k)], look, fov);
/** face close-up from the front, rotated by `side` */
export const close = (a: At, o: { side?: number; dist?: number; hy?: number; fov?: number } = {}): CamPreset => {
  const d = o.dist ?? 1.75, y = (a.y ?? 0) + (o.hy ?? 1.38), w = a.yaw + (o.side ?? 0);
  const p = (k: number): V3 => [a.x + Math.sin(w) * k, y + 0.06, a.z + Math.cos(w) * k];
  return D(p(d), p(d - 0.16), [a.x, y - 0.02, a.z], o.fov ?? 42);
};
export const st = (extra: Partial<Pose> = {}): Perf["keys"] => [[0, "stand", extra]];
export const HOLD2: Partial<Pose> = { sL: [-0.95, 0, 0.12], sR: [-0.95, 0, -0.12], eL: [-0.75, 0, 0], eR: [-0.75, 0, 0] };
export const LUNGE: Partial<Pose> = { sL: [-1.5, 0, 0.1], sR: [-1.5, 0, -0.1], eL: [-0.1, 0, 0], eR: [-0.1, 0, 0] };
export const PHONE: Partial<Pose> = { sR: [-0.3, 0, 0.62], eR: [-2.45, 0, 0], wR: [0, 0, -0.3], h: [0.05, 0.1, -0.1] };
export const LOOKPHONE: Partial<Pose> = { sR: [-0.85, 0, -0.18], eR: [-1.25, 0, 0], sL: [-0.1, 0, -0.1], h: [0.3, 0, 0] };
export const noEnv = (h: Record<string, any>) => { h.envelope.visible = false; };

export const max = (at: VActor["at"], perf: Perf, o: Partial<VActor> = {}): VActor => ({ id: "max", build: buildMaxV4, at, perf, ...o });
export const old = (at: VActor["at"], perf: Perf, o: Partial<VActor> = {}): VActor => ({ id: "old", build: buildGrandpaNoCane, at, perf: { seed: 4, ...perf }, ...o });
export const mom = (at: VActor["at"], perf: Perf, o: Partial<VActor> = {}): VActor => ({ id: "mom", build: buildMomV, at, perf: { seed: 5, ...perf }, ...o });
export const maxPhone = () => { const r = buildMaxV4(); phoneR(r); return r; };
export const momPhone = () => { const r = buildMomV(); phoneR(r); return r; };
/** Max as a toddler: his own model, small, with a big head, inside the same jacket */
export const babyMax = () => { const r = buildMaxV4(); r.root.scale.multiplyScalar(0.5); r.head.scale.multiplyScalar(1.45); r.head.position.y += 0.1; return r; };

// ------------------------------------------------------------------ props
const mat = (c: number, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const box = (g: THREE.Object3D, s: V3, p: V3, c: number, glowing = false) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...s), glowing ? new THREE.MeshBasicMaterial({ color: c, toneMapped: false }) : mat(c));
  m.position.set(...p); m.castShadow = m.receiveShadow = !glowing; g.add(m); return m;
};
/** a price tag that floats in the scene (always faces the camera) and pops in at `at` */
export const tag = (id: string, text: string | ((t: number) => string), p: V3, at = 0, h = 0.2, hot = false): VProp => {
  const make = (s: string) => {
    const w = Math.max(220, 70 + s.length * 62);
    const tex = TX.canvasTex(`vtag|${s}|${hot}`, w, 130, (g) => {
      g.beginPath(); g.roundRect(6, 6, w - 12, 118, 26); g.fillStyle = hot ? "#E8B04A" : "#F6F1E7"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#1B1A1F"; g.stroke();
      g.fillStyle = "#1B1A1F"; g.font = "900 82px 'Archivo Black', 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, w / 2, 71);
    });
    return { w, tex };
  };
  return {
    id, build: () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, toneMapped: false })); s.renderOrder = 999; return s; },
    update: (o, t) => {
      const m = make(typeof text === "string" ? text : text(t)), sm = (o as THREE.Sprite).material;
      if (sm.map !== m.tex) { sm.map = m.tex; sm.needsUpdate = true; }
      const k = ease(t, at - 0.02, at + 0.14) * (1 + 0.35 * Math.sin(PI * clamp01((t - at) / 0.22)));
      o.visible = t >= at; o.position.set(...p); o.scale.set((h * m.w) / 130 * k + 1e-4, h * k + 1e-4, 1);
    },
  };
};
const bills = (n: number, s = 1) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2 * s, 0.004 * s, 0.088 * s), new THREE.MeshStandardMaterial({ map: billTex(), roughness: 0.9 }), n); im.frustumCulled = false; im.castShadow = true; return im; };
/** bills tumbling down inside a box (instanced, deterministic) */
export const billRain = (n: number, c: V3, s: V3, speed = 0.5, seed = 8): VProp => {
  const r = rng(seed), P = Array.from({ length: n }, () => [r(), r(), r(), r(), r()]), o3 = new THREE.Object3D();
  return { id: "rain", build: () => bills(n), update: (o, t) => {
    const im = o as THREE.InstancedMesh;
    P.forEach(([a, b, d, e, f], i) => {
      const u = (b + t * speed * (0.5 + 0.5 * e)) % 1;
      o3.position.set(c[0] + (a - 0.5) * s[0] + 0.12 * Math.sin(t * 2 + f * 6), c[1] + (0.5 - u) * s[1], c[2] + (d - 0.5) * s[2]);
      o3.rotation.set(t * 2.4 * (e - 0.3) + e * 6, f * 6 + t, t * 1.8 * (f - 0.5) + a * 6); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  } };
};
/** bills shooting out of an opening toward +z and falling */
export const burst = (id: string, n: number, from: V3, at: number, seed = 3, w = 0.9): VProp => {
  const r = rng(seed), P = Array.from({ length: n }, () => [r(), r(), r(), r(), r()]), o3 = new THREE.Object3D();
  return { id, build: () => bills(n, 1.4), update: (o, t) => {
    const im = o as THREE.InstancedMesh;
    P.forEach(([a, c, d, e, f], i) => {
      const u = t - at - (i / n) * 6, v = Math.max(0, u);
      o3.position.set(from[0] + (a - 0.5) * w + (f - 0.5) * 1.6 * Math.min(v, 2), Math.max(0.04 + 0.1 * c, from[1] + (c - 0.5) * 0.9 + (0.9 + d) * v - 1.5 * v * v), from[2] + (0.8 + 1.6 * d) * Math.min(v, 1.7));
      o3.rotation.set(Math.min(v, 2) * 5 * e + a * 6, f * 6, Math.min(v, 2) * 4 * a); o3.scale.setScalar(u < 0 ? 0.0001 : 1); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  } };
};
/** a heap of bills; grow(t) is its height (1 ≈ 0.95 m), s its width */
export const pile = (p: V3, grow: (t: number) => number, n = 2600, s = 1, seed = 5): VProp => ({
  id: "pile" + seed, build: () => buildMoney(n, 0, seed),
  update: (o, t) => { const k = grow(t), w = s * (0.75 + 0.25 * Math.min(1, k)); o.position.set(...p); o.scale.set(w, s * Math.max(0.02, k), w); },
});
export const oneBill = (id: string, pos: (t: number) => V3 | null, rot: V3, s = 1.6): VProp => ({
  id, build: () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.005, 0.088), new THREE.MeshStandardMaterial({ map: billTex(), roughness: 0.8 })); m.castShadow = true; return m; },
  update: (o, t) => { const p = pos(t); o.visible = !!p; if (p) { o.position.set(...p); o.rotation.set(...rot); o.scale.setScalar(s); } },
});
export const sandwich = (at: (t: number) => { p: V3; r: V3 }, s = 0.8): VProp => ({ id: "sandwich", build: buildSandwich, update: (o, t) => { const a = at(t); o.position.set(...a.p); o.rotation.set(...a.r); o.scale.setScalar(s); } });
export const keepBox = (at: (t: number) => { p: V3; ry?: number }, s = 1): VProp => ({ id: "box", build: buildKeepBox, update: (o, t) => { const a = at(t); o.position.set(...a.p); o.rotation.set(0, a.ry ?? 0, 0); o.scale.setScalar(s); } });
/** a city bus, long side along x, door side facing -z (toward the house); one silhouette at a window */
const buildBus = () => {
  const g = new THREE.Group();
  box(g, [6, 2.1, 1.9], [0, 1.45, 0], 0x2f6fb0); box(g, [6.02, 0.3, 1.92], [0, 0.75, 0], 0xf6f1e7); box(g, [5.8, 0.12, 1.8], [0, 2.55, 0], 0xf6f1e7);
  [-2.2, -1.15, 0.95, 2.0].forEach((x) => box(g, [0.85, 0.8, 0.04], [x, 1.85, -0.96], 0xffe6b0, true));
  box(g, [0.75, 1.65, 0.05], [-0.1, 1.3, -0.96], 0xcfe4f4, true); box(g, [0.04, 1.65, 0.06], [-0.1, 1.3, -0.97], 0x1b2a44);
  [-1.9, 1.9].forEach((x) => [-0.9, 0.9].forEach((z) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 28), mat(0x1c1c22)); w.rotation.x = PI / 2; w.position.set(x, 0.42, z); g.add(w);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 20), mat(0xb8bcc4)); c.rotation.x = PI / 2; c.position.copy(w.position); g.add(c);
  }));
  const sil = new THREE.MeshBasicMaterial({ color: 0x3a2c3a, toneMapped: false });
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), sil); hd.position.set(0.95, 1.85, -0.97); hd.scale.z = 0.12; g.add(hd);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14, 0, PI * 2, 0, PI / 2), sil); sh.position.set(0.95, 1.46, -0.97); sh.scale.z = 0.1; g.add(sh);
  return g;
};
export const bus = (x: (t: number) => number): VProp => ({ id: "bus", build: buildBus, update: (o, t) => { o.position.set(x(t), 0, 4.75); } });
export const tv = (p: V3): VProp => ({ id: "tv", build: () => { const g = new THREE.Group(); box(g, [1.0, 0.5, 0.4], [0, 0.25, 0], 0x5a4030); box(g, [0.95, 0.6, 0.07], [0, 0.85, 0], 0x1a1a20); box(g, [0.87, 0.51, 0.01], [0, 0.86, 0.04], 0x4a7ac0, true); return g; }, update: (o) => { o.position.set(...p); } });
export const horse = (at: At, o: Parameters<typeof horseAt>[2] = {}, pop = -1, bend = 0): VProp => ({
  id: "horse", build: buildHorse,
  update: (g, t) => { g.position.set(at.x, at.y ?? 0, at.z); g.rotation.set(0, at.yaw, 0); horseAt(g, t, o); g.userData.head.rotation.x = 0.9 + bend; g.visible = t >= pop; g.scale.setScalar(1.05 * (pop < 0 ? 1 : Math.min(1, 0.5 + (t - pop) * 4))); },
});

// ------------------------------------------------------------------ overlays
const AMB = "#E8B04A", CREAM = "#F6F1E7", INK = "#1B1A1F";
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: "stroke fill" }) as React.CSSProperties;
const punch = (t: number, at: number, k = 0.25) => `scale(${1 + k * (1 - smoothstep((t - at) / 0.16))})`;
export const HUGE: React.FC<{ t: number; at: number; out?: number; text: string; y?: number; size?: number }> = ({ t, at, out = 1e9, text, y = 150, size = 130 }) =>
  t < at || t >= out ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", transform: punch(t, at), font: `400 ${size}px 'Archivo Black'`, lineHeight: 1.02, color: AMB, whiteSpace: "pre-line", ...stroke(Math.round(size * 0.15)) }}>{text}</div>;
export const Minute: React.FC<{ t: number; at?: number; m: string; v: string }> = ({ t, at = 0, m, v }) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", transform: punch(t, at, 0.15) }}>
      <div style={{ font: "400 66px 'Archivo Black'", color: CREAM, ...stroke(11) }}>{m}</div>
      <div style={{ display: "inline-block", marginTop: 10, background: AMB, color: INK, border: `8px solid ${INK}`, borderRadius: 24, padding: "4px 34px", font: `400 ${v.length > 11 ? 78 : 96}px 'Archivo Black'` }}>{v}</div>
    </div>
  );
export const hook = (a: string, b: string, out = 2.6) => (t: number) => (t < out ? <HookText a={a} b={b} /> : null);
export const Voicemail: React.FC<{ t: number; done: number }> = ({ t, done }) => {
  const k = smoothstep(t / 0.25), pl = clamp01((t - 1.0) / 2.0);
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 130, transform: `translateY(${(1 - k) * -60}px)`, opacity: k }}>
      <div style={{ background: CREAM, border: `8px solid ${INK}`, borderRadius: 44, padding: "26px 44px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", font: "900 56px Nunito", color: INK }}><span>Mom</span><span style={{ color: "#6a665e" }}>0:04</span></div>
        <div style={{ font: "700 38px Nunito", color: "#6a665e" }}>Voicemail</div>
        <div style={{ marginTop: 18, height: 16, borderRadius: 8, background: "#d8d0c0" }}><div style={{ width: `${pl * 100}%`, height: 16, borderRadius: 8, background: "#1F2F5E" }} /></div>
      </div>
      {t >= done && <div style={{ textAlign: "center", marginTop: 22, transform: punch(t, done) }}><span style={{ display: "inline-block", background: AMB, border: `8px solid ${INK}`, borderRadius: 24, padding: "0 36px", font: "400 92px 'Archivo Black'", color: INK }}>PRICELESS</span></div>}
    </div>
  );
};
export { HookText, buildMoney };
