"""The wide hall round the way through Stowe Self Storage: one floor from wall to wall, a neighborhood on the high shelves, and what else he has put away: a market, a furniture store, a school, gardens, ships.
Run inside hall.py. The way itself (dark room, street, square, three wings, boss) stays where it was. Crates, finds, robots and people are in src/places/hall_vast.js and hall_people.js"""
import shapely.geometry as sg
F = RD; BUSH = M('grass', '#a8cc90', 2.2); NEAR3 = []            # (x0, x1, z0, z1, y0, y1): places where somebody stands close to things
def spot_(x0, x1, z0, z1, y0=F, y1=F + 12): NEAR3.append((x0, x1, z0, z1, y0, y1))
def sol(x, y, z, sx, h, sz, a=0):
    """something solid that is drawn another way"""
    with W.set(show=False, solid=True): box((x, y, z), (sx, h, sz), PANL, a=a, bevel=0)
def plain(build):
    def f(w):
        p, l = w.put, w.light; w.put = lambda *a, **k: None; w.light = lambda *a, **k: None
        try: build(w)
        finally: del w.put, w.light
    return f

# ================================================================ one floor, from wall to wall
X0F, X1F, ZF = 296., 552., 112.
PIT = (493, 507, -73.5, -43)      # the oven under the first belt
HAVE = [PIT, (446, 554, -35, 35), (493, 507, -43, -34.5), (491, 509, -93, -73.5), (488, 512, 34.5, 59), (404, 446.4, -13.5, 13.5), (360, 404.2, -13.5, 66)]
def holes(rect, cut):
    xs = sorted({rect[0], rect[1], *[min(max(v, rect[0]), rect[1]) for c in cut for v in c[:2]]}); zs = sorted({rect[2], rect[3], *[min(max(v, rect[2]), rect[3]) for c in cut for v in c[2:]]})
    for z0, z1 in zip(zs, zs[1:]):
        run = None
        for x0, x1 in list(zip(xs, xs[1:])) + [(xs[-1], None)]:
            free = x1 is not None and not any(c[0] <= x0 and x1 <= c[1] and c[2] <= z0 and z1 <= c[3] for c in cut)
            if free: run = x0 if run is None else run
            elif run is not None: yield run, x0, z0, z1; run = None
LOTS = [(513, 530, -68, -40), (534, 550, -68, -40), (513, 530, -107, -74), (534, 550, -107, -74)]
for r_ in holes((X0F, X1F, -ZF, ZF), HAVE): slab(*r_)
WALLP = PANL.but(tint='#5d6b80', scale=4.)
box((X0F - .3, F - .5, 0), (.6, 12, 2 * ZF + 1), WALLP, bevel=0); [box(((X0F + X1F) / 2, F - .5, s * (ZF + .3)), (X1F - X0F + 1, 12, .6), WALLP, bevel=0) for s in (-1, 1)]
[box((x, F - .5, s * (ZF - .3)), (.7, 12.6, .7), BEAM, bevel=.05) for x in np.arange(304, 552, 16) for s in (-1, 1)]; [box((X0F + .3, F - .5, z), (.7, 12.6, .7), BEAM, bevel=.05) for z in np.arange(-104, 112, 16)]
def stripe(P, w=.22, c='#d9b23a', dash=0):
    """a painted line on the floor"""
    m = M('plain', c, 1.); up = np.tile(V(0, 1, 0), (4, 1))
    with W.set(solid=False):
        for (x0, z0), (x1, z1) in zip(P, P[1:]):
            L = math.hypot(x1 - x0, z1 - z0); a_ = math.degrees(math.atan2(x1 - x0, z1 - z0)); n = int(L / dash) if dash else 1
            for i in range(n):
                l = L / n * (.5 if dash else 1)
                with W.at(x0 + (x1 - x0) * (i + .5) / n, F + .008, z0 + (z1 - z0) * (i + .5) / n, a_): W.mesh([(-w / 2, 0, -l / 2), (w / 2, 0, -l / 2), (w / 2, 0, l / 2), (-w / 2, 0, l / 2)], [[0, 2, 1], [0, 3, 2]], [(0, 0)] * 4, m, n=up)
def arch(x, z, a, t, c, w=8., h=5.4):
    """the way into a part of the hall: made by the people who live here, out of what they had"""
    with W.at(x, F, z, a):
        for s in (-1, 1): [parcelbox(s * (w / 2 + .75), i * 1.35, .04 * (-1) ** i, 1.5 - .08 * i, 1.35, 1.5, s * i * 4, ('#c49a66', '#d8b27c', '#b58754')[i % 3]) for i in range(4)]
        W.beam((-w / 2 - 1.1, h + .15, 0), (w / 2 + 1.1, h + .15, 0), .3, .34, WOODD); box((0, h + .3, 0), (len(t) * .82 + 1, 1.5, .16), M('planks', c, 1.6, wear=.3), bevel=.04); [(signs.frame(W, (0, h + 1.05, 0), len(t) * .82 + .7, 1.2, M('paintwood', '#fff0c8', 1.7, wear=.4), z_, .09), text(t, (0, h + 1.05, s * .1), .74, M('plain', '#fff0c8', 1, .7), z_, style='slab', shade='#22283a')) for s, z_ in ((1, 0), (-1, 180))]
        for i in range(9): u = -w / 2 + w * i / 8; W.dome((u, h - .1 - .35 * sin(pi * i / 8), .25), .1, -.13, M('plain', ('#ffd58a', '#ff9a7a', '#a8e0c8')[i % 3], 1, 1.), 8, 3, solid=False)
        W.light(0, h - .6, 1.2, '#ffd08a', 1.8); W.light(0, h - .6, -1.2, '#ffd08a', 1.8)

# the wings are shut on all sides: whoever comes round from outside doesn't get into the middle of one
def shutwall(x0, z0, x1, z1, h): box(((x0 + x1) / 2, F - .5, (z0 + z1) / 2), (max(abs(x1 - x0), .4), h + .5, max(abs(z1 - z0), .4)), PANL, bevel=0)
shutwall(485.2, -93.2, 485.2, -73.3, 7.5); shutwall(485.2, -93.3, 491, -93.3, 14); shutwall(485.2, -73.2, 493.3, -73.2, 14); shutwall(506.7, -73.2, 509.4, -73.2, 14); shutwall(509.3, -93, 509.3, -73.3, 14)
[shutwall(x, -73.2, x, -35.4, 12) for x in (492.6, 507.4)]; shutwall(359.8, 66.3, 404.4, 66.3, 11); shutwall(404.2, -26, 446.2, -26, 21); shutwall(404.2, 26, 446.2, 26, 21); shutwall(404.2, -26, 404.2, -13.5, 21); shutwall(404.3, 13.5, 404.3, 26, 21); [shutwall(409.8, min(s * 13.4, s * 26), 409.8, max(s * 13.4, s * 26), 21) for s in (-1, 1)]      # behind the racks there is no way round the gate

# ================================================================ shelves with a street between them
FD = ((8.6, 7.2, 5.4), (7.0, 7.6, 6.4), (10., 7., 3.8), (6.4, 6.4, 6.6), (9.4, 7.4, 5.6), (7.8, 8.0, 4.4))
def khouse(x, y, z, a, k, s=1., tint='#ffffff', lit=True, solid=True):
    """one of the six houses that are stored once"""
    W.put(f'far{k}', x, y, z, a, s, tint); w, d, h = [v * s for v in FD[k]]
    if solid:
        with W.at(x, y, z, a), W.set(show=False, solid=True):
            box((0, 0, 0), (w + .16, h, d + .16), PANL, bevel=0)
            if k % 2: H = 2. * s; A, B, C, D = (-w / 2 - .4, h, d / 2 + .4), (w / 2 + .4, h, d / 2 + .4), (w / 2 + .4, h, -d / 2 - .4), (-w / 2 - .4, h, -d / 2 - .4); P, Q = (-w / 4, h + H, 0), (w / 4, h + H, 0); W.quad(A, B, Q, P, PANL); W.quad(C, D, P, Q, PANL); W.quad(B, C, Q, Q, PANL); W.quad(D, A, P, P, PANL)
            else: box((0, h, 0), (w + .3, .28 * s, d + .3), PANL, bevel=0); W.dome((0, h + .28 * s, 0), min(w, d) * .44, min(w, d) * .34, PANL, 12, 5)
    if lit:
        with W.at(x, y, z, a): W.light(0, 2.2, d / 2 + 1.6, '#ffc98a', 1.5)
