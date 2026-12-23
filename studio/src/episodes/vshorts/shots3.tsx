/**
 * Shot lists for the vertical Shorts, batch 3 "New Year" (script: Shorts_Vertical_Batch3_Scripts.md).
 * S9 only child · S10 the text · S11 the resolution · S12 midnight. Same rules as shots.tsx: every cut hangs on a script word.
 */
import React from "react";
import * as THREE from "three";
import { handheld } from "../../lib/camera/rig";
import { lerp, clamp01 } from "../../lib/util/random";
import type { Pose } from "../v04/anim";
import { twinkle } from "../v07/world";
import { phoneR } from "../v07/people";
import { AM, SOFT, DAY, PI, D, ease, push, close, st, HOLD2, PHONE, LOOKPHONE, max, old, mom, keepBox, momPhone, maxPhone, HUGE, hook, type At, type VActor, type VDef, type VMake } from "./kit";
import * as F from "./family";
import * as N from "./newyear";

const Q = "WHICH ONE\nARE YOU?";
const UP: Partial<Pose> = { sL: [-2.8, 0, -0.35], sR: [-2.8, 0, 0.35], eL: [-0.2, 0, 0], eR: [-0.2, 0, 0], h: [-0.1, 0, 0] };
const hop = (t: number, at: number, h = 0.18) => (t < at ? 0 : h * Math.abs(Math.sin(PI * ((t - at) / 0.42))));
const age = (n: number, more?: (t: number) => React.ReactNode) => (t: number) => <><F.Age t={t} n={n} />{more?.(t)}</>;
const again = (n: number, more?: (t: number) => React.ReactNode) => (t: number) => <><F.Age t={t + 1} n={n} />{more?.(t)}</>;
const DAYROOM = (h: Record<string, any>, t: number) => F.living(h, t);
const NIGHTROOM = (h: Record<string, any>, t: number) => F.living(h, t, false, true);
const PARTY = (h: Record<string, any>, t: number) => { F.living(h, t, true, true); twinkle(h.bulbs, t); };
const BARE = (h: Record<string, any>, t: number) => F.street(h, t, { bare: true });
const DARKBARE = (h: Record<string, any>, t: number) => F.street(h, t, { bare: true, on: false });

