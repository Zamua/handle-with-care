# The two parks. In the north one children swing on the pendulum of the big clock: a frame of two trestles, a tree house, a merry-go-round one swan short, a wire over the pond. In the south one a lamp of Stowe's goes round (src/places/city/park.js)
SW, RED, CRMW, ROPE = (-46., -182.), M('paintwood', '#e2543f', 1.4, wear=.35), M('paintwood', '#fff0d4', 1.4, wear=.3), M('cloth', '#d9b98a', .5)
SH, STOP = Y + .9, 15.5      # the lawn under the swing, and how high over it the pin is
TH, TD = (-62.5, -182.), 6.2 # the tree house, and how high its floor is
def swanM(w, k=1.):          # a small one that stays where it is
    w.blob((0, .55 * k, 0), .52 * k, M('panel', '#fff8ec', 1.4), 3, .04, 1, 12, solid=False); w.pipe([(0, .7 * k, .38 * k), (0, 1.05 * k, .66 * k), (0, 1.45 * k, .52 * k), (0, 1.62 * k, .66 * k)], [.17 * k, .12 * k, .10 * k, .10 * k], M('panel', '#fff8ec', 1.4), 8, solid=False); w.lathe((0, 1.60 * k, .74 * k), [(.10 * k, 0), (0, .24 * k)], M('plain', '#ff9a2e', 1), 7, R=rot(100), solid=False)
