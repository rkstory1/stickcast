// The stick person. A big dark round head with cream eyes, brows and mouth that act, a coloured hoodie (or a jacket) with
// a light rim, thin jointed limbs, mitt hands and sneakers. Forward kinematics, a walk and run cycle driven by the
// distance travelled (so feet do not skate), blinking, breathing, and a mouth that follows the spoken words.
import React, { useId } from 'react';
import { E, PARTS, clamp, kf, lerp, mix, shade } from './core';
import { BASE, EXP0, EXPS, Exp, POSES, PKey, Pose, blend } from './acting';
import { Item } from './items';

export type Look = {
  hoodie: string; rim: string; head?: string; pants?: string; shoe?: string; accent?: string;
  outfit?: 'hoodie' | 'suit'; extras?: ('bun' | 'glasses' | 'beard' | 'cap' | 'tie' | 'scarf' | 'ponytail' | 'earring' | 'mustache')[];
};
export type MoveKey = { t: number; x: number; y?: number; e?: (t: number) => number };
export type CharProps = {
  id: string; look: Look; x: number; y: number; s?: number; face?: 1 | -1;
  pose?: string | PKey<Pose>[]; exp?: string | PKey<Exp>[]; move?: MoveKey[];
  talk?: string | boolean; holdF?: string; holdB?: string; shadow?: boolean; o?: number; t?: number; seed?: number; blur?: number;
};

const HEAD_R = 74, TORSO = 112, UP = 64, FORE = 60, THIGH = 84, SHIN = 80, SHOE = 10, STAND = THIGH + SHIN;
const RAD = Math.PI / 180;

/** how open the mouth is and how wide, from the words being said at time gt */
export function speech(id: string, gt: number): { mo: number; mw: number } {
  const p = PARTS.find((q) => q.speaker === id && gt >= q.start - 0.05 && gt <= q.start + q.dur + 0.2);
  if (!p) return { mo: 0, mw: 1 };
  const w = p.words.find((x) => gt >= x.s - 0.02 && gt <= x.e + 0.05);
  if (!w) return { mo: 0.06, mw: 1 };
  const dur = Math.max(0.09, w.e - w.s), prog = clamp((gt - w.s) / dur);
  const groups = w.w.match(/[aeiouy]+|[^aeiouy]+/g) || [w.w], vow = groups.filter((g) => /[aeiouy]/.test(g)), syl = Math.max(1, vow.length);
  const k = Math.min(syl - 1, Math.floor(prog * syl)), v = vow[k] || 'a';
  const env = Math.abs(Math.sin(Math.PI * clamp(prog * syl - k + 0.0001) * 0.98 + 0.05));
  const open = (0.3 + 0.7 * env) * (prog > 0.93 ? 1 - (prog - 0.93) * 8 : 1);
  if (/[ou]|w/.test(v)) return { mo: open * 0.78, mw: 0.62 };
  if (/[ei]|y/.test(v)) return { mo: open * 0.5, mw: 1.18 };
  return { mo: open * 0.95, mw: 1 };
}
const blinkAmt = (gt: number, seed: number) => { const per = 3.2 + (seed % 7) * 0.23, ph = (gt + seed * 0.7) % per; return ph < 0.16 ? Math.abs(ph / 0.08 - 1) : 1; };

type DP = { id: string; look: Look; ex: Exp; pose: Pose; gt: number };

const Hand: React.FC<{ x: number; y: number; ang: number; col: string; rim: string; item?: string; p: number }> = ({ x, y, ang, col, rim, item, p }) => (
  <g transform={`translate(${x},${y})`}>
    {item && <g transform={`rotate(${90 - ang})`}><Item name={item} /></g>}
    <circle cx={-2.5} cy={-2.5} r={13.5} fill={rim} />
    <circle r={13} fill={col} />
    <circle cx={6} cy={-6 + p} r={5.5} fill={col} />
  </g>
);

const Limb: React.FC<{ pts: [number, number][]; w: number[]; col: string[]; rim: string }> = ({ pts, w, col, rim }) => (
  <g strokeLinecap="round" fill="none">
    {pts.slice(0, -1).map((a, i) => { const b = pts[i + 1]; return <line key={'r' + i} x1={a[0] - 3} y1={a[1] - 3} x2={b[0] - 3} y2={b[1] - 3} stroke={rim} strokeWidth={w[i] + 1} />; })}
    {pts.slice(0, -1).map((a, i) => { const b = pts[i + 1]; return <line key={'m' + i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col[i]} strokeWidth={w[i]} />; })}
  </g>
);
const dir = (a: number, len: number): [number, number] => [Math.sin(a * RAD) * len, Math.cos(a * RAD) * len];
const add = (p: [number, number], q: [number, number]): [number, number] => [p[0] + q[0], p[1] + q[1]];

