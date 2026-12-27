"""The harbor front: fish hall, chandler's shop, cafe, boatyard, the old ferry, piers, the mole with its light. Run inside vast.py.
What is seen is not solid here, what is solid is plain and unseen (hard, pierced). Ground at G, the sea at 0; x to the sea, z to the south.
The square at the foot of the stairs (x -57 to -30, z 13 to 31) stays open: from up there one sees straight through to the masts."""
G = 3.2
if 'text2' not in globals(): exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'letters.py')).read(), 'letters.py', 'exec'))
BRK, IRG, TEAK, TAN, WHTP = M('brick', '#c08a6c', 1.3, wear=.3, dirt=.15), M('panel', '#2d5f58', 1.8, wear=.4, dirt=.1), M('planks', '#b07c4e', 1.5, wear=.35), M('canvas', '#a8553a', 1.4, dirt=.2), M('paintwood', '#ede4cf', 1.6, wear=.35)
def hard(x0, z0, x1, z1, y0, y1, m=CONC):
    """a plain box that is only felt"""
    with W.set(show=False, solid=True): W.box(((x0 + x1) / 2, y0, (z0 + z1) / 2), (abs(x1 - x0), y1 - y0, abs(z1 - z0)), m, bevel=0)
def slim(c, size, m, **k): W.box(c, size, m, bevel=0, **k)
def rimmed(k, e=.22):
    """every flat piece made since number k gets a ring of points a hand inside its edge. The light is kept in points: with points only at the corners, which hide behind sills and corner stones, a whole wall goes dark"""
    for p in W.P[k:]:
        if len(p['v']) != 6 or not p['show']: continue
        c = [0, 1, 2, 5]; v = p['v'][c]; a, b = v[1] - v[0], v[3] - v[0]; A, B = np.linalg.norm(a), np.linalg.norm(b)
        if min(A, B) < e * 2.5 or abs(a @ b) > .01 * A * B or np.linalg.norm(v[0] + a + b - v[2]) > .01: continue
        f, g = e / A, e / B; w = lambda q: np.concatenate([q, [q[0] * (1 - i) * (1 - j) + q[1] * i * (1 - j) + q[2] * i * j + q[3] * (1 - i) * j for i, j in ((f, g), (1 - f, g), (1 - f, 1 - g), (f, 1 - g))]])
        p.update({n: w(p[n][c]) for n in ('v', 'n', 'uv', 'tint')}, code=np.full(8, p['code'][0]), t=np.array([[4, 5, 6], [4, 6, 7]] + [q for i in range(4) for j in ((i + 1) % 4,) for q in ([i, j, 4 + j], [i, 4 + j, 4 + i])]))
def pierced(x0, z0, x1, z1, y, h, t, out, ins=None, holes=(), foot=0.):
    """a wall with two faces and real openings. Its outer face is to the right as one walks from the first point to the second"""
    L = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(-(z1 - z0), x1 - x0))
    with W.at((x0 + x1) / 2, y, (z0 + z1) / 2, a):
        with W.set(solid=False):
            k_ = len(W.P); wall(L, h, holes, out, t / 2, t, None, y0=-foot); W.quad((-L / 2, h, t / 2), (L / 2, h, t / 2), (L / 2, h, -t / 2), (-L / 2, h, -t / 2), out)
            with W.at(0, 0, 0, 180): wall(L, h, [(-r_, -l, b, e, k) for l, r_, b, e, k in holes], ins or out, t / 2, .002)
            rimmed(k_)
            for s in (-1, 1):
                with W.at(s * L / 2, 0, 0, s * 90): W.quad((-t / 2, -foot, 0), (t / 2, -foot, 0), (t / 2, h, 0), (-t / 2, h, 0), out)
        X = sorted({-L / 2, L / 2, *[v for q_ in holes for v in q_[:2]]})
        for l, r_ in zip(X, X[1:]):
            y0 = -foot
            for b, e in sorted((q_[2], q_[3]) for q_ in holes if q_[0] < (l + r_) / 2 < q_[1]) + [(h, h)]: b > y0 + .01 and hard(l, -t / 2, r_, t / 2, y0, b, out); y0 = e
def courses(P, rows, width, m, tw=.3, bulge=.075, seed=0, lap=1.2, pal=None, flatf=False):
    """a roof in rows of tiles that lie one over the other, for hundreds of triangles instead of ten thousand. As tiled() in town.py"""
    s = np.random.RandomState(seed); rows = max(3, int(rows * .62)); k = 20 if flatf else 3
    for j in range(rows):
        e = np.linspace(0, 1, k + 1); A, B = P(e, np.full(k + 1, j / rows)), P(e, np.full(k + 1, min(1, (j + 1.05) / rows))); w = width(j / rows)
        for i in range(k):
            a, b, c, d = A[i], A[i + 1], B[i + 1], B[i]; n = np.cross(b - a, (d + c) / 2 - (a + b) / 2); n = n / (np.linalg.norm(n) + 1e-9) * .085; f = m.but(tint=np.clip(m.tint * s.uniform(.84, 1.08), 0, 1)); u = i / k * w; v = w / k; g = np.linalg.norm(d - a)
            W.quad(a + n, b + n, c, d, f, uv=[[u, 0], [u + v, 0], [u + v, g], [u, g]]); W.quad(a, b, b + n, a + n, f, uv=[[u, 0], [u + v, 0], [u + v, .1], [u, .1]])
def awn(w, y, d, c, drop=.55):
    """an awning of cloth on the wall at z 0"""
    m = CLOTH(c); P = [(0, y), (d * .5, y - drop * .5 - .07), (d, y - drop)]
    for (z0, y0), (z1, y1) in zip(P, P[1:]): W.quad((-w / 2, y1, z1), (w / 2, y1, z1), (w / 2, y0, z0), (-w / 2, y0, z0), m); W.quad((w / 2, y1 - .01, z1), (-w / 2, y1 - .01, z1), (-w / 2, y0 - .01, z0), (w / 2, y0 - .01, z0), m.but(tint=m.tint * .8))
    with W.set(flex=.12): W.quad((-w / 2, y - drop - .24, d), (w / 2, y - drop - .24, d), (w / 2, y - drop, d), (-w / 2, y - drop, d), m)
    [W.beam((s * (w / 2 - .05), y - drop, d - .03), (s * (w / 2 - .05), y - drop - .35, .02), .03, .03, IRN, bevel=0) for s in (-1, 1)]
def rails(pts, y, h=.95, m=None, gap=1.7, every=True):
    """posts and two bars along (x, z), light to draw"""
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / gap))
        with W.set(solid=False): [slim((x0 + (x1 - x0) * i / n, y, z0 + (z1 - z0) * i / n), (.07, h, .07), m or WHTP, skip='y') for i in range(n + 1)]; W.beam((x0, y + h, z0), (x1, y + h, z1), .09, .06, TEAK, bevel=0); W.beam((x0, y + h * .5, z0), (x1, y + h * .5, z1), .04, .04, m or WHTP, bevel=0)
        with W.set(show=False, solid=True): W.beam((x0, y + h / 2, z0), (x1, y + h / 2, z1), .08, h, WOOD, bevel=0)
def treads(x, y, z, a, w, rise, n, run):
    """open wooden stairs, rising along +z"""
    with W.at(x, y, z, a):
        for i in range(n): h = rise * (i + 1) / n; slim((0, h - .07, run * (i + .5)), (w, .07, run + .05), OAK, solid=False); hard(-w / 2, run * i, w / 2, run * (i + 1) + .02, max(0, h - .7), h, WOOD)
        [W.beam((s * (w / 2 - .03), -.05, 0), (s * (w / 2 - .03), rise - .12, run * n), .07, .3, OAKD, bevel=0, solid=False) for s in (-1, 1)]
def hull(L, B, D, sheer, m, low=None, deck=None, n=12, stern=.78, side=.0):
    """a ship's hull from its keel at y 0 up, bow towards +z. side: how far the planks go on above the deck"""
    T = np.linspace(0, 1, n); w = B / 2 * np.maximum(0, 1 - T ** 3.4) ** .75 * (stern + (1 - stern) * np.minimum(1, T / .3)); w[-1] = .03; top = D + sheer * np.maximum(0, T * 1.6 - .6) ** 2 + sheer * .25 * np.maximum(0, .25 - T) * 4; keel = D * .55 * T ** 7; Z = (T - .5) * L + .06 * L * T ** 5
    rows = [(0., 0.), (.62, .10), (.90, .42), (1., 1.)]; pt = lambda i, f, g, s: (s * w[i] * f, keel[i] + (top[i] - keel[i]) * g, Z[i] - (1 - g) * .05 * L * T[i] ** 4)
    for s in (-1, 1):
        for k, ((f0, g0), (f1, g1)) in enumerate(zip(rows, rows[1:])):
            v = np.array([pt(i, f, g, s) for f, g in ((f0, g0), (f1, g1)) for i in range(n)]); t = [q_ for i in range(n - 1) for q_ in ([i, i + 1, n + i + 1], [i, n + i + 1, n + i])]; t = np.array(t)[:, ::-1] if s > 0 else np.array(t); N = np.zeros_like(v); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); [np.add.at(N, t[:, c], f) for c in range(3)]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
            if N[0][0] * s < 0: t, N = t[:, ::-1], -N
            W.mesh(v, t, [(p[2], p[1]) for p in v], (low or m) if k < 2 else m, n=N)
    P = [pt(0, f, g, s) for s, R_ in ((-1, rows[::-1]), (1, rows)) for f, g in R_]; W.mesh(P, [[0, i + 1, i] for i in range(1, len(P) - 1)], [(p[0], p[1]) for p in P], m)
    for i in range(n - 1):
        y0, y1 = top[i] - side, top[i + 1] - side; W.quad((-w[i], y0, Z[i]), (-w[i + 1], y1, Z[i + 1]), (w[i + 1], y1, Z[i + 1]), (w[i], y0, Z[i]), deck or TEAK, uv=[(-w[i], Z[i]), (-w[i + 1], Z[i + 1]), (w[i + 1], Z[i + 1]), (w[i], Z[i])])
        for s in (-1, 1):
            W.beam((s * w[i], top[i], Z[i]), (s * w[i + 1], top[i + 1], Z[i + 1]), .12, .10, TEAK, bevel=0)
            if side: p = [(s * w[i], y0, Z[i]), (s * w[i + 1], y1, Z[i + 1]), (s * w[i + 1], top[i + 1], Z[i + 1]), (s * w[i], top[i], Z[i])]; W.quad(*(p if s > 0 else [p[1], p[0], p[3], p[2]]), WHTP)
    return Z, w, top
# ---------------------------------------------------------------- things that stand here more than once
def fr_lamp(w): w.lathe((0, 0, 0), [(.24, 0), (.22, .12), (.12, .40), (.075, .6), (.055, 3.9)], IRG, 8); w.pipe([(0, 3.8, 0), (0, 4.2, .10), (0, 4.28, .34), (0, 4.1, .5)], .03, IRG, 5); w.lathe((0, 3.72, .5), [(.24, .08), (.21, .14), (.05, .34), (0, .38)], IRG, 9); w.lathe((0, 3.62, .5), [(0, 0), (.13, .08), (.16, .20)], M('plain', '#ffd596', 1, .55), 8)
def fr_post(w): w.lathe((0, 0, 0), [(.30, 0), (.18, .10), (.15, .34), (.26, .46), (.24, .56), (0, .62)], M('rusty', '#2f3336', 1.), 10)
def fr_pile(w): w.cyl((0, -8, 0), .19, 8.6, OAKD, 8, bevel=0)
def fr_cat(w):
    m = M('canvas', '#ffffff', .4); w.blob((0, .12, 0), (.24, .13, .18), m, 2, .06, 1, 10); w.blob((.17, .19, .10), (.09, .08, .085), m, 1, .04, 1, 8); [w.mesh([(.17 + s * .05, .25, .08), (.17 + s * .05, .25, .13), (.17 + s * .06, .33, .10), (.17 + s * .02, .26, .10)], [[0, 1, 2], [1, 0, 2], [0, 3, 2], [3, 0, 2]], [(0, 0)] * 4, m) for s in (-1, 1)]
    w.low or w.pipe([(-.20, .07, .06), (-.10, .06, .20), (.06, .05, .22), (.18, .06, .20)], [.035, .035, .03, .02], m, 5)
