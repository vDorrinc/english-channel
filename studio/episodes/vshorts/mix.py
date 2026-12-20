"""Sound mix for the vertical Shorts: voice (anchor) + ducked music + a few SFX, all placed from sN.json word times.
usage: python mix.py 1 2 3 4      -> renders/mix_sN.wav   (without vo/sN.mp3 it makes a music + SFX guide mix)"""
import json, subprocess, sys
import numpy as np
from timing import ROOT, HERE, OUT
SR = 48000; rs = np.random.RandomState(5)
P = {"v2": ROOT / "video02/audio/sfx", "v3": ROOT / "video03/audio_in/norm", "pub": ROOT / "studio/public/audio/sfx",
     "v4": ROOT / "studio/episodes/video04/audio/sfx", "v6": ROOT / "studio/episodes/video06/audio/sfx", "v7": ROOT / "studio/episodes/video07/audio/sfx"}
_c = {}
def load(p):
    if p not in _c:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        _c[p] = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    return _c[p]
f = lambda s: load(P[s.split("/")[0]] / (s.split("/")[1] + ".wav"))
T = lambda d: np.arange(int(SR * d)) / SR
st = lambda x: np.stack([x, x], 1)
def lp(x, k): return np.convolve(x, np.ones(k) / k, "same")
db = lambda g: 10 ** (g / 20)
# ---- original sounds
def slap(): t = T(0.22); return st(0.9 * lp(rs.randn(len(t)), 3) * np.exp(-38 * t) + 0.5 * np.sin(2 * np.pi * 160 * t) * np.exp(-30 * t))
def pop(): t = T(0.16); return st(0.7 * np.sin(2 * np.pi * (320 + 2600 * t) * t) * np.exp(-24 * t))
def flutter(d): # paper bills: soft random ticks
    x = np.zeros(int(SR * d))
    for s in rs.randint(0, max(1, len(x) - 1600), int(26 * d)): t = T(0.03); x[s:s + len(t)] += rs.uniform(.2, .6) * np.diff(rs.randn(len(t) + 1)) * np.exp(-110 * t) * 0.35
    return st(x)
