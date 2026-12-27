"""The harbor market up close: its ground, fountain, stalls, what hangs over it and what stands along its walls. Run inside quay.py after the plain market, which stays as what is solid."""
import shapely, shapely.geometry as sg
from shapely.ops import unary_union
Y = 11.; mq = np.random.RandomState(5)
def disc(x, z, r, n=48): return sg.Polygon([(x + math.cos(t) * r, z + math.sin(t) * r) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)])
def path(pts, w): return sg.LineString(pts).buffer(w / 2, join_style=1, cap_style=2)
def floor(area, zones, y, cell=1.1, wet=lambda x, z: 0 * x, dirt=lambda x, z: 0 * x, tone=lambda x, z: 0 * x + 1):
    """ground in several kinds of stone. zones: (outline, material, turn of the pattern); the first that covers a place has it"""
    left = area; mesh = {}
    for z_, m, a in zones:
        p = left.intersection(z_); left = left.difference(z_); parts = [q for q in getattr(p, 'geoms', [p]) if q.geom_type == 'Polygon' and q.area > 1e-3]; vs, ts, k = [], [], 0
        for q in parts:
            x0, z0, x1, z1 = q.bounds
            for X in np.arange(math.floor(x0 / cell) * cell, x1, cell):
                for Z in np.arange(math.floor(z0 / cell) * cell, z1, cell):
                    c = q.intersection(sg.box(X, Z, X + cell, Z + cell))
                    for g in getattr(c, 'geoms', [c]):
                        if g.geom_type != 'Polygon' or g.area < 1e-5: continue
                        for t in shapely.constrained_delaunay_triangles(g).geoms: v = np.array(t.exterior.coords)[:3]; s = (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0]); vs.append(v if s < 0 else v[::-1]); ts.append([k, k + 1, k + 2]); k += 3
        if not k: continue
        p2 = np.concatenate(vs); X, Z = p2[:, 0], p2[:, 1]; c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); n3 = noise(np.c_[X, 0 * X, Z], .23)[:, None]; W.mesh(np.c_[X, np.full(k, y), Z], ts, np.c_[X * c + Z * s, X * s - Z * c], m, n=np.tile(V(0, 1, 0), (k, 1)), tint=np.clip(m.tint * (tone(X, Z)[:, None] + .10 * n3), 0, 1), wet=np.clip(wet(X, Z), 0, 1), dirt=np.clip(dirt(X, Z) + m.dirt, 0, 1), solid=False)
def stones(line, w, h, y, m, L=.8, up=.035, closed=False, seed=0):
    """a row of single stones along a line, a finger higher than the ground"""
    q = np.random.RandomState(seed); l = sg.LineString(line); T = l.length; n = max(1, int(T / L)); e = np.linspace(0, T, n + 1)
    for a, b in zip(e, e[1:]):
        p0, p1 = l.interpolate(a + .012), l.interpolate(b - .012); W.beam((p0.x, y + up - h / 2 + q.uniform(-.006, .006), p0.y), (p1.x, y + up - h / 2 + q.uniform(-.006, .006), p1.y), w + q.uniform(-.015, .015), h, m.but(tint=np.clip(m.tint * q.uniform(.78, 1.08), 0, 1)), bevel=.018, skip='y')
def pots(L):
    for x, z, k, s in L: W.put(k, x, Y, z, mq.uniform(0, 360), s)
FX, FZ = -74., -53.
def solid(x, z, sx, sz, h, y=None):
    """what he bumps into: unseen, only where something new stands along a wall"""
    with W.set(show=False, solid=True): W.box((x, Y if y is None else y, z), (sx, h, sz), CONC, bevel=0)
