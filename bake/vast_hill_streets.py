"""The two streets: what stands along them. Run inside hill() of vast_hill.py"""
def who(t, x, y, z, a=0, **k): E_('spot', x, y, z, a, t=t, **k)          # where people sit, talk and work (src/places/quay_people.js)
# ---- squares: ground set back between the houses of the upper side (u from, u to, how deep)
SQ_WELL, SQ_CAFE, SQ_PARK = (43., 58.), (205., 223.), (38., 56.)
def back(S, u0, u1, deep):
    P = [S.xz(u, -S.hw + .3) for u in np.linspace(u0, u1, 6)] + [S.xz(u, -S.hw - deep) for u in np.linspace(u1, u0, 6)]; return sg_.Polygon(P).buffer(0)
WELL, CAFE, PARK = back(A, *SQ_WELL, 9.2).difference(B.poly.buffer(.6)), back(A, *SQ_CAFE, 8.8).difference(B.poly.buffer(.6)), back(B, *SQ_PARK, 11.)
SQUARE = sg_.box(-168, -21, -149.6, 14)          # round the bell tower
for g_, y, m in ((WELL, 23.5, SLAB), (CAFE, 23.5, SLAB), (PARK, 30., SLAB), (SQUARE, 30., SLAB)): ground_(g_.difference(A.poly).difference(B.poly), y, m, 7., ASHL); TAKEN_.append(g_)
for S in (A, B):
    with hid(): W.slab(list(S.poly.exterior.coords)[:-1], S.y - 1.4, S.y, SETTS)
    floor(S.poly, S.y, SETTS)
# ---- stairs: up from the first street, up to the third, all with low walls that climb with them
def flight(x, y, z, a, w, rise, n, run, m=None, sides=(-1, 1)):
    with low(): steps(x, y, z, a, w, rise, n, run, m)
    with W.at(x, y, z, a), low():
        k = max(2, int(n * run / 2.2))
        for i in range(k):
            z0 = n * run * i / k; t = rise * (i + 1) / k + .5
            for s in sides: b0((s * (w / 2 + .28), -2., z0 + n * run / k / 2), (.55, 2. + t, n * run / k), ASHL, skip='y'); b0((s * (w / 2 + .28), t, z0 + n * run / k / 2), (.72, .10, n * run / k + .04), CONC)
for z in (34, -6): flight(-107., 17., z, -90, 5.4, 6.5, 17, .5)
for z in (12, -34): flight(-127.2, 23.5, z, -90, 5.4, 6.5, 17, .5)
flight(-77.6, 23.5, -113.3, 197.5, 5.4, 6.5, 17, .54)
# ---- the house that stands over the stairs at z -34: one walks up through it
with W.at(-131.2, 23.5, -34, 90):
    for s in (-1, 1): b0((s * 4.35, -3, 0), (1.5, 13.4, 7.4), stucco(CORAL))
    b0((0, 10.4, 0), (10.2, 4., 7.4), stucco(CORAL), skip=''); b0((0, 10.2, 0), (10.5, .24, 7.7), CONC); b0((0, 14.4, 0), (10.6, .3, 7.8), CONC)
    with low(), look():
        for x in (-3.2, 0, 3.2): window(x, 11.6, 3.7, 0, 1., 1.35, x == 0, False, '#2f7d7c')
        for x in (-2.2, 2.2): window(x, 11.6, -3.7, 180, 1., 1.35, False, False, '#2f7d7c')
        [W.beam((s * 3.6, 9.2, z_), (s * 2.4, 10.2, z_), .22, .22, OAKD) for s in (-1, 1) for z_ in (-3.2, 0, 3.2)]
        for i, (p0, p1, p2, p3) in enumerate((((-5.3, 14.7, 3.9), (5.3, 14.7, 3.9), (3, 17.2, 0), (-3, 17.2, 0)), ((5.3, 14.7, -3.9), (-5.3, 14.7, -3.9), (-3, 17.2, 0), (3, 17.2, 0)))): W.quad(p0, p1, p2, p3, TILET, uv=[[0, 0], [10.6, 0], [8.3, 4.6], [2.3, 4.6]])
        W.mesh([(5.3, 14.7, 3.9), (5.3, 14.7, -3.9), (3, 17.2, 0)], [[0, 1, 2]], [(0, 0), (7.8, 0), (3.9, 3.4)], TILET); W.mesh([(-5.3, 14.7, -3.9), (-5.3, 14.7, 3.9), (-3, 17.2, 0)], [[0, 1, 2]], [(0, 0), (7.8, 0), (3.9, 3.4)], TILET)
    block(-3.5, 3.5, 14.7, 16.6, -2., 2.); W.put('lantern', -2.9, 6.4, 3.72, 0); W.put('lantern', 2.9, 6.4, 3.72, 0); kitty(4.4, 14.7, 3.5, 30)
