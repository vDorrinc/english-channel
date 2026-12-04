/**
 * Shared materials + brand palette. One material per colour, cached, so
 * environments share GPU resources. Matte (roughness ~0.8) toy look; inked
 * outlines via an inverted hull (same technique as MAX).
 */
import * as THREE from "three";

export const BRAND = {
  navy: "#1F2F5E", amber: "#E8B04A", sky: "#A9C8F0", ink: "#1B1A1F", cream: "#F6F1E7",
} as const;

/** Environment palette (low saturation so MAX's navy + amber stay the focal point). */
export const PAL = {
  snow: 0xf2f6fa, snowShade: 0xdfe7ef, pineDark: 0x2f5d50, pineLight: 0x3f7a66, bark: 0x5b4030,
  rock: 0x8d939b, rockDark: 0x6f747d, grass: 0x7dba5a, dirt: 0x8a6a48, mountain: 0x9fb3c4,
  wood: 0xa57b52, woodDark: 0x6b4a35, wall: 0xefe3cf, roof: 0x8a4b3a, water: 0x4f97b8, ink: 0x1b1a1f,
} as const;

export class MaterialLibrary {
  private cache = new Map<string, THREE.Material>();
  readonly ink = new THREE.MeshBasicMaterial({ color: PAL.ink, side: THREE.BackSide });
  /** matte "toy" surface */
  matte(color: number, roughness = 0.85): THREE.MeshStandardMaterial {
    const key = `m${color}_${roughness}`;
    if (!this.cache.has(key)) this.cache.set(key, new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, flatShading: false }));
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }
  /** faceted low-poly surface (rocks, mountains, pine layers) */
  faceted(color: number): THREE.MeshStandardMaterial {
    const key = `f${color}`;
    if (!this.cache.has(key)) this.cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, flatShading: true }));
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }
  /** Adds an inked outline (inverted hull) to a mesh. Use on hero props only. */
  outline(mesh: THREE.Mesh, thickness = 1.04) {
    const hull = new THREE.Mesh(mesh.geometry, this.ink);
    hull.scale.setScalar(thickness);
    mesh.add(hull);
    return mesh;
  }
  dispose() { this.cache.forEach((m) => m.dispose()); this.ink.dispose(); this.cache.clear(); }
}
