# houses one can walk into: a big room behind glass on the street, stairs up to the roof, and what the room is for
OAKF, CREAM, TERZ, CLEAR = M('planks', '#d8a878', 1.8, wear=.1), M('plaster', '#fff0da', 2.), M('slabs', '#f3e6cf', 1.6), M('plain', '#a8dce8', 1, .12)
FOLK = []        # who stands about in the rooms: x, y, z, where he looks, what he does
def folk_(x, z, a, act='stand', y=0.):
    p = W.world(x, y, z); q = W.world(x + sin(math.radians(a)), y, z + cos(math.radians(a))); FOLK.append([round(float(p[0]), 2), round(float(p[1]), 2), round(float(p[2]), 2), round(math.degrees(math.atan2(q[0] - p[0], q[2] - p[2])), 1), act])
def wellstairs(x0, z0, y0, K, S=6.4, tint='#f5c9a6'):
    """a stairwell of S by S with its low corner at x0, z0: K times round, 3.6 up each time. In at the corner +x +z, looking to +x; out on the roof at the same corner"""
    x1, z1, r, m = x0 + S, z0 + S, 1.9, M('plaster', tint, 2.4); top = y0 + 3.6 * K; H = 3.6 * K + 2.9; t = .24
    W.box((x0 - t / 2, y0, (z0 + z1) / 2), (t, H, S + 2 * t), m, bevel=0); W.box(((x0 + x1) / 2, y0, z0 - t / 2), (S, H, t), m, bevel=0); W.box(((x0 + x1) / 2, y0, z1 + t / 2), (S, H, t), m, bevel=0)
    W.box((x1 + t / 2, y0, (z0 + z1 - r) / 2 - t / 2), (t, H, S - r + t), m, bevel=0); W.box((x1 + t / 2, y0 + 2.7, z1 - r / 2 + t / 2), (t, 3.6 * K - 2.7, r + t), m, bevel=0); W.box((x1 + t / 2, top + 2.5, z1 - r / 2 + t / 2), (t, .4, r + t), m, bevel=0); W.box(((x0 + x1) / 2, top + 2.9, (z0 + z1) / 2), (S + 1.0, .22, S + 1.0), WHT, bevel=.03)
    with W.set(group='small'): steps_(x0, z0, x1, z1, y0, K, S, r, top)
def steps_(x0, z0, x1, z1, y0, K, S, r, top):
    C = [(x1 - r / 2, z1 - r / 2), (x0 + r / 2, z1 - r / 2), (x0 + r / 2, z0 + r / 2), (x1 - r / 2, z0 + r / 2)]; st, L = 5, S - 2 * r
    for k in range(4 * K + 1):
        y = y0 + .9 * k; (cx, cz) = C[k % 4]; k and W.box((cx, y - .16, cz), (r, .16, r), OAKF, bevel=0)
        if k == 4 * K: break
        dx, dz = [(-1, 0), (0, -1), (1, 0), (0, 1)][k % 4]
        for i in range(st): u = r / 2 + (i + .5) * L / st; W.box((cx + dx * u, y + .18 * (i + 1) - .16, cz + dz * u), (L / st + .02 if dx else r, .16, L / st + .02 if dz else r), OAKF, bevel=0)
        nx, nz = [(0, -1), (1, 0), (0, 1), (-1, 0)][k % 4]; W.beam((cx + dx * r / 2 + nx * r / 2, y + 1.0, cz + dz * r / 2 + nz * r / 2), (cx + dx * (r / 2 + L) + nx * r / 2, y + 1.9, cz + dz * (r / 2 + L) + nz * r / 2), .07, .07, CHROME, bevel=0, solid=False)
        k % 4 == 1 and (W.quad((x0 + .02, y + 1.0, z1 - .4), (x0 + .02, y + 1.0, z1 - 1.5), (x0 + .02, y + 2.2, z1 - 1.5), (x0 + .02, y + 2.2, z1 - .4), M('plain', '#ffdf9e', 1, .55), solid=False), W.light((x0 + x1) / 2, y + 1.8, (z0 + z1) / 2, '#ffd9a0', 9.))
    [W.box(((x0 + x1) / 2 + sx * L / 2, y0 + 1., (z0 + z1) / 2 + sz * L / 2), (.08, 3.6 * K, .08), WHT, bevel=0) for sx in (-1, 1) for sz in (-1, 1)]; W.light(x1 + 1.2, top + 2.0, z1 - 1, '#ffd9a0', 1.8)
