"""The second place, its floors and what lies on them: the yard of mud and sawdust, the great disc of end grain, worn decks, deep bark. Run inside wood.py after wood_look.py; it only adds what is seen, never what is solid"""
seg_d = lambda x, z, a, b: (lambda e, p: np.hypot(x - a[0] - e[0] * p, z - a[1] - e[1] * p))(np.subtract(b, a), np.clip(((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (np.sum(np.subtract(b, a) ** 2) + 1e-9), 0, 1))
sm_ = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
n2 = lambda x, z, f, o=0.: noise(np.stack([np.asarray(x, float), np.full(np.shape(x), o), np.asarray(z, float)], -1).reshape(-1, 3), f).reshape(np.shape(x))
mix = lambda a, b, t: a * (1 - t[..., None]) + np.asarray(b, float) * t[..., None]
def sheet(X, Y_, Z, m, tint, uv=None, wet=None, dirt=None, keep=None):
    """a grid of points as ground"""
    a, b = X.shape; P = np.stack([X, Y_, Z], -1); du, dv = np.gradient(P, axis=0), np.gradient(P, axis=1); N = np.cross(dv, du); N *= np.sign(N[..., 1:2] + 1e-9); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
    i, j = [q.ravel() for q in np.meshgrid(np.arange(a - 1), np.arange(b - 1), indexing='ij')]; o = i * b + j; T = np.r_[np.c_[o, o + 1, o + b + 1], np.c_[o, o + b + 1, o + b]]
    if keep is not None: T = T[keep.ravel()[T].any(1)]
    p = P.reshape(-1, 3); f = np.cross(p[T[:, 1]] - p[T[:, 0]], p[T[:, 2]] - p[T[:, 0]])[:, 1]; T = np.where((f < 0)[:, None], T[:, ::-1], T); u, k = np.unique(T, return_inverse=True); g = lambda q: None if q is None else np.asarray(q).reshape(-1)[u]
    W.mesh(p[u], k.reshape(-1, 3), (np.stack([X, Z], -1) if uv is None else uv).reshape(-1, 2)[u], m, n=N.reshape(-1, 3)[u], tint=np.clip(tint.reshape(-1, 3)[u], 0, 1), wet=g(wet), dirt=g(dirt), solid=False)
# ---- small things
def _chips(w):
    """what an axe leaves: splinters and flakes, no two alike"""
    q = np.random.RandomState(4)
    for i in range(24):
        l = .045 + .13 * q.rand() ** 1.8; b = l * q.uniform(.22, .9); k = q.randint(3, 6); t = np.sort(q.uniform(0, 2 * pi / k * .7, k) + np.arange(k) * 2 * pi / k); Q = yaw(q.uniform(0, 360)) @ rot(q.uniform(-16, 16), 0, q.uniform(-16, 16)); o = V(q.normal(0, .34), .010 + i % 4 * .007, q.normal(0, .34)); m = M('planks', q.choice(['#f0cb96', '#dba96c', '#b98554', '#7a5438', '#e8bd80']), .5)
        up = [o + Q @ V(cos(e) * l * 1.3, 0, sin(e) * b) for e in t]; lo = [u - V(0, .010, 0) for u in up]; c = o; W.mesh([c] + up, [[0, 1 + (e + 1) % k, 1 + e] for e in range(k)], [(0, 0)] + [(cos(e) * l, sin(e) * b) for e in t], m, n=np.tile(Q @ V(0, 1, 0), (k + 1, 1))); W.mesh(up + lo, [f for e in range(k) for f in ([e, (e + 1) % k, k + (e + 1) % k], [e, k + (e + 1) % k, k + e])], [(e * .05, .0) for e in range(k)] * 2, m.but(tint=np.clip(m.tint * .7, 0, 1)), n=np.array([u - c for u in up] * 2) / l)
def _curls(w):
    """shavings from a plane, rolled up"""
    q = np.random.RandomState(9)
    for i in range(9):
        r, b, T = q.uniform(.025, .055), q.uniform(.03, .06), q.uniform(4.5, 11.); n = int(T * 1.6); Q = yaw(q.uniform(0, 360)) @ rot(q.uniform(-20, 20), 0, 0); o = V(q.normal(0, .36), r + .012, q.normal(0, .36)); t = np.linspace(0, T, n); R_ = r * (1 - .055 * t); P = [o + Q @ V(s_ * b / 2 + k * .012 * i % .03, sin(k) * a, cos(k) * a) for s_ in (-1, 1) for k, a in zip(t, R_)]; N = np.array([Q @ V(0, sin(k), cos(k)) for k in t] * 2); F = [f for e in range(n - 1) for f in ([e, e + 1, n + e + 1], [e, n + e + 1, n + e])]; uv = [(s_ * b, k * r) for s_ in (0, 1) for k in t]; m = M('planks', q.choice(['#f6d7a6', '#ecc48a', '#dca970']), .4)
        W.mesh(P, F, uv, m, n=N); W.mesh(P, np.array(F)[:, ::-1], uv, m.but(tint=np.clip(m.tint * .8, 0, 1)), n=-N)
def _dust(w):
    q = np.random.RandomState(3); k = 26; t = np.linspace(0, 2 * pi, k + 1)[:-1]; r = .50 * (1 + .20 * np.sin(t * 3 + 1) + .16 * np.sin(t * 5)) * q.uniform(.72, 1.25, k); P = [(0, .040, 0)] + [(sin(a) * b * .5, .026, cos(a) * b * .5) for a, b in zip(t, r)] + [(sin(a) * b, -.004, cos(a) * b) for a, b in zip(t, r)]; m = M('sand', '#ffffff', 1.); c0, c1 = rgb('#d8b684'), rgb('#c19260'); w.mesh(P, [[0, 1 + e, 1 + (e + 1) % k] for e in range(k)] + [f for e in range(k) for f in ([1 + e, 1 + k + e, 1 + k + (e + 1) % k], [1 + e, 1 + k + (e + 1) % k, 1 + (e + 1) % k])], [(p[0], p[2]) for p in P], m, n=np.array([(0, 1, 0)] + [(sin(a) * .1, 1, cos(a) * .1) for a in t] * 2), tint=np.array([c0] * (k + 1) + [c1] * k))
    for i in range(46): a, d, s = q.uniform(0, 6.28), .5 + abs(q.normal(0, .22)), q.uniform(.008, .028); o = V(sin(a) * d, .003, cos(a) * d); w.mesh([o + V(s, 0, 0), o + V(-s * .5, 0, -s), o + V(-s * .6, 0, s * .8)], [[0, 1, 2]], [(0, 0), (.02, 0), (0, .02)], M('sand', '#cfa873', 1.), n=np.tile(V(0, 1, 0), (3, 1)))
def _barkbit(w):
    """bark, torn off in crooked strips"""
    q = np.random.RandomState(6)
    for i in range(9):
        L = .06 + .26 * q.rand() ** 1.8; n = 5; t = np.linspace(-1, 1, n); b = L * q.uniform(.12, .34) * (1 - .75 * np.abs(t) ** 3) * q.uniform(.7, 1.3, n); c = L * .22 * np.sin(t * 2 + i); Q = yaw(q.uniform(0, 360)) @ rot(0, 0, q.uniform(-8, 8)); o = V(q.normal(0, .42), .012, q.normal(0, .42)); m = M('trunk', q.choice(['#b48c64', '#8d6a4c', '#c9a57c']), .8)
        P = [o + Q @ V(u * L, .022 * k_, e + s_ * h) for s_, k_ in ((-1, 0), (0, 1), (1, 0)) for u, e, h in zip(t, c, b)]; F = [f for r in range(2) for e in range(n - 1) for f in ([r * n + e, (r + 1) * n + e + 1, r * n + e + 1], [r * n + e, (r + 1) * n + e, (r + 1) * n + e + 1])]; W_ = np.array([Q @ V(0, 1, s_ * .5) for s_ in (-1, 0, 1) for _ in t]); w.mesh(P, F, [(u * L, s_ * .1) for s_ in (0, 1, 2) for u in t], m, n=W_ / np.linalg.norm(W_, axis=1, keepdims=True))
def _fallen(w):
    q = np.random.RandomState(8)
    for i in range(13): x, z, a, s = q.normal(0, .55), q.normal(0, .55), q.uniform(0, 6.28), q.uniform(.05, .10); u, v = V(cos(a), q.uniform(-.1, .25), sin(a)) * s, V(-sin(a), q.uniform(-.1, .25), cos(a)) * s * .55; o = V(x, .025, z); c = q.choice(['#b8803a', '#a8562c', '#7f8a44', '#8f7a48', '#7a4f30']); w.mesh([o - u, o - u * .45 + v * .75, o + u * .25 + v * .8, o + u * 1.1, o + u * .25 - v * .8, o - u * .45 - v * .75], [e for k in range(1, 5) for e in ([0, k, k + 1], [0, k + 1, k])], [(0, 0)] * 6, M('cloth', c, 1.), n=np.tile(V(0, 1, 0), (6, 1)))
W.kind('chips', _chips, 34, 9, cast=False); W.kind('curls', _curls, 26, 7, cast=False); W.kind('dust', _dust, 60, 16, cast=False); W.kind('barkbit', _barkbit, 40, 10, cast=False); W.kind('fallen', _fallen, 46, 14, cast=False)
def heap2(x, y, z, r, h=.3, seed=0, c='#d9bd94'):
    """sawdust"""
    q = np.linspace(0, 1, 9); a = np.linspace(0, 2 * pi, 25); R_, A = np.meshgrid(q, a, indexing='ij'); wob = 1 + .16 * np.sin(A * 3 + seed) + .08 * np.sin(A * 7 + seed * 2); X, Z = x + np.sin(A) * R_ * r * wob, z + np.cos(A) * R_ * r * wob; H = y + h * (1 - sm_(0, 1, R_)) ** 1.1 - .004 + .02 * n2(X, Z, 6.) * (1 - R_); sheet(X, H, Z, M('sand', c, 1.5), np.broadcast_to(rgb(c), X.shape + (3,)) * (1 + .12 * n2(X, Z, 2.))[..., None])
def axe(x, y, z, a, stuck=True):
    with W.at(x, y, z, R=yaw(a) @ rot(0, 0, 38 if stuck else 90)): W.pipe([(0, .02, 0), (.015, .42, 0), (0, .86, 0)], [.022, .019, .024], OAK, 7); W.mesh([(-.17, .0, 0), (-.15, .17, 0), (.05, .02, .028), (.05, .13, .028), (.05, .02, -.028), (.05, .13, -.028)], [[0, 2, 3], [0, 3, 1], [0, 5, 4], [0, 1, 5], [2, 4, 5], [2, 5, 3], [1, 3, 5], [0, 4, 2]], [(0, 0), (0, .2), (.2, 0), (.2, .1), (.2, 0), (.2, .1)], M('steel', '#aeb2b4', .8, wear=.5, dirt=.2))
def saw(x, y, z, a, L=2.6):
    """for two people, one at each end"""
    t = np.linspace(-L / 2, L / 2, 53); top = .20 - .10 * (t / L * 2) ** 2; vs = [(u, h, 0) for u, h in zip(t, top)] + [(u, 0 if i % 2 else -.045, 0) for i, u in enumerate(t)]; T = [q for i in range(52) for q in ([i, 53 + i, 54 + i], [i, 54 + i, i + 1])]; uv = [(p[0], p[1]) for p in vs]; m = M('steel', '#b9bcbc', .9, wear=.4, dirt=.25)
    with W.at(x, y, z, a): W.mesh(vs, T, uv, m, n=np.tile(V(0, 0, 1), (106, 1))); W.mesh(vs, np.array(T)[:, ::-1], uv, m, n=np.tile(V(0, 0, -1), (106, 1))); [W.pipe([(s * L / 2, .02, 0), (s * (L / 2 + .02), .36, 0)], .024, OAK, 7) for s in (-1, 1)]
def chain(P, s=.085):
    """links along a line"""
    P = np.array(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = int(d[-1] / (s * 1.35)); m = M('rusty', '#8d8078', .8); a = np.linspace(0, 2 * pi, 8)
    for i in range(n):
        o = np.array([np.interp((i + .5) * d[-1] / n, d, P[:, k]) for k in range(3)]); e = np.array([np.interp(min(d[-1], (i + 1) * d[-1] / n), d, P[:, k]) for k in range(3)]) - o; e /= np.linalg.norm(e) + 1e-9; h = np.cross(e, V(0, 1, 0)); h = h / (np.linalg.norm(h) + 1e-9) if np.linalg.norm(h) > .1 else V(1, 0, 0); b = np.cross(h, e); f = h if i % 2 else (b + h * .5) / 1.118; W.pipe([tuple(o + e * math.cos(t) * s + f * math.sin(t) * s * .58) for t in a], s * .20, m, 4, ends=False)
slack = lambda a, b, y, w=.6, seed=0, n=14: [(lambda t, u: (a[0] + (b[0] - a[0]) * t + u * (b[1] - a[1]) / 8, y, a[1] + (b[1] - a[1]) * t - u * (b[0] - a[0]) / 8))(i / n, w * math.sin(i / n * 9 + seed) * math.sin(i / n * pi)) for i in range(n + 1)]
# ---- the yard
def yard_floor():
    y = YC; q = np.random.RandomState(12); C = .42; gx, gz = np.arange(-11.6, 17.2, C), np.arange(-16., 16., C); X, Z = np.meshgrid(gx, gz, indexing='ij')
    out_ = np.maximum(np.maximum(-9 - X, X - 14), np.maximum(-13 - Z, Z - 13)) + .9 * n2(X, Z, .55, 3.) + .35 * n2(X, Z, 1.7, 5.); west = sm_(-9.0, -9.6, X) * (Z > -3.6) * (Z < 9.4)
    ruts = np.full(X.shape, 9.); P = [(0, -15), (.5, -9.5), (2.4, -5.), (7.5, -1.6), (12.5, 1.5)], [(-12, 3.2), (-6, 2.6), (0, .2), (6, .6), (12, 5.5)], [(2.2, -5), (.4, 0), (-3.4, 6), (-5.4, 9.6)]
    side_ = lambda L, o: [tuple(np.array(p) + o * np.array([-(e := np.subtract(L[min(i + 1, len(L) - 1)], L[max(i - 1, 0)]))[1], e[0]]) / np.linalg.norm(e)) for i, p in enumerate(L)]
    for L in P:
        for o in (-.78, .78):
            S = side_(L, o)
            for a, b in zip(S, S[1:]): ruts = np.minimum(ruts, seg_d(X + .25 * n2(X, Z, .5), Z, a, b))
    r_ = np.exp(-(ruts / .22) ** 2); lip = np.exp(-((ruts - .42) / .16) ** 2); logs = [(4, 14.2, 5), (13.2, 10.4, 4), (-2, 4, 2.6), (5, -5, 3.), (7.4, 5.4, 2.4), (-3.4, -6.6, 2.2)]; dust = np.zeros(X.shape)
    for a, b, w in logs: dust = np.maximum(dust, 1 - sm_(w * .55, w * 1.25, np.hypot(X - a, Z - b) + .9 * n2(X, Z, .8, 7.)))
    dust = dust * (1 - r_ * .8); H = .030 + .028 * n2(X, Z, .9) + .018 * n2(X, Z, 2.6, 2.) - .06 * r_ + .040 * lip + .02 * dust; pud = sm_(.18, .34, n2(X, Z, .36, 11.) + .20 * r_ - .3 * dust); H = np.where(pud > .4, .006, np.maximum(H, .008))
    g = ground(X + CP[0], Z + CP[1]); f = np.maximum(sm_(-.1, 1.5, out_) * (1 - west), 0); Yy = (y + H) * (1 - f) + np.minimum(g - .12, y - .1) * f; Yy = np.where(west > .5, y + .014 - .06 * sm_(-.3, .4, out_ - 1.4 + 0 * X), Yy)
    keep = (out_ < 1.7) & ((west < .5) | (out_ < 1.2)); tn = np.broadcast_to(rgb('#c4a184'), X.shape + (3,)) * (1 + .22 * n2(X, Z, .35, 1.) + .12 * n2(X, Z, 1.6, 4.))[..., None]; tn = mix(tn, rgb('#f0d3a8'), dust * .85); tn = mix(tn, rgb('#7d6250'), np.clip(r_ * .70 + pud * .6, 0, .85)); tn = mix(tn, rgb('#858350'), sm_(-1.2, .6, out_) * .5)
    sheet(X + CP[0], Yy, Z + CP[1], M('earth', '#ffffff', 2.6), tn, wet=np.clip(pud + r_ * .35, 0, 1), dirt=.05 + 0 * X, keep=keep)
    with W.set(solid=False):
        # what is left of a poured floor, broken to pieces
        con = M('concrete', '#dcd2bc', 3., dirt=.3)
        for i in range(4):
            for j in range(7):
                X0, Z0 = 4.4 + i * 2.5, -12.2 + j * 2.5
                if q.rand() < .34 or any(math.hypot(X0 - a, Z0 - b) < 2.1 for a, b, _ in logs): continue
                k = q.randint(5, 8); a = np.sort(q.uniform(0, 2 * pi / k * .55, k) + np.arange(k) * 2 * pi / k); r = q.uniform(1.0, 1.45, k); pts = [(np.clip(cos(t) * s * 1.3, -1.2, 1.2), np.clip(sin(t) * s * 1.3, -1.2, 1.2)) for t, s in zip(a, r)]
                with W.at(CP[0] + X0, y, CP[1] + Z0, R=yaw(q.uniform(-3, 3)) @ rot(q.uniform(-.5, .5), 0, q.uniform(-.5, .5))): W.slab(pts, -.1, .06 + q.uniform(0, .02), con.but(tint=np.clip(con.tint * q.uniform(.8, 1.08), 0, 1)), CONCD)
                W.put('grassA', CP[0] + X0 + 1.25, y + .01, CP[1] + Z0 + q.uniform(-1, 1), q.uniform(0, 360), q.uniform(.4, .8), (.8, .95, .5))
        # grass closes in from the edges
        for i in range(520):
            s = q.randint(4); u = q.uniform(-1, 1); d = abs(q.normal(0, .9)) - .5; x, z = {0: (-9.3 - d, u * 13.4), 1: (14.2 + d, u * 13.4), 2: (2.5 + u * 11.6, -13.2 - d), 3: (2.5 + u * 11.6, 13.2 + d)}[s]
            if (s == 0 and -3.4 < z < 9.4) or (s == 2 and abs(x) < 4.4): continue
            h_ = max(y - .02, float(ground(np.array([CP[0] + x]), np.array([CP[1] + z]))[0]) - .03) if d < 0 else float(ground(np.array([CP[0] + x]), np.array([CP[1] + z]))[0]) - .03; W.put(q.choice(['grassA', 'grassA', 'weed', 'grassB']), CP[0] + x, h_, CP[1] + z, q.uniform(0, 360), q.uniform(.6, 1.7), np.array([.75, .95, .45]) * q.uniform(.8, 1.1))
        for a, b, w in logs:
            for i in range(int(w * 5)): t = q.uniform(0, 6.28); d = w * q.uniform(.55, 1.25); x, z = a + cos(t) * d, b + sin(t) * d; W.put(q.choice(['chips', 'curls', 'barkbit', 'dust']), CP[0] + x, y + .035, CP[1] + z, q.uniform(0, 360), q.uniform(.7, 1.4)) if -9 < x < 14 and -13 < z < 13 else None
        [heap2(CP[0] + x, y + .055, CP[1] + z, r, h, i) for i, (x, z, r, h) in enumerate(((1.2, 12.0, 1.5, .55), (6.8, 12.3, 1.1, .38), (-4.4, 5.6, .9, .25), (6.9, -6.7, .9, .26), (11.6, 8.0, 1.2, .42), (-5.0, -7.8, .7, .2)))]
        # the tools of the day, and what holds the logs
        axe(CP[0] - 1.7, y + .92, CP[1] + 4.2, 30); axe(CP[0] + 5.4, y + 1.02, CP[1] - 5.3, 200); saw(CP[0] + 7.4, y + .86, CP[1] + 5.4, 24); axe(CP[0] - 3.3, y + .80, CP[1] - 6.4, 110)
        chain(slack((CP[0] + 9.2, CP[1] + 12.6), (CP[0] + 1.6, CP[1] + 9.4), y + .07, 1.6, 1)); chain(slack((CP[0] - 8.2, CP[1] - 8.6), (CP[0] - 5.2, CP[1] - 11.6), y + .07, .9, 3)); [W.pipe(slack(a, b, y + .055, w, i), .028, M('plain', c, .4), 6) for i, (a, b, w, c) in enumerate((((CP[0] - 9, CP[1] - 4), (CP[0] + 12.2, CP[1] - 7.6), 1.6, '#1d1f22'), ((CP[0] - 8.6, CP[1] + 11), (CP[0] + 15, CP[1] + 1.6), 1.2, '#c9682a')))]
        for x, z, a, c in ((10.4, -7.0, 10, '#b8402c'), (10.9, -6.8, 40, '#b8402c'), (-7.8, 9.6, 70, '#5a6a3c')):
            with W.at(CP[0] + x, y + .03, CP[1] + z, a): m = M('panel', c, .9, wear=.6, dirt=.3); W.box((0, 0, 0), (.40, .46, .18), m, bevel=.03); W.pipe([(-.13, .46, 0), (-.11, .55, 0), (.05, .55, 0), (.07, .46, 0)], .016, m, 6); W.lathe((.14, .46, 0), [(.03, 0), (.03, .05), (.02, .07), (0, .07)], IRN, 8)
        [W.put('barrel2', CP[0] + x, y, CP[1] + z, a, 1.) for x, z, a in ((-8.2, -11.8, 0), (-7.3, -12.2, 60), (13.2, -7.4, 20))]
        for x, z, a in ((-8, -5.4, 0), (12.4, 7.0, 80)): [W.beam((CP[0] + x - .9, y + .09 + k * .13, CP[1] + z + (i - 1.5) * .26), (CP[0] + x + .9, y + .09 + k * .13, CP[1] + z + (i - 1.5) * .26), .22, .11, OAK.but(tint=np.clip(OAK.tint * q.uniform(.8, 1.15), 0, 1))) for k in range(3) for i in range(4) if k < 2 or i < 3]
_cont3 = container
def container(x, y, z, a=0, c='#d94a35', L=6., H=2.5, logo=False, **k):
    """lettering of its owner on both sides, dirt that climbs from the ground, rust that runs from the roof"""
    _cont3(x, y, z, a, c, L, H, logo, **k)
    if W.low: return
    q = np.random.RandomState(int(abs(x * 5 + z * 9))); D = 2.44 / 2
    with W.at(x, y, z, a), W.set(solid=False):
        for s in (0, 180):
            with W.at(0, 0, 0, s):
                if not logo: text2('STOWE', (.2, H * .56, D + .012), .92, M('paintwood', '#e6dcc6', 2.6, wear=.8, dirt=.3), 0, .012)
                for _ in range(7): X = q.uniform(-L / 2 + .35, L / 2 - .35); h_ = q.uniform(.7, 1.7); stain('rust', X, H - .15 - h_ / 2, q.uniform(.3, .9), h_, D + .008, q.rand() < .5)
                for X in np.arange(-L / 2 + .5, L / 2 - .2, .9): stain('moss' if q.rand() < .35 else 'oil', X, .30, 1.2, q.uniform(.4, .8), D + .010, q.rand() < .5, '#8a6a4c')
# ---- the great disc
GRAIN = M('endgrain', '#ffffff', 1.)
def disc_top(c, y, R):
    q = np.random.RandomState(17); nr, na = 62, 168; r = np.r_[.02, np.linspace(.35, R, nr)]; a = np.linspace(0, 2 * pi, na + 1); R_, A = np.meshgrid(r, a, indexing='ij'); X, Z = c[0] + np.sin(A) * R_, c[1] + np.cos(A) * R_; S = 3.2
    tone = 1 + .13 * n2(R_ * 1.7, 0 * A, 1., 1.) + .10 * n2(X, Z, .22, 4.) + .07 * n2(X, Z, .9, 6.); heart = 1 - sm_(3.6, 6.4, R_ + .5 * n2(X, Z, .5, 2.)); rimd = sm_(R - 1.7, R - .5, R_ + .3 * n2(X, Z, .8)); old = sm_(.02, .34, n2(X, Z, .16, 9.) + .10 * n2(X, Z, .7, 3.)); kerf = .5 + .5 * np.sin((X * .82 + Z * .57) * 5.2 + n2(X, Z, .2) * 2)
    t = np.broadcast_to(rgb('#d9ab78'), X.shape + (3,)) * tone[..., None]; t = mix(t, rgb('#b4764a'), heart * .75); t = mix(t, rgb('#a39a88'), old * .62); t = mix(t, rgb('#6e4c34'), rimd * .8); t = mix(t, rgb('#7d8148'), rimd * sm_(-.1, .3, n2(X, Z, .35, 8.)) * .8); t = t * (.93 + .09 * kerf)[..., None]; H = y + .010 + .012 * (n2(X, Z, .5, 5.) + 1) * .5 + .010 * kerf
    # the pattern goes round: as many tiles to a circle as fit, changed where a line hides it
    for i0 in range(0, nr, 6):
        i1 = min(nr, i0 + 6); k = max(1, round(2 * pi * (r[i0] + r[i1]) / 2 / S)); s = slice(i0, i1 + 1); sheet(X[s], H[s], Z[s], GRAIN, t[s], uv=np.stack([R_[s] / 2.6, A[s] / (2 * pi) * k + i0 * .37], -1), dirt=.05 + .3 * old[s])
    G_ = lambda t_, u: (c[0] + sin(t_) * u, c[1] + cos(t_) * u); dk = M('plain', '#1d120b', 1)
    def split(t0, u0, u1, w, wig=.10, seed=0):
        p = np.random.RandomState(seed); n = max(4, int((u1 - u0) / .5)); u = np.linspace(u0, u1, n + 1); t_ = t0 + np.cumsum(p.normal(0, wig, n + 1) / np.maximum(u, 1.2)) ; ww = w * np.sin(np.linspace(.12, pi - .02, n + 1)) ** .7 * p.uniform(.6, 1.2, n + 1); L_, R2 = [], []
        for k in range(n + 1): x, z = G_(t_[k], u[k]); s = V(cos(t_[k]), 0, -sin(t_[k])); L_.append(V(x, y + .036, z) - s * ww[k]); R2.append(V(x, y + .036, z) + s * ww[k])
        T = [e for k in range(n) for e in ([2 * k, 2 * k + 1, 2 * k + 3], [2 * k, 2 * k + 3, 2 * k + 2])]; v = [e for p_ in zip(L_, R2) for e in p_]
        for m_, g, dy in ((M('plain', '#7a4c2c', 1), 1.55, -.004), (dk, 1., .0)): vv = [(a_ + b_) / 2 + (a_ - b_) / 2 * g * s_ + V(0, dy, 0) for a_, b_ in zip(L_, R2) for s_ in (1, -1)]; TT = np.array(T); f = np.cross(vv[1] - vv[0], vv[3] - vv[0])[1]; W.mesh(vv, TT if f > 0 else TT[:, ::-1], [(0, 0)] * len(vv), m_, n=np.tile(V(0, 1, 0), (len(vv), 1)))
    with W.set(solid=False):
        for i in range(9): split(i * .698 + q.uniform(-.2, .2), .15, q.uniform(4.5, 11.5), q.uniform(.05, .13), .10, 40 + i)
        for i in range(30): u = q.uniform(4, 13); split(q.uniform(0, 6.28), u, u + q.uniform(1.2, 4), q.uniform(.015, .04), .06, 80 + i)
        for i in range(16): split(q.uniform(0, 6.28), R - q.uniform(1.4, 3.4), R - .1, q.uniform(.03, .09), .08, 120 + i)
        for a_, o in ((.6, -5.2), (.63, 4.1), (.58, 10.4)):       # where the saw was put in again
            d = V(cos(a_), 0, -sin(a_)); s = V(d[2], 0, -d[0]); h_ = math.sqrt(R * R - o * o) * .97; P0, P1 = V(c[0], y + .034, c[1]) + s * o - d * h_, V(c[0], y + .034, c[1]) + s * o + d * h_; n = 24; pts = [P0 + (P1 - P0) * k / n + s * .05 * math.sin(k * 1.7) for k in range(n + 1)]; [W.beam(tuple(p - V(0, .018, 0)), tuple(e - V(0, .018, 0)), .05, .02, M('plain', '#8a5c36', 1), bevel=0) for p, e in zip(pts, pts[1:]) if q.rand() < .8]
        for i in range(46): t = q.uniform(0, 6.28); u = R - abs(q.normal(0, 1.3)) - .2; x, z = G_(t, u); flat('moss', x, y + .036 + i * .0004, z, q.uniform(.8, 2.2), q.uniform(.6, 1.6), q.uniform(0, 360))
        for i in range(130): t = q.uniform(0, 6.28); u = R - abs(q.normal(0, .8)) - .25; x, z = G_(t, u); W.put(q.choice(['grassA', 'weed', 'toad', 'fern', 'grassB'], p=[.4, .25, .1, .12, .13]), x, y + .02, z, q.uniform(0, 360), q.uniform(.4, 1.), (.8, 1., .55))
        for i in range(26):       # where somebody worked: sawdust, chips and curls together
            t, u = q.uniform(0, 6.28), R * q.uniform(.25, .96); x, z = G_(t, u); W.put('dust', x, y + .034, z, q.uniform(0, 360), q.uniform(.5, 1.7))
            for _ in range(q.randint(1, 4)): W.put(q.choice(['chips', 'curls']), x + q.normal(0, .5), y + .035, z + q.normal(0, .5), q.uniform(0, 360), q.uniform(.7, 1.3))
        for i in range(60): t = q.uniform(0, 6.28); u = R * q.uniform(.2, .97); x, z = G_(t, u); W.put(q.choice(['curls', 'fallen', 'barkbit', 'chips']), x, y + .035, z, q.uniform(0, 360), q.uniform(.7, 1.5))
        for i in range(20):      # resin, still soft
            t = q.uniform(0, 6.28); x, z = G_(t, R - q.uniform(.4, 1.6)); s = q.uniform(.10, .30); W.blob((x, y + .02, z), (s, s * .22, s * q.uniform(.6, 1.2)), M('plain', q.choice(['#d9801c', '#c4641a', '#e8a63a']), 1, .06, wet=.9), i, .2, 2., 8)
        for i, (t, u) in enumerate(((.35, 15.9), (2.4, 15.7), (3.5, 16.0), (5.2, 15.8))): x, z = G_(t, u); heap2(x, y + .045, z, 1.3 - i * .15, .42, i)
        rope = M('wicker', '#c9a76c', .35)
        for t, k in ((.62, 6), (3.9, 4)): x, z = G_(t, 15.7); W.pipe([(x + cos(f) * (.52 - .006 * f), y + .06 + .075 * f / 6.28, z + sin(f) * (.52 - .006 * f)) for f in np.linspace(0, 6.283 * k, 15 * k)], .05, rope, 7)
        x, z = G_(1.55, 15.6); axe(x, y + .02, z, 40); x, z = G_(1.75, 15.9); axe(x, y + .04, z, 200, False); x, z = G_(4.6, 15.5); saw(x, y + .06, z, 20, 3.2); x, z = G_(2.9, 15.7); [W.box((x + i * .24, y + .02, z + (i % 2) * .12), (.10, .30 - .05 * i, .16), M('rusty', '#8d8078', .8), bevel=.01) for i in range(4)]
        chain(slack(G_(.9, 16.2), G_(1.35, 14.8), y + .07, .9, 2)); W.put('barrel2', *(lambda p: (p[0], y, p[1]))(G_(4.3, 16.1)), 0, 1.)
# ---- bark one can put a hand into
def relief(c, rad, y0, y1, tint='#b08d68', w=.80, h=2.5, deep=.17, da=.20, dy=.34, seed=0):
    r0 = float(rad(0., y0)); na, ny = int(2 * pi * r0 / da), int((y1 - y0) / dy); a = np.linspace(0, 2 * pi, na + 1); y = np.linspace(y0, y1, ny + 1); A, Y_ = np.meshgrid(a, y); k = max(5, int(2 * pi * r0 / w)); q = np.random.RandomState(seed); J = q.uniform(0, 1, (400, k, 2))
    U = A / (2 * pi) * k + .30 * np.sin(Y_ * 1.1 + 3 * np.sin(A * 2)) * .8; V_ = Y_ / h + 40; f1 = np.full(A.shape, 9.); f2 = f1.copy(); i0, j0 = np.floor(U).astype(int), np.floor(V_).astype(int)
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1): jj = (j0 + dj) % 400; ii = (i0 + di) % k; p = J[jj, ii]; d = np.hypot(U - i0 - di - .5 - (p[..., 0] - .5) * .7, (V_ - j0 - dj - .5 - (p[..., 1] - .5) * .9) * 1.0); f2 = np.where(d < f1, f1, np.minimum(f2, d)); f1 = np.minimum(f1, d)
    e = sm_(.02, .42, f2 - f1); R_ = rad(A, Y_) + .03 + deep * e * sm_(0, 1.5, y1 - Y_); P = np.stack([c[0] + np.sin(A) * R_, Y_, c[1] + np.cos(A) * R_], -1); du, dv = np.gradient(P, axis=1), np.gradient(P, axis=0); N = np.cross(dv, du); N *= np.sign((N * np.stack([np.sin(A), 0 * A, np.cos(A)], -1)).sum(-1, keepdims=True)); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
    b = na + 1; i, j = [v.ravel() for v in np.meshgrid(np.arange(ny), np.arange(na), indexing='ij')]; T = np.r_[np.c_[i * b + j, i * b + j + 1, (i + 1) * b + j + 1], np.c_[i * b + j, (i + 1) * b + j + 1, (i + 1) * b + j]]; t = rgb(tint) * (.42 + .68 * e + .10 * n2(A * r0, Y_, .7))[..., None]; t = mix(t, rgb('#7f8450'), .55 * sm_(.12, .4, n2(A * r0, Y_, .33, 7.)) * e)
    W.mesh(P.reshape(-1, 3), T, np.stack([A * r0, Y_], -1).reshape(-1, 2), M(NAMES_[BARK.layer], '#ffffff', 3.4), n=N.reshape(-1, 3), tint=np.clip(t.reshape(-1, 3), 0, 1), solid=False)
    return lambda a_, y_: float(rad(a_, y_)) + deep * .6
_bole3 = bole
def bole(x, z, r, h, y0=-5., seed=0, *a, **k):
    rad = _bole3(x, z, r, h, y0, seed, *a, **k); far_ = r >= 2.4 and 25 <= h <= 100 and math.hypot(x, z - 67) < 75; near_ = {(MK[0], MK[1]): (YD - .3, YD + 17), (T1[0], T1[1]): (2.6, YD + 10), (-15, 80): (0., 15), (17, 84): (0., 15)}.get((x, z), (-1.5, 26.) if far_ else None)
    if W.low or not near_: return rad
    q = np.random.RandomState(seed + 5); rough_ = near_ == (-1.5, 26.); f = relief((x, z), rad, *near_, seed=seed, **(dict(da=.27, dy=.5, w=1.1, h=3.2, deep=.24) if rough_ else {}))
    with W.set(solid=False):
        for i in range(9 if near_[0] > 5 else 6):        # brackets, in families
            t, yy = q.uniform(0, 6.28), q.uniform(near_[0] + 2.2, near_[1] - 4); [small_shelf(x + sin(t + j * .13) * (f(t, yy) - .02), yy + j * .42, z + cos(t + j * .13) * (f(t, yy) - .02), q.uniform(.30, .72)) for j in range(q.randint(3, 7))]
        for s_ in range(5):              # ivy, over the new bark
            a0, yy = q.uniform(0, 6.28), near_[0] + .2; end = near_[0] + q.uniform(5, 14)
            while yy < end:
                for _ in range(3): lean = q.uniform(-.5, .5); t = a0 + q.uniform(-.24, .24) * 4 / r; o = V(sin(t), 0, cos(t)); u = f(t, yy) + .16; card('ivy', (x + o[0] * u, yy + q.uniform(.4, 1.6), z + o[2] * u), (o[0] * .08 + cos(t) * lean, -1, o[2] * .08 - sin(t) * lean), (cos(t), lean, -sin(t)), q.uniform(.7, 1.8), q.uniform(.4, .9), tuple(o + V(0, .5, 0)), .12, (.95, 1., .78), .85, .06)
                yy += .9; a0 += q.uniform(-.12, .12)
        if (x, z) == MK:         # its roots go through the deck
            for i in range(12): t = math.radians(90 - (44 + i // 2 * 60 + (i % 2 * 2 - 1) * q.uniform(8, 12))); L = q.uniform(1.2, 2.1); s = (1 - i % 2 * 2) * q.uniform(-.05, .12); g = lambda u, v, d=0.: (x + sin(t + d) * u, YD + v, z + cos(t + d) * u); r1 = float(rad(t, YD)); limb([g(r1 - .75, 2.9), g(r1 - .22, 1.6), g(r1 + .12, .62), g(r1 + L * .5, .14, s * .4), g(r1 + L, -.14, s)], .42, .10, BARK, 11, solid=False)   # between the benches
    return rad
def yard_deck():
    """the planks before the yard, each its own, and the mud that boots carry over them"""
    if W.low: return
    y = YC; q = np.random.RandomState(33); x0, x1, z0, z1 = CP[0] - 21, CP[0] - 9.6, CP[1] - 3, CP[1] + 9; X = x0
    with W.set(solid=False):
        while X < x1 - .05:
            w = min(q.uniform(.30, .44), x1 - X); Z = z0 - q.uniform(0, .12); e = (X + w / 2 - x0) / (x1 - x0); g = sm_(.35, 1., e)
            while Z < z1 - .3:
                L = min(q.uniform(2.2, 4.6), z1 + q.uniform(0, .12) - Z); mid = math.exp(-((Z + L / 2 - (z0 + z1) / 2) / 3.4) ** 2); t = np.clip(rgb(q.choice(['#cda27a', '#b98d66', '#c29a78', '#a98a6c'])) * q.uniform(.80, 1.08) * (1 - .30 * g * mid) + rgb('#8f8a80') * .16, 0, 1)
                W.box((X + w / 2, y - .10 + q.uniform(-.004, .010), Z + L / 2), (w - .018, .10, L - .016), M('planks', t, 1.5, wear=.3, dirt=float(np.clip(.16 + .34 * g * mid + q.uniform(-.08, .1), 0, .6)), wet=float(.45 * g * mid * q.uniform(.3, 1.))), R=rot(q.uniform(-.12, .12), q.uniform(-.25, .25), 0), bevel=.010, skip='y'); [W.lathe((X + w / 2 + s_ * w * .28, y + .006, k), [(.013, 0), (0, .003)], IRN, 6) for s_ in (-1, 1) for k in (Z + .10, Z + L - .10)]; Z += L
            X += w
        mud = lambda x, z, r, a, st, c, wt, up: W.mesh([(x, y + up + .012, z)] + [(x + (cos(a) * sin(k) * st + sin(a) * cos(k)) * r * h, y + up, z + (-sin(a) * sin(k) * st + cos(a) * cos(k)) * r * h) for k, h in zip(np.linspace(0, 2 * pi, 15)[:-1], 1 + q.uniform(-.28, .28, 14))], [[0, 1 + e, 1 + (e + 1) % 14] for e in range(14)], [(0, 0)] + [(sin(k) * r, cos(k) * r) for k in np.linspace(0, 2 * pi, 15)[:-1]], M('earth', c, 2., wet=wt), n=np.tile(V(0, 1, 0), (15, 1)))
        for i in range(34): u = abs(q.normal(0, 1.1)); mud(x1 - u, q.uniform(z0 + .6, z1 - .6), q.uniform(.10, .50) / (1 + u * .4), q.uniform(0, 6), q.uniform(.6, 1.5), '#8a6c54', q.uniform(.2, .8), .014 + i * .0003)
        for (ax, az), (bx_, bz) in (((x1, -5.2 + 4.), (x0 + 1, 2.0)), ((x1, 1.4), (x0 + 2, -1.)), ((x0 + 3, 4.0), (x1, 1.2)), ((x1, 3.4), (x0 + 5, 4.4))):        # boots, fainter with every step
            L = math.hypot(bx_ - ax, bz - az); a = math.atan2(bx_ - ax, bz - az); n = int(L / .55)
            for i in range(n):
                f = i / n if ax == x1 else 1 - i / n; s_ = (-1) ** i * .13; x, z = ax + (bx_ - ax) * i / n + cos(a) * s_, az + (bz - az) * i / n - sin(a) * s_; c = rgb('#6d5140') * (1 - f) + rgb('#a58a70') * f
                [mud(x + sin(a) * d, z + cos(a) * d, r * (1 - .25 * f), a, .72, c, .5 * (1 - f), .016) for d, r in ((.07, .085), (-.10, .058))]
# ---- decks people have walked on for years
def worn(X, Z, y):
    """0 fresh .. 1 gray"""
    d = np.full(np.shape(X), 9.)
    for a, b in zip(ROUTE_, ROUTE_[1:]): d = np.minimum(d, seg_d(X, Z, a, b))
    return np.clip(np.exp(-(d / 2.1) ** 2) * .85 + .35 * n2(X, Z, .22, 3.) + .15, 0, 1)
ROUTE_ = [(27, -14), (24, -17.5), (24.5, -33), (34, -39), (45, -36), (49, -27), (46, -16), (36, -12), (27, -14)]
def board_tint(q, base, x, z, y, rim):
    g = float(worn(np.array([x]), np.array([z]), y)[0]); u = q.rand(); t = base * q.uniform(.78, 1.10) * np.array([1, q.uniform(.95, 1.03), q.uniform(.90, 1.06)])
    if u < .05: return np.clip(rgb('#ecc692') * q.uniform(.92, 1.06), 0, 1)
    t = t * (1 - g * .72) + rgb('#a59c8e') * q.uniform(.80, 1.12) * g * .72
    if u > .93: t = t * .62
    return np.clip(t * (1 - rim * .5) + rgb('#77803f') * rim * .5, 0, 1)
