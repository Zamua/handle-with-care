# The way through the works, read into works.py. Heights: lift 60, village 61, belts 94, pots 94, big wheel 112 to 168, plates 118, round window 157
def goto(x, y, z): return dict(p=[x, y, z])
shell(); [grating(x, z) for x, z in ((-36, 30), (30, 96), (-50, 168), (6, 240), (-40, 300), (44, 372), (22, 440), (-30, 500), (40, 560), (-20, 640), (10, 700))]
def drop(x, y, z, L=14, k=2.2): lamp_(x, y + L, z, L - 6 if L > 7 else 1, k, reach=20.)
# ================ 1 the lift: a wide landing. A clock case as big as a house stands across the only way on; copper goes up its face and down its back
deck(-46, 14, -16, 14, 60); rail3([(-46, 14), (-43, 14)], 60); rail3([(-37.4, 14), (-27.6, 14)], 60); rail3([(-20.4, 14), (-14.6, 14)], 60); rail3([(-46, -16), (-46, 14)], 60); rail3([(14, -16), (14, 14)], 60)
E_('start', -30, 60, -8, 60); E_('check', -30, 60, -8, 60, id='lift', r=5); E_('things', -30, 60, -14.6, 0, lift=1)
box((-30, 60, -17.4), (9, 11, 2.4), IRONG, bevel=.1); clockface((-30, 68.6, -16.1), 1.5); W.quad((-32.6, 60, -16.15), (-27.4, 60, -16.15), (-27.4, 66.4, -16.15), (-32.6, 66.4, -16.15), INKM, solid=False); [box((-30 + s * 2.75, 60, -16.05), (.4, 6.7, .3), BRA_, bevel=.04) for s in (-1, 1)]; box((-30, 66.4, -16.05), (5.9, .5, .3), BRA_, bevel=.04)
# below it, with a gap in the rail right above: the yard with her boots, under a magnet as big as a house. The only way back up is the first copper of all, short and safe
BY_ = 53.; MX, MZ = -40.2, 29.; deck(-46, -17, 15.2, 37, BY_); rail3([(-46, 15.4), (-46, 37), (-17, 37), (-17, 15.4)], BY_); box((-31.5, BY_ - .6, 14.6), (29.4, 6.95, .5), IRONG, bevel=.05); [box((x, BY_, 14.95), (.5, 6.3, .3), BRA_, bevel=.05) for x in (-45.6, -36.6, -29., -19., -17.4)]
strip([(-24, BY_ + .03, 24), (-24, BY_ + .03, 15.3), (-24, 60.56, 15.3), (-24, 60.56, 11.2), (-24, 60.03, 8.8)], (0, 1, 0), 5.6, r=[2.8, 1.7, 2.4])
for x in (-43, -37.4, -27.6, -20.4): W.lathe((x, 60, 14), [(.24, 0), (.24, .1), (.13, .2), (.13, 1.5), (.2, 1.6), (0, 1.8)], SYL if x < -30 else RIMC, 14)
[box((-40.2 + dx, 60.01, 12.6), (.9, .02, .3), SYL, bevel=0, solid=False, a=a) for dx, a in ((-.32, 40), (.32, -40))]
# the stand, three flat round steps (the camera of the reveal looks over them) with a ring of light, and the red magnet over it on its chain
for r_, h_, m_ in ((2.3, .12, IRONG), (1.7, .12, RIMC), (.62, .10, IRONG)): W.lathe((MX, BY_ + (0 if r_ > 2 else .12 if r_ > 1.5 else .24), MZ), [(r_, 0), (r_, h_ - .05), (r_ - .05, h_), (0, h_)], m_, 28)
with W.set(solid=False): W.lathe((MX, BY_ + .24, MZ), [(1.5, .0), (1.5, .03), (1.3, .03), (1.3, 0)], LINE, 28)
MRED = M('plain', '#c8321f', 2.2, .1); k_ = 16; ring_ = [(-1, -1.25)] + [(cos(t), sin(t)) for t in np.linspace(pi, 0, k_ + 1)] + [(1, -1.25)]; MY_, MS = 61.6, 3.6
with W.at(MX, MY_, MZ):
    for (c0, s0), (c1, s1) in zip(ring_, ring_[1:]):
        o_ = lambda c, s, k: (c * MS * k, s * MS * (k if s > 0 else 1)); A, B, C, D = o_(c0, s0, 1), o_(c1, s1, 1), o_(c1, s1, .56), o_(c0, s0, .56)
        for z_, f_ in ((.8, 1), (-.8, 0)): q_ = [(*p, z_) for p in ((D, C, B, A) if f_ else (A, B, C, D))]; W.quad(*q_, MRED)
        W.quad((*A, .8), (*B, .8), (*B, -.8), (*A, -.8), MRED); W.quad((*D, -.8), (*C, -.8), (*C, .8), (*D, .8), MRED)
    for s in (-1, 1): box((s * MS * .78, -MS * 1.25 - 1.1, 0), (MS * .44, 1.1, 1.6), M('plain', '#e8ecee', 1.6), bevel=.05); box((s * MS * .78, -MS * 1.25 - 1.16, 0), (MS * .40, .06, 1.5), LINE, bevel=0, solid=False)
