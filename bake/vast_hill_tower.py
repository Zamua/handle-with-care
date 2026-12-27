"""The bell tower on the third street. One walks round it four times on the outside: a stair, broken pieces under the clock, planks on chains, a stair to the bell. Run inside hill() of vast_hill.py"""
BX, BY, BZ, BH = -151., 30., -4., 4.          # BH: half as wide as the tower
TAKEN_.append(sg_.box(BX - 7, BZ - 7, BX + 7, BZ + 7))
STAIRM = M('ashlar', '#c4ad88', 2.0, dirt=.15)
with W.at(BX, BY, BZ):
    # ---- the clock room at its foot
    room(8, 8, 6.5, {1: [(-1.6, 1.6, 0, 4.2, 1)]}, ASHL, M('ashlar', '#b08f6c', 1.8), t=.9); boards(6.2, 6.2, M('planks', '#94704c', 1.4, wear=.5))
    b0((0, 6.5, 0), (8, 15.8, 8), ASHL)
    with look():
        for s in range(4):          # corners, bands, windows
            with W.at(0, 0, 0, s * 90):
                for i in range(22): b0((3.55 if i % 2 else 3.42, i * 1.0, 4.0), (.9 if i % 2 else 1.16, .92, .12), CONC, skip='zy'); b0((-3.55 if i % 2 else -3.42, i * 1.0, 4.0), (.9 if i % 2 else 1.16, .92, .12), CONC, skip='zy')
                for y in ((9.6, 21.2) if s else (21.2,)): b0((0, y, 4.0), (8.3, .3, .3), CONC, skip='z')
                if s != 1:
                    for y in ((10.6, 17.4) if s == 3 else (8.8,) if s == 0 else (6.6, 15.6)): b0((0, y, 4.), (.5, 1.7, .06), DARK, skip='z'); b0((0, y - .14, 4.02), (.8, .14, .2), CONC, skip='z'); b0((0, y + 1.7, 4.02), (.8, .22, .16), CONC, skip='z')
    with W.at(0, 0, 0, 90):         # door: stones round the arch, a lamp on either side
        with look(): [b0((math.cos(t) * 1.82, 2.6 + math.sin(t) * 1.82 - .23, 4.02), (.46, .46, .3), CONC, R=rot(0, 0, math.degrees(t) - 90)) for t in np.linspace(.12, math.pi - .12, 11)]; [b0((s * 1.82, 0, 4.02), (.44, 2.6, .3), CONC) for s in (-1, 1)]
        W.put('lantern', -2.6, 3.1, 4.0, 0); W.put('lantern', 2.6, 3.1, 4.0, 0)
    # ---- what makes the clock go: wheels on the back wall, weights on ropes, a long pendulum
    def gearwheel(x, y, z, r, n, m, t=.12):
        with W.at(x, y, z, R=rot(90)), look():
            W.lathe((0, 0, 0), [(r * .8, 0), (r, 0), (r, t), (r * .8, t), (r * .8, 0)], m, 20); W.lathe((0, -.04, 0), [(0, 0), (r * .2, 0), (r * .2, t + .08), (0, t + .08)], m, 10)
            for i in range(n): a = 2 * math.pi * i / n; b0((math.sin(a) * (r + .06), 0, math.cos(a) * (r + .06)), (r * 3.0 / n, t, .16), m, R=yaw(math.degrees(a)), skip='yZ')
            for i in range(5): a = 2 * math.pi * i / 5; b0((math.sin(a) * r * .5, .02, math.cos(a) * r * .5), (r * .12, t - .04, r * .72), m, R=yaw(math.degrees(a)), skip='y')
    with low():
        W.light(0, 4.6, .4, '#ffc27a', 9.); W.light(1.6, 2.6, 2., '#ffc27a', 4.); W.pipe([(0, 6.5, .4), (0, 5.3, .4)], .02, IRN, 4, solid=False); W.put('lantern', 0, 4.9, .4, 0)
        with W.at(0, 0, 0, 90):    # +z looks out of the door
            b0((0, 0, -2.5), (4.6, .5, .9), OAKD); [b0((s * 2.1, .5, -2.6), (.26, 5.2, .5), OAKD) for s in (-1, 1)]; b0((0, 5.4, -2.6), (4.7, .3, .6), OAKD)
            gearwheel(-.7, 2.2, -2.5, 1.15, 28, BRZ); gearwheel(.85, 3.2, -2.5, .72, 18, IRN); gearwheel(1.3, 1.75, -2.4, .82, 20, BRZ); gearwheel(-.2, 4.25, -2.4, .95, 24, IRN)
            for x, y in ((-1.7, 1.5), (1.75, .9)): W.pipe([(x, 5.4, -1.95), (x, y + .9, -1.95)], .025, OAKD, 5, solid=False); W.lathe((x, y, -1.95), [(0, 0), (.24, 0), (.24, .8), (.1, .9), (0, .9)], IRON_, 10, solid=False)
            b0((2.3, 0, .2), (1.2, .85, 1.8), OAK); W.put('jar', 2.2, .85, -.2, 0); W.put('lemons', 2.3, .85, .5, 20); W.put('chair', 1.3, 0, .2, 90, 1., '#e5533d'); block(1.0, 1.6, 0, .46, -.1, .5); pic('tools', -2.6, 2.3, 1.2, 1., z=-3.08)
        kitty(-2.2, .03, 2.2, 60); who('work', -1.2, .03, -.6, 180, who='keeper')
    HILL['clockroom'] = [W.world(-4, 0, -4), W.world(4, 6.5, 4), W.world(0, 4.6, .4)]; HILL['pendulum'] = W.world(1.7, 6.2, 0)
    # ---- the way up. In the frame of a side one walks from +4 to -4, the wall on the left hand side... z 4 to 6.4
    def rise(y0, y1, n=14, x0=4., x1=-4., under=1.1, solid_to=None):
        run = (x0 - x1) / n
        for i in range(n):
            y = y0 + (y1 - y0) * (i + 1) / n; f = solid_to if solid_to is not None else y - under
            b0((x0 - run * (i + .5), f, 5.2), (run + .01, y - f, 2.4), STAIRM, skip='z' if solid_to is None else 'yz')
    def rim(x0, y0, x1, y1, n):
        """the low wall on the outer side, in steps"""
        for i in range(n): t0, t1 = (i / n, (i + 1) / n); xa, xb = x0 + (x1 - x0) * t0, x0 + (x1 - x0) * t1; y = y0 + (y1 - y0) * t0; b0(((xa + xb) / 2, y - .3, 6.52), (abs(xb - xa) + .02, 1.15 + (y1 - y0) / n, .26), ASHL); b0(((xa + xb) / 2, y + .85 + (y1 - y0) / n, 6.52), (abs(xb - xa) + .04, .1, .4), CONC)
    def corner(y, wall=True, foot=None):
        """the landing at the end of a side (x -4 to -6.4), with a wall round it"""
        f = foot if foot is not None else y - 1.0; b0((-5.2, f, 5.2), (2.4, y - f, 2.4), STAIRM, top=CONC, skip='y' if foot is not None else '')
        if foot is None: [W.beam((-4.1, y - 2.9, 4.1), (-4.1 - s * 1.9 * k, y - .9, 4.1 + (1 - s) * 1.9 + s * 1.9 * k), .34, .34, OAKD, solid=False) for s, k in ((1, 1), (0, 1), (.5, 1.2))]
        if wall: b0((-5.2, y - .3, 6.52), (2.92, 1.3, .26), ASHL); b0((-6.52, y - .3, 5.3), (.26, 1.3, 2.7), ASHL); b0((-5.2, y + 1., 6.52), (3.06, .1, .4), CONC); b0((-6.52, y + 1., 5.3), (.4, .1, 2.8), CONC)
    def corbels(y0, y1, n=4):
        for i in range(n): t = (i + .5) / n; y = y0 + (y1 - y0) * t; W.beam((4 - 8 * t, y - 2.6, 4.05), (4 - 8 * t, y - .9, 6.1), .3, .3, OAKD, solid=False)
    with low():
        with W.at(0, 0, 0, 0): rise(0, 4, solid_to=-.1); rim(4, 0, -4, 4, 7); corner(4., foot=-.1)
        with W.at(0, 0, 0, -90): rise(4, 8); corbels(4, 8); rim(4, 4, -4, 8, 7); corner(8.)
        with W.at(0, 0, 0, 180): rise(8, 12); corbels(8, 12); rim(4, 8, -4, 12, 7); corner(12.)
        with W.at(0, 0, 0, 90):    # the side with the clock: the stair has fallen down here, pieces stick out of the wall
            for x0, x1, y in ((4., 3., 12.), (1.5, -.1, 12.25), (-1.6, -4., 12.6)): b0(((x0 + x1) / 2, y - .8, 5.2), (x0 - x1, .8, 2.4), STAIRM, top=CONC); W.beam(((x0 + x1) / 2, y - 2.7, 4.05), ((x0 + x1) / 2, y - .7, 6.), .32, .32, OAKD, solid=False)
            corner(12.9)
        with W.at(0, 0, 0, 0): rise(12.9, 16.7); corbels(12.9, 16.7); rim(4, 12.9, -4, 16.7, 7); corner(16.7)
        with W.at(0, 0, 0, -90):   # planks on chains: painters have left them
            for x0, x1, y in ((2.9, .9, 17.3), (-.3, -2.3, 18.1)):
                b0(((x0 + x1) / 2, y - .14, 5.2), (x0 - x1, .14, 2.2), OAK); [W.pipe([(x, y - .05, z_), ((x0 + x1) / 2, 21.4, z_)], .03, IRON_, 4, solid=False) for x in (x0 - .1, x1 + .1) for z_ in (4.3, 6.1)]; [b0(((x0 + x1) / 2, 21.3, 5.1), (.2, .2, 2.4), OAKD, solid=False)]; W.lathe(((x0 + x1) / 2 + .5, y, 5.9), [(.16, 0), (.16, .3), (.17, .32), (0, .3)], M('panel', '#e5533d' if y < 18 else '#3f8f94', 1), 10, solid=False)
            corner(19.)
        with W.at(0, 0, 0, 180): rise(19., 22.7, 13, 4., -1.2); corbels(19, 22.7, 3); rim(4, 19, -1.2, 22.7, 5); b0((-2.0, 21.9, 5.2), (1.6, .8, 2.4), STAIRM, top=CONC); b0((-2.0, 22.4, 6.52), (1.8, 1.3, .26), ASHL); b0((-2.93, 22.4, 5.3), (.26, 1.3, 2.6), ASHL)
    # ---- where the bell hangs
    b0((0, 22.3, 0), (9.0, .4, 8.4), CONC, top=SLAB)
    with low():
        for s, L in ((0, 9.), (90, 8.4), (-90, 8.4)):
            with W.at(0, 22.7, 0, s): D = 4.05 if s == 0 else 4.35; b0((0, 0, D), (L - .9, .7, .26), ASHL); b0((0, .7, D), (L - .9, .12, .4), CONC)
    for x in (-3.3, 3.3):
        for z in (-3.1, 3.1): b0((x, 22.7, z), (1.3, 5.2, 1.3), ASHL); b0((x, 22.7, z), (1.45, .5, 1.45), CONC); b0((x, 26., z), (1.5, .25, 1.5), CONC)
    with look():
        for a, D, H_ in ((0, 3.1, 3.3), (180, 3.1, 3.3), (90, 3.3, 3.1), (-90, 3.3, 3.1)):      # four arches
            with W.at(0, 0, 0, a):
                g = H_ - .65; t = np.linspace(math.pi, 0, 13); P = [(math.cos(q_) * g, 26.2 + math.sin(q_) * 1.35) for q_ in t]
                for p, q_ in zip(P, P[1:]):
                    W.quad((p[0], p[1], D + .65), (q_[0], q_[1], D + .65), (q_[0], 27.9, D + .65), (p[0], 27.9, D + .65), ASHL); W.quad((q_[0], q_[1], D - .65), (p[0], p[1], D - .65), (p[0], 27.9, D - .65), (q_[0], 27.9, D - .65), ASHL); W.quad((p[0], p[1], D - .65), (q_[0], q_[1], D - .65), (q_[0], q_[1], D + .65), (p[0], p[1], D + .65), ASHD)
    b0((0, 27.9, 0), (8.9, .5, 8.5), CONC); b0((0, 28.4, 0), (7.4, 1.1, 7.2), ASHL)
    W.lathe((0, 29.5, 0), [(3.5, 0), (4.15, 0), (4.2, .12), (4.0, .8), (3.5, 1.9), (2.6, 3.0), (1.4, 3.8), (.7, 4.05), (.62, 4.9), (.8, 5.0), (.3, 5.9), (.06, 6.1), (.05, 8.2), (0, 8.25)], VERD, 20)
    with look(): b0((0, 37.0, 0), (1.6, .1, .06), BRZ); b0((.95, 36.86, 0), (.4, .4, .06), BRZ, R=rot(0, 0, 45)); [W.lathe((x, 28.4, z), [(.28, 0), (.3, .3), (.12, .5), (.26, .8), (0, 1.2)], CONC, 8) for x in (-4., 4.) for z in (-3.8, 3.8)]
    b0((0, 26.75, 0), (6.4, .36, .4), OAKD); HILL['bell'] = W.world(0, 26.6, 0); E_('lost', -2.9, 22.7, 1.2, id='t_sandwich')
    # ---- the clock
    with W.at(0, 0, 0, 90):
        with look():
            with W.at(0, 16.9, 4.0, R=rot(90)): W.lathe((0, 0, 0), [(2.95, 0), (2.95, .22), (2.7, .34), (2.5, .30), (2.45, .1)], CONC, 32); W.lathe((0, 0, 0), [(2.46, .1), (0, .101)], M('plain', '#f6ecd2', 1, .22), 32); W.lathe((0, .1, 0), [(2.3, 0), (2.3, .03), (2.2, .03), (2.2, 0)], IRN, 32)
            for i in range(12): a = math.radians(i * 30); L = .52 if i % 3 == 0 else .3; b0((math.sin(a) * (2.08 - L / 2), 16.9 + math.cos(a) * (2.08 - L / 2) - L / 2, 4.13), (.17 if i % 3 == 0 else .1, L, .05), DARK, R=rot(0, 0, -math.degrees(a)), skip='z')
        HILL['clock'] = W.world(0, 16.9, 4.22)
    # ---- the parts that move are built where they stand; the game turns them (src/places/quay_hill.js)
    def own(n): return W.set(group='own:' + n, solid=False)
    with W.at(0, 0, 0, 90):
        for n, L, w_ in (('hour', 1.25, .2), ('minute', 1.95, .13)):
            with own(n), W.at(0, 16.9, 4.2 if n == 'hour' else 4.28): b0((0, -.35, 0), (w_, L + .35, .05), DARK); b0((0, L - .3, .0), (w_ * 1.9, w_ * 1.9, .05), DARK, R=rot(0, 0, 45)); W.lathe((0, 0, 0), [(.16, 0), (.16, .08), (0, .1)], BRZ, 10, R=rot(90))
        with own('pendulum'): b0((0, 1.5, -1.7), (.07, 4.7, .04), OAK); W.lathe((0, 1.5, -1.74), [(0, 0), (.42, .0), (.46, .06), (.42, .12), (0, .15)], BRZ, 20, R=rot(90))
    with own('bell'):
        W.lathe((0, 23.75, 0), [(1.32, 0), (1.22, .12), (1.02, .5), (.86, 1.1), (.76, 1.7), (.62, 2.0), (.3, 2.2), (0, 2.24)], M('steel', '#8f6c3c', 1.2, wear=.6, dirt=.5), 24); W.lathe((0, 23.75, 0), [(0, 2.1), (.5, 1.95), (.7, 1.6), (.8, 1.0), (.95, .5), (1.22, 0), (1.32, 0)], M('steel', '#7a5630', .9), 24); W.lathe((0, 24.05, 0), [(1.15, 0), (1.18, .05), (1.13, .1)], VERD, 24)
        b0((0, 25.9, 0), (.5, .9, .3), OAKD); W.pipe([(0, 25.6, 0), (0, 23.75, 0)], .05, IRN, 6); W.blob((0, 23.72, 0), (.2, .24, .2), IRON_, 2, .02, 1, 10)
    block(-.95, .95, 23.75, 25.9, -.95, .95)
