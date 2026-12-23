// The camera and the shot host. A set is a list of depth layers (far ... near). The camera (x, y of the world point at
// the middle of the screen, zoom z, roll) moves each layer by its depth, so near things slide past far things. Blur by
// depth gives the soft bokeh look. People stand on the plane d = 1.
import React, { useId } from 'react';
import { AbsoluteFill } from 'remotion';
import { E, Ease, ShotCtx, W, H, clamp, lerp, noise, useShot } from './core';
import { Char, CharProps } from './rig';
import { SETS, SetOut } from './sets';

export type Cam = { x?: number; y?: number; z?: number; rot?: number };
export type Grade = { tint?: string; tintO?: number; mode?: string; vig?: number; sat?: number; contrast?: number; bright?: number; grain?: number };
export type CharSpec = Omit<CharProps, 'gt' | 'lt'> & { d?: number };
export type ShotSpec = {
  at: number; set: string; setProps?: Record<string, any>;
  cam?: Cam | [Cam, Cam]; ease?: 'soft' | 'out' | 'lin' | 'in' | 'inOut' | 'whip'; shake?: number;
  chars?: CharSpec[]; back?: React.ReactNode; front?: React.ReactNode; over?: React.ReactNode; grade?: Grade;
  in?: 'cut' | 'whip' | 'fade' | 'zoom' | 'drop'; note?: string;
};
const EASES: Record<string, Ease> = { soft: E.soft, out: E.out, lin: E.lin, in: E.in, inOut: E.inOut, whip: E.whip };

const Layer: React.FC<{ d: number; cam: Required<Cam>; blur?: number; o?: number; children: React.ReactNode; sh: [number, number] }> = ({ d, cam, blur = 0, o = 1, children, sh }) => {
  const zl = 1 + (cam.z - 1) * d, cx = W / 2 + (cam.x - W / 2) * d, cy = H / 2 + (cam.y - H / 2) * d;
  return <div style={{ position: 'absolute', inset: 0, filter: blur ? `blur(${blur}px)` : undefined, opacity: o }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <g transform={`translate(${W / 2 + sh[0] * d},${H / 2 + sh[1] * d}) rotate(${cam.rot}) scale(${zl}) translate(${-cx},${-cy})`}>{children}</g></svg>
  </div>;
};

export const Grading: React.FC<{ g?: Grade }> = ({ g = {} }) => {
  const vid = 'v' + useId().replace(/[^a-zA-Z0-9]/g, ''), gid = 'n' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const { tint, tintO = 0.2, mode = 'soft-light', vig = 0.55, grain = 0.06 } = g;
  return <svg width={W} height={H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
    <defs>
      <radialGradient id={vid} cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05030c" stopOpacity={vig} /></radialGradient>
      <filter id={gid} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="4" /><feColorMatrix type="saturate" values="0" /></filter>
    </defs>
    {tint && <rect width={W} height={H} fill={tint} opacity={tintO} style={{ mixBlendMode: mode as any }} />}
    <rect width={W} height={H} fill={`url(#${vid})`} />
    {grain > 0 && <rect width={W} height={H} filter={`url(#${gid})`} opacity={grain} style={{ mixBlendMode: 'overlay' as any }} />}
  </svg>;
};

export const ShotView: React.FC<{ spec: ShotSpec; gt: number; lt: number; len: number }> = ({ spec, gt, lt, len }) => {
  const u = clamp(lt / Math.max(0.01, len));
  const [c0, c1] = Array.isArray(spec.cam) ? spec.cam : [spec.cam || {}, spec.cam || {}];
  const e = (EASES[spec.ease || 'soft'] || E.soft)(u);
  const cam: Required<Cam> = { x: lerp(c0.x ?? W / 2, c1.x ?? W / 2, e), y: lerp(c0.y ?? H / 2, c1.y ?? H / 2, e), z: lerp(c0.z ?? 1, c1.z ?? 1, e), rot: lerp(c0.rot ?? 0, c1.rot ?? 0, e) };
  const sk = spec.shake || 0, sh: [number, number] = [noise(lt * 7, 3) * sk * 5 + noise(lt * 0.7, 1) * 2.5, noise(lt * 7, 9) * sk * 5 + noise(lt * 0.8, 2) * 2];
  cam.rot += noise(lt * 6, 5) * sk * 0.35;
  const set: SetOut = (SETS[spec.set] || (() => { throw new Error('unknown set ' + spec.set); }))({ lt, gt, ...spec.setProps });
  const layers = [...set.layers].sort((a, b) => a.d - b.d);
  const chars = spec.chars || [];
  const byD: Record<number, CharSpec[]> = {}; chars.forEach((c) => { (byD[c.d ?? 1] ||= []).push(c); });
  const items: { d: number; blur?: number; o?: number; el: React.ReactNode; k: string }[] = layers.map((l, i) => ({ ...l, k: 'l' + i }));
  Object.entries(byD).forEach(([d, cs]) => items.push({ d: +d + (+d === 1 ? 0 : 0), blur: cs[0].blur, el: cs.map((c) => <Char key={c.id} {...c} gt={gt} lt={lt} blur={0} />), k: 'c' + d }));
  // order: layers with d <= 1 first, characters at d = 1 after the d = 1 layers, then nearer layers
  if (spec.back) items.push({ d: 1, el: spec.back, k: 'back' });
  if (spec.front) items.push({ d: 1, el: spec.front, k: 'front' });
  // within one depth: set layers, then `back` props (a chair), then people, then `front`
  const rank = (k: string) => (k === 'back' ? 1 : k.startsWith('c') ? 2 : k === 'front' ? 3 : 0);
  items.sort((a, b) => a.d - b.d || rank(a.k) - rank(b.k));
  const tr = spec.in || 'cut'; let wrap: React.CSSProperties = {};
  if (tr === 'whip') { const a = clamp(lt / 0.22); wrap = { transform: `translateX(${(1 - E.out5(a)) * 260}px)`, filter: `blur(${(1 - a) * 22}px)` }; }
  if (tr === 'zoom') { const a = clamp(lt / 0.3); wrap = { transform: `scale(${1 + (1 - E.out(a)) * 0.18})` }; }
  if (tr === 'fade') wrap = { opacity: clamp(lt / 0.35) };
  if (tr === 'drop') { const a = clamp(lt / 0.35); wrap = { transform: `translateY(${-(1 - E.out(a)) * 90}px)`, opacity: clamp(lt / 0.12) }; }
  const g = { ...(set.grade || {}), ...(spec.grade || {}) };
  const css = `${g.sat !== undefined ? `saturate(${g.sat}) ` : ''}${g.contrast !== undefined ? `contrast(${g.contrast}) ` : ''}${g.bright !== undefined ? `brightness(${g.bright})` : ''}`.trim();
  return <ShotCtx.Provider value={{ gt, lt, len, u, start: gt - lt }}>
    <AbsoluteFill style={{ background: set.bg || '#0b0a14', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, ...wrap }}>
        <div style={{ position: 'absolute', inset: 0, filter: css || undefined }}>
          {items.map((l) => <Layer key={l.k} d={l.d} cam={cam} blur={l.blur} o={l.o} sh={sh}>{l.el}</Layer>)}
          <Grading g={g} />
        </div>
        {spec.over}
      </div>
    </AbsoluteFill>
  </ShotCtx.Provider>;
};
