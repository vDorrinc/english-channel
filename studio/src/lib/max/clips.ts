/**
 * MAX animation clip library (reusable across episodes).
 *
 * Every clip is a THREE.AnimationClip whose tracks target joints by NAME
 * (see buildMax.ts). Values are absolute joint rotations in radians,
 * authored against the rest pose (shoulder splay ±0.13 rad on Z).
 *
 * Root motion is NOT baked into clips: scenes move MAX with a "mover" group
 * (see MaxActor.tsx) so the same walk cycle works on any path. The clip only
 * adds a small vertical bob on the MAX node itself.
 *
 * Add new clips here, give them a unique name, and list them in
 * public/assets/character/MAX/character-manifest.json.
 */
import * as THREE from "three";

const N = (node: string, prop: string, times: number[], values: number[]) =>
  new THREE.NumberKeyframeTrack(`${node}.${prop}`, times, values);
const B = (node: string, times: number[], values: boolean[]) =>
  new THREE.BooleanKeyframeTrack(`${node}.visible`, times, values);
/** sample a function into keyframes (smooth periodic motion without hand-keying) */
const S = (node: string, prop: string, dur: number, steps: number, f: (u: number) => number) => {
  const t: number[] = [], v: number[] = [];
  for (let i = 0; i <= steps; i++) { const u = i / steps; t.push(u * dur); v.push(f(u)); }
  return N(node, prop, t, v);
};
const TAU = Math.PI * 2;

/** 2.4 s loop: breathing, tiny weight shift. */
function idle() {
  const d = 2.4;
  return new THREE.AnimationClip("idle", d, [
    S("shoulderL", "rotation[z]", d, 24, (u) => -0.13 - 0.02 * Math.sin(u * TAU)),
    S("shoulderR", "rotation[z]", d, 24, (u) => 0.13 + 0.02 * Math.sin(u * TAU)),
    S("elbowL", "rotation[x]", d, 4, () => -0.12), S("elbowR", "rotation[x]", d, 4, () => -0.12),
    S("head", "rotation[x]", d, 24, (u) => 0.02 * Math.sin(u * TAU + 1)),
    S("MAX", "position[y]", d, 24, (u) => 0.006 * Math.sin(u * TAU)),
  ]);
}

/** 1.0 s loop = two steps. Stride ≈ 0.62 m per step → 1.24 m/s at 1.0 s cycle. */
export const WALK_CYCLE = 1.0, WALK_SPEED = 1.24;
function walk() {
  const d = WALK_CYCLE;
  return new THREE.AnimationClip("walk", d, [
    S("hipL", "rotation[x]", d, 32, (u) => 0.45 * Math.sin(u * TAU)),
    S("hipR", "rotation[x]", d, 32, (u) => -0.45 * Math.sin(u * TAU)),
    S("kneeL", "rotation[x]", d, 32, (u) => 0.55 * Math.max(0, -Math.sin(u * TAU)) + 0.08),
    S("kneeR", "rotation[x]", d, 32, (u) => 0.55 * Math.max(0, Math.sin(u * TAU)) + 0.08),
    S("shoulderL", "rotation[x]", d, 32, (u) => -0.38 * Math.sin(u * TAU)),
    S("shoulderR", "rotation[x]", d, 32, (u) => 0.38 * Math.sin(u * TAU)),
    S("shoulderL", "rotation[z]", d, 4, () => -0.1), S("shoulderR", "rotation[z]", d, 4, () => 0.1),
    S("elbowL", "rotation[x]", d, 32, (u) => -0.25 - 0.15 * Math.max(0, Math.sin(u * TAU))),
    S("elbowR", "rotation[x]", d, 32, (u) => -0.25 - 0.15 * Math.max(0, -Math.sin(u * TAU))),
    S("head", "rotation[x]", d, 32, (u) => 0.03 + 0.015 * Math.sin(u * TAU * 2)),
    S("MAX", "position[y]", d, 32, (u) => 0.025 * Math.abs(Math.sin(u * TAU))),
    S("MAX", "rotation[y]", d, 32, (u) => 0.04 * Math.sin(u * TAU)),
  ]);
}

