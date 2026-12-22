/**
 * Shot lists for the vertical Shorts, batch 2 "Which one are you?" (script: Shorts_Vertical_Batch2_Scripts.md).
 * S5 Christmas birthday · S6 oldest · S7 middle · S8 youngest. Same rules as shots.tsx: every cut hangs on a script word.
 */
import React from "react";
import * as THREE from "three";
import { Cam, handheld } from "../../lib/camera/rig";
import { lerp, clamp01 } from "../../lib/util/random";
import type { Pose } from "../v04/anim";
import { santaHat, phoneR } from "../v07/people";
import { twinkle } from "../v07/world";
import { AM, DAY, SOFT, PI, D, ease, push, close, st, HOLD2, PHONE, LOOKPHONE, max, old, mom, tag, keepBox, momPhone, maxPhone, HUGE, HookText, hook, type At, type V3, type VMake, type VProp } from "./kit";
import * as F from "./family";

const Q = "WHICH ONE\nARE YOU?";
const UP: Partial<Pose> = { sL: [-2.8, 0, -0.35], sR: [-2.8, 0, 0.35], eL: [-0.2, 0, 0], eR: [-0.2, 0, 0], h: [-0.1, 0, 0] };
const HANDUP: Partial<Pose> = { sR: [-2.9, 0, 0.2], eR: [-0.1, 0, 0] };
const ARM: Partial<Pose> = { sR: [-0.95, 0, 0.98], eR: [-0.05, 0, 0] };
const hop = (t: number, at: number, h = 0.22) => (t < at ? 0 : h * Math.abs(Math.sin(PI * clamp01((t - at) / 0.4))));
const gone = (a: At): At => ({ ...a, y: -60 });
const age = (n: number, more?: (t: number) => React.ReactNode) => (t: number) => <><F.Age t={t} n={n} />{more?.(t)}</>;
/** a wall clock whose hands race */
const clock = (p: V3, speed: number): VProp => ({ id: "clock", build: () => {
  const g = new THREE.Group(), m = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 14, 48), m(0xc8302c)), face = new THREE.Mesh(new THREE.CircleGeometry(0.3, 48), m(0xf6f1e7)); g.add(rim, face);
  for (let i = 0; i < 12; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.05, 0.01), m(0x22242c)), a = (i / 12) * PI * 2; k.position.set(Math.sin(a) * 0.25, Math.cos(a) * 0.25, 0.01); k.rotation.z = -a; g.add(k); }
  g.userData.h = [0.14, 0.22].map((l) => { const q = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.022, l, 0.012), m(0x22242c)); b.position.set(0, l / 2, 0.02); q.add(b); g.add(q); return q; }); return g;
}, update: (g, t) => { g.position.set(...p); g.userData.h[1].rotation.z = -t * speed; g.userData.h[0].rotation.z = -1 - (t * speed) / 12; } });
const bigBox = (id: string, s: V3, c: number, at: (t: number) => V3, r: V3 = [0, 0, 0]): VProp => F.prop(id, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })); m.castShadow = m.receiveShadow = true; return m; }, at, r);

