# The toast shop's tower at the great street: slices of toast stick out of its west wall and go up in a zigzag, a cradle and a toaster help, and at the top a slice as big as a house hangs out over the street with the clock's hand for a butter knife.
# What moves here (cradle, toaster, hand, lorry) is in src/places/city/sign.js; the places come from here with the entity 'toast'
CRUST, CRUMB, TEAL, GOLDN = M('plain', '#b06a2e', 1), M('plain', '#ffdd9c', 1, .10), '#3f8c96', neon('gold', .85)
SLICE = [(-1.28, 0), (-1.28, 1.35), (-1.52, 1.68), (-1.52, 2.15), (-1.18, 2.50), (-.55, 2.60), (0, 2.48), (.55, 2.60), (1.18, 2.50), (1.52, 2.15), (1.52, 1.68), (1.28, 1.35), (1.28, 0)]
def slice_(x, y):
    """a step: a slice of toast in the wall, its top at y, with a line of light under its edge"""
    with W.at(x, y, 0):
        W.slab(SLICE, -.36, 0, CRUST, bottom=True); q = [(a * .88, .06 + b * .92) for a, b in SLICE]; W.slab(q, 0, .014, CRUMB, solid=False)
        with W.set(solid=False): W.box((0, -.30, 2.52), (2.3, .12, .10), GOLDN, bevel=0); [W.box((s * 1.46, -.30, 1.9), (.10, .12, .55), GOLDN, bevel=0) for s in (-1, 1)]
        [W.beam((s * .9, -1.1, .05), (s * .9, -.34, 1.7), .10, .12, DARK, bevel=0, solid=False) for s in (-1, 1)]; W.light(0, .9, 1.9, '#ffc060', 1.5)
def trail_(P):
    """a line of light on the wall from step to step, with an arrow in the middle of each stretch"""
    with W.set(solid=False):
        for (x0, y0), (x1, y1) in zip(P, P[1:]):
            d = V(x1 - x0, y1 - y0, 0); L = np.linalg.norm(d); d /= L; a, b = V(x0, y0, .10) + d * .5, V(x1, y1, .10) - d * .5; W.beam(tuple(a), tuple(b), .10, .10, GOLDN, bevel=0); m = (a + b) / 2 + d * .35
            for s in (-1, 1): n = V(-d[1], d[0], 0) * s; W.beam(tuple(m), tuple(m - d * .62 + n * .55), .10, .14, GOLDN, bevel=0)
def rim_(hx, hz, y, *gaps):
    """the low wall round a terrace, with openings on the west side where the way comes up or goes on: gaps = their middles from north to south, south is plus"""
    p = lambda x0, z0, x1, z1: W.box(((x0 + x1) / 2, y, (z0 + z1) / 2), (max(.3, abs(x1 - x0)), .95, max(.3, abs(z1 - z0))), WHT, bevel=0)
    p(-hx, -hz, hx, -hz); p(-hx, hz, hx, hz); p(hx, -hz, hx, hz); E = [-hz] + [t for g in gaps for t in (g - 1.7, g + 1.7)] + [hz]; [p(-hx, a, -hx, c) for a, c in zip(E[::2], E[1::2]) if c - a > .1]
    with W.set(solid=False): [W.box((-hx, y, g + s * 1.72), (.36, 1.25, .16), GOLDN, bevel=0) for g in gaps for s in (-1, 1)]
