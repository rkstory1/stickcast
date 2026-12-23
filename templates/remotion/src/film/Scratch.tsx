import React from 'react';
import { ShotView } from '../engine/stage';
import { CAST } from '../engine/cast';
import { Burst, Chart, Counter, FlipClock, Gauge, HandUp, News, Notes, Phone, Split, Stamp, Timeline, TopDown } from '../engine/cards';
import { Hit, Tag } from '../engine/text';
const you = CAST.you;
export const SCRATCH: any[] = [
  { at: 0, set: 'void', over: <><FlipClock from="00:00" to="72:00" t0={0.2} dur={1.5} label="HOURS AWAKE" /></> },
  { at: 0, set: 'void', hue: 'blue', over: <><Gauge t0={0.1} to={1.25} breakAt={1.0} label="OUTPUT" ticks={['0','50','100','150','200']} /><Hit text={'TEST *BROKE.*'} x={960} y={140} size={120} t0={1.6} /></>, lt: 3.2 },
  { at: 0, set: 'void', hue: 'violet', over: <><Phone x={620} msgs={[{ who: 'them', text: 'Dinner Friday?', at: 0.3 }, { who: 'them', text: 'Are you awake?', at: 0.9 }, { who: 'me', text: 'Always.', at: 1.5 }]} banner={{ text: 'Mia: you up?', at: 2, app: 'MESSAGES' }} /><Notes x={1420} t0={0.5} title="Day 9" lines={[{ text: 'read 3 books', at: 1, strike: 2.4 }, { text: 'learn piano', at: 1.5 }, { text: 'call Mia', at: 2 }]} /></>, lt: 3 },
  { at: 0, set: 'void', hue: 'green', over: <><Timeline y={540} events={[{ label: 'DAY 1', at: 0.4 }, { label: 'DAY 7', at: 1.0, color: '#7cf2b0' }, { label: 'DAY 30', sub: 'job #3', at: 1.6, color: '#ff7a8a' }, { label: 'DAY 90', at: 2.2 }]} dur={2.5} /><Hit text="WEEK *ONE*" y={180} size={110} t0={0.1} /></>, lt: 3 },
  { at: 0, set: 'void', hue: 'red', over: <><Chart title="HOURS AWAKE PER DAY" bars={[{ label: 'EVERYONE', value: 16, text: '16 h', color: '#4a7bff' }, { label: 'YOU', value: 24, text: '24 h', color: '#ffd23f' }]} t0={0.1} /></>, lt: 3 },
  { at: 0, set: 'void', over: <><Burst t0={0} /><Hit text="WHAT?!" t0={0.1} size={260} /></>, lt: 0.8 },
  { at: 0, set: 'void', over: <TopDown t0={0} />, lt: 1.2 },
  { at: 0, set: 'void', over: <HandUp t0={0} text="Mia: you up?" />, lt: 1.2 },
  { at: 0, set: 'void', hue: 'warm', over: <><Counter from={120} to={48500} prefix="$" label="IN THE BANK" t0={0.1} dur={2} /><Stamp text="DAY 30" x={400} y={200} t0={0.5} /></>, lt: 3 },
  { at: 0, set: 'void', hue: 'violet', over: <News head="Local worker never clocks out" sub="Colleagues say he is simply always there." t0={0} />, lt: 1.2 },
];
export const Scratch: React.FC<{ i?: number }> = ({ i = 0 }) => <ShotView gt={SCRATCH[i].lt ?? 1} lt={SCRATCH[i].lt ?? 1} len={4} spec={SCRATCH[i]} />;