def fr_gull(w): m = M('plain', '#f2efe8', 1); w.blob((0, .24, 0), (.10, .10, .20), m, 1, .04, 1, 8); w.blob((0, .38, .15), (.065, .065, .07), m, 1, .02, 1, 7); w.lathe((0, .37, .20), [(.025, 0), (.018, .07), (0, .10)], M('plain', '#e2952c', 1), 7, R=rot(90)); w.blob((0, .29, -.05), (.11, .06, .19), M('plain', '#8f989f', 1), 1, .04, 1, 8); [slim((s * .04, 0, 0), (.015, .16, .015), M('plain', '#e2952c', 1)) for s in (-1, 1)]
def fr_dory(c): return lambda w: (hull(3.7, 1.45, .62, .22, M('paintwood', c, 1.2, wear=.4), None, TEAK, 7, .75, .34), [slim((0, .34, z), (1.15, .05, .24), OAK) for z in (-.7, .35)])
def fr_smack(c): return lambda w: (hull(7.4, 2.7, 1.55, .7, M('paintwood', c, 1.6, wear=.4), M('paintwood', '#7a3427', 1.6, wear=.4), TEAK, 9, .8, .4), slim((0, 1.15, -1.2), (1.5, 1.75, 1.7), WHTP), slim((0, 2.9, -1.2), (1.8, .10, 2.1), M('paintwood', c, 1.4)), glass(0, 1.95, 1.2, .6, -.34, True), [w.quad(*[(s * .76, y, z) for y, z in ((1.95, -1.9), (1.95, -.5), (2.55, -.5), (2.55, -1.9))][::-s], M('plain', '#33505c', 1)) for s in (-1, 1)], w.cyl((0, 1.15, .9), .06, 4.2, OAKD, 7, .035), w.beam((0, 2., .95), (0, 3.4, 2.9), .05, .05, OAKD), slim((0, 1.15, 1.9), (.9, .35, .7), M('planks', '#8fa39a', 1.)), w.pipe([(0, 5.2, .9), (0, 2.45, 3.6)], .012, IRN, 3, ends=False), w.pipe([(0, 5.2, .9), (0, 3., -2.2)], .012, IRN, 3, ends=False))
def fr_pot(w): m = M('planks', '#a78a62', .6, wear=.4); slim((0, 0, 0), (.86, .05, .5), m); A = np.linspace(0, math.pi, 6); [w.pipe([(X, .03 + math.sin(t) * .40, math.cos(t) * .24) for t in A], .016, m, 3, ends=False) for X in (-.42, 0, .42)]; [w.beam((-.43, .03 + math.sin(t) * .41, math.cos(t) * .245), (.43, .03 + math.sin(t) * .41, math.cos(t) * .245), .04, .014, m, bevel=0) for t in A[1:-1]]
def fr_rock(w): w.blob((0, 0, 0), (1., .75, 1.1), M('rock', '#e0ccb2', 3.), 4, .34, 1.4, 11)
def fr_crate(w): _slat(w); w.box((0, .05, 0), (.58, .10, .38), M('plain', '#d9e6ea', .3), bevel=0)
def fr_fish(w): m = M('panel', '#9fb4bf', 1.2, wet=.6); w.lathe((0, .13, -.62), [(0, 0), (.07, .08), (.15, .36), (.16, .6), (.08, 1.05), (.03, 1.2)], m, 9, R=rot(90)); [w.mesh([(0, .13, .5), (.02, .13, .78), (0, .13 + s * .26, .86)], [[0, 1, 2], [0, 2, 1]], [(0, 0), (1, 0), (1, 1)], m) for s in (-1, 1)]; w.mesh([(0, .26, -.2), (0, .24, .16), (0, .42, .14)], [[0, 1, 2], [0, 2, 1]], [(0, 0), (1, 0), (1, 1)], m)
for n_, f_, far_, near_, k_ in (('f_fish', fr_fish, 45, 12, {}), ('f_lamp', fr_lamp, 120, 22, dict(lamp=(0, 3.4, .5, '#ffc27c', 3.4))), ('f_post', fr_post, 60, 16, {}), ('f_pile', fr_pile, 90, 25, {}), ('f_cat', fr_cat, 45, 9, {}), ('f_gull', fr_gull, 60, 12, {}), ('f_pot', fr_pot, 50, 10, {}), ('f_rock', fr_rock, 160, 30, dict(big=True)), ('f_ice', fr_crate, 45, 10, {}),
        ('f_dory0', fr_dory('#3f8f94'), 110, 20, dict(big=True)), ('f_dory1', fr_dory('#d9a02c'), 110, 20, dict(big=True)), ('f_smack0', fr_smack('#c4452f'), 200, 30, dict(big=True)), ('f_smack1', fr_smack('#2f5f86'), 200, 30, dict(big=True))): W.kind(n_, f_, far_, near_, **k_)
def f_lamp(x, z, a=0, y=G): W.put('f_lamp', x, y, z, a); hard(x - .1, z - .1, x + .1, z + .1, y, y + 4, IRON)
def f_bench(x, z, a=0, y=G):
    W.put('bench', x, y, z, a)
    with W.at(x, y, z, a): hard(-.95, -.25, .95, .25, 0, .5, WOOD)
def f_boat(k, x, z, a, y=None):
    """a boat on the water, one can stand in it"""
    W.put(k, x, y if y is not None else (-.18 if 'dory' in k else -.62), z, a)
    with W.at(x, 0, z, a): hard(-.6, -1.6, .6, 1.3, -.4, .16, WOOD) if 'dory' in k else (hard(-1.15, -3.5, 1.15, 1.6, -.5, .55, WOOD), hard(-.75, 1.6, .75, 3.1, -.5, .6, WOOD), hard(-.75, -2.05, .75, -.35, .5, 2.4, WOOD))
# ---------------------------------------------------------------- houses
def casa(x, z, a, w, d, h, c, roof='gable', front='door', tile=TILE, shut='#2f7d7c', seed=0, sign='tea', side=(1, 1), back=0, y=G, foot=2., flat_=None):
    """a house seen from the street, for two or three thousand triangles. roof: gable (its point to the street), long, hip, dome, flat"""
    s_ = np.random.RandomState(seed); m = stucco(np.clip(rgb(c) * np.array([.95, .93, .89]), 0, 1), .08); fl = max(1, int(h / 3)); fh = h / fl
    with W.at(x, y, z, a):
        hard(-w / 2, -d / 2, w / 2, d / 2, -foot, h, M('slabs', '#ffffff', 2)); old = W.solid; W.solid = False
        for k, (L, D) in enumerate(((w, d), (d, w), (w, d), (d, w))):
            seen = (1, side[0], back, side[1])[k]
            with W.at(0, 0, 0, k * 90), W.at(0, 0, D / 2):
                H, todo = [], []; n = max(1, int((L - .8) / (2.3 if k == 0 else 3.)))
                for f in range(fl if seen else 0):
                    if f == 0 and k == 0 and front == 'shop': H.append((-L / 2 + .75, L / 2 - .75, 0, 2.45, 0)); continue
                    for i in range(n):
                        X = (i - (n - 1) / 2) * (L - .8) / n; yy = f * fh + 1.
                        if f == 0 and k == 0 and i == seed % n: H.append((X - .6, X + .6, 0, 2.8, 1)); door2(X, 0, 0, 0, M('planks', shut, 1), cut=True); continue
                        if s_.rand() < (.1 if k == 0 else .35): continue
                        H.append((X - .5, X + .5, yy, yy + 1.4, .35 if seed % 3 == 0 else 0)); window2(X, yy, 0, 0, 1., 1.4, s_.rand() < .4, k == 0 and s_.rand() < .35, shut if s_.rand() < .85 else None)
                k_ = len(W.P); wall(L, h, H, m, 0, .22, None, y0=-foot); seen and rimmed(k_)
                if not seen: continue
                if k == 0 and front == 'shop': shopfront(L - 1.5, 2.45, 0, sign, shut, seed); awn(L - 1., 3.35, 1.4, s_.choice(['#c9482f', '#2f7d7c', '#d49a2c', '#3a5f95']))
                gaps = sorted((q_[0] - .2, q_[1] + .2) for q_ in H if q_[2] < .2); e = [-L / 2 - .05, *[v for g in gaps for v in g], L / 2 + .05]; [W.quad((u, -foot, .06), (v, -foot, .06), (v, .7, .06), (u, .7, .06), ASH) or W.quad((u, .7, .06), (v, .7, .06), (v, .74, 0), (u, .74, 0), ASH) for u, v in zip(e[::2], e[1::2]) if v - u > .1]
                [stain(['drip1', 'drip2'][i % 2], X, h - .65, 1.4, 1.2, 0, i % 3 == 0) for i, X in enumerate(np.arange(-L / 2 + .8, L / 2 - .4, 2.2))]; stain('bricks', s_.uniform(-L * .35, L * .35), h * .55, 1.6, 1.4, 0)
                k == 0 and front == 'door' and pic(['dance', 'regatta', 'lost', 'nopark'][seed % 4], L / 2 - .5, 1.75, .5, .67, out=.02)
        [band(w, d, [(0, -.1), (.07, -.05), (.07, .04), (0, .07)], STONE, f * fh) for f in range(1, fl)]
        if seed % 2: [slim((s * (w / 2 - .15), 0, d / 2 - .14), (.42, h, .40), STONE) for s in (-1, 1)]
        t = np.random.RandomState(seed + 5); e = .38; H = (min(w, d) if roof == 'hip' else w if roof == 'gable' else d) * .36
        def roofs(F):
            for i, (A, B, C, D) in enumerate(F):
                A, B, C, D = V(*A), V(*B), V(*C), V(*D); L0, L1 = np.linalg.norm(B - A), np.linalg.norm(C - D); sl = np.linalg.norm((C + D) / 2 - (A + B) / 2); courses(lambda u, v: (A * (1 - u)[:, None] + B * u[:, None]) * (1 - v)[:, None] + (D * (1 - u)[:, None] + C * u[:, None]) * v[:, None], int(sl / .36), lambda v: L0 + (L1 - L0) * v, tile, seed=seed + i)
                with W.set(show=False, solid=True): W.quad(A, B, C, D, tile)
        if roof in ('gable', 'long'):
            g = roof == 'gable'; w1, d1 = (w, d) if g else (d, w)
            with W.at(0, 0, 0, 0 if g else 90):
                X, Zf, yb = w1 / 2 + e, d1 / 2 + .3, h - e * H / (w1 / 2); roofs([((X, yb, Zf), (X, yb, -Zf), (0, h + H, -Zf), (0, h + H, Zf)), ((-X, yb, -Zf), (-X, yb, Zf), (0, h + H, Zf), (0, h + H, -Zf))]); W.beam((0, h + H + .06, -Zf), (0, h + H + .06, Zf), .26, .16, tile.but(tint=tile.tint * .85), bevel=.05)
                for s in (-1, 1):
                    with W.at(0, 0, 0, 0 if s > 0 else 180): W.mesh([(-w1 / 2, h, d1 / 2), (w1 / 2, h, d1 / 2), (0, h + H, d1 / 2)], [[0, 1, 2]], [(-w1 / 2, h), (w1 / 2, h), (0, h + H)], m); [W.beam((q_ * X, yb - .05, Zf), (0, h + H - .05, Zf), .06, .24, WHTP, bevel=0) for q_ in (-1, 1)]; s > 0 and H > 1.6 and window2(0, h + .25, d1 / 2, 0, .8, 1., True, False, shut, cut=False)
                    W.quad(*[(s * X, yb - .04, Zf * k) for k in ((-1, 1) if s > 0 else (1, -1))], *[(s * w1 / 2, h - .06, Zf * k) for k in ((1, -1) if s > 0 else (-1, 1))], WHTP)
        elif roof == 'hip':
            k, j = max(0, (w - d) / 2), max(0, (d - w) / 2); a_, b_, c_, d_ = ((s * (w / 2 + e), h - .1, u * (d / 2 + e)) for s, u in ((-1, 1), (1, 1), (1, -1), (-1, -1))); p, r_ = ((0, h + H, j), (0, h + H, -j)) if j else ((-k, h + H, 0), (k, h + H, 0)); roofs([(a_, b_, p, p), (b_, c_, r_, p), (c_, d_, r_, r_), (d_, a_, p, r_)] if j else [(a_, b_, r_, p), (b_, c_, r_, r_), (c_, d_, p, r_), (d_, a_, p, p)]); [W.beam(u, v, .2, .12, tile.but(tint=tile.tint * .85), bevel=0) for u, v in ((a_, p), (b_, p if j else r_), (c_, r_), (d_, r_ if j else p), (p, r_)) if math.dist(u, v) > .1]; W.box((0, h - .16, 0), (w + e * 2 - .06, .08, d + e * 2 - .06), WHTP, bevel=0, skip='Y')
        elif roof == 'dome':
            R = min(w, d) / 2 - .1; slim((0, h, 0), (w + .3, .24, d + .3), STONE, top=SLAB); W.lathe((0, h + .24, 0), [(R * .97, 0), (R * .97, .5), (R * 1.02, .56), (R * .98, .66)], STONE, 24); courses(lambda u, v: np.stack([np.sin(u * 2 * np.pi) * R * np.cos(v * 1.45), h + .85 + R * .78 * np.sin(v * 1.45), np.cos(u * 2 * np.pi) * R * np.cos(v * 1.45)], -1), 14, lambda v: 2 * np.pi * R * math.cos(v * 1.45), tile, seed=seed, flatf=True); W.lathe((0, h + .8 + R * .78, 0), [(.42, -.1), (.36, .1), (.16, .3), (.10, .8), (.22, 1.), (.10, 1.2), (0, 1.8)], BRZ, 10)
            with W.set(show=False, solid=True): W.dome((0, h + .7, 0), R, R * .78, tile, 18, 5)
        elif roof == 'flat': W.quad((-w / 2, h, d / 2), (w / 2, h, d / 2), (w / 2, h, -d / 2), (-w / 2, h, -d / 2), FLAG)
        if roof in ('gable', 'long', 'hip'): X, Z = (w * .25, -d * .2); slim((X, h + H * .2, Z), (.75, H * .8 + .5, .75), BRK); slim((X, h + H + .7, Z), (.95, .12, .95), STONE); W.lathe((X, h + H + .82, Z), [(.15, 0), (.12, .4), (.16, .45)], M('plaster', '#b5633f', 1.2), 8); CHIM.append(W.world(X, h + H + 1.3, Z)); hard(X - .37, Z - .37, X + .37, Z + .37, h, h + H + .8, BRK)
        W.put('fan', -w / 2 + .75, h - 1.3, d / 2) if seed % 3 == 1 else None; seed % 3 != 1 and W.pipe([(w / 2 - .3, h - .2, d / 2 + .10), (w / 2 - .3, .1, d / 2 + .10)], .05, BRZ, 6, ends=False)
        W.solid = old
