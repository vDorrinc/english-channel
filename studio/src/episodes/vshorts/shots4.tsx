/**
 * Shot lists for the vertical Shorts, batch 4 (script: Shorts_Vertical_Batch4_Scripts.md).
 * S13 mom says "I'm fine" · S14 the slice · S15 the phone · S16 the shoes. Every cut hangs on a script word.
 */
import React from "react";
import { handheld } from "../../lib/camera/rig";
import { lerp, clamp01 } from "../../lib/util/random";
import type { Pose } from "../v04/anim";
import { AM, SOFT, DAY, PI, D, ease, push, close, st, HOLD2, LOOKPHONE, max, old, mom, HUGE, hook, type At, type V3, type VDef, type VMake } from "./kit";
import * as F from "./family";
import * as N from "./newyear";
import * as B from "./batch4";

const hop = (t: number, at: number, h = 0.18, p = 0.42) => (t < at ? 0 : h * Math.abs(Math.sin(PI * ((t - at) / p))));
const UP: Partial<Pose> = { sL: [-2.8, 0, -0.35], sR: [-2.8, 0, 0.35], eL: [-0.2, 0, 0], eR: [-0.2, 0, 0], h: [-0.1, 0, 0] };
const WIDE: Partial<Pose> = { sL: [0, 0, -1.25], sR: [0, 0, 1.25], eL: [0, 0, 0], eR: [0, 0, 0], hL: [0, 0, -0.3], hR: [0, 0, 0.3] };
const FINE = "\"I'M FINE.\"";

