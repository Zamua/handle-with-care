"""How the town in the trees is built up close. Run inside wood.py, after the plain versions of the same things, which stay as what is solid (redo in town.py)."""
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'letters.py')).read(), 'letters.py', 'exec'))
TRIM, MOSSY = M('paintwood', '#e6d3ae', 1.6, wear=.5, dirt=.15), M('leaves', '#b9c98a', 2.)
_plain_text = text
def text(t, c, h, m, a=0, out=.02): (_plain_text if any(ch.isdigit() for ch in t) or W.low else text2)(t, c, h, m, a, out)
# ---------------------------------------------------------------- leaves, ferns, mushrooms: things that come in numbers
for k_ in range(3): W.kind('ball%d' % k_, lambda w, k=k_: crown('branch' if k < 2 else 'olive', (0, 0, 0), (1, .66, 1), 84, .62, 90 + k, .10, ((1, 1, 1), (.82, .98, .74), (1.16, 1.08, .70)), up=.25), 420, 26, big=True, occ=True)
def _fern(w, n=11, s=1.):
    for i in range(n if not w.low else 6):
        f = i * 2.39996; d = V(cos(f), 0, sin(f)); L = s * (.78 + .22 * sin(i * 3.7)); el = .95 - .5 * i / n; P = []; l, u, v, a, b = ATLAS['frond']; p = V(0, 0, 0); side = V(-d[2], 0, d[0]); vs, uv, nn, tn = [], [], [], []; k = 4 if not w.low else 2
        for j in range(k + 1):
            t = j / k; vs += [p - side * L * .17, p + side * L * .17]; uv += [[u + a * .02, v + b * (.01 + .98 * t)], [u + a * .98, v + b * (.01 + .98 * t)]]; nn += [d * .3 + V(0, .9, 0)] * 2; tn += [np.array([.86, 1.02, .70]) * (.55 + .45 * t)] * 2; p = p + (d * cos(el) + V(0, sin(el), 0)) * L / k; el -= 1.5 / k
        tr = [q for j in range(k) for o in (j * 2,) for q in ([o, o + 1, o + 3], [o, o + 3, o + 2])]; w.mesh(vs, tr, uv, M('sprigs', '#ffffff', 1.), n=np.array(nn), tint=np.array(tn))
W.kind('fern', _fern, 75, 16, thin=True); W.kind('fernB', lambda w: _fern(w, 15, 1.7), 95, 20, thin=True, big=True)
def _toad(w):
    for x, z, h, r, c in ((0, 0, .24, .14, '#d9643a'), (.15, .08, .15, .10, '#e08a4a'), (-.11, .11, .11, .08, '#d9643a')): w.lathe((x, 0, z), [(.030, -.03), (.024, h * .6), (.026, h)], CAPU, 7); w.lathe((x, h - .03, z), [(.03, .0), (r * .9, .0), (r, .012), (r * .86, .05), (r * .5, .085), (0, .10)], M('plain', c, .5, dirt=.1), 8 if w.low else 14); [w.dome((x + cos(q) * r * .55, h + .045, z + sin(q) * r * .55), .016, .010, CAPU, 5, 3) for q in (0, 1.9, 3.8, 5)] if not w.low else None
W.kind('toad', _toad, 30, 9)
W.kind('pad', lambda w: w.lathe((0, 0, 0), [(1, .02), (.94, .0), (.0001, .015)], M('leaves', '#c6d98a', 1.6), 12 if w.low else 20, 20, 340), 120, 30)
def liana(x, y, z, L, seed=0):
    q = np.random.RandomState(seed)
    with W.set(solid=False): W.pipe([(x, y, z), (x + .07, y - L * .5, z + .04), (x, y - L, z)], .022, M('bark', '#8a7a58', .6), 4, ends=False); [card('ivy', (x, y - L * i / max(2, int(L / .55)) + .1, z), (cos(i * 2.4) * .30, -1, sin(i * 2.4) * .30), (cos(i * 2.4 + 1.57), 0, sin(i * 2.4 + 1.57)), q.uniform(.7, 1.1), q.uniform(.45, .7), (cos(i * 2.4), .6, sin(i * 2.4)), .3, (1, 1.02, .8), .8, .1) for i in range(max(2, int(L / .55)))]
def fern(x, y, z, s=1., seed=0, n=9): W.put('fernB' if s > 1.2 else 'fern', x, y - .04, z, seed * 57, s * (.75 if s > 1.2 else 1.15))
def bloom(x, y, z, s=1., seed=0): W.put(['daisy_', 'toad', 'weed', 'daisy_'][seed % 4], x, y, z, seed * 77, s * (1.5 if seed % 4 == 1 else 1.1))
W.kind('daisy_', lambda w: crown('daisy', (0, .20, 0), (.34, .20, .34), 14, .42, 4, .12, up=1.4), 60, 12, thin=True)
def canopy(x, y, z, R, seed=0, n=9, m=None, h=.55):
    q = np.random.RandomState(seed); k = int(n * (1.5 if W.low else 3.2))
    for i in range(k): a = i * 2.39996 + q.uniform(-.3, .3); d = R * math.sqrt((i + .3) / k); s = R * (q.uniform(.24, .36) if not W.low else q.uniform(.34, .46)); W.put('ball%d' % q.randint(3), x + cos(a) * d, y + (1 - d / R) * R * h + q.uniform(-.16, .10) * R, z + sin(a) * d, q.uniform(0, 360), s, np.clip(np.array([1, 1, .92]) * q.uniform(.78, 1.05), 0, 1))
    if not W.low:
        for i in range(7): a = i * .9 + q.uniform(-.3, .3); limb([(x, y - R * .25, z), (x + cos(a) * R * .3, y + R * .05, z + sin(a) * R * .3), (x + cos(a) * R * .75, y + R * .18, z + sin(a) * R * .75)], R * .045, R * .012, BARK, 7, solid=False)
