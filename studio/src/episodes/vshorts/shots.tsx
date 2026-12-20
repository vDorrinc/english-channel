/**
 * Shot lists for the vertical Shorts, batch 1 (script: Shorts_Vertical_Batch1_Scripts.md).
 * Every cut and every action is anchored to a WORD of the script (line, word index), read from
 * public/episodes/vshorts/sN.json. New voice-over → new JSON → the whole film retimes itself.
 */
import React from "react";
import * as THREE from "three";
import { Cam, handheld } from "../../lib/camera/rig";
import { lerp, clamp01 } from "../../lib/util/random";
import type { Pose } from "../v04/anim";
import { buildAnimalRain, animalRainAt, buildSparkles, sparkleAt } from "../v08/props";
import {
  AM, DAY, SOFT, PI, D, ease, push, close, st, noEnv, HOLD2, LUNGE, PHONE, LOOKPHONE, max, old, mom, babyMax, tag, billRain, burst, pile, oneBill,
  sandwich, keepBox, bus, tv, maxPhone, momPhone, horse, HUGE, Minute, Voicemail, HookText, hook, buildMoney, type At, type V3, type VMake, type VProp,
} from "./kit";

const sparks = (b: [number, number, number, number, number, number], at = 0, n = 16): VProp => ({ id: "spark", build: () => buildSparkles(n, b), update: (o, t) => sparkleAt(o, t - at) });

