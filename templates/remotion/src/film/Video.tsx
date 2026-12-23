// "What if you never needed sleep?" : the demo film. One entry per shot, a shot lasts until the next one starts.
// `at` is a spoken word: cue(part, 'word', which) or ps(part) (start of a part). Times inside a shot (pose keys, card t0) count from the shot start.
import React from 'react';
import { Film } from '../engine/film';
import { ShotSpec } from '../engine/stage';
import { CAST } from '../engine/cast';
import { Char } from '../engine/rig';
import { Chair } from '../engine/sets';
import { cue, ps, useShot } from '../engine/core';
import { Burst, Chart, Counter, FlipClock, Gauge, HandUp, News, Notes, Phone, Split, Stamp, Timeline, TopDown } from '../engine/cards';
import { Hit, Tag } from '../engine/text';

type Who = 'you' | 'mia' | 'boss';
// a character: who, x, pose, face, and extras (y, s, face direction, move, talk, held items)
const c = (id: Who, x: number, pose: any, exp: any, o: any = {}) => ({ id, look: CAST[id], x, y: 892, pose, exp, ...(id !== 'you' ? { talk: true } : {}), ...o });
const L = -1 as const;
// a character drawn inside a split screen
const SC: React.FC<{ spec: any }> = ({ spec }) => { const { gt, lt } = useShot(); return <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><Char {...spec} gt={gt} lt={lt} /></svg>; };

