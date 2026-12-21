"""Video 08 mix: VO (anchor) + music beds (sidechain-ducked) + SFX -> mix_full.wav (pre-master).
Music: the channel's YouTube Audio Library beds (V03 set) + the ORIGINAL music-box loop made for V07 (numpy, studio/episodes/video07/audio/sfx).
Times follow studio/episodes/video08/vo_build/sentences.txt.
"""
import subprocess, os
R = 'C:/English Channel'
VO = R + '/studio/public/episodes/video08/vo_full.wav'
OUT = R + '/studio/episodes/video08/audio/mix_full.wav'
N3 = R + '/video03/audio_in/norm/'
S2 = R + '/video02/audio/sfx/'
SP = R + '/studio/public/audio/sfx/'
S4 = R + '/studio/episodes/video04/audio/sfx/'
S6 = R + '/studio/episodes/video06/audio/sfx/'
S7 = R + '/studio/episodes/video07/audio/sfx/'
END = 253.27
def run(a): return subprocess.run(a, capture_output=True, text=True, errors='replace')

M = lambda f: N3 + f + '.wav'
FOG, STAND, MTN, LOSS, STEP = M('1_hook_Foggy'), M('2_iceage_Standoff'), M('3_camp_Scale_The_Mountain'), M('5_twist_Before_the_Loss'), M('6_end_A_Single_Step')
BOX, POP = S7 + 'musicbox.wav', S7 + 'tagpop.wav'
music = [  # file, src_start, dur, at, gain_db, fade_in, fade_out
    (FOG, 0, 10.8, 0.0, -10, 0.5, 1.0),        # hook
    (BOX, 0, 16.2, 10.3, -14, 1.0, 1.0),       # Christmas morning, the stone
    (MTN, 0, 34.6, 26.0, -14, 0.8, 1.5),       # the horse, the rules
    (BOX, 4, 57.6, 60.3, -13, 1.0, 1.5),       # cats and dogs, pigsty, the moms
    (STEP, 0, 20.6, 117.4, -13, 1.2, 1.2),     # the bills
    (STEP, 30, 29.6, 137.8, -15, 1.2, 1.5),    # quiet dinner
    (LOSS, 0, 37.0, 167.0, -12, 1.2, 1.5),     # then go / ten years ago
    (STEP, 80, 28.4, 203.8, -12, 1.2, 1.2),    # one last sentence
    (STAND, 0, 5.8, 231.9, -14, 0.3, 0.8),     # the text
    (BOX, 20, 15.9, 237.4, -12, 0.8, 2.5),     # end card
]
L2, P, F4, F6, X = (lambda f: S2 + f + '.wav'), (lambda f: SP + f + '.wav'), (lambda f: S4 + f + '.wav'), (lambda f: S6 + f + '.wav'), (lambda f: N3 + f + '.wav')
sfx = [
    (L2('shimmer'), 0, 4.0, 20.0, -13, 0.2, 1.0),                                   # stone glows
    (POP, 0, 0.9, 31.0, -12, 0, 0.1), (P('sting_surprise'), 0, 1.6, 31.1, -16, 0, 0.3),   # horse
    (L2('shimmer'), 0, 4.0, 44.6, -13, 0.2, 1.0), (L2('jingle'), 0, 0.6, 48.4, -16, 0, 0.1),  # spotless, braid
    *[(F4('click'), 0, 0.3, a, -15, 0, 0.05) for a in (52.3, 54.3, 56.0, 57.8)],    # rule cards
    (P('wind_pine'), 0, 20.8, 60.4, -30, 1.5, 1.5), (X('crowd_talking'), 0, 9.0, 72.0, -30, 1.0, 1.5),
    (POP, 0, 0.9, 68.1, -13, 0, 0.1), (L2('shimmer'), 0, 4.0, 68.2, -16, 0.2, 1.0),   # cats and dogs
    *[(F4('pop'), 0, 0.5, a, -14, 0, 0.05) for a in (85.9, 86.15, 86.4)],            # three pigs
    (F4('pop'), 0, 0.5, 95.35, -12, 0, 0.05), (F4('pop'), 0, 0.5, 96.85, -12, 0, 0.05),  # extra moms
    *[(P('step_snow'), 0, 0.4, 98.8 + i * 0.22, -18 - (i % 3), 0, 0.05) for i in range(14)],  # footsteps downstairs
    (X('synth_whoosh'), 0, 0.9, 109.7, -13, 0, 0.1), (POP, 0, 0.9, 111.3, -14, 0, 0.1),   # moms vanish, horse stays
    (L2('shimmer'), 0, 4.0, 130.0, -12, 0.2, 1.0), *[(X('synth_ding'), 0, 1.0, a, -16, 0, 0.1) for a in (132.8, 133.18, 133.94)],
    (F6('roomtone'), 0, 29.0, 145.0, -28, 1.0, 1.5),
    *[(F4('scribble'), 0, 1.2, a, -16, 0, 0.1) for a in (146.4, 157.9, 162.8, 188.9, 194.2)],
    (X('synth_whoosh'), 0, 0.9, 167.1, -14, 0, 0.1), (L2('thud'), 0, 0.6, 178.8, -16, 0, 0.1),  # memory, door
    *[(L2('tick'), 0, 0.5, 204.0 + i, -20 + (i % 2), 0, 0.05) for i in range(17)],   # countdown to midnight
    (F6('heart_slow'), 0, 4.0, 217.0, -14, 0.2, 0.8), (L2('shimmer'), 0, 4.0, 220.2, -10, 0.1, 1.5), (X('synth_ding'), 0, 1.0, 220.5, -14, 0, 0.1),
    (F4('buzz'), 0, 1.0, 232.2, -13, 0, 0.1), (F4('buzz'), 0, 1.0, 232.9, -14, 0, 0.1), (F6('linkpulse'), 0, 1.5, 233.5, -17, 0, 0.3),
    (X('synth_whoosh'), 0, 0.9, 237.4, -15, 0, 0.1),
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
for f in {e[0] for e in music + sfx}:
    if not os.path.exists(f): raise SystemExit('missing ' + f)
ml = add(music, 'm'); sl = add(sfx, 's')
fc = ';'.join(chains)
fc += f';{"".join(ml)}amix=inputs={len(ml)}:normalize=0:duration=longest[mus]'
fc += f';{"".join(sl)}amix=inputs={len(sl)}:normalize=0:duration=longest[fx]'
fc += ';[0:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,asplit=3[v1][v2][v3]'
fc += ';[mus][v1]sidechaincompress=threshold=0.04:ratio=5:attack=40:release=450:makeup=1[musd]'
fc += ';[fx][v2]sidechaincompress=threshold=0.05:ratio=2.0:attack=30:release=350:makeup=1[fxd]'
fc += f';[v3][musd][fxd]amix=inputs=3:normalize=0:duration=first,apad,atrim=0:{END},alimiter=limit=0.84:level=disabled[out]'
script = R + '/studio/episodes/video08/audio/mix_graph.txt'
open(script, 'w', encoding='utf8').write(fc)
r = run(['ffmpeg', '-y', '-v', 'error'] + inputs + ['-/filter_complex', script, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', OUT])
print('exit', r.returncode, r.stderr[-600:])
print(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT]).stdout)
