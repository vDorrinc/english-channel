"""Assemble Video 04 VO: lead-in + part1..6 (dad line inserted in part 5) -> vo_full.wav + words.json (script spelling, whisper timing)."""
import re, json, subprocess, difflib
ROOT = r'C:\English Channel'
A = ROOT + r'\Audio'
OUT = ROOT + r'\studio\episodes\video04\vo_build'
PUB = ROOT + r'\studio\public\episodes\video04'
import os; os.makedirs(PUB, exist_ok=True)
md = open(ROOT + r'\Video04_ElevenLabs_Voiceover.md', encoding='utf-8').read()
parts = {int(m.group(1)): m.group(2) for m in re.finditer(r'## PART (\d)[^\n]*\n```\n(.*?)```', md, re.S)}
dad_txt = re.search(r'## DAD[^\n]*\n```\n(.*?)```', md, re.S).group(1)
PW = json.load(open(OUT + r'\parts_words.json'))
LEAD, GAP, DGAP = 1.2, 0.55, 0.45
def run(a): return subprocess.run(a, capture_output=True, text=True, errors='replace')
def dur(p): return float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).stdout)
norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
def toks(txt): return re.sub(r'<break[^>]*>', ' ', txt).split()

def align(script_tokens, wh, off):
    """map script tokens onto whisper word times (difflib on normalised words)"""
    a = [norm(t) for t in script_tokens]; b = [norm(w['text']) for w in wh]
    out = [None] * len(a)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): out[i1 + k] = (wh[j1 + k]['start'], wh[j1 + k]['end'])
        elif tag == 'replace' or (tag == 'delete'):
            if j2 > j1: s, e = wh[j1]['start'], wh[j2 - 1]['end']
            else:
                s = wh[j1 - 1]['end'] if j1 > 0 else 0.0
                e = wh[j1]['start'] if j1 < len(wh) else s + 0.3 * (i2 - i1)
                if e - s < 0.15 * (i2 - i1): e = s + 0.25 * (i2 - i1)
            n = i2 - i1
            for k in range(n): out[i1 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
    return [{'text': t, 'start': round(x[0] + off, 3), 'end': round(x[1] + off, 3)} for t, x in zip(script_tokens, out)]

segs, words, t = [], [], LEAD
segs.append(('sil', LEAD))
for n in range(1, 7):
    src = f'{A}\part {n}.mp3'; D = dur(src); wh = PW[f'part {n}']
    if n == 5:
        before, after = parts[5].split('[DAD 1]')
        tb, ta = toks(before), toks(after)
        # cut after the word "you." that ends "addressed to you."
        idx = max(i for i, w in enumerate(wh) if norm(w['text']) == 'you' and i > 0 and norm(wh[i - 1]['text']) == 'to')
        cut = (wh[idx]['end'] + wh[idx + 1]['start']) / 2
        words += align(tb, wh[:idx + 1], t); segs.append((src, 0, cut)); t += cut
        segs.append(('sil', DGAP)); t += DGAP
        dsrc = f'{A}\dad.mp3'; dd = dur(dsrc)
        dw = align(toks(dad_txt), PW['dad'], t); [w.update(spk='dad') for w in dw]; words += dw
        dad_span = (t, t + dd)
        segs.append((dsrc, 0, dd)); t += dd
        segs.append(('sil', DGAP)); t += DGAP
        rest = [dict(w, start=w['start'] - cut, end=w['end'] - cut) for w in wh[idx + 1:]]
        words += align(ta, rest, t); segs.append((src, cut, D)); t += D - cut
    else:
        words += align(toks(parts[n]), wh, t); segs.append((src, 0, D)); t += D
    part_end = t
    if n < 6: segs.append(('sil', GAP)); t += GAP
segs.append(('sil', 2.5)); t += 2.5   # tail for end card
# render
lst = []
for i, s in enumerate(segs):
    f = f'{OUT}\seg{i:02d}.wav'
    if s[0] == 'sil': run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(s[1]), f])
    else: run(['ffmpeg', '-y', '-v', 'error', '-i', s[0], '-af', f'atrim={s[1]}:{s[2]},asetpts=PTS-STARTPTS', '-ar', '48000', '-ac', '1', f])
    lst.append(f"file '{f}'")
open(OUT + r'\list.txt', 'w').write('\n'.join(lst))
r = run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + r'\list.txt', '-c:a', 'pcm_s16le', PUB + r'\vo_full.wav'])
print(r.stderr[-300:])
for w in words: w.setdefault('spk', 'nar')
json.dump(words, open(PUB + r'\words.json', 'w', encoding='utf-8'), ensure_ascii=False)
json.dump({'total': round(t, 3), 'dad': [round(x, 3) for x in dad_span]}, open(PUB + r'\meta.json', 'w'))
print('total', round(t, 2), 'real', dur(PUB + r'\vo_full.wav'), 'dad', dad_span, 'words', len(words))
# readable dump: sentence start times
s0, cur = None, []
for w in words:
    if s0 is None: s0 = w['start']
    cur.append(w['text'])
    if re.search(r'[.?!]["”]?$', w['text']):
        print(f"{s0:7.2f} {w['spk'][0]} {' '.join(cur)}"); s0, cur = None, []