const Arm: React.FC<{ sh: [number, number]; a: number; b: number; look: Look; item?: string; front: boolean }> = ({ sh, a, b, look, item, front }) => {
  const sleeve = front ? look.hoodie : shade(look.hoodie, -0.22), el = add(sh, dir(a, UP)), ha = a + b, hd = add(el, dir(ha, FORE));
  const hand = look.head || '#15131d';
  return <g>
    <Limb pts={[sh, el, hd]} w={[27, 23]} col={[sleeve, sleeve]} rim={look.rim} />
    <circle cx={el[0]} cy={el[1]} r={10.5} fill={sleeve} />
    <Hand x={hd[0]} y={hd[1]} ang={ha} col={hand} rim={look.rim} item={item} p={front ? 0 : 2} />
  </g>;
};
const Leg: React.FC<{ hip: [number, number]; t: number; k: number; look: Look; front: boolean }> = ({ hip, t, k, look, front }) => {
  const knee = add(hip, dir(t, THIGH)), sa = t - k, foot = add(knee, dir(sa, SHIN)), pants = front ? (look.pants || '#1b1a2b') : shade(look.pants || '#1b1a2b', -0.25);
  return <g>
    <Limb pts={[hip, knee, foot]} w={[21, 18]} col={[pants, pants]} rim={look.rim} />
    <g transform={`translate(${foot[0]},${foot[1]}) rotate(${-(sa - 90 + 90) * 0})`}>
      <ellipse cx={9} cy={SHOE - 3} rx={22} ry={SHOE + 1} fill={look.shoe || '#f3ead9'} />
      <path d={`M-12,${SHOE - 1} Q9,${SHOE + 6} 30,${SHOE - 1}`} stroke={look.accent || look.hoodie} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    </g>
  </g>;
};

const Torso: React.FC<{ look: Look; breath: number }> = ({ look, breath }) => {
  const c = look.hoodie, d = shade(c, -0.28), l = shade(c, 0.2);
  const suit = look.outfit === 'suit';
  const body = 'M-44,10 C-47,-30 -52,-78 -42,-104 Q-24,-122 0,-122 Q24,-122 42,-104 C52,-78 47,-30 44,10 Q0,19 -44,10 Z';
  return <g transform={`scale(1,${1 + 0.012 * breath})`}>
    <path d={body} fill={look.rim} transform="translate(-3.5,-3)" />
    <path d={body} fill={c} />
    <path d="M-44,10 C-47,-30 -52,-78 -42,-104 L-30,-104 C-34,-70 -30,-30 -26,12 Q-36,14 -44,10 Z" fill={d} opacity={0.35} />
    {!suit && <>
      <rect x={-26} y={-34} width={54} height={30} rx={11} fill={shade(c, -0.12)} />
      <path d="M-18,-110 L-4,-84 M16,-110 L6,-84" stroke="#fff3dc" strokeWidth={3} strokeLinecap="round" />
      <circle cx={-4} cy={-82} r={3} fill="#fff3dc" /><circle cx={6} cy={-82} r={3} fill="#fff3dc" />
    </>}
    {suit && <>
      <path d="M-14,-118 L0,-62 L14,-118 Z" fill="#f6efe2" />
      <path d="M-14,-118 L-34,-88 L-8,-50 L0,-62 Z" fill={d} /><path d="M14,-118 L34,-88 L8,-50 L0,-62 Z" fill={d} />
      {look.extras?.includes('tie') && <path d="M-6,-110 L6,-110 L9,-74 L0,-52 L-9,-74 Z" fill={look.accent || '#d1432f'} />}
      <circle cx={0} cy={-34} r={3} fill={l} />
    </>}
    {look.extras?.includes('scarf') && <g><path d="M-40,-104 Q0,-86 40,-104 L38,-88 Q0,-70 -38,-88 Z" fill={look.accent || '#f4a63a'} /><path d="M20,-90 L36,-56 L24,-52 L12,-82 Z" fill={shade(look.accent || '#f4a63a', -0.2)} /></g>}
  </g>;
};

