/**
 * Video 04 sets. Each set is built once (module cache) and reused by every shot that
 * needs it. Shots change props through `h` (handles) and MUST call reset() first
 * (done by the Stage), so no state leaks between frames rendered out of order.
 *
 * Look (Segment Zero long-form learnings, our own design): low-key interiors lit by
 * practical sources (moon window, desk lamp, bulb, LED clock) with soft glow halos,
 * one or two accent colours per frame, simple toy-like geometry.
 */
import * as THREE from "three";
import { MaterialLibrary } from "../../lib/materials/palette";
import { rng } from "../../lib/util/random";
import * as T from "./tex";

export type SetHandle = { g: THREE.Group; h: Record<string, any>; reset: () => void };
type V3 = [number, number, number];

let glowTex: THREE.CanvasTexture | null = null;
export function glow(color: number, size: number, opacity = 0.8) {
  if (!glowTex) glowTex = T.canvasTex("glow", 128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(size, size, 1); return s;
}

class B {
  M = new MaterialLibrary(); g = new THREE.Group();
  box(w: number, h: number, d: number, color: number, p: V3, o: { r?: V3; rough?: number; parent?: THREE.Object3D; shadow?: boolean; mat?: THREE.Material } = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.mat ?? this.M.matte(color, o.rough ?? 0.85));
    m.position.set(...p); if (o.r) m.rotation.set(...o.r); m.castShadow = o.shadow ?? true; m.receiveShadow = true; (o.parent ?? this.g).add(m); return m;
  }
  cyl(rt: number, rb: number, h: number, color: number, p: V3, o: { r?: V3; seg?: number; parent?: THREE.Object3D; rough?: number } = {}) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 24), this.M.matte(color, o.rough ?? 0.8));
    m.position.set(...p); if (o.r) m.rotation.set(...o.r); m.castShadow = true; m.receiveShadow = true; (o.parent ?? this.g).add(m); return m;
  }
  sph(r: number, color: number, p: V3, s?: V3, parent?: THREE.Object3D) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), this.M.matte(color, 0.75)); m.position.set(...p); if (s) m.scale.set(...s);
    m.castShadow = true; m.receiveShadow = true; (parent ?? this.g).add(m); return m;
  }
  /** flat textured card; `flat` lays it on a surface (facing up) */
  card(w: number, h: number, map: THREE.Texture, p: V3, o: { r?: V3; flat?: boolean; emissive?: boolean; parent?: THREE.Object3D } = {}) {
    const mat = o.emissive ? new THREE.MeshBasicMaterial({ map, toneMapped: false }) : new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...p);
    if (o.flat) m.rotation.set(-Math.PI / 2, 0, o.r ? o.r[2] : 0); else if (o.r) m.rotation.set(...o.r);
    m.receiveShadow = true; (o.parent ?? this.g).add(m); return m;
  }
  room(w: number, d: number, h: number, floor: number, wall: number, o: { ceiling?: number; front?: boolean } = {}) {
    this.box(w, 0.1, d, floor, [0, -0.05, 0], { shadow: false });
    this.box(w, h, 0.1, wall, [0, h / 2, -d / 2], { shadow: false });
    this.box(0.1, h, d, wall, [-w / 2, h / 2, 0], { shadow: false });
    this.box(0.1, h, d, wall, [w / 2, h / 2, 0], { shadow: false });
    if (o.front) this.box(w, h, 0.1, wall, [0, h / 2, d / 2], { shadow: false });
    if (o.ceiling !== undefined) this.box(w, 0.1, d, o.ceiling, [0, h + 0.05, 0], { shadow: false });
  }
  point(color: number, intensity: number, dist: number, p: V3) { const l = new THREE.PointLight(color, intensity, dist, 1.8); l.position.set(...p); this.g.add(l); return l; }
}

