/**
 * Batch 3 (New Year) kit: seesaw + sack of potatoes, board-game table, chat bubbles, falling fan, snowball, shrimp,
 * forty dogs, broccoli, state sign, confetti popper, tall clock in a dark hall, and the party guests.
 */
import React from "react";
import * as THREE from "three";
import { rng, clamp01, smoothstep } from "../../lib/util/random";
import type { LightPreset } from "../../lib/lighting/presets";
import type { Perf, Pose } from "../v04/anim";
import { buildMaxV4, buildPerson, type Rig } from "../v04/people";
import { recolour } from "../v09/people";
import { MAX_COLORS } from "../../lib/max/buildMax";
import { glow } from "../v04/sets";
import * as TX from "../v04/tex";
import { AM, PI, SOFT, ease, type At, type VActor, type VProp, type V3 } from "./kit";
import { buildMomV } from "./Vertical";
import { NIGHT, kid, prop, partyHat, buildDog } from "./family";

export const HALL: LightPreset = { ...NIGHT, sky: 0x05070f, fog: { color: 0x05070f, density: 0.01 }, hemi: { sky: 0xb0b8e0, ground: 0x4a3a40, intensity: 0.85 }, key: { color: 0xffc88a, intensity: 2.1, dir: [3.2, 2.2, 2.4], shadow: true }, fill: { color: 0x7a90d0, intensity: 0.45, dir: [-3, 1.5, 3] }, exposure: 1.05 };
export const DAWN: LightPreset = { ...AM, sky: 0xffb888, fog: { color: 0xffc8a0, density: 0.014 }, hemi: { sky: 0xffe0d0, ground: 0x8a8a70, intensity: 0.95 }, key: { color: 0xffd0a0, intensity: 2.2, dir: [2.4, 2.4, 3.2], shadow: true }, rim: { color: 0xff9a5a, intensity: 1.6, dir: [-2, 2.5, -5] } };
export const ROOM: LightPreset = { ...SOFT, hemi: { sky: 0xffe8d4, ground: 0x6a5648, intensity: 1.05 }, key: { color: 0xffd8a8, intensity: 2.0, dir: [0.6, 2.2, 3], shadow: true }, exposure: 1.1 };
export const DIM: LightPreset = { ...SOFT, sky: 0x10121e, hemi: { sky: 0x8a90c0, ground: 0x2a2430, intensity: 0.85 }, key: { color: 0xc4d0ff, intensity: 1.7, dir: [-0.8, 2.2, 3], shadow: true }, exposure: 1.05 };

