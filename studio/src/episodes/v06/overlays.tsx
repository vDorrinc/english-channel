/**
 * Video 06 overlays: pink LINK HUD, rule stamps, map, sketchbook pages, phone texts, playlist,
 * the "Dad's photo" insert and a heartbeat pulse. Reuses V04's Callout / ChapterTag / BigText / Letterbox.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND } from "../../lib/materials/palette";
import { smoothstep, clamp01 } from "../../lib/util/random";
import { LETTERBOX } from "../v04/overlays";

const MONO = "Consolas, 'Cascadia Mono', monospace";
export const PINK = "#ff6fb0";
export const PINK_DEEP = "#c23a7e";
const fade = (t: number, at: number, out = 1e9, d = 0.3) => smoothstep((t - at) / d) * (1 - smoothstep((t - out) / d));

/** top-left: LINK · NORA bar (+ an optional second "???" bar) and the 24h countdown */
export const LinkHud: React.FC<{ nora: number; second: number | null; remaining: number; enter: number; flicker?: number; pulse?: number; dim?: number }> = ({ nora, second, remaining, enter, flicker = 0, pulse = 0, dim = 0 }) => {
  if (enter <= 0) return null;
  const h = Math.floor(remaining / 3600), m = Math.floor((remaining % 3600) / 60), s = Math.floor(remaining % 60);
  const p2 = (n: number) => String(n).padStart(2, "0");
  const col = dim > 0 ? mix(PINK, "#8a5ad8", dim) : PINK;
  const bar = (label: string, v: number, c: string, op = 1) => (
    <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: op, marginTop: 6 }}>
      <div style={{ font: "900 30px Nunito", color: c, width: 230, textShadow: "0 2px 6px #000" }}>{label}</div>
      <div style={{ width: 220, height: 22, borderRadius: 11, background: "rgba(0,0,0,.55)", border: `3px solid ${c}`, overflow: "hidden" }}>
        <div style={{ width: `${clamp01(v) * 100}%`, height: "100%", background: c, boxShadow: `0 0 16px ${c}` }} />
      </div>
      <div style={{ font: `700 30px ${MONO}`, color: BRAND.cream, width: 90, textShadow: "0 2px 6px #000" }}>{Math.round(v * 100)}%</div>
    </div>
  );
  const fl = flicker > 0 ? 0.35 + 0.65 * (Math.sin(remaining * 37) > 0 ? 1 : 0.2) : 1;
  return (
    <div style={{ position: "absolute", left: 70, top: LETTERBOX + 30, opacity: enter, transform: `translateX(${(1 - enter) * -60}px)` }}>
      <div style={{ font: "900 26px Nunito", color: col, letterSpacing: 4, textShadow: `0 0 14px ${col}88` }}>♥ LINK</div>
      <div style={{ transform: `scale(${1 + 0.08 * pulse})`, transformOrigin: "left center" }}>{bar("NORA", nora, col, fl)}</div>
      {second !== null && bar("???", second, "#e8d9a8", 1)}
      <div style={{ font: `700 40px ${MONO}`, color: BRAND.cream, textShadow: "0 2px 8px #000", marginTop: 8 }}>{p2(h)}:{p2(m)}:{p2(s)}</div>
    </div>
  );
};
function mix(a: string, b: string, k: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join("");
}

export const NameCard6: React.FC<{ t: number; at: number; out: number; name?: string; sub: string; color?: string }> = ({ t, at, out, name = "MAX", sub, color = BRAND.amber }) => {
  const k = fade(t, at, out); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 120, bottom: LETTERBOX + 150, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
      <div style={{ font: "900 92px Nunito", color: BRAND.cream, WebkitTextStroke: `10px ${BRAND.navy}`, paintOrder: "stroke fill" }}>{name}</div>
      <div style={{ font: `700 34px ${MONO}`, color, marginTop: -8, textShadow: "0 2px 6px #000" }}>{sub}</div>
    </div>
  );
};