// ===================================================================== BEDROOM
function bedroom(): SetHandle {
  const b = new B();
  b.room(7, 6, 2.8, 0x6b4f3a, 0x2d3550, { ceiling: 0x262c42, front: true });
  b.box(2.6, 0.01, 1.8, 0x3a4a6a, [-0.2, 0.005, -0.6], { shadow: false });           // rug
  // window (moonlight)
  const winMat = new THREE.MeshBasicMaterial({ color: 0x9fb8ff, toneMapped: false });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), winMat); win.position.set(-0.6, 1.65, -2.94); b.g.add(win);
  b.box(1.25, 0.06, 0.12, 0x1c2030, [-0.6, 2.28, -2.9]); b.box(1.25, 0.06, 0.12, 0x1c2030, [-0.6, 1.02, -2.9]); b.box(0.05, 1.2, 0.1, 0x1c2030, [-0.6, 1.65, -2.9]); b.box(1.1, 0.04, 0.1, 0x1c2030, [-0.6, 1.65, -2.9]);
  const moon = glow(0x9fb8ff, 2.4, 0.35); moon.position.set(-0.6, 1.65, -2.8); b.g.add(moon);
  // bed
  b.box(1.4, 0.35, 2.3, 0x4a3426, [-2.3, 0.175, -1.25]); b.box(1.36, 0.2, 2.2, 0xe9e4da, [-2.3, 0.45, -1.25]);
  b.box(1.45, 0.9, 0.1, 0x4a3426, [-2.3, 0.6, -2.42]);
  b.box(0.9, 0.14, 0.42, 0xf2efe8, [-2.3, 0.62, -2.08], { r: [0.12, 0, 0] });
  const blanket = b.box(1.42, 0.12, 1.4, 0x3a5a8a, [-2.3, 0.58, -0.72]);
  // nightstand + LED clock + spiral stone
  b.box(0.55, 0.6, 0.45, 0x5a4030, [-1.25, 0.3, -2.3]);
  const clock = b.box(0.24, 0.12, 0.09, 0x111111, [-1.36, 0.66, -2.22]);
  const clockFace = b.card(0.2, 0.1, T.clockTex("11:59"), [-1.36, 0.66, -2.174], { emissive: true });
  const clockGlow = glow(0xff3b30, 0.5, 0.35); clockGlow.position.set(-1.36, 0.66, -2.12); b.g.add(clockGlow);
  const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 1), new THREE.MeshStandardMaterial({ color: 0x6a6a72, roughness: 0.6, flatShading: true }));
  stone.scale.set(1.2, 0.7, 1); stone.position.set(-1.1, 0.645, -2.2); stone.castShadow = true; b.g.add(stone);
  const spiral = b.card(0.11, 0.11, T.spiralTex(), [-1.1, 0.688, -2.2], { flat: true, emissive: true });
  (spiral.material as THREE.MeshBasicMaterial).transparent = true; (spiral.material as THREE.MeshBasicMaterial).blending = THREE.AdditiveBlending;
  const stoneLight = b.point(0xff9a3a, 0.6, 2.2, [-1.1, 0.8, -2.1]);
  const stoneGlow = glow(0xffa040, 0.45, 0.5); stoneGlow.position.set(-1.1, 0.7, -2.18); b.g.add(stoneGlow);
  // desk, lamp, chair
  b.box(1.5, 0.05, 0.7, 0x7a5a40, [1.7, 0.75, -2.2]);
  [[1.0, -1.9], [2.4, -1.9], [1.0, -2.5], [2.4, -2.5]].forEach(([x, z]) => b.box(0.05, 0.75, 0.05, 0x5a4030, [x, 0.375, z]));
  b.cyl(0.08, 0.1, 0.03, 0x222222, [2.25, 0.79, -2.4]); b.cyl(0.012, 0.012, 0.4, 0x222222, [2.25, 0.98, -2.4], { r: [0, 0, 0.3] });
  const shade = b.cyl(0.06, 0.13, 0.14, 0xe8b04a, [2.15, 1.15, -2.35], { r: [0.2, 0, 0.4] });
  const lamp = b.point(0xffb062, 3.2, 4.5, [2.05, 1.05, -2.25]);
  const lampGlow = glow(0xffc070, 0.9, 0.55); lampGlow.position.set(2.08, 1.07, -2.28); b.g.add(lampGlow);
  b.box(0.5, 0.05, 0.48, 0x3a3a48, [1.6, 0.46, -1.5]); b.box(0.5, 0.55, 0.05, 0x3a3a48, [1.6, 0.75, -1.26]);
  [[1.38, -1.7], [1.82, -1.7], [1.38, -1.3], [1.82, -1.3]].forEach(([x, z]) => b.box(0.04, 0.46, 0.04, 0x222228, [x, 0.23, z]));
  // notebook (dynamic shorthand), quiz, book stack
  const nbTex = new T.DynTex(600, 760);
  const notebook = b.card(0.32, 0.4, nbTex.tex, [1.6, 0.778, -2.08], { flat: true, r: [0, 0, 0.08] });
  b.box(0.34, 0.012, 0.42, 0x1f2f5e, [1.6, 0.77, -2.08], { r: [0, 0.08, 0] });
  const quiz = b.card(0.24, 0.31, T.quizTex(), [1.12, 0.776, -2.25], { flat: true, r: [0, 0, -0.15] });
  const books: THREE.Mesh[] = []; const r = rng(4);
  for (let i = 0; i < 26; i++) {
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.2 + r() * 0.05, 0.035 + r() * 0.015, 0.27), new THREE.MeshStandardMaterial({ map: T.bookTex(i), roughness: 0.8 }));
    bk.position.set(2.48 + (r() - 0.5) * 0.03, 0.795 + i * 0.044, -1.98); bk.rotation.y = (r() - 0.5) * 0.4; bk.castShadow = true; b.g.add(bk); books.push(bk);
  }
  const manual = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.24), [0, 0, new THREE.MeshStandardMaterial({ map: T.manualTex() }), 0, 0, 0].map((x) => (x === 0 ? b.M.matte(0xe9e6de) : x)) as THREE.Material[]);
  manual.castShadow = true; b.g.add(manual);
  const handBook = b.box(0.18, 0.26, 0.04, 0x7a3b3b, [0, -10, 0]);
  // bookshelf
  b.box(1.1, 2.0, 0.35, 0x4a3426, [0.75, 1.0, -2.75]);
  for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) b.box(0.07 + (i % 3) * 0.02, 0.28, 0.24, [0x7a3b3b, 0x2f5d7a, 0x5a7a3a, 0x7a5a2a][(i + s) % 4], [0.32 + i * 0.1, 0.35 + s * 0.45, -2.66]);
  // ceiling fan
  const fan = new THREE.Group(); fan.position.set(0, 2.72, -0.8); b.g.add(fan);
  b.cyl(0.02, 0.02, 0.15, 0x222228, [0, 0.03, 0], { parent: fan }); b.cyl(0.1, 0.1, 0.07, 0x3a3a48, [0, -0.06, 0], { parent: fan });
  const blades = new THREE.Group(); blades.position.y = -0.07; fan.add(blades);
  for (let i = 0; i < 4; i++) { const bl = b.box(0.65, 0.012, 0.13, 0x5a4636, [0, 0, 0], { parent: blades }); bl.position.set(Math.cos(i * Math.PI / 2) * 0.4, 0, Math.sin(i * Math.PI / 2) * 0.4); bl.rotation.y = -i * Math.PI / 2; }
  // poster
  b.card(0.6, 0.85, T.canvasTex("poster", 256, 360, (g, w, h) => { g.fillStyle = "#1F2F5E"; g.fillRect(0, 0, w, h); g.fillStyle = "#E8B04A"; g.beginPath(); g.arc(w * 0.6, h * 0.4, 70, 0, 7); g.fill(); g.strokeStyle = "#F6F1E7"; g.lineWidth = 6; g.beginPath(); g.ellipse(w * 0.6, h * 0.4, 110, 28, -0.3, 0, 7); g.stroke(); g.fillStyle = "#F6F1E7"; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % w, (i * 53) % h, 3, 3); }), [3.44, 1.6, -0.8], { r: [0, -Math.PI / 2, 0] });
  // phone on the bed (dynamic screen)
  const phoneTex = new T.DynTex(360, 720);
  const phone = new THREE.Group(); phone.position.set(-2.05, 0.645, -0.55); phone.rotation.y = 0.4; b.g.add(phone);
  b.box(0.085, 0.012, 0.17, 0x111111, [0, 0, 0], { parent: phone });
  const screen = b.card(0.078, 0.158, phoneTex.tex, [0, 0.007, 0], { flat: true, emissive: true, parent: phone });
  const phoneGlow = glow(0x9fc4ff, 0.6, 0); phoneGlow.position.set(0, 0.05, 0); phone.add(phoneGlow);
  const h = { winMat, clockFace, clockGlow, stone, spiral, stoneLight, stoneGlow, lamp, lampGlow, shade, nbTex, notebook, quiz, books, manual, handBook, fan, blades, phone, phoneTex, screen, phoneGlow, blanket, moon };
  const reset = () => {
    winMat.color.setHex(0x9fb8ff); moon.material.opacity = 0.35;
    (clockFace.material as THREE.MeshBasicMaterial).map = T.clockTex("11:59");
    stone.material.color.setHex(0x6a6a72); stoneLight.intensity = 0.6; stoneGlow.material.opacity = 0.5; stoneGlow.scale.set(0.45, 0.45, 1); stone.position.set(-1.1, 0.645, -2.2); spiral.position.set(-1.1, 0.688, -2.2);
    lamp.intensity = 3.2; lampGlow.material.opacity = 0.55;
    books.forEach((bk, i) => (bk.visible = i < 3)); manual.visible = false; handBook.position.set(0, -10, 0);
    blades.rotation.y = 0; nbTex.draw("empty", (g, w, hh) => T.shorthandDraw(g, w, hh, 0, 1));
    phoneTex.draw("off", (g, w, hh) => { g.fillStyle = "#050507"; g.fillRect(0, 0, w, hh); }); phoneGlow.material.opacity = 0; phone.position.set(-2.05, 0.645, -0.55);
    blanket.visible = true; quiz.visible = true;
  };
  return { g: b.g, h, reset };
}

