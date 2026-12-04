import re, json, subprocess
ROOT = r'C:\English Channel'
md = open(ROOT + r'\Video02_ElevenLabs_Voiceover.md', encoding='utf-8').read()
parts = {int(m.group(1)): m.group(2) for m in re.finditer(r'## PART (\d)[^\n]*\n```\n(.*?)```', md, re.S)}
segs = json.load(open(ROOT + r'\video02\vo_build\segments.json'))
DAD_TXT = ["Morning, buddy. You okay?",
           "Bitcoin? It's like seven hundred dollars, buddy. That's a lot of money for internet coins.",
           "Hold this.", "Oh yeah? You a fortune teller now?", "Max. How did you know about the game?",
           "The cave. With the paintings. I've been dreaming about it every night for a month.",
           "I thought I was losing my mind, buddy. I didn't know it was real.",
           "Do you still have the stone? The one with the spiral?", "Keep it. Always."]
VO = ROOT + r'\video02\assets\vo_full.wav'
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', VO, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True, errors='replace')
sil, cur = [], None
for line in r.stderr.splitlines():
    m = re.search(r'silence_start: ([\d.]+)', line)
    if m: cur = float(m.group(1))
    m = re.search(r'silence_end: ([\d.]+)', line)
    if m and cur is not None: sil.append((cur, float(m.group(1)))); cur = None
END = 477.17
isl, t = [], 0.0
for a, b in sil:
    if a > t + 0.01: isl.append((t, a))
    t = b
if t < END: isl.append((t, END))

# text chunk for each N segment: the part text split at dad markers
chunks = {}
for n, txt in parts.items():
    clean = re.sub(r'<break[^>]*>', ' ', txt)
    chunks[n] = [re.sub(r'\s+', ' ', c).strip() for c in re.split(r'\[DAD \d\]', clean)]
counter = {}
cues, words_out = [], []
for s in segs:
    t0, t1 = s['t0'], s['t0'] + s['dur']
    if s['kind'] == 'D':
        text = DAD_TXT[s['id'] - 1]; speaker = 'dad'
    else:
        k = counter.get(s['id'], 0); counter[s['id']] = k + 1
        text = chunks[s['id']][k]; speaker = 'nar'
    sg = [(max(a, t0), min(b, t1)) for a, b in isl if b > t0 and a < t1]
    sg = [g for g in sg if g[1] - g[0] > 0.02] or [(t0, t1)]
    total = sum(b - a for a, b in sg)
    toks = text.split()
    W = [len(re.sub(r'[^\w]', '', w)) + 1.5 for w in toks]
    def at(f):
        d = f * total
        for a, b in sg:
            if d <= b - a + 1e-9: return a + d
            d -= b - a
        return sg[-1][1]
    c = 0; sent_start = None; sent = []
    for tok, w in zip(toks, W):
        ws, we = at(c / sum(W)), at((c + w) / sum(W)); c += w
        words_out.append({'text': tok, 'start': round(ws, 3), 'end': round(we, 3), 'spk': speaker})
        if sent_start is None: sent_start = ws
        sent.append(tok)
        if re.search(r'[.?!]["\u201d]?$', tok):
            cues.append([round(sent_start, 2), ' '.join(sent), speaker]); sent, sent_start = [], None
    if sent: cues.append([round(sent_start, 2), ' '.join(sent), speaker])
json.dump(cues, open(ROOT + r'\video02\assets\cues.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump(words_out, open(ROOT + r'\video02\assets\words.json', 'w', encoding='utf-8'), ensure_ascii=False)
for c in cues: print(f'{c[0]:7.2f} {c[2][:1]} {c[1][:78]}')
