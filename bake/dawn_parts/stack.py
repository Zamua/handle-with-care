# The market: ten houses, one on top of the other, as they stand when all is right. The game leans them over, lifts them and puts three more underneath. Rules: src/places/dawn/stack.js
# Counted from the ground, 0 to 9. The first three are the ones that come last. x, y, z in here: from the middle of the lowest floor
TX, TY, TZ, PITCH, TW_, TD_, TH_ = -86.5, 11.3, -61., 3.7, 6.4, 6., 3.2; tk = np.random.RandomState(91); BOARDS, YEL_ = M('planks', '#8a6a48', 1.4, wear=.5), M('panel', '#e0a52a', 1.6, wear=.5)
SIDE = [lambda u, v: (u, v), lambda u, v: (v, -u), lambda u, v: (-u, -v), lambda u, v: (-v, u)]          # the four walls: 0 south, 1 east, 2 north, 3 west. u: along the wall, v: outward
clear(-91, -85.6, 11.02, 16, -61.2, -55); clear(-79.6, -75.8, 11.02, 12.4, -63.4, -60.3)               # a stall and a bollard that stood where the tower stands
class Part:
    """a few houses that move as one: what is drawn, and beside it the boxes that are solid (x, foot, z, width, height, depth)"""
    def __init__(s, name, k): s.name, s.k, s.B = name, k, []
    def solid(s, x0, x1, y0, y1, z0, z1): s.B.append([round(float(v), 3) for v in ((x0 + x1) / 2, y0 - s.k * PITCH, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0)])
    def box(s, x0, x1, y0, y1, z0, z1, m, solid=True, **q):
        q.setdefault('bevel', 0); W.box(((x0 + x1) / 2, y0, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), m, **q)
        if solid: s.solid(x0, x1, y0, y1, z0, z1)
    def on(s, k, u0, u1, y0, y1, v0, v1, m, **q): (a, b), (c, d) = SIDE[k](u0, v0), SIDE[k](u1, v1); s.box(min(a, c), max(a, c), y0, y1, min(b, d), max(b, d), m, **q)
    def railing(s, k, u0, u1, y, v):
        (a, b), (c, d) = SIDE[k](u0, v), SIDE[k](u1, v); n = max(1, round(abs(u1 - u0) / 1.1))
        for i in range(n + 1): t = i / n; W.beam((a + (c - a) * t, y, b + (d - b) * t), (a + (c - a) * t, y + .9, b + (d - b) * t), .06, .06, IRN)
        for q in (.45, .9): W.beam((a, y + q, b), (c, y + q, d), .07, .07, IRN)
        s.solid(min(a, c) - .05, max(a, c) + .05, y, y + .94, min(b, d) - .05, max(b, d) + .05)
    def shelf(s, k, u0, u1, y, out, rails=(), m=None):
        """a balcony or a terrace: boards on two struts. rails: (from, to) along its outer edge, 'l' and 'r' for its ends"""
        V0 = (TD_ if k % 2 == 0 else TW_) / 2; s.on(k, u0, u1, y - .25, y - .004, V0 + .01, V0 + out, OAKD, top=m or BOARDS)
        for u in (u0 + .35, u1 - .35): (a, b), (c, d) = SIDE[k](u, V0 + out - .3), SIDE[k](u, V0 + .06); W.beam((a, y - .25, b), (c, y - .25 - min(out * .75, 2.4), d), .14, .14, OAKD)
        for r_ in rails:
            if r_ == 'l' or r_ == 'r': u = u0 + .08 if r_ == 'l' else u1 - .08; (a, b), (c, d) = SIDE[k](u, V0 + .1), SIDE[k](u, V0 + out - .1); W.beam((a, y + .9, b), (c, y + .9, d), .07, .07, IRN); W.beam((a, y + .45, b), (c, y + .45, d), .07, .07, IRN); [W.beam((a + (c - a) * t, y, b + (d - b) * t), (a + (c - a) * t, y + .9, b + (d - b) * t), .06, .06, IRN) for t in np.linspace(0, 1, max(2, round(out / 1.2) + 1))]; s.solid(min(a, c) - .05, max(a, c) + .05, y, y + .94, min(b, d) - .05, max(b, d) + .05)
            else: s.railing(k, *r_, y, V0 + out - .08)
    def step(s, k, u, y, c):
        """a flower box as big as a wardrobe on the wall: from the balcony to the next one up"""
        V0 = (TD_ if k % 2 == 0 else TW_) / 2; s.on(k, u - .8, u + .8, y - .5, y, V0 + .01, V0 + 1.5, PAINT(c), top=M('planks', '#b98a5c', 1.2, wear=.3))
        [W.put('fbox', *(lambda q: (q[0], y + .02, q[1]))(SIDE[k](u + i * .5, V0 + .16)), k * 90, 1.) for i in (-1, 1)]; [W.beam((*SIDE[k](u + i * .6, V0 + 1.3)[:1], y - .5, SIDE[k](u + i * .6, V0 + 1.3)[1]), (SIDE[k](u + i * .6, V0 + .05)[0], y - 1.5, SIDE[k](u + i * .6, V0 + .05)[1]), .1, .1, IRN) for i in (-1, 1)]
    def house(s, i, c, tile, eaves=(0, 1, 2, 3), doors={}, room=None, dark=()):
        """house number i. doors: side -> (left, right) of an opening one walks through; room: the color of its walls inside, then it can be entered; eaves: on which sides its little roof hangs out; dark: sides without windows"""
        y, w, d, h, t = i * PITCH, TW_, TD_, TH_, .28; wl, inn = stucco(c), M('plaster', room, 2.2) if room else None
        if room: W.room(-w / 2, w / 2, y, y + h, -d / 2, d / 2); s.box(-w / 2, w / 2, y - .25, y - .002, -d / 2, d / 2, CONC, top=BOARDS); s.box(-w / 2 - .06, w / 2 + .06, y + h, y + h + .25, -d / 2 - .06, d / 2 + .06, CONC)
        else: W.box((0, y - .25, 0), (w, .25, d), CONC, bevel=0); W.box((0, y + h, 0), (w + .12, .25, d + .12), CONC, top=SLAB, bevel=0); s.solid(-w / 2, w / 2, y - .25, y + h + .25, -d / 2, d / 2)
        for k in range(4):
            L, D = (w, d) if k % 2 == 0 else (d, w); H = [(*doors[k], 0, 2.4, .5)] if k in doors else []
            free = [u for u in (-1.75, 0, 1.75) if k not in dark and not any(a - .75 < u < b + .75 for a, b, *_ in H)]; H = sorted(H + [(u - .48, u + .48, .95, 2.25, 0) for u in free])
            with W.at(0, y, 0, k * 90):
                wall(L, h, H, wl, D / 2, t if room else .2, wl)
                if room:
                    with W.at(0, 0, 0, 180): wall(L - 2 * t, h, [(-b, -a, e, f, g) for a, b, e, f, g in H], inn, -(D / 2 - t), .001, inn)
                X = -L / 2; bar = lambda a, b, y0, y1: s.solid(*(lambda p, q: (min(p[0], q[0]), max(p[0], q[0]), y + y0, y + y1, min(p[1], q[1]), max(p[1], q[1])))(SIDE[k](a, D / 2 - t), SIDE[k](b, D / 2))) if room and b - a > .02 and y1 - y0 > .02 else None
                for a, b, e, f, g in H:
                    bar(X, a, 0, h); bar(a, b, f, h); X = b
                    if e: bar(a, b, 0, f); window2((a + b) / 2, e, D / 2, 0, b - a, f - e, tk.rand() < .75, tk.rand() < .3, tk.choice(['#2f7d7c', '#a8452f', '#2f4f7f', '#5b7f4a']))
                bar(X, L / 2, 0, h)
                if k in eaves:      # a strip of tiles over the windows
                    W.quad((-L / 2 - .4, h - .16, D / 2 + .5), (L / 2 + .4, h - .16, D / 2 + .5), (L / 2, h + .2, D / 2 + .02), (-L / 2, h + .2, D / 2 + .02), M('tiles', tile, 1.6)); W.quad((L / 2 + .4, h - .18, D / 2 + .5), (-L / 2 - .4, h - .18, D / 2 + .5), (-L / 2, h + .16, D / 2 + .02), (L / 2, h + .16, D / 2 + .02), OAKD)
        [W.pipe([(sx * (w / 2 + .05), y, sz * (d / 2 - .3)), (sx * (w / 2 + .05), y + h, sz * (d / 2 - .3))], .05, IRN, 6) for sx, sz in ((1, -1), (-1, 1))]
    def done(s): E_('stackpart', TX, TY + s.k * PITCH, TZ, id=s.name, boxes=s.B)