// ===================================================================== KITCHEN
function kitchen(): SetHandle {
  const b = new B();
  b.room(7, 6, 2.8, 0xd8cdb8, 0xe9dcc4, { ceiling: 0xf2ece0, front: true });
  // checker floor accents
  for (let i = -3; i < 4; i++) for (let j = -3; j < 3; j++) if ((i + j) % 2 === 0) b.box(0.5, 0.005, 0.5, 0xc4b8a2, [i * 0.5 + 0.25, 0.003, j * 0.5 + 0.25], { shadow: false });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffe6b8, toneMapped: false });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), winMat); win.position.set(0.9, 1.75, -2.94); b.g.add(win);
  b.box(1.5, 0.06, 0.14, 0xffffff, [0.9, 2.27, -2.9]); b.box(1.5, 0.06, 0.14, 0xffffff, [0.9, 1.23, -2.9]); b.box(0.05, 1.0, 0.1, 0xffffff, [0.9, 1.75, -2.9]);
  const winGlow = glow(0xffe0a0, 2.2, 0.4); winGlow.position.set(0.9, 1.75, -2.8); b.g.add(winGlow);
  // counter + cabinets + fridge
  b.box(3.6, 0.9, 0.62, 0x5a7a8a, [1.0, 0.45, -2.65]); b.box(3.7, 0.05, 0.66, 0xf0ebe0, [1.0, 0.925, -2.63]);
  b.box(1.4, 0.7, 0.4, 0x5a7a8a, [-0.2, 2.1, -2.75]); b.box(1.0, 0.7, 0.4, 0x5a7a8a, [2.45, 2.1, -2.75]);
  b.box(0.85, 1.95, 0.7, 0xf4f4f0, [-2.3, 0.975, -2.55], { rough: 0.4 }); b.box(0.04, 0.5, 0.04, 0xaaaaaa, [-1.95, 1.3, -2.18]);
  b.cyl(0.1, 0.08, 0.2, 0xc0392b, [1.9, 1.05, -2.6]);  // kettle
  // door on the left wall (hinged group)
  const door = new THREE.Group(); door.position.set(-3.43, 0, 0.1); b.g.add(door);
  b.box(0.06, 2.1, 0.95, 0x8a6a4a, [0, 1.05, -0.475], { parent: door });
  b.box(0.12, 2.2, 1.05, 0xf4efe6, [-3.47, 1.1, -0.38]);
  const doorLight = glow(0xfff2d0, 3.5, 0); doorLight.position.set(-3.3, 1.2, -0.38); b.g.add(doorLight);
  // table + chairs
  b.cyl(0.6, 0.6, 0.05, 0x9a7050, [0.3, 0.75, -0.4], { seg: 40 }); b.cyl(0.06, 0.1, 0.72, 0x5a4030, [0.3, 0.37, -0.4]); b.cyl(0.3, 0.35, 0.03, 0x5a4030, [0.3, 0.015, -0.4]);
  const chair = (x: number, z: number, ry: number) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; b.g.add(c); b.box(0.45, 0.05, 0.45, 0x7a5a40, [0, 0.46, 0], { parent: c }); b.box(0.45, 0.5, 0.05, 0x7a5a40, [0, 0.73, -0.22], { parent: c }); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([a, d]) => b.box(0.04, 0.46, 0.04, 0x5a4030, [a, 0.23, d], { parent: c })); return c; };
  chair(1.05, -0.4, -Math.PI / 2); chair(-0.45, -0.4, Math.PI / 2);
  // fruit bowl + envelope + mug
  const bowl = new THREE.Group(); bowl.position.set(0.15, 0.775, -0.62); b.g.add(bowl);
  b.cyl(0.17, 0.09, 0.08, 0xf0ece4, [0, 0.04, 0], { parent: bowl });
  [[0, 0.11, 0, 0xd94a3a], [0.08, 0.1, 0.03, 0xe8b04a], [-0.07, 0.1, 0.04, 0x8ab04a], [0.02, 0.12, -0.07, 0xe07a2a]].forEach(([x, y, z, c]) => b.sph(0.055, c, [x, y, z], undefined, bowl));
  const envelope = b.card(0.24, 0.14, T.envelopeTex(), [0.27, 0.779, -0.5], { flat: true, r: [0, 0, 0.35] });
  b.cyl(0.045, 0.04, 0.1, 0xf6f1e7, [0.55, 0.825, -0.2]);
  // loan document stack + page + corrected letter
  const docStack = b.box(0.22, 0.06, 0.3, 0xf4eedf, [0.55, 0.805, -0.45]);
  const page = b.card(0.21, 0.28, T.loanPageTex(1, false), [0.55, 0.837, -0.45], { flat: true });
  const letter = b.card(0.21, 0.28, T.correctedTex(), [0.4, 0.78, -0.3], { flat: true, r: [0, 0, 0.2] });
  const bill = b.card(0.15, 0.07, T.canvasTex("bill", 256, 120, (g, w, hh) => { g.fillStyle = "#b9cfa0"; g.fillRect(0, 0, w, hh); g.strokeStyle = "#4a6a3a"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, hh - 12); g.fillStyle = "#3a5a2a"; g.font = "900 54px Nunito"; g.fillText("20", 18, 80); g.fillText("20", w - 80, 80); }), [0, -10, 0], { flat: true });
  const sun = new THREE.SpotLight(0xffd8a0, 30, 12, 0.5, 0.6, 1.5); sun.position.set(0.9, 2.4, -3.4); sun.target.position.set(0.2, 0.6, -0.3); sun.castShadow = false; b.g.add(sun, sun.target);
  const lightBulbs = [b.point(0xfff0d8, 1.2, 6, [0.3, 2.6, -0.4])];
  const h = { winMat, winGlow, door, doorLight, bowl, envelope, docStack, page, letter, sun, lightBulbs, bill };
  const reset = () => {
    door.rotation.y = 0; doorLight.material.opacity = 0; envelope.visible = true; envelope.position.set(0.27, 0.779, -0.5); envelope.rotation.set(-Math.PI / 2, 0, 0.35);
    docStack.visible = false; page.visible = false; letter.visible = false; (page.material as THREE.MeshStandardMaterial).map = T.loanPageTex(1, false);
    winMat.color.setHex(0xffe6b8); sun.color.setHex(0xffd8a0); sun.intensity = 30; bill.position.set(0, -10, 0);
  };
  return { g: b.g, h, reset };
}

// ===================================================================== LECTURE HALL
function lecture(): SetHandle {
  const b = new B();
  b.room(10, 12, 4.2, 0x6a5a4a, 0xd8d2c4, { ceiling: 0xe8e4dc });
  b.box(10, 0.2, 2.4, 0x5a4a3a, [0, 0.1, -4.6]);   // stage
  const bt = new T.DynTex(2048, 660);
  const board = b.card(5.0, 1.6, bt.tex, [0, 2.0, -5.9], {});
  b.box(5.2, 1.8, 0.05, 0x8a8a90, [0, 2.0, -5.95]); b.box(5.0, 0.06, 0.12, 0x8a8a90, [0, 1.17, -5.86]);
  const lectern = b.box(0.7, 1.1, 0.5, 0x5a4030, [-2.6, 0.75, -4.4]);
  // tiered rows (rise toward +z)
  for (let r = 0; r < 4; r++) {
    const y = r * 0.3, z = -1.8 + r * 1.4;
    if (r > 0) b.box(10, y, 1.4, 0x6a5a4a, [0, y / 2, z + 0.1], { shadow: false });
    b.box(7.6, 0.06, 0.45, 0x8a6a4a, [0, y + 0.75, z - 0.3]); b.box(7.6, 0.7, 0.05, 0x6a4a30, [0, y + 0.4, z - 0.52]);
    b.box(7.6, 0.06, 0.4, 0x4a3a30, [0, y + 0.45, z + 0.15]);
  }
  // fluorescent lights
  for (let i = -1; i <= 1; i++) { const l = b.card(2.2, 0.3, T.canvasTex("fl", 16, 16, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 16, 16); }), [i * 3, 4.18, -2], { emissive: true, r: [Math.PI / 2, 0, 0] }); l.renderOrder = 1; }
  const marker = b.cyl(0.012, 0.012, 0.13, 0x1f2f5e, [0, -10, 0]);
  // V06: the spiral stone rolling down the steps (hidden by default)
  const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 1), new THREE.MeshStandardMaterial({ color: 0x6a6a72, roughness: 0.6, flatShading: true })); stone.scale.set(1.2, 0.7, 1); stone.castShadow = true; b.g.add(stone);
  const stoneGlow = glow(0xff7ab8, 0.4, 0); b.g.add(stoneGlow);
  const h = { bt, board, marker, lectern, stone, stoneGlow };
  const reset = () => { bt.draw("s0", (g, w, hh) => T.boardDraw(g, w, hh, 0)); marker.position.set(0, -10, 0); stone.position.set(0, -10, 0); stoneGlow.position.set(0, -10, 0); stoneGlow.material.opacity = 0; };
  return { g: b.g, h, reset };
}

