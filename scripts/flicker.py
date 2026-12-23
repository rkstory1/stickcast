"""flicker.py video.mp4 -> frames that differ from both neighbours while the neighbours match each other (a one-frame
flash, the typical browser-render glitch). Run it on every final file. A fast shake or a counting number can show up as a
false hit: look at the frames it lists before re-rendering. One hit per line after the first: frame, second, how different."""
import subprocess, sys, numpy as np
W, H = 320, 180
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
frames = []
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    frames.append(np.frombuffer(b, np.uint8).astype(np.int16))
hits = []
for n in range(1, len(frames) - 1):
    a, c, z = frames[n - 1], frames[n], frames[n + 1]
    d1, d2, d0 = np.abs(c - a).mean(), np.abs(z - c).mean(), np.abs(z - a).mean()
    if min(d1, d2) > 1.5 and d0 < 0.5 * min(d1, d2):
        area = float((np.abs(c - a) > 25).mean())   # how much of the picture changed
        hits.append((n, round(n / 30, 2), round(float(d1), 2), round(float(d2), 2), round(float(d0), 2), round(area, 3)))
full = [h for h in hits if h[5] >= 0.25]; local = [h for h in hits if h[5] < 0.25]
print(len(frames), "frames,", len(full), "flashes" + (f" (+{len(local)} local changes: probable counters, gauge or card events, not failures)" if local else ""))
for n, t, *d in full: print(f'FLASH frame {n} at {t} s  {d[:3]}  {d[3]*100:.0f}% of the picture changed')
for n, t, *d in local: print(f'local change frame {n} at {t} s  {d[3]*100:.0f}% of the picture: probable counter or card event, look once')
