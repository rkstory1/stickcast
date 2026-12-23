"""autosfx.py : after the film is final. Reads remotion/out/shots.json (node shots.mjs with JSON_ONLY=1 writes it) and adds a sound
to project.json "sfx_auto" at each shot change: a whoosh into a whip, a soft hit into a drop or a zoom. Safe to run again."""
import json
cfg = json.load(open('project.json')); S = json.load(open('remotion/out/shots.json')); out = []
for s in S:
    if s['in'] == 'whip': out.append({'name': 'whoosh', 'at': round(max(0, s['at'] - 0.1), 3), 'db': -21})
    elif s['in'] == 'drop': out.append({'name': 'hit', 'at': round(s['at'], 3), 'db': -19})
    elif s['in'] == 'zoom': out.append({'name': 'pop', 'at': round(s['at'], 3), 'db': -23})
cfg['sfx_auto'] = out; json.dump(cfg, open('project.json', 'w'), indent=1); print(len(out), 'automatic sounds')