const Face: React.FC<DP & { mo: number; mw: number; blink: number }> = ({ ex, pose, look, mo, mw, blink }) => {
  const yaw = clamp(pose.yaw, -1, 1), cid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const hc = look.head || '#15131d';
  const sp = 54 * (1 - 0.4 * Math.abs(yaw)), cx = 16 + yaw * 36, ey = -6;
  const open = clamp(ex.open * blink, 0, 1.4), rx = 17.5, ry = 21 * Math.min(1.25, Math.max(0.35, ex.open > 1 ? ex.open : 1));
  const eyes = [-1, 1].map((sd) => {
    const near = yaw > 0 ? sd > 0 : yaw < 0 ? sd < 0 : true;   // the eye on the side we turn to is the near one
    const squash = near ? 1 : 1 - Math.abs(yaw) * 0.45, x = cx + sd * sp / 2 + (near ? 0 : -sd * Math.abs(yaw) * 4);
    const cover = clamp(1 - Math.min(open, 1), 0, 1) * 2 * ry;
    const pr = 8.6 * ex.pw, px = clamp(ex.lx + yaw * 0.5, -1, 1) * 7 * squash, py = clamp(ex.ly, -1, 1) * 8;
    const id = `e${cid}${sd}`;
    return <g key={sd} transform={`translate(${x},${ey}) scale(${squash},1)`}>
      <defs><clipPath id={id}><ellipse rx={rx} ry={ry} /></clipPath></defs>
      <ellipse rx={rx} ry={ry} fill="#fff3dc" />
      <g clipPath={`url(#${id})`}>
        <circle cx={px} cy={py} r={pr} fill="#1a1522" />
        <circle cx={px + pr * 0.35} cy={py - pr * 0.4} r={pr * 0.3} fill="#fff" opacity={0.9} />
        <g transform={`rotate(${-sd * ex.lid})`}><rect x={-34} y={-ry - 30} width={68} height={30 + cover} fill={hc} /></g>
        {ex.lidB > 0 && <rect x={-30} y={ry - ex.lidB * ry * 1.35} width={60} height={ry * 2} fill={hc} />}
      </g>
      {ex.glare > 0 && <g transform={`translate(${-sd * 3},-2) scale(${ex.glare})`} opacity={clamp(ex.glare * 1.4)}>
        <path d="M0,-30 Q2,-2 30,0 Q2,2 0,30 Q-2,2 -30,0 Q-2,-2 0,-30 Z" fill="#fff" /><circle r={9} fill="#fff" /></g>}
      <g transform={`translate(0,${-ry - 15 - ex.brow * 11}) rotate(${-sd * ex.browT})`}>
        <line x1={-17} y1={0} x2={17} y2={0} stroke="#fff3dc" strokeWidth={7.5} strokeLinecap="round" opacity={0.92} />
      </g>
    </g>;
  });
  const mx = 18 + yaw * 28, my = 42, w = 22 * mw * (0.85 + Math.abs(ex.smile) * 0.2) * (ex.yawn ? 1.1 : 1), mouth = clamp(ex.mo + mo, 0, 1.1);
  const sm = ex.smile, h = mouth * 30;
  const m = mouth > 0.09
    ? <g transform={`translate(${mx},${my})`}>
      <path d={`M${-w},0 Q0,${sm * 12 - 4} ${w},0 Q0,${h * 2 + sm * 8} ${-w},0 Z`} fill="#4c1226" stroke="#fff3dc" strokeWidth={5.5} strokeLinejoin="round" />
      {h > 12 && <ellipse cx={0} cy={h * 0.78} rx={w * 0.5} ry={Math.min(7, h * 0.26)} fill="#e0566f" />}
    </g>
    : <path transform={`translate(${mx},${my})`} d={`M${-w},${-sm * 2} Q0,${sm * 24} ${w},${-sm * 2}`} stroke="#fff3dc" strokeWidth={6.5} strokeLinecap="round" fill="none" />;
  return <g>
    {eyes}{m}
    {ex.blush > 0 && <g opacity={ex.blush * 0.5}><ellipse cx={cx - sp / 2 - 6} cy={30} rx={13} ry={7} fill="#ff6f7e" /><ellipse cx={cx + sp / 2 + 6} cy={30} rx={13} ry={7} fill="#ff6f7e" /></g>}
    {ex.sweat > 0 && <path d={`M${58 + 0},${-44} q-9,16 0,22 q9,-6 0,-22 z`} fill="#8fd8ff" opacity={0.9 * ex.sweat} />}
    {ex.tear > 0 && <path d={`M${cx + sp / 2 + 4},12 q-7,20 0,26 q8,-6 0,-26 z`} fill="#8fd8ff" opacity={0.9} />}
    {look.extras?.includes('glasses') && <g fill="none" stroke="#f2e8d0" strokeWidth={4}>
      <circle cx={cx - sp / 2} cy={ey} r={24} /><circle cx={cx + sp / 2} cy={ey} r={24} /><path d={`M${cx - sp / 2 + 24},${ey} L${cx + sp / 2 - 24},${ey}`} /></g>}
    {look.extras?.includes('mustache') && <path transform={`translate(${mx},${my - 12})`} d="M-26,6 Q-14,-8 0,2 Q14,-8 26,6 Q14,2 0,8 Q-14,2 -26,6 Z" fill="#cdbfa6" />}
    {look.extras?.includes('beard') && <path transform={`translate(${mx},${my})`} d="M-34,-6 Q-30,44 0,48 Q30,44 34,-6 Q16,22 0,22 Q-16,22 -34,-6 Z" fill="#8c8576" opacity={0.85} />}
  </g>;
};

