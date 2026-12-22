/**
 * Video 07: "You Can Read Everyone's Christmas Wish for 24 Hours"
 * Shot list timed to studio/public/episodes/video07/words.json (sentence starts − 0.12 s, see vo_build/sentences.txt).
 * Wish tags are 3D sprites over heads (ActorSpec.tag), so they follow the camera.
 */
import React from "react";
import { Cam, handheld, type CamPreset } from "../../lib/camera/rig";
import type { LightPreset } from "../../lib/lighting/presets";
import { duneY } from "../v04/sets";
import { type Rig } from "../v04/people";
import type { Perf, Pose } from "../v04/anim";
import { ChapterTag, BigText } from "../v04/overlays";
import * as T from "../v04/tex";
import { NameCard6, PhoneText, QuoteCard, RuleStamp, Chip } from "../v06/overlays";
import { Tag } from "../v09/overlays";
import { P7, phoneR, coffee, mail, bags, sweater } from "./people";
import { FIRE, CARPOS, fireAt, twinkle, stoneMesh, newsBox, type SetName7 } from "./world";
import { RuleCards, NoteCard, CallPill, EndCard7, GOLD } from "./overlays";

type V3 = [number, number, number];
export type At = { x: number; z: number; yaw: number; y?: number };
export type WishTag = { at: number; text: string; to?: string; ch?: number; chd?: number; scr?: [number, number]; y?: number; dim?: number; scale?: number; drop?: number };
export type ActorSpec = { id: string; build: () => Rig; at: At | ((t: number) => At); perf: Perf; attach?: (rig: Rig) => void; tag?: WishTag };
export type ShotDef = {
  at: number; set: SetName7; light: LightPreset; focus?: V3; shadow?: number; cam: CamPreset; actors?: ActorSpec[];
  update?: (h: Record<string, any>, t: number, dur: number) => void;
  ov?: (t: number, dur: number) => React.ReactNode; sat?: number; macro?: boolean; memory?: boolean; noHud?: boolean; hudPulse?: (t: number) => number;
};

