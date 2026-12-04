p = 'index.html'
s = open(p, encoding='utf-8').read()
ov = open('_overlays2.html', encoding='utf-8').read()
gs = open('_gsap2.js', encoding='utf-8').read()

def rep(a, b, cnt=1):
    global s
    n = s.count(a)
    assert n == cnt, (n, a[:70])
    s = s.replace(a, b)

rep('    </div>\n\n    <script>\n      // ================= RENDERER / SCENE', ov + '    </div>\n\n    <script>\n      // ================= RENDERER / SCENE')
rep('      window.__timelines["main"] = tl;\n    </script>', gs + '      window.__timelines["main"] = tl;\n    </script>')
open(p, 'w', encoding='utf-8').write(s)
print('ok')
