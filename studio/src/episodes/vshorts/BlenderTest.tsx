/** Side-by-side check: code-built MAX (left) and Blender-built MAX (right), same poses, same light. */
import React from "react";
import { useCurrentFrame } from "remotion";
import { Cam } from "../../lib/camera/rig";
import { loadBrandFonts } from "../../lib/util/fonts";
import { buildMaxV4 } from "../v04/people";
import { buildMaxBlender, useBlenderCast } from "../../lib/max/blender";
import { VShot } from "./Vertical";
import { AM, DAY } from "./kit";
import { street } from "./family";
import type { ShotDef } from "../v08/shots";
import type { Perf } from "../v04/anim";

const P: Perf[] = [
  { keys: [[0, "stand"]], face: [[0, "neutral"]] },
  { keys: [[0, "stand"]], face: [[0, "neutral"]] },
  { keys: [[0, "shock"]], face: [[0, "shock"]] },
  { keys: [[0, "stand", { sR: [-0.3, 0, 0.62], eR: [-2.45, 0, 0], wR: [0, 0, -0.3], h: [0.05, 0.1, -0.1], sL: [-0.9, 0, 0.1], eL: [-0.7, 0, 0] }]], face: [[0, "confused"]] },
  { keys: [[0, "stand"]], face: [[0, "neutral"]] },
  { keys: [[0, "stand"]], face: [[0, "neutral"]] },
];
const YAW = [0, 0.7, 0, -0.5, 3.14, 0];
const CAMS = [
  Cam.static([0, 1.05, 6.4], [0, 0.93, 0], 30), Cam.static([0, 1.05, 6.4], [0, 0.93, 0], 30), Cam.static([0, 1.05, 6.4], [0, 0.93, 0], 30),
  Cam.static([0, 1.05, 6.4], [0, 0.93, 0], 30), Cam.static([0, 1.05, 6.4], [0, 0.93, 0], 30), Cam.static([0.3, 1.6, 3.0], [0, 1.52, 0], 30),
];
const Label: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "space-around", font: "400 58px 'Archivo Black'", color: "#F6F1E7", WebkitTextStroke: "10px #1B1A1F", paintOrder: "stroke fill" }}>
    <span>NOW (code)</span><span style={{ color: "#E8B04A" }}>BLENDER</span>
  </div>
);
export const BLENDER_TEST_FRAMES = P.length;
export const BlenderTest: React.FC = () => {
  loadBrandFonts(); const i = useCurrentFrame(); const ok = useBlenderCast(["max"]);
  if (!ok) return null;
  const dx = i === 5 ? 0.34 : 0.48;
  const def: ShotDef = {
    at: 0, set: "street", light: i % 2 ? AM : DAY, focus: [0, 1, 0], cam: CAMS[i],
    actors: [
      { id: "code", build: buildMaxV4, at: { x: -dx, z: 0, yaw: YAW[i] }, perf: P[i] },
      { id: "blender", build: buildMaxBlender, at: { x: dx, z: 0, yaw: YAW[i] }, perf: P[i] }],
    update: (h, t) => street(h, t, { bare: true }), ov: () => <Label />,
  };
  return <VShot s={def} t={0.6} dur={3} k={"bt" + i} />;
};