// ------------------------------------------------------------------ lights
const L: Record<string, LightPreset> = {
  bedNight: { sky: 0x070b16, hemi: { sky: 0x3a4a7a, ground: 0x0a0a12, intensity: 0.6 }, key: { color: 0x8fa8ff, intensity: 1.1, dir: [0.6, 1.4, -1.2], shadow: true }, fill: { color: 0x6a80c0, intensity: 0.75, dir: [3, 2, 4] }, rim: { color: 0xffb060, intensity: 1.2, dir: [-2, 3, -5] }, exposure: 1.15 },
  bedMorning: { sky: 0xffe6c0, hemi: { sky: 0xfff0dc, ground: 0x8a7a6a, intensity: 0.9 }, key: { color: 0xffe0b0, intensity: 1.8, dir: [0.6, 1.4, -1.2], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.5, dir: [3, 2, 4] }, rim: { color: 0xffd9a0, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.0 },
  streetDay: { sky: 0xc8d4e4, fog: { color: 0xd8e0ea, density: 0.02 }, hemi: { sky: 0xeef2fa, ground: 0xb8c0cc, intensity: 1.1 }, key: { color: 0xfff4e6, intensity: 1.6, dir: [3, 5, 4], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffffff, intensity: 0.8, dir: [-2, 3, -6] }, exposure: 1.0 },
  streetDusk: { sky: 0x2a3a6a, fog: { color: 0x3a4a7a, density: 0.03 }, hemi: { sky: 0x6a7ab0, ground: 0x2a2a3a, intensity: 0.6 }, key: { color: 0xffb070, intensity: 1.1, dir: [-4, 1.5, 2], shadow: true }, fill: { color: 0x7a8ad0, intensity: 0.5, dir: [4, 2, 3] }, rim: { color: 0xffc890, intensity: 1.0, dir: [-2, 3, -6] }, exposure: 1.1 },
  mall: { sky: 0xe8dcc8, hemi: { sky: 0xfff4e4, ground: 0xb8a890, intensity: 1.0 }, key: { color: 0xfff0d8, intensity: 1.8, dir: [2, 5, 3], shadow: true }, fill: { color: 0xffe8d0, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffd8a0, intensity: 1.0, dir: [-2, 3, -6] }, exposure: 1.0 },
  mallSad: { sky: 0xb8b4c0, hemi: { sky: 0xd8d8e8, ground: 0x8a8a90, intensity: 0.85 }, key: { color: 0xe8e8f0, intensity: 1.4, dir: [2, 5, 3], shadow: true }, fill: { color: 0xc8d0e8, intensity: 0.5, dir: [-4, 2, 3] }, rim: { color: 0xd8d0c0, intensity: 0.8, dir: [-2, 3, -6] }, exposure: 0.95 },
  living: { sky: 0x1a1a2a, hemi: { sky: 0xffd8b0, ground: 0x3a2a20, intensity: 0.6 }, key: { color: 0xffc080, intensity: 1.5, dir: [-2, 2.5, 1.5], shadow: true }, fill: { color: 0x8aa0d8, intensity: 0.4, dir: [4, 2, 3] }, rim: { color: 0xffb060, intensity: 1.1, dir: [2, 3, -5] }, exposure: 1.1 },
  car: { sky: 0x05070d, hemi: { sky: 0x3a4a7a, ground: 0x14100c, intensity: 0.55 }, key: { color: 0xffd8a8, intensity: 0.9, dir: [0.2, 1, 2], shadow: false }, fill: { color: 0x5a8ad0, intensity: 0.35, dir: [2, 1.5, 1] }, rim: { color: 0x6a80c0, intensity: 0.8, dir: [0, 2, -3] }, exposure: 1.1 },
  desert: { sky: 0x070c1c, fog: { color: 0x0a1226, density: 0.012 }, hemi: { sky: 0x4a5a9a, ground: 0x1a1410, intensity: 0.45 }, key: { color: 0x9fb6ff, intensity: 0.8, dir: [-3, 3, -4], shadow: false }, fill: { color: 0x2a3a6a, intensity: 0.3, dir: [4, 2, 3] }, rim: { color: 0x8fb0ff, intensity: 0.6, dir: [-2, 3, -6] }, exposure: 1.15 },
  memory: { sky: 0xffe0b0, hemi: { sky: 0xfff0d0, ground: 0x8a6a4a, intensity: 1.1 }, key: { color: 0xffd090, intensity: 2.2, dir: [0.8, 2.2, -2.2], shadow: true }, fill: { color: 0xffe0c0, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffd090, intensity: 1.2, dir: [-2, 3, -5] }, exposure: 1.1 },
};

// ------------------------------------------------------------------ helpers
const PI = Math.PI;
const A = (id: string, build: () => Rig, at: ActorSpec["at"], perf: Perf, tag?: WishTag, attach?: (r: Rig) => void): ActorSpec => ({ id, build, at, perf, tag, attach });
const S = (pos: V3, look: V3, fov = 36) => Cam.static(pos, look, fov);
const D = (from: V3, to: V3, look: V3, fov = 36, lookTo?: V3) => Cam.dolly(from, to, look, { fov, lookTo, ease: "smooth" });
const HH = (c: CamPreset, a = 0.01, seed = 3) => handheld(c, a, seed);
const face = (...k: [number, any][]) => k;
const st = (extra: Partial<Pose> = {}): Perf["keys"] => [[0, "stand", extra]];
const yawTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const dz = (x: number, z: number, yaw = 0): At => ({ x, z, yaw, y: duneY(x, z) });
const dy = (x: number, z: number, y: number) => duneY(x, z) + y;

// marks
// bedroom: bed at x≈-2.3, nightstand (-1.25, -2.3); Mom stands near the door side
const MAXBED: At = { x: -1.7, z: -1.05, yaw: PI / 2 };
const MOMDOOR: At = { x: 1.1, z: 0.6, yaw: yawTo([1.1, 0.6], [-1.7, -1.05]) };
const MAXMIRROR: At = { x: 0.2, z: -0.6, yaw: 0 };
// street: house door at z≈-2.97, porch top y=0.27
const MAXDOOR: At = { x: -0.15, z: -2.55, yaw: 0, y: 0.27 };
const VISITOR: At = { x: 0.45, z: -1.85, yaw: PI - 0.35, y: 0.27 };
// mall
const SANTA: At = { x: 0, z: -3.25, yaw: 0, y: 0.26 };
const KIDLAP: At = { x: 0.08, z: -2.95, yaw: 0.25, y: 0.55 };
const NORAW: At = { x: 3.6, z: 0.72, yaw: 0 };
const MAXW: At = { x: 3.5, z: 2.1, yaw: PI };
// living room: Mom on the floor facing +x, Max across
const MOMFLOOR: At = { x: -0.6, z: 0.15, yaw: PI / 2 };
const MAXFLOOR: At = { x: 0.85, z: 0.2, yaw: -PI / 2 };
// car (facing +z)
const DRIVER: At = { x: -0.38, z: 0.06, yaw: 0, y: 0.02 };
const PASS: At = { x: 0.38, z: 0.06, yaw: 0, y: 0.02 };
// desert
const DADX = FIRE[0] + 0.25, DADZ = FIRE[2] - 0.6;
const MAXSTOPX = FIRE[0] - 0.75, MAXSTOPZ = FIRE[2] + 1.6;
const DAD: At = dz(DADX, DADZ, yawTo([DADX, DADZ], [MAXSTOPX, MAXSTOPZ]));
const DADBACK: At = dz(DADX, DADZ, yawTo([DADX, DADZ], [MAXSTOPX, MAXSTOPZ]) + PI);
const MAXSTOP: At = dz(MAXSTOPX, MAXSTOPZ, yawTo([MAXSTOPX, MAXSTOPZ], [DADX, DADZ]));
const DADROCK: At = { x: FIRE[0] + 0.9, z: FIRE[2] - 0.5, yaw: yawTo([FIRE[0] + 0.9, FIRE[2] - 0.5], [FIRE[0], FIRE[2]]) - 0.6, y: duneY(FIRE[0] + 0.9, FIRE[2] - 0.5) - 0.16 };
const fx = (dx: number, dyy: number, dzz: number): V3 => [FIRE[0] + dx, dy(FIRE[0] + dx, FIRE[2] + dzz, dyy), FIRE[2] + dzz];


// framing helpers (V07 fixes): face + tag close-up, over Dad's shoulder, Dad in profile, two-shots
const fwd = (yaw: number): [number, number] => [Math.sin(yaw), Math.cos(yaw)];
/** close-up that keeps the face AND the tag above it: camera in front of the actor (rotated by `side`) */
const closeOn = (a: At, hy: number, o: { dist?: number; side?: number; fov?: number; up?: number } = {}) => {
  const d = o.dist ?? 2.2, [fx_, fz_] = fwd(a.yaw + (o.side ?? 0)), base = (a.y ?? 0) + hy, cy = base + (o.up ?? 0.1);
  return D([a.x + fx_ * d, cy, a.z + fz_ * d], [a.x + fx_ * (d - 0.22), cy, a.z + fz_ * (d - 0.22)], [a.x, base + 0.24, a.z], o.fov ?? 30);
};
const DF = fwd(DAD.yaw), DB = DAD.y ?? 0;
/** behind Dad, over his shoulder: back of his head, his tag, Max beyond */
const behindDad = (o: { back?: number; side?: number; h?: number; fov?: number; push?: number } = {}) => {
  const b = o.back ?? 2.0, sd = o.side ?? 1.6, h = o.h ?? 1.95, p = o.push ?? 0.2;
  const P = (bb: number): V3 => [DADX - DF[0] * bb + DF[1] * sd * RS, DB + h, DADZ - DF[1] * bb - DF[0] * sd * RS];
  const lx = DADX + (MAXSTOPX - DADX) * 0.75, lz = DADZ + (MAXSTOPZ - DADZ) * 0.75;
  return D(P(b), P(b - p), [lx, dy(lx, lz, 1.75), lz], o.fov ?? 40);
};
/** Dad in profile, from the side away from the fire, so half his face stays in shadow */
const RS = (() => { const r: [number, number] = [DF[1], -DF[0]]; const fr = [FIRE[0] - DADX, FIRE[2] - DADZ]; return r[0] * fr[0] + r[1] * fr[1] > 0 ? -1 : 1; })();
const dadProfile = (o: { dist?: number; fwdk?: number; fov?: number; hy?: number } = {}) => {
  const d = o.dist ?? 1.7, k = o.fwdk ?? 0.35, hy = o.hy ?? 1.55;
  const P = (dd: number): V3 => [DADX + DF[1] * RS * dd + DF[0] * k, DB + hy + 0.05, DADZ - DF[0] * RS * dd + DF[1] * k];
  return D(P(d), P(d - 0.15), [DADX, DB + hy, DADZ], o.fov ?? 30);
};
/** Max and Dad side by side, camera perpendicular to the line between them */
const twoShot = (o: { dist?: number; y?: number; ly?: number; fov?: number } = {}) => {
  const mx = (DADX + MAXSTOPX) / 2, mz = (DADZ + MAXSTOPZ) / 2, lx = DADX - MAXSTOPX, lz = DADZ - MAXSTOPZ, n = Math.hypot(lx, lz);
  const px = (lz / n) * RS, pz = (-lx / n) * RS, d = o.dist ?? 3.6, base = duneY(mx, mz);
  return D([mx + px * d, base + (o.y ?? 1.45), mz + pz * d], [mx + px * (d - 0.25), base + (o.y ?? 1.45), mz + pz * (d - 0.25)], [mx, base + (o.ly ?? 1.3), mz], o.fov ?? 36);
};

// poses
const SIT_CAR: Partial<Pose> = { hL: [-1.5, 0, -0.05], hR: [-1.5, 0, 0.05], kL: [1.45, 0, 0], kR: [1.45, 0, 0], y: -0.3 };
const DRIVE: Partial<Pose> = { ...SIT_CAR, sL: [-1.1, 0, 0.25], sR: [-1.1, 0, -0.25], eL: [-0.7, 0, 0], eR: [-0.7, 0, 0] };
const WRAP: Partial<Pose> = { sL: [-0.9, 0, 0.3], sR: [-0.9, 0, -0.3], eL: [-0.9, 0, 0], eR: [-0.9, 0, 0], h: [0.35, 0, 0] };
const SHRUG = "shrug";

// story beats on sets
const fairy = (h: Record<string, any>, t: number) => h.fairy && twinkle(h.fairy, t);
const goldStone = (h: Record<string, any>, k: number) => { if (!h.stone) return; h.stone.material.color.setHex(0xf2bf45); if (h.stone.material.emissive) h.stone.material.emissive.setHex(0xffa020); h.stoneLight.color?.setHex(0xffb040); h.stoneLight.intensity = 0.5 + 2.6 * k; h.stoneGlow.material.color?.setHex(0xffc040); h.stoneGlow.material.opacity = 0.4 + 0.5 * k; h.stoneGlow.scale.setScalar(0.4 + 0.4 * k); };
const mallLife = (h: Record<string, any>, t: number) => { twinkle(h.lights, t); twinkle(h.bulbs, t); };
const living = (h: Record<string, any>, t: number) => { twinkle(h.bulbs, t); h.snow(t); };
const streetLife = (h: Record<string, any>, t: number) => { twinkle(h.lights, t); h.snow(t); };
const drive = (h: Record<string, any>, t: number) => { h.roadMap.offset.set(0, -((t * 0.6) % 1)); const u = (t * 0.35) % 1; h.passing.material.opacity = u < 0.15 ? Math.sin((u / 0.15) * PI) * 0.8 : 0; h.passing.position.z = 1.2 - u * 3; };
const desertNight = (h: Record<string, any>, t: number, fire = 1) => { h.pin.visible = false; fireAt(h, t, fire); };
const flashCar = (h: Record<string, any>, t: number, at: number) => { const on = !((t > at && t < at + 0.25) || (t > at + 0.5 && t < at + 0.75)); h.heads.forEach((g: any) => (g.material.opacity = on ? 0.9 : 0.15)); h.beams.forEach((s: any) => (s.intensity = on ? 30 : 4)); };
const stoneIn = (color: number, emissive: number, side: "L" | "R" = "R") => (rig: Rig) => { const g = stoneMesh(color, emissive); g.position.set(0, -0.12, 0.06); (side === "R" ? rig.armR.wr : rig.armL.wr).add(g); };
const boxIn = (rig: Rig) => { const b = newsBox(0.16); b.position.set(-0.12, -0.14, 0.08); rig.armR.wr.add(b); };
const keysIn = (rig: Rig) => { const k = stoneMesh(0xc8c8d0, 0x000000, 0); k.scale.setScalar(0.5); k.position.set(0, -0.12, 0.04); rig.armR.wr.add(k); };

// recurring actor builders
const MAX = (at: ActorSpec["at"], perf: Perf, tag?: WishTag, attach?: (r: Rig) => void) => A("max", P7.max, at, perf, tag, attach);
const MOM = (at: ActorSpec["at"], perf: Perf, tag?: WishTag, attach?: (r: Rig) => void) => A("mom", P7.mom, at, { seed: 5, ...perf }, tag, attach);
const DADA = (at: ActorSpec["at"], perf: Perf, tag?: WishTag, attach?: (r: Rig) => void) => A("dad", P7.dad, at, { seed: 17, ...perf }, tag, attach);
const NORA = (at: ActorSpec["at"], perf: Perf, tag?: WishTag) => A("nora", P7.nora, at, { seed: 7, ...perf }, tag);
const TYLER = (at: ActorSpec["at"], perf: Perf, tag?: WishTag) => A("tyler", P7.tyler, at, { seed: 4, ...perf }, tag);
const SANTA_A = (perf: Perf, tag?: WishTag) => A("santa", P7.santa, SANTA, { seed: 21, ...perf }, tag);

// tag texts
const T_DAD_WISH = "TAKE MAX WITH ME";

// ------------------------------------------------------------------ the shots
const SHOTS_RAW: ShotDef[] = [
  // ============ HOOK (desert, 10:15 PM)
  // 1.00 "For twenty four hours, you can see what everyone secretly wants for Christmas."
  { at: 0, set: "desert", light: L.desert, focus: [FIRE[0], FIRE[1] + 1, FIRE[2]], shadow: 6, cam: D([FIRE[0] - 2.4, dy(FIRE[0] - 2.4, FIRE[2] + 5.5, 1.5), FIRE[2] + 5.5], [FIRE[0] - 1.8, dy(FIRE[0] - 1.8, FIRE[2] + 4.2, 1.45), FIRE[2] + 4.2], fx(0.2, 1.4, -0.5), 34),
    actors: [DADA(DADBACK, { keys: st({ h: [0.1, 0, 0] }) }, { at: 1.2, text: T_DAD_WISH, scr: [1.2, 99] })], update: (h, t) => desertNight(h, t) },
  // 6.24 "But before midnight, you read your dad's wish, and you could lose your mom forever."
  { at: 6.12, set: "desert", light: L.desert, focus: [CARPOS[0], CARPOS[1] + 1, CARPOS[2]], shadow: 6, cam: D(fx(1.2, 1.3, -1.6), fx(1.0, 1.32, -1.3), [CARPOS[0], CARPOS[1] + 0.8, CARPOS[2]], 30),
    actors: [DADA(DADBACK, { keys: st() }, { at: 0, text: T_DAD_WISH, scr: [0, 99] }), MOM({ x: CARPOS[0] + 0.9, z: CARPOS[2] - 1.2, yaw: PI, y: CARPOS[1] }, { keys: st() }, { at: 2.8, text: "MAX COMES HOME", scale: 1.6 })],
    update: (h, t) => desertNight(h, t) },

  // ============ HOW IT STARTED (bedroom, 11:59 PM Dec 23)
  // 12.14 "You're Max." 13.00 "Nineteen." 14.16 "And today is December twenty fourth." 17.32 desert meeting
  { at: 12.02, set: "bedroom", light: L.bedNight, focus: [-1.7, 1.0, -1.05], shadow: 4, cam: D([0.2, 1.3, 0.6], [-0.1, 1.3, 0.3], [-1.7, 1.15, -1.05], 34),
    actors: [MAX(MAXBED, { keys: [[0, "phone"]], face: face([0, "worried"]) }, undefined, phoneR)], update: (h, t) => { fairy(h, t); goldStone(h, 0); },
    ov: (t) => <><NameCard6 t={t} at={0.15} out={5.0} sub="19 · DEC 24" /><PhoneText t={t} at={5.4} from="D" text="December 24th. Come alone." /></> },
  // 20.70 "Come alone, he said." 22.12 "But your own notes said, don't go alone."
  { at: 20.58, macro: true, set: "bedroom", light: L.bedNight, focus: [-1.7, 1.0, -1.05], shadow: 3, cam: D([-0.9, 1.45, -0.6], [-1.0, 1.42, -0.7], [-1.7, 1.38, -1.05], 30),
    actors: [MAX(MAXBED, { keys: [[0, "phone"]], face: face([0, "worried"], [1.6, "focus"]) }, undefined, phoneR)], update: (h, t) => { fairy(h, t); goldStone(h, 0); },
    ov: (t) => <><PhoneText t={t} at={0} out={1.5} from="D" text="December 24th. Come alone." /><QuoteCard t={t} at={1.6} out={4.2} text="Don't go alone." /></> },
  // 24.80 "At midnight, the stone turns gold."
  { at: 24.68, macro: true, set: "bedroom", light: L.bedNight, focus: [-1.2, 0.6, -2.1], shadow: 3, cam: D([-0.85, 0.86, -1.45], [-1.0, 0.8, -1.7], [-1.22, 0.66, -2.2], 30),
    update: (h, t) => { fairy(h, t); h.clockFace.material.map = T.clockTex(t > 0.6 ? "12:00" : "11:59"); goldStone(h, Math.min(1, Math.max(0, (t - 0.6) / 1.0))); }, ov: (t) => <ChapterTag text="12:00 AM" sub="DEC 24" t={t} /> },
  // 27.00 Mom says goodnight 31.96 "Eight hours of sleep."
  { at: 26.88, set: "bedroom", light: L.bedNight, focus: [1.1, 1.0, 0.6], shadow: 4, cam: D([-1.0, 1.35, -0.6], [-0.8, 1.38, -0.4], [1.1, 1.55, 0.6], 34),
    actors: [MOM(MOMDOOR, { keys: [[0, "stand"], [0.4, "wave"], [1.6, "stand"]], face: face([0, "smile"]), talk: [[0.3, 1.2]] }, { at: 4.95, text: "8 HOURS OF SLEEP" })], update: (h, t) => { fairy(h, t); goldStone(h, 1); } },
  // 33.62 "Same, Mom."
  { at: 33.50, macro: true, set: "bedroom", light: L.bedNight, focus: [-1.7, 1.2, -1.05], shadow: 3, cam: S([-0.7, 1.4, -0.7], [-1.7, 1.38, -1.05], 30),
    actors: [MAX(MAXBED, { keys: st({ ...{ hL: [-1.5, 0, -0.05], hR: [-1.5, 0, 0.05], kL: [1.45, 0, 0], kR: [1.45, 0, 0], y: -0.21 } }), face: face([0, "grin"]) })], update: (h, t) => { fairy(h, t); goldStone(h, 1); } },

  // ============ RULES (bedroom morning)
  // 34.88 rules 37.58 one tag 38.98 one thing 41.76 not what they say 43.88 actually want 45.56 face to face 48.02 not your own
  { at: 34.76, set: "bedroom", light: L.bedMorning, focus: [0.2, 1.3, -0.6], shadow: 4, cam: D([0.25, 1.55, 1.6], [0.25, 1.55, 1.2], [0.2, 1.5, -0.6], 34),
    actors: [MAX(MAXMIRROR, { keys: [[0, "stand"], [10.5, "stand", { h: [-0.35, 0, 0] }]], face: face([0, "focus"], [10.6, "confused"]) }, { at: 11.2, text: "???", dim: 0.55 })], update: (h, t) => goldStone(h, 1),
    ov: (t) => <><ChapterTag text="8:00 AM" sub="DEC 24" t={t} /><RuleCards t={t} times={[2.7, 6.9, 10.7, 13.15]} rules={["ONE TAG EACH", "WHAT THEY REALLY WANT", "FACE TO FACE ONLY", "NOT YOURS"]} /></> },

  // ============ MAILMAN (street, day)
  // 49.86 test on the mailman 51.72 Merry Christmas 53.64 tag 56.56 Fair.
  { at: 49.74, set: "street", light: L.streetDay, focus: [0.2, 1, -2.2], shadow: 6, cam: D([2.4, 1.75, 0.2], [2.2, 1.75, 0.0], [0.15, 1.95, -2.2], 40),
    actors: [MAX(MAXDOOR, { keys: [[0, "stand"], [2.2, "reachStand"], [3.0, "stand"]], face: face([0, "focus"], [6.8, "smug"]) }), A("mail", P7.mailman, VISITOR, { keys: [[0, "reachStand"], [3.0, "stand"]], face: face([0, "smile"], [3.6, "sad"]), talk: [[1.9, 3.2]], seed: 3 }, { at: 3.9, text: "A DOG THAT LIKES ME" }, mail)],
    update: (h, t) => streetLife(h, t), ov: (t) => <Tag t={t} at={4.6} out={6.6} text="woof woof woof" x={1250} y={560} color="#F6F1E7" /> },

  // ============ TYLER (street door, 10 AM)
  // 58.28 Tyler shows up at ten. 59.52 ask 61.70 shrugs 62.60 Nothing, man. 63.82 I'm grown.
  { at: 58.16, set: "street", light: L.streetDay, focus: [0.2, 1, -2.2], shadow: 6, cam: HH(S([-1.8, 1.55, 0.6], [0.3, 1.55, -2.1], 36)),
    actors: [MAX(MAXDOOR, { keys: st(), face: face([0, "smile"]), talk: [[1.4, 3.3]] }), TYLER(VISITOR, { keys: [[0, "stand"], [3.4, SHRUG], [4.8, "stand"]], face: face([0, "smile"], [3.5, "smug"]), talk: [[4.4, 6.5]] })],
    update: (h, t) => streetLife(h, t), ov: (t) => <ChapterTag text="10:00 AM" t={t} /> },
  // 65.10 tag: a remote control car
  { at: 64.98, macro: true, set: "street", light: L.streetDay, focus: [0.45, 1.5, -1.85], shadow: 4, cam: closeOn(VISITOR, 1.45, { side: -1.15, dist: 2.5 }),
    actors: [TYLER(VISITOR, { keys: [[0, "armsCross"]], face: face([0, "smug"]) }, { at: 0.25, text: "A REMOTE CONTROL CAR" })], update: (h, t) => streetLife(h, t) },
  // 67.94 You don't say anything. 69.32 You just write it down.
  { at: 67.82, macro: true, set: "street", light: L.streetDay, focus: [-0.15, 1.4, -2.55], shadow: 4, cam: S([0.6, 1.5, -1.3], [-0.15, 1.45, -2.55], 30),
    actors: [MAX(MAXDOOR, { keys: [[0, "stand"], [1.4, "holdLetter"]], face: face([0, "focus"]) }, undefined, phoneR)], update: (h, t) => streetLife(h, t),
    ov: (t) => <Chip t={t} at={1.6} text="NOTED: Tyler = RC car" x={1150} y={430} color={GOLD} /> },
  // 70.96 he asks what you want 72.46 you don't know 74.68 can't see your own
  { at: 70.84, set: "street", light: L.streetDay, focus: [0, 1.3, -2.2], shadow: 5, cam: S([2.6, 1.75, -2.1], [0.15, 1.95, -2.25], 38),
    actors: [MAX(MAXDOOR, { keys: [[0, "stand"], [2.0, "stand", { h: [-0.4, 0, 0] }]], face: face([0, "focus"], [1.8, "confused"]) }, { at: 2.4, text: "???", dim: 0.55 }), TYLER(VISITOR, { keys: [[0, "point"], [1.2, "stand"]], face: face([0, "smile"]), talk: [[0, 1.4]] })],
    update: (h, t) => streetLife(h, t) },
  // 76.14 weird all month 78.44 about your dad?
  { at: 76.02, set: "street", light: L.streetDay, focus: [0.45, 1.5, -1.85], shadow: 4, cam: S([-0.55, 1.95, -2.88], [0.45, 1.85, -1.85], 40),
    actors: [TYLER(VISITOR, { keys: st({ h: [0.08, 0, 0.1] }), face: face([0, "worried"]), talk: [[0.1, 3.4]] }, { at: 0, text: "A REMOTE CONTROL CAR" })], update: (h, t) => streetLife(h, t) },
  // 79.74 nothing 81.26 tag doesn't believe you 82.94 keeps saying
  { at: 79.62, set: "street", light: L.streetDay, focus: [0.15, 1.3, -2.2], shadow: 6, cam: D([2.6, 1.6, -1.1], [2.4, 1.62, -1.2], [0.1, 1.85, -2.2], 40),
    actors: [MAX(MAXDOOR, { keys: [[0, SHRUG], [1.0, "stand"]], face: face([0, "smile"]), talk: [[0.1, 1.2]] }), TYLER(VISITOR, { keys: [[0, "armsCross"]], face: face([0, "smug"]) }, { at: 0, text: "A REMOTE CONTROL CAR", scale: 1.15 })],
    update: (h, t) => streetLife(h, t) },

  // ============ THE MALL (2 PM)
  // 86.21 present for your mom 89.27 On Christmas Eve. 90.83 Big mistake.
  { at: 86.09, set: "mall", light: L.mall, focus: [0, 1, -1], shadow: 10, cam: D([5.5, 2.6, 6.0], [4.5, 2.4, 5.0], [0, 1.2, -2.5], 44),
    actors: [MAX((t) => ({ x: 2.4 - t * 0.35, z: 3.6 - t * 0.2, yaw: -PI * 0.65 }), { keys: [[0, "stand"]], walk: [[0, 5.5]], face: face([0, "worried"]) }),
      A("e1", P7.worker.bind(null, 0), { x: 1.8, z: 0.2, yaw: 0.4 }, { keys: st(), seed: 1 }), A("e2", P7.her, { x: -1.6, z: 1.0, yaw: -0.6 }, { keys: st(), seed: 2 }, undefined, bags), A("e3", P7.tiredDad, { x: 3.0, z: -0.6, yaw: 2.4 }, { keys: st(), seed: 3 }, undefined, bags),
      A("e4", P7.teen, { x: -3.2, z: -1.0, yaw: 0.9 }, { keys: st(), seed: 4 }), A("e5", P7.oldman, { x: 4.6, z: 0.8, yaw: -2.0 }, { keys: st(), seed: 6 }, undefined, coffee), A("kidq", P7.kid, { x: 2.4, z: -1.0, yaw: PI }, { keys: st(), seed: 8 })],
    update: (h, t) => mallLife(h, t), ov: (t) => <><ChapterTag text="2:00 PM" sub="CHRISTMAS EVE" t={t} /><BigText t={t} at={4.6} out={5.6} text="BIG MISTAKE." size={110} color="#ff8a7a" y={760} /></> },
  // 91.75 mall cop: to sit down
  { at: 91.63, set: "mall", light: L.mall, focus: [2.5, 1.4, -0.2], shadow: 4, cam: S([1.2, 1.6, 1.9], [2.5, 1.7, -0.2], 32),
    actors: [A("cop", P7.cop, { x: 2.5, z: -0.2, yaw: -0.6 }, { keys: st({ rx: 0.06 }), face: face([0, "sad"]), seed: 9 }, { at: 0.3, text: "TO SIT DOWN" })], update: (h, t) => mallLife(h, t) },
  // 93.95 every worker: to go home
  { at: 93.83, set: "mall", light: L.mall, focus: [-1.5, 1.4, 3.6], shadow: 5, cam: D([-1.4, 1.7, 1.2], [-1.4, 1.75, 1.5], [-1.5, 1.8, 3.7], 46),
    actors: [0, 1, 2].map((i) => A("w" + i, P7.worker.bind(null, i), { x: -2.4 + i * 0.9, z: 3.75, yaw: PI }, { keys: st(), face: face([0, ["sad", "worried", "neutral"][i]]), seed: 10 + i }, { at: 0.2 + i * 0.45, text: "TO GO HOME" }))
      .concat([A("w3", P7.worker.bind(null, 3), { x: 0.4, z: 3.5, yaw: PI - 0.3 }, { keys: st(), face: face([0, "sad"]), seed: 14 }, { at: 1.65, text: "TO GO HOME" })]),
    update: (h, t) => mallLife(h, t) },
  // 96.43 Santa wants one thing 97.77 beard to stop itching
  { at: 96.31, set: "mall", light: L.mall, focus: [0, 1.2, -3.2], shadow: 5, cam: D([0.4, 1.5, -0.4], [0.3, 1.5, -0.8], [0, 1.45, -3.2], 34),
    actors: [SANTA_A({ keys: [[0, "sit"], [1.2, "sit", { sR: [-0.4, 0, 0.6], eR: [-2.3, 0, 0], h: [0, 0, 0.1] }], [2.2, "sit", { sR: [-0.4, 0, 0.62], eR: [-2.4, 0, 0], h: [0, 0, -0.1] }], [3.2, "sit", { sR: [-0.4, 0, 0.6], eR: [-2.3, 0, 0], h: [0, 0, 0.1] }]], face: face([0, "worried"]) }, { at: 1.35, text: "FOR THIS BEARD TO STOP ITCHING" })],
    update: (h, t) => mallLife(h, t) },
  // 100.35 couple fighting over a sweater 103.07 her tag 105.27 his tag
  { at: 100.23, set: "mall", light: L.mall, focus: [-4, 1.2, 2.3], shadow: 5, cam: S([-4.0, 1.55, 5.3], [-4.0, 1.6, 2.2], 36),
    actors: [A("her", P7.her, { x: -4.45, z: 2.3, yaw: 0.6 }, { keys: [[0, "stand", { sR: [-1.0, 0, 0], eR: [-0.4, 0, 0] }]], face: face([0, "worried"]), talk: [[0, 1.5]], seed: 2 }, { at: 2.85, text: "HIM TO PICK IT HIMSELF" }, sweater(0x3a8a5a)),
      A("him", P7.him, { x: -3.55, z: 2.3, yaw: -0.6 }, { keys: [[0, "stand", { sR: [-1.0, 0, 0], eR: [-0.4, 0, 0] }]], face: face([0, "confused"]), talk: [[1.6, 2.7]], seed: 3 }, { at: 5.05, text: "TO KNOW WHAT SHE WANTS" }, sweater(0xc0392b))],
    update: (h, t) => mallLife(h, t) },
  // 107.31 lean over and help 109.13 don't explain how
  { at: 107.19, set: "mall", light: L.mall, focus: [-3.6, 1.2, 2.4], shadow: 5, cam: D([-1.6, 1.6, 4.6], [-1.8, 1.6, 4.4], [-3.7, 1.3, 2.0], 36),
    actors: [MAX({ x: -3.0, z: 2.75, yaw: -2.2 }, { keys: [[0, "stand"], [0.4, "stand", { rx: 0.15, h: [0.1, -0.3, 0] }]], face: face([0, "smug"]), talk: [[0.5, 1.6]] }),
      A("him", P7.him, (t) => t < 1.6 ? { x: -3.55, z: 2.3, yaw: -0.6 } : { x: -3.55 - Math.min(1, (t - 1.6) / 1.2) * 1.4, z: 2.3 - Math.min(1, (t - 1.6) / 1.2) * 1.4, yaw: -2.3 }, { keys: st(), walk: [[1.6, 2.8]], face: face([0, "confused"], [1.0, "awe"]), seed: 3 }),
      A("her", P7.her, { x: -4.45, z: 2.3, yaw: 0.6 }, { keys: st(), face: face([0, "worried"], [2.6, "grin"]), seed: 2 })],
    update: (h, t) => mallLife(h, t) },
  // 110.53 still don't know 112.75 red scarf 114.35 It's fine. 115.07 It's a scarf.
  { at: 110.41, set: "mall", light: L.mall, focus: [-1.5, 1.2, 2.6], shadow: 5, cam: HH(S([-0.2, 1.55, 1.2], [-1.5, 1.4, 2.7], 34)),
    actors: [MAX({ x: -1.5, z: 2.55, yaw: PI - 0.3 }, { keys: [[0, "stand"], [2.2, "holdLetter"]], face: face([0, "worried"], [2.3, "confused"], [3.9, "smile"]) }), A("cashier", P7.worker.bind(null, 1), { x: -1.4, z: 3.75, yaw: PI }, { keys: st(), face: face([0, "neutral"]), seed: 11 }, { at: 0.2, text: "TO GO HOME" })],
    update: (h, t) => mallLife(h, t), ov: (t) => <Chip t={t} at={2.4} text="RED SCARF $19.99" x={1250} y={420} color="#ff8a7a" /> },

  // ============ THE KID
  // 115.71 boy climbs onto Santa's lap 118.67 Santa asks
  { at: 115.59, set: "mall", light: L.mall, focus: [0, 1, -3.0], shadow: 5, cam: D([1.8, 1.4, 0.4], [1.5, 1.38, 0.0], [0, 1.1, -3.1], 34),
    actors: [SANTA_A({ keys: [[0, "sit"]], face: face([0, "smile"]), talk: [[3.0, 4.2]] }, { at: 0, text: "FOR THIS BEARD TO STOP ITCHING" }), A("kid", P7.kid, (t) => t < 1.4 ? { x: 0.5 - 0.3 * t / 1.4, z: -2.4 - 0.4 * t / 1.4, yaw: -2.6 } : KIDLAP, { keys: [[0, "stand"], [1.4, "sit"]], face: face([0, "focus"]), seed: 8 })],
    update: (h, t) => mallLife(h, t) },
  // 120.39 A pony
  { at: 120.27, macro: true, set: "mall", light: L.mall, focus: [0.08, 1.2, -2.95], shadow: 3, cam: S([0.35, 1.25, -1.6], [0.08, 1.15, -2.95], 30),
    actors: [A("kid", P7.kid, KIDLAP, { keys: [[0, "sit"]], face: face([0, "smile"]), talk: [[0.1, 1.0]], seed: 8 }), SANTA_A({ keys: [[0, "sit"]], face: face([0, "smile"]) })],
    update: (h, t) => mallLife(h, t), ov: (t) => <Tag t={t} at={0.2} out={2.1} text={'"A pony!"'} x={1150} y={300} color="#F6F1E7" /> },
  // 122.65 His tag says something else. 124.41 Mom and dad in the same room.
  { at: 122.53, macro: true, set: "mall", light: L.mallSad, focus: [0.08, 1.2, -2.95], shadow: 3, sat: 0.75, cam: D([0.3, 1.3, -1.7], [0.22, 1.3, -1.95], [0.08, 1.4, -2.95], 30),
    actors: [A("kid", P7.kid, KIDLAP, { keys: [[0, "sit"]], face: face([0, "neutral"], [2.0, "sad"]), seed: 8 }, { at: 1.4, text: "MOM AND DAD IN THE SAME ROOM" })], update: (h, t) => mallLife(h, t) },
  // 126.73 That's the first one that hurts. (the parents, far apart, on their phones)
  { at: 126.61, set: "mall", light: L.mallSad, focus: [3.7, 1.2, -0.3], shadow: 6, sat: 0.7, cam: D([3.7, 1.6, 4.2], [3.7, 1.6, 3.8], [3.7, 1.3, -0.3], 40),
    actors: [A("kmom", P7.kidMom, { x: 2.3, z: -0.6, yaw: 0.3 }, { keys: [[0, "phone"]], face: face([0, "sad"]), seed: 12 }, undefined, phoneR), A("kdad", P7.kidDad, { x: 5.2, z: 0.2, yaw: -0.4 }, { keys: [[0, "phone"]], face: face([0, "worried"]), seed: 13 }, undefined, phoneR)],
    update: (h, t) => mallLife(h, t) },
  // 129.03 After that, you notice it everywhere. (old man) 131.39 Under all the funny ones, the real ones. (teen, tired dad)
  { at: 128.91, set: "mall", light: L.mallSad, focus: [-5, 1.3, -1], shadow: 4, sat: 0.75, cam: D([-3.4, 1.55, 0.8], [-3.6, 1.55, 0.6], [-5, 1.6, -1], 32),
    actors: [A("old", P7.oldman, { x: -5, z: -1, yaw: 0.8 }, { keys: [[0, "stand", { sR: [-0.6, 0, 0.1], eR: [-1.3, 0, 0] }]], face: face([0, "sad"]), seed: 6 }, { at: 0.3, text: "ONE MORE CHRISTMAS WITH RUTH" }, coffee)], update: (h, t) => mallLife(h, t) },
  { at: 131.27, set: "mall", light: L.mallSad, focus: [4.2, 1.3, -2], shadow: 5, sat: 0.75, cam: S([2.4, 1.6, 1.6], [4.6, 1.5, -2.2], 38),
    actors: [A("teen", P7.teen, { x: 3.6, z: -2.0, yaw: 0.7 }, { keys: [[0, "phone"]], face: face([0, "sad"]), seed: 4 }, { at: 0.2, text: "A TEXT BACK" }, phoneR),
      A("tired", P7.tiredDad, { x: 5.4, z: -1.6, yaw: -0.5 }, { keys: st({ rx: 0.08, h: [0.15, 0, 0] }), face: face([0, "worried"]), seed: 3 }, { at: 1.4, text: "TO NOT BE TIRED" }, bags)], update: (h, t) => mallLife(h, t) },

  // ============ NORA
  // 134.97 And then there's Nora. 136.11 Two weeks ago, she said yes. 137.77 wrapping presents
  { at: 134.85, set: "mall", light: L.mall, focus: [3.6, 1.2, 0.8], shadow: 4, cam: D([3.9, 1.45, 3.4], [3.8, 1.45, 3.1], [3.6, 1.3, 0.8], 30),
    actors: [NORA(NORAW, { keys: [[0, "stand", WRAP], [3.0, "stand", { ...WRAP, h: [0.0, 0, 0] }]], face: face([0, "focus"], [3.0, "grin"]) })], update: (h, t) => mallLife(h, t),
    ov: (t) => <NameCard6 t={t} at={0.3} out={3.6} name="NORA" sub="SAID YES · 2 WEEKS AGO" color="#f2c230" /> },
  // 139.43 you ask 140.69 Honestly? 141.61 Nothing. 142.65 I'm good.
  { at: 139.31, set: "mall", light: L.mall, focus: [3.55, 1.3, 1.4], shadow: 4, cam: S([5.0, 1.55, 2.6], [3.5, 1.4, 1.3], 34),
    actors: [NORA(NORAW, { keys: [[0, "stand", { h: [-0.05, 0, 0] }], [1.6, SHRUG], [2.8, "stand"]], face: face([0, "smile"], [1.3, "grin"]), talk: [[1.3, 3.6]] }), MAX(MAXW, { keys: st(), face: face([0, "smile"]), talk: [[0.1, 1.1]] })],
    update: (h, t) => mallLife(h, t) },
  // 143.89 Her tag says, Max calls first.
  { at: 143.77, macro: true, set: "mall", light: L.mall, focus: [3.6, 1.5, 0.72], shadow: 3, cam: closeOn(NORAW, 1.35, { side: -0.2, dist: 2.4 }),
    actors: [NORA(NORAW, { keys: st(), face: face([0, "smile"]) }, { at: 0.2, text: "MAX CALLS FIRST" })], update: (h, t) => mallLife(h, t) },
  // 146.17 take out your phone and call her 149.17 two feet away
  { at: 146.05, set: "mall", light: L.mall, focus: [3.5, 1.3, 1.5], shadow: 4, cam: S([1.8, 1.5, 2.6], [3.6, 1.45, 1.2], 34),
    actors: [MAX(MAXW, { keys: [[0, "stand"], [0.8, "phone"]], face: face([0, "focus"], [2.5, "grin"]) }, undefined, phoneR), NORA(NORAW, { keys: st(), face: face([0, "confused"]) }, { at: 0, text: "MAX CALLS FIRST" })],
    update: (h, t) => mallLife(h, t), ov: (t) => <><CallPill t={t} at={1.2} out={4.3} text="Calling Nora…" x={760} y={300} /><Chip t={t} at={3.0} text="2 FEET AWAY" x={1000} y={620} color={GOLD} /></> },
  // 150.55 She picks up. 152.15 Hi. Hi.
  { at: 150.43, macro: true, set: "mall", light: L.mall, focus: [3.6, 1.5, 0.72], shadow: 3, cam: closeOn(NORAW, 1.35, { side: -0.15, dist: 2.3 }),
    actors: [NORA(NORAW, { keys: [[0, "stand"], [0.4, "phone"]], face: face([0, "confused"], [0.9, "grin"]), talk: [[1.6, 2.2]] }, { at: 0, text: "MAX CALLS FIRST" }, )],
    update: (h, t) => mallLife(h, t), ov: (t) => <><Tag t={t} at={1.6} out={3.6} text={'"Hi."'} x={1200} y={330} color="#f2c230" /><Tag t={t} at={2.3} out={3.6} text={'"Hi."'} x={600} y={420} color="#F6F1E7" /></> },
  // 154.29 her tag changes 156.63 letter by letter 158.07 Never mind. This is better.
  { at: 154.17, macro: true, set: "mall", light: L.mall, focus: [3.6, 1.5, 0.72], shadow: 3, cam: closeOn(NORAW, 1.35, { side: 0.15, dist: 2.4 }),
    actors: [NORA(NORAW, { keys: [[0, "phone"]], face: face([0, "grin"]) }, { at: 0, text: "MAX CALLS FIRST", to: "NEVER MIND. THIS IS BETTER.", ch: 0.6, chd: 3.0 })], update: (h, t) => mallLife(h, t) },
  // 159.91 So that's a new rule. 160.91 A wish can change.
  { at: 159.79, set: "mall", light: L.mall, focus: [3.5, 1.3, 1.5], shadow: 4, cam: S([5.2, 1.5, 3.0], [3.5, 1.45, 1.4], 34),
    actors: [MAX(MAXW, { keys: [[0, "phone"]], face: face([0, "grin"]) }, undefined, phoneR), NORA(NORAW, { keys: [[0, "phone"]], face: face([0, "grin"]) }, { at: 0, text: "NEVER MIND. THIS IS BETTER." })],
    update: (h, t) => mallLife(h, t), ov: (t) => <RuleStamp t={t} at={1.0} text="5. A WISH CAN CHANGE" /> },
  // 162.11 she asks what you want 163.65 the truth 164.73 don't know 165.23 can't see yours
  { at: 161.99, set: "mall", light: L.mall, focus: [3.5, 1.3, 1.6], shadow: 4, cam: S([2.2, 1.55, 3.4], [3.6, 1.5, 1.2], 32),
    actors: [MAX(MAXW, { keys: [[0, "stand"], [2.0, "stand", { h: [-0.35, 0, 0] }]], face: face([0, "smile"], [2.0, "confused"]), talk: [[1.7, 3.6]] }, { at: 2.6, text: "???", dim: 0.55 }), NORA(NORAW, { keys: st(), face: face([0, "smile"]), talk: [[0.1, 1.4]] })],
    update: (h, t) => mallLife(h, t) },
  // 166.13 looks at you 167.43 I think you want your dad to show up
  { at: 166.01, macro: true, set: "mall", light: L.mall, focus: [3.6, 1.5, 0.72], shadow: 3, cam: D([3.3, 1.55, 2.2], [3.35, 1.56, 2.0], [3.6, 1.55, 0.72], 28),
    actors: [NORA(NORAW, { keys: st({ h: [0.05, 0, 0.08] }), face: face([0, "focus"], [1.4, "sad"]), talk: [[1.4, 3.6]] })], update: (h, t) => mallLife(h, t) },
  // 170.15 so you tell her 173.57 doesn't laugh 174.61 don't go alone 176.35 text me when you're back
  { at: 170.03, set: "mall", light: L.mall, focus: [3.5, 1.3, 1.4], shadow: 4, cam: D([5.4, 1.5, 3.2], [5.1, 1.5, 2.9], [3.5, 1.4, 1.4], 34),
    actors: [MAX(MAXW, { keys: st({ h: [0.15, 0, 0] }), face: face([0, "worried"]), talk: [[0.1, 3.2]] }), NORA(NORAW, { keys: [[0, "stand"], [4.4, "reachStand"]], face: face([0, "worried"], [4.4, "smile"]), talk: [[4.5, 8.4]] })],
    update: (h, t) => mallLife(h, t), ov: (t) => <><QuoteCard t={t} at={4.6} out={6.3} text="Don't go alone." /><QuoteCard t={t} at={6.3} out={8.6} text="And text me when you're back." /></> },

  // ============ PROFESSOR HART (street, dusk)
  // 178.94 on your way home 182.00 the man who knew your dad 185.16 Merry Christmas 187.88 then his tag
  { at: 178.82, set: "street", light: L.streetDusk, focus: [0.2, 1, 2.8], shadow: 8, cam: D([-3.6, 1.6, 5.8], [-3.0, 1.6, 5.4], [0.2, 1.3, 2.8], 38),
    actors: [MAX((t) => ({ x: -1.5 + Math.min(t, 4) * 0.25, z: 2.8, yaw: PI / 2 }), { keys: st(), walk: [[0, 4]], face: face([0, "worried"]) }),
      A("hart", P7.hart, (t) => ({ x: 2.0 - Math.min(t, 4) * 0.25, z: 2.85, yaw: -PI / 2 }), { keys: [[0, "stand"], [6.4, "wave"], [7.6, "stand"]], walk: [[0, 4]], face: face([0, "neutral"], [6.3, "smile"]), talk: [[6.4, 7.6]], seed: 6 }, { at: 9.1, text: "DANNY TO FORGIVE ME" })],
    update: (h, t) => streetLife(h, t), ov: (t) => <ChapterTag text="4:40 PM" t={t} /> },
  // 190.64 Danny to forgive me.
  { at: 187.76, macro: true, set: "street", light: L.streetDusk, focus: [1.0, 1.5, 2.85], shadow: 4, cam: closeOn({ x: 1.0, z: 2.85, yaw: -PI / 2 }, 1.48, { side: 0.3, dist: 2.7 }),
    actors: [A("hart", P7.hart, { x: 1.0, z: 2.85, yaw: -PI / 2 }, { keys: st(), face: face([0, "smile"], [2.5, "sad"]), seed: 6 }, { at: 0.3, text: "DANNY TO FORGIVE ME" })], update: (h, t) => streetLife(h, t),
    ov: (t) => <Chip t={t} at={3.0} text="DANNY = DAD" x={1220} y={640} color={GOLD} /> },
  // 192.28 forgive you for what?
  { at: 192.16, macro: true, set: "street", light: L.streetDusk, focus: [0, 1.5, 2.8], shadow: 4, cam: S([1.3, 1.55, 3.5], [0.0, 1.52, 2.8], 30),
    actors: [MAX({ x: 0.0, z: 2.8, yaw: PI / 2 }, { keys: st(), face: face([0, "worried"]), talk: [[0.1, 2.2]] })], update: (h, t) => streetLife(h, t) },
  // 194.92 long time 197.54 found something 201.22 paid 202.50 I didn't.
  { at: 194.80, macro: true, set: "street", light: L.streetDusk, focus: [1.0, 1.5, 2.85], shadow: 4, cam: D([-0.2, 1.5, 3.4], [-0.15, 1.5, 3.3], [1.0, 1.6, 2.85], 26),
    actors: [A("hart", P7.hart, { x: 1.0, z: 2.85, yaw: -PI / 2 }, { keys: [[0, "stand"], [0.3, "stand", { h: [-0.25, 0, 0] }], [1.6, "stand"]], face: face([0, "sad"]), talk: [[2.7, 8.4]], seed: 6 }, { at: 0, text: "DANNY TO FORGIVE ME" })],
    update: (h, t) => streetLife(h, t), ov: (t) => <QuoteCard t={t} at={3.0} out={8.6} text="He paid for it. I didn't." /> },
  // 203.60 be careful tonight, Max. 206.10 walks away 207.40 tag doesn't change
  { at: 203.48, set: "street", light: L.streetDusk, focus: [1.5, 1, 2.8], shadow: 8, cam: D([-1.8, 1.5, 4.6], [-1.6, 1.5, 4.4], [1.5, 1.3, 2.8], 36),
    actors: [MAX({ x: 0.0, z: 2.8, yaw: PI / 2 }, { keys: st(), face: face([0, "worried"]) }),
      A("hart", P7.hart, (t) => t < 2.5 ? { x: 1.0, z: 2.85, yaw: -PI / 2 } : { x: 1.0 + (t - 2.5) * 0.7, z: 2.85, yaw: PI / 2 }, { keys: st(), walk: [[2.5, 9]], face: face([0, "sad"]), talk: [[0.1, 1.9]], seed: 6 }, { at: 0, text: "DANNY TO FORGIVE ME" })],
    update: (h, t) => streetLife(h, t), ov: (t) => <QuoteCard t={t} at={0.2} out={2.4} text="Be careful tonight, Max." /> },

  // ============ MOM (living room, 5:30 PM)
  // 210.40 wrapping presents on the floor 213.26 In newspaper. 214.08 always done it that way.
  { at: 210.28, set: "livingroom", light: L.living, focus: [-0.3, 0.6, 0.1], shadow: 5, cam: D([0.6, 1.5, 2.9], [0.4, 1.4, 2.5], [-0.2, 0.6, 0.0], 36),
    actors: [MOM(MOMFLOOR, { keys: [[0, "sitFloor", { sL: [-0.6, 0, 0.3], sR: [-0.6, 0, -0.3], eL: [-0.8, 0, 0], eR: [-0.8, 0, 0], h: [0.3, 0, 0] }]], face: face([0, "focus"]) })],
    update: (h, t) => living(h, t), ov: (t) => <ChapterTag text="5:30 PM" t={t} /> },
  // 215.40 Your dad taught me 217.30 never had money for real paper
  { at: 215.28, macro: true, set: "livingroom", light: L.memory, focus: [0.1, 0.1, 0.1], shadow: 2, sat: 0.75, memory: true, cam: D([0.35, 0.55, 0.55], [0.3, 0.5, 0.45], [0.1, 0.08, 0.1], 30),
    update: (h, t) => living(h, t), ov: (t) => <QuoteCard t={t} at={0.2} out={3.9} text="We never had money for real paper." /> },
  // 219.46 you ask 221.32 Oh, I don't need anything
  { at: 219.34, set: "livingroom", light: L.living, focus: [0.1, 0.7, 0.15], shadow: 5, cam: S([-0.4, 1.4, 2.7], [0.4, 0.8, -0.1], 42),
    actors: [MOM(MOMFLOOR, { keys: [[0, "sitFloor", { h: [0.0, 0.3, 0] }]], face: face([0, "smile"]), talk: [[2.0, 3.8]] }), MAX({ x: 1.4, z: -0.4, yaw: -2.2 }, { keys: st(), face: face([0, "smile"]), talk: [[0.2, 1.8]] })],
    update: (h, t) => living(h, t) },
  // 223.56 tag: Danny comes home 225.86 your dad's name
  { at: 223.44, macro: true, set: "livingroom", light: L.living, focus: [-0.6, 0.9, 0.15], shadow: 3, cam: closeOn(MOMFLOOR, 0.8, { dist: 2.5, side: 0.45 }),
    actors: [MOM(MOMFLOOR, { keys: [[0, "sitFloor", { h: [0.05, 0.2, 0] }]], face: face([0, "smile"], [1.6, "sad"]) }, { at: 0.25, text: "DANNY COMES HOME", y: 1.45 })], update: (h, t) => living(h, t) },
  // 226.72 you told me you made him go
  { at: 226.60, set: "livingroom", light: L.living, focus: [0.1, 0.6, 0.15], shadow: 4, cam: S([-0.3, 1.2, 2.3], [0.2, 0.75, 0.1], 40),
    actors: [MAX(MAXFLOOR, { keys: [[0, "sitFloor"]], face: face([0, "worried"]), talk: [[0.1, 1.9]] }), MOM(MOMFLOOR, { keys: [[0, "sitFloor"]], face: face([0, "sad"]) }, { at: 0, text: "DANNY COMES HOME", y: 1.45 })],
    update: (h, t) => living(h, t) },
  // 228.72 I did, she says. 229.94 tag stays exactly the same.
  { at: 228.60, macro: true, set: "livingroom", light: L.living, focus: [-0.6, 0.9, 0.15], shadow: 3, cam: closeOn(MOMFLOOR, 0.8, { dist: 2.3, side: 0.7 }),
    actors: [MOM(MOMFLOOR, { keys: [[0, "sitFloor", { h: [0.15, 0, 0] }]], face: face([0, "sad"]), talk: [[0.1, 0.8]] }, { at: 0, text: "DANNY COMES HOME", y: 1.45 })], update: (h, t) => living(h, t),
    ov: (t) => <Chip t={t} at={1.4} text="TRUE" x={1250} y={640} color="#7ad07a" /> },
  // 232.84 Both things are true. 233.88 She made him leave. 234.86 And she wants him back.
  { at: 232.72, set: "livingroom", light: L.living, focus: [0.3, 0.6, 0], shadow: 5, cam: D([-1.6, 1.6, 2.6], [-1.3, 1.55, 2.3], [0.5, 0.8, -0.3], 36),
    actors: [MAX(MAXFLOOR, { keys: [[0, "sitFloor"]], face: face([0, "sad"]) }), MOM(MOMFLOOR, { keys: [[0, "sitFloor", { h: [0.3, 0, 0] }]], face: face([0, "sad"]) }, { at: 0, text: "DANNY COMES HOME", y: 1.45 })],
    update: (h, t) => living(h, t), ov: (t) => <><Chip t={t} at={1.1} out={3.7} text="MADE HIM LEAVE" x={420} y={560} color="#ff8a7a" /><Chip t={t} at={2.1} out={3.7} text="WANTS HIM BACK" x={1180} y={560} color={GOLD} /></> },
  // 236.56 so you tell her 237.86 about the desert 239.24 about tonight
  { at: 236.44, macro: true, set: "livingroom", light: L.living, focus: [0.85, 0.8, 0.2], shadow: 3, cam: S([-0.2, 1.0, 1.0], [0.85, 0.85, 0.2], 30),
    actors: [MAX(MAXFLOOR, { keys: [[0, "sitFloor", { sR: [-1.1, 0, 0.1], eR: [-0.4, 0, 0] }]], face: face([0, "worried"]) }, undefined, phoneR)], update: (h, t) => living(h, t),
    ov: (t) => <PhoneText t={t} at={0.4} from="D" text="December 24th. Come alone." /> },
  // 240.90 her tag changes 242.34 one letter at a time 244.18 Max comes home.
  { at: 240.78, macro: true, set: "livingroom", light: L.living, focus: [-0.6, 0.9, 0.15], shadow: 3, cam: closeOn(MOMFLOOR, 0.8, { dist: 2.5, side: 0.35 }),
    actors: [MOM(MOMFLOOR, { keys: [[0, "sitFloor", { h: [0.0, 0.25, 0] }]], face: face([0, "shock"], [2.4, "focus"]) }, { at: 0, text: "DANNY COMES HOME", to: "MAX COMES HOME", ch: 0.3, chd: 3.0, y: 1.45 })], update: (h, t) => living(h, t) },
  // 245.04 stands up, grabs keys 247.58 Then I'm driving. 249.06 He said come alone 250.92 He's said a lot of things
  { at: 244.92, set: "livingroom", light: L.living, focus: [0, 1.2, 0.2], shadow: 5, cam: S([0.2, 1.5, 3.0], [0.1, 1.3, 0.1], 38),
    actors: [MOM((t) => ({ x: -0.6 + Math.min(1, t / 1.2) * 0.2, z: 0.15, yaw: PI / 2 - Math.min(1, t / 1.2) * 0.4 }), { keys: [[0, "sitFloor"], [1.0, "stand"]], face: face([0, "focus"]), talk: [[2.6, 3.6], [6.0, 8.4]] }, { at: 0, text: "MAX COMES HOME", y: 2.0 }, keysIn),
      MAX({ x: 0.85, z: 0.2, yaw: -PI / 2 }, { keys: [[0, "sitFloor"], [3.0, "stand"]], face: face([0, "shock"], [4.2, "worried"]), talk: [[4.2, 5.8]] })],
    update: (h, t) => living(h, t), ov: (t) => <><QuoteCard t={t} at={2.6} out={4.1} text="Then I'm driving." /><QuoteCard t={t} at={6.0} out={8.8} text="He's said a lot of things." /></> },

  // ============ THE DRIVE (car, night)
  // 253.96 four hours of highway 255.46 radio 257.78 doesn't say a word
  { at: 253.84, macro: true, set: "car", light: L.car, focus: [0, 1.0, 0], shadow: 2, cam: S([0.0, 1.1, 1.22], [0.0, 1.0, 0.0], 52),
    actors: [MOM(DRIVER, { keys: [[0, "sit", DRIVE]], face: face([0, "focus"]) }, { at: 0.3, text: "MAX COMES HOME", y: 1.5, scale: 0.75 }), MAX(PASS, { keys: [[0, "sit", SIT_CAR]], face: face([0, "worried"]) })],
    update: (h, t) => drive(h, t), ov: (t) => <><ChapterTag text="6:10 PM - 10:15 PM" sub="4 HOURS" t={t} /><Tag t={t} at={1.6} out={4.5} text="old Christmas songs" x={1150} y={640} color="#F6F1E7" /></> },
  // 261.68 past the third hour 265.28 He made you pancakes 267.58 the morning he left 268.60 probably don't remember
  { at: 261.56, macro: true, set: "car", light: L.car, focus: [-0.38, 1.1, 0.06], shadow: 2, cam: S([0.1, 1.1, 1.22], [-0.38, 1.05, 0.0], 40),
    actors: [MOM(DRIVER, { keys: [[0, "sit", DRIVE]], face: face([0, "focus"], [3.6, "smile"]), talk: [[3.7, 8.6]] }, { at: 0, text: "MAX COMES HOME", y: 1.5, scale: 0.75 })], update: (h, t) => drive(h, t) },
  // memory flash (kitchen, warm): Dad flipping pancakes, nine-year-old Max at the table
  { at: 267.46, set: "kitchen", light: L.memory, focus: [-0.45, 1.0, -0.4], shadow: 4, sat: 0.7, memory: true, noHud: true, cam: S([0.3, 1.45, 2.0], [0.0, 1.0, -0.5], 42),
    actors: [DADA({ x: -0.45, z: -0.8, yaw: PI / 2 }, { keys: [[0, "stand", { sR: [-0.9, 0, -0.2], eR: [-1.2, 0, 0] }]], face: face([0, "grin"]) }), A("kidmax", P7.kid, { x: 0.6, z: -0.1, yaw: -PI / 2 + 0.3 }, { keys: st(), face: face([0, "grin"]), seed: 2 })],
    update: (h) => { if (h.envelope) h.envelope.visible = false; }, ov: (t) => <ChapterTag text="NOV 2, 2016" sub="THE MORNING HE LEFT" t={t} align="right" /> },
  // 270.60 You remember. 271.38 You remember it twice.
  { at: 270.48, macro: true, set: "car", light: L.car, focus: [0.38, 1.1, 0.06], shadow: 2, cam: S([-0.05, 1.1, 1.22], [0.38, 1.05, 0.0], 40),
    actors: [MAX(PASS, { keys: [[0, "sit", { ...SIT_CAR, h: [0.15, 0.3, 0] }]], face: face([0, "sad"]) })], update: (h, t) => drive(h, t) },
  // 273.04 the road turns into sand 275.58 far out in the dark, a fire
  { at: 272.92, set: "desert", light: L.desert, focus: [CARPOS[0], CARPOS[1] + 1, CARPOS[2]], shadow: 6, cam: D([CARPOS[0] - 2.5, dy(CARPOS[0] - 2.5, CARPOS[2] + 6, 3.4), CARPOS[2] + 6], [CARPOS[0] - 1.6, dy(CARPOS[0] - 1.6, CARPOS[2] + 4.5, 3.2), CARPOS[2] + 4.5], fx(0, 0.6, 0), 38),
    update: (h, t) => desertNight(h, t), ov: (t) => <ChapterTag text="10:15 PM" t={t} /> },
  // 278.92 Mom stops the car. 280.30 I'll be right here. 282.18 Lights on.
  { at: 278.80, macro: true, set: "car", light: L.car, focus: [-0.38, 1.1, 0.06], shadow: 2, cam: S([0.1, 1.1, 1.22], [-0.32, 1.05, 0.0], 42),
    actors: [MOM(DRIVER, { keys: [[0, "sit", { ...SIT_CAR, h: [0, 0.5, 0] }]], face: face([0, "worried"]), talk: [[1.4, 3.2]] }, { at: 0, text: "MAX COMES HOME", y: 1.5, scale: 0.75 })],
    update: (h) => { h.roadMap.offset.set(0, 0.3); }, ov: (t) => <QuoteCard t={t} at={1.5} out={4.6} text="I'll be right here. Lights on." /> },

  // ============ DAD (desert)
  // 283.60 walk toward the fire 284.90 your shadow goes first
  { at: 283.48, set: "desert", light: L.desert, focus: [FIRE[0] - 1, FIRE[1] + 1, FIRE[2] + 3], shadow: 8, cam: D([CARPOS[0] + 0.6, dy(CARPOS[0] + 0.6, CARPOS[2] - 3.0, 1.0), CARPOS[2] - 3.0], [CARPOS[0] + 1.0, dy(CARPOS[0] + 1.0, CARPOS[2] - 4.0, 1.1), CARPOS[2] - 4.0], fx(-0.4, 0.9, 0.6), 40),
    actors: [MAX((t) => { const u = Math.min(1, t / 3.4), x = CARPOS[0] + 0.3 + (MAXSTOPX - CARPOS[0] - 0.3) * (0.15 + u * 0.4), z = CARPOS[2] - 1.5 + (MAXSTOPZ - CARPOS[2] + 1.5) * (0.15 + u * 0.4); return dz(x, z, yawTo([CARPOS[0], CARPOS[2]], [MAXSTOPX, MAXSTOPZ])); }, { keys: st(), walk: [[0, 3.4]], face: face([0, "worried"]) }),
      DADA(DADBACK, { keys: st() }, { at: 0, text: T_DAD_WISH, scr: [0, 99] })], update: (h, t) => desertNight(h, t) },
  // 286.92 a man is standing there 289.44 gray jacket 290.30 he turns around
  { at: 286.80, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1, DADZ], shadow: 5, cam: D([MAXSTOPX - 0.6, dy(MAXSTOPX, MAXSTOPZ, 1.6), MAXSTOPZ + 1.4], [MAXSTOPX - 0.5, dy(MAXSTOPX, MAXSTOPZ, 1.6), MAXSTOPZ + 1.1], [DADX, dy(DADX, DADZ, 1.4), DADZ], 34),
    actors: [DADA((t) => ({ ...DAD, yaw: t < 3.4 ? DADBACK.yaw : DADBACK.yaw + Math.min(1, (t - 3.4) / 0.9) * PI }), { keys: st() }, { at: 0, text: T_DAD_WISH, scr: [0, 99] })],
    update: (h, t) => desertNight(h, t) },
  // 292.42 Hi, Max.
  { at: 292.30, macro: true, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1.4, DADZ], shadow: 3, cam: behindDad(),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "awe"]) }), DADA(DAD, { keys: st(), face: face([0, "smile"]), talk: [[0.1, 0.9]] }, { at: 0, text: T_DAD_WISH, scr: [0, 99] })], update: (h, t) => desertNight(h, t),
    ov: (t) => <QuoteCard t={t} at={0.1} out={1.6} text="Hi, Max." /> },
  // 294.02 first time you've heard his voice in ten years
  { at: 293.90, macro: true, set: "desert", light: L.desert, focus: [MAXSTOPX, FIRE[1] + 1.4, MAXSTOPZ], shadow: 3, cam: D(fx(0.5, 1.5, 0.6), fx(0.45, 1.5, 0.7), [MAXSTOPX, dy(MAXSTOPX, MAXSTOPZ, 1.45), MAXSTOPZ], 28),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "awe"], [2.0, "sad"]) })], update: (h, t) => desertNight(h, t), ov: (t) => <BigText t={t} at={1.6} out={3.5} text="10 YEARS" size={120} color={GOLD} y={790} /> },
  // 297.58 his tag is there 298.78 letters won't stop moving 300.78 can't decide
  { at: 297.46, macro: true, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1.8, DADZ], shadow: 3, cam: behindDad(),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "worried"]) }), DADA(DAD, { keys: st(), face: face([0, "neutral"]) }, { at: 0, text: T_DAD_WISH, scr: [0, 99], scale: 1.2 })], update: (h, t) => desertNight(h, t) },
  // 302.28 You got tall 303.98 the stone found you
  { at: 302.16, set: "desert", light: L.desert, focus: [(DADX + MAXSTOPX) / 2, FIRE[1] + 1, (DADZ + MAXSTOPZ) / 2], shadow: 5, cam: twoShot(),
    actors: [DADA(DAD, { keys: st(), face: face([0, "smile"]), talk: [[0.1, 4.8]] }, { at: 0, text: T_DAD_WISH, scr: [0, 99] }), MAX(MAXSTOP, { keys: st(), face: face([0, "worried"]) })],
    update: (h, t) => desertNight(h, t) },
  // 307.26 I felt your heart jump 309.32 when that girl said yes
  { at: 307.14, macro: true, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1.4, DADZ], shadow: 3, cam: dadProfile(),
    actors: [DADA(DAD, { keys: [[0, "stand"], [0.4, "stand", { sR: [-0.6, 0, -0.5], eR: [-1.6, 0, 0] }], [2.4, "stand"]], face: face([0, "smile"]), talk: [[0.1, 4.0]] }, { at: 0, text: T_DAD_WISH, scr: [0, 99] })],
    update: (h, t) => desertNight(h, t), ov: (t) => <><Chip t={t} at={0.6} out={4.4} text="??? 34%" x={1250} y={330} color="#ff6fb0" /><Tag t={t} at={2.2} out={4.4} text="THUMP THUMP" x={1260} y={420} color="#ff6fb0" /></> },
  // 311.76 so it was him 313.20 the second heartbeat 314.70 the whole time
  { at: 311.64, macro: true, set: "desert", light: L.desert, focus: [MAXSTOPX, FIRE[1] + 1.4, MAXSTOPZ], shadow: 3, cam: D(fx(0.4, 1.5, 0.8), fx(0.35, 1.5, 0.9), [MAXSTOPX, dy(MAXSTOPX, MAXSTOPZ, 1.45), MAXSTOPZ], 26),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "shock"], [2.2, "sad"]) })], update: (h, t) => desertNight(h, t) },
  // 315.94 looks past you at the headlights 318.50 she drove you 320.62 you nod 321.84 of course she did
  { at: 315.82, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1, DADZ], shadow: 5, cam: D([DADX - DF[0] * 1.5 - DF[1] * 0.5, DB + 1.75, DADZ - DF[1] * 1.5 + DF[0] * 0.5], [DADX - DF[0] * 1.3 - DF[1] * 0.5, DB + 1.75, DADZ - DF[1] * 1.3 + DF[0] * 0.5], [CARPOS[0], CARPOS[1] + 0.8, CARPOS[2]], 36),
    actors: [DADA(DAD, { keys: st({ h: [-0.05, -0.15, 0] }), face: face([0, "smile"], [5.8, "grin"]), talk: [[2.6, 4.6], [6.0, 7.6]] }, { at: 0, text: T_DAD_WISH, scr: [0, 99] }), MAX(MAXSTOP, { keys: [[0, "stand"], [4.8, "stand", { h: [0.25, 0, 0] }], [5.3, "stand"]], face: face([0, "worried"]) })],
    update: (h, t) => desertNight(h, t) },
  // 324.78 ten years ago 328.50 about you 329.34 so I left 330.02 keep it away 331.48 found you anyway
  { at: 324.66, macro: true, set: "desert", light: L.desert, focus: [DADROCK.x, FIRE[1] + 0.8, DADROCK.z], shadow: 3, cam: S([DADROCK.x + 1.25, dy(DADROCK.x + 1.25, DADROCK.z - 1.0, 1.35), DADROCK.z - 1.0], [FIRE[0], dy(FIRE[0], FIRE[2], 0.7), FIRE[2]], 36),
    actors: [DADA(DADROCK, { keys: [[0, "sit", { sR: [-0.9, 0, 0.1], eR: [-0.4, 0, 0], h: [0.3, -0.3, 0] }]], face: face([0, "sad"]), talk: [[0.1, 8.6]] }, { at: 0, text: T_DAD_WISH, scr: [0, 99] })],
    update: (h, t) => desertNight(h, t) },

  // ============ THE WISH
  // 333.54 his tag stops moving 337.26 Take Max with me.
  { at: 333.42, macro: true, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1.8, DADZ], shadow: 3, cam: behindDad(),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "shock"]) }), DADA(DAD, { keys: st(), face: face([0, "sad"]) }, { at: 0, text: T_DAD_WISH, scr: [0, 0.6], scale: 1.3 })], update: (h, t) => desertNight(h, t), hudPulse: (t) => (t > 0.6 && t < 1.6 ? 1 : 0) },
  // 339.40 With you where? 340.56 you ask
  { at: 339.28, macro: true, set: "desert", light: L.desert, focus: [MAXSTOPX, FIRE[1] + 1.4, MAXSTOPZ], shadow: 3, cam: S(fx(0.35, 1.45, 0.85), [MAXSTOPX, dy(MAXSTOPX, MAXSTOPZ, 1.45), MAXSTOPZ], 28),
    actors: [MAX((t) => ({ ...MAXSTOP, x: MAXSTOPX - Math.min(1, t / 0.5) * 0.15, z: MAXSTOPZ + Math.min(1, t / 0.5) * 0.25 }), { keys: [[0, "shock"], [0.8, "stand"]], face: face([0, "shock"]), talk: [[0.1, 1.2]] })],
    update: (h, t) => desertNight(h, t) },
  // 341.56 somewhere the stone can't follow us 344.40 one way 345.94 can't come back
  { at: 341.44, macro: true, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1.4, DADZ], shadow: 3, cam: dadProfile({ dist: 1.6 }),
    actors: [DADA(DAD, { keys: st(), face: face([0, "sad"]), talk: [[0.1, 5.8]] }, { at: 0, text: T_DAD_WISH })], update: (h, t) => desertNight(h, t),
    ov: (t) => <QuoteCard t={t} at={3.0} out={6.2} text="It's one way, Max. You can't come back." /> },
  // 347.78 behind you, the headlights flash twice
  { at: 347.66, set: "desert", light: L.desert, focus: [MAXSTOPX, FIRE[1] + 1, MAXSTOPZ], shadow: 8, cam: D(fx(2.6, 1.6, -2.6), fx(2.3, 1.6, -2.3), [MAXSTOPX - 0.8, dy(MAXSTOPX, MAXSTOPZ, 1.0), MAXSTOPZ + 2.5], 44),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "worried"]) }), DADA(DAD, { keys: st() }, { at: 0, text: T_DAD_WISH }),
      MOM({ x: CARPOS[0] + 0.9, z: CARPOS[2] - 1.2, yaw: PI + 0.2, y: CARPOS[1] }, { keys: st() }, { at: 0, text: "MAX COMES HOME", scale: 2.2 })],
    update: (h, t) => { desertNight(h, t); flashCar(h, t, 1.2); } },
  // 351.86 for ten years 355.56 now he's right here 356.80 leave everything else
  { at: 351.74, macro: true, set: "desert", light: L.desert, focus: [MAXSTOPX, FIRE[1] + 1.4, MAXSTOPZ], shadow: 3, cam: D(fx(0.4, 1.5, 0.75), fx(0.3, 1.5, 0.95), [MAXSTOPX, dy(MAXSTOPX, MAXSTOPZ, 1.45), MAXSTOPZ], 24),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "sad"]) })], update: (h, t) => desertNight(h, t) },

  // ============ THE CHOICE
  // 359.71 two minutes to midnight 361.23 the fire 362.41 the headlights
  { at: 359.59, set: "desert", light: L.desert, focus: [MAXSTOPX, FIRE[1] + 1, MAXSTOPZ], shadow: 6, cam: D(fx(-2.2, 1.2, 2.4), fx(-2.0, 1.22, 2.1), [MAXSTOPX, dy(MAXSTOPX, MAXSTOPZ, 1.3), MAXSTOPZ], 34),
    actors: [MAX((t) => ({ ...MAXSTOP, yaw: MAXSTOP.yaw + (t > 1.6 ? Math.min(1, (t - 1.6) / 0.6) * 2.6 : 0) }), { keys: st(), face: face([0, "worried"]) })], update: (h, t) => desertNight(h, t),
    ov: (t) => <ChapterTag text="11:58 PM" sub="T-00:01:59" t={t} align="right" />, hudPulse: (t) => 0.5 + 0.5 * Math.sin(t * 10) },
  // 363.57 the kid on Santa's lap 366.05 mom and dad in the same room
  { at: 363.45, macro: true, set: "mall", light: L.mallSad, focus: [0.08, 1.2, -2.95], shadow: 3, sat: 0.6, memory: true, noHud: true, cam: S([0.3, 1.3, -1.8], [0.08, 1.45, -2.95], 30),
    actors: [A("kid", P7.kid, KIDLAP, { keys: [[0, "sit"]], face: face([0, "sad"]), seed: 8 }, { at: 0, text: "MOM AND DAD IN THE SAME ROOM" })], update: (h, t) => mallLife(h, t) },
  // 367.67 your mom, four hours of driving, not one word
  { at: 367.55, macro: true, set: "car", light: L.car, focus: [-0.38, 1.1, 0.06], shadow: 2, sat: 0.7, memory: true, noHud: true, cam: S([0.1, 1.1, 1.22], [-0.38, 1.05, 0.0], 40),
    actors: [MOM(DRIVER, { keys: [[0, "sit", DRIVE]], face: face([0, "focus"]) }, { at: 0, text: "MAX COMES HOME", y: 1.5, scale: 0.75 })], update: (h, t) => drive(h, t) },
  // 372.33 can't give her both 373.65 not tonight
  { at: 372.21, macro: true, set: "desert", light: L.desert, focus: [MAXSTOPX, FIRE[1] + 1.4, MAXSTOPZ], shadow: 3, cam: S(fx(0.45, 1.5, 0.85), [MAXSTOPX, dy(MAXSTOPX, MAXSTOPZ, 1.45), MAXSTOPZ], 26),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "sad"], [1.4, "focus"]) })], update: (h, t) => desertNight(h, t), hudPulse: (t) => 0.5 + 0.5 * Math.sin(t * 10) },
  // 375.27 Not tonight, Dad.
  { at: 375.15, set: "desert", light: L.desert, focus: [(DADX + MAXSTOPX) / 2, FIRE[1] + 1, (DADZ + MAXSTOPZ) / 2], shadow: 5, cam: twoShot({ dist: 3.4 }),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "sad"]), talk: [[0.1, 1.6]] }), DADA(DAD, { keys: st(), face: face([0, "sad"]) }, { at: 0, text: T_DAD_WISH })], update: (h, t) => desertNight(h, t),
    ov: (t) => <QuoteCard t={t} at={0.2} out={2.2} text="Not tonight, Dad." /> },
  // 377.47 his tag changes 379.25 Max is safe.
  { at: 377.35, macro: true, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1.8, DADZ], shadow: 3, cam: behindDad(),
    actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "sad"]) }), DADA(DAD, { keys: st(), face: face([0, "sad"], [1.8, "smile"]) }, { at: 0, text: T_DAD_WISH, to: "MAX IS SAFE", ch: 0.15, chd: 1.6, scale: 1.2 })], update: (h, t) => desertNight(h, t) },
  // 380.81 That's the right answer 382.27 what I needed to see
  { at: 380.69, macro: true, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1.4, DADZ], shadow: 3, cam: dadProfile({ dist: 1.5, fwdk: 0.45 }),
    actors: [DADA(DAD, { keys: st(), face: face([0, "smile"]), talk: [[0.1, 3.2]] }, { at: 0, text: "MAX IS SAFE" })], update: (h, t) => desertNight(h, t) },
  // 384.09 a small box 386.73 wrapped in newspaper 388.33 just like your mom does it
  { at: 383.97, macro: true, set: "desert", light: L.desert, focus: [(DADX + MAXSTOPX) / 2, FIRE[1] + 1.0, (DADZ + MAXSTOPZ) / 2], shadow: 3, cam: twoShot({ dist: 2.6, y: 1.25, ly: 1.05, fov: 38 }),
    actors: [DADA(DAD, { keys: [[0, "reachStand"]], face: face([0, "smile"]) }, { at: 0, text: "MAX IS SAFE" }, boxIn), MAX(MAXSTOP, { keys: [[0, "stand"], [1.2, "reachStand"]], face: face([0, "sad"]) })],
    update: (h, t) => desertNight(h, t), ov: (t) => <Chip t={t} at={3.0} text="SAME NEWSPAPER" x={1200} y={560} color={GOLD} /> },
  // 390.71 midnight 391.91 the tags are gone 393.13 and so is he
  { at: 390.59, set: "desert", light: L.desert, focus: [FIRE[0], FIRE[1] + 0.5, FIRE[2]], shadow: 6, cam: D(fx(-2.6, 3.2, 4.2), fx(-2.4, 3.3, 3.9), fx(-0.8, 0.2, -1.2), 40),
    actors: [MAX(MAXSTOP, { keys: [[0, "holdLetter"]], face: face([0, "awe"], [1.6, "sad"]) }, undefined, boxIn)],
    update: (h, t) => { desertNight(h, t, t < 0.15 ? 1 : 0); h.prints.visible = true; }, ov: (t) => <ChapterTag text="12:00 AM" sub="DEC 25" t={t} align="right" />, noHud: true },

  // ============ STINGER (car, driving home)
  // 395.13 open the box 396.87 a second stone 398.85 Blue. 399.47 And a note.
  { at: 395.01, macro: true, set: "car", light: L.car, focus: [0.38, 0.9, 0.2], shadow: 2, noHud: true, cam: D([0.2, 1.25, 1.2], [0.25, 1.2, 1.1], [0.38, 0.78, 0.42], 34),
    actors: [MAX(PASS, { keys: [[0, "sit", { ...SIT_CAR, sL: [-0.9, 0, 0.2], sR: [-0.9, 0, -0.2], eL: [-0.6, 0, 0], eR: [-0.6, 0, 0], h: [0.45, 0, 0] }]], face: face([0, "focus"], [2.0, "awe"]) }, )],
    update: (h, t) => { drive(h, t); h.lap.visible = true; }, ov: (t) => <><ChapterTag text="12:04 AM" t={t} /><BigText t={t} at={3.8} out={5.6} text="BLUE." size={130} color="#6aa8ff" y={300} /></> },
  // 400.87 note
  { at: 400.75, macro: true, set: "car", light: L.car, focus: [0.38, 0.9, 0.2], shadow: 2, noHud: true, sat: 0.8, cam: S([0.22, 1.25, 1.15], [0.38, 0.8, 0.42], 34),
    actors: [MAX(PASS, { keys: [[0, "sit", { ...SIT_CAR, sL: [-0.9, 0, 0.2], sR: [-0.9, 0, -0.2], eL: [-0.6, 0, 0], eR: [-0.6, 0, 0], h: [0.45, 0, 0] }]], face: face([0, "awe"]) }, )],
    update: (h, t) => { drive(h, t); h.lap.visible = true; h.openBox.visible = false; }, ov: (t) => <NoteCard t={t} at={0.1} lines={["This one's your mom's.", "Ask her why she stopped using it.", "Merry Christmas."]} sign="— D" /> },
  // 406.73 mom looks at the stone 408.19 back at the road 409.75 very fast
  { at: 406.61, macro: true, set: "car", light: L.car, focus: [-0.38, 1.1, 0.06], shadow: 2, noHud: true, cam: S([0.1, 1.1, 1.22], [-0.35, 1.05, 0.0], 40),
    actors: [MOM(DRIVER, { keys: [[0, "sit", { ...DRIVE, h: [0.2, 0.5, 0] }], [1.5, "sit", DRIVE]], face: face([0, "shock"], [1.6, "focus"]) })], update: (h, t) => drive(h, t) },
  // 411.89 CTA + end card
  { at: 411.77, macro: true, set: "car", light: L.car, focus: [0.38, 1.0, 0.06], shadow: 2, noHud: true, cam: S([-0.05, 1.1, 1.22], [0.3, 0.95, 0.1], 46),
    actors: [MAX(PASS, { keys: [[0, "sit", { ...SIT_CAR, sL: [-0.9, 0, 0.3], sR: [-0.9, 0, -0.3], eL: [-0.6, 0, 0], eR: [-0.6, 0, 0], h: [0.1, 0, 0] }]], face: face([0, "focus"]) }, )],
    update: (h, t) => { drive(h, t); h.lap.visible = true; h.openBox.visible = false; h.gold.visible = true; }, ov: (t) => <EndCard7 t={t - 4.6} /> },
];

