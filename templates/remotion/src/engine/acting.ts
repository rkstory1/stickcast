// Poses and faces. A pose is a set of numbers (degrees, pixels) for a stick person facing RIGHT; the rig flips it for left.
// Arm angle 0 = hanging down, 90 = straight forward, 180 = straight up. Forearm b is added to the upper arm angle.
// Thigh t: 0 = down, + = forward. Knee k bends the shin backward (sit = thigh 88, knee 88).
import { clamp, lerp, E } from './core';

export type Pose = {
  x: number; y: number; rot: number; lean: number; nod: number; yaw: number;
  aF: number; bF: number; aB: number; bB: number;       // front arm and back arm: upper angle, forearm bend
  tF: number; kF: number; tB: number; kB: number;       // front leg and back leg: thigh angle, knee bend
  walk: number; run: number;                              // how much of the walk or run cycle is mixed in (0..1)
  breath: number;                                         // idle breathing amount
};
export const BASE: Pose = { x: 0, y: 0, rot: 0, lean: 0, nod: 0, yaw: 0, aF: 9, bF: 14, aB: -7, bB: 10, tF: 3, kF: 0, tB: -3, kB: 0, walk: 0, run: 0, breath: 1 };

const P = (o: Partial<Pose>): Pose => ({ ...BASE, ...o });
export const POSES: Record<string, Pose> = {
  idle: P({}),
  stand: P({ aF: 6, bF: 8, aB: -5, bB: 6 }),
  walk: P({ walk: 1, lean: 3 }),
  run: P({ run: 1, lean: 14, nod: -4 }),
  shock: P({ lean: -12, nod: -6, aF: 118, bF: 38, aB: 104, bB: 44, tF: 14, kF: 6, tB: -22, kB: 18, y: -10 }),
  jump: P({ lean: -4, aF: 150, bF: 12, aB: 140, bB: 18, tF: 30, kF: 70, tB: -10, kB: 60, y: -48 }),
  slump: P({ lean: 14, nod: 20, aF: 4, bF: 4, aB: -2, bB: 4, tF: 2, tB: -4 }),
  tired: P({ lean: 8, nod: 14, aF: 5, bF: 10, aB: -4, bB: 8 }),
  think: P({ lean: 2, nod: 6, aF: 60, bF: 108, aB: 8, bB: 18 }),
  point: P({ lean: 3, aF: 88, bF: 2, aB: -6, bB: 12 }),
  pointUp: P({ lean: -3, aF: 165, bF: 6, aB: -6, bB: 12 }),
  wave: P({ aF: 150, bF: 30, aB: -6, bB: 12 }),
  shrug: P({ aF: 30, bF: 95, aB: -26, bB: 95, nod: 4, y: -4 }),
  facepalm: P({ lean: 6, nod: 16, aF: 96, bF: 100, aB: -4, bB: 10 }),
  hips: P({ aF: 38, bF: -92, aB: -34, bB: -90, lean: -2 }),
  crossed: P({ aF: 52, bF: 118, aB: 28, bB: 126 }),
  cheer: P({ lean: -6, aF: 160, bF: 8, aB: 150, bB: 12, tF: 6, tB: -6 }),
  reach: P({ lean: 8, aF: 82, bF: 6, aB: -10, bB: 14, tF: 10, tB: -12 }),
  stop: P({ lean: -4, aF: 84, bF: -6, aB: -6, bB: 10 }),
  hold: P({ aF: 62, bF: 70, aB: -6, bB: 12 }),                         // an arm held out in front, for a phone, a mug, a paper
  phone: P({ lean: 6, nod: 16, aF: 54, bF: 88, aB: -6, bB: 14 }),     // looking down at a phone
  read: P({ lean: 4, nod: 12, aF: 70, bF: 78, aB: 40, bB: 70 }),
  knock: P({ lean: 2, aF: 88, bF: 30, aB: -6, bB: 12 }),
  look: P({ yaw: 0.6, nod: -2 }),
  sit: P({ tF: 88, kF: 88, tB: 80, kB: 84, aF: 24, bF: 60, aB: 14, bB: 66, breath: 1 }),
  sitSlump: P({ tF: 88, kF: 88, tB: 80, kB: 84, lean: 16, nod: 22, aF: 12, bF: 30, aB: 6, bB: 34 }),
  sitType: P({ tF: 88, kF: 88, tB: 80, kB: 84, lean: 8, nod: 8, aF: 58, bF: 62, aB: 50, bB: 70 }),
  sitThink: P({ tF: 88, kF: 88, tB: 80, kB: 84, lean: 4, nod: 8, aF: 60, bF: 108, aB: 14, bB: 66 }),
  sitHands: P({ tF: 88, kF: 88, tB: 80, kB: 84, lean: 4, aF: 40, bF: 80, aB: 34, bB: 84 }),
  lie: P({ rot: -90, nod: 80, lean: 0, aF: 6, bF: 6, aB: -4, bB: 6, tF: 4, tB: -2, y: 0 }),
  lieHands: P({ rot: -90, nod: 80, aF: 70, bF: 120, aB: 40, bB: 100, tF: 4, tB: -2 }),
  sleep: P({ rot: -90, nod: 80, aF: 10, bF: 10, aB: -4, bB: 8 }),
  sitUp: P({ rot: -34, nod: 30, lean: 10, aF: 30, bF: 30, aB: 20, bB: 30, tF: 4, tB: -2 }),
  lean: P({ lean: -8, aF: 8, bF: 20, aB: -8, bB: 14, tF: 6, tB: -6 }),
  yawn: P({ lean: -4, nod: -8, aF: 150, bF: 90, aB: -6, bB: 10 }),
  hug: P({ aF: 70, bF: 60, aB: 60, bB: 70, lean: 4 }),
  handshake: P({ aF: 84, bF: 6, aB: -4, bB: 8, lean: 3 }),             // one straight arm out at hand height; stand about 150 px apart facing each other
  bow: P({ lean: 22, nod: 10, aF: 8, bF: 10 }),
  handsUp: P({ aF: 120, bF: 40, aB: 116, bB: 44 }),
  stretch: P({ lean: -10, aF: 170, bF: 6, aB: 168, bB: 8, nod: -8 }),
  hold2: P({ aF: 64, bF: 74, aB: 54, bB: 82 }),                         // two hands holding something in front
};

