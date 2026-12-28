"""The wide wood round the way through Tall Acre: shores one can walk on, more trees with decks, the clear-cut behind the camp, and the forest that goes on to the horizon.
Run inside wood.py. The way through itself (landing, first tree, market deck, post line, camp, hooks, big tree) stays where it was.
Trees, huts and stumps are shapes that are stored once (W.kind) and stand in many places: that is why so much more wood weighs less than before"""
import re, json
from scipy.interpolate import CubicSpline
import shapely.geometry as sg
from shapely.ops import unary_union
def plain(build):
    """for the inside of a kind: other kinds and lamps don't work in there"""
    def f(w):
        p, l = w.put, w.light; w.put = lambda *a, **k: None; w.light = lambda *a, **k: None
        try: build(w)
        finally: del w.put, w.light
    return f
HUTC = [('#d8a878', SHING), ('#c9796a', SHINGT), ('#8fb0a4', SHINGR), ('#cfa05e', SHINGB)]
def _hutk(c, roof, k, shop):
    def f(w): w.plain_roofs = True; hut(0, 0, 0, 0, 2.4, 3.1, M('planks', c, 1.8), roof, 60 + k, shop, False); w.plain_roofs = False
    return plain(f)
for k_, (c_, r_) in enumerate(HUTC): W.kind('hut%d' % k_, _hutk(c_, r_, k_, False), 300, 15, big=True, occ=True, lamp=(.8, 1.75, 3.2, '#ffbf78', 3.6))
for k_ in (0, 1): W.kind('hutS%d' % k_, _hutk(*HUTC[k_ + 1], k_ + 5, True), 200, 15, big=True, occ=True, lamp=(0, 1.9, 3.6, '#ffbf78', 4.5))
TRK = [(3.4, 5, .55, 0.), (3.1, 23, .75, .02), (3.8, 41, .5, -.015)]        # radius, seed, how wide the foot is, how much it leans
def _trunk(k):
    r, s_, fl, ln = TRK[k]
    def f(w):
        rad = bole_plain(0, 0, r, 66, -4., s_, fl, None, 18 if w.low else 26, .3, 5 if w.low else 15, 4.5, ln)
        if not w.low: relief((0, 0), rad, -.6, 11., seed=s_, da=.36, dy=.62, w=1.2, h=3.2, deep=.24)
    return plain(f)
for k_ in range(3): W.kind('trunk%d' % k_, _trunk(k_), 420, 20, big=True, occ=True)
def _head(k):
    def f(w):
        q = np.random.RandomState(70 + k)
        for i in range(6 if w.low else 8): a = i * 2.39996 + k; d = .74 * math.sqrt((i + .2) / 8); s = q.uniform(.36, .50); crown('olive' if (i + k) % 3 == 2 else 'branch', (cos(a) * d, (1 - d) * .42 + q.uniform(-.1, .1), sin(a) * d), (s, s * .62, s), 26 if not w.low else 21, .36, 300 + k * 10 + i, .10, ((1, 1, 1), (.82, .98, .74), (1.12, 1.06, .72)), up=.25)
    return plain(f)
for k_ in range(2): W.kind('head%d' % k_, _head(k_), 420, 30, big=True, occ=True)
W.kind('stumpk', plain(lambda w: (_bole(0, 0, 1., .5, -.6, 7, .35, BARK, 24, .05, 5), rings((0, 0), .5, .97, 4, 7, 24))), 170, 16, big=True)
def _decklet(w): ring((0, 0), 2.6, 7.2, 0, 360, 0, joists=not w.low); [W.pipe([(cos(t) * 7, 0, sin(t) * 7), (cos(t) * 7, 1.1, sin(t) * 7)], .07, LOG, 5) for t in np.linspace(0, 6.2832, 12)[:-1]]; [W.pipe([(cos(t) * 7, h_, sin(t) * 7) for t in np.linspace(0, 6.2832, 24)], .03, ROPE, 4, ends=False) for h_ in (.55, 1.05)]
def _lowdeck(w): w.low, l = True, w.low; _decklet(w); w.low = l
W.kind('decklet', plain(_lowdeck), 260, 40, big=True)
def solid_tree(x, y, z, r, seed=0, h=40.):
    with W.set(show=False, solid=True): W.lathe((x, y - 4, z), [(r * 1.55, 0), (r * 1.5, 4.), (r * 1.12, 6.4), (r * .98, 10), (r * .9, h)], BARK, 13)
def tree(x, y, z, s, k, solid=True, head=True):
    """one of the stored trunks and a crown. s: size, 1 is a trunk of 3.4 m"""
    W.put('trunk%d' % (k % 3), x, y, z, k * 67 % 360, s)
    if head: W.put('head%d' % (k % 2), x, y + 58 * s, z, k * 41 % 360, 17 * s ** .6 * (1 + .12 * (k % 3)), np.clip(np.array([1, 1, .9]) * (.84 + .05 * (k % 5)), 0, 1))
    if solid: solid_tree(x, y, z, TRK[k % 3][0] * s, k)
