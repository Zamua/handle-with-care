"""The rest of the first place up close: Hob's yard, the station, the cranes and piers, the causeway, the lighthouse. Run inside quay.py; the plain versions stay as what is solid."""
QY, QYD, KERB, WHT = M('quay', '#d2c3a6', 3.4, dirt=.14), M('quay', '#a89e8e', 3.0, dirt=.35), M('ashlar', '#cfc3ab', 2.2, wear=.5, dirt=.25), M('paintwood', '#ece5d2', 1.6, wear=.6)
CRANE, CRANED, CRANEY = M('panel', '#e8752c', 2.6, wear=.5, dirt=.2), M('panel', '#a84a1c', 2.2, wear=.6, dirt=.3), M('panel', '#eeb02e', 2.6, wear=.5, dirt=.2)
TYRE, TAR = M('plain', '#1d1c1e', 1.), M('canvas', '#4f6a52', 1.2, dirt=.3)
def rect(x0, z0, x1, z1): return sg.box(min(x0, x1), min(z0, z1), max(x0, x1), max(z0, z1))
def pools(P):
    """wet(x, z) with puddles at (x, z, r)"""
    return lambda x, z: np.max([.95 * np.clip(1.25 - np.hypot((x - a) * (1 + .3 * math.sin(a)), z - b) / r_, 0, 1) for a, b, r_ in P], 0)
def rim(x0, z0, x1, z1, k=1.2, a=.45): return lambda x, z: a * np.exp(-np.minimum(np.minimum(x - x0, x1 - x), np.minimum(z - z0, z1 - z)) / k) + .22 * (noise(np.c_[x, 0 * x, z], .3) > .15)
def bolt(x, y, z, r_=.03, m=None): W.lathe((x, y, z), [(r_, 0), (r_ * .8, r_ * .5), (0, r_ * .65)], m or IRN, 6, R=rot(90))
def tyre(c, r_=.55, w=.24, R=None): W.lathe(c, [(r_ * .60, 0), (r_ * .82, 0), (r_ * .97, w * .16), (r_, w * .30), (r_, w * .70), (r_ * .97, w * .84), (r_ * .82, w), (r_ * .60, w), (r_ * .56, w * .8), (r_ * .56, w * .2), (r_ * .60, 0)], TYRE, 20, R=R)
def drum(x, y, z, a, s=1., m=None, full=True):
    """a cable drum on its side edges"""
    with W.at(x, y, z, a), W.at(0, .62 * s, 0, R=rot(90)):
        for h in (-.42 * s, .34 * s): W.cyl((0, h, 0), .62 * s, .08 * s, m or OAK, 24, bevel=.012); [W.lathe((math.cos(t) * .45 * s, h - .01, math.sin(t) * .45 * s), [(.03, 0), (.03, .1 * s), (0, .1 * s)], IRN, 6) for t in np.linspace(0, 6.28, 6, endpoint=False)]
        if full: [W.lathe((0, (-.34 + i * .085) * s, 0), [(.40 * s, 0), (.44 * s, .02 * s), (.45 * s, .042 * s), (.44 * s, .064 * s), (.40 * s, .085 * s)], M('wicker', '#3f4648' if i % 3 else '#4d5557', .5), 20) for i in range(8)]
def pallet(x, y, z, a, n=1):
    q = np.random.RandomState(int(abs(x * 9 + z)))
    for k in range(n):
        with W.at(x + q.uniform(-.04, .04), y + k * .145, z + q.uniform(-.04, .04), a + q.uniform(-4, 4)): [board((0, 0, (i - 1) * .5), (1.2, .10, .09), OAKD, i) for i in range(3)]; [board((-.52 + i * .208, .10, 0), (.13, .022, 1.1), OAK, i + k) for i in range(6)]
def heap(x, y, z, sx, sz, h, c='#5f7f78', seed=0):
    """a net thrown in a heap, with floats"""
    W.blob((x, y + h * .30, z), (sx, h * .7, sz), M('wicker', c, .35, dirt=.2), seed, .28, 1.9, 18); q = np.random.RandomState(seed)
    for i in range(9): t = q.uniform(0, 6.28); W.lathe((x + math.cos(t) * sx * .8, y + q.uniform(.05, h * .8), z + math.sin(t) * sz * .8), [(0, -.07), (.07, -.04), (.07, .04), (0, .07)], M('plain', '#c9772c', 1), 10)
def ring_buoy(x, y, z, a):
    with W.at(x, y, z, a): [W.pipe([(math.cos(t) * .32, math.sin(t) * .32, .06) for t in np.linspace(b, b + .785, 6)], .075, M('panel', c, 1., wear=.3), 9, ends=False) for i, b in enumerate(np.arange(0, 6.28, .785)) for c in (['#d9482f', '#efe8da'][i % 2],)]; W.pipe([(math.cos(t) * .41, math.sin(t) * .41, .06) for t in np.linspace(0, 6.284, 25)], .012, M('wicker', '#c9b07a', .2), 5, ends=False)
def life_post(x, y, z, a):
    with W.at(x, y, z, a): W.box((0, 0, 0), (.10, 1.9, .10), M('panel', '#e9e2d2', 1.4, wear=.6), bevel=.01); W.box((0, 1.0, .04), (.86, .86, .05), M('paintwood', '#b8412f', 1.1), bevel=.02); W.box((0, 1.86, .02), (.92, .06, .26), M('paintwood', '#b8412f', 1.1), bevel=.01); ring_buoy(0, 1.43, .06, 0)
def hydrant(x, y, z, a=0):
    m = M('panel', '#c8402c', 1.1, wear=.7, dirt=.2)
    with W.at(x, y, z, a): W.lathe((0, 0, 0), [(.20, 0), (.20, .05), (.13, .08), (.12, .55), (.16, .58), (.16, .63), (.12, .66), (.10, .76), (.04, .82), (.04, .88), (0, .89)], m, 16); [W.lathe((0, .44, 0), [(.075, 0), (.075, .17), (.095, .18), (.095, .23), (.03, .24), (.03, .27), (0, .27)], m, 10, R=yaw(b) @ rot(90)) for b in (0, 90, -90)]
def cone_(x, y, z, a=0):
    with W.at(x, y, z, a): W.box((0, 0, 0), (.36, .03, .36), TYRE, bevel=0); W.lathe((0, .03, 0), [(.13, 0), (.10, .16)], M('plain', '#e0602a', 1.), 14); W.lathe((0, .19, 0), [(.10, 0), (.074, .12)], M('plain', '#efe8da', 1.), 14); W.lathe((0, .31, 0), [(.074, 0), (.03, .22), (0, .22)], M('plain', '#e0602a', 1.), 14)
def tarp(x, y, z, sx, sz, h, a=0, c=None, seed=0):
    """goods under a tied sheet"""
    q = np.random.RandomState(seed); n, k = 12, 10; U_, V_ = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, k), indexing='ij'); e = np.maximum(np.abs(U_), np.abs(V_)); H_ = h * np.clip((1.06 - e) * 5, 0, 1) ** .6 * (1 + .10 * noise(np.c_[U_.ravel() * 1.3, U_.ravel() * 0 + seed, V_.ravel() * 1.3], 1.).reshape(U_.shape)); P = np.stack([U_ * sx / 2 * (1 + .05 * np.sin(V_ * 14) * (e > .9)), H_ + .01, V_ * sz / 2 * (1 + .05 * np.sin(U_ * 17) * (e > .9))], -1); N_ = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); N_ /= np.linalg.norm(N_, axis=-1, keepdims=True) + 1e-9; i, j = [g.ravel() for g in np.meshgrid(np.arange(n - 1), np.arange(k - 1), indexing='ij')]; t = np.r_[np.c_[i * k + j, i * k + j + 1, (i + 1) * k + j + 1], np.c_[i * k + j, (i + 1) * k + j + 1, (i + 1) * k + j]]
    with W.at(x, y, z, a): W.mesh(P.reshape(-1, 3), t, P[..., [0, 2]].reshape(-1, 2), c or TAR, n=N_.reshape(-1, 3)); [W.pipe([(b * sx, .02, -sz * .53), (b * sx, h * .7, -sz * .46), (b * sx, h * 1.06, 0), (b * sx, h * .7, sz * .46), (b * sx, .02, sz * .53)], .014, M('wicker', '#c9b07a', .2), 5) for b in (-.25, .25)]
def mast(x, y, z, a, h=9.):
    """floodlights on a lattice pole"""
    m = M('panel', '#8d979c', 1.6, wear=.6, dirt=.2)
    with W.at(x, y, z, a):
        W.box((0, 0, 0), (.9, .35, .9), QYD, bevel=.04); L = [(-.28, -.28), (.28, -.28), (.28, .28), (-.28, .28)]; g = lambda t: 1 - .55 * t; [W.beam((px, .35, pz), (px * .45, h, pz * .45), .06, .06, m, bevel=0) for px, pz in L]; n = 9
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n
            for (ax, az), (bx, bz) in zip(L, L[1:] + L[:1]): W.beam((ax * g(t0), .35 + (h - .35) * t0, az * g(t0)), (bx * g(t1), .35 + (h - .35) * t1, bz * g(t1)), .03, .03, m, bevel=0); W.beam((ax * g(t1), .35 + (h - .35) * t1, az * g(t1)), (bx * g(t1), .35 + (h - .35) * t1, bz * g(t1)), .03, .03, m, bevel=0)
        W.box((0, h, 0), (2.2, .08, .5), m, bevel=.01)
        for X in (-.8, 0, .8):
            with W.at(X, h + .34, .12, R=rot(28)): W.box((0, -.24, 0), (.62, .48, .22), M('panel', '#33393c', 1.4, wear=.4), bevel=.02); W.quad((-.27, -.20, .115), (.27, -.20, .115), (.27, .20, .115), (-.27, .20, .115), M('plain', '#ffe9c0', 1, .62))
def lowwall(x0, z0, x1, z1, y, h=1.1, c='#e6d3ac', seed=0, posts=4.2):
    """a low wall with a coping, a foot of stone and pillars"""
    L = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(-(z1 - z0), x1 - x0)); q = np.random.RandomState(seed); n = max(1, round(L / posts)); m = stucco(c, .25)
    with W.at((x0 + x1) / 2, y, (z0 + z1) / 2, a):
        W.box((0, 0, 0), (L, h, .42), m, bevel=0); W.box((0, -.02, 0), (L, .30, .52), ASH, bevel=.02); k = max(1, int(L / 1.05))
        for i in range(k): w = L / k; W.box((-L / 2 + (i + .5) * w, h, 0), (w - .012, .12, .62), STONE.but(tint=np.clip(STONE.tint * q.uniform(.84, 1.06), 0, 1)), bevel=.025, R=rot(0, q.uniform(-.5, .5), 0))
        for i in range(n + 1): X = -L / 2 + L * i / n; W.box((X, -.02, 0), (.66, h + .22, .66), ASH, bevel=.03); W.box((X, h + .2, 0), (.80, .12, .80), STONE, bevel=.03); W.lathe((X, h + .32, 0), [(.16, 0), (.12, .05), (.10, .08), (.22, .20), (.24, .30), (.18, .42), (.06, .48), (0, .5)], STONE, 14)
        for i in range(int(L * 1.1)): W.put(q.choice(['weed', 'grassA', 'weed', 'grassB']), q.uniform(-L / 2, L / 2), 0, q.choice([-.34, .34]), q.uniform(0, 360), q.uniform(.4, .95))
        for s in (0, 180):
            with W.at(0, 0, 0, s): [stain(q.choice(['drip1', 'drip2']), q.uniform(-L / 2 + .6, L / 2 - .6), h - .42, 1.1, .8, .212, q.rand() < .5) for _ in range(int(L / 3))]
# ---------------------------------------------------------------- Hob's yard
def yard():
    y = 8.; A = rect(-95, 26, -66, 51); q = np.random.RandomState(3); W.slab([(-95, 51), (-66, 51), (-66, 26), (-95, 26)], 1, y - .03, CONC, ASH.but(scale=2.8, dirt=.35))
    bay = rect(-82.2, 41.6, -72.6, 26); bays = unary_union([rect(-95 + i * 4.8, 26 + j * 5.2, -95 + i * 4.8 + .09, 31.2 + j * 5.2) for i in range(7) for j in range(5)] + [rect(-95, 26 + j * 5.2, -66, 26.09 + j * 5.2) for j in range(5)])
    floor(A, [(A.difference(rect(-94.2, 26.8, -66.8, 50.2)), FLAG, 0), (path([(-78, 26), (-78, 34), (-79.6, 41.6)], 4.2), SETT.but(tint='#cdbca2'), 0), (path([(-78, 26), (-78, 34), (-79.6, 41.6)], 4.8), STONE.but(scale=1.3, tint='#c2b08e'), 0), (rect(-80.6, 41.4, -74.2, 37.4), M('concrete', '#a59d90', 3.4, dirt=.4), 0), (bays, DARKS, 0), (A, QY, 0)], y, 1.2, pools([(-85.4, 33.5, 1.4), (-74.2, 36.2, 1.2), (-90, 39.6, 1.2), (-70.4, 29.6, 1.3)]), rim(-95, 26, -66, 51), lambda x, z: 1 + .10 * noise(np.c_[x, 0 * x + 9, z], .13))
    [flat('oil', x, y + .008 + i * .0006, z, s, s, q.uniform(0, 360)) for i, (x, z, s) in enumerate(((-77.3, 39.4, 2.6), (-78.8, 40.6, 1.5), (-75.2, 40.8, 1.2), (-72.4, 43.8, 2.4), (-89.6, 33.6, 1.4), (-86, 41., 1.2)))]; [flat('litter', q.uniform(-94, -67), y + .006 + i * .0003, q.uniform(27, 41), 1.7, 1.7, q.uniform(0, 360), tint=(.9, .88, .8)) for i in range(12)]; flat('grate', -78, y + .013, 35.6, 1.4, .55, 0); flat('cover', -84.6, y + .012, 36.4, .95, .95, 15)
    for l in path([(-78, 26), (-78, 34), (-79.6, 41.6)], 4.72).boundary.intersection(rect(-94, 26.2, -67, 41.0)).difference(rect(-80.6, 41.4, -74.2, 37.4)).geoms:         # single stones along the cobbles
        if l.length < .6: continue
        stones(list(l.simplify(.03).coords), .27, .16, y, STONE.but(tint='#a99a80', dirt=.35), .58, .026, seed=int(l.length * 9))
        for u in np.arange(.3, l.length, .8): p_ = l.interpolate(u); flat('moss', p_.x + q.normal(0, .1), y + .016, p_.y, q.uniform(.35, .8), q.uniform(.25, .45), q.uniform(0, 360), tint=(.55, .58, .42)) if q.rand() < .35 else None; W.put('weed', p_.x + q.choice([-.17, .17]), y, p_.y, q.uniform(0, 360), q.uniform(.25, .5)) if q.rand() < .4 else None
    lowwall(-94.75, 50.9, -94.75, 26.2, y, seed=1); lowwall(-66.2, 40, -66.2, 50.9, y, seed=2); lowwall(-94.8, 26.2, -82.8, 26.2, y, seed=3); lowwall(-73.2, 26.2, -66.2, 26.2, y, seed=4); lowwall(-66.2, 26.2, -66.2, 29.5, y, seed=5) if False else None
    shop(); P = PAINT
    # the bench along the west wall: vice, tools, an engine being opened
    for s in (-1, 1): [board((-92.6 + s * 1.12, y, 33.5 + t), (.12, .78, .12), OAKD, 1) for t in (-2.4, 0, 2.4)]
    [board((-92.6 - 1.08 + i * .36, y + .78, 33.5), (.345, .07, 5.2), OAK, i) for i in range(7)]; [board((-92.6, y + .22, 33.5 + t), (2.2, .05, .8), OAKD, 2) for t in (-1.9, -.9, .1, 1.1, 2.)]
    W.box((-91.9, y + .85, 35.4), (.26, .16, .4), M('panel', '#2f6f8f', 1., wear=.6), bevel=.02); [W.box((-91.9, y + 1.0, 35.4 + s * .13), (.24, .13, .08), IRN, bevel=.01) for s in (-1, 1)]; W.pipe([(-91.9, y + 1.02, 35.6), (-91.9, y + 1.02, 35.85)], .02, STEEL, 7); W.pipe([(-92.05, y + 1.02, 35.85), (-91.75, y + 1.02, 35.85)], .012, STEEL, 6)
    W.box((-92.6, y + .85, 32), (1.1, .42, .8), P('#c8402c').but(layer='panel'), bevel=.03); W.box((-92.6, y + 1.27, 32), (1.12, .08, .82), M('panel', '#8f2a1c', 1.2, wear=.7), bevel=.02); [W.box((-92.03, y + .92 + k * .12, 32), (.02, .09, .7), M('panel', '#a5321f', 1.2, wear=.7), bevel=0) for k in range(3)]
    with W.at(-92.8, y + .85, 34.3, 25): W.cyl((0, .28, -.35), .26, .7, M('steel', '#b9bfc4', .8, dirt=.35), 18, R=rot(90)); [W.lathe((0, .28, -.30 + i * .09), [(.26, 0), (.32, .008), (.32, .03), (.26, .038)], M('steel', '#8d959b', .8, dirt=.4), 18, R=rot(90)) for i in range(6)]; W.lathe((0, .28, .35), [(.22, 0), (.18, .06), (.07, .10), (.06, .22), (0, .22)], BRZ, 14, R=rot(90)); [W.pipe([(s * .2, .45, -.2), (s * .36, .55, 0), (s * .3, .40, .25)], .025, M('steel', '#c98f45', .5), 6) for s in (-1, 1)]
    for i in range(9): z = 31.2 + i * .33 if i < 2 else 32.8 + (i - 2) * .16; W.beam((-93.55, y + .86, z), (-93.2 + q.uniform(-.05, .1), y + .86, z + q.uniform(-.05, .05)), .035, .02, STEEL if i % 2 else BRZ, bevel=0)
    [tyre((x, y + k * .24, z), .60, .24) for x, z, n in ((-93.9, 29.4, 5), (-92.6, 28.2, 3), (-91.2, 27.6, 2)) for k in range(n)]; tyre((-90.0, y + .02, 27.5), .55, .22, R=rot(78, 20))
    # Stowe's box, opened, and a chest
    W.box((-88.4, y, 29), (3.2, 1.3, 1.6), M('panel', '#3b6fd6', 2.4, wear=.6, dirt=.2), bevel=.04); [W.box((-88.4 + s * 1.5, y - .005, 29 + t * .72), (.24, 1.34, .24), M('panel', '#24468f', 2., wear=.7), bevel=.02) for s in (-1, 1) for t in (-1, 1)]
    with W.at(-88.4, y, 29.8): pic('stowe', .4, .68, .72, .96, out=.012); [W.box((X, .82, .0), (.12, .20, .05), IRN, bevel=.01) for X in (-1.1, 1.2)]
    W.box((-86.0, y, 29.3), (1.2, .7, 1.2), M('planks', '#8a6138', 2.), bevel=0); [board((-86.0, y + .02 + k * .225, 29.3 + s * .60), (1.22, .20, .03), OAK, k) for k in range(3) for s in (-1, 1)]; [board((-86.0 - .5 + i * .25, y + .70, 29.3), (.24, .03, 1.24), OAK, i) for i in range(5)]
    # along the walls
    drum(-68.0, y, 47.3, 70, 1.05); drum(-94.0 + .4, y, 36.9 + .0, 90, .8); pallet(-68.2, y, 45.0, 8, 4); coil(-67.6, y, 43.4, .38, 5); hydrant(-83.0, y, 26.9, 180); [cone_(x, y, z, a) for x, z, a in ((-82.6, 28.6, 10), (-73.6, 28.4, 40), (-70.6, 41.0, 0))]; tarp(-91.6, y, 47.6, 2.6, 2.0, 1.15, 30, None, 4) if False else None
    [W.put(k, x, y, z, q.uniform(0, 360), s) for x, z, k, s in ((-89.2, 41.0, 'shrubB', 1.7), (-89.0, 49.9, 'shrubA', 1.5), (-73.0, 50.0, 'shrubC', 1.6), (-94.2, 40.8, 'agave', 1.4), (-67.0, 41.0, 'shrubB', 1.5), (-94.1, 45.7, 'amph', 1.1), (-67.1, 27.0, 'agave', 1.3), (-83.4, 27.0, 'shrubA', 1.2) if False else (-94.2, 27.0, 'shrubA', 1.4))]
    [W.put(q.choice(['weed', 'grassA', 'grassB']), x, y, z, q.uniform(0, 360), q.uniform(.4, .9)) for x, z in [(q.uniform(-94, -67), 26 + 5.2 * q.randint(1, 3) + q.uniform(-.1, .1)) for _ in range(16)] + [(-95 + 4.8 * q.randint(1, 6), q.uniform(27, 40)) for _ in range(16)]]
    lamps = [(-94.4, 11.6, 30), (-88.4, 13.4, 41.2), (-82.4, 11.9, 27.0), (-73.6, 11.9, 27.0), (-66.4, 11.4, 41)]
    for a, b, s in ((1, 2, 1.1), (1, 0, .8), (2, 3, .5), (3, 4, 1.0)): span(lamps[a], lamps[b], s, 'bulb', int(np.linalg.norm(V(*lamps[a]) - V(*lamps[b])) / 1.1))
    for i in (0, 4): x, h, z = lamps[i]; W.lathe((x, y, z), [(.10, 0), (.07, .3), (.05, h - y), (0, h - y + .05)], OAKD, 8)
