/**
 * Video 08 overlays: blue DEC 25 · WORDS HUD + countdown, and the end card. Notes and rule cards come from V07.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND } from "../../lib/materials/palette";
import { smoothstep } from "../../lib/util/random";
import { LETTERBOX } from "../v04/overlays";

const MONO = "Consolas, 'Cascadia Mono', monospace";
export const BLUE = "#6aa8ff";

export const BlueHud: React.FC<{ remaining: number; words: number; enter: number; pulse?: number }> = ({ remaining, words, enter, pulse = 0 }) => {
  if (enter <= 0) return null;
  const h = Math.floor(remaining / 3600), m = Math.floor((remaining % 3600) / 60), s = Math.floor(remaining % 60);
  const p2 = (n: number) => String(n).padStart(2, "0");
  const low = remaining < 600;
  return (
    <div style={{ position: "absolute", left: 70, top: LETTERBOX + 30, opacity: enter, transform: `translateX(${(1 - enter) * -60}px)` }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ font: "900 30px Nunito", color: "#0a1a3a", background: BLUE, padding: "4px 16px", borderRadius: 10, letterSpacing: 2 }}>DEC 25</div>
        <div style={{ font: "900 30px Nunito", color: BLUE, letterSpacing: 2, background: "rgba(10,14,30,.78)", padding: "4px 14px", borderRadius: 10 }}>WORDS {words.toLocaleString("en-US")}</div>
      </div>
      <div style={{ display: "inline-block", background: "rgba(10,14,30,.6)", padding: "2px 14px", borderRadius: 10, font: `700 44px ${MONO}`, color: low ? "#ffb070" : BRAND.cream, textShadow: `0 2px 8px #000${low ? ", 0 0 18px #ff8a3a" : ""}`, marginTop: 8, transform: `scale(${1 + 0.08 * pulse})`, transformOrigin: "left center" }}>{p2(h)}:{p2(m)}:{p2(s)}</div>
    </div>
  );
};

export const EndCard8: React.FC<{ t: number }> = ({ t }) => {
  const k = smoothstep((t - 0.4) / 0.4);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 120, top: 260, opacity: smoothstep((t - 0.2) / 0.4), font: "900 60px Nunito", color: BLUE, textShadow: "0 4px 14px #000", maxWidth: 760, lineHeight: 1.1 }}>WHAT WOULD YOU WANT HER TO SAY?</div>
      <div style={{ position: "absolute", left: 980, top: 250, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
        <div style={{ font: `700 30px ${MONO}`, color: BLUE, letterSpacing: 2 }}>NEXT IN MAX'S STORY</div>
        <div style={{ width: 760, height: 428, marginTop: 14, border: `4px dashed ${BLUE}88`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", color: `${BRAND.cream}88`, font: "800 34px Nunito" }}>Finding Dad.</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 760, opacity: smoothstep((t - 1.0) / 0.4), background: "#c8352b", color: "#fff", font: "900 44px Nunito", padding: "12px 36px", borderRadius: 50, boxShadow: "0 6px 0 #7a1a14" }}>SUBSCRIBE</div>
    </AbsoluteFill>
  );
};
