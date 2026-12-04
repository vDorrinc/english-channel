/**
 * Video 09 overlays: amber YEAR 2086 HUD + countdown, the hospital bracelet, the Morse-code blink
 * read-out, the "INSIDE VIEW" tag and a newborn blur. Reuses V04/V06 cards for the rest.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND } from "../../lib/materials/palette";
import { smoothstep, clamp01 } from "../../lib/util/random";
import { LETTERBOX } from "../v04/overlays";

const MONO = "Consolas, 'Cascadia Mono', monospace";
const fade = (t: number, at: number, out = 1e9, d = 0.3) => smoothstep((t - at) / d) * (1 - smoothstep((t - out) / d));

/** top-left: YEAR 2086 · DAY 1 and the countdown to midnight */
export const AmberHud: React.FC<{ remaining: number; enter: number; pulse?: number }> = ({ remaining, enter, pulse = 0 }) => {
  if (enter <= 0) return null;
  const h = Math.floor(remaining / 3600), m = Math.floor((remaining % 3600) / 60), s = Math.floor(remaining % 60);
  const p2 = (n: number) => String(n).padStart(2, "0");
  const low = remaining < 3600;
  return (
    <div style={{ position: "absolute", left: 70, top: LETTERBOX + 30, opacity: enter, transform: `translateX(${(1 - enter) * -60}px)` }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ font: "900 30px Nunito", color: BRAND.navy, background: BRAND.amber, padding: "4px 16px", borderRadius: 10, letterSpacing: 2 }}>YEAR 2086</div>
        <div style={{ font: "900 30px Nunito", color: BRAND.amber, letterSpacing: 2, background: "rgba(10,14,30,.78)", padding: "4px 14px", borderRadius: 10 }}>DAY 1</div>
      </div>
      <div style={{ display: "inline-block", background: "rgba(10,14,30,.6)", padding: "2px 14px", borderRadius: 10, font: `700 44px ${MONO}`, color: low ? "#ffb070" : BRAND.cream, textShadow: `0 2px 8px #000${low ? ", 0 0 18px #ff8a3a" : ""}`, marginTop: 8, transform: `scale(${1 + 0.08 * pulse})`, transformOrigin: "left center" }}>{p2(h)}:{p2(m)}:{p2(s)}</div>
    </div>
  );
};

/** small amber pill, top right: we're inside Max's head (the ghost MAX shots) */
export const InsideTag: React.FC<{ t: number }> = ({ t }) => {
  const k = smoothstep(t / 0.3); if (k <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none", boxShadow: "inset 0 0 160px rgba(232,176,74,.45)" }} />
      <div style={{ position: "absolute", right: 80, top: LETTERBOX + 36, opacity: k, font: "900 26px Nunito", letterSpacing: 3, color: BRAND.amber, border: `3px solid ${BRAND.amber}`, borderRadius: 30, padding: "6px 20px", background: "rgba(10,14,30,.6)" }}>INSIDE MAX'S HEAD</div>
    </>
  );
};

/** newborn vision: soft white haze around the edges that clears with `clear` 0..1 */
export const BabyBlur: React.FC<{ k: number }> = ({ k }) => (k > 0 ? (
  <AbsoluteFill style={{ pointerEvents: "none", backdropFilter: `blur(${10 * k}px)`, WebkitMaskImage: "radial-gradient(circle, transparent 18%, black 55%)", background: `radial-gradient(circle, rgba(255,255,255,0) 25%, rgba(255,250,240,${0.6 * k}) 85%)` }} />
) : null);

/** the hospital ID bracelet, big, centre-low */
export const Bracelet: React.FC<{ t: number; at: number; out?: number; hi?: number }> = ({ t, at, out = 1e9, hi }) => {
  const k = fade(t, at, out); if (k <= 0) return null;
  const glowK = hi !== undefined ? clamp01((t - hi) / 0.3) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
      <div style={{ background: "#f6f1e7", borderRadius: 26, padding: "18px 46px", border: "6px solid #bcd4ee", boxShadow: "0 14px 40px rgba(0,0,0,.55)", font: `800 54px ${MONO}`, color: "#1f2f5e" }}>
        BABY BOY <span style={{ background: glowK > 0 ? `rgba(232,176,74,${glowK})` : "transparent", borderRadius: 8, padding: "0 8px" }}>HALE</span>
        <span style={{ font: `700 30px ${MONO}`, color: "#6a7a90", marginLeft: 24 }}>12/08/2086</span>
      </div>
    </div>
  );
};

/** Morse read-out: marks appear at the given times (s = short, l = long) */
export const Morse: React.FC<{ t: number; marks: [number, "s" | "l"][]; out?: number; label?: string }> = ({ t, marks, out = 1e9, label = "S O S" }) => {
  const shown = marks.filter(([a]) => t >= a); if (!shown.length || t > out) return null;
  const done = shown.length === marks.length;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center" }}>
      <div style={{ display: "inline-flex", gap: 22, alignItems: "center", padding: "20px 40px", background: "rgba(10,14,30,.72)", borderRadius: 24, border: `3px solid ${BRAND.amber}` }}>
        {shown.map(([, m], i) => <div key={i} style={{ width: m === "s" ? 26 : 74, height: 26, borderRadius: 13, background: BRAND.amber, boxShadow: `0 0 16px ${BRAND.amber}`, marginRight: i % 3 === 2 ? 26 : 0 }} />)}
        {done && <div style={{ font: "900 44px Nunito", color: BRAND.cream, marginLeft: 12 }}>{label}</div>}
      </div>
    </div>
  );
};

/** a floating caption chip near the subject (e.g. "♪ humming") */
export const Tag: React.FC<{ t: number; at: number; out?: number; text: string; x: number; y: number; color?: string }> = ({ t, at, out = 1e9, text, x, y, color = BRAND.amber }) => {
  const k = fade(t, at, out, 0.25); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, opacity: k, transform: `translateY(${(1 - k) * 12}px)`, font: "900 40px Nunito", color, padding: "8px 24px", borderRadius: 40, background: "rgba(10,14,30,.7)", border: `3px solid ${color}` }}>{text}</div>;
};

/** the end card for V09 (next: V04 / the notebook) */
export const EndCard9: React.FC<{ t: number }> = ({ t }) => {
  const k = smoothstep((t - 0.4) / 0.4);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 980, top: 250, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
        <div style={{ font: `700 30px ${MONO}`, color: BRAND.amber, letterSpacing: 2 }}>NEXT IN MAX'S STORY</div>
        <div style={{ width: 760, height: 428, marginTop: 14, border: `4px dashed ${BRAND.amber}88`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", color: `${BRAND.cream}88`, font: "800 34px Nunito" }}>The notebook.</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 760, opacity: smoothstep((t - 1.0) / 0.4), background: "#c8352b", color: "#fff", font: "900 44px Nunito", padding: "12px 36px", borderRadius: 50, boxShadow: "0 6px 0 #7a1a14" }}>SUBSCRIBE</div>
    </AbsoluteFill>
  );
};
