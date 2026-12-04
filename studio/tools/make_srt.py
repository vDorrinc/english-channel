"""words.json -> SRT. Cue breaks at sentence/clause punctuation, pauses > 0.45 s, or ~42 chars.
usage: python tools/make_srt.py words.json out.srt"""
import json, sys
w = json.load(open(sys.argv[1], encoding="utf-8"))
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
cues, cur = [], []
for i, x in enumerate(w):
    cur.append(x)
    txt = " ".join(c["text"] for c in cur)
    nxt = w[i + 1] if i + 1 < len(w) else None
    gap = (nxt["start"] - x["end"]) if nxt else 9
    end_p = x["text"].rstrip('"”\'').endswith((".", "?", "!"))
    clause = x["text"].rstrip('"”\'').endswith((",", ";", ":", "—"))
    nxt_len = len(txt) + 1 + (len(nxt["text"]) if nxt else 0)
    if end_p or gap > 0.45 or nxt_len > 42 or (clause and len(txt) >= 18):
        cues.append(cur); cur = []
if cur: cues.append(cur)
with open(sys.argv[2], "w", encoding="utf-8") as f:
    for n, c in enumerate(cues, 1):
        end = c[-1]["end"]
        f.write(f"{n}\n{ts(c[0]['start'])} --> {ts(end)}\n{' '.join(x['text'] for x in c)}\n\n")
print(len(cues), "cues; last ends", ts(cues[-1][-1]["end"]))