def row2(x0, x1, zc, seed, walk=(0,), top=6, skip=()):
    """a row of shelves that stands on the floor one walks on. walk: the levels that are solid"""
    q = np.random.RandomState(seed); n = int((x1 - x0) / BL)
    for j in range(top):
        y = LV[j]
        for i in range(n):
            x = x0 + (i + .5) * BL
            if (j, i) in skip: continue
            W.put('bay', x, y, zc); k = q.randint(6); on = j in walk
            if on:
                sol(x, y - .4, zc, BL, .4, BD)
                [sol(x - BL / 2, y, zc + s * BD / 2, .34, BH - .4, .34) for s in (-1, 1)]
            if q.rand() < (.84 if on else .92): khouse(x + q.uniform(-1, 1), y, zc + (0 if not on or j == 0 else -1.2), 0 if j != 0 else q.choice([0, 180]), k, 1. if j != 1 or not on else .86, np.clip(np.ones(3) * q.uniform(.82, 1.05) * q.uniform(.94, 1.04, 3), 0, 1), on, on)
    for j in walk: [sol(x1, LV[j], zc + s * BD / 2, .34, BH - .4, .34) for s in (-1, 1)]
    with W.set(solid=False): [box((x1, LV[0] - .4, zc + s * BD / 2), (.34, BH * top, .34), UPR, bevel=.03) for s in (-1, 1)]
row2(302, 372, -70, 21); row2(394, 422, -70, 22); row2(302, 358, -94, 23); row2(330, 456, 82, 24, walk=(0, 1), skip=((1, 0),))
# Second Street: the first shelf of the long southern row, with steps up to it and a way down at its other end
Y2 = LV[1]; steps(312.6, F, 82, 90, 4, Y2 - F - .02, 40, .43, DECK); [sol(x, F, 82, 2.0, max(.2, (x - 313.6) * .64 - .5), 4) for x in np.arange(315, 329, 2.)]
with W.set(solid=False): [W.beam((312.8, F + .9, 82 + s * 2.05), (329.8, Y2 + .9, 82 + s * 2.05), .09, .09, BEAM) for s in (-1, 1)]; [W.beam((312.8 + i * 3.4, F + i * 2.27, 82 + s * 2.05), (312.8 + i * 3.4, F + .9 + i * 2.27, 82 + s * 2.05), .08, .08, DARK) for i in range(6) for s in (-1, 1)]
for i, x in enumerate(np.arange(337, 456, 14)): laundry((x - 5, Y2 + 3.4, 87.2), (x + 5, Y2 + 3.4, 87.2), 60 + i) if i % 3 else None; W.put('chair', x + 3, Y2, 86.8, 200 + 40 * i, 1.2); W.light(x, Y2 + 2.6, 86.6, '#ffc98a', 1.6); W.light(x, F + 3, 89.5, '#ffc98a', 1.4); W.light(x, F + 3, 74.5, '#ffc98a', 1.4)
spot_(328, 457, 75, 90)
for x in range(300, 556, 24): hang(x, F + 13, 100, x % 48 > 0, 46, 1.5)

# ================================================================ the high shelves: a neighborhood
Y = Y0
def shelfdeck(x0, x1, z0, z1, y, L=30): deck(x0, x1, z0, z1, y, legs=False); wires(x0, x1, z0, z1, y, L); spot_(x0, x1, z0, z1, y, y + 8); FL.append((x0, x1, z0, z1, y))
def walkway(x0, x1, z0, z1, y0, y1=None, along='z'):
    """boards from one shelf to the next, with ropes to hold on to"""
    y1 = y0 if y1 is None else y1; L = (z1 - z0) if along == 'z' else (x1 - x0); n = round(L / .5); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    with W.at(cx, 0, cz, 0 if along == 'z' else 90):
        w = (x1 - x0) if along == 'z' else (z1 - z0); a, b = (0, y0, -L / 2), (0, y1, L / 2); W.beam((0, y0 - .14, -L / 2), (0, y1 - .14, L / 2), w, .26, DECK, bevel=0) if False else None
        with W.set(show=False, solid=True): W.quad((-w / 2, y0, -L / 2), (-w / 2, y1, L / 2), (w / 2, y1, L / 2), (w / 2, y0, -L / 2), DECK)
        with W.set(solid=False):
            for i in range(n): t = (i + .5) / n; box((0, y0 + (y1 - y0) * t - .1, -L / 2 + L * t), (w, .1, L / n - .05), DECK.but(tint=np.clip(DECK.tint * HR.uniform(.86, 1.08), 0, 1)), bevel=.012)
            for s in (-1, 1): W.beam((s * (w / 2 - .1), y0 - .24, -L / 2), (s * (w / 2 - .1), y1 - .24, L / 2), .16, .24, BEAM); [W.pipe([(s * w / 2, y0 + (y1 - y0) * t, -L / 2 + L * t), (s * w / 2, y0 + (y1 - y0) * t + 1, -L / 2 + L * t)], .05, DARK, 6) for t in np.linspace(0, 1, max(2, round(L / 1.8)))]; [W.pipe([(s * w / 2, y0 + (y1 - y0) * t + h_ - .12 * sin(pi * t), -L / 2 + L * t) for t in np.linspace(0, 1, 7)], .025, M('plain', '#d8b98a', 1), 5) for h_ in (.55, 1.)]
FL = []
shelfdeck(372, 396, -28, -12, Y); shelfdeck(400, 416, -30, -14, Y + 2); shelfdeck(420, 444, -28, -12, Y); shelfdeck(416, 440, -46, -33, Y)
walkway(372.2, 375.8, -12.1, -6.9, Y); walkway(435.4, 439.4, -12.1, -6.9, Y); walkway(419.4, 422.6, -12.1, -6.9, Y)
steps(396, Y, -21, 90, 4, 2, 9, .45, DECK); steps(420, Y, -21, -90, 4, 2, 9, .45, DECK); [sol(x, Y - 1, -21, 4, .9, 4) for x in (398, 418)]
walkway(420.2, 424.4, -33.1, -27.9, Y); walkway(435.6, 439.6, -33.1, -27.9, Y)
house(377.4, Y, -24.6, 0, 8, 5.4, 6., BUTTER, 'hip', TILE, 'door', 61, foot=.2, lit=.9); W.kinds['fan']['at'].pop(); house(387, Y, -24.8, 0, 8.6, 5, 3.8, SKYB, 'dome', TILET, 'shop', 62, foot=.2, lit=1.); house(424.2, Y, -24.6, 0, 5.4, 5, 4.2, ROSE, 'barrel', TILET, 'shop', 63, foot=.2, lit=1.); house(438.6, Y, -24.4, 0, 8.4, 5.4, 6.4, CREAM, 'hip', TILE, 'door', 64, foot=.2, lit=.9)
text('CAFE', (387, Y + 3.36, -22.2), .5, M('plain', '#fff0c8', 1, .8)); text('HATS', (424.2, Y + 3.36, -22), .5, M('plain', '#fff0c8', 1, .8))
def cafe(x, y, z, n=3, seed=0, r_=2.9):
    q = np.random.RandomState(seed)
    for i in range(n):
        X, Z = x + (i - (n - 1) / 2) * r_, z + (i % 2) * 1.5; W.cyl((X, y, Z), .07, .74, IRON, 8); W.cyl((X, y + .74, Z), .52, .05, M('planks', ('#d9604a', '#e8c25a', '#5aa49a')[i % 3], 1.4), 18); [W.put('chair', X + cos(t) * .95, y, Z + sin(t) * .95, 270 - math.degrees(t), 1.25) for t in (.5, .5 + pi)]
cafe(387, Y, -18.4, 3, 1); [planter(x, Y, z, 1.1, t) for x, z, t in ((381.8, -21.4, True), (392.4, -21.4, True), (373.2, -14, False), (395, -13.2, False), (421, -13, False), (443, -13.2, False), (429, -21.4, True), (433.4, -21.6, True))]
def fountain(x, y, z, r=2.2):
    W.lathe((x, y, z), [(0, 0), (r, 0), (r + .12, .1), (r + .12, .62), (r - .2, .62), (r - .24, .3), (0, .3)], ASH, 32); W.lathe((x, y + .1, z), [(.3, 0), (.22, 1.1), (.9, 1.5), (.98, 1.62), (.8, 1.62), (0, 1.5)], ASH, 24)
    with W.set(solid=False): W.lathe((x, y + .5, z), [(r - .22, 0), (.0001, 0)], M('plain', '#4f9fc0', 1, .25), 32); W.lathe((x, y + 1.6, z), [(.82, 0), (.0001, 0)], M('plain', '#6fb8d4', 1, .3), 20)
