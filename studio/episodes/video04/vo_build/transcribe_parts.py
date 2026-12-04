import json, sys, subprocess, numpy as np
def load(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.int16).astype(np.float32)/32768
from faster_whisper import WhisperModel
A = r'C:\English Channel\Audio'
m = WhisperModel('small.en', device='cpu', compute_type='int8')
out = {}
for name in ['part 1', 'part 2', 'part 3', 'part 4', 'part 5', 'part 6', 'dad']:
    segs, _ = m.transcribe(load(f'{A}\{name}.mp3'), word_timestamps=True, beam_size=5, language='en')
    ws = [{'text': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3)} for s in segs for w in s.words]
    out[name] = ws
    print(name, len(ws), ' '.join(w['text'] for w in ws)[:2000], flush=True)
json.dump(out, open(r'C:\English Channel\studio\episodes\video04\vo_build\parts_words.json', 'w'), indent=0)
