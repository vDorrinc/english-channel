/**
 * Video 08: "What If Your Mom's Words Came True for 24 Hours?"
 * Shot list timed to studio/public/episodes/video08/words.json (sentence starts − 0.12 s, see vo_build/sentences.txt).
 * Parts 1–3 are in; Part 4 (one last sentence + stinger) is added after its VO (ElevenLabs reset, 20 Dec).
 */
import React from "react";
import type * as THREE from "three";
import { Cam, handheld, type CamPreset } from "../../lib/camera/rig";
import type { LightPreset } from "../../lib/lighting/presets";
import type { Rig } from "../v04/people";
import type { Perf, Pose } from "../v04/anim";
import { ChapterTag, BigText } from "../v04/overlays";
import { NameCard6, QuoteCard, RuleStamp, Chip, PhoneText } from "../v06/overlays";
import { P7, phoneR } from "../v07/people";
import { stoneMesh, newsBox, twinkle, type SetName7 } from "../v07/world";
import { RuleCards, NoteCard } from "../v07/overlays";
import { buildHorse, horseAt, buildPig, buildAnimalRain, animalRainAt, buildBills, billsAt, buildSparkles, sparkleAt } from "./props";
import { BLUE, EndCard8 } from "./overlays";

type V3 = [number, number, number];
export type At = { x: number; z: number; yaw: number; y?: number };
export type WishTag = { at: number; text: string; to?: string; ch?: number; chd?: number; scr?: [number, number]; y?: number; dim?: number; scale?: number; drop?: number };
export type ActorSpec = { id: string; build: () => Rig; at: At | ((t: number) => At); perf: Perf; attach?: (rig: Rig) => void; tag?: WishTag };
export type PropAt = { x: number; z: number; yaw: number; y?: number; s?: number; hide?: boolean };
export type PropSpec = { id: string; build: () => THREE.Object3D; at?: PropAt | ((t: number) => PropAt); update?: (o: THREE.Object3D, t: number) => void };
export type ShotDef = {
  at: number; set: SetName7; light: LightPreset; focus?: V3; shadow?: number; cam: CamPreset; actors?: ActorSpec[]; props?: PropSpec[];
  update?: (h: Record<string, any>, t: number, dur: number) => void;
  ov?: (t: number, dur: number) => React.ReactNode; sat?: number; macro?: boolean; memory?: boolean; noHud?: boolean; hudPulse?: (t: number) => number;
};

