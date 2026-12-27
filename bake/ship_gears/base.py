# What moves in the hall of coats and in the great shell: coats that travel along the ceiling, furniture that hangs from the rails, the leaves of the doors. Read by bake/ship_gear.py. What hangs has its hook at 0, 0, 0
CLO, CLOD, BUT_, HOOK_, WD, WDD, PNT = CLOTH('#ffffff'), CLOTH('#c9c4bb'), M('plain', '#e7cf9a', .6), M('steel', '#cfd6da', 1.2), M('planks', '#a5683c', 1.4, wear=.2), M('planks', '#6f4327', 1.4, wear=.2), M('plain', '#ffffff', 1.)
def _coat(L, wd, collar, belt=False, fur=False):
    """a coat on its hanger, L long. White: the game gives it its colour"""
    def f(w):
        n = 8 if w.low else 18; w.pipe([(0, -.02, 0), (.03, .02, 0), (0, .05, 0), (-.03, .02, 0)] if not w.low else [(0, 0, 0), (0, .05, 0)], .008, HOOK_, 4); w.pipe([(0, 0, 0), (0, -.12, 0)], .008, HOOK_, 4); w.pipe([(-.22, -.20, 0), (0, -.12, 0), (.22, -.20, 0)], .016, WD, 5)
        P = [(0, -.10, .02, .02), (.05, -.15, .10, .07), (.17, -.20, .22, .09), (.30, -.36, .24, .12), (.55, -.70, .22, .12), (.75, -1.0, .27, .14), (1., -L, wd, .19)]; a = np.linspace(0, 2 * pi, n + 1); X = []
        for i, (_, y, rx, rz) in enumerate(P): k = i / len(P); fold = 1 + (.0 if w.low else .10 * k * np.sin(a * 6 + 1)); X.append(np.c_[np.cos(a) * rx * fold, np.full(n + 1, y), np.sin(a) * rz * fold])
        X = np.array(X); o = n + 1; i, j = [g.ravel() for g in np.meshgrid(np.arange(len(P) - 1), np.arange(n), indexing='ij')]; w.mesh(X.reshape(-1, 3), np.r_[np.c_[i * o + j, i * o + j + 1, (i + 1) * o + j + 1], np.c_[i * o + j, (i + 1) * o + j + 1, (i + 1) * o + j]], np.c_[np.tile(a * .3, len(P)), X.reshape(-1, 3)[:, 1]], CLO)
        for s in (-1, 1): w.pipe([(s * .19, -.23, 0), (s * .29, -.45, .02), (s * .30, -.72, .05), (s * .28, -.94 if L > .9 else -.80, .08)], .075, CLO, 5 if w.low else 9); w.pipe([(s * .285, -.88 if L > .9 else -.74, .072), (s * .28, -.96 if L > .9 else -.82, .082)], .085, CLOD, 5 if w.low else 9)
        if w.low: return
        for s in (-1, 1): w.beam((s * .03, -.14, .09), (s * .10, -.42, .135), .012, .11 if collar else .07, CLOD); w.box((s * .15, -.80 * min(1, L), .135), (.13, .035, .02), CLOD, bevel=0)
        [w.lathe((.025, -.44 - q * .13, .138 + q * .004), [(.018, 0), (.018, .012), (0, .016)], BUT_, 7, R=rot(x=90)) for q in range(int((L - .5) / .16))]
        if belt: w.lathe((0, -.70, 0), [(.235, 0), (.24, .06), (.235, .0)], CLOD, 16); w.box((0, -.70, .128), (.07, .075, .03), BUT_, bevel=.01)
        if fur: w.pipe([(math.sin(q) * .12, -.16 - .02 * math.cos(q), math.cos(q) * .09) for q in np.linspace(-2.6, 2.6, 9)], .055, CLOD, 6)
    return f
kind('coat0', _coat(1.45, .30, 1, belt=True), 16); kind('coat1', _coat(.86, .25, 0), 16); kind('coat2', _coat(1.25, .34, 1, fur=True), 16)
def _runner(w): # what a coat hangs from
    [w.lathe((x, .16, 0), [(0, -.02), (.05, -.02), (.05, .02), (0, .02)], HOOK_, 6 if w.low else 10, R=rot(x=90)) for x in (-.06, .06)]; w.pipe([(0, .14, 0), (0, .02, 0)], .012, HOOK_, 4)
kind('runner', _runner, 14)
# ---- furniture on its way: straps, hook, and the thing itself
HUNG = True         # False: the same things standing on a floor, for bake/ship_parts
def ropes(w, pts, top=0.):
    if not HUNG: return
    [w.pipe([(0, top, 0), tuple(p)], .035, CLOTH('#e6c25a'), 4) for p in pts]; w.lathe((0, top - .1, 0), [(0, -.12), (.14, -.06), (.16, .06), (.05, .22), (0, .24)], HOOK_, 8 if w.low else 14)
