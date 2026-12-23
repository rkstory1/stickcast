// stickcast core: easing, blending, seeded noise, colour, and the word timeline (cue / ps / pe).
// Everything is frame based at 30 fps. World size is 1920 x 1080.
import { createContext, useContext } from 'react';
import TL from '../timeline.json';

export const FPS = 30, W = 1920, H = 1080;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const frac = (x: number) => x - Math.floor(x);
export type Ease = (t: number) => number;
export const E = {
  lin: (t: number) => t,
  in: (t: number) => t * t * t,
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  out5: (t: number) => 1 - Math.pow(1 - t, 5),
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  soft: (t: number) => t * t * (3 - 2 * t),
  back: (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  backBig: (t: number) => { const c1 = 3, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  snap: (t: number) => 1 - Math.pow(1 - t, 6),
  whip: (t: number) => (t < 0.5 ? 8 * Math.pow(t, 4) : 1 - Math.pow(-2 * t + 2, 4) / 2),
};
export const ramp = (t: number, a: number, b: number, e: Ease = E.inOut) => e(clamp((t - a) / Math.max(1e-6, b - a)));
/** keyframes in seconds: [[t, v, ease?], ...], the ease shapes the move that arrives at the key */
export type Key = [number, number, Ease?];
export function kf(t: number, keys: Key[], def: Ease = E.inOut): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i];
    return lerp(v0, v1, (e || def)(clamp((t - t0) / Math.max(1e-6, t1 - t0))));
  }
  return keys[keys.length - 1][1];
}
export const rnd = (seed: number) => frac(Math.sin(seed * 127.1 + 311.7) * 43758.5453);
export const noise = (t: number, seed = 0) => {
  const i = Math.floor(t), fr = t - i, u = fr * fr * (3 - 2 * fr);
  return lerp(rnd(i + seed * 57.3), rnd(i + 1 + seed * 57.3), u) * 2 - 1;
};
const hex2 = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (v: number[]) => '#' + v.map((x) => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => { const x = hex2(a), y = hex2(b); return toHex(x.map((v, i) => lerp(v, y[i], t))); };
export const shade = (hex: string, k: number) => (k < 0 ? mix(hex, '#0a0618', -k) : mix(hex, '#fff6e6', k));
export const rgba = (hex: string, a: number) => { const [r, g, b] = hex2(hex); return `rgba(${r},${g},${b},${a})`; };

// ---- the word timeline -------------------------------------------------------------------------------------
export type Word = { w: string; t: string; s: number; e: number };
export type Part = { n: number; speaker: string; start: number; dur: number; words: Word[] };
export const PARTS = (TL as any).parts as Part[];
export const END = (TL as any).end as number;
const part = (n: number) => { const p = PARTS.find((x) => x.n === n); if (!p) throw new Error(`no part ${n} in timeline.json`); return p; };
export const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
/** absolute time (s) of a spoken word: part number, the word as written, which time it is said in that part (from 0) */
export const cue = (n: number, w: string, k = 0): number => {
  const hits = part(n).words.filter((x) => x.w === norm(w));
  if (!hits[k]) throw new Error(`cue not found: part ${n} "${w}" #${k}`);
  return hits[k].s;
};
export const ps = (n: number) => part(n).start;
export const pe = (n: number) => part(n).start + part(n).dur;

// ---- time inside a shot ------------------------------------------------------------------------------------
export type ShotTime = { gt: number; lt: number; len: number; u: number; start: number };
export const ShotCtx = createContext<ShotTime>({ gt: 0, lt: 0, len: 3, u: 0, start: 0 });
export const useShot = () => useContext(ShotCtx);
