# What stands about in the works, read into works.py after the way: nothing here is needed to get through, all of it says who works here
WALN, WALD, STEELB, CLT = M('planks', '#8a5230', 1.4, wear=.2), M('planks', '#5f3820', 1.4, wear=.15), M('steel', '#b9c0bf', 1.2, wear=.2), M('plain', '#b8392f', 1.)
def ringy(w, teeth, r, h, m, n=5): # a toothed wheel standing on its edge, seen from the side: +z is its axle
    k = teeth * 4; o = [((r if i % 4 in (1, 2) else r * .90) * sin(i / k * 2 * pi), (r if i % 4 in (1, 2) else r * .90) * cos(i / k * 2 * pi)) for i in range(k)]
    w.lathe((0, 0, -h / 2), [(r * .66, 0), (r * .90, 0), (r * .90, h), (r * .66, h), (r * .66, 0)], m, 14 if w.low else 30, R=rot(x=90))
    if not w.low: [w.box((sin(a) * r * .94, cos(a) * r * .94 - r * .05, 0), (r * .11, r * .12, h * .96), m, bevel=0, R=rot(z=-math.degrees(a))) for a in np.arange(teeth) / teeth * 2 * pi]
    [w.beam((0, 0, 0), (sin(a) * r * .7, cos(a) * r * .7, 0), h * .6, r * .13, m) for a in np.arange(n) / n * 2 * pi]; w.lathe((0, 0, -h * .7), [(0, 0), (r * .2, 0), (r * .2, h * 1.4), (0, h * 1.4)], BRA_, 10 if w.low else 20, R=rot(x=90))
def _case(tint):
    def f(w): # a clock as tall as a door
        a, b = WALN.but(tint=tint), WALD; w.box((0, 0, 0), (1.10, .55, .66), b, bevel=.04); w.box((0, .55, 0), (.84, 1.62, .50), a, bevel=.03); w.box((0, 2.17, 0), (1.12, 1.02, .66), a, bevel=.05); w.box((0, 3.17, 0), (1.28, .12, .80), b, bevel=.03)
        w.lathe((0, 2.68, .335), [(.44, 0), (.44, .05), (.38, .06), (.38, .02), (0, .02)], BRA_, 14 if w.low else 32, R=rot(x=90)); w.lathe((0, 2.68, .36), [(.37, 0), (0, 0)], MILK.but(glow=.55), 14 if w.low else 32, R=rot(x=90))
        w.quad((-.27, .72, .256), (.27, .72, .256), (.27, 2.0, .256), (-.27, 2.0, .256), INKM); w.box((0, 1.0, .27), (.03, .95, .02), BRA_, bevel=0); w.lathe((0, 1.05, .28), [(0, .03), (.15, .02), (.17, 0), (0, 0)], BRA_, 10 if w.low else 22, R=rot(x=90))
        if not w.low: [w.box((sin(q) * .31, 2.68 + cos(q) * .31 - .02, .368), (.02, .05, .01), INKM, bevel=0, R=rot(z=-math.degrees(q))) for q in np.arange(12) * pi / 6]; w.box((0, 2.68, .372), (.028, .24, .01), INKM, bevel=0, R=rot(z=-40)); w.box((0, 2.68, .374), (.02, .32, .01), INKM, bevel=0, R=rot(z=95)); [w.lathe((s * .5, 3.29, 0), [(.07, 0), (.10, .10), (.03, .22), (0, .24)], BRA_, 12) for s in (-1, 1)]; w.slab([(-.5, 0), (.5, 0), (.22, .28), (0, .42), (-.22, .28)], -.06, .06, b, bottom=True) if 0 else None
    return f
