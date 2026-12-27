# the opening and the cake shop: the wheel out of the clock, the table that comes for it, its sunshade, and the balloon they arrive in
BRASS_, WICKER, WOOD_ = M('steel', '#d9a04a', 1.2, wear=.35), M('planks', '#c98f58', .9), M('planks', '#a86a42', 1.2)
def part_wheel(w):      # flat, its middle at 0, 1.7 m to the tips of its teeth
    lo = w.low; n = 28 if lo else 56; w.lathe((0, -.11, 0), [(1.20, 0), (1.50, 0), (1.52, .03), (1.52, .19), (1.50, .22), (1.20, .22), (1.18, .19), (1.18, .03), (1.20, 0)], BRASS_, n)
    for i in range(16): t = i * pi / 8; w.box((sin(t) * 1.58, -.10, cos(t) * 1.58), (.26, .20, .30), BRASS_, a=math.degrees(t), bevel=0 if lo else .025)
    for i in range(5): t = i * 2 * pi / 5; w.box((sin(t) * .76, -.07, cos(t) * .76), (.20, .14, 1.0), BRASS_, a=math.degrees(t), bevel=0 if lo else .03)
    w.lathe((0, -.14, 0), [(0, 0), (.34, 0), (.36, .03), (.36, .25), (.30, .28), (.16, .28), (.16, .20), (0, .20)], BRASS_, 12 if lo else 28)
    if not lo: [w.lathe((sin(t) * 1.35, .11, cos(t) * 1.35), [(.05, 0), (.045, .025), (0, .035)], CHR, 8) for t in np.linspace(0, 2 * pi, 17)[:-1]]
kind('part_wheel', part_wheel, 26)
def c_foot(w): w.lathe((0, 0, 0), [(.42, 0), (.42, .05), (.10, .10), (.08, .80), (.22, .86), (0, .86)], DARK, 8 if w.low else 20)
kind('c_foot', c_foot, 18)
def c_table(w):         # the new one: big, pink and white, on six castors, with a pole for its sunshade
    n = 16 if w.low else 40; w.lathe((0, .86, 0), [(0, 0), (1.45, 0), (1.52, .04), (1.52, .10), (1.46, .13), (0, .13)], M('panel', '#ff9fc0', 1.4, wear=.1), n); w.lathe((0, .992, 0), [(1.12, 0), (1.12, .006), (0, .006)], M('panel', '#fff4ea', 1.4, wear=.1), n)
    for i in range(3 if w.low else 6): t = i * 2 * pi / (3 if w.low else 6); w.beam((sin(t) * .35, .84, cos(t) * .35), (sin(t) * 1.05, .10, cos(t) * 1.05), .08, .08, PAINTW); w.lathe((sin(t) * 1.05, 0, cos(t) * 1.05), [(0, 0), (.09, .02), (.09, .14), (0, .16)], DARK, 6 if w.low else 10)
    w.lathe((0, .9, 0), [(.045, 0), (.045, 2.6), (0, 2.62)], PAINTW, 6 if w.low else 12)
kind('c_table', c_table, 22)
def c_shade(w):         # open, hung at the top of the pole
    a, b = M('cloth', '#ff7fa8', 1.4), M('cloth', '#fff2e4', 1.4); prof = [(2.55, -.86), (2.45, -.70), (1.7, -.32), (.8, -.07), (0, 0)]
    for i in range(12): w.lathe((0, 0, 0), prof, (a, b)[i % 2], 1 if w.low else 3, i * 30, i * 30 + 30); w.lathe((0, -.02, 0), prof[::-1], (a, b)[i % 2], 1 if w.low else 3, i * 30, i * 30 + 30)
    w.lathe((0, -.02, 0), [(.09, 0), (.06, .12), (0, .2)], CHR, 8)
    if not w.low: [w.beam((0, -.45, 0), (sin(t) * 1.7, -.36, cos(t) * 1.7), .03, .03, PAINTW, bevel=0) for t in np.linspace(0, 2 * pi, 7)[:-1]]
kind('c_shade', c_shade, 22)
def c_balloon(w):       # its basket stands on 0; the floor in it is at .10
    lo = w.low; R = 3.6; Y0 = 4.6; cols = [M('cloth', c, 2.) for c in ('#f2684a', '#fff0d8')]; t = np.linspace(-.42 * pi, pi / 2, 7 if lo else 14); prof = [(R * cos(k) * (1. if k > 0 else 1 + .10 * sin(k)), Y0 + R * 1.2 + R * (1.02 if k > 0 else 1.2) * sin(k)) for k in t]; prof[-1] = (.001, prof[-1][1])
    for i in range(12): w.lathe((0, 0, 0), prof, cols[i % 2], 1 if lo else 3, i * 30, i * 30 + 30)
    w.lathe((0, Y0 + R * 1.14, 0), [(R * 1.0, 0), (R * 1.025, R * .02), (R * 1.025, R * .10), (R * 1.0, R * .12)], M('cloth', '#f4c04a', 2), 20 if lo else 40)
    w.box((0, 0, 0), (1.9, .10, 1.9), WOOD_, bevel=0)
    for s in (-1, 1): w.box((s * .92, .08, 0), (.08, .86, 1.92), WICKER, bevel=.02); w.box((0, .08, s * .92), (1.92, .86, .08), WICKER, bevel=.02); w.beam((s * .92, .96, -.98), (s * .92, .96, .98), .13, .10, M('canvas', '#8a4a35', .7)); w.beam((-.98, .96, s * .92), (.98, .96, s * .92), .13, .10, M('canvas', '#8a4a35', .7))
    for sx in (-1, 1):
        for sz in (-1, 1): w.beam((sx * .92, .9, sz * .92), (sx * .75, Y0 + .5, sz * .75), .035, .035, WOOD_, bevel=0)
    w.box((-.55, .10, .55), (.62, .62, .62), M('planks', '#d8a878', 1.), a=8, bevel=.03)
kind('c_balloon', c_balloon, 60)
