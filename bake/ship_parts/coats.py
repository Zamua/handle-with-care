# The hall of coats: everybody's coats, on the walls and on stands, and along the ceiling the ones that are still being sorted (drawn by src/places/ship/base.js).
# First what the whole ship uses: the things out of bake/ship_gears/base.py, standing on a floor, with s_ before their names
def _still():
    g = dict(globals()); g['kind'] = lambda n, f, near: W.kind('s_' + n, f, near=near, far=80 if n.startswith('coat') else 240); s = open(f'{HERE}/ship_gears/base.py').read().replace('HUNG = True', 'HUNG = False'); exec(compile(s, 'ship_gears/base.py', 'exec'), g); return g['pot']
pot_ = _still(); PALE = ['#d86a4a', '#5a8f8a', '#e0b04a', '#7a86b8', '#a05a78', '#8a9a5a', '#c9b89a', '#4f6a86', '#b84a3a', '#e8dcc4', '#6a4f3e', '#3f5a4a']; COATR = np.random.RandomState(21)
def pale(): return PALE[COATR.randint(len(PALE))]
W.kind('s_pot', lambda w: pot_(w, 0, 0, 0, .34, 0, M('plain', '#ffffff', 1.)), far=170, near=16)
def _wardrobe(w):
    w.box((0, 0, 0), (1.9, .22, 1.), WOODD, bevel=.03); w.box((0, .22, 0), (1.8, 2.7, .92), M('planks', '#ffffff', 1.5, wear=.15), bevel=.04); w.box((0, 2.92, 0), (2.02, .2, 1.08), WOODD, bevel=.05)
    if not w.low: [w.box((s * .44, .42, .47), (.72, 2.3, .05), M('planks', '#e9e2d4', 1.5), bevel=.03) for s in (-1, 1)]; [w.dome((s * .09, 1.55, .5), .045, .045, LITW.but(glow=0, tint='#e0ad46'), 8, 3, R=rot(x=90)) for s in (-1, 1)]
W.kind('wardrobe', _wardrobe, far=260, near=24)
def _stand(w): # a lamp on a stand
    w.lathe((0, 0, 0), [(.24, 0), (.24, .04), (.05, .10), (.03, .2), (.03, 1.45), (0, 1.46)], WOODD, 8 if w.low else 14); w.lathe((0, 1.36, 0), [(.34, 0), (.18, .42), (.17, .42), (.32, .0)], M('plain', '#ffdca0', 1, .7), 9 if w.low else 20)
W.kind('standlamp', _stand, far=300, near=20)
def _sofa(w):
    m = M('plain', '#ffffff', 1.); w.box((0, .14, 0), (2.5, .36, 1.1), m, bevel=.10); w.box((0, .42, -.42), (2.5, .72, .36), m, bevel=.15); [w.box((s * 1.2, .14, .02), (.34, .72, 1.12), m, bevel=.14) for s in (-1, 1)]
    if not w.low: [w.box((s * .52, .48, .10), (1.0, .18, .82), m, bevel=.08) for s in (-1, 1)]; [w.lathe((sx * 1.1, 0, sz * .42), [(.04, 0), (.06, .16)], WOODD, 7) for sx in (-1, 1) for sz in (-1, 1)]
W.kind('sofa', _sofa, far=220, near=20)
def _books(w):
    w.box((0, 0, -.16), (1.7, 2.3, .06), WOODD, bevel=0); [w.box((s * .85, 0, 0), (.07, 2.3, .38), WOODD, bevel=.01) for s in (-1, 1)]; [w.box((0, y, 0), (1.7, .06, .36), WOODD, bevel=0) for y in (0, .56, 1.12, 1.68, 2.25)]; q = np.random.RandomState(5)
    for y in (.06, .62, 1.18, 1.74):
        x = -.78
        while x < .72: b, h = (.16, .36) if w.low else (q.uniform(.05, .11), q.uniform(.28, .44)); w.box((x + b / 2, y, .02), (b * .94, h, .26), M('plain', q.choice(['#a8433a', '#3f5f8f', '#d8b25a', '#5a7f5a', '#e6dcc4', '#7a4f78']), 1.), bevel=0); x += b
W.kind('books', _books, far=200, near=18)
def _hat(k):
    def f(w): P = {0: [(0, .0), (.27, 0), (.28, .015), (.16, .03), (.145, .05), (.15, .26), (.14, .28), (0, .28)], 1: [(0, 0), (.24, 0), (.25, .03), (.155, .03), (.15, .10), (.10, .17), (0, .19)], 2: [(0, 0), (.36, .0), (.36, .015), (.15, .03), (.13, .11), (0, .13)]}[k]; w.lathe((0, 0, 0), P, CLOTH('#ffffff'), 9 if w.low else 20); k < 2 and w.low or w.lathe((0, .035, 0), [(.158, 0), (.156, .04)], CLOTH('#7a3a34'), 9 if w.low else 20)
    return f
for i in range(3): W.kind(f'hat{i}', _hat(i), far=70, near=12)
W.kind('brolly', lambda w: (w.lathe((0, .08, 0), [(.012, 0), (.055, .30), (.05, .52), (.015, .62)], CLOTH('#ffffff'), 7), w.pipe([(0, 0, 0), (0, .82, 0), (.05, .88, 0), (.10, .82, 0)], .012, WOODD, 5)), far=40, near=12)
def stood(k, x, y, z, a, size, tint=None, s=1.):
    """something out of a house, solid"""
    W.put(k, x, y, z, a, s, tint or pale())
    with W.set(show=False, solid=True): box((x, y, z), tuple(q * s for q in size), WOODD, a=a, bevel=0)
