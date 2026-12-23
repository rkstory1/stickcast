// Insert cards, all drawn in code. Each is a screen-space overlay that animates from its own t0 (seconds into the shot):
//   FlipClock  Counter  Gauge (breaks)  Phone  Notes  News  Timeline  Split  Chart  Burst  TopDown  HandUp  Stamp
import React from 'react';
import { E, clamp, lerp, noise, rnd, useShot, W, H, kf } from './core';
import { BIG, HAND, NUM } from './fonts';
import { Glow, Shards, Sparks, Rings } from './fx';

const Box: React.FC<{ x: number; y: number; w: number; h: number; t0?: number; children: React.ReactNode; rot?: number; pop?: boolean; out?: number }> = ({ x, y, w, h, t0 = 0, children, rot = 0, pop = true, out }) => {
  const { lt } = useShot(), a = lt - t0; if (a < 0) return null; const s = pop ? 0.85 + 0.15 * E.back(clamp(a / 0.35)) : 1, o = clamp(a / 0.12) * (out !== undefined ? 1 - clamp((lt - out) / 0.2) : 1);
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `rotate(${rot}deg) scale(${s})` }}>{children}</div>;
};

/** split-flap clock: digits roll. value "21:0" style strings; each char flips when it changes between `from` and `to` */
const Flap: React.FC<{ ch: string; prev: string; p: number; w: number; h: number; col: string }> = ({ ch, prev, p, w, h, col }) => {
  const flip = ch !== prev && p > 0 && p < 1, a = flip ? p : 1;
  const face = (c: string, clip: 'top' | 'bot') => <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', clipPath: clip === 'top' ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)' }}>
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(#f6efdf,#e4dac6)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontWeight: 700, fontSize: h * 0.92, color: col }}>{c}</div></div>;
  return <div style={{ position: 'relative', width: w, height: h, perspective: 900 }}>
    {face(ch, 'top')}{face(flip ? prev : ch, 'bot')}
    {flip && a < 0.5 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: `rotateX(${-a * 180}deg)`, backfaceVisibility: 'hidden' }}>{face(prev, 'top')}</div>}
    {flip && a >= 0.5 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: `rotateX(${(1 - a) * 180}deg)` }}>{face(ch, 'bot')}</div>}
    <div style={{ position: 'absolute', left: 0, right: 0, top: h / 2 - 2, height: 4, background: '#2b2236' }} />
  </div>;
};
export const FlipClock: React.FC<{ x?: number; y?: number; from: string; to: string; t0?: number; dur?: number; s?: number; label?: string; col?: string; out?: number; steps?: number }> = ({ x = 960, y = 540, from, to, t0 = 0.2, dur = 2, s = 1, label, col = '#2a2233', out, steps = 8 }) => {
  const { lt } = useShot(), a = clamp((lt - t0) / dur), k = Math.floor(E.inOut(a) * steps) / steps, cur = (i: number) => (Math.round(lerp(+from.replace(/\D/g, ''), +to.replace(/\D/g, ''), k)) + '').padStart(from.replace(/\D/g, '').length, '0');
  const fd = from.replace(/\D/g, ''), td = to.replace(/\D/g, ''), n = Math.max(fd.length, td.length);
  const val = (kk: number) => (Math.round(lerp(+fd, +td, kk)) + '').padStart(n, '0');
  const stp = Math.floor(E.inOut(a) * steps), now = val(stp / steps), prev = val(Math.max(0, stp - 1) / steps), ph = clamp(E.inOut(a) * steps - stp) * 3;
  const fmt = (v: string) => { const o: string[] = []; const sep = from.match(/\D/g) || []; let si = 0; [...v].forEach((c, i) => { o.push(c); if (sep.length && i < v.length - 1 && from[from.indexOf(from.replace(/\D/g, '')[i], 0) + 1] && /\D/.test(from[(from.replace(/\d/g, '#').split('').findIndex((_, j) => j > 0 && 0) || 0)] || '')) { } }); return o; };
  const chars = (v: string) => { const out: string[] = []; let d = 0; for (const c of from) { if (/\d/.test(c)) out.push(v[d++] || '0'); else out.push(c); } return out; };
  const A = chars(now), B = chars(prev);
  return <Box x={x} y={y} w={1400 * s} h={420 * s} t0={t0 - 0.2} out={out}><div style={{ transform: `scale(${s})`, transformOrigin: '0 0', width: 1400, height: 420, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, background: '#3a2b4a', borderRadius: 40, boxShadow: '0 30px 80px rgba(0,0,0,.55)', border: '6px solid #5a4670' }}>
    {A.map((c, i) => /\d/.test(c) ? <Flap key={i} ch={c} prev={B[i]} p={ph / 3 >= 1 ? 1 : ph / 3} w={180} h={290} col={col} /> : <div key={i} style={{ fontFamily: NUM, fontWeight: 700, fontSize: 200, color: '#f6efdf', margin: '0 10px' }}>{c}</div>)}
    {label && <div style={{ position: 'absolute', bottom: 18, fontFamily: BIG, fontWeight: 800, fontSize: 40, color: '#cdb8e8', letterSpacing: 6 }}>{label}</div>}</div></Box>;
};
/** a big number that counts: money, hours, followers */
export const Counter: React.FC<{ x?: number; y?: number; from: number; to: number; t0?: number; dur?: number; prefix?: string; suffix?: string; size?: number; color?: string; label?: string; out?: number }> = ({ x = 960, y = 540, from, to, t0 = 0.2, dur = 2, prefix = '', suffix = '', size = 220, color = '#7cf2b0', label, out }) => {
  const { lt } = useShot(), a = E.out(clamp((lt - t0) / dur)), v = Math.round(lerp(from, to, a)), done = (lt - t0) / dur >= 1;
  return <Box x={x} y={y} w={1500} h={500} t0={t0 - 0.2} out={out}><div style={{ textAlign: 'center', fontFamily: NUM, fontWeight: 700, fontSize: size, color, textShadow: `0 0 50px ${color}88, 0 10px 0 #0a0614`, WebkitTextStroke: '8px #0a0614', paintOrder: 'stroke fill', transform: `scale(${done ? 1 + 0.03 * Math.sin((lt - t0 - dur) * 20) * Math.exp(-(lt - t0 - dur) * 6) : 1})` }}>{prefix}{v.toLocaleString('en-US')}{suffix}
    {label && <div style={{ fontFamily: BIG, fontWeight: 800, fontSize: 50, color: '#fff', letterSpacing: 6, WebkitTextStroke: '0', textShadow: 'none' }}>{label}</div>}</div></Box>;
};
/** a dial. The needle sweeps to `to` (0..1); past `breakAt` the needle snaps, the glass cracks, shards fly */
export const Gauge: React.FC<{ x?: number; y?: number; s?: number; t0?: number; label?: string; max?: number; marks?: number; to?: number; breakAt?: number; sweep?: number; unit?: string; out?: number; ticks?: string[] }> = ({ x = 960, y = 640, s = 1, t0 = 0.2, label = 'OUTPUT', to = 1.25, breakAt = 1.0, sweep = 2.2, ticks = ['0', '50', '100', '150', '200'], out }) => {
  const { lt } = useShot(), a = lt - t0, R = 330;
  const prog = E.inOut(clamp(a / sweep)) * to, br = prog >= breakAt, tb = t0 + sweep * (() => { let lo = 0, hi = 1; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (E.inOut(m) * to >= breakAt) hi = m; else lo = m; } return hi; })();
  const val = Math.min(prog, breakAt), ang = -180 + val * 180 * (1 / Math.max(1, to)) * (to / 1) * (1 / 1.0) * 0 + (-180 + 0) * 0 + (val / 1.25) * 180 * 0; // replaced below
  const A = (v: number) => Math.PI * (1 + v / 1.25);   // dial spans 0..1.25
  const since = lt - tb, snap = br ? Math.min(1, since / 0.5) : 0, shake = br && since < 0.45 ? noise(lt * 50, 3) * 8 * (1 - since / 0.45) : 0;
  const na = br ? A(breakAt) + snap * 0.7 : A(val);
  const pt = (v: number, r: number) => [Math.cos(A(v)) * r, Math.sin(A(v)) * r];
  const arc = (v0: number, v1: number, r: number) => { const p0 = pt(v0, r), p1 = pt(v1, r); return `M${p0[0]},${p0[1]} A${r},${r} 0 0 1 ${p1[0]},${p1[1]}`; };
  return <Box x={x} y={y} w={900 * s} h={620 * s} t0={t0 - 0.2} out={out}><svg width={900 * s} height={620 * s} viewBox="-450 -380 900 620" style={{ overflow: 'visible', transform: `translate(${shake}px,${shake * 0.5}px)` }}>
    <Glow x={0} y={20} r={560} ry={380} color={br ? '#ff5a3c' : '#4a7bff'} o={0.5} />
    <path d={`M-390,40 A390,390 0 0 1 390,40 L390,70 Q0,110 -390,70 Z`} fill="#2a2d44" /><path d={`M${-R - 30},20 A${R + 30},${R + 30} 0 0 1 ${R + 30},20 Z`} fill="#f6efdf" />
    <g strokeWidth={26} fill="none" strokeLinecap="butt"><path d={arc(0, 0.5, R - 30)} stroke="#46c76a" /><path d={arc(0.5, 0.9, R - 30)} stroke="#f7c93c" /><path d={arc(0.9, 1.25, R - 30)} stroke="#e8453c" /></g>
    {Array.from({ length: 11 }, (_, i) => { const v = i * 0.125, p = pt(v, R - 70), q = pt(v, R - 105); return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#1a1730" strokeWidth={i % 2 ? 4 : 8} />; })}
    {ticks.map((t, i) => { const p = pt(i * 0.3125, R - 150); return <text key={i} x={p[0]} y={p[1] + 10} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={32} fill="#1a1730">{t}</text>; })}
    <text x={0} y={-90} textAnchor="middle" fontFamily={BIG} fontWeight={900} fontSize={64} fill="#1a1730">{label}</text>
    {!br && <line x1={0} y1={0} x2={Math.cos(na) * (R - 40)} y2={Math.sin(na) * (R - 40)} stroke="#e8453c" strokeWidth={14} strokeLinecap="round" />}
    {br && <g><line x1={0} y1={0} x2={Math.cos(A(breakAt)) * (R - 40) * 0.45} y2={Math.sin(A(breakAt)) * (R - 40) * 0.45} stroke="#e8453c" strokeWidth={14} strokeLinecap="round" />
      <g transform={`translate(${Math.cos(A(breakAt)) * (R - 40) * 0.45 + snap * 140},${Math.sin(A(breakAt)) * (R - 40) * 0.45 - snap * 120 + 260 * snap * snap}) rotate(${snap * 540})`}><line x1={0} y1={0} x2={Math.cos(A(breakAt)) * (R - 40) * 0.55} y2={Math.sin(A(breakAt)) * (R - 40) * 0.55} stroke="#e8453c" strokeWidth={14} strokeLinecap="round" /></g>
      <g stroke="#fff" strokeWidth={3} opacity={clamp(since * 6)}>{[[0, 0, -200, -150], [0, 0, 120, -200], [0, 0, 250, -60], [-200, -150, -330, -90], [120, -200, 180, -300], [-90, -60, -260, 20]].map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} />)}</g></g>}
    <circle r={34} fill="#1a1730" />
    {br && <g transform={`translate(${s * 0},0)`}><Shards x={Math.cos(A(breakAt)) * 200} y={Math.sin(A(breakAt)) * 200} t0={tb} n={22} /><Sparks x={Math.cos(A(breakAt)) * 200} y={Math.sin(A(breakAt)) * 200} t0={tb} n={30} /><Rings x={0} y={0} t0={tb} r={500} /></g>}
  </svg></Box>;
};
export const Phone: React.FC<{ x?: number; y?: number; s?: number; t0?: number; rot?: number; msgs: { who: 'me' | 'them'; text: string; at: number }[]; title?: string; out?: number; time?: string; banner?: { text: string; at: number; app?: string } }> = ({ x = 960, y = 540, s = 1, t0 = 0, rot = 0, msgs, title = 'Mia', out, time = '3:04 AM', banner }) => {
  const { lt } = useShot(), a = lt - t0;
  return <Box x={x} y={y} w={470 * s} h={900 * s} t0={t0} rot={rot} out={out}><div style={{ transform: `scale(${s})`, transformOrigin: '0 0', width: 470, height: 900, borderRadius: 64, background: '#0d0c14', border: '9px solid #cfc8de', boxShadow: '0 40px 90px rgba(0,0,0,.6), 0 0 120px #7fd7ff55', position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', inset: 8, borderRadius: 54, background: 'linear-gradient(#1a1f3a,#101428)', overflow: 'hidden' }}>
      <div style={{ height: 130, background: '#232a52', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 14, fontFamily: BIG, fontWeight: 800, fontSize: 36, color: '#fff' }}>{title}</div>
      <div style={{ position: 'absolute', top: 14, left: 0, right: 0, textAlign: 'center', fontFamily: BIG, fontWeight: 700, fontSize: 24, color: '#cfd6ff' }}>{time}</div>
      <div style={{ padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>{msgs.filter((m) => lt >= m.at).map((m, i) => { const k = E.back(clamp((lt - m.at) / 0.3)); return <div key={i} style={{ alignSelf: m.who === 'me' ? 'flex-end' : 'flex-start', maxWidth: 330, padding: '16px 22px', borderRadius: 28, background: m.who === 'me' ? '#3b82f6' : '#3a3f66', color: '#fff', fontFamily: BIG, fontWeight: 600, fontSize: 30, lineHeight: 1.25, transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: m.who === 'me' ? 'right bottom' : 'left bottom', opacity: clamp((lt - m.at) / 0.1) }}>{m.text}</div>; })}</div>
      {banner && lt >= banner.at && <div style={{ position: 'absolute', left: 16, right: 16, top: 150 - (1 - E.out(clamp((lt - banner.at) / 0.3))) * 170, padding: '18px 22px', borderRadius: 26, background: '#f2f2f7', fontFamily: BIG, fontWeight: 700, fontSize: 28, color: '#111' }}>{banner.app && <div style={{ fontSize: 20, color: '#777', marginBottom: 4 }}>{banner.app}</div>}{banner.text}</div>}
    </div></div></Box>;
};
/** a sheet of handwriting: lines appear one after another, optional strike-through */
export const Notes: React.FC<{ x?: number; y?: number; w?: number; h?: number; rot?: number; t0?: number; lines: { text: string; at: number; strike?: number; color?: string }[]; title?: string; paper?: string; out?: number; size?: number }> = ({ x = 960, y = 540, w = 800, h = 760, rot = -3, t0 = 0, lines, title, paper = '#fbf3df', out, size = 64 }) => {
  const { lt } = useShot();
  return <Box x={x} y={y} w={w} h={h} t0={t0} rot={rot} out={out}><div style={{ width: w, height: h, background: paper, borderRadius: 14, boxShadow: '0 30px 70px rgba(0,0,0,.55)', padding: '44px 56px', backgroundImage: 'repeating-linear-gradient(transparent 0 85px, #9ec4e8 85px 87px)', boxSizing: 'border-box', position: 'relative' }}>
    {title && <div style={{ fontFamily: HAND, fontWeight: 600, fontSize: size * 1.25, color: '#c43b3b', marginBottom: 10 }}>{title}</div>}
    {lines.map((l, i) => { const p = clamp((lt - l.at) / 0.5), sp = l.strike !== undefined ? clamp((lt - l.strike) / 0.25) : 0; return <div key={i} style={{ position: 'relative', fontFamily: HAND, fontWeight: 600, fontSize: size, lineHeight: '86px', color: l.color || '#243a6b', clipPath: `inset(0 ${100 - p * 100}% 0 0)`, whiteSpace: 'nowrap' }}>{l.text}{sp > 0 && <div style={{ position: 'absolute', left: 0, top: 44, height: 7, width: `${sp * 100}%`, background: '#c43b3b' }} />}</div>; })}
  </div></Box>;
};
export const News: React.FC<{ x?: number; y?: number; w?: number; t0?: number; head: string; sub?: string; rot?: number; paper?: string; out?: number; paper2?: string }> = ({ x = 960, y = 540, w = 1100, t0 = 0, head, sub, rot = -4, out }) => {
  const { lt } = useShot(), a = lt - t0, spin = a < 0.4 ? (1 - E.out(a / 0.4)) * 360 : 0;
  return <Box x={x} y={y} w={w} h={760} t0={t0} rot={rot + spin} out={out} pop={false}><div style={{ width: w, height: 760, background: '#efe6d0', boxShadow: '0 30px 80px rgba(0,0,0,.6)', padding: 44, boxSizing: 'border-box', transform: `scale(${0.4 + 0.6 * E.out(clamp(a / 0.4))})` }}>
    <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 56, color: '#1b1b1b', textAlign: 'center', borderBottom: '5px double #1b1b1b', paddingBottom: 14, letterSpacing: 2 }}>THE DAILY HERALD</div>
    <div style={{ fontFamily: BIG, fontWeight: 900, fontSize: 92, lineHeight: 1.02, color: '#161616', marginTop: 28, textTransform: 'uppercase' }}>{head}</div>
    {sub && <div style={{ fontFamily: 'Georgia, serif', fontSize: 38, color: '#3a3a3a', marginTop: 20, lineHeight: 1.3 }}>{sub}</div>}
    <div style={{ display: 'flex', gap: 24, marginTop: 28 }}><div style={{ width: 360, height: 190, background: '#b9b09a' }} />{[0, 1].map((i) => <div key={i} style={{ flex: 1 }}>{[0, 1, 2, 3, 4, 5].map((j) => <div key={j} style={{ height: 10, background: '#8d8672', margin: '16px 0', width: `${70 + rnd(i * 9 + j) * 30}%` }} />)}</div>)}</div></div></Box>;
};
export const Timeline: React.FC<{ y?: number; t0?: number; events: { label: string; sub?: string; at: number; color?: string }[]; from?: string; to?: string; dur?: number; out?: number }> = ({ y = 540, t0 = 0, events, dur = 3, out }) => {
  const { lt } = useShot(), p = E.inOut(clamp((lt - t0) / dur)), o = out !== undefined ? 1 - clamp((lt - out) / 0.2) : 1, x0 = 200, x1 = 1720;
  return <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }} opacity={o}>
    <line x1={x0} y1={y} x2={x0 + (x1 - x0) * p} y2={y} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.18} />
    {events.map((e, i) => { const ex = x0 + (x1 - x0) * (i / Math.max(1, events.length - 1)), a = E.back(clamp((lt - e.at) / 0.4)), up = i % 2 === 0, c = e.color || '#ffd23f';
      return lt >= e.at ? <g key={i} transform={`translate(${ex},${y}) scale(${a})`}><circle r={26} fill={c} stroke="#0a0614" strokeWidth={8} /><line x1={0} y1={up ? -30 : 30} x2={0} y2={up ? -90 : 90} stroke={c} strokeWidth={6} />
        <text y={up ? -130 : 160} textAnchor="middle" fontFamily={BIG} fontWeight={900} fontSize={64} fill="#fff" stroke="#0a0614" strokeWidth={12} paintOrder="stroke">{e.label}</text>{e.sub && <text y={up ? -86 : 116} textAnchor="middle" fontFamily={BIG} fontWeight={700} fontSize={36} fill={c} stroke="#0a0614" strokeWidth={8} paintOrder="stroke">{e.sub}</text>}</g> : null; })}
    <circle cx={x0 + (x1 - x0) * p} cy={y} r={18} fill="#fff" /></svg>;
};
/** two panels with a divider that wipes in */
export const Split: React.FC<{ t0?: number; left: React.ReactNode; right: React.ReactNode; labelL: string; labelR: string; colL?: string; colR?: string; out?: number }> = ({ t0 = 0, left, right, labelL, labelR, colL = '#3b6bff', colR = '#ff7a3c', out }) => {
  const { lt } = useShot(), a = E.out(clamp((lt - t0) / 0.5)), o = out !== undefined ? 1 - clamp((lt - out) / 0.2) : 1;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 960, height: H, overflow: 'hidden', transform: `translateX(${(a - 1) * 960}px)` }}>{left}<div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 10px ${colL}` }} /></div>
    <div style={{ position: 'absolute', left: 960, top: 0, width: 960, height: H, overflow: 'hidden', transform: `translateX(${(1 - a) * 960}px)` }}><div style={{ position: 'absolute', left: -960, top: 0, width: W, height: H }}>{right}</div><div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 10px ${colR}` }} /></div>
    <div style={{ position: 'absolute', left: 955, top: 0, width: 10, height: H, background: '#fff', opacity: a }} />
    {[[labelL, 480, colL], [labelR, 1440, colR]].map(([t, px, c], i) => <div key={i} style={{ position: 'absolute', left: +px, top: 70, transform: 'translateX(-50%)', background: c as string, color: '#fff', fontFamily: BIG, fontWeight: 900, fontSize: 54, padding: '10px 34px', borderRadius: 18, opacity: clamp((lt - t0 - 0.3) / 0.2) }}>{t}</div>)}</div>;
};
/** bar chart: bars grow one after another, the last can be the hero colour */
export const Chart: React.FC<{ x?: number; y?: number; w?: number; h?: number; t0?: number; bars: { label: string; value: number; color?: string; text?: string }[]; max?: number; title?: string; out?: number }> = ({ x = 960, y = 540, w = 1300, h = 640, t0 = 0, bars, max, title, out }) => {
  const { lt } = useShot(), m = max ?? Math.max(...bars.map((b) => b.value)), bh = (h - 120) / bars.length;
  return <Box x={x} y={y} w={w} h={h} t0={t0} out={out}><div style={{ width: w, height: h, background: '#15162b', border: '6px solid #3a3d6e', borderRadius: 26, padding: '28px 40px', boxSizing: 'border-box', boxShadow: '0 30px 80px rgba(0,0,0,.55)' }}>
    {title && <div style={{ fontFamily: BIG, fontWeight: 900, fontSize: 46, color: '#ff6b6b', letterSpacing: 4, textAlign: 'center', marginBottom: 14 }}>{title}</div>}
    {bars.map((b, i) => { const p = E.out(clamp((lt - t0 - 0.3 - i * 0.22) / 0.7)); return <div key={i} style={{ display: 'flex', alignItems: 'center', height: bh, gap: 20 }}>
      <div style={{ width: 230, fontFamily: BIG, fontWeight: 800, fontSize: 36, color: '#dfe3ff', textAlign: 'right' }}>{b.label}</div>
      <div style={{ flex: 1, height: bh * 0.6, background: '#23254a', borderRadius: 10, position: 'relative' }}><div style={{ width: `${(b.value / m) * 100 * p}%`, height: '100%', background: b.color || '#e8453c', borderRadius: 10, boxShadow: `0 0 24px ${(b.color || '#e8453c')}88` }} /></div>
      <div style={{ width: 150, fontFamily: NUM, fontWeight: 700, fontSize: 44, color: '#fff', opacity: p }}>{b.text ?? b.value}</div></div>; })}</div></Box>;
};
/** comic speed lines from the centre with a flash behind; for a shock or a hit */
export const Burst: React.FC<{ t0?: number; color?: string; bg?: string; n?: number; out?: number; cx?: number; cy?: number }> = ({ t0 = 0, color = '#0a0614', bg = '#fff6e0', n = 54, out, cx = 960, cy = 540 }) => {
  const { lt } = useShot(), a = lt - t0; if (a < 0) return null; const o = out !== undefined ? 1 - clamp((lt - out) / 0.2) : 1, rot = a * 6;
  return <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }} opacity={o * clamp(a / 0.05)}><rect width={W} height={H} fill={bg} />
    {Array.from({ length: n }, (_, i) => { const ang = (i / n) * Math.PI * 2 + rot * 0.01, wdt = 0.03 + rnd(i) * 0.05, L = 2400; const p = (aa: number) => `${cx + Math.cos(aa) * L},${cy + Math.sin(aa) * L}`; return <polygon key={i} points={`${cx},${cy} ${p(ang - wdt)} ${p(ang + wdt)}`} fill={color} opacity={0.9} />; })}
    <circle cx={cx} cy={cy} r={170 + a * 12} fill={bg} /></svg>;
};
/** looking straight down at a desk: a hand, a phone, a notebook, a mug (a top-down insert) */
export const TopDown: React.FC<{ t0?: number; time?: string; out?: number; items?: ('phone' | 'mug' | 'book' | 'laptop' | 'keys')[]; surface?: string; hand?: boolean }> = ({ t0 = 0, time = '03:12', out, items = ['phone', 'mug', 'book'], surface = '#6a4a38', hand = true }) => {
  const { lt } = useShot(), a = clamp((lt - t0) / 0.5), o = out !== undefined ? 1 - clamp((lt - out) / 0.2) : 1;
  return <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }} opacity={o}>
    <defs><linearGradient id="td" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={surface} /><stop offset="1" stopColor="#2a1a22" /></linearGradient></defs><rect width={W} height={H} fill="url(#td)" />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={0} y1={i * 130} x2={W} y2={i * 130 + 30} stroke="#00000033" strokeWidth={3} />)}
    {items.includes('book') && <g transform="translate(300,520) rotate(-8)"><rect x={-190} y={-150} width={380} height={300} rx={10} fill="#f4eddc" /><rect x={-3} y={-150} width={6} height={300} fill="#c9bfa4" />{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-160} x2={-30} y1={-90 + i * 40} y2={-90 + i * 40} stroke="#8b8678" strokeWidth={4} />)}{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={30} x2={160 - rnd(i) * 40} y1={-90 + i * 40} y2={-90 + i * 40} stroke="#8b8678" strokeWidth={4} />)}</g>}
    {items.includes('mug') && <g transform="translate(1500,300)"><circle r={120} fill="#f4efe6" /><circle r={92} fill="#4a2a18" /><circle r={92} fill="none" stroke="#fff" strokeOpacity={0.15} strokeWidth={10} /><path d="M118,-20 q70,0 70,40 q0,40 -70,40" stroke="#f4efe6" strokeWidth={26} fill="none" /></g>}
    {items.includes('phone') && <g transform={`translate(${1130 + (1 - a) * 300},640) rotate(14)`}><rect x={-110} y={-200} width={220} height={400} rx={34} fill="#0d0c14" stroke="#cfc8de" strokeWidth={6} /><rect x={-96} y={-186} width={192} height={372} rx={24} fill="#1a2250" /><text y={20} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={76} fill="#7fd7ff">{time}</text><Glow x={0} y={0} r={360} color="#7fd7ff" o={0.35} /></g>}
    {items.includes('keys') && <g transform="translate(260,200)"><circle r={40} fill="none" stroke="#f1c45a" strokeWidth={10} /><rect x={30} y={-8} width={150} height={16} rx={6} fill="#f1c45a" /></g>}
    {hand && <g transform={`translate(${900 + (1 - E.out(a)) * -500},${760 + (1 - E.out(a)) * 300}) rotate(-24)`}><rect x={0} y={-60} width={420} height={120} rx={60} fill={'#f2b134'} /><circle cx={-6} cy={0} r={82} fill="#15131d" /><rect x={-40} y={-90} width={110} height={34} rx={17} fill="#15131d" transform="rotate(-20)" /><rect x={-50} y={-30} width={120} height={34} rx={17} fill="#15131d" transform="rotate(-6)" /><rect x={-50} y={26} width={110} height={34} rx={17} fill="#15131d" transform="rotate(10)" /></g>}
    <rect width={W} height={H} fill="none" /></svg>;
};
/** a huge close-up hand holding an object (the insert that makes a scene feel shot) */
export const HandUp: React.FC<{ t0?: number; item?: 'phone' | 'cup' | 'key' | 'alarm'; time?: string; bg?: string; color?: string; rim?: string; out?: number; text?: string }> = ({ t0 = 0, item = 'phone', time = '3:04', bg = '#241b55', color = '#f2b134', rim = '#7fd7ff', out, text }) => {
  const { lt } = useShot(), a = E.out(clamp((lt - t0) / 0.45)), o = out !== undefined ? 1 - clamp((lt - out) / 0.2) : 1, bob = Math.sin(lt * 2) * 6;
  return <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }} opacity={o}>
    <defs><radialGradient id="hg" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#4a3aa0" /><stop offset="1" stopColor={bg} /></radialGradient></defs><rect width={W} height={H} fill="url(#hg)" />
    <g transform={`translate(${960 + (1 - a) * 400},${900 - a * 40 + bob})`}>
      <path d="M-220,300 L-160,-40 L160,-40 L220,300 Z" fill={color} /><path d="M-160,-40 L-120,-40 L-176,300 L-220,300 Z" fill={rim} opacity={0.0} />
      <g transform="translate(-6,-6)" opacity={0.9}><path d="M-170,-30 L-150,300" stroke={rim} strokeWidth={8} /></g>
      {item === 'phone' && <g transform="translate(0,-330) rotate(-6)"><rect x={-200} y={-310} width={400} height={640} rx={56} fill="#0d0c14" stroke="#cfc8de" strokeWidth={10} /><rect x={-182} y={-292} width={364} height={604} rx={42} fill="#14204e" /><text y={-30} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={150} fill="#7fd7ff">{time}</text><text y={50} textAnchor="middle" fontFamily={BIG} fontWeight={700} fontSize={38} fill="#cfd6ff">{text ?? '1 new message'}</text><Glow x={0} y={0} r={520} color="#7fd7ff" o={0.4} /></g>}
      {item === 'cup' && <g transform="translate(0,-300)"><path d="M-130,-220 L130,-220 L96,240 L-96,240 Z" fill="#f2efe8" /><rect x={-146} y={-270} width={292} height={64} rx={24} fill="#3a2a22" /><rect x={-110} y={-30} width={220} height={150} fill="#e08a46" /></g>}
      {item === 'alarm' && <g transform="translate(0,-340)"><circle r={230} fill="#e8453c" /><circle r={190} fill="#fbf6e9" /><text y={34} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={130} fill="#161616">{time}</text><circle cx={-150} cy={-210} r={60} fill="#c0332b" /><circle cx={150} cy={-210} r={60} fill="#c0332b" /></g>}
      <circle cx={-6} cy={-6} r={0} />
      <g fill="#15131d"><circle cx={0} cy={-40} r={150} /><rect x={-150} y={-190} width={64} height={190} rx={32} transform="rotate(-8 -118 -100)" /><rect x={-70} y={-230} width={64} height={220} rx={32} /><rect x={10} y={-230} width={64} height={220} rx={32} /><rect x={90} y={-200} width={64} height={190} rx={32} transform="rotate(8 120 -100)" /><rect x={-210} y={-80} width={150} height={60} rx={30} transform="rotate(-24 -140 -50)" /></g></g></svg>;
};
/** a ringed stamp or sticker: "DAY 9", "FIRED", "PAID" */
export const Stamp: React.FC<{ text: string; x?: number; y?: number; t0?: number; color?: string; size?: number; rot?: number; out?: number }> = ({ text, x = 960, y = 540, t0 = 0, color = '#ff4a5e', size = 150, rot = -8, out }) => {
  const { lt } = useShot(), a = lt - t0; if (a < 0) return null; const k = a < 0.2 ? 2 - E.out(a / 0.2) : 1, o = out !== undefined ? 1 - clamp((lt - out) / 0.2) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${k})`, border: `${size * 0.1}px solid ${color}`, borderRadius: size * 0.2, padding: `${size * 0.08}px ${size * 0.3}px`, fontFamily: BIG, fontWeight: 900, fontSize: size, color, opacity: o * clamp(a / 0.06) * 0.95, letterSpacing: 4, textShadow: '0 0 30px ' + color + '66', whiteSpace: 'nowrap', background: '#0a061488' }}>{text}</div>;
};
