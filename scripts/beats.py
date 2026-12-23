"""beats.py : after voice.py. Opens room between parts, so a story can breathe. project.json "gap_all" (seconds added at every
part boundary, default 0.3) and "beats": {"9": 1.5} (extra seconds after that part). It cuts voice/voice.wav in the middle of the
pause between two parts, inserts silence, and moves every word time in remotion/src/timeline.json. Run it ONCE per voice.py run
(voice.py rebuilds both files). Also moves the end by "tail"."""
import json, subprocess, sys, numpy as np
cfg = json.load(open('project.json')); T = json.load(open('remotion/src/timeline.json'))
if T.get('beats_done'): raise SystemExit('beats already applied: run voice.py again first')
P = T['parts']; fps = 48000
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'voice/voice.wav', '-ar', str(fps), '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
off = T['intro']; ins = []   # (cut time in voice seconds, silence seconds)
gap = cfg.get('gap_all', .3); beats = {int(k): v for k, v in cfg.get('beats', {}).items()}
for i in range(len(P) - 1):
    cut = (P[i]['words'][-1]['e'] + P[i + 1]['words'][0]['s']) / 2 - off
    ins.append((cut, gap + beats.get(P[i]['n'], 0)))
out, prev, shift = [], 0, 0
for cut, sil in ins:
    out.append(a[int(prev * fps):int(cut * fps)]); out.append(np.zeros(int(sil * fps), np.float32)); prev = cut
out.append(a[int(prev * fps):])
b = np.concatenate(out)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(fps), '-ac', '1', '-i', '-', 'voice/voice.wav'], input=b.astype(np.float32).tobytes(), check=True)
cum = 0; cuts = [c for c, _ in ins]
for i, p in enumerate(P):
    for w in p['words']: w['s'] = round(w['s'] + cum, 3); w['e'] = round(w['e'] + cum, 3)
    p['start'] = p['words'][0]['s']; p['dur'] = round(p['words'][-1]['e'] - p['start'], 3)
    if i < len(ins): cum += ins[i][1]
T['end'] = round(T['intro'] + len(b) / fps + cfg.get('tail', 2.2), 3); T['beats_done'] = True
json.dump(T, open('remotion/src/timeline.json', 'w'), indent=1)
print(f'voice {len(b) / fps:.1f} s, video {T["end"]:.1f} s ({cum:.1f} s of room added)')
