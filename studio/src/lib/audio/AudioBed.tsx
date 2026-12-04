/**
 * <AudioBed> — places voice-over, music and SFX on the Remotion timeline.
 *
 * Mixing model (see docs/audio-mix.md):
 *   - VO is the anchor at 0 dB (pre-mastered dry voice).
 *   - Music/ambience have a base level in dB and duck by `duckDb` while VO speaks
 *     (attack/release ramps computed from the VO word timings = sidechain-style
 *     automation that is fully deterministic).
 *   - SFX are one-shots at a level in dB.
 * The final loudness pass (-14 LUFS / -1 dBTP) is done by tools/master.py on
 * the rendered file, never inside Remotion.
 */
import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

export type SpeechRegion = { start: number; end: number };
export type BedLayer = {
  src: string; at: number;              // seconds on the scene timeline
  db: number;                           // base level
  duckDb?: number;                      // extra reduction while VO speaks (e.g. -9)
  trim?: number;                        // seconds to skip at the start of the file
  dur?: number;                         // seconds to play
  fadeIn?: number; fadeOut?: number;    // seconds
  loop?: boolean;
};

const db2g = (db: number) => Math.pow(10, db / 20);

/** Merge word timings into speech regions (gaps shorter than `bridge` are joined). */
export function speechRegions(words: { start: number; end: number }[], offset = 0, bridge = 0.45): SpeechRegion[] {
  const out: SpeechRegion[] = [];
  words.forEach((w) => {
    const s = w.start + offset, e = w.end + offset, last = out[out.length - 1];
    if (last && s - last.end < bridge) last.end = Math.max(last.end, e); else out.push({ start: s, end: e });
  });
  return out;
}

/** 0..1 amount of ducking at time t with attack/release ramps. */
export function duckAmount(regions: SpeechRegion[], t: number, attack = 0.12, release = 0.6) {
  let k = 0;
  for (const r of regions) {
    if (t >= r.start - attack && t <= r.end + release) {
      const a = t < r.start ? (t - (r.start - attack)) / attack : 1;
      const b = t > r.end ? 1 - (t - r.end) / release : 1;
      k = Math.max(k, Math.max(0, Math.min(a, b)));
    }
  }
  return k;
}

export const AudioBed: React.FC<{ vo?: { src: string; at: number; db?: number }; layers: BedLayer[]; speech: SpeechRegion[] }> = ({ vo, layers, speech }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {vo && (
        <Sequence from={Math.round(vo.at * fps)} layout="none">
          <Audio src={staticFile(vo.src)} volume={db2g(vo.db ?? 0)} />
        </Sequence>
      )}
      {layers.map((L, i) => {
        const from = Math.round(L.at * fps);
        const durF = L.dur ? Math.round(L.dur * fps) : undefined;
        return (
          <Sequence key={i} from={from} durationInFrames={durF} layout="none">
            <Audio
              src={staticFile(L.src)} loop={L.loop}
              trimBefore={L.trim ? Math.round(L.trim * fps) : undefined}
              volume={(f) => {
                const lt = f / fps, t = L.at + lt;
                let g = db2g(L.db + (L.duckDb ? L.duckDb * duckAmount(speech, t) : 0));
                if (L.fadeIn) g *= Math.min(1, lt / L.fadeIn);
                if (L.fadeOut && L.dur) g *= Math.min(1, Math.max(0, (L.dur - lt) / L.fadeOut));
                return g;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
