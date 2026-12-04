p = 'index.html'
s = open(p, encoding='utf-8').read()

def rep(a, b, cnt=1):
    global s
    n = s.count(a)
    assert n == cnt, (n, a[:80])
    s = s.replace(a, b)

# new camera type: follow an object (world offsets)
rep('        let pos, look;\n        if (s.cam === "head"',
    '        let pos, look;\n        if (s.camObj) {\n          const base = wp(s.camObj()); const o1 = V(...s.co), o2 = s.co2 ? V(...s.co2) : o1;\n          pos = base.clone().add(o1.clone().lerp(o2, k)); look = base;\n        } else if (s.cam === "head"')
# cave point shot: camera to the side
rep('c: [CAVE + 0.2, 1.6, -1.4, CAVE + 2.6, 1.4, -4.6],', 'c: [CAVE - 0.8, 1.8, -3.8, CAVE + 2.2, 1.3, -4.0],')
# cat stalking path + camera
rep('c: CL(6.6, 0.6, -0.2).concat(CL(4.6, 0.7, -4.0)), c2: CL(6.2, 0.6, -0.6).concat(CL(4.0, 0.7, -3.4)),',
    'c: CL(7.0, 0.7, 0.8).concat(CL(5.6, 0.7, -3.6)), c2: CL(6.6, 0.7, 0.4).concat(CL(4.4, 0.7, -3.2)),')
rep('catAt(lerp(6.5, 4.2, t / 3.6), lerp(-6.5, -3.6, t / 3.6), faceYaw(6.5, -6.5, 0, 0));', 'catAt(lerp(8.2, 4.0, t / 3.6), lerp(-4.2, -3.2, t / 3.6), faceYaw(8.2, -4.2, 1.4, -0.8));')
rep('c: CL(-3.2, 2.2, 4.4).concat(CL(2.0, 0.6, -1.6)), c2: CL(-2.8, 2.0, 3.9).concat(CL(2.0, 0.6, -1.6)),',
    'c: CL(-4.2, 3.4, 3.2).concat(CL(2.0, 0.6, -1.6)), c2: CL(-3.8, 3.2, 2.8).concat(CL(2.0, 0.6, -1.6)),')
rep('c: CL(-1.0, 1.4, 1.5).concat(CL(-6, 1.0, -7)),', 'c: CL(-7.5, 1.6, 1.5).concat(CL(-6.6, 0.8, -8.0)),')
rep('c: CL(1.6, 1.1, -0.9).concat(CL(3.6, 0.9, -3.0)), shake: 0.04,', 'c: CL(1.0, 1.5, 0.7).concat(CL(3.8, 0.8, -3.2)), shake: 0.04,')
# carving close-ups: follow the stone
rep('shot(394.9, 399.8, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(1.25, 0.75, 1.75).concat(CL(0.8, 0.45, 0.85)), c2: CL(1.15, 0.7, 1.6).concat(CL(0.8, 0.45, 0.85)),',
    'shot(394.9, 399.8, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(0.1, 0.85, 1.4).concat(CL(0.85, 0.45, 0.95)), c2: CL(0.2, 0.8, 1.35).concat(CL(0.85, 0.45, 0.95)),')
rep('shot(399.8, 401.04, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(1.02, 0.55, 1.3).concat(CL(0.83, 0.45, 0.9)),',
    'shot(399.8, 401.04, { light: "evening", f: V(CW.x, 0, CW.z), camObj: () => W2.stoneBlank, co: [-0.32, 0.12, 0.12], co2: [-0.26, 0.1, 0.1],')
rep('shot(401.04, 403.32, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(0.95, 0.6, 1.25).concat(CL(0.83, 0.47, 0.88)), c2: CL(0.92, 0.55, 1.12).concat(CL(0.83, 0.47, 0.88)),',
    'shot(401.04, 403.32, { light: "evening", f: V(CW.x, 0, CW.z), camObj: () => W2.stoneCarved, co: [-0.34, 0.1, 0.1], co2: [-0.24, 0.08, 0.07],')
rep('shot(436.44, 440.15, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(1.0, 0.6, 1.3).concat(CL(0.83, 0.45, 0.88)),',
    'shot(436.44, 440.15, { light: "evening", f: V(CW.x, 0, CW.z), camObj: () => W2.stoneBlank, co: [-0.4, 0.16, 0.15], co2: [-0.3, 0.12, 0.12],')
# tent wake + open hand
rep('shot(413.5, 417.66, { light: "day_desert", f: V(D, 0, 0), c: [D + 0.05, 1.9, 0.6, D, 0.3, 0.12], c2: [D + 0.03, 1.4, 0.45, D, 0.3, 0.12],',
    'shot(413.5, 417.66, { light: "day_desert", f: V(D, 0, 0), c: [D + 0.8, 0.95, 0.75, D, 0.33, 0.1], c2: [D + 0.6, 0.8, 0.6, D, 0.33, 0.1],')
rep('shot(420.61, 423.34, { light: "day_desert", f: V(D, 0, 0), cam: "max", co: [0.55, 1.0, 1.1], lo: [0.1, 0.75, 0.35],',
    'shot(420.61, 423.34, { light: "day_desert", f: V(D, 0, 0), camObj: () => M.armR.wr, co: [0.28, 0.22, 0.38], co2: [0.2, 0.16, 0.28],')
open(p, 'w', encoding='utf-8').write(s)

w = 'assets/world2.js'
t = open(w, encoding='utf-8').read()
a = 'hut(3.8, -3.2, -0.5, 1.0);'
assert t.count(a) == 1
t = t.replace(a, 'hut(6.4, -5.2, -0.5, 1.0);')
open(w, 'w', encoding='utf-8').write(t)
print('ok')