TAKEN_.append(sg_.box(-135.6, -39.2, -127, -28.8))
# ---- arches over the street, with a house on top: the street gets narrow and dark, then opens again
def archway(S, u, c, roof, seed, L=5., gap=4.6, h=5.4, up=4.4, win='#2f4f7f'):
    with S.spot(u):      # +x along the street, z across it
        Wd = S.hw * 2 + 1.; k = 14
        with W.at(0, 0, 0, 90):       # +z along the street, x across
            for s in (-1, 1): b0((s * (gap + (Wd / 2 - gap) / 2), -6, 0), (Wd / 2 - gap, 6 + h - 2.2, L), stucco(c)); b0((s * (gap + (Wd / 2 - gap) / 2), 0, 0), (Wd / 2 - gap + .12, .6, L + .12), ASHL)
            t = np.linspace(math.pi, 0, k + 1); P = [(math.cos(a) * gap, h - 2.2 + math.sin(a) * 2.2) for a in t]
            with look():
                for p, q0 in zip(P, P[1:]): W.quad((p[0], p[1], -L / 2), (q0[0], q0[1], -L / 2), (q0[0], q0[1], L / 2), (p[0], p[1], L / 2), ASHD)
                for a in (0, 180):
                    with W.at(0, 0, 0, a):
                        for p, q0 in zip(P, P[1:]): W.quad((p[0], p[1], L / 2), (q0[0], q0[1], L / 2), (q0[0], h, L / 2), (p[0], h, L / 2), stucco(c))
                        [W.quad((x0, h - 2.2, L / 2), (x1, h - 2.2, L / 2), (x1, h, L / 2), (x0, h, L / 2), stucco(c)) for x0, x1 in ((-Wd / 2, -gap), (gap, Wd / 2))]
                        W.quad((Wd / 2, h - 2.2, L / 2), (Wd / 2, h - 2.2, -L / 2), (Wd / 2, h, -L / 2), (Wd / 2, h, L / 2), stucco(c))
                        for i in range(k): a0 = (t[i] + t[i + 1]) / 2; b0((math.cos(a0) * (gap + .22), h - 2.2 + math.sin(a0) * 2.42 - .2, L / 2 + .02), (.5, .42, .2), STONE, R=rot(0, 0, math.degrees(a0) - 90))
            for x0, x1 in ((-Wd / 2, -gap), (gap, Wd / 2)): block(x0, x1, h - 2.2, h, -L / 2, L / 2)
            b0((0, h, 0), (Wd, up, L), stucco(c)); b0((0, h - .1, 0), (Wd + .2, .22, L + .2), CONC); b0((0, h + up, 0), (Wd + .4, .28, L + .4), CONC, top=SLAB)
            with low(), look():
                for a in (0, 180):
                    with W.at(0, 0, 0, a): [window(x, h + 1.4, L / 2, 0, 1., 1.4, i == 1, False, win) for i, x in enumerate(np.linspace(-gap, gap, 4))]
            if roof == 'loggia':
                [b0((x, h + up + .28, z_), (.42, 2.6, .42), stucco(WHITE)) for x in np.linspace(-Wd / 2 + .6, Wd / 2 - .6, 5) for z_ in (-L / 2 + .4, L / 2 - .4)]; b0((0, h + up + 2.88, 0), (Wd + .5, .2, L + .5), OAKD); b0((0, h + up + 3.08, 0), (Wd + .7, .14, L + .7), TILE)
            else:
                H = 1.9; e = .4
                with look():
                    for s in (-1, 1): Q_ = [(s * x, y_, s * z_) for x, y_, z_ in ((-Wd / 2 - e, h + up + .28, L / 2 + e), (Wd / 2 + e, h + up + .28, L / 2 + e), (Wd / 2 + e, h + up + .28 + H, 0), (-Wd / 2 - e, h + up + .28 + H, 0))]; W.quad(*Q_, roof); W.quad(*[(x, y_ - .06, z_) for x, y_, z_ in Q_[::-1]], OAKD); W.mesh([(s * (Wd / 2), h + up + .28, s * L / 2), (s * (Wd / 2), h + up + .28, -s * L / 2), (s * (Wd / 2), h + up + .1 + H, 0)], [[0, 1, 2]], [(0, 0), (L, 0), (L / 2, H)], stucco(c))
                block(-Wd / 2, Wd / 2, h + up + .28, h + up + 1.5, -1.2, 1.2)
            W.put('lantern', gap + .6, 3.0, L / 2, 0); W.put('lantern', -gap - .6, 3.0, -L / 2, 180)
    TAKEN_.append(S.foot(u, 0, L, S.hw * 2 + 1.))
