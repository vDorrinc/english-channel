import subprocess, sys, os
N3 = r'C:\English Channel\video03\audio_in\norm' + '\\'
S = r'C:\English Channel\video02\audio\sfx' + '\\'
VO = r'C:\English Channel\video02\assets\vo_full.wav'
OUT = r'C:\English Channel\video02\audio\mix_full.wav'
END = 477.17
os.makedirs(S, exist_ok=True)

def run(a): return subprocess.run(a, capture_output=True, text=True, errors='replace')
def synth(name, expr, d, post):
    run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', f"aevalsrc=exprs='{expr}':s=48000:d={d}", '-af', post + ',aformat=channel_layouts=stereo', S + name + '.wav'])
def noise(name, d, color, post):
    run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', f'anoisesrc=d={d}:c={color}:a=0.8:r=48000', '-af', post + ',aformat=channel_layouts=stereo', S + name + '.wav'])
# new synthesized SFX (copyright-free)
synth('shimmer', '0.12*(sin(2*PI*880*t)+sin(2*PI*1320*t)+0.7*sin(2*PI*1760*t)+0.5*sin(2*PI*2637*t))*(0.6+0.4*sin(2*PI*6*t))*min(1,t/0.8)', 4.0, 'afade=t=out:st=3.0:d=1.0,aecho=0.8:0.5:90:0.3')
synth('knock', '0.9*sin(2*PI*180*t)*exp(-28*t)+0.4*sin(2*PI*420*t)*exp(-40*t)', 0.25, 'lowpass=f=2500')
synth('tick', '0.6*sin(2*PI*2200*t)*exp(-90*t)+0.4*sin(2*PI*1200*mod(t,1))*exp(-120*mod(t,1))*gte(t,0.5)', 1.0, 'volume=1')
synth('thud', '1.0*sin(2*PI*70*t)*exp(-12*t)+0.3*sin(2*PI*140*t)*exp(-20*t)', 0.5, 'lowpass=f=400')
synth('beep', '0.4*sin(2*PI*1800*t)*lt(mod(t,0.35),0.18)', 1.05, 'volume=1')
synth('tickloop', '0.5*sin(2*PI*2400*t)*exp(-150*mod(t,1))', 3.0, 'volume=1')
noise('rumble', 3.2, 'brown', "lowpass=f=260,volume='0.3+0.7*min(1,t/0.5)':eval=frame,afade=t=out:st=2.6:d=0.6")
noise('rain', 7.0, 'pink', 'highpass=f=900,lowpass=f=6000,afade=t=in:d=1.0,afade=t=out:st=6.0:d=1.0')
noise('rustle', 0.7, 'white', 'bandpass=f=3500:w=3000,afade=t=in:d=0.05,afade=t=out:st=0.2:d=0.5')
noise('jingle', 0.6, 'white', "highpass=f=5000,volume='abs(sin(2*PI*14*t))':eval=frame,afade=t=out:st=0.3:d=0.3")
noise('chain', 5.0, 'white', "highpass=f=3000,volume='0.6*gt(sin(2*PI*9*t),0.7)':eval=frame,afade=t=out:st=4.4:d=0.6")

