/**
 * Batch 2 ("Which one are you?") kit: Max at every age, his brother and sister, family props (car, controller, cake,
 * long table, printer, gifts), set switches for the street / living room, and the AGE overlay.
 */
import React from "react";
import * as THREE from "three";
import { rng, smoothstep, clamp01 } from "../../lib/util/random";
import type { LightPreset } from "../../lib/lighting/presets";
import type { Perf, Pose } from "../v04/anim";
import { MAX_COLORS } from "../../lib/max/buildMax";
import { buildMaxV4, buildPerson, type Rig } from "../v04/people";
import { buildBaby, recolour } from "../v09/people";
import { glow } from "../v04/sets";
import * as TX from "../v04/tex";
import { AM, PI, ease, type VActor, type VProp, type V3 } from "./kit";

// ------------------------------------------------------------------ light
export const NIGHT: LightPreset = { sky: 0x0c1430, fog: { color: 0x0c1430, density: 0.012 }, hemi: { sky: 0x8aa0e0, ground: 0x3a3a50, intensity: 0.7 }, key: { color: 0xa8bcff, intensity: 1.0, dir: [2, 4, 3], shadow: true }, fill: { color: 0xffc890, intensity: 0.45, dir: [-3, 1.5, 3] }, rim: { color: 0xffd0a0, intensity: 0.8, dir: [-2, 3, -5] }, exposure: 1.05 };
export const DARK: LightPreset = { ...NIGHT, sky: 0x070b1a, fog: { color: 0x070b1a, density: 0.012 }, hemi: { sky: 0x6a80c0, ground: 0x20243a, intensity: 0.5 }, key: { ...NIGHT.key, intensity: 1.15 }, fill: { color: 0x7a90d0, intensity: 0.25, dir: [-3, 1.5, 3] }, exposure: 1.0 };
export const SUMMER: LightPreset = { sky: 0x86c8f4, fog: { color: 0xb4dcf4, density: 0.012 }, hemi: { sky: 0xffffff, ground: 0x9ac070, intensity: 1.05 }, key: { color: 0xfff0c8, intensity: 2.2, dir: [2.5, 5, 3.5], shadow: true }, fill: { color: 0xcfe8ff, intensity: 0.5, dir: [-4, 2, 3] }, rim: { color: 0xffffff, intensity: 0.8, dir: [-2, 3, -6] }, exposure: 1.0 };
export const BED2AM: LightPreset = { ...AM, sky: 0x0a0e1e, hemi: { sky: 0x8a9ad8, ground: 0x2a2a40, intensity: 1.0 }, key: { color: 0xb0c4ff, intensity: 1.9, dir: [2.8, 2.0, 1.0], shadow: true }, exposure: 1.05 };

// ------------------------------------------------------------------ sets
/** street switches. Every option is written every frame, so shots never leak into each other. */
export const street = (h: Record<string, any>, t: number, o: { snow?: boolean; on?: boolean; fairy?: boolean; fence?: boolean; bare?: boolean }) => {
  const house = h.winL.parent as THREE.Object3D, on = o.on ?? true;
  house.parent!.children.forEach((c) => {
    const g = (c as THREE.Mesh).geometry?.type; let v = true;
    if ((c as THREE.Sprite).isSprite) v = c.scale.x > 0.5 ? on && !o.bare : !!o.snow;
    else if ((c as THREE.Light).isLight) v = true;
    else if (c === house) v = !o.bare;
    else if (g === "SphereGeometry" && c.position.y < 0.1) v = !!o.snow && !o.bare;
    else if (Math.abs(c.position.z - 1.8) < 1e-6) v = !!o.fence && !o.bare;
    else if (g !== "PlaneGeometry") v = !o.bare;
    c.visible = v;
  });
  const xmas = o.snow || o.fence === undefined && (o.fairy ?? true);
  house.children.forEach((c) => { if ((c as THREE.Mesh).geometry?.type === "TorusGeometry" || (Math.abs(c.position.y - 1.66) < 1e-6 && Math.abs(c.position.x) < 1e-6)) c.visible = xmas; if ((c as THREE.Sprite).isSprite) c.visible = h.lights.includes(c) ? o.fairy ?? on : on; });
  [h.winL, h.winR].forEach((w: any) => w.material.color.setHex(on ? 0xffd890 : 0x141a2a));
  h.lamps.forEach((l: any) => (l.intensity = on ? 4 : 0)); h.porchLight.intensity = on ? 3 : 0;
  if (o.snow) h.snow(t);
};
export const living = (h: Record<string, any>, t: number, xmas = false, night = false) => {
  const tree = h.bulbs[0].parent as THREE.Object3D;
  tree.parent!.children.forEach((c) => {
    const d = Math.hypot(c.position.x - tree.position.x, c.position.z - tree.position.z), g = (c as THREE.Mesh).geometry?.type;
    if (c === tree || ((c as THREE.Group).isGroup && d < 0.95)) c.visible = xmas;
    if (g === "PlaneGeometry" && c.position.y < 0.05) c.visible = false;
    if (g === "CylinderGeometry" && c.position.y < 0.05) c.visible = false;
    if ((c as THREE.Sprite).isSprite && c.scale.x < 0.2) c.visible = xmas;
  });
  h.box1.visible = false; h.winMat.color.setHex(night ? 0x1a2a4a : 0xbfdcf4); if (xmas) h.snow(t);
};
export const clearTable = (h: Record<string, any>) => { h.envelope.visible = false; h.bowl.visible = false; };
/** the bowl is not in the kitchen's own reset, so shots that want it must say so */
export const withBowl = (h: Record<string, any>) => { h.envelope.visible = false; h.bowl.visible = true; };