// =================================================================== S9 · THE ONLY CHILD
const LEGS: Partial<Pose> = { hL: [-1.45, 0, -0.1], hR: [-1.45, 0, 0.1], kL: [0.25, 0, 0], kR: [0.25, 0, 0], y: -0.21, sL: [-0.7, 0, 0.1], sR: [-0.7, 0, -0.1], eL: [-0.5, 0, 0], eR: [-0.5, 0, 0] };
/** a rider on the plank: s = body scale */
const ride = (u: number, a: (t: number) => number, s: number, yaw: number, dy = 0) => (t: number): At => { const p = N.onPlank(u, a(t)); return { x: p[0], y: p[1] - 0.53 * s + 0.03 + dy, z: 0.02, yaw }; };
const S6K = F.AGES[6][0], TOY = (t: number) => 0.27 * Math.sin(t * 2.9 + 0.2);
const LOWOLD = -0.3;
const S9: VMake[] = [
  { line: 0, make: () => ({ set: "street", light: F.SUMMER, focus: [0, 0.8, 0], shadow: 5, cam: handheld(D([0, 1.45, 5.15], [0, 1.35, 4.75], [0, 1.02, 0], 48), 0.01, 3), update: BARE,
    actors: [max(ride(N.SEAT_L, TOY, S6K, -0.45), { keys: st(LEGS), face: [[0, "grin"], [2.6, "smile"], [4.2, "grin"]], look: (t) => [-0.3 * ease(t, 2.4, 2.8), 0] }, { build: F.maxAge(6) })],
    props: [N.playground(), N.seesaw(TOY), F.prop("sack", N.sack, (t) => { const p = N.onPlank(-N.SEAT_L, TOY(t)); return [p[0], p[1] + 0.05 * Math.max(0, Math.sin(t * 2.9 - 1.2)), 0]; }, (t) => [0, 0.25, 0.6 * TOY(t)], 1.12)], ov: hook("HIS SEESAW", "PARTNER", 3.6) }) },
  { line: 1, make: (r) => ({ set: "livingroom", light: AM, focus: [0.4, 0.8, -0.3], cam: D([0.4, 1.4, 2.7], [0.4, 1.3, 2.35], [0.4, 0.86, -0.3], 48), update: DAYROOM,
    actors: [max({ x: 0.05, z: -0.1, yaw: 0.2 }, { blend: 0.14, keys: [[0, "stand", UP], [r(1, 3), "stand", { sR: [-1.2, 0, 0.7], eR: [-0.1, 0, 0] }], [r(1, 5) + 0.1, "shock"], [r(1, 7) - 0.1, "point", { sR: [-1.45, 0, 0.75], eR: [-0.05, 0, 0] }]], face: [[0, "grin"], [r(1, 5), "shock"], [r(1, 7), "focus"]], talk: [[r(1, 7), r(1, 9) + 0.3]] }, { build: F.maxAge(8) })],
    props: [F.prop("table", F.sideTable, [0.72, 0, -0.3]), F.prop("lamp", F.tableLamp, (t) => { const u = clamp01((t - r(1, 3) - 0.12) / 0.34); return [0.72 + 0.26 * u, 0.6 - 0.6 * u * u, -0.3 + 0.15 * u]; }, (t) => [0, 0, -1.9 * clamp01((t - r(1, 3) - 0.12) / 0.34)], 1, (t) => t < r(1, 3) + 0.46), F.shards([0.98, 0.02, -0.12], r(1, 3) + 0.46)], ov: age(8) }) },
  { line: 1, word: 10, off: -0.15, make: (r) => ({ set: "livingroom", light: AM, focus: [0.3, 1, -0.3], cam: push([0.42, 1.5, 2.45], [0.42, 1.1, -0.3], 48, 0.06), update: DAYROOM,
    actors: [max({ x: 0.08, z: 0.1, yaw: 0.2 }, { keys: [[0, "point", { sR: [-1.45, 0, 0.9], eR: [-0.05, 0, 0] }], [r(1, 13), "stand"]], face: [[0, "grin"], [r(1, 11), "worried"]] }, { build: F.maxAge(8) }),
      mom({ x: 0.92, z: -0.25, yaw: -0.4 }, { keys: [[0, "hipsHands"]], face: [[0, "focus"]], look: (t) => [0.55 * (1 - ease(t, r(1, 11), r(1, 12))) - 0.15, 0.2] })], ov: again(8, (t) => <HUGE t={t} at={r(1, 14)} text="NO DOG" y={390} size={120} />) }) },
  { line: 2, make: (r) => ({ set: "livingroom", light: AM, focus: [0.3, 0.8, -0.5], shadow: 4, cam: D([0.3, 2.0, 3.5], [0.3, 1.92, 3.1], [0.3, 1.02, -0.5], 50), update: DAYROOM,
    actors: N.SEATS.map((s, i) => max((t) => ({ ...s, y: F.seatY(10) + (t < (i === 1 ? -1 : r(2, 9) + 0.1 + [0, 0, 0.36, 0.72][i]) ? -60 : 0) }), { seed: i + 2, keys: [[0, "sit", { sL: [-0.75, 0, 0.05], sR: [-0.75, 0, -0.05], eL: [-0.85, 0, 0], eR: [-0.85, 0, 0] }]], face: [[0, (["smug", "smile", "focus", "grin"] as const)[i]]], look: (t) => [0.3 * Math.sin(t * 1.7 + i * 2), 0.1] }, { id: "max" + i, build: F.maxAge(10, N.hatOf(i)) })),
    props: [F.prop("gt", N.gameTable, N.GT)], ov: age(11) }) },
  { line: 2, word: 13, off: -0.05, make: (r) => ({ set: "livingroom", light: AM, focus: [0.3, 1, -1.1], shadow: 3, cam: push([0.3, 1.45, 0.95], [0.3, 1.05, -1.2], 48, 0.07), update: DAYROOM,
    actors: [max({ x: 0.3, z: -1.2, yaw: 0, y: F.seatY(10) }, { keys: [[0, "sit", { sL: [-0.85, 0, 0.3], sR: [-0.85, 0, -0.3], eL: [-1.9, 0, 0], eR: [-1.9, 0, 0] }]], face: [[0, "worried"], [r(2, 17), "sad"]] }, { build: F.maxAge(10, N.hatOf(1)) })], props: [F.prop("gt", N.gameTable, N.GT)], ov: again(11, (t) => <HUGE t={t} at={r(2, 17)} text={"4TH PLACE"} y={390} size={118} />) }) },
  { line: 3, make: (r) => ({ set: "livingroom", light: N.DIM, focus: [0.4, 1, 0], cam: D([0.42, 1.6, 2.75], [0.42, 1.55, 2.5], [0.42, 1.16, -0.2], 48), update: NIGHTROOM,
    actors: [max((t) => ({ x: lerp(1.35, 0.35, ease(t, 0, 2.2)), z: 0, yaw: lerp(-0.9, -0.15, ease(t, 1.9, 2.4)) }), { rate: 0.7, keys: st({ sL: [-0.7, 0, 0.1], sR: [-0.7, 0, -0.1], eL: [-1.5, 0, 0], eR: [-1.5, 0, 0], rx: 0.1 }), walk: [[0, 2.1]], face: [[0, "focus"], [r(3, 7), "worried"]], look: (t: number) => [0.35 * Math.sin(t * 2.2), 0] } as any, { build: F.maxAge(16) })], ov: age(16, (t) => <F.Stamp t={t} at={r(3, 5)} text="11:01 PM" />) }) },
  { line: 3, word: 8, off: -0.05, make: (r) => ({ set: "livingroom", light: SOFT, focus: [-0.6, 1, -1.9], cam: push([-0.56, 1.5, 1.15], [-0.58, 1.1, -1.95], 50, 0.06), update: NIGHTROOM,
    actors: [mom({ x: -0.98, z: -1.95, yaw: 0.12 }, { keys: [[0, "sit", { sL: [-0.5, 0, 0.32], sR: [-0.5, 0, -0.32], eL: [-1.75, 0, 0], eR: [-1.75, 0, 0] }]], face: [[0, "focus"], [r(3, 15), "sad"]] }), N.who("gran", F.gran0, { x: -0.18, z: -1.95, yaw: -0.12 }, { keys: [[0, "sit"]], face: [[0, "worried"], [r(3, 15), "smile"]] })], ov: again(16, (t) => <HUGE t={t} at={0.12} text={"EVERYBODY"} y={390} size={118} />) }) },
  { line: 4, make: () => ({ set: "street", light: DAY, focus: [0.1, 1, -1], shadow: 5, cam: D([0.12, 1.65, 3.2], [0.12, 1.55, 2.75], [0.12, 1.12, -1.2], 46), update: (h, t) => F.street(h, t, { snow: false, on: true, fairy: false }),
    actors: [max((t) => ({ x: -0.28, z: lerp(-1.3, -0.5, ease(t, 0, 2.0)), yaw: 0.1 }), { keys: st(HOLD2), walk: [[0, 1.5]], face: [[0, "smile"]] }), mom({ x: 0.5, z: -1.8, yaw: -0.15, y: 0.29 }, { keys: [[0, "wave"]], face: [[0, "smile"], [1.2, "sad"]], look: () => [-0.2, 0] })],
    props: [F.lawn(), { ...keepBox(() => ({ p: [0, 0, 0] })), update: (o, t) => o.position.set(-0.24, 1.0, lerp(-1.3, -0.5, ease(t, 0, 2.0)) + 0.46) }], ov: age(19) }) },
  { line: 4, word: 5, make: (r) => ({ set: "kitchen", light: AM, focus: [0.3, 1, -0.6], cam: push([0.3, 1.95, 1.75], [0.3, 1.12, -0.7], 50, 0.08), update: F.clearTable,
    actors: [mom({ x: 0.3, z: -1.12, yaw: 0 }, { blend: 0.3, keys: [[0, "stand", { ...HOLD2, h: [0.2, 0, 0] }], [r(4, 9) - 0.1, "stand", { sL: [-0.95, 0, 0.12], sR: [-0.95, 0, -0.12], eL: [-0.35, 0, 0], eR: [-0.35, 0, 0], h: [0.35, 0, 0], rx: 0.1 }]], face: [[0, "smile"], [r(4, 10) + 0.1, "sad"]] })],
    props: [F.prop("p1", N.plateSet, [0.0, 0.79, -0.52]), F.prop("p2", N.plateSet, (t) => [0.27, lerp(1.0, 0.79, ease(t, r(4, 8), r(4, 10) - 0.05)), lerp(-0.6, -0.12, ease(t, r(4, 8), r(4, 10)))])], ov: again(19) }) },
  { line: 5, make: (r) => ({ set: "bedroom", light: AM, focus: [0.3, 1.2, -0.4], shadow: 3, cam: close({ x: 0.3, z: -0.4, yaw: 0 }, { dist: 2.05, hy: 1.4, fov: 47 }),
    actors: [max({ x: 0.3, z: -0.4, yaw: 0.05 }, { keys: [[0, "stand", PHONE], [r(5, 8), "stand", { ...PHONE, sL: [-2.8, 0, -0.35], eL: [-0.4, 0, 0] }]], face: [[0, "neutral"], [r(5, 3), "awe"], [r(5, 8), "grin"]] }, { build: maxPhone })], ov: age(40, (t) => <HUGE t={t} at={r(5, 8)} text={"FAVORITE!"} y={390} size={118} />) }) },
  { line: 6, make: (r) => ({ set: "bedroom", light: AM, focus: [0.3, 1.2, -0.4], shadow: 3, cam: close({ x: 0.3, z: -0.4, yaw: 0 }, { dist: 1.75, hy: 1.4, fov: 46 }),
    actors: [max({ x: 0.3, z: -0.4, yaw: 0.05 }, { keys: st(PHONE), face: [[0, "smug"], [r(6, 4) + 0.4, "confused"]], talk: [[0, r(6, 4) + 0.35]] }, { build: maxPhone })], ov: again(40) }) },
  { line: 6, word: 5, off: -0.2, make: (r) => ({ set: "kitchen", light: AM, focus: [0.4, 1, -0.6], cam: push([0.38, 1.6, 1.75], [0.38, 1.18, -0.7], 50, 0.09), update: F.clearTable,
    actors: [mom({ x: 0.72, z: -1.1, yaw: -0.2 }, { keys: st({ ...PHONE, sL: [-0.7, 0, 0.35], eL: [-0.5, 0, 0] }), face: [[0, "smile"], [r(6, 6) + 0.4, "smug"]], talk: [[r(6, 5), r(6, 6) + 0.4]], look: (t) => [-0.35 * ease(t, 0.1, 0.4), 0.05] }, { build: momPhone })], props: [F.prop("sack", N.sack, [0.08, 0.775, -0.5], [0, 0.12, 0], 0.98)], ov: again(40) }) },
  { line: 7, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0, 0.8, 0], shadow: 5, cam: D([0, 1.45, 5.15], [0.25, 1.3, 4.0], [0, 1.02, 0], 48, [0.38, 0.95, 0]), update: BARE,
    actors: [old(ride(N.SEAT_L, () => LOWOLD, 1, -0.4), { keys: st(LEGS), face: [[0, "smile"], [r(7, 8), "worried"], [r(7, 11), "sad"]], look: (t) => [-0.45 * ease(t, r(7, 8) - 0.2, r(7, 9)), 0] })], props: [N.playground(), N.seesaw(() => LOWOLD)], ov: age(70) }) },
  { line: 8, make: (r) => { const at = [r(8, 1), r(8, 2) + 0.05, r(8, 3), r(8, 5)], up = r(8, 8) - 0.15; const a = (t: number) => { const wob = at.reduce((q, x) => q + 0.05 * clamp01((t - x) / 0.12), 0); return t < up ? LOWOLD + wob : lerp(LOWOLD + 0.2, 0.31, ease(t, up, up + 0.45)) - 0.05 * Math.exp(-3 * Math.max(0, t - up - 0.45)) * Math.sin((t - up - 0.45) * 12) * (t > up + 0.45 ? 1 : 0); };
      const U = [-0.98, -0.68, -0.38, -0.7];
      return { set: "street", light: F.SUMMER, focus: [0, 0.9, 0], shadow: 5, cam: D([0, 1.5, 5.15], [0, 1.55, 4.95], [0, 1.08, 0], 48), update: BARE,
        actors: [old((t) => { const p = ride(N.SEAT_L, a, 1, -0.4)(t); return { ...p, y: p.y! + 0.28 * Math.sin(PI * clamp01((t - up - 0.32) / 0.5)) }; }, { blend: 0.15, keys: [[0, "stand", LEGS], [up + 0.15, "stand", { ...LEGS, sL: UP.sL, sR: UP.sR, eL: UP.eL, eR: UP.eR }]], face: [[0, "sad"], [at[0], "awe"], [up, "shock"], [up + 0.8, "grin"]], look: (t) => [-0.4 * (1 - ease(t, up, up + 0.3)), 0] }),
          ...U.map((u, i): VActor => { const sc = F.AGES[6][0], top = i === 3 ? 0.68 : 0, seat = ride(u, a, sc, 0.4 - i * 0.12, top); return N.who("k" + i, N.grandkid(i), (t) => { const p = seat(t), k = clamp01((t - at[i] + 0.22) / 0.26); return { ...p, y: t < at[i] - 0.22 ? -60 : p.y! + (1 - k) * 0.5 + 0.1 * Math.sin(PI * k), z: p.z! + (i === 3 ? -0.05 : 0) }; }, { blend: 0.15, keys: [[0, "stand", LEGS], [up, "stand", { ...LEGS, sL: UP.sL, sR: UP.sR, eL: UP.eL, eR: UP.eR }]], face: [[0, "grin"]] }); })],
        props: [N.playground(), N.seesaw(a)], ov: (t) => <F.EndQ t={t} at={r(8, 10) + 0.35} text={Q} /> }; } },
];

