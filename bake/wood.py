"""Tall Acre: a town up in the trees of a drowned wood, and the biggest tree of all. python3 bake/wood.py [quick] -> public/wood.bin
x right (east), z towards the south, y up, the water is at 0. The way goes: landing, first tree, ring, rope bridge, deck, post line, camp, hooks, the big tree, its top."""
import sys, os
from worldkit import *
# the small things of the town (lamps, crates, containers, windows, letters) are at the top of quay.py
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quay.py')).read().split('# ================================================================ the ground')[0])
FONT |= {'5': '11111100001111000001000011000101110', '1': '00100011000010000100001000010001110', '7': '11111000010001000100010000100001000', '8': '01110100011000101110100011000101110', '6': '01110100001000011110100011000101110', 'J': '00111000100001000010000101001001100'}
BARK, BARKD, BARKG = M('cardboard', '#c9a987', 5.), M('cardboard', '#a48a78', 6.), M('cardboard', '#d8b48c', 5.6)
SHING, SHINGR, SHINGT, SHINGB = M('tiles', '#c98f5e', 2.6), M('tiles', '#c96a4a', 2.6), M('tiles', '#6fa08c', 2.6), M('tiles', '#8d83a8', 2.6)
DECK, DECKD, LOG = M('planks', '#c99e70', 2.2), M('planks', '#7d5a40', 2.2), M('planks', '#a5794f', 1.4)
ROPE, CAPB, CAPT, CAPU = M('cloth', '#b89a68', .4), M('plain', '#a85a2c', 2), M('plain', '#e2a45a', 2), M('plain', '#f3e2c0', 2)
FILM, GLIM, LAMPG = M('panel', '#bfe3ea', 3.), M('plain', '#7df0c4', 2, .46), M('plain', '#ffc46a', 2, .62)
cos, sin, pi = math.cos, math.sin, math.pi
def pol(c, t, R): t = math.radians(t); return c[0] + cos(t) * R, c[1] + sin(t) * R
T1, MK, CP, GT = (0., 10.), (36., -26.), (168., -4.), (154., -100.)
Y1, YD, YC, YT = 10.6, 17.5, 5., 38.

def slab(p, y0, y1, *a, **k):
    """W.slab round its own middle: far from the origin the boards would be too many tiles away"""
    ox, oz = np.round(np.mean(np.array(p, float), 0) / 6.6) * 6.6
    with W.at(ox, 0, oz): W.slab([(x - ox, z - oz) for x, z in p], y0, y1, *a, **k)