def openflat(kind, K, tint, front, name, floor=OAKF, wall='#f5c9a6'):
    """-> a builder for LOT. front: the side with the glass; name: its sign; K: storeys of 3.6 m"""
    def f(x, z, w, d, seed, face):
        A = dict(S=0, N=180, E=90, W=-90)[front]; (w, d) = (w, d) if A in (0, 180) else (d, w); X, Z, b = w / 2, d / 2, Y + .16; y1 = b + 3.6 * K; S = 6.4; wx, wz = -X + .4, -Z + .4; wm = M('plaster', wall, 2.6); G_ = dict(b=b, X=X, Z=Z, x0=-X + .3, z0=-Z + .3, wx=wx + S + .3, wz=wz + S + .3)
        ROOFS.append((x, z, w if A in (0, 180) else d, d if A in (0, 180) else w, y1, seed, face, tint))
        with W.at(x, 0, z, A):
            flat_(-X, X, -Z, Z, floor, b, .012); C = Y + 4.7
            for a0, a1, c0, c1 in ((wx + S, X, -Z, Z), (-X, wx + S, wz + S, Z)): W.quad((a0, C, c0), (a1, C, c0), (a1, C, c1), (a0, C, c1), CREAM); W.box(((a0 + a1) / 2, y1 - .4, (c0 + c1) / 2), (a1 - a0, .4, c1 - c0), WALK, bevel=0)
            W.box((-X + .15, b, 0), (.3, 4.84, d), wm, bevel=0); W.box((X - .15, b, 0), (.3, 4.84, d), wm, bevel=0); W.box((0, b, -Z + .15), (w, 4.84, .3), wm, bevel=0); wellstairs(wx, wz, b, K, S, wall); r_, xe, ze = 1.9, wx + S, wz + S - .95; cs = [(xe - r_ / 2, wz + S - r_ / 2), (wx + r_ / 2, wz + S - r_ / 2), (wx + r_ / 2, wz + r_ / 2), (xe - r_ / 2, wz + r_ / 2)]; way = [(0, b, Z + 2.6), (0, b, Z - 2.4), (xe + 1.6, b, ze)] + [(cs[k % 4][0], b + .9 * k, cs[k % 4][1]) for k in range(4 * K + 1)] + [(xe + 1.6, y1, ze)]; E_('way', 0, b, 0, walk=1, w=[[round(float(v), 2) for v in W.world(*p)] for p in way])
            col = [-X + .3, -X * .5, -1.6, 1.6, X * .5, X - .3]; [W.box((t, b, Z - .2), (.4, 4.84, .4), WHT, bevel=.03) for t in col]; [(W.box(((p + q_) / 2, b, Z - .16), (q_ - p - .4, 3.3, .08), CLEAR, bevel=0), W.box(((p + q_) / 2, b, Z - .16), (q_ - p - .4, .5, .16), M('paintwood', tint, 1.3, wear=.2), bevel=.02)) for p, q_ in zip(col, col[1:]) if p != -1.6]; W.box((0, b + 3.3, Z - .16), (w - .6, 1.5, .2), M('paintwood', tint, 1.3, wear=.2), bevel=0)
            sign(name, 0, b + 4.05, Z + .1, 0, 6.6 if name in WIDE else 1.4, 1.2 if name in WIDE else 1.4, .5) if name in WIDE else sign(name, X * .5, b + 7.2, Z + 1.2, 90, 1.7, 6.8, .55, .3); W.box((0, b + 3.25, Z + .9), (4.4, .16, 2.0), WHT, bevel=.03); W.box((0, b + 3.22, Z + 1.85), (4.4, .1, .08), neon('gold', .7), bevel=0, solid=False)
            hides_(w, d, Y + 5, y1); P, _ = poly('box', w, d); shaft(P, False, Y + 5, y1, [1, 3, 6, 7][seed % 4], tint, .35); [W.box((sx * X, Y + 4.86, sz * Z), (.5 if sx else w - .5, .3, .5 if sz else d + .5), WHT, bevel=0, solid=False) for sx, sz in ((-1, 0), (1, 0), (0, -1), (0, 1))]; [W.beam((P[i][0] * .985, y1, P[i][1] * .985), (P[(i + 1) % 4][0] * .985, y1, P[(i + 1) % 4][1] * .985), .34, 1.0, WHT, bevel=0) for i in range(4)]
            greens([(X * .9, Z * .9), (X * .9, -Z * .9), (0, Z * .9)], y1, 7, seed + K, (.6, 1.2)); W.put('cafe', X * .3, y1, Z * .3, 30, 1., '#8fdccf'); W.put('cafe', X * .6, y1, -Z * .2, 80, 1., '#ffe08a'); W.put('benchC', X * .2, y1, -Z * .7, 0); W.put('lampB', X * .8, y1, 0); W.light(X * .8, y1 + 3.4, 0, '#ffdca0', 2.)
            for t, u in ((-X * .45, Z * .45), (X * .5, Z * .45), (X * .5, -Z * .4), (X * .02, -Z * .05)): W.light(t, b + 2.7, u, '#ffe2bd', 24.); W.lathe((t, b + 4.1, u), [(.55, 0), (.6, .06), (.5, .12), (.08, .4), (.05, .45)], M('plain', '#ffe6b0', 1, .9), 20, solid=False)
            with W.set(group='small'): kind(**G_)
        for n, (X_, Z_, A_, L_) in dict(N=(0, -1, 180, 0), S=(0, 1, 0, 0), E=(1, 0, 90, 1), W=(-1, 0, -90, 1)).items():
            if n in face and n != front: hw, hd = (w / 2, d / 2) if A in (0, 180) else (d / 2, w / 2); fronts(x + X_ * hw, z + Z_ * hd, A_, 2 * hd if L_ else 2 * hw)
    return f
