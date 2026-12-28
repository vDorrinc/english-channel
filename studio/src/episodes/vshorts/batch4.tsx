/**
 * Batch 4 kit (follow-ups to the winners): white kitchen floor + mud, mop, wooden spoon, test paper, a pizza slice that scales,
 * a dock on a river with splashes, and an Ice Age clearing with a cave girl, a big cat and two loose sneakers.
 */
import * as THREE from "three";
import { rng, clamp01 } from "../../lib/util/random";
import { buildPerson, type Rig } from "../v04/people";
import { buildGrandpaNoCane } from "../v09/people";
import { phoneR } from "../v07/people";
import { MAX_COLORS } from "../../lib/max/buildMax";
import { glow } from "../v04/sets";
import * as TX from "../v04/tex";
import { PI, ease, type VProp, type V3 } from "./kit";
import { buildMomV } from "./Vertical";
import { kid, prop, gran0 } from "./family";

const mat = (c: number, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const mesh = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material | number, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) => {
  const o = new THREE.Mesh(geo, typeof m === "number" ? mat(m) : m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const box = (g: THREE.Object3D, s: V3, p: V3, c: THREE.Material | number, r: V3 = [0, 0, 0]) => mesh(g, new THREE.BoxGeometry(...s), c, p, r);

// ------------------------------------------------------------------ D1 · the clean floor
export const tiles = (): VProp => prop("tiles", () => {
  const tex = TX.canvasTex("tiles4", 128, 128, (c) => { c.fillStyle = "#f7f8fa"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#cfd6e0"; c.lineWidth = 5; c.strokeRect(0, 0, 128, 128); });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(16, 14);
  const g = new THREE.Group(), m = mesh(g, new THREE.PlaneGeometry(8, 7), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }), [0, 0, 0], [-PI / 2, 0, 0]); m.castShadow = false; return g;
}, [1.6, 0.012, 0.3]);
/** footprints: [x, z, yaw]; at(i) = when print i appears */
export const prints = (id: string, pts: V3[], at: (i: number) => number, col = 0x5a3a1c, y = 0.02, s = 1): VProp => ({ id, build: () => {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 });
  pts.forEach(([x, z, yaw]) => { const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = yaw; g.add(f); const a = mesh(f, new THREE.CircleGeometry(0.055 * s, 20), m, [0, 0, 0.05 * s], [-PI / 2, 0, 0], [1, 1.5, 1]), b = mesh(f, new THREE.CircleGeometry(0.045 * s, 18), m, [0, 0, -0.08 * s], [-PI / 2, 0, 0]); a.castShadow = b.castShadow = false; });
  return g; }, update: (g, t) => g.children.forEach((c, i) => { c.visible = t >= at(i); }) });