// =================================================================== S13 · MOM SAYS "I'M FINE"
const KIT = F.clearTable;
const TRAIL: V3[] = Array.from({ length: 9 }, (_, i) => [0.35 + i * 0.14, 0.45 + (i % 2 ? 0.09 : -0.09), PI / 2] as V3);
const MUD = (at: (i: number) => number = () => -1) => B.prints("mud", TRAIL, at);
const MX: At = { x: 1.5, z: 0.45, yaw: 0.9 }, MO: At = { x: 2.4, z: -0.05, yaw: -0.55 }, MOF: At = { x: 2.4, z: -0.05, yaw: 0 };
const momClose = close(MOF, { dist: 1.95, hy: 1.42, fov: 46 });
const S13: VMake[] = [
  { line: 0, make: (r) => ({ set: "kitchen", light: AM, focus: [1.8, 1, 0.2], shadow: 4, cam: handheld(D([1.75, 1.5, 3.05], [1.8, 1.48, 2.85], [1.8, 1.25, 0.1], 52), 0.01, 3), update: KIT,
    actors: [max((t) => ({ ...MX, x: lerp(0.35, MX.x, clamp01((t + 0.2) / 1.25)), yaw: 1.3 }), { keys: [[0, "stand"], [1.15, "stand", { sL: [-0.3, 0, -0.3], sR: [-0.3, 0, 0.3] }]], walk: [[-1, 1.0]], face: [[0, "smile"], [1.2, "worried"]] }),
      mom((t) => ({ ...MO, yaw: lerp(2.3, -0.75, ease(t, 0.35, 0.85)) }), { blend: 0.15, keys: [[0, "stand", { sR: [-0.6, 0, 0.1], eR: [-0.7, 0, 0] }]], face: [[0, "neutral"], [0.8, "focus"], [r(0, 6) - 0.05, "grin"], [r(0, 8), "focus"]], talk: [[r(0, 6), r(0, 7) + 0.4]] }, { build: B.momMop })],
    props: [B.tiles(), MUD((i) => (0.14 * i) / 0.92 - 0.2)], ov: (t) => <>{hook("SHE SAID", FINE, 99)(t)}</> }) },
  { line: 0, word: 8, off: -0.05, make: (r) => ({ set: "kitchen", light: AM, focus: [1.5, 1.2, 0.4], shadow: 3, cam: close({ ...MX, yaw: 0.25 }, { dist: 1.9, fov: 46 }), update: KIT,
    actors: [max({ ...MX, yaw: 0.3 }, { blend: 0.2, keys: [[0, "stand"], [r(0, 12), "flinch"]], face: [[0, "worried"], [r(0, 13), "shock"]], look: (t) => [0.3 * (1 - ease(t, r(0, 12), r(0, 13))), 0] })], props: [B.tiles(), MUD()] }) },
  { line: 1, make: (r) => ({ set: "kitchen", light: AM, focus: [1.2, 0.5, 0.4], shadow: 4, cam: D([0.75, 2.5, 2.6], [1.15, 2.35, 2.5], [0.85, 0.2, 0.45], 52, [1.2, 0.35, 0.4]), update: KIT,
    actors: [max(MX, { keys: [[0, "stand"], [0.5, "lookDown"]], face: [[0, "worried"]] }), mom(MO, { keys: [[0, "hipsHands"]], face: [[0, "focus"]] }, { build: B.momMop })],
    props: [B.tiles(), MUD()], ov: (t) => <HUGE t={t} at={r(1, 4)} text="MUD." size={190} /> }) },
  { line: 1, word: 9, off: -0.1, make: (r) => ({ set: "kitchen", light: AM, focus: [2.4, 1.3, 0], shadow: 3, cam: momClose, update: KIT,
    actors: [mom(MOF, { keys: [[0, "hipsHands"]], face: [[0, "focus"]] })], props: [B.tiles(), N.sparkle("sp", [2.4, 0, -0.05], r(1, 11))], ov: (t) => <HUGE t={t} at={r(1, 11)} text={"SHE SAYS IT,\nIT HAPPENS"} size={100} /> }) },
  { line: 2, off: -0.35, make: (r) => ({ set: "kitchen", light: AM, focus: [2.4, 1.3, 0], shadow: 3, cam: close(MOF, { dist: 1.75, hy: 1.42, fov: 44 }), update: KIT,
    actors: [mom((t) => ({ ...MOF, y: hop(t, r(2, 3), 0.07, 0.3) * (t < r(2, 3) + 0.3 ? 1 : 0) }), { blend: 0.12, keys: [[0, "hipsHands"], [r(2, 3), "stand", { sL: [-0.6, 0, 0.25], sR: [-0.6, 0, -0.25], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }]], face: [[0, "focus"], [r(2, 3) - 0.04, "grin"]] })],
    props: [B.tiles(), N.sparkle("sp", [2.4, 0, -0.05], -1), N.poof([2.4, 1.45, 0.25], r(2, 3), 0xffd060)], ov: (t) => <HUGE t={t} at={r(2, 3)} text="FINE." size={220} /> }) },
  { line: 3, make: (r) => { const drop = r(3, 1) + 0.05, hit = drop + 0.42; return { set: "kitchen", light: AM, focus: [1.9, 1, 0.2], shadow: 4, cam: push([1.92, 1.55, 3.0], [1.92, 1.15, 0.1], 52, 0.05), update: KIT,
    actors: [max({ x: 1.42, z: 0.25, yaw: 0.45 }, { blend: 0.15, keys: [[0, "stand", HOLD2], [drop, "stand", { sL: [-0.9, 0, -0.5], sR: [-0.9, 0, 0.5], eL: [-0.6, 0, 0], eR: [-0.6, 0, 0] }]], face: [[0, "smug"], [hit, "grin"]], look: (t) => [-0.35 * ease(t, hit + 0.2, hit + 0.5), 0] }),
      mom({ ...MO, z: 0.05 }, { keys: st({ sL: [-0.6, 0, 0.25], sR: [-0.6, 0, -0.25], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }), face: [[0, "grin"]], talk: [[r(3, 4), r(3, 5) + 0.4]] })],
    props: [B.tiles(), F.prop("dish", N.dish, (t) => { const u = clamp01((t - drop) / 0.42); return [1.55, 1.0 - 0.96 * u * u, 0.68]; }, (t) => [1.2 * clamp01((t - drop) / 0.42), 0, 0], 1, (t) => t < hit), B.bits("bits", [1.55, 0.05, 0.68], hit)],
    ov: (t) => <HUGE t={t} at={r(3, 4)} text={FINE} size={128} /> }; } },
  { line: 3, word: 6, off: -0.1, make: (r) => { const up = r(3, 7); return { set: "kitchen", light: AM, focus: [1.9, 1.2, 0.2], shadow: 4, cam: push([1.92, 1.55, 2.75], [1.92, 1.28, 0.1], 50, 0.05), update: KIT,
    actors: [max({ x: 1.45, z: 0.25, yaw: 0.5 }, { blend: 0.2, keys: [[0, "stand"], [up, "stand", { sL: [-1.45, 0, 0.3], sR: [-1.45, 0, -0.3], eL: [-0.6, 0, 0], eR: [-0.6, 0, 0] }]], face: [[0, "grin"]] }),
      mom({ ...MO, z: 0.05 }, { keys: st({ sL: [-0.6, 0, 0.25], sR: [-0.6, 0, -0.25], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }), face: [[0, "grin"]], talk: [[r(3, 12), r(3, 13) + 0.4]] })],
    props: [B.tiles(), B.bits("bits", [1.55, 0.05, 0.68], -3), F.prop("paper", B.paper, (t) => { const k = ease(t, up, up + 0.35); return [lerp(1.6, 1.72, k), lerp(0.85, 1.36, k), lerp(0.5, 0.72, k)]; }, [0, 0.35, 0.06], 1.35, (t) => t > up - 0.05)],
    ov: (t) => <HUGE t={t} at={r(3, 12)} text={FINE} size={128} /> }; } },
  { line: 4, make: (r) => ({ set: "kitchen", light: AM, focus: [1.9, 1, 0.3], shadow: 5, cam: D([1.9, 1.4, 3.0], [1.9, 1.4, 2.85], [1.9, 1.05, 0.3], 58), update: KIT,
    actors: [max((t) => ({ x: lerp(0.85, 2.75, ease(t, 0.05, 2.3)), z: 0.55, yaw: 0.25 }), { keys: st({ ...WIDE, rx: -0.06 }), face: [[0, "grin"]], look: () => [0.2, -0.1] }, { build: N.maxWith(N.inSocks) }),
      mom({ x: 1.9, z: -0.9, yaw: 0 }, { keys: st({ sL: [-0.6, 0, 0.25], sR: [-0.6, 0, -0.25], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }), face: [[0, "grin"]], look: (t) => [-0.5 + 1.0 * ease(t, 0.05, 2.3), 0] })],
    props: [B.tiles()], ov: (t) => <HUGE t={t} at={r(4, 5)} text="FREE!" size={220} /> }) },
  { line: 5, make: (r) => ({ set: "kitchen", light: AM, focus: [2.4, 1.3, 0], shadow: 3, cam: momClose, update: KIT,
    actors: [mom(MOF, { blend: 0.25, keys: [[0, "stand", { sL: [-0.6, 0, 0.25], sR: [-0.6, 0, -0.25], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }], [r(5, 5), "stand", { sR: [-1.0, 0, 0.1], eR: [-1.9, 0, 0] }]], face: [[0, "grin"], [r(5, 2), "smug"]], talk: [[r(5, 5), r(5, 11) + 0.4]] })],
    props: [B.tiles(), N.sparkle("sp", [2.4, 0, -0.05], r(5, 5))], ov: (t) => <HUGE t={t} at={r(5, 7)} text={"\"WAIT TILL\nGRANDMA...\""} size={104} /> }) },
  { line: 6, off: -0.15, make: () => ({ set: "kitchen", light: AM, focus: [1.9, 1.2, 0.4], shadow: 4, cam: push([1.9, 1.5, 2.7], [1.9, 1.3, 0.4], 50, 0.07), update: KIT,
    actors: [max({ x: 1.9, z: 0.4, yaw: 0.15 }, { keys: st({ ...WIDE, sL: [-0.4, 0, -1.0], sR: [-0.4, 0, 1.0] }), face: [[0, "grin"], [0.25, "shock"]], look: (t) => [0.7 * ease(t, 0.3, 0.55), 0] }, { build: N.maxWith(N.inSocks) })],
    props: [B.tiles()], ov: (t) => <HUGE t={t} at={0.12} text={"DING\nDONG."} size={170} /> }) },
  { line: 7, off: 0.05, make: () => ({ set: "kitchen", light: SOFT, focus: [1.9, 1.3, 0.2], shadow: 3, cam: push([1.9, 0.7, 2.05], [1.9, 1.32, 0.2], 52, 0.08), update: KIT,
    actors: [N.who("gran", B.granSpoon, { x: 1.9, z: 0.2, yaw: 0 }, { keys: [[0, "hipsHands", { sR: [-0.35, 0, 0.75], eR: [-1.3, 0, 0] }]], face: [[0, "focus"]] })], props: [B.tiles()] }) },
  { line: 7, word: 3, off: -0.08, make: (r) => ({ set: "kitchen", light: AM, focus: [1.9, 1, 0.3], shadow: 4, cam: D([1.92, 1.5, 3.05], [1.92, 1.45, 2.85], [1.92, 1.0, 0.2], 52), update: KIT,
    actors: [max((t) => ({ x: 1.5 + 0.1 * Math.sin(t * 11), z: 0.5, yaw: 0.35 }), { keys: st({ rx: 0.22, sR: [-0.75, 0, 0.1], eR: [-0.5, 0, 0], sL: [-0.95, 0, 0.45], eL: [-0.7, 0, 0], h: [0.1, 0, 0] }), face: [[0, "worried"]], shake: [[0, 99]] }, { build: N.maxWith(B.mopIn) }),
      N.who("gran", B.granSpoon, { x: 2.5, z: -0.2, yaw: -0.5 }, { keys: [[0, "hipsHands", { sR: [-0.7, 0, 0.25], eR: [-1.7, 0, 0] }]], face: [[0, "focus"]] })],
    props: [B.tiles(), B.prints("mud", TRAIL.slice(0, 5), () => -1)], ov: (t) => <HUGE t={t} at={r(7, 5)} text={"MOP\nFASTER."} size={150} /> }) },
];