# ---- trees
def bole(x, z, r, h, y0=-5., seed=0, flare=.55, m=None, seg=40, taper=.12, n=None, foot=4.5, lean=0., solid=True, jag=0.):
    """a trunk: buttresses at the foot, folds all the way up"""
    q = np.random.RandomState(seed); seg = max(11, seg // 4) if W.low else seg; n = n or (8 if W.low else max(12, int((h - y0) / 2.4))); k = q.randint(5, 8); ph = q.uniform(0, 6.28); ys = y0 + (h - y0) * np.linspace(0, 1, n) ** 1.25; a = np.linspace(0, 2 * pi, seg + 1)
    def rad(a, y): f = np.exp(-np.maximum(y, -1) / foot) * flare; b = .5 + .5 * np.cos(a * k + ph + .6 * np.sin(a * 2 + ph)); return r * (1 + f * (.35 + 1.25 * b ** 2)) * (1 - taper * np.clip(y / max(h, 1), 0, 1)) * (1 + .035 * np.sin(a * 9 + y * .12 + ph) + .03 * np.sin(a * 5 - y * .2 + ph * 2))
    A, Yy = np.meshgrid(a, ys); jy = Yy + (0 if not jag else jag * (Yy > h - .01) * (np.sin(A * 23) * .5 + np.sin(A * 41 + 1) * .5)); f = lambda A, Y_: np.stack([np.sin(A) * rad(A, Y_) + lean * np.maximum(Y_, 0) ** 1.4 * .05, Y_, np.cos(A) * rad(A, Y_)], -1); X = f(A, Yy); X[..., 1] = jy; e = .02; N = np.cross(f(A, Yy + .1) - f(A, Yy - .1), f(A - e, Yy) - f(A + e, Yy)); N /= np.linalg.norm(N, axis=-1, keepdims=True); N *= np.sign((N * np.stack([np.sin(A), 0 * A, np.cos(A)], -1)).sum(-1, keepdims=True))
    i, j = [q_.ravel() for q_ in np.meshgrid(np.arange(n - 1), np.arange(seg), indexing='ij')]; o = seg + 1; t = np.r_[np.c_[i * o + j, i * o + j + 1, (i + 1) * o + j + 1], np.c_[i * o + j, (i + 1) * o + j + 1, (i + 1) * o + j]]
    with W.at(x, 0, z): W.mesh(X.reshape(-1, 3), t, np.stack([A * r, Yy], -1).reshape(-1, 2), m or BARK, n=N.reshape(-1, 3), solid=solid)
    return rad
def limb(p, r0, r1, m=None, seg=10, **k):
    p = np.array(p, float); t = np.linspace(0, 1, len(p)); f = np.linspace(0, 1, (len(p) - 1) * 3 + 1); from scipy.interpolate import CubicSpline; W.pipe(CubicSpline(t, p)(f), r0 + (r1 - r0) * f, m or BARK, max(6, seg // 2) if W.low else seg, **k)
def canopy(x, y, z, R, seed=0, n=9, m=None, h=.55):
    q = np.random.RandomState(seed)
    with W.set(solid=False, flex=.35):
        for i in range(n): a = i * 2.4 + q.uniform(-.4, .4); d = R * math.sqrt((i + .3) / n); s = R * q.uniform(.34, .52); W.blob((x + cos(a) * d, y + (1 - d / R) * R * h + q.uniform(-.1, .1) * R, z + sin(a) * d), (s, s * .62, s), m or q.choice([LEAF, LEAFD, LEAFY]), seed * 3 + i, .38, 2.1, 10 if W.low else 17)
def root(x, z, t, r0, L, seed=0, y=1.6, s=1., m=None):
    """a root that leaves the trunk, humps once and goes under"""
    q = np.random.RandomState(seed); d = V(cos(math.radians(t)), 0, sin(math.radians(t))); e = V(-d[2], 0, d[0]); o = V(x, 0, z); w = q.uniform(-.25, .25) * L; limb([o + d * r0 * .8 + V(0, y + 2.2, 0), o + d * (r0 + L * .25) + V(0, y + .5, 0) + e * w * .2, o + d * (r0 + L * .55) + V(0, y * .85, 0) + e * w * .7, o + d * (r0 + L * .8) + V(0, .1, 0) + e * w, o + d * (r0 + L) + V(0, -2.6, 0) + e * w * 1.3], 1.15 * s, .35 * s, m or BARK, 12)
# ---- what the town is made of
def shelf(c, t, R, y, r=1.95, seed=0):
    """a bracket fungus, big enough to stand on. R: where its middle is"""
    x, z = pol(c, t, R); n = 10 if W.low else 14 if r < 1.85 else 22; W.lathe((x, y, z), [(.05, -1.25 * r * .62), (r * .5, -.56 * r * .62), (r * 1.0, -.15), (r * 1.03, -.06), (r * .99, .0)], CAPU, n)
    for a, b, m in ((.99, .80, CAPT), (.80, .45, CAPB), (.45, .0001, CAPT)): W.lathe((x, y, z), [(r * a, 0), (r * b, 0)], m.but(scale=1.3), n)
def glims(x, y, z, a, n=4, seed=0, s=1.):
    """small mushrooms that give light"""
    q = np.random.RandomState(seed)
    with W.at(x, y, z, a), W.set(solid=False):
        for i in range(n): X, Z, h = q.uniform(-.5, .5) * s, q.uniform(0, .5) * s, q.uniform(.12, .42) * s; W.cyl((X, -.05, Z), .025 * s, h, CAPU, 6, cap=False); W.dome((X, h - .06, Z), .13 * s * (.6 + h), .11 * s, GLIM, 9, 4, lip=.01)
def ring(c, r1, r2, t0, t1, y, m=DECK, th=.28, joists=True, step=6.):
    """a deck round a trunk, from angle t0 to t1"""
    n = max(2, int(round((t1 - t0) / step))); a = np.radians(np.linspace(t0, t1, n + 1)); P = lambda a, r, y_: (c[0] + cos(a) * r, y_, c[1] + sin(a) * r)
    for u, v in zip(a, a[1:]): L0, L1 = u * r2, v * r2; W.quad(P(v, r1, y), P(v, r2, y), P(u, r2, y), P(u, r1, y), m, uv=[(0, L1), (r2 - r1, L1), (r2 - r1, L0), (0, L0)]); W.quad(P(u, r1, y - th), P(u, r2, y - th), P(v, r2, y - th), P(v, r1, y - th), DECKD, uv=[(L0, 0), (L0, r2 - r1), (L1, r2 - r1), (L1, 0)]); W.quad(P(v, r2, y - th), P(v, r2, y), P(u, r2, y), P(u, r2, y - th), DECKD, uv=[(0, L1), (th, L1), (th, L0), (0, L0)])
    if (t1 - t0) < 359:
        for u, f in ((a[0], 1), (a[-1], -1)): q = [P(u, r1, y - th), P(u, r2, y - th), P(u, r2, y), P(u, r1, y)]; W.quad(*(q if f < 0 else [q[1], q[0], q[3], q[2]]), DECKD)
    if joists:
        k = max(2, int((t1 - t0) * math.radians(1) * r2 / 3.4)); closed = (t1 - t0) > 359
        for i in range(k + (0 if closed else 1)): t = math.radians(t0 + (t1 - t0) * i / k); W.beam(P(t, r1 - .6, y - th - .13), P(t, r2 + .25, y - th - .13), .22, .26, LOG, solid=False); W.beam(P(t, r1 - .4, y - th - min(4.4, (r2 - r1) * .95)), P(t, r2 - .5, y - th - .2), .2, .24, LOG, solid=False)
def ropes(pts, h=1.05, gap=2., post=.075, wall=True):
    """posts with two ropes between them, along points (x, y, z)"""
    for a, b in zip(pts, pts[1:]):
        a, b = V(*a), V(*b); L = np.linalg.norm(b - a); n = max(1, round(L / gap)); p = [a + (b - a) * i / n for i in range(n + 1)]
        for q in p[:-1]: W.cyl(tuple(q - V(0, .3, 0)), post, h + .42, LOG, 7, solid=False)
        for u, v in zip(p, p[1:]):
            for k, s in ((h, .10), (h * .52, .14)): W.pipe([u + (v - u) * t + V(0, k - s * 4 * t * (1 - t), 0) for t in np.linspace(0, 1, 5)], .028, ROPE, 5, ends=False, solid=False)
        if wall: WALLS.append((a[0], a[2], b[0], b[2], min(a[1], b[1]) - .1, h + .5 + abs(a[1] - b[1])))
    W.cyl(tuple(V(*pts[-1]) - V(0, .3, 0)), post, h + .42, LOG, 7, solid=False)
arc = lambda c, R, t0, t1, y, n=None: [(*pol(c, t, R)[:1], y, pol(c, t, R)[1]) for t in np.linspace(t0, t1, n or max(2, int(abs(t1 - t0) / 12) + 1))]
def bridge(a, b, sag=1.1, w=2.6):
    a, b = V(*a), V(*b); L = np.linalg.norm(b - a); n = int(L / .40); d = (b - a) / L; yw = math.degrees(math.atan2(d[0], d[2])); e = V(d[2], 0, -d[0]); P = lambda t: a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0); q = np.random.RandomState(3)
    for i in range(n): t = (i + .5) / n; p = P(t); W.box((p[0], p[1] - .10, p[2]), (w * q.uniform(.95, 1.03), .10, L / n * .93), DECK if i % 3 else LOG, a=yw + q.uniform(-1.6, 1.6), skip='y', bevel=0)
    for s in (-1, 1): ropes([P(t) + e * s * (w / 2 + .02) for t in np.linspace(0, 1, 9)], gap=99); W.pipe([P(t) + e * s * w * .42 - V(0, .16, 0) for t in np.linspace(0, 1, 13)], .05, ROPE, 6, solid=False)
def lantern(x, y, z, drop=.8, s=1.):
    with W.set(solid=False): W.pipe([(x, y, z), (x, y - drop, z)], .015, IRON, 4, ends=False); W.lathe((x, y - drop - .42 * s, z), [(.05 * s, 0), (.17 * s, .08 * s), (.19 * s, .2 * s), (.13 * s, .34 * s)], LAMPG, 10); W.lathe((x, y - drop - .09 * s, z), [(.20 * s, 0), (.14 * s, .08 * s), (.03 * s, .14 * s)], BRASS, 10); W.lathe((x, y - drop - .47 * s, z), [(0, 0), (.08 * s, .01), (.07 * s, .06 * s)], BRASS, 10)
def garland(a, b, sag=1.2, n=7):
    a, b = V(*a), V(*b); P = lambda t: a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0); W.pipe([P(t) for t in np.linspace(0, 1, 11)], .016, IRON, 4, ends=False, solid=False)
    for i in range(n): lantern(*P((i + .7) / (n + .4)), .12, .72)
def lpost(x, y, z, a=0, h=3.2):
    with W.at(x, y, z, a): W.cyl((0, -.2, 0), .09, h + .2, LOG, 8); W.beam((0, h - .15, -.1), (0, h - .02, .85), .10, .10, LOG, solid=False); W.beam((0, h - .75, 0), (0, h - .12, .5), .07, .07, LOG, solid=False); lantern(0, h - .06, .75, .16)
def hut(x, y, z, a, r=2.6, h=3.2, wall=None, roof=None, seed=0, shop=False, brackets=True, sign=None):
    """a round house, door to +z"""
    q = np.random.RandomState(seed + 70); wall = wall or M('planks', q.choice(['#d8a878', '#c98d64', '#b7a58c', '#cfa05e']), 1.8); roof = roof or q.choice([SHING, SHINGR, SHINGT, SHINGB]); tr = M('planks', '#f0dfc2', 1.2)
    with W.at(x, y, z, a):
        W.lathe((0, -.3, 0), [(r, 0), (r, h + .3)], wall, 22); W.lathe((0, -.35, 0), [(r + .12, 0), (r + .12, .5), (r, .6)], DECKD, 22); W.lathe((0, h - .1, 0), [(r + .02, 0), (r + .85, -.38), (r + .9, -.26), (r * .55, h * .42), (.42, h * .80), (.30, h * .84)], roof, 26); W.lathe((0, h - .12, 0), [(r + .84, -.40), (r - .1, .02)][::-1], DECKD, 22)
        W.cyl((0, h * 1.72, 0), .16, .75, IRON, 10); W.lathe((0, h * 1.72 + .75, 0), [(.30, 0), (.26, .10), (0, .24)], IRON, 10)
        with W.at(0, 0, r - .06):
            if shop:
                W.quad((-1.05, .95, .10), (1.05, .95, .10), (1.05, 2.15, .10), (-1.05, 2.15, .10), WARM.but(glow=.34), solid=False); W.box((0, .82, .18), (2.4, .12, .55), tr, bevel=.02); [W.box((X, .9, .12), (.10, 1.35, .12), tr, solid=False, bevel=.02) for X in (-1.1, 1.1)]; awning(0, 2.75, .05, 0, 2.7, 1.25, q.choice(['#e5533d', '#3f8f94', '#e2a33a', '#5f5f9f']), .45)
                [W.blob((X, 1.02, .22), .12, M('plain', q.choice(['#f29a3a', '#d8483a', '#8fc04f', '#f4d34a'])), k, .08, 1, 6, solid=False) for k, X in enumerate(np.linspace(-.8, .8, 6))]
            else: door(0, 0, .05, 0, M('planks', q.choice(['#4f8f8a', '#b8503a', '#5f6fa0', '#c98a2e']), 1.4), 1.05, 1.9)
        for t in ((-62, 62) if not shop else (-80, 80)):
            with W.at(sin(math.radians(t)) * (r - .02), 1.05, cos(math.radians(t)) * (r - .02), t): port(0, .55, .02, 0, .36, q.uniform() < .8)
        if sign: W.box((0, h + .28, r + .62), (len(sign) * .42 + .4, .62, .12), M('planks', '#3d5a56', 1.4), bevel=.03, solid=False); text(sign, (0, h + .59, r + .69), .38, M('plain', '#ffe6a8', 2, .45))
def filmlog(x, y, z, a, r=1.1, L=9.):
    """a felled tree in cling film with a label on it"""
    with W.at(x, y + r, z, a): R = rot(0, 0, 90); W.lathe((L / 2, 0, 0), [(r * .92, 0), (r, .4), (r, L - .4), (r * .92, L)], BARK, 18, R=R); [W.lathe((L / 2 - q, 0, 0), [(r + .02, 0), (r + .05, .2), (r + .05, 1.1), (r + .02, 1.3)], FILM, 18, R=R) for q in np.arange(.8, L - 1.6, 1.75)]; [W.lathe((s * L / 2, 0, 0), [(r * .92, 0), (.0001, 0)], M('plain', '#e2bd86'), 18, R=rot(0, 0, 90 if s < 0 else -90)) for s in (-1, 1)]; W.box((0, r * .2, r + .03), (1.5, .8, .05), M('plain', '#ffffff'), solid=False); text('STOWE', (0, r * .2 + .4, r + .07), .34, STOWE)
def stump(x, y, z, r, h, seed=0):
    bole(x, z, r, y + h, y - 1.2, seed, .0, BARK, 26, .05, 5); rings((x, z), y + h, r * .97, max(3, int(r / .32)), seed)
def rings(c, y, R, n, seed=0, seg=40, out=True):
    """what a sawn tree looks like from above"""
    q = np.random.RandomState(seed); e = np.r_[R, np.sort(q.uniform(.12, 1, n - 1) ** .8)[::-1] * R * .97, .0001]
    for i, (a, b) in enumerate(zip(e, e[1:])): W.lathe((c[0], y, c[1]), [(a, 0), (b, 0)], M('plaster', ['#efc48c', '#d59d60', '#f3cf9c', '#c98f52'][i % 4] if i else '#a87848', 3.), seg)

def frond(T, f, L, wd, up, m, fall=1.15, k=5):
    """one leaf of a fern: from T, in direction f, L long"""
    d = V(cos(f), 0, sin(f)); e = V(-d[2], 0, d[0]); v, uv, nn, t = [], [], [], []
    for j in range(k + 1): q = j / k; c = T + d * L * q * (1 - .12 * q) + V(0, L * (up * q - fall * q * q), 0); w = wd * sin(pi * min(1, .10 + q * .90)) ** .7 * (1 - .3 * q); v += [c - e * w + V(0, -.35 * w, 0), c, c + e * w + V(0, -.35 * w, 0)]; uv += [[0, q * L], [w + .1, q * L], [2 * w + .2, q * L]]; nn += [V(-e[0] * .5, .85, -e[2] * .5), V(0, 1, 0), V(e[0] * .5, .85, e[2] * .5)]
    for j in range(k): o = j * 3; t += [[o, o + 1, o + 4], [o, o + 4, o + 3], [o + 1, o + 2, o + 5], [o + 1, o + 5, o + 4]]
    W.mesh(v, t, uv, m, n=np.array(nn))
def fern(x, y, z, s=1., seed=0, n=9):
    q = np.random.RandomState(seed); m = [LEAF, LEAFY, LEAFD][seed % 3]
    with W.set(solid=False, flex=.25): [frond(V(x, y - .05, z), i / n * 6.283 + q.uniform(-.2, .2), s * q.uniform(.8, 1.15), .15 * s, q.uniform(1.1, 1.5) if i % 3 else 2.1, m, 1.25, 4) for i in range(n)]
def liana(x, y, z, L, seed=0):
    """leaves on a string, hanging"""
    q = np.random.RandomState(seed); n = max(3, int(L / .5)); m = LEAF if seed % 2 else LEAFY
    with W.set(solid=False, flex=.3):
        W.pipe([(x, y, z), (x + .06, y - L * .5, z), (x, y - L, z)], .02, LEAFD, 4, ends=False)
        for i in range(n): f = i * 2.4; W.mesh([(x, y - i * L / n, z), (x + cos(f) * .30 + sin(f) * .16, y - i * L / n - .16, z + sin(f) * .30 - cos(f) * .16), (x + cos(f) * .52, y - i * L / n - .34, z + sin(f) * .52), (x + cos(f) * .30 - sin(f) * .16, y - i * L / n - .16, z + sin(f) * .30 + cos(f) * .16)], [[0, 1, 2], [0, 2, 3]], [[0, 0], [.2, .1], [.4, .4], [.1, .2]], m, n=np.array([[cos(f) * .6, .8, sin(f) * .6]] * 4))
FLAGS = ['#e5533d', '#f2b63a', '#3f8f94', '#f0dfc2', '#7a5f9f']
def bunting(a, b, sag=1., n=10):
    a, b = V(*a), V(*b); d = (b - a) / np.linalg.norm(b - a); P = lambda t: a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0); nn = np.array([[-d[2], 0, d[0]]] * 3)
    with W.set(solid=False):
        W.pipe([P(t) for t in np.linspace(0, 1, 9)], .014, ROPE, 4, ends=False)
        with W.set(flex=.2):
            for i in range(n): c = P((i + .5) / n); w = d * .21; m = M('cloth', FLAGS[i % 5], 1.); W.mesh([c - w, c - V(0, .52, 0), c + w], [[0, 1, 2]], [[0, 0], [.2, .5], [.4, 0]], m, n=nn); W.mesh([c - w, c - V(0, .52, 0), c + w], [[0, 2, 1]], [[0, 0], [.2, .5], [.4, 0]], m, n=-nn)
def bloom(x, y, z, s=1., seed=0):
    """a tuft of flowers"""
    q = np.random.RandomState(seed); m = M('plain', ['#ff8f6a', '#ffd35a', '#f6e8ff', '#c98aff'][seed % 4])
    with W.set(solid=False, flex=.2):
        for i in range(6): X, Z, h = q.normal(0, .3 * s), q.normal(0, .3 * s), q.uniform(.3, .75) * s; W.beam((x + X, y - .05, z + Z), (x + X * 1.2, y + h, z + Z * 1.2), .025, .025, LEAF, bevel=0); W.dome((x + X * 1.2, y + h - .02, z + Z * 1.2), .10 * s, .07 * s, m, 7, 2)
bole_plain = bole; NEAR = {}       # NEAR: trunks somebody stands beside, (x, z): (from height, to height)
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wood_look.py')).read(), 'wood_look.py', 'exec')); exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wood_ground.py')).read(), 'wood_ground.py', 'exec'))        # the same things again, as they are seen from near

