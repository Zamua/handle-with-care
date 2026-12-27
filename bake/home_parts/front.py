"""The harbor front by night (read into home.py). From the rail's end at the fish hall southwards:
the sleeper: a town house that lies across the whole front, its lamps still on. Through it, or over its top by the containers in the lane
the walker: a house on four steel legs. It strides over the square in the fight, afterwards it kneels and carries him up (src/places/home/front.js moves it)
the cafe on stilts over the chandler's roof, from there by a hanging container to the salon, highest of all, and down a string of lamps. A house that fell into the sea off the bending pier
Ground at F. hard() is the one of home.py: x0, x1, y0, y1, z0, z1"""
from worldkit import LAYERS as LAYERS_
F = 3.2; JACK, JACKD, RIB, PAPER, WHITE = M('rusty', '#d9a02c', 1.4, wear=.5), M('rusty', '#3c4448', 1.4, wear=.4), M('rusty', '#c4452f', 1.4, wear=.5), M('plaster', '#8fa9a0', 2.4, dirt=.1), M('plaster', '#efe6d4', 2.4, dirt=.1); BOARD = M('planks', '#b08656', 1.5, wear=.4)
def grab_(x0, x1, y0, y1, z0, z1, layer):
    """takes pieces of one surface out of the town and gives them back"""
    lo, hi = np.array([x0, y0, z0]), np.array([x1, y1, z1]); L = [p for p in W.P if p['layer'] == LAYERS_.index(layer) and (p['v'].min(0) >= lo).all() and (p['v'].max(0) <= hi).all()]; s_ = {id(p) for p in L}; W.P[:] = [p for p in W.P if id(p) not in s_]; return L
def bar(a, b, w, m=JACK, solid=False): W.beam(a, b, w, w, m, bevel=0, solid=solid)
def glow_(x, y, z, k=3., r=9., hang=.9):
    """a bulb on its wire, straight down in the world, and its light"""
    with W.set(solid=False): W.pipe([(x, y + hang, z), (x, y + .1, z)], .012, IRN, 3, ends=False)
    W.put('bulb', x, y, z, 0, 1.6); W.light(x, y - .15, z, '#ffc27a', k, r)
def stilts(X, Z, y, r=.17):
    """steel jacks from the ground to y, braced crosswise"""
    for x in X:
        for z in Z: slim((x, F, z), (1.1, .12, 1.1), JACKD, solid=False); W.cyl((x, F + .1, z), r * 1.35, (y - F) * .55, JACKD, 8, bevel=0, solid=False); W.cyl((x, F + (y - F) * .5, z), r, (y - F) * .5 - .1, JACK, 8, bevel=0, solid=False); hard(x - .2, x + .2, F, y, z - .2, z + .2, IRON)
    for x in (X[0], X[-1]): [bar((x, F + .5, a), (x, y - .3, b), .08, JACKD) for a, b in ((Z[0], Z[-1]), (Z[-1], Z[0]))]
def plank_floor(x0, x1, z0, z1, y, m=None, t=.26): W.box(((x0 + x1) / 2, y - t, (z0 + z1) / 2), (x1 - x0, t, z1 - z0), JACKD, bevel=0, top=m or BOARD)
def shell_(x0, x1, z0, z1, y, h, out, ins, S=(), N=(), Ea=(), We=(), t=.26):
    """four walls with real openings, each as (left, right, foot, head) seen from outside, from the middle of the wall"""
    f = lambda L: [(*q, 0) for q in L]; pierced(x0, z1 - t / 2, x1, z1 - t / 2, y, h, t, out, ins, f(S)); pierced(x1, z0 + t / 2, x0, z0 + t / 2, y, h, t, out, ins, f(N)); pierced(x1 - t / 2, z1 - t, x1 - t / 2, z0 + t, y, h, t, out, ins, f(Ea)); pierced(x0 + t / 2, z0 + t, x0 + t / 2, z1 - t, y, h, t, out, ins, f(We))
def gable(x0, x1, z0, z1, y, H, tile, m, e=.35, seed=0, along='x'):
    """a roof that is also there from below, its ridge along x"""
    zm, L = (z0 + z1) / 2, (z1 - z0) / 2; yb = y - e * H / L; X0, X1 = x0 - e, x1 + e
    for s in (-1, 1):
        a, b = (X0, X1) if s > 0 else (X1, X0); P = [V(a, yb, zm + s * (L + e)), V(b, yb, zm + s * (L + e)), V(b, y + H, zm), V(a, y + H, zm)]
        with W.set(solid=False): courses(lambda u, v: (P[0] * (1 - u)[:, None] + P[1] * u[:, None]) * (1 - v)[:, None] + (P[3] * (1 - u)[:, None] + P[2] * u[:, None]) * v[:, None], int(math.hypot(L, H) / .36), lambda v: X1 - X0, tile, seed=seed + s); W.quad(*[P[i] - V(0, .07, 0) for i in (1, 0, 3, 2)], BOARD)
        with W.set(show=False, solid=True): W.quad(*P, WOOD); W.quad(*[P[i] - V(0, .15, 0) for i in (1, 0, 3, 2)], WOOD)
    for x, s in ((x0, -1), (x1, 1)):
        for q_, m_ in ((s, m), (-s, WHITE)): v = [(x - s * (0 if q_ == s else .06), y, z0), (x - s * (0 if q_ == s else .06), y, z1), (x - s * (0 if q_ == s else .06), y + H, zm)]; W.mesh(v, [[0, 1, 2]] if q_ < 0 else [[1, 0, 2]], [(p[2], p[1]) for p in v], m_)
    W.beam((X0, y + H + .05, zm), (X1, y + H + .05, zm), .24, .15, tile.but(tint=tile.tint * .85), bevel=0, solid=False)
    for x in (X0, X1):
        for s in (-1, 1): W.beam((x, yb - .02, zm + s * (L + e)), (x, y + H - .02, zm), .07, .24, PAINT('#efe6d4'), bevel=0, solid=False)