# ---- the square round it: houses behind, a low wall, trees, benches
with W.at(BX, BY, BZ):
    for x, z, k in ((3.2, 14.6, 0), (3.2, -13.6, 1), (-12.6, 13.6, 2)): tree(x, 0, z, 1.45, LEAF, k); b0((x, 0, z), (2.6, .42, 2.6), ASHL, top=M('soil', '#8a7a68', .8)); block(x - .3, x + .3, 0, 2.4, z - .3, z + .3)
    for x, z, a in ((3.2, 11.4, 180), (3.2, -10.4, 0), (6.6, 13.6, 90)): W.put('bench', x, 0, z, a); who('bench', x, 0, z, a); block(x - .9 if a != 90 else x - .3, x + .9 if a != 90 else x + .3, 0, .46, z - .3 if a != 90 else z - .9, z + .3 if a != 90 else z + .9)
for z, w, h, c, roof, k, s in ((9.6, 8.6, 6.4, SKYB, 'hip', 'shop', 71), (.6, 8.8, 7.6, ROSE, 'flat', 'door', 72), (-8.6, 9.2, 6.4, BUTTER, 'hip', 'shop', 73), (-17.6, 7.4, 9.2, WHITE, 'dome', 'door', 74)):
    g_ = sg_.box(-172.4, z - w / 2, -165.2, z + w / 2); TAKEN_.append(g_)
    with W.at(-168.8 + .6 * (s % 2), 30, z, 90): casa(w, 7.2, h, c, roof, k, s)