// ===================================================================== CAFE
function cafe(): SetHandle {
  const b = new B();
  b.room(9, 8, 3.0, 0x7a5a42, 0xcfb08a, { ceiling: 0x3a2e28 });
  b.card(1.6, 0.8, T.menuTex(), [0.6, 2.2, -3.94], {});
  b.box(3.6, 1.0, 0.7, 0x4a3a30, [0.6, 0.5, -3.2]); b.box(3.7, 0.05, 0.75, 0xe8e0d0, [0.6, 1.02, -3.2]);
  b.box(0.5, 0.45, 0.4, 0x9a9aa0, [-0.6, 1.27, -3.35], { rough: 0.35 }); b.box(0.8, 0.35, 0.5, 0xd8c8a8, [1.6, 1.22, -3.2]);
  // window wall left (daylight)
  const winMat = new THREE.MeshBasicMaterial({ color: 0xd8ecff, toneMapped: false });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.6), winMat); win.position.set(-4.44, 1.5, -0.5); win.rotation.y = Math.PI / 2; b.g.add(win);
  const lamps: THREE.Sprite[] = [];
  [[-1, 0.5], [0.6, -2.4], [2.0, 0.6]].forEach(([x, z]) => {
    b.cyl(0.005, 0.005, 0.9, 0x111111, [x, 2.55, z]); b.cyl(0.05, 0.18, 0.18, 0x2a2a2a, [x, 2.05, z]);
    b.point(0xffb870, 2.0, 4, [x, 1.9, z]); const gl = glow(0xffc070, 0.7, 0.6); gl.position.set(x, 1.95, z); b.g.add(gl); lamps.push(gl);
  });
  // tables
  const table = (x: number, z: number) => { b.cyl(0.42, 0.42, 0.04, 0xe8e0d0, [x, 0.75, z], { seg: 32 }); b.cyl(0.04, 0.05, 0.73, 0x222222, [x, 0.37, z]); };
  table(0, 0.5); table(2.4, -0.6); table(-2.4, -1.2);
  const stool = (x: number, z: number) => { b.cyl(0.2, 0.2, 0.05, 0x5a3a2a, [x, 0.46, z]); b.cyl(0.03, 0.03, 0.44, 0x222222, [x, 0.22, z]); };
  stool(0.62, 0.5); stool(-0.62, 0.5); stool(2.4 + 0.6, -0.6); stool(-2.4 - 0.6, -1.2);
  b.cyl(0.045, 0.04, 0.1, 0xf6f1e7, [0.25, 0.82, 0.55]); b.cyl(0.045, 0.04, 0.1, 0xf6f1e7, [-0.25, 0.82, 0.45]);
  // predicted-order bubbles over the queue
  const bubbles = ["OAT LATTE", "MUFFIN", "JUST WATER"].map((txt, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.bubbleTex(txt), transparent: true, depthTest: false }));
    s.scale.set(1.0, 0.39, 1); s.position.set(1.2 + i * 0.05, 2.12, -2.2 + i * 0.75); s.renderOrder = 5; b.g.add(s); return s;
  });
  const h = { bubbles, lamps };
  const reset = () => { bubbles.forEach((s) => { s.visible = false; s.material.opacity = 1; }); };
  return { g: b.g, h, reset };
}

// ===================================================================== PARK
function park(): SetHandle {
  const b = new B();
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), b.M.matte(0x7db85a, 0.95)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; b.g.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 60), b.M.matte(0xd9c49a, 0.95)); path.rotation.set(-Math.PI / 2, 0, 0.3); path.position.set(-1.5, 0.01, -4); path.receiveShadow = true; b.g.add(path);
  const r = rng(11);
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, d = 7 + r() * 16, x = Math.cos(a) * d, z = Math.sin(a) * d - 4; if (z > 3) continue;
    const s = 1 + r() * 0.9; b.cyl(0.14 * s, 0.2 * s, 1.4 * s, 0x6b4a35, [x, 0.7 * s, z]);
    b.sph(1.1 * s, [0x5fae5a, 0x4f9a50, 0x77bd5e, 0xe0a040][i % 4], [x, 1.9 * s, z], [1, 0.9, 1]);
  }
  // benches
  [[-3.4, -2.6, 0.4], [3.2, -3.8, -0.5]].forEach(([x, z, ry]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; b.g.add(g); b.box(1.6, 0.06, 0.45, 0x8a5a3a, [0, 0.46, 0], { parent: g }); b.box(1.6, 0.35, 0.05, 0x8a5a3a, [0, 0.72, -0.2], { parent: g }); [-0.7, 0.7].forEach((xx) => b.box(0.06, 0.46, 0.4, 0x333333, [xx, 0.23, 0], { parent: g })); });
  // stone chess table
  b.box(0.8, 0.08, 0.8, 0x9a9a9a, [0, 0.72, 0]); b.cyl(0.12, 0.2, 0.7, 0x8a8a8a, [0, 0.35, 0]);
  const ct = new T.DynTex(512, 512);
  const board = b.card(0.56, 0.56, ct.tex, [0, 0.762, 0], { flat: true });
  b.cyl(0.22, 0.22, 0.45, 0x8a8a8a, [-0.65, 0.225, 0]); b.cyl(0.22, 0.22, 0.45, 0x8a8a8a, [0.65, 0.225, 0]);
  const sign = b.card(0.6, 0.35, T.signTex(), [-0.62, 0.55, 0.55], { r: [-0.25, 0.3, 0] });
  b.box(0.62, 0.37, 0.01, 0x9a7a4a, [-0.62, 0.55, 0.545], { r: [-0.25, 0.3, 0] });
  const bill = b.card(0.15, 0.07, T.canvasTex("bill", 1, 1, () => {}), [0, -10, 0], { flat: true });
  const h = { ct, board, bill, sign };
  const reset = () => { ct.draw("m0", (g, w, hh) => T.chessDraw(g, w, hh, 0)); bill.position.set(0, -10, 0); };
  return { g: b.g, h, reset };
}

// ===================================================================== GARAGE
function garage(): SetHandle {
  const b = new B();
  b.room(7, 7, 2.9, 0x6a6a6a, 0x4a4a50, { ceiling: 0x2a2a30, front: true });
  // shelves + boxes
  for (let s = 0; s < 3; s++) b.box(2.6, 0.04, 0.5, 0x6a5a48, [1.6, 0.6 + s * 0.65, -3.2]);
  const r = rng(21);
  for (let i = 0; i < 9; i++) b.box(0.4 + r() * 0.2, 0.3 + r() * 0.15, 0.4, 0xb08a5a, [0.6 + (i % 3) * 0.8 + r() * 0.1, 0.8 + Math.floor(i / 3) * 0.65, -3.2]);
  b.box(1.6, 0.06, 0.7, 0x7a5a3a, [-1.6, 0.9, -1.0]); [[-2.3, -1.3], [-0.9, -1.3], [-2.3, -0.7], [-0.9, -0.7]].forEach(([x, z]) => b.box(0.06, 0.9, 0.06, 0x4a3a2a, [x, 0.45, z]));
  b.box(0.5, 0.6, 1.4, 0x3a5a7a, [-3.0, 0.3, 1.5]);   // old cooler / junk
  b.cyl(0.25, 0.25, 0.08, 0x222222, [2.6, 0.04, 0.8]); b.cyl(0.25, 0.25, 0.08, 0x222222, [2.62, 0.12, 0.8]);  // tyres
  // the box
  const box = new THREE.Group(); box.position.set(0.2, 0, -0.6); b.g.add(box);
  b.box(0.6, 0.42, 0.45, 0xb08a5a, [0, 0.21, 0], { parent: box });
  const flapL = new THREE.Group(); flapL.position.set(-0.3, 0.42, 0); box.add(flapL); b.box(0.3, 0.01, 0.45, 0xa07a4a, [0.15, 0, 0], { parent: flapL });
  const flapR = new THREE.Group(); flapR.position.set(0.3, 0.42, 0); box.add(flapR); b.box(0.3, 0.01, 0.45, 0xa07a4a, [-0.15, 0, 0], { parent: flapR });
  b.card(0.32, 0.12, T.boxLabelTex(), [0, 0.28, 0.227], { parent: box });
  const book = b.box(0.22, 0.05, 0.3, 0x5a3420, [0, 0.445, 0], { parent: box });
  // workbench open notebook (dynamic spiral page)
  const pageTex = new T.DynTex(512, 660);
  const page = b.card(0.3, 0.39, pageTex.tex, [-1.55, 0.946, -1.0], { flat: true });
  b.box(0.64, 0.02, 0.42, 0x5a3420, [-1.55, 0.93, -1.0]);
  const coords = b.card(0.3, 0.39, T.coordsTex(), [-1.55, 0.948, -1.0], { flat: true });
  // the bulb
  const bulbG = new THREE.Group(); bulbG.position.set(-0.7, 2.9, -0.8); b.g.add(bulbG);
  b.cyl(0.004, 0.004, 0.6, 0x111111, [0, -0.3, 0], { parent: bulbG });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe2a0, toneMapped: false })); bulb.position.y = -0.64; bulbG.add(bulb);
  const bl = new THREE.PointLight(0xffc27a, 5.5, 6, 1.6); bl.position.y = -0.66; bl.castShadow = true; bl.shadow.mapSize.set(1024, 1024); bulbG.add(bl);
  const bg = glow(0xffd090, 0.9, 0.7); bg.position.y = -0.64; bulbG.add(bg);
  const crate = b.box(0.5, 0.42, 0.4, 0x7a6a4a, [0.2, 0.21, 0.1]);
  const h = { box, flapL, flapR, book, pageTex, page, coords, bulbG, bulbLight: bl, crate };
  const reset = () => { flapL.rotation.z = 0; flapR.rotation.z = 0; bulbG.rotation.set(0, 0, 0); page.visible = true; coords.visible = false; pageTex.draw("p0", (g, w, hh) => T.spiralPageDraw(g, w, hh, 3, 0, "", 0)); bl.intensity = 5.5; };
  return { g: b.g, h, reset };
}

