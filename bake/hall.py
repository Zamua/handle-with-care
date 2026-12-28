"""Stowe Self Storage: a hall with a weather of its own, steel shelves out of sight, a house on every one of them. python3 bake/hall.py [quick] -> public/hall.bin
x to the east is the way through, z towards the south, y up, the road at the bottom is at RD. The way goes: dark room, street on the shelf, rail, the square before the round door. From there in any order: parcel works (north), houses on houses (south), lighthouse (west)."""
import sys, os
from worldkit import *
# the small things of the town (lamps, crates, houses, letters) are at the top of quay.py
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quay.py')).read().split('# ================================================================ the ground')[0])
cos, sin, pi = math.cos, math.sin, math.pi; HR = np.random.RandomState(4118)
RD, Y0, YS, YH = 4., 30., 12., 34.      # the road, the shelf road, the sorting floor, the high shelf
UPR, BEAM, DECK, GRATE = M('panel', '#35507f', 2.6, wear=.5, dirt=.2), M('panel', '#e07a2a', 2.6, wear=.55, dirt=.15), M('planks', '#c2a27c', 2.2, wear=.4, dirt=.2), M('steel', '#8b95a3', 1.6, dirt=.3)
DARK, BELT, ROADM = M('panel', '#26303f', 2.6, wear=.4, dirt=.3), M('plain', '#22262c', 1.), M('concrete', '#8f959d', 5., dirt=.25)
BARK, LAMPW, LAMPC = M('bark', '#b08a68', 2.4), M('plain', '#ffd9a0', 1, .8), M('plain', '#dcecff', 1, .85)
ROUTE = []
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
X0 = 126.
LV = [RD + .4 + BH * i for i in range(6)]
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

TILES_ = M('concrete', '#9aa3ad', 3.4, wear=.3, dirt=.2)
# ---- the plan: the dark room and the street lie in the west, high up. A rail comes down to the square before the round door, and from there three ways go off, each to one of the bolts that hold the door
SH, HUBX, ZN = 372., 500., 35.
row_ = lambda zc, xs, sd, x0=X0, x1=546., lv=LV: shelves(x0, x1, zc, lv, lambda x, y: any(a - 7 < x < b + 7 for a, b in xs), sd)
with W.set(solid=False):
    row_(-25, [(292, 560)], 1); row_(25, [(292, 560)], 2); row_(-49, [(292, 446)], 3, x1=476., lv=LV[3:]); row_(49, [(292, 416), (468, 530)], 4, x1=532., lv=LV[1:]); row_(-49, [(292, 560)], 3); row_(49, [(292, 560)], 4)
    row_(-118, [], 5, 126., 560.); row_(118, [], 6, 126., 560.); [row_(z_, [(292, 560)], 8 + i, 126., 300.) for i, z_ in enumerate((-70, -94, 70, 94))]