PAN = lambda c, s=1.6, **k: M('panel', c, s, **k)
def table_(x, z, r=.7, c='#ffffff'):
    W.lathe((x, 0, z), [(r * .5, 0), (r * .5, .04), (.06, .08), (.06, .72), (r, .74), (r, .80), (0, .80)], PAN(c, 1.4), 22); [W.lathe((x + sin(t) * (r + .55), 0, z + cos(t) * (r + .55)), [(.2, 0), (.05, .04), (.05, .44), (.26, .46), (.26, .54), (0, .54)], PAN('#ff7a5c', 1.4), 14) for t in (.4, 2.5, 4.6)]
def counter(x, z, L, a, c='#2f7f86'):
    with W.at(x, 0, z, a): W.box((0, 0, 0), (L, 1.0, .7), PAN(c), bevel=.05); W.box((0, 1.0, 0), (L + .2, .08, .9), OAKF, bevel=.02)
def r_cake(b, X, Z, x0, z0, wx, wz):
    with W.at(0, b, 0):
        counter(X * .35, -Z * .55, X * 1.0, 0, '#ff8fb4'); q = np.random.RandomState(4); folk_(X * .35, -Z * .55 - 1.1, 0, 'talk'); folk_(X * .2, -Z * .55 + 1.4, 180); folk_(X * .45, -Z * .55 + 1.5, 190)
        # cakes in all colors under glass, and one as high as a house in the middle
        for i in range(9): u = X * .35 - X * .44 + i * X * .11; c = ['#ff9fc0', '#fff0d0', '#8fdccf', '#c08a5a', '#ffd070'][i % 5]; W.lathe((u, 1.08, -Z * .55), [(0, 0), (.28, 0), (.28, .05), (.05, .06), (.05, .16), (.24, .16), (.24, .40), (.18, .46), (0, .46)], M('plain', c, 1), 16, solid=False); W.blob((u, 1.60, -Z * .55), .06, M('plain', '#e2333a', 1), i, .05, 1, 7)
        for i, (r, h, c) in enumerate(((2.0, .9, '#ff9fc0'), (1.55, .8, '#fff4e0'), (1.1, .75, '#8fdccf'), (.65, .7, '#ffd070'))): y = [0, .9, 1.7, 2.45][i]; W.lathe((-X * .1, y + .15, Z * .2), [(0, 0), (r, 0), (r + .05, .1), (r, h - .12), (r - .12, h), (0, h)], M('plain', c, 1), 40); [W.blob((-X * .1 + sin(t) * (r - .12), y + .15 + h + .08, Z * .2 + cos(t) * (r - .12)), .13, M('plain', '#ffffff' if i % 2 else '#ff5a7a', 1), i, .05, 1, 8) for t in np.linspace(0, 6.28, int(r * 7) + 2)[:-1]]
        for x, z in ((X * .55, Z * .1), (X * .6, Z * .6), (-X * .6, Z * .55), (-X * .65, Z * .15), (X * .25, Z * .65)): table_(x, z); W.lathe((x, .80, z), [(0, 0), (.16, 0), (.16, .10), (0, .12)], M('plain', '#ffcfe0', 1), 14, solid=False)
        folk_(X * .55 + 1.2, Z * .1 + 1, 220, 'talk'); folk_(-X * .6 - 1.2, Z * .55, 90)
