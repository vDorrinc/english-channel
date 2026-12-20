#!/bin/sh
# layout check: two frames per shot -> OUT/sN_sheet.jpg     usage: sh sheet.sh OUT 1 2 3 4
cd "$(dirname "$0")/../.." || exit 1
OUT="$1"; shift
for n in "$@"; do
  mkdir -p "$OUT/s$n"
  npx remotion render src/index.ts VSheet$n "$OUT/s$n" --sequence --image-format=jpeg --scale=0.5 --concurrency=2 2>&1 | grep -i "error\|no word" | head -5
  first=$(ls "$OUT/s$n" | head -1); pad=$(echo "$first" | sed 's/[^0-9]//g' | awk '{print length($0)}')
  ffmpeg -loglevel error -y -i "$OUT/s$n/element-%0${pad}d.jpeg" -vf "scale=270:-1,tile=7x3" -frames:v 1 "$OUT/s${n}_sheet.jpg"
done
ls "$OUT"
