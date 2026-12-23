"""music.py -> music/score.wav : our own score, made from sine waves and noise on this computer (no licence, nothing downloaded).
It follows the story: calm, driving, a peak, a hush, a warm ending. project.json "music_map" says which part starts each mood:
  "music_map": {"calm": 1, "drive": 6, "peak": 9, "hush": 11, "warm": 16}      (a mood that is left out is skipped)
Then set "music": "music/score.wav" and "music_lufs": -22 in project.json. mix.py ducks it under the voice."""
import json, os, wave
import numpy as np
SR = 48000
cfg = json.load(open('project.json')); TL = json.load(open('remotion/src/timeline.json')); END = TL['end']
P = {p['n']: p for p in TL['parts']}
MAP = cfg.get('music_map', {'calm': 1, 'drive': 6, 'peak': 9, 'hush': 11, 'warm': 16})
BPM = cfg.get('bpm', 84); B = 60 / BPM; BAR = 4 * B
mark = sorted((P[n]['start'] - 0.4, k) for k, n in MAP.items() if n in P)
mood_at = lambda t: next((k for s, k in reversed(mark) if t >= s), mark[0][1])
n = int(END * SR); L = np.zeros(n); R = np.zeros(n)
rng = np.random.default_rng(7)
NOTE = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def tone(f, d, kind='pluck'):
    t = np.arange(int(d * SR)) / SR
    if kind == 'pluck':
        y = sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t / dd) * a for m, dd, a in ((1, 1.1, 1), (2, 0.5, .3), (3.01, 0.22, .12), (4.2, 0.07, .06))) * np.minimum(1, t / 0.004)
    elif kind == 'pad':
        y = sum(np.sin(2 * np.pi * f * (1 + dt) * t + p) for dt, p in ((0, 0), (.004, 1.3), (-.004, 2.1), (.0, 0.7))) / 4
        y += 0.35 * np.sin(2 * np.pi * f * 2 * t) / 2
        y *= np.minimum(1, t / (d * .35)) * np.minimum(1, (d - t) / (d * .35))
    else:   # sub bass
        y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35) * np.minimum(1, t / 0.006) + .25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / .12)
    return y
def put(at, y, g=1.0, pan=.5):
    i = int(at * SR)
    if i < 0 or i >= n: return
    y = y[:n - i]; L[i:i + len(y)] += y * g * (1 - pan) * 1.4; R[i:i + len(y)] += y * g * pan * 1.4
# chords (midi roots) per mood: Am F C G (calm), Am F C Em (drive), Am Am F G (peak), Am F (hush), C G Am F (warm)
PROG = {'calm': [57, 53, 48, 55], 'drive': [57, 53, 48, 52], 'peak': [57, 57, 53, 55], 'hush': [57, 53, 57, 53], 'warm': [48, 55, 57, 53]}
MAJ = {'warm'}
bar = 0; t = 0.0
while t < END:
    mood = mood_at(t); root = PROG[mood][bar % 4]; third = 4 if mood in MAJ or root in (48, 53, 55) else 3
    ch = [root + 12, root + 12 + third, root + 12 + 7]
    lvl = {'calm': .55, 'drive': .8, 'peak': 1.0, 'hush': .35, 'warm': .9}[mood]
    for k, m in enumerate(ch): put(t, tone(NOTE(m), BAR * 1.15, 'pad'), .16 * lvl, .3 + k * .2)
    # slow plucked arpeggio, higher in the warm mood
    steps = 8 if mood in ('drive', 'peak') else 4 if mood != 'hush' else 2
    for s in range(steps):
        a = t + s * BAR / steps; m = ch[(s * 2 + bar) % 3] + (12 if mood == 'warm' else 0) + (12 if s % 2 else 0)
        put(a, tone(NOTE(m + 12), 1.8), .14 * lvl * (.6 + .4 * (s % 2)), .35 + .3 * (s % 3) / 2)
    if mood in ('drive', 'peak', 'warm'):
        for q in range(4):    # soft pulse
            put(t + q * B, tone(NOTE(root - 12), 0.8, 'sub'), .5 * lvl * (1.0 if q % 2 == 0 else .55), .5)
        if mood != 'warm':
            for q in range(8):
                a = t + q * B / 2; y = rng.standard_normal(int(.05 * SR)) * np.exp(-np.arange(int(.05 * SR)) / SR / .012)
                put(a, y, .05 * lvl * (1.6 if q % 2 else 1), .6 if q % 2 else .4)
    if mood == 'hush' and bar % 2 == 0: put(t + B, tone(NOTE(root + 31), 3.5), .12, .5)
    bar += 1; t += BAR
# a riser into the peak and a drop out of it
if 'peak' in MAP.values() or True:
    for s, k in mark:
        if k == 'peak':
            d = 2.4; a = max(0, s - d); y = rng.standard_normal(int(d * SR)); f = np.fft.rfft(y); fr = np.fft.rfftfreq(len(y), 1 / SR); y = np.fft.irfft(f / (1 + (300 / np.maximum(fr, 1)) ** 2 * 0 + (fr / 3500) ** 2), len(y))
            put(a, y * (np.arange(len(y)) / len(y)) ** 3 * .35, 1, .5)
# a warm reverb: a short decaying noise tail
ir = rng.standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR / .5); ir[0] = 0
def rev(x):
    N = 1 << int(np.ceil(np.log2(len(x) + len(ir)))); return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:len(x)] * 0.035
wl, wr = L + rev(L), R + rev(R)
m = max(np.abs(wl).max(), np.abs(wr).max()) + 1e-9
os.makedirs('music', exist_ok=True)
with wave.open('music/score.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.stack([wl, wr], 1) / m * .8 * 32767).astype('<i2').tobytes())
print(f'music/score.wav {END:.1f} s, moods: ' + ', '.join(f'{k}@{s:.0f}s' for s, k in mark))
