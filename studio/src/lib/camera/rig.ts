/**
 * Cinematic camera presets. A preset is a pure function of scene time:
 *   (t, ctx) => { pos, look, fov }
 * so cameras are deterministic and can be cut or blended by the director.
 *
 * All motion uses eased interpolation over the shot's local time `u` in [0, 1].
 */
import * as THREE from "three";
import { easeInOutCubic, lerp, noise1, smoothstep } from "../util/random";

export type CamPose = { pos: THREE.Vector3; look: THREE.Vector3; fov: number };
export type V3 = [number, number, number];
export type CamCtx = { /** world position of the tracked subject at time t */ subject?: (t: number) => THREE.Vector3; subjectYaw?: (t: number) => number };
export type CamPreset = (t: number, u: number, ctx: CamCtx) => CamPose;

const v = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const ease = (u: number, kind: "smooth" | "cubic" | "linear" = "cubic") => (kind === "linear" ? u : kind === "smooth" ? smoothstep(u) : easeInOutCubic(u));

export const Cam = {
  /** locked-off shot */
  static: (pos: V3, look: V3, fov = 38): CamPreset => () => ({ pos: v(pos), look: v(look), fov }),

  /** straight dolly between two positions, looking at a fixed point (or a second point) */
  dolly: (from: V3, to: V3, look: V3, o: { lookTo?: V3; fov?: number; fovTo?: number; ease?: "smooth" | "cubic" | "linear" } = {}): CamPreset =>
    (_t, u) => { const k = ease(u, o.ease); return { pos: v(from).lerp(v(to), k), look: v(look).lerp(v(o.lookTo ?? look), k), fov: lerp(o.fov ?? 38, o.fovTo ?? o.fov ?? 38, k) }; },

  /**
   * Tracking shot: camera stays at `offset` from the moving subject.
   * offset is in the subject's LOCAL frame when `local` is true
   * (x = subject's right, z = in front of subject), else world frame.
   * `lag` (seconds) makes the camera follow slightly behind for a natural feel.
   */
  track: (offset: V3, lookOffset: V3 = [0, 1.3, 0], o: { local?: boolean; lag?: number; fov?: number; offsetTo?: V3 } = {}): CamPreset =>
    (t, u, ctx) => {
      if (!ctx.subject) throw new Error("track camera needs ctx.subject");
      const lag = o.lag ?? 0.25;
      const target = ctx.subject(t), lagged = ctx.subject(t - lag);
      let off = v(offset); if (o.offsetTo) off.lerp(v(o.offsetTo), easeInOutCubic(u));
      if (o.local && ctx.subjectYaw) off.applyAxisAngle(new THREE.Vector3(0, 1, 0), ctx.subjectYaw(t - lag));
      return { pos: lagged.clone().add(off), look: target.clone().add(v(lookOffset)), fov: o.fov ?? 38 };
    },

  /** orbit around a point */
  orbit: (center: V3, radius: number, height: number, fromDeg: number, toDeg: number, o: { fov?: number; lookY?: number } = {}): CamPreset =>
    (_t, u) => {
      const a = THREE.MathUtils.degToRad(lerp(fromDeg, toDeg, easeInOutCubic(u)));
      const c = v(center);
      return { pos: new THREE.Vector3(c.x + Math.sin(a) * radius, c.y + height, c.z + Math.cos(a) * radius), look: c.clone().setY(c.y + (o.lookY ?? 1.2)), fov: o.fov ?? 38 };
    },

  /** crane up/down while keeping the subject framed */
  crane: (base: V3, fromY: number, toY: number, look: V3, o: { fov?: number } = {}): CamPreset =>
    (_t, u) => { const p = v(base); p.y = lerp(fromY, toY, easeInOutCubic(u)); return { pos: p, look: v(look), fov: o.fov ?? 38 }; },

  /** push in toward a subject's face (dist → distTo metres in front of the head) */
  pushIn: (dist: number, distTo: number, o: { height?: number; side?: number; fov?: number; fovTo?: number } = {}): CamPreset =>
    (t, u, ctx) => {
      if (!ctx.subject || !ctx.subjectYaw) throw new Error("pushIn needs subject + subjectYaw");
      const head = ctx.subject(t).add(new THREE.Vector3(0, o.height ?? 1.62, 0));
      const yaw = ctx.subjectYaw(t), k = easeInOutCubic(u), d = lerp(dist, distTo, k);
      const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      return { pos: head.clone().addScaledVector(fwd, d).addScaledVector(right, o.side ?? 0.08).add(new THREE.Vector3(0, 0.03, 0)), look: head.clone().add(new THREE.Vector3(0, -0.03, 0)), fov: lerp(o.fov ?? 34, o.fovTo ?? o.fov ?? 34, k) };
    },
};

/** Gentle handheld drift (seeded, deterministic). amplitude in metres. */
export function handheld(preset: CamPreset, amp = 0.015, seed = 9): CamPreset {
  const nx = noise1(seed), ny = noise1(seed + 1), nz = noise1(seed + 2);
  return (t, u, ctx) => { const p = preset(t, u, ctx); p.pos.add(new THREE.Vector3(nx(t * 0.9) * amp, ny(t * 0.8) * amp, nz(t * 0.7) * amp * 0.5)); return p; };
}

/** One shot in a camera timeline. Shots cut by default; set `blendIn` for a soft move-in from the previous shot. */
export type CamShot = { start: number; end: number; cam: CamPreset; blendIn?: number };

export function directCamera(shots: CamShot[], t: number, ctx: CamCtx): CamPose {
  let i = shots.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < shots[0].start ? 0 : shots.length - 1;
  const s = shots[i];
  const u = (t - s.start) / Math.max(1e-6, s.end - s.start);
  const pose = s.cam(t, Math.max(0, Math.min(1, u)), ctx);
  if (s.blendIn && i > 0 && t - s.start < s.blendIn) {
    const p = shots[i - 1], k = easeInOutCubic((t - s.start) / s.blendIn);
    const prev = p.cam(t, 1, ctx);
    return { pos: prev.pos.lerp(pose.pos, k), look: prev.look.lerp(pose.look, k), fov: lerp(prev.fov, pose.fov, k) };
  }
  return pose;
}