# ---------------------------------------------------------------- trunks: ivy, moss and shelves of small fungus climb them
_bole = bole
def bole(x, z, r, h, y0=-5., seed=0, flare=.55, m=None, seg=40, taper=.12, n=None, foot=4.5, lean=0., solid=True, jag=0.):
    if W.low: return _bole(x, z, r, h, y0, seed, flare, m, seg, taper, n, foot, lean, solid, jag)
    with W.set(show=False): rad = _bole(x, z, r, h, y0, seed, flare, m, seg, taper, n, foot, lean, solid, jag)
    with W.set(solid=False): _bole(x, z, r, h, y0, seed, flare, m, int(seg * 1.15), taper, n or max(16, int((h - y0) / 2.2)), foot, lean, False, jag)
    if r < 2 or h > 100 or h < 25 or jag: return rad
    q = np.random.RandomState(seed + 900)
    with W.set(solid=False):
        for s_ in range(4):          # four streaks of ivy
            a0, y = q.uniform(0, 6.28), 0.
            while y < q.uniform(15, 27):
                for _ in range(3): lean = q.uniform(-.55, .55); a = a0 + q.uniform(-.28, .28) * 4 / r; R = float(rad(a, y)) + .05; o = V(sin(a), 0, cos(a)); card('ivy', (x + o[0] * R, y + q.uniform(0, 1.2), z + o[2] * R), (o[0] * .10 + cos(a) * lean, -1, o[2] * .10 - sin(a) * lean), (cos(a), lean, -sin(a)), q.uniform(.7, 1.9), q.uniform(.4, .95), tuple(o + V(0, .5, 0)), .12, (.95, 1., .78), .85, .06)
                y += .95; a0 += q.uniform(-.12, .12)
        for i in range(9): a, y = q.uniform(0, 6.28), q.uniform(1, 30); [small_shelf(x + sin(a + j * .10) * (float(rad(a, y)) - .05), y + j * .34, z + cos(a + j * .10) * (float(rad(a, y)) - .05), q.uniform(.22, .46)) for j in range(q.randint(2, 5))]
    return rad
def small_shelf(x, y, z, r): W.lathe((x, y, z), [(.02, -.22 * r), (r * .8, -.06 * r), (r, .02), (r * .97, .08 * r + .02), (r * .7, .16 * r + .03), (0, .24 * r + .03)], M('plaster', '#d9a066', 1., dirt=.15), 12)
def shelf2(c, t, R, y, r=1.95, seed=0):
    """a bracket fungus one can stand on: pores below, a pale rim, rings of brown above, moss where it meets the bark"""
    x, z = pol(c, t, R); n = 11 if W.low else 28; q = np.random.RandomState(int(y * 7) + seed); m = lambda c_: M('plaster', c_, 1.7, dirt=.10); W.lathe((x, y, z), [(r * 1.00, -.13), (r * 1.02, -.09), (r * 1.03, -.05), (r * 1.0, -.012), (r * .96, .004)], m('#ecd2a0'), n)
    o = V(x - c[0], 0, z - c[1]); o /= np.linalg.norm(o); a0 = math.atan2(o[0], o[2]); a = np.linspace(0, 2 * math.pi, (13 if W.low else 65)); K = ((1.0, -.13, 0), (.94, -.21, .010), (.80, -.31, .028), (.60, -.43, .034), (.36, -.60, .03), (.12, -.86, 0)); K = K[::2] + K[-1:] if W.low else K; v, uv = [], []     # below: gills that run back to the trunk
    for a_, h_, g_ in K:
        for j_, u in enumerate(a): sh = (1 - a_) * .62; e = r * a_ * (1 + .02 * math.sin(u * 5 + seed)); v.append((x - o[0] * r * sh + math.sin(u) * e, y + h_ * r ** .8 - g_ * r * (j_ % 2), z - o[2] * r * sh + math.cos(u) * e)); uv.append((u * r, a_ * r))
    N_ = len(a); T_ = [t_ for k in range(len(K) - 1) for j_ in range(N_ - 1) for b in (k * N_ + j_,) for t_ in ([b, b + N_, b + N_ + 1], [b, b + N_ + 1, b + 1])]; ga = np.array([1.12 if j_ % 2 else .62 for _ in K for j_ in range(N_)])[:, None]; v = np.array(v); nn = np.array([(math.sin(u) * .55, -.85, math.cos(u) * .55) for _ in K for u in a]); f0 = np.cross(v[T_[0][1]] - v[T_[0][0]], v[T_[0][2]] - v[T_[0][0]]); T_ = np.array(T_) if f0 @ nn[0] > 0 else np.array(T_)[:, ::-1]
    W.mesh(v, T_, uv, m('#d9a56c'), n=nn, tint=np.clip(rgb('#d9a56c')[None] * (ga if not W.low else 1) * np.repeat([1.1, .92, .7, .55] if W.low else [1.1, 1., .92, .82, .7, .55], N_)[:, None], 0, 1))
    P = [(r * a, .004 + .016 * (k % 2)) for k, a in enumerate((.96, .88, .80, .70, .60, .48, .34, .16))] + [(.0001, .01)]
    for (a, b), c_ in zip(zip(P, P[1:]), ('#e2a45a', '#c9803f', '#d99a52', '#a85a2c', '#c27a3e', '#8f4a26', '#a85a2c', '#7f4020')): W.lathe((x, y, z), [a, b], m(c_), n)
    if not W.low:
        with W.set(solid=False): [flat('moss', x + q.uniform(-.5, .5) * r, y + .012 + i * .003, z + q.uniform(-.5, .5) * r, .8 * r, .7 * r, q.uniform(0, 360)) for i in range(2)]; [W.put('toad', x + q.uniform(-.8, .8) * r * .8, y + .01, z + q.uniform(-.8, .8) * r * .8, i * 80, q.uniform(.6, 1.)) for i in range(2)]
