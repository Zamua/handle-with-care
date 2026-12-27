"""The rest of Fairweather round the way through it: the balloon harbour, the upper town on its three terraces, the hanging gardens, the fair, what lies under the market, and more town all the way to the horizon.
Run inside cloud.py. The way through (pier, market, terraces, deck, wind tower, nets, theatre) stays where it was.
Houses, trees and ships are shapes that are stored once (W.kind) and stand in many places"""
LEAFY_ = (12, 27, 28, 29)
def plain(build, cut=False):
    """for the inside of a kind: other kinds and lamps don't work in there. A stored thing with leaves, signs or stains in it (cut) is drawn without glass, so its windows would be flat colours: those are left out, and a second kind has nothing but them"""
    def f(w):
        p, l, m = w.put, w.light, w.mesh; w.put = lambda *a, **k: None; w.light = lambda *a, **k: None
        def mesh(*a, **k):      # nothing in here is solid, whatever its maker says: each place it is put to brings its own. What is only there to be stood on is left out too
            n = len(w.P); m(*a, **k)
            w.P[n:] = [dict(q, solid=False) for q in w.P[n:] if q['show'] and (q['layer'] in LEAFY_) == cut]
        w.mesh = mesh
        try:
            build(w)
            if cut and not w.P: m([(0, 0, 0), (.01, 0, 0), (0, .01, 0)], [[0, 1, 2]], [(0, 0), (.01, 0), (0, .01)], M('signs', '#ffffff', 1.), solid=False)      # a shape has to have something in it, from afar too
        finally: del w.put, w.light, w.mesh
    return f
GRASSY, HEDGE, STONE_, WHITEP = M('grass', '#d8e0b4', 3.4), M('grass', '#a9c68a', 1.2), M('slabs', '#dccbae', 2.4, wear=.2), M('panel', '#fbf3df', 2.4)
house.__globals__['PAVE'] = STONE_      # flat roofs: surf.bin has no picture of `paving` and `leaves`
W.kind('lily', lambda w: w.lathe((0, 0, 0), [(1, .02), (.94, .0), (.0001, .015)], M('grass', '#9fc478', 1.2), 12 if w.low else 20, 20, 340), 120, 30)
RIBBON = [M('cloth', c, 2.) for c in SAIL]
# ---------------------------------------------------------------- houses: w, d, h, colour, roof, tile, front
HOUSES = [(7., 6., 5.6, CREAM, 'hip', TILE, 'door'), (6.4, 6., 7.4, CORAL, 'flat', None, 'shop'), (7., 5.6, 6.2, SKYB, 'barrel', TILET, 'shop'), (6., 6., 8.2, BUTTER, 'dome', TILE, 'door'), (7.4, 6., 5.2, ROSE, 'flat', None, 'door'), (6.2, 5.6, 6.6, MINT, 'hip', TILEN, 'shop')]
def _house(k, cut=False):
    w_, d_, h_, c_, r_, t_, f_ = HOUSES[k]
    def f(w): w.plain_roofs = True; house(0, 0, 0, 0, w_, d_, h_, c_, r_, t_, f_, 400 + k, True, .5, None, .2); w.plain_roofs = False
    return plain(f, cut)
for k_ in range(6): W.kind('hs%d' % k_, _house(k_), 420, 22, big=True, occ=True, lamp=(0, 2.2, 4., '#ffbf78', 6.)); W.kind('hl%d' % k_, _house(k_, True), 160, 30)
def roof_top(k): w_, d_, h_, c_, r_ = HOUSES[k][:5]; return h_
def town_house(x, y, z, a, k):
    """one of the six, and what of it is solid"""
    w_, d_, h_, c_, r_ = HOUSES[k][:5]; W.put('hs%d' % k, x, y, z, a); W.put('hl%d' % k, x, y, z, a)
    with W.set(show=False, solid=True), W.at(x, y, z, a):
        W.box((0, -.2, 0), (w_, h_ + .2, d_), CREAM_, bevel=0)
        if r_ == 'flat': return
        if r_ == 'dome': R = min(w_, d_) / 2; W.lathe((0, h_, 0), [(R * .96, 0), (R * .92, .7), (R * .66, .7 + R * .5), (0, .7 + R * .72)], CREAM_, 10)
        else: t = h_ + (w_ * .3 + .3 if r_ == 'barrel' else min(w_, d_) * .42); a_, b_ = w_ / 2 + .2, d_ / 2 + .2; r0 = a_ * .45; P = [(-a_, h_, b_), (a_, h_, b_), (a_, h_, -b_), (-a_, h_, -b_)]; Q = [(-r0, t, 0), (r0, t, 0)]; W.quad(P[0], P[1], Q[1], Q[0], CREAM_); W.quad(P[2], P[3], Q[0], Q[1], CREAM_); W.mesh([P[1], P[2], Q[1], P[3], P[0], Q[0]], [[0, 1, 2], [3, 4, 5]], [(0, 0)] * 6, CREAM_)
CREAM_ = M('plaster', CREAM, 3.2)
# ---------------------------------------------------------------- ships that hang under a long balloon
def _ship(c0, c1, hull):
    def f(w):
        n, m = (9, 10) if w.low else (18, 22); L, R = 7.4, 2.7; T = np.linspace(-1, 1, n); A = np.linspace(0, 2 * pi, m + 1); rad = lambda t: R * np.sqrt(np.maximum(1e-4, 1 - np.abs(t) ** 2.4))
        for i in range(m):      # gores in turn, as the round ones have them
            v, uv = [], []
            for t in T:
                for a in (A[i], A[i + 1]): v.append((sin(a) * rad(t), 7.6 + cos(a) * rad(t), t * L)); uv.append((a * R, t * L))
            nn = [V(p[0], p[1] - 7.6, p[2] * .16) for p in v]; W.mesh(v, [q for j in range(n - 1) for o in (j * 2,) for q in ([o, o + 1, o + 3], [o, o + 3, o + 2])], uv, M('cloth', c0 if i % 4 < 2 else c1, 2.), n=np.array([q / (np.linalg.norm(q) + 1e-9) for q in nn]))
        for s, h in ((0, 1), (0, -1)): W.mesh([(0, 7.6 + h * 1.4, -6.), (0, 7.6 + h * 3.6, -8.4), (0, 7.6 + h * 3.2, -9.4), (0, 7.6 + h * .4, -7.6)] * 2, [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6]], [(0, 0), (1, 2), (0, 3), (0, 1)] * 2, M('cloth', c0, 2.))
        for s in (-1, 1): W.mesh([(s * 1.4, 7.6, -6.), (s * 3.8, 7.6, -8.4), (s * 3.4, 7.6, -9.4), (s * .4, 7.6, -7.6)] * 2, [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6]], [(0, 0), (1, 2), (0, 3), (0, 1)] * 2, M('cloth', c1, 2.))
        with W.set(solid=False): boat(0, 0, 0, hull, 1.35)
        for z in (-2.6, 0, 2.6): [W.pipe([(s * 1.1, .8, z * .8), (s * 2.1, 5.8, z)], .035, ROPE, 4, ends=False) for s in (-1, 1)]
        W.cyl((0, .9, -3.6), .09, .9, BRASS, 6, R=rot(-90)); [W.box((0, .9, -4.5), (.16, 1.7, .05), RIM, R=rot(0, 0, a), bevel=0) for a in (20, 110)]
    return plain(f)
W.kind('ship0', _ship('#e8584a', '#f6e3bd', '#3f8f94'), 700, 30, big=True); W.kind('ship1', _ship('#3f93a0', '#f6e3bd', '#c95a40'), 700, 30, big=True); W.kind('ship2', _ship('#f2b03c', '#c86a94', '#5f5f9f'), 700, 30, big=True)
def ship(x, y, z, a, k, s=1., solid=True):
    W.put('ship%d' % k, x, y, z, a, s)
    if solid:
        with W.set(show=False, solid=True), W.at(x, y, z, a): W.box((0, -.2, 0), (2.4 * s, .9 * s, 5.6 * s), CREAM_, bevel=0); W.lathe((0, 7.6 * s, 0), [(.3, -7.2 * s), (2.1 * s, -4.4 * s), (2.6 * s, 0), (2.1 * s, 4.4 * s), (.3, 7.2 * s)], CREAM_, 10, R=rot(90))