def r_arcade(b, X, Z, x0, z0, wx, wz):
    S_ = ['robot', 'toast', 'cake', 'hats', 'soup', 'socks', 'mop', 'noodle']
    def machine(x, z, a, k):
        c = ['#ff3f8e', '#22a8d8', '#ffb02a', '#5fc06a', '#a45cff'][k % 5]
        with W.at(x, 0, z, a): W.box((0, 0, 0), (.95, 1.9, .8), PAN(c), bevel=.05); W.box((0, .95, .5), (.9, .10, .35), DARK, bevel=.02); u, v, uw, vh = CITY[S_[k % 8]]; W.quad((-.38, 1.12, .415), (.38, 1.12, .415), (.38, 1.62, .415), (-.38, 1.62, .415), M('screen', '#ffffff', 1, .6), uv=[[u + uw * .3, v], [u + uw * .7, v], [u + uw * .7, v + vh], [u + uw * .3, v + vh]], solid=False); W.box((0, 1.72, .42), (.8, .14, .05), neon(['pink', 'cyan', 'gold', 'lime', 'violet'][k % 5], .9), bevel=0, solid=False); [W.lathe((e * .22, 1.05, .55), [(.05, 0), (.05, .03), (0, .04)], M('plain', '#ff4a35' if e > 0 else '#ffd23a', 1), 8, solid=False) for e in (-1, 0, 1)]
    with W.at(0, b, 0):
        n = 0
        for r, z in enumerate((-Z * .15, Z * .35)):
            for i in range(7): x = X * .02 + i * 1.5; [machine(x, z + s * .42, 0 if s > 0 else 180, n + (s > 0) * 3) for s in (-1, 1)]; n += 1
        for i in range(8): machine(X - .8, -Z * .8 + i * 1.5 + 2, -90, i * 3)
        # a floor that lights up under the feet, and a claw machine as big as a bus stop
        for i in range(5):
            for j in range(5): c = ['pink', 'cyan', 'gold', 'violet', 'lime'][(i * 2 + j) % 5]; W.box((-X * .55 + (i - 2) * 1.15, 0, Z * .4 + (j - 2) * 1.15), (1.1, .12, 1.1), neon(c, .55), bevel=0)
        with W.at(X * .25, 0, -Z * .72): W.box((0, 0, 0), (4.4, 1.0, 2.4), PAN('#ff5f8a'), bevel=.05); [W.box((sx * 2.1, 1.0, sz * 1.1), (.12, 2.2, .12), CHROME, bevel=0) for sx in (-1, 1) for sz in (-1, 1)]; W.box((0, 3.2, 0), (4.4, .35, 2.4), PAN('#ff5f8a'), bevel=.04); q = np.random.RandomState(3); [W.blob((q.uniform(-1.9, 1.9), 1.2 + q.uniform(0, .3), q.uniform(-.9, .9)), .28, M('cloth', str(q.choice(['#ff9f6a', '#8fdccf', '#ffe08a', '#d9a7ec', '#a9d6f6'])), .8), i, .1, 1, 9) for i in range(34)]; W.pipe([(.6, 3.2, 0), (.6, 2.3, 0)], .03, CHROME, 6); [W.pipe([(.6, 2.3, 0), (.6 + sin(t) * .3, 2.1, cos(t) * .3), (.6 + sin(t) * .12, 1.8, cos(t) * .12)], .025, CHROME, 5) for t in (0, 2.1, 4.2)]
        W.light(-X * .55, 1.2, Z * .4, '#c070ff', 9.); W.light(X * .4, 1.8, 0, '#40c8ff', 9.); folk_(-X * .55, Z * .4, 0, 'talk', .12); folk_(-X * .55 + 1.6, Z * .4 - 1, 270, 'stand', .12); folk_(X * .02 + 1.5, Z * .35 + 1.6, 180, 'talk'); folk_(X * .02 + 6, -Z * .15 - 1.6, 0); folk_(X * .25, -Z * .72 + 2.1, 180, 'talk')