// =================================================================== S1 · THE SANDWICH
const M1: At = { x: 1.55, z: 0.0, yaw: 0.75 }, O1: At = { x: 2.4, z: -0.05, yaw: -0.85 }, OF: At = { ...O1, yaw: -0.1 };
const S1: VMake[] = [
  // the slap: arm already swinging at 0, contact at 0.22
  { line: 0, make: () => ({ set: "kitchen", light: AM, focus: [1.9, 1.1, 0], cam: handheld(D([1.95, 1.5, 2.85], [1.95, 1.48, 2.7], [1.97, 1.4, 0], 52), 0.012, 3), update: noEnv,
    actors: [
      max(M1, { blend: 0.15, keys: [[0, "stand", HOLD2], [0.24, "stand", { sL: [-0.9, 0, 0], eL: [-1.3, 0, 0], sR: [-0.7, 0, 0.1], eR: [-1.2, 0, 0], h: [-0.08, 0, 0] }], [2.4, "stand", { h: [0.1, 0.2, 0] }]], face: [[0, "grin"], [0.22, "shock"]] }),
      old(O1, { blend: 0.2, keys: [[0, "stand", { sR: [-2.3, 0, 0.5], eR: [-0.5, 0, 0], sL: [0.3, 0, -0.3] }], [0.06, "stand", { sR: [-1.65, 0, -0.4], eR: [-0.12, 0, 0], sL: [0.3, 0, -0.3] }], [1.9, "stand", { sR: [-0.4, 0, 0.1], eR: [-0.6, 0, 0] }]], face: [[0, "focus"]] })],
    props: [sandwich((t) => { const u = Math.max(0, t - 0.22), v = Math.min(u, 1.05); return u === 0 ? { p: [1.88, 1.16, 0.38], r: [0.25, 0.6, 0.1] } : { p: [1.88 - 0.35 * v, Math.max(0.06, 1.16 + 1.7 * v - 2.65 * v * v), 0.38 + 0.6 * v], r: [0.25 + 6 * v, 0.6, 0.1 + 6 * v] }; })],
    ov: hook("WHY DID HE", "SLAP IT?") }) },
  { line: 1, make: (r) => ({ set: "kitchen", light: AM, focus: [2.4, 1.3, 0], shadow: 3, cam: close({ ...O1, yaw: 0 }, { side: -0.12, dist: 2.0, fov: 44 }), update: noEnv,
    actors: [old(OF, { keys: [[0, "stand"], [r(1, 4) - 0.1, "stand", { sR: [-0.5, 0, 0.35], eR: [-2.3, 0, 0] }], [r(1, 6) - 0.1, "stand", { sL: [-0.8, 0, 0.2], eL: [-1.4, 0, 0], h: [0.28, 0, 0] }]], face: [[0, "smug"], [r(1, 6), "worried"]] })],
    ov: (t) => <HUGE t={t} at={r(1, 7)} text="10 SECONDS" /> }) },
  { line: 2, make: () => ({ set: "kitchen", light: AM, focus: [1.7, 0.8, 0.5], cam: push([1.85, 1.9, 2.85], [1.9, 0.98, 0.3], 58, 0.06), update: noEnv,
    actors: [max({ ...M1, yaw: 0.35 }, { keys: st({ sR: [-0.85, 0, 0.05], eR: [-0.1, 0, 0], h: [0.4, 0, 0] }), face: [[0, "worried"]], talk: [[0.3, 1.6]] }), old(O1, { keys: st(), face: [[0, "focus"]] })],
    props: [sandwich(() => ({ p: [1.85, 0.06, 0.85], r: [0.1, 0.7, 0] }), 0.85)], ov: (t) => <HUGE t={t} at={0.45} text="POISON?" /> }) },
  { line: 2, word: 5, make: (r) => ({ set: "kitchen", light: AM, focus: [2.4, 1.3, 0], shadow: 3, cam: close(OF, { side: 0.1, dist: 2.0, hy: 1.46, fov: 46 }), update: noEnv,
    actors: [old(OF, { keys: st(), face: [[0, "focus"], [r(2, 9), "worried"]], talk: [[r(2, 9), r(2, 9) + 0.5], [r(2, 10), r(2, 15) + 0.3]], look: (t) => [0.3 * Math.sin(t * 9) * (1 - ease(t, 0.9, 1.3)), 0] })],
    ov: (t) => <HUGE t={t} at={r(2, 12)} text="4 MINUTES" /> }) },
  { line: 3, make: () => ({ set: "street", light: DAY, focus: [0, 1, 4], shadow: 8, cam: D([0.4, 1.6, -1.5], [0.4, 1.55, -0.9], [0.2, 1.45, 4.6], 52), props: [bus((t) => 5.5 - 5.6 * ease(t, -0.6, 1.5))] }) },
  { line: 3, word: 5, make: (r) => ({ set: "kitchen", light: SOFT, focus: [2.4, 1.3, 0], shadow: 3, cam: close({ ...O1, yaw: 0.15 }, { side: -0.35, dist: 1.8 }), update: noEnv,
    actors: [old({ ...O1, yaw: 0.15 }, { keys: st({ h: [0.1, 0.15, 0] }), face: [[0, "sad"]], talk: [[0.2, r(3, 10)]] })] }) },
  { line: 3, word: 10, make: () => ({ set: "street", light: DAY, focus: [1, 1.5, 4], shadow: 5, cam: D([0.6, 1.75, 0.9], [0.75, 1.8, 1.5], [0.85, 1.7, 4.6], 40), props: [bus(() => -0.1)], update: (h, t) => h.snow(t), ov: (t) => <HUGE t={t} at={0.25} text="WHO?" /> }) },
  { line: 4, make: () => ({ set: "street", light: DAY, focus: [0, 1, 1], shadow: 8, cam: Cam.static([0.75, 1.05, 4.1], [0, 1.15, 0], 50),
    actors: [max((t) => ({ x: 0, z: -1.5 + 3.3 * t, yaw: 0.05 }), { keys: st({ eL: [-1.3, 0, 0], eR: [-1.3, 0, 0], rx: 0.12 }), walk: [[-1, 99]], face: [[0, "shock"]] }, { rate: 2.1 })] }) },
  { line: 5, make: () => ({ set: "street", light: DAY, focus: [0, 1.3, 2.4], shadow: 4, cam: close({ x: 0.1, z: 2.2, yaw: 0 }, { dist: 1.9, side: 0.1, fov: 46 }),
    actors: [max({ x: 0.1, z: 2.2, yaw: 0.3 }, { keys: [[0, "stand"], [0.25, "stand", { ry: -1.3, h: [0, -0.5, 0] }]], blend: 0.35, face: [[0, "shock"], [0.7, "confused"]] })] }) },
  // he sits on the floor and eats, already going see-through
  { line: 5, word: 4, make: (r) => ({ set: "kitchen", light: AM, focus: [2.1, 0.7, 0.2], cam: push([2.0, 1.15, 2.8], [2.05, 0.9, 0.1], 46, 0.16), update: noEnv,
    actors: [old({ x: 2.05, z: 0.0, yaw: 0 }, { keys: [[0, "sitFloor", { sL: [-0.75, 0, 0.35], sR: [-0.75, 0, -0.35], eL: [-1.75, 0, 0], eR: [-1.75, 0, 0], h: [0.12, 0, 0] }]], face: [[0, "smile"], [r(5, 8), "sad"], [r(5, 10), "smile"]], talk: [[0.2, r(5, 8)], [r(5, 13) + 0.5, 99]] }, { fade: (t) => 1 - 0.55 * ease(t, r(5, 8), r(5, 13) + 1) })],
    props: [sandwich((t) => ({ p: [2.05, 0.655 + 0.02 * Math.sin(t * 7), 0.46], r: [0.15, 0.1, 0] }), 0.72)],
    ov: (t) => <HUGE t={t} at={r(5, 8)} text="60 YEARS" /> }) },
];

