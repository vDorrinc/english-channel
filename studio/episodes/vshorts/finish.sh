#!/bin/sh
# voice-over -> finished Short.   usage: sh finish.sh 1 2 3 4      (needs vo/sN.mp3; run vo_gen.py first)
set -e
cd "$(dirname "$0")"
python timing.py vo "$@"
python mix.py "$@"
for n in "$@"; do
  (cd ../.. && npx remotion render src/index.ts VS$n episodes/vshorts/renders/s${n}_silent.mp4 --crf=16 --concurrency=3 --muted)
  D=$(python -c "import json;print(json.load(open('../../public/episodes/vshorts/s$n.json',encoding='utf-8'))['seconds'])")
  ffmpeg -y -v error -i renders/s${n}_silent.mp4 -i renders/mix_s$n.wav -map 0:v -map 1:a -c:v copy -c:a pcm_s16le -shortest renders/raw_s$n.mkv
  python ../../tools/master.py renders/raw_s$n.mkv renders/VShort_${n}_FINAL.mp4 --tp -1.5
  python ../../tools/qa.py renders/VShort_${n}_FINAL.mp4 --expect-duration $D --report renders/qa_s$n.md --sheet renders/qa_s$n.jpg
done
