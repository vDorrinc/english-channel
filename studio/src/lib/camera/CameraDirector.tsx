/** <CameraDirector> — drives the default three.js camera from a CamShot list (see rig.ts). */
import React, { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { directCamera, type CamCtx, type CamShot } from "./rig";

export const CameraDirector: React.FC<{ t: number; shots: CamShot[]; ctx: CamCtx }> = ({ t, shots, ctx }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const p = directCamera(shots, t, ctx);
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.copy(p.pos); cam.fov = p.fov; cam.near = 0.03; cam.far = 600;
    cam.updateProjectionMatrix(); cam.lookAt(p.look); cam.updateMatrixWorld();
  });
  return null;
};
