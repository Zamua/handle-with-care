"""What stands at the ends of the two streets: a treehouse, a shut town gate, a place to look out to sea, a windmill. Run inside hill() of vast_hill.py"""
def rail_ring(R, y, a0, a1, m=NAVY):
    """a railing round a middle, angles in degrees"""
    n = max(2, int(abs(a1 - a0) / 24)); P = [(math.sin(math.radians(a)) * R, math.cos(math.radians(a)) * R) for a in np.linspace(a0, a1, n + 1)]
    for p, q_ in zip(P, P[1:]):
        for h in (.5, 1.): W.beam((p[0], y + h, p[1]), (q_[0], y + h, q_[1]), .07, .07, m, solid=False)
        W.beam((p[0], y, p[1]), (p[0], y + 1.04, p[1]), .09, .09, m, solid=False); L = math.hypot(q_[0] - p[0], q_[1] - p[1])
        with W.at((p[0] + q_[0]) / 2, y, (p[1] + q_[1]) / 2, math.degrees(math.atan2(-(q_[1] - p[1]), q_[0] - p[0]))): block(-L / 2, L / 2, 0, 1., -.06, .06)
def sector(R0, R1, a0, a1, y, t, m):
    """planks round a middle"""
    n = max(2, int(abs(a1 - a0) / 20)); A_ = np.radians(np.linspace(a0, a1, n + 1))
    for p, q_ in zip(A_, A_[1:]): W.slab([(math.sin(p) * R0, math.cos(p) * R0), (math.sin(p) * R1, math.cos(p) * R1), (math.sin(q_) * R1, math.cos(q_) * R1), (math.sin(q_) * R0, math.cos(q_) * R0)], y - t, y, m, bevel=0, bottom=True)
# ---- south end of the second street: a round terrace, a very old tree, a house in it
def treehouse(x, z):
    with W.at(x, 23.5, z), low():
        b0((0, 0, 0), (4.6, .5, 4.6), ASHL, top=M('soil', '#8a7a68', .8)); W.lathe((0, 0, 0), [(1.9, .5), (1.25, 1.1), (1.0, 2.4), (.92, 5.), (1.0, 7.2), (.7, 9.), (.3, 11.)], M('bark', '#a58868', 1.6) if 'bark' in LAYERS else OAKD, 12)
        for i, a in enumerate((20, 95, 170, 240, 310)): t = math.radians(a); W.pipe([(math.sin(t) * .5, 7.4 + .3 * i, math.cos(t) * .5), (math.sin(t) * 2.4, 9.6 + .2 * i, math.cos(t) * 2.4), (math.sin(t) * 4.2, 10.8 + .25 * i, math.cos(t) * 4.2)], [.42, .3, .12], OAKD, 6, solid=False); crown('branch', (math.sin(t) * 3.8, 11. + .25 * i, math.cos(t) * 3.8), (2.7, 1.7, 2.7), 46, 1.7, i, .1, tint=((.92, 1., .86), (1, 1, 1)))
        crown('branch', (0, 13., 0), (3., 2., 3.), 60, 1.8, 9, .1, tint=((.92, 1., .86), (1, 1, 1)))
        n, st, a0 = 17, 26., 150.
        for i in range(n):
            a = a0 + st * i; y = .5 + .40 * (i + 1)
            with W.at(0, 0, 0, a): b0((0, y - .12, 2.35), (1.35, .12, 1.7), OAK if i % 3 else PLANK); W.beam((0, y - .9, 1.0), (0, y - .1, 2.9), .12, .12, OAKD, solid=False)
        e = a0 + st * (n - 1); Y_ = .5 + .4 * (n + 1); sector(.8, 4.1, e + 14, e + 250, Y_, .16, OAK); rail_ring(4.0, Y_, e + 40, e + 250, OAKD)
        for a in (e + 40, e + 95, e + 150, e + 205, e + 245): t = math.radians(a); W.beam((math.sin(t) * .9, Y_ - 2.2, math.cos(t) * .9), (math.sin(t) * 3.4, Y_ - .15, math.cos(t) * 3.4), .2, .2, OAKD, solid=False)
        with W.at(0, Y_, 0, e + 165):      # the hut: three walls, a roof, an open side that looks at the stairs
            w_, d_ = 2.9, 1.9; b0((0, 0, 3.75), (w_, 2., .1), PLANK); b0((-w_ / 2, 0, 2.85), (.1, 2., d_), TEAL); b0((w_ / 2, 0, 2.85), (.1, 2., d_), REDM); b0((0, 2.0, 2.8), (w_ + .7, .12, d_ + .8), TILE, R=rot(9)); b0((0, 0, 3.4), (1.6, .3, .6), CLOTH('#5aa7c8'), solid=False); W.put('lantern', 0, 1.3, 1.95, 180); E_('lost', 0, 0, 2.7, id='t_flag')
        for s in (0, 1): t = math.radians(e + 60 + 30 * s); W.put('sack', math.sin(t) * 3.3, Y_, math.cos(t) * 3.3, 40 * s)
        W.put('bench', 3.4, 0, 3.2, 45); W.put('bench', -3.6, 0, 3., -45); who('bench', 3.4, 0, 3.2, 45); who('pair', -2.6, 0, -4.2, 20); kitty(1.6, .5, 1.9, 40)
