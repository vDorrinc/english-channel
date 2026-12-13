"""Assemble Video 08 VO: lead-in + part1..5 (with story pauses) -> vo_full.wav + words.json (script spelling, whisper timing).
The VO was generated without <break> tags (to save ElevenLabs credits), so the dramatic pauses are added here:
PAUSES[n] = [(phrase that starts after the pause, seconds of silence), ...]."""
import re, json, subprocess, difflib, os
ROOT = r'C:\English Channel'
A = ROOT + '/studio/episodes/video08/audio'
OUT = ROOT + r'\studio\episodes\video08\vo_build'
PUB = ROOT + r'\studio\public\episodes\video08'
os.makedirs(PUB, exist_ok=True)
md = open(ROOT + r'\Video08_ElevenLabs_Voiceover.md', encoding='utf-8').read()
parts = {int(m.group(1)): m.group(2) for m in re.finditer(r'## PART (\d)[^\n]*\n```\n(.*?)```', md, re.S)}
PW = json.load(open(OUT + r'\parts_words.json'))
LEAD, GAP = 1.0, 0.7
PAUSES = {
    1: [("You're Max", 0.8), ("She reads the note", 0.4), ("She doesn't look scared", 0.4), ("Then she stretches", 0.6), ("And there's a horse", 0.7),
        ("Then, through her fingers", 0.5), ("And it is", 0.5), ("So now you know", 0.7), ("You have until midnight", 0.4)],
    2: [("Your mom looks up", 0.3), ("It is", 0.6), ("You pull her back", 0.4), ("Big mistake", 0.5), ("Max, your room", 0.4), ("Three pigs", 0.6),
        ("You laugh", 0.5), ("Pop", 0.5), ("And from downstairs", 0.4), ("You whisper", 0.7), ("The extra moms", 0.6), ("Apparently", 0.5),
        ("So you try something good", 0.8), ("Then she says", 0.5), ("Every envelope", 0.6), ("She laughs", 0.4)],
    3: [("Your mom stopped talking", 0.5), ("Pass the potatoes", 0.4), ("It's the quietest", 0.6), ("So you write", 0.8), ("She looks at it", 0.5),
        ("Then go", 1.2), ("Ten years ago", 0.8), ("And the stone heard", 0.7), ("He walked out", 0.5), ("I made him go", 0.9), ("She didn't", 0.6),
        ("She writes one more", 0.8), ("You write", 0.8), ("She shakes her head", 0.5), ("And she hasn't", 0.6)],
    4: [("She looks right at you", 0.6), ("You're going to be okay", 1.0), ("And for the first time", 0.9), ("The bad stuff", 0.6),
        ("Then your phone", 1.0), ("I felt that", 0.4), ("So, if everything", 1.0)],
}
def run(a): return subprocess.run(a, capture_output=True, text=True, errors='replace')
def dur(p): return float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).stdout)
norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
def toks(txt): return re.sub(r'<break[^>]*>', ' ', txt).split()

def align(script_tokens, wh):
    """map script tokens onto whisper word times (difflib on normalised words)"""
    a = [norm(t) for t in script_tokens]; b = [norm(w['text']) for w in wh]
    out = [None] * len(a)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): out[i1 + k] = (wh[j1 + k]['start'], wh[j1 + k]['end'])
        elif tag in ('replace', 'delete'):
            if j2 > j1: s, e = wh[j1]['start'], wh[j2 - 1]['end']
            else:
                s = wh[j1 - 1]['end'] if j1 > 0 else 0.0
                e = wh[j1]['start'] if j1 < len(wh) else s + 0.3 * (i2 - i1)
                if e - s < 0.15 * (i2 - i1): e = s + 0.25 * (i2 - i1)
            n = i2 - i1
            for k in range(n): out[i1 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
    return [{'text': t, 'start': x[0], 'end': x[1]} for t, x in zip(script_tokens, out)]

def find_phrase(ws, phrase, after_idx):
    p = [norm(x) for x in phrase.split()]
    for i in range(after_idx, len(ws) - len(p) + 1):
        if [norm(ws[i + k]['text']) for k in range(len(p))] == p: return i
    raise SystemExit(f'phrase not found: {phrase!r}')

segs, words, t = [('sil', LEAD)], [], LEAD
PARTS = [n for n in range(1, 5) if os.path.exists(A + f'/part{n}_clean.wav') and f'part{n}' in PW]
print('parts', PARTS)
for n in PARTS:
    src = A + f'/part{n}_clean.wav'; D = dur(src)
    ws = align(toks(parts[n]), PW[f'part{n}'])
    cuts, idx = [], 0           # (cut time in part, pause seconds, first word index after the cut)
    for phrase, sec in PAUSES[n]:
        i = find_phrase(ws, phrase, idx); idx = i + 1
        cut = (ws[i - 1]['end'] + ws[i]['start']) / 2 if i > 0 else ws[i]['start']
        cuts.append((cut, sec, i))
    bounds = [0.0] + [c[0] for c in cuts] + [D]
    shift, ci = t, 0
    for k in range(len(bounds) - 1):
        a, b = bounds[k], bounds[k + 1]
        segs.append((src, a, b))
        lo = cuts[k - 1][2] if k > 0 else 0
        hi = cuts[k][2] if k < len(cuts) else len(ws)
        for w in ws[lo:hi]:
            words.append({'text': w['text'], 'start': round(w['start'] - a + shift, 3), 'end': round(w['end'] - a + shift, 3)})
        shift += b - a
        if k < len(cuts): segs.append(('sil', cuts[k][1])); shift += cuts[k][1]
    t = shift
    if n != PARTS[-1]: segs.append(('sil', GAP)); t += GAP
segs.append(('sil', 3.0)); t += 3.0   # tail for end card
lst = []
for i, s in enumerate(segs):
    f = OUT + '/seg%02d.wav' % i
    if s[0] == 'sil': run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(s[1]), f])
    else: run(['ffmpeg', '-y', '-v', 'error', '-i', s[0], '-af', f'atrim={s[1]}:{s[2]},asetpts=PTS-STARTPTS', '-ar', '48000', '-ac', '1', f])
    lst.append(f"file '{f}'")
open(OUT + r'\list.txt', 'w').write('\n'.join(lst))
r = run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + r'\list.txt', '-c:a', 'pcm_s16le', PUB + r'\vo_full.wav'])
print(r.stderr[-300:])
for f in os.listdir(OUT):
    if re.match(r'seg\d+\.wav', f): os.remove(os.path.join(OUT, f))
for w in words: w.setdefault('spk', 'nar')
json.dump(words, open(PUB + r'\words.json', 'w', encoding='utf-8'), ensure_ascii=False)
json.dump({'total': round(t, 3)}, open(PUB + r'\meta.json', 'w'))
print('total', round(t, 2), 'real', dur(PUB + r'\vo_full.wav'), 'words', len(words))
s0, cur, lines = None, [], []
for w in words:
    if s0 is None: s0 = w['start']
    cur.append(w['text'])
    if re.search(r'[.?!]["”]?$', w['text']):
        lines.append(f"{s0:7.2f} {' '.join(cur)}"); s0, cur = None, []
open(OUT + r'\sentences.txt', 'w', encoding='utf-8').write('\n'.join(lines))
print('\n'.join(lines))
