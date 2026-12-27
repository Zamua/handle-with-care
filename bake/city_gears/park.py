# What moves in the park: the pendulum of the big clock (origin: the pin at the top of the rod; the bob's middle hangs 12.3 below it, its radius is 1.5, it looks to +z and -z), the plank the children tied to it, the swan, the ropes it hangs from later, and the lamp under a Spotter
BRASS, GILT, WOODP, WHITE = M('steel', '#e8b04a', 1.2), M('steel', '#ffd27a', .8), M('planks', '#c98f58', 1.2, wear=.3), M('panel', '#fff8ec', 1.8)
def part_pendulum(w):
    n = 18 if w.low else 48; L = 12.3; w.box((0, -L + 1.2, 0), (.17, L - 1.2, .09), BRASS, bevel=0); w.box((0, -L + 1.3, .05), (.05, L - 1.6, .02), GILT, bevel=0); w.box((0, -L + 1.3, -.05), (.05, L - 1.6, .02), GILT, bevel=0); w.lathe((0, 0, -.16), [(0, 0), (.26, 0), (.30, .06), (.30, .26), (.26, .32), (0, .32)], BRASS, 10 if w.low else 20, R=rot(90)); w.box((0, -.9, 0), (.34, .7, .12), BRASS, bevel=.03)
    # the bob: two shallow bowls with a rim, rings and a seven-pointed sun on both sides
    for s in (1, -1): w.lathe((0, -L, 0), [(1.5, 0), (1.47, .07), (1.40, .10), (1.36, .07), (1.0, .17), (.96, .21), (.90, .17), (.4, .22), (.36, .28), (0, .30)], BRASS, n, R=rot(90 * s))
    if not w.low:
        for s in (1, -1):
            for i in range(7): a = i / 7 * 2 * pi; w.mesh([(sin(a) * .88 * s, -L + cos(a) * .88, s * .235), (sin(a + .16) * .42 * s, -L + cos(a + .16) * .42, s * .30), (sin(a - .16) * .42 * s, -L + cos(a - .16) * .42, s * .30)], [[0, 1, 2] if s < 0 else [0, 2, 1]], [(0, 0), (1, 0), (0, 1)], GILT); w.mesh([(sin(a) * .88 * s, -L + cos(a) * .88, s * .235), (sin(a + .16) * .42 * s, -L + cos(a + .16) * .42, s * .30), (sin(a - .16) * .42 * s, -L + cos(a - .16) * .42, s * .30)], [[0, 2, 1] if s < 0 else [0, 1, 2]], [(0, 0), (1, 0), (0, 1)], GILT)
        w.lathe((0, -L - 1.46, 0), [(0, -.36), (.07, -.24), (.12, -.10), (.08, 0)], GILT, 12)
kind('part_pendulum', part_pendulum, 60)
def seat(w):                 # origin: the middle of the plank's top. The ropes meet at the pin through the bob, 2.1 up
    for i in range(3 if w.low else 5): k = 3 if w.low else 5; w.box((-1.3 + 2.6 * (i + .5) / k, -.14, 0), (2.6 / k - .02, .14, 3.4), WOODP, bevel=.015)
    [w.box((0, -.24, z), (2.4, .10, .16), DARK, bevel=0) for z in (-1.2, 1.2)]; w.pipe([(0, 2.1, -.75), (0, 2.1, .75)], .07, CHR, 6)
    for sx in (-1, 1):
        for sz in (-1, 1): w.pipe([(sx * 1.2, -.05, sz * 1.62), (sx * .6, 1.05, sz * 1.15), (0, 2.1, sz * .70)], .035, M('cloth', '#d9b98a', .5), 4 if w.low else 6); w.lathe((sx * 1.2, -.02, sz * 1.62), [(.07, 0), (.085, .05), (0, .1)], M('cloth', '#d9b98a', .5), 6)
