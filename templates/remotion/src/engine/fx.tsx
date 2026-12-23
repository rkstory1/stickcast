// Light and weather: rain, bokeh, rays, dust, glow, sparks, glass, speed lines, flash. All are functions of time only
// (no random state), so any frame can be rendered alone.
import React, { useId } from 'react';
import { E, clamp, frac, lerp, noise, rnd, useShot } from './core';

export const Glow: React.FC<{ x: number; y: number; r: number; ry?: number; color?: string; o?: number; mode?: string }> = ({ x, y, r, ry, color = '#ffb86b', o = 0.7, mode = 'screen' }) => {
  const id = 'gl' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return <g style={{ mixBlendMode: mode as any }}><defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity="1" /><stop offset="0.35" stopColor={color} stopOpacity="0.4" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient></defs>
    <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} opacity={o} /></g>;
};

export const Bokeh: React.FC<{ n?: number; seed?: number; colors?: string[]; area?: [number, number, number, number]; rmin?: number; rmax?: number; o?: number; drift?: number }> =
  ({ n = 22, seed = 1, colors = ['#ffb86b', '#ff7a59', '#6fd3ff', '#ffe7a8'], area = [-100, 0, 2020, 1000], rmin = 14, rmax = 60, o = 0.55, drift = 6 }) => {
  const { lt } = useShot(); const id = 'bk' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return <g style={{ mixBlendMode: 'screen' as any }}>
    <defs><radialGradient id={id}><stop offset="0" stopColor="#fff" stopOpacity="0.85" /><stop offset="0.8" stopColor="#fff" stopOpacity="0.55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
    {Array.from({ length: n }, (_, i) => {
      const r = lerp(rmin, rmax, rnd(i * 3 + seed)), x = lerp(area[0], area[2], rnd(i * 5 + seed * 7)) + Math.sin(lt * 0.3 + i) * drift, y = lerp(area[1], area[3], rnd(i * 11 + seed * 3)) + Math.cos(lt * 0.25 + i * 2) * drift;
      const c = colors[Math.floor(rnd(i * 13 + seed) * colors.length)], tw = 0.75 + 0.25 * Math.sin(lt * (0.6 + rnd(i) * 1.2) + i * 4);
      return <g key={i} opacity={o * tw * (0.45 + rnd(i * 17 + seed) * 0.55)}><circle cx={x} cy={y} r={r} fill={c} /><circle cx={x} cy={y} r={r} fill={`url(#${id})`} style={{ mixBlendMode: 'overlay' as any }} /></g>;
    })}</g>;
};

export const Rain: React.FC<{ n?: number; speed?: number; len?: number; o?: number; seed?: number; slant?: number; w?: number; color?: string; area?: [number, number, number, number] }> =
  ({ n = 110, speed = 1500, len = 70, o = 0.4, seed = 1, slant = 0.14, w = 2, color = '#cfe6ff', area = [-300, -200, 2300, 1300] }) => {
  const { lt } = useShot(), [x0, y0, x1, y1] = area, hh = y1 - y0;
  return <g stroke={color} strokeLinecap="round" strokeWidth={w} opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const sp = speed * (0.75 + rnd(i + seed) * 0.5), x = lerp(x0, x1, rnd(i * 7 + seed * 5)), y = y0 + frac(rnd(i * 3 + seed * 2) + (lt * sp) / hh) * hh, l = len * (0.6 + rnd(i * 5) * 0.8);
      return <line key={i} x1={x - y * slant} y1={y} x2={x - y * slant - l * slant} y2={y - l} strokeOpacity={0.3 + rnd(i * 9) * 0.7} />;
    })}</g>;
};

export const Dust: React.FC<{ n?: number; o?: number; seed?: number; color?: string; speed?: number; area?: [number, number, number, number]; rmax?: number }> =
  ({ n = 40, o = 0.5, seed = 2, color = '#fff0d0', speed = 14, area = [0, 0, 1920, 1080], rmax = 3.2 }) => {
  const { lt } = useShot();
  return <g fill={color}>{Array.from({ length: n }, (_, i) => {
    const x = lerp(area[0], area[2], frac(rnd(i * 3 + seed) + Math.sin(lt * 0.2 + i) * 0.02 + lt * speed * (0.5 + rnd(i)) * 0.0004)), y = lerp(area[1], area[3], frac(rnd(i * 7 + seed * 3) - lt * speed * (0.4 + rnd(i * 2)) * 0.0007));
    return <circle key={i} cx={x} cy={y} r={0.8 + rnd(i * 11) * rmax} opacity={o * (0.3 + 0.7 * Math.abs(Math.sin(lt * 0.9 + i * 3)))} />; })}</g>;
};

/** soft beams from a point, for windows, street lamps, a door */
export const Rays: React.FC<{ x: number; y: number; angle: number; spread?: number; len?: number; n?: number; color?: string; o?: number; seed?: number }> =
  ({ x, y, angle, spread = 40, len = 1400, n = 5, color = '#ffe2a8', o = 0.22, seed = 1 }) => {
  const { lt } = useShot(), id = 'ry' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return <g style={{ mixBlendMode: 'screen' as any }}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={color} stopOpacity="1" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
    {Array.from({ length: n }, (_, i) => {
      const a = (angle + (i / Math.max(1, n - 1) - 0.5) * spread + Math.sin(lt * 0.4 + i * 2) * 1.4) * Math.PI / 180, wdt = 30 + rnd(i + seed) * 90, l = len * (0.7 + rnd(i * 3 + seed) * 0.5);
      const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
      return <polygon key={i} points={`${x},${y} ${x + dx * l + nx * wdt},${y + dy * l + ny * wdt} ${x + dx * l - nx * wdt},${y + dy * l - ny * wdt}`} fill={`url(#${id})`} opacity={o * (0.4 + rnd(i * 5 + seed) * 0.6) * (0.85 + 0.15 * Math.sin(lt * 0.7 + i))}
        transform={`rotate(${-angle} ${x} ${y}) rotate(${angle} ${x} ${y})`} />;
    })}</g>;
};