// =================================================================== S5 · BORN ON CHRISTMAS DAY
const XM = (h: Record<string, any>, t: number) => { F.living(h, t, true, true); twinkle(h.bulbs, t); };
const NOTREE = (h: Record<string, any>, t: number) => F.living(h, t);
const REAR = { x: -0.1, z: -0.5, yaw: 0.1 };
const S5: VMake[] = [
  { line: 0, make: (r) => ({ set: "kitchen", light: AM, focus: [0.3, 1, -0.6], cam: handheld(D([0.3, 1.85, 1.75], [0.3, 1.8, 1.55], [0.3, 1.18, -0.7], 48), 0.01, 3), update: F.clearTable,
    actors: [mom({ x: 0.3, z: -1.12, yaw: 0 }, { blend: 0.25, keys: [[0, "stand", { ...HOLD2, sL: [-1.15, 0, 0.1], sR: [-1.15, 0, -0.1], eL: [-0.3, 0, 0], eR: [-0.3, 0, 0], h: [0.3, 0, 0] }], [0.2, "stand", { sL: [-1.35, 0, 0.2], sR: [-1.35, 0, -0.2], eL: [-0.5, 0, 0], eR: [-0.5, 0, 0], h: [0.25, 0, 0] }], [1.2, "stand", { sL: [-1.05, 0, 0.1], sR: [-1.05, 0, -0.1], eL: [-0.3, 0, 0], eR: [-0.3, 0, 0], h: [0.28, 0, 0] }], [r(0, 8) - 0.1, "hipsHands"]], face: [[0, "focus"], [r(0, 8) - 0.1, "grin"]] })],
    props: [F.prop("gift", F.giftBox("bday"), [0.3, 0.78, -0.42], [0, 0.25, 0], 1.25), { ...F.wrapShell([0.3, 0.78, -0.42], (t) => ease(t, 0.1, 1.1)), update: (o, t) => { o.position.set(0.3, 0.779, -0.42); o.rotation.y = 0.25; const k = ease(t, 0.1, 1.1); o.scale.set(1.27, 1.27 * Math.max(0.02, k), 1.27); } },
      F.prop("roll", F.paperRoll, (t) => [0.3, 0.85 + 0.3 * ease(t, 0.1, 1.1) - 0.32 * ease(t, 1.2, 1.5), -0.16 + 0.05 * ease(t, 1.2, 1.5)], (t) => [t * 6 * (t < 1.5 ? 1 : 0), 0.25, 0])],
    ov: hook("ONE GIFT.", "TWICE.") }) },
  { line: 1, make: (r) => ({ set: "livingroom", light: SOFT, focus: [0.6, 0.8, -0.6], cam: push([0.72, 1.35, 2.4], [0.7, 1.02, -0.6], 52), update: XM,
    actors: [max({ x: 0.45, z: -0.35, yaw: 0.1 }, { keys: st(HOLD2), face: [[0, "smile"], [r(1, 7) + 0.2, "confused"], [r(1, 10), "sad"]], look: (t) => [0.35 * ease(t, r(1, 7) - 0.2, r(1, 7) + 0.1), -0.25 * ease(t, r(1, 7) - 0.2, r(1, 7) + 0.1)] }, { build: F.maxAge(6) }),
      mom({ x: 1.12, z: -0.75, yaw: -0.4 }, { keys: [[0, "hipsHands"], [r(1, 7) - 0.1, "stand", { sR: [-0.7, 0, 0.3], eR: [-1.5, 0, 0], sL: [-0.7, 0, -0.3], eL: [-1.5, 0, 0], h: [0.2, 0, 0] }]], face: [[0, "smile"], [r(1, 7), "grin"]], talk: [[r(1, 7), r(1, 9) + 0.5]] })],
    props: [F.prop("gift", F.giftBox("santa"), [0.48, 0.53, 0.0], [0, 0.1, 0], 0.9), tag("both", "FOR BOTH", [0.53, 0.5, 0.28], r(1, 7), 0.105, true)], ov: age(6) }) },
  { line: 2, make: (r) => ({ set: "street", light: F.NIGHT, focus: [0, 0.8, 0], shadow: 5, cam: D([0.2, 1.55, -2.8], [0.15, 1.5, -2.45], [0.35, 1.3, 6], 52), update: (h, t) => F.street(h, t, { snow: true, on: true }),
    actors: [max({ ...REAR, yaw: 0.35 }, { keys: [[0, "stand"], [r(2, 7), "stand", UP]], face: [[0, "awe"]] }, { build: F.maxAge(8) })],
    props: [F.houseRow(() => 1)], ov: age(7) }) },
  { line: 2, word: 12, make: () => ({ set: "street", light: F.NIGHT, focus: [0, 1, -0.4], shadow: 3, cam: push([0.15, 1.12, 1.35], [0.0, 1.0, -0.5], 44, 0.12), update: (h, t) => F.street(h, t, { snow: true, on: true }),
    actors: [max({ x: 0, z: -0.5, yaw: 0.1 }, { keys: st({ sL: [-0.55, 0, 0.28], sR: [-0.55, 0, -0.28], eL: [-2.0, 0, 0], eR: [-2.0, 0, 0] }), face: [[0, "grin"]], look: (t) => [0.35 * Math.sin(t * 1.8), -0.12] }, { build: F.maxAge(8) })], ov: (t) => <F.Age t={t + 1} n={7} /> }) },
  { line: 3, make: () => ({ set: "livingroom", light: AM, focus: [0.5, 0.8, 0], shadow: 5, cam: D([0.5, 2.25, 4.0], [0.5, 2.1, 3.5], [0.5, 0.95, -0.6], 46), update: NOTREE,
    actors: [max({ x: 0.5, z: -1.35, yaw: 0 }, { keys: [[0, "stand", UP], [1.9, "stand"]], face: [[0, "grin"], [2.0, "worried"]] }, { build: F.maxAge(10, F.partyHat(0x3fb8c8)) })],
    props: [F.prop("table", F.longTable(10, 3.7), [0.5, 0, 0.75])], ov: age(10, (t) => <HUGE t={t} at={1.2} text={"20 INVITED"} y={390} size={100} />) }) },
  { line: 3, word: 9, off: -0.5, make: () => ({ set: "livingroom", light: AM, focus: [0.6, 1, -1.2], shadow: 3, cam: push([0.82, 1.5, 1.2], [0.82, 1.14, -1.35], 50, 0.05), update: NOTREE,
    actors: [max({ x: 0.42, z: -1.35, yaw: 0.25 }, { keys: st(), face: [[0, "worried"], [0.9, "smile"]], look: (t) => [0.5 * ease(t, 0.2, 0.5), -0.1] }, { build: F.maxAge(10, F.partyHat(0x3fb8c8)) }),
      F.actor("gran", F.grandma, (t) => ({ x: lerp(1.9, 1.08, ease(t, 0, 0.5)), z: -1.4, yaw: -0.25 }), { keys: [[0, "stand"], [0.45, "stand", UP]], face: [[0, "grin"]], walk: [[0, 0.4]] })],
    props: [F.prop("table", F.longTable(10, 3.7), [0.5, 0, 0.75])], ov: (t) => <F.Age t={t + 1} n={10} /> }) },
  { line: 4, make: () => ({ set: "kitchen", light: AM, focus: [0.3, 1, -0.6], cam: push([0.3, 1.9, 1.7], [0.3, 1.2, -0.75], 48), update: F.clearTable,
    actors: [max({ x: 0.3, z: -1.12, yaw: 0 }, { keys: [[0, "shock"], [0.9, "stand", { h: [0.3, 0, 0] }]], face: [[0, "grin"], [1.3, "confused"]] }, { build: F.maxAge(16, F.partyHat(0xe8b04a)) })],
    props: [F.prop("cake", F.cake, [0.3, 0.775, -0.42])], ov: age(16) }) },
  { line: 4, word: 4, make: () => ({ set: "kitchen", light: AM, focus: [0.3, 0.8, -0.4], shadow: 2, cam: D([0.3, 1.95, 0.35], [0.3, 1.36, 0.02], [0.3, 0.86, -0.3], 58, [0.3, 0.92, -0.2]), update: F.clearTable, props: [F.prop("cake", F.cake, [0.3, 0.775, -0.42])] }) },
  { line: 4, word: 13, off: -0.05, make: () => ({ set: "kitchen", light: AM, focus: [0.3, 1.2, -1], shadow: 2, cam: close({ x: 0.3, z: -1.12, yaw: 0 }, { dist: 1.7, hy: 1.36, fov: 46 }), update: F.clearTable,
    actors: [max({ x: 0.3, z: -1.12, yaw: 0 }, { keys: st({ h: [0.1, 0, 0.12] }), face: [[0, "confused"]] }, { build: F.maxAge(16, F.partyHat(0xe8b04a)) })] }) },
  { line: 5, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0, 1, 0.8], shadow: 5, cam: D([0.1, 1.75, 5.9], [0.05, 1.7, 5.2], [0, 1.25, 0.8], 46), update: (h, t) => F.street(h, t, { snow: false, on: true, fairy: false }),
    actors: [max((t) => ({ x: 0, z: 1.6, yaw: 0, y: 0.06 + hop(t, r(5, 9)) }), { keys: [[0, "stand", { sL: [0.1, 0, -0.55], sR: [0.1, 0, 0.55], eL: [-1.5, 0, 0], eR: [-1.5, 0, 0] }], [r(5, 8), "stand", UP]], face: [[0, "grin"]] }, { build: F.maxAge(19, (q) => santaHat(q)) }),
      mom((t) => ({ x: 0.86, z: 0.5, yaw: -0.2, y: t < r(5, 8) ? -60 : hop(t, r(5, 8)) }), { keys: st(UP), face: [[0, "grin"]] }),
      F.actor("bro", F.sib("bro", 19, F.partyHat(0xf06a8a)), (t) => ({ x: -0.86, z: 0.5, yaw: 0.2, y: t < r(5, 8) + 0.15 ? -60 : hop(t, r(5, 8) + 0.15) }), { keys: st(UP), face: [[0, "grin"]] }),
      F.actor("sis", F.sib("sis", 19, F.partyHat(0xe8b04a)), (t) => ({ x: -0.72, z: -1.95, yaw: 0.1, y: t < r(5, 8) + 0.3 ? -60 : 0.29 + hop(t, r(5, 8) + 0.3) }), { keys: st(UP), face: [[0, "grin"]] }),
      F.actor("gran", F.grandma, (t) => ({ x: 0.72, z: -1.95, yaw: -0.1, y: t < r(5, 8) + 0.45 ? -60 : 0.29 + hop(t, r(5, 8) + 0.45) }), { keys: st(UP), face: [[0, "grin"]] })],
    props: [F.lawn(), F.prop("pool", F.pool, [0, 0.045, 1.6]), F.prop("bunt", F.bunting, [0, 0.1, -0.9])], ov: age(19) }) },
  { line: 6, make: () => ({ set: "street", light: F.DARK, focus: [0, 1.2, -1.9], shadow: 3, cam: push([0.35, 1.95, 1.3], [0.05, 1.5, -1.9], 42), update: (h, t) => F.street(h, t, { snow: true, on: false }),
    actors: [old((t) => ({ x: 0, z: lerp(-2.7, -1.95, ease(t, 0, 1.4)), yaw: 0.05, y: 0.29 }), { keys: st(), walk: [[0, 1.3]], face: [[0, "neutral"], [1.6, "sad"]], look: (t) => [0.3 * Math.sin(t * 1.3), 0] })], ov: age(80) }) },
  { line: 6, word: 5, make: () => ({ set: "street", light: F.DARK, focus: [0, 1, -0.5], shadow: 4, cam: D([0.3, 1.95, -2.85], [0.28, 1.93, -2.72], [0.32, 1.5, 6], 56), update: (h, t) => F.street(h, t, { snow: true, on: false }),
    actors: [old({ ...REAR, yaw: 0.25 }, { keys: st() })], props: [F.houseRow(() => 0)] }) },
  { line: 7, make: (r) => ({ set: "street", light: F.NIGHT, focus: [0, 1, -0.5], shadow: 4, cam: D([0.28, 1.93, -2.72], [0.26, 1.9, -2.5], [0.32, 1.5, 6], 56), update: (h, t) => F.street(h, t, { snow: true, on: t > r(7, 3) }),
    actors: [old({ ...REAR, yaw: 0.25 }, { keys: [[0, "stand"], [r(7, 3) + 0.15, "shock"]] })], props: [F.houseRow((t, i) => ease(t, r(7, 3) + ((i * 3) % 7) * 0.07, r(7, 3) + 0.12 + ((i * 3) % 7) * 0.07))] }) },
  { line: 7, word: 7, make: () => ({ set: "street", light: F.NIGHT, focus: [0, 1.4, -0.4], shadow: 3, cam: close({ x: 0, z: -0.5, yaw: 0 }, { dist: 1.9, side: 0.1, hy: 1.45, fov: 44 }), update: (h, t) => F.street(h, t, { snow: true, on: true }),
    actors: [old({ x: 0, z: -0.5, yaw: 0.05 }, { keys: st({ sR: [-0.5, 0, -0.25], eR: [-1.9, 0, 0] }), face: [[0, "awe"], [0.9, "smile"]], look: (t) => [0.25 * Math.sin(t * 1.6), -0.08] })] }) },
  { line: 8, make: (r) => ({ set: "street", light: F.NIGHT, focus: [0, 0.8, -1.8], shadow: 4, cam: push([0.1, 1.6, 1.7], [0.0, 1.38, -1.9], 48, 0.08), update: (h, t) => F.street(h, t, { snow: true, on: true }),
    actors: [old({ x: 0, z: -2.35, yaw: 0, y: 0.29 }, { keys: [[0, "stand", { h: [0.35, 0, 0] }], [r(8, 6), "stand", { sL: [-0.55, 0, 0.28], sR: [-0.55, 0, -0.28], eL: [-2.1, 0, 0], eR: [-2.1, 0, 0], h: [0.15, 0, 0] }]], face: [[0, "awe"], [r(8, 6), "grin"]] })],
    props: [F.prop("g1", F.giftBox("bday"), [-0.33, 0.29, -1.82], [0, 0.2, 0], 1.45), F.prop("g2", F.giftBox("santa"), [0.33, 0.29, -1.82], [0, -0.2, 0], 1.45)], ov: (t) => <F.EndQ t={t} at={r(8, 7) + 0.1} text={Q} /> }) },
];