def market_ground():
    sq = sg.box(-94, -72, -54, -34); f = lambda r: disc(FX, FZ, r); all_ = unary_union([sg.box(-95.2, -73.2, -52.55, -34), sg.box(-95.2, -34, -83, -32.9), sg.box(-73, -34, -52.55, -32.9)]); bord = all_.difference(sg.box(-91.9, -69.9, -56.1, -36.1)); gut = sg.box(-91.9, -69.9, -56.1, -36.1).difference(sg.box(-91.5, -69.5, -56.5, -36.5))
    ways = unary_union([path([(-78, -33), (-77.4, -40), (-75.6, -46), (-74, -48)], 3.4), path([(-69.4, -54.4), (-62, -57), (-53, -58)], 4.2)]); spokes = unary_union([path([(FX, FZ), (FX + math.cos(t) * 40, FZ + math.sin(t) * 40)], .62) for t in np.radians(np.arange(22.5, 360, 45))]); rings = unary_union([f(15.7).difference(f(15.2)), f(9.0).difference(f(8.55))])
    puddle = [(-79.5, -47.5, 1.7), (-66.8, -57.5, 1.5), (-85.6, -61., 1.6), (-62, -49.6, 1.4), (-84, -40.5, 1.3), (-70.3, -66.4, 1.4), (-76, -59.6, 1.2), (-59, -64, 1.2), (-60.2, -41.2, 1.6)]
    def wet(x, z): d = np.hypot(x - FX, z - FZ); w = .42 * np.exp(-np.maximum(d - 4.6, 0) / 1.1); return np.maximum(w, np.max([.95 * np.clip(1.25 - np.hypot((x - a) * (1 + .3 * math.sin(a)), z - b) / r, 0, 1) for a, b, r in puddle], 0))
    def dirt(x, z): e = np.minimum(np.minimum(x + 94, -54 - x), np.minimum(z + 72, -34 - z)); return .42 * np.exp(-e / 1.4) + .16 * (noise(np.c_[x, 0 * x, z], .35) > .2)
    tone = lambda x, z: 1 + .10 * noise(np.c_[x, 0 * x + 9, z], .11)
    floor(all_, [(f(4.55), DARKS, 0), (f(6.1), STONE.but(scale=1.7), 20), (f(6.45), DARKS.but(scale=1.), 0), (gut, DARKS.but(scale=1.1, tint='#7d7468'), 0), (bord, FLAG, 0), (rings, STONE.but(scale=1.3, tint='#c9b99a'), 0), (ways, SLAB.but(tint='#d3c3a4'), 8), (spokes, STONE.but(scale=1.3, tint='#cdbd9e'), 22), (f(9.), SLAB.but(tint='#cdbb9a', scale=2.6), 30), (f(15.2), SLAB, 45), (sq, SETT.but(tint='#e8dcc8'), 0)], Y, 1.1, wet, dirt, tone)
    if W.low: return
    inner = sg.box(-91.5, -69.5, -56.5, -36.5)       # a row of single stones wherever slabs end and cobbles begin
    for l in (unary_union([ways, spokes]).boundary.intersection(inner).difference(f(15.75))).geoms if hasattr(unary_union([ways, spokes]).boundary.intersection(inner).difference(f(15.75)), 'geoms') else []:
        if l.length > .8: stones(list(l.simplify(.05).coords), .22, .14, Y, STONE.but(tint='#a99a80', dirt=.35), .52, .028, seed=int(l.length * 10))
    ed = np.random.RandomState(31)
    for l in [*ways.boundary.intersection(inner).difference(f(15.75)).geoms, f(15.72).boundary]:
        for u in np.arange(.4, l.length, .9): p_ = l.interpolate(u); flat('moss', p_.x, Y + .016, p_.y, ed.uniform(.4, .9), ed.uniform(.3, .5), ed.uniform(0, 360), tint=(.55, .58, .42)) if ed.rand() < .4 else None; W.put('weed', p_.x + ed.normal(0, .08), Y, p_.y + ed.normal(0, .08), ed.uniform(0, 360), ed.uniform(.25, .55)) if ed.rand() < .45 else None
    cir = lambda r: [(FX + math.cos(t) * r, FZ + math.sin(t) * r) for t in np.linspace(0, 2 * math.pi, 73)]; stones(cir(6.62), .26, .16, Y, STONE.but(dirt=.3), .62, .03, seed=1); stones(cir(15.50), .36, .16, Y, STONE.but(tint='#a99a80', dirt=.35), .72, .034, seed=4); stones(cir(4.78), .30, .2, Y, STONE.but(dirt=.3), .7, .05, seed=2)
    b = 1.96; stones([(-94 + b, -34 - b), (-94 + b, -72 + b), (-54 - b, -72 + b), (-54 - b, -34 - b), (-94 + b, -34 - b)], .22, .14, Y, STONE.but(dirt=.25), .95, .022, seed=3)
    for x, z, a in ((-91.7, -45, 90), (-91.7, -56, 90), (-91.7, -66, 90), (-83, -69.7, 0), (-72, -69.7, 0), (-61, -69.7, 0), (-56.3, -48, 90), (-88, -36.3, 0), (-70, -36.3, 0), (-62, -36.3, 0)): flat('grate', x, Y + .012, z, .95, .42, a)
    for x, z, a in ((-81.2, -51.2, 20), (-67.5, -46.6, 70), (-63.4, -61.4, 0)): flat('cover', x, Y + .004, z, .95, .95, a)
    q = np.random.RandomState(9)
    for i in range(46): t, r_ = q.uniform(0, 6.28), q.uniform(6.8, 19); x, z = FX + math.cos(t) * r_, np.clip(FZ + math.sin(t) * r_, -71, -35); flat('litter', x, Y + .004 + i * .0002, z, *([q.uniform(1.2, 2.4)] * 2), q.uniform(0, 360), tint=(.9, .88, .82)) if i % 2 else None
    for i in range(70):
        e = q.randint(4); u = q.uniform(0, 1); x, z = [(-93.6, -72 + 38 * u), (-54.4, -50 + 14 * u), (-94 + 40 * u, -71.7), (-94 + 40 * u, -34.4)][e]; flat('moss', x, Y + .013, z, q.uniform(.7, 1.5), q.uniform(.5, .9), q.uniform(-9, 9) + (90 if e < 2 else 0), tint=(.55, .58, .42)); W.put(q.choice(['weed', 'weed', 'grassA', 'grassB']), x, Y, z, q.uniform(0, 360), q.uniform(.5, 1.1))
    for t in np.linspace(0, 6.28, 34): W.put('weed', FX + math.cos(t) * 4.72, Y + .02, FZ + math.sin(t) * 4.72, t * 70, q.uniform(.35, .8)) if q.rand() < .6 else None
