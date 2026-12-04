/** V09 cast sheet (still): MAX · Grandpa Max · ghost MAX · baby · June · Sam · nurse, plus set previews by frame. */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ShotView } from "../v05/Episode";
import type { ShotDef } from "../v05/shots";
import { buildMaxV4 } from "../v04/people";
import { LIGHTS } from "../../lib/lighting/presets";
import { Cam } from "../../lib/camera/rig";
import { loadBrandFonts } from "../../lib/util/fonts";
import { buildGrandpa, buildBaby, buildGhostMax, buildJune, buildSam, buildNurse } from "./people";

const PI = Math.PI;
const CAST: ShotDef = {
  set: "studio", light: LIGHTS.studio, focus: [0.3, 0.9, 0], shadow: 4,
  cam: Cam.static([0.2, 1.2, 7.4], [0.2, 0.9, 0], 30),
  actors: [
    { id: "max", build: buildMaxV4, at: { x: -2.6, z: 0, yaw: 0.2 }, perf: { keys: [[0, "stand"]], face: [[0, "smile"]] } },
    { id: "gp", build: buildGrandpa, at: { x: -1.5, z: 0, yaw: 0.1 }, perf: { keys: [[0, "stand", { rx: 0.06, h: [0.08, 0, 0], sR: [-0.25, 0, 0.12] }]], face: [[0, "smile"]] } },
    { id: "ghost", build: buildGhostMax, at: { x: -0.4, z: 0, yaw: -0.2 }, perf: { keys: [[0, "stand"]], face: [[0, "awe"]] } },
    { id: "baby", build: buildBaby, at: { x: 0.55, z: 0.3, y: 0.7, yaw: 0 }, perf: { keys: [[0, "stand"]], face: [[0, "neutral"]] } },
    { id: "june", build: buildJune, at: { x: 1.5, z: 0, yaw: -0.2 }, perf: { keys: [[0, "stand"]], face: [[0, "smile"]] } },
    { id: "sam", build: buildSam, at: { x: 2.5, z: 0, yaw: -0.3 }, perf: { keys: [[0, "stand"]], face: [[0, "grin"]] } },
    { id: "nurse", build: buildNurse, at: { x: 3.5, z: 0, yaw: -0.4 }, perf: { keys: [[0, "stand"]], face: [[0, "smile"]] } },
  ],
};
const SETS: ShotDef[] = [
  { set: "hospital", light: LIGHTS.studio, focus: [0, 0.9, -1], shadow: 6, cam: Cam.static([1.6, 1.7, 2.6], [0, 1.1, -1.6], 44),
    actors: [{ id: "b", build: buildBaby, at: { x: 0.2, z: -0.75, y: 0.72, yaw: 0 }, perf: { keys: [[0, "lie"]], face: [[0, "neutral"]] } }] },
  { set: "nursery", light: LIGHTS.studio, focus: [0, 0.9, -1], shadow: 6, cam: Cam.static([1.4, 1.6, 2.4], [0.2, 1.1, -1.6], 46),
    actors: [{ id: "b", build: buildBaby, at: { x: 0, z: -1.1, y: 0.58, yaw: 0 }, perf: { keys: [[0, "lie"]], face: [[0, "sleep"]] } },
      { id: "gp", build: buildGrandpa, at: { x: 1.1, z: -0.85, yaw: -0.7 - PI }, perf: { keys: [[0, "sit"]], face: [[0, "smile"]] } }] },
  { set: "hallway", light: LIGHTS.studio, focus: [0.3, 1.2, -1.8], shadow: 4, cam: Cam.static([-0.6, 1.5, 1.2], [0.3, 1.25, -1.9], 40) },
];

export const V09Sheet: React.FC = () => {
  loadBrandFonts();
  const f = useCurrentFrame();
  if (f > 0) return <AbsoluteFill><ShotView idx={-1} t={1.5} gt={1.0} def={SETS[f - 1]} /></AbsoluteFill>;
  const lab = (x: number, t: string) => <div style={{ position: "absolute", left: x - 120, bottom: 40, width: 240, textAlign: "center", font: "400 26px 'Archivo Black'", color: "#F6F1E7" }}>{t}</div>;
  return (
    <AbsoluteFill>
      <ShotView idx={-1} t={1.5} gt={1.0} def={CAST} />
      <div style={{ position: "absolute", left: 60, top: 36, font: "400 56px 'Archivo Black'", color: "#E8B04A" }}>VIDEO 09 · CAST</div>
      {lab(250, "MAX 19")}{lab(520, "GRANDPA 79")}{lab(800, "INSIDE VIEW")}{lab(1040, "BABY MAX")}{lab(1290, "JUNE")}{lab(1530, "SAM")}{lab(1760, "NURSE")}
    </AbsoluteFill>
  );
};
export const V09_SHEET_FRAMES = 1 + SETS.length;