export const mopIn = (r: Rig) => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.016, 0.016, 1.3, 10), 0xc89a5e, [0, -0.1, 0]); box(g, [0.3, 0.07, 0.1], [0, -0.76, 0], 0x8ab0d8); for (let i = 0; i < 7; i++) mesh(g, new THREE.CapsuleGeometry(0.02, 0.1, 4, 8), 0xeef2f6, [-0.13 + i * 0.043, -0.84, 0]); g.position.set(0, -0.12, 0.06); r.armR.wr.add(g); };
export const spoonIn = (r: Rig) => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.013, 0.013, 0.34, 10), 0xc89a5e, [0, -0.1, 0]); mesh(g, new THREE.SphereGeometry(0.05, 18, 14), 0xb8864a, [0, -0.3, 0], [0, 0, 0], [1, 1.35, 0.45]); g.position.set(0, -0.12, 0.05); r.armR.wr.add(g); };
export const momMop = () => { const m = buildMomV(); mopIn(m); return m; };
export const granSpoon = () => { const m = gran0(); spoonIn(m); return m; };
export const paper = () => { const g = new THREE.Group(); const m = mesh(g, new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9, map: TX.canvasTex("mathF", 300, 400, (c) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 300, 400); c.fillStyle = "#1F2F5E"; c.font = "900 34px Nunito, Arial"; c.fillText("MATH TEST", 22, 50); c.strokeStyle = "#9ab0d8"; c.lineWidth = 5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(22, 90 + i * 30); c.lineTo(150, 90 + i * 30); c.stroke(); } c.strokeStyle = c.fillStyle = "#d8281e"; c.lineWidth = 14; c.beginPath(); c.arc(200, 270, 86, 0, 7); c.stroke(); c.font = "900 150px Nunito, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("F", 202, 280); }) })); m.castShadow = false; return g; };
/** pieces flying out from p at `at` and coming to rest on the floor */
export const bits = (id: string, p: V3, at: number, col = 0xffffff, n = 18, fy = 0.03): VProp => ({ id, build: () => { const g = new THREE.Group(), r = rng(11); for (let i = 0; i < n; i++) mesh(g, new THREE.TetrahedronGeometry(0.03 + r() * 0.04), col, [0, 0, 0], [0, 0, 0], [1, 0.4, 1]).userData.d = [r() * 6.3, 0.5 + r() * 1.1, 0.8 + r() * 1.6, r()]; return g; },
  update: (g, t) => { g.visible = t >= at; const u = Math.max(0, t - at); g.children.forEach((m) => { const [a, v, up, k] = m.userData.d, tl = (2 * up) / 9.8, uu = Math.min(u, tl); m.position.set(p[0] + Math.cos(a) * v * uu, Math.max(fy, p[1] + up * uu - 4.9 * uu * uu), p[2] + Math.sin(a) * v * uu); m.rotation.set(uu * 14 * k, a, uu * 9); }); } });

// ------------------------------------------------------------------ D2 · the slice
/** lies flat, tip toward +z, about 0.31 long at scale 1 */
export const buildSlice = () => {
  const g = new THREE.Group(), tri = (k: number) => { const s = new THREE.Shape(); s.moveTo(0, -0.17 * k); s.lineTo(0.125 * k, 0.13); s.lineTo(-0.125 * k, 0.13); s.closePath(); return s; };
  mesh(g, new THREE.ExtrudeGeometry(tri(1), { depth: 0.014, bevelEnabled: false }), 0xd8572a, [0, 0, 0], [-PI / 2, 0, 0]);
  mesh(g, new THREE.ExtrudeGeometry(tri(0.9), { depth: 0.012, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xf7c93e, roughness: 0.55 }), [0, 0.012, 0.004], [-PI / 2, 0, 0]);
  mesh(g, new THREE.CapsuleGeometry(0.026, 0.24, 8, 16), 0xd9a05a, [0, 0.018, -0.135], [0, 0, PI / 2]);
  [[0, -0.06], [-0.045, -0.02], [0.04, 0.0], [0.0, 0.07]].forEach(([x, z]) => mesh(g, new THREE.CylinderGeometry(0.026, 0.026, 0.008, 18), 0xb8301e, [x, 0.028, z]));
  return g;
};
export const pizza = (id: string, at: (t: number) => { p: V3; r?: V3; s: number; hide?: boolean }): VProp => ({ id, build: buildSlice, update: (o, t) => { const a = at(t); o.visible = !a.hide; o.position.set(...a.p); o.rotation.set(...(a.r ?? [0, 0, 0])); o.scale.setScalar(Math.max(1e-3, a.s)); } });
/** scale that jumps from a to b at `at` with a little overshoot */
export const grow = (t: number, at: number, a: number, b: number) => (t < at ? a : a + (b - a) * (ease(t, at, at + 0.16) + 0.25 * Math.sin(PI * clamp01((t - at) / 0.3))));
export const pizzaBox = () => { const g = new THREE.Group(); box(g, [0.42, 0.04, 0.42], [0, 0.02, 0], 0xe8dcc0); box(g, [0.42, 0.42, 0.02], [0, 0.23, -0.21], 0xe8dcc0, [-0.25, 0, 0]); const m = mesh(g, new THREE.CircleGeometry(0.11, 28), 0xd8483a, [0, 0.235, -0.185], [-0.25, 0, 0]); m.castShadow = false; return g; };

// ------------------------------------------------------------------ D3 · the dock
export const DY = 0.59, EDGE = 1.0;
export const dock = (): VProp => prop("dock", () => {
  const g = new THREE.Group(), w = mesh(g, new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: 0x2f8fd0, roughness: 0.22, metalness: 0.1 }), [0, 0, 0], [-PI / 2, 0, 0]); w.castShadow = false;
  box(g, [1.9, 0.09, 9], [0, 0.495, EDGE - 4.5], 0xb8804a); for (let i = 0; i < 26; i++) box(g, [1.9, 0.095, 0.02], [0, 0.496, EDGE - 0.17 - i * 0.345], 0x7a5230);
  for (let i = 0; i < 4; i++) [-1, 1].forEach((s) => mesh(g, new THREE.CylinderGeometry(0.09, 0.09, 1.5, 14), 0x6a4526, [0.98 * s, 0.15, EDGE - 0.15 - i * 2.9]));
  box(g, [90, 0.7, 30], [0, 0.2, -23], 0x7ab84e); box(g, [90, 0.3, 1.2], [0, 0.1, -7.6], 0xd8c890);
  const r = rng(21); for (let i = 0; i < 22; i++) { const x = -22 + i * 2.1 + r(), z = -10 - r() * 6; if (Math.abs(x) < 1.6) continue; mesh(g, new THREE.CylinderGeometry(0.16, 0.22, 1.8, 10), 0x5a4030, [x, 1.4, z]); mesh(g, new THREE.SphereGeometry(1.3 + r() * 0.6, 20, 16), [0x4a8a4a, 0x5a9a50, 0x3f7a48][i % 3], [x, 3.2, z]); }
  for (let i = 0; i < 40; i++) { const m = mesh(g, new THREE.PlaneGeometry(0.9 + r() * 1.6, 0.05), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.5 }), [(r() - 0.5) * 16, 0.01, 6 - r() * 16], [-PI / 2, 0, 0]); m.castShadow = m.receiveShadow = false; }
  return g; }, [0, 0.05, 0]);
