import React from "react";
import { Composition } from "remotion";
import { TestSceneLoader, TEST_SCENE } from "./scenes/TestScene";
import { ShortCover, LongCover } from "./episodes/v04/covers";
import { MaxLookdev } from "./scenes/MaxLookdev";
import { V04Loader, V04Sheet, V04Thumb, V04, V04_SHOT_COUNT } from "./episodes/v04/Episode";
import { V05Loader, V05Sheet, V05Thumb, V05, V05_SHOT_COUNT } from "./episodes/v05/Episode";
import { NoraSheet } from "./episodes/v06/Sheet";
import { V06Loader, V06Sheet, V06Thumb, V06, V06_SHOT_COUNT } from "./episodes/v06/Episode";
import { V09Sheet, V09_SHEET_FRAMES } from "./episodes/v09/Sheet";
import { V09Loader, V09ShotSheet, V09Thumb, V09Thumb2, V09, V09_SHOT_COUNT } from "./episodes/v09/Episode";
import { V07Loader, V07ShotSheet, V07Thumb, V07, V07_SHOT_COUNT } from "./episodes/v07/Episode";
import { VShortKeys, OPENINGS } from "./episodes/vshorts/Vertical";
import { BlenderTest, BLENDER_TEST_FRAMES } from "./episodes/vshorts/BlenderTest";
import { VShort, VShortSheet, VShortCovers, VS_FRAMES, VS_SHOTS } from "./episodes/vshorts/Short";
import { V08Loader, V08ShotSheet, V08Thumb, V08, V08_SHOT_COUNT } from "./episodes/v08/Episode";

/** All channel compositions are 1920×1080 @ 30 fps unless an episode says otherwise. */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TestScene" component={TestSceneLoader} durationInFrames={TEST_SCENE.fps * TEST_SCENE.seconds}
      fps={TEST_SCENE.fps} width={TEST_SCENE.width} height={TEST_SCENE.height} />
    <Composition id="V04" component={V04Loader} durationInFrames={Math.round(V04.fps * V04.seconds)} fps={V04.fps} width={V04.width} height={V04.height} />
    <Composition id="V04Clean" component={V04Loader} defaultProps={{ clean: true }} durationInFrames={Math.round(V04.fps * V04.seconds)} fps={V04.fps} width={V04.width} height={V04.height} />
    <Composition id="V04Sheet" component={V04Sheet} durationInFrames={V04_SHOT_COUNT} fps={30} width={1920} height={1080} />
    <Composition id="V04Thumb" component={V04Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V05Thumb" component={V05Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V06NoraSheet" component={NoraSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V06" component={V06Loader} durationInFrames={Math.round(V06.fps * V06.seconds)} fps={V06.fps} width={V06.width} height={V06.height} />
    <Composition id="V06Clean" component={V06Loader} defaultProps={{ clean: true }} durationInFrames={Math.round(V06.fps * V06.seconds)} fps={V06.fps} width={V06.width} height={V06.height} />
    <Composition id="V06Thumb" component={V06Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V06Sheet" component={V06Sheet} durationInFrames={V06_SHOT_COUNT} fps={30} width={1920} height={1080} />
    <Composition id="V09" component={V09Loader} durationInFrames={Math.round(V09.fps * V09.seconds)} fps={V09.fps} width={V09.width} height={V09.height} />
    <Composition id="V09Clean" component={V09Loader} defaultProps={{ clean: true }} durationInFrames={Math.round(V09.fps * V09.seconds)} fps={V09.fps} width={V09.width} height={V09.height} />
    <Composition id="V09Thumb" component={V09Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V09Thumb2" component={V09Thumb2} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ cam: [[-0.45, 1.5, 0.7], [0.25, 1.32, -0.5], 30] }} />
    <Composition id="V09ShotSheet" component={V09ShotSheet} durationInFrames={V09_SHOT_COUNT} fps={30} width={1920} height={1080} />
    <Composition id="V08" component={V08Loader} durationInFrames={Math.round(V08.fps * V08.seconds)} fps={V08.fps} width={V08.width} height={V08.height} />
    <Composition id="V08Clean" component={V08Loader} defaultProps={{ clean: true }} durationInFrames={Math.round(V08.fps * V08.seconds)} fps={V08.fps} width={V08.width} height={V08.height} />
    <Composition id="V08Thumb" component={V08Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V08ShotSheet" component={V08ShotSheet} durationInFrames={V08_SHOT_COUNT} fps={30} width={1920} height={1080} />
    <Composition id="V07" component={V07Loader} durationInFrames={Math.round(V07.fps * V07.seconds)} fps={V07.fps} width={V07.width} height={V07.height} />
    <Composition id="V07Clean" component={V07Loader} defaultProps={{ clean: true }} durationInFrames={Math.round(V07.fps * V07.seconds)} fps={V07.fps} width={V07.width} height={V07.height} />
    <Composition id="V07Thumb" component={V07Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V07ShotSheet" component={V07ShotSheet} durationInFrames={V07_SHOT_COUNT} fps={30} width={1920} height={1080} />
    <Composition id="V09Sheet" component={V09Sheet} durationInFrames={V09_SHEET_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="ShortCover" component={ShortCover as any} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ top: "TOP", bottom: "BOTTOM" }} />
    <Composition id="LongCover" component={LongCover as any} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ top: "TOP", bottom: "BOTTOM" }} />
    <Composition id="V05" component={V05Loader} durationInFrames={Math.round(V05.fps * V05.seconds)} fps={V05.fps} width={V05.width} height={V05.height} />
    <Composition id="V05Clean" component={V05Loader} defaultProps={{ clean: true }} durationInFrames={Math.round(V05.fps * V05.seconds)} fps={V05.fps} width={V05.width} height={V05.height} />
    <Composition id="V05Sheet" component={V05Sheet} durationInFrames={V05_SHOT_COUNT} fps={30} width={1920} height={1080} />
    <Composition id="BlenderTest" component={BlenderTest} durationInFrames={BLENDER_TEST_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VShortKeys" component={VShortKeys} durationInFrames={OPENINGS.length} fps={30} width={1080} height={1920} />
    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((n) => <Composition key={"VS" + n} id={`VS${n}`} component={VShort} defaultProps={{ n }} durationInFrames={VS_FRAMES[n - 1]} fps={30} width={1080} height={1920} />)}
    <Composition id="VSCovers" component={VShortCovers} durationInFrames={16} fps={30} width={1080} height={1920} />
    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((n) => <Composition key={"VSheet" + n} id={`VSheet${n}`} component={VShortSheet} defaultProps={{ n }} durationInFrames={VS_SHOTS[n - 1] * 2} fps={30} width={1080} height={1920} />)}
    <Composition id="MaxLookdev" component={MaxLookdev} durationInFrames={4} fps={30} width={1920} height={1080} />
  </>
);
