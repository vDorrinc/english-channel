/**
 * 2D overlays for Video 04 (our own Segment-Zero-inspired graphics language):
 * navy pill + amber chapter tags, thin monospace HUD callouts with dot leaders,
 * IQ/countdown HUD, letterbox + vignette, big countdown numbers, end card.
 */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { BRAND } from "../../lib/materials/palette";
import { smoothstep, clamp01 } from "../../lib/util/random";

const MONO = "Consolas, 'Cascadia Mono', monospace";
export const LETTERBOX = 118;

export const Letterbox: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: LETTERBOX, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: LETTERBOX, background: "#000" }} />
  </AbsoluteFill>
);
export const Vignette: React.FC<{ k?: number }> = ({ k = 0.55 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,${k}) 100%)` }} />
);

/** "12:47 AM" chapter tag: navy pill, amber text, slides in for the first ~3 s of a chapter */
export const ChapterTag: React.FC<{ text: string; sub?: string; t: number; align?: "left" | "right" }> = ({ text, sub, t, align = "left" }) => {
  const k = smoothstep(t / 0.35) * (1 - smoothstep((t - 3.2) / 0.4));
  if (k <= 0.001) return null;
  return (
    <div style={{ position: "absolute", ...(align === "right" ? { right: 80 } : { left: 80 }), top: LETTERBOX + 40, transform: `translateX(${(1 - k) * (align === "right" ? 40 : -40)}px)`, opacity: k, display: "flex", flexDirection: align === "right" ? "row-reverse" : "row", gap: 12, alignItems: "center" }}>
      <div style={{ background: BRAND.navy, color: BRAND.amber, font: "900 40px Nunito", padding: "8px 26px", borderRadius: 40, border: `3px solid ${BRAND.amber}`, letterSpacing: 1 }}>{text}</div>
      {sub && <div style={{ color: BRAND.cream, font: `700 26px ${MONO}`, textShadow: "0 2px 6px #000" }}>{sub}</div>}
    </div>
  );
};

/** HUD callout: dot on the target, leader line, mono label box. Coordinates in px (1920×1080). */
export const Callout: React.FC<{ t: number; at?: number; x: number; y: number; lx: number; ly: number; text: string; color?: string; out?: number }> = ({ t, at = 0, x, y, lx, ly, text, color = BRAND.amber, out = 99 }) => {
  const u = t - at; if (u < 0 || t > out + 0.3) return null;
  const line = smoothstep(u / 0.3), lab = smoothstep((u - 0.2) / 0.25), fade = 1 - smoothstep((t - out) / 0.3);
  const ex = x + (lx - x) * line, ey = y + (ly - y) * line;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <circle cx={x} cy={y} r={9 * smoothstep(u / 0.15)} fill="none" stroke={color} strokeWidth={3} />
        <circle cx={x} cy={y} r={3.5} fill={color} />
        <line x1={x} y1={y} x2={ex} y2={ey} stroke={color} strokeWidth={2.5} />
      </svg>
      <div style={{ position: "absolute", left: lx, top: ly, transform: `translate(${lx < x ? "-100%" : "0"}, -50%)`, opacity: lab, background: "rgba(10,14,30,0.78)", border: `2px solid ${color}`, color, font: `700 30px ${MONO}`, padding: "6px 14px", whiteSpace: "nowrap", letterSpacing: 1 }}>{text}</div>
    </AbsoluteFill>
  );
};

/** amber hand-drawn-ish circle around something */
export const Ring: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number }> = ({ t, at, x, y, w, h }) => {
  const k = clamp01((t - at) / 0.5); if (k <= 0) return null;
  const c = Math.PI * (w + h) * 0.5;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill="none" stroke={BRAND.amber} strokeWidth={7} strokeLinecap="round" strokeDasharray={c * 1.1} strokeDashoffset={c * 1.1 * (1 - k)} transform={`rotate(-4 ${x} ${y})`} style={{ filter: "drop-shadow(0 0 8px rgba(232,176,74,0.8))" }} />
    </svg>
  );
};

/** IQ + countdown HUD (top right). */
export const IqHud: React.FC<{ gt: number; remaining: number; mode: "inf" | "max" | "off"; glitch: number; red: boolean; enter: number }> = ({ gt, remaining, mode, glitch, red, enter }) => {
  if (mode === "off" || enter <= 0) return null;
  const h = Math.floor(remaining / 3600), m = Math.floor((remaining % 3600) / 60), s = Math.floor(remaining % 60);
  const p2 = (n: number) => String(n).padStart(2, "0");
  const jx = glitch > 0 ? Math.sin(gt * 97) * 8 * glitch : 0, op = glitch > 0 && Math.sin(gt * 53) > 0.6 ? 0.35 : 1;
  const col = red ? "#ff5a4a" : BRAND.amber;
  return (
    <div style={{ position: "absolute", right: 70, top: LETTERBOX + 34, transform: `translateX(${jx + (1 - enter) * 60}px) scale(${0.9 + 0.1 * enter})`, transformOrigin: "right top", opacity: op * enter, textAlign: "right" }}>
      <div style={{ font: `900 ${mode === "inf" ? 54 : 44}px Nunito`, color: col, textShadow: `0 0 18px ${col}88, 0 3px 0 #000`, letterSpacing: 1 }}>{mode === "inf" ? "IQ: ∞" : "IQ: Max"}</div>
      {mode === "inf" && <div style={{ font: `700 46px ${MONO}`, color: red ? col : BRAND.cream, textShadow: "0 2px 8px #000", marginTop: -4 }}>{p2(h)}:{p2(m)}:{p2(s)}</div>}
    </div>
  );
};

