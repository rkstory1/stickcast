"""fetchvoice.py <file with the status output>  (the tool returns it inline, about 40 KB: tell Claude to write it to a file, e.g. voice/status.json, with the Write tool)
(old text:) <saved status output file> : downloads every take of voice/sessions.json from the signed links in the output
of the connector's creative_get_flow_run_status (the tool saves big output to a file; pass that path). Writes voice/orig/Txx.mp3.
Also copies the ElevenLabs word timings (when present) to voice/orig/Txx.words.json."""
import json, re, sys, os, subprocess, urllib.parse
raw = open(sys.argv[1]).read(); S = json.load(open('voice/sessions.json'))['takes']
try: j = json.loads(raw)
except Exception: j = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
os.makedirs('voice/orig', exist_ok=True); got = set()
for g in j.get('generation_links', []):
    u = g.get('download_url', ''); m = re.search(r'content_generation/([A-Za-z0-9]+)/', u)
    if not m: continue
    for tid, sid in S.items():
        if sid == m.group(1):
            subprocess.run(['curl', '-sSfL', '-o', f'voice/orig/{tid}.mp3', u], check=True); print('saved', tid); got.add(tid)
left = sorted(set(S) - got)
if left: print('NOT READY or no link yet for', left, '- they are still generating or the links expired: wait a minute, ask the status tool again (never generate again), save its output and run this again')
else: print('all', len(got), 'takes saved')