// ------------------------------------------------------------------ people at every age
export const AGES: Record<number, [number, number]> = { 4: [0.5, 1.45], 6: [0.58, 1.36], 8: [0.66, 1.28], 10: [0.72, 1.2], 13: [0.82, 1.1], 16: [0.93, 1.03], 19: [1, 1] };
/** shrink a rig to a child: small body, bigger head */
export const kid = (r: Rig, age: number) => { const [s, k] = AGES[age] ?? [1, 1]; r.root.scale.multiplyScalar(s); r.head.scale.multiplyScalar(k); r.head.position.y += 0.22 * (k - 1); return r; };
export const headY = (age: number) => { const [s, k] = AGES[age] ?? [1, 1]; return s * (1.5 + 0.22 * (k - 1)); };
export const maxAge = (age: number, extra?: (r: Rig) => void) => () => { const r = buildMaxV4(); extra?.(r); return kid(r, age); };
const C = MAX_COLORS;
export const blueHair = (r: Rig) => recolour(r.root, { [C.hair]: 0x2a7af0, [C.hairH]: 0x5aa4ff, [C.hairS]: 0x1a55b8 });
const mat = (c: number, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const mesh = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material | number, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) => {
  const o = new THREE.Mesh(geo, typeof m === "number" ? mat(m) : m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const box = (g: THREE.Object3D, s: V3, p: V3, c: THREE.Material | number, r: V3 = [0, 0, 0]) => mesh(g, new THREE.BoxGeometry(...s), c, p, r);
/** white doctor's coat (recoloured jacket) + teal surgical cap */
export const surgeon = (r: Rig) => {
  recolour(r.root, { [C.jak]: 0xeef4f4, [C.jakS]: 0xd8e4e4, [C.hood]: 0x3aa0a0 });
  const hair = new Set<number>([C.hair, C.hairH, C.hairS]), brows = new Set<THREE.Object3D>(r.brows as any);
  r.head.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial; if ((o as THREE.Mesh).isMesh && !brows.has(o) && m.color && hair.has(m.color.getHex())) o.visible = false; });
  mesh(r.head, new THREE.SphereGeometry(0.29, 40, 24, 0, PI * 2, 0, PI * 0.5), 0x3aa0a0, [0, 0.06, -0.015], [-0.42, 0, 0], [1.02, 1.06, 1.02]);
};
export const partyHat = (col: number) => (r: Rig) => { mesh(r.head, new THREE.ConeGeometry(0.12, 0.28, 24), col, [0, 0.4, 0]); mesh(r.head, new THREE.SphereGeometry(0.035, 12, 8), 0xf6f1e7, [0, 0.55, 0]); };
type Who = "bro" | "sis";
export const sib = (who: Who, age = 19, extra?: (r: Rig) => void) => () => {
  const old = age >= 60;
  const r = who === "bro"
    ? buildPerson({ skin: 0xe2a57c, hair: old ? 0xdedbd4 : 0x4a3020, hairStyle: "short", top: old ? 0x4a7a5e : 0x3f9a66, top2: 0xf0ece4, topStyle: old ? "cardigan" : "tee", pants: 0x4a5a7a, glasses: old, height: 1.02 })
    : buildPerson({ skin: 0xe2a57c, hair: old ? 0xdedbd4 : 0x4a3020, hairStyle: "bob", lashes: true, top: old ? 0xc89a3a : 0xf0b83a, top2: 0xf0ece4, topStyle: old ? "cardigan" : "tee", pants: 0x5a4a7a, glasses: old, height: 0.97 });
  extra?.(r); return kid(r, age);
};
export const gran0 = () => buildPerson({ skin: 0xe8b490, hair: 0xe4e0d8, hairStyle: "bun", lashes: true, top: 0x9a6ab0, top2: 0xf2ece0, topStyle: "cardigan", pants: 0x5a5468, glasses: true, height: 0.93 });
export const stool = () => { const g = new THREE.Group(); box(g, [0.46, 0.05, 0.4], [0, 0.335, 0], 0xb8804a); [[-0.18, -0.15], [0.18, -0.15], [-0.18, 0.15], [0.18, 0.15]].forEach(([x, z]) => box(g, [0.05, 0.32, 0.05], [x, 0.16, z], 0x7a5230)); return g; };
export const grandma = () => { const r = buildPerson({ skin: 0xe8b490, hair: 0xe4e0d8, hairStyle: "bun", lashes: true, top: 0x9a6ab0, top2: 0xf2ece0, topStyle: "cardigan", pants: 0x5a5468, glasses: true, height: 0.93 }); partyHat(0xe8b04a)(r); return r; };
export const actor = (id: string, build: () => Rig, at: VActor["at"], perf: Perf, o: Partial<VActor> = {}): VActor => ({ id, build, at, perf: { seed: id.length + id.charCodeAt(0) % 7, ...perf }, ...o });
export const babyBro = () => { const r = buildBaby(); r.root.children.forEach((c) => { if ((c as THREE.Mesh).geometry?.type === "CircleGeometry") c.visible = false; }); return r; };
/** legs straight out in front, hidden inside the car body */
export const CARSIT: Partial<Pose> = { hL: [-1.5, 0, 0], hR: [-1.5, 0, 0], sL: [-0.7, 0, 0.1], sR: [-0.7, 0, -0.1], eL: [-0.6, 0, 0], eR: [-0.6, 0, 0] };
export const PADHOLD: Partial<Pose> = { sL: [-0.62, 0, 0.3], sR: [-0.62, 0, -0.3], eL: [-1.15, 0, 0], eR: [-1.15, 0, 0], h: [0.02, 0, 0] };
export const CARRY: Partial<Pose> = { sL: [-0.95, 0, 0.12], sR: [-0.95, 0, -0.12], eL: [-0.75, 0, 0], eR: [-0.75, 0, 0] };
export const SOFA: Partial<Pose> = { hL: [-1.5, 0, -0.05], hR: [-1.5, 0, 0.05], kL: [1.45, 0, 0], kR: [1.45, 0, 0], y: -0.21 };
/** y that puts a scaled rig's hips on a seat of the usual height */
export const seatY = (age: number) => 0.53 * (1 - (AGES[age] ?? [1])[0]);