shelf = redo(shelf, shelf2)
# ---------------------------------------------------------------- decks: board for board
_ring = ring
def ring2(c, r1, r2, t0, t1, y, m=DECK, th=.28, joists=True, step=6.):
    if W.low: return _ring(c, r1, r2, t0, t1, y, m, th, joists, step)
    q = np.random.RandomState(int(r2 * 10 + y)); P = lambda t, r, y_: (c[0] + cos(math.radians(t)) * r, y_, c[1] + sin(math.radians(t)) * r); rows = [r1]; w = 2.7
    while rows[-1] < r2 - .6: rows.append(min(r2, rows[-1] + w) if r2 - rows[-1] > w * 1.45 else r2)
    B = M(NAMES_[m.layer], m.tint, 1.7, wear=.35, dirt=.15); kk = 0
    for ra, rb in zip(rows, rows[1:]):           # boards point at the tree, a round joint every few metres
        n = max(1, int(round(math.radians(t1 - t0) * (ra + rb) / 2 / .34))); e = np.linspace(t0, t1, n + 1); vs, uv, ts, cs, ns, dd = [], [], [], [], [], []
        for i in range(n):
            u, v = e[i], e[i + 1]; g = .010; du = math.degrees(g / rb); d_ = q.uniform(-.010, .006); kk += 1; k = kk % 6; S = B.scale; a, b, c_, d = P(v - du, ra + g, y + d_), P(v - du, rb - g, y + d_), P(u + du, rb - g, y + d_), P(u + du, ra + g, y + d_); o = len(vs); vs += [a, b, c_, d, a, b, c_, d, V(*a) - V(0, .05, 0), V(*b) - V(0, .05, 0), V(*c_) - V(0, .05, 0), V(*d) - V(0, .05, 0)]; x0, x1 = (k + .1) / 6 * S, (k + .9) / 6 * S; L = rb - ra; f = q.uniform(0, 1.7); uv += [(x1, f), (x1, f + L), (x0, f + L), (x0, f)] * 3; ts += [[o, o + 1, o + 2], [o, o + 2, o + 3]] + [t_ for s0, s1 in ((4, 5), (5, 6), (6, 7), (7, 4)) for t_ in ([o + s1, o + s0, o + s0 + 4], [o + s1, o + s0 + 4, o + s1 + 4])]; cm = P((u + v) / 2, (ra + rb) / 2, y); cs += [board_tint(q, B.tint, cm[0], cm[2], y, max(0., (rb - r2 + .1) * 0 + (.6 if rb > r2 - .1 and q.rand() < .3 else 0.)))] * 12; dd += [q.uniform(.05, .55)] * 12; ns += [V(0, 1, 0)] * 12
        W.mesh(vs, ts, uv, B, n=np.array(ns), tint=np.array(cs), dirt=np.array(dd))
    n = max(2, int(math.radians(t1 - t0) * r2 / .7)); e = np.linspace(t0, t1, n + 1)
    for u, v in zip(e, e[1:]): W.quad(P(v, r2 + .02, y - th), P(v, r2 + .02, y - .02), P(u, r2 + .02, y - .02), P(u, r2 + .02, y - th), DECKD, uv=[(0, v), (.28, v), (.28, u), (0, u)]); W.quad(P(u, r1, y - .055), P(u, r2, y - .055), P(v, r2, y - .055), P(v, r1, y - .055), DECKD); W.quad(P(u, r1, y - .06), P(v, r1, y - .06), P(v, r2, y - .06), P(u, r2, y - .06), DARKG)
    for i in range(int(math.radians(t1 - t0) * (r2 * r2 - r1 * r1) / 2 / 5.5)):
        t = q.uniform(t0, t1); u = r2 - (r2 - r1 - .4) * q.uniform(0, 1) ** 1.8 - .25; W.put('fallen', *P(t, u, y + .012), q.uniform(0, 360), q.uniform(.8, 1.6))
        if i % 3 == 0: flat('moss', *P(t, r2 - q.uniform(.4, 1.1), y + .008), q.uniform(.7, 1.6), q.uniform(.3, .6), 90 - t, '#8f8c5c')
    W.pipe([P(t, r2 + .04, y - .02) for t in e], .055, M('bark', '#a58a62', .8), 6, ends=False)
    if joists:
        k = max(2, int((t1 - t0) * math.radians(1) * r2 / 3.4)); closed = (t1 - t0) > 359; lg = M('trunk', '#b08c66', 1.5)
        for i in range(k + (0 if closed else 1)): t = t0 + (t1 - t0) * i / k; W.pipe([P(t, r1 - .6, y - th - .13), P(t, r2 + .35, y - th - .13)], .15, lg, 9); lo = y - th - min(4.4, (r2 - r1) * .95); W.pipe([P(t, r1 - .4, lo), P(t, (r1 + r2) / 2, (lo + y - th) / 2 - .16), P(t, r2 - .5, y - th - .2)], .14, lg, 9); [W.pipe([(V(*P(t, r2 - .62, y - th - .30)) + V(cos(a) * .19, sin(a) * .19, 0)) for a in np.linspace(0, 6.28, 9)], .025, ROPE, 5, ends=False)]
        for i in range(int(math.radians(t1 - t0) * r2 / 1.5)): t = q.uniform(t0, t1); L = q.uniform(.6, 2.2); o = P(t, r2 + .05, y - .2); card('ivy', o, (0, -1, 0), (-sin(math.radians(t)), 0, cos(math.radians(t))), L, L * .6, (cos(math.radians(t)), .4, sin(math.radians(t))), .35, (1, 1, .8), .8, .08)