def hall():
    """behind the door of the shop: the leaf is a model of its own (shopdoor in gear.py), so what is behind it is really there"""
    x0, x1, z0, z1, h = .15, 2.65, 1.2, 3.76, 2.75; w = M('plaster', '#d9b98a', 2.2, wear=.3, dirt=.25); q = np.random.RandomState(5)
    W.quad((x0, 0, z1), (x0, 0, z0), (x0, h, z0), (x0, h, z1), w); W.quad((x1, 0, z0), (x1, 0, z1), (x1, h, z1), (x1, h, z0), w); W.quad((x0, h, z0), (x1, h, z0), (x1, h, z1), (x0, h, z1), OAKD)
    with W.at((x0 + x1) / 2, 0, z0): wall(x1 - x0, h, [(-.55, .55, 0, 2.15, 0)], w, 0, .41)
    with W.at((x0 + x1) / 2, 0, z1, 180): wall(x1 - x0, h, [(-.40 - .2, .80 - .2, 0, 2.2, 1)], w, 0, .02)
    [board(((x0 + x1) / 2, -.02, z0 + .11 + i * .215), (x1 - x0, .035, .205), M('planks', '#8f6a48', 1.6, wear=.3), i) for i in range(12)]; board((1.2, -.02, z1 + .12), (1.2, .035, .24), M('planks', '#8f6a48', 1.6), 2); [W.box((x0 + .02 + s * (x1 - x0 - .04), 0, (z0 + z1) / 2), (.05, .92, z1 - z0), M('paintwood', '#3a7a72', 1.4, wear=.5), bevel=.01) for s in (0, 1)]
    # the way through to the living room: a sill, and the curtain pushed to one side
    board((1.4, -.012, .79), (1.10, .035, .84), M('planks', '#8f6a48', 1.6), 3); drawn(1.98, z0 + .09, 1); W.pipe([(.78, 2.24, z0 + .09), (2.36, 2.24, z0 + .09)], .02, BRZ, 7)
    # a shelf with the kettle and the cups, coats on their hooks, boots under them
    board((x1 - .17, 1.42, 2.5), (.30, .04, 1.5), OAK, 1); [W.box((x1 - .12, 1.26, z), (.2, .16, .03), IRN, bevel=.005) for z in (1.95, 3.05)]
    with W.at(x1 - .19, 1.46, 2.3): W.lathe((0, 0, 0), [(.10, 0), (.125, .02), (.13, .08), (.11, .16), (.06, .19), (.06, .20), (.02, .215), (.022, .235), (0, .245)], M('panel', '#c8402c', 1., wear=.5), 18); W.pipe([(0, .06, .11), (0, .12, .19), (0, .17, .22)], [.028, .02, .014], M('panel', '#c8402c', 1., wear=.5), 8); W.pipe([(0, .15, -.11), (0, .28, -.08), (0, .32, 0), (0, .28, .08), (0, .15, .11)], .010, IRN, 6)
    [W.lathe((x1 - .17 + q.uniform(-.04, .04), 1.46, 2.62 + i * .15), [(0, .005), (.03, 0), (.042, .03), (.044, .09), (.038, .09), (.036, .02)], M('plain', c_, .6), 12) for i, c_ in enumerate(('#e8dcc0', '#3f8f94', '#e2a33a', '#e8dcc0'))]; W.put('jar', x1 - .15, 1.46, 1.95, 20, 1.2, '#d8a066')
    board((x0 + .03, 1.62, 2.45), (.03, .11, 1.5), OAK, 3, R=None); [W.pipe([(x0 + .05, 1.68, z), (x0 + .13, 1.66, z), (x0 + .15, 1.71, z)], .010, BRZ, 6) for z in np.linspace(1.9, 3.0, 5)]
    for z, c_, l in ((1.9, '#d9a02c', .95), (2.45, '#4a5f86', .80), (3.0, '#8a5a3a', .6)): W.lathe((x0 + .13, 1.68 - l, z), [(.15, 0), (.155, .02), (.12, l * .5), (.13, l * .78), (.07, l * .95), (.02, l)], M('canvas', c_, 1., dirt=.2), 14, R=np.diag([.62, 1., 1.15]))
    [W.box((x0 + .16, 0, z), (.26, .07, .10), M('plain', '#3b2a20', .6), bevel=.02) or W.cyl((x0 + .10, .05, z), .05, .22, M('plain', '#3b2a20', .6), 10) for z in (2.0, 2.14, 2.62, 2.76)]; W.box((1.4, .016, 2.9), (1.1, .012, .62), M('wicker', '#b89a68', .7, dirt=.3), bevel=.004)
    W.put('bulb', 2.42, 2.64, 1.42, 0, 1.0); W.light(2.3, 2.3, 1.7, '#ffc27a', 1.5); W.light(1.4, 2.25, 2.6, '#ffc27a', 1.6)      # in the corner, out of the way of the camera
def drawn(x, z, s):
    """a curtain pushed together beside the way through, from x on to the right, 2.2 m long. s: which way it looks along z"""
    c = M('canvas', '#7a2f2a', 1.2, dirt=.2); X = np.linspace(0, .34, 40); k = len(X); P = [(x + a * (1. - .22 * math.sin(math.pi * t)), .04 + 2.18 * t, z + .045 * math.sin(a * 92)) for t in (0, .33, .66, 1) for a in X]
    T_ = [t for j in range(3) for i in range(k - 1) for t in ([j * k + i, j * k + i + 1, (j + 1) * k + i + 1], [j * k + i, (j + 1) * k + i + 1, (j + 1) * k + i])]; N = [V(-.8 * math.cos(a * 92), 0, .6 * s) for t in range(4) for a in X]; W.mesh(P, T_ if s > 0 else [t[::-1] for t in T_], [(a * 3., t * 2.1) for t in (0, .33, .66, 1) for a in X], c, n=N)
def strip_at(c_, prof):
    with W.at(0, 0, 0, c_[3]):
        with W.at(c_[0], 0, c_[2]): strip(c_[1], prof, ASH)
def chair(x, z, a, c, patch, s=1.):
    """an armchair that has been sat in for years: round arms, a cushion, a patch"""
    m, dk = M('canvas', c, 1.1, dirt=.3, wear=.3), M('canvas', c, 1.1, dirt=.55); dk.tint = dk.tint * .72
    with W.at(x, 0, z, a, R=yaw(a) @ np.diag([s, s, s])):
        [W.lathe((X, 0, Z), [(.045, 0), (.06, .06), (.05, .13)], OAKD, 10) for X in (-.36, .36) for Z in (-.30, .32)]
        W.box((0, .12, .02), (.86, .20, .80), dk, bevel=.06); W.box((0, .30, .08), (.58, .17, .66), m, bevel=.07); W.box((0, .28, -.33), (.84, .74, .20), m, bevel=.09, R=rot(-9)); W.box((0, .42, -.20), (.54, .50, .13), dk, bevel=.06, R=rot(-11))
        for X in (-1, 1): W.box((X * .39, .14, .04), (.17, .40, .76), m, bevel=.05); W.lathe((X * .39, .55, -.36), [(0, 0), (.115, .015), (.12, .06), (.12, .74), (.115, .79), (0, .805)], m, 18, R=rot(90)); W.lathe((X * .39, .55, .446), [(0, 0), (.05, .004), (.055, 0)], OAK, 14, R=rot(90))
        W.quad((.10, .478, .10), (.10, .478, .30), (.30, .478, .28), (.29, .478, .09), M('canvas', patch, .5)); W.quad((-.30, .47, .42), (-.12, .47, .42), (-.13, .33, .425), (-.29, .33, .425), M('canvas', patch, .5)) if 0 else None
