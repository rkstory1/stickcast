// Sets: each returns depth layers (far to near). d = 1 is the plane the people stand on, ground at y = 860.
// Props to a set go in the shot's setProps. Add your own set by adding a function to SETS in your film folder
// (see references/sets.md): { layers: [{ d, blur?, el }], bg, grade }.
import React from 'react';
import { E, clamp, lerp, mix, rnd, shade, useShot, ramp } from './core';
import { Bokeh, Dust, Glow, Rain, Rays, Steam } from './fx';
import { Floor, GY, Grad, Lamp, Moon, Reflect, Skyline, Sky, Stars, Tile, WindowFrame } from './scenery';
import type { Grade } from './stage';

export type SetOut = { layers: { d: number; blur?: number; el: React.ReactNode; o?: number }[]; bg?: string; grade?: Grade };
type SP = { lt: number; gt: number; [k: string]: any };

// ---- props ---------------------------------------------------------------------------------------------------
export const DigitalClock: React.FC<{ x: number; y: number; time: string; color?: string; s?: number }> = ({ x, y, time, color = '#ff4a4a', s = 1 }) =>
  <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-62} y={-34} width={124} height={62} rx={10} fill="#171428" stroke="#2c2750" strokeWidth={3} />
    <text x={0} y={14} textAnchor="middle" fontFamily="Oswald, 'Arial Narrow', sans-serif" fontWeight={700} fontSize={46} fill={color} letterSpacing={2}>{time}</text>
    <Glow x={0} y={-2} r={110} ry={70} color={color} o={0.4} /></g>;
export const WallClock: React.FC<{ x: number; y: number; r?: number; hour: number; min: number; frame?: string; face?: string }> = ({ x, y, r = 62, hour, min, frame = '#ecdcc0', face = '#18172e' }) => {
  const a = (hour % 12 + min / 60) * 30, b = min * 6;
  return <g transform={`translate(${x},${y})`}><circle r={r + 7} fill={frame} /><circle r={r} fill={face} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-r + 6} x2={0} y2={-r + (i % 3 ? 12 : 17)} stroke="#e9dfcb" strokeWidth={i % 3 ? 2 : 4} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke="#fff3dc" strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke="#fff3dc" strokeWidth={4} strokeLinecap="round" transform={`rotate(${b})`} /><circle r={5} fill="#ff6b6b" /></g>;
};
const Plank: React.FC<{ x: number; y: number; w: number; h: number; c: string }> = ({ x, y, w, h, c }) => <rect x={x} y={y} width={w} height={h} fill={c} />;
export const Bed: React.FC<{ x: number; blanket?: string; cover?: boolean }> = ({ x, blanket = '#2a86b5', cover }) => (
  <g transform={`translate(${x},0)`}>
    <rect x={0} y={640} width={34} height={220} rx={8} fill="#2b1d3a" /><rect x={744} y={720} width={30} height={140} rx={8} fill="#2b1d3a" />
    <rect x={10} y={770} width={754} height={60} rx={10} fill="#3a2750" />
    <rect x={14} y={754} width={746} height={32} rx={14} fill="#e9e1f4" />
    <rect x={30} y={724} width={150} height={44} rx={22} fill="#fff3e4" /><rect x={30} y={724} width={150} height={44} rx={22} fill="#f0b8d8" opacity={0.15} />
    {cover && <g><path d="M240,736 Q330,712 470,722 Q640,716 764,742 L764,800 L240,800 Z" fill={blanket} /><path d="M240,736 Q330,712 470,722 Q640,716 764,742" stroke={shade(blanket, 0.35)} strokeWidth={5} fill="none" /><path d="M300,760 Q420,748 560,762" stroke={shade(blanket, -0.3)} strokeWidth={4} fill="none" opacity={0.6} /></g>}
  </g>);