def fountain():
    S_ = M('ashlar', '#dccbb0', 1.6, wear=.4, dirt=.18); D_ = S_.but(tint='#c9b697'); n = 72 if not W.low else 24
    W.lathe((FX, Y, FZ), [(4.62, 0), (4.62, .10), (4.52, .15), (4.40, .17), (4.30, .23), (4.24, .30), (4.22, .52), (4.28, .58), (4.38, .62), (4.42, .68), (4.42, .76), (4.36, .81), (4.2, .83), (3.92, .82), (3.80, .78), (3.76, .70)], S_, n); W.lathe((FX, Y, FZ), [(3.76, .72), (3.74, .40), (3.60, .34)], M('mosaic', '#7fb8b4', .9), n)
    p = [(math.cos(t) * r_, math.sin(t) * r_) for r_ in (0, .7, 1.5, 2.3, 3.0, 3.77) for t in np.linspace(0, 2 * math.pi, 33)]; v = np.array([(FX + a, Y + .60, FZ + b) for a, b in p]); tr = [q_ for j in range(5) for i in range(32) for o in (j * 33 + i,) for q_ in ([o, o + 1, o + 34], [o, o + 34, o + 33])]; W.mesh(v, tr, np.array(p), M('pool', '#ffffff', 1.), n=np.tile(V(0, 1, 0), (len(v), 1)))
    if not W.low:       # panels round the outside
        for i in range(16):
            t = (i + .5) / 16 * 360
            with W.at(FX, Y, FZ, t):
                W.box((0, .20, 4.23), (.14, .36, .10), D_, bevel=.02)
                if i % 2 == 0: W.lathe((.82, .40, 4.20), [(.16, 0), (.16, .02), (.12, .035), (.06, .03), (0, .06)], VERD, 18, R=rot(90))
        for i in range(16): stain(['drip1', 'drip2'][i % 2], 0, 0, .001, .001) if 0 else None
    W.lathe((FX, Y + .3, FZ), [(1.10, 0), (1.10, .18), (1.0, .26), (.80, .34), (.74, .44), (.60, .52), (.44, .66), (.36, .86), (.33, 1.05), (.40, 1.16), (.50, 1.22), (.42, 1.30), (.40, 1.42), (.80, 1.62), (1.30, 1.82), (1.62, 2.02), (1.74, 2.14), (1.76, 2.22), (1.70, 2.26), (1.60, 2.22), (1.40, 2.10), (.9, 1.95), (.40, 1.90)], S_, 48)
    p = [(math.cos(t) * r_, math.sin(t) * r_) for r_ in (0, .55, 1.1, 1.57) for t in np.linspace(0, 2 * math.pi, 33)]; v = np.array([(FX + a, Y + 2.44, FZ + b) for a, b in p]); tr = [q_ for j in range(3) for i in range(32) for o in (j * 33 + i,) for q_ in ([o, o + 1, o + 34], [o, o + 34, o + 33])]; W.mesh(v, tr, np.array(p), M('pool', '#ffffff', 1.), n=np.tile(V(0, 1, 0), (len(v), 1)))
    W.lathe((FX, Y + 2.2, FZ), [(.40, 0), (.34, .2), (.24, .32), (.20, .52), (.26, .60), (.30, .64), (.24, .70), (.24, .76), (.50, .88), (.78, 1.02), (.88, 1.12), (.88, 1.17), (.82, 1.18), (.5, 1.06), (.2, 1.02), (.2, 1.2), (.14, 1.3), (.20, 1.4), (.0, 1.46)], S_, 32)
    if W.low: return
    for i in range(8):      # leaves under the big bowl, spouts on its lip
        with W.at(FX, Y, FZ, i * 45 + 22.5): W.pipe([(0, 1.62, .46), (0, 1.78, .84), (0, 2.02, 1.38), (0, 2.18, 1.60)], [.03, .07, .06, .02], D_, 6); W.lathe((0, 2.44, 1.72), [(.075, 0), (.10, .05), (.05, .10), (.0, .11)], VERD, 10, R=rot(78)); W.dome((0, 2.52, 1.62), .10, .10, VERD, 10, 4)
    # a teapot on top
    with W.at(FX, Y + 3.64, FZ, 25):
        W.lathe((0, 0, 0), [(.20, 0), (.22, .03), (.18, .07), (.34, .18), (.43, .34), (.42, .50), (.32, .64), (.24, .70), (.25, .73)], BRZ, 28); W.lathe((0, .73, 0), [(.24, 0), (.20, .07), (.08, .12), (.04, .15), (.08, .20), (.06, .26), (0, .27)], BRZ, 20); W.pipe([(0, .26, .36), (0, .30, .56), (0, .46, .70), (0, .64, .80), (0, .70, .92)], [.12, .09, .065, .05, .055], BRZ, 12); W.pipe([(0, .60, -.34), (0, .70, -.56), (0, .58, -.74), (0, .36, -.70), (0, .22, -.40)], .04, BRZ, 10)
    for i in range(10): t = i * 36 + 12; q = math.radians(t); W.dome((FX + math.sin(q) * 3.0, Y + .605, FZ + math.cos(q) * 3.0), 0.001, .001, VERD, 6, 2) if 0 else None