archway(A, 67., BUTTER, TILE, 1, L=5.2, gap=3.9); archway(B, 208., SKYB, TILEN, 2, L=5.6, gap=4.7); archway(A, 284., MINT, TILET, 3, L=4.8, gap=4.1, h=5.2, up=3.6, win='#a8452f')
# ---- roofs of second street that are gardens of the third: flat, as high as the street behind them (u of the second street)
GARDENS = [(90., 9.6, WHITE, 11), (101., 8.6, ROSE, 12), (143.5, 10.6, SKYB, 13), (172., 9.4, BUTTER, 14)]
OPEN3 = []
for u, w, c, seed in GARDENS:
    if not A.house(u, w, 6.2, c, 'flat', 'shop' if seed % 2 else 'door', seed, d=8.3, fwd=.06, garden=True): print('NO ROOM garden', u)
    x, z = A.xz(u, -A.hw - 8.6); v = B.l.project(sg_.Point(x, z)); OPEN3.append((v - 1.5, v + 1.5))
    with B.spot(v, B.hw + .1): b0((0, -.35, .1), (3., .37, 1.6), OAK, top=OAK)
    with A.spot(u, -A.hw - 4.15, up=6.62):
        s = seed - 11
        if s == 0:     # washing and somebody's quiet corner
            [b0((x_, 0, z_), (.1, 2.2, .1), OAKD) for x_ in (-3.9, 1.) for z_ in (-1.2, 1.6)]; linen((-3.9, 2.15, -1.2), (1., 2.15, -1.2), 5); linen((-3.9, 2.15, 1.6), (1., 2.15, 1.6), 4); W.put('deckchair', 2.8, 0, 1.6, 25, 1.1, '#e5533d'); W.put('deckchair', 3.7, 0, .3, -10, 1.1, '#3f8f94'); W.put('table', 3.9, 0, 2.4, 0, .8); kitty(-2, 0, 3.2, 40); who('wall', 1.6, 0, 3.3, 0)
        elif s == 1:   # beds with vegetables
            for x_ in (-2.4, 0.2, 2.8):
                b0((x_, 0, .8), (1.5, .45, 4.2), PLANK, top=M('soil', '#8a7a68', .8)); [W.put(['greens', 'grassB', 'grassA', 'weed'][int(abs(x_ * 3 + i)) % 4], x_ + hq.uniform(-.35, .35), .42, -.9 + i * .6, hq.uniform(0, 360), hq.uniform(.8, 1.3)) for i in range(7)]
            who('sweep', 1.5, 0, .4, 90, who='elder'); [W.put('shrubC', x_, 0, -3., x_ * 50, 1.3) for x_ in (-3., 3.)]; W.put('barrel2', 3.4, 0, 3.3, 0)
        elif s == 2:   # bees
            for i, x_ in enumerate((-4., -2.8, -1.6)): b0((x_, 0, -2.6), (.9, .35, .8), OAKD); [b0((x_, .35 + j * .34, -2.6), (.86 - .02 * j, .32, .76), PAINT(['#f3efe6', '#e8c22c', '#a9d3d2'][(i + j) % 3], .4)) for j in range(2 + i % 2)]; b0((x_, 1.03 + .34 * (i % 2), -2.6), (1., .08, .9), IRN)
            [W.put('shrubB', x_, 0, z_, x_ * 31, 1.4) for x_, z_ in ((2.4, -2.8), (4., -2.4), (4.2, .4), (-4.3, 2.8))]; W.put('bench', 1.6, 0, 2.6, 180)
        else:          # pigeons
            b0((-2.4, .5, -1.8), (2.8, 1.7, 1.6), PLANK); [b0((x_, 0, z_), (.14, .5, .14), OAKD) for x_ in (-3.6, -1.2) for z_ in (-2.4, -1.2)]; b0((-2.4, 2.2, -1.8), (3.2, .12, 2.), TILE, R=rot(8)); [b0((-3.3 + i * .6, 1.0 + .55 * (i % 2), -.98), (.3, .34, .02), DARK, solid=False) for i in range(4)]; W.put('barrel2', 2.8, 0, -2.6, 0); W.put('deckchair', 1.6, 0, 1.4, 170, 1.1, '#f2b233'); kitty(-1.6, 2.4, -1.5, 180)
