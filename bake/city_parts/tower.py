# the clock tower: hollow now. In through the hole the big wheel left over the door, up past the wheels, the pendulum and out behind the face of the clock.
# Everything that turns is not here but in src/places/city/tower.js, which reads its places from the entity 'tower'. Heights count from the top of the steps (b)
TWIN, TWIR, TWBR, TWFL, TWGL = M('ashlar', '#f2c79a', 2.6, dirt=.15), M('panel', '#3a4a58', 2.4, wear=.35), M('steel', '#e0a94a', 1.6), M('planks', '#d29a62', 2., wear=.25), M('plain', '#ffd89a', 1, .85)
TW = dict(gal=8.5, f1=30., f2=48., f3=92.4, plat=100., face=105.)
def tw_hole(z, x0, x1, y0, y1, cy, r, m, flip=1, uvf=None, n=40):
    """a wall across x with a round hole in it. z(y): how far out it stands, flip -1: seen from the other side"""
    A = np.unique(np.r_[np.linspace(0, 2 * pi, n + 1), [math.atan2(u, v) % (2 * pi) for u in (x0, x1) for v in (y0 - cy, y1 - cy)]]); f = uvf or (lambda x, y: (x, y)); I, O = [], []
    for a in A: s, c = sin(a), cos(a); k = min([q for q in ((x1 / s if s > 1e-6 else 1e9), (x0 / s if s < -1e-6 else 1e9), ((y1 - cy) / c if c > 1e-6 else 1e9), ((y0 - cy) / c if c < -1e-6 else 1e9))]); I.append((s * r, cy + c * r)); O.append((s * k, cy + c * k))
    for i in range(len(A) - 1):
        q = [I[i], O[i], O[i + 1], I[i + 1]]; q = q if flip < 0 else q[::-1]; W.quad(*[(x, y, z(y)) for x, y in q], m, uv=[f(x, y) for x, y in q])
def tw_plate(x0, x1, z0, z1, y, m=None, th=.35, side=None, **k): W.box(((x0 + x1) / 2, y - th, (z0 + z1) / 2), (x1 - x0, th, z1 - z0), side or TWIR, bevel=0, top=m or TWFL, **k)
def tw_ring(h, y, holes, m=None, th=.35):
    """a square floor of half width h with holes (x0, x1, z0, z1) in it"""
    xs = sorted({-h, h, *[q for H in holes for q in H[:2]]}); zs = sorted({-h, h, *[q for H in holes for q in H[2:]]})
    for x0, x1 in zip(xs, xs[1:]):
        run = None
        for z0, z1 in list(zip(zs, zs[1:])) + [(None, None)]:
            free = z0 is None or any(H[0] < (x0 + x1) / 2 < H[1] and H[2] < (z0 + z1) / 2 < H[3] for H in holes)
            if not free: run = (run[0], z1) if run else (z0, z1)
            elif run: tw_plate(x0, x1, *run, y, m, th); run = None
def tw_rail(a, b, y, h=1.0):
    """a rail he can lean on, seen and felt"""
    a, b = V(a[0], y, a[1]), V(b[0], y, b[1]); L = np.linalg.norm(b - a); W.beam(tuple(a + V(0, h, 0)), tuple(b + V(0, h, 0)), .10, .08, TWBR, bevel=0, solid=False); [W.beam(tuple(a + (b - a) * t), tuple(a + (b - a) * t + V(0, h, 0)), .06, .06, TWIR, bevel=0, solid=False) for t in np.linspace(0, 1, max(2, int(L / 1.8) + 1))]
    with W.set(show=False, tag=11): W.beam(tuple(a), tuple(b), .10, h, TWIR, bevel=0)
