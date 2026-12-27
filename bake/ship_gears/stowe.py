# What the shell of the great ship's last fight is made of: rooms, furniture, hats, coats, and what it walks on
KIND_ = kind
def kind(name, f, near, K0=kind):
    """in here a box is given by its middle, not by its foot"""
    def g(w):
        o, b_ = w.box, w.beam
        def box(c, size, m, a=0, R=None, **k): return o(V(*c) - (yaw(a) if R is None else R) @ V(0, size[1] / 2, 0), size, m, a=a, R=R, **k)
        def beam(*q, **k):
            w.box = o
            try: b_(*q, **k)
            finally: w.box = box
        w.box, w.beam = box, beam
        try: f(w)
        finally: del w.box, w.beam
    K0(name, g, near)
CREAM, OAK, DARK, BRASS, LAMPY, WHITE, TILE = M('planks', '#eadfc8', 1.4, wear=.25), M('planks', '#a9713f', 1.1, wear=.2), M('planks', '#5c3b28', 1.1, wear=.2), M('plain', '#d3a043', 1.1), M('plain', '#ffd896', 1., 2.6), M('plain', '#f2ece0', 1.), M('tiles', '#dfe9e6', .9)
CLOTH = lambda c: M('cloth', c, .7, wear=.15)
def lamp_(w, x, y, z, c='#e8b04c', s=1.): w.pipe([(x, y, z), (x, y + .5 * s, z)], .03 * s, BRASS, 5); w.lathe((x, y + .42 * s, z), [(.24 * s, 0), (.13 * s, .30 * s)], M('cloth', c, .8, 1.6), 7 if w.low else 14); w.lathe((x, y + .42 * s, z), [(.13 * s, .30 * s), (.24 * s, 0)], M('cloth', c, .8, 2.2), 7 if w.low else 14)
def room_(out, paper, flo, inside, roof):
    """a whole room, 3.2 wide, 2.7 high, 2.5 deep, torn off at the front (+z); its middle is 0, 0, 0"""
    def f(w):
        A, B, C = 1.6, 1.35, 1.25; q = 0 if w.low else .03
        w.box((0, -B, 0), (3.2, .22, 2.5), DARK, bevel=q); w.box((0, -B + .115, .02), (3.0, .03, 2.44), flo, bevel=0); w.box((0, B, 0), (3.3, .18, 2.6), roof, bevel=q)
        for s in (-1, 1): w.box((s * A, 0, 0), (.14, 2.6, 2.5), out, bevel=q); w.box((s * (A - .08), 0, .01), (.03, 2.5, 2.44), paper, bevel=0)
        w.box((0, 0, -C), (3.2, 2.6, .14), out, bevel=q); w.box((0, 0, -C + .08), (3.0, 2.5, .03), paper, bevel=0); w.box((0, -B + .24, -C + .11), (3., .20, .04), CREAM, bevel=0)
        # outside: a window with light in it at the back and on one side
        for R, o in ((rot(y=180), (0, .05, -C - .075)), (rot(y=90), (A + .075, .1, -.1)), (rot(y=-90), (-A - .075, .1, .2))):
            with w.at(*o, R=R):
                w.box((0, 0, 0), (1.0, 1.15, .04), LAMPY, bevel=0)
                for x, y, a, b in ((0, .62, 1.24, .11), (0, -.62, 1.36, .13), (-.55, 0, .11, 1.2), (.55, 0, .11, 1.2), (0, 0, .05, 1.15), (0, .08, 1.0, .05)): w.box((x, y, .03), (a, b, .09), CREAM, bevel=0)
        if not w.low:
            # the torn edge: ends of boards and beams
            r_ = np.random.RandomState(len(inside.__name__) * 7 + int(sum(paper.tint) * 90))
            for i in range(9): w.box((-1.45 + i * .36, -B - .02, C + .02 + r_.rand() * .16), (.13, .10, .34), OAK, a=r_.rand() * 12 - 6, bevel=0)
            for s in (-1, 1):
                for i in range(5): w.box((s * A, -1. + i * .5 + r_.rand() * .2, C + r_.rand() * .12), (.09, .09, .30), OAK, bevel=0)
        inside(w)
    return f
