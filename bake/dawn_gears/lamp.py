# Mrs Plum's balloons: the same basket as in the night town (home_gear.py), yellow ones that carry and red ones that sink
def silk_(two):
    src = open(here + '/home_gear.py').read(); i = src.index('def balloon(w):'); env = dict(globals()); exec(compile(src[i:src.index("kind('balloon'", i)].replace("('#e5533d', '#f7ead0')", repr(two)), 'home_gear.py', 'exec'), env); return env['balloon']
kind('balloonY', silk_(('#ffc52e', '#fff0c0')), 60); kind('balloonR', silk_(('#d63a2c', '#f0a090')), 60)
def lamptug(w):
    """the ship's big crane tug that holds the lighthouse: 16 m long, in the ship's blue and white, lit from below by its own lamps. Its beam begins at 0, 0, 0"""
    lo = w.low; n = 10 if lo else 24; bv = lambda b: 0 if lo else b
    BLUE, WHITE_, HAZ, WIN, LIT, HOT, DARK_ = M('panel', '#3f6fd0', 2.2, .10, wear=.35, dirt=.15), M('panel', '#efe8d8', 1.8, .10, wear=.35, dirt=.15), M('panel', '#f2b233', 1.6, .14, wear=.4), M('plain', '#ffc76a', 1., 1.6), M('plain', '#bfe9ff', 1., 3.), M('plain', '#7fd8ff', 1., 1.8), M('panel', '#4a566e', 1.4, .08, wear=.4)
    w.box((0, .7, 0), (12.4, 1.7, 5.0), BLUE, bevel=bv(.4)); w.box((0, 1.35, 0), (12.6, .5, 5.2), WHITE_, bevel=bv(.12)); w.box((0, 2.4, 0), (11.2, .35, 4.2), DARK_, bevel=bv(.1))
    for s in (-1, 1):       # blunt nose and stern, then the engines at the four corners on their arms
        w.box((s * 6.5, .95, 0), (1.6, 1.1, 3.6), WHITE_, bevel=bv(.35))
        for q in (-1, 1):
            w.box((s * 4.4, 1.1, q * 3.0), (1.2, .5, 1.6), DARK_, bevel=bv(.1)); w.lathe((s * 4.4, .2, q * 4.2), [(.7, 0), (1.25, .15), (1.35, .8), (1.2, 1.7), (.8, 2.1), (0, 2.15)], HAZ, n); w.lathe((s * 4.4, .2, q * 4.2), [(0, .06), (1.0, .02)], HOT, n)
            w.box((s * 2.2, 1.1, q * 2.63), (.9, .4, .06), LIT, bevel=0)
    # wheelhouse with lit windows all round, funnel, crane drum over the beam
    w.box((3.4, 2.7, 0), (3.2, 2.1, 3.4), WHITE_, bevel=bv(.25)); w.box((3.4, 3.5, 0), (3.3, .8, 2.7), WIN, bevel=0); w.box((3.4, 3.5, 0), (2.5, .8, 3.5), WIN, bevel=0); w.box((3.4, 4.8, 0), (3.7, .25, 3.9), BLUE, bevel=bv(.08))
    if not lo: [w.box((3.4 + a, 3.45, b), (.14, .9, .14), WHITE_, bevel=0) for a in (-.6, .6) for b in (-1.74, 1.74)]; w.pipe([(3.0, 5.0, .8), (3.0, 6.6, .8)], .05, DARK_, 5)
    w.lathe((-3.6, 2.7, 0), [(.8, 0), (.75, 1.9), (.95, 1.95), (.95, 2.4), (.6, 2.4), (.6, 1.8)], HAZ, n)
    for q in (-1, 1): w.box((0, 2.7, q * 1.3), (1.5, 1.9, .35), HAZ, bevel=bv(.08))
    w.beam((0, 3.7, -1.2), (0, 3.7, 1.2), 1.3, 1.3, DARK_, bevel=bv(.3))
    # its belly: a ring where the beam comes out, struts, lamps
    w.lathe((0, 0, 0), [(1.2, .05), (1.9, 0), (2.1, .3), (2.1, .8)], HAZ, n); w.lathe((0, 0, 0), [(0, .3), (1.2, .28)], LIT, n)
    for s in (-1, 1): w.box((s * 3.6, .5, 0), (2.4, .25, 3.2), WHITE_, bevel=bv(.06)); [w.lathe((s * 3.6 + a, .44, b), [(0, 0), (.24, 0), (.3, .1)], LIT, 6 if lo else 12) for a in (-.8, .8) for b in (-1.1, 1.1)]
