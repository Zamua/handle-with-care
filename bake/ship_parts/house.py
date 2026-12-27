"""Hob's own house, stuck on at the very edge of the great ship with a piece of his lane before it, and the stair out of everybody's stairs down to the glass hall. Run inside bake/ship.py.
The house is home(), hall() and shop() of harbor.py, made in a world of its own and cut in two at CUT: all above it is the lid (own:lid), which a grab on a chain lifts off (src/places/ship/house.js). The rest is own:hobhouse. A scene that takes the whole house away sets act.hobhouse to a matrix, then the lid goes with it."""
OY = 44.; HX, HZ, CUT = 50., -69., 3.4; H4 = 4.82                 # the middle of the house, where it is cut, the top of its roof
HOLE = (-2.1, -.3, -1.45, .25)                                    # what Dennis made, seen from the middle of the house: x from, to, z from, to
def _house():
    """all pieces of the house round 0, 0, 0, its front to +z"""
    from town_night import tools
    g = {'__name__': 'town', '__file__': HERE + '/quay.py'}; s = open(HERE + '/quay.py').read().replace("if __name__ == '__main__':", 'if False:').split('# ================================================================ A the yard')[0]; exec(compile(s, 'quay.py', 'exec'), g); [tools(n, g) for n in ('market.py', 'harbor.py')]
    w = g['W']; w.P, w.lights, w.show, w.solid, w.group = [], [], True, False, 'main'
    for q in w.kinds.values(): q['at'] = []
    R = yaw(180); w.stack = [(R.T, -R.T @ V(-81, 8., 45.6))]; g['shop'](); P = w.P                         # shop() puts itself into the harbor; this takes it back
    for q in w.kinds.values():
        for Q, o, T in q['at']:
            inv = np.linalg.inv(Q)
            for p in q['L'][0]: n = p['n'] @ inv; P.append(dict(p, v=p['v'] @ Q.T + o, n=n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9), tint=p['tint'] * T))
    return P, w.lights
def _cut(p, y, up):
    """what of a piece lies above (up) or below y, or nothing"""
    K = ('v', 'n', 'uv', 'tint'); D = np.concatenate([np.broadcast_to(p[k], (len(p['v']), 3 if k != 'uv' else 2)) for k in K], 1); s = 1 if up else -1; code = np.broadcast_to(p['code'], len(D)); out, co = [], []
    for t in p['t']:
        L, C = [], []
        for i in range(3):
            a, b = D[t[i]], D[t[(i + 1) % 3]]; da, db = s * (a[1] - y), s * (b[1] - y)
            if da >= 0: L.append(a)
            if da * db < 0: L.append(a + (b - a) * da / (da - db))
        for i in range(1, len(L) - 1): out += [L[0], L[i], L[i + 1]]; co += [code[t[0]]] * 3
    if not out: return None
    o = np.array(out); return dict(p, v=o[:, :3], n=o[:, 3:6], uv=o[:, 6:8], tint=o[:, 8:], code=np.array(co), t=np.arange(len(o)).reshape(-1, 3))
def _take(p, group): R, o = W.stack[-1]; W.P.append(dict(p, v=p['v'] @ R.T + o, n=p['n'] @ R.T, solid=False, show=True, group=group))
def _flight(a, b, w, m, rug=None, rail_=True, th=.5):
    """a flight of steps from a down to b, with a banister on both sides. What is solid is a smooth slope under the feet"""
    a, b = V(*a), V(*b); d = b - a; L = math.hypot(d[0], d[2]); n = max(2, round(abs(d[1]) / .24)); an = math.degrees(math.atan2(d[0], d[2])); run = L / n; s = V(cos(math.radians(an)), 0, -sin(math.radians(an)))
    with W.set(show=False, solid=True): W.beam(tuple(a - V(0, th / 2, 0)), tuple(b - V(0, th / 2, 0)), w, th, m)
    with W.set(solid=False):
        for i in range(n):
            q = a + d * ((i + .5) / n); box((q[0], q[1] - .36, q[2]), (w, .36, run + .03), m, a=an, bevel=.03)
            if rug: box((q[0], q[1] - .30, q[2]), (w * .46, .32, run + .06), rug, a=an, bevel=.02)
        for k in (-1, 1):
            e = s * k * (w / 2 - .12); W.beam(tuple(a + e - V(0, .5, 0)), tuple(b + e - V(0, .5, 0)), .2, .5, WOODD)
            if rail_: c = max(2, round(L / 1.3)); [W.put('spindle', *(a + e + d * i / c)) for i in range(c + 1)]; W.pipe([tuple(a + e + V(0, 1, 0)), tuple(b + e + V(0, 1, 0))], .06, WOODD, 6)
    if rail_:
        with W.set(show=False, solid=True): [W.beam(tuple(a + s * k * (w / 2 - .12) + V(0, .5, 0)), tuple(b + s * k * (w / 2 - .12) + V(0, .5, 0)), .1, 1., HULL) for k in (-1, 1)]
    [way(*(a + d * t + V(0, 1, 0))) for t in np.linspace(0, 1, max(3, int(L / 5)))]

