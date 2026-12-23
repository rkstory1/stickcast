import React from 'react';
import { ShotView } from './stage';
import { CAST } from './cast';
import { POSES, EXPS } from './acting';
// PoseTest: every pose in a row. FaceTest: every face. Use: node stills.mjs PoseTest 1 out/pose 0.5
const row = (names: string[], kind: 'pose' | 'exp') => names.map((n, i) => ({ id: 'c' + i, look: CAST.you, x: 140 + (i % 9) * 205, y: 360 + Math.floor(i / 9) * 420, s: 0.62, pose: kind === 'pose' ? n : 'idle', exp: kind === 'exp' ? n : 'neutral' }));
export const PoseTest: React.FC = () => <ShotView gt={1} lt={1} len={3} spec={{ at: 0, set: 'void', chars: row(Object.keys(POSES), 'pose') }} />;
export const FaceTest: React.FC = () => <ShotView gt={1} lt={1} len={3} spec={{ at: 0, set: 'void', chars: row(Object.keys(EXPS), 'exp') }} />;