def pane(x, y, z, a, w, h, c='#ede4cf'):
    """a frame with bars in a hole that stays open to the eye, but nobody gets through"""
    m = PAINT(c)
    with W.at(x, y, z, a):
        with W.set(solid=False): [slim((s * (w / 2 - .04), 0, 0), (.08, h, .10), m) for s in (-1, 1)]; [slim((0, yy, 0), (w, .08, .10), m) for yy in (0, h - .08, h * .55)]; slim((0, 0, 0), (.06, h, .07), m); slim((0, -.1, .1), (w + .2, .1, .3), STONE)
        with W.set(show=False, solid=True): W.box((0, 0, 0), (w, h, .06), WOOD, bevel=0)

# ================================================================ taken away: the anchor's place, stalls and lamps where the two houses stand
ANCHOR = grab_(-42.5, -33.5, 3.1, 11, 16, 25, 'rusty')
clear(-52, -24., 3.15, 11, 17., 30.4); clear(-47.6, -15.4, 3.15, 14, 9.95, 17.2); clear(-50, -43.2, 3.15, 9, 4.5, 10.2)
clear(-60.3, -49.6, 1., 17, 26, 34.75)                                              # the bakery: goes up on stilts
clear(-43.4, -29.3, 1., 16, 41.8, 52.2, lambda p: p['v'][:, 2].max() > 42.05); clear(-43.4, -29.3, 10.4, 16, 41.4, 52.2); clear(-60, -49., 1., 16.5, 52.9, 59.35); clear(-60, -49, 10.9, 16.5, 52.5, 59.7)      # cafe, salon
for b_ in ((-46, -43.4, 3.15, 9, 55, 58), (-25, -24.2, 3.1, 4.6, 9.7, 11.9), (-46, -42, 2.6, 11, 28, 32), (-35, -32.9, 2.6, 11, 11, 13), (-47.8, -44, 2.6, 11.5, 9.3, 12.8), (-47.7, -45.2, 3.15, 6.5, 7.1, 10.9), (-22.1, -19.4, 2.7, 4.3, 13, 16.2), (-49, -48.7, 10, 11.4, 23, 24)): clear(*b_)      # lamps, trees, a stall, baskets
R_, c_ = rot(4, 70, 68), V(-38, F + .7, 20.5); to_ = V(-23.4, F + .55, 19.6)          # the anchor lies where they threw it
for p_ in ANCHOR: v_ = (p_['v'] - c_) @ R_.T; W.P.append(dict(p_, v=v_ + to_, n=p_['n'] @ R_.T))
if ANCHOR: lo_ = min(p['v'][:, 1].min() for p in W.P[-len(ANCHOR):]); [p.update(v=p['v'] + V(0, F - .12 - lo_, 0)) for p in W.P[-len(ANCHOR):]]

# the tube from the bell comes down on the sleeper's top now, clear of the square
for e_ in W.ents:
    if e_['k'] == 'rail' and e_.get('id') == 'bell': BELL = e_
def curve(P, k=10):
    """the way of a rail as the game has it (centripetal Catmull-Rom), and how far along each point is"""
    p = [V(*q) for q in P]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; o = []
    for q in zip(p, p[1:], p[2:], p[3:]):
        t = np.r_[0, np.cumsum([np.linalg.norm(b - a) ** .5 for a, b in zip(q, q[1:])])]; mix = lambda A, B, i, j, u: (A * (t[j] - u) + B * (u - t[i])) / (t[j] - t[i])
        for u in np.linspace(t[1], t[2], k, endpoint=False): a, b, c = [mix(q[i], q[i + 1], i, i + 1, u) for i in range(3)]; o.append(mix(mix(a, b, 0, 2, u), mix(b, c, 1, 3, u), 1, 2, u))
    c = np.array(o + [p[-2]]); return c, np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
def along(c, s, t): return [float(np.interp(t, s, c[:, k])) for k in range(3)]
def lamps_(P):
    """a string of lamps to slide down: a rope, and bulbs that hang from it"""
    c, s = curve(P); W.pipe(c - V(0, .045, 0), .045, M('rusty', '#5a4636', 1.2), 6, solid=False)
    for k, t in enumerate(np.arange(.8, s[-1], 1.5)):
        x, y, z = along(c, s, t); W.put('bulb', x, y - .34, z, 0, 1.3)
        if k % 3 == 1: W.light(x, y - .5, z, '#ffc27a', 1.6, 6.)
c_, s_ = curve(BELL['pts']); lost_ = [p for p in W.P if p['layer'] == LAYERS_.index('panel') and p['show'] and ((p['v'].min(0)[0] < -145 and p['v'].max(0)[0] > -33.5) or (np.ptp(p['v'], axis=0).max() < .8 and np.linalg.norm(c_ - V(0, .42, 0) - p['v'].mean(0), axis=1).min() < .4))]; k_ = {id(p) for p in lost_}; W.P[:] = [p for p in W.P if id(p) not in k_]
BELL['pts'] = BELL['pts'][:5] + [[-60, 18.4, 18], [-47, 13.6, 15.2], [-37, 10.9, 13.8]]; c_, s_ = curve(BELL['pts'])
with W.set(solid=False):
    W.pipe(c_ - V(0, .13, 0), .13, M('panel', '#4fb7b2', 1.), 8); W.pipe(c_ - V(0, .62, 0), .06, M('panel', '#2f5d68', 2.), 6)
    for t in np.arange(1., s_[-1], 3.2): q_ = along(c_, s_, t); W.beam((q_[0], q_[1] - .2, q_[2]), (q_[0], q_[1] - .64, q_[2]), .08, .08, M('panel', '#2f5d68', 2.))

