// Building blocks for sets: sky, skyline, windows, floors, lamps, furniture. World is 1920 x 1080, the ground plane is y = 860.
import React, { useId } from 'react';
import { clamp, lerp, mix, rnd, shade, useShot } from './core';
import { Glow } from './fx';

export const GY = 860;   // the ground on the action plane
const uid = () => 'u' + useId().replace(/[^a-zA-Z0-9]/g, '');
export const Grad: React.FC<{ x?: number; y?: number; w: number; h: number; stops: [number, string, number?][]; angle?: number; rx?: number }> = ({ x = 0, y = 0, w, h, stops, angle = 90, rx = 0 }) => {
  const id = uid(), a = angle * Math.PI / 180, x2 = 0.5 + Math.cos(a) * 0.5, y2 = 0.5 + Math.sin(a) * 0.5;
  return <g><defs><linearGradient id={id} x1={1 - x2} y1={1 - y2} x2={x2} y2={y2}>{stops.map(([o, c, a2], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a2 ?? 1} />)}</linearGradient></defs>
    <rect x={x} y={y} width={w} height={h} rx={rx} fill={`url(#${id})`} /></g>;
};
export const Sky: React.FC<{ top: string; mid?: string; bottom: string; y?: number; h?: number }> = ({ top, mid, bottom, y = -400, h = 1500 }) =>
  <Grad x={-500} y={y} w={2920} h={h} stops={[[0, top], ...(mid ? [[0.55, mid] as [number, string]] : []), [1, bottom]]} />;

/** a row of buildings; lit windows glow */
export const Skyline: React.FC<{ seed?: number; base: number; hMin?: number; hMax?: number; color: string; win?: string[]; lit?: number; x0?: number; x1?: number; wMin?: number; wMax?: number; edge?: string; flicker?: boolean }> =
  ({ seed = 1, base, hMin = 200, hMax = 520, color, win = ['#ffcf7a'], lit = 0.35, x0 = -300, x1 = 2200, wMin = 90, wMax = 220, edge, flicker }) => {
  const { lt } = useShot(); const out: React.ReactNode[] = []; let x = x0, i = 0;
  while (x < x1) {
    const w = lerp(wMin, wMax, rnd(i * 3 + seed)), h = lerp(hMin, hMax, rnd(i * 7 + seed * 5)), top = base - h, shadeK = rnd(i * 11 + seed) * 0.12;
    out.push(<g key={i}><rect x={x} y={top} width={w + 1} height={h + 2} fill={mix(color, '#000', shadeK)} />
      {edge && <rect x={x} y={top} width={3} height={h} fill={edge} opacity={0.5} />}
      {rnd(i * 13 + seed) > 0.7 && <rect x={x + w / 2 - 2} y={top - 50} width={4} height={50} fill={color} />}
      {Array.from({ length: Math.floor(h / 34) }, (_, r) => Array.from({ length: Math.floor((w - 16) / 26) }, (_, c) => {
        const k = i * 100 + r * 10 + c + seed * 1000; if (rnd(k) > lit) return null;
        const col = win[Math.floor(rnd(k * 3) * win.length)], tw = flicker && rnd(k * 7) > 0.97 ? 0.4 + 0.6 * Math.abs(Math.sin(lt * 3 + k)) : 1;
        return <rect key={r + '-' + c} x={x + 10 + c * 26} y={top + 14 + r * 34} width={14} height={20} fill={col} opacity={(0.55 + rnd(k * 5) * 0.45) * tw} />; }))}</g>);
    x += w + (rnd(i * 17 + seed) > 0.8 ? 14 : 0); i++;
  }
  return <g>{out}</g>;
};
export const Moon: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({ x, y, r = 54, color = '#fff2c9' }) =>
  <g><Glow x={x} y={y} r={r * 5} color={color} o={0.35} /><circle cx={x} cy={y} r={r} fill={color} /><circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.18} fill="#e8d9a8" opacity={0.7} /><circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 0.12} fill="#e8d9a8" opacity={0.7} /></g>;
export const Stars: React.FC<{ n?: number; seed?: number; y0?: number; y1?: number }> = ({ n = 70, seed = 2, y0 = -100, y1 = 500 }) => {
  const { lt } = useShot();
  return <g fill="#fff">{Array.from({ length: n }, (_, i) => <circle key={i} cx={lerp(-200, 2100, rnd(i + seed))} cy={lerp(y0, y1, rnd(i * 3 + seed))} r={0.8 + rnd(i * 5) * 1.6} opacity={0.35 + 0.5 * Math.abs(Math.sin(lt * (0.5 + rnd(i)) + i))} />)}</g>;
};
export const Floor: React.FC<{ y?: number; top: string; bottom: string; planks?: string; h?: number }> = ({ y = GY, top, bottom, planks, h = 400 }) =>
  <g><Grad x={-600} y={y} w={3200} h={h} stops={[[0, top], [1, bottom]]} />
    {planks && Array.from({ length: 22 }, (_, i) => <line key={i} x1={-600 + i * 160} y1={y} x2={960 + (i - 11) * 460} y2={y + h} stroke={planks} strokeWidth={2} opacity={0.5} />)}</g>;
export const Lamp: React.FC<{ x: number; y: number; h?: number; color?: string; glow?: number; pole?: string }> = ({ x, y, h = 520, color = '#ffd48a', glow = 1, pole = '#14122a' }) =>
  <g><rect x={x - 5} y={y - h} width={10} height={h} fill={pole} /><path d={`M${x - 5},${y - h} q0,-26 40,-26`} stroke={pole} strokeWidth={9} fill="none" /><rect x={x + 22} y={y - h - 34} width={34} height={12} rx={5} fill={pole} />
    <Glow x={x + 40} y={y - h - 14} r={170 * glow} color={color} o={0.9} /><ellipse cx={x + 40} cy={y - h - 20} rx={16} ry={8} fill="#fff6dc" /></g>;
export const WindowFrame: React.FC<{ x: number; y: number; w: number; h: number; frame?: string; children?: React.ReactNode; cross?: boolean }> = ({ x, y, w, h, frame = '#0f0e22', children, cross = true }) => {
  const id = uid();
  return <g><defs><clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath></defs>
    <g clipPath={`url(#${id})`}>{children}</g>
    <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} fill="none" stroke={frame} strokeWidth={20} />
    {cross && <><rect x={x + w / 2 - 5} y={y} width={10} height={h} fill={frame} /><rect x={x} y={y + h * 0.42} width={w} height={9} fill={frame} /></>}</g>;
};
export const Tile: React.FC<{ x: number; y: number; w: number; h: number; c: string; rx?: number; o?: number; stroke?: string }> = ({ x, y, w, h, c, rx = 0, o = 1, stroke }) => <rect x={x} y={y} width={w} height={h} rx={rx} fill={c} opacity={o} stroke={stroke} strokeWidth={stroke ? 3 : 0} />;
export const Reflect: React.FC<{ y: number; h: number; children: React.ReactNode; o?: number }> = ({ y, h, children, o = 0.25 }) =>
  <g transform={`translate(0,${2 * y}) scale(1,-1)`} opacity={o} style={{ filter: 'blur(5px)' }}>{children}</g>;
export const clockFace = (t: string) => t;
