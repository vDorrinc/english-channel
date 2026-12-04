#!/bin/sh
# mux mix onto the silent renders, master to -14 LUFS, QA
set -e
cd "/c/English Channel/studio/episodes/video06/renders"
A=../audio/mix_full.wav
ffmpeg -y -v error -i v06_video.mp4 -i $A -map 0:v -map 1:a -c:v copy -c:a pcm_s16le -shortest raw.mkv
python ../../../tools/master.py raw.mkv Video06_FINAL.mp4 --tp -1.5
ffmpeg -y -v error -i v06_clean_video.mp4 -i $A -map 0:v -map 1:a -c:v copy -c:a pcm_s16le -shortest raw_clean.mkv
python ../../../tools/master.py raw_clean.mkv v06_clean_nosubs.mp4 --tp -1.5
python ../../../tools/qa.py Video06_FINAL.mp4 --expect-duration 606.65 --report ../qa-report.md --sheet qa_sheet.jpg
