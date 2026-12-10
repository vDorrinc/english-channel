/**
 * Video 07 world: new sets (mall, snowy street, living room, car), extra props hung on V04 sets
 * (bedroom fairy lights, desert campfire + Mom's car), and the 3D gold wish tag that floats over a head.
 * Same toy-like look as V04: simple geometry, practical lights with soft glow halos.
 */
import * as THREE from "three";
import { MaterialLibrary } from "../../lib/materials/palette";
import { rng } from "../../lib/util/random";
import { getSet as getSet4, glow, duneY, type SetHandle } from "../v04/sets";
import * as T from "../v04/tex";

type V3 = [number, number, number];
const M = new MaterialLibrary();
const PI = Math.PI;

class B {
  g = new THREE.Group();
  box(w: number, h: number, d: number, color: number, p: V3, o: { r?: V3; rough?: number; parent?: THREE.Object3D; shadow?: boolean; emissive?: boolean } = {}) {
    const mat = o.emissive ? new THREE.MeshBasicMaterial({ color, toneMapped: false }) : M.matte(color, o.rough ?? 0.85);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(...p); if (o.r) m.rotation.set(...o.r); m.castShadow = o.shadow ?? true; m.receiveShadow = true; (o.parent ?? this.g).add(m); return m;
  }
  cyl(rt: number, rb: number, h: number, color: number, p: V3, o: { r?: V3; seg?: number; parent?: THREE.Object3D; rough?: number } = {}) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 24), M.matte(color, o.rough ?? 0.8));
    m.position.set(...p); if (o.r) m.rotation.set(...o.r); m.castShadow = true; m.receiveShadow = true; (o.parent ?? this.g).add(m); return m;
  }
  sph(r: number, color: number, p: V3, s?: V3, parent?: THREE.Object3D) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), M.matte(color, 0.75)); m.position.set(...p); if (s) m.scale.set(...s);
    m.castShadow = true; m.receiveShadow = true; (parent ?? this.g).add(m); return m;
  }
  room(w: number, d: number, h: number, floor: number, wall: number, o: { ceiling?: number; front?: boolean } = {}) {
    this.box(w, 0.1, d, floor, [0, -0.05, 0], { shadow: false });
    this.box(w, h, 0.1, wall, [0, h / 2, -d / 2], { shadow: false });
    this.box(0.1, h, d, wall, [-w / 2, h / 2, 0], { shadow: false });
    this.box(0.1, h, d, wall, [w / 2, h / 2, 0], { shadow: false });
    if (o.front) this.box(w, h, 0.1, wall, [0, h / 2, d / 2], { shadow: false });
    if (o.ceiling !== undefined) this.box(w, 0.1, d, o.ceiling, [0, h + 0.05, 0], { shadow: false });
  }
  point(color: number, intensity: number, dist: number, p: V3, parent?: THREE.Object3D) { const l = new THREE.PointLight(color, intensity, dist, 1.8); l.position.set(...p); (parent ?? this.g).add(l); return l; }
  glow(color: number, size: number, op: number, p: V3, parent?: THREE.Object3D) { const s = glow(color, size, op); s.position.set(...p); (parent ?? this.g).add(s); return s; }
}