/** rings on the water and drops thrown up at `at`; loop > 0 keeps new rings coming */
export const splash = (id: string, p: V3, at: number, k = 1, loop = 0): VProp => ({ id, build: () => {
  const g = new THREE.Group(), r = rng(5); for (let i = 0; i < 3; i++) { const m = mesh(g, new THREE.TorusGeometry(0.3, 0.022, 8, 48), new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true }), [0, 0, 0], [PI / 2, 0, 0]); m.castShadow = m.receiveShadow = false; }
  for (let i = 0; i < 22; i++) mesh(g, new THREE.SphereGeometry(0.035 + r() * 0.03, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd8f0ff, roughness: 0.15 }), [0, 0, 0]).userData.d = [r() * 6.3, 0.3 + r() * 1.1, 2.2 + r() * 2.6];
  return g; }, update: (g, t) => { g.position.set(...p); g.visible = t >= at; const u = Math.max(0, t - at); g.children.forEach((m, i) => {
    if (i < 3) { const q = loop ? (u / loop + i / 3) % 1 : clamp01((u - i * 0.22) / 1.5); m.scale.setScalar(k * (0.3 + 4.2 * q)); ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - q); m.visible = loop > 0 || u >= i * 0.22; }
    else { const [a, v, up] = m.userData.d, y = up * k * u - 4.9 * u * u; m.visible = y > -0.05 && u < 1.2; m.position.set(Math.cos(a) * v * k * u, Math.max(0, y), Math.sin(a) * v * k * u); } }); } });
export const phone = (at: (t: number) => { p: V3; r: V3 } | null, s = 1.25): VProp => ({ id: "phone", build: () => { const g = new THREE.Group(); box(g, [0.08, 0.16, 0.014], [0, 0, 0], 0x16181e); const m = box(g, [0.066, 0.14, 0.004], [0, 0, 0.008], new THREE.MeshBasicMaterial({ color: 0x9ad0ff, toneMapped: false })); m.castShadow = false; return g; },
  update: (o, t) => { const a = at(t); o.visible = !!a; if (a) { o.position.set(...a.p); o.rotation.set(...a.r); o.scale.setScalar(s); } } });
export const oldPhone = () => { const r = buildGrandpaNoCane(); phoneR(r); return r; };

