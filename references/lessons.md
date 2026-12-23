# Lessons (mistakes already made)

- **The renderer reads the film once.** Editing Video.tsx while `render.mjs` runs changes nothing for that run. After the run, delete the changed
  segments (or `RANGES=a-b`) and run again.
- **Never copy node_modules.** The video folder links `remotion/node_modules` to `~/.stickcast/kit/node_modules`. esbuild must find modules through the
  symlinked `src` too: a symlink in `templates/remotion/` is needed when building from the repo.
- A voice model reads digits badly: write numbers in words. Run each take's estimate before generating.
- ElevenLabs takes come back with their own pauses. Join them, then open room with `beats.py`; the total grew from 164 s to 183 s that way and the
  big lines landed better.
- `voice.py` runs on the joined takes. It writes `timeline.json` through any symlink: when the film's `src` is a symlink into the repo it overwrites the
  stub template. Keep the demo timeline in `templates/demo/` and restore the stub before committing.
- Lying people: head and torso rotate together, so give lying poses `nod: 80` to keep the face to the camera; put them under a blanket layer.
- A person must have something to sit on. Add a `Chair` through `back`.
- The flip clock rolled "01:60" when it counted digits. `from` and `to` written as "HH:MM" now count minutes.
- A card label inside the card collided with the digits (flip clock) and with the tick numbers (gauge). Labels sit on the base plate or below.
- Close-up face: aim the camera at y 570, not at the head's top, or the brow is cut off.
- A shot under 0.4 s is a flash in the flash check. Merge it into its neighbour. Soft fades, not one-frame blinks.
- The installed Chrome drops layers on single frames: render only with Remotion's own headless shell.
- Do not trust Whisper for the spelling of numbers ("3 o 'clock"): `voice.py` keeps the script's spelling, so cues still work.

## From the independent test run (23 Dec 2026)
- `script2tts.py` is run at the script gate, before voices exist: it only warns about a speaker with no voice now.
- The status tool returns its output inline (about 40 KB). Write it to `voice/status.json` yourself, then `fetchvoice.py voice/status.json`. When it lists takes
  as not ready they are still generating: wait, ask again, never generate again.
- Make the flow FIRST (`creative_create_flow`) and pass its `flow_id` to every estimate and every real call; each estimate without one makes its own stray flow.
- `checkcues.py` now warns about: a shot under 0.5 s, a Chart in a shot under 2.2 s, and a cue word said twice written without a number (it silently takes the first).
- Chart bars need about 2 s to draw: never give a Chart shot less than 2.2 s.
- `shots.mjs` used to show only a bundle stack. It now prints file, line and the bad line, or a plain message for a runtime error (a cue not found).
- A `back` prop (a Chair) was drawn AFTER the people at the same depth, so its post crossed a seated face. Order inside one depth is now: set, `back`, people, `front`.
  (The finished demo.mp4 was rendered before this fix; its chair shots differ if you re-render.)
- The roof at sunrise looked like dusk because the sky was purple and orange. `roof` now has a cool dawn palette (blue top, peach and gold horizon) as the default;
  `mood: 'dusk'` gives the old look.
- `flicker.py` calls a hit a FLASH only when 25 percent or more of the picture changes; a counting number or a gauge break changes a few percent and is printed as a
  `local change` (probable counter). Only FLASH lines are failures. render.mjs no longer re-renders a segment for a counter.
- A hug pose with both hands near the chest read as a fist bump. For two people meeting use `handshake` (one straight arm out) and stand about 170 px apart.
- Run the sheet maker from the video folder: `./py mksheets.py remotion/out/shots 12 480` (the system python is not the skill's python; from remotion/ it fails).
- `setup.sh new` makes `notes/` for the builder log.
- Deleting old stills may be blocked by the sandbox: give each pass a new folder name (`out/shots2`, `out/shots3`).
- The upload copy step was never explained: see step 7 in SKILL.md (title, description, chapters, tags, plain links, optional AI note line).