// ------------------------------------------------------------------ shared props
const BULB_COLS = [0xff4a3a, 0xffc040, 0x4ad06a, 0x4a9aff, 0xff8ad0];
/** a cone Christmas tree with coloured bulbs (returns the group + the bulb sprites for twinkle) */
export function christmasTree(b: B, p: V3, h = 2.0, seed = 3) {
  const g = new THREE.Group(); g.position.set(...p); b.g.add(g);
  b.cyl(0.07, 0.09, 0.3, 0x5a3a24, [0, 0.15, 0], { parent: g });
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const r = (0.62 - i * 0.12) * (h / 2), th = h * 0.36, y = 0.3 + i * h * 0.19;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, th, 28), M.matte(i % 2 ? 0x2f7a4a : 0x2a6a40, 0.9)); c.position.y = y + th / 2; c.castShadow = true; g.add(c);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.09 * h / 2), new THREE.MeshBasicMaterial({ color: 0xffd24a, toneMapped: false })); star.position.y = 0.3 + h * 0.95; g.add(star);
  b.glow(0xffd24a, 0.5 * h / 2, 0.8, [0, 0.3 + h * 0.95, 0], g);
  const r = rng(seed), bulbs: THREE.Sprite[] = [];
  for (let i = 0; i < 34; i++) {
    const y = 0.4 + r() * h * 0.78, rad = (0.62 * (h / 2)) * (1 - (y - 0.3) / (h * 1.02)) + 0.02, a = r() * PI * 2;
    const col = BULB_COLS[i % BULB_COLS.length];
    const s = glow(col, 0.13, 0.95); s.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); s.userData.ph = r() * 6; g.add(s); bulbs.push(s);
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); d.position.copy(s.position); g.add(d);
  }
  b.point(0xffc070, 1.6, 4, [0, h * 0.5, 0.4], g);
  return { g, bulbs };
}
export const twinkle = (bulbs: THREE.Sprite[], t: number) => bulbs.forEach((s) => { (s.material as THREE.SpriteMaterial).opacity = 0.55 + 0.45 * Math.sin(t * 2.2 + s.userData.ph); });
/** a wrapped present */
function present(b: B, p: V3, s: V3, col: number, ribbon = 0xf6f1e7, parent?: THREE.Object3D, r = 0) {
  const g = new THREE.Group(); g.position.set(...p); g.rotation.y = r; (parent ?? b.g).add(g);
  b.box(s[0], s[1], s[2], col, [0, s[1] / 2, 0], { parent: g });
  b.box(s[0] + 0.005, s[1] + 0.005, 0.03, ribbon, [0, s[1] / 2, 0], { parent: g, shadow: false });
  b.box(0.03, s[1] + 0.005, s[2] + 0.005, ribbon, [0, s[1] / 2, 0], { parent: g, shadow: false });
  return g;
}
/** newspaper-wrapped small box (Mom's way, and Dad's gift) */
const newsTex = () => T.canvasTex("news7", 256, 256, (g, w, h) => {
  g.fillStyle = "#e8e2d2"; g.fillRect(0, 0, w, h); g.fillStyle = "#6a665e";
  const r = rng(77); for (let y = 8; y < h; y += 9) for (let x = 6; x < w - 6;) { const l = 8 + r() * 30; g.fillRect(x, y, Math.min(l, w - 6 - x), 3); x += l + 5; }
  g.fillStyle = "#2a2824"; g.fillRect(10, 10, 140, 14); g.fillRect(150, 60, 90, 60);
});
export function newsBox(size = 0.16) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.7, size), new THREE.MeshStandardMaterial({ map: newsTex(), roughness: 0.9 })); m.castShadow = true; g.add(m);
  const tw = new THREE.Mesh(new THREE.BoxGeometry(size + 0.004, 0.01, 0.012), M.matte(0xc0392b, 0.6)); g.add(tw);
  const tw2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, size * 0.7 + 0.004, size + 0.004), M.matte(0xc0392b, 0.6)); g.add(tw2);
  return g;
}
/** the stone, any colour (gold = the wish stone, blue = Mom's) */
export function stoneMesh(color: number, emissive: number, k = 1) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 1), new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.7 * k, roughness: 0.45, flatShading: true })); s.scale.set(1.2, 0.7, 1); g.add(s);
  g.add(glow(emissive, 0.38, 0.75 * k)); g.add(new THREE.PointLight(emissive, 1.3 * k, 1.6, 1.8));
  return g;
}
/** falling snow: sprites in a box; call snowAt(t) to animate */
function snowField(b: B, n: number, box: [number, number, number, number, number, number], seed = 9) {
  const r = rng(seed), flakes: THREE.Sprite[] = [];
  for (let i = 0; i < n; i++) { const s = glow(0xffffff, 0.05 + r() * 0.05, 0.9); s.userData.p = [r(), r(), r()]; flakes.push(s); b.g.add(s); }
  const [x0, x1, y0, y1, z0, z1] = box;
  const at = (t: number) => flakes.forEach((s) => { const [a, c, d] = s.userData.p; s.position.set(x0 + a * (x1 - x0) + 0.08 * Math.sin(t * 0.8 + d * 9), y1 - (((t * (0.25 + 0.2 * c)) + d) % 1) * (y1 - y0), z0 + c * (z1 - z0)); });
  at(0); return at;
}