const mat = (c: number, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const mesh = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material | number, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) => {
  const o = new THREE.Mesh(geo, typeof m === "number" ? mat(m) : m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const box = (g: THREE.Object3D, s: V3, p: V3, c: THREE.Material | number, r: V3 = [0, 0, 0]) => mesh(g, new THREE.BoxGeometry(...s), c, p, r);

// ------------------------------------------------------------------ seesaw
export const SEAT_L = 0.86, PIV = 0.52;
/** top of the plank at distance u from the middle, for plank angle a */
export const onPlank = (u: number, a: number): V3 => [u * Math.cos(a), PIV + 0.045 + u * Math.sin(a), 0];
export const seesaw = (a: (t: number) => number): VProp => ({ id: "seesaw", build: () => {
  const g = new THREE.Group(), pl = new THREE.Group(); pl.position.set(0, PIV, 0); g.add(pl);
  box(pl, [SEAT_L * 2 + 0.4, 0.07, 0.3], [0, 0, 0], 0xd8483a); [-1, 1].forEach((s) => { box(pl, [0.34, 0.03, 0.34], [SEAT_L * s, 0.045, 0], 0xf0c83a); mesh(pl, new THREE.CylinderGeometry(0.018, 0.018, 0.26, 12), 0xd8dce4, [(SEAT_L - 0.34) * s, 0.16, 0]); mesh(pl, new THREE.CylinderGeometry(0.02, 0.02, 0.3, 12), 0xd8dce4, [(SEAT_L - 0.34) * s, 0.28, 0], [PI / 2, 0, 0]); });
  [-1, 1].forEach((s) => { box(g, [0.07, 0.62, 0.07], [0.12 * s, 0.25, 0.19], 0x3f8ae0, [0, 0, 0.42 * s]); box(g, [0.07, 0.62, 0.07], [0.12 * s, 0.25, -0.19], 0x3f8ae0, [0, 0, 0.42 * s]); }); mesh(g, new THREE.CylinderGeometry(0.04, 0.04, 0.48, 16), 0xd8dce4, [0, PIV - 0.03, 0], [PI / 2, 0, 0]);
  g.userData.pl = pl; return g;
}, update: (g, t) => { (g.userData.pl as THREE.Group).rotation.z = a(t); } });
/** a sack of potatoes; somebody drew a smile on it */
export const sack = () => {
  const g = new THREE.Group(), pts = [[0, 0], [0.2, 0], [0.26, 0.06], [0.28, 0.2], [0.26, 0.38], [0.2, 0.5], [0.16, 0.54], [0.19, 0.6], [0.17, 0.6]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(g, new THREE.LatheGeometry(pts, 40), new THREE.MeshStandardMaterial({ color: 0xc89a5e, roughness: 0.95, side: THREE.DoubleSide }));
  mesh(g, new THREE.TorusGeometry(0.165, 0.016, 10, 32), 0x8a5a30, [0, 0.54, 0], [PI / 2, 0, 0]);
  const tex = TX.canvasTex("spud", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.fillStyle = c.strokeStyle = "#3a2414"; c.textAlign = "center"; c.font = "900 78px Nunito, Arial"; c.fillText("POTATOES", 256, 120); [[176, 250], [336, 250]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 30, 0, 7); c.fill(); }); c.lineWidth = 22; c.lineCap = "round"; c.beginPath(); c.arc(256, 290, 96, 0.35, PI - 0.35); c.stroke(); });
  const lab = mesh(g, new THREE.CylinderGeometry(0.283, 0.283, 0.4, 32, 1, true, -0.72, 1.44), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95 }), [0, 0.26, 0]); lab.castShadow = false;
  [[-0.07, 0.6, 0.04, 0.085], [0.07, 0.61, 0.02, 0.09], [0, 0.6, -0.07, 0.085], [0.01, 0.67, 0.03, 0.08]].forEach(([x, y, z, r], i) => mesh(g, new THREE.SphereGeometry(r, 20, 16), [0xd8b070, 0xc89a58, 0xe0bc80, 0xd0a868][i], [x, y, z], [0, i, 0.4 * i], [1.2, 0.9, 1])); return g;
};
export const playground = (): VProp => prop("play", () => {
  const g = new THREE.Group(), gr = mesh(g, new THREE.PlaneGeometry(90, 90), 0x84c058, [0, 0, 0], [-PI / 2, 0, 0]); gr.castShadow = false; const sand = mesh(g, new THREE.CircleGeometry(2.4, 48), 0xe8d0a0, [0, 0.012, 0], [-PI / 2, 0, 0]); sand.castShadow = false;
  const r = rng(12); for (let i = 0; i < 16; i++) { const x = -9 + i * 1.25 + r() * 0.5, z = -7.5 - r() * 3; mesh(g, new THREE.CylinderGeometry(0.12, 0.16, 1.4, 10), 0x5a4030, [x, 0.7, z]); mesh(g, new THREE.SphereGeometry(0.95 + r() * 0.4, 20, 16), [0x4a8a4a, 0x5a9a50, 0x3f7a48][i % 3], [x, 2.1, z]); }
  for (let i = 0; i < 26; i++) box(g, [0.12, 0.8, 0.05], [-6.5 + i * 0.52, 0.4, -5.4], 0xf6f1e7); [0.25, 0.6].forEach((y) => box(g, [13.5, 0.08, 0.04], [0, y, -5.43], 0xf6f1e7));
  // slide
  const s = new THREE.Group(); s.position.set(-1.5, 0, -3.4); s.rotation.y = 0.5; g.add(s); box(s, [0.5, 0.05, 2.1], [0, 0.85, 0.75], 0xf0c83a, [0.72, 0, 0]); [-1, 1].forEach((k) => { box(s, [0.05, 0.16, 2.1], [0.25 * k, 0.92, 0.75], 0xd8483a, [0.72, 0, 0]); box(s, [0.06, 1.6, 0.06], [0.25 * k, 0.8, -0.1], 0x3f8ae0); }); for (let i = 0; i < 5; i++) box(s, [0.5, 0.05, 0.05], [0, 0.25 + i * 0.3, -0.12], 0xd8dce4);
  // swings, both empty
  const w = new THREE.Group(); w.position.set(1.9, 0, -3.6); g.add(w); box(w, [2.4, 0.08, 0.08], [0, 2.1, 0], 0x3f8ae0); [-1, 1].forEach((k) => [-1, 1].forEach((q) => box(w, [0.07, 2.2, 0.07], [1.15 * k, 1.05, 0.3 * q], 0x3f8ae0, [-0.28 * q, 0, 0]))); [-0.5, 0.5].forEach((x) => { box(w, [0.4, 0.04, 0.18], [x, 0.6, 0], 0x5a4030); [-0.17, 0.17].forEach((d) => mesh(w, new THREE.CylinderGeometry(0.01, 0.01, 1.5, 6), 0x8a8e98, [x + d, 1.35, 0])); });
  return g;
}, [0, 0.05, 0]);
const KIDS = [{ hair: 0x4a3020, hairStyle: "short", top: 0x3f9a66 }, { hair: 0x8a4a20, hairStyle: "bob", top: 0xf0b83a, lashes: true }, { hair: 0x2a1c14, hairStyle: "curly", top: 0xe06a8a, lashes: true }, { hair: 0xc89040, hairStyle: "short", top: 0x4a8ae0 }] as const;
export const grandkid = (i: number, age = 6) => () => kid(buildPerson({ skin: 0xe9a77a, pants: 0x4a5a7a, ...KIDS[i] } as any), age);