# ---------------------------------------------------------------- a whole quarter of the town, seen from afar
def _quarter(k):
    def f(w):
        q = np.random.RandomState(500 + k); w.low, l = True, w.low; raft(oct_(0, 0, 15, 11, 5), 0, FLOOR, .5, 5.)
        for i, (x, z, a) in enumerate(((-9, -5, 0), (-1, -6, 0), (7, -5, 0), (10, 3, -90), (-10, 4, 90), (1, 4, 180))):
            h = q.uniform(5, 9.5); c = [CREAM, CORAL, SKYB, BUTTER, MINT, ROSE][(i + k * 2) % 6]
            if l: W.box((x, 0, z), (6.4, h, 5.6), plaster(c), bevel=0); W.lathe((x, h, z), [(4.3, -.1), (2.2, 1.9), (0, 2.6)], [TILE, TILET, TILEN][(i + k) % 3], 6)
            else: house(x, 0, z, a, 6.4, 5.6, h, c, ('hip', 'dome', 'barrel')[(i + k) % 3], [TILE, TILET, TILEN][(i + k) % 3], 'door', 510 + k * 7 + i, False, .6, None, .2)
        for i, (x, z, R) in enumerate(((-19, -3, 6.4), (19, 2, 6.8), (2, -15, 5.6))): balloon(x, 17 + 2 * (i % 2), z, R, 520 + k * 5 + i, 8); [W.pipe([(max(-14, min(14, x)) * .9, 0, max(-10, min(10, z)) + s * 3), (x + s, 17 + 2 * (i % 2), z)], .06, ROPE, 4, ends=False) for s in (-1, 1)]
        w.low = l
    return plain(f)
for k_ in range(3): W.kind('quarter%d' % k_, _quarter(k_), 1400, 130, big=True, occ=False, cast=False)
_plain_ground = lambda pts, y, m=None, keel=2.4, th=.35: raft(pts, y, m, th, keel)
def seat(x, y, z, a=0, w=2.2):
    with W.at(x, y, z, a): W.box((0, 0, 0), (w, .46, .6), LOG, top=DECK, bevel=.03); W.box((0, .46, -.26), (w, .5, .08), DECK, bevel=.02, solid=False)
def hoist(x0, y0, z0, x1, z1, R=7., h=15, seed=0):
    """a balloon beside a floor, tied to its edge"""
    d = V(x1 - x0, 0, z1 - z0); d /= np.linalg.norm(d); e = V(-d[2], 0, d[0]) * 3; hang(x1, y0, z1, R, h, [(x0 + e[0], z0 + e[2]), (x0 - e[0], z0 - e[2]), (x0 - d[0] * 2, z0 - d[2] * 2)], seed)
def post_sign(x, y, z, a, t, c='#3d5a56', w=None, h=3.4):
    """a name on a board between two posts: something to walk under"""
    w = w or len(t) * .44 + 1.4
    with W.at(x, y, z, a):
        for s in (-1, 1): W.cyl((s * w / 2, -.2, 0), .13, h + .7, LOG, 9); W.lathe((s * w / 2, h + .5, 0), [(.2, 0), (.24, .2), (0, .5)], BRASS, 10, solid=False); lantern(s * w / 2, h - .3, .35, .15)
        W.box((0, h - .15, 0), (w - .3, .75, .14), M('planks', c, 1.6), bevel=.04, solid=False); signs.frame(W, (0, h + .225, 0), w - .55, .57, M('paintwood', '#ffe6a8', 1.7, wear=.3), 0, .078); signs.frame(W, (0, h + .225, 0), w - .55, .57, M('paintwood', '#ffe6a8', 1.7, wear=.3), 180, .078); [text2(t, (0, h + .22, s * .08), .36, M('plain', '#ffe6a8', 2, .5), 0 if s > 0 else 180, room=w - 1.1) for s in (1, -1)]

# ================================================================ the stairs to the theatre: shut. The first flight is drawn up behind its gate, and what is left begins thirty metres further on
with W.at(0, 22, -6.9):
    for s in (-1, 1): W.box((s * 4.4, -.4, 0), (1.5, 8.4, 1.5), M('plaster', '#a8463f', 3.2), bevel=.12); W.box((s * 4.4, 8., 0), (1.9, .4, 1.9), GOLD, bevel=.08); W.lathe((s * 4.4, 8.4, 0), [(.6, 0), (.7, .5), (.2, 1.2), (0, 1.3)], GOLD, 14)
    W.box((0, 6.2, 0), (7.4, 1.9, .9), M('plaster', '#a8463f', 3.2), bevel=.08); text2('THEATRE', (0, 7.15, .47), 1.1, M('plain', '#ffe6a8', 2, .3), style='stage', edge='#5e1f1c', room=6.4); W.box((0, -.2, -.05), (7.4, 6.4, .3), M('planks', '#7d4238', 1.6), bevel=.03)
    for y in (.7, 3., 5.3): W.box((0, y, .14), (7.3, .34, .1), IRON, bevel=.02, solid=False)
    for s in (-1, 1): W.beam((s * 3.3, .9, .24), (-s * 3.3, 5.3, .24), .42, .10, LOG, solid=False)
    W.box((0, 2.35, .36), (3.7, 1.5, .12), WHITEP, bevel=.04, solid=False); text2('SHUT', (0, 3.1, .44), 1.05, M('plain', '#d23a2c'))
    with W.at(0, -.3, -1.5, R=rot(9)):          # the first flight, up on end
        W.box((0, 0, 0), (6.4, 14.5, .4), DECK, bevel=.04); [W.box((0, .5 + i * .72, -.32), (6.2, .16, .5), LOG, bevel=0, solid=False) for i in range(20)]
    for s in (-1, 1): W.pipe([(s * 3.4, 13.8, -3.9), (s * 4., 8.4, -.4)], .07, IRON, 6, solid=False)
for i, (y, z) in enumerate(((29., -36.), (32.4, -52.), (35.8, -68.))):
    with W.at(0, y, z): W.box((0, -.5, 2.6), (6.6, .5, 4.), FLOORR, KEEL, bevel=.04) if False else W.box((0, -.5, 2.6), (6.6, .5, 4.), FLOORR, bevel=.04)
    steps(0, y, z + .7, 180, 6., 3.4, 10, 1.15, FLOORR); [ropes([(s * 3.1, y, z + 4.4), (s * 3.1, y, z + .6), (s * 3.1, y + 3.4, z - 10.8)]) for s in (-1, 1)]; [hang(s * 8.6, y, z - 3, 3.6, 7.5, [(s * 3.2, z + 1), (s * 3.2, z - 6)], 700 + i * 2 + s) for s in (-1, 1)]
with W.at(0, 39.2, -83.6): W.box((0, -.5, 0), (9, .5, 8.), FLOORR, bevel=.04); W.box((0, 0, -4.4), (8.4, 6., .8), M('plaster', '#a8463f', 3.2), bevel=.1); W.box((0, 0, -3.96), (3.6, 4.2, .12), WOODD, bevel=.03)