W.kind('case0', _case('#a5683c'), far=260, near=26); W.kind('case1', _case('#7f4a2c'), far=260, near=26); W.kind('case2', _case('#3f6a5e'), far=260, near=26)
def _workb(w):
    w.box((0, .82, 0), (2.7, .14, 1.05), PLK, bevel=.03); [w.box((x, 0, z), (.16, .82, .16), PLKD, bevel=.02) for x in (-1.2, 1.2) for z in (-.38, .38)]; w.box((0, .22, 0), (2.4, .08, .8), PLKD, bevel=.01)
    w.box((-.95, .96, .30), (.24, .26, .34), STEELB, bevel=.03); w.lathe((.25, .96, -.05), [(.42, 0), (.42, .07), (.10, .07), (.10, .20), (0, .20)], BRA_, 12 if w.low else 28); w.lathe((.92, .96, .1), [(.20, 0), (.20, .05), (0, .05)], COP, 9 if w.low else 20); w.box((.75, .30, 0), (.7, .42, .6), WALN, bevel=.03)
    if not w.low: [w.lathe((x, .96 + y, z), [(r, 0), (r, .04), (0, .04)], m, 14) for x, y, z, r, m in ((-.35, 0, .28, .13, BRA_), (-.30, .04, .24, .10, COP), (.62, 0, -.32, .16, STEELB), (1.12, 0, -.26, .11, BRA_))]; w.pipe([(-.5, .96, -.42), (-.5, 1.7, -.46), (-.35, 1.86, -.30), (-.15, 1.80, -.1)], .022, BRA_, 6); w.lathe((-.12, 1.66, -.06), [(.17, 0), (.05, .15), (0, .16)], IRONG, 16); w.lathe((-.12, 1.67, -.06), [(0, 0), (.13, .0)], LITW, 12, R=rot(x=180)); [w.lathe((x, .30, .1), [(.12, 0), (.12, .22), (.05, .28), (.04, .34), (0, .34)], m, 12) for x, m in ((-.8, SBL), (-.45, CLT))]
W.kind('workb', _workb, far=150, near=20)
def _rack(w):
    [w.beam((x, 0, s * .62), (x, 2.3, 0), .12, .10, IRONG) for x in (-2.5, 2.5) for s in (-1, 1)]; w.beam((-2.6, 2.3, 0), (2.6, 2.3, 0), .12, .12, IRONG); [w.beam((-2.5, .3, s * .54), (2.5, .3, s * .54), .08, .10, PLKD) for s in (-1, 1)]
    for x, r, m, t in ((-1.7, 1.0, BRA_, 20), (-.2, .82, COP, 16), (1.15, .92, IRONG, 18), (2.0, .62, BRA_, 12)):
        with w.at(x, r + .32, 0, 14): ringy(w, t, r, .16, m)
W.kind('rack', _rack, far=200, near=24)
def _barrel(c):
    def f(w): w.lathe((0, 0, 0), [(0, 0), (.42, 0), (.45, .04), (.44, .42), (.46, .45), (.44, .48), (.44, .84), (.46, .87), (.44, .90), (.45, 1.24), (.42, 1.28), (.40, 1.24), (0, 1.24)], M('panel', c, 1.6, wear=.4, dirt=.2), 10 if w.low else 24); w.lathe((.2, 1.24, .1), [(.06, 0), (.06, .04), (0, .04)], BRA_, 8)
    return f
for i_, c_ in enumerate(('#2f6d62', '#c98a2c', '#8f3a2a')): W.kind(f'barrel{i_}', _barrel(c_), far=180, near=20)
def _coil(w): # a mainspring as high as a man on a pallet
    w.box((0, 0, 0), (2.3, .16, 2.3), PLKD, bevel=.02); n = 22 if w.low else 70; w.pipe([(cos(t) * .85, .30 + t * .068, sin(t) * .85) for t in np.linspace(0, 9 * pi, n)], .095, STEELB, 5 if w.low else 9); [w.lathe((0, y, 0), [(.98, 0), (.98, .08), (.72, .08), (.72, 0)], BRA_, 16 if w.low else 32) for y in (.17, 2.26)]
W.kind('coil', _coil, far=200, near=24)
def _post2(w): # a lamp with two shades, on a foot like a clock's
    w.lathe((0, 0, 0), [(.42, 0), (.42, .08), (.18, .22), (.10, .4), (.08, 3.0), (.14, 3.08), (.05, 3.5), (0, 3.6)], IRONG, 10 if w.low else 20); w.pipe([(-1.0, 3.05, 0), (-.7, 3.4, 0), (0, 3.2, 0), (.7, 3.4, 0), (1.0, 3.05, 0)], .045, BRA_, 6)
    for s in (-1, 1): w.lathe((s * 1.0, 2.70, 0), [(.40, 0), (.36, .08), (.14, .26), (.03, .34)], IRONG, 10 if w.low else 22); w.dome((s * 1.0, 2.72, 0), .17, -.14, LITW, 8 if w.low else 14, 4)
