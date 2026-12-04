/**
 * <Subtitles> — channel subtitle style.
 *   - bold white Nunito 900, dark-navy stroke + soft drop shadow
 *   - max two lines, bottom title-safe area, centred
 *   - ONLY keywords get the warm amber highlight (not every word)
 *   - phrase enters with a short rise + fade (6 frames), the word being spoken
 *     gets a subtle lift so the eye can follow, exits with a quick fade
 *   - `avoid` lets a scene push subtitles up when something important is low in frame
 */
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { buildPhrases, norm, type Word } from "./phrases";
import { BRAND } from "../materials/palette";

export type SubtitleStyle = { fontSize?: number; bottom?: number; maxWidth?: number; keywordColor?: string };

export const Subtitles: React.FC<{ words: Word[]; offset?: number; keywords?: string[]; style?: SubtitleStyle; raise?: (t: number) => number }> = ({ words, offset = 0, keywords = [], style = {}, raise }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const shifted = useMemo(() => words.map((w) => ({ ...w, start: w.start + offset, end: w.end + offset })), [words, offset]);
  const phrases = useMemo(() => buildPhrases(shifted), [shifted]);
  // keywords may be multi-word ("school bus"): mark every word index inside a match
  const keySet = useMemo(() => {
    const marks = new Set<number>(); const flat = shifted.map((w) => norm(w.text));
    keywords.forEach((k) => { const parts = k.split(/\s+/).map(norm); for (let i = 0; i + parts.length <= flat.length; i++) if (parts.every((p, j) => flat[i + j] === p)) parts.forEach((_, j) => marks.add(i + j)); });
    return marks;
  }, [keywords, shifted]);
  const p = phrases.find((ph) => t >= ph.start - 0.05 && t < ph.end);
  if (!p) return null;
  const first = shifted.indexOf(p.words[0]);
  const fs = style.fontSize ?? 64, bottom = (style.bottom ?? 96) + (raise ? raise(t) : 0);
  const inK = interpolate(t, [p.start - 0.05, p.start + 0.15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outK = interpolate(t, [p.end - 0.12, p.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom, display: "flex", justifyContent: "center" }}>
        <div style={{
          maxWidth: style.maxWidth ?? 1400, textAlign: "center", fontFamily: "Nunito, sans-serif", fontWeight: 900, fontSize: fs, lineHeight: 1.12,
          color: BRAND.cream, WebkitTextStroke: `${Math.round(fs * 0.17)}px ${BRAND.navy}`, paintOrder: "stroke fill",
          textShadow: `0 ${Math.round(fs * 0.08)}px 0 ${BRAND.ink}`, opacity: inK * outK, transform: `translateY(${(1 - inK) * 18}px)`,
        }}>
          {p.words.map((w, i) => {
            const idx = first + i, speaking = t >= w.start && t < w.end + 0.05, key = keySet.has(idx);
            return (
              <span key={idx} style={{ display: "inline-block", marginRight: "0.26em", color: key ? style.keywordColor ?? BRAND.amber : undefined, transform: speaking ? "translateY(-4px) scale(1.04)" : undefined }}>
                {w.text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