def home():
    """Hob's living room behind the shop: through the front door and the hall, or down through the hole that Dennis made (what is solid: quay.py). In the opening, planks lie over the hole until he comes (quay_film.js)"""
    x0, x1, z0, z1, h = -4.4, 3.0, -3.72, .38, 3.35; q = np.random.RandomState(21); w = M('plaster', '#d8b98a', 2.4, wear=.25, dirt=.25); w2 = M('paintwood', '#2f7a74', 1.5, wear=.5, dirt=.2); TR = M('plaster', '#efe3c8', 1.6, wear=.3, dirt=.2); hx0, hx1, hz0, hz1 = -2.0, -.4, -1.35, .15
    with W.set(solid=False):
        # floor, walls, a painted lower half with its rail
        n = 20; [board((0.5 * (x0 + x1) + (0 if i % 3 else .01), -.02, z0 + (i + .5) * (z1 - z0) / n), (x1 - x0, .035, (z1 - z0) / n - .008), M('planks', ['#9a6c44', '#8a5f3c', '#a5774c'][i % 3], 1.6, wear=.35), i) for i in range(n)]
        for X, Z, a, L in ((0.5 * (x0 + x1), z0, 0, x1 - x0), (x0, .5 * (z0 + z1), 90, z1 - z0), (x1, .5 * (z0 + z1), -90, z1 - z0), (.5 * (x0 + x1), z1, 180, x1 - x0)):
            with W.at(X, 0, Z, a):
                gap = a == 180; g0, g1 = -2.65, -1.55; wall(L, h, [(g0, g1, 0, 2.15, 0)] if gap else [(-1.27, -.03, 1.22, 2.47, 0)] if a == 0 else [], w, 0., .41 if gap else .14); runs = ((-L / 2, g0 - .07), (g1 + .07, L / 2)) if gap else ((-L / 2, L / 2),)       # gap: the way through to the hall
                for l, r_ in runs: k = max(1, round((r_ - l) / .24)); e = (r_ - l) / k; m_ = (l + r_) / 2; [W.box((l + (i + .5) * e, .12, .012), (e - .012, .92, .022), w2, bevel=.006) for i in range(k)]; W.box((m_, 0, .022), (r_ - l, .13, .04), TR, bevel=.012); W.box((m_, 1.03, .028), (r_ - l, .05, .055), TR, bevel=.014)
                W.box((0, h - .12, .03), (L, .12, .06), TR, bevel=.02)
                if gap: [W.box((x_, 0, .02), (.09, 2.15, .06), TR, bevel=.012) for x_ in (g0 - .045, g1 + .045)]; W.box(((g0 + g1) / 2, 2.15, .02), (g1 - g0 + .18, .10, .06), TR, bevel=.012)
                [stain(k_, x_, h - .75, 1.2, 1.3, flip=f_) for k_, x_, f_ in [(q.choice(['drip1', 'drip2']), x_, q.rand() < .5) for x_ in np.arange(-L / 2 + .9, L / 2 - .5, 2.3)] if not (gap and x_ < -.9)]
        # the ceiling: boards round the hole, beams, what is left of the attic above it, and the sky
        for a, b, c, d in ((x0, hx0, z0, z1), (hx1, x1, z0, z1), (hx0, hx1, z0, hz0), (hx0, hx1, hz1, z1)):
            k = max(1, round((d - c) / .22))
            for i in range(k):
                Z = c + (i + .5) * (d - c) / k; l, r_ = a - (q.uniform(-.02, .0) if a == hx1 else 0), b + (q.uniform(0, .02) if b == hx0 else 0)
                if hz0 < Z < hz1: l, r_ = l - (q.uniform(0, .22) if a == hx1 else 0), r_ + (q.uniform(0, .22) if b == hx0 else 0)
                board(((l + r_) / 2, h, Z), (r_ - l, .03, (d - c) / k - .006), M('planks', '#c9a878', 1.6, wear=.35, dirt=.2), i)
        for X in (-3.6, -2.35, -.05, 1.3, 2.4): W.box((X, h - .16, (z0 + z1) / 2), (.13, .17, z1 - z0), OAKD, bevel=.02)
        dk = M('planks', '#a5805a', 1.4, dirt=.3); [W.quad((hx0 - .25, h + .03, Z), (hx1 + .25, h + .03, Z), (hx1 + .25, 4.82, Z), (hx0 - .25, 4.82, Z), dk) if s > 0 else W.quad((hx1 + .25, h + .03, Z), (hx0 - .25, h + .03, Z), (hx0 - .25, 4.82, Z), (hx1 + .25, 4.82, Z), dk) for Z, s in ((hz0 - .2, 1), (hz1 + .2, -1))]
        W.quad((hx0 - .25, h + .03, hz1 + .2), (hx0 - .25, h + .03, hz0 - .2), (hx0 - .25, 4.82, hz0 - .2), (hx0 - .25, 4.82, hz1 + .2), dk); W.quad((hx1 + .25, h + .03, hz0 - .2), (hx1 + .25, h + .03, hz1 + .2), (hx1 + .25, 4.82, hz1 + .2), (hx1 + .25, 4.82, hz0 - .2), dk)
        for i in range(9): an = i / 9 * 6.28; board((-1.2 + math.cos(an) * 1.12, 4.36 + q.uniform(-.06, .06), -.6 + math.sin(an) * 1.0), (.15, .035, q.uniform(.35, .7)), OAKD if i % 2 else OAK, i, R=yaw(90 - math.degrees(an)) @ rot(q.uniform(8, 38)))
        # window in the back wall, a real one: one looks out on what lies behind the house, by day and by night
        with W.at(-1.35, 1.22, z0):
            [W.box((X, -.03, .05), (.05, 1.31, .06), TR, bevel=.01) for X in (-.63, 0, .63)]; [W.box((0, y_, .05), (1.3, .05, .06), TR, bevel=.01) for y_ in (-.03, .60, 1.25)]; W.box((0, -.09, .10), (1.5, .05, .22), TR, bevel=.015); W.pipe([(-.95, 1.42, .11), (.95, 1.42, .11)], .016, BRZ, 8)
            for s in (-1, 1):
                X = np.linspace(.46, .92, 16) * s; P = [(a, y_, .11 + .028 * math.sin(a * 46)) for y_ in (-.25, 1.42) for a in X]; k = 16; T_ = [t for i in range(k - 1) for t in ([i, i + 1, k + i + 1], [i, k + i + 1, k + i])]; W.mesh(P, T_ if s > 0 else [t[::-1] for t in T_], [(a * 1.6, y_) for y_ in (0, 1.6) for a in X], M('canvas', '#b8482f', .9, dirt=.15), n=[V(-.5 * math.cos(a * 46), 0, .85) for _ in (0, 1) for a in X])
            W.put('jar', -.42, -.04, .11, 20, 1.); W.lathe((.34, -.04, .11), [(.06, 0), (.085, .10), (.09, .11), (.07, .11)], M('plain', '#c9683f', .6), 14); [W.put('grassB', .34, .05, .11, a, .35) for a in (0, 70)]
        # the stove with its fire, the pipe, the kettle on a letter; shelf and pans above
        with W.at(1.95, 0, z0 + .36):
            ir, en = M('steel', '#3a3d44', 1.2, wear=.5, dirt=.3), M('panel', '#c8402c', 1.6, wear=.45, dirt=.2); W.box((0, .10, 0), (1.02, .74, .60), en, bevel=.03); W.box((0, .84, .01), (1.10, .05, .68), ir, bevel=.015); [W.lathe((X, 0, Z), [(.05, 0), (.03, .10)], ir, 8) for X in (-.42, .42) for Z in (-.22, .22)]
            for X, y_, a, b in ((-.24, .24, .42, .40), (.26, .24, .40, .40)): W.box((X, y_, .295), (a, b, .03), ir, bevel=.012); W.pipe([(X - .12, y_ + b + .03, .31), (X - .12, y_ + b + .03, .36), (X + .12, y_ + b + .03, .36), (X + .12, y_ + b + .03, .31)], .011, BRZ, 7)
            [W.box((-.36 + i * .06, .32, .312), (.028, .20, .006), M('plain', '#ff7a24', 1., 1.), bevel=0) for i in range(5)]; [W.cyl((-.36 + i * .18, .76, .30), .028, .03, BRZ, 12, R=rot(90)) for i in range(5)]; [W.lathe((X, .89, .02), [(.15, 0), (.15, .012), (.12, .014), (0, .010)], ir.but(tint='#24262b'), 22) for X in (-.26, .27)]
            W.lathe((.0, .86, -.24), [(.075, 0), (.075, 2.6)], ir, 16); [W.lathe((0, y_, -.24), [(.09, 0), (.09, .05)], ir, 16) for y_ in (1.2, 1.9, 2.5)]
            with W.at(-.26, .905, .02, 25): W.quad((-.17, .002, .13), (.15, .002, .15), (.15, .002, -.10), (-.17, .002, -.10), M('plain', '#f0e6cc', 1.)); W.quad((-.12, .0035, .125), (.10, .0035, .135), (.10, .0035, .105), (-.12, .0035, .10), M('plain', '#2c4f94', 1.))
            with W.at(-.26, .91, .02, -60): k = M('panel', '#2f8f94', 1., wear=.5); W.lathe((0, 0, 0), [(.12, 0), (.15, .02), (.155, .09), (.13, .18), (.07, .215), (.07, .225), (.02, .24), (.025, .262), (0, .275)], k, 22); W.pipe([(0, .07, .13), (0, .14, .22), (0, .20, .255)], [.034, .024, .017], k, 10); W.pipe([(0, .17, -.13), (0, .32, -.10), (0, .37, 0), (0, .32, .10), (0, .17, .13)], .012, OAKD, 8)
            W.lathe((.27, .905, .02), [(.13, 0), (.15, .02), (.15, .13), (.155, .14), (.14, .14), (.13, .03), (0, .03)], ir, 20); W.pipe([(.40, 1.02, .06), (.66, 1.06, .16)], .013, ir, 7)
        board((1.75, 1.95, z0 + .17), (2.2, .045, .28), OAK, 2); [W.box((X, 1.78, z0 + .12), (.03, .18, .20), IRN, bevel=.005) for X in (.85, 1.45, 2.65)]; [W.lathe((.80 + i * .17, 1.995, z0 + .18), [(0, .005), (.035, 0), (.05, .035), (.052, .105), (.045, .105), (.042, .02)], M('plain', c, .6), 14) for i, c in enumerate(('#e8dcc0', '#c8402c', '#3f8f94', '#e2a33a', '#e8dcc0'))]; [W.put('jar', 2.35 + i * .20, 1.995, z0 + .17, i * 50, 1.1) for i in range(3)]
        W.pipe([(.75, 1.70, z0 + .10), (1.55, 1.70, z0 + .10)], .012, BRZ, 7); [W.lathe((X, 1.42 - r_ * .4, z0 + .07), [(0, .012), (r_ - .012, .014), (r_, .03), (r_ + .012, .0)], M('steel', c, .8, wear=.4), 20, R=rot(90)) or W.box((X, 1.42 + r_ * .5, z0 + .085), (.022, .22, .014), IRN, bevel=.003) for X, r_, c in ((.88, .11, '#c98a5a'), (1.18, .085, '#8b9096'))]
        # shelves full of what is waiting to be mended
        with W.at(-3.35, 0, z0 + .20):
            [W.box((X, 0, 0), (.05, 2.35, .36), OAKD, bevel=.01) for X in (-.82, .82)]; [board((0, y_, 0), (1.62, .04, .36), OAK, i) for i, y_ in enumerate((.10, .62, 1.14, 1.66, 2.30))]; r = np.random.RandomState(3)
            for y_ in (.14, .66, 1.18, 1.70):
                X = -.70
                while X < .66:
                    k = r.randint(5); b = r.uniform(.12, .30); c = M(['panel', 'paintwood', 'planks', 'cardboard'][r.randint(4)], r.choice(['#c8402c', '#d9a02c', '#3f8f94', '#e8dcc0', '#7f9163', '#4a5f86']), .8, wear=.45)
                    if k == 0: W.box((X + .14, y_, .02), (.28, .22, .20), c, bevel=.05); W.lathe((X + .08, y_ + .11, .12), [(.06, 0), (.06, .008), (0, .01)], IRN, 14, R=rot(90)); W.box((X + .20, y_ + .07, .122), (.08, .09, .008), M('plain', '#ffcf7a', 1., .35), bevel=0); b = .32
                    elif k == 1: W.lathe((X + .09, y_, .02), [(.08, 0), (.09, .02), (.07, .14), (.075, .2), (0, .22)], c, 16); b = .21
                    elif k == 2: [W.box((X + .025 + i * .05, y_, .0), (.042, r.uniform(.22, .32), .22), M('paintwood', r.choice(['#8a3a2a', '#2f5f5a', '#c9a24a', '#3a4a6a', '#d8ccb0']), .8), bevel=.006) for i in range(4)]; b = .23
                    elif k == 3: W.lathe((X + .11, y_ + .11, -.02), [(.105, 0), (.11, .03), (.10, .06), (.085, .062), (0, .05)], c, 22, R=rot(90)); W.box((X + .108, y_ + .11, .036), (.008, .075, .004), IRN, bevel=0); W.box((X + .13, y_ + .105, .036), (.05, .008, .004), IRN, bevel=0); b = .25
                    else: W.box((X + .12, y_, 0), (.24, r.uniform(.12, .28), .24), c, bevel=.012); b = .27
                    X += b + .03
            W.put('jar', -.5, 2.34, 0, 0, 1.2); W.box((.2, 2.34, 0), (.5, .22, .3), M('cardboard', '#c99a62', 1.), bevel=.01)
        # chairs, a rug, a lamp on a crate, a tall lamp
        for r_, y_, c in ((1.32, .018, '#a5432f'), (1.14, .021, '#e2c58a'), (1.0, .024, '#2f6f78'), (.55, .027, '#e2a33a'), (.42, .030, '#a5432f')): W.lathe((0, 0, 0), [(r_, 0), (r_ - .01, .003), (0, .003)], M('canvas', c, .8, dirt=.35), 44, R=np.array([[1.25, 0, 0], [0, 1, 0], [0, 0, 1.]])) if 0 else rug(-1.25, y_, -1.55, r_ * 1.22, r_, M('canvas', c, .8, dirt=.35))
        chair(-3.35, -1.75, 62, '#4f7a55', '#d9a02c', 1.12); chair(.55, -2.70, -14, '#b4552f', '#3f7f8a', 1.0)
        W.box((-3.75, .02, -2.72), (.46, .44, .42), M('planks', '#a5774c', 1.2, wear=.4), bevel=.015); W.lathe((-3.75, .46, -2.72), [(.09, 0), (.10, .015), (.03, .03), (.025, .10), (.06, .17), (.055, .24), (.018, .30)], M('panel', '#3f8f94', .8), 18); W.lathe((-3.75, .74, -2.72), [(.20, 0), (.12, .24)], M('canvas', '#ffd9a0', .8, .62), 24); W.lathe((-3.75, .981, -2.72), [(.12, 0), (0, 0)], M('plain', '#ffe9c0', 1., .8), 20)
        W.light(-3.75, 1.10, -2.55, '#ffcf96', 2.4); W.light(-3.5, .70, -2.25, '#ffcf96', 1.0)
        W.pipe([(.35, h, -1.75), (.35, 2.62, -1.75)], .008, IRN, 6); W.lathe((.35, 2.42, -1.75), [(.24, 0), (.22, .03), (.09, .17), (.04, .22), (0, .22)], M('panel', '#2f7a74', 1., wear=.4), 26); W.lathe((.35, 2.425, -1.75), [(0, 0), (.20, .0), (.215, .012)], M('plain', '#ffe2b0', 1., 1.), 22); W.light(.35, 2.26, -1.75, '#ffe0b4', 4.2); W.light(.35, 1.7, -1.0, '#ffe0b4', 1.8); W.light(1.7, 1.5, -2.2, '#ffd9a8', 1.3); W.light(1.7, .45, -2.8, '#ff8a40', .9); W.light(-1.2, 3.1, -.6, '#8fb0ff', .5); W.light(-1.2, 4.1, -.6, '#ffe0b4', 1.2)
        # left: posters, and the pale shape of a ladder that somebody has borrowed. Right: coats
        with W.at(x0, 0, (z0 + z1) / 2, 90):
            pic('regatta', -1.35, 1.95, .55, .74, out=.02); pic('dance', 1.45, 1.95, .52, .70, out=.02); g = w.but(tint='#f3dcb4'); [W.box((X, 1.20, .004), (.055, 1.72, .006), g, bevel=0) for X in (-.24, .24)]; [W.box((0, 1.34 + i * .27, .004), (.46, .045, .006), g, bevel=0) for i in range(6)]; [W.pipe([(X, 2.78, .01), (X, 2.76, .12), (X, 2.83, .15)], .014, IRN, 6) for X in (-.24, .24)]
        with W.at(x1, 0, (z0 + z1) / 2, -90):
            board((.55, 1.62, .03), (1.5, .11, .03), OAK, 3); [W.pipe([(X, 1.68, .05), (X, 1.66, .13), (X, 1.71, .15)], .010, BRZ, 6) for X in np.linspace(0, 1.1, 4)]; [W.lathe((X, 1.68 - l, .13), [(.15, 0), (.155, .02), (.12, l * .5), (.13, l * .78), (.07, l * .95), (.02, l)], M('canvas', c, 1., dirt=.2), 14, R=np.diag([1.15, 1., .62])) for X, c, l in ((0, '#d9a02c', .95), (.72, '#4a5f86', .8))]
        # the wall to the shop: the curtain, a chest with a radio
        with W.at(-2.9, 0, z1 - .27, 180):
            W.box((0, .06, 0), (1.3, .84, .46), M('paintwood', '#c9a24a', 1.3, wear=.5), bevel=.02); [W.box((X, .14 + i * .25, .235), (.56, .21, .02), M('paintwood', '#d8b45c', 1.3, wear=.5), bevel=.012) or W.cyl((X, .245 + i * .25, .24), .02, .03, BRZ, 10, R=rot(90)) for X in (-.31, .31) for i in range(3)]
            W.box((-.3, .90, 0), (.50, .32, .22), M('planks', '#8a4a2a', 1.), bevel=.04); W.lathe((-.42, 1.06, .112), [(.10, 0), (.10, .008), (0, .01)], M('wicker', '#d8c08a', .4), 20, R=rot(90)); W.box((-.17, 1.02, .114), (.16, .09, .008), M('plain', '#ffcf7a', 1., .5), bevel=0); W.put('jar', .3, .90, 0, 10, 1.2); W.put('jar', .5, .90, .05, 70, .9)
        drawn(2.06, z1 - .13, -1); W.pipe([(.72, 2.32, z1 - .13), (2.48, 2.32, z1 - .13)], .02, BRZ, 7)
def rug(x, y, z, a, b, m):
    k = 40; P = [(x, y, z)] + [(x + math.cos(i / k * 2 * math.pi) * a, y, z + math.sin(i / k * 2 * math.pi) * b) for i in range(k)]; W.mesh(P, [[0, 1 + (i + 1) % k, 1 + i] for i in range(k)], [(p[0], p[2]) for p in P], m, n=[V(0, 1, 0)] * len(P))
