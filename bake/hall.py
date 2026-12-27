"""Stowe Self Storage: a hall with a weather of its own, steel shelves out of sight, a house on every one of them. python3 bake/hall.py [quick] -> public/hall.bin
x to the east is the way through, z towards the south, y up, the road at the bottom is at RD. The way goes: dark room, shelf road, bakery, crossing, rail, sorting floor, lighthouse, high shelf, the ground before the round door."""
import sys, os
from worldkit import *
# the small things of the town (lamps, crates, houses, letters) are at the top of quay.py
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quay.py')).read().split('# ================================================================ the ground')[0])
FONT |= {'5': '11111100001111000001000011000101110', '1': '00100011000010000100001000010001110', '7': '11111000010001000100010000100001000', '8': '01110100011000101110100011000101110', '6': '01110100001000011110100011000101110', 'J': '00111000100001000010000101001001100'}
cos, sin, pi = math.cos, math.sin, math.pi; HR = np.random.RandomState(4118)
RD, Y0, YS, YH = 4., 30., 12., 34.      # the road, the shelf road, the sorting floor, the high shelf
UPR, BEAM, DECK, GRATE = M('panel', '#35507f', 2.6, wear=.5, dirt=.2), M('panel', '#e07a2a', 2.6, wear=.55, dirt=.15), M('planks', '#c2a27c', 2.2, wear=.4, dirt=.2), M('steel', '#8b95a3', 1.6, dirt=.3)
DARK, BELT, ROADM = M('panel', '#26303f', 2.6, wear=.4, dirt=.3), M('plain', '#22262c', 1.), M('concrete', '#8f959d', 5., dirt=.25)
BARK, LAMPW, LAMPC = M('bark', '#b08a68', 2.4), M('plain', '#ffd9a0', 1, .8), M('plain', '#dcecff', 1, .85)
ROUTE = []; way = lambda *p: ROUTE.append(p)
box = W.box
def deck(x0, x1, z0, z1, y, th=.28, m=None, legs=True, seed=0):
    """a shelf one can stand on: boards on steel, orange beams along its edges, blue feet all the way down"""
    w, d = x1 - x0, z1 - z0; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; m = m or DECK
    with W.set(show=False): box((cx, y - th, cz), (w, th, d), m, bevel=0)
    with W.set(solid=False):
        n = max(1, round(w / 3.2)); [box((x0 + (i + .5) * w / n, y - .09, cz), (w / n - .03, .09, d - .16), m.but(tint=np.clip(m.tint * HR.uniform(.86, 1.08), 0, 1)), bevel=.012) for i in range(n)]
    for s in (z0 + .06, z1 - .06): box((cx, y - .34, s), (w, .36, .12), BEAM, bevel=.02)
    for s in (x0 + .06, x1 - .06): box((s, y - .34, cz), (.12, .30, d - .24), BEAM, bevel=.02)
    if legs: [foot(x, z, y - .3) for x in (x0 + .25, x1 - .25) for z in (z0 + .25, z1 - .25)]
def foot(x, z, y1, y0=RD, s=.26):
    with W.set(solid=False): box((x, y0, z), (s, y1 - y0, s), UPR, bevel=.02)
def nose(x0, x1, z, y, a=0):
    """yellow and black where a shelf ends"""
    with W.at((x0 + x1) / 2, y, z, a), W.set(solid=False): pic('hazard', 0, -.17, x1 - x0, .22, out=.07) if x1 - x0 < 3 else [pic('hazard', -(x1 - x0) / 2 + 1 + i * 2, -.17, 2, .22, out=.07) for i in range(int((x1 - x0) / 2))]
def hang(x, y, z, warm=True, L=34, k=1.):
    """a lamp on a long wire"""
    W.put('lampw' if warm else 'lampc', x, y, z); W.pipe([(x, y + .5, z), (x, y + L, z)], .018, DARK, 4, ends=False, solid=False); W.light(x, y - .3, z, '#ffc98a' if warm else '#cfe2ff', 1.5 * k)
def _hang(m):
    def f(w): w.lathe((0, 0, 0), [(.62, 0), (.60, .05), (.30, .30), (.10, .44), (.05, .55)], M('panel', '#31546b', 1.4, wear=.5), 10 if w.low else 26); w.dome((0, -.04, 0), .22, .20, m, 8 if w.low else 16, 5)
    return f
W.kind('lampw', _hang(LAMPW), far=400, near=26, cast=False); W.kind('lampc', _hang(LAMPC), far=400, near=26, cast=False)
def laundry(a, b, seed=0):
    q = np.random.RandomState(seed); a, b = V(*a), V(*b); L = np.linalg.norm(b - a); d = (b - a) / L; at = lambda t: a + (b - a) * t - V(0, .5 * 4 * t * (1 - t) * L / 12, 0)
    with W.set(solid=False):
        W.pipe([at(t) for t in np.linspace(0, 1, 9)], .014, DARK, 4)
        x = .8
        with W.set(flex=.22):
            while x < L - 1.2:
                w, h = q.uniform(.45, 1.2), q.uniform(.6, 1.15); p, r_ = at(x / L), at((x + w) / L); c = CLOTH(q.choice(['#e8e2d2', '#d9644a', '#6fa7a0', '#e5b94f', '#6d82b8', '#f0ece2']))
                for s in (1, -1): (lambda P: W.quad(*(P if s > 0 else [P[1], P[0], P[3], P[2]]), c))([p - V(0, h, 0), r_ - V(0, h, 0), r_, p])
                x += w + q.uniform(.15, .8)
