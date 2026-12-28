# The houses that come down: three kinds, a lamp behind every window, a bit of garden still hanging on below. 0, 0, 0: the middle of the floor. White walls and roofs, each gets its color where it is drawn
def house_(w_, h_, d_, n_, tower=0, porch=0, dark=0):
    WALL, ROOF, TRIM, WIN, SOIL, GRASS, DOOR, STONE, LEAF, WOOD = M('plaster', '#e8dcc4', 1.6, wear=.2), M('tiles', '#c4623f', 1.4), M('paintwood', '#f3ead6', 1.), M('panel', '#141d2c', 1.) if dark else M('plain', '#ffb648', 1., 3.2), M('soil', '#6b4e35', 1.5), M('grass', '#7f9a4e', 1.5), M('paintwood', '#2f6f86', 1.), M('ashlar', '#a89a86', 1.4), M('grass', '#5f8a3c', 1.2), M('paintwood', '#6a452c', 1.)
    def f(w):
        lo = w.low; w.box((0, 0, 0), (w_, h_, d_), WALL, bevel=0 if lo else .04); r = w_ * .42; e = .35
        for s in (-1, 1): w.quad((s * (w_ / 2 + e), h_ - .12, d_ / 2 + e), (s * (w_ / 2 + e), h_ - .12, -d_ / 2 - e), (0, h_ + r, -d_ / 2 - e), (0, h_ + r, d_ / 2 + e), ROOF) if s > 0 else w.quad((s * (w_ / 2 + e), h_ - .12, -d_ / 2 - e), (s * (w_ / 2 + e), h_ - .12, d_ / 2 + e), (0, h_ + r, d_ / 2 + e), (0, h_ + r, -d_ / 2 - e), ROOF)
        for s in (-1, 1): w.mesh([(-w_ / 2, h_, s * d_ / 2), (w_ / 2, h_, s * d_ / 2), (0, h_ + r - .05, s * d_ / 2)], [[0, 1, 2] if s > 0 else [0, 2, 1]], [(-w_ / 2, h_), (w_ / 2, h_), (0, h_ + r)], WALL)
        w.box((w_ * .24, h_ + .1, -d_ * .2), (.7, r + .6, .6), WALL, bevel=0)
        for j in range(n_):         # windows, on all four sides
            y = .95 + j * 2.5
            for s in (-1, 1):
                for x in ((-w_ * .27, w_ * .27) if w_ > 4 else (0,)):
                    if j or s < 0 or x: w.box((x, y, s * (d_ / 2 + .01)), (.95, 1.2, .05), WIN, bevel=0)
                    if j or s < 0 or x: w.box((x, y - .1, s * (d_ / 2 + .08)), (1.2, .1, .22), TRIM, bevel=0); [w.box((x + q * .74, y, s * (d_ / 2 + .04)), (.36, 1.2, .06), DOOR, bevel=0) for q in (-1, 1)]
                w.box((s * (w_ / 2 + .01), y, 0), (.05, 1.2, .95), WIN, bevel=0); w.box((s * (w_ / 2 + .08), y - .1, 0), (.22, .1, 1.2), TRIM, bevel=0); [w.box((s * (w_ / 2 + .04), y, q * .74), (.06, 1.2, .36), DOOR, bevel=0) for q in (-1, 1)]
            w.box((0, y + 1.42, 0), (w_ + .12, .16, d_ + .12), TRIM, bevel=0)
        w.box((0, 0, 0), (w_ + .22, .55, d_ + .22), STONE, bevel=0); w.box((w_ * .24, h_ + r + .62, -d_ * .2), (.95, .16, .85), STONE, bevel=0)
        w.box((0, 0, d_ / 2 + .03), (1.05, 2.05, .08), DOOR, bevel=0)
        if porch: w.box((0, 2.3, d_ / 2 + .7), (2.2, .1, 1.5), ROOF, bevel=0); [w.box((s * .95, 0, d_ / 2 + 1.3), (.12, 2.3, .12), TRIM, bevel=0) for s in (-1, 1)]
        if tower: w.lathe((-w_ / 2, 0, d_ / 2), [(1.15, 0), (1.15, h_ + 1.6)], WALL, 7 if lo else 16); w.lathe((-w_ / 2, h_ + 1.55, d_ / 2), [(1.5, 0), (0, 2.4)], ROOF, 7 if lo else 16); [w.box((-w_ / 2 + math.sin(a) * 1.13, h_ + .1, d_ / 2 + math.cos(a) * 1.13), (.5, .9, .08), WIN, a=math.degrees(a), bevel=0) for a in (0, 1.57, 3.14, 4.71)]
        # what came up with it
        k = 9 if lo else 18; w.lathe((0, 0, 0), [(0, -2.6), (w_ * .28, -1.9), (w_ * .55, -.9), (w_ * .74, -.18)], SOIL, k); w.lathe((0, 0, 0), [(w_ * .74, -.18), (w_ * .72, .0), (0, .0)], GRASS, k)
        g = w_ * .74; w.lathe((w_ * .62, 0, d_ * .30), [(.13, 0), (.10, 1.5)], WOOD, 5); w.lathe((w_ * .62, 1.3, d_ * .30), [(0, 0), (.95, .5), (1.05, 1.1), (.7, 1.8), (0, 2.1)], LEAF, 7 if lo else 12); w.box((-w_ * .12, 0, -d_ / 2 - .5), (w_ * .6, .75, .5), LEAF, bevel=0)      # its tree and its hedge
        if not lo: [w.box((s * w_ * .60, 0, z), (.07, .7, .07), TRIM, bevel=0) for s in (-1, 1) for z in (-1.2, -.4, .4, 1.2)]; w.pipe([(-.8, -1.6, .5), (-1.0, -2.6, .9), (-.7, -3.3, .8)], .04, SOIL, 4); w.pipe([(.9, -1.5, -.4), (1.2, -2.5, -.5), (1.0, -3.6, -.9)], .05, SOIL, 4)
    return f
for n_, a_ in (('homeA', (5.4, 4.8, 5.0, 2)), ('homeB', (4.2, 7.2, 4.6, 3, 0, 1)), ('homeC', (6.6, 4.9, 5.4, 2, 1))): kind(n_, house_(*a_), 110)
# the same with everybody asleep: no lamp behind any window
for n_, a_ in (('homeAn', (5.4, 4.8, 5.0, 2)), ('homeBn', (4.2, 7.2, 4.6, 3, 0, 1)), ('homeCn', (6.6, 4.9, 5.4, 2, 1))): kind(n_, house_(*a_, dark=1), 110)
