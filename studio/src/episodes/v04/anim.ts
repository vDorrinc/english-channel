/**
 * Procedural pose + face system for Video 04.
 *
 * Every frame writes EVERY joint explicitly (no state carried between frames),
 * so Remotion can render frames in any order. A character's performance is a
 * list of timed keys: [time, poseName, overrides?]. Poses blend with smoothstep.
 * Breathing, walk cycle, writing jitter, talking and blinking are layered on top.
 */
import * as THREE from "three";
import type { Rig } from "./people";
import { smoothstep, noise1 } from "../../lib/util/random";

type V3 = [number, number, number];
export type Pose = {
  hL: V3; hR: V3; kL: V3; kR: V3; sL: V3; sR: V3; eL: V3; eR: V3; wL: V3; wR: V3; h: V3;
  y: number; rx: number; ry: number;
};
const Z: V3 = [0, 0, 0];
export const REST: Pose = { hL: Z, hR: Z, kL: Z, kR: Z, sL: [0, 0, -0.13], sR: [0, 0, 0.13], eL: [-0.12, 0, 0], eR: [-0.12, 0, 0], wL: Z, wR: Z, h: Z, y: 0, rx: 0, ry: 0 };
const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o });
const SIT = { hL: [-1.5, 0, -0.05] as V3, hR: [-1.5, 0, 0.05] as V3, kL: [1.45, 0, 0] as V3, kR: [1.45, 0, 0] as V3, y: -0.21 };