export const Sparks: React.FC<{ x: number; y: number; t0?: number; n?: number; color?: string; speed?: number; life?: number; seed?: number }> = ({ x, y, t0 = 0, n = 24, color = '#ffd36b', speed = 420, life = 0.9, seed = 3 }) => {
  const { lt } = useShot(), a = lt - t0; if (a < 0 || a > life) return null;
  return <g>{Array.from({ length: n }, (_, i) => {
    const ang = rnd(i + seed) * Math.PI * 2, sp = speed * (0.3 + rnd(i * 3 + seed)), d = sp * E.out(a / life) * 0.8, g = 260 * a * a;
    const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d + g, k = 1 - a / life;
    return <g key={i}><line x1={px} y1={py} x2={px - Math.cos(ang) * 14 * k} y2={py - Math.sin(ang) * 14 * k} stroke={color} strokeWidth={3 * k + 0.5} strokeLinecap="round" opacity={k} /></g>; })}</g>;
};
export const Shards: React.FC<{ x: number; y: number; t0?: number; n?: number; color?: string; speed?: number; life?: number; seed?: number; size?: number }> = ({ x, y, t0 = 0, n = 16, color = '#d8ecff', speed = 520, life = 1.4, seed = 5, size = 26 }) => {
  const { lt } = useShot(), a = lt - t0; if (a < 0 || a > life) return null;
  return <g>{Array.from({ length: n }, (_, i) => {
    const ang = rnd(i + seed) * Math.PI * 2, sp = speed * (0.25 + rnd(i * 3 + seed)), d = sp * E.out(clamp(a / life * 1.3)), g = 700 * a * a * 0.5, k = 1 - clamp(a / life) ** 2;
    const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d + g, r = rnd(i * 5) * 360 + a * (100 + rnd(i) * 300), s = size * (0.4 + rnd(i * 7) * 0.9);
    return <polygon key={i} transform={`translate(${px},${py}) rotate(${r})`} points={`0,${-s} ${s * 0.6},${s * 0.5} ${-s * 0.35},${s * 0.4}`} fill={color} fillOpacity={0.45 * k} stroke="#fff" strokeOpacity={0.9 * k} strokeWidth={2} />; })}</g>;
};
export const SpeedLines: React.FC<{ o?: number; n?: number; color?: string; cx?: number; cy?: number; seed?: number }> = ({ o = 0.5, n = 26, color = '#fff', cx = 960, cy = 540, seed = 4 }) => {
  const { lt } = useShot();
  return <g stroke={color} strokeLinecap="round" opacity={o}>{Array.from({ length: n }, (_, i) => {
    const a = rnd(i + seed) * Math.PI * 2, ph = frac(lt * (2.2 + rnd(i * 3) * 1.5) + rnd(i * 7)), r0 = 380 + ph * 700, r1 = r0 + 160 + rnd(i * 5) * 220;
    return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0 * 0.62} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1 * 0.62} strokeWidth={2 + rnd(i * 9) * 4} strokeOpacity={0.5 * (1 - ph)} />; })}</g>;
};
/** a soft white (or colour) flash that fades over d seconds, never a one-frame blink */
export const Flash: React.FC<{ t0?: number; d?: number; color?: string; peak?: number }> = ({ t0 = 0, d = 0.5, color = '#fff', peak = 0.85 }) => {
  const { lt } = useShot(), a = (lt - t0) / d; if (a < 0 || a > 1) return null;
  return <rect x={-200} y={-200} width={2320} height={1480} fill={color} opacity={peak * (1 - E.out(a))} />;
};
/** concentric rings that spread from a point (a shock, a bell, a bullet's air) */
export const Rings: React.FC<{ x: number; y: number; t0?: number; n?: number; color?: string; r?: number; life?: number }> = ({ x, y, t0 = 0, n = 3, color = '#cfe6ff', r = 420, life = 1.1 }) => {
  const { lt } = useShot();
  return <g fill="none" stroke={color}>{Array.from({ length: n }, (_, i) => { const a = (lt - t0 - i * 0.14) / life; if (a < 0 || a > 1) return null; return <circle key={i} cx={x} cy={y} r={r * E.out(a)} strokeWidth={5 * (1 - a) + 1} opacity={0.85 * (1 - a)} />; })}</g>;
};
export const Steam: React.FC<{ x: number; y: number; o?: number; h?: number }> = ({ x, y, o = 0.5, h = 70 }) => {
  const { lt } = useShot();
  return <g fill="none" stroke="#fff" strokeLinecap="round" strokeWidth={5} opacity={o}>{[0, 1, 2].map((i) => { const p = frac(lt * 0.5 + i * 0.33); return <path key={i} d={`M${x + (i - 1) * 14},${y} q${8 * Math.sin(lt + i)},${-h * 0.3} 0,${-h * 0.5} q${-8 * Math.cos(lt + i)},${-h * 0.25} 0,${-h * 0.5}`} strokeOpacity={Math.sin(p * Math.PI) * 0.8} transform={`translate(0,${-p * 24})`} />; })}</g>;
};
