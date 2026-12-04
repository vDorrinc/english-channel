"""Video 04 mix: VO (anchor) + music beds (sidechain-ducked) + SFX -> mix_full.wav (pre-master)."""
import subprocess, os
R = r'C:\English Channel'
VO = R + r'\studio\public\episodes\video04\vo_full.wav'
OUT = R + r'\studio\episodes\video04\audio\mix_full.wav'
N3 = R + r'\video03\audio_in\norm' + '\\'
S2 = R + r'\video02\audio\sfx' + '\\'
SP = R + r'\studio\public\audio\sfx' + '\\'
S4 = R + r'\studio\episodes\video04\audio\sfx' + '\\'
END = 260.08
def run(a): return subprocess.run(a, capture_output=True, text=True, errors='replace')
def noise(name, d, color, post):
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f'anoisesrc=d={d}:c={color}:a=0.7:r=48000', '-af', post + ',aformat=channel_layouts=stereo', S4 + name + '.wav'])
def synth(name, expr, d, post):
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f"aevalsrc=exprs='{expr}':s=48000:d={d}", '-af', post + ',aformat=channel_layouts=stereo', S4 + name + '.wav'])
# synthesized, copyright-free
noise('scribble', 5.0, 'white', "bandpass=f=4200:w=3500,volume='0.25+0.75*abs(sin(2*PI*7.3*t))*gt(sin(2*PI*1.9*t),-0.6)':eval=frame,afade=t=in:d=0.1,afade=t=out:st=4.6:d=0.4")
synth('pop', '0.7*sin(2*PI*(600+900*t)*t)*exp(-30*t)', 0.25, 'volume=1')
synth('click', '0.8*sin(2*PI*1900*t)*exp(-120*t)+0.4*sin(2*PI*700*t)*exp(-60*t)', 0.15, 'volume=1')
synth('buzz', '0.5*sin(2*PI*170*t)*sin(2*PI*31*t)*lt(mod(t,0.5),0.35)', 1.0, 'lowpass=f=1500')

