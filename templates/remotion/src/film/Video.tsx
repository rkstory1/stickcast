import React from 'react';
import { Film } from '../engine/film';
import { ShotSpec } from '../engine/stage';
const SHOTS: ShotSpec[] = [{ at: 0, set: 'void' }];
export const Video: React.FC = () => <Film shots={SHOTS} />;