// =================================================================== S2 · THE DOLLAR
const B2: At = { x: 0.3, z: -0.5, yaw: 0 };
const DANCE_A: Partial<Pose> = { sL: [-2.7, 0, -0.3], eL: [-0.4, 0, 0], sR: [-0.6, 0, 0.4], eR: [-1.6, 0, 0] }, DANCE_B: Partial<Pose> = { sR: [-2.7, 0, 0.3], eR: [-0.4, 0, 0], sL: [-0.6, 0, -0.4], eL: [-1.6, 0, 0] };
const S2: VMake[] = [
  { line: 0, make: () => ({ set: "bedroom", light: AM, focus: [0.3, 1, -0.4], cam: handheld(D([0.3, 1.6, 2.8], [0.3, 1.58, 2.55], [0.3, 1.38, -0.3], 43), 0.015, 3),
    actors: [max(B2, { keys: [[0, "shock"]], face: [[0, "shock"]], shake: [[0, 9]] })], props: [pile([0.3, 0, -0.35], (t) => 0.75 + 0.45 * ease(t, 0, 1.6)), billRain(130, [0.3, 1.9, -0.2], [2.8, 2.8, 2.2], 0.75)],
    ov: () => <HookText a="IT DOUBLES" b="EVERY MINUTE" /> }) },
  { line: 0, word: 7, make: (r) => ({ set: "bedroom", light: AM, focus: [0.3, 1.2, -0.4], shadow: 3, cam: close(B2, { dist: 2.0, hy: 1.42, fov: 48 }),
    actors: [max(B2, { keys: st({ ...HOLD2, sL: [-1.2, 0, 0.12], sR: [-1.2, 0, -0.12], h: [0.18, 0, 0] }), face: [[0, "smile"], [r(0, 8), "awe"], [r(0, 13), "worried"]] })],
    props: [0, 1, 2, 3].map((i) => { const a = i === 1 ? 0.35 : 1.25, tx = [-0.1, 0.12, -0.32, 0.34][i]; return oneBill("b" + i, (t): V3 | null => { const k = i === 0 ? 1 : ease(t, a, a + 0.25); return k <= 0 ? null : [0.3 + (i === 0 ? tx * ease(t, 0.35, 0.6) : lerp(0, tx, k)), 1.27 + 0.12 * Math.abs(tx), 0.05]; }, [1.15, 0, -0.5 * tx], 1.05); }),
    ov: (t) => <HUGE t={t} at={0.35} text={t < 1.25 ? "$2" : "$4"} size={170} /> }) },
  { line: 1, make: () => ({ set: "bedroom", light: AM, focus: [0.3, 1, -0.4], cam: D([0.1, 1.45, 2.75], [0.5, 1.45, 2.65], [0.3, 1.2, -0.4], 48),
    actors: [max((t) => ({ ...B2, yaw: 0.5 * Math.sin(t * 5), y: 0.1 * Math.abs(Math.sin(t * 8)) }), { keys: Array.from({ length: 16 }, (_, i) => [i * 0.4, "stand", i % 2 ? DANCE_A : DANCE_B] as any), blend: 0.35, face: [[0, "grin"]] })],
    props: [pile([0.3, 0, 0.1], () => 0.16, 420, 0.7), billRain(60, [0.3, 1.9, -0.3], [2.6, 2.8, 2], 0.45)], ov: (t) => <Minute t={t} m="MINUTE 10" v="$1,024" /> }) },
  { line: 2, make: (r) => ({ set: "bedroom", light: AM, focus: [0.3, 1, -0.4], cam: D([0.3, 1.6, 2.85], [0.3, 1.6, 2.6], [0.3, 1.3, -0.3], 46),
    actors: [max(B2, { keys: [[0, "stand"], [0.4, "shock"], [r(2, 4), "shrug"]], face: [[0, "grin"], [r(2, 4), "confused"]] })],
    props: [pile([0.3, 0, -0.3], (t) => 0.3 + 0.75 * ease(t, 0, 2.2)), billRain(110, [0.3, 1.9, -0.3], [2.8, 2.8, 2.2], 0.6)], ov: (t) => <Minute t={t} m="MINUTE 20" v="$1,048,576" /> }) },
  { line: 2, word: 6, make: (r) => ({ set: "bedroom", light: AM, focus: [0.3, 0.8, -0.2], cam: (t, u, c) => { const p = D([1.1, 0.95, 2.7], [1.0, 0.9, 2.5], [0.3, 1.1, -0.4], 52)(t, u, c), k = 0.02 * ease(t, r(2, 13), r(2, 13) + 0.2); p.pos.y += k * Math.sin(t * 60); p.pos.x += k * Math.sin(t * 47); return p; },
    actors: [max((t) => ({ ...B2, y: -0.12 * ease(t, r(2, 15) - 0.1, r(2, 15) + 0.15) }), { keys: [[0, "stand", { h: [0.3, 0, 0] }], [r(2, 13), "shock"]], face: [[0, "worried"], [r(2, 13), "shock"]] })],
    props: [pile([0.3, 0, -0.25], (t) => 1.0 - 0.12 * ease(t, r(2, 15) - 0.1, r(2, 15) + 0.15))], ov: (t) => (t < r(2, 13) ? <HUGE t={t} at={0.5} text={"2,300\nPOUNDS"} /> : <HUGE t={t} at={r(2, 15)} text="CREAK." />) }) },
  { line: 3, make: () => ({ set: "kitchen", light: AM, focus: [-2.6, 1, -0.2], cam: handheld(D([-0.1, 1.65, 0.9], [-0.4, 1.6, 0.7], [-2.9, 1.2, -0.45], 50), 0.015, 5), update: noEnv,
    actors: [max((t) => ({ x: -2.72 + 0.04 * Math.sin(t * 22), z: -0.3, yaw: -PI / 2 + 0.55 }), { keys: st(LUNGE), face: [[0, "worried"], [1.2, "shock"]], look: () => [0.9, 0] })],
    props: [pile([-2.5, 0, -0.2], (t) => 0.6 + 0.35 * ease(t, 0, 3)), billRain(70, [-2.2, 1.7, -0.2], [2.2, 2.6, 2], 0.6)], ov: (t) => <HUGE t={t} at={1.5} text="STUCK." /> }) },
  { line: 4, make: () => ({ set: "street", light: DAY, focus: [0, 1.5, -2], shadow: 8, cam: D([0.2, 1.9, 5.4], [0.2, 1.8, 4.6], [0, 1.75, -3], 54), update: (h, t) => h.snow(t),
    props: [burst("bl", 700, [-1.9, 1.6, -2.9], 0.3, 3), burst("br", 700, [1.9, 1.6, -2.9], 0.5, 9), burst("bd", 700, [0, 1.3, -2.9], 0.2, 21, 0.8), pile([0, 0, -1.2], (t) => 0.1 + 0.6 * ease(t, 1, 5), 1800, 1.5, 7)], ov: (t) => <Minute t={t} m="MINUTE 29" v="$536,870,912" /> }) },
  { line: 5, make: (r) => ({ set: "bedroom", light: SOFT, focus: [0.3, 1, -0.3], cam: D([0.3, 1.75, 2.75], [0.3, 1.6, 2.1], [0.3, 1.2, -0.4], 46),
    actors: [max((t) => ({ x: 0.3, z: -0.4, yaw: 0.1, y: -0.36 - 0.1 * ease(t, r(5, 5), r(5, 5) + 1.5) + 0.02 * Math.sin(t * 5) }), { keys: [[0, "stand", { sR: [-2.95, 0, 0.35], eR: [0, 0, 0] }]], face: [[0, "shock"]] })],
    props: [{ id: "deep", build: () => { const g = new THREE.Group(), a = buildMoney(3200, 0, 5); a.scale.set(1.5, 1.28, 1.3); g.add(a); return g; }, update: (o) => { o.position.set(0.3, 0, -0.35); } }, billRain(90, [0.3, 2, -0.2], [2.8, 2.4, 2.2], 0.6)],
    ov: (t) => (t < r(5, 5) ? <HUGE t={t} at={0.3} text="HELP?" /> : <Minute t={t} at={r(5, 5)} m="MINUTE 30" v="$1,073,741,824" />) }) },
];