// ------------------------------------------------------------------ board game
export const GT: V3 = [0.3, 0, -0.4];
const PAWN = [0xe8b04a, 0x3fb8c8, 0xf06a8a, 0x5ab06a];
/** round table with four chairs on its far side: seats 0..3 from left to right */
export const SEATS: At[] = [[-0.76, -0.02, 1.0], [-0.31, -0.74, 0.22], [0.31, -0.74, -0.22], [0.76, -0.02, -1.0]].map(([x, z, yaw]) => ({ x: GT[0] + x, z: GT[2] + z, yaw }));
export const gameTable = () => {
  const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.52, 0.52, 0.05, 48), 0xb07a48, [0, 0.72, 0]); mesh(g, new THREE.CylinderGeometry(0.07, 0.12, 0.7, 20), 0x5a4030, [0, 0.35, 0]);
  const tex = TX.canvasTex("board", 512, 512, (c) => { c.fillStyle = "#f6f1e7"; c.fillRect(0, 0, 512, 512); const col = ["#E8B04A", "#3fb8c8", "#f06a8a", "#5ab06a"]; for (let i = 0; i < 28; i++) { const s = Math.floor(i / 7), k = i % 7, p = 4 + k * 63; c.fillStyle = col[i % 4]; const [x, y] = [[p, 4], [445, p], [445 - k * 63, 445], [4, 445 - k * 63]][s]; c.fillRect(x + 3, y + 3, 57, 57); } c.fillStyle = "#1F2F5E"; c.beginPath(); c.arc(256, 256, 110, 0, 7); c.fill(); c.fillStyle = "#E8B04A"; c.font = "900 150px Nunito, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 256, 266); });
  box(g, [0.62, 0.02, 0.62], [0, 0.755, 0], 0x1f2f5e); const b = mesh(g, new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), [0, 0.767, 0], [-PI / 2, 0, 0]); b.castShadow = false;
  PAWN.forEach((c, i) => { const p = [[-0.25, 0.1], [-0.12, -0.25], [0.2, -0.25], [0.25, 0.16]][i]; mesh(g, new THREE.ConeGeometry(0.035, 0.1, 18), c, [p[0], 0.82, p[1]]); mesh(g, new THREE.SphereGeometry(0.026, 14, 10), c, [p[0], 0.875, p[1]]); });
  SEATS.forEach((s) => { const c = new THREE.Group(); c.position.set(s.x - GT[0], 0, s.z - GT[2]); c.rotation.y = s.yaw; g.add(c); box(c, [0.42, 0.05, 0.42], [0, 0.46, 0], 0x7a5a40); box(c, [0.42, 0.5, 0.05], [0, 0.73, -0.23], 0x7a5a40); [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([a, b2]) => box(c, [0.04, 0.46, 0.04], [a, 0.23, b2], 0x5a4030)); });
  return g;
};
export const hatOf = (i: number) => partyHat(PAWN[i]);
export const plateSet = (): THREE.Group => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.17, 0.12, 0.02, 36), 0xffffff); mesh(g, new THREE.TorusGeometry(0.13, 0.006, 8, 40), 0x3f8ae0, [0, 0.012, 0], [PI / 2, 0, 0]); box(g, [0.014, 0.008, 0.2], [-0.22, -0.005, 0], 0xb8bcc4); box(g, [0.014, 0.008, 0.2], [0.22, -0.005, 0], 0xb8bcc4); return g; };

// ------------------------------------------------------------------ the text
export const CROUCH: Partial<Pose> = { hL: [-1.75, 0, -0.12], hR: [-1.75, 0, 0.12], kL: [2.1, 0, 0], kR: [2.1, 0, 0], y: -0.5, rx: 0.12, sL: [-2.5, 0, 0.35], sR: [-2.5, 0, -0.35], eL: [-1.7, 0, 0], eR: [-1.7, 0, 0], h: [0.25, 0, 0] };
export const snowball = (at: (t: number) => V3 | null, s = 1): VProp => ({ id: "snowball", build: () => { const g = new THREE.Group(), r = rng(4); mesh(g, new THREE.SphereGeometry(0.15, 24, 18), 0xf8fbff); for (let i = 0; i < 9; i++) mesh(g, new THREE.SphereGeometry(0.05, 10, 8), 0xffffff, [(r() - 0.5) * 0.22, (r() - 0.5) * 0.22, (r() - 0.5) * 0.22]); return g; }, update: (g, t) => { const p = at(t); g.visible = !!p; if (p) { g.position.set(...p); g.rotation.set(t * 8, t * 5, 0); g.scale.setScalar(s); } } });
/** window glass that bursts into the room at `at` */
export const glass = (p: V3, at: number, n = 34): VProp => ({ id: "glass", build: () => { const g = new THREE.Group(), r = rng(9), m = new THREE.MeshStandardMaterial({ color: 0xbfe0f8, roughness: 0.15, emissive: 0x4a7aa8, emissiveIntensity: 0.4 }); for (let i = 0; i < n; i++) { const o = mesh(g, new THREE.TetrahedronGeometry(0.03 + r() * 0.05), m, [0, 0, 0], [0, 0, 0], [1, 1, 0.25]); o.userData.d = [(r() - 0.5) * 1.2, (r() - 0.5) * 1.0, 1.2 + r() * 2.2, r()]; } return g; },
  update: (g, t) => { g.visible = t >= at; const u = Math.max(0, t - at); g.children.forEach((m) => { const [x, y, v, k] = m.userData.d; const yy = p[1] + y + 0.8 * u - 4.9 * u * u, fl = yy < 0.03, uu = fl ? (0.8 + Math.sqrt(0.64 + 19.6 * (p[1] + y))) / 9.8 : u; m.position.set(p[0] + x * (1 + uu), Math.max(0.03, yy), p[2] + v * uu); m.rotation.set(uu * 9 * k, k * 6, uu * 7); }); } });
