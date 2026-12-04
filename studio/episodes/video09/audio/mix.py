"""Video 09 mix: VO (anchor) + music beds (sidechain-ducked) + SFX -> mix_full.wav (pre-master).
SFX are placed on word times from words.json (W('word', after=t)), so they land on the spoken beat.
Baby comedy beats, Grandpa's cane, the Morse blinks and the last-ten-seconds clock carry the story.
"""
import subprocess, json
R = 'C:/English Channel'
VO = R + '/studio/public/episodes/video09/vo_full.wav'
WORDS = json.load(open(R + '/studio/public/episodes/video09/words.json', encoding='utf8'))
OUT = R + '/studio/episodes/video09/audio/mix_full.wav'
N3 = R + '/video03/audio_in/norm/'
S2 = R + '/video02/audio/sfx/'
SP = R + '/studio/public/audio/sfx/'
S4 = R + '/studio/episodes/video04/audio/sfx/'
S9 = R + '/studio/episodes/video09/audio/sfx/'
END = 482.98
import os; os.makedirs(S9, exist_ok=True)

def run(a): return subprocess.run(a, capture_output=True, text=True, errors='replace')
def W(word, after=0.0):
    """start time of the first word matching `word` (case/punct-insensitive) at or after `after`"""
    k = word.lower().strip('.,!?"')
    for w in WORDS:
        if w['start'] >= after and w['text'].lower().strip('.,!?"\u201c\u201d') == k: return w['start']
    print(f'word not found: {word} after {after}; using {after}'); return after
def synth(name, expr, d, post):
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f"aevalsrc=exprs='{expr}':s=48000:d={d}", '-af', post + ',aformat=channel_layouts=stereo', S9 + name + '.wav'])
def noise(name, d, color, post):
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f'anoisesrc=d={d}:c={color}:a=0.5:r=48000', '-af', post + ',aformat=channel_layouts=stereo', S9 + name + '.wav'])
def fx(name, src, post):
    run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-af', post + ',aformat=sample_rates=48000:channel_layouts=stereo', S9 + name + '.wav'])


synth('clack', '0.5*sin(2*PI*1800*t)*exp(-60*t)+0.3*sin(2*PI*900*t)*exp(-40*t)', 0.15, 'highpass=f=300')
synth('blink', '0.45*sin(2*PI*1320*t)*exp(-25*t)', 0.25, 'afade=t=out:st=0.18:d=0.07')
synth('blinklong', '0.45*sin(2*PI*1320*t)*lt(t,0.32)', 0.4, 'afade=t=in:d=0.01,afade=t=out:st=0.3:d=0.06')
synth('burp', '0.7*sin(2*PI*(95+35*sin(2*PI*22*t))*t)*exp(-5*t)', 0.5, 'lowpass=f=900,afade=t=in:d=0.02')
synth('hum', '0.18*sin(2*PI*220*t)+0.1*sin(2*PI*330*t)', 3.0, 'tremolo=f=6:d=0.4,afade=t=in:d=0.3,afade=t=out:st=2.4:d=0.6')
noise('roomtone', 60.0, 'brown', 'lowpass=f=300,volume=0.4')
noise('hosptone', 60.0, 'pink', 'highpass=f=200,lowpass=f=1200,volume=0.15')
fx('heart_slow', N3 + 'synth_heart.wav', 'asetrate=48000*0.8,aresample=48000,atempo=0.85,lowpass=f=500')
fx('cane', S2 + 'knock.wav', 'asetrate=48000*0.7,aresample=48000,lowpass=f=1800')