for z, a, s, c in ((17.4, 180, 75, CORAL), (-24.4, 0, 76, MINT)):
    for x, w, h in ((-155., 8.4, 6.4), (-163.6, 8., 4.8)):
        TAKEN_.append(sg_.box(x - w / 2, z - 3.4, x + w / 2, z + 3.4))
        with W.at(x, 30, z, a): casa(w, 6.8, h, c if x > -160 else CREAM, 'barrel' if h < 5 else 'hip', 'shop' if x > -160 else 'door', s + int(x) % 7)
with W.at(BX, BY, BZ): who('pair', 8., 0, -7.4, 30); who('pair', -9., 0, 8.4, 110); who('sweep', -9.6, 0, -4., 60)
# ---- the quick way down: a tube from the bell to the harbor front
RAIL3 = [(-145.6, 53.8, -4), (-134, 50.2, -1), (-118, 44, 6), (-98, 35, 14), (-76, 24.5, 19), (-57, 15, 22), (-42, 8.6, 25), (-33, 5.4, 28)]
RT, RT2 = M('panel', '#4fb7b2', 1.), M('panel', '#2f5d68', 2.)
E_('rail', pts=[list(p) for p in RAIL3], id='bell', free=1)
c_ = through(RAIL3, 10); W.pipe(c_ - np.array([0, .13, 0]), .13, RT, 8, solid=False); W.pipe(c_ - np.array([0, .62, 0]), .06, RT2, 6, solid=False); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c_, axis=0), axis=1))]
for t in np.arange(1., s_[-1], 3.2): p = [np.interp(t, s_, c_[:, k]) for k in range(3)]; W.beam((p[0], p[1] - .2, p[2]), (p[0], p[1] - .64, p[2]), .08, .08, RT2, solid=False)
def mast(x, y0, z):
    p = c_[np.argmin(np.linalg.norm(c_[:, [0, 2]] - [x, z], axis=1))]; h = p[1] - .7
    for s, k in ((-1, 0), (1, 0), (0, -1), (0, 1)): W.beam((p[0] + s * .9, y0, p[2] + k * .9), (p[0] + s * .12, h, p[2] + k * .12), .16, .16, RT2, solid=False)
    for t in np.linspace(.12, .85, 6): q_ = .9 + (.12 - .9) * t; y = y0 + (h - y0) * t; [W.beam((p[0] + a * q_, y, p[2] + b * q_), (p[0] + b * q_, y, p[2] - a * q_), .07, .07, RT2, solid=False) for a, b in ((1, 0), (0, 1), (-1, 0), (0, -1))]
    block(p[0] - .5, p[0] + .5, y0, y0 + 3, p[2] - .5, p[2] + .5)
mast(-116.4, 23.5, 6.6); mast(-136.3, 30., -1.6)
HILL['rail'] = RAIL3