# ================================================================ the ground: a few islands, the rest is water
# the shores round them: outlines (x, z). bake/vast_wood.py says what stands on them
LAND_S = [(-90, 61), (-70, 57.5), (-48, 60.5), (-26, 57), (-12, 58), (12, 58), (30, 57), (52, 60), (70, 70), (76, 92), (60, 112), (30, 120), (-4, 122), (-40, 120), (-72, 114), (-96, 94)]
LAND_N = [(-78, 40), (-56, 42), (-40, 39), (-22, 42), (-6, 40.5), (12, 40.5), (24, 42), (42, 39), (58, 42), (70, 34), (69, 18), (56, 7), (36, 5), (20, 7), (9, 4), (-9, 4), (-24, 7), (-44, 3), (-70, 9), (-88, 15), (-104, 30), (-104, 41)]
LAND_W = [(-106, 36), (-92, 34), (-90, 48), (-88, 66), (-94, 80), (-106, 72)]
LAND_C = [(139, -8), (143, -18), (200, -19), (226, -17), (254, -6), (268, 22), (260, 56), (236, 78), (200, 86), (168, 82), (146, 64), (138, 40), (140, 14)]
def inside(P, x, z):
    """metres to the outline, less than 0 inside"""
    d, c = np.full(np.shape(x), 1e9), np.zeros(np.shape(x), bool)
    for (a, b), (A, B) in zip(P, P[1:] + P[:1]):
        t = np.clip(((x - a) * (A - a) + (z - b) * (B - b)) / ((A - a) ** 2 + (B - b) ** 2), 0, 1); d = np.minimum(d, np.hypot(x - a - t * (A - a), z - b - t * (B - b))); c ^= ((b > z) != (B > z)) & (x < (A - a) * (z - b) / ((B - b) if B != b else 1e-9) + a)
    return np.where(c, -d, d)
FLAT = [(0, 66, 16), (3, 32, 14), (0, 10, 13), (-52, 90, 13), (50, 92, 17), (-76, 64, 10), (242, 18, 17), (204, 52, 24), (212, 6, 10), (168, -4, 30)]
def shores(x, z, h, p):
    hill = np.clip(noise(p, .035) * 3.2 + noise(p, .09) * 1.1, -.5, 9); k = np.ones(np.shape(x))
    for a, b, r in FLAT: t = np.clip((np.hypot(x - a, z - b) - r) / 12, 0, 1); k = k * t * t * (3 - 2 * t)
    for P, y, m in ((LAND_S, 2.5, 1.), (LAND_N, 2.9, .9), (LAND_W, 2.6, .3), (LAND_C, 4.75, .55)):
        d = inside(P, x, z); s_ = np.clip(-d / 12, 0, 1); d = d + noise(p, .16) * 1.0 + noise(p, .45) * .4; f = np.clip(d / 5.5, 0, 1); h = np.maximum(h, y + hill * k * s_ * m + noise(p, .3) * .08 - (y + 7) * f * f * (3 - 2 * f))
    return h
ISLES = [(0, 67, 13.5, 11, 2.6), (3, 32, 10., 9, 3.), (0, 10, 8.6, 8.6, 3.2), (*CP, 25.5, 22.5, YC - .06), (152, -78, 8, 4, -.7), (131, -114, 9, 9, .4)]
def ground(x, z):
    p = np.stack([x, np.zeros_like(x), z], -1); h = np.full(np.shape(x), -7.); w = noise(p, .16) * 1.5 + noise(p, .45) * .5
    for a, b, rx, rz, y in ISLES: d = (np.hypot((x - a) / rx, (z - b) / rz) - 1) * min(rx, rz) + w; k = np.clip(d / 5.5, 0, 1); h = np.maximum(h, y - (y + 7) * k * k * (3 - 2 * k) + noise(p, .3) * .10 * (d > -2))
    h = shores(x, z, h, p); c = np.clip((-22.4 - z) / 2.4, 0, 1) * (np.abs(x - CP[0]) < 34) * (z > -40); return h * (1 - c) - 7 * c      # the camp ends at a bank: the gap behind it is too wide to jump
GRASS = M('grass', '#a4d68c', 2.6)
MOSS = lambda p: np.clip(np.array([.50, .86, .42]) + noise(p, .09)[:, None] * np.array([.12, .05, .06]), 0, 1)
SHORE_ = ((-112, 82, -4, 128, 1.9), (130, 274, -34, 92, 2.2), (116, 166, -130, -68, 2.))
for x0, x1, z0, z1, g_ in SHORE_: W.grid(x0, x1, z0, z1, 3.4, lambda x, z: ground(x, z) - .5, M('sand', '#4a4a30'), hole=lambda x, z, y: (y < -3.5) | (y > 1.5), solid=False); W.grid(x0, x1, z0, z1, g_, ground, GRASS, MOSS, hole=lambda x, z, y: y < -4.5)

# ================================================================ A the landing
Y = 2.6
E_('van', 6.8, Y - .1, 75.5, 215); E_('start', 0, Y + .1, 69, 180); E_('check', 0, Y, 69, 180, id='land', r=4); E_('npc', -5.2, Y, 60.2, 60, id='a0')
bole(-15, 80, 4.6, 58, seed=1); canopy(-15, 54, 80, 17, 1); [root(-15, 80, t, 5, 9, i) for i, t in enumerate((-20, 40, -75, 150))]; bole(17, 84, 3.4, 54, seed=2); canopy(17, 50, 84, 14, 2); [root(17, 84, t, 3.6, 7, i + 5, 1.2, .8) for i, t in enumerate((200, 250, 120))]
for k, (x, z, s) in enumerate(((10.5, 80.5, 1.7), (13.6, 72, 1.1), (-11, 73.5, 1.3), (-12.8, 63, .9), (11.5, 60, 1.2), (-8, 80, 1.)) ): W.blob((x, Y - .1, z), (s, s * .8, s * 1.1), M('rock', '#c8bfa4', 5.), k, .3, 1.3, 14)
# broken branches where the van came through
for a, b in (((9.8, Y, 79), (5, 5.4, 82)), ((2.6, Y, 79.6), (7, 4, 81.4))): limb([a, tuple((V(*a) + V(*b)) / 2 + V(0, .5, 0)), b], .24, .10, BARK, 8, solid=False)
hut(-7.6, Y, 72, 100, 2.4, 3., None, SHINGT, 1, False, False); lpost(-3.6, Y, 63, 30); lpost(4, Y, 57.4, -30); W.box((-8.4, Y, 65.6), (2.2, .5, .7), DECK, a=70)
with W.at(3.4, Y, 60.4, -24): [W.cyl((q, -.3, 0), .09, 2.5, LOG, 8) for q in (-1.5, 1.5)]; W.box((0, 1.15, 0), (3.7, 1.05, .12), M('planks', '#3d5a56', 1.4), bevel=.03); text('TALL ACRE', (0, 1.86, .07), .40, M('plain', '#ffe6a8', 2, .4)); text('MIND THE EDGE', (0, 1.36, .07), .20, M('plain', '#f0dfc2'))
crates(5.6, Y, 64, -30, (3, 2, 1), 'wwwwmw'); crates(-9.8, Y, 67.6, 80, (2, 1), 'wws'); crates(-5.4, Y, 77.6, 10, (2,), 'wa'); [glims(x, Y, z, a, 6, i, 1.4) for i, (x, z, a) in enumerate(((-12, 70, 70), (9.4, 58.6, 200), (13, 76, 250), (2, 80, 180)))]
# the boardwalk, with a hole in it
def walk(x0, z0, x1, z1, y, w=3.):
    L = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(x1 - x0, z1 - z0)); n = int(L / .5); q = np.random.RandomState(int(abs(z0) * 7))
    for i in range(n): t = (i + .5) / n; W.box((x0 + (x1 - x0) * t, y - .16, z0 + (z1 - z0) * t), (w * q.uniform(.95, 1.04), .16, L / n * .94), DECK if i % 4 else LOG, a=a + q.uniform(-1.4, 1.4), skip='y', bevel=.02)
    with W.at((x0 + x1) / 2, y, (z0 + z1) / 2, a):
        for X in (-w * .38, w * .38): W.box((X, -.42, 0), (.2, .26, L), LOG)
        for Z in np.arange(-L / 2 + .3, L / 2 + .2, 3.2): [W.cyl((X, -7, Z), .17, 7.6, LOG, 8) for X in (-w / 2 - .06, w / 2 + .06)]
walk(0, 57.6, 0.6, 50.6, Y); stump(1.6, -3, 47.6, 1.25, 5.7, 3); stump(3.4, -3, 44.4, 1.05, 6.1, 4); W.box((0, 0, 0), (.01, .01, .01), DECK, solid=False); E_('lost', -3.2, .9, 45.8, id='boot') if False else None
stump(-3.6, -3, 45.2, 1.3, 5.2, 6); E_('lost', -3.6, 2.35, 45.2, id='boot'); E_('say', 0.4, Y, 53, id='w_walk', r=4)
# the first island: Stowe's people are already here
Y = 3.
for t, x, z in (('packer', 1, 33), ('packer', 5, 31), ('packer', -2, 30), ('packer', 7, 34), ('mover', 3, 27), ('mover', -3, 27)): foe(t, x, Y, z, 0, 'isle')
container(9.6, Y, 27.8, 70, '#3b6fd6', 6, 2.5, True); filmlog(-5.4, Y, 33.6, 74, .8, 6.4); crates(6.6, Y, 38.4, -40, (2, 1), 'aww'); crates(-7, Y, 28, 60, (3, 2), 'wbwww'); lpost(-1.8, Y, 39.4, 20); E_('say', 2, Y, 39, id='w_isle', r=5); [glims(x, Y, z, a, 6, i + 9, 1.5) for i, (x, z, a) in enumerate(((10.4, 35, 250), (-6.6, 37, 120), (-5, 24.6, 20)))]

