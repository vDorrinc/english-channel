"""Synthesised, copyright-free SFX library for Maxed Out What If.

Usage:  python tools/sfx_synth.py            (writes all into public/audio/sfx/)
        python tools/sfx_synth.py step_snow  (one effect)

Every effect is generated with FFmpeg from noise/tones, so there is no licence
to track. Outputs are 48 kHz stereo WAV, peak-normalised to about -3 dBFS.
"""
import subprocess, sys, pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / "public" / "audio" / "sfx"
OUT.mkdir(parents=True, exist_ok=True)

def ff(args):
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args], check=True)

def finish(name, chain):
    """chain is an ffmpeg -af chain; adds stereo + peak normalisation"""
    return chain + ",aformat=sample_rates=48000:channel_layouts=stereo,alimiter=limit=0.7:level=disabled"

EFFECTS = {
    # footstep on fresh snow: short band-passed brown/white noise crunch
    "step_snow": lambda p: ff(["-f", "lavfi", "-i", "anoisesrc=d=0.22:c=brown:a=0.9:r=48000", "-f", "lavfi", "-i", "anoisesrc=d=0.22:c=white:a=0.5:r=48000",
        "-filter_complex", "[0][1]amix=inputs=2:normalize=0," + finish("", "bandpass=f=1400:w=1800,afade=t=in:d=0.01,afade=t=out:st=0.04:d=0.18,volume=2.2").lstrip(","), str(p)]),
    # soft whoosh (pink noise swell)
    "whoosh": lambda p: ff(["-f", "lavfi", "-i", "anoisesrc=d=0.9:c=pink:a=0.8:r=48000",
        "-af", finish("", "bandpass=f=900:w=1400,afade=t=in:d=0.4:curve=exp,afade=t=out:st=0.4:d=0.5").lstrip(","), str(p)]),
    # surprise sting: low boom + bright tick, quick decay
    "sting_surprise": lambda p: ff(["-f", "lavfi", "-i", "aevalsrc=exprs='0.9*sin(2*PI*(60+40*exp(-6*t))*t)*exp(-3.5*t)+0.25*sin(2*PI*1760*t)*exp(-30*t)':s=48000:d=1.6",
        "-af", finish("", "lowpass=f=5000,afade=t=out:st=1.2:d=0.4").lstrip(","), str(p)]),
    # tension riser (rising tone + noise) for reveals
    "riser": lambda p: ff(["-f", "lavfi", "-i", "aevalsrc=exprs='0.35*sin(2*PI*(200*t+120*t*t))*t/2.5':s=48000:d=2.5",
        "-af", finish("", "afade=t=out:st=2.3:d=0.2").lstrip(","), str(p)]),
    # notification ding
    "ding": lambda p: ff(["-f", "lavfi", "-i", "aevalsrc=exprs='0.4*(sin(2*PI*1318*t)+0.5*sin(2*PI*2637*t))*exp(-5*t)':s=48000:d=1.0",
        "-af", finish("", "volume=1").lstrip(","), str(p)]),
}

if __name__ == "__main__":
    names = sys.argv[1:] or list(EFFECTS)
    for n in names:
        EFFECTS[n](OUT / f"{n}.wav")
        print("wrote", OUT / f"{n}.wav")