def tree_box(x, z, k):
    with W.at(x, Y, z):
        for s in range(4):
            with W.at(0, 0, 0, s * 90): W.box((0, -.02, .92), (2.02, .34, .20), STONE.but(dirt=.25), bevel=.04)
        W.box((0, 0, 0), (1.7, .22, 1.7), M('soil', '#8a7a68', 1.3)); q = np.random.RandomState(k); [W.put(q.choice(['grassA', 'grassB', 'weed', 'grassA', 'grassB']), q.uniform(-.75, .75), .20, q.uniform(-.75, .75), q.uniform(0, 360), q.uniform(.7, 1.2)) for _ in range(20)]
        [card(q.choice(['daisy', 'bougain', 'weed']), (q.uniform(-.7, .7), .2, q.uniform(-.7, .7)), (q.uniform(-.3, .3), 1, q.uniform(-.3, .3)), (math.cos(i), 0, math.sin(i)), .45, .45, (0, 1, 0), .1) for i in range(12)]
def bike(x, z, a, c):
    with W.at(x, Y, z, a, ), W.at(0, .34, 0, R=rot(-9)):
        f = PAINT(c, .3).but(layer='panel', scale=1.); 
        for X in (-.52, .52): W.pipe([(X + math.cos(t) * .33, math.sin(t) * .33, 0) for t in np.linspace(0, 6.284, 21)], .018, M('plain', '#1b1b1d', 1), 6, ends=False); W.pipe([(X + math.cos(t) * .305, math.sin(t) * .305, 0) for t in np.linspace(0, 6.284, 21)], .009, M('steel', '#c9ccd0', 1), 4, ends=False); [W.beam((X, 0, .02), (X + math.cos(t) * .30, math.sin(t) * .30, 0), .004, .004, M('steel', '#c9ccd0', 1), bevel=0) for t in np.linspace(0, 6.28, 14, endpoint=False)]
        [W.pipe(p, r_, f, 7) for p, r_ in (([(-.52, 0, 0), (-.08, -.04, 0), (.38, .46, 0), (-.20, .40, 0), (-.52, 0, 0)], .015), ([(-.08, -.04, 0), (-.24, .52, 0)], .015), ([(.52, 0, 0), (.44, .22, 0), (.36, .60, 0)], .015))]; W.pipe([(.24, .62, .24), (.36, .64, .16), (.37, .62, 0), (.36, .64, -.16), (.24, .62, -.24)], .013, M('steel', '#c9ccd0', 1), 6); W.blob((-.26, .55, 0), (.14, .045, .08), M('canvas', '#6a4228', .5), 1, .1, 1, 10); W.lathe((.62, .36, 0), [(.12, 0), (.17, .22), (.18, .23)], M('wicker', '#c99f63', .4), 12); W.lathe((-.08, -.04, .03), [(.08, 0), (.08, .01), (0, .012)], IRN, 12, R=rot(90)); [card('daisy', (.62 + dx, .50, dz), (dx * 3, 1, dz * 3), (1, 0, .4), .3, .3, (0, 1, 0), .05) for dx, dz in ((-.06, .04), (.06, -.04), (0, .07))]
