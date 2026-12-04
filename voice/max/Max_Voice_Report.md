# Max Voice: Sound Engineer Report (19 Nov 2026)

**File:** `ElevenLabs_..._Aminmax_gen_s57_sim79_v4.mp3` → `voice/max/max_voice_sample.mp3`
**Format:** MP3 mono, 44.1 kHz, ~131 kbps, 47.5 sec
**ElevenLabs settings (file naam theke):** Stability 57 · Similarity 79

## Measurements (ffmpeg diye measure kora, kane shuna na)
| Metric | Value | Mane |
|---|---|---|
| Loudness | **−20.2 LUFS** | ElevenLabs er normal level. YouTube −14 LUFS e chalay, tai mix e baranor jayga ache ✅ |
| True peak | −1.9 dBFS | Clipping nei ✅ |
| Loudness range (LRA) | 3.5 LU | Khub stable level. Narration er jonno bhalo, kintu ektu "flat" hote pare |
| Noise floor | **−84 dB** | Ekdom clean, kono hiss ba noise nei ✅ |
| Median pitch | **~134 Hz** | Young adult male (sadharonoto 100–150 Hz). 19 bochhorer Max er sathe mile ✅ |
| Pace | ~4.8 syllable/sec, **≈160–170 wpm (estimate)** | 150 target er cheye ektu druto |
| Pauses (≥0.25 s) | 19 ta, gore 0.43 s, max 0.6 s | Naturally pause ache, kintu boro dramatic pause nei |
| Low rumble (<80 Hz) | 1.4% | Kom, high-pass e clean hobe |
| Warmth (80–300 Hz) | 54.7% | **Warm, chest-y voice** |
| Presence (2–5 kHz) | 3.3% | Clarity ektu kom, ektu boost dile phone e clear shonabe |
| Sibilance (5–10 kHz) | 1.3% | "S" sound normal, harsh na ✅ |

## Verdict
✅ **Max er voice hishebe approved.** Clean, young male pitch, warm tone, kono technical problem nei.

Duita jinish thik korar ache:
1. **Pace ektu druto** (estimate ~165 wpm). 1,420-word script ~8.5–9 min hobe, 10 min hobe na. Shomadhan: Speed **0.92–0.95** dao.
2. **Ektu flat (LRA 3.5).** Suspense ar joke e aro contrast chaile Stability **57 → 50** koro, Style **20–25%** rakho.

## ElevenLabs settings (lock these, protita video te ekoi)
| Setting | Value |
|---|---|
| Voice | **Aminmax** (saved) |
| Model | Eleven Multilingual v2 |
| Stability | **50** (test kore final) |
| Similarity | 79 |
| Style | 20 |
| Speaker boost | On |
| Speed | **0.90** |
| Export | WAV ba MP3 192 kbps, 44.1 kHz |

## Stability test (19 Nov 2026, 55-word test text, Speed 0.93, ekta kore take)
| | Stab 40 | **Stab 50** ⭐ | Stab 57 |
|---|---|---|---|
| Pace | 186 wpm (khub druto) | 171 wpm | **156 wpm** |
| Dynamics (LRA) | 3.3 LU | **4.5 LU** (sobcheye beshi contrast) | 3.5 LU |
| Pitch range | 13.3 st | 11.4 st | 12.9 st |
| Joke → emotion pitch drop | 204→176 Hz (2.6 st) | **218→167 Hz (4.6 st)** | 203→176 Hz (2.5 st) |
| Pause (≥0.2 s) | 5 | 5 (shesh e 0.86 s dramatic) | 8 (beshi natural phrasing) |
| True peak | −0.4 dBFS | −0.2 dBFS | −0.3 dBFS |

**Final: Stability 50, Speed 0.90.** Joke-e voice sobcheye upore uthe, ar emotional line-e sobcheye norom hoy, tai story-te mood er contrast best. Pace kom korte speed 0.93 theke 0.90 (target ~160–165 wpm).
Note: protita setting er ekta take mapa hoyeche. ElevenLabs protibar ektu alada generate kore, tai kan diye shune final confirm koro. Peak 0 dBFS er khub kache, tai mastering e limiter diye −1.5 dBFS e namano hobe.

## Amar mastering chain (ami video te use korbo)
```
highpass 80 Hz → −1.5 dB @ 250 Hz (mud kom) → +2 dB @ 3.5 kHz (clarity) → light de-esser → loudness −14 LUFS, true peak −1.5 dB
```
Test file: `voice/max/max_voice_sample_MASTERED.wav` (−15.4 LUFS, peak −1.5 dBFS, single-pass). Final mix e music + SFX shoho exact −14 LUFS korbo.
