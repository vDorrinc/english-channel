"""Whisper word timings for V07 VO parts. usage: python transcribe_parts.py 1 [2 ...] (keeps parts already done)"""
import json, os, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
A = r'C:\English Channel\studio\episodes\video07\audio'
PWF = r'C:\English Channel\studio\episodes\video07\vo_build\parts_words.json'
def load(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.int16).astype(np.float32) / 32768
m = WhisperModel('small.en', device='cpu', compute_type='int8')
out = json.load(open(PWF)) if os.path.exists(PWF) else {}
for n in map(int, sys.argv[1:]):
    name = f'part{n}'
    segs, _ = m.transcribe(load(A + '/' + name + '.mp3'), word_timestamps=True, beam_size=5, language='en')
    out[name] = [{'text': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3)} for s in segs for w in s.words]
    print(name, len(out[name]), flush=True)
json.dump(out, open(PWF, 'w'), indent=0)