M, X, L, P, F = (lambda f: N3 + f + '.wav'), (lambda f: N3 + f + '.wav'), (lambda f: S2 + f + '.wav'), (lambda f: SP + f + '.wav'), (lambda f: S4 + f + '.wav')
music = [  # file, src_start, dur, at, gain_db, fade_in, fade_out
    (M('1_hook_Foggy'), 0, 43.6, 0.0, -6, 0.4, 1.5),
    (M('6_end_A_Single_Step'), 0, 58.2, 43.0, -9, 1.0, 1.5),
    (M('3_camp_Scale_The_Mountain'), 8, 44.2, 100.5, -10, 1.0, 2.0),
    (M('2_iceage_Standoff'), 0, 45.5, 144.0, -9, 1.5, 2.5),
    (M('5_twist_Before_the_Loss'), 0, 24.0, 187.0, -8, 2.0, 3.0),
    (M('4_attack_Battle_Of_The_Beast'), 20, 8.6, 210.0, -12, 0.5, 0.05),
    (M('5_twist_Before_the_Loss'), 30, 33.0, 219.6, -8, 2.5, 2.0),
    (M('6_end_A_Single_Step'), 30, 8.5, 251.6, -7, 1.0, 2.0),
]
sfx = [
    (L('tick'), 0, 0.5, 0.88, -10, 0, 0.05), (L('shimmer'), 0, 4.0, 1.0, -14, 0.3, 1.0), (X('synth_whoosh'), 0, 0.9, 1.05, -12, 0, 0.1),
    (X('synth_ding'), 0, 1.0, 6.1, -16, 0, 0.1), (L('shimmer'), 0, 4.0, 6.3, -18, 0.5, 1.0),
    (X('synth_whoosh'), 0, 0.9, 13.6, -16, 0, 0.1),
    *[(L('rustle'), 0, 0.7, 24.0 + i * 0.9, -18, 0, 0.1) for i in range(5)],
    (X('synth_whoosh'), 0, 0.9, 27.9, -15, 0, 0.1), (L('thud'), 0, 0.5, 31.1, -16, 0, 0.1), (L('rustle'), 0, 0.7, 33.1, -15, 0, 0.1),
    (F('scribble'), 0, 5.0, 34.1, -20, 0.1, 0.4),
    (L('thud'), 0, 0.5, 43.6, -18, 0, 0.1), (X('synth_whoosh'), 0, 0.9, 43.1, -16, 0, 0.1),
    (F('pop'), 0, 0.25, 50.6, -18, 0, 0.05), (F('pop'), 0, 0.25, 52.6, -18, 0, 0.05), (X('synth_ding'), 0, 1.0, 58.4, -14, 0, 0.1),
    (X('crowd_talking'), 0, 10.0, 61.0, -30, 1.0, 1.5), (X('synth_whoosh'), 0, 0.9, 60.9, -16, 0, 0.1),
    (F('scribble'), 0, 2.0, 70.85, -16, 0, 0.2), (L('tickloop'), 0, 2.0, 70.83, -18, 0, 0.1),
    (L('knock'), 0, 0.25, 74.2, -12, 0, 0.05), (L('thud'), 0, 0.5, 75.0, -14, 0, 0.1),
    (X('crowd_talking'), 20, 15.5, 82.1, -28, 1.0, 1.0), (X('synth_whoosh'), 0, 0.9, 82.0, -16, 0, 0.1),
    (F('pop'), 0, 0.25, 93.7, -14, 0, 0.05), (F('pop'), 0, 0.25, 94.4, -14, 0, 0.05), (F('pop'), 0, 0.25, 95.1, -14, 0, 0.05),
    (X('synth_powerdown'), 0, 0.9, 97.3, -14, 0, 0.1),
    (X('wind_pine'), 10, 13.5, 100.9, -32, 1.0, 1.0), (X('synth_whoosh'), 0, 0.9, 100.8, -16, 0, 0.1),
    *[(F('click'), 0, 0.15, 106.8 + i * 0.17, -14, 0, 0.02) for i in range(11)], (X('synth_ding'), 0, 1.0, 108.5, -11, 0, 0.1),
    (L('rustle'), 0, 0.7, 109.0, -16, 0, 0.1),
    (L('rustle'), 0, 0.7, 114.6, -14, 0, 0.1), (X('synth_whoosh'), 0, 0.9, 114.2, -16, 0, 0.1),
    *[(L('rustle'), 0, 0.7, 118.4 + i * 0.6, -20, 0, 0.1) for i in range(10)],
    (X('synth_error'), 0, 0.9, 127.5, -13, 0, 0.1),
    (L('thud'), 0, 0.5, 136.3, -12, 0, 0.1), (X('synth_ding'), 0, 1.0, 136.4, -14, 0, 0.1),
    (L('jingle'), 0, 0.6, 142.5, -14, 0, 0.1),
    (L('rumble'), 0, 3.2, 144.2, -16, 0.5, 0.6), (F('buzz'), 0, 1.0, 146.3, -12, 0, 0.2), (X('synth_heart'), 0, 3.4, 149.8, -14, 0.2, 0.5),
    (F('scribble'), 0, 4.8, 157.7, -18, 0.1, 0.4),
    *[(L('knock'), 0, 0.25, 162.8 + i * 0.9, -22, 0, 0.05) for i in range(3)], (X('synth_whoosh'), 0, 0.9, 162.4, -16, 0, 0.1),
    (L('rustle'), 0, 0.7, 166.5, -14, 0, 0.1), (L('rustle'), 0, 0.7, 166.9, -15, 0, 0.1),
    (L('shimmer'), 0, 4.0, 177.0, -16, 0.5, 1.0), (L('tickloop'), 0, 3.0, 181.5, -20, 0.1, 0.3), (L('tickloop'), 0, 2.0, 184.5, -20, 0, 0.3),
    (P('riser'), 0, 3.0, 187.4, -16, 0.2, 0.3),
    (X('wind_desert'), 0, 5.6, 205.3, -20, 0.5, 0.8), (X('synth_whoosh'), 0, 0.9, 205.3, -14, 0, 0.1), (X('synth_ding'), 0, 1.0, 209.2, -14, 0, 0.1),
    (F('scribble'), 0, 4.6, 210.7, -16, 0.1, 0.3), (L('tickloop'), 0, 3.0, 210.6, -16, 0, 0), (L('tickloop'), 0, 3.0, 213.6, -15, 0, 0), (L('tickloop'), 0, 1.7, 216.6, -14, 0, 0.1),
    (X('synth_heart'), 0, 3.4, 212.9, -14, 0.1, 0.5),
    (L('tick'), 0, 0.4, 215.35, -10, 0, 0.05), (L('tick'), 0, 0.4, 216.45, -10, 0, 0.05), (L('tick'), 0, 0.4, 217.13, -10, 0, 0.05), (L('tick'), 0, 0.4, 217.81, -10, 0, 0.05),
    (P('sting_surprise'), 0, 1.6, 218.58, -8, 0, 0.3), (X('synth_powerdown'), 0, 0.9, 218.7, -12, 0, 0.1),
    *[(L('rustle'), 0, 0.7, 223.0 + i * 0.55, -18, 0, 0.1) for i in range(5)], (L('rustle'), 0, 0.7, 231.3, -16, 0, 0.1), (L('rustle'), 0, 0.7, 231.9, -16, 0, 0.1),
    (L('shimmer'), 0, 4.0, 237.0, -18, 0.3, 1.0),
    (F('buzz'), 0, 1.0, 241.05, -12, 0, 0.1),
    (X('synth_whoosh'), 0, 0.9, 251.9, -15, 0, 0.1), (X('synth_ding'), 0, 1.0, 252.6, -16, 0, 0.1),
]
inputs, chains = ['-i', VO], []
def add(events, tag):
    labels = []
    for k, (f, ss, d, at, g, fi, fo) in enumerate(events):
        idx = len(inputs) // 2; inputs.extend(['-i', f])
        flt = f'[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=start={ss}:duration={d},asetpts=PTS-STARTPTS,volume={g}dB'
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
