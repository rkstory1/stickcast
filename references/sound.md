# Sound

- Voice: -16 LUFS before the mix, light compression, high-pass 70 Hz. The master is -14 LUFS, peaks under -1 dB.
- Beds (`sfx/bed-*.wav`): night, room, rain, street, wind, sea, surf, water, boil, tune. In project.json
  `"beds": [{"name":"rain","from":"4:and","to":"5:you","db":-30}]` (times are `part:word:which` or seconds).
- Effects: whoosh, hit, pop, tick, stamp, flap (flip clock), coin, pencil, paper, glass, buzz, knock, alarm, zap, creak, steps, chime, bird, rise...
  `"sfx": [{"name":"glass","at":76.38,"db":-9}]`. `autosfx.py` adds the whooshes and hits on shot changes.
- Music: `music.py` writes `music/score.wav`, our own, from `"music_map": {"calm":1,"drive":6,"peak":9,"hush":11,"warm":16}` (the part where each
  mood starts). Set `"music": "music/score.wav", "music_lufs": -24`. It ducks under the voice.
- Time a sound to the picture, not the word: for a gauge, `t0 + sweep * 0.684` after the shot start.
