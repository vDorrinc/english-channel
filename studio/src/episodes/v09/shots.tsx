/**
 * Video 09: "What If You Were Reborn as Your Own Grandchild With Every Memory?"
 * Shot list timed to studio/public/episodes/video09/words.json (sentence starts − 0.12 s).
 * New: hospital / nursery / hallway sets, Grandpa Max (79), Baby Max, the ghost "inside view" MAX.
 */
import React from "react";
import * as THREE from "three";
import { Cam, handheld, type CamPreset } from "../../lib/camera/rig";
import { LIGHTS, type LightPreset } from "../../lib/lighting/presets";
import { walkPath } from "../../lib/max/MaxActor";
import { smoothstep, clamp01 } from "../../lib/util/random";
import { type SetName, glow } from "../v04/sets";
import { buildMaxV4, CAST, type Rig } from "../v04/people";
import type { Perf, Pose } from "../v04/anim";
import * as T from "../v04/tex";
import { ChapterTag, BigText, Callout } from "../v04/overlays";
import { NameCard6, PhoneText, QuoteCard, MemoryTint } from "../v06/overlays";
import { buildGrandpa, buildGrandpaNoCane, buildBaby, buildGhostMax, buildJune, buildSam, buildNurse } from "./people";
import { Bracelet, Morse, Tag, BabyBlur, EndCard9 } from "./overlays";

type V3 = [number, number, number];
type At = { x: number; z: number; yaw: number; y?: number };
export type ActorSpec = { id: string; build: () => Rig; at: At | ((t: number) => At); perf: Perf; attach?: (rig: Rig) => void };
export type ShotDef = {
  at?: number; set: SetName; light: LightPreset; focus?: V3; shadow?: number; cam: CamPreset; actors?: ActorSpec[];
  update?: (h: Record<string, any>, t: number, dur: number) => void;
  ov?: (t: number, dur: number) => React.ReactNode; sat?: number;
  noHud?: boolean; hudPulse?: (t: number) => number; macro?: boolean;
  /** ghost MAX shot: amber edge + "INSIDE MAX'S HEAD" tag */ inside?: boolean;
  /** memory / flashback: warm tint */ memory?: boolean;
};

// ------------------------------------------------------------------ lights
const L: Record<string, LightPreset> = {
  hosp: { sky: 0xe8eef2, hemi: { sky: 0xffffff, ground: 0xa8b0b8, intensity: 1.0 }, key: { color: 0xfff4e6, intensity: 1.7, dir: [1.5, 3.5, 2], shadow: true }, fill: { color: 0xdfe8ff, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffd8b0, intensity: 1.0, dir: [0, 2, -5] }, exposure: 1.0 },
  hospDusk: { sky: 0xe0c8b8, hemi: { sky: 0xffe8d8, ground: 0x8a7a80, intensity: 0.85 }, key: { color: 0xffc890, intensity: 1.8, dir: [0.4, 1.6, -3], shadow: true }, fill: { color: 0xb8c8f0, intensity: 0.5, dir: [-4, 2, 3] }, rim: { color: 0xffa870, intensity: 1.3, dir: [0, 2, -5] }, exposure: 1.0 },
  nurseryEve: { sky: 0x2a3450, hemi: { sky: 0xffe0c0, ground: 0x4a3a30, intensity: 0.7 }, key: { color: 0xffc890, intensity: 1.6, dir: [-2, 2.5, 1.5], shadow: true }, fill: { color: 0x8aa0d8, intensity: 0.45, dir: [4, 2, 3] }, rim: { color: 0xffb870, intensity: 1.0, dir: [2, 3, -5] }, exposure: 1.05 },
  nurseryNight: { sky: 0x0a0e1a, hemi: { sky: 0x3a4a7a, ground: 0x14100c, intensity: 0.45 }, key: { color: 0xffb870, intensity: 1.3, dir: [-2.5, 1.6, -0.5], shadow: true }, fill: { color: 0x5a6aa8, intensity: 0.4, dir: [4, 2, 3] }, rim: { color: 0x8fa8ff, intensity: 1.0, dir: [2, 3, -5] }, exposure: 1.1 },
  hall: { sky: 0x2a2018, hemi: { sky: 0xffe0b8, ground: 0x3a2a20, intensity: 0.55 }, key: { color: 0xffd8a0, intensity: 1.4, dir: [-2, 2, 3], shadow: true }, fill: { color: 0x8a90c0, intensity: 0.3, dir: [4, 2, 3] }, rim: { color: 0xffc080, intensity: 0.8, dir: [1, 3, -5] }, exposure: 1.0 },
  bedNight: { sky: 0x070b16, hemi: { sky: 0x3a4a7a, ground: 0x0a0a12, intensity: 0.6 }, key: { color: 0x8fa8ff, intensity: 1.1, dir: [0.6, 1.4, -1.2], shadow: true }, fill: { color: 0x6a80c0, intensity: 0.75, dir: [3, 2, 4] }, rim: { color: 0xffa060, intensity: 1.2, dir: [-2, 3, -5] }, exposure: 1.15 },
  bedMorning: { sky: 0xffe6c0, hemi: { sky: 0xfff0dc, ground: 0x8a7a6a, intensity: 0.9 }, key: { color: 0xffe0b0, intensity: 1.8, dir: [0.6, 1.4, -1.2], shadow: true }, fill: { color: 0xcfe0ff, intensity: 0.5, dir: [3, 2, 4] }, rim: { color: 0xffd9a0, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.0 },
  memory: { sky: 0xffe0b0, hemi: { sky: 0xfff0d0, ground: 0x8a6a4a, intensity: 1.1 }, key: { color: 0xffd090, intensity: 2.2, dir: [0.8, 2.2, -2.2], shadow: true }, fill: { color: 0xffe0c0, intensity: 0.6, dir: [-4, 2, 3] }, rim: { color: 0xffd090, intensity: 1.2, dir: [-2, 3, -5] }, exposure: 1.1 },
  kitchenNight: { sky: 0x0a0e1a, hemi: { sky: 0x4a5a8a, ground: 0x1a1410, intensity: 0.45 }, key: { color: 0xffc890, intensity: 1.6, dir: [0.2, 3, 0.6], shadow: true }, fill: { color: 0x5a6aa0, intensity: 0.4, dir: [-4, 2, 3] }, rim: { color: 0x7f96d8, intensity: 1.0, dir: [-2, 3, -5] }, exposure: 1.05 },
  garage: { sky: 0x1a1410, hemi: { sky: 0xffe0b0, ground: 0x2a2018, intensity: 0.5 }, key: { color: 0xffd090, intensity: 2.0, dir: [0.3, 3, 1], shadow: true }, fill: { color: 0x6a7ab0, intensity: 0.35, dir: [-4, 2, 3] }, rim: { color: 0xffb060, intensity: 0.9, dir: [-2, 3, -5] }, exposure: 1.05 },
  studio: LIGHTS.studio,
};

// ------------------------------------------------------------------ helpers
const PI = Math.PI;
const MAX = (at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id: "max", build: buildMaxV4, at, perf, ...extra });
const GHOST = (at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id: "ghost", build: buildGhostMax, at, perf: { seed: 3, ...perf }, ...extra });
const GP = (at: ActorSpec["at"], perf: Perf, cane = false, extra?: Partial<ActorSpec>): ActorSpec => ({ id: cane ? "gpc" : "gp", build: cane ? buildGrandpa : buildGrandpaNoCane, at, perf: { seed: 11, ...perf }, ...extra });
const BABY = (at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id: "baby", build: buildBaby, at, perf: { seed: 5, noBreath: false, ...perf }, ...extra });
const JUNE = (at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id: "june", build: buildJune, at, perf: { seed: 7, ...perf }, ...extra });
const SAM = (at: ActorSpec["at"], perf: Perf): ActorSpec => ({ id: "sam", build: buildSam, at, perf: { seed: 13, ...perf } });
const NURSE = (at: ActorSpec["at"], perf: Perf, extra?: Partial<ActorSpec>): ActorSpec => ({ id: "nurse", build: buildNurse, at, perf: { seed: 9, ...perf }, ...extra });
const who = (id: string, build: () => Rig, at: ActorSpec["at"], perf: Perf): ActorSpec => ({ id, build, at, perf });
const S = (pos: V3, look: V3, fov = 36) => Cam.static(pos, look, fov);
const D = (from: V3, to: V3, look: V3, fov = 36, lookTo?: V3) => Cam.dolly(from, to, look, { fov, lookTo, ease: "smooth" });
const HH = (c: CamPreset, a = 0.01, seed = 3) => handheld(c, a, seed);
function walker(points: [number, number][], t0: number, finalYaw?: number, speed = 1.1) { const p = walkPath(points, t0, speed, finalYaw); return (t: number) => ({ ...p.mover(t) }); }
const ramp = (t: number, a: number, d = 0.4) => smoothstep((t - a) / d);

// poses
const LIE: Partial<Pose> = { rx: -PI / 2 };
const CRADLE: Partial<Pose> = { sL: [-0.95, 0, 0.55], sR: [-0.95, 0, -0.55], eL: [-1.25, 0, 0], eR: [-1.25, 0, 0], h: [0.35, 0, 0] };
const CRADLE_SIT: Partial<Pose> = { ...CRADLE, hL: [-1.5, 0, -0.05], hR: [-1.5, 0, 0.05], kL: [1.45, 0, 0], kR: [1.45, 0, 0], y: -0.21 };
const STOOP: Partial<Pose> = { rx: 0.07, h: [0.06, 0, 0] };
const LEAN_SIT: Partial<Pose> = { hL: [-1.5, 0, -0.05], hR: [-1.5, 0, 0.05], kL: [1.45, 0, 0], kR: [1.45, 0, 0], y: -0.21, rx: 0.3, h: [0.15, 0, 0], sL: [-0.6, 0, 0.1], sR: [-0.6, 0, -0.1], eL: [-0.9, 0, 0], eR: [-0.9, 0, 0] };
/** baby lying in a holder's arms: holder at (x,z) facing yaw Y, chest height y */
const held = (x: number, z: number, Y: number, y = 1.0): At => ({ x: x + Math.sin(Y) * 0.3 + Math.cos(Y) * 0.28, z: z + Math.cos(Y) * 0.3 - Math.sin(Y) * 0.28, yaw: Y + PI / 2, y });
const babyLie = (face: Perf["face"] = [[0, "neutral"]], extra: Partial<Perf> = {}): Perf => ({ keys: [[0, "stand", LIE]], face, ...extra });

