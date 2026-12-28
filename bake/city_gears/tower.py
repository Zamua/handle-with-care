# The moving things of the part `tower`: wheels, the pendulum's rod, bell, lift, the wings of the great door, hands. Read by src/places/city/tower_draw.js
TBR, TBD, TIR, TWD, TDK = M('steel', '#e0a94a', 1.6), M('steel', '#b9793a', 1.4, wear=.2), M('panel', '#3a4a58', 2.4, wear=.35), M('planks', '#d29a62', 1.2, wear=.25), M('panel', '#232836', 2.4)
def teeth_(n, r0, r1):
    """the outline of a wheel with n teeth"""
    P = []
    for i in range(n):
        for f, r in ((-.25, r0), (-.14, r1), (.14, r1), (.25, r0)): a = (i + f) / n * 2 * pi; P.append((sin(a) * r, cos(a) * r))
    return P
def tw_disc(w):     # a wheel he stands on: radius 1, its top at 0. The game makes it as big as it is
    n = 12 if w.low else 22; w.slab(teeth_(n, .93, 1.04), -.13, -.015, TBD, bottom=True); w.lathe((0, -.13, 0), [(.90, 0), (.90, .13), (0, .13)], TWD, 18 if w.low else 32, smooth=False); w.lathe((0, -.01, 0), [(.92, 0), (.92, .016), (.82, .016), (.82, .010)], TBR, 18 if w.low else 32); w.lathe((0, 0, 0), [(.16, 0), (.15, .03), (0, .035)], TBR, 10 if w.low else 18)
    if not w.low: [w.lathe((sin(a) * .87, .004, cos(a) * .87), [(.022, 0), (.02, .02), (0, .024)], TBR, 6) for a in np.arange(8) * pi / 4]
kind('tw_disc', tw_disc, 30)
def tw_cog(w):      # a wheel to look at: radius 1, thin, with five arms, its face to +z
    n = 16 if w.low else 28; seg = 24 if w.low else 48; P = teeth_(n, .92, 1.03); L = len(P)
    a = np.arange(L + 1) / L * 2 * pi - .25 / n * 2 * pi; q = P + P[:1]
    for z, s in ((.06, 1), (-.06, -1)):
        v, t = [], []
        for i, (x, y) in enumerate(q): A = math.atan2(x, y); v += [(x, y, z), (sin(A) * .80, cos(A) * .80, z)]
        for i in range(L): f = [[2 * i, 2 * i + 2, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 1]]; t += [k[::-1] for k in f] if s > 0 else f
        w.mesh(v, t, [(k[0], k[1]) for k in v], TBR)
    for i in range(L): (x0, y0), (x1, y1) = q[i], q[i + 1]; w.quad((x0, y0, .06), (x0, y0, -.06), (x1, y1, -.06), (x1, y1, .06), TBD)
    w.lathe((0, 0, -.06), [(.80, .12), (.80, 0)], TBD, seg, R=rot(90)); [w.beam((sin(A) * .12, cos(A) * .12, 0), (sin(A) * .84, cos(A) * .84, 0), .10, .07, TBR, bevel=0) for A in np.arange(5) * 2 * pi / 5]; w.lathe((0, 0, -.11), [(0, 0), (.17, 0), (.19, .04), (.19, .18), (.16, .22), (0, .22)], TBD, 12 if w.low else 22, R=rot(90))
kind('tw_cog', tw_cog, 60)
def tw_step(w):     # a step of the great wheel: hangs in it like a seat, its top at 0
    w.box((0, -.16, 0), (2.3, .16, 2.2), TWD, bevel=.02); [w.box((s * 1.17, -.20, 0), (.08, .24, 2.24), TBR, bevel=0) for s in (-1, 1)]; [w.beam((s * 1.1, -.1, 1.0), (0, 1.75, 1.12), .07, .07, TBR, bevel=0) for s in (-1, 1)]; w.lathe((0, 1.75, 1.02), [(.13, 0), (.13, .24), (0, .24)], TBD, 10, R=rot(90)); w.lathe((0, -.42, 0), [(0, 0), (.14, .06), (.17, .16), (.08, .26)], M('plain', '#ffd89a', 1, .85), 10)