def r_socks(b, X, Z, x0, z0, wx, wz):
    q = np.random.RandomState(12); cs = ['#ff6a5a', '#5ac0c8', '#ffd05a', '#8a78e0', '#8fd07a', '#ff9fc0', '#f4f0e8']
    def sock(x, y, z, c, a=0, s=1.): W.pipe([(x, y, z), (x, y - .34 * s, z), (x + cos(a) * .06, y - .44 * s, z + sin(a) * .06), (x + cos(a) * .24 * s, y - .48 * s, z + sin(a) * .24 * s)], [.075 * s, .07 * s, .08 * s, .06 * s], M('cloth', c, .6), 7, solid=False)
    with W.at(0, b, 0):
        for j, z in enumerate((-Z * .1, Z * .2, Z * .5)):        # washing lines full of socks across the whole room
            y = 3.4 - .25 * (j % 2); W.pipe([(-X + .4, y, z), (0, y - .3, z), (X - .4, y, z)], .015, DARK, 4, solid=False); [sock(t, y - .3 * (1 - (t / X) ** 2), z, cs[q.randint(7)], q.uniform(0, 6)) for t in np.arange(-X + 1.2, X - 1, .62)]
        for j, z in enumerate((-Z * .35, Z * .05, Z * .45)):     # shelves
            for s in (-1, 1): W.box((X * .42 + s * 3.0, 0, z), (4.6, 1.5, .7), M('planks', '#c99c6c', 1.4), bevel=.03); [W.box((X * .42 + s * 3.0 + (i - 3) * .62, 1.5, z), (.5, .16 + .14 * q.randint(1, 4), .42), M('cloth', cs[q.randint(7)], .7), bevel=.04) for i in range(7)]
        W.lathe((-X * .5, 0, Z * .35), [(0, 0), (2.3, 0), (1.9, .7), (1.2, 1.35), (.5, 1.8), (0, 1.9)], M('cloth', '#f4e8e0', .8), 20); [W.blob((-X * .5 + sin(t) * r, .1 + (2.3 - r) * .85, Z * .35 + cos(t) * r), .24, M('cloth', cs[q.randint(7)], .7), i, .2, 1, 8) for i, (t, r) in enumerate((q.uniform(0, 6.28), 2.25 * q.uniform(0, 1) ** .6) for _ in range(60))]
        counter(X * .5, -Z * .72, 5., 0, '#8a78c0'); folk_(X * .5, -Z * .72 - 1, 0, 'talk'); folk_(X * .4, -Z * .72 + 1.3, 180); folk_(-X * .5 + 2.9, Z * .35, 270, 'talk'); folk_(X * .42, Z * .05 + 1.2, 180)
def r_plants(b, X, Z, x0, z0, wx, wz):
    q = np.random.RandomState(9)
    with W.at(0, b, 0):
        for x, z, s in ((-X * .55, Z * .3, 1.), (X * .55, Z * .35, .9), (X * .5, -Z * .5, 1.1), (0, -Z * .1, .8)):
            W.lathe((x, 0, z), [(2.2, 0), (2.3, .5), (2.1, .55), (2.0, .4), (0, .4)], M('slabs', '#d98a5a', 1.4), 26); [W.put('bush' if q.uniform() < .6 else 'bushB', x + sin(t) * 1.3, .4, z + cos(t) * 1.3, t * 57, q.uniform(.6, 1.1)) for t in np.linspace(0, 6.28, 6)[:-1]]; palm2(x, .3, z, 3.4 * s, .1, int(x * 3 + z))
        for i in range(8): x = -X + 1.6 + i * (2 * X - 3) / 7; W.box((x, 3.0, Z * .72), (.5, .3, .5), M('slabs', '#d98a5a', 1.4), bevel=.04, solid=False); W.put('bush', x, 3.2, Z * .72, i * 50, .45); W.pipe([(x, 3.2, Z * .72), (x, 4.5, Z * .72)], .012, DARK, 3, solid=False)
        for j in range(3): W.box((X - 1.0 - j * .9, 0, -Z * .05), (.85, 1.5 - j * .5, 7.), M('planks', '#b98a5c', 1.4), bevel=.02); [W.put('plantC', X - 1.0 - j * .9, 1.5 - j * .5, -Z * .05 + (i - 3) * .95, i * 40, .42) for i in range(7)]
        W.lathe((-X * .1, 0, Z * .55), [(1.5, 0), (1.5, .5), (1.3, .55), (1.2, .3), (0, .3)], TERZ, 26); W.lathe((-X * .1, .40, Z * .55), [(1.25, 0), (0, .01)], M('pool', '#ffffff', 1), 26, solid=False); counter(X * .05, -Z * .66, 4.4, 0, '#3f8a5a'); folk_(X * .05, -Z * .66 - 1, 0, 'talk'); folk_(X * .05, -Z * .66 + 1.4, 180); folk_(X * .1, Z * .4, 300, 'talk')
