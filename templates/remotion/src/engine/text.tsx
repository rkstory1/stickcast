// Big text hits and captions.
import React from 'react';
import { E, clamp, noise, useShot, W, H, PARTS } from './core';
import { BIG } from './fonts';

/** "TOO *SLOW.*" : words between *stars* are yellow (or `hi`). Slams in with a small overshoot and a shake. */
export const Hit: React.FC<{ text: string; x?: number; y?: number; size?: number; t0?: number; hi?: string; align?: 'left' | 'center' | 'right'; rot?: number; out?: number; stroke?: number; lineGap?: number; shake?: number }> =
  ({ text, x = 960, y = 540, size = 190, t0 = 0, hi = '#ffd23f', align = 'center', rot = -2, out, stroke = 14, lineGap = 0.95, shake = 1 }) => {
  const { lt } = useShot(), a = lt - t0; if (a < 0) return null;
  const s = a < 0.28 ? 0.6 + 0.4 * E.backBig(clamp(a / 0.28)) + 0.4 * (1 - E.out(clamp(a / 0.28))) * 0 : 1, o = out !== undefined ? 1 - clamp((lt - out) / 0.2) : 1;
  const sh = a < 0.5 ? noise(lt * 40, 2) * 9 * (1 - a * 2) * shake : 0;
  const lines = text.split('\n');
  return <div style={{ position: 'absolute', left: x - 1100, top: y - 400, width: 2200, height: 800, display: 'flex', alignItems: 'center', justifyContent: align === 'center' ? 'center' : align === 'left' ? 'flex-start' : 'flex-end', opacity: o,
    transform: `translate(${sh}px,${sh * 0.6}px) rotate(${rot}deg) scale(${s})`, fontFamily: BIG, fontWeight: 900, fontSize: size, lineHeight: lineGap, textAlign: align, color: '#fff', textTransform: 'uppercase', letterSpacing: -2, paddingLeft: align === 'left' ? 1100 - 0 : 0 }}>
    <div style={{ WebkitTextStroke: `${stroke}px #0a0614`, paintOrder: 'stroke fill', textShadow: '0 10px 30px rgba(0,0,0,.55)' }}>
      {lines.map((ln, i) => <div key={i}>{ln.split(/(\*[^*]+\*)/).map((p, k) => p.startsWith('*') ? <span key={k} style={{ color: hi }}>{p.slice(1, -1)}</span> : <span key={k}>{p}</span>)}</div>)}
    </div></div>;
};
/** small label: a pill or a caption line */
export const Tag: React.FC<{ text: string; x: number; y: number; bg?: string; color?: string; size?: number; t0?: number; out?: number }> = ({ text, x, y, bg = '#e53935', color = '#fff', size = 40, t0 = 0, out }) => {
  const { lt } = useShot(), a = lt - t0; if (a < 0) return null; const o = out !== undefined ? 1 - clamp((lt - out) / 0.2) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * E.back(clamp(a / 0.3))})`, opacity: clamp(a / 0.1) * o, background: bg, color, fontFamily: BIG, fontWeight: 800, fontSize: size, padding: `${size * 0.25}px ${size * 0.6}px`, borderRadius: size * 0.3, letterSpacing: 1, boxShadow: '0 8px 24px rgba(0,0,0,.4)', whiteSpace: 'nowrap' }}>{text}</div>;
};
/** karaoke captions from the spoken words (optional) */
export const Captions: React.FC<{ on?: boolean }> = ({ on = true }) => {
  const { gt } = useShot(); if (!on) return null;
  const p = PARTS.find((q) => gt >= q.start - 0.1 && gt <= q.start + q.dur + 0.4); if (!p) return null;
  const i = Math.max(0, p.words.findIndex((w) => gt <= w.e + 0.05)), idx = i < 0 ? p.words.length - 1 : i, from = Math.floor(idx / 6) * 6, ws = p.words.slice(from, from + 6);
  return <div style={{ position: 'absolute', left: 160, right: 160, bottom: 56, textAlign: 'center', fontFamily: BIG, fontWeight: 800, fontSize: 54, lineHeight: 1.2, color: '#fff', WebkitTextStroke: '9px #0a0614', paintOrder: 'stroke fill' }}>
    {ws.map((w, k) => <span key={k} style={{ color: from + k === idx ? '#ffd23f' : '#fff', marginRight: 14 }}>{w.t}</span>)}</div>;
};
