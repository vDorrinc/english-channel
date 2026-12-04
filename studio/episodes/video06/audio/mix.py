"""Video 06 mix: VO (anchor) + music beds (sidechain-ducked) + SFX -> mix_full.wav (pre-master).
SFX are placed on word times from words.json (W('word', after=t)), so they land on the spoken beat.
Heartbeats carry the story: Max's (normal), Dad's (slow, deep), and the race at "Dad?".
"""
import subprocess, json
R = 'C:/English Channel'
VO = R + '/studio/public/episodes/video06/vo_full.wav'
WORDS = json.load(open(R + '/studio/public/episodes/video06/words.json', encoding='utf8'))
OUT = R + '/studio/episodes/video06/audio/mix_full.wav'
N3 = R + '/video03/audio_in/norm/'
S2 = R + '/video02/audio/sfx/'
SP = R + '/studio/public/audio/sfx/'
S4 = R + '/studio/episodes/video04/audio/sfx/'
S6 = R + '/studio/episodes/video06/audio/sfx/'
END = 606.65
import os; os.makedirs(S6, exist_ok=True)

def run(a): return subprocess.run(a, capture_output=True, text=True, errors='replace')
def W(word, after=0.0):
    """start time of the first word matching `word` (case/punct-insensitive) at or after `after`"""
    k = word.lower().strip('.,!?"')
    for w in WORDS:
        if w['start'] >= after and w['text'].lower().strip('.,!?"\u201c\u201d') == k: return w['start']
    raise SystemExit(f'word not found: {word} after {after}')
def synth(name, expr, d, post):
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f"aevalsrc=exprs='{expr}':s=48000:d={d}", '-af', post + ',aformat=channel_layouts=stereo', S6 + name + '.wav'])
def noise(name, d, color, post):
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f'anoisesrc=d={d}:c={color}:a=0.5:r=48000', '-af', post + ',aformat=channel_layouts=stereo', S6 + name + '.wav'])
def fx(name, src, post):
    run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-af', post + ',aformat=sample_rates=48000:channel_layouts=stereo', S6 + name + '.wav'])

# synthesized / derived, copyright-free
synth('clack', '0.7*sin(2*PI*1800*t)*exp(-60*t)+0.4*sin(2*PI*900*t)*exp(-40*t)', 0.15, 'highpass=f=300')
synth('ice', '0.5*(sin(2*PI*2600*t)+0.6*sin(2*PI*3900*t))*exp(-18*t)', 0.4, 'afade=t=out:st=0.3:d=0.1')
synth('linkpulse', '0.5*sin(2*PI*660*t)*exp(-6*t)+0.35*sin(2*PI*990*t)*exp(-8*t)', 0.8, 'lowpass=f=4000,afade=t=out:st=0.6:d=0.2')
noise('shh', 1.0, 'pink', 'highpass=f=2500,lowpass=f=8000,afade=t=in:d=0.08,afade=t=out:st=0.5:d=0.5,volume=0.9')
noise('busengine', 70.0, 'brown', 'lowpass=f=140,volume=0.8,tremolo=f=3:d=0.15')
noise('roomtone', 30.0, 'brown', 'lowpass=f=300,volume=0.4')
fx('heart_slow', N3 + 'synth_heart.wav', 'asetrate=48000*0.8,aresample=48000,atempo=0.85,lowpass=f=500')
fx('heart_fast', N3 + 'synth_heart.wav', 'atempo=1.6')