// ===================================================================== MALL (Santa corner, gift-wrap table, store fronts)
function mall(): SetHandle {
  const b = new B();
  b.room(18, 14, 4.2, 0xd8d0c0, 0xe8dcc8, { ceiling: 0xd0c4b0 });
  // floor tiles
  for (let x = -8; x <= 8; x += 2) b.box(0.03, 0.005, 14, 0xc4bcac, [x, 0.003, 0], { shadow: false });
  // store fronts on the back wall: lit windows, coloured awnings
  const STORES = [0xc0392b, 0x2e6a9a, 0x3a8a5a, 0xd09a2a, 0x8a4a8a];
  STORES.forEach((c, i) => {
    const x = -7 + i * 3.5;
    b.box(3.0, 2.2, 0.06, 0xfff2d8, [x, 1.25, -6.94], { emissive: true, shadow: false });
    b.box(3.2, 0.35, 0.3, c, [x, 2.55, -6.8]);
    b.box(0.12, 2.6, 0.12, 0x8a8070, [x - 1.6, 1.3, -6.85]);
    for (let k = 0; k < 4; k++) present(b, [x - 1 + k * 0.6, 0, -6.6], [0.35, 0.3 + (k % 2) * 0.15, 0.35], STORES[(i + k + 1) % 5]);
  });
  // string lights across the ceiling
  const lights: THREE.Sprite[] = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) {
    const x = -8.5 + i * 0.68, z = -5 + row * 4, y = 3.7 - 0.25 * Math.sin((i / 25) * PI);
    const s = glow(BULB_COLS[(i + row) % 5], 0.2, 0.9); s.position.set(x, y, z); s.userData.ph = i * 0.7 + row; b.g.add(s); lights.push(s);
  }
  // SANTA CORNER at (0, 0, -3): platform, big red chair, candy-cane rope, fake snow, big tree
  const santa = new THREE.Group(); santa.position.set(0, 0, -3); b.g.add(santa);
  b.cyl(1.9, 2.0, 0.2, 0xf4f6fa, [0, 0.1, 0], { parent: santa });
  const chair = new THREE.Group(); chair.position.set(0, 0.2, -0.3); santa.add(chair);
  b.box(1.0, 0.5, 0.8, 0xb8262a, [0, 0.25, 0], { parent: chair }); b.box(1.0, 1.2, 0.2, 0xb8262a, [0, 0.95, -0.35], { parent: chair });
  b.sph(0.5, 0xb8262a, [0, 1.55, -0.35], [1, 0.4, 0.4], chair);
  [-1, 1].forEach((s) => b.box(0.16, 0.35, 0.8, 0x9a1e22, [0.48 * s, 0.6, 0], { parent: chair }));
  b.box(0.06, 0.06, 0.8, 0xf2c040, [0, 1.36, -0.25], { parent: chair });
  for (let i = 0; i < 9; i++) { const a = -PI * 0.85 + i * (PI * 0.7 / 8); const px = Math.cos(a) * 2.2, pz = Math.sin(a) * -2.2 + 0.6;
    b.cyl(0.035, 0.035, 0.9, 0xf6f1e7, [px, 0.45, pz], { parent: santa }); b.cyl(0.037, 0.037, 0.9, 0xd8262a, [px, 0.45, pz], { parent: santa, seg: 6 }); }
  const rope = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.025, 8, 60, PI * 0.7), M.matte(0xd8262a, 0.6)); rope.rotation.set(-PI / 2, 0, -PI * 0.85 - 0.0); rope.position.set(0, 0.85, 0.6); santa.add(rope);
  const r = rng(4); for (let i = 0; i < 14; i++) b.sph(0.25 + r() * 0.3, 0xffffff, [-2 + r() * 4, 0.12, -1.6 - r() * 0.6], [1, 0.45, 1], santa);
  const big = christmasTree(b, [-3.3, 0, -4.2], 3.4, 11);
  for (let k = 0; k < 6; k++) present(b, [-3.3 + Math.cos(k) * 0.9, 0, -4.2 + Math.sin(k) * 0.9 + 0.3], [0.3, 0.22 + (k % 3) * 0.08, 0.3], STORES[k % 5], 0xf6f1e7, undefined, k);
  b.point(0xfff0d8, 6, 12, [0, 3.4, -1.5]);
  // queue barrier poles at the line
  for (let i = 0; i < 5; i++) b.cyl(0.03, 0.05, 0.9, 0xb8a060, [2.0 + i * 0.7, 0.45, -0.6]);
  // GIFT-WRAP TABLE at (3.6, 0, 1.2): table, paper rolls, boxes, a little sign
  const wrap = new THREE.Group(); wrap.position.set(3.6, 0, 1.2); b.g.add(wrap);
  b.box(1.8, 0.08, 0.8, 0xf6f1e7, [0, 0.86, 0], { parent: wrap }); b.box(1.8, 0.82, 0.05, 0xc0392b, [0, 0.43, 0.38], { parent: wrap });
  [[-0.6, 0x2e6a9a], [-0.35, 0x3a8a5a], [-0.1, 0xd8262a]].forEach(([x, c]) => b.cyl(0.05, 0.05, 0.6, c as number, [x as number, 0.95, -0.25], { r: [0, 0, PI / 2], parent: wrap }));
  const wrapBox = present(b, [0.35, 0.9, 0.05], [0.34, 0.2, 0.3], 0x3a8a5a, 0xffd24a, wrap);
  const signTex = T.canvasTex("wrapSign", 512, 160, (g, w, h) => { g.fillStyle = "#c0392b"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 70px Nunito, sans-serif"; g.textAlign = "center"; g.fillText("GIFT WRAP", w / 2, 105); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false })); sign.position.set(0, 1.35, -0.38); wrap.add(sign);
  b.cyl(0.015, 0.015, 0.5, 0x8a8070, [-0.3, 1.1, -0.38], { parent: wrap }); b.cyl(0.015, 0.015, 0.5, 0x8a8070, [0.3, 1.1, -0.38], { parent: wrap });
  // CLOTHING RACK at (-4, 0, 1.6): rail + sweaters, a shelf with hats
  const rack = new THREE.Group(); rack.position.set(-4, 0, 1.6); b.g.add(rack);
  b.cyl(0.02, 0.02, 1.8, 0x8a8a8a, [0, 1.5, 0], { r: [0, 0, PI / 2], parent: rack });
  [-0.9, 0.9].forEach((x) => b.cyl(0.02, 0.02, 1.5, 0x8a8a8a, [x, 0.75, 0], { parent: rack }));
  for (let i = 0; i < 8; i++) b.box(0.08, 0.6, 0.45, [0x3a8a5a, 0xc0392b, 0x2e6a9a, 0xd0a040][i % 4], [-0.75 + i * 0.21, 1.15, 0], { parent: rack });
  b.box(1.2, 0.9, 0.4, 0xa08060, [-1.6, 0.45, -0.6], { parent: rack });
  [0x3a8a5a, 0xc0392b, 0xf6f1e7].forEach((c, i) => b.sph(0.11, c, [-1.95 + i * 0.35, 0.98, -0.6], [1, 0.7, 1], rack));
  // register counter at (-1.5, 0, 3)
  b.box(1.6, 1.0, 0.6, 0x8a6a4a, [-1.5, 0.5, 3.2]); b.box(0.35, 0.25, 0.3, 0x2a2a2a, [-1.2, 1.12, 3.2]);
  const h = { lights, bulbs: big.bulbs, wrapBox, santa, chair };
  const reset = () => { wrapBox.visible = true; };
  return { g: b.g, h, reset };
}

// ===================================================================== STREET (snowy, a house front with a porch, dusk or day)
function street(): SetHandle {
  const b = new B();
  const snowMat = M.matte(0xf4f6fa, 0.95);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), snowMat); ground.rotation.x = -PI / 2; ground.receiveShadow = true; b.g.add(ground);
  b.box(80, 0.02, 2.2, 0x6a6e78, [0, 0.01, 4.5], { shadow: false });            // road
  b.box(80, 0.03, 1.2, 0xc8ccd4, [0, 0.015, 2.8], { shadow: false });           // sidewalk
  // the house: walls, roof, door, porch, windows with warm light, a wreath
  const house = new THREE.Group(); house.position.set(0, 0, -3); b.g.add(house);
  b.box(6, 3, 3, 0x8a5a4a, [0, 1.5, -1.5], { parent: house });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.8, 4), M.matte(0x3a3438, 0.9)); roof.rotation.y = PI / 4; roof.scale.set(1, 1, 0.55); roof.position.set(0, 3.9, -1.5); roof.castShadow = true; house.add(roof);
  b.box(6.4, 0.18, 0.1, 0xffffff, [0, 3.05, 0.02], { parent: house });          // snow on the eave
  b.box(1.0, 2.0, 0.06, 0x2f4a3a, [0, 1.25, 0.03], { parent: house });          // door
  b.sph(0.04, 0xd8b040, [0.35, 1.2, 0.08], undefined, house);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 24), M.matte(0x2a6a40, 0.9)); wreath.position.set(0, 1.85, 0.09); house.add(wreath);
  b.sph(0.05, 0xd8262a, [0, 1.66, 0.12], undefined, house);
  b.box(2.4, 0.25, 1.4, 0x9a8a7a, [0, 0.125, 0.7], { parent: house });          // porch step
  b.box(2.4, 0.04, 1.4, 0xffffff, [0, 0.27, 0.7], { parent: house, shadow: false });
  const winL = b.box(1.1, 1.0, 0.05, 0xffd890, [-1.9, 1.6, 0.03], { parent: house, emissive: true, shadow: false });
  const winR = b.box(1.1, 1.0, 0.05, 0xffd890, [1.9, 1.6, 0.03], { parent: house, emissive: true, shadow: false });
  b.glow(0xffc070, 2.0, 0.25, [-1.9, 1.6, 0.3], house); b.glow(0xffc070, 2.0, 0.25, [1.9, 1.6, 0.3], house);
  const porchLight = b.point(0xffc890, 3, 5, [0.8, 2.3, 0.6], house);
  // eave fairy lights
  const lights: THREE.Sprite[] = [];
  for (let i = 0; i < 24; i++) { const s = glow(BULB_COLS[i % 5], 0.16, 0.9); s.position.set(-3 + i * 0.26, 2.98, 0.08); s.userData.ph = i; house.add(s); lights.push(s); }
  // fence, bare trees, lamp posts, neighbours' houses
  for (let x = -12; x <= 12; x += 0.5) if (Math.abs(x) > 1.4) b.box(0.06, 0.8, 0.06, 0xf2efe8, [x, 0.4, 1.8]);
  b.box(24, 0.06, 0.04, 0xf2efe8, [0, 0.7, 1.8], { shadow: false });
  const r = rng(12);
  [[-7, -2], [6.5, -1.5], [-10, 1], [10, 0.5]].forEach(([x, z]) => {
    b.cyl(0.12, 0.16, 2.6, 0x4a3a30, [x, 1.3, z]);
    for (let k = 0; k < 5; k++) b.cyl(0.03, 0.05, 1.0, 0x4a3a30, [x + (r() - 0.5) * 0.6, 2.4 + r() * 0.6, z + (r() - 0.5) * 0.6], { r: [r() - 0.5, 0, r() - 0.5] });
  });
  [[-9, -6, 0x5a6a8a], [9, -6, 0x7a6a5a], [-16, -6, 0x6a5a6a], [16, -6, 0x5a7a6a]].forEach(([x, z, c]) => { b.box(5, 3, 3, c, [x, 1.5, z]); b.box(1.0, 0.9, 0.05, 0xffd890, [x - 1, 1.7, z + 1.53], { emissive: true, shadow: false }); });
  const lamps: THREE.PointLight[] = [];
  [-5, 5].forEach((x) => { b.cyl(0.05, 0.06, 3.2, 0x2a2a30, [x, 1.6, 3.4]); b.sph(0.14, 0xfff2d0, [x, 3.25, 3.4]); lamps.push(b.point(0xffd8a0, 4, 9, [x, 3.1, 3.4])); b.glow(0xffd8a0, 1.2, 0.5, [x, 3.25, 3.4]); });
  // snow piles
  for (let i = 0; i < 18; i++) b.sph(0.3 + r() * 0.4, 0xffffff, [-12 + r() * 24, 0.05, 1.9 + r() * 0.6], [1.3, 0.4, 1]);
  const snow = snowField(b, 180, [-6, 6, 0, 4, -2, 5]);
  const h = { lights, lamps, porchLight, winL, winR, snow };
  const reset = () => { lamps.forEach((l) => (l.intensity = 4)); porchLight.intensity = 3; };
  return { g: b.g, h, reset };
}