# ---- the high roofs beside the bees: over boxes and a plank to the lookout on the last one
A.house(154.2, 7.8, 9.2, CREAM, 'flat', 'door', 21, d=8.2, garden=True); A.house(133.3, 7.6, 7.7, CORAL, 'flat', 'shop', 22, d=8.2, fwd=.06, garden=True); A.house(124., 9., 9.6, WHITE, 'flat', 'shop', 23, d=8.2, garden=True)
with A.spot(133.3, -A.hw - 4.1, up=8.12): W.put('shrubA', 2.6, 0, -2.4, 0, 1.6); W.put('shrubC', -2.4, 0, 2.6, 0, 1.4); b0((-2.6, 0, -.6), (1.3, .95, 1.5), OAK)
with A.spot(124., -A.hw - 4.1, up=10.02):          # a little lookout with an awning
    [b0((x, 0, z_), (.12, 2.6, .12), OAKD) for x in (-2.6, 1.6) for z_ in (-2.2, 1.4)]
    with look(): W.quad((-2.8, 2.45, 1.7), (1.8, 2.45, 1.7), (1.8, 2.85, -2.4), (-2.8, 2.85, -2.4), CLOTH('#3f8f94')); W.quad((1.8, 2.42, 1.7), (-2.8, 2.42, 1.7), (-2.8, 2.82, -2.4), (1.8, 2.82, -2.4), CLOTH('#3f8f94'))
    W.put('deckchair', -1.4, 0, -.4, 0, 1.15, '#f2b233'); W.put('table', .4, 0, -.8, 0, .8); E_('lost', -.4, 0, 1.1, id='t_glasses')
# ---- the workshop with a boat that is longer than the workshop
def boatyard(u):
    w, d, h = 12.4, 7.9, 5.6; TAKEN_.append(A.foot(u, -A.hw - d / 2, w, d))
    with A.spot(u, -A.hw - d / 2):
        room(w, d, h, {0: [(-4.6, .4, 0, 4.7, .5), (2.6, 4.6, 0, 3., 1)], 3: [(-1., 1., 1.3, 2.9, 0)]}, stucco(ROSE), M('planks', '#c79a64', 1.5, wear=.3)); boards(w - .7, d - .7, M('planks', '#a07a52', 1.4, wear=.5)); flatroof(w, d, h)
        x0, z0 = W.world(-2.1, 0, 1.7)[0], W.world(-2.1, 0, 1.7)[2]; o = W.world(0, 0, 0)[1]
        with low():
            old = W.stack; W.stack = [(np.eye(3), V(0, o + .82, 0))]; boat(x0, z0, A.yaw(u), '#4fb0ad', 1.95)
            with W.at(x0, 0, z0, A.yaw(u)):       # a white edge all round, a white line along the side and a stem, so that one sees at once what it is
                e = lambda t, k: (1.05 * 1.95 * math.sin(math.pi * min(1, .28 + t * .72)) ** .8 * (.82 + .18 * k) + .03, 1.95 * (.05 + k * (.5 + 1.05 * abs(t - .35) ** 1.5)), (t - .45) * 5.2 * 1.95); T8 = [i / 8 for i in range(9)]
                [W.beam((s_ * p[0], p[1], p[2]), (s_ * q_[0], q_[1], q_[2]), .1, g, stucco(WHITE), solid=False) for s_ in (-1, 1) for k_, g in ((1., .16), (.62, .1)) for p, q_ in zip([e(t, k_) for t in T8], [e(t, k_) for t in T8[1:]])]
                W.beam((0, -.75, 2.86 * 1.95), (0, 2.35, 2.86 * 1.95), .16, .16, OAKD, solid=False)
            W.stack = old
            for z_ in (-1.6, 2.6): b0((-2.1, 0, z_), (3.2, .22, .3), OAKD); [b0((-2.1 + s * 1.2, 0, z_), (.25, .95, .3), OAKD) for s in (-1, 1)]
            b0((2.2, .85, -3.), (5.4, .1, .95), OAK); [b0((x, 0, -3.), (.14, .85, .8), OAKD) for x in (-.3, 4.7)]; block(-.4, 4.9, 0, .95, -3.5, -2.5)
            pic('tools', 1.2, 2.3, 2.5, 2.2, z=-d / 2 + .37); pic('tools', 3.7, 2.3, 2.5, 2.2, z=-d / 2 + .37); [b0((-4.9 + i * .22, 0, -3.2), (.18, 3.6 - i * .2, .05), M('planks', '#c9a276', 1.2), R=rot(-8), solid=False) for i in range(5)]
            [W.lathe((x, .95, -2.9 + .15 * (i % 2)), [(.12, 0), (.12, .24), (.13, .26), (0, .25)], M('panel', c, 1), 10, solid=False) for i, (x, c) in enumerate(((.2, '#3f8f94'), (.6, '#e5533d'), (1.1, '#f2b233'), (1.6, '#3f8f94')))]
        W.put('barrel2', 5.4, 0, -1.6, 0); W.put('sack', 5.3, 0, -.6, 40); W.put('jar', 3.2, .95, -2.9, 0, 1.4); W.put('bulb', 2.4, 5.1, .4, 0, 1.6); W.light(2.4, 4.2, .4, '#ffc98a', 5.); W.light(-2.4, 4.8, -1.4, '#ffc98a', 4.)
        with look(): W.pipe([(2.4, h, .4), (2.4, 5.1, .4)], .01, IRN, 4)
        W.put('lantern', 1.5, 3.5, d / 2, 0); E_('lost', -2.1, 3.15, .45, id='t_anchor'); who('work', .9, 0, 1.2, -90, who='sailor'); HILL['boatyard'] = [W.world(-w / 2, 0, -d / 2), W.world(w / 2, h, d / 2), W.world(2.4, 4.2, .4)]
        awning(3.6, 3.7, d / 2, 0, 3., 1.3, '#e2a33a')