W.kind('post2', _post2, far=260, near=24)
def _stall(c):
    def f(w):
        w.box((0, 0, 0), (3.2, .95, 1.1), WALN, bevel=.04); w.box((0, .95, .05), (3.4, .08, 1.3), PLK, bevel=.02); [w.box((x, 0, z), (.1, 2.7 if z < 0 else 2.3, .1), BRA_, bevel=.01) for x in (-1.6, 1.6) for z in (-.6, .75)]
        for i in range(8): x0, x1 = -1.8 + i * .45, -1.35 + i * .45; m = CLOTH(c if i % 2 else '#f2e8d2'); P = [(x0, 2.25, 1.25), (x1, 2.25, 1.25), (x1, 2.85, -.75), (x0, 2.85, -.75)]; w.quad(*P, m); w.quad(*P[::-1], m); Q = [(x0, 1.98, 1.27), (x1, 1.98, 1.27), (x1, 2.25, 1.25), (x0, 2.25, 1.25)]; w.quad(*Q, m); w.quad(*Q[::-1], m)
        q = np.random.RandomState(ord(c[1])); [w.lathe((x, 1.03, z), [(r, 0), (r * 1.1, r), (r * .8, r * 1.7), (0, r * 1.9)], M('plain', q.choice(['#e8b93f', '#d9644a', '#e9dcc0', '#7fae9a']), 1), 7 if w.low else 14) for x in np.linspace(-1.3, 1.3, 5 if w.low else 9) for z, r in ((-.15, .13), (.32, .11))]
    return f
W.kind('stall0', _stall('#c8503a'), far=220, near=24); W.kind('stall1', _stall('#3f8a7c'), far=220, near=24)
SIZE = dict(case=(1.1, 3.2, .66), workb=(2.7, 1., 1.05), rack=(5.2, 2.3, 1.1), barrel=(.9, 1.28, .9), coil=(2.2, 2.3, 2.2), post2=(.3, 3.4, .3), stall=(3.3, 2.6, 1.3))
def stand(k, x, y, z, a=0, s=1.):
    W.put(k, x, y, z, a, s); w_, h_, d_ = SIZE[k if k == 'post2' else k.rstrip('012')]
    with W.set(show=False): box((x, y, z), (w_ * s, h_ * s, d_ * s), IRONG, a=a, bevel=0)
    if k == 'post2': W.light(x, y + 2.4, z, '#ffcf96', 5., 13.)
def inlay(x, y, z, r, hands=(20, 140)): # a dial let into the boards: brass, flat enough to walk over
    with W.set(solid=False):
        [W.lathe((x, y - .02, z), [(a + b, 0), (a + b, .032), (a, .032), (a, 0)], m, 64) for a, b, m in ((r, .22, BRA_), (r * .78, .10, BRA_), (r * .20, .10, BRA_))]; W.lathe((x, y - .02, z), [(r * .20, .030), (0, .030)], IRONG, 40)
        for i in range(12): q = i * pi / 6; L = r * (.17 if i % 3 else .19); box((x + sin(q) * r * .89, y - .02, z + cos(q) * r * .89), ((.22 if i % 3 else .5) * r / 7, .034, L), BRA_ if i % 3 else IRONG, a=math.degrees(q), bevel=0)
        for h, L, w_ in ((hands[0], .5, .5), (hands[1], .70, .3)): q = math.radians(h); W.quad(*[(x + sin(q) * u * r + cos(q) * v * r * .06, y + .014, z + cos(q) * u * r - sin(q) * v * r * .06) for u, v in ((0, w_), (L, w_ * .3), (L, -w_ * .3), (0, -w_))][::-1], IRONG)
def carpet(x, y, z, w_, l_, c='#a83a2e', c2='#e2b25a'):
    with W.set(solid=False): box((x, y, z), (w_, .025, l_), CLOTH(c2), bevel=0); box((x, y + .004, z), (w_ - .5, .026, l_ - .5), CLOTH(c), bevel=0); box((x, y + .006, z), (w_ - 1.3, .027, l_ - 1.3), CLOTH('#2f5a52'), bevel=0); box((x, y + .008, z), (w_ - 1.5, .028, l_ - 1.5), CLOTH(c), bevel=0)