W.pipe([(MX, MY_ + MS, MZ), (MX, MY_ + 60, MZ)], .16, IRONG, 8, solid=False); W.lathe((MX, MY_ + MS - .1, MZ), [(.7, 0), (.7, .5), (.3, .8), (0, .8)], BRA_, 16)
E_('boots', MX, BY_ + .74, MZ, 0); W.light(MX, BY_ + 5.5, MZ + 1.5, '#d8f6ff', 2.6, 13.); drop(-24, BY_, 22, 13, 2.4); crates(-32, BY_, 33, 10, (3, 2), 'wwwwa'); crates(-21, BY_, 33, -14, (2, 1), 'wwm')
CX = 0.
box((CX, 59.4, 26), (30, 9.8, 23.6), IRONG, bevel=.2, top=PLK); [box((CX + s * 15.2, 56, z), (1.2, 14.4, 1.2), BRA_, bevel=.1) for s in (-1, 1) for z in (14.8, 37.2)]
with W.set(solid=False): [box((CX, 68.75, z), (30.4, .45, .5), BRA_, bevel=.05) for z in (14.1, 37.9)]
strip([(CX + 6, 60.03, 7.6), (CX + 6, 60.03, 13.6), (CX + 6, 69.76, 13.6), (CX + 6, 69.76, 18.6), (CX + 6, 69.2, 21.4)], (0, 1, 0), 7, r=[2.8, 1.8, 3.]); clockface((CX - 7, 64.4, 14.1), 3.6, 180); strip([(CX, 69.2, 30.4), (CX, 69.76, 33.2), (CX, 69.76, 38.4), (CX, 60.03, 38.4), (CX, 60.03, 44.4)], (0, 1, 0), 8, r=[3., 1.8, 2.8])
crates(CX - 9, 69.2, 20, 0, (3, 2), 'wwwwm'); crates(CX + 10, 69.2, 31, 90, (2, 1), 'wws'); drop(CX, 69.2, 20, 16); drop(CX - 8, 69.2, 32, 16); drop(-30, 60, 2, 20, 2.6); drop(0, 60, 6, 20); drop(-20, 60, -8, 20); horn(-22, 63.4, 11, 200); [crates(x, 60, z, a, r_, k) for x, z, a, r_, k in ((8, -10, 20, (3, 2, 1), 'wwwwwm'), (-41, 8, 0, (2, 1), 'wwa'), (-8, -12, 0, (3,), 'wmw'))]
cog('cog48', -58, 58, 4, 4.4, (0, 1, 0), .07); cog('cog24', -63.5, 58, -7.2, 4.4, (0, 1, 0), -.14)
# ================ 2 a landing with the first of her people, and the old weight shaft: a round tube of copper, whole at both ends, with pieces missing in between
deck(-10, 14, 38.2, 54, 60); rail3([(-10, 40), (-10, 54)], 60); rail3([(14, 40), (14, 54)], 60); crates(-6, 60, 42, 0, (2, 1), 'www'); crates(11, 60, 50, 90, (2, 2), 'wwwm'); drop(2, 60, 47, 18)
TR, TY, TX, TN = 5.6, 65.3, 2., 12
def tubes(z0, z1, on):
    for i in range(TN):
        a, b = [(TX + TR * sin(q), TY - TR * cos(q)) for q in ((i - .5) / TN * 2 * pi, (i + .5) / TN * 2 * pi)]; mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; w = math.hypot(b[0] - a[0], b[1] - a[1])
        if i in on:
            R3 = sheet((mx, my, (z0 + z1) / 2), (TX - mx, TY - my, 0), (0, 0, 1), w + .01, z1 - z0, line=False, back=0, seams=False)
            with W.set(solid=False): arrows_(on_(R3, (mx, my, z0)), z1 - z0, w, LINE, .05, True, lane=2.9)
    e = {i for i in on if (i + 1) % TN not in on or (i - 1) % TN not in on}
    with W.set(solid=False):
        for i in range(TN):
            for i2 in (i - .5,):
                L, R_ = (i - 1) % TN in on, i in on; q = i2 / TN * 2 * pi; x, y = TX + (TR - .02) * sin(q), TY - (TR - .02) * cos(q)
                if L != R_: box((x, y - .03, (z0 + z1) / 2), (.08, .06, z1 - z0), LINE, bevel=0)
ALL = set(range(12)); tubes(54, 62, ALL); tubes(62, 73, ALL - {11, 0, 1, 2}); tubes(73, 84, ALL - {2, 3, 4, 5, 6}); tubes(84, 94, ALL - {8, 9, 10, 11, 0}); tubes(94, 100, ALL)
with W.set(solid=False): [W.lathe((TX, TY, z), [(TR + .55, -.25), (TR + .02, -.25), (TR + .02, .25), (TR + .55, .25), (TR + .55, -.25)], IRONG if 0 < k < 5 else BRA_, 36, R=rot(x=90)) for k, z in enumerate((54.2, 62, 73, 84, 94, 99.8))]; [W.pipe([(TX + s * 6.1, TY + h, 54), (TX + s * 6.1, TY + h, 100)], .14, BRA_, 8) for s in (-1, 1) for h in (-1.6, 1.6)]
[W.light(TX, TY, z, '#ffd09a', 2.1, 14.) for z in (58, 67, 78, 89, 97)]; [E_('crate', TX + dx, y, z, 0, t='w') for dx, y, z in ((-.6, 59.72, 57), (.6, 59.72, 57))]
# a ring of light round both mouths
with W.set(solid=False):
    for z, s in ((53.88, -1), (100.1, 1)):
        for i in range(36): p_ = [(TX + r * sin(q), TY - r * cos(q), z) for q, r in ((i * pi / 18, TR + .16), ((i + 1) * pi / 18, TR + .16), ((i + 1) * pi / 18, TR + .40), (i * pi / 18, TR + .40))]; W.quad(*(p_ if s > 0 else p_[::-1]), LINE)
# ================ 3 over the gap along a ceiling, down on to a wheel that turns, and off it into the village
deck(-10, 16, 100, 113, 60); E_('check', 4, 60, 105, 0, id='hall', r=5); rail3([(-10, 100), (-10, 113)], 60); crates(-6, 60, 104, 0, (3, 1), 'wwaw'); drop(-2, 60, 106, 18); horn(-9, 63.2, 111, 150)
strip([(7.4, 60.03, 107), (14.6, 60.03, 107), (14.6, 70, 107), (5.5, 70, 107)], (0, 1, 0), 9, r=[2.8, 2.8], rims=([], [])); sheet((10, 70, 125.2), (0, -1, 0), (0, 0, 1), 9, 27.4); [W.beam((10 + s * 3.4, 70.5, z), (10 + s * 3.4, 98, z), .3, .3, IRONG, solid=False) for s in (-1, 1) for z in (104, 120, 137)]
wheel('w1', (10, 54.4, 148.4), 9, 7, .36); train(10, 41, 148.4, 5., ['cog24g', 'cog36', 'cog24'], [180, 200], v=-.3); [W.light(10 + dx, 66, z, '#ffd09a', 1.8) for dx, z in ((-5, 118), (-5, 134), (5, 126))]
# the village: her people live between the wheels
deck(-30, 34, 155.6, 196, 60); rail3([(-30, 158), (-30, 170)], 60); rail3([(-30, 180), (-30, 196), (12, 196)], 60); rail3([(34, 158), (34, 186)], 60)
E_('check', 6, 60, 161, 0, id='village', r=5)
def hut(x, y, z, a, w=7., d=5.5, h=4.2, c='#b9764a', seed=0):
    """a small house from the halves of a clock: wooden case, round window, a cog for a chimney pot"""
    with W.at(x, y, z, a):
        box((0, 0, 0), (w, h, d), M('planks', c, 1.6, wear=.2), bevel=.08); box((0, 0, 0), (w + .3, .5, d + .3), BRA_, bevel=.05); n = 14; q = np.linspace(0, pi, n + 1); P = [(w / 2 * 1.06 * cos(t), h + w * .34 * sin(t)) for t in q]
        for (x0, y0), (x1, y1) in zip(P, P[1:]): W.quad((x0, y0, d / 2 + .3), (x0, y0, -d / 2 - .3), (x1, y1, -d / 2 - .3), (x1, y1, d / 2 + .3), M('panel', '#33524a', 1.6, wear=.4))
        for s in (1, -1): v = [(0, h, s * (d / 2))] + [(px, py, s * (d / 2)) for px, py in P]; W.mesh(v, [[0, i, i + 1] if s > 0 else [0, i + 1, i] for i in range(1, n + 1)], [p[:2] for p in v], M('planks', c, 1.6), solid=False)
        clockface((0, h + .55, d / 2 + .02), .85, 0, hands=(seed * 57 % 360, seed * 131 % 360)); W.quad((-.7, 0, d / 2 + .03), (.7, 0, d / 2 + .03), (.7, 2.1, d / 2 + .03), (-.7, 2.1, d / 2 + .03), PLKD, solid=False); [W.quad((s * w * .32 - .55, 1.1, d / 2 + .03), (s * w * .32 + .55, 1.1, d / 2 + .03), (s * w * .32 + .55, 2.3, d / 2 + .03), (s * w * .32 - .55, 2.3, d / 2 + .03), LITW, solid=False) for s in (-1, 1)]
        with W.set(solid=False): W.pipe([(w * .3, h + 1., -d * .2), (w * .3, h + 3.2, -d * .2)], .16, BRA_, 8); W.light(0, 2.2, d / 2 + 1.6, '#ffc98a', 1.2)
