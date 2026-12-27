"""Second and third street, the squares, the stairs, the bell tower, what stands at the ends of the streets. Run inside vast.py.
A street is given by its middle line (ROUND). u: metres along it from the south, off: metres to the side of it, + is down to the bay. In a spot() +z looks at the bay and +x along the street."""
import shapely.geometry as sg_
def hill():
    hq = np.random.RandomState(404); TAKEN_, HILL = [], {}          # what stands where, so that nothing stands in anything else
    ASHL, ASHD, DARK, CREAMP, PLANK = M('ashlar', '#d3c0a0', 2.2), M('ashlar', '#b9a585', 2.2, dirt=.2), M('plain', '#14110f', 1), plaster(CREAM), M('planks', '#a97f55', 1.4, wear=.4)
    TEAL, REDM, IRON_, PAPER = M('paintwood', '#2f7d7c', 1.4, wear=.4), M('paintwood', '#b8432f', 1.4, wear=.4), M('steel', '#59606a', 1.5, wear=.3), M('plain', '#f3ead4', 1)
    low, hid, look = lambda: W.set(low=True), lambda: W.set(show=False), lambda: W.set(solid=False)
    def block(x0, x1, y0, y1, z0, z1):
        """solid, not seen"""
        with hid(): W.box(((x0 + x1) / 2, y0, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), CREAMP, bevel=0)
    def b0(c, s, m, **k): k.setdefault('bevel', 0); W.box(c, s, m, **k)
    # ------------------------------------------------------------ small things that stand about
    def cat(w):
        c = M('plain', '#ffffff', 1); w.blob((0, .17, 0), (.13, .19, .17), c, 3, .06, 1, 8 if w.low else 12); w.blob((0, .42, .07), (.10, .09, .10), c, 4, .04, 1, 8 if w.low else 12); [w.lathe((s * .055, .48, .06), [(.035, 0), (0, .07)], c, 5) for s in (-1, 1)]; w.pipe([(0, .05, -.15), (.12, .03, -.22), (.24, .04, -.16), (.28, .10, -.10)], [.035, .035, .03, .02], c, 5)
        if not w.low: [w.box((s * .038, .425, .164), (.022, .022, .008), M('plain', '#1d2a18', 1), bevel=0) for s in (-1, 1)]
    def post_(w): w.box((0, 0, 0), (.62, 1.15, .62), CREAMP, bevel=.04); w.box((0, 1.15, 0), (.80, .12, .80), CONC, bevel=.03); w.lathe((0, 1.27, 0), [(.12, 0), (.10, .06), (.24, .16), (.27, .30), (.20, .45), (0, .54)], CONC, 12)
    def balus(w): w.lathe((0, 0, 0), [(.10, 0), (.10, .06), (.06, .10), (.105, .26), (.05, .52), (.08, .62), (.10, .66), (.10, .72)], CONC, 6 if w.low else 8)
    def leaf_(w): door2(0, 0, 0, 0, M('planks', '#ffffff', 1), cut=True)
    def deck(w):
        m = M('canvas', '#ffffff', 1.); [w.beam((s * .3, .02, .5), (s * .3, .95, -.45), .04, .05, OAK) or w.beam((s * .27, .02, -.45), (s * .27, .55, .45), .04, .05, OAK) for s in (-1, 1)]; P = [(.55, .45), (.30, .12), (.36, -.12), (.92, -.42)]
        for (y0, z0), (y1, z1) in zip(P, P[1:]): w.quad((-.27, y0, z0), (.27, y0, z0), (.27, y1, z1), (-.27, y1, z1), m); w.quad((.27, y0, z0), (-.27, y0, z0), (-.27, y1, z1), (.27, y1, z1), m)
    for n_, f_, far_, near_, k_ in (('cat', cat, 60, 12, {}), ('gatepost', post_, 170, 20, dict(big=True)), ('balus', balus, 110, 14, {}), ('hdoor', leaf_, 150, 16, {}), ('deckchair', deck, 70, 14, {})): W.kind(n_, f_, far_, near_, **k_)
    CATS = ['#e08a3a', '#3a3a40', '#f3efe6', '#8d8f96', '#c98f5a']
    def kitty(x, y, z, a=0): W.put('cat', x, y, z, a, hq.uniform(.9, 1.15), CATS[hq.randint(5)])
    def linen(a, b, n=5, cols=('#f6f1e6', '#5aa7c8', '#f4cd7c', '#f6f1e6', '#e88f7a', '#a8d2b0'), sag=.35):
        """washing on a line from a to b"""
        a, b = V(*a), V(*b); cable(a, b, sag, .012, IRN, 7); d = (b - a) / np.linalg.norm(b - a)
        with W.set(flex=.45, solid=False):
            for i in range(n):
                t = .12 + .76 * (i + .5) / n; p = on_line(a, b, sag, t); w = hq.uniform(.55, 1.0); h = hq.uniform(.7, 1.25); c = CLOTH(cols[(i + int(abs(a[0]))) % len(cols)]); p0, p1 = p - d * w / 2, p + d * w / 2; D = V(0, h, 0); W.quad(p0 - D, p1 - D, p1, p0, c); W.quad(p1 - D, p0 - D, p0, p1, c)
    # ------------------------------------------------------------ houses, light enough for a phone: real walls and windows, flat things for the rest
    def front(w, d, kind, seed, col):
        """what makes a shop of a hole in the wall, at the foot of a house w wide and d deep"""
        q_ = np.random.RandomState(seed); z = d / 2; L = w - 1.5; P = PAINT(col, .5); sg = SHOPS[seed % 6]
        with low(), look():
            [b0((x, 0, z - .06), (.10, 2.45, .14), P) for x in (-L / 2 + .05, L / 2 - 1.25, L / 2 - .05)]; b0((-.65, 0, z - .02), (L - 1.3, .84, .30), P); b0((-.65, .84, z + .04), (L - 1.2, .06, .46), OAK); b0((0, 2.30, z - .05), (L, .15, .14), P); [b0((x, .9, z - .10), (.06, 1.4, .08), P) for x in np.linspace(-L / 2, L / 2 - 1.3, max(3, int(L / 1.6) + 1))[1:-1]]
            b0((L / 2 - .65, .02, z - .12), (1.02, 2.1, .05), P.but(tint=np.clip(P.tint * .8, 0, 1))); b0((L / 2 - .65, 1.15, z - .09), (.7, .75, .03), M('plain', '#ffd58a', 1, .35)); s = min(3.4, w * .5); b0((0, 3.22, z + .02), (s + .14, s / 4 + .12, .08), P); pic(sg, 0, 3.28 + s / 8, s, s / 4, z=z + .065, out=.004)
        G_ = dict(fish=['fishbox', 'fishbox', 'lemons'], buns=['bread', 'bread', 'slat'], tea=['lemons', 'limes', 'oranges'], rope=['sack', 'slat', 'sack'], lamp=['jar', 'slat', 'amph'], hair=['slat', 'limes', 'plums'])[sg]
        for i, x in enumerate(np.linspace(-L / 2 + .5, L / 2 - 1.8, max(2, int(L / 1.7)))): W.put(G_[i % 3], x, .90, z + .05, q_.uniform(-6, 6))
        if q_.rand() < .6: X = -L / 2 + .6; b0((X, .40, z + 1.0), (1.5, .06, .9), OAK, solid=False); [b0((X + s * .6, 0, z + 1.0), (.08, .4, .7), OAKD, solid=False) for s in (-1, 1)]; block(X - .75, X + .75, 0, .46, z + .55, z + 1.45); [W.put(q_.choice(['tomato', 'oranges', 'lemons', 'limes', 'plums', 'greens']), X + s * .36, .46, z + 1.0, q_.uniform(-8, 8)) for s in (-1, 1)]
        else: W.put(q_.choice(['barrel2', 'sack', 'amph']), -L / 2 + .3, 0, z + .75, q_.uniform(0, 360)); W.put(q_.choice(['shrubA', 'shrubB', 'agave']), L / 2 + .2, 0, z + .5, 0, 1.2)
    def flatdoor(x, y, z, a, m=None, w=1.2, h=2.2, **k):
        W.put('hdoor', x, y, z, a, 1, np.clip((m or WOODT).tint * 1.25, 0, 1))
    def casa(w, d, h, c, roof, kind, seed, foot=6., garden=False):
        """a house at the present place, front to +z"""
        g = globals(); keep = g['door2']; g['door2'] = flatdoor
        try:
            with low(): house(0, 0, 0, 0, w, d, h, c, roof, None, 'shop' if kind == 'shop' else 'door', seed, foot=foot)
        finally: g['door2'] = keep
        if roof == 'hip': b0((0, h + .01, 0), (w + .8, .06, d + .8), PAINT('#d9ceb6'), solid=False)
        else:
            for a in range(4):          # the top of the ledge under the roof
                L, D = (w, d) if a % 2 == 0 else (d, w)
                with W.at(0, 0, 0, a * 90): W.quad((-L / 2 - .24, h + .07, D / 2 + .24), (L / 2 + .24, h + .07, D / 2 + .24), (L / 2, h + .07, D / 2 - .1), (-L / 2, h + .07, D / 2 - .1), CONC, solid=False)
        q_ = np.random.RandomState(seed + 5)
        if kind == 'shop': front(w, d, kind, seed, q_.choice(['#2f7d7c', '#a8452f', '#2f4f7f', '#c98f2f', '#4f6f3f']))
        else:
            for s in (-1, 1):
                if q_.rand() < .75: W.put(q_.choice(['shrubA', 'shrubB', 'shrubC', 'agave', 'barrel2']), s * (w / 2 - q_.uniform(.7, 1.3)), 0, d / 2 + .55, q_.uniform(0, 360), q_.uniform(.9, 1.4))
            if q_.rand() < .35: W.put('bench', (w / 2 - 1.7) * (1 if q_.rand() < .5 else -1), 0, d / 2 + .5, 0); 
        if q_.rand() < .35:
            with low(), look(), W.at(q_.choice([-1, 1]) * (w / 2 - 1.1), 0, d / 2): vine(0, 1.2, min(h - .5, 5.5), 1.8, 'bougain' if q_.rand() < .5 else 'ivy', seed, .8)
        if roof == 'flat' and not garden: W.put('dish', w * .3, h, -d * .2, q_.uniform(0, 360)); W.put('fan', -w * .3, h + .05, -d * .25, 90) if q_.rand() < .5 else None
    class Street:
        def __init__(s, i): s.L, s.hw, s.y = ROUND[i]; s.l = sg_.LineString(s.L); s.T = s.l.length; s.poly = s.l.buffer(s.hw, cap_style=2, join_style=1, quad_segs=4); s.extra = []; s.open = []; s.houses = []
        def pr(s, u):
            u = min(max(u, 0), s.T - .01); p = s.l.interpolate(u); a, b = s.l.interpolate(max(0, u - .3)), s.l.interpolate(min(s.T, u + .3)); d = V(b.x - a.x, b.y - a.y); d /= np.linalg.norm(d); return V(p.x, p.y), V(-d[1], d[0])
        def xz(s, u, off): p, r_ = s.pr(u); return p + r_ * off
        def yaw(s, u): r_ = s.pr(u)[1]; return math.degrees(math.atan2(r_[0], r_[1]))
        def spot(s, u, off=0., a=0., up=0.): x, z = s.xz(u, off); return W.at(x, s.y + up, z, s.yaw(u) + a)
        def foot(s, u, off, w, d, a=0.):
            x, z = s.xz(u, off); t = math.radians(s.yaw(u) + a); X, Z = V(math.cos(t), -math.sin(t)), V(math.sin(t), math.cos(t)); return sg_.Polygon([V(x, z) + X * i * w / 2 + Z * j * d / 2 for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        def free(s, g): return not any(g.intersection(t).area > .25 for t in TAKEN_)
        def take(s, g): TAKEN_.append(g)
        # a house on the upper side. fwd: how far it steps out into the street
        def house(s, u, w, h, c, roof, kind, seed, d=8., fwd=0., a=0., garden=False, tight=False):
            for k in range(3):
                off = -(s.hw + d / 2 - fwd); g = s.foot(u, off, w - .1, d - .1, a)
                if s.free(g): break
                w -= .8; d -= .5
            else: return False
            s.take(g); s.houses.append((u, w, off, d))
            with s.spot(u, off, a): casa(w, d, h, c, roof, kind, seed, garden=garden)
            return True
    A, B = Street(0), Street(1)
    # the stairs stay free, and so does the other street
    for z in (12, -34): TAKEN_.append(sg_.box(-136.5, z - 3.5, -127, z + 3.5))
    TAKEN_.append(sg_.box(-84.6, -127, -73.9, -112)); TAKEN_.append(B.poly.buffer(.35)); TAKEN_.append(A.poly.buffer(-2.6))
    # ------------------------------------------------------------ ground
    def floor(g, y, m, cell=9.):
        """a floor in small squares: one long piece would lose the fineness of its picture"""
        x0, z0, x1, z1 = g.bounds
        for x in np.arange(math.floor(x0 / cell) * cell, x1, cell):
            for z in np.arange(math.floor(z0 / cell) * cell, z1, cell):
                c = g.intersection(sg_.box(x, z, x + cell, z + cell))
                for e in getattr(c, 'geoms', [c]):
                    if e.geom_type != 'Polygon' or e.area < .02: continue
                    v, t = [], []
                    for tr in _sh.constrained_delaunay_triangles(e).geoms: p = np.array(tr.exterior.coords)[:3]; n = (p[1] - p[0])[0] * (p[2] - p[0])[1] - (p[1] - p[0])[1] * (p[2] - p[0])[0]; k = len(v); v += list(p if n < 0 else p[::-1]); t.append([k, k + 1, k + 2])
                    v = np.array(v); W.mesh(np.c_[v[:, 0], np.full(len(v), y), v[:, 1]], t, v * V(1, -1), m, n=np.tile(V(0, 1, 0), (len(v), 1)), solid=False)
    def ground_(g, y, m, deep=1.4, side=None):
        """a floor to stand on with any outline; side: what one sees of its edge"""
        for e in getattr(g, 'geoms', [g]):
            P = list(e.exterior.coords)[:-1]
            with hid(): W.slab(P, y - deep, y, m)
            floor(e, y, m)
            if side:
                P = np.array(P); P = P[::-1] if np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]) > 0 else P
                for a, b in zip(P, np.roll(P, -1, 0)):
                    n = max(1, int(np.linalg.norm(b - a) / 8))
                    for i in range(n): p, k = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; W.quad((p[0], y - deep, p[1]), (k[0], y - deep, k[1]), (k[0], y, k[1]), (p[0], y, p[1]), side, solid=False)
    def disc(x, z, R, n=20): return sg_.Polygon([(x + math.cos(t) * R, z + math.sin(t) * R) for t in np.linspace(0, 2 * math.pi, n + 1)[:-1]])
    def parapet(P, y, style='wall', deep=0., m=None):
        """along the points P (x, z): what keeps one from falling, and the wall under it"""
        for a, b in zip(P, P[1:]):
            a, b = V(*a), V(*b); L = np.linalg.norm(b - a)
            if L < .2: continue
            an = math.degrees(math.atan2(-(b - a)[1], (b - a)[0])); c = (a + b) / 2
            with low(), W.at(c[0], y, c[1], an):
                if deep: b0((0, -deep, 0), (L + .05, deep, .9), ASHL, skip='y')
                if style is None: continue
                if style == 'wall': b0((0, 0, 0), (L, .95, .5), m or CREAMP, skip='y'); b0((0, .95, 0), (L + .04, .12, .74), CONC)
                elif style == 'balus':
                    b0((0, 0, 0), (L, .18, .5), CONC, skip='y'); b0((0, .90, 0), (L + .04, .14, .5), CONC); block(-L / 2, L / 2, 0, 1.04, -.2, .2); n = max(2, int(L / .55)); [W.put('balus', -L / 2 + (i + .5) * L / n, .18, 0) for i in range(n)]
                elif style == 'hedge':
                    b0((0, 0, 0), (L, .5, .7), ASHL, skip='y'); block(-L / 2, L / 2, 0, 1.1, -.3, .3); [W.put('bush' if hq.rand() < .75 else 'bushB', x, .1, 0, hq.uniform(0, 360), hq.uniform(.75, .95)) for x in np.arange(-L / 2 + .8, L / 2, 1.5)]
                else: b0((0, 0, 0), (L, .16, .4), CONC, skip='y')
    def edge(S, gaps, styles):
        """the side of a street that looks at the bay. gaps: (u from, u to)"""
        G_ = sorted(gaps); cuts = sorted({0., S.T} | {S.l.project(sg_.Point(*p)) for p in S.L} | {u for g in G_ for u in g}); k = 0
        for a, b in zip(cuts, cuts[1:]):
            if b - a < .3: continue
            n = max(1, int(round((b - a) / 9.))); st = styles[k % len(styles)]
            if any(g[0] - .01 <= a and b <= g[1] + .01 for g in G_): st = None
            else: k += 1
            for i in range(n):
                u0, u1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; m0, m1 = S.pr(u0 + .4)[1], S.pr(u1 - .4)[1]; P0, P1 = S.pr(u0)[0] + m0 * (S.hw - .1), S.pr(u1)[0] + m1 * (S.hw - .1); parapet([P0, P1], S.y - (.03 if st is None else 0), st if st is None or hq.rand() < .8 else 'wall', deep=8.)
                if st and (i or a > 0): W.put('gatepost', P0[0], S.y, P0[1], S.yaw(u0 + .4))
    def kerbs(S, side, gaps):
        T_ = np.arange(0, S.T, 6.)
        for u0 in T_:
            for v0, v1 in ((u0, min(S.T, u0 + 6)),):
                if any(v0 < g[1] and v1 > g[0] for g in gaps): 
                    for s0 in np.arange(v0, v1 - .1, 1.): 
                        if not any(s0 < g[1] - .05 and s0 + 1 > g[0] + .05 for g in gaps): strip_(S, side, s0, s0 + 1.)
                    continue
                strip_(S, side, v0, v1)
    def strip_(S, side, a, b):
        c = [S.l.project(sg_.Point(*p)) for p in S.L[1:-1]]; k = [a] + [x for x in c if a + .2 < x < b - .2] + [b]
        for u0, u1 in zip(k, k[1:]):
            if u1 - u0 > .3:
                with low(), S.spot((u0 + u1) / 2, side * (S.hw - .75)): b0((0, -.3, 0), (u1 - u0 + .06, .46, 1.2), CONC, skip='y')
    # ------------------------------------------------------------ rooms one can walk into
    def room(w, d, h, holes, out, inn, t=.35, foot=6., y=0.):
        """four walls with real openings and a ceiling. holes: side (0 front, 1 right, 2 back, 3 left) -> [(left, right, foot, top, arched)]"""
        for s in range(4):
            L, D = (w, d) if s % 2 == 0 else (d, w); H = holes.get(s, [])
            with W.at(0, y, 0, s * 90):
                with look(): wall(L, h, H, out, D / 2, t, out, y0=0); wall(L, 0, [], ASHL, D / 2 + .01, y0=-foot)
                with look(), W.at(0, 0, 0, 180): wall(L - 2 * t, h, [(-b, -a, e, f, g) for a, b, e, f, g in H], inn, -(D / 2 - t), .001, inn)
                X = -L / 2
                for a, b, e, f, g in sorted(H): block(X, a, 0, h, D / 2 - t, D / 2); block(a, b, f, h, D / 2 - t, D / 2); block(a, b, 0, e, D / 2 - t, D / 2) if e > .05 else None; X = b
                block(X, L / 2, 0, h, D / 2 - t, D / 2)
        with look(): W.quad((-w / 2 + t, h, -d / 2 + t), (w / 2 - t, h, -d / 2 + t), (w / 2 - t, h, d / 2 - t), (-w / 2 + t, h, d / 2 - t), OAKD)
        block(-w / 2, w / 2, -foot, .02, -d / 2, d / 2)
    def boards(w, d, m, y=.03, n=None):
        with look(): n = n or int(d / .32); [W.quad((-w / 2, y, -d / 2 + (i + 1) * d / n), (w / 2, y, -d / 2 + (i + 1) * d / n), (w / 2, y, -d / 2 + i * d / n), (-w / 2, y, -d / 2 + i * d / n), m.but(tint=np.clip(m.tint * hq.uniform(.86, 1.06), 0, 1)), uv=[[0, i * .27], [w, i * .27], [w, i * .27 + .25], [0, i * .27 + .25]]) for i in range(n)]
    def flatroof(w, d, y, rim=.42, m=None, gaps=()):
        with low(): b0((0, y, 0), (w + .3, .28, d + .3), CONC, top=m or SLAB); [b0((X, y + .28, Z), (a, rim, c), plaster(WHITE)) for X, Z, a, c, s in ((0, d / 2, w + .3, .3, 0), (0, -d / 2, w + .3, .3, 2), (w / 2, 0, .3, d - .3, 1), (-w / 2, 0, .3, d - .3, 3)) if s not in gaps]
    ns = {**globals(), **locals()}
    for f_ in ('vast_hill_streets.py', 'vast_hill_tower.py', 'vast_hill_ends.py'): exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f_)).read(), f_, 'exec'), ns)
    return HILL
HILL = hill()
