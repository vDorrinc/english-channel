/**
 * <LightRig> — applies a LightPreset to the current three.js scene:
 * background, fog, hemisphere ambient, key (shadow-casting), fill, rim.
 * The key light's shadow camera is centred on `focus` so shadows stay sharp
 * where the action is (cheap: one 2048² shadow map).
 */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { LightPreset } from "./presets";

export const LightRig: React.FC<{ preset: LightPreset; focus: [number, number, number]; shadowSize?: number; dim?: number }> = ({ preset, focus, shadowSize = 12, dim = 0 }) => {
  const { scene, gl } = useThree();
  const L = useMemo(() => {
    const hemi = new THREE.HemisphereLight();
    const key = new THREE.DirectionalLight(); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
    const fill = new THREE.DirectionalLight(), rim = new THREE.DirectionalLight();
    const g = new THREE.Group(); g.add(hemi, key, key.target, fill, fill.target, rim, rim.target);
    return { hemi, key, fill, rim, g };
  }, []);
  useLayoutEffect(() => { scene.add(L.g); return () => { scene.remove(L.g); L.key.shadow.map?.dispose(); }; }, [scene, L]);
  useLayoutEffect(() => {
    const p = preset, f = new THREE.Vector3(...focus), k = 1 - dim;   // dim: 0..1 darkening (e.g. a looming shadow)
    scene.background = new THREE.Color(p.sky);
    scene.fog = p.fog ? new THREE.FogExp2(p.fog.color, p.fog.density) : null;
    L.hemi.color.setHex(p.hemi.sky); L.hemi.groundColor.setHex(p.hemi.ground); L.hemi.intensity = p.hemi.intensity * (1 - dim * 0.5);
    const place = (l: THREE.DirectionalLight, d: [number, number, number], dist: number) => { l.target.position.copy(f); l.position.copy(f).add(new THREE.Vector3(...d).normalize().multiplyScalar(dist)); };
    L.key.color.setHex(p.key.color); L.key.intensity = p.key.intensity * k; L.key.castShadow = p.key.shadow; place(L.key, p.key.dir, 25);
    const sc = L.key.shadow.camera; sc.left = -shadowSize; sc.right = shadowSize; sc.top = shadowSize; sc.bottom = -shadowSize; sc.near = 1; sc.far = 60; sc.updateProjectionMatrix();
    L.fill.color.setHex(p.fill.color); L.fill.intensity = p.fill.intensity * k; place(L.fill, p.fill.dir, 20);
    L.rim.color.setHex(p.rim.color); L.rim.intensity = p.rim.intensity * k; place(L.rim, p.rim.dir, 20);
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = p.exposure;
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  });
  return null;
};
