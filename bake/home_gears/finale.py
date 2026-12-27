# The crane's arm, the house that hangs from it, and what stands in that house. Sizes as in src/places/home/house.js: 9 by 8 m, 4.2 high; (0, 0, 0) is the middle of its floor. Each wall is a piece of its own, because they fall outwards
YL_, CO, RP = M('paintwood', '#f0ad2c', 1.6, wear=.3), M('concrete', '#9a958a', 2.), M('plain', '#d0b98c', 1.)
OUT_, PAPER, STRIPE, TRIM, BOARD = M('plaster', '#e8b48f', 3.), M('plain', '#d8c58e', 1.), M('plain', '#c7ae72', 1.), M('paintwood', '#f3ead6', 1.4, wear=.2), M('planks', '#a9713f', 1.5, wear=.25); WOOD_, DARKW, CLOTH, CLOTH2 = M('paintwood', '#8a4f2b', 1.4, wear=.25), M('paintwood', '#5a3320', 1.4, wear=.25), M('plain', '#3f7f86', 1.), M('plain', '#d9634a', 1.); BR = M('plain', '#e0b04a', 1.)
HU, HW, HH, WT = 4.5, 4., 4.2, .22
def arm(w):
    """37 m out along +z, 9 m back with the weight; it turns on 0, 0, 0"""
    n = 7 if w.low else 20; L = 40.; step = L / n
    for x, y in ((-.9, 0), (.9, 0), (0, 1.7)): w.beam((x, y, -9), (x, y, L), .24, .24, YL_, bevel=0)
    for i in range(n):
        z = i * step
        for s in (-1, 1): w.beam((s * .9, 0, z), (0, 1.7, z + step / 2), .1, .1, YL_, bevel=0); w.beam((0, 1.7, z + step / 2), (s * .9, 0, z + step), .1, .1, YL_, bevel=0)
        w.beam((-.9, 0, z), (.9, 0, z + step), .09, .09, YL_, bevel=0)
    w.box((0, -1.6, -8), (2.6, 2.6, 2.), CO, bevel=0 if w.low else .1); w.box((1.9, -1.7, 1.2), (1.7, 2.1, 2.1), M('panel', '#3f6f7f', 1.4, wear=.4), bevel=0 if w.low else .12); w.box((1.9, -.9, 2.24), (1.4, .9, .06), LAMP, bevel=0)
    w.beam((0, 0, 0), (0, 4.6, 0), .4, .4, YL_, bevel=0); w.beam((0, 4.6, 0), (0, 1.8, 26), .08, .08, INK, bevel=0); w.beam((0, 4.6, 0), (0, 1.0, -8), .08, .08, INK, bevel=0); w.box((0, 4.6, 0), (.3, .3, .3), M('plain', '#ff4a30', 1., 3.), bevel=0)
kind('cr_arm', arm, 90)
def hook(w): n = 8 if w.low else 16; w.box((0, 0, 0), (.9, 1.1, .5), YL_, bevel=0 if w.low else .08); w.lathe((-.3, .7, 0), [(0, 0), (.42, 0), (.42, .16), (0, .16)], INK, n, R=rot(0, 0, -90)); w.pipe([(0, 0, 0), (0, -.4, 0), (.25, -.62, 0), (.1, -.9, 0), (-.22, -.8, 0)], .09, INK, 5 if w.low else 8)
kind('cr_hook', hook, 40); kind('cr_trolley', lambda w: (w.box((0, -.3, 0), (2.1, .34, 1.6), INK, bevel=0), w.box((0, -.5, 0), (.8, .3, .8), YL_, bevel=0)), 60)
kind('cr_rope', lambda w: w.box((0, 0, 0), (.07, 1., .07), RP, bevel=0), 60); kind('cr_lens', lambda w: w.lathe((0, 0, 0), [(0, .22), (.3, .17), (.5, 0)], M('plain', '#ffd98a', 1., 3.), 8 if w.low else 20, R=rot(0, 0, 90)), 60)
def wall(w, L, holes, door=False):
    """a wall that looks to +z: inside at z 0, outside at WT. L its length; holes: x0, x1, y0, y1"""
    xs = sorted({-L / 2, L / 2, *[h[0] for h in holes], *[h[1] for h in holes]}); ys = sorted({0, HH, *[h[2] for h in holes], *[h[3] for h in holes]})
    for a, b in zip(xs, xs[1:]):
        for c, d in zip(ys, ys[1:]):
            if any(h[0] <= (a + b) / 2 <= h[1] and h[2] <= (c + d) / 2 <= h[3] for h in holes): continue
            w.box(((a + b) / 2, c, WT * .72), (b - a, d - c, WT * .56), OUT_, bevel=0); w.box(((a + b) / 2, c, WT * .22), (b - a, d - c, WT * .44), PAPER, bevel=0)
            if not w.low and d - c > .7:
                k = int((b - a) / .5)
                for i in range(k): X = a + (i + .5) * (b - a) / k; w.quad((X + .07, c, -.004), (X - .07, c, -.004), (X - .07, d, -.004), (X + .07, d, -.004), STRIPE)
    for x0, x1, y0, y1 in holes:
        for X in (x0, x1): w.box((X, y0, WT / 2), (.12, y1 - y0, WT + .1), TRIM, bevel=0)
        w.box(((x0 + x1) / 2, y1 - .06, WT / 2), (x1 - x0 + .2, .14, WT + .14), TRIM, bevel=0)
        if y0 > .1:
            w.box(((x0 + x1) / 2, y0 - .06, WT / 2), (x1 - x0 + .24, .12, WT + .24), TRIM, bevel=0); n = max(2, round((x1 - x0) / .62)); [w.box((x0 + (x1 - x0) * i / n, y0, WT / 2), (.055, y1 - y0, .055), TRIM, bevel=0) for i in range(1, n)]; w.box(((x0 + x1) / 2, (y0 + y1) / 2, WT / 2), (x1 - x0, .055, .055), TRIM, bevel=0)
            if not w.low: [w.box((X, y0 - .2, -.05), (.34, y1 - y0 + .5, .07), CLOTH2, bevel=.03) for X in (x0 - .2, x1 + .2)]
    spans = [(-L / 2, L / 2)] if not door else [(-L / 2, -.95), (.95, L / 2)]
    for a, b in spans: w.box(((a + b) / 2, 0, -.02), (b - a, .2, .05), TRIM, bevel=0); w.box(((a + b) / 2, 0, WT + .03), (b - a, .5, .06), CO, bevel=0)