kind('tw_step', tw_step, 40)
def tw_rod(w): w.box((-.09, -1, -.04), (.07, 1, .08), TBR, bevel=0); w.box((.09, -1, -.04), (.07, 1, .08), TBR, bevel=0)      # one metre of the rod, downwards
kind('tw_rod', tw_rod, 60)
def tw_tray(w):     # what stands on the bob, its top at 0
    w.slab([(1.6, .7), (1.2, 1.1), (-1.2, 1.1), (-1.6, .7), (-1.6, -.7), (-1.2, -1.1), (1.2, -1.1), (1.6, -.7)], -.16, 0, TWD, side=TBR, bottom=True); [w.beam((s * .7, -.1, 0), (s * .3, -.62, 0), .16, .2, TBR, bevel=0) for s in (-1, 1)]
kind('tw_tray', tw_tray, 40)
def tw_bell(w):     # hangs from 0
    w.lathe((0, 0, 0), [(2.35, -3.6), (2.45, -3.45), (2.05, -2.9), (1.75, -2.2), (1.6, -1.4), (1.35, -.8), (.7, -.5), (0, -.45)], TBR, 18 if w.low else 40); w.lathe((0, 0, 0), [(0, -.62), (.6, -.66), (1.2, -.95), (1.45, -1.5), (1.6, -2.3), (1.9, -3.0), (2.35, -3.6)][::1], TBD, 14 if w.low else 30); w.lathe((0, -3.9, 0), [(0, 0), (.34, .12), (.42, .4), (.2, .72), (.08, 1.0), (.07, 3.2)], TIR, 8 if w.low else 16); w.box((0, -.5, 0), (.5, 1.1, .5), TIR, bevel=.05); [w.lathe((0, y, 0), [(r, 0), (r + .05, .05), (r, .1)], TBD, 14 if w.low else 40) for r, y in ((2.12, -2.95), (1.62, -1.5))]
kind('tw_bell', tw_bell, 60)
def tw_wing(w):     # one wing of the great door, hinge at 0, 2.55 wide to +x, five high
    G_ = M('panel', '#2f7f86', 1.6, wear=.2); w.box((1.28, 0, 0), (2.52, 5.6, .18), G_, bevel=.03); [w.box((1.28, y, 0), (2.0, h, .26), G_.but(tint='#3d969c'), bevel=.03) for y, h in ((.4, 1.9), (2.6, 2.5))]; [w.box((1.28, y, 0), (2.54, .14, .24), TBR, bevel=0) for y in (.12, 2.42, 5.3)]; [w.lathe((2.25, 2.0, s * .12), [(.16, 0), (.16, .06), (.06, .1), (.12, .2), (0, .26)], TBR, 12, R=rot(90 * s)) for s in (-1, 1)]
kind('tw_wing', tw_wing, 40)
def tw_hour(w):     # the small hand, as the big one but short
    q = [(0, 4.9), (-.34, 4.4), (-.52, 3.6), (-.30, 2.2), (-.22, .5), (-.22, -.6), (-.4, -1.0), (.4, -1.0), (.22, -.6), (.22, .5), (.30, 2.2), (.52, 3.6), (.34, 4.4)]; plate2(w, q, -.08, .08, M('panel', '#2b3a5c', 2.2, wear=.2)); plate2(w, [(x * 1.25, y * 1.03) for x, y in q], -.05, .05, TBR); w.lathe((0, 0, 0), [(.5, 0), (.5, .14), (0, .2)], TBR, 12 if w.low else 24, R=rot(90))