def cart(x, z, a):
    """a flower cart"""
    with W.at(x, Y, z, a):
        m = PAINT('#3f7f86', .6); W.box((0, .62, 0), (1.9, .08, .95), OAKD); [W.box((0, .70, s * .46), (1.9, .22, .04), m, bevel=.01) for s in (-1, 1)]; [W.box((s * .94, .70, 0), (.04, .22, .95), m, bevel=.01) for s in (-1, 1)]
        for s in (-1, 1):
            with W.at(.25, .46, s * .56): W.pipe([(math.cos(t) * .44, math.sin(t) * .44, 0) for t in np.linspace(0, 6.284, 25)], .035, OAK, 6, ends=False); [W.beam((0, 0, 0), (math.cos(t) * .43, math.sin(t) * .43, 0), .03, .03, OAK, bevel=0) for t in np.linspace(0, 6.28, 10, endpoint=False)]; W.lathe((0, 0, -.05), [(.07, 0), (.08, .1), (0, .11)], IRN, 10, R=rot(90))
            W.pipe([(-.9, .66, s * .36), (-1.5, .72, s * .34), (-1.9, .86, s * .32)], .028, OAKD, 7); W.box((-.8, 0, s * .4), (.06, .62, .06), OAKD)
        [W.pipe([(X, .7, -.44), (X, 1.95, -.44)], .025, OAKD, 6) for X in (-.85, .85)]; W.box((0, 1.30, -.42), (1.8, .05, .26), OAK)
        q = np.random.RandomState(4)
        for i in range(15): X, Z = -.78 + (i % 5) * .39, -.12 + (i // 5) * .24 if i < 10 else -.42; yy = .70 if i < 10 else 1.35; W.lathe((X, yy, Z), [(.09, 0), (.12, .20), (.13, .2), (.11, .18), (0, .18)], M('panel', '#9fb0b4', .6) if i % 2 else M('plaster', '#b5633f', .8), 10); crown(['daisy', 'bougain', 'olive', 'bougain', 'daisy'][i % 5], (X, yy + .34, Z), (.14, .13, .14), 7, .30, i, .1, up=1.)
def lobster(x, z, y, a):
    with W.at(x, y, z, a):
        m = M('planks', '#a78a62', .6, wear=.4); W.box((0, 0, 0), (.86, .04, .5), m, bevel=0); A = np.linspace(0, math.pi, 8); [W.pipe([(X, .03 + math.sin(t) * .40, math.cos(t) * .24) for t in A], .014, m, 4) for X in (-.42, 0, .42)]; [W.beam((-.43, .03 + math.sin(t) * .41, math.cos(t) * .245), (.43, .03 + math.sin(t) * .41, math.cos(t) * .245), .035, .012, m, bevel=0) for t in A[1:-1]]; W.lathe((-.42, .22, 0), [(.07, 0), (.09, .01), (.07, .02)], M('wicker', '#3f6f7a', .3), 10, R=rot(0, 0, 90))
def coil(x, y, z, r_=.32, n=4, c='#c2a06a'): W.pipe([(x + math.cos(t) * (r_ - .012 * t / 6.28), y + .03 + .045 * t / 6.28, z + math.sin(t) * (r_ - .012 * t / 6.28)) for t in np.linspace(0, 6.283 * n, 14 * n)], .032, M('wicker', c, .25), 6)
def buoy(x, y, z, c): W.lathe((x, y, z), [(0, 0), (.12, .03), (.17, .14), (.17, .30), (.10, .44), (.03, .48), (.03, .62), (0, .63)], M('panel', c, 1., wear=.7, dirt=.2), 14); W.lathe((x, y, z), [(.173, .18), (.176, .19), (.176, .26), (.173, .27)], M('panel', '#eee6d6', 1, wear=.7), 14)
def net(x, y, z, w, h):
    """hung to dry on a wall, looking at +z"""
    n, k = int(w / .16), int(h / .16); f = lambda u, v: (x + (u - .5) * w * (1 - .12 * v), y + h * (1 - v) - .30 * math.sin(u * math.pi) * (1 - v) * .6, z + .07 + .10 * math.sin(u * 9 + v * 4) * v); m = M('wicker', '#5f7f78', .3)
    for i in range(-k, n): p = [f((i + j) / n, j / k) for j in range(k + 1) if 0 <= i + j <= n]; W.pipe(p, .008, m, 3, ends=False) if len(p) > 1 else None; p = [f((i + k - j) / n, j / k) for j in range(k + 1) if 0 <= i + k - j <= n]; W.pipe(p, .008, m, 3, ends=False) if len(p) > 1 else None
    W.pipe([f(u, 0) for u in np.linspace(0, 1, 9)], .02, m, 5); [W.lathe(f(u, 0), [(0, -.05), (.05, -.03), (.05, .03), (0, .05)], M('plain', '#c98a3a', 1), 8) for u in np.linspace(.05, .95, 9)]
def garden_wall(x0, z0, x1, z1, h=2.6, gate=False, seed=0):
    """between two houses: old wall, coping, leaves hanging over it"""
    L = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(-(z1 - z0), x1 - x0)); a += 180 if math.sin(math.radians(a)) * (FX - (x0 + x1) / 2) + math.cos(math.radians(a)) * (FZ - (z0 + z1) / 2) < 0 else 0      # its face to the square
    with W.at((x0 + x1) / 2, Y, (z0 + z1) / 2, a):
        with W.at(0, 0, 0, 180): wall(L, h, [], ASH.but(scale=1.8, dirt=.25), .2, .2, y0=-3)
        holes = [(-.7, .7, 0, 2.15, 1)] if gate and L > 2.2 else []; wall(L, h, holes, ASH.but(scale=1.8, dirt=.25), .2, .4, y0=-3); W.box((0, h, 0), (L, .14, .62), STONE.but(dirt=.25), bevel=.03)
        if holes: door2(0, 0, .2, 0, M('planks', '#2f5f5c', 1), 1.4, 1.45, cut=True, deep=.2)
        with W.at(0, 0, .2): vine(-L * .1, h * .25, h + .25, L * .55, ['ivy', 'bougain'][seed % 2], seed, 1.3)
        crown('branch', (L * .1, h + .7, -.6), (L * .42, .7, .5), int(24 * L / 2), .8, seed, .2, ((1, 1, 1), (.85, .95, .75)))
