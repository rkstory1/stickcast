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
