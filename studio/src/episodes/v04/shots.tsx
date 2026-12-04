/**
 * Video 04 shot list: "What If You Had Infinite IQ… for Only 24 Hours?"
 * Cuts land on narration sentence starts (VO timings from public/episodes/video04/words.json),
 * one visual idea per shot, a new angle or scene every ~4–6 s.
 * Every shot function receives LOCAL shot time t (0 = cut).
 */
import React from "react";
import * as THREE from "three";
import { Cam, handheld, type CamPreset } from "../../lib/camera/rig";
import { LIGHTS, type LightPreset } from "../../lib/lighting/presets";
import { walkPath } from "../../lib/max/MaxActor";
import { smoothstep, clamp01, lerp } from "../../lib/util/random";
import type { SetName } from "./sets";
import { buildMaxV4, CAST, type Rig } from "./people";
import type { Perf } from "./anim";
import * as T from "./tex";
import { ChapterTag, Callout, NameCard, BigText, SpeechBubble, CalendarCard, Ring, MapLabel, EndCard, Scanlines } from "./overlays";

type V3 = [number, number, number];
type At = { x: number; z: number; yaw: number; y?: number };
export type ActorSpec = { id: string; build: () => Rig; at: At | ((t: number) => At); perf: Perf; attach?: (rig: Rig) => void };
export type ShotDef = {
  set: SetName; light: LightPreset; focus?: V3; shadow?: number; cam: CamPreset; actors?: ActorSpec[];
  update?: (h: Record<string, any>, t: number, dur: number) => void;
  ov?: (t: number, dur: number) => React.ReactNode; sat?: number;
};

// ------------------------------------------------------------------ light presets (episode)
const L: Record<string, LightPreset> = {
  bedNight: { sky: 0x070b16, hemi: { sky: 0x3a4a7a, ground: 0x0a0a12, intensity: 0.6 }, key: { color: 0x8fa8ff, intensity: 1.1, dir: [0.6, 1.4, -1.2], shadow: true }, fill: { color: 0x6a80c0, intensity: 0.75, dir: [3, 2, 4] }, rim: { color: 0x7fa6ff, intensity: 1.4, dir: [-2, 3, -5] }, exposure: 1.15 },
  bedFan: { sky: 0x070b16, hemi: { sky: 0x6a7ab0, ground: 0x1a1a24, intensity: 1.5 }, key: { color: 0x8fa8ff, intensity: 1.0, dir: [0.6, -1, 1.2], shadow: false }, fill: { color: 0x6a80c0, intensity: 0.9, dir: [3, 2, 4] }, rim: { color: 0xffb062, intensity: 1.2, dir: [2, -1, -2] }, exposure: 1.3 },
  bedEvening: { sky: 0x1a1220, hemi: { sky: 0x8a6a7a, ground: 0x1a1018, intensity: 0.5 }, key: { color: 0xff9a5a, intensity: 1.5, dir: [0.6, 1.0, -1.2], shadow: true }, fill: { color: 0x4a3a6a, intensity: 0.35, dir: [-4, 2, 3] }, rim: { color: 0xffa060, intensity: 1.2, dir: [-2, 3, -5] }, exposure: 1.1 },
  kitchenAM: { sky: 0xffe6c0, hemi: { sky: 0xfff0dc, ground: 0x8a7a6a, intensity: 0.95 }, key: { color: 0xffe0b0, intensity: 2.0, dir: [0.8, 2.2, -2.2], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.5, dir: [-4, 2, 3] }, rim: { color: 0xffd9a0, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.0 },
  kitchenPM: { sky: 0xf0c49a, hemi: { sky: 0xffe0c0, ground: 0x6a5a5a, intensity: 0.85 }, key: { color: 0xffb070, intensity: 2.2, dir: [1.5, 1.5, -2.0], shadow: true }, fill: { color: 0x9fb4ff, intensity: 0.45, dir: [-4, 2, 4] }, rim: { color: 0xffd2a0, intensity: 1.2, dir: [-3, 3, -6] }, exposure: 1.0 },
  lecture: { sky: 0xd8d2c4, hemi: { sky: 0xffffff, ground: 0x8a7a6a, intensity: 1.0 }, key: { color: 0xf4f8ff, intensity: 1.6, dir: [0.8, 4, 2], shadow: true }, fill: { color: 0xdfe8ff, intensity: 0.5, dir: [-4, 2, 3] }, rim: { color: 0xfff0d8, intensity: 0.7, dir: [-2, 3, -5] }, exposure: 1.0 },
  cafe: { sky: 0x3a2e28, hemi: { sky: 0xffe2c0, ground: 0x4a3a30, intensity: 0.7 }, key: { color: 0xdfeaff, intensity: 1.4, dir: [-4, 2.5, 0.8], shadow: true }, fill: { color: 0xffc890, intensity: 0.5, dir: [4, 2, 3] }, rim: { color: 0xffb870, intensity: 1.0, dir: [2, 3, -5] }, exposure: 1.0 },
  cafeGray: { sky: 0x2a2e36, hemi: { sky: 0x8a96a8, ground: 0x2a2e36, intensity: 0.4 }, key: { color: 0xffd8a8, intensity: 2.0, dir: [-1, 2, 1.5], shadow: true }, fill: { color: 0x6a7890, intensity: 0.2, dir: [4, 2, 3] }, rim: { color: 0xe8b04a, intensity: 1.6, dir: [2, 3, -5] }, exposure: 0.95 },
  park: { sky: 0xa8d8ff, hemi: { sky: 0xffffff, ground: 0x8ab06a, intensity: 1.0 }, key: { color: 0xfff0d8, intensity: 2.6, dir: [4, 6, 5], shadow: true }, fill: { color: 0xbfd8ff, intensity: 0.6, dir: [-5, 2, 3] }, rim: { color: 0xffe2b0, intensity: 1.3, dir: [-2, 4, -6] }, exposure: 1.0 },
  garage: { sky: 0x0a0a0e, hemi: { sky: 0x3a4060, ground: 0x0a0a0e, intensity: 0.18 }, key: { color: 0x8090c0, intensity: 0.15, dir: [2, 4, 3], shadow: false }, fill: { color: 0x2a3050, intensity: 0.15, dir: [-4, 2, 3] }, rim: { color: 0x6a86c8, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.15 },
  desert: { sky: 0x070c1c, fog: { color: 0x0a1226, density: 0.006 }, hemi: { sky: 0x4a5a9a, ground: 0x1a1410, intensity: 0.45 }, key: { color: 0x9fb6ff, intensity: 0.9, dir: [-3, 3, -4], shadow: false }, fill: { color: 0x2a3a6a, intensity: 0.3, dir: [4, 2, 3] }, rim: { color: 0x8fb0ff, intensity: 0.6, dir: [-2, 3, -6] }, exposure: 1.1 },
  studio: LIGHTS.studio,
};

// ------------------------------------------------------------------ helpers
const MAX = (at: ActorSpec["at"], perf: Perf, attach?: ActorSpec["attach"]): ActorSpec => ({ id: "max", build: buildMaxV4, at, perf, attach });
const who = (id: string, build: () => Rig, at: ActorSpec["at"], perf: Perf, attach?: ActorSpec["attach"]): ActorSpec => ({ id, build, at, perf, attach });
const S = (pos: V3, look: V3, fov = 36) => Cam.static(pos, look, fov);
const D = (from: V3, to: V3, look: V3, fov = 36, lookTo?: V3) => Cam.dolly(from, to, look, { fov, lookTo, ease: "smooth" });
const HH = (c: CamPreset, a = 0.012, seed = 3) => handheld(c, a, seed);
const ON = 1;  // lens glow on
const PI = Math.PI;
function walker(points: [number, number][], t0: number, finalYaw?: number, y = 0) { const p = walkPath(points, t0, 1.1, finalYaw); return { at: (t: number) => ({ ...p.mover(t), y }), arrive: p.arrive }; }
const phoneProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })); m.position.set(0, -0.12, 0.03); m.rotation.x = 0.2; rig.armR.wr.add(m); };
const MAXDESK: At = { x: 1.6, z: -1.55, yaw: PI };
const MAXBED: At = { x: -1.7, z: -1.05, yaw: PI / 2 };
const MAXKIT: At = { x: 1.05, z: -0.4, yaw: -PI / 2 };
const extrasRow = (n: number, seats: [number, number, number][]) => seats.slice(0, n).map(([x, z, y], i) => who("ex" + i, () => CAST.extra(i + 2), { x, z, y, yaw: PI }, { keys: [[0, "sitDesk"]], seed: i + 3, look: (t) => [0.15 * Math.sin(t * 0.7 + i), 0] }));
// story clock → shown remaining time lives in Episode.tsx (global)