def span(a, b, sag, kind, n, tints=None, line=.012):
    cable(a, b, sag, line, n=13); d = math.degrees(math.atan2(-(b[2] - a[2]), b[0] - a[0])); [W.put(kind, *on_line(a, b, sag, t), d, 1., tints[i % len(tints)] if tints else '#ffffff') for i, t in enumerate(np.linspace(.04, .96, n))]
def washing(a, b, seed=0):
    q = np.random.RandomState(seed); cable(a, b, .25, .008); L = np.linalg.norm(V(*b) - V(*a)); u = (V(*b) - V(*a)) / L; t = .4; nn = V(-u[2], 0, u[0])
    while t < L - .8:
        w = q.uniform(.45, 1.2); h = q.uniform(.6, 1.15); p0, p1 = on_line(a, b, .25, t / L), on_line(a, b, .25, (t + w) / L); c = M('canvas', q.choice(['#efe8da', '#e9e2d0', '#c9604a', '#7fa8b8', '#d9b45a', '#e5b8a8', '#54718f']), .9); G_ = 5; vs, uv = [], []
        for j in range(G_ + 1):
            for i in range(G_ + 1): s, v_ = i / G_, j / G_; vs.append(p0 * (1 - s) + p1 * s - V(0, h * v_ + .04 * math.sin(s * math.pi) * (1 - v_), 0) + nn * .05 * math.sin(s * 8 + seed) * v_); uv.append((s * w, v_ * h))
        tr = [q_ for j in range(G_) for i in range(G_) for o in (j * (G_ + 1) + i,) for q_ in ([o, o + G_ + 1, o + G_ + 2], [o, o + G_ + 2, o + 1])]
        with W.set(flex=.30): W.mesh(vs, tr, uv, c, n=np.tile(nn, (len(vs), 1))); W.mesh(np.array(vs) - nn * .006, np.array(tr)[:, ::-1], uv, c, n=np.tile(-nn, (len(vs), 1)))
        t += w + q.uniform(.08, .3)
def parasol(x, z, c, y=None):
    y = Y if y is None else y; W.lathe((x, y, z), [(.30, 0), (.30, .06), (.06, .10), (.028, .14), (.026, 2.5), (.05, 2.56), (0, 2.7)], IRN, 12); m = CLOTH(c); k = 8; R = 1.35
    for i in range(k):
        t0, t1 = i / k * 6.2832, (i + 1) / k * 6.2832; T_ = V(x, y + 2.52, z); P = []
        for j in range(4): r_, h_ = R * j / 3, -.42 * (j / 3) ** 1.3; P += [T_ + V(math.cos(t) * r_, h_, math.sin(t) * r_) for t in (t0, (t0 + t1) / 2, t1)]; P[-2] = P[-2] - V(0, .05 * j / 3, 0)
        tr = [q_ for j in range(3) for s in range(2) for o in (j * 3 + s,) for q_ in ([o, o + 1, o + 4], [o, o + 4, o + 3])]; uv = [(s * .25 + i * .5, j * .45) for j in range(4) for s in range(3)]; W.mesh(P, np.array(tr)[:, ::-1], uv, m if i % 2 else m.but(tint='#efe6d2')); W.mesh(P, tr, uv, m.but(tint=m.tint * .8)); W.pipe([tuple(T_ - V(0, .02, 0)), tuple(P[-3])], .010, IRN, 4)
        with W.set(flex=.12): a, b = P[-3], P[-1]; W.quad(b - V(0, .16, 0), a - V(0, .16, 0), a, b, m, uv=[[0, 0], [.5, 0], [.5, .16], [0, .16]]); W.quad(a - V(0, .16, 0), b - V(0, .16, 0), b, a, m, uv=[[0, 0], [.5, 0], [.5, .16], [0, .16]])
