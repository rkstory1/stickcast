"""voice.py [audio file(s)] [--fit SECONDS] -> voice/voice.wav + remotion/src/timeline.json (every word with its time).
Takes the user's own recording or any text-to-speech audio: ONE file with the whole script, or one file per part
(voice/orig/T01.mp3, T02.mp3 ... one per take, from script2tts.py). With no argument it looks in voice/orig/. The audio itself is not changed unless you pass
--fit: then long pauses are shortened and the voice is sped up (15% at most) toward a video of that many seconds.
Words are found with faster-whisper on this computer, then matched to the script's own spelling, so captions and
every cue('...') read like the script. Prints what did not match, to spot a misread line.
Whisper often starts a word inside the pause before it, so every start that falls in a silence is moved to where the voice
begins again. Words Whisper missed are placed on the voice it did not explain, and listed: check those by hand. To set a
time yourself, put it in project.json, part:word:which (which counts from 0), in seconds of the video: "times": {"8:tick:1": 35.19}
MODEL=small.en by default; for another language set MODEL=large-v3-turbo and WLANG=hi / es / ..."""
import sys, os, re, json, glob, difflib, subprocess
import numpy as np

AUDIO = ('.mp3', '.wav', '.m4a', '.aac', '.flac', '.ogg')
argv = sys.argv[1:]; fit = None
if '--fit' in argv:
    i = argv.index('--fit'); fit = float(argv[i + 1]); del argv[i:i + 2]
