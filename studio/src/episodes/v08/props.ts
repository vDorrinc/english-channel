/**
 * Video 08 props (toy-like, same style as the characters): the horse (with an optional braid), pigs,
 * little cats and dogs on parachutes, the bill stack that flips OVERDUE → PAID, and a sparkle burst.
 * Each builder returns a group; shots animate them through PropSpec.update(obj, t).
 */
import * as THREE from "three";
import { rng } from "../../lib/util/random";
import { glow } from "../v04/sets";
import * as T from "../v04/tex";

const M = (c: number, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, c: number, p: [number, number, number], s?: [number, number, number], r?: [number, number, number]) => {
  const m = new THREE.Mesh(geo, M(c)); m.position.set(...p); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
};
const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 8, 16);
const sph = (r: number) => new THREE.SphereGeometry(r, 24, 16);

/** a friendly brown horse facing +z, ~1.6 m tall at the head. userData.braid toggles the mane braid; userData.jaw chews */
export function buildHorse() {
  const g = new THREE.Group();
  const B = 0x8a5a36, D = 0x5a3a22, CREAM = 0xf2e6d0;
  add(g, cap(0.32, 0.9), B, [0, 1.0, 0], undefined, [Math.PI / 2, 0, 0]);                     // body
  [[-0.2, 0.45], [0.2, 0.45], [-0.2, -0.45], [0.2, -0.45]].forEach(([x, z]) => { add(g, cap(0.08, 0.6), B, [x, 0.42, z]); add(g, new THREE.CylinderGeometry(0.1, 0.11, 0.1, 16), D, [x, 0.05, z]); });
  const neck = new THREE.Group(); neck.position.set(0, 1.25, 0.6); neck.rotation.x = -0.55; g.add(neck);
  add(neck, cap(0.17, 0.45), B, [0, 0.3, 0]);
  const head = new THREE.Group(); head.position.set(0, 0.62, 0.12); head.rotation.x = 0.9; neck.add(head);
  add(head, cap(0.16, 0.32), B, [0, 0, 0.12], [1, 1, 1], [Math.PI / 2, 0, 0]);
  add(head, sph(0.15), CREAM, [0, -0.02, 0.38], [1, 0.85, 1]);                                 // muzzle
  [-1, 1].forEach((s) => { add(head, sph(0.04), 0x111111, [0.13 * s, 0.07, 0.12]); add(head, new THREE.ConeGeometry(0.05, 0.14, 12), B, [0.08 * s, 0.2, -0.05]); });
  const jaw = add(head, sph(0.1), CREAM, [0, -0.1, 0.34], [1, 0.5, 1]);
  const mane = new THREE.Group(); neck.add(mane);
  for (let i = 0; i < 6; i++) add(mane, sph(0.07), D, [0, 0.08 + i * 0.09, -0.15], [0.6, 1, 1]);
  const braid = new THREE.Group(); neck.add(braid);
  for (let i = 0; i < 7; i++) add(braid, sph(0.055), 0xd8a040, [0.02 * ((i % 2) * 2 - 1), 0.06 + i * 0.085, -0.17]);
  add(g, cap(0.06, 0.45), D, [0, 0.9, -0.75], undefined, [0.5, 0, 0]);                       // tail
  // a dish towel in the mouth (hidden unless wanted)
  const towel = add(head, new THREE.BoxGeometry(0.28, 0.02, 0.16), 0xd84a4a, [0.12, -0.12, 0.42], undefined, [0, 0, -0.5]);
  g.userData = { braid, mane, jaw, towel, head };
  braid.visible = false;
  return g;
}
export const horseAt = (g: THREE.Object3D, t: number, o: { braid?: boolean; towel?: boolean; chew?: boolean } = {}) => {
  const u = g.userData; u.braid.visible = !!o.braid; u.mane.visible = !o.braid; u.towel.visible = !!o.towel;
  u.jaw.position.y = -0.1 - (o.chew ? 0.03 * (0.5 + 0.5 * Math.sin(t * 9)) : 0);
  u.head.rotation.z = 0.05 * Math.sin(t * 1.3);
};

/** a pink pig facing +z; userData.sock shows a sock in its mouth */
export function buildPig() {
  const g = new THREE.Group(); const P = 0xf2a6b6, DP = 0xd8788c;
  add(g, cap(0.2, 0.3), P, [0, 0.3, 0], undefined, [Math.PI / 2, 0, 0]);
  add(g, sph(0.16), P, [0, 0.36, 0.33]);
  add(g, new THREE.CylinderGeometry(0.07, 0.07, 0.06, 16), DP, [0, 0.33, 0.48], undefined, [Math.PI / 2, 0, 0]);
  [-1, 1].forEach((s) => { add(g, sph(0.025), 0x111111, [0.07 * s, 0.42, 0.45]); add(g, new THREE.ConeGeometry(0.05, 0.1, 10), DP, [0.09 * s, 0.5, 0.3], undefined, [0.4, 0, 0.3 * s]); });
  [[-0.1, 0.18], [0.1, 0.18], [-0.1, -0.18], [0.1, -0.18]].forEach(([x, z]) => add(g, cap(0.045, 0.1), DP, [x, 0.1, z]));
  const sock = add(g, new THREE.BoxGeometry(0.06, 0.06, 0.22), 0xf6f1e7, [0.06, 0.3, 0.55], undefined, [0, 0.6, 0]);
  sock.visible = false; g.userData = { sock };
  return g;
}