# the road at the bottom
with W.set(solid=False): box((95, RD - 1.4, 0), (400, 1, 270), ROADM, bevel=0); [box((x, RD - .4, z), (7, .01, .3), M('plain', '#d9b23a', 1), bevel=0) for x in range(-20, 290, 14) for z in (-14, 14)]
for x in range(200, 440, 40): hang(x, 46 + (x * 7 % 5), -12.5 if x // 40 % 2 else 12.5, x % 4 > 0, 40)
def slab(x0, x1, z0, z1, y=RD, m=None): box(((x0 + x1) / 2, y - 1, (z0 + z1) / 2), (x1 - x0, 1, z1 - z0), m or ROADM.but(tint='#747d88'), bevel=0)
def climbhouse(x, y, z, c, roof='flat', seed=2, lit=.9):
    """a house one gets on to from its left side: a box, the balcony, a cupboard, the roof"""
    house(x, y, z, 0, 11, 9, 5.2, c, roof, None, 'door', seed, foot=.2, lit=lit); parcelbox(x - 7.3, y, z - 2.2, 2.2, 1.5, 2.4, 0); box((x - 6.8, y + 2.75, z + 1.5), (2.8, .25, 3.4), STONE, bevel=.05); [W.beam((x - 5.6, y + 1.6, z + d), (x - 7.4, y + 2.76, z + d), .16, .16, STONE) for d in (.2, 2.8)]; box((x - 6., y, z + 4.8), (1.2, 4.1, 1.6), M('planks', '#6a8f7a', 1.4))
def wires(x0, x1, z0, z1, y, L=30):
    with W.set(solid=False): [W.pipe([(x, y - .3, z), (x, y + L, z)], .05, DARK, 5, ends=False) for x in (x0 + .2, x1 - .2) for z in (z0 + .2, z1 - .2)]
COL3 = dict(PARCELS='#f0b52e', HOUSES='#e2664c', LIGHTHOUSE='#4aa3d8')
def gate(x, z, a, n):
    """the way into one of the three wings: a frame in its own colour with a big sign, and an arrow on the floor before it"""
    c = COL3[n]; P = M('panel', c, 2.6, wear=.4, dirt=.15)
    with W.at(x, RD, z, a):
        for s in (-1, 1): box((s * 5.6, 0, 0), (1.3, 7.2, 1.5), P, bevel=.08); box((s * 5.6, 0, 0), (1.7, .7, 1.9), DARK, bevel=.05)
        box((0, 7.2, 0), (13.4, 2.4, 1.5), P, bevel=.1); box((0, 7.5, .72), (12, 1.8, .16), DARK, bevel=.04); text(n, (0, 8.4, .82), 1.15, M('plain', '#fff0c8', 1, .9)); W.light(0, 6.4, 1.6, c, 2.2)
def lane(n, *P):
    """a painted line on the floor, with arrows, in the colour of its gate"""
    m = M('plain', COL3[n], 1.)
    with W.set(solid=False):
        for (x0, z0), (x1, z1) in zip(P, P[1:]):
            L = math.hypot(x1 - x0, z1 - z0); a_ = math.degrees(math.atan2(x1 - x0, z1 - z0))
            with W.at((x0 + x1) / 2, RD + .008, (z0 + z1) / 2, a_):
                up = np.tile(V(0, 1, 0), (6, 1)); [W.mesh([(s * 2.4 - .16, 0, -L / 2), (s * 2.4 + .16, 0, -L / 2), (s * 2.4 + .16, 0, L / 2), (s * 2.4 - .16, 0, L / 2)], [[0, 2, 1], [0, 3, 2]], [(0, 0)] * 4, m, n=up[:4]) for s in (-1, 1)]
                for i in range(int(L / 7)): q = -L / 2 + 3.5 + i * 7; W.mesh([(-.9, 0, q - .8), (0, 0, q + .1), (.9, 0, q - .8), (.9, 0, q), (0, 0, q + .9), (-.9, 0, q)], [[0, 4, 1], [0, 5, 4], [1, 4, 3], [1, 3, 2]], [(0, 0)] * 6, m, n=up)
def trolley(x, z, a, k, y=RD, s=.8):
    """a house on wheels, waiting for its turn"""
    with W.at(x, y, z, a):
        box((0, .45, 0), (10, .4, 8), M('planks', '#8f6a45', 2.), bevel=.04); [box((0, .35, q * 4), (10, .6, .16), YEL.but(wear=.5), bevel=.03) for q in (-1, 1)]; [W.lathe((u, .42, q * 3.6), [(0, 0), (.42, 0), (.42, .3), (0, .32)], M('plain', '#1f2328', 1), 16, R=rot(90, 0, 0), solid=False) for u in (-3.6, 3.6) for q in (-1, 1)]
        W.put(f'far{k}', 0, .85, 0, 0, s)
    with W.at(x, y, z, a), W.set(show=False): box((0, 0, 0), (8.6 * s, 6 * s + .8, 7.4 * s), PANL)
def pallet(x, z, a=0, n=5, y=RD):
    """parcels stacked on a pallet"""
    q = np.random.RandomState(int(x * 7 + z * 3) % 9999)
    with W.at(x, y, z, a): box((0, 0, 0), (2.6, .22, 2.6), WOODD, bevel=.02); [parcelbox(u * .64, .22 + (i // 4) * .95, v * .64, 1.2, .94, 1.2, q.uniform(-6, 6), ('#c49a66', '#d8b27c', '#b58754')[i % 3]) for i, (u, v) in enumerate([(-1, -1), (1, -1), (-1, 1), (1, 1)] * 3) if i < n]
def way(*p): ROUTE.append(W.world(*p))
RAILS = []
def rail_(id, P):
    """a rail through the given places. hang_rails gives it its arms once everything else stands"""
    from scipy.interpolate import CubicSpline
    P = np.array(P, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(12, int(t[-1] / 3)); Q = [[round(float(v), 2) for v in q] for q in CubicSpline(t, P)(np.linspace(0, t[-1], n))]; RAILS.append((E_('rail', pts=[[round(float(v), 2) for v in W.world(*q)] for q in Q], id=id), [W.world(*q) for q in Q]))
    with W.set(solid=False):
        W.pipe([(x, y - .06, z) for x, y, z in Q], .085, M('plain', '#ffc23a', 1, .35), 9); [W.dome((x, y - .3, z), .11, -.12, M('plain', '#ffe2a0', 1, 1.), 8, 3) for x, y, z in Q[1:-1:2]]
    [way(*q) for q in Q[2:-2:3]]
def hang_rails():
    """every rail hangs from rods. A rod ends at the first thing over it, on the side where it goes through nothing, and there is none where neither side is free"""
    A = np.concatenate([p['v'][p['t']] for p in W.P if p['solid'] or p['show'] and not p['group'].startswith('own:')])
    def hit(o, e, T):
        o, e = np.array(o, float), np.array(e, float); d = e - o; a, b = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; h = np.cross(d, b); det = (a * h).sum(1); ok = abs(det) > 1e-9; f = 1 / np.where(ok, det, 1); s_ = o - T[:, 0]; u = f * (s_ * h).sum(1); q = np.cross(s_, a); v_ = f * (q @ d); t = f * (b * q).sum(1); t = t[ok & (u >= 0) & (v_ >= 0) & (u + v_ <= 1) & (t >= 0) & (t <= 1)]; return float(t.min()) if len(t) else None
    for e, Q in RAILS:
        Q = np.array(Q); e['rods'] = []; lo, hi = A.min(1), A.max(1)
        for i in range(1, len(Q) - 2, 2):
            (x, y, z), d = Q[i], Q[i + 1] - Q[i]; a_ = math.atan2(d[0], d[2]); T = A[(lo[:, 0] < x + 2) & (hi[:, 0] > x - 2) & (lo[:, 2] < z + 2) & (hi[:, 2] > z - 2) & (hi[:, 1] > y - 1) & (lo[:, 1] < y + 23)]; T = T[~(np.linalg.norm(T - Q[i], axis=2) < .6).all(1)]
            for s in (1, -1):
                c, n = cos(a_) * s, -sin(a_) * s; P = [(x + c * .14, y - .12, z + n * .14), (x + c * .9, y - .5, z + n * .9), (x + c * 1.4, y + 1.6, z + n * 1.4)]; top = (P[2][0], y + 22, P[2][2])
                if any(hit(p, q, T) is not None for p, q in zip(P, P[1:])) or any(hit((x + c * 1.4 + u, y + 1.6, z + n * 1.4 + w), (x + c * 1.4 + u, y + 5, z + n * 1.4 + w), T) is not None for u, w in ((0, 0), (.25, 0), (-.25, 0), (0, .25), (0, -.25))): continue
                k = hit(P[2], top, T); P.append(top if k is None else (top[0], P[2][1] + (top[1] - P[2][1]) * k, top[2])); break
            else: continue
            e['rods'].append([[round(float(v), 2) for v in p] for p in P]); W.pipe([(x, y - .08, z), *P], .045, BEAM, 6, solid=False)
def mouth(x, y, z, a, w=5.6, h=1.9, D=3.):
    """the machine parcels come out of: a lamp on it, rubber strips before the hole, and room to stand on top"""
    with W.at(x, y, z, a):
        box((0, -.6, -D / 2), (w + .8, h + .6, D), YEL.but(wear=.6, dirt=.2), bevel=.08); box((0, h, -D / 2), (w + 1.1, .3, D + .3), DARK, bevel=.05)
        with W.set(solid=False): W.quad((-w / 2, 0, .012), (w / 2, 0, .012), (w / 2, h - .15, .012), (-w / 2, h - .15, .012), M('plain', '#0c1016', 1)); [box((-w / 2 + (i + .5) * w / 9, .3, .06), (w / 9 - .05, h - .45, .03), M('plain', '#3a4048', 1), bevel=0) for i in range(9)]; [W.pipe([(s * (w / 2 - .6), h + .3, -D + .5), (s * (w / 2 - .6), h + 9, -D + .5)], .34, GRATE, 14) for s in (-1, 1)]; W.dome((w / 2 + .1, h + .3, -.3), .2, .26, M('plain', '#ffb03a', 1, .9), 12, 5)
def bin_(x, y, z, a, w=6.4, D=3.4):
    """what falls off the end of a belt lands in here"""
    with W.at(x, y, z, a), W.set(solid=False):
        for s in (-1, 1): box((s * w / 2, 0, 0), (.16, 2.4, D), YEL.but(wear=.6)); box((0, 0, s * D / 2), (w, 2.4, .16), YEL.but(wear=.6))
        q = np.random.RandomState(3); [parcelbox(q.uniform(-w / 2 + .9, w / 2 - .9), .2 + .5 * (i % 3), q.uniform(-D / 2 + .7, D / 2 - .7), 1.3, .9, 1.1, q.uniform(0, 90), solid=False) for i in range(9)]

# ================================================================ A the dark room: a store of its own, big roots, chairs piled up
RY = 24.
SHIFT = W.at(SH, 0, 0); SHIFT.__enter__()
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
E_('start', -13.6, RY, 0, 90); E_('check', -13.6, RY, 0, 90, id='room', r=4); crates(-12.0, RY, -1.6, 20, (2, 1), 'wwm'); crates(-9.6, RY, -2.4, 70, (2,), 'ww'); E_('say', -9, RY, 0, id='h_dark', r=3.2); E_('valve', -3.7, Y0 + .02, -4.4, 60, id='hatch', opens='hatch', to=W.world(-.6, 0, 0)[::2])
way(-14, 24, 0); way(-10, 27, 4); way(-4, 30, 0)

# ================================================================ B the street on the shelf
deck(-.4, 22, -7, 7, Y0, legs=False); wires(0, 22, -7, 7, Y0)
house(9, Y0, -4.4, 0, 8, 5, 5.6, CREAM, 'hip', TILE, 'door', 3, foot=.2, lit=.8); house(18, Y0, -4.4, 0, 6, 5, 3.6, MINT, 'flat', None, 'door', 5, foot=.2, lit=.8)
lamp(4.2, Y0, 6.2, 180); lamp(14, Y0, 6.2, 180); E_('check', 3, Y0, 2, 90, id='shelf', r=4); E_('say', 8, Y0, 2, id='h_road', r=6); E_('bell', 9.9, Y0, -1.8, 0, id='b1'); crates(20.2, Y0, 5.2, 10, (2, 1), 'wwm'); laundry((13, Y0 + 5, -2), (22, Y0 + 5, 6), 1)
way(3, 30, 2); way(22, 30, 2)
deck(27, 42, -6.5, 6.5, Y0, legs=False); wires(27, 42, -6.5, 6.5, Y0); climbhouse(36, Y0, 0, ROSE)
crates(38.8, Y0 + 5.2, 2.6, 30, (2, 1), 'wws'); laundry((31, Y0 + 7.4, 4.1), (41, Y0 + 7.4, 4.1), 2); [W.pipe([(x, Y0 + 5, 4.1), (x, Y0 + 7.5, 4.1)], .05, IRON, 6, solid=False) for x in (31, 41)]
way(28, 31, 0); way(36, 35, 0)
# beside it, for whoever looks round the corner
deck(29, 37, 11, 18, Y0 + 2.2, legs=False); wires(29, 37, 11, 18, Y0 + 2.2); house(33, Y0 + 2.2, 15.4, 180, 5.6, 4, 3.2, MINT, 'barrel', TILET, 'door', 17, foot=.2, lit=.8); E_('lost', 35.6, Y0 + 2.2, 12.4, id='h_skate'); crates(30.4, Y0 + 2.2, 12.6, 0, (2,), 'mw'); way(33, 32, 12)
# the bakery, at the end of the street
deck(46, 68, -7, 7, Y0, legs=False); wires(46, 68, -7, 7, Y0); _shop[0] = 1; house(57, Y0, -4.0, 0, 11, 5.6, 4.6, '#f3d3a0', 'hip', TILE, 'shop', 11, foot=.2, lit=1.); E_('npc', 57, Y0, .3, 0, id='baker'); E_('check', 50, Y0, 1.5, 90, id='bakery', r=4.5); E_('say', 57, Y0, 2, id='h_bake', r=4.4); lamp(51, Y0, 6.2, 180); lamp(63, Y0, 6.2, 180); crates(66, Y0, 5.4, 0, (2, 1), 'wmw')
way(47, 30, 1.2); way(66, 30, 0)
SHIFT.__exit__()
rail_('down', [(436, Y0 + 1, 0), (441.4, Y0 + 1, 0), (447.5, 30.5, -.6), (454, 28.4, -6.5), (459, 25.4, -15), (467, 20.6, -22), (478, 14, -21), (486, 8.6, -14), (488, 5.8, -4), (487, 5.2, 2)])
# ================================================================ C the square before the round door
YV, BX = 30., 532.
slab(446, 554, -35, 35); E_('check', 478, RD, 4, 90, id='square', r=9); E_('zone', BX, RD, 0, id='door', size=[17.4, 14, 17.4], round=1, boss=1, music='boss')
with W.set(solid=False): [box((BX + cos(t) * 17.2, RD, sin(t) * 17.2), (.1, .012, 1.6), M('plain', '#e0b53a', 1), a=-math.degrees(t), bevel=0) for t in np.arange(0, 6.28, .16)]
WX, DR = 551.5, 21.
def end_wall():
    n = 44; m = PANL.but(scale=4., tint='#5d6b80'); ring_ = [(0 + sin(t) * DR, RD + DR - 1.2 + cos(t) * DR) for t in np.linspace(0, 2 * pi, n + 1)]
    for (z0, y0), (z1, y1) in zip(ring_, ring_[1:]):
        o = lambda z, y: (lambda k: (z * k, RD + DR - 1.2 + (y - RD - DR + 1.2) * k))(6.8); a_, b_ = o(z0, y0), o(z1, y1); W.quad((WX, y1, z1), (WX, y0, z0), (WX, a_[1], a_[0]), (WX, b_[1], b_[0]), m); W.quad((WX, y0, z0), (WX, y1, z1), (WX, b_[1], b_[0]), (WX, a_[1], a_[0]), m)
    for r0, r1, x_, m_ in ((DR - .2, DR + 1.8, -.7, BEAM), (DR + 1.8, DR + 2.6, -.4, DARK)):
        for i in range(n):
            t0, t1 = i / n * 2 * pi, (i + 1) / n * 2 * pi; p = lambda t, r_: (WX + x_, RD + DR - 1.2 + cos(t) * r_, sin(t) * r_)
            if p(t0, r1)[1] < RD - 1.5: continue
            W.quad(p(t0, r1), p(t1, r1), p(t1, r0), p(t0, r0), m_); q0, q1 = p(t0, r0), p(t1, r0); W.quad(q0, q1, (WX + 1, q1[1], q1[2]), (WX + 1, q0[1], q0[2]), m_)
end_wall()
E_('things', 0, 0, 0, door=[WX - .2, RD + DR - 1.2, DR])
with W.set(show=False): box((WX + .4, RD, 0), (.8, 40, 70), PANL)
for s in (-1, 1):
    # beside the gates there are ways out into the rest of the hall (bake/vast_hall.py): two in front, two at the back
    for x0, x1 in ((446, 494), (506, 513.6), (520, 552)): box(((x0 + x1) / 2, RD - .5, s * 35.3), (x1 - x0, 9.5, .6), PANL)
    box((516.8, RD + 6.4, s * 35.3), (6.4, 2.6, .6), PANL); box((446.3, RD - .5, s * 19.9), (.6, 9.5, 12.4), PANL); box((446.3, RD + 6.6, s * 30.7), (.6, 2.4, 9.4), PANL)
lane('PARCELS', (492, -2), (HUBX, -10), (HUBX, -44)); lane('HOUSES', (492, 6), (HUBX, 14), (HUBX, 46)); lane('LIGHTHOUSE', (480, 2), (470, 0), (404, 0))
trolley(474, -17, 80, 1); trolley(476, 25, 8, 4); trolley(460, 30, 0, 3, s=.7); [pallet(x, z, a, n) for x, z, a, n in ((482, -28, 10, 7), (486, -30, 40, 4), (508, 28, 20, 8), (512, 27, -10, 5), (450.5, 9, 0, 6), (450.6, -11, 12, 8), (490, 24, 30, 3), (471, 11.5, 15, 2))]
gate(HUBX, -34.6, 0, 'PARCELS'); gate(HUBX, 34.6, 180, 'HOUSES'); gate(446.8, 0, 90, 'LIGHTHOUSE')
[container(521 + i * 7, RD, s * 24.5, 0 if i % 2 else 180, c) for s in (-1, 1) for i, c in enumerate(('#c9583e', '#3b6fd6', '#4f9f94', '#d98a3a'))]; [container(524 + i * 7, RD + 2.5, s * 24.7, 180, c) for s in (-1, 1) for i, c in enumerate(('#7d6fae', '#c9583e', '#3b6fd6'))]
container(458, RD, 20, 20, '#4f9f94'); container(459, RD + 2.5, 20.4, 28, '#d98a3a'); container(464.5, RD, 24, -30, '#c9583e'); E_('lost', 459, RD + 5, 20.4, id='h_globe'); parcelbox(454, RD, 16.6, 1.8, 1.3, 1.8, 20)
E_('vendor', 468, RD, -27, 0, id='hall'); lamp(464, RD, -25, 180); lamp(472, RD, -25, 180); [crates(x, RD, z, a, n, k) for x, z, a, n, k in ((452, -29, 20, (3, 1), 'wwmw'), (480, 27, 0, (2, 1), 'was'), (517, 15, 40, (2, 1), 'was'), (517, -15, -40, (2, 1), 'aws'), (545, -14.6, 20, (2, 1), 'saw'), (545, 14.6, -20, (2, 1), 'was'), (489, -29, 0, (2,), 'ww'))]
[hang(x, RD + 12, z, False, 50, 1.4) for x, z in ((520, -10), (520, 10), (540, -11), (540, 11), (530, 0), (470, -14), (470, 14), (456, 0))]; [hang(x, RD + 9, z, True, 50) for x, z in ((500, -27), (500, 27), (452, 0))]
# Stowe's window, high up beside the door
with W.at(549.4, RD + 4.6, -28.5, -90):
    box((0, 0, 0), (7.4, .4, 3.6), DARK, bevel=.05); box((0, 3.9, 0), (7.8, .5, 4.), M('steel', '#eec06a', 1.), bevel=.08); box((0, .4, -1.7), (7.4, 3.6, .2), M('plaster', '#c9546a', 2.6)); [box((s * 3.6, .4, 0), (.25, 3.6, 3.6), M('plaster', '#8f86b8', 3.2)) for s in (-1, 1)]; box((0, .4, 1.6), (7.2, .75, .2), M('steel', '#eec06a', 1.)); [box((s * 2.4, 1.1, 1.6), (.12, 2.9, .12), M('steel', '#eec06a', 1.)) for s in (-1, 1)]; box((0, .4, .55), (2.2, .55, 1.4), M('planks', '#8f6a45', 1.6))
    with W.set(solid=False): W.dome((0, 3.85, .2), .34, -.24, M('plain', '#ffe2b0', 1, 1.), 14, 4)
    text('OFFICE', (0, 4.15, 2.03), .36, M('plain', '#fff0c8', 1, .8)); W.light(0, 3.2, .4, '#ffdcae', 2.6); W.light(0, 2, 4.4, '#ffdcae', 1.6)
way(487, 4, 2); way(470, 4, -20); way(460, 4, 14); way(512, 4, 0); way(532, 4, 0); way(546, 6, 0)
# the shelf with the van over the middle of the square
deck(490.4, 497.6, -6.5, 6.5, YV, legs=False); wires(490.4, 497.6, -6.5, 6.5, YV); E_('check', 492.6, YV, 0, 90, id='vanside', r=4); E_('say', 494.6, YV, 0, id='h_van', r=3.6); crates(492.4, YV, -5.4, 0, (2, 1), 'awm')
E_('lift', 504, YV, 0, id='van', size=[12.4, .5, 11], to=[0, RD + .3 - YV, 0], bob=0, sway=[0, 0, 0], T=9); E_('van', 506.4, YV, 2.6, 60); E_('valve', 501, YV, -1.6, 90, id='lock3', lift='van', after='racks', turns=4)
with W.set(solid=False):
    for x in (497.9, 510.1):
        for z in (-5.7, 5.7): box((x, YV - 3, z), (.34, 9, .34), UPR, bevel=.03); W.pipe([(x, YV + 6, z), (x, YV + 34, z)], .06, DARK, 6, ends=False); box((x, YV + 6, 0), (.4, .5, 11.8), BEAM)
    for z in (-5.7, 5.7): box((504, YV + 6, z), (12.4, .5, .4), BEAM)
way(494, 30, 0); way(504, 30, 0); way(504, 4, 0)
# ================================================================ D the parcel works, in the north: against the belt, over the machine, up, through the sorting room
with W.at(HUBX, 0, -ZN, 90):
    slab(-.5, 8, -7, 7); [box((4, RD - .5, s * 7.2), (9, 7, .4), PANL) for s in (-1, 1)]; crates(3, RD, -5.4, 0, (2,), 'ww')
    [pallet(50 + i * 3.2, 7.4 - i % 2 * .3, i * 13, 4 + i * 2 % 5) for i in range(3)]; pallet(42, -7, 8, 8); pallet(46, -7.2, -4, 6); belt('wa', 25.2, RD + .32, 0, -90, 27, 3.2, w=5., boxes=9., spill=1); mouth(38.7, RD + .32, 0, -90); [hang(x, RD + 9, 3.4, True, 40) for x in (12, 24, 36)]
    with W.set(solid=False): [box((25, RD - 1.2, s * 7), (34, 9, .4), PANL) for s in (-1, 1)]
    slab(38.5, 58, -9, 9, m=TILES_); parcelbox(43.4, RD, -1.8, 1.5, 1.1, 1.5, 12); crates(55.4, RD, -7, 0, (3, 1), 'wwaw'); crates(44, RD, 7, 0, (2, 1), 'wws'); lamp(48, RD, 8, 180); E_('check', 46, RD, 0, 180, id='works', r=5); E_('lost', 56.6, RD, 7.4, id='h_cup')
    [foe('sticker', x, RD, z, -90, 'one', 0) for x, z in ((50, 4), (54, -2))]; [box((48.2, RD - .5, s * 9.3) if s < 0 else (57.9, RD - .5, 0), (19.6, 8, .4) if s < 0 else (.4, 8, 18), PANL) for s in (1,)]
    way(0, 4, 0); way(12, 5, 0); way(38, 6, 0); way(48, 4, 0)
with W.at(HUBX, 0, -ZN - 48, 180):
    # what goes up and down by itself
    E_('lift', 11.8, RD, 0, id='up1', size=[4.8, .5, 5.4], to=[0, YS - RD, 0], bob=0, sway=[0, 0, 0], T=9); [box((x, RD - 1, z), (.3, 20, .3), UPR, solid=False) for x in (9.2, 14.4) for z in (-3, 3)]
    [box((x + s_ * .17, RD + .6 + i * 2.2, z), (.05, .5, .16), M('plain', '#ffc65a', 1, .95), bevel=0, solid=False) for x in (9.2, 14.4) for z in (-3, 3) for i in range(8) for s_ in (-1, 1)]; [W.light(11.8 + s_ * 3.4, RD + h, 0, '#ffc98a', 1.6) for h in (2.4, 6.4, 10.4) for s_ in (-1, 1)]
    way(11, 8, 0)
    with W.set(show=False): box((43, YS - 1, 0), (57, 1, 33), ROADM, bevel=0)
    with W.set(solid=False): [box((x, YS - 1, z), (5.62, 1, 5.44), TILES_.but(tint=np.clip(TILES_.tint * HR.uniform(.9, 1.06), 0, 1)), bevel=.03) for x in np.arange(17.4, 72, 5.7) for z in np.arange(-13.7, 14, 5.5)]
    [foot(x, z, YS - 1, RD, 1.0) for x in (18, 44, 68) for z in (-14, 14)]; [box((43, YS - .5, s * 16.8), (57, 6.2, .5), PANL) for s in (-1, 1)]
    E_('check', 19, YS, 0, 90, id='belts', r=4.4); E_('zone', 49, YS, 0, id='belts', size=[17.6, 9, 15.2], music='fight')
    for i, (x, v) in enumerate(((38., 4.), (47., -4.6), (56., 4.2))): belt(f's{i}', x, YS + .32, 0, 0, 31, v, legs=False, flip='turn', boxes=15.5); [hatch(x, YS + .32, s * 16.4, 0 if s < 0 else 180, 4.5, 2.2) for s in (-1, 1)]
    crates(43, YS, -11, 0, (2, 1), 'waw'); crates(42.4, YS, 11, 0, (2, 1), 'wsb'); crates(51.6, YS, 11.6, 0, (2, 1), 'waw'); crates(51.4, YS, -11.6, 0, (2, 1), 'mbw'); crates(62, YS, 12, 0, (2, 1), 'wwa'); crates(30, YS, -12, 0, (3,), 'wmw')
    for w_, L in enumerate(([('sticker', 42.6, -4), ('sticker', 51.5, 5), ('mover', 62, -4), ('mover', 62, 5), ('packer', 52, -3)], [('drone', 43, 0), ('drone', 53, 0), ('packer', 61, 8), ('packer', 61, -8), ('sticker', 63, 0)], [('lifter', 63, 0), ('sticker', 42.6, 8), ('mover', 52, 0), ('packer', 33, -6), ('packer', 33, 6)])): [foe(t, x, YS, z, -90, 'belts', w_) for t, x, z in L]
    E_('box', 52, YS, -10, 0, zone='belts', wave=1, foes=['packer', 'packer', 'packer']); [hang(x, YS + 9, -6 if x > 43 else 6, x > 31, 50) for x in (27, 43, 51.6, 63)]
    E_('valve', 63.2, YS + .02, -7.4, 90, id='turn', after='belts', to=W.world(71.6, 0, 0)[::2])
    way(20, 12, 0); way(47, 12, 0); way(69, 12, 0)
    for s in (-1, 1): box((71.9, YS - .5, s * 9.7), (.6, 9.5, 14.2), PANL); box((85, YS - .6, s * 2.72), (26, 4.2, .24), PANL)
    box((71.9, YS + 3.5, 0), (.6, 5.5, 5.4), PANL); box((85, YS + 3.2, 0), (26, .3, 5.6), DARK); [W.lathe((75 + i * 5, YS + 3.12, 0), [(0, -.02), (.3, 0), (.3, .06)], LAMPC, 12, solid=False) for i in range(5)]; [W.light(75 + i * 5, YS + 2.7, 0, '#cfe2ff', .6) for i in range(5)]
    belt('b4', 85.5, YS + .32, 0, -90, 28, 9.2, w=4.8, flip='turn'); way(85, 12, 0); way(100, 12, 0)
    deck(115, 133, -7, 7, 14.); E_('check', 118, 14, 0, 90, id='worksend', r=5); crates(118, 14, -5.4, 0, (2, 1), 'was'); house(128, 14, -4, 0, 7, 5, 3.6, SKYB, 'barrel', TILET, 'door', 21, foot=.2, lit=.9); E_('lost', 131.6, 14, 5.8, id='h_socks'); lamp(121, 14, 6, 180); E_('valve', 125, 14.02, 1.6, 90, id='works', after='belts', turns=3, to=W.world(133, 0, 4)[::2]); way(118, 14, 0); way(128, 14, 0)
rail_('home1', [(379.4, 15, -78.4), (380.4, 15.8, -72), (386, 17, -60), (400, 17.4, -50.5), (418, 17, -46.5), (436, 16.3, -45), (448, 15.4, -41.5), (455.4, 14.2, -35), (460, 10.6, -26), (461.6, 7.4, -18.5), (460, 5.4, -12)])
# ================================================================ E houses on houses, in the south: over the roofs, up to the top
def ledge(x, z, y, w=3.6, d=3.6, L=30): deck(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, legs=False); wires(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, L)
with W.at(HUBX, 0, ZN, -90):
    slab(-.5, 24, -12, 12); [box((12, RD - .5, s * 12.2), (24, 7, .4), PANL) for s in (-1, 1)]; climbhouse(16, RD, 0, CREAM, seed=6); crates(5, RD, 9.6, 0, (3, 1), 'wwaw'); crates(5, RD, -9.8, 0, (2,), 'sw'); lamp(3, RD, 10.6, 180); E_('check', 3, RD, 0, 180, id='houses', r=4.5); house(19, RD, 9.4, 180, 6, 4, 3.2, MINT, 'barrel', TILET, 'door', 31, foot=.2, lit=.9)
    crates(17, RD + 5.2, -2.8, 30, (2,), 'mw'); way(2, 4, 0); way(16, 9.5, 0)
    deck(26, 41, -6.5, 6.5, 10.6); house(34, 10.6, -3.4, 0, 8, 5, 4.4, ROSE, 'hip', TILE, 'door', 33, foot=.2, lit=.9); crates(39.6, 10.6, 4.8, 0, (2, 1), 'wws'); laundry((26.4, 15.4, 5.8), (40.4, 15.4, 5.8), 4); [foe('sticker', 33, 10.6, 3.4, -90, 'two', 0), foe('packer', 38, 10.6, 2, -90, 'two', 0)]
    ledge(39, 11, 12.4); deck(28.4, 34, 12.4, 18, 14.2, legs=False); wires(28.4, 34, 12.4, 18, 14.2); crates(33, 14.2, 17, 0, (1,), 'a'); way(34, 11, 2); way(39, 13, 11); way(30, 14.5, 15)
    E_('hook', 16.4, 25.2, 15, len=6.5, id='r1'); E_('hook', -1.6, 26, 15, len=6.5, id='r2'); way(16, 17, 15); way(-2, 18, 15)
    deck(-21, -10, 9.5, 20.5, 17., legs=False); wires(-21, -10, 9.5, 20.5, 17.); house(-17, 17, 17.4, 180, 5.6, 4.6, 3.4, BUTTER, 'flat', None, 'door', 35, foot=.2, lit=.9); E_('lost', -19.6, 17, 13.6, id='h_boat'); way(-13, 17, 12)
    # a big flat roof to fight on, with a low wall round it
    [box((x, 18.6, z), (w, .95, d), M('plaster', '#c9b7a0', 3.), bevel=.06) for x, z, w, d in ((0, -14.8, 24, .4), (-11.8, -4.5, .4, 20.2), (2.4, 5.8, 19.2, .4), (11.8, -13.4, .4, 2.4), (11.8, -.2, .4, 11.6))]
    deck(-12, 12, -15, 6, 18.6, legs=False); wires(-12, 12, -15, 6, 18.6); E_('check', -9, 18.6, 3, 90, id='roofs', r=4); E_('zone', 0, 18.6, -5, id='roofs', size=[11.4, 9, 9.4], music='fight'); [crates(x, 18.6, z, a, (2, 1), k) for x, z, a, k in ((-10, -13, 0, 'waw'), (9.6, 4.2, 30, 'wsw'), (-3, -13.6, 10, 'wba'))]; [hang(x, 26, z, x > 0, 40) for x, z in ((-7, -9), (7, -2))]
    for w_, L in enumerate(([('packer', 6, -8), ('packer', 7, -4), ('packer', 6, 0), ('mover', 9, -6)], [('sticker', -8, -9), ('sticker', 8, -9), ('drone', 0, -10), ('mover', 8, 1)], [('lifter', 7, -6), ('drone', -6, -11), ('drone', 6, -11), ('packer', -8, -2)])): [foe(t, x, 18.6, z, -90, 'roofs', w_) for t, x, z in L]
    E_('box', 4, 18.6, -9, 0, zone='roofs', wave=2, foes=['sticker', 'sticker', 'packer'])
    E_('lift', 15.4, 18.6, -9, id='roofup', size=[5.6, .5, 5.6], to=[0, 11.4, 0], bob=0, sway=[0, 0, 0], T=9); E_('valve', 15.4, 18.6, -9, 90, id='roofup', lift='roofup', after='roofs', turns=4); way(0, 18.6, -4); way(15, 24, -9)
    deck(19.4, 33, -16, -3, 30., legs=False); wires(19.4, 33, -16, -3, 30.); house(27.4, 30, -12.6, 0, 9, 5, 4.6, CREAM, 'hip', TILET, 'door', 37, foot=.2, lit=.95); E_('check', 21.6, 30, -6, 90, id='top', r=3.6); crates(31.4, 30, -5, 0, (2, 1), 'wwm'); E_('lost', 20.8, 30, -14.6, id='h_cat'); way(27, 30, -6)
    ledge(37.4, -4, 31.8); ledge(42.6, -8.4, 33.6); ledge(47.6, -4, 35.2); way(42, 34, -6)
    deck(52, 63, -6.5, 6.5, 36.4, legs=False); wires(52, 63, -6.5, 6.5, 36.4); E_('valve', 58, 36.42, 0, 90, id='houses', after='roofs', turns=3, to=W.world(52, 0, 3)[::2]); lamp(61.6, 36.4, 5.4, 180); crates(61, 36.4, -5, 0, (2, 1), 'was'); E_('lost', 62, 36.4, 0, id='h_glove'); E_('check', 53.6, 36.4, 0, 90, id='housesend', r=3); way(56, 36, 0)
    rail_('home2', [(54.4, 37.4, 3.4), (51.4, 37.4, 4.6), (47, 37.6, 10), (38, 35.4, 18), (26, 30.4, 24), (12, 23.8, 24), (0, 18, 22.5), (-9, 13.8, 26.5), (-18, 10.4, 32.5), (-26.5, 7.6, 36), (-32, 5.9, 41), (-34.4, 5.4, 46.5)])      # ends before the gate of the lighthouse, where the way goes on
# ================================================================ F the lighthouse, in the west under the street: past the shelves that roll, and round it to its lamp
CX, YB = 428., RD
slab(404, 446.4, -13.5, 13.5)
with W.at(CX, 0, 0, 180):
    E_('zone', 0, YB, 0, id='racks', size=[16.6, 9, 12.6], door='bar2', music='fight'); E_('squeeze', 0, YB, 0, 0, id='racks', w=33, h=13, d=12, wide=13.2, narrow=5.2)
    crates(-12, YB, -8.6, 30, (2, 1), 'waw'); crates(12, YB, 8.6, 30, (2, 1), 'wsw'); crates(0, YB, 9.6, 0, (3, 1), 'wbaw'); crates(1, YB, -9.8, 0, (3,), 'mbw')
    for w_, L in enumerate(([('packer', 7, -5), ('packer', 10, 0), ('packer', 7, 5), ('mover', 13, -3), ('mover', 13, 4)], [('packer', -7, -2), ('packer', -7, 2), ('packer', 9, -2), ('packer', 9, 2), ('mover', 13, 0)], [('lifter', 12, 0), ('drone', -6, -8), ('drone', -6, 8), ('mover', 9, 9)])): [foe(t, x, YB, z, -90, 'racks', w_) for t, x, z in L]
    E_('box', -10.5, YB, 0, 90, zone='racks', wave=2, foes=['packer', 'packer', 'sticker', 'sticker']); E_('valve', 13.6, YB + .02, -5, 90, id='gate3', opens='bar2', after='racks', to=W.world(18.2, 0, 0)[::2])
    for s in (-1, 1): box((18.2, YB - .5, s * 5.2), (.7, 6.4, 1.), DARK, bevel=.05); box((18.2, YB - .5, s * 9.6), (.24, 13, 7.8), PANL)
    box((18.2, YB + 4.7, 0), (.8, 1.1, 11.4), DARK, bevel=.05); box((18.2, YB + 5.8, 0), (.24, 6.7, 11.4), PANL); E_('door', 18.2, YB, 0, 90, id='bar2', w=9.4, h=4.6); [hang(x, RD + 14, z, x > 0, 9) for x, z in ((-8, 4), (8, -4))]; way(-17, 4, 0); way(0, 4, 0); way(18, 4, 0)
LX, LZ = 384., 40.
slab(360, 404.2, -13.5, 66); [box((x, RD - .5, 26), (.4, 11.5, 80), PANL) for x in (359.8,)]; box((382, RD - .5, -13.7), (44, 11.5, .4), PANL); box((404.2, RD - .5, 40), (.4, 15, 52), PANL)
trolley(398, 22, 90, 5, s=.7); trolley(376, -1, 4, 0, s=.75); pallet(401, 52, 20, 7); pallet(389, 8, 40, 3); pallet(365, 34, 10, 8); pallet(364, 48, 0, 5); E_('check', 397, RD, 3, 180, id='yard', r=5.5); E_('say', 392, RD, 12, id='h_lamps', r=8); lamp(400, RD, 10, -90); lamp(368, RD, 8, 90); house(368, RD, -6, 0, 9, 6, 5., MINT, 'hip', TILE, 'door', 41, foot=.2, lit=.9); house(367, RD, 22, 90, 9, 6, 4.4, BUTTER, 'barrel', TILET, 'door', 43, foot=.2, lit=.9); crates(376, RD, -8, 0, (2, 1), 'wwm'); crates(401, RD, 30, 0, (3, 1), 'waws'); crates(372, RD, 56, 0, (2, 1), 'wmw'); E_('lost', 363, RD, 62, id='h_alarm'); [foe('sticker', 380, RD, 14, 90, 'three', 0), foe('packer', 374, RD, 10, 90, 'three', 0), foe('mover', 390, RD, 22, 0, 'three', 0), foe('packer', 394, RD, 48, 0, 'three', 0)]
way(400, 4, 0); way(388, 4, 16); way(396, 4, 40); way(372, 4, 50)
with W.set(solid=False):
    for i in range(6): y0, y1 = 1.8 + i * 4.2, 1.8 + (i + 1) * 4.2; rd_ = lambda h: 4.2 - h * .068; W.lathe((LX, RD, LZ), [(rd_(y0), y0), (rd_(y1), y1)], M('plaster', '#d9482f' if i % 2 else '#f2ead8', 3.0, wear=.45, dirt=.12), 40); W.lathe((LX, RD, LZ), [(rd_(y1), y1 - .1), (rd_(y1) + .1, y1 - .06), (rd_(y1) + .1, y1 + .06), (rd_(y1), y1 + .1)], STONE, 40)
    T_ = RD + 27.; W.lathe((LX, RD - .4, LZ), [(5.2, 0), (5.2, 1.4), (4.5, 1.9), (4.5, 2.3)], ASH, 40); W.lathe((LX, T_, LZ), [(2.35, -.3), (2.75, .3), (3.6, .7), (3.68, .96), (1.9, 1.)], STONE, 40); W.lathe((LX, T_ + 1.95, LZ), [(.25, 0), (.72, .55), (.76, .9), (.55, 1.6), (.25, 1.8)], M('plain', '#ffe2a0', 1, 1.), 20); W.lathe((LX, T_ + 3.9, LZ), [(1.7, -.1), (2.32, .05), (2.1, .26), (1.25, 1.05), (.34, 1.56), (.06, 2.9), (0, 3.3)], M('steel', '#6fa391', 1.4, dirt=.3), 32); [W.pipe([(LX + cos(t) * 3.45, T_ + h, LZ + sin(t) * 3.45) for t in np.linspace(0, 2 * pi, 41)], .04, BRZ, 5, ends=False) for h in (1.95, 1.5)]
    for i in range(12): t = i * pi / 6; W.pipe([(LX + cos(t) * 3.45, T_ + .9, LZ + sin(t) * 3.45), (LX + cos(t) * 3.45, T_ + 1.95, LZ + sin(t) * 3.45)], .03, IRN, 5); W.beam((LX + cos(t) * 1.8, T_ + 1, LZ + sin(t) * 1.8), (LX + cos(t) * 1.8, T_ + 4, LZ + sin(t) * 1.8), .07, .07, BRZ)
W.light(LX, T_ + 2.6, LZ + 4.6, '#ffdf9a', 2.4); W.light(LX, T_ + 2.6, LZ - 4.6, '#ffdf9a', 2.4)

rnd_ = lambda th, r_=9.: (LX + r_ * sin(math.radians(th)), LZ - r_ * cos(math.radians(th)))
for th, y in ((0, 5.8), (36, 7.6), (72, 9.4), (108, 11.2)): x, z = rnd_(th); deck(x - 1.8, x + 1.8, z - 1.8, z + 1.8, y); way(x, y, z)
deck(389.6, 393.2, 46.3, 49.9, 12.); way(391.4, 12, 48.1)      # halfway to the big deck, so that no jump on the way up is wide
deck(374, 394.6, 51.6, 65, 12.8); E_('check', 392.4, 12.8, 54.6, -90, id='lightside', r=3.6)
with W.at(383, 0, 58.6, 180): climbhouse(0, 12.8, 0, ROSE, seed=45)
crates(380, 18., 61, 0, (2, 1), 'was'); way(390, 13, 56)
# from the big deck the steps go on round the tower, and the lift stands beside the last of them
for x, z, y in ((378.7, 48.3, 14.6), (373.6, 46, 16.4)): deck(x - 1.8, x + 1.8, z - 1.8, z + 1.8, y); way(x, y, z)
E_('lift', 372.6, 16.6, 41.3, id='up2', size=[4.4, .5, 4.4], to=[0, 8.2, 0], bob=0, sway=[0, 0, 0], T=9); way(372, 20, 41)
[box((x, RD - 1, 41.3), (.3, 24, .3), UPR, solid=False) for x in (370.1, 375.1)]; box((372.6, RD + 22.8, 41.3), (5.4, .3, .3), UPR, solid=False); [box((x, RD + 1 + i * 2.2, 41.3 + s_ * .17), (.16, .5, .05), M('plain', '#ffc65a', 1, .95), bevel=0, solid=False) for x in (370.1, 375.1) for i in range(10) for s_ in (-1, 1)]
for x, z, y in ((374.6, 35.6, 26.6), (378.4, 30.6, 28.4), (384, 28.4, 30.2)): deck(x - 1.8, x + 1.8, z - 1.8, z + 1.8, y, legs=False); wires(x - 1.8, x + 1.8, z - 1.8, z + 1.8, y); way(x, y, z)
deck(386.8, 396, 28.6, 36.6, 32., legs=False); wires(386.8, 396, 28.6, 36.6, 32.); W.box((LX, T_ + .7, LZ), (7.2, .3, 7.2), STONE); E_('check', 389, 32, 32, 90, id='lamp', r=3.4); crates(394.6, 32, 35, 0, (2,), 'aw'); E_('lost', LX, T_ + 1.0, LZ + 3.0, id='h_key'); way(391, 32, 32); way(384, 32, 40)
# every step on the way up has edges that shine, so that the whole climb can be seen from the ground
def shine(x, z, y, w=3.6, d=3.6):
    with W.set(solid=False): [box((x + s * (w / 2 + .03), y - .16, z), (.07, .13, d + .13), M('plain', '#ffc65a', 1, .95), bevel=0) for s in (-1, 1)]; [box((x, y - .16, z + s * (d / 2 + .03)), (w, .13, .07), M('plain', '#ffc65a', 1, .95), bevel=0) for s in (-1, 1)]
    W.light(x, y - 1.1, z, '#ffc98a', .9); W.light(x, y + 1.6, z, '#ffc98a', .7)
[shine(*rnd_(th), y) for th, y in ((0, 5.8), (36, 7.6), (72, 9.4), (108, 11.2))]; [shine(*q) for q in ((391.4, 48.1, 12.), (378.7, 48.3, 14.6), (373.6, 46, 16.4), (374.6, 35.6, 26.6), (378.4, 30.6, 28.4), (384, 28.4, 30.2), (391.4, 32.6, 32., 9.2, 8), (384.3, 58.3, 12.8, 20.6, 13.4))]
rail_('over', [(392.6, 33., 30.4), (396.8, 33., 31), (404, 32.4, 32), (418, 28, 34), (434, 25, 32), (452, 24.6, 25), (468, 26.4, 15), (480, 29, 5), (488.6, 31.2, 0)])
E_('lost', 356.4, 24, -5.6, id='h_bag'); E_('lost', 11.6 + SH, 30, -.6, id='h_bowl'); E_('lost', HUBX + 6.4, YV, -4.4, id='h_cake')
hang(500, 20, -48, True, 40)
# where a shelf lies overhead, lamps hang under it
[hang(x, 8.6, z, w, l, 3.) for x, z, w, l in ((497, 38, True, 9.6), (503, 38, True, 9.6), (493, 42, True, 9.6), (507, 43, True, 9.6), (491, 52, True, 9.6), (500, 0, False, 21), (494, -4, False, 21), (495, 4, False, 21), (440, -3, True, 21), (440, 4, True, 21), (431, 2, True, 21), (424, -2, True, 21), (416, 3, True, 21), (408, -3, True, 21), (400, 2, True, 21), (380, 3, True, 21), (390, -3, True, 21), (373, 6, True, 21), (366, 6, True, 14), (384, 48, True, 3.8), (378, 55, True, 3.8), (389, 57, True, 3.8))]

exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vast_hall.py')).read(), 'vast_hall.py', 'exec'))
hang_rails()

RT = np.array(ROUTE, float)
def near(c):
    d = np.full(len(c), 1e9)
    for a, b in zip(RT, RT[1:]): e = b - a; t = np.clip(((c - a) @ e) / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm((c - a - t[:, None] * e) * [1, .8, 1], axis=1))
    d = np.minimum(d, np.maximum(0, np.hypot(c[:, 0] - BX, c[:, 2]) - 17) + np.maximum(0, c[:, 1] - 14) * .6); return near2(c, np.maximum(d - 8, 0))
if __name__ == '__main__':
    quick = 'quick' in sys.argv; E_('walls', w=[[round(float(v), 2) for v in x] for x in WALLS]); LIGHT = dict(az=200, el=72, sun=[.6, .8, 1.], sunI=.35, sky=[.16, .22, .34], glow=(3., 2.6, 2.))
    from PIL import Image
    Image.fromarray(np.zeros((64, 64), np.uint8)).save('public/hall_sea.png')
    W.finish('hall', fine=1.8 if quick else 1.5, coarse=14 if quick else 9., near=near, rays=16 if quick else 128, light=LIGHT, probe=((294, 1, -112), (556, 56, 112), 11. if quick else 6.))