# ================================================================ the lane: shut by three containers, and steps of containers up to the sleeper's top
def stack(x, z, n, C, a=0): [container(x, F + k * 2.5, z, a, C[k % len(C)], 6., 2.5, k == n - 1) for k in range(n)]
stack(-48., 11.32, 3, ('#3b6fd6', '#d94a35', '#f2b233')); stack(-46.9, 8.8, 2, ('#d94a35', '#3b6fd6')); stack(-40.8, 8.9, 2, ('#f2b233', '#d94a35')); stack(-46.9, 6.2, 1, ('#f2b233',))

# ================================================================ the sleeper. Built as if it stood (Y up from its foot, five floors of 4.2), then laid down: its up is west, its right side up
SX, SW, SD, SH, ST = -18.6, 3.3, 3.2, 21., .3; SC = stucco('#c9574a', .1); OPEN = (-3., -.4)
def world_(X, Y, Z): return (SX - Y, F + SW + X, 13.5 + Z)
with W.at(SX, F + SW, 13.5, R=rot(0, 0, 90)):
    # front to the square, back to the fish hall; heights are along the ground now
    small = [(.75, 1.8, y_, y_ + 1.5) for y_ in (5.5, 9.7, 14.)]; f_ = lambda L: [(*q, 0) for q in L]
    pierced(-SW, SD - ST / 2, SW, SD - ST / 2, 0, SH, ST, SC, PAPER, f_([(-3., -.35, 17.2, 20.4), (-.62, .62, .2, 2.7), *small]))
    pierced(SW, -SD + ST / 2, -SW, -SD + ST / 2, 0, SH, ST, SC, PAPER, f_([(.35, 3., 4.9, 7.8), *[(-r_, -l, b, e) for l, r_, b, e in small[1:]]]))
    pierced(SW - ST / 2, SD, SW - ST / 2, -SD, 0, SH, ST, SC, PAPER, f_([(-.95, .95, 9.6, 11.5), (-.95, .95, 18., 19.9)])); 
    W.box((-SW + ST / 2, 0, 0), (ST, SH, SD * 2), PAPER, bevel=0)
    W.box((0, -1.1, 0), (SW * 2 + .3, 1.12, SD * 2 + .3), BRK, bevel=.05)      # its cellar wall, torn out, hangs over the edge of the quay
    with W.set(solid=False):
        [band(SW * 2, SD * 2, [(0, -.1), (.07, -.05), (.07, .04), (0, .07)], STONE, k * 4.2) for k in (1, 2, 3, 4)]; [W.pipe([(x, -1.0, z), (x + .1, -1.7, z), (x + .5, -2.1, z + .2)], r_, IRG, 6) for x, z, r_ in ((1.2, 1.4, .09), (-.6, -1.8, .07), (2., -1., .05))]
        for y_ in (5.5, 9.7, 14.): [slim((x, y_ - .02, SD + .04), (.5, 1.54, .06), PAINT('#2f5f7f')) for x in (.47, 2.08)]
        with W.at(-.62, .2, SD - .1, 100): W.box((.6, 0, 0), (1.2, 2.45, .08), PAINT('#d9a02c', .4), bevel=.02); W.lathe((1.05, 1.1, .05), [(.05, 0), (.03, .06), (0, .08)], BRZ, 7, R=rot(90))
        slim((0, 3.0, SD + .06), (4.4, .95, .1), PAINT('#2f5f5a')); awn(3., 3.0 + .9, .9, '#c9482f', .4)
    # its floors are walls now, each with a hole where the stairs were
    for k, (x0, x1, z0, z1) in enumerate(((-3., -.5, -2.6, -.9), (.25, 2.7, .6, 2.5), (-3., -.45, -2.5, -.6), (-1.2, 1.5, .3, 2.5), (.9, 2.95, -1.1, 1.1))):
        y_ = 4.2 * (k + 1) - .3; a_, b_ = -SW + ST, SW - ST; d_ = SD - ST
        for u0, u1, w0, w1 in ((a_, x0, -d_, d_), (x1, b_, -d_, d_), (x0, x1, -d_, z0), (x0, x1, z1, d_)):
            if u1 - u0 > .03 and w1 - w0 > .03: W.box(((u0 + u1) / 2, y_, (w0 + w1) / 2), (u1 - u0, .3, w1 - w0), WHITE, bevel=0, top=BOARD)
        with W.set(solid=False): [slim((x, y_ - .02, (z0 + z1) / 2), (.1, .34, z1 - z0 + .1), OAKD) for x in (x0, x1)]; [slim(((x0 + x1) / 2, y_ - .02, z), (x1 - x0, .34, .1), OAKD) for z in (z0, z1)]
    # what was screwed down still hangs on the floors
    with W.set(solid=False):
        W.put('table', 1.7, 4.2, -1.3, 20); [W.put('chair', 1.7 + math.sin(b) * .8, 4.2, -1.3 + math.cos(b) * .8, math.degrees(b) + 180, 1., c) for b, c in ((.5, '#c9584a'), (3.4, '#4f8a86'))]
        W.box((-1.4, 8.4, 1.45), (2., .5, 2.3), OAKD, bevel=.03); W.box((-1.4, 8.9, 1.45), (1.9, .25, 2.2), CLOTH('#efe6d2'), bevel=.06); W.box((-1.4, 8.95, 1.1), (1.96, .26, 1.5), CLOTH('#4f7f9a'), bevel=.05); W.box((1.8, 8.4, -2.3), (1.3, 2.1, .6), OAK, bevel=.03)
        W.lathe((1.5, 12.6, -1.3), [(.62, 0), (.78, .55), (.84, .6), (.78, .62), (.6, .1), (0, .08)], M('mosaic', '#f0ece2', 1.4, wet=.5), 16); W.pipe([(2.5, 12.6, -1.3), (2.5, 13.7, -1.3), (2.1, 13.7, -1.3), (2.05, 13.5, -1.3)], .04, BRZ, 6); W.lathe((-2.3, 12.6, 2.1), [(.24, 0), (.18, .3), (.3, .42), (.22, .44), (0, .3)], WHITE, 12)
        W.box((1.9, 16.8, 2.2), (1.4, 2.4, .5), OAKD, bevel=.03); [W.box((1.9, 17.2 + j * .55, 2.0), (1.2, .42, .2), M('panel', c, 1.), bevel=0) for j, c in enumerate(('#a8452f', '#2f5f7f', '#d9a02c'))]
    hard(-2.4, -.4, 8.4, 9.15, .3, 2.6, WOOD); hard(1.15, 2.45, 8.4, 10.5, -2.6, -2., WOOD); hard(.8, 2.25, 12.6, 13.2, -2.1, -.5, WOOD); hard(1.2, 2.6, 16.8, 19.2, 1.95, 2.45, WOOD)
    # pictures: on the wall once, on the floor now
    with W.at(-SW + ST, 0, 0, 90): [pic(k_, x_, y_, w_, h_, z=.02) for k_, x_, y_, w_, h_ in (('dance', 1.2, 5.7, .8, 1.07), ('regatta', -1.2, 10.9, .9, 1.2), ('lost', .9, 14.9, .6, .8), ('nopark', -1.8, 18.2, .6, .8))]
    # the roof, its ridge along z
    H_ = 4.7; Zr = SD + .3
    for s in (-1, 1):
        e = .35 if s > 0 else 0.; yb = SH - e * H_ / SW; a, b = (Zr, -Zr) if s > 0 else (-Zr, Zr); P = [V(s * (SW + e), yb, a), V(s * (SW + e), yb, b), V(0, SH + H_, b), V(0, SH + H_, a)]
        with W.set(solid=False): courses(lambda u, v: (P[0] * (1 - u)[:, None] + P[1] * u[:, None]) * (1 - v)[:, None] + (P[3] * (1 - u)[:, None] + P[2] * u[:, None]) * v[:, None], 16, lambda v: 2 * Zr, TILEN, seed=s + 41)
        W.quad(*[P[i] - V(s * .07, .07, 0) for i in (1, 0, 3, 2)], BOARD)
        with W.set(show=False, solid=True): W.quad(*P, WOOD)
        with W.at(0, 0, 0, 0 if s > 0 else 180): W.mesh([(-SW, SH, SD), (SW, SH, SD), (0, SH + H_, SD)], [[0, 1, 2]], [(-SW, SH), (SW, SH), (0, SH + H_)], SC); W.mesh([(-SW, SH, SD - .1), (SW, SH, SD - .1), (0, SH + H_, SD - .1)], [[0, 2, 1]], [(-SW, SH), (SW, SH), (0, SH + H_)], WHITE)
    for z_ in (-Zr, Zr): [W.beam((s * (SW + (.35 if s > 0 else 0)), SH - (.35 if s > 0 else 0) * H_ / SW - .02, z_), (0, SH + H_ - .02, z_), .24, .07, PAINT('#efe6d4'), bevel=0, solid=False) for s in (-1, 1)]
    slim((1.7, SH + 1.2, -1.7), (.8, 2.8, .8), BRK, solid=False); hard(1.3, 2.1, SH + 1.4, SH + 4., -2.1, -1.3, BRK)