def khut(x, y, z, a, k, s=1., shop=False, solid=True):
    W.put('hutS%d' % (k % 2) if shop else 'hut%d' % (k % 4), x, y, z, a, s)
    if solid:
        with W.set(show=False, solid=True): W.lathe((x, y - .3, z), [(2.52 * s, 0), (2.52 * s, 3. * s)], DECK, 12); W.lathe((x, y, z), [(3.3 * s, 2.72 * s), (3.3 * s, 2.85 * s), (1.5 * s, 4.7 * s), (0, 6. * s)], DECK, 12)
def low_y(x, z): return float(ground(np.array([x]), np.array([z]))[0])

# ================================================================ decks on more trees
FREE = []            # where the forest must not stand: (x, z, radius)
def block(t, w): return ((t - w) % 360, (t + w) % 360)
def treetown(c, r, R, y, ways, huts, seed, h=62, foot=.5):
    """a trunk, a deck round it, huts on its edge (angle, kind, shop), ways out (angle, half width in m)"""
    y0 = max(-5, -5 if low_y(*c) < 0 else low_y(*c) - 3); NEAR[c] = (y - .3, y + 9); bole(*c, r, h, y0, seed=seed, seg=36, flare=foot); W.put('head%d' % (seed % 2), c[0], h - 5, c[1], seed * 31, 21); ring(c, r - .6, R, 0, 360, y, step=6.); FREE.append((*c, R + 9))
    for t, k, sh in huts: x, z = pol(c, t, R + .5); khut(x, y, z, 270 - t, k, 1., sh)
    stop = [(t, math.degrees(2.62 / R)) for t, _, _ in huts] + [(t, math.degrees(w / R)) for t, w in ways]; stop = sorted((t % 360, w) for t, w in stop)
    for (a, w), (b, v) in zip(stop, stop[1:] + [(stop[0][0] + 360, stop[0][1])]):
        if b - v - a - w > 3: ropes(arc(c, R - .2, a + w, b - v, y, max(2, int((b - v - a - w) / 12) + 1)))
    for t, w in ways: [lantern(*(lambda p: (p[0], y + 2.5, p[1]))(pol(c, t + s_ * math.degrees(w / R) * 1.15, R - .25)), .15) or W.cyl((*(lambda p: (p[0], y - .2, p[1]))(pol(c, t + s_ * math.degrees(w / R) * 1.15, R - .25)),), .09, 2.8, LOG, 7) for s_ in (-1, 1)]
def between(c0, R0, y0, c1, R1, y1, sag=1.1):
    t = math.degrees(math.atan2(c1[1] - c0[1], c1[0] - c0[0])); a, b = pol(c0, t, R0 - .1), pol(c1, t + 180, R1 - .1); bridge((a[0], y0, a[1]), (b[0], y1, b[1]), sag); FREE.extend((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 9) for u in np.linspace(0, 1, 6)); return t
def slide(pts, name):
    """a rail down, for fun: nothing in the way on it"""
    E_('rail', pts=[list(map(float, p)) for p in pts], id=name, free=True); P = through(pts); W.pipe(P - V(0, .1, 0), .10, M('panel', '#ffc93f', 1.), 8, solid=False); [W.cyl(tuple(P[i] - V(0, .32, 0)), .16, .2, IRON, 8, solid=False) for i in range(4, len(P), 9)]; FREE.extend((p[0], p[2], 7) for p in P[::6])