hut(-24, 60, 188, 160, 8, 6, 4.4, '#b9764a', 1); hut(-24.6, 60, 163, 80, 7, 5.5, 4., '#8f6a48', 2); hut(0, 60, 191.6, 180, 9, 6, 5., '#c08a55', 3); hut(29.6, 60, 168, -90, 7.5, 5.5, 4.3, '#a4684a', 4); hut(-24, 65.8, 189, 160, 5.4, 4.6, 3.4, '#8f6a48', 5)
def table(x, y, z, n=2):
    W.lathe((x, y, z), [(.5, 0), (.12, .1), (.10, .7), (.95, .76), (.95, .84), (0, .84)], PLK, 18)
    with W.set(solid=False): [W.lathe((x + cos(a) * 1.35, y, z + sin(a) * 1.35), [(.28, 0), (.10, .1), (.10, .4), (.32, .46), (0, .5)], PLKD, 12) for a in np.arange(3) * 2.1 + x]; [W.lathe((x + cos(a) * .5, y + .84, z + sin(a) * .5), [(.05, 0), (.085, .09), (.07, .1), (0, .02)], WHTM, 9) for a in np.arange(n) * 2.4 + z]
[table(x, 60, z) for x, z in ((-8, 176), (-13, 181), (-6, 183), (-15, 173.6))]; pts_ = ((-20, 68, 182, -4, 67.4, 188), (-20, 67, 170, -20, 67, 184), (6, 68.4, 189, 28, 66, 172))
def washing(a, b, seed=0):
    q = np.random.RandomState(seed); a, b = V(*a), V(*b); L = np.linalg.norm(b - a); at_ = lambda t: a + (b - a) * t - V(0, .16 * t * (1 - t) * L, 0)
    with W.set(solid=False):
        W.pipe([at_(t) for t in np.linspace(0, 1, 9)], .014, INKM, 4); x = .8
        with W.set(flex=.2):
            while x < L - 1.2:
                w, h = q.uniform(.35, .9), q.uniform(.5, .95); p, r2 = at_(x / L), at_((x + w) / L); c = CLOTH(q.choice(['#e8e2d2', '#d9644a', '#6fa7a0', '#e5b94f', '#6d82b8', '#f0ece2'])); [W.quad(*(P if s > 0 else [P[1], P[0], P[3], P[2]]), c) for s, P in ((s, [p - V(0, h, 0), r2 - V(0, h, 0), r2, p]) for s in (1, -1))]; x += w + q.uniform(.15, .7)
[washing(p[:3], p[3:], i) for i, p in enumerate(pts_)]; [drop(x, 60, z, 16) for x, z in ((-12, 178), (10, 168), (24, 182), (-24, 172), (4, 186))]; horn(16, 63.2, 194.6, 180)
crates(-27, 60, 176, 90, (2, 1), 'wwm'); crates(20, 60, 160, 0, (3, 2), 'wwwwa'); crates(31, 60, 178, 90, (2,), 'ws'); E_('vendor', 11, 60, 192.4, 180, id='village')
# off the way: a small wheel lying flat takes one over to the big slow one where they play football
W.group = 'main'; E_('spin', -39.5, 60, 175, id='step', r=6.4, h=.7, v=.22, look='cog24', scale=6.9); E_('spin', -72, 60, 175, id='pitch', r=24, h=.8, v=-.055, look='cog72', scale=8.4); way(-39.5, 60, 175); way(-60, 60, 175); way(-80, 60, 180); E_('lost', -88, 60.4, 186, id='w7_ball'); W.light(-60, 68, 175, '#ffd09a', 4.); W.light(-82, 68, 170, '#ffd09a', 4.)
# ================ 4 the first bolt wakes a wheel as high as a house: up to it over two copper steps, and over its top
box((23, 60, 193), (16, 8.4, 6), IRONG, bevel=.1, top=PLK); strip([(26.6, 60.03, 183.6), (26.6, 60.03, 189.4), (26.6, 68.95, 189.4), (26.6, 68.95, 193.2), (26.6, 68.42, 195.4)], (0, 1, 0), 6, r=[2.8, 1.8, 2.4]); deck(15, 31, 196, 201.4, 68.4, feet=False); box((23, 68.4, 200.2), (16, 8.4, 2.6), IRONG, bevel=.1, top=PLK); strip([(19, 68.42, 192.8), (19, 68.42, 198.3), (19, 77.35, 198.3), (19, 77.35, 202.), (19, 76.82, 204.2)], (0, 1, 0), 6, r=[2.8, 1.8, 2.4])
deck(13, 33, 201.4, 212.6, 76.8, feet=True); rail3([(13, 201.6), (13, 212.4)], 76.8); rail3([(33, 201.6), (33, 212.4)], 76.8); E_('valve', 28.4, 76.82, 205.4, 180, id='great', starts='w2', to=[20, 232]); E_('say', 28, 76.8, 205, id='k_great', r=4); crates(15.4, 76.8, 209, 0, (2, 1), 'wwa'); drop(23, 76.8, 206, 16)
wheel('w2', (21, 77, 233), 20, 9, .23, on='great', look='cog72'); train(33, 77, 233, 7., ['cog24', 'cog48', 'cog24g'], [120, 60], v=-1.4 * .23); train(8, 77, 233, 7., ['cog24', 'cog36'], [240], v=-1.4 * .23)
# ================ 5 the line where they are made. Everything of hers painted over in blue and yellow
LY = 90.; Lz0 = 233 + math.sqrt(400 - 169) + .3; deck(6, 40, Lz0, 318, LY, his=True); rail3([(6, Lz0 + 2), (6, 316)], LY); rail3([(40, Lz0 + 2), (40, 316)], LY); E_('check', 23, LY, 253, 0, id='line', r=5)
def belt(id, x, y, z, a, L, v, w=4.2, **k):
    E_('belt', x, y, z, a, id=id, size=[w, .5, L], v=v, **k)
    with W.at(x, y, z, a), W.set(solid=False): [box((s * (w / 2 + .2), -.62, 0), (.34, .8, L + .8), SYL if s > 0 else SBL, bevel=.04) for s in (-1, 1)]; box((0, -.9, 0), (w, .3, L), IROND)
    way(x, y, z)