def shop():
    m, dk = stucco('#efdcb2', .12), M('panel', '#2f7f78', 1.8, wear=.6, dirt=.2); q = np.random.RandomState(8); X0, H, D = 7.5, 4.6, 4.
    with W.at(-81, 8., 45.6, 180):
        holes = [(-6.0, -1.2, 0, 3.3, 0), (.6, 1.8, 0, 2.2, 1), (3.3, 5.5, 1., 2.5, 0)]
        with W.at(0, 0, D): wall(2 * X0, H, holes, m, 0., .24, y0=-.5); W.box((-3.6, 3.3, .02), (5.6, .30, .20), OAKD, bevel=.03); [W.box((-3.6 + s * 2.55, 0, .03), (.34, 3.3, .16), ASH, bevel=.03) for s in (-1, 1)]
        for a, w in ((90, D), (-90, D), (180, X0)):
            with W.at(0, 0, 0, a): wall(2 * w, H, [(.73, 1.97, 1.22, 2.47, 0)] if a == 180 else [(-.7, .7, 1.2, 2.6, 0)], m, D if a == 180 else X0, .14 if a == 180 else .2, y0=-.5); ([W.put(k_, 1.35, 1.22 + y_, D, 0, (1.24, 1, 1)) for k_, y_ in (('sill', 0), ('head', 1.27))] if a == 180 else None); (window2(0, 1.2, X0, 0, 1.4, 1.4, True, False, None) if a != 180 else None); [stain(q.choice(['drip1', 'drip2']), X, H - .95, 1.5, 1.6, (D if a == 180 else X0), q.rand() < .5) for X in np.arange(-w + 1.2, w - .6, 2.1)]
        for sx in (-1, 1):
            for sz in (-1, 1): [W.box((sx * (X0 - .14 + (.02 if i % 2 else 0)), -.1 + i * .47, sz * (D - .14 + (0 if i % 2 else .02))), (.62 if i % 2 else .42, .455, .42 if i % 2 else .62), ASH, bevel=.03) for i in range(10)]
        foot_ = [(.09, 0), (.09, .42), (.05, .47), (0, .47)]; [(lambda c_: strip_at(c_, foot_))(c_) for c_ in ((0, 2 * D, X0, 90), (0, 2 * D, X0, -90), (0, 2 * X0, D, 180), (-3.56 - .02, 7.96, D, 0), (4.72, 5.56, D, 0))]; band(2 * X0, 2 * D, [(0, 0), (.08, .04), (.10, .14), (.22, .22), (.30, .34), (.30, .46), (0, .46)], STONE, H - .35)
        for X, Z, sx, sz in ((0, D + .02, 2 * X0 + .5, .36), (0, -D - .02, 2 * X0 + .5, .36), (X0 + .06, 0, .36, 2 * D), (-X0 - .06, 0, .36, 2 * D)): W.box((X, H + .1, Z), (sx, .52, sz), m, bevel=.02); W.box((X, H + .62, Z), (sx + .12, .10, sz + .12), STONE, bevel=.03)
        a0, a1, b0, b1 = -2.25, -.15, -1.55, .35       # the shaft down to the living room, as in home()
        for l, r_, f, g in ((-X0, a0, -D, D), (a1, X0, -D, D), (a0, a1, -D, b0), (a0, a1, b1, D)): W.slab([(l, g), (r_, g), (r_, f), (l, f)], H, H + .22, M('concrete', '#b3a692', 3., dirt=.45), bevel=0)
        # inside, behind the half open gate
        with W.at(-3.6, 0, D - .24):
            back = M('brick', '#b98d70', 1.8, dirt=.3); B = 2.4; Hh = 2.6; W.quad((-Hh, 0, -B), (Hh, 0, -B), (Hh, 3.4, -B), (-Hh, 3.4, -B), back); W.quad((-Hh, 0, 0), (-Hh, 0, -B), (-Hh, 3.4, -B), (-Hh, 3.4, 0), back); W.quad((Hh, 0, -B), (Hh, 0, 0), (Hh, 3.4, 0), (Hh, 3.4, -B), back); W.quad((-Hh, 3.4, -B), (Hh, 3.4, -B), (Hh, 3.4, 0), (-Hh, 3.4, 0), OAKD); W.quad((-Hh, .012, .24), (Hh, .012, .24), (Hh, .012, -B), (-Hh, .012, -B), M('concrete', '#8a8278', 3., dirt=.5))
            pic('tools', -1.15, 1.95, 2.3, 1.15, z=-B, out=.03, glow=.30); W.box((-1.15, .82, -B + .35), (2.6, .07, .7), OAK, bevel=.01); W.box((-1.15, 0, -B + .35), (2.5, .82, .6), dk, bevel=.02); [W.box((-2.0 + i * .57, .5 - k * .22, -B + .66), (.50, .18, .02), M('panel', '#3b958c', 1.2, wear=.5), bevel=.006) for i in range(4) for k in range(2)]
            [W.put('jar', -2.1 + i * .24, .89, -B + .3 + (i % 2) * .15, i * 40, 1.) for i in range(7)]; [W.box((1.3, yy, -B + .3), (1.9, .05, .55), OAKD, bevel=0) for yy in (.55, 1.15, 1.75, 2.35)]; [W.box((.55 + (i % 4) * .48, [.60, 1.20, 1.80][i // 4], -B + .3), (.36, q.uniform(.22, .42), .36), M(['cardboard', 'panel', 'planks'][q.randint(3)], q.choice(['#d8a066', '#5f8fa0', '#b8412f', '#cfc3a5']), 1.), bevel=.01) for i in range(12)]
            tyre((1.9, .02, -.7), .5, .22); tyre((1.9, .24, -.7), .5, .22); W.cyl((.4, .0, -1.1), .22, .75, M('panel', '#c8402c', 1., wear=.6), 14); W.put('bulb', -1.1, 2.9, -1.2, 0, 1.6); W.light(-1.1, 2.4, -.9, '#ffc27a', 3.2); W.light(1.2, 2.4, -.7, '#ffc27a', 2.2); W.light(-.2, 1.6, .9, '#ffc27a', 1.6)
            n = 9       # the gate, two thirds up
            for i in range(n):
                y0 = 2.32 + i * .11; W.lathe((-2.40, y0 + .055, .12), [(.062, 0), (.062, 4.8)], dk, 8, a0=-10, a1=190, R=rot(0, 0, -90) if False else np.array([[0, 1, 0], [-1, 0, 0], [0, 0, 1.]]).T @ np.diag([1., 1, 1])) if False else W.box((0, y0, .10), (4.8, .10, .07), dk, bevel=.03)
            W.box((0, 2.20, .10), (4.8, .12, .12), IRN, bevel=.02); [pic('hazard', -1.8 + i * 1.2, 2.26, 1.2, .09, z=.165) for i in range(4)]
        door2(1.2, 0, D, 0, M('planks', '#c95a40', 1.4), 1.2, 1.6, cut=True, deep=.2, leaf=False); hall(); home(); window2(4.4, 1., D, 0, 2.2, 1.5, True, True, None); awning2(4.4, 3.35, D + .02, 0, 3.4, 1.5, '#e2a33a'); W.put('lantern', 2.35, 2.35, D + .02, 0, 1.); W.light(2.4, 2.4, D + .5, '#ffc27a', .6)
        # the sign on its frame, bulbs round it
        W.box((-.4, H + .75, D - .10), (6.5, 1.62, .10), M('paintwood', '#24364f', 1.2), bevel=.03)
        with W.at(-.4, H + 1.56, D - .03): pic('fixes', 0, 0, 6.2, 1.55)
        [W.beam((X, H + .3, D - 1.3), (X, H + 1.9, D - .16), .07, .07, IRN) for X in (-3, 2.2)]; [W.box((X, H + .2, D - .18), (.10, .7, .08), IRN, bevel=.01) for X in (-3., -.4, 2.2)]
        for X in np.linspace(-3.55, 2.75, 14): [W.lathe((X, yy, D - .0), [(.045, 0), (.062, .035), (.045, .09), (0, .11)], M('plain', '#ffdca0', 1, .72), 8, R=rot(90)) for yy in (H + .79, H + 2.33)]
        [W.light(X, H + 1.6, D + .7, '#ffc27a', .7) for X in (-2.6, -.4, 1.8)]
        # the roof: dome, chimney, the hole Dennis made, a tank, an aerial, a line of washing
        W.dome((4.6, H + .2, -1.2), 1.9, 1.5, TILET, 28, 8); W.lathe((4.6, H + .1, -1.2), [(2.15, 0), (2.15, .22), (1.95, .30), (1.9, .30)], STONE, 28); W.lathe((4.6, H + 1.7, -1.2), [(.2, 0), (.14, .3), (.05, 1.4), (.16, 1.5), (0, 1.75)], BRZ, 12); chimney2(-6.2, H + .2, -2.4, 1.5)
        r_ = np.random.RandomState(4)      # broken edges round the hole, in two rows
        for i in range(22): an = (i + r_.uniform(-.25, .25)) / 22 * 6.28; board(tuple(V(-1.2 + math.cos(an) * 1.42, H + .225 + .02 * (i % 3), -.6 + math.sin(an) * 1.34)), (.20, .035, r_.uniform(.62, 1.0)), OAKD if i % 2 else OAK, i, R=yaw(90 - math.degrees(an)) @ rot(-r_.uniform(1, 7)))
        for i in range(19): an = i / 19 * 6.28; k = r_.uniform(1.4, 1.95); board(tuple(V(-1.2 + math.cos(an) * 1.55, H + .28 + r_.uniform(.02, .16), -.6 + math.sin(an) * 1.5)), (.16, .035, k - .8), OAKD if i % 2 else OAK, i, R=yaw(90 - math.degrees(an)) @ rot(-r_.uniform(5, 32)))
        [W.box((-1.2 + math.cos(a) * d, H + .23, -.6 + math.sin(a) * d), (s, s * .6, s * .8), CONC, a=a * 60, bevel=.02) for a, d, s in ((.4, 1.9, .3), (2.2, 2.1, .22), (3.9, 1.8, .34), (5.1, 2.3, .2), (5.6, 1.7, .26))]
        W.put('dish', -4.6, H + .2, 1.6, -30, 1.7); W.cyl((-3.6, H + .5, -2.6), .7, 1.3, OAK, 18, bevel=.01); [W.lathe((-3.6, H + .5 + h, -2.6), [(.705, 0), (.73, .01), (.73, .06), (.705, .07)], IRN, 18) for h in (.15, .62, 1.08)]; W.lathe((-3.6, H + 1.8, -2.6), [(.82, 0), (.4, .35), (0, .5)], M('corrugated', '#8b9a90', 1.2, dirt=.3), 18); [W.box((-3.6 + a, H + .1, -2.6 + b), (.1, .42, .1), OAKD, bevel=0) for a in (-.45, .45) for b in (-.45, .45)]
        for X, L, s in ((-7.2, 4.2, 1), (6.9, 5.4, -1)): W.pipe([(X, H - .2, D + .34), (X, H - .5, D + .12), (X, .5, D + .12), (X, .15, D + .4)], .07, BRZ, 10); [W.lathe((X, yy, D + .12), [(.095, 0), (.10, .01), (.10, .06), (.095, .07)], IRN, 10) for yy in (.9, 2.1, 3.3)]
        with W.at(0, 0, D): vine(6.3, .3, H + .3, 2.0, 'bougain', 3, 1.3); vine(.05, 2.3, H - .1, 1.5, 'ivy', 5, .8); W.put('meter', -.55, 1.3, .0); cable((-6.8, H - .52, .05), (6.6, H - .55, .05), .12, .013); cable((-.55, 1.8, .06), (-.5, H - .5, .05), 0, .012); pic('regatta', 2.55, 1.5, .5, .67, out=.02)
        with W.at(-X0, 0, 0, -90): vine(-1.8, .3, H, 2.6, 'ivy', 7, 1.2)
        with W.at(X0, 0, 0, 90): vine(1.6, .2, H + .2, 2.8, 'bougain', 9, 1.1); W.put('fan', -2.4, 2.6, 0)
        W.put('barrel2', 6.4, 0, D + .7, 0, 1.); W.put('sack', -6.9, 0, D + .55, 30, 1.); coil(2.6, 0, D + .55, .3, 4, '#3f6f63')
# ---------------------------------------------------------------- the piers
def pier2(x0, x1, z0, z1, y, rails=(), wetp=(), seed=0, gaps=()):
    A = rect(x0, z0, x1, z1); q = np.random.RandomState(seed); B = 5.; joints = unary_union([rect(X - .035, z0, X + .035, z1) for X in np.arange(x0 + B, x1 - 1, B)] + [rect(x0, Z_ - .035, x1, Z_ + .035) for Z_ in np.arange(z0 + B, z1 - 1, B)])
    tr = unary_union([rect(x0 + .8, Z_ - .16, x1 - .8, Z_ + .16) if ax else rect(Z_ - .16, z0 + .8, Z_ + .16, z1 - .8) for ax, Z_ in rails]) if rails else rect(0, 0, .001, .001); sett = tr.buffer(.42, join_style=2)
    tone = lambda x, z: 1 + .10 * noise(np.c_[x, 0 * x + 9, z], .11) + .09 * np.sin(np.floor((x - x0) / B) * 7.3 + np.floor((z - z0) / B) * 3.1)
    floor(A, [(tr, M('rusty', '#6b6660', 1.4, wear=.5), 0), (sett.intersection(A), SETT.but(tint='#a99c8a'), 0), (joints, DARKS.but(tint='#5d564c'), 0), (A.difference(rect(x0 + .9, z0 + .9, x1 - .9, z1 - .9)), KERB, 0), (A, QY, 0)], y, 1.25, pools(wetp or [(x0 + 5, z0 + 5, 1.)]), rim(x0, z0, x1, z1, 1.5, .5), tone)
    for ax, Z_ in rails: [W.box(((x0 + x1) / 2, y - .02, Z_ + s * .10) if ax else (Z_ + s * .10, y - .02, (z0 + z1) / 2), (x1 - x0 - 1.7, .035, .05) if ax else (.05, .035, z1 - z0 - 1.7), STEEL, bevel=0) for s in (-1, 1)]
    # the edge: a worn yellow kerb, the wall under it, tyres, ladders, piles in the water
    for (ax, az, bx, bz, out) in ((x0, z1, x1, z1, 0), (x1, z1, x1, z0, 90), (x1, z0, x0, z0, 180), (x0, z0, x0, z1, 270)):
        L = math.hypot(bx - ax, bz - az); n = max(1, round(L / 2.5))
        with W.at((ax + bx) / 2, y, (az + bz) / 2, out):
            for i in range(n): w = L / n; X = -L / 2 + (i + .5) * w; W.box((X, 0, -.21), (w - .05, .15, .38), M('panel', '#e3a62a', 1.9, wear=1., dirt=.35) if q.rand() < .85 else KERB, bevel=.03, R=rot(0, q.uniform(-.25, .25), 0))
            W.quad((-L / 2, -1.3, 0), (L / 2, -1.3, 0), (L / 2, 0, 0), (-L / 2, 0, 0), QYD.but(scale=2.6)); W.box((0, -.42, .05), (L, .34, .14), KERB, bevel=.03); W.box((0, -1.32, .02), (L, .26, .16), QYD, bevel=.03)
            for X in np.arange(-L / 2 + 2.2, L / 2 - 1.6, 4.1):
                k = q.rand()
                if k < .55: tyre((X, -.72, .14), .52, .24, R=rot(90)); [W.pipe([(X + s * .3, -.40, .28), (X + s * .42, -.02, .02)], .016, IRN, 5) for s in (-1, 1)]
                elif k < .8: W.box((X, -3.4, .24), (.30, 3.35, .28), M('planks', '#5c4634', 1.6, wear=.4, dirt=.5), bevel=.03); W.box((X, -.55, .26), (.40, .10, .34), IRN, bevel=.01); W.box((X, -.06, .24), (.36, .07, .34), IRN, bevel=.01)
                else: [W.beam((X + s * .22, -4, .14), (X + s * .22, .1, .14), .05, .05, IRN, bevel=0) for s in (-1, 1)]; [W.beam((X - .22, yy, .14), (X + .22, yy, .14), .04, .04, IRN, bevel=0) for yy in np.arange(-3.6, .1, .36)]
                stain('rust', X + .9, -.85, .8, .9, .005, q.rand() < .5); stain(q.choice(['drip1', 'drip2']), X - .9, -.72, 1.3, 1.1, .006)
    for x in np.arange(x0 + 1.4, x1, 5):
        for z in (z0 + 1.2, z1 - 1.2): W.lathe((x, -6, z), [(.55, 0), (.55, y + 6.2 - 1.3)], QYD, 16); W.lathe((x, -.25, z), [(.56, 0), (.62, .1), (.63, .6), (.58, .8), (.555, .85)], M('cliff', '#5d6650', 1.4, dirt=.6), 14); W.lathe((x, y - 1.75, z), [(.55, 0), (.80, .30), (.80, .45)], QYD, 16)
    q2 = np.random.RandomState(seed + 9)
    for i in range(int((x1 - x0) * (z1 - z0) / 45)): X, Z_ = q2.uniform(x0 + 1.5, x1 - 1.5), q2.uniform(z0 + 1.5, z1 - 1.5); flat(q2.choice(['oil', 'oil', 'moss', 'litter']), X, y + .006 + i * .0004, Z_, *([q2.uniform(1., 2.6)] * 2), q2.uniform(0, 360), tint=(.8, .78, .7))
    for i in range(int((x1 - x0) / 1.6)): j = q2.randint(2); X = x0 + 5 * q2.randint(1, max(2, int((x1 - x0) / 5))); Z_ = q2.uniform(z0 + 1, z1 - 1); W.put(q2.choice(['weed', 'grassA']), X, y, Z_, q2.uniform(0, 360), q2.uniform(.35, .8))
def paint_box(x0, z0, x1, z1, y, w=.10):
    """a bay painted on the ground"""
    for a, b, c, d in ((x0, z0, x1, z0 + w), (x0, z1 - w, x1, z1), (x0, z0, x0 + w, z1), (x1 - w, z0, x1, z1)): n = max(1, int(max(c - a, d - b) / 1.2)); [W.quad((a + (c - a) * i / n if c - a > w else a, y, d if c - a > w else b + (d - b) * (i + 1) / n), (a + (c - a) * (i + 1) / n if c - a > w else c, y, d if c - a > w else b + (d - b) * (i + 1) / n), (a + (c - a) * (i + 1) / n if c - a > w else c, y, b if c - a > w else b + (d - b) * i / n), (a + (c - a) * i / n if c - a > w else a, y, b if c - a > w else b + (d - b) * i / n), WHT.but(wear=1.)) for i in range(n)]
def lattice(a, b, w, h, n, m, t=.11, up=None):
    """a girder of four bars with a zigzag on every side"""
    a, b = V(*a), V(*b); d = b - a; L = np.linalg.norm(d); z = d / L; u = V(0, 1, 0) if up is None else V(*up); x = np.cross(u, z); x /= np.linalg.norm(x); u = np.cross(z, x); C = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]; P = lambda c, s: a + d * s + x * c[0] + u * c[1]
    [W.beam(P(c, 0), P(c, 1), t, t, m, bevel=.012) for c in C]
    for i in range(n):
        for k in range(4): c0, c1 = C[k], C[(k + 1) % 4]; W.beam(P(c0 if i % 2 else c1, i / n), P(c1 if i % 2 else c0, (i + 1) / n), t * .55, t * .55, m, bevel=0); W.beam(P(c0, i / n), P(c1, i / n), t * .6, t * .6, m, bevel=0)
def gantry2(x, z, a, h=15., reach=17., tip=None, wet=False):
    """wet: its legs stand in the sea, on the ground of it"""
    q = np.random.RandomState(int(abs(x + z))); O, D_, Y_ = CRANE, CRANED, CRANEY
    with W.at(x, 3., z, a):
        for X in (-4.4, 4.4):
            for Z in (-3, 3):
                p0, p1 = V(X, .9, Z), V(X * .8, h, Z); W.beam(p0, p1, .66, .66, O, bevel=.05)
                for i in range(8): p = p0 + (p1 - p0) * (i / 7 * .97 + .01); W.box(tuple(p - V(0, .05, 0)), (.80, .12, .80), D_, bevel=.02); [bolt(p[0] + s * .28, p[1] + .30, p[2] + .335, .035, D_) for s in (-1, 1)] if i < 7 else None
                W.box((X, .82, Z), (1.25, .16, 1.25), D_, bevel=.03) if not wet else W.beam((X * 1.1, -8, Z), (X, .92, Z), .66, .66, O, bevel=.05); pic('hazard', X, 1.55, .64, .32, z=Z + .335); W.lathe((X, .05, Z - .55), [(.0, 0), (.42, 0), (.42, .1), (.36, .12), (.36, .24), (.42, .26), (.42, .36), (0, .36)], IRN, 18, R=rot(0, 0, 90)) if False else None
            if wet: continue
            W.box((X, .42, 0), (.95, .52, 8.0), IRN, bevel=.05); [W.cyl((X - .16, .38, Zz), .36, .32, STEEL, 20, bevel=.03, R=rot(0, 0, -90)) for Zz in (-3.5, -2.6, 2.6, 3.5)]; [W.box((X, .16, Zz), (.86, .52, .22), D_, bevel=.03) for Zz in (-3.05, 3.05)]; [pic('hazard', X, .68, .9, .40, z=4.005), None]; W.box((X, .94, 1.4), (.62, .44, .9), M('panel', '#3d6f63', 1.4, wear=.6), bevel=.04)
        for Z in (-3, 3): lattice((-3.9, h * .68, Z), (3.9, h * .68, Z), .42, .7, 7, O, .10); W.beam((-4.2, h * .1, Z), (3.8, h * .66, Z), .20, .20, WHITEP); W.beam((4.2, h * .1, Z), (-3.8, h * .66, Z), .20, .20, WHITEP)
        for X in (-3.9, 3.9): W.beam((X, h * .68, -3), (X, h * .68, 3), .34, .5, O)
        # the long arm: an open girder with a walkway on it
        lattice((0, h + .78, -7), (0, h + .78, 11), 2.3, 1.35, 13, O, .17); lattice((0, h + .8, 11), (0, h + .8, 9 + reach), 1.9, 1.05, int(reach / 1.5), Y_, .14); [W.box((0, h - .02, Zz), (8.2, .34, .5), D_, bevel=.04) for Zz in (-3, 3)]
        n = int((16 + reach) / 1.1); [board((0, h + 1.50, -7 + (i + .5) * (16 + reach) / n), (1.5, .05, (16 + reach) / n - .05), M('planks', '#8d7a62', 2., dirt=.3), i) for i in range(n)]
        for s in (-1, 1): [W.beam((s * .86, h + 1.5, Zz), (s * .86, h + 2.45, Zz), .05, .05, Y_, bevel=0) for Zz in np.arange(-6.8, 9 + reach, 2.1)]; [W.beam((s * .86, h + yy, -6.8), (s * .86, h + yy, 9 + reach - .1), .045, .045, Y_, bevel=0) for yy in (1.95, 2.45)]
        # the machine house
        with W.at(0, h + 1.5, -4): W.box((0, 0, 0), (3.6, 2.4, 4.4), M('corrugated', '#3b5478', 1.8, dirt=.2), bevel=.03); [W.box((sx * 1.78, 0, sz * 2.18), (.16, 2.42, .16), M('panel', '#26364f', 1.6, wear=.8), bevel=.02) for sx in (-1, 1) for sz in (-1, 1)]; W.box((0, 2.4, 0), (3.9, .14, 4.7), M('panel', '#26364f', 1.6, wear=.8), bevel=.03); [W.box((1.83, .7 + i * .13, -.6), (.05, .09, 1.5), IRN, bevel=0, R=rot(0, 0, 18)) for i in range(9)]; W.cyl((-.8, 2.5, -1.2), .28, .9, IRN, 14); W.box((.7, 2.52, .6), (1.1, .42, 1.1), M('panel', '#c9c2b2', 1.4, wear=.6), bevel=.04)
        for s in (90, -90):
            with W.at(0, h + 1.5, -4, s): pic('stowe', .9, 1.2, 1.2, 1.6, z=1.81)
        # the cabin
        with W.at(-2.6, h - 2.4, 3.4):
            m = M('panel', '#ece4d2', 1.6, wear=.6, dirt=.2); W.box((0, 0, 0), (1.9, .85, 2.2), m, bevel=.05); W.box((0, 1.95, 0), (2.1, .25, 2.4), M('panel', '#b8412f', 1.4, wear=.6), bevel=.05); [W.box((sx * .89, .85, sz * 1.04), (.12, 1.1, .12), m, bevel=.01) for sx in (-1, 1) for sz in (-1, 1)]; W.box((0, 1.5, 0), (.06, .9, 2.1), IRN, bevel=0) if False else None
            for b, w, d in ((0, 1.9, 1.08), (180, 1.9, 1.08), (90, 2.2, .93), (-90, 2.2, .93)):
                with W.at(0, 0, 0, b): glass(0, .85, w - .2, 1.1, d, True, 2); W.box((0, .85, d + .02), (.05, 1.1, .04), IRN, bevel=0)
            W.light(0, 1.4, 1.6, '#ffd59a', .8); [W.beam((s * .7, 2.2, 0), (s * .7 + .3, 2.75, 0), .12, .12, D_) for s in (-1, 1)]
        # mast, stays, the trolley with its hook
        lattice((0, h + 1.5, 0), (0, h + 6.4, 0), .7, .7, 6, O, .09, (0, 0, 1)); W.cyl((-.35, h + 6.35, 0), .42, .7, STEEL, 18, R=rot(0, 0, -90)); [W.pipe([(X, h + 6.4, 0), (X, h + 1.6, Zz)], .035, IRN, 6) for Zz in (9 + reach * .85, 9 + reach * .4, -6.4) for X in (-.3, .3)]
        Zt = 9 + reach * .55 if tip is None else tip[0]; h9 = h; W.box((0, h - .30, Zt), (2.2, .34, 1.5), M('panel', '#33393c', 1.6, wear=.6), bevel=.04); [W.cyl((s * .95 - .08, h - .02, Zt + u), .20, .16, STEEL, 14, R=rot(0, 0, -90)) for s in (-1, 1) for u in (-.5, .5)]; k_ = 0 if tip is None else tip[1] - (3. + h - 5.62); [W.pipe([(sx * .5, h - .3, Zt + sz * .4), (sx * .3, h + k_ - 4.2, Zt + sz * .25)], .025, IRN, 5) for sx in (-1, 1) for sz in (-1, 1)]; W.box((0, h + k_ - 4.7, Zt), (.9, .55, .7), Y_, bevel=.05); W.lathe((0, h + k_ - 5.0, Zt), [(.09, 0), (.09, .3)], IRN, 10); W.pipe([(0, h + k_ - 5.0, Zt), (.20, h + k_ - 5.2, Zt), (.24, h + k_ - 5.45, Zt), (.05, h + k_ - 5.62, Zt), (-.18, h + k_ - 5.5, Zt)], [.08, .08, .09, .07, .03], IRN, 9)
        # a ladder in its cage up one leg
        P = lambda t: V(-4.4 + .88 * t, .9 + (h - .9) * t, -3.42); [W.beam(tuple(P(0) + V(s * .22, 0, 0)), tuple(P(1) + V(s * .22, 1.4, 0)), .045, .045, Y_, bevel=0) for s in (-1, 1)]; [W.beam(tuple(P(t) - V(.22, 0, 0)), tuple(P(t) + V(.22, 0, 0)), .03, .03, Y_, bevel=0) for t in np.linspace(0, 1, int(h / .34))]; [W.pipe([tuple(P(t) + V(math.cos(b) * .36, 0, -.30 + math.sin(b) * .42)) for b in np.linspace(.35, -3.5, 9)], .018, Y_, 4) for t in np.linspace(.2, 1, 11)]; [W.pipe([tuple(P(.2) + V(dx, 0, dz)), tuple(P(1) + V(dx, 0, dz))], .015, Y_, 4) for dx, dz in ((-.33, -.42), (0, -.72), (.33, -.42))]
def hut():
    """the pier master's house"""
    with W.at(74, 3., -41.6):
        m = stucco('#efe3c6', .2); w, h, d = 3.4, 2.7, 2.6
        with W.at(0, 0, d / 2): wall(w, h, [(-.8, .8, 1.1, 2.1, 0)], m, 0, .16); window2(0, 1.1, 0, 0, 1.6, 1., True, True, None, deep=.16)
        with W.at(-w / 2, 0, 0, -90): wall(d, h, [(-.6, .6, 0, 2.1, 0)], m, 0, .16); door2(0, 0, 0, 0, M('planks', '#2f6f6a', 1), 1.2, 1.5, cut=True, deep=.16)
        [W.quad(*P, m) for P in (((w / 2, 0, d / 2), (w / 2, 0, -d / 2), (w / 2, h, -d / 2), (w / 2, h, d / 2)), ((w / 2, 0, -d / 2), (-w / 2, 0, -d / 2), (-w / 2, h, -d / 2), (w / 2, h, -d / 2)))]; band(w, d, [(0, 0), (.06, 0), (.06, .32), (0, .36)], ASH, 0)
        for i in range(9): W.box((-1.96 + (i + .5) * .435, h + .02 + 0, 0), (.42, .07, 3.4), M('corrugated', '#c0452f', 1.6, dirt=.25), bevel=.02, R=rot(6, 0, 0))
        [W.box((0, h - .12, s * d / 2), (w + .3, .14, .12), OAKD, bevel=.02) for s in (-1, 1)]; W.pipe([(1.2, h, -.8), (1.2, h + 2.8, -.8)], .03, IRN, 6); [W.pipe([(1.2 - .5 + .1 * i, h + 2.0 + i * .22, -.8), (1.2 + .5 - .1 * i, h + 2.0 + i * .22, -.8)], .012, IRN, 4) for i in range(4)]; W.put('lantern', 1.15, 1.9, d / 2, 0, 1.); W.light(0, 1.6, 2.2, '#ffc27a', .8)
        with W.at(0, 0, d / 2): pic('arrow', -.55, 2.42, 1.3, .65, out=.05); pic('nopark', 1.28, 1.2, .42, .56, out=.02)
        ring_buoy(1.72, 1.6, .3, 90); lobster(2.2, -.6, 0, 80); lobster(2.2, -.6, .42, 70); coil(-1.3, 0, 1.75)
def piers():
    y = 3.; pier2(50, 80, -76, -36, y, [(1, -46.2), (1, -40.2)], [(66, -52, 1.6), (71, -61, 1.5), (59.5, -61.5, 1.4), (56.6, -49.4, 1.3), (74.6, -48.6, 1.3), (64, -68, 1.4)], 1); pier2(52, 86, -20.25, 5, y, [], [(66, -6, 1.6), (72, -11.6, 1.5), (60.2, -9, 1.3), (77, -3.2, 1.4), (69, .6, 1.4)], 2)
    [paint_box(*b, y + .008) for b in ((58, -74.2, 71.4, -70.9), (75.7, -69.2, 79.1, -56.4), (54.4, -47.3, 57.6, -40.6), (54.4, -12.4, 57.6, .9), (62, -58, 70, -53))]
    with W.at(66, y + .009, -55.5, R=yaw(0) @ rot(-90)): [plate([(sx * .28 + a * .8, b * .8) for a, b in ((-.12, -1), (.12, -1), (.12, .2), (.4, .2), (0, .9), (-.4, .2), (-.12, .2))], 0, 1, WHT.but(wear=1.), 9) for sx in (-3, 3)]
    hut(); gantry2(63, -43.2, 0, 14., 14., (13.6, 14.6)); gantry2(78, -30.5, 0, 16., 15., None, True)
    mast(51.2, y, -37.4, 130, 10.); mast(79, y, -75, -40, 10.); mast(53.2, y, 3.8, 140, 10.); mast(84.9, y, -4.7, -50, 10.)
    for x, z, sx, sz, h in ((51.2, -37.4, .9, .9, 10), (79, -75, .9, .9, 3), (53.2, 3.8, .9, .9, 3), (84.9, -4.7, .9, .9, 3)): solid(x, z, sx, sz, h, y)
    # what lies about at the edges
    drum(51.6, y, -68.6, 20, 1.15); drum(51.8, y, -70.4, 75, 1.); solid(51.7, -69.4, 1.4, 3., 1.3, y); pallet(54.2, y, -74.8, 5, 5); solid(54.2, -74.8, 1.2, 1.2, .8, y); heap(51.5, y, -46.4, .9, 1.4, .8, '#5f7f78', 3); heap(84.6, y, 1.6, .9, 1.2, .8, '#7f6a4a', 5); [lobster(51.2 + dx, -59.6 + dz, y + dy, 90) for dx, dz, dy in ((0, 0, 0), (0, .95, 0), (0, .5, .42))]; [coil(x, y, z, .34, 5, c) for x, z, c in ((52.2, -62.4, '#c2a06a'), (53.2, -36.9, '#5f8f9a'), (62.2, 3.6, '#c2a06a'), (85.0, -3.2, '#5f8f9a'), (57.6, 3.7, '#c2a06a'))]
    life_post(50.9, y, -52.8, 90); life_post(79.2, y, -46.6, -90); life_post(85.2, y, 3.4, -90); life_post(66.6, y, 3.9, 180); [hydrant(x, y, z, a) for x, z, a in ((51.1, -42.6, 90), (85.1, -9.2, -90) if False else (54.9, -11.2, 90))]; [cone_(x, y, z, x * 9) for x, z in ((59.6, -37), (66.6, -37), (60.4, -17.2), (65, -17.2), (58.9, -40.0), (67.2, -47.6))]
    tarp(59.6, y, -74.9, 2.2, 1.4, 1.1, 0, TAR, 2) if False else None; [buoy(x, y + .02, z, c) for x, z, c in ((79.1, -39.6, '#c9482f'), (79.0, -40.1, '#d9a02c'), (78.6, -39.9, '#2f7d7c'), (85.2, -4.0, '#c9482f'), (84.8, -3.7, '#d9a02c'))]; [W.put('barrel2', x, y, z, a, 1.05) for x, z, a in ((78.9, -37.2, 0), (58.6, -17.2, 20))]
    [W.put('sack', x, y, z, a, 1.) for x, z, a in ((55.6, -74.9, 10), (55.9, -74.3, 60))]
    # channel buoys and dinghies on the water
    for x, z, c in ((44, -36, '#c8402c'), (90, -30, '#2f7d5c'), (46, 8, '#c8402c'), (96, 14, '#2f7d5c'), (24, -20, '#e0a02c')): W.lathe((x, -.5, z), [(0, 0), (.9, .1), (1.0, .4), (1.0, .9), (.85, 1.0), (0, 1.03)], M('rusty', c, 1.6, dirt=.3), 20); [W.beam((x + math.cos(t) * .75, .45, z + math.sin(t) * .75), (x + math.cos(t) * .2, 2.5, z + math.sin(t) * .2), .07, .07, M('panel', c, 1.4, wear=.8), bevel=0) for t in np.arange(0, 6.28, 1.571)]; W.lathe((x, 1.3, z), [(.56, 0), (.56, .06)], IRN, 14); W.lathe((x, 2.5, z), [(.26, 0), (.26, .05), (.12, .08), (.12, .34), (.05, .42), (0, .43)], M('plain', '#ffb060', 1, .6), 12)
def causeway():
    y = 3.
    for pts, y_ in (([(70, 12), (78, 12), (78, 5), (70, 5)], y), ([(71, 24.6), (77.4, 25.2), (77.6, 20.4), (70.6, 19.6)], 3.6)):
        A = sg.Polygon(pts); W.slab(pts, 1.6, y_ - .02, QYD, QYD.but(scale=2.4), bottom=True); floor(A, [(A.difference(A.buffer(-.55)), KERB, 0), (A, QY, 7)], y_, 1.2, pools([(75.6, 9.4, 1.2), (72.6, 22.6, 1.1)]), lambda x, z: .25 + .2 * noise(np.c_[x, 0 * x, z], .5)); q = np.random.RandomState(int(y_ * 10)); c = np.array(pts).mean(0); xs, zs = [p[0] for p in pts], [p[1] for p in pts]
        for e, zz in ((1, max(zs)), (-1, min(zs))):
            if e < 0 and y_ == y: continue
            for i in range(9):       # broken ends: lumps and bent iron
                X = q.uniform(min(xs) + .5, max(xs) - .5); W.blob((X, y_ - q.uniform(.4, 1.1), zz - e * .1), (q.uniform(.3, .6), q.uniform(.25, .45), q.uniform(.3, .5)), QYD, i + int(y_ * 9), .35, 1.8, 12); X = q.uniform(min(xs) + .3, max(xs) - .3); W.pipe([(X, y_ - .5, zz - e * .5), (X + .05, y_ - .5, zz + e * .3), (X + q.uniform(-.3, .3), y_ - q.uniform(.2, .9), zz + e * q.uniform(.6, 1.1))], .022, M('rusty', '#7a4a30', .6), 5)
        for x in ((71.4, 76.6) if y_ == y else (72.4, 76.)): zc = 10 if y_ == y else 22.4; W.lathe((x, -6, zc), [(.6, 0), (.6, 7.5), (.95, 7.7)], QYD, 16); W.lathe((x, -.25, zc), [(.61, 0), (.68, .1), (.69, .6), (.62, .8)], M('cliff', '#5d6650', 1.4, dirt=.6), 14)
        [W.put(q.choice(['weed', 'grassA', 'grassB']), q.uniform(min(xs) + .6, max(xs) - .6), y_, q.uniform(min(zs) + .6, max(zs) - .6), 0, q.uniform(.4, .9)) for _ in range(9)]; flat('moss', c[0] + 1, y_ + .01, c[1], 2.2, 1.6, 30, tint=(.55, .58, .42)); flat('oil', c[0] - 1.6, y_ + .01, c[1] - .6, 1.4, 1.4, 60)
    [stain('rust', 0, 0, .001, .001) for _ in range(0)]
# ---------------------------------------------------------------- the station of the cable car
def station():
    y = 15.; A = rect(-47.7, -68, -35, -49); q = np.random.RandomState(6); W.slab([(-47.7, -49), (-35, -49), (-35, -68), (-47.7, -68)], 4, y - .03, CONC, ASH.but(scale=2.6, dirt=.3)); c = sg.Point(-42, -62.2)
    floor(A, [(A.difference(rect(-47, -67.3, -35.7, -49.7)), FLAG, 0), (rect(-35.6, -63.4, -36.3, -56.6), M('panel', '#e3a62a', 1.9, wear=1., dirt=.3), 0), (c.buffer(1.2, 24), DARKS, 0), (c.buffer(4.3, 32).difference(c.buffer(3.9, 32)), DARKS.but(tint='#b98d62'), 0), (c.buffer(4.3, 32), SLAB, 15), (path([(-48, -58), (-35, -58)], 3.4), SETT, 90), (A, SLAB.but(scale=2.4), 45)], y, 1.1, pools([(-38.4, -52.6, 1.2), (-45.4, -56.2, 1.)]), rim(-47.7, -68, -35, -49), lambda x, z: 1 + .09 * noise(np.c_[x, 0 * x + 9, z], .15))
    nv, br = M('corrugated', '#38587a', 3.2, wear=.3, dirt=.2), BRZ; cx_, cz_ = -42., -62.2
    for x, z in ((-45.6, -65), (-38.4, -65), (-45.6, -59.5), (-38.4, -59.5)):
        W.box((x, y - .02, z), (.86, .22, .86), STONE.but(dirt=.25), bevel=.04); W.lathe((x, y + .2, z), [(.34, 0), (.34, .10), (.28, .16), (.24, .30), (.20, .36), (.22, .42), (.17, .50), (.15, 2.2), (.19, 2.24), (.19, 2.34), (.15, 2.38), (.13, 3.7), (.20, 3.78), (.24, 3.95), (.30, 4.05), (.30, 4.15)], nv, 18); [W.lathe((x, y + h, z), [(.165, 0), (.185, .015), (.185, .05), (.165, .065)], br, 16) for h in (.95, 3.1)]; a0 = math.degrees(math.atan2(cx_ - x, cz_ - z))
        for b in (0, 90, 180, 270):
            with W.at(x, y, z, a0 + b): W.pipe([(0, 3.35, .14), (0, 3.55, .55), (0, 3.95, .95), (0, 4.5, 1.2)], .035, nv, 6); W.pipe([(0, 3.9 + math.sin(t) * .20 * (1 - t / 9), .42 + math.cos(t) * .20 * (1 - t / 9)) for t in np.linspace(0, 7.5, 16)], .022, br, 5)
    with W.at(cx_, 20, cz_):
        tiled(lambda u, v: V(*(lambda t, k: (math.sin(t) * 4.95 * math.cos(k), 1.7 * math.sin(k), math.cos(t) * 4.95 * math.cos(k)))(u * 2 * math.pi, .02 + v * 1.42)), 13, lambda v: 31 * max(.12, math.cos(.02 + v * 1.42)), M('tiles', '#d9623f', 2.2), .42, .06, 3) if False else W.dome((0, 0, 0), 4.9, 1.7, TILE, 40, 9, .25); W.lathe((0, 1.65, 0), [(.5, 0), (.5, .3), (.14, .5), (.07, 1.8), (.24, 1.95), (0, 2.3)], br, 16); W.lathe((0, -.02, 0), [(0, .05), (4.6, .05), (4.75, -.05), (5.05, -.05), (5.22, .02), (5.22, .14), (5.1, .18)], OAK, 40)
        for i in range(24):
            with W.at(0, 0, 0, i * 15): board((0, -.10, 2.6), (.10, .14, 4.6), OAKD, i); W.mesh([(-.62, .10, 5.20), (.62, .10, 5.20), (.62, -.12, 5.20), (.34, -.30, 5.20), (0, -.36, 5.20), (-.34, -.30, 5.20), (-.62, -.12, 5.20)], [[0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 5, 4], [0, 6, 5]], [(-.62, .1), (.62, .1), (.62, -.12), (.34, -.3), (0, -.36), (-.34, -.3), (-.62, -.12)], M('panel', '#e9dcb8' if i % 2 else '#2f7d7c', 1.2, wear=.5)); W.put('bulb', 0, -.12, 4.75, 0, 1.1)
        [W.light(math.sin(t) * 3.4, -1., math.cos(t) * 3.4, '#ffc27a', 1.1) for t in np.arange(0, 6.28, .785)]
    # the wheel, its spokes, the rope over it
    with W.at(cx_, 18.6, cz_): W.lathe((0, 0, 0), [(1.72, -.12), (2.0, -.16), (2.12, -.10), (1.98, 0), (2.12, .10), (2.0, .16), (1.72, .12), (1.66, 0), (1.72, -.12)], CRANEY, 40); [W.beam((0, 0, 0), (math.cos(t) * 1.75, 0, math.sin(t) * 1.75), .16, .10, CRANEY) for t in np.linspace(0, 6.283, 8, endpoint=False)]; W.lathe((0, -.3, 0), [(0, 0), (.30, 0), (.36, .1), (.36, .5), (.26, .6), (.20, 1.4), (0, 1.4)], IRN, 18); W.pipe([(2.0, 0, 0)] + [(math.cos(t) * 2.02, 0, math.sin(t) * 2.02) for t in np.linspace(0, -3.14, 15)], .035, IRN, 6)
    # a ticket box, a bench, a board, the things people leave
    with W.at(-45.9, y, -52.9, 90) if False else W.at(-36.7, y, -66.4, -35):
        m = M('paintwood', '#2f6f6a', 1.2); W.box((0, 0, 0), (1.5, .95, 1.1), m, bevel=.03); [W.box((sx * .68, .95, sz * .48), (.10, 1.25, .10), OAKD, bevel=.01) for sx in (-1, 1) for sz in (-1, 1)]; W.quad((-.68, .95, -.45), (.68, .95, -.45), (.68, 2.2, -.45), (-.68, 2.2, -.45), m); [W.quad((s * .68, .95, .45 * s), (s * .68, .95, -.45 * s), (s * .68, 2.2, -.45 * s), (s * .68, 2.2, .45 * s), m) for s in (-1, 1)]; W.box((0, .93, .5), (1.6, .05, .4), OAK, bevel=.01); W.box((0, 2.2, 0), (1.9, .10, 1.5), OAKD, bevel=.02); W.lathe((0, 2.3, 0), [(.95, 0), (.5, .35), (.12, .5), (.05, .8), (0, .85)], M('tiles', '#d9623f', 1.6), 4, smooth=False) if False else W.box((0, 2.3, 0), (1.5, .16, 1.1), M('panel', '#c0452f', 1.4, wear=.6), bevel=.06); pic('cable', 0, 1.98, 1.36, .34, z=.52); W.put('bulb', 0, 1.9, .1, 0, 1.2); W.light(0, 1.6, .3, '#ffc27a', 1.4); W.box((.35, .98, .4), (.22, .16, .18), BRZ, bevel=.02)
    solid(-36.7, -66.4, 1.5, 1.4, 2.2, y); W.put('bench', -46.9, y, -61.2, 90, 1.); W.put('bench', -41.6, y, -67.3, 0, 1.); W.put('shrubB', -36.1, y, -50.0, 0, 1.5); W.put('agave', -47.0, y, -50.0, 0, 1.3); W.put('shrubA', -46.9, y, -57.0, 40, 1.4) if False else None
    with W.at(-47.1, y, -64.6, 90): [W.box((s * .5, 0, 0), (.07, 2.1, .07), nv, bevel=.01) for s in (-1, 1)]; W.box((0, .95, 0), (1.2, 1.0, .06), M('paintwood', '#efe6d2', 1.2), bevel=.01); W.box((0, 1.95, .0), (1.36, .08, .22), OAKD, bevel=.01); pic('regatta', -.29, 1.45, .5, .67, z=.035); pic('dance', .29, 1.45, .5, .67, z=.035)
    [W.put('sack', x, y, z, a, .9) for x, z, a in ((-37.3, -65.0, 0),)]; W.box((-37.6, y, -64.2), (.62, .42, .30), M('wicker', '#b98a5c', .4), a=20, bevel=.03); W.box((-37.5, y + .42, -64.2), (.40, .30, .22), M('canvas', '#8a4a36', .5), a=-10, bevel=.03)
W.kind('wildA', lambda w: crown('branch', (0, .30, 0), (.46, .36, .46), 24, .42, 11, .2, ((1, 1, 1), (.86, 1, .8))), 90, 15, thin=True); W.kind('wildC', lambda w: crown('olive', (0, .28, 0), (.44, .34, .44), 28, .36, 13, .2), 90, 15, thin=True)
def hills():
    """what grows and lies on the slopes: ledges, cracks full of leaves, boulders, a stair and pipes up the rock behind the square"""
    import shapely.geometry as sg_; from shapely.prepared import prep; up_ = prep(sg_.Polygon(BETWEEN).buffer(0).union(sg_.box(-20, -130, 12, -106))); clear = lambda x, z, r: not up_.intersects(sg_.Point(x, z).buffer(r * 1.3))      # no boulder through the walls of the upper streets
    q = np.random.RandomState(41); n = 9000; X, Z_ = q.uniform(-128, 30, n), q.uniform(-126, 78, n); g = lambda x, z: float(ground(np.array([x]), np.array([z]))[0]); Yy = ground(X, Z_); S_ = steep(X, Z_); e = .6; nx, nz = ground(X - e, Z_) - ground(X + e, Z_), ground(X, Z_ - e) - ground(X, Z_ + e); d = near(np.c_[X, Yy * 0 + 10, Z_]); cnt = collections.Counter(); clump = noise(np.c_[X, 0 * X, Z_], .16)
    for i in np.argsort(d):
        x, z, y, s = X[i], Z_[i], Yy[i], S_[i]
        if y < 2.4 or any(abs(x - a) < c + .8 and abs(z - b) < h + .8 for a, b, c, h, _ in PADS) or d[i] > 62: continue
        N_ = V(nx[i], 2 * e, nz[i]); N_ /= np.linalg.norm(N_); hit = any(abs(x - a) < c * .62 and abs(z - b) < c * .62 for a, b, c in taken[6:] if c > 5); u = q.rand(); k = 'rock' if s > .85 else 'slope'; out = V(N_[0], 0, N_[2]); out /= np.linalg.norm(out) + 1e-9; side = V(-out[2], 0, out[0])
        if hit: continue
        if k == 'rock':
            if u < .24 and cnt['ledge'] < 230: cnt['ledge'] += 1; r_ = q.uniform(.8, 2.4) * (1 + d[i] / 60); c_ = q.choice(['#fff4e2', '#e8dcc8', '#f6e6cc']); clear(x, z, r_) and W.blob((x, y - .1 * r_, z), (r_ * 1.25, r_ * .55, r_), M('cliff', c_, 5.5), i, .42, 1.5, 12); W.put(q.choice(['weed', 'grassA', 'wildA', 'bush']), x, y + r_ * .36, z, q.uniform(0, 360), q.uniform(.8, 1.4)) if d[i] < 30 else None
            elif u < .52 and cnt['bush'] < 330: cnt['bush'] += 1; W.put(q.choice(['bush', 'wildA', 'wildC', 'bush', 'bushB' if q.rand() < .4 else 'wildA']), x, y - .15, z, q.uniform(0, 360), q.uniform(.6, 1.3))
            elif u < .95 and cnt['ivy'] < 420 and s > 1.05:
                cnt['ivy'] += 1; c0 = V(x, y + .5, z) + N_ * .25; dn = V(out[0] * .35, -1, out[2] * .35); dn /= np.linalg.norm(dn)
                for j in range(3): card(['ivy', 'ivy', 'bougain'][0 if q.rand() < .86 else 2], tuple(c0 + side * q.uniform(-1.1, 1.1) + V(0, q.uniform(-.4, .5), 0)), tuple(dn), tuple(side), q.uniform(1.5, 3.2), q.uniform(1., 1.9), tuple(N_ + V(0, .5, 0)), .18, (.95, 1., .85), .9, -.10)
        else:
            if clump[i] > .12 and u < .30 and cnt['b2'] < 420: cnt['b2'] += 1; W.put(q.choice(['bush', 'wildA', 'wildC', 'wildA', 'bush']), x, y - .1, z, q.uniform(0, 360), q.uniform(.6, 1.5))
            elif u < .36 and cnt['stone'] < 170: cnt['stone'] += 1; r_ = q.uniform(.25, 1.2); clear(x, z, r_) and W.blob((x, y, z), (r_ * 1.2, r_ * .7, r_), M('cliff', '#efe2cc', 5.5), i, .35, 1.6, 10)
            elif d[i] < 34 and cnt['t'] < 1500: cnt['t'] += 1; W.put(q.choice(['grassA', 'grassA', 'grassB', 'weed']), x, y - .02, z, q.uniform(0, 360), q.uniform(1.0, 1.9))
    # a stair from the gate in the wall up to the houses, with a rail and lamps
    x = -83.7; z = -78.6; y = g(x, z) + .1; P = []; k = 0
    while z > -99.6:          # it ends at the second street
        y = min(23.46, max(y + .02 + .05 * (z < -92), g(x, z) + .14)); board((x, y - .10, z), (1.7, .10, .40), OAK, k); P.append((x, y, z)); k += 1; z -= .34
    for s in (-1, 1):
        [W.beam((x + s * .84, p[1] - .6, p[2]), (x + s * .84, p[1] + 1.0, p[2]), .08, .08, OAKD, bevel=0) for p in P[::5]]; W.pipe([(x + s * .84, p[1] + 1.0, p[2]) for p in P[::5]], .035, OAKD, 5); W.beam((x + s * .74, P[0][1] - .3, P[0][2]), (x + s * .74, P[0][1] - .1, P[0][2] - .4), .1, .1, OAKD)
    for p in P[8::22]: W.lathe((x + .84, p[1], p[2]), [(.06, 0), (.05, 2.6)], OAKD, 7); W.lathe((x + .84, p[1] + 2.35, p[2]), [(.0, 0), (.11, .06), (.11, .26), (.03, .34), (0, .35)], M('plain', '#ffd596', 1, .6), 10); W.light(x + .5, p[1] + 2.3, p[2], '#ffc27c', 2.6)
    for x, z0, z1, r_, m in ((-66.8, -80.6, -101.6, .17, VERD), (-95.6, -80, -92.6, .13, M('corrugated', '#b98a66', 2.)), (-66.2, -80.6, -101.6, .10, M('corrugated', '#8d9488', 2.))):
        p = [(x, g(x, z) + .55, z) for z in np.arange(z0, z1, -1.6)]; W.pipe(p, r_, m, 9); [W.box((c[0], c[1] - .75, c[2]), (.12, .8, .12), IRN, bevel=0) for c in p[::3]]; [W.pipe([tuple(V(*a) * .52 + V(*b) * .48), tuple(V(*a) * .48 + V(*b) * .52)], r_ + .04, IRN, 9) for a, b in zip(p[::2], p[1::2])]
    print('hills', dict(cnt))
def pylon2(x, z, h):
    g = -5; m, w_, n = M('panel', '#c8402c', 2., wear=.7, dirt=.2), M('panel', '#efe6d2', 1.6, wear=.6), 7; P = lambda a, b, t: V(x + a * (1.7 - 1.2 * t), g + (h - g) * t, z + b * (1.7 - 1.2 * t))
    [W.beam(P(a, b, 0), P(a, b, 1), .26, .26, m) for a in (-1, 1) for b in (-1, 1)]; C = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        for k in range(4): c0, c1 = C[k], C[(k + 1) % 4]; W.beam(P(*c0, t0), P(*c1, t1), .10, .10, w_, bevel=0); W.beam(P(*c1, t0), P(*c0, t1), .10, .10, w_, bevel=0); W.beam(P(*c0, t1), P(*c1, t1), .13, .13, m, bevel=0)
        for c in C: p = P(*c, t1); W.box(tuple(p - V(0, .18, 0)), (.42, .36, .42), CRANED, bevel=.02)
    W.box((x, h, z), (3.0, .30, 1.5), CRANEY, bevel=.05); W.box((x, h + .3, z), (3.2, .06, 1.8), IRN, bevel=.01); [W.lathe((x + s * 1.1, h + .55, z - .1), [(0, 0), (.30, 0), (.34, .03), (.28, .07), (.28, .13), (.34, .17), (.30, .20), (0, .20)], STEEL, 18, R=rot(90)) for s in (-1, 1)]; [W.box((x + s * 1.1, h + .3, z), (.12, .5, .34), m, bevel=.02) for s in (-1, 1)]
    [W.beam((x + sx * 1.5, h + .3, z + sz * .8), (x + sx * 1.5, h + 1.25, z + sz * .8), .05, .05, CRANEY, bevel=0) for sx in (-1, 0, 1) for sz in (-1, 1)]; [W.beam((x - 1.5, h + 1.25, z + s * .8), (x + 1.5, h + 1.25, z + s * .8), .05, .05, CRANEY, bevel=0) for s in (-1, 1)]; W.lathe((x, h + .36, z), [(.10, 0), (.10, .7), (.16, .74), (.16, .95), (.06, 1.02), (0, 1.03)], M('plain', '#ff7a4a', 1, .7), 12)
    [W.beam(tuple(P(-1, 1, t) + V(.5 - .3 * 0, 0, .06) + V(-.17, 0, 0)), tuple(P(-1, 1, t) + V(.5, 0, .06) + V(.17, 0, 0)), .03, .03, w_, bevel=0) for t in np.linspace(.26, 1, 34)]; [W.beam(tuple(P(-1, 1, .24) + V(.5 + s * .17, 0, .06)), tuple(P(-1, 1, 1) + V(.5 + s * .17, 0, .06)), .035, .035, w_, bevel=0) for s in (-1, 1)]
# ---------------------------------------------------------------- the lighthouse
def lighthouse():
    y = 6.2; cx_, cz_ = 78., 52.; q = np.random.RandomState(12); C = sg.Point(cx_, cz_); R = 19.2; A = unary_union([C.buffer(R, 48), rect(70.8, 31.4, 77.4, 36.6)]); ring_ = lambda a, b: C.buffer(b, 64).difference(C.buffer(a, 64)); T_ = lambda a: math.radians(a)
    # a compass on the ground
    star = lambda r0, r1, n, off, w: [sg.Polygon([(cx_, cz_), (cx_ + math.cos(t - w) * r0, cz_ + math.sin(t - w) * r0), (cx_ + math.cos(t) * r1, cz_ + math.sin(t) * r1)]) for t in np.arange(n) * 2 * math.pi / n + off]; star2 = lambda r0, r1, n, off, w: [sg.Polygon([(cx_, cz_), (cx_ + math.cos(t) * r1, cz_ + math.sin(t) * r1), (cx_ + math.cos(t + w) * r0, cz_ + math.sin(t + w) * r0)]) for t in np.arange(n) * 2 * math.pi / n + off]
    a1, b1, a2, b2 = [unary_union(s) for s in (star(1.9, 7.6, 4, 0, .785), star2(1.9, 7.6, 4, 0, .785), star(1.6, 5.4, 4, .785, .785), star2(1.6, 5.4, 4, .785, .785))]; pale, dark = SLAB.but(tint='#e2d2b0'), DARKS.but(tint='#8d8071')
    floor(A, [(C.buffer(.75, 24), STONE.but(tint='#c98f5a'), 0), (a1, pale, 0), (b1, dark, 0), (a2, SLAB.but(tint='#cf9f78'), 0), (b2, DARKS.but(tint='#a57a62'), 0), (ring_(8.0, 8.4), DARKS, 0), (ring_(8.4, 9.6), SLAB, 12), (ring_(9.6, 10.), DARKS, 0), (C.buffer(8.0, 48), SETT.but(tint='#d2bfa4'), 20), (rect(70.8, 31.4, 77.4, 36.6), FLAG, 0), (ring_(16.4, 16.8), STONE.but(scale=1.3, tint='#c2b08e'), 0), (ring_(16.8, 20.), FLAG, 0), (A, SETT, 0)], y, 1.2, pools([(70.4, 50.4, 1.5), (84.6, 47, 1.4), (82.4, 58.8, 1.3), (72.4, 42.4, 1.2)]), lambda x, z: .42 * np.exp(-np.maximum(R - np.hypot(x - cx_, z - cz_), 0) / 1.5) + .16 * (noise(np.c_[x, 0 * x, z], .35) > .2), lambda x, z: 1 + .10 * noise(np.c_[x, 0 * x + 9, z], .11))
    pts = [(cx_ + math.cos(t) * R, cz_ + math.sin(t) * R) for t in np.linspace(0, 2 * math.pi, 49)[:-1]]; W.slab(pts[::-1], .5, y - .03, CONC, ASH.but(scale=2.8, dirt=.35)); W.slab([(70.6, 36.6), (77.6, 36.6), (77.2, 31.4), (71, 31.4)], 1.5, y - .03, CONC, ASH.but(scale=2.8, dirt=.35))
    n = 40; m = stucco('#ecdcb6', .25)
    for k in range(n):
        t0, t1 = k / n * 2 * math.pi, (k + 1) / n * 2 * math.pi; tm = (t0 + t1) / 2; g = abs(math.atan2(math.sin(tm + T_(104)), math.cos(tm + T_(104)))) < .24
        if g: continue
        p = lambda t, r_=18.8: (cx_ + math.cos(t) * r_, cz_ + math.sin(t) * r_); (a, b), (c, d) = p(t0), p(t1); L = math.hypot(c - a, d - b)
        with W.at((a + c) / 2, y, (b + d) / 2, math.degrees(math.atan2(-(d - b), c - a))): W.box((0, 0, 0), (L + .05, .9, .42), m, bevel=0); W.box((0, -.02, 0), (L + .08, .28, .54), ASH, bevel=.02); [W.box((s * L / 4, .9, 0), (L / 2 - .01, .13, .64), STONE.but(tint=np.clip(STONE.tint * q.uniform(.84, 1.06), 0, 1)), bevel=.025) for s in (-1, 1)]; [stain(q.choice(['drip1', 'drip2']), q.uniform(-.8, .8), .55, 1.1, .7, .212) for _ in range(1)]; W.put(q.choice(['weed', 'grassA', 'grassB', 'weed']), q.uniform(-1, 1), 0, -.36, q.uniform(0, 360), q.uniform(.5, 1.)); W.put(q.choice(['weed', 'grassA', 'grassB', 'weed']), q.uniform(-1, 1), 0, -.40, q.uniform(0, 360), q.uniform(.5, 1.))
        if k % 4 == 0:
            X, Zz = p(tm)
            with W.at(X, y, Zz, -math.degrees(tm)): W.box((0, -.02, 0), (.86, 1.28, .86), ASH, bevel=.03); W.box((0, 1.26, 0), (1.04, .14, 1.04), STONE, bevel=.03); W.lathe((0, 1.4, 0), [(.16, 0), (.12, .06), (.10, .10), (.27, .26), (.30, .38), (.22, .54), (.06, .62), (0, .64)], STONE if k % 8 else BRZ, 16)
    # the house of the keeper
    with W.at(66.4, y, 60.4, 128):
        w, h, d = 7., 3.4, 5.; m = stucco('#f1e8d2', .2)
        with W.at(0, 0, d / 2): wall(w, h, [(.8, 2.0, 0, 2.2, 1), (-2.05, -.75, 1., 2.2, 0)], m, 0, .22, y0=-.5); door2(1.4, 0, 0, 0, M('planks', '#c95a40', 1.4), 1.2, 1.6, cut=True, deep=.2); window2(-1.4, 1., 0, 0, 1.3, 1.2, True, True, None); W.put('lantern', .25, 2.2, 0, 0, 1.); W.light(.3, 2.2, .5, '#ffc27a', .7); vine(3.0, .2, h + .1, 1.4, 'bougain', 3, 1.4); vine(-3.0, .3, h, 1.3, 'ivy', 4)
        for a, w2, dd in ((90, d, w / 2), (-90, d, w / 2), (180, w, d / 2)):
            with W.at(0, 0, 0, a): wall(w2, h, [(-.55, .55, 1.1, 2.3, 0)], m, dd, .2, y0=-.5); window2(0, 1.1, dd, 0, 1.1, 1.2, True, False, '#2f6f6a'); [stain(q.choice(['drip1', 'drip2']), X, h - .7, 1.2, 1.2, dd) for X in (-1.5, 1.4)]
        for sx in (-1, 1):
            for sz in (-1, 1): [W.box((sx * (w / 2 - .13), -.1 + i * .45, sz * (d / 2 - .13)), (.60 if i % 2 else .42, .435, .42 if i % 2 else .60), ASH, bevel=.03) for i in range(8)]
        band(w, d, [(0, 0), (.08, .04), (.10, .12), (.22, .20), (.28, .30), (.28, .40), (0, .40)], STONE, h - .18); W.box((0, h + .1, 0), (w, .14, d), M('concrete', '#b3a692', 3., dirt=.4), bevel=0); W.lathe((0, h + .2, 0), [(2.65, 0), (2.65, .16), (2.45, .22)], STONE, 28); W.dome((0, h + .3, 0), 2.45, 1.6, TILE, 32, 8); W.lathe((0, h + 1.88, 0), [(.2, 0), (.12, .2), (.05, .7), (.12, .78), (0, .95)], BRZ, 12); chimney2(-2.6, h + .2, -1.4, 1.1)
        W.put('bench', -1.4, 0, d / 2 + .55, 0, 1.); ring_buoy(2.75, 1.7, d / 2 + .02, 0); [W.put(k, X, 0, d / 2 + .45, 0, s) for X, k, s in ((2.7, 'shrubB', 1.3), (.15, 'agave', .9), (-2.9, 'shrubA', 1.3))]
    # a boat drying on trestles, nets, pots
    q2 = np.random.RandomState(4); lob = [(63.0, 50.2), (62.6, 51.1)]; [lobster(x, z, y, 95) for x, z in lob]; lobster(62.8, 50.7, y + .42, 95); coil(63.4, y, 48.9, .34, 5); heap(92.4, y, 47.4, .8, 1.2, .7, '#5f7f78', 8); [W.put(q2.choice(['shrubA', 'shrubB', 'shrubC', 'agave']), cx_ + math.cos(t) * 18.0, y, cz_ + math.sin(t) * 18.0, q2.uniform(0, 360), q2.uniform(1.2, 1.7)) for t in (.15, .9, 1.25, 1.9, 2.75, 3.3, 5.6, 6.0)]
    # the tower itself: one piece, so that it can go
    X, Z_ = 78., 63.5
    with W.set(group='tower'):
        torn_foot(X, y, Z_)
        W.lathe((X, y - 1, Z_), [(5.4, 0), (5.4, 1.25), (5.3, 1.38), (5.05, 1.45), (5.0, 1.85), (4.85, 1.92), (4.45, 1.95), (4.42, 2.6), (4.55, 2.7), (4.55, 2.88), (4.35, 3.)], ASH.but(scale=2.4), 48); rad = lambda h: 4.2 - h * .068
        for i in range(6):
            y0, y1 = 2 + i * 4.2, 2 + (i + 1) * 4.2; W.lathe((X, y, Z_), [(rad(h), h) for h in np.linspace(y0, y1, 5)], M('plaster', '#d9482f' if i % 2 else '#f2ead8', 3.0, wear=.45, dirt=.12), 48); W.lathe((X, y, Z_), [(rad(y1), y1 - .10), (rad(y1) + .09, y1 - .06), (rad(y1) + .09, y1 + .06), (rad(y1), y1 + .10)], STONE, 48) if i < 5 else None
            for k in range(9): t = k * 40 + i * 17; h = y1 - .85; r_ = rad(h) + .015; W_ = 1.25; f = [stain('drip1' if k % 2 else 'drip2', 0, 0, W_, 1.7, 0) for _ in (0,)] if False else None; \
                [W.mesh([(X + math.sin(T_(t + (u - .5) * 17)) * (rad(h + v * 1.6 - .8) + .012), y + h + v * 1.6 - .8, Z_ + math.cos(T_(t + (u - .5) * 17)) * (rad(h + v * 1.6 - .8) + .012)) for v in (0, 1) for u in (0, .5, 1)], [[0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4]], [(l[0], l[1]) for v in (0, 1) for u in (0, .5, 1) for l in ((ATLAS['drip1'][1] + .002 + ATLAS['drip1'][3] * .98 * u, ATLAS['drip1'][2] + .002 + ATLAS['drip1'][4] * .98 * v),)], M(LAYERS[ATLAS['drip1'][0]], '#ffffff', 1.), n=np.array([(math.sin(T_(t + (u - .5) * 17)), 0, math.cos(T_(t + (u - .5) * 17))) for v in (0, 1) for u in (0, .5, 1)]))]
        for h_, a in ((8, 2.7), (12.6, 3.5), (17, 2.6), (21, 3.4), (12.6, .6), (19, .2)):       # small windows with stone round them
            with W.at(X, y + h_, Z_, math.degrees(a)), W.at(0, 0, rad(h_) - .05): [W.box((s * .48, -.7, 0), (.22, 1.5, .24), STONE, bevel=.03) for s in (-1, 1)]; W.box((0, -.86, .03), (1.3, .16, .36), STONE, bevel=.03); W.box((0, .8, 0), (1.3, .24, .28), STONE, bevel=.03); glass(0, -.7, .76, 1.5, .06, True, 1); W.box((0, -.7, .07), (.05, 1.5, .05), IRN, bevel=0); W.box((0, .02, .07), (.76, .05, .05), IRN, bevel=0)
        T = y + 27.2; W.lathe((X, T, Z_), [(2.35, -.3), (2.5, .0), (2.6, .12), (2.75, .30), (3.35, .62), (3.6, .70), (3.68, .80), (3.68, .96), (3.6, 1.), (1.9, 1.)], STONE, 48)
        for k in range(24):
            with W.at(X, T, Z_, k * 15): W.mesh([(s * .11, a, b) for s in (-1, 1) for a, b in ((-.05, 2.5), (.35, 2.95), (.62, 3.4), (.62, 2.5))], [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 5, 1], [0, 4, 5], [1, 6, 2], [1, 5, 6]], [(0, 0), (.4, .4), (.8, .6), (0, .6)] * 2, ASH); W.pipe([(0, 1., 3.45), (0, 1.95, 3.45)], .028, IRN, 6); W.pipe([(0, 1.12, 3.45), (.22, 1.4, 3.43), (0, 1.68, 3.45), (-.22, 1.4, 3.43), (0, 1.12, 3.45)], .013, IRN, 4)
        [W.pipe([(X + math.cos(t) * 3.45, T + h_, Z_ + math.sin(t) * 3.45) for t in np.linspace(0, 6.284, 49)], r_, m_, 6, ends=False) for h_, r_, m_ in ((1.95, .045, BRZ), (1.68, .02, IRN), (1.12, .02, IRN))]
        W.lathe((X, T + 1, Z_), [(1.85, 0), (1.85, .5), (1.95, .55), (1.95, .64), (1.7, .66)], M('panel', '#2f4a66', 1.6, wear=.6), 32); W.lathe((X, T + 1.95, Z_), [(.25, 0), (.55, .2), (.72, .55), (.76, .9), (.72, 1.25), (.55, 1.6), (.25, 1.8)], M('plain', '#ffe2a0', 1, .95), 20); [W.lathe((X, T + 2.0 + i * .26, Z_), [(.60 + .22 * math.sin((i + .5) / 7 * math.pi), 0), (.66 + .22 * math.sin((i + .5) / 7 * math.pi), .05), (.60 + .22 * math.sin((i + .5) / 7 * math.pi), .10)], BRZ, 20) for i in range(7)]
        for i in range(12):
            with W.at(X, T, Z_, i * 30): W.beam((0, 1.6, 1.78), (0, 3.95, 1.78), .08, .08, BRZ, bevel=0); W.beam((0, 1.6, 1.78), (.92, 3.95, 1.54), .035, .035, BRZ, bevel=0) if i % 2 else None
        W.lathe((X, T + 2.75, Z_), [(1.80, 0), (1.84, .02), (1.84, .07), (1.80, .09)], BRZ, 24); W.lathe((X, T + 3.9, Z_), [(1.7, -.1), (2.2, -.05), (2.32, .05), (2.30, .16), (2.1, .26), (1.75, .62), (1.25, 1.05), (.7, 1.4), (.34, 1.56), (.30, 1.8), (.36, 1.86), (.10, 2.0), (.06, 2.9), (.2, 3.0), (.2, 3.16), (0, 3.3)], M('steel', '#6fa391', 1.4, dirt=.3), 32); [W.beam((X + math.cos(t) * 2.2, T + 4.1, Z_ + math.sin(t) * 2.2), (X + math.cos(t) * .75, T + 5.32, Z_ + math.sin(t) * .75), .06, .06, VERD, bevel=0) for t in np.arange(0, 6.28, .785)]
        with W.at(X, T + 7.0, Z_, 60): W.pipe([(-1.0, 0, 0), (.8, 0, 0)], .025, IRN, 5); W.box((-1.0, -.28, 0), (.5, .55, .03), IRN, bevel=0); W.mesh([(.7, -.16, 0), (1.15, 0, 0), (.7, .16, 0)], [[0, 1, 2], [0, 2, 1]], [(0, 0), (.4, .1), (0, .3)], IRN)
        with W.at(X, y + .9, Z_ - 4.28, 180): W.box((0, 2.35, .10), (2.3, .22, .5), STONE, bevel=.04); [W.box((s * .92, -.1, .08), (.30, 2.45, .36), STONE, bevel=.03) for s in (-1, 1)]; W.box((0, 0, .02), (1.56, 2.36, .08), IRN, bevel=0); [board((-.62 + i * .207, .02, .10), (.195, 2.3, .06), M('planks', '#4f9a94', 2.6, wear=.6), i) for i in range(7)]; [W.box((0, h_, .15), (1.4, .10, .03), IRN, bevel=.005) for h_ in (.45, 1.75)]; W.lathe((.42, 1.1, .16), [(.05, 0), (.06, .04), (0, .08)], BRZ, 10, R=rot(90)); W.lathe((0, 2.62, .22), [(.10, 0), (.13, .1), (.10, .24), (.04, .3), (0, .32)], M('plain', '#ffd89a', 1, .75), 10)
def torn_foot(X, y, Z_):
    """what comes out of the ground with the lighthouse, and what stays behind. All of it is inside of the tower's foot or under the paving until it is lifted"""
    q = np.random.RandomState(78); ER, ST = M('soil', '#8a6a50', 2.6, dirt=.3), M('cliff', '#b39c84', 3.); T, n = np.linspace(0, 2 * np.pi, 41), 41
    def round_(prof, m, rough, lift, seed, down):
        """rows of (radius, height), pushed about by noise; closed at its last row"""
        a = np.array(prof, float); R, H = a[:, :1], a[:, 1:]; C = np.stack([np.sin(T) * np.ones_like(R), np.zeros((len(a), n)) + H, np.cos(T) * np.ones_like(R)], -1); k = noise(np.stack([C[..., 0] * 2.1, H * .55 + 0 * T, C[..., 2] * 2.1], -1) + seed, 1.) + .5 * noise(np.stack([C[..., 0] * 5.3, H * 1.3 + 0 * T, C[..., 2] * 5.3], -1) + seed, 1.); f = np.sin(np.linspace(0, 1, len(a)) * np.pi)[:, None] ** .5
        r_ = R * (1 + rough * k * f); v = np.stack([X + np.sin(T) * r_, y + H + lift * k * f, Z_ + np.cos(T) * r_], -1); i, j = [u.ravel() for u in np.meshgrid(np.arange(len(a) - 1), np.arange(n - 1), indexing='ij')]; t = np.r_[np.c_[i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1], np.c_[i * n + j, (i + 1) * n + j + 1, i * n + j + 1]]; P = v.reshape(-1, 3)
        N = np.cross(np.gradient(v, axis=0), np.gradient(v, axis=1)); N[:, [0, -1]] = (N[:, :1] + N[:, -1:]) / 2; N[-1] = [0, -1 if down else 1, 0]; N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; g = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); c_ = P[t].mean(1) - [X, y - 2., Z_]; t = t if (g * c_).sum() > 0 and down or g[:, 1].sum() > 0 and not down else t[:, ::-1]; g = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); N *= np.sign((g * N.reshape(-1, 3)[t[:, 0]]).sum()) or 1.; W.mesh(P, t, np.c_[np.tile(T, len(a)) * R.max(), np.repeat(np.cumsum(np.r_[0, np.linalg.norm(np.diff(a, axis=0), axis=1)]), n)], m, n=N.reshape(-1, 3), solid=False)
    with W.set(solid=False):
        # the clod: old footings on top, earth and rock under them, narrower towards a ragged end
        W.lathe((X, y - 2.1, Z_), [(5.05, 0), (5.3, .12), (5.3, .5), (5.12, .54), (5.36, .62), (5.36, 1.2)], ASH.but(scale=2.2, dirt=.5), 40)
        round_([(5.15, -1.7), (5.1, -2.3), (4.75, -3.1), (4.1, -4.1), (3.1, -5.1), (1.9, -5.9), (.8, -6.4), (0, -6.6)], ER, .13, .5, 3.7, True)
        for k in range(30): t = k * 2.39996; h = q.uniform(-5.4, -2.2); r_ = np.interp(h, [-6.4, -5.1, -4.1, -3.1, -2.2], [.7, 3.0, 4., 4.7, 5.0]); s = q.uniform(.3, .85); W.blob((X + math.sin(t) * r_, y + h, Z_ + math.cos(t) * r_), (s, s * .8, s), ST, 400 + k, .4, 1.4, 9)
        for k in range(20): t = q.uniform(0, 6.283); h = q.uniform(-5.6, -2.6); r_ = np.interp(h, [-6.4, -5.1, -4.1, -3.1, -2.2], [.6, 2.8, 3.8, 4.5, 4.9]); d = q.uniform(.5, 1.5); w = q.uniform(-.25, .25); W.pipe([(X + math.sin(t + w * u) * (r_ + d * u * .7), y + h - d * u * u * 1.3, Z_ + math.cos(t + w * u) * (r_ + d * u * .7)) for u in (0, .3, .65, 1.)], np.array([.09, .07, .045, .012]), M('bark', '#6d5038', .8), 6)
        # what had been laid to it: two pipes broken off, the cable of the lamp
        for t, h, r0, m in ((.9, -2.5, .20, BRZ), (3.9, -3.2, .15, IRN)): c, s = math.cos(t), math.sin(t); W.pipe([(X + s * 3.6, y + h, Z_ + c * 3.6), (X + s * 5.5, y + h, Z_ + c * 5.5), (X + s * 6.0, y + h - .3, Z_ + c * 6.0)], r0, m, 10); W.pipe([(X + s * 5.05, y + h, Z_ + c * 5.05), (X + s * 5.25, y + h, Z_ + c * 5.25)], r0 * 1.35, m, 10)
        W.pipe([(X + math.sin(2.3) * r_, y + h, Z_ + math.cos(2.3) * r_) for r_, h in ((4.2, -2.6), (5.3, -2.5), (5.75, -3.3), (5.6, -4.6), (5.9, -5.7), (5.8, -6.6))], .055, M('plain', '#2b2a2c', 1.), 6)
        # the hole it leaves: earth thrown up in a ring, broken footings in it
        with W.set(group='main'):
            round_([(4.85, .02), (4.55, .20), (4.1, .46), (3.6, .42), (2.9, .20), (1.8, .09), (.8, .07), (0, .07)], ER, .05, .10, 9.1, False)
            for k in range(26): t = k * 2.39996; r_ = q.uniform(1.2, 4.2); s = q.uniform(.22, .62); W.box((X + math.sin(t) * r_, y + .04 + (.24 if r_ > 3.2 else 0), Z_ + math.cos(t) * r_), (s * 1.5, s * .7, s), ASH.but(dirt=.5) if k % 3 else ST, bevel=.04, R=rot(q.uniform(-24, 24), q.uniform(0, 360), q.uniform(-24, 24)))
            W.pipe([(X + math.sin(.9) * r_, y + h, Z_ + math.cos(.9) * r_) for r_, h in ((4.2, .1), (3.7, .5), (3.45, .95))], .2, BRZ, 10)