ang = lambda c, d: math.degrees(math.atan2(d[1] - c[1], d[0] - c[0]))
W1, W2, N1, E1, S1, S2 = TT = (-44., -8.), (-36., -58.), (10., -80.), (74., -72.), (38., 28.), (77., 14.)
YW1, YW2, YN1, YE1, YS1, YS2 = 19.5, 22., 20., 21., 14., 17.
treetown(W1, 3.6, 10.5, YW1, [(ang(W1, T1), 1.6), (ang(W1, W2), 1.6), (98, 2.2)], [(150, 0, 0), (200, 1, 0), (60, 2, 0)], 311)
treetown(W2, 4.2, 12., YW2, [(ang(W2, W1), 1.6), (ang(W2, N1), 1.6)], [(130, 3, 0), (178, 1, 1), (222, 0, 0), (290, 2, 0)], 312)
treetown(N1, 3.8, 12., YN1, [(ang(N1, W2), 1.6), (ang(N1, MK), 1.6)], [(200, 0, 1), (246, 2, 0), (292, 1, 1), (340, 3, 0), (110, 0, 0)], 313)
treetown(E1, 3.4, 9.5, YE1, [(ang(E1, MK), 1.6)], [(250, 3, 0), (330, 1, 0), (50, 0, 0)], 314)
treetown(S1, 3.6, 9.5, YS1, [(ang(S1, MK), 1.6), (ang(S1, S2), 1.6)], [(60, 1, 0), (120, 2, 0), (180, 0, 1)], 315)
treetown(S2, 3.4, 9., YS2, [(ang(S2, S1), 1.6), (116, 2.2)], [(230, 2, 0), (300, 3, 0), (20, 1, 0)], 316)
between(T1, 11.4, YD, W1, 10.5, YW1, .9); between(W1, 10.5, YW1, W2, 12., YW2); between(W2, 12., YW2, N1, 12., YN1); between(N1, 12., YN1, MK, RM, YD, 1.3); between(MK, RM, YD, E1, 9.5, YE1, .8); between(MK, RM, YD, S1, 9.5, YS1, .9); between(S1, 9.5, YS1, S2, 9., YS2, .8)
slide([(-45.6, 20.4, 3.6), (-51, 18, 12), (-62, 14.5, 20), (-65, 10.5, 31), (-55, 7, 36), (-42, 4.6, 32)], 'slideW'); slide([(72.6, 17.9, 24.0), (66, 15.6, 34), (54, 12, 40), (42, 8.6, 41), (30, 6., 37), (20, 4.4, 32)], 'slideS')
# the lookout: fungus steps round the trunk to a crow's nest, over the leaves of the lower wood
for i in range(6): shelf(W2, 20 + 34 * i, 6.3, YW2 + 1.7 + 1.75 * i, 1.55, i)
YL = YW2 + 12.2; NEAR[W2] = (YW2 - .3, YL + 5); ring(W2, 3.4, 7.6, 215, 505, YL); ropes(arc(W2, 7.4, 222, 505, YL, 24)); x, z = pol(W2, 330, 6.2)
with W.at(x, YL, z, -30): W.cyl((0, 0, 0), .07, 1.25, IRON, 8); W.beam((0, 1.2, .55), (0, 1.5, -.6), .2, .2, BRASS); W.beam((0, 1.17, .85), (0, 1.27, .5), .3, .3, BRASS, solid=False)
for t in (240, 300, 60, 120): x, z = pol(W2, t, 7.3); lpost(x, YL, z, 270 - t, 2.6)
# the garden deck: troughs of mushrooms, stalls
for t, R_ in ((20, 8.2), (70, 8.4), (150, 8.6), (268, 7.4)):
    x, z = pol(N1, t, R_)
    with W.at(x, YN1, z, 270 - t): W.box((0, 0, 0), (3., .6, 1.1), LOG, top=M('soil', '#8a6a4c', 1.4), bevel=.05); [W.put('toad', X, .6, Z, X * 90, q_, '#ffffff') for X, Z, q_ in ((-1.1, .1, 2.6), (-.4, -.2, 3.2), (.3, .15, 2.4), (1., -.1, 3.))]
for c, y, L in ((W1, YW1, (0, 120, 260)), (W2, YW2, (60, 250, 330)), (N1, YN1, (45, 175, 315)), (E1, YE1, (0, 100, 290)), (S1, YS1, (0, 150, 220)), (S2, YS2, (70, 270, 340))):
    for t in L: x, z = pol(c, t, {W2: 11.3, N1: 11.3}.get(c, 8.8)); lpost(x, y, z, 270 - t)
    x, z = pol(c, L[0] + 38, 5.6); W.box((x, y, z), (2.2, .48, .7), DECK, a=90 - L[0] - 38)
# chimes as long as a man, on the east tree
for i in range(7): x, z = pol(E1, 150 + i * 7, 6.4 + .3 * (i % 2)); h_ = 1.6 + .35 * i; W.pipe([(x, YE1 + 7.2, z), (x, YE1 + 6.2, z)], .02, ROPE, 4, solid=False); W.lathe((x, YE1 + 6.2 - h_, z), [(.13, 0), (.13, h_), (.02, h_ + .06)], BRASS, 10, solid=False)
limb([(E1[0] - 2.4, YE1 + 7.4, E1[1] + 1.2), (E1[0] - 5, YE1 + 7.6, E1[1] + 2.2), (E1[0] - 7.4, YE1 + 7.3, E1[1] - .8)], .3, .14, BARK, 8, solid=False)