// ===================================================================== LIVING ROOM (tree, rug, sofa, window with snow)
function livingroom(): SetHandle {
  const b = new B();
  b.room(7, 6, 2.7, 0x7a5a42, 0x4a3a4a, { ceiling: 0x3a3040 });
  b.box(3.0, 0.01, 2.2, 0x8a2e2e, [0, 0.005, -0.3], { shadow: false });    // rug
  b.box(2.6, 0.01, 1.8, 0xb8a070, [0, 0.008, -0.3], { shadow: false });
  // sofa against the back wall
  b.box(2.2, 0.45, 0.85, 0x3a5a7a, [-0.6, 0.225, -2.4]); b.box(2.2, 0.6, 0.2, 0x3a5a7a, [-0.6, 0.75, -2.78]);
  [-1, 1].forEach((s) => b.box(0.2, 0.35, 0.85, 0x34506e, [-0.6 + 1.1 * s, 0.6, -2.4]));
  // window with night + snow
  const winMat = new THREE.MeshBasicMaterial({ color: 0x1a2a4a, toneMapped: false });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), winMat); win.position.set(1.9, 1.5, -2.94); b.g.add(win);
  b.box(1.55, 0.06, 0.1, 0xe8e0d0, [1.9, 2.12, -2.9]); b.box(1.55, 0.06, 0.1, 0xe8e0d0, [1.9, 0.88, -2.9]); b.box(0.05, 1.2, 0.08, 0xe8e0d0, [1.9, 1.5, -2.9]);
  // the tree, presents
  const tree = christmasTree(b, [2.2, 0, -1.6], 2.1, 5);
  for (let k = 0; k < 5; k++) present(b, [2.2 + Math.cos(k * 1.3) * 0.6, 0, -1.6 + Math.sin(k * 1.3) * 0.5 + 0.2], [0.28, 0.2 + (k % 2) * 0.08, 0.26], [0xc0392b, 0x2e6a9a, 0x3a8a5a, 0xd0a040, 0xf6f1e7][k], 0xffd24a, undefined, k);
  // Mom's wrapping spot on the floor: newspaper sheets, tape, scissors, the red scarf
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), new THREE.MeshStandardMaterial({ map: newsTex(), roughness: 0.95 })); sheet.rotation.set(-PI / 2, 0, 0.3); sheet.position.set(-0.1, 0.012, 0.0); b.g.add(sheet);
  const sheet2 = sheet.clone(); sheet2.rotation.z = -0.4; sheet2.position.set(0.35, 0.013, 0.25); b.g.add(sheet2);
  const box1 = newsBox(0.22); box1.position.set(0.1, 0.08, 0.1); b.g.add(box1);
  b.cyl(0.04, 0.04, 0.03, 0x9ab0c8, [0.5, 0.015, -0.1]);
  // lamp + warm practicals
  b.cyl(0.18, 0.22, 0.6, 0xf2d8a0, [-2.3, 1.3, -2.5]); b.cyl(0.03, 0.03, 1.0, 0x3a3030, [-2.3, 0.5, -2.5]);
  const lamp = b.point(0xffc080, 3.0, 6, [-2.3, 1.3, -2.3]); b.glow(0xffc080, 1.3, 0.45, [-2.3, 1.3, -2.4]);
  // pictures on the wall
  [[-1.5, 0x8a7a6a], [-0.6, 0x6a7a8a], [0.3, 0x8a6a6a]].forEach(([x, c]) => b.box(0.45, 0.35, 0.03, c as number, [x as number, 1.75, -2.94]));
  const snow = snowField(b, 40, [1.25, 2.55, 0.9, 2.1, -3.2, -3.05], 21);
  const h = { bulbs: tree.bulbs, lamp, box1, snow, winMat };
  const reset = () => { lamp.intensity = 3.0; box1.visible = true; };
  return { g: b.g, h, reset };
}

