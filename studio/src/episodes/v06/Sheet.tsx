/** Nora character sheet: front / 3-4 / back, next to MAX for height. Still only. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { ShotView } from "../v05/Episode";
import type { ShotDef } from "../v05/shots";
import { buildMaxV4 } from "../v04/people";
import { LIGHTS } from "../../lib/lighting/presets";
import { Cam } from "../../lib/camera/rig";
import { buildNora, sketchbookProp } from "./people";
import { loadBrandFonts } from "../../lib/util/fonts";

const PI = Math.PI;
const SHEET: ShotDef = {
  set: "studio", light: LIGHTS.studio, focus: [0.3, 0.9, 0], shadow: 3,
  cam: Cam.static([0.35, 1.15, 5.6], [0.35, 0.95, 0], 30),
  actors: [
    { id: "max", build: buildMaxV4, at: { x: -1.35, z: 0, yaw: 0.25 }, perf: { keys: [[0, "stand"]], face: [[0, "smile"]] } },
    { id: "nora", build: buildNora, at: { x: -0.25, z: 0, yaw: 0 }, perf: { keys: [[0, "stand"]], face: [[0, "smile"]] }, attach: sketchbookProp },
    { id: "nora34", build: buildNora, at: { x: 0.9, z: 0, yaw: -0.75 }, perf: { keys: [[0, "stand"]], face: [[0, "smug"]] }, attach: sketchbookProp },
    { id: "noraBack", build: buildNora, at: { x: 2.05, z: 0, yaw: PI }, perf: { keys: [[0, "stand"]], face: [[0, "neutral"]] } },
  ],
};

export const NoraSheet: React.FC = () => {
  loadBrandFonts();
  const lab = (x: number, t: string) => <div style={{ position: "absolute", left: x, bottom: 46, width: 300, textAlign: "center", font: "400 34px 'Archivo Black'", color: "#F6F1E7" }}>{t}</div>;
  return (
    <AbsoluteFill>
      <ShotView idx={-1} t={1.5} gt={1.0} def={SHEET} />
      <div style={{ position: "absolute", left: 60, top: 40, font: "400 64px 'Archivo Black'", color: "#f2c230" }}>NORA · 19</div>
      <div style={{ position: "absolute", left: 62, top: 120, font: "600 30px Inter, sans-serif", color: "#F6F1E7" }}>Video 06 · classmate · yellow raincoat · teal sketchbook</div>
      {lab(250, "MAX (height)")}{lab(640, "FRONT")}{lab(1010, "3/4")}{lab(1390, "BACK")}
    </AbsoluteFill>
  );
};