NAMES_ = LAYERS; ring = redo(ring, ring2)
def ropes2(pts, h=1.05, gap=2., post=.075, wall=True):
    lg = M('trunk', '#b8946c', 1.4); rp = M('wicker', '#d9bd88', .35); q = np.random.RandomState(int(abs(pts[0][0] * 9)))
    def one(p): W.pipe([tuple(V(*p) - V(0, .3, 0)), tuple(V(*p) + V(q.uniform(-.03, .03), h + .14, q.uniform(-.03, .03)))], [post * 1.15, post * .95], lg, 6 if W.low else 9); [W.pipe([tuple(V(*p) + V(cos(a) * post * 1.25, k + .015 * sin(a * 3), sin(a) * post * 1.25)) for a in np.linspace(0, 6.28, 9)], .022, rp, 4, ends=False) for k in ((h, h - .05, h * .52) if not W.low else ())]
    for a, b in zip(pts, pts[1:]):
        a, b = V(*a), V(*b); L = np.linalg.norm(b - a); n = max(1, round(L / gap)); p = [a + (b - a) * i / n for i in range(n + 1)]; [one(e) for e in p[:-1]]
        for u, v in zip(p, p[1:]):
            for k, s in ((h, .10), (h * .52, .14)): W.pipe([u + (v - u) * t + V(0, k - s * 4 * t * (1 - t), 0) for t in np.linspace(0, 1, 7)], .026, rp, 6, ends=False)
    one(pts[-1])
_ropes = ropes
def ropes(pts, h=1.05, gap=2., post=.075, wall=True):
    with W.set(show=False): _ropes(pts, h, gap, post, wall)
    with W.set(solid=False): ropes2(pts, h, gap, post)
# ---------------------------------------------------------------- lamps
def lantern2(x, y, z, drop=.8, s=1.):
    if W.low: W.pipe([(x, y, z), (x, y - drop, z)], .015, IRON, 4, ends=False); W.dome((x, y - drop - .4 * s, z), .18 * s, .32 * s, LAMPG, 7, 3); return
    b = y - drop - .46 * s; W.pipe([(x, y, z), (x, y - drop, z)], .012, IRN, 5, ends=False); W.lathe((x, b, z), [(.045 * s, .04 * s), (.12 * s, .09 * s), (.145 * s, .18 * s), (.12 * s, .29 * s), (.07 * s, .34 * s)], LAMPG, 14); W.lathe((x, b, z), [(0, 0), (.10 * s, .01), (.13 * s, .03 * s), (.12 * s, .07 * s), (.05 * s, .08 * s)], BRZ, 14); W.lathe((x, b + .33 * s, z), [(.17 * s, 0), (.18 * s, .02 * s), (.12 * s, .07 * s), (.05 * s, .10 * s), (.03 * s, .16 * s), (0, .17 * s)], BRZ, 14)
    for a in np.arange(0, 6.2, 1.5708): W.pipe([(x + cos(a) * r_ * s, b + h_ * s, z + sin(a) * r_ * s) for r_, h_ in ((.125, .05), (.17, .14), (.17, .24), (.15, .34))], .008 * max(s, .8), IRN, 5, ends=False)
    if drop > .1 or s >= .9: W.light(x, b + .1, z, '#ffbf78', 1.6 * s)
