// node render.mjs [scale] -> out/master-<scale>x.mp4 (muted; finish.sh puts the sound on). scale 1 = 1080p, 2 = 4K.
// Renders segments of SEG frames (default 450 = 15 s), each in a fresh browser with Remotion's own headless shell
// (never the installed Chrome: it drops layers on single frames). Every segment is scanned with ../flicker.py and rendered
// again when it has a one-frame flash. A finished segment is kept, so a stopped render goes on where it stopped (just run it again).
// Start it with:  nohup caffeinate -d node render.mjs 1 > render.log 2>&1 &
// Env: CONC (parallel frames, 3; use 2 when the Mac is busy)  SEG  TRIES (3)  RANGES="a-b,c-d" only these frame ranges  FRESH=1 start over
//      BROWSER=/path only if the headless shell will not start  ID=Video
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'fs';
import path from 'path';
const scale = +(process.argv[2] || 1), SEG = +(process.env.SEG || 450), ID = process.env.ID || 'Video';
const dir = `out/seg-${scale}x`; if (process.env.FRESH) rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const pad = (n) => String(n).padStart(5, '0'), PY = process.env.PY || path.resolve('../py');
const flashes = (f) => +execFileSync(PY, ['../flicker.py', f]).toString().match(/(\d+) flashes/)[1];
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const bx = process.env.BROWSER ? { browserExecutable: process.env.BROWSER } : {}, to = { timeoutInMilliseconds: 240000 };
const composition = await selectComposition({ serveUrl, id: ID, ...bx, ...to });
const total = composition.durationInFrames; let segs = [];
if (process.env.RANGES) segs = process.env.RANGES.split(',').map((r) => r.split('-').map(Number));
else for (let s = 0; s < total; s += SEG) segs.push([s, Math.min(s + SEG, total) - 1]);
const t0 = Date.now();
for (const [s, e] of segs) {
  const f = `${dir}/s${pad(s)}-${pad(e)}.mp4`, mark = f.replace('.mp4', '.flashes');
  if (existsSync(f) && existsSync(mark)) continue;
  let best = Infinity;
  for (let t = 0; t < +(process.env.TRIES || 3) && best > 0; t++) {
    const tmp = f.replace('.mp4', '.try.mp4');
    try { await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: tmp, frameRange: [s, e], scale, crf: scale === 1 ? 14 : 17, x264Preset: scale === 1 ? 'slow' : 'medium', muted: true, concurrency: +(process.env.CONC || 3), logLevel: 'error', overwrite: true, ...bx, ...to }); }
    catch (err) { console.log(`frames ${s}-${e} try ${t + 1} failed: ${String(err).slice(0, 160)}`); continue; }
    const n = flashes(tmp); console.log(`frames ${s}-${e} try ${t + 1}: ${n} flashes  ${((Date.now() - t0) / 60000).toFixed(1)} min`);
    const same = n === best;
    if (n < best) { best = n; renameSync(tmp, f); } else rmSync(tmp);
    if (same) { console.log(`  same count twice: a counting number or a sudden event, not a browser flash. Look at the frames, then go on.`); break; }
  }
  if (best < Infinity) writeFileSync(mark, String(best));
}
if (process.env.RANGES) process.exit(0);
const files = segs.map(([s, e]) => `${dir}/s${pad(s)}-${pad(e)}.mp4`);
if (!files.every(existsSync)) { console.log('some segments failed: run the same command again'); process.exit(1); }
writeFileSync(`out/segs-${scale}x.txt`, files.map((f) => `file '${path.resolve(f)}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `out/segs-${scale}x.txt`, '-c', 'copy', `out/master-${scale}x.mp4`], { stdio: 'inherit' });
const bad = segs.filter(([s, e]) => +readFileSync(`${dir}/s${pad(s)}-${pad(e)}.flashes`, 'utf8'));
console.log('done', `out/master-${scale}x.mp4`, `${((Date.now() - t0) / 60000).toFixed(1)} min`, bad.length ? `segments still with flashes: ${JSON.stringify(bad)}` : 'all segments clean');