def r_books(b, X, Z, x0, z0, wx, wz):
    q = np.random.RandomState(15); wood = M('planks', '#8a5a3c', 1.5, wear=.1); cs = ['#a8433a', '#2f6f7a', '#d8a04a', '#5a5a8a', '#4a7a4a', '#e8dcc0', '#7a3f5a']
    def shelf(x, z, a, L, h):
        with W.at(x, 0, z, a):
            W.box((0, 0, 0), (L, h, .12), wood, bevel=0); [W.box((s * (L / 2 - .04), 0, .22), (.08, h, .44), wood, bevel=0) for s in (-1, 1)]; W.box((0, h, .16), (L, .08, .56), wood, bevel=.01); m = int(h / .62)
            for r in range(m):
                y = .06 + r * .62; W.box((0, y, .24), (L - .1, .05, .42), wood, bevel=0); t = -L / 2 + .1
                while t < L / 2 - .5: u = q.uniform(.25, .7); W.box((t + u / 2, y + .05, .22), (u - .02, q.uniform(.34, .5), .30), M('cloth', cs[q.randint(7)], .5), bevel=0, solid=False); t += u
    with W.at(0, b, 0):
        for k, (x, z, a) in enumerate(((X * .5, -Z * .45, 0), (X * .5, -Z * .45, 180), (X * .5, Z * .05, 0), (X * .5, Z * .05, 180), (X * .5, Z * .5, 0), (X * .5, Z * .5, 180))): shelf(x, z + (.06 if a == 0 else -.06), a, 7., [3.1, 3.1, 2.5, 2.5, 1.9, 1.9][k])
        shelf(-X + .5, Z * .25, 90, Z * 1.2, 4.2); shelf(X * .35, -Z + .5, 0, X * 1.1, 4.2)
        W.lathe((-X * .42, 0, Z * .35), [(2.8, 0), (2.8, .03), (0, .03)], M('cloth', '#3f6f8c', 2.), 30, solid=False)
        for t in (60, 180, 300): X_, Z_ = -X * .42 + sin(math.radians(t)) * 1.9, Z * .35 + cos(math.radians(t)) * 1.9; W.box((X_, 0, Z_), (1.1, .45, 1.0), M('cloth', '#c8744a', 1.4), t + 180, bevel=.1); W.box((X_ + sin(math.radians(t)) * .42, .3, Z_ + cos(math.radians(t)) * .42), (1.1, .85, .25), M('cloth', '#c8744a', 1.4), t + 180, bevel=.08)
        [W.box((-X * .1 + q.uniform(-.1, .1), i * .13, -Z * .1 + q.uniform(-.1, .1)), (1.0, .13, .75), M('cloth', cs[q.randint(7)], .5), q.uniform(-20, 20), bevel=.01) for i in range(11)]
        folk_(-X * .1 + 1.2, -Z * .1, 270, 'talk'); folk_(X * .5, Z * .27, 0); folk_(X * .3, -Z * .2, 180, 'talk'); folk_(X * .3 + .9, -Z * .2 - 1.1, 330)
def r_bowling(b, X, Z, x0, z0, wx, wz):
    q = np.random.RandomState(2); n = 5; w_ = 1.9; L = 2 * Z - 9; x_ = lambda i: X - 1.6 - i * (w_ + .7); back = -Z + .5
    with W.at(0, b, 0):
        for i in range(n):
            x = x_(i); W.box((x, 0, back + L / 2), (w_, .14, L), M('planks', '#f0c080', 1.2, wet=.7), bevel=0); W.box((x - w_ / 2 - .35, 0, back + L / 2), (.5, .05, L), DARK, bevel=0); W.box((x, 0, back + .15), (w_ + .7, 1.3, .3), DARK, bevel=0); c = ['pink', 'cyan', 'gold', 'lime', 'violet'][i]; W.box((x, 1.3, back + .3), (w_ + .5, 1.2, .16), PAN('#2a3040'), bevel=.02); W.box((x, 1.36, back + .4), (w_ + .3, .08, .05), neon(c, .9), bevel=0, solid=False)
            for r in range(4):
                for k in range(r + 1): px, pz = x + (k - r / 2) * .36, back + 2.3 - r * .34; W.lathe((px, .14, pz), [(0, 0), (.055, 0), (.09, .16), (.05, .34), (.055, .43), (0, .50)], M('plain', '#fffaf0', 1), 10, solid=False); W.lathe((px, .14 + .33, pz), [(.054, 0), (.054, .03)], M('plain', '#e2333a', 1), 10, solid=False)
            W.light(x, 1.1, back + 1.6, NEON[c], 1.6); W.blob((x + .3, .14 + .19, back + L * [.3, .8, .55, .95, .7][i]), .19, M('plain', ['#ff5a4a', '#3aa0d0', '#ffc23a', '#8a5ad0', '#4ab070'][i], 1), i, 0, 1, 14)
        z = Z - 5.5; [W.lathe((x_(i) + 1.0, 0, z), [(.5, 0), (.5, .6), (.6, .65), (.55, .8), (0, .75)], PAN('#ff7a5c'), 18) for i in (0, 2, 4)]; [W.blob((x_(i) + 1.0 + sin(t) * .3, .92, z + cos(t) * .3), .18, M('plain', c, 1), 1, 0, 1, 12) for i in (0, 2, 4) for t, c in ((0, '#ff5a4a'), (2, '#3aa0d0'), (4, '#ffc23a'))]
        counter(-X * .6, Z * .1, 5., 90, '#2f7f86'); folk_(-X * .6 - 1.1, Z * .1, 90, 'talk'); folk_(-X * .6 + 1.3, Z * .1, 270); folk_(x_(1), z + .2, 180, 'talk'); folk_(x_(3), z + .3, 180); folk_(x_(3) - .9, z + 1.2, 60, 'talk'); [W.box((x_(i) + .2, 0, Z - 2.6), (3.2, .45, .7), M('cloth', '#e2605a', 1.6), bevel=.08) for i in (0, 2)]