export type Exp = {
  open: number; lid: number; lidB: number; brow: number; browT: number; smile: number; mo: number; mw: number;
  lx: number; ly: number; glare: number; sweat: number; tear: number; pw: number; blush: number; yawn: number;
};
export const EXP0: Exp = { open: 1, lid: 0, lidB: 0, brow: 0, browT: 0, smile: 0.25, mo: 0, mw: 1, lx: 0, ly: 0, glare: 0, sweat: 0, tear: 0, pw: 1, blush: 0, yawn: 0 };
const X = (o: Partial<Exp>): Exp => ({ ...EXP0, ...o });
export const EXPS: Record<string, Exp> = {
  neutral: X({}),
  blank: X({ open: 0.7, smile: 0, pw: 0.8 }),
  happy: X({ smile: 0.95, lidB: 0.35, brow: 0.3, blush: 0.5 }),
  joy: X({ smile: 1, mo: 0.55, lidB: 0.45, brow: 0.5, mw: 1.15, blush: 0.6 }),
  warm: X({ smile: 0.8, lidB: 0.3, open: 0.9, brow: 0.2, blush: 0.4 }),
  sad: X({ smile: -0.75, lid: -14, browT: -16, brow: 0.2, open: 0.85, ly: 0.35 }),
  cry: X({ smile: -0.9, lid: -16, browT: -18, brow: 0.25, open: 0.8, tear: 1, ly: 0.4, mo: 0.25 }),
  angry: X({ smile: -0.7, lid: 24, browT: 22, brow: -0.4, open: 0.85, pw: 0.9 }),
  shock: X({ open: 1.35, smile: 0, mo: 0.9, mw: 0.7, brow: 1, pw: 0.55 }),
  awe: X({ open: 1.25, smile: 0.5, mo: 0.55, mw: 0.85, brow: 0.8, pw: 1.15, glare: 0.6 }),
  worry: X({ smile: -0.45, lid: -10, browT: -12, brow: 0.5, open: 1.1, sweat: 1, mo: 0.12 }),
  tired: X({ open: 0.42, smile: -0.1, brow: -0.1, ly: 0.3, pw: 0.9 }),
  half: X({ open: 0.55, smile: 0.1, lid: 4, brow: -0.15 }),
  sly: X({ open: 0.6, lid: 14, browT: 10, smile: 0.9, lidB: 0.2, brow: 0.15 }),
  smirk: X({ open: 0.75, lid: 8, smile: 0.6, brow: 0.1, lx: 0.3 }),
  think: X({ open: 0.9, smile: 0, lx: 0.5, ly: -0.5, brow: 0.2, browT: -4, mw: 0.7 }),
  stare: X({ open: 1.25, smile: 0, pw: 0.6, brow: 0.3 }),
  yawn: X({ open: 0.3, smile: 0, mo: 1, mw: 0.9, brow: 0.2, yawn: 1 }),
  determined: X({ lid: 12, browT: 10, smile: 0.1, open: 0.95, brow: -0.1 }),
  lonely: X({ open: 0.8, smile: -0.35, lid: -8, browT: -10, ly: 0.5, lx: -0.2, brow: 0.2 }),
  hopeful: X({ open: 1.1, smile: 0.5, brow: 0.5, browT: -6, glare: 0.3, blush: 0.3 }),
};

// ---- blending over time ----------------------------------------------------------------------------------------
export type Over<T> = Partial<T> & { is?: string };
export type PKey<T> = { t: number; p: string | Over<T>; d?: number; e?: (t: number) => number };
export const resolve = <T extends Record<string, number>>(table: Record<string, T>, base: T, p: string | Over<T>): T => {
  if (typeof p === 'string') { if (!table[p]) throw new Error('unknown pose or face: ' + p); return table[p]; }
  const { is, ...rest } = p as any; return { ...(is ? table[is] : base), ...rest } as T;
};
/** keys = [{t: seconds into the shot, p: name or {is: name, aF: 100}, d: blend seconds}] */
export function blend<T extends Record<string, number>>(table: Record<string, T>, base: T, keys: string | PKey<T>[], t: number): T {
  if (typeof keys === 'string') return table[keys] ?? (() => { throw new Error('unknown pose or face: ' + keys); })();
  const tg = keys.map((k) => resolve(table, base, k.p));
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const at = (n: number, tt: number): T => {
    if (n === 0) return tg[0];
    const from = at(n - 1, keys[n].t), d = keys[n].d ?? 0.28, u = (keys[n].e ?? E.out)(clamp((tt - keys[n].t) / Math.max(1e-3, d)));
    if (u >= 1) return tg[n];
    const out: any = {}; for (const k of Object.keys(tg[n])) out[k] = lerp((from as any)[k], (tg[n] as any)[k], u); return out;
  };
  return at(i, t);
}