for x in (8.2, 37.8): box((x, LY, 284), (3.6, 3.4, 56), SBL, bevel=.1); [box((x, LY + 3.4, z), (3.7, .3, 2), SYL, bevel=.04) for z in np.arange(260, 312, 8)]
box((23, LY, 262), (26, 2.6, 2.4), SCON, bevel=.08); belt('b1', 16.4, LY + 1.1, 285, 180, 42, 3.6, bombs=5.2); belt('b2', 29.6, LY + 1.1, 285, 0, 42, 4.4, bombs=6.4, off=2.2)
# arms with a brush: whoever stands under one is red for a while
[E_('arm', x, LY + 1.1, z, a, id=f'a{i}', at=i * .7) for i, (x, z, a) in enumerate(((20.4, 274, 90), (25.6, 283, -90), (20.4, 292, 90), (25.6, 300, -90)))]; box((23, LY, 285), (3.6, 2.2, 42), SYL, bevel=.08)
E_('hanging', 0, 0, 0, id='bombs', pts=[[23, LY + 13, 250], [23, LY + 13, 312], [46, LY + 15, 312], [46, LY + 15, 250]], n=36, v=1.4)
with W.set(solid=False): W.pipe([(23, LY + 13.4, 250), (23, LY + 13.4, 312), (46, LY + 15.4, 312), (46, LY + 15.4, 250), (23, LY + 13.4, 250)], .09, SYL, 6); [text(t, (x, y, z), h, WHTM.but(glow=.9), a) for t, x, y, z, h, a in (('KEEP SMILING', 23, LY + 1.0, 260.7, .8, 180),)]; signs.made(W, 'NO TEA', (39.3, LY + 5.2, 300), .95, '#8e2f22', '#fff0c4', -90, style='plate', kind='round', glow=1.); [W.cyl((39.42, LY + 3.3, 300 + s * 1.9), .09, 1.6, IROND, 8) for s in (-1, 1)]
[drop(x, LY, z, 11, 2.4) for x, z in ((14, 262), (32, 262), (23, 274), (23, 296), (14, 308), (32, 308))]; [foe(t, x, LY, z, 180) for t, x, z in (('packer', 17, 257), ('packer', 29, 258), ('mover', 23, 310), ('packer', 30, 311), ('packer', 16, 310))]; crates(9, LY, 255, 0, (2, 2), 'wwwm'); crates(37, LY, 314, 0, (2, 1), 'wwa')
# ---- the hall that turns by a quarter: 28 each way inside, its middle at QY. The way out is in the far wall, halfway up on the left: only a door once that side is the floor
QX, QY, QZ, QH = 23., LY + 14, 333.4, 14.
E_('turnhall', QX, QY, QZ, id='turn', half=QH, zone='turn'); E_('zone', QX, LY, QZ, id='turn', size=[14, 30, 14], music='fight')
def room_():
    """the inside of the box, in its own axes: x y across, z through. One hole in front (bottom), one behind (at the side of +x)"""
    H_, T_ = QH, .5
    for a in range(4):
        with W.at(0, 0, 0, R=rot(z=a * 90)): box((0, -H_ - T_, 0), (2 * H_ + 2 * T_, T_, 2 * H_), SCON if a in (0, 1) else SBL.but(tint='#5d83c9'), bevel=0); [box((x, -H_ - .001, z), (3., .012, .16), SYL, bevel=0) for x in (-9, 0, 9) for z in (-9, 0, 9)]
    def face(z, hx, hy, s): # a wall with a door in it, 5 wide and 5 high
        R = [(-H_, -H_, H_, hy), (-H_, hy + 5, H_, H_), (-H_, hy, hx - 2.5, hy + 5), (hx + 2.5, hy, H_, hy + 5)]
        for x0, y0, x1, y1 in R:
            if x1 - x0 > .02 and y1 - y0 > .02: box(((x0 + x1) / 2, y0, z), (x1 - x0, y1 - y0, .5), SBL if s > 0 else SBL.but(tint='#5d83c9'), bevel=0)
    face(-H_ - .25, 0, -H_, 1)
    with W.at(0, 0, 0, R=rot(z=90)): face(H_ + .25, 0, -H_, 1)
[E_('foe', QX + x, LY, QZ + z, 180, t=t, zone='turn', wave=0) for t, x, z in (('packer', -6, 3), ('packer', 6, 3), ('mover', 0, 8), ('packer', 0, 1))]; [E_('foe', QX + x, LY + .05, QZ + z, 180, t=t, zone='turn', wave=1) for t, x, z in (('mover', -8, 8), ('mover', 8, 8), ('packer', -9, -2), ('packer', 9, -2), ('packer', 0, 9))]
W.group = 'own:turn'; W.solid = False
with W.at(QX, QY, QZ): room_()
W.group = 'main'; W.solid = True; [W.light(QX + dx, QY + dy, QZ + dz, '#ffe2b0', 26., 44.) for dx, dy, dz in ((-6, 5, -6), (6, 5, 6), (0, -5, 0), (0, 5, 0))]
with W.set(solid=False): [W.lathe((QX, QY, z), [(QH * 1.46, -.7), (QH * 1.56, -.7), (QH * 1.56, .7), (QH * 1.46, .7), (QH * 1.46, -.7)], BRA_, 64, R=rot(x=90)) for z in (QZ - 11, QZ + 11)]
train(QX, QY - QH * 1.56 - 7.9, QZ - 11, 8., ['cog24g', 'cog36'], [84], (0, 0, 1), .2); way(QX, QY, QZ); [way(QX + dx, QY + dy, QZ + dz) for dx in (-10, 10) for dy in (-12, 12) for dz in (-10, 10)]
# ================ 6 the school
SZ = QZ + QH + .6; deck(6, 40, SZ, 396, LY, his=False); E_('check', 23, LY, SZ + 5, 0, id='school', r=5); rail3([(6, SZ), (6, 366)], LY); rail3([(6, 378), (6, 396)], LY)
box((40.4, LY, (SZ + 396) / 2), (.8, 9, 396 - SZ), M('plaster', '#e6d5ae', 3., dirt=.15), bevel=.05); box((23, LY, 396.6), (34, 11, .8), M('plaster', '#e6d5ae', 3., dirt=.15), bevel=.05)
with W.set(solid=False): box((23, LY + 2, 396), (13, 5.4, .24), PLKD, bevel=.05); W.quad((29.2, LY + 2.3, 395.86), (16.8, LY + 2.3, 395.86), (16.8, LY + 7.1, 395.86), (29.2, LY + 7.1, 395.86), M('plain', '#1f3a33', 2)); text('LEFT  RIGHT', (23, LY + 6, 395.8), 1., WHTM, 180, style='chalk', room=10); text('Bang!', (23, LY + 4.1, 395.8), 1.4, WHTM, 180, style='chalk'); box((23, LY, 391), (4, 1.1, 1.4), PLKD, bevel=.05)
with W.set(show=False, solid=True): box((23, LY, 391), (4, 1.1, 1.4), PLKD, bevel=0)
E_('pupils', 23, LY, 376, 180, id='class', rows=6, cols=8, dx=2.3, dz=2.2)
with W.set(solid=False): [box((23 + (c_ - 3.5) * 2.3, LY, 376 + (r_ - 2.5) * 2.2 + .5), (1.9, .34, .5), PLK, bevel=.03) for r_ in range(6) for c_ in range(8)]
[drop(x, LY, z, 11, 2.4) for x, z in ((14, 366), (32, 366), (14, 382), (32, 382), (23, 392))]; [W.light(23, LY + 9, z, '#ffd9a0', 8., 34.) for z in (356, 372, 388)]; E_('say', 23, LY, 362, id='school', r=6); horn(8, LY + 3.2, 394, 150)
deck(-9, 6, 367, 377, LY); rail3([(-9, 367), (6, 367)], LY); deck(-9, 1, 377, 406, LY); rail3([(-9, 367), (-9, 406)], LY); rail3([(1, 377.4), (1, 403)], LY); drop(-4, LY, 390, 13); crates(-6, LY, 384, 0, (2, 1), 'wwm'); E_('lost', 3, LY + .4, 372, id='w7_ruler')
# ================ 7 the pots: a store as big as a church
PX0, PX1, PZ0, PZ1, PH = -10., 42., 406., 476., 40.; deck(PX0, PX1, PZ0, PZ1, LY, m=STN); E_('check', -4, LY, 411, 0, id='pots', r=5); PLA = M('plaster', '#cdb48c', 4., dirt=.2)
box((PX0 - .5, LY, (PZ0 + PZ1) / 2), (1, PH, PZ1 - PZ0), PLA, bevel=.1); box((PX1 + .5, LY, (PZ0 + PZ1) / 2), (1, PH, PZ1 - PZ0), PLA, bevel=.1)
def gable(z, holes):
    """an end wall with doors: (x, y, w, h)"""
    xs = sorted({PX0, PX1, *[q for x, y, w, h in holes for q in (x - w / 2, x + w / 2)]})
    for a, b in zip(xs, xs[1:]):
        ys = [LY]
        for x, y, w, h in holes:
            if a >= x - w / 2 - .01 and b <= x + w / 2 + .01: ys += [y, y + h]
        ys.append(LY + PH); [box(((a + b) / 2, y0, z), (b - a, y1 - y0, 1), PLA, bevel=0) for y0, y1 in zip(ys[::2], ys[1::2]) if y1 - y0 > .05]
    for x, y, w, h in holes: [box((x + s * w / 2, y, z), (.5, h, 1.5), BRA_, bevel=.05, solid=False) for s in (-1, 1)]; box((x, y + h, z), (w + 1, .5, 1.5), BRA_, bevel=.05, solid=False)
