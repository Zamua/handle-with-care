# ways up from the yards of the old streets: balconies from floor to floor, a roof, and planks with lamps to the next roof
def balcony(x, y, z, a, k, w=3.4, deep=1.7):
    """one landing at a wall that looks at a: a floor, a low rail with things on it, a door and a window behind"""
    q = np.random.RandomState(k + 9); c = ['#e2543f', '#2f8f8a', '#f0a72e', '#7a3f8f', '#28406e'][k % 5]
    with W.at(x, y, z, a):
        W.box((0, -.22, deep / 2), (w, .22, deep), DECKW, bevel=.02); [W.beam((s * w * .42, -.2, .05), (s * w * .42, -.2, deep - .1), .09, .16, DARK, bevel=0) for s in (-1, 1)]; [W.beam((s * w * .42, -1.1, .05), (s * w * .42, -.2, deep * .8), .06, .06, DARK, bevel=0, solid=False) for s in (-1, 1)]
        with W.set(solid=False): W.box((-.8, 0, .04), (1.0, 2.2, .08), M('paintwood', c, 1.3, wear=.2), bevel=.02); W.quad((-.15, .9, .06), (1.35, .9, .06), (1.35, 2.2, .06), (-.15, 2.2, .06), M('plain', '#ffdf9e', 1, .5 if k % 3 else .15)); W.box((.6, .82, .10), (1.7, .08, .16), WHT, bevel=0)
        for s in (-1, 1): W.box((s * (w / 2 - .05), 0, deep / 2), (.05, .85, deep), DARK, bevel=0, solid=False)
        u = k % 4
        if u == 0: W.put('plantC', w * .36, 0, .5, k * 70, .55)
        elif u == 1: W.put('plantC', -w * .38, 0, deep - .5, k * 50, .5); W.put('bush', w * .33, 0, .45, k * 40, .45)
        elif u == 2: [W.quad((-1.4 + i * .75, 2.3, deep - .1), (-.8 + i * .75, 2.3, deep - .1), (-.8 + i * .75, 3.0, deep - .1), (-1.4 + i * .75, 3.0, deep - .1), M('cloth', '#ffffff', 2.).but(tint=V(*[(1, .6, .5), (.5, .85, .9), (1, .9, .5), (.95, .95, .95)][(i + k) % 4])), solid=False) for i in range(4)] and W.pipe([(-1.6, 3.02, deep - .1), (1.6, 3.02, deep - .1)], .012, DARK, 3, solid=False)
        else: W.box((w * .30, 0, .4), (.8, .5, .5), M('planks', '#b98a5c', 1.1), bevel=.02)
def plank(a, b, k):
    """a bridge of boards from roof to roof, with a string of lamps"""
    a, b = V(*a), V(*b); L = np.linalg.norm(b - a); n = max(2, int(L / .55)); s = np.cross((b - a) / L, V(0, 1, 0)); s /= np.linalg.norm(s); sag = lambda t: V(0, -.055 * L * 4 * t * (1 - t), 0)
    for i in range(n): p, q_ = a + (b - a) * i / n + sag(i / n), a + (b - a) * (i + .86) / n + sag((i + .86) / n); W.beam(tuple(p), tuple(q_), 1.9, .08, DECKW, bevel=0)
    for e in (-1, 1):
        o = s * e * .95; [W.beam(tuple(a + o + (b - a) * i / 6 + sag(i / 6) + V(0, 1.0, 0)), tuple(a + o + (b - a) * (i + 1) / 6 + sag((i + 1) / 6) + V(0, 1.0, 0)), .05, .05, DARK, bevel=0, solid=False) for i in range(6)]; [W.lathe(tuple(a + o + (b - a) * t + sag(t) + V(0, .80, 0)), [(0, 0), (.08, .07), (0, .15)], M('plain', '#ffd28a', 1, .9), 6, solid=False) for t in np.linspace(.1, .9, 6)]
    m = (a + b) / 2; W.light(m[0], m[1] + .9, m[2], '#ffd28a', 2.)
def climbs():
    n = 0
    for j, row in enumerate(PLAN):
        for i, k in enumerate(row):
            if k != 'M': continue
            (x, w), (z, d) = mid(AX, i), mid(AZ, j); R = [r for r in ROOFS if abs(r[0] - x) < w / 2 and abs(r[1] - z) < d / 2]
            if len(R) < 4: continue
            r = min(R, key=lambda r: abs(r[4] - Y - 19)); X, Z, a, b, y1, s, f, _ = r; side = 1 if Z < z else -1; A = 0 if side > 0 else 180; wall = Z + side * b / 2; y, t, e = Y + .16, 0, 1
            # the first landing is one jump up; then from side to side, a floor at a time, and over the edge of the roof
            W.box((X - 3.4, Y, wall + side * 1.2), (2.2, 1.5, 1.5), M('planks', '#b98a5c', 1.2, wear=.3), bevel=.03); y = Y + 3.6; way = [[X - 6, Y + .2, wall + side * 1.4], [X - 3.4, Y + 1.5, wall + side * 1.2]]
            while y < y1 - 1.: balcony(X + e * 2.6, y, wall, A, n * 7 + t); W.light(X + e * 2.6, y + 1.9, wall + side * 1.4, '#ffcf90', 1.1); way.append([X + e * 2.6, y, wall + side * .9]); y += 3.6; t += 1; e = -e
            E_('crate', X + 2, y1, Z, t='w'); E_('crate', X + 3.2, y1, Z + .3, t='w'); E_('crate', X + 2.6, y1, Z - 1.2, t='m')
            # over the yard, and to a neighbour who is no more than four metres higher or nine lower
            O = [q_ for q_ in R if q_ is not r and (q_[1] < z) != (Z < z) and abs(q_[0] - X) < 16 and -9 < q_[4] - y1 < 4]
            if O: o = min(O, key=lambda q_: abs(q_[4] - y1)); px = max(min(X + a * .3, o[0] + o[2] * .35), o[0] - o[2] * .35); plank((px, y1 + 1.02, wall - side * .3), (px, o[4] + 1.02, o[1] - side * o[3] / 2 + side * .3), n); E_('crate', o[0], o[4], o[1], t='w')
            way.append([X + e * 1.4, y1, wall - side * 1.6]); E_('way', X, y1, Z, w=[[round(float(v), 2) for v in p] for p in way]); n += 1
AFTER.append(climbs)
