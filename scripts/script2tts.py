"""script2tts.py -> voice/takes.json: the script cut into TAKES for the ElevenLabs connector.
A take is a run of consecutive parts by the same speaker (a blank line between parts gives the pause), at most 1000
characters. Each take has its voice_id from project.json "voices", the parts in it, and the exact text to send as the prompt.
Prints parts, words, characters and the estimated length. Script format: "### NN speaker | Title" then a fenced block."""
import re, json, os
s = open('script.md').read(); cfg = json.load(open('project.json'))
blocks = [(int(n), sp.lower(), t.strip()) for n, sp, t in re.findall(r'### (\d+) (\w+) \| [^\n]*\n```\n(.*?)\n```', s, re.S)]
if not blocks: raise SystemExit('script.md: every part needs "### NN speaker | Title" and a fenced block under it')
V = cfg.get('voices', {}); missing = set()
for n, sp, t in blocks:
    if sp not in V and sp not in missing: missing.add(sp); print(f'  WARNING: speaker "{sp}" has no voice in project.json "voices" yet (fine at the script gate; add it before the voice gate)')
    if '—' in t or '–' in t: print(f'  part {n}: long dash, rewrite as two sentences')
    if re.search(r'\d', t): print(f'  part {n}: digits; write numbers the way they are said')
takes, cur = [], None
for n, sp, t in blocks:
    if cur and cur['speaker'] == sp and sum(len(x) for x in cur['texts']) + len(t) < 1000: cur['parts'].append(n); cur['texts'].append(t)
    else:
        cur = {'speaker': sp, 'parts': [n], 'texts': [t]}; takes.append(cur)
for k, c in enumerate(takes, 1):
    c['id'] = f'T{k:02d}'; vv = V.get(c['speaker'], {}); c['voice_id'] = vv.get('voice_id', ''); c['model'] = vv.get('model', 'eleven_v4'); c['prompt'] = '\n\n'.join(c['texts']); c['chars'] = len(c['prompt']); del c['texts']
os.makedirs('voice/orig', exist_ok=True); json.dump(takes, open('voice/takes.json', 'w'), indent=1)
w = sum(len(t.split()) for _, _, t in blocks); wpm = cfg.get('wpm', 150)
print(f'{len(blocks)} parts, {w} words, {sum(c["chars"] for c in takes)} characters in {len(takes)} takes; about {w / wpm * 60 + len(blocks) * cfg.get("gap", .3) + cfg.get("tail", 2):.0f} s of video at {wpm} words a minute (target {cfg.get("target_seconds", "-")})')
if missing: print(f'  voices still to pick: {sorted(missing)}')
for c in takes: print(f'  {c["id"]} {c["speaker"]:9s} parts {c["parts"]} {c["chars"]} chars -> voice/orig/{c["id"]}.mp3')