def toasttower(x, z, w, d, seed, face):
    b = Y + .16; hx, hz = w / 2, d / 2; T1, T2, T3 = Y + 17.5, Y + 40.8, Y + 58.4; h2, z2, h3, z3 = 12.5, 13., 8., 9.5; q = np.random.RandomState(66)
    ROOFS.append((x, z, w, d, T3, seed, face, TEAL))
    with W.at(x, 0, z):
        # the foot: at the back a wall, in front an open hall with the shop, at its south end a piece of wall that carries the first steps
        D_ = 7.; back = [(hx, hz), (hx, -hz), (-hx + D_, -hz), (-hx + D_, hz)]; shaft(back, False, Y, Y + 5, 1, '#e6ddcf', .5); s0 = hz - 9.; shaft([(-hx + D_, hz), (-hx + D_, s0), (-hx, s0), (-hx, hz)], False, Y, Y + 5, 2, '#f2eadb', .4)
        P, _ = poly('box', w, d); shaft(P, False, Y + 5, T1, 3, TEAL, .34); W.quad((-hx, Y + 4.9, -hz), (-hx + D_, Y + 4.9, -hz), (-hx + D_, Y + 4.9, s0), (-hx, Y + 4.9, s0), CREAM); W.box((0, Y + 4.9, 0), (w + .36, .24, d + .36), WHT, bevel=0, solid=False); [W.box((-hx + .35, Y, t), (.6, 5, .6), WHT, bevel=0) for t in (-hz + .35, -hz * .42, hz * .06)]
        flat_(-hx, -hx + D_, -hz, s0, TERZ, b, .012)
        for a, B, z_, y0, y1 in ((h2, 0, z2, T1, T2), (h3, 0, z3, T2, T3)): Q, _ = poly('box', a * 2, z_ * 2); shaft(Q, False, y0, y1, 3, TEAL, .34); [W.box((sx * a, y0, sz * z_), (.5, y1 - y0, .5), WHT, bevel=0) for sx in (-1, 1) for sz in (-1, 1)]
        for a, z_, y in ((hx, hz, T1), (h2, z2, T2), (h3, z3, T3)): W.slab([(a, z_), (a, -z_), (-a, -z_), (-a, z_)], y - .35, y, WALK, side=WHT)
        fronts(0, hz, 0, w); fronts(0, -hz, 180, w) if 'N' in face else None
        # ---- the way up. In here x is along the wall (south is plus) and z is away from it
        A = [(14. - 4.1 * i, 1.9 + 2.3 * i) for i in range(7)]
        with W.at(-hx, b, 0, -90):
            [slice_(*p) for p in A]; trail_([(px, py - 1.0) for px, py in A] + [(A[-1][0] - .2, T1 - b - .5)]); W.box((16.0, 0, 1.0), (1.3, .8, 1.3), M('planks', '#b98a5c', 1.2, wear=.3), bevel=.03)
            sign('toast', -4.6, 4.2, .42, 0, 9.6, 1.35, .7); W.box((-4.6, 3.36, .5), (10.2, .12, 1.0), WHT, bevel=0, solid=False)
        rim_(hx, hz, T1, A[-1][0]); B_ = [(-6.6, 2.3), (-2.6, 4.6)]; C = [(5.6, 17.9), (9.6, 20.5)]
        with W.at(-h2, T1, 0, -90):
            [slice_(*p) for p in B_ + C]; trail_([(px, py - 1.) for px, py in B_] + [(1.4, 5.2)]); trail_([(1.4, 5.2), (1.4, 9.4), (1.4, 13.2), (1.4, 16.6)]); trail_([(1.4, 16.6)] + [(px, py - 1.) for px, py in C] + [(C[-1][0], T2 - T1 - .5)])
            [W.box((1.4 + s * 1.9, 3.0, .12), (.16, 15.6, .16), CHROME, bevel=0, solid=False) for s in (-1, 1)]; E_('toast', 1.4, 5.2, 1.45, id='cradle', up=11.3)
        rim_(h2, z2, T2, C[-1][0]); D = [(.4, 10.5), (-3.5, 12.8), (-7.2, 15.1)]
        with W.at(-h3, T2, 0, -90):
            [slice_(*p) for p in D]; trail_([(4.9, 2.6), (4.9, 6.2), (4.9, 9.4)]); trail_([(4.9, 9.4)] + [(px, py - 1.) for px, py in D] + [(D[-1][0], T3 - T2 - .5)]); E_('toast', 4.9, 0, 1.75, id='toaster')
            # the toaster: a round body of steel with two slots, as high as his hip
            with W.at(4.9, 0, 1.75): W.box((0, 0, 0), (3.5, 1.3, 2.7), PAN('#e8513f', 2.), bevel=.22); [W.box((s * 1.78, .35, 0), (.12, .5, .7), DARK, bevel=.03, solid=False) for s in (-1, 1)]; W.box((0, .22, 1.36), (2.6, .10, .06), GOLDN, bevel=0, solid=False); [W.box((0, 1.296, s * .62), (2.9, .012, .62), DARK, bevel=0, solid=False) for s in (-1, 1)]
        rim_(h3, z3, T3, D[-1][0], 0.)
        # ---- the roof: a small garden, a mast, and in the middle of its west side the arm over the street
        greens([(6, 7.5), (6, -7.5), (-1, 7.5), (2, -7)], T3, 7, 5, (.6, 1.1)); W.put('roofbox', 4.2, T3, 3.5, 90); W.put('mast', 4.5, T3, -4.5); W.put('benchC', 0, T3, -7.8, 0); [(W.put('lampB', px, T3, pz), W.light(px, T3 + 3.4, pz, '#ffdca0', 2.4)) for px, pz in ((-6.6, 7.6), (-2.2, -8))]
        W.box((-h3 + .02, T3, 0), (.6, .30, 3.0), OAKF, bevel=0); E_('check', -4.6, T3, -4.6, -45, id='toast', r=3.4)
        with W.at(-h3, T3, 0, -90):
            W.box((0, -.02, 9.), (2.6, .32, 18.4), OAKF, bevel=0); [W.beam((s * 1.2, -.3, -.2), (s * 1.2, -.3, 18.4), .24, .5, WHT, bevel=0) for s in (-1, 1)]; [W.box((s * 1.33, .10, 9.2), (.10, .12, 18.0), GOLDN, bevel=0, solid=False) for s in (-1, 1)]; [W.lathe((s * 1.25, .3, t), [(.05, 0), (.05, .8), (.16, .95), (0, 1.12)], M('plain', '#ffe0a0', 1, 1.), 8, solid=False) or W.light(s * 1.25, 1.4, t, '#ffd28a', 1.6) for t in (1.4, 6.6, 11.8) for s in (-1, 1)]
            [W.pipe([(s * 1.2, .1, 15.5), (s * 1.0, 8.5, -.6)], .05, DARK, 5, solid=False) for s in (-1, 1)]; [W.box((s * 1.0, .0, -.6), (.2, 8.6, .2), DARK, bevel=0, solid=False) for s in (-1, 1)]
            W.lathe((0, -.35, 20.2), [(0, 0), (2.4, 0), (2.7, .15), (2.7, .65), (0, .65)], WHT, 28); W.lathe((0, .02, 20.2), [(2.74, 0), (2.74, .14)], GOLDN, 28, solid=False); W.light(0, 2.4, 20.2, '#ffd28a', 4.); E_('valve', 0, .30, 20.2, 0, id='hand', turns=2); E_('toast', .86, -1.0, 19.0, id='hand')
            # the slice: twelve metres of toast that hangs from the arm, the same on both sides, seen from one end of the great street to the other
            S_ = [(-4.7, -12.6), (4.7, -12.6), (4.7, -5.6), (5.7, -4.6), (5.8, -3.0), (4.6, -1.5), (2.4, -.9), (0, -1.3), (-2.4, -.9), (-4.6, -1.5), (-5.8, -3.0), (-5.7, -4.6), (-4.7, -5.6)]
            with W.at(0, 0, 9.4, R=yaw(-90) @ rot(90)): W.slab([(p, -r) for p, r in S_], -.5, .5, CRUST, bottom=True); W.slab([(p * .88, 6.6 - (r + 6.6) * .88 ) for p, r in S_], .5, .53, M('plain', '#ffd58c', 1, .34)); W.slab([(p * .88, 6.6 - (r + 6.6) * .88) for p, r in S_], -.53, -.5, M('plain', '#ffd58c', 1, .34), bottom=True)
            for p, r in zip(S_, S_[1:] + S_[:1]): W.beam((0, p[1], 9.4 + p[0]), (0, r[1], 9.4 + r[0]), 1.08, .10, GOLDN, bevel=0, solid=False)
            [W.box((0, -1.6, t), (.3, 1.4, .3), DARK, bevel=0) for t in (7.0, 11.8)]; [W.light(s * 2.2, -6.5, 9.4, '#ffc87a', 2.6) for s in (-1, 1)]
        # ---- the shop in the hall: a counter, shelves of toast behind it, two toasters as big as a cupboard
        with W.at(-hx, b, 0, -90):
            with W.set(group='small'):
                counter(-4.6, -3.2, 7., 0, '#e2543f'); n = 0
                for r in range(3): W.box((-4.6, 1.0 + r * .95, -6.7), (8.4, .08, .55), OAKF, bevel=0); [W.box((-4.6 + (i - 5.5) * .66, 1.08 + r * .95, -6.7), (.46, .50 + .06 * (i % 3), .16), [CRUST, CRUMB][(i + r) % 2], q.uniform(-12, 12), bevel=.04, solid=False) for i in range(12)]
                for s in (-1, 1): W.box((-4.6 + s * 6.4, 0, -5.4), (2.2, 2.2, 1.5), PAN(['#5fb8b0', '#ffcf86'][s > 0], 1.6), bevel=.2); [W.slab([(-4.6 + s * 6.4 + a * .5, -5.4 + t + e) for a, e in ((-1, -.1), (1, -.1), (1, .1), (-1, .1))], 2.1, 2.75, CRUST, solid=False) for t in (-.35, .35)]
                [W.box((-4.6 + (i - 2.5) * 1.05, 1.08, -3.2), (.5, .04 + .05 * (i % 3 + 1), .42), [CRUMB, CRUST][i % 2], q.uniform(-20, 20), bevel=.02, solid=False) for i in range(6)]
            [W.put('cafe', t, 0, 2.7, t * 30, 1., '#ffd070') for t in (-11.5, -8.0)]; folk_(-4.6, -4.2, 0, 'talk'); folk_(-6.4, -1.6, 180); folk_(-2.6, -1.5, 190, 'talk'); [W.light(t, 3.6, -3.4, '#ffd9a8', 9.) for t in (-13, -8, -3, 2, 6)]; [W.lathe((t, 4.1, -2.2), [(.42, 0), (.46, .05), (.38, .10), (.06, .3), (.04, .7)], M('plain', '#ffe6b0', 1, 1.), 14, solid=False) for t in (-10, -4.6, 1)]
            E_('toast', -4.6, 0, 1.6, id='shop'); E_('goal', -4.6, 0, 1.6, id='hand')
        # crates on the terraces, for whoever looks round the corner
        for px, py, pz, k in ((2, T1, hz - 2.2, 'w'), (3.2, T1, hz - 2.0, 'w'), (2.5, T1, hz - 3.3, 'm'), (hx - 2.2, T1, 4, 'w'), (3, T2, z2 - 2, 'w'), (4.2, T2, z2 - 1.9, 'm'), (10.4, T2, -3, 'a'), (10.4, T2, 1, 'w'), (0, T3, 6.4, 'w'), (1.2, T3, 6.6, 'w')): E_('crate', px, py, pz, t=k)
        E_('lost', hx - 2.2, T1, -hz + 2.4, id='g_crumb'); E_('lost', 9.9, T2, -10.6, id='g_jam')
LOT[(3, 3)] = toasttower
def clear_():       # no tree and no lamp may stand between the street and the way up
    for n in ('tree0', 'tree1', 'tree2', 'lampA'):
        r = [q for q in ROOFS if q[7] == TEAL][0]; W.kinds[n]['at'] = [q for q in W.kinds[n]['at'] if not (r[0] - r[2] / 2 - 6 < q[1][0] < r[0] - r[2] / 2 and abs(q[1][2] - r[1]) < r[3] / 2 + 1)]
AFTER.append(clear_)