files = argv or sorted(f for f in glob.glob('voice/orig/*') if f.lower().endswith(AUDIO))
if not files: raise SystemExit('no audio: put the voice in voice/orig/ or pass the file path')
s = open('script.md').read()
blocks3 = re.findall(r'### (\d+) (\w+) \| [^\n]*\n```\n(.*?)\n```', s, re.S)
blocks = [(n, b) for n, sp, b in blocks3]; SPK = {int(n): sp.lower() for n, sp, b in blocks3}
if not blocks: raise SystemExit('script.md: every part needs "### NN Title" and a fenced block under it')
parts = [(int(n), re.sub(r'\[[a-z ]+\]\s*', '', b).split()) for n, b in blocks]
cfg = json.load(open('project.json'))
json.dump({k: cfg[k] for k in ('title', 'handle', 'captions') if k in cfg}, open('remotion/src/conf.json', 'w'), indent=1)   # the title and handle on screen
INTRO, TAIL = cfg.get('intro', 0.15), cfg.get('tail', 1.4)
os.makedirs('voice', exist_ok=True)
ins = sum((['-i', f] for f in files), [])
flt = ''.join(f'[{i}:a]aresample=48000,aformat=channel_layouts=mono,apad=pad_dur={0.25 if i < len(files) - 1 else 0}[a{i}];' for i in range(len(files)))
flt += ''.join(f'[a{i}]' for i in range(len(files))) + f'concat=n={len(files)}:v=0:a=1[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', flt, '-map', '[o]', 'voice/voice.wav'], check=True)
if fit:
    def length(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, check=True).stdout)
    def filt(af, out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voice/voice.wav', '-af', af, out], check=True); os.replace(out, 'voice/voice.wav')
    was = length('voice/voice.wav')
    filt('silenceremove=stop_periods=-1:stop_duration=0.35:stop_threshold=-45dB:stop_silence=0.3', 'voice/fit.wav')
    want = max(1.0, fit - INTRO - TAIL)
    tempo = min(1.15, max(1.0, length('voice/voice.wav') / want))
    if tempo > 1.005: filt(f'atempo={tempo:.3f}', 'voice/fit.wav')
    now = length('voice/voice.wav')
    print(f'fit: voice {was:.1f} s -> {now:.1f} s (tempo {tempo:.2f})' + (f'; still over the target, cut about {now - want:.0f} s of script' if now > want + 1.5 else ''))
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'voice/voice.wav', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
dur = len(a) / 16000
from faster_whisper import WhisperModel
m = WhisperModel(os.environ.get('MODEL', 'small.en'), device='cpu', compute_type='int8')
segs, _ = m.transcribe(a, word_timestamps=True, beam_size=5, language=os.environ.get('WLANG') or None)
ww = [{'text': w.word.strip(), 'start': w.start, 'end': w.end} for g in segs for w in g.words if w.end > w.start]
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
sw = [w for _, ws in parts for w in ws]
A, B = [norm(w) for w in sw], [norm(w['text']) for w in ww]
out = [None] * len(sw)
# where the voice is silent: 10 ms steps that are 28 dB under the loud speech, for 0.18 s or more
hop = 160; fr = a[:len(a) // hop * hop].reshape(-1, hop); db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-7)
low = np.convolve(db < np.percentile(db, 90) - 28, np.ones(3) / 3, 'same') > .5; quiet, k0 = [], None
for k, q in enumerate(list(low) + [False]):
    if q and k0 is None: k0 = k
    if not q and k0 is not None:
        if (k - k0) * .01 >= .18: quiet.append((round(k0 * .01, 3), round(k * .01, 3)))
        k0 = None
def voiced(a0, b0):
    """the parts of a0..b0 where somebody speaks"""
    r, x = [], a0
    for p, q in quiet:
        if q <= x or p >= b0: continue
        if p - x > .06: r.append((x, p))
        x = max(x, q)
    if b0 - x > .06: r.append((x, b0))
    return r
sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
bad = []
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for q in range(i2 - i1): out[i1 + q] = (ww[j1 + q]['start'], ww[j1 + q]['end'])
    else: bad.append((' '.join(sw[i1:i2]), ' '.join(w['text'] for w in ww[j1:j2])))
# a start inside a pause moves to the end of the pause
moved = 0
for q, v in enumerate(out):
    hit = v and next((z for z in quiet if z[0] - (.2 if q and sw[q - 1][-1] in '.?!,;:' and v[1] > z[1] + .06 else .02) <= v[0] < z[1] - .03), None)
    if hit: moved += 1; out[q] = (hit[1] - .02, max(v[1], hit[1] + .1))
missed, unsure = [], []
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal' or i2 == i1: continue
    gone = [q for q in range(i1, i2) if j2 == j1]
    if gone:   # one of "Tick. Tick. Tick." was missed: nobody knows which, so time the whole run again
        while i1 and A[i1 - 1] == A[i1]: i1 -= 1
        while i2 < len(A) and A[i2] == A[i2 - 1]: i2 += 1
    a0 = float(out[i1 - 1][1]) if i1 else 0
    b0 = out[i2][0] if i2 < len(out) and out[i2] else (ww[j2 - 1]['end'] if j2 > j1 else min(dur, a0 + .3 * (i2 - i1)))
    if j2 > j1 and i1: a0 = max(a0, min(ww[j1]['start'], b0 - .1))
    v = voiced(a0, b0) or [(a0, max(b0, a0 + .1 * (i2 - i1)))]
    if gone and i1 and len(v) > 1 and v[0][0] == a0 and (v[0][1] - a0 < .2 or sw[i1 - 1][-1] in '.?!,;:'): v = v[1:]   # the last bit of the word before
    if gone: missed += gone
    if gone and not voiced(a0, b0): unsure += gone
    if len(v) == i2 - i1:   # as many bursts of voice as words: one each
        for q, z in enumerate(v): out[i1 + q] = z
        continue
    weights = [len(norm(w)) + 2 for w in sw[i1:i2]]; total = sum(z[1] - z[0] for z in v)
    def on(u, end):   # u seconds of voice into the gap -> time
        for p, q in v:
            if u < q - p or (end and u <= q - p + 1e-6): return p + u
            u -= q - p
        return v[-1][1]
    t = 0
    for q, wt in enumerate(weights):
        st = total * wt / sum(weights); out[i1 + q] = (on(t, False), on(t + st, True)); t += st
hand = {}
for key, sec in cfg.get('times', {}).items():
    n, w, k = (key.split(':') + ['0'])[:3]; at0 = sum(len(ws) for m, ws in parts if m < int(n)); ws = dict(parts)[int(n)]
    hits = [at0 + q for q, x in enumerate(ws) if norm(x) == norm(w)]
    if int(k) >= len(hits): raise SystemExit(f'project.json times: part {n} has no "{w}" number {k}')
    q = hits[int(k)]; hand[q] = 1; out[q] = (sec - INTRO, max(sec - INTRO + .15, out[q][1]))
for q in range(1, len(out)):   # always rising, never on top of each other
    if out[q][0] <= out[q - 1][0]: out[q] = (out[q - 1][0] + .06, max(out[q][1], out[q - 1][0] + .12))
    if out[q - 1][1] > out[q][0]: out[q - 1] = (out[q - 1][0], out[q][0])
tl, i = [], 0
for n, ws in parts:
    words = [{'w': norm(w), 't': w, 's': round(INTRO + out[i + k][0], 3), 'e': round(INTRO + out[i + k][1], 3)} for k, w in enumerate(ws)]
    i += len(ws)
    tl.append({'n': n, 'speaker': SPK[n], 'start': words[0]['s'], 'dur': round(words[-1]['e'] - words[0]['s'], 3), 'words': words})
end = round(INTRO + dur + TAIL, 3)
json.dump({'fps': 30, 'intro': INTRO, 'end': end, 'estimated': False, 'parts': tl}, open('remotion/src/timeline.json', 'w'), indent=1)
matched = sum(x == 'equal' and (i2 - i1) or 0 for x, i1, i2, j1, j2 in sm.get_opcodes())
print(f'voice {dur:.1f} s, video {end:.1f} s; {matched}/{len(sw)} words heard exactly as written')
for x, y in bad: print(f'  script "{x}"  heard "{y}"')
if moved: print(f'{moved} word starts moved out of a pause to where the voice begins')
flat = [(p['n'], w) for p in tl for w in p['words']]
if missed:
    print('WARNING: Whisper did not hear these words, their times are worked out from the sound. Look at the shot on each one:')
    for q in missed:
        if q not in hand: print(f'  part {flat[q][0]} "{flat[q][1]["t"]}" at {flat[q][1]["s"]:.2f} s' + ('  <- no voice found here: listen, then set it in project.json "times"' if q in unsure else ''))
