/**
 * Shorts covers (1080x1920): big two-line text (white + yellow, thick ink outline), a red circle on the key object,
 * and Max. Either a crop of a frame from the long video (bg) or a fresh Max v3 render of a V04 shot (shot).
 */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Cam } from "../../lib/camera/rig";
import { loadBrandFonts } from "../../lib/util/fonts";
import { ShotView } from "./Episode";
import { SHOTS, THUMB, type ShotDef } from "./shots";

type V3 = [number, number, number];
export type CoverProps = {
  top: string; bottom: string; topSize?: number; bottomSize?: number; textY?: number;
  bg?: string; cropX?: number; zoom?: number; cropY?: number; bright?: number;
  shot?: number; t?: number; cam?: { pos: V3; look: V3; fov: number };
  circle?: { x: number; y: number; r: number };
};

const INK = "#111014";
const line = (size: number, color: string): React.CSSProperties => ({
  font: `400 ${size}px 'Archivo Black'`, color, lineHeight: 0.98, textAlign: "center", letterSpacing: 1,
  WebkitTextStroke: `${Math.round(size * 0.13)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${Math.round(size * 0.07)}px 0 ${INK}`,
});

export const ShortCover: React.FC<CoverProps> = (p) => {
  loadBrandFonts();
  const W = 1080, H = 1920;
  let bgEl: React.ReactNode = null;
  if (p.bg) {
    const z = p.zoom ?? 1, s = (H / 1080) * z, iw = 1920 * s, ih = 1080 * s;
    const left = W / 2 - (p.cropX ?? 960) * s, top = H / 2 - (p.cropY ?? 540) * s;
    bgEl = <Img src={staticFile(p.bg)} style={{ position: "absolute", left, top, width: iw, height: ih, filter: p.bright ? `brightness(${p.bright}) contrast(1.05)` : undefined }} />;
  } else if (p.shot !== undefined) {
    const base = SHOTS[p.shot];
    const def: ShotDef = { ...base, ov: undefined, cam: p.cam ? Cam.static(p.cam.pos, p.cam.look, p.cam.fov) : base.cam };
    bgEl = <ShotView idx={p.shot} t={p.t ?? 1} gt={0} def={def} />;
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1224", overflow: "hidden" }}>
      {bgEl}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 80%, rgba(0,0,0,.25) 100%)" }} />
      {p.circle && <div style={{ position: "absolute", left: p.circle.x - p.circle.r, top: p.circle.y - p.circle.r, width: p.circle.r * 2, height: p.circle.r * 2,
        borderRadius: "50%", border: "16px solid #E3241B", boxShadow: "0 0 0 5px rgba(0,0,0,.35), inset 0 0 0 5px rgba(0,0,0,.25)" }} />}
      <div style={{ position: "absolute", left: 30, right: 30, top: p.textY ?? 120, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={line(p.topSize ?? 150, "#FFFFFF")}>{p.top}</div>
        <div style={line(p.bottomSize ?? 190, "#FFCC1F")}>{p.bottom}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Long-video thumbnail (1920x1080) in the same style: panels of frames side by side, or the V04 THUMB scene. */
export type LongCoverProps = {
  top: string; bottom: string; topSize?: number; bottomSize?: number;
  textX?: number; textY?: number; textW?: number; align?: "left" | "center";
  panels?: { src: string; x: number; w: number; cropX: number; cropY?: number; zoom?: number; bright?: number }[];
  v04?: boolean; circle?: { x: number; y: number; r: number };
};
export const LongCover: React.FC<LongCoverProps> = (p) => {
  loadBrandFonts();
  const H = 1080;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1224", overflow: "hidden" }}>
      {p.v04 && <ShotView idx={-1} t={1.5} gt={0} def={THUMB} />}
      {(p.panels ?? []).map((q, i) => {
        const s = (H / 1080) * (q.zoom ?? 1), left = q.w / 2 - q.cropX * s, top = H / 2 - (q.cropY ?? 540) * s;
        return <div key={i} style={{ position: "absolute", left: q.x, top: 0, width: q.w, height: H, overflow: "hidden", borderLeft: i ? "10px solid #111014" : undefined }}>
          <Img src={staticFile(q.src)} style={{ position: "absolute", left, top, width: 1920 * s, height: 1080 * s, filter: q.bright ? `brightness(${q.bright})` : undefined }} />
        </div>;
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 40%)" }} />
      {p.circle && <div style={{ position: "absolute", left: p.circle.x - p.circle.r, top: p.circle.y - p.circle.r, width: p.circle.r * 2, height: p.circle.r * 2,
        borderRadius: "50%", border: "18px solid #E3241B", boxShadow: "0 0 0 5px rgba(0,0,0,.35), inset 0 0 0 5px rgba(0,0,0,.25)" }} />}
      <div style={{ position: "absolute", left: p.textX ?? 60, top: p.textY ?? 50, width: p.textW ?? 1800, display: "flex", flexDirection: "column", alignItems: p.align === "left" ? "flex-start" : "center" }}>
        <div style={line(p.topSize ?? 150, "#FFFFFF")}>{p.top}</div>
        <div style={line(p.bottomSize ?? 190, "#FFCC1F")}>{p.bottom}</div>
      </div>
    </AbsoluteFill>
  );
};