# ================ the ground: his lane, as it was torn out
SETT, EARTH, SLATE = M('setts', '#b9a283', 2.2, dirt=.3, wear=.2), M('earth', '#7a5b40', 3.), M('slabs', '#cdbb9c', 2.6, dirt=.25)
box((53, OY - .5, -58), (34, .5, 32), EARTH, top=SETT, bevel=.06)
with W.set(solid=False):
    q_ = np.random.RandomState(4); box((53, OY - 1.5, -58), (32.6, 1., 30.6), EARTH, bevel=.3); box((53, OY - 2.8, -59), (27, 1.4, 24), EARTH, bevel=.6); box((53, OY - 4.4, -60), (17, 1.8, 15), EARTH, bevel=.8)
    for i in range(26): t = i / 26 * 2 * pi; W.beam((53 + sin(t) * 15.6, OY - q_.uniform(.6, 1.8), -58 + cos(t) * 14.4), (53 + sin(t) * 18.4, OY - q_.uniform(1.6, 3.4), -58 + cos(t) * 17.2), .10, .12, IROND)          # pipes and roots that hang out of it
    box((50, OY + .004, -64.2), (15.4, .02, 1.5), SLATE, bevel=0); [W.beam((x, OY - 1.5, z), (x * 1.25 - 13, OY - 16, z * 1.22 + 13), .5, .7, RIB) for x in (41, 53, 65) for z in (-48, -70)]
[way(x, OY + 1, z) for x in range(39, 70, 5) for z in range(-72, -42, 5)]