/** 3.2 s, one-shot: glance left, right, back to centre (uneasy). */
function lookAround() {
  const d = 3.2;
  return new THREE.AnimationClip("lookAround", d, [
    N("head", "rotation[y]", [0, 0.5, 1.2, 1.7, 2.5, 3.2], [0, 0.65, 0.65, -0.6, -0.6, 0]),
    N("head", "rotation[x]", [0, 0.5, 1.7, 3.2], [0, -0.08, -0.05, 0]),
    N("shoulderL", "rotation[z]", [0, 3.2], [-0.13, -0.13]), N("shoulderR", "rotation[z]", [0, 3.2], [0.13, 0.13]),
    N("elbowL", "rotation[x]", [0, 3.2], [-0.12, -0.12]), N("elbowR", "rotation[x]", [0, 3.2], [-0.12, -0.12]),
  ]);
}

/** 1.6 s, one-shot ending in a held pose: arms hugging body (cold / worried). */
function shiver() {
  const d = 1.6, t = [0, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6];
  const jit = (a: number) => t.map((_, i) => (i === 0 ? 0 : a + (i % 2 ? 0.03 : -0.03)));
  return new THREE.AnimationClip("shiver", d, [
    N("shoulderL", "rotation[x]", t, jit(-0.9)), N("shoulderR", "rotation[x]", t, jit(-0.9)),
    N("shoulderL", "rotation[z]", [0, 0.4], [-0.13, 0.35]), N("shoulderR", "rotation[z]", [0, 0.4], [0.13, -0.35]),
    N("elbowL", "rotation[x]", [0, 0.4], [-0.12, -1.5]), N("elbowR", "rotation[x]", [0, 0.4], [-0.12, -1.5]),
    N("head", "rotation[x]", [0, 0.4], [0, 0.12]),
  ]);
}

/**
 * 1.4 s, one-shot ending in a held pose: surprised take.
 * 0.00–0.12 small anticipation dip, 0.12–0.35 snap back (arms up, head back),
 * then settle into a held "frozen in shock" pose. Includes facial tracks.
 */
function surprised() {
  const d = 1.4;
  const t = [0, 0.12, 0.35, 0.6, 1.4];
  return new THREE.AnimationClip("surprised", d, [
    N("MAX", "position[y]", t, [0, -0.04, 0.03, 0, 0]),
    N("MAX", "position[z]", t, [0, 0.02, -0.12, -0.1, -0.1]),
    N("MAX", "rotation[x]", t, [0, 0.06, -0.1, -0.05, -0.05]),
    N("shoulderL", "rotation[x]", t, [0, -0.2, -1.55, -1.4, -1.4]),
    N("shoulderR", "rotation[x]", t, [0, -0.2, -1.55, -1.4, -1.4]),
    N("shoulderL", "rotation[z]", t, [-0.13, -0.2, -0.55, -0.5, -0.5]),
    N("shoulderR", "rotation[z]", t, [0.13, 0.2, 0.55, 0.5, 0.5]),
    N("elbowL", "rotation[x]", t, [-0.12, -0.3, -1.25, -1.1, -1.1]),
    N("elbowR", "rotation[x]", t, [-0.12, -0.3, -1.25, -1.1, -1.1]),
    N("wristL", "rotation[x]", t, [0, 0, -0.6, -0.5, -0.5]), N("wristR", "rotation[x]", t, [0, 0, -0.6, -0.5, -0.5]),
    N("head", "rotation[x]", t, [0, 0.1, -0.18, -0.12, -0.12]),
    N("hipL", "rotation[x]", t, [0, -0.15, 0.1, 0.05, 0.05]), N("hipR", "rotation[x]", t, [0, -0.15, -0.25, -0.2, -0.2]),
    N("kneeL", "rotation[x]", t, [0, 0.3, 0.05, 0.05, 0.05]), N("kneeR", "rotation[x]", t, [0, 0.3, 0.2, 0.15, 0.15]),
    // face
    N("eyes", "scale[x]", [0, 0.12, 0.3], [1, 1, 1.18]), N("eyes", "scale[y]", [0, 0.12, 0.3], [1, 0.9, 1.25]),
    N("browL", "position[y]", [0, 0.3], [0.098, 0.125]), N("browR", "position[y]", [0, 0.3], [0.098, 0.125]),
    B("mouth", [0, 0.2], [true, false]), B("mouthO", [0, 0.2], [false, true]),
    N("mouthO", "scale[y]", [0, 0.2, 0.35, 1.4], [1.35, 1.0, 1.6, 1.45]),
  ]);
}