def parapet(x0, z0, x1, z1, y, h=.8, c=CREAM):
    L = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(-(z1 - z0), x1 - x0))
    with W.at((x0 + x1) / 2, y, (z0 + z1) / 2, a): W.box((0, -.05, 0), (L, h + .05, .32), stucco(c, .1), bevel=0, skip='y'); W.box((0, h, 0), (L + .06, .1, .46), STONE, bevel=0)
# ---------------------------------------------------------------- the ground
def fr_ground():
    A = sg.Polygon([(-60, 74), (-18, 74), (-18, -16), (-60, -16)]); W.slab([(-60, 74), (-18, 74), (-18, -16), (-60, -16)], -5, G - .02, SETTS, M('ashlar', '#b3a288', 2.6, dirt=.35)); hard(-60, -16, -18, 74, G - 1, G, SETTS)
    sq = path([(-57, 20), (-27, 20)], 10.); yard_ = rect(-46, 57.5, -24, 74); prom = rect(-26, -16, -18, 74); ring_ = disc(-38, 20.5, 5.6).difference(disc(-38, 20.5, 5.))
    wet = pools([(-23, 9, 1.8), (-21, 28, 1.5), (-34, 63, 1.7), (-46.5, 47, 1.2), (-24, -9, 1.7), (-46, 14, 1.3)]); floor(A, [(ring_, STONE, 0), (disc(-38, 20.5, 5.), SLAB, 30), (yard_, M('planks', '#8f7a60', 2.2, wear=.4, dirt=.35), 90), (prom, SLAB.but(tint='#cdbd9e'), 0), (sq.difference(rect(-28, 0, 0, 74)), SLAB.but(tint='#d6c7a8'), 0), (A, SETT.but(tint='#d3c2a6'), 0)], G, 2.4, wet, lambda x, z: .10 + .2 * (noise(np.c_[x, 0 * x, z], .35) > .2), lambda x, z: 1 + .1 * noise(np.c_[x, 0 * x + 9, z], .11))
    for z0, z1 in ((-16, 1.4), (6.6, 32.2), (35.8, 52.4), (54.8, 60.2), (63.8, 63.9), (69.1, 70.6)):       # the edge, open where something goes on from it
        n = max(1, round((z1 - z0) / 4.5)); [W.box((-18.4, G, z0 + (z1 - z0) * (i + .5) / n), (.8, .28, (z1 - z0) / n - .05), KERB, bevel=0) for i in range(n) if z1 - z0 > 1]
    s_ = np.random.RandomState(4); [W.put(s_.choice(['weed', 'grassA', 'grassB', 'weed']), *p, s_.uniform(0, 360), s_.uniform(.5, 1.)) for p in [(s_.uniform(-59, -57.4), G, s_.uniform(-15, 13)) for _ in range(12)] + [(s_.choice([-59, -51, -43.3]) + s_.uniform(-.2, .3), G, s_.uniform(27, 58)) for _ in range(26)] + [(s_.uniform(-45, -25), G, s_.choice([57.4, 73.4])) for _ in range(12)]]
    hold(-59.6, -16, 14, G, 8.4); hold(-59.6, 26, 74, G, 8.4)
    [W.slab([(-64.2, b), (-59.8, b), (-59.8, a), (-64.2, a)], 3, 7.95, SLAB, M('ashlar', '#b3a288', 2.6)) for a, b in ((25.7, 74), (-16, 14.3))]; f_bench(-62.4, 40, -90, 7.95); f_bench(-62.4, 48, -90, 7.95); f_lamp(-62.8, 44, 90, 7.95)     # a walk above, behind the houses, so that nothing falls in there
    W.box((-59.35, G - 1, -.65), (1.1, 6.15, 29.7), M('ashlar', '#b3a288', 2.6), bevel=0)
    # the foot of the stairs that come down from the lane
    steps(-55.95, G, 20, -90, 10.2, 4.8, 14, .72); [W.box((-61.6, 1, 20 + s * 5.4), (12.1, 7.8, .7), ASH, bevel=0) for s in (-1, 1)]; W.slab([(-68, 26), (-66, 26), (-66, 13), (-68, 13)], 3, 8., SETTS); [(W.box((-55.4, G, 20 + s * 5.4), (1.1, 1.5, 1.1), ASH, bevel=.05), W.put('shrubB', -55.4, G + 1.5, 20 + s * 5.4, 40, 1.4)) for s in (-1, 1)]
    # the end walls
    with W.set(solid=False): lowwall(-59, -15.7, -18.2, -15.7, G, seed=11, posts=8.); lowwall(-59, 73.7, -20.4, 73.7, G, seed=12, posts=8.)
    hard(-60, -16, -18, -15.4, G, G + 1.2); hard(-60, 73.4, -20.2, 74, G, G + 1.2)
# ---------------------------------------------------------------- the square: an anchor as big as a house
def fr_square():
    I = M('rusty', '#4a5254', 1.6, wear=.4)
    W.lathe((-38, G, 20.5), [(3.2, 0), (3.2, .35), (2.6, .36), (2.6, .7), (0, .7)], ASH, 20, smooth=False)
    with W.at(-38, G + .7, 20.5, 25), W.at(0, 0, 0, R=rot(0, 0, 14)):
        W.beam((0, .1, 0), (0, 5.6, 0), .42, .42, I, bevel=.05); A = np.linspace(math.pi * 1.08, math.pi * 1.92, 11); W.pipe([(math.cos(t) * 2.3, 2.3 + math.sin(t) * 2.3, 0) for t in A], [.14, .2, .24, .28, .32, .34, .32, .28, .24, .2, .14], I, 8); [W.mesh([(s * 1.55, 1.35, 0), (s * 2.75, 1.45, .42), (s * 2.75, 1.45, -.42), (s * 2.35, 2.75, 0), (s * 2.0, 1.4, 0)], [[0, 1, 3], [0, 3, 2], [1, 2, 3], [0, 2, 1]] if s > 0 else [[0, 3, 1], [0, 2, 3], [1, 3, 2], [0, 1, 2]], [(0, 0), (1, 0), (1, 1), (0, 1), (0, 0)], I) for s in (-1, 1)]
        W.beam((0, 4.7, -1.7), (0, 4.7, 1.7), .3, .3, OAKD, bevel=.04); W.pipe([(math.cos(t) * .5, 6.05 + math.sin(t) * .5, 0) for t in np.linspace(0, 6.284, 13)], .11, I, 7, ends=False)
    for i in range(9):      # its chain lies about the stone
        t = 2.2 + i * .33; W.pipe([(-38 + math.cos(t) * 3.0 + math.cos(k) * .26 * -math.sin(t), G + .42 + math.sin(k) * (.12 if i % 2 else .02), 20.5 + math.sin(t) * 3.0 + math.cos(k) * .26 * math.cos(t)) for k in np.linspace(0, 6.284, 9)], .06, I, 5, ends=False)
    [f_bench(x, z, a) for x, z, a in ((-43.4, 15.4, 45), (-43.4, 25.6, 135), (-32.4, 15.6, -45))]; [f_lamp(*p) for p in ((-49.4, 13.6, 0), (-49.8, 26.4, 180), (-29, 13.6, 0), (-24.8, 24.6, 180), (-26, -2, 90), (-26, 41, 90), (-26, 54, 90), (-47.2, 5, 90), (-46.2, 47.4, 0), (-44.8, 56.6, 180))]
    for x, z, k in ((-44.2, 28.9, 21), (-33.4, 12.2, 34), (-45.4, 12.4, 47)): palm(x, G, z, 6.2 + k % 3 * .5, .1, k); W.lathe((x, G, z), [(1., 0), (1., .4), (.8, .42), (.8, .3), (0, .3)], ASH, 10, smooth=False); [W.put('grassB', x + math.cos(i) * .55, G + .3, z + math.sin(i) * .55, i * 50, .9) for i in range(5)]
    Yk = globals()['Y']; globals()['Y'] = G; stall(-31.6, 21.6, 240, '#e2a33a', ['#7fc04f', '#f29a3a']); stall(-46.6, 9, 90, '#3f8f94', ['#e8e0cf', '#5fb0c8']); globals()['Y'] = Yk