/** what the snowball left of the window: a dark star with cracks */
export const hole = (p: V3, at = -1): VProp => ({ id: "hole", build: () => { const g = new THREE.Group(), r = rng(31), star = (k: number) => { const q = rng(31), s = new THREE.Shape(); for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2, d = (i % 2 ? 0.12 : 0.24 + 0.12 * q()) * k; i ? s.lineTo(Math.cos(a) * d, Math.sin(a) * d) : s.moveTo(d, 0); } return new THREE.ShapeGeometry(s); }; const m = (c: number) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false }); mesh(g, star(1.25), m(0xcfe8ff), [0, 0, 0]); mesh(g, star(1), m(0x03050c), [0, 0, 0.01]); for (let i = 0; i < 9; i++) { const a = i * 0.7 + r() * 0.3, l = 0.08 + r() * 0.12; mesh(g, new THREE.PlaneGeometry(l, 0.012), m(0xcfe8ff), [Math.cos(a) * (0.24 + l / 2), Math.sin(a) * (0.24 + l / 2), 0], [0, 0, a]); } return g; }, update: (g, t) => { g.position.set(...p); g.visible = t >= at; } });
export const fan = (p: V3, drop: number): VProp => ({ id: "fan", build: () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); mesh(b, new THREE.CylinderGeometry(0.13, 0.1, 0.14, 28), 0xc8a050); mesh(b, new THREE.SphereGeometry(0.1, 24, 16), new THREE.MeshStandardMaterial({ color: 0xfff4d8, emissive: 0xffe0a0, emissiveIntensity: 0.6 }), [0, -0.1, 0]); for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.rotation.y = (i * PI) / 2; b.add(a); box(a, [0.52, 0.02, 0.17], [0.38, 0.02, 0], 0x8a5a36, [0.15, 0, 0]); } mesh(b, new THREE.CylinderGeometry(0.02, 0.02, 0.35, 12), 0xc8a050, [0, 0.22, 0]);
  const pf = Array.from({ length: 14 }, () => { const s = glow(0xd8d0c4, 0.4, 0.5); (s.material as THREE.SpriteMaterial).blending = THREE.NormalBlending; g.add(s); return s; }); g.userData = { b, pf }; return g; },
  update: (g, t) => { g.position.set(p[0], 0, p[2]); const u = Math.max(0, t - drop), fall = Math.sqrt((2 * (p[1] - 0.2)) / 9.8), hit = u >= fall, { b, pf } = g.userData; b.position.y = hit ? 0.2 + 0.08 * Math.abs(Math.sin((u - fall) * 14)) * Math.exp(-6 * (u - fall)) : p[1] - 4.9 * u * u; b.rotation.set(hit ? 0.22 : 0.3 * u, Math.min(t, drop + fall) * 7, hit ? 0.12 : 0); pf.forEach((s: THREE.Sprite, i: number) => { const k = clamp01((u - fall) / 0.9), a = (i / 14) * PI * 2; s.visible = hit && k < 1; s.position.set(Math.cos(a) * (0.2 + 0.7 * k), 0.12 + 0.3 * k, Math.sin(a) * (0.2 + 0.7 * k)); s.scale.setScalar(0.25 + 0.5 * k); (s.material as THREE.SpriteMaterial).opacity = 0.55 * (1 - k); }); } });
export const shrimp = () => { const g = new THREE.Group(); mesh(g, new THREE.TorusGeometry(0.055, 0.024, 12, 28, PI * 1.25), 0xf59a7a); [0.4, 1.2, 2.0, 2.8].forEach((a) => mesh(g, new THREE.TorusGeometry(0.0245, 0.004, 6, 18), 0xe06a4a, [0.055 * Math.cos(a), 0.055 * Math.sin(a), 0], [PI / 2, 0, a], [1, 1, 1])); mesh(g, new THREE.ConeGeometry(0.03, 0.05, 10), 0xe06a4a, [0.055, -0.02, 0], [PI, 0, 0], [1, 1, 0.4]); return g; };
export const shrimpPlate = () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.22, 0.16, 0.025, 36), 0xffffff); for (let i = 0; i < 7; i++) { const s = shrimp(), a = (i / 7) * PI * 2; s.position.set(Math.cos(a) * 0.13, 0.035, Math.sin(a) * 0.13); s.rotation.set(-PI / 2 + 0.2, 0, a); g.add(s); } mesh(g, new THREE.CylinderGeometry(0.05, 0.04, 0.05, 20), 0xc8302c, [0, 0.035, 0]); return g; };