# ================================================================ the way on: an arch over the first wind, lamps to it from the middle of the market
with W.at(16.1, 22, 1.4, -51):
    for s in (-1, 1): W.cyl((s * 2.5, -.2, 0), .24, 5., REDP, 14); W.lathe((s * 2.5, 4.8, 0), [(.34, 0), (.42, .3), (.1, .8), (0, .85)], GOLD, 12)
    t = np.linspace(0, pi, 15); W.pipe([(cos(k) * 2.5, 4.7 + sin(k) * 1.9, 0) for k in t], .22, YEL, 9, solid=False); [W.lathe((cos(k) * 2.5, 4.7 + sin(k) * 1.9, .2), [(0, 0), (.13, .08), (0, .22)], WARM.but(glow=.8), 8, R=rot(90), solid=False) for k in t[1:-1]]
    W.box((0, 4.35, 0), (3.3, 1.25, .16), WHITEP, bevel=.05, solid=False); text2('UP', (-.62, 5., .1), .95, M('plain', '#d23a2c')); W.mesh([(.55, 4.95, .11), (1.35, 4.95, .11), (.95, 5.5, .11), (.8, 4.55, .11), (1.1, 4.55, .11), (1.1, 4.96, .11), (.8, 4.96, .11)], [[0, 1, 2], [3, 4, 5], [3, 5, 6]], [(0, 0)] * 7, M('plain', '#d23a2c'), solid=False)
garland((.4, 26.2, 13.6), (14.7, 26.6, -.2), .7, 9); garland((3.6, 25.1, 31), (.4, 26.2, 14.4), .7, 9)
with W.at(-1.9, 22, 17.6):       # which way is what
    W.cyl((0, 0, 0), .11, 3.7, LOG, 9); W.lathe((0, 3.7, 0), [(.16, 0), (.2, .16), (0, .4)], BRASS, 10, solid=False)
    for i, (t, a, c) in enumerate((('THEATRE', -40, '#d23a2c'), ('FAIR', 18, '#3f8f94'), ('TOWN', 160, '#5f5f9f'), ('HARBOUR', 270, '#a86a2a'))):
        with W.at(0, 3.2 - i * .52, 0, -a if a < 90 else -a): signs.made(W, t, (1.05, .01, 0), .26, c, '#fff4dc', style='script', kind='tag', both=True, w=2.05, hb=.46, glow=.15, shade='#2a3350')

# ================================================================ the balloon harbour, both sides of the pier
Y = 20.; WD, ED = oct_(-34, 62, 15, 8, 3), oct_(31.5, 60, 12, 8, 3)
_plain_ground(WD, Y, FLOOR); _plain_ground(ED, Y, FLOOR); bridge((-10.9, Y, 62), (-19.1, Y, 62), .15, 3.2); bridge((10.9, Y, 60), (19.6, Y, 60), .15, 3.2)
def jetty(x, z0, z1, w=3.2): W.box((x, Y - .3, (z0 + z1) / 2), (w, .3, abs(z1 - z0)), DECK, bevel=.03); [W.beam((x + s * w * .42, Y - .5, z0), (x + s * w * .42, Y - .5, z1), .16, .3, RIM, solid=False) for s in (-1, 1)]; [W.cyl((x + s * (w / 2 - .15), Y - .2, z), .13, 1.0, LOG, 8) for s in (-1, 1) for z in np.linspace(z0 + 1.2, z1 - .4, 5)]
jetty(-42, 69.9, 88); jetty(-27, 69.9, 86); jetty(33, 67.9, 82); 
for x, z, a, k, y in ((-47.6, 79, 4, 0, 19.6), (-37.5, 80, 176, 1, 19.8), (-31.5, 80, 0, 2, 19.5), (-21.6, 78, 180, 0, 19.7), (38.4, 75.4, 178, 1, 19.6), (27.6, 75, 2, 2, 19.5)): ship(x, y, z, a, k)
fence([(-19.4, 60), (-19.4, 57), (-22, 54.2), (-24.4, 54.2)], Y); fence([(-27.6, 54.2), (-41.8, 54.2)], Y); fence([(-46.2, 54.2), (-48.8, 57), (-48.8, 67), (-46, 69.8), (-43.8, 69.8)], Y); fence([(-40.2, 69.8), (-28.8, 69.8)], Y); fence([(-25.2, 69.8), (-22, 69.8), (-19.4, 67), (-19.4, 64)], Y)
fence([(19.8, 58), (19.8, 55), (22.6, 52.2), (40.4, 52.2), (43.2, 55), (43.2, 55.8)], Y); fence([(43.2, 60.2), (43.2, 65), (40.4, 67.8), (34.8, 67.8)], Y); fence([(31.2, 67.8), (22.6, 67.8), (19.8, 65), (19.8, 62)], Y)
hoist(-48.6, Y, 62, -56, 62, 7.4, 15, 31); hoist(-22, Y, 54.6, -17, 46.4, 5.4, 17, 32); hoist(24, Y, 52.4, 22, 44, 5.4, 16, 33); hoist(43, Y, 66, 50, 73, 6.4, 15, 34)
town_house(-36.4, Y, 58., 0, 1); town_house(28, Y, 56, 0, 5); post_sign(-13.4, Y, 62, 90, 'HARBOUR', '#a86a2a')
def stack(x, y, z, a, n, c):
    """goods on the quay: chests one can climb on"""
    with W.at(x, y, z, a): [W.box(((i - (n - 1) / 2) * 1.75 + (j % 2) * .3, j * 1.1, 0), (1.6, 1.1, 1.5), M('planks', c[(i + j) % len(c)], 1.4), bevel=.05) for j in range(n) for i in range(n - j)]
stack(-24.4, Y, 57.6, 8, 2, ('#3f8f94', '#c95a40')); stack(-45.4, Y, 59.6, 80, 3, ('#e2a33a', '#5f5f9f', '#c95a40')); stack(38.4, Y, 55, -6, 3, ('#c95a40', '#3f8f94')); [barrel2(x, Y, z) for x, z in ((-30.6, 68.4), (-31.4, 68.9), (-29.9, 69), (24, 66.4), (23.2, 65.8), (-41.6, 55.6), (36, 66.6))]
with W.at(-24, Y, 66.4, 160): W.box((0, 0, 0), (1.6, .5, 1.6), CONCD, bevel=.05); W.beam((0, .4, 0), (0, 7.4, .6), .42, .42, YEL); W.beam((0, 7.2, -1.2), (0, 9., 6.2), .34, .34, YEL); W.pipe([(0, 8.9, 5.8), (0, 5.2, 5.8)], .04, ROPE, 5, solid=False); W.box((0, 4.1, 5.8), (1.4, 1.1, 1.4), M('planks', '#3f8f94', 1.4), bevel=.05, solid=False)
[lpost(x, Y, z, a) for x, z, a in ((-20.6, 66.6, 200), (-47.9, 62.6, 90), (-33, 68.8, 180), (21, 63.6, 90), (42, 63.4, -90), (30, 66.8, 180))]; seat(-38.6, Y, 66.6, 0); seat(-33.4, Y, 65.2, 0); seat(26, Y, 65, 0)

# ================================================================ the upper town: three terraces, one above the other, to the west
YA_, YB_, YC2 = 22., 27., 32.
U1 = [(-60, -2), (-36, -2), (-32, 2), (-32, 42), (-36, 48), (-58, 48), (-62, 44), (-62, 2)]; U2 = [(-86, -8), (-66, -8), (-62, -4), (-62, 42), (-66, 46), (-86, 46), (-90, 42), (-90, -4)]; U3 = [(-114, -2), (-94, -2), (-90, 2), (-90, 36), (-94, 40), (-114, 40), (-119, 35), (-119, 3)]
_plain_ground(U1, YA_, FLOORB, 4.); _plain_ground(U2, YB_, FLOORR, 4.); _plain_ground(U3, YC2, STONE_, 5.)
for x, y, z0, z1 in ((-62.2, YA_, -3, 44), (-90.2, YB_, 0, 38)): W.box((x - .1, y - 1.4, (z0 + z1) / 2), (.9, 6.2, z1 - z0), M('quay', '#cbb598', 3., dirt=.1), bevel=.08); W.box((x - .1, y + 4.8, (z0 + z1) / 2), (1.1, .22, z1 - z0), CONC, bevel=.04)
bridge((-23.9, 22, 8.6), (-32.1, 22, 8.6), .15, 3.2); bridge((-44, 20, 54.1), (-44, 22, 47.9), 0., 3.6); post_sign(-26., 22, 8.6, 90, 'UPPER TOWN', '#5f5f9f')
def flight(x, y, z, w, rise, n, run=.44):
    """stairs that go up to the west"""
    steps(x, y, z, -90, w, rise, n, run, CONC); L = n * run
    for s in (-1, 1): W.box((x - L / 2, y, z + s * (w / 2 + .18)), (L, rise * .5, .3), CONC, bevel=.04) if False else ropes([(x, y, z + s * (w / 2 + .1)), (x - L, y + rise, z + s * (w / 2 + .1))])