export const Nightstand: React.FC<{ x: number; time?: string; lamp?: boolean; lampColor?: string }> = ({ x, time = '', lamp, lampColor = '#ffb25a' }) => (
  <g transform={`translate(${x},0)`}><rect x={0} y={740} width={130} height={120} rx={8} fill="#2e2146" /><rect x={10} y={758} width={110} height={36} rx={5} fill="#3b2b58" /><circle cx={65} cy={776} r={5} fill="#c8b6f0" />
    <rect x={0} y={730} width={130} height={14} rx={5} fill="#44326a" />
    {time && <DigitalClock x={34} y={704} time={time} s={0.55} />}
    <path d="M86,730 L96,676 L124,676 L134,730 Z" fill={lamp ? '#ffd9a0' : '#9a86b8'} />{lamp && <Glow x={110} y={690} r={260} ry={210} color={lampColor} o={0.8} />}</g>);
export const Sofa: React.FC<{ x: number; c?: string }> = ({ x, c = '#6e3d9b' }) => (
  <g transform={`translate(${x},0)`}><rect x={0} y={640} width={460} height={170} rx={40} fill={shade(c, -0.15)} /><rect x={-26} y={720} width={90} height={120} rx={30} fill={c} /><rect x={396} y={720} width={90} height={120} rx={30} fill={c} />
    <rect x={40} y={742} width={380} height={96} rx={26} fill={c} /><rect x={50} y={742} width={360} height={14} rx={7} fill={shade(c, 0.25)} opacity={0.6} /></g>);
export const Desk: React.FC<{ x: number; w?: number; top?: string; leg?: string }> = ({ x, w = 520, top = '#6a4a38', leg = '#2f2230' }) => (
  <g transform={`translate(${x},0)`}><rect x={0} y={704} width={w} height={20} rx={6} fill={top} /><rect x={8} y={724} width={14} height={136} fill={leg} /><rect x={w - 22} y={724} width={14} height={136} fill={leg} /></g>);
export const Laptop: React.FC<{ x: number; y: number; s?: number; screen?: string; glow?: string }> = ({ x, y, s = 1, screen = '#7cc8ff', glow = '#7cc8ff' }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><Glow x={30} y={-40} r={230} ry={170} color={glow} o={0.55} /><path d="M-70,0 L-54,-110 L82,-110 L98,0 Z" fill="#1a1a2e" stroke="#c9c3dc" strokeWidth={4} /><path d="M-62,-6 L-49,-102 L76,-102 L90,-6 Z" fill={screen} opacity={0.95} />
    <path d="M-92,6 L120,6 L110,18 L-82,18 Z" fill="#b8b2cc" /><g stroke="#2a3a55" strokeWidth={5} opacity={0.5}><path d="M-40,-80 h70 M-38,-62 h96 M-36,-44 h60 M-34,-28 h84" /></g></g>);
export const Chair: React.FC<{ x: number; c?: string; flip?: boolean }> = ({ x, c = '#3a3a6a', flip }) => (
  <g transform={`translate(${x},0) ${flip ? 'scale(-1,1)' : ''}`}><rect x={-38} y={778} width={86} height={16} rx={6} fill={c} /><rect x={-38} y={626} width={14} height={160} rx={6} fill={c} /><rect x={-4} y={794} width={10} height={66} fill="#201f3a" /><rect x={-34} y={856} width={70} height={8} rx={4} fill="#201f3a" /></g>);
export const Door: React.FC<{ x: number; open?: number; frame?: string; c?: string; glowC?: string; glow?: number }> = ({ x, open = 0, frame = '#2a1d33', c = '#5a3a63', glowC = '#ffcf7a', glow = 0 }) => {
  const w = 230, h = 520, y = GY - h, sw = Math.cos(open * Math.PI * 0.42);
  return <g transform={`translate(${x},0)`}>
    <rect x={-16} y={y - 14} width={w + 32} height={h + 14} fill={frame} />
    <rect x={0} y={y} width={w} height={h} fill={mix(glowC, '#fff', 0.2)} opacity={0.15 + glow * 0.85} />
    <Glow x={w / 2} y={GY - 200} r={420} ry={520} color={glowC} o={glow * 0.9} />
    <g transform={`translate(0,0)`}><path d={`M0,${y} L${w * sw},${y + (1 - sw) * 22} L${w * sw},${GY - (1 - sw) * 22} L0,${GY} Z`} fill={c} />
      <rect x={w * sw * 0.12} y={y + 40} width={w * sw * 0.76} height={170} fill="none" stroke={shade(c, 0.25)} strokeWidth={4} opacity={sw > 0.3 ? 1 : 0} /><circle cx={w * sw - 24 * sw} cy={GY - 240} r={9} fill="#e6c65e" /></g></g>;
};