// ------------------------------------------------------------------ the resolution
export const inSocks = (r: Rig) => {
  const shoes: THREE.Mesh[] = []; r.root.traverse((o) => { const m = o as THREE.Mesh, k = m.material as THREE.MeshStandardMaterial; if (m.isMesh && k?.color?.getHex() === MAX_COLORS.shoe) shoes.push(m); });
  recolour(r.root, { [MAX_COLORS.shoe]: 0xe8b04a });
  r.root.updateMatrixWorld(true); const tmp = new THREE.Group();
  shoes.forEach((m) => { const b = new THREE.Box3().setFromObject(m), z = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); if (z.z < 0.12) return; const o = mesh(tmp, new THREE.SphereGeometry(0.5, 24, 18), 0xd8483a, [c.x, c.y, b.max.z - z.z * 0.17], [0, 0, 0], [z.x * 0.98, z.y * 0.98, z.z * 0.42]); m.parent!.attach(o); });
};
export const cup = (r: Rig) => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.045, 0.034, 0.12, 18), 0xd8483a); g.position.set(0, -0.11, 0.04); r.armL.wr.add(g); };
export const RUNARMS: Partial<Pose> = { rx: 0.14, sL: [-0.35, 0, -0.18], sR: [-0.35, 0, 0.18], eL: [-1.7, 0, 0], eR: [-1.7, 0, 0], h: [-0.1, 0, 0] };
/** forty dogs pouring out of (x0, z0) toward the camera */
export const pack = (p: V3, start = 0, n = 40): VProp => ({ id: "pack", build: () => {
  const g = new THREE.Group(), r = rng(17), tint = [0xc88a4a, 0x8a5a36, 0xf0e4d0, 0x4a4048, 0xd8a868]; for (let i = 0; i < n; i++) { const d = buildDog(); const c = tint[i % 5]; d.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial; if (m?.color?.getHex() === 0xc88a4a) m.color.setHex(c); }); d.userData.k = [(r() - 0.5) * 2, r(), 0.75 + r() * 0.5, 1.7 + r() * 0.9]; g.add(d); } return g;
}, update: (g, t) => g.children.forEach((d, i) => { const { k: [sx, ph, sc, v], legs, tail } = d.userData, u = t - start - i * 0.062; d.visible = u > 0; const z = p[2] + v * u, step = z > p[2] + 0.75 ? 0 : p[1], w = Math.min(1, u / 1.1); d.position.set(p[0] + sx * (0.35 + 1.15 * w), Math.max(0.03, step) + 0.12 * Math.abs(Math.sin(t * 10 + ph * 6)), z); d.rotation.y = sx * 0.35; d.scale.setScalar(sc); legs.forEach((l: THREE.Group, j: number) => (l.rotation.x = 0.8 * Math.sin(t * 15 + ph * 6 + (j === 0 || j === 3 ? 0 : PI)))); tail.rotation.z = 0.6 * Math.sin(t * 18 + ph * 6); }) });
export const broccoli = () => { const g = new THREE.Group(), r = rng(7); mesh(g, new THREE.CylinderGeometry(0.035, 0.05, 0.12, 14), 0x9ac870, [0, 0.06, 0]); for (let i = 0; i < 14; i++) { const a = i * 2.4, d = 0.07 * Math.sqrt(i / 14) * 1.35; mesh(g, new THREE.SphereGeometry(0.042 + r() * 0.014, 14, 10), [0x3f8a3a, 0x4f9a44, 0x367a34][i % 3], [Math.cos(a) * d, 0.16 - d * 0.35 + r() * 0.012, Math.sin(a) * d]); } return g; };
export const cakeSlice = () => { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(0, 0.14); s.lineTo(0.1, -0.12); s.lineTo(-0.1, -0.12); s.closePath(); [[0, 0.05, 0xf0c8a0], [0.05, 0.02, 0xf06a8a], [0.07, 0.05, 0xf0c8a0], [0.12, 0.025, 0xfbf6ec]].forEach(([y, h, c]) => mesh(g, new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), c, [0, y, 0], [-PI / 2, 0, 0])); mesh(g, new THREE.SphereGeometry(0.03, 16, 12), 0xc8202a, [0, 0.17, 0.04]); return g; };
export const dish = () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.24, 0.17, 0.025, 40), 0xffffff); return g; };
export const broccoliDish = () => { const g = dish(); [[-0.09, 0.02, 1], [0.09, 0.03, 1.05], [0, -0.08, 1.15], [0.01, 0.1, 0.9]].forEach(([x, z, s]) => { const b = broccoli(); b.position.set(x, 0.01, z); b.scale.setScalar(s); g.add(b); }); return g; };
export const forkful = (r: Rig) => { const g = new THREE.Group(); box(g, [0.014, 0.2, 0.01], [0, -0.06, 0], 0xc8ccd4); box(g, [0.045, 0.05, 0.01], [0, 0.06, 0], 0xc8ccd4); const b = broccoli(); b.scale.setScalar(0.62); b.position.set(0, 0.07, 0); g.add(b); g.position.set(0, -0.12, 0.07); g.rotation.x = 1.5; r.armR.wr.add(g); };
export const momFork = (phone = false) => () => { const m = buildMomV(); forkful(m); if (phone) box(m.armL.wr, [0.075, 0.15, 0.012], [0, -0.12, 0.03], 0x111111, [0.2, 0, 0]); return m; };
export const poof = (p: V3, at: number, c = 0x8ae070): VProp => ({ id: "poof" + at, build: () => { const g = new THREE.Group(); for (let i = 0; i < 16; i++) g.add(glow(i % 3 ? c : 0xffe08a, 0.2, 0.3)); return g; }, update: (g, t) => { const k = clamp01((t - at) / 0.6); g.visible = t >= at && k < 1; g.children.forEach((s, i) => { const a = i * 2.4, d = 0.05 + 0.4 * k * (0.6 + 0.4 * ((i * 7) % 5) / 5); s.position.set(p[0] + Math.cos(a) * d, p[1] + 0.1 + Math.sin(a) * d * 0.7, p[2] + 0.1); s.scale.setScalar(0.3 * (1 - k) + 0.05); }); } });
export const sparkle = (id: string, c: V3, at: number): VProp => ({ id, build: () => { const g = new THREE.Group(); for (let i = 0; i < 26; i++) g.add(glow(i % 3 ? 0xffd060 : 0xffffff, 0.16, 1)); return g; }, update: (g, t) => { g.visible = t >= at; g.children.forEach((s, i) => { const k = ((t - at) * 0.7 + i / 26) % 1, a = i * 2.4 + t * 1.5; s.position.set(c[0] + 0.36 * Math.cos(a), c[1] + 1.9 * k, c[2] + 0.36 * Math.sin(a)); (s as THREE.Sprite).material.opacity = Math.sin(PI * k); }); } });
/** road sign that slides past with the ground */
export const stateSign = (z: (t: number) => number): VProp => prop("sign", () => { const g = new THREE.Group(); [-0.75, 0.75].forEach((x) => box(g, [0.09, 2.1, 0.09], [x, 1.05, 0], 0x8a8e98)); box(g, [2.3, 1.15, 0.08], [0, 2.1, 0], 0x2a7a4a); const m = mesh(g, new THREE.PlaneGeometry(2.2, 1.05), new THREE.MeshStandardMaterial({ map: TX.canvasTex("state", 880, 420, (c) => { c.fillStyle = "#2a7a4a"; c.fillRect(0, 0, 880, 420); c.strokeStyle = "#f6f1e7"; c.lineWidth = 12; c.strokeRect(18, 18, 844, 384); c.fillStyle = "#f6f1e7"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "900 92px Nunito, Arial"; c.fillText("WELCOME TO", 440, 135); c.font = "900 104px Nunito, Arial"; c.fillText("A NEW STATE", 440, 280); }), roughness: 0.7 }), [0, 2.1, 0.045]); m.castShadow = false; return g; }, (t) => [2.15, 0.05, z(t)], [0, -0.22, 0]);