lantern = redo(lantern, lantern2)
def lpost2(x, y, z, a=0, h=3.2):
    lg = M('trunk', '#b08c66', 1.4)
    with W.at(x, y, z, a): W.pipe([(0, -.2, 0), (.03, h * .4, .02), (-.02, h * .8, -.03), (0, h + .1, -.05)], [.13, .10, .085, .07], lg, 9); W.pipe([(0, h - .3, -.03), (.02, h - .02, .22), (0, h + .04, .55), (0, h - .08, .85)], [.06, .05, .045, .03], lg, 8); W.pipe([(0, h - .95, 0), (.02, h - .55, .22), (0, h - .10, .48)], [.045, .04, .03], lg, 7); [W.pipe([(cos(t) * .11, h - .32 + .012 * t, sin(t) * .11 - .03) for t in np.linspace(0, 18, 40)], .016, ROPE, 4, ends=False)]; lantern2(0, h - .08, .82, .16); W.put('toad', .16, 0, .05, 40, .9)
lpost = redo(lpost, lpost2)
# ---------------------------------------------------------------- the round houses
_hut = hut
def hut2(x, y, z, a, r=2.6, h=3.2, wall=None, roof=None, seed=0, shop=False, brackets=True, sign=None):
    if W.low: return _hut(x, y, z, a, r, h, wall, roof, seed, shop, brackets, None)
    q = np.random.RandomState(seed + 70); c = wall.tint if wall else rgb(q.choice(['#d8a878', '#c98d64', '#8fb0a4', '#cfa05e', '#c9796a'])); m = M('paintwood', np.clip(c * 1.05, 0, 1), 1.5, wear=.4, dirt=.2); roof = roof or q.choice([SHING, SHINGR, SHINGT, SHINGB]); tr = TRIM; lg = M('trunk', '#b08c66', 1.5); dc = q.choice(['#3f7f7a', '#b8503a', '#4f5f90', '#c98a2e'])
    with W.at(x, y, z, a):
        # upright boards, each its own, on a dark core that has a hole where door and counter are
        n = int(2 * pi * r / .24); half = .74 if not shop else 1.16
        for i in range(n):
            t = i / n * 2 * pi; X = sin(t) * r
            if cos(t) > 0 and abs(X) < half + .06: top0, top1 = (2.12 if not shop else 2.3), h + .05
            else: top0, top1 = -.05, h + .05
            tp = [(top0, top1)] + ([(-.05, .82)] if shop and top0 > 1 else [])
            for p0, p1 in tp: W.box((X, p0, cos(t) * r), (.232, p1 - p0, .07), m.but(tint=np.clip(m.tint * q.uniform(.80, 1.08), 0, 1)), R=yaw(math.degrees(t)), bevel=.012, skip='yY')
        W.lathe((0, -.3, 0), [(r + .10, 0), (r + .13, .10), (r + .10, .42), (r + .04, .46)], lg, 30); W.lathe((0, h - .42, 0), [(r + .05, 0), (r + .10, .04), (r + .10, .20), (r + .05, .24)], tr, 34)
        for i in range(8):
            t = (i + .5) / 8 * 2 * pi
            if cos(t) > 0 and abs(sin(t) * r) < half + .15: continue
            W.pipe([(sin(t) * (r + .08), -.3, cos(t) * (r + .08)), (sin(t) * (r + .10), h * .5, cos(t) * (r + .10)), (sin(t) * (r + .08), h - .15, cos(t) * (r + .08))], .085, lg, 9)
        # the roof: rafters, shingle over shingle, a crooked chimney, moss
        R0 = r + .95; prof = lambda v: (R0 * (1 - v) ** .92 * (1 + .10 * np.sin(v * pi)) + .30 * v, h - .46 + (h * 1.22) * v ** 1.12)
        W.lathe((0, 0, 0), [tuple(float(k_) for k_ in prof(v)) for v in np.linspace(.0, 1, 9)], roof.but(tint=np.clip(roof.tint * .7, 0, 1)), 30); W.lathe((0, -.07, 0), [tuple(float(k_) for k_ in prof(v)) for v in np.linspace(.30, .0, 4)], OAKD, 30)
        def F_(u, v): R_, Y_ = prof(v); return np.stack([np.sin(u * 2 * pi) * R_, Y_ + .02, np.cos(u * 2 * pi) * R_], -1)
        tiled(F_, 11, lambda v: 2 * pi * prof(v)[0], roof.but(scale=1.7), .37, .024, seed, 1.45, ((1, 1, 1), (.84, .84, .82), (1.08, .98, .88), (.92, .82, .74), (.86, .98, .74)), flatf=True)
        for i in range(16): t = i / 16 * 2 * pi; W.pipe([(sin(t) * (r - .05), h - .10, cos(t) * (r - .05)), (sin(t) * (R0 - .05), h - .52, cos(t) * (R0 - .05))], .045, lg, 6)
        yt = h * 1.76 - .1; W.lathe((0, yt, 0), [(.36, 0), (.38, .05), (.24, .14), (.10, .22), (.07, .6), (.11, .66), (.0, .84)], BRZ, 14); u = q.uniform(2.2, 4.0); cx_, cz_ = sin(u) * r * .55, cos(u) * r * .55; ys = h + .62; W.pipe([(cx_, ys - .3, cz_), (cx_, ys + .7, cz_), (cx_ * 1.15, ys + 1.05, cz_ * 1.15), (cx_ * 1.15, ys + 1.7, cz_ * 1.15)], .13, M('corrugated', '#8d8272', 1.6), 12); W.lathe((cx_ * 1.15, ys + 1.78, cz_ * 1.15), [(.26, 0), (.20, .08), (0, .20)], M('rusty', '#a58a72', 1.), 12)
        [W.put('weed', *(lambda t, v: (sin(t) * prof(v)[0], prof(v)[1] + .05, cos(t) * prof(v)[0]))(q.uniform(0, 6.28), q.uniform(.05, .5)), q.uniform(0, 360), q.uniform(.6, 1.1)) for _ in range(5)]
        [card('ivy', (sin(t) * (R0 - .04), h - .46, cos(t) * (R0 - .04)), (0, -1, 0), (cos(t), 0, -sin(t)), q.uniform(.5, 1.3), .5, (sin(t), .5, cos(t)), .3, (1, 1, .8), .8, .05) for t in q.uniform(.7, 5.6, 7)]
        with W.at(0, 0, r):
            if shop:
                g = 1.5; bk = M('planks', '#c79a6a', 1.3); W.quad((-1.15, .8, -g), (1.15, .8, -g), (1.15, 2.4, -g), (-1.15, 2.4, -g), bk); W.quad((-1.15, .8, .0), (-1.15, .8, -g), (-1.15, 2.4, -g), (-1.15, 2.4, .0), bk); W.quad((1.15, .8, -g), (1.15, .8, .0), (1.15, 2.4, .0), (1.15, 2.4, -g), bk); W.quad((-1.15, 2.35, -g), (1.15, 2.35, -g), (1.15, 2.35, .0), (-1.15, 2.35, .0), bk)
                board((0, .82, .20), (2.6, .07, .62), OAK, 2); [W.box((X, .80, .06), (.13, 1.58, .15), tr, bevel=.02) for X in (-1.17, 1.17)]; W.box((0, 2.30, .06), (2.47, .14, .15), tr, bevel=.02); [W.pipe([(X, .50, .06), (X, .80, .38)], .03, IRN, 6) for X in (-1, 1)]; awning2(0, 2.95, .10, 0, 2.9, 1.3, q.choice(['#c9482f', '#2f7d7c', '#d49a2c', '#5a5690']), .45)
                goods = dict(BREAD=['bread'], HATS=[], KEYS=['jar'], TEA=['jar']).get(sign, ['jar'])
                for yy in (1.25, 1.75): board((0, yy, -g + .16), (2.2, .035, .30), OAK, 1); [W.put('jar', X, yy + .035, -g + .16, X * 90, q.uniform(1.1, 1.5), q.choice(['#d8a066', '#8fb08a', '#c9503f', '#e8dcc0'])) for X in np.arange(-.95, 1.0, .21)]
                if sign == 'BREAD': [W.put('bread', X, .90, .22, i * 40, .95) for i, X in enumerate((-.75, -.1, .6))]
                elif sign == 'HATS': [W.lathe((X, .89, .22), [(.20, 0), (.20, .012), (.115, .02), (.11, .11 + .03 * i), (.06, .14 + .03 * i), (0, .145 + .03 * i)], M('canvas', c_, .6), 16) for i, (X, c_) in enumerate(((-.85, '#7a4a30'), (-.3, '#c9482f'), (.3, '#3f6f80'), (.85, '#d9b05a')))]
                elif sign == 'KEYS': board((0, 1.18, -.0 - g + .05), (1.9, .9, .02), OAKD, 0); [W.pipe([(X, 1.95 - j * .24, -g + .10), (X, 1.80 - j * .24, -g + .10)], .010, BRZ, 5) or W.lathe((X, 1.97 - j * .24, -g + .10), [(.030, 0), (.030, .008), (.016, .008)], BRZ, 8, R=rot(90)) for X in np.arange(-.8, .9, .16) for j in range(3)]
                else: [W.put(k_, X, .89, .20, X * 50, s_, c_) for X, k_, s_, c_ in ((-.8, 'jar', 1.8, '#c9503f'), (-.45, 'jar', 1.5, '#e8dcc0'), (.2, 'jar', 1.7, '#8fb08a'), (.7, 'jar', 1.8, '#d8a066'))]
                W.put('bulb', 0, 2.3, -.7, 0, 1.3); W.light(0, 1.75, -.55, '#ffbf78', 7.5); W.light(0, 1.9, 1.2, '#ffbf78', 3.2); lantern2(-1.32, 2.0, .20, .06, .8); lantern2(1.32, 2.0, .20, .06, .8)
                for X, f_, s_ in ((-.72, q.choice(['oranges', 'tomato']), 1.), (.02, q.choice(['limes', 'lemons']), 1.), (.76, q.choice(['plums', 'oranges']), 1.)): W.put('slat', X, 0, .34, 0, .86); W.put(f_, X, .14, .34, 0, .86)       # what is sold, in front
            else:
                D = PAINT(dc, .6); [W.box((-.54 + (i + .5) * 1.08 / 6, 0, -.03), (.17, 1.55 + math.sqrt(max(0, .30 - (-.54 + (i + .5) * .18) ** 2)), .05), D.but(tint=np.clip(D.tint * q.uniform(.86, 1.08), 0, 1)), bevel=.012) for i in range(6)]; [W.box((-.04, v, .005), (.94, .07, .02), IRN, bevel=.006) for v in (.35, 1.45)]; W.lathe((.38, 1.0, .0), [(.05, 0), (.045, .02), (.02, .03), (.02, .05), (.045, .06), (.04, .09), (0, .1)], BRZ, 12, R=rot(90)); W.pipe([(-.62, 0, .05), (-.62, 1.55, .05)] + [(cos(t) * .62, 1.55 + sin(t) * .60, .05) for t in np.linspace(pi, 0, 11)][1:] + [(.62, 0, .05)], .085, lg, 9); port2(0, 1.48, -.02, 0, .14, True); board((0, -.02, .36), (1.5, .06, .60), OAK, 3); lantern2(.98, 2.0, .16, .06, .8); W.light(.80, 1.75, .75, '#ffbf78', 3.6); board((-1.30, .42, .16), (.95, .05, .34), OAK, 2); [W.box((-1.30 + e, 0, .16), (.06, .42, .28), OAKD, bevel=.01) for e in (-.38, .38)]; [W.put('jar', -1.62 + k * .21, .47, .16, k * 70, q.uniform(1.0, 1.5), q.choice(['#d8a066', '#8fb08a', '#c9503f', '#e8dcc0'])) for k in range(4)]; W.lathe((.98, 0, .55), [(.15, 0), (.21, .30), (.23, .31), (.20, .27), (0, .27)], M('wicker', '#c99f63', .4), 12); W.put('daisy_', .98, .26, .55, 0, .8)
        for t in ((-62, 62) if not shop else (-78, 78)) + (180,):
            with W.at(sin(math.radians(t)) * (r + .03), 1.05, cos(math.radians(t)) * (r + .03), t): port2(0, .55, .02, 0, .38, q.uniform() < .8); W.mesh([(0, .55, .058)] + [(cos(e_) * .36, .55 + sin(e_) * .36, .058) for e_ in np.linspace(0, 6.2832, 21)], [[0, 1 + i_, 2 + i_] for i_ in range(20)], [(0, 0)] * 22, M('plain', '#ffc070', 1, .52), solid=False); [W.box((0, .55 - (.36 if v_ else .018), .07), (.036 if v_ else .72, .72 if v_ else .036, .03), OAKD, bevel=0, solid=False) for v_ in (0, 1)]; W.put('fbox', 0, -.02, .02, 0, (.95, 1, 1)); [W.box((s * .72, .10, .05), (.34, .92, .05), PAINT(dc, .6), bevel=.015) for s in (-1, 1)]
        if sign: L = len(sign) * .30 + .55; W.box((0, h + .22, r + .80), (L, .62, .09), M('paintwood', '#2f4f4c', 1.2, wear=.3), bevel=.03); [W.box((0, h + .22 + e, r + .80), (L + .06, .05, .12), BRZ, bevel=.01) for e in (0, .57)]; text2(sign, (0, h + .56, r + .855), .36, M('plain', '#ffe2a0', 2, .40)); [W.pipe([(s * L * .4, h + .84, r + .80), (s * L * .3, h + 1.15, r * .72)], .02, IRN, 5) for s in (-1, 1)]; W.light(0, h + .5, r + 1.3, '#ffcf90', .7)
        if brackets:
            f = lambda t, d: (sin(math.radians(t)) * (r + d), 0, cos(math.radians(t)) * (r + d)); g_ = 58 if shop else 40; W.put('barrel2', *f(g_, .55), q.uniform(0, 360), .9); [W.put('sack', *f(g_ + 13 + i * 9, .5 + .1 * (i % 2)), i * 70, .95) for i in range(2)]; W.put(q.choice(['shrubA', 'shrubB', 'shrubC']), *f(-g_, .55), 0, 1.); [W.put('slat', *f(-g_ - 15, .6)[:1], .16 * i, f(-g_ - 15, .6)[2], -g_ - 15 + i * 6, 1.) for i in range(3)]; W.put(q.choice(['oranges', 'lemons', 'plums', 'limes', 'tomato']), f(-g_ - 15, .6)[0], .48, f(-g_ - 15, .6)[2], -g_ - 15, 1.)
        if brackets: [W.pipe([(X, -2.9, -r * .7), (X, -1.3, -r * .02), (X, -.3, r * .6)], .13, lg, 9) for X in (-r * .55, r * .55)]