// ------------------------------------------------------------------ D4 · the Ice Age
export const G = 0.05;
export const buildRock = () => { const g = new THREE.Group(); mesh(g, new THREE.DodecahedronGeometry(0.9, 1), new THREE.MeshStandardMaterial({ color: 0x8a8e98, roughness: 0.95, flatShading: true }), [0, 0.5, 0], [0.3, 0.5, 0], [1.45, 0.95, 1.0]); mesh(g, new THREE.SphereGeometry(0.8, 20, 12, 0, PI * 2, 0, PI / 2), 0xf6f9fd, [0, 1.12, 0], [0, 0, 0], [1.25, 0.32, 0.85]); return g; };
export const iceage = (): VProp => prop("ice", () => {
  const g = new THREE.Group(), gr = mesh(g, new THREE.PlaneGeometry(240, 240), 0xf1f5fb, [0, 0, 0], [-PI / 2, 0, 0]); gr.castShadow = false; const r = rng(33);
  const pine = (x: number, z: number, h: number) => { mesh(g, new THREE.CylinderGeometry(0.12 * h, 0.16 * h, 0.9 * h, 8), 0x4a3424, [x, 0.45 * h, z]); for (let i = 0; i < 3; i++) { mesh(g, new THREE.ConeGeometry((1.0 - i * 0.24) * h, 1.25 * h, 10), [0x2f5a3e, 0x356646, 0x2a5238][i], [x, (1.3 + i * 0.8) * h, z]); const s = mesh(g, new THREE.ConeGeometry((0.62 - i * 0.14) * h, 0.5 * h, 10), 0xf6f9fd, [x, (1.72 + i * 0.8) * h, z]); s.castShadow = false; } };
  for (let i = 0; i < 46; i++) { const x = -26 + i * 1.15 + r() * 0.6, z = -7.5 - r() * 7; pine(x, z, 1.1 + r() * 0.9); }
  for (let i = 0; i < 12; i++) { pine(-5.5 - r() * 6, -5 + i * 1.1, 1.2 + r() * 0.7); pine(5.5 + r() * 6, -5 + i * 1.1, 1.2 + r() * 0.7); }
  for (let i = 0; i < 7; i++) { const m = mesh(g, new THREE.ConeGeometry(10 + r() * 7, 15 + r() * 9, 6), 0xb8c8de, [-42 + i * 14, 6, -48 - r() * 8]); m.castShadow = false; const c = mesh(g, new THREE.ConeGeometry(4.5, 6.5, 6), 0xffffff, [m.position.x, 13.2 + (m.geometry as THREE.ConeGeometry).parameters.height * 0.5 - 7.5, m.position.z]); c.castShadow = false; }
  for (let i = 0; i < 9; i++) { const k = buildRock(); k.position.set(-9 + i * 2.3 + r(), 0, -4.5 - r() * 2); k.scale.setScalar(0.35 + r() * 0.4); k.rotation.y = r() * 6; g.add(k); }
  return g; }, [0, G, 0]);
export const buildShoe = () => { const g = new THREE.Group(); mesh(g, new THREE.SphereGeometry(0.5, 24, 18), MAX_COLORS.shoe, [0, 0.062, 0.01], [0, 0, 0], [0.125, 0.11, 0.27]); box(g, [0.132, 0.034, 0.28], [0, 0.017, 0.01], 0x1f2f5e); box(g, [0.129, 0.02, 0.12], [0, 0.06, 0.0], 0xe8a628); mesh(g, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 18), 0x22242c, [0, 0.105, -0.06]); for (let i = 0; i < 3; i++) box(g, [0.07, 0.008, 0.012], [0, 0.118 - i * 0.012, 0.03 + i * 0.035], 0xf6f1e7); return g; };
export const shoe = (id: string, at: (t: number) => { p: V3; r?: V3 } | null, s = 1.5): VProp => ({ id, build: buildShoe, update: (o, t) => { const a = at(t); o.visible = !!a; if (a) { o.position.set(...a.p); o.rotation.set(...(a.r ?? [0, 0, 0])); o.scale.setScalar(s); } } });
const shoeIn = (r: Rig, left: boolean) => { const g = buildShoe(); g.scale.setScalar(1.7); g.position.set(0, -0.2, 0.05); g.rotation.set(1.2, 0, 0); (left ? r.armL : r.armR).wr.add(g); };
export const caveGirl = (shoes = 0) => () => {
  const r = buildPerson({ skin: 0xd89a70, hair: 0x2a1c14, hairStyle: "long", lashes: true, top: 0x9a6a3c, topStyle: "tee", pants: 0x7a5230, shoes: 0x6a4a30 });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; mesh(r.head, new THREE.SphereGeometry(0.075, 12, 10), 0xeadfca, [Math.cos(a) * 0.19, -0.3, Math.sin(a) * 0.17]); }
  mesh(r.head, new THREE.CapsuleGeometry(0.022, 0.2, 6, 10), 0xf6f1e7, [0, 0.335, 0.02], [0, 0, PI / 2]); [-1, 1].forEach((s) => mesh(r.head, new THREE.SphereGeometry(0.034, 10, 8), 0xf6f1e7, [0.12 * s, 0.335, 0.02]));
  if (shoes > 0) shoeIn(r, true); if (shoes > 1) shoeIn(r, false); return kid(r, 8);
};
/** a very big cat with long teeth; built at dog size, scaled by the prop */
export const buildCat = () => {
  const g = new THREE.Group(), c = 0xd8a55c, d = 0xa8763a; mesh(g, new THREE.CapsuleGeometry(0.16, 0.42, 10, 20), c, [0, 0.42, 0], [PI / 2, 0, 0]); [-0.1, 0.04, 0.18].forEach((z) => mesh(g, new THREE.TorusGeometry(0.162, 0.016, 8, 28, PI), d, [0, 0.42, z], [0, 0, 0]));
  const legs = [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.34, z); g.add(l); mesh(l, new THREE.CapsuleGeometry(0.055, 0.2, 6, 12), c, [0, -0.15, 0]); mesh(l, new THREE.SphereGeometry(0.065, 12, 10), 0xf0dcc0, [0, -0.29, 0.02], [0, 0, 0], [1, 0.6, 1.25]); return l; });
  const h = new THREE.Group(); h.position.set(0, 0.66, 0.36); g.add(h); mesh(h, new THREE.SphereGeometry(0.19, 28, 20), c); mesh(h, new THREE.SphereGeometry(0.105, 18, 14), 0xf4e4c8, [0, -0.06, 0.15], [0, 0, 0], [1.15, 0.8, 1.1]); mesh(h, new THREE.SphereGeometry(0.034, 12, 10), 0x2a1a1a, [0, -0.02, 0.255]);
  const eyes = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(0.08 * s, 0.06, 0.155); h.add(e); mesh(e, new THREE.SphereGeometry(0.042, 14, 12), 0xfff6c8); mesh(e, new THREE.SphereGeometry(0.02, 10, 8), 0x14100c, [0, 0, 0.032]); mesh(h, new THREE.ConeGeometry(0.06, 0.1, 10), d, [0.12 * s, 0.19, -0.02], [0, 0, -0.25 * s]); mesh(h, new THREE.ConeGeometry(0.022, 0.19, 10), 0xfffdf4, [0.055 * s, -0.2, 0.2], [PI, 0, 0]); return e; });
  const tail = new THREE.Group(); tail.position.set(0, 0.5, -0.36); g.add(tail); mesh(tail, new THREE.CapsuleGeometry(0.03, 0.36, 6, 10), c, [0, 0.14, -0.1], [-0.6, 0, 0]); g.userData = { legs, tail, h, eyes }; return g;
};
export const cat = (at: (t: number) => { p: V3; ry: number; run?: number; nose?: number; wide?: number }, s = 3): VProp => ({ id: "cat", build: buildCat, update: (g, t) => { const a = at(t), u = g.userData, run = a.run ?? 0; g.position.set(a.p[0], a.p[1] + run * 0.05 * s * Math.abs(Math.sin(t * 5 * (1 + run))), a.p[2]); g.rotation.set(0, a.ry, 0); g.scale.setScalar(s);
  u.legs.forEach((l: THREE.Group, i: number) => (l.rotation.x = Math.min(1, run) * 0.7 * Math.sin(t * 5 * (1 + run) + (i === 0 || i === 3 ? 0 : PI)))); u.tail.rotation.z = 0.35 * Math.sin(t * 3); u.h.rotation.x = (a.nose ?? 0) * (0.75 + 0.06 * Math.sin(t * 16)); u.eyes.forEach((e: THREE.Group) => e.scale.setScalar(1 + 0.9 * (a.wide ?? 0))); } });