# ================================================================ the south shore: houses at the feet of the trees
def hollow(x, z, y, R, r, h, face, seed=0):
    """a trunk somebody lives in: a round room, a door to `face`"""
    g = 24; a0, a1 = face + g, face + 360 - g; hd = 3.1
    with W.set(solid=True): W.lathe((x, y - 2, z), [(R * 1.35, 0), (R * 1.18, 2.4), (R * 1.03, 2 + hd)], BARK, 40, a0, a1); W.lathe((x, y - .2, z), [(r, hd + .2), (r, 0)], M('planks', '#c99b6c', 1.6), 32, a0, a1); W.lathe((x, y + hd, z), [(R * 1.03, 0), (R * .92, 5), (R * .82, 14), (R * .7, 58)], BARK, 40)
    for t in (a0, a1): c_, s_ = cos(math.radians(t)), sin(math.radians(t)); p, o = V(x + s_ * r, y - .3, z + c_ * r), V(x + s_ * R * 1.12, y - .3, z + c_ * R * 1.12); up_ = V(0, hd + .4, 0); [W.quad(*f_, OAK) for f_ in ((p, o, o + up_, p + up_), (o, p, p + up_, o + up_))]
    W.lathe((x, y + .02, z), [(r + .2, 0), (.0001, 0)], M('planks', '#b98a5e', 1.8), 30); W.lathe((x, y + hd, z), [(.0001, 0), (R * 1.06, 0)], OAKD, 30)
    with W.at(x, y, z, face): W.beam((-3., hd - .15, R * 1.06), (3., hd - .15, R * 1.06), .5, .5, LOG); lantern(-1.9, hd - .3, R * 1.1 + .4, .2); lantern(1.9, hd - .3, R * 1.1 + .4, .2); lantern(0, hd - .05, 0, .3, 1.3); W.light(0, 2., 0, '#ffbf78', 9.); W.box((-r * .55, 0, -r * .45), (2.1, .5, 1.2), OAK, a=40, top=M('cloth', '#c9604a', 1.)); W.cyl((r * .4, 0, -r * .35), .75, .75, OAK, 16); [W.cyl((r * .4 + cos(t) * 1.2, 0, -r * .35 + sin(t) * 1.2), .28, .45, OAK, 10) for t in (.3, 2.6, 4.4)]; W.put('jar', r * .4, .77, -r * .35, 0, 1.6, '#c9503f')
    [root(x, z, 90 - face + t, R * 1.1, 9, seed + i, y + 1.2, 1.2) for i, t in enumerate((50, 100, 150, 210, 255, 310))]; [small_shelf(x + sin(t) * R * 1.02, y + 4 + i * .9, z + cos(t) * R * 1.02, .8) for i, t in enumerate(np.linspace(0, 5.6, 9))]; W.put('head0', x, y + 58, z, 10, 25); FREE.append((x, z, R + 8))
HX, HZ = -52., 90.; hollow(HX, HZ, low_y(HX, HZ) + .12, 6.6, 4.9, 60, 100, 5)
for x, z, a, k in ((-35, 77, 200, 0), (-30, 95, 280, 1), (-67, 80, 60, 2), (-68, 101, 110, 3), (-44, 109, 170, 0)): khut(x, low_y(x, z) + .1, z, a, k, 1.15); FREE.append((x, z, 8)); lpost(x + 3.6 * sin(math.radians(a + 40)), low_y(x, z), z + 3.6 * cos(math.radians(a + 40)), a)
def bigcap(x, z, h, r, seed=0):
    """a mushroom as large as a table, or a room"""
    y = low_y(x, z); W.lathe((x, y - .6, z), [(r * .34, 0), (r * .22, h * .5), (r * .26, h + .2)], CAPU, 14); shelf((x - .01, z), 0, .01, y + h, r, seed)
def tunnel(x, z, y, a, L, R, r, m=BARKG, seed=0):
    """a fallen giant one can walk through. a: which way it lies"""
    n = 36; T = np.linspace(0, 2 * pi, n + 1); K = max(4, int(L / 3)); q = np.random.RandomState(seed)
    with W.at(x, y + r * .82, z, a):
        for rr, m_, s_ in ((R, m, 1), (r, M('plaster', '#c08a58', 3.), -1)):
            v = np.array([[cos(t) * rr * (1 + (.05 * sin(t * 7 + seed) + .03 * sin(k * 2.1)) * (s_ > 0)), sin(t) * rr * (1 + .04 * sin(t * 5) * (s_ > 0)), -L / 2 + L * k / K] for k in range(K + 1) for t in T]); i, j = [e.ravel() for e in np.meshgrid(np.arange(K), np.arange(n), indexing='ij')]; o = i * (n + 1) + j; f = np.r_[np.c_[o, o + 1, o + n + 2], np.c_[o, o + n + 2, o + n + 1]]
            W.mesh(v, f if s_ < 0 else f[:, ::-1], np.array([[t * rr, L * k / K] for k in range(K + 1) for t in T]), m_, n=np.array([[cos(t) * s_, sin(t) * s_, 0] for k in range(K + 1) for t in T]))
        for e in (-1, 1): W.lathe((0, 0, e * L / 2), [(R * .98, 0), (r, 0)], M('plaster', '#e0b27a', 3.), n, R=rot(90 * e))
        W.box((0, -r * .80, 0), (r * 1.25, .14, L - .5), DECK, bevel=.02); [lantern(0, r * .97, Z, .25, 1.2) for Z in np.arange(-L / 2 + 4, L / 2 - 2, 7)]
        [small_shelf(cos(t) * R, sin(t) * R, Z, .7) for t, Z in zip(q.uniform(.2, 2.9, 12), q.uniform(-L / 2, L / 2, 12))]