hut = redo(hut, hut2)
# ---------------------------------------------------------------- felled wood, stumps, bridge boards
_filmlog = filmlog
def filmlog2(x, y, z, a, r=1.1, L=9.):
    """a felled tree in cling film with straps and a label"""
    if W.low: return _filmlog(x, y, z, a, r, L)
    with W.at(x, y + r, z, a):
        R = rot(0, 0, 90); q = np.random.RandomState(int(abs(x * 3))); t = np.linspace(0, 2 * pi, 27); X = np.linspace(-L / 2, L / 2, int(L * 2.2)); P = [(u, cos(k) * r * (1 + .035 * sin(k * 5 + u) + .02 * sin(u * 3 + k * 2)), sin(k) * r * (1 + .035 * sin(k * 5 + u) + .02 * sin(u * 3 + k * 2))) for u in X for k in t]; o = len(t); T_ = [e for i in range(len(X) - 1) for j in range(o - 1) for e in ([i * o + j, i * o + j + 1, (i + 1) * o + j + 1], [i * o + j, (i + 1) * o + j + 1, (i + 1) * o + j])]; W.mesh(P, T_, [(k * r, u) for u in X for k in t], BARK.but(scale=3.), n=np.array([(0, cos(k), sin(k)) for u in X for k in t]))
        for e in np.arange(.7, L - 1.4, 1.75): W.lathe((L / 2 - e, 0, 0), [(r * 1.03, 0), (r * 1.07, .05), (r * 1.055, .3), (r * 1.075, .55), (r * 1.06, .74), (r * 1.03, .80)], M('plain', q.choice(['#a7aba0', '#98a097', '#b5b3a2']), .30, wet=.25, dirt=.4), 26, R=R); W.lathe((L / 2 - e - .35, 0, 0), [(r * 1.08, 0), (r * 1.09, .01), (r * 1.09, .09), (r * 1.08, .10)], M('canvas', '#a8602e', .5, dirt=.3), 26, R=R); W.box((L / 2 - e - .55, r * .70, r * .88), (.16, .12, .06), IRN, bevel=.01)
        for s in (-1, 1): [W.lathe((s * L / 2, 0, 0), [(r * a_, 0), (r * b_, 0)], M('planks', c_, 1.2), 26, R=rot(0, 0, 90 if s < 0 else -90)) for a_, b_, c_ in ((1.0, .93, '#7a5236'), (.93, .74, '#efc48c'), (.74, .70, '#c98f52'), (.70, .48, '#f3cf9c'), (.48, .44, '#c98f52'), (.44, .20, '#efc48c'), (.20, .0001, '#c98f52'))]
        W.box((0, r * .12, r * 1.115), (1.7, .9, .03), M('cardboard', '#ffffff', 1.) if False else M('plain', '#f3ead6', 2, 0, dirt=.2), bevel=.006); text2('STOWE', (0, r * .12 + .58, r * 1.13), .40, M('plain', '#24406f', 2)); W.box((0, r * .12 + .12, r * 1.133), (1.2, .06, .01), M('plain', '#24406f', 2), bevel=0)
        [W.box((s * L * .32, -r, k * r * .62), (.5, .26, .34), OAKD, bevel=.03) for s in (-1, 1) for k in (-1, 1)]
