import re, json, subprocess, os
ROOT = r'C:\English Channel'
AUD = ROOT + r'\Audio'
OUT = ROOT + r'\video02\vo_build'
md = open(ROOT + r'\Video02_ElevenLabs_Voiceover.md', encoding='utf-8').read()
parts = {}
for m in re.finditer(r'## PART (\d)[^\n]*\n```\n(.*?)```', md, re.S):
    parts[int(m.group(1))] = m.group(2)

DAD = [(0.0, 1.83), (2.67, 8.16), (8.79, 9.34), (9.87, 11.98), (12.81, 15.44),
       (16.04, 21.01), (21.58, 25.17), (25.83, 28.18), (28.85, 30.59)]
DAD_TXT = ["Morning, buddy. You okay?",
           "Bitcoin? It's like seven hundred dollars, buddy. That's a lot of money for internet coins.",
           "Hold this.", "Oh yeah? You a fortune teller now?", "Max. How did you know about the game?",
           "The cave. With the paintings. I've been dreaming about it every night for a month.",
           "I thought I was losing my mind, buddy. I didn't know it was real.",
           "Do you still have the stone? The one with the spiral?", "Keep it. Always."]

def run(a):
    return subprocess.run(a, capture_output=True, text=True, encoding='utf-8', errors='replace')

def islands(path, dur, noise='-38dB', d=0.12):
    r = run(['ffmpeg', '-hide_banner', '-i', path, '-af', f'silencedetect=noise={noise}:d={d}', '-f', 'null', '-'])
    sil, cur = [], None
    for line in r.stderr.splitlines():
        m = re.search(r'silence_start: ([\d.]+)', line)
        if m: cur = float(m.group(1))
        m = re.search(r'silence_end: ([\d.]+)', line)
        if m and cur is not None: sil.append((cur, float(m.group(1)))); cur = None
    if cur is not None: sil.append((cur, dur))
    isl, t = [], 0.0
    for a, b in sil:
        if a > t + 0.01: isl.append((t, a))
        t = b
    if t < dur: isl.append((t, dur))
    return isl, sil

def dur_of(p):
    return float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).stdout)

segments = []   # list of (file, start, end, text)
for n in range(1, 8):
    src = f'{AUD}\\{n}.mp3'
    D = dur_of(src)
    isl, sil = islands(src, D)
    txt = parts[n]
    # tokens with dad markers as split points
    pieces = re.split(r'(\[DAD \d\])', re.sub(r'<break[^>]*>', ' ', txt))
    words, marks = [], []   # marks: (word_index_before_marker, dad_no)
    for p in pieces:
        m = re.match(r'\[DAD (\d)\]', p)
        if m: marks.append((len(words), int(m.group(1)))); continue
        words += p.split()
    W = [len(re.sub(r'[^\w]', '', w)) + 1.5 for w in words]
    total = sum(b - a for a, b in isl)
    def at(f):
        d = f * total
        for a, b in isl:
            if d <= b - a + 1e-9: return a + d
            d -= b - a
        return isl[-1][1]
    cum = [0]
    for w in W: cum.append(cum[-1] + w)
    cuts, used, last = [], set(), 0.0
    for wi, dn in marks:
        tt = at(cum[wi] / cum[-1])
        if wi >= len(words):            # marker at the very end of the part
            cuts.append((D, dn, tt, None)); continue
        # nearest unused silence gap (>=0.45 s) after the previous cut
        gaps = [(a, b) for a, b in sil if b - a >= 0.45 and b < D - 0.05 and (a + b) / 2 > last + 0.3 and (a, b) not in used]
        g = min(gaps, key=lambda x: abs((x[0] + x[1]) / 2 - tt))
        used.add(g); last = (g[0] + g[1]) / 2
        cuts.append((last, dn, tt, g))
    pos = 0.0
    for c, dn, tt, g in cuts:
        if c - pos > 0.05: segments.append(('N', n, pos, c))
        segments.append(('D', dn, *DAD[dn - 1]))
        pos = c
    if D - pos > 0.05: segments.append(('N', n, pos, D))
    print(f'part {n}: {D:.1f}s, dad cuts:', [(dn, round(c, 2), round(tt, 2)) for c, dn, tt, g in cuts])

# build concat with small padding around dad lines and between parts
lst, offs, t = [], [], 0.0
tmp = OUT + r'\seg'
os.makedirs(tmp, exist_ok=True)
for i, s in enumerate(segments):
    kind = s[0]
    src = f'{AUD}\\{s[1]}.mp3' if kind == 'N' else f'{AUD}\\Dad.mp3'
    a, b = s[2], s[3]
    pre = 0.25 if kind == 'D' else 0.0
    post = 0.35 if kind == 'D' else (0.45 if (i + 1 < len(segments) and segments[i + 1][0] == 'N') else 0.0)
    f = f'{tmp}\\s{i:02d}.wav'
    af = f'atrim={a}:{b},asetpts=PTS-STARTPTS'
    if kind == 'D': af += ',volume=1.12'
    af += f',adelay={int(pre*1000)}|{int(pre*1000)},apad=pad_dur={post}'
    run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', src, '-af', af, '-ar', '44100', '-ac', '1', f])
    d = dur_of(f)
    offs.append({'i': i, 'kind': kind, 'id': s[1], 'src_a': round(a, 3), 'src_b': round(b, 3), 't0': round(t, 3), 'dur': round(d, 3)})
    lst.append(f"file '{f}'")
    t += d
open(OUT + r'\list.txt', 'w').write('\n'.join(lst))
json.dump(offs, open(OUT + r'\segments.json', 'w'), indent=1)
r = run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + r'\list.txt', OUT + r'\vo_raw.wav'])
print('raw total', round(t, 2), r.stderr[-300:])
