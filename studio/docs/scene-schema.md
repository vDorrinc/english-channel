# Scene schema

A scene is a React component that composes the library. Its data has five parts. `src/scenes/TestScene.tsx` is the reference implementation; copy it to start a new scene.

## 1. Timing

```ts
const VO_AT = 1.0;      // seconds into the scene where the VO clip starts
// word timings (seconds, relative to the VO clip) come from <vo>.words.json
```

## 2. MAX blocking

```ts
const path = walkPath([[x0, z0], [x1, z1], ...], startTime, WALK_SPEED, finalYaw);   // mover + arrive time
const timeline: ClipEntry[] = [
  { clip: "idle", start: 0, loop: true },                                  // base layer
  { clip: "walk", start: 0.3, end: path.arrive + 0.15, loop: true, fadeIn: 0.25, fadeOut: 0.35 },
  { clip: "surprised", start: 12.0, fadeIn: 0.08 },                        // one-shot, holds last pose
  { clip: "faceWorried", start: 1, end: 12, loop: true },                  // face layer
  { clip: "blink", start: 0, end: 12, loop: true },
];
```
Rules: later entries with weight 1 win over earlier ones; weights below 1 blend toward the rest pose. Face clips must end where a clip that also drives the face (e.g. `surprised`) begins.

## 3. Camera

```ts
const shots: CamShot[] = [
  { start: 0, end: 4.6, cam: handheld(Cam.track([1.7, 1.35, 2.9], [0, 1.25, 0], { local: true, lag: 0.35 }), 0.012) },
  { start: 4.6, end: 7.4, cam: Cam.dolly(from, to, look) },
  { start: 7.4, end: 10.6, cam: Cam.orbit(center, radius, height, fromDeg, toDeg) },
  { start: 12, end: 15, cam: Cam.pushIn(1.6, 1.05), blendIn: 0 },
];
```
`ctx.subject(t)` and `ctx.subjectYaw(t)` (usually from the mover) feed track and pushIn.

## 4. Environment + light

Build once in `useMemo` with a shared `MaterialLibrary`; animate in `useLayoutEffect` from `t` only. `<LightRig preset={LIGHTS.snowDay} focus={[x, y, z]} dim={0..1} />`.

## 5. Overlay + audio

```tsx
<Subtitles words={words} offset={VO_AT} keywords={["school bus"]} />
<AudioBed vo={{ src: "audio/vo/x.wav", at: VO_AT }} speech={speechRegions(words, VO_AT)} layers={[
  { src: "audio/music/foggy.wav", at: 0, db: -14, duckDb: -9, dur: 15, fadeIn: 1.2, fadeOut: 1.5 },
  { src: "audio/sfx/step_snow.wav", at: 1.05, db: -15, dur: 0.3 },
]} />
```

## Episode data shape

See `templates/episode.json`: episode metadata, VO files, and a shot list where every shot records narration, purpose, subject, action, environment, camera, lighting, audio cue, duration and transition.