# ================ the house
P8, L8 = _house(); LID = []
with W.at(HX, OY, HZ):
    for p in P8:
        lo, hi = p['v'].min(0), p['v'].max(0); room8 = lo[0] > -4.45 and hi[0] < 3.05 and lo[2] > -3.8 and hi[2] < .45
        if hi[1] <= CUT and not (room8 and lo[1] > 3.1): _take(p, 'own:hobhouse'); continue
        if lo[1] >= CUT or room8 and lo[1] > 2.3 and hi[1] < 4 or np.ptp(p['v'], 0).max() < .3 and (lo[1] + hi[1]) / 2 > CUT: LID.append(p); continue
        a, b = _cut(p, CUT, False), _cut(p, CUT, True); a and _take(a, 'own:hobhouse'); b and LID.append(b)
    for p in LID: _take(p, 'own:lid')
    for q, c, reach in L8: x, y, z = q; W.lights.append((W.world(x, y, z), c * (.75 if y < CUT else .6), reach))
    # the underside of the lid, with the hole in it, and the beams that broke
    a0, a1, b0, b1 = -2.25, -.15, -1.55, .35; X0, D0 = 7.5, 4.; PL = M('planks', '#8a6a4c', 1.6, dirt=.4, wear=.3); LATH = M('planks', '#c9a878', 1.2, wear=.4, glow=.14)
    with W.set(group='own:lid', solid=False):
        for l, r_, f, k in ((-X0, -4.4, -D0, D0), (3., X0, -D0, D0), (-4.4, 3., .38, D0), (-4.4, 3., -D0, -3.72)): [W.quad((l, CUT + .01, z), (r_, CUT + .01, z), (r_, CUT + .01, min(k, z + .5) - .015), (l, CUT + .01, min(k, z + .5) - .015), PL.but(tint=['#8a6a4c', '#96744f', '#74573d'][int(z * 2 + 40) % 3], glow=.17)) for z in np.arange(f, k - .02, .5)]
        # joists under it: they and the boards have a little light of their own, as the bake sees them only with the roof on
        [box((x, CUT - .16, z), (.16, .16, w), PL.but(tint='#b58c60', glow=.22), bevel=0) for x in np.arange(-6.6, 7, 1.2) for z, w in (((0, 7.9),) if x < -4.4 or x > 3 else ((2.19, 3.6),))]
        for i in range(34): t = i / 34 * 2 * pi; x, z = max(-7.4, min(7.4, sin(t) * 11)), max(-3.9, min(3.9, cos(t) * 6.6)); box((x, CUT - q_.uniform(.05, .42), z), (.10, .5, .10), LATH, a=q_.uniform(0, 90), bevel=.01)
        for x, z in ((-7.35, -3.85), (-7.35, 3.85), (7.35, -3.85), (7.35, 3.85)): W.lathe((x, H4 + .5, z), [(.34, 0), (.34, .1), (.12, .14), (.12, .34)], RIB, 12)      # where the grab takes hold
    # the attic, when the lid is off: boards over all but the living room, the torn edge, what has been kept up there
    with W.set(group='own:hobhouse', solid=False):
        for x0, x1, z0, z1 in ((-7.42, -4.42, -3.92, 3.92), (3.02, 7.42, -3.92, 3.92), (-4.42, 3.02, .40, 3.92), (-4.42, 3.02, -3.92, -3.74)):
            n = max(1, round((z1 - z0) / .42)); [box(((x0 + x1) / 2, CUT - .06, z0 + (i + .5) * (z1 - z0) / n), (x1 - x0, .05, (z1 - z0) / n - .012), PL.but(tint=['#8a6a4c', '#96744f', '#7d5f43'][i % 3], glow=.20), bevel=0) for i in range(n)]
        for i in range(56):
            t = q_.uniform(0, 4); k = q_.uniform(-1, 1); x, z = [(k * 7.4, 3.88), (k * 7.4, -3.88), (7.38, k * 3.9), (-7.38, k * 3.9)][int(t)]; box((x, CUT - .3, z), (q_.uniform(.07, .16), .3 + q_.uniform(.08, .42), .07), LATH, a=q_.choice([0, 90]), bevel=0)
        TRUNK = M('paintwood', '#7a5070', 1.3, wear=.5, glow=.17); box((5.6, CUT, -2.9), (1.3, .62, .8), TRUNK, a=8, bevel=.05); box((5.6, CUT + .62, -2.9), (1.34, .16, .84), TRUNK, a=8, bevel=.07); [box((5.6 + s * .42, CUT, -2.9), (.07, .8, .86), IROND, a=8, bevel=.01) for s in (-1, 1)]
        for x, z, s, a, c in ((-6.4, 2.6, .8, 12, '#c99a62'), (-5.7, 3.1, .6, 40, '#b98a55'), (-6.4, 2.6, .5, 60, '#d8a872'), (6.7, 1.0, .7, 20, '#c99a62'), (4.2, 3.2, .6, -15, '#b98a55')): box((x, CUT + (.8 if s == .5 else 0), z), (s, s * .8, s), M('cardboard', c, 1., .20), a=a, bevel=.02)
        W.lathe((-6.7, CUT, -2.6), [(.16, 0), (.17, .03), (.03, .06), (.03, .8)], IROND, 14); W.lathe((-6.7, CUT + .7, -2.6), [(.34, 0), (.18, .34)], M('canvas', '#d98f70', .8, .22), 18); W.lathe((1.6, CUT + .02, 2.2), [(.9, 0), (.88, .02), (0, .02)], M('canvas', '#a5432f', .8, .20, dirt=.4), 28)
    # what is solid: the walls up to the cut and what stands in the rooms. The lid brings its own
    WD, CR = M('planks', '#8f6a48', 1.6), paper(2)
    with W.set(show=False, solid=True):
        for m, L in ((CR, ((-7.5, 7.5, -4, -3.72, -.5, CUT), (-7.5, -4.4, -3.72, .38, -.5, CUT), (3., 7.5, -3.72, .38, -.5, CUT), (-7.5, .85, .38, 1.2, -.5, CUT), (1.95, 7.5, .38, 1.2, -.5, CUT), (.85, 1.95, .38, 1.2, 2.15, CUT),
            (2.65, 7.5, 1.2, 4, -.5, CUT), (.15, 2.65, 1.2, 4, 2.75, CUT), (.15, .6, 3.76, 4, 0, 2.75), (1.8, 2.65, 3.76, 4, 0, 2.75), (.6, 1.8, 3.76, 4, 2.1, 2.75), (-7.5, -6.2, 1.2, 4, -.5, CUT), (-1., .15, 1.2, 4, -.5, CUT), (-6.2, -1., 1.2, 1.36, -.5, CUT), (-6.2, -6., 3.76, 4, 0, CUT), (-1.2, -1., 3.76, 4, 0, CUT), (-6., -1.2, 3.76, 4, 2.2, CUT), (-6.2, -1., 1.36, 3.76, CUT - .12, CUT))),
            (WD, ((-4.4, 3., -3.72, .38, -.5, .01), (.85, 1.95, .38, 1.2, -.5, .01), (.15, 2.65, 1.2, 4, -.5, .01), (1.40, 2.50, -3.70, -3.02, 0, .89), (-4.18, -2.52, -3.72, -3.33, 0, 2.35), (-3.98, -3.52, -2.93, -2.51, 0, .46), (-3.55, -2.25, -.12, .34, 0, .90), (-6.05, -3.45, 1.36, 2.06, 0, .89), (-3.25, -1.35, 1.36, 1.94, 0, 2.40), (-2.15, -1.25, 2.61, 3.51, 0, .46), (5.0, 6.2, -3.3, -2.5, CUT, CUT + .78), (-6.8, -6.0, 2.2, 3.0, CUT, CUT + 1.2)))):
            for a, b, c, d, y0, y1 in L: box(((a + b) / 2, y0, (c + d) / 2), (b - a, y1 - y0, d - c), m, bevel=0)
        for X, Z, A in ((-3.35, -1.75, 62), (.55, -2.70, -14)):
            with W.at(X, 0, Z, A): box((0, 0, .02), (.84, .48, .8), RUGR, bevel=0); box((0, .48, -.32), (.84, .56, .24), RUGR, bevel=0)
    [way(x, 1, z) for x, z in ((1.2, 2.6), (1.4, .6), (-1, -1.6), (1.6, -2.2), (-3.6, 2.8))]
    # the lid as something to stand on, round the middle of its underside
    LS = []
    def lid_(x0, x1, y0, y1, z0, z1):
        c = np.array([[x, y, z] for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]); LS.extend(np.round(c[[i for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)) for i in (f[0], f[1], f[2], f[0], f[2], f[3])]], 2).ravel().tolist())
    T = H4 - CUT; hx0, hx1, hz0, hz1 = HOLE
    for q in ((-7.5, hx0, 0, T, -4, 4), (hx1, 7.5, 0, T, -4, 4), (hx0, hx1, 0, T, -4, hz0), (hx0, hx1, 0, T, hz1, 4), (-7.75, 7.75, T - .7, T + .5, 3.84, 4.2), (-7.75, 7.75, T - .7, T + .5, -4.2, -3.84), (7.38, 7.75, T - .7, T + .5, -3.84, 3.84), (-7.75, -7.38, T - .7, T + .5, -3.84, 3.84),
        (3.2, 6., T, T + 1.2, -2.6, .2), (-6.65, -5.75, T, T + 2.2, -2.85, -1.95), (-4.2, -3., T, T + 1.75, -3.2, -2.), (-3.65, 2.85, T + .53, T + 2.15, 3.8, 4.)): lid_(*q)
