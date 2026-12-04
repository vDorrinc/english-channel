/**
 * Video 05 shot list: "What If You Could See Every Lie for Only 24 Hours?"
 * Cuts land on narration sentence starts (public/episodes/video05/words.json).
 * Reuses the V04 sets, cast, poses and overlays. New: red LIE tags (3D sprites on heads, see Episode.tsx).
 * Shot functions get LOCAL shot time t; `lie` times are GLOBAL seconds.
 */
import React from "react";
import * as THREE from "three";
import { Cam, handheld, type CamPreset } from "../../lib/camera/rig";
import { LIGHTS, type LightPreset } from "../../lib/lighting/presets";
import { walkPath } from "../../lib/max/MaxActor";
import { smoothstep, clamp01, lerp } from "../../lib/util/random";
import type { SetName } from "../v04/sets";
import { buildMaxV4, CAST, type Rig } from "../v04/people";
import type { Perf } from "../v04/anim";
import * as T from "../v04/tex";
import { ChapterTag, Callout, BigText, Ring, CalendarCard, EndCard } from "../v04/overlays";
import { NameCard5, TvPanel, MirrorFrame, WindowReflection } from "./overlays";

type V3 = [number, number, number];
type At = { x: number; z: number; yaw: number; y?: number };
export type LieMark = { at: number; big?: boolean };
export type ActorSpec = { id: string; build: () => Rig; at: At | ((t: number) => At); perf: Perf; attach?: (rig: Rig) => void; lie?: LieMark[] };
export type ShotDef = {
  set: SetName; light: LightPreset; focus?: V3; shadow?: number; cam: CamPreset; actors?: ActorSpec[];
  update?: (h: Record<string, any>, t: number, dur: number) => void;
  ov?: (t: number, dur: number) => React.ReactNode; sat?: number;
};

// ------------------------------------------------------------------ lights (V04 presets + night kitchen)
const L: Record<string, LightPreset> = {
  bedNight: { sky: 0x070b16, hemi: { sky: 0x3a4a7a, ground: 0x0a0a12, intensity: 0.6 }, key: { color: 0x8fa8ff, intensity: 1.1, dir: [0.6, 1.4, -1.2], shadow: true }, fill: { color: 0x6a80c0, intensity: 0.75, dir: [3, 2, 4] }, rim: { color: 0xff7a6a, intensity: 1.2, dir: [-2, 3, -5] }, exposure: 1.15 },
  bedMorning: { sky: 0xffe6c0, hemi: { sky: 0xfff0dc, ground: 0x8a7a6a, intensity: 0.9 }, key: { color: 0xffe0b0, intensity: 1.8, dir: [0.6, 1.4, -1.2], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.5, dir: [3, 2, 4] }, rim: { color: 0xffd9a0, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.0 },
  kitchenAM: { sky: 0xffe6c0, hemi: { sky: 0xfff0dc, ground: 0x8a7a6a, intensity: 0.95 }, key: { color: 0xffe0b0, intensity: 2.0, dir: [0.8, 2.2, -2.2], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.5, dir: [-4, 2, 3] }, rim: { color: 0xffd9a0, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.0 },
  kitchenNight: { sky: 0x0a0e1a, hemi: { sky: 0x4a5a8a, ground: 0x1a1410, intensity: 0.45 }, key: { color: 0xffc890, intensity: 1.6, dir: [0.2, 3, 0.6], shadow: true }, fill: { color: 0x5a6aa0, intensity: 0.4, dir: [-4, 2, 3] }, rim: { color: 0x7f96d8, intensity: 1.0, dir: [-2, 3, -5] }, exposure: 1.05 },
  lecture: { sky: 0xd8d2c4, hemi: { sky: 0xffffff, ground: 0x8a7a6a, intensity: 1.0 }, key: { color: 0xf4f8ff, intensity: 1.6, dir: [0.8, 4, 2], shadow: true }, fill: { color: 0xdfe8ff, intensity: 0.5, dir: [-4, 2, 3] }, rim: { color: 0xfff0d8, intensity: 0.7, dir: [-2, 3, -5] }, exposure: 1.0 },
  lecturePM: { sky: 0xd8c4a4, hemi: { sky: 0xffe8c8, ground: 0x6a5a4a, intensity: 0.75 }, key: { color: 0xffc890, intensity: 1.8, dir: [3, 2.5, 1.5], shadow: true }, fill: { color: 0xa8b8e0, intensity: 0.4, dir: [-4, 2, 3] }, rim: { color: 0xffb870, intensity: 1.0, dir: [-2, 3, -5] }, exposure: 1.0 },
  cafe: { sky: 0x3a2e28, hemi: { sky: 0xffe2c0, ground: 0x4a3a30, intensity: 0.7 }, key: { color: 0xdfeaff, intensity: 1.4, dir: [-4, 2.5, 0.8], shadow: true }, fill: { color: 0xffc890, intensity: 0.5, dir: [4, 2, 3] }, rim: { color: 0xffb870, intensity: 1.0, dir: [2, 3, -5] }, exposure: 1.0 },
  park: { sky: 0xa8d8ff, hemi: { sky: 0xffffff, ground: 0x8ab06a, intensity: 1.0 }, key: { color: 0xfff0d8, intensity: 2.6, dir: [4, 6, 5], shadow: true }, fill: { color: 0xbfd8ff, intensity: 0.6, dir: [-5, 2, 3] }, rim: { color: 0xffe2b0, intensity: 1.3, dir: [-2, 4, -6] }, exposure: 1.0 },
  studio: LIGHTS.studio,
};

// ------------------------------------------------------------------ helpers
const MAX = (at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id: "max", build: buildMaxV4, at, perf, ...extra });
const who = (id: string, build: () => Rig, at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id, build, at, perf, ...extra });
const S = (pos: V3, look: V3, fov = 36) => Cam.static(pos, look, fov);
const D = (from: V3, to: V3, look: V3, fov = 36, lookTo?: V3) => Cam.dolly(from, to, look, { fov, lookTo, ease: "smooth" });
const HH = (c: CamPreset, a = 0.012, seed = 3) => handheld(c, a, seed);
const RED = (t: number) => 0.55 + 0.45 * smoothstep(t / 0.6);  // lens shimmer (red tint handled by the rim light)
const PI = Math.PI;
function walker(points: [number, number][], t0: number, finalYaw?: number, y = 0) { const p = walkPath(points, t0, 1.1, finalYaw); return { at: (t: number) => ({ ...p.mover(t), y }), arrive: p.arrive }; }
const phoneProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })); m.position.set(0, -0.12, 0.03); m.rotation.x = 0.2; rig.armR.wr.add(m); };
const bookProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.23, 0.03), new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.7 })); m.position.set(0.02, -0.12, 0.06); rig.armR.wr.add(m); };
const NOTAG = "#8fe39a";
const redStone = (h: Record<string, any>, k = 1) => { h.stone.material.color.setHex(0xd8322a); h.stoneLight.color.setHex(0xff3a2a); h.stoneLight.intensity = 0.6 + 2.4 * k; h.stoneGlow.material.color.setHex(0xff3a2a); h.stoneGlow.material.opacity = 0.5 + 0.4 * k; h.stoneGlow.scale.setScalar(0.45 + 0.35 * k); };
const nightKitchen = (h: Record<string, any>) => { h.winMat.color.setHex(0x141c34); h.winGlow.material.opacity = 0.05; h.sun.intensity = 0; h.envelope.visible = false; };