x_, z_ = -76.6, 117.6; g_ = disc(x_, z_, 8.6, 26).difference(A.poly).difference(B.poly.buffer(.4)); ground_(g_, 23.5, SLAB, 24.4, ASHL); TAKEN_.append(g_)
parapet([(x_ + math.sin(math.radians(a)) * 8.4, z_ + math.cos(math.radians(a)) * 8.4) for a in np.linspace(-52, 128, 11)], 23.5, 'balus', deep=24.4); treehouse(x_ + .6, z_ + 1.2)
# ---- south end of the third street: the old town gate. It is shut, and the notice says since when
with B.spot(.35):
    with W.at(0, 0, 0, 90):      # +z along the street
        with low():
            for s in (-1, 1): b0((s * 5.4, -31, 0), (3.8, 38.6, 2.6), ASHL); b0((s * 5.4, 7.6, 0), (4.2, .4, 3.), CONC); [b0((s * 5.4 + i, 8., 0), (.7, .8, 2.6), ASHL) for i in (-1.4, 0, 1.4)]; W.lathe((s * 5.4, 8.7, 0), [(1.05, -.7), (1.05, 0), (1.3, 0), (1.35, .1), (.7, 1.3), (0, 2.)], VERD, 12)
            b0((0, -31, 0), (7.2, 30.96, 2.4), ASHL); b0((0, 5.2, 0), (7.2, 1.7, 1.8), ASHL); b0((0, 6.9, 0), (7.4, .25, 2.1), CONC); [b0((s * 1.78, 0, .1), (3.5, 5.2, .22), M('planks', '#6d4a30', 1.3, wear=.5)) for s in (-1, 1)]
            with look(): [b0((0, y, .26), (6.9, .22, .08), IRN) for y in (.7, 2.5, 4.3)]; [W.lathe((s * .3, 1.6, .24), [(.2, 0), (.2, .05), (.13, .05), (.13, 0)], BRZ, 12, R=rot(90)) for s in (-1, 1)]; b0((1.9, 1.5, .23), (1.3, .95, .05), OAKD); pic('stowe', 1.9, 1.98, 1.15, .6, z=.3)
        W.put('lantern', -3.1, 3.6, 1.35, 0); W.put('lantern', 3.1, 3.6, 1.35, 0); kitty(4.6, 0, 2.2, 20)
    TAKEN_.append(B.foot(1., 0, 3., 15.))
# ---- north end of the second street: a round place under a roof on pillars, with a big telescope
x_, z_ = -13.2, -94.; g_ = disc(x_, z_, 8., 26).difference(A.poly).difference(B.poly.buffer(.4)); ground_(g_, 23.5, SLAB, 24.4, ASHL); TAKEN_.append(g_)
parapet([(x_ + math.sin(math.radians(a)) * 7.8, z_ + math.cos(math.radians(a)) * 7.8) for a in np.linspace(-38, 148, 11)], 23.5, 'balus', deep=24.4)
with W.at(x_ + .6, 23.5, z_ + .6):
    W.lathe((0, 0, 0), [(4.6, 0), (4.6, .22), (4.2, .22), (4.2, .44), (0, .44)], CONC, 24)
    with low():
        for i in range(8): t = 2 * math.pi * (i + .5) / 8; W.lathe((math.sin(t) * 3.6, .44, math.cos(t) * 3.6), [(.34, 0), (.34, .2), (.24, .26), (.2, 3.2), (.34, 3.4), (.34, 3.6)], M('plaster', WHITE, 2.4) if isinstance(WHITE, str) else CONC, 10)
        W.lathe((0, 4.04, 0), [(4.3, 0), (4.4, .1), (4.4, .45), (4.1, .5), (3.5, 1.5), (2., 2.5), (.4, 2.9), (.35, 3.5), (0, 3.9)], VERD, 20); W.lathe((0, 4.05, 0), [(0, 0), (4.3, .001)], OAK, 20, solid=False)
        b0((0, .44, 0), (.9, .5, .9), CONC); W.pipe([(0, .9, 0), (0, 1.7, 0)], .12, BRZ, 8); t = math.radians(60); W.pipe([(-math.sin(t) * 1.1, 1.45, -math.cos(t) * 1.1), (math.sin(t) * 1.5, 2.35, math.cos(t) * 1.5)], [.13, .24], BRZ, 12, solid=False); W.pipe([(math.sin(t) * 1.4, 2.31, math.cos(t) * 1.4), (math.sin(t) * 1.65, 2.4, math.cos(t) * 1.65)], .29, IRN, 12, solid=False)
    [W.put('bench', math.sin(math.radians(a)) * 2.7, .44, math.cos(math.radians(a)) * 2.7, a + 180) for a in (180, 225, 0)]; who('bench', 0, .44, -2.7, 0); kitty(1.6, .44, -1.8, 200)
