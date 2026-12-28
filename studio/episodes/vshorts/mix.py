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

def crash(): # lamp: a thump and a spray of small glass rings
    x = np.zeros(int(SR * 0.9)); t = T(0.2); x[:len(t)] += 0.7 * lp(rs.randn(len(t)), 4) * np.exp(-26 * t)
    for _ in range(26): s = int(rs.uniform(0, 0.4) * SR); q = T(0.3); x[s:s + len(q)] += rs.uniform(.04, .13) * np.sin(2 * np.pi * rs.uniform(2200, 6200) * q) * np.exp(-22 * q)
    return st(x)
def vroom(d, up=True): # small car pulling away / passing
    t = T(d); fr = 62 + (70 if up else -18) * t / d; ph = 2 * np.pi * np.cumsum(fr) / SR
    return st((0.35 * np.sin(ph) + 0.22 * np.sin(2 * ph + 0.4) + 0.12 * lp(rs.randn(len(t)), 9)) * np.exp(-1.1 * t / d) * np.minimum(1, t * 12))
def printer_(d): x = np.concatenate([lp(rs.randn(int(SR * 0.09)), 6) * np.hanning(int(SR * 0.09)) * (0.5 if i % 4 else 0.9) for i in range(int(d / 0.09))]); return st(0.8 * x)
def steps(a, n, gap=0.3): return [(f("v2/thud"), a + i * gap, -21, 0.25) for i in range(n)]

def splash_(d=1.1): t = T(d); x = lp(rs.randn(len(t)), 9) * np.exp(-4.5 * t) + 0.5 * lp(rs.randn(len(t)), 40) * np.exp(-2.5 * t) + 0.35 * np.sin(2 * np.pi * (90 - 30 * t) * t) * np.exp(-9 * t); return st(0.9 * x * np.minimum(1, t / 0.012))
def sniff(d=0.22): t = T(d); return st(0.55 * (rs.randn(len(t)) - lp(rs.randn(len(t)), 5)) * np.sin(np.pi * t / d) ** 2)
def munch(): t = T(0.11); return st(0.6 * lp(rs.randn(len(t)), 4) * np.exp(-30 * t) * (1 + np.sign(np.sin(2 * np.pi * 45 * t))) / 2)
def warm(sec, bpm=84): # original slow plucked bed for the quiet middle of a Short
    x = np.zeros(int(SR * (sec + 2))); n = 60 / bpm / 2; arp = [48, 55, 60, 64, 53, 60, 65, 69, 45, 52, 57, 60, 43, 50, 55, 59]
    for i in range(int(sec / n)): b = pluck(arp[i % 16] + 12, 1.1); a = int(i * n * SR); x[a:a + len(b)] += 0.33 * b
    return st(x[:int(SR * sec)])