// =================================================================== S6 · THE OLDEST
const LIE = (x: number, y: number, z: number): At => ({ x, y, z, yaw: PI / 2 });
const CAR_X = (t: number, at: number) => -9 + 26 * (t - at + 0.42);
const K1: At = { x: -0.36, z: 2.95, yaw: 0 }, K2: At = { x: 0.42, z: 2.95, yaw: 0 };
const S6: VMake[] = [
  { line: 0, make: (r) => ({ set: "livingroom", light: AM, focus: [0.3, 0.8, 0], cam: handheld(D([0.42, 1.55, 2.95], [0.42, 1.5, 2.7], [0.42, 1.08, -0.1], 48), 0.012, 3), update: NOTREE,
    actors: [max({ x: 0.1, z: 0, yaw: 0.15 }, { blend: 0.15, keys: [[0, "stand", HOLD2], [0.3, "stand", { ...HOLD2, sL: [-0.75, 0, 0.12], sR: [-0.75, 0, -0.12], rx: 0.08 }], [0.6, "stand", HOLD2]], face: [[0, "awe"], [0.3, "shock"], [2.4, "worried"]] }, { build: F.maxAge(4) }),
      mom((t) => ({ x: 0.85 + 1.5 * ease(t, r(0, 15) + 0.3, r(0, 15) + 1.3), z: -0.25, yaw: lerp(-0.7, 1.5, ease(t, r(0, 15) + 0.1, r(0, 15) + 0.5)) }), { keys: [[0, "stand", { ...HOLD2, rx: 0.35 }], [0.45, "stand"], [r(0, 11) - 0.2, "point", { sR: [-1.1, 0, -0.1], h: [0.3, 0, 0] }], [r(0, 15) + 0.1, "stand"]], face: [[0, "smile"]], talk: [[r(0, 11), r(0, 15) + 0.4]], walk: [[r(0, 15) + 0.3, 99]] }),
      F.actor("baby", F.babyBro, (t) => { const k = ease(t, -0.1, 0.3); return LIE(lerp(0.62, 0.36, k), lerp(0.95, 0.5, k) - 0.05 * Math.sin(PI * clamp01((t - 0.3) / 0.3)), lerp(0.2, 0.33, k)); }, { keys: [[0, "lie", { ry: -0.85 }]], face: [[0, "smile"]] })],
    ov: hook("WATCH HIM", "FOR ONE SECOND", 3.4) }) },
  { line: 1, make: () => ({ set: "livingroom", light: AM, focus: [0.1, 0.8, 0], shadow: 3, cam: push([0.12, 1.2, 2.1], [0.08, 0.98, -0.1], 50), update: NOTREE,
    actors: [max({ x: 0.1, z: 0, yaw: 0.1 }, { keys: st(HOLD2), face: [[0, "worried"]], look: (t) => [0.6 * Math.sin(t * 2.6), -0.1] }, { build: F.maxAge(4) }), F.actor("baby", F.babyBro, LIE(0.36, 0.5, 0.33), { keys: [[0, "lie", { ry: -0.85 }]], face: [[0, "grin"]] })],
    props: [clock([-0.05, 1.48, -1.0], 14)], ov: age(4) }) },
  { line: 2, make: (r) => ({ set: "livingroom", light: AM, focus: [0.3, 0.8, -0.3], cam: D([0.35, 1.4, 2.7], [0.35, 1.35, 2.5], [0.35, 0.9, -0.4], 48), update: NOTREE,
    actors: [F.actor("bro", F.sib("bro", 4), { x: -0.05, z: -0.2, yaw: 1.0 }, { blend: 0.15, keys: [[0, "stand", { sR: [-2.8, 0, 0], eR: [-0.4, 0, 0], sL: [-2.8, 0, 0], eL: [-0.4, 0, 0] }], [r(2, 3), "stand", { sR: [-1.2, 0, 0], sL: [-1.2, 0, 0], eL: [-0.1, 0, 0], eR: [-0.1, 0, 0] }]], face: [[0, "grin"], [r(2, 5), "shock"]] }),
      max({ x: 0.45, z: -1.35, yaw: 0 }, { keys: [[0, "stand"], [r(2, 3) + 0.1, "stand", UP]], face: [[0, "neutral"], [r(2, 3), "shock"]] }, { build: F.maxAge(8) })],
    props: [F.prop("table", F.sideTable, [0.78, 0, -0.35]), F.prop("lamp", F.tableLamp, (t) => { const u = clamp01((t - r(2, 3) - 0.2) / 0.32); return [0.78 + 0.3 * u, 0.6 - 0.6 * u * u, -0.35 + 0.12 * u]; }, (t) => [0, 0, -1.9 * clamp01((t - r(2, 3) - 0.2) / 0.32)], 1, (t) => t < r(2, 3) + 0.52), F.shards([1.02, 0.02, -0.2], r(2, 3) + 0.52),
      F.prop("ball", F.ball, (t) => { const u = clamp01((t - r(2, 3)) / 0.2), v = Math.max(0, t - r(2, 3) - 0.2); return [lerp(0.05, 0.64, u) - 0.5 * Math.min(v, 1), v > 0 ? Math.max(0.13, 0.85 - 2.5 * v * v) : lerp(1.05, 0.85, u), lerp(0.0, -0.25, u) + 0.3 * Math.min(v, 1)]; }, (t) => [t * 5, 0, 0])], ov: age(8) }) },
  { line: 2, word: 6, make: (r) => ({ set: "livingroom", light: AM, focus: [0.3, 1, -0.3], cam: push([0.4, 1.5, 2.6], [0.4, 1.1, -0.3], 48), update: NOTREE,
    actors: [mom({ x: 0.92, z: -0.3, yaw: -0.65 }, { keys: [[0, "point", { sR: [-1.2, 0, -0.1], sL: [0.1, 0, -0.55], eL: [-1.5, 0, 0], h: [0.25, 0, 0] }]], face: [[0, "focus"]], talk: [[r(2, 10), r(2, 15) + 0.4]] }),
      max({ x: 0.3, z: 0.1, yaw: 0.15 }, { keys: [[0, "shock"], [0.5, "stand", { sL: [-0.4, 0, -0.4], sR: [-0.4, 0, 0.4], eL: [-1.4, 0, 0], eR: [-1.4, 0, 0] }], [r(2, 12), "stand"]], face: [[0, "shock"], [r(2, 12), "sad"]] }, { build: F.maxAge(8) }),
      F.actor("bro", F.sib("bro", 4), { x: -0.18, z: -0.3, yaw: 0.2 }, { keys: st({ sL: [-0.75, 0, 0.3], sR: [-0.75, 0, -0.3], eL: [-0.9, 0, 0], eR: [-0.9, 0, 0] }), face: [[0, "smile"], [r(2, 12), "grin"]] })],
    props: [F.prop("ball", F.ball, [-0.12, 0.5, 0.0])], ov: (t) => <F.Age t={t + 1} n={8} /> }) },
  { line: 3, make: (r) => ({ set: "livingroom", light: AM, focus: [0.2, 1, 0], cam: push([0.24, 1.5, 2.65], [0.24, 1.08, -0.1], 50, 0.06), update: NOTREE,
    actors: [max({ x: -0.12, z: 0, yaw: 0.1 }, { blend: 0.25, keys: [[0, "stand", LOOKPHONE], [r(3, 6) - 0.2, "stand", { ...HANDUP, sL: [-2.8, 0, -0.3] }], [r(3, 9), "stand", { ry: 0.35 }]], face: [[0, "awe"], [r(3, 6) - 0.2, "grin"], [r(3, 9), "shock"], [r(3, 13), "sad"]], look: (t) => [0.4 * ease(t, r(3, 7), r(3, 9)), 0.1 * ease(t, r(3, 7), r(3, 9))] }, { build: F.maxAge(13, phoneR) }),
      F.actor("bro", F.sib("bro", 8, phoneR), (t) => ({ x: lerp(1.7, 0.55, ease(t, r(3, 7) - 0.3, r(3, 9))), z: 0.1, yaw: lerp(-1.2, -0.1, ease(t, r(3, 8), r(3, 9) + 0.2)) }), { keys: [[0, "stand", HANDUP], [r(3, 13), "stand", LOOKPHONE]], face: [[0, "grin"]], walk: [[0, r(3, 9)]] })], ov: age(12) }) },
  { line: 4, make: (r) => ({ set: "bedroom", light: AM, focus: [0.4, 1, -0.3], cam: D([0.35, 1.6, 2.85], [0.35, 1.55, 2.65], [0.35, 1.15, -0.5], 50), update: (h) => { h.winMat.color.setHex(0xcfe4f8); },
    actors: [max((t) => ({ x: lerp(-0.45, 0.62, ease(t, 0, 0.9)), z: 0.25, yaw: lerp(1.2, -0.35, ease(t, r(4, 5) - 0.1, r(4, 5) + 0.25)) }), { keys: st(HOLD2), walk: [[0, 0.9]], face: [[0, "smile"], [r(4, 5) + 0.2, "shock"]] }),
      F.actor("bro", F.sib("bro", 16), (t) => ({ x: lerp(-1.6, -0.18, ease(t, r(4, 5) - 0.2, r(4, 8))), z: -0.75, yaw: 0.45 }), { keys: st({ sL: [-3.0, 0, -0.1], sR: [-3.0, 0, 0.1], eL: [-0.1, 0, 0], eR: [-0.1, 0, 0] }), walk: [[0, r(4, 8)]], face: [[0, "grin"]] })],
    props: [{ ...keepBox(() => ({ p: [0, 0, 0] })), update: (o, t) => { const k = ease(t, 0, 0.9), w = lerp(1.2, -0.35, ease(t, r(4, 5) - 0.1, r(4, 5) + 0.25)), x = lerp(-0.45, 0.62, k); o.position.set(x + 0.47 * Math.sin(w), 1.0, 0.25 + 0.47 * Math.cos(w)); o.rotation.set(0, w, 0); } },
      bigBox("mattress", [1.35, 0.2, 0.75], 0xf2efe8, (t) => [lerp(-1.6, -0.18, ease(t, r(4, 5) - 0.2, r(4, 8))), 1.98, -0.75], [0, 0.2, 0.04])], ov: age(19) }) },
  { line: 5, make: (r) => ({ set: "bedroom", light: F.BED2AM, focus: [-1.5, 1.2, -0.7], shadow: 3, cam: push([0.45, 1.5, 0.35], [-1.6, 1.32, -0.75], 48, 0.06), update: (h) => { h.phone.visible = false; },
    actors: [max({ x: -1.66, z: -0.75, yaw: PI / 2 - 0.25, y: 0.17 }, { keys: [[0, "sit", { h: [0.35, 0, 0.1] }], [0.55, "phone"]], face: [[0, "sleep"], [0.7, "worried"], [r(5, 6), "shock"]], talk: [[r(5, 8), r(5, 8) + 0.3]] }, { build: maxPhone })],
    ov: age(40, (t) => <F.Stamp t={t} at={r(5, 5)} text="2:00 AM" />) }) },
  { line: 5, word: 10, off: -0.05, make: () => ({ set: "kitchen", light: AM, focus: [0.4, 1, -0.6], cam: handheld(push([0.45, 1.65, 1.75], [0.45, 1.15, -0.7], 50), 0.012, 3), update: F.clearTable,
    actors: [mom({ x: 0.72, z: -1.15, yaw: -0.15 }, { keys: st({ ...PHONE, sL: [-1.1, 0, 0.3], eL: [-0.5, 0, 0] }), face: [[0, "worried"]], talk: [[0, 0.9]] }, { build: momPhone })], props: [F.printer([0.2, 0.775, -0.45])] }) },
  { line: 6, make: (r) => ({ set: "street", light: DAY, focus: [0, 1, 3], shadow: 5, cam: D([0.03, 1.55, 7.4], [0.03, 1.5, 6.9], [0.03, 1.1, 2.9], 40), update: (h, t) => F.street(h, t, { snow: false, on: true, fairy: false, fence: true }),
    actors: [old((t) => ({ ...K1, z: K1.z - 0.7 * (1 - ease(t, 0, r(6, 6))) }), { blend: 0.14, keys: [[0, "stand"], [r(6, 9), "stand", ARM]], walk: [[0, r(6, 5)]], face: [[0, "smile"], [r(6, 9), "shock"]] }),
      F.actor("bro", F.sib("bro", 66), (t) => ({ ...K2, z: K2.z - 0.7 * (1 - ease(t, 0, r(6, 6))) }), { blend: 0.14, keys: [[0, "stand"], [r(6, 9) + 0.05, "stand", { rx: -0.1, sL: [-0.6, 0, -0.5], sR: [-0.6, 0, 0.5] }], [r(6, 9) + 0.8, "stand"]], walk: [[0, r(6, 5)]], face: [[0, "smile"], [r(6, 9), "shock"]] })],
    props: [F.grass(), F.prop("car", F.buildCar(0xd8483a), (t) => [CAR_X(t, r(6, 9) + 0.2), 0, 4.75], [0, PI / 2, 0])], ov: age(70) }) },
  { line: 7, make: (r) => ({ set: "street", light: DAY, focus: [0, 1.3, 3], shadow: 3, cam: push([0.06, 1.6, 5.3], [0.05, 1.32, 2.95], 50, 0.08), update: (h, t) => F.street(h, t, { snow: false, on: true, fairy: false, fence: true }),
    actors: [old(K1, { keys: st(ARM), face: [[0, "focus"]], look: (t) => [-0.2 + 0.55 * ease(t, r(7, 2), r(7, 2) + 0.4), 0] }), F.actor("bro", F.sib("bro", 66), K2, { keys: st(), face: [[0, "confused"], [r(7, 2) - 0.1, "smile"]], look: (t) => { const k = ease(t, 0.3, 0.6), m = ease(t, r(7, 2) - 0.4, r(7, 2)); return [-0.45 * k, 0.4 * k * (1 - m)]; } })], props: [F.grass()] }) },
  { line: 8, make: (r) => ({ set: "street", light: { ...DAY, key: { ...DAY.key, color: 0xffd090 }, sky: 0xf4c890 }, focus: [0, 1, 3.4], shadow: 4, cam: D([0.03, 1.6, 7.3], [0.03, 1.6, 7.6], [0.03, 1.22, 3.2], 42), update: (h, t) => F.street(h, t, { snow: false, on: true, fairy: false, fence: true }),
    actors: [old((t) => ({ ...K1, z: 2.95 + 0.42 * t }), { keys: st({ ...ARM, sR: [-1.2, 0, 0.9] }), walk: [[0, 99]], face: [[0, "smile"]] }), F.actor("bro", F.sib("bro", 66), (t) => ({ ...K2, z: 2.95 + 0.42 * t }), { keys: st(), walk: [[0, 99]], face: [[0, "grin"]], look: () => [-0.3, 0] })], props: [F.grass()],
    ov: (t) => <F.EndQ t={t} at={r(8, 4) + 0.1} text={Q} /> }) },
];

