# Maxed Out What If — Production Bible

The reusable production system for every episode. Read this before building a scene.

## 1. Stack and versions (installed, pinned in package.json)

| Tool | Version | Role |
|---|---|---|
| Node / npm | 26.13 / 11.20 | runtime |
| Remotion (`remotion`, `@remotion/cli`, `@remotion/three`) | 4.0.548 | timeline, subtitles, audio placement, rendering |
| three.js | 0.160.0 | 3D (same version the approved MAX model was built on) |
| @react-three/fiber | 8.18 | React renderer for three.js inside `<ThreeCanvas>` |
| React | 18.3 | |
| FFmpeg / ffprobe | 9.0.2 | mastering, loudness, QA, delivery |
| Python | 3.12 (+ fonttools) | tools/ scripts |

Remotion licence: free for individuals and companies with up to 3 employees. Check remotion.dev/license if the channel becomes a larger company.

## 2. Folder layout

```
studio/
  src/
    index.ts, Root.tsx            compositions (one per scene / episode)
    lib/max/                      LOCKED MAX model, clip library, deterministic clip player, <MaxActor>
    lib/env/kit.ts                low-poly environment kit (ground, forest, rocks, mountains, snow, prints, shadow blob)
    lib/materials/palette.ts      brand colours, environment palette, shared material cache, ink outline
    lib/lighting/                 light presets + <LightRig>
    lib/camera/                   camera presets (static, dolly, track, orbit, crane, pushIn, handheld) + <CameraDirector>
    lib/subtitles/                phrase builder + <Subtitles>
    lib/audio/AudioBed.tsx        VO / music / SFX placement with deterministic ducking
    lib/util/                     seeded random + easing, brand fonts
    scenes/                       scene components (TestScene.tsx = reference implementation)
  public/
    assets/character/MAX/character-manifest.json
    fonts/                        Nunito 800/900, Archivo Black (SIL OFL)
    audio/vo|music|sfx/           audio sources (see asset licences below)
  tools/                          sfx_synth.py, master.py, qa.py
  episodes/<name>/                stills/, renders/, qa-report.md
  templates/episode.json          episode / shot-list data shape
  docs/                           this bible, scene-schema.md, audio-mix.md
```

## 3. Conventions

- 1920×1080, 30 fps, H.264 yuv420p, AAC 48 kHz. All timing is stored in **seconds** in scene data and converted to frames only inside Remotion (`frame / fps`).
- World units are metres, +Y up, ground at y = 0. MAX faces +Z at yaw 0 (see the manifest).
- **Determinism:** a frame must depend only on its frame number. No `Math.random()`, no clocks, no mixer `update(delta)`. Use `util/random.ts` (seeded) and `ClipPlayer.apply(timeline, t)`.
- Scene updates happen in `useLayoutEffect` (Remotion's `<ThreeCanvas>` draws in a later `useEffect`).
- One main visual idea per shot. Keep the walk corridor and camera paths clear of props (`pineForest({ clear })`).

## 4. MAX rules

- `buildMax.ts` is locked. Never change geometry, colours or proportions. Joint names are the API for animation.
- New motion = a new clip in `clips.ts` (+ entry in the manifest). Face clips are layers (blend on top of body clips).
- Root motion comes from a mover function (`walkPath`, or a custom `(t) => {x, z, yaw}`). Walk speed is 1.24 m/s; if MAX must travel faster, use `speed` on the walk entry and scale the path speed by the same factor so feet do not slide.

## 5. Visual style

- Stylised low-poly / toy look: matte materials (roughness ≈ 0.8–0.9), faceted environment props, inked outlines on MAX and hero props only.
- Lighting: key (shadow) + fill + rim + hemisphere. Presets: `snowDay`, `goldenHour`, `night`, `interior`, `studio`. Use `dim` for story moments (a looming shadow, a cloud).
- Fog only for depth (FogExp2 0.02–0.035).
- Camera: purposeful motion only. Cut on narration beats. Handheld amplitude ≤ 0.015 m.
- Brand: navy `#1F2F5E`, amber `#E8B04A` (keywords and highlights), sky `#A9C8F0`, ink `#1B1A1F`, cream `#F6F1E7`.

## 6. Subtitles

Bold white Nunito 900, navy stroke, ink drop shadow, bottom safe area (96 px), ≤ 2 lines (≤ 42 chars), phrases break at sentence ends / commas / pauses. Only listed keywords turn amber. Use `raise(t)` to lift them when action is low in frame.

## 7. Workflow per episode

1. Script and research (sources, uncertainty notes) → `episodes/<ep>/script.md`.
2. Record the voice-over; master the dry VO; get word timings (alignment) → `*.words.json`.
3. Shot list in the `templates/episode.json` shape: every shot has narration, purpose, action, camera, light, audio cue.
4. Build ONE benchmark scene first; render stills (`npx remotion still … --frame=N`), inspect, fix.
5. Build remaining scenes from the kit; preview stills for every shot; then render.
6. `python tools/master.py` → `python tools/qa.py` → watch and listen → fix → final.

## 8. Commands

```
npm run studio                       # Remotion Studio (interactive preview)
npm run still -- TestScene out.png --frame=120
npm run render:test                  # renders the test scene
python tools/sfx_synth.py            # regenerate synthesized SFX
python tools/master.py IN.mp4 OUT.mp4 --lufs -14 --tp -1
python tools/qa.py OUT.mp4 --expect-duration 15 --report qa.md --sheet sheet.png
npx tsc -p .                         # type-check
```

## 9. Asset licences

| Asset | Source | Licence |
|---|---|---|
| MAX model | channel-owned (approved v2) | owned |
| Nunito, Archivo Black | Google Fonts (via HyperFrames cache) | SIL Open Font License |
| foggy.wav ("Foggy", Nat Keefe) | YouTube Audio Library | YouTube Audio Library licence, attribution not required |
| wind_pine.wav ("Wind In Pine Trees") | YouTube Audio Library SFX | YouTube Audio Library licence |
| step_snow, whoosh, sting_surprise, riser, ding, breath_large | synthesized with FFmpeg (tools/sfx_synth.py, video03 prep script) | owned |
| test_vo.wav | channel voice-over (ElevenLabs voice "Aminmax") | check the ElevenLabs plan: free-plan audio is not licensed for monetised use |
