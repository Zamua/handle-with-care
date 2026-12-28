# What the last scenes need: houses far away (dark, and with their lamps on), a workbench, the big key, cups, a tray of rolls, curtains, and what lies in the pile of found things
def far_(lit):
    WALL, ROOF, WIN, SOIL = M('plaster', '#e8dcc4', 1.6), M('tiles', '#c4623f', 1.4), M('plain', '#ffc873', 1., 2.2) if lit else M('panel', '#141d2c', 1.), M('soil', '#94704f', 1.5)
    def f(w):
        w.box((0, 0, 0), (5.2, 5, 5), WALL, bevel=0)
        for s in (-1, 1): w.quad((s * 3, 4.9, 2.8), (s * 3, 4.9, -2.8), (0, 7.3, -2.8), (0, 7.3, 2.8), ROOF) if s > 0 else w.quad((s * 3, 4.9, -2.8), (s * 3, 4.9, 2.8), (0, 7.3, 2.8), (0, 7.3, -2.8), ROOF); w.mesh([(-2.6, 5, s * 2.5), (2.6, 5, s * 2.5), (0, 7.2, s * 2.5)], [[0, 1, 2] if s > 0 else [0, 2, 1]], [(-2.6, 5), (2.6, 5), (0, 7.2)], WALL)
        for s in (-1, 1): [w.quad((x - .55 * s, y, s * 2.53), (x + .55 * s, y, s * 2.53), (x + .55 * s, y + 1.3, s * 2.53), (x - .55 * s, y + 1.3, s * 2.53), WIN) for x in (-1.4, 1.4) for y in (.9, 3.2)]; w.quad((s * 2.63, 3.2, s * .6), (s * 2.63, 3.2, s * -.6), (s * 2.63, 4.5, s * -.6), (s * 2.63, 4.5, s * .6), WIN)
        w.lathe((0, 0, 0), [(0, -2.6), (3.6, -.1), (0, 0)], SOIL, 6)
    return f
kind('farN', far_(0), 60); kind('farL', far_(1), 60)
def bench(w):
    T, D = M('planks', '#a87a4c', 1.2, wear=.3), M('planks', '#6f4d30', 1.2, wear=.3); b = 0 if w.low else .015
    w.box((0, .78, 0), (2.0, .08, .86), T, bevel=b); [w.box((x, 0, z), (.10, .78, .10), D, bevel=b) for x in (-.88, .88) for z in (-.32, .32)]; w.box((0, .22, 0), (1.76, .05, .60), T, bevel=0)
kind('bench', bench, 40)
def bigkey(w):
    B, n = M('steel', '#e0ab42', 1., wear=.2), 8 if w.low else 18; P = [(math.cos(a) * .075, .30 + math.sin(a) * .06, 0) for a in np.linspace(-pi / 2, 1.5 * pi, n + 1)]; w.pipe(P, .016, B, 6 if w.low else 10); w.pipe([(0, 0, 0), (0, .25, 0)], .017, B, 6 if w.low else 12); [w.lathe((0, y, 0), [(0, 0), (.028, .004), (.028, .016), (0, .02)], B, n) for y in (.20, .225)]; [w.box((.045, y, 0), (.07, h, .014), B, bevel=0) for y, h in ((.005, .03), (.05, .022), (.085, .03))]
kind('bigkey', bigkey, 40)
def cup(w):
    C_, n = M('plain', '#f3ead6', .6), 8 if w.low else 20; TEA = M('plain', '#7a3f16', .3); w.lathe((0, 0, 0), [(0, 0), (.028, 0), (.040, .02), (.046, .075), (.041, .075), (.036, .03), (0, .02)], C_, n); w.lathe((0, .058, 0), [(.040, 0), (0, .001)], TEA, n); w.lathe((0, -.006, 0), [(0, 0), (.055, .002), (.072, .012), (.068, .014), (0, .006)], C_, n); w.pipe([(.044, .062, 0), (.070, .055, 0), (.070, .030, 0), (.042, .022, 0)], .006, C_, 5)