// =================================================================== S7 · THE MIDDLE
const seat = (x: number): At => ({ x, z: -0.72, yaw: 0, y: 0.1 });
const INCAR = D([0, 1.56, 1.02], [0, 1.54, 0.92], [0, 1.2, -0.8], 75);
const YARD = (h: Record<string, any>, t: number) => F.street(h, t, { snow: false, on: true, fairy: false });
const CALLED = (at: number): [number, any, any?][] => [[0, "stand"], [at, "stand", HANDUP], [at + 0.75, "stand"]];
const four = (t: number, at: number, step: number) => Math.min(4, Math.max(1, 1 + Math.floor((t - at) / step)));
const S7: VMake[] = [
  { line: 0, make: () => ({ set: "street", light: F.SUMMER, focus: [0.8, 0.8, 2], shadow: 6, cam: handheld(D([0.75, 1.3, 4.7], [0.8, 1.25, 4.4], [0.75, 0.98, 1.0], 50), 0.012, 3), update: (h, t) => F.street(h, t, { bare: true }),
    actors: [max({ x: 1.12, z: 2.35, yaw: -0.15 }, { blend: 0.2, keys: [[0, "stand", { sR: [-0.75, 0, -0.1], eR: [-1.5, 0, 0], ry: -0.6 }], [1.5, "stand", { sR: [-0.75, 0, -0.1], eR: [-1.5, 0, 0], ry: 0 }]], face: [[0, "shock"], [2.3, "worried"]], look: (t) => [-0.45 * (1 - ease(t, 1.4, 1.7)), 0] }, { build: F.maxAge(8, F.cone) })],
    props: [F.roadside(0, true), F.prop("car", F.buildCar(), (t) => [-0.25, 0.05, -0.2 - 2.2 * t - 1.3 * t * t], [0, PI, 0])], ov: hook("THEY FORGOT", "ONE", 3.3) }) },
  { line: 1, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0, 1.2, -0.7], shadow: 3, cam: INCAR, update: (h, t) => F.street(h, t, { bare: true }),
    actors: [F.actor("bro", F.sib("bro", 13), seat(-0.44), { keys: st(F.CARSIT), face: [[0, "grin"], [r(1, 11), "shock"]], look: (t) => [0.75 * ease(t, r(1, 10), r(1, 11)), 0.15] }), F.actor("sis", F.sib("sis", 10), { ...seat(0.44), y: 0.2 }, { keys: st(F.CARSIT), face: [[0, "smile"], [r(1, 11), "shock"]], look: (t) => [-0.75 * ease(t, r(1, 10) + 0.1, r(1, 11) + 0.1), 0.15] })],
    props: [F.roadside(13), F.prop("car", F.buildCar(), [0, 0, 0])], ov: (t) => <HUGE t={t} at={r(1, 7)} text="11 MILES" /> }) },
  { line: 2, make: (r) => ({ set: "street", light: DAY, focus: [0, 0.9, -0.8], shadow: 5, cam: D([0, 1.75, 3.9], [0, 1.65, 3.5], [0, 1.12, -1.0], 49), update: YARD,
    actors: [mom({ x: 0.05, z: -1.95, yaw: 0, y: 0.29 }, { keys: [[0, "stand", { sL: [-0.55, 0, 0.1], sR: [-0.55, 0, -0.1], eL: [-2.15, 0, 0], eR: [-2.15, 0, 0] }], [r(2, 8) - 0.2, "stand", { sR: [-0.5, 0, 0.1], eR: [-2.1, 0, 0] }], [r(2, 19), "point"]], face: [[0, "smile"], [r(2, 8), "confused"], [r(2, 19), "worried"]], talk: [[0.4, 1.4], [r(2, 11), r(2, 12)], [r(2, 14), r(2, 15)], [r(2, 17), r(2, 18)]] }),
      F.actor("bro", F.sib("bro", 13), (t) => ({ x: -0.68, z: -0.5, yaw: 0.1, y: hop(t, r(2, 11)) }), { keys: CALLED(r(2, 11)), face: [[0, "smile"], [r(2, 11), "grin"]] }),
      F.actor("sis", F.sib("sis", 8), (t) => ({ x: -0.28, z: -0.2, yaw: 0, y: hop(t, r(2, 14)) }), { keys: CALLED(r(2, 14)), face: [[0, "smile"], [r(2, 14), "grin"]] }),
      max({ x: 0.72, z: -0.4, yaw: -0.1 }, { keys: [[0, "stand", HANDUP], [r(2, 11) + 0.3, "stand", { sR: [-1.6, 0, 0.1], eR: [-1.2, 0, 0] }], [r(2, 14), "stand"], [r(2, 17) + 0.2, "shrug"]], face: [[0, "grin"], [r(2, 11) + 0.2, "worried"], [r(2, 17), "confused"]] }, { build: F.maxAge(10) })],
    props: [F.lawn(), F.dog((t) => ({ p: [lerp(1.6, 0.24, ease(t, r(2, 16) - 0.2, r(2, 17) + 0.1)), 0.04 + hop(t, r(2, 17) + 0.15, 0.15), 0.25], ry: lerp(-PI / 2, 0, ease(t, r(2, 17) - 0.1, r(2, 17) + 0.2)), run: 1 - ease(t, r(2, 17), r(2, 17) + 0.2) }), 1)], ov: age(9) }) },
  { line: 2, word: 19, make: (r) => ({ set: "street", light: DAY, focus: [0.7, 0.9, -0.4], shadow: 3, cam: push([0.68, 1.15, 1.35], [0.6, 1.02, -0.4], 46, 0.08), update: YARD,
    actors: [max({ x: 0.72, z: -0.4, yaw: 0 }, { keys: st(), face: [[0, "neutral"], [r(2, 20) + 0.25, "focus"]] }, { build: F.maxAge(10) })], props: [F.lawn(), F.dog(() => ({ p: [0.3, 0.04, -0.55], ry: 0.3, run: 0 }))], ov: (t) => <HUGE t={t} at={r(2, 20)} text={"\"YOU.\""} size={150} /> }) },
  { line: 3, make: (r) => ({ set: "livingroom", light: AM, focus: [0.2, 1.3, -0.3], cam: D([0.1, 1.6, 2.75], [0.1, 1.62, 2.4], [0.05, 1.5, -0.8], 48), update: NOTREE,
    actors: [max({ x: 0.52, z: 0.05, yaw: -2.5 }, { keys: [[0, "stand"], [r(3, 3) - 0.2, "stand", { sR: [-1.9, 0, 0.1], eR: [-0.1, 0, 0] }]], face: [[0, "focus"]], look: (t) => [0.3 * Math.sin(t * 3), -0.1] }, { build: F.maxAge(13) })], props: [F.prop("wall", F.photoWall, [0, 0, -0.8])], ov: age(13) }) },
  { line: 3, word: 9, make: (r) => ({ set: "livingroom", light: AM, focus: [0, 1.6, -0.8], shadow: 3, cam: D([0, 1.68, 1.1], [0.05, 1.66, 0.3], [0.04, 1.64, -0.8], 42), update: NOTREE, props: [F.prop("wall", F.photoWall, [0, 0, -0.8])], ov: (t) => <HUGE t={t} at={r(3, 14)} text="AN ELBOW" /> }) },
  { line: 4, make: (r) => ({ set: "bedroom", light: AM, focus: [0.3, 1.2, -0.4], shadow: 3, cam: close({ x: 0.3, z: -0.4, yaw: 0 }, { dist: 2.05, side: 0.05, hy: 1.32, fov: 46 }),
    actors: [max((t) => (t < r(4, 6) ? { x: 0.3, z: -0.4, yaw: 0 } : gone({ x: 0.3, z: -0.4, yaw: 0 })), { keys: st({ sL: [-0.45, 0, -0.85], sR: [-0.45, 0, 0.85], eL: [-2.35, 0, 0], eR: [-2.35, 0, 0] }), face: [[0, "focus"]] }, { build: F.maxAge(16) }),
      max((t) => (t >= r(4, 6) ? { x: 0.3, z: -0.4, yaw: 0 } : gone({ x: 0.3, z: -0.4, yaw: 0 })), { keys: [[0, "hipsHands"]], face: [[0, "grin"]] }, { id: "maxb", build: F.maxAge(16, F.blueHair) })], ov: age(16) }) },
  { line: 4, word: 7, make: (r) => ({ set: "kitchen", light: AM, focus: [1.9, 1, 0], cam: push([1.97, 1.6, 2.85], [1.97, 1.2, -0.1], 51, 0.05), update: F.withBowl,
    actors: [max({ x: 1.6, z: 0.05, yaw: 0.35 }, { keys: [[0, "hipsHands"], [1.6, "armsCross"], [r(4, 15) + 0.3, "shrug"]], face: [[0, "smile"], [0.9, "neutral"], [1.7, "focus"], [r(4, 15), "confused"]] }, { build: F.maxAge(16, F.blueHair) }),
      mom({ x: 2.35, z: -0.1, yaw: -0.45 }, { keys: [[0, "stand", LOOKPHONE], [r(4, 12) - 0.5, "stand", { sR: [-0.5, 0, 0.1], eR: [-2.1, 0, 0], h: [0.05, 0, 0.15] }]], face: [[0, "neutral"], [r(4, 12) - 0.5, "confused"]], talk: [[r(4, 12), r(4, 15) + 0.45]] }, { build: momPhone })],
    ov: (t) => <HUGE t={t} at={0} text={`DAY ${four(t, 0.1, 0.62)}`} /> }) },
  { line: 5, make: (r) => ({ set: "livingroom", light: AM, focus: [0, 1, 0], cam: push([0, 1.6, 2.7], [0, 1.15, 0], 48), update: NOTREE,
    actors: [F.actor("bro", F.sib("bro", 19), { x: -0.33, z: 0, yaw: -0.75 }, { keys: [[0, "armsCross"]], face: [[0, "focus"]], look: (t) => [-0.25 * ease(t, r(5, 6), r(5, 7)), -0.1] }), F.actor("sis", F.sib("sis", 19), { x: 0.33, z: 0, yaw: 0.75 }, { keys: [[0, "armsCross"]], face: [[0, "focus"]], look: (t) => [0.25 * ease(t, r(5, 6), r(5, 7)), -0.1] })], ov: age(19) }) },
  { line: 5, word: 11, off: -0.15, make: () => ({ set: "bedroom", light: AM, focus: [0.3, 1.2, -0.4], shadow: 3, cam: close({ x: 0.3, z: -0.4, yaw: 0 }, { dist: 2.0, hy: 1.42, fov: 48 }),
    actors: [max({ x: 0.3, z: -0.4, yaw: 0 }, { keys: [[0, "stand", LOOKPHONE], [0.6, "headache"]], face: [[0, "confused"], [0.5, "worried"]], look: (t) => [0.4 * Math.sin(t * 7), 0] }, { build: maxPhone })], ov: (t) => <><F.Calling t={t} at={0.15} x={70} y={130} name="Ben" col="#3f9a66" /><F.Calling t={t} at={0.55} x={500} y={330} name="Lily" col="#f0b83a" /></> }) },
  { line: 6, make: (r) => ({ set: "livingroom", light: SOFT, focus: [0.4, 0.9, 0], shadow: 5, cam: D([0.4, 2.15, 4.3], [0.4, 2.05, 3.9], [0.4, 1.0, -0.4], 42), update: XM,
    actors: [old({ x: 0.4, z: -1.35, yaw: 0 }, { keys: [[0, "stand", UP], [1.0, "stand"], [r(6, 8), "shrug"]], face: [[0, "grin"], [r(6, 8), "smile"]] }),
      ...([["bro", "bro", 60, -1, 0], ["sis", "sis", 60, 1, 0], ["k1", "sis", 13, -1, 1], ["k2", "bro", 13, 1, 1]] as [string, "bro" | "sis", number, number, number][]).map(([id, who, a, s, j]) => F.actor(id, F.sib(who, a, F.partyHat([0xe8b04a, 0x3fb8c8][j])), { x: 0.4 + 0.8 * s, z: -0.42 + 0.72 * j, yaw: -s * (PI / 2 - 0.35), y: F.seatY(a) }, { keys: [[0, "sit", { sL: [-0.9, 0, 0.1], eL: [-0.6, 0, 0] }]], face: [[0, "grin"]], talk: j ? [] : [[0.4 + s * 0.4, 2.2]] }))],
    props: [F.prop("table", F.longTable(4, 2.9, false, true), [0.4, 0, 0.65])], ov: age(60) }) },
  { line: 7, make: (r) => ({ set: "street", light: DAY, focus: [-0.4, 1, 0.4], shadow: 5, cam: push([-0.5, 1.7, 5.3], [-0.42, 1.2, 0.3], 51, 0.06), update: (h, t) => F.street(h, t, { bare: true }),
    actors: [old({ x: -1.32, z: 1.15, yaw: 0.75 }, { keys: [[0, "stand"], [r(7, 5) - 0.2, "point", { sR: [-1.35, 0, 0] }]], face: [[0, "focus"]], look: (t) => [0.35 + 0.18 * Math.sin((t - r(7, 5)) * 9), 0], talk: [[r(7, 5), r(7, 9) + 0.6]] }),
      F.actor("bro", F.sib("bro", 66), { x: -0.42, z: 0.05, yaw: 0, y: -0.02 }, { keys: st(F.CARSIT), face: [[0, "smile"]] }), F.actor("sis", F.sib("sis", 66), { x: 0.4, z: 0.05, yaw: 0, y: 0 }, { keys: st(F.CARSIT), face: [[0, "grin"]] }), F.actor("k", F.sib("sis", 10), { x: 0, z: -0.7, yaw: 0, y: 0.38 }, { keys: st(F.CARSIT), face: [[0, "grin"]] })],
    props: [F.roadside(0), F.prop("car", F.buildCar(), [0, 0, 0])], ov: age(60, (t) => <HUGE t={t} at={r(7, 5)} text={`${t < r(7, 9) - 0.05 ? four(t, r(7, 5), 0.38) : four(t, r(7, 9), 0.13)}`} y={390} size={190} />) }) },
  { line: 8, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0, 1.2, -0.7], shadow: 3, cam: INCAR, update: (h, t) => F.street(h, t, { bare: true }),
    actors: [F.actor("bro", F.sib("bro", 66), { ...seat(-0.5), y: -0.18 }, { keys: st(F.CARSIT), face: [[0, "smile"], [r(8, 3), "grin"]], look: () => [0.3, 0] }), old((t) => ({ ...seat(0), z: -0.62, y: lerp(0.0, -0.18, ease(t, 0, 0.35)) }), { keys: st(F.CARSIT), face: [[0, "smile"], [r(8, 3), "grin"]] }), F.actor("sis", F.sib("sis", 66), { ...seat(0.5), y: -0.13 }, { keys: st(F.CARSIT), face: [[0, "grin"]], look: () => [-0.3, 0] })],
    props: [F.roadside(9), F.prop("car", F.buildCar(), [0, 0, 0])], ov: (t) => <F.EndQ t={t} at={r(8, 4) + 0.1} text={Q} /> }) },
];