boatyard(191.)
# ---- the corner café: open on two sides, with a terrace on its roof
def cafe(u):
    w, d, h = 11., 6.6, 4.1; off = -A.hw - .9 - d / 2
    with A.spot(u, off):
        room(w, d, h, {0: [(-4.8, -2.2, 0, 3.1, .8), (-1.3, 1.3, 0, 3.1, .8), (2.2, 4.8, 0, 3.1, .8)], 3: [(-1.3, 1.3, 0, 3., .8)]}, stucco(BUTTER), M('plaster', '#e9c9a0', 2.2, dirt=.15)); boards(w - .7, d - .7, M('mosaic', '#d9cdb4', .8)); flatroof(w, d, h, gaps=(1,)); b0((w / 2, h + .28, 1.35), (.3, .42, 3.6), plaster(WHITE))
        with low():
            b0((1.2, 0, -1.9), (6.4, 1.05, .7), TEAL); b0((1.2, 1.05, -1.9), (6.6, .08, .9), OAK); pic('bread', .2, 2.2, 3.4, 1.7, z=-d / 2 + .37); pic('jars', 3.3, 2.2, 2.6, 1.7, z=-d / 2 + .37)
            with W.at(3.4, 1.13, -1.9): b0((0, 0, 0), (.8, .62, .5), BRZ, solid=False); W.lathe((0, .62, 0), [(.22, 0), (.24, .1), (.1, .3), (0, .34)], BRZ, 12, solid=False)
        [W.put(k_, x, 1.13, -1.75, 10 * x) for k_, x in (('bread', -1.2), ('lemons', -.3), ('bread', .7), ('jar', 1.4), ('jar', 1.6), ('jar', 1.8))]
        for x, z_ in ((-3.6, .6), (0., 1.2), (3.6, 1.), (-3.7, 5.2), (.6, 5.4), (4.3, 5.)):
            W.put('table', x, 0, z_, x * 40); block(x - .3, x + .3, 0, .74, z_ - .3, z_ + .3); [W.put('chair', x + math.sin(a) * .75, 0, z_ + math.cos(a) * .75, math.degrees(a) + 180, 1., ['#3f8f94', '#e5533d'][int(abs(x)) % 2]) for a in ((x * 2) % 6, (x * 2) % 6 + math.pi)]; who('table', x, 0, z_, math.degrees((x * 2) % 6)) if z_ > 5 or x < -3 else None
        [W.put('bulb', x, 3.6, .8, 0, 1.4) for x in (-3.4, 0, 3.4)]; [W.light(x, 3.2, .8, '#ffc98a', 3.4) for x in (-3.4, 0, 3.4)]
        who('stall', .4, 0, -1.2, 0, who='baker')
        with low(), look(): awning2(0, 3.75, d / 2, 0, w - .6, 1.6, '#c9482f'); pic('tea', 0, 4.35, 3., .75, z=d / 2 + .2); b0((0, 3.95, d / 2 + .1), (3.2, .85, .1), TEAL)
        with W.at(w / 2 + .95, 0, 0): b0((0, 0, -2.4), (1.5, 4.4, .9), STONE); flight(0, 0, d / 2 + 1., 180, 1.5, 4.4, 14, .45, STONE, (-1,))
        b0((w / 2 + .1, h + .28, -d / 2 + .5), (.36, .02, 1.), CONC, solid=False)
        with W.at(0, h + .28, 0):
            for x in (-4.4, -.2, 4.): [b0((x, 0, z_), (.16, 2.5, .16), OAKD) for z_ in (-2.6, 2.4)]
            [b0((-.2, 2.5, z_), (9.6, .16, .16), OAKD, solid=False) for z_ in (-2.6, 2.4)]; [b0((x, 2.62, -.1), (.1, .12, 6.), OAK, solid=False) for x in np.linspace(-4.6, 4.2, 9)]; [W.put('table', x, 0, .2, 0) or [W.put('chair', x + s * .75, 0, .2, s * 90 + 180, 1., '#f2b233') for s in (-1, 1)] for x in (-2.6, 1.8)]; [W.put('shrubB', x, 0, 2.4, x * 60, 1.4) for x in (-3.6, 1.2, 3.2)]
            with low(), look(): crown('bougain', (-1.6, 2.75, .4), (2., .4, 1.6), 36, .9, 9, .1)
        HILL['cafe'] = [W.world(-w / 2, 0, -d / 2), W.world(w / 2, h, d / 2), W.world(0, 3.2, .8)]; who('table', 1.8, h + .3, .2, 90)