def events(n, t, end):
    if n == 13: return [(f("pub/whoosh"), 0.0, -12), *[(f("v2/thud"), 0.02 + i * 0.15, -17, 0.12) for i in range(7)], (f("v2/rustle"), 0.4, -12, 0.5), (f("pub/sting_surprise"), t(0, 13), -17, 1.0), (pop(), t(1, 4), -9), (f("v2/shimmer"), t(1, 11), -13, 2.2),
        (f("pub/ding"), t(2, 3), -9), (pop(), t(2, 3), -10), (f("pub/whoosh"), t(3, 1), -16), (crash(), t(3, 1) + 0.47, -4), (f("pub/ding"), t(3, 4), -12), (f("v2/rustle"), t(3, 7), -8, 0.6), (f("pub/ding"), t(3, 12), -12),
        (f("pub/whoosh"), t(4), -9), (bell(1047, 0.7), t(4, 5), -12), (bell(1319, 0.9), t(4, 5) + 0.14, -12), (f("pub/riser"), t(5, 5), -17, t(6) - t(5, 5)), (bell(659, 0.8), t(6, 1) - 0.25, -5), (bell(523, 1.3), t(6, 1) + 0.12, -5),
        (f("v2/thud"), t(7) + 0.1, -9), (f("pub/sting_surprise"), t(7) + 0.1, -14, 1.1), *[(f("v2/rustle"), t(7, 3) + i * 0.33, -8, 0.3) for i in range(8)]]
    if n == 14: return [(munch(), 0.3, -4), (pop(), t(0, 5) + 0.12, -6), (f("v2/shimmer"), t(0, 5) + 0.12, -15, 1.0), (munch(), t(0, 11), -5), (pop(), t(0, 13) + 0.2, -6), (f("pub/ding"), t(1, 2), -11), (bell(880, 0.8), t(1, 4), -11),
        (munch(), t(2) + 0.1, -6), (pop(), t(2, 1) + 0.3, -7), (munch(), t(2, 8) + 0.1, -6), (pop(), t(2, 9) + 0.3, -6), (f("v2/thud"), t(2, 9) + 0.34, -8), (munch(), t(3), -6), (f("v2/thud"), t(3) + 0.14, -3), (f("v2/rumble"), t(3) + 0.14, -13, 2.4),
        (f("pub/sting_surprise"), t(3, 6), -15, 1.0), (f("v6/heart_slow"), t(3, 2), -14, t(5, 5) - t(3, 2)), *[(f("v2/tick"), t(4) + i * 0.5, -8, 0.3) for i in range(5)], (f("v7/tagpop"), t(5, 6), -8), (f("v7/tagpop"), t(5, 8), -8),
        *steps(t(6) - 0.3, 12, 0.11), *[(munch(), t(6, 2) - 0.2 + i * 0.1, -9) for i in range(11)], (f("pub/ding"), t(6, 4), -10), (f("pub/riser"), t(7, 5), -18, t(7, 10) + 0.25 - t(7, 5)), (pop(), t(7, 10) + 0.25, -6), (munch(), end - 0.25, -5)]
    if n == 15: return [(f("pub/whoosh"), 0.16, -6), (slap(), 0.24, -9), (f("pub/whoosh"), 0.5, -14), (splash_(0.9), 1.09, -11), (f("pub/sting_surprise"), t(0, 5), -15, 1.2), (f("pub/breath_large"), t(1), -13, 1.4), (f("pub/breath_large"), t(1, 6), -15, 1.2),
        (bell(330, 0.8), t(2, 7), -10), (creak(), t(3, 2), -12), (f("pub/riser"), t(3, 3), -15, t(3, 8) - t(3, 3)), (f("v2/thud"), t(3, 9), -8), *steps(t(4), 3, 0.28), (f("pub/ding"), t(4, 5), -11), *steps(t(5, 11), 5, 0.3),
        (f("pub/whoosh"), t(6) - 0.5, -10), (splash_(1.5), t(6) - 0.12, -6), *[(pop(), t(7) + 0.1 + i * 0.21, -15) for i in range(5)], (f("v2/thud"), t(7, 4), -12)]
    if n == 16: return [(f("pub/wind_pine"), 0.0, -25, end), *[(f("pub/step_snow"), 0.02 + i * 0.19, -8, 0.17) for i in range(17)], (pop(), t(0, 11), -12), (f("pub/whoosh"), t(1, 4) + 0.1, -8), (f("pub/whoosh"), t(1, 7) + 0.25, -8),
        *[(f("pub/step_snow"), t(1, 11) + i * 0.2, -9, 0.18) for i in range(6)], (f("v2/rumble"), t(2), -17, t(3) - t(2)), (f("v6/heart_slow"), t(2), -16, t(4, 9) - t(2)), *[(f("v2/thud"), t(2) + i * 0.55, -12) for i in range(5)], (sniff(), t(2, 8), -9), (sniff(), t(2, 8) + 0.36, -9),
        *[(sniff(0.18), t(3) + 0.2 + i * 0.45, -11) for i in range(4)], *[(f("v2/thud"), t(4) + i * 0.5, -13) for i in range(3)], (sniff(0.5), t(4, 8) + 0.05, -8), (f("pub/sting_surprise"), t(4, 8) + 0.5, -10, 1.0),
        (f("pub/whoosh"), t(4, 9) - 0.1, -10), *[(f("pub/step_snow"), t(4, 9) + i * 0.09, -8, 0.09) for i in range(10)], (pop(), t(5, 1), -12), (bell(784, 0.5), t(6, 3), -12), (bell(988, 0.7), t(6, 3) + 0.15, -12), (bell(294, 0.6), t(6, 6), -9), (bell(233, 1.0), t(6, 6) + 0.3, -9)]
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
    if n == 5: return [(f("v2/rustle"), 0.05, -6, 1.1), (f("pub/whoosh"), 0.0, -15), (f("v2/rustle"), 1.3, -15, 0.5), (pop(), t(0, 8), -12), (bell(660), t(1, 7), -13), (f("v2/shimmer"), t(2, 7), -14, 2.5), (pop(), t(3, 9) - 0.2, -8), (f("pub/ding"), t(3, 9), -15),
        (f("pub/ding"), t(4, 4), -14), (f("v3/synth_error"), t(4, 13), -17), *[(pop(), t(5, 8) + i * 0.15, -7) for i in range(4)], (f("v3/crowd_cheer"), t(5, 8), -19, 1.9), (f("v3/wind_pine"), t(6), -20, t(7, 3) - t(6)), *[(f("pub/step_snow"), t(6) + i * 0.4, -11, 0.3) for i in range(3)],
        *[(f("v4/click"), t(7, 3) + i * 0.07, -8) for i in range(7)], (f("v2/thud"), t(7, 3), -8), (f("v2/shimmer"), t(7, 3) + 0.1, -9, 5), (bell(880), t(8, 6), -13), (bell(1175), t(8, 6) + 0.22, -13)]
    if n == 6: return [(f("pub/whoosh"), 0.0, -10), (f("v2/thud"), 0.28, -7), *steps(t(0, 15) + 0.35, 4, 0.22), *[(f("v2/tick"), t(1) + i * 0.16, -11, 0.15) for i in range(12)], (slap(), t(2, 3) + 0.2, -10), (crash(), t(2, 3) + 0.5, -3), (f("v3/synth_error"), t(2, 6), -17), (f("pub/ding"), t(3, 6) - 0.1, -12), (f("pub/ding"), t(3, 9), -10),
        *steps(t(4), 4, 0.24), (f("v2/thud"), t(4, 8), -13), (f("v7/ring"), t(5, 1), -17, 1.2), (printer_(1.2), t(5, 10) - 0.1, -11), (creak(), t(5, 10) + 0.2, -17), *steps(t(6), 6, 0.33), (vroom(1.3, False), t(6, 9) - 0.35, -6), (f("pub/whoosh"), t(6, 9) + 0.05, -5), (f("v2/thud"), t(6, 9), -10), (f("v2/shimmer"), t(7, 2), -13, 4), *steps(t(8), 6, 0.45)]
    if n == 7: return [(vroom(2.6), 0.0, -5), (vroom(1.4), t(1), -17), (f("pub/sting_surprise"), t(1, 11), -15, 1.2), *[(pop(), t(2, w), -9) for w in (11, 14, 17)], (bell(330, 0.6), t(2, 20), -11), (f("v2/tick"), t(3, 3), -12, 0.3), (f("pub/whoosh"), t(3, 9), -15), (f("v3/synth_error"), t(3, 14), -15), (pop(), t(4, 6), -6), (f("v2/shimmer"), t(4, 6), -17, 1),
        *[(f("v2/tick"), t(4, 7) + i * 0.62, -7, 0.3) for i in range(4)], (f("v2/thud"), t(5, 7), -14), (f("v7/ring"), t(5, 11), -18, 0.9), (f("v7/ring"), t(5, 13), -17, 1.1), (f("v3/crowd_talking"), t(6), -23, t(7) - t(6)), *[(bell(660 + 80 * i, 0.4), t(7, 5) + i * 0.38, -13) for i in range(4)], *[(bell(660 + 80 * i, 0.3), t(7, 9) + i * 0.13, -13) for i in range(4)], (f("v2/thud"), t(8) + 0.15, -5), (vroom(1.6), t(8, 1), -16), (f("v2/shimmer"), t(8, 3), -13, 4)]
    if n == 8: return [*[(f("v4/click"), i * 0.115 + (i % 3) * 0.015, -7) for i in range(20)], (f("v3/synth_powerdown"), t(0, 11), -15), (pop(), t(1, 5), -13), (f("v2/rustle"), t(2), -13, 0.6), *[(f("v4/scribble"), t(2, 7) + i * 0.25, -11, 0.2) for i in range(2)], (f("pub/ding"), t(3, 12), -12), (f("pub/sting_surprise"), t(3, 13), -14, 1.2), (f("v2/thud"), t(3, 22), -6),
        *steps(t(4), 4, 0.28), (f("v2/tick"), t(4, 16), -9, 0.3), (f("v2/rustle"), t(4, 16), -15, 0.6), (f("pub/ding"), t(5, 4), -13), *[(f("v2/tick"), t(5, 10) + i * 0.2, -10, 0.15) for i in range(6)], (bell(880), t(6, 7), -14), (f("v4/click"), t(6, 10), -7), *[(bell(520, 0.3), t(7) - 0.1 + i * 0.45, -13) for i in range(2)], (f("v3/synth_powerdown"), t(7, 4), -9), (pop(), t(8, 2) + 0.05, -4), (f("v2/shimmer"), t(8, 4), -13, 4)]
    if n == 9: return [*[(creak(), x, -13) for x in (0.1, 1.2, 2.3, 3.4)], (f("pub/ding"), t(0, 15), -13), (f("v2/thud"), t(1, 3) + 0.1, -12), (crash(), t(1, 3) + 0.44, -3), (f("pub/whoosh"), t(1, 7) - 0.15, -14), (f("v2/tick"), t(1, 14) + 0.3, -9, 0.3), *[(pop(), t(2, 9) + 0.1 + x, -7) for x in (0, 0.36, 0.72)], (f("v3/synth_powerdown"), t(2, 17), -14),
        *steps(t(3), 6, 0.32), (f("v4/click"), t(3, 8) - 0.05, -3), (f("pub/sting_surprise"), t(3, 8), -14, 1.2), *steps(t(4), 5, 0.33), (bell(520, 0.4), t(4, 10), -12), (f("pub/ding"), t(5, 8), -10), (f("v2/shimmer"), t(5, 8), -15, 1.2), (f("v2/thud"), t(6, 6), -10), (creak(), t(7, 4), -9), (creak(), t(7, 10), -14),
        *[(pop(), t(8, w), -6) for w in (1, 2, 3, 5)], (creak(), t(8, 8) - 0.2, -6), (f("pub/whoosh"), t(8, 8) - 0.15, -5), (f("v2/shimmer"), t(8, 10), -12, 3), (f("v3/crowd_cheer"), t(8, 10), -20, 1.6)]
    if n == 10: return [(f("v7/ring"), 0.0, -14, 0.7), (pop(), t(0, 8) - 0.05, -5), (f("pub/whoosh"), t(1, 1), -11), (f("pub/whoosh"), t(1, 4) - 0.15, -6), (crash(), t(1, 4), -1), (f("v2/thud"), t(1, 4) + 0.4, -8), (pop(), t(2, 0), -9), (pop(), t(2, 6) - 0.1, -7), *steps(t(2, 9), 3, 0.28), (f("pub/whoosh"), t(2, 13), -8), (f("v2/thud"), t(2, 14) - 0.1, 0), (crash(), t(2, 14) - 0.08, -10),
        (pop(), t(3), -8), (bell(700, 0.3), t(3, 8) - 0.1, -13), (pop(), t(4, 3), -7), *[(f("v4/click"), t(4, 5) + i * 0.12, -13) for i in range(13)], (pop(), t(4, 7), -11), *[(f("v2/tick"), t(5) + 0.1 + i * 0.52, -13, 0.3) for i in range(4)], (pop(), t(6) - 0.05, -8), (pop(), t(6, 2) - 0.05, -9), (pop(), t(6, 7) - 0.05, -8), (f("v7/ring"), t(7, 3) - 0.1, -13, 0.7), (f("v2/shimmer"), t(7, 5), -14, 1.6),
        (f("v7/ring"), t(8, 3), -14, 0.6), (pop(), t(8, 7), -8), (pop(), t(8, 8), -6), (f("pub/whoosh"), t(8, 9) + 0.35, -4)]
    if n == 11: return [(f("pub/whoosh"), 0.0, -10), *[(f("pub/step_snow"), 0.05 + i * 0.2, -9, 0.18) for i in range(int(t(1) / 0.2))], (f("v3/crowd_cheer"), t(1), -21, 2.2), (bell(660, 1.2), t(1, 5), -13), (f("v2/shimmer"), t(1, 7), -10, 2.2), (f("pub/whoosh"), t(2, 7), -9), *[(f("v2/thud"), t(2, 7) + i * 0.09, -20, 0.12) for i in range(20)], (f("pub/sting_surprise"), t(2, 14), -13, 1.0),
        (f("pub/ding"), t(3, 7), -14), (pop(), t(3, 11) - 0.05, -3), (f("v2/shimmer"), t(3, 11), -14, 0.9), *[(f("v2/thud"), t(4) + i * 0.2, -19, 0.12) for i in range(int((t(6) - t(4)) / 0.2))], (f("pub/ding"), t(4, 8), -12), (f("v7/ring"), t(5) + 0.1, -18, 0.7), (bell(440, 0.5), t(6, 6), -13), (f("v2/thud"), t(7), -4), (bell(2600, 0.12), t(7, 5) + 0.35, -17), (bell(2900, 0.12), t(7, 5) + 0.5, -17), (f("pub/ding"), t(7, 10), -11),
        *steps(t(8, 4), 4, 0.22), (f("v2/thud"), t(8, 9) - 0.05, -7), (f("v3/synth_error"), t(8, 10) + 0.2, -16), (f("v4/click"), t(8, 13) + 0.25, -8)]
    if n == 12: return [*[(f("v2/thud"), t(0, i), -8) for i in range(3)], *[(bell(520 + 90 * i, 0.5), t(0, i), -12) for i in range(3)], (f("v3/crowd_talking"), 0, -23, 2.2), (f("v4/click"), t(0, 2) + 0.6, -2), (f("v3/synth_powerdown"), t(0, 2) + 0.7, -13), *[(f("v2/tick"), t(1) + i * 0.6, -9, 0.3) for i in range(8)], (f("v2/rustle"), t(2, 7) + 0.05, -5, 0.9), (f("pub/whoosh"), t(2, 7) - 0.05, -9), (f("v3/crowd_cheer"), t(2, 11), -24, 0.9),
        (f("v3/wind_pine"), t(3), -22, t(4) - t(3)), (bell(300, 0.4), t(3, 9), -14), *steps(t(4), 4, 0.42), *[(f("v2/tick"), t(4) + i * 1.0, -12, 0.3) for i in range(2)], (creak(), t(5, 5), -16), (f("v3/crowd_talking"), t(6), -20, t(6, 6) - t(6) - 0.1), (creak(), t(7, 2), -13), (f("v4/click"), t(8, 2) + 0.2, -4), (bell(262, 2.5), t(8, 4), -7), (bell(392, 2.5), t(8, 4) + 0.02, -11), (pop(), t(8, 4) - 0.05, -4), (f("v3/crowd_cheer"), t(8, 4), -12, 2.5), (f("v2/shimmer"), t(8, 4), -13, 3)]
    return [(slap(), 0.18, -12), (pop(), t(1, 14), -4), (f("v2/thud"), t(1, 14) + 0.06, -10), (f("pub/whoosh"), t(2) + 0.2, -13), (f("v2/shimmer"), t(2, 7), -16, 2.5), (pop(), t(2, 8), -12), (pop(), t(2, 10), -12),
        (f("v2/thud"), t(2, 11) + 0.1, -3), (f("v2/shimmer"), t(4, 4), -15, 3.5), (pop(), t(5) - 0.55, -4), (f("pub/sting_surprise"), t(5) - 0.45, -15, 1.5)]

