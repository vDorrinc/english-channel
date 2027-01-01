/**
 * Video 04 cast.
 *   - buildMaxV4(): the approved MAX v3 (buildMaxV3) + two episode-only extras:
 *       * "lens" planes inside the glasses that glow amber with tiny equations (IQ ∞ state)
 *       * the glasses meshes regrouped under head → "glasses" so the hug shot can knock them off
 *     MAX's geometry, colours and proportions are untouched.
 *   - buildPerson(o): supporting characters in the same v3 toy design language
 *     (big round head, big eyes, short legs, matte shading). Same joint names as MAX,
 *     so they share the pose system (anim.ts).
 */
import * as THREE from "three";
import type { MaxRig } from "../../lib/max/buildMax";
import { MAX_COLORS } from "../../lib/max/buildMax";
import { buildMaxV3 } from "../../lib/max/buildMaxV3";

export type Rig = MaxRig & { lens?: THREE.Mesh[]; glasses?: THREE.Group; extras?: Record<string, THREE.Object3D> };

// ---------------------------------------------------------------- MAX v3 + lens
let lensTex: THREE.CanvasTexture | null = null;
function equationTexture() {
  if (lensTex) return lensTex;
  const c = document.createElement("canvas"); c.width = 256; c.height = 192; const g = c.getContext("2d")!;
  g.fillStyle = "rgba(255,190,80,0.18)"; g.fillRect(0, 0, 256, 192);
  g.fillStyle = "#FFD27A"; g.font = "700 22px Consolas, monospace";
  const lines = ["∫ e^x dx", "Σ 1/n²=π²/6", "∇·E=ρ/ε", "x=(-b±√Δ)/2a", "e^iπ+1=0", "dy/dx", "lim n→∞", "∂f/∂t", "a²+b²=c²"];
  lines.forEach((l, i) => g.fillText(l, 8 + (i % 2) * 26, 26 + i * 20));
  lensTex = new THREE.CanvasTexture(c); lensTex.colorSpace = THREE.SRGBColorSpace;
  lensTex.wrapS = lensTex.wrapT = THREE.RepeatWrapping;
  return lensTex;
}