def terrace():
    """the wide side of the station: what waits for the next car, and a good place to fish"""
    y = 15.; q = np.random.RandomState(9); wd = M('planks', '#b98a56', 1.1, wear=.3)
    def big(x, z, a, w, h, d, k=0):         # a wooden box with frame and rope
        with W.at(x, y + k, z, a):
            W.box((0, 0, 0), (w, h, d), wd.but(tint=np.clip(wd.tint * q.uniform(.8, 1.1), 0, 1)), bevel=.02)
            for s in (-1, 1): [W.box((s * (w / 2 - .06), 0, t * (d / 2)), (.12, h, .05), OAKD, bevel=.01) for t in (-1, 1)]; [W.box((0, e, s * d / 2), (w, .12, .06), OAKD, bevel=.01) for e in (0, h - .12)]; [W.box((s * w / 2, e, 0), (.06, .12, d), OAKD, bevel=.01) for e in (0, h - .12)]; W.beam((-w / 2 + .1, .1, s * d / 2), (w / 2 - .1, h - .1, s * d / 2), .10, .05, OAKD)
            for s in (-.24, .24): W.pipe([(s * w, 0, d / 2 + .05), (s * w, h + .03, d / 2 + .04), (s * w, h + .03, -d / 2 - .04), (s * w, 0, -d / 2 - .05)], .022, M('wicker', '#c9ab72', .25), 6)
    with W.set(solid=False):
        big(-40.4, -50.0, 4, 1.5, 1.1, 1.1); big(-38.7, -50.1, -7, 1.1, .85, 1.0); big(-40.2, -50.05, 16, .95, .7, .8, 1.1); W.put('barrel2', -41.75, y, -49.95, 20, 1.); W.put('barrel2', -42.45, y, -50.5, 80, .92); [W.put('sack', x, y + k, z, a, 1.) for x, z, a, k in ((-39.3, -51.1, 20, 0), (-38.75, -51.2, 100, 0), (-39.0, -51.15, 60, .26))]
        with W.at(0, y - Y, 0): cart(-44.6, -51.0, 14)
        [lobster(-36.2, z, y + k, a) for z, a, k in ((-55.1, 92, 0), (-54.9, 86, .42))]; coil(-36.4, y, -53.9, .30, 5); coil(-37.6, y, -50.3, .26, 4, '#5f8f9a'); [buoy(-35.75, y, -54.2 + i * .34, c) for i, c in enumerate(('#c9482f', '#d9a02c'))]
        with W.at(-35.05, y, -51.6, -90): net(0, .12, .05, 1.7, .95)
        W.put('bench', -38.6, y, -55.4, 90, 1.)
    solid(-39.7, -50.1, 3.2, 1.2, 1.1, y); solid(-44.4, -50.95, 2.0, 1.1, 1.0, y); solid(-42.1, -50.2, 1.3, .8, .9, y); solid(-36.2, -55, .6, .9, .8, y)