def bed(w):
    w.box((-.55, -1.05, -.35), (1.1, .35, 1.6), OAK, bevel=0); w.box((-.55, -.82, -.30), (1.04, .20, 1.5), CLOTH('#4f79a8'), bevel=0 if w.low else .07); w.box((-.55, -.68, -.86), (.8, .16, .34), WHITE, bevel=0 if w.low else .06); w.box((-.55, -.62, -1.12), (1.16, 1., .08), OAK, bevel=0); w.box((.75, -.95, -.9), (.5, .55, .45), OAK, bevel=0); lamp_(w, .75, -.68, -.9)
    w.box((.55, .35, -1.15), (.62, .46, .05), BRASS, bevel=0); w.box((.55, .35, -1.12), (.50, .34, .04), M('plain', '#7fa7b8', 1.), bevel=0)
def bath(w):
    n = 8 if w.low else 18; w.box((-.35, -.80, -.45), (1.7, .62, .85), WHITE, bevel=0 if w.low else .16); w.box((-.35, -.52, -.45), (1.46, .10, .62), M('plain', '#9fd6e2', 1.), bevel=0); w.pipe([(.62, -.7, -.45), (.62, -.2, -.45), (.42, -.12, -.45)], .035, BRASS, 5); w.lathe((1.05, -1.22, .3), [(.16, 0), (.10, .5), (.30, .68), (.30, .78), (.22, .78), (0, .70)], WHITE, n); w.box((.9, .3, -1.15), (.5, .7, .04), M('plain', '#cfe6ee', 1., .5), bevel=0)
def kitchen(w):
    w.box((-.8, -.85, -.85), (1.3, .78, .65), M('planks', '#7fa08a', 1.), bevel=0); w.box((-.8, -.43, -.84), (1.36, .07, .70), OAK, bevel=0); w.box((.75, -.78, -.86), (.8, .92, .62), M('panel', '#d8ddd6', 1.2, wear=.3), bevel=0 if w.low else .04); w.box((.75, -.86, -.54), (.52, .42, .03), INK, bevel=0); w.box((-.8, .55, -1.), (1.3, .5, .36), M('planks', '#7fa08a', 1.), bevel=0)
    w.lathe((.6, -.31, -.85), [(.17, 0), (.18, .22), (0, .22)], M('plain', '#cf4d3a', 1.), 7 if w.low else 14); w.lathe((0, 1.24, .2), [(.03, 0), (.03, -.45), (.30, -.68)], BRASS, 7 if w.low else 14); w.lathe((0, .60, .2), [(0, 0), (.09, .03), (.09, .12), (0, .15)], LAMPY, 7)
def parlor(w):
    w.box((-.45, -.95, -.72), (1.5, .36, .72), CLOTH('#a5483a'), bevel=0 if w.low else .08); w.box((-.45, -.55, -1.02), (1.5, .62, .2), CLOTH('#a5483a'), bevel=0 if w.low else .08); [w.box((-.45 + s * .78, -.72, -.72), (.2, .5, .74), CLOTH('#8d3b30'), bevel=0 if w.low else .07) for s in (-1, 1)]; w.box((0, -1.20, .15), (1.9, .03, 1.2), CLOTH('#46607c'), bevel=0); w.pipe([(.95, -1.2, -.85), (.95, -.2, -.85)], .03, BRASS, 5); lamp_(w, .95, -.35, -.85, '#d98a4a', 1.1); w.box((-.4, .45, -1.15), (.8, .55, .05), DARK, bevel=0); w.box((-.4, .45, -1.12), (.66, .41, .04), M('plain', '#c9a66a', 1.), bevel=0)
SID = lambda c: M('planks', c, 1.6, wear=.35, dirt=.12)
kind('stroom0', room_(SID('#8fb0bd'), M('sprigs', '#ecd9b4', 1.3), OAK, bed, M('shingle', '#8a4a3a', 1.6)), 60); kind('stroom1', room_(M('brick', '#c9806a', 1.8, wear=.2), TILE, M('tiles', '#8fa9ae', .8), bath, M('shingle', '#4a5a66', 1.6)), 60)
kind('stroom2', room_(SID('#e2c98c'), M('sprigs', '#cfe0c4', 1.3), M('tiles', '#d9c9a4', .8), kitchen, M('shingle', '#6d5a48', 1.6)), 60); kind('stroom3', room_(M('ashlar', '#d8cbb4', 2.), M('sprigs', '#d99a8a', 1.3), OAK, parlor, M('shingle', '#5b4a63', 1.6)), 60)
# ---- what the rooms walk on. Towers, upside down: the roof is the foot. Along +z from 0 to 1, stretched by the game
def tower(w):
    w.box((0, 0, .5), (1.2, 1.2, 1.), M('ashlar', '#d6c3a0', 1.6, wear=.2), bevel=0)
    for z in (.02, .34, .66, .98): w.box((0, 0, z), (1.36, 1.36, .05), M('ashlar', '#b79f7a', 1.4), bevel=0)
    for z in (.18, .50, .82):
        for u in (-.28, .28):
            for s in (-1, 1): w.box((s * .60, u, z), (.05, .26, .17), LAMPY, bevel=0); w.box((u, s * .60, z), (.26, .05, .17), LAMPY, bevel=0)