fountain(431.5, Y, -16.6, 1.7)
for x, y, z, a in ((373.4, Y, -21, 90), (383, Y, -13, 180), (394.6, Y, -17, -90), (401.6, Y + 2, -28, 0), (414.6, Y + 2, -15.4, 180), (426, Y, -13, 180), (442.8, Y, -19, -90), (417.4, Y, -44, 60), (439, Y, -36, -90)): lamp(x, y, z, a)
# a garden, two metres higher: somebody's lawn, taken with the house
with W.set(solid=True): box((408, Y + 2, -23), (13, .12, 11), GRASS_ := M('grass', '#a4d68c', 2.6), bevel=.02)
tree(403.4, Y + 2.1, -26.4, 1.2, LEAF, 3); tree(412.8, Y + 2.1, -26.2, 1.0, LEAFY, 4); W.box((408, Y + 2.12, -27.4), (2.4, .5, .8), WOOD); [W.blob((402.4 + i * 1.6, Y + 2.35, -29), (.8, .55, .5), BUSH, i, .3, 2.2, 9, solid=False) for i in range(8)]
[W.blob((404 + i * .8, Y + 2.22, -18.7), .2, M('plain', ('#ff8f6a', '#ffd35a', '#f6e8ff', '#ff7fa0')[i % 4]), i, .1, 1, 6, solid=False) for i in range(10)]
# houses on houses: over their roofs up to the look-out
climbhouse(433, Y, -39.6, MINT, seed=66); shelfdeck(418, 422, -44, -40, Y + 6.4); shelfdeck(399, 414.4, -46.5, -33.5, Y + 7); climbhouse(408, Y + 7, -40, BUTTER, seed=67); shelfdeck(393, 396.8, -43.4, -39.4, Y + 13.4); shelfdeck(377, 389.6, -47, -36.6, Y + 14.6)
house(381, Y + 14.6, -43.4, 0, 6, 5, 3.6, ROSE, 'barrel', TILET, 'door', 68, foot=.2, lit=.95); lamp(378.4, Y + 14.6, -37.6, 180); lamp(388.6, Y + 14.6, -37.6, 180)
with W.at(386.4, Y + 14.6, -38.4, 120): W.cyl((0, 0, 0), .07, 1.25, IRON, 8); W.beam((0, 1.2, .55), (0, 1.5, -.6), .2, .2, BRASS); W.beam((0, 1.17, .85), (0, 1.27, .5), .3, .3, BRASS, solid=False)
[shine((a + b) / 2, (c + d) / 2, y, b - a, d - c) for a, b, c, d, y in ((418, 422, -44, -40, Y + 6.4), (393, 396.8, -43.4, -39.4, Y + 13.4))]
laundry((400, Y + 11, -34), (414, Y + 11, -34), 71); laundry((377, Y + 5, -12.6), (394, Y + 5, -12.6), 72); laundry((421, Y + 5.6, -12.4), (443, Y + 5.6, -12.4), 73); laundry((417, Y + 4.6, -33.6), (430, Y + 4.6, -33.6), 74); [W.pipe([(x, Y, z), (x, Y + 5.7, z)], .05, IRON, 6, solid=False) for x, z in ((377, -12.6), (394, -12.6), (421, -12.4), (443, -12.4), (417, -33.6), (430, -33.6))]
# the lift between the market and this neighborhood
E_('lift', 430, F, -30.5, id='shelflift', size=[4.6, .5, 4.4], to=[0, Y - F, 0], bob=0, sway=[0, 0, 0], T=22); [box((x, F - 1, -30.5), (.3, Y - F + 7, .3), UPR, solid=False) for x in (427.4, 432.6)]; box((430, Y + 5.8, -30.5), (5.5, .3, .3), UPR, solid=False); [box((x, F + 1 + i * 2.2, -30.5 + s_ * .17), (.16, .5, .05), M('plain', '#ffc65a', 1, .95), bevel=0, solid=False) for x in (427.4, 432.6) for i in range(13) for s_ in (-1, 1)]
def longrail(id, P):
    n = len(ROUTE); rail_(id, P); W.ents[-1]['free'] = True; del ROUTE[n:]
longrail('garden', [(386.4, Y + 15.8, -45), (391, Y + 15.4, -50), (401, Y + 14, -57), (425, 40, -60.4), (455, 32.6, -60.4), (485, 25, -60.4), (505, 18.2, -61.6), (519, 12, -66), (528, 7.6, -70.4), (531.6, 5.4, -72.6)])

# ================================================================ the market under them, in the long aisle
[stripe([(326, z), (444, z)]) for z in (-44.6, -33.4)]; stripe([(326, -39), (444, -39)], .18, '#d9b23a', 5)
STC = ['#d9604a', '#4f9f94', '#e2a33a', '#5f6fb0', '#c97aa0']
def _stall(k):
    def f(w):
        w.box((0, 0, 0), (3.2, .95, 1.3), M('cardboard', '#c49a66', 1.6), bevel=.03); w.box((0, .95, 0), (3.5, .1, 1.5), WOOD, bevel=.02)
        for x in (-1.6, 1.6): [w.cyl((x, 0, z), .05, 2.7 - .35 * (z > 0), WOODD, 6) for z in (-.6, .75)]
        n = 7
        for i in range(n): x0, x1 = -1.85 + 3.7 * i / n, -1.85 + 3.7 * (i + 1) / n; c = CLOTH(STC[k] if i % 2 else '#f4ead6'); w.quad((x0, 2.3, 1.3), (x1, 2.3, 1.3), (x1, 2.95, -.8), (x0, 2.95, -.8), c); w.quad((x1, 2.27, 1.3), (x0, 2.27, 1.3), (x0, 2.92, -.8), (x1, 2.92, -.8), c); w.quad((x0, 2.02, 1.31), (x1, 2.02, 1.31), (x1, 2.3, 1.3), (x0, 2.3, 1.3), c)
        q = np.random.RandomState(k); G_ = [('#d8483a', '#8fc04f'), ('#f4d34a', '#f29a3a'), ('#a85a2c', '#f0dfc2'), ('#8f86c8', '#e8e2d2'), ('#5aa49a', '#e06a8a')][k]
        for i in range(3):
            w.box((-1.1 + i * 1.1, 1.05, .05), (.95, .2, 1.), WOODD, bevel=.02)
            for j in range(3 if w.low else 9): w.blob((-1.1 + i * 1.1 + q.uniform(-.32, .32), 1.28 + q.uniform(0, .08), .05 + q.uniform(-.34, .34)), .14, M('plain', G_[(i + j) % 2]), j, .08, 1, 5 if w.low else 7)
    return plain(f)
for k_ in range(5): W.kind(f'stall{k_}', _stall(k_), 170, 16, big=True, occ=True, lamp=(0, 2.1, 1.9, '#ffc98a', 2.4))
def stall_(x, z, a, k): W.put(f'stall{k}', x, F, z, a); sol(x, F, z, 3.4, 1.05, 1.4, a)
for i, x in enumerate((334, 341, 352, 360, 371, 378, 389, 397, 408, 415, 440)): stall_(x, -51, 0, i % 5)
for i, x in enumerate((336, 344, 356, 364, 376, 384, 396)): stall_(x, -28.6, 180, (i + 2) % 5)
for i, (x, k) in enumerate(((309, 1), (321, 4), (333, 0), (345, 3), (357, 2), (369, 5), (381, 1), (426, 4), (437, 0))): khouse(x, F, -58.2 if FD[k][1] < 7.7 else -57.8, 0, k); planter(x + FD[k][0] / 2 + .9, F, -54.4, 1., i % 2)
for x in (330, 348, 367, 385, 403, 420): lamp(x, F, -47.4, 0); lamp(x + 6, F, -31.6, 180)
for x in (340, 372, 404, 436): hang(x, F + 14, -39, x % 64 > 20, 46, 1.6)
for i, x in enumerate((338, 356, 374, 392)): laundry((x, F + 6.2, -47), (x + 14, F + 6.2, -47), 80 + i); [W.pipe([(u, F, -47), (u, F + 6.3, -47)], .05, IRON, 6) for u in (x, x + 14)]
[pallet(x, z, a, n) for x, z, a, n in ((447.9, -45, 8, 6), (450.6, -52, 30, 9), (330, -27.6, 12, 7), (390.4, -58, 0, 8), (401, -56, 20, 5))]; cafe(424, F, -50.6, 3, 5)
spot_(326, 446, -62, -27)
arch(449.4, -44, 90, 'MARKET', '#c9584a', 9)
# a mountain of parcels at the far end, to climb
PK = [(323, -31, 5, 1.7), (318.4, -29.6, 4.6, 3.4), (313.4, -31, 5, 5.2), (309, -34, 5, 7.), (307.6, -39.2, 5, 8.8), (311, -43.4, 5, 10.5), (316, -42.4, 5, 12.2), (317, -37, 5.4, 14.)]
for i, (x, z, s, h) in enumerate(PK): parcelbox(x, F, z, s, h, s, (-6, 4, -3, 7, 2, -5, 3, 0)[i], ('#c49a66', '#d8b27c', '#b58754', '#cfa673')[i % 4]); W.light(x, F + h + 1.6, z, '#ffc98a', 1.)
parcelbox(312, F, -37.6, 4.6, 6., 4.6, 10); parcelbox(304.4, F, -29, 3, 2.2, 3, 20); parcelbox(311.6, F, -40.6, 3.4, 5.4, 2.6, 4); parcelbox(303.4, F, -45, 3.4, 3., 3.4, -14); parcelbox(321.6, F, -44.6, 3, 1.5, 3, 30)
W.cyl((315.4, F + 14, -38.6), .06, 4.4, WOODD, 8)
with W.set(flex=.3, solid=False): [(lambda P: W.quad(*(P if s > 0 else [P[1], P[0], P[3], P[2]]), CLOTH('#d9644a')))([(315.4, F + 16.9, -38.6), (317.8, F + 17.1, -38.3), (317.8, F + 18.3, -38.3), (315.4, F + 18.3, -38.6)]) for s in (1, -1)]
spot_(301, 327, -48, -26, F, F + 18)

