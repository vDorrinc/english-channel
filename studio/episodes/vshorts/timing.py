"""Word timings for the vertical Shorts -> public/episodes/vshorts/sN.json
  python timing.py est          estimated timings (before the voice-over exists)
  python timing.py vo 1 2 3 4   real timings from vo/sN.mp3 (Whisper), aligned to the approved script text
Text comes from Shorts_Vertical_Batch1_Scripts.md (S1-S4) Batch2 (B1-B4 = 5-8) Batch3 (C1-C4 = 9-12) and Batch4 (D1-D4 = 13-16), so the scripts stay the single source."""
import json, re, sys, subprocess, pathlib, difflib
ROOT = pathlib.Path(__file__).resolve().parents[3]
HERE = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "studio/public/episodes/vshorts"
def scripts():
    md = (ROOT / "Shorts_Vertical_Batch1_Scripts.md").read_text(encoding="utf-8")
    d = {}
    for n, body in re.findall(r"\n## S(\d)\.(.*?)(?=\n## S\d|\Z)", md, re.S):
        d[int(n)] = [re.sub(r"^\d\. \[.*?\] ", "", l).strip() for l in body.splitlines() if re.match(r"\d\. \[", l)]
    md = (ROOT / "Shorts_Vertical_Batch2_Scripts.md").read_text(encoding="utf-8")
    for n, body in re.findall(r"\n## B(\d)\.(.*?)(?=\n## )", md, re.S):
        d[int(n) + 4] = [re.sub(r"^\d\. \[.*?\] ", "", l).strip() for l in body.splitlines() if re.match(r"\d\. \[", l)]
    md = (ROOT / "Shorts_Vertical_Batch3_Scripts.md").read_text(encoding="utf-8")
    for n, body in re.findall(r"\n## C(\d)\.(.*?)(?=\n## )", md, re.S):
        d[int(n) + 8] = [re.sub(r"^\d\. \[.*?\] ", "", l).strip() for l in body.splitlines() if re.match(r"\d\. \[", l)]
    md = (ROOT / "Shorts_Vertical_Batch4_Scripts.md").read_text(encoding="utf-8")
    for n, body in re.findall(r"\n## D(\d)\.(.*?)(?=\n## )", md, re.S):
        d[int(n) + 12] = [re.sub(r"^\d\. \[.*?\] ", "", l).strip() for l in body.splitlines() if re.match(r"\d\. \[", l)]
    return d
def vo_text(lines): return "\n\n".join(re.sub(r"\s*<break[^>]*>\s*", "\n\n", l) for l in lines)
def estimate(lines):
    t, out = 0.15, []
    for l in lines:
        ws = []
        for tok in re.findall(r"<break[^>]*>|\S+", re.sub(r"<break time=\"([\d.]+)s\" />", r"<break:\1>", l)):
            m = re.match(r"<break:([\d.]+)>", tok)
            if m: t += float(m.group(1)); continue
            d = 0.13 + 0.047 * len(re.sub(r"\W", "", tok)); ws.append({"text": tok, "start": round(t, 3), "end": round(t + d, 3)}); t += d
            t += 0.42 if re.search(r"[.?!][\"”]?$", tok) else 0.16 if tok[-1] in ",;:" else 0.02
        out.append(ws)
    return out
def align(lines, heard):
    clean = [[w for w in re.sub(r"<break[^>]*>", " ", l).split()] for l in lines]; flat = [w for l in clean for w in l]
    n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
    got = [None] * len(flat)
    for a, b, k in difflib.SequenceMatcher(None, [n(w) for w in flat], [n(h["text"]) for h in heard], autojunk=False).get_matching_blocks():
        for i in range(k): got[a + i] = (heard[b + i]["start"], heard[b + i]["end"])
    miss = [flat[i] for i, g in enumerate(got) if not g]
    i = 0
    while i < len(got):                                       # spread unmatched words over the gap
        if got[i]: i += 1; continue
        j = i
        while j < len(got) and not got[j]: j += 1
        s = got[i - 1][1] if i else 0.0; e = got[j][0] if j < len(got) else s + 0.35 * (j - i)
        for k in range(i, j): got[k] = (s + (e - s) * (k - i) / (j - i), s + (e - s) * (k - i + 1) / (j - i))
        i = j
    it = iter(got); print("  unmatched words:", miss)
    return [[{"text": w, "start": round(g[0], 3), "end": round(g[1], 3)} for w in l for g in [next(it)]] for l in clean]
def save(n, lines, est, tail=1.3):
    (OUT / f"s{n}.json").write_text(json.dumps({"estimated": est, "seconds": round(lines[-1][-1]["end"] + tail, 2), "lines": lines}, ensure_ascii=False, indent=0), encoding="utf-8")
    print(f"s{n}: {lines[-1][-1]['end'] + tail:.1f}s", "(estimated)" if est else "(from VO)")
if __name__ == "__main__":
    S = scripts(); OUT.mkdir(parents=True, exist_ok=True)
    if sys.argv[1] == "est":
        for n, l in S.items(): save(n, estimate(l), True)
    else:
        import numpy as np
        from faster_whisper import WhisperModel
        m = WhisperModel("small.en", device="cpu", compute_type="int8")
        for n in map(int, sys.argv[2:]):
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(HERE / f"vo/s{n}.mp3"), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
            segs, _ = m.transcribe(np.frombuffer(raw, np.int16).astype(np.float32) / 32768, word_timestamps=True, beam_size=5, language="en")
            save(n, align(S[n], [{"text": w.word, "start": w.start, "end": w.end} for s in segs for w in s.words]), False)
