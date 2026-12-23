import React from 'react';
import { Composition } from 'remotion';
import { END } from './engine/core';
import { CastTest } from './film/CastTest';
import { SCRATCH, Scratch } from './film/Scratch';
import { Video } from './film/Video';
import { FaceTest, PoseTest } from './engine/PoseTest';
const len = Math.ceil(END * 30);
export const Root = () => <>
  <Composition id="Video" component={Video} durationInFrames={len} fps={30} width={1920} height={1080} />
  <Composition id="CastTest" component={CastTest} durationInFrames={90} fps={30} width={1920} height={1080} />
  <Composition id="PoseTest" component={PoseTest} durationInFrames={90} fps={30} width={1920} height={1080} />
  <Composition id="FaceTest" component={FaceTest} durationInFrames={90} fps={30} width={1920} height={1080} />
  {SCRATCH.map((_, i) => <Composition key={i} id={'Scratch' + i} component={Scratch} defaultProps={{ i }} durationInFrames={90} fps={30} width={1920} height={1080} />)}
</>;