M, X, L, P, F, G = (lambda f: N3 + f + '.wav'), (lambda f: N3 + f + '.wav'), (lambda f: S2 + f + '.wav'), (lambda f: SP + f + '.wav'), (lambda f: S4 + f + '.wav'), (lambda f: S9 + f + '.wav')
FOG, STAND, MTN, LOSS, STEP = M('1_hook_Foggy'), M('2_iceage_Standoff'), M('3_camp_Scale_The_Mountain'), M('5_twist_Before_the_Loss'), M('6_end_A_Single_Step')
music = [  # file, src_start, dur, at, gain_db, fade_in, fade_out
    (FOG, 0, 17.0, 0.0, -8, 0.6, 1.2),          # hook
    (STEP, 0, 23.0, 16.4, -12, 1.0, 1.5),       # 2026 bedroom
    (MTN, 0, 52.6, 38.9, -12, 0.8, 1.5),        # newborn comedy
    (FOG, 20, 27.6, 91.0, -12, 1.5, 1.5),       # year 2086 wonder
    (STEP, 40, 32.5, 118.2, -12, 1.0, 1.5),     # June / mom's song
    (MTN, 60, 50.6, 150.3, -12, 1.0, 1.5),      # the plan + feeding
    (STAND, 0, 63.2, 200.3, -13, 1.0, 1.5),     # Grandpa arrives
    (STEP, 100, 38.2, 263.1, -12, 1.5, 1.5),    # home
    (LOSS, 0, 93.6, 301.0, -11, 2.0, 2.0),      # the twist / the night talk
    (FOG, 48, 45.0, 394.1, -11, 1.5, 1.0),      # the question / rocking
    (STAND, 60, 10.2, 438.6, -10, 0.5, 0.5),    # last ten seconds
    (STAND, 120, 14.0, 451.2, -9, 0.5, 1.0),    # stinger
    (STEP, 150, 18.0, 464.98, -8, 0.8, 2.0),    # CTA / end card
]
mk = lambda base, marks: [(G('blink' if m == 's' else 'blinklong'), 0, 0.25 if m == 's' else 0.4, base + a, -18, 0, 0.02) for a, m in marks]
MORSE1 = [[1.7, "s"], [2.0, "s"], [2.3, "s"], [3.0, "l"], [3.6, "l"], [4.2, "l"], [4.8, "s"], [5.05, "s"], [5.3, "s"]]
MORSE2 = [[4.6, "s"], [4.75, "s"], [4.9, "s"], [5.3, "l"], [5.55, "l"], [5.8, "l"], [6.4, "s"], [6.55, "s"], [6.7, "s"]]
sfx = [
    # hook
    (L('shimmer'), 0, 4.0, 1.0, -14, 0.3, 1.0), (X('synth_whoosh'), 0, 0.9, 6.3, -16, 0, 0.1), (X('synth_whoosh'), 0, 0.9, 12.7, -16, 0, 0.1),
    (X('synth_heart'), 0, 3.4, 14.1, -14, 0.1, 0.6),
    # 2026 bedroom: text buzz, midnight, stone warm, white
    (F('buzz'), 0, 1.0, 19.7, -14, 0, 0.1), (L('tick'), 0, 0.5, 36.4, -12, 0, 0.05), (L('shimmer'), 0, 4.0, 36.6, -12, 0.3, 1.0),
    (P('riser'), 0, 3.0, 36.2, -16, 0.4, 0.3), (X('synth_whoosh'), 0, 0.9, 38.6, -12, 0, 0.1),
    # newborn
    (G('hosptone'), 0, 52.0, 39.0, -30, 1.5, 1.5),
    (L('thud'), 0, 0.5, 46.24 + 2.7, -12, 0, 0.1), (P('sting_surprise'), 0, 1.6, 55.65, -14, 0, 0.3),
    (F('pop'), 0, 0.25, 58.3, -16, 0, 0.05), (L('rustle'), 0, 0.7, 70.0, -16, 0, 0.1), (X('synth_ding'), 0, 1.0, 72.5, -16, 0, 0.1),
    (P('sting_surprise'), 0, 1.6, 83.0, -16, 0, 0.3),
    # 2086
    (X('synth_whoosh'), 0, 0.9, 91.1, -16, 0, 0.1), (L('shimmer'), 0, 4.0, 93.8, -14, 0.3, 1.0),
    (G('hum'), 0, 3.0, 97.2, -22, 0.3, 0.6), (G('hum'), 0, 3.0, 99.0, -24, 0.3, 0.6),
    (L('tick'), 0, 0.5, 106.0, -18, 0, 0.05), (L('tick'), 0, 0.5, 108.5, -18, 0, 0.05), (X('synth_heart'), 0, 3.4, 110.8, -14, 0, 0.6),
    # June
    (L('shimmer'), 0, 4.0, 125.0, -18, 0.5, 1.2), (X('synth_heart'), 0, 3.4, 143.4, -14, 0, 0.6),
    # Morse plan
    (X('synth_ding'), 0, 1.0, 152.4, -16, 0, 0.1), *mk(161.99, MORSE1),
    (P('sting_surprise'), 0, 1.6, 172.0, -16, 0, 0.3),
    # feeding
    (L('rustle'), 0, 0.7, 177.4, -16, 0, 0.1), (L('shimmer'), 0, 4.0, 186.8, -16, 0.2, 1.0),
    (G('burp'), 0, 0.5, 191.49 + 3.1, -8, 0, 0.1), (X('crowd_cheer'), 0, 3.0, 191.49 + 3.3, -22, 0.1, 1.2),
    # Grandpa: the cane
    (G('roomtone'), 0, 60.0, 200.4, -32, 1.0, 1.5),
    *[(G('cane'), 0, 0.3, 200.33 + 1.0 + i * 0.95, -10 - (i % 2) * 2, 0, 0.05) for i in range(5)],
    *[(G('cane'), 0, 0.3, 204.39 + 0.2 + i * 1.0, -14, 0, 0.05) for i in range(2)],
    (X('synth_heart'), 0, 3.4, 216.2, -12, 0, 0.6), (L('shimmer'), 0, 4.0, 218.2, -14, 0.2, 1.0),
    (G('heart_slow'), 0, 4.0, 229.8, -12, 0.1, 0.8),
    (X('synth_heart'), 0, 3.4, 248.9, -11, 0, 0.6), (X('synth_powerdown'), 0, 0.9, 251.4, -14, 0, 0.1),
    # home
    (X('synth_whoosh'), 0, 0.9, 263.2, -16, 0, 0.1), (L('shimmer'), 0, 4.0, 279.0, -18, 0.2, 1.0),
    # twist
    (G('roomtone'), 0, 60.0, 301.1, -32, 1.5, 1.5), (G('roomtone'), 0, 33.0, 361.0, -32, 1.0, 1.5),
    (X('synth_heart'), 0, 3.4, 304.5, -14, 0, 0.6), (P('riser'), 0, 3.0, 323.2, -16, 0.5, 0.4),
    (G('heart_slow'), 0, 4.0, 326.1, -10, 0.1, 0.8), *mk(329.81, MORSE2),
    (L('tick'), 0, 0.5, 356.85, -14, 0, 0.05), (L('tick'), 0, 0.5, 362.6, -14, 0, 0.05), (L('tick'), 0, 0.5, 370.6, -14, 0, 0.05),
    (L('rustle'), 0, 0.7, 357.9, -18, 0, 0.1), (L('shimmer'), 0, 4.0, 371.9, -18, 0.3, 1.0),
    # the question
    (G('heart_slow'), 0, 4.0, 396.1, -10, 0.1, 0.8), (X('wind_pine'), 10, 6.0, 403.9, -28, 1.0, 1.5),
    # last ten seconds
    *[(L('tick'), 0, 0.5, 438.81 + i * 0.975, -14 + i * 0.4, 0, 0.05) for i in range(10)],
    (G('heart_slow'), 0, 4.0, 442.2, -10, 0.1, 0.8),
    (P('riser'), 0, 3.0, 445.7, -12, 0.3, 0.2), (L('shimmer'), 0, 4.0, 448.6, -10, 0.05, 1.5), (X('synth_whoosh'), 0, 0.9, 448.5, -10, 0, 0.1),
    # stinger
    (X('synth_whoosh'), 0, 0.9, 451.3, -14, 0, 0.1), (L('shimmer'), 0, 4.0, 453.7, -16, 0.2, 1.0),
    (F('buzz'), 0, 1.0, 455.7, -10, 0, 0.1), (F('buzz'), 0, 1.0, 456.7, -12, 0, 0.1), (X('synth_ding'), 0, 1.0, 458.9, -14, 0, 0.1),
    (G('heart_slow'), 0, 4.0, 459.5, -14, 0.2, 1.0),
    # CTA
    (X('synth_whoosh'), 0, 0.9, 465.0, -15, 0, 0.1), (X('synth_ding'), 0, 1.0, 465.8, -16, 0, 0.1),
]
inputs, chains = ['-i', VO], []
def add(events, tag):
    labels = []
    for k, (f, ss, d, at, g, fi, fo) in enumerate(events):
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
script = R + '/studio/episodes/video09/audio/mix_graph.txt'
open(script, 'w', encoding='utf8').write(fc)
r = run(['ffmpeg', '-y', '-v', 'error'] + inputs + ['-/filter_complex', script, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', OUT])
print('exit', r.returncode, r.stderr[-600:])
print(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT]).stdout)