kind('sttower', tower, 90)
def knee(w):
    n = 10 if w.low else 24; w.lathe((0, 0, 0), [(0, -.72), (.72, -.62), (.98, -.30), (1.04, 0), (.98, .30), (.72, .62), (0, .72)], M('ashlar', '#c4ae88', 1.6), n); w.lathe((0, 0, 0), [(1.02, -.12), (1.16, -.10), (1.16, .10), (1.02, .12)], BRASS, n)
    if not w.low: [w.lathe((sin(a) * .93, .38, cos(a) * .93), [(.07, 0), (.05, .06), (0, .07)], BRASS, 6) for a in np.arange(10) * pi / 5]
kind('stknee', knee, 60)
def spire(w):
    """its tip is 0, 0, 0; it opens upward"""
    n = 8 if w.low else 16; T_ = M('shingle', '#a84c39', 1.3); w.lathe((0, 0, 0), [(0, 0), (.09, .12), (.40, 1.0), (.95, 2.2), (1.02, 2.3), (.7, 2.36), (0, 2.36)], T_, n); w.lathe((0, 0, 0), [(0, -.02), (.16, .06), (.18, .20), (.10, .34), (0, .36)], BRASS, n)
kind('stspire', spire, 60)
# ---- furniture. All of it stands on y 0 and is about 1.6 high
def ward(w):
    q = 0 if w.low else .02; w.box((0, .92, 0), (1.15, 1.7, .62), OAK, bevel=q); w.box((0, 1.82, 0), (1.28, .13, .72), DARK, bevel=q); w.box((0, .06, 0), (1.22, .12, .68), DARK, bevel=q)
    for s in (-1, 1): w.box((s * .285, .95, .315), (.50, 1.48, .03), M('planks', '#c08a52', 1.), bevel=0); w.box((s * .285, 1.24, .335), (.34, .70, .02), OAK, bevel=0); w.box((s * .285, .48, .335), (.34, .38, .02), OAK, bevel=0); w.lathe((s * .07, .92, .34), [(0, 0), (.035, .01), (.03, .05), (0, .06)], BRASS, 6, R=rot(x=90))
def sofa(w):
    q = 0 if w.low else .09; c = CLOTH('#3f7f78'); w.box((0, .36, .05), (1.7, .34, .72), c, bevel=q); w.box((0, .78, -.30), (1.7, .72, .24), c, bevel=q); [w.box((s * .88, .52, .04), (.24, .60, .78), CLOTH('#357069'), bevel=q) for s in (-1, 1)]; [w.box((s * .40, .56, .08), (.76, .14, .62), CLOTH('#4c918a'), bevel=q * .6) for s in (-1, 1)]; [w.lathe((x, 0, z), [(.03, 0), (.055, .2), (0, .2)], DARK, 6) for x in (-.8, .8) for z in (-.3, .34)]
def drawers(w):
    q = 0 if w.low else .02; w.box((0, .62, 0), (1.15, 1.08, .55), M('planks', '#d9c08e', 1.1, wear=.3), bevel=q); w.box((0, 1.19, 0), (1.25, .07, .62), DARK, bevel=q); [w.box((0, .30 + i * .32, .29 + (.08 if i == 1 else 0)), (1.02, .26, .06 + (.14 if i == 1 else 0)), M('planks', '#c7a86f', 1.), bevel=0) for i in range(3)]; [w.lathe((s * .28, .30 + i * .32, .32 + (.16 if i == 1 else 0)), [(0, 0), (.035, .01), (0, .05)], BRASS, 6, R=rot(x=90)) for i in range(3) for s in (-1, 1)]