from contextlib import contextmanager
@contextmanager
def part_(name, k):
    p = Part(name, k)
    with W.at(TX, TY, TZ), carried(name): yield p
    p.done()
E_('stack', TX, TY, TZ, pitch=PITCH, w=TW_, d=TD_, h=TH_)
# ---------------------------------------------------------------- the three that come last: a green one with a bath, a blue one, a pink one with a cat in the window
with part_('st0', 0) as h: h.house(0, '#8fb98a', '#a8452f', dark=()); W.put('hdoor', 0, 0, TD_ / 2 + .03, 0, 1, '#a8452f')
with part_('st1', 1) as h: h.house(1, '#7fb0cf', '#3f5f8f'); W.put('dish', 2.6, PITCH + .6, -TD_ / 2 - .05, 180, 1.)
with part_('st2', 2) as h:
    h.house(2, '#efa3b0', '#4fb0a4')
    with W.at(-1.75, 2 * PITCH + .97, TD_ / 2 + .16): W.blob((0, .17, 0), (.15, .17, .12), M('plain', '#3a3438', 1), 3, .1, 2, 8); W.blob((0, .40, .04), (.11, .10, .10), M('plain', '#3a3438', 1), 4, .08, 2, 8); [W.box((i * .06, .47, .04), (.05, .08, .03), M('plain', '#3a3438', 1), bevel=0) for i in (-1, 1)]; W.pipe([(.12, .06, 0), (.26, .02, .03), (.32, .14, .04)], .03, M('plain', '#3a3438', 1), 5)