export const SHOTS: ShotSpec[] = [
  // ===== 1 the hook =====
  { at: 0, set: 'void', setProps: { hue: 'blue' }, cam: [{ z: 1.0 }, { z: 1.08 }], over: <Hit text={'WHAT IF YOU\nNEVER NEEDED\n*SLEEP?*'} size={200} t0={0.15} rot={-2} /> },
  { at: cue(1, 'not'), set: 'void', setProps: { hue: 'violet' }, in: 'zoom', over: <Hit text={'NOT A LITTLE\n*LESS.*'} size={190} t0={0.05} rot={2} /> },
  { at: cue(1, 'none'), set: 'void', setProps: { hue: 'red' }, in: 'drop', shake: 0.6, over: <><Burst t0={0} out={0.35} /><Hit text={'NONE.\n*AT ALL.*'} size={240} t0={0.2} rot={-3} /></> },

  // ===== 2 the first night =====
  { at: ps(2), set: 'bedroom', setProps: { time: '11:58', lamp: true, cover: true }, cam: [{ z: 1.0, x: 960 }, { z: 1.3, x: 1100, y: 660 }], in: 'fade',
    chars: [c('you', 1340, 'lie', 'half', { y: 932, s: 1 })] },
  { at: cue(2, 'switch'), set: 'bedroom', setProps: { time: '11:58', lamp: false, cover: true }, cam: [{ z: 1.5, x: 840, y: 700 }, { z: 1.8, x: 850, y: 690 }],
    chars: [c('you', 1340, 'lie', 'half', { y: 932 })], grade: { bright: 0.8 } },
  { at: cue(2, 'wait'), set: 'bedroom', setProps: { time: '12:00', lamp: false, cover: true }, cam: [{ z: 2.4, x: 1110, y: 650 }, { z: 3.0, x: 1090, y: 650 }],
    chars: [c('you', 1340, 'lie', [{ t: 0, p: 'stare' }, { t: 1.0, p: { is: 'stare', open: 1.45, pw: 0.5 } }], { y: 932 })] },
  { at: cue(2, 'it', 1), set: 'bedroom', setProps: { time: '12:00', lamp: false, cover: true }, cam: [{ z: 1.2, x: 1050, y: 670 }, { z: 1.45, x: 1070, y: 670 }],
    chars: [c('you', 1340, 'lie', [{ t: 0, p: 'blank' }, { t: 1.4, p: 'worry' }], { y: 932 })], over: <Hit text="NOTHING." y={230} size={130} t0={0.4} rot={-2} /> },

  // ===== 3 wide awake =====
  { at: ps(3), set: 'void', setProps: { hue: 'blue' }, in: 'whip', over: <FlipClock from="00:00" to="02:00" t0={0.15} dur={2.2} steps={10} label="STILL AWAKE" /> },
  { at: cue(3, 'your', 0), set: 'bedroom', setProps: { time: '2:00', lamp: false, cover: true }, cam: [{ z: 3.2, x: 1090, y: 630 }, { z: 3.8, x: 1100, y: 630 }], in: 'zoom',
    chars: [c('you', 1340, 'lie', [{ t: 0, p: 'stare' }, { t: 0.9, p: { is: 'stare', lx: 0.6 } }, { t: 1.6, p: { is: 'stare', lx: -0.6 } }], { y: 932 })] },
  { at: cue(3, 'body'), set: 'bedroom', setProps: { time: '2:10', lamp: false, cover: false, dawn: 0 }, cam: [{ z: 1.1, x: 1100, y: 640 }, { z: 1.4, x: 1150, y: 640 }],
    chars: [c('you', 1360, [{ t: 0, p: 'sitUp' }, { t: 0.4, p: 'stretch', d: 0.4 }], 'joy', { y: 800 })] },
  { at: cue(3, 'best'), set: 'void', setProps: { hue: 'green' }, in: 'whip', over: <Hit text={'FEELS\n*AMAZING*'} size={220} t0={0.1} rot={-3} /> },
  { at: cue(3, 'at', 0), set: 'void', setProps: { hue: 'violet' }, over: <TopDown t0={0} time="03:00" items={['phone', 'mug', 'book']} /> , in: 'cut' },
  { at: cue(3, 'sit'), set: 'bedroom', setProps: { time: '3:00', lamp: false, cover: false }, cam: [{ z: 1.0, x: 1200 }, { z: 1.35, x: 1180, y: 650 }], shake: 0.5, in: 'zoom',
    chars: [c('you', 1360, [{ t: 0, p: 'lie' }, { t: 0.3, p: 'sitUp', d: 0.25 }], [{ t: 0, p: 'half' }, { t: 0.3, p: 'shock' }], { y: 790 })] },
  { at: cue(3, 'you', 1), set: 'void', setProps: { hue: 'red' }, in: 'drop', over: <Hit text={'NOT\n*TIRED.*'} size={250} t0={0.05} rot={-2} /> },
  { at: cue(3, 'even'), set: 'bedroom', setProps: { time: '3:00', lamp: false, cover: false }, cam: [{ z: 3.4, x: 1330, y: 590 }, { z: 3.0, x: 1320, y: 600 }],
    chars: [c('you', 1360, 'sitUp', [{ t: 0, p: 'awe' }, { t: 1.2, p: 'happy' }], { y: 790 })] },

  // ===== 4 out the door =====
  { at: ps(4), set: 'apartment', setProps: { mood: 'dark', clock: [3, 5] }, cam: [{ z: 1.3, x: 900, y: 640 }, { z: 1.5, x: 960, y: 650 }], in: 'whip',
    chars: [c('you', 960, 'think', 'think')] },
  { at: cue(4, 'you', 1), set: 'apartment', setProps: { mood: 'dark', clock: [3, 5] }, cam: [{ z: 2.0, x: 960, y: 700 }, { z: 2.2, x: 960, y: 700 }],
    chars: [c('you', 960, [{ t: 0, p: 'stand' }, { t: 0.5, p: 'hips', d: 0.3 }], 'determined')] },
  { at: cue(4, 'and'), set: 'hall', setProps: { open: 1, glow: 0.2 }, cam: [{ x: 700, z: 1.1 }, { x: 1100, z: 1.1 }], ease: 'lin',
    chars: [c('you', 420, 'walk', 'determined', { move: [{ t: 0, x: 420 }, { t: 1.6, x: 1380 }] })] },

  // ===== 5 the city at three =====
  { at: cue(5, 'three'), set: 'street', cam: [{ x: 700, z: 1.35, y: 660 }, { x: 1150, z: 1.35, y: 660 }], ease: 'lin', in: 'whip',
    chars: [c('you', 500, 'walk', 'half', { move: [{ t: 0, x: 500 }, { t: 2.0, x: 1000 }] })] },
  { at: cue(5, 'the', 1), set: 'street', cam: [{ x: 960, z: 1.0, y: 540 }, { x: 960, z: 1.1, y: 560 }],
    chars: [c('you', 300, 'walk', 'half', { s: 0.8, move: [{ t: 0, x: 300 }, { t: 3.2, x: 900 }] })] },
  { at: cue(5, 'rain'), set: 'street', setProps: { shop: false }, cam: [{ x: 960, z: 2.4, y: 900 }, { x: 900, z: 2.7, y: 920 }],
    chars: [c('you', 1000, 'walk', 'warm', { move: [{ t: 0, x: 900 }, { t: 3, x: 1100 }] })] },
  { at: cue(5, 'whole'), set: 'roof', setProps: { sun: 0 }, cam: [{ x: 960, z: 1.0, y: 620 }, { x: 960, z: 1.25, y: 600 }], in: 'fade' },
  { at: cue(5, 'only'), set: 'street', cam: [{ x: 700, z: 1.3, y: 640 }, { x: 1300, z: 1.5, y: 640 }], in: 'cut' },
  { at: cue(5, 'glowing'), set: 'street', cam: [{ x: 1450, z: 1.9, y: 640 }, { x: 1450, z: 2.4, y: 640 }], in: 'zoom' },
  { at: cue(5, 'and', 1), set: 'street', cam: [{ x: 960, z: 1.9, y: 740 }, { x: 960, z: 2.2, y: 740 }],
    chars: [c('you', 960, 'idle', 'warm')] },

  // ===== 6 week one =====
  { at: ps(6), set: 'apartment', setProps: { mood: 'warm', clock: [3, 40], dawn: 0.2 }, cam: [{ x: 700, z: 1.4, y: 700 }, { x: 760, z: 1.55, y: 700 }], in: 'whip',
    chars: [c('you', 380, 'sit', 'happy', { y: 892, holdF: 'paper' })], over: <Stamp text="DAY 3" x={1450} y={220} t0={0.3} size={120} color="#7cf2b0" /> },
  { at: cue(6, 'books'), set: 'apartment', setProps: { mood: 'warm', clock: [4, 10], dawn: 0.2 }, cam: [{ x: 1100, z: 1.5, y: 720 }, { x: 1000, z: 1.4, y: 700 }],
    back: <Chair x={1150} c="#6a3a8a" />, chars: [c('you', 1180, 'sitType', 'joy', { y: 892 })] },
  { at: cue(6, 'by', 1), set: 'void', setProps: { hue: 'green' }, in: 'whip',
    over: <><Stamp text="DAY 9" x={400} y={190} t0={0.15} size={130} color="#ffd23f" rot={-6} />
      <Notes x={1100} y={560} w={860} h={760} t0={0.3} title="MY LIST" lines={[
        { text: 'read 3 books', at: 0.7, strike: 2.1 }, { text: 'learn piano', at: 1.0, strike: 2.5 }, { text: 'run a marathon', at: 1.3, strike: 2.9 },
        { text: 'learn Spanish', at: 1.6, strike: 3.3 }, { text: 'paint the flat', at: 1.9, strike: 3.6 }, { text: 'call Mia', at: 2.3 }]} /></> },
  { at: cue(6, 'and'), set: 'apartment', setProps: { mood: 'warm', clock: [5, 20], dawn: 0.3 }, cam: [{ x: 900, z: 1.1, y: 640 }, { x: 960, z: 1.4, y: 660 }], shake: 0.35, in: 'zoom',
    chars: [c('you', 700, [{ t: 0, p: 'run' }, { t: 1.3, p: 'cheer', d: 0.3 }], 'joy', { move: [{ t: 0, x: 400 }, { t: 1.3, x: 1100 }] })] },

  // ===== 7 the night job =====
  { at: ps(7), set: 'office', setProps: { mode: 'night' }, cam: [{ x: 1000, z: 1.0, y: 560 }, { x: 1300, z: 1.35, y: 640 }], in: 'whip',
    chars: [c('you', 860, 'walk', 'determined', { move: [{ t: 0, x: 300 }, { t: 1.7, x: 860 }] })] },
  { at: cue(7, 'second'), set: 'office', setProps: { mode: 'night', boss: true }, cam: [{ x: 1380, z: 1.5, y: 700 }, { x: 1400, z: 1.7, y: 700 }], back: <Chair x={1450} c="#4a3f8a" flip />,
    chars: [c('you', 1380, 'sitType', 'determined', { y: 892, face: L })], over: <Tag text="NIGHT SHIFT" x={500} y={200} bg="#3a2a78" size={64} t0={1.1} /> },
  { at: cue(7, 'because'), set: 'void', setProps: { hue: 'violet' }, in: 'whip', over: <News head="Local worker never clocks out" sub="Colleagues say he is simply always there." t0={0.1} rot={-3} /> },
  { at: cue(7, 'and'), set: 'office', setProps: { mode: 'night', boss: true }, cam: [{ x: 1000, z: 1.1, y: 620 }, { x: 1250, z: 1.4, y: 660 }], back: <Chair x={1450} c="#4a3f8a" flip />,
    chars: [c('boss', 300, 'walk', 'angry', { talk: false, move: [{ t: 0, x: 200 }, { t: 2.2, x: 820 }] }), c('you', 1380, 'sitType', 'worry', { face: L })] },
  { at: cue(7, 'boss'), set: 'office', setProps: { mode: 'night', boss: true }, cam: [{ x: 880, z: 2.0, y: 700 }, { x: 900, z: 2.2, y: 700 }], back: <Chair x={1450} c="#4a3f8a" flip />,
    chars: [c('boss', 820, 'crossed', 'angry', { talk: false }), c('you', 1380, 'sitType', 'worry', { face: L })] },

  // ===== 8 the boss =====
  { at: ps(8), set: 'office', setProps: { mode: 'night', boss: true }, cam: [{ x: 820, z: 3.3, y: 570 }, { x: 830, z: 3.6, y: 570 }], in: 'zoom',
    chars: [c('boss', 820, 'crossed', [{ t: 0, p: 'angry' }, { t: 1.6, p: { is: 'angry', glare: 1 } }])] },
  { at: cue(8, 'how'), set: 'office', setProps: { mode: 'night', boss: true }, cam: [{ x: 1000, z: 1.5, y: 660 }, { x: 1040, z: 1.6, y: 660 }], back: <Chair x={1450} c="#4a3f8a" flip />,
    chars: [c('boss', 760, 'point', 'angry'), c('you', 1380, [{ t: 0, p: 'sitType' }, { t: 0.5, p: 'sitHands' }], 'shock', { face: L })] },
  { at: cue(8, 'once'), set: 'office', setProps: { mode: 'night', boss: true }, cam: [{ x: 1380, z: 3.0, y: 600 }, { x: 1390, z: 3.2, y: 600 }], back: <Chair x={1450} c="#4a3f8a" flip />, shake: 0.4,
    chars: [c('you', 1380, 'sitHands', [{ t: 0, p: 'shock' }, { t: 0.9, p: 'sly' }], { face: L })] },

  // ===== 9 the gauge =====
  { at: ps(9), set: 'void', setProps: { hue: 'blue' }, in: 'whip', shake: 0.25,
    over: <><Gauge t0={0.3} to={1.25} breakAt={1.0} sweep={8.2} s={1.75} y={640} label="OUTPUT" ticks={['0', '50', '100', '150', '200']} />
      <Hit text="OUTPUT *BROKEN*" y={140} size={110} t0={6.1} rot={-2} /></> },

  // ===== 10 the money =====
  { at: ps(10), set: 'void', setProps: { hue: 'warm' }, in: 'whip',
    over: <><Counter from={120} to={48500} prefix="$" label="IN THE BANK" t0={0.1} dur={3.2} size={250} /><Stamp text="DAY 30" x={400} y={190} t0={0.4} size={120} color="#7cf2b0" /></> },
  { at: cue(10, 'a', 1), set: 'apartment', setProps: { mood: 'warm', clock: [9, 0], dawn: 0.5, lux: true }, cam: [{ x: 700, z: 1.2, y: 640 }, { x: 1000, z: 1.25, y: 640 }], ease: 'lin', in: 'whip',
    chars: [c('you', 1000, 'cheer', 'joy', { y: 892 })] },
  { at: cue(10, 'a', 2), set: 'void', setProps: { hue: 'violet' }, in: 'cut', over: <TopDown t0={0} time="09:41" items={['laptop', 'mug', 'keys']} surface="#3a3a68" /> },
  { at: cue(10, 'a', 3), set: 'apartment', setProps: { mood: 'warm', clock: [9, 5], dawn: 0.8 }, cam: [{ x: 1250, z: 2.0, y: 420 }, { x: 1300, z: 2.4, y: 440 }], in: 'zoom',
    chars: [c('you', 1000, 'idle', 'awe', { y: 892 })] },
  { at: cue(10, 'everyone'), set: 'void', setProps: { hue: 'blue' }, in: 'whip',
    over: <><Chart title="HOURS AWAKE PER DAY" bars={[{ label: 'EVERYONE', value: 16, text: '16 h', color: '#4a7bff' }, { label: 'YOU', value: 24, text: '24 h', color: '#ffd23f' }]} t0={0.15} />
      <Hit text="*24* HOURS" y={110} size={100} t0={2.9} rot={-2} /></> },

  // ===== 11 the cost =====
  { at: ps(11), set: 'apartment', setProps: { mood: 'dark', clock: [3, 50] }, cam: [{ x: 700, z: 1.2, y: 660 }, { x: 640, z: 1.5, y: 700 }], in: 'fade',
    chars: [c('you', 360, 'sitSlump', 'tired', { y: 892 })] },
  { at: cue(11, 'extra'), set: 'void', setProps: { hue: 'violet' }, in: 'zoom', over: <FlipClock from="16:00" to="24:00" t0={0.1} dur={1.6} steps={8} label="THE EXTRA HOURS" /> },
  { at: cue(11, 'everyone'), set: 'bedroom', setProps: { time: '3:51', lamp: false, cover: true }, cam: [{ x: 1100, z: 1.2, y: 700 }, { x: 1100, z: 1.5, y: 700 }], in: 'whip',
    chars: [c('mia', 1340, 'sleep', [{ t: 0, p: { is: 'neutral', open: 0.05, smile: 0.4 } }], { y: 932, talk: false })] },
  { at: cue(11, 'asleep'), set: 'bedroom', setProps: { time: '3:51', lamp: false, cover: true }, cam: [{ x: 1120, z: 2.4, y: 660 }, { x: 1130, z: 2.7, y: 660 }],
    chars: [c('mia', 1340, 'sleep', [{ t: 0, p: { is: 'neutral', open: 0.05, smile: 0.4 } }], { y: 932, talk: false })], over: <Hit text="ZZZ" x={1400} y={200} size={150} t0={0.1} rot={6} stroke={10} /> },
  { at: 100.4, set: 'apartment', setProps: { mood: 'dark', clock: [3, 52] }, cam: [{ x: 960, z: 1.0, y: 540 }, { x: 900, z: 1.3, y: 660 }], in: 'fade',
    chars: [c('you', 1040, 'sitSlump', 'lonely', { y: 892 })], back: <Chair x={820} c="#2f2a63" /> },

  // ===== 12 Mia says goodnight =====
  { at: ps(12), set: 'bedroom', setProps: { time: '10:30', lamp: true, cover: false }, cam: [{ x: 940, z: 1.7, y: 700 }, { x: 960, z: 1.8, y: 700 }], in: 'cut',
    chars: [c('mia', 900, 'wave', 'joy', { talk: true }), c('you', 1260, 'idle', 'tired', { face: L, talk: false })], over: <Tag text="10:30 PM" x={960} y={110} bg="#3a2a78" t0={0.1} /> },
  { at: cue(12, 'try'), set: 'bedroom', setProps: { time: '10:30', lamp: true, cover: false }, cam: [{ x: 820, z: 3.0, y: 600 }, { x: 830, z: 3.3, y: 600 }],
    chars: [c('mia', 900, 'hips', [{ t: 0, p: 'warm' }, { t: 1.0, p: 'worry' }], { talk: true })] },

  // ===== 13 the message =====
  { at: ps(13), set: 'void', setProps: { hue: 'violet' }, in: 'whip', over: <HandUp t0={0.05} text="Mia: Dinner Friday?" time="3:04" /> },
  { at: cue(13, 'sent'), set: 'void', setProps: { hue: 'violet' }, in: 'cut',
    over: <Phone x={960} y={540} s={1.15} t0={0.1} time="10:02 PM" msgs={[{ who: 'them', text: 'Goodnight! Sleep well', at: 0.2 }, { who: 'them', text: 'Dinner Friday?', at: 1.2 }]} /> },
  { at: cue(13, 'you', 0), set: 'void', setProps: { hue: 'blue' }, in: 'cut', over: <TopDown t0={0} time="03:12" items={['phone', 'book']} hand /> },
  { at: cue(13, 'you', 1), set: 'void', setProps: { hue: 'violet' }, in: 'whip',
    over: <Phone x={960} y={540} s={1.15} t0={0} time="3:12 AM" msgs={[{ who: 'them', text: 'Dinner Friday?', at: 0 }, { who: 'me', text: 'YES! Friday!', at: 0.5 }, { who: 'me', text: 'I am awake. Always.', at: 1.3 }]} /> },
  { at: cue(13, 'and'), set: 'apartment', setProps: { mood: 'dark', clock: [3, 14] }, cam: [{ x: 960, z: 1.4, y: 660 }, { x: 1000, z: 2.0, y: 700 }], in: 'cut',
    chars: [c('you', 1040, 'sitHands', [{ t: 0, p: 'hopeful' }, { t: 1.0, p: 'lonely' }], { y: 892, holdF: 'phone' })], back: <Chair x={820} c="#2f2a63" /> },

  // ===== 14 the weeks get longer =====
  { at: ps(14), set: 'void', setProps: { hue: 'green' }, in: 'whip',
    over: <Timeline y={540} events={[{ label: 'DAY 1', at: 0.1 }, { label: 'DAY 30', sub: 'job #3', at: 0.5, color: '#ffd23f' }, { label: 'DAY 60', at: 0.9, color: '#ff9a4a' }, { label: 'DAY 90', at: 1.3, color: '#ff7a8a' }]} dur={1.6} /> },
  { at: cue(14, 'every'), set: 'apartment', setProps: { mood: 'dark', clock: [3, 20] }, cam: [{ x: 1280, z: 1.7, y: 420 }, { x: 1290, z: 1.9, y: 430 }], in: 'cut' },
  { at: cue(14, 'windows'), set: 'apartment', setProps: { mood: 'dark', clock: [3, 22] }, cam: [{ x: 1500, z: 2.4, y: 460 }, { x: 1420, z: 2.4, y: 470 }] },
  { at: cue(14, 'go'), set: 'street', setProps: { shop: false, rainy: true }, cam: [{ x: 1000, z: 1.3, y: 560 }, { x: 900, z: 1.5, y: 560 }], in: 'fade', grade: { bright: 0.8 } },
  { at: cue(14, 'and', 0), set: 'apartment', setProps: { mood: 'dark', clock: [3, 40] }, cam: [{ x: 300, z: 3.0, y: 260 }, { x: 300, z: 3.4, y: 260 }], in: 'zoom' },
  { at: cue(14, 'nobody', 0), set: 'apartment', setProps: { mood: 'dark', clock: [3, 41] }, cam: [{ x: 960, z: 1.8, y: 700 }, { x: 960, z: 1.1, y: 620 }], ease: 'inOut', back: <Chair x={1240} c="#2f2a63" />,
    chars: [c('you', 760, 'sitSlump', 'lonely', { y: 892 })] },
  { at: cue(14, 'you', 0), set: 'void', setProps: { hue: 'violet' }, in: 'whip',
    over: <Counter from={0} to={2920} suffix=" h" label="EXTRA HOURS EVERY YEAR" t0={0.1} dur={1.8} size={220} color="#c3a2ff" /> },
  { at: cue(14, 'nobody', 1), set: 'bedroom', setProps: { time: '4:00', lamp: false, cover: false }, cam: [{ x: 960, z: 3.0, y: 570 }, { x: 960, z: 3.5, y: 570 }], in: 'cut', shake: 0.15,
    chars: [c('you', 960, 'idle', [{ t: 0, p: 'lonely' }, { t: 1.4, p: 'cry' }], { y: 892 })] },

  // ===== 15 the roof =====
  { at: ps(15), set: 'roof', setProps: { sun: 0 }, cam: [{ x: 960, z: 1.0, y: 560 }, { x: 960, z: 1.15, y: 600 }], in: 'fade', over: <Stamp text="DAY 90" x={420} y={180} t0={0.5} size={120} color="#ffd23f" rot={-5} /> },
  { at: cue(15, 'you', 0), set: 'roof', setProps: { sun: 0.1 }, cam: [{ x: 1000, z: 1.7, y: 700 }, { x: 1040, z: 1.9, y: 710 }],
    back: <Chair x={900} c="#3a2f6e" />, chars: [c('you', 900, 'sitSlump', 'lonely', { y: 892 })] },
  { at: cue(15, 'and'), set: 'roof', setProps: { sun: 0.3 }, cam: [{ x: 1180, z: 1.0, y: 560 }, { x: 1300, z: 1.45, y: 600 }],
    back: <Chair x={420} c="#3a2f6e" />, chars: [c('you', 420, 'sitSlump', 'lonely', { y: 892, s: 0.9 })] },
  { at: cue(15, 'alone'), set: 'roof', setProps: { sun: 0.4 }, cam: [{ x: 960, z: 1.5, y: 700 }, { x: 960, z: 0.95, y: 560 }], ease: 'inOut', in: 'cut',
    back: <Chair x={420} c="#3a2f6e" />, chars: [c('you', 420, 'sitSlump', 'lonely', { y: 892, s: 0.9 })] },

  // ===== 16 the phone buzzes =====
  { at: ps(16), set: 'roof', setProps: { sun: 0.45 }, cam: [{ x: 700, z: 1.6, y: 720 }, { x: 700, z: 1.8, y: 720 }], in: 'cut',
    back: <Chair x={600} c="#3a2f6e" />, chars: [c('you', 600, [{ t: 0, p: 'sitSlump' }, { t: 0.5, p: 'sitHands', d: 0.2 }], [{ t: 0, p: 'lonely' }, { t: 0.5, p: 'worry' }], { y: 892, holdF: 'phone' })], shake: 0.3 },
  { at: cue(16, 'phone'), set: 'void', setProps: { hue: 'violet' }, in: 'cut', shake: 0.5, over: <HandUp t0={0} text="Mia is calling..." time="4:58" /> },
  { at: cue(16, 'it'), set: 'roof', setProps: { sun: 0.45 }, cam: [{ x: 640, z: 3.2, y: 640 }, { x: 640, z: 3.6, y: 640 }], in: 'zoom',
    back: <Chair x={600} c="#3a2f6e" />, chars: [c('you', 600, 'sitHands', [{ t: 0, p: 'shock' }, { t: 0.9, p: 'hopeful' }], { y: 892 })] },

  // ===== 17 Mia on the phone: a split screen =====
  { at: ps(17), set: 'void', setProps: { hue: 'violet' }, in: 'whip',
    over: <Split t0={0.05} labelL="YOU" labelR="MIA" colL="#f2b134" colR="#ff5d8f"
      left={<><div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(#2a1a58,#ff9a6a)' }} /><SC spec={c('you', 480, 'sitHands', [{ t: 0, p: 'hopeful' }, { t: 2.0, p: 'awe' }], { y: 960, s: 1.15, holdF: 'phone' })} /></>}
      right={<><div style={{ position: 'absolute', left: 960, top: 0, width: 960, height: 1080, background: 'linear-gradient(#1a2a56,#3a56a0)' }} /><SC spec={c('mia', 1440, 'stand', 'warm', { y: 960, s: 1.15, face: L, holdF: 'coffee2', holdB: 'coffee2' })} /></>} /> },
  { at: cue(17, 'open'), set: 'hall', setProps: { open: 0, glow: 0 }, cam: [{ x: 1100, z: 1.2, y: 640 }, { x: 1000, z: 1.4, y: 640 }], in: 'cut',
    chars: [c('mia', 1260, 'stand', 'warm', { face: L, holdF: 'coffee2', holdB: 'coffee2', talk: true })] },
  { at: cue(17, 'brought'), set: 'hall', setProps: { open: 0, glow: 0 }, cam: [{ x: 1260, z: 3.0, y: 640 }, { x: 1260, z: 3.3, y: 640 }],
    chars: [c('mia', 1260, 'stand', [{ t: 0, p: 'warm' }, { t: 0.8, p: 'joy' }], { face: L, holdF: 'coffee2', holdB: 'coffee2', talk: true })] },

  // ===== 18 the door =====
  { at: ps(18), set: 'hall', setProps: { open: 0, glow: 0 }, cam: [{ x: 500, z: 1.2, y: 640 }, { x: 760, z: 1.3, y: 640 }], in: 'cut',
    chars: [c('you', 420, 'walk', 'hopeful', { move: [{ t: 0, x: 300 }, { t: 1.0, x: 640 }] })] },
  { at: cue(18, 'door'), set: 'hall', setProps: { open: 0.7, glow: 0.6 }, cam: [{ x: 800, z: 1.7, y: 640 }, { x: 900, z: 1.9, y: 600 }], shake: 0.3,
    chars: [c('you', 640, [{ t: 0, p: 'reach' }, { t: 0.8, p: 'stand' }], 'awe')] },
  { at: cue(18, 'and', 0), set: 'hall', setProps: { open: 1, glow: 1 }, cam: [{ x: 960, z: 1.3, y: 620 }, { x: 960, z: 1.5, y: 620 }], in: 'zoom',
    chars: [c('you', 560, 'stand', 'awe'), c('mia', 1000, [{ t: 0, p: 'stand' }, { t: 0.8, p: 'wave' }], 'happy', { face: L, holdB: 'coffee2', holdF: undefined, talk: false })] },
  { at: cue(18, 'with'), set: 'void', setProps: { hue: 'warm' }, in: 'whip', over: <HandUp t0={0} item="cup" /> },
  { at: cue(18, 'a', 0), set: 'hall', setProps: { open: 1, glow: 1 }, cam: [{ x: 1000, z: 3.6, y: 590 }, { x: 1000, z: 3.2, y: 600 }], in: 'cut',
    chars: [c('mia', 1000, 'stand', [{ t: 0, p: { is: 'happy', open: 0.55, lidB: 0.5 } }], { face: L, talk: false })] },

  // ===== 19 Mia: show me =====
  { at: ps(19), set: 'hall', setProps: { open: 1, glow: 1 }, cam: [{ x: 880, z: 1.5, y: 640 }, { x: 900, z: 1.6, y: 640 }], in: 'cut',
    chars: [c('mia', 1050, [{ t: 0, p: 'wave' }, { t: 1.6, p: 'point', d: 0.3 }], 'joy', { face: L }), c('you', 640, 'stand', 'hopeful')] },
  { at: cue(19, 'city'), set: 'hall', setProps: { open: 1, glow: 1 }, cam: [{ x: 700, z: 3.2, y: 600 }, { x: 700, z: 3.5, y: 600 }],
    chars: [c('you', 640, 'stand', [{ t: 0, p: 'hopeful' }, { t: 1.2, p: 'joy' }])] },

  // ===== 20 the payoff =====
  { at: ps(20), set: 'roof', setProps: { sun: 0.65 }, cam: [{ x: 960, z: 1.0, y: 560 }, { x: 960, z: 1.2, y: 620 }], in: 'fade',
    chars: [c('you', 800, 'idle', 'happy', { talk: false }), c('mia', 1100, 'idle', 'happy', { face: L, holdF: 'coffee2', talk: false })] },
  { at: cue(20, 'you', 0), set: 'roof', setProps: { sun: 0.7 }, cam: [{ x: 800, z: 2.8, y: 620 }, { x: 830, z: 3.0, y: 620 }], in: 'cut',
    chars: [c('you', 800, 'idle', [{ t: 0, p: 'warm' }, { t: 1.4, p: 'joy' }], { talk: false }), c('mia', 1100, 'idle', 'happy', { face: L, talk: false })] },
  { at: cue(20, 'someone'), set: 'roof', setProps: { sun: 0.8 }, cam: [{ x: 1080, z: 2.9, y: 620 }, { x: 1070, z: 3.1, y: 620 }], in: 'cut',
    chars: [c('mia', 1060, 'idle', [{ t: 0, p: 'warm' }, { t: 1.4, p: 'happy' }], { face: L, talk: false })] },
  { at: cue(20, 'so'), set: 'void', setProps: { hue: 'blue' }, in: 'zoom', over: <Hit text={'WHAT IF YOU\nNEVER NEEDED\n*SLEEP?*'} size={190} t0={0.1} rot={2} /> },
  { at: cue(20, 'you', 3), set: 'roof', setProps: { sun: 0.85 }, cam: [{ x: 960, z: 1.2, y: 600 }, { x: 960, z: 1.0, y: 560 }], in: 'cut',
    chars: [c('you', 800, 'stretch', 'joy', { talk: false }), c('mia', 1100, 'cheer', 'joy', { face: L, talk: false })] },
  { at: cue(20, 'and', 1), set: 'roof', setProps: { sun: 0.9 }, cam: [{ x: 1020, z: 2.4, y: 640 }, { x: 1020, z: 2.6, y: 640 }], in: 'cut',
    chars: [c('mia', 1060, 'idle', 'warm', { face: L, talk: false })] },
  { at: cue(20, 'sets'), set: 'void', setProps: { hue: 'warm' }, in: 'whip', over: <HandUp t0={0} item="alarm" time="5:00" /> },
  { at: cue(20, 'you', 4), set: 'roof', setProps: { sun: 1 }, cam: [{ x: 960, z: 1.6, y: 680 }, { x: 960, z: 1.3, y: 640 }], in: 'cut',
    chars: [c('you', 880, 'handshake', 'happy', { talk: false }), c('mia', 1050, 'handshake', 'joy', { face: L, talk: false })] },

  // ===== 21 end =====
  { at: ps(21), set: 'roof', setProps: { sun: 1 }, cam: [{ x: 960, z: 1.3, y: 640 }, { x: 960, z: 0.95, y: 540 }], ease: 'inOut',
    chars: [c('you', 860, 'idle', 'happy', { talk: false, s: 0.9 }), c('mia', 1020, 'idle', 'happy', { face: L, talk: false, s: 0.9 })], over: <Hit text="SLEEP *WELL.*" y={240} size={150} t0={0.2} rot={-2} /> },
  { at: 181.2, set: 'void', setProps: { hue: 'violet', grid: false }, in: 'fade', grade: { bright: 0.6 } },
];

export const Video: React.FC = () => <Film shots={SHOTS} />;
