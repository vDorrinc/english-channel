"""words.json -> SRT: phrases break on . ? ! , or at 7 words / 42 chars; max 2.6 s gap inside a cue."""
import json, re
R = 'C:/English Channel/studio'
W = json.load(open(R + '/public/episodes/video05/words.json', encoding='utf-8'))
def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)) % 1000:03d}"
cues, cur = [], []
for i, w in enumerate(W):
    if cur and (w['start'] - cur[-1]['end'] > 0.8): cues.append(cur); cur = []
    cur.append(w); txt = ' '.join(x['text'] for x in cur)
    punct = lambda x: re.search(r'[.?!,:;]["”]?$', x['text'])
    nx = W[i + 1] if i + 1 < len(W) else None
    soft = (len(cur) >= 7 or len(txt) >= 42) and not (nx and punct(nx) and len(txt) + len(nx['text']) <= 52 and nx['start'] - w['end'] < 0.5)
    end = (punct(w) and (len(cur) >= 2 or not w['text'].endswith(','))) or soft
    if end: cues.append(cur); cur = []
if cur: cues.append(cur)
out = []
for n, c in enumerate(cues, 1):
    s, e = c[0]['start'], c[-1]['end']
    nxt = cues[n][0]['start'] if n < len(cues) else e + 1
    e = min(max(e + 0.15, s + 0.7), nxt - 0.02)
    out.append(f"{n}\n{ts(s)} --> {ts(e)}\n{' '.join(x['text'] for x in c)}\n")
open(R + '/episodes/video05/renders/Video05_captions_EN.srt', 'w', encoding='utf-8').write('\n'.join(out))
print(len(cues), 'cues')
