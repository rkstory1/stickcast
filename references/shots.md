# Shots

```ts
{ at: cue(5,'rain'), set: 'street', setProps: { shop: false }, cam: [{x:960,z:2.4,y:900},{x:900,z:2.7,y:920}],
  chars: [c('you', 1000, 'walk', 'warm', { move: [{t:0,x:900},{t:3,x:1100}] })], over: <Hit text="NOTHING." /> }
```
- `at` start (seconds), `set` + `setProps`, `cam` one or `[from, to]` (x, y = the world point at the middle, z = zoom, rot), `ease`
  (soft default, out, lin, inOut, whip), `shake` (keep under 2), `chars`, `back` (props behind people: a chair), `front`, `over`
  (cards and text, in screen pixels), `grade`, `in` (cut, whip, zoom, fade, drop).
- Time inside a shot (pose keys, card `t0`) counts from the shot's start. Cards fade on `t0`; keep `out` for a card that must leave.
- Mouth: a character with `talk: true` moves its mouth to the words its `id` speaks (`id` = the speaker name in script.md).
- Seating: people snap their lowest foot to the ground, so sit them in front of a `Chair` placed with `back`. Lying poses need `y` about 930
  on a bed at the demo's size, head on the pillow, `cover: true` on the bedroom puts the blanket in front.

## Cards (engine/cards.tsx)
FlipClock (`from`/`to` as "HH:MM" or digits, label under it), Counter (`prefix`, `suffix`), Gauge (`to`, `breakAt`, `sweep`: the needle snaps off
at `t0 + sweep*0.684` when `to` is 1.25 and `breakAt` 1), Phone (chat bubbles, banner), Notes (lines with `at` and `strike`), News,
Timeline (events with `at`), Split (two screens; put a `<Char>` inside with `useShot()`), Chart (bars), Burst (speed lines), TopDown
(desk seen from above), HandUp (a big hand with phone, cup, key or alarm), Stamp (DAY 30), Hit and Tag (text).

## Rhythm that worked
Open with big text (3 hits in 7 s), then a scene, an insert, a scene. Never two cards of the same kind in a row. A close-up face every
15 to 20 s. After a big line, hold a shot 3 to 4 s with a slow push. The end repeats the opening question.

Minimum lengths: a Chart shot needs 2.2 s or more (the bars draw over about 2 s); a gauge needs its whole sweep (the demo's takes 8 s); any shot under 0.5 s flashes. `checkcues.py` warns about the first two and the last.
