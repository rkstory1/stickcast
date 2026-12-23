"""sfx.py -> sfx/*.wav: every sound effect and ambience, made from noise and sine waves on this computer, so nothing
is borrowed from anyone and nothing needs a download. mix.py calls it by itself. Run it alone to hear them.
Beds (looped under a stretch of the film): street boil night tune rain wind sea surf water room
  (tune = a slow plucked melody, also made here, so a film has quiet music without a licence)
One-shots (stickcast adds glass buzz knock flap alarm zap): clink coin pencil shutter steps bird paper pour lid whoosh thunder hit wood creak splash stamp pop tick chime hammer gull bell rise"""
import os, wave
import numpy as np

SR = 48000

def noise(n, seed): return np.random.default_rng(seed).standard_normal(n)
def band(x, lo=20, hi=20000, tilt=0.0):
    """keep lo..hi Hz with soft edges; tilt -0.5 = pink, -1 = brown"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); f[0] = f[1]
    m = 1 / (1 + (lo / f) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m * (f / 1000) ** tilt, len(x))
def tm(d): return np.arange(int(d * SR)) / SR
def env(t, a, d): return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
def lfo(t, rate, seed):
    """slow random swell 0..1"""
    r = np.random.default_rng(seed); k = int(t[-1] * rate) + 3
    return np.interp(t * rate, np.arange(k), r.random(k))
def sine(f, t): return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR)
def stereo(l, r=None):
    r = l if r is None else r
    return np.stack([l, r], 1)

def pluck(f, t):
    return sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t / d) * a for m, d, a in ((1, 0.9, 1), (2, 0.45, 0.35), (3.01, 0.2, 0.16), (5.4, 0.06, 0.1))) * np.minimum(1, t / 0.004)
def chirps(n, s, count, lo, hi):
    x = np.zeros(n); r = np.random.default_rng(s + 40)
    for _ in range(count):
        at = int(r.random() * (n - SR)); f0 = lo + r.random() * (hi - lo); g = 0.3 + r.random() * 0.7
        for k in range(int(2 + r.random() * 4)):
            u = np.arange(int(0.07 * SR)) / (0.07 * SR); a = at + int(k * 0.11 * SR)
            y = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.25 * np.sin(u * 5 + k))) / SR) * np.sin(np.pi * u) ** 2 * g
            if a + len(y) < n: x[a:a + len(y)] += y
    return x

def bed(kind, d=12.0):
    if kind == 'tune':
        beat = 60 / 84; bars = 8; L = bars * 4 * beat; n = int(L * SR); x = np.zeros((n, 2))
        mel = [(0, 0), (1.5, 3), (2, 4), (3, 2), (4, 1), (5.5, 2), (6, 0), (8, 0), (9.5, 4), (10, 5), (11, 4), (12, 3), (13.5, 2), (14, 3),
               (16, 5), (17.5, 4), (18, 3), (19, 4), (20, 2), (21.5, 1), (22, 2), (24, 0), (25, 1), (26, 2), (27, 1), (28, 0)]
        sc = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0]; bass = [110.0, 98.0, 87.31, 98.0, 110.0, 98.0, 87.31, 82.41]
        def put(at, f, g, pan, ln=3.0):
            y = pluck(f, tm(ln)) * g; i = (int(at * beat * SR) + np.arange(len(y))) % n
            np.add.at(x, (i, 0), y * (1 - pan)); np.add.at(x, (i, 1), y * pan)
        for a, k in mel: put(a, sc[k] * 2, 0.5, 0.6)
        for b in range(bars):
            put(b * 4, bass[b], 0.8, 0.5); put(b * 4 + 2.5, bass[b] * 1.5, 0.4, 0.45)
            for q in (1, 3): put(b * 4 + q, bass[b] * 2, 0.22, 0.35)
        return x
    t = tm(d); n = len(t)
    def one(s):
        if kind == 'rain':
            drops = np.zeros(n); r = np.random.default_rng(s + 9)
            drops[r.integers(0, n, int(d * 260))] = r.random(int(d * 260)) ** 3 * 9
            return band(noise(n, s), 900, 9000, -0.2) * (0.8 + 0.2 * lfo(t, 0.6, s)) + band(drops, 1800, 7000) * 1.6
        if kind == 'wind':
            return band(noise(n, s), 180, 900, -0.8) * (0.25 + lfo(t, 0.55, s) ** 2) + band(noise(n, s + 1), 600, 1500, -0.5) * lfo(t, 0.8, s + 2) ** 3 * 0.7
        if kind in ('sea', 'surf'):
            rate = 0.22 if kind == 'sea' else 0.5
            sw = (0.5 - 0.5 * np.cos(2 * np.pi * (t * rate + s * 0.13))) ** 2
            return band(noise(n, s), 80, 700, -0.6) * (0.35 + 0.65 * sw) + band(noise(n, s + 3), 900, 5000, -0.4) * sw ** 3 * 0.5
        if kind == 'water':
            return band(noise(n, s), 120, 900, -0.5) * (0.5 + lfo(t, 1.7, s)) + band(noise(n, s + 4), 700, 2600) * lfo(t, 5, s + 5) ** 5 * 0.5
        if kind == 'street':   # far voices, far wheels, a few birds
            v = sum(band(noise(n, s + 60 + k), c, c * 1.5) * lfo(t, 5.5, s + 70 + k) ** 3 for k, c in enumerate((260, 420, 700, 1100)))
            return v * 0.9 + band(noise(n, s), 50, 260, -0.8) * 0.5 + chirps(n, s, 7, 2600, 4200) * 0.10
        if kind == 'boil':
            pops = np.zeros(n); r = np.random.default_rng(s + 80); m = int(d * 60)
            pops[r.integers(0, n, m)] = r.random(m) ** 2 * 14
            return band(pops, 240, 900) + band(noise(n, s), 3000, 9000) * 0.12 * (0.6 + 0.4 * lfo(t, 1.2, s))
        if kind == 'night':
            tr = (np.sin(2 * np.pi * 21 * t) > 0) * (np.sin(2 * np.pi * (0.62 + 0.05 * s) * t + s) > -0.2)
            return band(np.sin(2 * np.pi * (4100 + 130 * s) * t) * tr, 3000, 6000) * 0.35 + band(noise(n, s), 60, 400, -0.8) * 0.6
        if kind == 'room':
            return band(noise(n, s), 60, 500, -1)
        raise SystemExit('unknown bed ' + kind)
    x = stereo(one(1), one(2))
    # seamless loop: cross-fade the tail into the head
    k = SR; w = np.linspace(0, 1, k)[:, None]
    x[:k] = x[:k] * w + x[-k:] * (1 - w)
    return x[:-k]

def shot(kind):
    if kind in ('clink', 'coin'):
        t = tm(0.9); fs = (2480, 3910, 5330) if kind == 'clink' else (3300, 5120, 7450)
        ring = lambda tt, g: sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / (0.12 / (1 + i * 0.5))) * (tt >= 0) for i, f in enumerate(fs)) * g
        x = ring(np.maximum(t - 0.0, 0), 1) + (sum(np.where(t >= a, ring(np.maximum(t - a, 0), g), 0) for a, g in ((0.09, 0.6), (0.16, 0.4), (0.21, 0.25))) if kind == 'coin' else 0)
        return stereo(x * np.minimum(1, t / 0.001))
    if kind == 'pencil':
        t = tm(1.3); e = np.abs(np.sin(2 * np.pi * 4.3 * t + 0.6 * np.sin(t * 9))) ** 0.7 * np.minimum(1, (1.3 - t) / 0.1)
        return stereo(band(noise(len(t), 31), 2200, 7000, -0.3) * e * (0.6 + 0.4 * lfo(t, 9, 32)))
    if kind == 'shutter':  # a steel shutter rolling up, then its stop
        t = tm(1.7); r = 17 + 9 * t; ph = (np.cumsum(r) / SR) % 1
        x = band(noise(len(t), 33), 500, 5200, -0.3) * np.exp(-ph / 0.22) * np.minimum(1, t / 0.08) * (t < 1.4)
        tt = np.maximum(t - 1.4, 0); x += (t >= 1.4) * (np.sin(2 * np.pi * 95 * tt) * np.exp(-tt / 0.09) * 1.6 + band(noise(len(t), 34), 300, 3000) * np.exp(-tt / 0.05))
        return stereo(x)
    if kind == 'steps':
        t = tm(2.1); x = np.zeros(len(t))
        for k, a in enumerate((0.05, 0.55, 1.05, 1.55)):
            tt = np.maximum(t - a, 0); x += (t >= a) * (band(noise(len(t), 35 + k), 120, 1600, -0.5) * np.exp(-tt / 0.035) + np.sin(2 * np.pi * 75 * tt) * np.exp(-tt / 0.03) * 0.7) * (1 - 0.15 * (k % 2))
        return stereo(x)
    if kind == 'bird':
        return stereo(chirps(int(2.2 * SR), 5, 3, 2900, 3900))
    if kind == 'paper':
        t = tm(0.5); return stereo(band(noise(len(t), 41), 1200, 8000, -0.2) * np.sin(np.pi * t / 0.5) ** 2 * lfo(t, 40, 42))
    if kind == 'pour':
        t = tm(1.5); return stereo((band(noise(len(t), 43), 500, 2600) * lfo(t, 22, 44) + 0.25 * sine(420 + 380 * t / 1.5 + 60 * lfo(t, 15, 45), t)) * np.sin(np.pi * t / 1.5) ** 0.6)
    if kind == 'lid':      # a pot lid lifted, and the steam let out
        t = tm(1.8); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, dd in ((610, 0.35), (1470, 0.22), (2630, 0.12))) * 0.5 * np.minimum(1, t / 0.002)
        return stereo(x + band(noise(len(t), 46), 1800, 9000) * np.minimum(1, t / 0.15) * np.exp(-t / 0.7) * 0.8)
    if kind == 'whoosh':
        t = tm(0.7); e = np.sin(np.pi * np.minimum(1, t / 0.7)) ** 3
        return stereo((band(noise(len(t), 3), 250, 900) * (1 - t / 0.7) + band(noise(len(t), 4), 900, 3500) * t / 0.7) * e)
    if kind == 'thunder':
        t = tm(3.2); e = env(t, 0.03, 0.9) * (0.5 + lfo(t, 7, 5))
        return stereo(band(noise(len(t), 5), 30, 260, -0.6) * e + band(noise(len(t), 6), 400, 3000) * env(t, 0.004, 0.09) * 0.5,
                      band(noise(len(t), 7), 30, 260, -0.6) * e + band(noise(len(t), 6), 400, 3000) * env(t, 0.004, 0.09) * 0.5)
    if kind == 'hit':
        t = tm(1.2)
        return stereo(sine(40 + 90 * np.exp(-t / 0.06), t) * env(t, 0.002, 0.28) + band(noise(len(t), 8), 60, 1400, -0.5) * env(t, 0.001, 0.12) * 0.7)
    if kind == 'wood':   # timber cracking
        t = tm(1.1); x = np.zeros(len(t)); r = np.random.default_rng(9)
        for k in range(16):
            at = 0 if k == 0 else r.random() ** 2 * 0.6
            tt = np.maximum(0, t - at)
            x += band(noise(len(t), 20 + k), 350, 3800) * np.exp(-tt / 0.014) * (t >= at) * (1.0 if k == 0 else 0.35 + r.random() * 0.4)
        return stereo(x + sine(70, t) * env(t, 0.002, 0.1) * 0.8)
    if kind == 'creak':
        t = tm(1.6); f = 95 + 60 * lfo(t, 3, 11)
        saw = (np.cumsum(f) / SR) % 1 - 0.5
        return stereo(band(saw, 250, 2200) * (0.3 + lfo(t, 14, 12)) * np.sin(np.pi * t / 1.6) ** 2)
    if kind == 'splash':
        t = tm(1.5)
        return stereo(band(noise(len(t), 13), 300, 7000, -0.4) * env(t, 0.03, 0.33), band(noise(len(t), 14), 300, 7000, -0.4) * env(t, 0.03, 0.33))
    if kind == 'stamp':
        t = tm(0.5)
        return stereo(sine(60 + 120 * np.exp(-t / 0.02), t) * env(t, 0.001, 0.09) + band(noise(len(t), 15), 900, 6000) * env(t, 0.001, 0.025) * 0.8)
    if kind == 'pop':
        t = tm(0.18)
        return stereo(sine(320 + 700 * t / 0.18, t) * env(t, 0.004, 0.05))
    if kind == 'tick':
        t = tm(0.09)
        return stereo(band(noise(len(t), 16), 1800, 6000) * env(t, 0.001, 0.012))
    if kind in ('chime', 'bell'):
        t = tm(3.0); f = 523.25 if kind == 'chime' else 196.0
        x = sum(sine(f * m, t) * np.exp(-t / (1.3 / (1 + i * 0.7))) * a for i, (m, a) in enumerate([(1, 1), (2.0, 0.45), (2.76, 0.3), (5.4, 0.12)]))
        return stereo(x * np.minimum(1, t / 0.005))
    if kind == 'hammer':
        t = tm(0.35)
        return stereo(sum(sine(f, t) * env(t, 0.001, 0.05) for f in (820, 1330, 2170)) * 0.3 + band(noise(len(t), 17), 500, 4000) * env(t, 0.001, 0.015))
    if kind == 'gull':
        t = tm(1.3); x = np.zeros(len(t))
        for at, d in ((0.0, 0.38), (0.45, 0.3), (0.82, 0.42)):
            m = (t >= at) & (t < at + d); u = (t[m] - at) / d
            x[m] += (sine(1500 - 500 * u + 120 * np.sin(u * 40), t[m]) + 0.4 * sine(3000 - 1000 * u, t[m])) * np.sin(np.pi * u) ** 1.5
        return stereo(x * 0.8, x)
    if kind == 'rise':   # a swell before a big moment
        t = tm(1.8); u = t / 1.8
        return stereo((band(noise(len(t), 18), 150, 800, -0.5) + band(noise(len(t), 19), 800, 4000) * u) * u ** 3 * np.minimum(1, (1.8 - t) / 0.08))
    if kind == 'glass':   # a dial glass breaking
        t = tm(1.4); x = np.zeros(len(t)); r = np.random.default_rng(21)
        x += band(noise(len(t), 50), 2500, 12000) * np.exp(-t / 0.05) * 1.2
        for k in range(26):
            at = 0.02 + r.random() ** 1.6 * 0.9; tt = np.maximum(0, t - at); f = 2500 + r.random() * 5500
            x += np.sin(2 * np.pi * f * tt) * np.exp(-tt / (0.03 + r.random() * 0.05)) * (t >= at) * (0.15 + r.random() * 0.3)
        return stereo(x + sine(70, t) * env(t, 0.002, 0.08) * 0.7)
    if kind == 'buzz':    # a phone shaking on a table, twice
        t = tm(1.1); g = ((t % 0.5) < 0.32) & (t < 1.0)
        return stereo((sine(150, t) * 0.7 + band(noise(len(t), 51), 200, 1800) * 0.4) * g * (1 + 0.5 * sine(48, t)))
    if kind == 'knock':
        t = tm(0.9); x = np.zeros(len(t))
        for a in (0.05, 0.28, 0.5):
            tt = np.maximum(0, t - a); x += (t >= a) * (sine(110 - 30 * np.minimum(tt, 0.1) * 5, t) * np.exp(-tt / 0.045) + band(noise(len(t), 52), 150, 1800) * np.exp(-tt / 0.012) * 0.8)
        return stereo(x)
    if kind == 'flap':    # split-flap clock digits clattering
        t = tm(1.2); x = np.zeros(len(t)); r = np.random.default_rng(23)
        for a in np.sort(r.random(22) * 1.0):
            tt = np.maximum(0, t - a); x += (t >= a) * band(noise(len(t), int(a * 1000)), 1500, 6500) * np.exp(-tt / 0.008) * (0.4 + r.random() * 0.6)
        return stereo(x)
    if kind == 'alarm':   # a small bedside alarm, three beeps
        t = tm(1.3); x = np.zeros(len(t))
        for a in (0.05, 0.3, 0.55):
            m = (t >= a) & (t < a + 0.14); x[m] += (sine(2400, t)[m] + 0.3 * sine(4800, t)[m]) * np.sin(np.pi * (t[m] - a) / 0.14) ** 0.5
        return stereo(x * 0.6)
    if kind == 'zap':
        t = tm(0.5); return stereo(band(noise(len(t), 53), 1500, 9000) * env(t, 0.001, 0.07) * (1 + sine(90, t)) + sine(900 + 3000 * np.exp(-t / 0.05), t) * env(t, 0.001, 0.05) * 0.4)
    raise SystemExit('unknown sound ' + kind)

BEDS = ['street', 'boil', 'night', 'tune', 'rain', 'wind', 'sea', 'surf', 'water', 'room']
SHOTS = ['clink', 'coin', 'pencil', 'shutter', 'steps', 'bird', 'paper', 'pour', 'lid', 'whoosh', 'thunder', 'hit', 'wood', 'creak', 'splash', 'stamp', 'pop', 'tick', 'chime', 'bell', 'hammer', 'gull', 'rise', 'glass', 'buzz', 'knock', 'flap', 'alarm', 'zap']

def save(path, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())

def build():
    os.makedirs('sfx', exist_ok=True)
    for k in BEDS: save(f'sfx/bed-{k}.wav', bed(k))
    for k in SHOTS: save(f'sfx/{k}.wav', shot(k))

if __name__ == '__main__':
    build(); print(len(BEDS), 'beds and', len(SHOTS), 'sounds -> sfx/')
