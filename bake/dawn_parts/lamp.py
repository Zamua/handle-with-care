# The lighthouse rock. The tower itself (own:lighthouse) was made one piece in dawn.py; here it gets what one needs to climb it, all in the same piece, as it stands on its rock: a stoop at the door, copper round its wall,
# a painter's cradle, three rings on arms from the gallery. Pieces of their own: lamp_on and lamp_off (the lamp, lit or not), lamp_deck (the ship's clamp with the last bolt), lamp_p1 and lamp_p2 (the light lines of the copper that lets go).
# What is solid about it is built from the same numbers in src/places/dawn/lamp.js. Angles: 0 is south (+z), 90 east (+x), heights over the rock
def lamp_part():
    sin, cos, rad_ = math.sin, math.cos, math.radians; X, Y0, Z = 78., 6.2, 63.5; IN = 'own:lighthouse'; H_ = lambda h: Y0 + h
    COPPER, LINE_, BRASS_, IRON_, YELLOW = M('panel', '#e07a3c', 3.2, .09, wear=.2, dirt=.06), M('plain', '#ffd9a0', 1, .9), M('plain', '#d9a03c', 1.6), M('panel', '#33524a', 2.6, wear=.35, dirt=.15), M('panel', '#f2b233', 2.6, wear=.4, dirt=.12)
    wall_ = lambda h: 4.2 - h * .068                    # how thick the tower is
    cu = lambda h: 4.66 if h <= 2.15 else wall_(h) + .07 if h >= 3.4 else 4.66 + (wall_(3.4) + .07 - 4.66) * (h - 2.15) / 1.25      # how far out the copper lies
    P_ = lambda a, r, h: (X + sin(rad_(a)) * r, H_(h), Z + cos(rad_(a)) * r)
    # [name, from, to (degrees), foot, top]. Nothing may hide them: the windows in their way go
    PLATES = [['a', 196, 246, .96, 8.6], ['b', 246, 318, 5.2, 8.6], ['c', 318, 383, 6.6, 11.2], ['p1', 383, 424, 7.4, 11.2], ['p2', 424, 466, 8.4, 12.4], ['f', 466, 521, 9.4, 21.6], ['g', 521, 556, 19.0, 21.6], ['s', 270, 302, 8.6, 14.4]]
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
    for h, a in ((17, 2.6), (21, 3.4)):
        c = np.array((X + sin(a) * wall_(h), H_(h), Z + cos(a) * wall_(h))); out_of(lambda lo, hi: (lo > c - 1.25).all() and (hi < c + 1.25).all())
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
            W.box((X, H_(-.6), Z - 5.45), (5.4, 1.5, 3.9), ASH, bevel=.05, top=STONE); [W.box((X, H_(-.6), Z - 7.4 - .2 - i * .4), (3.2, 1.2 - i * .3, .4), STONE, bevel=.03) for i in range(3)]
            [(W.box((X + s * 2.4, H_(.9), Z - 7.1), (.5, .55, .5), STONE, bevel=.04), W.dome((X + s * 2.4, H_(1.42), Z - 7.1), .27, .26, BRASS_, 12, 5)) for s in (-1, 1)]
            # copper: always the same sheet with a fine light line at its edge
            for n, a0, a1, h0, h1 in PLATES:
                na = max(3, round((a1 - a0) / 6)); hs = sorted({h0, h1, *[h for h in (2.15, 3.4) if h0 < h < h1], *np.linspace(h0, h1, max(2, round((h1 - h0) / 2) + 1))}); nh = len(hs); A = np.linspace(a0, a1, na + 1)
                def shell(d, m, A=A, hs=hs):
                    k = len(A); v = [P_(a, cu(h) + d, h) for h in hs for a in A]; n_ = np.array([(sin(rad_(a)), .07, cos(rad_(a))) for h in hs for a in A]); n_ /= np.linalg.norm(n_, axis=1, keepdims=True)
                    W.mesh(v, [t for j in range(len(hs) - 1) for i in range(k - 1) for q in (j * k + i,) for t in ((q, q + 1, q + k + 1), (q, q + k + 1, q + k))], [(rad_(a) * 3.8, h) for h in hs for a in A], m, n=n_)
                shell(0, COPPER)
                edge = lambda a, b, ha, hb: W.quad(P_(a, cu(ha) - .3, ha), P_(b, cu(hb) - .3, hb), P_(b, cu(hb), hb), P_(a, cu(ha), ha), COPPER)
                for i in range(na): edge(A[i + 1], A[i], h0, h0); edge(A[i], A[i + 1], h1, h1)
                for j in range(nh - 1): edge(a0, a0, hs[j], hs[j + 1]); edge(a1, a1, hs[j + 1], hs[j])
                g = 1 / 3.8 * 57.3; [shell(.012, BRASS_, np.linspace(a0 + .1 * g, a1 - .1 * g, na + 1), [h, h + .05]) for h in np.arange(h0 + 2.6, h1 - 1, 2.6)]
                with W.set(group='own:lamp_' + n if n[0] == 'p' else IN):
                    [shell(.02, LINE_, np.linspace(a0 + .06 * g, a1 - .06 * g, na + 1), [h, h + .08]) for h in (h0 + .06, h1 - .14)]
                    [shell(.02, LINE_, np.array([a, a + .08 * g]), [h for h in hs]) for a in (a0 + .06 * g, a1 - .14 * g)]
            # the cradle of whoever was painting it: planks on four ropes
            with W.at(X, H_(18.9), Z, 188):
                [W.box((0, -.14, 2.72 + i * .44), (4.6, .14, .42), M('planks', '#b98452', 1.8, wear=.25), bevel=.015) for i in range(5)]; [W.box((s * 1.9, -.26, 3.6), (.14, .12, 2.2), M('planks', '#7d5636', 1.8, wear=.2), bevel=0) for s in (-1, 1)]
                [W.pipe([(s * 2.2, 0, z), (s * 2.0, 8.75, 3.42)], .025, M('wicker', '#c9ab72', .25), 5) for s in (-1, 1) for z in (2.75, 4.6)]
                for x, c in ((-1.95, '#f2ead8'), (-1.6, '#d9482f')): W.lathe((x, 0, 3.0), [(.13, 0), (.14, .3), (.12, .3), (.12, .24), (0, .24)], M('steel', '#b8bcc0', 1.4, dirt=.3), 12); W.lathe((x, .25, 3.0), [(.12, 0), (0, .01)], M('plain', c, 1), 12)
            # three arms and their chains; the rings themselves are drawn by the game
            for a, h in ((128, 25.4), (62, 28.0), (356, 30.4)):
                top = max(27.75, h + .9); W.pipe([P_(a, 3.5, 27.75), P_(a, 4.6, 27.75 + (top - 27.75) * .75), P_(a, 6.4, top), P_(a, 7.5, top)], .10, IRON_, 8); W.pipe([P_(a, 3.55, 27.0), P_(a, 5.4, 27.75 + (top - 27.75) * .88)], .06, IRON_, 6); W.pipe([P_(a, 7.5, top), P_(a, 7.5, h + .32)], .035, BRASS_, 5); W.lathe(P_(a, 7.5, top - .14), [(.16, 0), (.16, .28), (0, .3)], BRASS_, 10)
        # the ship's clamp: it bites over the railing, and on it stands the bolt
        with W.set(group='own:lamp_deck'), W.at(X, H_(29.22), Z, 290):
            W.box((0, 0, 5.2), (4.4, .3, 4.4), IRON_, bevel=.04, top=M('steel', '#8a7a5c', 1.6, dirt=.3)); [W.box((s * 2.12, .3, 5.2), (.16, .012, 4.4), YELLOW, bevel=0) for s in (-1, 1)]; W.box((0, .3, 7.32), (4.1, .012, .16), YELLOW, bevel=0)
            for s in (-1, 1): W.box((s * 1.5, -1.5, 3.95), (.5, 1.5, .34), YELLOW, bevel=.05); W.box((s * 1.5, -1.62, 3.6), (.5, .4, .9), YELLOW, bevel=.05); [W.lathe((s * 2.0, .3, 5.2 + z), [(.13, 0), (.13, .22), (.07, .3), (0, .3)], BRASS_, 10) for z in (-2., 2.)]
            [W.beam((s * 1.7, -.02, 3.6), (s * 1.7, -.02, 7.), .16, .3, IRON_, bevel=0) for s in (-1, 1)]
    E_('lamp', X, Y0, Z, id='lamp', plates=PLATES, rings=[[128, 25.4], [62, 28.0], [356, 30.4]], cradle=[188, 18.9, 2.5, 4.72, 4.6], deck=[290, 29.52, 5.2, 4.4])
    # ---- the balloons: up from the rock to the stoop. yellow ones carry him, red ones sink
    for id_, c, a, b in (('y1', 'y', (66, 6.2, 47), (66.6, 16.2, 46)), ('r1', 'r', (69.4, 15.6, 38.8), None), ('y2', 'y', (77, 15.2, 37.6), (77.2, 26.4, 38.4)), ('r2', 'r', (84.6, 25.8, 40.2), None), ('y3', 'y', (89, 25.4, 47), (83.6, 37.0, 52.2))): E_('lampballoon', *a, id=id_, c=c, to=list(b or a))
    E_('lampcast', 0, 0, 0, plum=[69.2, 6.2, 45.4, 20], sergeant=[70.4, 6.2, 54.2, 60])
    # ---- who still does what the ship says: few, and small
    E_('zone', X, Y0, 52, id='rock', size=[15, 8, 11], music='fight')
    for t, x, z, w_ in (('packer', 74, 48, 0), ('packer', 83, 47, 0), ('packer', 86, 53, 0), ('packer', 80, 43, 0), ('mover', 86, 48, 1), ('packer', 74, 44, 1), ('drone', 80, 50, 1)): foe(t, x, Y0, z, 0, 'rock', w_)
    E_('check', X, H_(30.95), Z - 6, 0, id='rock2', r=2.2)
    E_('lost', 51.3, 13.5, -37.5, id='z_rock1'); E_('lampaboard', 0, 0, 0, id='z_rock2', at=[sin(rad_(286)) * 3.8, 13.6, cos(rad_(286)) * 3.8]); E_('lampaboard', 0, 0, 0, id='z_rock3', at=[sin(rad_(110)) * 2.7, 28.6, cos(rad_(110)) * 2.7])
lamp_part()