# ================================================================ the furniture store, in the west
def _sofa(w):
    c = CLOTH('#ffffff'); w.box((0, .12, 0), (2.4, .38, 1.), c, bevel=.1); w.box((0, .3, -.42), (2.4, .85, .3), c, bevel=.12); [w.box((s * 1.16, .12, 0), (.3, .7, 1.05), c, bevel=.12) for s in (-1, 1)]
    if not w.low: [w.box((s * .52, .48, .06), (.98, .16, .82), c, bevel=.07) for s in (-1, 1)]; [w.cyl((x, 0, z), .05, .14, WOODD, 6) for x in (-1, 1) for z in (-.38, .38)]
def _bed(w):
    w.box((0, .2, 0), (1.6, .22, 2.3), WOODD, bevel=.03); w.box((0, .42, 0), (1.5, .26, 2.15), M('cloth', '#f4ecdc', 2.), bevel=.09); w.box((0, .5, .35), (1.58, .24, 1.5), CLOTH('#ffffff'), bevel=.09); w.box((0, .66, -.78), (1.1, .16, .44), M('cloth', '#fffaf0', 2.), bevel=.07); w.box((0, 0, -1.16), (1.7, 1.25, .1), WOODD, bevel=.04); w.box((0, 0, 1.16), (1.7, .72, .1), WOODD, bevel=.04)
def _clock(w):
    w.box((0, 0, 0), (.9, .3, .56), WOODD, bevel=.03); w.box((0, .3, 0), (.66, 1.5, .42), WOODD, bevel=.03); w.box((0, 1.8, 0), (.9, .85, .54), WOODD, bevel=.04); w.lathe((0, 2.2, .28), [(.36, 0), (.36, .03), (0, .03)], BRASS, 10 if w.low else 22, R=rot(90)); w.lathe((0, 2.2, .3), [(.30, 0), (.30, .025), (0, .025)], M('plain', '#fff4dc', 1, .4), 10 if w.low else 22, R=rot(90)); w.box((0, .5, .2), (.4, 1.1, .04), M('plain', '#2a2320', 1), bevel=0)
    if not w.low: w.lathe((0, .75, .24), [(.13, 0), (.13, .02), (0, .02)], BRASS, 14, R=rot(90)); w.beam((0, .85, .235), (0, 1.55, .235), .025, .01, BRASS); w.beam((0, 2.2, .335), (.12, 2.36, .335), .03, .01, IRON); w.beam((0, 2.2, .335), (-.05, 2.44, .335), .025, .01, IRON); w.dome((0, 2.65, 0), .3, .3, WOODD, 12, 4)
def _robe(w): m = M('planks', '#ffffff', 1.6); w.box((0, 0, 0), (2., 2.7, .9), m, bevel=.05); w.box((0, 2.7, 0), (2.2, .18, 1.05), m, bevel=.05); [w.box((s * .47, .3, .45), (.86, 2.25, .06), m, bevel=.03) for s in (-1, 1)]; [w.dome((s * .1, 1.4, .5), .05, .06, BRASS, 8, 3, R=rot(90)) for s in (-1, 1)]
def _tub(w): m = M('plaster', '#f6f4ee', 3.); n = 12 if w.low else 26; w.lathe((0, .18, 0), [(.0, 0), (.62, .02), (.84, .5), (.92, .56), (.86, .58), (.74, .5), (.55, .14), (0, .12)], m, n); [w.dome((x, 0, z), .08, .2, BRASS, 8, 3) for x in (-.4, .4) for z in (-.4, .4)]
def _piano(w): w.box((0, 0, 0), (2.1, 1.35, .7), M('planks', '#ffffff', 1.8), bevel=.05); w.box((0, .72, .48), (2., .1, .42), M('planks', '#ffffff', 1.8), bevel=.02); w.box((0, .82, .5), (1.8, .04, .3), M('plain', '#f8f4e8', 1), bevel=0); [w.box((-.82 + i * .127, .86, .44), (.05, .03, .18), M('plain', '#1c1a18', 1), bevel=0) for i in range(14) if i % 7 not in (2, 6)] if not w.low else None; [w.box((s * .98, 0, .55), (.1, .72, .1), WOODD, bevel=.02) for s in (-1, 1)]
def _stand(w): w.lathe((0, 0, 0), [(.26, 0), (.26, .05), (.05, .1), (.035, 1.7)], BRASS, 8 if w.low else 14); w.lathe((0, 1.6, 0), [(.42, 0), (.24, .46)], M('plain', '#ffd9a0', 1, .75), 10 if w.low else 20); w.lathe((0, 2.06, 0), [(.24, 0), (.42, -.46)], M('plain', '#ffd9a0', 1, .75), 10 if w.low else 20)
SIZE = {}
for n_, f_, s_, far_ in (('sofa', _sofa, (2.7, .55, 1.05), 110), ('bed', _bed, (1.7, .72, 2.4), 120), ('clock', _clock, (.9, 2.7, .56), 120), ('robe', _robe, (2.1, 2.85, 1.), 150), ('tub', _tub, (1.7, .72, 1.7), 110), ('piano', _piano, (2.1, 1.35, .8), 120)): W.kind(n_, plain(f_), far_, 14, big=True, occ=n_ != 'tub'); SIZE[n_] = s_
W.kind('stand', plain(_stand), 120, 14, lamp=(0, 1.6, 0, '#ffd08a', 2.2))
def furn(n, x, z, a=0, tint='#ffffff', y=F, s=1.):
    W.put(n, x, y, z, a, s, tint); q = SIZE.get(n)
    if q: sol(x, y, z, q[0] * s, q[1] * s, q[2] * s, a)
SOF = ['#d9604a', '#4f9f94', '#e2a33a', '#6f7fc0', '#c97aa0', '#8fae5a']
# living rooms side by side, each on its rug
for i, (x, z) in enumerate(((343, -8), (343, 6), (343, 20), (343, 34), (343, 48))):
    c = SOF[i % 6]; W.box((x, F, z), (8, .03, 7), CLOTH(SOF[(i + 2) % 6]).but(scale=3.), bevel=0); furn('sofa', x, z - 2.4, 0, c); furn('sofa', x - 3, z + .4, 90, c); furn('stand', x + 2.4, z - 2.4); furn('stand', x - 3, z - 2.2); W.box((x, F + .03, z + .3), (1.6, .42, .9), WOOD); furn('robe', x + 3.6, z + 1.6, -90, ('#c98a5e', '#8fb0a4', '#e8d8b8', '#b06a50', '#d9b070')[i]); W.box((x - .2, F + .45, z + .3), (.3, .22, .3), M('plain', '#f4ead6', 1), bevel=.05)
# the avenue of clocks. No two of them agree
for i in range(12):
    for s in (-1, 1): furn('clock', 326 + s * 4.6, -14 + i * 4.4, 90 if s < 0 else -90, ('#ffffff', '#e8c8a0', '#d8a888')[(i + (s > 0)) % 3], s=1. + .5 * ((i * 7 + s) % 5 == 0))
stripe([(326, -17), (326, 38)], 2.6, '#8f4a40'); hang(326, F + 9, 0, True, 50, 1.6); hang(326, F + 9, 24, True, 50, 1.6)
# beds, one on the other, up to somebody who likes it quiet
BD_ = [(309, 0, 0, 0), (311.4, 3.2, 40, 1), (308.4, 6, 90, 3), (305.2, 3.4, 10, 5), (307.4, .2, 80, 7), (310.6, 2.2, 20, 9)]
for i, (x, z, a, n) in enumerate(BD_):
    for j in range(n + 2): furn('bed', x, z, a + (j % 2) * 5, SOF[(i + j) % 6], F + j * .78)
W.light(308.6, F + 10.2, 2.6, '#ffc98a', 1.6); furn('stand', 307.6, 6.6, 0, y=F + .0)
# three pianos and a stage, bathtubs, a wall of wardrobes
W.box((309, F, 24), (11, .5, 7), WOOD, bevel=.05); [furn('piano', x, 22.6, 0, c, F + .5) for x, c in ((305.4, '#6b4630'), (309, '#2c2a30'), (312.6, '#f0e6d2'))]; W.box((309, F + .5, 20.8), (11, 4.4, .2), CLOTH('#a83f3a')); [W.dome((304.6 + i * 1.46, F + .55, 27.2), .11, .14, WARM.but(glow=.9), 8, 3, solid=False) for i in range(7)]; W.light(309, F + 3, 25.4, '#ffd9a0', 3.)
for i in range(14): a = i * 2.4; d = 1.35 * math.sqrt(i); furn('tub', 309 + cos(a) * d, 44 + sin(a) * d, i * 40, y=F + (1.4 if i < 4 else 0) if i else F + 1.4); furn('tub', 309 + cos(a) * d, 44 + sin(a) * d, i * 40) if i < 4 else None
furn('tub', 309.2, 44, 0, y=F + 2.1)
for i in range(9): furn('robe', 302 + i * 2.6, 60 + (i % 3) * .5, 180 if i % 2 else 0, ('#c98a5e', '#8fb0a4', '#e8d8b8', '#b06a50', '#d9b070')[i % 5]); furn('robe', 330 + i * 2.5, 59.6 + (i % 2) * .7, 0 if i % 2 else 180, ('#8fb0a4', '#c98a5e', '#b06a50', '#e8d8b8')[i % 4])
for x, z in ((303, -18), (318, 14), (334.5, 58), (352, -16), (318, 52), (352, 58), (304, 34)): lamp(x, F, z, 0)
hang(309, F + 11, 12, False, 50, 1.4); hang(343, F + 11, 13, True, 50, 1.6); hang(343, F + 11, 41, True, 50, 1.6); hang(312, F + 11, 52, True, 50, 1.4)
arch(326, -20.6, 0, 'FURNITURE', '#5f7fb0', 9); spot_(298, 356, -22, 64)