// =================================================================== S14 · THE SLICE
const DAYROOM = (h: Record<string, any>, t: number) => F.living(h, t);
const C: At = { x: 0.5, z: -0.4, yaw: 0 };
const UPR: V3 = [PI / 2, 0, 0];                                                    // slice held up, top to the camera, tip down
const BITE = (n: number) => (t: number) => <HUGE t={t} at={0.05} text={`BITE ${n}`} size={150} />;
const TBL: V3 = [1.0, 0, -0.25];
const S14: VMake[] = [
  { line: 0, make: (r) => { const g = r(0, 5) + 0.12; return { set: "livingroom", light: AM, focus: [0.5, 1.3, -0.4], shadow: 3, cam: push([0.55, 1.5, 1.75], [0.55, 1.36, -0.4], 47, 0.06), update: DAYROOM,
    actors: [max(C, { blend: 0.14, keys: [[0, "stand", { sR: [-0.9, 0, -0.3], eR: [-2.1, 0, 0], h: [0.12, 0, 0] }], [0.5, "stand", { sR: [-0.7, 0, 0.45], eR: [-1.7, 0, 0] }]], face: [[0, "grin"], [0.25, "focus"], [0.55, "smile"], [g, "shock"]], look: (t) => [-0.3 * ease(t, 0.5, 0.8), 0] })],
    props: [B.pizza("pz", (t) => { const k = ease(t, 0.3, 0.7); return { p: [lerp(0.5, 0.86, k), lerp(1.27, 1.42, k), lerp(-0.08, -0.12, k)], r: UPR, s: B.grow(t, g, 0.75, 1.5) }; }), N.poof([0.86, 1.4, 0], g, 0xffd060)], ov: hook("IT GREW", "BACK", 2.6) }; } },
  { line: 0, word: 9, off: -0.05, make: (r) => { const b = r(0, 11), g = r(0, 13) + 0.2; return { set: "livingroom", light: AM, focus: [0.5, 1.3, -0.4], shadow: 3, cam: close(C, { dist: 2.5, hy: 1.4, fov: 46, side: -0.1 }), update: DAYROOM,
    actors: [max(C, { blend: 0.14, keys: [[0, "stand", { sR: [-0.7, 0, 0.45], eR: [-1.7, 0, 0] }], [b, "stand", { sR: [-0.9, 0, -0.3], eR: [-2.1, 0, 0], h: [0.12, 0, 0] }], [g - 0.1, "stand", { sR: [-0.7, 0, 0.45], eR: [-1.7, 0, 0] }]], face: [[0, "smile"], [b, "focus"], [g, "grin"]] })],
    props: [B.pizza("pz", (t) => { const k = ease(t, b - 0.2, b) - ease(t, g - 0.2, g); return { p: [lerp(0.8, 0.5, k), lerp(1.5, 1.25, k), lerp(-0.12, -0.05, k)], r: UPR, s: B.grow(t, g, 1.5, 1.9) }; }), N.poof([0.9, 1.4, 0], g, 0xffd060)] }; } },
  { line: 1, make: (r) => ({ set: "livingroom", light: AM, focus: [0.5, 1.3, -0.4], shadow: 4, cam: push([0.5, 2.4, 2.6], [0.5, 1.25, -0.4], 42, 0.04), update: DAYROOM,
    actors: [max((t) => ({ ...C, y: hop(t, 0.1, 0.14) }), { keys: st(UP), face: [[0, "grin"]] })],
    props: [B.pizza("pz", () => ({ p: [0.5, 2.0, -0.36], r: UPR, s: 1.5 }))], ov: (t) => <HUGE t={t} at={r(1, 2)} text={t < r(1, 4) ? "FREE PIZZA" : "FOREVER"} size={130} y={130} /> }) },
  { line: 2, make: (r) => { const b = r(2, 1) + 0.3; return { set: "livingroom", light: AM, focus: [0.7, 0.9, -0.3], shadow: 4, cam: push([0.72, 1.55, 2.3], [0.72, 0.95, -0.3], 50, 0.06), update: DAYROOM,
    actors: [max({ x: 0.38, z: -0.4, yaw: 0.6 }, { blend: 0.2, keys: [[0, "reachStand"], [b + 0.2, "shock"]], face: [[0, "grin"], [b + 0.2, "awe"]], look: () => [0, 0.25] })],
    props: [F.prop("table", F.sideTable, TBL, [0, 0, 0], 1.25), F.prop("pbox", B.pizzaBox, [1.0, 0.76, -0.25], [0, -0.3, 0], 1.15), B.pizza("pz", (t) => ({ p: [1.0, 0.82, -0.2], r: [0, -0.3, 0], s: B.grow(t, b, 0.85, 1.45) })), N.poof([1.0, 0.95, -0.1], b, 0xffd060)], ov: BITE(5) }; } },
  { line: 2, word: 8, off: -0.05, make: (r) => { const b = r(2, 9) + 0.3; return { set: "livingroom", light: AM, focus: [0.3, 0.9, -0.4], shadow: 4, cam: push([0.3, 2.05, 2.75], [0.3, 0.9, -0.4], 50, 0.05), update: DAYROOM,
    actors: [max({ x: 0.3, z: -1.3, yaw: 0 }, { blend: 0.2, keys: [[0, "stand"], [b + 0.15, "shock"]], face: [[0, "awe"], [b + 0.15, "worried"]], look: () => [0, 0.3] })],
    props: [F.prop("gt", N.gameTable, N.GT), B.pizza("pz", (t) => ({ p: [0.3, 0.93, -0.36], r: [0, 0.15, 0], s: B.grow(t, b, 2.6, 4.3) })), N.poof([0.3, 1.1, -0.2], b, 0xffd060)], ov: BITE(9) }; } },
  { line: 3, make: (r) => ({ set: "livingroom", light: AM, focus: [0.4, 0.3, -0.3], shadow: 6, cam: D([0.4, 2.7, 1.5], [0.4, 2.75, 1.3], [0.4, 0.1, -0.45], 54), update: DAYROOM,
    actors: [max({ x: 0.4, z: -0.6, yaw: 0 }, { keys: [[0, "lie", { sL: [0, 0, -1.3], sR: [0, 0, 1.3] }]], face: [[0, "shock"], [r(3, 6), "worried"]], noBreath: true })],
    props: [B.pizza("pz", (t) => ({ p: [0.4, 0.34, -0.15], r: [-0.03, 0, 0], s: B.grow(t, 0.12, 4.6, 6) }))], ov: (t) => t < r(3, 6) ? BITE(12)(t) : <HUGE t={t} at={r(3, 6)} text={"IT'S HOLDING\nYOU"} size={112} /> }) },
  { line: 4, make: (r) => ({ set: "livingroom", light: AM, focus: [0.4, 0.3, -0.9], shadow: 5, cam: push([0.4, 2.6, 0.7], [0.4, 0.2, -1.05], 40, 0.08), update: DAYROOM,
    actors: [max({ x: 0.4, z: -0.6, yaw: 0 }, { keys: [[0, "lie", { sL: [0, 0, -1.3], sR: [0, 0, 1.3] }]], face: [[0, "worried"]], look: (t) => [0.4 * Math.sin(t * 3), 0], noBreath: true })],
    props: [B.pizza("pz", () => ({ p: [0.4, 0.34, -0.15], r: [-0.03, 0, 0], s: 6 }))], ov: (t) => <HUGE t={t} at={r(4, 3)} text={"MOM:\n10 MINUTES"} size={124} /> }) },
  { line: 5, make: (r) => ({ set: "livingroom", light: AM, focus: [0.4, 0.3, 0.3], shadow: 6, cam: D([0.4, 2.75, 1.4], [0.4, 2.65, 1.3], [0.4, 0.1, -0.6], 52), update: DAYROOM,
    actors: [max({ x: 0.4, z: -0.6, yaw: 0 }, { keys: [[0, "lie", { sL: [0, 0, -1.3], sR: [0, 0, 1.3] }]], face: [[0, "worried"], [r(5, 5), "focus"]], shake: [[r(5, 5), 99]], noBreath: true })],
    props: [B.pizza("pz", () => ({ p: [0.4, 0.34, -0.15], r: [-0.03, 0, 0], s: 6 }))], ov: (t) => <N.Chat t={t} date={false} size={84} msgs={[{ at: r(5, 6), text: "FREE PIZZA.", me: true }, { at: r(5, 8), text: "My house. NOW.", me: true }]} /> }) },
  { line: 6, make: (r) => { const a = r(6, 2) - 0.2, z = r(6, 4) - 0.05, R = 1.25, who = [N.neighbor(false), N.guest(0, false), N.guest(1, false), F.gran0, N.grandkid(0), N.grandkid(1), N.grandkid(2), N.grandkid(3)];
    return { set: "livingroom", light: AM, focus: [0.4, 0.6, -0.2], shadow: 6, cam: D([0.4, 2.7, 3.9], [0.4, 2.3, 3.5], [0.4, 0.55, -0.3], 52), update: DAYROOM,
    actors: [...who.map((b, i) => { const an = -1.05 + (i * 2.1) / 7 + PI, k = (t: number) => lerp(R, 0.55, ease(t, a, z)), kd = i > 3; return N.who("p" + i, b, (t) => ({ x: 0.4 + Math.sin(an) * k(t) * (kd ? 0.8 : 1.15), z: -0.3 + Math.cos(an) * k(t) * (kd ? 0.5 : 1) + (kd ? 0.9 : 0), yaw: kd ? PI + (i - 5.5) * 0.25 : an + PI, y: hop(t, i * 0.13, 0.05, 0.3) }), { keys: [[0, "reachStand", { sL: [-1.1, 0, 0], eL: [-0.5, 0, 0] }], [z, "stand", UP]], face: [[0, "grin"]], talk: [[0, z]] }); }),
      max({ x: 0.4, z: -1.75, yaw: 0, y: 0.0 }, { keys: [[0, "stand", UP]], face: [[0, "grin"]] })],
    props: [B.pizza("pz", (t) => ({ p: [0.4, 0.06, -0.3], r: [0, 0, 0], s: lerp(7.5, 0.4, ease(t, a, z)), hide: t > z + 0.05 })), B.bits("crumbs", [0.4, 0.1, -0.3], z, 0xd9a05a, 14)], ov: (t) => t < z ? <HUGE t={t} at={0.05} text="40 PEOPLE" size={130} /> : <HUGE t={t} at={z} text="GONE." size={220} /> }; } },
  { line: 7, make: (r) => ({ set: "livingroom", light: AM, focus: [0.7, 0.9, -0.3], shadow: 4, cam: push([0.72, 1.5, 2.45], [0.72, 1.0, -0.3], 50, 0.05), update: DAYROOM,
    actors: [max({ x: 0.3, z: -0.4, yaw: 0.5 }, { keys: [[0, "stand"]], face: [[0, "sad"], [r(7, 3), "neutral"]], look: (t) => [0.3 * ease(t, r(7, 1), r(7, 2)), 0.25 * ease(t, r(7, 1), r(7, 2))] })],
    props: [F.prop("table", F.sideTable, TBL, [0, 0, 0], 1.25), F.prop("dish", N.dish, [1.0, 0.78, -0.25]), B.pizza("pz", () => ({ p: [1.0, 0.8, -0.24], r: [0, -0.4, 0], s: 0.8 })), B.bits("crumbs", [0.3, 0.06, 0.4], -3, 0xd9a05a, 14)] }) },
  { line: 7, word: 5, off: -0.1, make: (r) => { const g = r(7, 10) + 0.25; return { set: "livingroom", light: AM, focus: [0.8, 1, -0.3], shadow: 3, cam: push([0.78, 1.5, 1.75], [0.76, 1.12, -0.3], 48, 0.08), update: DAYROOM,
    actors: [max({ x: 0.5, z: -0.4, yaw: 0.55 }, { blend: 0.3, keys: [[0, "stand"], [r(7, 7), "reachStand"], [g + 0.3, "stand", { sR: [-0.9, 0, -0.3], eR: [-2.1, 0, 0], h: [0.12, 0, 0] }]], face: [[0, "neutral"], [r(7, 7), "smug"], [g, "grin"]], look: (t) => [0.3 * (1 - ease(t, g, g + 0.3)), 0.2 * (1 - ease(t, g, g + 0.3))] })],
    props: [F.prop("table", F.sideTable, TBL, [0, 0, 0], 1.25), F.prop("dish", N.dish, [1.0, 0.78, -0.25]), B.pizza("pz", (t) => { const k = ease(t, g, g + 0.4); return { p: [lerp(1.0, 0.62, k), lerp(0.8, 1.3, k), lerp(-0.24, -0.08, k)], r: [(PI / 2) * k, -0.4 * (1 - k), 0], s: 0.8 }; })] }; } },
];