gable(PZ0 - .5, [(-4, LY, 7, 7)]); gable(PZ1 + .5, [(20, LY + 22, 8, 7)]); n_ = 12; q_ = np.linspace(0, pi, n_ + 1); V_ = [((PX0 + PX1) / 2 + (PX1 - PX0) / 2 * cos(t), LY + PH + 9 * sin(t)) for t in q_]
with W.set(solid=False):
    for (x0, y0), (x1, y1) in zip(V_, V_[1:]):
        for s in (1, -1): P = [(x0, y0, PZ1), (x0, y0, PZ0), (x1, y1, PZ0), (x1, y1, PZ1)]; W.quad(*(P if s > 0 else P[::-1]), PLA if s < 0 else IRONG)
    for z in np.arange(PZ0 + 7, PZ1, 14): [W.beam((x0, y0 - .3, z), (x1, y1 - .3, z), 1., 1., PLKD) for (x0, y0), (x1, y1) in zip(V_, V_[1:])]; [box((x, LY, z), (1.4, PH, 1.4), PLKD, bevel=.1) for x in (PX0 + .7, PX1 - .7)]
    for z in (PZ0, PZ1): W.mesh([((PX0 + PX1) / 2, LY + PH, z)] + [(x, y, z) for x, y in V_], [[0, i, i + 1] for i in range(1, n_ + 1)] + [[0, i + 1, i] for i in range(1, n_ + 1)], [(0, 0)] + V_, PLA)
POTS = []; SH_ = M('planks', '#8f6440', 1.8, wear=.15)
for s, x in ((1, PX0 + 1.5), (-1, PX1 - 1.5)):
    for j in range(11):
        y = LY + 2.2 + j * 3.2
        for z0 in np.arange(PZ0 + 7.8, PZ1 - 8, 14):
            box((x, y, z0 + 6.2), (2.2, .22, 12.2), SH_, bevel=0, solid=j < 1); [POTS.append([round(x + QR.uniform(-.15, .25) * s, 2), round(y + .22, 2), round(z0 + 1.2 + i * 1.66, 2), int(QR.randint(0, 40)), round(float(QR.uniform(.9, 1.35)), 2)]) for i in range(7) if QR.uniform() < .93]
for c_, z in ((8, 424), (24, 424), (8, 444), (24, 444), (16, 460)): # islands of shelves
    for j in range(5): box((c_, LY + .5 + j * 2.6, z), (9, .22, 3.2), SH_, bevel=0, solid=False); [POTS.append([round(c_ - 3.7 + i * 1.5, 2), round(LY + .72 + j * 2.6, 2), z + s * .8, int(QR.randint(0, 40)), round(float(QR.uniform(.9, 1.3)), 2)]) for i in range(6) for s in (-1, 1) if QR.uniform() < .93]
    [box((c_ + s * 4.5, LY, z), (.3, 13.4, 3.3), PLKD, bevel=.03) for s in (-1, 1)]; box((c_, LY, z), (9, 13.4, .3), PLKD, bevel=0); box((c_, LY + 13.4, z), (9.6, .4, 3.8), PLKD, bevel=.05)