E_('lid', HX, OY + CUT, HZ, shape=LS, zone='shop')
# ================ what has been carried out already, and what always stood in the lane
def thing(x, z, a, *boxes_):
    with W.at(x, OY, z, a): [box((bx, by, bz), s, m, bevel=.03) for bx, by, bz, s, m in boxes_]
OAK8, RED8, GRN8, CLO8 = M('planks', '#9a6c44', 1.6, wear=.35), M('canvas', '#b4552f', 1.1, dirt=.3), M('canvas', '#4f7a55', 1.1, dirt=.3), M('cardboard', '#c99a62', 1.)
thing(39.4, -68.6, 70, (0, 0, 0, (1.7, 1.0, .6), OAK8), (0, 1.0, 0, (1.8, .07, .68), WOODD), (-.4, 1.07, 0, (.5, .34, .24), RED8)); thing(40.4, -71.6, 20, (0, 0, 0, (.9, .46, .85), GRN8), (0, .46, -.34, (.9, .55, .2), GRN8), (-.4, .46, 0, (.16, .2, .8), GRN8), (.4, .46, 0, (.16, .2, .8), GRN8)); thing(38.2, -70.6, -12, (0, 0, 0, (.9, .8, .9), CLO8), (.08, .8, 0, (.7, .6, .7), CLO8)); thing(60.6, -72.4, 5, (0, 0, 0, (1.1, 2.1, .5), OAK8), (0, 2.1, 0, (1.2, .08, .6), WOODD))
# up on to the roof: his ladder is lent out, but somebody has stacked things
thing(59.6, -68.4, 0, (0, 0, 0, (1.6, 1.5, 1.6), CLO8)); thing(59.4, -70.6, 0, (0, 0, 0, (2.0, 3.2, 1.7), OAK8), (0, 3.2, 0, (2.1, .08, 1.8), WOODD))
for x, z in ((38.2, -44.4), (68., -44.2), (68., -72.), (38., -66.2), (47.4, -42.7), (57., -42.7)):
    with W.set(solid=False): W.lathe((x, OY, z), [(.24, 0), (.24, .1), (.11, .3), (.07, .6), (.055, 3.6), (.10, 3.66), (.05, 3.8)], IROND, 14); W.lathe((x, OY + 3.8, z), [(.12, 0), (.20, .42), (.20, .44)], M('plain', '#ffdc9a', 1., .9), 8); W.lathe((x, OY + 4.24, z), [(.27, 0), (.06, .24), (0, .32)], IROND, 8)
    hard(x - .12, x + .12, OY, OY + 4, z - .12, z + .12); W.light(x, OY + 3.7, z, '#ffc98a', 8., 26.)