// ------------------------------------------------------------------ lights
const L: Record<string, LightPreset> = {
  livingDay: { sky: 0xd8e4f0, hemi: { sky: 0xfff4e4, ground: 0x8a7a6a, intensity: 1.0 }, key: { color: 0xfff0d8, intensity: 1.7, dir: [2, 3, 2], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffd8a0, intensity: 0.9, dir: [2, 3, -5] }, exposure: 1.0 },
  livingEve: { sky: 0x1a1a2a, hemi: { sky: 0xffd8b0, ground: 0x3a2a20, intensity: 0.6 }, key: { color: 0xffc080, intensity: 1.5, dir: [-2, 2.5, 1.5], shadow: true }, fill: { color: 0x8aa0d8, intensity: 0.4, dir: [4, 2, 3] }, rim: { color: 0xffb060, intensity: 1.1, dir: [2, 3, -5] }, exposure: 1.1 },
  kitchenAM: { sky: 0xffe6c0, hemi: { sky: 0xfff0dc, ground: 0x8a7a6a, intensity: 0.95 }, key: { color: 0xffe0b0, intensity: 2.0, dir: [0.8, 2.2, -2.2], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.5, dir: [-4, 2, 3] }, rim: { color: 0xffd9a0, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.0 },
  kitchenEve: { sky: 0x0a0e1a, hemi: { sky: 0x4a5a8a, ground: 0x1a1410, intensity: 0.5 }, key: { color: 0xffc890, intensity: 1.7, dir: [0.2, 3, 0.6], shadow: true }, fill: { color: 0x5a6aa0, intensity: 0.45, dir: [-4, 2, 3] }, rim: { color: 0x7f96d8, intensity: 1.0, dir: [-2, 3, -5] }, exposure: 1.05 },
  bedMorning: { sky: 0xffe6c0, hemi: { sky: 0xfff0dc, ground: 0x8a7a6a, intensity: 0.9 }, key: { color: 0xffe0b0, intensity: 1.8, dir: [0.6, 1.4, -1.2], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.5, dir: [3, 2, 4] }, rim: { color: 0xffd9a0, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.0 },
  streetDay: { sky: 0xb8c4d4, fog: { color: 0xc8d0dc, density: 0.02 }, hemi: { sky: 0xeef2fa, ground: 0xb8c0cc, intensity: 1.0 }, key: { color: 0xf0f4fa, intensity: 1.3, dir: [3, 5, 4], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffffff, intensity: 0.8, dir: [-2, 3, -6] }, exposure: 1.0 },
  streetDusk: { sky: 0x2a3a6a, fog: { color: 0x3a4a7a, density: 0.03 }, hemi: { sky: 0x6a7ab0, ground: 0x2a2a3a, intensity: 0.6 }, key: { color: 0xffb070, intensity: 1.1, dir: [-4, 1.5, 2], shadow: true }, fill: { color: 0x7a8ad0, intensity: 0.5, dir: [4, 2, 3] }, rim: { color: 0xffc890, intensity: 1.0, dir: [-2, 3, -6] }, exposure: 1.1 },
  memory: { sky: 0x1a1420, hemi: { sky: 0x8a7aa0, ground: 0x2a1a14, intensity: 0.55 }, key: { color: 0xffc890, intensity: 1.6, dir: [0.2, 3, 0.6], shadow: true }, fill: { color: 0x6a5a90, intensity: 0.45, dir: [-4, 2, 3] }, rim: { color: 0x9a8ad8, intensity: 1.0, dir: [-2, 3, -5] }, exposure: 1.05 },
};

// ------------------------------------------------------------------ helpers
const PI = Math.PI;
const A = (id: string, build: () => Rig, at: ActorSpec["at"], perf: Perf, attach?: (r: Rig) => void): ActorSpec => ({ id, build, at, perf, attach });
const S = (pos: V3, look: V3, fov = 36) => Cam.static(pos, look, fov);
const D = (from: V3, to: V3, look: V3, fov = 36, lookTo?: V3) => Cam.dolly(from, to, look, { fov, lookTo, ease: "smooth" });
const HH = (c: CamPreset, a = 0.01, seed = 3) => handheld(c, a, seed);
const face = (...k: [number, any][]) => k;
const st = (extra: Partial<Pose> = {}): Perf["keys"] => [[0, "stand", extra]];
const fwd = (yaw: number): [number, number] => [Math.sin(yaw), Math.cos(yaw)];
/** close-up that keeps the face in frame: camera in front of the actor, rotated by `side` */
const closeOn = (a: At, hy: number, o: { dist?: number; side?: number; fov?: number; up?: number; ly?: number } = {}) => {
  const d = o.dist ?? 2.0, [fx, fz] = fwd(a.yaw + (o.side ?? 0)), base = (a.y ?? 0) + hy, cy = base + (o.up ?? 0.05);
  return D([a.x + fx * d, cy, a.z + fz * d], [a.x + fx * (d - 0.18), cy, a.z + fz * (d - 0.18)], [a.x, base + (o.ly ?? 0), a.z], o.fov ?? 30);
};
const pop = (t0: number, at: At): ((t: number) => At) => (t) => (t < t0 ? { ...at, y: -20 } : at);
const popP = (t0: number, at: PropAt): ((t: number) => PropAt) => (t) => ({ ...at, hide: t < t0, s: (at.s ?? 1) * Math.min(1, 0.4 + Math.max(0, t - t0) * 3) });

// poses
const SIT: Partial<Pose> = { hL: [-1.5, 0, -0.05], hR: [-1.5, 0, 0.05], kL: [1.45, 0, 0], kR: [1.45, 0, 0], y: -0.21 };
const WRITE: Partial<Pose> = { ...SIT, sL: [-0.7, 0, 0.12], sR: [-0.85, 0, -0.02], eL: [-0.95, 0, 0], eR: [-0.95, 0, 0], h: [0.42, 0, 0] };
const STRETCH: Partial<Pose> = { sL: [-2.9, 0, -0.3], sR: [-2.9, 0, 0.3], eL: [-0.3, 0, 0], eR: [-0.3, 0, 0], h: [-0.2, 0, 0] };
const HANDS_MOUTH = "handsMouth";

// props
const stoneIn = (rig: Rig) => { const g = stoneMesh(0x6aa8ff, 0x2a7aff, 1.2); g.position.set(0, -0.12, 0.06); rig.armR.wr.add(g); };
const stoneDim = (rig: Rig) => { const g = stoneMesh(0x6aa8ff, 0x2a7aff, 0.35); g.position.set(0, -0.12, 0.06); rig.armR.wr.add(g); };
const HORSE = (at: PropAt | ((t: number) => PropAt), o: { braid?: boolean; towel?: boolean; chew?: boolean } = {}): PropSpec => ({ id: "horse", build: buildHorse, at, update: (g, t) => horseAt(g, t, o) });
const PIG = (id: string, at: PropAt | ((t: number) => PropAt), sock = false): PropSpec => ({ id, build: buildPig, at, update: (g) => { g.userData.sock.visible = sock; } });

// marks
// living room: tree at (2.2, -1.6), sofa against the back wall, window at (1.9, 1.5, -2.94)
const MOM_LR: At = { x: 0.5, z: -0.5, yaw: -0.5 };
const MAX_LR: At = { x: -0.5, z: 0.3, yaw: 2.4 };
// kitchen: fridge (-2.3, -2.55), counter along the back wall, table (0.3, -0.4), chairs at (1.05, -0.4) and (-0.45, -0.4), door on the left wall
const MOM_K: At = { x: 0.3, z: -1.7, yaw: 0.2 };
const MAX_K: At = { x: 1.6, z: 0.4, yaw: -2.3 };
const HORSE_K: PropAt = { x: -1.9, z: -1.2, yaw: PI / 2 + 0.3 };
const MOM_SIT: At = { x: -0.45, z: -0.4, yaw: PI / 2 };
const MAX_SIT: At = { x: 1.05, z: -0.4, yaw: -PI / 2 };
// bedroom: bed along x = -2.3, Mom in the doorway
const MOM_DOOR: At = { x: 1.1, z: 0.6, yaw: -2.1 };
const MAX_BED: At = { x: -0.6, z: -0.2, yaw: 0.9 };
// street: house door at z ≈ -2.97, porch top y = 0.27
const MOM_PORCH: At = { x: 0.3, z: -2.3, yaw: 0, y: 0.27 };
const MAX_ST: At = { x: -1.0, z: 0.8, yaw: 0.6 };

// story beats
const living = (h: Record<string, any>, t: number) => { twinkle(h.bulbs, t); h.snow(t); h.box1.visible = false; };
const streetLife = (h: Record<string, any>, t: number) => { twinkle(h.lights, t); h.snow(t); };
const kitchenNight = (h: Record<string, any>) => { h.winMat.color.setHex(0x141c34); h.winGlow.material.opacity = 0.05; h.sun.intensity = 0; h.envelope.visible = false; };
const noEnv = (h: Record<string, any>) => { h.envelope.visible = false; };

const MOM = (at: ActorSpec["at"], perf: Perf, attach?: (r: Rig) => void) => A("mom", P7.mom, at, { seed: 5, ...perf }, attach);
const MAX = (at: ActorSpec["at"], perf: Perf, attach?: (r: Rig) => void) => A("max", P7.max, at, perf, attach);

// ------------------------------------------------------------------ the shots
const SHOTS_RAW: ShotDef[] = [
  // ============ HOOK
  // 1.00 "Never let your mom talk for twenty four hours." 4.56 everything she says comes true...
  { at: 0, macro: true, set: "livingroom", light: L.livingDay, focus: [0.5, 1.4, -0.5], shadow: 3, cam: closeOn(MOM_LR, 1.4, { side: 0.55, dist: 1.7, fov: 30 }),
    actors: [MOM(MOM_LR, { keys: [[0, "stand", { sR: [-1.25, 0, -0.35], eR: [-1.7, 0, 0] }]], face: face([0, "focus"], [4.5, "shock"]), talk: [[0.4, 1.2]] }, stoneIn)], update: living },

  // ============ HOW IT STARTED (living room, Christmas morning)
  // 10.54 You're Max. 11.08 Nineteen. 12.92 Christmas morning, the box
  { at: 10.42, set: "livingroom", light: L.livingDay, focus: [0, 1, 0], shadow: 5, cam: D([-0.2, 1.5, 2.8], [-0.1, 1.45, 2.5], [0.0, 1.1, -0.2], 38),
    actors: [MAX(MAX_LR, { keys: [[0, "stand", { sR: [-1.0, 0, 0], eR: [-0.6, 0, 0] }]], face: face([0, "smile"]) }, (r) => { const b = newsBox(0.2); b.position.set(-0.1, -0.14, 0.1); r.armR.wr.add(b); }), MOM(MOM_LR, { keys: st(), face: face([0, "smile"]) })],
    update: living, ov: (t) => <NameCard6 t={t} at={0.2} out={4.6} sub="19 · DEC 25" /> },
  // 17.52 She reads the note. 18.64 picks up the blue stone. 20.08 It glows.
  { at: 17.40, macro: true, set: "livingroom", light: L.livingDay, focus: [0.5, 1.2, -0.5], shadow: 3, cam: closeOn(MOM_LR, 1.4, { side: 0.3, dist: 2.2 }),
    actors: [MOM(MOM_LR, { keys: [[0, "holdLetter"], [1.3, "stand", { sR: [-0.9, 0, -0.2], eR: [-1.3, 0, 0] }]], face: face([0, "focus"], [2.6, "awe"]) }, (r) => { if (true) stoneIn(r); })],
    update: living, ov: (t) => <NoteCard t={t} at={0.05} out={1.2} lines={["This one's your mom's."]} /> },
  // 21.46 doesn't look scared 22.54 looks tired 23.82 knows this stone
  { at: 21.34, macro: true, set: "livingroom", light: L.livingDay, focus: [0.5, 1.4, -0.5], shadow: 3, cam: closeOn(MOM_LR, 1.45, { side: -0.2, dist: 1.8 }),
    actors: [MOM(MOM_LR, { keys: [[0, "stand", { sR: [-0.9, 0, -0.2], eR: [-1.3, 0, 0], h: [0.15, 0, 0] }]], face: face([0, "sad"]) }, stoneIn)], update: living },

  // ============ THE HORSE (kitchen)
  // 26.30 stretches: I could eat a horse.
  { at: 26.18, set: "kitchen", light: L.kitchenAM, focus: [0.3, 1, -1.7], shadow: 4, cam: D([2.0, 1.55, 0.2], [1.8, 1.55, 0.0], [0.3, 1.35, -1.7], 36),
    actors: [MOM(MOM_K, { keys: [[0, "stand"], [0.6, "stand", STRETCH], [2.8, "stand"]], face: face([0, "smile"]), talk: [[2.6, 4.3]] }, stoneIn), MAX(MAX_K, { keys: st(), face: face([0, "worried"]) })],
    update: noEnv, ov: (t) => <QuoteCard t={t} at={2.6} out={4.6} text="I could eat a horse." /> },
  // 30.96 And there's a horse in the kitchen. 32.42 eating the dish towel.
  { at: 30.84, set: "kitchen", light: L.kitchenAM, focus: [-1.0, 1, -1.2], shadow: 5, cam: S([1.4, 1.5, 1.6], [-1.0, 1.0, -1.3], 42),
    props: [HORSE(popP(0.15, HORSE_K), { towel: true, chew: true })],
    actors: [MOM(MOM_K, { keys: st(), face: face([0, "shock"]) }, stoneIn)], update: noEnv, ov: (t) => <BigText t={t} at={0.25} out={1.6} text="POP." size={120} color={BLUE} y={300} /> },
  // 34.86 hand over her mouth
  { at: 34.74, macro: true, set: "kitchen", light: L.kitchenAM, focus: [0.3, 1.4, -1.7], shadow: 3, cam: closeOn(MOM_K, 1.45, { side: 0.2 }),
    actors: [MOM(MOM_K, { keys: [[0, "stand"], [0.8, HANDS_MOUTH]], face: face([0, "shock"]) }, stoneIn)], update: noEnv },
  // 38.16 through her fingers: oh great. 41.78 This is just perfect.
  { at: 38.04, macro: true, set: "kitchen", light: L.kitchenAM, focus: [0.3, 1.4, -1.7], shadow: 3, cam: closeOn(MOM_K, 1.45, { side: -0.25, dist: 2.3, ly: 0.28 }),
    actors: [MOM(MOM_K, { keys: [[0, HANDS_MOUTH], [3.2, "shrug"]], face: face([0, "worried"], [3.0, "smug"]), talk: [[0.2, 1.6], [3.7, 5.0]] }, stoneIn)], update: noEnv,
    ov: (t) => <QuoteCard t={t} at={3.6} out={5.6} text="Oh great. This is just perfect." /> },
  // 43.78 And it is. 44.64 snaps spotless 46.92 dishes stack 48.44 braid
  { at: 43.66, set: "kitchen", light: L.kitchenAM, focus: [-0.5, 1, -1.2], shadow: 5, cam: D([1.8, 1.7, 1.8], [1.5, 1.65, 1.5], [-0.6, 1.0, -1.3], 44),
    props: [HORSE(HORSE_K, { braid: true }), { id: "spark", build: () => buildSparkles(), update: (g, t) => sparkleAt(g, t - 0.5) }],
    actors: [MOM(MOM_K, { keys: [[0, HANDS_MOUTH], [1.5, "stand"]], face: face([0, "awe"]) }, stoneIn)], update: noEnv,
    ov: (t) => <Chip t={t} at={4.8} text="NOW WITH BRAID" x={600} y={420} color={BLUE} /> },

  // ============ THE RULES
  // 50.54 rules 52.36 out loud 54.38 only what she can see 56.10 no take-backs 57.88 until midnight
  { at: 50.42, macro: true, set: "kitchen", light: L.kitchenAM, focus: [1.6, 1.4, 0.4], shadow: 3, cam: closeOn(MAX_K, 1.5, { side: 0.3, dist: 2.2 }),
    actors: [MAX(MAX_K, { keys: st(), face: face([0, "focus"]) })], update: noEnv,
    ov: (t) => <RuleCards t={t} times={[1.9, 3.9, 5.6, 7.4]} rules={["SHE SAYS IT, IT HAPPENS", "ONLY WHAT SHE CAN SEE", "NO TAKE-BACKS", "UNTIL MIDNIGHT"]} /> },

  // ============ CATS AND DOGS (street)
  // 60.52 walk the horse outside
  { at: 60.40, set: "street", light: L.streetDay, focus: [0, 1, -1], shadow: 6, cam: D([2.8, 1.6, 3.2], [2.5, 1.6, 2.9], [-0.2, 1.1, -1.2], 40),
    props: [HORSE((t) => ({ x: -0.4 + Math.min(t, 3) * 0.25, z: -1.4 + Math.min(t, 3) * 0.5, yaw: 0.45 }))],
    actors: [MAX((t) => ({ x: -1.0 + Math.min(t, 3) * 0.25, z: -1.0 + Math.min(t, 3) * 0.5, yaw: 0.45 }), { keys: [[0, "stand", { sR: [-0.7, 0, 0.3], eR: [-0.4, 0, 0] }]], walk: [[0, 3]], face: face([0, "worried"]) }), MOM(MOM_PORCH, { keys: st() }, stoneIn)],
    update: streetLife },
  // 63.88 Your mom looks up: ugh, it's raining cats and dogs.
  { at: 63.76, macro: true, set: "street", light: L.streetDay, focus: [0.3, 1.6, -2.3], shadow: 3, cam: closeOn(MOM_PORCH, 1.5, { side: 0.3, dist: 2.3, up: -0.15, ly: 0.3 }),
    actors: [MOM(MOM_PORCH, { keys: [[0, "stand", { h: [-0.35, 0, 0] }]], face: face([0, "worried"]), talk: [[1.0, 3.5]] }, stoneIn)], update: streetLife,
    ov: (t) => <QuoteCard t={t} at={1.2} out={4.0} text="Ugh, it's raining cats and dogs." /> },
  // 68.08 It is. soft little cats, tiny confused puppies. 72.04 whole street watches
  { at: 67.96, set: "street", light: L.streetDay, focus: [0, 2, 1], shadow: 6, cam: D([0.5, 1.2, 6.5], [0.5, 1.4, 6.0], [0.0, 2.2, 0.5], 46),
    props: [{ id: "rain", build: () => buildAnimalRain(30, [-5, 5, 0.2, 6, -1.5, 3.5]), update: (g, t) => animalRainAt(g, t + 3) }],
    actors: [MAX(MAX_ST, { keys: [[0, "stand", { h: [-0.4, 0, 0] }]], face: face([0, "awe"]) }), MOM(MOM_PORCH, { keys: [[0, HANDS_MOUTH]], face: face([0, "shock"]) }, stoneIn),
      A("n1", P7.worker.bind(null, 2), { x: 3.0, z: 2.2, yaw: -1.8 }, { keys: [[0, "stand", { h: [-0.4, 0, 0] }]], face: face([0, "awe"]), seed: 3 }), A("n2", P7.oldman, { x: -3.2, z: 2.0, yaw: 1.6 }, { keys: [[0, "stand", { h: [-0.4, 0, 0] }]], face: face([0, "awe"]), seed: 6 })],
    update: streetLife },
  // 74.22 A kid next door catches a puppy: best Christmas ever.
  { at: 74.10, macro: true, set: "street", light: L.streetDay, focus: [2.0, 0.8, 2.0], shadow: 3, cam: S([2.0 - 1.2, 1.0, 2.0 + 1.6], [2.0, 0.85, 2.0], 32),
    props: [{ id: "rain2", build: () => buildAnimalRain(10, [0.5, 3.5, 0.8, 4, 0.5, 3.0], 9), update: (g, t) => animalRainAt(g, t + 6) }],
    actors: [A("kid", P7.kid, { x: 2.0, z: 2.0, yaw: -0.6 }, { keys: [[0, "stand", { sL: [-1.2, 0, 0.3], sR: [-1.2, 0, -0.3], eL: [-0.8, 0, 0], eR: [-0.8, 0, 0] }]], face: face([0, "grin"]), talk: [[1.2, 3.6]], seed: 8 })],
    update: streetLife, ov: (t) => <QuoteCard t={t} at={1.4} out={4.2} text="Best Christmas ever!" /> },
  // 78.62 You pull her back inside
  { at: 78.50, set: "street", light: L.streetDay, focus: [0, 1, -2.4], shadow: 5, cam: S([1.8, 1.5, 0.4], [0.0, 1.3, -2.5], 38),
    actors: [MAX((t) => ({ x: 0.0, z: -1.9 - Math.min(t, 2.5) * 0.25, yaw: PI, y: 0.27 }), { keys: [[0, "stand", { sR: [-1.1, 0, 0], eR: [-0.3, 0, 0] }]], walk: [[0, 2.5]], face: face([0, "worried"]) }),
      MOM((t) => ({ x: 0.3, z: -2.3 - Math.min(t, 2.5) * 0.2, yaw: PI, y: 0.27 }), { keys: st(), walk: [[0, 2.5]], face: face([0, "smile"]) }, stoneIn)],
    props: [{ id: "rain3", build: () => buildAnimalRain(12, [-2.5, 2.5, 0.5, 4, -1, 2], 4), update: (g, t) => animalRainAt(g, t + 9) }], update: streetLife },

  // ============ THE PIGSTY (bedroom)
  // 81.46 Big mistake. 82.28 She sees your room. 83.82 Max, your room is a pigsty.
  { at: 81.34, set: "bedroom", light: L.bedMorning, focus: [1.1, 1.2, 0.6], shadow: 4, cam: D([-1.2, 1.5, -1.0], [-1.0, 1.5, -0.8], [1.1, 1.6, 0.6], 36),
    actors: [MOM(MOM_DOOR, { keys: [[0, "stand"], [1.0, "hipsHands"]], face: face([0, "neutral"], [1.0, "smug"]), talk: [[2.5, 4.3]] }, stoneIn)],
    ov: (t) => <QuoteCard t={t} at={2.6} out={4.6} text="Max, your room is a pigsty." /> },
  // 85.92 Three pigs. 86.62 On your bed. 87.64 eating your sock.
  { at: 85.80, set: "bedroom", light: L.bedMorning, focus: [-2.3, 0.7, -1.1], shadow: 4, cam: D([-0.4, 1.4, 0.6], [-0.6, 1.35, 0.4], [-2.3, 0.7, -1.2], 36),
    props: [PIG("pig1", popP(0.1, { x: -2.5, z: -1.7, yaw: 0.4, y: 0.52 })), PIG("pig2", popP(0.35, { x: -2.1, z: -1.1, yaw: 1.2, y: 0.52 })), PIG("pig3", popP(0.6, { x: -2.45, z: -0.45, yaw: 0.9, y: 0.6 }), true)],
    ov: (t) => <BigText t={t} at={0.15} out={1.6} text="OINK." size={120} color="#f2a6b6" y={300} /> },
  // 89.58 You laugh. 90.38 She points. 91.06 If I've told you once...
  { at: 89.46, set: "bedroom", light: L.bedMorning, focus: [0, 1.2, 0], shadow: 4, cam: S([-0.3, 1.45, -1.6], [0.9, 1.75, 0.5], 42),
    actors: [MAX(MAX_BED, { keys: [[0, "stand", { h: [0.1, 0, 0.1] }]], face: face([0, "grin"]) }), MOM(MOM_DOOR, { keys: [[0, "stand"], [0.9, "point"]], face: face([0, "smug"]), talk: [[1.6, 5.6]] }, stoneIn)],
    ov: (t) => <QuoteCard t={t} at={1.7} out={5.8} text="I've told you a thousand times!" /> },
  // 95.34 Pop. Another mom. 96.82 Pop. Another one.
  { at: 95.22, set: "bedroom", light: L.bedMorning, focus: [1.1, 1.2, 0.6], shadow: 4, cam: D([-1.2, 1.5, -0.4], [-1.0, 1.5, -0.3], [1.0, 1.4, 0.7], 40),
    actors: [MOM(MOM_DOOR, { keys: [[0, "point"]], face: face([0, "shock"]) }, stoneIn),
      A("mom2", P7.mom, pop(0.15, { x: 1.6, z: 0.2, yaw: -2.3 }), { keys: st(), face: face([0, "smug"]), seed: 6 }), A("mom3", P7.mom, pop(1.6, { x: 0.6, z: 1.0, yaw: -2.0 }), { keys: [[0, "point"]], face: face([0, "smug"]), seed: 7 })],
    ov: (t) => <><BigText t={t} at={0.15} out={0.9} text="POP." size={110} color={BLUE} y={300} /><BigText t={t} at={1.6} out={2.4} text="POP." size={110} color={BLUE} y={300} /></> },
  // 98.70 And from downstairs, a lot of footsteps. (living room full of moms)
  { at: 98.58, set: "livingroom", light: L.livingDay, focus: [0, 1, -0.5], shadow: 6, cam: D([-1.5, 2.0, 2.8], [-1.2, 1.9, 2.5], [0.4, 1.0, -0.6], 46),
    actors: [0, 1, 2, 3, 4, 5].map((i) => A("m" + i, P7.mom, { x: -1.6 + (i % 3) * 1.1, z: -1.4 + Math.floor(i / 3) * 1.1, yaw: 0.2 - i * 0.2 }, { keys: [[0, i % 2 ? "point" : "hipsHands"]], face: face([0, i % 2 ? "smug" : "neutral"]), seed: 10 + i })),
    update: living, ov: (t) => <Chip t={t} at={0.6} text="+994 MORE" x={1250} y={330} color={BLUE} /> },

  // ============ GO HOME
  // 102.48 You whisper an idea in her ear. 104.52 everyone who doesn't live here, go home.
  { at: 102.36, macro: true, set: "bedroom", light: L.bedMorning, focus: [1.0, 1.4, 0.6], shadow: 3, cam: S([1.9, 1.55, 1.9], [0.85, 1.55, 0.75], 34),
    actors: [MOM(MOM_DOOR, { keys: [[0, "stand"]], face: face([0, "focus"], [2.2, "sleep"]), talk: [[2.4, 6.0]] }, stoneIn), MAX({ x: 0.6, z: 0.95, yaw: 0.9 }, { keys: [[0, "stand", { h: [0.1, 0.4, 0.1] }]], face: face([0, "focus"]) })],
    ov: (t) => <QuoteCard t={t} at={2.5} out={6.4} text="Everyone who doesn't live here, go home." /> },
  // 109.54 The extra moms vanish. 111.44 The horse stays. 113.90 the horse lives here now.
  { at: 109.42, set: "livingroom", light: L.livingDay, focus: [0, 1, -0.5], shadow: 6, cam: S([-1.4, 1.9, 2.7], [0.4, 1.0, -0.6], 46),
    actors: [0, 1, 2, 3, 4, 5].map((i) => A("m" + i, P7.mom, (t) => (t < 0.35 + i * 0.12 ? { x: -1.6 + (i % 3) * 1.1, z: -1.4 + Math.floor(i / 3) * 1.1, yaw: 0.2 - i * 0.2 } : { x: 0, z: 0, yaw: 0, y: -20 }), { keys: [[0, "stand"]], face: face([0, "neutral"]), seed: 10 + i })),
    props: [HORSE(popP(1.9, { x: 1.2, z: 0.2, yaw: -1.9 }), { chew: true })], update: living,
    ov: (t) => <BigText t={t} at={4.6} out={8.0} text="THE HORSE LIVES HERE NOW." size={80} color="#F6F1E7" y={760} /> },

  // ============ ONE GOOD SENTENCE
  // 117.72 try something good 119.38 the pile of bills 123.00 she looks at them for a long time
  { at: 117.60, set: "kitchen", light: L.kitchenAM, focus: [0.3, 0.8, -0.4], shadow: 4, cam: D([1.9, 1.7, 1.3], [1.7, 1.65, 1.1], [0.2, 0.8, -0.4], 38),
    props: [{ id: "bills", build: () => buildBills(), at: { x: 0.25, z: -0.4, yaw: 0, y: 0.78 }, update: (g) => billsAt(g, 0) }],
    actors: [MOM(MOM_SIT, { keys: [[0, "sit", { h: [0.3, 0, 0] }]], face: face([0, "sad"]) }, stoneIn), MAX(MAX_SIT, { keys: [[0, "sit"], [1.6, "sit", { sR: [-1.1, 0, -0.1], eR: [-0.2, 0, 0] }], [3.0, "sit"]], face: face([0, "focus"]) })],
    update: noEnv },
  // 126.32 Then she says, these bills are paid.
  { at: 126.20, macro: true, set: "kitchen", light: L.kitchenAM, focus: [-0.45, 1.1, -0.4], shadow: 3, cam: closeOn(MOM_SIT, 1.15, { side: 0.35, dist: 2.2, ly: 0.28 }),
    actors: [MOM(MOM_SIT, { keys: [[0, "sit", { h: [0.15, 0, 0] }]], face: face([0, "focus"]), talk: [[0.2, 2.2]] }, stoneIn)], update: noEnv,
    ov: (t) => <QuoteCard t={t} at={0.3} out={3.2} text="These bills are paid." /> },
  // 129.84 Every envelope turns green. 132.80 Paid. Paid. Paid.
  { at: 129.72, macro: true, set: "kitchen", light: L.kitchenAM, focus: [0.25, 0.8, -0.4], shadow: 2, cam: D([0.6, 1.5, 0.2], [0.55, 1.42, 0.1], [0.25, 0.78, -0.4], 32),
    props: [{ id: "bills", build: () => buildBills(), at: { x: 0.25, z: -0.4, yaw: 0, y: 0.78 }, update: (g, t) => billsAt(g, Math.min(1, Math.max(0, (t - 0.4) / 4.0))) }], update: noEnv,
    ov: (t) => <><Chip t={t} at={3.1} out={5.2} text="PAID" x={420} y={360} color="#4ad07a" /><Chip t={t} at={3.5} out={5.2} text="PAID" x={1300} y={420} color="#4ad07a" /><Chip t={t} at={4.2} out={5.2} text="PAID" x={860} y={300} color="#4ad07a" /></> },
  // 135.04 She laughs and cries at the same time.
  { at: 134.92, macro: true, set: "kitchen", light: L.kitchenAM, focus: [-0.45, 1.1, -0.4], shadow: 3, cam: closeOn(MOM_SIT, 1.15, { side: 0.2, dist: 1.8 }),
    actors: [MOM(MOM_SIT, { keys: [[0, "sit", HANDS_MOUTH === "handsMouth" ? { sL: [-0.55, 0, 0.28], sR: [-0.55, 0, -0.28], eL: [-2.3, 0, 0], eR: [-2.3, 0, 0], h: [0.1, 0, 0] } : {}]], face: face([0, "grin"], [1.2, "sad"], [2.0, "grin"]) }, stoneIn)], update: noEnv },

  // ============ THE QUIET DINNER (evening)
  // 138.02 By evening 140.66 Mostly. 141.34 the horse lives in the garage now
  { at: 137.90, set: "street", light: L.streetDusk, focus: [2.6, 1, -1.6], shadow: 5, cam: S([0.2, 1.4, 2.6], [2.4, 1.0, -1.6], 40),
    props: [HORSE({ x: 2.6, z: -1.6, yaw: -0.8 }, { braid: true, chew: true })], update: streetLife, ov: (t) => <ChapterTag text="6:00 PM" sub="DEC 25" t={t} align="right" /> },
  // 145.24 Your mom stopped talking. 146.50 notes instead. 148.62 Pass the potatoes. Please. Merry Christmas.
  { at: 145.00, set: "kitchen", light: L.kitchenEve, focus: [0.3, 0.9, -0.4], shadow: 4, cam: D([0.3, 1.7, 1.9], [0.3, 1.65, 1.6], [0.3, 0.9, -0.4], 38),
    actors: [MOM(MOM_SIT, { keys: [[0, "sit", WRITE]], face: face([0, "focus"], [4.0, "smile"]) }, stoneDim), MAX(MAX_SIT, { keys: [[0, "sit"]], face: face([0, "smile"]) })], update: kitchenNight,
    ov: (t) => <NoteCard t={t} at={3.4} lines={["Pass the potatoes.", "Please.", "Merry Christmas."]} /> },
  // 152.18 quietest Christmas dinner 155.42 And somehow, the nicest.
  { at: 152.06, set: "kitchen", light: L.kitchenEve, focus: [0.3, 0.9, -0.4], shadow: 5, cam: D([2.4, 1.9, 1.8], [2.2, 1.85, 1.6], [0.3, 0.9, -0.4], 40),
    actors: [MOM(MOM_SIT, { keys: [[0, "sit"]], face: face([0, "smile"]) }, stoneDim), MAX(MAX_SIT, { keys: [[0, "sit", { h: [0.0, 0, 0.1] }]], face: face([0, "grin"]) })], update: kitchenNight },

  // ============ THEN GO
  // 157.80 So you write your own note. 159.18 Why did you stop using it?
  { at: 157.68, macro: true, set: "kitchen", light: L.kitchenEve, focus: [1.05, 1.0, -0.4], shadow: 3, cam: closeOn(MAX_SIT, 1.15, { side: 0.4, dist: 2.0 }),
    actors: [MAX(MAX_SIT, { keys: [[0, "sit", WRITE]], face: face([0, "focus"]) })], update: kitchenNight,
    ov: (t) => <NoteCard t={t} at={1.2} lines={["Why did you stop using it?"]} /> },
  // 161.24 She looks at it for a long time. 162.80 Then she writes two words. 165.56 Then go.
  { at: 161.12, macro: true, set: "kitchen", light: L.kitchenEve, focus: [-0.45, 1.1, -0.4], shadow: 3, cam: closeOn(MOM_SIT, 1.15, { side: 0.3, dist: 2.1 }),
    actors: [MOM(MOM_SIT, { keys: [[0, "sit", { h: [0.3, 0, 0] }], [1.6, "sit", WRITE]], face: face([0, "sad"]) }, stoneDim)], update: kitchenNight,
    ov: (t) => <NoteCard t={t} at={4.3} lines={["THEN GO."]} /> },
  // 167.42 Ten years ago 170.04 a fight 171.86 About the stone. About you. 174.26 She told him, then go.
  { at: 167.18, set: "kitchen", light: L.memory, focus: [-0.8, 1.2, 0.0], shadow: 4, sat: 0.6, memory: true, noHud: true, cam: D([-2.9, 1.65, 0.7], [-2.75, 1.65, 0.6], [-0.3, 1.45, 0.1], 36),
    actors: [MOM({ x: -0.3, z: 0.1, yaw: -PI / 2 + 0.3 }, { keys: [[0, "stand"], [6.8, "point"]], face: face([0, "worried"], [6.8, "sad"]), talk: [[6.9, 8.0]] }), A("dad", P7.dad, { x: -1.6, z: -0.1, yaw: PI / 2 - 0.2 }, { keys: [[0, "stand", { sL: [-0.4, 0, -0.5], eL: [-1.4, 0, 0] }]], face: face([0, "worried"]), talk: [[1.0, 4.0]], seed: 17 })],
    update: kitchenNight, ov: (t) => <><ChapterTag text="10 YEARS AGO" t={t} align="right" /><QuoteCard t={t} at={6.9} out={9.0} text="Then go." /></> },
  // 176.38 And the stone heard her. 178.66 He walked out the door, and he couldn't come back.
  { at: 176.14, set: "kitchen", light: L.memory, focus: [-3.0, 1.2, -0.4], shadow: 4, sat: 0.6, memory: true, noHud: true, cam: S([0.6, 1.5, 1.4], [-3.2, 1.3, -0.4], 38),
    actors: [A("dad", P7.dad, (t) => ({ x: -1.6 - Math.min(t, 4.5) * 0.4, z: -0.1 - Math.min(t, 4.5) * 0.06, yaw: -PI / 2 }), { keys: st(), walk: [[1.2, 5.0]], seed: 17 })],
    update: (h, t) => { kitchenNight(h); const k = Math.min(1, Math.max(0, (t - 2.6) / 0.8)); h.door.rotation.y = -k * 1.3; h.doorLight.material.opacity = 0.55 * k; h.doorLight.material.color.setHex(0xa8c0ff); } },
  // 182.04 I made him go. 182.88 She told you that weeks ago. 184.36 like a normal person. 187.08 She didn't.
  { at: 181.80, macro: true, set: "kitchen", light: L.kitchenEve, focus: [-0.45, 1.1, -0.4], shadow: 3, cam: closeOn(MOM_SIT, 1.15, { side: 0.15, dist: 2.0, ly: 0.25 }),
    actors: [MOM(MOM_SIT, { keys: [[0, "sit", { h: [0.35, 0, 0] }]], face: face([0, "sad"]) }, stoneDim)], update: kitchenNight,
    ov: (t) => <QuoteCard t={t} at={0.2} out={2.4} text="I made him go." /> },
  // 188.82 She writes one more line. 190.92 I've been scared of my own voice for ten years.
  { at: 188.70, macro: true, set: "kitchen", light: L.kitchenEve, focus: [-0.45, 1.0, -0.4], shadow: 3, cam: closeOn(MOM_SIT, 1.1, { side: 0.4, dist: 2.2 }),
    actors: [MOM(MOM_SIT, { keys: [[0, "sit", WRITE]], face: face([0, "sad"]) }, stoneDim)], update: kitchenNight,
    ov: (t) => <NoteCard t={t} at={1.8} lines={["I've been scared of my own voice", "for ten years."]} /> },
  // 194.10 You write, then just say, come back.
  { at: 193.98, macro: true, set: "kitchen", light: L.kitchenEve, focus: [1.05, 1.0, -0.4], shadow: 3, cam: closeOn(MAX_SIT, 1.15, { side: 0.3, dist: 2.0 }),
    actors: [MAX(MAX_SIT, { keys: [[0, "sit", WRITE]], face: face([0, "worried"]) })], update: kitchenNight,
    ov: (t) => <NoteCard t={t} at={0.4} lines={["Then just say: COME BACK."]} /> },
  // 197.18 She shakes her head. 198.16 It only works on what she can see. 200.80 she hasn't seen him in ten years.
  { at: 197.06, set: "kitchen", light: L.kitchenEve, focus: [0.3, 1, -1.5], shadow: 4, cam: D([-1.6, 1.45, 0.9], [-1.45, 1.45, 0.8], [0.9, 1.4, -2.9], 40),
    actors: [MOM((t) => ({ ...MOM_SIT, yaw: PI / 2 - Math.min(1, Math.max(0, (t - 2.4) / 0.8)) * 1.1 }), { keys: [[0, "sit", { h: [0, 0.35, 0] }], [0.5, "sit", { h: [0, -0.35, 0] }], [1.0, "sit", { h: [0, 0.3, 0] }], [1.5, "sit"]], face: face([0, "sad"]) }, stoneDim)],
    update: kitchenNight, ov: (t) => <RuleStamp t={t} at={1.1} text="2. ONLY WHAT SHE CAN SEE" /> },

  // ============ ONE LAST SENTENCE (living room, 11:58 PM)
  // 204.09 Two minutes to midnight. 205.73 She puts the notepad down. 207.11 one more sentence
  { at: 203.97, set: "livingroom", light: L.livingEve, focus: [0, 1, -0.1], shadow: 5, cam: D([-1.6, 1.6, 3.0], [-1.3, 1.55, 2.6], [0.1, 1.15, -0.2], 40),
    actors: [MOM(MOM_LR, { keys: [[0, "stand", WRITE_STAND()], [1.9, "stand", { sR: [-0.9, 0, -0.2], eR: [-1.3, 0, 0] }]], face: face([0, "focus"], [3.0, "neutral"]) }, stoneIn),
      MAX(MAX_LR, { keys: st(), face: face([0, "worried"]) })],
    update: living, ov: (t) => <ChapterTag text="11:58 PM" sub="DEC 25" t={t} align="right" /> },
  // 211.51 Money. 211.91 A new car. 212.71 A house with no bills on the table.
  { at: 211.39, macro: true, set: "livingroom", light: L.livingEve, focus: [0.5, 1.4, -0.5], shadow: 3, cam: closeOn(MOM_LR, 1.45, { side: 0.35, dist: 2.1 }),
    actors: [MOM(MOM_LR, { keys: [[0, "stand", { sR: [-0.9, 0, -0.2], eR: [-1.3, 0, 0], h: [-0.1, 0.25, 0] }]], face: face([0, "focus"]) }, stoneIn)], update: living,
    ov: (t) => <><Chip t={t} at={0.1} out={4.0} text="MONEY?" x={300} y={330} color={BLUE} /><Chip t={t} at={0.5} out={4.0} text="A NEW CAR?" x={1250} y={380} color={BLUE} /><Chip t={t} at={1.3} out={4.0} text="NO MORE BILLS?" x={700} y={250} color={BLUE} /></> },
  // 215.57 She looks right at you.
  { at: 215.45, macro: true, set: "livingroom", light: L.livingEve, focus: [0.5, 1.4, -0.5], shadow: 3, cam: closeOn(MOM_LR, 1.45, { side: -0.1, dist: 1.9 }),
    actors: [MOM(MOM_LR, { keys: [[0, "stand", { sR: [-0.9, 0, -0.2], eR: [-1.3, 0, 0], h: [0.05, 0, 0] }]], face: face([0, "neutral"], [1.6, "smile"]) }, stoneIn)], update: living },
  // 218.69 You're going to be okay, Max. (midnight hits, the stone goes dark)
  { at: 218.57, macro: true, set: "livingroom", light: L.livingEve, focus: [0.5, 1.4, -0.5], shadow: 3, cam: closeOn(MOM_LR, 1.45, { side: 0.15, dist: 2.0 }),
    actors: [MOM(MOM_LR, { keys: [[0, "stand", { sR: [-0.9, 0, -0.2], eR: [-1.3, 0, 0] }]], face: face([0, "smile"]), talk: [[0.1, 1.9]] }, stoneIn)], update: living,
    hudPulse: (t) => Math.max(0, 1 - Math.abs(t - 1.9) * 2),
    ov: (t) => <><QuoteCard t={t} at={0.2} out={2.6} text="You're going to be okay, Max." /><BlueGlow t={t} at={1.5} /></> },
  // 221.31 And for the first time in ten years, you believe it.
  { at: 221.19, macro: true, set: "livingroom", light: L.livingEve, focus: [-0.5, 1.4, 0.3], shadow: 3, cam: closeOn(MAX_LR, 1.5, { side: 0.25, dist: 2.1 }),
    props: [{ id: "spark", build: () => buildSparkles(24, [-1.2, 0.2, 0.6, 2.2, -0.4, 1.0]), update: (g, t) => sparkleAt(g, t + 0.3) }],
    actors: [MAX(MAX_LR, { keys: [[0, "stand", { h: [0.05, 0, 0] }]], face: face([0, "awe"], [2.0, "smile"]) })], update: living },
  // 225.87 The bad stuff is still there. 227.39 Dad is out there somewhere. 229.15 But so is that sentence.
  { at: 225.75, set: "livingroom", light: L.livingEve, focus: [0, 1, -0.1], shadow: 5, cam: D([2.6, 1.7, 2.8], [2.3, 1.65, 2.5], [0.0, 1.1, -0.1], 42),
    actors: [MOM(MOM_LR, { keys: [[0, "stand", { sL: [-0.6, 0, 0.3], eL: [-0.4, 0, 0] }]], face: face([0, "smile"]) }, stoneDim),
      MAX(MAX_LR, { keys: st(), face: face([0, "smile"]) })], update: living },
  // 232.15 Then your phone buzzes. 233.57 I felt that from here. She's always right. D.
  { at: 232.03, macro: true, set: "livingroom", light: L.livingEve, focus: [-0.5, 1.3, 0.3], shadow: 3, cam: closeOn(MAX_LR, 1.4, { side: 0.45, dist: 2.2, ly: -0.05 }),
    actors: [MAX(MAX_LR, { keys: [[0, "stand"], [0.4, "stand", { sR: [-0.85, 0, -0.18], eR: [-1.25, 0, 0], h: [0.3, 0, 0] }]], face: face([0, "neutral"], [1.3, "shock"], [4.6, "awe"]) }, phoneR)], update: living,
    ov: (t) => <><Chip t={t} at={0.15} out={1.4} text="BZZT" x={1250} y={330} color={BLUE} /><PhoneText t={t} at={1.3} from="Unknown number" text="I felt that from here. She's always right. — D" x={1220} y={420} /></> },
  // 237.57 So, if everything your mom said came true... (end card)
  { at: 237.45, noHud: true, set: "livingroom", light: L.livingEve, focus: [0, 1, -0.1], shadow: 5, cam: D([1.1, 1.9, 3.7], [1.1, 1.85, 3.5], [1.1, 1.55, -0.1], 52),
    actors: [MOM(MOM_LR, { keys: st(), face: face([0, "smile"]) }, stoneDim), MAX(MAX_LR, { keys: st(), face: face([0, "smile"]) })],
    update: living, ov: (t) => <EndCard8 t={t} /> },
];

/** blue light washing over the frame when the last sentence lands */
function BlueGlow({ t, at }: { t: number; at: number }) {
  const k = Math.max(0, Math.min(1, (t - at) / 0.4)) * Math.max(0, 1 - Math.max(0, t - at - 0.4) / 1.4);
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 55%, rgba(106,168,255,${0.55 * k}), rgba(106,168,255,0) 70%)` }} /> : null;
}
function WRITE_STAND(): Partial<Pose> { return { sL: [-0.7, 0, 0.12], sR: [-0.85, 0, -0.02], eL: [-0.95, 0, 0], eR: [-0.95, 0, 0], h: [0.42, 0, 0] }; }

export const END = 253.27;
export const SHOTS = SHOTS_RAW;
export const CUTS = [...SHOTS.map((s) => s.at), END];

// HUD: seconds left until midnight, and sentences that came true
export const CLOCK: [number, number][] = [[0, 57600], [137.8, 49000], [137.9, 21600], [167.0, 19800], [181.7, 19800], [203.9, 8100], [204.0, 120], [220.5, 0]];
export const WORDS: [number, number][] = [[0, 0], [30.9, 0], [31.0, 1], [43.6, 1], [43.7, 2], [68.0, 2], [68.1, 3], [85.8, 3], [85.9, 4], [95.2, 4], [95.3, 5], [109.4, 5], [109.5, 6], [129.7, 6], [129.8, 7], [220.4, 7], [220.5, 8]];
export const HUD_ON = (gt: number) => gt >= 0.8 && gt < 1e9;

/** thumbnail: Mom with her hands over her mouth, the horse in the kitchen behind her */
/** v2 (22 Dec): Max big in front with his hand over Mom's mouth, the horse behind them */
export const THUMB8B: ShotDef = { at: 0, macro: true, set: "kitchen", light: { ...L.kitchenAM, fill: { color: 0xfff0e0, intensity: 2.0, dir: [1.2, 1.4, 5] } }, focus: [1.6, 1.2, 0], shadow: 4,
  cam: S([1.75, 1.52, 2.1], [1.95, 1.44, 0], 40),
  actors: [MOM({ x: 1.75, z: -0.05, yaw: -0.05 }, { keys: st(), face: face([0, "shock"]) }, stoneDim),
    MAX({ x: 1.2, z: 0.3, yaw: 0.85 }, { keys: st({ sR: [-1.95, 0, -0.1], eR: [-0.05, 0, 0], sL: [-0.3, 0, -0.1] }), face: face([0, "shock"]) })],
  props: [HORSE({ x: 2.6, z: -1.1, yaw: -0.45 }, { towel: true, chew: true })], update: noEnv };
export const THUMB8: ShotDef = { at: 0, macro: true, set: "kitchen", light: L.kitchenAM, focus: [0.3, 1.3, -1.4], shadow: 4,
  cam: S([1.5, 1.5, 0.9], [0.55, 1.3, -1.5], 36),
  actors: [MOM({ x: 0.4, z: -1.0, yaw: 0.6 }, { keys: [[0, HANDS_MOUTH]], face: face([0, "shock"]) }, stoneDim)],
  props: [HORSE({ x: -1.0, z: -1.9, yaw: 0.9 }, { towel: true })], update: noEnv };
