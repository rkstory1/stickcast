#!/bin/bash
# finish.sh : put out/mix.wav on remotion/out/master-<1|2>x.mp4 -> out/<slug>.mp4 (1080p) and out/<slug>-4k.mp4, then check
# each for one-frame flashes and loudness. SHARE=1 also writes a small copy to send for review.
set -e
cd "$(dirname "$0")"
SLUG=$(./py -c "import json;print(json.load(open('project.json'))['slug'])")
for s in 2 1; do
  M="remotion/out/master-${s}x.mp4"; [ -f "$M" ] || continue
  O="out/$SLUG.mp4"; [ $s = 2 ] && O="out/$SLUG-4k.mp4"
  ffmpeg -v error -y -i "$M" -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$O"
  echo "$O:"; ./py flicker.py "$O" | head -12; echo "  (FLASH lines are failures: re-render that segment. \"local change\" lines are probable number counters or card events: look once, not failures.)"
  ffmpeg -hide_banner -i "$O" -af ebur128 -f null - 2>&1 | grep -A0 "I:" | tail -1
  if [ -n "$SHARE" ] && [ $s = 1 ]; then ffmpeg -v error -y -i "$O" -c:v libx264 -crf 25 -preset medium -c:a aac -b:a 128k -movflags +faststart "${O%.mp4}-share.mp4"; fi
done
ls -la out/*.mp4