// =================================================================== S8 · THE YOUNGEST
const CX = -0.6, MASH = (t: number) => 0.012 * Math.sin(t * 34);
const sofa = (id: string, who: "bro" | "sis", a: number, x: number, perf: any, extra?: any) => F.actor(id, F.sib(who, a, extra), { x: CX + x, z: -1.95, yaw: 0, y: F.seatY(a) }, { keys: [[0, "sit"]], ...perf });
const PADBRO = [[0, "sit", { sL: [-0.62, 0, 0.3], sR: [-0.62, 0, -0.3], eL: [-1.15, 0, 0], eR: [-1.15, 0, 0] }]] as any;
const S8: VMake[] = [
  { line: 0, make: (r) => ({ set: "livingroom", light: AM, focus: [CX, 0.7, -0.5], cam: handheld(D([CX + 0.08, 1.2, 2.35], [CX + 0.08, 1.1, 2.1], [CX, 0.5, -0.7], 54), 0.01, 3), update: NOTREE,
    actors: [max((t) => ({ x: CX, z: -0.55, yaw: 0.1 * Math.sin(t * 7), y: 0.015 * Math.abs(Math.sin(t * 17)) }), { keys: [[0, "sitFloor", F.PADHOLD]], shake: [[0, 9]], face: [[0, "grin"], [r(0, 7), "focus"], [r(0, 10), "confused"]], look: (t) => [0, 0.45 * ease(t, r(0, 10), r(0, 11))] }, { build: F.maxAge(6) }),
      sofa("bro", "bro", 16, -0.45, { keys: PADBRO, face: [[0, "focus"]] }), sofa("sis", "sis", 13, 0.42, { keys: [[0, "sit", LOOKPHONE]], face: [[0, "neutral"]] }, phoneR)],
    props: [F.prop("pad", F.buildPad(), (t) => [CX, 0.38 + MASH(t), -0.2], [0.5, 0, 0], 1.15), F.prop("padb", F.buildPad(), [CX - 0.45, 0.98, -1.5], [0.4, 0, 0]), F.cable("cable", [[CX, 0.37, -0.12], [CX + 0.1, 0.12, 0.02], [CX + 0.38, 0.02, 0.02], [CX + 0.52, 0.02, 0.3], [CX + 0.3, 0.02, 0.52], [CX + 0.05, 0.02, 0.5], [CX - 0.12, 0.02, 0.5]])],
    ov: hook("IT'S NOT", "PLUGGED IN", 4.2) }) },
  { line: 1, make: (r) => ({ set: "livingroom", light: AM, focus: [CX, 1, -1.8], cam: push([CX, 1.45, 0.7], [CX, 1.02, -1.95], 46), update: NOTREE,
    actors: [sofa("bro", "bro", 16, -0.34, { keys: [[0, "sit", PADBRO[0][2]], [r(1, 5) - 0.1, "sit", { sR: [-1.5, 0, 0], eR: [-1.0, 0, 0], sL: [-0.62, 0, 0.3], eL: [-1.15, 0, 0] }]], face: [[0, "focus"], [r(1, 5) - 0.1, "smug"]], talk: [[r(1, 5), r(1, 7) + 0.5]], look: (t: number) => [0, 0.25 * ease(t, r(1, 5) - 0.2, r(1, 5))] }), sofa("sis", "sis", 13, 0.36, { keys: [[0, "sit", LOOKPHONE]], face: [[0, "neutral"], [r(1, 8), "grin"]] }, phoneR)],
    ov: age(6) }) },
  { line: 2, make: (r) => ({ set: "bedroom", light: AM, focus: [0.3, 0.8, -0.3], cam: push([0.2, 1.15, 2.2], [0.16, 0.86, -0.3], 50, 0.06), update: (h) => { h.winMat.color.setHex(0xcfe4f8); },
    actors: [max({ x: 0.3, z: -0.3, yaw: 0.05 }, { keys: [[0, "stand", { sL: [0, 0, -0.9], sR: [0, 0, 0.9] }], [r(2, 5), "stand", { sL: [0, 0, -0.35], sR: [0, 0, 0.35] }]], face: [[0, "smile"], [r(2, 5), "worried"]], look: (t) => [0, 0.2 * ease(t, r(2, 5), r(2, 6))] }, { build: F.maxAge(8, F.bigShirt) })],
    ov: age(8, (t) => <F.Label t={t} at={r(2, 5)} cross={r(2, 7)} />) }) },
  { line: 3, make: (r) => ({ set: "kitchen", light: AM, focus: [1.9, 1, 0], cam: push([1.95, 1.55, 2.8], [1.95, 1.12, -0.1], 48), update: F.withBowl,
    actors: [max({ x: 1.55, z: 0.05, yaw: 0.55 }, { keys: [[0, "stand", { sL: [-0.55, 0, 0.28], sR: [-0.55, 0, -0.28], eL: [-1.9, 0, 0], eR: [-1.9, 0, 0] }], [r(3, 12), "stand", UP]], face: [[0, "worried"], [r(3, 12), "grin"]], talk: [[0.7, r(3, 8) + 0.4]] }, { build: F.maxAge(13) }),
      mom({ x: 2.32, z: -0.2, yaw: -0.3 }, { keys: [[0, "stand", LOOKPHONE], [r(3, 12) - 0.2, "stand", { sR: [-1.5, 0, 0.2], eR: [-0.9, 0, 0] }]], face: [[0, "neutral"], [r(3, 12) - 0.2, "smile"]], talk: [[r(3, 12), r(3, 12) + 0.4]] })], ov: age(13) }) },
  { line: 3, word: 13, make: (r) => ({ set: "kitchen", light: AM, focus: [1.9, 1.2, 0], shadow: 3, cam: (t, u, c) => { const p = close({ x: 1.95, z: 0, yaw: 0 }, { dist: 2.0 - 0.45 * ease(t, r(3, 16) - 0.1, r(3, 22)), hy: 1.36, fov: 46 })(t, u, c), k = 0.012 * ease(t, r(3, 21), r(3, 22)); p.pos.x += k * Math.sin(t * 61); p.pos.y += k * Math.sin(t * 53); return p; }, update: F.withBowl,
    actors: [F.actor("sis", F.sib("sis", 19), { x: 1.95, z: 0, yaw: 0 }, { keys: [[0, "stand"], [r(3, 14), "shock"], [r(3, 16), "stand", { sL: [-0.5, 0, -0.7], sR: [-0.5, 0, 0.7], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0], h: [-0.1, 0, 0] }]], face: [[0, "neutral"], [0.12, "shock"]], talk: [[r(3, 16), r(3, 22) + 0.6]] })], ov: (t) => <HUGE t={t} at={r(3, 22)} text="EIGHT!" size={170} /> }) },
  { line: 4, make: (r) => ({ set: "street", light: DAY, focus: [0.1, 1, -1.4], shadow: 5, cam: D([0.15, 1.7, 3.0], [0.15, 1.6, 2.4], [0.15, 1.12, -1.6], 46), update: YARD,
    actors: [max((t) => ({ x: lerp(-0.25, -0.34, ease(t, 0, 1)), z: lerp(-1.3, -0.35, ease(t, 0, 1.2)), yaw: 0.1 }), { keys: st(HOLD2), walk: [[0, 1.2]], face: [[0, "smile"], [r(4, 6), "worried"]], look: (t) => [0.55 * ease(t, r(4, 5), r(4, 7)), 0] }),
      mom({ x: 0.42, z: -1.8, yaw: -0.1, y: 0.29 }, { keys: [[0, "wave"], [r(4, 5), "handsMouth"]], face: [[0, "smile"], [r(4, 5), "sad"]], shake: [[r(4, 5), 99]], look: (t) => [0, 0.1 * Math.sin(t * 13) * ease(t, r(4, 6), r(4, 7))] })],
    props: [F.lawn(), { ...F.tears({ x: 0.42, y: 1.74, z: -1.8 }), update: (g, t) => { F.tears({ x: 0.42, y: 1.74, z: -1.8 }).update!(g, t); g.visible = t > r(4, 6); } }, { ...keepBox(() => ({ p: [0, 0, 0] })), update: (o, t) => { o.position.set(lerp(-0.25, -0.34, ease(t, 0, 1)) + 0.05, 1.0, lerp(-1.3, -0.35, ease(t, 0, 1.2)) + 0.46); } }], ov: age(19) }) },
  { line: 4, word: 11, make: () => ({ set: "bedroom", light: AM, focus: [0.2, 1, -0.4], cam: push([0.12, 1.6, 2.85], [0.12, 1.15, -0.4], 53, 0.05), update: (h) => { h.winMat.color.setHex(0xcfe4f8); },
    actors: [mom({ x: 0.45, z: -0.1, yaw: -0.15 }, { keys: st({ sL: [-1.25, 0, -0.15], sR: [-1.25, 0, 0.15], eL: [-0.3, 0, 0], eR: [-0.3, 0, 0] }), face: [[0, "grin"]] }), F.actor("bro", F.sib("bro", 19), { x: -0.3, z: -0.75, yaw: 0.35 }, { keys: st(HOLD2), face: [[0, "sad"]], look: () => [0.3, 0] })],
    props: [F.prop("tape", F.tape, [0.38, 1.12, 0.45], [0, -0.15, 0.03], 0.85), keepBox(() => ({ p: [-0.14, 1.0, -0.32], ry: 0.35 }), 0.9)], ov: (t) => <HUGE t={t} at={0.35} text={"WHEN BEN LEFT"} size={92} /> }) },
  { line: 5, make: () => ({ set: "kitchen", light: AM, focus: [1.9, 1.2, 0], shadow: 3, cam: close({ x: 1.95, z: 0, yaw: 0 }, { dist: 2.1, hy: 1.34, fov: 46 }), update: F.withBowl,
    actors: [max({ x: 1.95, z: 0, yaw: 0 }, { keys: [[0, "armsCross"]], face: [[0, "smug"]] }, { build: F.maxAge(19, F.surgeon) })], ov: age(40) }) },
  { line: 5, word: 5, make: (r) => ({ set: "kitchen", light: AM, focus: [0.3, 1, -0.6], cam: push([0.35, 1.8, 1.65], [0.4, 1.08, -0.7], 50), update: F.clearTable,
    actors: [max({ x: 0.12, z: -1.05, yaw: 0.05 }, { keys: [[0, "sit", { sL: [-0.35, 0, -0.15], sR: [-0.35, 0, 0.1] }]], face: [[0, "smile"], [r(5, 9), "focus"], [r(5, 12), "worried"]], look: (t) => [0.4 * ease(t, r(5, 9), r(5, 10)), 0.2 * ease(t, r(5, 10), r(5, 11))] }, { build: F.maxAge(19, F.surgeon) }),
      F.actor("sis", F.sib("sis", 40, F.knife), (t) => ({ x: lerp(1.5, 0.78, ease(t, r(5, 7) - 0.4, r(5, 8))), z: -0.95, yaw: -0.65 }), { keys: [[0, "stand"], [r(5, 9) - 0.2, "stand", { sR: [-1.05, 0, -0.25], eR: [-0.35, 0, 0], h: [0.3, 0, 0], rx: 0.12 }]], write: [[r(5, 10) - 0.2, 99]], walk: [[0, r(5, 8)]], face: [[0, "smile"]] })],
    props: [F.plate((t) => clamp01((t - r(5, 10)) / 1.1), [0.28, 0.79, -0.42])], ov: (t) => <F.Age t={t + 1} n={40} /> }) },
  { line: 6, make: (r) => ({ set: "livingroom", light: SOFT, focus: [CX, 1, -1.7], cam: push([CX, 1.5, 0.95], [CX, 1.05, -1.9], 46), update: NOTREE,
    actors: [old({ x: CX + 0.38, z: -1.95, yaw: -0.15 }, { keys: [[0, "sit"], [r(6, 7), "sit", { sL: [-0.75, 0, 0.1], sR: [-0.75, 0, -0.3], eL: [-0.95, 0, 0], eR: [-0.95, 0, 0] }]], face: [[0, "smile"], [r(6, 7), "awe"], [r(6, 10), "grin"]], look: (t) => [-0.25, 0.25 * ease(t, r(6, 7), r(6, 8))] }),
      sofa("bro", "bro", 75, -0.4, { keys: [[0, "sit"], [r(6, 3) - 0.1, "sit", { sR: [-1.0, 0, 0.35], eR: [-0.35, 0, 0] }], [r(6, 8), "sit"]], face: [[0, "smile"], [r(6, 8), "grin"]], talk: [[r(6, 8), r(6, 11) + 0.3]], look: () => [0.35, 0] })],
    props: [F.prop("pad", F.buildPad(true), (t) => { const k = ease(t, r(6, 3), r(6, 7)); return [CX + lerp(-0.2, 0.33, k), lerp(0.9, 0.97, k), lerp(-1.4, -1.45, k)]; }, [0.5, 0, 0], 1.2), F.cable("cable", [[CX + 0.33, 0.95, -1.36], [CX + 0.36, 0.6, -1.2], [CX + 0.42, 0.1, -1.0], [CX + 0.2, 0.02, -0.5], [CX + 0.1, 0.02, 0.6]], false)].map((p) => (p.id === "cable" ? { ...p, update: (o: THREE.Object3D, t: number) => { o.visible = t >= r(6, 7); } } : p)), ov: age(70) }) },
  { line: 7, make: (r) => ({ set: "livingroom", light: SOFT, focus: [0.4, 0.8, -1.2], shadow: 3, cam: push([0.4, 1.1, 1.6], [0.4, 0.84, -1.4], 52, 0.08), update: NOTREE, props: [F.gameTv([0.4, 0, -1.4], (t) => t > r(7, 4) - 0.05)], ov: (t) => (t < r(7, 4) - 0.05 ? <HUGE t={t % 0.45} at={0} text={`${Math.max(1, 3 - Math.floor(t / 0.45))}`} size={230} /> : null) }) },
  { line: 8, make: (r) => ({ set: "livingroom", light: SOFT, focus: [CX, 1, -1.7], cam: push([CX, 1.48, 1.0], [CX, 1.12, -1.9], 52, 0.06), update: NOTREE,
    actors: [old({ x: CX + 0.38, z: -1.95, yaw: -0.1 }, { blend: 0.2, keys: [[0, "sit", { ...F.PADHOLD, hL: [-1.5, 0, -0.05] } as any], [r(8, 2), "sit", { sL: [-2.7, 0, 0.05], eL: [-0.15, 0, 0], sR: [-0.62, 0, -0.3], eR: [-1.15, 0, 0] }], [r(8, 5) - 0.1, "sit", { sL: [-0.62, 0, 0.3], sR: [-0.62, 0, -0.3], eL: [-1.15, 0, 0], eR: [-1.15, 0, 0] }]], face: [[0, "focus"], [r(8, 2), "smug"], [r(8, 5) - 0.1, "grin"]] }),
      sofa("bro", "bro", 75, -0.4, { keys: PADBRO, face: [[0, "smile"], [r(8, 2) + 0.2, "shock"], [r(8, 5), "grin"]], look: (t: number) => [0.4 * (1 - ease(t, r(8, 5), r(8, 5) + 0.3)), 0] })],
    props: [F.prop("pad", F.buildPad(), [CX + 0.34, 0.97, -1.47], [0.45, 0, 0], 1.15), F.prop("padb", F.buildPad(), [CX - 0.4, 0.97, -1.47], [0.45, 0, 0], 1.15),
      { ...F.cable("cable", [[0, 0, 0], [0.05, -0.15, 0.05], [-0.04, -0.32, 0.03], [0.02, -0.46, 0]]), update: (o, t) => { const k = ease(t, r(8, 2), r(8, 2) + 0.2); o.visible = t > r(8, 2) && t < r(8, 5); o.position.set(CX + 0.07, 1.05 + 0.85 * k, -1.62); o.rotation.z = 0.25 * Math.sin(t * 9); } }],
    ov: (t) => <F.EndQ t={t} at={r(8, 5) - 0.1} text={Q} /> }) },
];
export const SHORTS2: VMake[][] = [S5, S6, S7, S8];
