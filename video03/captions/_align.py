import json, re, sys
SP = sys.argv[1]
cues = json.load(open('../assets/cues.json', encoding='utf-8')) + json.load(open('../assets/cues2.json', encoding='utf-8'))
END = 501.22

# speech islands from silencedetect
sil = []
cur = None
for line in open(SP, encoding='ascii', errors='ignore'):
    m = re.search(r'silence_start: ([\d.]+)', line)
    if m: cur = float(m.group(1))
    m = re.search(r'silence_end: ([\d.]+)', line)
    if m and cur is not None: sil.append((cur, float(m.group(1)))); cur = None
if cur is not None: sil.append((cur, END))
isl = []
t = 0.0
for a, b in sil:
    if a > t: isl.append((t, a))
    t = b
if t < END: isl.append((t, END))

# merge cues with same/backwards start
merged = []
for t0, txt in cues:
    if merged and t0 <= merged[-1][0] + 0.05:
        merged[-1][1] += ' ' + txt
    else:
        merged.append([t0, txt])

def snap_start(t0):
    # sentence start: move to the nearest island start within 0.6s
    best = min(isl, key=lambda r: abs(r[0] - t0))
    return best[0] if abs(best[0] - t0) < 0.6 else t0

starts = [snap_start(c[0]) for c in merged]
words = []
for i, (t0, txt) in enumerate(merged):
    s = starts[i]
    e = starts[i + 1] if i + 1 < len(merged) else END
    segs = [(max(a, s), min(b, e)) for a, b in isl if b > s and a < e]
    segs = [g for g in segs if g[1] - g[0] > 0.02] or [(s, e)]
    total = sum(b - a for a, b in segs)
    toks = txt.split()
    w = [len(re.sub(r'[^\w]', '', x)) + 1.5 for x in toks]
    W = sum(w)
    def at(f):
        d = f * total
        for a, b in segs:
            if d <= b - a + 1e-9: return a + d
            d -= b - a
        return segs[-1][1]
    c = 0
    for tok, ww in zip(toks, w):
        ws, we = at(c / W), at((c + ww) / W)
        c += ww
        words.append({'text': tok, 'start': round(ws, 3), 'end': round(we, 3), 'sent': i})

# groups: <=4 words, break at sentence end, punctuation, or 0.15s gap
runs = []
g = []
for k, wd in enumerate(words):
    if g:
        prev = g[-1]
        gap = wd['start'] - prev['end']
        if wd['sent'] != prev['sent'] or gap >= 0.15 or re.search(r'[.?!,:;]$', prev['text']):
            runs.append(g); g = []
    g.append(wd)
if g: runs.append(g)
groups = []
for r in runs:
    n = -(-len(r) // 4)
    base, extra = divmod(len(r), n)
    i = 0
    for j in range(n):
        sz = base + (1 if j < extra else 0)
        groups.append(r[i:i + sz]); i += sz

out = []
for k, g in enumerate(groups):
    st = g[0]['start'] - 0.05
    en = g[-1]['end'] + 0.25
    if k + 1 < len(groups): en = min(en, groups[k + 1][0]['start'] - 0.05)
    out.append({'start': round(max(0.15, st), 3), 'end': round(max(en, st + 0.4), 3), 'words': g})
json.dump(out, open('groups.json', 'w', encoding='utf-8'), ensure_ascii=False)

def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h:02}:{m:02}:{s:06.3f}'.replace('.', ',')
# SRT for YouTube: sentence level
with open('../renders/Video03_captions_EN.srt', 'w', encoding='utf-8') as f:
    for i, (t0, txt) in enumerate(merged):
        e = (starts[i + 1] - 0.05) if i + 1 < len(merged) else END
        f.write(f'{i+1}\n{ts(starts[i])} --> {ts(e)}\n{txt}\n\n')
print(len(words), 'words', len(groups), 'groups', len(isl), 'islands')