def frame(w, x, y, a, b, c): w.box((x, y, -.03), (a, b, .05), BR, bevel=0); w.box((x, y + .06, -.045), (a - .14, b - .12, .05), M('plain', c, 1.), bevel=0)
def w0(w):      # to +x: two windows
    with w.at(HU - WT, 0, 0, 90): wall(w, 2 * HW, [(-2.7, -1.1, 1.1, 2.7), (1.1, 2.7, 1.1, 2.7)]); frame(w, 0, 1.5, .8, 1., '#5f8f6a')
def w1(w):      # to -x: the door
    with w.at(-HU + WT, 0, 0, -90): wall(w, 2 * HW, [(-.95, .95, 0, 2.8), (2., 3.2, 1.2, 2.6)], True); frame(w, -2.2, 1.5, 1., .8, '#6d86b0'); w.box((0, 2.9, WT + .3), (2.6, .12, .8), M('planks', '#c4482e', 1.4), bevel=0)
def w2(w):      # to +z: one wide window
    with w.at(0, 0, HW - WT, 0): wall(w, 2 * (HU - WT), [(-1.3, 1.3, 1.1, 2.8)]); frame(w, 2.7, 1.6, .7, .9, '#b0705a'); frame(w, -2.7, 1.7, .9, .7, '#7a9a5a')
def w3(w):
    with w.at(0, 0, -HW + WT, 180):
        wall(w, 2 * (HU - WT), [(-1.3, 1.3, 1.1, 2.8)]); w.box((2.8, 2.0, -.16), (1.5, .07, .3), WOOD_, bevel=0)
        if not w.low: [w.cyl((2.3 + i * .25, 2.07, -.16), .08, .2 + .1 * (i % 2), M('plain', c, 1.), 8) for i, c in enumerate(('#d9634a', '#3f7f86', '#e0b04a', '#7a9a5a', '#d8c5e8'))]
for i, f in enumerate((w0, w1, w2, w3)): kind(f'hs_w{i}', f, 40)
def floor_(w):
    w.box((0, -.35, 0), (2 * HU, .2, 2 * HW), DARKW, bevel=0); n = 8 if w.low else 18
    for i in range(n): d = 2 * HW / n; w.box((0, -.16, -HW + (i + .5) * d), (2 * HU, .16, d - .02), BOARD.but(tint=np.clip(BOARD.tint * (.86 + .26 * ((i * 7) % 5) / 5), 0, 1)), bevel=0)
    w.box((.6, 0, 0), (3.6, .015, 2.5), M('plain', '#a8433a', 1.), bevel=0); w.box((.6, .012, 0), (3.1, .008, 2.), M('plain', '#e2c48a', 1.), bevel=0); w.box((.6, .016, 0), (2.7, .008, 1.6), M('plain', '#a8433a', 1.), bevel=0)