const Head: React.FC<DP & { mo: number; mw: number; blink: number }> = (p) => {
  const hc = p.look.head || '#15131d', g = 'g' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const ex = p.look.extras || [];
  return <g>
    <defs><radialGradient id={g} cx="0.32" cy="0.28" r="0.75"><stop offset="0" stopColor="#ffffff" stopOpacity="0.11" /><stop offset="0.6" stopColor="#ffffff" stopOpacity="0" /></radialGradient></defs>
    {ex.includes('bun') && <g><circle cx={-44} cy={-62} r={27} fill={p.look.rim} transform="translate(-3,-3)" /><circle cx={-44} cy={-62} r={27} fill={hc} /><path d="M-60,-48 Q-44,-38 -28,-50" stroke={p.look.accent || '#ff6b8b'} strokeWidth={8} fill="none" strokeLinecap="round" /></g>}
    {ex.includes('ponytail') && <path d="M-60,-30 Q-112,-30 -102,20 Q-96,50 -80,40 Q-96,10 -62,-12 Z" fill={hc} />}
    <circle r={HEAD_R} cx={-5} cy={-4} fill={p.look.rim} />
    <circle r={HEAD_R} fill={hc} />
    <circle r={HEAD_R} fill={`url(#${g})`} />
    {ex.includes('cap') && <g><path d="M-74,-14 Q-70,-84 4,-82 Q70,-78 74,-14 Z" fill={p.look.accent || '#e8453c'} /><path d="M40,-18 Q96,-18 98,-4 L40,-6 Z" fill={shade(p.look.accent || '#e8453c', -0.25)} /></g>}
    <Face {...p} />
  </g>;
};

const Hood: React.FC<{ look: Look }> = ({ look }) => look.outfit === 'suit'
  ? <g><path d="M-30,-116 L0,-100 L30,-116 L22,-124 L-22,-124 Z" fill="#f6efe2" /></g>
  : <g><ellipse cx={-6} cy={-118} rx={50} ry={22} fill={shade(look.hoodie, -0.3)} /><ellipse cx={-4} cy={-116} rx={44} ry={16} fill={shade(look.hoodie, -0.5)} /></g>;