def dress():
    W.put('bench', -70, Y, -40.2, 180); W.put('bench', -79.6, Y, -61.6, 30)
    [tree_box(x, z, i) for i, (x, z) in enumerate(((-82, -44.5), (-66, -62.5), (-64.4, -44.2)))]
    # a cafe along the south houses
    for x, z, a in ((-79.4, -71.0, 10), (-76.0, -70.8, 50)):
        W.put('table', x, Y, z, a); [W.put('chair', x + math.sin(math.radians(b)) * .72, Y, z + math.cos(math.radians(b)) * .72, b + 180 + mq.uniform(-14, 14), 1., c) for b, c in ((a + 20, '#c9584a'), (a + 140, '#4f8a86'), (a + 250, '#d9a441'))]; parasol(x + .0, z - .02, '#c9482f' if a < 20 else '#2f7d7c'); solid(x, z, .8, .8, .75)
    bike(-92.9, -48.9, 90, '#a8452f'); bike(-55.1, -41.6, -88, '#3f6f8f'); cart(-85.2, -36.4, 178); solid(-85.0, -36.3, 2.0, 1.1, 1.0)
    # by the fish stall: pots, ropes, floats, nets
    [lobster(-57.6 + dx, -36.1, Y + dy, a) for dx, dy, a in ((0, 0, 6), (.95, 0, -8), (.45, .42, 12))]; solid(-57.1, -36.1, 1.9, .6, .8); coil(-58.9, Y, -36.0); coil(-56.0, Y, -35.4, .28, 5, '#5f8f9a'); [buoy(-55.6 + i * .33, Y + .02, -37.9 + (i % 2) * .2, c) for i, c in enumerate(('#c9482f', '#d9a02c', '#2f7d7c'))]
    with W.at(-53.62, Y, -39.6, -90): net(-3.4, 1.0, 0, 1.9, 2.1)
    with W.at(-94.42, Y, -50.6, 90): net(4.0, .9, 0, 1.5, 2.2)
    pots([(-93.2, -47.2, 'amph', 1.1), (-93.1, -46.4, 'amph', .8), (-93.3, -56.6, 'shrubA', 1.5), (-93.2, -57.7, 'agave', 1.1), (-84.2, -71.6, 'shrubB', 1.4), (-83.3, -71.7, 'shrubC', 1.1), (-71.9, -71.7, 'shrubB', 1.6), (-59.9, -71.8, 'amph', 1.), (-59.2, -71.6, 'shrubA', 1.3), (-54.8, -45.2, 'shrubB', 1.4), (-93.0, -35.2, 'shrubB', 1.5), (-68.9, -34.7, 'shrubA', 1.4), (-55.2, -50.2, 'agave', 1.3), (-55.0, -66.8, 'shrubC', 1.5)])
    [(W.put('barrel2', x, Y, z, a, s), solid(x, z, .6, .6, .9 * s)) for x, z, a, s in ((-93.2, -66.9, 0, 1.05), (-92.9, -67.8, 40, 1.05), (-54.9, -46.2, 0, 1.))]; [W.put('sack', x, Y, z, a, s) for x, z, a, s in ((-93.2, -58.9, 0, 1.), (-93.1, -59.5, 50, .9), (-92.7, -59.1, 120, 1.05))]
    # walls between the houses, so that no gap looks out on a bare bank
    for i, (a, b, c, d, h, g) in enumerate(((-94.2, -45.8, -94.2, -44.6, 2.9, 0), (-94.2, -57.2, -94.2, -55.4, 3.0, 0), (-94.4, -72.4, -93.6, -72.6, 3, 0), (-93.8, -72.8, -93.6, -72.8, 2.8, 0), (-84.4, -72.8, -83.0, -72.8, 3.2, 1), (-72.2, -72.8, -71.0, -72.8, 2.7, 0), (-60.2, -72.8, -54.2, -72.8, 3.1, 1), (-54.0, -72.6, -54.0, -64.0, 2.9, 0), (-54.0, -51.8, -54.0, -44.2, 2.6, 0), (-54.0, -35.0, -56.2, -34.2, 3, 0), (-87.2, -34.2, -83.4, -34.2, 2.6, 0), (-72.6, -34.2, -69.0, -34.2, 2.6, 0), (-93.8, -34.4, -94.2, -35.2, 2.8, 0))):
        if math.hypot(c - a, d - b) > .5: garden_wall(*((a, b, c, d) if abs(d - b) < .3 and b < -60 or a < -90 and False else (c, d, a, b)), h, g, i)
    # over the square: lights, flags, wires, washing
    A = {'w1': (-94.3, 16.6, -40), 'w2': (-94.4, 17.6, -50.6), 'w3': (-94.2, 16.3, -62), 's1': (-89, 16.8, -72.5), 's2': (-77.6, 18.4, -72.7), 's3': (-65.6, 16.6, -72.5), 'e1': (-53.8, 17.0, -39.6), 'e2': (-53.9, 17.0, -52.4), 'e3': (-53.9, 17.0, -63.2), 'n1': (-90.4, 15.6, -34.4), 'n2': (-62.6, 17.2, -34.0), 'n3': (-71, 17.2, -34.2)}; top = (FX, Y + 6.8, FZ)
    FL = ['#c9482f', '#e0b040', '#2f7d7c', '#efe6d2', '#3a5f95']
    for i, (a, b, s) in enumerate((('w1', 'n3', 1.6), ('w3', 's2', 1.3), ('s3', 'e2', 1.7), ('n2', 'e2', 1.1), ('w2', 'n1', 1.2))): span(A[a], A[b], s, 'flag', int(np.linalg.norm(V(*A[a]) - V(*A[b])) / .62), FL)
    for a, b, s in (('w2', 's1', 1.4), ('n3', 'e1', 1.5), ('s2', 'e3', 1.9), ('w1', 'w3', .9)): span(A[a], A[b], s, 'bulb', int(np.linalg.norm(V(*A[a]) - V(*A[b])) / 1.15))
    [cable(A[a], A[b], s, .013) for a, b, s in (('w1', 'n1', .4), ('s1', 's2', .5), ('s2', 's3', .4), ('w2', 'w3', .4), ('e1', 'n2', .3), ('s3', 'e3', .6))]
    washing((-94.0, 15.6, -58.0), (-88.2, 15.0, -72.4), 3); washing((-60.0, 15.3, -72.4), (-54.0, 14.9, -66.0), 5); washing((-54.0, 15.2, -44.0), (-54.6, 15.4, -51.6), 8)
