"""Video 07 mix: VO (anchor) + music beds (sidechain-ducked) + SFX -> mix_full.wav (pre-master).
Music: the channel's YouTube Audio Library beds (V03 set) + an ORIGINAL synthesized music-box loop for the Christmas
comedy beats (generated here with numpy, not based on any existing song).
Every wish-tag pop gets a soft bell, placed from the tag times in src/episodes/v07/shots.tsx.
"""
import subprocess, json, re, os
import numpy as np
R = 'C:/English Channel'
VO = R + '/studio/public/episodes/video07/vo_full.wav'
OUT = R + '/studio/episodes/video07/audio/mix_full.wav'
N3 = R + '/video03/audio_in/norm/'
S2 = R + '/video02/audio/sfx/'
SP = R + '/studio/public/audio/sfx/'
S4 = R + '/studio/episodes/video04/audio/sfx/'
S6 = R + '/studio/episodes/video06/audio/sfx/'
S7 = R + '/studio/episodes/video07/audio/sfx/'
END = 426.32
os.makedirs(S7, exist_ok=True)
def run(a): return subprocess.run(a, capture_output=True, text=True, errors='replace')
def wav(name, x, sr=48000):
    x = np.clip(x, -1, 1); st = np.stack([x, x], 1); b = (st * 32767).astype('<i2').tobytes()
    p = S7 + name + '.wav'; r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '2', '-i', '-', p], input=b, capture_output=True); return p

# ---------------------------------------------------------------- original sounds (numpy)
SR = 48000
def bell(f, d=1.6, amp=0.3):
    t = np.arange(int(SR * d)) / SR
    return amp * (np.sin(2 * np.pi * f * t) * np.exp(-3.2 * t) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-5 * t) + 0.15 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-8 * t))