// fixed marks
const MAXBED: At = { x: -1.7, z: -1.05, yaw: PI / 2 };
const MAXKIT: At = { x: 1.05, z: -0.4, yaw: -PI / 2 };
const MOMKIT: At = { x: -0.45, z: -0.4, yaw: PI / 2 };
const MAXCAFE: At = { x: 0.62, z: 0.5, yaw: -PI / 2 };
const TYCAFE: At = { x: -0.62, z: 0.5, yaw: PI / 2 };
const HART_LECT: At = { x: -1.4, z: -4.7, y: 0.2, yaw: 0.3 };
const HART3: At = { x: -0.6, z: -4.3, y: 0.2, yaw: PI / 2 };
const MAX3: At = { x: 0.75, z: -4.3, y: 0.2, yaw: -PI / 2 };
const REG: At = { x: -0.64, z: 0, yaw: PI / 2 };
const MAXPARK: At = { x: 0.66, z: 0, yaw: -PI / 2 };

// raised-hand student rows in the lecture hall (30 hands → 15 students on screen, 2 waves)
const SEATS: [number, number, number][] = [];
for (let r = 0; r < 3; r++) for (const x of [-3.0, -1.8, -0.6, 0.6, 1.8]) SEATS.push([x + (r % 2) * 0.3, -1.65 + r * 1.4, 0.02 + r * 0.3]);
const handsUp = (riseAt: number, lies: boolean) => SEATS.map(([x, z, y], i) => who("st" + i, () => CAST.extra(i + 2), { x, z, y, yaw: PI },
  { keys: [[0, "sitDesk"], [riseAt + (i % 5) * 0.08, "sitDesk", { sR: [-2.85, 0, -0.12], eR: [-0.1, 0, 0], h: [-0.05, 0, 0] }]], seed: i + 3, face: [[0, "smile"]], look: (t) => [0.1 * Math.sin(t * 0.7 + i), 0] },
  lies ? { lie: [{ at: 58.75 + i * 0.045 }] } : {}));

const FLEX = { sL: [-0.2, 0, -1.35] as V3, sR: [-0.2, 0, 1.35] as V3, eL: [-2.1, 0, 0] as V3, eR: [-2.1, 0, 0] as V3 };

export const CUTS = [0, 5.44, 7.36, 12.72, 16.14, 21.02, 23.68, 28.60, 34.10, 40.96, 44.94, 48.16, 53.94, 57.30, 63.18, 66.96, 68.96, 72.52, 74.40, 77.98, 81.24, 83.18, 86.34, 89.28,
  92.92, 98.36, 102.78, 108.32, 111.78, 113.34, 119.56, 122.72, 126.62, 129.36, 138.22, 147.28, 149.86, 154.82, 158.23, 163.29, 165.73, 168.43, 171.39, 176.19, 181.25, 185.53, 189.17, 190.21,
  196.07, 202.50, 206.99, 211.84, 215.10, 220.75, 225.71, 240.40];