# ---------------------------------------------------------------- the fish hall: iron posts, a high middle with windows, open on every side
def fr_hall():
    x0, x1, z0, z1 = -42., -27., -12., 9.; xm = -34.5; g = G + .16; WT = M('mosaic', '#c7d5cf', 1.6, wear=.2); MB = M('slabs', '#e9e6dc', 1.6)
    W.slab([(x0 - .5, z1 + .5), (x1 + .5, z1 + .5), (x1 + .5, z0 - .5), (x0 - .5, z0 - .5)], G - .2, g, M('slabs', '#aebcb8', 1.3, wet=.5), STONE); Zs = np.linspace(z0 + .4, z1 - .4, 6)
    with W.set(solid=False):
        for z in Zs:
            for x, h in ((x0 + .4, 4.1), (xm - 3.2, 6.1), (xm + 3.2, 6.1), (x1 - .4, 4.1)): W.lathe((x, g, z), [(.26, 0), (.26, .3), (.12, .5), (.10, h - .5), (.24, h - .1), (.24, h)], IRG, 8); hard(x - .14, z - .14, x + .14, z + .14, g, g + h, IRON)
            W.beam((x0 + .2, g + 4.05, z), (xm - 3.2, g + 5.75, z), .14, .22, IRG, bevel=0); W.beam((x1 - .2, g + 4.05, z), (xm + 3.2, g + 5.75, z), .14, .22, IRG, bevel=0); W.beam((xm - 3.3, g + 7.3, z), (xm + 3.3, g + 7.3, z), .12, .2, IRG, bevel=0); W.beam((xm, g + 7.3, z), (xm, g + 9., z), .1, .1, IRG, bevel=0)
            [W.pipe([(xm + s * 3.1, g + 5.0, z), (xm + s * 2.5, g + 6.4, z), (xm + s * 1.0, g + 7.25, z)], .05, IRG, 5, ends=False) for s in (-1, 1)]
        for x in (x0 + .4, x1 - .4):        # arches of iron between the outer posts
            for a, b in zip(Zs, Zs[1:]): W.pipe([(x, g + 3.0 + math.sin(t) * .95, (a + b) / 2 - math.cos(t) * (b - a) / 2) for t in np.linspace(0, math.pi, 8)], .055, IRG, 5, ends=False)
            W.beam((x, g + 4.02, z0), (x, g + 4.02, z1), .16, .2, IRG, bevel=0)
        for s in (-1, 1):
            X0, X1, X2 = xm + s * 8.3, xm + s * 3.1, xm + s * 3.75; e0, e1 = (z1 + .7, z0 - .7) if s > 0 else (z0 - .7, z1 + .7)
            for (a, ya), (b, yb), t in (((X0, g + 4.0), (X1, g + 5.95), 9), ((X2, g + 7.25), (xm, g + 9.3), 8)):
                P = [V(a, ya, e0), V(a, ya, e1), V(b, yb, e1), V(b, yb, e0)]; courses(lambda u, v: (P[0] * (1 - u)[:, None] + P[1] * u[:, None]) * (1 - v)[:, None] + (P[3] * (1 - u)[:, None] + P[2] * u[:, None]) * v[:, None], t, lambda v: 22., TILE, seed=t)
                W.quad(P[1] - V(0, .03, 0), P[0] - V(0, .03, 0), P[3] - V(0, .03, 0), P[2] - V(0, .03, 0), M('planks', '#c9b48e', 1.8))
                with W.set(show=False, solid=True): W.quad(*P, TILE); W.quad(P[1] - V(0, .15, 0), P[0] - V(0, .15, 0), P[3] - V(0, .15, 0), P[2] - V(0, .15, 0), TILE)
            with W.at(xm + s * 3.2, g + 5.85, (z0 + z1) / 2, s * 90):       # the row of windows up there
                n = 12; W.box((0, 0, -.05), (21., .22, .14), WHTP, bevel=0); W.box((0, 1.2, -.05), (21., .2, .14), WHTP, bevel=0); [W.quad((-10.4 + i * 20.8 / n, .2, 0), (-10.4 + (i + 1) * 20.8 / n, .2, 0), (-10.4 + (i + 1) * 20.8 / n, 1.22, 0), (-10.4 + i * 20.8 / n, 1.22, 0), M('plain', ['#9fc4c4', '#86b2b8', '#b5d0c8'][i % 3], 1., .12)) for i in range(n)]; [slim((-10.4 + i * 20.8 / n, .2, .02), (.09, 1.0, .08), WHTP) for i in range(n + 1)]; W.quad((10.4, .2, -.08), (-10.4, .2, -.08), (-10.4, 1.22, -.08), (10.4, 1.22, -.08), M('plain', '#c9dcd2', 1., .2)); hard(-10.5, -.12, 10.5, .08, 0, 1.4, WOOD)
        for z, a in ((z1 + .1, 0), (z0 - .1, 180)):        # both ends: boards in the point, a clock, the name
            with W.at(xm, g, z, a): W.mesh([(-3.3, 5.9, 0), (3.3, 5.9, 0), (3.3, 7.45, 0), (0, 9.2, 0), (-3.3, 7.45, 0)], [[0, 1, 2], [0, 2, 3], [0, 3, 4]], [(-3.3, 5.9), (3.3, 5.9), (3.3, 7.45), (0, 9.2), (-3.3, 7.45)], M('paintwood', '#3a7a72', 1.5, wear=.35)); pic('clock', 0, 7.5, 1.7, 1.7, out=.05); W.box((0, 4.62, .1), (6.2, 1.2, .12), M('paintwood', '#1f3c46', 1.2), bevel=.02); pic('fish', 0, 5.22, 4.4, 1.1, z=.17); [W.beam((s * 3.8, 7.05, .5), (0, 9.2, .5), .08, .26, WHTP, bevel=0) for s in (-1, 1)]; hard(-3.3, -.1, 3.3, .1, 5.7, 7.4, WOOD)
        # counters with ice and fish, lamps over them, the steps of the auction in the middle
        for i, z in enumerate((-9.2, -4.6, .2, 5.0)):
            for x, a in ((x0 + 2.5, -90), (x1 - 2.5, 90)):
                with W.at(x, g, z, a):
                    W.box((0, 0, 0), (3.4, .82, 1.1), WT, bevel=0); W.box((0, .82, .03), (3.6, .08, 1.3), MB, bevel=.02); hard(-1.8, -.65, 1.8, .65, 0, .9, MB); [W.put('fishbox', -1.3 + j * .85, .92, .12, 90 * (j % 2), 1.05) for j in range(2 if i % 2 == (a > 0) else 4)]; i % 2 == (a > 0) and [W.box((.85, .9, .05), (1.7, .07, 1.05), M('plain', '#e4eef2', .3), bevel=0), *[W.put('f_fish', .35 + j * .5, .97, .05, 12 - j * 15, (1., 1., .8), ('#ffffff', '#f0b8a0', '#ffffff')[j]) for j in range(3)]]; W.put('slat', 2.15, 0, .1, 10, 1.1); W.put('bulb', -.8, 2.9, .2, 0, 1.4); W.put('bulb', .8, 2.9, .2, 0, 1.4); [W.pipe([(X, 2.85, .2), (X, 4.2, .2)], .008, IRN, 3, ends=False) for X in (-.8, .8)]; W.light(0, 2.4, .3, '#ffcf94', 5.)
                    i % 2 or (W.lathe((1.35, .9, -.35), [(.16, 0), (.05, .06), (.04, .5), (.14, .55), (.14, .75), (0, .8)], BRZ, 10), W.lathe((1.35, 1.52, -.21), [(0, .0), (.12, .0), (.12, .02)], M('plain', '#f0ead8', 1), 10, R=rot(90)))
        for k, (r_, h) in enumerate(((1.9, .3), (1.3, .6), (.7, .9))): slim((xm, g, -6.5), (r_ * 2, h, r_ * 1.5), OAK); hard(xm - r_, -6.5 - r_ * .75, xm + r_, -6.5 + r_ * .75, g, g + h, WOOD)
        W.beam((xm - .5, g + .9, -6.9), (xm - .5, g + 2.7, -6.9), .1, .1, OAKD); W.beam((xm - .55, g + 2.7, -6.9), (xm + .2, g + 2.7, -6.9), .1, .1, OAKD); W.lathe((xm, g + 2.3, -6.9), [(.17, 0), (.12, .1), (.10, .22), (.03, .3), (.02, .4)], BRZ, 12)
        for x, z, n in ((xm - 1.6, 2.6, 4), (xm + 1.4, -1.2, 5), (xm + 1.2, 6.6, 3)): [W.put('f_ice' if j % 2 else 'fishbox', x, g + j * .23, z, j * 7, 1.15) for j in range(n)]; hard(x - .35, z - .25, x + .35, z + .25, g, g + n * .23, WOOD)
        for i, z in enumerate(np.linspace(z0 + 2, z1 - 2, 4)): W.lathe((xm, g + 5.7, z), [(.46, 0), (.40, .1), (.12, .3), (.05, .42)], IRG, 12); W.lathe((xm, g + 5.62, z), [(0, 0), (.2, .06), (.24, .14)], M('plain', '#ffd596', 1, .6), 10); W.pipe([(xm, g + 6.1, z), (xm, g + 7.3, z)], .014, IRN, 3, ends=False); W.light(xm, g + 5.2, z, '#ffcf94', 12.)
        for x, z, h in ((-25.6, -6.2, 1.15), (-25.6, -8.1, 2.3)): W.box((x, G, z), (1.7, h - .02, 1.7), M('planks', '#b98c5a', 1.3, wear=.4), bevel=.03); [slim((x, G + k, z), (1.76, .12, 1.76), OAKD) for k in np.arange(.02, h - .1, 1.05)]; hard(x - .86, z - .86, x + .86, z + .86, G, G + h, WOOD)
        # a weather vane as long as a man: a brass fish
        with W.at(xm, g + 9.3, z1 - 1.6): W.lathe((0, -.1, 0), [(.3, 0), (.12, .3), (.06, .5), (.05, 1.6), (.12, 1.7), (.05, 1.8)], IRG, 8)
        with W.at(xm, g + 11.4, z1 - 1.6, 62): T = np.linspace(0, 1, 9); W.mesh(*(lambda R: ([p for t, r_, f in R for p in ((-1.3 + 2.4 * t, -r_, 0), (-1.3 + 2.4 * t, 0, f), (-1.3 + 2.4 * t, r_, 0), (-1.3 + 2.4 * t, 0, -f))], [q_ for i in range(8) for k in range(4) for o, u in ((i * 4 + k, i * 4 + (k + 1) % 4),) for q_ in ([o, u, u + 4], [o, u + 4, o + 4])], [(t * 2.4 + k * .2, r_) for t, r_, f in R for k in range(4)]))([(t, *p) for t, p in zip(T, ((.02, .02), (.24, .12), (.42, .2), (.5, .24), (.46, .22), (.34, .16), (.16, .08), (.24, .05), (.5, .02)))]), BRZ); W.mesh([(-.2, .45, 0), (.5, .4, 0), (.35, .85, 0)], [[0, 1, 2], [0, 2, 1]], [(0, 0), (1, 0), (.8, .5)], BRZ)