M, X, L, P, F, G = (lambda f: N3 + f + '.wav'), (lambda f: N3 + f + '.wav'), (lambda f: S2 + f + '.wav'), (lambda f: SP + f + '.wav'), (lambda f: S4 + f + '.wav'), (lambda f: S6 + f + '.wav')
FOG, STAND, MTN, LOSS, STEP = M('1_hook_Foggy'), M('2_iceage_Standoff'), M('3_camp_Scale_The_Mountain'), M('5_twist_Before_the_Loss'), M('6_end_A_Single_Step')
music = [  # file, src_start, dur, at, gain_db, fade_in, fade_out
    (FOG, 0, 13.4, 0.0, -8, 0.6, 1.2),          # hook
    (STEP, 0, 36.4, 13.0, -12, 1.0, 1.5),       # how it started
    (MTN, 0, 37.2, 49.0, -12, 0.8, 1.5),        # toe / coffee (comedy)
    (MTN, 40, 70.3, 85.8, -12, 1.0, 1.5),       # bus rules
    (STAND, 0, 56.0, 155.8, -12, 1.0, 1.5),     # lecture hall
    (MTN, 110, 60.4, 211.6, -12, 1.0, 1.5),     # cafe + operation be boring
    (STEP, 40, 74.6, 271.8, -12, 1.5, 1.5),     # library: she knows
    (LOSS, 0, 24.8, 346.1, -11, 1.5, 1.5),      # the heavy part (dad's chair)
    (STEP, 115, 44.4, 370.7, -11, 1.0, 1.5),    # sunset walk, her hand
    (FOG, 20, 23.6, 414.9, -12, 1.5, 1.2),      # rooftop
    (STAND, 60, 42.8, 438.3, -10, 1.0, 1.0),    # twist: someone else
    (LOSS, 30, 68.8, 480.9, -10, 1.5, 2.0),     # dad
    (FOG, 60, 28.2, 549.5, -10, 1.5, 1.0),      # eleven fifty nine
    (STAND, 120, 13.4, 577.6, -9, 0.5, 1.0),    # stinger
    (STEP, 150, 15.8, 590.85, -8, 0.8, 2.0),    # CTA / end card
]
t_rule1, t_rule2, t_rule3 = W('rule', 93), W('rule', 100), W('rule', 104)
sfx = [
    # hook: midnight, pink stone
    (L('tick'), 0, 0.5, 0.9, -10, 0, 0.05), (L('shimmer'), 0, 4.0, 1.0, -14, 0.3, 1.0), (X('synth_whoosh'), 0, 0.9, 1.15, -12, 0, 0.1),
    (X('synth_heart'), 0, 3.4, W('knows', 4) - 0.2, -18, 0.2, 0.6), (L('shimmer'), 0, 4.0, 9.2, -18, 0.5, 1.0),
    # the stone rolls nine steps
    *[(G('clack'), 0, 0.15, W('rolled', 23) + 0.15 + i * 0.32, -16 - (i % 2) * 2, 0, 0.02) for i in range(9)],
    (L('shimmer'), 0, 4.0, W('pink', 45), -14, 0.2, 1.0),
    # 7:02 toe stub, Nora screams across town
    (X('synth_whoosh'), 0, 0.9, 49.0, -16, 0, 0.1), (L('thud'), 0, 0.5, W('toe', 49), -10, 0, 0.1),
    (P('sting_surprise'), 0, 1.6, W('screams', 53), -14, 0, 0.3),
    (G('linkpulse'), 0, 0.8, W('Nora', 64), -14, 0, 0.2),
    # bus: rules
    (X('synth_whoosh'), 0, 0.9, 85.9, -16, 0, 0.1), (G('busengine'), 0, 70.0, 86.0, -30, 1.5, 2.0),
    (G('ice'), 0, 0.4, 90.6, -14, 0, 0.1), (G('linkpulse'), 0, 0.8, t_rule1, -15, 0, 0.2),
    (L('thud'), 0, 0.5, 98.3, -18, 0, 0.1), (G('linkpulse'), 0, 0.8, t_rule2, -15, 0, 0.2),
    (G('linkpulse'), 0, 0.8, t_rule3, -15, 0, 0.2),
    (F('click'), 0, 0.15, W('skip', 122), -14, 0, 0.02),
    (X('synth_heart'), 0, 3.4, W('nervous', 134), -18, 0.2, 0.6),
    # lecture hall
    (X('synth_whoosh'), 0, 0.9, 155.9, -16, 0, 0.1), (X('crowd_talking'), 5, 55.0, 156.0, -36, 1.5, 1.5),
    (X('synth_heart'), 0, 3.4, W('jumps', 169), -12, 0, 0.6),
    (P('sting_surprise'), 0, 1.6, W('laughs', 200), -18, 0, 0.3),
    # cafe
    (X('synth_whoosh'), 0, 0.9, 211.8, -16, 0, 0.1), (X('crowd_talking'), 62, 60.0, 211.9, -33, 1.5, 1.5),
    (G('ice'), 0, 0.4, W('ice', 225), -12, 0, 0.1), (P('sting_surprise'), 0, 1.6, W('screams', 229), -12, 0, 0.3),
    (L('thud'), 0, 0.5, W('screams', 229) + 0.6, -10, 0, 0.1),
    (L('tick'), 0, 0.5, 244.6, -20, 0, 0.05), (F('scribble'), 0, 1.8, 250.9, -22, 0.1, 0.3),
    (G('linkpulse'), 0, 0.8, W('asleep', 256), -18, 0, 0.2),
    # library
    (X('synth_whoosh'), 0, 0.9, 271.9, -16, 0, 0.1), (G('roomtone'), 0, 30.0, 272.0, -32, 1.5, 1.5),
    (L('thud'), 0, 0.5, W('lands', 274), -16, 0, 0.1), (L('rustle'), 0, 0.7, W('pinch', 282), -16, 0, 0.1),
    (F('pop'), 0, 0.25, W('flinches', 283), -14, 0, 0.05),
    (L('rustle'), 0, 0.7, W('opens', 285), -16, 0, 0.1), (L('shimmer'), 0, 4.0, W("It's", 296), -16, 0.1, 1.0),
    (X('synth_heart'), 0, 3.4, W('fast', 298), -12, 0, 0.6),
    (G('roomtone'), 0, 30.0, 302.0, -32, 1.0, 1.5),
    (G('shh'), 0, 1.0, W('shushes', 335) + 0.3, -12, 0, 0.3),
    (G('roomtone'), 0, 25.0, 346.2, -30, 1.5, 1.5),
    # sunset park
    (X('synth_whoosh'), 0, 0.9, 370.8, -16, 0, 0.1), (X('wind_pine'), 10, 44.0, 370.9, -34, 1.5, 1.5),
    (L('knock'), 0, 0.25, W('pole', 373), -6, 0, 0.05), (L('thud'), 0, 0.5, W('pole', 373), -14, 0, 0.1),
    (X('synth_heart'), 0, 3.4, W('takes', 406), -13, 0.1, 0.6),
    # rooftop
    (X('synth_whoosh'), 0, 0.9, 414.9, -16, 0, 0.1), (X('wind_pine'), 60, 162.0, 415.0, -36, 2.0, 2.0),
    (L('shimmer'), 0, 4.0, W('warm', 418), -18, 0.2, 1.0),
    # twist
    (P('riser'), 0, 3.0, 438.4, -16, 0.5, 0.5),
    (X('wind_desert'), 20, 6.5, W('sand', 443) - 0.3, -20, 0.3, 1.0),
    (G('heart_slow'), 0, 4.0, W('heartbeat', 451), -10, 0.1, 0.8),
    (G('heart_slow'), 0, 4.0, W('heartbeat', 451) + 3.6, -12, 0.1, 0.8),
    (X('synth_ding'), 0, 1.0, W('second', 462), -14, 0, 0.1),
    (X('wind_desert'), 60, 8.0, 475.5, -24, 1.0, 2.0),
    # dad
    (G('heart_slow'), 0, 4.0, W('feel', 486), -12, 0.1, 0.8), (X('synth_heart'), 0, 3.4, W('jumps', 489), -12, 0, 0.6),
    (G('heart_slow'), 0, 4.0, W('Dad?', 494) - 3.5, -14, 0.2, 0.8),
    (G('heart_fast'), 0, 2.1, W('races', 502), -10, 0, 0.4), (G('heart_fast'), 0, 2.1, W('races', 502) + 2.0, -12, 0, 0.6),
    (L('rustle'), 0, 0.7, W('photo', 517), -16, 0, 0.1),
    *[(F('click'), 0, 0.15, W('text', 539) + 0.8 + i * 0.12, -18, 0, 0.02) for i in range(12)],
    (X('synth_whoosh'), 0, 0.9, W('text', 539) + 2.4, -16, 0, 0.1),
    # 11:59
    (X('synth_buzz'), 0, 1.3, 549.8, -20, 0, 0.3), (L('tick'), 0, 0.5, W('minute', 553), -18, 0, 0.05),
    (X('synth_heart'), 0, 3.4, W('scared', 563), -12, 0, 0.6),
    (L('shimmer'), 0, 4.0, W('yes.', 575), -12, 0.05, 1.2),
    # stinger
    (X('synth_powerdown'), 0, 0.9, 577.75, -12, 0, 0.1),
    (F('buzz'), 0, 1.0, W('buzzes', 583), -10, 0, 0.1), (F('buzz'), 0, 1.0, W('buzzes', 583) + 1.0, -12, 0, 0.1),
    (G('heart_slow'), 0, 4.0, 586.5, -14, 0.2, 1.0),
    (X('synth_whoosh'), 0, 0.9, 590.9, -15, 0, 0.1), (X('synth_ding'), 0, 1.0, 591.6, -16, 0, 0.1),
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
script = R + '/studio/episodes/video06/audio/mix_graph.txt'
open(script, 'w', encoding='utf8').write(fc)
r = run(['ffmpeg', '-y', '-v', 'error'] + inputs + ['-/filter_complex', script, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', OUT])
print('exit', r.returncode, r.stderr[-600:])
print(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT]).stdout)