flight(-56.4, YA_, 24, 5., 5., 12); flight(-56.4, YA_, -.2 + 2.6, 0, 0, 0) if False else None
flight(-84.4, YB_, 12, 5., 5., 12); flight(-84.4, YB_, 33.6, 4., 5., 12)
fence([(-32.2, 6.9), (-32.2, 2), (-36, -1.8), (-60, -1.8), (-61.6, 0)], YA_); fence([(-32.2, 10.3), (-32.2, 17.6)], YA_); fence([(-32.2, 22.4), (-32.2, 42), (-36, 47.8), (-42.1, 47.8)], YA_); fence([(-45.9, 47.8), (-58, 47.8), (-61.8, 44)], YA_)
fence([(-62.3, 27), (-62.3, 42), (-66, 45.8), (-86, 45.8), (-89.4, 42.6)], YB_); fence([(-62.3, 21), (-62.3, -4), (-66, -7.8), (-74.2, -7.8)], YB_); fence([(-77.8, -7.8), (-86, -7.8), (-89.8, -4), (-89.8, 0)], YB_)
fence([(-90.3, 15), (-90.3, 31.2)], YC2); fence([(-90.3, 9), (-90.3, 2), (-94, -1.8), (-104.2, -1.8)], YC2); fence([(-107.8, -1.8), (-114, -1.8), (-118.8, 3), (-118.8, 35), (-114, 39.8), (-106, 39.8)], YC2); fence([(-102, 39.8), (-94, 39.8), (-90.3, 36.2)], YC2)
TOWNL = [(-37, YA_, 37, -86, 0), (-37.4, YA_, 28.6, -93, 5), (-37, YA_, .9 + .9, -90, 3), (-57.6, YA_, 41.6, 94, 2), (-57.4, YA_, 33.4, 88, 1), (-57.4, YA_, 15, 90, 5), (-57.6, YA_, 6., 93, 4),
         (-71.6, YB_, 39.6, 90, 3), (-72, YB_, 31.6, 86, 4), (-71.8, YB_, 15.4, 92, 0), (-72, YB_, 7, 90, 1), (-72, YB_, -2.8, 88, 2), (-85.8, YB_, 41.6, 90, 5), (-85.9, YB_, 24.8, 90, 2), (-85.8, YB_, 18.6 - 15.6, 90, 0), (-85.6, YB_, -4.4, 92, 3),
         (-114.8, YC2, 31.6, 90, 1), (-115, YC2, 22.6, 88, 0), (-115, YC2, 3.6, 92, 5), (-100, YC2, 36, 180, 2), (-96, YC2, 2., 0, 4), (-107, YC2, 35.6, 180, 3)]
for x, y, z, a, k in TOWNL: town_house(x, y, z, a, k)
for (x, y, z), (X, Y_, Z) in (((-40.4, 27.4, 37), (-54.4, 28.4, 33.4)), ((-40.6, 28, 28.6), (-54.4, 26.4, 41)), ((-54.4, 26.4, 15), (-40.6, 28.4, 2)), ((-75, 33, 39.6), (-82.9, 33, 41.6)), ((-75, 32, 7), (-82.8, 31.6, 3)), ((-75, 32, 31.6), (-82.9, 32, 24.8))): bunting((x, y, z), (X, Y_, Z), 1., 14)
def washing(a, b, n, seed=0):
    """a line of clothes across a street"""
    a, b = V(*a), V(*b); q = np.random.RandomState(seed); P = lambda t: a + (b - a) * t - V(0, 2.4 * t * (1 - t), 0); W.pipe([P(t) for t in np.linspace(0, 1, 9)], .015, ROPE, 4, ends=False, solid=False); d = (b - a) / np.linalg.norm(b - a)
    with W.set(solid=False, flex=.16):
        for i in range(n): p = P((i + .6) / (n + .2)); w, h = q.uniform(.5, 1.1), q.uniform(.6, 1.2); e = d * w / 2; o = V(0, h, 0); m = M('cloth', q.choice(['#f6f1e6', '#e8a08c', '#8fc2c4', '#f2cf7c', '#d6a2c0']), 1.4); W.quad(p - e - o, p + e - o, p + e, p - e, m); W.quad(p + e - o, p - e - o, p - e, p + e, m)
[W.light(x, y + 3.2, z, '#ffb877', 9.) for x, y, z in ((-48, YA_, 38), (-48, YA_, 27), (-48, YA_, 16), (-46, YA_, 4), (-66, YB_, 32), (-66, YB_, 18), (-66, YB_, 4), (-79, YB_, 24), (-79, YB_, 6), (-93, YC2, 24), (-94, YC2, 12))]
washing((-54.6, 27.6, 6), (-40.6, 28, 3), 7, 1); washing((-74.9, 32.6, 15.4), (-82.8, 31.4, 24), 4, 2); washing((-75, 31.4, -2.8), (-82.6, 33, -4.4), 4, 3); washing((-54.4, 26.2, 33.4), (-40.4, 26.2, 28.6), 6, 4)
[lpost(x, y, z, a) for x, y, z, a in ((-42, YA_, 44.4, 200), (-52.6, YA_, 37.4, 90), (-52.6, YA_, 28.4, 90), (-52.6, YA_, 19.6, 90), (-42, YA_, 12.4, -90), (-42, YA_, 5, -90), (-64, YB_, 36, 90), (-64, YB_, 28, 90), (-64, YB_, 19.6, 90), (-64, YB_, 8, 90), (-64, YB_, 0, 90), (-78.6, YB_, 36.6, 90), (-78.8, YB_, 19.6, -90), (-79.2, YB_, 0, 90), (-92, YC2, 18, 90), (-92, YC2, 28, 90), (-103, YC2, 0, 0), (-100, YC2, 22, 90))]
[seat(x, y, z, a) for x, y, z, a in ((-63.6, YB_, 32, -90), (-63.6, YB_, 12, -90), (-46, YA_, 17, 90), (-46, YA_, 32, -90), (-94, YC2, 17, -90), (-108, YC2, 21, 0), (-97, YC2, 29.6, 180), (-79, YB_, 8.6, 90))]
[planter2(x, y, z, 1.3) for x, y, z in ((-53.4, YA_, 11), (-53.4, YA_, 37.6), (-41.4, YA_, 33), (-68.2, YB_, 35.6), (-68.2, YB_, 11.4), (-68.4, YB_, 2.4), (-81.6, YB_, 30), (-111, YC2, 27.4), (-104, YC2, 34), (-93, YC2, 7.4))]; [tree2(x, y, z, s, None, i) for i, (x, y, z, s) in enumerate(((-47, YA_, 41, 1.2), (-47, YA_, 14, 1.1), (-66, YB_, 43, 1.1), (-66, YB_, 4, 1.15), (-95, YC2, 24, 1.3), (-101, YC2, 30, 1.2), (-98, YC2, 9.6, 1.1)))]
# a fountain on the square at the top
W.lathe((-98, YC2, 20), [(2.6, 0), (2.7, .5), (2.4, .62), (2.3, .3), (0, .3)], CONC, 26); W.lathe((-98, YC2 + .44, 20), [(2.32, 0), (.0001, 0)], M('pool', '#bfe6ea', 2.), 26, solid=False); W.lathe((-98, YC2 + .3, 20), [(.4, 0), (.24, 1.), (.9, 1.5), (1., 1.62), (.3, 1.5), (.16, 2.3), (.42, 2.5), (0, 2.6)], CONC, 18)
hoist(-32.4, YA_, 38, -25, 43, 6., 19, 35) if False else None
hoist(-60, YA_, -1.8, -57, -11, 6.4, 18, 36); hoist(-50, YA_, 47.8, -53, 49.5, .01, 3, 37) if False else None
hoist(-84, YB_, 45.8, -86, 55, 7.6, 17, 38); hoist(-68, YB_, 45.8, -68, 54.6, 6.4, 19, 39); hoist(-118.8, YC2, 20, -128, 20, 8.6, 18, 41); hoist(-116.6, YC2, 37.4, -124, 45, 7., 19, 42); hoist(-116.6, YC2, .6, -124, -7, 7., 20, 43)
# the bell tower: stairs wind up round it, and the whole town lies below
BT = (-107., 13.); BY = 54.; NB = 54; r_ = 3.
W.lathe((BT[0], YC2 - .3, BT[1]), [(4.6, 0), (4.6, .5), (3.1, .8), (2.9, 10), (2.7, 20), (3.3, 21.3), (3.3, 21.9), (0, 21.9)], STONEW, 28)
[W.lathe((BT[0], y, BT[1]), [(r + .02, 0), (r + .22, .1), (r + .22, .4), (r, .5)], M('plaster', '#e0674a', 3.2), 28, solid=False) for y, r in ((38, 3.), (44, 2.9), (50, 2.8))]
A0, A1 = 60., 60. + 560.
for i in range(NB):
    a = A0 + (A1 - A0) * (i + .5) / NB; y = YC2 + (BY - YC2) * (i + 1) / NB; x, z = pol(BT, a, 3.9)
    with W.at(x, y, z, 90 - a + 0): W.box((0, -.3, 0), (.92, .3, 2.2), DECK, bevel=.02, a=0) if False else W.box((0, -.3, 0), (.98, .3, 2.2), DECK if i % 3 else LOG, bevel=.02)
    if i % 3 == 1: W.beam((*(lambda p: (p[0], y - 1.5, p[1]))(pol(BT, a, 2.8)),), (*(lambda p: (p[0], y - .3, p[1]))(pol(BT, a, 4.6)),), .14, .14, LOG, solid=False)