// ------------------------------------------------------------------ people at the party
export const neighbor = (hat = true) => () => { const r = buildPerson({ skin: 0xf0c0a0, hair: 0xb8582a, hairStyle: "curly", beard: 0xb8582a, top: 0x6a8a3a, top2: 0xf2ece0, topStyle: "cardigan", pants: 0x5a5048, shoes: 0x3a2a20, height: 1.03 }); if (hat) partyHat(0x3fb8c8)(r); return r; };
export const guest = (i: number, hat = true, x?: (r: Rig) => void) => () => { const o = ([{ skin: 0x8a5a3a, hair: 0x1c1614, hairStyle: "bob", top: 0xf0b83a, lashes: true, pants: 0x3a3a5a }, { skin: 0xe2b48c, hair: 0x2a2a30, hairStyle: "short", top: 0x4a8ae0, pants: 0x4a4a52, glasses: true }] as any[])[i]; const r = buildPerson({ height: 0.99, ...o }); if (hat) partyHat([0xf06a8a, 0x5ab06a][i])(r); x?.(r); return r; };
/** cheeks full of air */
export const puff = (skin: number) => (r: Rig) => { [-1, 1].forEach((s) => mesh(r.head, new THREE.SphereGeometry(0.105, 24, 18), new THREE.Color(skin).lerp(new THREE.Color(0xf05a4a), 0.18).getHex(), [0.12 * s, -0.095, 0.185], [0, 0, 0], [1, 0.9, 0.8])); };
export const maxWith = (...f: ((r: Rig) => void)[]) => () => { const r = buildMaxV4(); f.forEach((x) => x(r)); return r; };
export const popper = (r: Rig) => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.055, 0.025, 0.2, 22, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8b04a, roughness: 0.5, side: THREE.DoubleSide })); mesh(g, new THREE.TorusGeometry(0.055, 0.009, 8, 28), 0xd8483a, [0, 0.1, 0], [PI / 2, 0, 0]); mesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), 0xf6f1e7, [0, -0.16, 0]); g.position.set(0, -0.12, 0.05); g.rotation.x = PI; r.armR.wr.add(g); };
export const confetti = (from: V3, at: number, n = 130, spread = 1): VProp => { const r = rng(23), P = Array.from({ length: n }, () => [r(), r(), r(), r(), r()]), o = new THREE.Object3D(), col = [0xe8b04a, 0x3fb8c8, 0xf06a8a, 0x5ab06a, 0xf6f1e7].map((c) => new THREE.Color(c));
  return { id: "confetti" + at, build: () => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.004, 0.026), new THREE.MeshStandardMaterial({ roughness: 0.7 }), n); P.forEach((_, i) => m.setColorAt(i, col[i % 5])); m.frustumCulled = false; return m; }, update: (g, t) => { const m = g as THREE.InstancedMesh; m.visible = t >= at; const u = Math.max(0, t - at); P.forEach(([a, b, c, d, e], i) => { const f = 1 - Math.exp(-2.4 * u); o.position.set(from[0] + (a - 0.5) * 2.4 * spread * f, Math.max(0.02, from[1] + (0.3 + 1.2 * b) * f - (0.25 + 0.2 * e) * u * u * 0.9), from[2] + (c - 0.35) * 1.8 * spread * f); o.rotation.set(u * 6 * d + a * 6, b * 6, u * 5 * e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; } }; };
/** homework pages thrown into the air */
export const pages = (from: V3, at: number, n = 12): VProp => ({ id: "pages", build: () => { const g = new THREE.Group(), r = rng(3), m = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, map: TX.canvasTex("hw", 200, 260, (c) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 200, 260); c.fillStyle = "#1F2F5E"; c.font = "900 26px Nunito, Arial"; c.fillText("HOMEWORK", 22, 40); c.strokeStyle = "#9ab0d8"; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(20, 66 + i * 21); c.lineTo(180, 66 + i * 21); c.stroke(); } }) }); for (let i = 0; i < n; i++) mesh(g, new THREE.PlaneGeometry(0.22, 0.29), m).userData.d = [(r() - 0.5) * 2, 2.3 + r() * 1.3, (r() - 0.4) * 1.4, r()]; return g; },
  update: (g, t) => { g.visible = true; const u = Math.max(0, t - at); g.children.forEach((m, i) => { const [x, v, z, k] = m.userData.d, up = Math.min(u, 0.42), dn = Math.max(0, u - 0.42); m.position.set(from[0] + x * Math.min(u, 1.6) * 0.62 + 0.1 * Math.sin(u * 5 + i), Math.max(0.03, from[1] + i * 0.004 + v * up - 2.4 * up * up - 0.55 * dn), from[2] + z * Math.min(u, 1.6) * 0.5); m.rotation.set(u > 0 ? -0.6 + Math.sin(u * 4 + i) * 0.8 : -PI / 2 + 0.35, u * k * 3, u * (k - 0.5) * 4); }); } });