// ------------------------------------------------------------------ props
export const prop = (id: string, build: () => THREE.Object3D, at: V3 | ((t: number) => V3), r: V3 | ((t: number) => V3) = [0, 0, 0], s = 1, show?: (t: number) => boolean): VProp => ({
  id, build, update: (o, t) => { o.position.set(...(typeof at === "function" ? at(t) : at)); o.rotation.set(...(typeof r === "function" ? r(t) : r)); o.scale.setScalar(s); o.visible = show ? show(t) : true; },
});
const paperTex = (k: "bday" | "santa") => TX.canvasTex("wrap" + k, 256, 256, (g, w, h) => {
  g.fillStyle = k === "bday" ? "#3fb8c8" : "#c8302c"; g.fillRect(0, 0, w, h); const r = rng(k === "bday" ? 3 : 8);
  if (k === "bday") for (let i = 0; i < 46; i++) { g.fillStyle = ["#F6F1E7", "#E8B04A", "#f06a8a", "#1F2F5E"][i % 4]; g.save(); g.translate(r() * w, r() * h); g.rotate(r() * 6); g.fillRect(-10, -4, 20, 8); g.restore(); }
  else for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = 32 + x * 64, cy = 32 + y * 64; if ((x + y) % 2) { g.fillStyle = "#F6F1E7"; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); } else { g.fillStyle = "#2f7a4a"; g.beginPath(); g.moveTo(cx, cy - 20); g.lineTo(cx + 17, cy + 16); g.lineTo(cx - 17, cy + 16); g.fill(); g.fillStyle = "#E8B04A"; g.beginPath(); g.arc(cx, cy - 21, 5, 0, 7); g.fill(); } }
});
export const giftBox = (k: "bday" | "santa", ribbon = true) => () => {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: paperTex(k), roughness: 0.6 });
  box(g, [0.36, 0.26, 0.3], [0, 0.13, 0], m);
  if (ribbon) { const c = k === "bday" ? 0xe8b04a : 0xf6f1e7; box(g, [0.366, 0.266, 0.04], [0, 0.13, 0], c); box(g, [0.04, 0.266, 0.306], [0, 0.13, 0], c); [-1, 1].forEach((s) => mesh(g, new THREE.TorusGeometry(0.05, 0.016, 8, 20), c, [0.045 * s, 0.29, 0], [0, 0, 0.5 * s], [1, 0.7, 1])); }
  return g;
};
/** the second layer of paper rising up around the box: k(t) 0..1 */
export const wrapShell = (p: V3, k: (t: number) => number): VProp => ({ id: "shell", build: () => { const g = new THREE.Group(); box(g, [0.38, 0.275, 0.32], [0, 0.1375, 0], new THREE.MeshStandardMaterial({ map: paperTex("santa"), roughness: 0.6 })); return g; }, update: (o, t) => { o.position.set(...p); o.scale.set(1, Math.max(0.02, k(t)), 1); } });
export const paperRoll = () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.045, 0.045, 0.5, 20), new THREE.MeshStandardMaterial({ map: paperTex("santa"), roughness: 0.6 }), [0, 0, 0], [0, 0, PI / 2]); return g; };
const lines = (key: string, w: number, h: number, bg: string, rows: [string, number, number, string, string?][]) => TX.canvasTex(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; rows.forEach(([s, y, px, col, f]) => { g.fillStyle = col; g.font = `${f ?? "900"} ${px}px Nunito, Arial`; g.fillText(s, w / 2, y); }); });
/** a sheet cake seen from above: huge MERRY CHRISTMAS, tiny "and Max" */
export const cake = () => {
  const g = new THREE.Group();
  mesh(g, new THREE.CylinderGeometry(0.5, 0.5, 0.02, 48), 0xd8dce4, [0, 0.01, 0]); box(g, [0.74, 0.13, 0.52], [0, 0.085, 0], 0xf6efe4);
  const t = lines("cake", 900, 630, "#fbf6ec", [["MERRY", 170, 170, "#c8302c"], ["CHRISTMAS", 340, 140, "#2f7a4a"], ["and Max", 520, 46, "#1F2F5E", "700"]]);
  const top = mesh(g, new THREE.PlaneGeometry(0.7, 0.49), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), [0, 0.152, 0], [-PI / 2, 0, 0]); top.castShadow = false;
  for (let i = 0; i < 26; i++) { const a = i / 26, per = a * 4, s = Math.floor(per), u = per - s, x = [-0.37 + 0.74 * u, 0.37, 0.37 - 0.74 * u, -0.37][s], z = [0.26, 0.26 - 0.52 * u, -0.26, -0.26 + 0.52 * u][s]; mesh(g, new THREE.SphereGeometry(0.022, 12, 8), i % 2 ? 0xc8302c : 0x2f7a4a, [x, 0.155, z]); }
  return g;
};
/** long table along z with chairs; hats[i] puts a party hat on that chair's plate */
export const longTable = (n = 5, len = 3.4, hats = true, food = false) => () => {
  const g = new THREE.Group(); box(g, [0.95, 0.05, len], [0, 0.74, 0], 0xf4efe6); box(g, [0.99, 0.16, len + 0.04], [0, 0.68, 0], 0xc8302c);
  [-1, 1].forEach((s) => [-1, 1].forEach((k) => box(g, [0.06, 0.7, 0.06], [0.4 * s, 0.35, (len / 2 - 0.1) * k], 0x5a4030)));
  for (let i = 0; i < n; i++) [-1, 1].forEach((s) => {
    const z = -len / 2 + (i + 0.5) * (len / n), c = new THREE.Group(); c.position.set(0.82 * s, 0, z); c.rotation.y = s > 0 ? -PI / 2 : PI / 2; g.add(c);
    box(c, [0.42, 0.05, 0.42], [0, 0.46, 0], 0x7a5a40); box(c, [0.42, 0.5, 0.05], [0, 0.73, -0.21], 0x7a5a40); [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([a, b]) => box(c, [0.04, 0.46, 0.04], [a, 0.23, b], 0x5a4030));
    mesh(g, new THREE.CylinderGeometry(0.12, 0.09, 0.015, 28), 0xffffff, [0.3 * s, 0.775, z]);
    if (hats) mesh(g, new THREE.ConeGeometry(0.075, 0.17, 20), [0xe8b04a, 0x3fb8c8, 0xf06a8a, 0x5ab06a][(i * 2 + (s > 0 ? 1 : 0)) % 4], [0.3 * s, 0.865, z]);
    if (food) { mesh(g, new THREE.SphereGeometry(0.055, 14, 10), [0xc8783a, 0x6ab04a, 0xe8c07a][i % 3], [0.3 * s, 0.8, z], [0, 0, 0], [1.2, 0.6, 1]); mesh(g, new THREE.CylinderGeometry(0.03, 0.026, 0.1, 14), 0xf0b83a, [0.14 * s, 0.81, z + 0.1]); }
  });
  if (food) [-0.9, 0, 0.9].forEach((z, i) => { mesh(g, new THREE.CylinderGeometry(0.17, 0.12, 0.06, 28), 0xf6f1e7, [0, 0.8, z]); mesh(g, new THREE.SphereGeometry(0.12, 20, 14), [0xb8642a, 0x7ab04a, 0xe8b04a][i], [0, 0.85, z], [0, 0, 0], [1, 0.7, 1]); });
  return g;
};
/** houses across the street: dark, then all lit. on(t) 0..1 per house with a small ripple */
export const houseRow = (on: (t: number, i: number) => number): VProp => ({
  id: "row", build: () => {
    const g = new THREE.Group(), r = rng(31), hs: { win: THREE.MeshBasicMaterial; bulbs: THREE.Sprite[]; halo: THREE.Sprite }[] = [];
    [[-7.4, 11, 0x5a6a8a], [-2.5, 10, 0x8a5a4a], [2.6, 10.4, 0x5a7a6a], [7.6, 11, 0x7a6a5a], [-5, 17, 0x6a5a6a], [0.4, 17, 0x4a6a7a], [5.6, 17, 0x7a5a6a]].forEach(([x, z, c], i) => {
      const h = new THREE.Group(), up = i > 3 ? 1.6 : 0; h.position.set(x, up, z); g.add(h); box(h, [4.2, 2.6, 2.4], [0, 1.3, 1.2], c); if (up) box(h, [5.4, 1.7, 3], [0, -0.85, 1.2], 0xe4e8f2);
      const roof = mesh(h, new THREE.ConeGeometry(3.3, 1.5, 4), 0x2c2a34, [0, 3.3, 1.2], [0, PI / 4, 0], [1, 1, 0.65]); roof.castShadow = false;
      const win = new THREE.MeshBasicMaterial({ color: 0x141a2a, toneMapped: false }); [-1.25, 1.25].forEach((wx) => { const w = box(h, [0.9, 0.85, 0.04], [wx, 1.45, -0.02], win); w.castShadow = false; }); box(h, [0.8, 1.7, 0.05], [0, 0.85, -0.02], 0x3a2c2a);
      const bulbs: THREE.Sprite[] = [];
      for (let k = 0; k < 26; k++) { const s = glow([0xff4a3a, 0xffc040, 0x4ad06a, 0x4a9aff, 0xff8ad0][k % 5], 0.52, 1); const u = k / 25; s.position.set(-2.15 + 4.3 * u, 2.62 - 0.1 * Math.sin(u * PI * 6) ** 2, -0.12); h.add(s); bulbs.push(s); }
      for (let k = 0; k < 14; k++) { const s = glow([0xffc040, 0xff4a3a, 0x4a9aff][k % 3], 0.36, 1), y = r(); s.position.set(-2.6 + (r() - 0.5) * (1 - y) * 0.9, 0.3 + y * 1.4, -0.7); h.add(s); bulbs.push(s); }
      const tr = mesh(h, new THREE.ConeGeometry(0.5, 1.7, 20), 0x244a36, [-2.6, 0.95, -0.5]); tr.castShadow = false;
      const halo = glow(0xffc070, 5.5, 0.35); halo.position.set(0, 1.6, -0.5); h.add(halo); hs.push({ win, bulbs, halo });
    });
    g.userData.hs = hs; return g;
  },
  update: (g, t) => (g.userData.hs as any[]).forEach((h, i) => { const k = clamp01(on(t, i)); h.win.color.setHex(0x141a2a).lerp(new THREE.Color(0xffd890), k); h.halo.material.opacity = 0.35 * k; h.bulbs.forEach((s: THREE.Sprite, j: number) => { s.visible = k > 0.02; (s.material as THREE.SpriteMaterial).opacity = k * (0.8 + 0.2 * Math.sin(t * 3 + j)); }); }),
});
export const lawn = (): VProp => prop("lawn", () => { const g = new THREE.Group(); const m = mesh(g, new THREE.PlaneGeometry(70, 70), 0x7ab84e, [0, 0, 0], [-PI / 2, 0, 0]); m.castShadow = false; const r = rng(6); for (let i = 0; i < 60; i++) mesh(g, new THREE.SphereGeometry(0.03, 8, 6), [0xf6f1e7, 0xf0c83a, 0xf08aa8][i % 3], [(r() - 0.5) * 9, 0.03, (r() - 0.5) * 7]); return g; }, [0, 0.045, 0]);
export const pool = () => { const g = new THREE.Group(); [0, 1].forEach((i) => mesh(g, new THREE.TorusGeometry(0.8, 0.1, 14, 48), i ? 0xf6f1e7 : 0x3f8ae0, [0, 0.1 + i * 0.16, 0], [PI / 2, 0, 0])); const w = mesh(g, new THREE.CircleGeometry(0.78, 40), new THREE.MeshStandardMaterial({ color: 0x6ad0f0, roughness: 0.15 }), [0, 0.24, 0], [-PI / 2, 0, 0]); w.castShadow = false; mesh(g, new THREE.TorusGeometry(0.16, 0.06, 12, 28), 0xf0c83a, [0.3, 0.27, 0.2], [PI / 2, 0, 0]); return g; };
export const bunting = () => { const g = new THREE.Group(); for (let i = 0; i < 17; i++) { const u = i / 16, m = mesh(g, new THREE.ConeGeometry(0.11, 0.22, 3), [0xe8b04a, 0xf06a8a, 0x3fb8c8, 0xf6f1e7][i % 4], [-2.4 + 4.8 * u, 2.62 - 0.35 * Math.sin(PI * u), 0], [PI, 0, 0], [1, 1, 0.15]); m.castShadow = false; } return g; };
/** a family car, front toward +z, no windscreen glass so faces stay clear */
export const buildCar = (col = 0x3a7ab8) => () => {
  const g = new THREE.Group(), body = mat(col, 0.45), dark = 0x22242c;
  box(g, [1.9, 0.5, 4.0], [0, 0.62, 0], body); box(g, [1.8, 0.12, 1.15], [0, 0.9, 1.4], body, [0.06, 0, 0]); box(g, [1.8, 0.12, 0.6], [0, 0.9, -1.7], body);
  box(g, [1.74, 0.07, 1.95], [0, 1.84, -0.3], body);
  [-1, 1].forEach((s) => { box(g, [0.06, 1.0, 0.08], [0.86 * s, 1.36, 0.82], body, [-0.3, 0, 0]); box(g, [0.06, 1.0, 0.1], [0.86 * s, 1.36, -0.2], body); box(g, [0.06, 1.0, 0.1], [0.86 * s, 1.36, -1.3], body, [0.12, 0, 0]);
    const hl = mesh(g, new THREE.SphereGeometry(0.13, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff4d0, toneMapped: false }), [0.68 * s, 0.68, 1.99], [0, 0, 0], [1, 1, 0.35]); hl.castShadow = false;
    const tl = box(g, [0.26, 0.13, 0.04], [0.72 * s, 0.7, -2.01], new THREE.MeshBasicMaterial({ color: 0xe02a24, toneMapped: false })); tl.castShadow = false;
    [-1.25, 1.25].forEach((z) => { mesh(g, new THREE.CylinderGeometry(0.34, 0.34, 0.24, 28), 0x1a1a20, [0.86 * s, 0.34, z], [0, 0, PI / 2]); mesh(g, new THREE.CylinderGeometry(0.17, 0.17, 0.26, 20), 0xc8ccd4, [0.86 * s, 0.34, z], [0, 0, PI / 2]); }); });
  box(g, [1.5, 0.12, 0.06], [0, 0.55, 2.0], dark); box(g, [1.9, 0.12, 0.1], [0, 0.42, 2.0], 0xc8ccd4); box(g, [1.9, 0.12, 0.1], [0, 0.42, -2.0], 0xc8ccd4); box(g, [0.42, 0.14, 0.03], [0, 0.62, -2.02], 0xf6f1e7);
  box(g, [1.7, 0.02, 1.7], [0, 0.885, -0.15], 0x5a4c42); box(g, [1.66, 0.12, 0.5], [0, 0.93, -0.8], 0x6a5a4c); box(g, [1.66, 0.5, 0.14], [0, 1.08, -1.08], 0x6a5a4c);                                                                              // back seat
  mesh(g, new THREE.TorusGeometry(0.17, 0.02, 10, 28), dark, [0.42, 1.02, 0.62], [-0.5, 0, 0]); box(g, [1.74, 0.1, 0.3], [0, 0.95, 0.8], dark);
  return g;
};
/** road along z with trees sliding past (speed in m/s) */
export const roadside = (speed: number, station = false, snow = false): VProp => ({
  id: "road", build: () => {
    const g = new THREE.Group(), gr = mesh(g, new THREE.PlaneGeometry(120, 160), snow ? 0xeef2f8 : 0x8ab860, [0, 0, 0], [-PI / 2, 0, 0]), rd = mesh(g, new THREE.PlaneGeometry(5.6, 160), 0x5a5e68, [0, 0.01, 0], [-PI / 2, 0, 0]); gr.castShadow = rd.castShadow = false;
    const mv = new THREE.Group(); g.add(mv); const r = rng(14);
    for (let i = 0; i < 28; i++) box(mv, [0.14, 0.01, 1.4], [0, 0.03, -56 + i * 4], 0xf6f1e7);
    for (let i = 0; i < 28; i++) [-1, 1].forEach((s) => { if (station && s > 0) return; const x = s * (4.6 + r() * 4), z = -56 + i * 4 + r(); mesh(mv, new THREE.CylinderGeometry(0.1, 0.14, 1.2, 10), 0x5a4030, [x, 0.6, z]); mesh(mv, new THREE.SphereGeometry(0.75 + r() * 0.35, 18, 14), [0x4a8a4a, 0x5a9a50, 0x3f7a48][i % 3], [x, 1.8, z]); });
    if (station) {
      const st = new THREE.Group(); st.position.set(4.0, 0, -2.6); g.add(st); box(st, [4.4, 0.05, 8], [0, 0.02, 0], 0xb8bcc4); box(st, [4.0, 0.3, 5], [0, 3.3, 0], 0xf6f1e7); box(st, [4.06, 0.12, 5.06], [0, 3.2, 0], 0xd8483a);
      [-1.7, 1.7].forEach((z) => box(st, [0.16, 3.2, 0.16], [0, 1.6, z], 0xd8dce4)); [-0.9, 0.9].forEach((z) => { box(st, [0.55, 1.5, 0.42], [-0.1, 0.8, z], 0xd8483a); box(st, [0.42, 0.4, 0.44], [-0.1, 1.2, z], 0x22303a); mesh(st, new THREE.TorusGeometry(0.2, 0.025, 8, 20, PI), 0x1a1a20, [-0.42, 0.9, z], [0, 0, 0]); });
      const sg = box(st, [1.5, 0.75, 0.1], [-1.2, 3.95, 2.4], new THREE.MeshBasicMaterial({ map: lines("gas", 400, 200, "#1F2F5E", [["GAS", 108, 130, "#E8B04A"]]), toneMapped: false })); sg.castShadow = false;
    }
    g.userData.mv = mv; return g;
  }, update: (g, t) => { g.position.set(0, 0.05, 0); (g.userData.mv as THREE.Group).position.z = -((t * speed) % 4); },
});
export const cone = (r: Rig) => { const g = new THREE.Group(); mesh(g, new THREE.ConeGeometry(0.06, 0.18, 18), 0xd8a05a, [0, 0, 0], [PI, 0, 0]); mesh(g, new THREE.SphereGeometry(0.075, 18, 14), 0xf6a8c0, [0, 0.12, 0]); g.position.set(0, -0.1, 0.09); g.rotation.x = 1.3; g.scale.setScalar(1.5); r.armR.wr.add(g); };
export const buildDog = () => {
  const g = new THREE.Group(), c = 0xc88a4a, e = 0x8a5a30; mesh(g, new THREE.CapsuleGeometry(0.15, 0.34, 10, 20), c, [0, 0.38, 0], [PI / 2, 0, 0]);
  const legs = [[-0.09, 0.17], [0.09, 0.17], [-0.09, -0.17], [0.09, -0.17]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.3, z); g.add(l); mesh(l, new THREE.CapsuleGeometry(0.045, 0.18, 6, 12), c, [0, -0.13, 0]); return l; });
  const h = new THREE.Group(); h.position.set(0, 0.62, 0.3); g.add(h); mesh(h, new THREE.SphereGeometry(0.17, 24, 18), c); mesh(h, new THREE.SphereGeometry(0.09, 18, 14), 0xf0dcc0, [0, -0.05, 0.14], [0, 0, 0], [1, 0.8, 1.1]); mesh(h, new THREE.SphereGeometry(0.032, 12, 10), 0x1a1414, [0, -0.01, 0.23]);
  [-1, 1].forEach((s) => { mesh(h, new THREE.SphereGeometry(0.026, 12, 10), 0x1a1414, [0.07 * s, 0.05, 0.15]); mesh(h, new THREE.CapsuleGeometry(0.045, 0.12, 6, 12), e, [0.16 * s, 0.02, 0], [0, 0, 0.3 * s]); }); mesh(h, new THREE.CapsuleGeometry(0.025, 0.05, 6, 10), 0xf07a8a, [0, -0.13, 0.17]);
  const tail = new THREE.Group(); tail.position.set(0, 0.46, -0.3); g.add(tail); mesh(tail, new THREE.CapsuleGeometry(0.03, 0.18, 6, 10), c, [0, 0.1, -0.04], [-0.5, 0, 0]); g.userData = { legs, tail, h }; return g;
};
export const dog = (at: (t: number) => { p: V3; ry: number; run: number }, s = 1): VProp => ({ id: "dog", build: buildDog, update: (g, t) => { const a = at(t), u = g.userData; g.position.set(a.p[0], a.p[1] + a.run * 0.06 * Math.abs(Math.sin(t * 14)), a.p[2]); g.rotation.set(0, a.ry, 0); g.scale.setScalar(s); u.legs.forEach((l: THREE.Group, i: number) => (l.rotation.x = a.run * 0.8 * Math.sin(t * 14 + (i === 0 || i === 3 ? 0 : PI)))); u.tail.rotation.z = 0.6 * Math.sin(t * 16); u.h.rotation.x = 0.06 * Math.sin(t * 9); } });
/** wall of family photos; frame `one` (col 2, row 2) shows only Max's elbow at the edge */
export const photoWall = () => {
  const g = new THREE.Group(); box(g, [3.4, 3.4, 0.05], [0, 1.6, -0.05], 0x5a4a5a);
  const face = (c: CanvasRenderingContext2D, x: number, y: number, k: number, who: number) => {
    c.fillStyle = who ? "#f0b83a" : "#3f9a66"; c.beginPath(); c.ellipse(x, y + 92 * k, 58 * k, 62 * k, 0, 0, 7); c.fill(); c.fillStyle = "#4a3020"; c.beginPath(); c.arc(x, y - 8 * k, (who ? 54 : 49) * k, 0, 7); c.fill(); if (who) c.fillRect(x - 54 * k, y - 8 * k, 108 * k, 46 * k);
    c.fillStyle = "#e2a57c"; c.beginPath(); c.arc(x, y + 6 * k, 41 * k, 0, 7); c.fill(); c.fillStyle = "#2a1a12"; [-14, 14].forEach((d) => { c.beginPath(); c.arc(x + d * k, y, 6 * k, 0, 7); c.fill(); }); c.strokeStyle = "#4a1e1e"; c.lineWidth = 5 * k; c.beginPath(); c.arc(x, y + 12 * k, 17 * k, 0.3, 2.84); c.stroke();
  };
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
    const one = x === 2 && y === 2, i = y * 5 + x, tex = TX.canvasTex("fam" + i, 256, 200, (c, w, h) => {
      c.fillStyle = ["#a8d4f0", "#f0d8a8", "#b8e0b0", "#e8c0d0"][i % 4]; c.fillRect(0, 0, w, h); if (one) { face(c, 80, 84, 0.85, 0); face(c, 158, 86, 0.85, 1); c.strokeStyle = "#1F2F5E"; c.lineWidth = 34; c.lineJoin = "round"; c.beginPath(); c.moveTo(262, 92); c.lineTo(222, 134); c.lineTo(262, 176); c.stroke(); }
      else if (i % 3 === 0) { face(c, 82, 84, 0.9, 0); face(c, 174, 84, 0.9, 1); } else face(c, 128, 88, 1.15, i % 2);
    });
    const px = (x - 2) * 0.6 + 0.03 * ((i * 7) % 3 - 1), py = 2.75 - y * 0.52; box(g, [0.5, 0.41, 0.03], [px, py, 0], [0xe8b04a, 0xf6f1e7, 0x7a5a40][i % 3]); const p = mesh(g, new THREE.PlaneGeometry(0.44, 0.35), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), [px, py, 0.017]); p.castShadow = false;
  }
  return g;
};
export const ONE: V3 = [0, 1.71, 0];
export const buildPad = (cable = false) => () => { const g = new THREE.Group(), c = 0x4a5ad0; box(g, [0.2, 0.05, 0.1], [0, 0, 0], c); [-1, 1].forEach((s) => { mesh(g, new THREE.SphereGeometry(0.052, 18, 14), c, [0.1 * s, -0.005, 0.02], [0, 0, 0], [1, 0.8, 1.25]); mesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.03, 16), 0x22242c, [0.045 * s, 0.035, 0.025]); }); [0xe8b04a, 0xf06a8a, 0x5ab06a].forEach((k, i) => mesh(g, new THREE.SphereGeometry(0.013, 10, 8), k, [0.08 + 0.026 * (i - 1), 0.034, -0.01 + 0.02 * (i % 2)])); if (cable) mesh(g, new THREE.CylinderGeometry(0.009, 0.009, 0.05, 10), 0x22242c, [0, 0, -0.07], [PI / 2, 0, 0]); return g; };
export const cable = (id: string, pts: V3[], plug = true): VProp => ({ id, build: () => {
  const g = new THREE.Group(), cu = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); mesh(g, new THREE.TubeGeometry(cu, 90, 0.011, 8), 0x22242c);
  if (plug) { const e = pts[pts.length - 1], q = pts[pts.length - 2], pl = new THREE.Group(); pl.position.set(...e); pl.rotation.y = Math.atan2(e[0] - q[0], e[2] - q[2]); g.add(pl); pl.scale.setScalar(1.7); box(pl, [0.09, 0.045, 0.11], [0, 0.01, 0.05], 0x4a5ad0); box(pl, [0.055, 0.022, 0.05], [0, 0.01, 0.125], 0xd8dce4); }
  return g; } });
