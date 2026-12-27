# What the people of the side stories have around them (src/places/city/people.js): the beach in the south, the ramp at the canal, a small stage, a house on a roof, and a few stalls
SAND_, CLOTHS = M('sand', '#cfae82', 4.), ['#ff6a5a', '#2fb0a6', '#ffc53a', '#5a86e0', '#ff8fb8']
def stallP(w):      # the market's cart under another name, so that nobody else is put behind it, with cups, bowls and a pot instead of fruit
    stallC(w, False); q = np.random.RandomState(8); n = 7 if w.low else 14
    w.lathe((-.8, 1.14, .1), [(0, 0), (.27, 0), (.30, .05), (.30, .36), (.33, .38), (.33, .41), (.05, .47), (.05, .52), (0, .53)], CHROME, n)
    if not w.low:
        for i in range(8): x, z = -.2 + (i % 4) * .36, .1 + (i // 4) * .38; w.lathe((x, 1.14, z), [(0, 0), (.07, 0), (.13, .11), (.12, .11), (.10, .07), (0, .07)], M('plain', q.choice(['#ffffff', '#5fb8c8', '#ff9a6a', '#ffd23a']), 1), 10)
        for i in range(6): w.lathe((-.3 + (i % 3) * .30, 1.14 + (i // 3) * .11, -.38), [(0, 0), (.06, 0), (.075, .11), (0, .11)], M('plain', '#fff4e0', 1), 8)
W.kind('stallP', stallP, 110, 20)
def parasolP(w):    # a parasol and a lounger beside it that looks to +z
    n = 8 if w.low else 16; w.lathe((0, 0, 0), [(.03, -.3), (.03, 2.25)], CHROME, 5)
    for i in range(n): a, b = i / n * 2 * pi, (i + 1) / n * 2 * pi; c = M('cloth', '#ffffff', 2.) if i // (n // 8) % 2 else M('cloth', '#ff7a62', 2.); P = [(0, 2.45, 0), (sin(a) * 1.5, 2.0, cos(a) * 1.5), (sin(b) * 1.5, 2.0, cos(b) * 1.5)]; w.mesh(P, [[0, 1, 2], [0, 2, 1]], [(0, 0), (0, 1), (1, 1)], c)
    if not w.low: w.box((1.3, .24, .2), (.66, .07, 1.5), DECKW, bevel=.015); w.box((1.3, .22, -.78), (.66, .07, .85), DECKW, R=rot(42), bevel=.015); [w.box((1.3 + x, -.05, z), (.06, .3, .06), DARK, bevel=0) for x in (-.27, .27) for z in (-.5, .8)]
W.kind('parasolP', parasolP, 130, 18)
def stall_p(x, y, z, a, tint, lamp='#ffc070'):
    W.put('stallP', x, y, z, a, 1.15, tint); s, c = math.sin(math.radians(a)), math.cos(math.radians(a)); W.light(x + s, y + 2.1, z + c, lamp, 1.3)
    with W.at(x, y, z, a), W.set(show=False): W.box((0, 0, 0), (3, 1.4, 1.6), DARK, bevel=0)
def beach():
    """sand between the avenues' ends, from the last street to the walk by the sea"""
    q = np.random.RandomState(31); X = [-364.] + [t for x, w in AX for t in (x - w / 2, x + w / 2)] + [364.]; z0, z1 = AZ[-1][0] + AZ[-1][1] / 2, 364.
    for x0, x1 in zip(X[::2], X[1::2]):
        if x1 - x0 < 6: continue
        edge = lambda A, B: np.clip(np.minimum(np.minimum(A - x0, x1 - A), np.minimum(B - z0, z1 - B)) / 6, 0, 1); hill = lambda A, B: Y - .02 + edge(A, B) * (.10 + .22 * (np.sin(A * .21 + B * .13) * np.sin(B * .17 - A * .05) + 1))
        W.grid(x0 - .1, x1 + .1, z0 - .1, z1 + .1, 5., hill, SAND_); at = lambda a, b: float(hill(np.array([a]), np.array([b]))[0])
        for k, a in enumerate(np.arange(x0 + 9, x1 - 7, 13)):
            b = 350 - (k % 2) * 11 + q.uniform(-2, 2)
            if min(math.hypot(a - u, b - v) for u, v in ((-30, 342), (18, 321), (60, 352), (215, 340))) < 7: continue
            W.put('parasolP', a, at(a, b), b, q.uniform(-14, 14), 1., q.choice(['#ffffff', '#ffe2b8', '#c8ecff', '#ffd0dc']))
    # where Mr Reed and the waiter sit
    for a, b in ((215, 340), (60, 352)): W.put('parasolP', a - 1.3, Y + .1, b, 0)
def bits():
    # the stage by the sea
    with W.at(-30, Y, 342, 0):
        W.box((0, 0, 0), (6.4, .55, 4.4), M('paintwood', '#7a3f8f', 1.3, wear=.2), top=DECKW, bevel=.04); W.box((0, .1, 2.24), (6.0, .10, .06), neon('gold', .4), bevel=0, solid=False); W.box((0, 0, 2.6), (1.6, .28, .7), DECKW, bevel=.02)
        [W.box((s * 3.0, .55, -1.9), (.16, 3.4, .16), DARK, bevel=0) for s in (-1, 1)]; W.box((0, 3.8, -1.9), (6.4, .16, .16), DARK, bevel=0); W.box((0, .55, -1.98), (6.0, 3.25, .05), DARK, bevel=0, solid=False); [W.quad((x0, .55, -1.95), (x0 + .75, .55, -1.8), (x0 + .75, 3.8, -1.8), (x0, 3.8, -1.95), M('cloth', '#c23a5a', 2.), solid=False) or W.quad((x0 + .75, .55, -1.95), (x0, .55, -1.8), (x0, 3.8, -1.8), (x0 + .75, 3.8, -1.95), M('cloth', '#a02c4a', 2.), solid=False) for x0 in np.arange(-3, 2.9, .75)]
    # Rudi's ramp: from an aisle of the market over the pavement and the cars up to the canal's rail. Its slope is gentle, because the board sinks into a steeper one at full speed
    with W.at(103.25, Y, 78, 0):
        L, H = 19.2, 3.2; m = M('planks', '#c99c6c', 1.6, wear=.4); h = lambda t: .16 + (H - .16) * t / L; w = 1.9
        W.quad((-w, .10, -.2), (-w, H, L), (w, H, L), (w, .10, -.2), m); W.quad((w, -.05, 0), (w, H - .2, L), (-w, H - .2, L), (-w, -.05, 0), m); W.quad((-w, H - .2, L), (w, H - .2, L), (w, H, L), (-w, H, L), m)
        for s in (-1, 1):
            W.quad(*((s * w, -.05, 0), (s * w, H - .2, L), (s * w, H, L), (s * w, .13, 0))[::-s], m); W.pipe([(s * w, h(t) + .05, t) for t in (0, L)], .05, neon('red', .3), 5, solid=False)
            for t in (5.2, 9.2, 14.4, 18.6): W.beam((s * (w - .15), -.2, t), (s * (w - .15), h(t) - .15, t), .16, .16, DARK, bevel=0)
            [W.beam((s * (w - .15), .1, a_), (s * (w - .15), h(b_) - .25, b_), .08, .08, DARK, bevel=0, solid=False) for a_, b_ in ((5.2, 9.2), (14.4, 18.6))]
    # the Pickles' new house, on the roof of the tower
    with W.at(176, 52, 20, -60):
        c = M('paintwood', '#f0a72e', 1.3, wear=.1); W.box((0, 0, 0), (4.2, 2.6, 3.4), c, bevel=.04); W.mesh([(-2.5, 2.5, 2.1), (2.5, 2.5, 2.1), (-2.5, 2.5, -2.1), (2.5, 2.5, -2.1), (-2.5, 4.1, 0), (2.5, 4.1, 0)], [[0, 1, 5], [0, 5, 4], [3, 2, 4], [3, 4, 5], [2, 0, 4], [1, 3, 5]], [(0, 0), (5, 0), (0, 0), (5, 0), (0, 2.6), (5, 2.6)], M('tiles', '#d2553f', 2.)); W.box((1.2, 3.0, -.8), (.5, 1.5, .5), M('brick', '#ffffff', 1.4), bevel=.02)
        W.box((-.9, 0, 1.72), (1.0, 2.05, .08), M('paintwood', '#2f8f8a', 1.3), bevel=.02); W.lathe((-.52, 1.0, 1.80), [(0, 0), (.05, .02), (0, .06)], M('steel', '#e0a94a', 1.), 8, R=rot(90)); W.box((-.9, 0, 2.1), (1.2, .10, .6), M('cloth', '#b04a4a', 1.), bevel=0); W.quad((.35, .9, 1.74), (1.6, .9, 1.74), (1.6, 1.8, 1.74), (.35, 1.8, 1.74), M('plain', '#ffdf9e', 1, .5)); W.box((.97, .8, 1.76), (1.45, .08, .14), WHT, bevel=0); W.put('plantC', 1.6, 0, 2.3, 0, .5)
    stall_p(205, Y + .16, 124.5, 180, '#ffd9b0'); stall_p(161, Y + .16, -14.2, 0, '#ffc4d4', '#ffb0d0'); stall_p(18, Y + .1, 322, 180, '#c8f0ff'); stall_p(262, Y + .16, -262, 270, '#ffffff')
    sign('noodle', 205, Y + 3.85, 124.4, 180, 2.4, .6); sign('soup', 261.9, Y + 3.85, -262, 270, 2.4, .6); sign('tea', 163.0, Y + 1.75, -14.2, 0, .55, 2.2)
    W.box((-160.2, 23.4, 39.4), (.9, .5, .7), M('planks', '#b98a5c', 1.1), bevel=.02)
AFTER += [beach, bits]
def clear_():       # nothing of the pavement stands in the ramp
    for d in W.kinds.values(): d['at'] = [q for q in d['at'] if not (abs(q[1][0] - 103.25) < 2.6 and 77 < q[1][2] < 98)]
AFTER.append(clear_)