def table(w):
    n = 9 if w.low else 26; w.lathe((0, .82, 0), [(0, -.05), (.78, -.05), (.84, 0), (.78, .05), (0, .05)], OAK, n); w.lathe((0, 0, 0), [(.12, .10), (.16, .3), (.08, .45), (.13, .62), (.2, .78)], DARK, 6 if w.low else 12); [w.beam((0, .22, 0), (sin(a) * .55, .02, cos(a) * .55), .10, .09, DARK) for a in np.arange(3) * 2 * pi / 3]
def seat(w):
    q = 0 if w.low else .05; c = CLOTH('#c9863a'); w.box((0, .42, 0), (.92, .30, .84), c, bevel=q); w.box((0, .92, -.34), (.92, .92, .22), c, bevel=q); [w.box((s * .47, .56, .02), (.2, .52, .82), CLOTH('#b3742f'), bevel=q) for s in (-1, 1)]; [w.lathe((x, 0, z), [(.03, 0), (.05, .28), (0, .28)], DARK, 6) for x in (-.36, .36) for z in (-.32, .34)]
def clock(w):
    q = 0 if w.low else .02; n = 10 if w.low else 26; w.box((0, .2, 0), (.66, .4, .44), DARK, bevel=q); w.box((0, .92, 0), (.46, 1.1, .34), OAK, bevel=q); w.box((0, 1.72, 0), (.64, .6, .42), DARK, bevel=q); w.lathe((0, 1.72, .215), [(.25, 0), (.25, .02), (0, .02)], WHITE, n, R=rot(x=90)); w.lathe((0, 1.72, .215), [(.29, 0), (.29, .04), (.25, .04), (.25, 0)], BRASS, n, R=rot(x=90)); w.box((0, 1.80, .245), (.03, .18, .01), INK, bevel=0); w.box((.06, 1.72, .245), (.13, .03, .01), INK, bevel=0); w.box((0, .95, .175), (.26, .8, .02), M('plain', '#2b2422', 1.), bevel=0); w.lathe((0, .72, .19), [(.10, 0), (.08, .02), (0, .025)], BRASS, n, R=rot(x=90)); w.lathe((0, 2.0, 0), [(.32, 0), (.2, .14), (0, .2)], DARK, 4 if w.low else 8)
for i_, f_1 in enumerate((ward, sofa, drawers, table, seat, clock)): kind(f'stfurn{i_}', f_1, 44)
def post(w):
    n = 7 if w.low else 14; w.lathe((0, 0, 0), [(0, 0), (.16, 0), (.17, .10), (.10, .14), (.13, .30), (.17, .46), (.11, .52), (.15, .56), (.10, .62), (.13, .82), (.09, .92), (.16, .96), (.15, 1.), (0, 1.)], DARK, n, R=rot(x=90))
kind('stpost', post, 50)
def claw(w):
    """a brass foot with a ball in it; stands on y 0"""
    n = 8 if w.low else 16; w.lathe((0, 0, 0), [(0, 0), (.17, .06), (.24, .22), (.17, .38), (0, .44)], M('plain', '#e9dfc8', 1.), n); w.lathe((0, .34, 0), [(.20, 0), (.24, .08), (.16, .30), (0, .34)], BRASS, n); [w.pipe([(sin(a) * .18, .50, cos(a) * .18), (sin(a) * .31, .30, cos(a) * .31), (sin(a) * .28, .10, cos(a) * .28)], .055, BRASS, 5) for a in np.arange(4) * pi / 2]
kind('stclaw', claw, 50)
# ---- hats: the brim is y 0, half a meter wide on each side
BND = lambda c: M('cloth', c, .5)
def hat(prof, m, band, brim=.5, more=None):
    def f(w):
        n = 12 if w.low else 28; w.lathe((0, 0, 0), prof, m, n); r_, y = band[1], band[2]; w.lathe((0, 0, 0), [(r_, y), (r_ + .014, y), (r_ + .012, y + .09), (r_, y + .09)], BND(band[0]), n)
        if more: more(w)
    return f
