// node shots.mjs [scale] [outdir] [frac]  -> one still per shot (default at 55% of the shot) in out/shots, named by shot number.
// Used to look at every shot in the film at full size before a render. Needs a finished timeline.json.
import { build } from 'esbuild';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';
import path from 'path';
const require = createRequire(import.meta.url);
const scale = process.argv[2] || '0.5', out = process.argv[3] || 'out/shots', frac = +(process.argv[4] || 0.55);
const fail = (e) => { const errs = e.errors || []; if (errs.length) for (const x of errs.slice(0, 5)) console.error(`ERROR ${x.location ? x.location.file + ':' + x.location.line + ':' + x.location.column : ''} ${x.text}${x.location ? '\n    ' + x.location.lineText.trim().slice(0, 160) : ''}`); else console.error('ERROR in the film: ' + (e && e.message || e) + '\n  Run  python3 ../checkcues.py  first: most of these are a cue word the voice does not have. Then open src/film/Video.tsx and look for that word.'); process.exit(1); };
const r = await build({ entryPoints: ['src/film/Video.tsx'], bundle: true, platform: 'node', format: 'cjs', write: false, jsx: 'automatic', loader: { '.json': 'json' }, external: ['react', 'react/jsx-runtime', 'remotion', '@remotion/*'], logLevel: 'silent' }).catch(fail);
const m = { exports: {} }; try { new Function('module', 'exports', 'require', r.outputFiles[0].text)(m, m.exports, (n) => n.startsWith('@remotion/google-fonts') ? { loadFont: () => ({ fontFamily: 'x' }) } : n.startsWith('remotion') || n.startsWith('@remotion') ? new Proxy({}, { get: () => () => null }) : require(n)); } catch (e) { fail(e); }
const shots = [...m.exports.SHOTS].sort((a, b) => a.at - b.at), end = require(path.resolve('src/timeline.json')).end;
const ts = shots.map((s, i) => { const nx = i + 1 < shots.length ? shots[i + 1].at : end; return +(s.at + Math.min(nx - s.at, 4) * frac).toFixed(2); });
import { writeFileSync, mkdirSync } from 'fs'; mkdirSync('out', { recursive: true }); writeFileSync('out/shots.json', JSON.stringify(shots.map((x) => ({ at: +x.at.toFixed(3), in: x.in || 'cut', set: x.set, note: x.note || '' }))));
console.log(shots.length, 'shots'); console.log(JSON.stringify(shots.map((s, i) => [i, s.at, ts[i]])));
if (process.env.JSON_ONLY) process.exit(0);
execFileSync('node', ['stills.mjs', process.env.ID || 'Video', scale, out, ...ts.map(String)], { stdio: 'inherit' });