tunnel(50, 92, 2.5, 62, 30, 4.4, 3.4, seed=3); FREE.extend((50 + 0.88 * u, 92 + .47 * u, 9) for u in (-15, -7, 0, 7, 15))
# over the river: a fallen trunk with boards on it, a rope bridge
with W.at(-45, 0, 49.4, -10): W.lathe((0, 1.35, 13.5), [(2.1, 0), (1.9, 27)], BARK, 26, R=rot(-90)); [W.box((0, 3.18, -11 + i * .5), (1.9 + .2 * (i % 3), .12, .44), DECK if i % 3 else LOG, bevel=.02) for i in range(45)]; [W.beam((0, 2.4, s * 14.6), (0, 3.24, s * 11), 1.9, .2, DECK) for s in (-1, 1)]
bridge((43, 2.75, 58), (41, 3.1, 40.5), .35); FREE.extend(((-45, 50, 12), (42, 49, 9)))
# the mill on the pond
MX_, MZ_ = -76., 64.; my = low_y(MX_, MZ_) + .1; khut(MX_, my, MZ_, 150, 1, 1.5); FREE.append((MX_, MZ_, 11)); W.beam((MX_, 2.6, MZ_), (MX_ + .3, 2.6, MZ_ - 8.6), .4, .4, LOG)
WHEEL = (MX_ + .3, 2.6, MZ_ - 8.2); W.group = 'own:wheel'
with W.at(*WHEEL), W.set(solid=False):
    for s in (-.7, .7): [W.pipe([(cos(t) * rr, sin(t) * rr, s) for t in np.linspace(0, 2 * pi, 25)], .10, LOG, 6, ends=False) for rr in (3.2, 2.5)]; [W.beam((0, 0, s), (cos(t) * 3.2, sin(t) * 3.2, s), .16, .12, LOG) for t in np.arange(8) * pi / 4]
    for t in np.arange(16) * pi / 8: a, b, n_ = V(cos(t) * 2.4, sin(t) * 2.4, 0), V(cos(t) * 3.3, sin(t) * 3.3, 0), V(-sin(t), cos(t), 0) * .04; z_ = V(0, 0, .72); W.quad(a - z_ + n_, a + z_ + n_, b + z_ + n_, b - z_ + n_, DECK); W.quad(b - z_ - n_, b + z_ - n_, a + z_ - n_, a - z_ - n_, DECK)
W.group = 'main'

# ================================================================ the north shore: a grove of giant mushrooms, a landing place for boats
for i, (x, z, h_, r_) in enumerate(((-58, 28, 1.7, 2.2), (-63, 25, 3.4, 2.4), (-67.5, 21, 5.2, 2.3), (-64, 16, 7., 2.5), (-58, 15, 8.8, 2.8), (-72, 29, 2.2, 1.8), (-54, 21, 3., 1.7), (-26, 34, 2.4, 1.9), (-24, 30.5, 1.4, 1.4), (24, 14, 2., 1.8), (27, 17, 3.4, 2.1))): bigcap(x, z, h_, r_, i)
FREE.append((-63, 22, 14)); FREE.append((25, 15, 8))
walk(62, 42, 72, 52, 2.6, 2.6); boat(73, 46, 60, '#c95a40', 1.1); boat(66, 54, 20, '#3f8f94', 1.); boat(-60, 51, 90, '#e2a33a', 1.); boat(24, 49, 100, '#c95a40', 1.); FREE.append((64, 44, 12))

# ================================================================ the clear-cut: what the camp has left of the wood
YK = 4.8
tunnel(204, 52, low_y(204, 52) - .1, 68, 44, 6.4, 5.2, seed=9); FREE.extend((204 + .93 * u, 52 + .37 * u, 11) for u in (-20, -10, 0, 10, 20))
def pile(x, z, a, n, r=1.05, L=9.):
    y = low_y(x, z) - .05
    with W.at(x, 0, z, a): [filmlog(0, y + j * r * 1.74, (i - (n - j - 1) / 2) * r * 2.05, 0, r, L) for j in range(n - 1) for i in range(n - j)]
    FREE.append((x, z, 8))
for x, z, a, n in ((186, 34, 12, 3), (222, 34, 100, 3), (160, 46, 60, 3), (176, 64, -20, 3), (236, 62, 30, 3)): pile(x, z, a, n)
# the saw: a shed without walls, a blade as tall as a house
SX_, SZ_ = 242., 18.; sy = low_y(SX_, SZ_) + .12; FREE.append((SX_, SZ_, 18)); steel = M('panel', '#8fa0b4', 2.4)
with W.at(SX_, sy, SZ_, -90):
    W.box((0, -.9, 0), (17, .92, 22), CONCD, top=M('concrete', '#c9c0ae', 3.), bevel=.03); [W.box((X, 0, Z), (.6, 9.2 + (X > 0) * 1.8, .6), ORG, bevel=.05) for X in (-7.8, 7.8) for Z in (-10, -3.3, 3.3, 10)]
    for Z0 in np.arange(-11, 11, 5.5): W.quad((-8.6, 9.1, Z0 + 5.5), (8.6, 11.1, Z0 + 5.5), (8.6, 11.1, Z0), (-8.6, 9.1, Z0), M('corrugated', '#7f95a8', 2.6)); W.quad((-8.6, 9.05, Z0), (8.6, 11.05, Z0), (8.6, 11.05, Z0 + 5.5), (-8.6, 9.05, Z0 + 5.5), steel)
    W.box((0, 0, 5.8), (3., 1.1, 8.5), steel, bevel=.08); W.box((0, 0, -6.3), (3., 1.1, 7.6), steel, bevel=.08); filmlog(0, 1.1, 6.2, 90, 1.2, 8.); W.lathe((0, 2.3, -9.8), [(1.18, 0), (1.18, 6.6)], BARK, 20, R=rot(90)); [W.box((-1.9, 0, Z), (.5, 4.2, .5), YEL, bevel=.05) for Z in (-.9, .9)]; W.beam((-1.9, 3.1, -1.3), (-1.9, 3.1, 1.3), .4, .4, IRON); [lantern(X, 8.6, Z, .4, 1.5) for X in (-4, 4) for Z in (-6, 6)]
    BLADE = W.world(-.6, 3.1, 0); W.group = 'own:blade'
    with W.set(solid=False): t_ = np.linspace(0, 2 * pi, 73); rr = np.where(np.arange(73) % 3 == 0, 3.05, 2.75); [W.mesh([(e, 3.1, 0)] + [(e, 3.1 + sin(t) * u, cos(t) * u) for t, u in zip(t_, rr)], [[0, 1 + i, 2 + i] if (e > -.6) else [0, 2 + i, 1 + i] for i in range(72)], [(0, 0)] + [(sin(t) * u, cos(t) * u) for t, u in zip(t_, rr)], M('steel', '#c4cacc', 1.2, wear=.3), n=np.tile(V(1 if e > -.6 else -1, 0, 0), (74, 1))) for e in (-.56, -.64)]; W.cyl((-.75, 3.1, 0), .5, .3, IRON, 16, R=rot(0, 0, -90))
    W.group = 'main'