kind('cup', cup, 20)
def rolls(w):
    T, R_ = M('steel', '#8d949c', 1., wear=.4), M('plain', '#c98436', .8); n = 7 if w.low else 14; w.box((0, 0, 0), (.62, .02, .40), T, bevel=0); [w.box((x, .015, z), (a, .03, b), T, bevel=0) for x, z, a, b in ((0, .195, .62, .012), (0, -.195, .62, .012), (.305, 0, .012, .40), (-.305, 0, .012, .40))]
    for i in range(12): x, z = -.225 + (i % 4) * .15, -.12 + (i // 4) * .12; w.lathe((x, .02, z), [(.058, 0), (.066, .022), (.045, .052), (0, .062)], R_, n)
kind('rolls', rolls, 20)
def drape(w):
    X = np.linspace(0, .55, 8 if w.low else 22); k = len(X); P = [(a, y, .03 * math.sin(a * 50)) for y in (0, 1.3) for a in X]; T = [t for i in range(k - 1) for t in ([i, i + 1, k + i + 1], [i, k + i + 1, k + i])]; w.mesh(P, T, [(a * 1.6, y) for y in (0, 1.3) for a in X], M('canvas', '#b8482f', .9), n=[V(-.5 * math.cos(a * 50), 0, .85) for _ in (0, 1) for a in X])
kind('drape', drape, 60)
def brolly(w):
    C, n = (M('canvas', '#c8402c', 1.), M('canvas', '#f0e2c0', 1.)), 8 if w.low else 16
    for i in range(8):
        a, b = i * pi / 4, (i + 1) * pi / 4
        for s in (1, -1):
            R0 = [(0, 1.12), (.42, 1.02), (.78, .74)]; P = [(math.cos(t) * r, y, math.sin(t) * r) for r, y in R0 for t in (a, b)]; T = [[0, 3, 2], [2, 3, 4], [3, 5, 4]]; w.mesh(P, T if s > 0 else [t[::-1] for t in T], [(0, 0), (1, 0), (0, .5), (1, .5), (0, 1), (1, 1)], C[i % 2])
    w.pipe([(0, -.05, 0), (0, 1.18, 0)], .012, M('planks', '#6f4d30', 1.), 6); w.pipe([(0, -.05, 0), (.03, -.10, 0), (.075, -.09, 0), (.085, -.04, 0)], .014, M('planks', '#6f4d30', 1.), 6)
kind('brolly', brolly, 40)
def lunch(w):
    R_, I = M('panel', '#d2683a', 1.2, wear=.5), M('steel', '#c8ced4', 1.); b = 0 if w.low else .02; w.box((0, 0, 0), (.62, .30, .42), R_, bevel=b); [w.box((x, .20, .215), (.05, .08, .02), I, bevel=0) for x in (-.18, .18)]
    w.box((0, .28, -.23), (.62, .36, .06), R_, bevel=b); w.pipe([(-.10, .16, .22), (-.10, .16, .27), (.10, .16, .27), (.10, .16, .22)], .012, I, 6)
kind('lunch', lunch, 30)
def satchel(w):
    L, D = M('canvas', '#8a5530', .8, wear=.3), M('steel', '#d8a848', .8); b = 0 if w.low else .03; w.box((0, 0, 0), (.36, .28, .12), L, bevel=b); w.box((0, .10, .062), (.37, .19, .02), L.but(tint='#7a4826'), bevel=0); [w.box((x, .06, .078), (.03, .05, .012), D, bevel=0) for x in (-.10, .10)]; w.pipe([(-.15, .27, 0), (-.10, .42, 0), (.10, .42, 0), (.15, .27, 0)], .010, L, 5)
kind('satchel', satchel, 30)
def toyboat(w):
    H, S, P_ = M('paintwood', '#2f7a94', .8, wear=.6), M('canvas', '#efe2c4', .7), M('planks', '#8a6238', .6); X = [-.20, -.10, .06, .17, .24]; HW = [.055, .075, .075, .05, .004]; V_ = [(x, y, s * h * k) for x, h in zip(X, HW) for y, k in ((.10, 1), (.02, .6)) for s in (-1, 1)]; T = []
    for i in range(4): a = i * 4; T += [[a, a + 4, a + 2], [a + 2, a + 4, a + 6], [a + 1, a + 3, a + 5], [a + 3, a + 7, a + 5], [a + 2, a + 6, a + 3], [a + 3, a + 6, a + 7]]
    T += [[0, 2, 1], [1, 2, 3]]; T += [t[::-1] for t in T]; w.mesh(V_, T, [(v[0] * 2, v[1] * 2) for v in V_], H); w.box((.0, .085, 0), (.36, .012, .09), P_, bevel=0); w.pipe([(.02, .09, 0), (.02, .42, 0)], .008, P_, 5)
    for s in (1, -1): w.mesh([(.0, .13, .002 * s), (-.17, .14, .002 * s), (.0, .39, .002 * s)], [[0, 2, 1] if s > 0 else [0, 1, 2]], [(0, 0), (1, 0), (0, 1)], S); w.mesh([(.04, .13, .002 * s), (.20, .13, .002 * s), (.04, .36, .002 * s)], [[0, 1, 2] if s > 0 else [0, 2, 1]], [(0, 0), (1, 0), (0, 1)], S)
kind('toyboat', toyboat, 30)
