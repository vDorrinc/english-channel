p = 'index.html'
s = open(p, encoding='utf-8').read()
add = open('_shots2.js', encoding='utf-8').read()

def rep(a, b, cnt=1):
    global s
    n = s.count(a)
    assert n == cnt, (n, a[:70])
    s = s.replace(a, b)

rep('<script src="assets/world.js"></script>', '<script src="assets/world.js"></script>\n    <script src="assets/world2.js"></script>')
rep('data-start="0" data-duration="225.6" data-width="1920"', 'data-start="0" data-duration="501.3" data-width="1920"')
rep('src="assets/vo_part1-4.wav" data-start="0" data-duration="225.57"', 'src="assets/vo_full.wav" data-start="0" data-duration="501.22"')
rep('id="o-batt38" class="clip" data-start="138.03" data-duration="87.5"', 'id="o-batt38" class="clip" data-start="138.03" data-duration="218.53"')
rep('      // ================= RENDER =================', add + '\n      // ================= RENDER =================')
rep('        resetMax(); resetCreatures();', '        resetMax(); resetCreatures(); resetPeople(); W.necklaceBig.position.set(S, 1.2, 0); W2.stoneCarved.scale.setScalar(1);')
rep('          pose(mx.pose || "stand", lt); expr(mx.expr || "default", lt);', '          if (!maxPose2(mx.pose, lt)) pose(mx.pose || "stand", lt); expr(mx.expr || "default", lt);')
open(p, 'w', encoding='utf-8').write(s)
print('ok')
