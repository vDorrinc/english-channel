/**
 * Deterministic clip sequencer on top of THREE.AnimationMixer.
 *
 * Remotion renders frames out of order and in parallel, so we never let the
 * mixer "advance". For each frame we compute every action's local time and
 * weight from the scene time alone, then call mixer.update(0).
 * Same frame number → same pose, always.
 */
import * as THREE from "three";
import type { ClipName } from "./clips";

export type ClipEntry = {
  clip: ClipName;
  start: number;        // seconds, scene time
  end?: number;         // seconds; omit = until scene end
  fadeIn?: number;      // seconds (cross-fade from whatever was before)
  fadeOut?: number;     // seconds
  loop?: boolean;       // loop the clip; otherwise hold the last frame
  speed?: number;       // playback rate (1 = authored speed)
  weight?: number;      // max weight (layers such as blink use 1)
};

const smooth = (k: number) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

export function envelope(e: ClipEntry, t: number): number {
  const end = e.end ?? Infinity;
  if (t < e.start || t >= end) return 0;
  const fi = e.fadeIn ?? 0, fo = e.fadeOut ?? 0;
  let w = 1;
  if (fi > 0) w = Math.min(w, smooth((t - e.start) / fi));
  if (fo > 0 && end !== Infinity) w = Math.min(w, smooth((end - t) / fo));
  return w * (e.weight ?? 1);
}

export class ClipPlayer {
  mixer: THREE.AnimationMixer;
  actions = new Map<string, THREE.AnimationAction>();
  constructor(root: THREE.Object3D, private library: Record<string, THREE.AnimationClip>) {
    this.mixer = new THREE.AnimationMixer(root);
  }
  private action(entry: ClipEntry, i: number) {
    const key = entry.clip + "#" + i;
    let a = this.actions.get(key);
    if (!a) {
      const clip = this.library[entry.clip];
      if (!clip) throw new Error(`Unknown MAX clip "${entry.clip}"`);
      // each timeline entry gets its own action so the same clip can appear twice
      a = this.mixer.clipAction(clip.clone(), undefined, THREE.NormalAnimationBlendMode);
      a.setLoop(THREE.LoopRepeat, Infinity);
      a.play();
      this.actions.set(key, a);
    }
    return a;
  }
  /** Pose the rig for scene time t (seconds). */
  apply(timeline: ClipEntry[], t: number) {
    timeline.forEach((e, i) => {
      const a = this.action(e, i);
      const w = envelope(e, t);
      const dur = a.getClip().duration;
      const local = Math.max(0, (t - e.start) * (e.speed ?? 1));
      a.time = e.loop ? local % dur : Math.min(local, dur - 1e-4);
      a.enabled = true;
      a.setEffectiveWeight(w);
    });
    this.mixer.update(0);
  }
  dispose() { this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.mixer.getRoot()); }
}