// =================================================================== S10 · THE TEXT
const M0: At = { x: 0.95, z: -0.5, yaw: 0 };
const WIN: [number, number, number] = [1.9, 1.5, -2.9];
const HOLE: [number, number, number] = [1.62, 1.62, -2.84];
const S10: VMake[] = [
  { line: 0, make: (r) => ({ set: "livingroom", light: N.ROOM, focus: [0.95, 1.2, -0.5], shadow: 3, cam: push([1.0, 1.55, 1.75], [1.02, 1.5, -0.5], 48, 0.1), update: NIGHTROOM,
    actors: [max(M0, { keys: st(LOOKPHONE), face: [[0, "neutral"], [0.3, "confused"], [r(0, 8), "shock"]] }, { build: maxPhone })], ov: (t) => <N.Chat t={t} date={false} msgs={[{ at: 0.0, text: "FROM: ME", out: r(0, 8) - 0.05 }, { at: r(0, 8) - 0.05, text: "DUCK" }]} size={130} /> }) },
  { line: 1, make: (r) => ({ set: "livingroom", light: N.ROOM, focus: [1.1, 1, -0.6], shadow: 4, cam: handheld(D([1.2, 1.5, 2.5], [1.2, 1.4, 2.25], [1.25, 1.08, -0.8], 50), 0.012, 3), update: NIGHTROOM,
    actors: [max(M0, { blend: 0.12, keys: [[0, "stand", LOOKPHONE], [r(1, 1) - 0.05, "stand", N.CROUCH]], face: [[0, "confused"], [r(1, 1), "shock"]] }, { build: maxPhone })],
    props: [N.hole(HOLE, r(1, 4)), N.glass(WIN, r(1, 4)), N.snowball((t) => { const u = (t - r(1, 4) + 0.12) / 0.5; return u < 0 || u > 1.6 ? null : [lerp(1.9, 0.95, u), 1.5 + 0.35 * Math.sin(PI * Math.min(1, u)) - 0.1 * u, lerp(-3.0, 0.4, u)]; }, 1.25)] }) },
  { line: 2, make: (r) => ({ set: "livingroom", light: N.ROOM, focus: [0.95, 1, -0.5], shadow: 3, cam: push([0.98, 1.55, 1.75], [0.98, 1.52, -0.5], 50, 0.05), update: NIGHTROOM,
    props: [N.hole(HOLE)], actors: [max(M0, { blend: 0.4, keys: [[0, "stand", { ...N.CROUCH, sL: [-0.1, 0, -0.1], eL: [-0.4, 0, 0], sR: LOOKPHONE.sR, eR: LOOKPHONE.eR }], [0.5, "stand", LOOKPHONE]], face: [[0, "shock"], [1.0, "awe"], [r(2, 6), "confused"]] }, { build: maxPhone })], ov: (t) => <N.Chat t={t} msgs={[{ at: 0.1, text: "It's you." }, { at: r(2, 6) - 0.1, text: "Step left." }]} /> }) },
  { line: 2, word: 8, off: -0.05, make: (r) => { const land = r(2, 14) - 0.1, fall = 0.68; return { set: "livingroom", light: N.ROOM, focus: [0.8, 1, -0.5], shadow: 4, cam: (t, u, c) => { const p = D([0.95, 1.75, 3.0], [0.95, 1.65, 2.8], [0.95, 1.08, -0.5], 52)(t, u, c), k = t > land ? 0.05 * Math.exp(-6 * (t - land)) : 0; p.pos.y += k * Math.sin(t * 60); p.pos.x += k * Math.sin(t * 47); return p; }, update: NIGHTROOM,
    actors: [max((t) => ({ x: lerp(0.55, 1.35, ease(t, 0.1, 0.9)), z: -0.5, yaw: 0, y: t > land ? 0.12 * Math.sin(PI * clamp01((t - land) / 0.25)) : 0 }), { blend: 0.12, keys: [[0, "stand", LOOKPHONE], [land + 0.02, "shock"]], walk: [[0.1, 0.8]], face: [[0, "confused"], [land, "shock"]], look: (t) => [-0.6 * ease(t, land, land + 0.2), 0.3 * ease(t, land, land + 0.2)] }, { build: maxPhone })],
    props: [N.hole(HOLE), N.fan([0.45, 2.5, -0.45], land - fall)] }; } },
  { line: 3, make: (r) => ({ set: "livingroom", light: N.ROOM, focus: [0.95, 1, -0.5], shadow: 3, cam: push([0.95, 1.6, 1.8], [0.95, 1.42, -0.5], 50, 0.05), update: NIGHTROOM,
    actors: [max(M0, { blend: 0.25, keys: [[0, "stand", { ...LOOKPHONE, sL: [-1.15, 0, 0.42], eL: [-1.75, 0, 0] }], [r(3, 5), "stand", { ...LOOKPHONE, sL: [-0.9, 0, -0.1], eL: [-0.35, 0, 0] }]], face: [[0, "awe"], [r(3, 3), "shock"], [r(3, 6), "worried"]], look: (t) => [-0.25 * ease(t, r(3, 4), r(3, 5)), 0] }, { build: maxPhone })],
    props: [N.hole(HOLE), F.prop("table", F.sideTable, [0.68, 0.12, 0.02]), F.prop("plate", N.shrimpPlate, [0.68, 0.735, 0.02]), F.prop("sh", N.shrimp, (t) => { const k = ease(t, r(3, 5), r(3, 7)); return [lerp(0.9, 0.72, k), lerp(1.36, 0.82, k), lerp(-0.12, 0.05, k)]; }, [0, 0, 0.5], 1.25)], ov: (t) => <N.Chat t={t} msgs={[{ at: 0.02, text: "Don't eat the shrimp." }]} size={78} /> }) },
  { line: 4, make: (r) => ({ set: "livingroom", light: N.ROOM, focus: [0.95, 1.2, -0.5], shadow: 3, cam: push([0.98, 1.55, 1.8], [0.98, 1.56, -0.5], 50, 0.06), update: NIGHTROOM,
    props: [N.hole(HOLE)], actors: [max(M0, { keys: [[0, "stand", LOOKPHONE], [r(4, 5), "stand", { ...LOOKPHONE, sL: [-0.85, 0, 0.18], eL: [-1.25, 0, 0] }]], face: [[0, "neutral"], [r(4, 4), "worried"], [r(4, 9), "sad"]], write: [[r(4, 5), r(4, 11)]] }, { build: maxPhone })], ov: (t) => <N.Chat t={t} msgs={[{ at: r(4, 3) - 0.05, text: "Call Mom." }, { at: r(4, 7) - 0.05, text: "Why?", me: true, out: r(4, 8) - 0.05 }, { at: r(4, 8) - 0.05, text: "Why? What happens to her?", me: true }]} size={78} /> }) },
  { line: 5, make: () => ({ set: "livingroom", light: N.DIM, focus: [0.95, 1.3, -0.5], shadow: 2, cam: D([0.97, 1.5, 1.45], [0.96, 1.48, 1.15], [0.96, 1.42, -0.5], 48), update: NIGHTROOM,
    props: [N.hole(HOLE)], actors: [max(M0, { keys: st({ ...LOOKPHONE, h: [0.12, 0, 0] }), face: [[0, "sad"]] }, { build: maxPhone })], ov: (t) => <N.Chat t={t + 1} msgs={[{ at: 0, text: "", dots: true }]} date={false} /> }) },
  { line: 6, make: (r) => ({ set: "livingroom", light: N.ROOM, focus: [0.95, 1.2, -0.5], shadow: 3, cam: push([0.97, 1.55, 1.9], [0.97, 1.64, -0.5], 50, 0.05), update: NIGHTROOM,
    props: [N.hole(HOLE)], actors: [max(M0, { keys: st(LOOKPHONE), face: [[0, "awe"], [r(6, 2), "neutral"], [r(6, 6), "sad"]] }, { build: maxPhone })], ov: (t) => <N.Chat t={t} msgs={[{ at: 0.02, text: "Nothing happens." }, { at: r(6, 2) - 0.05, text: "You just keep saying tomorrow." }, { at: r(6, 7) - 0.05, text: "I'm still saying it." }]} date={false} size={72} y={110} /> }) },
  { line: 7, make: () => ({ set: "livingroom", light: N.ROOM, focus: [0.95, 1.2, -0.5], shadow: 3, cam: close({ x: 0.95, z: -0.5, yaw: 0 }, { dist: 1.75, hy: 1.38, fov: 46 }), update: NIGHTROOM, props: [N.hole(HOLE)], actors: [max(M0, { keys: st(PHONE), face: [[0, "worried"]] }, { build: maxPhone })] }) },
  { line: 7, word: 3, make: (r) => ({ set: "kitchen", light: AM, focus: [1.95, 1.2, 0], shadow: 3, cam: push([1.98, 1.6, 2.1], [1.98, 1.3, 0], 48, 0.07), update: F.withBowl,
    actors: [mom((t) => ({ x: 1.95, z: 0, yaw: 0.05, y: 0.5 * hop(t, r(7, 5), 0.12) * (t < r(7, 5) + 0.84 ? 1 : 0) }), { blend: 0.12, keys: [[0, "stand", LOOKPHONE], [r(7, 4), "stand", PHONE]], face: [[0, "awe"], [r(7, 5), "grin"]], talk: [[r(7, 7), 99]] }, { build: momPhone })] }) },
  { line: 8, make: (r) => ({ set: "livingroom", light: N.ROOM, focus: [0.95, 1.2, -0.5], shadow: 3, cam: push([1.05, 1.55, 1.9], [1.07, 1.54, -0.5], 50, 0.05), update: NIGHTROOM,
    actors: [max(M0, { blend: 0.2, keys: [[0, "stand", PHONE], [r(8, 3), "stand", LOOKPHONE]], face: [[0, "grin"], [r(8, 3), "confused"], [r(8, 7), "smile"], [r(8, 9), "shock"]] }, { build: maxPhone })],
    props: [N.hole(HOLE), N.snowball((t) => { const u = (t - r(8, 9) - 0.25) / 0.75; return u < 0 ? null : [lerp(2.0, 1.25, u), lerp(1.75, 1.6, u) , lerp(-3.2, 1.0, u * u)]; }, 1.2)], ov: (t) => <N.Chat t={t} msgs={[{ at: r(8, 7) - 0.05, text: "Thanks." }, { at: r(8, 8) - 0.05, text: "Now duck." }]} size={96} /> }) },
];