// =================================================================== S3 · THE BOX
const MO3: At = { x: 2.3, z: 0.0, yaw: -0.35 }, MC: At = { x: 1.85, z: 0.2, yaw: 0.15 };
const LIV = (h: Record<string, any>, t: number) => { h.box1.visible = false; h.snow?.(t); };
const PRICES = ["$12", "$9,400", "$88,000", "$400,000", "$2,000,000", "$71,000,000"];
const S3: VMake[] = [
  { line: 0, make: () => ({ set: "kitchen", light: AM, focus: [1.9, 1.1, 0], cam: handheld(D([1.92, 1.5, 2.85], [1.95, 1.48, 2.7], [1.95, 1.4, 0], 52), 0.012, 3), update: noEnv,
    actors: [mom((t) => ({ ...MO3, x: 2.3 + 0.1 * ease(t, 0.25, 0.5) }), { keys: st(HOLD2), face: [[0, "neutral"], [0.28, "shock"], [1.8, "confused"]] }),
      max((t) => ({ x: lerp(0.75, 1.52, ease(t, -0.15, 0.32)), z: -0.15, yaw: 0.95, y: 0.16 * Math.sin(PI * clamp01(t / 0.32)) }), { keys: st({ ...LUNGE, rx: 0.1 }), face: [[0, "shock"], [2.2, "worried"]] })],
    props: [keepBox((t) => { const u = Math.max(0, t - 0.3); return { p: [2.17 + 0.1 * ease(t, 0.25, 0.5), 1.02 + 0.03 * Math.sin(u * 30) * Math.exp(-3 * u), 0.48], ry: -0.3 + 0.25 * ease(t, 0.25, 0.45) }; })],
    ov: hook("MOM, DON'T", "THROW THAT!") }) },
  { line: 1, make: (r) => ({ set: "kitchen", light: AM, focus: [1.2, 1.2, 0], cam: D([1.2, 1.6, 2.85], [1.1, 1.6, 2.78], [1.0, 1.4, -0.9], 60), update: noEnv,
    actors: [max({ x: 0.95, z: 0.55, yaw: 0.25 }, { keys: [[0, "stand"], [0.5, "shock"]], face: [[0, "awe"]], look: (t) => [0.5 * Math.sin(t * 1.7), -0.05] })],
    props: [tag("a", "$2", [1.95, 1.35, -2.3], r(1, 3), 0.34), tag("b", "$0", [-0.1, 2.0, -2.3], r(1, 5), 0.34), tag("d", "$3", [1.9, 2.15, -2.3], r(1, 7), 0.34)],
    ov: (t) => <HUGE t={t} at={r(1, 10)} text={"20 YEARS\nFROM NOW"} size={112} /> }) },
  { line: 2, make: (r) => ({ set: "livingroom", light: AM, focus: [0.2, 0.8, -1.5], cam: push([0.35, 1.35, 1.9], [0.35, 0.95, -1.6], 46), update: LIV, props: [tv([0.35, 0, -1.6]), tag("z", "$0", [0.35, 1.5, -1.4], r(2, 2), 0.34)] }) },
  { line: 2, word: 3, make: (r) => ({ set: "livingroom", light: AM, focus: [-0.6, 0.8, -1.8], cam: push([-0.5, 1.6, 2.4], [-0.6, 0.9, -2.2], 52), update: LIV,
    actors: [max({ x: -0.6, z: -1.95, yaw: 0.1 }, { keys: [[0, "sit"]], face: [[0, "awe"], [r(2, 5), "confused"]], look: (t) => [0, 0.25 * ease(t, r(2, 5), r(2, 5) + 0.3)] })],
    props: [tag("s", "$4", [-0.6, 2.05, -1.9], r(2, 5), 0.4)] }) },
  { line: 2, word: 7, make: (r) => ({ set: "kitchen", light: AM, focus: [1.95, 1, 0.4], shadow: 3, cam: push([1.95, 1.55, 2.75], [1.95, 1.15, 0.4], 46, 0.16), update: noEnv,
    actors: [mom({ x: 1.95, z: 0, yaw: 0 }, { keys: st(HOLD2), face: [[0, "confused"]] })], props: [keepBox(() => ({ p: [1.95, 1.0, 0.5] })), tag("k", "$400,000", [1.95, 1.1, 0.8], r(2, 10), 0.135, true), sparks([1.35, 2.55, 0.4, 1.15, 0.2, 0.5], r(2, 10), 12)] }) },
  { line: 3, make: () => ({ set: "kitchen", light: AM, focus: [1.9, 0.7, 0.2], cam: push([1.95, 1.5, 2.85], [1.95, 1.1, 0], 52), update: noEnv,
    actors: [max({ x: 1.7, z: 0.35, yaw: 0.1 }, { keys: [[0, "sitFloor", { sL: [-1.2, 0, 0.35], sR: [-1.2, 0, -0.35], eL: [-0.9, 0, 0], eR: [-0.9, 0, 0], h: [0.05, 0, 0.18] }]], face: [[0, "smile"]] }),
      mom((t) => ({ x: 2.4 + 0.75 * ease(t, 2.6, 4.6), z: -0.65, yaw: lerp(-0.3, 1.4, ease(t, 2.2, 2.8)) }), { keys: [[0, "hipsHands"], [2.3, "stand"]], face: [[0, "smile"], [1.6, "grin"]], talk: [[1.6, 2.3]], walk: [[2.6, 9]], look: (t) => [0.2 * Math.sin(t * 7) * (1 - ease(t, 1.6, 2.2)), 0] })],
    props: [keepBox(() => ({ p: [1.73, 0.5, 0.85], ry: 0.1 }), 0.9)] }) },
  { line: 4, make: (r) => ({ set: "kitchen", light: AM, focus: [1.75, 1, 0.3], shadow: 3, cam: push([1.95, 1.45, 2.6], [1.9, 1.3, 0.2], 46), update: noEnv,
    actors: [max(MC, { keys: st(LOOKPHONE), face: [[0, "confused"]] }, { build: maxPhone })], props: [tag("q", (t) => PRICES[Math.floor(t * 12) % 6], [1.95, 0.84, 0.85], r(4, 4), 0.1, true)] }) },
  { line: 4, word: 6, make: (r) => ({ set: "kitchen", light: SOFT, focus: [1.85, 1.2, 0.2], shadow: 3, cam: close(MC, { dist: 1.95, side: 0.15, hy: 1.5, fov: 46 }), update: noEnv,
    actors: [max(MC, { keys: st({ h: [0.22, 0, 0] }), face: [[0, "awe"], [r(4, 10), "sad"]] })], ov: (t) => <Voicemail t={t} done={r(4, 15)} /> }) },
  { line: 5, make: () => ({ set: "kitchen", light: SOFT, focus: [1.75, 1, 0.3], cam: push([1.95, 1.45, 2.85], [1.95, 1.25, 0], 48), update: noEnv,
    actors: [max({ x: 1.75, z: 0.1, yaw: 0.4 }, { keys: [[0, "stand", { ...HOLD2, h: [0.3, 0, 0] }], [1.0, "stand"], [1.6, "stand", PHONE]], face: [[0, "sad"], [1.6, "smile"]] }, { build: maxPhone })],
    props: [keepBox((t) => ({ p: [2.3, lerp(1.0, 0.16, ease(t, 0.1, 0.9)), 0.55], ry: 0.3 }))] }) },
  { line: 5, word: 7, off: 0.35, make: () => ({ set: "livingroom", light: AM, focus: [0, 1.2, -0.6], shadow: 3, cam: close({ x: -0.2, z: -0.8, yaw: 0.1 }, { dist: 1.9, fov: 46 }), update: LIV,
    actors: [mom({ x: -0.2, z: -0.8, yaw: 0.1 }, { keys: st(PHONE), face: [[0, "awe"], [0.5, "smile"]] }, { build: momPhone })] }) },
];