# containers one on the other: the view over the whole clear-cut is up there
for x, y, z, a, c in ((214, 0, 6, 20, '#3b6fd6'), (214.6, 0, 9.2, 20, '#d94a35'), (209, 0, 11, 110, '#4f9f94'), (213.6, 2.5, 7.4, 24, '#4f9f94'), (208, 0, -2, 70, '#d94a35'), (214.2, 5., 7.2, 100, '#3b6fd6'), (150, 0, 34, 40, '#3b6fd6'), (153, 0, 37.6, 44, '#ef8a3a')): container(x, low_y(214, 8) - .05 + y if x > 200 else low_y(x, z) - .05, z, a, c)
FREE.extend(((212, 6, 9), (151, 36, 8)))
with W.at(196, low_y(196, 22), 22, 40): W.cyl((0, -.2, 0), .8, .5, IRON, 14); [W.cyl((cos(t) * 2.6, -.1, sin(t) * 2.6), .42, .6, LOG, 10) for t in np.arange(5) * 1.2566]; W.light(0, 1., 0, '#ff9a4a', 9.)
FREE.append((196, 22, 7))
# a wall of felled trunks standing on end along the north bank, out into deep water on both sides: the only way to the ropes is the gate of the camp
def wall_of(P, h=11.5, r=1.05):
    q = np.random.RandomState(12); L = sg.LineString(P)
    for d in np.arange(0, L.length, r * 1.72): p = L.interpolate(d); hh = h + q.uniform(-.7, .9); r_ = r * q.uniform(.95, 1.12); W.lathe((p.x, -3, p.y), [(r_, 0), (r_ * .96, 3 + YK + hh)], BARK, 9); rings((p.x, p.y), YK + hh, r_ * .97, 3, 3, 11)
    for y_ in (YK + 3, YK + 8.4):
        for a, b in zip(P, P[1:]): W.beam((a[0], y_, a[1] + 1.05), (b[0], y_, b[1] + 1.05), .28, .3, LOG, solid=False)
wall_of([(163, -18.3), (145, -18.6), (138.4, -17), (134.6, -10)]); wall_of([(173, -18.3), (200, -19.6), (228, -18), (238, -15.6), (243.4, -22)])
# trunks across over the gate, so that nobody jumps it while it is shut
for i in range(4): filmlog(168, YK + 3.75 + i * 2.05, -19., 0, 1.12, 11.6 - .5 * (i % 2))
for x in (164.6, 171.4): lantern(x, YK + 3.7, -17.5, .3)
# no gaps in the wall and between it and the trunks over the gate: one could climb in from a container and not get out
with W.set(show=False, solid=True):
    for P in ([(162, -18.3), (145, -18.6), (138.4, -17), (134.6, -10)], [(174, -18.3), (200, -19.6), (228, -18), (238, -15.6), (243.4, -22)]):
        for (x, z), (X, Z) in zip(P, P[1:]): W.box(((x + X) / 2, -1, (z + Z) / 2), (math.hypot(X - x, Z - z) + .6, YK + 12.2, 1.9), BARK, a=math.degrees(math.atan2(-(Z - z), X - x)), bevel=0)
    for x in (162.25, 173.75): W.box((x, -1, -18.7), (3.9, YK + 13.1, 3.1), BARK, bevel=0)
q = np.random.RandomState(55); LC = sg.Polygon(LAND_C)
STUMPS = []
for _ in range(900):
    x, z = q.uniform(136, 268), q.uniform(-18, 84); r = q.uniform(.9, 3.3) if q.rand() < .8 else q.uniform(3.3, 4.6)
    if len(STUMPS) > 74 or not LC.buffer(-r - 1.5).contains(sg.Point(x, z)) or math.hypot((x - CP[0]) / 27, (z - CP[1]) / 24) < 1 or any(math.hypot(x - a, z - b) < c * .8 + r for a, b, c in FREE) or any(math.hypot(x - a, z - b) < r + s_ + 1.6 for a, b, s_ in STUMPS): continue
    STUMPS.append((x, z, r)); y = low_y(x, z); k = r * .97; W.put('stumpk', x, y + .1, z, q.uniform(0, 360), r, np.array([1, 1, 1]) * q.uniform(.85, 1.05))
    with W.set(show=False, solid=True): W.cyl((x, y - .6, z), r, .7 + r * .5, BARK, 12)