def musicbox(seconds, bpm=96, seed=0):
    """original music-box loop: G–Em–C–D arpeggios with a simple pentatonic top line"""
    rs = np.random.RandomState(seed); n8 = 60 / bpm / 2; out = np.zeros(int(SR * (seconds + 2)))
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [[67, 71, 74, 79], [64, 67, 71, 76], [60, 64, 67, 72], [62, 66, 69, 74]]
    penta = [79, 81, 83, 86, 88]
    i = 0; t = 0.0
    while t < seconds:
        ch = chords[(i // 8) % 4]; note = ch[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]]
        s = int(t * SR); b = bell(hz(note), 1.4, 0.16); out[s:s + len(b)] += b[:len(out) - s]
        if i % 4 == 0:
            top = penta[(i // 4 + rs.randint(0, 2)) % 5]; b = bell(hz(top), 1.8, 0.13); out[s:s + len(b)] += b[:len(out) - s]
        if i % 8 == 0:
            b = bell(hz(ch[0] - 24), 2.2, 0.12); out[s:s + len(b)] += b[:len(out) - s]
        i += 1; t += n8
    return out[:int(SR * seconds)]
BOX = wav('musicbox', musicbox(64))
POP = wav('tagpop', np.concatenate([bell(1568, 0.9, 0.45) + bell(2093, 0.9, 0.25)]))
LOCK = wav('lock', np.concatenate([0.9 * np.sin(2 * np.pi * 70 * np.arange(int(SR * 0.6)) / SR) * np.exp(-9 * np.arange(int(SR * 0.6)) / SR)]))
t_ = np.arange(int(SR * 0.08)) / SR
GLITCH = wav('glitch', np.concatenate([0.25 * np.sign(np.sin(2 * np.pi * 900 * t_)) * np.exp(-30 * t_), np.zeros(int(SR * 0.05))]))
rng = np.random.RandomState(4); t2 = np.arange(int(SR * 1.2)) / SR
RING = wav('ring', 0.25 * np.sin(2 * np.pi * 880 * t2) * (np.sin(2 * np.pi * 18 * t2) > 0) * (t2 < 0.9))

# ---------------------------------------------------------------- tag pops from the shot list
src = open(R + '/studio/src/episodes/v07/shots.tsx', encoding='utf8').read()
pops, changes = [], []
cur = None
for line in src.splitlines():
    m = re.match(r'\s*\{ at: ([\d.]+),', line)
    if m: cur = float(m.group(1))
    if cur is None: continue
    for tm in re.finditer(r'\{ at: ([\d.]+), text: ([^,}]+)(?:, to: [^,}]+, ch: ([\d.]+))?', line):
        a = float(tm.group(1))
        if a > 0.05 and 'scr' not in line[tm.start():tm.start() + 120]: pops.append(round(cur + a, 2))
        if tm.group(3): changes.append(round(cur + float(tm.group(3)), 2))
pops = sorted(set(pops)); print('tag pops', len(pops), 'changes', changes)

M = lambda f: N3 + f + '.wav'
FOG, STAND, MTN, LOSS, STEP = M('1_hook_Foggy'), M('2_iceage_Standoff'), M('3_camp_Scale_The_Mountain'), M('5_twist_Before_the_Loss'), M('6_end_A_Single_Step')
music = [  # file, src_start, dur, at, gain_db, fade_in, fade_out
    (FOG, 0, 12.6, 0.0, -9, 0.5, 1.2),          # hook (desert)
    (STEP, 0, 12.8, 12.0, -13, 1.0, 1.0),       # bedroom, the text
    (BOX, 0, 61.6, 24.6, -13, 0.8, 1.2),        # gold stone, rules, mailman, Tyler (music box)
    (MTN, 0, 36.6, 86.0, -14, 0.8, 1.5),        # the mall (funny)
    (BOX, 10, 0.1, 0, -60, 0, 0),               # (placeholder keeps indices stable)
    (LOSS, 0, 12.6, 122.4, -12, 1.2, 1.0),      # the kid (first one that hurts)
    (STEP, 30, 44.2, 134.7, -13, 1.0, 1.5),     # Nora
    (FOG, 30, 31.6, 178.7, -13, 1.2, 1.5),      # Professor Hart
    (LOSS, 20, 43.6, 210.2, -12, 1.5, 1.5),     # Mom
    (STEP, 80, 29.8, 253.8, -14, 1.2, 1.5),     # the drive
    (STAND, 0, 50.0, 283.4, -14, 1.5, 1.5),     # Dad
    (LOSS, 70, 26.3, 333.3, -11, 0.5, 1.2),     # the wish
    (FOG, 70, 31.2, 359.5, -11, 1.0, 0.6),      # the choice
    (STAND, 100, 21.3, 390.5, -10, 0.3, 1.0),   # midnight + stinger
    (BOX, 20, 14.6, 411.7, -11, 0.8, 2.5),      # CTA / end card
]
L2, P, F4, F6, X = (lambda f: S2 + f + '.wav'), (lambda f: SP + f + '.wav'), (lambda f: S4 + f + '.wav'), (lambda f: S6 + f + '.wav'), (lambda f: N3 + f + '.wav')
sfx = [
    # hook: desert air, fire, scrambling tag
    (X('wind_desert'), 0, 12.0, 0.0, -26, 1.0, 1.0), (X('fire'), 0, 12.0, 0.0, -22, 0.5, 1.0),
    *[(GLITCH, 0, 0.13, 1.2 + i * 0.4, -24, 0, 0.02) for i in range(12)],
    (X('synth_heart'), 0, 3.4, 8.6, -14, 0.1, 0.6), (X('synth_whoosh'), 0, 0.9, 11.6, -14, 0, 0.1),
    # bedroom: phone buzz, midnight, gold stone
    (F4('buzz'), 0, 1.0, 17.3, -14, 0, 0.1), (L2('tick'), 0, 0.5, 25.28, -12, 0, 0.05), (P('riser'), 0, 3.0, 22.4, -18, 0.4, 0.3),
    (L2('shimmer'), 0, 4.0, 25.3, -11, 0.2, 1.0), (L2('jingle'), 0, 0.6, 25.5, -16, 0, 0.1),
    # street: mail, door
    (L2('rustle'), 0, 0.7, 51.9, -18, 0, 0.1), (L2('knock'), 0, 0.6, 57.9, -14, 0, 0.1), (L2('knock'), 0, 0.6, 58.2, -15, 0, 0.1),
    (F4('scribble'), 0, 1.2, 69.4, -16, 0, 0.1),
    # mall
    (L2('jingle'), 0, 0.6, 86.2, -12, 0, 0.1), (X('crowd_talking'), 0, 36.0, 86.1, -28, 1.0, 1.5), (X('crowd_talking'), 0, 46.0, 134.8, -32, 1.0, 2.0),
    (P('sting_surprise'), 0, 1.6, 90.9, -16, 0, 0.3), (F4('click'), 0, 0.3, 112.9, -14, 0, 0.05),
    # Nora: the call
    (RING, 0, 1.2, 147.4, -16, 0, 0.1), (RING, 0, 1.2, 148.8, -16, 0, 0.1), (F4('click'), 0, 0.3, 151.0, -14, 0, 0.05),
    (L2('shimmer'), 0, 4.0, 154.8, -16, 0.2, 1.0),
    # street dusk
    (P('wind_pine'), 0, 31.0, 178.8, -30, 1.5, 1.5), (X('synth_heart'), 0, 3.4, 190.5, -14, 0, 0.6),
    # Mom
    (L2('rustle'), 0, 0.7, 211.0, -18, 0, 0.1), (L2('rustle'), 0, 0.7, 213.6, -20, 0, 0.1), (F6('heart_slow'), 0, 4.0, 223.8, -12, 0.1, 0.8),
    (L2('shimmer'), 0, 4.0, 241.1, -14, 0.2, 1.0), (L2('jingle'), 0, 0.6, 245.6, -14, 0, 0.1),
    # drive: engine bed
    (F6('busengine'), 0, 19.0, 253.8, -26, 1.0, 1.0), (F6('busengine'), 0, 11.0, 270.5, -26, 0.5, 1.0), (F6('busengine'), 0, 4.7, 278.8, -26, 0.3, 1.5),
    (F6('busengine'), 0, 16.0, 395.0, -27, 1.0, 1.0), (F6('busengine'), 0, 15.0, 411.3, -29, 0.5, 2.0),
    # desert: wind, fire, footsteps in sand
    (X('wind_desert'), 0, 110.0, 272.9, -27, 2.0, 2.0), (X('fire'), 0, 110.0, 283.5, -21, 1.5, 0.3),
    *[(P('step_snow'), 0, 0.4, 283.7 + i * 0.55, -16 - (i % 2) * 2, 0, 0.05) for i in range(6)],
    *[(GLITCH, 0, 0.13, 297.6 + i * 0.35, -20, 0, 0.02) for i in range(10)],
    (X('synth_heart'), 0, 3.4, 307.4, -12, 0, 0.6), (F6('heart_fast'), 0, 3.0, 309.4, -14, 0.1, 0.6),
    (P('riser'), 0, 3.0, 331.0, -14, 0.5, 0.2), (LOCK, 0, 0.6, 334.05, -6, 0, 0.1), (LOCK, 0, 0.6, 337.2, -8, 0, 0.1),
    (F4('click'), 0, 0.3, 348.9, -12, 0, 0.05), (F4('click'), 0, 0.3, 349.4, -12, 0, 0.05),
    *[(L2('tick'), 0, 0.5, 359.7 + i * 1.0, -18 + (i % 2), 0, 0.05) for i in range(30)],
    (L2('shimmer'), 0, 4.0, 377.6, -12, 0.2, 1.0), (F6('heart_slow'), 0, 4.0, 380.8, -14, 0.2, 0.8),
    (L2('rustle'), 0, 0.7, 384.6, -16, 0, 0.1),
    (P('riser'), 0, 3.0, 387.7, -12, 0.3, 0.2), (X('synth_whoosh'), 0, 0.9, 390.55, -9, 0, 0.1), (X('synth_powerdown'), 0, 0.9, 390.7, -12, 0, 0.1),
    # stinger
    (L2('rustle'), 0, 0.7, 395.5, -14, 0, 0.1), (L2('shimmer'), 0, 4.0, 398.7, -10, 0.1, 1.2), (F6('linkpulse'), 0, 1.5, 398.9, -16, 0, 0.3),
    (L2('rustle'), 0, 0.7, 400.9, -16, 0, 0.1), (F6('heart_slow'), 0, 4.0, 406.8, -11, 0.1, 0.8),
    (X('synth_whoosh'), 0, 0.9, 416.3, -15, 0, 0.1), (X('synth_ding'), 0, 1.0, 417.0, -16, 0, 0.1),
    # wish tags
    *[(POP, 0, 0.9, p, -15, 0, 0.1) for p in pops],
    *[(L2('shimmer'), 0, 4.0, c, -15, 0.2, 1.0) for c in changes],
]
inputs, chains = ['-i', VO], []
def add(events, tag):
    labels = []
    for k, (f, ss, d, at, g, fi, fo) in enumerate(events):
        if g <= -59: continue
        idx = len(inputs) // 2; inputs.extend(['-i', f])
        flt = f'[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=start={ss}:duration={d},asetpts=PTS-STARTPTS,volume={g:.2f}dB'
        if fi: flt += f',afade=t=in:d={fi}'
        if fo: flt += f',afade=t=out:st={max(0, d - fo):.3f}:d={fo}'
        ms = int(at * 1000); flt += f',adelay={ms}|{ms}[{tag}{k}]'
        chains.append(flt); labels.append(f'[{tag}{k}]')
    return labels
ml = add(music, 'm'); sl = add(sfx, 's')
fc = ';'.join(chains)
fc += f';{"".join(ml)}amix=inputs={len(ml)}:normalize=0:duration=longest[mus]'
fc += f';{"".join(sl)}amix=inputs={len(sl)}:normalize=0:duration=longest[fx]'
fc += ';[0:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,asplit=3[v1][v2][v3]'
fc += ';[mus][v1]sidechaincompress=threshold=0.04:ratio=5:attack=40:release=450:makeup=1[musd]'
fc += ';[fx][v2]sidechaincompress=threshold=0.05:ratio=2.0:attack=30:release=350:makeup=1[fxd]'
fc += f';[v3][musd][fxd]amix=inputs=3:normalize=0:duration=first,apad,atrim=0:{END},alimiter=limit=0.84:level=disabled[out]'
script = R + '/studio/episodes/video07/audio/mix_graph.txt'
open(script, 'w', encoding='utf8').write(fc)
r = run(['ffmpeg', '-y', '-v', 'error'] + inputs + ['-/filter_complex', script, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', OUT])
print('exit', r.returncode, r.stderr[-600:])
print(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT]).stdout)
