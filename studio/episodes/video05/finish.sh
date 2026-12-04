#!/bin/sh
# mux mix onto the silent renders, master to -14 LUFS, QA
set -e
cd "/c/English Channel/studio/episodes/video05/renders"
A=../audio/mix_full.wav
ffmpeg -y -v error -i v05_video.mp4 -i $A -map 0:v -map 1:a -c:v copy -c:a pcm_s16le -shortest raw.mkv
python ../../../tools/master.py raw.mkv Video05_FINAL.mp4
ffmpeg -y -v error -i v05_clean_video.mp4 -i $A -map 0:v -map 1:a -c:v copy -c:a pcm_s16le -shortest raw_clean.mkv
python ../../../tools/master.py raw_clean.mkv v05_clean_nosubs.mp4
python ../../../tools/qa.py Video05_FINAL.mp4 --expect-duration 240.4 --report ../qa-report.md --sheet qa_sheet.jpg