# ---- the shelves far and near, by the hundred: a bay with its boards, and the houses that stand in them
BL, BD, BH = 14., 12., 11.
def _bay(w):
    for x in (-BL / 2,):
        for z in (-BD / 2, BD / 2): w.box((x, 0, z), (.34, BH, .34), UPR, bevel=.03)
        if not w.low: [w.beam((x, y, -BD / 2), (x, y + BH / 3, BD / 2) if i % 2 else (x, y + BH / 3, -BD / 2), .10, .10, UPR) if i % 2 else w.beam((x, y, BD / 2), (x, y + BH / 3, -BD / 2), .10, .10, UPR) for i, y in enumerate((0, BH / 3, BH * 2 / 3))]
    for z in (-BD / 2, BD / 2): w.box((0, -.40, z), (BL, .40, .16), BEAM, bevel=.02)
    w.box((0, -.20, 0), (BL, .18, BD - .2), DECK, bevel=0)
W.kind('bay', _bay, far=900, near=46, big=True, occ=True)
PAL = [('#f0dfc0', '#c9583e'), ('#e08a70', '#3f8f86'), ('#9cc6c6', '#40608f'), ('#efc673', '#b8503a'), ('#a6cfae', '#7d4a3a'), ('#e6aba0', '#4fa39a')]
def _far(k):
    c, t = PAL[k]; w_, d_, h_ = ((8.6, 7.2, 5.4), (7.0, 7.6, 6.4), (10., 7., 3.8), (6.4, 6.4, 6.6), (9.4, 7.4, 5.6), (7.8, 8.0, 4.4))[k]; pl, ro = M('plaster', c, 3.2, dirt=.15), M('tiles', t, 2.2)
    def f(w):
        w.box((0, 0, 0), (w_, h_, d_), pl, bevel=.12); w.box((0, 0, 0), (w_ + .16, .5, d_ + .16), M('ashlar', '#b9a58a', 2.6), bevel=.05); wf = M('planks', '#ece4d2', 1.2); lit = M('plain', '#ffc676', 1, .75); off = M('plain', '#2c4358', 1)
        if k % 2: H = 2.0; A, B, C, D = (-w_ / 2 - .4, h_, d_ / 2 + .4), (w_ / 2 + .4, h_, d_ / 2 + .4), (w_ / 2 + .4, h_, -d_ / 2 - .4), (-w_ / 2 - .4, h_, -d_ / 2 - .4); P, Q = (-w_ / 4, h_ + H, 0), (w_ / 4, h_ + H, 0); w.quad(A, B, Q, P, ro); w.quad(C, D, P, Q, ro); w.mesh([B, C, Q], [[0, 1, 2]], [(0, 0), (d_, 0), (d_ / 2, 3)], ro); w.mesh([D, A, P], [[0, 1, 2]], [(0, 0), (d_, 0), (d_ / 2, 3)], ro)
        else: w.box((0, h_, 0), (w_ + .3, .28, d_ + .3), M('plaster', '#efe8d8', 3.), bevel=.05); w.dome((0, h_ + .28, 0), min(w_, d_) * .44, min(w_, d_) * .34, ro, 10 if w.low else 22, 4 if w.low else 7)
        if not w.low: w.box((w_ * .28, h_, -d_ * .2), (.7, 2.4, .7), pl, bevel=.05); w.box((w_ * .28, h_ + 2.4, -d_ * .2), (.9, .14, .9), M('ashlar', '#b9a58a', 2.6))
        n = max(2, int(w_ / 2.4)); fl = max(1, int(h_ / 2.8))
        for s in (0, 180):
            with w.at(0, 0, 0, s):
                for j in range(fl):
                    for i in range(n):
                        X, Y = (i - (n - 1) / 2) * (w_ - 1) / n, j * h_ / fl + 1.0; L_ = (i * 5 + j * 3 + k + s) % 4 != 0
                        if not w.low: w.box((X, Y - .1, d_ / 2), (1.26, 1.55, .10), wf, bevel=0)
                        w.quad((X - .5, Y, d_ / 2 + .07), (X + .5, Y, d_ / 2 + .07), (X + .5, Y + 1.35, d_ / 2 + .07), (X - .5, Y + 1.35, d_ / 2 + .07), lit if L_ else off)
    return f
for k in range(6): W.kind(f'far{k}', _far(k), far=900, near=52, big=True, occ=True, cast=False)
def shelves(x0, x1, zc, ys, skip=lambda x, y: False, seed=0):
    q = np.random.RandomState(seed)
    for y in ys:
        for i in range(int((x1 - x0) / BL)):
            x = x0 + (i + .5) * BL
            if skip(x, y): continue
            W.put('bay', x, y, zc)
            if q.rand() < .90: W.put(f'far{q.randint(6)}', x + q.uniform(-1, 1), y, zc + q.uniform(-.6, .6), 0 if zc < 0 else 180, 1., np.clip(np.ones(3) * q.uniform(.82, 1.05) * q.uniform(.94, 1.04, 3), 0, 1))
X0, X1 = -42., 546.
LV = [RD + .4 + BH * i for i in range(6)]
with W.set(solid=False):
    for zc, sd in ((-25, 1), (25, 2)): shelves(X0, 476, zc, LV, lambda x, y: 140 < x < 200 and 24 < y < 40 or 206 < x < 292 and zc < 0 and 12 < y < 33 or 292 < x < 344 and 10 < y < 24, sd)
    for zc, sd in ((-49, 3), (49, 4)): shelves(X0, 532, zc, LV, seed=sd)