# ---- north end of the third street: a windmill on its own hill top. A stair goes up to its gallery
mx, mz = -1.6, -117.4; g_ = disc(mx - .6, mz + 2., 10.6, 30).difference(B.poly).difference(A.poly.buffer(.4)); ground_(g_, 30., SLAB, 31., ASHL); TAKEN_.append(g_)
parapet([(mx - .6 + math.sin(math.radians(a)) * 10.4, mz + 2. + math.cos(math.radians(a)) * 10.4) for a in np.linspace(-50, 226, 17)], 30., 'wall', deep=31.)
MA = 25.       # where the sails look: at the town and the sea
with W.at(mx, 30., mz, MA):
    with low():
        W.lathe((0, 0, 0), [(3.3, -.2), (3.3, .5), (3.15, .6), (2.35, 9.2), (2.5, 9.3), (2.5, 9.6)], stucco('#cbc2b0'), 20); W.lathe((0, 9.6, 0), [(2.2, 0), (2.7, 0), (2.6, .7), (2.0, 1.9), (.9, 2.8), (0, 3.05)], TILET, 16)
        sector(2.6, 4.7, -125, 200, 4.6, .16, OAK); rail_ring(4.6, 4.6, -95, 200, OAKD)
        for a in np.arange(-110, 201, 38.): t = math.radians(a); W.beam((math.sin(t) * 2.9, 2.9, math.cos(t) * 2.9), (math.sin(t) * 4.4, 4.5, math.cos(t) * 4.4), .18, .18, OAKD, solid=False)
        with look():
            for a, y, r in ((30, 1.4, 3.05), (-60, 6.2, 2.62), (90, 6.6, 2.6), (180, 6.4, 2.62)):
                with W.at(0, 0, 0, a): b0((0, y, r - .1), (.8, 1.1, .12), DARK); b0((0, y - .12, r), (1.05, .12, .24), CONC); [b0((s * .62, y, r - .04), (.4, 1.1, .06), TEAL) for s in (-1, 1)]
        with W.at(0, 0, 0, 90): W.put('hdoor', 0, 0, 3.22, 0, 1, '#4f8f8c')
    with W.at(0, 0, 0, -110):       # stair along the wall, up to where the gallery begins
        for i in range(15): y = 4.6 * (i + 1) / 15; b0((-7.3 + .42 * (i + .5), 0, 3.75), (.43, y, 1.7), ASHL, skip='y', top=SLAB)
        for i in range(5): y = 4.6 * (i * 3 + 3) / 15; b0((-7.3 + .42 * (i * 3 + 1.5), 0, 4.72), (1.28, y + .75, .24), stucco('#cbc2b0'), skip='y'); b0((-7.3 + .42 * (i * 3 + 1.5), y + .75, 4.72), (1.34, .1, .36), CONC)
    b0((0, 8.6, 2.9), (.5, .5, 1.4), OAKD, solid=False); E_('lost', 0, 4.6, -3.7, id='t_mill'); who('door', 4.6, 0, 1.4, 90); HILL['hub'] = W.world(0, 8.85, 3.75); HILL['millyaw'] = W.yaw(0)
    with W.set(group='own:sails', solid=False), W.at(0, 8.85, 3.75):
        W.lathe((0, 0, -.2), [(0, 0), (.42, 0), (.42, .3), (.2, .55), (0, .6)], BRZ, 10, R=rot(90))
        for k in range(4):
            with W.at(0, 0, 0, R=rot(0, 0, k * 90 + 22)):
                b0((0, 0, 0), (.18, 5.9, .12), OAKD); [b0((.62, .95 + i * .8, 0), (1.3, .07, .05), OAK) for i in range(7)]; b0((1.24, .95, 0), (.07, 4.87, .05), OAK); c = CLOTH('#f2ead8' if k % 2 else '#e59a7a')
                W.quad((.1, 1., -.03), (1.2, 1., -.12), (1.2, 5.6, -.12), (.1, 5.6, -.03), c); W.quad((1.2, 1., -.13), (.1, 1., -.04), (.1, 5.6, -.04), (1.2, 5.6, -.13), c)
    for x, z, k in ((-6.4, 4.6, 0), (6., -2.4, 1), (4., 6.4, 2)): W.put('sack', x, 0, z, 40 * k); W.put('sack', x + .6, 0, z + .3, 70 * k)