M = lambda f: N3 + f + '.wav'
music = [  # file, src_start, dur, at, gain, fade_in, fade_out
    (M('1_hook_Foggy'), 0, 45.5, 0.0, -5, 0.8, 2.0),
    (M('6_end_A_Single_Step'), 0, 90.5, 44.0, -7, 1.5, 2.5),
    (M('3_camp_Scale_The_Mountain'), 0, 68.5, 133.5, -7, 2.0, 2.5),
    (M('2_iceage_Standoff'), 0, 68.0, 200.8, -7, 1.5, 2.0),
    (M('4_attack_Battle_Of_The_Beast'), 20, 48.5, 268.0, -10, 1.5, 2.0),
    (M('5_twist_Before_the_Loss'), 0, 85.0, 316.0, -6, 2.0, 2.5),
    (M('1_hook_Foggy'), 50, 61.0, 404.5, -6, 2.0, 2.5),
    (M('6_end_A_Single_Step'), 30, 13.0, 464.4, -5, 1.0, 1.5),
]
synth_old = r'C:\English Channel\video03\audio_in\norm' + '\\'
X = lambda f: synth_old + f + '.wav'
L = lambda f: S + f + '.wav'
sfx = [
    (X('synth_whoosh'), 0, 0.9, 0.1, -13, 0, 0.1),
    (X('synth_ding'), 0, 1.0, 2.6, -18, 0, 0.1),
    (L('shimmer'), 0, 4.0, 8.0, -16, 0.5, 1.0),
    (X('synth_whoosh'), 0, 0.9, 30.9, -12, 0, 0.1),
    (X('crowd_talking'), 0, 8.0, 96.5, -26, 1.0, 1.5),
    (L('beep'), 0, 1.05, 95.3, -18, 0, 0.1),
    (X('crowd_cheer'), 2, 4.0, 124.5, -18, 0.2, 1.2),
    (L('thud'), 0, 0.5, 125.2, -10, 0, 0.1),
    (L('knock'), 0, 0.25, 135.0, -12, 0, 0.05), (L('knock'), 0, 0.25, 136.05, -12, 0, 0.05), (L('knock'), 0, 0.25, 137.1, -13, 0, 0.05),
    (L('knock'), 0, 0.25, 138.15, -15, 0, 0.05), (L('knock'), 0, 0.25, 164.5, -15, 0, 0.05), (L('knock'), 0, 0.25, 165.55, -15, 0, 0.05),
    (L('chain'), 0, 5.0, 169.6, -24, 0.3, 0.6), (L('chain'), 0, 3.6, 197.8, -24, 0.1, 0.6),
    (X('synth_whoosh'), 0, 0.9, 215.0, -12, 0, 0.1),
    (L('jingle'), 0, 0.6, 233.9, -14, 0, 0.1),
    (L('jingle'), 0, 0.6, 237.4, -16, 0, 0.1),
    (X('synth_whoosh'), 0, 0.9, 257.6, -15, 0, 0.1),
    (X('crowd_talking'), 20, 30.0, 268.4, -30, 2.0, 2.0),
    (X('synth_ding'), 0, 1.0, 297.6, -16, 0, 0.1), (X('synth_ding'), 0, 1.0, 300.8, -16, 0, 0.1), (X('synth_ding'), 0, 1.0, 306.9, -14, 0, 0.1),
    (L('rain'), 0, 7.0, 300.0, -24, 1.0, 1.0),
    (X('crowd_cheer'), 0, 6.0, 306.8, -16, 0.2, 2.0),
    (L('tickloop'), 0, 3.0, 316.2, -20, 0.1, 0.3),
    (L('rumble'), 0, 3.2, 319.1, -12, 0.2, 0.6),
    (X('synth_heart'), 0, 3.4, 325.8, -12, 0.2, 0.5),
    (L('tickloop'), 0, 3.0, 396.5, -18, 0.1, 0.3),
    (L('shimmer'), 0, 4.0, 399.3, -12, 0.8, 1.0),
    (X('synth_whoosh'), 0, 0.9, 404.2, -10, 0, 0.1),
    (L('rustle'), 0, 0.7, 426.2, -14, 0, 0.1), (L('rustle'), 0, 0.7, 432.3, -16, 0, 0.1),
    (L('thud'), 0, 0.5, 440.3, -14, 0, 0.2),
    (X('synth_buzz'), 0, 1.3, 460.4, -12, 0, 0.1),
    (X('synth_ding'), 0, 1.0, 462.4, -12, 0, 0.1),
    (X('synth_whoosh'), 0, 0.9, 464.4, -13, 0, 0.1),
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
fc += ';[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=3[v1][v2][v3]'
fc += ';[mus][v1]sidechaincompress=threshold=0.04:ratio=5:attack=40:release=450:makeup=1[musd]'
fc += ';[fx][v2]sidechaincompress=threshold=0.05:ratio=2.5:attack=30:release=350:makeup=1[fxd]'
if 'bed' in sys.argv:
    OUT = OUT.replace('mix_full', 'bed_only'); fc += f';[v3]volume=0[v3m];[v3m][musd][fxd]amix=inputs=3:normalize=0:duration=first,atrim=0:{END}[out]'
else:
    fc += f';[v3][musd][fxd]amix=inputs=3:normalize=0:duration=first,atrim=0:{END},alimiter=limit=0.84:level=disabled[out]'
r = run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error'] + inputs + ['-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', OUT])
print('exit', r.returncode, r.stderr[-400:])
