/**
 * MAX v3 — PROTOTYPE (NOT APPROVED). Do not use in episodes until the channel
 * owner approves it. v2 (buildMax.ts) stays the locked model meanwhile.
 *
 * Goal: same MAX identity (glasses, quiff, navy bomber over light-blue hoodie,
 * yellow "?" patch, silver watch, white sneakers, 5-finger hands) rebuilt with
 * a cleaner "toy" design language:
 *   - bigger head (≈1 : 3.6 head-to-body), shorter legs, rounder silhouette
 *   - big readable eyes (white oval + dark pupil + catchlight) for dark scenes
 *   - simplified hair: one smooth quiff mass instead of many pieces
 *   - no ink outline: soft matte shading + rim light do the separation
 * Joint names are identical to v2, so every clip in clips.ts works unchanged.
 */
import * as THREE from "three";
import type { MaxRig } from "./buildMax";
import { MAX_COLORS } from "./buildMax";

export function buildMaxV3(): MaxRig {
  const C = MAX_COLORS;
  const geos: THREE.BufferGeometry[] = [], mats: THREE.Material[] = [];
  const cache: Record<string, THREE.MeshStandardMaterial> = {};
  const mat = (c: number, rough = 0.62) => {
    const k = c + "_" + rough;
    if (!cache[k]) { cache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 }); mats.push(cache[k]); }
    return cache[k];
  };
  type O = { p?: number[]; r?: number[]; s?: number[]; rough?: number; basic?: boolean; emissive?: number };
  const mk = (geo: THREE.BufferGeometry, color: number, o: O = {}) => {
    geos.push(geo);
    let m: THREE.Material;
    if (o.basic) { m = new THREE.MeshBasicMaterial({ color }); mats.push(m); }
    else if (o.emissive) { m = new THREE.MeshStandardMaterial({ color, roughness: 0.4, emissive: o.emissive, emissiveIntensity: 1 }); mats.push(m); }
    else m = mat(color, o.rough);
    const mesh = new THREE.Mesh(geo, m);
    if (o.p) mesh.position.set(o.p[0], o.p[1], o.p[2]);
    if (o.r) mesh.rotation.set(o.r[0], o.r[1], o.r[2]);
    if (o.s) mesh.scale.set(o.s[0], o.s[1], o.s[2]);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  };
  const sph = (r: number, w = 40, h = 28) => new THREE.SphereGeometry(r, w, h);
  const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 10, 24);
  const max = new THREE.Group(); max.name = "MAX";

  // legs: shorter, chunkier
  function leg(side: number) {
    const hip = new THREE.Group(); hip.name = side < 0 ? "hipL" : "hipR"; hip.position.set(0.105 * side, 0.74, 0);
    hip.add(mk(cap(0.095, 0.24), C.jean, { p: [0, -0.17, 0] }));
    const knee = new THREE.Group(); knee.name = side < 0 ? "kneeL" : "kneeR"; knee.position.set(0, -0.33, 0); hip.add(knee);
    knee.add(mk(cap(0.09, 0.22), C.jean, { p: [0, -0.15, 0] }));
    knee.add(mk(cap(0.08, 0.13), C.shoe, { p: [0, -0.35, 0.05], r: [Math.PI / 2, 0, 0], s: [1.25, 1, 0.9], rough: 0.5 }));
    knee.add(mk(new THREE.BoxGeometry(0.014, 0.035, 0.15), C.jak, { p: [0.098 * side, -0.35, 0.05] }));
    max.add(hip); return { hip, knee };
  }
  const legL = leg(-1), legR = leg(1);
  max.add(mk(cap(0.12, 0.12), C.jean, { p: [0, 0.76, 0], r: [0, 0, Math.PI / 2] }));
  // torso: one rounded bomber volume over the hoodie
  max.add(mk(cap(0.2, 0.2), C.hood, { p: [0, 0.98, 0], s: [1.15, 1, 0.82] }));
  const gap = 0.36;
  max.add(mk(new THREE.CylinderGeometry(0.245, 0.255, 0.4, 48, 1, true, gap, Math.PI * 2 - gap * 2), C.jak, { p: [0, 0.97, 0], s: [1.12, 1, 0.88] }));
  max.add(mk(new THREE.SphereGeometry(0.25, 48, 14, 0, Math.PI * 2, 0, 0.62), C.jak, { p: [0, 1.06, 0], s: [1.12, 0.95, 0.88] }));
  max.add(mk(new THREE.TorusGeometry(0.245, 0.035, 10, 48, Math.PI * 2 - gap * 2), C.jakS, { p: [0, 0.78, 0], r: [Math.PI / 2, 0, gap + Math.PI / 2], s: [1.12, 0.88, 1] }));
  [-1, 1].forEach((s) => max.add(mk(sph(0.11), C.jak, { p: [0.25 * s, 1.15, 0] })));
  max.add(mk(new THREE.TorusGeometry(0.11, 0.05, 14, 32), C.hood, { p: [0, 1.2, -0.03], r: [Math.PI / 2 + 0.25, 0, 0] }));
  [-1, 1].forEach((s) => max.add(mk(cap(0.009, 0.1), C.white, { p: [0.045 * s, 1.1, 0.16] })));
  // "?" patch
  const pc = document.createElement("canvas"); pc.width = pc.height = 128; const pg = pc.getContext("2d")!;
  pg.fillStyle = "#E8B04A"; pg.beginPath(); pg.arc(64, 64, 62, 0, Math.PI * 2); pg.fill();
  pg.fillStyle = "#1B1A1F"; pg.font = "900 92px Arial Black, Arial, sans-serif"; pg.textAlign = "center"; pg.textBaseline = "middle"; pg.fillText("?", 64, 70);
  const pTex = new THREE.CanvasTexture(pc); pTex.colorSpace = THREE.SRGBColorSpace;
  const patchGeo = new THREE.CircleGeometry(0.05, 32); geos.push(patchGeo);
  const patchMat = new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.6 }); mats.push(patchMat);
  const patch = new THREE.Mesh(patchGeo, patchMat); patch.position.set(0.16, 1.08, 0.208); patch.rotation.set(-0.15, 0.55, 0); max.add(patch);
  max.add(mk(cap(0.06, 0.05), C.skin, { p: [0, 1.24, 0] }));

  // arms with simplified 5-finger hands
  function arm(side: number) {
    const L = side < 0 ? "L" : "R";
    const sh = new THREE.Group(); sh.name = "shoulder" + L; sh.position.set(0.28 * side, 1.14, 0); sh.rotation.z = 0.13 * side;
    sh.add(mk(cap(0.07, 0.14), C.jak, { p: [0, -0.1, 0] }));
    const el = new THREE.Group(); el.name = "elbow" + L; el.position.set(0, -0.22, 0); sh.add(el);
    el.add(mk(cap(0.065, 0.12), C.jak, { p: [0, -0.08, 0] }));
    el.add(mk(new THREE.TorusGeometry(0.06, 0.022, 10, 24), C.jakS, { p: [0, -0.18, 0], r: [Math.PI / 2, 0, 0] }));
    if (side > 0) el.add(mk(new THREE.TorusGeometry(0.052, 0.014, 8, 24), C.watch, { p: [0, -0.205, 0], r: [Math.PI / 2, 0, 0], rough: 0.25 }));
    const wr = new THREE.Group(); wr.name = "wrist" + L; wr.position.set(0, -0.21, 0); el.add(wr);
    const h = new THREE.Group(); wr.add(h);
    h.add(mk(sph(0.06, 24, 16), C.skin, { p: [0, -0.05, 0], s: [0.6, 1, 0.95] }));
    [-0.034, -0.012, 0.012, 0.034].forEach((z, i) => h.add(mk(cap(0.014, [0.04, 0.05, 0.047, 0.036][i]), C.skin, { p: [0.004 * side, -0.12, z], r: [z * 2, 0, 0.1 * side] })));
    h.add(mk(cap(0.016, 0.034), C.skin, { p: [0.02 * side, -0.07, 0.05], r: [-0.6, 0, 0.4 * side] }));
    max.add(sh); return { sh, el, wr };
  }
  const armL = arm(-1), armR = arm(1);

  // head: bigger, rounder
  const head = new THREE.Group(); head.name = "head"; head.position.set(0, 1.5, 0); max.add(head);
  const R = 0.27;
  head.add(mk(sph(R, 56, 40), C.skin, { s: [1, 1.02, 0.97], rough: 0.7 }));
  [-1, 1].forEach((s) => head.add(mk(sph(0.055), C.skin, { p: [0.262 * s, -0.02, -0.01], s: [0.5, 0.9, 0.8] })));
  head.add(mk(sph(0.035), C.skin, { p: [0, -0.05, 0.262], s: [1.1, 0.85, 0.8] }));
  // big eyes: white oval + dark pupil + catchlight (reads in very dark scenes)
  const eyes = new THREE.Group(); eyes.name = "eyes"; head.add(eyes);
  [-1, 1].forEach((s) => {
    const e = new THREE.Group(); e.position.set(0.092 * s, 0.03, 0.225); eyes.add(e);
    e.add(mk(sph(0.062), 0xffffff, { s: [0.85, 1.05, 0.5], rough: 0.35 }));
    e.add(mk(sph(0.034), 0x2a1a12, { p: [0.004 * s, -0.004, 0.027], s: [1, 1.1, 0.45], rough: 0.3 }));
    e.add(mk(sph(0.011, 10, 8), 0xffffff, { p: [0.014, 0.016, 0.045], basic: true }));
  });
  // glasses: bigger rounded-rectangle frames, a touch thicker
  const shape = new THREE.Shape(); const w = 0.078, hh = 0.06, r = 0.022;
  shape.moveTo(-w + r, -hh); shape.lineTo(w - r, -hh); shape.quadraticCurveTo(w, -hh, w, -hh + r); shape.lineTo(w, hh - r);
  shape.quadraticCurveTo(w, hh, w - r, hh); shape.lineTo(-w + r, hh); shape.quadraticCurveTo(-w, hh, -w, hh - r); shape.lineTo(-w, -hh + r); shape.quadraticCurveTo(-w, -hh, -w + r, -hh);
  const hole = new THREE.Path(); const iw = 0.06, ih = 0.043, ir = 0.014;
  hole.moveTo(-iw + ir, -ih); hole.lineTo(iw - ir, -ih); hole.quadraticCurveTo(iw, -ih, iw, -ih + ir); hole.lineTo(iw, ih - ir);
  hole.quadraticCurveTo(iw, ih, iw - ir, ih); hole.lineTo(-iw + ir, ih); hole.quadraticCurveTo(-iw, ih, -iw, ih - ir); hole.lineTo(-iw, -ih + ir); hole.quadraticCurveTo(-iw, -ih, -iw + ir, -ih);
  shape.holes.push(hole);
  const fg = new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 8 });
  [-1, 1].forEach((s) => head.add(mk(fg, C.ink, { p: [0.095 * s, 0.032, 0.252], r: [0, 0.12 * s, 0], rough: 0.4 })));
  head.add(mk(cap(0.008, 0.03), C.ink, { p: [0, 0.045, 0.275], r: [0, 0, Math.PI / 2] }));
  [-1, 1].forEach((s) => head.add(mk(new THREE.BoxGeometry(0.01, 0.014, 0.24), C.ink, { p: [0.178 * s, 0.04, 0.13], r: [0, -0.18 * s, 0] })));
  // brows + mouth
  const brows: THREE.Mesh[] = [];
  [-1, 1].forEach((s) => { const b = mk(cap(0.014, 0.06), C.hairS, { p: [0.092 * s, 0.125, 0.245], r: [0, 0, Math.PI / 2 + 0.06 * s] }); b.name = s < 0 ? "browL" : "browR"; brows.push(b); head.add(b); });
  const mouth = mk(new THREE.TorusGeometry(0.042, 0.007, 8, 24, Math.PI), C.mouth, { p: [0, -0.125, 0.24], r: [0.25, 0, Math.PI] });
  mouth.name = "mouth"; head.add(mouth);
  const mouthO = mk(sph(0.034, 16, 12), 0x3a1414, { p: [0, -0.128, 0.245], s: [1, 1.3, 0.45] });
  mouthO.name = "mouthO"; mouthO.visible = false; head.add(mouthO);
  // hair: one smooth cap + one big swept quiff + soft side fade
  // back + sides fade: sphere with the opening centred on the face (+Z is phi = PI/2)
  head.add(mk(new THREE.SphereGeometry(R * 1.04, 56, 30, Math.PI / 2 + Math.PI * 0.36, Math.PI * 2 - Math.PI * 0.72, 0, Math.PI * 0.6), C.hairS, { p: [0, 0.01, -0.012], s: [1, 1.02, 1], rough: 0.8 }));
  head.add(mk(new THREE.SphereGeometry(R * 1.05, 56, 30, 0, Math.PI * 2, 0, Math.PI * 0.42), C.hair, { p: [0, 0.035, -0.02], r: [-0.35, 0, 0], rough: 0.75 }));
  head.add(mk(sph(0.15), C.hair, { p: [0.03, 0.24, 0.12], r: [-0.5, 0, -0.35], s: [1.35, 0.55, 0.95], rough: 0.75 }));
  head.add(mk(sph(0.11), C.hairH, { p: [0.08, 0.275, 0.09], r: [-0.4, 0, -0.4], s: [1.2, 0.45, 0.9], rough: 0.7 }));

  const dispose = () => { geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); pTex.dispose(); };
  return { root: max, head, eyes, mouth, mouthO, brows, armL, armR, legL, legR, dispose };
}