# what was loose slid down: steps to the holes
def slid(x, y, z, sx, sy, sz, m, a=0): W.box((x, y, z), (sx, sy, sz), m, a=a, bevel=.04)
slid(-25.5, 3.5, 15.2, 2.4, 1.2, 1.9, OAK); slid(-26., 4.7, 15.5, 1.3, 1.15, 1.2, OAKD, 8); slid(-34.2, 3.5, 15.2, 1.7, .95, 1.5, WHTP, -6); slid(-38.5, 3.5, 11.7, 1.9, 1.3, 1.6, OAKD); slid(-38.9, 4.8, 11.8, 1., 1.25, 1.2, OAK, 12); slid(-41.3, 4.2, 12.4, 1.1, 1.1, 1., M('wicker', '#c9b07a', .6))
hard(-39.55, -38.45, 6., 6.12, 11.2, 12.4, WOOD)
[glow_(*p) for p in ((-20.8, 7.3, 13.4, 3.), (-24.6, 7.6, 12.6, 4.), (-29.6, 7.4, 12.6, 4.), (-33.2, 7.2, 13.6, 4.), (-37.4, 7.4, 13.8, 5.), (-42, 6.9, 13.6, 2.))]
[W.light(x, 5.2, z, '#ffc27a', 7., 9.) for x, z in ((-24.6, 9.2), (-37.3, 18.2))]      # what falls out through its two openings shows the way
crates_(-20.6, 3.5, 15.2, 90, (2, 1), 'wwm'); crates_(-30.2, 3.5, 15.4, 0, (1,), 's'); crates_(-29.2, 3.5, 11.6, 20, (1,), 'w'); crates_(-32.4, 3.5, 11.4, 0, (1, 1), 'ww'); crates_(-29.6, 9.8, 15.6, 0, (3, 1), 'wwwm')
E_('lost', -42.6, 5.6, 13.6, id='n_front1'); foe('packer', -33.4, 3.5, 13.2, 90, 'bath'); foe('packer', -30, 3.5, 13, 90, 'bath'); E_('check', -37.6, 3.5, 13.4, 0, id='sleeper', r=2.6)
for e_ in W.ents:       # its lamps and the robots' work lamps on the square are the only ones that still burn: a district of its own, lit from the start (front.js)
    if e_['k'] == 'districts' and e_['L'][0][0] != 'sleeper': e_['L'].insert(0, ['sleeper', [-51., -17., 4.5, 31.6], [-31, 14]])