// props
const bottleProp = (rig: Rig) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0xf6f1e7, transparent: true, opacity: 0.85, roughness: 0.2 })); const n = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0xe8b04a })); n.position.y = 0.095; g.add(b, n); g.position.set(0, -0.12, 0.06); g.rotation.x = 1.2; rig.armR.wr.add(g); };
const phoneProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })); m.position.set(0, -0.12, 0.03); m.rotation.x = 0.2; rig.armR.wr.add(m); };
const speakerProp = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.1), new THREE.MeshStandardMaterial({ color: 0x2a2e36, roughness: 0.5 })); m.position.set(0, -0.13, 0.05); rig.armR.wr.add(m); };
const amberStone = (side: "L" | "R" = "R", k = 1) => (rig: Rig) => {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 1), new THREE.MeshStandardMaterial({ color: 0xffb060, emissive: 0xff8a20, emissiveIntensity: 0.6 * k, roughness: 0.5, flatShading: true })); s.scale.set(1.2, 0.7, 1);
  g.add(s, glow(0xffa040, 0.35, 0.7 * k)); g.add(new THREE.PointLight(0xff9a3a, 1.2 * k, 1.6, 1.8));
  g.position.set(0, -0.12, 0.06); (side === "R" ? rig.armR.wr : rig.armL.wr).add(g);
};
const hotStone = (h: Record<string, any>, k = 1) => { h.stone.material.color.setHex(0xffb060); h.stoneLight.intensity = 0.6 + 2.6 * k; h.stoneGlow.material.opacity = 0.5 + 0.45 * k; h.stoneGlow.scale.setScalar(0.45 + 0.4 * k); };
const drones = (h: Record<string, any>, t: number) => { h.drones.forEach((d: THREE.Group, i: number) => { const u = ((t * 0.25 + i * 0.27) % 1); d.position.set(-1.4 + u * 3.6, 1.35 + i * 0.22 + 0.04 * Math.sin(t * 2 + i), -3.2 - i * 0.4); }); };
const nightKitchen = (h: Record<string, any>) => { h.winMat.color.setHex(0x141c34); h.winGlow.material.opacity = 0.05; h.sun.intensity = 0; h.envelope.visible = false; };
const noEnvelope = (h: Record<string, any>) => { h.envelope.visible = false; };
const snowFall = (h: Record<string, any>, t: number) => { h.snow.forEach((s: THREE.Sprite) => { const [a, b] = s.userData.p; s.position.y = 2.1 - ((t * (0.12 + 0.1 * b) + a) % 1) * 1.1; s.position.x = 1.45 + a * 0.9 + 0.03 * Math.sin(t + b * 6); }); };
const lampLow = (h: Record<string, any>) => { h.lamp.intensity = 1.6; };

// marks
const CART: At = { x: 0.2, z: -0.66, y: 0.77, yaw: 0 };      // baby in the hospital bassinet
const GHOSTCART: At = { x: 0.2, z: -0.95, y: 0.2, yaw: 0 };  // ghost MAX squeezed into the bassinet
const CRIB: At = { x: 0.3, z: -1.4, y: 0.6, yaw: PI / 2 };    // baby in the nursery crib (head toward -x)
const GPCHAIR: At = { x: 0.95, z: -0.75, yaw: -2.0 };          // Grandpa in the armchair, facing the crib
const GPCRIB: At = { x: 0.05, z: -0.6, yaw: PI };              // Grandpa standing at the crib
const JUNEH: At = { x: -0.9, z: -0.2, yaw: 0.35 };             // June standing in the hospital room
const NURSEH: At = { x: 0.9, z: -0.3, yaw: -0.5 };
const MAXBED: At = { x: -1.7, z: -1.05, yaw: PI / 2 };
const MAXLIE: At = { x: -2.3, z: -0.45, y: 0.6, yaw: 0 };

// camera targets
const babyCam = (x = 0.2, z = -1.1, y = 0.82): V3 => [x, y, z];
const TOPDOWN = (fov = 28) => S([0.2, 1.8, -0.62], babyCam(), fov);