def _armchair(w):
    y = -4.4 if HUNG else 0; ropes(w, [(sx * .8, y + .5, sz * .7) for sx in (-1, 1) for sz in (-1, 1)]); w.box((0, y, 0), (1.5, .5, 1.4), PNT, bevel=.12); w.box((0, y + .45, -.55), (1.5, 1.25, .42), PNT, bevel=.18); [w.box((s * .72, y + .1, .05), (.34, .82, 1.3), PNT, bevel=.15) for s in (-1, 1)]; w.box((0, y + .46, .12), (1.08, .22, 1.0), CLOD, bevel=.09)
    if not w.low: [w.lathe((sx * .55, y - .16, sz * .5), [(.05, 0), (.07, .16)], WDD, 8) for sx in (-1, 1) for sz in (-1, 1)]
def _tub(w):
    y = -4.6 if HUNG else 0; ropes(w, [(sx * .8, y + .62, 0) for sx in (-1, 1)]); n = 10 if w.low else 22
    w.lathe((0, y, 0), [(0, .06), (.52, .06), (.72, .30), (.82, .72), (.90, .74), (.86, .78), (.76, .74), (.66, .32), (.46, .14), (0, .13)], M('panel', '#f4f1ea', 1.2), n, R=np.diag([1.25, 1., .8])); [w.lathe((sx * .5, y - .08, sz * .3), [(0, 0), (.06, .02), (.09, .18)], M('plain', '#d8a840', .8), 6) for sx in (-1, 1) for sz in (-1, 1)]
    w.pipe([(1.02, y + .7, 0), (1.02, y + 1.05, 0), (.80, y + 1.10, 0), (.74, y + .98, 0)], .035, M('plain', '#d8a840', .8), 6)
def _piano(w):
    y = -5.0 if HUNG else 0; ropes(w, [(sx * .9, y + 1.3, sz * .3) for sx in (-1, 1) for sz in (-1, 1)]); m = M('panel', '#3c2620', 1.6); w.box((0, y, 0), (2.0, 1.5, .72), m, bevel=.05); w.box((0, y + .72, .52), (1.9, .16, .40), m, bevel=.03); w.box((0, y + .885, .54), (1.72, .03, .26), M('plain', '#f7f3e6', .6), bevel=0); [w.box((s * .9, y, .55), (.12, .74, .3), m, bevel=.03) for s in (-1, 1)]
    if not w.low: [w.box((-.78 + i * .13, y + .91, .48), (.055, .03, .15), M('plain', '#17171b', .4), bevel=0) for i in range(13) if i % 7 not in (2, 6)]
def _bed(w):
    y = -5.2 if HUNG else 0; ropes(w, [(sx * .85, y + .9, sz * 1.15) for sx in (-1, 1) for sz in (-1, 1)]); w.box((0, y, 0), (1.7, .28, 2.4), WD, bevel=.04); w.box((0, y + .28, 0), (1.6, .30, 2.3), M('plain', '#f4f0e6', 1.), bevel=.12); w.box((0, y + .52, .35), (1.68, .13, 1.6), PNT, bevel=.06); w.box((0, y + .54, -.85), (1.15, .18, .45), M('plain', '#ffffff', 1.), bevel=.08); [w.box((0, y - .2, s * 1.22), (1.82, 1.35 if s < 0 else .9, .12), WD, bevel=.05) for s in (-1, 1)]
def _clock(w):
    y = -5.6 if HUNG else 0; ropes(w, [(sx * .3, y + 2.6, 0) for sx in (-1, 1)]); w.box((0, y, 0), (.8, .45, .5), WDD, bevel=.04); w.box((0, y + .45, 0), (.6, 1.3, .4), WD, bevel=.03); w.box((0, y + 1.75, 0), (.8, .85, .5), WD, bevel=.05); w.lathe((0, y + 2.18, .26), [(.32, 0), (.32, .03), (0, .03)], M('plain', '#fff3d2', 1, .5), 10 if w.low else 24, R=rot(x=90)); w.box((0, y + 2.18, .30), (.025, .22, .01), WDD, bevel=0); w.box((.07, y + 2.17, .30), (.16, .025, .01), WDD, bevel=0)