# ================================================================ the walker, drawn where it kneels at last, standing. Its solid shape goes to the game as triangles
WX, WZ, WF = -37.5, 24.2, F + 4.9; HX, HZ = 3.5, 2.7; LEG = (3.9, 3.35)
k0_ = len(W.P); W.group = 'own:walker'
with W.at(WX, 0, WZ):
    plank_floor(-HX - .1, HX + .1, -HZ - .1, HZ + .1, WF, M('planks', '#a87e55', 1.6, wear=.4), .3)
    [W.beam((-5.2, F + 4.45, s * 2.8), (5.2, F + 4.45, s * 2.8), .28, .36, JACK, bevel=0) for s in (-1, 1)]; [W.beam((x, F + 4.42, -3.), (x, F + 4.42, 3.), .24, .3, JACKD, bevel=0) for x in (-5., -2.2, 2.2, 5.)]
    for s in (-1, 1): W.box((0, WF - .12, s * 3.45), (2.6, .12, 1.4), BOARD, bevel=0); W.box((0, WF - .5, s * 4.35), (2.2, .12, .6), BOARD, bevel=0); [bar((x, WF - .06, s * 3.2), (x, WF - .44, s * 4.4), .07, JACKD) for x in (-1., 1.)]
    shell_(-HX, HX, -HZ, HZ, WF, 3., stucco(SKYB, .08), PAPER.but(tint='#d8c49a'), S=[(-.85, .85, 0, 2.4), (-2.9, -1.7, .9, 2.2), (1.7, 2.9, .9, 2.2)], N=[(-.85, .85, 0, 2.4), (-2.9, -1.7, .9, 2.2), (1.7, 2.9, .9, 2.2)], Ea=[(-.8, .8, .8, 2.2)], We=[(-.8, .8, .8, 2.2)], t=.2)
    gable(-HX, HX, -HZ, HZ, WF + 3., 1.9, TILE, stucco(SKYB, .08), .3, 51)
    [pane(s * 2.3, WF + .9, q_ * (HZ - .1), 0 if q_ > 0 else 180, 1.2, 1.3) for s in (-1, 1) for q_ in (-1, 1)]; [pane(s * (HX - .1), WF + .8, 0, s * 90, 1.6, 1.4) for s in (-1, 1)]
    with W.set(solid=False):
        W.box((2.3, WF, -1.7), (1.9, .5, 1.3), OAKD, bevel=.03); W.box((2.3, WF + .5, -1.7), (1.8, .22, 1.2), CLOTH('#c9584a'), bevel=.05); W.box((-2.9, WF, 1.5), (.7, 1.9, 1.5), OAK, bevel=.03); W.lathe((-2.4, WF, -1.5), [(.24, 0), (.05, .08), (.03, .68), (.5, .71), (.5, .76), (0, .76)], OAK, 12); W.lathe((-2.4, WF + .76, -1.5), [(.10, 0), (.13, .08), (.06, .16), (0, .17)], BRZ, 9)
        W.quad((-1.4, WF + .012, 1.2), (1.4, WF + .012, 1.2), (1.4, WF + .012, -1.2), (-1.4, WF + .012, -1.2), CLOTH('#a8452f'))
        slim((2.2, WF + 3.3, -.9), (.65, 1.9, .65), BRK)
W.group = 'main'
SHAPE_ = np.concatenate([p['v'][p['t']] for p in W.P[k0_:] if p['solid']]) - V(WX, WF, WZ)
for p_ in W.P[k0_:]: p_['solid'] = False
W.P[k0_:] = [p for p in W.P[k0_:] if p['show']]
W.light(WX, WF + 2.3, WZ, '#ffc27a', 3.4, 8.); W.light(WX, WF + 1.8, WZ + 3.6, '#ffc27a', 1.6, 6.); W.light(WX, F + 3.8, WZ, '#ffc27a', 3., 9.)
for g_, L_ in (('a', ((1, 1), (-1, -1))), ('b', ((1, -1), (-1, 1)))):       # two and two feet go together
    with W.set(group='own:foot_' + g_, solid=False):
        for sx, sz in L_: x, z = WX + sx * LEG[0], WZ + sz * LEG[1]; W.lathe((x, F, z), [(1.15, 0), (1.15, .18), (.8, .36), (.3, .5), (.22, .8)], JACKD, 14, smooth=False); W.cyl((x, F + .5, z), .15, 5.5, M('steel', '#c9ced2', 1.2, wear=.2), 8, bevel=0)
    with W.set(group='own:slide_' + g_, solid=False):
        for sx, sz in L_: x, z = WX + sx * LEG[0], WZ + sz * LEG[1]; W.box((x, F + 3.7, z), (.62, 1.5, .62), JACK, bevel=.04); W.box((x, F + 4.38, WZ + sz * 3.05), (.9, .5, .5), JACKD, bevel=0); W.box((x, F + 4.1, z + sz * .33), (.34, .5, .06), RIB, bevel=0)
