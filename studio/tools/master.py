"""Final audio master + delivery encode (FFmpeg).

    python tools/master.py IN.mp4 OUT.mp4 [--lufs -14] [--tp -1.0]

Two-pass EBU R128 loudnorm on the rendered mix (measure, then apply linear
gain with a true-peak limiter), video stream copied untouched (no re-encode),
AAC 320 kbps, +faststart. Prints before/after loudness.
"""
import json, re, subprocess, sys, argparse

def measure(path, lufs, tp, lra=11):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", f"loudnorm=I={lufs}:TP={tp}:LRA={lra}:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, errors="replace")
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S)
    if not m: raise SystemExit("loudnorm measurement failed:\n" + r.stderr[-800:])
    return json.loads(m.group(0))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("inp"); ap.add_argument("out")
    ap.add_argument("--lufs", type=float, default=-14.0); ap.add_argument("--tp", type=float, default=-1.0)
    a = ap.parse_args()
    m = measure(a.inp, a.lufs, a.tp)
    print(f"before: {m['input_i']} LUFS, {m['input_tp']} dBTP, LRA {m['input_lra']}")
    af = (f"loudnorm=I={a.lufs}:TP={a.tp}:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", a.inp, "-map", "0:v", "-map", "0:a", "-c:v", "copy",
                    "-af", af, "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", a.out], check=True)
    n = measure(a.out, a.lufs, a.tp)
    print(f"after:  {n['input_i']} LUFS, {n['input_tp']} dBTP, LRA {n['input_lra']}")

if __name__ == "__main__":
    main()