def playground(at):
    x, z = SW; S = STOP
    # two trestles and a beam. The children hang flags from it
    for s in (-1, 1):
        for q in (-1, 1): W.beam((x + q * 4.6, SH - .3, z + s * 5.2), (x + q * .25, SH + S + .25, z + s * 4.4), .42, .42, RED if q * s > 0 else CRMW, bevel=0)
        W.beam((x - 3.1, SH + 5.2, z + s * 4.92), (x + 3.1, SH + 5.2, z + s * 4.92), .26, .30, CRMW, bevel=0); W.beam((x - 1.75, SH + 9.8, z + s * 4.68), (x + 1.75, SH + 9.8, z + s * 4.68), .22, .26, RED, bevel=0); [W.lathe((x + q * 4.6, SH - .1, z + s * 5.2), [(.6, 0), (.5, .28), (0, .30)], KERB, 10, solid=False) for q in (-1, 1)]
    W.beam((x, SH + S + .3, z - 5.3), (x, SH + S + .3, z + 5.3), .55, .55, RED, bevel=.03); [W.lathe((x, SH + S + .3, z + s * 5.3), [(0, 0), (.42, .05), (.42, .2), (0, .5)], neon('gold', .5), 10, R=rot(90 * s), solid=False) for s in (-1, 1)]; [W.lathe((x, SH + S, z + s * .62), [(.44, 0), (.44, .14)], CHROME, 12, R=rot(90), solid=False) for s in (-1, 1)]
    for s in (-1, 1):
        A, B_ = V(x, SH + S, z + s * 5.), V(x + 13., SH + 4.2, z + s * 9.); W.lathe((B_[0], SH - .3, B_[2]), [(.10, 0), (.07, 4.6), (.14, 4.6), (0, 4.8)], CRMW, 7); P = [A + (B_ - A) * t - V(0, 2.2 * 4 * t * (1 - t) * .5, 0) for t in np.linspace(0, 1, 13)]; W.pipe(P, .02, DARK, 3, solid=False)
        for i in range(1, 12): p = P[i]; c = M('cloth', ['#ff5f5a', '#ffd04a', '#8fdccf', '#ff8fb4'][i % 4], 1.); d = (B_ - A) / np.linalg.norm(B_ - A) * .26; t = [p - d, p + d, p - V(0, .7, 0)]; W.mesh(t, [[0, 1, 2], [0, 2, 1]], [(0, 0), (1, 0), (.5, 1)], c, solid=False)
        W.lathe((B_[0], SH + 4.4, B_[2]), [(0, 0), (.22, .1), (.26, .28), (0, .5)], M('plain', '#ffe6b8', 1, .9), 10, solid=False); W.light(B_[0], SH + 4.4, B_[2], '#ffdca0', 2.4)
    W.lathe((x, SH - .12, z), [(12.6, 0), (12.6, .16), (0, .18)], M('slabs', '#f0c690', 2.6), 40)
    # the tree house: a thick trunk, a floor round it, a roof, and boxes to climb up by
    tx, tz = TH; g = at(tx, tz); BRK = M('bark', '#a07a58', 1.2); W.pipe([(tx, g - .5, tz), (tx, g + .8, tz), (tx + .2, SH + 4, tz - .2), (tx - .1, SH + TD + 3.2, tz), (tx - .3, SH + TD + 5, tz + .3)], [1.05, .74, .60, .52, .30], BRK, 12); P = [(tx + cos(t) * 2.9, tz + sin(t) * 2.9) for t in np.linspace(0, 2 * pi, 9)[:-1]]
    W.slab(P[::-1], SH + TD - .24, SH + TD, M('planks', '#c98f58', 1.4, wear=.3), side=DECKW); [W.beam((tx + cos(t) * .5, SH + TD - 2.2, tz + sin(t) * .5), (tx + cos(t) * 2.5, SH + TD - .2, tz + sin(t) * 2.5), .18, .18, DECKW, bevel=0, solid=False) for t in np.arange(4) * pi / 2 + .4]
    for i in range(8):
        (a, b), (c, e) = P[i], P[(i + 1) % 8]
        if i in (0, 7): continue                                  # open towards the swing
        if i == 2: continue                                       # and where one comes up
        W.beam((a, SH + TD + .85, b), (c, SH + TD + .85, e), .09, .12, RED, bevel=0); W.beam((a, SH + TD + .42, b), (c, SH + TD + .42, e), .07, .10, CRMW, bevel=0, solid=False)
    [W.box((a, SH + TD, b), (.12, 1.0, .12), CRMW, bevel=0, solid=False) for a, b in P]; [W.beam((tx + sx * 2.0, SH + TD, tz + sz * 2.0), (tx + sx * 1.7, SH + TD + 2.9, tz + sz * 1.7), .12, .12, DECKW, bevel=0, solid=False) for sx in (-1, 1) for sz in (-1, 1)]
    W.lathe((tx, SH + TD + 2.7, tz), [(3.0, 0), (.45, 1.5)], M('cloth', '#ff8a6a', 1.6), 9, smooth=False); W.lathe((tx, SH + TD + 2.68, tz), [(.45, 1.5), (3.0, 0)], M('cloth', '#ffc9a8', 1.6), 9, smooth=False, solid=False); [W.blob((tx + dx, SH + TD + 5.2 + dy, tz + dz), r, M('grass', '#d6e2a0', 1.6), i, .3, 1.4, 12, solid=False) for i, (dx, dy, dz, r) in enumerate(((0, .9, 0, 2.3), (-2., 0, 1.2, 1.7), (1.7, .2, -1.4, 1.8), (.6, 0, 2.0, 1.5)))]
    W.lathe((tx + 1.6, SH + TD + 2.2, tz + 1.2), [(0, 0), (.16, .08), (.18, .24), (0, .36)], M('plain', '#ffd28a', 1, 1.), 9, solid=False); W.light(tx + 1.6, SH + TD + 2.0, tz + 1.2, '#ffd9a0', 2.6); W.light(tx + 2.5, SH + 3, tz, '#ffd9a0', 1.6)
    for i, (dx, dz, h, c) in enumerate(((1.2, 5.6, 1.7, '#8fdccf'), (-1.6, 5.2, 3.3, '#ffd070'), (-.2, 3.95, 4.9, '#ff8fb4'))):    # big boxes on stilts
        X, Z = tx + dx, tz + dz; W.box((X, SH + h - .9, Z), (1.7, .9, 1.7), M('paintwood', c, 1.3, wear=.3), bevel=.05); [W.box((X + a * .7, min(at(X, Z), SH) - .2, Z + b * .7), (.14, h - .7 + SH - min(at(X, Z), SH) + .2, .14), DECKW, bevel=0) for a in (-1, 1) for b in (-1, 1)] if h > 1.8 else W.box((X, SH - .6, Z), (1.5, h - .3, 1.5), DECKW, bevel=0)
    E_('way', tx + 1.2, SH, tz + 8, w=[[round(v, 2) for v in p] for p in ((tx + 1.2, at(tx + 1.2, tz + 8.4), tz + 8.4), (tx + 1.2, SH + 1.7, tz + 5.6), (tx - 1.6, SH + 3.3, tz + 5.2), (tx - .2, SH + 4.9, tz + 3.95), (tx + 1.3, SH + TD, tz + 1.5))])
    # a wire over the pond, from the tree house to the far corner
    R_ = [(tx + 3.1, SH + TD + .9, tz + 1.4), (-48, SH + 6.3, -171), (-34, SH + 5.4, -155.5), (-16, SH + 4.2, -141.5), (-3, SH + 2.0, -133.5)]; from scipy.interpolate import CubicSpline as Cs
    P = Cs(np.linspace(0, 1, 5), np.array(R_))(np.linspace(0, 1, 30)); E_('rail', pts=[[round(float(v), 2) for v in p] for p in P], id='parkwire'); W.pipe(P - V(0, .08, 0), .07, M('panel', '#ffc93f', 1.), 6, solid=False)
    for i in (12, 20, 28): p = P[i]; W.lathe((p[0], at(p[0], p[2]) - .2, p[2]), [(.16, 0), (.10, p[1] - .25 - at(p[0], p[2]) + .2)], CRMW, 7, solid=False)
    # the merry-go-round. One pole is empty, and its chain hangs down
    cx, cz = 3.5, -186.5; c0 = at(cx, cz) - .1
    with W.at(cx, c0, cz):
        W.lathe((0, 0, 0), [(4.2, -.3), (4.2, .42), (4.0, .5), (0, .52)], RED, 26); W.lathe((0, .5, 0), [(.9, 0), (.8, .4), (.55, .6), (.55, 3.6), (.9, 3.9)], CRMW, 14); W.lathe((0, .8, 0), [(.86, 0), (.86, .12)], neon('gold', .5), 14, solid=False)
        for i in range(12): a, b = i / 12 * 2 * pi, (i + 1) / 12 * 2 * pi; c = M('cloth', '#ff5f5a' if i % 2 else '#fff2dc', 1.8); p, q = (sin(a) * 4.5, 3.9, cos(a) * 4.5), (sin(b) * 4.5, 3.9, cos(b) * 4.5); W.mesh([(0, 5.7, 0), p, q], [[0, 1, 2], [0, 2, 1]], [(.5, 1), (0, 0), (1, 0)], c); lo = [V(*p) - V(0, .5, 0), V(*q) - V(0, .5, 0)]; W.mesh([p, q, lo[1], lo[0]], [[0, 2, 1], [0, 3, 2], [0, 1, 2], [0, 2, 3]], [(0, 0), (1, 0), (1, .5), (0, .5)], c, solid=False)
        W.lathe((0, 5.6, 0), [(.2, 0), (.24, .2), (0, .5)], GOLDL, 10, solid=False)
        for i in range(6):
            t = i * pi / 3 + .3; X, Z = sin(t) * 3.0, cos(t) * 3.0; W.pipe([(X, .5, Z), (X, 3.9, Z)] if i else [(X, 3.0, Z), (X, 3.9, Z)], .045, CHROME, 5, solid=False)
            if i:
                with W.at(X, .75 + .3 * (i % 2), Z, math.degrees(t) + 90): swanM(W, .95)
            else: W.pipe([(X, 3.0, Z), (X + .1, 2.5, Z), (X - .05, 2.0, Z + .1), (X + .1, 1.7, Z)], .035, DARK, 4, solid=False)
        W.light(0, 3.4, 2.4, '#ffd9a0', 3.); W.light(0, 3.4, -2.4, '#ffd9a0', 3.)