/** pink notebook-style rule stamp, bottom left */
export const RuleStamp: React.FC<{ t: number; at: number; out?: number; text: string; strike?: number }> = ({ t, at, out = 1e9, text, strike }) => {
  const k = fade(t, at, out, 0.15); if (k <= 0) return null;
  const pop = 1 + 0.25 * Math.sin(clamp01((t - at) / 0.3) * Math.PI);
  const sk = strike !== undefined ? clamp01((t - strike) / 0.4) : 0;
  return (
    <div style={{ position: "absolute", left: 110, bottom: LETTERBOX + 70, opacity: k, transform: `rotate(-4deg) scale(${pop})`, transformOrigin: "left bottom" }}>
      <div style={{ position: "relative", padding: "14px 30px", border: `6px solid ${PINK}`, borderRadius: 14, background: "rgba(20,8,16,.55)", font: "900 50px Nunito", color: PINK, textShadow: "0 2px 0 #000" }}>
        {text}
        {sk > 0 && <div style={{ position: "absolute", left: 16, top: "50%", height: 8, width: `${sk * 92}%`, background: "#ffffff", borderRadius: 4 }} />}
      </div>
    </div>
  );
};

/** split-screen labels */
export const SplitLabels: React.FC<{ left: string; right: string }> = ({ left, right }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 957, top: 0, bottom: 0, width: 6, background: PINK, boxShadow: `0 0 18px ${PINK}` }} />
    <div style={{ position: "absolute", left: 60, bottom: LETTERBOX + 26, font: "900 34px Nunito", color: BRAND.cream, textShadow: "0 2px 8px #000" }}>{left}</div>
    <div style={{ position: "absolute", right: 60, bottom: LETTERBOX + 26, font: "900 34px Nunito", color: "#f2c230", textShadow: "0 2px 8px #000" }}>{right}</div>
  </AbsoluteFill>
);

/** simple map: Max's dot, Nora's dot, a pink line, "5 MILES" */
export const MapPanel: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const k = fade(t, at); if (k <= 0) return null;
  const line = clamp01((t - at - 0.3) / 1.0);
  return (
    <div style={{ position: "absolute", left: 1080, top: 230, width: 700, height: 460, opacity: k, background: "#e9e2d0", borderRadius: 20, boxShadow: "0 14px 40px rgba(0,0,0,.6)", overflow: "hidden" }}>
      <svg width="700" height="460">
        {[...Array(8)].map((_, i) => <line key={"h" + i} x1="0" x2="700" y1={40 + i * 60} y2={40 + i * 60} stroke="#cfc4aa" strokeWidth="10" />)}
        {[...Array(11)].map((_, i) => <line key={"v" + i} y1="0" y2="460" x1={30 + i * 70} x2={30 + i * 70} stroke="#cfc4aa" strokeWidth="10" />)}
        <path d="M 0 380 C 200 300, 300 420, 700 260" stroke="#8ab8d8" strokeWidth="34" fill="none" />
        <line x1="130" y1="330" x2={130 + 440 * line} y2={330 - 210 * line} stroke={PINK} strokeWidth="8" strokeDasharray="22 12" />
        <circle cx="130" cy="330" r="22" fill="#1f2f5e" stroke="#fff" strokeWidth="6" />
        <circle cx="570" cy="120" r="22" fill="#f2c230" stroke="#fff" strokeWidth="6" />
        <text x="90" y="385" fontFamily="Nunito" fontWeight="900" fontSize="30" fill="#1f2f5e">MAX</text>
        <text x="525" y="85" fontFamily="Nunito" fontWeight="900" fontSize="30" fill="#b08a10">NORA</text>
        {line > 0.95 && <text x="300" y="200" fontFamily="Nunito" fontWeight="900" fontSize="44" fill={PINK_DEEP}>5 MILES</text>}
      </svg>
    </div>
  );
};