# ---------------------------------------------------------------- the row against the hill, one house after the other forward and back
def fr_row():
    casa(-55.7, -11.2, 90, 7.2, 7.4, 7.2, SKYB, 'gable', 'door', TILEN, '#c95a40', 301); casa(-54.6, -3.0, 90, 8.6, 9., 4.4, BUTTER, 'long', 'shop', TILE, '#2f5f7f', 302, 'rope'); casa(-55.3, 6.8, 90, 9.4, 8., 9.6, CORAL, 'hip', 'shop', TILET, '#2f7d7c', 303, 'lamp')
    casa(-55.2, 30.4, 90, 8.2, 8.2, 7.4, CREAM, 'dome', 'shop', TILET, '#a8452f', 304, 'buns'); casa(-54.2, 39.4, 90, 9.4, 10.4, 5.2, ROSE, 'flat', 'door', TILE, '#3f5f8f', 305); casa(-54.9, 56.3, 90, 5.8, 8.8, 8.2, MINT, 'gable', 'shop', TILE, '#a8452f', 306, 'hair')
    y = G + 5.2     # the flat roof: a garden, a pigeon house, washing
    parapet(-49.1, 44.0, -49.1, 41.1, y); parapet(-49.1, 37.7, -49.1, 34.8, y); parapet(-59.3, 34.8, -49, 34.8, y); parapet(-54.9, 44.0, -49, 44.0, y)
    with W.set(solid=False):
        W.box((-57, y, 36.6), (2.4, 1.1, 1.6), WHTP, bevel=0); W.box((-57, y + 1.1, 36.6), (2.8, .1, 2.0), M('paintwood', '#a8452f', 1.2), bevel=0, R=rot(8)); [slim((-57.7 + i * .7, y + .45, 37.41), (.34, .4, .02), M('plain', '#2a2420', 1)) for i in range(3)]; hard(-58.2, 35.8, -55.8, 37.4, y, y + 1.2, WOOD); [W.put('f_gull', -57.6 + i * .8, y + 1.22, 36.5, i * 90 + 30) for i in range(2)]
        [W.cyl((x, y, z), .05, 2.3, OAKD, 6, bevel=0) for x, z in ((-52, 35.6), (-52, 43.2))]; washing((-52, y + 2.2, 35.6), (-52, y + 2.2, 43.2), 12); [W.put(k, x, y, z, a, s) for k, x, z, a, s in (('shrubB', -50, 35.6, 0, 1.4), ('shrubC', -50, 43.2, 60, 1.3), ('agave', -58.6, 40, 0, 1.4), ('amph', -58.5, 39, 0, 1.))]; W.put('f_cat', -57.4, y, 41.5, 40, 1.2, '#e8a45c')
    # the little court behind: a pump, a tree, stairs up to the roof garden
    steps(-57.2, G, 50.9, 180, 2.1, 5.2, 15, .455); W.box((-55.95, G, 47.4), (.3, 1., 6.6), ASH, bevel=0)
    with W.set(solid=False): tree(-52.6, G, 48.6, .95, None, 4); W.lathe((-52.6, G, 48.6), [(1.2, 0), (1.2, .45), (.95, .47), (.95, .35), (0, .35)], ASH, 10, smooth=False); W.lathe((-50.6, G, 45.6), [(.7, 0), (.7, .5), (.55, .52), (.55, .3), (0, .3)], ASH, 12); W.lathe((-51.3, G, 45.6), [(.16, 0), (.12, 1.1), (.18, 1.2), (.05, 1.45)], IRG, 8); W.pipe([(-51.3, G + .95, 45.6), (-50.9, G + 1.0, 45.6), (-50.7, G + .8, 45.6)], .05, IRG, 6)
    hard(-53.6, 47.6, -51.6, 49.6, G, G + .45, STONE); hard(-51.4, 45., -49.9, 46.2, G, G + .5, STONE); f_bench(-54.9, 50.4, 180); W.put('f_cat', -54.4, G + .47, 50.35, 200, 1.1, '#4a4446'); washing((-54.6, G + 5, 44.4), (-54.6, G + 4.8, 51.4), 21)