export const emptyBowls = () => { const g = new THREE.Group(); [[-0.24, 0.05, 0xf0b83a], [0.2, -0.05, 0x3fb8c8]].forEach(([x, z, c], i) => { mesh(g, new THREE.CylinderGeometry(0.17, 0.09, 0.12, 32, 1, true), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, side: THREE.DoubleSide }), [x, 0.06, z]); mesh(g, new THREE.CylinderGeometry(0.095, 0.09, 0.012, 28), c, [x, 0.008, z]); mesh(g, new THREE.SphereGeometry(0.014, 8, 6), 0xf0d080, [x + 0.03, 0.02, z + 0.02 * i]); }); return g; };

// ------------------------------------------------------------------ the tall clock
export const CLK: V3 = [0, 0, -1.02], FACE_Y = 2.02;
/** min(t): minutes to midnight still showing (1 = 11:59, 0 = 12:00) */
export const tallClock = (min: (t: number) => number, p: V3 = CLK, swing: (t: number) => boolean = () => false): VProp => ({ id: "clock", build: () => {
  const g = new THREE.Group(), w = 0x6a3f24, d = 0x4a2a18; box(g, [0.66, 0.3, 0.4], [0, 0.15, 0], d); box(g, [0.52, 1.35, 0.32], [0, 0.95, 0], w); box(g, [0.78, 0.78, 0.38], [0, FACE_Y, 0], w); box(g, [0.86, 0.07, 0.44], [0, FACE_Y + 0.42, 0], d); box(g, [0.86, 0.06, 0.44], [0, FACE_Y - 0.41, 0], d); mesh(g, new THREE.ConeGeometry(0.4, 0.26, 4), d, [0, FACE_Y + 0.58, 0], [0, PI / 4, 0], [1.2, 1, 0.55]);
  box(g, [0.34, 1.05, 0.02], [0, 0.95, 0.165], 0x1c120c); const pd = new THREE.Group(); pd.position.set(0, 1.42, 0.185); g.add(pd); box(pd, [0.02, 0.72, 0.01], [0, -0.36, 0], 0xd8a83a); mesh(pd, new THREE.CylinderGeometry(0.095, 0.095, 0.02, 32), 0xf0c04a, [0, -0.76, 0], [PI / 2, 0, 0]);
  const f = mesh(g, new THREE.CircleGeometry(0.33, 56), new THREE.MeshStandardMaterial({ color: 0xfaf2dc, roughness: 0.6, emissive: 0xfff0c0, emissiveIntensity: 0.18 }), [0, FACE_Y, 0.193]); f.castShadow = false; mesh(g, new THREE.TorusGeometry(0.335, 0.026, 14, 56), 0xd8a83a, [0, FACE_Y, 0.196]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, k = i % 3 ? 0 : 1; box(g, [k ? 0.026 : 0.014, k ? 0.07 : 0.045, 0.008], [Math.sin(a) * 0.275, FACE_Y + Math.cos(a) * 0.275, 0.2], 0x22242c, [0, 0, -a]); }
  g.userData.h = [[0.16, 0.03], [0.25, 0.022]].map(([l, q], i) => { const n = new THREE.Group(); n.position.set(0, FACE_Y, 0.212 + i * 0.012); g.add(n); box(n, [q, l, 0.008], [0, l / 2 - 0.02, 0], i ? 0xc8302c : 0x22242c); return n; }); mesh(g, new THREE.SphereGeometry(0.022, 14, 10), 0xd8a83a, [0, FACE_Y, 0.23]); g.userData.pd = pd; return g;
}, update: (g, t) => { g.position.set(...p); const m = min(t); g.userData.h[1].rotation.z = m * 0.3; g.userData.h[0].rotation.z = m * 0.05; g.userData.pd.rotation.z = swing(t) ? 0.16 * Math.sin(t * PI) : 0.05; } });
export const hall = (warm = 1): VProp => prop("hall", () => { const g = new THREE.Group(); const f = box(g, [5, 0.05, 9], [0, 0.03, 2.4], 0x5a3c2a); f.castShadow = false; box(g, [5, 3.4, 0.1], [0, 1.7, -1.3], 0x46507a); box(g, [5, 0.18, 0.04], [0, 0.14, -1.23], 0xe8e0d0); box(g, [0.1, 3.4, 9], [-1.9, 1.7, 2.4], 0x3c4670); const rug = box(g, [1.3, 0.02, 5], [0, 0.065, 1.7], 0x8a2e3a); rug.castShadow = false;
  [[-1.25, 1.75, 0x8a6a4a], [1.2, 1.8, 0x6a7a5a]].forEach(([x, y, c]) => { box(g, [0.46, 0.56, 0.03], [x, y, -1.23], 0xd8a83a); box(g, [0.38, 0.48, 0.02], [x, y, -1.21], c); }); const s = glow(0xffb870, 3.2, 0.32 * warm); s.position.set(2.3, 1.3, -0.4); g.add(s); return g; }, [0, 0.05, 0]);