/** thumbnail: from behind Max (small, in the headlights), Dad by the fire with a huge gold tag */
export const THUMB7: ShotDef = { at: 0, set: "desert", light: L.desert, focus: [DADX, FIRE[1] + 1, DADZ], shadow: 6, macro: true,
  cam: (() => { const lx = DADX - MAXSTOPX, lz = DADZ - MAXSTOPZ, n = Math.hypot(lx, lz), ux = lx / n, uz = lz / n, px = uz * RS, pz = -ux * RS;
    const cx = MAXSTOPX - ux * 3.2 + px * 2.2, cz = MAXSTOPZ - uz * 3.2 + pz * 2.2;
    return S([cx, dy(cx, cz, 1.25), cz], [DADX + px * 0.2, dy(DADX, DADZ, 1.55), DADZ + pz * 0.2], 30); })(),
  actors: [MAX(MAXSTOP, { keys: st(), face: face([0, "worried"]) }), DADA(DAD, { keys: st(), face: face([0, "neutral"]) }, { at: -1, text: "TAKE MAX", scale: 1.35, drop: 0.2 })],
  update: (h, t) => desertNight(h, 1.3) };

/** v2 (22 Dec): Max's face big in front, Dad and the TAKE MAX tag by the fire behind him */
export const THUMB7B: ShotDef = (() => {
  const lx = DADX - MAXSTOPX, lz = DADZ - MAXSTOPZ, n = Math.hypot(lx, lz), ux = lx / n, uz = lz / n, px = uz * RS, pz = -ux * RS;
  const at = (u: number, p: number): [number, number] => [DADX + ux * u + px * p, DADZ + uz * u + pz * p], [mx, mz] = at(-1.6, -0.98), [cx, cz] = at(-3.3, 0), [tx, tz] = at(0, -0.85), y0 = duneY(DADX, DADZ);
  return { at: 0, set: "desert", macro: true, focus: [mx, y0 + 1, mz], shadow: 6,
    light: { ...L.desert, hemi: { sky: 0x7a8ad0, ground: 0x3a2a20, intensity: 0.9 }, key: { color: 0xffd9b0, intensity: 1.7, dir: [-ux * 3 + px * 3, 2.6, -uz * 3 + pz * 3], shadow: false }, rim: { color: 0xff9a4a, intensity: 2.2, dir: [ux * 4, 2.5, uz * 4] }, exposure: 1.3 },
    cam: S([cx, y0 + 1.45, cz], [tx, y0 + 1.32, tz], 40),
    actors: [MAX({ x: mx, y: y0, z: mz, yaw: yawTo([mx, mz], [cx, cz]) }, { keys: st(), face: face([0, "shock"]) }),
      DADA({ ...DAD, yaw: yawTo([DADX, DADZ], [cx, cz]) }, { keys: st(), face: face([0, "worried"]) }, { at: -1, text: "TAKE MAX", scale: 1.35, drop: 0.2 })],
    update: (h, t) => desertNight(h, 1.3, 0.45) } as ShotDef;
})();

export const END = 426.32;
export const SHOTS = SHOTS_RAW;
export const CUTS = [...SHOTS.map((s) => s.at), END];