/** height of the desert dunes at (x, z), same formula as the terrain */
export const duneY = (x: number, z: number) => 1.6 * Math.sin(x * 0.06 + Math.sin(z * 0.03) * 2) + 0.9 * Math.sin(z * 0.11 + x * 0.02) + 0.3 * Math.sin(x * 0.3 + z * 0.17);

// ===================================================================== DESERT (night)
function desert(): SetHandle {
  const b = new B();
  const geo = new THREE.PlaneGeometry(400, 400, 160, 160); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, 1.6 * Math.sin(x * 0.06 + Math.sin(z * 0.03) * 2) + 0.9 * Math.sin(z * 0.11 + x * 0.02) + 0.3 * Math.sin(x * 0.3 + z * 0.17)); }
  geo.computeVertexNormals();
  const sand = new THREE.Mesh(geo, b.M.matte(0xb89870, 0.95)); sand.receiveShadow = true; b.g.add(sand);
  // stars
  const r = rng(5), N = 900, sp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = r() * Math.PI * 2, el = 0.05 + r() * 1.4, d = 180; sp[i * 3] = Math.cos(a) * Math.cos(el) * d; sp[i * 3 + 1] = Math.sin(el) * d; sp[i * 3 + 2] = Math.sin(a) * Math.cos(el) * d; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  b.g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.7, sizeAttenuation: true })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 20), new THREE.MeshBasicMaterial({ color: 0xf6f0dc, toneMapped: false })); moon.position.set(-60, 55, -150); b.g.add(moon);
  const mg = glow(0xcfe0ff, 40, 0.4); mg.position.copy(moon.position); b.g.add(mg);
  // the pin: red beam + marker
  const pin = new THREE.Group(); pin.position.set(0, 0, -40); b.g.add(pin);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 60, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  beam.position.y = 30; pin.add(beam);
  const pg = glow(0xff4030, 9, 0.9); pg.position.y = 2; pin.add(pg);
  const pl = new THREE.PointLight(0xff3a2a, 40, 30, 1.5); pl.position.y = 3; pin.add(pl);
  // V06/V07: Dad's pickup (hidden unless a shot shows it)
  const truck = new THREE.Group(); b.g.add(truck);
  b.box(1.9, 0.5, 2.0, 0x8a7a62, [0, 0.75, -0.6], { parent: truck }); b.box(1.8, 0.8, 1.3, 0x8a7a62, [0, 1.15, -2.2], { parent: truck });
  b.box(1.7, 0.45, 0.05, 0x6a5e4c, [0, 0.9, -2.85], { parent: truck });
  const cabWin = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.4), new THREE.MeshBasicMaterial({ color: 0x2a3448 })); cabWin.position.set(0, 1.3, -1.54); truck.add(cabWin);
  const tailgate = b.box(1.9, 0.05, 0.5, 0x7a6a54, [0, 0.52, 0.65], { parent: truck });
  [[-0.95, -2.2], [0.95, -2.2], [-0.95, -0.3], [0.95, -0.3]].forEach(([x, z]) => b.cyl(0.32, 0.32, 0.25, 0x1a1a1a, [x, 0.32, z], { r: [0, 0, Math.PI / 2], parent: truck }));
  const lantern = b.point(0xffb060, 0, 6, [0.6, 1.1, 0.4]); truck.add(lantern);
  const h = { pin, beam, pg, moon, truck, tailgate, lantern };
  const reset = () => { beam.scale.set(1, 1, 1); pg.material.opacity = 0.9; pin.visible = true; moon.visible = true; truck.visible = false; lantern.intensity = 0; };
  return { g: b.g, h, reset };
}


// ===================================================================== V06: LIBRARY (warm wood, green lamps, one long table)
function library(): SetHandle {
  const b = new B();
  b.room(9, 8, 3.3, 0x6a4a34, 0xb89a74, { ceiling: 0x4a3a2e });
  const r = rng(33);
  const COLS = [0x8a3a2e, 0x2e4a6a, 0x3a6a4a, 0xc89a3a, 0x5a3a5a, 0x2a5a5a, 0xa0603a, 0x6a6a7a];
  const shelf = (x: number, z: number, ry: number, w: number) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; b.g.add(g);
    b.box(w, 2.6, 0.4, 0x5a3a26, [0, 1.3, -0.05], { parent: g });
    for (let k = 0; k < 5; k++) {
      const y = 0.25 + k * 0.5; b.box(w - 0.1, 0.04, 0.38, 0x7a5236, [0, y, 0.02], { parent: g });
      let xx = -w / 2 + 0.12;
      while (xx < w / 2 - 0.15) { const bw = 0.05 + r() * 0.05, bh = 0.3 + r() * 0.12; b.box(bw, bh, 0.26, COLS[Math.floor(r() * COLS.length)], [xx + bw / 2, y + 0.02 + bh / 2, 0.06], { parent: g, shadow: false }); xx += bw + 0.008; }
    }
  };
  shelf(-2.6, -3.7, 0, 3.0); shelf(0.6, -3.7, 0, 3.0); shelf(3.4, -3.7, 0, 1.8); shelf(-4.25, -1.0, Math.PI / 2, 3.2); shelf(4.25, -1.0, -Math.PI / 2, 3.2);
  // long reading table + chairs (Max at +x facing -x, Nora at -x facing +x)
  b.box(2.6, 0.06, 1.0, 0x8a5a36, [0, 0.75, 0.3]); [[-1.2, -0.1], [1.2, -0.1], [-1.2, 0.7], [1.2, 0.7]].forEach(([x, z]) => b.box(0.07, 0.75, 0.07, 0x4a2e1e, [x, 0.375, z]));
  const chair = (x: number, z: number, ry: number) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; b.g.add(c); b.box(0.45, 0.05, 0.45, 0x6a4028, [0, 0.46, 0], { parent: c }); b.box(0.45, 0.55, 0.05, 0x6a4028, [0, 0.75, -0.22], { parent: c }); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([a, d]) => b.box(0.04, 0.46, 0.04, 0x4a2e1e, [a, 0.23, d], { parent: c })); };
  chair(0.72, 0.3, -Math.PI / 2); chair(-0.72, 0.3, Math.PI / 2); chair(0.72, -0.25, -Math.PI / 2); chair(-0.72, 0.85, Math.PI / 2);
  // green banker lamps
  const lamps: THREE.Sprite[] = [];
  [[-1.1, -0.05], [1.1, 0.65]].forEach(([x, z]) => {
    b.cyl(0.06, 0.07, 0.02, 0xc8a050, [x, 0.79, z]); b.cyl(0.008, 0.008, 0.28, 0xc8a050, [x, 0.92, z]);
    b.box(0.26, 0.07, 0.11, 0x1f6a44, [x, 1.07, z], { rough: 0.3 });
    b.point(0xffd890, 1.6, 3.5, [x, 1.0, z]); const gl = glow(0xffe0a0, 0.5, 0.6); gl.position.set(x, 1.02, z); b.g.add(gl); lamps.push(gl);
  });
  // a few books on the table + Max's open notebook
  b.box(0.22, 0.05, 0.3, 0x2e4a6a, [0.45, 0.805, 0.5], { r: [0, 0.3, 0] }); b.box(0.2, 0.04, 0.28, 0x8a3a2e, [0.47, 0.85, 0.5], { r: [0, 0.1, 0] });
  // librarian desk at the back-left
  b.box(1.6, 1.0, 0.6, 0x5a3a26, [-2.4, 0.5, -1.9]); b.box(1.7, 0.05, 0.66, 0x8a5a36, [-2.4, 1.02, -1.9]);
  // tall windows on the right wall (afternoon light)
  const winMat = new THREE.MeshBasicMaterial({ color: 0xfff0d0, toneMapped: false });
  [-2.2, 0.2].forEach((z) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), winMat); w.position.set(4.44, 1.9, z + 1.6); w.rotation.y = -Math.PI / 2; b.g.add(w); });
  const sun = new THREE.SpotLight(0xffd8a0, 18, 12, 0.6, 0.7, 1.5); sun.position.set(4.3, 2.6, 0.8); sun.target.position.set(0, 0.7, 0.3); b.g.add(sun, sun.target);
  // the dropped sketchbook (moved per shot)
  const sketch = new THREE.Group(); b.g.add(sketch);
  b.box(0.16, 0.024, 0.21, 0x4aa39a, [0, 0.012, 0], { parent: sketch }); b.box(0.15, 0.016, 0.2, 0xf6f1e7, [0.004, 0.012, 0], { parent: sketch });
  const h = { lamps, sketch, sun };
  const reset = () => { sketch.position.set(0, -10, 0); sketch.rotation.set(0, 0, 0); };
  return { g: b.g, h, reset };
}

