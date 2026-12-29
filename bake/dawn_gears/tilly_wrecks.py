# What got caught on Big Tilly in a hundred years and says how big she is: ships, a mast, a light, nets and weed. Each hangs from its origin straight down (-y) and its good side looks along +z, so that it can swing. In metres, true to size
LAMPO, LAMPR = M('plain', '#ffb648', 1., 3.), M('plain', '#ff5a3a', 1., 3.)
SAILC, NETC, FLOATS = M('cloth', '#b9ad92', 1.6), M('cloth', '#6f7257', .6), [M('paintwood', c, 1., wear=.4) for c in ('#e0782e', '#e9dfc4', '#c8432e')]
def box_(w, c, size, m, **k): w.box((c[0], c[1] - size[1] / 2, c[2]), size, m, **k)      # round its middle
def both(w, v, t, uv, m, n=None, **k):
    """a thin skin that is seen from both sides"""
    v, t, uv = np.asarray(v, float), np.asarray(t, int), np.asarray(uv, float); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); N = np.zeros_like(v)
    for c in range(3): np.add.at(N, t[:, c], f)
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; w.mesh(v, t, uv, m, n=N, **k); w.mesh(v - N * .06, t[:, ::-1], uv, m, n=-N, **k)
def grid_(nu, nv, skip=None):
    i, j = [q.ravel() for q in np.meshgrid(np.arange(nu), np.arange(nv), indexing='ij')]
    if skip is not None: k = ~skip(i, j); i, j = i[k], j[k]
    a, b, c, d = i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1; return np.r_[np.c_[a, b, c], np.c_[a, c, d]]
def hull(w, top, L, wide, deep, sheer, tint, m, holes=(), deck=None, blunt=.5, trim=None):
    """hangs by its bow: bow at y -top, stern L further down, the deck looks along +z. wide, deep, sheer: of s, 0 bow to 1 stern. holes: (s, u, how long, how wide) of what is torn open; the ribs show there. Gives the place of a point of it"""
    nu, nv = (12, 10) if w.low else (40, 22); s = np.linspace(0, 1, nu + 1); u = np.linspace(-1, 1, nv + 1); S_, U = np.meshgrid(s, u, indexing='ij')
    at = lambda s, u, k=1.: np.stack([wide(s) * k * np.sign(u) * np.abs(np.sin(np.abs(u) * pi / 2)) ** blunt, -top - s * L - .16 * L * np.clip(1 - s / .3, 0, 1) ** 2 * np.cos(u * pi / 2), sheer(s) - (sheer(s) + deep(s)) * k * np.cos(u * pi / 2) ** .8], -1)
    P = at(S_, U); r = noise(P * .9) * .16; H = [((S_ - a) / l) ** 2 + ((U - b) / q) ** 2 + r * 2 for a, b, l, q in holes]; open_ = np.min(H, 0) < 1 if H else np.zeros(S_.shape, bool)
    skip = lambda i, j: open_[i, j] & open_[i + 1, j] & open_[i, j + 1] & open_[i + 1, j + 1]; v = P.reshape(-1, 3); uv = np.c_[-v[:, 1], (U * (wide(S_) + deep(S_))).ravel()]; T = grid_(nu, nv, skip)[:, ::-1]; w.mesh(v, T, uv, m, n=normals(v, T, 1), tint=tint(v, S_.ravel(), U.ravel()))
    q = at(S_, U, .965).reshape(-1, 3); w.mesh(q, T[:, ::-1], uv, m, n=-normals(v, T, 1), tint=np.full((len(v), 3), .16))
    for a in np.linspace(.08, .94, 6 if w.low else 17): w.pipe([tuple(at(np.array(a), np.array(b), .88)) for b in np.linspace(-1, 1, 6 if w.low else 13)], .13 * L / 34 + .05, TIMBER, 4) # ribs
    for g in (-1, 1): w.pipe([tuple(at(np.array(a), np.array(float(g))) + V(0, 0, .08)) for a in np.linspace(0, 1, 7 if w.low else 20)], .17 * L / 34 + .06, trim or TIMBER, 4 if w.low else 6)       # the rail
    w.pipe([tuple(at(np.array(a), np.array(0.)) + V(0, 0, -.1)) for a in np.linspace(0, 1, 6 if w.low else 14)], .2 * L / 34 + .06, TIMBER, 4 if w.low else 6)
    if deck:       # the deck lies a little below the rail, and is broken where the hull is
        e = np.linspace(-.97, .97, 7 if not w.low else 4); D_, E_ = np.meshgrid(s, e, indexing='ij'); v = np.stack([wide(D_) * .93 * E_, -top - D_ * L, sheer(D_) - deck], -1).reshape(-1, 3); T = grid_(nu, len(e) - 1, lambda i, j: noise(np.stack([s[i] * L * .22, j * .8, 0 * i], -1) + 3.) > .42); both(w, v, T[:, ::-1], np.c_[-v[:, 1], v[:, 0]], M('planks', '#8b7a62', 1.6, wear=.4))
        t = np.array([wide(1.), 0, 0]); c = V(0, -top - L, 0); z1 = float(sheer(1.)); z0 = -float(deep(1.)); sec = [tuple(at(np.array(1.), np.array(b))) for b in np.linspace(-1, 1, nv + 1)]; v = np.array([(0, -top - L, z1)] + sec); T = [[0, i, i + 1] for i in range(1, nv + 1)]; both(w, v, T, v[:, [0, 2]], m, tint=np.tile(V(.30, .22, .17), (len(v), 1)))       # the flat of the stern
    return at
