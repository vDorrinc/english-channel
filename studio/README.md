# Maxed Out What If — Studio

Reusable production system: **three.js** (3D) inside **Remotion** (timeline, subtitles, audio) with **FFmpeg** mastering and QA.

Start here:
1. `docs/production-bible.md`: stack, folders, conventions, style, workflow, licences
2. `docs/scene-schema.md`: how a scene is put together (MAX blocking, camera, light, subtitles, audio)
3. `docs/audio-mix.md`: voice chain, levels, ducking, mastering, QA
4. `src/scenes/TestScene.tsx`: the reference 15-second scene (copy this to start a new one)
5. `public/assets/character/MAX/character-manifest.json`: MAX's axes, joints, clips, colours (MAX is LOCKED)

```
npm run studio          # interactive preview
npm run typecheck
npm run render:test     # → episodes/test-scene/renders/review_raw.mp4
npm run master:test     # → review.mp4 at -14 LUFS / -1 dBTP
npm run qa:test         # → episodes/test-scene/qa-report.md + contact-sheet.png
```
