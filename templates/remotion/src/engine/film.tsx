// The film: a list of shots, each lasting until the next one starts. A shot is a ShotSpec (engine/stage.tsx).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { END } from './core';
import { ShotSpec, ShotView } from './stage';

const Inner: React.FC<{ spec: ShotSpec; start: number; len: number }> = ({ spec, start, len }) => {
  const f = useCurrentFrame(); return <ShotView spec={spec} gt={start + f / 30} lt={f / 30} len={len} />;
};
export const Film: React.FC<{ shots: ShotSpec[]; extra?: React.ReactNode }> = ({ shots, extra }) => {
  const list = [...shots].sort((a, b) => a.at - b.at);
  return <AbsoluteFill style={{ background: '#000' }}>
    {list.map((s, i) => {
      const a = i ? Math.round(s.at * 30) : 0, b = i + 1 < list.length ? Math.round(list[i + 1].at * 30) : Math.ceil(END * 30) + 1;
      return <Sequence key={i} from={a} durationInFrames={Math.max(1, b - a)}><Inner spec={s} start={a / 30} len={(b - a) / 30} /></Sequence>;
    })}
    {extra}
  </AbsoluteFill>;
};
