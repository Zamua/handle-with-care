# The way of the carried house: two wide ramps of planks over the stairs, the house itself (it is moved by src/places/dawn/carry.js), a tree across the road, the free plot on the square, the robots on the way
ck = np.random.RandomState(41); YELLOW, REDC, BOARD = M('panel', '#e0a52a', 1.6, wear=.5), M('panel', '#b8392c', 1.4, wear=.4), M('planks', '#b08a5e', 1.4, wear=.5)
R1, R2 = (-102., 17., -115.4, 23.5, -13.4, -3.), (-122.3, 23.5, -135.5, 30., 8.1, 18.3)      # the ramps: x and height of the foot, x and height of the top, the two sides (z). Also in carry.js
PLOT = (-155.6, 30., -15.3)
# ---------------------------------------------------------------- what is gone
def past(z): return lambda p: p['v'][:, 2].max() > z      # not the wall of the house next door, which begins there
def small(y): return lambda p: (np.ptp(p['v'], 0) < (6., 14., 6.)).all() and p['v'][:, 1].max() > y + .12
clear(-106.4, -95.6, 16.3, 31, -15, 26, small(17)); clear(-126.85, -115.2, 22.8, 38, -15, 21, small(23.5)); clear(-149.4, -136.4, 29.3, 45, -21, 20.6, small(30))      # what stands about on the three streets
clear(-137.2, -134.9, 29.3, 45, 4., 21., small(30)); clear(-164.4, -145., 29.3, 45, -20.75, -10.6, small(30)); clear(-164.6, -154.8, 18, 47, -20.6, -10.9)                                                          # the square north of the tower, and the house on the plot
clear(-115.8, -106.4, 12.9, 42, -20.2, -2.9, past(-18.5)); clear(-107.4, -106., 19.5, 21.4, -16.3, -13.1); clear(-135.8, -126.7, 21.4, 46, 5.9, 20.6, past(6.9))                                                                 # beside both stairs one house, and the stairs
clear(-120, -106, 23, 40, -19., -2.9, small(23.5))
def cut_(x0, x1, y0, y1, z0, z1, top=-99):
    """a rectangular hole in every flat piece between two heights: what is left of each triangle outside of it"""
    for p in W.P:
        v = p['v']
        if v[:, 1].min() < y0 or v[:, 1].max() < top or v[:, 1].max() > y1 or v[:, 0].max() <= x0 or v[:, 0].min() >= x1 or v[:, 2].max() <= z0 or v[:, 2].min() >= z1: continue
        A = [k for k in p if isinstance(p[k], np.ndarray) and len(p[k]) == len(v) and k != 't']; X, T = {k: [] for k in A}, []; n = 0
        for t in p['t']:
            left = [np.eye(3)]; out = []
            for ax, at, sg in ((0, x0, -1), (0, x1, 1), (2, z0, -1), (2, z1, 1)):       # weights of the three corners; clipped against one side after the other
                rest = []
                for q in left:
                    d = sg * (q @ v[t][:, ax] - at); I, O = [], []
                    for i in range(len(q)):
                        j = (i + 1) % len(q)
                        (O if d[i] > 0 else I).append(q[i])
                        if (d[i] > 0) != (d[j] > 0): m = q[i] + (q[j] - q[i]) * d[i] / (d[i] - d[j]); O.append(m); I.append(m)
                    if len(O) > 2: out.append(np.array(O))
                    if len(I) > 2: rest.append(np.array(I))
                left = rest
            for q in out:
                for k in A: X[k].append(q @ p[k][t].astype(float) if p[k].dtype.kind == 'f' else np.repeat(p[k][t][:1], len(q), 0))
                T += [[n, n + i, n + i + 1] for i in range(1, len(q) - 1)]; n += len(q)
        if T: p.update({k: np.concatenate(X[k]).astype(p[k].dtype) for k in A}); p['t'] = np.array(T, dtype=p['t'].dtype)
        else: p['gone'] = 1
    W.P[:] = [p for p in W.P if not p.get('gone')]