def normals(v, T, sgn):
    f = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]]); N = np.zeros_like(v)
    for c in range(3): np.add.at(N, T[:, c], f)
    return N * sgn / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
def rags(w, a, b, l, seed, m=SAILC):
    """what is left of a sail that hangs from the line a b, in strips as long as l"""
    q = np.random.RandomState(seed); a, b = V(*a), V(*b); n = 5 if w.low else 16; k = 2 if w.low else 7; u = np.linspace(0, 1, n + 1); long = l * (.35 + .65 * q.uniform(0, 1, n + 1)); long[q.randint(n)] = l; v = []
    for i, x in enumerate(u):
        for j in range(k + 1): t = j / k; v.append(a + (b - a) * x + V(.35 * math.sin(i * 1.7 + 3 * t), -long[i] * t, .9 * math.sin(2.2 * t + i * .5) * t + .3 * math.sin(i * 2.1)))
    v = np.array(v); T = grid_(n, k, lambda i, j: q.uniform(0, 1, len(i)) < .05 + .20 * (j / k) ** 2); d = 1 - .35 * np.tile(np.arange(k + 1) / k, n + 1)[:, None]; both(w, v, T, np.c_[np.repeat(u, k + 1) * np.linalg.norm(b - a), -v[:, 1]], m, tint=V(.74, .69, .56) * d)