export const CUTS = [0, 5.6, 10.66, 16.40, 19.32, 23.40, 28.00, 34.04, 39.02, 43.23, 48.29, 54.79, 61.05, 65.95, 70.83, 72.83, 78.95, 82.21, 86.73, 93.17, 97.25, 100.91, 106.67, 108.65, 114.31, 118.23, 124.87, 127.39, 131.99, 136.13, 138.69, 144.11, 149.65, 154.11, 157.65, 162.51, 166.03, 172.07, 176.93, 181.27, 187.21, 190.73, 196.49, 201.33, 205.46, 210.62, 215.34, 218.98, 222.84, 227.40, 231.12, 237.10, 240.92, 245.48, 251.98, 260.08];

export const SHOTS: ShotDef[] = [
  // 01 — HOOK: the LED clock flips to midnight, the stone wakes up
  { set: "bedroom", light: L.bedNight, focus: [-1.2, 0.6, -2.1], shadow: 3, cam: D([-0.85, 0.86, -1.45], [-1.0, 0.8, -1.7], [-1.22, 0.66, -2.2], 30),
    update: (h, t) => { const on = t > 0.9; (h.clockFace.material as THREE.MeshBasicMaterial).map = T.clockTex(on ? "12:00" : "11:59"); const k = smoothstep((t - 0.9) / 0.6); h.stoneLight.intensity = 0.6 + 2.5 * k * (0.85 + 0.15 * Math.sin(t * 6)); h.stoneGlow.material.opacity = 0.5 + 0.4 * k; h.stoneGlow.scale.setScalar(0.45 + 0.35 * k); } },
  // 02 — eyes snap open, equations in the lenses
  { set: "bedroom", light: L.bedNight, focus: [-2.3, 0.6, -1.2], shadow: 4, cam: D([-2.3, 2.15, -1.3], [-2.3, 1.85, -1.5], [-2.3, 0.75, -1.82], 32),
    actors: [MAX({ x: -2.3, z: -0.3, y: 0.7, yaw: 0 }, { keys: [[0, "lie"]], noBreath: false, face: [[0, "sleep"], [0.5, "shock"], [1.4, "awe"]], glow: (t) => smoothstep((t - 0.7) / 0.8) })] },
  // 03 — he sits on the edge of the bed. "You're Max. Nineteen."
  { set: "bedroom", light: L.bedNight, focus: [-1.5, 0.6, -1.0], shadow: 5, cam: HH(D([0.6, 1.4, 0.9], [0.25, 1.35, 0.5], [-1.6, 1.05, -1.1], 40)),
    actors: [MAX(MAXBED, { keys: [[0, "sit"], [1.6, "sit", { h: [0.35, 0, 0] }], [3.0, "sit", { h: [0, 0.35, 0] }]], face: [[0, "awe"], [3.2, "smile"]], glow: () => ON })],
    ov: (t) => <NameCard t={t} at={3.1} out={5.5} /> },
  // 04 — insert: yesterday's C
  { set: "bedroom", light: L.bedNight, focus: [1.2, 0.8, -2.2], shadow: 2, cam: D([1.22, 1.2, -1.86], [1.17, 1.06, -1.98], [1.12, 0.77, -2.24], 32),
    ov: (t) => <Callout t={t} at={0.6} x={1050} y={420} lx={1350} ly={330} text="YESTERDAY" /> },
  // 05 — the ceiling fan, every rotation counted
  { set: "bedroom", light: L.bedFan, focus: [-1.2, 1, -1], shadow: 5, cam: S([-1.2, 0.95, 0.2], [-0.05, 2.65, -0.8], 50),
    actors: [MAX(MAXBED, { keys: [[0, "sit", { h: [-0.5, 0.25, 0] }]], face: [[0, "awe"]], glow: () => ON })],
    update: (h, t) => { h.blades.rotation.y = t * 4 - 3.2 * smoothstep(t / 2.5) * t * 0.9; },
    ov: (t) => <Callout t={t} at={0.8} x={1100} y={380} lx={1350} ly={280} text={`ROTATIONS: ${Math.floor(1188 + t * 6.3).toLocaleString()}`} /> },
  // 06 — reading at the desk, one book every forty seconds
  { set: "bedroom", light: L.bedNight, focus: [1.6, 0.8, -1.8], shadow: 3, cam: HH(S([0.95, 1.5, -2.5], [1.6, 1.12, -1.6], 38)),
    actors: [MAX(MAXDESK, { keys: [[0, "read"]], face: [[0, "focus"]], glow: () => ON, look: (t) => [0.25 * Math.sin(t * 9), 0] })],
    update: (h, t) => { h.handBook.position.set(1.6, 1.0, -1.88); h.handBook.rotation.set(-0.5, 0, 0); h.books.forEach((b: THREE.Mesh, i: number) => (b.visible = i < 3 + Math.floor(t * 2.2))); },
    ov: (t) => <Callout t={t} at={1.6} x={1240} y={430} lx={1500} ly={300} text="0:40 / BOOK" /> },
  // 07 — 12:47 AM, the tower of books (and the microwave manual)
  { set: "bedroom", light: L.bedNight, focus: [2.2, 1, -2], shadow: 3, cam: Cam.crane([1.75, 0, -0.95], 0.95, 1.55, [2.45, 1.5, -2.0], { fov: 40 }),
    actors: [MAX(MAXDESK, { keys: [[0, "read"]], face: [[0, "focus"]], glow: () => ON })],
    update: (h, t) => { h.books.forEach((b: THREE.Mesh) => (b.visible = true)); h.handBook.position.set(1.6, 1.0, -1.88); h.handBook.rotation.set(-0.5, 0, 0); h.manual.visible = t > 3.0; h.manual.position.set(2.48, 0.795 + 26 * 0.044 + 0.01, -1.98); h.manual.rotation.y = 0.3; },
    ov: (t) => <><ChapterTag text="12:47 AM" sub="READ: EVERYTHING" t={t} /><Callout t={t} at={4.6} x={1250} y={300} lx={1500} ly={420} text="MICROWAVE MANUAL ×2" /></> },
  // 08 — insert: the invented shorthand
  { set: "bedroom", light: L.bedNight, focus: [1.6, 0.8, -2], shadow: 2, cam: D([1.62, 1.28, -1.8], [1.6, 1.16, -1.9], [1.6, 0.78, -2.1], 34),
    actors: [MAX(MAXDESK, { keys: [[0, "write"]], write: [[0, 9]], face: [[0, "focus"]], glow: () => ON })],
    update: (h, t) => { const p = clamp01(t / 5.5) * 0.55; h.nbTex.draw("sh" + Math.floor(p * 135), (g: CanvasRenderingContext2D, w: number, hh: number) => T.shorthandDraw(g, w, hh, p, 1)); },
    ov: (t) => <Callout t={t} at={1.5} x={900} y={420} lx={1300} ly={300} text="SHORTHAND v1 · INVENTED 12:51" /> },
  // 09 — "And only you can read it." smug lamp-lit close-up
  { set: "bedroom", light: L.bedNight, focus: [1.6, 1, -1.6], shadow: 2, cam: D([1.38, 1.36, -2.62], [1.45, 1.34, -2.5], [1.6, 1.3, -1.55], 32),
    actors: [MAX(MAXDESK, { keys: [[0, "sitDesk", { h: [0.3, 0, 0] }], [2.0, "sitDesk", { h: [-0.05, 0.1, 0] }]], face: [[0, "focus"], [2.0, "smug"]], glow: () => ON })] },
  // 10 — 7:00 AM, Mom home from a night shift
  { set: "kitchen", light: L.kitchenAM, focus: [-0.5, 0.6, -0.5], cam: HH(S([2.9, 1.6, 2.3], [-0.9, 1.0, -0.6], 42), 0.008),
    actors: (() => { const w = walker([[-3.1, -0.38], [-1.35, -0.5]], 0.7, PI / 2); return [
      MAX(MAXKIT, { keys: [[0, "sitDesk", { h: [0.1, 0, 0] }], [1.0, "sitDesk", { h: [0, -0.2, 0] }]], face: [[0, "neutral"], [2.0, "smile"]], glow: () => ON }),
      who("mom", CAST.mom, w.at, { keys: [[0, "stand"]], walk: [[0.7, w.arrive]], face: [[0, "smile"]], seed: 5 })]; })(),
    update: (h, t) => { const k = smoothstep(t / 0.8) * (1 - smoothstep((t - 2.6) / 0.8)); h.door.rotation.y = -1.4 * k; h.doorLight.material.opacity = 0.5 * k; },
    ov: (t) => <ChapterTag text="7:00 AM" sub="T-17:00:00" t={t} /> },
  // 11 — Max's view: he notices everything
  { set: "kitchen", light: L.kitchenAM, focus: [-1.3, 0.6, -0.5], cam: D([0.75, 1.3, -0.1], [0.6, 1.28, -0.05], [-1.4, 0.78, 0.45], 44),
    actors: [who("mom", CAST.mom, { x: -1.4, z: 0.45, yaw: PI / 2 + 0.25 }, { keys: [[0, "stand"], [3.5, "stand", { h: [0.1, 0.3, 0] }]], face: [[0, "smile"], [3.4, "worried"]], seed: 5 })],
    ov: (t) => <><Callout t={t} at={2.2} x={930} y={930} lx={560} ly={820} text="SHOES: WORN THROUGH" /><Callout t={t} at={4.2} x={870} y={290} lx={1250} ly={240} text="SHIFT: 16 HRS" /></> },
  // 12 — insert: the envelope under the fruit bowl
  { set: "kitchen", light: L.kitchenAM, focus: [0.2, 0.8, -0.5], shadow: 2, cam: D([0.6, 1.1, -0.05], [0.45, 0.98, -0.25], [0.25, 0.78, -0.53], 32),
    ov: (t) => <><Ring t={t} at={1.2} x={1000} y={640} w={560} h={300} /><BigText t={t} at={3.6} out={6.3} text="PROBLEM #1" size={90} color="#E8B04A" y={170} /></> },
  // 13 — 9:00 AM, the lecture hall
  { set: "lecture", light: L.lecture, focus: [0, 0.5, -3], shadow: 7, cam: HH(D([0.6, 3.3, 5.0], [0.3, 3.0, 4.2], [0, 1.6, -5], 44), 0.01),
    actors: [who("hart", CAST.hart, { x: -1.4, z: -4.7, y: 0.2, yaw: 0.3 }, { keys: [[0, "point", { sR: [-1.2, 0, 0.3] }], [2.5, "stand"]], talk: [[0, 4]], face: [[0, "neutral"]], seed: 8 }),
      MAX({ x: 2.2, z: 0.3 + 1.4 * 0, y: 0.32, yaw: PI }, { keys: [[0, "sitDesk"]], glow: () => ON }),
      ...extrasRow(7, [[-2.5, -1.65, 0.02], [-0.8, -1.65, 0.02], [1.4, -1.65, 0.02], [-1.6, -0.25, 0.32], [0.6, -0.25, 0.32], [-2.8, 1.15, 0.62], [1.2, 1.15, 0.62]])],
    ov: (t) => <ChapterTag text="9:00 AM" sub="CALC 101" t={t} /> },
  // 14 — insert: the problem nobody touches
  { set: "lecture", light: L.lecture, focus: [1.5, 1.5, -5], cam: D([1.85, 2.0, -3.2], [1.7, 2.05, -3.75], [1.5, 2.0, -5.9], 40),
    ov: (t) => <Callout t={t} at={3.1} x={1300} y={300} lx={1480} ly={190} text="STATUS: FURNITURE" /> },
  // 15 — nine seconds
  { set: "lecture", light: L.lecture, focus: [1.5, 1, -5], cam: HH(S([2.9, 1.75, -3.6], [1.3, 1.9, -5.8], 38), 0.015, 5),
    actors: [MAX({ x: 1.45, z: -5.35, y: 0.2, yaw: PI }, { keys: [[0, "boardWrite"]], write: [[0, 3]], glow: () => ON })],
    update: (h, t) => { const p = clamp01(t / 1.9); h.bt.draw("s" + Math.floor(p * 60), (g: CanvasRenderingContext2D, w: number, hh: number) => T.boardDraw(g, w, hh, p)); },
    ov: (t) => <BigText t={t} at={0} out={2.1} text={`00:0${Math.min(9, Math.floor(t * 4.8))}`} size={110} color="#E8B04A" y={150} mono /> },
  // 16 — Professor Hart drops his marker, sits on the floor, offers his job
  { set: "lecture", light: L.lecture, focus: [-0.5, 0.5, -4.6], cam: S([0.9, 1.25, -2.6], [-0.55, 0.85, -4.6], 38),
    actors: [who("hart", CAST.hart, { x: -0.6, z: -4.6, y: 0.2, yaw: PI / 2 - 0.3 }, { keys: [[0, "reachStand", { sR: [-0.9, 0, 0.1] }], [0.4, "shock"], [2.0, "sitFloor"]], face: [[0, "shock"], [2.2, "awe"], [4.1, "smile"]], talk: [[4.1, 5.9]], seed: 8 })],
    update: (h, t) => { h.bt.draw("s60", (g: CanvasRenderingContext2D, w: number, hh: number) => T.boardDraw(g, w, hh, 1)); const k = clamp01((t - 0.35) / 1.4); h.marker.position.set(-0.3 + 0.1 * k, 1.12 - 0.88 * k * k, -4.35 + 0.15 * k); h.marker.rotation.set(k * 5, 0, k * 3); },
    ov: (t) => <Callout t={t} at={4.3} x={830} y={480} lx={1250} ly={330} text="JOB OFFER: DECLINED" /> },
  // 17 — "You have a lot to do today."
  { set: "lecture", light: L.lecture, focus: [1.5, 1, -5], cam: D([1.15, 1.55, -2.4], [1.25, 1.55, -2.8], [1.45, 1.45, -5.0], 38),
    actors: [MAX({ x: 1.45, z: -5.0, y: 0.2, yaw: 0 }, { keys: [[0, "stand"], [0.6, "shrug"], [2.2, "stand"]], face: [[0, "smile"], [1.2, "grin"]], glow: () => ON })] },
  // 18 — 12:00 PM, the cafe
  { set: "cafe", light: L.cafe, focus: [0.3, 0.6, -0.5], shadow: 6, cam: HH(D([3.3, 1.9, 3.2], [3.0, 1.8, 2.7], [0, 0.95, -0.2], 40), 0.008),
    actors: [MAX({ x: 0.62, z: 0.5, yaw: -PI / 2 }, { keys: [[0, "sitDesk", { h: [0.05, 0, 0] }]], face: [[0, "neutral"], [3.0, "sad"]], glow: () => ON }),
      who("tyler", CAST.tyler, { x: -0.62, z: 0.5, yaw: PI / 2 }, { keys: [[0, "sitDesk", { h: [0, 0, 0] }]], talk: [[0.5, 4.5]], face: [[0, "grin"]], seed: 11 }),
      ...[0, 1, 2].map((i) => who("q" + i, () => CAST.extra(i), { x: 1.2 + i * 0.05, z: -2.2 + i * 0.75, yaw: PI }, { keys: [[0, "stand", { h: [0, 0.2 * (i - 1), 0] }]], seed: 20 + i }))],
    ov: (t) => <ChapterTag text="12:00 PM" sub="T-12:00:00" t={t} /> },
  // 19 — Tyler's joke; Max already knows the punchline
  { set: "cafe", light: L.cafe, focus: [0, 0.6, 0.5], shadow: 3, cam: S([1.55, 1.55, 1.75], [-0.5, 1.15, 0.45], 36),
    actors: [MAX({ x: 0.62, z: 0.5, yaw: -PI / 2 }, { keys: [[0, "sitDesk"]], talk: [[2.6, 4.2]], face: [[0, "smug"]], glow: () => ON }),
      who("tyler", CAST.tyler, { x: -0.62, z: 0.5, yaw: PI / 2 }, { keys: [[0, "sitDesk"], [1.0, "shrug", { ...{ hL: [-1.5, 0, -0.05], hR: [-1.5, 0, 0.05], kL: [1.45, 0, 0], kR: [1.45, 0, 0], y: -0.21 } }], [2.5, "sitDesk"]], talk: [[0, 4.0]], face: [[0, "grin"], [4.3, "confused"]], seed: 11 })],
    ov: (t) => <><SpeechBubble t={t} at={0.3} out={2.6} x={760} y={330} text="So a guy walks into a bakery…" /><SpeechBubble t={t} at={1.3} out={4.4} x={1300} y={250} text="…and it was the muffin all along." ghost /><Callout t={t} at={4.6} x={1180} y={470} lx={1450} ly={600} text="PUNCHLINE: KNOWN" /></> },
  // 20 — everyone's order, before they reach the counter
  { set: "cafe", light: L.cafe, focus: [1.2, 0.8, -1.5], shadow: 4, cam: D([3.6, 1.75, 1.3], [3.4, 1.7, 0.9], [1.15, 1.85, -1.5], 42),
    actors: [0, 1, 2].map((i) => who("q" + i, () => CAST.extra(i), { x: 1.2 + i * 0.05, z: -2.2 + i * 0.75, yaw: PI }, { keys: [[0, "stand", { h: [0, 0.2 * (i - 1), 0] }]], seed: 20 + i })),
    update: (h, t) => { h.bubbles.forEach((s: THREE.Sprite, i: number) => { const k = smoothstep((t - 0.5 - i * 0.7) / 0.25); s.visible = k > 0; s.scale.set(1.0 * k, 0.39 * k, 1); }); } },
  // 21 — nothing surprises you anymore (the world goes grey)
  { set: "cafe", light: L.cafeGray, focus: [0.6, 0.8, 0.5], shadow: 3, sat: 0.2, cam: D([-0.75, 1.32, 0.68], [-0.45, 1.3, 0.62], [0.62, 1.25, 0.5], 32),
    actors: [MAX({ x: 0.62, z: 0.5, yaw: -PI / 2 }, { keys: [[0, "sitDesk", { h: [0.12, 0, 0] }]], face: [[0, "sad"]], glow: () => 0.6 })] },
  // 22 — 1:15 PM, the park and Reggie
  { set: "park", light: L.park, focus: [0.5, 0.5, 0.5], shadow: 6, cam: HH(S([2.2, 1.6, 4.0], [0.2, 0.85, 0], 40), 0.008),
    actors: (() => { const w = walker([[3.8, 2.6], [1.05, 0.05], [0.66, 0]], 0.1, -PI / 2); return [
      who("reggie", CAST.reggie, { x: -0.64, z: 0, yaw: PI / 2 }, { keys: [[0, "sitDesk", { h: [0.1, 0.2, 0] }], [3.0, "armsCross", { hL: [-1.5, 0, -0.05], hR: [-1.5, 0, 0.05], kL: [1.45, 0, 0], kR: [1.45, 0, 0], y: -0.21 }]], face: [[0, "smug"]], talk: [[2.4, 3.4]], seed: 14 }),
      MAX((t) => ({ ...w.at(t), y: t > w.arrive ? lerp(0, 0, 1) : 0 }), { keys: [[0, "stand"], [w.arrive + 0.1, "sitDesk"]], walk: [[0.1, w.arrive]], face: [[0, "smile"]], glow: () => ON })]; })(),
    update: (h) => { h.ct.draw("m0", (g: CanvasRenderingContext2D, w: number, hh: number) => T.chessDraw(g, w, hh, 0)); },
    ov: (t) => <><ChapterTag text="1:15 PM" sub="T-10:45:00" t={t} /><Callout t={t} at={2.0} x={760} y={720} lx={420} ly={560} text="UNBEATEN: 20 YRS" /></> },
  // 23 — checkmate in eleven
  { set: "park", light: L.park, focus: [0, 0.7, 0], shadow: 2, cam: D([0.02, 1.62, 0.12], [0.02, 1.45, 0.1], [0, 0.76, 0], 30),
    update: (h, t) => { const m = Math.min(11, 1 + Math.floor(t * 6)); h.ct.draw("m" + m, (g: CanvasRenderingContext2D, w: number, hh: number) => T.chessDraw(g, w, hh, m)); },
    ov: (t) => <><BigText t={t} at={0} out={2.0} text={`MOVE ${Math.min(11, 1 + Math.floor(t * 6))}`} size={70} color="#F6F1E7" y={150} mono /><BigText t={t} at={1.7} out={2.0} text="CHECKMATE" size={120} color="#E8B04A" y={430} /></> },
  // 24 — the $20 goes back; Reggie is scared
  { set: "park", light: L.park, focus: [0, 0.7, 0], shadow: 3, cam: S([0.15, 1.25, 1.9], [0, 0.98, 0], 36),
    actors: [who("reggie", CAST.reggie, { x: -0.64, z: 0, yaw: PI / 2 }, { keys: [[0, "shockSit"]], face: [[0, "shock"]], seed: 14 }),
      MAX({ x: 0.66, z: 0, yaw: -PI / 2 }, { keys: [[0, "sitDesk"], [0.3, "reach"], [1.6, "sitDesk"]], face: [[0, "smile"]], glow: () => ON })],
    update: (h, t) => { const k = smoothstep((t - 0.3) / 1.0); h.bill.position.set(0.32 - 0.55 * k, 0.765, 0.18); h.bill.rotation.set(-PI / 2, 0, 0.3); (h.bill.material as THREE.MeshStandardMaterial).map = T.canvasTex("bill20", 256, 120, (g, w, hh) => { g.fillStyle = "#b9cfa0"; g.fillRect(0, 0, w, hh); g.strokeStyle = "#4a6a3a"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, hh - 12); g.fillStyle = "#3a5a2a"; g.font = "900 54px Nunito"; g.fillText("20", 18, 80); g.fillText("20", w - 80, 80); }); },
    ov: (t) => <Callout t={t} at={2.0} x={760} y={470} lx={420} ly={330} text="FEAR LEVEL: HIGH" /> },
  // 25 — 2:00 PM, he opens the envelope
  { set: "kitchen", light: L.kitchenPM, focus: [0.8, 0.8, -0.4], shadow: 3, cam: D([-0.3, 1.3, 0.55], [-0.1, 1.28, 0.35], [1.0, 1.05, -0.4], 36),
    actors: [MAX(MAXKIT, { keys: [[0, "holdLetterSit"]], face: [[0, "worried"]], glow: () => ON })],
    update: (h) => { h.envelope.position.set(0.68, 1.02, -0.4); h.envelope.rotation.set(0, -PI / 2 + 0.25, 0); },
    ov: (t) => <><ChapterTag text="2:00 PM" sub="T-10:00:00" t={t} /><Callout t={t} at={2.6} x={880} y={500} lx={520} ly={380} text="SUBJECT: THE HOUSE" color="#ff6a5a" /></> },
  // 26 — forty-six pages in four minutes
  { set: "kitchen", light: L.kitchenPM, focus: [0.6, 0.8, -0.4], shadow: 3, cam: HH(S([0.9, 1.85, 0.45], [0.6, 0.85, -0.45], 38), 0.01),
    actors: [MAX(MAXKIT, { keys: [[0, "reach", { sL: [-0.75, 0, 0.05], eL: [-0.85, 0, 0] }]], write: [[0, 7]], face: [[0, "focus"]], glow: () => ON })],
    update: (h, t) => { h.docStack.visible = true; h.page.visible = true; const pg = Math.min(30, 1 + Math.floor(t * 4.6)); (h.page.material as THREE.MeshStandardMaterial).map = T.loanPageTex(pg, false); h.envelope.visible = false; },
    ov: (t) => <Callout t={t} at={1.0} x={1000} y={620} lx={1380} ly={420} text={`PAGE ${Math.min(30, 1 + Math.floor(t * 4.6))} / 46`} /> },
  // 27 — page thirty-one
  { set: "kitchen", light: L.kitchenPM, focus: [0.55, 0.8, -0.45], shadow: 1.5, cam: D([0.56, 1.22, -0.38], [0.56, 1.12, -0.4], [0.55, 0.837, -0.45], 34),
    update: (h) => { h.docStack.visible = true; h.page.visible = true; (h.page.material as THREE.MeshStandardMaterial).map = T.loanPageTex(31, true); h.envelope.visible = false; },
    ov: (t) => <Callout t={t} at={0.8} x={1150} y={230} lx={1450} ly={190} text="PAGE 31" /> },
  // 28 — the same fee, twice
  { set: "kitchen", light: L.kitchenPM, focus: [0.55, 0.8, -0.45], shadow: 1.5, cam: D([0.56, 1.06, -0.42], [0.56, 1.02, -0.43], [0.55, 0.837, -0.45], 30),
    update: (h) => { h.docStack.visible = true; h.page.visible = true; (h.page.material as THREE.MeshStandardMaterial).map = T.loanPageTex(31, true); h.envelope.visible = false; },
    ov: (t) => <><Ring t={t} at={0.2} x={900} y={500} w={1700} h={300} /><Callout t={t} at={1.5} x={1300} y={620} lx={1150} ly={860} text="DUPLICATE × 24 MONTHS" color="#ff6a5a" /></> },
  // 29 — the phone call
  { set: "kitchen", light: L.kitchenPM, focus: [1, 0.8, -0.4], shadow: 3, cam: S([-0.2, 1.32, -0.05], [1.05, 1.22, -0.42], 34),
    actors: [MAX(MAXKIT, { keys: [[0, "phone"]], talk: [[0.4, 4]], face: [[0, "smug"]], glow: () => ON }, phoneProp)],
    update: (h) => { h.docStack.visible = true; h.envelope.visible = false; },
    ov: (t) => <Callout t={t} at={1.4} x={830} y={440} lx={520} ly={320} text="VOCABULARY: ∞" /> },
  // 30 — 4:00 PM, ACCOUNT CORRECTED
  { set: "kitchen", light: L.kitchenPM, focus: [0.4, 0.8, -0.3], shadow: 1.5, cam: D([0.45, 1.15, -0.12], [0.42, 1.05, -0.2], [0.4, 0.78, -0.3], 32),
    update: (h) => { h.letter.visible = true; h.envelope.visible = false; },
    ov: (t) => <ChapterTag text="4:00 PM" sub="FIXED" t={t} /> },
  // 31 — Mom reads it three times, then the hug (glasses fall off)
  { set: "kitchen", light: L.kitchenPM, focus: [0.4, 0.8, 0.5], shadow: 3, cam: S([-1.0, 1.5, 2.1], [0.45, 1.25, 0.55], 34),
    actors: [
      who("mom", CAST.mom, (t) => ({ x: lerp(-0.1, 0.28, smoothstep((t - 2.4) / 0.5)), z: 0.55, yaw: PI / 2 }), { keys: [[0, "holdLetter"], [1.9, "handsMouth"], [2.5, "hug"]], face: [[0, "worried"], [1.9, "shock"], [2.5, "smile"]], seed: 5, look: (t) => [0, t < 1.9 ? 0.08 * Math.sin(t * 5) : 0] }),
      MAX({ x: 0.82, z: 0.55, yaw: -PI / 2 }, { keys: [[0, "stand"], [2.6, "hug"]], face: [[0, "smile"], [2.6, "grin"]], glow: () => ON,
        glasses: (t) => { const k = clamp01((t - 3.1) / 0.7); return k <= 0 ? null : { x: 0.05 * k, y: -1.38 * k * k, z: 0.25 * k, rx: k * 2.5, rz: k * 1.2 }; } })] },
  // 32 — 6:30 PM: the stone is getting hot
  { set: "bedroom", light: L.bedEvening, focus: [1.7, 0.8, -1.9], shadow: 3, cam: S([2.7, 1.3, -1.0], [1.85, 0.95, -1.95], 38),
    actors: [MAX(MAXDESK, { keys: [[0, "sitDesk"], [1.0, "reach", { sR: [-1.0, 0, 0.25] }], [2.3, "headacheSit"]], shake: [[2.3, 6]], face: [[0, "neutral"], [2.2, "shock"], [2.9, "worried"]], glow: (t) => 0.7 + 0.3 * Math.sin(t * 13) })],
    update: (h, t) => { h.winMat.color.setHex(0xff9a5a); h.stone.position.set(1.95, 0.795, -2.0); h.spiral.position.set(1.95, 0.84, -2.0); h.stone.material.color.setHex(0xff6a2a); h.stoneLight.intensity = 3 + Math.sin(t * 9); h.stoneGlow.scale.setScalar(0.8); h.stoneGlow.material.opacity = 0.8; h.lamp.intensity = 1.5; },
    ov: (t) => <><ChapterTag text="6:30 PM" sub="T-05:30:00" t={t} /><Callout t={t} at={1.6} x={1190} y={600} lx={1450} ly={470} text="STONE: 61°C" color="#ff6a5a" /></> },
  // 33 — the realization: at midnight it's all gone
  { set: "bedroom", light: L.bedEvening, focus: [1.6, 1, -1.6], shadow: 2, cam: HH(D([1.42, 1.36, -2.6], [1.47, 1.34, -2.45], [1.6, 1.3, -1.55], 32), 0.01),
    actors: [MAX(MAXDESK, { keys: [[0, "headacheSit"], [1.8, "sitDesk", { h: [0.15, 0, 0] }]], shake: [[0, 2]], face: [[0, "worried"], [2.0, "sad"]], glow: (t) => 0.6 + 0.4 * Math.sin(t * 17) })],
    update: (h) => { h.winMat.color.setHex(0xff9a5a); h.lamp.intensity = 1.5; } },
  // 34 — back to the C (callback)
  { set: "bedroom", light: L.bedEvening, focus: [1.2, 0.8, -2.2], shadow: 2, sat: 0.4, cam: D([1.17, 1.06, -1.98], [1.15, 0.98, -2.05], [1.12, 0.77, -2.24], 30),
    update: (h) => { h.winMat.color.setHex(0xff9a5a); } },
  // 35 — write it all down
  { set: "bedroom", light: L.bedEvening, focus: [1.6, 0.8, -1.9], shadow: 3, cam: HH(S([2.7, 1.75, -1.25], [1.6, 0.95, -2.0], 38), 0.02, 7),
    actors: [MAX(MAXDESK, { keys: [[0, "write"]], write: [[0, 6]], face: [[0, "focus"]], glow: () => ON })],
    update: (h, t) => { h.winMat.color.setHex(0xff9a5a); const p = 0.55 + clamp01(t / 4.8) * 0.45; h.nbTex.draw("sh" + Math.floor(p * 135), (g: CanvasRenderingContext2D, w: number, hh: number) => T.shorthandDraw(g, w, hh, p, 1)); },
    ov: (t) => <Callout t={t} at={1.2} x={1050} y={640} lx={1400} ly={520} text="NOTES: 212 PAGES" /> },
  // 36 — 8:10 PM, the garage
  { set: "garage", light: L.garage, focus: [0, 0.5, -0.5], shadow: 6, cam: S([-2.4, 1.7, 2.5], [0.1, 0.65, -0.6], 40),
    actors: (() => { const w = walker([[2.6, 2.4], [0.2, 0.25]], 0.2, PI); return [MAX(w.at, { keys: [[0, "stand"], [w.arrive + 0.2, "lookDown"]], walk: [[0.2, w.arrive]], face: [[0, "focus"]], glow: () => ON })]; })(),
    update: (h, t) => { h.bulbG.rotation.z = 0.08 * Math.sin(t * 1.7); },
    ov: (t) => <ChapterTag text="8:10 PM" sub="THE GARAGE" t={t} /> },
  // 37 — the box marked DANNY
  { set: "garage", light: L.garage, focus: [0.2, 0.4, -0.6], shadow: 2, cam: D([0.4, 1.15, 0.15], [0.32, 1.0, -0.05], [0.2, 0.34, -0.6], 34),
    update: (h, t) => { const k = smoothstep((t - 0.4) / 1.0); h.flapL.rotation.z = 2.3 * k; h.flapR.rotation.z = -2.3 * k; h.bulbG.rotation.z = 0.06 * Math.sin(t * 1.7); },
    ov: (t) => <><Callout t={t} at={2.0} x={960} y={600} lx={1350} ly={500} text="200 PAGES · SPIRALS" /></> },
  // 38 — everyone said it was doodles
  { set: "garage", light: L.garage, focus: [-1.5, 0.8, -0.8], shadow: 3, cam: S([-0.45, 1.6, -1.55], [-1.5, 1.15, -0.6], 40),
    actors: [MAX({ x: -1.55, z: -0.45, yaw: PI }, { keys: [[0, "holdLetter", { h: [0.5, 0, 0] }]], face: [[0, "focus"]], glow: () => ON })],
    update: (h, t) => { h.bulbG.rotation.z = 0.06 * Math.sin(t * 1.7); },
    ov: (t) => <><Callout t={t} at={0.3} x={820} y={760} lx={420} ly={330} text="DOCTORS ✗" color="#ff6a5a" /><Callout t={t} at={1.0} x={850} y={780} lx={420} ly={430} text="TEACHERS ✗" color="#ff6a5a" /><Callout t={t} at={1.7} x={880} y={800} lx={420} ly={530} text="UNCLE ✗" color="#ff6a5a" /></> },
  // 39 — three seconds
  { set: "garage", light: L.garage, focus: [-1.5, 1, -0.5], shadow: 2, cam: D([-1.35, 1.55, -1.5], [-1.4, 1.52, -1.38], [-1.55, 1.42, -0.45], 32),
    actors: [MAX({ x: -1.55, z: -0.45, yaw: PI }, { keys: [[0, "holdLetter", { h: [0.45, 0, 0] }]], face: [[0, "focus"], [2.5, "awe"]], glow: (t) => 1, look: (t) => [0.15 * Math.sin(t * 11) * (t < 3 ? 1 : 0), 0] })],
    ov: (t, d) => <Scanlines k={smoothstep(t / 0.3) * (1 - smoothstep((t - d + 0.3) / 0.3))} t={t} /> },
  // 40 — the turns are numbers, the numbers are letters
  { set: "garage", light: L.garage, focus: [-1.55, 0.9, -1.0], shadow: 1.5, cam: D([-1.55, 1.38, -0.82], [-1.55, 1.25, -0.88], [-1.55, 0.94, -1.0], 34),
    update: (h, t) => { const d = clamp01((t - 0.3) / 4.5); h.pageTex.draw("d" + Math.floor(d * 40), (g: CanvasRenderingContext2D, w: number, hh: number) => T.spiralPageDraw(g, w, hh, 3, d, "", 0)); } },
  // 41 — "It's a message. And it's addressed to you."
  { set: "garage", light: L.garage, focus: [-1.5, 1, -0.5], shadow: 2, cam: D([-0.85, 1.5, -1.35], [-0.95, 1.48, -1.22], [-1.55, 1.42, -0.45], 32),
    actors: [MAX({ x: -1.55, z: -0.45, yaw: PI }, { keys: [[0, "holdLetter", { h: [0.2, 0, 0] }], [1.3, "stand", { h: [-0.05, 0, 0] }]], face: [[0, "awe"], [1.4, "shock"]], glow: () => ON })] },
  // 42 — Dad's message, decoded line by line (Dad's voice)
  { set: "garage", light: L.garage, focus: [-1.55, 0.9, -1.0], shadow: 1.5, cam: D([-1.55, 1.42, -0.92], [-1.55, 1.36, -0.94], [-1.55, 0.946, -1.08], 34),
    update: (h, t) => { const k = clamp01((t + 0.2) / 5.4); h.pageTex.draw("m" + Math.floor(k * 30), (g: CanvasRenderingContext2D, w: number, hh: number) => T.spiralPageDraw(g, w, hh, 3, 1, "MAX. IF YOU CAN READ THIS, THE STONE GAVE YOU THE SAME DAY IT GAVE ME. I'M NOT GONE. I'M WAITING.", k)); } },
  // 43 — he listens; the bulb sways
  { set: "garage", light: L.garage, focus: [-1.5, 1, -0.5], shadow: 4, cam: D([-0.3, 1.7, -1.6], [-0.65, 1.6, -1.35], [-1.55, 1.4, -0.45], 36),
    actors: [MAX({ x: -1.55, z: -0.45, yaw: PI + 0.5 }, { keys: [[0, "stand", { h: [0.1, 0, 0] }]], face: [[0, "sad"], [2.5, "awe"]], glow: () => ON })],
    update: (h, t) => { h.bulbG.rotation.z = 0.12 * Math.sin(t * 1.7); h.bulbG.rotation.x = 0.06 * Math.sin(t * 1.3); } },
  // 44 — the last page: coordinates, a date, COME ALONE.
  { set: "garage", light: L.garage, focus: [-1.55, 0.9, -1.0], shadow: 1.5, cam: D([-1.55, 1.3, -0.86], [-1.55, 1.18, -0.92], [-1.55, 0.94, -1.0], 34),
    update: (h) => { h.page.visible = false; h.coords.visible = true; },
    ov: (t) => <Ring t={t} at={2.2} x={960} y={720} w={520} h={130} /> },
  // 45 — a place in the desert, December 24th
  { set: "desert", light: L.desert, shadow: 10, cam: D([0, 2.2, 12], [0, 9, 16], [0, 2, -40], 46, [0, 4, -40]),
    update: (h, t) => { h.pg.material.opacity = 0.75 + 0.25 * Math.sin(t * 5); },
    ov: (t) => <><MapLabel t={t} at={0.8} text="N 35°01′ W 115°44′" x={960} y={330} /><Callout t={t} at={1.8} x={960} y={560} lx={600} ly={760} text="~ HUNDREDS OF MILES FROM HOME" color="#ff6a5a" /><CalendarCard t={t} at={3.7} month="DEC" day="24" /></> },
  // 46 — 11:55 PM: five minutes left
  { set: "bedroom", light: L.bedNight, focus: [1.6, 0.8, -1.9], shadow: 3, cam: HH(S([2.35, 1.4, -0.9], [1.6, 1.0, -1.95], 36), 0.025, 9),
    actors: [MAX(MAXDESK, { keys: [[0, "write"]], write: [[0, 6]], face: [[0, "focus"]], glow: (t) => 0.8 + 0.2 * Math.sin(t * 19) })],
    update: (h) => { h.nbTex.draw("sh135", (g: CanvasRenderingContext2D, w: number, hh: number) => T.shorthandDraw(g, w, hh, 1, 1)); h.stone.position.set(1.95, 0.795, -2.0); h.spiral.position.set(1.95, 0.84, -2.0); h.stone.material.color.setHex(0xff6a2a); h.stoneLight.intensity = 3; },
    ov: (t) => <ChapterTag text="11:55 PM" sub="T-00:05:00" t={t} /> },
  // 47 — ten, three, two, one
  { set: "bedroom", light: L.bedNight, focus: [1.6, 1, -1.6], shadow: 2, cam: HH(D([1.45, 1.36, -2.62], [1.5, 1.34, -2.42], [1.6, 1.3, -1.55], 30), 0.012),
    actors: [MAX(MAXDESK, { keys: [[0, "write", { h: [0.2, 0, 0] }], [1.0, "sitDesk", { h: [-0.05, 0, 0] }]], write: [[0, 1.0]], face: [[0, "focus"], [1.0, "worried"], [3.3, "shock"]], glow: (t) => (t < 3.26 ? 1 : 0) })],
    ov: (t) => <><BigText t={t} at={0} out={1.1} text="10" size={260} color="#ff5a4a" y={300} mono /><BigText t={t} at={1.1} out={1.78} text="3" size={300} color="#ff5a4a" y={280} mono /><BigText t={t} at={1.78} out={2.46} text="2" size={300} color="#ff5a4a" y={280} mono /><BigText t={t} at={2.46} out={3.2} text="1" size={300} color="#ff5a4a" y={280} mono /></> },
  // 48 — midnight: it's gone; the fan is just a fan
  { set: "bedroom", light: L.bedNight, focus: [0.8, 1, -1.5], shadow: 5, cam: S([0.2, 1.15, -0.2], [1.3, 1.6, -1.7], 48),
    actors: [MAX(MAXDESK, { keys: [[0, "sitDesk", { h: [-0.25, -0.3, 0] }]], face: [[0, "confused"]] })],
    update: (h, t) => { h.blades.rotation.y = t * 4; h.nbTex.draw("sh135", (g: CanvasRenderingContext2D, w: number, hh: number) => T.shorthandDraw(g, w, hh, 1, 1)); h.stone.position.set(1.95, 0.795, -2.0); h.spiral.position.set(1.95, 0.84, -2.0); h.stoneLight.intensity = 0.2; h.stoneGlow.material.opacity = 0.1; } },
  // 49 — pages and pages... unreadable
  { set: "bedroom", light: L.bedNight, focus: [1.6, 0.8, -2], shadow: 2, cam: D([1.62, 1.26, -1.82], [1.6, 1.14, -1.92], [1.6, 0.78, -2.1], 34),
    actors: [MAX(MAXDESK, { keys: [[0, "sitDesk", { h: [0.45, 0, 0] }]], face: [[0, "confused"]] })],
    update: (h, t) => { const s = 1 + Math.floor(t * 2.5); h.nbTex.draw("pg" + s, (g: CanvasRenderingContext2D, w: number, hh: number) => T.shorthandDraw(g, w, hh, 1, s)); },
    ov: (t) => <><Callout t={t} at={2.9} x={850} y={500} lx={450} ly={380} text="???" color="#ff6a5a" /><Callout t={t} at={3.4} x={1080} y={640} lx={1450} ly={720} text="UNREADABLE" color="#ff6a5a" /></> },
  // 50 — "And you can't read a single word."
  { set: "bedroom", light: L.bedNight, focus: [1.6, 1, -1.6], shadow: 2, cam: D([1.75, 1.38, -2.62], [1.7, 1.35, -2.45], [1.6, 1.28, -1.55], 32),
    actors: [MAX(MAXDESK, { keys: [[0, "sitDesk", { h: [0.3, 0, 0] }]], face: [[0, "confused"], [1.8, "sad"]], look: (t) => [0.12 * Math.sin(t * 2), 0] })] },
  // 51 — except one line, in plain English
  { set: "bedroom", light: L.bedNight, focus: [1.6, 0.8, -2], shadow: 2, cam: D([1.6, 1.24, -1.86], [1.6, 1.02, -1.98], [1.6, 0.78, -2.1], 34),
    update: (h, t) => { const s = 20 + Math.min(5, Math.floor(t * 3)), e = smoothstep((t - 1.8) / 1.2); h.nbTex.draw("en" + s + "_" + Math.floor(e * 20), (g: CanvasRenderingContext2D, w: number, hh: number) => T.shorthandDraw(g, w, hh, 1, s, "DON'T GO ALONE.", t > 1.7 ? e : 0)); } },
  // 52 — DON'T GO ALONE. / but Dad said: COME ALONE.
  { set: "bedroom", light: L.bedNight, focus: [1.6, 0.8, -2], shadow: 2, cam: D([1.6, 0.98, -2.0], [1.6, 0.93, -2.03], [1.6, 0.778, -2.08], 30),
    update: (h) => { h.nbTex.draw("en25_20", (g: CanvasRenderingContext2D, w: number, hh: number) => T.shorthandDraw(g, w, hh, 1, 25, "DON'T GO ALONE.", 1)); },
    ov: (t) => <><Ring t={t} at={0.15} x={960} y={540} w={1300} h={200} /><BigText t={t} at={1.5} out={3.9} text="“COME ALONE.” — D" size={64} color="#ff7a6a" y={790} /></> },
  // 53 — the phone buzzes
  { set: "bedroom", light: L.bedNight, focus: [-2.05, 0.6, -0.55], shadow: 2, cam: D([-1.98, 0.98, -0.42], [-2.0, 0.9, -0.48], [-2.05, 0.645, -0.55], 32),
    update: (h, t) => { const on = t > 0.15, k = clamp01((t - 0.95) / 0.4); h.phoneTex.draw("ph" + (on ? 1 : 0) + "_" + Math.floor(k * 10), T.phoneTex("You read it. See you on the 24th. — D", on ? k : 0)); h.phoneGlow.material.opacity = on ? 0.6 : 0; const bz = t > 0.15 && t < 1.2 ? 0.004 * Math.sin(t * 90) : 0; h.phone.position.set(-2.05 + bz, 0.645, -0.55); } },
  // 54 — who to trust? (CTA)
  { set: "bedroom", light: L.bedNight, focus: [-1.6, 0.8, -0.9], shadow: 5, cam: HH(D([1.5, 1.45, 0.9], [1.1, 1.4, 0.6], [-1.6, 1.0, -0.9], 40), 0.008),
    actors: [MAX({ x: -1.7, z: -0.7, yaw: PI / 2 }, { keys: [[0, "sit", { h: [0.3, -0.6, 0] }], [2.4, "sit", { h: [0.1, 0.5, 0] }], [4.6, "sit", { h: [0, 0, 0] }]], face: [[0, "worried"], [4.6, "focus"]] })],
    update: (h) => { h.phone.position.set(-1.95, 0.645, -0.25); h.phoneTex.draw("ph1_10", T.phoneTex("You read it. See you on the 24th. — D", 1)); h.phoneGlow.material.opacity = 0.5; h.nbTex.draw("en25_20", (g: CanvasRenderingContext2D, w: number, hh: number) => T.shorthandDraw(g, w, hh, 1, 25, "DON'T GO ALONE.", 1)); } },
  // 55 — end card
  { set: "studio", light: L.studio, focus: [0, 0.5, 0], shadow: 4, cam: S([0, 1.15, 4.8], [0, 1.0, 0], 32),
    actors: [MAX({ x: -1.35, z: 0, yaw: 0.35 }, { keys: [[0, "stand"], [0.8, "wave"], [3.2, "stand"]], face: [[0, "smile"]], glow: () => 0.5 })],
    ov: (t) => <EndCard t={t} /> },
];

// ------------------------------------------------------------------ thumbnail (still, not part of the timeline)
export const THUMB: ShotDef = { set: "bedroom", light: L.bedNight, focus: [1.6, 1, -1.6], shadow: 2,
  cam: S([1.4, 1.32, -2.75], [1.95, 1.27, -1.55], 34),
  actors: [MAX(MAXDESK, { keys: [[0, "sitDesk", { h: [-0.08, -0.12, 0] }]], face: [[0, "smug"]], glow: () => ON, noBreath: true })],
  update: (h) => { h.lamp.intensity = 2.2; } };