export const Char: React.FC<CharProps & { gt: number; lt: number }> = ({ id, look, x, y, s = 1, face = 1, pose = 'idle', exp = 'neutral', move, talk, holdF, holdB, shadow = true, o = 1, seed = 0, blur = 0, gt, lt }) => {
  const sd = seed || [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  let px = x, py = y;
  if (move && move.length) { const m = move; const xs: [number, number, any?][] = m.map((k) => [k.t, k.x, k.e || E.inOut]); px = kf(lt, xs as any); if (m.some((k) => k.y !== undefined)) py = kf(lt, m.map((k) => [k.t, k.y ?? y, k.e || E.inOut]) as any); }
  const ps = blend(POSES, BASE, pose as any, lt), ex0 = blend(EXPS, EXP0, exp as any, lt);
  const idle = 1 - Math.min(1, ps.walk + ps.run);
  const br = Math.sin((gt + sd) * 1.9) * ps.breath * idle, sway = Math.sin((gt + sd) * 0.8) * idle;
  const sp = talk ? speech(typeof talk === 'string' ? talk : id, gt) : { mo: 0, mw: 1 };
  const tr = talk ? clamp(1 - sp.mo * 0.6, 0.4, 1) : 1;
  const ex: Exp = { ...ex0, mw: ex0.mw * sp.mw * (talk && sp.mo > 0 ? 1 : 1), smile: ex0.smile * (talk ? 0.5 + 0.5 * tr : 1) };
  // walk and run cycle from the distance covered
  const ph = (px * face) / 150 * Math.PI, wk = ps.walk, rn = ps.run;
  const S = Math.sin(ph), C = Math.cos(ph), pose2: Pose = { ...ps };
  pose2.tF += wk * 27 * S + rn * 50 * S; pose2.tB += -wk * 27 * S - rn * 50 * S;
  pose2.kF += wk * 38 * Math.max(0, C) + rn * 100 * Math.max(0, C); pose2.kB += wk * 38 * Math.max(0, -C) + rn * 100 * Math.max(0, -C);
  pose2.aF += (-wk * 28 * S - rn * 66 * S) + rn * 0; pose2.aB += (wk * 28 * S + rn * 66 * S);
  pose2.bF += wk * 12 + rn * 78 * (1 - 0.2 * S); pose2.bB += wk * 12 + rn * 78 * (1 + 0.2 * S);
  pose2.lean += (wk + rn) * 0 + br * 0.5 + sway * 0.6;
  pose2.nod += br * 0.4;
  const hold = (b: string | undefined) => b;
  // the hip sits where the lower foot touches the ground (so a seated person sits and a walker never sinks)
  const foot = (t: number, k: number) => THIGH * Math.cos(t * RAD) + SHIN * Math.cos((t - k) * RAD);
  const gnd = clamp(1 - Math.abs(pose2.rot) / 40);
  const drop = (STAND - Math.max(foot(pose2.tF, pose2.kF), foot(pose2.tB, pose2.kB))) * gnd;
  const bob = rn * 16 * (1 - Math.abs(C)) + wk * 0;
  const hipX = px + pose2.x * face, hipY = py - STAND - SHOE + drop + pose2.y - bob;
  const hip: [number, number] = [0, 0], sh: [number, number] = [0, -104];
  const blink = blinkAmt(gt, sd);
  const hc = look.head || '#15131d';
  const dp: DP & { mo: number; mw: number; blink: number } = { id, look, ex, pose: pose2, gt, mo: sp.mo, mw: ex.mw, blink };
  const rotPivot = `rotate(${pose2.rot * 1})`;
  return <g opacity={o} style={blur ? { filter: `blur(${blur}px)` } : undefined}>
    {shadow && <ellipse cx={px} cy={py + 6} rx={74 * s} ry={13 * s} fill="#000" opacity={0.34 * (gnd * 0.7 + 0.3)} style={{ filter: 'blur(5px)' }} />}
    <g transform={`translate(${hipX},${hipY}) scale(${face * s},${s}) ${rotPivot}`}>
      <Arm sh={add([0, 0], rotXY(pose2.lean, [-8, -102]))} a={pose2.aB} b={pose2.bB} look={look} front={false} item={hold(holdB)} />
      <Leg hip={[-10, 4]} t={pose2.tB} k={pose2.kB} look={look} front={false} />
      <Leg hip={[10, 4]} t={pose2.tF} k={pose2.kF} look={look} front />
      <g transform={`rotate(${pose2.lean})`}>
        <Torso look={look} breath={br} />
        <Hood look={look} />
        <g transform={`translate(0,${-118 + br * 0.8}) rotate(${pose2.nod + sway * 0.8}) translate(0,${-HEAD_R + 4})`}><Head {...dp} /></g>
      </g>
      <Arm sh={add([0, 0], rotXY(pose2.lean, [8, -100]))} a={pose2.aF} b={pose2.bF} look={look} front item={hold(holdF)} />
    </g>
  </g>;
};
const rotXY = (deg: number, p: [number, number]): [number, number] => { const a = deg * RAD; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
export { HEAD_R, STAND };
