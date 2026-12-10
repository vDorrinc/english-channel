#!/bin/sh
# mux mix onto the silent render, master to -14 LUFS, QA
set -e
cd "/c/English Channel/studio/episodes/video07/renders"
A=../audio/mix_full.wav
ffmpeg -y -v error -i v07_video.mp4 -i $A -map 0:v -map 1:a -c:v copy -c:a pcm_s16le -shortest raw.mkv
python ../../../tools/master.py raw.mkv Video07_FINAL.mp4 --tp -1.5
python ../../../tools/qa.py Video07_FINAL.mp4 --expect-duration 426.32 --report ../qa-report.md --sheet qa_sheet.jpg