def wardrobe(x, y, z, a=0, t='#a5683c'): stood('wardrobe', x, y, z, a, (1.95, 3.1, 1.02), t)
def lampst(x, y, z, k=2.2, reach=11.): W.put('standlamp', x, y, z, COATR.uniform(0, 360)); W.light(x, y + 1.7, z, '#ffc98a', k, reach)
def rug(x, y, z, w_, l_, c, a=0): 
    with W.set(solid=False): box((x, y, z), (w_, .025, l_), CLOTH('#e8d6ac'), a=a, bevel=0); box((x, y + .004, z), (w_ - .4, .026, l_ - .4), CLOTH(c), a=a, bevel=0)

# ---- the walls: two rows of hooks, hats above, shoes below
TOP = HY + 8
for z, a, zz in ((60.16, 0, 1), (77.84, 180, -1)):
    with W.set(solid=False): [box((37, HY + y, z + zz * .02), (37.4, .16, .08), WOODD, bevel=.01) for y in (2.32, 4.62)]; box((37, HY + 5.2, z + zz * .22), (37.4, .06, .44), WOODD, bevel=.01); box((37, HY + .5, z + zz * .2), (37.4, .05, .4), WOODD, bevel=.01)
    for x in np.arange(19., 55.4, .62):
        for y, n in ((2.24, 0), (4.54, 1)):
            if COATR.rand() < .07: continue
            W.put(f's_coat{COATR.randint(3)}', x + COATR.uniform(-.08, .08), HY + y, z + zz * .22, a + 90 + COATR.uniform(-16, 16), COATR.uniform(.92, 1.08), pale())
        if COATR.rand() < .62: W.put(f'hat{COATR.randint(3)}', x, HY + 5.26, z + zz * .24, COATR.uniform(0, 360), 1., pale())
# ---- stands that make lanes of the hall: a rail on two feet, coats on it, solid as one piece
def rack(x, z, L=5.2, a=0):
    with W.at(x, HY, z, a):
        with W.set(solid=False): [W.pipe([(s * L / 2, 0, -.35), (s * L / 2, .12, 0), (s * L / 2, 0, .35)], .035, IRONG, 6) for s in (-1, 1)]; [W.pipe([(s * L / 2, .1, 0), (s * L / 2, 1.86, 0)], .035, IRONG, 6) for s in (-1, 1)]; W.pipe([(-L / 2, 1.86, 0), (L / 2, 1.86, 0)], .035, IRONG, 6)
        for q in np.arange(-L / 2 + .3, L / 2 - .2, .34): W.put(f's_coat{COATR.randint(3)}', q, 1.84, 0, 90 + COATR.uniform(-12, 12), 1., pale())
        with W.set(show=False, solid=True): box((0, 0, 0), (L, 1.9, .62), WOODD, bevel=0)
for x, z, L in ((28, 65.4, 6), (36.5, 65.4, 6), (45, 63.6, 5), (28, 74.4, 6), (36.5, 74.4, 6), (32, 69.9, 5), (41.5, 69.9, 5), (45, 74, 5), (51, 71.6, 3.4)): rack(x, z, L)
for x, z, a, t in ((20.2, 61.2, 0, '#7f4a2c'), (54.8, 75.6, -90, '#a5683c'), (54.8, 73.4, -90, '#3f6a5e'), (19.6, 76.9, 180, '#a5683c')): wardrobe(x, HY, z, a, t)
stood('sofa', 50.4, HY, 61.4, 0, (2.6, .9, 1.1), '#c65a45'); rug(50.4, HY, 63.6, 4.4, 3, '#a8433a'); lampst(47.6, HY, 61.3); lampst(53.6, HY, 61.2); lampst(24.2, HY, 77); rug(37, HY, 67.6, 33, 2.0, '#8a3038')
W.put('table', 24.6, HY, 61.4); [W.put('brolly', 21.6 + i * .12, HY + .02, 77.1 + (i % 2) * .12, i * 60, 1., pale()) for i in range(5)]; W.cyl((21.85, HY, 77.15), .24, .5, WOODD, 14)
# the way out: the door has a mat and a lamp on each side, so that one sees it from the first step
rug(54.2, HY, 67, 2.4, 3.2, '#3f5f8f'); [W.put('standlamp', 55.2, HY, 67 + s * 2.8) for s in (-1, 1)]; W.light(54.6, HY + 3, 67, '#ffd9a0', 5., 14.)
[drop(x, TOP, z, 2.0, 2.4, reach=14.) for x in (23, 32, 41, 50) for z in (65, 74)]
# the rail along the ceiling on which coats go round
with W.set(solid=False): W.pipe([(19.4, HY + 6.6, 62.6), (54.4, HY + 6.6, 62.6), (54.4, HY + 6.6, 76.4), (19.4, HY + 6.6, 76.4), (19.4, HY + 6.6, 62.6)], .05, IRONG, 6)
E_('say', 53.5, HY, 67, id='coats', r=3)   # a film of that name: src/places/ship/film.js