with B.spot(B.T - 7., B.hw - 1.6): W.put('bench', 0, 0, 0, 0)
# ---- what is left between the houses: earth held by walls, nearly as high as the third street, so that nobody can fall behind a house and be stuck there
SOILB = M('soil', '#9c8a70', 1.6)
def terrace(g, y, deep, side, green):
    for e in getattr(g.buffer(-.12).buffer(.12), 'geoms', [g.buffer(-.12).buffer(.12)]):
        if e.is_empty or e.area < .6: continue
        e = e.simplify(.05)
        floor(e, y, GRASS); T_ = [np.array(t.exterior.coords)[:3] for t in _sh.constrained_delaunay_triangles(e).geoms]
        with hid(): W.mesh([(x, y, z) for t in T_ for x, z in (t if (t[1] - t[0])[0] * (t[2] - t[0])[1] < (t[1] - t[0])[1] * (t[2] - t[0])[0] else t[::-1])], [[i, i + 1, i + 2] for i in range(0, 3 * len(T_), 3)], [(0, 0)] * (3 * len(T_)), GRASS)
        with W.set(show=bool(side)):
            for r in (e.exterior, *e.interiors):
                P = np.array(r.coords)[:-1]; a_ = np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]); P = P[::-1] if (a_ < 0) == (r is e.exterior) else P
                for a, b in zip(P, np.roll(P, -1, 0)): L = np.linalg.norm(b - a); W.quad((a[0], y - deep, a[1]), (b[0], y - deep, b[1]), (b[0], y, b[1]), (a[0], y, a[1]), side or GRASS, uv=[[0, 0], [L, 0], [L, deep], [0, deep]])
        x0, z0, x1, z1 = e.bounds
        n, in_ = int(e.area / 4 * green), e.buffer(-.4)
        for _ in range(n * 14):
            p = sg_.Point(hq.uniform(x0, x1), hq.uniform(z0, z1))
            if n > 0 and in_.contains(p): n -= 1; W.put(hq.choice(['bush', 'grassA', 'grassB', 'weed', 'grassA', 'bushB']), p.x, y - .04, p.y, hq.uniform(0, 360), hq.uniform(.7, 1.2))
ALL_ = _sh.unary_union([t.buffer(-.25) for t in TAKEN_])      # a little under everything, so that no crack stays open
mid_ = sg_.Polygon([A.xz(u, 0) for u in np.linspace(0, A.T, 90)] + [B.xz(u, 0) for u in np.linspace(B.T, 0, 90)]).buffer(0)
for x, z, k in ((-99.5, 111., 0), (-106.5, 101.5, 1), (-93., 119.5, 2)): tree(x, 29.5, z, 1.5, LEAF, k)
terrace(mid_.difference(A.poly.buffer(4.4)).difference(ALL_), 29.55, 31., ASHL, 1.)
strip = mid_.intersection(A.poly.buffer(4.2)).difference(A.poly.buffer(1.)).difference(_sh.unary_union(TAKEN_).buffer(.45))      # bare earth between the houses and under the walls: plant it
x0, z0, x1, z1 = strip.bounds
for x in np.arange(x0, x1, 1.15):
    for z in np.arange(z0, z1, 1.15):
        p = sg_.Point(x + hq.uniform(-.4, .4), z + hq.uniform(-.4, .4))
        if strip.contains(p): W.put(hq.choice(['bush', 'grassA', 'bushB', 'weed', 'grassB']), p.x, 23.3, p.y, hq.uniform(0, 360), hq.uniform(.8, 1.3))
HB = 19.; back_ = sg_.Polygon([B.xz(u, -B.hw + .2) for u in np.linspace(0, B.T, 120)] + [B.xz(u, -HB) for u in np.linspace(B.T, 0, 120)]).buffer(0).union(sg_.box(-174.4, -30, -148, 23)).union(B.l.buffer(HB, cap_style=2, single_sided=True).buffer(0) if B.l.buffer(1, single_sided=True).contains(sg_.Point(*B.xz(100, -.5))) else sg_.Polygon())
terrace(back_.difference(ALL_), 29.9, 14., ASHL, .5)      # its walls reach down to the ground: nobody walks in under it
HILL['back'] = [[round(float(v), 1) for v in B.xz(u, -HB + .5)] for u in (0, 42.5, 88.9, 118, 178, 188.9, 237.2, 280.5, 320, 356.4, B.T)]