/** Face-only layer (loopable hold): worried / cold — inner brows up, flat small mouth, slightly narrowed eyes. */
function faceWorried() {
  const d = 1.0;
  return new THREE.AnimationClip("faceWorried", d, [
    S("browL", "rotation[z]", d, 2, () => Math.PI / 2 - 0.08 + 0.3), S("browR", "rotation[z]", d, 2, () => Math.PI / 2 + 0.08 - 0.3),
    S("browL", "position[y]", d, 2, () => 0.105), S("browR", "position[y]", d, 2, () => 0.105),
    S("mouth", "scale[x]", d, 2, () => 0.7), S("mouth", "scale[y]", d, 2, () => 0.45), S("mouth", "rotation[z]", d, 2, () => 0), S("mouth", "position[y]", d, 2, () => -0.11),
    S("eyes", "scale[y]", d, 2, () => 0.93),
  ]);
}

/** 3.3 s loop: natural blink, layer on top of any body clip. */
function blink() {
  const d = 3.3;
  return new THREE.AnimationClip("blink", d, [N("eyes", "scale[y]", [0, 3.1, 3.16, 3.22, 3.3], [1, 1, 0.1, 1, 1])]);
}

/** 0.6 s loop: talking mouth flap (pair with the VO envelope if needed). */
function talk() {
  const d = 0.6;
  return new THREE.AnimationClip("talk", d, [
    B("mouth", [0], [false]), B("mouthO", [0], [true]),
    S("mouthO", "scale[y]", d, 12, (u) => 0.5 + 0.8 * Math.abs(Math.sin(u * TAU * 1.5))),
  ]);
}

/** 1.2 s one-shot ending held: point forward with right arm. */
function point() {
  const d = 1.2, t = [0, 0.35, 1.2];
  return new THREE.AnimationClip("point", d, [
    N("shoulderR", "rotation[x]", t, [0, -1.5, -1.45]), N("shoulderR", "rotation[z]", t, [0.13, 0.05, 0.05]),
    N("elbowR", "rotation[x]", t, [-0.12, -0.05, -0.05]),
  ]);
}

/** 1.0 s loop: friendly wave with right arm. */
function wave() {
  const d = 1.0;
  return new THREE.AnimationClip("wave", d, [
    S("shoulderR", "rotation[x]", d, 4, () => -2.7), S("shoulderR", "rotation[z]", d, 4, () => -0.4),
    S("elbowR", "rotation[z]", d, 24, (u) => 0.4 * Math.sin(u * TAU)),
  ]);
}

export function buildClipLibrary(): Record<string, THREE.AnimationClip> {
  const list = [idle(), walk(), lookAround(), shiver(), surprised(), faceWorried(), blink(), talk(), point(), wave()];
  return Object.fromEntries(list.map((c) => [c.name, c]));
}
export type ClipName = "idle" | "walk" | "lookAround" | "shiver" | "surprised" | "faceWorried" | "blink" | "talk" | "point" | "wave";