def ribbon(w): w.box((.30, .10, .12), (.05, .13, .16), BND('#c2473c'), bevel=0, R=rot(y=60)); w.beam((.33, .06, .14), (.46, .015, .26), .07, .015, BND('#c2473c'))
def flowers(w): [w.lathe((sin(a) * .29, .09, cos(a) * .29), [(0, -.02), (.055, 0), (.04, .035), (0, .04)], M('plain', c, 1.), 6) for a, c in zip(np.arange(7) * .42 - 1.2, ('#e05a4a', '#f2c14e', '#e88fae', '#f7f0e0', '#e05a4a', '#8fb8e0', '#f2c14e'))]
kind('sthat0', hat([(0, -.02), (.44, .0), (.50, .035), (.49, .055), (.30, .03), (.27, .10), (.285, .56), (.27, .60), (0, .60)], M('cloth', '#565b8c', .5), ('#c94a3f', .272, .05)), 44)
kind('sthat1', hat([(0, -.02), (.36, .0), (.42, .05), (.40, .06), (.27, .025), (.27, .12), (.25, .24), (.16, .34), (0, .375)], M('cloth', '#6b4a35', .5), ('#2c2a33', .268, .03)), 44)
kind('sthat2', hat([(0, -.02), (.50, .0), (.52, .02), (.27, .025), (.265, .20), (.25, .215), (0, .215)], M('wicker', '#ecd08a', .6), ('#c2473c', .264, .04), more=ribbon), 44)
kind('sthat3', hat([(0, -.02), (.50, -.05), (.53, -.03), (.28, .03), (.25, .16), (.17, .24), (0, .27)], M('cloth', '#7f9a6a', .5), ('#efe4cc', .262, .03), more=flowers), 44)
def umb(w):
    """shut, along +z: its handle at 0, its tip at 1"""
    n = 7 if w.low else 14; P = lambda *a: w.lathe((0, 0, 0), *a, R=rot(x=90)); P([(0, 0), (.035, .01), (.035, .12), (0, .12)], OAK, n); P([(.02, .10), (.05, .16), (.10, .24), (.075, .60), (.03, .90), (.02, .90)], M('cloth', '#33475f', .6), n); P([(.02, .88), (.022, 1.), (0, 1.)], BRASS, 6); P([(.085, .36), (.095, .37), (.095, .40), (.083, .41)], BND('#c2473c'), n)
kind('stumb', umb, 44)
# ---- a coat on its hanger: the shoulders are 0, 0, 0, it hangs to y -1.05 and is bent as if somebody were in it. Light, so that the game can dye it
def coat(w):
    c = M('cloth', '#d9d4c8', .7, wear=.1); m = 7 if w.low else 15; Y = (.06, .0, -.12, -.35, -.60, -.85, -1.05); X = (.10, .30, .40, .39, .37, .42, .48); V_, F_, U_ = [], [], []
    for y, x in zip(Y, X):
        for i in range(m): a = -1.75 + 3.5 * i / (m - 1); f = 1 + (.05 * sin(i * 2.4) if y < -.5 else 0); V_.append((sin(a) * x * f, y, (cos(a) * .8 + .15) * x * f)); U_.append((a * .3, y))
    for j in range(len(Y) - 1):
        for i in range(m - 1): q = j * m + i; F_ += [[q, q + m, q + 1], [q + 1, q + m, q + m + 1]]
    w.mesh(V_, F_, U_, c); w.mesh(V_, [t[::-1] for t in F_], U_, M('cloth', '#8a7f74', .7))
    for s in (-1, 1):
        w.pipe([(s * .30, -.01, .10), (s * .48, -.16, .12), (s * .55, -.46, .16), (s * .52, -.74, .26)], .105, c, 6 if w.low else 10); w.lathe((s * .52, -.76, .265), [(.112, 0), (.112, .06), (.095, .06)], WHITE, 6 if w.low else 10)
        w.mesh([(s * .05, .05, .16), (s * .19, .02, .27), (s * .17, -.22, .375), (s * .015, -.42, .392)], [[0, 1, 2], [0, 2, 3]] if s < 0 else [[1, 0, 2], [2, 0, 3]], [(0, 0), (.2, 0), (.2, .3), (0, .4)], M('cloth', '#b9b2a4', .7)); w.box((s * .22, -.68, .335), (.17, .035, .03), M('cloth', '#b9b2a4', .7), a=s * 30, bevel=0)
    if not w.low: [w.lathe((.03, y, .372), [(0, 0), (.028, .004), (.024, .02), (0, .02)], INK, 7, R=rot(x=90)) for y in (-.46, -.62, -.78)]; w.pipe([(0, .06, 0), (0, .17, 0), (.05, .22, 0), (.07, .17, 0)], .012, BRASS, 5)
