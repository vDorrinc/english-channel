/**
 * Video 06 shot list: "What If Your Crush Could Feel Everything You Do?"
 * Each shot carries `at` (global start, s); cuts land just before narration sentence starts
 * (public/episodes/video06/words.json, see episodes/video06/vo_build/sentences.txt).
 * Reuses the V04 sets/cast/poses; new: library, rooftop, bus sets, Nora, split screens, pink LINK HUD.
 * Shot functions get LOCAL shot time t.
 */
import React from "react";
import * as THREE from "three";
import { Cam, handheld, type CamPreset } from "../../lib/camera/rig";
import { LIGHTS, type LightPreset } from "../../lib/lighting/presets";
import { walkPath } from "../../lib/max/MaxActor";
import { smoothstep, clamp01 } from "../../lib/util/random";
import { type SetName, duneY, glow } from "../v04/sets";
import { buildMaxV4, buildPerson, CAST, type Rig } from "../v04/people";
import type { Perf } from "../v04/anim";
import * as T from "../v04/tex";
import { ChapterTag, Callout, BigText, EndCard } from "../v04/overlays";
import { buildNora, sketchbookProp } from "./people";
import { NameCard6, RuleStamp, MapPanel, PlaylistCard, PhoneText, TitleCard, Chip, SketchPage, QuoteCard, PhotoInsert, HeartPulse, MemoryTint, PINK } from "./overlays";

type V3 = [number, number, number];
type At = { x: number; z: number; yaw: number; y?: number };
export type ActorSpec = { id: string; build: () => Rig; at: At | ((t: number) => At); perf: Perf; attach?: (rig: Rig) => void; blush?: (t: number) => number };
export type ShotDef = {
  at?: number; set: SetName; light: LightPreset; focus?: V3; shadow?: number; cam: CamPreset; actors?: ActorSpec[];
  update?: (h: Record<string, any>, t: number, dur: number) => void;
  ov?: (t: number, dur: number) => React.ReactNode; sat?: number;
  split?: ShotDef; splitLabels?: [string, string]; noHud?: boolean; hudPulse?: (t: number) => number;
  /** detail insert: skip the minimum camera distance */ macro?: boolean;
};

// ------------------------------------------------------------------ lights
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
  desert: { sky: 0x070c1c, fog: { color: 0x0a1226, density: 0.006 }, hemi: { sky: 0x4a5a9a, ground: 0x1a1410, intensity: 0.45 }, key: { color: 0x9fb6ff, intensity: 0.9, dir: [-3, 3, -4], shadow: false }, fill: { color: 0x2a3a6a, intensity: 0.3, dir: [4, 2, 3] }, rim: { color: 0x8fb0ff, intensity: 0.6, dir: [-2, 3, -6] }, exposure: 1.1 },
  desertHot: { sky: 0xf0b070, fog: { color: 0xf0c090, density: 0.012 }, hemi: { sky: 0xffe0b0, ground: 0xb08050, intensity: 1.0 }, key: { color: 0xffd090, intensity: 3.0, dir: [2, 6, 3], shadow: true }, fill: { color: 0xffc080, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffe0a0, intensity: 1.2, dir: [-2, 3, -6] }, exposure: 1.05 },
  library: { sky: 0x3a2a20, hemi: { sky: 0xffe2c0, ground: 0x4a3426, intensity: 0.7 }, key: { color: 0xffd8a0, intensity: 1.5, dir: [4, 2.5, 0.8], shadow: true }, fill: { color: 0xa8c0e8, intensity: 0.45, dir: [-4, 2, 3] }, rim: { color: 0xffc070, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.0 },
  roof: { sky: 0x0a1024, hemi: { sky: 0x3a4a8a, ground: 0x14121a, intensity: 0.5 }, key: { color: 0xffc890, intensity: 1.2, dir: [0.5, 3, 3], shadow: true }, fill: { color: 0x6a7ad0, intensity: 0.5, dir: [-4, 2, 3] }, rim: { color: 0xff8ac0, intensity: 1.2, dir: [-1, 3, -5] }, exposure: 1.1 },
  sunset: { sky: 0xf8a070, hemi: { sky: 0xffc8a0, ground: 0x6a5a4a, intensity: 0.8 }, key: { color: 0xff9a60, intensity: 2.4, dir: [-5, 1.6, -4], shadow: true }, fill: { color: 0x8a90d8, intensity: 0.5, dir: [4, 2, 3] }, rim: { color: 0xffb070, intensity: 1.5, dir: [-3, 2, -6] }, exposure: 1.0 },
  bus: { sky: 0xd8ecff, hemi: { sky: 0xffffff, ground: 0x7a7a8a, intensity: 1.0 }, key: { color: 0xfff4e0, intensity: 1.6, dir: [-4, 3, 1], shadow: true }, fill: { color: 0xdfe8ff, intensity: 0.5, dir: [4, 2, 3] }, rim: { color: 0xfff0d8, intensity: 0.7, dir: [-2, 3, -5] }, exposure: 1.0 },
  memory: { sky: 0xffe0b0, hemi: { sky: 0xfff0d0, ground: 0x8a6a4a, intensity: 1.1 }, key: { color: 0xffd090, intensity: 2.2, dir: [0.8, 2.2, -2.2], shadow: true }, fill: { color: 0xffe0c0, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffd090, intensity: 1.2, dir: [-2, 3, -5] }, exposure: 1.1 },
};

// ------------------------------------------------------------------ helpers
const PI = Math.PI;
const MAX = (at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id: "max", build: buildMaxV4, at, perf, ...extra });
const NORA = (at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id: "nora", build: buildNora, at, perf: { seed: 21, ...perf }, ...extra });
const who = (id: string, build: () => Rig, at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id, build, at, perf, ...extra });
const S = (pos: V3, look: V3, fov = 36) => Cam.static(pos, look, fov);
const D = (from: V3, to: V3, look: V3, fov = 36, lookTo?: V3) => Cam.dolly(from, to, look, { fov, lookTo, ease: "smooth" });
const HH = (c: CamPreset, a = 0.01, seed = 3) => handheld(c, a, seed);
function walker(points: [number, number][], t0: number, finalYaw?: number, y = 0) { const p = walkPath(points, t0, 1.1, finalYaw); return { at: (t: number) => ({ ...p.mover(t), y }), arrive: p.arrive }; }
const ramp = (t: number, a: number, d = 0.4) => smoothstep((t - a) / d);

const phoneProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })); m.position.set(0, -0.12, 0.03); m.rotation.x = 0.2; rig.armR.wr.add(m); };
const mugProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16), new THREE.MeshStandardMaterial({ color: 0xf6f1e7, roughness: 0.6 })); m.position.set(0, -0.12, 0.05); rig.armR.wr.add(m); };
const iceProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshStandardMaterial({ color: 0xcfeaff, roughness: 0.1, transparent: true, opacity: 0.8 })); m.position.set(0, -0.11, 0.05); m.rotation.set(0.4, 0.4, 0); rig.armR.wr.add(m); };
const cookieProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 18), new THREE.MeshStandardMaterial({ color: 0xc89050, roughness: 0.9 })); m.position.set(0, -0.12, 0.05); m.rotation.x = PI / 2; rig.armR.wr.add(m); };
const tissueProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.01), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })); m.position.set(0, -0.13, 0.05); rig.armR.wr.add(m); };
const both = (...fs: ((r: Rig) => void)[]) => (r: Rig) => fs.forEach((f) => f(r));
/** the stone in a hand, glowing pink */
const stoneProp = (side: "L" | "R" = "R", k = 1) => (rig: Rig) => {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 1), new THREE.MeshStandardMaterial({ color: 0xff6fb0, emissive: 0xff3a90, emissiveIntensity: 0.6 * k, roughness: 0.5, flatShading: true })); s.scale.set(1.2, 0.7, 1);
  const gl = glow(0xff6fb0, 0.35, 0.7 * k); g.add(s, gl);
  const l = new THREE.PointLight(0xff5aa8, 1.2 * k, 1.6, 1.8); g.add(l);
  g.position.set(0, -0.12, 0.06); (side === "R" ? rig.armR.wr : rig.armL.wr).add(g);
};
/** a lamp post / pole in front of an actor (Tyler walks into it) */
const poleProp = (rig: Rig) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.0, 16), new THREE.MeshStandardMaterial({ color: 0x2a2e36, roughness: 0.5 })); p.position.set(0.05, 1.5, 0.3); rig.root.add(p); };
const pinkStone = (h: Record<string, any>, k = 1) => { h.stone.material.color.setHex(0xff6fb0); h.stoneLight.color.setHex(0xff4fa0); h.stoneLight.intensity = 0.6 + 2.4 * k; h.stoneGlow.material.color.setHex(0xff5aa8); h.stoneGlow.material.opacity = 0.5 + 0.4 * k; h.stoneGlow.scale.setScalar(0.45 + 0.35 * k); };
const greyStone = (h: Record<string, any>) => { h.stone.material.color.setHex(0x6a6a72); h.stoneLight.color.setHex(0xff9a3a); h.stoneGlow.material.color.setHex(0xffa040); };
const nightKitchen = (h: Record<string, any>) => { h.winMat.color.setHex(0x141c34); h.winGlow.material.opacity = 0.05; h.sun.intensity = 0; h.envelope.visible = false; };
const noEnvelope = (h: Record<string, any>) => { h.envelope.visible = false; };
const busRoll = (h: Record<string, any>, t: number) => { h.street.offset.x = t * 0.06; };
const desertNoPin = (h: Record<string, any>) => { h.pin.visible = false; };
const DANCE: Perf["keys"] = [[0, "stand"], [0.4, "wave"], [0.8, "shrug"], [1.2, "wave"], [1.6, "hipsHands"], [2.0, "wave"], [2.4, "shrug"], [2.8, "wave"], [3.2, "hipsHands"], [3.6, "wave"]];

// cast extras
const noraMom = () => buildPerson({ skin: 0xe8b48a, hair: 0x2a2224, hairStyle: "bun", top: 0x8a6ab0, topStyle: "cardigan", top2: 0xf2efe8, pants: 0x4a4a5a, height: 0.98 });
const friend = () => buildPerson({ skin: 0x8a5a3a, hair: 0x1a1210, hairStyle: "curly", top: 0x6a9a5a, topStyle: "tee", pants: 0x3a4a6a, height: 0.95 });
const stranger = () => buildPerson({ skin: 0xf0c09a, hairStyle: "cap", capColor: 0x3a5a8a, top: 0xd06a4a, topStyle: "jacket", top2: 0xe8e4dc, pants: 0x3a3a3a, height: 1.02 });
const librarian = () => buildPerson({ skin: 0xd89a70, hair: 0xb8b8b8, hairStyle: "bun", top: 0x5a4a6a, topStyle: "cardigan", top2: 0xe8e0d0, glasses: true, height: 0.96 });
const dadFar = () => buildPerson({ skin: 0xd8a07a, hair: 0x3a2a20, hairStyle: "short", beard: 0x4a3a2a, top: 0x7a7a80, topStyle: "jacket", top2: 0x3a3a40, pants: 0x3a3e4a, shoes: 0x3a2a20, height: 1.04 });

// ------------------------------------------------------------------ marks
const MAXBED: At = { x: -1.7, z: -1.05, yaw: PI / 2 };
const MAXKIT: At = { x: 1.05, z: -0.4, yaw: -PI / 2 };
const MOMKIT: At = { x: -0.45, z: -0.4, yaw: PI / 2 };
const NORAKIT: At = { x: -0.45, z: -0.4, yaw: PI / 2 };
const MAXBUS: At = { x: -0.8, z: 0.4, yaw: 0 };
const NORASTOP: At = { x: -2.2, z: 0.6, yaw: 0.35 };
// lecture: rows rise toward +z. Nora row 0, Max two rows behind (row 2), Tyler next to Max
const NORALEC: At = { x: 0.6, z: -1.65, y: 0.02, yaw: PI };
const FRIENDLEC: At = { x: 0.0, z: -1.65, y: 0.02, yaw: PI };
const MAXLEC: At = { x: 0.6, z: 1.15, y: 0.62, yaw: PI };
const TYLEC: At = { x: 1.2, z: 1.15, y: 0.62, yaw: PI };
const HART: At = { x: -1.4, z: -4.7, y: 0.2, yaw: 0.3 };
const MAXCAFE: At = { x: 0.62, z: 0.5, yaw: -PI / 2 };
const TYCAFE: At = { x: -0.62, z: 0.5, yaw: PI / 2 };
const NORACAFE: At = { x: 3.0, z: -0.6, yaw: -PI / 2 };
const FRIENDCAFE: At = { x: 1.8, z: -0.6, yaw: PI / 2 };
const MAXLIB: At = { x: 0.72, z: 0.3, yaw: -PI / 2 };
const NORALIB: At = { x: -0.72, z: 0.3, yaw: PI / 2 };
const MAXROOF: At = { x: -0.3, z: -1.5, yaw: 0 };
const NORAROOF: At = { x: 0.32, z: -1.5, yaw: 0 };
const dz = (x: number, z: number, yaw = 0): At => ({ x, z, yaw, y: duneY(x, z) });

