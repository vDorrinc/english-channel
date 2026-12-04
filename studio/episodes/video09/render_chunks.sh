#!/bin/sh
# Low-memory chunked render: each chunk retried up to 3x; finished chunks are kept, so a rerun resumes.
# usage: sh render_chunks.sh V09 v09_video.mp4
COMP=$1; OUT=$2; N=14489; STEP=1811
cd "/c/English Channel/studio"; R=episodes/video09/renders; P=$R/parts_$COMP; mkdir -p $P; : > $P/list.txt
s=0; i=0
while [ $s -lt $N ]; do
  e=$((s+STEP-1)); [ $e -ge $N ] && e=$((N-1)); f=$P/p$i.mp4
  if [ ! -f $f.done ]; then
    for try in 1 2 3; do
      npx remotion render src/index.ts $COMP $f --muted --concurrency=2 --frames=$s-$e > $P/p$i.log 2>&1 && { touch $f.done; break; }
      echo "chunk $i try $try failed"
    done
    [ -f $f.done ] || { echo "chunk $i FAILED"; exit 1; }
  fi
  echo "file 'p$i.mp4'" >> $P/list.txt; echo "chunk $i ok ($s-$e)"
  s=$((e+1)); i=$((i+1))
done
ffmpeg -y -v error -f concat -safe 0 -i $P/list.txt -c copy $R/$OUT && echo "joined $OUT"
