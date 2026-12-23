#!/bin/sh
# renders the 12 covers (VSCovers) -> covers/cover_sN.jpg + covers_sheet.jpg.   usage: sh covers.sh
cd "$(dirname "$0")/../.." || exit 1
O=episodes/vshorts/covers; T=$O/_seq
npx remotion render src/index.ts VSCovers $T --sequence --image-format=jpeg --jpeg-quality=92 --concurrency=4 --log=error || exit 1
i=1; for f in $(ls $T/*.jp*g | sort -V); do mv "$f" $O/cover_s$i.jpg; i=$((i+1)); done; rmdir $T
ffmpeg -y -v error -i $O/cover_s%d.jpg -vf "scale=360:-1,tile=4x3" -frames:v 1 $O/covers_sheet.jpg