// background students (lecture)
const EXTRAS = (n: number, skip: [number, number][] = []) => {
  const out: ActorSpec[] = []; let i = 0;
  for (let r = 0; r < 3; r++) for (const x0 of [-3.0, -1.8, -0.6, 0.6, 1.8]) {
    const x = x0 + (r % 2) * 0.3, z = -1.65 + r * 1.4, y = 0.02 + r * 0.3;
    if (skip.some(([sx, sz]) => Math.abs(sx - x) < 0.35 && Math.abs(sz - z) < 0.3)) continue;
    if (i >= n) break;
    out.push(who("ex" + i, () => CAST.extra(i + 2), { x: x + (i % 2 ? 0.25 : -0.25), z, y, yaw: PI }, { keys: [[0, "sitDesk"]], seed: i + 3, face: [[0, "neutral"]] }));
    i++;
  }
  return out;
};
const LECSKIP: [number, number][] = [[0.6, -1.65], [0.0, -1.65], [0.6, 1.15], [1.2, 1.15]];

// ------------------------------------------------------------------ the shots
const SHOTS_RAW: ShotDef[] = [
  // ============ HOOK
  // 1.20 "For twenty four hours, your crush feels everything you do."
  { at: 0, set: "bedroom", light: L.bedNight, focus: [-1.2, 0.6, -2.1], shadow: 3, cam: D([-0.85, 0.86, -1.45], [-1.0, 0.8, -1.7], [-1.22, 0.66, -2.2], 30),
    update: (h, t) => { (h.clockFace.material as THREE.MeshBasicMaterial).map = T.clockTex(t > 1.0 ? "12:00" : "11:59"); if (t > 1.0) pinkStone(h, smoothstep((t - 1.0) / 0.6)); else greyStone(h); } },
  // 4.76 "You never say a word, but before midnight, she knows it's you."
  { at: 4.64, set: "lecture", light: L.lecturePM, focus: [0.6, 1.0, 0], shadow: 6, cam: D([1.6, 2.4, 2.6], [1.4, 2.3, 2.3], [0.5, 1.0, -1.2], 40),
    actors: [MAX(MAXLEC, { keys: [[0, "sitDesk", { h: [0.12, 0, 0] }]], face: [[0, "worried"]] }), NORA(NORALEC, { keys: [[0, "sitDesk"], [2.2, "sitDesk", { h: [0, 2.4, 0], ry: 0.5 }]], face: [[0, "neutral"], [2.4, "smug"]] }, { blush: (t) => ramp(t, 2.2) }), ...EXTRAS(6, LECSKIP)] },
  // 9.30 "And by midnight, she won't be the only one."
  { at: 9.18, set: "bedroom", light: L.bedNight, focus: [-1.2, 0.6, -2.1], shadow: 2, cam: D([-0.95, 0.95, -1.6], [-1.06, 0.84, -1.82], [-1.12, 0.66, -2.2], 28),
    update: (h, t) => { (h.clockFace.material as THREE.MeshBasicMaterial).map = T.clockTex("12:00"); pinkStone(h, 0.8 + 0.2 * Math.sin(t * 6)); },
    ov: (t) => (t > 2.0 && t < 2.1 ? <div style={{ position: "absolute", left: 70, top: 300, width: 220, height: 22, border: "3px solid #e8d9a8", borderRadius: 11 }} /> : null) },

  // ============ HOW IT STARTED
  // 13.30 "You're Max. Nineteen. Sixteen days…"
  { at: 13.18, set: "bedroom", light: L.bedNight, focus: [-1.5, 0.6, -1.0], shadow: 5, cam: HH(D([0.6, 1.4, 0.9], [0.25, 1.35, 0.5], [-1.6, 1.05, -1.1], 40)),
    actors: [MAX(MAXBED, { keys: [[0, "sit"], [3.0, "sit", { h: [0, 0.35, 0] }]], face: [[0, "neutral"], [3.0, "worried"]] })],
    update: (h) => pinkStone(h, 1), ov: (t) => <NameCard6 t={t} at={0.3} out={5.4} sub="19 · 16 DAYS UNTIL DEC 24" /> },
  // 19.14 "And yesterday, you dropped the stone in class."
  { at: 19.02, set: "lecture", light: L.lecturePM, focus: [0.6, 0.8, 0], shadow: 6, sat: 0.75, cam: S([2.3, 2.7, -0.3], [0.7, 1.45, 1.5], 40),
    actors: [MAX({ x: 0.6, z: 1.6, y: 0.62, yaw: PI - 0.3 }, { keys: [[0, "stand"], [1.6, "shock"]], face: [[0, "neutral"], [1.6, "shock"]] })],
    update: (h, t) => { const u = clamp01((t - 1.4) / 2.6); h.stone.position.set(0.9, Math.max(0.08, 0.68 - u * 0.6) + Math.abs(Math.sin(u * 14)) * 0.08, 1.4 - u * 2.9); h.stone.rotation.set(u * 20, u * 9, 0); },
    ov: () => <ChapterTag text="YESTERDAY" sub="HISTORY 210" t={2} align="right" /> },
  // 23.60 "It rolled down nine steps and stopped at the shoe of Nora."
  { at: 23.48, macro: true, set: "lecture", light: L.lecturePM, focus: [0.9, 0.2, -1.5], shadow: 4, sat: 0.75, cam: S([2.6, 0.6, -1.3], [1.0, 0.2, -1.6], 36),
    actors: [NORA({ x: 0.9, z: -1.75, y: 0.02, yaw: 0.2 }, { keys: [[0, "stand"]], face: [[0, "neutral"]] }, { attach: sketchbookProp })],
    update: (h, t) => { const u = clamp01(t / 2.0); h.stone.position.set(2.3 - u * 1.3, 0.06, -1.5); h.stone.rotation.set(0, 0, u * 12); } },
  // 27.10 "Yellow raincoat." 28.94 "Always drawing…" 30.86 "Sits two rows in front of you."
  { at: 26.98, set: "lecture", light: L.lecturePM, focus: [0.6, 1.0, -1.6], shadow: 4, sat: 0.75, cam: D([1.4, 1.5, -2.9], [1.2, 1.45, -2.75], [0.6, 1.12, -1.65], 32),
    actors: [NORA(NORALEC, { keys: [[0, "write"]], face: [[0, "focus"]], write: [[0.5, 4.0]] }, { attach: sketchbookProp }), who("fr", friend, FRIENDLEC, { keys: [[0, "sitDesk"]], face: [[0, "neutral"]], seed: 4 })],
    ov: (t) => <NameCard6 t={t} at={0.2} out={3.6} name="NORA" sub="YELLOW RAINCOAT · SKETCHBOOK" color="#f2c230" /> },
  { at: 30.74, set: "lecture", light: L.lecturePM, focus: [0.6, 1.0, 0], shadow: 6, sat: 0.75, cam: S([1.9, 2.6, 2.6], [0.5, 1.2, -1.4], 38),
    actors: [MAX(MAXLEC, { keys: [[0, "sitDesk", { h: [0.1, 0, 0] }]], face: [[0, "awe"]] }), NORA(NORALEC, { keys: [[0, "write"]], face: [[0, "focus"]], write: [[0, 3]] }), ...EXTRAS(5, LECSKIP)],
    ov: (t) => <Callout t={t} at={0.6} x={880} y={560} lx={1180} ly={360} text="2 ROWS" color={PINK} /> },
  // 33.76 "In one whole semester, you've said exactly four words to her."
  { at: 33.64, set: "lecture", light: L.lecturePM, focus: [0.6, 1.4, 1.2], shadow: 3, sat: 0.75, cam: D([0.85, 1.85, -0.35], [0.8, 1.85, -0.2], [0.6, 1.78, 1.15], 32),
    actors: [MAX(MAXLEC, { keys: [[0, "sitDesk"]], face: [[0, "worried"]] })], ov: (t) => <BigText t={t} at={2.2} out={4.9} text="4 WORDS" size={110} color={PINK} y={90} /> },
  // 38.76 "Is this seat taken?" 41.46 "It was."
  { at: 38.64, set: "lecture", light: L.lecturePM, focus: [0.6, 1.0, -1.6], shadow: 4, sat: 0.6, cam: S([1.4, 1.5, -3.7], [0.95, 1.1, -1.5], 36),
    actors: [MAX({ x: 1.25, z: -1.4, y: 0.02, yaw: -PI / 2 - 0.4 }, { keys: [[0, "stand", { h: [0.1, 0, 0] }]], talk: [[0.1, 1.2]], face: [[0, "smile"], [2.0, "worried"]] }),
      NORA(NORALEC, { keys: [[0, "sitDesk", { h: [0, 0.8, 0] }]], talk: [[1.6, 1.9]], face: [[0, "shock"]] })],
    ov: (t) => <QuoteCard t={t} at={0.2} out={4.0} text="Is this seat taken?" cross={2.8} /> },
  // 42.86 "She picked the stone up, handed it back, and smiled."
  { at: 42.74, set: "lecture", light: L.lecturePM, focus: [0.9, 0.6, -1.5], shadow: 4, sat: 0.75, cam: S([1.5, 1.75, -0.45], [0.9, 1.0, -1.7], 36),
    actors: [NORA({ x: 0.9, z: -1.75, y: 0.02, yaw: 0.2 }, { keys: [[0, "lookDown"], [1.0, "reachStand"]], face: [[0, "neutral"], [1.3, "smile"]] }, { attach: stoneProp("R", 0.25) })] },
  // 45.60 "And tonight, at midnight, the stone turned pink."
  { at: 45.48, set: "bedroom", light: L.bedNight, focus: [-1.5, 0.6, -1.0], shadow: 4, cam: D([-0.5, 1.25, -0.2], [-0.65, 1.22, -0.35], [-1.6, 1.0, -1.05], 30),
    actors: [MAX(MAXBED, { keys: [[0, "holdLetterSit"]], face: [[0, "awe"]] }, { attach: stoneProp("R", 1) })], update: (h) => { h.stone.visible = false; h.stoneGlow.material.opacity = 0; } },

  // ============ THE TOE (7:02 AM)
  // 49.30 "At seven in the morning, you stub your toe on the bed."
  { at: 49.18, set: "bedroom", light: L.bedMorning, focus: [-1.3, 0.6, -0.4], shadow: 5, cam: HH(S([0.5, 1.4, 1.2], [-1.3, 0.9, -0.5], 40)),
    actors: [MAX((t) => ({ x: -1.2, z: -0.3, yaw: PI / 2 + 0.3, y: t > 1.4 ? 0.07 * Math.abs(Math.sin((t - 1.4) * 7)) : 0 }), { keys: [[0, "stand"], [1.4, "flinch"]], face: [[0, "sleep"], [1.4, "shock"]] })],
    ov: (t) => <ChapterTag text="7:02 AM" sub="T-16:58:00" t={t} align="right" /> },
  // 53.26 "Across town, Nora screams…" 56.94 "Her mom looks at her…" (split)
  { at: 53.14, set: "bedroom", light: L.bedMorning, focus: [-1.3, 0.6, -0.4], shadow: 5, cam: S([0.6, 1.3, 1.6], [-1.2, 0.9, -0.3], 40),
    actors: [MAX((t) => ({ x: -1.2, z: -0.3, yaw: PI / 2 + 0.5, y: 0.07 * Math.abs(Math.sin(t * 7)) }), { keys: [[0, "flinch"]], face: [[0, "shock"]] })],
    split: { set: "kitchen", light: L.kitchenAM, focus: [-0.3, 0.8, -0.4], shadow: 4, cam: S([1.5, 1.45, 1.3], [-0.45, 1.05, -0.4], 36),
      actors: [NORA(NORAKIT, { keys: [[0, "sitDesk"], [0.2, "flinch"]], talk: [[0.2, 0.9]], face: [[0, "shock"]] }), who("nmom", noraMom, { x: -1.4, z: -1.6, yaw: 0.6 }, { keys: [[0, "stand"], [3.2, "armsCross"]], face: [[0, "neutral"], [3.4, "confused"]], seed: 9 })],
      update: noEnvelope } },
  // 60.60 "You don't know that yet. But you notice the pink bar…" 65.00 "It says Nora." 66.24 "One hundred percent."
  { at: 60.48, set: "bedroom", light: L.bedMorning, focus: [-1.3, 0.6, -0.4], shadow: 4, cam: D([-0.3, 1.5, 0.6], [-0.45, 1.5, 0.45], [-1.2, 1.4, -0.3], 30),
    actors: [MAX({ x: -1.2, z: -0.3, yaw: PI / 2 + 0.5 }, { keys: [[0, "stand"]], face: [[0, "confused"]], look: (t) => [-0.5 * ramp(t, 1.0), 0.25 * ramp(t, 1.0)] })],
    hudPulse: (t) => (t > 4.4 ? 0.5 + 0.5 * Math.sin(t * 9) : 0) },
  // 67.42 coffee (split) 72.06 "Nora burns her tongue too." 73.38 "She isn't drinking anything."
  { at: 67.30, set: "kitchen", light: L.kitchenAM, focus: [1.0, 0.8, -0.4], shadow: 4, cam: S([-0.1, 1.5, 1.0], [1.0, 1.2, -0.4], 36),
    actors: [MAX({ x: 1.05, z: -0.4, yaw: -PI / 2 + 0.6 }, { keys: [[0, "stand", { sR: [-1.4, 0, 0.2], eR: [-1.6, 0, 0] }], [2.0, "flinch"]], face: [[0, "neutral"], [2.0, "shock"]] }, { attach: mugProp })],
    update: noEnvelope,
    split: { set: "park", light: L.park, focus: [-2.2, 0.8, 0.6], shadow: 5, cam: S([-1.2, 1.45, 2.8], [-2.2, 1.1, 0.6], 36),
      actors: [NORA(NORASTOP, { keys: [[0, "stand"], [4.7, "handsMouth"]], face: [[0, "neutral"], [4.7, "shock"]] }, { attach: sketchbookProp })] } },
  // 75.40 Mom wants to talk; 80.55 "You say later." 81.66 "not ready" 83.36 "bigger problems"
  { at: 75.28, set: "kitchen", light: L.kitchenAM, focus: [-0.3, 0.8, -0.4], shadow: 4, cam: S([1.9, 1.55, 1.6], [-0.5, 1.3, -0.5], 36),
    actors: [who("mom", CAST.mom, { x: -0.6, z: 0.2, yaw: 0.6 }, { keys: [[0, "stand", { sR: [-1.4, 0, 0.2], eR: [-1.6, 0, 0] }]], talk: [[0.2, 1.4]], face: [[0, "worried"]], seed: 5 }, { attach: mugProp }),
      MAX({ x: 1.1, z: 0.3, yaw: -PI / 2 - 0.3 }, { keys: [[0, "stand", { h: [0.15, 0, 0] }]], face: [[0, "worried"]] })], update: noEnvelope },
  { at: 80.43, set: "kitchen", light: L.kitchenAM, focus: [-1.5, 0.8, 0], shadow: 4, cam: S([1.2, 1.5, 1.8], [-1.8, 1.2, -0.2], 38),
    actors: [MAX((() => { const w = walker([[0.6, 0.3], [-2.9, -0.3]], 0.4, -PI / 2); return w.at; })(), { keys: [[0, "stand"]], walk: [[0.4, 3.8]], talk: [[0, 0.8]], face: [[0, "worried"]] }),
      who("mom", CAST.mom, { x: -0.6, z: 0.2, yaw: 0.2 }, { keys: [[0, "stand", { sR: [-1.4, 0, 0.2], eR: [-1.6, 0, 0] }], [2.4, "stand", { h: [0.25, 0, 0], sR: [-1.4, 0, 0.2], eR: [-1.6, 0, 0] }]], face: [[0, "worried"], [2.4, "sad"]], seed: 5 }, { attach: mugProp })],
    update: (h, t) => { noEnvelope(h); h.door.rotation.y = -1.3 * ramp(t, 2.6, 0.5) * (1 - ramp(t, 4.6, 0.4)); h.doorLight.material.opacity = 0.5 * ramp(t, 2.6) * (1 - ramp(t, 4.6)); } },

  // ============ THE RULES (bus)
  // 86.08 "So, on the bus, you test it. Carefully."
  { at: 85.96, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 4, cam: S([0.3, 1.5, 2.3], [-0.8, 1.15, 0.4], 38),
    actors: [MAX(MAXBUS, { keys: [[0, "write"]], write: [[0.4, 3.5]], face: [[0, "focus"]] }), who("p1", () => CAST.extra(5), { x: 0.8, z: -1.6, yaw: 0 }, { keys: [[0, "sit"]], face: [[0, "neutral"]], seed: 2 })],
    update: busRoll, ov: (t) => <ChapterTag text="8:15 AM" sub="BUS 14" t={t} align="right" /> },
  // 89.98 ice cube (split) 91.55 Nora shivers; 95.19 "Rule one…"
  { at: 89.86, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 4, cam: S([-0.1, 1.45, 1.9], [-0.8, 1.15, 0.4], 34),
    actors: [MAX(MAXBUS, { keys: [[0, "sit", { sR: [-1.0, 0, 0.1], eR: [-1.2, 0, 0] }]], face: [[0, "focus"]] }, { attach: iceProp })], update: busRoll,
    split: { set: "park", light: L.park, focus: [-2.2, 0.8, 0.6], shadow: 5, cam: S([-1.3, 1.45, 2.7], [-2.2, 1.1, 0.6], 36),
      actors: [NORA((t) => ({ ...NORASTOP, x: NORASTOP.x + (t > 1.6 ? 0.008 * Math.sin(t * 60) : 0) }), { keys: [[0, "stand"], [1.6, "hug"]], face: [[0, "neutral"], [1.6, "worried"]] })] },
    ov: (t) => <RuleStamp t={t} at={5.3} text="RULE 1: SHE FEELS WHAT I FEEL" /> },
  // 97.98 puddle (split) 99.98 "You feel nothing." 102.00 "Rule two…"
  { at: 97.86, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 4, cam: S([-0.1, 1.45, 1.9], [-0.8, 1.15, 0.4], 34),
    actors: [MAX(MAXBUS, { keys: [[0, "sit"], [2.2, "shrug"]], face: [[0, "neutral"], [2.2, "smug"]] })], update: busRoll,
    split: { set: "park", light: L.park, focus: [-2.2, 0.8, 0.6], shadow: 5, cam: S([-1.3, 1.3, 2.6], [-2.2, 0.8, 0.6], 38),
      actors: [NORA(NORASTOP, { keys: [[0, "stand"], [0.8, "shock"]], face: [[0, "neutral"], [0.8, "shock"]] })] },
    ov: (t) => <>{t > 0.8 && t < 2.6 ? <div style={{ position: "absolute", left: 1260, top: 820, width: 360, height: 60, borderRadius: "50%", background: "rgba(120,170,220,.55)", transform: `scale(${1 + (t - 0.8)})`, opacity: 1 - (t - 0.8) / 1.8 }} /> : null}<RuleStamp t={t} at={4.2} text="RULE 2: I FEEL NOTHING OF HERS" /></> },
  // 107.08 "She's five miles away. Doesn't matter. Rule three."
  { at: 106.96, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 4, cam: S([0.6, 1.6, 2.6], [-0.4, 1.1, 0.4], 40),
    actors: [MAX(MAXBUS, { keys: [[0, "sit", { h: [0, -0.4, 0] }]], face: [[0, "focus"]] })], update: busRoll,
    ov: (t) => <><MapPanel t={t} at={0.2} /><RuleStamp t={t} at={3.4} text="RULE 3: DISTANCE DOESN'T MATTER" /></> },
  // 112.81 sad playlist; 115.00 "do not open"; 117.78 Nora crying; 120.31 tissue (split)
  { at: 112.69, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 4, cam: S([-0.1, 1.45, 1.9], [-0.8, 1.15, 0.4], 34),
    actors: [MAX(MAXBUS, { keys: [[0, "phone"]], face: [[0, "neutral"], [2.0, "sad"]] }, { attach: phoneProp })], update: busRoll,
    ov: (t) => <PlaylistCard t={t} at={0.3} title="sad songs (do not open)" song="Rain on Tuesday" /> },
  { at: 117.66, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 4, cam: S([-0.1, 1.45, 1.9], [-0.8, 1.15, 0.4], 34),
    actors: [MAX(MAXBUS, { keys: [[0, "phone"]], face: [[0, "sad"]] }, { attach: phoneProp })], update: busRoll,
    split: { set: "park", light: L.park, focus: [-2.2, 0.8, 0.6], shadow: 5, cam: S([-1.2, 1.45, 2.8], [-2.0, 1.1, 0.6], 38),
      actors: [NORA(NORASTOP, { keys: [[0, "stand", { h: [0.25, 0, 0] }]], face: [[0, "sad"]] }), who("str", stranger, { x: -1.5, z: 0.9, yaw: -PI / 2 - 0.3 }, { keys: [[0, "stand"], [2.6, "reachStand"]], face: [[0, "worried"]], seed: 6 }, { attach: tissueProp })] },
    ov: (t) => <>{[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 1410 + i * 34, top: 430 + ((t * 120 + i * 60) % 120), width: 10, height: 18, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "#9ad0ff" }} />)}</> },
  // 123.11 skip to happy; 125.53 Fast; 127.11 dancing; 130.43 stranger backs away
  { at: 122.99, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 4, cam: S([-0.1, 1.45, 1.9], [-0.8, 1.15, 0.4], 34),
    actors: [MAX(MAXBUS, { keys: [[0, "phone"]], face: [[0, "shock"], [1.2, "grin"]] }, { attach: phoneProp })], update: busRoll,
    ov: (t) => <PlaylistCard t={t} at={0.0} title="good mood ☀" song="Sunshine Bounce" happy /> },
  { at: 126.99, set: "park", light: L.park, focus: [-2.2, 0.8, 0.6], shadow: 5, cam: S([-0.6, 1.5, 3.4], [-1.9, 1.0, 0.6], 40),
    actors: [NORA((t) => ({ ...NORASTOP, y: 0.05 * Math.abs(Math.sin(t * 6)) }), { keys: DANCE, face: [[0, "sad"], [0.5, "grin"]] }),
      who("str", stranger, (t) => ({ x: -1.5 + 0.35 * ramp(t, 3.4, 1.5), z: 0.9 + 0.5 * ramp(t, 3.4, 1.5), yaw: -PI / 2 - 0.3 }), { keys: [[0, "reachStand"], [3.4, "stand"]], walk: [[3.4, 5.0]], face: [[0, "confused"], [3.4, "worried"]], seed: 6 }, { attach: tissueProp })],
    ov: (t) => <ChapterTag text="NORA" sub="BUS STOP" t={t} align="right" /> },
  // 134.21 "So it isn't only pain." 135.93 nervous 138.15 happy
  { at: 134.09, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 3, cam: D([-0.5, 1.4, 1.5], [-0.6, 1.38, 1.3], [-0.8, 1.22, 0.4], 30),
    actors: [MAX(MAXBUS, { keys: [[0, "sit", { h: [0, -0.5, 0] }]], face: [[0, "worried"], [4.1, "smile"]] })], update: busRoll },
  // 141.10 "Which means that for twenty four hours…"
  { at: 140.98, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 3, cam: D([-0.55, 1.35, 1.2], [-0.65, 1.33, 1.0], [-0.8, 1.22, 0.4], 26),
    actors: [MAX(MAXBUS, { keys: [[0, "sit"]], face: [[0, "focus"], [5.0, "shock"]] })], update: busRoll, ov: (t) => <HeartPulse t={t} at={4.5} x={1440} y={460} /> },
  // 149.91 "You have to stay calm all day." 153.21 "You've never stayed calm around her once."
  { at: 149.79, set: "bus", light: L.bus, focus: [-0.8, 0.8, 0.4], shadow: 4, cam: S([-0.1, 1.45, 1.9], [-0.8, 1.0, 0.4], 34),
    actors: [MAX((t) => ({ ...MAXBUS, y: 0 }), { keys: [[0, "sit"], [2.8, "shockSit"]], face: [[0, "worried"]] })], update: busRoll },

  // ============ THE LECTURE HALL (9 AM)
  // 155.99 breathe slowly; 159.94 In. Out.
  { at: 155.87, set: "lecture", light: L.lecture, focus: [0.6, 1.0, 0], shadow: 7, cam: D([2.0, 2.7, 2.8], [1.8, 2.6, 2.5], [0.4, 1.1, -1.4], 40),
    actors: [MAX(MAXLEC, { keys: [[0, "sitDesk"]], face: [[0, "focus"]], look: (t) => [0, 0.08 * Math.sin(t * 1.6)] }), NORA(NORALEC, { keys: [[0, "sitDesk"]], face: [[0, "neutral"]] }), who("fr", friend, FRIENDLEC, { keys: [[0, "sitDesk"]], seed: 4 }),
      who("ty", CAST.tyler, TYLEC, { keys: [[0, "sitDesk"]], face: [[0, "neutral"]], seed: 11 }), ...EXTRAS(7, LECSKIP)],
    ov: (t) => <ChapterTag text="9:00 AM" sub="HISTORY 210" t={t} align="right" /> },
  // 161.62 Nora breathes slowly too; 165.19 doesn't know why
  { at: 161.50, set: "lecture", light: L.lecture, focus: [0.6, 1.0, -1.6], shadow: 4, cam: D([1.15, 1.35, -3.0], [1.05, 1.33, -2.9], [0.55, 1.12, -1.65], 32),
    actors: [NORA(NORALEC, { keys: [[0, "sitDesk"]], face: [[0, "confused"]], look: (t) => [0.1 * Math.sin(t * 0.8), 0.08 * Math.sin(t * 1.6)] }), who("fr", friend, FRIENDLEC, { keys: [[0, "sitDesk"]], seed: 4 })] },
  // 166.91 Hart calls on you
  { at: 166.79, set: "lecture", light: L.lecture, focus: [-1.4, 1.0, -4.7], shadow: 4, cam: S([0.2, 1.8, -2.4], [-1.4, 1.6, -4.7], 34),
    actors: [who("hart", CAST.hart, { ...HART, yaw: 0.6 }, { keys: [[0, "point", { sR: [-1.2, 0, 0.3] }]], talk: [[0.2, 1.6]], face: [[0, "neutral"]], seed: 8 })], update: (h) => h.bt.draw("hist", (g: CanvasRenderingContext2D, w: number, hh: number) => { g.fillStyle = "#f4f4ee"; g.fillRect(0, 0, w, hh); g.fillStyle = "#1f2f5e"; g.font = "700 120px Nunito"; g.fillText("1776 · 1789 · 1848", 120, 300); g.font = "700 90px Nunito"; g.fillText("Causes of revolution?", 120, 480); }) },
  // 169.41 heart jumps; 170.88 face goes hot
  { at: 169.29, set: "lecture", light: L.lecture, focus: [0.6, 1.4, 1.2], shadow: 3, cam: D([0.8, 1.85, -0.3], [0.75, 1.85, -0.15], [0.6, 1.78, 1.15], 30),
    actors: [MAX(MAXLEC, { keys: [[0, "sitDesk"], [0.2, "shockSit"]], face: [[0, "shock"]] }, { blush: (t) => ramp(t, 1.5) })], ov: (t) => <HeartPulse t={t} at={0.1} x={1300} y={420} bpm={150} /> },
  // 173.15 Nora turns bright red; 176.12 friend asks; 178.03 no idea
  { at: 173.03, set: "lecture", light: L.lecture, focus: [0.3, 1.0, -1.6], shadow: 4, cam: S([0.55, 1.4, -3.2], [0.3, 1.12, -1.65], 34),
    actors: [NORA(NORALEC, { keys: [[0, "sitDesk"], [3.0, "shrug"]], face: [[0, "shock"], [3.0, "confused"]], talk: [[4.9, 5.8]] }, { blush: (t) => ramp(t, 0.2, 0.6) }),
      who("fr", friend, { ...FRIENDLEC, yaw: PI - 0.7 }, { keys: [[0, "sitDesk"]], talk: [[3.1, 4.5]], face: [[0, "smug"]], seed: 4 })] },
  // 180.09 photosynthesis; 182.38 history class
  { at: 179.97, set: "lecture", light: L.lecture, focus: [0.6, 1.0, 1.2], shadow: 5, cam: S([1.7, 2.2, -1.1], [0.6, 1.75, 1.15], 36),
    actors: [MAX({ ...MAXLEC }, { keys: [[0, "stand", { h: [0.1, 0, 0] }]], talk: [[0.1, 1.6]], face: [[0, "worried"]] }), who("ty", CAST.tyler, TYLEC, { keys: [[0, "sitDesk", { h: [0, -0.5, 0] }]], face: [[0, "grin"]], seed: 11 })],
    ov: (t) => <><Chip t={t} at={0.3} out={2.3} text="“PHOTOSYNTHESIS?”" x={300} y={260} color="#8fe39a" /><BigText t={t} at={2.4} out={4.6} text="HISTORY 210" size={120} color="#ff8a7a" y={250} /></> },
  // 184.65 Nora hides behind her sketchbook
  { at: 184.53, set: "lecture", light: L.lecture, focus: [0.6, 1.0, -1.6], shadow: 4, cam: D([1.0, 1.35, -3.0], [0.95, 1.33, -2.85], [0.6, 1.12, -1.65], 30),
    actors: [NORA((t) => ({ ...NORALEC, y: NORALEC.y! - 0.15 * ramp(t, 0.8, 1.2) }), { keys: [[0, "sitDesk"], [0.6, "read"]], face: [[0, "shock"]] }, { attach: (r) => { const g = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.26, 0.2), new THREE.MeshStandardMaterial({ color: 0x4aa39a })); g.position.set(-0.1, -0.12, 0.05); r.armL.wr.add(g); }, blush: () => 1 })] },
  // 191.87 Tyler pokes you; 196.10 ticklish; 197.87 hold it in
  { at: 191.75, set: "lecture", light: L.lecture, focus: [0.9, 1.4, 1.2], shadow: 4, cam: S([0.9, 2.0, -0.7], [0.9, 1.72, 1.15], 34),
    actors: [MAX(MAXLEC, { keys: [[0, "sitDesk"], [2.4, "sitDesk", { h: [0, 0.3, 0.15], ry: 0.15 }], [4.6, "handsMouth"]], face: [[0, "neutral"], [2.4, "grin"]] }),
      who("ty", CAST.tyler, TYLEC, { keys: [[0, "sitDesk"], [1.8, "reach", { sR: [-1.0, 0, 0.9] }]], face: [[0, "smug"]], seed: 11 })] },
  // 199.71 "Nora doesn't." 200.69 laughs out loud alone
  { at: 199.59, set: "lecture", light: L.lecture, focus: [0, 0.6, -1], shadow: 8, cam: D([0.6, 3.3, 5.0], [0.4, 3.1, 4.6], [0.3, 1.0, -2.2], 46),
    actors: [NORA(NORALEC, { keys: [[0, "sitDesk"], [0.3, "shockSit"], [0.8, "handsMouth"]], face: [[0, "grin"]] }), who("fr", friend, { ...FRIENDLEC, yaw: PI - 0.9 }, { keys: [[0, "sitDesk"]], face: [[0, "shock"]], seed: 4 }),
      MAX(MAXLEC, { keys: [[0, "handsMouth"]], face: [[0, "grin"]] }), who("ty", CAST.tyler, TYLEC, { keys: [[0, "sitDesk"]], face: [[0, "confused"]], seed: 11 }),
      who("hart", CAST.hart, { ...HART, yaw: 0.0 }, { keys: [[0, "stand"], [2.5, "armsCross"]], face: [[0, "confused"]], seed: 8 }), ...EXTRAS(10, LECSKIP).map((a, i) => ({ ...a, perf: { ...a.perf, look: () => [i % 2 ? 0.6 : -0.6, 0] as [number, number] } }))],
    ov: (t) => <Chip t={t} at={1.2} text="200 PEOPLE. SILENT." x={1250} y={250} /> },
  // 206.50 "So you tell Tyler everything." 209.87 first mistake
  { at: 206.38, set: "lecture", light: L.lecture, focus: [0.9, 1.4, 1.2], shadow: 4, cam: S([0.95, 2.0, -0.6], [0.9, 1.72, 1.15], 32),
    actors: [MAX({ ...MAXLEC, yaw: PI - 0.6 }, { keys: [[0, "sitDesk", { h: [0, -0.4, 0.15] }]], talk: [[0.2, 2.8]], face: [[0, "focus"]] }),
      who("ty", CAST.tyler, { ...TYLEC, yaw: PI + 0.5 }, { keys: [[0, "sitDesk"], [2.6, "shockSit"]], talk: [[3.2, 3.5]], face: [[0, "confused"], [2.6, "grin"]], seed: 11 })],
    ov: (t) => <Chip t={t} at={3.0} text="“NO. WAY.”" x={1180} y={300} color="#f2c230" /> },

  // ============ THE CAFE (lunch)
  // 211.84 "At lunch, Tyler has ideas." 214.62 eat something amazing
  { at: 211.72, set: "cafe", light: L.cafe, focus: [0, 0.6, 0.5], shadow: 4, cam: S([0.1, 1.55, 2.6], [0, 1.15, 0.5], 38),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk"]], face: [[0, "worried"]] }), who("ty", CAST.tyler, TYCAFE, { keys: [[0, "sitDesk"], [0.5, "point"]], talk: [[0.4, 5.5]], face: [[0, "grin"]], seed: 11 })],
    ov: (t) => <ChapterTag text="12:30 PM" sub="CAMPUS CAFE" t={t} align="right" /> },
  // 218.06 cookie
  { at: 217.94, set: "cafe", light: L.cafe, focus: [0.6, 1.0, 0.5], shadow: 3, cam: D([-0.6, 1.35, 0.6], [-0.45, 1.34, 0.58], [0.62, 1.25, 0.5], 28),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk", { sR: [-1.7, 0, 0.1], eR: [-1.4, 0, 0] }]], face: [[0, "smile"], [1.2, "sleep"]] }, { attach: cookieProp })] },
  // 221.24 Nora smiles at her salad
  { at: 221.12, set: "cafe", light: L.cafe, focus: [3.0, 1.0, -0.6], shadow: 3, cam: S([1.6, 1.4, 0.6], [2.95, 1.15, -0.6], 30),
    actors: [NORA(NORACAFE, { keys: [[0, "sitDesk"]], talk: [[0, 1.0]], face: [[0, "neutral"], [1.2, "smile"]], look: (t) => [0, 0.25 * ramp(t, 1.2)] }), who("fr", friend, FRIENDCAFE, { keys: [[0, "sitDesk"]], face: [[0, "confused"]], seed: 4 })] },
  // 225.80 ice cube down your shirt
  { at: 225.68, set: "cafe", light: L.cafe, focus: [0, 0.6, 0.5], shadow: 4, cam: S([0.2, 1.6, 2.5], [0.2, 1.2, 0.5], 36),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk"], [1.6, "shock"]], face: [[0, "neutral"], [1.6, "shock"]] }), who("ty", CAST.tyler, { x: 0.9, z: -0.1, yaw: 0.6 }, { keys: [[0, "reachStand"]], face: [[0, "smug"]], seed: 11 }, { attach: iceProp })] },
  // 229.30 Nora screams, chair falls
  { at: 229.18, set: "cafe", light: L.cafe, focus: [3.0, 1.0, -0.6], shadow: 4, cam: HH(S([0.8, 1.6, 1.6], [2.8, 1.2, -0.6], 36), 0.02),
    actors: [NORA((t) => ({ ...NORACAFE, y: 0.2 * ramp(t, 0.1, 0.2) }), { keys: [[0, "sitDesk"], [0.1, "shock"]], talk: [[0.1, 1.2]], face: [[0, "shock"]] }), who("fr", friend, FRIENDCAFE, { keys: [[0, "shockSit"]], face: [[0, "shock"]], seed: 4 })],
    ov: (t) => <Chip t={t} at={1.6} text="PEOPLE STARING: 47" x={1260} y={250} /> },
  // 234.08 Nora looks around the room, slowly; 237.44 every person still
  { at: 233.96, set: "cafe", light: L.cafe, focus: [3.0, 1.0, -0.6], shadow: 3, cam: D([1.8, 1.45, -0.4], [1.9, 1.44, -0.45], [3.0, 1.35, -0.6], 26),
    actors: [NORA({ ...NORACAFE }, { keys: [[0, "stand"]], face: [[0, "focus"]], look: (t) => [0.6 * Math.sin(t * 0.5) , 0] })] },
  // 240.42 "Except one." 241.68 the guy wiggling an ice cube
  { at: 240.30, set: "cafe", light: L.cafe, focus: [0.6, 1.0, 0.5], shadow: 4, cam: D([-1.7, 1.55, 1.5], [-1.5, 1.5, 1.35], [0.62, 1.15, 0.5], 30),
    actors: [MAX((t) => ({ ...MAXCAFE, x: 0.62 + 0.03 * Math.sin(t * 14) }), { keys: [[0, "shrug"], [0.3, "flinch"], [0.6, "shrug"], [0.9, "flinch"], [1.2, "shrug"], [1.5, "flinch"], [1.8, "shrug"]], face: [[0, "shock"], [2.6, "grin"]] })] },

  // ============ OPERATION: BE BORING
  // 244.64 try to feel nothing / 248.62 paint drying (split)
  { at: 244.52, set: "cafe", light: L.cafe, focus: [0.6, 1.0, 0.5], shadow: 4, cam: S([-1.1, 1.5, 1.9], [0.6, 1.1, 0.5], 36),
    actors: [MAX(MAXCAFE, { keys: [[0, "phone"]], face: [[0, "focus"]] }, { attach: phoneProp })],
    ov: (t) => <TitleCard t={t} at={0.2} out={3.8} text="OPERATION: BE BORING" /> },
  { at: 248.50, set: "cafe", light: L.cafe, focus: [0.6, 1.0, 0.5], shadow: 4, cam: S([-1.3, 1.45, 1.4], [0.6, 1.15, 0.5], 32),
    actors: [MAX(MAXCAFE, { keys: [[0, "phone"]], face: [[0, "neutral"]] }, { attach: phoneProp })],
    split: { set: "lecture", light: L.lecturePM, focus: [0.6, 1.0, -1.6], shadow: 4, cam: S([0.9, 1.4, -3.1], [0.6, 1.12, -1.65], 34),
      actors: [NORA(NORALEC, { keys: [[0, "sitDesk"], [0.8, "sitDesk", { h: [-0.2, 0, 0] }], [1.6, "sitDesk", { h: [0.35, 0, 0] }]], face: [[0, "sleep"]] })] },
    splitLabels: ["MAX · 10 MIN OF PAINT DRYING", "NORA · SEMINAR"] },
  // 250.94 ceiling tiles
  { at: 250.82, set: "cafe", light: L.cafe, focus: [0.6, 1.0, 0.5], shadow: 4, cam: S([-0.7, 0.75, 1.3], [0.6, 1.45, 0.5], 40),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk", { h: [-0.5, 0, 0] }]], face: [[0, "focus"]] })], ov: (t) => <Chip t={t} at={0.2} text={`TILES: ${Math.min(214, Math.floor(t * 60))}`} x={1300} y={300} color="#e8d9a8" /> },
  // 252.50 terms and conditions
  { at: 252.38, set: "cafe", light: L.cafe, focus: [0.6, 1.0, 0.5], shadow: 3, cam: D([-0.6, 1.35, 0.6], [-0.45, 1.34, 0.58], [0.62, 1.25, 0.5], 28),
    actors: [MAX(MAXCAFE, { keys: [[0, "phone"]], face: [[0, "focus"]] }, { attach: phoneProp })], ov: (t) => <Chip t={t} at={0.3} text="TERMS & CONDITIONS · PAGE 1 OF 412" x={980} y={270} color="#e8d9a8" /> },
  // 256.92 Nora falls asleep face first
  { at: 256.80, set: "lecture", light: L.lecturePM, focus: [0.6, 1.0, -1.6], shadow: 4, cam: S([1.4, 1.5, -3.2], [0.6, 1.0, -1.65], 34),
    actors: [NORA(NORALEC, { keys: [[0, "sitDesk"], [2.0, "sitDesk", { h: [0.9, 0, 0] }]], face: [[0, "sleep"]] }), ...EXTRAS(6, LECSKIP)], ov: (t) => <Chip t={t} at={2.4} text="Zzz" x={760} y={380} color="#a8c8ff" /> },
  // 263.00 "It isn't working." 264.06 think about her; 269.20 she feels that too
  { at: 262.88, set: "cafe", light: L.cafe, focus: [0.6, 1.0, 0.5], shadow: 3, cam: D([-0.65, 1.38, 0.7], [-0.5, 1.37, 0.66], [0.62, 1.25, 0.5], 28),
    actors: [MAX(MAXCAFE, { keys: [[0, "sitDesk", { h: [0, 0, 0.2] }]], face: [[0, "neutral"], [2.0, "smile"]] }, { blush: (t) => ramp(t, 3.0) })], ov: (t) => <HeartPulse t={t} at={6.0} x={1420} y={430} bpm={120} /> },

  // ============ THE LIBRARY (2 PM): SHE KNOWS
  // 272.04 hiding in the library
  { at: 271.92, set: "library", light: L.library, focus: [0, 0.8, 0.3], shadow: 6, cam: S([2.6, 2.1, 3.2], [0, 1.0, 0.1], 40),
    actors: [MAX(MAXLIB, { keys: [[0, "read"]], face: [[0, "worried"]] }), who("lib", librarian, { x: -2.4, z: -2.4, yaw: 0.3 }, { keys: [[0, "stand"]], face: [[0, "neutral"]], seed: 13 })],
    ov: (t) => <ChapterTag text="2:00 PM" sub="LIBRARY" t={t} align="right" /> },
  // 274.60 a sketchbook lands; 277.42 Nora sits down
  { at: 274.48, set: "library", light: L.library, focus: [0.2, 0.8, 0.3], shadow: 4, cam: S([1.5, 1.6, 1.5], [-0.2, 1.0, 0.25], 36),
    actors: [MAX(MAXLIB, { keys: [[0, "read"], [0.6, "shockSit"]], face: [[0, "worried"], [0.6, "shock"]] }),
      NORA((() => { const w = walker([[-2.2, 1.6], [-0.72, 0.9]], 0, PI / 2); return (t: number) => (t < 2.6 ? w.at(t) : NORALIB); })(), { keys: [[0, "stand"], [2.7, "sitDesk"]], walk: [[0, 2.5]], face: [[0, "smug"]] })],
    update: (h, t) => { const u = clamp01((t - 0.0) / 0.35); h.sketch.position.set(0.15, 0.78 + (1 - u) * 0.6, 0.35); h.sketch.rotation.y = 0.4; } },
  // 279.72 pinch your arm; 282.24 you pinch; 283.98 she flinches
  { at: 279.60, set: "library", light: L.library, focus: [-0.7, 1.0, 0.3], shadow: 3, cam: S([0.6, 1.5, -0.4], [-0.72, 1.2, 0.35], 30),
    actors: [NORA(NORALIB, { keys: [[0, "sitDesk"], [1.8, "armsCross"]], talk: [[0.1, 1.2]], face: [[0, "focus"]] })], update: (h) => { h.sketch.position.set(0.15, 0.78, 0.35); h.sketch.rotation.y = 0.4; } },
  { at: 282.12, set: "library", light: L.library, focus: [0.2, 1.0, 0.3], shadow: 4, cam: S([0.1, 1.55, 2.0], [0.0, 1.1, 0.3], 34),
    actors: [MAX(MAXLIB, { keys: [[0, "sitDesk"], [0.6, "sitDesk", { sR: [-1.0, 0, 0.5], eR: [-1.6, 0, 0] }]], face: [[0, "worried"], [0.8, "shock"]] }), NORA(NORALIB, { keys: [[0, "armsCross"], [1.9, "flinch"]], face: [[0, "focus"], [1.9, "shock"]] })],
    update: (h) => { h.sketch.position.set(0.15, 0.78, 0.35); h.sketch.rotation.y = 0.4; } },
  // 285.44 opens sketchbook; drawings + times; 294.88 "so."; 296.78 "It's you."
  { at: 285.32, set: "library", light: L.library, focus: [0, 0.8, 0.3], shadow: 3, cam: S([0.2, 2.1, 1.4], [-0.1, 0.8, 0.3], 34),
    actors: [NORA(NORALIB, { keys: [[0, "reach"]], face: [[0, "smug"]] }), MAX(MAXLIB, { keys: [[0, "sitDesk"]], face: [[0, "worried"]] })],
    ov: (t) => <SketchPage t={t} at={0.3} mode="times" reveal={4.9} /> },
  { at: 294.76, set: "library", light: L.library, focus: [-0.7, 1.0, 0.3], shadow: 3, cam: D([0.5, 1.4, -0.3], [0.4, 1.38, -0.2], [-0.72, 1.2, 0.35], 28),
    actors: [NORA(NORALIB, { keys: [[0, "sitDesk", { h: [0, 0.15, 0.1] }]], talk: [[0.1, 0.6], [2.0, 2.6]], face: [[0, "smug"]] })] },
  // 298.06 heart so fast she puts her hand on her chest; 303.04 never been more caught
  { at: 297.94, set: "library", light: L.library, focus: [0, 0.9, 0.3], shadow: 4, cam: S([0.0, 1.5, 2.1], [0.0, 1.15, 0.3], 36),
    actors: [MAX(MAXLIB, { keys: [[0, "shockSit"]], face: [[0, "shock"]] }, { blush: () => 1 }), NORA(NORALIB, { keys: [[0, "sitDesk"], [1.4, "sitDesk", { sR: [-0.9, 0, -0.3], eR: [-2.2, 0, 0] }]], face: [[0, "shock"], [2.5, "smile"]] }, { blush: (t) => ramp(t, 1.0) })],
    ov: (t) => <HeartPulse t={t} at={0.2} x={1340} y={420} bpm={170} /> },

  // ============ SOMETHING HAPPY
  // 306.48 wait for her to be creeped out; 308.70 she isn't; 310.66 think of something happy
  { at: 306.36, set: "library", light: L.library, focus: [-0.7, 1.0, 0.3], shadow: 3, cam: S([0.6, 1.5, -0.4], [-0.72, 1.2, 0.35], 30),
    actors: [NORA(NORALIB, { keys: [[0, "sitDesk", { h: [0, 0, 0.2] }]], talk: [[4.4, 6.0]], face: [[0, "confused"], [2.4, "smile"]] })] },
  // 314.78 pancakes (memory)
  { at: 314.66, set: "kitchen", light: L.memory, focus: [1.0, 0.9, -2.4], shadow: 4, sat: 0.7, cam: D([0.2, 1.5, 0.2], [0.35, 1.48, 0.0], [1.4, 1.15, -2.4], 34),
    actors: [who("mom", CAST.mom, { x: 1.4, z: -1.85, yaw: -0.9 }, { keys: [[0, "stand", { sR: [-1.2, 0, 0.1], eR: [-1.2, 0, 0] }]], face: [[0, "smile"]], seed: 5 })],
    update: (h) => { noEnvelope(h); }, ov: () => <MemoryTint /> },
  // 320.30 Nora: it's warm. like a Saturday.
  { at: 320.18, set: "library", light: L.library, focus: [-0.7, 1.0, 0.3], shadow: 3, cam: D([0.45, 1.4, -0.2], [0.35, 1.38, -0.1], [-0.72, 1.22, 0.35], 26),
    actors: [NORA(NORALIB, { keys: [[0, "sitDesk", { h: [-0.1, 0, 0] }]], talk: [[0.6, 2.4]], face: [[0, "sleep"], [2.0, "smile"]] })] },
  // 324.48 now think about me; 327.80 mistake; 332.12 ears red; 335.34 librarian shushes
  { at: 324.36, set: "library", light: L.library, focus: [-0.7, 1.0, 0.3], shadow: 3, cam: S([0.6, 1.5, -0.4], [-0.72, 1.2, 0.35], 30),
    actors: [NORA(NORALIB, { keys: [[0, "sitDesk", { h: [0, 0, 0.15] }]], talk: [[0.1, 1.4]], face: [[0, "smug"]] })] },
  { at: 327.68, set: "library", light: L.library, focus: [0, 0.9, 0.3], shadow: 4, cam: S([0.0, 1.5, 2.1], [0.0, 1.15, 0.3], 36),
    actors: [MAX(MAXLIB, { keys: [[0, "sitDesk"], [4.4, "sitDesk", { h: [-0.5, 0, 0] }]], face: [[0, "awe"]] }, { blush: (t) => ramp(t, 4.4) }), NORA(NORALIB, { keys: [[0, "sitDesk"], [6.0, "sitDesk", { h: [-0.5, 0, 0] }]], face: [[0, "smug"], [6.0, "shock"]] }, { blush: (t) => ramp(t, 6.0) })] },
  { at: 335.22, set: "library", light: L.library, focus: [-1.5, 0.9, -1.0], shadow: 5, cam: S([1.2, 1.7, 2.6], [-1.0, 1.1, -0.6], 40),
    actors: [MAX(MAXLIB, { keys: [[0, "sitDesk"]], face: [[0, "worried"]] }, { blush: () => 1 }), NORA(NORALIB, { keys: [[0, "sitDesk"]], face: [[0, "worried"]] }, { blush: () => 1 }),
      who("lib", librarian, { x: -1.9, z: -1.1, yaw: 0.5 }, { keys: [[0, "stand"], [0.5, "point", { sR: [-1.6, 0, 0.6], eR: [-1.2, 0, 0] }]], talk: [[0.6, 1.8]], face: [[0, "focus"]], seed: 13 })],
    ov: (t) => <Chip t={t} at={0.7} text="SHHHH!" x={420} y={300} color="#e8d9a8" /> },
  // 340.38 something harder; 342.86 never told anyone
  { at: 340.26, set: "library", light: L.library, focus: [-0.7, 1.0, 0.3], shadow: 3, cam: S([0.7, 1.45, -0.2], [-0.72, 1.2, 0.35], 28),
    actors: [NORA(NORALIB, { keys: [[0, "sitDesk", { h: [0.05, 0, 0] }]], talk: [[0.2, 2.0]], face: [[0, "neutral"]] })] },
  // 346.36 dad: empty chair; 350.44 "come alone"; 354.08 "I made him go"
  { at: 346.24, set: "library", light: { ...L.library, exposure: 0.85 }, focus: [0.7, 1.0, 0.3], shadow: 3, cam: D([-0.6, 1.35, 0.55], [-0.45, 1.34, 0.5], [0.72, 1.22, 0.3], 26),
    actors: [MAX(MAXLIB, { keys: [[0, "sitDesk", { h: [0.35, 0, 0] }]], face: [[0, "sad"]] })] },
  { at: 348.14, set: "kitchen", light: L.kitchenNight, focus: [0.3, 0.8, -0.4], shadow: 4, sat: 0.55, cam: D([2.6, 1.6, 1.8], [2.4, 1.55, 1.6], [0.3, 0.9, -0.4], 36),
    update: (h, t) => { nightKitchen(h); }, ov: (t) => <><MemoryTint /><Chip t={t} at={0.3} text="🎂" x={860} y={420} color="#e8d9a8" /></> },
  { at: 350.32, macro: true, set: "bedroom", light: L.bedNight, focus: [-2.0, 0.6, -0.5], shadow: 3, sat: 0.6, cam: S([-1.3, 1.2, 0.2], [-2.05, 0.66, -0.55], 30),
    ov: (t) => <><MemoryTint /><PhoneText t={t} at={0.3} from="Unknown" text="December 24th. Come alone." /></> },
  { at: 353.96, set: "kitchen", light: L.kitchenNight, focus: [-0.45, 0.8, -0.4], shadow: 4, sat: 0.55, cam: D([1.2, 1.42, 0.1], [1.05, 1.4, 0.05], [-0.45, 1.3, -0.42], 32),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "sitDesk", { h: [0.2, 0, 0] }]], face: [[0, "sad"]], talk: [[0.3, 1.8]], seed: 5 })], update: (h) => nightKitchen(h), ov: () => <MemoryTint /> },
  // 357.26 don't say it out loud; 359.64 you don't have to
  { at: 357.14, set: "library", light: { ...L.library, exposure: 0.85 }, focus: [0, 0.9, 0.3], shadow: 4, cam: S([0.0, 1.5, 2.1], [0.0, 1.15, 0.3], 36),
    actors: [MAX(MAXLIB, { keys: [[0, "sitDesk", { h: [0.3, 0, 0] }]], face: [[0, "sad"]] }), NORA(NORALIB, { keys: [[0, "sitDesk"], [1.6, "sitDesk", { sR: [-0.9, 0, -0.3], eR: [-2.2, 0, 0] }]], face: [[0, "neutral"], [1.4, "sad"]] })] },

  // ============ THE HEAVY PART
  // 361.46 eyes wet; 362.98 heavy; 365.02 carry that
  { at: 361.34, set: "library", light: { ...L.library, exposure: 0.9 }, focus: [-0.7, 1.0, 0.3], shadow: 3, cam: D([0.45, 1.4, -0.2], [0.35, 1.38, -0.1], [-0.72, 1.22, 0.35], 26),
    actors: [NORA(NORALIB, { keys: [[0, "sitDesk", { sR: [-0.9, 0, -0.3], eR: [-2.2, 0, 0] }]], talk: [[1.6, 5.4]], face: [[0, "sad"]] })] },
  // 367.30 never had an answer; 369.08 nobody ever asked
  { at: 367.18, set: "library", light: { ...L.library, exposure: 0.9 }, focus: [0.7, 1.0, 0.3], shadow: 3, cam: D([-0.6, 1.35, 0.55], [-0.45, 1.34, 0.5], [0.72, 1.22, 0.3], 26),
    actors: [MAX(MAXLIB, { keys: [[0, "sitDesk", { h: [0.1, 0, 0] }]], face: [[0, "sad"], [2.0, "awe"]] })] },
  // 370.94 walk at sunset; 373.50 Tyler walks into a pole; 378.00 laugh
  { at: 370.82, set: "park", light: L.sunset, focus: [-1.5, 0.8, -1], shadow: 8, cam: D([2.6, 1.6, 4.2], [2.2, 1.6, 3.6], [-1.2, 1.1, -1.0], 40),
    actors: [MAX((t) => ({ x: -0.9 - 0.25 * t, z: -0.2 - 0.6 * t, yaw: PI + 0.35 }), { keys: [[0, "stand"]], walk: [[0, 9]], face: [[0, "smile"]] }), NORA((t) => ({ x: -1.5 - 0.25 * t, z: 0.0 - 0.6 * t, yaw: PI + 0.35 }), { keys: [[0, "stand"]], walk: [[0, 9]], face: [[0, "smile"]] })] },
  { at: 373.38, set: "park", light: L.sunset, focus: [1.5, 0.8, 1.5], shadow: 6, cam: S([0.2, 1.4, 4.2], [1.6, 1.2, 1.4], 36),
    actors: [who("ty", CAST.tyler, (t) => ({ x: 1.6, z: 1.4 - 0.3 * clamp01(t / 2.4), yaw: PI, y: 0 }), { keys: [[0, "stand", { sL: [-2.7, 0, -0.35], sR: [-2.7, 0, 0.35], eL: [0, 0, 0], eR: [0, 0, 0] }], [2.4, "flinch"]], walk: [[0, 2.4]], face: [[0, "grin"], [2.4, "shock"]], seed: 11 }, { attach: (r) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.0, 16), new THREE.MeshStandardMaterial({ color: 0x2a2e36, roughness: 0.5 })); p.position.set(0, 1.5, -0.38); r.root.add(p); } })],
    ov: (t) => <Chip t={t} at={2.4} out={3.6} text="BONK" x={1000} y={330} color="#f2c230" /> },
  { at: 377.88, set: "park", light: L.sunset, focus: [-1.0, 0.8, -1], shadow: 5, cam: S([-0.2, 1.5, 1.6], [-1.15, 1.25, -0.6], 34),
    actors: [MAX({ x: -0.8, z: -0.6, yaw: -0.9 }, { keys: [[0, "stand"], [0.2, "handsMouth"]], face: [[0, "grin"]] }), NORA({ x: -1.5, z: -0.5, yaw: 0.9 }, { keys: [[0, "stand"], [0.2, "handsMouth"]], face: [[0, "grin"]] })] },
  // 383.88 older page; 387.90 it's you, from behind, Sept 14
  { at: 383.76, set: "park", light: L.sunset, focus: [-3.4, 0.8, -2.6], shadow: 4, cam: S([-2.6, 1.45, -0.9], [-3.4, 1.0, -2.6], 34),
    actors: [NORA({ x: -3.7, z: -2.45, yaw: 0.4 }, { keys: [[0, "read"]], face: [[0, "smile"]] }, { attach: sketchbookProp }), MAX({ x: -3.05, z: -2.7, yaw: 0.4 }, { keys: [[0, "sit"]], face: [[0, "neutral"]] })],
    ov: (t) => <SketchPage t={t} at={3.0} mode="sept14" /> },
  // 393.52 remember the seat; 396.36 she was saving it; 397.60 for you; 399.28 panicked
  { at: 393.40, set: "lecture", light: L.lecturePM, focus: [0.6, 1.0, -1.6], shadow: 4, sat: 0.6, cam: S([1.0, 1.5, -3.7], [1.1, 1.05, -1.5], 36),
    actors: [NORA(NORALEC, { keys: [[0, "sitDesk", { h: [0, 0.6, 0] }], [3.2, "shockSit"]], face: [[0, "smile"], [3.2, "shock"]], talk: [[5.9, 6.2]] }, { blush: (t) => ramp(t, 3.2) }),
      MAX({ x: 1.6, z: -1.4, y: 0.02, yaw: -PI / 2 - 0.4 }, { keys: [[0, "stand", { h: [0.1, 0, 0] }]], face: [[0, "smile"]] })],
    update: () => {}, ov: (t) => <><MemoryTint />{t > 2.8 && <Callout t={t} at={2.8} x={1160} y={640} lx={1450} ly={430} text="SAVED · FOR MAX" color={PINK} />}</> },
  // 402.16 both too scared to say a fifth word
  { at: 402.04, set: "park", light: L.sunset, focus: [-3.4, 0.8, -2.6], shadow: 4, cam: S([-2.4, 1.3, -1.0], [-3.35, 1.05, -2.6], 30),
    actors: [NORA({ x: -3.7, z: -2.45, yaw: 0.4 }, { keys: [[0, "sit"]], face: [[0, "smile"]] }, { blush: () => 0.6 }), MAX({ x: -3.05, z: -2.7, yaw: 0.4 }, { keys: [[0, "sit"]], face: [[0, "grin"]] }, { blush: () => 0.6 })] },
  // 407.00 she takes your hand; 410.78 no hiding; 412.40 stop trying
  { at: 406.88, set: "park", light: L.sunset, focus: [-3.4, 0.6, -2.6], shadow: 4, cam: D([-2.7, 0.9, -1.6], [-2.8, 0.85, -1.75], [-3.4, 0.6, -2.55], 28),
    actors: [NORA({ x: -3.7, z: -2.45, yaw: 0.4 }, { keys: [[0, "sit"], [1.0, "sit", { sR: [-0.4, 0, -0.35], eR: [-0.4, 0, 0] }]], face: [[0, "smile"]] }), MAX({ x: -3.05, z: -2.7, yaw: 0.4 }, { keys: [[0, "sit"], [1.0, "sit", { sL: [-0.4, 0, 0.35], eL: [-0.4, 0, 0] }]], face: [[0, "awe"], [3.6, "smile"]] }, { blush: (t) => ramp(t, 1.4) })],
    hudPulse: (t) => ramp(t, 1.2) * (0.6 + 0.4 * Math.sin(t * 8)), ov: (t) => <HeartPulse t={t} at={1.4} x={960} y={460} bpm={130} /> },

  // ============ THE ROOFTOP (10:30 PM)
  // 415.08 show her the stone; 418.54 warm; 420.54 alive
  { at: 414.96, set: "rooftop", light: L.roof, focus: [0, 0.8, -1.5], shadow: 5, cam: D([0.2, 1.4, 2.4], [0.15, 1.35, 1.9], [0, 1.0, -1.5], 36),
    actors: [MAX(MAXROOF, { keys: [[0, "sit"]], face: [[0, "smile"]] }), NORA(NORAROOF, { keys: [[0, "sit"], [1.4, "holdLetterSit"]], face: [[0, "awe"]], talk: [[3.6, 5.4]] }, { attach: stoneProp("R", 1) })],
    ov: (t) => <ChapterTag text="10:30 PM" sub="ROOFTOP" t={t} align="right" /> },
  // 422.58 new power every night; 425.82 lies; 427.96 smartest
  { at: 422.46, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: S([0.6, 1.35, 0.2], [-0.3, 1.15, -1.5], 30),
    actors: [MAX(MAXROOF, { keys: [[0, "sit", { h: [0, 0.4, 0] }]], talk: [[0.2, 8.6]], face: [[0, "neutral"], [4.0, "smug"]] })],
    ov: (t) => <><Chip t={t} at={3.4} out={5.4} text="LAST WEEK: LIES" x={1250} y={280} color="#ff4a3d" /><Chip t={t} at={5.6} text="BEFORE: IQ ∞" x={1250} y={360} color="#E8B04A" /></> },
  // 431.68 "so tonight, your power is me?" 435.56 no good answer
  { at: 431.56, set: "rooftop", light: L.roof, focus: [0.3, 1.0, -1.5], shadow: 3, cam: D([-0.55, 1.35, 0.1], [-0.45, 1.34, 0.0], [0.32, 1.12, -1.5], 28),
    actors: [NORA({ ...NORAROOF, yaw: -0.4 }, { keys: [[0, "sit"]], talk: [[0.2, 2.8]], face: [[0, "smug"]] }, { blush: () => 0.5 })] },
  { at: 435.44, set: "rooftop", light: L.roof, focus: [0, 1.0, -1.5], shadow: 3, cam: S([0.0, 1.3, 1.2], [0.0, 1.1, -1.5], 32),
    actors: [MAX({ ...MAXROOF, yaw: 0.4 }, { keys: [[0, "sit", { h: [0.2, 0, 0] }]], face: [[0, "grin"]] }, { blush: () => 1 }), NORA({ ...NORAROOF, yaw: -0.4 }, { keys: [[0, "sit"]], face: [[0, "smile"]] }, { blush: () => 0.7 })] },

  // ============ TWIST: SOMEONE ELSE (10:47 PM)
  // 438.56 something happens
  { at: 438.44, set: "rooftop", light: L.roof, focus: [0, 0.8, -1.5], shadow: 5, cam: D([2.4, 2.6, 3.4], [2.0, 2.4, 2.9], [0, 0.9, -1.8], 44),
    actors: [MAX(MAXROOF, { keys: [[0, "sit"], [3.6, "shockSit"]], face: [[0, "smile"], [3.6, "shock"]] }), NORA(NORAROOF, { keys: [[0, "sit"]], face: [[0, "smile"]] })],
    ov: (t) => <ChapterTag text="10:47 PM" sub="T-01:13:00" t={t} align="right" /> },
  // 443.30 sand; 445.24 hot sand under your hands; 447.46 in December (flash to desert)
  { at: 443.18, macro: true, set: "desert", light: L.desertHot, focus: [0, 0.4, 8], shadow: 4, cam: D([0.0, 0.9 + duneY(0, 9.4), 9.4], [0.0, 0.8 + duneY(0, 9.2), 9.2], [0, 0.2 + duneY(0, 8.3), 8.3], 34),
    actors: [MAX(dz(0, 8, 0), { keys: [[0, "sitFloor", { sL: [-0.9, 0, 0.2], sR: [-0.9, 0, -0.2], eL: [-0.4, 0, 0], eR: [-0.4, 0, 0] }]], face: [[0, "shock"]] })],
    update: (h) => { desertNoPin(h); h.moon.visible = false; }, noHud: true, ov: (t) => <div style={{ position: "absolute", inset: 0, background: "rgba(255,170,90,.18)", opacity: 0.5 + 0.5 * Math.sin(t * 3) }} /> },
  { at: 447.34, macro: true, set: "rooftop", light: L.roof, focus: [-0.3, 0.6, -1.5], shadow: 3, cam: D([0.2, 0.95, -0.3], [0.1, 0.92, -0.45], [-0.3, 0.55, -1.4], 30),
    actors: [MAX(MAXROOF, { keys: [[0, "sit", { sL: [-0.6, 0, 0.2], sR: [-0.6, 0, -0.2], eL: [-0.8, 0, 0], eR: [-0.8, 0, 0], h: [0.4, 0, 0] }]], face: [[0, "shock"]] })] },
  // 449.36 knee aches; 451.74 heartbeat not yours; 454.62 slower. deeper.
  { at: 449.24, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: S([0.5, 1.3, 0.3], [-0.3, 1.0, -1.5], 30),
    actors: [MAX(MAXROOF, { keys: [[0, "sit", { sR: [-0.6, 0, 0.3], eR: [-0.6, 0, 0], h: [0.3, 0, 0] }], [2.6, "sit", { sR: [-0.9, 0, -0.3], eR: [-2.2, 0, 0] }]], face: [[0, "worried"], [2.6, "shock"]] })],
    ov: (t) => <HeartPulse t={t} at={2.6} x={1400} y={430} bpm={52} color="#e8d9a8" /> },
  // 456.94 Nora didn't feel it; 458.16 isn't you; 460.32 coming to you
  { at: 456.82, set: "rooftop", light: L.roof, focus: [0.3, 1.0, -1.5], shadow: 3, cam: D([-0.55, 1.35, 0.1], [-0.45, 1.34, 0.0], [0.32, 1.12, -1.5], 28),
    actors: [NORA({ ...NORAROOF, yaw: -0.5 }, { keys: [[0, "sit"]], talk: [[0.2, 1.4]], face: [[0, "worried"]] })] },
  // 462.54 a second bar appears; 466.08 three percent
  { at: 462.42, set: "rooftop", light: L.roof, focus: [0, 1.0, -1.5], shadow: 4, cam: D([0.0, 1.3, 1.6], [0.0, 1.3, 1.2], [0.0, 1.05, -1.5], 34),
    actors: [MAX(MAXROOF, { keys: [[0, "sit"]], face: [[0, "awe"]], look: () => [-0.3, 0.2] }), NORA({ ...NORAROOF, yaw: -0.5 }, { keys: [[0, "sit"]], face: [[0, "worried"]] })],
    ov: (t) => <Callout t={t} at={0.4} x={560} y={300} lx={900} ly={420} text="???" color="#e8d9a8" /> },
  // 468.68 doesn't link you to one person; 471.24 everyone who ever held it
  { at: 468.56, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: D([0.0, 1.5, -0.6], [-0.05, 1.48, -0.75], [-0.3, 0.95, -1.45], 30),
    actors: [MAX(MAXROOF, { keys: [[0, "write"]], write: [[0.4, 5.0]], face: [[0, "focus"]] })],
    ov: (t) => <RuleStamp t={t} at={0.2} text="RULE 2: I FEEL NOTHING OF HERS" strike={1.2} /> },
  { at: 471.12, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: S([0.6, 1.35, 0.2], [-0.3, 1.1, -1.5], 30),
    actors: [MAX(MAXROOF, { keys: [[0, "sit"]], face: [[0, "awe"]] })], ov: (t) => <BigText t={t} at={0.4} out={3.9} text="EVERYONE WHO EVER HELD IT" size={78} color="#e8d9a8" y={250} /> },
  // 475.16 Nora held it yesterday; 476.32 somebody else, long ago
  { at: 475.04, set: "lecture", light: L.lecturePM, focus: [0.9, 0.6, -1.5], shadow: 4, sat: 0.6, cam: S([1.5, 1.75, -0.45], [0.9, 1.0, -1.7], 36),
    actors: [NORA({ x: 0.9, z: -1.75, y: 0.02, yaw: 0.2 }, { keys: [[0, "reachStand"]], face: [[0, "smile"]] }, { attach: stoneProp("R", 0.3) })], ov: () => <MemoryTint /> },
  { at: 476.20, set: "desert", light: L.desert, focus: [5, 1, -6], shadow: 10, sat: 0.6, cam: D([2.4, 1.7 + duneY(2.4, 0), 0], [2.7, 1.8 + duneY(2.7, 0.8), 0.8], [5, duneY(5, -6) + 0.8, -6], 36),
    update: (h) => { desertNoPin(h); h.truck.visible = true; h.truck.position.set(5, duneY(5, -6), -6); h.truck.rotation.y = 0.5; }, ov: () => <MemoryTint /> },

  // ============ DAD
  // 481.13 someone is holding the other half
  { at: 481.01, set: "desert", light: L.desert, focus: [5, 1, -6], shadow: 8, cam: D([2.2, 1.6 + duneY(2.2, -1.5), -1.5], [2.6, 1.5 + duneY(2.6, -2.0), -2.0], [5, duneY(5, -6) + 0.9, -6], 34),
    actors: [who("dad", dadFar, { x: 5.35, z: -5.3, yaw: 0.5 + PI, y: duneY(5, -6) + 0.1 }, { keys: [[0, "sit", { h: [0.3, 0, 0] }]], face: [[0, "sad"]], seed: 17 }, { attach: stoneProp("R", 0.9) })],
    update: (h) => { desertNoPin(h); h.truck.visible = true; h.truck.position.set(5, duneY(5, -6), -6); h.truck.rotation.y = 0.5 + PI; h.lantern.intensity = 3; }, noHud: false },
  // 484.57 both ways; 486.51 you feel him; 487.53 he feels you
  { at: 484.45, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: D([0.5, 1.3, 0.3], [0.45, 1.3, 0.2], [-0.3, 1.1, -1.5], 30),
    actors: [MAX(MAXROOF, { keys: [[0, "sit", { sR: [-0.9, 0, -0.3], eR: [-2.2, 0, 0] }]], face: [[0, "awe"]] }, { attach: stoneProp("L", 1) })],
    ov: (t) => <><HeartPulse t={t} at={0} x={1300} y={420} bpm={90} /><HeartPulse t={t} at={0.3} x={1560} y={420} bpm={52} color="#e8d9a8" /></> },
  // 489.67 his heart jumps too; 492.01 breathe
  { at: 489.55, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: D([-0.95, 1.35, 0.2], [-0.85, 1.34, 0.1], [-0.3, 1.15, -1.5], 28),
    actors: [MAX(MAXROOF, { keys: [[0, "sit", { h: [0, 0.2, 0] }]], face: [[0, "sleep"]] })],
    ov: (t) => <><HeartPulse t={t} at={0} x={1260} y={420} bpm={t < 2.3 ? 120 : 60} /><HeartPulse t={t} at={0} x={1520} y={420} bpm={t < 2.6 ? 120 : 60} color="#e8d9a8" /></> },
  // 494.61 you whisper it. "Dad?"
  { at: 494.49, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 2, cam: D([-0.15, 1.32, -0.6], [-0.18, 1.32, -0.68], [-0.3, 1.22, -1.5], 26),
    actors: [MAX(MAXROOF, { keys: [[0, "sit", { h: [0.1, 0, 0] }]], talk: [[2.3, 2.9]], face: [[0, "awe"]] })] },
  // 498.11 the other heartbeat stops; 499.55 one full second; 502.83 then it races
  { at: 497.99, set: "desert", light: L.desert, focus: [5, 1, -6], shadow: 8, cam: D([4.0, 1.4 + duneY(4.0, -3.8), -3.8], [4.2, 1.38 + duneY(4.2, -4.1), -4.1], [5.3, duneY(5, -6) + 1.25, -5.3], 30),
    actors: [who("dad", dadFar, { x: 5.35, z: -5.3, yaw: 0.5 + PI, y: duneY(5, -6) + 0.1 }, { keys: [[0, "sit", { h: [0.3, 0, 0] }], [1.2, "sit", { h: [-0.2, 0.3, 0] }]], face: [[0, "sad"], [1.2, "shock"]], seed: 17 }, { attach: stoneProp("R", 0.9) })],
    update: (h) => { desertNoPin(h); h.truck.visible = true; h.truck.position.set(5, duneY(5, -6), -6); h.truck.rotation.y = 0.5 + PI; h.lantern.intensity = 3; },
    ov: (t) => <HeartPulse t={t} at={t < 1.6 ? 99 : 1.6} x={1500} y={420} bpm={t < 4.8 ? 0.001 : 170} color="#e8d9a8" /> },
  // 506.23 you know who it is; 508.17 never known anything more
  { at: 506.11, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 2, cam: D([-0.15, 1.32, -0.55], [-0.17, 1.32, -0.65], [-0.3, 1.22, -1.5], 24),
    actors: [MAX(MAXROOF, { keys: [[0, "sit", { h: [0.05, 0, 0] }]], face: [[0, "awe"], [2.4, "sad"]] })] },
  // 511.07 his hands holding something; 517.89 a photo; 519.21 thumb
  { at: 510.95, macro: true, set: "rooftop", light: L.roof, focus: [-0.3, 0.6, -1.5], shadow: 3, cam: D([0.1, 0.95, -0.4], [0.05, 0.92, -0.5], [-0.3, 0.6, -1.4], 30),
    actors: [MAX(MAXROOF, { keys: [[0, "sit", { sL: [-0.6, 0, 0.3], sR: [-0.6, 0, -0.3], eL: [-1.0, 0, 0], eR: [-1.0, 0, 0], h: [0.45, 0, 0] }]], face: [[0, "focus"]] })] },
  { at: 517.77, macro: true, set: "rooftop", light: L.roof, focus: [0, 1, 0], shadow: 2, cam: S([0, 1.3, 2], [0, 1, -1], 30), ov: (t) => <PhotoInsert t={t} at={0} />, noHud: true },
  // 524.13 feel what he feels; 526.53 sure it'd be anger; 530.11 it isn't; 531.41 just sorry
  { at: 524.01, set: "desert", light: L.desert, focus: [5, 1, -6], shadow: 8, cam: D([3.2, 2.6 + duneY(3.2, 1.0), 1.0], [3.0, 2.5 + duneY(3.0, 1.6), 1.6], [5.2, duneY(5, -6) + 1.0, -5.6], 34),
    actors: [who("dad", dadFar, { x: 5.35, z: -5.3, yaw: 0.5 + PI, y: duneY(5, -6) + 0.1 }, { keys: [[0, "sit", { h: [0.45, 0, 0] }]], face: [[0, "sad"]], seed: 17 })],
    update: (h) => { desertNoPin(h); h.truck.visible = true; h.truck.position.set(5, duneY(5, -6), -6); h.truck.rotation.y = 0.5 + PI; h.lantern.intensity = 3; } },
  { at: 529.99, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 2, cam: D([-0.15, 1.32, -0.55], [-0.17, 1.32, -0.65], [-0.3, 1.22, -1.5], 24),
    actors: [MAX(MAXROOF, { keys: [[0, "sit", { h: [0.05, 0, 0] }]], face: [[0, "sad"]] })], ov: (t) => <BigText t={t} at={1.5} out={4.2} text="sorry." size={120} color="#e8d9a8" y={260} /> },
  // 534.37 whatever your mom did; 537.63 he misses you both
  { at: 534.25, set: "rooftop", light: L.roof, focus: [0, 1.0, -1.5], shadow: 3, cam: S([0.0, 1.3, 1.2], [0.0, 1.1, -1.5], 32),
    actors: [MAX({ ...MAXROOF, yaw: 0.25 }, { keys: [[0, "sit"]], face: [[0, "sad"], [3.4, "smile"]] }), NORA({ ...NORAROOF, yaw: -0.4 }, { keys: [[0, "sit", { sR: [-0.9, 0, 0.6], eR: [-0.5, 0, 0] }]], face: [[0, "sad"], [3.4, "smile"]] })] },
  // 539.89 text Mom; 545.55 Mom reads it three times
  { at: 539.77, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: D([0.0, 1.5, -0.5], [-0.05, 1.48, -0.65], [-0.3, 0.95, -1.45], 30),
    actors: [MAX(MAXROOF, { keys: [[0, "phone"]], face: [[0, "smile"]] }, { attach: phoneProp })], ov: (t) => <PhoneText t={t} at={0.4} from="To: Mom" text="I'm not mad. We'll talk tomorrow. Love you." mine /> },
  { at: 545.43, set: "kitchen", light: L.kitchenNight, focus: [-0.45, 0.8, -0.4], shadow: 4, cam: D([1.2, 1.42, 0.1], [1.05, 1.4, 0.05], [-0.45, 1.3, -0.42], 32),
    actors: [who("mom", CAST.mom, MOMKIT, { keys: [[0, "phone"], [2.0, "handsMouth"]], face: [[0, "neutral"], [2.0, "sad"]], seed: 5 }, { attach: phoneProp })], update: (h) => nightKitchen(h) },

  // ============ ELEVEN FIFTY NINE
  // 549.75 Nora's bar flickers; 553.89 one minute left
  { at: 549.63, set: "rooftop", light: L.roof, focus: [0.3, 1.0, -1.5], shadow: 3, cam: D([-0.55, 1.35, 0.1], [-0.45, 1.34, 0.0], [0.32, 1.12, -1.5], 28),
    actors: [NORA({ ...NORAROOF, yaw: -0.5 }, { keys: [[0, "sit"]], talk: [[0.6, 2.4]], face: [[0, "sad"]] })], ov: (t) => <ChapterTag text="11:59 PM" sub="T-00:01:00" t={t} align="right" /> },
  { at: 553.77, set: "rooftop", light: L.roof, focus: [0, 0.8, -1.5], shadow: 5, cam: D([1.8, 2.2, 2.8], [1.5, 2.0, 2.4], [0, 0.9, -1.6], 40),
    actors: [MAX({ ...MAXROOF, yaw: 0.4 }, { keys: [[0, "sit"]], face: [[0, "worried"]] }), NORA({ ...NORAROOF, yaw: -0.4 }, { keys: [[0, "sit"]], face: [[0, "sad"]] })] },
  // 560.61 so you say it; 563.33 she feels how scared you are
  { at: 560.49, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: D([0.55, 1.35, 0.05], [0.45, 1.34, -0.05], [-0.3, 1.15, -1.5], 28),
    actors: [MAX({ ...MAXROOF, yaw: 0.5 }, { keys: [[0, "sit"]], face: [[0, "worried"]] }, { blush: () => 1 })], ov: (t) => <HeartPulse t={t} at={2.6} x={1380} y={430} bpm={160} /> },
  // 566.99 "Do you want to get coffee?" … 570.39 "not to burn my tongue"
  { at: 566.87, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: D([0.55, 1.35, 0.05], [0.5, 1.34, -0.1], [-0.3, 1.18, -1.5], 26),
    actors: [MAX({ ...MAXROOF, yaw: 0.5 }, { keys: [[0, "sit"]], talk: [[0.1, 1.4], [1.7, 2.3], [2.5, 3.2], [3.5, 5.4]], face: [[0, "worried"], [3.5, "smile"]] }, { blush: () => 1 })] },
  // 573.15 "more than four words"; 575.81 yes
  { at: 573.03, set: "rooftop", light: L.roof, focus: [0.3, 1.0, -1.5], shadow: 3, cam: D([-0.55, 1.35, 0.1], [-0.48, 1.34, 0.02], [0.32, 1.14, -1.5], 26),
    actors: [NORA({ ...NORAROOF, yaw: -0.5 }, { keys: [[0, "sit"]], talk: [[0.2, 1.6], [2.9, 3.3]], face: [[0, "smug"], [2.8, "grin"]] }, { blush: () => 0.9 })],
    ov: (t) => <BigText t={t} at={2.9} out={4.6} text="YES." size={170} color={PINK} y={240} /> },

  // ============ STINGER
  // 577.71 midnight: Nora's bar drops to zero; 581.35 the other one doesn't
  { at: 577.59, set: "rooftop", light: L.roof, focus: [0, 0.8, -1.5], shadow: 5, cam: D([0.0, 1.5, 2.4], [0.0, 1.65, 3.0], [0, 0.9, -1.6], 40),
    actors: [MAX({ ...MAXROOF, yaw: 0.3 }, { keys: [[0, "sit"]], face: [[0, "smile"], [3.8, "awe"]] }), NORA({ ...NORAROOF, yaw: -0.3 }, { keys: [[0, "sit", { sR: [-0.4, 0, -0.35], eR: [-0.4, 0, 0] }]], face: [[0, "smile"]] })],
    ov: (t) => <ChapterTag text="12:00 AM" sub="LINK ENDED" t={t} align="right" /> },
  // 583.25 phone buzzes; 585.07 the text
  { at: 583.13, set: "rooftop", light: L.roof, focus: [-0.3, 1.0, -1.5], shadow: 3, cam: D([0.0, 1.5, -0.5], [-0.05, 1.48, -0.65], [-0.3, 0.95, -1.45], 30),
    actors: [MAX(MAXROOF, { keys: [[0, "phone"]], face: [[0, "shock"], [4.0, "awe"]] }, { attach: both(phoneProp, stoneProp("L", 1)) })],
    ov: (t) => <PhoneText t={t} at={1.8} from="Unknown · D" text="I felt your heart jump just now. Whoever she is, she's lucky. — D" /> },
  // 591.05 CTA + end card
  { at: 590.93, set: "studio", light: L.studio, focus: [0, 0.5, 0], shadow: 4, cam: S([0, 1.15, 4.8], [0, 1.0, 0], 32),
    actors: [MAX({ x: -1.35, z: 0, yaw: 0.35 }, { keys: [[0, "stand"], [0.8, "wave"], [3.2, "stand"]], face: [[0, "smile"]] }, { attach: stoneProp("L", 0.8) }), NORA({ x: -0.55, z: 0.1, yaw: -0.2 }, { keys: [[0, "stand"], [1.2, "wave"], [3.4, "stand"]], face: [[0, "smile"]] }, { attach: sketchbookProp })],
    ov: (t) => <EndCard t={t} />, noHud: true },
];