// ===================================================================== V06: ROOFTOP (night, city skyline, string lights)
function rooftop(): SetHandle {
  const b = new B();
  b.box(14, 0.2, 12, 0x4a4e58, [0, -0.1, 0], { shadow: false });
  // ledge the two of them sit on (they face +z, the city is behind them at -z)
  b.box(9, 0.46, 0.45, 0x7a7680, [0, 0.23, -1.5]); b.box(9.1, 0.05, 0.5, 0x8e8a94, [0, 0.47, -1.5]);
  [-4.4, -2.2, 0, 2.2, 4.4].forEach((x) => b.box(0.05, 1.0, 0.05, 0x2a2c34, [x, 0.95, -1.72]));
  b.box(9, 0.04, 0.05, 0x2a2c34, [0, 1.45, -1.72]);
  // rooftop clutter: water tank, AC units, door hut
  b.cyl(0.8, 0.8, 1.6, 0x6a4a36, [-3.8, 2.0, 2.6]); [[-4.3, 2.1], [-3.3, 2.1], [-4.3, 3.1], [-3.3, 3.1]].forEach(([x, z]) => b.box(0.08, 1.2, 0.08, 0x2a2a2a, [x, 0.6, z]));
  b.box(1.0, 0.7, 0.8, 0x9a9aa2, [3.4, 0.35, 1.6]); b.box(1.0, 0.7, 0.8, 0x9a9aa2, [3.4, 0.35, 2.7]);
  b.box(2.0, 2.4, 1.6, 0x5a5660, [0.5, 1.2, 4.6]); b.box(0.9, 1.9, 0.05, 0x3a3a44, [0.5, 0.95, 3.78]);
  // string lights between poles
  const bulbs: THREE.Sprite[] = [];
  [[-4.6, 3.0], [4.6, 3.0]].forEach(([x, z]) => b.cyl(0.03, 0.03, 2.4, 0x222222, [x, 1.2, z]));
  for (let i = 0; i <= 18; i++) {
    const u = i / 18, x = -4.6 + 9.2 * u, z = 3.0 - 4.2 * Math.sin(u * Math.PI) * 0.0 - 0.2, y = 2.35 - 0.45 * Math.sin(u * Math.PI);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd8a0, toneMapped: false })); m.position.set(x, y, z); b.g.add(m);
    const gl = glow(0xffc880, 0.35, 0.7); gl.position.set(x, y, z); b.g.add(gl); bulbs.push(gl);
  }
  [-2, 0, 2].forEach((x) => b.point(0xffc890, 1.0, 5, [x, 2.0, 2.8]));
  // skyline: dark blocks + lit windows (points)
  const r = rng(77); const WP: number[] = [];
  for (let i = 0; i < 70; i++) {
    const x = -60 + r() * 120, z = -14 - r() * 50, w = 3 + r() * 6, d = 3 + r() * 6, hgt = 6 + r() * (Math.abs(x) < 25 ? 38 : 20);
    b.box(w, hgt, d, [0x141a2e, 0x1a2036, 0x10162a][i % 3], [x, hgt / 2 - 6, z], { shadow: false });
    for (let k = 0; k < hgt * w * 0.5; k++) if (r() < 0.45) WP.push(x - w / 2 + 0.4 + r() * (w - 0.8), -6 + 0.6 + r() * (hgt - 1.2), z + d / 2 + 0.06);
  }
  const wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.Float32BufferAttribute(WP, 3));
  b.g.add(new THREE.Points(wg, new THREE.PointsMaterial({ color: 0xffd890, size: 0.35, sizeAttenuation: true })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf6f0dc, toneMapped: false })); moon.position.set(30, 38, -90); b.g.add(moon);
  // hot chocolate mugs on the ledge
  b.cyl(0.04, 0.035, 0.09, 0xd8322a, [-0.05, 0.54, -1.42]); b.cyl(0.04, 0.035, 0.09, 0xf2c230, [0.05, 0.54, -1.42]);
  const h = { bulbs, moon };
  return { g: b.g, h, reset: () => {} };
}

// ===================================================================== V06: CITY BUS (interior, seats face +z, window on the left)
function bus(): SetHandle {
  const b = new B();
  b.box(2.7, 0.1, 10, 0x5a6272, [0, -0.05, 0], { shadow: false });
  b.box(2.7, 0.1, 10, 0xe8e4dc, [0, 2.35, 0], { shadow: false });
  b.box(0.1, 0.75, 10, 0xd8d0c0, [-1.35, 0.375, 0], { shadow: false }); b.box(0.1, 0.75, 10, 0xd8d0c0, [1.35, 0.375, 0], { shadow: false });
  b.box(0.1, 0.5, 10, 0xd8d0c0, [-1.35, 2.1, 0], { shadow: false }); b.box(0.1, 0.5, 10, 0xd8d0c0, [1.35, 2.1, 0], { shadow: false });
  b.box(2.7, 2.4, 0.1, 0xd8d0c0, [0, 1.2, -5], { shadow: false });
  // scrolling street outside both windows
  const st = new T.DynTex(2048, 512);
  st.draw("street", (g, w, hh) => {
    const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, "#bfe0ff"); gr.addColorStop(1, "#e8f2ff"); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
    const rr = rng(9); let x = 0;
    while (x < w) { const bw = 120 + rr() * 220, bh = 160 + rr() * 300; g.fillStyle = ["#c98a6a", "#8aa0b8", "#d8c49a", "#a8a8b0", "#c86a5a"][Math.floor(rr() * 5)]; g.fillRect(x, hh - bh, bw - 10, bh);
      g.fillStyle = "rgba(255,255,255,0.55)"; for (let yy = hh - bh + 20; yy < hh - 40; yy += 50) for (let xx = x + 14; xx < x + bw - 30; xx += 40) g.fillRect(xx, yy, 20, 28); x += bw; }
    g.fillStyle = "#4a8a4a"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(80 + i * 150, hh - 60, 50, 0, 7); g.fill(); }
  });
  st.tex.wrapS = THREE.RepeatWrapping; st.tex.repeat.set(1, 1);
  const winMat = new THREE.MeshBasicMaterial({ map: st.tex, toneMapped: false });
  [-1.32, 1.32].forEach((x) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.1), winMat); w.position.set(x, 1.3, 0); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; b.g.add(w); });
  // window pillars
  for (let z = -4.5; z <= 4.5; z += 1.5) [-1.3, 1.3].forEach((x) => b.box(0.08, 1.15, 0.12, 0xb8b0a0, [x, 1.3, z], { shadow: false }));
  // seats (pairs on both sides, facing +z)
  const seat = (x: number, z: number) => { b.box(0.9, 0.12, 0.45, 0x2f5a8a, [x, 0.46, z]); b.box(0.9, 0.6, 0.1, 0x2f5a8a, [x, 0.8, z - 0.24]); b.box(0.06, 0.4, 0.06, 0x888888, [x, 0.2, z]); };
  for (let z = -3.6; z <= 3.6; z += 1.0) { seat(-0.8, z); seat(0.8, z); }
  // grab poles + yellow rail
  [-2.1, 0.4, 2.9].forEach((z) => b.cyl(0.02, 0.02, 2.3, 0xf2c230, [0.32, 1.15, z]));
  b.cyl(0.015, 0.015, 10, 0xb8b8b8, [0.3, 2.0, 0], { r: [Math.PI / 2, 0, 0] });
  [-2, 0, 2].forEach((z) => { const l = b.card(1.6, 0.2, T.canvasTex("busl", 8, 8, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 8, 8); }), [0, 2.29, z], { emissive: true, r: [Math.PI / 2, 0, 0] }); l.renderOrder = 1; });
  b.point(0xffffff, 2.0, 8, [0, 2.1, 0]);
  const h = { street: st.tex };
  const reset = () => { st.tex.offset.x = 0; };
  return { g: b.g, h, reset };
}