ropes([(*(lambda p: (p[0], YC2 + (BY - YC2) * k, p[1]))(pol(BT, A0 + (A1 - A0) * k, 4.95)),) for k in np.linspace(.03, .995, 38)])
ring(BT, 0.02, 3.2, 0, 360, BY, FLOORR); ring(BT, 3., 6.2, A1 % 360 + 1, A1 % 360 + 288, BY, FLOORR); ropes(arc(BT, 6., A1 % 360 + 22, A1 % 360 + 172, BY)); ropes(arc(BT, 6., A1 % 360 + 188, A1 % 360 + 288, BY)); 
for t in range(0, 360, 60): x, z = pol(BT, t + 20, 2.7); W.cyl((x, BY, z), .15, 4.4, LOG, 9)
W.lathe((BT[0], BY + 4.4, BT[1]), [(3.9, -.2), (3.9, 0), (2.6, 1.2), (1.1, 3.2), (.2, 5.4), (0, 5.5)], TILE, 24); W.lathe((BT[0], BY + 9.8, BT[1]), [(.12, 0), (.12, .4), (.3, .6), (0, 1.1)], GOLD, 10, solid=False)
W.group = 'own:bell'; W.lathe((BT[0], BY + 1.7, BT[1]), [(1.02, 0), (.96, .16), (.74, .7), (.62, 1.3), (.42, 1.7), (.12, 1.86), (.12, 2.2), (0, 2.2)], BRASS.but(glow=.02), 26, solid=False); W.lathe((BT[0], BY + 1.7, BT[1]), [(0, 1.5), (.55, 1.3), (.9, .1), (1.02, 0)], M('steel', '#a87a3c', 1.4), 26, solid=False); W.lathe((BT[0], BY + 1.4, BT[1]), [(0, 0), (.16, .12), (.05, .3), (.04, 1.6)], IRON, 10, solid=False); W.group = 'main'
with W.set(show=False, solid=True): W.lathe((BT[0], BY + 1.6, BT[1]), [(1., 0), (.6, 1.4), (0, 2.2)], BRASS, 10)
# a line down to the harbour, for fun
def slide(pts, name):
    E_('rail', pts=[list(map(float, p)) for p in pts], id=name, free=True); P = through(pts); W.pipe(P - V(0, .1, 0), .10, M('panel', '#ffc93f', 1.), 8, solid=False)
    for i in range(8, len(P) - 6, 12): e = V(P[i + 1][2] - P[i - 1][2], 0, P[i - 1][0] - P[i + 1][0]); e = e / np.linalg.norm(e) * (2.8 if (i // 12) % 2 else -2.8); W.pipe([P[i] - V(0, .2, 0), P[i] + e * .36 - V(0, .2, 0), P[i] + e + V(0, 3.2, 0)], .035, ROPE, 5, solid=False); balloon(P[i][0] + e[0], P[i][1] + 3.2, P[i][2] + e[2], 1.2, 800 + i, 8)
SL = pol(BT, A1 % 360 + 180, 6.3); slide([(SL[0], BY + .9, SL[1]), (-118, 52, 30), (-112, 48.5, 50), (-92, 43, 62), (-76, 36.5, 72), (-62, 29, 76), (-52, 23.4, 68), (-45.4, 20.9, 64.6)], 'slideC')

# ================================================================ the hanging gardens, north of the upper town
YG, YM = 27., 30.; G1 = oct_(-76, -36, 18, 18, 6); G2 = oct_(-112, -30, 12, 14, 5)
raft(G1, YG, GRASSY, .5, 4.5); raft(G2, YM, GRASSY, .5, 4.5); bridge((-76, 27, -7.9), (-76, 27, -18.1), .3, 3.2); bridge((-93.9, 27, -36), (-100.1, 30, -34), 0., 3.); bridge((-106, 32, -1.9), (-109, 30, -16.1), .4, 3.)
fence([(-74.2, -18.2), (-64, -18.2), (-58.2, -24), (-58.2, -30.2)], YG); fence([(-58.2, -34.6), (-58.2, -48), (-64, -53.8), (-88, -53.8), (-93.8, -48), (-93.8, -37.8)], YG); fence([(-93.8, -34.2), (-93.8, -24), (-88, -18.2), (-77.8, -18.2)], YG)
fence([(-100.2, -32.2), (-100.2, -21), (-105, -16.2), (-107.4, -16.2)], YM); fence([(-110.8, -16.2), (-119, -16.2), (-123.8, -21), (-123.8, -39), (-119, -43.8), (-105, -43.8), (-100.2, -39), (-100.2, -35.8)], YM)
hoist(-70, YG, -53.8, -70, -63, 7.6, 16, 51); hoist(-90.8, YG, -51, -98, -58, 7., 17, 52); hoist(-123.8, YM, -30, -133, -30, 8., 17, 53); hoist(-60, YG, -20, -53.5, -14, 5.6, 17, 54)
# paths, a pond that runs over the edge, hedges, trees
def path(P, y, w=2.4):
    for a, b in zip(P, P[1:]): d = V(b[0] - a[0], 0, b[1] - a[1]); L = np.linalg.norm(d); W.box(((a[0] + b[0]) / 2, y - .1, (a[1] + b[1]) / 2), (w, .135, L + .6), STONE_, a=math.degrees(math.atan2(d[0], d[2])), bevel=0, solid=False)
path([(-76, -18.4), (-76, -26), (-69, -31), (-59, -32.4)], YG); path([(-76, -26), (-84, -31), (-93.6, -36)], YG); path([(-84, -31), (-84, -42), (-76, -48)], YG); path([(-100.4, -34), (-108, -28), (-109, -16.4)], YM)
W.lathe((-72, YG - .02, -41), [(6.2, .03), (6.3, .34), (5.7, .38), (5.6, .1)], M('rock', '#e4d3b8', 3.), 30); W.lathe((-72, YG + .2, -41), [(5.66, 0), (.0001, 0)], M('pool', '#a9dfe2', 2.), 30, solid=False); [W.put('lily', x, YG + .22, z, x * 50, s) for x, z, s in ((-74, -43, .7), (-73, -44, .5), (-70, -39, .6), (-75.4, -41.6, .5))]
W.box((-65.6, YG - .3, -44.6), (1.7, .62, 11.), M('rock', '#e4d3b8', 3.), a=-52, bevel=.04); W.box((-65.2, YG + .30, -44.9), (1.1, .04, 11.6), M('pool', '#a9dfe2', 2.), a=-52, bevel=0, solid=False)
def hedge(x, y, z, L, a=0, h=1.3):
    with W.at(x, y, z, a): W.box((0, 0, 0), (L, h, .9), HEDGE, bevel=.16); [W.put('shrubA', X, h - .35, 0, X * 70, .9) for X in np.arange(-L / 2 + .6, L / 2, 1.2)]
for x, z, L, a in ((-88, -24.6, 7, 40), (-90, -44, 6, 90), (-82, -50.6, 7, 0), (-66, -22.4, 7, -30), (-61.6, -40, 5, 90)): hedge(x, YG, z, L, a)
for i, (x, y, z, s) in enumerate(((-86, YG, -48, 1.5), (-90, YG, -29.4, 1.4), (-66, YG, -26.6, 1.3), (-62, YG, -47, 1.5), (-79.6, YG, -35, 1.6), (-80.6, YG, -22, 1.2), (-67, YG, -50, 1.4), (-119, YM, -38, 1.5), (-104, YM, -40, 1.3), (-119, YM, -21, 1.4), (-103.4, YM, -22, 1.2))): tree2(x, y, z, s, None, i)
q = np.random.RandomState(77)
for (cx, cz, hx, hz, y, n) in ((-76, -36, 16, 16, YG, 70), (-112, -30, 10, 12, YM, 40)):
    for i in range(n):
        x, z = cx + q.uniform(-hx, hx), cz + q.uniform(-hz, hz)
        if abs(x - cx) + abs(z - cz) > hx + hz - 6 or math.hypot(x + 72, z + 41) < 7 or math.hypot(x + 112, z + 32) < 5.4 or min(math.hypot(x - a, z - b) for a, b in ((-76, -20), (-76, -25), (-71, -29), (-64, -32), (-60, -32), (-80, -29), (-84, -33), (-88, -34), (-92, -36), (-84, -38), (-82, -44), (-78, -47), (-103, -32), (-108, -28), (-109, -22), (-109, -17))) < 2: continue
        W.put(('bush', 'bushB', 'shrubB', 'shrubA', 'shrubC')[i % 5], x, y - .05, z, i * 53, q.uniform(.5, .9))
with W.at(-84, YG, -45.2, 30):          # a cage of roses
    for t in np.linspace(0, pi, 9)[:-1]: W.pipe([(cos(k) * 3 * cos(t), 2. + sin(k) * 3, cos(k) * 3 * sin(t)) for k in np.linspace(0, pi, 11)], .05, IRON, 6, solid=False); [W.cyl((s * 3 * cos(t), 0, s * 3 * sin(t)), .06, 2.05, IRON, 6) for s in (-1, 1)] if abs(t - pi / 2) > .3 else None
    [W.put('shrubB', cos(k) * 3 * cos(t), 2. + sin(k) * 3 - .3, cos(k) * 3 * sin(t), k * 90, .9) for t in np.linspace(0, pi, 5)[:-1] for k in np.linspace(.2, pi - .2, 6)]
[seat(x, y, z, a) for x, y, z, a in ((-79.4, YG, -39, 90), (-72, YG, -33.4, 180), (-88, YG, -38.6, 0), (-105.6, YM, -26, -130))]
with W.at(-68.5, YG, -29.0 + 4.6, 0): W.box((0, .01, 0), (2.6, .03, 2.), M('cloth', '#e5533d', .8), bevel=0, solid=False); W.box((.6, .03, -.3), (.6, .35, .42), M('wicker', '#d9b27a', .7), bevel=.04)
# the windmill: its sails are turned by the game
MC = (-112., -33.); W.lathe((MC[0], YM, MC[1]), [(3.9, 0), (3.7, .4), (2.5, 9.4), (2.8, 9.6), (2.8, 9.9)], STONEW, 24); W.lathe((MC[0], YM + 9.9, MC[1]), [(2.9, 0), (2.2, 1.7), (1., 3.), (0, 3.4)], TILE, 24)
with W.at(MC[0], YM, MC[1], 20): door(0, 0, 3.72, 0); window(0, 4.4, 3.2, 0, .9, 1.1, True); W.cyl((0, 9.3, 2.2), .22, 2., IRON, 10, R=rot(90)); MILL = W.world(0, 9.3, 4.)
W.group = 'own:mill'
with W.at(*MILL, 20), W.set(solid=False):
    W.lathe((0, 0, -.2), [(0, 0), (.42, 0), (.42, .3), (0, .55)], BRASS, 12, R=rot(90))
    for k in range(4):
        with W.at(0, 0, 0, R=rot(0, 0, k * 90 + 20)): W.beam((0, 0, 0), (0, 7.4, 0), .18, .14, LOG, bevel=0); [W.beam((0, y, .06), (1.7, y, .06), .06, .05, LOG, bevel=0) for y in np.arange(1.4, 7.3, .95)]; W.quad((.1, 1.3, .02), (1.7, 1.3, .02), (1.7, 7.2, .02), (.1, 7.2, .02), RIBBON[k % 2 * 3 + 1 - k % 2]); W.quad((1.7, 1.3, .01), (.1, 1.3, .01), (.1, 7.2, .01), (1.7, 7.2, .01), RIBBON[1])
W.group = 'main'
post_sign(-76, 27, -16.8, 0, 'GARDENS', '#4f7a4a')

# ================================================================ the fair, south-east: a wheel one can ride, a roundabout, air cushions
YF = 22.; FC = [(58, 26), (86, 26), (94, 34), (94, 62), (86, 70), (58, 70), (50, 62), (50, 34)]
_plain_ground(FC, YF, FLOORR, 4.5); bridge((23.9, 22, 8.8), (50.1, 22, 37), 1.6, 3.4); bridge((43.4, 20, 58), (50.1, 22, 58), 0., 3.4)
fence([(50.2, 39.2), (50.2, 55.8)], YF); fence([(50.2, 60.2), (50.2, 62), (58, 69.8), (86, 69.8), (93.8, 62), (93.8, 34), (86, 26.2), (58, 26.2), (50.2, 34), (50.2, 34.8)], YF)
hoist(76, YF, 26.2, 76, 17, 7.4, 18, 61); hoist(94, YF, 48, 103, 48, 8., 17, 62); hoist(90, YF, 66, 97, 73, 7., 18, 63); hoist(66, YF, 69.8, 66, 79, 7.4, 18, 64); hoist(54, YF, 30, 47, 23.6, 5.4, 19, 65)
with W.at(51.8, YF, 37.2, 90):
    for s in (-1, 1): W.cyl((s * 2.7, -.2, 0), .22, 4.6, RIBBON[0].but(layer='panel'), 12); W.lathe((s * 2.7, 4.4, 0), [(.5, 0), (.6, .4), (.3, .9), (0, 1.1)], GOLD, 12, solid=False)
    W.box((0, 3.7, 0), (5.2, 1.3, .16), WHITEP, bevel=.05, solid=False); [(signs.frame(W, (0, 4.35, 0), 4.9, 1.06, M('paintwood', '#e2a33a', 1.7, wear=.3), z_, .09), text2('FUN FAIR', (0, 4.36, s * .1), .72, M('plain', '#d23a2c'), z_, room=4.4)) for s, z_ in ((1, 0), (-1, 180))]; [W.lathe((X, 5.02, 0), [(0, 0), (.12, .1), (0, .24)], WARM.but(glow=.8), 8, solid=False) for X in np.linspace(-2.4, 2.4, 9)]
WC, WR = (81., 34.5, 52.), 10.          # the wheel: 8 cabins, each a piece of its own
for s in (-1, 1): [W.beam((WC[0] + s * 3., YF - .2, WC[2] + e * 6.4), (WC[0] + s * 2.1, WC[1], WC[2]), .5, .5, WHITEP.but(tint='#e5533d')) for e in (-1, 1)]; W.beam((WC[0] + s * 2.62, 27, WC[2] - 3.9), (WC[0] + s * 2.62, 27, WC[2] + 3.9), .26, .26, WHITEP, solid=False)
W.beam((WC[0] - 2.6, WC[1], WC[2]), (WC[0] + 2.6, WC[1], WC[2]), .5, .5, IRON, solid=False); W.group = 'own:wheel'
with W.at(*WC, R=yaw(90)), W.set(solid=False):
    for s in (-1.55, 1.55):
        for R_, w_ in ((WR, .13), (WR * .62, .09)): W.pipe([(cos(t) * R_, sin(t) * R_, s) for t in np.linspace(0, 2 * pi, 41)], w_, WHITEP, 7, ends=False)
        for k in range(8): t = k * pi / 4; W.beam((0, 0, s), (cos(t) * WR, sin(t) * WR, s), .16, .12, WHITEP, bevel=0); t2 = t + pi / 8; W.beam((cos(t) * WR * .62, sin(t) * WR * .62, s), (cos(t2) * WR, sin(t2) * WR, s), .08, .08, YEL, bevel=0); [W.lathe((cos(u) * WR, sin(u) * WR, s * 1.1), [(0, 0), (.16, .1), (0, .26)], WARM.but(glow=.8), 7) for u in (t + .13, t + .39, t + .65)]
    W.lathe((0, 0, -1.8), [(0, 0), (1., 0), (1.2, .3), (1.2, 3.3), (1., 3.6), (0, 3.6)], REDP, 20, R=rot(90)); [W.beam((cos(k * pi / 4) * WR, sin(k * pi / 4) * WR, -1.6), (cos(k * pi / 4) * WR, sin(k * pi / 4) * WR, 1.6), .12, .12, IRON, bevel=0) for k in range(8)]
for k in range(8):
    W.group = 'own:cab%d' % k; t = k * pi / 4; c = RIBBON[[0, 3, 2, 4][k % 4]]
    with W.at(WC[0], WC[1] + sin(t) * WR, WC[2] + cos(t) * WR), W.set(solid=False):
        W.box((0, -2.3, 0), (2.3, .2, 2.3), LOG, top=DECK, bevel=.03); W.box((0, -.22, 0), (2.5, .16, 2.5), c, bevel=.03); W.lathe((0, -.08, 0), [(1.7, 0), (.2, .7), (0, .75)], c, 4, 45, 405); [W.cyl((u * 1.05, -2.2, v * 1.05), .05, 2.1, BRASS, 6) for u in (-1, 1) for v in (-1, 1)]
        for v in (-1, 1): W.box((v * 1.1, -2.1, 0), (.08, .75, 2.1), c.but(layer='panel'), bevel=.02); W.beam((-1.05, -1.4, v * 1.05), (1.05, -1.4, v * 1.05), .05, .05, BRASS, bevel=0)
W.group = 'main'
CC = (63., 36.)                         # the roundabout, turned by the game with whoever stands on it
W.lathe((CC[0], YF, CC[1]), [(5.7, 0), (5.7, .10), (5.5, .12)], GOLD, 40, solid=False); W.group = 'own:round'
with W.at(CC[0], YF, CC[1]), W.set(solid=False):
    W.lathe((0, 0, 0), [(5.3, .04), (5.4, .30), (5.3, .36), (1.4, .36)], FLOOR, 36); W.lathe((0, .3, 0), [(1.4, 0), (1.4, 3.2), (1.9, 3.7)], WHITEP, 16); [W.quad(*[(cos(t + u) * 1.42, y, sin(t + u) * 1.42) for u, y in ((.16, .8), (-.16, .8), (-.16, 2.8), (.16, 2.8))], M('plain', '#9fd4de', 2, .1)) for t in np.arange(8) * pi / 4]
    for i in range(16): W.lathe((0, 3.9, 0), [(5.8, 0), (3., .95), (0, 1.9)], RIBBON[0] if i % 2 else RIBBON[1], 2, i * 22.5, i * 22.5 + 22.5)
    W.lathe((0, 3.45, 0), [(5.8, 0), (5.84, .46), (5.78, .46)], GOLD, 36); W.lathe((0, 5.8, 0), [(.2, 0), (.34, .3), (0, .9)], GOLD, 12); [W.lathe((cos(t) * 5.86, 3.6, sin(t) * 5.86), [(0, 0), (.1, .08), (0, .2)], WARM.but(glow=.8), 6) for t in np.arange(20) * pi / 10]
    for i in range(6):          # fish to ride on
        t = i * pi / 3; h = 1.3 + .25 * (i % 2); c = M('panel', ['#e5533d', '#3f8f94', '#f2b03c', '#c86a94', '#7f6fb4', '#8fc04f'][i], 1.6)
        with W.at(cos(t) * 3.7, 0, sin(t) * 3.7, -math.degrees(t)):
            W.cyl((0, .3, 0), .045, 3.6, BRASS, 7); W.blob((0, h, 0), (.36, .46, .95), c, i, .0, 1, 12); W.mesh([(0, h, -.8), (0, h + .6, -1.5), (0, h, -1.25), (0, h - .6, -1.5)] * 2, [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6]], [(0, 0)] * 8, c); W.mesh([(0, h + .4, .3), (0, h + .95, -.2), (0, h + .35, -.6)] * 2, [[0, 1, 2], [3, 5, 4]], [(0, 0)] * 6, c); [W.lathe((s * .30, h + .12, .55), [(0, 0), (.11, .02), (0, .09)], WHITEP, 8, R=rot(0, 0, -90 * s)) for s in (-1, 1)]
    W.box((0, .36, 0), (.01, .01, .01), WHITEP, bevel=0)
W.group = 'main'
with W.set(show=False, solid=True): W.lathe((CC[0], YF, CC[1]), [(1.5, .3), (1.5, 3.9)], WHITEP, 10)
def cushion(x, y, z, r, k):
    """he is thrown up from it: src/places/cloud_vast.js"""
    for i in range(12): W.lathe((x, y, z), [(r * .9, 0), (r * 1.04, .3), (r * 1., .7), (r * .7, .9), (0, .94)], RIBBON[k] if i % 2 else RIBBON[1], 3, i * 30, i * 30 + 30)
with W.at(58., YF, 57.6): W.box((0, 0, 0), (3.6, 3.1, 3.4), M('planks', '#3f8f94', 1.8), bevel=.05); [W.quad((-1.4, 1.1, s * 1.72), (1.4, 1.1, s * 1.72), (1.4, 2.4, s * 1.72), (-1.4, 2.4, s * 1.72), WARM, solid=False) if s > 0 else None for s in (1, -1)]; awning(0, 3., 1.7, 0, 3.4, 1.4, '#e5533d')
cushion(54.6, YF, 52.4, 1.7, 0); cushion(58., YF + 3.1, 57.6, 1.5, 3); W.cyl((63.4, YF, 62.6), .5, 8.6, LOG, 12); W.lathe((63.4, YF + 8.6, 62.6), [(.4, -1.2), (2.4, -.3), (2.5, 0), (0, 0)], DECK, 16); ropes(arc((63.4, 62.6), 2.3, -90, 180, YF + 8.6))
# hit it, and the puck flies up to the bell
TX, TZ = 55.4, 45.; W.box((TX, YF, TZ), (1.5, .5, 1.5), REDP, bevel=.06); W.box((TX - .9, YF, TZ), (.35, 7.4, .9), WHITEP, bevel=.04); W.box((TX - .71, YF + .6, TZ), (.03, 6.4, .3), M('plain', '#33476b'), bevel=0, solid=False); W.lathe((TX - .7, YF + 7.3, TZ), [(.5, 0), (.4, .3), (0, .5)], GOLD, 14, R=rot(0, 0, -90)); [text2(t, (TX - .70, YF + y, TZ), .34, M('plain', c), 90) for t, y, c in (('NEWT', 1.9, '#3f8f94'), ('HERO', 6.1, '#d23a2c'))] if False else None
W.group = 'own:puck'; W.box((TX - .66, YF + .7, TZ), (.12, .3, .42), YEL, bevel=.03, solid=False); W.group = 'main'
for i, (x, z, a, c, s) in enumerate(((72, 31, 0, '#e5533d', 'CAKE'), (80, 31.4, 0, '#3f8f94', 'FISH'), (88, 40, -90, '#e2a33a', 'HATS'), (72.6, 65, 180, '#c86a94', 'SOCKS'), (82, 65.4, 180, '#5f5f9f', 'PIE'))): tent(x, YF, z, a, c, 3.8, s)
[lpost(x, YF, z, a) for x, z, a in ((57, 44, 90), (70, 43, 90), (70, 56, 90), (88, 34, -120), (88, 62, -60), (60, 66, 180), (74, 36, 0))]; [seat(x, YF, z, a) for x, z, a in ((71, 47, 90), (71, 52, 90), (87, 47, -90), (87, 55, -90), (66, 29, 0))]
for a, b in (((57, 25, 44), (70, 25, 43)), ((70, 25, 43), (70, 25, 56)), ((70, 25, 56), (60, 25, 66)), ((74, 25, 36), (88, 25, 34)), ((74, 25, 36), (70, 25, 43))): garland(a, b, .7, 8)
for x, z, s, k in ((90.6, 53, 1.1, 1), (55, 64.6, 1.1, 0), (77, 28.4, 1., 2)): W.cyl((x, YF, z), .62, .7, LOG, 14); tree2(x, YF + .55, z, s * .8, None, k)

# ================================================================ under the market: nobody up there knows what goes on below
YU = 9.5; UC = oct_(-4, 14, 16, 13, 4); _plain_ground(UC, YU, M('planks', '#a98a68', 2.2), 1.8); raft(oct_(-28, 20, 3.4, 3.4, 1.2), YU, None, .3, .8); bridge((-19.9, YU, 20), (-24.7, YU, 20), .1, 2.8); raft(oct_(-24, 42, 2.8, 2.8, 1), 14.8, None, .3, .9)
bridge((-26, 20, 54.1), (-24.6, 14.8, 44.7), 0., 3.); bridge((-22.6, 14.8, 39.4), (-14, YU, 26.4), 0., 3.); fence([(-26.7, 44), (-26.7, 40.4), (-25, 39.3)], 14.8); fence([(-21.3, 44), (-21.3, 40.6)], 14.8)
fence([(-15.6, 26.8), (-16, 26.8), (-19.8, 23), (-19.8, 21.6)], YU); fence([(-19.8, 18.4), (-19.8, 5), (-16, 1.2), (8, 1.2), (11.8, 5), (11.8, 23), (8, 26.8), (-12.2, 26.8)], YU)
[W.pipe([(x, YU, z), (x * 1.08, 18.6, 14 + (z - 14) * 1.1)], .08, ROPE, 6, solid=False) for x, z in ((-19.6, 6), (-19.6, 22), (11.6, 6), (11.6, 22), (-14, 26.6), (6, 26.6), (-14, 1.4), (6, 1.4))]
for i, (x, z, a) in enumerate(((-15, 6, 45), (-4, 4.4, 0), (7.4, 6, -45), (7.6, 21.6, -130))): hut(x, YU, z, a, 2.5, 3., None, None, 60 + i, i % 2 == 1, False, ('TEA', 'LOST', None, None)[i])
for x, z, h in ((-10, 12, 4.6), (0, 18, 5.4), (4, 11, 4.2), (-14, 17, 5.), (-5, 22, 4.4)): W.pipe([(x, 18.4, z), (x, YU + h, z)], .03, IRON, 5, solid=False); lantern(x, YU + h, z, .1, 1.9)
washing((-12.6, YU + 3.4, 7), (4.6, YU + 3.6, 6.8), 9, 11); washing((5.4, YU + 3.4, 20), (-12, YU + 3.8, 25), 8, 12); stack(-16.4, YU, 12.4, 86, 3, ('#a86a2a', '#5f5f9f', '#3f8f94')); stack(3, YU, 24.4, 3, 2, ('#c95a40', '#e2a33a')); [barrel2(x, YU, z) for x, z in ((9.6, 12), (10., 13), (9.2, 12.8), (-9.4, 25), (-17, 9.6))]; [seat(x, YU, z, a) for x, z, a in ((-6, 15.4, 0), (-1.6, 12.6, 180), (3.6, 15.6, -90))]
fan(-28, 10, 20, 2.)
post_sign(-26.2, 20, 53.4, 0, 'DOWN', '#33476b', 2.8, 2.9)

# ================================================================ more town, all the way out
LOTS2 = [(-14, 38, 104, 160, 17), (104, 25, 52 + 34, -80, 15), (108, 31, 24, -90, 16), (-70, 40, 82, 110, 6), (-96, 40, -84, 60, 11), (-140, 34, 4, 80, 26), (-138, 26, 48, 70, 27), (-146, 44, -52, 60, 28), (62, 14, 100, 170, 29), (-64, 16, 104, 150, 30), (14, 12, 118, 180, 31), (122, 18, 58, -90, 32)]
for i, (x, y, z, a, n) in enumerate(LOTS2): lot(x, y, z, a, n, 6.4 + i % 3, 5.6 + i % 2, 5.4 + (i % 3) * .9, 4.8 + (i % 4) * .4, 150 + i, ('dome', 'hip', 'barrel')[i % 3])
for i, (x, y, z, a, s) in enumerate(((-176, 30, 40, 80, 1.), (-190, 46, -20, 95, 1.1), (-170, 22, 92, 60, .9), (-120, 14, 124, 30, 1.), (-160, 54, -96, 120, 1.), (-216, 34, 74, 70, 1.2), (-112, 58, -150, 150, 1.), (-60, 74, -220, 170, 1.1), (60, 66, -236, 190, 1.), (124, 60, -196, 215, 1.), (170, 40, -130, 240, 1.), (188, 26, -60, 265, 1.1), (180, 50, 4, 275, 1.), (160, 20, 66, 290, 1.), (212, 34, 54, 280, 1.2), (128, 30, 128, 320, 1.), (70, 40, 168, 345, 1.1), (-34, 22, 176, 10, 1.1), (18, 46, 206, 5, 1.2), (-96, 40, 176, 25, 1.), (190, 62, 118, 300, 1.2), (-226, 60, -80, 100, 1.3), (250, 50, -110, 255, 1.3), (-150, 72, 150, 40, 1.2))): W.put('quarter%d' % (i % 3), x, y, z, a, s)
for i, (x, y, z, a) in enumerate(((-78, 62, 100, 40), (110, 58, 90, -60), (-150, 66, 20, 100), (30, 74, 140, 20), (150, 74, -20, -100))): ship(x, y, z, a, i % 3, 1.6, False)
for i, (c0, c1, c2) in enumerate((('#e8584a', '#f6e3bd', '#3f8f94'), ('#7f6fb4', '#f2b03c', '#c95a40'), ('#3f93a0', '#f6e3bd', '#e2a33a'))):      # three that go round over the town: the game moves them
    W.group = 'own:air%d' % i
    with W.set(solid=False, low=True), W.at(0, 0, 0): _k = _ship(c0, c1, c2)(W)
W.group = 'main'
NEW = [(-34, 62, 15), (31.5, 60, 12), (-42, 80, 8), (-27, 79, 8), (33, 76, 8), (-47, 23, 24), (-76, 19, 26), (-105, 19, 20), (-76, -36, 19), (-112, -30, 14), (72, 48, 23), (-4, 14, 14), (-28, 20, 4), (-24, 42, 4), (37, 23, 14)]