GOLDL = M('plain', '#ffcf5a', 1, .8)
def lawns(x, z, at):         # the south park: a bandstand, cloths on the grass, chess
    bx, bz = -111.5, 141.; g = at(bx, bz)
    with W.at(bx, g - .1, bz):
        W.lathe((0, 0, 0), [(4.4, -.4), (4.4, .35), (4.3, .4), (0, .42)], WHT, 24); W.lathe((0, .4, 0), [(3.9, 0), (3.9, .25), (0, .27)], M('planks', '#e0a878', 1.6), 24); [W.lathe((sin(t) * 3.6, .65, cos(t) * 3.6), [(.14, 0), (.09, .2), (.09, 3.0), (.17, 3.2)], WHT, 8) for t in np.arange(8) * pi / 4 + pi / 8]; W.lathe((0, 3.8, 0), [(4.3, 0), (4.4, .1), (2.6, 1.0), (.4, 1.5), (0, 1.5)], M('panel', '#3f9aa0', 2.), 24); W.lathe((0, 3.78, 0), [(3.4, 0), (3.4, .1)], neon('gold', .7), 24, solid=False); W.light(0, 3.2, 0, '#ffd9a0', 4.)
    q = np.random.RandomState(12)
    for i, (X, Z, a, c) in enumerate(((-151, 183, 20, '#ff7a6a'), (-117, 180, -30, '#6fc7c0'), (-103, 172, 60, '#ffd070'))):
        with W.at(X, at(X, Z) + .04, Z, a): W.box((0, -.1, 0), (2.6, .14, 2.0), M('cloth', c, 1.2), bevel=0, solid=False); W.box((-.7, .04, -.4), (.55, .34, .38), M('planks', '#c08a4a', .7), bevel=.02, solid=False); [W.lathe((.1 + .4 * k, .04, .2 * (-1) ** k), [(0, 0), (.13, .0), (.15, .03), (0, .03)], WHT, 9, solid=False) for k in range(3)]
    for X, Z in ((-120.5, 163.), (-124., 183.)): g = at(X, Z); W.lathe((X, g - .1, Z), [(.35, 0), (.10, .1), (.10, .72), (.6, .76), (.6, .84), (0, .84)], WHT, 16); [W.lathe((X + s * 1.0, g - .1, Z), [(.24, 0), (.06, .06), (.06, .42), (.28, .46), (.28, .54), (0, .54)], RED, 10) for s in (-1, 1)]; [W.lathe((X + .3 * sin(t * 2.4), g + .74, Z + .3 * cos(t * 1.7)), [(.045, 0), (.02, .05), (.03, .10), (0, .15)], M('plain', '#fff4e0' if t % 2 else '#33303a', 1), 6, solid=False) for t in range(6)]
    # what lies open on the lawn the lamp goes round
    lx, lz = -160.5, 170.; [E_('crate', lx + dx, at(lx + dx, lz + dz), lz + dz, a, t=t) for t, dx, dz, a in (('m', -.7, -.5, 10), ('m', .6, .3, 40), ('m', -.2, 1.3, 70), ('a', 1.6, -1.0, 20), ('s', -1.8, .8, 0), ('w', 1.4, 1.6, 30), ('w', -1.6, -1.6, 55))]; E_('spotpark', lx, at(lx, lz), lz, r=9.)