// ===================================================================== CAR (Mom's car interior at night; road streams past the windshield)
const roadTex = () => T.canvasTex("road7", 512, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1020"); gr.addColorStop(0.48, "#1a2440"); gr.addColorStop(0.5, "#14161c"); gr.addColorStop(1, "#2a2c32");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff"; const r = rng(3); for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h * 0.45, 2, 2);
  g.fillStyle = "#e8d890"; for (let y = 0; y < 6; y++) { const yy = h * 0.52 + y * y * 9; const ww = 2 + y * 3; g.fillRect(w / 2 - ww / 2, yy, ww, 6 + y * 4); }
});
function car(): SetHandle {
  const b = new B();
  const body = 0x2a2e3a;
  b.box(1.7, 0.08, 2.6, 0x1a1c22, [0, 0.0, 0], { shadow: false });           // floor
  b.box(1.7, 0.05, 2.6, 0x2a2c34, [0, 1.35, 0], { shadow: false });          // roof
  [-1, 1].forEach((s) => { b.box(0.06, 0.55, 2.6, body, [0.85 * s, 0.35, 0]); b.box(0.06, 0.12, 2.6, body, [0.85 * s, 1.29, 0]);
    b.box(0.06, 0.7, 0.08, body, [0.85 * s, 0.95, 1.05], { r: [0.35, 0, 0] }); b.box(0.06, 0.7, 0.1, body, [0.85 * s, 0.95, -0.3]); });
  // dashboard + wheel + glowing dash
  b.box(1.7, 0.4, 0.5, 0x22242c, [0, 0.62, 1.05]);
  const dash = b.box(0.5, 0.12, 0.02, 0x4ad0ff, [-0.38, 0.78, 0.79], { emissive: true, shadow: false });
  b.glow(0x4ad0ff, 0.5, 0.25, [-0.38, 0.78, 0.76]);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 32), M.matte(0x111216, 0.6)); wheel.position.set(-0.38, 0.86, 0.62); wheel.rotation.x = -0.35; b.g.add(wheel);
  b.cyl(0.02, 0.02, 0.3, 0x111216, [-0.38, 0.8, 0.75], { r: [1.2, 0, 0] });
  // seats (driver left at x=-0.38, passenger right at x=0.38), facing +z
  [-0.38, 0.38].forEach((x) => { b.box(0.5, 0.18, 0.5, 0x3a3c44, [x, 0.36, 0.05]); b.box(0.5, 0.65, 0.14, 0x3a3c44, [x, 0.78, -0.22], { r: [-0.15, 0, 0] }); b.box(0.3, 0.18, 0.1, 0x3a3c44, [x, 1.18, -0.3]); });
  b.box(1.6, 0.45, 0.5, 0x34363e, [0, 0.4, -0.9]);                           // back seat
  // windshield view (road) + side windows (dark with passing lights)
  const roadMap = roadTex().clone(); roadMap.needsUpdate = true; roadMap.wrapS = roadMap.wrapT = THREE.RepeatWrapping;
  const view = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshBasicMaterial({ map: roadMap, toneMapped: false })); view.position.set(0, 1.05, 1.3); view.rotation.y = PI; b.g.add(view);
  const sideMat = new THREE.MeshBasicMaterial({ color: 0x0c1220, toneMapped: false });
  [-1, 1].forEach((s) => { const sw = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), sideMat); sw.position.set(0.88 * s, 1.0, 0.35); sw.rotation.y = -s * PI / 2; b.g.add(sw); });
  const passing = b.glow(0xffd8a0, 0.6, 0.0, [0.95, 1.0, 0.4]);
  const dashLight = b.point(0x4ad0ff, 0.25, 2, [-0.3, 0.85, 0.7]);
  const roadLight = b.point(0xffe0b0, 0.6, 3, [0, 1.1, 1.6]);
  const lap = new THREE.Group(); lap.position.set(0.38, 0.72, 0.42); b.g.add(lap);
  const openBox = newsBox(0.16); openBox.position.set(0, -0.06, 0); lap.add(openBox);
  const blue = stoneMesh(0x6aa8ff, 0x2a7aff, 1.4); blue.position.set(0, 0.06, 0.02); lap.add(blue);
  const gold = stoneMesh(0xf2bf45, 0xffa020, 1.2); gold.position.set(-0.14, 0.06, 0.04); lap.add(gold);
  const h = { view, roadMap, passing, dash, dashLight, roadLight, lap, openBox, blue, gold };
  const reset = () => { roadMap.offset.set(0, 0); (passing.material as THREE.SpriteMaterial).opacity = 0; lap.visible = false; openBox.visible = true; blue.visible = true; gold.visible = false; };
  return { g: b.g, h, reset };
}