def arch():
    """the gate to the cable car"""
    for z in (-52.6, -63.4):
        with W.at(-53.6, Y, z): W.box((0, -1, 0), (1.72, 1.8, 1.72), ASH, bevel=.05); W.box((0, .8, 0), (1.56, 4.6, 1.56), stucco('#e2cfa8', .15), bevel=.04); [W.box((sx * .70, .8 + i * .46, sz * .70), (.36 if i % 2 else .26, .44, .26 if i % 2 else .36), STONE, bevel=.03) for sx in (-1, 1) for sz in (-1, 1) for i in range(10)]; W.lathe((0, 5.4, 0), [(1.12, 0), (1.12, .10), (1.28, .22), (1.28, .34), (1.05, .40)], STONE, 4, 45, 405, smooth=False); B = lambda u, v: np.stack([np.sin(u * 2 * np.pi) * .82 * np.cos(v * 1.4), 5.72 + .72 * np.sin(v * 1.4), np.cos(u * 2 * np.pi) * .82 * np.cos(v * 1.4)], -1); tiled(B, 7, lambda v: 2 * np.pi * .82 * math.cos(v * 1.4), M('plain', '#3f8f86', .8), .26, .03, 5, 1.35, None, True); W.lathe((0, 6.40, 0), [(.12, -.05), (.12, .05), (.05, .14), (.09, .22), (0, .34)], BRZ, 12)
        with W.at(-54.40, Y, z, -90): W.put('lantern', 0, 2.9, .02, 0, 1.25); stain('drip1', 0, 4.4, 1.3, 1.6, .02)
    W.box((-53.6, Y + 4.5, -58), (1.0, 1.1, 9.4), stucco('#e2cfa8', .15), bevel=.04)
    for s in (-1, 1): W.box((-53.6 + s * .56, Y + 4.38, -58), (.16, .16, 9.3), STONE, bevel=.03); W.box((-53.6 + s * .58, Y + 5.52, -58), (.24, .16, 9.5), STONE, bevel=.03)
    W.box((-54.25, Y + 4.62, -58), (.12, .84, 6.4), M('paintwood', '#1f3c46', 1.2, wear=.3), bevel=.03)
    with W.at(-54.33, Y + 5.04, -58, -90): pic('cable', 0, 0, 5.2 * 1, 1.3 * .56 if 0 else 1.3, tint=(1, 1, 1)) if 0 else None
    with W.at(-54.32, Y, -58, -90): pic('cable', 0, 5.04, 3.24, .81); [W.box((s * 2.4, 4.72, .02), (.5, .64, .04), BRZ, bevel=.01) for s in (-1, 1)] if 0 else None; [W.put('bulb', x, 5.72, .1, 0, .9) for x in np.linspace(-4.4, 4.4, 16)]; cable((-4.6, 5.74, .1), (4.6, 5.74, .1), 0, .01)
    crown('bougain', (-53.9, Y + 5.75, -61.6), (.5, .35, 1.7), 34, .6, 3, .15); 
    with W.at(-54.12, Y, -62.0, -90): vine(-.6, 4.2, 5.9, 1.2, 'bougain', 9, 1.6)
    for z in (-52.9, -63.1): W.box((-50.4, Y - 3, z), (5.6, 5.5, 1.02), ASH, bevel=.03); W.box((-50.4, Y + 2.5, z), (5.7, .12, 1.2), STONE, bevel=.03)
market_ground(); fountain(); arch(); dress()