# ================================================================ the school and its yard
SX_, SZ_ = 426., 62.
house(SX_, F, SZ_ - 2.6, 180, 18, 8, 6.2, '#e8b08a', 'hip', TILE, 'door', 91, foot=.2, lit=1.); W.box((SX_, F + 7, SZ_ - 2.6), (2.6, 3.6, 2.6), M('planks', '#f0e6d2', 1.6), bevel=.05); W.dome((SX_, F + 10.6, SZ_ - 2.6), 1.7, 1.7, TILET, 18, 6); W.lathe((SX_, F + 8.4, SZ_ - 4.1), [(.0, .7), (.2, .66), (.32, .3), (.5, 0)], BRASS, 16, solid=False); W.cyl((SX_, F + 12.2, SZ_ - 2.6), .04, 1.2, BRASS, 6)
with W.at(SX_, F + 4.4, SZ_ - 6.7, 180): text('SCHOOL', (0, 0, 0), .8, M('plain', '#fff0c8', 1, .8))
YD_ = M('slabs', '#c99a7a', 3.2); W.box((425.4, F, 43), (38, .03, 20), YD_, bevel=0); up4 = np.tile(V(0, 1, 0), (4, 1))
for i, (x, z) in enumerate(((411, 36), (411, 37), (410.4, 38), (411.6, 38), (411, 39), (410.4, 40), (411.6, 40), (411, 41))): W.box((x, F + .03, z), (.92, .012, .92), M('plain', ('#f4e6c0', '#f0a08a', '#a8d4c8')[i % 3], 1), bevel=0, solid=False)
# swings, a climbing frame, a slide, a see-saw, a ball court
for x in (418, 421.6): [W.beam((x + s * 1.5, F, 34 + t), (x + s * 1.5, F + 2.9, 34), .12, .12, REDP) for s in (-1, 1) for t in (-1, 1)]; W.beam((x - 1.6, F + 2.9, 34), (x + 1.6, F + 2.9, 34), .14, .14, REDP); [(W.pipe([(x + u + s * .25, F + 2.85, 34), (x + u + s * .25, F + .55, 34 + k)], .018, IRON, 4, solid=False)) for u, k in ((-.75, .3), (.75, -.4)) for s in (-1, 1)]; [W.box((x + u, F + .5, 34 + k), (.6, .06, .28), WOOD, solid=False) for u, k in ((-.75, .3), (.75, -.4))]
for i in range(4): [W.beam((430 + i * 1.2, F, 33 + j * 1.2), (430 + i * 1.2, F + 3.6 - abs(i - 1.5) * .8, 33 + j * 1.2), .09, .09, YEL) for j in range(4)]
for h_ in (1.2, 2.4): [W.beam((430, F + h_, 33 + j * 1.2), (433.6, F + h_, 33 + j * 1.2), .09, .09, YEL) for j in range(4)]; [W.beam((430 + i * 1.2, F + h_, 33), (430 + i * 1.2, F + h_, 36.6), .09, .09, YEL) for i in range(4)]
W.box((431.8, F + 2.4, 34.8), (2.2, .1, 2.2), WOOD)
steps(441.6, F, 38, 0, 1.6, 3., 9, .34, WOOD); W.box((441.6, F + 2.8, 42), (1.8, .2, 1.9), WOOD); [W.quad((441.6 - .7, F + 3, 42.9), (441.6 - .7, F + .3, 48.6), (441.6 + .7, F + .3, 48.6), (441.6 + .7, F + 3, 42.9), M('panel', '#4aa3d8', 2.)) for _ in (0,)]; [W.beam((441.6 + s * .75, F + 3.2, 42.9), (441.6 + s * .75, F + .5, 48.6), .1, .3, YEL) for s in (-1, 1)]
W.box((417.5, F, 48), (.4, .55, .6), IRON); W.beam((415.6, F + .35, 48), (419.4, F + .85, 48), .4, .08, M('planks', '#e2a33a', 1.2))
stripe([(423, 40), (437, 40), (437, 51), (423, 51), (423, 40)], .12, '#f4ead6'); stripe([(430, 40), (430, 51)], .12, '#f4ead6'); W.blob((431.4, F + .28, 46), .24, M('plain', '#e0603a'), 1, .02, 1, 12, solid=False)
[lamp(x, F, z, a) for x, z, a in ((408, 32, 90), (443.6, 32, -90), (408, 52, 90), (443, 54, -90))]; hang(426, F + 9.4, 44, True, 40, 2.); [foot(x, z, LV[1] - .4, F, .5) for x in (416.3, 430, 444, 458, 467.7) for z in (43, 55) if (x, z) != (430, 55)]
[W.light(x, F + 5, z, '#ffd0a0', 2.2) for x in (412, 422, 432, 442) for z in (36, 48)]
# books as large as doors: somebody has made steps of them
BC = ['#b0483c', '#3f6f9f', '#5a8f5a', '#d9a03a', '#7a5a9a']
def book(x, y, z, a, k, L=3.6, D=2.7, H=.62):
    with W.at(x, y, z, a): c = M('planks', BC[k % 5], 3.); box((0, 0, 0), (L, .09, D), c, bevel=.02); box((0, H - .09, 0), (L, .09, D), c, bevel=.02); box((0, .09, .05), (L - .24, H - .18, D - .2), M('planks', '#f6eeda', .5), bevel=.01); box((0, 0, -D / 2 - .03), (L, H, .1), c, bevel=.03); box((0, H * .3, -D / 2 - .09), (L * .5, H * .4, .02), BRASS, bevel=0, solid=False)
q = np.random.RandomState(17)
for i, (x, z, n) in enumerate(((456, 41, 2), (459.6, 43, 5), (462.6, 46.4, 8), (463, 51, 11), (459.4, 54, 14), (455, 53, 17))): [book(x + q.uniform(-.1, .1), F + j * .62, z + q.uniform(-.1, .1), i * 24 + q.uniform(-7, 7), i + j) for j in range(n)]; W.light(x, F + n * .62 + 1.6, z, '#ffd0a0', 1.4)
arch(449.4, 30.6, 90, 'SCHOOL', '#4f8f6f', 7.4); spot_(404, 468, 27, 66)

# ================================================================ ships in dry dock
def hull(L, B, H, m, top, n=17, k=9):
    v, uv = [], []
    for i in range(n):
        t = i / (n - 1); w = B / 2 * (math.sin(pi * min(1, .20 + t * .80)) ** .62 if t < .999 else .02); sheer = H + 1.5 * abs(t - .42) ** 2 * 3; keel = max(0, t - .82) * 7 + max(0, .10 - t) * 9
        for j in range(k): a = pi * j / (k - 1); cx = -cos(a); v.append((np.sign(cx) * abs(cx) ** .55 * w, keel + (sheer - keel) * (1 - abs(sin(a)) ** .75), (t - .5) * L)); uv.append((v[-1][1] + cx, v[-1][2]))
    f = [q for i in range(n - 1) for j in range(k - 1) for o in (i * k + j,) for q in ([o, o + k + 1, o + k], [o, o + 1, o + k + 1])]; W.mesh(v, f, uv, m); W.mesh(v, np.array(f)[:, ::-1], uv, WOODD)
    v = np.array(v).reshape(n, k, 3); l, r_ = v[:, 0], v[:, -1]; y = H - .75
    P = np.array([(e[0] * .97, y, e[2]) for e in l] + [(e[0] * .97, y, e[2]) for e in r_]); W.mesh(P, [q for i in range(n - 1) for q in ([i, i + 1, n + i + 1], [i, n + i + 1, n + i])], [(p[0], p[2]) for p in P], DECK)
    for e in (l, r_): W.pipe([tuple(p + V(0, .06, 0)) for p in e], .13, top, 8, solid=False)
    return v
def cradle(L, B, y):
    for z in np.linspace(-L * .32, L * .32, 4): [W.beam((s * B * .62, 0, z), (s * B * .30, y + 2.2, z), .4, .4, WOODD) for s in (-1, 1)]; box((0, 0, z), (B * 1.3, .4, .5), WOODD); box((0, .4, z), (.7, y - .3, .7), WOODD)