kind('park_seat', seat, 30)
def swan(w):                 # origin: the ground of its hull's floor; its deck is .40 up, its lowest point 1.6 down. It looks to +z
    hull(w, [(-2.75, .16, .25, .85, .1), (-2.3, .62, -.55, .72, .1), (-1.6, 1.12, -1.05, .34, .0), (-.2, 1.34, -1.32, .34, .0), (1.1, 1.18, -1.20, .34, .0), (1.9, .70, -.75, .40, .1), (2.3, .26, -.10, .30, .2)], WHITE, 26, 2.3)
    # the floor, a red edge round it, and two benches
    P = [(-.62, -1.75), (.62, -1.75), (.98, -1.0), (1.06, .3), (.80, 1.35), (-.80, 1.35), (-1.06, .3), (-.98, -1.0)]; w.slab(P[::-1], .345, .40, WOODP); [w.beam((P[i][0] * 1.04, .46, P[i][1] * 1.04), (P[(i + 1) % 8][0] * 1.04, .46, P[(i + 1) % 8][1] * 1.04), .11, .18, M('paintwood', '#e2543f', 1.2, wear=.3), bevel=0) for i in range(8)]
    for z in (-1.42, 1.08): w.box((0, .78, z), (1.5, .06, .36), WOODP, bevel=0); [w.box((x, .38, z), (.08, .40, .30), WOODP, bevel=0) for x in (-.6, .6)]
    # tail feathers, neck, head
    for i, (x, h, a) in enumerate(((0, 1.15, 0), (-.34, .95, 14), (.34, .95, -14))): w.mesh([(x - .22, .45, -2.15), (x + .22, .45, -2.15), (x * 1.7, .45 + h, -2.95), (x, .55, -2.45)], [[0, 1, 2], [0, 2, 1], [1, 3, 2], [3, 0, 2]], [(0, 0), (1, 0), (.5, 1), (.5, 0)], WHITE)
    N = [(0, .0, 1.75), (0, .75, 2.18), (0, 1.65, 2.12), (0, 2.40, 1.72), (0, 3.05, 1.60), (0, 3.55, 1.86), (0, 3.62, 2.22)]
    from scipy.interpolate import CubicSpline as Cs
    k = 7 if w.low else 20; u = np.linspace(0, 1, k); w.pipe(Cs(np.linspace(0, 1, 7), np.array(N))(u), list(np.interp(u, [0, .2, .5, .8, 1], [.52, .38, .24, .22, .26])), WHITE, 8 if w.low else 16)
    hull(w, [(1.92, .16, 3.44, 3.80, .1), (2.10, .27, 3.36, 3.88, .1), (2.36, .25, 3.36, 3.84, .1), (2.58, .13, 3.42, 3.70, .1)], WHITE, 14, 2.2); hull(w, [(2.50, .14, 3.42, 3.66, .1), (2.72, .13, 3.40, 3.58, .1), (3.02, .06, 3.37, 3.46, .1)], M('plain', '#ff9a2e', 1), 10, 2.2); w.lathe((0, 3.64, 2.54), [(.15, 0), (.10, .08), (0, .10)], M('plain', '#22222a', 1), 10, R=rot(60)); [ball(w, (s * .235, 3.68, 2.30), .055, M('plain', '#17171f', 1), 9) for s in (-1, 1)]
    w.lathe((0, 1.10, 2.19), [(.42, 0), (.44, .06), (.38, .14)], M('plain', '#ffc23a', 1, .35), 10 if w.low else 20); pods(w, (0,), (-1.2, .9), .40, -1.52)
    if w.low: return
    [w.lathe((s * 1.12, .28, z), [(.0, 0), (.09, 0), (.09, .16), (0, .2)], GILT, 8) for s in (-1, 1) for z in (-1.2, 1.0)]; [w.box((s * 1.30, -.42, .55 - i * .85), (.05, .40, .50), M('paintwood', c, 1., wear=.3), bevel=0) for s in (-1, 1) for i, c in enumerate(('#ffd070', '#8fdccf', '#ff8fb4'))]
kind('park_swan', swan, 40)
def wing(w):                 # the right one, its hinge at the origin; the other is the same, turned
    n = 5
    for i in range(n): z0, z1 = .95 - i * .42, .95 - (i + 1) * .42 - .16; L = [1.5, 2.1, 2.35, 2.1, 1.6][i]; y = -.02 * i; w.mesh([(0, y, z0), (0, y, z1), (L, y + .30, z1 - .35), (L * .92, y + .30, z0 - .28)], [[0, 2, 1], [0, 3, 2], [0, 1, 2], [0, 2, 3]], [(0, 0), (.5, 0), (.5, L), (0, L)], WHITE)
    w.beam((0, .02, .9), (0, -.06, -1.25), .10, .12, GILT, bevel=0)
kind('park_wing', wing, 30)
def ropes(w):                # what the swan hangs from: from the pin down to the four rings on its back
    L = 13.5; [w.pipe([(0, 0, s * .5), (sz * 1.1, -L + 4.6, s * .98), (sz * 1.1, -L, s * 1.12)], .04, M('cloth', '#d9b98a', .5), 5) for s in (-1, 1) for sz in (-1, 1)]; w.pipe([(0, 0, -.6), (0, 0, .6)], .09, CHR, 7)
kind('park_ropes', ropes, 40)
def lamp(w):                 # hangs under the drone: a deep shade that looks down
    w.lathe((0, -.78, 0), [(.62, 0), (.60, .10), (.40, .42), (.20, .58), (.10, .74)], M('panel', '#3a4a66', 1.4, wear=.3), 12 if w.low else 26); w.lathe((0, -.76, 0), [(.12, .20), (.40, .16), (.58, .0)], HEAD, 12 if w.low else 26); w.lathe((0, -.80, 0), [(.60, .02), (.66, .02), (.66, .10), (.60, .12)], GD, 12 if w.low else 26)
kind('park_lamp', lamp, 20)