const gameTex = (over: boolean) => TX.canvasTex("game" + over, 512, 300, (g, w, h) => {
  g.fillStyle = over ? "#241030" : "#3a2a8a"; g.fillRect(0, 0, w, h); if (over) { g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f06a6a"; g.font = "900 84px Nunito"; g.fillText("GAME OVER", w / 2, 120); g.fillStyle = "#F6F1E7"; g.font = "900 46px Nunito"; g.fillText("0:03", w / 2, 210); return; }
  g.fillStyle = "#5ab06a"; g.fillRect(0, 240, w, 60); g.fillStyle = "#E8B04A"; [[60, 190], [150, 150], [330, 170], [420, 120]].forEach(([x, y]) => g.fillRect(x, y, 70, 16)); g.fillStyle = "#3fc8e0"; g.beginPath(); g.arc(120, 214, 24, 0, 7); g.fill(); g.fillStyle = "#f06a8a"; g.beginPath(); g.moveTo(370, 240); g.lineTo(400, 190); g.lineTo(430, 240); g.fill();
});
export const gameTv = (p: V3, over: (t: number) => boolean, ry = 0): VProp => ({ id: "tv", build: () => { const g = new THREE.Group(); box(g, [1.3, 0.45, 0.4], [0, 0.225, 0], 0x5a4030); box(g, [1.25, 0.78, 0.07], [0, 0.88, 0], 0x1a1a20); const s = mesh(g, new THREE.PlaneGeometry(1.15, 0.68), new THREE.MeshBasicMaterial({ map: gameTex(false), toneMapped: false }), [0, 0.88, 0.04]); s.castShadow = false; g.userData.s = s; return g; }, update: (g, t) => { g.position.set(...p); g.rotation.set(0, ry, 0); const m = (g.userData.s as THREE.Mesh).material as THREE.MeshBasicMaterial, x = gameTex(over(t)); if (m.map !== x) { m.map = x; m.needsUpdate = true; } } });
export const tableLamp = () => { const g = new THREE.Group(); mesh(g, new THREE.SphereGeometry(0.13, 24, 18), 0x3f8ab8, [0, 0.13, 0]); mesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.14, 12), 0xd8dce4, [0, 0.3, 0]); mesh(g, new THREE.CylinderGeometry(0.11, 0.19, 0.2, 28), 0xf6e4b8, [0, 0.45, 0]); return g; };
export const shards = (p: V3, at: number): VProp => ({ id: "shards", build: () => { const g = new THREE.Group(), r = rng(9); for (let i = 0; i < 16; i++) { const m = mesh(g, new THREE.TetrahedronGeometry(0.035 + r() * 0.035), 0x3f8ab8); m.userData.d = [r() * 6.3, 0.4 + r() * 0.9, r()]; } return g; }, update: (g, t) => { g.position.set(...p); g.visible = t >= at; const u = Math.min(0.55, Math.max(0, t - at)); g.children.forEach((m) => { const [a, v, k] = m.userData.d; m.position.set(Math.cos(a) * v * u, Math.max(0.03, 0.1 + (1.6 + k) * u - 4.9 * u * u), Math.sin(a) * v * u * 0.8); m.rotation.set(u * 9 * k, a, u * 7); }); } });
export const ball = () => { const g = new THREE.Group(); mesh(g, new THREE.SphereGeometry(0.13, 28, 20), 0xf08a2a); mesh(g, new THREE.TorusGeometry(0.13, 0.007, 8, 40), 0x22242c); mesh(g, new THREE.TorusGeometry(0.13, 0.007, 8, 40), 0x22242c, [0, 0, 0], [0, PI / 2, 0]); return g; };
export const sideTable = () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.27, 0.27, 0.04, 32), 0x7a5a40, [0, 0.58, 0]); mesh(g, new THREE.CylinderGeometry(0.04, 0.06, 0.56, 14), 0x5a4030, [0, 0.29, 0]); return g; };
/** printer that smokes and spits paper */
export const printer = (p: V3): VProp => ({ id: "printer", build: () => {
  const g = new THREE.Group(); box(g, [0.5, 0.2, 0.36], [0, 0.1, 0], 0xe4e6ea); box(g, [0.42, 0.05, 0.3], [0, 0.22, -0.02], 0x3a3e48); box(g, [0.36, 0.03, 0.05], [0, 0.07, 0.18], 0x22242c); const l = mesh(g, new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false }), [0.2, 0.205, 0.15]);
  const sm = Array.from({ length: 12 }, () => { const s = glow(0xb8bcc8, 0.4, 0.5); (s.material as THREE.SpriteMaterial).blending = THREE.NormalBlending; g.add(s); return s; }), ps = Array.from({ length: 9 }, () => { const m = mesh(g, new THREE.BoxGeometry(0.2, 0.004, 0.27), 0xffffff); return m; }); g.userData = { sm, ps, l }; return g;
}, update: (g, t) => { g.position.set(p[0] + 0.008 * Math.sin(t * 70), p[1], p[2]); const u = g.userData; u.l.visible = Math.sin(t * 12) > 0; u.sm.forEach((s: THREE.Sprite, i: number) => { const k = (t * 0.5 + i / 12) % 1; s.position.set(0.12 * Math.sin(i * 2.1 + t), 0.25 + 0.9 * k, -0.05); s.scale.setScalar(0.15 + 0.5 * k); (s.material as THREE.SpriteMaterial).opacity = 0.5 * (1 - k); }); u.ps.forEach((m: THREE.Mesh, i: number) => { const k = (t * 0.7 + i / 9) % 1; m.position.set((((i * 37) % 9) / 9 - 0.45) * 1.3 * k, 0.09 + 0.75 * k - 1.0 * k * k, 0.2 + 0.75 * k); m.rotation.set(k * 5, i, k * 3); }); } });
export const tape = () => { const g = new THREE.Group(); box(g, [0.9, 0.035, 0.012], [0, 0, 0], 0xf0c83a); for (let i = 0; i < 18; i++) box(g, [0.006, i % 3 ? 0.012 : 0.024, 0.014], [-0.43 + i * 0.05, 0.008, 0], 0x22242c); box(g, [0.09, 0.09, 0.05], [0.48, 0, 0], 0xd8483a); return g; };
export const plate = (cut: (t: number) => number, p: V3): VProp => ({ id: "plate", build: () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.19, 0.14, 0.02, 36), 0xffffff); const ps = Array.from({ length: 6 }, (_, i) => box(g, [0.045, 0.045, 0.13], [0, 0.035, 0], 0x9a5a34)); mesh(g, new THREE.SphereGeometry(0.035, 12, 8), 0x5ab04a, [0.12, 0.03, 0.05]); mesh(g, new THREE.SphereGeometry(0.03, 12, 8), 0x5ab04a, [0.12, 0.03, -0.02]); g.userData.ps = ps; return g; }, update: (g, t) => { g.position.set(...p); const k = cut(t); g.userData.ps.forEach((m: THREE.Mesh, i: number) => { const on = k * 6 > i ? 1 : 0; m.position.x = -0.12 + i * 0.0455 + on * 0.004 * i - 0.01; m.rotation.y = on * 0.25 * (i % 2 ? 1 : -1); }); } });
export const knife = (r: Rig) => { const g = new THREE.Group(); box(g, [0.02, 0.1, 0.03], [0, 0, 0], 0x22242c); box(g, [0.006, 0.15, 0.03], [0, -0.12, 0], 0xd8dce4); g.position.set(0, -0.12, 0.05); g.rotation.x = 0.5; r.armR.wr.add(g); };
/** a shirt three sizes too big, down to the knees, with long sleeves */
export const bigShirt = (r: Rig) => { const c = 0xf0b83a; mesh(r.root, new THREE.CylinderGeometry(0.3, 0.42, 0.86, 40), c, [0, 0.82, 0], [0, 0, 0], [1.1, 1, 0.95]); mesh(r.root, new THREE.SphereGeometry(0.31, 40, 14, 0, PI * 2, 0, PI / 2), c, [0, 1.13, 0], [0, 0, 0], [1.1, 0.5, 0.95]); [r.armL, r.armR].forEach((a) => { mesh(a.sh, new THREE.CylinderGeometry(0.12, 0.15, 0.36, 24), c, [0, -0.12, 0]); mesh(a.el, new THREE.CylinderGeometry(0.13, 0.15, 0.3, 24), c, [0, -0.14, 0]); }); };
export const tears = (at: { x: number; y: number; z: number }): VProp => ({ id: "tears", build: () => { const g = new THREE.Group(); for (let i = 0; i < 14; i++) mesh(g, new THREE.SphereGeometry(0.02, 10, 8), new THREE.MeshStandardMaterial({ color: 0x7ac8ff, roughness: 0.15 }), [0, 0, 0], [0, 0, 0], [1, 1.4, 1]); return g; }, update: (g, t) => g.children.forEach((m, i) => { const s = i % 2 ? 1 : -1, k = (t * 1.6 + i / 14) % 1; m.position.set(at.x + s * (0.12 + 0.34 * k), at.y + 0.02 + 0.5 * k - 1.3 * k * k, at.z + 0.24 + 0.12 * k); }) });