def music(n, t, end):
    """(bed, source start, from, to, gain dB)"""
    if n == 13: return [(sneaky(end), 0, 0, t(5, 5), -13), (sneaky(end, 138), 0, t(7, 3) - 0.1, end, -11)]
    if n == 14: return [(sneaky(end), 0, 0, t(3) - 0.05, -13), (sneaky(end, 138), 0, t(5, 5), t(6, 4), -12), (sneaky(end), 0, t(7, 5), end, -12)]
    if n == 15: return [(sneaky(end), 0, 0, t(1) - 0.1, -13), (warm(end), 0, t(1), t(5, 5), -13), (sneaky(end), 0, t(5, 5), t(6) - 0.45, -12), (sneaky(end), 0, t(7, 2), end, -12)]
    if n == 16: return [(sneaky(end, 138), 0, 0, t(2) - 0.1, -13), (sneaky(end, 138), 0, t(4, 9), t(5), -12), (sneaky(end), 0, t(5), end, -12)]
    if n == 1: return [(f("v3/2_iceage_Standoff"), 8, 0, t(4), -15), (f("v3/6_end_A_Single_Step"), 4, t(4), end, -13)]
    if n == 2: return [(f("v3/3_camp_Scale_The_Mountain"), 12, 0, end, -15)]
    if n == 3: return [(sneaky(t(4) + 0.5), 0, 0, t(4), -13), (f("v3/6_end_A_Single_Step"), 4, t(4), end, -12)]
    if n == 5: return [(sneaky(t(6)), 0, 0, t(6) - 0.1, -13), (f("v3/6_end_A_Single_Step"), 4, t(6), end, -12)]
    if n == 6: return [(sneaky(t(7)), 0, 0, t(6, 9) - 0.1, -13), (f("v3/6_end_A_Single_Step"), 4, t(7) - 0.1, end, -11)]
    if n == 7: return [(sneaky(t(6)), 0, 0, t(6) - 0.1, -13), (f("v3/6_end_A_Single_Step"), 4, t(6), end, -12)]
    if n == 8: return [(sneaky(end), 0, 0, t(6) - 0.1, -13), (f("v3/6_end_A_Single_Step"), 4, t(6), t(7), -13), (sneaky(end), 0, t(8) - 0.1, end, -11)]
    if n == 9: return [(sneaky(end), 0, 0, t(7) - 0.1, -13), (f("v3/6_end_A_Single_Step"), 4, t(7), end, -12)]
    if n == 10: return [(sneaky(end), 0, 0, t(4, 5) - 0.1, -13), (f("v3/6_end_A_Single_Step"), 4, t(5), t(8, 7) - 0.1, -12), (sneaky(end), 0, t(8, 7), end, -11)]
    if n == 11: return [(sneaky(end, 138), 0, 0, t(7) - 0.05, -13), (sneaky(end), 0, t(7, 6), end, -12)]
    if n == 12: return [(sneaky(end), 0, t(0, 3), t(3) - 0.1, -13), (f("v3/6_end_A_Single_Step"), 4, t(4), end, -11)]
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
