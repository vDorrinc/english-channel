/**
 * <MaxActor> — places the locked MAX model in a scene and poses it.
 *
 *   mover(t)    → { x, z, yaw }  root motion (path), world space
 *   timeline    → ClipEntry[]    which clips play when (see clipTimeline.ts)
 *
 * Hierarchy:  mover (scene moves this)  →  MAX (clips animate this)  →  joints
 */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildMax, type MaxRig } from "./buildMax";
import { buildClipLibrary } from "./clips";
import { ClipPlayer, type ClipEntry } from "./clipTimeline";

export type MoverFn = (t: number) => { x: number; z: number; yaw: number; y?: number };

export const MaxActor: React.FC<{ t: number; mover: MoverFn; timeline: ClipEntry[]; onPose?: (rig: MaxRig) => void; build?: () => MaxRig }> = ({ t, mover, timeline, onPose, build }) => {
  const { scene } = useThree();
  const actor = useMemo(() => {
    const rig = (build ?? buildMax)();
    const moverGroup = new THREE.Group(); moverGroup.name = "MAX_mover"; moverGroup.add(rig.root);
    const player = new ClipPlayer(rig.root, buildClipLibrary());
    return { rig, moverGroup, player };
  }, []);
  useLayoutEffect(() => {
    scene.add(actor.moverGroup);
    return () => { scene.remove(actor.moverGroup); actor.player.dispose(); actor.rig.dispose(); };
  }, [scene, actor]);
  useLayoutEffect(() => {
    const m = mover(t);
    actor.moverGroup.position.set(m.x, m.y ?? 0, m.z);
    actor.moverGroup.rotation.set(0, m.yaw, 0);
    actor.player.apply(timeline, t);
    onPose?.(actor.rig);
  });
  return null;
};

/**
 * Path helper: walk along waypoints at WALK_SPEED, then stand still.
 * Returns a MoverFn plus the time MAX arrives, so clips can be timed to it.
 */
export function walkPath(points: [number, number][], startTime: number, speed: number, finalYaw?: number) {
  const segs: { a: THREE.Vector2; b: THREE.Vector2; len: number; t0: number }[] = [];
  let acc = startTime;
  for (let i = 0; i < points.length - 1; i++) {
    const a = new THREE.Vector2(...points[i]), b = new THREE.Vector2(...points[i + 1]), len = a.distanceTo(b);
    segs.push({ a, b, len, t0: acc }); acc += len / speed;
  }
  const arrive = acc;
  const yawOf = (s: { a: THREE.Vector2; b: THREE.Vector2 }) => Math.atan2(s.b.x - s.a.x, s.b.y - s.a.y);
  const fn: MoverFn = (t) => {
    if (t <= startTime) { const s = segs[0]; return { x: s.a.x, z: s.a.y, yaw: yawOf(s) }; }
    for (const s of segs) {
      const t1 = s.t0 + s.len / speed;
      if (t < t1) { const k = (t - s.t0) / (s.len / speed); const p = s.a.clone().lerp(s.b, k); return { x: p.x, z: p.y, yaw: yawOf(s) }; }
    }
    const last = segs[segs.length - 1];
    // after arriving, ease the body round to finalYaw over 0.6 s
    const k = Math.min(1, (t - arrive) / 0.6), y0 = yawOf(last), y1 = finalYaw ?? y0;
    return { x: last.b.x, z: last.b.y, yaw: y0 + (y1 - y0) * (k * k * (3 - 2 * k)) };
  };
  return { mover: fn, arrive };
}