# ---------------------------------------------------------------- the two at the foot: a balcony to the sea, a flower box, and up
with part_('stA', 3) as h:
    h.house(3, '#e8b088', '#c4623f'); W.put('hdoor', 0, 3 * PITCH, TD_ / 2 + .03, 0, 1, '#2f4f7f')
    y = 4 * PITCH; h.house(4, '#a9cfae', '#3f5f8f', eaves=(0, 3)); h.shelf(1, -3.4, 1., y, 2.2, ((-1.4, 1.),)); h.step(1, 2.4, y + 1.85, '#b8432f'); W.put('chair', 4.7, y, .1, -60, 1., '#e5533d'); awning2(TW_ / 2 + .02, y + 2.75, 1., 90, 2.6, 1.1, '#e8b93a', solid=False); W.light(4.6, y + 2.2, .4, '#ffc98a', 3.)
# ---------------------------------------------------------------- breakfast. In by the north door, through the kitchen, out on to the terrace in the south
with part_('stB', 5) as h:
    y = 5 * PITCH; h.house(5, '#e9c46a', '#a8452f', eaves=(1,), doors={0: (-.9, .9), 2: (-1.4, .4)}, room='#cfe0d6'); h.shelf(2, -4.4, 1., y, 2.2, ((-2.5, 1.), 'r')); h.shelf(0, -4.5, 4.5, y, 5.5, ((-4.5, 4.4), 'l'), m=M('grass', '#8fae5a', 1.6))
    h.box(-2.6, -1.1, y, y + .76, -.75, .95, OAK); W.box((-1.85, y + .762, .1), (1.3, .012, 1.4), CLOTH('#f1ebdd'), bevel=0); [W.put('chair', x, y, z, a, 1., c) for x, z, a, c in ((-1.85, -1.3, 0, '#2f7d7c'), (-1.85, 1.5, 180, '#e5533d'), (-2.95, .1, 90, '#e8b93a'))]; W.put('jar', -2.3, y + .775, -.3, 0, 1.3, '#d8a066'); W.put('jar', -1.4, y + .775, .7, 0, 1.2, '#c9503f'); W.put('bread', -1.6, y + .775, -.35, 20, .8)
    h.box(1.9, 2.9, y, y + .92, -2.7, .3, PAINT('#5a8f8a'), top=OAK); W.box((2.4, y + .925, -1.8), (.62, .1, .62), IRN, bevel=.02); W.lathe((2.4, y + 1.03, -1.8), [(0, 0), (.17, .0), (.19, .08), (.14, .2), (.04, .24), (0, .27)], M('steel', '#c98f45', .7), 12); W.quad((-.8, y + .004, 1.9), (1.4, y + .004, 1.9), (1.4, y + .004, -1.4), (-.8, y + .004, -1.4), CLOTH('#b8432f')); h.box(1.7, 2.9, y, y + 2., 1.5, 2.6, PAINT('#c9a276')); [W.lathe((1.95 + i * .32, y + 2.002, 2.), [(0, 0), (.1, 0), (.13, .2), (.1, .22)], M('plain', c, .5), 9) for i, c in enumerate(('#e8b93a', '#5aa7c8', '#e88f7a'))]
    W.put('bulb', 0, y + 2.6, 0, 0, 1.6); W.pipe([(0, y + 3.18, 0), (0, y + 2.6, 0)], .01, IRN, 4); W.light(0, y + 2.3, 0, '#ffc98a', 5.); W.light(0, y + 2.4, 5.6, '#ffc98a', 4.); W.light(1.4, y + 2.4, -4.2, '#ffc98a', 3.); W.put('lantern', 1.6, y + 2.2, TD_ / 2, 0); W.put('lantern', 1.4, y + 2.2, -TD_ / 2, 180)
    # on the terrace: a garden shed to climb on, beds with cabbages, a line of washing
    h.box(-4.4, -2.9, y, y + 1.9, 3.15, 4.9, M('planks', '#c9a276', 1.2), top=M('planks', '#a87f56', 1.2)); W.box((-3.65, y + .05, 4.92), (.8, 1.6, .05), PAINT('#2f7d7c'), bevel=0)
    for x in (2.2, 3.2): W.box((x, y, 3.6), (.8, .26, .9), OAKD, bevel=0); [W.put('shrubC', x + i * .22, y + .22, 3.6 + j * .22, 40 * i, .42) for i in (-1, 1) for j in (-1, 1)]
    y = 6 * PITCH; h.house(6, '#d99a86', '#4fb0a4', eaves=(1, 2)); h.shelf(3, -1., 3.4, y, 2.2, ((-1., 1.4),)); h.step(3, -2.4, y + 1.85, '#2f6f9a'); awning2(-TW_ / 2 - .02, y + 2.75, -.2, -90, 2.4, 1.1, '#5aa7c8', solid=False); W.light(-4.6, y + 2.2, 0, '#ffc98a', 3.); W.put('table', -4.6, y, -.4, 0, 1.)