// ------------------------------------------------------------------ extras hung on V04 sets
type Extra = { h: Record<string, any>; reset: () => void };
const EXTRAS = new Map<string, Extra>();
function bedroomExtra(S: SetHandle): Extra {
  const b = new B(); S.g.add(b.g);
  const lights: THREE.Sprite[] = [];
  for (let i = 0; i < 18; i++) { const s = glow(BULB_COLS[i % 5], 0.14, 0.9); const u = i / 17; s.position.set(-1.15 + u * 1.1, 2.32 - 0.12 * Math.sin(u * PI), -2.84); s.userData.ph = i; b.g.add(s); lights.push(s); }
  return { h: { fairy: lights }, reset: () => {} };
}
function desertExtra(S: SetHandle): Extra {
  const b = new B(); S.g.add(b.g);
  // campfire at FIRE
  const fire = new THREE.Group(); fire.position.set(...FIRE); b.g.add(fire);
  for (let i = 0; i < 6; i++) b.cyl(0.05, 0.06, 0.6, 0x3a2418, [0, 0.06, 0], { r: [PI / 2, (i / 6) * PI, 0.15], parent: fire });
  const r = rng(8); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; b.sph(0.08 + r() * 0.04, 0x6a6660, [Math.cos(a) * 0.42, 0.04, Math.sin(a) * 0.42], [1, 0.7, 1], fire); }
  const flames: THREE.Sprite[] = [];
  [[0xff7a20, 0.7, 0.25], [0xffb040, 0.5, 0.4], [0xffe080, 0.3, 0.5]].forEach(([c, s, y]) => { const f = glow(c as number, s as number, 0.95); f.position.y = y as number; fire.add(f); flames.push(f); });
  const fireLight = b.point(0xff9a40, 6, 9, [0, 0.6, 0], fire);
  const fireGlow = b.glow(0xff8a30, 3.5, 0.35, [0, 0.4, 0], fire);
  const sparks: THREE.Sprite[] = []; for (let i = 0; i < 12; i++) { const s = glow(0xffc060, 0.05, 0.9); s.userData.p = [r(), r(), r()]; fire.add(s); sparks.push(s); }
  // a flat rock seat
  b.box(0.7, 0.3, 0.5, 0x7a6a5a, [FIRE[0] + 0.9, FIRE[1] + 0.12, FIRE[2] - 0.5], { r: [0, 0.5, 0] });
  // footprints leading away (shown after midnight)
  const prints = new THREE.Group(); b.g.add(prints);
  for (let i = 0; i < 12; i++) { const x = FIRE[0] - 0.4 - i * 0.45, z = FIRE[2] - 0.6 - i * 0.55 + (i % 2) * 0.15; const p = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), M.matte(0x8a7050, 1)); p.rotation.x = -PI / 2; p.scale.set(0.7, 1.3, 1); p.position.set(x, duneY(x, z) + 0.02, z); prints.add(p); }
  // Mom's car: a small hatchback with headlights aimed at the fire
  const car = new THREE.Group(); car.position.set(...CARPOS); car.rotation.y = CARYAW; b.g.add(car);
  b.box(1.7, 0.55, 3.6, 0x8a2e2e, [0, 0.55, 0], { parent: car }); b.box(1.5, 0.5, 1.9, 0x8a2e2e, [0, 1.05, -0.3], { parent: car });
  b.box(1.4, 0.4, 0.04, 0x1a2234, [0, 1.07, 0.66], { parent: car, shadow: false, r: [-0.4, 0, 0] });
  [[-0.75, 1.2], [0.75, 1.2], [-0.75, -1.2], [0.75, -1.2]].forEach(([x, z]) => b.cyl(0.3, 0.3, 0.22, 0x141414, [x, 0.3, z], { r: [0, 0, PI / 2], parent: car }));
  const heads: THREE.Sprite[] = [], beams: THREE.SpotLight[] = [];
  [-0.55, 0.55].forEach((x) => {
    b.box(0.3, 0.14, 0.04, 0xfff6d8, [x, 0.65, 1.81], { parent: car, emissive: true, shadow: false });
    const g = glow(0xfff2d0, 1.4, 0.9); g.position.set(x, 0.65, 1.95); car.add(g); heads.push(g);
    const sp = new THREE.SpotLight(0xfff0d0, 7, 40, 0.42, 0.5, 1.2); sp.position.set(x, 0.7, 1.9); sp.target.position.set(x, 0.0, 14); car.add(sp, sp.target); beams.push(sp);
  });
  const box = newsBox(0.16); box.visible = false; b.g.add(box);
  const h = { fire, flames, fireLight, fireGlow, sparks, prints, car, heads, beams, box };
  const reset = () => { fire.visible = true; prints.visible = false; car.visible = true; heads.forEach((g) => ((g.material as THREE.SpriteMaterial).opacity = 0.9)); beams.forEach((s) => (s.intensity = 7)); box.visible = false; };
  return { h, reset };
}
export const FIRE: V3 = [4.0, duneY(4.0, -8), -8];
export const CARPOS: V3 = [0.4, duneY(0.4, 6.5), 6.5];
export const CARYAW = Math.atan2(FIRE[0] - CARPOS[0], FIRE[2] - CARPOS[2]);
/** campfire flicker + sparks */
export const fireAt = (h: Record<string, any>, t: number, k = 1) => {
  h.fire.visible = k > 0;
  const f = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3 + 1);
  h.fireLight.intensity = 6 * f * k; (h.fireGlow.material as THREE.SpriteMaterial).opacity = 0.35 * f * k;
  h.flames.forEach((s: THREE.Sprite, i: number) => { s.scale.setScalar((0.7 - i * 0.2) * (0.9 + 0.2 * Math.sin(t * (9 + i * 3) + i))); (s.material as THREE.SpriteMaterial).opacity = 0.95 * k; });
  h.sparks.forEach((s: THREE.Sprite) => { const [a, c, d] = s.userData.p; const u = (t * (0.4 + 0.4 * c) + d) % 1; s.position.set((a - 0.5) * 0.4 * u, 0.3 + u * 1.6, (c - 0.5) * 0.4 * u); (s.material as THREE.SpriteMaterial).opacity = (1 - u) * 0.9 * k; });
};

