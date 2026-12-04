"""Video 05 mix: VO (anchor) + music beds (sidechain-ducked) + SFX -> mix_full.wav (pre-master).
Every LIE tag gets a soft two-tone buzz at its pop time (the same global times as shots.tsx).
Music drops out for "I made him go" (202.5-211.8): only a quiet lamp hum.
"""
import subprocess, random
R = 'C:/English Channel'
VO = R + '/studio/public/episodes/video05/vo_full.wav'
OUT = R + '/studio/episodes/video05/audio/mix_full.wav'
N3 = R + '/video03/audio_in/norm/'
S2 = R + '/video02/audio/sfx/'
SP = R + '/studio/public/audio/sfx/'
S4 = R + '/studio/episodes/video04/audio/sfx/'
S5 = R + '/studio/episodes/video05/audio/sfx/'
END = 240.40
def run(a): return subprocess.run(a, capture_output=True, text=True, errors='replace')
def synth(name, expr, d, post):
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f"aevalsrc=exprs='{expr}':s=48000:d={d}", '-af', post + ',aformat=channel_layouts=stereo', S5 + name + '.wav'])
def noise(name, d, color, post):
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f'anoisesrc=d={d}:c={color}:a=0.5:r=48000', '-af', post + ',aformat=channel_layouts=stereo', S5 + name + '.wav'])
# synthesized, copyright-free
synth('liebuzz', '0.55*(sin(2*PI*220*t)+0.6*sin(2*PI*277*t))*(0.6+0.4*sin(2*PI*38*t))*exp(-5*t)*lt(t,0.42)', 0.45, 'lowpass=f=2400,afade=t=in:d=0.01,afade=t=out:st=0.33:d=0.1')
synth('liebig', '0.6*(sin(2*PI*110*t)+0.7*sin(2*PI*139*t)+0.3*sin(2*PI*220*t))*(0.55+0.45*sin(2*PI*31*t))*exp(-1.6*t)', 1.3, 'lowpass=f=1800,afade=t=in:d=0.01,afade=t=out:st=1.0:d=0.3')
synth('hum', '0.25*sin(2*PI*60*t)+0.12*sin(2*PI*120*t)+0.05*sin(2*PI*180*t)', 10.0, 'lowpass=f=400,afade=t=in:d=1.0,afade=t=out:st=8.8:d=1.2')
noise('roomtone', 10.0, 'brown', 'lowpass=f=300,volume=0.4')

