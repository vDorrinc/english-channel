# Audio mix workflow

Voice is the anchor. Everything else sits under it.

## 1. Voice-over (dry, before Remotion)
FFmpeg chain used on the channel (from Videos 02/03):
```
highpass=f=80, equalizer=f=250:t=q:w=1.2:g=-1.5, equalizer=f=3500:t=q:w=1.0:g=1.5,
deesser=i=0.3, loudnorm=I=-15:TP=-2:LRA=7, alimiter=limit=0.84:level=disabled
```
Result: about -15 LUFS, true peak ≤ -1.5 dBTP. Keep a clean dry file per episode in `public/audio/vo/`, plus a `.words.json` with word start/end times.

## 2. Levels inside Remotion (`<AudioBed>`)

| Layer | Base level | While VO speaks | Notes |
|---|---|---|---|
| VO | 0 dB | — | pre-mastered |
| Music bed | -14 dB (normalised -16 LUFS source) | additional -9 dB | attack 0.12 s, release 0.6 s |
| Ambience (wind, room tone) | -20 dB | additional -4 dB | continuous, fades at scene edges |
| Footsteps / foley | -15 to -17 dB | — | alternate ±2 dB so steps don't sound mechanical |
| Story SFX (sting, breath, whoosh) | -8 to -16 dB | — | one per story beat, not per cut |

Ducking is computed from the VO word timings (`speechRegions` → `duckAmount`), so it is deterministic and frame-exact.
Measured target: the music + SFX bed sits about 10–14 LU below the voice while VO is speaking.

## 3. Master (after Remotion)
`python tools/master.py review_raw.mp4 review.mp4 --lufs -14 --tp -1`: two-pass loudnorm with linear gain, video copied without re-encoding.

## 4. QA
`python tools/qa.py review.mp4 --expect-duration 15 --report qa-report.md --sheet sheet.png` checks loudness, true peak, silences, black and frozen frames. Then listen on headphones AND laptop speakers: VO always intelligible, no pops at layer edges, no clipping on stings.

## 5. Sources and licences
Music and SFX must be licensed for monetised YouTube use: YouTube Audio Library ("attribution not required"), or synthesized with `tools/sfx_synth.py`. Record every file in docs/production-bible.md §9.