/** green smell lines rising from p */
export const stink = (id: string, p: V3, at = -9, k = 1): VProp => ({ id, build: () => { const g = new THREE.Group(); for (let i = 0; i < 10; i++) { const s = glow(0x8ad048, 0.16 * k, 0.8); (s.material as THREE.SpriteMaterial).blending = THREE.NormalBlending; g.add(s); } return g; }, update: (g, t) => { g.visible = t >= at; g.children.forEach((s, i) => { const q = ((t * 0.55 + i / 10) % 1), col = i % 3; s.position.set(p[0] + (col - 1) * 0.09 * k + 0.05 * k * Math.sin(q * 9 + col * 2), p[1] + 0.12 + 0.75 * k * q, p[2]); ((s as THREE.Sprite).material as THREE.SpriteMaterial).opacity = 0.85 * Math.sin(PI * q); }); } });
/** soft white puffs kicked up from the snow */
export const puffs = (id: string, p: V3, at: number): VProp => ({ id, build: () => { const g = new THREE.Group(); for (let i = 0; i < 12; i++) { const s = glow(0xffffff, 0.5, 0.8); (s.material as THREE.SpriteMaterial).blending = THREE.NormalBlending; g.add(s); } return g; }, update: (g, t) => { const u = t - at; g.visible = u >= 0 && u < 1.1; g.children.forEach((s, i) => { const a = i * 2.4, k = clamp01(u / 1.1); s.position.set(p[0] + Math.cos(a) * 0.9 * k, p[1] + 0.15 + 0.5 * k * (0.5 + (i % 3) * 0.3), p[2] + Math.sin(a) * 0.6 * k); s.scale.setScalar(0.3 + 0.9 * k); ((s as THREE.Sprite).material as THREE.SpriteMaterial).opacity = 0.8 * (1 - k); }); } });