crates(66.4, OY, -68.6, 40, (3, 2, 1), 'wwwasw'); crates(38.4, OY, -48., 90, (2, 1), 'waw'); crates(63., OY, -72.6, 0, (3, 1), 'wsww'); crates(41.6, OY, -43.4, 0, (2,), 'ws')
# ================ the edges: other people's walls, and a door in one of them with a bell
wall(69.8, -74, 69.8, -42, OY, 6., paper(6), paper(3), [(22, 0, 1.5, 2.4), (8, 1.3, 2.4, 2.2), (15, 1.3, 1.8, 2.2), (28, 1.3, 1.8, 2.2)]); BELL = (69.45, OY + 1.35, -53.5)
with W.set(solid=False):
    for z, w_ in ((-66, 2.4), (-59, 1.8), (-46, 1.8)): W.quad((70.05, OY + 1.3, z - w_ / 2), (70.05, OY + 1.3, z + w_ / 2), (70.05, OY + 3.5, z + w_ / 2), (70.05, OY + 3.5, z - w_ / 2), M('plain', '#ffcf86', 1., .7)); W.quad((70.05, OY + 3.5, z - w_ / 2), (70.05, OY + 3.5, z + w_ / 2), (70.05, OY + 1.3, z + w_ / 2), (70.05, OY + 1.3, z - w_ / 2), M('plain', '#ffcf86', 1., .7)); box((69.9, OY + 1.3, z), (.1, 2.2, .1), SKIRT, bevel=0)
    # the hall behind the door
    box((71.3, OY - .1, -52), (2.8, .1, 2.6), WOOD, bevel=0); box((72.6, OY, -52), (.2, 3., 2.6), paper(1), bevel=0); [box((71.3, OY, -52 + s * 1.3), (2.8, 3., .2), paper(1), bevel=0) for s in (-1, 1)]; box((71.3, OY + 2.9, -52), (2.8, .2, 2.8), HULL, bevel=0); W.light(71.4, OY + 2.3, -52, '#ffc98a', 3., 8.)
    # the bell: a brass one on a hook, with a string
    x, y, z = BELL; box((69.6, y + .55, z), (.06, .5, .3), WOODD, bevel=.02); W.pipe([(69.6, y + .95, z), (69.25, y + 1.0, z), (69.2, y + .86, z)], .025, IROND, 6)
    W.lathe((69.2, y + .52, z), [(.20, 0), (.17, .06), (.12, .20), (.07, .30), (0, .34)], GLASSF, 18); W.pipe([(69.2, y + .5, z), (69.2, y - .1, z)], .012, RUGR, 5); W.lathe((69.2, y - .2, z), [(0, 0), (.05, .03), (.05, .09), (0, .12)], RUGR, 10)