const SETS7: Record<string, () => SetHandle> = { mall, street, livingroom, car };
const CACHE7 = new Map<string, SetHandle>();
export type SetName7 = "bedroom" | "kitchen" | "desert" | "mall" | "street" | "livingroom" | "car";
/** V07 set lookup: new sets from here, older ones from V04 (with V07 extras hung on them) */
export function getSet7(name: SetName7): SetHandle {
  if (SETS7[name]) { if (!CACHE7.has(name)) CACHE7.set(name, SETS7[name]()); return CACHE7.get(name)!; }
  const S = getSet4(name as any);
  if (!EXTRAS.has(name)) EXTRAS.set(name, name === "bedroom" ? bedroomExtra(S) : name === "desert" ? desertExtra(S) : { h: {}, reset: () => {} });
  const E = EXTRAS.get(name)!;
  return { g: S.g, h: { ...S.h, ...E.h }, reset: () => { S.reset(); E.reset(); } };
}

// ------------------------------------------------------------------ the gold wish tag (3D sprite over a head)
const TAG_CACHE = new Map<string, THREE.CanvasTexture>();
export function tagTexture(text: string, dim = 0) {
  const key = text + "|" + dim;
  if (TAG_CACHE.has(key)) return TAG_CACHE.get(key)!;
  const W = 640, H = 220, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  // tag body: gold card with a clipped left end, string hole and a red ribbon bow
  const L = 70, R = W - 24, T0 = 34, B0 = H - 24;
  g.beginPath(); g.moveTo(L, T0); g.lineTo(R, T0); g.quadraticCurveTo(R + 14, T0, R + 14, T0 + 14); g.lineTo(R + 14, B0 - 14); g.quadraticCurveTo(R + 14, B0, R, B0); g.lineTo(L, B0); g.lineTo(18, H / 2 + 4); g.closePath();
  const gr = g.createLinearGradient(0, T0, 0, B0); gr.addColorStop(0, "#ffe08a"); gr.addColorStop(0.5, "#f2bf45"); gr.addColorStop(1, "#d9962a");
  g.fillStyle = gr; g.fill(); g.lineWidth = 7; g.strokeStyle = "#8a5a10"; g.stroke();
  g.beginPath(); g.arc(60, H / 2 + 4, 13, 0, PI * 2); g.fillStyle = "#3a2a10"; g.fill();
  g.strokeStyle = "#c8262a"; g.lineWidth = 9; g.beginPath(); g.moveTo(60, H / 2 + 4); g.quadraticCurveTo(28, 10, 4, 18); g.stroke();
  g.fillStyle = "#c8262a"; g.beginPath(); g.ellipse(40, 26, 26, 14, -0.5, 0, PI * 2); g.fill(); g.beginPath(); g.ellipse(14, 40, 22, 12, 0.6, 0, PI * 2); g.fill();
  // text: fit to the card
  const words = text.split(" "); let size = 64, lines: string[] = [];
  const fit = (s: number) => { g.font = `900 ${s}px "Archivo Black", Nunito, sans-serif`; const out: string[] = []; let cur = ""; for (const w of words) { const tr = cur ? cur + " " + w : w; if (g.measureText(tr).width > R - L - 40 && cur) { out.push(cur); cur = w; } else cur = tr; } if (cur) out.push(cur); return out; };
  for (; size >= 26; size -= 2) { lines = fit(size); if (lines.length * size * 1.05 <= B0 - T0 - 20) break; }
  g.fillStyle = dim ? `rgba(90,40,10,${1 - dim})` : "#5a1a0a"; g.textAlign = "center"; g.textBaseline = "middle";
  const cx = (L + R) / 2 + 6, cy = (T0 + B0) / 2 + 3;
  lines.forEach((ln, i) => g.fillText(ln, cx, cy + (i - (lines.length - 1) / 2) * size * 1.05));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  TAG_CACHE.set(key, tex); return tex;
}
const SCR = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** letter-by-letter change from `a` to `b` (p 0..1). Shared start/end stay put; only the middle changes,
 *  one letter at a time (the letter being changed flickers). */