// ------------------------------------------------------------------ the shots
const SHOTS_RAW: ShotDef[] = [
  // ============ HOOK
  // 1.20 "For twenty four hours, you're reborn as your own grandchild."
  { at: 0, macro: true, set: "hospital", light: L.hosp, focus: [0.2, 0.8, -1], shadow: 2, cam: D([0.2, 1.62, -0.66], [0.2, 1.48, -0.8], babyCam(), 28),
    actors: [BABY(CART, babyLie([[0, "sleep"], [1.6, "neutral"], [3.6, "awe"]]))], update: drones,
    ov: (t) => <BabyBlur k={1 - 0.6 * ramp(t, 2.0, 2.0)} /> },
  // 6.50 "You can't say a word, but before midnight, the old man holding you figures out why you're here."
  { at: 6.38, set: "nursery", light: L.nurseryNight, focus: [0.2, 0.8, -1.2], shadow: 4, cam: D([1.75, 1.55, -2.0], [1.6, 1.5, -1.9], [0.1, 1.15, -0.9], 38),
    actors: [GP(GPCRIB, { keys: [[0, "stand", { ...STOOP, rx: 0.25, h: [0.35, 0, 0], sR: [-0.9, 0, -0.1], eR: [-0.5, 0, 0] }]], face: [[0, "focus"], [3.8, "smile"]] }), BABY(CRIB, babyLie([[0, "neutral"]]))],
    update: (h, t) => { lampLow(h); snowFall(h, t); } },
  // 12.90 "Sixty years from now."
  { at: 12.78, set: "hospital", light: L.hospDusk, focus: [0.4, 1.5, -2.8], shadow: 4, cam: D([0.4, 1.55, 0.6], [0.4, 1.6, 0.2], [0.4, 1.6, -2.9], 40), update: drones,
    ov: (t) => <BigText t={t} at={0.15} out={1.3} text="2086" size={200} color="#E8B04A" y={330} /> },
  // 14.14 "And the old man is you."
  { at: 14.02, set: "nursery", light: L.nurseryEve, focus: [0, 1.2, 0], shadow: 4, cam: D([0.05, 1.6, 2.3], [0.05, 1.6, 2.0], [0.05, 1.5, 0], 30),
    actors: [GP({ x: 0.5, z: 0, yaw: -PI / 2 }, { keys: [[0, "stand", STOOP]], face: [[0, "smile"]] }), GHOST({ x: -0.45, z: 0, yaw: PI / 2 }, { keys: [[0, "stand"]], face: [[0, "shock"]] })], inside: true },

  // ============ HOW IT STARTED (2026)
  // 16.88 "You're Max." 18.16 "Nineteen."
  { at: 16.76, set: "bedroom", light: L.bedNight, focus: [-1.5, 0.6, -1.0], shadow: 5, cam: HH(D([0.6, 1.4, 0.9], [0.25, 1.35, 0.5], [-1.6, 1.05, -1.1], 40)), noHud: true,
    actors: [MAX(MAXBED, { keys: [[0, "sit"]], face: [[0, "neutral"]] })], ov: (t) => <NameCard6 t={t} at={0.2} out={2.7} sub="19 · DECEMBER 2026" /> },
  // 19.62 text; 23.48 "Nice call on the Cubs." 25.42 "Signed D."
  { at: 19.50, set: "bedroom", light: L.bedNight, focus: [-1.5, 0.6, -1.0], shadow: 4, cam: D([-0.6, 1.3, 0.2], [-0.8, 1.28, 0.0], [-1.6, 0.95, -1.05], 32), noHud: true,
    actors: [MAX(MAXBED, { keys: [[0, "phone"]], face: [[0, "confused"]] }, { attach: phoneProp })],
    ov: (t) => <PhoneText t={t} at={3.6} from="Unknown number · 3 nights ago" text="Nice call on the Cubs. — D" /> },
  // 27.58 "Your dad's name starts with D."
  { at: 27.46, set: "bedroom", light: L.bedNight, focus: [-1.6, 1.1, -1.05], shadow: 3, cam: D([-0.55, 1.4, -0.75], [-0.65, 1.38, -0.82], [-1.65, 1.25, -1.05], 28), noHud: true,
    actors: [MAX(MAXBED, { keys: [[0, "phone"]], face: [[0, "worried"]] }, { attach: phoneProp })], ov: (t) => <BigText t={t} at={1.2} out={2.7} text="D = DAD?" size={120} color="#E8B04A" y={240} /> },
  // 30.30 "You fell asleep holding the spiral stone, trying to figure out what that means."
  { at: 30.18, set: "bedroom", light: L.bedNight, focus: [-2.3, 0.6, -1.2], shadow: 4, cam: D([-1.0, 1.9, 0.6], [-1.2, 1.75, 0.3], [-2.3, 0.65, -1.3], 36), noHud: true,
    actors: [MAX(MAXLIE, { keys: [[0, "lie", { sR: [-0.5, 0, 0.3], eR: [-1.8, 0, 0] }]], face: [[0, "worried"], [3.4, "sleep"]] }, { attach: amberStone("R", 0.3) })],
    update: (h) => { h.stone.visible = false; h.stoneGlow.material.opacity = 0; h.blanket.visible = false; } },
  // 36.04 "At midnight, the stone got warm."
  { at: 35.92, macro: true, set: "bedroom", light: L.bedNight, focus: [-1.2, 0.6, -2.1], shadow: 3, cam: D([-0.85, 0.86, -1.45], [-1.0, 0.8, -1.7], [-1.22, 0.66, -2.2], 30), noHud: true,
    update: (h, t) => { (h.clockFace.material as THREE.MeshBasicMaterial).map = T.clockTex(t > 0.6 ? "12:00" : "11:59"); hotStone(h, ramp(t, 0.6, 1.6)); },
    ov: (t, d) => <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: ramp(t, d - 0.6, 0.5) }} /> },

  // ============ YOU'RE A BABY
  // 39.06 "You open your eyes, and everything past your nose is a blur."
  { at: 38.94, macro: true, set: "hospital", light: L.hosp, focus: [0.2, 0.8, -1], shadow: 2, cam: TOPDOWN(24),
    actors: [BABY(CART, babyLie([[0, "sleep"], [0.6, "neutral"], [2.4, "confused"]]))],
    ov: (t) => <><BabyBlur k={1} /><ChapterTag text="DAY 1" sub="YEAR 2086" t={t} align="right" /></> },
  // 44.66 "You try to sit up."
  { at: 44.54, set: "hospital", light: L.hosp, focus: [0.2, 0.9, -1], shadow: 4, cam: S([1.5, 1.5, 1.0], [0.2, 1.3, -0.95], 36), inside: true,
    actors: [GHOST(GHOSTCART, { keys: [[0, "sit", { rx: -0.5 }], [0.6, "sit", { rx: 0.1, sL: [-0.6, 0, 0.2], sR: [-0.6, 0, -0.2] }], [1.3, "sit", { rx: -0.4 }]], face: [[0, "focus"], [1.3, "worried"]] })] },
  // 46.36 "Your head weighs more than your whole body." 48.92 "flops to the side like a bowling ball on a noodle"
  { at: 46.24, macro: true, set: "hospital", light: L.hosp, focus: [0.2, 0.8, -1], shadow: 2, cam: TOPDOWN(26),
    actors: [BABY(CART, babyLie([[0, "focus"], [2.7, "shock"]], { look: (t) => [0.9 * ramp(t, 2.7, 0.25) * (1 + 0.15 * Math.sin((t - 2.7) * 10) * (1 - ramp(t, 3.6, 0.6))), 0] }))],
    ov: (t) => <BigText t={t} at={2.75} out={4.0} text="*flop*" size={110} color="#E8B04A" y={240} /> },
  // 52.96 "You try to say, where am I?"
  { at: 52.84, set: "hospital", light: L.hosp, focus: [0.2, 0.9, -1], shadow: 4, cam: S([1.1, 1.5, 1.3], [0.2, 1.3, -0.95], 34), inside: true,
    actors: [GHOST(GHOSTCART, { keys: [[0, "sit", { sL: [-0.4, 0, -0.4], sR: [-0.4, 0, 0.4], eL: [-1.2, 0, 0], eR: [-1.2, 0, 0] }]], talk: [[1.4, 2.4]], face: [[0, "confused"]] })],
    ov: (t) => <QuoteCard t={t} at={1.4} out={2.6} text="Where am I?" /> },
  // 55.68 "It comes out as a scream."
  { at: 55.56, set: "hospital", light: L.hosp, focus: [0.4, 0.9, -0.8], shadow: 4, cam: HH(S([-0.9, 1.5, 1.2], [0.3, 0.95, -0.8], 38), 0.02),
    actors: [BABY(CART, babyLie([[0, "shock"]], { talk: [[0, 2.4]] })), NURSE(walker([[2.6, 1.6], [0.95, -0.4]], 0.2, -PI / 2 - 0.3, 1.6), { keys: [[0, "stand"]], walk: [[0.2, 1.6]], face: [[0, "worried"]] })],
    ov: (t) => <BigText t={t} at={0.1} out={2.3} text="WAAAH!" size={150} color="#F6F1E7" y={200} /> },
  // 58.04 "A nurse picks you up like you weigh nothing."
  { at: 57.92, set: "hospital", light: L.hosp, focus: [0.9, 1.0, -0.3], shadow: 4, cam: D([2.4, 1.6, 1.6], [2.2, 1.58, 1.4], [0.9, 1.35, -0.3], 38),
    actors: [NURSE(NURSEH, { keys: [[0, "stand", CRADLE]], face: [[0, "smile"]] }), BABY(held(NURSEH.x, NURSEH.z, NURSEH.yaw, 0.98), babyLie([[0, "worried"]]))] },
  // 61.60 "Because you weigh nothing." 63.82 "Seven pounds."
  { at: 61.48, set: "hospital", light: L.hosp, focus: [0.9, 1.0, -0.3], shadow: 3, cam: S([1.8, 1.55, 0.9], [1.0, 1.25, -0.15], 34),
    actors: [NURSE(NURSEH, { keys: [[0, "stand", CRADLE]], face: [[0, "smile"]] }), BABY(held(NURSEH.x, NURSEH.z, NURSEH.yaw, 0.98), babyLie([[0, "confused"]]))],
    ov: (t) => <BigText t={t} at={2.3} out={3.4} text="7 LBS" size={150} color="#E8B04A" y={230} mono /> },
  // 65.02 "You used to bench press more than that by accident."
  { at: 64.90, set: "hospital", light: L.hosp, focus: [-0.3, 1.0, 0.4], shadow: 4, cam: S([0.6, 1.55, 2.75], [-0.3, 1.4, 0.3], 36), inside: true,
    actors: [GHOST({ x: -0.3, z: 0.3, yaw: 0.3 }, { keys: [[0, "stand"], [0.6, "hipsHands"], [2.2, "shrug"]], face: [[0, "smug"], [2.2, "worried"]] })] },
  // 68.30 bracelet; 70.38 "Baby boy Hale." 72.52 "Hale." 73.56 "That's your last name."
  { at: 68.18, macro: true, set: "hospital", light: L.hosp, focus: [0.2, 0.8, -1], shadow: 2, cam: TOPDOWN(26),
    actors: [BABY(CART, babyLie([[0, "neutral"], [4.4, "shock"]]))], ov: (t) => <Bracelet t={t} at={1.9} out={7.2} hi={4.3} /> },
  // 75.82 "The nurse turns to someone in the doorway and says, we're calling him Max, right?" 80.74 "After his grandpa?"
  { at: 75.70, set: "hospital", light: L.hosp, focus: [0.9, 1.0, -0.3], shadow: 4, cam: S([-0.6, 1.5, 1.8], [1.1, 1.15, -0.2], 38),
    actors: [NURSE({ ...NURSEH, yaw: 0.9 }, { keys: [[0, "stand", CRADLE]], talk: [[2.3, 4.6], [5.0, 6.4]], face: [[0, "smile"]] }), BABY(held(NURSEH.x, NURSEH.z, 0.9, 0.98), babyLie([[0, "neutral"]]))],
    ov: (t) => <><QuoteCard t={t} at={2.3} out={4.8} text="We're calling him Max, right?" /><QuoteCard t={t} at={5.0} out={7.1} text="After his grandpa?" /></> },
  // 82.97 "You are named after yourself."
  { at: 82.85, set: "hospital", light: L.hosp, focus: [-0.3, 1.0, 0.4], shadow: 4, cam: D([0.5, 1.6, 2.6], [0.4, 1.6, 2.3], [-0.3, 1.5, 0.3], 32), inside: true,
    actors: [GHOST({ x: -0.3, z: 0.3, yaw: 0.3 }, { keys: [[0, "stand"], [0.5, "headache"]], face: [[0, "confused"], [0.5, "worried"]] })] },
  // 85.17 "so you cry." 87.55 "It's the only thing this body is good at."
  { at: 85.05, set: "hospital", light: L.hosp, focus: [0.9, 1.0, -0.3], shadow: 3, cam: S([1.8, 1.5, 0.85], [0.95, 1.25, -0.2], 34),
    actors: [NURSE(NURSEH, { keys: [[0, "stand", CRADLE]], face: [[0, "worried"]] }), BABY(held(NURSEH.x, NURSEH.z, NURSEH.yaw, 0.98), babyLie([[0, "sad"], [0.8, "shock"]], { talk: [[0.9, 6.0]] }))] },

  // ============ THE YEAR 2086
  // 91.19 "The nurse carries you past a window, and for a second the blur clears."
  { at: 91.07, set: "hospital", light: L.hospDusk, focus: [0.4, 1.2, -2.2], shadow: 5, cam: D([1.9, 1.45, 1.3], [1.6, 1.45, 1.0], [0.3, 1.25, -2.2], 40),
    actors: [NURSE(walker([[-1.6, -2.0], [1.4, -2.0]], 0.3, PI / 2, 0.6), { keys: [[0, "stand", CRADLE]], walk: [[0.3, 5.0]], face: [[0, "smile"]] })], update: drones,
    ov: (t) => <BabyBlur k={1 - ramp(t, 2.6, 1.2)} /> },
  // 96.31 "There are little drones floating past the glass, carrying boxes."
  { at: 96.19, set: "hospital", light: L.hospDusk, focus: [0.4, 1.5, -2.8], shadow: 4, cam: D([0.9, 1.5, -1.2], [0.6, 1.52, -1.4], [0.2, 1.6, -3.4], 34), update: drones,
    ov: (t) => <Callout t={t} at={1.6} out={4.6} x={1000} y={500} lx={1300} ly={330} text="DELIVERY DRONE" /> },
  // 100.97 "The wall says December eighth, twenty eighty six."
  { at: 100.85, macro: true, set: "hospital", light: L.hosp, focus: [-2.2, 1.9, -2.9], shadow: 2, cam: D([-2.2, 1.9, -1.3], [-2.2, 1.9, -1.6], [-2.2, 1.9, -2.95], 30) },
  // 104.66 "Sixty years." 106.01 math twice 108.51 a third time
  { at: 104.54, set: "hospital", light: L.hospDusk, focus: [0.2, 0.9, -1], shadow: 4, cam: S([1.4, 1.5, 1.3], [0.2, 1.3, -0.95], 34), inside: true,
    actors: [GHOST(GHOSTCART, { keys: [[0, "sit", { sR: [-0.9, 0, -0.2], eR: [-1.6, 0, 0], h: [0.25, 0, 0] }]], face: [[0, "focus"], [4.0, "confused"]], write: [[1.5, 5.8]] })],
    ov: (t) => <BigText t={t} at={0.2} out={6.0} text="2026 + 60 = 2086" size={96} color="#E8B04A" y={230} mono /> },
  // 110.77 "you're seventy nine years old." 115.39 "Somewhere out there." 116.81 "Right now."
  { at: 110.65, set: "hospital", light: L.hospDusk, focus: [0.4, 1.5, -2.8], shadow: 4, cam: D([0.4, 1.6, -0.6], [0.4, 1.65, -1.6], [0.4, 1.6, -3.0], 40), update: drones,
    ov: (t) => <BigText t={t} at={1.6} out={4.5} text="79" size={260} color="#F6F1E7" y={300} /> },

  // ============ JUNE
  // 118.41 "A woman takes you in her arms." 120.09 Tired eyes 121.41 bun 122.83 maybe thirty
  { at: 118.29, set: "hospital", light: L.hosp, focus: [-0.9, 1.1, -0.2], shadow: 4, cam: D([0.4, 1.5, 1.7], [0.3, 1.5, 1.4], [-0.9, 1.25, -0.2], 34),
    actors: [JUNE(JUNEH, { keys: [[0, "stand", CRADLE]], face: [[0, "smile"]] }), BABY(held(JUNEH.x, JUNEH.z, JUNEH.yaw, 0.95), babyLie([[0, "awe"]]))],
    ov: (t) => <NameCard6 t={t} at={1.8} out={6.3} name="JUNE" sub="33 · TIRED EYES · MESSY BUN" color="#d89a3a" /> },
  // 124.89 "Then she starts humming, and your whole body goes still."
  { at: 124.77, set: "hospital", light: L.hospDusk, focus: [-0.9, 1.3, -0.2], shadow: 3, cam: D([-0.25, 1.55, 0.95], [-0.35, 1.54, 0.8], [-0.85, 1.4, -0.2], 28),
    actors: [JUNE(JUNEH, { keys: [[0, "stand", { ...CRADLE, h: [0.3, 0, 0.12] }]], face: [[0, "smile"]] }), BABY(held(JUNEH.x, JUNEH.z, JUNEH.yaw, 0.95), babyLie([[0, "neutral"], [2.0, "awe"]]))],
    ov: (t) => <Tag t={t} at={0.4} text="♪ hmm hmm hmm ♪" x={1180} y={320} /> },
  // 129.09 "the song your mom used to hum in the kitchen." 131.89 "The one nobody else knows."
  { at: 128.97, set: "kitchen", light: L.memory, focus: [-0.45, 1.0, -0.4], shadow: 4, sat: 0.7, memory: true, noHud: true, cam: D([1.3, 1.5, 1.2], [1.1, 1.48, 1.0], [-0.45, 1.3, -0.4], 34),
    actors: [who("mom", CAST.mom, { x: -0.45, z: -0.4, yaw: PI / 2 }, { keys: [[0, "stand", { sR: [-0.9, 0, -0.2], eR: [-1.2, 0, 0] }]], face: [[0, "smile"]], seed: 5 })], update: noEnvelope,
    ov: (t) => <ChapterTag text="MOM'S SONG" sub="2016" t={t} align="right" /> },
  // 134.29 "She says, hi, buddy." 135.75 "I'm your mom." 136.47 grandpa lose his mind
  { at: 134.05, set: "hospital", light: L.hosp, focus: [-0.9, 1.3, -0.2], shadow: 3, cam: D([-0.3, 1.5, 0.9], [-0.35, 1.5, 0.8], [-0.85, 1.38, -0.2], 28),
    actors: [JUNE(JUNEH, { keys: [[0, "stand", CRADLE]], talk: [[0.1, 1.0], [1.7, 2.3], [2.4, 6.2]], face: [[0, "smile"], [2.4, "grin"]] }), BABY(held(JUNEH.x, JUNEH.z, JUNEH.yaw, 0.95), babyLie([[0, "awe"]]))] },
  // 140.97 "Your grandpa." 142.13 "Her dad."
  { at: 140.85, set: "hospital", light: L.hosp, focus: [-0.3, 1.1, 0.4], shadow: 4, cam: D([0.5, 1.6, 2.7], [0.35, 1.6, 2.4], [-0.3, 1.45, 0.3], 32), inside: true,
    actors: [GHOST({ x: -0.3, z: 0.3, yaw: 0.25 }, { keys: [[0, "stand"], [1.2, "shock"]], face: [[0, "confused"], [1.2, "shock"]] })] },
  // 143.43 "This is your daughter."
  { at: 143.31, set: "hospital", light: L.hospDusk, focus: [-0.9, 1.25, -0.2], shadow: 3, cam: D([0.2, 1.4, 0.9], [0.0, 1.38, 0.65], [-0.8, 1.22, -0.15], 26),
    actors: [JUNE(JUNEH, { keys: [[0, "stand", CRADLE]], face: [[0, "smile"]] }), BABY(held(JUNEH.x, JUNEH.z, JUNEH.yaw, 0.95), babyLie([[0, "awe"]]))],
    ov: (t) => <BigText t={t} at={0.5} out={2.1} text="DAUGHTER" size={140} color="#E8B04A" y={220} /> },
  // 145.59 "You've known her for three minutes, and you'd already fight a bear for her."
  { at: 145.47, set: "hospital", light: L.hosp, focus: [-0.3, 1.1, 0.4], shadow: 4, cam: S([1.0, 1.5, 2.75], [-0.3, 1.35, 0.3], 36), inside: true,
    actors: [GHOST({ x: -0.3, z: 0.3, yaw: 0.3 }, { keys: [[0, "stand"], [2.6, "hipsHands", { h: [-0.1, 0, 0] }]], face: [[0, "smile"], [2.6, "focus"]] })],
    ov: (t) => <Tag t={t} at={3.0} text="🐻 bring it" x={1150} y={360} /> },

  // ============ THE PLAN
  // 150.47 "You need someone to know it's you." 152.41 "So you make a plan."
  { at: 150.35, set: "hospital", light: L.hosp, focus: [0.2, 0.9, -1], shadow: 4, cam: D([1.6, 1.5, 1.2], [1.4, 1.5, 1.0], [0.2, 1.3, -0.95], 34), inside: true,
    actors: [GHOST(GHOSTCART, { keys: [[0, "sit", { sR: [-0.55, 0, 0.1], eR: [-2.1, 0, 0], h: [0.3, 0, 0] }]], face: [[0, "focus"]] })] },
  // 154.09 "Morse code." 154.89 "With your eyes."
  { at: 153.97, macro: true, set: "hospital", light: L.hosp, focus: [0.2, 0.8, -1], shadow: 2, cam: TOPDOWN(26),
    actors: [BABY(CART, babyLie([[0, "focus"]]))], ov: (t) => <BigText t={t} at={0.1} out={3.1} text="MORSE CODE" size={130} color="#E8B04A" y={220} /> },
  // 157.27 "Problem." 157.71 "The only Morse code you know is S O S, from a movie."
  { at: 157.15, set: "hospital", light: L.hosp, focus: [0.2, 0.9, -1], shadow: 4, cam: S([1.3, 1.5, 1.2], [0.2, 1.3, -0.95], 32), inside: true,
    actors: [GHOST(GHOSTCART, { keys: [[0, "sit"], [0.5, "sit", { sL: [-0.15, 0, -0.5], sR: [-0.15, 0, 0.5], eL: [-1.4, 0, 0], eR: [-1.4, 0, 0] }]], face: [[0, "worried"]] })],
    ov: (t) => <BigText t={t} at={1.6} out={4.8} text="· · ·  — — —  · · ·" size={90} color="#F6F1E7" y={230} mono /> },
  // 162.11 "So you blink it." 163.63 three short 164.99 three long 165.75 three short
  { at: 161.99, macro: true, set: "hospital", light: L.hosp, focus: [0.2, 0.8, -1], shadow: 2, cam: S([0.2, 1.5, -0.82], [0.2, 0.83, -1.12], 22),
    actors: [BABY(CART, babyLie([[0, "focus"], [1.70, "sleep"], [1.85, "focus"], [2.00, "sleep"], [2.15, "focus"], [2.30, "sleep"], [2.45, "focus"],
      [3.00, "sleep"], [3.45, "focus"], [3.60, "sleep"], [4.05, "focus"], [4.20, "sleep"], [4.65, "focus"],
      [4.80, "sleep"], [4.93, "focus"], [5.05, "sleep"], [5.18, "focus"], [5.30, "sleep"], [5.43, "focus"]], { blend: 0.05 }))],
    ov: (t) => <Morse t={t} marks={[[1.7, "s"], [2.0, "s"], [2.3, "s"], [3.0, "l"], [3.6, "l"], [4.2, "l"], [4.8, "s"], [5.05, "s"], [5.3, "s"]]} /> },
  // 167.75 "The nurse watches you for a while, very seriously, then says, it's just gas."
  { at: 167.63, set: "hospital", light: L.hosp, focus: [0.5, 1.0, -0.8], shadow: 4, cam: D([-0.6, 1.45, 0.6], [-0.5, 1.45, 0.5], [0.45, 1.1, -0.75], 34),
    actors: [NURSE({ x: 0.75, z: -0.6, yaw: -PI / 2 - 0.3 }, { keys: [[0, "stand", { rx: 0.2, h: [0.3, 0, 0] }]], talk: [[3.9, 5.2]], face: [[0, "focus"], [3.9, "smile"]] }), BABY(CART, babyLie([[0, "focus"], [4.6, "shock"]]))],
    ov: (t) => <QuoteCard t={t} at={3.9} out={5.5} text="It's just gas." /> },
  // 173.29 "Great plan, Max."
  { at: 173.17, set: "hospital", light: L.hosp, focus: [0.2, 0.9, -1], shadow: 4, cam: S([1.0, 1.45, 1.1], [0.2, 1.3, -0.95], 30), inside: true,
    actors: [GHOST(GHOSTCART, { keys: [[0, "sit", { sR: [-0.45, 0, 0.85], eR: [-2.35, 0, 0], h: [0.25, 0, 0] }]], face: [[0, "sad"]] })] },

  // ============ FEEDING TIME
  // 175.57 "Then it's feeding time." 177.41 bottle to your face
  { at: 175.45, set: "hospital", light: L.hosp, focus: [-0.9, 1.1, -0.2], shadow: 4, cam: D([0.3, 1.45, 1.4], [0.2, 1.45, 1.2], [-0.85, 1.2, -0.2], 32),
    actors: [JUNE(JUNEH, { keys: [[0, "stand", { ...CRADLE, sR: [-1.1, 0, -0.25], eR: [-1.0, 0, 0] }]], face: [[0, "smile"]] }, { attach: bottleProp }), BABY(held(JUNEH.x, JUNEH.z, JUNEH.yaw, 0.95), babyLie([[0, "confused"], [3.0, "worried"]]))],
    ov: (t) => <ChapterTag text="FEEDING TIME" sub="T-20:00:00" t={t} align="right" /> },
  // 183.63 "You refuse." 184.31 "For about four seconds."
  { at: 183.39, set: "hospital", light: L.hosp, focus: [-0.3, 1.1, 0.4], shadow: 4, cam: S([0.7, 1.5, 2.75], [-0.3, 1.4, 0.3], 34), inside: true,
    actors: [GHOST({ x: -0.3, z: 0.3, yaw: 0.3 }, { keys: [[0, "armsCross", { h: [-0.1, 0.3, 0] }]], face: [[0, "smug"]] })],
    ov: (t) => <BigText t={t} at={1.0} out={3.2} text="4 SEC" size={120} color="#E8B04A" y={230} mono /> },
  // 186.69 "Then this body decides it's the best thing you've ever tasted."
  { at: 186.57, set: "hospital", light: L.hospDusk, focus: [-0.9, 1.1, -0.2], shadow: 3, cam: D([-0.3, 1.45, 0.85], [-0.35, 1.45, 0.75], [-0.75, 1.05, -0.05], 26),
    actors: [JUNE(JUNEH, { keys: [[0, "stand", { ...CRADLE, sR: [-1.1, 0, -0.25], eR: [-1.0, 0, 0] }]], face: [[0, "grin"]] }, { attach: bottleProp }), BABY(held(JUNEH.x, JUNEH.z, JUNEH.yaw, 0.95), babyLie([[0, "awe"], [1.5, "grin"]]))],
    ov: (t) => <Tag t={t} at={1.6} text="10 / 10" x={1240} y={360} /> },
  // 191.61 pats your back until you burp; the whole room claps
  { at: 191.49, set: "hospital", light: L.hosp, focus: [0, 1.0, -0.2], shadow: 5, cam: S([0.3, 1.5, 2.9], [0, 1.15, -0.4], 40),
    actors: [JUNE(JUNEH, { keys: [[0, "stand", CRADLE], [3.1, "stand", { ...CRADLE, h: [0.1, 0, 0] }]], face: [[0, "focus"], [3.2, "grin"]] }), BABY(held(JUNEH.x, JUNEH.z, JUNEH.yaw, 0.95), babyLie([[0, "neutral"], [3.0, "shock"], [3.6, "smile"]])),
      NURSE(NURSEH, { keys: [[0, "stand"], [3.3, "hug", { eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }], [3.6, "stand", { sL: [-1.0, 0, 0.3], sR: [-1.0, 0, -0.3], eL: [-1.4, 0, 0], eR: [-1.4, 0, 0] }], [3.9, "hug", { eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }]], face: [[0, "smile"], [3.2, "grin"]] })],
    ov: (t) => <BigText t={t} at={3.1} out={4.4} text="*burp*" size={130} color="#F6F1E7" y={220} /> },
  // 197.05 "That's the most anyone has ever cheered for you."
  { at: 196.93, set: "hospital", light: L.hospDusk, focus: [-0.3, 1.1, 0.4], shadow: 4, cam: D([0.5, 1.6, 2.6], [0.4, 1.6, 2.35], [-0.3, 1.45, 0.3], 32), inside: true,
    actors: [GHOST({ x: -0.3, z: 0.3, yaw: 0.25 }, { keys: [[0, "stand", { h: [-0.05, 0, 0] }]], face: [[0, "awe"], [1.8, "smile"]] })] },

  // ============ GRANDPA
  // 200.45 "Then the door opens, and you hear a cane on the floor."
  { at: 200.33, macro: true, set: "hospital", light: L.hosp, focus: [2.8, 0.3, 1.0], shadow: 3, cam: S([1.6, 0.28, -0.4], [3.0, 0.15, 1.2], 34),
    actors: [GP(walker([[3.1, 2.2], [2.3, 0.6]], 1.0, -PI * 0.8, 0.45), { keys: [[0, "stand", STOOP]], walk: [[1.0, 4.0]], face: [[0, "neutral"]] }, true)] },
  // 204.63 "An old man walks in." 206.07 "White hair." 206.87 "Glasses."
  { at: 204.39, set: "hospital", light: L.hosp, focus: [1.8, 1.2, 0.2], shadow: 5, cam: D([-0.4, 1.4, 1.6], [-0.3, 1.42, 1.4], [1.8, 1.5, 0.2], 32),
    actors: [GP(walker([[2.3, 0.6], [1.6, 0.0]], 0.0, -PI * 0.7, 0.35), { keys: [[0, "stand", STOOP]], walk: [[0, 2.2]], face: [[0, "neutral"]] }, true)],
    ov: (t) => <><Callout t={t} at={1.7} out={3.1} x={1150} y={330} lx={1450} ly={230} text="WHITE HAIR" /><Callout t={t} at={2.5} out={3.1} x={1110} y={400} lx={1450} ly={470} text="GLASSES" /></> },
  // 207.55 "A navy bomber jacket so old the color has given up."
  { at: 207.43, set: "hospital", light: L.hosp, focus: [1.6, 1.1, 0], shadow: 4, cam: D([-0.2, 1.4, -1.3], [-0.1, 1.4, -1.2], [1.6, 1.2, 0.0], 34),
    actors: [GP({ x: 1.6, z: 0, yaw: -PI * 0.7 }, { keys: [[0, "stand", STOOP]], face: [[0, "neutral"]] }, true)] },
  // 211.47 "And on the chest, a yellow patch with a question mark." 216.25 "Your patch."
  { at: 211.35, set: "hospital", light: L.hosp, focus: [1.6, 1.1, 0], shadow: 3, cam: D([0.55, 1.2, -0.62], [0.68, 1.15, -0.54], [1.37, 1.05, -0.02], 26),
    actors: [GP({ x: 1.6, z: 0, yaw: -PI * 0.7 }, { keys: [[0, "stand", STOOP]], face: [[0, "neutral"]] }, true)],
    ov: (t) => <BigText t={t} at={4.9} out={6.7} text="YOUR PATCH." size={120} color="#E8B04A" y={200} /> },
  // 218.19 "You're looking at yourself." 220.41 "Seventy nine years old."
  { at: 218.07, set: "hospital", light: L.hospDusk, focus: [0.9, 1.3, 0], shadow: 4, cam: D([0.95, 1.6, 2.5], [0.95, 1.6, 2.2], [0.95, 1.5, 0.0], 34), inside: true,
    actors: [GP({ x: 1.45, z: 0, yaw: -PI / 2 }, { keys: [[0, "stand", STOOP]], face: [[0, "neutral"]] }, true), GHOST({ x: 0.45, z: 0, yaw: PI / 2 }, { keys: [[0, "stand"]], face: [[0, "awe"]] })],
    ov: (t) => <NameCard6 t={t} at={2.4} out={4.8} sub="79 · YEAR 2086" /> },
  // 223.03 "He picks you up, and he doesn't smile like grandpas in movies."
  { at: 222.91, set: "hospital", light: L.hosp, focus: [1.0, 1.2, -0.3], shadow: 4, cam: D([-0.2, 1.55, 1.4], [-0.1, 1.55, 1.2], [1.0, 1.45, -0.3], 36),
    actors: [GP({ x: 1.0, z: -0.3, yaw: -0.6 }, { keys: [[0, "stand", { ...CRADLE, ...STOOP, h: [0.35, 0, 0] }]], face: [[0, "neutral"]] }), BABY(held(1.0, -0.3, -0.6, 0.98), babyLie([[0, "awe"]]))] },
  // 226.55 "He looks at you like he's reading something."
  { at: 226.43, set: "hospital", light: L.hospDusk, focus: [1.0, 1.4, -0.3], shadow: 3, cam: D([0.35, 1.6, 0.6], [0.4, 1.6, 0.5], [0.95, 1.55, -0.3], 30),
    actors: [GP({ x: 1.0, z: -0.3, yaw: -0.6 }, { keys: [[0, "stand", { ...CRADLE, ...STOOP, h: [0.4, 0, 0.08] }]], face: [[0, "focus"]] }), BABY(held(1.0, -0.3, -0.6, 0.98), babyLie([[0, "awe"]]))] },
  // 229.77 "Then he says, hello, Max."
  { at: 229.65, set: "hospital", light: L.hospDusk, focus: [1.0, 1.4, -0.3], shadow: 3, cam: D([0.4, 1.6, 0.5], [0.45, 1.6, 0.42], [0.98, 1.55, -0.3], 28),
    actors: [GP({ x: 1.0, z: -0.3, yaw: -0.6 }, { keys: [[0, "stand", { ...CRADLE, ...STOOP, h: [0.35, 0, 0] }]], talk: [[1.4, 2.6]], face: [[0, "focus"]] }), BABY(held(1.0, -0.3, -0.6, 0.98), babyLie([[0, "awe"]]))],
    ov: (t) => <QuoteCard t={t} at={1.4} out={3.2} text="Hello, Max." /> },
  // 233.03 "Everyone laughs, because that's your name now." 235.63 "But he isn't laughing."
  { at: 232.91, set: "hospital", light: L.hosp, focus: [0, 1.0, -0.2], shadow: 5, cam: S([0.2, 1.6, 2.6], [0.1, 1.15, -0.4], 48),
    actors: [GP({ x: 1.0, z: -0.3, yaw: -0.6 }, { keys: [[0, "stand", { ...CRADLE, ...STOOP }]], face: [[0, "neutral"]] }), BABY(held(1.0, -0.3, -0.6, 0.98), babyLie([[0, "neutral"]])),
      JUNE({ x: -0.9, z: -0.1, yaw: 0.6 }, { keys: [[0, "stand"], [0.3, "shrug"]], face: [[0, "grin"]], talk: [[0.3, 1.6]] }), NURSE({ x: -0.1, z: -1.4, yaw: 0.3 }, { keys: [[0, "handsMouth"]], face: [[0, "grin"]] }),
      SAM({ x: -1.8, z: -0.6, yaw: 0.7 }, { keys: [[0, "hipsHands"]], face: [[0, "grin"]], talk: [[0.2, 1.4]] })] },
  // 237.85 crying again, face itches
  { at: 237.73, set: "hospital", light: L.hospDusk, focus: [1.0, 1.2, -0.3], shadow: 3, cam: S([0.2, 1.45, 0.7], [0.95, 1.35, -0.25], 32),
    actors: [GP({ x: 1.0, z: -0.3, yaw: -0.6 }, { keys: [[0, "stand", { ...CRADLE, ...STOOP }]], face: [[0, "worried"]] }), BABY(held(1.0, -0.3, -0.6, 0.98), babyLie([[0, "sad"], [0.6, "shock"]], { talk: [[0.6, 7.0]] }))],
    ov: (t) => <Tag t={t} at={3.2} text="itch… itch…" x={1150} y={330} color="#ff9a7a" /> },
  // 244.89 leans down, whispers four words. 248.99 "Nice call on the Cubs."
  { at: 244.77, set: "hospital", light: L.hospDusk, focus: [1.0, 1.3, -0.3], shadow: 3, cam: D([0.35, 1.3, 0.45], [0.42, 1.3, 0.38], [0.98, 1.35, -0.3], 30),
    actors: [GP({ x: 1.0, z: -0.3, yaw: -0.6 }, { keys: [[0, "stand", { ...CRADLE, ...STOOP }], [1.2, "stand", { ...CRADLE, rx: 0.2, h: [0.55, 0, 0] }]], talk: [[4.2, 6.0]], face: [[0, "focus"], [4.0, "smile"]] }), BABY(held(1.0, -0.3, -0.6, 0.98), babyLie([[0, "shock"]], { talk: [[0, 3.5]] }))],
    ov: (t) => <QuoteCard t={t} at={4.2} out={6.4} text="Nice call on the Cubs." /> },
  // 251.39 "You stop crying so fast it's like someone hit pause."
  { at: 251.27, set: "hospital", light: L.hospDusk, focus: [1.0, 1.0, -0.3], shadow: 2, cam: S([-0.24, 1.55, 1.52], [1.0, 1.3, -0.3], 32),
    actors: [GP({ x: 1.0, z: -0.3, yaw: -0.6 }, { keys: [[0, "stand", { ...CRADLE, rx: 0.2, h: [0.55, 0, 0] }]], face: [[0, "smile"]] }), BABY(held(1.0, -0.3, -0.6, 0.98), babyLie([[0, "shock"], [0.6, "awe"]], { talk: [[0, 0.55]] }))],
    ov: (t) => <BigText t={t} at={0.6} out={3.5} text="❚❚" size={180} color="#F6F1E7" y={260} /> },
  // 255.01 "June looks at him." 256.91 "Dad, what did you just say to him?"
  { at: 254.89, set: "hospital", light: L.hosp, focus: [-0.6, 1.3, -0.1], shadow: 3, cam: D([0.5, 1.5, 1.1], [0.45, 1.5, 1.0], [-0.6, 1.4, -0.1], 28),
    actors: [JUNE({ x: -0.6, z: -0.1, yaw: 0.9 }, { keys: [[0, "stand", { h: [0, 0, 0.12] }]], talk: [[2.0, 4.6]], face: [[0, "confused"]] })],
    ov: (t) => <QuoteCard t={t} at={2.0} out={4.7} text="Dad, what did you just say?" /> },
  // 259.63 "He shrugs." 261.21 "Old joke."
  { at: 259.51, set: "hospital", light: L.hospDusk, focus: [1.0, 1.3, -0.3], shadow: 3, cam: D([0.2, 1.55, 0.8], [0.25, 1.55, 0.7], [0.98, 1.5, -0.3], 32),
    actors: [GP({ x: 1.0, z: -0.3, yaw: -0.6 }, { keys: [[0, "stand", { ...CRADLE, ...STOOP }], [0.2, "stand", { ...CRADLE, ...STOOP, sL: [-0.75, 0, 0.75], sR: [-0.75, 0, -0.75], h: [0, 0, 0.15] }], [1.2, "stand", { ...CRADLE, ...STOOP }]], talk: [[1.7, 2.6]], face: [[0, "smug"]] }), BABY(held(1.0, -0.3, -0.6, 0.98), babyLie([[0, "neutral"]]))],
    ov: (t) => <QuoteCard t={t} at={1.7} out={3.6} text="Old joke." /> },

  // ============ HOME
  // 263.31 "That evening, they take you home."
  { at: 263.19, set: "nursery", light: L.nurseryEve, focus: [0, 1.0, -1], shadow: 6, cam: D([0.4, 1.7, 2.4], [0.3, 1.65, 2.1], [0, 1.0, -1.2], 44),
    actors: [JUNE({ x: -0.6, z: -0.5, yaw: 0.5 }, { keys: [[0, "stand", CRADLE]], face: [[0, "smile"]] }), BABY(held(-0.6, -0.5, 0.5, 0.95), babyLie([[0, "neutral"]])), SAM({ x: 1.3, z: 0.3, yaw: -0.8 }, { keys: [[0, "stand"]], face: [[0, "smile"]] })],
    update: snowFall, ov: (t) => <ChapterTag text="7:40 PM" sub="HOME" t={t} align="right" /> },
  // 266.99 drawings 269.59 boy in a hoodie 271.57 lecture hall 272.53 rooftop at night
  { at: 266.87, macro: true, set: "nursery", light: L.nurseryEve, focus: [-1.3, 1.6, -2.4], shadow: 2, cam: D([-2.2, 1.6, -1.2], [-0.4, 1.6, -1.2], [-2.1, 1.6, -2.45], 34, [-0.3, 1.6, -2.45]), update: snowFall },
  // 274.81 "June says, Grandma drew all of these." 277.13 "She lands tomorrow."
  { at: 274.69, set: "nursery", light: L.nurseryEve, focus: [-1.2, 1.3, -1.6], shadow: 3, cam: D([0.1, 1.5, -0.2], [0.0, 1.5, -0.3], [-1.2, 1.4, -1.7], 32),
    actors: [JUNE({ x: -1.2, z: -1.6, yaw: 0.6 }, { keys: [[0, "stand", CRADLE]], talk: [[0.1, 2.1], [2.4, 3.5]], face: [[0, "smile"]] }), BABY(held(-1.2, -1.6, 0.6, 0.95), babyLie([[0, "awe"]]))],
    ov: (t) => <QuoteCard t={t} at={0.1} out={2.3} text="Grandma drew all of these." /> },
  // 278.93 "And by the door, on a hook, there's a yellow raincoat."
  { at: 278.81, macro: true, set: "nursery", light: L.nurseryEve, focus: [2.8, 1.3, 0.2], shadow: 2, cam: D([1.0, 1.45, 1.1], [1.2, 1.42, 0.95], [2.8, 1.3, 0.2], 36) },
  // 281.65 "You don't know anyone with a yellow raincoat." 285.69 "Yet."
  { at: 281.53, set: "nursery", light: L.nurseryEve, focus: [0.8, 1.2, 0.4], shadow: 4, cam: S([-0.6, 1.55, 2.2], [1.3, 1.5, 0.3], 36), inside: true,
    actors: [GHOST({ x: 0.9, z: 0.5, yaw: PI / 2 + 0.2 }, { keys: [[0, "stand", { h: [0, 0, 0.15] }]], face: [[0, "confused"]] })],
    ov: (t) => <BigText t={t} at={4.15} out={5.9} text="YET." size={170} color="#f2c230" y={240} /> },
  // 287.53 "June's husband puts on what he calls old music"
  { at: 287.41, set: "nursery", light: L.nurseryEve, focus: [0, 1.0, -1], shadow: 5, cam: D([1.9, 1.6, 1.7], [1.7, 1.58, 1.5], [0.0, 1.1, -1.0], 38),
    actors: [SAM({ x: -0.9, z: -0.7, yaw: 0.5 }, { keys: [[0, "stand", { sR: [-1.2, 0, 0], eR: [-0.6, 0, 0] }], [1.0, "shrug"], [1.6, "hipsHands"], [2.2, "shrug"], [2.8, "hipsHands"], [3.4, "shrug"], [4.0, "hipsHands"], [4.6, "shrug"], [5.2, "hipsHands"], [5.8, "shrug"]], face: [[0, "grin"]] }, ), BABY(CRIB, babyLie([[0, "neutral"]]))],
    update: snowFall, ov: (t) => <Tag t={t} at={1.0} text="♪ THE CLASSICS ♪" x={1180} y={320} /> },
  // 294.05 "It's your playlist." 294.63 "From high school."
  { at: 293.81, set: "nursery", light: L.nurseryEve, focus: [0.3, 1.2, -0.3], shadow: 4, cam: D([1.7, 1.6, 1.6], [1.55, 1.6, 1.45], [0.3, 1.5, -0.3], 32), inside: true,
    actors: [GHOST({ x: 0.3, z: -0.3, yaw: 0.5 }, { keys: [[0, "stand"]], face: [[0, "shock"], [0.9, "awe"]] })],
    ov: (t) => <Tag t={t} at={0.3} text="♪ MAX'S HIGH SCHOOL MIX" x={1100} y={330} /> },
  // 296.89 "You know every word." 298.55 "You can't sing a single one."
  { at: 296.77, macro: true, set: "nursery", light: L.nurseryEve, focus: [0.3, 0.7, -1.4], shadow: 2, cam: S([0.05, 1.55, -0.85], [0.05, 0.72, -1.4], 22),
    actors: [BABY(CRIB, babyLie([[0, "grin"], [1.7, "sad"]], { talk: [[0, 1.6]] }))] },

  // ============ THE TWIST
  // 301.15 "Late at night, everyone's asleep except you." 304.49 "And him."
  { at: 301.03, set: "nursery", light: L.nurseryNight, focus: [0.4, 0.9, -1.1], shadow: 5, cam: D([-1.6, 1.7, 1.6], [-1.4, 1.65, 1.35], [0.4, 0.9, -1.1], 40),
    actors: [BABY(CRIB, babyLie([[0, "neutral"]])), GP(GPCHAIR, { keys: [[0, "sit"]], face: [[0, "neutral"]] })],
    update: (h, t) => { lampLow(h); snowFall(h, t); }, ov: (t) => <ChapterTag text="10:47 PM" sub="T-01:12:40" t={t} align="right" /> },
  // 306.47 pulls a chair next to your crib, leans in close, and whispers.
  { at: 306.23, set: "nursery", light: L.nurseryNight, focus: [0.4, 0.9, -1.1], shadow: 4, cam: D([-1.0, 1.4, 0.5], [-0.9, 1.4, 0.4], [0.5, 1.0, -0.95], 36),
    actors: [BABY(CRIB, babyLie([[0, "neutral"]])), GP(GPCHAIR, { keys: [[0, "sit"], [1.4, "sit", LEAN_SIT]], face: [[0, "neutral"], [2.0, "focus"]] })],
    update: (h, t) => { lampLow(h); snowFall(h, t); } },
  // 310.83 "I remember this crib."
  { at: 310.71, set: "nursery", light: L.nurseryNight, focus: [0.95, 1.2, -0.75], shadow: 3, cam: D([-1.12, 1.78, -1.72], [-1.0, 1.75, -1.66], [0.62, 1.24, -0.9], 28),
    actors: [GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT]], talk: [[0.1, 1.9]], face: [[0, "smile"]] })], update: lampLow,
    ov: (t) => <QuoteCard t={t} at={0.15} out={2.3} text="I remember this crib." /> },
  // 313.05 fell asleep holding a stone; 315.93 woke up right here; 317.87 blinking SOS at a nurse
  { at: 312.93, macro: true, set: "hospital", light: L.memory, focus: [0.2, 0.8, -1], shadow: 2, sat: 0.55, memory: true, noHud: true, cam: TOPDOWN(26),
    actors: [BABY(CART, babyLie([[0, "focus"], [5.0, "sleep"], [5.15, "focus"], [5.3, "sleep"], [5.45, "focus"], [5.6, "sleep"], [5.75, "focus"]], { blend: 0.05 }))],
    ov: (t) => <ChapterTag text="SIXTY YEARS AGO" sub="HIS MEMORY" t={t} align="right" /> },
  // 320.41 "It's just gas, he says, and he laughs so quietly it's almost a cough."
  { at: 320.29, set: "nursery", light: L.nurseryNight, focus: [0.95, 1.2, -0.75], shadow: 3, cam: D([-1.12, 1.78, -1.72], [-1.0, 1.75, -1.66], [0.62, 1.24, -0.9], 30),
    actors: [GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT], [1.9, "sit", { ...LEAN_SIT, h: [0.25, 0, 0.1] }], [2.6, "sit", LEAN_SIT], [3.2, "sit", { ...LEAN_SIT, h: [0.25, 0, 0.1] }]], talk: [[0.1, 1.2]], face: [[0, "smile"], [1.8, "grin"]] })], update: lampLow,
    ov: (t) => <QuoteCard t={t} at={0.1} out={1.6} text="It's just gas." /> },
  // 326.11 "He was you." 327.09 "He's been waiting sixty years for tonight."
  { at: 325.99, set: "nursery", light: L.nurseryNight, focus: [0.5, 1.0, -1.0], shadow: 4, cam: D([-1.1, 1.45, 1.1], [-1.0, 1.43, 0.95], [0.5, 1.05, -1.0], 34), inside: true,
    actors: [GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT]], face: [[0, "smile"]] }), GHOST({ x: -0.3, z: -0.55, yaw: 0.9 }, { keys: [[0, "stand"]], face: [[0, "awe"]] }), BABY(CRIB, babyLie([[0, "awe"]]))],
    update: (h, t) => { lampLow(h); snowFall(h, t); }, ov: (t) => <BigText t={t} at={1.1} out={3.8} text="60 YEARS" size={130} color="#E8B04A" y={220} /> },
  // 329.93 figured it out at the hospital, the second he saw you blink. 334.39 / 335.09 / 336.23
  { at: 329.81, set: "hospital", light: L.hospDusk, focus: [0.6, 1.1, -0.8], shadow: 4, sat: 0.8, cam: D([-0.9, 1.5, -1.3], [-0.8, 1.5, -1.2], [0.7, 1.1, -0.6], 34),
    actors: [GP({ x: 1.05, z: -0.55, yaw: -PI / 2 - 0.4 }, { keys: [[0, "stand", { ...STOOP, rx: 0.15, h: [0.35, 0, 0] }]], face: [[0, "focus"], [4.2, "awe"]] }, true), BABY(CART, babyLie([[0, "focus"]]))],
    ov: (t) => <Morse t={t} marks={[[4.6, "s"], [4.75, "s"], [4.9, "s"], [5.3, "l"], [5.55, "l"], [5.8, "l"], [6.4, "s"], [6.55, "s"], [6.7, "s"]]} /> },
  // 337.93 "I've been scared of this day for a long time." 341.11 not because of you 342.45 one day / say everything right
  { at: 337.81, set: "nursery", light: L.nurseryNight, focus: [0.95, 1.2, -0.75], shadow: 3, cam: D([-1.12, 1.78, -1.72], [-1.0, 1.75, -1.66], [0.62, 1.24, -0.9], 26),
    actors: [GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT]], talk: [[0.2, 3.0], [3.3, 4.4], [4.7, 9.6]], face: [[0, "sad"], [3.3, "smile"], [4.7, "sad"]] })], update: lampLow },
  // 347.77 "you're going to be okay." 350.23 "Not easy." 351.19 "But okay."
  { at: 347.65, set: "nursery", light: L.nurseryNight, focus: [0.4, 0.9, -1.1], shadow: 3, cam: D([-0.7, 1.5, -0.5], [-0.65, 1.5, -0.55], [0.35, 0.95, -1.2], 36),
    actors: [BABY(CRIB, babyLie([[0, "awe"], [3.4, "smile"]])), GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT]], talk: [[0.6, 2.4], [2.6, 3.2], [3.5, 4.4]], face: [[0, "smile"]] })],
    update: (h, t) => { lampLow(h); snowFall(h, t); },
    ov: (t) => <><QuoteCard t={t} at={0.7} out={2.5} text="You're going to be okay." /><QuoteCard t={t} at={2.6} out={3.4} text="Not easy." /><QuoteCard t={t} at={3.5} out={4.8} text="But okay." /></> },
  // 352.69 "I've got about an hour of you left, so listen." 356.85 "One."
  { at: 352.57, set: "nursery", light: L.nurseryNight, focus: [0.95, 1.2, -0.75], shadow: 3, cam: D([-1.12, 1.78, -1.72], [-1.0, 1.75, -1.66], [0.62, 1.24, -0.9], 30),
    actors: [GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT], [4.2, "sit", { ...LEAN_SIT, sR: [-1.4, 0, 0.1], eR: [-1.4, 0, 0] }]], talk: [[0.2, 3.8], [4.3, 4.8]], face: [[0, "focus"]] })], update: lampLow,
    ov: (t) => <BigText t={t} at={4.3} out={5.0} text="1" size={240} color="#E8B04A" y={260} />, hudPulse: (t) => (t < 2 ? 0.5 + 0.5 * Math.sin(t * 9) : 0) },
  // 357.77 "There's a box in the garage that says Danny." 360.53 "Read the notebook inside."
  { at: 357.53, set: "garage", light: L.garage, focus: [0.2, 0.4, -0.6], shadow: 3, sat: 0.85, cam: D([0.2, 1.0, 1.4], [0.2, 0.85, 0.9], [0.2, 0.32, -0.6], 30), noHud: true,
    ov: (t) => <Tag t={t} at={0.6} text="📦 DANNY" x={860} y={300} /> },
  // 362.61 "Two." 363.71 Mom will tell you something 366.35 don't stay angry 367.75 keep you safe
  { at: 362.49, set: "kitchen", light: L.kitchenNight, focus: [-0.45, 0.8, -0.4], shadow: 4, sat: 0.85, noHud: true, cam: D([1.3, 1.45, 0.5], [1.15, 1.43, 0.4], [-0.45, 1.25, -0.4], 32),
    actors: [who("mom", CAST.mom, { x: -0.45, z: -0.4, yaw: PI / 2 }, { keys: [[0, "sit", { h: [0.3, 0, 0] }]], face: [[0, "sad"]], seed: 5 })], update: (h) => nightKitchen(h),
    ov: (t) => <BigText t={t} at={0.1} out={1.0} text="2" size={240} color="#E8B04A" y={260} /> },
  // 370.59 "Three." 371.85 girl in the yellow raincoat 373.91 more than four words
  { at: 370.47, macro: true, set: "nursery", light: L.nurseryNight, focus: [2.8, 1.3, 0.2], shadow: 2, cam: D([1.0, 1.45, 1.1], [1.2, 1.42, 0.95], [2.8, 1.3, 0.2], 36), update: lampLow,
    ov: (t) => <><BigText t={t} at={0.1} out={1.2} text="3" size={240} color="#E8B04A" y={260} /><BigText t={t} at={3.5} out={7.3} text="MORE THAN 4 WORDS" size={96} color="#f2c230" y={240} /></> },
  // 377.93 looks at the raincoat 380.65 smiles like a normal grandpa
  { at: 377.81, set: "nursery", light: L.nurseryNight, focus: [0.95, 1.2, -0.75], shadow: 3, cam: D([-1.12, 1.78, -1.72], [-1.0, 1.75, -1.66], [0.62, 1.24, -0.9], 32),
    actors: [GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT], [0.8, "sit", { ...LEAN_SIT, rx: 0.1, h: [0.0, -0.9, 0] }]], face: [[0, "neutral"], [2.9, "grin"]] })], update: lampLow },
  // 386.13 ask who she is 388.61 a hundred things 391.05 grab his finger
  { at: 386.01, macro: true, set: "nursery", light: L.nurseryNight, focus: [0.3, 0.7, -1.4], shadow: 2, cam: S([0.35, 1.55, -0.95], [0.15, 0.68, -1.4], 22),
    actors: [BABY(CRIB, babyLie([[0, "worried"], [5.2, "smile"]]))], update: lampLow,
    ov: (t) => <><Tag t={t} at={0.3} out={2.4} text="Who is she?" x={1150} y={300} /><Tag t={t} at={2.6} out={5.0} text="Is Dad…? Do I…? When…?" x={1050} y={300} /></> },

  // ============ THE QUESTION
  // 394.29 one thing you need to know 396.12 "Does Dad come back?"
  { at: 394.17, set: "nursery", light: L.nurseryNight, focus: [0, 1.0, -1.0], shadow: 4, cam: D([-0.5, 1.6, 1.4], [-0.45, 1.6, 1.2], [0.1, 1.4, -0.8], 32), inside: true,
    actors: [GHOST({ x: 0.0, z: -0.85, yaw: 0.2 }, { keys: [[0, "stand", { sL: [-0.9, 0, 0.1], sR: [-0.9, 0, -0.1], eL: [-0.8, 0, 0], eR: [-0.8, 0, 0], h: [0.2, 0, 0] }]], face: [[0, "worried"]] }), BABY(CRIB, babyLie([[0, "worried"]]))],
    update: lampLow, ov: (t) => <BigText t={t} at={1.9} out={4.2} text="DOES DAD COME BACK?" size={96} color="#F6F1E7" y={220} /> },
  // 398.49 can't ask 399.49 he knows 400.94 asked it too
  { at: 398.37, set: "nursery", light: L.nurseryNight, focus: [0.95, 1.2, -0.75], shadow: 3, cam: D([-1.12, 1.78, -1.72], [-1.0, 1.75, -1.66], [0.62, 1.24, -0.9], 28),
    actors: [GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT]], face: [[0, "sad"]] })], update: lampLow },
  // 404.00 looks out at the hallway, a gray jacket on a coat stand
  { at: 403.88, set: "hallway", light: L.hall, focus: [0.3, 1.2, -1.8], shadow: 3, noHud: true, cam: D([-0.7, 1.5, 1.4], [-0.4, 1.45, 0.6], [0.3, 1.25, -1.85], 38) },
  // 408.99 doesn't answer 411.02 some things you have to find out yourself
  { at: 408.87, set: "nursery", light: L.nurseryNight, focus: [0.95, 1.2, -0.75], shadow: 3, cam: D([-1.12, 1.78, -1.72], [-1.0, 1.75, -1.66], [0.62, 1.24, -0.9], 26),
    actors: [GP(GPCHAIR, { keys: [[0, "sit", { ...LEAN_SIT, h: [0.1, -0.6, 0] }], [1.6, "sit", LEAN_SIT]], talk: [[2.3, 6.0]], face: [[0, "sad"], [2.3, "smile"]] })], update: lampLow,
    ov: (t) => <QuoteCard t={t} at={2.3} out={6.2} text="Some things you have to find out yourself." /> },
  // 415.49 rocks you, slowly 420.46 not the big stuff 422.05 the small stuff
  { at: 415.37, set: "nursery", light: L.nurseryNight, focus: [0.2, 1.1, -0.5], shadow: 4, cam: D([-1.2, 1.55, 1.2], [-1.0, 1.55, 1.0], [0.2, 1.35, -0.5], 34),
    actors: [GP((t) => ({ x: 0.2, z: -0.5, yaw: -0.3 + 0.12 * Math.sin(t * 1.3) }), { keys: [[0, "stand", { ...CRADLE, ...STOOP }]], talk: [[1.0, 8.8]], face: [[0, "smile"]] }),
      BABY((t) => held(0.2, -0.5, -0.3 + 0.12 * Math.sin(t * 1.3), 0.98), babyLie([[0, "awe"]]))],
    update: (h, t) => { lampLow(h); snowFall(h, t); } },
  // 424.38 the pancakes Mom still makes
  { at: 424.26, set: "kitchen", light: L.memory, focus: [-0.45, 1.0, -0.4], shadow: 4, sat: 0.7, memory: true, noHud: true, cam: D([1.2, 1.5, 1.0], [1.05, 1.48, 0.85], [-0.45, 1.25, -0.4], 32),
    actors: [who("mom", CAST.mom, { x: -0.45, z: -0.4, yaw: PI / 2 }, { keys: [[0, "stand", { sR: [-0.9, 0, -0.2], eR: [-1.2, 0, 0] }]], face: [[0, "grin"]], seed: 5 })], update: noEnvelope,
    ov: (t) => <Tag t={t} at={0.3} text="🥞 still Saturdays" x={1150} y={330} /> },
  // 427.19 the day June was born and he fainted
  { at: 427.07, set: "hospital", light: L.memory, focus: [0.4, 0.6, 0.4], shadow: 3, sat: 0.6, memory: true, noHud: true, cam: S([1.8, 1.3, 2.0], [0.3, 0.4, 0.3], 38),
    actors: [who("max46", buildMaxV4, { x: 0.3, z: 0.3, y: 0.12, yaw: 0.4 }, { keys: [[0, "stand", { rx: -PI / 2 + 0.05 }]], face: [[0, "sleep"]] })],
    ov: (t) => <Tag t={t} at={0.6} text="*thud*" x={1150} y={330} color="#ff9a7a" /> },
  // 429.82 the night he finally learned to cook 432.61 things you haven't lived yet
  { at: 429.70, set: "nursery", light: L.nurseryNight, focus: [0.2, 1.2, -0.5], shadow: 3, cam: D([-0.5, 1.4, 0.6], [-0.45, 1.4, 0.5], [0.2, 1.3, -0.5], 26),
    actors: [GP((t) => ({ x: 0.2, z: -0.5, yaw: -0.3 + 0.12 * Math.sin(t * 1.3) }), { keys: [[0, "stand", { ...CRADLE, ...STOOP }]], talk: [[0, 4.6]], face: [[0, "grin"], [2.9, "smile"]] }),
      BABY((t) => held(0.2, -0.5, -0.3 + 0.12 * Math.sin(t * 1.3), 0.98), babyLie([[0, "smile"]]))], update: lampLow },
  // 435.08 you fall asleep twice 436.69 he keeps talking anyway
  { at: 434.96, macro: true, set: "nursery", light: L.nurseryNight, focus: [0.3, 0.7, -1.4], shadow: 2, cam: S([0.05, 1.55, -0.85], [0.05, 0.72, -1.4], 22),
    actors: [BABY(CRIB, babyLie([[0, "sleep"], [0.9, "neutral"], [1.4, "sleep"]]))], update: lampLow,
    ov: (t) => <Tag t={t} at={1.8} text="…and then your grandma said…" x={1000} y={330} /> },

  // ============ MIDNIGHT
  // 438.81 "Ten seconds left." 440.17 "You're still holding his finger."
  { at: 438.69, macro: true, set: "nursery", light: L.nurseryNight, focus: [0.3, 0.7, -1.4], shadow: 2, cam: S([-0.6, 1.4, -0.7], [0.3, 0.8, -1.3], 32),
    actors: [BABY(CRIB, babyLie([[0, "awe"]])), GP(GPCHAIR, { keys: [[0, "sit", { ...LEAN_SIT, sR: [-1.1, 0, 0.2], eR: [-0.4, 0, 0] }]], face: [[0, "sad"]] })], update: lampLow,
    ov: (t) => <ChapterTag text="11:59:50 PM" sub="T-00:00:10" t={t} align="right" />, hudPulse: (t) => 0.5 + 0.5 * Math.sin(t * 12) },
  // 442.20 squeeze twice 443.70 squeezes back twice
  { at: 442.08, macro: true, set: "nursery", light: L.nurseryNight, focus: [0.3, 0.7, -1.4], shadow: 2, cam: S([0.15, 1.3, -0.95], [-0.05, 0.7, -1.4], 24),
    actors: [BABY(CRIB, babyLie([[0, "focus"], [0.3, "sleep"], [0.45, "focus"], [0.7, "sleep"], [0.85, "smile"]], { blend: 0.05 }))], update: lampLow,
    ov: (t) => <><Tag t={t} at={0.25} out={3.6} text="squeeze · squeeze" x={1100} y={300} /><Tag t={t} at={1.7} out={3.9} text="squeeze · squeeze" x={1100} y={380} color="#F6F1E7" /></>, hudPulse: () => 1 },
  // 446.08 "That's how I knew too, he says."
  { at: 445.96, set: "nursery", light: L.nurseryNight, focus: [0.95, 1.2, -0.75], shadow: 3, cam: D([-1.12, 1.78, -1.72], [-1.0, 1.75, -1.66], [0.62, 1.24, -0.9], 24),
    actors: [GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT]], talk: [[0.1, 1.6]], face: [[0, "smile"]] })], update: lampLow,
    ov: (t) => <QuoteCard t={t} at={0.1} out={2.2} text="That's how I knew too." />, hudPulse: () => 1 },
  // 448.56 "Then everything goes white."
  { at: 448.44, set: "nursery", light: L.nurseryNight, focus: [0.4, 0.9, -1.1], shadow: 4, cam: D([-0.8, 1.6, 1.2], [-1.2, 1.9, 1.8], [0.4, 0.9, -1.1], 40),
    actors: [BABY(CRIB, babyLie([[0, "sleep"]])), GP(GPCHAIR, { keys: [[0, "sit", LEAN_SIT]], face: [[0, "smile"]] })], update: lampLow, noHud: true,
    ov: (t) => <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: ramp(t, 0.3, 1.2) }} /> },

  // ============ STINGER (2026)
  // 451.38 wake up in your own bed 452.79 nineteen again 453.64 stone still warm
  { at: 451.26, set: "bedroom", light: L.bedMorning, focus: [-1.5, 0.6, -1.0], shadow: 5, noHud: true, cam: HH(D([0.6, 1.4, 0.9], [0.3, 1.38, 0.6], [-1.6, 1.05, -1.1], 38)),
    actors: [MAX(MAXBED, { keys: [[0, "sit", { rx: -0.3 }], [0.4, "shockSit"], [1.6, "sit", { sL: [-0.9, 0, 0.3], sR: [-0.9, 0, -0.3], eL: [-1.3, 0, 0], eR: [-1.3, 0, 0], h: [0.4, 0, 0] }]], face: [[0, "shock"], [1.6, "awe"]] }, { attach: amberStone("L", 0.7) })],
    update: (h) => { h.stone.visible = false; h.stoneGlow.material.opacity = 0; },
    ov: (t) => <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 1 - ramp(t, 0, 0.8) }} /> },
  // 455.64 phone buzzes 456.88 unknown number 458.99 the text
  { at: 455.52, set: "bedroom", light: L.bedMorning, focus: [-1.6, 1.0, -1.05], shadow: 3, noHud: true, cam: D([-0.6, 1.4, -0.4], [-0.7, 1.38, -0.5], [-1.65, 1.15, -1.05], 30),
    actors: [MAX(MAXBED, { keys: [[0, "phone"]], face: [[0, "confused"], [3.6, "awe"]] }, { attach: phoneProp })],
    ov: (t) => <PhoneText t={t} at={3.3} from="Unknown number" text="Sixty years is a long way to go. Glad you came back. — D" /> },
  // 465.11 CTA + end card
  { at: 464.99, set: "studio", light: L.studio, focus: [0, 0.5, 0], shadow: 4, noHud: true, cam: S([0, 1.15, 4.8], [0, 1.0, 0], 32),
    actors: [MAX({ x: -1.35, z: 0, yaw: 0.35 }, { keys: [[0, "stand"], [0.8, "wave"], [3.2, "stand"]], face: [[0, "smile"]] }, { attach: amberStone("L", 0.8) }),
      GP({ x: -0.5, z: 0.1, yaw: -0.15 }, { keys: [[0, "stand", STOOP], [1.4, "wave", STOOP], [3.6, "stand", STOOP]], face: [[0, "grin"]] })],
    ov: (t) => <EndCard9 t={t} /> },
];