hard(69.7, 70., OY, OY + 2.4, -52.75, -51.25)
with W.set(group='own:door9', solid=False): box((69.74, OY + .02, -52), (.09, 2.34, 1.42), M('paintwood', '#3a7a72', 1.4, wear=.4), bevel=.02); [box((69.68, OY + .3 + i * 1.1, -52), (.04, .8, .9), M('paintwood', '#4a8f86', 1.4, wear=.4), bevel=.02) for i in (0, 1)]; W.lathe((69.66, OY + 1.05, -51.5), [(.05, 0), (.05, .02), (0, .06)], GLASSF, 10, R=rot(0, 0, 90))
wall(36.2, -74, 36.2, -42, OY, 6., paper(1), paper(5), [(18, 0, 5., 3.6), (7, 1.3, 2.4, 2.4), (28, 1.3, 2., 2.4)]); wall(70, -73.9, 36, -73.9, OY, 6., paper(4), HULL, [(9, 1.6, 2.4, 2.4), (27, 1.6, 2., 2.4)])
for x, z, w_, al in ((36.2, -67, 2.4, 0), (36.2, -46, 2., 0), (61, -73.9, 2.4, 1), (43, -73.9, 2., 1)): box((x, OY + 1.3 + .3 * al, z), (w_ if al else .08, 2.4, .08 if al else w_), M('plain', '#22344a', 1.), bevel=0)
bar([(57.4, -42.2), (36, -42.2)], OY); bar([(70, -42.2), (63.4, -42.2)], OY)
# ================ the grab: a hub on a long chain and four arms. It hangs high over the lane
GX, GY, GZ = 53., OY + 27., -55.; GRAB = M('panel', '#c98b3a', 2.4, wear=.45, dirt=.25); REACH = 6.4      # REACH: from the hub down to the underside of what it carries
with W.at(GX, GY, GZ), W.set(solid=False):
    with W.set(group='own:grab'):
        W.lathe((0, -.9, 0), [(0, 0), (.7, .05), (1.1, .5), (1.1, 1.2), (.6, 1.7), (.35, 2.5), (0, 2.6)], GRAB, 20); W.lathe((0, -.3, 0), [(1.16, 0), (1.22, .05), (1.22, .3), (1.16, .35)], IROND, 20); [W.lathe((sin(a) * 1.1, 0, cos(a) * 1.1), [(0, -.12), (.12, 0), (0, .12)], LITW, 8) for a in np.arange(4) * pi / 2]
        for i in range(16): W.pipe([(sin(t) * (.26 if i % 2 else 0), 2.1 + i * .92 + .58 + cos(t) * .58, sin(t) * (0 if i % 2 else .26)) for t in np.linspace(0, 2 * pi, 13)], .09, IROND, 6, ends=False)
        W.pipe([(0, 16.8, 0), (0, 74, 0)], .2, IROND, 6)
    for i, (sx, sz) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))):
        with W.set(group=f'own:arm{i}'):
            P_ = [(sx * .8, .1, sz * .5), (sx * 5.2, -.5, sz * 2.8), (sx * 8.3, -3., sz * 4.7), (sx * 8.35, -5.6, sz * 4.72)]
            for a, b, t in zip(P_, P_[1:], (.62, .5, .4)): W.beam(a, b, t, t * 1.2, GRAB)
            [W.lathe((x, y - .4, z), [(.0, 0), (.42, .06), (.42, .74), (0, .8)], IROND, 14) for x, y, z in P_[:3]]; W.beam((sx * 8.4, -5.5, sz * 4.75), (sx * 7.5, -5.62, sz * 4.2), .36, .24, IROND)