export const NameCard: React.FC<{ t: number; at: number; out: number }> = ({ t, at, out }) => {
  const k = smoothstep((t - at) / 0.3) * (1 - smoothstep((t - out) / 0.3)); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 120, bottom: LETTERBOX + 150, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
      <div style={{ font: "900 92px Nunito", color: BRAND.cream, WebkitTextStroke: `10px ${BRAND.navy}`, paintOrder: "stroke fill" }}>MAX</div>
      <div style={{ font: `700 34px ${MONO}`, color: BRAND.amber, marginTop: -8, textShadow: "0 2px 6px #000" }}>19 · COLLEGE FRESHMAN · IQ ∞</div>
    </div>
  );
};

export const BigText: React.FC<{ t: number; at: number; out: number; text: string; size?: number; color?: string; y?: number; mono?: boolean }> = ({ t, at, out, text, size = 200, color = BRAND.cream, y = 420, mono }) => {
  if (t < at || t > out) return null;
  const u = t - at, k = smoothstep(u / 0.12), fade = 1 - smoothstep((t - out + 0.15) / 0.15);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", font: `900 ${size}px ${mono ? MONO : "Nunito"}`, color, opacity: k * fade, transform: `scale(${1.25 - 0.25 * k})`, WebkitTextStroke: mono ? undefined : `${size * 0.07}px ${BRAND.navy}`, paintOrder: "stroke fill", textShadow: `0 0 30px ${color}66` }}>{text}</div>
  );
};

export const SpeechBubble: React.FC<{ t: number; at: number; out: number; x: number; y: number; text: string; ghost?: boolean }> = ({ t, at, out, x, y, text, ghost }) => {
  const k = smoothstep((t - at) / 0.2) * (1 - smoothstep((t - out) / 0.2)); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${0.8 + 0.2 * k})`, opacity: k * (ghost ? 0.85 : 1), background: ghost ? "rgba(232,176,74,0.16)" : BRAND.cream, border: `4px ${ghost ? "dashed" : "solid"} ${ghost ? BRAND.amber : BRAND.navy}`, borderRadius: 30, padding: "16px 28px", font: "900 38px Nunito", color: ghost ? BRAND.amber : BRAND.navy, maxWidth: 620, textAlign: "center" }}>{text}</div>
  );
};

export const CalendarCard: React.FC<{ t: number; at: number; month: string; day: string; x?: number; y?: number }> = ({ t, at, month, day, x = 1500, y = 300 }) => {
  const k = smoothstep((t - at) / 0.3); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 230, transform: `rotate(${-4 + 4 * (1 - k)}deg) scale(${0.7 + 0.3 * k})`, opacity: k, borderRadius: 18, overflow: "hidden", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>
      <div style={{ background: "#c8352b", color: "#fff", font: "900 40px Nunito", textAlign: "center", padding: 6 }}>{month}</div>
      <div style={{ background: BRAND.cream, color: BRAND.navy, font: "900 130px Nunito", textAlign: "center", lineHeight: 1.1 }}>{day}</div>
    </div>
  );
};

export const Flash: React.FC<{ k: number; color?: string }> = ({ k, color = "#fff" }) => (k > 0 ? <AbsoluteFill style={{ background: color, opacity: k, pointerEvents: "none" }} /> : null);

export const Scanlines: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0) return null;
  const y = ((t * 0.6) % 1) * 1080;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: k }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 60, height: 120, background: "linear-gradient(transparent, rgba(232,176,74,0.22), transparent)" }} />
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(232,176,74,0.05) 0 2px, transparent 2px 6px)" }} />
    </AbsoluteFill>
  );
};

export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const k = smoothstep((t - 0.4) / 0.4);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 980, top: 250, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
        <div style={{ font: `700 30px ${MONO}`, color: BRAND.amber, letterSpacing: 2 }}>NEXT IN MAX'S STORY</div>
        <div style={{ width: 760, height: 428, marginTop: 14, border: `4px dashed ${BRAND.amber}88`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", color: `${BRAND.cream}88`, font: "800 34px Nunito" }}>December 24th.</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 760, opacity: smoothstep((t - 1.0) / 0.4), background: "#c8352b", color: "#fff", font: "900 44px Nunito", padding: "12px 36px", borderRadius: 50, boxShadow: "0 6px 0 #7a1a14" }}>SUBSCRIBE</div>
    </AbsoluteFill>
  );
};

export const MapLabel: React.FC<{ t: number; at: number; text: string; x: number; y: number }> = ({ t, at, text, x, y }) => {
  const k = smoothstep((t - at) / 0.35); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)", opacity: k, font: `700 34px ${MONO}`, color: "#ff7a6a", background: "rgba(10,14,30,0.75)", border: "2px solid #ff5a4a", padding: "8px 16px", whiteSpace: "nowrap" }}>{text}</div>;
};

export { interpolate };