def creak(): t = T(0.75); ph = np.cumsum(2 * np.pi * (70 + 55 * np.sin(5 * t) + 60 * t)) / SR; return st(0.4 * lp(np.sign(np.sin(ph)) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t)), 12) * np.sin(np.pi * t / 0.75))
def bell(fr, d=0.9): t = T(d); return st(0.4 * np.sin(2 * np.pi * fr * t) * np.exp(-5 * t) + 0.2 * np.sin(2 * np.pi * fr * 1.5 * t) * np.exp(-7 * t))
def spin(d): return np.concatenate([st(0.3 * np.sin(2 * np.pi * (700 + 40 * (i % 6)) * T(1 / 12)) * np.exp(-60 * T(1 / 12))) for i in range(int(d * 12))])
def pluck(m, d=0.5): t = T(d); w = 440 * 2 ** ((m - 69) / 12); return np.sin(2 * np.pi * w * t) * np.exp(-9 * t) + 0.4 * np.sin(4 * np.pi * w * t) * np.exp(-14 * t)
def sneaky(sec, bpm=112): # original pizzicato comedy bed
    x = np.zeros(int(SR * (sec + 1))); n = 60 / bpm / 2; bass = [40, 47, 43, 47, 45, 52, 47, 46]; top = [None, 64, None, 67, None, 66, 64, None, None, 69, None, 67, 66, None, 63, None]
    for i in range(int(sec / n)):
        s = int(i * n * SR)
        if i % 2 == 0: b = pluck(bass[(i // 2) % 8] + 12); x[s:s + len(b)] += 0.5 * b
        m = top[i % 16]
        if m: b = pluck(m + 12, 0.35); x[s:s + len(b)] += 0.28 * b
    return st(x[:int(SR * sec)])

def events(n, t, end):
    """(sound, time, gain dB[, max seconds])"""
    if n == 1: return [(slap(), 0.20, -2), (f("pub/whoosh"), 0.05, -12), (f("v2/thud"), 1.05, -13), *[(f("v2/tick"), t(1, 7) + i * 0.45, -10, 0.4) for i in range(5)],
        (pop(), t(2, 4), -14), (f("v6/busengine"), t(3) - 0.2, -18, t(3, 5) - t(3)), (f("v6/busengine"), t(3, 10), -20, t(4) - t(3, 10)), (f("pub/sting_surprise"), t(4) - 0.1, -15, 1.2),
        *[(f("pub/step_snow"), t(4) + i * 0.24, -10, 0.3) for i in range(4)], (f("v2/rustle"), t(5, 5), -14, 0.6), (f("v2/shimmer"), t(5, 8), -14, 4)]
    if n == 2: return [(flutter(2.8), 0.0, -8), (pop(), t(0, 7) + 0.25, -8), (pop(), t(0, 7) + 1.15, -8), (f("pub/ding"), t(1), -12), (flutter(4), t(1), -13),
        (f("pub/riser"), t(2) - 1.2, -18, 1.2), (f("v2/thud"), t(2, 3), -8), (flutter(5), t(2), -10), (creak(), t(2, 15) - 0.1, -5), (f("v2/rumble"), t(2, 13), -16, 2),
        *[(f("v2/knock"), t(3) + x, -10, 0.7) for x in (0.3, 1.1)], (flutter(3), t(3), -11), (f("pub/whoosh"), t(4) + 0.1, -8), (f("v2/rumble"), t(4), -18, 4), (flutter(7), t(4), -6),
        (f("v3/synth_powerdown"), t(5), -14), (flutter(6), t(5), -10), (f("pub/riser"), t(5, 5), -12, end - t(5, 5))]
    if n == 3: return [(f("pub/whoosh"), 0.0, -8), (f("v2/thud"), 0.26, -6), *[(bell(x), t(1, w), -14) for x, w in ((880, 3), (990, 5), (1100, 6), (1180, 7))],
        (f("v3/synth_error"), t(2, 2), -12), (f("v3/synth_error"), t(2, 5), -14), (bell(1320), t(2, 10), -8), (f("v2/shimmer"), t(2, 10), -13, 3), (f("v2/rustle"), t(3, 1), -14, 0.6),
        (f("v2/tick"), t(4) + 0.2, -12, 0.3), (spin(t(4, 6) - t(4, 4)), t(4, 4), -14), (f("pub/ding"), t(4, 6), -12), (f("v2/shimmer"), t(4, 15), -12, 4), (f("v2/thud"), t(5) + 0.85, -14), (f("v7/ring"), t(5, 5), -20, 1.0)]
    return [(slap(), 0.18, -12), (pop(), t(1, 14), -4), (f("v2/thud"), t(1, 14) + 0.06, -10), (f("pub/whoosh"), t(2) + 0.2, -13), (f("v2/shimmer"), t(2, 7), -16, 2.5), (pop(), t(2, 8), -12), (pop(), t(2, 10), -12),
        (f("v2/thud"), t(2, 11) + 0.1, -3), (f("v2/shimmer"), t(4, 4), -15, 3.5), (pop(), t(5) - 0.55, -4), (f("pub/sting_surprise"), t(5) - 0.45, -15, 1.5)]

def music(n, t, end):
    """(bed, source start, from, to, gain dB)"""
    if n == 1: return [(f("v3/2_iceage_Standoff"), 8, 0, t(4), -15), (f("v3/6_end_A_Single_Step"), 4, t(4), end, -13)]
    if n == 2: return [(f("v3/3_camp_Scale_The_Mountain"), 12, 0, end, -15)]
    if n == 3: return [(sneaky(t(4) + 0.5), 0, 0, t(4), -13), (f("v3/6_end_A_Single_Step"), 4, t(4), end, -12)]
    return [(sneaky(end), 0, 0, t(4) - 0.1, -12), (f("v3/6_end_A_Single_Step"), 4, t(4), t(5) - 0.55, -14), (sneaky(end), 0, t(5) - 0.1, end, -11)]

def put(buf, x, at, g, dur=None, fi=0.004, fo=0.06):
    x = x[:int(SR * dur)] if dur else x; i = max(0, int(at * SR)); x = x[:max(0, len(buf) - i)].copy()
    if len(x) < 10: return
    a, b = min(len(x), int(fi * SR)), min(len(x), int(fo * SR)); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]
    buf[i:i + len(x)] += x * db(g)

for n in map(int, sys.argv[1:]):
    d = json.loads((OUT / f"s{n}.json").read_text(encoding="utf-8")); end = d["seconds"]; t = lambda l, w=0: d["lines"][l][w]["start"]
    N = int(SR * end); V, M, X = (np.zeros((N, 2)) for _ in range(3)); vo = HERE / f"vo/s{n}.mp3"
    if not d["estimated"] and vo.exists():
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(vo), "-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        v = np.frombuffer(raw, np.float32).reshape(-1, 2); V[:min(N, len(v))] = v[:N]
    for s, ss, a, b, g in music(n, t, end): put(M, s[int(ss * SR):], a, g, b - a, 0.08, 0.35)
    for e in events(n, t, end): put(X, e[0], e[1], e[2], e[3] if len(e) > 3 else None)
    # duck music 8 dB and SFX 3 dB under speech (from the word times, smoothed)
    k = np.zeros(N)
    for l in d["lines"]:
        for w in l: k[int(max(0, w["start"] - 0.08) * SR):int((w["end"] + 0.12) * SR)] = 1
    if V.any(): k = lp(k, int(0.16 * SR)); M *= db(-8 * k)[:, None]; X *= db(-3 * k)[:, None]
    y = V + M + X; pk = np.abs(y).max(); y *= min(1, 0.89 / pk)
    out = HERE / f"renders/mix_s{n}.wav"; out.parent.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", str(out)], input=y.astype(np.float32).tobytes(), check=True)
    rms = lambda z: 20 * np.log10(np.sqrt((z ** 2).mean()) + 1e-9); print(f"s{n}: {end:.1f}s voice {rms(V):.1f} music {rms(M):.1f} sfx {rms(X):.1f} dB, peak {pk:.2f}", "" if V.any() else "(guide mix, no voice yet)")