# ---------------------------------------------------------------- the block in the middle: the chandler's shop to walk into, his roof, the cafe, the arch over the alley
def fr_block():
    x0, x1, z0, z1, h = -43., -31., 32., 42., 4.75; w, i_ = stucco('#f3e2b8', .02), M('planks', '#ecd6b0', 1.5, wear=.2); t = .4; s_ = np.random.RandomState(9); y = G + 5.2
    pierced(x1, z0 + t / 2, x0, z0 + t / 2, G, 5.2, t, w, i_, [(-5.2, -2., .75, 2.7, 0), (-1.2, 1.2, 0, 3., .6), (2., 5.2, .75, 2.7, 0)], 1); pierced(x1 - t / 2, z1, x1 - t / 2, z0, G, 5.2, t, w, i_, [(-3.9, -1.3, .75, 2.7, 0), (.2, 2.2, 0, 2.9, .6)], 1); pierced(x0 + t / 2, z0, x0 + t / 2, z1, G, 5.2, t, w, i_, [(-3.4, -2.4, 1.4, 2.6, 0), (1.4, 2.4, 3., 4., 0)], 1); pierced(x0, z1 - t / 2, x1, z1 - t / 2, G, 5.2, t, w, i_)
    hard(x0, z0, x1, z1, G + h, y, FLAG)
    with W.set(solid=False):
        W.quad((x0, y + .005, z1), (x1, y + .005, z1), (x1, y + .005, z0), (x0, y + .005, z0), FLAG); W.quad((x0, G + h, z0), (x1, G + h, z0), (x1, G + h, z1), (x0, G + h, z1), OAKD); W.quad((x0 + t, G + .03, z1 - t), (x1 - t, G + .03, z1 - t), (x1 - t, G + .03, z0 + t), (x0 + t, G + .03, z0 + t), M('planks', '#a87e55', 1.6, wear=.4)); [slim((x, G + h - .24, (z0 + z1) / 2), (.2, .24, z1 - z0 - .8), OAKD, skip='Y') for x in np.linspace(x0 + 1.6, x1 - 1.6, 5)]
        for (X, Z, a, L) in ((x1 - 2.4, z0, 180, 3.2), (x0 + 2.4, z0, 180, 3.2), (x1, 39.6, 90, 2.6)):       # bars of the show windows and what lies in them
            with W.at(X, G, Z, a): [slim((u, .75, -.15), (.07, 1.95, .09), PAINT('#2f5f5a')) for u in np.linspace(-L / 2, L / 2, 6)]; slim((0, 2.02, -.15), (L, .06, .08), PAINT('#2f5f5a')); hard(-L / 2, -.2, L / 2, -.1, .75, 2.7, WOOD); slim((0, .7, -.45), (L, .06, .8), OAK); awn(L + .5, 3.35, 1.2, '#2f7d7c' if a == 180 else '#c9482f'); [W.put(['f_pot', 'jar', 'barrel2', 'jar'][k % 4], -L / 2 + .5 + k * (L - 1) / 3, .76, -.45, k * 40, [.7, 1.8, .4, 1.6][k % 4], ['#ffffff', '#c4552f', '#ffffff', '#4f7f9a'][k % 4]) for k in range(4)]
        with W.at((x0 + x1) / 2, G, z0, 180): W.box((0, 3.62, .06), (4.8, 1.24, .1), PAINT('#2f5f5a'), bevel=.02); pic('rope', 0, 4.24, 4.4, 1.1, z=.12); [W.put('lantern', s * 1.65, 2.7, .0, 0, 1.2) for s in (-1, 1)]; ring_buoy(4.3, 3.95, 0, 0); ring_buoy(-4.3, 3.95, 0, 0)
        for a, L, D in ((180, 12., 5.), (90, 10., 6.), (-90, 10., 6.)):
            with W.at((x0 + x1) / 2, G, (z0 + z1) / 2, a):
                W.box((0, 4.98, D + .08), (L + .34, .22, .34), STONE, bevel=0); W.box((0, 4.82, D + .04), (L + .14, .16, .18), STONE, bevel=0); [slim((s * (L / 2 - (.3 if k % 2 else .2)), k * .5, D + .03), (.6 if k % 2 else .4, .46, .06), STONE) for s in (-1, 1) for k in range(10)]; e = {180: [(-6, -1.2), (1.2, 6)], 90: [(-5, .2), (2.2, 5)]}.get(a, [(-5, 5)]); [W.quad((u, -.4, D + .02), (v, -.4, D + .02), (v, .7, D + .02), (u, .7, D + .02), ASH) for u, v in e]; [stain('drip1', X, 4.3, 1.4, 1.2, D) for X in (-L * .3, L * .1, L * .36)]
        # inside: gallery at the back, stairs up to it
        W.box(((x0 + x1) / 2, G + 2.3, 40.3), (11.2, .12, 2.6), OAK, bevel=0); [slim((x, G, 39.1), (.16, 2.3, .16), OAKD) for x in (-42.3, -38.4, -34.4)]
        for k, (u, z, n) in enumerate(((-41.2, 41.45, 0), (-38.6, 41.45, 1), (-36., 41.45, 2))):
            with W.at(u, G, z, 180): pic(['rolls', 'jars', 'tools'][n], 0, 1.15, 2.4, 1.9, z=.06); slim((0, 0, .1), (2.5, .25, .2), OAKD)
            with W.at(u, G + 2.42, z, 180): pic(['jars', 'tools', 'rolls'][n], 0, 1.05, 2.4, 1.6, z=.06)
        W.box((-39.6, G, 37.), (4.2, .95, .8), PAINT('#2f5f5a'), bevel=0); W.box((-39.6, G + .95, 37.), (4.5, .08, 1.), OAK, bevel=.02); W.box((-38.2, G + 1.03, 37.), (.5, .42, .45), BRZ, bevel=.04); W.box((-38.2, G + 1.45, 36.95), (.42, .2, .1), BRZ, bevel=.02); [W.put('jar', -41.2 + k * .22, G + 1.03, 37., 0, 1.5, c) for k, c in enumerate(('#c4552f', '#d9a441', '#4f7f9a', '#6f9a4c'))]; W.put('f_cat', -40, G + 1.03, 37.05, 20, 1.1, '#cfc3b0')
        [W.put('barrel2', x, G + .03, z, x * 50, 1.) for x, z in ((-42.1, 33.2), (-42.1, 34.1), (-32.2, 33.1))]; [coil(x, G + yy, z, r_, 3, c) for x, yy, z, r_, c in ((-42.1, .95, 33.2, .3, '#c2a06a'), (-34.6, .03, 34.9, .5, '#5f8f9a'), (-34.6, .20, 34.9, .46, '#c2a06a'))]; [W.beam((-42.45, G + .1, 35.2 + k * .22), (-42.55, G + 2.9, 35.0 + k * .26), .06, .06, OAK, bevel=0) for k in range(5)]
        with W.at(-37.2, G + 3.3, 35.2, 65): hull(2.3, .75, .42, .16, PAINT('#c4452f'), None, TEAK, 7); W.cyl((0, .42, .1), .02, 1., OAKD, 5, bevel=0); [W.pipe([(0, .5, z), (0, 1.4, z * .2)], .006, IRN, 3, ends=False) for z in (-.9, .9)]; W.quad((0, .55, .15), (0, .6, .95), (0, 1.35, .15), (0, 1.35, .15), M('canvas', '#efe6d2', .8)); W.quad((0, .6, .95), (0, .55, .15), (0, 1.35, .15), (0, 1.35, .15), M('canvas', '#efe6d2', .8))
        [buoy(-33 + k * .55, G + 3.2 + (k % 2) * .2, 33.4, c) for k, c in enumerate(('#c9482f', '#d9a02c', '#2f7d7c'))]; [W.put('bulb', x, G + 4.2, z, 0, 1.5) for x, z in ((-39.5, 35), (-34.5, 35.4), (-39.5, 40.3), (-35, 40.3))]; [W.light(x, G + 3.6, z, '#ffc27a', 4.) for x, z in ((-39.5, 35), (-34.5, 35.4))]; W.light(-37.5, G + 1.9, 40.4, '#ffc27a', 1.8); W.light(-37.5, G + 4, 40.4, '#ffc27a', 1.8)
        [W.put('sack', x, G + 2.42, z, x * 9, 1.) for x, z in ((-42, 40), (-41.4, 40.6))]; W.put('f_pot', -35.2, G + 2.42, 40.9, 20)
    hard(-43, 39., -31.8, 41.6, G + 2.3, G + 2.42, WOOD); hard(-41.8, 36.5, -37.4, 37.5, G, G + 1.03, WOOD); hard(-42.6, 32.7, -41.7, 34.6, G, G + .95, WOOD); treads(-32.6, G, 35.8, 0, 1.6, 2.42, 8, .4); rails([(-42.6, 39.05), (-33.5, 39.05)], G + 2.42, .85, OAK)
    # his roof: tables, a telescope that looks at the lighthouse, the arch to the garden across the alley
    parapet(x0 + .15, z0, x0 + .15, 37.7, y); parapet(x0 + .15, 41.1, x0 + .15, z1, y); parapet(x0, z0 + .15, x1, z0 + .15, y); parapet(x1 - .15, z0, x1 - .15, z1, y)
    with W.set(solid=False):
        parasol(-39, 35, '#c9482f', y); W.put('table', -39, y, 35, 20); [W.put('chair', -39 + math.sin(b) * .8, y, 35 + math.cos(b) * .8, math.degrees(b) + 180, 1., c) for b, c in ((.4, '#c9584a'), (2.5, '#4f8a86'), (4.6, '#d9a441'))]; [W.put(k, x, y, z, 0, s) for k, x, z, s in (('shrubB', -32, 33, 1.6), ('shrubA', -42.2, 32.9, 1.5), ('agave', -32, 41.2, 1.5))]
        [W.beam((-33, y + 1.35, 36.6), (-33 + math.cos(t) * .5, y, 36.6 + math.sin(t) * .5), .05, .05, OAKD, bevel=0) for t in (0, 2.1, 4.2)]
        with W.at(-33, y + 1.45, 36.6, 82): W.lathe((0, 0, -.6), [(0, 0), (.07, 0), (.07, .5), (.095, .5), (.095, 1.1), (.13, 1.12), (.13, 1.3), (.11, 1.3), (0, 1.25)], BRZ, 10, R=rot(86))
    with W.at(-46.05, G, 39.4):
        with W.set(solid=False):
            for a in (0, 180):
                with W.at(0, 0, 0, a): wall(6.3, 5.2, [(-2.6, 2.6, 0, 4.4, .75)], ASH, 1.7, 3.4 if a == 0 else .002)
            W.quad((-3.2, 5.205, 1.7), (3.2, 5.205, 1.7), (3.2, 5.205, -1.7), (-3.2, 5.205, -1.7), FLAG); W.put('bulb', 0, 4.3, 0, 0, 1.8); W.light(0, 3.8, 0, '#ffc27a', 3.)
        hard(-3.2, -1.7, 3.2, 1.7, 4.5, 5.2, FLAG); [hard(s * 2.6, -1.7, s * 3.15, 1.7, 0, 4.6, STONE) for s in (-1, 1)]
    [parapet(-49.1, z, -43, z, y) for z in (37.85, 40.95)]
    # the cafe looks at the water
    casa(-36.9, 46.55, 90, 9.2, 11.8, 7.4, CORAL, 'hip', 'shop', TILE, '#2f7d7c', 307, 'tea', back=1)
    for x, z, a in ((-28.4, 44, 10), (-28.6, 47.6, 50), (-28.2, 51, 100)):
        W.put('table', x, G, z, a); [W.put('chair', x + math.sin(math.radians(b)) * .75, G, z + math.cos(math.radians(b)) * .75, b + 180, 1., c) for b, c in ((a + 20, '#c9584a'), (a + 140, '#4f8a86'), (a + 250, '#d9a441'))]; hard(x - .35, z - .35, x + .35, z + .35, G, G + .75, WOOD)
        with W.set(solid=False): parasol(x, z, ['#2f7d7c', '#c9482f'][a % 20 // 10], G)
    [(W.put(k, x, G, z, 30, s), hard(x - .3, z - .3, x + .3, z + .3, G, G + .5, STONE)) for k, x, z, s in (('shrubA', -30.2, 42.7, 1.5), ('shrubB', -30.2, 50.6, 1.6), ('shrubC', -43.6, 51.6, 1.6), ('amph', -47.9, 34.4, 1.1))]
# ---------------------------------------------------------------- the boatyard
def fr_yard():
    x0, x1, z0, z1, h = -58.6, -46.6, 59.4, 73.2, 5.; m, n_ = M('paintwood', '#a8452f', 1.8, wear=.5, dirt=.15), M('planks', '#a98a66', 1.7, wear=.3); xm, zm = (x0 + x1) / 2, (z0 + z1) / 2
    pierced(x1, z0, x0, z0, G, h, .24, m, n_, [(-4.2, -2.6, 1.4, 2.9, 0), (1., 2.6, 1.4, 2.9, 0)], 1); pierced(x0, z1, x1, z1, G, h, .24, m, n_, [(-3., -1.4, 1.4, 2.9, 0), (2.2, 3.8, 1.4, 2.9, 0)], 1); pierced(x0, z0, x0, z1, G, h, .24, m, n_, (), 1); pierced(x1, z1, x1, z0, G, h, .24, m, n_, [(-3.4, 3.4, 0, 4.6, 0)], 1)
    H = 3.7; e = .6
    with W.set(solid=False):
        for s in (-1, 1):       # the roof, its ridge towards the sea
            a, b = (x0 - .4, x1 + .9) if s > 0 else (x1 + .9, x0 - .4); L = (z1 - z0) / 2; P = [V(a, G + h - e * H / L, zm + s * (L + e)), V(b, G + h - e * H / L, zm + s * (L + e)), V(b, G + h + H, zm), V(a, G + h + H, zm)]; courses(lambda u, v: (P[0] * (1 - u)[:, None] + P[1] * u[:, None]) * (1 - v)[:, None] + (P[3] * (1 - u)[:, None] + P[2] * u[:, None]) * v[:, None], 14, lambda v: 13., TILEN, seed=s + 3); W.quad(*[P[i] - V(0, .06, 0) for i in (1, 0, 3, 2)], n_); W.beam(P[1], P[2], .08, .3, WHTP, bevel=0)
            with W.set(show=False, solid=True): W.quad(*P, WOOD); W.quad(*[P[i] - V(0, .15, 0) for i in (1, 0, 3, 2)], WOOD)
            with W.at(x1 + .12 if s > 0 else x0 - .12, G, zm, s * 90): W.mesh([(-L, h, 0), (L, h, 0), (0, h + H, 0)], [[0, 1, 2]], [(-L, h), (L, h), (0, h + H)], m); W.mesh([(-L, h, -.1), (L, h, -.1), (0, h + H, -.1)], [[0, 2, 1]], [(-L, h), (L, h), (0, h + H)], n_)
        W.beam((x0 - .4, G + h + H + .05, zm), (x1 + .9, G + h + H + .05, zm), .3, .16, TILEN, bevel=0)
        with W.at(x1 + .16, G, zm, 90): W.box((0, 5.0, .02), (7.4, 1.1, .1), WHTP, bevel=.02); text2('BOATS MENDED', (0, 5.55, .08), .72, M('plain', '#1f3c46', 1)); port2(0, 7.2, 0, 0, .5, True); W.beam((0, 8.1, 0), (0, 8.1, 1.5), .16, .2, OAKD); W.pipe([(0, 8.1, 1.4), (0, 6.9, 1.4)], .015, IRN, 3)
        for s in (-1, 1):       # the doors, wide open
            with W.at(x1 + .2, G, zm + s * 3.5, 90 + s * 8): W.box((-s * 1.75, 0, .1), (3.4, 4.5, .1), PAINT('#2f5f5a', .5), bevel=0); W.beam((-s * .2, .3, .2), (-s * 3.3, 4.2, .2), .03, .2, WHTP, bevel=0); W.box((-s * 1.75, 2.1, .16), (3.4, .2, .04), WHTP, bevel=0)
        # a boat that is still only ribs
        with W.at(-51.8, G + .8, zm, 90):
            W.beam((0, 0, -4), (0, 0, 3.4), .24, .3, OAK, bevel=0); W.beam((0, 0, 3.3), (0, 2.5, 4.4), .2, .3, OAK, bevel=0); W.beam((0, 0, -4), (0, 2.1, -4.3), .2, .3, OAK, bevel=0)
            for i in range(9): z = -3.6 + i * .85; k = 1.45 * (1 - max(0, i / 8 * 1.2 - .25) ** 2.2); [W.pipe([(0, .08, z), (s * k * .6, .18, z), (s * k * .95, .8, z), (s * k * 1.05, 1.9 + .06 * i, z)], .055, OAK, 5) for s in (-1, 1)]
            for y_, f in ((.35, .78), (.62, .9)): [W.pipe([(s * f * 1.45 * (1 - max(0, i / 8 * 1.2 - .25) ** 2.2), y_, -3.6 + i * .85) for i in range(9)], .05, TEAK, 4) for s in (-1, 1)]
            [slim((0, -.8, z), (1.1, .8, .3), OAKD) for z in (-3, 0, 2.6)]
        with W.at(-51.8, G, zm, 90): hard(-1.4, -4.2, 1.4, 4.2, 0, 1.5, WOOD)
        # bench, tools, the loft with sails in it
        W.box((-52.4, G, z1 - .7), (6., .85, .9), OAK, bevel=0); W.box((-54.6, G + .85, z1 - .7), (.4, .3, .4), IRN, bevel=.02); [W.put('jar', -53.6 + k * .3, G + .85, z1 - .5, 0, 1.6, c) for k, c in enumerate(('#c4552f', '#2f5f86', '#d9a441', '#efe6d2'))]
        with W.at(-51.2, G, z1 - .13, 180): pic('tools', 0, 1.95, 2.4, 1.6, z=0.02)
        W.box((x0 + 1.9, G + 2.9, zm), (3.6, .14, z1 - z0 - .3), OAK, bevel=0); [slim((x0 + 3.6, G, z), (.18, 2.9, .18), OAKD) for z in (z0 + 2.4, zm, z1 - .4)]; [W.lathe((x0 + 1.3, G + 3.3, zm + 1 + k * .75), [(0, 0), (.3, .05), (.32, 2.2), (0, 2.25)], TAN if k % 2 else M('canvas', '#e6dcc4', 1.2), 9, R=rot(0, 0, -90)) for k in range(3)]; W.put('f_cat', x0 + 2.6, G + 3.04, zm - 4.2, 100, 1.1, '#e8a45c')
        [W.put('bulb', x, G + 4.4, zm + z, 0, 1.7) for x, z in ((-49, -3), (-49, 3), (-54, 0))]; W.light(-49.5, G + 3.8, zm - 2.4, '#ffc27a', 12.); W.light(-49.5, G + 3.8, zm + 2.4, '#ffc27a', 12.); W.light(-56.6, G + 4.6, zm, '#ffc27a', 3.)
        # rails, and on them the boat that is nearly done
        [slim((-32.3, G, 66.3 + s * .95), (28.4, .07, .12), STEEL) for s in (-1, 1)]; [slim((x, G, 66.3), (.28, .04, 2.6), OAKD) for x in np.arange(-45.6, -18.5, 1.7)]
        with W.at(-31.5, G + .95, 66.3, 90): hull(11.5, 3.9, 2.7, 1., PAINT('#e6dcc4', .3), PAINT('#a8452f', .3), TEAK, 12, .8, .35); W.beam((0, 0, -5.4), (0, 0, 4.6), .2, .3, OAKD, bevel=0); [slim((0, -.85, z), (3., .3, .4), OAKD) for z in (-3.4, 2.4)]; [W.beam((s * 1.6, -.6, z), (s * 1.75, 1.2, z), .18, .18, OAKD, bevel=0) for s in (-1, 1) for z in (-3.4, 0, 2.4)]; W.box((0, 2.35, -1.6), (2.1, 1.6, 2.4), WHTP, bevel=.03); W.box((0, 3.95, -1.6), (2.5, .12, 2.8), PAINT('#2f5f7f'), bevel=0); glass(0, 3.0, 1.6, .6, -.38, True, 2); W.cyl((0, 2.3, 1.6), .09, 5., OAK, 8, .05); slim((0, 2.35, 3.2), (.9, .3, .9), OAK)
        with W.at(-31.5, G, 66.3, 90): hard(-1.7, -5.6, 1.7, 2.6, .9, 3.3, WOOD); hard(-1., 2.6, 1., 4.8, 1.2, 3.4, WOOD); hard(-1.05, -2.8, 1.05, -.4, 3.3, 4.95, WOOD); [hard(s * 1.72, -5.6, s * 1.9, 3., 3.3, 3.65, WOOD) for s in (-1, 1)]
        # a scaffold beside it, to climb aboard
        for x, y_ in ((-35.4, 1.15), (-33.2, 2.3)): W.box((x, G + y_ - .08, 63.4), (2.2, .08, 1.3), OAK, bevel=0); [slim((x + u, G, 63.4 + v), (.09, y_, .09), OAKD) for u in (-1, 1) for v in (-.55, .55)]; hard(x - 1.1, 62.75, x + 1.1, 64.05, G + y_ - .1, G + y_, WOOD)
        for x, z, n, a in ((-41.5, 72.2, 4, 2), (-37, 72.4, 3, -3)): [W.box((x, G + k * .24, z + (j - .5) * .55), (4.2 - k * .3, .22, .5), M('planks', '#c9a06c', 1.4), bevel=0, a=a) for k in range(n) for j in (0, 1)]; hard(x - 2, z - .5, x + 2, z + .5, G, G + n * .24, WOOD)
        W.lathe((-22, G, 71), [(.7, 0), (.7, .2), (.35, .35), (.28, .9), (.45, 1.05), (.45, 1.25), (0, 1.3)], IRG, 12); [W.beam((-22 - math.cos(t) * 1.5, G + 1.15, 71 - math.sin(t) * 1.5), (-22 + math.cos(t) * 1.5, G + 1.15, 71 + math.sin(t) * 1.5), .09, .09, OAK, bevel=0) for t in (.3, 1.87)]; hard(-22.5, 70.5, -21.5, 71.5, G, G + 1.3, IRON)
    # the slip into the water
    W.quad((-19, G + .01, 69.1), (-5, -1.6, 69.1), (-5, -1.6, 63.6), (-19, G + .01, 63.6), M('slabs', '#a89a84', 2.2, wet=.3, dirt=.3)); [W.quad(*p, QYD) for p in (((-18, -5, 69.1), (-5, -5, 69.1), (-5, -1.6, 69.1), (-18, G - .3, 69.1)), ((-5, -5, 63.6), (-18, -5, 63.6), (-18, G - .3, 63.6), (-5, -1.6, 63.6)))]; [W.beam((-18.6, G + .02, 66.3 + s * .95), (-5, -1.5, 66.3 + s * .95), .12, .08, STEEL, bevel=0, solid=False) for s in (-1, 1)]
    # an old boat turned over: somebody lives under it
    with W.set(solid=False), W.at(-29.5, G, 59.2, 90):
        with W.at(0, 2.35, 0, R=rot(0, 0, 180)): hull(7.2, 3.1, 2.3, -.1, PAINT('#33505c', .6), PAINT('#2b3a3f', .6), OAKD, 10, .92)
        with W.at(0, 0, -3.55, 180): W.box((0, 0, .02), (.95, 1.7, .08), PAINT('#d9a02c', .4), bevel=.02); W.lathe((.33, .8, .1), [(.04, 0), (.03, .06), (0, .08)], BRZ, 7, R=rot(90)); W.put('lantern', .75, 1.65, .05, 0, .8); pic('n7', -.75, 1.4, .24, .24, out=.06)
        W.cyl((.5, 2.1, -.6), .13, 1.3, IRN, 8, bevel=0); CHIM.append(W.world(.5, 3.5, -.6)); hard(-1.4, -3.5, 1.4, 2., 0, 1.5, WOOD); hard(-.75, -3.5, .75, 3., 1.4, 2.2, WOOD)
    f_bench(-24.6, 60.6, 120); W.put('shrubB', -25.2, G, 57.9, 0, 1.3); W.put('f_cat', -26.6, G, 60.9, 200, 1.1, '#8f8a86')
# ---------------------------------------------------------------- the old ferry, tied up for good
def fr_ferry():
    D = 3.3; GR, CR, RD = PAINT('#1f4f4a', .35), WHTP, PAINT('#c4452f', .3)
    with W.at(-13.9, 0, 48.6, 180):
        with W.set(solid=False):
            with W.at(0, -1.2, 0): hull(21, 6.4, 4.5, 1.1, GR, PAINT('#7a3427', .4), M('planks', '#b58d62', 1.5, wear=.3), 14, .8)
            [W.box((s * 3.23, 2.55, -4.), (.12, .3, 10.6), CR, bevel=0) for s in (-1, 1)]
            for s in (-1, 1):
                with W.at(s * 2.86, 2.5, 3.6, s * 85): text2('TILDA', (0, .35, .3), .7, M('plain', '#ede4cf', 1))
            with W.at(0, 1.9, -10.5, 180): text2('TILDA', (0, .35, .06), .6, M('plain', '#ede4cf', 1))
        hard(-3.1, -10.4, 3.1, 4.6, 1., D, WOOD); hard(-2.5, 4.6, 2.5, 7., 1., D + .1, WOOD); hard(-1.5, 7., 1.5, 9., 1.2, D + .3, WOOD)
        rails([(3.05, -10.2), (3.05, -6.2)], D); rails([(3.05, -4), (3.05, 4.6), (2.3, 7.), (1.0, 9.2), (-1.0, 9.2), (-2.3, 7.), (-3.05, 4.6), (-3.05, -10.2), (3.05, -10.2)], D)
        # the saloon, open at both ends
        o = [(-4.4 + i * 1.8, -3.2 + i * 1.8, .85, 1.95, 0) for i in range(5)]; pierced(2.1, 3.4, 2.1, -6.4, D, 2.5, .12, CR, TEAK, o); pierced(-2.1, -6.4, -2.1, 3.4, D, 2.5, .12, CR, TEAK, o); pierced(-2.1, 3.4, 2.1, 3.4, D, 2.5, .12, CR, TEAK, [(-.8, .8, 0, 2.1, 0)]); pierced(2.1, -6.4, -2.1, -6.4, D, 2.5, .12, CR, TEAK, [(-.8, .8, 0, 2.1, 0)])
        y = D + 2.65
        with W.set(solid=False):
            W.box((0, D + 2.5, -1.7), (6.3, .15, 11.), CR, bevel=0, top=M('planks', '#a98a66', 1.6)); [W.put('bench', s * 1.55, D, z, -s * 90, .95) for s in (-1, 1) for z in (-4.6, -2.2, .2)]; [W.put('bulb', 0, D + 2.45, z, 0, 1.5) for z in (-4.5, -1.5, 1.5)]; [W.light(0, D + 1.9, z, '#ffc27a', 2.) for z in (-4.5, -1.5, 1.5)]; [slim((s * 2.95, D, z), (.08, 2.5, .08), CR) for s in (-1, 1) for z in (-7, -3.2, .2, 3.6)]
            # wheelhouse, funnel, mast with its barrel, lifeboats
            W.box((0, y, 2.), (2.9, 2.15, 2.7), CR, bevel=.03); W.box((0, y + 2.15, 2.), (3.4, .14, 3.2), GR, bevel=.02); [glass(-.9 + i * .9, y + .95, .78, .8, 3.37, True) for i in range(3)]
            for s in (-1, 1):
                with W.at(0, 0, 2., s * 90): glass(-.6, .95 + y, .9, .8, 1.47, True); W.box((.7, y, 1.46), (.8, 1.85, .05), TEAK, bevel=0)
            W.lathe((0, y, -3.4), [(.95, 0), (.95, .2), (.78, .25), (.74, 2.3)], RD, 16); W.lathe((0, y + 2.3, -3.4), [(.76, 0), (.74, .5)], CR, 16); W.lathe((0, y + 2.8, -3.4), [(.76, 0), (.80, .7), (.62, .7), (.62, .2), (0, .2)], M('plain', '#22282a', 1), 16); CHIM.append(W.world(0, y + 3.7, -3.4)); W.pipe([(.0, y + .3, -2.4), (0, y + 2.6, -2.5), (0, y + 2.75, -2.5)], .05, BRZ, 6)
            W.cyl((0, D, 5.4), .17, 10.6, OAK, 10, .09); W.lathe((0, 10.2, 5.4), [(.3, -.3), (.78, 0), (.86, .75), (.80, .75), (.72, .08), (0, .08)], M('planks', '#8f6a48', .9), 12); W.beam((-1.7, 12.4, 5.4), (1.7, 12.4, 5.4), .1, .1, OAKD); [W.pipe([(0, 13.6, 5.4), p], .018, IRN, 3, ends=False) for p in ((0, D + 1.3, 9.3), (0, y + 2.3, 1.), (2.7, D + .9, 5.), (-2.7, D + .9, 5.))]; W.put('f_gull', 1.3, 12.5, 5.4, 60, 1.1)
            for s in (-1, 1): W.put('f_dory0' if s > 0 else 'f_dory1', s * 2.3, y + .35, -3.4, 0, .95); [W.pipe([(s * 1.6, y, z), (s * 1.6, y + 1.6, z), (s * 2.1, y + 1.95, z), (s * 2.4, y + 1.75, z)], .05, CR, 5) for z in (-4.7, -2.1)]
            ring_buoy(1.2, y + .5, 3.4, 0); [W.put('sack', x, D, z, x * 40, 1.) for x, z in ((-1.8, -8.4), (-1.3, -9.1))]; coil(1.2, D + .02, 6.3, .42, 4)
        hard(-3.15, -7.2, 3.15, 3.8, D + 2.5, y, WOOD); hard(-1.45, .65, 1.45, 3.35, y, y + 2.29, WOOD); hard(-.75, -4.15, .75, -2.65, y, y + 3.4, IRON); hard(-.8, 4.6, .8, 6.2, 10.0, 10.28, WOOD); [hard(s * 1.75, -5.1, s * 2.85, -1.7, y + .35, y + .9, WOOD) for s in (-1, 1)]; hard(-.17, 5.23, .17, 5.57, D, 10., WOOD)
        treads(-2.3, D, -10., 0, 1.2, 2.65, 9, .32); rails([(3.05, -5.3), (3.05, 3.7), (-3.05, 3.7), (-3.05, -7.1)], y); rails([(-1.5, -7.1), (3.05, -7.1), (3.05, -5.3)], y)
    # across to it, and what holds it
    W.box((-17.7, G + .02, 53.7), (2.6, .1, 1.7), OAK, bevel=0); rails([(-18.9, 52.85), (-16.8, 52.85)], G + .1, .9, IRG); rails([(-18.9, 54.55), (-16.8, 54.55)], G + .1, .9, IRG)
    with W.set(solid=False): [W.pipe([a, tuple((V(*a) + V(*b)) / 2 - V(0, .35, 0)), b], .05, M('wicker', '#c9b07a', .3), 5) for a, b in (((-18.9, G + .4, 38), (-14.6, 3.9, 39.6)), ((-18.9, G + .4, 58.4), (-16, 3.5, 58.6)), ((-18.9, G + .4, 45), (-16.9, 3.5, 47)))]; [W.put('f_post', -18.9, G, z, 0) for z in (38, 45, 58.4)]; [tyre((-17.6, 2.1, z), .5, .26, R=rot(0, 0, 90)) for z in (43, 48.5)]
    with W.set(solid=False), W.at(-20.6, G, 56.4, 90): [slim((X, 0, 0), (.1, 2.3, .1), OAKD) for X in (-1., 1.)]; W.box((0, 1.1, 0), (2.4, 1.1, .08), PAINT('#1f3c46'), bevel=0); text2('NO FERRY', (0, 1.85, .05), .36, M('plain', '#ffe7ae', 1)); text2('TODAY', (0, 1.4, .05), .36, M('plain', '#ffe7ae', 1))
# ---------------------------------------------------------------- piers and mole
def deck(pts, w, y=2.75, piles=3.2):
    """a wooden pier along points (x, z)"""
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(-(z1 - z0), x1 - x0))
        with W.at((x0 + x1) / 2, y, (z0 + z1) / 2, a): W.box((0, -.18, 0), (L + .02, .18, w), M('planks', '#c49a68', 1.5, wear=.4, dirt=.1), bevel=0); [slim((0, -.5, s * (w / 2 - .25)), (L, .32, .2), OAKD, solid=False) for s in (-1, 1)]; [W.put('f_pile', X, .1, s * (w / 2 - .05), 0) for X in np.arange(-L / 2 + .6, L / 2, piles) for s in (-1, 1)]
def fr_piers():
    # one for the fishermen, broad, with a hut at its end
    deck([(-18.6, 4), (-3, 4)], 4.6); deck([(-1, 9.4), (-1, -1.4)], 4.)
    casa(-.9, -.2, 0, 2.6, 2.2, 2.5, SKYB, 'gable', 'door', TILE, '#c95a40', 312, side=(0, 0), y=2.75, foot=.3)
    with W.set(solid=False):
        [W.put('f_pot', x, 2.75 + dy, z, a) for x, dy, z, a in ((-14, 0, 5.8, 0), (-13, 0, 5.8, 4), (-13.5, .42, 5.8, -6), (-9.4, 0, 2.2, 0), (-1.8, 0, 8.6, 90), (-1.8, .42, 8.6, 80), (-.9, 0, 8.7, 90))]; [W.put('fishbox', x, 2.75 + k * .22, 2.3, k * 6, 1.1) for x, n in ((-15.6, 3), (-14.8, 2)) for k in range(n)]; W.put('barrel2', -6.2, 2.75, 5.6, 0, 1.); [W.put('f_post', x, 2.75, z, 0, .8) for x, z in ((-12, 6), (-6, 2.), (.7, 4))]; W.put('f_gull', .7, 3.25, 4, 80)
        W.cyl((-4.2, 2.75, 6.), .11, 3.6, OAKD, 8, .07); W.beam((-4.2, 5.2, 6.), (-4.2, 6.6, 8.3), .1, .1, OAKD, bevel=0); W.pipe([(-4.2, 6.55, 8.2), (-4.2, 4., 8.2)], .02, IRN, 3); W.put('slat', -4.2, 3.6, 8.2, 0, 1.3)
    hard(-14.5, 5.5, -12.5, 6.1, 2.75, 3.4, WOOD); hard(-16, 2., -14.4, 2.6, 2.75, 3.3, WOOD)
    # one that bends, for rowing boats
    deck([(-18.6, 34), (-10, 34)], 2.6); deck([(-10.6, 34.4), (-2.4, 29.6)], 2.6); deck([(-3, 30), (1.8, 30)], 2.6); life_post(-17.4, 2.75, 35, 90)
    # and a short one
    deck([(-18.6, 61.9), (-7, 61.9)], 2.4)
    for k, x, z, a in (('f_smack0', -11, 8.4, 92), ('f_smack1', -11.5, -.6, 88), ('f_smack1', 3.2, 4.4, 4), ('f_dory0', -13.4, 31.6, 80), ('f_dory1', -9.2, 31.0, 62), ('f_dory0', -5.4, 34.2, 140), ('f_dory1', -.6, 32.4, 95), ('f_dory0', -8.6, 60., 265), ('f_smack0', -1.6, 24.8, 118)): f_boat(k, x, z, a)
    # the mole: rocks outside, a walk behind a wall, the harbor light at its end
    M_ = [(-19, 71.6), (-7, 72), (4, 69.2), (12, 63.4)]
    for (x0, z0), (x1, z1) in zip(M_, M_[1:]):
        L = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(-(z1 - z0), x1 - x0))
        with W.at((x0 + x1) / 2, 0, (z0 + z1) / 2, a): W.box((0, -5, 0), (L + 1.4, 5 + G - .25 + .02, 4.6), QYD.but(scale=2.6), bevel=0, top=SLAB); W.box((0, G - .3, 2.0), (L + .9, 1.25, .7), ASH, bevel=0); W.box((0, G + .95, 2.0), (L + .9, .14, .9), STONE, bevel=0); W.box((0, G - .23, -2.05), (L + .3, .2, .5), KERB, bevel=0)
    s_ = np.random.RandomState(6)
    for t in np.linspace(0, .97, 26):
        i = min(2, int(t * 3)); (x0, z0), (x1, z1) = M_[i], M_[i + 1]; f = t * 3 - i; L = math.hypot(x1 - x0, z1 - z0); o = s_.uniform(3.1, 4.9); W.put('f_rock', x0 + (x1 - x0) * f - (z1 - z0) / L * o, .5 - (o - 3) * .5, z0 + (z1 - z0) * f + (x1 - x0) / L * o, s_.uniform(0, 360), s_.uniform(.8, 1.5))
    x, z, y = 14., 61.6, G - .23; W.lathe((x, -5, z), [(4., 0), (4., 5 + y), (0, 5 + y)], QYD, 18, smooth=False)
    W.lathe((x, y, z), [(1.9, 0), (1.9, .5), (1.5, .55), (1.25, 3.6), (1.7, 3.75), (1.7, 3.95), (0, 3.95)], M('plaster', '#f0e8d6', 2.4, wear=.4, dirt=.1), 16, smooth=False)
    with W.set(solid=False): W.lathe((x, y + 1.5, z), [(1.44, 0), (1.35, 1.1)], M('plaster', '#c4452f', 2.4, wear=.4), 16); W.lathe((x, y + 3.95, z), [(.62, 0), (.62, .3)], IRG, 10); W.lathe((x, y + 4.25, z), [(.55, 0), (.55, .8)], M('plain', '#9fffc0', 1, .8), 10); W.lathe((x, y + 5.05, z), [(.75, 0), (.4, .4), (.08, .55), (.05, 1.), (0, 1.05)], IRG, 10); door2(x, y + .5, z + 1.42, 0, M('planks', '#2f5f5a', 1), .8, 1.2); [W.beam((x - 1.6 + .32 * u, y + .3 + 3.4 * u, z + s * .22), (x - 1.6 + .32 * (u + 1), y + .3 + 3.4 * (u + 1), z + s * .22), .04, .04, IRN, bevel=0) for u in (0,) for s in (-1, 1)]; [slim((x - 1.55 + .3 * u, y + .5 + 3.2 * u, z), (.04, .04, .44), IRN) for u in np.linspace(0, 1, 9)]
    hard(x - .5, z - .5, x + .5, z + .5, y + 3.95, y + 5.1, IRON); f_bench(13.2, 64.4, 200, y); W.put('f_gull', x + 1.3, y + 3.95, z - .6, 120)