# ---------------------------------------------------------------- the bathroom and the bedroom in one. In from the north, out to the terrace in the east
with part_('stC', 7) as h:
    y = 7 * PITCH; h.house(7, '#b7a2d0', '#c4623f', eaves=(0, 3), doors={1: (-.9, .9), 2: (-.4, 1.4)}, room='#e3cfc0'); h.shelf(2, -1., 4.4, y, 2.2, ((-1., 2.5), 'l')); h.shelf(1, -4.5, 4.5, y, 5.5, ((-4.4, 4.5), 'r'), m=M('slabs', '#dccfb5', 2.2))
    W.lathe((-1.9, y, 1.7), [(.0, .16), (.62, .18), (.82, .5), (.92, .82), (.98, .84), (.88, .78), (.76, .5), (.0, .34)], M('panel', '#f4f1ea', 1.2, wet=.5), 20); h.solid(-2.7, -1.1, y, y + .84, .9, 2.5); W.lathe((-1.9, y + .66, 1.7), [(.82, 0), (0, .02)], M('plain', '#bfe3ea', .5), 18)
    h.box(-2.85, -1.35, y, y + .5, -2.65, -.5, OAK); W.box((-2.1, y + .5, -1.5), (1.4, .2, 2.05), M('plain', '#cfe3ee', 1), bevel=.05); W.box((-2.1, y + .71, -2.25), (1., .14, .42), M('plain', '#ffffff', 1), bevel=.05); h.box(1.7, 2.85, y, y + 1., 1.5, 2.6, PAINT('#7d5a8a'), top=OAK); W.lathe((2.3, y + 1., 2.), [(0, 0), (.13, 0), (.03, .05), (.03, .3), (.16, .34), (.09, .55)], M('plain', '#ffd98a', 1, .5), 10); W.quad((-.9, y + .004, 1.4), (1.5, y + .004, 1.4), (1.5, y + .004, -1.7), (-.9, y + .004, -1.7), CLOTH('#3f7f94'))
    W.light(0, y + 2.3, 0, '#ffc98a', 5.); W.put('bulb', 0, y + 2.6, 0, 0, 1.6); W.pipe([(0, y + 3.18, 0), (0, y + 2.6, 0)], .01, IRN, 4); W.light(5.8, y + 2.4, 0, '#ffc98a', 4.); W.light(-1.4, y + 2.4, -4.2, '#ffc98a', 3.); W.put('lantern', TW_ / 2, y + 2.2, -1.6, 90); W.put('lantern', -1.7, y + 2.2, -TD_ / 2, 180)
    h.box(3.4, 5.1, y, y + 1.9, 2.95, 4.4, PAINT('#c98f45'), top=M('planks', '#a87f56', 1.2)); W.box((5.12, y + .05, 3.7), (.05, 1.6, .8), PAINT('#2f4f7f'), bevel=0)      # a wardrobe that did not fit through the door
    y = 8 * PITCH; h.house(8, '#cfd8b0', '#a8452f', eaves=(1, 2)); h.shelf(0, -1., 3.4, y, 2.2, ((-1., 1.4),)); h.step(0, -2.4, y + 1.85, '#7a5a9a'); W.light(.4, y + 2.2, 4.4, '#ffc98a', 3.); awning2(-.2, y + 2.75, TD_ / 2 + .02, 0, 2.4, 1.1, '#e5533d', solid=False)
    y = 9 * PITCH; h.house(9, '#f0ddb8', '#3f5f8f', eaves=(0, 1, 2)); h.shelf(3, -1., 4.4, y, 2.2, ((-1., 2.5),)); h.step(3, -2.4, y + 1.85, '#b8432f'); W.light(-4.6, y + 2.2, 1, '#ffc98a', 3.)
    # the roof: a low edge, a chimney, a flag, a deck chair
    y = 9 * PITCH + TH_ + .25; h.box(-1.2, -.3, y, y + 1.4, -2.7, -1.9, M('brick', '#b98d70', 1.7)); W.lathe((-.75, y + 1.4, -2.3), [(.2, 0), (.24, .3), (.2, .32), (.16, .1)], M('plaster', '#c27a4e', 1.), 10)
    for k, u0, u1 in ((0, -3.2, 3.2), (2, -3.2, 3.2), (1, -.4, 3.)): h.on(k, u0, u1, y, y + .22, (TD_ if k % 2 == 0 else TW_) / 2 - .2, (TD_ if k % 2 == 0 else TW_) / 2, CREAMP if 'CREAMP' in globals() else CONC)
    W.pipe([(2.7, y, -2.5), (2.7, y + 4.6, -2.5)], .05, IRN, 8); W.mesh([(2.7, y + 4.5, -2.5), (2.7, y + 3.4, -2.5), (.7, y + 3.95, -2.5)], [[0, 1, 2], [0, 2, 1]], [(0, 0), (0, 1), (2, .5)], CLOTH('#e5533d')); W.light(0, y + 2.6, 0, '#ffc98a', 4.); W.put('lantern', -.75, y + 1.1, -1.9, 0)