kind('hs_floor', floor_, 40)
def roof_(w):
    w.box((0, HH, 0), (2 * HU, .14, 2 * HW), M('planks', '#e9dcc0', 1.6), bevel=0); R_, E = 2.5, .55
    for i in range(-4, 5): w.box((i, HH - .12, 0), (.16, .14, 2 * HW - .5), WOOD_, bevel=0)
    for s in (-1, 1): # two slopes, the ridge runs along x
        a, b = (0, HH + R_ + .12, 0), (0, HH + .05, s * (HW + E)); d = V(*b) - V(*a); l = np.linalg.norm(d); n = 5 if w.low else 13
        for i in range(n):
            p = V(*a) + d * (i + .5) / n; ang = math.degrees(math.atan2(-d[1], abs(d[2])))
            with w.at(*p, R=rot(ang * s, 0, 0) if False else np.array([[1, 0, 0], [0, math.cos(math.radians(ang)), -s * math.sin(math.radians(ang))], [0, s * math.sin(math.radians(ang)), math.cos(math.radians(ang))]]).T): w.box((0, 0, 0), (2 * HU + .7, .11, l / n + .07), M('plain', '#c4482e' if i % 2 else '#b03e28', 1.), bevel=0)
        with w.at(s * (HU - .1), HH, 0, 90 * s): w.mesh([(-HW, 0, 0), (HW, 0, 0), (0, R_, 0)], [[0, 1, 2]], [(0, 0), (8, 0), (4, 3)], OUT_); w.mesh([(-HW, 0, -.02), (HW, 0, -.02), (0, R_, -.02)], [[0, 2, 1]], [(0, 0), (8, 0), (4, 3)], WOOD_)
    w.box((0, HH + R_ + .06, 0), (2 * HU + .8, .2, .34), M('plain', '#8f3322', 1.), bevel=0); w.box((2.5, HH + 1.2, -1.2), (.8, 2.3, .8), M('plain', '#b0705a', 1.), bevel=0); w.box((2.5, HH + 3.5, -1.2), (.95, .16, .95), CO, bevel=0)
    for x in (-3, 3): w.box((x, HH + R_ + .1, 0), (.3, .3, .5), INK, bevel=0)
kind('hs_roof', roof_, 40)
def door_(w):
    """its hinge is at 0, 0, 0; it is 1.8 wide to +x"""
    w.box((.9, 0, 0), (1.78, 2.75, .1), M('planks', '#2f7d6b', 1.4), bevel=0 if w.low else .02)
    for y in (.3, 1.5): w.box((.9, y, .055), (1.3, .95, .03), M('paintwood', '#3b8f7b', 1.4), bevel=0); w.box((.9, y, -.055), (1.3, .95, .03), M('paintwood', '#3b8f7b', 1.4), bevel=0)
    if not w.low: w.lathe((1.6, 1.3, .06), [(.0, .1), (.07, .06), (.04, 0)], BR, 10, R=rot(90, 0, 0)); w.lathe((.9, 1.9, .08), [(.1, 0), (.12, .03), (.0, .06)], BR, 12, R=rot(90, 0, 0))