def park(x, z, w, d, seed):
    n = seed == 8; q = np.random.RandomState(seed + 8); f0 = lambda X, Z: Y + .2 + np.clip(1 - np.maximum(np.abs(X - x) / (w / 2), np.abs(Z - z) / (d / 2)) ** 4, 0, 1) * (1.3 + 1.5 * noise(np.stack([X * .03, X * 0 + seed, Z * .03], -1)) - 1.6 * np.exp(-((X - x) ** 2 + (Z - z) ** 2) / 260)); w1, d1 = w - 2 * SIDE, d - 2 * SIDE
    def hill(X, Z):
        if not n: return f0(X, Z)
        k = np.clip((np.hypot(X - SW[0], Z - SW[1]) - 13.6) / 5., 0, 1); k = k * k * (3 - 2 * k); return f0(X, Z) * k + SH * (1 - k)
    W.grid(x - w1 / 2, x + w1 / 2, z - d1 / 2, z + d1 / 2, 2.6, hill, M('grass', '#eaf2c8', 3.4)); at = lambda X, Z: float(hill(np.array([X]), np.array([Z]))[0])
    # a pond with a small fountain, a path round it and four that lead there
    W.lathe((x, Y - .2, z), [(11.5, .0), (11.5, .72), (11.0, .86), (10.4, .86), (10.2, .3)], KERB, 44); k = 40; v = [(0, Y + .42, 0)] + [(sin(t) * 10.4, Y + .42, cos(t) * 10.4) for t in np.linspace(0, 2 * pi, k + 1)]
    with W.at(x, 0, z): W.mesh(v, [[0, i, i + 1] for i in range(1, k + 1)], [(a[0], a[2]) for a in v], M('pool', '#ffffff', 1), n=np.tile(V(0, 1, 0), (len(v), 1))); W.lathe((0, Y + .1, 0), [(1.3, 0), (1.1, .5), (.35, .7), (.3, 1.5), (1.2, 1.9), (1.25, 2.02), (.3, 1.8), (0, 1.8)], KERB, 24)
    path = lambda P, r=1.7: [ribbon(P, i, r, at) for i in range(len(P) - 1)]; path([(x + sin(t) * 16, z + cos(t) * 16) for t in np.linspace(0, 2 * pi, 33)]); [path([(x + ux * t, z + uz * t) for t in np.linspace(17, L, 10)]) for ux, uz, L in ((1, 0, w1 / 2), (-1, 0, w1 / 2), (0, 1, d1 / 2), (0, -1, d1 / 2))]
    if n: playground(at)
    else: lawns(x, z, at)
    # trees keep off what is played on, off the wire and off the way of the swan
    keep = [(*SW, 15.5), (*TH, 7), (3.5, -186.5, 7.5), (-29, -193, 7), (-20, -196, 5), (-10, -190, 5), (-6, -147, 5), (-39, -163, 6), (-26, -148, 5), (-8, -136, 6)] if n else [(-160.5, 170, 13.5), (-111.5, 141, 7), (-151, 183, 4), (-117, 180, 4), (-103, 172, 4), (-122, 165, 4), (-124, 183, 4)]
    free = lambda X, Z: math.hypot(X - x, Z - z) > 20 and min(abs(X - x), abs(Z - z)) > 4 and all(math.hypot(X - a, Z - b) > r for a, b, r in keep)
    T = 0
    for k in range(60):
        X, Z = x + q.uniform(-.46, .46) * w1, z + q.uniform(-.46, .46) * d1
        if T > 17 or not free(X, Z): continue
        T += 1; palm2(X, at(X, Z), Z, q.uniform(6, 8), .1, k) if q.uniform() < .22 else W.put('tree%d' % q.randint(3), X, at(X, Z) - .1, Z, q.uniform(0, 360), q.uniform(1.2, 1.7))
    for _ in range(40):
        X, Z = x + q.uniform(-.48, .48) * w1, z + q.uniform(-.48, .48) * d1; s = q.uniform(.7, 1.4); u = q.uniform()
        if math.hypot(X - x, Z - z) > 12.6 and (not n or math.hypot(X - SW[0], Z - SW[1]) > 14): W.put('bush' if u < .6 else 'bushB', X, at(X, Z), Z, q.uniform(0, 360), s)
    for t in np.arange(.4, 6.2, .785):
        X, Z = x + sin(t) * 19, z + cos(t) * 19; W.put('benchC', X, at(X, Z), Z, math.degrees(t) + 180); X, Z = x + sin(t + .3) * 19, z + cos(t + .3) * 19
        if not n or math.hypot(X + 38, Z + 170) > 5: W.put('lampB', X, at(X, Z), Z); W.light(X, Y + 4.4, Z, '#ffdca0', 2.)
