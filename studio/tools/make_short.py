"""Cut a vertical YouTube Short (1080x1920) out of a finished long-form episode.

    python tools/make_short.py SPEC.json

SPEC = {
  "out": "path/short.mp4",
  "video": "long video WITHOUT burned captions",  "audio": "final mix wav for that video",
  "words": "word timings json ([{text,start,end}] or caption groups [{words:[...]}])",
  "start": 268.4, "end": 316.1,
  "hook": "On-screen hook text (first 2.5 s)",
  "keywords": ["Game 7", "8 to 7"],
  "endcard": "FULL STORY ON THE CHANNEL"
}

Layout (Segment Zero learnings, our own look):
  - background: same frame, scaled to fill 9:16 and blurred + darkened
  - foreground: the full 16:9 frame (1080x608) at y = 620, so burned-in cards/HUD are never cut
  - hook text: top, amber + white, first 2.5 s
  - captions: 1-3 words at a time, centred at y = 1420 (below the frame), current word amber pop
  - end card: last 2 s, navy pill "FULL STORY ON THE CHANNEL"
Audio: the episode mix for that span with 0.15 s fades, mastered to -14 LUFS / -1 dBTP.
"""
import json, re, subprocess, sys, pathlib

def ff(args): subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args], check=True)

def load_words(path):
    data = json.load(open(path, encoding="utf-8"))
    if data and isinstance(data[0], dict) and "words" in data[0]:
        return [w for g in data for w in g["words"]]
    return data

def t(x):
    x = max(0.0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02}:{s:05.2f}"

def esc(s): return s.replace("{", "(").replace("}", ")")

def build_ass(spec, words, dur):
    W, A, N = r"\c&HE7F1F6&", r"\c&H4AB0E8&", r"\c&H5E2F1F&"
    head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Segoe UI Black,92,&H00E7F1F6,&H00E7F1F6,&H005E2F1F,&H001F1A1B,0,0,0,0,100,100,1,0,1,9,5,5,60,60,0,1
Style: Hook,Segoe UI Black,80,&H00E7F1F6,&H00E7F1F6,&H005E2F1F,&H001F1A1B,0,0,0,0,100,100,0,0,1,8,5,8,70,70,260,1
Style: End,Segoe UI Black,58,&H00E7F1F6,&H00E7F1F6,&H004AB0E8,&H005E2F1F,0,0,0,0,100,100,1,0,3,18,0,2,80,80,260,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    # hook: amber first half, white second half, pop in, fade out
    hook = spec["hook"].split(" "); half = max(1, len(hook) // 2)
    htxt = "{" + A + "}" + " ".join(hook[:half]) + "\\N{" + W + "}" + " ".join(hook[half:])
    ev.append(f"Dialogue: 2,{t(0.05)},{t(2.6)},Hook,,0,0,0,,{{\\fad(80,200)\\fscx88\\fscy88\\t(0,140,\\fscx100\\fscy100)}}{htxt}")
    # captions: groups of up to 3 words, break at punctuation / pauses
    s0, s1 = spec["start"], spec["end"]
    ws = [dict(w, start=w["start"] - s0, end=w["end"] - s0) for w in words if s0 - 0.05 <= w["start"] < s1]
    groups, g = [], []
    for w in ws:
        if g and (len(g) >= 3 or w["start"] - g[-1]["end"] > 0.25 or re.search(r"[.?!,;:]$", g[-1]["text"])):
            groups.append(g); g = []
        g.append(w)
    if g: groups.append(g)
    keys = {k.lower() for k in spec.get("keywords", [])}
    # captions may run under the end card (it sits lower) when the clip has no 2 s tail
    cap_end = dur - (0.05 if spec.get("caps_to_end") else 2.0)
    for i, g in enumerate(groups):
        st = max(2.4 if i == 0 and g[0]["start"] < 2.4 else 0.0, g[0]["start"] - 0.04)
        en = (groups[i + 1][0]["start"] - 0.02) if i + 1 < len(groups) else min(cap_end, g[-1]["end"] + 0.4)
        if en <= st or st >= cap_end: continue
        for j, w in enumerate(g):
            a = st if j == 0 else max(st, w["start"]); b = g[j + 1]["start"] if j + 1 < len(g) else en
            if b - a < 0.02: continue
            parts = []
            for k, x in enumerate(g):
                clean = re.sub(r"[^\w']", "", x["text"]).lower()
                col = A if (k == j or clean in keys) else W
                parts.append("{" + col + "}" + esc(x["text"]))
            pop = r"{\fscx90\fscy90\t(0,100,\fscx100\fscy100)}" if j == 0 else ""
            ev.append(f"Dialogue: 1,{t(a)},{t(b)},Cap,,0,0,0,,{{\\pos(540,1310)}}{pop}{' '.join(parts)}")
    ev.append(f"Dialogue: 3,{t(dur - 2.0)},{t(dur)},End,,0,0,0,,{{\\fad(150,0)}}{esc(spec.get('endcard', 'FULL STORY ON THE CHANNEL'))}")
    return head + "\n".join(ev) + "\n"

def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    out = pathlib.Path(spec["out"]); out.parent.mkdir(parents=True, exist_ok=True)
    dur = spec["end"] - spec["start"]
    ass = out.with_suffix(".ass"); ass.write_text(build_ass(spec, load_words(spec["words"]), dur), encoding="utf-8")
    raw = out.with_name(out.stem + "_raw.mkv")
    fc = ("[0:v]split[a][b];"
          "[a]scale=-2:1920,crop=1080:1920,boxblur=28:2,eq=brightness=-0.12:saturation=0.8[bg];"
          "[b]scale=1080:-2[fg];"
          "[bg][fg]overlay=0:620,format=yuv420p,"
          f"subtitles='{ass.as_posix().replace(':', chr(92) + ':')}'[v];"
          f"[1:a]atrim={spec['start']}:{spec['end']},asetpts=PTS-STARTPTS,afade=t=in:d={spec.get('fade_in', 0.15)},afade=t=out:st={dur - 0.3:.3f}:d=0.3[a]")
    ff(["-ss", f"{spec['start']}", "-t", f"{dur}", "-i", spec["video"], "-i", spec["audio"],
        "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "pcm_s16le", "-ar", "48000", str(raw)])
    master = pathlib.Path(__file__).with_name("master.py")
    subprocess.run([sys.executable, str(master), str(raw), str(out)], check=True)
    raw.unlink(missing_ok=True)
    print("wrote", out)

if __name__ == "__main__":
    main()
