p = 'index.html'
s = open(p, encoding='utf-8').read()

def rep(a, b, cnt=1):
    global s
    n = s.count(a)
    assert n == cnt, (n, a[:80])
    s = s.replace(a, b)

rep('c: CL(-2.4, 1.5, -3.0).concat(CL(4.6, 1.2, 3.8)), c2: CL(-2.0, 1.45, -2.6).concat(CL(4.6, 1.2, 3.8)),',
    'c: CL(-3.8, 2.6, -4.6).concat(CL(4.6, 1.2, 3.8)), c2: CL(-3.4, 2.5, -4.2).concat(CL(4.6, 1.2, 3.8)),')
rep('c: CL(4.3, 1.5, 3.4).concat(CL(0.6, 1.1, 0.2)), c2: CL(4.0, 1.45, 3.1).concat(CL(0.6, 1.1, 0.2)),',
    'c: CL(4.7, 2.4, 3.9).concat(CL(0.6, 1.0, 0.2)), c2: CL(4.4, 2.3, 3.6).concat(CL(0.6, 1.0, 0.2)),')
rep('c: CL(5.6, 1.5, 1.4).concat(CL(3.4, 1.2, 2.4)), c2: CL(5.4, 1.45, 1.6).concat(CL(3.4, 1.2, 2.4)),',
    'c: CL(2.3, 1.55, 4.6).concat(CL(3.9, 1.25, 3.0)), c2: CL(2.5, 1.5, 4.4).concat(CL(3.9, 1.25, 3.0)),')
rep('c: CL(1.6, 0.9, 1.6).concat(CL(0, 0.3, 0)), c2: CL(1.3, 0.8, 1.3).concat(CL(0, 0.3, 0)),',
    'c: CL(-1.0, 0.95, -0.8).concat(CL(0.5, 0.35, 0.4)), c2: CL(-0.8, 0.85, -0.6).concat(CL(0.5, 0.35, 0.4)),')
rep('c: CL(8.2, 1.8, 6.4).concat(CL(4.6, 1.1, 3.2)), c2: CL(7.6, 1.7, 5.8).concat(CL(4.6, 1.1, 3.2)),',
    'c: CL(1.6, 1.8, 0.8).concat(CL(4.8, 1.2, 3.2)), c2: CL(2.0, 1.7, 1.2).concat(CL(4.8, 1.2, 3.2)),')
open(p, 'w', encoding='utf-8').write(s)
print('ok')
