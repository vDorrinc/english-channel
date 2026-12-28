/**
 * The vertical Shorts (1080×1920, 30 fps, silent; the mix is muxed afterwards).
 *   <VShort n={1..12}/>   the full Short with captions     <VShortSheet n/>  two frames per shot (layout check)
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LightRig } from "../../lib/lighting/LightRig";
import { Cam } from "../../lib/camera/rig";
import { CameraDirector } from "../../lib/camera/CameraDirector";
import { Subtitles } from "../../lib/subtitles/Subtitles";
import type { Word } from "../../lib/subtitles/phrases";
import { loadBrandFonts } from "../../lib/util/fonts";
import { Vignette } from "../v04/overlays";
import { animate } from "../v04/anim";
import { getSet7 } from "../v07/world";
import { SHORTS as BATCH1 } from "./shots";
import { SHORTS2 } from "./shots2";
import { SHORTS3, COVER9, COVER12 } from "./shots3";
import { SHORTS4 } from "./shots4";
import type { TFn, VActor, VDef, VProp } from "./kit";
import s1 from "../../../public/episodes/vshorts/s1.json";
import s2 from "../../../public/episodes/vshorts/s2.json";
import s3 from "../../../public/episodes/vshorts/s3.json";
import s4 from "../../../public/episodes/vshorts/s4.json";
import s5 from "../../../public/episodes/vshorts/s5.json";
import s6 from "../../../public/episodes/vshorts/s6.json";
import s7 from "../../../public/episodes/vshorts/s7.json";
import s8 from "../../../public/episodes/vshorts/s8.json";
import s9 from "../../../public/episodes/vshorts/s9.json";
import s10 from "../../../public/episodes/vshorts/s10.json";
import s11 from "../../../public/episodes/vshorts/s11.json";
import s12 from "../../../public/episodes/vshorts/s12.json";
import s13 from "../../../public/episodes/vshorts/s13.json";
import s14 from "../../../public/episodes/vshorts/s14.json";
import s15 from "../../../public/episodes/vshorts/s15.json";
import s16 from "../../../public/episodes/vshorts/s16.json";

const SHORTS = [...BATCH1, ...SHORTS2, ...SHORTS3, ...SHORTS4];
const DATA = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16] as { estimated: boolean; seconds: number; lines: Word[][] }[];
const FPS = 30;
const KEYS = [
  ["ten seconds", "poison.", "four minutes", "bus.", "sandwich.", "Sixty years."],
  ["doubled", "thousand", "million.", "two thousand pounds.", "Minute twenty nine.", "twice"],
  ["trash?", "twenty years.", "Zero.", "Four dollars.", "Four hundred thousand.", "voicemail,", "call her back."],
  ["mouth?", "comes true.", "horse.", "cats and dogs.", "baby."],
  ["twice?", "both,\"", "lights", "Grandma", "Max.\"", "July.", "dark.", "every light", "for you.", "two gifts."],
  ["one second\"?", "lamp.", "trouble.", "phone.", "same day.", "your room", "printer.", "arm", "lets you.", "Longest second"],
  ["without you?", "middle child.", "eleven miles", "dog's name.", "elbow.", "blue.", "four days.", "both call you.", "Twice.", "anybody"],
  ["plugged in?", "youngest child.", "two other names", "\"Sure.\"", "EIGHT!\"", "a week.", "measured", "surgeon.", "plugged in.", "three seconds.", "unplug it."],
  ["bag of potatoes?", "lamp.", "a dog.", "four people.", "last.", "one minute late.", "Everybody's", "your plate.", "favorite.", "potatoes.\"", "doesn't move.", "four grandkids", "Up you go."],
  ["\"Duck\"?", "snowball", "one year from now.", "\"Step left.\"", "ceiling fan", "shrimp.\"", "\"Call Mom.\"", "What happens", "Three dots.", "\"Nothing", "tomorrow.", "first ring.", "\"Thanks.", "Now duck.\""],
  ["run more.\"", "stop?", "midnight.", "came true.", "a dog.\"", "forty.", "vegetables.\"", "broccoli.", "another state.", "socks.", "\"Give up.\"", "January first.", "best year", "never quits."],
  ["Three.", "Two.", "One.", "midnight?", "eleven fifty-nine.", "breath.", "homework", "no tomorrow.", "never comes up.", "coats.", "clock.", "minute hand.", "one more minute.\"", "hold it", "lets go.", "Happy New Year."],
  ["fine,\"", "scared", "mud", "comes true.", "fine.", "plate.", "math test.", "fine.\"", "free.", "grandma", "doorbell", "never"],
  ["bigger.", "stop?", "free pizza.", "Forever.", "box.", "table.", "holding you.", "ten minutes.", "everyone", "Forty people.", "Gone.", "hungry."],
  ["one text.", "river?", "forty years", "out of breath.", "down.\"", "dock ends.", "saved your life.", "thank you.", "own phone,", "Splash.", "nothing."],
  ["Ice Age,", "socks.", "shoes?", "eight.", "left,", "right,", "rock.", "huge", "Sniffing.", "a mile.", "left shoe.", "one sniff.", "runs.", "nose.", "saved your life.", "proud."],
];

const FILMS = SHORTS.map((shots, n) => {
  const d = DATA[n];
  const T: TFn = (l, w = 0) => { const word = d.lines[l]?.[w]; if (!word) throw new Error(`S${n + 1}: no word ${w} in line ${l}`); return word.start; };
  const cuts = shots.map((s, i) => (i === 0 ? 0 : T(s.line, s.word ?? 0) - 0.1 + (s.off ?? 0)));
  cuts.push(d.seconds);
  const defs = shots.map((s, i) => s.make((l, w) => T(l, w) - cuts[i]));
  return { cuts, defs, words: d.lines.flat(), frames: Math.round(d.seconds * FPS) };
});
export const VS_FRAMES = FILMS.map((f) => f.frames);
export const VS_SHOTS = FILMS.map((f) => f.defs.length);

const Stage: React.FC<{ def: VDef; t: number }> = ({ def, t }) => {
  const { scene } = useThree(); const S = getSet7(def.set);
  useLayoutEffect(() => { scene.add(S.g); return () => { scene.remove(S.g); }; }, [scene, S]);
  useLayoutEffect(() => { S.reset(); def.update?.(S.h, t); });
  return null;
};
const Actor: React.FC<{ spec: VActor; t: number }> = ({ spec, t }) => {
  const { scene } = useThree();
  const a = useMemo(() => {
    const rig = spec.build(), mover = new THREE.Group(), mats: THREE.Material[] = []; mover.add(rig.root);
    if (spec.fade) {
      const seen = new Map<THREE.Material, THREE.Material>(), all: THREE.Mesh[] = [];
      rig.root.traverse((o) => {
        const m = o as THREE.Mesh; if (!m.isMesh || Array.isArray(m.material)) return;
        if (!seen.has(m.material)) { const c = m.material.clone(); c.transparent = true; c.userData.o = m.material.opacity; seen.set(m.material, c); mats.push(c); }
        m.material = seen.get(m.material)!; all.push(m);
      });
      // depth-only copy first, so overlapping inner shapes do not show through each other
      const depth = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
      all.forEach((m) => { const c = new THREE.Mesh(m.geometry, depth); c.renderOrder = 1; m.renderOrder = 2; m.add(c); });
    }
    return { rig, mover, mats };
  }, [spec]);
  useLayoutEffect(() => { scene.add(a.mover); return () => { scene.remove(a.mover); a.rig.dispose(); }; }, [scene, a]);
  useLayoutEffect(() => {
    const p = typeof spec.at === "function" ? spec.at(t) : spec.at;
    a.mover.position.set(p.x, p.y ?? 0, p.z); a.mover.rotation.set(0, p.yaw, 0);
    animate(a.rig, spec.perf, t * (spec.rate ?? 1));
    if (spec.fade) { const k = spec.fade(t); a.mats.forEach((m) => { m.opacity = m.userData.o * k; }); }
  });
  return null;
};
const Prop: React.FC<{ spec: VProp; t: number }> = ({ spec, t }) => {
  const { scene } = useThree(); const o = useMemo(() => spec.build(), [spec]);
  useLayoutEffect(() => { scene.add(o); return () => { scene.remove(o); }; }, [scene, o]);
  useLayoutEffect(() => { spec.update?.(o, t); });
  return null;
};
const View: React.FC<{ n: number; i: number; t: number; cover?: VDef["cam"]; def?: VDef }> = ({ n, i, t, cover, def }) => {
  const f = FILMS[n], s = def ?? f.defs[i], dur = f.cuts[i + 1] - f.cuts[i], k = `${n}-${i}-`;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070d" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 44, near: 0.03, far: 600, position: [0, 1.4, 3] }}>
        <LightRig preset={s.light} focus={s.focus ?? [0, 1, 0]} shadowSize={s.shadow ?? 4} />
        <Stage key={k + "set"} def={s} t={t} />
        {(s.actors ?? []).map((a) => <Actor key={k + a.id} spec={a} t={t} />)}
        {(s.props ?? []).map((p) => <Prop key={k + p.id} spec={p} t={t} />)}
        <CameraDirector t={t} shots={[{ start: 0, end: dur, cam: cover ?? s.cam }]} ctx={{}} />
      </ThreeCanvas>
      <Vignette k={0.35} />
      {!cover && <AbsoluteFill>{s.ov?.(t, dur)}</AbsoluteFill>}
    </AbsoluteFill>
  );
};

export const VShort: React.FC<{ n: number }> = ({ n }) => {
  loadBrandFonts(); const gt = useCurrentFrame() / FPS, f = FILMS[n - 1];
  let i = 0; while (i + 1 < f.defs.length && gt >= f.cuts[i + 1]) i++;
  return (
    <AbsoluteFill>
      <View n={n - 1} i={i} t={gt - f.cuts[i]} />
      <Subtitles words={f.words} keywords={KEYS[n - 1]} style={{ fontSize: 80, bottom: 430, maxWidth: 860 }} />
    </AbsoluteFill>
  );
};
export const VShortSheet: React.FC<{ n: number }> = ({ n }) => {
  loadBrandFonts(); const fr = useCurrentFrame(), i = fr >> 1, f = FILMS[n - 1], dur = f.cuts[i + 1] - f.cuts[i];
  return <AbsoluteFill><View n={n - 1} i={i} t={dur * (fr % 2 ? 0.85 : 0.2)} /></AbsoluteFill>;
};
/** covers (frame n-1 = Short n): one shot without its overlay, its own camera, big two-line text in the channel's cover style */
type Cover = { i: number; def?: VDef; t: number; pos: [number, number, number]; look: [number, number, number]; fov: number; top: string; bottom: string; size?: number; size2?: number; y?: number; circle?: [number, number, number]; bright?: number };
const COVERS: Cover[] = [
  { i: 0, t: 0.98, pos: [1.95, 1.6, 2.7], look: [1.95, 1.48, 0], fov: 52, top: "SLAPPED", bottom: "BY MYSELF", size2: 152 },
  { i: 0, t: 0.55, pos: [0.3, 1.7, 2.1], look: [0.3, 1.6, -0.3], fov: 46, top: "IT WON'T", bottom: "STOP", size2: 250 },
  { i: 0, t: 0.5, pos: [2.02, 1.6, 2.7], look: [2.02, 1.48, 0], fov: 52, top: "MOM, STOP!", bottom: "$400,000", size: 135, size2: 175 },
  { i: 0, t: 0.7, pos: [1.6, 1.65, 2.6], look: [1.62, 1.55, -0.1], fov: 54, top: "DON'T LET", bottom: "MOM TALK", size2: 155 },
  { i: 1, t: 4.7, pos: [0.7, 1.35, 2.15], look: [0.7, 1.18, -0.6], fov: 50, top: "ONE GIFT", bottom: "ALL YEAR", size2: 165 },
  { i: 1, t: 0.4, pos: [0.12, 1.15, 1.75], look: [0.1, 1.06, -0.1], fov: 50, top: "ONE", bottom: "SECOND?", size: 190, size2: 180, y: 60 },
  { i: 0, t: 1.75, pos: [0.95, 1.3, 4.35], look: [0.82, 1.2, 1.0], fov: 50, top: "THEY LEFT", bottom: "WITHOUT ME", size2: 130 },
  { i: 0, t: 0.7, pos: [-0.52, 1.1, 2.4], look: [-0.6, 0.52, -0.7], fov: 54, top: "WHY ISN'T IT", bottom: "PLUGGED IN?", size: 118, size2: 124, y: 70, circle: [384, 1590, 180] },
  { i: 0, t: 0.75, def: COVER9, pos: [2.3, 1.3, 2.7], look: [0.14, 1.25, 0], fov: 57, top: "HIS BEST", bottom: "FRIEND", size2: 190 },
  { i: 0, t: 1.9, pos: [0.98, 1.5, 1.35], look: [0.98, 1.44, -0.5], fov: 48, top: "DUCK.", bottom: "NOW.", size: 210, size2: 230, y: 80 },
  { i: 0, t: 1.75, pos: [0.35, 1.25, 3.6], look: [0, 1.42, 1.0], fov: 46, top: "I SAID", bottom: "\"RUN MORE\"", size2: 145, y: 80, bright: 1.45 },
  { i: 0, t: 1, def: COVER12, pos: [0, 1.75, 2.35], look: [0, 1.9, -0.4], fov: 52, top: "WHO STOPPED", bottom: "THE CLOCK?", size: 125, size2: 145, y: 80 },
  { i: 0, t: 1.95, pos: [1.92, 1.5, 2.55], look: [1.95, 1.3, 0.1], fov: 52, top: "SHE SAID", bottom: "\"I'M FINE\"", size2: 170, y: 70 },
  { i: 1, t: 1.25, pos: [0.62, 1.45, 2.0], look: [0.62, 1.38, -0.4], fov: 46, top: "IT GREW", bottom: "BACK BIGGER", size2: 135, y: 70 },
  { i: 0, t: 0.3, pos: [0.28, 2.09, 2.5], look: [0.22, 1.8, -0.4], fov: 48, top: "MY OWN", bottom: "FUTURE SELF", size2: 122, y: 70 },
  { i: 0, t: 1.2, pos: [0, 1.2, 4.3], look: [0, 0.95, 1.2], fov: 50, top: "SHE STOLE", bottom: "MY SHOES", size2: 170, y: 70 },
];
const bold = (size: number, color: string): React.CSSProperties => ({ font: `400 ${size}px 'Archivo Black'`, color, lineHeight: 0.98, whiteSpace: "nowrap", letterSpacing: 1,
  WebkitTextStroke: `${Math.round(size * 0.13)}px #111014`, paintOrder: "stroke fill", textShadow: `0 ${Math.round(size * 0.07)}px 0 #111014` });
export const VShortCovers: React.FC = () => {
  loadBrandFonts(); const n = useCurrentFrame(), c = COVERS[n];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `brightness(${c.bright ?? 1.12}) saturate(1.08)` }}><View n={n} i={c.i} t={c.t} def={c.def} cover={Cam.static(c.pos, c.look, c.fov)} /></AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 32%)" }} />
      {c.circle && <div style={{ position: "absolute", left: c.circle[0] - c.circle[2], top: c.circle[1] - c.circle[2], width: c.circle[2] * 2, height: c.circle[2] * 2, borderRadius: "50%", border: "16px solid #E3241B", boxShadow: "0 0 0 5px rgba(0,0,0,.35), inset 0 0 0 5px rgba(0,0,0,.25)" }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 120, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={bold(c.size ?? 155, "#FFFFFF")}>{c.top}</div><div style={bold(c.size2 ?? 170, "#FFCC1F")}>{c.bottom}</div>
      </div>
    </AbsoluteFill>
  );
};