# ---- the lift
inlay(-30, 60, -3, 6.4); [stand(f'case{i % 3}', -21.5 + i * 1.75, 60, -14.9) for i in range(6)]; stand('workb', -39.4, 60, -14.6); stand('workb', -43.2, 60, -12.4, 60); stand('rack', -44.9, 60, -3.2, 90); stand('coil', -43.6, 60, 11.6, 12)
[stand('post2', x, 60, z, a) for x, z, a in ((-36.6, 7, 20), (-17.4, -5.6, -30), (-15.6, 10.6, 0), (4.4, -11.6, 10))]; stand('coil', 12, 60, 1.6, -20); [stand(f'barrel{i % 3}', x, 60, z) for i, (x, z) in enumerate(((12.7, -14.8), (11.7, -14.9), (12.9, -13.8), (-33.4, 12.9), (-34.4, 13.)))]
stand('rack', 7.6, 69.2, 26.4, 90); stand('case2', -12.6, 69.2, 26, 90); stand('coil', -11.4, 69.2, 34.4)
# ---- the landing and the end of the tube
[stand(f'case{i}', -9.2, 60, 45.4 + i * 1.6, 90) for i in range(3)]; stand('workb', 12.4, 60, 42, -90); stand('barrel1', 13.2, 60, 44.6); stand('post2', -8.6, 60, 40, 45); stand('rack', -9.1, 60, 109, 90)
# ---- the village
inlay(8, 60, 177, 7.6, (75, -30)); carpet(-11, 60, 178.6, 13, 14); stand('stall0', -13, 60, 157.8); stand('stall1', -8.6, 60, 157.8); stand('stall0', 27, 60, 158.2); [stand('post2', x, 60, z, a) for x, z, a in ((-3.4, 167.4, 0), (18, 185.4, 30), (-20.6, 178.4, 80), (25.4, 173.4, 90), (0, 158.2, 0))]
stand('rack', 32.9, 60, 176.4 - 4.6 + 12, 90); stand('coil', -28.4, 60, 186.2 - 5.6); [stand(f'case{i % 3}', x, 60, z, a) for i, (x, z, a) in enumerate(((5.6, 195.3, 180), (6.9, 195.3, 180), (33.2, 162.6, -90), (33.2, 161.2, -90)))]; [stand(f'barrel{i % 3}', x, 60, z) for i, (x, z) in enumerate(((-17.6, 194.6), (-16.6, 195.), (-16.9, 193.8), (13.6, 195.2), (-5.6, 195.2)))]; stand('workb', -14.2, 60, 193.4, 180)
stand('barrel0', 14.2, 76.8, 210.8); stand('barrel1', 15.1, 76.8, 211.4); stand('rack', 32., 76.8, 208.4, 90)
# ---- the line (his barrels, in a row), the school, the store
[stand(f'barrel{i % 3}', 39.1, LY, 313 - 57 - i * 1.02 + 2.) for i in range(3)]; [stand(f'case{i % 3}', 39.5, LY, 361 + i * 1.9, -90) for i in range(5)]; stand('workb', 38.8, LY, 379, -90); stand('post2', 9.4, LY, 361.4, 20); stand('post2', 36.4, LY, 392, -30); carpet(23, LY, 389.6, 12, 5.4); stand('rack', 7.3, LY, 385.6, 90)
stand('workb', -7.8, LY, 409.6, 90); stand('workb', 38.4, LY, 474, 180); stand('post2', 16, LY, 410.4); stand('post2', 16, LY, 452); stand('coil', 38, LY, 418 + 17.6)
# ---- before the plates, and her own room
stand('rack', -11.9, FY, 728.6, 90); stand('post2', 10.8, FY, 727.2, 30); stand('post2', -7, FY, 726.6, 0); stand('barrel2', 11.9, FY, 733.6); stand('barrel0', 12., FY, 732.5)
carpet(0, BY, BZ + 14, 13, 15); [stand(f'case{(i + (s > 0)) % 3}', s * 15.5, BY, BZ + 3 + i * 1.7, -s * 90) for s in (-1, 1) for i in range(6)]; [stand('workb', s * 15.1, BY, BZ + 16.6, -s * 90) for s in (-1, 1)]; [stand('rack', s * 15.1, BY, BZ + 22.4, 90) for s in (-1, 1)]; [stand('post2', s * 8.6, BY, BZ + 22.6, s * 15) for s in (-1, 1)]; [stand(f'case{i % 3}', x, BY, BZ + 29.4, 180) for i, x in enumerate((-10.6, -8.9, 9.2, 10.9))]
# brass pipes as thick as a door along the whole hall
with W.set(solid=False):
    for x, y, r in ((-99, 52, 1.5), (-99, 56.4, .9), (103, 84, 1.5), (103, 88.4, .9), (-97, 128, 1.2), (101, 150, 1.2)): W.pipe([(x, y, Z0 + 2), (x, y, Z1 - 2)], r, BRA_, 12); [W.lathe((x, y, z - .3), [(r, 0), (r * 1.35, 0), (r * 1.35, .6), (r, .6)], IRONG, 14, R=rot(x=90)) for z in np.arange(Z0 + 22, Z1, 44)]