export const POSES: Record<string, Pose> = {
  stand: REST,
  sit: P({ ...SIT, eL: [-0.5, 0, 0], eR: [-0.5, 0, 0], sL: [-0.25, 0, -0.1], sR: [-0.25, 0, 0.1] }),
  sitDesk: P({ ...SIT, sL: [-0.75, 0, 0.05], sR: [-0.75, 0, -0.05], eL: [-0.85, 0, 0], eR: [-0.85, 0, 0], h: [0.22, 0, 0] }),
  write: P({ ...SIT, sL: [-0.7, 0, 0.12], sR: [-0.85, 0, -0.02], eL: [-0.95, 0, 0], eR: [-0.95, 0, 0], h: [0.42, 0, 0] }),
  read: P({ ...SIT, sL: [-0.95, 0, 0.3], sR: [-0.95, 0, -0.3], eL: [-1.35, 0, 0], eR: [-1.35, 0, 0], wL: [0.3, 0, 0], wR: [0.3, 0, 0], h: [0.32, 0, 0] }),
  readStand: P({ sL: [-0.95, 0, 0.28], sR: [-0.95, 0, -0.28], eL: [-1.35, 0, 0], eR: [-1.35, 0, 0], wL: [0.3, 0, 0], wR: [0.3, 0, 0], h: [0.3, 0, 0] }),
  phone: P({ ...SIT, sL: [-0.6, 0, 0.05], eL: [-0.9, 0, 0], sR: [-0.3, 0, 0.62], eR: [-2.45, 0, 0], wR: [0, 0, -0.3], h: [0.05, 0.1, -0.1] }),
  headache: P({ sL: [-0.45, 0, -0.85], sR: [-0.45, 0, 0.85], eL: [-2.35, 0, 0], eR: [-2.35, 0, 0], h: [0.18, 0, 0] }),
  headacheSit: P({ ...SIT, sL: [-0.45, 0, -0.85], sR: [-0.45, 0, 0.85], eL: [-2.35, 0, 0], eR: [-2.35, 0, 0], h: [0.25, 0, 0] }),
  hug: P({ sL: [-1.3, 0, 0.45], sR: [-1.3, 0, -0.45], eL: [-0.9, 0, 0], eR: [-0.9, 0, 0], h: [0.1, 0, 0] }),
  armsCross: P({ sL: [-0.5, 0, 0.32], sR: [-0.5, 0, -0.32], eL: [-1.75, 0, 0], eR: [-1.75, 0, 0] }),
  point: P({ sR: [-1.5, 0, 0.05], eR: [-0.05, 0, 0] }),
  boardWrite: P({ sR: [-2.35, 0, 0.05], eR: [-0.45, 0, 0], sL: [-0.1, 0, -0.15], h: [-0.18, 0, 0] }),
  shrug: P({ sL: [-0.15, 0, -0.5], sR: [-0.15, 0, 0.5], eL: [-1.4, 0, 0], eR: [-1.4, 0, 0], wL: [0, 0, 0.4], wR: [0, 0, -0.4], h: [0, 0, 0.12] }),
  handsMouth: P({ sL: [-0.55, 0, 0.28], sR: [-0.55, 0, -0.28], eL: [-2.3, 0, 0], eR: [-2.3, 0, 0], h: [0.05, 0, 0] }),
  holdLetter: P({ sL: [-0.85, 0, 0.18], sR: [-0.85, 0, -0.18], eL: [-1.15, 0, 0], eR: [-1.15, 0, 0], h: [0.28, 0, 0] }),
  holdLetterSit: P({ ...SIT, sL: [-0.85, 0, 0.18], sR: [-0.85, 0, -0.18], eL: [-1.15, 0, 0], eR: [-1.15, 0, 0], h: [0.28, 0, 0] }),
  reach: P({ ...SIT, sR: [-1.15, 0, -0.05], eR: [-0.35, 0, 0], sL: [-0.5, 0, 0], eL: [-0.8, 0, 0], h: [0.3, 0, 0] }),
  reachStand: P({ sR: [-1.2, 0, 0], eR: [-0.3, 0, 0], h: [0.2, 0, 0] }),
  flinch: P({ sR: [-0.3, 0, 0.2], eR: [-2.0, 0, 0], sL: [-0.2, 0, -0.25], eL: [-0.4, 0, 0], h: [-0.1, -0.2, 0], ry: -0.15 }),
  sitFloor: P({ hL: [-1.5, 0, -0.12], hR: [-1.5, 0, 0.12], kL: [0.15, 0, 0], kR: [0.15, 0, 0], y: -0.62, sL: [0.45, 0, -0.35], sR: [0.45, 0, 0.35], eL: [-0.1, 0, 0], eR: [-0.1, 0, 0], h: [0.1, 0, 0] }),
  sitBedLegs: P({ hL: [-1.5, 0, -0.04], hR: [-1.5, 0, 0.04], kL: [0.05, 0, 0], kR: [0.05, 0, 0], sL: [0.25, 0, -0.3], sR: [0.25, 0, 0.3], eL: [-0.15, 0, 0], eR: [-0.15, 0, 0] }),
  lie: P({ rx: -Math.PI / 2, sL: [0, 0, -0.08], sR: [0, 0, 0.08] }),
  shock: P({ sL: [-0.5, 0, -0.45], sR: [-0.5, 0, 0.45], eL: [-1.4, 0, 0], eR: [-1.4, 0, 0], wL: [-0.5, 0, 0], wR: [-0.5, 0, 0], h: [-0.12, 0, 0] }),
  shockSit: P({ ...SIT, sL: [-0.5, 0, -0.45], sR: [-0.5, 0, 0.45], eL: [-1.4, 0, 0], eR: [-1.4, 0, 0], h: [-0.12, 0, 0] }),
  chessThink: P({ ...SIT, sL: [-0.75, 0, 0.05], eL: [-0.9, 0, 0], sR: [-0.55, 0, 0.1], eR: [-2.1, 0, 0], h: [0.3, 0, 0] }),
  lookDown: P({ h: [0.45, 0, 0], sL: [-0.25, 0, -0.1], sR: [-0.25, 0, 0.1], eL: [-0.6, 0, 0], eR: [-0.6, 0, 0] }),
  wave: P({ sR: [-2.7, 0, -0.35], eR: [0, 0, 0] }),
  hipsHands: P({ sL: [0.1, 0, -0.55], sR: [0.1, 0, 0.55], eL: [-1.5, 0, 0], eR: [-1.5, 0, 0], wL: [0, 0, 0.5], wR: [0, 0, -0.5] }),
};

export type Key = [number, keyof typeof POSES | Pose, Partial<Pose>?];
export type FaceKey = [number, FaceName];
export type FaceName = "neutral" | "smile" | "grin" | "worried" | "shock" | "focus" | "sad" | "smug" | "confused" | "awe" | "sleep";
export type Perf = {
  keys: Key[]; blend?: number;
  face?: FaceKey[]; talk?: [number, number][]; walk?: [number, number][];
  write?: [number, number][]; shake?: [number, number][];
  glow?: (t: number) => number;              // lens glow 0..1 (MAX only)
  glasses?: (t: number) => { x: number; y: number; z: number; rx: number; rz: number } | null;
  look?: (t: number) => [number, number];    // extra head yaw/pitch
  noBreath?: boolean; seed?: number;
};

