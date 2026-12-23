#!/bin/bash
# sheet.sh <stills dir> [full] -> <stills dir>/sheet-NN.jpg: contact sheets big enough to judge faces and hands.
# Only the picture, without the black page round it: 12 to a sheet, 480 wide (9:16) or 640 wide (16:9).
# `full` keeps the whole page, to check the title and the words. Prints which second every picture is, left to right.
d=${1:-remotion/out/s2}; first=$(ls "$d"/t*.jpg 2>/dev/null | head -1)
[ -n "$first" ] || { echo "no stills in $d"; exit 1; }
wh=$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0:s=x "$first"); w=${wh%x*}; h=${wh#*x}
if [ "$w" -gt "$h" ]; then vf="scale=640:-2,tile=3x4"; n=12
elif [ "$2" = full ]; then vf="scale=360:-2,tile=6x2"; n=12
else vf="crop=iw:iw:0:ih*0.21875,scale=480:-2,tile=4x3"; n=12; fi
ffmpeg -v error -y -pattern_type glob -i "$d/t*.jpg" -vf "$vf:padding=6:color=0x1a1a1a" -q:v 3 "$d/sheet-%02d.jpg" || exit 1
ls "$d"/t*.jpg | sed 's|.*/t0*\([0-9]\)|\1|; s|\.jpg$||' | awk -v n=$n -v d="$d" '{ if ((NR-1)%n==0) printf "%s%s/sheet-%02d.jpg  seconds:", (NR>1?"\n":""), d, (NR-1)/n+1; printf " %s", $1 } END { print "" }'
