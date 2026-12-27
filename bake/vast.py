"""The rest of Pell Quay: three streets up the hill, the harbor front below. First rough version, for its size and its ways."""
q = np.random.RandomState(77); W.show = True
VAST_TAKEN = [(-101, 14, 20), (-101, 45, 20), (-105, -10, 18), *[(p_.x, p_.y, 17.5) for L_, _, _ in ROUND for l_ in [__import__('shapely.geometry').geometry.LineString(L_)] for p_ in [l_.interpolate(u_) for u_ in np.arange(0, l_.length, 10)]], (-40, 50, 34), (-40, 5, 34)]
COLS = [CREAM, CORAL, SKYB, BUTTER, WHITE, MINT, ROSE, CREAM]; ROOFS = ['hip', 'dome', 'flat', 'hip', 'barrel', 'flat']
def street(x0, x1, z0, z1, y, m=SETTS):
    W.slab([(x0, z1), (x1, z1), (x1, z0), (x0, z0)], y - 1.4, y, m)
    for x in (x0 + .6, x1 - .6): W.box((x, y - .3, (z0 + z1) / 2), (1.2, .46, z1 - z0), CONC, bevel=.06)
def hold(x, z0, z1, y0, y1):
    """a wall that holds the street above"""
    W.box((x, y0 - 1.5, (z0 + z1) / 2), (1., y1 - y0 + 1.5, z1 - z0), M('ashlar', '#d3c0a0', 2.2), bevel=.05); W.box((x, y1, (z0 + z1) / 2), (.7, .95, z1 - z0), plaster(CREAM), bevel=.06); W.box((x, y1 + .95, (z0 + z1) / 2), (.95, .12, z1 - z0), CONC)
def row(x, y, a, z0, z1, gaps, fine, seed):
    z = z0; k = seed
    while z < z1 - 6:
        w = q.uniform(8.4, 11.4); c = z + w / 2; k += 1
        g = [b for b in gaps if abs(c - b[0]) < w / 2 + b[1]]
        if g: z = g[0][0] + g[0][1] + .1; gaps = [b for b in gaps if b not in g]; continue
        W.low = not fine(c); house(x, y, c, a + q.uniform(-1.5, 1.5), w - .5, 8, q.choice([4.8, 6.2, 7.6, 9.2]), COLS[k * 5 % 8], ROOFS[k * 7 % 6], None, 'shop' if k % 3 else 'door', 300 + k, foot=4.); W.low = False; z += w + (q.uniform(.6, 2.2) if k % 3 == 0 else 0)
up = lambda x, y, z, w, rise, n, run: steps(x, y, z, -90, w, rise, n, run)
# the first street: over the roofs of the lane
street(-106.8, -95.2, -30, 60, 17.); hold(-95.4, -30, -22.6, 11., 17.); hold(-95.4, -18.4, 14.6, 11., 17.); hold(-95.4, 24.4, 60, 8., 17.); W.plain_roofs = True; row(-111.2, 17., 90, -30, 60, [(34, 3.2), (-6, 3.2)], lambda z: True, 1); W.plain_roofs = False
up(-83.2, 8., 19.5, 9.4, 9., 24, .51)
for s in (-1, 1):       # low walls that climb with the stairs
    for i in range(6): x = -84.2 - i * 2.05; t = 8. + 1.5 * (i + 1); W.box((x, 4, 19.5 + s * 5.0), (2.05, t - 4 + .55, .7), M('ashlar', '#d3c0a0', 2.2), bevel=.05); W.box((x, t + .55, 19.5 + s * 5.0), (2.1, .14, .9), CONC, bevel=.03)
    lamp(-83.4, 8., 19.5 + s * 5.9, 90, 3.6) if s < 0 else None; planter(-82.2, 8., 19.5 + s * 5.4, 1.1)
    for z_ in (0, 1, 2): W.box((-96.2, 17. , 19.5 + s * (5.9 + z_ * .0)), (.9, 1.7, .9), CONC, bevel=.06) if z_ == 0 else None