def _pots(w): # a whole net of teapots
    y = -4.6 if HUNG else 0; ropes(w, [(sx * .8, y + 1.0, sz * .8) for sx in (-1, 1) for sz in (-1, 1)]); w.lathe((0, y, 0), [(0, 0), (.6, .05), (1.0, .5), (1.05, 1.0)], CLOTH('#8f7a4c'), 8 if w.low else 16); q = np.random.RandomState(3)
    for i in range(5 if w.low else 11): pot(w, q.uniform(-.65, .65), y + .72 + q.uniform(0, .45), q.uniform(-.65, .65), .34, q.uniform(0, 360), M('plain', q.choice(['#cfe0e6', '#e9d9b8', '#d78f7a', '#9fb9a0', '#e8c465']), 1.))
def pot(w, x, y, z, r, a, m):
    with w.at(x, y, z, a):
        w.lathe((0, 0, 0), [(0, 0), (r * .5, 0), (r * .95, r * .45), (r, r * .85), (r * .7, r * 1.35), (r * .42, r * 1.45), (r * .3, r * 1.35), (0, r * 1.3)], m, 7 if w.low else 16)
        if not w.low: w.pipe([(r * .8, r * .55, 0), (r * 1.3, r * .75, 0), (r * 1.55, r * 1.3, 0)], r * .13, m, 6); w.pipe([(-r * .8, r * 1.15, 0), (-r * 1.4, r * 1.15, 0), (-r * 1.45, r * .7, 0), (-r * .9, r * .4, 0)], r * .09, m, 6)
for n_, f_ in (('haul0', _armchair), ('haul1', _tub), ('haul2', _piano), ('haul3', _bed), ('haul4', _clock), ('haul5', _pots)): kind(n_, f_, 34)
def _trolley(w): # runs on a rail and lets a rope down
    w.box((0, -.15, 0), (1.0, .42, .7), M('panel', '#f2b233', 1.6, wear=.4, dirt=.1), bevel=.06); [w.lathe((x, .30, s * .22), [(0, -.05), (.17, -.05), (.17, .05), (0, .05)], HOOK_, 8 if w.low else 16, R=rot(x=90)) for x in (-.32, .32) for s in (-1, 1)]; w.lathe((0, -.42, 0), [(0, 0), (.13, .04), (.15, .28)], M('plain', '#ffb52e', 1, .9), 8)
kind('trolley', _trolley, 30); kind('line1', lambda w: w.pipe([(0, 0, 0), (0, 1, 0)], .035, HOOK_, 4), 20)
# ---- one leaf of a door, 2 wide and 4.4 high, its hinge at 0
def _leaf(w):
    w.box((1., 0, 0), (1.98, 4.38, .14), PNT, bevel=.03)
    if not w.low: [w.box((1., y, s * .075), (1.5, h, .05), M('plain', '#dcd6ca', 1.), bevel=.03) for y, h in ((.35, 1.35), (2.05, 1.95)) for s in (-1, 1)]; [w.lathe((1.82, 1.95, s * .07), [(0, .16), (.075, .13), (.085, .07), (.03, .05), (.06, 0)], M('plain', '#e0ad46', .8), 12, R=rot(x=s * 90)) for s in (-1, 1)]
kind('leaf', _leaf, 24)
# ---- Hob's lunch box, open, large enough for somebody small; and what a winder carries on his back
def _lunch(w):
    t, i = M('panel', '#c8503a', 1.6, wear=.3), M('plain', '#e9dcc0', 1.); w.box((0, 0, 0), (1.0, .06, .7), t, bevel=.02); [w.box((x, 0, z), s, t, bevel=.02) for x, z, s in ((-.48, 0, (.05, .40, .7)), (.48, 0, (.05, .40, .7)), (0, -.33, (1., .40, .05)), (0, .33, (1., .40, .05)))]; w.box((0, .062, 0), (.9, .02, .6), i, bevel=0)
    w.box((0, .40, -.60), (1.02, .05, .56), t, R=rot(x=-62), bevel=.02); w.pipe([(-.16, .22, .37), (-.16, .22, .44), (.16, .22, .44), (.16, .22, .37)], .02, HOOK_, 5); [w.box((s * .3, .28, .37), (.09, .12, .02), HOOK_, bevel=0) for s in (-1, 1)]
kind('lunch', _lunch, 20)
kind('wdrum', lambda w: w.lathe((0, -.5, 0), [(0, 0), (.95, 0), (1., .08), (1., .92), (.95, 1.), (0, 1.)], M('plain', '#d9a03c', 1.1), 10 if w.low else 22), 14)
kind('wkey', lambda w: (w.pipe([(0, 0, .5), (0, 0, -.2)], .09, HOOK_, 6), [w.lathe((s * .42, 0, -.35), [(.34, -.05), (.42, 0), (.34, .05), (.26, 0), (.34, -.05)], M('plain', '#e0ad46', .8), 8 if w.low else 18, R=rot(x=90)) for s in (-1, 1)]), 14)
