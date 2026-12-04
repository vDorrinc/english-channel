/**
 * Video 05 overlays: LIES counter HUD, name card, TV panel, mirror frame, window-reflection tint.
 * Reuses V04's Callout / ChapterTag / BigText / Ring / EndCard / Letterbox / Vignette.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND } from "../../lib/materials/palette";
import { smoothstep } from "../../lib/util/random";
import { LETTERBOX } from "../v04/overlays";

const MONO = "Consolas, 'Cascadia Mono', monospace";
export const LIE_RED = "#E3241B";

/** top-right: LIES: N (red) + countdown */
export const LieHud: React.FC<{ gt: number; lies: number; remaining: number; enter: number; bump: number }> = ({ lies, remaining, enter, bump }) => {
  if (enter <= 0) return null;
  const h = Math.floor(remaining / 3600), m = Math.floor((remaining % 3600) / 60), s = Math.floor(remaining % 60);
  const p2 = (n: number) => String(n).padStart(2, "0");
  return (
    <div style={{ position: "absolute", right: 70, top: LETTERBOX + 34, opacity: enter, transform: `translateX(${(1 - enter) * 60}px)`, textAlign: "right" }}>
      <div style={{ font: "900 54px Nunito", color: "#ff4a3d", textShadow: "0 0 18px #ff4a3d88, 0 3px 0 #000", letterSpacing: 1, transform: `scale(${1 + 0.18 * bump})`, transformOrigin: "right center" }}>LIES: {lies}</div>
      <div style={{ font: `700 46px ${MONO}`, color: BRAND.cream, textShadow: "0 2px 8px #000", marginTop: -4 }}>{p2(h)}:{p2(m)}:{p2(s)}</div>
    </div>
  );
};

export const NameCard5: React.FC<{ t: number; at: number; out: number }> = ({ t, at, out }) => {
  const k = smoothstep((t - at) / 0.3) * (1 - smoothstep((t - out) / 0.3)); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 120, bottom: LETTERBOX + 150, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
      <div style={{ font: "900 92px Nunito", color: BRAND.cream, WebkitTextStroke: `10px ${BRAND.navy}`, paintOrder: "stroke fill" }}>MAX</div>
      <div style={{ font: `700 34px ${MONO}`, color: BRAND.amber, marginTop: -8, textShadow: "0 2px 6px #000" }}>19 · 19 DAYS UNTIL DEC 24</div>
    </div>
  );
};

/** a 2D "TV on the cafe wall" panel with a smiling anchor + ticker */
export const TvPanel: React.FC<{ t: number; at: number; x?: number; y?: number }> = ({ t, at, x = 1180, y = 230 }) => {
  const k = smoothstep((t - at) / 0.3); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 560, height: 330, opacity: k, transform: `scale(${0.85 + 0.15 * k})`, background: "#111", borderRadius: 14, padding: 14, boxShadow: "0 10px 30px rgba(0,0,0,.6)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", borderRadius: 6, background: "linear-gradient(#2a4a8a,#13234a)" }}>
        <div style={{ position: "absolute", left: 200, top: 40, width: 120, height: 120, borderRadius: "50%", background: "#e8b48a" }} />
        <div style={{ position: "absolute", left: 230, top: 95, width: 60, height: 22, borderBottom: "6px solid #5a2a1a", borderRadius: "0 0 40px 40px" }} />
        <div style={{ position: "absolute", left: 160, top: 160, width: 200, height: 160, borderRadius: "40px 40px 0 0", background: "#2a2a3a" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60, background: "#c8352b", color: "#fff", font: "900 30px Nunito", display: "flex", alignItems: "center", paddingLeft: 18 }}>TRAFFIC: MOVING SMOOTHLY</div>
      </div>
    </div>
  );
};

/** wooden mirror frame around the whole picture */
export const MirrorFrame: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 300, right: 300, top: LETTERBOX - 10, bottom: LETTERBOX - 10, borderRadius: "48% 48% 30px 30px / 30% 30% 30px 30px", boxShadow: "0 0 0 40px #6a4a30, 0 0 0 46px #3a2618, 0 0 0 2000px rgba(8,10,18,0.92), inset 0 0 80px rgba(200,220,255,0.25)" }} />
    <div style={{ position: "absolute", left: 420, top: 220, width: 80, height: 420, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.10), rgba(255,255,255,0))", transform: "rotate(14deg)" }} />
  </AbsoluteFill>
);

/** dark-window reflection: navy tint + window frame bars + streaks */
export const WindowReflection: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: k }}>
    <AbsoluteFill style={{ background: "rgba(10,20,48,0.45)", mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: "linear-gradient(115deg, rgba(160,190,255,0) 30%, rgba(160,190,255,0.10) 40%, rgba(160,190,255,0) 48%)" }} />
    <div style={{ position: "absolute", left: 1460, top: 0, bottom: 0, width: 26, background: "#0c1222" }} />
    <div style={{ position: "absolute", left: 120, right: 120, top: LETTERBOX + 20, bottom: LETTERBOX + 20, border: "30px solid #0c1222" }} />
  </AbsoluteFill>
);