[span((-84.2, 11.6, 19.5 + s * 5), (-95.6, 20.4, 19.5 + s * 5), .5, 'bulb', 14) for s in (-1, 1)]
for i, c in enumerate(('#f2b233', '#e5533d', '#f2b233', '#3f8f94')): W.box((-95.6, 19.4 + .0, 16.4 + i * 2.1), (.06, 1.5, 1.2), M('cloth', c, 1.), bevel=0)
W.box((-95.6, 21., 19.5), (.14, .14, 9.8), WOODD, bevel=0); [W.cyl((-95.6, 17., 19.5 + s * 4.9), .1, 4.2, WOODD, 8) for s in (-1, 1)]
# the way on: a gate of flags, a bridge of planks to the last roof of the lane, and on that roof another gate where the market lies below
W.box((-95.4, 9.5, -20.5), (1., 7.5, 4.3), M('ashlar', '#d3c0a0', 2.2), bevel=.05); W.box((-93.3, 16.72, -20.5), (4.6, .22, 3.2), WOOD, bevel=.02); [W.box((-94.9 + i * .8, 16.93, -20.5), (.74, .07, 3.4), WOODD if i % 3 else WOOD, bevel=.015) for i in range(5)]
[W.beam((-95., 14.2, -20.5 + s), (-92.2, 16.7, -20.5 + s), .2, .2, WOODD) for s in (-1.2, 1.2)]
def gate(x, y, z, a, w=3.6):
    with W.at(x, y, z, a):
        [W.cyl((s * w / 2, 0, 0), .09, 4., WOODD, 8) for s in (-1, 1)]; W.box((0, 3.8, 0), (w + .5, .14, .14), WOODD, bevel=0)
        for i in range(4): W.box((-w * .36 + i * w * .24, 2.7 - .15 * (i % 2), 0), (w * .2, 1.1 + .15 * (i % 2), .05), M('cloth', ('#f2b233', '#e5533d', '#f2b233', '#3f8f94')[i], 1.), bevel=0)
gate(-95.7, 17., -20.5, 90); gate(-85.6, 16.4, -24.2, 0)
[span((-95.7, 20.6, z), (-85.6, 19.8, -24.2), .5, 'bulb', 12) for z in (-22.2, -18.8)]
# life on the first street
for i, z in enumerate((-24, -14, 4, 16, 26, 44, 54)): (planter if i % 2 else lamp)(-96.6, 17.1, z, *(() if i % 2 else (90, 4.)))
for z in (6, 47): palm(-97.3, 17., z, 6.5, .1, int(z) + 3)
Y0 = Y; Y = 17.; stall(-103.6, 8.5, 90, '#e2a33a', ['#7fc04f', '#f29a3a']); stall(-103.6, 24, 90, '#3f8f94', ['#e5533d', '#f4d34a']); stall(-103.6, -16, 90, '#e5533d', ['#f29a3a', '#e8e0cf']); Y = Y0
washing_ = [((-107, 23.6, 2), (-95.4, 22.4, 3)), ((-107, 23.4, 20), (-95.4, 22.6, 21)), ((-83.4, 14.8, 12.6), (-67.2, 14.2, 11.6))]
for i, (a, b) in enumerate(washing_): span(a, b, .6, 'bulb', 14)
# over the lane: the big crane that let the containers down
YL = M('paintwood', '#f0ad2c', 1.6, wear=.3)
for sx in (-1, 1):
    for sz in (-1, 1): W.beam((-93.2 + sx * 1.1, 12, -7.6 + sz * 1.1), (-93.2 + sx * 1.1, 28, -7.6 + sz * 1.1), .28, .28, YL)
for k in range(7):
    for a, b in (((-1.1, -1.1), (1.1, -1.1)), ((1.1, -1.1), (1.1, 1.1)), ((1.1, 1.1), (-1.1, 1.1)), ((-1.1, 1.1), (-1.1, -1.1))): W.beam((-93.2 + a[0], 13 + k * 2.1, -7.6 + a[1]), (-93.2 + b[0], 15.1 + k * 2.1, -7.6 + b[1]), .14, .14, YL)
for y, z in ((26.6, -.8), (26.6, .8), (28., 0)): W.beam((-97, y, -7.6 + z), (-71, y, -7.6 + z), .22, .22, YL)
for i in range(13): [W.beam((-97 + i * 2, 26.6, -7.6 + z), (-96 + i * 2, 28, -7.6), .1, .1, YL) or W.beam((-96 + i * 2, 28, -7.6), (-95 + i * 2, 26.6, -7.6 + z), .1, .1, YL) for z in (-.8, .8)]
W.box((-93.2, 23.6, -6), (1.8, 2., 1.6), M('paintwood', '#3f6f7f', 1.4), bevel=.08); W.box((-96.4, 24.9, -7.6), (1.6, 1.7, 2.), CONC, bevel=.06)
[W.pipe([(-75 + s, 26.6, -7.6), (-75 + s, 23.4, -7.6)], .05, IRON, 5) for s in (-1.4, 1.4)]; container(-75, 20.9, -7.6, 90, '#d94a35', 6., 2.5, True)
for f_ in ('vast_hill.py', 'vast_front.py'): exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f_)).read(), f_, 'exec'))