// ---- sets ----------------------------------------------------------------------------------------------------------------
const stringLights = (n: number, y: number, c: string[]) => <g>
  <path d={`M-100,${y} Q480,${y + 140} 960,${y + 40} T2000,${y + 20}`} stroke="#1c1630" strokeWidth={4} fill="none" />
  {Array.from({ length: n }, (_, i) => { const x = -60 + i * (2000 / n), yy = y + Math.sin(i * 0.9) * 8 + 30 + 70 * Math.sin((x + 100) / 2100 * Math.PI); return <g key={i}><circle cx={x} cy={yy} r={7} fill={c[i % c.length]} /><Glow x={x} y={yy} r={46} color={c[i % c.length]} o={0.8} /></g>; })}</g>;

export const SETS: Record<string, (p: SP) => SetOut> = {
  // dark blue grid stage for cards and big text
  void: ({ lt, hue = 'blue', grid = true }) => {
    const pal: any = { blue: ['#0a0e2c', '#16206a', '#3b6bff'], red: ['#1d0610', '#5a0f26', '#ff4a5e'], warm: ['#1c0e20', '#5a2438', '#ff9a4a'], green: ['#06171a', '#0c4b4a', '#2fe0b0'], violet: ['#120a2e', '#43207a', '#c05cff'] }[hue as string];
    return { bg: pal[0], layers: [
      { d: 0.1, el: <Grad x={-600} y={-400} w={3200} h={1900} stops={[[0, pal[0]], [0.6, pal[1]], [1, pal[0]]]} /> },
      { d: 0.3, el: grid ? <g stroke={pal[2]} strokeOpacity={0.1} strokeWidth={2}>{Array.from({ length: 44 }, (_, i) => <line key={'a' + i} x1={-800 + i * 90} y1={-300} x2={-800 + i * 90} y2={1500} />)}{Array.from({ length: 24 }, (_, i) => <line key={'b' + i} x1={-800} y1={-300 + i * 90} x2={2800} y2={-300 + i * 90} />)}</g> : null },
      { d: 0.35, blur: 14, el: <Bokeh n={16} seed={4} colors={[pal[2], '#ffffff', pal[1]]} o={0.35} rmin={50} rmax={140} /> },
      { d: 0.6, blur: 3, el: <Dust n={34} seed={8} o={0.35} color={pal[2]} /> },
    ], grade: { tint: pal[2], tintO: 0.1, vig: 0.5 } };
  },

  bedroom: ({ lt, time = '', lamp = false, cover = false, dawn = 0, lights = true, blanket, string = true }) => {
    const sky = mix('#0a0a2e', '#f2a65a', dawn);
    return { bg: '#120d2a', layers: [
      { d: 0.2, el: <g><Grad x={-600} y={-300} w={3200} h={1200} stops={[[0, '#1a1550'], [0.55, '#2c1d5e'], [1, '#3b2468']]} />
        {Array.from({ length: 28 }, (_, i) => <rect key={i} x={-500 + i * 130} y={-300} width={46} height={1200} fill="#fff" opacity={0.018} />)}</g> },
      { d: 0.45, el: <g><WindowFrame x={180} y={130} w={400} h={440} frame="#24184a"><Grad x={170} y={120} w={420} h={450} stops={[[0, sky], [1, mix('#3a2a78', '#ffb86a', dawn)]]} /><Stars n={40} y0={130} y1={380} /><Moon x={440} y={250} r={44} />
          <Skyline seed={3} base={570} hMin={90} hMax={300} color="#0d0b24" win={['#ffcf7a', '#8fd8ff', '#ff8aa0']} lit={0.4} x0={160} x1={600} wMin={50} wMax={90} flicker /></WindowFrame>
        <path d="M180,570 L580,570 L760,860 L-60,860 Z" fill="#8fc2ff" opacity={0.07} style={{ mixBlendMode: 'screen' }} />
        <Rays x={380} y={340} angle={50} spread={36} len={900} color="#9bc8ff" o={0.1} n={4} /></g> },
      { d: 0.7, el: <g>{string && stringLights(26, 50, ['#ff8bb5', '#ffd36b', '#7fe0ff', '#c3a2ff'])}
        <g transform="translate(720,200)"><rect width={180} height={240} rx={8} fill="#141030" stroke="#46347e" strokeWidth={6} /><circle cx={90} cy={90} r={46} fill="#ff6b8b" opacity={0.9} /><path d="M20,230 Q90,120 160,230 Z" fill="#6a4bd8" /></g></g> },
      { d: 1, el: <g><Floor y={GY} top="#33204d" bottom="#150f2c" planks="#241a3f" />
        <ellipse cx={640} cy={940} rx={420} ry={56} fill="#c94b8a" opacity={0.5} /><ellipse cx={640} cy={936} rx={330} ry={38} fill="#e66aa7" opacity={0.5} />
        <path d="M170,880 L600,880 L760,1010 L40,1010 Z" fill="#9bc8ff" opacity={0.07} style={{ mixBlendMode: 'screen' }} />
        <Bed x={980} cover={false} blanket={blanket} /><Nightstand x={820} time={time} lamp={lamp} /></g> },
      ...(cover ? [{ d: 1.0001, el: <g transform="translate(980,0)"><path d="M240,736 Q330,712 470,722 Q640,716 764,742 L764,800 L240,800 Z" fill={blanket || '#2a86b5'} /><path d="M240,736 Q330,712 470,722 Q640,716 764,742" stroke={shade(blanket || '#2a86b5', 0.35)} strokeWidth={5} fill="none" /></g> }] : []),
      { d: 0.9, el: <g style={{ mixBlendMode: 'screen' as any }}><Dust n={30} seed={4} o={0.4} /></g> },
      { d: 1.6, blur: 14, el: <g><Glow x={1980} y={850} r={300} color="#ff8a5a" o={0.35} /><Bokeh n={7} seed={9} area={[-100, 700, 2000, 1100]} rmin={50} rmax={110} o={0.4} colors={['#ff7fb0', '#ffc86a']} /></g> },
    ], grade: { tint: '#5b2aa8', tintO: 0.18, vig: 0.6, sat: 1.1 } };
  },

  street: ({ lt, shop = true, rainy = true, wet = true, dawn = 0, hue = 'violet' }) => {
    const top = mix('#0b0a2e', '#2b4a8a', dawn), mid = mix('#3a1d6e', '#e88a7a', dawn);
    return { bg: '#0b0a24', layers: [
      { d: 0.12, el: <g><Sky top={top} mid={mid} bottom={mix('#e0568a', '#ffc778', dawn)} y={-500} h={1500} /><Stars n={50} y1={400} /><Glow x={1500} y={620} r={700} ry={260} color="#ff7ab8" o={0.35} /></g> },
      { d: 0.25, blur: 5, el: <Skyline seed={7} base={700} hMin={240} hMax={720} color="#251456" win={['#ffcf7a', '#ff8aa0', '#7fd7ff']} lit={0.32} x0={-400} x1={2300} wMin={110} wMax={260} edge="#7b4cc4" flicker /> },
      { d: 0.45, blur: 2.5, el: <Skyline seed={11} base={780} hMin={200} hMax={560} color="#190e3d" win={['#ffb866', '#ffe4a0', '#ff7a9a']} lit={0.34} x0={-300} x1={2300} wMin={120} wMax={230} edge="#5b36a0" /> },
      { d: 0.8, el: <g>
        {shop && <g transform="translate(1180,0)"><rect x={0} y={420} width={560} height={440} fill="#1e1646" /><rect x={20} y={500} width={420} height={250} fill="#ffe9ae" /><Glow x={230} y={620} r={520} ry={320} color="#ffd070" o={0.8} />
          <rect x={20} y={500} width={420} height={250} fill="none" stroke="#2c1f5c" strokeWidth={14} />{[0, 1, 2].map((i) => <rect key={i} x={50 + i * 130} y={560} width={96} height={150} fill="#ffb347" opacity={0.55} />)}
          <rect x={0} y={420} width={560} height={64} fill="#2c1f5c" /><text x={280} y={468} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={42} fill="#7cf2d0" letterSpacing={4}>OPEN 24H</text><Glow x={280} y={452} r={260} ry={60} color="#46f0c0" o={0.6} /></g>}
        <g transform="translate(40,0)"><rect x={0} y={480} width={480} height={380} fill="#2b1850" /><rect x={30} y={540} width={420} height={310} fill="#1a1038" /><rect x={30} y={540} width={420} height={310} fill="#000" opacity={0.2} />
          <rect x={20} y={480} width={440} height={50} fill="#3d2470" /><text x={240} y={516} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={32} fill="#c9b8f6" letterSpacing={6}>BAKERY</text></g></g> },
      { d: 0.95, el: <g><Lamp x={120} y={GY} h={560} color="#ffbf70" /><Lamp x={1780} y={GY} h={560} color="#ff9ad0" glow={0.9} /></g> },
      { d: 1, el: <g><Grad x={-600} y={GY - 20} w={3200} h={440} stops={[[0, '#3a2a6a'], [0.2, '#231a4a'], [1, '#0f0a26']]} />
        {wet && <g style={{ mixBlendMode: 'screen' as any }} opacity={0.7}><Glow x={290} y={940} r={120} ry={160} color="#ffb06a" o={0.55} /><Glow x={1560} y={950} r={110} ry={170} color="#ff8fd0" o={0.5} /><Glow x={1420} y={960} r={220} ry={90} color="#ffe090" o={0.45} /></g>}
        <rect x={-600} y={GY - 24} width={3200} height={30} fill="#46327f" /><rect x={-600} y={GY - 24} width={3200} height={5} fill="#7f62c8" opacity={0.7} />
        {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-300 + i * 180} y={GY + 130} width={90} height={9} rx={4} fill="#ffe7a8" opacity={0.28} />)}</g> },
      ...(rainy ? [{ d: 0.9, el: <Rain n={70} o={0.28} len={50} w={1.5} speed={1200} seed={2} /> }, { d: 1.35, blur: 2.5, el: <Rain n={36} o={0.35} len={140} w={4} speed={1900} seed={5} /> }] : []),
      { d: 1.5, blur: 12, el: <g><Bokeh n={9} seed={12} area={[-200, 100, 2100, 1000]} rmin={60} rmax={120} o={0.5} colors={['#ff7ab8', '#ffc86a', '#6fd3ff']} /><rect x={-60} y={-200} width={120} height={1400} fill="#0a0620" opacity={0.9} /></g> },
    ], grade: { tint: '#5b2aa8', tintO: 0.2, vig: 0.62, sat: 1.12 } };
  },

  office: ({ lt, mode = 'night', boss = false }) => {
    const night = mode === 'night';
    return { bg: night ? '#10153a' : '#cfe6f2', layers: [
      { d: 0.2, el: <Grad x={-600} y={-400} w={3200} h={1400} stops={night ? [[0, '#101a4e'], [1, '#1d2a6a']] : [[0, '#d9eef8'], [1, '#b9d8ea']]} /> },
      { d: 0.4, blur: night ? 3 : 2, el: <g><WindowFrame x={120} y={110} w={760} h={520} frame={night ? '#0b1033' : '#8aa6b8'} cross={false}>
          <Sky top={night ? '#0b0d34' : '#8fd0f5'} bottom={night ? '#4a2a86' : '#f4e6c8'} y={100} h={540} />{night && <Stars n={30} y0={110} y1={300} />}
          <Skyline seed={5} base={630} hMin={120} hMax={380} color={night ? '#14134a' : '#7aa3c0'} win={night ? ['#ffd074', '#7fd7ff'] : ['#ffffff']} lit={night ? 0.4 : 0.1} x0={100} x1={900} wMin={60} wMax={110} /></WindowFrame>
          <WindowFrame x={1040} y={110} w={760} h={520} frame={night ? '#0b1033' : '#8aa6b8'} cross={false}>
          <Sky top={night ? '#0b0d34' : '#8fd0f5'} bottom={night ? '#4a2a86' : '#f4e6c8'} y={100} h={540} /><Skyline seed={9} base={630} hMin={120} hMax={400} color={night ? '#14134a' : '#7aa3c0'} win={night ? ['#ffd074', '#7fd7ff'] : ['#ffffff']} lit={night ? 0.4 : 0.1} x0={1020} x1={1820} wMin={60} wMax={110} /></WindowFrame></g> },
      { d: 0.65, blur: 5, el: <g>{[0, 1, 2].map((r) => Array.from({ length: 5 }, (_, i) => <g key={r + '-' + i} transform={`translate(${100 + i * 400 + r * 60},${720 - r * 20})`}><rect x={0} y={0} width={280} height={14} fill={night ? '#2a2a60' : '#a8b8c8'} /><rect x={90} y={-100} width={100} height={72} rx={4} fill="#0f1230" /><rect x={96} y={-94} width={88} height={60} fill={night ? '#5fd2ff' : '#9ad9f0'} opacity={night ? 0.7 : 0.4} />{night && <Glow x={140} y={-64} r={130} color="#5fd2ff" o={0.35} />}</g>))}</g> },
      { d: 1, el: <g><Floor y={GY} top={night ? '#2a2a66' : '#8fa3b5'} bottom={night ? '#0f1030' : '#6d8296'} />
        <rect x={-100} y={GY - 4} width={2200} height={6} fill={night ? '#5c58b0' : '#c8d6e2'} opacity={0.6} />
        {boss && <g><Desk x={1240} w={560} top={night ? '#5a3f78' : '#b08a5c'} /><Laptop x={1420} y={704} s={0.9} /><rect x={1590} y={672} width={34} height={32} rx={5} fill="#f4efe6" /></g>}</g> },
      ...(night ? [{ d: 0.5, el: <g style={{ mixBlendMode: 'screen' as any }}>{[0, 1, 2].map((i) => <rect key={i} x={160 + i * 600} y={-60} width={380} height={26} rx={10} fill="#bfe9ff" opacity={0.55 - i * 0.05} />)}</g> }] : [{ d: 0.5, el: <g>{[0, 1, 2].map((i) => <rect key={i} x={160 + i * 600} y={-60} width={380} height={26} rx={10} fill="#fff" opacity={0.9} />)}<Rays x={960} y={0} angle={90} spread={80} len={900} color="#ffffff" o={0.12} /></g> }]),
      { d: 1.5, blur: 11, el: <g><rect x={1740} y={500} width={300} height={700} fill={night ? '#0a0b2a' : '#7e93a8'} opacity={0.8} /><Bokeh n={6} seed={21} area={[-100, 300, 2000, 1000]} rmin={50} rmax={100} o={0.35} colors={night ? ['#5fd2ff', '#ffd074'] : ['#ffffff', '#ffe9b0']} /></g> },
    ], grade: night ? { tint: '#2a6bff', tintO: 0.14, vig: 0.6, sat: 1.08 } : { tint: '#ffe0b0', tintO: 0.1, vig: 0.3, sat: 1.05 } };
  },

  apartment: ({ lt, mood = 'dark', clock = [3, 4], dawn = 0, lux = false, lampOn = true }) => {
    const dark = mood === 'dark';
    return { bg: '#0e0a24', layers: [
      { d: 0.2, el: <Grad x={-600} y={-300} w={3200} h={1300} stops={dark ? [[0, '#14103a'], [1, '#241b55']] : [[0, '#5a2d6e'], [1, '#d58a5a']]} /> },
      { d: 0.45, el: <WindowFrame x={780} y={70} w={1040} h={600} frame={dark ? '#0b0824' : '#3a1f40'}><Sky top={dark ? '#06051e' : mix('#5b3a9a', '#7fb0e8', dawn)} bottom={dark ? '#3a2478' : '#ffc27a'} y={60} h={620} />{dark && <Stars n={50} y0={70} y1={340} />}
        <Skyline seed={4} base={670} hMin={160} hMax={520} color={dark ? '#0c0a2c' : '#4a2a68'} win={dark ? ['#ffcf7a', '#7fd7ff'] : ['#ffe2a0']} lit={dark ? 0.16 : 0.5} x0={760} x1={1840} wMin={70} wMax={140} /></WindowFrame> },
      { d: 0.7, el: <g><WallClock x={300} y={250} hour={clock[0]} min={clock[1]} /><g transform="translate(90,330)"><rect width={140} height={220} rx={6} fill={dark ? '#1a1344' : '#e9c9a8'} /><rect x={12} y={20} width={116} height={130} fill={dark ? '#32258a' : '#f0a070'} /><circle cx={70} cy={80} r={34} fill={dark ? '#6a4bd8' : '#ffd68a'} /></g></g> },
      { d: 1, el: <g><Floor y={GY} top={dark ? '#2b2160' : '#8a5a5a'} bottom={dark ? '#120d30' : '#4a2a40'} planks={dark ? '#1c1648' : '#6a4048'} />
        <ellipse cx={1050} cy={960} rx={520} ry={60} fill={dark ? '#3a2a9a' : '#d6785a'} opacity={0.5} />
        <Sofa x={260} c={dark ? '#4a3a9a' : '#d0624a'} />
        <Desk x={1180} w={560} top={dark ? '#4a3680' : '#b88a60'} /><Laptop x={1420} y={704} s={0.9} screen={dark ? '#6fc0ff' : '#ffffff'} glow={dark ? '#6fc0ff' : '#ffd8a0'} />
        {lampOn && <g><Glow x={160} y={560} r={480} ry={420} color={dark ? '#ffb25a' : '#ffd8a0'} o={dark ? 0.45 : 0.4} /><rect x={150} y={560} width={12} height={300} fill="#1a1230" /><path d="M110,560 L204,560 L184,500 L130,500 Z" fill={dark ? '#ffd9a0' : '#fff0c8'} /></g>}</g> },
      { d: 0.9, el: <Dust n={28} seed={6} o={0.35} /> },
      { d: 1.6, blur: 14, el: <Bokeh n={6} seed={14} area={[-100, 600, 2000, 1100]} rmin={50} rmax={110} o={0.4} colors={dark ? ['#7fd7ff', '#c3a2ff'] : ['#ffd89a', '#ff9a7a']} /> },
    ], grade: dark ? { tint: '#3a2aa8', tintO: 0.2, vig: 0.62, sat: 1.1 } : { tint: '#ff9a5a', tintO: 0.16, vig: 0.4, sat: 1.12 } };
  },

  roof: ({ lt, sun = 0.5, mood = 'dawn' }) => {
    const k = clamp(sun), dawn = mood !== 'dusk';   // dawn: cool blue top, peach and gold horizon; dusk: the old purple and orange
    return { bg: '#2a1a58', layers: [
      { d: 0.08, el: <Sky top={dawn ? mix('#1e2f6a', '#6fb0ee', k) : mix('#1c1660', '#4a7ad0', k)} mid={dawn ? mix('#6a6aa8', '#f6c690', k) : mix('#7a2c8a', '#ffa66a', k)} bottom={dawn ? mix('#f08c7a', '#fff2c8', k) : mix('#ff6a7a', '#ffe0a0', k)} y={-500} h={1700} /> },
      { d: 0.12, el: <g><Glow x={1380} y={640} r={900} ry={620} color="#ffc070" o={0.55 + k * 0.3} /><circle cx={1380} cy={620 - k * 100} r={96} fill="#fff1c8" /><Glow x={1380} y={620 - k * 100} r={260} color="#fff0c0" o={0.8} /></g> },
      { d: 0.2, el: <g opacity={0.8}>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={300 + i * 520 + lt * (4 + i)} cy={200 + (i % 2) * 120} rx={300} ry={26} fill="#ffb6a0" opacity={0.35} />)}</g> },
      { d: 0.28, blur: 3, el: <Skyline seed={2} base={760} hMin={200} hMax={560} color={dawn ? mix('#34407a', '#7a78a8', k) : mix('#4a2a80', '#8a4a78', k)} win={['#ffe2a0']} lit={dawn ? 0.04 : 0.08} x0={-400} x1={2300} wMin={120} wMax={240} /> },
      { d: 0.5, blur: 1.5, el: <Skyline seed={8} base={840} hMin={140} hMax={420} color={dawn ? mix('#222c60', '#55558a', k) : mix('#2e1a60', '#5c2f66', k)} win={['#ffd69a']} lit={dawn ? 0.06 : 0.14} x0={-300} x1={2300} wMin={100} wMax={220} /> },
      { d: 1, el: <g><Grad x={-600} y={GY - 20} w={3200} h={440} stops={[[0, '#4a2c78'], [1, '#1e1244']]} /><rect x={-600} y={GY - 24} width={3200} height={28} fill="#6e46a8" />
        <g stroke="#1a1030" strokeWidth={8}>{Array.from({ length: 22 }, (_, i) => <line key={i} x1={-200 + i * 120} y1={GY - 24} x2={-200 + i * 120} y2={GY - 190} />)}<line x1={-300} y1={GY - 190} x2={2300} y2={GY - 190} /><line x1={-300} y1={GY - 120} x2={2300} y2={GY - 120} strokeWidth={4} /></g>
        <rect x={1500} y={GY - 360} width={190} height={340} rx={12} fill="#1a1030" /><rect x={1490} y={GY - 380} width={210} height={34} rx={10} fill="#241446" /></g> },
      { d: 0.85, el: <Rays x={1380} y={620} angle={180} spread={70} len={1700} color="#ffd9a0" o={0.18 + k * 0.1} n={7} /> },
      { d: 0.9, el: <Dust n={40} seed={9} o={0.5} color="#fff0c8" /> },
      { d: 1.5, blur: 12, el: <Bokeh n={8} seed={16} area={[-100, 500, 2000, 1100]} rmin={50} rmax={110} o={0.4} colors={['#ffd89a', '#ff9a7a', '#fff']} /> },
    ], grade: dawn ? { tint: '#ffc890', tintO: 0.1, vig: 0.4, sat: 1.1 } : { tint: '#ff8a4a', tintO: 0.16, vig: 0.45, sat: 1.15 } };
  },

  hall: ({ lt, open = 0, glow = 0, doorX = 840 }) => ({ bg: '#10122c', layers: [
    { d: 0.2, el: <Grad x={-600} y={-300} w={3200} h={1300} stops={[[0, '#1a2a56'], [1, '#26407a']]} /> },
    { d: 0.5, el: <g>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={-300 + i * 300} y={-100} width={6} height={1000} fill="#0e1a3c" opacity={0.6} />)}<g transform="translate(240,300)"><rect width={170} height={120} rx={8} fill="#0e1a3c" stroke="#4a6ab0" strokeWidth={6} /><rect x={14} y={14} width={142} height={92} fill="#e9a05a" opacity={0.8} /></g><g transform="translate(1500,320)"><rect width={170} height={120} rx={8} fill="#0e1a3c" stroke="#4a6ab0" strokeWidth={6} /><rect x={14} y={14} width={142} height={92} fill="#5fd2ff" opacity={0.6} /></g></g> },
    { d: 1, el: <g><Floor y={GY} top="#3a4a86" bottom="#161a3c" planks="#26305e" /><rect x={-100} y={GY - 8} width={2300} height={10} fill="#0e1430" /><Door x={doorX} open={open} glow={glow} /><rect x={doorX - 20} y={GY + 6} width={270} height={40} rx={8} fill="#d0624a" opacity={0.9} />
      <Glow x={doorX + 115} y={GY + 40} r={360} ry={90} color="#ffcf7a" o={glow * 0.7} /></g> },
    { d: 0.9, el: <g style={{ mixBlendMode: 'screen' as any }}><Rays x={doorX + 115} y={GY - 200} angle={90} spread={90} len={1000} color="#ffd08a" o={glow * 0.35} n={6} /></g> },
    { d: 1.5, blur: 12, el: <Bokeh n={6} seed={30} area={[-100, 300, 2000, 1100]} rmin={50} rmax={100} o={0.35} colors={['#ffcf7a', '#7fb0ff']} /> },
  ], grade: { tint: '#2a50c8', tintO: 0.14, vig: 0.6, sat: 1.1 } }),
};