# mossy humps where a root and the trunk leave a hole that Hob slides into and does not get out of (found by dev/stuck.mjs)
HUMPS = [(-58.1, 87.4, 1.5), (-54.5, 84.0, 1.3), (-48.8, 84.0, 1.3), (138.4, -107.1, 2.0), (-57.8, 94.0, 1.2)]
with W.set(show=False, solid=True):          # the posts of the market gate are hollow: nobody pulls himself up into one
    for s_ in (-1, 1): [W.box((55.25, YD + h_, MK[1] + s_ * 3.3), (1.0, .1, .5), OAK, bevel=0) for h_ in (.5, 1.3)]
# from root to root round the great tree, just over the water: whoever falls down there walks back to the foot of the lifts on them
for i, (t, y) in enumerate(((35, 6.0), (25, 5.9), (98, 6.5), (109, 6.2), (120, 5.9), (147.5, 5.7), (156, 5.7), (182.5, 5.8), (191.5, 5.5), (216, 5.4), (227.5, 5.7), (239, 5.5), (260.5, 5.6), (270, 5.9), (279.5, 5.6), (300.5, 5.6), (310, 5.9), (319.5, 5.6))): shelf(GT, t, 19.3, y, 1.8, i)
def humps(): [W.blob((x, low_y(x, z) + r * .35, z), r, GRASS.but(tint=np.array([.50, .86, .42])), i, .16, 1.3, 14, .95, solid=True) for i, (x, z, r) in enumerate(HUMPS)]
# ================================================================ the forest
q = np.random.RandomState(91); LANDS_ = unary_union([sg.Polygon(p) for p in (LAND_S, LAND_N, LAND_W)]); TREES = []
LINE_ = [(67.4, -26.0), (74.841, -26.624), (80.864, -29.575), (86.071, -34.001), (91.064, -39.051), (96.445, -43.875), (102.732, -47.628), (109.683, -49.521), (116.647, -48.798), (122.892, -45.103), (127.447, -39.296), (129.309, -32.459), (128.155, -25.489), (124.635, -19.013), (119.541, -13.547), (114.494, -8.49), (111.666, -2.506), (112.372, 4.688), (116.128, 11.151), (122.176, 14.912), (129.42, 15.64), (136.628, 13.671), (142.565, 9.345), (146.0, 3.0)]      # where the old post line ran, still kept clear, or every bush of the wood would grow somewhere else
WAYS_ = [(0, 66, 19), (2, 46, 12), (3, 32, 16), (*T1, 21), (*MK, 31), (ST + 8, MK[1], 14), (*CP, 34), (bx, -48, 19), (bx, -70, 17), (*GT, 45), (8, -12, 11), (18, -10, 11), (34, 104, 10), (24, 92, 9), (-15, 80, 11), (17, 84, 10), (112.5, -33, 12), (127, 0, 11), (92, -30, 9), (103, -62, 10), (142, -38, 10), (98, 6, 10), (122, 30, 10), (bx - 19, z0 - 22, 10), (bx + 16, z0 - 38, 10)] + [(x, z, 11) for x, z in LINE_]
WAYS_ += [(a + (c - a) * t, b + (d - b) * t, 8) for a, b, c, d in ((-110, -34, 6, -42), (101, 46, 101, 132), (206, -44, 292, -62)) for t in np.linspace(0, 1, 16)]      # where the boats go
# footpaths: no trunk, no root, no grass (the people walk there: src/places/wood_people.js)
PATHS = [[(-3, 72), (-14, 78), (-26, 84), (-38, 86), (-43, 84), (-52, 79), (-63, 86), (-63, 95), (-54, 101.5), (-42, 100)], [(-40, 82), (-42, 72), (-43, 64)], [(-46, 36), (-40, 26), (-28, 24), (-16, 27), (-6, 30)], [(36, 80), (40, 68), (43, 58)], [(41, 40), (41, 32), (48, 24), (58, 28), (62, 42)], [(-68, 74), (-82, 72), (-96, 60), (-96, 40), (-84, 30), (-72, 34)], [(12, 72), (36, 80), (38, 86)]]
ROAD = unary_union([sg.LineString(p) for p in PATHS]); WAYS_ += [(p.x, p.y, 8.5) for l in ROAD.geoms for d in np.arange(0, l.length, 4) for p in (l.interpolate(d),)] if hasattr(ROAD, 'geoms') else []
clear = lambda x, z, r: not any(math.hypot(x - a, z - b) < c + r for a, b, c in WAYS_ + FREE)
# the long ride (src/places/rides/wood.js): a tree that would stand in its way is thrown for as always, but not built
_r = np.array(json.loads(re.search(r'way: (\[\[.*?\]\])', open('src/places/rides/wood.js').read()).group(1))); _u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(_r, axis=0), axis=1))]; RIDE_ = CubicSpline(_u, _r)(np.arange(0, _u[-1], 3))[:, [0, 2]]
in_ride = lambda x, z, r=13: np.hypot(RIDE_[:, 0] - x, RIDE_[:, 1] - z).min() < r
for _ in range(1500):          # on the shores, where he walks among them
    x, z = q.uniform(-104, 78), q.uniform(0, 122); s = q.uniform(.75, 1.5)
    if len(TREES) > 30 or not LANDS_.buffer(-1.5).contains(sg.Point(x, z)) or not clear(x, z, s * 2.6 - 2) or any(math.hypot(x - a, z - b) < 12.5 for a, b, *_ in TREES): continue
    k = len(TREES); TREES.append((x, z, s)); y = low_y(x, z); tree(x, y - .2, z, s, k)
    for t in range(3): root(x, z, t * 120 + q.uniform(-30, 30), 3.4 * s, 6.5 * s, k * 3 + t, y + 1.0, .8 * s) if k % 2 == 0 else None
    [shelf((x, z), q.uniform(0, 360), 3.5 * s, y + q.uniform(3, 14), q.uniform(.9, 1.5)) for _ in range(1)]