kind('hs_door', door_, 40)
def lampe(w): n = 8 if w.low else 18; w.box((0, -.9, 0), (.03, .9, .03), INK, bevel=0); w.lathe((0, -1.3, 0), [(.46, 0), (.12, .4), (0, .42)], M('plain', '#e2a33a', 1.), n); w.lathe((0, -1.29, 0), [(.12, .3), (.44, .0)], M('plain', '#fff0c8', 1., .8), n); w.lathe((0, -1.36, 0), [(0, 0), (.1, .06), (.1, .16), (0, .2)], M('plain', '#ffe6a8', 1., 3.), n)
kind('hs_lamp', lampe, 40)
# ---- the furniture: half sizes as in THINGS, standing on 0
def box3(w, x0, x1, y0, y1, z0, z1, m, b=.03): w.box(((x0 + x1) / 2, y0, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), m, bevel=0 if w.low else b)
def wardrobe(w): box3(w, -.72, .72, .1, 2.0, -.35, .33, WOOD_); box3(w, -.75, .75, 2., 2.1, -.38, .38, DARKW); box3(w, -.75, .75, 0, .12, -.38, .38, DARKW); [box3(w, a, b, .22, 1.9, .33, .37, M('paintwood', '#a5673a', 1.4, wear=.2)) for a, b in ((-.66, -.02), (.02, .66))]; [box3(w, x, x + .04, 1., 1.2, .37, .41, BR, 0) for x in (-.1, .06)]
def sofa(w): box3(w, -1.05, 1.05, .12, .42, -.46, .46, CLOTH, .08); box3(w, -1.05, 1.05, .4, .86, -.46, -.2, CLOTH, .1); [box3(w, a, b, .3, .64, -.44, .46, CLOTH, .08) for a, b in ((-1.05, -.82), (.82, 1.05))]; [box3(w, a, b, .42, .54, -.2, .44, M('plain', '#5a9aa0', 1.), .05) for a, b in ((-.8, -.02), (.02, .8))]; [box3(w, x, x + .1, 0, .14, z, z + .1, DARKW, 0) for x in (-.95, .85) for z in (-.38, .28)]
def table(w): box3(w, -.82, .82, .68, .76, -.56, .56, WOOD_); [box3(w, x, x + .1, 0, .68, z, z + .1, DARKW, 0) for x in (-.72, .62) for z in (-.46, .36)]; box3(w, -.7, .7, .55, .68, -.44, .44, DARKW, 0); box3(w, -.3, .3, .76, .765, -.58, .58, CLOTH2, 0)
def dresser(w): box3(w, -.62, .62, .08, .96, -.32, .3, WOOD_); [box3(w, -.56, .56, .14 + i * .27, .37 + i * .27, .3, .32, M('paintwood', '#a5673a', 1.4, wear=.2), 0) for i in range(3)]; [box3(w, x, x + .08, .24 + i * .27, .28 + i * .27, .32, .35, BR, 0) for i in range(3) for x in (-.34, .26)]
def chair(w): box3(w, -.5, .5, .12, .46, -.5, .5, CLOTH2, .09); box3(w, -.5, .5, .4, .92, -.5, -.24, CLOTH2, .1); [box3(w, a, b, .4, .66, -.46, .48, CLOTH2, .08) for a, b in ((-.5, -.3), (.3, .5))]; [box3(w, x, x + .1, 0, .14, z, z + .1, DARKW, 0) for x in (-.42, .32) for z in (-.42, .32)]
def chest(w): box3(w, -.52, .52, 0, .34, -.34, .34, DARKW); box3(w, -.52, .52, .35, .5, -.34, .34, WOOD_, .06); [box3(w, x, x + .08, 0, .5, -.35, .35, BR, 0) for x in (-.4, .32)]; box3(w, -.07, .07, .26, .4, .34, .37, BR, 0)
def clock(w): box3(w, -.3, .3, 0, .3, -.26, .26, DARKW); box3(w, -.22, .22, .3, 1.4, -.2, .2, WOOD_); box3(w, -.29, .29, 1.4, 2., -.25, .25, DARKW); w.lathe((0, 1.7, .25), [(.22, 0), (.22, .02), (0, .03)], M('plain', '#f7efda', 1., .3), 10 if w.low else 22, R=rot(90, 0, 0)); box3(w, -.01, .01, 1.7, 1.86, .28, .29, INK, 0); box3(w, 0, .11, 1.69, 1.71, .28, .29, INK, 0); box3(w, -.1, .1, .5, 1.2, .2, .215, M('plain', '#f3d9a0', 1.), 0)
for f in (wardrobe, sofa, table, dresser, chair, chest, clock): kind('th_' + f.__name__, f, 26)
# ---- the teapot once more, and this time round: it is seen from close by
def round_(P, n=5):
    """a soft line through these points; the two ends and doubled points stay"""
    P = np.array(P, float); Q = np.r_[[P[0] * 2 - P[1]], P, [P[-1] * 2 - P[-2]]]; o = [P[0]]
    for i in range(len(P) - 1):
        a, b, c, d = Q[i:i + 4]
        for t in np.linspace(0, 1, n + 1)[1:]: o.append(np.maximum(0, .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return [tuple(q) for q in o]
def teapot(w):
    n, k, m = (12, 2, 6) if w.low else (44, 6, 14); w.lathe((0, 0, 0), [(0, 0), (.21, 0), (.22, .03)], CHN, n); w.lathe((0, 0, 0), round_([(.20, .03), (.33, .12), (.40, .27), (.355, .42), (.20, .53)], k), CHN, n)
    w.lathe((0, 0, 0), round_([(.215, .52), (.19, .565), (.11, .60), (.035, .615)], k), CHN, n); w.lathe((0, 0, 0), round_([(.03, .61), (.03, .64), (.058, .675), (.04, .71), (0, .72)], k), CHN, n)
    S = round_([(.22, .32), (.26, .46), (.42, .54), (.53, .63)], k); w.pipe([(0, y, x) for y, x in S], list(np.linspace(.078, .032, len(S))), CHN, m); H = round_([(.46, -.30), (.52, -.47), (.42, -.60), (.24, -.55), (.14, -.34)], k); w.pipe([(0, y, z) for y, z in H], .030, CHN, m)
kind('pot0', teapot, 14)