// =================================================================== S4 · THE HORSE
const MO4: At = { x: 1.6, z: 0.1, yaw: 0.15 }, MX4: At = { x: 1.1, z: 0.56, yaw: 1.5 }, MF: At = { x: 1.9, z: 0.1, yaw: 0 };
const HAND: Partial<Pose> = { sR: [-1.95, 0, -0.1], eR: [-0.05, 0, 0], sL: [-0.3, 0, -0.1] };
const S4: VMake[] = [
  { line: 0, make: () => ({ set: "kitchen", light: AM, focus: [1.7, 1.1, 0], cam: handheld(D([1.58, 1.55, 2.85], [1.58, 1.52, 2.7], [1.58, 1.42, -0.1], 54), 0.01, 3), update: noEnv,
    actors: [mom(MO4, { keys: st(), face: [[0, "shock"]], talk: [[0, 0.22]] }), max((t) => ({ ...MX4, x: lerp(0.6, MX4.x, ease(t, -0.1, 0.22)) }), { keys: st(HAND), face: [[0, "shock"], [1.4, "worried"]], look: () => [-0.45, 0] })],
    props: [horse({ x: 2.3, z: -1.15, yaw: -0.4 }, { towel: true, chew: true })], ov: hook("\"I COULD EAT", "A HORSE.\"") }) },
  { line: 1, make: () => ({ set: "kitchen", light: AM, focus: [1.7, 1.3, 0], shadow: 3, cam: close(MF, { dist: 2.0, fov: 46, hy: 1.45 }), update: noEnv,
    actors: [max(MF, { keys: [[0, "stand"], [0.5, "stand", { sR: [-0.5, 0, 0.3], eR: [-2.0, 0, 0] }]], face: [[0, "focus"]] })], ov: (t) => <HUGE t={t} at={0.9} text={"SHE SAYS IT,\nIT HAPPENS"} size={104} /> }) },
  { line: 1, word: 7, make: (r) => ({ set: "kitchen", light: AM, focus: [1.9, 1.1, -0.2], cam: push([1.92, 1.55, 2.85], [1.92, 1.42, -0.2], 56, 0.05), update: noEnv,
    actors: [mom({ ...MO4, x: 1.5 }, { keys: [[0, "stand", { sL: [-2.9, 0, -0.3], sR: [-2.9, 0, 0.3], eL: [-0.3, 0, 0], eR: [-0.3, 0, 0], h: [-0.15, 0, 0] }], [r(1, 14), "shock"]], face: [[0, "smile"], [r(1, 14) + 0.05, "shock"]], talk: [[0.2, r(1, 14)]] })],
    props: [horse({ x: 2.45, z: -0.9, yaw: -0.35 }, { chew: true }, r(1, 14))], ov: (t) => <HUGE t={t} at={r(1, 14)} text="POP." size={170} /> }) },
  { line: 2, make: () => ({ set: "kitchen", light: AM, focus: [0.9, 1.2, -1.8], cam: push([1.35, 1.6, 1.0], [0.98, 1.4, -2.6], 54), update: noEnv,
    actors: [max({ x: 0.55, z: -1.75, yaw: PI - 0.15 }, { keys: [[0, "stand"], [0.2, "stand", LUNGE]], face: [[0, "smile"]] }), mom({ x: 1.45, z: -1.35, yaw: -0.15 }, { keys: st(), face: [[0, "smile"]], talk: [[1.5, 4]] })] }) },
  { line: 2, word: 7, make: () => ({ set: "street", light: DAY, focus: [0, 1, 0], shadow: 8, cam: D([0.3, 1.5, 4.0], [0.2, 1.6, 3.5], [0, 2.0, -2.5], 56),
    props: [{ id: "rain", build: () => { const g = buildAnimalRain(60, [-3.2, 3.2, 0.1, 5.2, -2.2, 0.9], 7); g.children.forEach((c) => c.scale.setScalar(1.7)); return g; }, update: (o, t) => animalRainAt(o, t * 2.2 + 3) }], ov: (t) => <HUGE t={t} at={0.5} text={"CATS AND\nDOGS."} /> }) },
  { line: 2, word: 11, make: () => ({ set: "kitchen", light: AM, focus: [0.9, 1.2, -1.8], shadow: 4, cam: close({ x: 0.9, z: -1.7, yaw: 0 }, { dist: 1.95, fov: 46 }), update: noEnv,
    actors: [max({ x: 0.9, z: -1.9, yaw: 0 }, { keys: st({ sL: [0.5, 0, -0.7], sR: [0.5, 0, 0.7] }), face: [[0, "shock"], [0.7, "worried"]] })], ov: (t) => <HUGE t={t} at={0.15} out={1.4} text="SLAM." size={160} /> }) },
  { line: 3, make: (r) => ({ set: "kitchen", light: AM, focus: [1.9, 1.3, 0.1], shadow: 3, cam: close(MF, { dist: 1.8, fov: 44 }), update: noEnv,
    actors: [max(MF, { keys: st({ sL: [-0.75, 0, 0.32], sR: [-0.75, 0, -0.32], eL: [-1.95, 0, 0], eR: [-1.95, 0, 0] }), face: [[0, "worried"]], talk: [[0.05, 0.4], [r(3, 1), r(3, 1) + 0.4], [r(3, 2), r(3, 4) + 0.3]] })] }) },
  { line: 4, make: (r) => ({ set: "kitchen", light: SOFT, focus: [1.9, 1.3, 0], shadow: 3, cam: close({ ...MO4, yaw: 0 }, { dist: 1.95, hy: 1.42, fov: 46 }), update: noEnv,
    actors: [mom({ ...MO4, yaw: 0 }, { keys: [[0, "stand", { sR: [-0.5, 0, 0.2], eR: [-2.2, 0, 0] }], [r(4, 4) - 0.2, "stand"]], face: [[0, "confused"], [r(4, 4) - 0.3, "smile"]], talk: [[r(4, 4), r(4, 8) + 0.4]], look: (t) => { const k = 1 - ease(t, r(4, 4) - 0.4, r(4, 4)); return [0.25 * k, -0.2 * k]; } })] }) },
  { line: 5, off: -0.5, make: () => ({ set: "kitchen", light: AM, focus: [1.9, 0.5, 0.5], cam: push([1.95, 0.9, 2.9], [1.97, 0.76, 0.7], 64, 0.1), update: noEnv,
    actors: [{ id: "baby", build: babyMax, at: { x: 1.85, z: 0.85, yaw: 0.1 }, perf: { keys: [[0, "sitFloor", { sL: [-0.6, 0, -0.5], sR: [-0.6, 0, 0.5], eL: [-0.6, 0, 0], eR: [-0.6, 0, 0] }]], face: [[0, "shock"], [1.1, "worried"]] } }],
    props: [horse({ x: 2.2, z: -0.75, yaw: -0.35 }, { chew: true }, -1, 0.35), sparks([1.3, 2.5, 0.1, 1.0, 0.3, 0.6])], ov: (t) => <HUGE t={t} at={0.02} out={0.75} text="POP." size={170} /> }) },
];
export const SHORTS: VMake[][] = [S1, S2, S3, S4];
