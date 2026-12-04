---
name: studio-production-system
description: Reusable Remotion + three.js + FFmpeg production system in C:\English Channel\studio (built 2026-12-03); how to build new scenes/episodes
metadata:
  node_type: memory
  type: project
  originSessionId: c62aa24f-9e54-44f0-a99c-2c6e52335f78
  modified: 2026-12-03T09:46:03.070Z
---

Built 2026-12-03 at the user's request (maxed-out-what-if-production skill): `C:\English Channel\studio\`. Remotion 4.0.548 + @remotion/three + three 0.160.0 + React 18, FFmpeg 9 tools in `tools/` (sfx_synth.py, master.py two-pass loudnorm to -14 LUFS/-1 dBTP, qa.py). Docs: README.md, docs/production-bible.md, scene-schema.md, audio-mix.md, templates/episode.json. Reference scene: src/scenes/TestScene.tsx (15 s, passed QA).

Key facts: MAX is a LOCKED procedural model `src/lib/max/buildMax.ts` (1:1 port of video03/assets/max3d.js, joints named for AnimationMixer) — there is no .glb yet. Clips in clips.ts, played deterministically by ClipPlayer (mixer.update(0) with computed times). Scene updates must go in useLayoutEffect. Render needs `Config.setColorSpace("bt709")` or output is yuvj420p. The skill's references/ and templates/ files were missing from the plugin; the studio docs replace them.

**How to apply:** new episodes should be built in studio/ by copying TestScene.tsx, not in the older HyperFrames projects (video02/video03). Related: [[max-character]], [[what-if-channel]].
