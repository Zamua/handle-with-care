# The lighthouse rock. The tower itself (own:lighthouse) was made one piece in dawn.py; here it gets what one needs to climb it, all in the same piece, as it stands on its rock: a stoop at the door, then platforms round its wall:
# plank stages, porches with a railing, and between them awnings that bounce him up and baskets on ropes that carry him (those two move, so they are drawn by the game: bake/dawn_gears/lamp.py). Pieces of their own: lamp_on and lamp_off (the lamp, lit or not), lamp_deck (the ship's clamp with the last bolt).
# What is solid about it is built from the same numbers in src/places/dawn/lamp.js. Angles: 0 is south (+z), 90 east (+x), heights over the rock
def lamp_part():
    sin, cos, rad_ = math.sin, math.cos, math.radians; X, Y0, Z = 78., 6.2, 63.5; IN = 'own:lighthouse'; H_ = lambda h: Y0 + h
    BRASS_, IRON_, YELLOW = M('plain', '#d9a03c', 1.6), M('panel', '#33524a', 2.6, wear=.35, dirt=.15), M('panel', '#f2b233', 2.6, wear=.4, dirt=.12)
    PLANK, PLANK2, POST_, CREAM = M('planks', '#c08a56', 1.8, wear=.25), M('planks', '#a87444', 1.8, wear=.3), M('planks', '#7d5636', 1.8, wear=.2), M('panel', '#f2ead8', 2.2, wear=.3, dirt=.12)
    wall_ = lambda h: 4.2 - h * .068                    # how thick the tower is
    P_ = lambda a, r, h: (X + sin(rad_(a)) * r, H_(h), Z + cos(rad_(a)) * r)
    # the way up, one after the other, always the same way round: [what, angle of its middle, height of its top, half its width in degrees, more]. stage, porch: they stand still. awning: throws him up. lift: goes up to the height behind it. gondola: goes round to the angle behind it
    WAY = [['stage', 141, 2.3, 15], ['stage', 104, 3.6, 15], ['stage', 67, 4.9, 15], ['lift', 28, 4.9, 14, 10.4], ['porch', -14, 10.6, 19], ['awning', -54, 11.3, 14], ['porch', -95, 14.2, 16], ['gondola', -132, 14.4, 14, -167], ['porch', -207, 14.6, 18],
           ['awning', -246, 15.3, 14], ['stage', -286, 18.2, 14], ['stage', -321, 19.6, 14], ['lift', -357, 19.6, 14, 26.9], ['porch', -388, 27.2, 13]]
    R0, R1 = 3.0, 7.3                                   # from inside the wall out to their edge
    def out_of(pick, name=None):
        """pieces of the tower that go away (or become a piece of their own)"""
        for p in list(W.P):
            if p['group'] == IN and pick(p['v'].min(0), p['v'].max(0)):
                if name: p['group'] = 'own:' + name
                else: W.P[:] = [q for q in W.P if q is not p]
    # its foot reaches below the box of grab() in dawn.py: it goes up with it. The old steps go, the stoop below takes their place
    for p in list(W.P):
        lo, hi = p['v'].min(0), p['v'].max(0)
        if p['group'] == 'tower' and lo[0] > X - 6 and hi[0] < X + 6 and lo[2] > Z - 7 and hi[2] < Z + 6 and lo[1] > 5 and hi[1] < 9:
            if p['show'] and lo[1] < 5.3: p['group'] = IN; p['solid'] = False
            else: W.P[:] = [q for q in W.P if q is not p]
    # the stains on its wall caught light through the wall, as pale patches with a hard edge
    W.P[:] = [p for p in W.P if not (p['group'] == IN and p['layer'] == 28)]
    T = 27.2; out_of(lambda lo, hi: lo[1] > H_(T + 1.8) and hi[1] < H_(T + 4) and hi[1] - lo[1] > 1.2 and hi[0] - lo[0] < 1.8 and abs((lo[0] + hi[0]) / 2 - X) < .1 and abs((lo[2] + hi[2]) / 2 - Z) < .1, 'lamp_on')
    with W.set(solid=False):
        with W.set(group='own:lamp_off'): W.lathe((X, H_(T + 1.95), Z), [(.25, 0), (.55, .2), (.72, .55), (.76, .9), (.72, 1.25), (.55, 1.6), (.25, 1.8)], M('plain', '#5b5a55', 1, .02), 20)
        with W.set(group=IN):
            # the ground that came up with it: inside the rock once it is down
            W.lathe((X, H_(0), Z), [(0, -3.4), (1.7, -3.0), (3.4, -2.1), (4.7, -1.3), (5.4, -.98)], M('soil', '#8f6c4a', 1.5, .13), 28)
            # stones that stick out of it. The light was made while all this is inside the rock, so it brings a little of its own
            for i in range(22): a = i * 137.5 % 360; r = 1.0 + (i * .618 % 1) * 3.7; k = .28 + (i * .37 % 1) * .34; y = -3.4 + (r / 5.4) ** 1.6 * 2.35; W.lathe(P_(a, r, y - k * .5), [(0, -k * .55), (k * .8, -k * .25), (k, k * .3), (k * .6, k), (0, k * 1.1)], M('rock', '#c9ab88' if i % 3 else '#a08a78', 1.2, .15), 7)
            for i in range(9): a = i * 40 + 13; r = 1.4 + i % 3 * 1.1; W.pipe([P_(a, r, -2.3), P_(a + 6, r + .3, -3.4 - i % 2 * .5), P_(a - 4, r + .1, -4.3 - i % 3 * .4)], .05, M('bark', '#9a7650', 1.5, .13), 5)
            # the stoop at the door, three steps
            W.box((X - 1.3, H_(-.6), Z - 5.45), (8.0, 1.5, 3.9), ASH, bevel=.05, top=STONE); [W.box((X, H_(-.6), Z - 7.4 - .2 - i * .4), (3.2, 1.2 - i * .3, .4), STONE, bevel=.03) for i in range(3)]
            [(W.box((X + s * 2.4, H_(.9), Z - 7.1), (.5, .55, .5), STONE, bevel=.04), W.dome((X + s * 2.4, H_(1.42), Z - 7.1), .27, .26, BRASS_, 12, 5)) for s in (-1, 1)]
            def wedge(a0, a1, r0, r1, h0, h1, m, top=None):
                """a board across the wall: from angle a0 to a1, from r0 out to r1"""
                q = lambda a, r, h: P_(a, r, h)
                for (k, m_) in ((((a0, r1, h1), (a1, r1, h1), (a1, r0, h1), (a0, r0, h1)), top or m), (((a0, r0, h0), (a1, r0, h0), (a1, r1, h0), (a0, r1, h0)), m), (((a0, r1, h0), (a1, r1, h0), (a1, r1, h1), (a0, r1, h1)), m), (((a1, r1, h0), (a1, r0, h0), (a1, r0, h1), (a1, r1, h1)), m), (((a0, r0, h0), (a0, r1, h0), (a0, r1, h1), (a0, r0, h1)), m)): W.quad(*[q(*c) for c in k], m_)
            def strut(a, h, r=6.6): w_ = wall_(h - 2.3); W.beam(P_(a, w_ - .1, h - 2.3), P_(a, r, h - .3), .16, .16, POST_, bevel=0); W.beam(P_(a, wall_(h) - .2, h - .36), P_(a, r + .45, h - .36), .16, .2, POST_, bevel=0)
            for i_, (k_, a, h, w, *_) in enumerate(WAY):
                if k_ not in ('stage', 'porch'): continue
                porch = k_ == 'porch'; n = max(6, round(2 * w / 3.6)); d = 2 * w / n
                for i in range(n): wedge(a - w + i * d + .12, a - w + (i + 1) * d - .12, R0, R1 - (0 if porch else (i * 7 % 3) * .07), h - .12, h - (i * 5 % 3) * .006, CREAM if porch else PLANK if i % 2 else PLANK2, STONE if porch else None)
                [strut(a + s * (w - 3), h) for s in (-1, 1)]
                if porch:       # a pale rim, a railing on the outside, flowers under it, and a door in the wall
                    for i in range(n): wedge(a - w + i * d, a - w + (i + 1) * d, R1 - .16, R1 + .06, h - .34, h - .02, YELLOW)
                    for i in range(n + 1): W.beam(P_(a - w + i * d, R1 - .06, h), P_(a - w + i * d, R1 - .06, h + .78), .09, .09, CREAM, bevel=0)
                    W.pipe([P_(a - w + i * d, R1 - .06, h + .80) for i in range(n + 1)], .065, BRASS_, 7)
                    with W.at(X, H_(h), Z, a):
                        z = wall_(h + 1) + .02; W.box((0, 0, z - .1), (1.25, 2.1, .24), POST_, bevel=.03); W.box((0, .06, z - .02), (1.0, 1.9, .22), M('planks', ('#2f7f86', '#c8503c', '#3f6fb0', '#d08a2c')[i_ % 4], 1.6, wear=.25), bevel=.02); W.dome((.34, .95, z + .2), .06, .06, BRASS_, 8, 4); W.box((0, 2.14, z + .08), (1.6, .12, .6), YELLOW, bevel=.02)
                        W.lathe((1.25, 0, z + .32), [(.0, 0), (.2, 0), (.27, .36), (.22, .36), (0, .33)], M('plain', '#b8603c', 1.4), 12); [W.dome((1.25 + sin(q) * .13, .34, z + .32 + cos(q) * .13), .13, .2, M('plain', '#5f8f4a' if q % 2 else '#e07a8a', 1.), 7, 4) for q in range(5)]
                else:           # what whoever was painting it left lying about
                    [W.beam(P_(a + s * (w - 1), R1 - .1, h - .3), P_(a + s * (w - 1), R1 - .1, h + .12), .15, .15, POST_, bevel=0) for s in (-1, 1)]
                    with W.at(X, H_(h), Z, a + (w - 5) * (1 if i_ % 2 else -1)): z = wall_(h) + .3; W.lathe((0, 0, z), [(.13, 0), (.14, .3), (.12, .3), (.12, .24), (0, .24)], M('steel', '#b8bcc0', 1.4, dirt=.3), 12); W.lathe((0, .25, z), [(.12, 0), (0, .01)], M('plain', '#d9482f' if i_ % 3 else '#f2ead8', 1), 12)
            # a cornice over each awning, and the arms the baskets hang from
            for k_, a, h, w, *o in WAY:
                if k_ == 'awning': W.beam(P_(a - w, wall_(h) + .05, h + .55), P_(a + w, wall_(h) + .05, h + .55), .2, .2, POST_, bevel=0)
                if k_ == 'lift':
                    t = o[0] + 3.3
                    if t < 27: [W.beam(P_(a + s * 11, wall_(t) - .1, t), P_(a + s * 11, 6.9, t), .16, .2, IRON_, bevel=0) for s in (-1, 1)]; [W.beam(P_(a + s * 11, wall_(t - 1.6) - .1, t - 1.6), P_(a + s * 11, 5.6, t), .1, .12, IRON_, bevel=0) for s in (-1, 1)]
                    else: [W.pipe([P_(a + s * 11, 3.45, 27.75), P_(a + s * 11, 4.0, t - .3), P_(a + s * 11, 4.6, t), P_(a + s * 11, 6.9, t)], .08, IRON_, 7) for s in (-1, 1)]
                if k_ == 'gondola':     # the rail it runs on
                    n = 10; L_ = [a + w + (o[0] - w - a - w) * i / n for i in range(n + 1)]
                    for r in (4.0, 6.6): W.pipe([P_(q, r, h + 3.1) for q in L_], .07, IRON_, 6)
                    for q in L_[1::3]: W.beam(P_(q, wall_(h + 3) - .1, h + 3.16), P_(q, 6.8, h + 3.16), .12, .14, IRON_, bevel=0); W.beam(P_(q, wall_(h + 4.6) - .1, h + 4.6), P_(q, 6.0, h + 3.2), .08, .1, IRON_, bevel=0)
            # a shelf beside the way, with nothing to show for it from below
            with W.at(X, H_(14.4), Z, -14): W.box((-.0, -.14, 4.1), (1.7, .14, 2.0), PLANK2, bevel=.015); [W.beam((s * .6, -1.0, 3.2), (s * .6, -.12, 4.9), .1, .1, POST_, bevel=0) for s in (-1, 1)]
        # the ship's clamp: it bites over the railing, and on it stands the bolt
        with W.set(group='own:lamp_deck'), W.at(X, H_(29.22), Z, 290):
            W.box((0, 0, 5.2), (4.4, .3, 4.4), IRON_, bevel=.04, top=M('steel', '#8a7a5c', 1.6, dirt=.3)); [W.box((s * 2.12, .3, 5.2), (.16, .012, 4.4), YELLOW, bevel=0) for s in (-1, 1)]; W.box((0, .3, 7.32), (4.1, .012, .16), YELLOW, bevel=0)
            for s in (-1, 1): W.box((s * 1.5, -1.5, 3.95), (.5, 1.5, .34), YELLOW, bevel=.05); W.box((s * 1.5, -1.62, 3.6), (.5, .4, .9), YELLOW, bevel=.05); [W.lathe((s * 2.0, .3, 5.2 + z), [(.13, 0), (.13, .22), (.07, .3), (0, .3)], BRASS_, 10) for z in (-2., 2.)]
            [W.beam((s * 1.7, -.02, 3.6), (s * 1.7, -.02, 7.), .16, .3, IRON_, bevel=0) for s in (-1, 1)]
    E_('lamp', X, Y0, Z, id='lamp', way=WAY, r=R1, shelf=[-14, 14.4, .85, 3.1, 5.1], deck=[290, 29.52, 5.2, 4.4])
    # ---- the balloons: up from the rock to the stoop. yellow ones carry him, red ones sink
    for id_, c, a, b in (('y1', 'y', (66, 6.2, 47), (66.6, 16.2, 46)), ('r1', 'r', (69.4, 15.6, 38.8), None), ('y2', 'y', (77, 15.2, 37.6), (77.2, 26.4, 38.4)), ('r2', 'r', (84.6, 25.8, 40.2), None), ('y3', 'y', (89, 25.4, 47), (83.6, 37.0, 52.2))): E_('lampballoon', *a, id=id_, c=c, to=list(b or a))
    E_('lampcast', 0, 0, 0, plum=[69.2, 6.2, 45.4, 20], sergeant=[70.4, 6.2, 54.2, 60])
    # ---- who still does what the ship says: few, and small
    E_('zone', X, Y0, 52, id='rock', size=[15, 8, 11], music='fight')
    for t, x, z, w_ in (('packer', 74, 48, 0), ('packer', 83, 47, 0), ('packer', 86, 53, 0), ('packer', 80, 43, 0), ('mover', 86, 48, 1), ('packer', 74, 44, 1), ('drone', 80, 50, 1)): foe(t, x, Y0, z, 0, 'rock', w_)
    E_('check', X, H_(30.95), Z - 6, 0, id='rock2', r=2.2)
    E_('lost', 51.3, 13.5, -37.5, id='z_rock1'); E_('lampaboard', 0, 0, 0, id='z_rock2', at=[sin(rad_(-14)) * 4.4, 14.9, cos(rad_(-14)) * 4.4]); E_('lampaboard', 0, 0, 0, id='z_rock3', at=[sin(rad_(110)) * 2.7, 28.6, cos(rad_(110)) * 2.7])
lamp_part()