kind('tw_hour', tw_hour, 90)
def tw_side(w, a):  # one rail of the lift
    with w.at(0, 0, 0, a):
        w.box((0, 1.05, 1.4), (2.8, .07, .07), TBR, bevel=0); w.box((0, .5, 1.4), (2.8, .05, .05), TBR, bevel=0)
        if not w.low: [w.beam((x, 0, 1.4), (x + .7, 1.05, 1.4), .035, .035, TBD, bevel=0) for x in np.arange(-1.4, .8, .7)]; [w.beam((x + .7, 0, 1.4), (x, 1.05, 1.4), .035, .035, TBD, bevel=0) for x in np.arange(-1.4, .8, .7)]
def tw_gate(w): tw_side(w, 0)      # the one at the back folds down to the floor
kind('tw_gate', tw_gate, 40)
def tw_post(w): w.box((0, 0, 0), (.10, 2.75, .10), TBR, bevel=0)      # one of its four corners, which gets thin where it would stand before him
kind('tw_post', tw_post, 40)
def tw_cage(w):     # the lift: a brass cage, floor at 0, open to -z
    w.box((0, -.16, 0), (2.9, .16, 2.9), TWD, bevel=.02); w.box((0, 2.75, 0), (2.9, .12, 2.9), TBR, bevel=.02); w.lathe((0, 2.87, 0), [(1.3, 0), (.5, .7), (.16, .8), (0, .8)], TBR, 4, a0=45, a1=405); w.box((0, 2.70, 0), (1.6, .05, 1.6), M('plain', '#ffe6b0', 1, .9), bevel=0)
    for a in (90, 270): tw_side(w, a)
kind('tw_cage', tw_cage, 40)
def tw_clamp(w):    # what holds the cable to the truck: a lump of yellow iron with a light, 1.1 metres
    w.box((0, -.35, 0), (.9, .7, .7), GD.but(glow=.25), bevel=.08); w.lathe((0, -.45, 0), [(.30, 0), (.30, .9), (.22, 1.0), (0, 1.0)], TIR, 8 if w.low else 16); w.lathe((0, .58, 0), [(.2, 0), (.2, .16), (0, .26)], TAIL, 8 if w.low else 14); [w.box((s * .38, -.4, 0), (.12, .8, .74), TDK, bevel=0) for s in (-1, 1)]
kind('tw_clamp', tw_clamp, 40)
def tw_dome(w):     # the hat of another tower: a dome of copper, open below, its rim at 0
    CU = M('steel', '#58a08e', 1.4, wear=.35); q = [(1.0, 0), (1.04, .10), (.98, .16), (1.0, .42), (.86, .84), (.56, 1.16), (.20, 1.34), (.10, 1.40), (.13, 1.52), (.05, 1.62), (.03, 2.1), (0, 2.1)]; w.lathe((0, 0, 0), q, CU, 16 if w.low else 32); w.lathe((0, 0, 0), [(0, 1.26), (.50, 1.10), (.80, .80), (.94, .42), (1.0, 0)], TDK, 16 if w.low else 32); [w.beam((sin(a) * 1.01, .16, cos(a) * 1.01), (sin(a) * .60, 1.14, cos(a) * .60), .06, .05, TBR, bevel=0) for a in np.arange(8) * pi / 4]; w.lathe((0, 1.40, 0), [(.0, 0), (.13, .06), (.0, .26)], TBR, 10)
kind('tw_dome', tw_dome, 60)
# stand-ins, until the parts that own them bring the real ones
if 'part_wheel' not in G: kind('part_wheel', lambda w: [w.lathe((0, -.14, 0), [(.0, 0), (1.5, 0), (1.5, .28), (0, .28)], TBR, 14 if w.low else 30, smooth=False)] + [w.box((sin(a) * 1.58, -.14, cos(a) * 1.58), (.26, .28, .3), TBR, a=math.degrees(a), bevel=0) for a in np.arange(16) * pi / 8], 60)
if 'part_pendulum' not in G: kind('part_pendulum', lambda w: (w.box((0, -6, 0), (.10, 6, .10), TBR, bevel=0), w.lathe((0, -12.3, -.16), [(0, 0), (1.35, 0), (1.5, .16), (1.35, .32), (0, .32)], TBR, 16 if w.low else 36, R=rot(90))), 60)