export const END = 482.98;
export const SHOTS: ShotDef[] = SHOTS_RAW;
export const CUTS: number[] = [...SHOTS_RAW.map((s) => s.at ?? 0), END];
void clamp01;

/** thumbnail: Grandpa Max holding Baby Max, face to face */
export const THUMB: ShotDef = {
  at: 0, set: "nursery", light: L.nurseryEve, focus: [0.2, 1.3, -0.5], shadow: 3, macro: true,
  cam: S([-0.45, 1.5, 0.7], [0.25, 1.32, -0.5], 30),
  actors: [GP({ x: 0.2, z: -0.5, yaw: -0.45 }, { keys: [[0, "stand", { ...CRADLE, ...STOOP, h: [0.3, 0, 0] }]], face: [[0, "awe"]] }), BABY(held(0.2, -0.5, -0.45, 0.98), babyLie([[0, "shock"]]))],
};

/** thumbnail halves: Grandpa's face (left) and Baby Max's face (right) */
export const THUMB_GP: ShotDef = {
  set: "nursery", light: L.nurseryEve, focus: [0, 1.4, 0], shadow: 3, macro: true,
  cam: S([1.15, 1.55, 1.05], [0, 1.5, 0], 30),
  actors: [GP({ x: 0, z: 0, yaw: PI / 2 - 0.35 }, { keys: [[0, "stand", { h: [0.05, 0, 0] }]], face: [[0, "awe"]] })],
};
export const THUMB_BABY: ShotDef = {
  set: "hospital", light: L.hosp, focus: [0.2, 0.8, -1], shadow: 2, macro: true, cam: S([0.2, 1.5, -0.8], babyCam(), 24),
  actors: [BABY(CART, babyLie([[0, "shock"]]))],
};