filmlog = redo(filmlog, filmlog2)
_rings = rings
def rings2(c, y, R, n, seed=0, seg=40, out=True):
    if W.low: return _rings(c, y, R, n, seed, seg, out)
    q = np.random.RandomState(seed); e = np.r_[R, np.sort(q.uniform(.10, 1, int(n * 1.8) - 1) ** .8)[::-1] * R * .97, .0001]; seg = max(seg, 44); t = np.linspace(0, 2 * pi, seg + 1); wob = lambda a, k: a * (1 + .018 * np.sin(t * 3 + seed) + .010 * np.sin(t * 7 + k * .3))
    for i, (a, b) in enumerate(zip(e, e[1:])):
        ra, rb = (wob(a, i) if i else np.full(seg + 1, a)), wob(b, i + 1); v = np.r_[np.c_[c[0] + np.sin(t) * ra, np.full(seg + 1, y + .004), c[1] + np.cos(t) * ra], np.c_[c[0] + np.sin(t) * rb, np.full(seg + 1, y + .004), c[1] + np.cos(t) * rb]]; j = np.arange(seg); T_ = np.r_[np.c_[j, j + 1, seg + 1 + j + 1], np.c_[j, seg + 1 + j + 1, seg + 1 + j]]; W.mesh(v, T_, v[:, [0, 2]], M('sand' if False else 'plaster', ['#e6b67a', '#cf9558', '#eec48c', '#bf8448'][i % 4] if i else '#8a5c3a', 2.2, dirt=.12), n=np.tile(V(0, 1, 0), (len(v), 1)))
    for k in range(int(4 + R)): f = q.uniform(0, 6.28); L = q.uniform(.35, .8) * R; w = .012 + R * .003; d = V(cos(f), 0, sin(f)); s = V(-d[2], 0, d[0]); o = V(c[0], y + .009, c[1]) + d * R * q.uniform(.05, .2); W.mesh([o - s * w, o + s * w, o + d * L], [[0, 1, 2], [0, 2, 1]], [(0, 0), (.1, 0), (0, 1)], DARKG, n=np.tile(V(0, 1, 0), (3, 1)))
rings = redo(rings, rings2)
def steps3(x, y, z, a, w, rise, n, run=.42, m=None):
    lg = M('trunk', '#b08c66', 1.5)
    with W.at(x, y, z, a):
        for i in range(n): board((0, rise * (i + 1) / n - .09, run * (i + .5)), (w, .088, run + .05), OAK, i); W.box((0, rise * i / n - .02, run * i + .04), (w - .3, rise / n - .06, .04), OAKD, bevel=0)
        for s in (-1, 0, 1): W.beam((s * w * .46, -.25, .02), (s * w * .46, rise - .25, run * n), .16, .26, lg.but(scale=1.4))
        for s in (-1, 1): P = [V(s * w * .48, rise * t, run * n * t) for t in np.linspace(0, 1, 3)]; [W.pipe([tuple(p - V(0, .3, 0)), tuple(p + V(0, 1.05, 0))], .06, lg, 8) for p in P]; W.pipe([tuple(p + V(0, 1.0, 0)) for p in P], .045, lg, 7)
steps = redo(steps.plain if hasattr(steps, 'plain') else steps, steps3)
