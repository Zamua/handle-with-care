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