POTS = [o for o in POTS if not (o[0] > 36 and abs(o[2] - 419.5) < 2.4 and abs(o[1] - 93.2) < 2.4)]; E_('pots', 0, 0, 0, L=POTS); [drop(x, LY, z, 30, 3.4) for x, z in ((0, 414), (16, 414), (32, 414), (0, 434), (16, 434), (33, 434), (0, 454), (24, 454), (34, 466), (8, 468))]; [lamp_(x, LY + 44, z, 22, 16., big=True, reach=46.) for x, z in ((3, 420), (29, 424), (3, 452), (29, 456), (16, 440))]; E_('say', 0, LY, 415, id='pots', r=5); E_('things', 34, LY, 418, 0, drawing=1); E_('vendor', 37, LY, 412, -120, id='pots'); crates(38, LY, 424, 90, (2, 2), 'wwwa'); E_('lost', 24, LY + 14.2, 444, id='w7_egg')
# out of it: copper up the end wall to the door under the roof
strip([(20, LY + .03, PZ1 - 7), (20, LY + .03, PZ1 - .5), (20, LY + 22.55, PZ1 - .5), (20, LY + 22.55, PZ1 + 3.4), (20, LY + 22.02, PZ1 + 5.6)], (0, 1, 0), 7, r=[3.2, 1.7, 2.4])
# ================ 8 the second bolt, and the wheel one runs inside
HY = LY + 22; BWX, BWZ, BWR = 20., 528., 28.; BWY = HY + BWR; deck(8, 34, PZ1 + 1, 497, HY); rail3([(8, 478), (8, 497)], HY); rail3([(34, 478), (34, 497)], HY); E_('check', 21, HY, 481, 0, id='wheel', r=5); drop(21, HY, 487, 15); E_('valve', 29, HY + .02, 491, 180, id='big', starts='w3', to=[20, 528]); crates(12, HY, 482, 0, (3, 1), 'wwma')
deck(5.6, 14.6, 497, 540, HY); rail3([(5.6, 497), (5.6, 540), (14.6, 540)], HY); rail3([(14.6, 497), (14.6, 520)], HY); wheel('w3', (BWX, BWY, BWZ), BWR + 2.6, 10, -.16, r0=BWR, on='big', look='cog72'); train(BWX, BWY - BWR - 2.6 - 6, BWZ, 10., ['cog24', 'cog48', 'cog36'], [140, 60], v=.49)
TPY = BWY + BWR; GY = TPY - 12.4; strip([(25.2, TPY, BWZ), (35.1, TPY, BWZ), (35.1, GY + .03, BWZ), (28.4, GY + .03, BWZ)], (0, -1, 0), 14, r=[3.2, 3.2]); deck(27, 35.4, BWZ - 9, BWZ + 22, GY, feet=False, hang=30); rail3([(27, BWZ - 9), (27, BWZ + 18)], GY); drop(31, GY, BWZ + 14, 10); crates(33.6, GY, BWZ + 12, 90, (2, 1), 'wwm')
[W.light(20, y, 528 + dz, '#ffd09a', 16., 40.) for y, dz in ((BWY - 18, 0), (BWY, -18), (BWY, 18), (BWY + 18, 0))]
def chain_(id, P):
    from scipy.interpolate import CubicSpline
    P = np.array(P, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = int(t[-1] / 3); Q = [[round(float(v), 2) for v in q] for q in CubicSpline(t, P)(np.linspace(0, t[-1], n))]; E_('rail', pts=Q, id=id); E_('chain', 0, 0, 0, id=id, pts=Q); [way(*q) for q in Q[2:-2:3]]
    with W.set(solid=False): # out sideways below him, then up
        for a, b, c in zip(Q[3::7], Q[4:-2:7], Q[5::7]): d = V(c[2] - a[2], 0, a[0] - c[0]); d = d / np.linalg.norm(d); d = d if d[0] > 0 else -d; p = V(*b); W.pipe([p - V(0, .15, 0), p + d - V(0, .15, 0), p + d * 3.2 + V(0, 1.4, 0), p + d * 3.2 + V(0, 40, 0)], .07, IRONG, 5)
chain_('chain', [(31, GY + .9, BWZ + 21), (31, GY + .7, BWZ + 26), (28, GY - 2, 566), (10, GY - 8, 588), (-12, GY - 15, 606), (-18, GY - 20, 626), (-8, 133.6, 645), (0, 130.4, 660)])
deck(-8, 8, 662, 674, 128); E_('check', 0, 128, 665, 0, id='rings', r=4.5); drop(0, 128, 668, 13); crates(5, 128, 665, 0, (2, 1), 'wwa'); [E_('hook', x, y, z, id=i, len=6.2) for i, x, y, z in (('k1', 0, 137, 686), ('k2', 3, 133, 702.5), ('k3', 0, 129, 719))]; [W.beam((x, y + .6, z), (x, y + 50, z), .3, .3, IRONG, solid=False) for x, y, z in ((0, 137, 686), (3, 133, 702.5), (0, 129, 719))]; [W.light(x, 137, z, '#ffd09a', 14., 34.) for x, z in ((0, 686), (3, 702), (0, 719))]
# ================ 9 the plates that let go, side by side, and robots on all four of them
FY, FZ0, FZ1, FW, FH = 118., 725., 762., 13., 13.; deck(-FW, FW, FZ0, FZ1, FY, m=PLKD); E_('zone', 0, FY, 747, id='plates', size=[12.6, 13, 14.6], music='fight'); E_('check', 0, FY, 729, 0, id='plates', r=5)
for i, z in enumerate((739.4, 747, 754.6)): lets(f'f{i}0', (0, FY + .02 - .2, z), (0, 1, 0), (0, 0, 1), 16, 7.2, side=0); lets(f'f{i}1', (-FW + .1, FY + FH / 2, z), (1, 0, 0), (0, 0, 1), FH - .4, 7.2, side=1, show=FH - 5.6); lets(f'f{i}2', (0, FY + FH, z), (0, -1, 0), (0, 0, 1), 2 * FW - .4, 7.2, side=2, show=2 * FW - 6); lets(f'f{i}3', (FW - .1, FY + FH / 2, z), (-1, 0, 0), (0, 0, 1), FH - .4, 7.2, side=3, show=FH - 5.6)

for z in (739.4, 747, 754.6):
    for sx in (-1, 1):
        for yc, sy in ((FY + .03, -1), (FY + FH - .2, 1)): # behind each bend it is shut, or somebody gets in there
            c_ = [(sx * (FW - .3), yc + sy * -2.7, z), (sx * (FW - .3), yc, z), (sx * (FW - .3 - 2.7), yc, z)]; strip(c_, (-sx, 0, 0), 7.2, r=2.6, back=.05); P_ = rounded(c_, (-sx, 0, 0), 2.6)[0]
            for e in (-1, 1): Q_ = [(sx * (FW + .1), yc + sy * .15, z + e * 3.6)] + [(q[0], q[1], z + e * 3.6) for q in P_]; k_ = len(Q_); W.mesh(Q_, [[0, i, i + 1] if sx * sy * e < 0 else [0, i + 1, i] for i in range(1, k_ - 1)], [(q[0], q[1]) for q in Q_], RIMC)
[box((s * (FW + .5), FY, z), (.8, FH + 1.2, .9), IRONG, bevel=.08) for s in (-1, 1) for z in (735.4, 743.2, 750.8, 758.6)]; [box((0, FY + FH + .3, z), (2 * FW + 1.8, .9, .9), IRONG, bevel=.08) for z in (735.4, 743.2, 750.8, 758.6)]; [W.light(dx, FY + 7.5, z, '#ffd09a', 2.6, 24.) for dx, z in ((-6, 738), (6, 747), (-6, 756))]
for w_, L_ in enumerate(([('packer', 0, 0, 750), ('packer', 1, 3, 746), ('packer', 3, 3, 746), ('mover', 0, 0, 757)], [('packer', 2, -5, 747), ('packer', 2, 5, 747), ('packer', 1, 2, 754), ('packer', 3, 2, 740), ('mover', 0, 4, 756), ('mover', 0, -5, 756)])): # t, side, how far along it, z
    for t, sd, q, z in L_: p_, u_ = ((q, FY + .05, z), None) if sd == 0 else ((-FW + .35, FY + FH / 2 + q - 2, z), [1, 0, 0]) if sd == 1 else ((q, FY + FH - .25, z), [0, -1, 0]) if sd == 2 else ((FW - .35, FY + FH / 2 + q - 2, z), [-1, 0, 0]); E_('foe', *p_, 180, t=t, zone='plates', wave=w_, **(dict(up=u_) if u_ else {}))
WZ_ = 768.; E_('valve', 8.6, FY + .02, 759, 180, id='dial', after='plates', starts='dial', to=[0, 768]); box((0, FY - 6, WZ_ - 2.325), (30, 24.4, 5.15), IRONG, bevel=.15, top=PLK); strip([(0, FY + .03, WZ_ - 11.6), (0, FY + .03, WZ_ - 5.5), (0, FY + 18.95, WZ_ - 5.5), (0, FY + 18.95, WZ_ - 3.2), (0, FY + 18.42, WZ_ - 1.)], (0, 1, 0), 8, r=[3., 1.7, 1.6]) # up to the sill of the dial
# ================ 10 the great dial: her window, to be seen from the first step on. Behind it the drum
DY, DR_ = 152., 16.; SILL = DY - DR_ + .4
with W.set(solid=False, group='own:dial'): W.lathe((0, DY, WZ_), [(DR_ - .1, 0), (0, 0)], MILK, 72, R=rot(x=90)); W.lathe((0, DY, WZ_ + .16), [(DR_ - .1, 0), (0, 0)], MILK.but(tint='#a89c80', glow=.06), 72, R=rot(x=-90)); W.lathe((0, DY, WZ_ + .12), [(DR_ - .1, 0), (0, 0)], MILK.but(tint='#a89c80', glow=.06), 72, R=rot(x=90)); [box((0, DY - .15, WZ_), (2 * DR_, .3, .3), IRONG, R=None, bevel=0), box((0, DY - DR_, WZ_), (.3, 2 * DR_, .3), IRONG, bevel=0)]
E_('dial', 0, DY, WZ_, r=DR_, id='dial')
with W.set(solid=False):
    W.lathe((0, DY, WZ_), [(DR_ + 13, -.6), (DR_ + 13.6, .5), (DR_ + 12, 1.), (DR_ + 1.6, 1.), (DR_, .4), (DR_, -2)], IRONG, 72, R=rot(x=-90)); [W.lathe((0, DY, WZ_ - 1.02), [(r2 + .35, 0), (r2 + .3, .12), (r2, .12), (r2, 0)], BRA_, 72, R=rot(x=-90)) for r2 in (DR_ + 1.6, DR_ + 11.6)]
    for i in range(60): q = i * pi / 30; r2 = DR_ + 6.8; L = 7.4 if i % 5 == 0 else 2.; box((sin(q) * (r2 + (0 if i % 5 == 0 else 2.4)) , DY + cos(q) * (r2 + (0 if i % 5 == 0 else 2.4)) , WZ_ - 1.1), (1.5 if i % 5 == 0 else .4, .2, L), LITW, bevel=0, R=np.stack([V(cos(q), -sin(q), 0), V(0, 0, -1), V(sin(q), cos(q), 0)], 1))
[W.light(sin(a) * 30, DY + cos(a) * 30, WZ_ - 4, '#ffe2b0', 5.) for a in np.arange(8) * pi / 4]
# the drum begins right behind the window (more), so that nobody lands on a sill between the two
E_('drum', 0, DY, WZ_ + 15, id='boss', r=DR_, w=26, more=1.75); E_('zone', 0, DY - DR_, WZ_ + 15, id='boss', size=[17, 40, 13], boss=1, round=0, music='boss'); E_('check', 0, SILL, WZ_ - 2.6, 0, id='bench', r=4)
with W.set(solid=False, group='own:drum'), W.at(0, DY, WZ_ + 15):
    for i in range(24): q = i * pi / 12; c_ = COP if i % 2 == 0 else COP.but(tint='#486f9e'); a, b = [(DR_ * sin(t), -DR_ * cos(t)) for t in (q - pi / 24, q + pi / 24)]; W.quad((*b, 13), (*b, -14.75), (*a, -14.75), (*a, 13), c_)
    arrows_(lambda s, t, d: (sin(s / DR_) * (DR_ - d), -cos(s / DR_) * (DR_ - d), t - .875), DR_ * 2 * pi, 27.2, LINE.but(glow=.28), .1, True, lane=2.7, every=4.19)
for zz in (WZ_ + .22, WZ_ + 28.25): # the ends of the drum: nobody gets under it or beside it
    for i in range(24): q = (i + .5) * pi / 12; W.quad(*[(sin(t) * r2, DY + cos(t) * r2, zz) for r2, t in ((DR_ + .02, q - pi / 24), (DR_ + 6, q - pi / 24), (DR_ + 6, q + pi / 24), (DR_ + .02, q + pi / 24))], IRONG); W.quad(*[(sin(t) * r2, DY + cos(t) * r2, zz) for r2, t in ((DR_ + 6, q - pi / 24), (DR_ + .02, q - pi / 24), (DR_ + .02, q + pi / 24), (DR_ + 6, q + pi / 24))], IRONG)
[W.light(sin(a) * 9, DY + cos(a) * 9, WZ_ + 15 + dz, '#e2ecf4', 5.) for a in np.arange(6) * pi / 3 for dz in (-7, 7)]
# ================ 11 the bench
BY = DY - DR_ + .4; BZ = WZ_ + 28; deck(-16, 16, BZ + .3, BZ + 30, BY, m=PLK); wd = M('planks', '#9a6b45', 1.8, wear=.2)
box((0, BY, BZ + 30.4), (32, 20, .8), PLA); [box((s * 16.4, BY, BZ + 15), (.8, 20, 30), PLA) for s in (-1, 1)]; box((0, BY + 20, BZ + 15), (33, .5, 31), wd); box((0, BY + 20, BZ + .5), (40, 14, .6), wd, solid=False); box((0, BY + 19.6, BZ + .3), (33, .9, .8), IRONG, bevel=.06, solid=False); box((0, BY, BZ + 24), (11, .95, 3.2), wd, bevel=.06, top=PLK); clockface((0, BY + 11, BZ + 29.9), 3.4, 180)
[E_('clocks', 0, 0, 0, L=[o for o in [[round(float(QR.uniform(-14, 14)), 2), round(float(BY + QR.uniform(3.4, 17)), 2), round(BZ + 29.8, 2), round(float(QR.uniform(.35, .8)), 2)] for _ in range(60)] if math.hypot(o[0] - 2.6, o[1] - BY - 2.6) > 2.])]; box((2.6, BY + 2.05, BZ + 29.95), (.9, 1.1, .08), SH_, bevel=.02, solid=False); [drop(x, BY, BZ + z, 13, 2.) for x, z in ((-8, 8), (8, 8), (0, 21))]; E_('say', 0, BY, BZ + 17, id='bench', r=6); horn(-7, BY + 3.4, BZ + 26, 150); W.pipe([(2.6, BY + 2.6, BZ + 29.9), (2.6, BY + 2.6, BZ + 29.6), (2.6, BY + 2.72, BZ + 29.55)], .02, BRA_, 6, solid=False)
# ================ who lives here, what lies about, and robots out on the way
TN_ = [[0, 0, 0, 0], [.10, .22, .42, .22], [.45, .32, .08, .22], [.10, .30, .14, .20], [.50, .10, .07, .22], [.18, .18, .22, .22]]
def mouse(x, y, z, a, act='chat', t=0, **k): E_('folk', x, y, z, a, who='mouse', act=act, tint=TN_[t % 6], **k)
# one of them has come as far as the first landing, and no further
mouse(-7.6, 60, 46, 60, 'lean', 2)
# the canteen, the washing, the street between the huts
mouse(-8, 60, 177.5, 180, 'sit', 1); mouse(-9.3, 60, 175.3, 60, 'sit', 4); mouse(-13, 60, 182.5, 180, 'sit', 3); mouse(-6.2, 60, 184.5, 170, 'sit', 5); mouse(-15, 60, 175, 170, 'sit', 2)
mouse(-3, 60, 173, -150, 'carry', 0, to=[[-10, 60, 170.5], [4, 60, 178], [10, 60, 186]]); mouse(8, 60, 172, 90, 'stroll', 4, to=[[22, 60, 176], [18, 60, 186], [2, 60, 180]]); mouse(-19, 60, 176, 0, 'stroll', 1, to=[[-22, 60, 170], [-12, 60, 187], [-3, 60, 187]])
mouse(17, 60, 170.4, 120); mouse(18.3, 60, 169.6, -60, t=3); mouse(-20.4, 60, 182.6, 30, 'sweep', 5); mouse(3.6, 60, 187.6, -20, 'lean', 1); mouse(-27, 60, 172, -80, t=2); mouse(-27.8, 60, 173.6, 170, t=4); mouse(26, 60, 180.6, -120, 'sweep', 0)
# a part of it is free again: they come out to look
[mouse(x, LY, z, a, act, t, need='z:turn') for x, z, a, act, t in ((9, 352, 90, 'sweep', 1), (10.6, 353.4, -120, 'chat', 4), (9.4, 354.8, 160, 'chat', 2), (36, 357, -90, 'chat', 3), (35, 358.4, 150, 'chat', 0))]
[mouse(x, FY, z, a, act, t, need='z:plates') for x, z, a, act, t in ((-10, 733, 90, 'sweep', 2), (10, 731, -100, 'chat', 5), (9, 732.4, 60, 'chat', 1))]
# the first Winder stands alone and has almost run down. After that they come in twos
foe('winder', 2, 60, 110, 160, run=2.5); E_('say', 3, 60, 106, id='k_wind', r=3.4); foe('winder', 18, 76.8, 208, 180); foe('winder', 24, 76.8, 210, 180)
foe('winder', 12, LY, 309, 180); foe('winder', 34, LY, 309, 180); [E_('foe', QX + x, LY + .05, QZ + 10, 180, t='winder', zone='turn', wave=1) for x in (-3, 3)]
foe('winder', -4, LY, 398, 180); foe('winder', -1.4, LY, 401, 180); foe('packer', -6, LY, 402, 180)
foe('mover', 13, HY, 494, 180); foe('winder', 18, HY, 493, 180); foe('winder', 25, HY, 494, 180); foe('packer', 21, HY, 495, 180)
[E_('foe', x, FY + .05, 757, 180, t='winder', zone='plates', wave=1) for x in (-7, 7)]
for x, y, z, i in ((-12.6, 69.6, 34.6, 'duck'), (-28.4, 60.4, 194.2, 'oil'), (31.4, 77.2, 211, 'cuckoo'), (37.8, 93.8, 300, 'music'), (37.4, 90.4, 393.4, 'train'), (16, 90.4, 473.4, 'watch'), (28.6, GY + .4, 521, 'metro'), (-6.8, 128.4, 672.6, 'top'), (13, BY + .4, BZ + 26, 'alarm')): E_('lost', x, y, z, id='w7_' + i)
for x, y, z, r_, i in ((4, 60, 9, 4.5, 'k_need'), (7, 60, 164, 5, 'k_village'), (11, 60, 189, 4, 'k_nan'), (23, LY, 255, 6, 'k_line'), (-4, LY, 389, 5, 'k_count'), (10, HY, 518, 4, 'k_run'), (31, GY, BWZ + 6, 5, 'k_high'), (0, 128, 667, 4.4, 'k_tick')): E_('say', x, y, z, id=i, r=r_)
E_('tell', 6, FY, 757, id='k_dial', r=5, after='plates')
crates(26, 60, 192.4, 0, (3, 2, 1), 'wwwwmw'); crates(16, 60, 157, 20, (2, 1), 'wws'); crates(-22, 60, 158.4, -10, (3,), 'www'); crates(37, LY, 256, 90, (3, 2), 'wwwwa'); crates(9, LY, 314, 0, (3, 1), 'wwmw'); crates(37.4, LY, 352, 90, (2, 2), 'wwws'); crates(37, LY, 387, 90, (3, 2, 1), 'wwwwwm'); crates(-6.4, LY, 398, 90, (2, 1), 'wwa'); crates(-7, LY, 440, 90, (3, 2), 'wwwwm'); crates(38, LY, 458, 90, (3, 1), 'wwww'); crates(32, HY, 486, 90, (3, 2), 'wwwwa'); crates(-10, FY, 728, 90, (2, 1), 'wws'); crates(10.6, FY, 728, 90, (2, 1), 'wwa')
# ================ all around: wheels that drive each other, as big as houses, up the walls and down into the dark
def field():
    q = np.random.RandomState(77); keep = lambda x, z, y, r_: True
    for z in np.arange(10, 760, 62): # on the side walls, flat against them
        for s in (-1, 1):
            x = (X0 + 9) if s < 0 else (X1 - 9); y = q.uniform(40, 120); S_ = q.uniform(8, 13); ks = [str(k) for k in q.choice(['cog24', 'cog48', 'cog36', 'cog24g', 'cog72', 'cog12'], 5)]; ks[0] = 'cog72' if q.uniform() < .5 else 'cog48'; train(x, y, z + q.uniform(-10, 10), S_, ks, list(q.uniform(-60, 240, 4)), (1, 0, 0), .05 * (1 if q.uniform() < .5 else -1))
    for z in np.arange(-4, 770, 74): # lying in the deep
        S_ = q.uniform(14, 22); train(q.uniform(-60, 60), q.uniform(-14, 10), z, S_, ['cog72', 'cog36', 'cog48', 'cog24g'], list(q.uniform(0, 360, 3)), (0, 1, 0), .03)
    for x, y, z, S_, up in ((-64, 96, 90, 15, (0, 0, 1)), (-70, 130, 250, 18, (0, 0, 1)), (74, 60, 60, 13, (0, 0, 1)), (78, 130, 300, 16, (0, 0, 1)), (-66, 80, 340, 14, (.3, 0, 1)), (-60, 120, 440, 20, (0, 0, 1)), (82, 90, 520, 15, (0, 0, 1)), (-70, 150, 580, 18, (.2, 0, 1)), (72, 150, 640, 15, (0, 0, 1)), (-58, 100, 700, 13, (0, 0, 1))):
        train(x, y, z, S_, ['cog48', 'cog24', 'cog36', 'cog24g'], list(q.uniform(0, 360, 3)), up, .07); W.pipe([(x, y, z - 14), (x, y, z + 14)], .5, IRONG, 8, solid=False)
    E_('pends', 0, 0, 0, L=[[-52, 118, 60, 3.2, 0], [58, 128, 180, 3.6, 1.2], [-56, 140, 390, 4.2, .4], [-40, 170, 540, 4.6, 2.], [60, 160, 470, 4., 2.8]])
    for x, z in ((-84, 80), (-84, 260), (-80, 420), (-84, 600), (88, 140), (88, 330), (90, 560), (88, 700)): # columns from the deep to the roof
        box((x, YB, z), (3.4, YT - YB - 20, 3.4), IRONG, bevel=.2, solid=False); [box((x, y, z), (4.6, 1.2, 4.6), BRA_, bevel=.12, solid=False) for y in np.arange(YB + 16, YT - 20, 34)]
field()
