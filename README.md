# stickcast

A Claude Code skill that makes long "What if you ..." story videos (3 to 10 minutes, 1080p) about a stick-style person, drawn entirely in code
(SVG + Remotion) on your Mac: narrator and character voices, captions option, our own music, effects, a cut every 1.5 to 3 seconds.

Install: put this folder at `~/.claude/skills/stickcast`, then in Claude Code say "make a stickcast video". It asks before it installs anything
(`scripts/setup.sh check`, `install`, `demo`, `new`) and before it spends voice credits.

See `SKILL.md` for the gates, `references/` for the look, story shape, shots, sets, sound and lessons.
The demo is "What if you never needed sleep?" (3:03, 91 shots): `bash scripts/setup.sh demo` rebuilds its contact sheets.
No video model, no paid asset, no stock footage. Fonts are Montserrat, Oswald and Caveat (open licence).