/** thumbnail v2 (9 Dec, CTR fix): one frame, night nursery. Grandpa Max cradles Baby Max with a knowing smile;
 *  the ghost MAX (19) stands right behind the baby, shocked. Text "HE'S ME" is added in V09Thumb2. */
export const THUMB2 = (v: { cam: [V3, V3, number]; gpFace?: string; ghost?: At; eve?: boolean; babyY?: number; macro?: boolean }): ShotDef => ({
  set: "nursery", light: v.eve ? L.nurseryEve : L.nurseryNight, focus: [0.2, 1.35, -0.5], shadow: 3, macro: v.macro ?? false,
  cam: S(v.cam[0], v.cam[1], v.cam[2]),
  actors: [
    GP({ x: 0.2, z: -0.5, yaw: -0.45 }, { keys: [[0, "stand", { ...CRADLE, ...STOOP, h: [0.3, 0, 0] }]], face: [[0, (v.gpFace ?? "smile") as any]] }),
    BABY(held(0.2, -0.5, -0.45, v.babyY ?? 0.98), babyLie([[0, "shock"]])),
    GHOST(v.ghost ?? { x: -0.55, z: -1.0, yaw: 0.5 }, { keys: [[0, "stand"]], face: [[0, "shock"]] }),
  ],
  update: (h) => { h.lamp && (h.lamp.intensity = 2.2); },
});
