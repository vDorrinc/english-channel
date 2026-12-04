/**
 * MAX — LOCKED CHARACTER MODEL (approved v2, 19-year-old Max).
 *
 * This is a 1:1 port of the approved builder `video03/assets/max3d.js`.
 * Geometry, colours, proportions and accessories must NOT change without the
 * channel owner's explicit approval. The only addition is `name` on every
 * joint so AnimationClips (see clips.ts) can target them by name.
 *
 * Conventions (also recorded in public/assets/character/MAX/character-manifest.json):
 *   - units: metres, MAX standing height ≈ 1.88
 *   - origin: between the feet, on the ground (y = 0)
 *   - forward: +Z (MAX faces +Z when rotation.y = 0), up: +Y
 *   - joints: hipL/hipR → kneeL/kneeR, shoulderL/shoulderR → elbowL/elbowR → wristL/wristR, head, eyes
 */
import * as THREE from "three";

export type MaxRig = {
  root: THREE.Group;
  head: THREE.Group;
  eyes: THREE.Group;
  mouth: THREE.Mesh;
  mouthO: THREE.Mesh;
  brows: THREE.Mesh[];
  armL: { sh: THREE.Group; el: THREE.Group; wr: THREE.Group };
  armR: { sh: THREE.Group; el: THREE.Group; wr: THREE.Group };
  legL: { hip: THREE.Group; knee: THREE.Group };
  legR: { hip: THREE.Group; knee: THREE.Group };
  dispose: () => void;
};

export const MAX_COLORS = {
  skin: 0xe9a77a, hair: 0x5a3d2b, hairH: 0x7a5640, hairS: 0x47301f, eye: 0x4a2e1e, ink: 0x1b1a1f,
  jak: 0x1f2f5e, jakS: 0x16224a, hood: 0xa9c8f0, patch: 0xe8b04a, watch: 0xc9ccd1,
  jean: 0x5c6170, shoe: 0xf3efe6, mouth: 0x4a1e1e, white: 0xffffff,
} as const;

