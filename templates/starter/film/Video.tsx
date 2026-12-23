import React from 'react';
import { Film } from '../engine/film';
import { ShotSpec } from '../engine/stage';
import { CAST } from '../engine/cast';
import { cue, ps } from '../engine/core';
// LIST: one entry per shot. A shot lasts until the next one starts. `at` is a spoken word: cue(part, 'word') or ps(part).
const SHOTS: ShotSpec[] = [
  { at: ps(1), set: 'void', chars: [{ id: 'you', look: CAST.you, x: 960, y: 900, pose: 'idle', exp: 'happy' }] },
];
export const Video: React.FC = () => <Film shots={SHOTS} />;
