import React from 'react';
import { ShotView } from '../engine/stage';
import { CAST } from '../engine/cast';
export const CastTest: React.FC = () => <ShotView gt={1} lt={1} len={3} spec={{ at: 0, set: 'void', chars: [
  { id: 'you', look: CAST.you, x: 360, y: 900, pose: 'idle', exp: 'happy' }, { id: 'mia', look: CAST.mia, x: 760, y: 900, pose: 'wave', exp: 'joy' },
  { id: 'boss', look: CAST.boss, x: 1160, y: 900, pose: 'crossed', exp: 'angry' }, { id: 'you2', look: CAST.you, x: 1560, y: 900, pose: 'shock', exp: 'shock' }] }} />;