BX2, BZ2 = 533., 74.
with W.at(BX2, F, BZ2, 0):
    cradle(32, 10, 1.6)
    with W.at(0, 1.6, 0): hull(32, 10, 6., M('planks', '#b8503a', 1.8, wear=.3), M('steel', '#eec06a', 1.)); box((0, 5.25, -10), (6, 3., 6), M('planks', '#e8d8b4', 1.6), top=DECK); [port(s * 3.01, 6.9, z, s * 90, .4, True) for s in (-1, 1) for z in (-11.4, -8.6)]; door(0, 5.25, -7, 0, WOODT); box((0, 5.25, 2.4), (3, .8, 3), WOODD, top=GRATE)
    YK = 1.6 + 5.25
    for z, h_ in ((-3.4, 21), (7.6, 18)): W.cyl((0, YK, z), .34, h_, WOODD, 12, r2=.2); W.beam((-5, YK + h_ * .62, z + .4), (5, YK + h_ * .62, z + .4), .24, .24, WOODD, solid=False); [W.pipe([(k, YK + h_ * .62 - .18, z + .4), (k + .8, YK + h_ * .62 - .42, z + .5), (k + 1.6, YK + h_ * .62 - .42, z + .5), (k + 2.4, YK + h_ * .62 - .18, z + .4)], .3, M('cloth', '#efe4cc', 2.), 8, solid=False) for k in (-4.8, -2.4, 0, 2.4)]
    # up the mast, from board to board, to the crow's nest
    for i in range(7): t = i * 1.15; r_ = (1.35, 1.35, 1.35, 1.35, 1.5, 2.9, 3.5)[i]; box((sin(t) * r_, YK + 1.7 + i * 1.75, -3.4 + cos(t) * r_), (1.7, .16, 1.7), DECK, a=math.degrees(t)); W.beam((0, YK + 1.6 + i * 1.75, -3.4), (sin(t) * r_, YK + 1.6 + i * 1.75, -3.4 + cos(t) * r_), .16, .16, WOODD); W.light(sin(t) * 1.6, YK + 2.6 + i * 1.75, -3.4 + cos(t) * 1.6, '#ffc98a', .8)
    W.lathe((0, YK + 13.6, -3.4), [(.3, -.5), (2.1, 0), (2.3, .9), (2.2, .92), (2.02, .1), (.3, .1)], WOODD, 22); W.light(0, YK + 15.4, -3.4, '#ffc98a', 1.6)
    # the gangway, on the side of the hall
    steps(-17.6, 0, 0, 90, 2.6, YK + .5, 25, .5, WOOD); box((-4.9, YK + .38, 0), (1.2, .12, 2.6), WOOD); steps(-4.4, YK - .1, 0, 90, 2.2, .1, 1, .8, WOOD); [W.beam((-17.4, .9, s * 1.35), (-5, YK + 1.4, s * 1.35), .08, .08, BEAM, solid=False) for s in (-1, 1)]
    [W.dome((s * 5.3, 4.6, z), .55, .9, M('plain', '#f0e4c8', 1), 10, 5, solid=False) for s in (-1, 1) for z in (-6, 0, 6)]
def smallboat(x, z, a, c, s=1.6, y=1.5):
    with W.at(0, F + y, 0): boat(x, z, a, c, s)
    with W.at(x, F, z, a): [box((0, 0, k * 1.7 * s), (1.6 * s, y - .3 * s, .3), WOODD) for k in (-.6, .6)]
for x, z, a, c in ((521, 42, 20, '#4f8fae'), (530, 44, 95, '#e2a33a'), (542, 43, 10, '#e8e0d0'), (546, 58, 85, '#4f9f94'), (520.6, 54, 80, '#c9584a'), (545, 98, 30, '#5f6fb0'), (523, 101, 110, '#d9604a')): smallboat(x, z, a, c)
W.kind('buoy', plain(lambda w: (w.lathe((0, 0, 0), [(0, 0), (.62, .1), (.72, .5), (.3, 1.5), (0, 1.55)], M('panel', '#ffffff', 2., wear=.4), 10 if w.low else 20), w.lathe((0, .5, 0), [(.74, 0), (.76, .1), (.72, .24)], M('panel', '#f4ead6', 2.), 10 if w.low else 20))), 100, 14, big=True)
for i in range(16): a = i * 2.4; d = 1.0 * math.sqrt(i); x, z = 546.6 + cos(a) * d, 76 + sin(a) * d; W.put('buoy', x, F, z, 0, 1., ('#e0523a', '#e2a33a', '#4f9f94')[i % 3]); sol(x, F, z, 1.1, 1.3, 1.1)
def net(x, z, a, w=7, h=4):
    with W.at(x, F, z, a):
        [W.cyl((s * w / 2, 0, 0), .1, h + .3, WOODD, 8) for s in (-1, 1)]; W.beam((-w / 2, h, 0), (w / 2, h, 0), .14, .14, WOODD)
        with W.set(solid=False): [W.pipe([(-w / 2 + w * i / 14, h, 0), (-w / 2 + w * i / 14 + .3 * sin(i), h * .5, .25), (-w / 2 + w * (i + .6) / 14.6, .4 + .5 * abs(sin(i * 1.3)), .1)], .016, M('plain', '#c8b48a', 1), 3, ends=False) for i in range(15)]; [W.pipe([(-w / 2 + w * t, h * k - .5 * sin(pi * t), .2) for t in np.linspace(0, 1, 8)], .016, M('plain', '#c8b48a', 1), 3, ends=False) for k in (.85, .65, .45, .28)]; [W.blob((-w / 2 + .6 + i * 1.2, h - .1, .1), .14, M('plain', '#e0523a'), i, .02, 1, 7) for i in range(int(w / 1.2))]
net(520, 63, 90); net(524.6, 93.6, 20); net(546.6, 89, 100)
[barrel(x, F, z, None, 1.2) for x, z in ((526, 58), (527.1, 58.6), (526.4, 59.6), (541, 92), (542.2, 92.6), (516.4, 88))]; [lamp(x, F, z, a) for x, z, a in ((516, 40, 90), (537, 40, 180), (549.6, 66, -90), (516, 97, 90), (536, 104, 0), (549.4, 92, -90))]; [hang(x, F + 30, z, True, 34, 1.) for x, z in ((525, 60), (541, 88))]
[W.light(x, F + 5, z, '#ffd0a0', 2.4) for x in (520, 532, 545) for z in (48, 58, 90, 100)]; [W.light(x, F + YK + 2.4, z, '#ffd0a0', 1.8) for x in (530.6, 535.4) for z in (67, 74, 82)]
arch(516.8, 37.6, 0, 'BOATS', '#3f6f9f', 5.6); spot_(514, 551, 36, 108, F, F + 24)

# ================================================================ gardens that were taken with their houses
def lawn(x, z): p = np.stack([x, np.zeros_like(x), z], -1); d = np.full(np.shape(x), -9.); [np.maximum(d, np.minimum(np.minimum(x - a, b - x), np.minimum(z - c, e - z)), out=d) for a, b, c, e in LOTS]; k = np.clip(d / 4, 0, 1); return F + .26 + k * (np.clip(noise(p, .11), -.1, 1) * .8 + noise(p, .4) * .05)
LAWN = lambda p: np.clip(np.array([.60, .86, .46]) + noise(p, .12)[:, None] * np.array([.12, .06, .05]), 0, 1)
for i, (a, b, c, e) in enumerate(LOTS):
    W.grid(a + .2, b - .2, c + .2, e - .2, 1.3, lawn, GRASS_, LAWN)
    for x, z, sx, sz in (((a + b) / 2, c, b - a + .4, .4), ((a + b) / 2, e, b - a + .4, .4), (a, (c + e) / 2, .4, e - c - .4), (b, (c + e) / 2, .4, e - c - .4)): W.box((x, F, z), (sx, .34, sz), WOODD, bevel=.04)
[W.box((x, F, z), (sx, .02, sz), SETTS, bevel=0) for x, z, sx, sz in ((532, -74.5, 3.4, 74), (521.6, -71, 16.6, 5.4), (542, -71, 16.2, 5.4))]
# the round-about: the floor and its posts stand still, the animals turn (hall_vast.js)
CX_, CZ_ = 521.5, -54.; W.lathe((CX_, F - .1, CZ_), [(0, .66), (6.0, .66), (6.2, .6), (6.3, .1)], M('planks', '#e8c890', 1.8), 40); W.lathe((CX_, F + .5, CZ_), [(1.5, 0), (1.3, 1.), (1.3, 4.6), (1.9, 5.)], M('panel', '#d9604a', 2.), 20); W.lathe((CX_, F + 5.2, CZ_), [(6.5, -.5), (6.6, .1), (3.4, 1.3), (.3, 2.6), (.12, 3.6), (0, 3.7)], M('canvas', '#e8574a', 2.) if 'canvas' in LAYERS else REDP, 24); W.lathe((CX_, F + 5.2, CZ_), [(1.2, .3), (6.5, -.45)], M('planks', '#f0e0c0', 1.6), 24, solid=False)
[W.dome((CX_ + cos(t) * 6.55, F + 4.85, CZ_ + sin(t) * 6.55), .13, -.17, WARM.but(glow=1.), 8, 3, solid=False) for t in np.linspace(0, 2 * pi, 25)[:-1]]; [W.light(CX_ + cos(t) * 5, F + 4, CZ_ + sin(t) * 5, '#ffd9a0', 3.) for t in np.linspace(0, 2 * pi, 7)[:-1]]
W.group = 'own:spin'
with W.set(solid=False):
    for i in range(9):
        t = i * 2 * pi / 9; r_ = 4.7 if i % 2 else 3.3; x, z = CX_ + cos(t) * r_, CZ_ + sin(t) * r_; c = M('plain', ('#f4ead6', '#e8b04a', '#d9604a', '#6fb0b8', '#c98ab0')[i % 5], 1.); y = F + 1.55 + .3 * sin(i * 2.2)
        W.cyl((x, F + .5, z), .045, 4.5, BRASS, 6)
        with W.at(x, y, z, -math.degrees(t) + 180): W.blob((0, 0, 0), (.34, .36, .72), c, i, .03, 1, 12); W.beam((0, .1, .5), (0, .72, .82), .22, .3, c); W.blob((0, .8, .95), (.17, .19, .34), c, i + 3, .03, 1, 9); [W.beam((s * .16, -.1, u * .45), (s * .16, -.75, u * .75), .1, .12, c) for s in (-1, 1) for u in (-1, 1)]; W.box((0, .28, -.05), (.44, .14, .5), M('cloth', '#b0483c', 1.), bevel=.05); W.beam((0, .1, -.6), (0, -.4, -.95), .1, .12, M('plain', '#6b4630', 1))