export const END = 606.65;
export const SHOTS: ShotDef[] = SHOTS_RAW;
export const CUTS: number[] = [...SHOTS_RAW.map((s) => s.at ?? 0), END];

/** thumbnail: split face. Max stubbing his toe | Nora grabbing her foot */
export const THUMB_L: ShotDef = SHOTS_RAW[13];
void Callout; void PINK; void clamp01;

/** thumbnail: split close-ups. Left: Max mid-flinch (toe). Right: Nora, same flinch, same instant. */
export const THUMB: ShotDef = {
  at: 0, set: "bedroom", light: L.bedMorning, focus: [-1.2, 1.2, -0.3], shadow: 4, macro: true,
  cam: S([0.75, 1.5, 0.35], [-1.2, 1.32, -0.3], 30),
  actors: [MAX({ x: -1.2, z: -0.3, yaw: PI / 2 + 0.25 }, { keys: [[0, "flinch"]], face: [[0, "shock"]] })],
  splitLabels: ["", ""],
  split: { at: 0, set: "kitchen", light: L.kitchenAM, focus: [-0.45, 1.0, -0.4], shadow: 4, macro: true, cam: S([1.5, 1.6, 0.0], [-0.45, 1.35, -0.4], 30),
    actors: [NORA(NORAKIT, { keys: [[0, "flinch"]], face: [[0, "shock"]] })], update: noEnvelope },
};