def tw_lamp(x, y, z, k=3., c='#ffcf8a'): W.lathe((x, y, z), [(0, 0), (.20, .10), (.26, .30), (.18, .50), (0, .58)], TWGL, 10, solid=False); W.lathe((x, y + .56, z), [(.22, 0), (.10, .12), (.05, .3)], TWBR, 8, solid=False); W.light(x, y - .15, z, c, k)
def clock(x, z, w, d):
    """the square, and the tower that is seen from everywhere"""
    ST, TL = M('ashlar', '#f0dcc0', 3.0, dirt=.05), M('tiles', '#2f9a94', 2.2)
    for i, (r_, y_) in enumerate(((31, .3), (30.4, .6), (29.8, .9))): W.lathe((x, Y + .1, z), [(r_, 0), (r_, y_), (0, y_)], WALK if i == 2 else KERB, 64)
    b = Y + 1.0; g_, f1, f2, f3, pl, fc = (TW[k] for k in ('gal', 'f1', 'f2', 'f3', 'plat', 'face'))
    with W.at(x, b, z):
        # ---- outside: the same shape as ever, but the south side of the foot and of the head has a hole in it
        for y0, y1, s0, s1 in ((0, 16, 13, 12), (16, 92, 10.5, 9.4), (92, 118, 11.6, 11.6)):
            P0 = [(s0, s0), (s0, -s0), (-s0, -s0), (-s0, s0)]; g = lambda t, s0=s0, s1=s1: (1 + (s1 / s0 - 1) * t, 0.); head = y1 > 100; n0 = len(W.P); shaft(P0, False, y0, y1, 1 if head else 4, '#f7ead4' if head else '#f3dcc0', .35, bay=2.6, fl=4.2, grow=g if s0 != s1 else None)
            if s0 != 10.5:      # take away what looks south
                W.P[n0:] = [p for p in W.P[n0:] if p['n'][0][2] < .7]; tm = M('tower', '#f7ead4' if head else '#f3dcc0', 1, .35, wear=(1 if head else 4) / 7); nb, fn = round(2 * s0 / 2.6), round((y1 - y0) / 4.2); uvf = lambda X, H, s0=s0, y0=y0, y1=y1, nb=nb, fn=fn: (X / (2 * s0) * nb + (nb % 2) / 2, -30 + fn * (H - y0) / (y1 - y0))
                if head:
                    tw_hole(lambda y: 11.6, -11.6, 11.6, 95, 118, fc, 9.05, tm, uvf=uvf, n=48)
                    for u0, u1 in ((-11.6, -1.3), (1.3, 11.6)): W.quad((u0, 92, 11.6), (u1, 92, 11.6), (u1, 95, 11.6), (u0, 95, 11.6), tm, uv=[uvf(u0, 92), uvf(u1, 92), uvf(u1, 95), uvf(u0, 95)])
                else:
                    zz = lambda y: 13 - y / 16; tw_hole(zz, -6, 6, 4, 16, 10.6, 2.15, ST)
                    for u0, u1, v0, v1 in ((-6, 6, 0, 4),): W.quad((u0, v0, zz(v0)), (u1, v0, zz(v0)), (u1, v1, zz(v1)), (u0, v1, zz(v1)), ST)
                    for s in (-1, 1): q = [(s * 6, 0), (s * 13, 0), (s * 12, 16), (s * 6, 16)][::s]; W.quad(*[(X, H, zz(H)) for X, H in q], tm, uv=[uvf(X, H) for X, H in q])
        lid_ = lambda s1, y, h: [tw_plate(*q, y, ST, .4, WHT) for q in ((-s1, s1, h, s1), (-s1, s1, -s1, -h), (-s1, -h, -h, h), (h, s1, -h, h))]; lid_(12.8, 16.4, 8.6)
        for s in (-1, 1): W.beam((s * 12.7, 16.4, -12.8), (s * 12.7, 16.4, 12.8), .34, 1., WHT, bevel=0); W.beam((-12.8, 16.4, s * 12.7), (12.8, 16.4, s * 12.7), .34, 1., WHT, bevel=0)
        s1 = 12.4; W.slab([(s1, s1), (s1, -s1), (-s1, -s1), (-s1, s1)], 118, 118.4, ST, side=WHT, bottom=True); [(W.beam((s * 12.2, 118.4, -s1), (s * 12.2, 118.4, s1), .34, 1., WHT, bevel=0), W.beam((-s1, 118.4, s * 12.2), (s1, 118.4, s * 12.2), .34, 1., WHT, bevel=0)) for s in (-1, 1)]
        for sx in (-1, 1):
            for sz in (-1, 1): W.box((sx * 9.6, 16.4, sz * 9.6), (2.6, 76, 2.6), ST, bevel=0); W.box((sx * 11.8, 92, sz * 11.8), (2.2, 34, 2.2), ST, bevel=0); W.lathe((sx * 11.8, 126, sz * 11.8), [(1.7, 0), (1.5, .6), (0, 6)], TL, 8)
        T = 118.4; W.lathe((0, T, 0), [(9.6, 0), (9.6, 9), (10.4, 9.4), (10.4, 10.2), (8.4, 10.6)], WHT, 32); [W.box((sin(t) * 9.4, T, cos(t) * 9.4), (1., 9.4, 1.), ST, a=math.degrees(t), bevel=0) for t in np.linspace(0, 2 * pi, 13)[:-1]]
        W.lathe((0, T + 10.4, 0), [(8.6, 0), (8.0, 3), (5.6, 9), (2.6, 14), (1.5, 20), (1.5, 24), (2.2, 24.6), (.9, 27), (.25, 40), (0, 42)], TL, 28)
        # a walk round the head, outside: the view
        lid_(14.2, f3, 11.5); [tw_rail(p, q, f3) for p, q in (((-14.05, 14.05), (14.05, 14.05)), ((14.05, 14.05), (14.05, -14.05)), ((14.05, -14.05), (-14.05, -14.05)), ((-14.05, -14.05), (-14.05, 14.05)))]; [W.beam((sx * 9.6, 88.2, sz * 9.6), (sx * 13.4, 91.9, sz * 13.4), .5, .7, ST, bevel=0) for sx in (-1, 1) for sz in (-1, 1)]
        # four faces, nineteen metres across, lit from behind. The hands turn, so they are not here. The one to the south has an open middle
        for a in (0, 90, 180, 270):
            with W.at(0, fc, 0, a):
                R = rot(90); GF = M('plain', '#ffe9bd', 1, .46); south = a == 0
                with W.set(solid=False):
                    W.lathe((0, 0, 11.6), [(9.9, 0), (9.9, .9), (9.1, 1.0), (9.0, .5)], TWBR, 48, R=R)
                    if south:       # panes in a ring, in front and behind, and brass between them
                        for r0, r1, y_ in ((5.3, 9.05, .5),):
                            W.lathe((0, 0, 11.6), [(r1, y_), (r0, y_ + .02)], GF, 48, R=R); W.lathe((0, 0, 11.6), [(r0, -.02), (r1, -.0)], GF.but(glow=.30), 48, R=R)
                        W.lathe((0, 0, 11.45), [(5.05, 0), (5.45, 0), (5.45, .8), (5.05, .8), (5.05, 0)], TWBR, 40, R=R, smooth=False)
                        for i in range(6): t = i * pi / 3 + pi / 6; W.beam((sin(t) * .6, cos(t) * .6, 11.9), (sin(t) * 5.1, cos(t) * 5.1, 11.9), .14, .16, TWBR, bevel=0)
                    else: W.lathe((0, 0, 11.6), [(9.1, .5), (0, .52)], GF, 48, R=R)
                    for i in range(12): t = i * pi / 6; big = i % 3 == 0; (lambda c, l, w_: W.quad(*[(c[0] + p * w_ * cos(t) + r_ * l * sin(t), c[1] - p * w_ * sin(t) + r_ * l * cos(t), 12.2) for p, r_ in ((-1, -1), (1, -1), (1, 1), (-1, 1))], DARK))((sin(t) * 7.6, cos(t) * 7.6), 1.0 if big else .6, .36 if big else .2)
                    W.lathe((0, 0, 12.2), [(.7, 0), (.6, .2), (0, .25)], TWBR, 16, R=R)
                if south:
                    with W.set(show=False, tag=11): W.quad((-9.4, -9.4, 11.7), (9.4, -9.4, 11.7), (9.4, 9.4, 11.7), (-9.4, 9.4, 11.7), DARK)
            with W.at(0, 0, 0, a):
                W.box((-3.2, 0, 13.0), (1.2, 7, 1.2), ST, bevel=0); W.box((3.2, 0, 13.0), (1.2, 7, 1.2), ST, bevel=0); W.box((0, 7, 13.0), (8.4, 1.4, 1.5), ST, bevel=0); W.box((0, 5.7, 13.02), (5.0, .9, .1), M('plain', '#ffdf9e', 1, .7), bevel=0, solid=False); [W.box((s * 2.52, 0, 13.7), (.10, 6.9, .10), neon('cyan', .8), bevel=0, solid=False) for s in (-1, 1)]
                if a: W.quad((-2.6, 0, 12.99), (2.6, 0, 12.99), (2.6, 7, 12.95), (-2.6, 7, 12.95), DARK, solid=False); [W.box((s * 1.28, .2, 13.0), (2.3, 5.2, .16), M('panel', '#2f7f86', 1.6, wear=.2), bevel=.04, solid=False) for s in (-1, 1)]
                else:       # the great door to the south: its wings are things that move, behind them it is warm
                    with W.set(solid=False): W.quad((-2.6, 0, 13.01), (2.6, 0, 13.01), (2.6, 7, 13.0), (-2.6, 7, 13.0), M('ashlar', '#d89a58', 1.6, .16))
                    with W.set(show=False, tag=11): W.box((0, 0, 13.0), (5.2, 7, .5), DARK, bevel=0)
        # ---- the way in: stones that fell out with the wheel lie in a heap beside the door
        q = np.random.RandomState(9); W.lathe((0, 10.6, 10.9), [(2.15, 0), (2.15, 1.55)][::-1], ST, 28, R=rot(90)); W.lathe((0, 10.6, 12.2), [(2.15, 0), (2.7, .05), (2.65, .35), (2.15, .4)], ST, 28, R=rot(90), solid=False); W.box((0, 8.2, 11.7), (2.6, .42, 1.9), ST, bevel=0)
        for X, Z, a, s, y_ in ((9.4, 16.6, 12, (3.2, 2.2, 3.0), 0), (6.6, 15.0, -14, (3.0, 2.4, 2.6), 0), (6.4, 14.9, 7, (2.7, 2.5, 2.4), 2.4), (12.0, 15.2, 40, (1.5, 1.1, 1.3), 0), (7.6, 18.3, 65, (1.2, .8, 1.0), 0), (4.6, 17.0, 20, (.9, .6, .8), 0), (11.4, 18.2, 15, (.8, .5, .7), 0)): W.box((X, y_, Z), s, ST.but(wear=.3), a=a, bevel=.09)
        # the gaps between the heap and the wall are filled: nobody can get stuck there in the fight, and the camera has room
        for X, Z, t, z_ in ((4.5, 13.95, 2, (1.7, 2.0, 2.8)), (8.6, 13.7, 0, (3.4, 2.3, 2.5)), (11.7, 13.65, -3, (3.0, 1.6, 2.2))): W.box((X, 0, Z), z_, ST.but(wear=.3), a=t, bevel=.09)
        for i in range(12): W.blob((q.uniform(3.6, 12), .08, q.uniform(14.2, 19)), q.uniform(.12, .34), ST, i, seg=7, solid=False)
        tw_lamp(4.9, 6.2, 13.5, 4.)
        # ---- the foot: a room with a gallery round it
        W.quad((-11, .03, 11), (11, .03, 11), (11, .03, -11), (-11, .03, -11), M('mosaic', '#ffffff', 5.) if False else TWFL)
        for a in (90, 180, 270):
            with W.at(0, 0, 0, a): W.quad((11, 0, 11), (-11, 0, 11), (-11, 16, 11), (11, 16, 11), TWIN)
        tw_hole(lambda y: 11., -11, 11, 0, 16, 10.6, 2.15, TWIN, flip=-1); W.quad((-12, 16, -12), (12, 16, -12), (12, 16, 12), (-12, 16, 12), TWIN, solid=False) if False else [W.quad((u0, 16, v0), (u1, 16, v0), (u1, 16, v1), (u0, 16, v1), TWIN, solid=False) for u0, u1, v0, v1 in ((-11, 11, -11, -8.6), (-11, 11, 8.6, 11), (-11, -8.6, -8.6, 8.6), (8.6, 11, -8.6, 8.6))]
        gi, G1 = 8.2, g_        # a piece of the gallery fell with the wheel, to the east: he jumps
        for u in ((-11, 11, gi, 11), (-11, -gi, -11, gi), (-gi, 11, -11, -gi), (gi, 11, -gi, -2.6), (gi, 11, 2.8, gi), (-gi, -4.9, -5.0, -2.2)): tw_plate(*u, G1)
        for p, q_ in (((-gi, gi), (-1.6, gi)), ((1.6, gi), (gi, gi)), ((gi, gi), (gi, 2.8)), ((gi, -2.6), (gi, -gi)), ((gi, -gi), (-4.9, -gi)), ((-gi, gi), (-gi, -2.2)), ((-gi, -2.2), (-4.9, -2.2)), ((-4.9, -2.2), (-4.9, -5.0))): tw_rail(p, q_, G1)
        for sx in (-1, 1):
            for sz in (-1, 1): W.beam((sx * 11, 4.8, sz * 11), (sx * 8.0, G1 - .4, sz * 8.0), .3, .4, TWIR, bevel=0); W.box((sx * 8.35, 0, sz * 8.35), (.45, G1 - .3, .45), TWIR, bevel=0)
        # steps up to the gallery, for who falls
        for i, (X, Z) in enumerate(((3.0, 9.4), (5.6, 9.2), (8.9, 9.0))): W.box((X, 0, Z), (2.4, 1.5 + i * 1.6, 2.2), M('planks', '#b98a5c', 1.2, wear=.3), bevel=.03)
        W.box((9.9, 0, .6), (1.6, 6.2, 1.8), M('planks', '#b98a5c', 1.2, wear=.3), bevel=.03)
        # ---- the shaft, from 16 to 92
        H = 8.6
        for a in (0, 90, 180, 270):
            with W.at(0, 0, 0, a):
                for y0, y1 in ((16, 31), (31, 49), (49, 70), (70, 92.05)): W.quad((H, y0, H), (-H, y0, H), (-H, y1, H), (H, y1, H), TWIN)
                for y0 in (22, 37.5, 55, 63, 71, 79, 87): W.box((0, y0, H - .12), (2 * H, .5, .3), TWIR, bevel=0, solid=False)
                for y0, X in ((38.9, -5.2), (38.9, 5.2), (57, 0), (65, -4.5), (65, 4.5), (73, 0), (81, -4.5), (81, 4.5)):        # windows with the evening in them
                    if y0 == 57 and a in (90, 270): continue
                    with W.set(solid=False): W.quad((X + .8, y0, H - .05), (X - .8, y0, H - .05), (X - .8, y0 + 3.6, H - .05), (X + .8, y0 + 3.6, H - .05), M('plain', '#ffb878', 1, .8)); [W.box((X + u, y0 - .1, H - .10), (.12, 3.8, .16), TWBR, bevel=0) for u in (-.86, 0, .86)]; [W.box((X, y0 + v_, H - .10), (1.8, .12, .16), TWBR, bevel=0) for v_ in (-.1, 1.75, 3.65)]
                    W.light(X, y0 + 1.6, H - .9, '#ffb878', 3.4)
        tw_ring(H, f1, [(-8.2, -5.0, -8.2, -5.1)]); [W.beam((-8.6, f1 - .9, t), (8.6, f1 - .9, t), .4, .5, TWIR, bevel=0) for t in (-4.4, 0, 4.4)]
        # room of the wheels: a landing beside the top of the great wheel
        tw_plate(.6, H, -6.6, .1, f1 + 13.6); tw_rail((.6, -6.6), (H, -6.6), f1 + 13.6); [W.beam((t, f1 + 13.2, -6.4), (t, f1 + 9.6, -8.5), .22, .3, TWIR, bevel=0) for t in (1.2, 7.6)]; W.box((8.0, f1, -.4), (.4, 13.3, .4), TWIR, bevel=0); W.box((1., f1, -6.3), (.3, 13.3, .3), TWIR, bevel=0)
        W.box((1.0, f1, 4.6), (.8, 8.0, .8), TWIR, bevel=0); W.beam((1.0, 37.8, 4.9), (1.0, 37.8, .6), .5, .5, TWBR, bevel=0)     # what carries the great wheel
        W.pipe([(-2.7, f1, -3.6), (-2.7, 45.1, -3.6)], .26, TWIR, 10)
        # room of the pendulum
        tw_ring(H, f2, [(-5.4, -.2, -6.4, -1.0)]); [tw_rail(p, q_, f2) for p, q_ in (((-5.4, -6.4), (-.2, -6.4)), ((-5.4, -6.4), (-5.4, -1.0)))]
        W.box((-7.6, f2, 5.6), (2.0, 1.7, 2.0), M('planks', '#b98a5c', 1.2, wear=.3), bevel=.03); tw_plate(-H, -6.7, -.2, 5.0, f2 + 3.6); [W.beam((-H, f2 + 1.9, t), (-6.9, f2 + 3.2, t), .2, .25, TWIR, bevel=0) for t in (.1, 4.7)]
        tw_plate(6.7, H, -1.0, 5.4, f2 + 8.2); tw_plate(4.6, H, -5.1, -1.0, f2 + 8.2); tw_rail((6.7, 5.4), (H, 5.4), f2 + 8.2); tw_rail((4.6, -5.1), (4.6, -1.0), f2 + 8.2); [W.beam((H, f2 + 5.6, t), (6.9, f2 + 7.8, t), .22, .3, TWIR, bevel=0) for t in (-4.6, 1., 5.)]
        W.beam((-H, 69.2, 2.5), (H, 69.2, 2.5), .7, .9, TWIR, bevel=0); W.lathe((0, 69.3, 1.8), [(.55, 0), (.55, 1.4), (0, 1.4)], TWBR, 16, R=rot(90))
        # ---- the head: floor, walls, a stand before the open middle of the south face
        HH = 10.9; tw_ring(HH, f3, [(5.0, 8.2, -8.2, -5.1)])
        for a in (90, 180, 270):
            with W.at(0, 0, 0, a): W.quad((HH, f3, HH), (-HH, f3, HH), (-HH, 118, HH), (HH, 118, HH), TWIN)
        tw_hole(lambda y: HH, -HH, HH, 95, 118, fc, 9.05, TWIN, flip=-1, n=48); [W.quad((u1, f3, HH), (u0, f3, HH), (u0, 95, HH), (u1, 95, HH), TWIN) for u0, u1 in ((-HH, -1.3), (1.3, HH))]; W.lathe((0, fc, HH), [(9.05, 0), (9.05, .72)][::-1], TWBR, 48, R=rot(90)); [W.box((s * 1.35, f3, 11.25), (.12, 2.6, .9), ST, bevel=0) for s in (-1, 1)]; W.box((0, 94.95, 11.25), (2.8, .1, .9), ST, bevel=0)
        tw_plate(-4.4, 6.2, 6.6, 10.7, pl); tw_rail((6.2, 6.6), (6.2, 10.7), pl); tw_rail((-4.4, 10.6), (6.2, 10.6), pl, .8); [W.box((X, f3, 7.0), (.4, pl - f3 - .3, .4), TWIR, bevel=0) for X in (-4.1, 5.9)]; [W.beam((X, pl - 2.4, 7.0), (X, pl - .35, 9.6), .25, .3, TWIR, bevel=0) for X in (-4.1, 5.9)]
        for X, Z, y_ in ((-6.4, .4, 94.8), (-7.6, 5.0, 97.3)): W.pipe([(X, f3, Z), (X, y_ - .3, Z)], .26, TWIR, 10)
        [W.beam((-HH, 113.6, t), (HH, 113.6, t), .5, .7, TWIR, bevel=0) for t in (-3.2, 3.2)]
        # her own room, behind a door with light under it
        with W.at(-3.5, f3, -HH, 0): W.box((0, 0, .1), (2.0, 2.9, .2), M('paintwood', '#8a3f34', 1.3, wear=.3), bevel=.03); [W.box((s * 1.1, 0, .12), (.24, 3.1, .3), TWBR, bevel=0) for s in (-1, 1)]; W.box((0, 2.95, .12), (2.44, .24, .3), TWBR, bevel=0); W.box((0, .0, .24), (1.8, .07, .05), TWGL, bevel=0, solid=False); W.lathe((0, 2.05, .2), [(.34, 0), (.34, .05), (.28, .06), (0, .06)], TWGL, 16, R=rot(90), solid=False); W.light(0, 1.2, 1.2, '#ffca80', 3.)
        # lamps, twice as many as one thinks
        for X, Y_, Z in [(s * 8.6, G1 + 2.6, t * 8.6) for s in (-1, 1) for t in (-1, 1)] + [(0, G1 + 2.9, -9.8), (-9.6, G1 + 2.9, 1), (9.4, 4.0, -6), (-9.4, 3.6, 6), (0, 3.6, -9.6), (-5, 3.6, 8), (3, 14.6, 0), (-4, 14.6, 3)]: tw_lamp(X, Y_, Z, 5.)
        for X, Y_, Z in [(s * 7.2, 19.5 + (s * t + 1) * 2.4, t * 7.2) for s in (-1, 1) for t in (-1, 1)] + [(-6.6, f1 + 3.6, -3.2), (6.8, f1 + 3.4, 6.6), (-6.8, f1 + 3.4, 6.6), (6.8, f1 + 3.4, -6.8), (4.6, f1 + 16.6, -3), (-6.8, f1 + 12.4, 4), (-2.7, f1 + 16.6, 5.5), (6.6, f1 + 9.6, 6.8), (6.6, f1 + 9.8, -5.)]: tw_lamp(X, Y_, Z, 5.)
        for X, Y_, Z in ((-7, f2 + 3.4, -7), (7, f2 + 3.4, 7), (-7, f2 + 3., 7.4), (6.4, f2 + 3.2, -6.8), (0, f2 + 3., 7.4), (-7.6, f2 + 7, 2.4), (6.4, f2 + 11.4, -3), (7.6, f2 + 11.4, 4.4), (0, f2 + 12, -7.4), (-6.8, 72, -6.8), (3, 72, -7), (-6.8, 80, 6.8), (7.4, 84, -3), (0, 87, 5)): tw_lamp(X, Y_, Z, 5.)
        for X, Y_, Z in ((-9.4, f3 + 3.2, -9.2), (9.4, f3 + 3.2, 9), (9.2, f3 + 3.2, -3), (-9.4, f3 + 3.2, 9), (2, f3 + 3.3, -9.6), (-5.6, pl + 3.2, 9.6), (7.2, pl + 3.2, 9.6), (0, pl + 1, -9.8), (-9.6, pl + 5, -4), (9.6, pl + 5, -4), (0, 111, 7), (-6, 111, -6), (6, 111, -6)): tw_lamp(X, Y_, Z, 6.)
        [W.light(X, 105, 9.6, '#ffe2ac', 5.) for X in (-7, 0, 7)]
        # ---- the square: lamps and benches stand at its edge, the middle is free
        for t in np.linspace(0, 2 * pi, 17)[:-1]: X, Z = sin(t) * 37.4, cos(t) * 37.4; W.put('lampB', X, -.85, Z); W.light(X, 2.6, Z, '#ffdca0', 2.2); W.put('plantC', sin(t + .1) * 38.4, -.85, cos(t + .1) * 38.4, t * 50); W.put('benchC', sin(t + .2) * 38, -.85, cos(t + .2) * 38, math.degrees(t + .2) + 180)
        for t in np.linspace(0, 2 * pi, 9)[:-1]: W.light(sin(t + .4) * 22, 3, cos(t + .4) * 22, '#ffdca0', 2.4); W.lathe((sin(t + .4) * 22, .0, cos(t + .4) * 22), [(.7, 0), (.7, .02), (0, .025)], neon('gold', .6), 16, solid=False)
        # ---- what turns, stands and goes, for src/places/city/tower.js
        E_('tower', 0, 0, 0, **{k: v for k, v in TW.items()}, cogs=[[-2.7, 45.4, -3.6, 2.3, .35], [-6.4, 94.8, .4, 2.4, -.3], [-7.6, 97.3, 5.0, 2.3, .34]], wheel=[1.0, 38.0, 1.95, 5.4, 6], pend=[0, 69.2, 2.5, 16.8, 4.4], bell=[0, 112.6, 0], door=[0, 0, 13.12], axle=[0, 13.4, -10.2])
        E_('goal', 0, 3., 15.5, id='tower'); E_('zone', 0, 0, 0, id='tower', size=[38.5, 22, 38.5], round=1, boss='tow', music='boss')
        for id_, X, Y_, Z, a in (('wheel', 0, G1, -9.6, 0), ('pendulum', 3.6, f2, 6.4, 180), ('hand', 1.0, pl, 8.2, 0)): E_('valve', X, Y_, Z, a, id='clock-' + id_, opens='clock-' + id_, after='part:' + id_)
        E_('elevator', -6.6, g_ + .02, -6.65, 180, id='tower1', to=f1 - g_, need='wheel'); E_('elevator', 6.6, f2 + 8.22, -6.65, 180, id='tower2', to=f3 - f2 - 8.2, need='pendulum')
        for id_, X, Y_, Z, a, r in (('tower-in', 0, g_, 9.6, 180, 2.4), ('tower-wheels', -6.6, f1, -3.4, 0, 2.2), ('tower-pend', -1, f2, .6, 0, 2.6), ('tower-head', 6.6, f3, -3.4, 0, 2.2), ('tower-face', 3.4, pl, 8.4, 0, 2.6), ('tower-boss', 0, .02, 33, 180, 0)): E_('check', X, Y_, Z, a, id=id_, r=r)
        for X, Y_, Z, t in ((3, .05, -4, 'w'), (4.2, .05, -3.4, 'w'), (3.4, .05, -2.8, 'm'), (9.6, g_, 9.6, 'w'), (-9.6, g_, 9.6, 'w'), (7, f1, 6.8, 'w'), (5.8, f1, 7.2, 'w'), (7.4, f1 + 13.6, -5, 'm'), (6.6, f2, -4, 'w'), (7.4, f2, -2.8, 'w'), (12.8, f3, -12.8, 'w'), (-12.8, f3, -12.8, 'm'), (12.8, f3, 12.8, 'w'), (4, f3, -8.5, 'w')): E_('crate', X, Y_, Z, t=t)
        way = [[9.4, 2.2, 16.6], [6.4, 4.9, 14.9], [2.4, 8.4, 13.2], [0, 8.62, 11.6], [0, g_, 9.6]]; E_('towerway', 0, 0, 0, w=[W.world(*p) for p in way])
    inlay(x, z, w, d, True); FINE.append((x - 11.7, b, z - 11.7, x + 11.7, b + 118, z + 11.7, .6)); FINE.append((x - 14.4, b + 91, z - 14.4, x + 14.4, b + 96, z + 14.4, 6))
    for sx in (-1, 1):
        for sz in (-1, 1): palm2(x + sx * w * .40, Y + .1, z + sz * d * .40, 11, .06, int(sx + 3 * sz) + 9); palm2(x + sx * w * .455, Y + .1, z + sz * d * .29, 9, .08, int(sx + 5 * sz) + 9); palm2(x + sx * w * .30, Y + .1, z + sz * d * .455, 9.6, .08, int(2 * sx + 5 * sz) + 9)