E_('walker', WX, WF, WZ, 0, ground=F, x0=-46.4, lo=-47.2, hi=-28.8, legs=[LEG[0], LEG[1]], shape=np.round(SHAPE_, 2).ravel().tolist())
# ================================================================ the robots' work lamps, cold and white: they need light for their loot, and one sees who one fights
def work_lamp(x, z, a, k=9., r=15.):
    with W.at(x, F, z, a):
        with W.set(solid=False): [bar((math.sin(q) * .75, 0, math.cos(q) * .75), (0, 1.5, 0), .07, JACKD) for q in (0, 2.09, 4.19)]; W.cyl((0, 1.4, 0), .05, 1.9, JACK, 6, bevel=0); W.box((0, 3.15, 0), (1.5, .5, .3), JACK, bevel=.03)
        for s in (-1, 1): W.put('bulb', s * .38, 3.4, .2, 0, 1.7)
        W.light(0, 3.3, 1.4, '#d6e6ff', k, r)
    hard(x - .3, x + .3, F, F + 3.6, z - .3, z + .3, IRON)
for q_ in ((-44.4, 30.9, 170), (-32.6, 30.9, 190), (-22.3, 23.2, -90), (-49.8, 17.8, 60), (-28., 6.4, 20, 5., 11.)): work_lamp(*q_)
# ================================================================ the square: the fight, the bolt, the pelican's post
E_('zone', -38.4, F, 23.9, id='square', size=[17.4, 11, 8.6], music='fight')
for t, x, z, w_ in (('packer', -46, 21, 0), ('packer', -42, 28.6, 0), ('packer', -33, 29, 0), ('packer', -29, 21, 0), ('mover', -50, 24, 0), ('mover', -27, 28, 0),
                    ('mover', -49, 29, 1), ('mover', -27.5, 22, 1), ('mover', -39, 29.4, 1), ('drone', -44, 20, 1), ('drone', -31, 27, 1), ('packer', -52, 21, 1), ('packer', -35, 20, 1),
                    ('shaker', -50, 26, 2), ('lifter', -28, 24, 2), ('packer', -44, 29, 2), ('packer', -36, 29, 2), ('packer', -40, 19.4, 2), ('drone', -46, 24, 2), ('packer', -31, 20, 2)): foe(t, x, F, z, 180 if z > 24 else 0, 'square', w_)