M, X, L, P, F, G = (lambda f: N3 + f + '.wav'), (lambda f: N3 + f + '.wav'), (lambda f: S2 + f + '.wav'), (lambda f: SP + f + '.wav'), (lambda f: S4 + f + '.wav'), (lambda f: S5 + f + '.wav')
music = [  # file, src_start, dur, at, gain_db, fade_in, fade_out
    (M('1_hook_Foggy'), 0, 16.8, 0.0, -7, 0.6, 1.2),
    (M('6_end_A_Single_Step'), 0, 41.8, 16.0, -11, 1.0, 1.5),
    (M('3_camp_Scale_The_Mountain'), 0, 36.6, 56.8, -11, 1.0, 1.5),
    (M('6_end_A_Single_Step'), 60, 21.4, 92.6, -11, 1.0, 1.5),
    (M('2_iceage_Standoff'), 0, 45.8, 113.0, -10, 1.5, 2.0),
    (M('5_twist_Before_the_Loss'), 0, 31.8, 158.0, -10, 2.0, 2.0),
    (M('1_hook_Foggy'), 40, 13.2, 189.6, -9, 1.0, 1.6),
    (M('5_twist_Before_the_Loss'), 60, 14.2, 211.6, -9, 2.5, 1.5),
    (M('6_end_A_Single_Step'), 100, 15.0, 225.4, -8, 0.8, 2.0),
]
LIES = [11.8, 26.2, 31.5, 51.5, 66.15, 73.75, 77.45, 80.3, 81.3, 81.75, 82.2, 163.2, 165.6, 174.4, 179.3]
random.seed(5)
sfx = [
    (L('tick'), 0, 0.5, 0.9, -10, 0, 0.05), (L('shimmer'), 0, 4.0, 1.0, -14, 0.3, 1.0), (X('synth_whoosh'), 0, 0.9, 1.15, -12, 0, 0.1),
    (L('shimmer'), 0, 4.0, 5.6, -18, 0.5, 1.0),
    (X('synth_whoosh'), 0, 0.9, 16.2, -16, 0, 0.1), (L('shimmer'), 0, 4.0, 21.2, -17, 0.4, 1.0),
    (X('synth_whoosh'), 0, 0.9, 23.6, -16, 0, 0.1),
    (X('crowd_talking'), 5, 23.2, 28.6, -32, 1.0, 1.5),
    (L('beep'), 0, 0.5, 41.3, -20, 0, 0.1),
    (X('synth_whoosh'), 0, 0.9, 44.9, -16, 0, 0.1), (X('synth_ding'), 0, 1.0, 45.4, -17, 0, 0.1),
    (X('synth_whoosh'), 0, 0.9, 53.9, -16, 0, 0.1), (X('crowd_talking'), 40, 15.0, 54.0, -31, 1.0, 1.0),
    *[(F('pop'), 0, 0.25, 58.75 + i * 0.045, -15 - random.random() * 4, 0, 0.05) for i in range(15)],
    *[(G('liebuzz'), 0, 0.45, 58.78 + i * 0.09, -24, 0, 0.05) for i in range(8)],
    (F('scribble'), 0, 1.8, 67.4, -18, 0.1, 0.3),
    (X('synth_whoosh'), 0, 0.9, 68.9, -16, 0, 0.1), (X('crowd_talking'), 60, 24.0, 69.0, -28, 1.0, 1.5),
    (X('wind_pine'), 10, 20.6, 92.9, -32, 1.0, 1.0), (X('synth_whoosh'), 0, 0.9, 92.8, -16, 0, 0.1),
    *[(F('click'), 0, 0.15, 111.9 + i * 0.07, -15, 0, 0.02) for i in range(10)], (X('synth_ding'), 0, 1.0, 112.7, -12, 0, 0.1),
    (X('synth_whoosh'), 0, 0.9, 113.3, -16, 0, 0.1),
    (G('liebig'), 0, 1.3, 123.9, -6, 0, 0.3), (L('thud'), 0, 0.5, 123.9, -12, 0, 0.1),
    (L('thud'), 0, 0.5, 141.4, -16, 0, 0.1),
    (X('synth_ding'), 0, 1.0, 152.9, -16, 0, 0.1),
    (X('synth_whoosh'), 0, 0.9, 158.2, -16, 0, 0.1), (G('roomtone'), 0, 10.0, 158.3, -30, 1.0, 1.0),
    (X('synth_heart'), 0, 3.4, 169.0, -16, 0.3, 0.6),
    (G('liebig'), 0, 1.3, 193.0, -5, 0, 0.3), (X('synth_heart'), 0, 3.4, 193.3, -13, 0.1, 0.5),
    (L('rustle'), 0, 0.7, 197.0, -14, 0, 0.1), (X('synth_ding'), 0, 1.0, 200.6, -16, 0, 0.1),
    (G('hum'), 0, 10.0, 202.3, -26, 1.0, 1.2), (G('roomtone'), 0, 10.0, 202.3, -28, 1.0, 1.0),
    *[(L('tick'), 0, 0.4, 212.0 + i * 1.0, -20, 0, 0.05) for i in range(3)],
    (F('buzz'), 0, 1.0, 215.4, -11, 0, 0.1), (F('buzz'), 0, 1.0, 216.4, -13, 0, 0.1),
    (X('synth_powerdown'), 0, 0.9, 225.2, -13, 0, 0.1),
    (X('synth_whoosh'), 0, 0.9, 225.7, -15, 0, 0.1), (X('synth_ding'), 0, 1.0, 226.5, -16, 0, 0.1),
] + [(G('liebuzz'), 0, 0.45, t, -12 if t < 160 else -11, 0, 0.05) for t in LIES]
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
r = run(['ffmpeg', '-y', '-v', 'error'] + inputs + ['-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', OUT])
print('exit', r.returncode, r.stderr[-600:])
print(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT]).stdout)