cut_(-135.5, -126.8, 29., 29.9, 8., 18.4); cut_(-137.2, -134.9, 29.2, 31.9, 8., 18.4, 30.1)        # the ground between the houses, and the wall along the third street
# ---------------------------------------------------------------- the ground where they stood
def patch_(x0, x1, y0, y1, z0, z1, m=SLAB, side=ASH): W.slab([(x0, z1), (x1, z1), (x1, z0), (x0, z0)], y0, y1, m, side=side)
patch_(-115.4, -106.2, 15., 17., -20.2, -2.8, M('grass', '#d9d2b0', 3.4)); patch_(-135.5, -126.8, 21.5, 23.5, 5.92, 20.68)        # a finger inside of the two slabs below, or their sides flicker
patch_(-115.9, -115.35, 15., 23.5, -20.2, -2.8, STONE); patch_(-136., -135.45, 21.5, 30., 5.9, 20.7, STONE)
patch_(-164.6, -154.8, 28., 30., -20.6, -10.9, SLAB)
for z0, z1 in ((5.9, 8.05), (18.35, 20.7)): patch_(-135.5, -127.2, 21.5, 30., z0, z1, SLAB, ASH); rail2([(-127.4, z0 + .1), (-127.4, z1 - .1)], 30.)
rail2([(-115.6, -18.9), (-115.6, -13.6)], 23.5)
# a small garden in the gap beside the first ramp
bank_ = lambda x: float(np.interp(x, [-115.3, -114.5, -113, -112, -111, -110], [23.1, 22.95, 21.8, 20.45, 18.65, 17.]))       # the hill itself comes through here
for x, z, s, k in ((-112.8, -16.6, .9, 4), (-110.4, -17.8, .65, 7)): tree2(x, bank_(x) - .2, z, s, None, k)
for i in range(60): x = ck.uniform(-114.8, -106.8); W.put(ck.choice(['grassA', 'grassB', 'weed']), x, bank_(x) - .03, ck.uniform(-18.7, -13.9), ck.uniform(0, 360), ck.uniform(.8, 1.4))
W.put('bench', -107.6, 17., -17.7, 0); E_('lost', -150, 64., -4, id='z_hill1'); crates_(-107.4, 17., -14.6, 0, (1,), 'w')
# ---------------------------------------------------------------- the ramps
def ramp_(xa, ya, xb, yb, z0, z1, seed):
    L, H_, w, zm, q = xa - xb, yb - ya, z1 - z0, (z0 + z1) / 2, np.random.RandomState(seed); a = math.atan2(H_, L); at_ = lambda t, d=0.: (xa - t * L - d * math.sin(a), ya + t * H_ + d * math.cos(a))
    with W.set(show=False):          # one smooth slope to walk on, and both sides shut
        W.quad((xb, yb, z1), (xa, ya, z1), (xa, ya, z0), (xb, yb, z0), BOARD)
        for z in (z0, z1): W.mesh([(xa, ya - .3, z), (xb, ya - .3, z), (xb, yb, z), (xa, ya, z)], [[0, 1, 2], [0, 2, 3]], [(0, 0)] * 4, BOARD)
    n = int(math.hypot(L, H_) / .44)
    with W.set(solid=False):
        for i in range(n):
            x, y = at_((i + .5) / n, -.13 + q.uniform(-.012, .012)); W.box((x, y, zm + q.uniform(-.09, .09)), (.41, .12, w + .1), M('planks', q.choice(['#b08a5e', '#a17b52', '#bd9a6c', '#957350']), 1.4, wear=.5), R=rot(0, 0, -math.degrees(a)) @ rot(0, q.uniform(-.7, .7), 0), bevel=0)
        for z in (z0 + .12, zm - w / 4, zm, zm + w / 4, z1 - .12): (x0, y0), (x1, y1) = at_(.03, -.34), at_(.99, -.34); W.beam((x0, y0, z), (x1, y1, z), .2, .26, OAKD)
        for z, s in ((z0, -1), (z1, 1)):
            for i in range(int(L / .5)):       # its sides: boards that stand
                t = (i + .7) / (L / .5); x, y = at_(t, -.2)
                if y - ya > .25: W.box((x, ya, z - s * .06), (.44, y - ya, .07), M('planks', q.choice(['#8a6a48', '#7d5e3e', '#96764f']), 1.4, wear=.5), bevel=0)
            for t in (.3, .62, .97): x, y = at_(t, -.1); W.box((x, ya, z + s * .02), (.2, y - ya, .16), OAKD, bevel=0)
            (x0, y0), (x1, y1) = at_(.0, .10), at_(1., .10); W.beam((x0, y0, z - s * .1), (x1, y1, z - s * .1), .16, .16, YELLOW)      # an edge one can see