// =================================================================== S15 · THE PHONE
const Y = B.DY, RIVER = (h: Record<string, any>, t: number) => F.street(h, t, { bare: true });
const PANT: Partial<Pose> = { rx: 0.5, sL: [-0.85, 0, 0.05], sR: [-0.85, 0, -0.05], eL: [-0.1, 0, 0], eR: [-0.1, 0, 0], h: [-0.35, 0, 0] };
const LAND: V3 = [0.62, 0.07, 1.75];
const S15: VMake[] = [
  { line: 0, make: () => { const g = 0.24, fl = 0.85; return { set: "street", light: F.SUMMER, focus: [0.2, 1.5, 0], shadow: 5, cam: handheld(D([0.25, Y + 1.5, 3.1], [0.25, Y + 1.45, 2.9], [0.18, Y + 1.12, -0.4], 52), 0.012, 3), update: RIVER,
    actors: [max((t) => ({ x: -0.15, z: lerp(-1.0, -0.5, clamp01((t + 0.3) / 0.6)), yaw: 0, y: Y }), { blend: 0.12, keys: [[0, "stand", LOOKPHONE], [g + 0.05, "shock"]], walk: [[-1, 0.25]], face: [[0, "neutral"], [g, "shock"]], look: (t) => [0.5 * ease(t, g + 0.1, g + 0.5), 0.15 * ease(t, 0.8, 1.2)] }),
      old({ x: 0.68, z: -0.6, yaw: -0.9, y: Y }, { blend: 0.1, keys: [[0, "stand", { sR: [-1.3, 0, 0.5], eR: [-0.9, 0, 0], rx: 0.15 }], [g, "stand", { sR: [-1.35, 0, -0.45], eR: [-0.5, 0, 0], rx: 0.15 }], [g + 0.22, "stand", { sR: [-2.5, 0, 0.5], eR: [-0.1, 0, 0] }], [1.7, "stand", PANT]], face: [[0, "focus"], [1.6, "worried"]] })],
    props: [B.dock(), B.phone((t) => { if (t < g) return { p: [-0.15, Y + 1.03, lerp(-1.0, -0.5, clamp01((t + 0.3) / 0.6)) + 0.33], r: [-0.6, 0, 0] }; const u = (t - g) / fl; return u > 1 ? null : { p: [lerp(-0.05, LAND[0], u), lerp(Y + 1.1, 0.1, u) + 1.25 * Math.sin(PI * u), lerp(-0.15, LAND[2], u)], r: [u * 14, u * 5, 0] }; }), B.splash("sp", LAND, g + fl, 0.8)],
    ov: hook("THAT'S MY", "PHONE!", 2.4) }; } },
  { line: 0, word: 5, off: -0.1, make: () => ({ set: "street", light: F.SUMMER, focus: [0.2, 1.2, 0.2], shadow: 5, cam: D([0.25, Y + 1.95, 3.5], [0.25, Y + 1.85, 3.35], [0.2, Y + 0.75, 0.3], 54), update: RIVER,
    actors: [max({ x: -0.2, z: 0.45, yaw: 0.25, y: Y }, { keys: [[0, "shock"]], face: [[0, "shock"]], look: () => [0.25, 0.45] }), old((t) => ({ x: 0.5, z: -0.25, yaw: -0.35, y: Y + 0.02 * Math.sin(t * 7) }), { keys: st(PANT), face: [[0, "worried"]], talk: [[0, 9]] })],
    props: [B.dock(), B.splash("sp", LAND, -9, 0.9, 1.6)] }) },
  { line: 1, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0.5, 1.4, -0.2], shadow: 3, cam: close({ x: 0.5, z: -0.1, yaw: -0.05, y: Y }, { dist: 2.5, hy: 1.4, fov: 46 }), update: RIVER,
    actors: [old((t) => ({ x: 0.5, z: -0.25, yaw: -0.1, y: Y + 0.025 * Math.sin(t * 7) }), { keys: st({ ...PANT, rx: 0.38 }), face: [[0, "worried"], [r(1, 6), "sad"]], talk: [[0, 9]], look: () => [0, -0.3] })],
    props: [B.dock()], ov: (t) => <HUGE t={t} at={r(1, 2)} text={"YOU,\n+40 YEARS"} size={124} /> }) },
  { line: 2, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0.1, 1.5, 0], shadow: 4, cam: push([0.12, Y + 1.55, 3.0], [0.12, Y + 1.15, -0.1], 52, 0.05), update: RIVER,
    actors: [max({ x: -0.32, z: 0.05, yaw: 0.7, y: Y }, { blend: 0.25, keys: [[0, "stand"], [0.4, "shrug"], [r(2, 7), "stand"]], face: [[0, "confused"]] }),
      old({ x: 0.52, z: -0.05, yaw: -0.7, y: Y }, { blend: 0.2, keys: [[0, "stand", { rx: 0.12 }], [r(2, 7) - 0.1, "stand", { sR: [-0.95, 0, 0], eR: [-0.05, 0, 0], h: [0.2, 0, 0] }]], face: [[0, "focus"]], talk: [[0, r(2, 4) + 0.35], [r(2, 7), r(2, 8) + 0.4]] })],
    props: [B.dock()], ov: (t) => <HUGE t={t} at={r(2, 7)} text={"\"LOOK DOWN.\""} size={116} /> }) },
  { line: 3, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0, 1, 0.7], shadow: 4, cam: D([0, Y + 2.9, 2.75], [0, Y + 2.6, 2.6], [0, Y + 0.35, 0.85], 50), update: RIVER,
    actors: [max({ x: 0, z: 0.78, yaw: 0, y: Y }, { blend: 0.2, keys: [[0, "stand"], [r(3, 1), "lookDown"], [r(3, 3) + 0.2, "lookDown", { sL: [-0.5, 0, -0.9], sR: [-0.5, 0, 0.9] }]], face: [[0, "confused"], [r(3, 3), "shock"]] })],
    props: [B.dock()], ov: (t) => <HUGE t={t} at={r(3, 3)} text={"ONE MORE\nSTEP"} size={130} y={1000} /> }) },
  { line: 4, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0.1, 1.5, -0.2], shadow: 4, cam: push([0.1, Y + 1.5, 2.9], [0.1, Y + 1.18, -0.25], 52, 0.06), update: RIVER,
    actors: [max((t) => ({ x: -0.3, z: lerp(0.6, -0.25, ease(t, 0, 0.9)), yaw: lerp(0, 0.95, ease(t, 0.5, 1.0)), y: Y }), { blend: 0.25, keys: [[0, "stand"], [r(4, 5), "stand", { sR: [-1.25, 0, 0.15], eR: [-0.25, 0, 0] }]], walk: [[0, 0.8]], face: [[0, "shock"], [0.9, "awe"], [r(4, 5), "smile"]], shake: [[r(4, 6), 99]] }),
      old({ x: 0.5, z: -0.25, yaw: -0.95, y: Y }, { blend: 0.25, keys: [[0, "stand"], [r(4, 5), "stand", { sL: [-1.25, 0, -0.15], eL: [-0.25, 0, 0] }]], face: [[0, "neutral"], [r(4, 2), "smile"]], shake: [[r(4, 6), 99]] })],
    props: [B.dock()] }) },
  { line: 5, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0.5, 1.6, -0.2], shadow: 3, cam: close({ x: 0.5, z: -0.25, yaw: -0.1, y: Y }, { dist: 1.85, hy: 1.42, fov: 46 }), update: RIVER,
    actors: [old({ x: 0.5, z: -0.25, yaw: -0.15, y: Y }, { blend: 0.2, keys: [[0, "wave"], [r(5, 3), "stand"]], face: [[0, "smug"]], talk: [[0, r(5, 2) + 0.3]] })], props: [B.dock()] }) },
  { line: 5, word: 5, off: -0.05, make: (r) => { const w0 = r(5, 11), tE = r(6, 0) - 0.5, z = (t: number) => lerp(-0.45, 1.22, clamp01((t - w0) / (tE - w0))), dn = (t: number) => Math.max(0, t - tE);
    return { set: "street", light: F.SUMMER, focus: [0.2, 1.2, 0.3], shadow: 5, cam: D([0.55, Y + 1.5, 4.2], [0.55, Y + 1.4, 4.05], [0.15, Y + 0.85, 0.3], 54), update: RIVER,
    actors: [old((t) => ({ x: 0.3, z: z(t), yaw: 0, y: Math.max(-1.25, Y - 6 * dn(t) * dn(t)) }), { blend: 0.25, keys: [[0, "stand"], [r(5, 6), "stand", LOOKPHONE], [tE + 0.05, "shock"]], walk: [[w0, tE]], face: [[0, "smug"], [r(5, 6), "neutral"], [tE, "shock"]] }, { build: B.oldPhone }),
      max({ x: -0.35, z: -0.8, yaw: 0.2, y: Y }, { blend: 0.2, keys: [[0, "wave"], [r(5, 8), "stand"], [tE - 0.55, "stand", { sR: [-1.5, 0, -0.1], eR: [-0.1, 0, 0] }]], face: [[0, "smile"], [tE - 0.7, "worried"], [tE, "shock"]], talk: [[tE - 0.5, tE]] })],
    props: [B.dock(), B.splash("sp", [0.3, 0.07, 1.3], tE + 0.38, 1.2), B.splash("sp2", [1.45, 0.07, 0.85], tE + 0.9, 0.6)], ov: (t) => <HUGE t={t} at={tE + 0.38} text="SPLASH." size={180} /> }; } },
  { line: 7, off: 0.12, make: (r) => ({ set: "street", light: F.SUMMER, focus: [0, 1.2, 0.6], shadow: 5, cam: push([0.55, Y + 2.0, 4.6], [0.5, Y + 0.45, 0.6], 52, 0.04), update: RIVER,
    actors: [max({ x: -0.3, z: 0.45, yaw: 0.2, y: Y }, { blend: 0.3, keys: [[0, "stand", { h: [0.35, 0, 0] }], [r(7, 2) - 0.1, "stand"]], face: [[0, "worried"], [r(7, 2), "neutral"], [r(7, 4), "smug"]], look: (t) => [0.2 * (1 - ease(t, r(7, 2) - 0.2, r(7, 2))), 0] }),
      old((t) => ({ x: 1.45, z: 0.85, yaw: -0.5, y: -0.95 + 0.04 * Math.sin(t * 5) }), { keys: st({ sR: [-2.9, 0, 0.2], eR: [-0.1, 0, 0], sL: [-1.2, 0, -0.6] }), face: [[0, "shock"]], shake: [[0, 99]] }, { build: B.oldPhone })],
    props: [B.dock(), B.splash("sp", [1.45, 0.07, 0.85], -9, 0.8, 1.5)], ov: (t) => t < r(7, 2) ? <HUGE t={t} at={0.02} text="40 YEARS." size={150} y={120} /> : <HUGE t={t} at={r(7, 4)} text="LEARNED NOTHING." size={88} y={130} /> }) },
];

