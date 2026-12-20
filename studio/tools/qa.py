"""Technical QA for a rendered video (FFmpeg/ffprobe).

    python tools/qa.py VIDEO.mp4 [--expect-duration 15] [--report qa.md] [--sheet sheet.png]

Checks: container/codec/size/fps/pixel format, duration, audio present,
integrated loudness + true peak, clipping, black frames, frozen frames,
long silences. Writes a markdown report and a contact sheet (12 frames).
Exit code 1 if any check FAILS.
"""
import argparse, json, re, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8")

def run(args):
    return subprocess.run(args, capture_output=True, text=True, errors="replace")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--expect-duration", type=float)
    ap.add_argument("--report"); ap.add_argument("--sheet"); ap.add_argument("--lufs", type=float, default=-14.0)
    a = ap.parse_args()
    rows, fails = [], 0
    def check(name, ok, detail, warn=False):
        nonlocal fails
        status = "PASS" if ok else ("WARN" if warn else "FAIL")
        if status == "FAIL": fails += 1
        rows.append((name, status, detail))

    p = json.loads(run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", a.video]).stdout)
    v = next((s for s in p["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in p["streams"] if s["codec_type"] == "audio"), None)
    dur = float(p["format"]["duration"])
    check("video stream", v is not None, v and f"{v['codec_name']} {v['width']}x{v['height']} {v['r_frame_rate']} {v.get('pix_fmt')}")
    if v:
        check("resolution 1920x1080 or 1080x1920", (v["width"], v["height"]) in ((1920, 1080), (1080, 1920)), f"{v['width']}x{v['height']}")
        check("codec h264 / yuv420p", v["codec_name"] == "h264" and v.get("pix_fmt") == "yuv420p", f"{v['codec_name']} {v.get('pix_fmt')}")
        fr = v["r_frame_rate"].split("/"); fps = float(fr[0]) / float(fr[1])
        check("frame rate 30", abs(fps - 30) < 0.01, f"{fps:.3f} fps")
    check("audio stream", au is not None, au and f"{au['codec_name']} {au.get('sample_rate')} Hz {au.get('channels')} ch")
    if a.expect_duration:
        check("duration", abs(dur - a.expect_duration) < 0.1, f"{dur:.3f} s (expected {a.expect_duration})")
    else:
        rows.append(("duration", "INFO", f"{dur:.3f} s"))
    if au:
        r = run(["ffmpeg", "-hide_banner", "-i", a.video, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
        I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
        check("integrated loudness", abs(I - a.lufs) <= 1.0, f"{I} LUFS (target {a.lufs} ±1)", warn=True)
        check("true peak ≤ -1 dBTP", tp <= -1.0, f"{tp} dBTP")
        sil = re.findall(r"silence_duration: ([\d.]+)", run(["ffmpeg", "-hide_banner", "-i", a.video, "-af", "silencedetect=n=-50dB:d=2", "-f", "null", "-"]).stderr)
        check("no silent gaps > 2 s", not sil, f"{len(sil)} gap(s) {sil}", warn=True)
    if v:
        bl = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", run(["ffmpeg", "-hide_banner", "-i", a.video, "-vf", "blackdetect=d=0.2:pix_th=0.08", "-an", "-f", "null", "-"]).stderr)
        check("no black frames (≥0.2 s)", not bl, f"{bl}")
        fz = re.findall(r"freeze_start: ([\d.]+)", run(["ffmpeg", "-hide_banner", "-i", a.video, "-vf", "freezedetect=n=0.001:d=1.5", "-an", "-f", "null", "-"]).stderr)
        check("no frozen picture (≥1.5 s)", not fz, f"{fz}", warn=True)
        if a.sheet:
            step = max(1, int(dur * 30 / 12))
            run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", a.video, "-vf", f"select='not(mod(n\\,{step}))',scale=480:-1,tile=4x3", "-frames:v", "1", "-fps_mode", "vfr", a.sheet])
    md = ["# QA report", "", f"File: `{a.video}`", "", "| Check | Result | Detail |", "|---|---|---|"] + [f"| {n} | {s} | {d} |" for n, s, d in rows]
    md += ["", f"**{'FAILED' if fails else 'PASSED'}** ({fails} failure(s)). Also watch/listen: start, middle, end, every transition."]
    out = "\n".join(md); print(out)
    if a.report: open(a.report, "w", encoding="utf-8").write(out + "\n")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