cafe(213.5)
# ---- the square with the pump, under the wall of the third street
with A.spot(50.5, -A.hw - 4.6):
    b0((0, 0, 0), (3.2, .3, 3.2), CONC); W.lathe((0, .3, 0), [(1.35, 0), (1.35, .55), (1.45, .6), (1.45, .7), (1.15, .7), (1.15, .2), (0, .2)], ASHL, 14); W.lathe((0, .82, 0), [(1.15, 0), (0, .001)], M('plain', '#5fd0dc', 3), 14, solid=False)
    with low(): b0((0, .5, -.0), (.5, 1.9, .5), CONC); W.lathe((0, 2.4, 0), [(.34, 0), (.30, .1), (.1, .3), (.16, .42), (0, .6)], BRZ, 12); W.pipe([(0, 1.7, .2), (0, 1.75, .55), (0, 1.55, .7)], .07, BRZ, 7); W.pipe([(0, 1.9, -.2), (0, 2.3, -.6), (0, 2.1, -1.2)], .05, IRN, 6)
    tree(-4.6, 0, 1.4, 1.35, LEAF, 5); W.put('bench', -4.6, 0, 3.2, 0); W.put('bench', 3.9, 0, .4, -90); block(3.5, 4.3, 0, .46, -.6, 1.4); block(-5.6, -3.6, 0, .46, 2.9, 3.5); who('bench', -4.6, 0, 3.2, 0); who('pair', 2.2, 0, 3.4, 40)
    # what is piled up against the wall: the short way up to the third street, for whoever sees it
    with low():
        for x, z_, y0, w_, h_, d_, m in ((4.6, -2.9, 0, 2.4, 1.25, 1.8, WOODT), (2.5, -3.5, 0, 1.9, 2.5, 1.5, OAK), (.4, -3.7, 0, 1.9, 3.75, 1.3, stucco(CORAL)), (-1.7, -3.7, 0, 1.9, 5., 1.3, stucco(CREAM))): b0((x, y0, z_), (w_, h_, d_), m)
        b0((-1.7, 5., -3.7), (2.1, .1, 1.5), CONC); b0((.4, 3.75, -3.7), (2.1, .1, 1.5), CONC)
    W.put('shrubB', -4.4, 0, -3.2, 0, 1.8); W.put('shrubA', -3.2, 0, -3.6, 70, 1.5)
u3 = B.l.project(sg_.Point(*A.xz(50.5 - 1.7, -A.hw - 9.5))); OPEN3.append((u3 - 1.4, u3 + 1.4))
with B.spot(u3, B.hw + .4): b0((0, -.4, .5), (2.6, .42, 2.4), CONC)
# ---- the little park on the third street: an old fish on a stone, two trees, a swing
with B.spot(47., -B.hw - 5.4):
    b0((0, 0, 0), (3.4, .35, 3.4), CONC); b0((0, .35, 0), (1.9, 1.7, 1.9), ASHL); b0((0, 2.05, 0), (2.2, .16, 2.2), CONC)
    with look(): W.blob((0, 3.1, 0), (.62, .72, 1.5), VERD, 3, .05, 1, 12); W.mesh([(0, 3.1, -1.3), (0, 4.0, -2.2), (0, 3.2, -1.9), (0, 2.3, -2.2)], [[0, 1, 2], [0, 2, 3], [2, 1, 0], [3, 2, 0]], [(0, 0), (.5, .5), (.4, 0), (.5, -.5)], VERD); W.mesh([(0, 3.7, .6), (0, 4.3, -.3), (0, 3.7, -.7)], [[0, 1, 2], [2, 1, 0]], [(0, 0), (.5, .5), (1, 0)], VERD); [W.dome((s * .5, 3.3, .9), .13, .08, M('plain', '#1c2b28', 1), 8, 3, R=rot(0, 0, -s * 90)) for s in (-1, 1)]
    block(-.5, .5, 2.2, 3.7, -1.3, 1.3); tree(-6., 0, -2.4, 1.5, LEAF, 8); tree(6.2, 0, -2.8, 1.3, LEAFY, 9); W.put('bench', -3.4, 0, 1.6, 60); who('bench', -3.4, 0, 1.6, 60); who('pair', .4, 0, 3.6, 100); W.put('bench', 3.4, 0, 1.6, -60)
    with low(): [W.beam((x, 0, -3.4 + s * .9), (x, 3., -3.4), .14, .14, OAKD) for x in (1.9, 4.5) for s in (-1, 1)]; b0((3.2, 2.95, -3.4), (3., .16, .16), OAKD); [W.pipe([(x, 3., -3.4), (x, .62, -3.2)], .015, IRN, 4, solid=False) for x in (2.8, 3.6)]; b0((3.2, .58, -3.2), (1., .07, .34), REDM)