// ------------------------------------------------------------------ overlays
const AMB = "#E8B04A", CREAM = "#F6F1E7", INK = "#1B1A1F", NAVY = "#1F2F5E";
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: "stroke fill" }) as React.CSSProperties;
const pop = (t: number, at = 0, k = 0.3) => 1 + k * (1 - smoothstep((t - at) / 0.18));
/** our age marker: a tear-off calendar card, top right */
export const Age: React.FC<{ t: number; n: number }> = ({ t, n }) => (
  <div style={{ position: "absolute", right: 125, top: 130, transform: `rotate(4deg) scale(${pop(t)})`, transformOrigin: "50% 0", width: 210, borderRadius: 26, overflow: "hidden", border: `8px solid ${INK}`, background: CREAM, textAlign: "center" }}>
    <div style={{ background: NAVY, color: CREAM, font: "900 46px Nunito", letterSpacing: 6, padding: "4px 0 6px" }}>AGE</div>
    <div style={{ color: INK, font: "400 128px 'Archivo Black'", lineHeight: 1.12, paddingBottom: 8 }}>{n}</div>
  </div>
);
export const EndQ: React.FC<{ t: number; at: number; text: string }> = ({ t, at, text }) => t < at ? null : (
  <div style={{ position: "absolute", left: 50, right: 50, top: 190, textAlign: "center", transform: `scale(${pop(t, at)})`, font: "400 116px 'Archivo Black'", lineHeight: 1.04, color: AMB, whiteSpace: "pre-line", ...stroke(18) }}>{text}</div>
);
export const Calling: React.FC<{ t: number; at: number; x: number; y: number; name: string; col: string }> = ({ t, at, x, y, name, col }) => t < at ? null : (
  <div style={{ position: "absolute", left: x, top: y, width: 400, transform: `rotate(${2.2 * Math.sin(t * 38)}deg) scale(${pop(t, at)})`, background: CREAM, border: `8px solid ${INK}`, borderRadius: 36, padding: "18px 26px", display: "flex", alignItems: "center", gap: 22 }}>
    <div style={{ width: 78, height: 78, borderRadius: 40, background: col, border: `6px solid ${INK}` }} /><div style={{ color: INK }}><div style={{ font: "900 50px Nunito", lineHeight: 1 }}>{name}</div><div style={{ font: "700 34px Nunito", color: "#6a665e" }}>calling...</div></div>
  </div>
);
export const Stamp: React.FC<{ t: number; at: number; text: string }> = ({ t, at, text }) => t < at ? null : (
  <div style={{ position: "absolute", left: 70, top: 170, transform: `scale(${pop(t, at)})`, font: "400 124px 'Archivo Black'", color: AMB, ...stroke(19) }}>{text}</div>
);
/** grass in front of the house, behind the pavement */
export const grass = (): VProp => prop("grass", () => { const g = new THREE.Group(); const m = mesh(g, new THREE.PlaneGeometry(60, 21.9), 0x7ab84e, [0, 0, -9.05], [-PI / 2, 0, 0]); m.castShadow = false; return g; }, [0, 0.05, 0]);
export const Label: React.FC<{ t: number; at: number; cross: number }> = ({ t, at, cross }) => t < at ? null : (
  <div style={{ position: "absolute", left: 60, top: 130, width: 380, transform: `rotate(-3deg) scale(${pop(t, at)})`, background: CREAM, border: `8px solid ${INK}`, borderRadius: 18, padding: "22px 36px", font: "900 72px Nunito", color: INK, lineHeight: 1.24 }}>
    {["BEN", "LILY"].map((s, i) => <div key={s} style={{ position: "relative", display: "table", color: "#8a857a" }}>{s}<div style={{ position: "absolute", left: -10, top: "50%", height: 12, borderRadius: 6, background: "#d8483a", width: `calc((100% + 20px) * ${ease(t, cross + i * 0.25, cross + 0.2 + i * 0.25)})` }} /></div>)}
    <div style={{ color: NAVY }}>MAX</div>
  </div>
);
