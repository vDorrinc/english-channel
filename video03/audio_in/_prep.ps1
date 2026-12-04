$ErrorActionPreference = "Stop"
$base = "C:\English Channel\video03\audio_in"
$n = "$base\norm"
New-Item -ItemType Directory -Force $n | Out-Null
# loudness-normalise downloaded music and ambiences to -16 LUFS (48k stereo wav)
Get-ChildItem "$base\music\*.mp3", "$base\sfx\*.mp3" | ForEach-Object {
  ffmpeg -y -hide_banner -loglevel error -i $_.FullName -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 48000 -ac 2 "$n\$($_.BaseName).wav"
}
# synthesised SFX (copyright-free, made here)
$s = "$n"
function Make-Sfx($name, $expr, $d, $post) {
  ffmpeg -y -hide_banner -loglevel error -f lavfi -i "aevalsrc=exprs='$expr':s=48000:d=$d" -af "$post,aformat=channel_layouts=stereo" "$s\$name.wav"
}
# camera shutter: two short filtered noise clicks
ffmpeg -y -hide_banner -loglevel error -f lavfi -i "anoisesrc=d=0.05:c=white:a=0.9:r=48000" -f lavfi -i "anullsrc=r=48000:cl=mono:d=0.06" -f lavfi -i "anoisesrc=d=0.08:c=white:a=0.7:r=48000" -filter_complex "[0]highpass=f=1800,afade=t=out:st=0.005:d=0.045[a];[2]highpass=f=1200,afade=t=out:st=0.005:d=0.075[c];[a][1][c]concat=n=3:v=0:a=1,aformat=channel_layouts=stereo" "$s\synth_shutter.wav"
# whoosh: pink noise swell through a band-pass
ffmpeg -y -hide_banner -loglevel error -f lavfi -i "anoisesrc=d=0.9:c=pink:a=0.8:r=48000" -af "bandpass=f=900:w=1400,afade=t=in:d=0.4:curve=exp,afade=t=out:st=0.4:d=0.5,aformat=channel_layouts=stereo" "$s\synth_whoosh.wav"
# phone alarm beeps (strobe scene, 3.5 s)
Make-Sfx "synth_alarm" "0.45*sin(2*PI*2400*t)*lt(mod(t\,0.25)\,0.13)" 3.5 "afade=t=out:st=3.3:d=0.2"
# notification ding (two partials, decaying)
Make-Sfx "synth_ding" "0.4*(sin(2*PI*1318*t)+0.5*sin(2*PI*2637*t))*exp(-5*t)+0.35*gte(t\,0.16)*(sin(2*PI*1760*(t-0.16))+0.5*sin(2*PI*3520*(t-0.16)))*exp(-5*(t-0.16))" 1.0 "volume=0.9"
# 'no service' low tone
Make-Sfx "synth_error" "0.35*sin(2*PI*520*t)*exp(-4*t)+0.3*gte(t\,0.18)*sin(2*PI*390*(t-0.18))*exp(-4*(t-0.18))" 0.9 "volume=1"
# phone vibration buzz
Make-Sfx "synth_buzz" "0.6*sin(2*PI*160*t)*lt(mod(t\,0.45)\,0.28)" 1.3 "lowpass=f=600"
# phone power-down
Make-Sfx "synth_powerdown" "0.4*sin(2*PI*(700*t-300*t*t))*exp(-3*t)" 0.9 "volume=1"
# wolf howl: gliding tone with vibrato + echo
Make-Sfx "synth_howl" "0.35*sin(2*PI*(420*t-(170*2.8/PI)*cos(PI*t/2.8)+170*2.8/PI)+0.6*sin(2*PI*5*t))*sin(PI*t/2.8)" 2.8 "lowpass=f=1800,aecho=0.8:0.6:120|260:0.35|0.2"
# heartbeat: two low thumps per beat
Make-Sfx "synth_heart" "0.9*(sin(2*PI*55*mod(t\,0.85))*exp(-18*mod(t\,0.85))+0.7*gte(mod(t\,0.85)\,0.22)*sin(2*PI*50*(mod(t\,0.85)-0.22))*exp(-18*(mod(t\,0.85)-0.22)))" 3.4 "lowpass=f=200"
# mammoth breath: brown noise with slow swell
ffmpeg -y -hide_banner -loglevel error -f lavfi -i "anoisesrc=d=4:c=brown:a=0.9:r=48000" -af "lowpass=f=350,volume='0.2+0.8*abs(sin(PI*t/1.3))':eval=frame,afade=t=in:d=0.3,afade=t=out:st=3.5:d=0.5,aformat=channel_layouts=stereo" "$s\synth_breath.wav"
"prep done"
Get-ChildItem $n | Select-Object Name, Length