parapet([B.xz(SQ_PARK[1] - .3, -B.hw - 10.7), B.xz(SQ_PARK[0] + .3, -B.hw - 10.7)], 30., 'hedge')
# ---- rows of houses in what is left, never two alike beside each other
def rows(S, u0, u1, seed, low_=.0, houses=(4.8, 6.4, 7.6, 9.2), deep=(7., 8.2), fw=(-.9, 1.5)):
    q_ = np.random.RandomState(seed); u = u0; k = seed; last = None
    while u < u1 - 5:
        w = min(q_.uniform(6.4, 12.2), u1 - u); k += 1; h = q_.choice([x for x in houses if x != last]); last = h
        if q_.rand() < .17 and u > u0 + 8 and w > 6:      # a yard behind a wall, with a gate and a tree
            g_ = S.foot(u + 2.9, -S.hw - 2.6, 5.6, 5.)
            if S.free(g_):
                S.take(g_)
                with S.spot(u + 2.9, -S.hw):
                    c = stucco(q_.choice([CREAM, WHITE, ROSE, SKYB]))
                    with low(): [b0((s * 1.85, -2, -.2), (2., 4.3, .4), c) for s in (-1, 1)]; [b0((s * 1.85, 2.3, -.2), (2.1, .14, .6), TILE) for s in (-1, 1)]; b0((0, 0, -.25), (1.7, 1.5, .08), TEAL); b0((0, -3, -2.8), (5.7, 3.02, 4.8), ASHL, top=SLAB); b0((0, 0, -5.2), (5.7, 2.6, .3), c)
                    tree(.8 * (1 if k % 2 else -1), 0, -2.8, q_.uniform(1.15, 1.5), LEAFY if k % 3 == 0 else LEAF, k); W.put('bushB' if k % 2 else 'bush', -1.6, 0, -1.6, k * 40, 1.); kitty(1.8 * (1 if k % 2 else -1), 2.44, -.2, q_.uniform(-40, 40))
                u += 6.; continue
        ok = S.house(u + w / 2, w - .15, h, COLS[(k * 5 + seed) % 8], ['hip', 'dome', 'flat', 'barrel', 'hip', 'flat', 'hip'][(k * 3 + seed) % 7], 'shop' if q_.rand() < .52 else 'door', 300 + k + seed * 7, d=q_.uniform(*deep), fwd=q_.uniform(*fw), a=q_.uniform(-3.5, 3.5))
        u += w + (q_.uniform(1.4, 2.4) if q_.rand() < .3 else 0) if ok else 1.5
