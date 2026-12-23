---
name: stickcast
description: Make long "What if you ..." story videos (3 to 10 minutes, 16:9) about a stick-style person, told in second person with a warm narrator - "What if you never needed sleep?", "What if you could not forget anything?" - in the Ifverse style. A big dark-headed character with round cream eyes, a hoodie and a coloured rim light acts in rich, graded sets (night streets in rain, rooms, offices, a roof at dawn) with depth blur, bokeh, rain and light rays, and the story is punched up by insert cards: flip clocks, counters, a gauge that breaks, phone chats, handwritten lists, newspapers, timelines, split screens, bar charts, speed-line bursts, top-down desks, hand close-ups and big text hits. A cut every 1.5 to 3 s on the spoken word. Everything is drawn and animated in code (SVG + Remotion) on the user's Mac; no video model, no paid asset. Voice is ElevenLabs through the connector (narrator plus character voices) or the user's own recording; music and effects are synthesised here. Guides the user step by step with gates - setup, topic and titles, script, cast and look, voice (with the credit estimate first), shots, sound, render. Use it whenever the user asks for a stickcast video, a "what if you" story video, an Ifverse style video, or a stick figure story channel.
---

# stickcast: "What if you ..." told as a long animated story

You (Claude) run the pipeline, the user decides. At each gate show the result, ask one clear question and wait. If the user says
"do it all", merge the gates but still stop before voice credits are spent unless they already agreed to the cost.
Plain, friendly words. Say what you are about to install or run first.

```
0. Setup      tools, once per computer                            gate: user OKs the install
1. Topic      the what-if, 3 titles, the 6 beats                   gate: user picks
2. Script     second person, one escalation about every 20 s       gate: user approves
3. Cast+look  2 or 3 people, colours, the first 15 s as stills     gate: user OKs the look
4. Voice      ElevenLabs narrator + character voices (estimate!)   gate: cost
5. Shots      a cut every 1.5 to 3 s on a spoken word              (stills read at full size, two passes)
6. Sound      beds, effects, our own score, -14 LUFS               gate: user listens
7. Render     chunks, flash check, finish, upload copy             gate: user watches and uploads
```

Paths: `SKILL` = the folder of this file. Videos live in `$STICKCAST_HOME` (default `~/stickcast-videos`), one folder each.
Commands run in the video folder unless they say `remotion/`. `./py` is the skill's own Python. The shared install is `~/.stickcast`.

