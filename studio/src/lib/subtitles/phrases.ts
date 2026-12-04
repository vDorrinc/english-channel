/**
 * Turns word timings into readable subtitle phrases.
 * Rules: break at sentence end, at commas when the phrase is long enough,
 * at speech gaps ≥ 0.25 s, or when the phrase would exceed `maxChars`
 * (≈ 2 lines of `lineChars`). A phrase never crosses a sentence end.
 */
export type Word = { text: string; start: number; end: number };
export type Phrase = { start: number; end: number; words: Word[] };

export function buildPhrases(words: Word[], o: { maxChars?: number; minChars?: number; gap?: number; hold?: number } = {}): Phrase[] {
  const maxChars = o.maxChars ?? 42, minChars = o.minChars ?? 14, gap = o.gap ?? 0.25, hold = o.hold ?? 0.35;
  const out: Phrase[] = []; let cur: Word[] = [];
  const len = (ws: Word[]) => ws.map((w) => w.text).join(" ").length;
  const flush = () => { if (cur.length) out.push({ start: cur[0].start, end: cur[cur.length - 1].end, words: cur }); cur = []; };
  words.forEach((w, i) => {
    const prev = cur[cur.length - 1];
    if (prev) {
      const sentenceEnd = /[.?!]["”]?$/.test(prev.text);
      const comma = /[,;:]$/.test(prev.text) && len(cur) >= minChars;
      const pause = w.start - prev.end >= gap && len(cur) >= minChars / 2;
      const tooLong = len([...cur, w]) > maxChars;
      if (sentenceEnd || comma || pause || tooLong) flush();
    }
    cur.push(w);
    if (i === words.length - 1) flush();
  });
  // keep each phrase on screen a little after its last word, without overlapping the next
  out.forEach((p, i) => { const next = out[i + 1]; p.end = Math.min(p.end + hold, next ? next.start - 0.02 : p.end + hold); });
  return out;
}

/** normalise a word for keyword matching ("Service." → "service") */
export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