for a, b, s in ((9., 42.5, 1), (59., 64.2, 2), (70., 84.6, 3), (106., 110.3, 4), (117.6, 119., 5), (178., 184.4, 6), (198., 204.6, 7), (223.5, 248.2, 8), (259., 281.4, 9), (287., 309., 10)): rows(A, a, b, s * 11, deep=(6.8, 8.), fw=(-.6, .7))
for a, b, s in ((8., 37.6, 1), (56.6, 92., 2), (92., 135., 3), (171.4, 205., 4), (211., 262., 5), (262., 312., 6), (312., 368., 7)): rows(B, a, b, s * 13, deep=(7.4, 9.4), fw=(-1.6, .9))
# ---- the side to the bay: walls, stone railings, hedges, and two bays to look out from
BAYS = [(A, 104., 3.6), (A, 233., 4.6), (B, 118., 3.2), (B, 262., 3.8)]
GA, GB = [(76 + 50 - 34 - 3.2, 76 + 50 - 34 + 3.2), (76 + 50 + 6 - 3.2, 76 + 50 + 6 + 3.2)], list(OPEN3)
uG = A.l.project(sg_.Point(-83.7, -99.)); GA.append((uG - 1.2, uG + 1.2))      # the old wooden stair from the market comes up here
GA += [(64.3, 69.7), (281.5, 286.5)]; GB += [(205.1, 210.9)]
GB += [(88.9 + 60 - 12 - 3.2, 88.9 + 60 - 12 + 3.2), (88.9 + 60 + 34 - 3.2, 88.9 + 60 + 34 + 3.2)]; uN = B.l.project(sg_.Point(-80.4, -122.)); GB.append((uN - 3.3, uN + 3.3))
for S, u, R in BAYS:
    (GA if S is A else GB).append((u - R, u + R)); x, z = S.xz(u, S.hw - .4); c = disc(x, z, R, 24).difference(S.poly)
    P = [S.xz(u, S.hw - .4) + (S.pr(u)[1] * math.cos(t) + V(S.pr(u)[1][1], -S.pr(u)[1][0]) * math.sin(t)) * (R - .3) for t in np.linspace(-1.45, 1.45, 9)]
    ground_(c, S.y, SLAB, 1.2, ASHL); parapet(P, S.y, 'balus', deep=9.)
    with S.spot(u, S.hw + R * .45): W.lathe((0, 0, 0), [(.3, 0), (.3, .1), (.09, .2), (.07, 1.15), (.12, 1.2), (0, 1.25)], IRN, 10); W.pipe([(0, 1.35, -.45), (0, 1.5, .5)], .11, BRZ, 8, solid=False); W.pipe([(0, 1.48, .45), (0, 1.53, .75)], .15, BRZ, 8, solid=False); who('wall', 1.5, 0, R * .1, 10)
edge(A, GA, ['wall', 'balus', 'wall', 'hedge', 'balus']); edge(B, GB, ['balus', 'wall', 'hedge', 'wall'])
kerbs(A, 1, [g_ for g_ in GA if g_[1] - g_[0] < 6.5]); kerbs(B, 1, [g_ for g_ in GB if g_[1] - g_[0] < 6.6])
UA = [(65 - .7, 69.7), (281.5, 286.5), SQ_WELL, SQ_CAFE, (110.6, 117.4), (156.6, 163.4), (249., 258.)]; UB = [(205.1, 210.9), SQ_PARK, (134.9, 169.9)]
kerbs(A, -1, UA); kerbs(B, -1, UB)
# ---- along the way: trees at the side, never in the middle, lamps, benches that look at the sea, washing from house to house
for S, L in ((A, ((20, 4.95), (36, 4.95), (79, 4.95), (96, 4.95), (121, 4.95), (150, 4.95), (186, 4.95), (240.5, 4.95), (268, 4.95), (296, 4.95))), (B, ((22, 5.75), (64, 5.75), (99, 5.75), (128, 5.75), (173, 5.75), (196, 5.75), (228, 5.75), (244, 5.75), (290, 5.75), (331, 5.75), (352, 5.75)))):
    for i, (u, off) in enumerate(L):
        x, z = S.xz(u, off); k = i % 3
        if k == 1: palm(x, S.y, z, hq.uniform(5.6, 7.4), .1, int(u) + 7)
        else: tree(x, S.y, z, hq.uniform(1.15, 1.45), LEAF, int(u))
        with S.spot(u, off), low(): b0((0, 0, 0), (1.7, .34, 1.7), CONC, top=M('soil', '#8a7a68', .8)); block(-.25, .25, 0, 2.2, -.25, .25) if k != 1 else None
        with S.spot(u + 3., S.hw - 1.5): W.put('bench', 0, .16, 0, 0); who('bench', 0, .16, 0, 0) if i % 2 else None; block(-.95, .95, 0, .62, -.3, .3)
    for u in np.arange(11, S.T, 23.):
        if any(a - 1 < u < b + 1 for a, b in (GA if S is A else GB)): continue
        with S.spot(u, S.hw - 1.05): lamp(0, .1, 0, 180, 4.)
for S, u, y0 in ((A, 27, 5.75), (A, 76, 5.6), (A, 229, 5.4), (B, 80, 6.4), (B, 184, 6.), (B, 222, 6.4), (B, 303, 6.)):
    with S.spot(u): b0((0, 0, S.hw - .3), (.14, y0 + .1, .14), OAKD); linen((0, y0, S.hw - .3), (0, y0 + .5, -S.hw + .6), 6 if S is A else 7, sag=.5)
with A.spot(131.5, A.hw - .35): kitty(2.4, 1.08, 0, 180); kitty(3.4, 1.08, 0, 150)
with B.spot(110, B.hw - .35): kitty(0, 1.1, 0, 200)