/** phone music player card */
export const PlaylistCard: React.FC<{ t: number; at: number; out?: number; title: string; song: string; happy?: boolean }> = ({ t, at, out = 1e9, title, song, happy }) => {
  const k = fade(t, at, out); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 140, top: 260, width: 460, opacity: k, transform: `translateY(${(1 - k) * 30}px)`, background: "#15151c", borderRadius: 34, padding: 26, boxShadow: "0 14px 40px rgba(0,0,0,.6)" }}>
      <div style={{ height: 260, borderRadius: 20, background: happy ? "linear-gradient(135deg,#ffd23a,#ff6fb0)" : "linear-gradient(135deg,#2a3a6a,#101828)", display: "flex", alignItems: "center", justifyContent: "center", font: "900 120px Nunito", color: "rgba(255,255,255,.85)" }}>{happy ? "☀" : "☂"}</div>
      <div style={{ font: "900 32px Nunito", color: "#fff", marginTop: 18 }}>{song}</div>
      <div style={{ font: "700 26px Nunito", color: "#9a9aae" }}>{title}</div>
      <div style={{ height: 8, background: "#333", borderRadius: 4, marginTop: 18 }}><div style={{ width: `${30 + 40 * clamp01((t - at) / 4)}%`, height: "100%", background: happy ? "#ffd23a" : "#6a8ad8", borderRadius: 4 }} /></div>
    </div>
  );
};

/** iMessage-style text */
export const PhoneText: React.FC<{ t: number; at: number; out?: number; from: string; text: string; x?: number; y?: number; mine?: boolean }> = ({ t, at, out = 1e9, from, text, x = 1100, y = 300, mine }) => {
  const k = fade(t, at, out, 0.25); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 640, opacity: k, transform: `scale(${0.9 + 0.1 * k})`, transformOrigin: "left top" }}>
      <div style={{ font: "700 26px Nunito", color: "#c8c8d8", marginBottom: 8, textShadow: "0 2px 6px #000" }}>{from}</div>
      <div style={{ display: "inline-block", padding: "22px 30px", borderRadius: 34, background: mine ? "#2f7cf6" : "#e9e9ee", color: mine ? "#fff" : "#111", font: "800 40px Nunito", lineHeight: 1.2, boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{text}</div>
    </div>
  );
};

/** full-width title card (e.g. OPERATION: BE BORING) */
export const TitleCard: React.FC<{ t: number; at: number; out: number; text: string; color?: string }> = ({ t, at, out, text, color = PINK }) => {
  const k = fade(t, at, out, 0.2); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: LETTERBOX + 40, textAlign: "center", opacity: k }}>
      <span style={{ display: "inline-block", padding: "10px 34px", background: "#120a10", border: `5px solid ${color}`, borderRadius: 12, font: "900 58px Nunito", color, letterSpacing: 3 }}>{text}</span>
    </div>
  );
};

/** small counter chip (e.g. PEOPLE STARING: 47) */
export const Chip: React.FC<{ t: number; at: number; out?: number; text: string; x: number; y: number; color?: string }> = ({ t, at, out = 1e9, text, x, y, color = "#ff8a7a" }) => {
  const k = fade(t, at, out, 0.15); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, opacity: k, padding: "8px 20px", borderRadius: 999, background: "rgba(10,10,16,.75)", border: `3px solid ${color}`, font: "900 34px Nunito", color }}>{text}</div>;
};