# the road at the bottom, with its lines
with W.set(solid=False): box((225, RD - 1.4, 0), (580, 1, 150), ROADM, bevel=0); [box((x, RD - .4, z), (7, .01, .3), M('plain', '#d9b23a', 1), bevel=0) for x in range(-20, 480, 14) for z in (-14, 14)]
for x in range(-20, 520, 26): hang(x, 46 + (x * 7 % 5), -12.5 if x // 26 % 2 else 12.5, x % 4 > 0, 40)
for x in range(-10, 520, 40): hang(x, 21, 13.5 if x // 40 % 2 else -13.5, True, 60)
def parcelbox(x, y, z, sx, h, sz, a=0, c='#c49a66', solid=True):
    with W.at(x, y, z, a): box((0, 0, 0), (sx, h, sz), M('cardboard', c, 1.6), bevel=.03, solid=solid); [W.quad((-.16, h + .006, sz / 2), (.16, h + .006, sz / 2), (.16, h + .006, -sz / 2), (-.16, h + .006, -sz / 2), M('plain', '#d8c39a', 1), solid=False) for _ in (0,)]; [W.quad((-.16, h * .55, q * (sz / 2 + .006)), (.16, h * .55, q * (sz / 2 + .006)), (.16, h, q * (sz / 2 + .006)), (-.16, h, q * (sz / 2 + .006)), M('plain', '#d8c39a', 1), solid=False) for q in (1,)]
def belt(id, x, y, z, a, L, v, w=4., legs=True, **k):
    """the frame of a moving belt. What is solid, and the belt itself, is made by the rules (src/places/hall_rules.js): L long, runs towards a"""
    E_('belt', x, y, z, a, id=id, size=[w, .5, L], v=v, **k)
    with W.at(x, y, z, a), W.set(solid=False):
        for s in (-1, 1): box((s * (w / 2 + .13), -.52, 0), (.24, .60, L), YEL.but(wear=.6, dirt=.2), bevel=.04); [box((s * (w / 2 + .13), -.40, -L / 2 + .8 + i * 2), (.27, .16, .5), DARK, bevel=.01) for i in range(int(L / 2))]
        box((0, -.62, 0), (w, .16, L), DARK, bevel=0)
        for s in (-1, 1): W.pipe([(-w / 2, -.25, s * (L / 2 - .02)), (w / 2, -.25, s * (L / 2 - .02))], .24, GRATE, 12)
    if legs:
        with W.at(x, y, z, a): [foot(sx * (w / 2 + .13), Z, -.4, RD - y, .2) for sx in (-1, 1) for Z in np.arange(-L / 2 + 1, L / 2, 9)]
def hatch(x, y, z, a, w=4.6, h=2.3):
    """where parcels come out of a wall: a frame, a lamp, strips of rubber"""
    with W.at(x, y, z, a):
        for s in (-1, 1): box((s * (w / 2 + .25), -.6, -.6), (.5, h + 1.1, 1.6), DARK, bevel=.04)
        box((0, h, -.6), (w, .9, 1.6), DARK, bevel=.04); box((0, -.6, -1.5), (w, h + .8, .2), DARK, bevel=0)
        with W.set(solid=False): [box((-w / 2 + (i + .5) * w / 9, .45, -.2), (w / 9 - .04, h - .45, .03), M('plain', '#3a4048', 1), bevel=0) for i in range(9)]; pic('hazard', 0, h + .2, min(w, 3), .3, out=.21, z=0); W.dome((0, h + .9, -.2), .16, .2, M('plain', '#ffb03a', 1, .8), 10, 4)

# ================================================================ A the dark room: a store of its own, big roots, chairs piled up
RY = 24.
for a_ in ((-9, 12.6, 16.6, .5, 0), (-9, 12.6, 16.6, .5, 1)): pass
box((-9, RY - .5, 0), (17, .5, 15), ROADM.but(tint='#7d8088'), bevel=0); PANL = M('corrugated', '#6f7f95', 3., wear=.4, dirt=.3)
box((-9, RY - .5, -7.6), (17, 13, .3), PANL); box((-9, RY - .5, 7.6), (17, 13, .3), PANL); box((-17.4, RY - .5, 0), (.3, 13, 15), PANL); box((-9, RY + 12.4, 0), (17, .3, 15.4), PANL)
for z, w in ((-4.95, 5.0), (4.95, 5.0)): box((-.6, Y0 - 6.5, z), (.3, 19, w), PANL)
box((-.6, Y0 - 6.5, 0), (.3, 6.5, 5.), PANL); box((-.6, Y0 + 4.2, 0), (.3, 8, 5.), PANL)
E_('door', -.6, Y0, 0, 90, id='hatch', w=4.9, h=4.2)
box((-3.9, Y0 - .4, 0), (6.4, .4, 14.9), GRATE, bevel=.03); [box((-6.9, RY, z), (.3, 5.6, .3), UPR) for z in (-6.9, 0, 6.9)]
q = np.random.RandomState(8)
for i in range(11): z = -6.6 + i * 1.3; dx = q.uniform(1.6, 4.4); W.pipe([(-17.2, RY + 7 + q.uniform(-1, 3), z), (-16.4 + .1 * dx, RY + 3.4 + q.uniform(-1, 1), z + q.uniform(-.4, .4)), (-16.6 + dx * .6, RY + 1.1, z + q.uniform(-.6, .6)), (-16.8 + dx, RY - .3, z + q.uniform(-1, 1))], [.75, .62, .46, .22], BARK.but(tint=np.clip(BARK.tint * q.uniform(.8, 1.1), 0, 1)), 11)
W.pipe([(-17, RY + 1.6, 4.4), (-14.5, RY + 1.25, 4.9), (-12.0, RY + .85, 5.4), (-10.2, RY + .1, 6.6)], [.8, .62, .50, .30], BARK, 13); box((-13.2, RY, 5), (3.0, 1.42, 2.6), BARK, bevel=.3)
parcelbox(-9.6, RY, 5.6, 2.6, 2.9, 2.6, 4); parcelbox(-9.3, RY, 2.2, 2.4, 4.4, 2.6, -5, '#b88d5c'); parcelbox(-11.6, RY, -5.4, 2.2, 1.6, 2., 12); parcelbox(-9.0, RY, -5.6, 1.8, 1.2, 1.8, -8, '#d2ab78')
with W.set(solid=False): [W.put('chair', x, y, z, a, 1.25) for x, y, z, a in ((-9.9, RY + 2.9, 6.2, 160), (-11.8, RY + 1.6, -5.4, 30), (-9.0, RY + 1.2, -5.6, 80), (-12.8, RY, -2.6, 100), (-13.2, RY, 1.4, 60))]
E_('start', -13.6, RY, 0, 90); E_('check', -13.6, RY, 0, 90, id='room', r=4); crates(-12.0, RY, -1.6, 20, (2, 1), 'wwm'); crates(-9.6, RY, -2.4, 70, (2,), 'ww'); E_('say', -9, RY, 0, id='h_dark', r=3.2); E_('say', -4, Y0, 0, id='h_bolt', r=3.0)
way(-14, 24, 0); way(-10, 27, 4); way(-4, 30, 0)
# ================================================================ B the shelf road
deck(-.4, 22, -7, 7, Y0); nose(-7, 7, 0, Y0, 0) if False else None
house(9, Y0, -4.4, 0, 8, 5, 5.6, CREAM, 'hip', TILE, 'door', 3, foot=.2, lit=.8); house(18, Y0, -4.4, 0, 6, 5, 3.6, MINT, 'flat', None, 'door', 5, foot=.2, lit=.8)
lamp(4.2, Y0, 6.2, 180); lamp(14, Y0, 6.2, 180); E_('check', 3, Y0, 2, 90, id='shelf', r=4); E_('say', 6, Y0, 2, id='h_road', r=5); E_('bell', 9.9, Y0, -1.8, 0, id='b1'); crates(20.2, Y0, 5.2, 10, (2, 1), 'wwm'); crates(13.2, Y0, 5.8, -8, (2,), 'ww'); laundry((13, Y0 + 5, -2), (22, Y0 + 5, 6), 1)
way(3, 30, 2); way(22, 30, 2)
# over a house: the porch, a box, the balcony, the roof
deck(27, 42, -6.5, 6.5, Y0); house(36, Y0, 0, 0, 11, 9, 5.2, ROSE, 'flat', None, 'door', 2, foot=.2, lit=.9)
parcelbox(28.7, Y0, -2.2, 2.2, 1.5, 2.4, 0); box((29.2, Y0 + 2.75, 1.5), (2.8, .25, 3.4), STONE, bevel=.05); [W.beam((30.4, Y0 + 1.6, z), (28.6, Y0 + 2.76, z), .16, .16, STONE) for z in (.2, 2.8)]; box((30.0, Y0, 4.8), (1.2, 4.1, 1.6), M('planks', '#6a8f7a', 1.4))
crates(38.8, Y0 + 5.2, 2.6, 30, (2, 1), 'wws'); crates(33.2, Y0 + 5.2, -3.0, 80, (2,), 'mw'); laundry((31, Y0 + 7.4, 4.1), (41, Y0 + 7.4, 4.1), 2); [W.pipe([(x, Y0 + 5, 4.1), (x, Y0 + 7.5, 4.1)], .05, IRON, 6, solid=False) for x in (31, 41)]
way(28, 31, 0); way(36, 35, 0)
# the first belt: safe, let into the shelf
deck(45, 64, -6.5, 6.5, Y0); belt('b1', 54.5, Y0 + .32, 1.2, 90, 15, 4.6, legs=False); house(50, Y0, -4.2, 0, 7, 4.4, 3.8, BUTTER, 'barrel', TILET, 'door', 7, foot=.2, lit=.9); E_('say', 47.4, Y0, 1.2, id='h_belt', r=3); crates(60.6, Y0, -4.6, 0, (3, 1), 'wwmw'); crates(47.5, Y0, 5.4, 0, (2,), 'aw'); lamp(62.4, Y0, 5.6, 180)
# the second runs out over nothing: run with it and jump
belt('b2', 74, Y0 + .32, 1.2, 90, 20, 6.2, w=4.4); deck(61, 65.5, -6.5, 6.5, Y0, legs=False); E_('say', 63.2, Y0, 1.2, id='h_jump', r=2.8); [hang(x, Y0 + 7, 1.2, True, 40) for x in (68, 84)]
way(47, 30, 1.2); way(84, 30, 1.2)
# ================================================================ C the bakery
def dressing(x, y, z):
    """a shop for lamps with a big window. Somebody tries things on in there"""
    VI, GO, IN = M('plaster', '#8f86b8', 3.2, dirt=.1), M('steel', '#eec06a', 1.), M('plaster', '#c9546a', 2.6); w, d, h = 8., 4.8, 3.6
    with W.at(x, y, z):
        box((0, -.2, 0), (w, .45, d), M('planks', '#8a5a3a', 1.4), bevel=.04); box((0, .25, -d / 2 + .12), (w, h, .24), IN); [box((s * (w / 2 - .12), .25, 0), (.24, h, d), IN) for s in (-1, 1)]; box((0, h + .25, 0), (w + .5, .35, d + .5), VI, bevel=.08); box((0, h + .6, d / 2 - .1), (w - 1, 1.0, .3), VI, bevel=.1)
        for s in (-1, 1): box((s * (w / 2 - .15), -.2, d / 2), (.5, h + .5, .5), VI, bevel=.08); box((s * 1.33, .7, d / 2), (.10, h - .45, .10), GO, bevel=.02, solid=False)
        box((0, .25, d / 2), (w - .6, .5, .34), VI, bevel=.05); box((0, h - .1, d / 2), (w - .6, .4, .34), VI, bevel=.05); text('LAMPS', (0, h + 1.12, d / 2 + .06), .62, M('plain', '#ffd58a', 1, .7))
        with W.set(show=False): box((0, .3, d / 2), (w - .5, h, .1), VI)
        with W.set(solid=False):
            W.lathe((0, .25, .4), [(0, 0), (1.05, 0), (1.05, .20), (.95, .26), (0, .26)], M('planks', '#d9a771', 1.2), 28); box((2.5, .25, -1.7), (1.5, 2.7, .14), GO, bevel=.04); W.quad((1.88, .4, -1.62), (3.12, .4, -1.62), (3.12, 2.8, -1.62), (1.88, 2.8, -1.62), M('steel', '#e8f2f6', 3.))
            box((-2.6, .25, -1.5), (2.2, .08, 1.0), GO); [W.pipe([(-3.4 + i * .8, .3, -1.5), (-3.4 + i * .8, 1.3 + .35 * (i % 2), -1.5)], .03, GO, 6) for i in range(3)]; [W.lathe((-3.4 + i * .8, 1.3 + .35 * (i % 2), -1.5), [(.34, 0), (.18, .32), (.17, .32), (.32, 0)], M('canvas', c, .7), 20) for i, c in enumerate(('#efd27a', '#7fb7c9', '#a9c98a'))]
            for s in (-1, 1): W.pipe([(s * 3.4, h, d / 2 - .4), (s * 3.55, 2, d / 2 - .35), (s * 3.2, .3, d / 2 - .4)], [.42, .16, .34], CLOTH('#b8324a'), 9)
            W.dome((0, h + .1, .6), .28, -.2, M('plain', '#ffe2b0', 1, 1.), 12, 4)
        W.light(0, h - .6, .8, '#ffdcae', 2.4); W.light(-2.4, h - .8, .2, '#ffdcae', 1.2)
deck(97.5, 128, -7, 7, Y0 - .6); YB = Y0 - .6; nose(-7, 7, 0, YB) if False else None
_shop[0] = 1; house(107, YB, -4.0, 0, 11, 5.6, 4.6, '#f3d3a0', 'hip', TILE, 'shop', 11, foot=.2, lit=1.); E_('npc', 107, YB, .3, 0, id='baker'); E_('check', 100.5, YB, 1.5, 90, id='bakery', r=4.5); E_('say', 107, YB, 2, id='h_bake', r=4.4); lamp(101, YB, 6.2, 180); lamp(113, YB, 6.2, 180)
dressing(120.5, YB, -4.4); crates(116, YB, 6, 0, (2, 1), 'wmw'); crates(103.4, YB, 6.0, 0, (2,), 'sa'); E_('say', 120, YB, 1.5, id='h_glass', r=4)
way(100, 30, 1.5); way(128, 30, 1)
# against him, and parcels on it
belt('b3', 140.5, YB + .32, .6, -90, 25, 3.3, w=5., boxes=8.4); E_('say', 126.4, YB, .6, id='h_against', r=2.6); hatch(155.0, YB + .32, .6, -90, 5.4, 2.4) if False else None; [hang(x, Y0 + 7, .6, x % 2 > 0, 40) for x in (134, 147)]
way(153, 30, 0)
# ================================================================ D the crossing: a floor between two shelves that roll
CX = 171.; deck(153, 189, -13.5, 13.5, YB, seed=3)
E_('zone', CX, YB, 0, id='cross', size=[16.6, 9, 12.6], door='bar2', music='fight'); E_('squeeze', CX, YB, 0, 0, id='cross', w=33, h=13, d=12, wide=13.2, narrow=5.2)
for x in (156.5, 185.5): lamp(x, YB, -11.6, 0); lamp(x, YB, 11.6, 180)
crates(159, YB, -8.6, 30, (2, 1), 'waw'); crates(183, YB, 8.6, 30, (2, 1), 'wsw'); crates(171, YB, 9.6, 0, (3, 1), 'wbaw'); crates(172, YB, -9.8, 0, (3,), 'mbw'); crates(161, YB, 9.4, 60, (2,), 'aw')
for w_, L in enumerate(([('packer', 178, -5), ('packer', 181, 0), ('packer', 178, 5), ('mover', 184, -3), ('mover', 184, 4)], [('packer', 164, -2), ('packer', 164, 2), ('packer', 180, -2), ('packer', 180, 2), ('mover', 184, 0), ('packer', 158, 0)], [('lifter', 183, 0), ('drone', 165, -8), ('drone', 165, 8), ('mover', 180, 9), ('mover', 180, -9)])): [foe(t, x, YB, z, -90, 'cross', w_) for t, x, z in L]
# the gate behind it
for s in (-1, 1): box((189.2, YB - .5, s * 5.2), (.7, 6.4, 1.), DARK, bevel=.05); box((189.2, YB - .5, s * 9.6), (.24, 3.2, 7.8), PANL)
box((189.2, YB + 4.7, 0), (.8, 1.1, 11.4), DARK, bevel=.05); E_('door', 189.2, YB, 0, 90, id='bar2', w=9.4, h=4.6)
way(171, 30, 0); way(189, 30, 0)
# ================================================================ E Nan, and the rail through the shelves
deck(189.5, 206, -6.5, 6.5, YB); E_('vendor', 196, YB, -5.4, 0, id='hall'); E_('check', 195, YB, 0, 90, id='cross', r=5.5); lamp(200, YB, 5.6, 180); crates(193.4, YB, 5.6, 0, (2, 1), 'wwm'); E_('say', 203, YB, 0, id='h_rail', r=3); parcelbox(205.2, YB, -5.2, 1.4, 1.2, 2); parcelbox(205.2, YB, 5.2, 1.4, 1.2, 2)
_u = np.linspace(0, 1, 30); RAIL = [[round(float(206.6 + 84 * u), 2), round(float(YB + 1.0 - (YB + 1. - YS - 2.6) * (3 * u * u - 2 * u ** 3) + 1.2 * sin(u * 17)), 2), round(float(-25 * (sin(u * pi) ** 1.5) + 3.5 * sin(u * 12) * sin(u * pi)), 2)] for u in _u]; E_('rail', pts=RAIL, id='hooks')
with W.set(solid=False):
    W.pipe([(x, y - .06, z) for x, y, z in RAIL], .075, STEEL, 9)
    for (x, y, z), (x2, y2, z2) in list(zip(RAIL, RAIL[1:]))[1:-1:2]: a_ = math.atan2(x2 - x, z2 - z); px, pz = x + cos(a_) * .9, z - sin(a_) * .9; W.pipe([(x, y - .08, z), (px, y - .5, pz), (px + cos(a_) * .5, y + 1.6, pz - sin(a_) * .5), (px + cos(a_) * .5, y + 22, pz - sin(a_) * .5)], .045, BEAM, 6)
for x, y, z in RAIL[2:-2:3]: way(x, y, z)
# ================================================================ F the sorting floor
SX = 318.
with W.set(show=False): box((SX - 6, YS - 1, 0), (57, 1, 33), ROADM, bevel=0)
TILES_ = M('concrete', '#9aa3ad', 3.4, wear=.3, dirt=.2)
with W.set(solid=False): [box((x, YS - 1, z), (5.62, 1, 5.44), TILES_.but(tint=np.clip(TILES_.tint * HR.uniform(.9, 1.06), 0, 1)), bevel=.03) for x in np.arange(SX - 31.6, SX + 23, 5.7) for z in np.arange(-13.7, 14, 5.5)]
[foot(x, z, YS - 1, RD, 1.0) for x in (292, 316, 338) for z in (-14, 14)]
for s in (-1, 1): box((SX - 6, YS - .5, s * 16.8), (57, 6.2, .5), PANL)
E_('check', 292.4, YS, 0, 90, id='sort', r=5.0); E_('zone', SX, YS, 0, id='sort', size=[17.6, 9, 15.2], music='fight'); E_('say', 294, YS, 0, id='h_sort', r=4)
for i, (x, v) in enumerate(((307., 4.), (316., -4.6), (325., 4.2))): belt(f's{i}', x, YS + .32, 0, 0, 31, v, legs=False, flip='sort', boxes=15.5); [hatch(x, YS + .32, s * 16.4, 0 if s < 0 else 180, 4.5, 2.2) for s in (-1, 1)]
crates(312, YS, -11, 0, (2, 1), 'waw'); crates(311.4, YS, 11, 0, (2, 1), 'wsb'); crates(320.6, YS, 11.6, 0, (3,), 'waw'); crates(320.4, YS, -11.6, 0, (3, 1), 'mwbw'); crates(331, YS, 12, 0, (2, 1), 'wwa'); crates(299, YS, -12, 0, (3,), 'wmw'); crates(299, YS, 12, 0, (2,), 'sw')
for w_, L in enumerate(([('sticker', 311.6, -4), ('sticker', 320.5, 5), ('mover', 331, -4), ('mover', 331, 5), ('packer', 321, -3)], [('sticker', 312, 8), ('sticker', 320.6, -8), ('sticker', 332, 0), ('drone', 312, 0), ('drone', 322, 0), ('packer', 330, 8), ('packer', 330, -8)], [('lifter', 332, 0), ('sticker', 311.6, -8), ('sticker', 311.6, 8), ('mover', 321, 0), ('packer', 302, -6), ('packer', 302, 6)])): [foe(t, x, YS, z, -90, 'sort', w_) for t, x, z in L]
for x in (296, 312, 320.6, 332): hang(x, YS + 9, -6 if x > 312 else 6, x > 300, 50)
way(296, 12, 0); way(316, 12, 0); way(338, 12, 0)
# the way on: a tunnel with a belt that will not have him, until the bolt has turned it round
for s in (-1, 1): box((340.9, YS - .5, s * 9.7), (.6, 9.5, 14.2), PANL); box((354, YS - .6, s * 2.72), (26, 4.2, .24), PANL)
box((340.9, YS + 3.5, 0), (.6, 5.5, 5.4), PANL); box((354, YS + 3.2, 0), (26, .3, 5.6), DARK); [W.lathe((344 + i * 5, YS + 3.12, 0), [(0, -.02), (.3, 0), (.3, .06)], LAMPC, 12, solid=False) for i in range(5)]; [W.light(344 + i * 5, YS + 2.7, 0, '#cfe2ff', .6) for i in range(5)]
belt('b4', 354.5, YS + .32, 0, -90, 28, 9.2, w=4.8, flip='sort'); E_('say', 336.6, YS, 0, id='h_turn', r=2.8)
way(354, 12, 0); way(369, 12, 0)
# ================================================================ G up past the lighthouse
YG = 14.; deck(384, 400, -6.5, 6.5, YG); E_('check', 387, YG, 0, 90, id='climb', r=5); crates(388, YG, -5.4, 0, (2, 1), 'was'); crates(388, YG, 5.4, 0, (3,), 'wwm'); house(396.4, YG, -3.4, 0, 6, 5, 3.4, SKYB, 'flat', None, 'door', 21, foot=.2, lit=.9)
parcelbox(397.4, YG, 2.4, 2.6, 1.7, 2.6); deck(398.6, 402.4, 3.4, 8.2, YG + 3.3); parcelbox(393.8, YG, .4, 1.8, 1.6, 1.8, 10) if False else None
deck(393, 399, -6.4, -.6, YG + 5.0, legs=False) if False else None; deck(403.4, 408.6, -1.6, 6.2, YG + 4.9)
for x, y in ((417, 29.5), (429, 31.5)): E_('hook', x, y, 1.5, len=6.5, id='l%d' % x)
E_('say', 406, YG + 4.9, 2, id='h_lamps', r=3); deck(437.6, 447, -5, 6, YG + 7.6); crates(445.6, YG + 7.6, -3.6, 80, (2, 1), 'wwm')
way(387, 14, 0); way(400, 17, 4); way(406, 19, 2); way(424, 22, 1.5); way(442, 22, 1)
LX, LZ = 424., -15.
with W.set(solid=False):
    for i in range(6): y0, y1 = 1.8 + i * 4.2, 1.8 + (i + 1) * 4.2; rd_ = lambda h: 4.2 - h * .068; W.lathe((LX, RD, LZ), [(rd_(y0), y0), (rd_(y1), y1)], M('plaster', '#d9482f' if i % 2 else '#f2ead8', 3.0, wear=.45, dirt=.12), 40); W.lathe((LX, RD, LZ), [(rd_(y1), y1 - .1), (rd_(y1) + .1, y1 - .06), (rd_(y1) + .1, y1 + .06), (rd_(y1), y1 + .1)], STONE, 40)
    T_ = RD + 27.; W.lathe((LX, RD - .4, LZ), [(5.2, 0), (5.2, 1.4), (4.5, 1.9), (4.5, 2.3)], ASH, 40); W.lathe((LX, T_, LZ), [(2.35, -.3), (2.75, .3), (3.6, .7), (3.68, .96), (1.9, 1.)], STONE, 40); W.lathe((LX, T_ + 1.95, LZ), [(.25, 0), (.72, .55), (.76, .9), (.55, 1.6), (.25, 1.8)], M('plain', '#ffe2a0', 1, 1.), 20); W.lathe((LX, T_ + 3.9, LZ), [(1.7, -.1), (2.32, .05), (2.1, .26), (1.25, 1.05), (.34, 1.56), (.06, 2.9), (0, 3.3)], M('steel', '#6fa391', 1.4, dirt=.3), 32); [W.pipe([(LX + cos(t) * 3.45, T_ + h, LZ + sin(t) * 3.45) for t in np.linspace(0, 2 * pi, 41)], .04, BRZ, 5, ends=False) for h in (1.95, 1.5)]
    for i in range(12): t = i * pi / 6; W.pipe([(LX + cos(t) * 3.45, T_ + .9, LZ + sin(t) * 3.45), (LX + cos(t) * 3.45, T_ + 1.95, LZ + sin(t) * 3.45)], .03, IRN, 5); W.beam((LX + cos(t) * 1.8, T_ + 1, LZ + sin(t) * 1.8), (LX + cos(t) * 1.8, T_ + 4, LZ + sin(t) * 1.8), .07, .07, BRZ)
W.light(LX, T_ + 2.6, LZ + 4.6, '#ffdf9a', 2.4); W.light(LX, T_ + 2.6, LZ - 4.6, '#ffdf9a', 2.4)
# from shelf to shelf, up to the high one
deck(449.4, 453.4, 1.0, 5.6, YG + 9.3); deck(455.4, 459.4, -3.6, 1.6, YG + 11.0); deck(461.2, 465.4, .8, 5.6, YG + 12.7); deck(467, 473.4, -3.4, 4.4, YG + 14.4); E_('say', 470, YG + 14.4, 0, id='h_up', r=3)
E_('hook', 482, 38.6, .5, len=6.5, id='l482'); 
way(452, 23, 3); way(463, 27, 2); way(470, 28.4, 0); way(482, 31, 0)
# ================================================================ H the high shelf: the van, the bolt that lets it down
deck(490.4, 497.6, -6.5, 6.5, YG + 16.2 + .8 - 1.); YV = YG + 16.
E_('check', 492.6, YV, 0, 90, id='high', r=4); E_('say', 494.6, YV, 0, id='h_van', r=3.6); crates(492.4, YV, 5.2, 0, (2, 1), 'was'); crates(492.4, YV, -5.4, 0, (3, 1), 'aawm')
E_('lift', 504, YV, 0, id='van', size=[12.4, .5, 11], to=[0, RD + .3 - YV, 0], bob=0, sway=[0, 0, 0], T=9); E_('van', 506.4, YV, 2.6, 60)
with W.set(solid=False):
    for x in (497.9, 510.1):
        for z in (-5.7, 5.7): box((x, RD, z), (.34, YV + 6 - RD, .34), UPR, bevel=.03); box((x, YV + 6, 0), (.4, .5, 11.8), BEAM)
    for z in (-5.7, 5.7): box((504, YV + 6, z), (12.4, .5, .4), BEAM)
way(494, 30, 0); way(504, 30, 0); way(504, 4, 0)
# ================================================================ I the ground before the round door
BX = 532.; box((523, RD - 1, 0), (62, 1, 70), ROADM.but(tint='#a2a7ae'), bevel=0)
E_('check', 512.6, RD, 0, 90, id='door', r=4.5); E_('zone', BX, RD, 0, id='door', size=[17.4, 14, 17.4], round=1, boss=1, music='boss')
with W.set(solid=False): [box((BX + cos(t) * 17.2, RD, sin2 * 17.2), (.1, .012, 1.6), M('plain', '#e0b53a', 1), a=-math.degrees(t), bevel=0) for t in np.arange(0, 6.28, .16) for sin2 in (sin(t),)]
# the wall, and in it the door
WX, DR = 551.5, 21.
def end_wall():
    n = 44; m = PANL.but(scale=4., tint='#5d6b80'); ring_ = [(0 + sin(t) * DR, RD + DR - 1.2 + cos(t) * DR) for t in np.linspace(0, 2 * pi, n + 1)]
    for (z0, y0), (z1, y1) in zip(ring_, ring_[1:]):
        o = lambda z, y: (lambda k: (z * k, RD + DR - 1.2 + (y - RD - DR + 1.2) * k))(3.6); a_, b_ = o(z0, y0), o(z1, y1); W.quad((WX, y1, z1), (WX, y0, z0), (WX, a_[1], a_[0]), (WX, b_[1], b_[0]), m); W.quad((WX, y0, z0), (WX, y1, z1), (WX, b_[1], b_[0]), (WX, a_[1], a_[0]), m)
    for r0, r1, x_, m_ in ((DR - .2, DR + 1.8, -.7, BEAM), (DR + 1.8, DR + 2.6, -.4, DARK)):
        for i in range(n):
            t0, t1 = i / n * 2 * pi, (i + 1) / n * 2 * pi; p = lambda t, r_: (WX + x_, RD + DR - 1.2 + cos(t) * r_, sin(t) * r_)
            if p(t0, r1)[1] < RD - 1.5: continue
            W.quad(p(t0, r1), p(t1, r1), p(t1, r0), p(t0, r0), m_); q0, q1 = p(t0, r0), p(t1, r0); W.quad(q0, q1, (WX + 1, q1[1], q1[2]), (WX + 1, q0[1], q0[2]), m_)
end_wall()
E_('things', 0, 0, 0, door=[WX - .2, RD + DR - 1.2, DR])
with W.set(show=False): box((WX + .4, RD, 0), (.8, 40, 70), PANL); [box((523, RD, s * 24), (62, 14, 1), PANL) for s in (-1, 1)]; box((492, RD, 0), (.6, 14, 50), PANL)
[container(520 + i * 7, RD, s * 21.5, 0 if i % 2 else 180, c) for s in (-1, 1) for i, c in enumerate(('#c9583e', '#3b6fd6', '#4f9f94', '#d98a3a'))]; [container(523 + i * 7, RD + 2.5, s * 21.7, 180, c) for s in (-1, 1) for i, c in enumerate(('#7d6fae', '#c9583e', '#3b6fd6'))]
[hang(x, RD + 12, z, False, 50, 1.4) for x, z in ((520, -10), (520, 10), (540, -11), (540, 11), (530, 0))]
way(512, 4, 0); way(532, 4, 0); way(546, 6, 0)

RT = np.array(ROUTE, float)
def near(c):
    d = np.full(len(c), 1e9)
    for a, b in zip(RT, RT[1:]): e = b - a; t = np.clip(((c - a) @ e) / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm((c - a - t[:, None] * e) * [1, .8, 1], axis=1))
    d = np.minimum(d, np.maximum(0, np.hypot(c[:, 0] - BX, c[:, 2]) - 17) + np.maximum(0, c[:, 1] - 14) * .6); return np.maximum(d - 8, 0)
if __name__ == '__main__':
    quick = 'quick' in sys.argv; E_('walls', w=[[round(float(v), 2) for v in x] for x in WALLS]); LIGHT = dict(az=200, el=72, sun=[.6, .8, 1.], sunI=.35, sky=[.16, .22, .34], glow=(3., 2.6, 2.))
    from PIL import Image
    Image.fromarray(np.zeros((64, 64), np.uint8)).save('public/hall_sea.png')
    W.finish('hall', fine=1.8 if quick else 1.5, coarse=14 if quick else 9., near=near, rays=16 if quick else 128, light=LIGHT, probe=((-20, 1, -20), (556, 49, 20), 8. if quick else 4.))