/** the glowing "equation" lenses inside the glasses (IQ state); shared by the code-built and the Blender-built MAX */
export function addLens(rig: Rig, glasses: THREE.Object3D) {
  const tex = equationTexture();
  rig.lens = [-1, 1].map((s) => {
    const mat = new THREE.MeshBasicMaterial({ map: tex.clone(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    (mat.map as THREE.Texture).needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.094), mat);
    m.position.set(0.095 * s, 0.032, 0.268); m.rotation.y = 0.12 * s; m.name = "lens";
    glasses.add(m); return m;
  });
}

export function buildMaxV4(): Rig {
  const rig = buildMaxV3() as Rig;
  // regroup the glasses (every ink-coloured mesh on the head is part of the glasses)
  const glasses = new THREE.Group(); glasses.name = "glasses";
  const ink = new THREE.Color(MAX_COLORS.ink);
  [...rig.head.children].forEach((ch) => {
    const m = (ch as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (m && (ch as THREE.Mesh).isMesh && m.color && m.color.equals(ink)) glasses.add(ch);
  });
  rig.head.add(glasses); rig.glasses = glasses;
  addLens(rig, glasses);
  return rig;
}

// ---------------------------------------------------------------- supporting cast
export type PersonOpts = {
  skin?: number; hair?: number; hairStyle?: "short" | "bun" | "bald" | "cap" | "curly" | "long" | "bob";
  top?: number; top2?: number; topStyle?: "tee" | "jacket" | "scrubs" | "cardigan" | "blazer" | "raincoat";
  pants?: number; shoes?: number; glasses?: boolean; beard?: number; height?: number; capColor?: number; badge?: boolean; lashes?: boolean;
};

export function buildPerson(o: PersonOpts = {}): Rig {
  const skin = o.skin ?? 0xe0a47c, hair = o.hair ?? 0x3a2a20, top = o.top ?? 0x8a4a4a, top2 = o.top2 ?? 0xf0ece4;
  const pants = o.pants ?? 0x4a5060, shoes = o.shoes ?? 0xf3efe6, H = o.height ?? 1;
  const geos: THREE.BufferGeometry[] = [], mats: THREE.Material[] = [];
  const cache: Record<string, THREE.MeshStandardMaterial> = {};
  const mat = (c: number, rough = 0.66) => { const k = c + "_" + rough; if (!cache[k]) { cache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: rough }); mats.push(cache[k]); } return cache[k]; };
  const mk = (geo: THREE.BufferGeometry, color: number, p?: number[], r?: number[], s?: number[], rough?: number) => {
    geos.push(geo); const m = new THREE.Mesh(geo, mat(color, rough));
    if (p) m.position.set(p[0], p[1], p[2]); if (r) m.rotation.set(r[0], r[1], r[2]); if (s) m.scale.set(s[0], s[1], s[2]);
    m.castShadow = true; m.receiveShadow = true; return m;
  };
  const sph = (r: number, w = 32, h = 22) => new THREE.SphereGeometry(r, w, h);
  const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 8, 20);
  const root = new THREE.Group(); root.name = "MAX"; root.scale.setScalar(H);

  const leg = (side: number) => {
    const hip = new THREE.Group(); hip.name = side < 0 ? "hipL" : "hipR"; hip.position.set(0.105 * side, 0.74, 0);
    hip.add(mk(cap(0.095, 0.24), pants, [0, -0.17, 0]));
    const knee = new THREE.Group(); knee.name = side < 0 ? "kneeL" : "kneeR"; knee.position.set(0, -0.33, 0); hip.add(knee);
    knee.add(mk(cap(0.09, 0.22), pants, [0, -0.15, 0]));
    knee.add(mk(cap(0.08, 0.13), shoes, [0, -0.35, 0.05], [Math.PI / 2, 0, 0], [1.25, 1, 0.9], 0.5));
    root.add(hip); return { hip, knee };
  };
  const legL = leg(-1), legR = leg(1);
  root.add(mk(cap(0.12, 0.12), pants, [0, 0.76, 0], [0, 0, Math.PI / 2]));
  const st = o.topStyle ?? "tee";
  // torso
  root.add(mk(cap(0.2, 0.2), st === "tee" || st === "scrubs" ? top : top2, [0, 0.98, 0], undefined, [1.15, 1, 0.82]));
  if (st === "jacket" || st === "cardigan" || st === "blazer") {
    const gap = st === "blazer" ? 0.5 : 0.36;
    root.add(mk(new THREE.CylinderGeometry(0.245, 0.255, 0.4, 40, 1, true, gap, Math.PI * 2 - gap * 2), top, [0, 0.97, 0], undefined, [1.12, 1, 0.88]));
    root.add(mk(new THREE.SphereGeometry(0.25, 40, 12, 0, Math.PI * 2, 0, 0.62), top, [0, 1.06, 0], undefined, [1.12, 0.95, 0.88]));
  }
  if (st === "raincoat") { // V06 Nora: long open coat, flared hem, hood rolled behind the neck
    const gap = 0.3;
    root.add(mk(new THREE.CylinderGeometry(0.245, 0.29, 0.56, 40, 1, true, gap, Math.PI * 2 - gap * 2), top, [0, 0.9, 0], undefined, [1.12, 1, 0.9], 0.45));
    root.add(mk(new THREE.SphereGeometry(0.25, 40, 12, 0, Math.PI * 2, 0, 0.62), top, [0, 1.06, 0], undefined, [1.12, 0.95, 0.88], 0.45));
    root.add(mk(new THREE.TorusGeometry(0.12, 0.055, 12, 28), top, [0, 1.24, -0.1], [Math.PI / 2 - 0.5, 0, 0], [1.1, 1, 1], 0.45));
  }
  if (st === "scrubs") root.add(mk(new THREE.CylinderGeometry(0.02, 0.02, 0.001, 3), top, [0, 0, 0]));
  [-1, 1].forEach((s) => root.add(mk(sph(0.11), top, [0.25 * s, 1.15, 0])));
  root.add(mk(cap(0.06, 0.05), skin, [0, 1.24, 0]));
  if (o.badge) {
    const b = mk(new THREE.BoxGeometry(0.07, 0.09, 0.01), 0xf6f1e7, [-0.13, 1.06, 0.2], [0, -0.4, 0]); root.add(b);
    root.add(mk(new THREE.BoxGeometry(0.05, 0.02, 0.012), 0x3a6ea5, [-0.13, 1.08, 0.205], [0, -0.4, 0]));
  }
  const arm = (side: number) => {
    const L = side < 0 ? "L" : "R";
    const sh = new THREE.Group(); sh.name = "shoulder" + L; sh.position.set(0.28 * side, 1.14, 0); sh.rotation.z = 0.13 * side;
    sh.add(mk(cap(0.07, 0.14), top, [0, -0.1, 0]));
    const el = new THREE.Group(); el.name = "elbow" + L; el.position.set(0, -0.22, 0); sh.add(el);
    el.add(mk(cap(0.065, 0.12), st === "tee" || st === "scrubs" ? skin : top, [0, -0.08, 0]));
    const wr = new THREE.Group(); wr.name = "wrist" + L; wr.position.set(0, -0.21, 0); el.add(wr);
    wr.add(mk(sph(0.06, 20, 14), skin, [0, -0.05, 0], undefined, [0.6, 1, 0.95]));
    [-0.03, -0.01, 0.01, 0.03].forEach((z) => wr.add(mk(cap(0.014, 0.04), skin, [0.004 * side, -0.115, z])));
    wr.add(mk(cap(0.016, 0.03), skin, [0.02 * side, -0.07, 0.05], [-0.6, 0, 0.4 * side]));
    root.add(sh); return { sh, el, wr };
  };
  const armL = arm(-1), armR = arm(1);
  const head = new THREE.Group(); head.name = "head"; head.position.set(0, 1.5, 0); root.add(head);
  const R = 0.27;
  head.add(mk(sph(R, 48, 32), skin, undefined, undefined, [1, 1.02, 0.97], 0.7));
  [-1, 1].forEach((s) => head.add(mk(sph(0.055), skin, [0.262 * s, -0.02, -0.01], undefined, [0.5, 0.9, 0.8])));
  head.add(mk(sph(0.035), skin, [0, -0.05, 0.262], undefined, [1.1, 0.85, 0.8]));
  const eyes = new THREE.Group(); eyes.name = "eyes"; head.add(eyes);
  [-1, 1].forEach((s) => {
    const e = new THREE.Group(); e.position.set(0.092 * s, 0.03, 0.225); eyes.add(e);
    e.add(mk(sph(0.058), 0xffffff, undefined, undefined, [0.85, 1.05, 0.5], 0.35));
    e.add(mk(sph(0.032), 0x2a1a12, [0.004 * s, -0.004, 0.026], undefined, [1, 1.1, 0.45], 0.3));
    const cl = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); cl.position.set(0.013, 0.015, 0.043); e.add(cl);
  });
  const brows: THREE.Mesh[] = [];
  [-1, 1].forEach((s) => { const b = mk(cap(0.014, 0.06), o.hairStyle === "bald" ? (o.beard ?? 0x9a9a9a) : hair, [0.092 * s, 0.125, 0.245], [0, 0, Math.PI / 2 + 0.06 * s]); b.name = s < 0 ? "browL" : "browR"; brows.push(b); head.add(b); });
  if (o.lashes) [-1, 1].forEach((s) => head.add(mk(cap(0.008, 0.026), hair, [0.135 * s, 0.07, 0.235], [0, 0, -0.85 * s])));
  const mouth = mk(new THREE.TorusGeometry(0.042, 0.007, 8, 24, Math.PI), 0x4a1e1e, [0, -0.125, 0.24], [0.25, 0, Math.PI]); mouth.name = "mouth"; head.add(mouth);
  const mouthO = mk(sph(0.034, 16, 12), 0x3a1414, [0, -0.128, 0.245], undefined, [1, 1.3, 0.45]); mouthO.name = "mouthO"; mouthO.visible = false; head.add(mouthO);
  // hair styles
  const hs = o.hairStyle ?? "short";
  if (hs !== "bald" && hs !== "cap") {
    head.add(mk(new THREE.SphereGeometry(R * 1.05, 48, 26, Math.PI / 2 + Math.PI * 0.36, Math.PI * 2 - Math.PI * 0.72, 0, Math.PI * (hs === "long" ? 0.75 : hs === "bob" ? 0.66 : 0.6)), hair, [0, 0.01, -0.012], undefined, undefined, 0.8));
    head.add(mk(new THREE.SphereGeometry(R * 1.06, 48, 26, 0, Math.PI * 2, 0, Math.PI * 0.4), hair, [0, 0.03, -0.02], [-0.3, 0, 0], undefined, 0.8));
  }
  if (hs === "bob") { // chin-length bob: side/back curtain + straight fringe
    const g = Math.PI * 0.6;
    head.add(mk(new THREE.SphereGeometry(R * 1.1, 48, 20, Math.PI / 2 + g / 2, Math.PI * 2 - g, Math.PI * 0.3, Math.PI * 0.42), hair, [0, 0.0, -0.01], undefined, [1.04, 1, 1.02], 0.8));
    // fringe: a front-only slice of the scalp shell, ending just above the brows
    head.add(mk(new THREE.SphereGeometry(R * 1.075, 40, 16, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.08, Math.PI * 0.27), hair, [0, 0.0, 0.0], undefined, undefined, 0.8));
  }
  if (hs === "bun") head.add(mk(sph(0.11), hair, [0, 0.2, -0.22], undefined, [1, 0.9, 0.9], 0.8));
  if (hs === "curly") for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; head.add(mk(sph(0.085, 14, 10), hair, [Math.cos(a) * 0.17, 0.2 + Math.sin(i * 1.7) * 0.03, Math.sin(a) * 0.14 - 0.04], undefined, undefined, 0.9)); }
  if (hs === "long") head.add(mk(cap(0.2, 0.18), hair, [0, -0.08, -0.13], undefined, [1.25, 1, 0.6], 0.8));
  if (hs === "bald") { // grey fringe around the back and sides
    head.add(mk(new THREE.TorusGeometry(0.235, 0.05, 10, 40, Math.PI * 1.3), o.beard ?? 0x9a9a9a, [0, 0.02, -0.02], [Math.PI / 2, 0, Math.PI * 0.85 + Math.PI], undefined, 0.9));
  }
  if (hs === "cap") {
    const cc = o.capColor ?? 0x5a5040;
    head.add(mk(new THREE.SphereGeometry(R * 1.07, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), cc, [0, 0.03, -0.01], [-0.12, 0, 0], [1, 0.75, 1], 0.9));
    head.add(mk(new THREE.CylinderGeometry(0.17, 0.2, 0.025, 24), cc, [0, 0.15, 0.2], [0.35, 0, 0], [1, 1, 0.7], 0.9));
  }
  if (o.beard !== undefined) {
    head.add(mk(new THREE.SphereGeometry(R * 0.98, 40, 20, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.55, Math.PI * 0.4), o.beard, [0, -0.01, 0.01], [0, 0, 0], [1.02, 1.05, 1.04], 0.95));
    mouth.position.z = 0.262; mouthO.position.z = 0.262;
  }
  if (o.glasses) {
    [-1, 1].forEach((s) => { const g = mk(new THREE.TorusGeometry(0.058, 0.009, 8, 28), 0x2a2a2a, [0.092 * s, 0.03, 0.258], undefined, undefined, 0.4); head.add(g); });
    head.add(mk(cap(0.007, 0.03), 0x2a2a2a, [0, 0.04, 0.268], [0, 0, Math.PI / 2]));
  }
  const dispose = () => { geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); };
  return { root, head, eyes, mouth, mouthO, brows, armL, armR, legL, legR, dispose };
}