// =================================================================== S16 · THE SHOES
const SNOW = (h: Record<string, any>, t: number) => F.street(h, t, { bare: true, snow: true });
const GY = B.G, SOCKS = N.maxWith(N.inSocks), RK: V3 = [-1.45, GY, 0.55];
const NOSE: Partial<Pose> = { sL: [-0.75, 0, 0.5], eL: [-2.3, 0, 0] };
const SPR: V3[] = Array.from({ length: 16 }, (_, i) => [2.2 - i * 0.3, i % 2 ? 0.12 : -0.12, -PI / 2] as V3);
const S16: VMake[] = [
  { line: 0, make: () => ({ set: "street", light: DAY, focus: [0, 1, 1.5], shadow: 6, cam: handheld(D([0, 1.1, 3.1], [0, 1.1, 6.6], [0, 0.85, 0.2], 54, [0, 0.85, 3.7]), 0.015, 4), update: SNOW,
    actors: [N.who("girl", B.caveGirl(2), (t) => ({ x: 0.3, z: 0.0 + 1.15 * t, yaw: 0, y: GY + hop(t, 0, 0.05, 0.19) }), { keys: st({ sL: [-2.6, 0, -0.45], sR: [-2.6, 0, 0.45], eL: [-0.25, 0, 0], eR: [-0.25, 0, 0], rx: 0.1 }), walk: [[-9, 999]], face: [[0, "grin"]] }, { rate: 2.6 }),
      max((t) => ({ x: -0.35, z: -1.35 + 1.15 * t, yaw: 0, y: GY + hop(t, 0.1, 0.16, 0.36) }), { keys: st({ sL: [-1.45, 0, 0.2], sR: [-1.45, 0, -0.2], eL: [-0.15, 0, 0], eR: [-0.15, 0, 0], rx: 0.12 }), walk: [[-9, 999]], face: [[0, "shock"]], talk: [[0.2, 1.3], [2.4, 3.3]] }, { build: SOCKS, rate: 1.7 })],
    props: [B.iceage()], ov: hook("20,000", "YEARS AGO", 3.3) }) },
  { line: 0, word: 11, off: -0.1, make: (r) => ({ set: "street", light: DAY, focus: [0, 1.3, 0], shadow: 3, cam: close({ x: 0, z: 0, yaw: 0, y: GY }, { dist: 2.0, hy: 1.36, fov: 46 }),  update: SNOW,
    actors: [max((t) => ({ x: 0, z: 0, yaw: 0, y: GY + hop(t, 0, 0.06, 0.3) }), { keys: [[0, "shrug"]], face: [[0, "confused"], [r(0, 16), "sad"]], talk: [[0, r(0, 16) + 0.35]] }, { build: SOCKS })], props: [B.iceage()] }) },
  { line: 1, make: (r) => { const a = r(1, 4) + 0.1, b = r(1, 7) + 0.25; const fly = (t0: number, s: number) => (t: number) => { const u = (t - t0) / 0.9; return u < 0 || u > 1.6 ? null : { p: [s * (0.45 + 2.4 * u), GY + 1.25 + 1.5 * u - 2.0 * u * u, 0.1 - 1.2 * u] as V3, r: [u * 11, u * 4, 0] as V3 }; };
    return { set: "street", light: DAY, focus: [0, 0.8, 0], shadow: 4, cam: push([0, 1.1, 2.75], [0, 0.88, 0], 48, 0.06), update: SNOW,
    actors: [N.who("girl", B.caveGirl(0), { x: 0, z: 0, yaw: 0, y: GY }, { blend: 0.12, keys: [[0, "stand", { sL: [-1.2, 0, -0.35], sR: [-1.2, 0, 0.35], eL: [-1.0, 0, 0], eR: [-1.0, 0, 0] }], [a, "stand", { sL: [-1.2, 0, -0.35], eL: [-1.0, 0, 0], sR: [-0.3, 0, 1.5], eR: [0, 0, 0] }], [b, "stand", { sL: [-0.3, 0, -1.5], sR: [-0.3, 0, 1.5], eL: [0, 0, 0], eR: [0, 0, 0] }], [b + 0.5, "hipsHands"]], face: [[0, "focus"], [b + 0.4, "grin"]] })],
    props: [B.iceage(), B.shoe("s1", (t) => t < a ? { p: [0.3, GY + 1.02, 0.25], r: [1.2, 0, 0] } : fly(a, 1)(t)), B.shoe("s2", (t) => t < b ? { p: [-0.3, GY + 1.02, 0.25], r: [1.2, 0, 0] } : fly(b, -1)(t))], ov: (t) => <F.Age t={t} n={8} /> }; } },
  { line: 1, word: 10, off: -0.05, make: (r) => { const t1 = r(1, 15), k = (t: number) => ease(t, 0, t1); return { set: "street", light: DAY, focus: [-0.7, 0.8, 0], shadow: 6, cam: D([-0.5, 1.5, 4.4], [-0.9, 1.4, 4.0], [-0.6, 0.8, 0], 52, [-1.1, 0.75, 0]), update: SNOW,
    actors: [N.who("girl", B.caveGirl(0), (t) => ({ x: lerp(0.2, -1.85, k(t)), z: lerp(0.3, 1.4, k(t)), yaw: -PI / 2 + 0.3, y: GY }), { blend: 0.2, keys: [[0, "stand", { sL: [-1.0, 0, 0.6], eL: [-0.2, 0, 0] }], [t1, "stand", N.CROUCH]], walk: [[0, t1]], face: [[0, "focus"]] }, { rate: 2.2 }),
      max((t) => ({ x: lerp(0.85, -1.1, k(t)), z: lerp(0.3, 1.45, k(t)), yaw: -PI / 2 + 0.3, y: GY }), { blend: 0.2, keys: [[0, "stand", { sR: [-1.3, 0, 0], eR: [-0.1, 0, 0], rx: 0.15 }], [t1, "stand", N.CROUCH]], walk: [[0, t1]], face: [[0, "shock"]] }, { build: SOCKS, rate: 1.8 })],
    props: [B.iceage(), F.prop("rock", B.buildRock, RK, [0, 0.2, 0], 1.0)] }; } },
  { line: 2, make: (r) => ({ set: "street", light: DAY, focus: [0, 1.5, -5], shadow: 9, cam: push([-1.5, 1.85, 4.1], [-0.5, 1.3, -5.5], 46, 0.03), update: SNOW,
    actors: [N.who("girl", B.caveGirl(0), { x: -1.75, z: 1.45, yaw: PI, y: GY }, { keys: st(N.CROUCH), face: [[0, "focus"]] }), max({ x: -1.15, z: 1.5, yaw: PI, y: GY }, { keys: st(N.CROUCH), face: [[0, "shock"]] }, { build: SOCKS })],
    props: [B.iceage(), F.prop("rock", B.buildRock, RK, [0, 0.2, 0], 1.0), B.cat((t) => ({ p: [lerp(4.6, 0.1, ease(t, 0.0, 3.3)), GY, -5.2], ry: -PI / 2 + 0.25, run: t < 3.2 ? 0.45 : 0, nose: ease(t, r(2, 8) - 0.5, r(2, 8)) }), 3.3)], ov: (t) => <HUGE t={t} at={r(2, 8)} text={"SNIFF.\nSNIFF."} size={140} /> }) },
  { line: 3, make: () => ({ set: "street", light: DAY, focus: [0, 0.8, 0], shadow: 5, cam: D([-0.6, 1.1, 6.2], [-0.9, 1.1, 6.0], [0.6, 1.35, 0], 50, [0.1, 1.35, 0]), update: SNOW,
    props: [B.iceage(), B.prints("socks", SPR, () => -1, 0xb9c8dc, GY + 0.012, 1.3), B.cat((t) => ({ p: [1.4 - 0.5 * t, GY, 0], ry: -PI / 2, run: 0.35, nose: 1 }), 3)] }) },
  { line: 4, make: (r) => { const sn = r(4, 8) + 0.25, x = (t: number) => lerp(3.6, 1.5, ease(t, 0, r(4, 4))) + 0.6 * ease(t, sn, sn + 0.18); return { set: "street", light: DAY, focus: [0, 0.8, 0], shadow: 5, cam: push([0.4, 1.3, 6.4], [0.5, 1.2, 0], 50, 0.05), update: SNOW,
    props: [B.iceage(), B.shoe("s1", () => ({ p: [-0.75, GY, 0.6], r: [0, 0.9, 0] }), 3.0), B.stink("st", [-0.75, GY + 0.3, 0.6], -9, 2.2), B.cat((t) => ({ p: [x(t), GY, 0], ry: -PI / 2, run: t < r(4, 4) ? 0.4 : 0, nose: 1 - ease(t, sn, sn + 0.15), wide: ease(t, sn, sn + 0.12) }), 3)],
    ov: (t) => <HUGE t={t} at={r(4, 7)} text={"ONE SNIFF."} size={130} /> }; } },
  { line: 4, word: 9, off: -0.12, make: () => ({ set: "street", light: DAY, focus: [1, 1, -2], shadow: 8, cam: D([-0.4, 1.4, 6.4], [-0.4, 1.4, 6.2], [0.7, 1.1, -1.0], 52, [1.8, 1.1, -4]), update: SNOW,
    props: [B.iceage(), B.shoe("s1", () => ({ p: [-0.75, GY, 0.6], r: [0, 0.9, 0] }), 3.0), B.stink("st", [-0.75, GY + 0.3, 0.6], -9, 2.2), B.puffs("pf", [1.9, GY, 0], 0.05), B.puffs("pf2", [3.1, GY, -1.6], 0.45),
      B.cat((t) => { const u = Math.min(1.6, t) ** 1.6; return { p: [2.1 + 4.6 * u, GY, -5.2 * u], ry: 2.42, run: 2.4, wide: 1 }; }, 3)], ov: (t) => <HUGE t={t} at={0.25} text={"GONE."} size={200} /> }) },
  { line: 5, make: (r) => ({ set: "street", light: DAY, focus: [-0.9, 1, 0], shadow: 4, cam: push([-0.9, 1.25, 3.1], [-0.9, 0.95, 0], 50, 0.06), update: SNOW,
    actors: [N.who("girl", B.caveGirl(0), { x: -0.4, z: 0, yaw: -0.55, y: GY }, { keys: st({ ...NOSE, sR: [-1.35, 0, -0.75], eR: [-0.05, 0, 0], h: [0, 0.4, 0] }), face: [[0, "worried"]] }),
      max({ x: -1.5, z: 0, yaw: 0.6, y: GY }, { blend: 0.3, keys: [[0, "stand"], [r(5, 2), "stand", { sL: [-1.2, 0, 0.3], eL: [-0.3, 0, 0] }]], face: [[0, "awe"], [r(5, 6), "confused"]] }, { build: SOCKS })],
    props: [B.iceage(), F.prop("rock", B.buildRock, [-2.6, GY, -1.2], [0, 0.2, 0], 1.0), B.shoe("s2", () => ({ p: [-0.95, GY + 0.86, 0.3], r: [0.3, 1.2, 0] }), 1.7), B.stink("st", [-0.95, GY + 1.0, 0.3], -9, 0.9)] }) },
  { line: 6, make: (r) => { const st2 = r(6, 6); return { set: "street", light: DAY, focus: [-0.9, 1, 0], shadow: 4, cam: push([-0.72, 1.3, 3.3], [-0.72, 1.0, 0], 50, 0.05), update: SNOW,
    actors: [max({ x: -1.35, z: 0, yaw: 0.25, y: GY }, { blend: 0.3, keys: [[0, "stand", HOLD2], [r(6, 3), "stand", { sL: [-2.6, 0, -0.4], eL: [-0.2, 0, 0], sR: [-0.6, 0, 0.3], eR: [-1.2, 0, 0] }], [st2 + 0.3, "stand", HOLD2]], face: [[0, "smile"], [r(6, 3), "grin"], [st2 + 0.25, "sad"]], look: (t) => [0.45 * ease(t, st2, st2 + 0.3), 0] }, { build: SOCKS }),
      N.who("girl", B.caveGirl(0), (t) => ({ x: lerp(-0.45, -0.12, ease(t, st2, st2 + 0.5)), z: 0, yaw: -0.5, y: GY + hop(t, st2, 0.07, 0.5) * (t < st2 + 0.5 ? 1 : 0) }), { keys: st({ ...NOSE, h: [0, 0.3, 0] }), face: [[0, "worried"]] })],
    props: [B.iceage(), F.prop("rock", B.buildRock, [-2.6, GY, -1.2], [0, 0.2, 0], 1.0), B.shoe("s2", (t) => { const k = ease(t, r(6, 3), r(6, 3) + 0.3) - ease(t, st2 + 0.3, st2 + 0.6); return { p: [-1.33 - 0.42 * k, GY + 1.02 + 1.0 * k, 0.42 - 0.3 * k], r: [0.2, 0.4, 0] }; }, 1.7), B.stink("st", [-1.33, GY + 1.2, 0.42], -9, 0.8)],
    ov: (t) => <HUGE t={t} at={st2} text={"NOBODY\nIS PROUD."} size={130} /> }; } },
];
/** cover only: Max's own future self about to grab the phone */
export const SHORTS4: VMake[][] = [S13, S14, S15, S16];
export type { VDef };