export const SHOTS: ShotDef[] = [
  // 01 — HOOK: midnight, the stone glows RED
  { set: "bedroom", light: L.bedNight, focus: [-1.2, 0.6, -2.1], shadow: 3, cam: D([-0.85, 0.86, -1.45], [-1.0, 0.8, -1.7], [-1.22, 0.66, -2.2], 30),
    update: (h, t) => { (h.clockFace.material as THREE.MeshBasicMaterial).map = T.clockTex(t > 0.9 ? "12:00" : "11:59"); redStone(h, smoothstep((t - 0.9) / 0.6)); } },
  // 02 — eyes open, red shimmer ("Everyone lies before lunch")
  { set: "bedroom", light: L.bedNight, focus: [-2.3, 0.6, -1.2], shadow: 4, cam: D([-2.3, 2.15, -1.3], [-2.3, 1.85, -1.5], [-2.3, 0.75, -1.82], 32),
    actors: [MAX({ x: -2.3, z: -0.3, y: 0.7, yaw: 0 }, { keys: [[0, "lie"]], face: [[0, "sleep"], [0.4, "shock"], [1.2, "focus"]], glow: (t) => smoothstep((t - 0.4) / 0.6) })],
    update: (h) => redStone(h, 1) },
  // 03 — teaser: Mom in the kitchen, the LIE pops on "your mom"
  { set: "kitchen", light: L.kitchenAM, focus: [-0.5, 0.8, -0.4], shadow: 3, cam: D([1.3, 1.6, 1.3], [1.05, 1.58, 1.05], [-0.5, 1.55, -0.4], 34),
    actors: [who("mom", CAST.mom, { x: -0.5, z: -0.4, yaw: 0.85 }, { keys: [[0, "stand"]], face: [[0, "smile"]], talk: [[0.3, 2.2]], seed: 5 }, { lie: [{ at: 11.8 }] })] },
  // 04 — "And at midnight, you'll wish you never asked her anything."
  { set: "bedroom", light: L.bedNight, focus: [-1.5, 0.6, -1.0], shadow: 5, cam: D([0.2, 1.3, 0.4], [-0.1, 1.3, 0.2], [-1.6, 1.1, -1.05], 36),
    actors: [MAX(MAXBED, { keys: [[0, "sit", { h: [0.3, 0, 0] }]], face: [[0, "worried"]], glow: () => 0.7 })], update: (h) => redStone(h, 1) },
  // 05 — "You're Max. Nineteen. Nineteen days…"
  { set: "bedroom", light: L.bedNight, focus: [-1.5, 0.6, -1.0], shadow: 5, cam: HH(D([0.6, 1.4, 0.9], [0.25, 1.35, 0.5], [-1.6, 1.05, -1.1], 40)),
    actors: [MAX(MAXBED, { keys: [[0, "sit"], [2.4, "sit", { h: [0, 0.35, 0] }]], face: [[0, "neutral"], [2.4, "worried"]], glow: () => 0.7 })],
    update: (h) => redStone(h, 1), ov: (t) => <NameCard5 t={t} at={0.4} out={4.6} /> },
  // 06 — insert: the stone did something new
  { set: "bedroom", light: L.bedNight, focus: [-1.2, 0.6, -2.1], shadow: 2, cam: D([-1.0, 0.95, -1.6], [-1.08, 0.86, -1.8], [-1.22, 0.66, -2.2], 30),
    update: (h, t) => { (h.clockFace.material as THREE.MeshBasicMaterial).map = T.clockTex("12:00"); redStone(h, 0.8 + 0.2 * Math.sin(t * 5)); }, ov: (t) => <Callout t={t} at={0.8} x={980} y={620} lx={1350} ly={420} text="NEW: LIE DETECTION" color="#ff5a4a" /> },
  // 07 — 7:00 AM: "Slept great, honey." → LIE
  { set: "kitchen", light: L.kitchenAM, focus: [0.2, 0.8, -0.4], shadow: 4, cam: HH(S([2.6, 1.55, 1.9], [-0.2, 1.05, -0.5], 40), 0.008),
    actors: [MAX(MAXKIT, { keys: [[0, "sitDesk", { h: [0.05, 0, 0] }]], face: [[0, "neutral"], [2.6, "confused"]], glow: () => 0.7 }),
      who("mom", CAST.mom, { x: -0.6, z: 0.2, yaw: PI / 2 - 0.4 }, { keys: [[0, "stand"]], talk: [[0.4, 1.6]], face: [[0, "smile"]], seed: 5 }, { lie: [{ at: 26.2 }] })],
    ov: (t) => <ChapterTag text="7:00 AM" sub="T-17:00:00" t={t} /> },
  // 08 — Tyler: "I've been hitting the gym." → LIE
  { set: "cafe", light: L.cafe, focus: [0, 0.6, 0.5], shadow: 3, cam: S([1.6, 1.75, 2.0], [-0.45, 1.5, 0.45], 38),
    actors: [who("tyler", CAST.tyler, { x: -0.62, z: 0.55, yaw: PI / 2 + 0.3 }, { keys: [[0, "stand"], [0.6, "stand", FLEX]], talk: [[0.2, 2.4]], face: [[0, "grin"]], seed: 11 }, { lie: [{ at: 31.5 }] }),
      MAX({ x: 0.75, z: 0.6, yaw: -PI / 2 }, { keys: [[0, "stand", { h: [0, -0.15, 0] }]], face: [[0, "smug"]], glow: () => 0.7 })] },
  // 09 — "So you test it." the TV anchor: no tag
  { set: "cafe", light: L.cafe, focus: [0.6, 0.6, 0.5], shadow: 3, cam: S([-0.4, 1.45, 1.9], [0.7, 1.25, 0.45], 36),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk", { h: [-0.15, 0.4, 0] }]], face: [[0, "focus"], [4.5, "confused"]], glow: () => 0.7 })],
    ov: (t) => <><TvPanel t={t} at={0.9} x={1200} y={200} /><Callout t={t} at={5.4} x={1480} y={560} lx={1480} ly={700} text="NO TAG" color={NOTAG} /></> },
  // 10 — the phone call: no tag
  { set: "cafe", light: L.cafe, focus: [0.6, 0.6, 0.5], shadow: 3, cam: S([-0.45, 1.45, 2.05], [0.6, 1.3, 0.5], 34),
    actors: [MAX(MAXCAFE, { keys: [[0, "phone"]], face: [[0, "neutral"], [2.6, "confused"]], glow: () => 0.7 }, { attach: phoneProp })],
    ov: (t) => <><Callout t={t} at={0.7} x={1080} y={440} lx={1380} ly={300} text="“YOUR CALL IS VERY IMPORTANT”" color="#ff8a7a" /><Callout t={t} at={2.9} x={1000} y={380} lx={620} ly={300} text="NO TAG" color={NOTAG} /></> },
  // 11 — face to face only; see their eyes
  { set: "cafe", light: L.cafe, focus: [0.6, 1.2, 0.5], shadow: 2, cam: D([-0.85, 1.36, 0.56], [-0.65, 1.35, 0.54], [0.5, 1.33, 0.5], 28),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk", { h: [0, 0, 0] }]], face: [[0, "focus"]], glow: () => 1 })],
    ov: (t) => <ChapterTag text="RULE 1" sub="FACE TO FACE ONLY" t={t} /> },
  // 12 — the mirror: "I'm six feet tall." → LIE over Max himself
  { set: "bedroom", light: L.bedMorning, focus: [0, 1, 0], shadow: 4, cam: S([0, 1.62, 2.2], [0, 1.62, 0], 36),
    actors: [MAX({ x: 0, z: 0, yaw: 0 }, { keys: [[0, "stand"], [0.6, "hipsHands"]], talk: [[1.4, 2.9]], face: [[0, "smug"], [3.6, "sad"]], glow: () => 0.6 }, { lie: [{ at: 51.5 }] })],
    ov: () => <MirrorFrame /> },
  // 13 — 9:00 AM lecture hall: "Who did the reading?"
  { set: "lecture", light: L.lecture, focus: [0, 0.5, -3], shadow: 7, cam: HH(D([0.6, 3.3, 5.0], [0.3, 3.0, 4.2], [0, 1.6, -5], 44), 0.01),
    actors: [who("hart", CAST.hart, HART_LECT, { keys: [[0, "point", { sR: [-1.2, 0, 0.3] }], [2.5, "stand"]], talk: [[0.4, 3.2]], face: [[0, "neutral"]], seed: 8 }),
      MAX({ x: 2.4, z: 0.3, y: 0.32, yaw: PI }, { keys: [[0, "sitDesk"]], glow: () => 0.7 }), ...handsUp(99, false).slice(0, 8)],
    ov: (t) => <ChapterTag text="9:00 AM" sub="CALC 101" t={t} /> },
  // 14 — thirty hands up, thirty LIE tags at once (popcorn)
  { set: "lecture", light: L.lecture, focus: [0, 0.6, -0.5], shadow: 8, cam: D([0.3, 2.3, -4.1], [0.0, 2.35, -3.9], [0, 1.15, 0.8], 52),
    actors: handsUp(57.75 - 57.30, true),
    },
  // 15 — Hart: "This will NOT be on the test." → LIE
  { set: "lecture", light: L.lecture, focus: [-0.6, 1, -4.6], shadow: 3, cam: S([0.8, 1.6, -2.3], [-0.9, 1.6, -4.7], 36),
    actors: [who("hart", CAST.hart, { x: -0.9, z: -4.6, y: 0.2, yaw: 0.45 }, { keys: [[0, "point", { sR: [-1.5, 0, 0.6] }], [1.6, "stand"]], talk: [[0.2, 2.9]], face: [[0, "smug"]], seed: 8 }, { lie: [{ at: 66.15 }] })],
    update: (h) => h.bt.draw("tst", (g: CanvasRenderingContext2D, w: number, hh: number) => { g.fillStyle = "#26402e"; g.fillRect(0, 0, w, hh); g.fillStyle = "#eef2e8"; g.font = "700 120px Nunito"; g.fillText("CH. 7  — NOT ON THE TEST", 120, 330); }) },
  // 16 — you start studying the next chapter
  { set: "lecture", light: L.lecture, focus: [2.4, 1, 0.3], shadow: 3, cam: D([1.15, 1.6, -1.35], [1.3, 1.58, -1.15], [2.4, 1.2, 0.3], 34),
    actors: [MAX({ x: 2.4, z: 0.3, y: 0.32, yaw: PI }, { keys: [[0, "write"]], write: [[0, 3]], face: [[0, "smug"]], glow: () => 0.7 })],
    ov: (t) => <Callout t={t} at={0.5} x={980} y={720} lx={1350} ly={600} text="STUDYING: CH. 7" /> },
  // 17 — 12:00 PM cafe: 212 lies by lunch
  { set: "cafe", light: L.cafe, focus: [0.3, 0.6, -0.5], shadow: 6, cam: HH(D([3.3, 1.9, 3.2], [3.0, 1.8, 2.7], [0, 0.95, -0.6], 42), 0.008),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk"]], face: [[0, "neutral"]], glow: () => 0.7 }),
      who("bar", () => CAST.extra(4), { x: 0.2, z: -3.75, yaw: 0 }, { keys: [[0, "stand"]], seed: 21 }),
      who("d1", () => CAST.extra(1), { x: 3.0, z: -0.6, yaw: -PI / 2 }, { keys: [[0, "sitDesk"]], seed: 22 }), who("d2", () => CAST.extra(5), { x: 1.8, z: -0.6, yaw: PI / 2 }, { keys: [[0, "sitDesk"]], seed: 23 }),
      who("g1", () => CAST.extra(2), { x: -3.0, z: -1.2, yaw: PI / 2 }, { keys: [[0, "sitDesk"]], seed: 24 }), who("g2", () => CAST.extra(6), { x: -1.8, z: -1.2, yaw: -PI / 2 }, { keys: [[0, "sitDesk"]], seed: 25 })],
    ov: (t) => <ChapterTag text="12:00 PM" sub="T-12:00:00" t={t} /> },
  // 18 — barista: "It's decaf." → LIE
  { set: "cafe", light: L.cafe, focus: [0.2, 1, -3.6], shadow: 3, cam: S([1.0, 1.75, -1.5], [0.15, 1.65, -3.75], 38),
    actors: [who("bar", () => CAST.extra(4), { x: 0.2, z: -3.75, yaw: 0.3 }, { keys: [[0, "reachStand"]], talk: [[0.4, 1.4]], face: [[0, "smile"]], seed: 21 }, { lie: [{ at: 73.75 }] })] },
  // 19 — first date: "Totally fine splitting the check." → LIE
  { set: "cafe", light: L.cafe, focus: [2.4, 0.8, -0.6], shadow: 3, cam: S([1.05, 1.55, 0.75], [3.0, 1.35, -0.6], 36),
    actors: [who("d1", () => CAST.extra(1), { x: 3.0, z: -0.6, yaw: -PI / 2 }, { keys: [[0, "sitDesk"]], talk: [[0.8, 3.0]], face: [[0, "grin"]], seed: 22 }, { lie: [{ at: 77.45 }] }),
      who("d2", () => CAST.extra(5), { x: 1.8, z: -0.6, yaw: PI / 2 }, { keys: [[0, "sitDesk"]], face: [[0, "smile"]], seed: 23 })] },
  // 20 — "Love the new haircut!" → LIE
  { set: "cafe", light: L.cafe, focus: [-2.4, 0.8, -1.2], shadow: 3, cam: S([-1.05, 1.55, 0.15], [-3.0, 1.35, -1.2], 36),
    actors: [who("g1", () => CAST.extra(2), { x: -3.0, z: -1.2, yaw: PI / 2 }, { keys: [[0, "sitDesk"]], talk: [[0.3, 2.4]], face: [[0, "grin"]], seed: 24 }, { lie: [{ at: 80.3 }] }),
      who("g2", () => CAST.extra(6), { x: -1.8, z: -1.2, yaw: -PI / 2 }, { keys: [[0, "sitDesk"]], face: [[0, "smile"]], seed: 25 })] },
  // 21 — "Lie, lie, lie." the whole cafe, three tags
  { set: "cafe", light: L.cafe, focus: [0, 0.6, -1], shadow: 6, cam: S([0.3, 2.6, 4.2], [0, 1.0, -1.2], 46),
    actors: [who("bar", () => CAST.extra(4), { x: 0.2, z: -3.75, yaw: 0 }, { keys: [[0, "stand"]], seed: 21 }, { lie: [{ at: 81.3 }] }),
      who("d1", () => CAST.extra(1), { x: 3.0, z: -0.6, yaw: -PI / 2 }, { keys: [[0, "sitDesk"]], seed: 22 }, { lie: [{ at: 81.75 }] }), who("d2", () => CAST.extra(5), { x: 1.8, z: -0.6, yaw: PI / 2 }, { keys: [[0, "sitDesk"]], seed: 23 }),
      who("g1", () => CAST.extra(2), { x: -3.0, z: -1.2, yaw: PI / 2 }, { keys: [[0, "sitDesk"]], seed: 24 }, { lie: [{ at: 82.2 }] }), who("g2", () => CAST.extra(6), { x: -1.8, z: -1.2, yaw: -PI / 2 }, { keys: [[0, "sitDesk"]], seed: 25 }),
      MAX(MAXCAFE, { keys: [[0, "sitDesk", { h: [0, 0.5, 0] }]], glow: () => 0.7 })] },
  // 22 — "Most of them are nice." the friend beams at the compliment
  { set: "cafe", light: L.cafe, focus: [-2.4, 0.8, -1.2], shadow: 3, cam: D([-3.45, 1.45, -0.35], [-3.3, 1.43, -0.45], [-1.9, 1.3, -1.2], 32),
    actors: [who("g2", () => CAST.extra(6), { x: -1.8, z: -1.2, yaw: -PI / 2 + 0.3 }, { keys: [[0, "sitDesk", { h: [-0.1, 0, 0] }]], face: [[0, "grin"]], seed: 25 })] },
  // 23 — "People lie so somebody else can have a better day." Max, softer
  { set: "cafe", light: L.cafe, focus: [0.6, 1.2, 0.5], shadow: 2, cam: D([-0.95, 1.42, 1.45], [-0.8, 1.4, 1.35], [0.55, 1.3, 0.5], 32),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk", { h: [0.1, 0.6, 0] }], [1.6, "sitDesk", { h: [0.05, 0, 0] }]], face: [[0, "neutral"], [1.6, "smile"]], glow: () => 0.6 })] },
  // 24 — "Small lies are okay."
  { set: "cafe", light: L.cafe, focus: [0, 0.6, 0.5], shadow: 3, cam: S([-1.1, 1.6, 2.0], [0.45, 1.15, 0.45], 38),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk"], [1.2, "reach"], [2.4, "sitDesk"]], face: [[0, "smile"]], glow: () => 0.6 })],
    ov: (t) => <Callout t={t} at={1.4} x={1000} y={520} lx={1350} ly={380} text="SMALL LIES: OK" color={NOTAG} /> },
  // 25 — 1:15 PM, the park, Reggie again
  { set: "park", light: L.park, focus: [0.5, 0.5, 0.5], shadow: 6, cam: HH(S([2.2, 1.6, 4.0], [0.2, 0.85, 0], 40), 0.008),
    actors: (() => { const w = walker([[3.8, 2.6], [1.05, 0.05], [0.66, 0]], 0.1, -PI / 2); return [
      who("reggie", CAST.reggie, REG, { keys: [[0, "sitDesk", { h: [0.1, 0.2, 0] }]], face: [[0, "grin"]], seed: 14 }),
      MAX(w.at, { keys: [[0, "stand"], [w.arrive + 0.1, "sitDesk"]], walk: [[0.1, w.arrive]], face: [[0, "smile"]], glow: () => 0.6 })]; })(),
    update: (h) => h.ct.draw("m0", (g: CanvasRenderingContext2D, w: number, hh: number) => T.chessDraw(g, w, hh, 0)),
    ov: (t) => <><ChapterTag text="1:15 PM" sub="REMATCH" t={t} /><Callout t={t} at={3.2} x={760} y={700} lx={420} ly={560} text="LAST TIME: 11 MOVES" /></> },
  // 26 — "I'm gonna beat you this time." no tag
  { set: "park", light: L.park, focus: [-0.6, 0.8, 0], shadow: 3, cam: S([1.05, 1.5, 0.95], [-0.64, 1.3, 0], 34),
    actors: [who("reggie", CAST.reggie, REG, { keys: [[0, "sitDesk", { h: [-0.05, 0.25, 0] }]], talk: [[0.2, 2.2]], face: [[0, "smug"]], seed: 14 })],
    ov: (t) => <Callout t={t} at={2.4} x={760} y={330} lx={420} ly={250} text="NO TAG" color={NOTAG} /> },
  // 27 — cheated once in 1998, still feels bad: no tag
  { set: "park", light: L.park, focus: [-0.6, 0.8, 0], shadow: 3, cam: D([1.0, 1.45, 1.05], [0.85, 1.43, 0.92], [-0.64, 1.28, 0], 32),
    actors: [who("reggie", CAST.reggie, REG, { keys: [[0, "sitDesk", { h: [0.15, 0.2, 0] }]], talk: [[0.3, 3.8]], face: [[0, "sad"]], seed: 14 })],
    ov: (t) => <><Callout t={t} at={1.0} x={820} y={420} lx={420} ly={300} text="CHEATED: ONCE · 1998" /><Callout t={t} at={4.7} x={820} y={340} lx={1300} ly={250} text="NO TAG" color={NOTAG} /></> },
  // 28 — the only honest man in town
  { set: "park", light: L.park, focus: [0, 0.7, 0], shadow: 4, cam: S([0.15, 1.6, 2.6], [0, 1.0, 0], 36),
    actors: [who("reggie", CAST.reggie, REG, { keys: [[0, "sitDesk"]], face: [[0, "smile"]], seed: 14 }), MAX(MAXPARK, { keys: [[0, "sitDesk"]], face: [[0, "awe"]], glow: () => 0.6 })],
    ov: (t) => <Callout t={t} at={0.8} x={830} y={420} lx={420} ly={300} text="LIES TODAY: 0" color={NOTAG} /> },
  // 29 — he still loses
  { set: "park", light: L.park, focus: [0, 0.7, 0], shadow: 2, cam: D([0.02, 1.62, 0.12], [0.02, 1.45, 0.1], [0, 0.76, 0], 30),
    update: (h, t) => { const m = Math.min(11, 1 + Math.floor(t * 7)); h.ct.draw("m" + m, (g: CanvasRenderingContext2D, w: number, hh: number) => T.chessDraw(g, w, hh, m)); },
    ov: (t) => <BigText t={t} at={0.9} out={1.56} text="CHECKMATE" size={120} color="#E8B04A" y={430} /> },
  // 30 — 3:00 PM, the empty lecture hall
  { set: "lecture", light: L.lecturePM, focus: [0, 0.5, -4], shadow: 6, cam: S([2.8, 2.2, 1.5], [-0.3, 1.2, -4.4], 40),
    actors: (() => { const w = walker([[2.2, -1.6], [1.2, -3.3], [0.75, -4.3]], 1.0, -PI / 2, 0); return [
      who("hart", CAST.hart, HART3, { keys: [[0, "lookDown"]], face: [[0, "neutral"]], seed: 8 }),
      MAX((t) => { const a = w.at(t); return { ...a, y: t > w.arrive - 0.7 ? 0.2 : 0 }; }, { keys: [[0, "stand"]], walk: [[1.0, w.arrive]], face: [[0, "focus"]], glow: () => 0.6 }, { attach: bookProp })]; })(),
    ov: (t) => <ChapterTag text="3:00 PM" sub="T-09:00:00" t={t} /> },
  // 31 — "Did you know a Danny Hale?" (Max holds Dad's notebook)
  { set: "lecture", light: L.lecturePM, focus: [0.75, 1.2, -4.3], shadow: 3, cam: S([-0.95, 1.7, -3.0], [0.75, 1.5, -4.3], 34),
    actors: [MAX(MAX3, { keys: [[0, "holdLetter"]], talk: [[0.3, 2.2]], face: [[0, "focus"]], glow: () => 0.6 }, { attach: bookProp })] },
  // 32 — "Never heard the name." → the BIGGEST LIE of the day
  { set: "lecture", light: L.lecturePM, focus: [-0.6, 1.2, -4.3], shadow: 3, cam: HH(S([1.35, 1.9, -2.75], [-0.6, 1.9, -4.3], 36), 0.012, 4),
    actors: [who("hart", CAST.hart, HART3, { keys: [[0, "stand", { h: [0, -0.3, 0] }]], talk: [[0.2, 1.4]], face: [[0, "neutral"], [1.4, "worried"]], seed: 8 }, { lie: [{ at: 123.9, big: true }] })] },
  // 33 — you just wait; he gives up
  { set: "lecture", light: L.lecturePM, focus: [0, 1, -4.3], shadow: 4, cam: S([0.05, 1.45, -1.8], [0.05, 1.3, -4.3], 38),
    actors: [who("hart", CAST.hart, HART3, { keys: [[0, "stand", { h: [0, -0.3, 0] }], [1.6, "lookDown"]], face: [[0, "worried"], [1.8, "sad"]], seed: 8 }),
      MAX(MAX3, { keys: [[0, "holdLetter"]], face: [[0, "focus"]], glow: () => 0.6 }, { attach: bookProp })] },
  // 34 — best student, finished in ten minutes, drew spirals (no tag)
  { set: "lecture", light: L.lecturePM, focus: [-0.6, 1.2, -4.3], shadow: 3, cam: D([1.2, 1.7, -3.2], [1.05, 1.68, -3.3], [-0.6, 1.65, -4.3], 32),
    actors: [who("hart", CAST.hart, HART3, { keys: [[0, "lookDown", { h: [0.2, 0, 0] }], [2.0, "stand"]], talk: [[0.1, 7.6]], face: [[0, "sad"], [2.0, "smile"]], seed: 8 })],
    ov: (t) => <><Callout t={t} at={1.2} x={820} y={430} lx={420} ly={300} text="DANNY HALE · BEST STUDENT" /><Callout t={t} at={3.0} x={820} y={480} lx={420} ly={400} text="FINAL EXAM: 10 MIN" /><Callout t={t} at={7.9} x={820} y={360} lx={1300} ly={260} text="NO TAG" color={NOTAG} /></> },
  // 35 — the promise: if Danny's son ever came asking, say nothing (no tag, it's true)
  { set: "lecture", light: L.lecturePM, focus: [-0.6, 1.2, -4.3], shadow: 3, cam: D([0.95, 1.7, -3.55], [0.8, 1.68, -3.62], [-0.6, 1.68, -4.3], 30),
    actors: [who("hart", CAST.hart, HART3, { keys: [[0, "stand", { h: [0.1, 0.1, 0] }]], talk: [[0.1, 6.3]], face: [[0, "worried"]], seed: 8 })],
    ov: (t) => <><BigText t={t} at={3.2} out={6.4} text="“SAY NOTHING.”" size={84} color="#F6F1E7" y={170} /><Callout t={t} at={7.6} x={820} y={360} lx={1300} ly={260} text="NO TAG · TRUE" color={NOTAG} /></> },
  // 36 — "You ask why."
  { set: "lecture", light: L.lecturePM, focus: [0.75, 1.2, -4.3], shadow: 3, cam: S([-1.0, 1.72, -3.3], [0.75, 1.6, -4.3], 32),
    actors: [MAX(MAX3, { keys: [[0, "holdLetter", { h: [0.05, 0, 0] }]], talk: [[0.1, 1.8]], face: [[0, "worried"]], glow: () => 0.6 }, { attach: bookProp })] },
  // 37 — "He even told him which month."
  { set: "lecture", light: L.lecturePM, focus: [-0.6, 1.2, -4.3], shadow: 3, cam: S([1.05, 1.75, -3.2], [-0.6, 1.65, -4.3], 34),
    actors: [who("hart", CAST.hart, HART3, { keys: [[0, "stand"]], talk: [[0.1, 4.2]], face: [[0, "neutral"]], seed: 8 })],
    ov: (t) => <CalendarCard t={t} at={3.0} month="DEC" day="?" x={1450} y={280} /> },
  // 38 — "Your dad planned for this day before you were born."
  { set: "lecture", light: L.lecturePM, focus: [0.75, 1.2, -4.3], shadow: 2, cam: D([-0.9, 1.68, -3.6], [-0.7, 1.66, -3.7], [0.75, 1.62, -4.3], 30),
    actors: [MAX(MAX3, { keys: [[0, "holdLetter", { h: [0.1, 0, 0] }]], face: [[0, "awe"]], glow: () => 0.8 }, { attach: bookProp })] },
  // 39 — 9:40 PM kitchen, one lamp. "That night, you finally ask your mom."
  { set: "kitchen", light: L.kitchenNight, focus: [0.3, 0.6, -0.4], shadow: 5, cam: HH(S([2.6, 1.7, 2.3], [0.3, 0.95, -0.4], 40), 0.006),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.2, 0, 0] }]], face: [[0, "sad"]], seed: 5 }), MAX(MAXKIT, { keys: [[0, "sitDesk"]], face: [[0, "worried"]], glow: () => 0.5 })],
    update: (h) => nightKitchen(h), ov: (t) => <ChapterTag text="9:40 PM" sub="T-02:20:00" t={t} /> },
  // 40 — flashback: a lie from Tyler is funny
  { set: "cafe", light: L.cafe, focus: [0, 0.6, 0.5], shadow: 3, sat: 0.35, cam: S([1.6, 1.75, 2.0], [-0.45, 1.5, 0.45], 38),
    actors: [who("tyler", CAST.tyler, { x: -0.62, z: 0.55, yaw: PI / 2 + 0.3 }, { keys: [[0, "stand", FLEX]], face: [[0, "grin"]], seed: 11 }, { lie: [{ at: 163.2 }] })],
    ov: (t) => <Callout t={t} at={0.9} x={760} y={600} lx={420} ly={720} text="FUNNY" /> },
  // 41 — flashback: a lie from Hart is a mystery
  { set: "lecture", light: L.lecturePM, focus: [-0.6, 1.2, -4.3], shadow: 3, sat: 0.35, cam: S([1.35, 1.9, -2.75], [-0.6, 1.9, -4.3], 36),
    actors: [who("hart", CAST.hart, HART3, { keys: [[0, "stand", { h: [0, -0.3, 0] }]], face: [[0, "worried"]], seed: 8 }, { lie: [{ at: 165.6 }] })],
    ov: (t) => <Callout t={t} at={0.9} x={1100} y={600} lx={1450} ly={720} text="MYSTERY" /> },
  // 42 — a lie from your mom is something else
  { set: "kitchen", light: L.kitchenNight, focus: [-0.45, 1.2, -0.4], shadow: 2, cam: D([1.2, 1.42, 0.1], [1.05, 1.4, 0.05], [-0.45, 1.3, -0.42], 32),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.15, 0, 0] }]], face: [[0, "sad"]], seed: 5 })], update: (h) => nightKitchen(h) },
  // 43 — "Did Dad ever call?" "No. Never." → LIE
  { set: "kitchen", light: L.kitchenNight, focus: [0.3, 0.8, -0.4], shadow: 3, cam: S([0.3, 1.65, 1.75], [0.25, 1.3, -0.4], 38),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.1, 0, 0] }]], talk: [[2.1, 3.3]], face: [[0, "neutral"], [2.0, "worried"]], seed: 5 }, { lie: [{ at: 174.4 }] }),
      MAX(MAXKIT, { keys: [[0, "sitDesk"]], talk: [[0, 1.6]], face: [[0, "focus"], [3.4, "sad"]], glow: () => 0.6 })], update: (h) => nightKitchen(h) },
  // 44 — "Do you know where he went?" "I have no idea." → LIE
  { set: "kitchen", light: L.kitchenNight, focus: [-0.45, 1.2, -0.4], shadow: 2, cam: S([1.2, 1.52, 0.15], [-0.45, 1.42, -0.42], 34),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.05, -0.25, 0] }]], talk: [[2.0, 3.5]], face: [[0, "worried"]], seed: 5 }, { lie: [{ at: 179.3 }] })], update: (h) => nightKitchen(h) },
  // 45 — "Everything I do is to protect you." no tag
  { set: "kitchen", light: L.kitchenNight, focus: [-0.45, 1.2, -0.4], shadow: 2, cam: D([1.15, 1.38, 0.05], [1.0, 1.38, 0.0], [-0.45, 1.3, -0.42], 30),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.1, 0, 0] }]], talk: [[0.4, 2.4]], face: [[0, "sad"]], seed: 5 })], update: (h) => nightKitchen(h),
    ov: (t) => <Callout t={t} at={2.7} x={1000} y={330} lx={1350} ly={260} text="NO TAG" color={NOTAG} /> },
  // 46 — she looks up: "Are you keeping something from me?"
  { set: "kitchen", light: L.kitchenNight, focus: [-0.45, 1.2, -0.4], shadow: 2, cam: S([1.3, 1.4, -0.1], [-0.45, 1.32, -0.42], 30),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.25, 0, 0] }], [1.4, "sitDesk", { h: [-0.05, 0, 0] }]], talk: [[1.8, 3.4]], face: [[0, "sad"], [1.4, "focus"]], seed: 5 })], update: (h) => nightKitchen(h) },
  // 47 — "You say no."
  { set: "kitchen", light: L.kitchenNight, focus: [1.05, 1.2, -0.4], shadow: 2, cam: S([-0.6, 1.4, -0.05], [1.05, 1.32, -0.4], 30),
    actors: [MAX(MAXKIT, { keys: [[0, "sitDesk"]], talk: [[0.2, 0.6]], face: [[0, "worried"]], glow: () => 0.6 })], update: (h) => nightKitchen(h) },
  // 48 — the dark window: a red word over YOUR OWN head
  { set: "kitchen", light: L.kitchenNight, focus: [1.05, 1.2, -0.4], shadow: 2, sat: 0.6, cam: D([-0.95, 1.5, 0.35], [-0.8, 1.48, 0.28], [1.0, 1.42, -0.4], 36),
    actors: [MAX(MAXKIT, { keys: [[0, "sitDesk", { h: [0, -0.3, 0] }]], face: [[0, "worried"], [3.4, "shock"]], glow: () => 0.4 }, { lie: [{ at: 193.0, big: true }] })], update: (h) => nightKitchen(h),
    ov: () => <WindowReflection /> },
  // 49 — you stop lying; the notebook on the table
  { set: "kitchen", light: L.kitchenNight, focus: [0.3, 0.8, -0.4], shadow: 3, cam: S([0.3, 1.5, 1.4], [0.3, 1.0, -0.4], 38),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk"]], face: [[0, "worried"]], seed: 5 }), MAX(MAXKIT, { keys: [[0, "sitDesk"], [0.8, "reach"], [2.4, "sitDesk"]], talk: [[1.6, 6.2]], face: [[0, "sad"]], glow: () => 0.5 })],
    update: (h) => { nightKitchen(h); h.docStack.visible = true; h.docStack.position.set(0.5, 0.79, -0.4); }, ov: (t) => <CalendarCard t={t} at={4.5} month="DEC" day="24" x={1450} y={280} /> },
  // 50 — Mom goes pale
  { set: "kitchen", light: L.kitchenNight, focus: [-0.45, 1.2, -0.4], shadow: 2, sat: 0.7, cam: D([1.2, 1.4, 0.05], [1.05, 1.38, 0.0], [-0.45, 1.3, -0.42], 30),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.05, 0, 0] }], [2.4, "sitDesk", { h: [0.3, 0, 0] }]], face: [[0, "shock"], [2.0, "sad"]], seed: 5 })], update: (h) => nightKitchen(h) },
  // 51 — "Your dad didn't leave us, Max. I made him go." (no tag)
  { set: "kitchen", light: L.kitchenNight, focus: [-0.45, 1.2, -0.4], shadow: 2, cam: D([0.95, 1.36, -0.15], [0.8, 1.35, -0.2], [-0.45, 1.3, -0.42], 28),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.2, 0, 0] }], [1.2, "sitDesk", { h: [-0.05, 0, 0] }]], talk: [[0.4, 4.2]], face: [[0, "sad"], [3.2, "worried"]], seed: 5 })], update: (h) => nightKitchen(h) },
  // 52 — you wait for the red word. It never comes.
  { set: "kitchen", light: L.kitchenNight, focus: [0.3, 0.8, -0.4], shadow: 3, cam: D([0.3, 1.55, 1.7], [0.3, 1.5, 1.3], [0.3, 1.2, -0.4], 36),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.2, 0, 0] }]], face: [[0, "sad"]], seed: 5 }), MAX(MAXKIT, { keys: [[0, "sitDesk", { h: [-0.05, 0, 0] }]], face: [[0, "shock"]], glow: () => 0.6 })],
    update: (h) => nightKitchen(h), ov: (t) => <Ring t={t} at={0.6} x={400} y={170} w={260} h={170} /> },
  // 53 — 11:58 PM, the phone buzzes: "Your mom is lying to you. — D"
  { set: "bedroom", light: L.bedNight, focus: [-2.05, 0.6, -0.55], shadow: 2, cam: D([-1.98, 0.98, -0.42], [-2.0, 0.9, -0.48], [-2.05, 0.645, -0.55], 32),
    update: (h, t) => { redStone(h, 1); const on = t > 0.3, k = clamp01((t - 2.2) / 0.5); h.phoneTex.draw("p5" + (on ? 1 : 0) + "_" + Math.floor(k * 10), T.phoneTex("Your mom is lying to you. — D", on ? k : 0, "11:58", "Friday, December 5")); h.phoneGlow.material.opacity = on ? 0.6 : 0; const bz = t > 0.3 && t < 1.8 ? 0.004 * Math.sin(t * 90) : 0; h.phone.position.set(-2.05 + bz, 0.645, -0.55); },
    ov: (t) => <ChapterTag text="11:58 PM" sub="T-00:02:00" t={t} /> },
  // 54 — a text has no face: no red word, no way to know
  { set: "bedroom", light: L.bedNight, focus: [-1.6, 0.8, -0.9], shadow: 5, cam: HH(D([0.6, 1.4, 0.4], [0.35, 1.38, 0.2], [-1.65, 1.1, -0.9], 38), 0.008),
    actors: [MAX({ x: -1.7, z: -0.7, yaw: PI / 2 }, { keys: [[0, "sit", { h: [0.35, -0.3, 0] }]], face: [[0, "worried"], [2.6, "confused"]], glow: (t) => 0.7 * (1 - smoothstep((t - 3.6) / 1.0)) }, { attach: phoneProp })],
    update: (h, t) => { redStone(h, 1 - smoothstep((t - 3.6) / 1.0)); },
    ov: (t) => <Callout t={t} at={1.4} x={1000} y={560} lx={1350} ly={420} text="TEXT: NO FACE · NO TAG" color="#ff8a7a" /> },
  // 55 — end card
  { set: "studio", light: L.studio, focus: [0, 0.5, 0], shadow: 4, cam: S([0, 1.15, 4.8], [0, 1.0, 0], 32),
    actors: [MAX({ x: -1.35, z: 0, yaw: 0.35 }, { keys: [[0, "stand"], [0.8, "wave"], [3.2, "stand"]], face: [[0, "smile"]], glow: () => 0.5 })],
    ov: (t) => <EndCard t={t} /> },
];

void lerp; void RED;

/** thumbnail scene: Mom at the night table with a big LIE tag, Max shocked in the foreground */
export const THUMB: ShotDef = {
  set: "kitchen", light: { ...L.kitchenNight, exposure: 1.3, fill: { color: 0x8a9ad0, intensity: 0.8, dir: [3, 2, 4] } }, focus: [0, 0.8, 0], shadow: 4,
  cam: S([2.0, 1.5, 2.0], [-0.31, 1.42, -0.54], 30),
  actors: [who("mom", CAST.mom, { x: -0.45, z: -0.4, yaw: 0.8 }, { keys: [[0, "sitDesk", { h: [0.05, 0, 0] }]], face: [[0, "worried"]], seed: 5 }, { lie: [{ at: 0, big: true }] }),
    MAX({ x: 1.15, z: 0.31, yaw: -0.5 }, { keys: [[0, "shock"]], face: [[0, "shock"]], glow: () => 0.6 })],
  update: (h) => nightKitchen(h),
};