def parkents():
    x, z = SW; E_('swing', x, SH, z, top=STOP, tree=[*TH, TD]); E_('goal', x + 9.5, SH, z + 7.6, id='pendulum'); E_('zone', x, SH, z, id='park1', size=[15.5, 9, 15.5], round=1, music='fight')
    [E_('foe', x + dx, SH, z + dz, a, t=t, zone='park1', wave=w) for w, t, dx, dz, a in ((0, 'packer', 9, -7, 230), (0, 'packer', 11, -3, 250), (0, 'packer', -8, 8, 130), (0, 'packer', -10, 5, 110), (0, 'mover', 2, -11, 0), (1, 'mover', -9, -6, 60), (1, 'mover', 10, 5, 240), (1, 'packer', 0, -10, 0), (1, 'packer', 3, -9, 0), (1, 'packer', -3, -9, 0), (1, 'packer', 0, 11, 180), (1, 'packer', 3, 11, 180), (2, 'mover', 0, -11, 0), (2, 'mover', -9, 6, 120), (2, 'mover', 10, -5, 280), (2, 'drone', 6, 8, 200), (2, 'drone', -6, -8, 20), (2, 'packer', 8, 7, 220), (2, 'packer', -8, -7, 40), (2, 'packer', 11, 0, 270))]
    [E_('crate', x + dx, SH + .05, z + dz, a, t=t) for t, dx, dz, a in (('a', -5.6, 10.6, 20), ('s', 5.8, 10.9, 60), ('a', 6.5, -10.2, 10), ('w', -6.6, -9.8, 45), ('m', 7.5, -9.8, 75))]; [E_('crate', TH[0] + dx, SH + TD, TH[1] + dz, a, t=t) for t, dx, dz, a in (('m', -1.5, -.9, 10), ('s', -1.7, .9, 40))]
AFTER.append(parkents)