# ================================================================ B up the first tree
bole(*T1, 5.9, 62, seed=11, seg=64, flare=.42, foot=3.6); [root(*T1, t, 6.4, 9, i + 20) for i, t in enumerate((12, 150, 200, 262, 318))]; canopy(T1[0], 58, T1[1], 22, 11, 14)
for i, (t, y) in enumerate(((98, 4.6), (124, 6.3), (150, 8.), (175, 9.6))): shelf(T1, t, 7.9, y, 2., i)
for t, y, r_ in ((60, 7.2, 1.2), (74, 9.4, .9), (40, 13, 1.4), (110, 13.4, 1.), (20, 9, 1.1), (300, 6, 1.3), (330, 8.6, 1.), (200, 6.4, 1.)): shelf(T1, t, 6.4, y, r_)
ring(T1, 5.4, 11.2, 194, 238, Y1); ropes(arc(T1, 11.0, 200, 238, Y1)); x, z = pol(T1, 216, 5.7); door(x, Y1, z, 90 - 216, M('planks', '#b8503a', 1.4)); x, z = pol(T1, 229, 10.4); lpost(x, Y1, z, 30 - 216)
for t, tt, R in (('mover', 212, 9), ('mover', 226, 8.6), ('packer', 206, 8), ('packer', 218, 8)): x, z = pol(T1, tt, R); foe(t, x, Y1, z, 0, 'landing1')
x, z = pol(T1, 198, 6.9); crates(x, Y1, z, -100, (1,), 's'); x, z = pol(T1, 234, 6.9); crates(x, Y1, z, 40, (1, 1), 'wa')
x, z = pol(T1, 252, 8.7); E_('lift', x, Y1 - .1, z, id='u1', size=[3.4, .5, 2.8], to=[0, 6.95, 0], bob=0, sway=[0, 0, 0], T=9.); LIFT1 = (x, z)
[W.pipe([(LIFT1[0] + q, YD + 9, LIFT1[1]), (LIFT1[0] + q * .2, YD + 10.5, LIFT1[1])], .05, IRON, 6, solid=False) for q in (-1.2, 1.2)]; X, Z = pol(T1, 252, 5); W.beam((X, YD + 10.7, Z), (LIFT1[0] + (LIFT1[0] - X) * .3, YD + 10.7, LIFT1[1] + (LIFT1[1] - Z) * .3), .4, .5, LOG); W.beam((X, YD + 7.6, Z), (LIFT1[0], YD + 10.4, LIFT1[1]), .3, .36, LOG); W.cyl((LIFT1[0], YD + 10.1, LIFT1[1]), .5, .3, BRASS, 14, solid=False)
# the ring, all the way round but for the lift
ring(T1, 5.3, 11.4, 267, 267 + 324, YD); ropes(arc(T1, 11.2, 322, 550.4, YD, 20)); ropes(arc(T1, 11.2, 567, 591, YD, 3)); ropes(arc(T1, 11.2, 267, 308, YD, 5)); x, z = pol(T1, 272, 9.4); E_('check', x, YD, z, -10, id='ring', r=4)
x, z = pol(T1, 291, 7.2); hut(x, YD, z, 90 - 291, 1.9, 2.7, M('planks', '#c95a48', 1.8), SHINGB, 41, True, False, 'POST'); x, z = pol(T1, 303, 9.3); E_('npc', x, YD, z, 90 - 240, id='a1'); x, z = pol(T1, 290, 10); E_('say', x, YD, z, id='w_post', r=5)
[(lambda p: lpost(p[0], YD, p[1], 90 - t + 180))(pol(T1, t, 10.7)) for t in (330, 380, 430, 490, 550)]; x, z = pol(T1, 392, 9); crates(x, YD, z, 60, (2, 2, 1), 'wwwmw'); x, z = pol(T1, 440, 7.4); crates(x, YD, z, 20, (3, 1), 'wbws'); x, z = pol(T1, 540, 9); crates(x, YD, z, -80, (2, 1), 'waw'); x, z = pol(T1, 577, 8.4); crates(x, YD, z, 0, (1, 1), 'mm')
x, z = pol(T1, 470, 8.2); W.box((x, YD, z), (2.4, .5, .7), DECK, a=90 - 470); x, z = pol(T1, 510, 7.2); W.cyl((x, YD, z), .75, 1.5, M('planks', '#8f6a48', 1.2), 14); W.dome((x, YD + 1.5, z), .8, .35, BRASS, 14, 4)
shelf(T1, 455, 13.6, YD + .9, 1.3, 7); E_('lost', *(lambda p: (p[0], YD + 1.0, p[1]))(pol(T1, 455, 13.6)), id='umbrella')
for t, tt, R in (('packer', 385, 9), ('packer', 400, 8.4), ('packer', 372, 8), ('mover', 420, 9.4), ('drone', 500, 9), ('drone', 530, 9)): x, z = pol(T1, tt, R); foe(t, x, YD, z, 0, 'ring')

# ================================================================ C the rope bridge and the deck
tb = -45.; A = pol(T1, tb, 11.3); B = pol(MK, 180 + tb - 0, 18.7); bridge((A[0], YD, A[1]), (B[0], YD, B[1])); [ropes([(*pol(T1, tb + s * 7.2, 11.2)[:1], YD, pol(T1, tb + s * 7.2, 11.2)[1]), (*pol(T1, tb + s * 7.2, 11.25)[:1], YD, pol(T1, tb + s * 7.2, 11.25)[1])], wall=False) for s in (-1, 1)]
mx, mz = (A[0] + B[0]) / 2, (A[1] + B[1]) / 2; foe('drone', mx - 3, YD - 2, mz - 4, 0, 'bridge'); foe('drone', mx + 4, YD - 2, mz + 4, 0, 'bridge'); E_('say', mx, YD - 1, mz, id='w_bridge', r=5)
Y = YD; RM = 18.8
bole(*MK, 4.1, 64, seed=12, seg=56, flare=.5); [root(*MK, t, 4.6, 8, i + 30, .8) for i, t in enumerate((20, 95, 170, 240, 300))]; canopy(MK[0], 60, MK[1], 23, 12, 14); ring(MK, 3.6, RM, 0, 360, YD, step=5.); [W.beam((MK[0] + cos(t) * 3.6, 8.5, MK[1] + sin(t) * 3.6), (MK[0] + cos(t) * 14, YD - .5, MK[1] + sin(t) * 14), .5, .6, LOG) for t in np.linspace(0, 2 * pi, 13)[:-1]]
HUTS = [(38, 2.7, 'BREAD'), (72, 2.5, None), (104, 2.7, 'HATS'), (170, 2.5, None), (204, 2.8, 'KEYS'), (272, 2.9, 'TEA'), (334, 2.6, None)]
for i, (t, r_, s) in zip((0, 1, 2, 3, 4, 6, 8), HUTS): x, z = pol(MK, t, 19.4); hut(x, YD, z, 270 - t, r_, 3.1 + .3 * (i % 3), None, None, 50 + i, s is not None, True, s)
gaps = [-7.5] + sorted([(135 - 6.6), (135 + 6.6)] + [7.5]); edge = [h[0] for h in HUTS]; spans = [(7.5, 32), (44, 66), (80, 83.4), (92.6, 97), (110, 128.4), (141.6, 164), (176, 198), (210, 238.6), (248.2, 266), (278, 305), (314.4, 328), (340, 352.5)]
for a_, b_ in spans: ropes(arc(MK, RM - .2, a_, b_, YD, max(2, int((b_ - a_) / 9))))
for t in (20, 55, 82, 120, 152, 187, 222, 256, 288, 319, 346): x, z = pol(MK, t, 17.9); lpost(x, YD, z, 270 - t, 3.4)
for i, t in enumerate((38, 104, 170, 240, 304)): x, z = pol(MK, t, 17.6); garland((MK[0] + cos(math.radians(t)) * 4, YD + 7.4, MK[1] + sin(math.radians(t)) * 4), (x, YD + 4.2, z), 1.3)
def stall2(t, R, c, goods):
    x, z = pol(MK, t, R)
    with W.at(x, YD, z, 270 - t):
        W.box((0, 0, 0), (3., .95, 1.2), LOG, top=DECK); [W.cyl((X, 0, Z), .05, 2.6, LOG, 6) for X in (-1.4, 1.4) for Z in (-.7, .7)]; awning(0, 2.85, -.9, 0, 3.4, 2.1, c, .5); q = np.random.RandomState(int(t))
        for i in range(3): W.box((-1. + i, .95, .1), (.85, .2, .85), DECK, bevel=.02, skip='Y'); [W.blob((-1. + i + q.uniform(-.28, .28), 1.1 + q.uniform(0, .08), .1 + q.uniform(-.28, .28)), .13, M('plain', goods[i % len(goods)]), k, .08, 1, 6, solid=False) for k in range(8)]
