# The streets on the hill by night: Mr Finch without his stairs, houses that hang from cranes, the fight on the square of the bell tower, the crane on top of it. Rules: src/places/home/hill.js
hk = np.random.RandomState(77); YELLOW, REDC, GLOWR = M('panel', '#e0a52a', 1.6, wear=.5), M('panel', '#b8392c', 1.4, wear=.4), M('plain', '#ff4a30', 1, .9); BX, BY, BZ = -151., 30., -4.
class Hut:
    """a house that hangs: what is drawn, and beside it the boxes that are solid (x, foot, z, width, height, depth, seen from the middle of its floor)"""
    def __init__(s, name, x, y, z, a=0): s.name, s.p, s.a, s.B = name, (x, y, z), a, []
    def solid(s, x0, x1, y0, y1, z0, z1): s.B.append([round(float(v), 3) for v in ((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0)])
    def box(s, c, size, m, solid=True, **k):
        k.setdefault('bevel', 0); W.box(c, size, m, **k)
        if solid: s.solid(c[0] - size[0] / 2, c[0] + size[0] / 2, c[1], c[1] + size[1], c[2] - size[2] / 2, c[2] + size[2] / 2)
    def walls(s, w, d, h, holes, out, inn, t=.28):
        """holes: side (0 +z, 1 +x, 2 -z, 3 -x) -> [(left, right, foot, top, arched)]; a hole with a foot of half a metre and more is a window with glass"""
        turn = [lambda u, v: (u, v), lambda u, v: (v, -u), lambda u, v: (-u, -v), lambda u, v: (-v, u)]
        for k in range(4):
            L, D = (w, d) if k % 2 == 0 else (d, w); H = sorted(holes.get(k, []))
            def bar(a, b, y0, y1):
                if b - a < .02 or y1 - y0 < .02: return
                (x0, z0), (x1, z1) = turn[k](a, D / 2 - t), turn[k](b, D / 2); s.solid(min(x0, x1), max(x0, x1), y0, y1, min(z0, z1), max(z0, z1))
            with W.at(0, 0, 0, k * 90):
                wall(L, h, H, out, D / 2, t, out)
                with W.at(0, 0, 0, 180): wall(L - 2 * t, h, [(-b, -a, e, f, g) for a, b, e, f, g in H], inn, -(D / 2 - t), .001, inn)
                X = -L / 2
                for a, b, e, f, g in H:
                    bar(X, a, 0, h); bar(a, b, f, h); bar(a, b, 0, f if e >= .5 else e); X = b
                    if e >= .5: window2((a + b) / 2, e, D / 2, 0, b - a, f - e, False, False, hk.choice(['#2f7d7c', '#a8452f', '#2f4f7f']))
                bar(X, L / 2, 0, h)
    def torn(s, w, d, m):
        """what came up with it: a broken edge of floor, pipes, a bit of wall"""
        W.box((0, -.55, 0), (w - .5, .4, d - .5), CONC, bevel=0)
        for i in range(9): x, z = hk.uniform(-w * .42, w * .42), hk.uniform(-d * .42, d * .42); W.box((x, -.55 - hk.uniform(.2, .8), z), (hk.uniform(.5, 1.3), .9, hk.uniform(.5, 1.3)), CREAMP_ if i % 3 else CONC, a=hk.uniform(0, 90), bevel=0)
        for i in range(3): x, z = hk.uniform(-w * .4, w * .4), hk.uniform(-d * .4, d * .4); W.pipe([(x, -.5, z), (x + .1, -1.6, z), (x + hk.uniform(.3, .8), -2., z + .2)], .06, IRN, 6)
    def slings(s, w, d, y, up):
        """four ropes to one ring over the middle; the long rope from there on is drawn by the game"""
        for i in (-1, 1):
            for j in (-1, 1): W.beam((i * w / 2, y, j * d / 2), (0, up, 0), .07, .07, IRN); W.box((i * w / 2, y - .1, j * d / 2), (.3, .3, .3), YELLOW, bevel=0)
        W.lathe((0, up - .1, 0), [(.0, 0), (.3, .05), (.34, .3), (.0, .5)], YELLOW, 10)
    def done(s, hook, sway, T, mode='sway', **k): E_('hang', *s.p, s.a, id=s.name, boxes=s.B, hook=hook, sway=sway, T=T, mode=mode, **k)
CREAMP_, BOARD = plaster(CREAM), M('planks', '#8a6a48', 1.4, wear=.5)
def rim_(h, w, d, y, gaps=()):
    """a low edge round a flat roof"""
    for x, z, a, c, k in ((0, d / 2, w + .3, .26, 0), (w / 2, 0, .26, d, 1), (0, -d / 2, w + .3, .26, 2), (-w / 2, 0, .26, d, 3)):
        if k not in gaps: h.box((x, y, z), (a, .34, c), CREAMP_)
def rail_(h, x0, z0, x1, z1, y=0.):
    """a balcony railing, solid"""
    L = math.hypot(x1 - x0, z1 - z0); n = max(1, int(L / 1.1))
    for i in range(n + 1): t = i / n; W.beam((x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t), (x0 + (x1 - x0) * t, y + .95, z0 + (z1 - z0) * t), .06, .06, IRN)
    for q in (.5, .95): W.beam((x0, y + q, z0), (x1, y + q, z1), .07, .07, IRN)
    h.solid(min(x0, x1) - .05, max(x0, x1) + .05, y, y + .98, min(z0, z1) - .05, max(z0, z1) + .05)

# ---------------------------------------------------------------- what is gone
# the stairs from the second to the third street
clear(-136.6, -126.6, 20, 32.4, 8.2, 15.8); clear(-136.6, -126.6, 20, 32.4, -37.2, -30.8)
# the lower half of the stair round the tower. Only its last steps, under the corner by the clock, are left
def lower(p):
    v = p['v'] - V(BX, 0, BZ); r = np.maximum(np.abs(v[:, 0]), np.abs(v[:, 2]))
    if r.min() < 3.99 or r.max() < 4.45: return False
    if v[:, 0].min() > 3.9 and v[:, 1].max() > 41.1: return False                          # the side with the clock
    left = v[:, 0].min() > .8 and v[:, 2].max() < -3.9 and v[:, 1].max() > 40.6          # the last steps and their corner
    return not left or (v[:, 2].max() < -6.2 and v[:, 0].min() < 3.6)                     # without the wall on their outer side
print('gone from the tower', clear(BX - 7, BX + 7, 29.85, 43.2, BZ - 7, BZ + 7, lower))
for x, z in ((3.2, 14.6), (3.2, -13.6)):          # two trees, of which only the stumps are left, and the benches in the way of the house
    clear(BX + x - .5, BX + x + .5, 29.8, 45, BZ + z - .5, BZ + z + .5); W.cyl((BX + x, BY + .4, BZ + z), .3, .5, OAKD, 10); W.cyl((BX + x, BY + .9, BZ + z), .27, .04, OAK, 10, bevel=.01)
clear(BX + 1.6, BX + 4.8, 29.8, 32, BZ + 10.2, BZ + 12.6); clear(BX + 1.6, BX + 4.8, 29.8, 32, BZ - 11.6, BZ - 9.2)
# two houses that stood between the square and the tower: they are up there now, and what is left is where they stood
print('gone from the square', clear(-167.6, -155.1, 18, 47, -20.95, 4.4, lambda p: p['v'][:, 0].min() > -165.46 or p['v'][:, 0].max() > -161 or p['v'][:, 1].min() > 36.3 and p['v'][:, 0].max() > -164.6))
for x, z, w, d in ((-160.6, -3., 7.4, 9.6), (-160.2, -15.8, 6.6, 6.4)): W.box((x, 30, z), (w, .05, d), CONC, bevel=0); [W.box((x + i * (w / 2 - .5), 30.05, z + j * (d / 2 - .5)), (.9, .04, .9), OAKD, bevel=0) for i in (-1, 1) for j in (-1, 1)]
# ---------------------------------------------------------------- where the stairs were
for z, s in ((12, 1), (-34, 2)):
    W.box((-131.4, 21.5, z), (9.4, 2., 6.8), SLAB, bevel=0)
    for i in range(3 if s == 1 else 0): W.box((-127.6 - i * .5, 23.5, z - 1.8), (.5, .38 * (i + 1), 2.6), CONC, bevel=.02)
    for i in range(7): x, q = hk.uniform(-134.6, -129.4), hk.uniform(-2.8, 2.8); W.box((x, 23.45, z + q), (hk.uniform(.5, 1.2), hk.uniform(.3, .75), hk.uniform(.4, .9)), CONC, a=hk.uniform(0, 90), bevel=.03)
    for y, a in ((30.15, 4), (30.75, -5)): W.box((-135.7, y, z), (.12, .3, 7.4), OAK, R=rot(a), bevel=0)
    for q in (-3.2, 0, 3.2): W.box((-135.6, 30, z + q), (.16, 1.4, .16), OAKD, bevel=0)
    hard(-135.9, -135.5, 30, 31.4, z - 3.8, z + 3.8)
# Mr Finch's door, and his window over it with all his balloons
with W.at(-129.2, 23.5, 14.2, 90):
    W.box((0, 0, -1.3), (2.5, 3.1, 2.4), stucco('#e7b7a0'), bevel=0); W.box((0, 3.1, -1.2), (2.9, .16, 2.9), TILET, bevel=0); W.put('hdoor', 0, 0, -.06, 0, 1, '#2f7d7c'); W.put('lantern', -1., 2.3, -.05, 0)
    for i, c in enumerate(('#d94a35', '#e8b93a', '#3f8f94', '#e88f7a', '#f3efe6')): x, y, z = (i - 2) * .52, 5.2 + .5 * (i % 2), -1.4 + .3 * (i % 3); W.lathe((x, y, z), [(0, -.42), (.12, -.38), (.36, -.05), (.4, .2), (.28, .44), (0, .54)], M('plain', c, 1, .6), 10, solid=False); W.pipe([(x, y - .42, z), (0, 3.2, -1.2)], .012, IRN, 4, solid=False)
    # candles on both sides of his step: they burn while the lamps are out, so that he is found
    for x in (-1.05, 1.05): W.cyl((x, 0, .35), .09, .34, M('plain', '#fff0cf', 1, .5), 8, solid=False, bevel=.01); W.lathe((x, .34, .35), [(0, 0), (.05, .05), (.035, .13), (0, .24)], M('plain', '#ffb648', 1, 1.), 6, solid=False)
W.light(-127.6, 26, 14.2, '#ffc98a', 7.); lamp(-117.2, 23.5, 21.4, 180, 4.); W.light(-120, 27, 5, '#ffc98a', 5.); lamp(-126, 23.7, -39.4, 45, 4.); W.light(-130.6, 27, -34, '#ffc98a', 7.)
E_('neighbor', -128.4, 23.5, 14.2, 90, id='finch1', who='finch', r=18, say='Call'); say('h_finch', -122.6, 23.5, 12.6, 6.5)
E_('balloon', -119.4, 23.5, 10.4, id='finch', to=[-118.6, 35.4, 17.6])
W.lathe((-119.4, 23.5, 10.4), [(1.9, 0), (1.9, .02), (1.6, .03), (1.6, .02)], M('paintwood', '#f2ead8', 1.4, wear=.6), 24, solid=False)          # where it comes down

# ---------------------------------------------------------------- the cranes: thin masts, one for the first two houses, one for the others
def mast(x, y0, z, y1, w=1.5, step=3.):
    with W.set(solid=False), W.at(x, 0, z):
        for i in (-1, 1):
            for j in (-1, 1): W.beam((i * w / 2, y0, j * w / 2), (i * w / 2, y1, j * w / 2), .16, .16, YELLOW)
        n = int((y1 - y0) / step)
        for k in range(n):
            a, b = y0 + k * (y1 - y0) / n, y0 + (k + 1) * (y1 - y0) / n; f = 1 if k % 2 else -1
            for s in (-1, 1): W.beam((-f * w / 2, a, s * w / 2), (f * w / 2, b, s * w / 2), .09, .09, YELLOW); W.beam((s * w / 2, a, f * w / 2), (s * w / 2, b, -f * w / 2), .09, .09, YELLOW)
        W.box((0, y0, 0), (w + 1.2, .5, w + 1.2), CONC, bevel=.05); W.box((0, y1, 0), (w + .5, 1.3, w + .5), REDC, bevel=.1); W.beam((0, y1 + 1.2, 0), (0, y1 + 6., 0), .3, .3, YELLOW); W.lathe((0, y1 + 6, 0), [(.0, 0), (.22, .1), (.2, .4), (0, .5)], GLOWR, 8)
    hard(x - w / 2 - .1, x + w / 2 + .1, y0, y1, z - w / 2 - .1, z + w / 2 + .1); hard(x - w / 2 - .6, x + w / 2 + .6, y0, y0 + .5, z - w / 2 - .6, z + w / 2 + .6)
def jib(a, b, w=.9, top=5.4, back=0.):
    """an arm from the mast at a to b, three-edged, held by a rope from the tip of the mast"""
    a, b = V(*a), V(*b); d = (b - a) / np.linalg.norm(b - a); r_ = V(-d[2], 0, d[0]); a = a - d * back; L = np.linalg.norm(b - a); n = max(2, int(L / 2.4)); u = V(0, w, 0)
    with W.set(solid=False):
        for p, q in ((a + r_ * w / 2, b + r_ * w / 2), (a - r_ * w / 2, b - r_ * w / 2), (a + u, b + u)): W.beam(p, q, .12, .12, YELLOW)
        for i in range(n):
            p, q = a + d * L * i / n, a + d * L * (i + 1) / n
            for s in (-1, 1): W.beam(p + r_ * s * w / 2, (p + q) / 2 + u, .07, .07, YELLOW); W.beam((p + q) / 2 + u, q + r_ * s * w / 2, .07, .07, YELLOW)
        W.beam(a + d * back + V(0, top, 0), b + u - d * .6, .05, .05, IRN); W.box(b - V(0, .35, 0), (.8, .5, .8), REDC, bevel=0)
def ring_(id, x, y, z, up): E_('hook', x, y, z, id=id, len=6.2); W.pipe([(x, y + .3, z), (x, up, z)], .05, IRN, 6, solid=False)
C1, T1 = (-125.3, 31.), 58.; mast(C1[0], 23.5, C1[1], T1); C2, T2 = (-148.2, 36.6), 64.; mast(C2[0], 30., C2[1], T2)
P1, P2, P3, P4 = (-118.6, 35.5, 25.2), (-120.8, 36.3, 36.2), (-143.2, 43., 58.6), (-144.2, 42., 16.6)
R1, R2, R3 = (-132.2, 50.2, 49.), (-141.6, 52., 43.6), (-142.4, 52.4, 29.4)
for q in (P1, P4): W.light(q[0], q[1] - 3.4, q[2], '#ffc98a', 4.)              # what shines up at them from below
for q in (P1, P2, R1): jib((C1[0], T1 + .4, C1[1]), (q[0], T1 + .4, q[2]))
for q in (P3, P4, R2, R3): jib((C2[0], T2 + .4, C2[1]), (q[0], T2 + .4, q[2]))
ring_('hill1', *R1, T1 + .3); ring_('hill2', *R2, T2 + .3); ring_('hill3', *R3, T2 + .3)
# the driver's place on the second mast: whoever looks back finds it
W.box((C2[0] + 1.9, 43.6, C2[1]), (2.2, .16, 2.6), BOARD, bevel=0); W.box((C2[0] + 2.9, 43.76, C2[1]), (.1, .5, 2.6), YELLOW, bevel=0); W.beam((C2[0] + .8, 41.6, C2[1]), (C2[0] + 2.8, 43.6, C2[1]), .14, .14, YELLOW, solid=False); E_('lost', C2[0] + 1.8, 43.8, C2[1], id='n_hill4')

# ---- the first house: in by the back door, through the room, out by the front
h = Hut('hangA', *P1); w, d, H_ = 6.2, 5., 3.
with W.at(*P1), carried('hangA'):
    h.box((0, -.3, 0), (w, .3, d), BOARD, top=BOARD); h.box((0, -.3, -d / 2 - 1.), (w, .3, 2.), OAKD, top=BOARD); h.box((0, -.3, d / 2 + .9), (w, .3, 1.8), OAKD, top=BOARD); h.torn(w, d, None)
    h.walls(w, d, H_, {2: [(-.9, .9, 0, 2.4, .6), (-2.6, -1.6, .95, 2.2, 0), (1.6, 2.6, .95, 2.2, 0)], 0: [(-.9, .9, 0, 2.4, .6), (-2.6, -1.6, .95, 2.2, 0), (1.6, 2.6, .95, 2.2, 0)], 1: [(-.5, .5, .95, 2.2, 0)], 3: [(-.5, .5, .95, 2.2, 0)]}, stucco('#e8a48c'), M('plaster', '#cfe0d6', 2.2))
    h.box((0, H_, 0), (w + .3, .24, d + .3), CONC, top=SLAB); rim_(h, w, d, H_ + .24)
    rail_(h, -w / 2, -d / 2 - 1.95, -w / 2, -d / 2); rail_(h, w / 2, -d / 2 - 1.95, w / 2, -d / 2); rail_(h, -w / 2, d / 2 + 1.75, -w / 2, d / 2); rail_(h, w / 2, d / 2 + 1.75, w / 2, d / 2)
    # somebody's breakfast, all of it on one side
    h.box((2.2, 0, -.2), (1.1, .78, 1.8), OAK); W.put('jar', 2.1, .78, -.7, 0); W.put('bread', 2.2, .78, .2, 30); h.box((-2.3, 0, 1.2), (1.1, 1.9, .9), M('paintwood', '#5a8f8a', 1.4, wear=.3)); W.put('chair', -1.6, .3, -1.2, 40, 1., '#e5533d', R=rot(88, 40)); W.quad((-1., .02, .9), (1., .02, .9), (1., .02, -.9), (-1., .02, -.9), CLOTH('#b8432f')); W.put('bulb', 0, 2.5, 0, 0, 1.5); W.pipe([(0, 3., 0), (0, 2.5, 0)], .01, IRN, 4); W.light(0, 2.2, 0, '#ffc98a', 4.); W.light(0, 2.4, 3.6, '#ffc98a', 3.); W.light(0, 2.4, -3.6, '#ffc98a', 3.)
    h.slings(w, d, H_ + .3, 7.6)
h.done([P1[0], T1, P1[2]], [.9, .5], 8.4, ring=7.6); E_('aboard', 0, 0, 0, id='n_hill1', on='hangA', at=[1.4, H_ + .3, -.6])
# ---- the second: only its roof is of use, with the washing still out
h = Hut('hangB', *P2); w, d, H_ = 7., 6.2, 3.4
with W.at(P2[0], P2[1] - H_ - .24, P2[2]), carried('hangB'):
    o = H_ + .24; k_ = Hut('x', 0, 0, 0); k_.B = []; k_.box((0, -.3, 0), (w, .3, d), BOARD); k_.torn(w, d, None)
    k_.walls(w, d, H_, {0: [(-2.4, -1.4, .95, 2.3, 0), (-.6, .6, .95, 2.3, 0), (1.4, 2.4, .95, 2.3, 0)], 1: [(-.5, .5, .95, 2.3, 0)], 2: [(-2.4, -1.4, .95, 2.3, 0), (1.4, 2.4, .95, 2.3, 0)], 3: [(-1.6, -.6, .95, 2.3, 0), (.6, 1.6, .95, 2.3, 0)]}, stucco('#9dc3cf'), CREAMP_)
    k_.box((0, H_, 0), (w + .3, .24, d + .3), CONC, top=SLAB); rim_(k_, w, d, o, (0, 2)); W.put('hdoor', -.6, 0, -d / 2 - .02, 180, 1, '#a8452f')
    k_.box((2.4, o, 1.6), (.9, 1.3, .9), stucco('#9dc3cf')); W.box((2.4, o + 1.3, 1.6), (1.1, .14, 1.1), CONC, bevel=0)
    for x in (-3.1, 1.2): W.box((x, o, 2.4), (.1, 2.1, .1), OAKD, bevel=0)
    cable((-3.1, o + 2.05, 2.4), (1.2, o + 2.05, 2.4), .3, .012, IRN, 7)
    for i, c in enumerate(('#f6f1e6', '#5aa7c8', '#f4cd7c', '#e88f7a')): x = -2.6 + i * .95; W.quad((x, o + .9, 2.4), (x + .7, o + .9, 2.4), (x + .7, o + 1.8, 2.4), (x, o + 1.8, 2.4), CLOTH(c)); W.quad((x + .7, o + .9, 2.4), (x, o + .9, 2.4), (x, o + 1.8, 2.4), (x + .7, o + 1.8, 2.4), CLOTH(c))
    W.light(0, o + 2.4, 0, '#ffc98a', 4.); k_.slings(w, d, o + .1, o + 5.); h.B = [[b[0], round(b[1] - o, 3), *b[2:]] for b in k_.B]
h.done([P2[0], T1, P2[2]], [.7, .7], 9.1, ring=5.)
# ---- the third is the one they are shaking. Under its roof is an open floor
h = Hut('hangC', *P3); w, d, H_ = 7.2, 7., 3.1
with W.at(P3[0], P3[1] - H_ - .24, P3[2]), carried('hangC'):
    o = H_ + .24; k_ = Hut('x', 0, 0, 0); k_.B = []; k_.box((0, -.3, 0), (w, .3, d), BOARD, top=BOARD); k_.torn(w, d, None)
    k_.walls(w, d, H_, {2: [(-2.6, 2.6, 0, 2.5, .3)], 1: [(-.6, .6, .95, 2.3, 0)], 3: [(-2.2, -1.2, .95, 2.3, 0), (1.2, 2.2, .95, 2.3, 0)], 0: [(-1.8, -.8, .95, 2.3, 0), (.8, 1.8, .95, 2.3, 0)]}, stucco('#e9c46a'), M('plaster', '#d9c3cf', 2.2))
    k_.box((0, H_, 0), (w + .3, .24, d + .3), CONC, top=SLAB); rim_(k_, w, d, o, (1, 2)); k_.box((0, -.3, -d / 2 - .7), (6., .3, 1.4), OAKD, top=BOARD)
    k_.box((2.4, 0, 2.2), (1.7, .55, 2.3), OAK); W.box((2.4, .55, 2.2), (1.6, .2, 2.2), M('plain', '#cfe3ee', 1), bevel=0); k_.box((-2.9, 0, .6), (.7, 2., 1.6), M('paintwood', '#7d5a8a', 1.4, wear=.3)); W.put('bulb', 0, 2.5, 0, 0, 1.5); W.light(0, 2.2, 0, '#ffc98a', 4.); W.light(0, o + 2.4, 0, '#ffc98a', 4.)
    k_.slings(w, d, o + .1, o + 5.); h.B = [[b[0], round(b[1] - o, 3), *b[2:]] for b in k_.B]
h.done([P3[0], T2, P3[2]], [.6, .6], 9.4, 'shaken', ring=5.); E_('aboard', 0, 0, 0, id='n_hill2', on='hangC', at=[-1.6, -H_ - .24, 1.8])
# the bulbs in the two rooms one walks through still burn: each is a small district of its own, lit from the start
for e_ in W.ents:
    if e_['k'] == 'districts': e_['L'][:0] = [[n_, [q[0] - a_, q[0] + a_, q[2] - b_, q[2] + b_], [q[0], q[2]]] for n_, q, a_, b_ in (('room_a', P1, 4.6, 5.4), ('room_c', P3, 5., 5.6)) if not any(l_[0] == n_ for l_ in e_['L'])]
# ---- the last before the square: a flat roof with a hen house on it
h = Hut('hangD', *P4); w, d, H_ = 7., 6.4, 3.2
with W.at(P4[0], P4[1] - H_ - .24, P4[2]), carried('hangD'):
    o = H_ + .24; k_ = Hut('x', 0, 0, 0); k_.B = []; k_.box((0, -.3, 0), (w, .3, d), BOARD); k_.torn(w, d, None)
    k_.walls(w, d, H_, {s: [(-1.9, -.9, .95, 2.3, 0), (.9, 1.9, .95, 2.3, 0)] for s in range(4)}, stucco('#a9cfae'), CREAMP_)
    k_.box((0, H_, 0), (w + .3, .24, d + .3), CONC, top=SLAB); rim_(k_, w, d, o, (0, 2)); W.put('hdoor', 0, 0, d / 2 + .02, 0, 1, '#2f4f7f')
    k_.box((-2.4, o + .4, .4), (1.3, .9, 1.7), M('planks', '#c9a276', 1.2)); W.box((-2.4, o + 1.3, .4), (1.6, .1, 2.), TILE, R=rot(0, 0, 8), bevel=0); [W.box((-2.4 + i * .5, o, .4 + j * .7), (.1, .4, .1), OAKD, bevel=0) for i in (-1, 1) for j in (-1, 1)]
    W.light(0, o + 2.4, 0, '#ffc98a', 4.); k_.slings(w, d, o + .1, o + 5.); h.B = [[b[0], round(b[1] - o, 3), *b[2:]] for b in k_.B]
h.done([P4[0], T2, P4[2]], [1., .4], 8.8, ring=5.)

# ---------------------------------------------------------------- the square of the bell tower: a crane sits on the tower's roof and swings a house round it
CR, CY = 10.2, 74.
with W.at(BX, 0, BZ), W.set(solid=False):
    for i in (-1, 1):
        for j in (-1, 1): W.beam((i * 4.2, 58.6, j * 4.), (i * .8, 69.6, j * .8), .3, .3, YELLOW); W.beam((i * .8, 69.6, j * .8), (i * .8, CY - .4, j * .8), .22, .22, YELLOW)
    for s in (-1, 1): W.beam((s * 2.6, 63.8, -2.5), (s * 2.6, 63.8, 2.5), .16, .16, YELLOW); W.beam((-2.6, 63.8, s * 2.5), (2.6, 63.8, s * 2.5), .16, .16, YELLOW)
    W.box((0, CY - .8, 0), (2.4, .6, 2.4), REDC, bevel=.1)
    with W.set(group='own:jib'):
        W.cyl((0, CY - .2, 0), 1.2, .5, IRN, 14); W.box((1.1, CY + .2, 1.2), (1.3, 1.5, 1.5), M('panel', '#d94a35', 1.4, wear=.4), bevel=.08); W.box((1.1, CY + .8, 1.97), (1., .7, .04), M('plain', '#ffd98a', 1, .7), bevel=0); W.beam((0, CY + .2, 0), (0, CY + 5.6, 0), .3, .3, YELLOW); W.lathe((0, CY + 5.6, 0), [(.0, 0), (.26, .1), (.24, .45), (0, .6)], GLOWR, 8)
        for a, b in (((0, CY + .3, 0), (0, CY + .3, CR + 2.)), ((0, CY + .3, 0), (0, CY + .3, -7.))):
            a, b = V(*a), V(*b); s_ = np.sign(b[2]); n = int(abs(b[2]) / 1.9); L = abs(b[2])
            for p, q in ((V(-.5, 0, 0), V(-.5, 0, 0)), (V(.5, 0, 0), V(.5, 0, 0)), (V(0, 1., 0), V(0, 1., 0))): W.beam(a + p, b + q, .13, .13, YELLOW)
            for i in range(n):
                for x in (-.5, .5): z0, z1 = s_ * L * i / n, s_ * L * (i + 1) / n; W.beam((x, CY + .3, z0), (0, CY + 1.3, (z0 + z1) / 2), .07, .07, YELLOW); W.beam((0, CY + 1.3, (z0 + z1) / 2), (x, CY + .3, z1), .07, .07, YELLOW)
            W.beam((0, CY + 5.4, 0), b + V(0, 1., -s_ * .6), .05, .05, IRN)
        W.box((0, CY - .9, -6.2), (2., 1.6, 1.6), CONC, bevel=.06); W.box((0, CY - .1, CR), (1.1, .5, 1.1), REDC, bevel=.05)
# the house: narrow, so that there is room on both sides of it. Built where it stands in the south, seen from the middle of the tower: +z is outward
h = Hut('turn', BX, BY + .3, BZ + CR); w, d, H_ = 5.6, 4.4, 3.3
with W.at(BX, BY + .3, BZ + CR), carried('turn'):
    h.box((0, 0, 0), (w, .2, d), OAKD); h.solid(-w / 2, w / 2, 0, H_ + .24, -d / 2, d / 2)
    wl = stucco('#c78fb0')
    for s in range(4):
        with W.at(0, 0, 0, s * 90): L, D = (w, d) if s % 2 == 0 else (d, w); H2 = [(-1.7, -.7, .95, 2.3, 0), (.7, 1.7, .95, 2.3, 0)] if s % 2 == 0 else [(-.5, .5, 1.2, 2.5, 0)]; wall(L, H_, H2, wl, D / 2, .2); [window2((a + b) / 2, e, D / 2, 0, b - a, f - e, False, False, '#2f7d7c') for a, b, e, f, g_ in H2]
    W.box((0, H_, 0), (w + .3, .24, d + .3), CONC, top=SLAB, bevel=0)
    for x in (-1, 1): h.box((x * w / 2, H_ + .24, 0), (.26, .3, 1.4), CREAMP_)
    # its own front steps came with it, on the side
    h.box((-w / 2 - .75, 0, 0), (1.5, 2.2, 2.), STONE, top=SLAB); h.box((-w / 2 - .75, 0, 1.55), (1.5, 1.1, 1.1), STONE, top=SLAB)
    W.box((0, -.3, 0), (w - .6, .3, d - .6), CONC, bevel=0); W.light(0, H_ + 2.6, 0, '#ffc98a', 3.); W.put('lantern', -w / 2 - .06, 2.9, .7, -90); W.light(-w / 2 - 1.2, 3.4, 1.2, '#ffc98a', 6.); h.slings(w, d, H_ + .3, H_ + 6.)
    for x in (-1, 1): W.box((x * (w / 2 + .02), .5, d / 2 - .4), (.1, .3, .3), GLOWR, bevel=0)
E_('turn', BX, BY, BZ, 0, id='turn', boxes=h.B, r=CR, foot=.3, top=round(.3 + H_ + .24, 2), half=[w / 2 + .3, d / 2], up=7.46, jib=CY - .1, ring=round(H_ + 6., 2))
# ---- the fight
E_('zone', -153, 30, -4, id='hill', size=[15.4, 8, 17.], music='fight')
for t, x, z, w_ in (('packer', -161, 6, 0), ('packer', -160, -14, 0), ('mover', -162, -4, 0), ('packer', -141, -14, 0), ('shaker', -162, -2, 1), ('packer', -160, 9, 1), ('mover', -141, -12, 1), ('drone', -156, 8, 1), ('drone', -143, -14, 1), ('shaker', -161, 8, 2), ('shaker', -143, -15, 2), ('mover', -162, -14, 2), ('packer', -141, 4, 2), ('packer', -157, -17, 2), ('drone', -160, -8, 2)): foe(t, x, 30, z, 90, 'hill', w_)
E_('check', -139.4, 30, 9.6, 180, id='square', r=6); E_('neighbor', -138.2, 30, -15.4, -90, id='finch2', who='finch', r=26)
with W.at(-137., 30, -15.4, -90): W.box((0, 0, -.35), (1.7, 2.7, .5), stucco('#e7b7a0'), bevel=0); W.box((0, 2.7, -.3), (2., .14, .9), TILET, bevel=0); W.put('hdoor', 0, 0, -.09, 0, 1, '#2f7d7c'); W.put('lantern', .95, 2.2, -.1, 0)
crates_(-137.6, 30, 1.6, 90, (3, 2), 'wawsw'); crates_(-163.4, 30, -19.4, 0, (2, 1), 'was'); crates_(-157, 30, 12.4, 0, (2,), 'wa'); crates_(-139, 30, -19.6, 30, (2, 1), 'wsa')
for x, z in ((-163.6, 4.6), (-163.6, -12.8), (-138.4, -8), (-138.4, 6)): W.light(x, 33.4, z, '#ffc98a', 6.)
for i in (-1, 1):                                   # the loft: light on every side of the bell, which would swallow it from the middle
    for j in (-1, 1): W.light(BX + i * 2.3, 55.4, BZ + j * 2.3, '#ffd9a0', 7.)
W.light(BX, 33, BZ, '#ffc98a', 5.); W.light(BX, 60, BZ + 6, '#ffc98a', 5.); W.light(BX + 6, 48, BZ, '#ffc98a', 6.)
# ---- in the bell loft
E_('valve', BX, 52.72, BZ + 1.75, 180, id='lamps_hill', lamps='hill', after='hill'); E_('check', BX - 1.8, 52.7, BZ - 2.2, 0, id='loft', r=2.6)

# ---------------------------------------------------------------- the rest of the hill: who is about in the dark, what there is to find
for t, x, y, z, a, zn in (('shaker', -121, 23.5, -14, 0, 'hillA'), ('packer', -119, 23.5, -22, 0, 'hillA'), ('packer', -123, 23.5, 46, 180, 'hillB'), ('packer', -119, 23.5, 52, 180, 'hillB'), ('mover', -118.6, 23.5, 66, 180, 'hillB'), ('drone', -142, 30, 70, 0, 'hillC'), ('packer', -141, 30, 78, 0, 'hillC'), ('shaker', -142, 30, -52, 0, 'hillD'), ('packer', -140, 30, -60, 0, 'hillD'), ('mover', -60, 23.5, -108, 90, 'hillE'), ('packer', -66, 23.5, -109, 90, 'hillE'), ('drone', -30, 30, -124, 90, 'hillE')): foe(t, x, y, z, a, zn)
crates_(-124.6, 23.5, -20, 90, (3, 1), 'wwaw'); crates_(-116.8, 23.5, 57, 90, (2, 1), 'wsa'); crates_(-139, 30, 63, 90, (3, 2), 'wwmwa'); crates_(-82, 23.5, 108, 40, (2, 1), 'wwm'); crates_(-8, 30, -110, 0, (2, 1), 'wmw'); crates_(-113, 23.5, -88, 40, (2,), 'ws'); crates_(-139.6, 30, -64, 90, (2, 1), 'waw')
E_('lost', *next(e['p'] for e in ENTS if e['k'] == 'lost' and e.get('id') == 't_mill'), id='n_hill3')          # up on the windmill