def r_umbrella(b, X, Z, x0, z0, wx, wz):
    q = np.random.RandomState(21); cs = ['#ff5a6a', '#ffb02a', '#5fc6b8', '#8a78ff', '#ff9fc0', '#ffe06a', '#4aa0e0', '#8ed04a']
    def brolly(x, y, z, r, c, flip=False):
        n = 8; P = [(x + sin(t) * r, y, z + cos(t) * r) for t in np.linspace(0, 2 * pi, n + 1)]; m = M('cloth', c, 1.4); T = (x, y + r * .45, z)
        for i in range(n): W.mesh([T, P[i], P[i + 1]], [[0, 1, 2], [0, 2, 1]], [(0, 1), (0, 0), (1, 0)], m, solid=False)
        W.pipe([(x, y - r * .8, z), (x, y + r * .55, z)], .02, CHROME, 5, solid=False)
    with W.at(0, b, 0):
        for i, x in enumerate(np.arange(-X + 1.6, X - 1, 2.3)):         # a sky of umbrellas under the ceiling
            for j, z in enumerate(np.arange(-Z * .05, Z - 1.4, 2.3)): brolly(x + q.uniform(-.2, .2), 3.6 + q.uniform(-.25, .3), z + q.uniform(-.2, .2), 1.0, cs[(i + j * 3) % 8])
        for k, (x, z) in enumerate(((X * .55, Z * .4), (-X * .55, Z * .45), (X * .5, -Z * .35))): W.lathe((x, 0, z), [(.8, 0), (.8, .5), (.7, .55), (0, .5)], M('planks', '#b98a5c', 1.4), 20); [W.pipe([(x + sin(t) * .4, .3, z + cos(t) * .4), (x + sin(t) * .62, 1.3, z + cos(t) * .62)], [.10, .035], M('cloth', cs[(k + i) % 8], .8), 7, solid=False) for i, t in enumerate(np.linspace(0, 6.28, 10)[:-1])]
        W.lathe((0, 0, Z * .1), [(0, 0), (1.8, 0), (1.8, .25), (0, .25)], TERZ, 30); brolly(0, 2.5, Z * .1, 2.4, '#ff5a6a'); W.pipe([(0, .2, Z * .1), (0, 2.5, Z * .1)], .07, OAKF, 8)
        counter(X * .3, -Z * .7, 6., 0, '#5a5f8f'); folk_(X * .3, -Z * .7 - 1, 0, 'talk'); folk_(X * .3, -Z * .7 + 1.4, 180); folk_(0, Z * .1 + 2.6, 180, 'talk'); folk_(1.0, Z * .1 + 2.9, 230)
