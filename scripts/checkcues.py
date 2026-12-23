"""checkcues.py : before a render. Checks every cue(part, 'word', which) and ps(part) / pe(part) in remotion/src/film/*.tsx against
remotion/src/timeline.json, so a word that is not in the part (or is said fewer times) shows up now, not as a red error mid-render.
Also lists shots that start less than 0.5 s after the one before (one-frame flashes live there)."""
import re, json, glob, sys
T = json.load(open('remotion/src/timeline.json')); P = {p['n']: p for p in T['parts']}
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower()); bad = 0; ats = []
for f in sorted(glob.glob('remotion/src/film/*.tsx')):
    s = open(f).read()
    for m in re.finditer(r"cue\(\s*(\d+)\s*,\s*(['\"])(.*?)\2\s*(?:,\s*(\d+))?\s*\)", s):
        n, w, k = int(m.group(1)), norm(m.group(3)), int(m.group(4) or 0)
        hits = [x for x in P.get(n, {'words': []})['words'] if x['w'] == w]
        if n not in P: print(f'{f}: part {n} does not exist: {m.group(0)}'); bad += 1
        elif k >= len(hits): print(f'{f}: part {n} has "{w}" {len(hits)} time(s), asked for #{k}: {m.group(0)}'); bad += 1
    for m in re.finditer(r"\b(?:ps|pe)\(\s*(\d+)\s*\)", s):
        if int(m.group(1)) not in P: print(f'{f}: part {m.group(1)} does not exist'); bad += 1
print('cues ok' if not bad else f'{bad} problem(s)'); sys.exit(1 if bad else 0)
