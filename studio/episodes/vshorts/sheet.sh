#!/bin/sh
# layout check: two frames per shot -> OUT/sN_sheet.jpg     usage: sh sheet.sh OUT 1 2 3 4   (bundles once, renders two Shorts at a time)
cd "$(dirname "$0")/../.." || exit 1
OUT="$1"; shift
mkdir -p "$OUT"; npx remotion bundle src/index.ts --out-dir "$OUT/bundle" > "$OUT/bundle.log" 2>&1 || { tail -20 "$OUT/bundle.log"; exit 1; }
one() {
  n=$1; mkdir -p "$OUT/s$n"
  npx remotion render "$OUT/bundle" VSheet$n "$OUT/s$n" --sequence --image-format=jpeg --scale=0.4 --concurrency=3 > "$OUT/s$n.log" 2>&1 || grep -i "error\|no word" "$OUT/s$n.log" | head -5
  first=$(ls "$OUT/s$n" | head -1); pad=$(echo "$first" | sed 's/[^0-9]//g' | awk '{print length($0)}')
  ffmpeg -loglevel error -y -i "$OUT/s$n/element-%0${pad}d.jpeg" -vf "scale=270:-1,tile=7x4" -frames:v 1 "$OUT/s${n}_sheet.jpg"
}
while [ $# -gt 0 ]; do one "$1" & [ -n "$2" ] && one "$2" & wait; shift; [ $# -gt 0 ] && shift; done
rm -rf "$OUT/bundle"; ls "$OUT"
