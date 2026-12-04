/**
 * Look-dev stills for the MAX v3 prototype (one setup per frame):
 *   0  v2 (left) vs v3 (right), neutral studio light, front 3/4
 *   1  v3 turnaround: front / 3/4 / side / back
 *   2  v3 close-up, dark room lit by a warm window practical + cool moon rim
 *   3  v3 bright stylised daylight, surprised pose
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MaxActor } from "../lib/max/MaxActor";
import { buildMax } from "../lib/max/buildMax";
import { buildMaxV3 } from "../lib/max/buildMaxV3";
import type { ClipEntry } from "../lib/max/clipTimeline";
import { LightRig } from "../lib/lighting/LightRig";
import { LIGHTS, type LightPreset } from "../lib/lighting/presets";
import { CameraDirector } from "../lib/camera/CameraDirector";
import { Cam } from "../lib/camera/rig";
import { MaterialLibrary, PAL } from "../lib/materials/palette";
import { loadBrandFonts } from "../lib/util/fonts";

const NIGHT_ROOM: LightPreset = {
  sky: 0x070b16, hemi: { sky: 0x34406a, ground: 0x0a0a12, intensity: 0.25 },
  key: { color: 0xffb468, intensity: 0.0, dir: [3, 3, 4], shadow: true },
  fill: { color: 0x2a3f7a, intensity: 0.25, dir: [-4, 2, 3] },
  rim: { color: 0x7fa6ff, intensity: 2.2, dir: [-2, 3, -5] }, exposure: 1.1,
};
const BRIGHT: LightPreset = {
  sky: 0xbfe3ff, hemi: { sky: 0xffffff, ground: 0xc9a46a, intensity: 1.0 },
  key: { color: 0xfff0d8, intensity: 2.8, dir: [4, 6, 5], shadow: true },
  fill: { color: 0xbfd8ff, intensity: 0.6, dir: [-5, 2, 3] },
  rim: { color: 0xffe2b0, intensity: 1.4, dir: [-2, 4, -6] }, exposure: 1.0,
};

const Props: React.FC<{ setup: number }> = ({ setup }) => {
  const { scene } = useThree();
  const g = useMemo(() => {
    const M = new MaterialLibrary(); const grp = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 64), M.matte(setup === 2 ? 0x2a2230 : setup === 3 ? 0xe9d3a0 : 0x2b3a6e, 0.9));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; grp.add(floor);
    if (setup === 2) {
      // back wall with a glowing window (the practical light source) + warm point light
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), M.matte(0x1c2030, 0.95)); wall.position.set(0, 2.5, -1.6); wall.receiveShadow = true; grp.add(wall);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ color: 0xffc27a })); win.position.set(1.3, 1.8, -1.58); grp.add(win);
      const warm = new THREE.PointLight(0xffa860, 14, 7, 1.6); warm.position.set(0.9, 1.75, 0.6); warm.castShadow = true; grp.add(warm);
      const screen = new THREE.PointLight(0x5fd0ff, 0.5, 2.2, 2); screen.position.set(-0.35, 1.2, 0.55); grp.add(screen);
    }
    if (setup === 3) {
      [[-2.5, -3, 0x6fbf73], [2.8, -3.5, 0xf2a03d], [-4, -6, 0x4fa36a]].forEach(([x, z, c]) => {
        const t = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 16), M.matte(c as number, 0.8)); t.position.set(x as number, 1.4, z as number); t.castShadow = true; grp.add(t);
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1, 10), M.matte(PAL.bark)); tr.position.set(x as number, 0.5, z as number); grp.add(tr);
      });
    }
    return grp;
  }, [setup]);
  useLayoutEffect(() => { scene.add(g); return () => { scene.remove(g); }; }, [scene, g]);
  return null;
};

const idle: ClipEntry[] = [{ clip: "idle", start: 0, loop: true }];
const surprisedTl: ClipEntry[] = [{ clip: "surprised", start: -1.4 }];
const worried: ClipEntry[] = [{ clip: "idle", start: 0, loop: true }, { clip: "faceWorried", start: -1, loop: true }];

export const MaxLookdev: React.FC = () => {
  loadBrandFonts();
  const setup = useCurrentFrame(); const { width, height } = useVideoConfig();
  const label = ["MAX v2 (approved)  vs  MAX v3 (prototype)", "MAX v3 — turnaround", "MAX v3 — night, practical light", "MAX v3 — bright stylised day"][setup];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, position: [0, 1.4, 6] }}>
        <LightRig preset={setup === 2 ? NIGHT_ROOM : setup === 3 ? BRIGHT : LIGHTS.studio} focus={[0, 0.9, 0]} shadowSize={6} />
        <Props setup={setup} />
        {setup === 0 && (<>
          <MaxActor t={1} mover={() => ({ x: -0.75, z: 0, yaw: 0.25 })} timeline={idle} build={buildMax} />
          <MaxActor t={1} mover={() => ({ x: 0.75, z: 0, yaw: -0.25 })} timeline={idle} build={buildMaxV3} />
          <CameraDirector t={0} shots={[{ start: 0, end: 1, cam: Cam.static([0, 1.15, 5.6], [0, 0.95, 0], 30) }]} ctx={{}} />
        </>)}
        {setup === 1 && (<>
          {[0, 0.8, Math.PI / 2, Math.PI].map((yaw, i) => <MaxActor key={i} t={1} mover={() => ({ x: -2.4 + i * 1.6, z: 0, yaw })} timeline={idle} build={buildMaxV3} />)}
          <CameraDirector t={0} shots={[{ start: 0, end: 1, cam: Cam.static([0, 1.05, 7.2], [0, 0.88, 0], 30) }]} ctx={{}} />
        </>)}
        {setup === 2 && (<>
          <MaxActor t={1} mover={() => ({ x: 0, z: 0, yaw: 0.35 })} timeline={worried} build={buildMaxV3} />
          <CameraDirector t={0} shots={[{ start: 0, end: 1, cam: Cam.static([-0.55, 1.45, 1.85], [0.05, 1.42, 0], 32) }]} ctx={{}} />
        </>)}
        {setup === 3 && (<>
          <MaxActor t={1} mover={() => ({ x: 0, z: 0, yaw: -0.3 })} timeline={surprisedTl} build={buildMaxV3} />
          <CameraDirector t={0} shots={[{ start: 0, end: 1, cam: Cam.static([0.9, 0.7, 3.6], [0, 1.05, 0], 30) }]} ctx={{}} />
        </>)}
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 60, top: 44, font: "900 40px Nunito", color: "#F6F1E7", WebkitTextStroke: "8px #1F2F5E", paintOrder: "stroke fill" }}>{label}</div>
    </AbsoluteFill>
  );
};
