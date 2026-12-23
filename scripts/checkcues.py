"""checkcues.py : before a render. Reads remotion/src/film/*.tsx and remotion/src/timeline.json and checks:
 - every cue(part, 'word', which) names a word the part really has, said at least that many times, and every ps()/pe() part exists
 - WARNING: a cue word said more than once with no number: it silently uses the FIRST one (write cue(5,'and',1) for the second)
 - WARNING: a shot shorter than 0.5 s (it shows as a one-frame flash)
 - WARNING: a Chart card in a shot shorter than 2.2 s (the bars need about 2 s to draw)
Exit 1 only on errors; warnings do not stop a render but read them."""
import re, json, glob, sys
T = json.load(open('remotion/src/timeline.json')); P = {p['n']: p for p in T['parts']}; END = T.get('end', 0)
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower()); bad = 0; warn = 0
CUE = r"cue\(\s*(\d+)\s*,\s*(['\"])(.*?)\2\s*(?:,\s*(\d+))?\s*\)"
def tm(expr):
    expr = expr.strip(); m = re.fullmatch(CUE, expr)
    if m:
        n, w, k = int(m.group(1)), norm(m.group(3)), int(m.group(4) or 0)
        hits = [x for x in P.get(n, {'words': []})['words'] if x['w'] == w]
        return hits[k]['s'] if k < len(hits) else None
    m = re.fullmatch(r"(ps|pe)\(\s*(\d+)\s*\)", expr)
    if m and int(m.group(2)) in P:
        p = P[int(m.group(2))]; return p['start'] if m.group(1) == 'ps' else p['start'] + p['dur']
    try: return float(expr)
    except ValueError: return None
for f in sorted(g for g in glob.glob('remotion/src/film/*.tsx') if not re.search(r'(Scratch|CastTest|PoseTest)', g)):
    s = open(f).read()
    for m in re.finditer(CUE, s):
        n, w, k = int(m.group(1)), norm(m.group(3)), int(m.group(4) or 0)
        hits = [x for x in P.get(n, {'words': []})['words'] if x['w'] == w]
        if n not in P: print(f'ERROR {f}: part {n} does not exist: {m.group(0)}'); bad += 1
        elif k >= len(hits): print(f'ERROR {f}: part {n} has "{w}" {len(hits)} time(s), asked for #{k}: {m.group(0)}'); bad += 1
        elif len(hits) > 1 and m.group(4) is None:
            print(f'WARNING {f}: "{w}" is said {len(hits)} times in part {n}; {m.group(0)} silently uses the first. Write cue({n}, \'{m.group(3)}\', 0) to mean it, or 1, 2 ... for a later one'); warn += 1
    for m in re.finditer(r"\b(?:ps|pe)\(\s*(\d+)\s*\)", s):
        if int(m.group(1)) not in P: print(f'ERROR {f}: part {m.group(1)} does not exist'); bad += 1
    # shots: every "at:" starts one; its text runs to the next "at:"
    marks = [(m.start(), m.group(1)) for m in re.finditer(r"\{\s*at:\s*((?:cue|ps|pe)\([^)]*\)|[\d.]+)", s)]
    shots = [(tm(e), s[a:(marks[i + 1][0] if i + 1 < len(marks) else len(s))]) for i, (a, e) in enumerate(marks)]
    shots = [(t, txt) for t, txt in shots if t is not None]; shots.sort(key=lambda x: x[0])
    for i, (t, txt) in enumerate(shots):
        nx = shots[i + 1][0] if i + 1 < len(shots) else END
        ln = nx - t
        if ln < 0.5: print(f'WARNING {f}: shot at {t:.2f} s lasts only {ln:.2f} s (under 0.5 s flashes): merge it into a neighbour'); warn += 1
        if '<Chart' in txt and ln < 2.2: print(f'WARNING {f}: shot at {t:.2f} s has a Chart but lasts {ln:.2f} s; the bars need about 2 s to draw, give it 2.2 s or more'); warn += 1
print(('cues ok' if not bad else f'{bad} error(s)') + (f', {warn} warning(s)' if warn else '')); sys.exit(1 if bad else 0)