/** Nora's sketchbook page. mode "times": the day's doodles with times. mode "sept14": a drawing of Max from behind */
export const SketchPage: React.FC<{ t: number; at: number; out?: number; mode: "times" | "sept14"; reveal?: number }> = ({ t, at, out = 1e9, mode, reveal = 99 }) => {
  const k = fade(t, at, out); if (k <= 0) return null;
  const items = [
    { at: 0.4, x: 70, y: 70, label: "7:02", art: <g><ellipse cx="60" cy="60" rx="55" ry="30" fill="none" stroke="#333" strokeWidth="5" /><path d="M95 40 l10-18 M110 52 l18-8 M100 70 l20 6" stroke="#e3a01b" strokeWidth="5" /></g> },
    { at: reveal, x: 380, y: 70, label: "7:15", art: <g><rect x="25" y="30" width="60" height="70" rx="10" fill="none" stroke="#333" strokeWidth="5" /><path d="M85 45 q25 5 0 35" fill="none" stroke="#333" strokeWidth="5" /><path d="M40 20 q8-14 0-26 M58 20 q8-14 0-26" stroke="#e3241b" strokeWidth="5" fill="none" /></g> },
    { at: reveal + 0.9, x: 220, y: 330, label: "12:40", art: <g><rect x="20" y="20" width="80" height="80" rx="14" fill="#cfe8ff" stroke="#333" strokeWidth="5" /><path d="M40 50 l12 8 M80 50 l-12 8" stroke="#333" strokeWidth="5" /><path d="M42 82 q18-14 36 0" fill="none" stroke="#333" strokeWidth="5" /></g> },
  ];
  return (
    <div style={{ position: "absolute", left: 1040, top: 190, width: 720, height: 600, opacity: k, transform: `rotate(2deg) translateY(${(1 - k) * 30}px)`, background: "#f6f1e7", borderRadius: 10, boxShadow: "0 18px 40px rgba(0,0,0,.6)", borderLeft: "26px solid #4aa39a" }}>
      {mode === "times" ? (
        <svg width="694" height="600">
          {items.map((it, i) => { const kk = clamp01((t - at - it.at) / 0.3); return kk <= 0 ? null : (
            <g key={i} transform={`translate(${it.x},${it.y})`} opacity={kk}>{it.art}<text x="0" y="150" fontFamily="'Segoe Print', 'Comic Sans MS', cursive" fontSize="42" fill="#c23a7e" fontWeight="700">{it.label}</text></g>); })}
          {t - at > reveal + 2.2 && <text x="410" y="540" fontFamily="'Segoe Print', 'Comic Sans MS', cursive" fontSize="44" fill="#1f2f5e" fontWeight="700">it's... him?</text>}
        </svg>
      ) : (
        <svg width="694" height="600">
          <rect x="60" y="430" width="580" height="16" fill="#8a7a6a" />
          <circle cx="350" cy="250" r="120" fill="#5a3a24" opacity=".85" />
          <path d="M240 230 q110-130 220 0" fill="#3a2414" />
          <rect x="215" y="350" width="270" height="120" rx="60" fill="#1f2f5e" opacity=".85" />
          <path d="M230 260 q-20 10 -8 40 M470 260 q20 10 8 40" stroke="#2a2a2a" strokeWidth="6" fill="none" />
          <text x="60" y="80" fontFamily="'Segoe Print', 'Comic Sans MS', cursive" fontSize="40" fill="#c23a7e" fontWeight="700">SEPT 14</text>
          <text x="400" y="560" fontFamily="'Segoe Print', 'Comic Sans MS', cursive" fontSize="34" fill="#1f2f5e">glasses guy ♡</text>
        </svg>
      )}
    </div>
  );
};

/** "Is this seat taken?" quote card with the red ✕ */
export const QuoteCard: React.FC<{ t: number; at: number; out: number; text: string; cross?: number }> = ({ t, at, out, text, cross }) => {
  const k = fade(t, at, out, 0.2); if (k <= 0) return null;
  const c = cross !== undefined ? clamp01((t - cross) / 0.25) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", opacity: k }}>
      <span style={{ position: "relative", display: "inline-block", padding: "26px 54px", background: "#f6f1e7", borderRadius: 30, font: "900 76px Nunito", color: "#1f2f5e", boxShadow: "0 14px 40px rgba(0,0,0,.6)" }}>
        “{text}”
        {c > 0 && <span style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${0.6 + 0.6 * c})`, font: "900 260px Nunito", color: "#E3241B", opacity: c }}>✕</span>}
      </span>
    </div>
  );
};

/** the creased photo of a little boy on a bike, held by an older man's hands (insert) */
export const PhotoInsert: React.FC<{ t: number; at: number; out?: number }> = ({ t, at, out = 1e9 }) => {
  const k = fade(t, at, out, 0.5); if (k <= 0) return null;
  const rub = Math.sin(t * 1.6) * 14;
  return (
    <AbsoluteFill style={{ opacity: k, background: "radial-gradient(circle at 50% 55%, #3a2a1a 0%, #0a0806 75%)" }}>
      <svg width="1920" height="1080">
        <g transform="translate(960,560) rotate(-4)">
          <rect x="-260" y="-180" width="520" height="360" rx="14" fill="#efe2c4" />
          <rect x="-230" y="-150" width="460" height="260" fill="#8ab0c8" />
          <rect x="-230" y="40" width="460" height="70" fill="#7aa060" />
          <circle cx="-40" cy="60" r="40" fill="none" stroke="#333" strokeWidth="8" /><circle cx="70" cy="60" r="40" fill="none" stroke="#333" strokeWidth="8" />
          <path d="M-40 60 L10 0 L70 60 M10 0 L40 0" stroke="#c8352b" strokeWidth="8" fill="none" />
          <circle cx="15" cy="-60" r="28" fill="#e2a57c" /><path d="M-10 -70 q25 -30 50 0" fill="#5a3a24" />
          <rect x="0" y="-34" width="30" height="40" rx="10" fill="#2f5a8a" />
          <path d="M-200 -170 L-150 180 M120 -180 L200 180" stroke="rgba(255,255,255,.5)" strokeWidth="5" />
          <path d="M-260 -180 L-210 -180 L-260 -130 Z M260 180 L210 180 L260 130 Z" fill="#d8c8a0" />
        </g>
        {/* hands */}
        <g fill="#b07a54">
          <ellipse cx="560" cy="760" rx="150" ry="110" transform="rotate(-20 560 760)" />
          <ellipse cx="700" cy="650" rx="44" ry="24" transform={`rotate(${-30 + rub * 0.3} 700 650)`} />
          <ellipse cx="1380" cy="760" rx="150" ry="110" transform="rotate(20 1380 760)" />
          <ellipse cx="1240" cy="660" rx="44" ry="24" transform="rotate(30 1240 660)" />
        </g>
        <g stroke="#8a5a3a" strokeWidth="4" fill="none" opacity=".7"><path d="M470 720 q40 20 80 0 M480 760 q40 20 80 0 M1360 720 q40 20 80 0" /></g>
      </svg>
    </AbsoluteFill>
  );
};

/** pink heartbeat rings around a screen point */
export const HeartPulse: React.FC<{ t: number; at: number; out?: number; x: number; y: number; bpm?: number; color?: string }> = ({ t, at, out = 1e9, x, y, bpm = 110, color = PINK }) => {
  const k = fade(t, at, out, 0.2); if (k <= 0) return null;
  const ph = ((t - at) * bpm / 60) % 1;
  return (
    <div style={{ position: "absolute", left: x - 160, top: y - 160, width: 320, height: 320, opacity: k, pointerEvents: "none" }}>
      {[0, 0.5].map((o) => { const p = (ph + o) % 1; return <div key={o} style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `6px solid ${color}`, transform: `scale(${0.3 + p})`, opacity: 1 - p }} />; })}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: "900 70px Nunito", color, transform: `scale(${1 + 0.2 * Math.max(0, Math.sin(ph * Math.PI * 2))})` }}>♥</div>
    </div>
  );
};

/** sepia memory tint */
export const MemoryTint: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(circle, rgba(255,200,120,0.12) 30%, rgba(60,30,10,0.55) 100%)", mixBlendMode: "multiply" }} />
);