W.group = 'main'
def treeg(x, z, s, m, k): tree(x, float(lawn(np.array([x]), np.array([z]))[0]), z, s, m, k)
for i, (x, z, s, m) in enumerate(((514.6, -42, 1.3, LEAF), (528.4, -42, 1.2, LEAFY), (514.8, -66, 1.4, LEAFD), (528.2, -66, 1.1, LEAF), (536, -42, 1.5, LEAFY), (548, -43.6, 1.3, LEAF), (548.2, -65.6, 1.5, LEAFD), (536.4, -66, 1.1, LEAF))): treeg(x, z, s, m, i + 20)
# a pond with ducks
PX, PZ = 542., -54.
W.lathe((PX, F + .2, PZ), [(5.4, 0), (5.3, .6), (5.8, .66), (6.1, .1)], ROCK, 30); W.lathe((PX, F + .62, PZ), [(5.4, 0), (.0001, 0)], M('plain', '#2c6f86', 1, .04), 30, solid=True)
[W.blob((PX + cos(t) * 5.7, F + .5, PZ + sin(t) * 5.7), q.uniform(.4, .8), ROCK, i, .3, 1.5, 8) for i, t in enumerate(np.arange(0, 6.2, .55))]; [W.beam((PX + cos(t) * 4.8 + q.uniform(-.4, .4), F + .5, PZ + sin(t) * 4.8 + q.uniform(-.4, .4)), (PX + cos(t) * 4.8 + q.uniform(-.5, .5), F + 1.9 + q.uniform(0, .6), PZ + sin(t) * 4.8), .04, .04, BUSH, solid=False) for t in np.repeat([.8, 2.6, 4.4], 9)]
W.group = 'own:ducks'
with W.set(solid=False):
    for i in range(6):
        t = i * .5; x, z = PX + cos(t) * 3.1, PZ + sin(t) * 3.1; c = M('plain', '#f6f0e0' if i % 3 else '#c9a070', 1.)
        with W.at(x, F + .62, z, -math.degrees(t)): s_ = 1. if i == 0 else .6; W.blob((0, .14 * s_, 0), (.2 * s_, .17 * s_, .34 * s_), c, i, .02, 1, 9); W.blob((0, .46 * s_, .26 * s_), .13 * s_, c, i, .02, 1, 8); W.beam((0, .43 * s_, .36 * s_), (0, .41 * s_, .54 * s_), .1 * s_, .04 * s_, ORG); W.beam((0, .2 * s_, .2 * s_), (0, .42 * s_, .26 * s_), .12 * s_, .12 * s_, c)
W.group = 'main'
def benchg(x, z, a, y=F):
    with W.at(x, y, z, a): W.box((0, .42, 0), (2., .08, .5), WOOD, bevel=.02); W.box((0, .62, -.27), (2., .42, .07), WOOD, bevel=.02); [W.box((s * .8, 0, 0), (.1, .45, .5), IRON) for s in (-1, 1)]
for x, z, a in ((530.9, -48, 90), (533.1, -60, -90), (530.9, -82, 90), (533.1, -98, -90), (521, -69, 180), (541, -72.8, 0)): benchg(x, z, a)
# apple trees in rows, a vegetable patch, beehives
for i in range(3):
    for j in range(3): treeg(516.4 + i * 5.4, -78 - j * 6., .95, LEAF if (i + j) % 2 else LEAFY, 40 + i * 3 + j); y_ = float(lawn(np.array([516.4 + i * 5.4]), np.array([-78. - j * 6]))[0]); [W.blob((516.4 + i * 5.4 + cos(k * 2.2) * 1.35, y_ + 2.2 + .25 * (k % 3), -78 - j * 6 + sin(k * 2.2) * 1.35), .13, M('plain', '#e0402f'), k, .02, 1, 6, solid=False) for k in range(7)]
for j in range(4):
    z = -96.4 - j * 2.7; y_ = F + .2; W.box((521.5, y_, z), (13, .5, 1.3), M('soil', '#8a6a4c', 1.4), bevel=.15); [W.blob((515.8 + k * 1.25, y_ + .62, z), ((.3, .22, .3), (.22, .3, .22), (.26, .26, .26), (.34, .25, .34))[j], M('plain', '#ef8a3a') if j in (0, 3) else BUSH, k, .12, 1.6, 7, solid=False) for k in range(10)]
for x in (514.6, 516.2, 517.8): W.box((x, F + .4, -94), (.9, .9, .8), M('planks', ('#e8c25a', '#a8d0c8', '#e8a08a')[int(x) % 3], 1.4)); W.box((x, F + 1.3, -94), (1.05, .12, .95), WOOD)
# a maze of hedges, higher than anybody can see over
HX0, HZ0, HC = 535.2, -106., 3.4
MZ = ['#.#####', '#.#...#', '#...#.#', '###.#.#', '#...#.#', '#.###.#', '#.#...#', '#.#.###', '#...#.#', '#####.#'][:9]
def hedge(x0, z0, x1, z1):
    sol((x0 + x1) / 2, F, (z0 + z1) / 2, abs(x1 - x0) + .8, 4.4, abs(z1 - z0) + .8)
    with W.set(solid=False): box(((x0 + x1) / 2, F, (z0 + z1) / 2), (abs(x1 - x0) + .4, 3.7, abs(z1 - z0) + .4), M('grass', '#3f5a34', 2.2), bevel=.1)
    n = max(1, round(max(abs(x1 - x0), abs(z1 - z0)) / 1.15)); [W.put('bush', x0 + (x1 - x0) * i / n, F + h_, z0 + (z1 - z0) * i / n, (i * 67 + h_ * 90) % 360, .8) for i in range(n + 1) for h_ in (-.1, 1.15, 2.4, 3.2)]
# rooms of 5 x 9: which sides are shut, drawn as lines between posts
GX = [536 + 3.2 * i for i in range(5)]; GZ = [-105.4 + 3.4 * i for i in range(10)]
for a, b, c, d in ((0, 0, 4, 0), (0, 0, 0, 9), (4, 0, 4, 9), (0, 9, 1, 9), (2, 9, 4, 9), (1, 7, 1, 9), (1, 7, 2, 7), (2, 8, 3, 8), (3, 5, 3, 8), (0, 5, 2, 5), (2, 5, 2, 6), (1, 3, 1, 4), (1, 3, 3, 3), (3, 1, 3, 4), (1, 1, 1, 2), (1, 1, 2, 1), (2, 1, 2, 2)): hedge(GX[a], GZ[b], GX[c], GZ[d])
W.box((539.2, F + .2, -103.6), (.9, .9, .9), ASH); W.dome((539.2, F + 1.1, -103.6), .4, .5, BRASS, 14, 5)
# large warm lamps instead of a sun
for x, z in ((521.5, -54), (542, -54), (521.5, -86), (542, -92)): W.put('lampw', x, F + 17, z, 0, 3.6); W.pipe([(x, F + 19, z), (x, F + 60, z)], .05, DARK, 5, ends=False, solid=False)
for x0, x1, z0, z1 in LOTS: [W.light(x, F + 6, z, '#ffe0a8', 7.) for x in np.linspace(x0 + 3, x1 - 3, 3) for z in np.arange(z0 + 4, z1, 6.5)]
arch(516.8, -37.6, 0, 'GARDENS', '#5a8f5a', 5.6); spot_(511, 551, -110, -36)
[lamp(x, F, z, a) for x, z, a in ((530.6, -71, 0), (533.6, -74, 180), (530.6, -92, 90), (533.4, -108.6, 0), (512, -71, 90))]

# light under the shelves and along the south: whoever walks there is not a black shape
for x in range(408, 470, 8):
    for z in (31, 39, 47, 55, 67): W.light(x, F + 6.2, z, '#ffdcae', 5.)
