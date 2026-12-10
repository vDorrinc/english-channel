"""Assemble Video 07 VO: lead-in + part1..5 (with story pauses) -> vo_full.wav + words.json (script spelling, whisper timing).
The VO was generated without <break> tags (to save ElevenLabs credits), so the dramatic pauses are added here:
PAUSES[n] = [(phrase that starts after the pause, seconds of silence), ...]."""
import re, json, subprocess, difflib, os
ROOT = r'C:\English Channel'
A = ROOT + '/studio/episodes/video07/audio'
OUT = ROOT + r'\studio\episodes\video07\vo_build'
PUB = ROOT + r'\studio\public\episodes\video07'
os.makedirs(PUB, exist_ok=True)
md = open(ROOT + r'\Video07_ElevenLabs_Voiceover.md', encoding='utf-8').read()
parts = {int(m.group(1)): m.group(2) for m in re.finditer(r'## PART (\d)[^\n]*\n```\n(.*?)```', md, re.S)}
PW = json.load(open(OUT + r'\parts_words.json'))
LEAD, GAP = 1.0, 0.7
PAUSES = {
    1: [("You're Max", 0.8), ("Same, Mom", 0.4), ("By breakfast", 0.5), ("Fair", 0.3), ("Tyler shows up", 0.5)],
    2: [("His tag says something", 0.6), ("That's the first one", 0.6), ("After that", 0.4), ("And then there's Nora", 0.6),
        ("And her tag changes", 0.5), ("So that's a new rule", 0.3)],
    3: [("Danny to forgive me", 0.6), ("Your father and I", 0.4), ("At home", 0.7), ("Her tag says, Danny", 0.6), ("Your dad's name", 0.5),
        ("Both things are true", 0.5), ("So you tell her", 0.5), ("And her tag changes", 0.6), ("Then I'm driving", 0.4)],
    4: [("Somewhere past", 0.6), ("You remember", 0.5), ("Mom stops the car", 0.4), ("You walk toward", 0.7), ("Hi, Max", 0.9),
        ("That's the first time", 0.6), ("So it was him", 0.5), ("Ten years ago", 0.5), ("And then his tag", 0.6),
        ("Take Max with me", 1.2), ("With you where", 0.6), ("Behind you", 0.9), ("For ten years", 0.5)],
    5: [("Not tonight, Dad", 0.8), ("His tag changes", 0.6), ("He puts a small box", 0.5), ("Then it's midnight", 0.8),
        ("In the car", 1.0), ("This one's your mom's", 0.5), ("Your mom looks", 0.5), ("So, if you could", 1.0)],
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
for n in range(1, 6):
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
    if n < 5: segs.append(('sil', GAP)); t += GAP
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
