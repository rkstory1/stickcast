"""est-timeline.py -> remotion/src/timeline.json ESTIMATED from script.md, so the film can be built and previewed before the
voice exists. voice.py replaces it with the real timing. Also writes remotion/src/conf.json."""
import json, re
s = open('script.md').read(); cfg = json.load(open('project.json'))
json.dump({k: cfg[k] for k in ('title', 'handle', 'captions') if k in cfg}, open('remotion/src/conf.json', 'w'), indent=1)
blocks = [(int(n), sp.lower(), re.sub(r'\[[a-z ]+\]\s*', '', t).split()) for n, sp, t in re.findall(r'### (\d+) (\w+) \| [^\n]*\n```\n(.*?)\n```', s, re.S)]
WPM, INTRO, TAIL, GAP = cfg.get('wpm', 150), cfg.get('intro', 0.4), cfg.get('tail', 2.2), cfg.get('gap', 0.32)
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
out, t = [], INTRO
for n, sp, ws in blocks:
    per = [max(.18, len(norm(w)) * .055) + (.35 if w[-1] in '.!?' else .12 if w[-1] in ',;:' else 0) for w in ws]
    k = (len(ws) / WPM * 60) / sum(per); x = 0; words = []
    for w, d in zip(ws, per):
        words.append({'w': norm(w), 't': w, 's': round(t + x, 3), 'e': round(t + x + d * k * .85, 3)}); x += d * k
    out.append({'n': n, 'speaker': sp, 'start': round(t, 3), 'dur': round(x, 3), 'words': words}); t += x + GAP
json.dump({'fps': 30, 'intro': INTRO, 'end': round(t + TAIL, 3), 'estimated': True, 'parts': out}, open('remotion/src/timeline.json', 'w'), indent=1)
print(f'ESTIMATED timeline: {t + TAIL:.1f} s, {len(out)} parts')