/** little cats and dogs drifting down on parachutes inside a box; animate with animalRainAt(g, t) */
export function buildAnimalRain(n = 26, box: [number, number, number, number, number, number] = [-5, 5, 0, 6, -2, 4], seed = 7) {
  const g = new THREE.Group(); const r = rng(seed);
  const COATS = [0xf2c27a, 0x3a3a3a, 0xf6f1e7, 0xb87a4a, 0x9a9aa0];
  const CHUTES = [0xd84a4a, 0x4a9ad8, 0xf2c230, 0x5ab06a, 0xd87ad0];
  for (let i = 0; i < n; i++) {
    const a = new THREE.Group(); const coat = COATS[i % 5], dog = i % 2 === 1;
    add(a, sph(0.09), coat, [0, 0, 0], [1, 0.9, 1.1]);
    add(a, sph(0.07), coat, [0, 0.08, 0.08]);
    if (dog) [-1, 1].forEach((s) => add(a, sph(0.035), coat, [0.06 * s, 0.09, 0.06], [0.6, 1.3, 0.6]));
    else [-1, 1].forEach((s) => add(a, new THREE.ConeGeometry(0.03, 0.06, 8), coat, [0.04 * s, 0.16, 0.08]));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(CHUTES[i % 5], 0.9)); dome.position.y = 0.6; dome.material.side = THREE.DoubleSide; a.add(dome);
    [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.55, 4), M(0xffffff)); l.position.set(x / 2, 0.33, z / 2); l.rotation.set(z, 0, -x); a.add(l); });
    a.userData.p = [r(), r(), r(), r()]; g.add(a);
  }
  g.userData.box = box; return g;
}
export const animalRainAt = (g: THREE.Object3D, t: number, k = 1) => {
  const [x0, x1, y0, y1, z0, z1] = g.userData.box;
  g.children.forEach((a) => { const [p, q, s, w] = a.userData.p; const u = ((t * (0.08 + 0.05 * q)) + s) % 1;
    a.position.set(x0 + p * (x1 - x0) + 0.3 * Math.sin(t * 0.7 + w * 6), y1 - u * (y1 - y0) * k, z0 + q * (z1 - z0)); a.rotation.y = w * 6 + 0.3 * Math.sin(t + w); });
};

/** the bill stack: envelopes with an OVERDUE stamp that flip to PAID one by one (billsAt(g, k) with k 0..1) */
const stampTex = (paid: boolean) => T.canvasTex(paid ? "paid8" : "overdue8", 256, 160, (gg, w, h) => {
  gg.fillStyle = "#f4eedf"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#6a665e"; for (let y = 20; y < 60; y += 10) gg.fillRect(16, y, 120, 4);
  gg.save(); gg.translate(w / 2 + 20, h / 2 + 22); gg.rotate(-0.18); gg.strokeStyle = paid ? "#2a9a4a" : "#c8262a"; gg.fillStyle = gg.strokeStyle; gg.lineWidth = 8;
  gg.strokeRect(-92, -30, 184, 60); gg.font = "900 46px Nunito, sans-serif"; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText(paid ? "PAID" : "OVERDUE", 0, 2); gg.restore();
});
export function buildBills(n = 6) {
  const g = new THREE.Group(); const r = rng(3);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), new THREE.MeshStandardMaterial({ map: stampTex(false), roughness: 0.9 }));
    m.rotation.set(-Math.PI / 2, 0, (r() - 0.5) * 0.8); m.position.set((r() - 0.5) * 0.25, i * 0.004, (r() - 0.5) * 0.2); g.add(m);
  }
  return g;
}
export const billsAt = (g: THREE.Object3D, k: number) => {
  const n = g.children.length;
  g.children.forEach((m, i) => { const paid = k * n > i; const mat = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; const tex = stampTex(paid); if (mat.map !== tex) { mat.map = tex; mat.needsUpdate = true; } });
};

/** a sparkle burst (kitchen snaps clean): sprites that pop and fade; sparkleAt(g, t-start) */
export function buildSparkles(n = 40, box: [number, number, number, number, number, number] = [-2.5, 2.5, 0.3, 2.4, -2.6, 0.5]) {
  const g = new THREE.Group(); const r = rng(11);
  for (let i = 0; i < n; i++) { const s = glow(i % 3 ? 0xfff6c0 : 0xa0e0ff, 0.25, 0); s.userData.p = [r(), r(), r(), r()]; g.add(s); }
  g.userData.box = box; return g;
}
export const sparkleAt = (g: THREE.Object3D, t: number) => {
  const [x0, x1, y0, y1, z0, z1] = g.userData.box;
  g.children.forEach((s) => { const [a, b, c, d] = s.userData.p; const u = t - d * 0.8; const k = u > 0 && u < 0.9 ? Math.sin((u / 0.9) * Math.PI) : 0;
    s.position.set(x0 + a * (x1 - x0), y0 + b * (y1 - y0), z0 + c * (z1 - z0)); s.scale.setScalar(0.1 + 0.35 * k); ((s as THREE.Sprite).material as THREE.SpriteMaterial).opacity = k; });
};
