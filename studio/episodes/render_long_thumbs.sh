#!/bin/sh
# V07 + V08 thumbnails (Max in front): bundle once, two stills at a time.  usage: sh render_long_thumbs.sh OUTDIR
cd "$(dirname "$0")/.." || exit 1
O=$1; mkdir -p "$O"; npx remotion bundle src/index.ts --out-dir "$O/bundle" > "$O/bundle.log" 2>&1 || { tail "$O/bundle.log"; exit 1; }
for v in 07 08; do npx remotion still "$O/bundle" V${v}Thumb "$O/v$v.jpg" --image-format=jpeg --jpeg-quality=92 --log=error & done; wait; rm -rf "$O/bundle"