## 0. Setup (first time on a computer)
1. `bash SKILL/scripts/setup.sh check`. Show the list and the sizes (about 1 GB, plus a 480 MB speech model on first voice).
2. Say what and why: Node.js 20+ and Remotion (the video engine, with its own browser), ffmpeg, Python 3.9 to 3.13 with numpy and
   faster-whisper (finds every spoken word's time). Ask "Shall I install these?", then `bash SKILL/scripts/setup.sh install --yes`
   in the background and tell the user which of the 3 steps it is on. Without Homebrew the script prints the official command; the
   user runs it themselves (it needs their password). Windows: use WSL.
3. Ask for the channel handle before the demo and save `$STICKCAST_HOME/channel.json`:
   `{"handle": "@name", "wpm": 150, "voices": {"narrator": {"voice_id": "", "name": ""}}}`.
4. `bash SKILL/scripts/setup.sh demo` builds the demo ("What if you never needed sleep?", 91 shots, real timing) and its contact sheets.

## 1. Topic and titles (gate)
Read `references/story.md`. `bash SKILL/scripts/setup.sh new 001-what-if-name` makes the folder. Fill `brief.md`: the what-if in
one line, six beats that each go further than the one before, the cast, the cost near the end, the warm payoff and the open door.
Give 3 titles ("What If You ...?") and wait for a pick.

## 2. Script (gate)
Write `script.md`: `### NN speaker | Title` and one fenced block per part (see `references/story.md`). Second person, plain words, a
new idea every sentence or two, an escalation about every 20 s, the cost in the last third, a warm payoff. No em dashes. Numbers
written as they are said (voice models read digits badly). Show it with `./py script2tts.py` (words, characters, minutes; it only warns about voices that are not chosen yet) and wait.

## 3. Cast and look (gate)
Read `references/style.md`. The cast is `engine/cast.ts` (`you`, `mia`, `boss`): hoodie colour, rim colour, extras (glasses, tie,
mustache, bun, cap). Give each story its own colours. Check them: `cd remotion && node stills.mjs CastTest 1 out/cast 1`.
Build the first 15 s, then from `remotion/`: `node shots.mjs 0.5 out/shots`, and from the VIDEO folder (not remotion/; the system python is not the skill's) `./py mksheets.py remotion/out/shots 12 480`. Sheets land in `remotion/out/sheets/`. Show them, ask "Is this the look?"
Each pass goes in a NEW folder name (`out/shots2`, `out/shots3`): deleting old stills may be blocked by the sandbox.

## 4. Voice (gate)
One narrator voice (warm storyteller) and one voice per speaking character. `./py script2tts.py` writes `voice/takes.json`: runs of
parts by one speaker, up to 1000 characters, each with its `voice_id`.
1. Pick voices with the list-voices tool, tell the user the names. Save them in project.json `"voices"`.
2. Call `creative_create_flow` FIRST and pass its `flow_id` to every estimate and every real call below; without it each estimate makes its own stray flow. For every take call the speech tool with `estimate_only: true` first (about 0.5 credit a character with `eleven_v4`; the demo's
   2,427 characters cost 1,215). Write the numbers in `notes/builder-log.md`, show the total, wait for the yes.
3. Then each take once, `generations_count: 1`, in that same flow (the same `flow_id`). **Never repeat a call as a retry**: it is
   charged again. Save the session ids in `voice/sessions.json` (`{"takes": {"T01": "<session id>"}}`).
4. When they finish, ask the status tool for the flow run. It returns its output INLINE (about 40 KB), not as a file: copy it exactly into `voice/status.json` with the Write tool, then `./py fetchvoice.py voice/status.json` downloads `voice/orig/T01.mp3 ...` (the links expire). If it says some takes are not ready, they are still generating: wait a minute, ask the status tool again, write the file again, run it again. Never generate again.
5. `./py voice.py` joins the takes in order, finds every word, writes `remotion/src/timeline.json` (with each part's speaker).
   Read what it prints. Then `./py beats.py` opens room between parts (`"gap_all"`, `"beats": {"11": 2.4}` in project.json: seconds of
   silence after that part) so cards and big moments can breathe. Run it once per voice.py run.
Own voice instead: one file or one per take in `voice/orig/`, same `voice.py`.
Before the voice exists `./py est-timeline.py` writes an estimate so shots can be built.

## 5. Shots
`remotion/src/film/Video.tsx` is a list of `ShotSpec`. Read `references/shots.md`, `references/sets.md` and `references/lessons.md`.
The worked example is the demo's `Video.tsx`: learn from it, then make this story's own scenes. Do not ship the demo's scenes.
- A shot lasts until the next one starts. `at` is a spoken word: `cue(part, 'word', which)` or `ps(part)`.
- `./py checkcues.py` before every render (errors stop you; warnings are shots under 0.5 s, a Chart under 2.2 s, and cue words said twice with no number, which silently use the first). `node shots.mjs 0.5 out/shots` makes one still per shot (and `out/shots.json`); a mistake in `Video.tsx` is printed as file, line and the bad line, or as a plain message.
  Open the weak ones at full size (`node stills.mjs Video 1 out/full t1 t2`). Fix, run the whole pass a second time.
- Every shot: a new thing on screen, and a second action if it is over 2 s. Close-ups need a rim-lit face; keep 5 types of insert in
  any 3 minutes: card, top-down, hand close-up, big text hit, burst.

## 6. Sound
`./py music.py` (our own score that follows the story moods in project.json `"music_map"`), `./py autosfx.py` (a whoosh into every whip,
a hit into a drop), then the hand-placed `"beds"` and `"sfx"` lists in project.json (see `references/sound.md`), then `./py mix.py`.
It masters to -14 LUFS with the voice ducking music and effects. Send `out/mix.wav`; you cannot hear it, the user can.

## 7. Render
```
cd remotion && (CONC=3 nohup caffeinate -d node render.mjs 1 > render.log 2>&1 &)     # 1 = 1080p; segments of 15 s, resumable
cd .. && bash finish.sh                                                              # out/<slug>.mp4, flash and loudness check
```
`CONC=2` when the Mac is busy. A stopped render goes on where it stopped: run the same command. To redo a few seconds: delete the
segment files (`out/seg-1x/s<from>-<to>.*`) and run it again, or `RANGES=4950-5399 node render.mjs 1`. Never the installed Chrome.
`finish.sh` prints FLASH lines (full-frame, real failures: re-render that segment) and `local change` lines (a number counting or a card event, only a small part of the picture: look once, not a failure).
Take stills from the final file and read them. Then fill `upload.md` and show it: a title (one of the 3 picked), a description (2 to 3 lines, then the chapters, one `0:00 Name` per act, from `out/shots.json` and the script), tags (10 to 15 plain words), plain links with NO UTM tracking. A last line `Note: this video was made with AI.` is Rahat's own rule: suggest it, and drop it if the user does not want it. The user watches and uploads; never sign in or upload for them.

## Files
| File | Does |
|---|---|
| `scripts/setup.sh` | check, install, new, demo |
| `scripts/script2tts.py`, `fetchvoice.py`, `voice.py`, `beats.py`, `est-timeline.py` | script to takes; download takes; word timing; room between parts; estimate |
| `scripts/music.py`, `sfx.py`, `autosfx.py`, `mix.py` | our score; synthesised sounds; automatic whooshes; the -14 LUFS mix |
| `scripts/checkcues.py`, `flicker.py`, `finish.sh`, `sheet.sh`, `voiceband.py` | cue check; one-frame flash check; final file; sheets; voice check |
| `templates/remotion/src/engine/` | rig, acting, faces, cast, sets, cards, fx, text, stage (camera) |
| `templates/remotion/src/film/Video.tsx` | the demo film |
| `templates/remotion/{render,stills,shots}.mjs` | segment render; stills; one still per shot |