def r_fish(b, X, Z, x0, z0, wx, wz):
    q = np.random.RandomState(31); water = M('plain', '#1f7fb8', 1, .42); cs = ['#ff8a3a', '#ffd23a', '#ff5a7a', '#f4f4ff', '#7ae0c0']
    def fish(x, y, z, a, s, c):
        with W.at(x, y, z, a), W.set(solid=False): m = M('plain', c, 1, .25); W.blob((0, 0, 0), .2 * s, m, 1, 0, (.5, .8, 1.3), 10); W.mesh([(0, 0, -.2 * s), (0, .16 * s, -.42 * s), (0, -.16 * s, -.42 * s)], [[0, 1, 2], [0, 2, 1]], [(0, 0), (1, 0), (0, 1)], m); [W.blob((e * .07 * s, .05 * s, .17 * s), .03 * s, NOSEB, 1, 0, 1, 6) for e in (-1, 1)]
    with W.at(0, b, 0):
        def tank_(x, z, a, L, h):
            with W.at(x, 0, z, a):
                W.box((0, 0, 0), (L, .5, 1.6), PAN('#1f3f5c'), bevel=.03); W.box((0, .5, 0), (L - .1, h, 1.3), water, bevel=0); W.box((0, .5 + h, 0), (L, .3, 1.6), PAN('#1f3f5c'), bevel=.03); n = int(L * 1.3)
                for i in range(n): s_ = 1 if i % 4 else -1; fish(-L / 2 + .5 + i * (L - 1) / n, .8 + q.uniform(0, h - .7), s_ * .70, 90 if q.uniform() < .5 else -90, q.uniform(.7, 1.5), cs[q.randint(5)])
                for i in range(int(L)): u = -L / 2 + .6 + i * (L - 1.2) / max(1, int(L) - 1); W.pipe([(u, .5, .68), (u + .1, .9, .69), (u - .05, .5 + h * q.uniform(.4, .8), .68)], [.05, .04, .01], M('plain', '#3fc080', 1, .2), 5, solid=False)
                W.light(0, 1.6, 1.7, '#48b8ff', 3.5)
        tank_(X * .5, -Z * .5, 0, X * .8, 3.); tank_(X - 1.3, Z * .2, -90, Z * .9, 3.); tank_(-X + 1.3, Z * .3, 90, Z * .8, 3.); W.lathe((0, 0, Z * .2), [(2.4, 0), (2.4, .4), (0, .4)], PAN('#1f3f5c'), 34); W.lathe((0, .4, Z * .2), [(2.1, 0), (2.1, 3.6)], water, 34); W.lathe((0, 4.0, Z * .2), [(2.4, 0), (2.4, .5), (0, .5)], PAN('#1f3f5c'), 34); [fish(sin(t) * 2.12, 1.0 + (i * 7 % 10) * .27, Z * .2 + cos(t) * 2.12, math.degrees(t) + 90, 1.1 + (i % 3) * .5, cs[i % 5]) for i, t in enumerate(np.linspace(0, 6.28, 17)[:-1])]
        folk_(0, Z * .2 + 3.4, 180, 'talk'); folk_(.9, Z * .2 + 3.6, 200); folk_(X * .5, -Z * .5 + 2.2, 180); folk_(-X + 3.4, Z * .3, 270, 'talk'); W.put('benchC', X * .45, 0, Z * .2, 90)
NOSEB = M('plain', '#1c1a1e', 1)
LOT.update({(20, 2): openflat(r_arcade, 8, '#8a6ad0', 'E', 'arcade', M('slabs', '#3a3f5c', 1.6, wet=.5), '#5a5f8f'), (27, 0): openflat(r_cake, 6, '#ffb5c8', 'N', 'cake', TERZ), (27, 4): openflat(r_books, 5, '#c8644e', 'S', 'tea'), (19, 1): openflat(r_socks, 5, '#a9d6e6', 'N', 'socks'),
            (12, 2): openflat(r_bowling, 6, '#2f7f86', 'N', 'bowling', TERZ, '#ffcf86'), (2, 4): openflat(r_plants, 7, '#bfe6dc', 'S', 'plants', TERZ, '#dff0d0'), (11, 1): openflat(r_umbrella, 7, '#f7e6b8', 'N', 'hats', OAKF, '#cfe0f0'), (23, 3): openflat(r_fish, 8, '#a9d6e6', 'S', 'soup', M('slabs', '#2f4f6c', 1.6, wet=.6), '#2f5f80')})
# three more high houses with a glass lift outside, turned to their own street
def lifted(front, h, name):
    A = dict(E=0, W=180, N=90, S=-90)[front]
    def f(x, z, w, d, seed, face):
        with W.at(x, 0, z, A): openhouse(0, 0, *((w, d) if A in (0, 180) else (d, w)), h, seed, name)
    return f
LOT.update({(9, 3): lifted('W', 98, 'karaoke'), (22, 0): lifted('W', 48, 'dance'), (13, 1): lifted('E', 78, 'plants')})
AFTER.append(lambda: E_('folks', 0, Y, 0, L=FOLK))