def roofs():
    """the first roof: somebody lives up here"""
    y = 14.43; q = np.random.RandomState(3)
    with W.set(solid=False):
        for z in (1.0, 5.4, 10.4): W.lathe((-91.0, y, z), [(.09, 0), (.09, .05), (.035, .08), (.03, 3.0), (.05, 3.04), (0, 3.1)], IRN, 10)
        W.lathe((-84.0, y, 10.4), [(.09, 0), (.09, .05), (.035, .08), (.03, 3.0), (.05, 3.04), (0, 3.1)], IRN, 10)
        span((-91.0, y + 3, 1.0), (-91.0, y + 3, 5.4), .25, 'bulb', 9); span((-91.0, y + 3, 5.4), (-91.0, y + 3, 10.4), .3, 'bulb', 10); span((-91.0, y + 3, 10.4), (-84.0, y + 3, 10.4), .4, 'bulb', 13); [W.light(x, y + 2.5, z, '#ffc27a', 1.3) for x, z in ((-91, 3.2), (-91, 7.9), (-89, 10.4), (-86, 10.4))]
        washing((-91.0, y + 2.1, 1.0), (-91.0, y + 2.1, 5.4), 11)
        with W.at(-89.2, y, 9.4, 0):       # a skylight, the lamp on below it
            W.box((0, 0, 0), (1.9, .34, 1.3), STONE, bevel=.03); g = M('plain', '#ffcf8a', 1, .55); [W.quad((X, .35, .52), (X + .54, .35, .52), (X + .54, .62, -.52), (X, .62, -.52), g) for X in (-.86, -.27, .32)]; [W.beam((X, .36, .56), (X, .66, -.56), .05, .06, OAKD) for X in (-.90, -.30, .30, .90)]; W.box((0, .33, .58), (1.9, .07, .07), OAKD); W.box((0, .33, -.58), (1.9, .33, .07), OAKD); [W.mesh([(s * .93, .34, .56), (s * .93, .34, -.56), (s * .93, .66, -.56)], [[0, 1, 2] if s > 0 else [0, 2, 1]], [(0, 0), (1, 0), (1, .3)], OAKD) for s in (-1, 1)]
        W.light(-89.2, y + 1.1, 9.2, '#ffc27a', 1.8)
        W.put('table', -84.9, y, 9.6, 0); [W.put('chair', x, y, z, a, 1., c) for x, z, a, c in ((-85.6, 9.3, 70, '#c9584a'), (-84.3, 9.1, -40, '#4f8a86'))]; [W.put(k, x, y, z, a, s) for k, x, z, a, s in (('shrubA', -83.8, 10.6, 0, 1.0), ('shrubC', -90.6, 6.2, 40, 1.0), ('agave', -83.7, 1.0, 10, .9))]
    solid(-89.2, 9.4, 1.9, 1.3, .5, y); solid(-84.9, 9.6, .7, .7, .75, y)
yard(); station(); terrace(); roofs(); pylon2(-7.5, -48.5, 14.6); pylon2(26, -31.2, 7.4); piers(); causeway(); lighthouse()