def net(w, a, b, l, seed, sag=1.2, floats=8, cell=1.5):
    """a torn net under the line a b"""
    q = np.random.RandomState(seed); a, b = V(*a), V(*b); W_ = np.linalg.norm(b - a); n = max(3, int(W_ / cell / (2 if w.low else 1))); k = max(3, int(l / cell / (2 if w.low else 1))); ln = l * (.45 + .55 * np.abs(np.sin(np.linspace(.6, 2.6, n + 1) + .5 * q.uniform(-1, 1, n + 1)))); r = .10 if w.low else .055
    P = np.array([[a + (b - a) * (i / n) + V(.2 * math.sin(j * 1.3 + i), -ln[i] * j / k - sag * math.sin(pi * i / n) * (1 - .6 * j / k), .7 * math.sin(i * .9 + j * .5) * (j / k)) for j in range(k + 1)] for i in range(n + 1)])
    for i in range(n + 1): e = k + 1 - (q.randint(0, 3) if i % 3 else 0); w.pipe([tuple(p) for p in P[i, :max(2, e)]], r, NETC, 3, ends=False)
    for j in range(k + 1):
        if j == 0: w.pipe([tuple(p) for p in P[:, 0]], .16, ROPE_, 4 if w.low else 6); continue
        o = [i for i in range(n) if q.uniform() > .10 + .25 * j / k]; run = []
        for i in range(n + 1):
            run.append(tuple(P[i, j]))
            if i not in o:
                if len(run) > 1: w.pipe(run, r, NETC, 3, ends=False)
                run = []
    for i in range(floats // 2 if w.low else floats): p = P[int((i + .5) / floats * n), 0]; w.blob(tuple(p + V(0, .1, .35)), (.42, .34, .34), FLOATS[i % 3], i, .02, 1.5, 6 if w.low else 10)
def chain_(w, a, b, r=.16, size=.62):
    """a small chain from a to b"""
    a, b = V(*a), V(*b); d = b - a; L = np.linalg.norm(d); d /= L; x = np.cross(d, V(0, 0, 1) if abs(d[2]) < .9 else V(1, 0, 0)); x /= np.linalg.norm(x); y = np.cross(d, x)
    if w.low: w.pipe([tuple(a), tuple(b)], r * 1.4, IRON, 4); return
    n = max(1, int(L / size / 1.5))
    for i in range(n): c = a + d * L * (i + .5) / n; e = x if i % 2 else y; t = np.linspace(0, 2 * pi, 9); w.pipe([tuple(c + d * math.cos(q) * L / n * .72 + e * math.sin(q) * size * .42) for q in t], r, IRON, 5, ends=False)
S_of = lambda *k: (lambda s: np.interp(s, [q[0] for q in k], [q[1] for q in k]) if len(k) < 3 else __import__('scipy.interpolate', fromlist=['x']).PchipInterpolator([q[0] for q in k], [q[1] for q in k])(s))
def twreck0(w):
    """a sailing ship of two masts, 36 m, hangs by its bow; both masts broken, the hull torn open on one side"""
    TI = M('planks', '#ffffff', 2.4, wear=.4, dirt=.4); wide, deep, sheer = S_of((0, .25), (.10, 2.3), (.30, 4.2), (.6, 4.5), (.85, 3.9), (1, 3.1)), S_of((0, .6), (.12, 3.4), (.4, 4.7), (.85, 4.5), (1, 2.2)), S_of((0, 3.6), (.2, 2.6), (.5, 2.0), (.8, 2.7), (1, 4.2))
    def tint(v, s, u): g = np.clip((-.3 - v[:, 2]) / 1.2 + .5 * noise(v * .5), 0, 1)[:, None]; b = np.clip(1 - np.abs(v[:, 2] - sheer(s) + 1.3) / .45, 0, 1)[:, None]; return (V(.34, .27, .22) * (1 - g) + V(.24, .30, .17) * g) * (1 - b) + V(.78, .70, .52) * b
    at = hull(w, 5., 36., wide, deep, sheer, tint, TI, [(.42, .55, .13, .34), (.74, -.62, .07, .20)], deck=.9); n = 6 if w.low else 11
    for s_ in (-1, 1): chain_(w, (0, 0, 0), (s_ * .7, -6.2, 2.6))
    w.pipe([(0, -7.5, 3.6), (0, -4.2, 5.0), (0, -.8, 6.6), (.5, .6, 7.0)], [.42, .38, .30, .04], TIMBER, n)       # bowsprit
    w.pipe([(0, -16, -2), (0, -16, 2), (.2, -16.3, 9), (.3, -16.6, 14.2)], [.55, .55, .46, .38], TIMBER, n); w.pipe([(.3, -16.6, 14.0), (.9, -20, 14.4), (1.6, -25.5, 13.2), (2.0, -29.2, 12.2)], [.34, .30, .24, .06], TIMBER, n)      # the main mast, its upper half hangs in the ropes
    w.pipe([(0, -29.5, -2), (0, -29.5, 3), (-.3, -29.8, 9.5)], [.50, .48, .40], TIMBER, n)
    for i in range(0 if w.low else 9): a = i * 2.4; w.pipe([(-.3 + .25 * math.sin(a), -29.8 + .25 * math.cos(a), 9.3), (-.35 + .3 * math.sin(a), -29.8 + .3 * math.cos(a), 10.2 + .9 * abs(math.sin(i * 3.1)))], [.16, .02], M('planks', '#c9a071', 1.), 4)
    w.pipe([(-7.2, -15.2, 8.6), (0, -16.4, 9.2), (6.8, -18.2, 8.4)], [.13, .27, .13], TIMBER, n); rags(w, (-6.8, -15.4, 8.7), (6.2, -18.0, 8.6), 9.5, 5); w.pipe([(-4.6, -17.2, 12.6), (4.3, -15.7, 12.8)], [.11, .11], TIMBER, n); rags(w, (-4.3, -17.2, 12.6), (1.6, -16.3, 12.8), 5., 8)
    w.pipe([(-4.4, -30.4, 7.0), (.0, -29.8, 7.2), (3.4, -29.1, 7.0)], [.11, .2, .11], TIMBER, n); rags(w, (-4.2, -30.4, 7.0), (.2, -29.8, 7.2), 5.5, 11)
    for m_, l, z in (((0, -16.4, 11.5), (-3.4, -.5, 3.2), 1), ((0, -16.4, 11.5), (3.4, 2.4, 0), 1), ((0, -29.7, 9), (3., 2.6, 0), 1), ((0, -29.7, 9), (-3., -2.2, 0), 1)):       # what still holds the masts
        for k in range(1 if w.low else 3): x = math.copysign(4.2, l[0]); w.pipe([m_, (x * .5, m_[1] + l[1] * .4 + k * .9 - .8, m_[2] * .5 + .3), (x, m_[1] + l[1] + k * 1.7 - 1.6, 2.3)], .075, ROPE_, 4)
    if not w.low:
        for y in (-22.5, -25.5): box_(w, (0, y, 1.6), (2.6, 1.8, .5), TIMBER, bevel=.05)
        box_(w, (0, -36.2, 3.0), (5.2, 5.6, 1.9), M('planks', '#7a6350', 2.4, wear=.4, dirt=.4), bevel=.08)
        for x in (-1.7, 0, 1.7): box_(w, (x, -41.06, 1.6), (1.0, .1, 1.1), M('plain', '#0f1418', 1.), bevel=0)
    weeds(w, [tuple(at(np.array(a), np.array(b))) for a in np.linspace(.15, .98, 12) for b in (-.9, -.5, .5, .9)], 21, 70, (1.5, 5.5)); shells(w, [tuple(at(np.array(a), np.array(b))) for a in np.linspace(.2, .95, 12) for b in (-.5, -.2, .1, .4)], 22, 60, (.2, .5))
kind('twreck0', twreck0, 900)
def twreck1(w):
    """a fishing boat, 16 m, white and red, with its wheelhouse, its mast and the net still in it. Hangs by its bow"""
    HU = M('paintwood', '#ffffff', 1.8, wear=.5, dirt=.3); wide, deep, sheer = S_of((0, .15), (.12, 1.3), (.35, 2.3), (.7, 2.45), (1, 2.0)), S_of((0, .5), (.15, 1.7), (.5, 2.2), (.9, 2.0), (1, 1.2)), S_of((0, 2.9), (.25, 2.0), (.6, 1.5), (1, 1.8))
    def tint(v, s, u): r = np.clip(noise(v * 1.1) * 1.3 - .15, 0, 1)[:, None] * .75; z = v[:, 2]; c = np.where((z < -.35)[:, None], V(.52, .13, .09), np.where((z < 0)[:, None], V(.10, .10, .11), np.where((z > sheer(s) - .45)[:, None], V(.09, .24, .38), V(.80, .77, .68)))); return c * (1 - r) + V(.27, .14, .08) * r
    at = hull(w, 3.5, 16., wide, deep, sheer, tint, HU, [(.62, .62, .07, .22)], deck=.7, trim=M('paintwood', '#cfc6ae', 1.4, wear=.5)); n = 6 if w.low else 10; W_, RD, DK = M('paintwood', '#e6dfc9', 1.6, wear=.5, dirt=.3), M('paintwood', '#a83224', 1.4, wear=.5), M('plain', '#10161b', 1.)
    for s_ in (-1, 1): chain_(w, (0, 0, 0), (s_ * .35, -4.1, 2.2), .12, .5)
    box_(w, (0, -14.6, 2.7), (2.9, 3.2, 3.4), W_, bevel=.06); box_(w, (0, -14.5, 4.5), (3.5, 4.0, .28), RD, bevel=.05)
    for x in (-.95, 0, .95): box_(w, (x, -12.97, 3.4), (.78, .08, .85), DK, bevel=0)
    for s_ in (-1, 1): box_(w, (s_ * 1.47, -14.3, 3.4), (.08, 1.3, .85), DK, bevel=0)
    w.lathe((.8, -15.4, 4.6), [(.38, 0), (.38, 1.5), (.46, 1.5), (.46, 1.7), (0, 1.7)], RD, n, R=np.array([[1., 0, 0], [0, 0, -1.], [0, 1., 0]]))
    w.pipe([(0, -8.6, .6), (0, -8.7, 5), (.1, -8.9, 9.4)], [.20, .17, .10], TIMBER, n); w.pipe([(0, -8.8, 2.4), (.8, -12.0, 6.6)], [.12, .08], TIMBER, n); w.pipe([(.1, -8.9, 9.1), (0, -4.2, 3.0)], .05, ROPE_, 4); w.pipe([(.1, -8.9, 9.1), (0, -14.5, 4.7)], .05, ROPE_, 4)
    for s_ in (-1, 1): w.pipe([(s_ * 1.9, -17.6, 1.4), (s_ * 1.9, -17.8, 4.3)], .12, IRON, n)
    w.pipe([(-1.9, -17.8, 4.3), (1.9, -17.8, 4.3)], .12, IRON, n); net(w, (-2.3, -17.8, 4.2), (2.3, -17.9, 4.2), 8.5, 31, .5, 6, .8); box_(w, (0, -12.9, 4.9), (.35, .3, .35), IRON, bevel=0)
    for s_ in ((-1, 1) if not w.low else ()):
        for y in (-7.5, -10.2): c = at(np.array((-y - 3.5) / 16), np.array(s_ * .93)); t = np.linspace(0, 2 * pi, 13); w.pipe([tuple(c + V(s_ * .28, .5 * math.cos(q), .5 * math.sin(q) - .5)) for q in t], .17, M('plain', '#17191b', 1.), 6, ends=False)       # tyres
    weeds(w, [tuple(at(np.array(a), np.array(b))) for a in np.linspace(.2, .98, 9) for b in (-.7, 0, .7)], 23, 30, (.8, 3.)); shells(w, [tuple(at(np.array(a), np.array(b))) for a in np.linspace(.2, .95, 9) for b in (-.3, 0, .3)], 24, 30, (.1, .25))
kind('twreck1', twreck1, 900)
def twreck2(w):
    """the top of a mast, 24 m, that sticks out of her: origin where it goes in, out along +z, up is +y. A crow's nest, a yard with rags, and its lantern still burns"""
    n = 7 if w.low else 13; w.pipe([(0, -.4, -3), (0, 0, 0), (0, .5, 9), (.1, 1.4, 18), (.2, 2.4, 24)], [1.25, 1.2, 1.05, .82, .55], TIMBER, n)
    for z in ((3,) if w.low else (2.2, 5.4, 8.8, 13.4)): ring_(w, (0, .06 * z, z), 1.2 - .024 * z, .16, IRON, 2, 14, 5)
    c = V(0, .75, 11.); T_ = np.linspace(0, 2 * pi, 9 if w.low else 19)       # the nest: a tub round the mast
    for z, r in ((0, 1.55), (.9, 1.75), (1.8, 1.8)): w.pipe([tuple(c + V(r * math.cos(t), r * math.sin(t), z)) for t in T_], .10, TIMBER if z else IRON, 5, ends=False)
    for t in np.arange(8 if w.low else 20) / (8 if w.low else 20) * 2 * pi:
        if 1.0 < t < 1.7: continue
        w.pipe([tuple(c + V(1.5 * math.cos(t), 1.5 * math.sin(t), -.1)), tuple(c + V(1.78 * math.cos(t), 1.78 * math.sin(t), 1.9 + .2 * math.sin(t * 7)))], .20 if w.low else .15, M('planks', '#7d6146', 1.4, wear=.4), 4)
    w.pipe([(-7.5, .2, 7.0), (0, 1.0, 7.4), (6.0, 2.3, 7.2)], [.28, .52, .30], TIMBER, n); rags(w, (-7.2, .1, 7.0), (5.6, 2.1, 7.3), 9., 41); w.pipe([(-3.6, .9, 16.4), (3.2, 1.9, 16.6)], [.22, .22], TIMBER, n); rags(w, (-3.4, .8, 16.4), (.6, 1.4, 16.5), 5., 42)
    for x in (-1, 1): w.pipe([(0, 1.5, 17.5), (x * 1.6, 1.0, 9), (x * 3.2, -.6, .4)], .12, ROPE_, 4)
    L_ = V(.2, -1.6, 23.4); g_ = lambda L: [(1.9 * a, 1.9 * b) for a, b in L]; w.pipe([(.2, 2.2, 23.6), (.2, .8, 23.4)], .09, IRON, 4)       # the lantern, bigger than a man
    w.lathe(tuple(L_), g_([(0, 1.35), (.25, 1.25), (.62, .82), (.62, .74)]), IRON, n); w.lathe(tuple(L_), g_([(0, .72), (.40, .70), (.46, .1), (.40, -.5), (0, -.52)]), LAMPO, n); w.lathe(tuple(L_), g_([(0, -.5), (.60, -.5), (.62, -.62), (.3, -.8), (0, -.82)]), IRON, n)
    for t in np.arange(4 if w.low else 6) * 2 * pi / (4 if w.low else 6): w.pipe([tuple(L_ + 1.9 * V(.56 * math.cos(t), .78, .56 * math.sin(t))), tuple(L_ + 1.9 * V(.56 * math.cos(t), -.55, .56 * math.sin(t)))], .09, IRON, 4)
    weeds(w, [(0, .05 * z - .3, z) for z in np.linspace(1, 21, 22)], 43, 40, (1.2, 4.)); shells(w, [(.4 * math.sin(a), .4 * math.cos(a), a * .5) for a in np.arange(10) * .9], 44, 26, (.14, .36))
kind('twreck2', twreck2, 900)
def twreck3(w):
    """a buoy as high as a house, with a light that still burns, on 9 m of chain. Hangs from the chain, 19 m in all; it has turned over, so its lamp is the lowest thing"""
    n = 9 if w.low else 22; RE, WH = M('panel', '#c8402c', 2., wear=.5, dirt=.3), M('panel', '#eadfc6', 2., wear=.5, dirt=.3); chain_(w, (0, 0, 0), (0, -8.6, 0), .20, .85); ring_(w, (0, -8.8, 0), .55, .16, IRON, 0, 16, 6)
    R_ = np.diag([1., -1., -1.]); y0 = -9.2       # built standing, then turned over
    with w.at(0, y0, 0, R=R_):
        w.lathe((0, 0, 0), [(0, 0), (1.3, .05), (2.3, .5), (2.5, .9), (2.5, 1.5)], RE, n); w.lathe((0, 0, 0), [(2.5, 1.5), (2.72, 1.52), (2.72, 1.95), (2.5, 2.0)], IRON, n); w.lathe((0, 0, 0), [(2.5, 2.0), (2.4, 2.5), (1.9, 2.7), (0, 2.72)], RE, n)
        for i in range(4):
            a = i * pi / 2 + pi / 4; p = lambda r, y, a=a: (r * math.cos(a), y, r * math.sin(a)); q = lambda r, y, a=a + pi / 2: (r * math.cos(a), y, r * math.sin(a)); w.pipe([p(1.75, 2.6), p(.72, 7.4)], .13, IRON, 4 if w.low else 7)
            for y, r in ((4.0, 1.46), (5.6, 1.1), (7.3, .74)): w.pipe([p(r, y), q(r, y)], .09, IRON, 4)
            if not w.low: w.pipe([p(1.46, 4.0), q(1.1, 5.6)], .06, IRON, 4)
            w.quad(p(1.42, 4.2), q(1.42, 4.2), q(1.12, 5.5), p(1.12, 5.5), WH if i % 2 else RE); w.quad(q(1.40, 4.2), p(1.40, 4.2), p(1.10, 5.5), q(1.10, 5.5), WH if i % 2 else RE)
        w.lathe((0, 7.4, 0), [(0, 0), (1.0, 0), (1.0, .16), (0, .16)], IRON, n); w.lathe((0, 7.56, 0), [(.50, 0), (.58, .35), (.58, .95), (.42, 1.25), (0, 1.3)], LAMPR, n); w.lathe((0, 8.86, 0), [(.6, 0), (.62, .1), (.2, .42), (0, .44)], IRON, n)
        for i in range(4 if w.low else 6): a = i * 2 * pi / (4 if w.low else 6); w.pipe([(.74 * math.cos(a), .0 + 7.5, .74 * math.sin(a)), (.74 * math.cos(a), 8.6, .74 * math.sin(a)), (.3 * math.cos(a), 9.15, .3 * math.sin(a))], .05, IRON, 4)
    weeds(w, [(2.45 * math.sin(a), y0 - 1.6, 2.45 * math.cos(a)) for a in np.arange(18) * .35], 51, 40, (1., 4.)); shells(w, [(1.9 * math.sin(a), y0 - .3, 1.9 * math.cos(a)) for a in np.arange(18) * .35], 52, 34, (.12, .3))
kind('twreck3', twreck3, 900)
def tnet(w):
    """a torn net with floats, 18 m wide, 14 m long. Origin: the middle of its upper edge; it is held at both ends"""
    net(w, (-9, 0, 0), (9, 0, 0), 13.5, 61, 2.4, 13, 1.35); weeds(w, [(x, -abs(3 * math.sin(x)) - 1.5, .1) for x in np.linspace(-8, 8, 20)], 62, 34, (1.5, 5.5)); w.blob((3.2, -7.4, .4), (1.0, .8, .7), M('grass', '#3d5228', 1.2), 3, .35, 2., 6 if w.low else 10)
kind('tnet', tnet, 700)
def tweed(w):
    """a curtain of dark weed, 9 m wide, up to 20 m long, to hang under her chin, her elbows and the islands. Origin: the middle of its upper edge"""
    q = np.random.RandomState(71); n = 9 if w.low else 26
    for i in range(n):
        x = -4.5 + 9 * (i + .5) / n + q.uniform(-.2, .2); l = q.uniform(9, 20) * (1 - .35 * abs(x) / 4.5); z = q.uniform(-.5, .5); k = 4 if w.low else 8; p = [(x + .35 * math.sin(t * 5 + i) * t, .4 - l * t, z + .5 * math.sin(t * 4 + i * 2) * t) for t in np.linspace(0, 1, k + 1)]; r = q.uniform(.24, .42) * (1.6 if w.low else 1); w.pipe(p, [r * (1 - .85 * t ** 2) for t in np.linspace(0, 1, k + 1)], M('grass', ('#2f4424', '#3a5230', '#263a2a')[i % 3], 1.4), 3 if w.low else 5)
        if not w.low:
            for j in range(2, k - 1, 2): c = V(*p[j]); s_ = 1 if (i + j) % 2 else -1; w.pipe([tuple(c), tuple(c + V(s_ * .6, -.8, .1)), tuple(c + V(s_ * .7, -2.1, .15))], [.14, .16, .02], M('grass', '#40582f', 1.2), 4)       # side leaves
kind('tweed', tweed, 700)