export const chair = () => { const c = new THREE.Group(); box(c, [0.46, 0.05, 0.44], [0, 0.46, 0], 0xa8743e); box(c, [0.05, 0.55, 0.44], [0.22, 0.74, 0], 0xa8743e); [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([a, b]) => box(c, [0.045, 0.46, 0.045], [a, 0.23, b], 0x7a5230)); return c; };
export const doorframe = (z: number): VProp => prop("frame", () => { const g = new THREE.Group(); [-1, 1].forEach((s) => { box(g, [0.16, 3, 0.2], [0.98 * s, 1.5, 0], 0xe8e0d0); box(g, [2, 3.2, 0.16], [2.05 * s, 1.6, 0.02], 0x20263e); }); box(g, [2.1, 0.18, 0.2], [0, 2.6, 0], 0xe8e0d0); box(g, [6, 1.4, 0.16], [0, 3.35, 0.02], 0x20263e); return g; }, [0.35, 0, z]);
export const who = (id: string, build: () => Rig, at: VActor["at"], perf: Perf, o: Partial<VActor> = {}): VActor => ({ id, build, at, perf: { seed: id.length * 3 + (id.charCodeAt(id.length - 1) % 9), ...perf }, ...o });

// ------------------------------------------------------------------ overlays
const AMB = "#E8B04A", CREAM = "#F6F1E7", INK = "#1B1A1F", NAVY = "#1F2F5E";
export type Msg = { at: number; text: string; me?: boolean; dots?: boolean; out?: number };
/** our own plain chat bubbles: cream = the future, navy = now */
export const Chat: React.FC<{ t: number; msgs: Msg[]; y?: number; size?: number; date?: boolean }> = ({ t, msgs, y = 150, size = 88, date = true }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: y, display: "flex", flexDirection: "column", gap: 22 }}>
    {date && <div style={{ alignSelf: "flex-start", background: NAVY, color: AMB, border: `6px solid ${INK}`, borderRadius: 20, padding: "4px 26px", font: "900 44px Nunito" }}>ME · DEC 30, 2027</div>}
    {msgs.filter((m) => t >= m.at && t < (m.out ?? 1e9)).map((m) => { const k = smoothstep((t - m.at) / 0.16); return (
      <div key={m.at + m.text} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: 860, transform: `scale(${0.6 + 0.4 * k + 0.12 * Math.sin(PI * clamp01((t - m.at) / 0.25))})`, transformOrigin: m.me ? "100% 100%" : "0 100%", background: m.me ? NAVY : CREAM, color: m.me ? CREAM : INK, border: `8px solid ${INK}`, borderRadius: 46, borderBottomLeftRadius: m.me ? 46 : 8, borderBottomRightRadius: m.me ? 8 : 46, padding: "18px 42px", font: `900 ${size}px Nunito`, lineHeight: 1.1 }}>
        {m.dots ? <div style={{ display: "flex", gap: 24, padding: "24px 6px" }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 36, height: 36, borderRadius: 18, background: "#8a857a", transform: `translateY(${-14 * Math.max(0, Math.sin(t * 6 - i * 0.9))}px)`, opacity: 0.55 + 0.45 * Math.max(0, Math.sin(t * 6 - i * 0.9)) }} />)}</div> : m.text}
      </div>); })}
  </div>
);
export const Clock1159: React.FC<{ t: number; at?: number; text?: string }> = ({ t, at = 0, text = "11:59" }) => t < at ? null : (
  <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" }}><span style={{ display: "inline-block", background: "#14161e", border: `10px solid ${INK}`, outline: `6px solid ${AMB}`, borderRadius: 30, padding: "0 48px", font: "400 150px 'Archivo Black'", color: "#ff5a4a", transform: `scale(${1 + 0.25 * (1 - smoothstep((t - at) / 0.16))})` }}>{text}</span></div>
);