export function morph(a: string, b: string, p: number, seed = 0) {
  let cp = 0; while (cp < a.length && cp < b.length && a[cp] === b[cp]) cp++;
  let cs = 0; while (cs < a.length - cp && cs < b.length - cp && a[a.length - 1 - cs] === b[b.length - 1 - cs]) cs++;
  const ma = a.slice(cp, a.length - cs), mb = b.slice(cp, b.length - cs);
  const n = Math.max(ma.length, mb.length), k = Math.floor(p * n);
  let mid = ""; for (let i = 0; i < n; i++) { if (i < k) mid += mb[i] ?? ""; else if (i === k && p < 1) mid += mb[i] === " " ? " " : SCR[(i * 7 + seed) % 26]; else mid += ma[i] ?? ""; }
  return (a.slice(0, cp) + mid + a.slice(a.length - cs)).replace(/\s+/g, " ").trim();
}
/** fully scrambled text of length n that changes every `rate` seconds */
export function scramble(n: number, t: number, rate = 0.08) {
  const k = Math.floor(t / rate) % 8; let s = "";
  for (let i = 0; i < n; i++) { if (i % 6 === 5) { s += " "; continue; } let x = (Math.imul(i + 1, 2654435761) ^ Math.imul(k + 3, 40503)) >>> 0; x = (x ^ (x >>> 13)) >>> 0; s += SCR[x % 26]; }
  return s;
}

