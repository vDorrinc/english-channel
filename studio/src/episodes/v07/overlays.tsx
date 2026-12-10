/**
 * Video 07 overlays: gold DEC 24 · WISHES HUD + countdown, the rule cards, Dad's handwritten note,
 * the end card. Reuses V04/V06/V09 cards for the rest.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND } from "../../lib/materials/palette";
import { smoothstep } from "../../lib/util/random";
import { LETTERBOX } from "../v04/overlays";

const MONO = "Consolas, 'Cascadia Mono', monospace";
export const GOLD = "#f2bf45";
const fade = (t: number, at: number, out = 1e9, d = 0.3) => smoothstep((t - at) / d) * (1 - smoothstep((t - out) / d));

/** top-left: DEC 24 · WISHES n, and the countdown to midnight */
export const GoldHud: React.FC<{ remaining: number; wishes: number; enter: number; pulse?: number }> = ({ remaining, wishes, enter, pulse = 0 }) => {
  if (enter <= 0) return null;
  const h = Math.floor(remaining / 3600), m = Math.floor((remaining % 3600) / 60), s = Math.floor(remaining % 60);
  const p2 = (n: number) => String(n).padStart(2, "0");
  const low = remaining < 600;
  return (
    <div style={{ position: "absolute", left: 70, top: LETTERBOX + 30, opacity: enter, transform: `translateX(${(1 - enter) * -60}px)` }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ font: "900 30px Nunito", color: "#5a1a0a", background: GOLD, padding: "4px 16px", borderRadius: 10, letterSpacing: 2 }}>DEC 24</div>
        <div style={{ font: "900 30px Nunito", color: GOLD, letterSpacing: 2, background: "rgba(10,14,30,.78)", padding: "4px 14px", borderRadius: 10 }}>WISHES {wishes}</div>
      </div>
      <div style={{ display: "inline-block", background: "rgba(10,14,30,.6)", padding: "2px 14px", borderRadius: 10, font: `700 44px ${MONO}`, color: low ? "#ffb070" : BRAND.cream, textShadow: `0 2px 8px #000${low ? ", 0 0 18px #ff8a3a" : ""}`, marginTop: 8, transform: `scale(${1 + 0.08 * pulse})`, transformOrigin: "left center" }}>{p2(h)}:{p2(m)}:{p2(s)}</div>
    </div>
  );
};

/** the four rule cards, sliding in one by one */
export const RuleCards: React.FC<{ t: number; times: number[]; rules: string[] }> = ({ t, times, rules }) => (
  <div style={{ position: "absolute", right: 90, top: LETTERBOX + 60, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-end" }}>
    {rules.map((r, i) => { const k = fade(t, times[i], 1e9, 0.25); if (k <= 0) return null;
      return <div key={i} style={{ opacity: k, transform: `translateX(${(1 - k) * 50}px)`, font: "900 40px Nunito", color: "#5a1a0a", background: GOLD, border: "4px solid #8a5a10", borderRadius: 14, padding: "6px 22px", boxShadow: "0 6px 18px rgba(0,0,0,.45)" }}>{i + 1}. {r}</div>; })}
  </div>
);

/** Dad's handwritten note */
export const NoteCard: React.FC<{ t: number; at: number; out?: number; lines: string[]; sign?: string }> = ({ t, at, out = 1e9, lines, sign }) => {
  const k = fade(t, at, out, 0.4); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", opacity: k, transform: `rotate(-2deg) translateY(${(1 - k) * 24}px)` }}>
      <div style={{ background: "#f4eedc", padding: "34px 54px", borderRadius: 6, boxShadow: "0 18px 50px rgba(0,0,0,.6)", font: "700 50px 'Segoe Print', 'Comic Sans MS', cursive", color: "#22304e", lineHeight: 1.35, maxWidth: 1100 }}>
        {lines.map((l, i) => <div key={i} style={{ opacity: smoothstep((t - at - 0.3 - i * 0.6) / 0.4) }}>{l}</div>)}
        {sign && <div style={{ textAlign: "right", marginTop: 10, opacity: smoothstep((t - at - 0.3 - lines.length * 0.6) / 0.4) }}>{sign}</div>}
      </div>
    </div>
  );
};

/** "calling…" pill */
export const CallPill: React.FC<{ t: number; at: number; out?: number; text: string; x?: number; y?: number }> = ({ t, at, out = 1e9, text, x = 1250, y = 280 }) => {
  const k = fade(t, at, out, 0.25); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, opacity: k, font: "900 40px Nunito", color: "#fff", background: "#2fa84f", borderRadius: 40, padding: "10px 30px", boxShadow: `0 0 ${20 + 10 * Math.sin(t * 8)}px #2fa84f` }}>{text}</div>;
};

/** end card: comment question + next video box + subscribe */
export const EndCard7: React.FC<{ t: number }> = ({ t }) => {
  const k = smoothstep((t - 0.4) / 0.4);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 120, top: 260, opacity: smoothstep((t - 0.2) / 0.4), font: "900 60px Nunito", color: GOLD, textShadow: "0 4px 14px #000", maxWidth: 760, lineHeight: 1.1 }}>WHOSE WISH WOULD YOU READ?</div>
      <div style={{ position: "absolute", left: 980, top: 250, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
        <div style={{ font: `700 30px ${MONO}`, color: GOLD, letterSpacing: 2 }}>NEXT IN MAX'S STORY</div>
        <div style={{ width: 760, height: 428, marginTop: 14, border: `4px dashed ${GOLD}88`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", color: `${BRAND.cream}88`, font: "800 34px Nunito" }}>Mom's stone.</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 760, opacity: smoothstep((t - 1.0) / 0.4), background: "#c8352b", color: "#fff", font: "900 44px Nunito", padding: "12px 36px", borderRadius: 50, boxShadow: "0 6px 0 #7a1a14" }}>SUBSCRIBE</div>
    </AbsoluteFill>
  );
};