// ===================================================================== END CARD STUDIO
function studioSet(): SetHandle {
  const b = new B();
  const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 64), b.M.matte(0x22305e, 0.9)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; b.g.add(floor);
  const sg = glow(0xe8b04a, 3.5, 0.25); sg.position.set(0, 1.2, -2); b.g.add(sg);
  return { g: b.g, h: {}, reset: () => {} };
}

// ===================================================================== V09: HOSPITAL ROOM (2086)
const cityTex = () => T.canvasTex("city2086", 1024, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a3a6e"); gr.addColorStop(0.55, "#c87a6a"); gr.addColorStop(1, "#f0b070"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(9);
  for (let i = 0; i < 26; i++) {
    const bw = 30 + r() * 60, bh = 120 + r() * 300, x = i * 40 - 20 + r() * 20;
    g.fillStyle = i % 2 ? "#1c2348" : "#243060"; g.fillRect(x, h - bh, bw, bh);
    g.fillStyle = "rgba(255,214,140,.85)"; for (let y = h - bh + 10; y < h - 6; y += 16) for (let xx = x + 6; xx < x + bw - 6; xx += 12) if (r() > 0.55) g.fillRect(xx, y, 5, 7);
  }
});
function hospital(): SetHandle {
  const b = new B();
  b.room(7, 6, 2.9, 0xcfd6dc, 0xe6ecef, { ceiling: 0xf2f4f5, front: true });
  b.box(7, 0.12, 0.06, 0x9fb0bc, [0, 1.0, -2.94], { shadow: false });   // wall rail
  // big window with the 2086 city
  const win = b.card(3.4, 1.7, cityTex(), [0.4, 1.6, -2.94], { emissive: true });
  b.box(3.6, 0.08, 0.12, 0xdfe5ea, [0.4, 2.48, -2.9]); b.box(3.6, 0.08, 0.12, 0xdfe5ea, [0.4, 0.72, -2.9]); b.box(0.06, 1.7, 0.1, 0xdfe5ea, [0.4, 1.6, -2.9]);
  const winGlow = glow(0xffc890, 4.5, 0.25); winGlow.position.set(0.4, 1.6, -2.7); b.g.add(winGlow);
  // drones (little boxes with a rotor disk), animated by shots via h.drones
  const drones: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Group(); b.box(0.12, 0.08, 0.12, 0xe8b04a, [0, -0.08, 0], { parent: d }); b.box(0.22, 0.03, 0.06, 0x2a2e36, [0, 0, 0], { parent: d });
    const l = glow(0xffe0a0, 0.18, 0.8); l.position.y = -0.02; d.add(l); d.position.set(0, -10, 0); b.g.add(d); drones.push(d);
  }
  // wall date screen
  const screenTex = new T.DynTex(512, 200);
  const screen = b.card(0.9, 0.35, screenTex.tex, [-2.2, 1.9, -2.93], { emissive: true });
  // mom's bed (left), bassinet on a cart (centre), visitor chair (right)
  b.box(1.0, 0.55, 2.1, 0xb8c4cc, [-2.6, 0.3, -1.6]); b.box(0.96, 0.14, 2.0, 0xf6f6f2, [-2.6, 0.64, -1.6]); b.box(1.0, 0.7, 0.08, 0x9fb0bc, [-2.6, 0.75, -2.62]);
  b.box(0.98, 0.1, 1.1, 0x8aa8c8, [-2.6, 0.72, -1.15]);
  const cart = new THREE.Group(); cart.position.set(0.2, 0, -1.0); b.g.add(cart);
  b.box(0.6, 0.04, 0.85, 0xdfe5ea, [0, 0.62, 0], { parent: cart }); [[-0.25, -0.38], [0.25, -0.38], [-0.25, 0.38], [0.25, 0.38]].forEach(([x, z]) => b.cyl(0.015, 0.015, 0.62, 0xb8c0c8, [x, 0.31, z], { parent: cart }));
  const tub = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.8), new THREE.MeshStandardMaterial({ color: 0xdfeefa, transparent: true, opacity: 0.35, roughness: 0.1 })); tub.position.set(0, 0.78, 0); cart.add(tub);
  b.box(0.5, 0.05, 0.74, 0xf6f6f2, [0, 0.67, 0], { parent: cart });
  b.box(0.55, 0.45, 0.55, 0x7a86a8, [2.2, 0.225, -1.4]); b.box(0.55, 0.6, 0.1, 0x7a86a8, [2.2, 0.7, -1.66]);
  // door (right wall, toward camera)
  b.box(0.08, 2.1, 1.0, 0xa8b8c4, [3.44, 1.05, 1.2]);
  const p = b.point(0xffe8d0, 1.2, 6, [0, 2.6, -0.5]);
  const h = { win, winGlow, drones, screenTex, screen, cart, p };
  const reset = () => { drones.forEach((d) => d.position.set(0, -10, 0)); screenTex.draw("dec8", (g, w, hh) => { g.fillStyle = "#0e1630"; g.fillRect(0, 0, w, hh); g.fillStyle = "#E8B04A"; g.font = "800 50px Nunito, Arial"; g.textAlign = "center"; g.fillText("DECEMBER 8, 2086", w / 2, 92); g.fillStyle = "#F6F1E7"; g.font = "600 36px Nunito, Arial"; g.fillText("MATERNITY · ROOM 4", w / 2, 150); }); };
  return { g: b.g, h, reset };
}