# ---------------------------------------------------------------- the slide: a rain gutter from the roof, round and round under balloons, down to the square
CXS, CZS, RS = -66., -50., 9.; q0 = V(TX + 1.0, TZ + .6)
def track_():
    d = q0 - V(CXS, CZS); L = np.linalg.norm(d); al = math.acos(RS / L); base = math.atan2(d[1], d[0]); best = None
    for f in (base + al, base - al):      # where the straight piece touches the circle and goes on in its direction
        p = V(CXS + RS * math.cos(f), CZS + RS * math.sin(f)); g = (p - q0) / np.linalg.norm(p - q0)
        if g @ V(-math.sin(f), math.cos(f)) > .9: best = f, p
    f, p = best; end = math.pi / 2
    while end < f + 2 * math.pi: end += 2 * math.pi
    P = [q0 + (p - q0) * t for t in np.linspace(0, 1, 24, endpoint=False)] + [V(CXS + RS * math.cos(a), CZS + RS * math.sin(a)) for a in np.linspace(f, end, int((end - f) * RS / .7))] + [V(CXS - x, CZS + RS - .06 * x) for x in np.arange(.7, 11, .7)]
    P = np.array(P); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; g = np.clip((s - 4.4) / 9, 0, 1) * np.clip((s[-1] - 1.5 - s) / 12, .0, 1); y = np.r_[0, np.cumsum((g[1:] + g[:-1]) / 2 * np.diff(s))]; top, foot = TY + 9 * PITCH + TH_ + .25 + .42, 11.75
    return np.c_[P[:, 0], top + (foot - top) * y / y[-1], P[:, 1]], s
