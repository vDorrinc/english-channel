import subprocess, sys
N = r'C:\English Channel\video03\audio_in\norm' + '\\'
VO = r'C:\English Channel\video03\assets\vo_full.wav'
OUT = r'C:\English Channel\video03\audio_in\mix_full.wav'
END = 501.22
# (file, src_start, dur, at, gain_dB, fade_in, fade_out, extra)
music = [
    ('1_hook_Foggy', 0, 101.5, 0.0, -11, 0.8, 2.5, ''),
    ('2_iceage_Standoff', 0, 127.0, 100.0, -12, 1.5, 2.5, ''),
    ('3_camp_Scale_The_Mountain', 0, 114.0, 225.6, -12, 2.0, 2.0, ''),
    ('4_attack_Battle_Of_The_Beast', 0, 54.0, 338.6, -10, 0.6, 2.5, ''),
    ('5_twist_Before_the_Loss', 0, 75.5, 391.5, -11, 2.5, 2.5, ''),
    ('6_end_A_Single_Step', 0, 35.2, 466.0, -11, 1.0, 2.5, ''),
]
sfx = [
    ('wind_desert', 0, 4.6, 0.0, -24, 0.5, 1.0, ''),
    ('synth_error', 0, 0.9, 10.56, -12, 0, 0.1, ''),
    ('synth_breath', 0, 4.0, 12.1, -10, 0.2, 0.6, ''),
    ('wind_pine', 0, 96.0, 4.0, -26, 2.0, 3.0, ''),
    ('synth_whoosh', 0, 0.9, 17.6, -12, 0, 0.1, ''),
    ('synth_shutter', 0, 0.2, 72.2, -8, 0, 0.02, ''),
    ('synth_ding', 0, 1.0, 73.3, -16, 0, 0.1, ''),
    ('synth_whoosh', 0, 0.9, 99.6, -13, 0, 0.1, ''),
    ('wind_pine', 96, 118.0, 100.0, -27, 2.0, 3.0, ''),
    ('synth_whoosh', 0, 0.9, 107.9, -14, 0, 0.1, ''),
    ('synth_howl', 0, 2.8, 116.1, -9, 0, 0.3, ''),
    ('synth_howl', 0, 2.8, 117.6, -13, 0, 0.3, 'asetrate=48000*1.12,aresample=48000'),
    ('synth_howl', 0, 2.8, 119.0, -16, 0, 0.3, 'asetrate=48000*0.92,aresample=48000'),
    ('roar', 0, 3.0, 158.4, -22, 0, 0.5, 'asetrate=48000*0.7,aresample=48000'),
    ('roar', 0, 3.5, 186.0, -16, 0.1, 0.8, 'asetrate=48000*0.75,aresample=48000'),
    ('synth_heart', 0, 3.4, 186.2, -8, 0.2, 0.5, ''),
    ('synth_whoosh', 0, 0.9, 225.5, -13, 0, 0.1, ''),
    ('fire', 0, 80.0, 228.6, -22, 1.5, 3.0, ''),
    ('crowd_talking', 0, 14.0, 228.8, -24, 1.0, 2.0, ''),
    ('synth_whoosh', 0, 0.9, 264.4, -15, 0, 0.1, ''),
    ('synth_whoosh', 0, 0.9, 301.2, -12, 0, 0.1, ''),
    ('roar', 0, 4.0, 340.8, -11, 0.05, 0.8, 'asetrate=48000*0.8,aresample=48000'),
    ('wind_pine', 30, 52.0, 339.0, -28, 1.5, 2.0, ''),
    ('synth_alarm', 0, 3.5, 362.65, -12, 0, 0.2, ''),
    ('roar', 0, 3.0, 370.6, -10, 0, 0.8, 'asetrate=48000*1.25,aresample=48000'),
    ('crowd_cheer', 0, 9.0, 374.6, -16, 0.4, 2.0, ''),
    ('fire', 80, 21.0, 391.6, -20, 2.0, 1.5, ''),
    ('synth_powerdown', 0, 0.9, 404.54, -12, 0, 0.1, ''),
    ('wind_desert', 20, 53.0, 413.5, -27, 1.5, 3.0, ''),
    ('synth_whoosh', 0, 0.9, 433.3, -14, 0, 0.1, ''),
    ('synth_whoosh', 0, 0.9, 443.0, -13, 0, 0.1, ''),
    ('synth_buzz', 0, 1.3, 466.4, -12, 0, 0.1, ''),
    ('synth_ding', 0, 1.0, 474.9, -12, 0, 0.1, ''),
    ('synth_whoosh', 0, 0.9, 488.2, -13, 0, 0.1, ''),
]

inputs, chains = ['-i', VO], []
def add(events, tag):
    labels = []
    for k, (f, ss, d, at, g, fi, fo, ex) in enumerate(events):
        idx = len(inputs) // 2
        inputs.extend(['-i', N + f + '.wav'])
        flt = f'[{idx}:a]atrim=start={ss}:duration={d},asetpts=PTS-STARTPTS'
        if ex: flt += ',' + ex
        flt += f',volume={g}dB'
        if fi: flt += f',afade=t=in:d={fi}'
        if fo: flt += f',afade=t=out:st={max(0, d - fo):.3f}:d={fo}'
        ms = int(at * 1000)
        flt += f',adelay={ms}|{ms}[{tag}{k}]'
        chains.append(flt); labels.append(f'[{tag}{k}]')
    return labels

music = [(a,b,c,d,g+6,f1,f2,x) for (a,b,c,d,g,f1,f2,x) in music]
sfx = [(a,b,c,d,g+(3 if a in ('wind_pine','wind_desert','fire','crowd_talking') else 0),f1,f2,x) for (a,b,c,d,g,f1,f2,x) in sfx]
ml = add(music, 'm'); sl = add(sfx, 's')
fc = ';'.join(chains)
fc += f';{"".join(ml)}amix=inputs={len(ml)}:normalize=0:duration=longest[mus]'
fc += f';{"".join(sl)}amix=inputs={len(sl)}:normalize=0:duration=longest[fx]'
fc += ';[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=3[v1][v2][v3]'
# duck music + ambience under the voice
fc += ';[mus][v1]sidechaincompress=threshold=0.04:ratio=5:attack=40:release=450:makeup=1[musd]'
fc += ';[fx][v2]sidechaincompress=threshold=0.05:ratio=2.5:attack=30:release=350:makeup=1[fxd]'
if 'bed' in sys.argv:
    OUT = OUT.replace('mix_full', 'bed_only')
    fc += f';[v3]volume=0[v3m];[v3m][musd][fxd]amix=inputs=3:normalize=0:duration=first,atrim=0:{END}[out]'
else:
    fc += f';[v3][musd][fxd]amix=inputs=3:normalize=0:duration=first,atrim=0:{END},alimiter=limit=0.84:level=disabled[out]'
cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error'] + inputs + ['-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', OUT]
open(r'C:\English Channel\video03\audio_in\_fc.txt', 'w').write(fc)
r = subprocess.run(cmd)
print('exit', r.returncode)

