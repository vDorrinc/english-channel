import json, subprocess, numpy as np
def load(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.int16).astype(np.float32)/32768
from faster_whisper import WhisperModel
A = r'C:\English Channel\studio\episodes\video05\audio'
m = WhisperModel('small.en', device='cpu', compute_type='int8')
out = {}
for n in range(1, 6):
    name = f'part {n}'
    segs, _ = m.transcribe(load(A + '/' + name + '.mp3'), word_timestamps=True, beam_size=5, language='en')
    ws = [{'text': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3)} for s in segs for w in s.words]
    out[name] = ws
    print(name, len(ws), ' '.join(w['text'] for w in ws), flush=True)
json.dump(out, open(r'C:\English Channel\studio\episodes\video05\vo_build\parts_words.json', 'w'), indent=0)