/** the recurring supporting cast of Video 04 */
export const CAST = {
  mom: () => buildPerson({ skin: 0xe2a57c, hair: 0x4a3020, hairStyle: "bun", top: 0x5aa5a0, topStyle: "scrubs", pants: 0x5aa5a0, shoes: 0xf3efe6, badge: true, height: 0.97 }),
  hart: () => buildPerson({ skin: 0xf0c0a0, hairStyle: "bald", beard: 0xb8b8b8, top: 0x7a5a40, top2: 0xf2efe8, topStyle: "blazer", pants: 0x5a5048, shoes: 0x3a2a20, glasses: true, height: 1.03 }),
  tyler: () => buildPerson({ skin: 0xf2c49c, hair: 0xd8a84a, hairStyle: "short", top: 0xc0443c, topStyle: "tee", pants: 0x4a5a7a }),
  reggie: () => buildPerson({ skin: 0x7a4a30, hairStyle: "cap", capColor: 0x4a4436, beard: 0xc8c8c8, top: 0x4f6b4a, top2: 0xe8e0d0, topStyle: "cardigan", pants: 0x3e3a36, shoes: 0x2a2420, height: 1.0 }),
  extra: (i: number) => {
    const skins = [0xf0c09a, 0x8a5a3a, 0xd89a70, 0xb07850, 0xf2d0b0, 0x6a4028];
    const hairs = [0x2a1e18, 0xd8b060, 0x5a3020, 0x111111, 0x8a5a30, 0x222222];
    const tops = [0x4a7ab0, 0xd0a040, 0x6a9a5a, 0xa05a8a, 0x5a5a6a, 0xd06a4a, 0x3a8a8a];
    const styles: PersonOpts["hairStyle"][] = ["short", "long", "curly", "short", "bun", "curly"];
    return buildPerson({ skin: skins[i % 6], hair: hairs[(i * 5 + 1) % 6], hairStyle: styles[i % 6], top: tops[i % 7], topStyle: i % 3 === 0 ? "jacket" : "tee", top2: 0xe8e4dc, pants: [0x3a4a6a, 0x5a5a5a, 0x2a3040][i % 3], height: 0.95 + (i % 3) * 0.03 });
  },
};
