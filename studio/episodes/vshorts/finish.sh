#!/bin/sh
# voice-over -> finished Short.   usage: sh finish.sh 1 2 3 4      (needs vo/sN.mp3; run vo_gen.py first)
# bundles once, renders two Shorts at a time. KEEP=1 skips the word timing (it is already in sN.json).
cd "$(dirname "$0")" || exit 1
[ -n "$KEEP" ] || python timing.py vo "$@" || exit 1
python mix.py "$@" || exit 1
B="$(pwd -W 2>/dev/null || pwd)/renders/bundle"
(cd ../.. && npx remotion bundle src/index.ts --out-dir "$B") > renders/bundle.log 2>&1 || { tail -20 renders/bundle.log; exit 1; }
one() { set -e; n=$1
  (cd ../.. && npx remotion render "$B" VS$n episodes/vshorts/renders/s${n}_silent.mp4 --crf=16 --concurrency=3 --muted) > renders/render_s$n.log 2>&1 || { tail -5 renders/render_s$n.log; exit 1; }
  D=$(python -c "import json;print(json.load(open('../../public/episodes/vshorts/s$n.json',encoding='utf-8'))['seconds'])")
  ffmpeg -y -v error -i renders/s${n}_silent.mp4 -i renders/mix_s$n.wav -map 0:v -map 1:a -c:v copy -c:a pcm_s16le -shortest renders/raw_s$n.mkv
  python ../../tools/master.py renders/raw_s$n.mkv renders/VShort_${n}_FINAL.mp4 --tp -1.5
  python ../../tools/qa.py renders/VShort_${n}_FINAL.mp4 --expect-duration $D --report renders/qa_s$n.md --sheet renders/qa_s$n.jpg
}
bad=0
while [ $# -gt 0 ]; do (one "$1") & a=$!; b=; if [ -n "$2" ]; then (one "$2") & b=$!; fi
  wait $a || bad=1; [ -z "$b" ] || wait $b || bad=1; shift; [ $# -gt 0 ] && shift; done
rm -rf "$B"; echo "exit $bad"; exit $bad