ramp_(*R1, 1); ramp_(*R2, 2); hard(-102.4, -102., 16.5, 17.0, R1[4], R1[5])
for x, y, z in ((-101.4, 17., -14.2), (-121.8, 23.5, 19.2)): W.put('barrel2', x, y, z, 20, 1.); lamp(x - .2, y, z + 1.1, 90, 3.6) if y > 20 else None
# ---------------------------------------------------------------- the house: its middle on the ground of its floor, looking along +z, the porch behind. It is baked where it waits
HX, HY, HZ, UP_ = -101., 17., 14., 7.75; hw, hd, hh = 6., 6.6, 3.3; HOUSE, STEPS = [], []
class Solid_:
    """the boxes that are solid, seen from the middle of the floor: x, foot, z, width, height, depth"""
    def __init__(s, L): s.L = L
    def solid(s, x0, x1, y0, y1, z0, z1): s.L.append([round(float(v), 3) for v in ((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0)])
    def box(s, c, size, m, **k): k.setdefault('bevel', 0); W.box(c, size, m, **k); s.solid(c[0] - size[0] / 2, c[0] + size[0] / 2, c[1], c[1] + size[1], c[2] - size[2] / 2, c[2] + size[2] / 2)
def walls_(s, w, d, h, holes, out, inn, t=.26):
    """holes: side (0 +z, 1 +x, 2 -z, 3 -x) -> [(left, right, foot, top, arched)]"""
    turn = [lambda u, v: (u, v), lambda u, v: (v, -u), lambda u, v: (-u, -v), lambda u, v: (-v, u)]
    for k in range(4):
        L, D = (w, d) if k % 2 == 0 else (d, w); H_ = sorted(holes.get(k, []))
        def bar(a, b, y0, y1):
            if b - a < .02 or y1 - y0 < .02: return
            (x0, z0), (x1, z1) = turn[k](a, D / 2 - t), turn[k](b, D / 2); s.solid(min(x0, x1), max(x0, x1), y0, y1, min(z0, z1), max(z0, z1))
        with W.at(0, 0, 0, k * 90):
            wall(L, h, H_, out, D / 2, t, out)
            with W.at(0, 0, 0, 180): wall(L - 2 * t, h, [(-b, -a, e, f, g) for a, b, e, f, g in H_], inn, -(D / 2 - t), .001, inn)
            X = -L / 2
            for a, b, e, f, g in H_: bar(X, a, 0, h); bar(a, b, f, h); bar(a, b, 0, f if e >= .5 else e); X = b
            bar(X, L / 2, 0, h)
hs, st_ = Solid_(HOUSE), Solid_(STEPS); BLUE, IN_, FLOOR_ = stucco('#9cc3cf'), M('plaster', '#f3e3c2', 2.2), M('planks', '#c79a66', 1.2, wear=.3)
with W.at(HX, HY + UP_, HZ, 180), carried('carry'):
    hs.box((0, -.3, 0), (hw, .3, hd), BLUE, top=FLOOR_); W.box((0, -.42, 0), (hw + .3, .14, hd + .3), STONE, bevel=0)
    for x in (-2.1, 2.1): W.box((x, -.72, -.2), (.4, .34, hd + 3.4), YELLOW, bevel=0)       # two girders under it, on the backs of the brothers
    for z in (-3.2, 0, 3.2): W.box((0, -.72, z), (hw - 1., .3, .34), YELLOW, bevel=0)
    walls_(hs, hw, hd, hh, {0: [(-1.9, -.5, .9, 2.35, 0), (.5, 1.9, .9, 2.35, 0)], 1: [(-1.9, -.2, .85, 2.35, .35), (1., 2.2, .95, 2.3, 0)], 2: [(-.85, .85, 0, 2.55, .6), (1.5, 2.4, 1., 2.2, 0)], 3: [(-2.2, -1., .95, 2.3, 0), (.2, 1.9, .85, 2.35, .35)]}, BLUE, IN_)
    for k, a, D, L in ((1, 90, hw, (-1.05, 1.6)), (3, 270, hw, (-1.6, 1.05)), (0, 0, hd, (-1.2, 1.2))):
        with W.at(0, 0, 0, a):
            for x in L:
                W.put('fbox', x, .85, D / 2 + .02, 0)
                for s in (-1, 1): W.box((x + s * 1.02, .85, D / 2 + .05), (.42, 1.5, .06), PAINT('#2f6f7a'), bevel=0)
    for k in (0, 1, 2, 3):              # a band round its foot and one under the roof
        with W.at(0, 0, 0, k * 90): L, D = (hw, hd) if k % 2 == 0 else (hd, hw); [W.box((0, y, D / 2 + .03), (L + .12, .16, .1), STONE, bevel=0) for y in ((.02, hh - .14) if k != 2 else (hh - .14,))]
    # the roof: a gable to the front and one to the porch
    RY, EV = 2.3, .55
    for z in (-1, 1): W.mesh([(-hw / 2, hh, z * hd / 2), (hw / 2, hh, z * hd / 2), (0, hh + RY, z * hd / 2)], [[0, 1, 2]] if z > 0 else [[1, 0, 2]], [(-hw / 2, 0), (hw / 2, 0), (0, RY)], BLUE); W.lathe((0, hh + .85, z * hd / 2 - .04 * z), [(0, 0), (.36, 0), (.36, .1), (0, .1)], WOODD, 16, R=rot(90 * z))
    ex, ey, ez = hw / 2 + EV, hh - RY * EV / (hw / 2), hd / 2 + .4
    for s in (-1, 1):
        A = lambda u, v, s=s: np.stack([s * ex * (1 - v) + 0 * u, ey + (hh + RY - ey) * v + 0 * u + .1, (ez - 2 * ez * u) * s], -1); n_ = len(W.P); tiled(A, 11, lambda v: 2 * ez, TILE, tw=.34, seed=5 + s); [p.update(group='own:carry') for p in W.P[n_:]]
        c = [(s * ex, ey, ez * s), (s * ex, ey, -ez * s), (0, hh + RY, -ez * s), (0, hh + RY, ez * s)]; W.quad(*c, M('tiles', '#a8452f', 2.2)); W.quad(*c[::-1], WOODD)
        for z in (-ez, ez): W.beam((s * ex, ey, z), (0, hh + RY, z), .1, .2, PAINT('#f2ead8'))
    W.box((0, hh + RY, 0), (.3, .16, 2 * ez), M('tiles', '#c25a40', 2.2), bevel=.04)
    hs.box((1.5, hh + .2, 1.2), (.8, 2.7, .8), M('brick', '#d8a98c', 1.6)); W.box((1.5, hh + 2.9, 1.2), (1., .16, 1.), STONE, bevel=0); W.lathe((1.5, hh + 3.06, 1.2), [(.2, 0), (.22, .1), (.17, .5), (.2, .55), (.14, .55)], M('plaster', '#c27a4e', 1.2), 12)
    # the porch and its rail, the door that stands open, a seven beside it
    hs.box((0, -.28, -hd / 2 - 1.), (3.6, .28, 2.), WOOD); W.box((0, -.5, -hd / 2 - 1.9), (3.6, .22, .2), OAKD, bevel=0)
    for x in (-1.75, 1.75): rail2([(x, -hd / 2 - .1), (x, -hd / 2 - 1.95)], 0., PAINT('#f2ead8'), .9); hs.solid(x - .06, x + .06, 0, .95, -hd / 2 - 2., -hd / 2)
    with W.at(-.85, 0, -hd / 2, 105): W.box((.42, .02, 0), (.84, 2.3, .07), PAINT('#c8553d'), bevel=0); W.lathe((.74, 1.05, .05), [(0, 0), (.05, .01), (.04, .05), (0, .06)], BRZ, 8, R=rot(90))
    with W.at(-1.25, 1.7, -hd / 2 - .02, 180): W.lathe((0, 0, 0), [(0, 0), (.24, 0), (.22, .04), (0, .05)], PAINT('#f2ead8'), 16, R=rot(90)); text('7', 0, -.16, .32, NAVY, 0, .06) if False else [W.box(c, s, NAVY, R=rot(0, 0, a), bevel=0) for c, s, a in (((0, .08, .06), (.2, .05, .02), 0), ((.03, -.13, .06), (.05, .22, .02), -20))]
    W.put('lantern', 1.2, 1.9, -hd / 2 - .02, 180); W.light(1.2, 1.9, -hd / 2 - .5, '#ffc98a', 3., 5.)
    # inside: a stove with a pot, a table, a bed, a rug. They stand along the front, both long sides are free to stand on
    hs.box((-1.5, 0, 2.55), (.9, .85, .8), M('panel', '#3b4a50', 1.2, wear=.4)); W.pipe([(-1.5, .85, 2.8), (-1.5, hh, 2.8)], .09, IRN, 8); W.lathe((-1.5, .85, 2.45), [(0, 0), (.24, 0), (.27, .1), (.25, .3), (.28, .32), (0, .30)], M('panel', '#d94a35', 1.), 14); W.box((-1.5, .3, 2.14), (.4, .3, .03), M('plain', '#ffb060', 1, .8), bevel=0)
    hs.box((1.2, 0, 2.45), (1.7, .5, 1.1), WOODD); W.box((1.2, .5, 2.45), (1.6, .16, 1.04), CLOTH('#d9634a'), bevel=.04); W.box((1.75, .66, 2.45), (.42, .14, .8), CLOTH('#f3efe6'), bevel=.05)
    W.box((0, .005, -.2), (2.4, .015, 3.), CLOTH('#b8573f'), bevel=0); W.box((0, .012, -.2), (2., .015, 2.6), CLOTH('#e8c98a'), bevel=0)
    W.box((0, hh - .02, 0), (hw - .6, .06, hd - .6), IN_, bevel=0); W.pipe([(0, hh, 0), (0, 2.45, 0)], .015, IRN, 4); W.lathe((0, 2.2, 0), [(.34, 0), (.1, .26), (0, .28)], M('panel', '#e8b93a', 1.), 14); W.lathe((0, 2.12, 0), [(0, 0), (.08, .04), (0, .14)], M('plain', '#ffe0a8', 1, .9), 10); W.light(0, 2., 0, '#ffd09a', 6., 6.)
    hs.solid(-hw / 2 + .2, hw / 2 - .2, hh - .05, hh + .1, -hd / 2 + .2, hd / 2 - .2)
    for x, y in ((.7, 1.5), (-.1, 1.65)): W.box((x, y, hd / 2 - .3), (.34, .42, .03), OAKD, bevel=0); W.box((x, y + .04, hd / 2 - .33), (.26, .34, .02), M('plain', '#7fa8a0', 1), bevel=0)
# what one climbs up by: four boards on ropes under the porch
with W.at(HX, HY + UP_, HZ, 180), carried('carrysteps'):
    for x, y, z, w in ((-1.35, -5.75, -8.3, 2.0), (1.05, -3.95, -7.7, 2.0), (-1.35, -2.0, -6.9, 2.0)):
        st_.box((x, y, z), (w, .16, 1.7), WOOD); [W.box((x + i * (w / 2 - .12), y - .02, z), (.12, .2, 1.76), YELLOW, bevel=0) for i in (-1, 1)]
        for i in (-1, 1): W.pipe([(x + i * (w / 2 - .1), y + .1, z + .7), (max(-1.7, min(1.7, x + i * .9)), -.35, -hd / 2 - 1.85)], .035, M('canvas', '#c9b08a', .5), 5)
E_('carry', HX, HY, HZ, 180, up=UP_, boxes=HOUSE, steps=STEPS, roof=[ex, ey, ez, hh + RY], plot=list(PLOT), ramps=[list(R1), list(R2)], tree=[-127.6, 26.5, 13.2])
E_('aboard7', 0, 0, 0, id='z_hill2', at=[2.3, .5, 1.3]); E_('aboard7', 0, 0, 0, id='z_hill3', at=[0, hh + RY + .7, -1.6])
# ---------------------------------------------------------------- the tree that has come down across the second ramp, and what is left of it
with carried('carrytree'), W.at(-127.6, 0, 13.2):
    b_ = 23.5 + (127.6 - 122.3) * 6.5 / 13.2; bark = M('bark', '#a58868', 1.2) if 'bark' in LAYERS else OAKD
    W.pipe([(0, b_ + .42, -4.4), (.1, b_ + .45, -1.), (0, b_ + .5, 2.), (.1, b_ + .6, 4.2)], [.36, .32, .24, .12], bark, 10); W.lathe((0, b_ + .42, -4.45), [(0, 0), (.34, 0), (0, .02)], OAK, 12, R=rot(-90))
    for z, a, l in ((.6, .8, 1.7), (1.4, -1., 1.6), (2.4, .5, 1.4), (3., -.5, 1.2)): W.pipe([(0, b_ + .5, z), (math.sin(a) * l, b_ + .7 + abs(math.cos(a)) * l * .6, z + .7)], [.12, .05], bark, 6)
    crown('branch', (0, b_ + 1.35, 2.7), (1.7, 1.15, 2.1), 40, 1.5, 6, .1, tint=((.92, 1., .86), (1, 1, 1)))
W.cyl((-125.9, 23.5, 5.), .4, .45, bark, 12); W.cyl((-125.9, 23.94, 5.), .36, .03, OAK, 12, bevel=.01)
# ---------------------------------------------------------------- the plot, and the ladder one gives directions from
W.box((PLOT[0], 30., PLOT[2]), (7.2, .06, 6.6), CONC, bevel=0)
for i in (-1, 1):
    for j in (-1, 1): W.box((PLOT[0] + i * 3.3, 30.05, PLOT[2] + j * 3.), (.7, .05, .7), PAINT('#d94a35'), bevel=0)
with W.at(-160.6, 30., -9.2, 180):
    for s in (-1, 1):
        for x in (-.42, .42): W.beam((x * 1.25, 0, s * 1.0), (x, 2.7, s * .16), .09, .09, YELLOW)
        for i in range(1, 7): y = i * .4; W.box((0, y, s * (1.0 - .84 * y / 2.7)), (.95, .05, .16), YELLOW, bevel=0)
    W.box((0, 2.7, 0), (1.05, .08, .62), WOOD, bevel=0); hard(-161.1, -160.1, 30., 32.75, -9.7, -8.7)
# ---------------------------------------------------------------- robots, bolt, where one begins again
E_('zone', -101.4, 17, -5, id='hill', size=[6.4, 8, 19], music='fight'); E_('zone', -121, 23.5, 7.5, id='hill2', size=[6.4, 8, 13], music='fight'); E_('zone', -144, 30, -20, id='hill3', size=[6.4, 8, 12.5], music='fight')
for t, x, y, z, i, w_ in (('packer', -99, 17, -8, 'hill', 0), ('packer', -100.6, 17, -11, 'hill', 0), ('mover', -100, 17, -15, 'hill', 0), ('packer', -98.6, 17, -14, 'hill', 1), ('lifter', -102, 17, -18, 'hill', 1),
        ('packer', -118.6, 23.5, 14.6, 'hill2', 0), ('mover', -120, 23.5, 18.4, 'hill2', 0), ('drone', -117.5, 23.5, 16, 'hill2', 0),
        ('packer', -140, 30, -17, 'hill3', 0), ('packer', -145.4, 30, -19, 'hill3', 0), ('mover', -142, 30, -24, 'hill3', 0), ('drone', -142, 30, -18, 'hill3', 1), ('lifter', -141, 30, -22, 'hill3', 1)): foe(t, x, y, z, 0, i, w_)
E_('valve', -156.4, 30.02, -11.3, 180, id='lamps_hill', lamps='hill', after='hill3')
W.ents[:] = [e for e in W.ents if not (e['k'] == 'check' and e['id'] == 'hill')]; E_('check', -98.6, 17, 21., 180, id='hill', r=7); E_('check', -117.6, 23.5, -11., 200, id='hill2', r=5.5); E_('check', -138.4, 30, 9., 180, id='hill3', r=6)
# ---------------------------------------------------------------- light for the dark corners, and a sign that nobody could see before is turned the right way round
lamp2(-125.7, 23.5, 7.2, 90); lamp2(-158.4, 30., -8.8, 180); W.put('lantern', -126.86, 26.3, -4.3, 90); W.light(-126.3, 26.2, -4.3, '#ffc98a', 3.2, 8.); W.put('lantern', -126.86, 26.3, -11.4, 90); W.light(-126.3, 26.2, -11.4, '#ffc98a', 3.2, 8.)
for p in W.P:
    lo, hi = p['v'].min(0), p['v'].max(0)
    if p['show'] and len(p['t']) == 2 and abs(lo[2] + 19.1) < .06 and hi[2] < -19. and abs(lo[0] + 114.8) < .1 and abs(hi[0] + 111.4) < .1: p['uv'] = np.c_[p['uv'][:, 0].min() + p['uv'][:, 0].max() - p['uv'][:, 0], p['uv'][:, 1]]; SIGN_ = 1; print('sign turned', p['layer'], p['uv'].tolist())