// =================================================================== S11 · THE RESOLUTION
const LPHONE: Partial<Pose> = { sL: [-0.3, 0, -0.62], eL: [-2.45, 0, 0], wL: [0, 0, 0.3], h: [0.05, -0.1, 0.1] };
const RT = 2.5, k_ = (a: number) => a * RT;                                    // running Max plays his clip RT times faster
const jog = (t: number) => 0.05 * Math.abs(Math.sin(t * RT * PI * 2));
const runner = (x: number, extra: Partial<Pose>, perf: any, more: ((r: any) => void)[] = [], z = 0): VActor => max((t) => ({ x: x + 0.05 * Math.sin(t * 3), z, yaw: 0, y: 0.05 + jog(t) }), { keys: st({ ...N.RUNARMS, ...extra }), walk: [[-9, 999]], ...perf }, { build: N.maxWith(N.inSocks, ...more), rate: RT });
const HAT = F.partyHat(0xe8b04a);
const STEP: At = { x: 0, z: -1.95, yaw: 0, y: 0.29 };
const S11: VMake[] = [
  { line: 0, make: () => ({ set: "street", light: F.NIGHT, focus: [0, 1, 0], shadow: 6, cam: D([0.15, 1.45, 3.4], [0.15, 1.45, 5.2], [0, 1.2, -1.5], 50, [0, 1.15, 2.2]), update: (h, t) => F.street(h, t, { snow: true, on: true }),
    actors: [max((t) => ({ x: 0, z: -2.6 + 2.1 * t, yaw: 0, y: (-2.6 + 2.1 * t < -1.2 ? 0.29 : 0) + jog(t) }), { keys: st({ ...N.RUNARMS, sL: [-1.2, 0, -0.3], eL: [-1.0, 0, 0] }), walk: [[-9, 999]], face: [[0, "grin"], [k_(1.2), "confused"], [k_(1.9), "shock"]], talk: [[k_(0.8), k_(2.4)]] }, { build: N.maxWith(N.inSocks, HAT, N.cup), rate: RT })], ov: hook("HE CAN'T", "STOP", 2.85) }) },
  { line: 0, word: 7, make: (r) => ({ set: "street", light: F.NIGHT, focus: [0, 1, 0], shadow: 4, cam: handheld(push([0.05, 1.3, 3.0], [0, 1.02, 0], 48, 0.08), 0.02, 5), update: BARE,
    actors: [runner(0, {}, { face: [[0, "shock"], [k_(0.8), "worried"]], look: (t: number) => [0, 0.3 * ease(t, k_(r(0, 10)), k_(r(0, 11)))] }, [HAT, N.cup])], props: [F.roadside(-7, false, true)] }) },
  { line: 1, make: (r) => ({ set: "livingroom", light: SOFT, focus: [0.4, 1, -0.6], shadow: 5, cam: D([0.4, 1.7, 3.3], [0.4, 1.6, 2.9], [0.4, 1.18, -0.6], 50), update: PARTY,
    actors: [mom({ x: 0.92, z: -0.4, yaw: -0.15 }, { keys: [[0, "stand", { sR: [-1.7, 0, 0], eR: [-0.6, 0, 0] }]], face: [[0, "grin"], [r(1, 9), "awe"]] }), N.who("nb", N.neighbor(), { x: 0.05, z: -0.3, yaw: 0.15 }, { keys: [[0, "stand", { sR: [-1.7, 0, 0], eR: [-0.6, 0, 0] }]], face: [[0, "grin"], [r(1, 9), "awe"]] }), N.who("g0", N.guest(0), { x: 0.5, z: -1.25, yaw: 0 }, { keys: st(UP), face: [[0, "grin"], [r(1, 9), "awe"]] })],
    props: [N.sparkle("sp1", [0.92, 0, -0.4], r(1, 7)), N.sparkle("sp2", [0.05, 0, -0.3], r(1, 7)), N.sparkle("sp3", [0.5, 0, -1.25], r(1, 7) + 0.2)], ov: (t) => <N.Clock1159 t={t} at={0.35} text="12:01" /> }) },
  { line: 2, make: (r) => ({ set: "street", light: F.NIGHT, focus: [0, 1, -1.8], shadow: 4, cam: push([0.1, 1.75, 1.6], [0.02, 1.45, -1.95], 46, 0.06), update: (h, t) => F.street(h, t, { snow: true, on: true }),
    actors: [N.who("nb", N.neighbor(), STEP, { keys: [[0, "hipsHands"]], face: [[0, "grin"]], talk: [[0.1, r(2, 6) + 0.3]] })] }) },
  { line: 2, word: 7, off: -0.05, make: (r) => ({ set: "street", light: F.NIGHT, focus: [0, 0.8, 0], shadow: 6, cam: D([0.05, 1.85, 5.0], [0.05, 1.7, 4.6], [0.02, 0.92, -0.8], 48), update: (h, t) => F.street(h, t, { snow: true, on: true }),
    actors: [N.who("nb", N.neighbor(), { ...STEP, x: 0.62, z: -1.75, yaw: -0.3 }, { keys: [[0, "stand"], [0.5, "shock"], [1.4, "stand", UP]], face: [[0, "awe"], [0.5, "shock"]] })], props: [N.pack([0, 0.29, -2.6], -0.35)], ov: (t) => <HUGE t={t} at={r(2, 14)} text="40 DOGS" y={170} size={160} /> }) },
  { line: 3, make: (r) => { const at = r(3, 11) - 0.05; return { set: "kitchen", light: AM, focus: [0.3, 1, -0.6], cam: push([0.3, 1.75, 1.6], [0.3, 1.1, -0.7], 49, 0.1), update: F.clearTable,
    actors: [mom({ x: 0.3, z: -1.12, yaw: 0 }, { keys: [[0, "stand", { sR: [-0.9, 0, -0.1], eR: [-0.9, 0, 0], sL: [-0.6, 0, 0.1], eL: [-0.7, 0, 0], h: [0.12, 0, 0] }], [at, "shock"]], face: [[0, "grin"], [at, "shock"]], talk: [[0.6, r(3, 6) + 0.4]], look: (t) => [0, 0.15 * ease(t, r(3, 7), r(3, 8))] }, { build: () => { const m = momPhone(); HAT(m); m.armR.wr.children.forEach((c) => { if ((c as THREE.Mesh).geometry?.type === "BoxGeometry") c.visible = false; }); return m; } })],
    props: [F.prop("dish", N.dish, [0.3, 0.785, -0.42], [0, 0, 0], 1.25), F.prop("cake", N.cakeSlice, [0.3, 0.8, -0.42], [0, 0.5, 0], 1.5, (t) => t < at), F.prop("broc", N.broccoli, [0.3, 0.795, -0.42], [0, 0, 0], 2.0, (t) => t >= at), N.poof([0.3, 0.85, -0.4], at)] }; } },
  { line: 4, make: (r) => ({ set: "street", light: N.DAWN, focus: [0, 1, 0], shadow: 5, cam: D([-0.25, 1.4, 4.0], [-0.1, 1.35, 3.6], [0.12, 1.12, 0], 50), update: BARE,
    actors: [runner(-0.12, { sL: [-0.1, 0, -0.1], sR: [-0.1, 0, 0.1], eL: [-0.5, 0, 0], eR: [-0.5, 0, 0], h: [-0.2, 0, 0.12] }, { face: [[0, "sad"], [k_(1.5), "worried"]] }, [HAT])], props: [F.roadside(-6), N.stateSign((t) => -11 + 6.5 * t)], ov: (t) => <F.Stamp t={t} at={0.15} text="7:00 AM" /> }) },
  { line: 4, word: 6, off: -0.05, make: () => ({ set: "street", light: N.DAWN, focus: [0, 0.4, 0], shadow: 2, cam: handheld(push([0.45, 0.5, 1.8], [0, 0.4, 0], 40, 0.05), 0.015, 4), update: BARE, actors: [runner(0, {}, {})], props: [F.roadside(-6)], ov: (t) => <HUGE t={t} at={0.35} text="IN SOCKS" y={200} size={130} /> }) },
  { line: 5, make: (r) => ({ set: "street", light: N.DAWN, focus: [0, 1.2, 0], shadow: 3, cam: handheld(push([0.05, 1.55, 2.05], [0.04, 1.32, 0], 48, 0.06), 0.015, 4), update: BARE,
    actors: [runner(0, { ...PHONE, rx: 0.08 }, { face: [[0, "worried"], [k_(r(5, 4)), "shock"]], talk: [[k_(r(5, 4)), k_(r(5, 9) + 0.35)]] }, [HAT, phoneR])], props: [F.roadside(-6)] }) },
  { line: 6, make: (r) => ({ set: "kitchen", light: AM, focus: [1.95, 1.2, 0], shadow: 3, cam: push([1.97, 1.55, 2.0], [1.97, 1.28, 0], 48, 0.1), update: F.withBowl,
    actors: [mom({ x: 1.95, z: 0, yaw: 0.05 }, { keys: [[0, "stand", { ...LPHONE, sR: [-1.05, 0, -0.35], eR: [-1.45, 0, 0] }], [r(6, 6) - 0.2, "stand", { ...LPHONE, sR: [-0.8, 0, 0.2], eR: [-1.3, 0, 0] }]], face: [[0, "neutral"], [r(6, 6) - 0.1, "smug"]], talk: [[0, r(6, 3) + 0.3], [r(6, 6), r(6, 7) + 0.35]] }, { build: N.momFork(true) })], ov: (t) => <HUGE t={t} at={r(6, 6)} text={"\"GIVE UP.\""} y={190} size={140} /> }) },
  { line: 7, make: (r) => ({ set: "street", light: N.DAWN, focus: [0, 1, 0], shadow: 4, cam: push([0.05, 1.5, 3.1], [0.02, 1.12, 0], 48, 0.08), update: BARE,
    actors: [max({ x: 0, z: 0, yaw: 0, y: 0.05 }, { blend: 0.2, keys: [[0, "stand", { rx: 0.1 }], [0.5, "stand"], [r(7, 8), "hipsHands"]], face: [[0, "shock"], [r(7, 2) + 0.2, "awe"], [r(7, 6), "neutral"], [r(7, 9), "grin"]], look: (t) => [0, 0.35 * ease(t, 0.3, 0.6) * (1 - ease(t, r(7, 3), r(7, 4)))] }, { build: N.maxWith(N.inSocks, HAT) })], props: [F.roadside(0)], ov: (t) => <HUGE t={t} at={r(7, 6)} text={t < r(7, 10) ? "7 HOURS" : "NEW RECORD"} y={190} size={t < r(7, 10) ? 150 : 124} /> }) },
  { line: 8, make: (r) => ({ set: "kitchen", light: AM, focus: [0.3, 1, -0.6], cam: push([0.3, 1.8, 1.7], [0.3, 1.08, -0.7], 50, 0.08), update: F.clearTable,
    actors: [max({ x: 0.02, z: -1.05, yaw: 0.08 }, { keys: [[0, "sit"], [r(8, 9), "sit", { h: [0.2, 0, 0] }]], face: [[0, "sad"], [r(8, 7), "smile"], [r(8, 9) - 0.1, "shock"], [r(8, 10) + 0.2, "worried"]] }, { build: N.maxWith(N.inSocks, HAT) }),
      mom((t) => ({ x: lerp(1.5, 0.78, ease(t, r(8, 4), r(8, 7))), z: -1.0, yaw: -0.35 }), { keys: [[0, "stand", HOLD2], [r(8, 9), "hipsHands"]], walk: [[r(8, 4), r(8, 7)]], face: [[0, "smile"], [r(8, 10), "grin"]] })],
    props: [F.prop("dish", N.broccoliDish, (t) => { const k = ease(t, r(8, 7), r(8, 9) - 0.05), x = lerp(1.5, 0.78, ease(t, r(8, 4), r(8, 7))) - 0.12; return [lerp(x, 0.26, k), lerp(1.05, 0.79, k), lerp(-0.62, -0.4, k)]; }, [0, 0, 0], 1.25)] }) },
  { line: 8, word: 11, off: -0.1, make: (r) => ({ set: "kitchen", light: AM, focus: [1.95, 1.2, 0], shadow: 3, cam: push([1.97, 1.55, 1.95], [1.97, 1.28, 0], 48, 0.08), update: F.withBowl,
    actors: [mom({ x: 1.95, z: 0, yaw: 0.05 }, { blend: 0.25, keys: [[0, "stand", { sR: [-0.8, 0, 0.2], eR: [-1.3, 0, 0] }], [r(8, 13), "stand", { sR: [-1.05, 0, -0.35], eR: [-1.45, 0, 0] }]], face: [[0, "smug"], [r(8, 13) + 0.2, "grin"]] }, { build: N.momFork() })] }) },
];

