/**
 * TEST SCENE (15 s) — vertical slice of the production system.
 * MAX walks through a snowy pine forest (tracking camera), shivers, looks
 * around, and is startled by something huge breathing behind him.
 * VO: first 12 s of the Video 03 narration (user's own Aminmax voice).
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MaxActor, walkPath } from "../lib/max/MaxActor";
import { WALK_SPEED, WALK_CYCLE } from "../lib/max/clips";
import type { ClipEntry } from "../lib/max/clipTimeline";
import { Cam, handheld, type CamShot } from "../lib/camera/rig";
import { CameraDirector } from "../lib/camera/CameraDirector";
import { LightRig } from "../lib/lighting/LightRig";
import { LIGHTS } from "../lib/lighting/presets";
import { MaterialLibrary } from "../lib/materials/palette";
import { ground, pineForest, heroPine, rocks, mountainRing, snowfall, footprints, shadowBlob } from "../lib/env/kit";
import { Subtitles } from "../lib/subtitles/Subtitles";
import { AudioBed, speechRegions, type BedLayer } from "../lib/audio/AudioBed";
import { loadBrandFonts } from "../lib/util/fonts";
import { smoothstep } from "../lib/util/random";
import type { Word } from "../lib/subtitles/phrases";

export const TEST_SCENE = { fps: 30, seconds: 15, width: 1920, height: 1080 };
const VO_AT = 1.0;             // VO starts 1 s into the scene
const SURPRISE = 12.0;         // "…breathing" (word at 12.05 s)

// ---- MAX blocking -------------------------------------------------------
const path = walkPath([[-2.2, -4.8], [0, 0]], 0.3, WALK_SPEED, 0.25);
const timeline: ClipEntry[] = [
  { clip: "idle", start: 0, loop: true },
  { clip: "walk", start: 0.3, end: path.arrive + 0.15, loop: true, fadeIn: 0.25, fadeOut: 0.35 },
  { clip: "shiver", start: 4.6, end: 7.5, fadeIn: 0.35, fadeOut: 0.4 },
  { clip: "lookAround", start: 7.4, end: 10.7, fadeIn: 0.3, fadeOut: 0.3 },
  { clip: "surprised", start: SURPRISE, fadeIn: 0.08 },
  { clip: "faceWorried", start: 1.0, end: SURPRISE, loop: true, fadeIn: 0.6, fadeOut: 0.06 },
  { clip: "blink", start: 0, end: SURPRISE, loop: true },
];

// ---- camera plan (cuts on narration beats) --------------------------------
const shots: CamShot[] = [
  { start: 0, end: 4.6, cam: handheld(Cam.track([1.7, 1.35, 2.9], [0, 1.25, 0], { local: true, lag: 0.35, fov: 36, offsetTo: [1.1, 1.3, 2.4] }), 0.012) },
  { start: 4.6, end: 7.4, cam: Cam.dolly([1.6, 1.45, 2.4], [1.2, 1.5, 1.85], [0, 1.35, 0], { fov: 34 }) },
  { start: 7.4, end: 10.6, cam: Cam.orbit([0, 0, 0], 6.5, 2.4, 25, -12, { fov: 36, lookY: 1.0 }) },
  { start: 10.6, end: SURPRISE, cam: handheld(Cam.static([-0.35, 1.0, 2.6], [0, 1.35, 0], 34), 0.01) },
  { start: SURPRISE, end: 15, cam: handheld(Cam.pushIn(1.6, 1.05, { fov: 34, fovTo: 32, side: 0.1, height: 1.55 }), 0.012, 21) },
];

// ---- footsteps on the walk cycle (contact every half cycle) ---------------
const steps: number[] = [];
for (let t = 0.3 + WALK_CYCLE * 0.25; t < path.arrive; t += WALK_CYCLE / 2) steps.push(t);

const World: React.FC<{ t: number }> = ({ t }) => {
  const { scene } = useThree();
  const env = useMemo(() => {
    const M = new MaterialLibrary();
    const g = new THREE.Group();
    g.add(ground(M, { flatRadius: 14 }));
    // keep the walk corridor and camera paths clear of trees
    g.add(pineForest(M, { count: 170, radius: 60, clear: (x, z) => Math.hypot(x, z) < 7.5 || (Math.abs(x + 1.1) < 2.5 && z < 0 && z > -14) }));
    const hp = heroPine(M, 1.25); hp.position.set(-3.4, 0, -2.6); g.add(hp);
    const hp2 = heroPine(M, 1.05); hp2.position.set(3.3, 0, -5.0); g.add(hp2);
    g.add(rocks(M, [[2.6, 1.0, 0.7], [-2.9, 1.6, 0.5], [1.8, -3.4, 0.9], [-4.4, -6.5, 1.1]]));
    g.add(mountainRing(M, { radius: 140 }));
    // prints behind MAX along his path (only where he has already walked is handled per frame)
    const fp: [number, number, number][] = [];
    for (let i = 0; i < 16; i++) { const k = i / 16, x = -2.2 + 2.2 * k, z = -4.8 + 4.8 * k, side = i % 2 ? 0.1 : -0.1; fp.push([x + side, z, Math.atan2(2.2, 4.8)]); }
    const prints = footprints(M, fp); g.add(prints);
    const snow = snowfall({ count: 1100, area: 26, height: 10 });
    g.add(snow.points);
    const blob = shadowBlob(6.5); g.add(blob);
    return { g, M, snow, blob, prints, fpCount: fp.length };
  }, []);
  useLayoutEffect(() => { scene.add(env.g); return () => { scene.remove(env.g); env.M.dispose(); }; }, [scene, env]);
  useLayoutEffect(() => {
    env.snow.update(t);
    // the looming shadow slides in from behind MAX before the surprise
    const k = smoothstep((t - 10.6) / 1.6);
    env.blob.position.set(0.3 - 0.3 * k, 0.02, -5.5 + 5.2 * k);
    (env.blob.material as THREE.MeshBasicMaterial).opacity = k;
    // footprints appear only behind MAX
    const walked = Math.max(0, Math.min(1, (t - 0.3) / (path.arrive - 0.3)));
    env.prints.count = Math.floor(walked * env.fpCount);
  });
  return null;
};

export const TestScene: React.FC<{ words: Word[] }> = ({ words }) => {
  loadBrandFonts();
  const frame = useCurrentFrame(); const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const speech = useMemo(() => speechRegions(words, VO_AT), [words]);
  const dim = 0.5 * smoothstep((t - 10.6) / 1.6);
  const layers: BedLayer[] = [
    { src: "audio/music/foggy.wav", at: 0, db: -14, duckDb: -9, dur: 15, fadeIn: 1.2, fadeOut: 1.5 },
    { src: "audio/sfx/wind_pine.wav", at: 0, db: -20, duckDb: -4, dur: 15, fadeIn: 0.8, fadeOut: 1.0 },
    ...steps.map((s, i) => ({ src: "audio/sfx/step_snow.wav", at: s, db: -15 - (i % 2) * 2, dur: 0.3 })),
    { src: "audio/sfx/breath_large.wav", at: 10.7, db: -8, dur: 3.2, fadeOut: 0.4 },
    { src: "audio/sfx/sting_surprise.wav", at: SURPRISE - 0.02, db: -6, dur: 1.6 },
    { src: "audio/sfx/whoosh.wav", at: SURPRISE - 0.25, db: -16, dur: 0.9 },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1224" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 36, near: 0.03, far: 600, position: [3, 1.6, 4] }}>
        <LightRig preset={LIGHTS.snowDay} focus={[0, 0, -1]} dim={dim} />
        <World t={t} />
        <MaxActor t={t} mover={path.mover} timeline={timeline} />
        <CameraDirector t={t} shots={shots} ctx={{ subject: (tt) => { const m = path.mover(tt); return new THREE.Vector3(m.x, 0, m.z); }, subjectYaw: (tt) => path.mover(tt).yaw }} />
      </ThreeCanvas>
      <Subtitles words={words} offset={VO_AT} keywords={["shivering", "No Service", "school bus", "breathing"]} />
      <AudioBed vo={{ src: "audio/vo/test_vo.wav", at: VO_AT }} layers={layers} speech={speech} />
    </AbsoluteFill>
  );
};

/** Loads the word timings JSON before the first frame renders. */
export const TestSceneLoader: React.FC = () => {
  const [words, setWords] = React.useState<Word[] | null>(null);
  const [handle] = React.useState(() => delayRender("Loading VO word timings"));
  React.useEffect(() => {
    fetch(staticFile("audio/vo/test_vo.words.json")).then((r) => r.json()).then((w) => { setWords(w); continueRender(handle); });
  }, [handle]);
  return words ? <TestScene words={words} /> : null;
};