for x in range(300, 512, 9): [W.light(x, F + 6, z, '#ffd6a4', 4.5) for z in (92, 100)]
for x in range(332, 458, 9): W.light(x, F + 6, 76, '#ffd6a4', 3.5); W.light(x, Y2 + 6, 86.4, '#ffd6a4', 3.5)
[W.light(x, F + 7, z, '#ffd6a4', 4.) for x in (517, 526, 541, 547) for z in (42, 54, 66, 90, 102)]; [hang(x, LV[1] - 2.6, z, True, 2.2, 2.) for x in (416, 437, 458) for z in (43, 55)]; [hang(x, LV[1] - 2.2, 87, True, 1.8, 1.6) for x in range(344, 456, 28)]
# ================================================================ between them: roads, houses that wait, and what is on the move
for i, x in enumerate(np.arange(304, 478, 15.)): k = (1, 4, 3, 0, 5, 2)[i % 6]; khouse(float(x), F, 107.2, 180, k); planter(float(x) + 6.4, F, 104.2, 1., i % 2)
stripe([(300, 95), (512, 95)]); stripe([(300, 101.6), (512, 101.6)]); [trolley(x, z, a, k) for x, z, a, k in ((474, -56, 92, 0), (462, -50, 5, 5), (474, 84, 0, 1), (490, 107, 0, 3), (438, -106, 0, 4), (410, -90, 90, 2), (470, 68, 90, 5))]
for i, (x, z) in enumerate(((420, -106), (456, -106), (476, -107), (502, -106), (392, -106), (376, -100), (479, 46), (482, 62), (506, 106), (486, -50), (468, -60), (300, 72), (306, 92))): pallet(x, z, i * 25, 4 + i % 5)
for x, c, z in ((364, '#c9583e', -104), (371, '#3b6fd6', -104.6), (367, '#4f9f94', -92), (444, '#d98a3a', -61.6), (483.6, '#7d6fae', 78), (486, '#c9583e', 88.6)): container(x, F, z, 0 if z > 0 else 90 if x == 367 else 0, c)
[hang(x, F + 12, z, w, 50, 1.5) for x, z, w in ((375, -96, False), (400, -102, True), (440, -104, False), (470, -104, True), (500, -103, False), (470, -50, True), (474, 56, True), (484, 74, False), (300, 60, True))]; [lamp(x, F, z, a) for x, z, a in ((458, -58, 180), (480, -44, 90), (472, 44, 90), (478, 90, 0), (388, -98, 0), (450, -101, 0))]
spot_(446, 512, -64, -36); spot_(296, 512, 89, 112); spot_(360, 512, -112, -94)
# houses that are driven about all day: src/places/hall_rules.js moves them
CARTS = [('cart0', 350, -39, 0), ('cart1', 410, -39, 2), ('cart2', 350, 98.3, 4), ('cart3', 460, 98.3, 0)]
W.low = True
for id_, x, z, k in CARTS:
    W.group = 'own:' + id_
    with W.at(x, F, z), W.set(solid=False):
        box((0, .45, 0), (12, .45, 9), M('planks', '#8f6a45', 2.), bevel=.04); [box((0, .32, s * 4.5), (12, .6, .2), YEL.but(wear=.5), bevel=.03) for s in (-1, 1)]; [W.lathe((u, .44, s * 4.1), [(0, 0), (.44, 0), (.44, .3), (0, .32)], M('plain', '#1f2328', 1), 14, R=rot(90, 0, 0)) for u in (-4.6, 0, 4.6) for s in (-1, 1)]; [W.dome((u, .9, s * 4.2), .18, .22, M('plain', '#ffb03a', 1, .9), 8, 3) for u in (-5.7, 5.7) for s in (-1, 1)]
        with W.at(0, .9, 0): _far(k)(W)
W.low = False; W.group = 'main'
# studs in the floor from the square to every gate. While its bolt is in they light up one after the other (src/places/hall_vast.js)
for P in (((490, -6), (500, -14), (500, -33)), ((490, 9), (500, 16), (500, 33)), ((482, 0), (447, 0))):
    for (a, b), (c, d_) in zip(P, P[1:]):
        n = round(math.hypot(c - a, d_ - b) / 2); [W.dome((a + (c - a) * i / n, F, b + (d_ - b) * i / n), .16, .05, YEL, 10, 2, solid=False) for i in range(n)]
# ================================================================ the oven: what nobody picks up falls off the first belt and is burnt. Embers lie under the whole belt, and over the place where the parcels drop stands its gate with two chimneys
SOOT, GLOWR = M('panel', '#4a4548', 2., wear=.5, dirt=.6), M('plain', '#ff5a14', 1, 1.)
with W.at(HUBX, 0, -ZN, 90):
    q = np.random.RandomState(12); box((23.25, -3, 0), (30.5, 1.2, 14), M('plain', '#2a1510', 1), bevel=0)
    for x, z, w, d in ((23.25, -7.1, 30.9, .2), (23.25, 7.1, 30.9, .2), (7.95, 0, .1, 14), (38.55, 0, .1, 14)): box((x, -3, z), (w, 6, d), SOOT, bevel=0)
    with W.set(solid=False):
        W.quad((8, -1.74, 7), (38.5, -1.74, 7), (38.5, -1.74, -7), (8, -1.74, -7), GLOWR); [W.quad((8, -1.2 + i * .001, s * 6.99), (38.5, -1.2, s * 6.99), (38.5, -1.7, s * 6.99), (8, -1.7, s * 6.99), M('plain', '#c8380c', 1, .7)) for i, s in enumerate((-1, 1))]
        for i in range(190): r = q.uniform(.3, .85); W.blob((q.uniform(8.6, 38), -1.85, q.uniform(-6.6, 6.6)), (r, r * .55, r), M('plain', ('#1c1413', '#2b1a16', '#3a1c12')[i % 3], 1, 0 if i % 3 else .05), i, .4, 2., 7)
        for i in range(9): parcelbox(q.uniform(9, 12), -1.9, q.uniform(-4, 4), 1.2, .8, 1.1, q.uniform(0, 90), ('#2e2018', '#4a2c1a', '#6b4326')[i % 3], solid=False)
        for x in (7.7, 38.8): [box((x, RD, -6.65 + i * .7), (.44, .02, .7), M('plain', '#e8b72c' if i % 2 else '#22252a', 1), bevel=0) for i in range(20)]
        [box((x, -2, s * 2.6), (.24, 5.8, .24), DARK, bevel=0) for x in range(13, 39, 5) for s in (-1, 1)]
        for s in (-1, 1): box((10.3, 8.75, s * 3.4), (1.5, .5, 5.2), GLOWR, bevel=.05); W.pipe([(10.6, 11, s * 4.6), (10.6, 27, s * 4.6)], .62, SOOT, 14); W.pipe([(10.6, 26.6, s * 4.6), (10.6, 27.05, s * 4.6)], .7, M('plain', '#ff7a2a', 1, .9), 14)
        text('INCINERATOR', (9.32, 9.75, 0), .95, M('plain', '#ffd9a0', 1, 1.), a=-90)
    for s in (-1, 1): box((10.4, -2, s * 6.5), (1.4, 13, 1.), YEL.but(wear=.6, dirt=.4), bevel=.06)
    box((10.4, 9.2, 0), (2., 2., 14.4), SOOT, bevel=.08)
    for x in np.arange(10, 38.5, 4.6): [W.light(x, .4, z, '#ff6a24', 5. if x < 15 else 3.) for z in (-4.8, 4.8)]
    [W.light(9, 2.6, z, '#ff7a30', 6.) for z in (-3, 3)]; [W.light(6.4, 5.4, z, '#ff8a40', 2.2) for z in (-4, 4)]
# whoever jumps onto the foot of the lighthouse stands on it
with W.set(show=False, solid=True): W.lathe((LX, RD - .4, LZ), [(5.2, 0), (5.2, 1.4), (4.5, 1.9), (4., 1.95)], ASH, 20)
# and one that goes by over everybody's heads
W.low = True; W.group = 'own:crane'
with W.at(440, 50, -21), W.set(solid=False):
    _far(1)(W); box((0, -.5, 0), (9, .5, 9), M('planks', '#8f6a45', 2.)); [W.pipe([(u, 0, s * 4.4), (u * .3, 13.4, 0)], .05, IRON, 5) for u in (-4.4, 4.4) for s in (-1, 1)]; box((0, 13.2, 0), (4.4, 1.6, 2.4), YEL.but(wear=.5), bevel=.08); [W.dome((s * 2.1, 13., 0), .3, -.36, M('plain', '#ffb03a', 1, 1.), 10, 4) for s in (-1, 1)]
W.low = False; W.group = 'main'
with W.set(solid=False): [box(((330 + 552) / 2, 64.8, -21 + s * 1.), (222, .7, .3), BEAM, bevel=.03) for s in (-1, 1)]
def near2(c, d):
    """how fine the new parts are: enough to stand beside, coarser than the way itself"""
    e = np.full(len(c), 1e9)
    for x0, x1, z0, z1, y0, y1 in NEAR3: e = np.minimum(e, np.hypot(np.maximum(0, np.maximum(x0 - c[:, 0], c[:, 0] - x1)), np.maximum(0, np.maximum(z0 - c[:, 2], c[:, 2] - z1))) + np.maximum(0, np.maximum(y0 - c[:, 1], c[:, 1] - y1)) * .8)
    return np.minimum(d, 16 + e)