kind('lamptug', lamptug, 120)
def ring_(w, a0, a1, r0, r1, h0, h1, m, rise=0.):
    """a piece of a ring round 0, 0 (angles in degrees, 0 is +z): from a0 to a1, r0 out to r1, foot and top. rise: how much higher it is inside"""
    q = lambda a, r, h: (sin(a * pi / 180) * r, h, cos(a * pi / 180) * r)
    for c in ((q(a0, r1, h1), q(a1, r1, h1), q(a1, r0, h1 + rise), q(a0, r0, h1 + rise)), (q(a0, r0, h0 + rise), q(a1, r0, h0 + rise), q(a1, r1, h0), q(a0, r1, h0)), (q(a0, r1, h0), q(a1, r1, h0), q(a1, r1, h1), q(a0, r1, h1)), (q(a1, r1, h0), q(a1, r0, h0 + rise), q(a1, r0, h1 + rise), q(a1, r1, h1)), (q(a0, r0, h0 + rise), q(a0, r1, h0), q(a0, r1, h1), q(a0, r0, h1 + rise))): w.quad(*c, m)
def lampawning(w):
    """the awning on the lighthouse that throws him up: 28 degrees of a ring round 0, 0, from the wall (3.6) out to 7.2. Its outer edge is y 0"""
    RED, CREAM_, IRON2 = M('plain', '#e2452f', 1.), M('plain', '#fff2d8', 1.), M('plain', '#33524a', 1.); n = 8; d = 28 / n; q = lambda a, r, h: (sin(a * pi / 180) * r, h, cos(a * pi / 180) * r)
    for i in range(n):
        a = -14 + i * d; m = CREAM_ if i % 2 else RED
        for j in range(3): r0, r1, y0, y1 = 3.6 + j * 1.2, 4.8 + j * 1.2, .5 - j / 6 - (.05 if j else 0), .5 - (j + 1) / 6 - (.05 if j < 2 else 0); w.quad(q(a, r1, y1), q(a + d, r1, y1), q(a + d, r0, y0), q(a, r0, y0), m); w.quad(q(a, r0, y0 - .05), q(a + d, r0, y0 - .05), q(a + d, r1, y1 - .05), q(a, r1, y1 - .05), m)
        k = 1 if w.low else 5; E = [(a + d * u / k, -.34 - .14 * sin(pi * u / k)) for u in range(k + 1)]       # its scalloped edge
        for (a0, y0), (a1, y1) in zip(E, E[1:]): w.quad(q(a0, 7.2, y0), q(a1, 7.2, y1), q(a1, 7.2, 0), q(a0, 7.2, 0), m); w.quad(q(a1, 7.17, y1), q(a0, 7.17, y0), q(a0, 7.17, 0), q(a1, 7.17, 0), m)
    k = 4 if w.low else 7; w.pipe([q(-14 + 28 * i / 8, 7.18, .0) for i in range(9)], .06, IRON2, k)
    for s in (-13.8, 13.8): w.pipe([q(s, 3.7, .48), q(s, 7.18, .0)], .05, IRON2, k); w.pipe([q(s, 3.9, -1.7), q(s, 7.1, -.05)], .05, IRON2, k)
kind('lampawning', lampawning, 90)
def lampbasket(w):
    """the basket that goes up the lighthouse or round it: 28 degrees of a ring round 0, 0, from 4.12 out to 7.2. Its floor is y 0, a railing outside and at the end he goes towards (-14)"""
    OAK_, OAK2, WICK, GOLD = M('planks', '#c98f52', 1.2, wear=.2), M('planks', '#b07a44', 1.2, wear=.2), M('plain', '#ffc52e', 1.), M('plain', '#d9a03c', 1.); q = lambda a, r, h: (sin(a * pi / 180) * r, h, cos(a * pi / 180) * r); n = 7; d = 28 / n; k = 4 if w.low else 7
    for i in range(n): ring_(w, -14 + i * d + .1, -14 + (i + 1) * d - .1, 4.12, 7.18, -.14, 0, OAK2 if i % 2 else OAK_)
    for i in range(n): ring_(w, -14 + i * d, -14 + (i + 1) * d, 7.08, 7.22, -.3, .34, WICK); ring_(w, -14 + i * d, -14 + (i + 1) * d, 4.12, 4.3, -.3, -.14, WICK)
    for s in (-1, 1): ring_(w, s * 13.4 - .6, s * 13.4 + .6, 4.12, 7.1, -.3, -.13, WICK)
    w.pipe([q(-14 + 28 * i / 8, 7.15, .78) for i in range(9)], .055, GOLD, k); [w.pipe([q(-14 + 28 * i / 6, 7.15, .3), q(-14 + 28 * i / 6, 7.15, .78)], .035, GOLD, k) for i in range(7)]
    w.pipe([q(-13.8, 7.15, .55), q(-13.8, 4.3, .55), q(-13.8, 4.3, 0)], .055, GOLD, k); w.pipe([q(-13.8, 7.1, .28), q(-13.8, 4.3, .28)], .03, GOLD, k); [w.pipe([q(-13.8, r, 0), q(-13.8, r, .55)], .035, GOLD, k) for r in (5.2, 6.2)]
    for s in (-11, 11):       # where the ropes hold it: a yoke from inside to outside
        for r in (4.5, 6.9): w.pipe([q(s, r, 0), q(s, r, .42)], .05, GOLD, k); w.dome(q(s, r, .4), .1, .1, GOLD, 8, 4)
kind('lampbasket', lampbasket, 90)