export function buildMax(): MaxRig {
  const C = MAX_COLORS;
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const matCache: Record<number, THREE.MeshStandardMaterial> = {};
  const toon = (c: number) => {
    if (!matCache[c]) { matCache[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0, side: THREE.DoubleSide }); mats.push(matCache[c]); }
    return matCache[c];
  };
  const inkMat = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide }); mats.push(inkMat);
  type O = { p?: number[]; r?: number[]; s?: number[]; line?: number | false; basic?: boolean };
  function mk(geo: THREE.BufferGeometry, color: number, o: O = {}) {
    geos.push(geo);
    const mat = o.basic ? new THREE.MeshBasicMaterial({ color }) : toon(color);
    if (o.basic) mats.push(mat);
    const m = new THREE.Mesh(geo, mat);
    if (o.p) m.position.set(o.p[0], o.p[1], o.p[2]);
    if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
    if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
    m.castShadow = true;
    if (o.line !== false) { const hull = new THREE.Mesh(geo, inkMat); hull.scale.setScalar((o.line as number) || 1.045); m.add(hull); }
    return m;
  }
  const sph = (r: number, ws = 32, hs = 20) => new THREE.SphereGeometry(r, ws, hs);
  const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 8, 20);
  const max = new THREE.Group(); max.name = "MAX";

  function leg(side: number) {
    const hip = new THREE.Group(); hip.name = side < 0 ? "hipL" : "hipR"; hip.position.set(0.1 * side, 0.95, 0);
    hip.add(mk(cap(0.086, 0.36), C.jean, { p: [0, -0.22, 0] }));
    const knee = new THREE.Group(); knee.name = side < 0 ? "kneeL" : "kneeR"; knee.position.set(0, -0.42, 0); hip.add(knee);
    knee.add(mk(cap(0.082, 0.34), C.jean, { p: [0, -0.2, 0] }));
    knee.add(mk(cap(0.062, 0.15), C.shoe, { p: [0, -0.47, 0.045], r: [Math.PI / 2, 0, 0], s: [1.35, 1, 1] }));
    knee.add(mk(new THREE.BoxGeometry(0.012, 0.03, 0.17), C.jak, { p: [0.083 * side, -0.47, 0.04], line: false }));
    max.add(hip); return { hip, knee };
  }
  const legL = leg(-1), legR = leg(1);
  max.add(mk(cap(0.105, 0.13), C.jean, { p: [0, 0.97, 0], r: [0, 0, Math.PI / 2] }));
  // torso: hoodie core + open bomber jacket
  max.add(mk(cap(0.17, 0.3), C.hood, { p: [0, 1.18, 0], s: [1.25, 1, 0.85] }));
  const gap = 0.32;
  max.add(mk(new THREE.CylinderGeometry(0.226, 0.236, 0.46, 40, 1, true, gap, Math.PI * 2 - gap * 2), C.jak, { p: [0, 1.17, 0], s: [1.18, 1, 0.9], line: 1.03 }));
  max.add(mk(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 40, 1, true, gap, Math.PI * 2 - gap * 2), C.jakS, { p: [0, 0.94, 0], s: [1.18, 1, 0.9], line: 1.03 }));
  max.add(mk(sph(0.1), C.jak, { p: [-0.225, 1.36, 0] }));
  max.add(mk(sph(0.1), C.jak, { p: [0.225, 1.36, 0] }));
  max.add(mk(new THREE.SphereGeometry(0.232, 40, 12, 0, Math.PI * 2, 0, 0.55), C.jak, { p: [0, 1.25, 0], s: [1.18, 1, 0.9], line: 1.03 }));
  const zx = 0.226 * Math.sin(gap) * 1.18, zz = 0.226 * Math.cos(gap) * 0.9;
  [-1, 1].forEach((s) => max.add(mk(new THREE.CylinderGeometry(0.006, 0.006, 0.44, 6), C.watch, { p: [zx * s, 1.17, zz + 0.004], line: false })));
  max.add(mk(new THREE.TorusGeometry(0.12, 0.045, 12, 32), C.hood, { p: [0, 1.41, -0.02], r: [Math.PI / 2 + 0.25, 0, 0] }));
  max.add(mk(sph(0.13), C.hood, { p: [0, 1.3, -0.19], s: [1.25, 1.05, 0.3] }));
  [-1, 1].forEach((s) => {
    max.add(mk(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 6), C.white, { p: [0.04 * s, 1.31, 0.165], line: false }));
    max.add(mk(sph(0.014, 10, 8), C.white, { p: [0.04 * s, 1.24, 0.168] }));
  });
  // "?" patch (canvas texture, same artwork as the approved model)
  const pc = document.createElement("canvas"); pc.width = pc.height = 128; const pg = pc.getContext("2d")!;
  pg.fillStyle = "#E8B04A"; pg.beginPath(); pg.arc(64, 64, 62, 0, Math.PI * 2); pg.fill();
  pg.fillStyle = "#1B1A1F"; pg.font = "900 92px Arial Black, Arial, sans-serif"; pg.textAlign = "center"; pg.textBaseline = "middle"; pg.fillText("?", 64, 70);
  const pTex = new THREE.CanvasTexture(pc); pTex.colorSpace = THREE.SRGBColorSpace;
  const patchMat = new THREE.MeshBasicMaterial({ map: pTex }); mats.push(patchMat);
  const patchGeo = new THREE.CircleGeometry(0.042, 32); geos.push(patchGeo);
  const patch = new THREE.Mesh(patchGeo, patchMat); patch.position.set(0.15, 1.29, 0.176); patch.rotation.set(0, 0.62, 0); max.add(patch);
  const rimMat = new THREE.MeshBasicMaterial({ color: C.ink }); mats.push(rimMat);
  const rimGeo = new THREE.CircleGeometry(0.048, 32); geos.push(rimGeo);
  const patchRim = new THREE.Mesh(rimGeo, rimMat); patchRim.position.set(0.149, 1.29, 0.175); patchRim.rotation.set(0, 0.62, 0); max.add(patchRim);
  max.add(mk(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 16), C.skin, { p: [0, 1.46, 0] }));

  function handGeo(side: number) {
    const h = new THREE.Group();
    h.add(mk(sph(0.05, 20, 14), C.skin, { p: [0, -0.04, 0], s: [0.55, 1, 0.95] }));
    [-0.03, -0.01, 0.01, 0.03].forEach((z, i) => {
      const len = [0.04, 0.048, 0.045, 0.036][i];
      const f = new THREE.Group(); f.position.set(0, -0.085, z); f.rotation.z = 0.12 * side; f.rotation.x = z * 2; h.add(f);
      f.add(mk(cap(0.0105, len), C.skin, { p: [0, -len / 2 - 0.005, 0] }));
    });
    const th = new THREE.Group(); th.position.set(0.01 * side, -0.035, 0.036); th.rotation.set(-0.5, 0, 0.35 * side); h.add(th);
    th.add(mk(cap(0.012, 0.032), C.skin, { p: [0, -0.025, 0] }));
    return h;
  }
  function arm(side: number) {
    const L = side < 0 ? "L" : "R";
    const sh = new THREE.Group(); sh.name = "shoulder" + L; sh.position.set(0.255 * side, 1.34, 0); sh.rotation.z = 0.13 * side;
    sh.add(mk(cap(0.062, 0.19), C.jak, { p: [0, -0.13, 0] }));
    const el = new THREE.Group(); el.name = "elbow" + L; el.position.set(0, -0.27, 0); sh.add(el);
    el.add(mk(cap(0.057, 0.17), C.jak, { p: [0, -0.11, 0] }));
    el.add(mk(new THREE.TorusGeometry(0.055, 0.02, 10, 24), C.jakS, { p: [0, -0.235, 0], r: [Math.PI / 2, 0, 0] }));
    if (side > 0) {
      el.add(mk(new THREE.TorusGeometry(0.047, 0.013, 8, 24), C.watch, { p: [0, -0.262, 0], r: [Math.PI / 2, 0, 0] }));
      el.add(mk(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), C.jak, { p: [0.05, -0.262, 0], r: [0, 0, Math.PI / 2] }));
    }
    const wr = new THREE.Group(); wr.name = "wrist" + L; wr.position.set(0, -0.265, 0); el.add(wr);
    const hg = handGeo(side); hg.scale.setScalar(1.45); wr.add(hg);
    max.add(sh); return { sh, el, wr };
  }
  const armL = arm(-1), armR = arm(1);

  const head = new THREE.Group(); head.name = "head"; head.position.set(0, 1.64, 0); max.add(head);
  head.add(mk(sph(0.2, 48, 32), C.skin, { s: [1, 1.08, 0.98] }));
  [-1, 1].forEach((s) => head.add(mk(sph(0.045), C.skin, { p: [0.198 * s, -0.01, -0.01], s: [0.55, 1, 0.9] })));
  head.add(mk(sph(0.03), C.skin, { p: [0, -0.035, 0.198], s: [1, 0.9, 0.9] }));
  const eyes = new THREE.Group(); eyes.name = "eyes"; head.add(eyes);
  [-1, 1].forEach((s) => {
    const e = new THREE.Group(); e.position.set(0.072 * s, 0.025, 0.17); eyes.add(e);
    e.add(mk(sph(0.045), C.white, { s: [1, 1.05, 0.55], line: 1.08 }));
    e.add(mk(sph(0.026), C.eye, { p: [0.003, -0.003, 0.02], s: [1, 1, 0.5], line: false }));
    e.add(mk(sph(0.008, 8, 6), C.white, { p: [0.012, 0.01, 0.034], basic: true, line: false }));
  });
  // glasses
  const sh = new THREE.Shape(); const w = 0.058, h = 0.044, r = 0.016;
  sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r);
  sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
  const hole = new THREE.Path(); const iw = 0.045, ih = 0.031, ir = 0.01;
  hole.moveTo(-iw + ir, -ih); hole.lineTo(iw - ir, -ih); hole.quadraticCurveTo(iw, -ih, iw, -ih + ir); hole.lineTo(iw, ih - ir);
  hole.quadraticCurveTo(iw, ih, iw - ir, ih); hole.lineTo(-iw + ir, ih); hole.quadraticCurveTo(-iw, ih, -iw, ih - ir); hole.lineTo(-iw, -ih + ir); hole.quadraticCurveTo(-iw, -ih, -iw + ir, -ih);
  sh.holes.push(hole);
  const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: false, curveSegments: 6 });
  [-1, 1].forEach((s) => head.add(mk(fg, C.ink, { p: [0.074 * s, 0.028, 0.196], r: [0, 0.16 * s, 0], line: false })));
  head.add(mk(new THREE.BoxGeometry(0.035, 0.01, 0.01), C.ink, { p: [0, 0.04, 0.214], line: false }));
  [-1, 1].forEach((s) => head.add(mk(new THREE.BoxGeometry(0.008, 0.012, 0.19), C.ink, { p: [0.133 * s, 0.036, 0.1], r: [0, -0.12 * s, 0], line: false })));
  // brows + mouth (+ open-mouth "O" used by expressions; hidden by default)
  const brows: THREE.Mesh[] = [];
  [-1, 1].forEach((s) => { const b = mk(cap(0.011, 0.05), C.hairS, { p: [0.072 * s, 0.098, 0.183], r: [0, 0, Math.PI / 2 + 0.08 * s], line: false }); b.name = s < 0 ? "browL" : "browR"; brows.push(b); head.add(b); });
  const mouth = mk(new THREE.TorusGeometry(0.036, 0.0055, 8, 24, Math.PI), C.mouth, { p: [0, -0.098, 0.18], r: [0.2, 0, Math.PI], line: false });
  mouth.name = "mouth"; head.add(mouth);
  const mouthO = mk(new THREE.SphereGeometry(0.03, 16, 12), 0x3a1414, { p: [0, -0.1, 0.185], s: [1, 1.35, 0.5], line: false });
  mouthO.name = "mouthO"; mouthO.visible = false; head.add(mouthO);
  // hair: back/side fade, top cap, quiff, sideburns
  head.add(mk(new THREE.SphereGeometry(0.213, 40, 24, Math.PI, Math.PI, 0, Math.PI * 0.74), C.hairS, { s: [1, 1.08, 0.98], line: 1.03 }));
  head.add(mk(new THREE.SphereGeometry(0.216, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), C.hair, { p: [0, 0.02, -0.012], r: [-0.42, 0, 0], s: [1, 1.08, 0.98], line: 1.03 }));
  [-1, 1].forEach((s) => head.add(mk(sph(0.13), C.hairS, { p: [0.16 * s, 0.05, -0.02], s: [0.42, 0.85, 1], line: 1.04 })));
  head.add(mk(sph(0.1), C.hair, { p: [0.02, 0.19, 0.1], r: [-0.55, 0, -0.3], s: [1.45, 0.62, 1], line: 1.05 }));
  head.add(mk(sph(0.09), C.hairH, { p: [0.06, 0.225, 0.07], r: [-0.4, 0, -0.35], s: [1.3, 0.55, 1], line: 1.05 }));
  head.add(mk(sph(0.07), C.hair, { p: [-0.07, 0.19, 0.12], r: [-0.6, 0, -0.1], s: [1.2, 0.6, 1], line: 1.05 }));
  [-1, 1].forEach((s) => head.add(mk(new THREE.BoxGeometry(0.022, 0.075, 0.035), C.hairS, { p: [0.188 * s, -0.005, 0.055], r: [0, 0.3 * s, 0], line: false })));

  const dispose = () => { geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); pTex.dispose(); };
  return { root: max, head, eyes, mouth, mouthO, brows, armL, armR, legL, legR, dispose };
}

/** Rest pose values every clip is authored relative to (shoulder splay etc.). */
export const REST = { shoulderZ: 0.13, elbowX: -0.12 };