TRK, TS = track_(); print('slide', round(float(TS[-1]), 1), 'm'); E_('stackrail', 0, 0, 0, pts=[[round(float(v), 3) for v in p] for p in TRK[::3]] + [[round(float(v), 3) for v in TRK[-1]]])
with carried('stSlide'):
    GUT = M('panel', '#4f9f96', 1.4, wear=.35); k = 7; A = np.linspace(math.pi * 1.02, math.pi * 1.98, k); T_ = np.gradient(TRK, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); S_ = np.cross(T_, V(0, 1, 0)); S_ /= np.linalg.norm(S_, axis=1, keepdims=True); U_ = np.cross(S_, T_)
    for r_, flip in ((.40, 0), (.45, 1)):
        vs = np.array([p + V(0, .40, 0) + s_ * math.cos(a) * r_ + u_ * math.sin(a) * r_ for p, s_, u_ in zip(TRK, S_, U_) for a in A]); n_ = np.array([(s_ * math.cos(a) + u_ * math.sin(a)) * (1 if flip else -1) for s_, u_ in zip(S_, U_) for a in A]); t = []
        for i in range(len(TRK) - 1):
            for j in range(k - 1): o = i * k + j; t += [[o, o + 1, o + k + 1], [o, o + k + 1, o + k]] if not flip else [[o, o + k + 1, o + 1], [o, o + k, o + k + 1]]
        c_ = np.cross(vs[t[0][1]] - vs[t[0][0]], vs[t[0][2]] - vs[t[0][0]]); t = [q[::-1] for q in t] if c_ @ n_[t[0][0]] < 0 else t; W.mesh(vs, t, [(TS[i // k], (i % k) * .2) for i in range(len(vs))], GUT, n=n_)
    for i, s_ in enumerate(np.arange(9, TS[-1] - 6, 9.)):
        j = int(np.searchsorted(TS, s_)); p, e = TRK[j], S_[j]; top = p + V(0, 3.4, 0); [W.pipe([tuple(p + V(0, .42, 0) + e * q * .45), tuple(top)], .02, IRN, 4) for q in (-1, 1)]; W.pipe([tuple(top), tuple(top + V(0, 1., 0))], .02, IRN, 4); W.lathe(tuple(top + V(0, 1., 0)), [(0, 0), (.2, .1), (.95, 1.1), (1.15, 1.9), (.95, 2.6), (.5, 3.), (0, 3.1)], M('plain', ('#e5533d', '#e8b93a', '#5aa7c8', '#f3efe6')[i % 4], 1.), 14)
# ---------------------------------------------------------------- the lift: a pallet on a rope
PX_, PZ_ = TX + 6.4, TZ + 6.4
with carried('stLift'), W.at(PX_, 11.3, PZ_): [W.box((0, -.13, -.96 + i * .48), (2.4, .13, .44), BOARDS, bevel=0) for i in range(5)]; [W.box((x, -.25, 0), (.2, .12, 2.4), OAKD, bevel=0) for x in (-1, 0, 1)]; [W.beam((i * 1.1, 0, j * 1.1), (0, 4.2, 0), .05, .05, IRN) for i in (-1, 1) for j in (-1, 1)]; W.lathe((0, 4.1, 0), [(0, 0), (.24, .05), (.26, .25), (0, .4)], YEL_, 10); [W.box((i * 1.14, 0, j * 1.14), (.12, .14, .12), YEL_, bevel=0) for i in (-1, 1) for j in (-1, 1)]
E_('stacklift', PX_, 11.3, PZ_, size=[2.4, .25, 2.4])
# ---------------------------------------------------------------- on the square: somebody's trunks at the corner, the desk of the man who calls the houses
for (w, h, d), y, a, c in (((1.7, .72, 1.6), 0, 0, '#7d5638'), ((1.6, .62, 1.5), .72, 0, '#2f5f5a'), ((1.5, .56, 1.45), 1.34, 0, '#8a3f34')):
    with W.at(TX + 4.45, 11.02 + y, TZ + 4.6): W.box((0, 0, 0), (w, h, d), M('paintwood', c, 1.1, wear=.5), bevel=.04); [W.box((x, .0, 0), (.09, h + .012, d + .02), M('steel', '#c98f45', .9, wear=.3), bevel=0, solid=False) for x in (-.5, .5)]
AX_, AZ_, AA_ = -66.5, -67., -50
with W.at(AX_, 11.02, AZ_, AA_): W.lathe((0, 0, 0), [(2.1, 0), (2.1, .3), (1.95, .34), (0, .34)], PAINT('#a8452f'), 26); W.lathe((0, .0, 0), [(2.14, .1), (2.14, .18)], BRZ, 26, solid=False)
E_('stackwho', AX_, 11.36, AZ_, AA_, who='auction'); E_('stackwho', TX + 11, 11.02, TZ - 6, 20, who='stacker', to=[TX + 10.6, 11.02, TZ])
# ---------------------------------------------------------------- who is there, and what has to be done. The two fights up there are given as if the tower stood straight, three houses lower than built
E_('zone', -74, 11, -52, id='market', size=[19, 6, 17], music='fight')
for t_, x_, z_, w_ in (('packer', -79, -52, 0), ('packer', -84, -50, 0), ('packer', -70, -62, 0), ('drone', -80, -66, 0), ('packer', -88, -50, 1), ('mover', -68, -45, 1), ('drone', -90, -56, 1), ('packer', -76, -46, 1)): foe(t_, x_, 11, z_, 0, 'market', w_)
def up_(id_, k, x, z, size, L):
    y = TY + (k - 3) * PITCH; E_('zone', TX + x, y, TZ + z, id=id_, size=size, music='fight'); [foe(t, TX + a, y, TZ + b, 180, id_, w_) for t, a, b, w_ in L]
up_('stack2', 5, 0, 5.8, [7.4, 3, 6], (('packer', -2, 7, 0), ('packer', 3, 6.6, 0), ('drone', 7, 7, 0), ('packer', 2.6, 5.4, 1), ('packer', -1.4, 6.6, 1), ('drone', 6, 3, 1)))
up_('stack3', 7, 5.8, 0, [6, 3, 7.4], (('packer', 6.6, -2.6, 0), ('packer', 7.2, 1.6, 0), ('drone', 7, -7, 0), ('mover', 6.4, .4, 1), ('packer', 5.2, -3, 1), ('drone', 10, -4, 1), ('drone', 9, 5, 1)))
E_('valve', TX + 5.8, 11.02, TZ + .6, 90, id='stack1', opens='stack1', after='market', turns=2)
E_('valve', TX + 1.4, TY + 2 * PITCH + .01, TZ + 6.1, 0, id='stack2', opens='stack2', after='stack2', turns=2); E_('valve', TX + 6., TY + 4 * PITCH + .01, TZ - 1.4, 90, id='stack3', opens='stack3', after='stack3', turns=2)
for id_, p_, x, y, z in (('z_market2', 'stB', 2.4, 5 * PITCH + .5, .95), ('z_market3', 'stC', -4.6, 9 * PITCH + .5, 4.)): E_('stacklost', TX + x, TY + y, TZ + z, id=id_, on=p_)
E_('lost', -38, 24.7, -75, id='z_market1'); W.lathe((-88.6, 11.02, -66.9), [(0, 0), (.2, 0), (.28, .34), (.3, .36), (.24, .3)], M('plaster', '#c27a4e', 1.), 12); W.put('shrubB', -88.6, 11.3, -66.9, 0, .6)
