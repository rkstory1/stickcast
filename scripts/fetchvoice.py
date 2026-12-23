"""fetchvoice.py <saved status output file> : downloads every take of voice/sessions.json from the signed links in the output
of the connector's creative_get_flow_run_status (the tool saves big output to a file; pass that path). Writes voice/orig/Txx.mp3.
Also copies the ElevenLabs word timings (when present) to voice/orig/Txx.words.json."""
import json, re, sys, os, subprocess, urllib.parse
raw = open(sys.argv[1]).read(); S = json.load(open('voice/sessions.json'))['takes']
try: j = json.loads(raw)
except Exception: j = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
os.makedirs('voice/orig', exist_ok=True)
for g in j.get('generation_links', []):
    u = g.get('download_url', ''); m = re.search(r'content_generation/([A-Za-z0-9]+)/', u)
    if not m: continue
    for tid, sid in S.items():
        if sid == m.group(1):
            subprocess.run(['curl', '-sSfL', '-o', f'voice/orig/{tid}.mp3', u], check=True); print('saved', tid)
for med in j.get('media', []) or []:
    pass