kind('stcoat', coat, 40)
# ---- one of the twelve plates that shut over him: hinged at 0, 0, 0 on the floor, 4.4 high, leaning in
def plate(w):
    a0, a1 = 3. * cos(pi / 12), 1.45 * cos(pi / 12); b0, b1 = 3. * sin(pi / 12) - .012, 1.45 * sin(pi / 12) - .008; d = a0 - a1; CU = M('panel', '#d98a55', 1.8, wear=.35, dirt=.10); T_ = .05
    P = lambda u, k, o: (u * (b0 + (b1 - b0) * k), 4.4 * k - o * d / 4.67, -d * k - o * 4.4 / 4.67); w.quad(P(-1, 0, 0), P(1, 0, 0), P(1, 1, 0), P(-1, 1, 0), CU); w.quad(P(1, 0, T_), P(-1, 0, T_), P(-1, 1, T_), P(1, 1, T_), CU); w.quad(P(-1, 1, 0), P(1, 1, 0), P(1, 1, T_), P(-1, 1, T_), CU)
    for s in (-1, 1): w.quad(*[P(s, *q) for q in ((0, 0), (1, 0), (1, T_), (0, T_))][::-s], CU)
    if not w.low: [w.lathe(P(s * .86, k, -.0), [(.045, 0), (.035, .022), (0, .028)], SHINE, 6, R=rot(x=70)) for s in (-1, 1) for k in np.linspace(.05, .95, 9)]
kind('stplate', plate, 60)
# ---- the belts out of his rooms, and what is at their end
def slat(w): w.box((0, -.02, 0), (1., .04, .96), M('cloth', '#3b4148', .8, wear=.2), bevel=0); w.box((0, .012, .30), (1., .03, .10), M('cloth', '#5a626b', .8), bevel=0)
kind('stslat', slat, 50)
def side(w): w.box((0, -.06, .5), (.16, .30, 1.), OAK, bevel=0); w.box((0, .10, .5), (.18, .04, 1.), BRASS, bevel=0)
kind('stside', side, 50)
def jaw(w):
    """half a door with teeth on its edge (+x), 1.9 wide, 2.2 high, stands on y 0"""
    q = 0 if w.low else .03; w.box((-.95, 1.1, 0), (1.9, 2.2, .14), M('planks', '#8c3f35', 1.4, wear=.3), bevel=q); [w.box((-.95, y, .08), (1.4, .7, .03), M('planks', '#a5513f', 1.2), bevel=0) for y in (.6, 1.6)]
    for i in range(5): w.mesh([(0, .1 + i * .42, -.05), (0, .5 + i * .42, -.05), (.26, .3 + i * .42, 0), (0, .1 + i * .42, .05), (0, .5 + i * .42, .05)], [[0, 1, 2], [4, 3, 2]], [(0, 0)] * 5, WHITE); 
    w.lathe((-.28, 1.0, .08), [(0, 0), (.07, .01), (.06, .09), (0, .11)], BRASS, 7, R=rot(x=90))
kind('stjaw', jaw, 50)
def crate_(w): w.box((0, 0, 0), (1, 1, 1), M('cardboard', '#cfa06a', 1.2, wear=.2), bevel=0 if w.low else .02); w.box((0, 0, 0), (1.012, 1.012, .09), M('plain', '#e9dcbd', 1.), bevel=0); w.box((0, 0, 0), (.09, 1.012, 1.012), M('plain', '#e9dcbd', 1.), bevel=0)
kind('stbox', crate_, 40)
def vent(w):
    n = 16 if w.low else 40; w.lathe((0, 0, 0), [(2.2, 0), (2.16, .06), (1.9, .06), (1.88, .0)], BRASS, n); w.lathe((0, .01, 0), [(1.9, 0), (0, 0)], INK, n)
    for r_ in (.5, 1., 1.45): w.lathe((0, .02, 0), [(r_ + .06, 0), (r_ + .05, .03), (r_, .03)], BRASS, n)
    [w.beam((sin(a) * .3, .035, cos(a) * .3), (sin(a) * 1.9, .035, cos(a) * 1.9), .07, .03, BRASS) for a in np.arange(12) * pi / 6]
kind('stvent', vent, 50)
kind = KIND_   # the files after this one get the usual boxes again