SHORE = len(TREES); LAND_ALL = unary_union([LANDS_, LC])
for _ in range(9000):          # all round, in the water and beyond, thinner the farther
    a, d = q.uniform(0, 6.28), 330 * math.sqrt(q.uniform(0, 1)); x, z = 80 + cos(a) * d * 1.05, -20 + sin(a) * d; far_ = LAND_ALL.distance(sg.Point(x, z)); w = 14 + 5 * min(1, d / 200)
    if len(TREES) > 330 or far_ < 7 or not clear(x, z, 2) or any(math.hypot(x - a_, z - b_) < w for a_, b_, *_ in TREES): continue
    k = len(TREES); s = q.uniform(.8, 1.55); TREES.append((x, z, s)); W.group = 'main'; built = not in_ride(x, z); tree(x, -1.5, z, s, k, solid=far_ < 40 or any(math.hypot(x - c[0], z - c[1]) < 45 for c in TT + (MK, GT))) if built else None
    if k % 6 == 1 and d < 250:           # somebody lives there too: lit windows between the trunks
        y = q.uniform(9, 26); t0 = q.uniform(0, 360); W.put('decklet', x, y, z, 0, s * 1.02) if built else None
        for j, dt in enumerate((0, 115, 240)[:2 + k % 2] if built else ()): p = pol((x, z), t0 + dt, 5.6 * s); W.put('hut%d' % ((k + j) % 4), p[0], y, p[1], 90 - t0 - dt, .85)
# what grows on the shores
FEAT = unary_union([sg.Point(a, b).buffer(c - 6) for a, b, c in FREE if c > 7] + [sg.LineString([(0, 69), (0, 56)]).buffer(2.6), sg.LineString([(3, 42), (3, 24)]).buffer(2.6), sg.Point(*T1).buffer(7.5), ROAD.buffer(1.7)])
def grow(P, n, dens, seed, dry=False):
    q = np.random.RandomState(seed); G_ = sg.Polygon(P); x0, z0_, x1, z1 = G_.bounds; X, Z = q.uniform(x0 - 1, x1 + 1, n), q.uniform(z0_ - 1, z1 + 1, n); Y_ = ground(X, Z); c = n2(X, Z, .16, 5.) + .6 * n2(X, Z, .5, 2.); u = q.rand(n); T_ = np.array([(a, b, s) for a, b, s in TREES[:SHORE]] or [(0, 0, 0)]); near_ = np.min(np.hypot(X[:, None] - T_[:, 0], Z[:, None] - T_[:, 1]) / (T_[:, 2] * 7), 1); ok = (Y_ > .2) & (c > dens - .5 * (near_ < 1)); F_ = __import__('shapely').prepared.prep(FEAT)
    for x, y, z, v, cl in zip(X[ok], Y_[ok], Z[ok], u[ok], c[ok]):
        if F_.contains(sg.Point(x, z)) or (dry and math.hypot((x - CP[0]) / 25, (z - CP[1]) / 22) < 1): continue
        W.put('grassA' if v < .44 else 'weed' if v < .60 else 'grassB' if v < .76 else 'fern' if v < .90 and not dry else 'fernB' if v < .93 and not dry else 'toad' if v < .96 else 'daisy_', x, y - .03, z, q.uniform(0, 360), q.uniform(.6, 1.2) * (1 + .8 * max(0, cl)), (np.array([.72, .95, .42]) if v < .60 else np.array([.85, 1., .62]) if v < .93 else np.ones(3)) * q.uniform(.8, 1.12) * (np.array([1.15, 1., .8]) if dry else 1))
with W.set(solid=False): grow(LAND_S, 7000, .12, 5); grow(LAND_N, 6000, .12, 6); grow(LAND_W, 900, .12, 7); grow(LAND_C, 5000, .30, 8, True)
humps()