# ================ who is here
E_('check', 60, OY, -46, 200, id='house', r=5); E_('zone', 53, OY, -57.6, id='shop', size=[16.4, 8, 15.6], music='fight')
for t, x, z, a in (('mover', 51.2, -63.2, 200), ('mover', 45.4, -63.4, 120), ('packer', 43.2, -62.6, 60), ('packer', 47, -61.6, 20)): foe(t, x, OY, z, a, 'search')
for w_, L_ in enumerate(([('mover', 56, -62), ('sticker', 42, -58), ('blower', 63, -60), ('packer', 50, -58), ('packer', 53, -60)], [('lifter', 50, -60), ('winder', 42, -62), ('shaker', 41, -52), ('sticker', 62, -62)], [('mover', 44, -61), ('winder', 60, -62), ('floater', 42, -54), ('floater', 58, -64), ('sticker', 48, -63)])): [foe(t, x, OY, z, 0, 'shop', w_) for t, x, z in L_]
E_('ring9', 69.2, OY, -53.5, 270, door=[69.74, OY, -52.7]); E_('pot9', HX + 1.75, OY + 1.998, HZ - 3.55, at=[HX + 1.9, OY, HZ - 2.55])
E_('door', 36.2, OY, -56, 90, id='out', w=5, h=3.6); E_('valve', 39.4, OY + .02, -61.4, 90, id='out', opens='out', after='shop')
# ================ out of everybody's stairs one stair, down to the glass hall
STONE8, KIT8, MARB, IRO8 = M('ashlar', '#bfb39b', 1.8, dirt=.3), M('tiles', '#8fb3b0', 1.), M('concrete', '#e6e0d6', 2.4), M('steel', '#5f6d78', 1.4, wear=.4)
_flight((36, OY, -56), (25.6, 41.2, -56.4), 5, WOOD, rug=RUGR); floor(20.4, 25.6, -60, -53, 41.2, KTILE); bar([(25.6, -53.9), (25.6, -53), (20.4, -53), (20.4, -54.1)], 41.2); bar([(25.6, -58.9), (25.6, -60), (20.4, -60), (20.4, -59.1)], 41.2)
_flight((20.4, 41.2, -56.6), (12, 38, -57), 5, STONE8); floor(2, 12, -62, -52, 38., M('mosaic', '#d8c8a8', 2.)); bar([(12, -54.5), (12, -52), (9.5, -52)], 38.); bar([(12, -59.5), (12, -62), (2, -62), (2, -52), (4.5, -52)], 38.)
_flight((7, 38, -52), (4.6, 33.4, -43.4), 5, KIT8); floor(1.2, 8, -43.4, -39.4, 33.4, WOOD); bar([(1.9, -43.4), (1.2, -43.4), (1.2, -39.4)], 33.4); bar([(7.2, -43.4), (8, -43.4), (8, -39.4), (6.6, -39.4)], 33.4)
_flight((4, 33.4, -39.4), (1.5, HALL_Y, -33), 5, MARB, rug=RUGB); floor(-5, 8, -33, -25.6, HALL_Y)
with W.set(solid=False): W.lathe((3, 38, -60.6), [(.3, 0), (.42, .1), (.5, .55), (.42, .6), (.4, .5)], RIB, 16); W.beam((22, 40.5, -56.5), (30, 62, -70), .3, .4, RIB); W.beam((7, 37.3, -57), (10, 66, -80), .4, .5, RIB); W.beam((4.6, 32.7, -41.4), (14, 60, -62), .25, .35, RIB)
[drop(x, y, z, 6.) for x, y, z in ((7, 50, -57), (1, 40, -31), (23, 52, -58.6))]
E_('say', 33.5, 43.4, -56, id='k9_out', r=4)