E_('valve', -29.4, F + .02, 24.2, 90, id='lamps_front', lamps='front', after='square'); E_('neighbor', -20.3, F, 27.7, -90, id='pelican_front', who='pelican', r=20)
crates_(-54.4, F, 28.8, 90, (3, 1), 'waww'); crates_(-26.4, F, 30.6, 0, (2, 1), 'sww'); crates_(-53.6, F, 14.6, 0, (3, 2), 'wwmaw'); crates_(-49.6, F, 14.2, 20, (1,), 's')
# ================================================================ the bakery on its stilts, west of the square
casa(-55.2, 30.4, 90, 8.2, 8.2, 6.4, CREAM, 'dome', 'door', TILET, '#a8452f', 304, y=F + 5.4, foot=.05, back=1); plank_floor(-59.5, -50.9, 26.1, 34.7, F + 5.36, JACKD, .4); stilts((-58.4, -52), (27.2, 33.6), F + 4.96, .22); W.light(-55, F + 4.3, 30.4, '#ffc27a', 3.)
# ================================================================ the cafe on stilts, its floor just above the chandler's roof
CX0, CX1, CZ0, CZ1, CY = -42.4, -31.4, 42.5, 50.9, 9.
# the chandler's wall was never seen from here
W.quad((-43, F, 42.03), (-31, F, 42.03), (-31, 9.2, 42.03), (-43, 9.2, 42.03), stucco(CREAM), solid=False)
# its floor has a hole where the stove went through
for x0, x1, z0, z1 in ((CX0, -39.4, CZ0, CZ1), (-37.2, CX1, CZ0, CZ1), (-39.4, -37.2, CZ0, 46.4), (-39.4, -37.2, 48.6, CZ1)): plank_floor(x0, x1, z0, z1, CY, None, .3)
with W.set(solid=False): [bar((x, CY - .5, CZ0), (x, CY - .5, CZ1), .3, JACK) for x in (-41.8, -36.6, -32)]; [bar(a, b, .05, BOARD) for a, b in (((-39.4, CY - .1, 47), (-38.8, CY - .5, 47.1)), ((-37.2, CY - .1, 48), (-37.9, CY - .4, 47.8)), ((-38.4, CY - .1, 48.6), (-38.3, CY - .6, 48.1)))]
stilts((-41.8, -36.6, -32), (43.2, 50.2), CY - .5, .2)
shell_(CX0, CX1, CZ0, CZ1, CY, 4.1, stucco(CORAL, .08), PAPER.but(tint='#e0cfa4'), N=[(-1., 1., 0, 2.6), (2.4, 4.2, .9, 2.4)], S=[(-4., -2., .9, 2.6), (-1, 1, .9, 2.6), (2, 4, .9, 2.6)], Ea=[(-3., -.4, .7, 2.9), (.4, 3., .7, 2.9)], We=[(-1., 1., 0, 2.6)])
xm_, zm_ = (CX0 + CX1) / 2, (CZ0 + CZ1) / 2
[pane(xm_ + x, CY + .9, CZ1 - .13, 0, 2., 1.7) for x in (-3, 0, 3)]; pane(xm_ - 3.3, CY + .9, CZ0 + .13, 180, 1.8, 1.5); [pane(CX1 - .13, CY + .7, zm_ + z, 90, 2.6, 2.2) for z in (-1.7, 1.7)]
gable(CX0, CX1, CZ0, CZ1, CY + 4.1, 2.7, TILE, stucco(CORAL, .08), .4, 61); W.box((xm_, CY + 4., zm_), (CX1 - CX0 - .5, .1, .24), OAKD, bevel=0, solid=False)
W.box((-37, 8.4, 42.1), (2.4, .3, .8), OAK, bevel=0); plank_floor(-44.8, CX0, 45, 48.4, CY, None, .2); [bar((-44.6, CY - .2, z), (CX0, CY - 1.6, z), .1, JACKD) for z in (45.3, 48.1)]; rails([(CX0 - .05, 45.1), (-44.7, 45.1)], CY, .95, IRG)
# inside: the counter, a shelf over it with a tin, tables that stayed
W.box((-33.6, CY, 49.7), (3.6, 1.05, .8), PAINT('#2f5f5a'), bevel=0); W.box((-33.6, CY + 1.05, 49.7), (3.8, .08, 1.), OAK, bevel=.02); W.box((-41.2, CY, 49.9), (1.8, 1.3, 1.3), OAKD, bevel=.03); W.box((-39.6, CY + 2.3, 50.2), (5.2, .12, 1.0), OAK, bevel=0); [bar((x, CY + 2.3, 50.0), (x, CY + 1.7, 50.6), .07, IRN) for x in (-41.8, -39.4, -37.3)]
[(W.put('table', x, CY, z, a), [W.put('chair', x + math.sin(b) * .8, CY, z + math.cos(b) * .8, math.degrees(b) + 180, 1., c) for b, c in ((a, '#c9584a'), (a + 2.4, '#4f8a86'))], hard(x - .35, x + .35, CY, CY + .75, z - .35, z + .35, WOOD)) for x, z, a in ((-33.4, 45.2, 1.), (-40.8, 44.2, 2.6))]; [W.put('jar', -34.8 + k * .3, CY + 1.13, 49.7, 0, 1.6, c) for k, c in enumerate(('#c4552f', '#d9a441', '#6f9a4c'))]
[glow_(x, CY + 3., z, 4., 9., .95) for x, z in ((-34, 46.6), (-40.4, 45))]; W.light(-38.3, F + 4.6, 47.4, '#ffc27a', 4.); E_('lost', -37.6, CY + 2.42, 50.2, id='n_front2'); crates_(-41.4, CY, 47.8, 90, (1,), 'a'); crates_(-32.4, CY, 43.4, 0, (1, 1), 'wm')
# ================================================================ the robots' crane, and what still hangs from it: the step from the cafe to the salon
MX, MZ, MY = -44.6, 56.2, 25.
with W.set(solid=False):
    P_ = [(MX + a * .6, MZ + b * .6) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; [bar((x, F, z), (x, MY, z), .14) for x, z in P_]
    for k in range(9): y0_, y1_ = F + k * 2.4, F + (k + 1) * 2.4; [bar((*P_[i][:1], y0_ if (i + k) % 2 else y1_, P_[i][1]), (P_[(i + 1) % 4][0], y1_ if (i + k) % 2 else y0_, P_[(i + 1) % 4][1]), .07) for i in range(4)]
    W.box((MX, MY, MZ), (1.8, 1.6, 1.8), JACK, bevel=.05); W.box((MX + .2, MY + .3, MZ + .95), (1., .9, .06), M('plain', '#33505c', 1), bevel=0)
    TIP, TAIL = V(-50.2, MY + 1.2, 46.4), V(-41.2, MY + 1.2, 62.); [W.beam(tuple(TAIL + V(0, y, 0)), tuple(TIP + V(0, y, 0)), .16, .16, JACK, bevel=0) for y in (0, 1.)]; [bar(tuple(TAIL + (TIP - TAIL) * (i / 9) + V(0, i % 2, 0)), tuple(TAIL + (TIP - TAIL) * ((i + 1) / 9) + V(0, 1 - i % 2, 0)), .07) for i in range(9)]; W.box(tuple(TAIL - V(0, 1.4, 0)), (1.8, 1.6, 1.6), JACKD, bevel=.05)
slim((MX, F, MZ), (2.2, .5, 2.2), CONC); hard(MX - .7, MX + .7, F, MY, MZ - .7, MZ + .7, IRON)
container(-48.2, 8.45, 49.7, 90, '#3b6fd6', 6., 2.5, True)
with W.set(solid=False): [W.pipe([(-48.2 + a * 1.1, 10.95, 49.7 + b * 2.8), (-48.2, 15.6, 49.7)], .03, IRN, 4, ends=False) for a in (-1, 1) for b in (-1, 1)]; W.box((-48.2, 15.5, 49.7), (.5, .7, .5), JACK, bevel=.04); W.pipe([(-48.2, 16.2, 49.7), (-48.2, MY + 1.2, 49.6)], .035, IRN, 4, ends=False)
# ================================================================ the salon, highest of all
LX0, LX1, LZ0, LZ1, LY = -58.6, -51., 53.6, 59., 13.6
plank_floor(LX0, LX1, LZ0, LZ1, LY, None, .3); plank_floor(LX1, -49.2, LZ0, LZ1, LY, None, .2); stilts((LX0 + .6, LX1 - .6), (LZ0 + .5, LZ1 - .5), LY - .3, .22); [bar((-49.4, LY - .2, z), (LX1 - .4, LY - 2., z), .1, JACKD) for z in (LZ0 + .3, LZ1 - .3)]
shell_(LX0, LX1, LZ0, LZ1, LY, 3.3, stucco(MINT, .08), PAPER.but(tint='#c9d6cf'), Ea=[(-1., .9, 0, 2.5)], N=[(-1., 1., .9, 2.4)], We=[(-1.2, 1.2, .9, 2.4)], S=[(-2.6, -1., .9, 2.4)]); pane(-54.8, LY + .9, LZ0 + .13, 180, 2., 1.5); pane(LX0 + .13, LY + .9, 56.3, -90, 2.4, 1.5); pane(-56.6, LY + .9, LZ1 - .13, 0, 1.6, 1.5)
gable(LX0, LX1, LZ0, LZ1, LY + 3.3, 2.2, TILE, stucco(MINT, .08), .35, 71)
rails([(-49.25, 54.7), (-49.25, 56.9)], LY, .95, IRG); rails([(-49.3, LZ1 - .05), (LX1, LZ1 - .05)], LY, .95, IRG)      # the string of lamps starts far from where he climbs up
with W.set(solid=False): [(W.lathe((x, LY, 58.2), [(.3, 0), (.06, .08), (.05, .45), (.3, .5), (.32, .6), (0, .6)], PAINT('#a8452f'), 12), W.box((x, LY + .6, 58.45), (.6, .7, .1), PAINT('#a8452f'), bevel=.02)) for x in (-57, -55.6)]
W.box((-55.6, LY, 54.5), (2.6, .9, .7), PAINT('#2f5f7f'), bevel=.02); glow_(-54.8, LY + 2.6, 56.2, 4., 8., .7); W.light(-49.8, LY + 2., 55, '#ffc27a', 2.4); E_('lost', -57.4, LY + .5, 56.4, id='n_front3'); crates_(-52, LY, 58.2, 0, (1, 1), 'mw')
with W.set(solid=False), W.at(LX1 + .02, LY + 2.62, 57.6, 90): W.box((0, 0, .04), (1.8, .5, .06), PAINT('#a8452f'), bevel=0); pic('hair', 0, .25, 1.7, .44, z=.08)
# down again: a string of lamps past the cafe on to the promenade
E_('rail', 0, 0, 0, pts=[[-48.6, 14.9, 57.9], [-46., 14.6, 58.1], [-41., 12.9, 57.], [-34., 10.7, 53.8], [-28., 8.7, 51.6], [-24., 6.7, 48.6], [-22.8, 5.1, 43.6]], id='salon', free=1)
for e_ in W.ents:
    if e_['k'] == 'rail' and e_.get('id') in ('string', 'salon'): lamps_(e_['pts'])
    if e_['k'] == 'rail' and e_.get('id') == 'goods': c_, s_ = curve(e_['pts']); W.pipe(c_ - V(0, .1, 0), .1, M('panel', '#ffc93f', 1.), 8, solid=False)
# ================================================================ the house in the sea, off the end of the bending pier
with W.at(7., -2.2, 30.6, R=rot(5, 12, -6)): casa(0, 0, -90, 8., 8., 5.6, ROSE, 'flat', 'door', TILE, '#3f5f8f', 318, y=0, foot=3.); slim((1.6, 5.6, -1.8), (1.9, 1.3, 1.6), BRK); W.lathe((-1.9, 5.6, 2.1), [(.9, 0), (.9, 1.5), (0, 1.9)], M('planks', '#8a6a4a', 1., wear=.4), 14); q_ = W.world(1.6, 6.95, -1.8); W.light(-3.2, 7., 0, '#ffc27a', 3.)
E_('lost', *q_, id='n_front4')
# ================================================================ who else is about, and boxes
for t, x, y, z, a, id_ in (('packer', -33, F + .16, -4, 180, 'fish'), ('packer', -31, F + .16, 1, 180, 'fish'), ('packer', -37, F + .16, 3, 180, 'fish'), ('drone', -24, F, 3, 180, 'fish'), ('shaker', -36, F, 47, 180, 'cafe'), ('packer', -26.6, F, 46, 180, 'cafe'), ('packer', -26, F, 58, 180, 'cafe'), ('mover', -53, 8.4, 39.6, 0, 'cafe'), ('packer', -36, 8.4, 38, 0, 'cafe')): foe(t, x, y, z, a, id_)
crates_(-44.6, F, -13.4, 0, (3, 2, 1), 'wwwwwa'); crates_(-24.6, F, -13, 90, (2, 1), 'wws'); crates_(-22, F, 8.2, 0, (2, 1), 'wwa'); crates_(-46, F, 52.8, 0, (2, 1), 'wwm'); crates_(-26, F, 71.6, 0, (3, 2), 'wwwwm'); crates_(-41, 8.4, 40.9, 0, (2,), 'ww'); crates_(10.4, 2.98, 64.4, 30, (2, 1), 'wwm'); crates_(-53.4, 8.4, 36, 0, (2, 1), 'was'); crates_(-2.6, 2.75, 1.6, 0, (2,), 'ww')
E_('check', -31.4, F, 54.6, 0, id='cafe', r=5)
# ================================================================ finer light in and on the houses one enters: with few points on a wall it falls in hard bands
near_was = near
def near(c):
    d = near_was(c); x, y, z = c.T
    for x0, x1, y0, y1, z0, z1 in ((LX0, LX1, LY - .5, LY + 6, LZ0, LZ1), (CX0, CX1, CY - .5, CY + 7, CZ0, CZ1), (-41.4, -33.6, WF - .5, WF + 5.2, 21.2, 27.2), (-44.6, SX + .2, F, F + 6.9, 10., 17.)): d = np.where((x > x0 - .1) & (x < x1 + .1) & (y > y0) & (y < y1) & (z > z0 - .1) & (z < z1 + .1), np.minimum(d, 3), d)
    return d
