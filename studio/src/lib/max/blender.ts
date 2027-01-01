/**
 * Characters modelled in Blender (studio/blender/*.py -> public/assets/character/<NAME>/*.glb).
 * The .glb keeps the same joint names as the code-built rigs, so poses, faces and props work unchanged.
 * Loading is async: a composition calls useBlenderCast() and renders nothing until it returns true;
 * after that buildMaxBlender() is synchronous like the other builders.
 */
import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MAX_COLORS } from "./buildMax";
import { addLens, type Rig } from "../../episodes/v04/people";

export const BLENDER_CAST = { max: "assets/character/MAX/max_blender.glb" } as const;
export type CastName = keyof typeof BLENDER_CAST;
const cache: Partial<Record<CastName, THREE.Object3D>> = {};
const pending: Partial<Record<CastName, Promise<void>>> = {};

// exact colours by Blender material name, so recolour()/colour tests on the rig keep working
const EXTRA: Record<string, number> = { eyeW: 0xffffff, pupil: 0x2a1a12, glint: 0xffffff, mouthIn: 0x3a1414, sole: 0xffffff };
const hexOf = (name: string): number | undefined => (MAX_COLORS as Record<string, number>)[name] ?? EXTRA[name];

function load(name: CastName) {
  if (!pending[name]) pending[name] = new GLTFLoader().loadAsync(staticFile(BLENDER_CAST[name])).then((g) => { cache[name] = g.scene.getObjectByName("MAX") ?? g.scene; });
  return pending[name]!;
}
/** preload the Blender models a composition needs; false until they are ready */
export function useBlenderCast(names: CastName[] = ["max"]): boolean {
  const [ok, set] = useState(() => names.every((n) => cache[n]));
  useEffect(() => {
    if (ok) return;
    const h = delayRender("blender cast"); let live = true;
    Promise.all(names.map(load)).then(() => { if (live) set(true); continueRender(h); });
    return () => { live = false; };
  }, []); // eslint-disable-line
  return ok;
}

function rigFrom(name: CastName): Rig {
  const src = cache[name]; if (!src) throw new Error(`Blender model "${name}" is not loaded: call useBlenderCast() in the composition`);
  const root = src.clone(true) as THREE.Group; root.name = "MAX";
  const mats = new Map<THREE.Material, THREE.Material>();
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    m.castShadow = true; m.receiveShadow = true;
    const old = m.material as THREE.MeshStandardMaterial;
    if (!mats.has(old)) {
      const hex = hexOf(old.name);
      const nu: THREE.Material = old.name === "glint" ? new THREE.MeshBasicMaterial({ color: 0xffffff }) : old.clone();
      if (hex !== undefined) (nu as THREE.MeshStandardMaterial).color.setHex(hex);
      nu.name = old.name; mats.set(old, nu);
    }
    m.material = mats.get(old)!;
  });
  const g = (n: string) => { const o = root.getObjectByName(n); if (!o) throw new Error(`joint "${n}" missing in ${name}.glb`); return o as THREE.Group; };
  const arm = (L: string) => ({ sh: g("shoulder" + L), el: g("elbow" + L), wr: g("wrist" + L) });
  const leg = (L: string) => ({ hip: g("hip" + L), knee: g("knee" + L) });
  const mouthO = g("mouthO") as unknown as THREE.Mesh; mouthO.visible = false;
  const rig: Rig = {
    root, head: g("head"), eyes: g("eyes"), mouth: g("mouth") as unknown as THREE.Mesh, mouthO,
    brows: [g("browL") as unknown as THREE.Mesh, g("browR") as unknown as THREE.Mesh],
    armL: arm("L"), armR: arm("R"), legL: leg("L"), legR: leg("R"),
    dispose: () => { mats.forEach((m) => m.dispose()); },
  };
  rig.glasses = g("glasses");
  return rig;
}

/** MAX from Blender, drop-in for buildMaxV4 (same joints, glasses group and glowing lenses) */
export function buildMaxBlender(): Rig {
  const rig = rigFrom("max"); addLens(rig, rig.glasses!); return rig;
}
