# The look (measured from the reference sheets, then made our own)

Reference: a "What if you ..." channel, 16:9, 3 to 10 minutes, second-person narrator. We copy the grammar, not the drawings.

## Per scene
- **Colour first.** Every scene has its own graded palette: night blue and violet, sunset purple and orange, kitchen beige, red alarm.
  A set returns a `grade` (tint, vignette, saturation). One warm and one cool light per shot.
- **Rim light** on every person: a thin offset copy of the shape in the rim colour (hero: light blue, friend: warm peach, boss: pale blue).
- **Depth.** Far layers drift slower and blur a little, near layers (bokeh circles, a dark pillar) drift faster and blur a lot. People stand on
  the plane d = 1. Rain, dust and light rays sit on their own layers.
- **Tilted rooms with real props** (bed, nightstand with a clock, sofa, desk and laptop, chair, door with light behind it).
- **Inserts** are drawn flat and bold on the grid stage: they are the punctuation (see `shots.md`).

## The person (ours)
- A big round dark head (almost black, a soft light spot), round cream eyes with pupils, lids, brows; the mouth opens to the spoken vowels.
- A hoodie or a suit in one strong colour, a darker shade on the back arm, a pocket and strings. Thin legs, white shoes.
- Extras per character: glasses, mustache, tie, bun, cap. Heads are dark so clothes carry the colour.
- Acting by keyframes: `pose` and `exp` are a name or `[{t, p, d}]`; `move` walks the person (steps follow distance, no skating).

## Numbers that worked
| What | Value |
|---|---|
| Frame | 1920x1080, 30 fps, ground plane y = 860, people stand at y = 892 |
| Cut rate | 91 shots in 183 s (a cut every 2 s), none under 0.4 s |
| Person size | about 440 px tall; zoom to 1.5 to 2 in medium shots, 3 to 3.5 for a face |
| Face close-up | camera y near 570 so the head is centred; `lid`, `brow`, `glare` carry the emotion |
| Card sizes | gauge `s` 1.75, flip clock label under the box, counter `size` 220 to 250 |
| Text hit | 150 to 250 px, 2 lines at most, one yellow word `*word*` |
| Grain and vignette | grain 0.06, vignette 0.45 to 0.62 |

## Don'ts
- No text on screen about how it was made. No em dashes. No fake logos or real brands.
- No flat unlit rooms: if a set has no glow, bokeh or rays it is not finished.
- Do not copy the reference's character: our head is dark with cream eyes, hoodie colours are our own.