# ---------------------------------------------------------------- along the edge
def fr_quay():
    [(W.put('f_post', -19.1, G, z, 0), hard(-19.3, z - .2, -18.9, z + .2, G, G + .6, IRON)) for z in (-13, -7, -1, 11, 18, 25, 30.4)]
    with W.set(solid=False):
        for z, c in ((-9.6, TAN), (26.6, M('canvas', '#e6dcc4', 1.4, dirt=.2))):        # sails hung up to dry
            W.cyl((-21.4, G, z - 2.6), .1, 6.4, OAKD, 7, .06); W.cyl((-21.4, G, z + 2.6), .1, 6.4, OAKD, 7, .06); W.beam((-21.4, G + 6.2, z - 2.9), (-21.4, G + 6.2, z + 2.9), .1, .1, OAKD, bevel=0); U_ = np.linspace(-1, 1, 7); P = [(-21.4 + .22 * math.sin(u * 5 + v * 2) * v, G + 6.1 - v * 4.1 - .5 * v * (1 - u * u), z + u * 2.4 * (1 - .25 * v)) for v in (0, .5, 1) for u in U_]; T_ = [q_ for j in range(2) for i in range(6) for o in (j * 7 + i,) for q_ in ([o, o + 1, o + 8], [o, o + 8, o + 7])]; uv = [(p[2], p[1]) for p in P]
            with W.set(flex=.25): W.mesh(P, T_, uv, c); W.mesh(np.array(P) - V(.01, 0, 0), np.array(T_)[:, ::-1], uv, c)
            [hard(-21.55, z + s * 2.6 - .1, -21.25, z + s * 2.6 + .1, G, G + 6, WOOD) for s in (-1, 1)]
        [W.put('f_pot', x, G + dy, z, a) for x, dy, z, a in ((-20.4, 0, -12, 90), (-20.4, 0, -11, 88), (-20.4, .42, -11.5, 95), (-21.3, 0, -12.4, 80), (-20.2, 0, 10.2, 90), (-20.2, .42, 10.2, 84))]; heap(-20.8, G, 14.6, 1., 1.3, .8, '#5f7f78', 3); heap(-21., G, -4.4, 1.1, 1.2, .7, '#7f6a4a', 5); [coil(x, G, z, .36, 3, c) for x, z, c in ((-20.4, 21.4, '#c2a06a'), (-20.2, 40.6, '#5f8f9a'))]; [buoy(-20.2 + (i % 2) * .4, G, -2.6 + i * .35, c) for i, c in enumerate(('#c9482f', '#d9a02c', '#2f7d7c'))]; W.put('f_cat', -22.2, G, 13.6, 70, 1.1, '#e8a45c'); W.put('f_cat', -26.2, G + .16, 7.6, 250, 1.1, '#cfc3b0')
        Yk = globals()['Y']; globals()['Y'] = G; bike(-47.6, 43.2, 92, '#a8452f'); globals()['Y'] = Yk; [W.put('f_gull', x, y, z, a) for x, y, z, a in ((-19.1, G + .6, 11, 90), (-19.1, G + .6, -7, 70), (-34.5, G + 9.6, -4, 80), (-31.5, G + 9., -8, 200), (-26.4, G + 4.2, 3, 100), (-46, G + 6.1, 37.85, 10))]
    hard(-20.9, -12.4, -19.9, -10.6, G, G + .8, WOOD); hard(-21.6, 13.6, -20, 15.6, G, G + .55, WOOD); hard(-21.9, -5.4, -20.1, -3.4, G, G + .5, WOOD); f_bench(-24.4, 21, 90); f_bench(-24.4, 38, 90); f_bench(-24.6, 10.8, 90); life_post(-19.6, G, 22.6, -90)
for f_ in (fr_ground, fr_square, fr_hall, fr_row, fr_block, fr_yard, fr_ferry, fr_piers, fr_quay): f_()