// =================================================================== S12 · MIDNIGHT
const COUNT = (r: (l: number, w?: number) => number) => (t: number) => { const i = t < r(0, 1) ? 0 : t < r(0, 2) ? 1 : 2, a = [0, r(0, 1), r(0, 2)][i]; return <HUGE t={t} at={a - 0.01} text={"321"[i]} y={130} size={330} />; };
const crowd = (perf: (i: number) => any, x: ((r: any) => void)[] = []): VActor[] => [
  mom({ x: 1.12, z: -0.75, yaw: -0.15 }, perf(1), { build: () => { const m = momPhone(); m.armR.wr.children.forEach((c) => { if ((c as THREE.Mesh).geometry?.type === "BoxGeometry") c.visible = false; }); HAT(m); x[0]?.(m); return m; } }),
  N.who("nb", () => { const m = N.neighbor()(); x[1]?.(m); return m; }, { x: -0.38, z: -0.75, yaw: 0.15 }, perf(2)),
  N.who("g0", N.guest(0, true, x[2]), { x: 0.08, z: -1.55, yaw: 0.05 }, perf(3)), N.who("g1", N.guest(1, true, x[3]), { x: 0.8, z: -1.6, yaw: -0.05 }, perf(4))];
const GRAN: At = { x: 0.42, z: -0.42, yaw: -2.55, y: 0.53 };
const REACH: Partial<Pose> = { sR: [-2.45, 0, 0.15], eR: [-0.15, 0, 0], sL: [-0.2, 0, -0.1], h: [-0.15, 0, 0] };
const LREACH: Partial<Pose> = { sL: [-2.45, 0, -0.15], eL: [-0.15, 0, 0], sR: [-0.2, 0, 0.1], h: [-0.15, 0, 0] };
const S12: VMake[] = [
  { line: 0, make: (r) => ({ set: "livingroom", light: SOFT, focus: [0.4, 1, -0.5], shadow: 5, cam: D([0.38, 1.6, 3.6], [0.38, 1.55, 3.2], [0.38, 1.25, -0.5], 50), update: PARTY,
    actors: [max((t) => ({ x: 0.36, z: 0.1, yaw: 0, y: hop(t, 0, 0.1) * (t < 1.8 ? 1 : 0) }), { blend: 0.12, keys: [[0, "stand", { ...UP }], [r(0, 2) + 0.55, "stand", { sR: [-2.3, 0, 0], eR: [-0.4, 0, 0] }]], face: [[0, "grin"], [r(0, 2) + 0.8, "confused"]], talk: [[0, 0.35], [r(0, 1), r(0, 1) + 0.35], [r(0, 2), r(0, 2) + 0.45]] }, { build: N.maxWith(HAT, N.popper) }),
      ...crowd((i) => ({ keys: [[0, "stand", UP]], face: [[0, "grin"], [r(0, 2) + 0.7 + i * 0.1, "confused"]], talk: [[0, 0.35], [r(0, 1), r(0, 1) + 0.35], [r(0, 2), r(0, 2) + 0.45]] }))], ov: COUNT(r) }) },
  { line: 0, word: 3, off: -0.15, make: (r) => ({ set: "livingroom", light: SOFT, focus: [0.36, 1.2, 0], shadow: 3, cam: push([0.42, 1.55, 1.95], [0.42, 1.28, 0], 50, 0.06), update: PARTY,
    actors: [max({ x: 0.36, z: 0, yaw: 0.05 }, { keys: [[0, "stand", { sR: [-0.95, 0, -0.1], eR: [-1.5, 0, 0], h: [0.25, 0, 0] }], [r(0, 5), "stand", { sR: [-0.6, 0, 0.1], eR: [-1.1, 0, 0] }]], face: [[0, "confused"], [r(0, 6), "worried"]], look: (t) => [0.4 * ease(t, r(0, 5), r(0, 6)), 0] }, { build: N.maxWith(HAT, N.popper) })], ov: (t) => <N.Clock1159 t={t} at={r(0, 6) - 0.1} /> }) },
  { line: 1, make: (r) => ({ set: "livingroom", light: SOFT, focus: [0.36, 1, -0.9], shadow: 5, cam: D([0.36, 1.7, 3.4], [0.36, 1.62, 3.05], [0.36, 1.25, -0.9], 50), update: PARTY,
    actors: crowd((i) => ({ keys: st({ sL: [-0.1, 0, -0.35], sR: [-0.1, 0, 0.35] }), shake: [[0, 99]], face: [[0, "awe"], [0.01, "shock"], [0.02, "focus"]], look: (t: number) => [0.02 * Math.sin(t * 40 + i), -0.08] }), [N.puff(0xe2a57c), N.puff(0xf0c0a0), N.puff(0x8a5a3a), N.puff(0xe2b48c)]), ov: (t) => <N.Clock1159 t={t} at={r(1, 5) - 0.1} /> }) },
  { line: 2, make: (r) => ({ set: "bedroom", light: AM, focus: [0.3, 1, -0.3], cam: D([0.3, 1.55, 2.7], [0.3, 1.6, 2.4], [0.3, 1.2, -0.3], 50), update: (h) => { h.winMat.color.setHex(0x1a2a4a); },
    actors: [max((t) => ({ x: 0.3, z: -0.3, yaw: 0.12 * Math.sin(t * 5) * ease(t, r(2, 8), r(2, 9)), y: hop(t, r(2, 7) + 0.15) }), { blend: 0.12, keys: [[0, "stand", { ...HOLD2, h: [0.1, 0, 0] }], [r(2, 7) - 0.15, "stand", { ...HOLD2, sL: [-0.4, 0, 0.1], sR: [-0.4, 0, -0.1] }], [r(2, 7) + 0.1, "stand", UP]], face: [[0, "grin"], [r(2, 3), "sad"], [r(2, 6), "smug"], [r(2, 7), "grin"]] }, { build: N.maxWith(HAT) })],
    props: [N.pages([0.3, 1.06, 0.18], r(2, 7) + 0.05)], ov: (t) => <HUGE t={t} at={r(2, 11)} text={"NO TOMORROW"} y={190} size={112} /> }) },
  { line: 3, make: () => ({ set: "livingroom", light: N.DIM, focus: [-0.5, 1, -1.8], shadow: 4, cam: push([-0.55, 1.5, 1.4], [-0.55, 1.12, -1.95], 52, 0.06), update: NIGHTROOM,
    actors: [N.who("g0", N.guest(0), { x: -1.15, z: -1.95, yaw: 0.1 }, { keys: [[0, "sit", { h: [0.1, 0, -0.45] }]], face: [[0, "sleep"]] }), N.who("nb", N.neighbor(), { x: -0.55, z: -1.95, yaw: 0 }, { keys: [[0, "sit", { h: [-0.35, 0, 0.1] }]], face: [[0, "sleep"]], talk: [] }), N.who("g1", N.guest(1), { x: 0.05, z: -1.95, yaw: -0.1 }, { keys: [[0, "sit", { h: [0.1, 0, 0.45] }]], face: [[0, "sleep"]] })], ov: (t) => <N.Clock1159 t={t + 1} /> }) },
  { line: 3, word: 6, off: -0.05, make: (r) => ({ set: "livingroom", light: N.DIM, focus: [0.4, 0.9, -0.4], shadow: 4, cam: D([0.4, 1.55, 2.5], [0.4, 1.5, 2.3], [0.4, 1.02, -0.4], 50), update: NIGHTROOM,
    actors: [max({ x: 0.0, z: -0.35, yaw: 0.2 }, { keys: st({ h: [0.3, 0, 0] }), face: [[0, "sad"], [r(3, 10), "worried"]], look: (t) => [0.35 * ease(t, r(3, 10), r(3, 11)), -0.25 * ease(t, r(3, 10), r(3, 11))] }, { build: N.maxWith(HAT) }),
      N.who("nb", N.neighbor(), (t) => ({ x: lerp(1.9, 0.85, ease(t, r(3, 10) - 0.3, r(3, 12))), z: -0.45, yaw: -0.4 }), { keys: [[0, "stand"], [r(3, 12), "shrug"]], walk: [[r(3, 10) - 0.3, r(3, 12)]], face: [[0, "sad"]], talk: [[r(3, 12), r(3, 15) + 0.3]] })],
    props: [F.prop("table", F.sideTable, [0.34, 0.12, 0.35], [0, 0, 0], 1.15), F.prop("bowls", N.emptyBowls, [0.34, 0.83, 0.35])] }) },
  { line: 4, make: () => ({ set: "street", light: N.HALL, focus: [0, 1, 0], shadow: 5, cam: D([0.6, 1.75, 5.4], [0.5, 1.75, 4.6], [0.02, 1.5, -0.6], 46), update: DARKBARE,
    actors: [max((t) => ({ x: -0.34, z: lerp(2.4, 1.1, ease(t, 0, 1.9)), yaw: PI - 0.12, y: 0.05 }), { keys: st({ h: [-0.1, 0, 0] }), walk: [[0, 1.8]], face: [[0, "confused"]] }, { build: N.maxWith(HAT) }), N.who("gran", F.grandma, GRAN, { keys: st(REACH) })], props: [N.hall(), N.tallClock(() => 1), F.prop("chair", N.chair, [0.42, 0.05, -0.42])] }) },
  { line: 5, make: (r) => ({ set: "street", light: N.HALL, focus: [0.2, 1.6, -0.5], shadow: 3, cam: D([0.15, 1.95, 2.5], [0.16, 1.98, 1.75], [0.2, 1.72, -0.7], 48, [0.18, 1.92, -0.7]), update: DARKBARE,
    actors: [N.who("gran", F.grandma, GRAN, { keys: st(REACH), face: [[0, "worried"], [r(5, 11) - 0.3, "awe"]], look: (t) => [0.9 * ease(t, r(5, 10), r(5, 11) + 0.1), 0.1] })], props: [N.hall(), N.tallClock(() => 1), F.prop("chair", N.chair, [0.42, 0.05, -0.42])] }) },
  { line: 6, make: () => ({ set: "livingroom", light: SOFT, focus: [0.35, 1, -0.8], shadow: 5, cam: push([0.35, 1.65, 4.1], [0.35, 1.25, -0.8], 48, 0.1), update: PARTY,
    actors: crowd((i) => ({ keys: i === 2 ? [[0, "shrug"]] : i === 3 ? [[0, "hipsHands"]] : [[0, "stand", { sR: [-0.9, 0, 0.3], eR: [-1.0, 0, 0] }]], face: [[0, i === 4 ? "smile" : "grin"]], talk: i < 3 ? [[i * 0.5, i * 0.5 + 0.9]] : [], look: (t: number) => [(i === 1 || i === 4 ? -0.45 : 0.45), 0] })), props: [N.doorframe(1.6)] }) },
  { line: 6, word: 6, off: -0.1, make: (r) => ({ set: "street", light: N.HALL, focus: [0.42, 1.9, -0.4], shadow: 2, cam: push([-0.4, 2.0, 1.35], [0.2, 1.9, -0.5], 46, 0.08), update: DARKBARE,
    actors: [N.who("gran", F.grandma, { ...GRAN, yaw: -2.25 }, { keys: st(REACH), look: () => [1.35, 0], face: [[0, "smile"], [r(6, 9), "sad"]], talk: [[r(6, 6), r(6, 11) + 0.35]] })], props: [N.hall(), N.tallClock(() => 1), F.prop("chair", N.chair, [0.42, 0.05, -0.42])] }) },
  { line: 7, make: (r) => ({ set: "street", light: N.HALL, focus: [0, 1.6, -0.4], shadow: 4, cam: push([0, 1.95, 3.0], [0, 1.72, -0.6], 48, 0.07), update: DARKBARE,
    actors: [max((t) => ({ x: lerp(-0.85, -0.42, ease(t, 0, r(7, 3))), z: -0.4, yaw: lerp(1.3, 2.05, ease(t, r(7, 2), r(7, 4))), y: 0.05 + 0.36 * ease(t, r(7, 2), r(7, 3) + 0.15) }), { blend: 0.25, keys: [[0, "stand"], [r(7, 5), "stand", LREACH]], walk: [[0, r(7, 3)]], face: [[0, "sad"], [r(7, 5), "smile"]], look: (t) => [-0.7 - 0.55 * ease(t, r(7, 2), r(7, 4)), 0] }, { build: N.maxWith(HAT) }),
      N.who("gran", F.grandma, { ...GRAN, yaw: -2.05 }, { keys: st(REACH), face: [[0, "sad"], [r(7, 5), "smile"]], look: () => [1.25, 0.05] })], props: [N.hall(), N.tallClock(() => 1), F.prop("chair", N.chair, [0.42, 0.05, -0.42]), F.prop("stool", F.stool, [-0.42, 0.05, -0.4])] }) },
  { line: 8, make: (r) => { const go = r(8, 2) + 0.12; return { set: "street", light: { ...N.HALL, key: { ...N.HALL.key, intensity: 2.6 }, hemi: { ...N.HALL.hemi, intensity: 0.85 } }, focus: [0, 1.6, -0.4], shadow: 4, cam: D([0, 1.85, 2.4], [0, 1.85, 2.75], [0, 1.72, -0.6], 48), update: DARKBARE,
    actors: [max((t) => ({ x: -0.42, z: -0.4, yaw: lerp(2.05, 0.3, ease(t, go, go + 0.45)), y: 0.41 }), { look: (t) => [-1.25 * (1 - ease(t, go, go + 0.45)), 0], blend: 0.2, keys: [[0, "stand", LREACH], [go, "stand"], [r(8, 4), "stand", { sL: UP.sL, eL: UP.eL, sR: [-0.4, 0, 0.6] }]], face: [[0, "smile"], [r(8, 4), "grin"]] }, { build: N.maxWith(HAT) }),
      N.who("gran", F.grandma, (t) => ({ ...GRAN, yaw: lerp(-2.05, -0.3, ease(t, go, go + 0.45)) }), { look: (t) => [1.25 * (1 - ease(t, go, go + 0.45)), 0], blend: 0.2, keys: [[0, "stand", REACH], [go, "stand"], [r(8, 4) + 0.1, "stand", { sR: UP.sR, eR: UP.eR, sL: [-0.4, 0, -0.6] }]], face: [[0, "smile"], [r(8, 4), "grin"]] })],
    props: [N.hall(1.4), N.tallClock((t) => 1 - ease(t, go + 0.05, go + 0.3), N.CLK, (t) => t > go + 0.3), F.prop("chair", N.chair, [0.42, 0.05, -0.42]), F.prop("stool", F.stool, [-0.42, 0.05, -0.4]), N.confetti([0, 2.0, 0.1], r(8, 4) - 0.05, 170, 0.9)], ov: (t) => <HUGE t={t} at={r(8, 4)} text={"HAPPY\nNEW YEAR"} y={150} size={140} /> }; } },
];
/** cover only: Max next to his best friend */
export const COVER9: VDef = { set: "street", light: F.SUMMER, focus: [0, 0.8, 0], shadow: 5, cam: push([2.3, 1.35, 2.7], [0.15, 1.15, 0], 56), update: BARE,
  actors: [max(ride(N.SEAT_L, () => 0.04, S6K, 0.15), { keys: st({ ...LEGS, sL: UP.sL, sR: UP.sR, eL: UP.eL, eR: UP.eR }), face: [[0, "grin"]] }, { build: F.maxAge(6) })], props: [N.playground(), N.seesaw(() => 0.04), F.prop("sack", N.sack, [-N.SEAT_L, 0.53, 0], [0, 0.75, 0], 1.12)] };
/** cover only: Max alone in front of the stopped clock */
export const COVER12: VDef = { set: "street", light: { ...N.HALL, key: { ...N.HALL.key, intensity: 2.8, dir: [1.2, 2, 3] } }, focus: [0, 1.6, -0.4], shadow: 4, cam: push([0, 1.8, 2.4], [0, 1.7, -0.6], 48), update: DARKBARE,
  actors: [max({ x: -0.2, z: 0.15, yaw: 0.3, y: 0.05 }, { keys: [[0, "point", { sR: [-2.3, 0, 0.5] }]], face: [[0, "shock"]] }, { build: N.maxWith(HAT) })], props: [N.hall(1.4), N.tallClock(() => 1, [0.3, 0.12, -0.9])] };
export const SHORTS3: VMake[][] = [S9, S10, S11, S12];