stall2(222, 14.2, '#e2a33a', ['#8fc04f', '#f29a3a']); stall2(290, 13.8, '#3f8f94', ['#f4d34a', '#a85a2c'])
for t in range(0, 360, 60): x, z = pol(MK, t + 14, 4.7); W.box((x, YD, z), (2.2, .48, .7), DECK, a=90 - t - 14)
[glims(*(lambda p: (p[0], YD, p[1]))(pol(MK, t, 4.5)), 90 - t, 7, t, 1.3) for t in (40, 130, 200, 310)]
x, z = pol(MK, 158, 13.4); E_('vendor', x, YD, z, 110, id='deck'); x, z = pol(MK, 135, 15.5); E_('check', x, YD, z, 135, id='deck', r=5); E_('say', x, YD, z, id='w_deck', r=5); E_('zone', MK[0], YD, MK[1], id='deck', size=[14.6, 8, 14.6], round=1, door='shutter', music='fight')
def put(L, c, Y_, zone, w): [foe(t, *(lambda p: (p[0], Y_, p[1]))(pol(c, a, R)), 0, zone, w) for t, a, R in L]
put([('packer', 300, 10), ('packer', 320, 11), ('packer', 340, 9), ('packer', 350, 12), ('packer', 280, 10), ('mover', 310, 12), ('mover', 270, 12)], MK, YD, 'deck', 0); put([('mover', 60, 11), ('mover', 200, 11), ('mover', 330, 10), ('drone', 0, 10), ('drone', 90, 10), ('drone', 240, 10), ('packer', 30, 9), ('packer', 250, 9)], MK, YD, 'deck', 1); put([('lifter', 350, 10), ('lifter', 220, 10), ('packer', 20, 9), ('packer', 60, 9), ('packer', 100, 9), ('packer', 180, 10), ('mover', 290, 12), ('drone', 120, 11)], MK, YD, 'deck', 2)
for t, R, a, n, k in ((55, 15.4, 30, (3, 2, 1), 'wwbwaw'), (186, 15.4, 90, (3, 2), 'wswww'), (256, 15.6, 10, (3, 2, 1), 'wmwasw'), (322, 15.4, -40, (2, 1), 'saw'), (118, 14.8, 60, (2, 2), 'wwaw')): x, z = pol(MK, t, R); crates(x, YD, z, a, n, k)
x, z = pol(MK, 72, 19.4); E_('lost', x + 1.3, YD + 4.8, z - 1.1, id='wig')
# the way out: a gate, some steps, the post line
gx = MK[0] + RM; W.set
for s in (-1, 1): W.box((gx + .4, YD - .3, MK[1] + s * 3.3), (1.3, 5.9, 1.3), LOG, bevel=.1); W.lathe((gx + .4, YD + 5.6, MK[1] + s * 3.3), [(1.0, 0), (.6, .5), (.1, 1.2), (0, 1.25)], SHINGR, 12); lantern(gx - .4, YD + 4.6, MK[1] + s * 3.3, .15)
W.box((gx + .4, YD + 4.4, MK[1]), (1., 1.1, 7.8), LOG, bevel=.08); W.box((gx - .15, YD + 4.5, MK[1]), (.14, .9, 5.4), M('planks', '#3d5a56', 1.4)); text('POST LINE', (gx - .23, YD + 4.95, MK[1]), .52, M('plain', '#ffe6a8', 2, .6), -90)
E_('door', gx + .4, YD, MK[1], 90, id='shutter', w=5.5, h=4.4); ST = gx + 1.; slab([(ST - 1.3, MK[1] + 3.6), (ST + 3., MK[1] + 3.6), (ST + 3., MK[1] - 3.6), (ST - 1.3, MK[1] - 3.6)], YD - .3, YD - .01, DECK, DECKD, bottom=True); steps(ST + 1., YD, MK[1], 90, 5.6, 1.6, 5, .5, DECK); YS = YD + 1.6
slab([(ST + 3.3, MK[1] + 5.4), (ST + 13, MK[1] + 5.4), (ST + 13, MK[1] - 5.4), (ST + 3.3, MK[1] - 5.4)], YS - .35, YS, DECK, DECKD, bottom=True); [W.beam((ST + X, YS - .3, MK[1] + Z), (ST + X, -6, MK[1] + Z), .55, .55, LOG) for X in (4.4, 12) for Z in (-4.6, 4.6)]; [W.beam((ST + 4.4, 6 + q, MK[1] + Z), (ST + 12, 11 + q, MK[1] + Z), .25, .25, LOG, solid=False) for Z in (-4.6, 4.6) for q in (0, 6)]
ropes([(ST + 3.3, YS, MK[1] - 3.2), (ST + 3.3, YS, MK[1] - 5.2), (ST + 12.8, YS, MK[1] - 5.2), (ST + 12.8, YS, MK[1] - 2)]); ropes([(ST + 3.3, YS, MK[1] + 3.2), (ST + 3.3, YS, MK[1] + 5.2), (ST + 12.8, YS, MK[1] + 5.2), (ST + 12.8, YS, MK[1] + 2)])
for X in (6., 11.4): [W.cyl((ST + X, YS, MK[1] + Z), .16, 4.6, LOG, 10) for Z in (-3.8, 3.8)]
W.quad((ST + 4.6, YS + 4.4, MK[1] + 5.2), (ST + 12.8, YS + 4.4, MK[1] + 5.2), (ST + 12.8, YS + 6.6, MK[1]), (ST + 4.6, YS + 6.6, MK[1]), SHINGT); W.quad((ST + 12.8, YS + 4.4, MK[1] - 5.2), (ST + 4.6, YS + 4.4, MK[1] - 5.2), (ST + 4.6, YS + 6.6, MK[1]), (ST + 12.8, YS + 6.6, MK[1]), SHINGT); W.quad((ST + 4.6, YS + 4.38, MK[1] - 5.2), (ST + 12.8, YS + 4.38, MK[1] - 5.2), (ST + 12.8, YS + 4.38, MK[1] + 5.2), (ST + 4.6, YS + 4.38, MK[1] + 5.2), DECKD); lantern(ST + 8, YS + 4.4, MK[1] + 2.6, .4); lantern(ST + 8, YS + 4.4, MK[1] - 2.6, .4)
E_('check', ST + 6, YS, MK[1], 90, id='post', r=3.4); E_('say', ST + 7, YS, MK[1], id='w_line', r=4); crates(ST + 5, YS, MK[1] + 4, 0, (2,), 'sa'); crates(ST + 5, YS, MK[1] - 4, 0, (2, 1), 'awa'); W.box((ST + 9.6, YS, MK[1] - 4), (1.6, 1.3, 1.2), M('panel', '#c93a30', 2), bevel=.1); W.box((ST + 9.6, YS + .95, MK[1] - 3.38), (.8, .08, .03), DARKG)
rx = ST + 11.6; RAIL = [(rx, YS + 1., -26), (80, YS + 2.2, -29), (98, 20.6, -45), (116, 18, -49), (129, 15.6, -35), (123, 13.4, -17), (112, 11.6, -4), (117, 9.8, 12), (133, 8.3, 15), (146, 7.2, 3)]
E_('rail', pts=[list(map(float, p)) for p in RAIL], id='cable')
from scipy.interpolate import CubicSpline
_t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.array(RAIL), axis=0), axis=1))]; CS = CubicSpline(_t, np.array(RAIL))
def side(t0, t1, off, dy, n): o = []; [o.append((lambda p, d: [round(float(v), 2) for v in (p[0] + d[2] * off, p[1] + dy, p[2] - d[0] * off)])(CS(t), (lambda d: d / math.hypot(d[0], d[2]))(CS(t, 1)))) for t in np.linspace(t0, t1, n)]; return o
R2, R3 = side(26, 92, 4.6, .6, 7), side(70, _t[-1] - 16, -4.6, .5, 8); E_('rail', pts=R2, id='cable2'); E_('rail', pts=R3, id='cable3')
def through(pts, k=12):
    """the same curve as the game's rails: centripetal Catmull-Rom"""
    p = [np.array(q, float) for q in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; o = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t0 = 0.; t1 = t0 + np.linalg.norm(b - a) ** .5; t2 = t1 + np.linalg.norm(c - b) ** .5; t3 = t2 + np.linalg.norm(d - c) ** .5
        for t in np.linspace(t1, t2, k, endpoint=False): A1 = (t1 - t) / (t1 - t0) * a + (t - t0) / (t1 - t0) * b; A2 = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; A3 = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d; B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; o.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
    return np.array(o + [p[-2]])
RUN = through(RAIL)
for pts, r_ in ((RUN, .10), (through(R2), .085), (through(R3), .085)): W.pipe(pts - V(0, r_, 0), r_, M('panel', '#ffc93f', 1.), 8, solid=False); [W.cyl(tuple(pts[i] - V(0, .32, 0)), .16, .2, IRON, 8, solid=False) for i in range(4, len(pts), 9)]
# trees the line goes round; their arms carry it
for i, (x, z, r_) in enumerate(((112.5, -33, 4.4), (127, 0, 4.), (92, -30, 2.8), (103, -62, 3.6), (142, -38, 3.8), (98, 6, 3.4), (122, 30, 4.2))): bole(x, z, r_, 60, seed=40 + i, seg=32); [root(x, z, t, r_, 7, i * 5 + t, .8, .8) for t in (30, 150, 270)]; canopy(x, 56, z, 17, 40 + i, 10); [glims(x + cos(a) * r_ * 1.02, 13 + a, z + sin(a) * r_ * 1.02, 90 - math.degrees(a), 5, i, 1.8) for a in (.8, 2.9, 5.)]; [shelf((x, z), t, r_ + .5, 6 + q * 3.7 + i, 1.1 + .3 * (q % 2)) for q, t in enumerate((20, 140, 250, 330))]
for s_, tx, tz, r_ in ((62, 112.5, -33, 4.), (84, 112.5, -33, 4.), (108, 112.5, -33, 4.), (136, 127, 0, 3.8), (158, 127, 0, 3.8), (20, 92, -30, 2.6)):
    p = RUN[np.argmin(np.linalg.norm(RUN - CS(s_), axis=1))]; d = V(p[0] - tx, 0, p[2] - tz); d /= np.linalg.norm(d); W.beam((tx + d[0] * r_, p[1] + 1.8, tz + d[2] * r_), (p[0], p[1] - .35, p[2]), .3, .36, LOG); W.beam((tx + d[0] * r_, p[1] - 2.6, tz + d[2] * r_), (p[0] - d[0] * 1.5, p[1] - .4, p[2] - d[2] * 1.5), .22, .26, LOG)

# ================================================================ D the camp: Stowe's people pack the wood
Y = YC; cx, cz = CP
W.show = False; slab([(cx - 9, cz + 13), (cx + 14, cz + 13), (cx + 14, cz - 13), (cx - 9, cz - 13)], 2, Y, M('concrete', '#c9c0ae', 3.), CONCD); W.show = True; yard_floor(); W.show = False; slab([(cx - 21, cz + 9), (cx - 9.6, cz + 9), (cx - 9.6, cz - 3), (cx - 21, cz - 3)], 2, Y, DECK, DECKD); W.show = True; W.box((cx - 15.3, Y - 1.1, cz + 3), (11.4, .98, 12), DECKD, bevel=0, solid=False); yard_deck(); slab([(cx - 4, cz - 13.4), (cx + 4, cz - 13.4), (cx + 4, cz - 19), (cx - 4, cz - 19)], 2, Y, DECK, DECKD)
E_('check', cx - 17, Y, cz + 5, 90, id='camp', r=5); E_('say', cx - 16, Y, cz + 5, id='w_camp', r=6); E_('vendor', cx - 14.5, Y, cz - 4.4, 30, id='camp'); E_('npc', cx - 18.6, Y, cz + 8, 130, id='a2'); E_('zone', cx + 3, Y, cz, id='camp', size=[13.5, 9, 13.5], door='bar2', music='fight')
for x, z, a, c, y, l in ((12, -10, 0, '#3b6fd6', 0, 1), (15.6, -3, 90, '#4f9f94', 0, 0), (15.6, 4, 90, '#3b6fd6', 0, 1), (15.8, .6, 91, '#d94a35', 2.5, 0), (-6.6, 11.8, 2, '#d94a35', 0, 0), (-8.2, -10.6, 88, '#3b6fd6', 0, 1)): container(cx + x, Y + y, cz + z, a, c, logo=bool(l))
filmlog(cx + 4, Y, cz + 14.6, 4, 1.3, 11); filmlog(cx + 5, Y + 2.3, cz + 15.2, -3, 1.1, 10); filmlog(cx + 13.4, Y, cz + 10.4, 96, 1.1, 8); filmlog(cx - 13, Y, cz + 13, -14, 1., 7)
for i, (x, z, r_, h) in enumerate(((-2, 4, 1.7, .9), (5, -5, 2., 1.), (7.4, 5.4, 1.4, .8), (-3.4, -6.6, 1.3, .75))): stump(cx + x, Y, cz + z, r_, h, 60 + i)
put([], CP, Y, 'camp', 0); [foe(t, cx + x, Y, cz + z, 180, 'camp', w) for t, x, z, w in (('mover', 8, -6, 0), ('mover', 9, 3, 0), ('mover', 2, -10, 0), ('packer', 4, 0, 0), ('packer', 6, 2, 0), ('packer', 5, -2, 0), ('packer', 2, 8, 0), ('packer', 8, 8, 0), ('lifter', 10, 0, 1), ('drone', 4, 6, 1), ('drone', 4, -8, 1), ('drone', 9, -3, 1), ('mover', 10, 8, 1), ('mover', 1, -9, 1), ('lifter', 10, -5, 2), ('lifter', 10, 6, 2), ('packer', 2, 9, 2), ('packer', 4, 10, 2), ('packer', 1, -9, 2), ('packer', 4, -10, 2), ('mover', 12, 0, 2), ('drone', 6, 0, 2))]
crates(cx - 5, Y, cz + 9, 30, (3, 2), 'wbwaw'); crates(cx + 10.6, Y, cz - 7.2, 10, (3, 2, 1), 'wwwasw'); crates(cx + 9.4, Y, cz + 11.2, 0, (2, 2), 'swam'); crates(cx - 19.8, Y, cz - .4, 90, (2, 1), 'sam'); lamp(cx - 9.4, Y, cz + 4, 90, 4.4); lamp(cx + 13, Y, cz + 1, -90, 4.4); lamp(cx - 5, Y, cz - 14, 0, 4.4); lpost(cx - 20.4, Y, cz + 2, 90)
E_('door', cx, Y, cz - 13.8, 0, id='bar2', w=7.4, h=3.2); [(W.box((cx + s * 4.2, Y, cz - 13.8), (1.0, 3.6, 1.0), YEL, bevel=.08), W.lathe((cx + s * 4.2, Y + 3.6, cz - 13.8), [(.70, 0), (.0001, 1.5)], IRON, 4, 45, 405)) for s in (-1, 1)]; ropes([(cx - 3.9, Y, cz - 14.6), (cx - 3.9, Y, cz - 18.8)]); ropes([(cx + 3.9, Y, cz - 14.6), (cx + 3.9, Y, cz - 18.8)]); E_('lost', cx + 12.4, Y + 2.55, cz - 10.2, id='antler')
for sx, z0, z1 in ((-9.2, 9.8, 13), (-9.2, -13, -3.4), (14.2, 7.6, 13)): WALLS.append((cx + sx, cz + z0, cx + sx, cz + z1, Y, 3.5))
WALLS.append((cx - 9, cz - 13.4, cx - 4.2, cz - 13.4, Y, 5)); WALLS.append((cx + 4.2, cz - 13.4, cx + 14, cz - 13.4, Y, 5)); W.beam((cx - 9, Y + .5, cz - 13.3), (cx - 4.6, Y + .5, cz - 13.3), .3, 1., YEL); W.beam((cx + 4.6, Y + .5, cz - 13.3), (cx + 14, Y + .5, cz - 13.3), .3, 1., YEL)
with W.at(cx - 1, Y, cz + 18.6, 180):      # a crane that has a tree in its claws
    [W.beam((X, 0, Z), (X * .5, 15, Z * .5), .5, .5, ORG) for X in (-2.6, 2.6) for Z in (-2, 2)]; W.box((0, 15, 3), (1.8, 1.2, 17), ORG, bevel=.08); W.box((0, 16.2, -3), (3, 2.2, 3.4), NAVY, bevel=.15); W.pipe([(0, 15, 9.6), (0, 10.4, 9.6)], .06, IRON, 5, solid=False); text('STOWE', (.92, 15.6, 3), .8, M('plain', '#ffffff'), 90); text('STOWE', (-.92, 15.6, 3), .8, M('plain', '#ffffff'), -90)
filmlog(cx - 1, Y + 8.2, cz + 9, 24, 1.05, 9)

# ================================================================ E over the water on the hook
Y = YC; bx = cx; z0 = cz - 22
bole(bx - 19, z0 - 22, 4.2, 60, seed=72, seg=44, flare=.2, foot=2.5); canopy(bx - 19, 56, z0 - 22, 18, 72, 10); [root(bx - 19, z0 - 22, t, 4.4, 8, t, -2.8) for t in (140, 200, 260)]; bole(bx + 16, z0 - 38, 4., 60, seed=73, seg=44, flare=.1, foot=3); canopy(bx + 16, 56, z0 - 38, 18, 73, 10); [root(bx + 16, z0 - 38, t, 4.4, 8, t, -2.4) for t in (20, 330, 270)]
# rings of one row stand 17 to 20 m apart: a swing carries him 9 to 12 m past the ring before a hand has caught the next one (dev/rings.mjs)
HK = [(bx, Y + 9.6, z0 - 8.6, 'h1'), (bx - .6, Y + 9.6, z0 - 26.2, 'h2'), (bx - 1.6, Y + 10., z0 - 43.6, 'h3')]
limb([(bx - 17, 18.6, z0 - 22), (bx - 12.5, 19.8, z0 - 18.5), (bx - 7, 20.4, z0 - 15), (HK[0][0] - 1, 18.2, HK[0][2]), (bx + 4, 17.8, HK[0][2] + 2.4)], 1.2, .3); limb([(bx + 14, 19, z0 - 37), (bx + 7, 20.2, z0 - 29.5), (HK[1][0], 18.2, HK[1][2]), (bx - 5, 17.4, HK[1][2] + 1)], 1.1, .3); limb([(bx + 14, 20, z0 - 38), (bx + 7, 20.4, z0 - 42), (HK[2][0], 18.5, HK[2][2]), (bx - 6, 18, HK[2][2] - 1)], 1.1, .3)
for x, y, z, i in HK: E_('hook', x, y, z, id=i, len=6.2); W.pipe([(x, y + .3, z), (x, 18.2, z)], .05, ROPE, 6, solid=False)
E_('say', bx, Y, z0 + 5.6, id='w_hook', r=4); foe('drone', bx - 7, Y + 1.5, z0 - 19, 0, 'hooks'); foe('drone', bx + 7, Y + 1.5, z0 - 36, 0, 'hooks'); crates(bx + 13.3, Y + 1.2, z0 - 29.5, 0, (1,), 's'); E_('check', bx, Y, z0 + 6.6, 180, id='hooks', r=2.6)
# somebody left it on a stump nobody goes to
stump(bx + 13, -4, z0 - 29., 1.3, Y + 5.2, 74); E_('lost', bx + 13, Y + 1.25, z0 - 29., id='kettle')

# ---- what makes the big trunk a tree: a crown that stands round the saw cut like a wreath, more branches on the side where nobody climbs, huts of the people who live in it, a clod of earth with torn roots under it.
# Round 0, 0, the ground at 0 and the saw cut at YT. It hangs in the sky, goes through the hatch and stands in unit 4118 at a smaller size, so nothing reaches further out than TREER. Over the cut nothing comes nearer to its middle than 20.
# The way up is at 40 to 260 degrees: there the crown begins at 29, where nobody is, and leaves the lift at 259 free
TREER = 36.5
BOUGHS = [(272, 11, 24, 4.4, 5.2), (318, 9.5, 27, 5, 6.2), (0, 12, 26, 4.4, 5.6), (296, 18, 28, 5, 6.8), (342, 19, 28, 5, 6.8), (22, 20, 27, 4.6, 6.)]      # angle, height at the trunk, how far out, how much it climbs, size of its leaves
CROWN = [(8, 26, 29, 12, 7.2), (30, 27, 29, 14, 7.), (52, 29, 29, 11, 7.), (74, 29, 29.5, 14, 6.8), (96, 29, 29, 11.5, 7.), (118, 29, 29.5, 14, 6.8), (140, 29.5, 29, 11, 7.), (162, 30, 29, 14, 6.8), (184, 31.5, 29, 11, 6.6), (206, 31.5, 29, 13, 6.6), (228, 32.5, 29, 11, 6.2), (276, 29, 29, 14, 7.), (298, 26.5, 29.5, 13, 7.2), (320, 27, 29, 15, 7.2), (344, 26, 29.5, 13.5, 7.2)]
for k in range(3): W.kinds['crown%d' % k] = {**W.kinds['ball%d' % k], 'at': []}      # the same leaves under another name: these go up with the tree when the wood sinks away (src/gfx/scatter.js)
def leaves(x, y, z, R, seed, n):
    q = np.random.RandomState(seed)
    for i in range(n): a = i * 2.39996 + q.uniform(-.3, .3); d = R * math.sqrt((i + .3) / n); W.put('crown%d' % q.randint(3), x + cos(a) * d * .82, y + (1 - d / R) * R * .62 + q.uniform(-.14, .12) * R, z + sin(a) * d * .82, q.uniform(0, 360), R * q.uniform(.34, .46), np.clip(np.array([1, 1, .92]) * q.uniform(.78, 1.05), 0, 1))
def bough(t, y, r1, rise, c, seed, hall=False):
    q = np.random.RandomState(seed); P = lambda t, r, y: (cos(math.radians(t)) * r, y, sin(math.radians(t)) * r); a = t + q.uniform(-3, 3); up = rise > 8; m = (21.5 if up else (18.4 + r1) / 2); w = (.5 + c * .11) * (1.35 if up else 1); y1 = y + rise * (.22 if up else .45); g = 7 if hall else 12
    limb([P(t, 15.2, y - 2.4), P(t, 18.6, y - .2), P((t + a) / 2, m, y1), P(a, (m + r1) / 2, y + rise * .6), P(a, r1, y + rise)], w, w * .30, BARKG, g); leaves(*P(a, r1 - .3, y + rise - c * .1), c, seed, 11)
    for k in (-1, 1): b = a + k * q.uniform(9, 12); u = y + rise * (.62 if up else .95); limb([P((t + a) / 2, m, y1), P((a + b) / 2, (m + r1) / 2, (y1 + u) / 2 + .4), P(b, r1 - .8, u)], w * .5, w * .16, BARKG, max(6, g - 4)); leaves(*P(b, r1 - 1., u), c * .74, seed + 50 + k, 7)
def dress(hall=False):
    q = np.random.RandomState(808); P = lambda t, r, y: (cos(math.radians(t)) * r, y, sin(math.radians(t)) * r)
    with W.set(solid=False):
        # in the hall the front of the crown hangs lower, so that one sees who stands on the cut
        for i, b in enumerate(BOUGHS + CROWN):
            if hall and 44 < b[0] < 140: b = (b[0], 20, 23.5, 3, 5.)
            bough(*b, 9 + i, hall)
        for t, y, c_ in ((290, 12.6, 1), (333, 14.4, 2), (13, 5.4, 3), (312, 21.6, 4), (4, 20.6, 5), (276, 20.4, 6)):      # a light in every window: people live here
            x, _, z = P(t, 20.5, 0); ring((0, 0), 16.4, 22.9, t - 9.5, t + 9.5, y); ropes(arc((0, 0), 22.6, t - 9, t + 9, y, 5), wall=False); hut(x, y, z, 90 - t, 1.9, 2.7, None, None, 90 + c_); u, _, v = P(t + 7.4, 22.2, 0); lantern(u, y + 2.2, v, .2, 1.3)
        # under the ground, until it is pulled out of it
        low = -11.5 if hall else -99; W.lathe((0, 0, 0), [(.0001, -11.6), (6, -11.0), (12, -9.4), (17.4, -7.2), (20.6, -5.2), (19.4, -4.4), (.0001, -4.2)], M('plain', '#7a5638', 2, dirt=.3), 44)
        for k in range(34): t = k * 360 / 34 + q.uniform(-4, 4); u = q.uniform(6, 19.4); y = -11.4 + 6.4 * (u / 20) ** 2; w = q.uniform(-16, 16); limb([P(t, u * .8, y + 1.2), P(t + w * .3, u + .6, y - .6), P(t + w * .7, min(u + 1.8, 21), max(low, y - q.uniform(1.6, 3))), P(t + w, min(u + 2.4, 21.6), max(low, y - q.uniform(3, 6.4)))], q.uniform(.3, .75), .05, BARKD, 7)
# ================================================================ F round the big tree
W.group = 'tower'
bole(*GT, 17.6, YT + .55, -5, seed=80, flare=.12, foot=5., taper=.03, seg=132, n=34, m=BARKG, jag=.35)
W.group = 'main'
[root(*GT, t, 19, 15, i + 80, 2.6, 2.) for i, t in enumerate((10, 350, 134, 170, 205, 250, 290, 330))]
G = lambda t, R: pol(GT, t, R); TR = 17.7
def scaff(t0, t1, y, r2=23.6):
    """a floor on beams that go into the trunk: nothing hangs or stands under it"""
    ring(GT, TR - 2.2, r2, t0, t1, y, M('planks', '#d6b27e', 2.2), .22, False)
    for t in np.linspace(t0 + 1, t1 - 1, max(2, int((t1 - t0) / 9) + 1)):
        x, z = G(t, r2 - .3); W.cyl((x, y - .3, z), .085, 1.5, YEL, 8, solid=False)
        a, b = G(t, TR - 2.4), G(t, r2 - .1); W.beam((a[0], y - .39, a[1]), (b[0], y - .39, b[1]), .2, .28, IRON, solid=False)
    p = [(*G(t, r2 - .3)[:1], G(t, r2 - .3)[1]) for t in np.linspace(t0 + 1, t1 - 1, max(2, int((t1 - t0) / 8) + 1))]
    for (x0, z0_), (x1, z1) in zip(p, p[1:]): [W.beam((x0, y + q, z0_), (x1, y + q, z1), .06, .06, YEL, solid=False) for q in (1.05, .55)]; WALLS.append((x0, z0_, x1, z1, y, 1.5))
    m = (t0 + t1) / 2; x, z = G(m, r2 - .22); W.box((x, y + .42, z), (3.4, .62, .05), STOWE, a=90 - m, solid=False); text('STOWE', (*(lambda q: (q[0], y + .74, q[1]))(G(m, r2 - .19)),), .4, M('plain', '#ffffff'), 90 - m)
Y = 6.; ring(GT, TR - 2.2, 24.6, 46, 74, Y, DECK, .3); [W.cyl((*(lambda q: (q[0], -6, q[1]))(G(t, 23.8)),), .3, 12, LOG, 10, cap=False) for t in (47, 56, 64, 73)]; x, z = G(61, 21.6); E_('check', x, Y, z, 200, id='base', r=5); x, z = G(51, 20); E_('vendor', x, Y, z, 60, id='base'); x, z = G(69, 23.2); E_('npc', x, Y, z, 200, id='a3'); x, z = G(63, 22); E_('say', x, Y, z, id='w_base', r=4); x, z = G(47.6, 23.2); crates(x, Y, z, 40, (1, 1), 'aa'); x, z = G(71, 18.9); lpost(x, Y, z, 20)
ropes(arc(GT, 24.4, 46.6, 56, Y)); ropes(arc(GT, 24.4, 68.5, 73.6, Y, 2))
W.group = 'tower'; shelf(GT, 82.5, 20., 7.9, 2.1); shelf(GT, 95, 19.9, 9.9, 2.); scaff(106, 134, 12.); shelf(GT, 188, 19.9, 22., 2.); shelf(GT, 201, 19.9, 24., 2.); shelf(GT, 214, 19.9, 26., 2.); scaff(149, 177, 20.); scaff(225, 251, 28.); [shelf(GT, t, 18.2, y, r_) for t, y, r_ in ((40, 11, 1.6), (62, 14, 1.3), (75, 17, 1.8), (90, 22, 1.5), (120, 25, 1.7), (30, 19, 1.4), (55, 26, 1.9), (105, 31, 1.4), (160, 30, 1.7), (15, 28, 1.5), (190, 12, 1.8), (215, 9, 2.1), (240, 16, 1.6))]
[glims(*(lambda q: (q[0], y, q[1]))(G(t, 17.9)), 90 - t, 8, t, 2.4) for t, y in ((66, 8.4), (86, 13), (100, 18), (116, 16.6), (140, 24), (170, 27), (196, 29), (232, 33), (44, 15), (25, 10))]
with W.at(GT[0], 0, GT[1]): dress()
x, z = G(141.5, 20.6); E_('lift', x, 11.7, z, id='u2', size=[3.4, .5, 3.2], to=[0, 8.4, 0], bob=0, sway=[0, 0, 0], T=8.); x, z = G(258.8, 20.4); E_('lift', x, 27.8, z, id='u3', size=[3.6, .5, 3.4], to=[0, 10.3, 0], bob=0, sway=[0, 0, 0], T=9.)
for a, y0, y1 in ((137.4, 11.2, 24), (145.6, 11.2, 24), (254.4, 27.2, 42), (263.4, 27.2, 42)):      # the rails of the lifts, held by the trunk
    x, z = G(a, TR + .8); W.beam((x, y0, z), (x, y1, z), .24, .24, YEL); u, v = G(a, TR - 2.2); [W.beam((u, h_, v), (x, h_, z), .16, .16, IRON, solid=False) for h_ in np.arange(y0 + .5, min(y1, YT - 1), 3.2)]
W.group = 'main'
for t, tt, R, y, zn in (('mover', 116, 21, 12, 's1'), ('mover', 128, 21, 12, 's1'), ('packer', 112, 20, 12, 's1'), ('packer', 120, 20, 12, 's1'), ('packer', 124, 22, 12, 's1'), ('drone', 160, 21, 20, 's2'), ('drone', 172, 21, 20, 's2'), ('mover', 170, 21, 20, 's2'), ('packer', 164, 20, 20, 's2'), ('drone', 205, 24, 24, 's3'), ('mover', 236, 21, 28, 's4'), ('mover', 246, 21, 28, 's4'), ('packer', 240, 20, 28, 's4'), ('packer', 232, 20, 28, 's4'), ('packer', 243, 22, 28, 's4')): x, z = G(tt, R); foe(t, x, y, z, 90 - tt, zn)
for tt, R, y, n, k in ((131, 18.9, 12, (1, 1), 'wb'), (152, 18.9, 20, (1, 1), 'aw'), (174, 22, 20, (1,), 's'), (228, 18.9, 28, (1, 1), 'ws'), (247, 18.9, 28, (1, 1), 'aa')): x, z = G(tt, R); crates(x, y, z, 90 - tt, n, k)
x, z = G(160, 20.4); E_('check', x, 20, z, 200, id='up', r=4); E_('say', x, 20, z, id='w_up', r=4); W.group = 'tower'; shelf(GT, 188, 24.6, 20.6, 1.4); W.group = 'main'; x, z = G(188, 24.6); E_('lost', x, 20.7, z, id='plate')

# ================================================================ G the top
W.group = 'tower'; Y = YT
W.show = False; rings(GT, YT, 17.0, 34, 5, 72); W.show = True; disc_top(GT, YT, 17.0); W.lathe((GT[0], YT - .02, GT[1]), [(17.55, 0), (16.9, 0)], M('planks', '#8a6038', 2), 90)
q = np.random.RandomState(8)
for k in range(66):      # splinters and bark left standing round the edge
    t = k * 360 / 66 + q.uniform(-2, 2)
    if 253.5 < t < 264.5: continue
    x, z = G(t, 17.35); h_ = q.uniform(.55, 1.15); W.box((x, YT - .3, z), (1.75, h_ + .3, .5), BARK, a=90 - t + q.uniform(-4, 4), bevel=.08)
for t in (12, 100, 185, 330): x, z = G(t, 16.2); W.cyl((x, YT, z), .09, 3.4, YEL, 8); W.box((x, YT + 3.3, z), (.7, .5, .3), IRON, a=270 - t); W.box((x, YT + 3.36, z), (.56, .36, .34), M('plain', '#fff0cc', 2, .8), a=270 - t, solid=False)
for t in (40, 150, 215, 300):     # the cables it will hang from
    x, z = G(t, 17.9); W.box((x, YT - 1.4, z), (1.6, 2.6, .9), IRON, a=90 - t, bevel=.1)
W.group = 'main'
x, z = G(259, 14.6); E_('check', x, YT, z, 90 - 79, id='top', r=4); E_('say', x, YT, z, id='w_top', r=3.4); E_('zone', GT[0], YT, GT[1], id='top', size=[12.8, 14, 12.8], round=1, boss='foreman', music='boss')
for t, a, n, k in ((30, 60, (2, 1), 'saa'), (135, -50, (2, 1), 'saa'), (290, -20, (2, 1), 'saa'), (200, 70, (2,), 'aa')): x, z = G(t, 14.8); crates(x, YT, z, 90 - t, n, k)

# ================================================================ H the wood all round
q = np.random.RandomState(31); keep = [(0, 66, 21), (3, 32, 20), (*T1, 20), (*MK, 32), (66, -26, 14), (*CP, 36), (bx, -48, 19), (bx, -70, 17), (*GT, 40)]
for k in range(120):      # lily pads
    a = q.randint(0, 9); x, z = keep[a][0] + q.normal(0, keep[a][2] * 1.1), keep[a][1] + q.normal(0, keep[a][2] * 1.1)
    if float(ground(np.array([x]), np.array([z]))[0]) > -1.: continue
    s = q.uniform(.4, 1.3); W.lathe((x, .10, z), [(s, 0), (.0001, .02)], M('plain', q.choice(['#7f9a4a', '#92a85a', '#688a4c'])), 14, 20, 340, solid=False)
    if q.uniform() < .3: [W.blob((x + cos(t) * .09, .22, z + sin(t) * .09), (.10, .12, .10), M('plain', '#ffd8e2'), 1, .1, 1, 6, solid=False) for t in (0, 2.1, 4.2)]
for k in range(70):       # reeds round the islands
    a, b, rx_, rz_, y = ISLES[q.randint(0, 4)]; t = q.uniform(0, 6.28); x, z = a + cos(t) * (rx_ + 2.6), b + sin(t) * (rz_ + 2.6)
    with W.set(solid=False): [W.beam((x + u, -.8, z + v), (x + u * 1.6, q.uniform(1., 2.2), z + v * 1.6), .035, .035, M('plain', '#8a9a4c'), bevel=0) for u, v in q.normal(0, .35, (7, 2))]
boat(-11, 52, 40, '#c95a40', 1.); boat(18, 40, 200, '#3f8f94', 1.1); boat(140, 14, 120, '#e2a33a', 1.1)
# ferns, flowers, moss stones where nobody has to walk through them
WAY = [(0, 69, 4.), (0, 60, 3.4), (3, 32, 4.2), (0, 53, 3), (7, 75, 4.4), (-7.6, 72, 4), (6, 38, 2.6), (-7, 28, 2.4), (-5.4, 33.6, 3), (9.6, 27.8, 4)]
for k in range(260):
    i = q.randint(0, 5); a, b, rx_, rz_, y = ISLES[i]; t, f = q.uniform(0, 6.28), q.uniform(.45, 1.12) ** .7; x, z = a + cos(t) * rx_ * f, b + sin(t) * rz_ * f; y = float(ground(np.array([x]), np.array([z]))[0])
    if y < .2 or any(math.hypot(x - u, z - v) < w for u, v, w in WAY) or (i == 3 and abs(z - CP[1]) < 16.5 and -22.5 < x - CP[0] < 15.5) or (i == 3 and abs(x - CP[0]) < 6 and z < CP[1]) or math.hypot(x - T1[0], z - T1[1]) < 7: continue
    if k % 4 == 3: bloom(x, y, z, q.uniform(.8, 1.4), k)
    elif k % 9 == 4: s = q.uniform(.3, .8); W.blob((x, y, z), (s, s * .7, s), M('rock', '#b9bf98', 5.), k, .3, 1.4, 10, solid=False)
    else: fern(x, y, z, q.uniform(.8, 1.9), k)
for c, R, y, n_ in ((T1, 11.3, YD - .3, 26), (MK, RM, YD - .3, 34)): [(lambda p, L: liana(p[0], y, p[1], L, int(L * 90)))(pol(c, t + q.uniform(-4, 4), R), q.uniform(.8, 3.2)) for t in np.linspace(0, 360, n_)]
W.group = 'tower'
for t in range(0, 360, 24): p = pol(GT, t, 18.3); liana(p[0], YT - 6 + q.uniform(-6, 5) if t not in (96, 120, 144, 264) else 33, p[1], q.uniform(3, 7), t)
W.group = 'main'
for i, t in enumerate((20, 72, 135, 200, 256, 320)): p, o = pol(MK, t, 17.7), pol(MK, t + 50, 17.7); bunting((p[0], YD + 3.6, p[1]), (o[0], YD + 3.6, o[1]), .9, 22)
bunting((-3.6, 5.9, 63), (-7.6, 6.4, 70), .5, 10); p, o = pol(T1, 330, 10.7), pol(T1, 380, 10.7); bunting((p[0], YD + 3, p[1]), (o[0], YD + 3, o[1]), .6, 12)
VW = dict(globals()); exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vast_wood.py')).read(), 'vast_wood.py', 'exec'), VW); TT, HX, HZ = VW['TT'], VW['HX'], VW['HZ']      # names of its own, so that nothing here is overwritten

# ================================================================ I unit 4118: only the last scene goes there
SY = 140.; SX, SZ = 60., -20.
W.group = 'main'; HALL = M('concrete', '#b9b4ac', 4.); PAN = M('corrugated', '#8fa0b4', 3.)
# the tree has got smaller in the beam, as everything he takes. It stands on a pallet on the floor below, roots and all, and its cut looks over the edge of the gallery: this unit has no floor of its own, and only a thin catwalk in front, so that one sees the whole tree
SK = 4. / 17.5; BY = SY + 2.2 - YT * SK; FY = BY - 11.6 * SK - .7; TX, TZ = SX, SZ - 4; EDGE = SZ + 13.5
for x0, x1, z0, z1 in ((SX - 70, TX - 9, SZ - 22, EDGE), (TX + 9, SX + 70, SZ - 22, EDGE)): slab([(x0, z1), (x1, z1), (x1, z0), (x0, z0)], SY - 1, SY, HALL, CONCD)
slab([(TX - 9, SZ + 10), (TX + 9, SZ + 10), (TX + 9, TZ + 6.9), (TX - 9, TZ + 6.9)], SY - .24, SY, HALL, CONCD)
for k in range(10): W.box((TX - 8.1 + k * 1.8, SY - .25, TZ + 6.86), (1.8, .27, .1), YEL if k % 2 else IRON, bevel=0)
for k in range(10): W.box((TX - 8.1 + k * 1.8, SY - .25, SZ + 10.04), (1.8, .27, .1), YEL if k % 2 else IRON, bevel=0)
for k in range(70): W.box((SX - 69 + k * 2, SY - 1.02, EDGE + .06), (2, 1.04, .14), YEL if k % 2 else IRON, bevel=0) if not 30 <= k <= 38 else None
slab([(SX - 70, SZ + 40), (SX + 70, SZ + 40), (SX + 70, SZ - 22), (SX - 70, SZ - 22)], FY - 1, FY, HALL, CONCD)
W.box((SX, FY, SZ - 22.5), (140, SY + 34 - FY, 1), PAN); W.box((SX, SY + 34, SZ + 10), (140, 1, 60), NAVY); W.box((SX, FY, SZ + 41), (140, SY + 34 - FY, 1), PAN)
for i in range(-3, 5): x = SX - 9 + i * 18; W.box((x, FY, SZ + 3.2), (1.6, SY - 1 - FY, 1.6), YEL, bevel=.1); [W.beam((x, SY - 1.3, SZ + 3.2 + k * 1.), (x, SY - 5.4, SZ + 3.2 + k * .5), .3, .3, YEL) for k in (1,)]
for i in range(-3, 4):
    if abs(i) > 1: W.box((SX + i * 18, FY, SZ - 10), (17.2, SY - 1 - FY, 23.6), M('panel', '#3d5688' if i % 2 else '#4a6a8c', 3.), bevel=.05); W.box((SX + i * 18, FY + .2, SZ + 1.9), (13, 10.6, .3), M('corrugated', '#c9803c' if i % 2 else '#8fa0b4', 2.4), bevel=.03)
with W.set(solid=False): [W.box((SX + x, SY - 1.3, SZ + 8), (7, .2, .9), M('plain', '#e6f0ff', 2, .85)) for x in range(-54, 60, 18) if x]
W.light(TX - 1.6, BY + 4.4, TZ + 10, '#ffe0b0', 62.); W.light(TX + 1.6, BY + 2.6, TZ + 9.6, '#ffe8c8', 34.); W.light(TX, SY + 9.6, TZ + 1, '#fff0d0', 90.); W.light(TX, SY + 7, TZ + 9, '#ffeacc', 45.)
# the pallet, and chocks that hold the lump of earth
for k in range(3): W.box((TX - 5.2 + k * 5.2, FY, TZ), (.9, .4, 11.6), LOG, bevel=.05)
for k in range(9): W.box((TX, FY + .4, TZ - 5.2 + k * 1.3), (12., .3, 1.1), M('planks', '#c79c66', 2.2), bevel=.04)
for s in (-1, 1): W.box((TX + s * 4.9, FY + .7, TZ), (.7, .8, 6.), YEL, bevel=.08); W.box((TX, FY + .7, TZ + s * 4.9), (6., .8, .7), YEL, bevel=.08)
with W.at(TX, BY, TZ, 0, R=np.eye(3) * SK): bole(0, 0, 17.6, YT + .55, -5, seed=80, flare=.12, foot=5., taper=.03, seg=110, n=30, m=BARKG, jag=.35)
with W.at(TX, BY, TZ, 0, R=np.eye(3) * SK): W.low = True; dress(True); W.low = False
for s in (-1, 1): W.box((SX + s * 70, FY, SZ + 10), (1, SY + 34 - FY, 60), PAN)
for i in range(-3, 5): x = SX - 9 + i * 18; W.box((x, SY, SZ - 9.7), (.8, 30, 24.4), M('panel', '#3d5688', 3.), bevel=.05) if i not in (3, 4) else None; W.box((x, SY, SZ + 3.2), (1.6, 30, 1.6), YEL, bevel=.1)
W.box((SX, SY + 25, SZ + 2.8), (138, 5.4, 1.2), NAVY); [text(str(4118 + i), (SX + i * 18, SY + 27.7, SZ + 3.42), 2.2, M('plain', '#ffffff', 2, .5)) for i in range(-3, 4)]; [W.box((SX + x, SY + 33.6, SZ + 12), (9, .3, 1.2), M('plain', '#e6f0ff', 2, .85), solid=False) for x in range(-54, 60, 18)]
rings((TX, TZ), SY + 2.2, 17. * SK, 18, 5, 56)
LX, LZ = SX - 18, SZ - 7      # the lighthouse next door, with its light on
for i in range(4): y0, y1 = i * 4.4, (i + 1) * 4.4; rd = lambda y: 4.2 - y * .075; W.lathe((LX, SY, LZ), [(rd(y0), y0), (rd(y1), y1)], plaster('#e5533d' if i % 2 else WHITE), 32)
T = SY + 17.6; W.lathe((LX, T, LZ), [(2.7, 0), (3.2, .4), (3.6, .6), (3.6, .9), (2.1, .9)], CONC, 32); W.lathe((LX, T + .9, LZ), [(1.65, 0), (1.65, 2.3)], M('plain', '#ffe9a8', 2, 1.), 24); W.lathe((LX, T + 3.2, LZ), [(2.1, 0), (2.1, .15), (1.5, .7), (.5, 1.5), (.2, 1.7), (.12, 2.4), (0, 2.6)], TILET, 24); door(LX, SY + .1, LZ + 4.2, 0, M('planks', '#3f8f94', 1.4), 1.4, 2.4)
house(SX + 18, SY, SZ - 7, 0, 9, 8, 5.6, ROSE, 'dome', TILET, 'door', 3, foot=.2); filmlog(SX + 36, SY, SZ - 5, 84, 2.2, 13); filmlog(SX + 40, SY, SZ - 6, 88, 1.9, 13); house(SX - 36, SY, SZ - 7, 0, 10, 8, 7., BUTTER, 'hip', TILE, 'shop', 2, foot=.2); [container(SX + 54 + (k % 2) * 3, SY + (k // 2) * 2.5, SZ - 7, 90, c) for k, c in enumerate(('#d94a35', '#3b6fd6', '#4f9f94', '#ef8a3a'))]; boat_ = SX - 54; W.dome((boat_, SY, SZ - 6), 5, 6.5, TILET, 24, 8)

ROUTE = np.array([(0, 70), (0, 50), (3, 30), (-7, 14), (-6, 4), (8, 2), (36, -26), (66, -26), (80, -29), (98, -45), (116, -49), (129, -35), (123, -17), (112, -4), (117, 12), (133, 15), (150, 0), (178, -4), (168, -26), (168, -70), (164, -80), (148, -78), (133, -90), (132, -106), (146, -120), (154, -100)], float)
NEAR2 = [(a, b, 12) for a, b in TT] + [(HX, HZ, 8), (50, 92, 14), (-45, 49, 12), (242, 18, 12), (204, 52, 20), (213, 7, 6), (-63, 22, 10)]
def near(c):
    d = np.full(len(c), 1e9)
    for a, b in zip(ROUTE, ROUTE[1:]): e = b - a; t = np.clip(((c[:, 0] - a[0]) * e[0] + (c[:, 2] - a[1]) * e[1]) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(c[:, 0] - a[0] - e[0] * t, c[:, 2] - a[1] - e[1] * t))
    # decks, houses and logs off the way are fine enough to stand beside, the ground between them is coarser
    for a, b, r in NEAR2: d = np.minimum(d, 13 + 1.5 * np.maximum(0, np.hypot(c[:, 0] - a, c[:, 2] - b) - r))
    d = np.minimum(d, np.maximum(0, np.hypot(c[:, 0] - MK[0], c[:, 2] - MK[1]) - 19)); d = np.minimum(d, np.maximum(0, np.hypot(c[:, 0] - GT[0], c[:, 2] - GT[1]) - 18)); hi = np.where(np.hypot(c[:, 0] - GT[0], c[:, 2] - GT[1]) < 26, 42, 25); return np.where(c[:, 1] > 100, np.where(c[:, 1] < SY - 1.2, 20, np.where(c[:, 2] < SZ + 4, 8, 22)), np.maximum(d - 7, 0) + np.maximum(0, c[:, 1] - hi) * .8 + np.maximum(0, -c[:, 1]) * 6)
def scatter():
    """what grows on the islands, thick at the edges and round the trunks, thin where one walks"""
    q = np.random.RandomState(77); cnt = 0
    for k in range(17000):
        i = q.randint(0, 5); a, b, rx_, rz_, y = ISLES[i]; t, f = q.uniform(0, 6.28), q.uniform(0, 1.25) ** .6; x, z = a + cos(t) * rx_ * f, b + sin(t) * rz_ * f; y = float(ground(np.array([x]), np.array([z]))[0])
        if y < .15 or (i == 3 and abs(z - CP[1]) < 13.6 and -21.5 < x - CP[0] < 14.5) or (i == 3 and abs(x - CP[0]) < 4.5 and z < CP[1]) or math.hypot(x - T1[0], z - T1[1]) < 6: continue
        clump = float(n2(np.array([x]), np.array([z]), .42, 5.)[0]) + .5 * float(n2(np.array([x]), np.array([z]), 1.3, 2.)[0]); way = any(math.hypot(x - u, z - v) < w for u, v, w in WAY); u = q.rand(); cnt += 1
        if (way and u > .5) or clump < q.uniform(-.55, .25): continue
        W.put('grassA' if u < .42 else 'weed' if u < .62 else 'grassB' if u < .78 else 'fern' if u < .92 else 'toad' if u < .96 else 'daisy_', x, y - .03, z, q.uniform(0, 360), q.uniform(.55, 1.15) * (1 + 1.1 * max(0., clump)) * (.7 if way else 1.), (np.array([.72, .95, .42]) if u < .62 else np.array([.85, 1., .62]) if u < .92 else np.ones(3)) * q.uniform(.8, 1.12))
with W.set(solid=False): scatter()
if __name__ == '__main__':
    quick = 'quick' in sys.argv; E_('walls', w=[[round(float(v), 2) for v in x] for x in WALLS]); LIGHT = dict(az=247, el=27, sun=[1., .72, .42], sunI=4.2, sky=[1.05, 1.12, 1.2])
    from PIL import Image
    gx, gz = np.meshgrid(np.linspace(-130, 290, 512), np.linspace(-190, 170, 512)); h = ground(gx, gz); Image.fromarray(np.clip((h + 7) / 8 * 255, 0, 255).astype(np.uint8)).save('public/wood_sea.png')
    W.finish('wood', fine=1.6 if quick else 1.5, coarse=9 if quick else 8., near=near, rays=20 if quick else 128, light=LIGHT, probe=((-110, -1, -128), (276, 55, 128), 4.))
