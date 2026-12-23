# QA report

File: `renders/VShort_10_FINAL.mp4`

| Check | Result | Detail |
|---|---|---|
| video stream | PASS | h264 1080x1920 30/1 yuv420p |
| resolution 1920x1080 or 1080x1920 | PASS | 1080x1920 |
| codec h264 / yuv420p | PASS | h264 yuv420p |
| frame rate 30 | PASS | 30.000 fps |
| audio stream | PASS | aac 48000 Hz 2 ch |
| duration | PASS | 33.533 s (expected 33.54) |
| integrated loudness | PASS | -14.0 LUFS (target -14.0 ±1) |
| true peak ≤ -1 dBTP | PASS | -1.5 dBTP |
| no silent gaps > 2 s | PASS | 0 gap(s) [] |
| no black frames (≥0.2 s) | PASS | [] |
| no frozen picture (≥1.5 s) | PASS | [] |

**PASSED** (0 failure(s)). Also watch/listen: start, middle, end, every transition.