// ===================================================================== V09: NURSERY (June's apartment)
const sketchTex = (i: number) => T.canvasTex("nsk" + i, 200, 260, (g, w, h) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3a3a44"; g.lineWidth = 3; g.lineCap = "round";
  if (i % 3 === 0) { g.beginPath(); g.arc(100, 95, 42, 0, 7); g.stroke(); g.beginPath(); g.arc(82, 92, 11, 0, 7); g.arc(118, 92, 11, 0, 7); g.stroke(); g.beginPath(); g.moveTo(60, 140); g.lineTo(40, 240); g.moveTo(140, 140); g.lineTo(160, 240); g.stroke(); g.beginPath(); g.arc(100, 175, 14, 0, 7); g.stroke(); g.font = "700 22px Nunito"; g.fillStyle = "#3a3a44"; g.fillText("?", 95, 183); }
  else if (i % 3 === 1) { for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(20, 150 + r * 25); g.lineTo(180, 140 + r * 28); g.stroke(); } g.strokeRect(70, 40, 60, 40); }
  else { g.beginPath(); g.moveTo(10, 200); g.lineTo(190, 200); g.stroke(); for (let k = 0; k < 6; k++) g.strokeRect(20 + k * 28, 120 - (k % 3) * 25, 20, 80 + (k % 3) * 25); g.beginPath(); g.arc(150, 50, 16, 0, 7); g.stroke(); }
});
function nursery(): SetHandle {
  const b = new B();
  b.room(6, 5, 2.7, 0x8a6a50, 0x4a5f7e, { ceiling: 0x3e4f6a, front: true });
  b.box(2.4, 0.01, 1.8, 0xe8b04a, [0, 0.005, -0.4], { shadow: false });
  // crib (wooden, bars)
  const crib = new THREE.Group(); crib.position.set(0, 0, -1.4); b.g.add(crib);
  b.box(1.3, 0.06, 0.75, 0xc89a6a, [0, 0.45, 0], { parent: crib }); b.box(1.24, 0.1, 0.7, 0xf6f1e7, [0, 0.52, 0], { parent: crib });
  [[-0.64, -0.36], [0.64, -0.36], [-0.64, 0.36], [0.64, 0.36]].forEach(([x, z]) => b.box(0.06, 1.0, 0.06, 0xc89a6a, [x, 0.5, z], { parent: crib }));
  [-0.36, 0.36].forEach((z) => { b.box(1.3, 0.05, 0.05, 0xc89a6a, [0, 0.98, z], { parent: crib }); for (let k = -5; k <= 5; k++) b.cyl(0.012, 0.012, 0.45, 0xd8aa7a, [k * 0.11, 0.75, z], { parent: crib }); });
  [-0.64, 0.64].forEach((x) => { b.box(0.05, 0.05, 0.75, 0xc89a6a, [x, 0.98, 0], { parent: crib }); for (let k = -2; k <= 2; k++) b.cyl(0.012, 0.012, 0.45, 0xd8aa7a, [x, 0.75, k * 0.12], { parent: crib }); });
  // wall of framed sketches (Grandma)
  for (let i = 0; i < 12; i++) {
    const x = -2.3 + (i % 6) * 0.42, y = 1.35 + Math.floor(i / 6) * 0.55;
    b.box(0.34, 0.44, 0.03, 0x2a2418, [x, y, -2.43], { shadow: false }); b.card(0.28, 0.37, sketchTex(i), [x, y, -2.41]);
  }
  // window with snow
  const winMat = new THREE.MeshBasicMaterial({ color: 0x1c2a4e, toneMapped: false });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.2), winMat); win.position.set(1.9, 1.55, -2.44); b.g.add(win);
  b.box(1.1, 0.06, 0.1, 0xf2efe8, [1.9, 2.18, -2.4]); b.box(1.1, 0.06, 0.1, 0xf2efe8, [1.9, 0.92, -2.4]); b.box(0.05, 1.2, 0.08, 0xf2efe8, [1.9, 1.55, -2.4]);
  const snow: THREE.Sprite[] = []; const r = rng(3);
  for (let i = 0; i < 40; i++) { const s = glow(0xffffff, 0.05, 0.9); s.position.set(1.45 + r() * 0.9, 1.0 + r() * 1.1, -2.42); s.userData.p = [r(), r()]; b.g.add(s); snow.push(s); }
  // door + hook + yellow raincoat (right wall)
  b.box(0.08, 2.1, 0.95, 0x6a4a34, [2.96, 1.05, 0.9]);
  b.box(0.06, 0.04, 0.12, 0xb8b8b8, [2.92, 1.75, 0.2]);
  const coat = new THREE.Group(); coat.position.set(2.82, 1.7, 0.2); b.g.add(coat);
  const ym = b.M.matte(0xf2c230, 0.45);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 0.85, 24), ym); c1.position.y = -0.47; c1.scale.set(0.5, 1, 1); c1.castShadow = true; coat.add(c1);
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), ym); c2.position.set(0.02, -0.02, 0); c2.scale.set(0.75, 0.85, 1); coat.add(c2);
  const hoodIn = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), b.M.matte(0x8a6a1a, 0.8)); hoodIn.position.set(-0.07, -0.04, 0); hoodIn.scale.set(0.4, 0.8, 0.85); coat.add(hoodIn);
  [-1, 1].forEach((sd) => { const sl = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.5, 6, 12), ym); sl.position.set(-0.02, -0.42, 0.2 * sd); sl.rotation.x = -0.22 * sd; sl.castShadow = true; coat.add(sl); });
  const plk = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.72, 0.02), b.M.matte(0xc89a18, 0.6)); plk.position.set(-0.115, -0.5, 0); coat.add(plk);
  [-0.25, -0.45, -0.65].forEach((y) => { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), b.M.matte(0x3a2a10, 0.4)); bt.position.set(-0.118 - (y + 0.25) * 0.12, y, 0.045); coat.add(bt); });
  // armchair (for Grandpa) and lamp
  const chair = new THREE.Group(); chair.position.set(0.95, 0, -0.75); chair.rotation.y = -2.0; b.g.add(chair);
  b.box(0.75, 0.42, 0.7, 0x8a4a3a, [0, 0.21, 0], { parent: chair }); b.box(0.75, 0.55, 0.15, 0x8a4a3a, [0, 0.7, -0.3], { parent: chair });
  [-1, 1].forEach((s) => b.box(0.12, 0.25, 0.7, 0x7a3e30, [0.33 * s, 0.53, 0], { parent: chair }));
  b.box(0.35, 0.55, 0.35, 0x5a4030, [-1.4, 0.275, -1.9]);
  b.cyl(0.11, 0.17, 0.2, 0xf6d8a0, [-1.4, 0.75, -1.9]);
  const lamp = b.point(0xffb870, 2.4, 5, [-1.4, 0.9, -1.75]);
  const lampGlow = glow(0xffc070, 0.9, 0.5); lampGlow.position.set(-1.4, 0.78, -1.85); b.g.add(lampGlow);
  // little speaker on the dresser
  b.box(0.12, 0.16, 0.1, 0x2a2e36, [-1.3, 0.63, -1.95]);
  const h = { crib, coat, chair, lamp, lampGlow, snow, winMat };
  const reset = () => { lamp.intensity = 2.4; lampGlow.material.opacity = 0.5; snow.forEach((s) => (s.visible = true)); };
  return { g: b.g, h, reset };
}

// ===================================================================== V09: GRANDPA'S HALLWAY (one shot: the gray jacket)
function hallway(): SetHandle {
  const b = new B();
  b.room(3, 5, 2.6, 0x6a5040, 0x8a8070, { ceiling: 0x6a6258 });
  b.box(3, 0.9, 0.04, 0x5a4a3a, [0, 0.45, -2.47], { shadow: false });
  // coat stand + gray jacket
  b.cyl(0.03, 0.03, 1.8, 0x3a2a20, [0.3, 0.9, -1.9]); b.cyl(0.22, 0.25, 0.04, 0x3a2a20, [0.3, 0.02, -1.9]);
  const jm = b.M.matte(0x7a7a80, 0.8);
  const j1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.72, 24, 1, true, 0.35, Math.PI * 2 - 0.7), jm); j1.position.set(0.3, 1.22, -1.82); j1.scale.z = 0.6; j1.material.side = THREE.DoubleSide; j1.castShadow = true; b.g.add(j1);
  const j2 = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 12, 0, Math.PI * 2, 0, 1.0), jm); j2.position.set(0.3, 1.5, -1.82); j2.scale.set(1, 0.45, 0.6); b.g.add(j2);
  [-1, 1].forEach((s) => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.5, 6, 12), jm); a.position.set(0.3 + 0.27 * s, 1.18, -1.8); a.rotation.z = 0.08 * s; b.g.add(a); });
  // framed photo + light from the open door
  b.box(0.4, 0.3, 0.03, 0x2a2418, [-0.7, 1.6, -2.45]);
  const p = b.point(0xffd8a0, 2.2, 5, [-0.6, 2.0, 0.5]);
  const sg = glow(0xffd8a0, 2.6, 0.18); sg.position.set(-0.8, 1.4, 0); b.g.add(sg);
  return { g: b.g, h: { p }, reset: () => {} };
}

const BUILDERS = { bedroom, kitchen, lecture, cafe, park, garage, desert, studio: studioSet, library, rooftop, bus, hospital, nursery, hallway };
export type SetName = keyof typeof BUILDERS;
const SETS = new Map<SetName, SetHandle>();
export function getSet(name: SetName) { if (!SETS.has(name)) SETS.set(name, BUILDERS[name]()); return SETS.get(name)!; }