const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
function blendPose(a: Pose, b: Pose, k: number): Pose {
  const o = {} as Pose;
  (Object.keys(REST) as (keyof Pose)[]).forEach((key) => {
    const va = a[key], vb = b[key];
    (o as Record<string, unknown>)[key] = Array.isArray(va) ? lerp3(va as V3, vb as V3, k) : (va as number) + ((vb as number) - (va as number)) * k;
  });
  return o;
}
const resolve = (k: Key): Pose => { const base = typeof k[1] === "string" ? POSES[k[1]] : k[1]; return k[2] ? { ...base, ...k[2] } : base; };

export function poseAt(keys: Key[], t: number, blend = 0.45): Pose {
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const cur = resolve(keys[i]);
  if (i === 0 || t - keys[i][0] >= blend) return cur;
  return blendPose(resolve(keys[i - 1]), cur, smoothstep((t - keys[i][0]) / blend));
}
const inRange = (r: [number, number][] | undefined, t: number) => !!r && r.some(([a, b]) => t >= a && t < b);
const rangeK = (r: [number, number][] | undefined, t: number, f = 0.25) => {
  if (!r) return 0; let k = 0;
  r.forEach(([a, b]) => { if (t >= a - f && t < b + f) k = Math.max(k, Math.min(smoothstep((t - a + f) / f), smoothstep((b + f - t) / f))); });
  return k;
};

type Face = { ex: number; ey: number; bz: number; by: number; mx: number; my: number; mrz: number; mo: number; moy: number };
const FACES: Record<FaceName, Face> = {
  neutral: { ex: 1, ey: 1, bz: 0, by: 0.125, mx: 0.8, my: 0.55, mrz: Math.PI, mo: 0, moy: 1 },
  smile: { ex: 1, ey: 0.95, bz: 0, by: 0.13, mx: 1.05, my: 1.0, mrz: Math.PI, mo: 0, moy: 1 },
  grin: { ex: 1, ey: 0.8, bz: -0.1, by: 0.135, mx: 1.3, my: 1.25, mrz: Math.PI, mo: 0, moy: 1 },
  smug: { ex: 1, ey: 0.78, bz: 0.12, by: 0.118, mx: 0.95, my: 0.6, mrz: Math.PI + 0.25, mo: 0, moy: 1 },
  worried: { ex: 1, ey: 0.95, bz: 0.32, by: 0.132, mx: 0.65, my: 0.4, mrz: 0, mo: 0, moy: 1 },
  sad: { ex: 1, ey: 0.85, bz: 0.38, by: 0.128, mx: 0.8, my: 0.7, mrz: 0, mo: 0, moy: 1 },
  focus: { ex: 1, ey: 0.82, bz: -0.25, by: 0.112, mx: 0.6, my: 0.4, mrz: Math.PI, mo: 0, moy: 1 },
  shock: { ex: 1.15, ey: 1.25, bz: 0.05, by: 0.155, mx: 1, my: 1, mrz: Math.PI, mo: 1, moy: 1.45 },
  awe: { ex: 1.1, ey: 1.15, bz: 0.15, by: 0.15, mx: 1, my: 1, mrz: Math.PI, mo: 1, moy: 0.9 },
  sleep: { ex: 1, ey: 0.06, bz: 0.05, by: 0.12, mx: 0.6, my: 0.4, mrz: Math.PI, mo: 0, moy: 1 },
  confused: { ex: 1, ey: 1, bz: 0.0, by: 0.125, mx: 0.6, my: 0.5, mrz: 0.35, mo: 0, moy: 1 },
};
function faceAt(keys: FaceKey[] | undefined, t: number): Face {
  if (!keys || !keys.length) return FACES.neutral;
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const cur = FACES[keys[i][1]];
  if (i === 0 || t - keys[i][0] >= 0.2) return cur;
  const a = FACES[keys[i - 1][1]], k = smoothstep((t - keys[i][0]) / 0.2);
  const o = {} as Face; (Object.keys(cur) as (keyof Face)[]).forEach((q) => (o[q] = a[q] + (cur[q] - a[q]) * k));
  o.mo = k > 0.5 ? cur.mo : a.mo; return o;
}

const s3 = (o: THREE.Object3D, v: V3) => o.rotation.set(v[0], v[1], v[2]);

/** Pose the rig for local shot time t. `ry` adds body yaw on top of the mover. */
export function animate(rig: Rig, perf: Perf, t: number) {
  const p = poseAt(perf.keys, t, perf.blend);
  const seed = perf.seed ?? 1, n1 = noise1(seed), n2 = noise1(seed + 7);
  // ---- body
  s3(rig.legL.hip, p.hL); s3(rig.legR.hip, p.hR); s3(rig.legL.knee, p.kL); s3(rig.legR.knee, p.kR);
  s3(rig.armL.sh, p.sL); s3(rig.armR.sh, p.sR); s3(rig.armL.el, p.eL); s3(rig.armR.el, p.eR); s3(rig.armL.wr, p.wL); s3(rig.armR.wr, p.wR);
  s3(rig.head, p.h);
  const scale = rig.root.scale.x;
  rig.root.position.set(0, p.y * scale, 0); rig.root.rotation.set(p.rx, p.ry, 0);
  // breathing
  if (!perf.noBreath) {
    const b = Math.sin(t * 2.6 + seed);
    rig.armL.sh.rotation.z -= 0.015 * b; rig.armR.sh.rotation.z += 0.015 * b;
    rig.head.rotation.x += 0.015 * Math.sin(t * 2.6 + seed + 1);
    rig.root.position.y += 0.004 * b;
  }
  // walk cycle
  const wk = rangeK(perf.walk, t, 0.2);
  if (wk > 0) {
    const u = t * Math.PI * 2, s = Math.sin(u);
    rig.legL.hip.rotation.x += 0.45 * s * wk; rig.legR.hip.rotation.x -= 0.45 * s * wk;
    rig.legL.knee.rotation.x += (0.55 * Math.max(0, -s) + 0.08) * wk; rig.legR.knee.rotation.x += (0.55 * Math.max(0, s) + 0.08) * wk;
    rig.armL.sh.rotation.x -= 0.35 * s * wk; rig.armR.sh.rotation.x += 0.35 * s * wk;
    rig.root.position.y += 0.025 * Math.abs(s) * wk; rig.root.rotation.y += 0.04 * s * wk;
  }
  // writing jitter (right hand)
  const wr = rangeK(perf.write, t, 0.15);
  if (wr > 0) {
    rig.armR.wr.rotation.z += (0.25 * Math.sin(t * 31) + 0.12 * n1(t * 9)) * wr;
    rig.armR.el.rotation.x += 0.12 * Math.sin(t * 13 + 1) * wr;
    rig.armR.sh.rotation.y += 0.15 * n2(t * 4) * wr;
  }
  // shaking (hands tremble, heat)
  if (inRange(perf.shake, t)) { rig.armR.el.rotation.x += 0.05 * Math.sin(t * 47); rig.armL.el.rotation.x += 0.05 * Math.sin(t * 43 + 2); }
  // look offsets
  if (perf.look) { const [yy, xx] = perf.look(t); rig.head.rotation.y += yy; rig.head.rotation.x += xx; }
  // ---- face
  const f = faceAt(perf.face, t);
  const blinkPhase = (t + seed * 1.3) % 3.4, blink = blinkPhase > 3.25 ? 0.12 : 1;
  rig.eyes.scale.set(f.ex, f.ey * blink, 1);
  const [bl, br] = rig.brows;
  bl.rotation.z = Math.PI / 2 - 0.06 + f.bz; br.rotation.z = Math.PI / 2 + 0.06 - f.bz;
  bl.position.y = f.by; br.position.y = f.by;
  const talking = rangeK(perf.talk, t, 0.05) > 0.5;
  rig.mouth.visible = !(f.mo > 0.5 || talking); rig.mouthO.visible = !rig.mouth.visible;
  rig.mouth.scale.set(f.mx, f.my, 1); rig.mouth.rotation.set(0.25, 0, f.mrz);
  rig.mouthO.scale.set(1, talking ? 0.45 + 0.75 * Math.abs(Math.sin(t * 15.5)) * (0.6 + 0.4 * Math.abs(n1(t * 3))) : f.moy, 0.45);
  // ---- lens glow
  if (rig.lens) {
    const g = perf.glow ? perf.glow(t) : 0;
    rig.lens.forEach((m, i) => { const mm = m.material as THREE.MeshBasicMaterial; mm.opacity = g * (0.85 + 0.15 * Math.sin(t * 7 + i)); mm.map!.offset.set(0, (t * 0.35) % 1); m.visible = g > 0.01; });
  }
  // ---- glasses (falling off in the hug)
  if (rig.glasses) {
    const gp = perf.glasses ? perf.glasses(t) : null;
    if (gp) { rig.glasses.position.set(gp.x, gp.y, gp.z); rig.glasses.rotation.set(gp.rx, 0, gp.rz); }
    else { rig.glasses.position.set(0, 0, 0); rig.glasses.rotation.set(0, 0, 0); }
  }
}
