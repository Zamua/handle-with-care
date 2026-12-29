"""The city: an island of streets, towers, a park, a canal and a beach. python3 bake/city.py [quick|dry] -> public/city.bin
x to the east, z to the south, y up; the sea is at 0, the streets are at Y. Avenues run north to south (AX), streets east to west (AZ); between them lie blocks of about 90 m (PLAN says what stands on each)."""
import sys, os
from worldkit import *
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quay.py')).read().split('# ================================================================ the ground')[0])
from city_signs import CITY, WIDE, TALL, BIG
cos, sin, pi = math.cos, math.sin, math.pi; Y = 4.; CR = np.random.RandomState(606); E_ = W.ent; W.box_ = 60.
AX = [(-300, 14), (-190, 18), (-80, 16), (40, 30), (150, 16), (250, 18), (340, 14)]; AZ = [(-320, 14), (-215, 18), (-110, 16), (0, 24), (105, 34), (205, 18), (310, 16)]        # middle and width of the roadway; the one at 105 has the canal in it
EDGE, SIDE = 372., 5.
# T high towers, M shops with flats above, P park, C the square with the great clock, K market, H hotels by the sea
PLAN = ['MTMTTM', 'TTPTTM', 'MTTCTT', 'HMTKTM', 'MPTMMH', 'HHHPHH']
ROAD, KERB, WALK, LINE, YLW = M('concrete', '#6d6f78', 5., wet=.72, dirt=.15), M('slabs', '#cfc6b6', 2.4, wear=.3), M('slabs', '#d9ccb8', 3.0, wet=.35, dirt=.08), M('plain', '#e9e6dc', 1), M('plain', '#f0b63a', 1)
SEAWALL, DECKW, DARK, WHT, CHROME = M('quay', '#b6ab9c', 4., dirt=.25), M('planks', '#c99c6c', 2., wet=.2, wear=.3), M('panel', '#2a3040', 2.4, wear=.2), M('panel', '#ece8de', 2.6), M('steel', '#cfd8de', 1.6)
NEON = {'pink': '#ff3f8e', 'cyan': '#22d8ff', 'gold': '#ffb02a', 'lime': '#5dff8a', 'violet': '#a45cff', 'red': '#ff4a35'}; neon = lambda c, g=.75: M('plain', NEON.get(c, c), 1, g)
PASTEL = ['#ffd9c2', '#ffb59e', '#f7e6b8', '#bfe6dc', '#a9d6e6', '#f6bccb', '#fff1dd', '#d9c7ec', '#ffcf86', '#ff9d8a']; DEEP = ['#3d6c8c', '#2f7f86', '#5a5f8f', '#8a5a78', '#47637a', '#c8644e']
mid = lambda L, i: ((L[i][0] + L[i][1] / 2 + L[i + 1][0] - L[i + 1][1] / 2) / 2, (L[i + 1][0] - L[i + 1][1] / 2) - (L[i][0] + L[i][1] / 2))        # middle and size of what lies between two roads
# ---------------------------------------------------------------- walls of high buildings
def poly(kind, w, d, n=0):
    """the outline of a building, anticlockwise from above: [(x, z)], and whether its corners are soft"""
    a, b = w / 2, d / 2
    if kind == 'oval': return [(sin(t) * a, cos(t) * b) for t in np.linspace(0, 2 * pi, 25)[:-1]], True
    if kind == 'round':
        r = min(a, b) * .42; P = []
        for cx, cz, t0 in ((a - r, b - r, 0), (a - r, -b + r, 90), (-a + r, -b + r, 180), (-a + r, b - r, 270)): P += [(cx + sin(math.radians(t0 + t)) * r, cz + cos(math.radians(t0 + t)) * r) for t in (0, 22.5, 45, 67.5, 90)]
        return P, True
    if kind == 'cut': c = min(a, b) * .38; return [(a - c, b), (a, b - c), (a, -b + c), (a - c, -b), (-a + c, -b), (-a, -b + c), (-a, b - c), (-a + c, b)], False
    if kind == 'hex': return [(a * .5, b), (a, 0), (a * .5, -b), (-a * .5, -b), (-a, 0), (-a * .5, b)], False
    return [(a, b), (a, -b), (-a, -b), (-a, b)], False
def shaft(P, soft, y0, y1, style, tint, lit=.2, bay=3.4, fl=3.7, grow=None, solid=True):
    """walls from y0 to y1 along P. grow(t) -> (scale, turn in degrees) for towers that taper or twist"""
    tm = M('tower', tint, 1, lit, wear=style / 7); P = np.array(P, float); n = len(P); fn = max(1, round((y1 - y0) / fl)); k = 1 if grow is None else max(4, int((y1 - y0) / 16)); L = np.linalg.norm(np.roll(P, -1, 0) - P, axis=1); C = np.r_[0, np.cumsum(L)]; tot = max(1, round(C[-1] / bay)); nrm = []
    for i in range(n): e0, e1 = P[i] - P[i - 1], P[(i + 1) % n] - P[i]; q = e0 / (np.linalg.norm(e0) + 1e-9) + e1 / (np.linalg.norm(e1) + 1e-9); nrm.append(V(-q[1], q[0]) / (np.linalg.norm(q) + 1e-9))
    for j in range(k):
        t0, t1 = j / k, (j + 1) / k; f = lambda t: (1., 0.) if grow is None else grow(t); (s0, a0), (s1, a1) = f(t0), f(t1); R0, R1 = yaw(a0), yaw(a1); v0, v1 = -30. + fn * t0, -30. + fn * t1; Y0, Y1 = y0 + (y1 - y0) * t0, y0 + (y1 - y0) * t1
        for i in range(n):
            p, q = P[i], P[(i + 1) % n]; A, B = R0 @ V(p[0] * s0, 0, p[1] * s0), R0 @ V(q[0] * s0, 0, q[1] * s0); C_, D = R1 @ V(q[0] * s1, 0, q[1] * s1), R1 @ V(p[0] * s1, 0, p[1] * s1)
            if soft: u0, u1 = C[i] / C[-1] * tot - tot // 2, C[i + 1] / C[-1] * tot - tot // 2
            else: b = max(1, round(L[i] / bay)); u0, u1 = -(b // 2), b - b // 2
            nn = np.array([R0 @ V(nrm[i][0], 0, nrm[i][1]), R0 @ V(nrm[(i + 1) % n][0], 0, nrm[(i + 1) % n][1]), R1 @ V(nrm[(i + 1) % n][0], 0, nrm[(i + 1) % n][1]), R1 @ V(nrm[i][0], 0, nrm[i][1])]) if soft else None
            W.quad(tuple(A + V(0, Y0, 0)), tuple(B + V(0, Y0, 0)), tuple(C_ + V(0, Y1, 0)), tuple(D + V(0, Y1, 0)), tm, uv=[[u0, v0], [u1, v0], [u1, v1], [u0, v1]], n=nn, solid=solid)
def lid(P, y, m, lip=.9, edge=None, s=1., a=0):
    """a roof with a low wall round it"""
    P = [tuple((yaw(a) @ V(p[0] * s, 0, p[1] * s))[[0, 2]]) for p in P]; tri = earcut(np.array(P[::-1] if np.sum([P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P))]) > 0 else P)); W.slab(P, y - .4, y, m, side=edge or m)
    if lip:
        for i in range(len(P)): (x0, z0), (x1, z1) = P[i], P[(i + 1) % len(P)]; W.beam((x0 * .985, y, z0 * .985), (x1 * .985, y, z1 * .985), .34, lip, edge or m, bevel=0)
# ---------------------------------------------------------------- small things, put about by the hundred
def lampA(w):       # an arm over the road with a flat lamp
    w.lathe((0, 0, 0), [(.20, 0), (.20, .5), (.10, .6), (.075, 7.0)], DARK, 8 if w.low else 12); w.pipe([(0, 6.9, 0), (0, 7.5, .3), (0, 7.75, 1.2), (0, 7.7, 2.3)], .06, DARK, 5 if w.low else 8); w.box((0, 7.58, 2.1), (.34, .10, 1.0), DARK, bevel=.02); w.box((0, 7.555, 2.1), (.26, .03, .9), M('plain', '#ffe2ae', 1, .9), bevel=0); w.box((0, 3.2, 0), (.19, 1.3, .19), neon('cyan', .55), bevel=0)
def lampB(w):       # a globe for paths
    w.lathe((0, 0, 0), [(.16, 0), (.16, .3), (.06, .42), (.05, 3.2), (.12, 3.3)], DARK, 8 if w.low else 12); w.lathe((0, 3.3, 0), [(.05, 0), (.22, .10), (.28, .28), (.22, .46), (0, .56)], M('plain', '#ffe6b8', 1, .8), 9 if w.low else 16)
def bench(w): [w.box((0, .42, -.18 + i * .12), (2.1, .05, .10), DECKW, bevel=.01) for i in range(4)]; w.beam((-1.05, .78, -.32), (1.05, .78, -.32), .05, .34, DECKW); [w.box((x, 0, -.06), (.08, .42, .46), DARK, bevel=.01) for x in (-.85, .85)]; [w.beam((x, .4, -.27), (x, 1.05, -.34), .05, .05, DARK) for x in (-.85, .85)]
def binn(w): w.lathe((0, 0, 0), [(.0, 0), (.24, .0), (.30, .85), (.32, .88), (.30, .98), (.12, 1.05), (0, 1.05)], M('panel', '#ffffff', 1.4, wear=.3, dirt=.2), 8 if w.low else 16)
def planterC(w): w.lathe((0, 0, 0), [(.52, 0), (.72, .10), (.80, .55), (.74, .60), (.66, .52), (0, .50)], WHT, 10 if w.low else 20); crown('branch', (0, .95, 0), (.66, .5, .66), 14 if w.low else 34, .62, 4, .2, ((1, 1, 1), (.86, 1, .8)))
def cafe(w):        # a round table, two chairs, a sunshade
    w.lathe((0, 0, 0), [(.26, 0), (.24, .03), (.04, .06), (.04, .70), (.44, .72), (.44, .76), (0, .76)], WHT, 10 if w.low else 20); w.cyl((0, .7, 0), .025, 1.75, CHROME, 6)
    n = 8; P = [(cos(i / n * 2 * pi) * 1.25, 2.12, sin(i / n * 2 * pi) * 1.25) for i in range(n)]
    for i in range(n): c = M('cloth', '#ffffff' if i % 2 else '#f7e8d0', 2.); a, b = P[i], P[(i + 1) % n]; w.mesh([(0, 2.55, 0), b, a], [[0, 1, 2]], [(0, 1), (1, 0), (0, 0)], c); w.mesh([(0, 2.53, 0), a, b], [[0, 1, 2]], [(0, 1), (0, 0), (1, 0)], c)
    for a in (40, 215):
        with w.at(sin(math.radians(a)) * .85, 0, cos(math.radians(a)) * .85, a + 180): w.box((0, .42, 0), (.42, .05, .42), M('panel', '#ff7a5c', 1.4), bevel=.015); w.box((0, .47, -.20), (.40, .45, .04), M('panel', '#ff7a5c', 1.4), bevel=.01); [w.box((x, 0, z), (.035, .42, .035), CHROME, bevel=0) for x in (-.18, .18) for z in (-.18, .18)]
def bolC(w): w.lathe((0, 0, 0), [(.11, 0), (.11, .78), (.13, .80), (.13, .90), (0, .96)], DARK, 6 if w.low else 12); w.lathe((0, .66, 0), [(.115, 0), (.115, .07)], neon('gold', .5), 6 if w.low else 12)
def signal(w): w.lathe((0, 0, 0), [(.12, 0), (.12, .5), (.07, .6), (.06, 4.6)], DARK, 8); w.box((0, 3.6, .16), (.36, 1.15, .26), DARK, bevel=.04); [w.lathe((0, 3.82 + i * .34, .29), [(.12, 0), (0, .03)], M('plain', c, 1, g), 8 if w.low else 14, R=rot(90)) for i, (c, g) in enumerate((('#36ff8a', .9), ('#ffb02a', .10), ('#ff3a2a', .10)))]
def roofbox(w): m = M('panel', '#cfd2cc', 2.4, wear=.4, dirt=.3); w.box((0, 0, 0), (3.4, 1.7, 2.2), m, bevel=.05); [w.lathe((x, 1.7, 0), [(.72, 0), (.72, .28), (.62, .30), (.10, .16), (0, .16)], DARK, 9 if w.low else 18) for x in (-.8, .8)]; w.box((0, .3, 1.12), (2.8, 1.0, .06), M('corrugated', '#9aa0a0', 1.2), bevel=0); w.pipe([(1.7, .4, .4), (2.4, .4, .4), (2.4, .1, .4), (2.4, .1, 2.6)], .14, CHROME, 6)
def tank(w): w.lathe((0, 1.6, 0), [(0, 0), (1.35, 0), (1.35, 2.5), (1.42, 2.55), (.2, 3.35), (0, 3.4)], M('planks', '#b98560', 1.6, wear=.3), 10 if w.low else 20); [w.lathe((0, 1.7 + i * .75, 0), [(1.38, 0), (1.38, .07)], DARK, 10 if w.low else 20) for i in range(3)]; [w.beam((x, 0, z), (x * .9, 1.6, z * .9), .14, .14, DARK) for x in (-.95, .95) for z in (-.95, .95)]
def solar(w): w.box((0, .55, 0), (3.2, .06, 1.7), M('plain', '#122a5c', 1), R=rot(-24), bevel=0); w.box((0, .52, 0), (3.3, .05, 1.8), CHROME, R=rot(-24), bevel=0); [w.box((x, 0, .1), (.07, .55, .07), DARK, bevel=0) for x in (-1.2, 1.2)]
def mast(w): w.lathe((0, 0, 0), [(.34, 0), (.30, 1), (.12, 9), (.05, 16), (0, 16.4)], M('panel', '#e8e4dc', 2., wear=.3), 6 if w.low else 10); w.lathe((0, 16.2, 0), [(.0, 0), (.22, .16), (.0, .34)], M('plain', '#ff3320', 1, 1.), 7)
def stop(w):        # where the tram and the bus stop
    w.box((0, 2.6, 0), (6.4, .14, 2.2), WHT, bevel=.03); [w.box((x, 0, -.9), (.12, 2.6, .12), DARK, bevel=0) for x in (-3, 0, 3)]; w.quad((-3, .4, -.92), (3, .4, -.92), (3, 2.3, -.92), (-3, 2.3, -.92), M('plain', '#9fd4e0', 1, .12)); w.box((0, .45, -.55), (4.6, .07, .5), DECKW, bevel=.01); [w.box((x, 0, -.55), (.08, .45, .4), DARK, bevel=0) for x in (-1.9, 1.9)]; w.box((0, 2.52, 1.02), (6.4, .10, .08), neon('cyan', .6), bevel=0)
def stallC(w, fruit=True):      # a cart with a striped roof
    w.box((0, .35, 0), (2.6, .75, 1.3), M('paintwood', '#ffffff', 1.4, wear=.3), bevel=.04); w.box((0, 1.1, .05), (2.8, .08, 1.6), DECKW, bevel=.02); [w.lathe((x, .34, .70), [(.0, 0), (.33, 0), (.33, .06), (.0, .06)], DARK, 9 if w.low else 18, R=rot(90)) for x in (-.8, .8)]; [w.box((x, 1.1, z), (.06, 1.5, .06), DARK, bevel=0) for x in (-1.3, 1.3) for z in (-.6, .7)]
    for i in range(8): x0, x1 = -1.5 + i * .375, -1.5 + (i + 1) * .375; c = M('cloth', '#ffffff' if i % 2 else '#fff4dc', 2.); c = c.but(tint=V(1, 1, 1) if i % 2 else V(1., .55, .42)); w.quad((x0, 2.45, 1.1), (x1, 2.45, 1.1), (x1, 2.95, -.1), (x0, 2.95, -.1), c); w.quad((x0, 2.95, -.1), (x1, 2.95, -.1), (x1, 2.45, -1.0), (x0, 2.45, -1.0), c); w.quad((x1, 2.43, 1.1), (x0, 2.43, 1.1), (x0, 2.93, -.1), (x1, 2.93, -.1), c); w.quad((x0, 2.25, 1.1), (x1, 2.25, 1.1), (x1, 2.45, 1.1), (x0, 2.45, 1.1), c)
    w.pipe([(-1.3, 2.4, .9), (0, 2.25, .9), (1.3, 2.4, .9)], .012, DARK, 3); [w.lathe((x, 2.2, .9), [(0, 0), (.07, .05), (0, .13)], M('plain', '#ffd28a', 1, 1.), 6) for x in (-.9, -.3, .3, .9)]
    if fruit and not w.low: q = np.random.RandomState(5); [w.blob((q.uniform(-1.15, 1.15), 1.24, q.uniform(-.5, .7)), .11, M('plain', q.choice(['#ff8a1e', '#ff3f4a', '#8ed04a', '#ffd23a', '#b04ad0']), 1), i, .05, 1, 7) for i in range(26)]
def palmT(w):       # the trunk of a palm of eight metres that leans a little; its crown is the kind palmhead
    n = 5 if w.low else 9; P = [(.7 * t ** 1.7, 8 * t, 0) for t in np.linspace(0, 1, n)]; w.pipe([(0, -.6, 0)] + P, [.36] + list(np.interp(np.linspace(0, 1, n), [0, .15, .5, 1], [.30, .22, .165, .17])), M('bark', '#a58a68', 1.1, dirt=.08), 6 if w.low else 11)
    if not w.low: [w.lathe((.7 * t ** 1.7, 8 * t, 0), [(np.interp(t, [0, .15, .5, 1], [.31, .235, .18, .18]), 0), (np.interp(t, [0, .15, .5, 1], [.35, .275, .215, .21]), .07), (.12, .08)], M('bark', '#8a6e4c', .8), 9) for t in np.linspace(.04, .97, 17)]
def palm2(x, y, z, h=8., lean=0, seed=0):
    k = h / 8; a = seed * 73 % 360; W.put('palmT', x, y, z, a, k); W.put('palmhead', x + cos(math.radians(a)) * .7 * k, y + h, z - sin(math.radians(a)) * .7 * k, seed * 50, (h / 6) ** .4)
    with W.set(show=False): W.box((x, y - .2, z), (.4, 3, .4), DARK, bevel=0)
SHOPM = [M('paintwood', c, 1.3, wear=.2) for c in ('#2f8f8a', '#e2543f', '#28406e', '#f0a72e', '#7a3f8f', '#e77fa0')]
def shop(k):        # one front of 8 m: glass with a room behind it, a door, an awning, things outside. It stands in front of the wall at z 0
    fr = SHOPM[k]; aw = [('#ff5f5a', '#fff2dc'), ('#fff2dc', '#26a69a'), ('#ffd04a', '#fff8e6'), ('#ff8fb4', '#fff4ec'), ('#3f7fd0', '#f4f7ff'), ('#6fcf7a', '#f6ffe8')][k]; rm = M('room', '#c9a27a', 1, .62); door = [-2.6, 0, 2.6][k % 3]
    def f(w):
        w.quad((-3.7, .45, .06), (3.7, .45, .06), (3.7, 3.15, .06), (-3.7, 3.15, .06), rm, uv=[[k * 3, 0], [k * 3 + 3, 0], [k * 3 + 3, 1], [k * 3, 1]]); w.box((0, 0, .12), (7.4, .45, .30), fr, bevel=.02); w.box((0, 3.15, .12), (7.9, .16, .30), fr, bevel=.02)
        for x in (-3.8, 3.8): w.box((x, 0, .14), (.34, 4.3, .36), WHT, bevel=.03)
        for x in np.linspace(-3.7, 3.7, 4)[1:-1]: w.box((x, .45, .10), (.09, 2.7, .12), fr, bevel=0)
        w.box((door, 0, .16), (1.15, 2.5, .10), fr, bevel=.02); w.quad((door - .42, .5, .22), (door + .42, .5, .22), (door + .42, 2.3, .22), (door - .42, 2.3, .22), M('plain', '#ffdf9e', 1, .45)); w.box((door + .40, 1.05, .25), (.04, .5, .05), CHROME, bevel=0)
        n = 8 if w.low else 16
        for i in range(n):
            x0, x1 = -3.6 + 7.2 * i / n, -3.6 + 7.2 * (i + 1) / n; c = M('cloth', aw[i % 2], 2.); w.quad((x0, 3.0, 1.75), (x1, 3.0, 1.75), (x1, 3.55, .1), (x0, 3.55, .1), c); w.quad((x1, 2.98, 1.75), (x0, 2.98, 1.75), (x0, 3.53, .1), (x1, 3.53, .1), c); w.quad((x0, 2.72, 1.76), (x1, 2.72, 1.76), (x1, 3.0, 1.75), (x0, 3.0, 1.75), c)
        if w.low: return
        [w.pipe([(x, 2.98, 1.7), (x, 2.6, .15)], .02, DARK, 4) for x in (-3.5, 3.5)]; [w.box((-3.3 + i * .55 + (2.2 if door < 0 else 0), 0, .62), (.46, .5 + (i % 2) * .22, .46), M('planks', '#b98a5c', 1.1), bevel=.015) for i in range(4)]; q = np.random.RandomState(k); [w.blob((-3.3 + i * .55 + (2.2 if door < 0 else 0) + q.uniform(-.15, .15), .60 + (i % 2) * .22, .62 + q.uniform(-.15, .15)), .10, M('plain', ['#ff8a1e', '#ff3f4a', '#8ed04a', '#ffd23a'][(i + k) % 4], 1), j, .05, 1, 7) for i in range(4) for j in range(4)]
    return f
[W.kind('shop%d' % k, shop(k), far=230, near=30, big=True, cast=False) for k in range(6)]
for n_, f_, far_, near_, o_ in (('lampA', lampA, 260, 34, dict(big=True)), ('lampB', lampB, 150, 22, {}), ('benchC', bench, 90, 18, {}), ('bin', binn, 80, 16, {}), ('plantC', planterC, 120, 16, {}), ('cafe', cafe, 120, 20, {}), ('bol', bolC, 70, 14, {}), ('signal', signal, 140, 24, {}), ('roofbox', roofbox, 420, 50, dict(big=True)), ('tank', tank, 420, 50, dict(big=True)), ('solar', solar, 260, 40, dict(big=True)), ('mast', mast, 900, 90, dict(big=True)), ('stop', stop, 200, 34, dict(big=True)), ('stallC', stallC, 160, 24, dict(big=True)), ('palmT', palmT, 260, 30, dict(big=True))): W.kind(n_, f_, far_, near_, **o_)
def sign(k, x, y, z, a, w, h, g=.46, deep=.18):
    """a lit sign, its middle at x, y, z, looking at a; and the light it throws on what is near"""
    u, v, uw, vh = CITY[k]; e = .001; m = M('screen', '#ffffff', 1, g); out = deep / 2 + min(.08, max(.012, .012 * max(w, h)))   # the bigger, the further off it is seen, and the coarser the depth is there
    with W.at(x, y, z, a):
        W.box((0, -h / 2 - .08, 0), (w + .16, h + .16, deep), DARK, bevel=0, solid=False); W.quad((-w / 2, -h / 2, out), (w / 2, -h / 2, out), (w / 2, h / 2, out), (-w / 2, h / 2, out), m, uv=[[u + e, v + e], [u + uw - e, v + e], [u + uw - e, v + vh - e], [u + e, v + vh - e]], solid=False)
        if k in TALL: W.quad((w / 2, -h / 2, -out), (-w / 2, -h / 2, -out), (-w / 2, h / 2, -out), (w / 2, h / 2, -out), m, uv=[[u + e, v + e], [u + uw - e, v + e], [u + uw - e, v + vh - e], [u + e, v + vh - e]], solid=False)
        if W.world(0, 0, 0)[1] < Y + 11: W.light(0, -h * .3, 1.3, HUE[k], 1.5 if k in WIDE else 2.4)
HUE = dict(noodle='#ff5a6a', soup='#3fd6cc', hats='#ffb84a', socks='#8a78ff', cake='#ff7fb4', robot='#5ae0ff', mop='#c070ff', toast='#ff8a50', hotel='#ff4a78', karaoke='#30dcff', bowling='#ffc23a', dance='#ff58dc', arcade='#60ff9c', plants='#58f070', dentist='#96bcff', tea='#ff9238', fish='#40b8ff', umbrella='#ff5a84', cloud='#48acff', sock2='#ffd040', fast='#c060ff')
NS = [0, 0]
def fronts(x, z, a, w, gap=0):
    """shops along a wall of width w whose foot is at x, z and which looks at a; every one with its name, every other one with a tall sign"""
    n = int((w - .6) / 8); q = CR
    if n < 1: return
    with W.at(x, Y + .16, z, a):
        for i in range(n):
            X = (i - (n - 1) / 2) * 8.2 if n * 8.2 < w else (i - (n - 1) / 2) * 8; k = NS[0] = (NS[0] + q.randint(1, 5)) % 6; W.put('shop%d' % k, X, 0, 0); NS[1] = (NS[1] + q.randint(1, 7)) % 8; sign(WIDE[NS[1]], X, 3.86, .32, 0, 5.4, .98)
            if q.uniform() < .30: s = q.uniform(1.5, 2.2); sign(TALL[q.randint(8)], X + 4, 5.2 + s * 2, 1.25, 90, s, s * 4, .55, .30)
            u = q.uniform()
            if u < .22: [W.put('cafe', X + d, 0, 3.0, q.uniform(0, 360), 1., ['#ff8f7a', '#ffe08a', '#8fdccf', '#ffb0cc'][k % 4]) for d in (-2.2, 1.6)]
            elif u < .42: W.put('plantC', X - 3.4, 0, 1.4, q.uniform(0, 360), .8)
def greens(P, y, n, seed=0, s=(.5, 1.)):
    """a garden on a roof"""
    q = np.random.RandomState(seed); P = np.array(P); [((W.put('bush' if q.uniform() < .7 else 'bushB', *(lambda p: (p[0], y, p[1]))(P[q.randint(len(P))] * q.uniform(.25, .82)), q.uniform(0, 360), q.uniform(*s)))) for _ in range(n)]
def crownwork(P, soft, y, q, tint, k):
    """what stands on top of a tower"""
    r = min(np.ptp(np.array(P)[:, 0]), np.ptp(np.array(P)[:, 1]))
    if k == 0: lid(P, y, WALK, 1.1, WHT); greens(P, y, 7, int(y), (.8, 1.5)); W.put('roofbox', 0, y, 0, q.uniform(0, 360), 1.2)
    elif k == 1: lid(P, y, WALK, .9, WHT); Q = [(a * .62, b * .62) for a, b in P]; shaft(Q, soft, y, y + 7.4, 0, tint, .6); lid(Q, y + 7.4, WHT, 0); W.put('mast', 0, y + 7.4, 0)
    elif k == 2:        # a ring of light
        lid(P, y, WALK, .9, WHT); n = len(P)
        with W.set(solid=False): [W.beam((P[i][0] * 1.01, y - 1.6, P[i][1] * 1.01), (P[(i + 1) % n][0] * 1.01, y - 1.6, P[(i + 1) % n][1] * 1.01), .25, .5, neon('cyan' if y % 3 < 1 else 'pink' if y % 3 < 2 else 'gold', .8), bevel=0) for i in range(n)]
        W.put('roofbox', r * .15, y, 0, 0, 1.3); W.put('tank', -r * .2, y, r * .1)
    elif k == 3:        # a tapering hat
        for j, s in enumerate((.84, .62, .36)): Q = [(a * s, b * s) for a, b in P]; lid([(a * (1, .84, .62)[j], b * (1, .84, .62)[j]) for a, b in P], y + j * 5.5, WHT, .6); shaft(Q, soft, y + j * 5.5, y + j * 5.5 + 5.5, 4, tint, .5)
        lid([(a * .36, b * .36) for a, b in P], y + 16.5, WHT, 0); W.put('mast', 0, y + 16.5, 0, 0, 1.4)
    else: lid(P, y, WALK, .9, WHT); W.put('roofbox', r * .12, y, r * .1, 90); W.put('solar', -r * .2, y, -r * .15); W.put('solar', -r * .2, y, r * .12)
def tower(x, z, w, d, h, style=None, a=0, shape=None, seed=0, face='NSEW', tint=None, top=None, base=None):
    """a high building: a foot with shops, a body, something on top. face: the sides that look at a street"""
    q = np.random.RandomState(seed + 900); shape = shape or q.choice(['box', 'box', 'round', 'cut', 'oval', 'hex']); style = q.choice([0, 0, 2, 3, 4, 5, 7]) if style is None else style; tint = tint or (q.choice(DEEP) if style in (0, 5) and q.uniform() < .6 else q.choice(PASTEL)); lit = q.uniform(.18, .42); f = base or q.choice([5.0, 9.6, 13.4])
    with W.at(x, 0, z, a):
        B, _ = poly('box', w, d); shaft(B, False, Y, Y + 5.0, 1, '#e6ddcf', .5); f > 5.1 and shaft(B, False, Y + 5.0, Y + f, q.choice([2, 5, 7]), '#f2eadb', .55); lid(B, Y + f, WALK, 1.0, WHT); greens(B, Y + f, 5, seed, (.7, 1.2)); hides_(w, d, -5, Y + f)
        k = q.uniform(.74, .88); P, soft = poly(shape, w * k, d * k); grow = None; y1 = Y + h; u = q.uniform()
        if shape in ('cut', 'hex', 'round') and u < .35: tw = q.choice([-40, 40, 65]); grow = lambda t: (1 - .16 * t, tw * t)
        elif shape in ('oval', 'round') and u < .7: grow = lambda t: (1.02 - .42 * max(0, t - .45) ** 1.4 + .05 * sin(t * pi), 0.)
        step = grow is None and h > 60 and u < .75; hides_(w, d, Y + f - 1, Y + f + (h - f) * (.55 if step or grow else 1.), k * (1. if shape == 'box' else .70) * (.8 if grow else 1.))
        if step:        # steps back on its way up
            y = Y + f; s = 1.
            for i, t in enumerate((.55, .85, 1.)): yt = Y + f + (h - f) * t; Q = [(a_ * s, b_ * s) for a_, b_ in P]; shaft(Q, soft, y, yt, style, tint, lit); (lid(Q, yt, WALK, 1.0, WHT), greens(Q, yt, 6, seed + i, (.7, 1.3))) if i < 2 else None; y = yt; s *= .78 if i < 1 else .72 if i < 2 else 1
            crownwork([(a_ * s, b_ * s) for a_, b_ in P], soft, y1, q, tint, q.randint(5) if top is None else top)
        else:
            shaft(P, soft, Y + f, y1, style, tint, lit, grow=grow); s, tw = grow(1.) if grow else (1., 0.)
            with W.at(0, 0, 0, tw): crownwork([(a_ * s, b_ * s) for a_, b_ in P], soft, y1, q, tint, q.randint(5) if top is None else top)
        for n, (X, Z, A, L) in dict(N=(0, -d / 2, 180, w), S=(0, d / 2, 0, w), E=(w / 2, 0, 90, d), W=(-w / 2, 0, -90, d)).items():
            if n not in face: continue
            fronts(X, Z, A, L) if a == 0 else None
            if f > 9 and q.uniform() < .55: k_ = q.choice(BIG + ['fish']); s = min(f - 5.6, 7.) * 1.; dx, dz = sin(math.radians(A)), cos(math.radians(A)); sign(k_, X + dx * .3, Y + 5.2 + s / 2 + .1, Z + dz * .3, A, s if k_ != 'fish' else s * .667, s, .42)
HIDES = []        # solid blocks for src/gfx/hides.js: x0, x1, y0, y1, z0, z1, which house
def hides_(w, d, y0, y1, k=1., cut=.4):
    """a block of w by d round the middle of where we are, a little smaller"""
    x, _, z = W.world(0, 0, 0); a = abs(math.sin(math.radians(W.yaw(0)))) > .5; w, d = (d, w) if a else (w, d); w, d = w * k / 2 - cut, d * k / 2 - cut; HIDES.append([round(float(v), 2) for v in (x - w, x + w, y0, y1 - cut, z - d, z + d)] + [int(round(x * 7 + z * 9001))])
ROOFS = []        # every house with flats: x, z, width, depth, height of the roof, seed, sides to a street, color
def flats(x, z, w, d, h, seed=0, face='NSEW', tint=None, style=None):
    """shops below, flats above, a roof one can walk on"""
    q = np.random.RandomState(seed + 300); tint = tint or q.choice(PASTEL); style = q.choice([1, 3, 6, 6, 1, 7]) if style is None else style; y1 = Y + 5 + round((h - 5) / 3.6) * 3.6
    ROOFS.append((x, z, w, d, y1, seed, face, tint))
    with W.at(x, 0, z):
        hides_(w, d, -5, Y + 5); soft = q.uniform() < .3; hides_(w, d, Y + 4, y1, .80 if soft else 1.); P, s_ = poly('round' if soft else 'box', w, d); B, _ = poly('box', w, d); shaft(B, False, Y, Y + 5, 1, '#efe6d6', .5); soft and lid(B, Y + 5, WHT, 0); shaft(P, s_, Y + 5, y1, style, tint, q.uniform(.2, .4)); lid(P, y1, WALK, 1.0, WHT)
        W.box((0, Y + 4.9, 0), (w + .5, .3, d + .5), WHT, bevel=0); W.put('roofbox', q.uniform(-.2, .2) * w, y1, q.uniform(-.2, .2) * d, q.choice([0, 90])); q.uniform() < .5 and W.put('tank', w * .25, y1, -d * .25); q.uniform() < .6 and greens(P, y1, 5, seed, (.6, 1.1)); q.uniform() < .4 and [W.put('solar', -w * .25, y1, d * (.05 + .16 * i)) for i in range(2)]
        if q.uniform() < .35: k_ = q.choice(BIG); s = min(w, d) * .5; [W.box((e * s * .4, y1, 0), (.25, 1.6, .25), DARK, bevel=0) for e in (-1, 1)]; sign(k_, 0, y1 + 1.4 + s / 2, 0, 0 if 'S' in face else 180, s, s, .42, .3)
        for n, (X, Z, A, L) in dict(N=(0, -d / 2, 180, w), S=(0, d / 2, 0, w), E=(w / 2, 0, 90, d), W=(-w / 2, 0, -90, d)).items():
            if n in face: fronts(X, Z, A, L)
def openhouse(x, z, w, d, h, seed=0, name=None):
    """a high building one can walk into: a hall with a gallery behind glass on the east side, a glass lift that climbs the outside, a garden on the roof"""
    b, F, L0 = Y + .16, 7.4, d * .27; OAK, RUG, TERR, GLS_ = M('planks', '#d8a878', 1.8, wear=.1), M('cloth', '#e2605a', 2.), M('slabs', '#f3e6cf', 1.6), M('plain', '#a8dce8', 1, .12); X, Z = w / 2, d / 2
    with W.at(x, 0, z):
        flat_(-X, X, -Z, Z, TERR, b, .012); flat_(-X, X, -Z, Z, WHT, Y + F - .3); W.quad((-X, Y + F - .3, -Z), (X, Y + F - .3, -Z), (X, Y + F - .3, Z), (-X, Y + F - .3, Z), M('plaster', '#fff0da', 2.))
        for c, q_ in (((-X + .15, b, 0), (.3, F - .4, d)), ((0, b, -Z + .15), (w, F - .4, .3)), ((0, b, Z - .15), (w, F - .4, .3))): W.box(c, q_, M('plaster', '#f5c9a6', 2.6), bevel=0)
        # the glass side: the way in in the middle, and further south the opening to the lift
        col = [-Z + .3, -Z * .62, -2.8, 2.8, L0 - 1.5, L0 + 1.5, Z - .3]; [W.box((X - .2, b, t), (.4, F - .4, .4), WHT, bevel=.03) for t in col]; [(W.box((X - .16, b, (p + q_) / 2), (.08, F - .5, q_ - p - .4), GLS_, bevel=0), W.box((X - .16, b + 3.2, (p + q_) / 2), (.16, .14, q_ - p - .4), WHT, bevel=0)) for p, q_ in zip(col, col[1:]) if q_ - p > .5 and not (p == -2.8 or p == L0 - 1.5)]
        [W.box((X - .16, b + 3.6, (p + q_) / 2), (.12, F - 4.1, q_ - p), GLS_, bevel=0) for p, q_ in ((-2.8, 2.8), (L0 - 1.5, L0 + 1.5))]; W.box((X + .9, b + 3.45, 0), (2.2, .2, 6.6), WHT, bevel=.04); W.box((X + 1.95, b + 3.40, 0), (.08, .1, 6.6), neon('gold', .8), bevel=0, solid=False); sign(name or 'hotel', X + .5, b + 6.0, -Z * .72, 90, 1.5, 6., .4, .3)
        # the gallery and its stairs
        g = b + 3.6; W.box((-X + 2.9, g - .3, 0), (5.2, .3, d - .6), OAK, bevel=0); W.beam((-X + 5.45, g + 1.05, -Z + 3.2), (-X + 5.45, g + 1.05, Z - .3), .1, .08, CHROME); W.box((-X + 5.45, g, 1.45), (.06, 1., d - 3.5), GLS_, bevel=0); n = 18
        for i in range(n): W.box((-X + 5.5 + (n - i) * .36, b, -Z + 1.7), (.37, (i + 1) * 3.6 / n, 2.6), OAK, bevel=0)
        W.beam((-X + 5.6, g + 1.0, -Z + 3.05), (-X + 5.5 + n * .36, b + 1.1, -Z + 3.05), .08, .08, CHROME, solid=False); [W.box((-X + 1.0, g, t), (1.1, 2.1, 2.6), M('panel', c_, 1.4), bevel=.04) for t, c_ in ((-4, '#5fb8b0'), (0, '#ffcf86'), (4, '#d9c7ec'))]
        # a desk, sofas round a rug, plants, a lamp of many rings
        W.lathe((-X + 8.2, b, 3.2), [(1.9, 0), (1.9, 1.0), (2.1, 1.04), (2.1, 1.14), (1.3, 1.14), (1.3, 0)], M('panel', '#2f7f86', 1.6), 28); W.lathe((1.6, b, -1.0), [(2.6, 0), (2.6, .03), (0, .03)], RUG, 36, solid=False)
        for t in (40, 160, 280): X_, Z_ = 1.6 + sin(math.radians(t)) * 2.5, -1.0 + cos(math.radians(t)) * 2.5; (lambda c_: [W.box((X_, b, Z_), (1.9, .44, .85), c_, t + 180, bevel=.1), W.box((X_ + sin(math.radians(t)) * .36, b + .3, Z_ + cos(math.radians(t)) * .36), (1.9, .65, .22), c_, t + 180, bevel=.08)])(M('cloth', '#ffb84a', 1.6))
        [W.put('plantC', px, b, pz, k * 70, 1.2) for k, (px, pz) in enumerate(((X - 1.4, -Z + 1.4), (X - 1.4, Z - 1.4), (X - 1.3, 4.0), (-X + 7, Z - 1.3)))]
        # the rest of the lobby: columns, more places to sit, tables to drink something at, people who wait. The ways from the door to the desk, the stairs and the lift stay free
        for cx, cz in ((X * .42, -Z * .52), (X * .42, Z * .56), (-X * .18, -Z * .52), (-X * .18, Z * .56)): W.lathe((cx, b, cz), [(.62, 0), (.62, .25), (.42, .34), (.40, F - .8), (.62, F - .5), (.62, F - .3)], WHT, 20); W.lathe((cx, b + 3.1, cz), [(.43, 0), (.47, .05), (.43, .10)], neon('gold', .5), 20, solid=False)
        for gx, gz, c_, turn_ in ((X * .12, -Z * .70, '#5fb8b0', 30), (X * .12, Z * .74, '#d9789a', 80), (-X * .52, Z * .70, '#7fa8dc', 0)):
            W.lathe((gx, b, gz), [(2.2, 0), (2.2, .03), (0, .03)], RUG, 30, solid=False); W.lathe((gx, b, gz), [(.55, 0), (.55, .38), (.62, .40), (0, .42)], OAK, 18)
            for t in (turn_, turn_ + 180): X_, Z_ = gx + sin(math.radians(t)) * 1.75, gz + cos(math.radians(t)) * 1.75; W.box((X_, b, Z_), (1.9, .44, .85), M('cloth', c_, 1.6), t + 180, bevel=.1); W.box((X_ + sin(math.radians(t)) * .36, b + .3, Z_ + cos(math.radians(t)) * .36), (1.9, .65, .22), M('cloth', c_, 1.6), t + 180, bevel=.08)
            W.light(gx, b + 2.6, gz, '#ffd0a0', 5.)
        [W.put('cafe', px, b, pz, k * 63, 1., c_) for k, (px, pz, c_) in enumerate(((X * .66, -Z * .42, '#ffd28a'), (X * .70, -Z * .72, '#a8dcd4'), (X * .30, -Z * .30, '#ffb0cc')))]; [W.put('plantC', px, b, pz, k * 50, 1.3) for k, (px, pz) in enumerate(((X * .42 + 1.1, -Z * .52), (X * .42 + 1.1, Z * .56), (-X * .18 - 1.1, Z * .56), (-X * .18, -Z * .52 + 1.2), (-X * .52, Z * .92)))]
        if name is None: [folk_(px, pz, a_, act, b) for px, pz, a_, act in ((-X + 11.2, 3.0, -90, 'talk'), (-X + 11.4, 4.6, -100, 'stand'), (X * .30 + 2.2, 1.2, 60, 'talk'), (X * .30 + 3.6, 2.0, 240, 'talk'), (X * .10, Z * .45, 160, 'stand'), (-X * .30, -Z * .30, 40, 'stand'))]
        for r_, y_ in ((1.7, 5.9), (1.15, 5.4), (.6, 4.9)): W.lathe((1.6, b + y_, -1.0), [(r_, 0), (r_ + .09, .04), (r_, .1), (r_ - .09, .04), (r_, 0)], M('plain', '#ffe6b0', 1, 1.), 30, solid=False)
        W.light(1.6, b + 4.6, -1.0, '#ffd9a0', 24.); W.light(-X + 3, g + 2.4, 0, '#ffd0a0', 9.); W.light(-X + 3, g - .8, 2, '#ffd0a0', 8.); W.light(X - 1.5, b + 3, L0, '#a0e8ff', 6.)
        # the house above, and the rail the lift climbs
        P, _ = poly('box', w, d); shaft(P, False, Y + F, Y + h, 3, '#ffb59e', .34); W.box((0, Y + F - .3, 0), (w + .5, .3, d + .5), WHT, bevel=0); [W.box((X + .12, b, L0 + s * 1.55), (.2, h - .1, .2), CHROME, bevel=0) for s in (-1, 1)]; [W.box((X + .14, b + t, L0), (.08, .12, 3.0), neon('cyan', .7), bevel=0, solid=False) for t in np.arange(8, h - 2, 6)]
        hides_(w, d, Y + F, Y + h)
        # the garden on the roof
        T = Y + h; W.slab(P, T - .3, T, DECKW, side=WHT); par = lambda x0, z0, x1, z1: W.box(((x0 + x1) / 2, T, (z0 + z1) / 2), (max(.3, abs(x1 - x0)), 1.0, max(.3, abs(z1 - z0))), WHT, bevel=0); par(-X, -Z, X, -Z); par(-X, Z, X, Z); par(-X, -Z, -X, Z); par(X, -Z, X, L0 - 1.6); par(X, L0 + 1.6, X, Z)
        [palm2(px, T - .1, pz, 6.5, .08, k + 20) for k, (px, pz) in enumerate(((-X + 3, -Z + 3), (X - 3, -Z + 3.4), (-X + 3.2, Z - 3)))]; [W.put('bush', px, T, pz, k * 50, 1.) for k, (px, pz) in enumerate(((-X + 5, -Z + 2), (0, -Z + 1.8), (X - 5, -Z + 1.8), (-X + 1.8, 0), (-X + 1.8, 5)))]; [W.put('cafe', px, T, pz, k * 77, 1., '#ffb0cc') for k, (px, pz) in enumerate(((-3, -3), (2.5, -5), (-4, 3.5)))]; [W.put('benchC', t, T, -Z + 3.4, 0) for t in (-3, 3)]
        [(W.put('lampB', px, T, pz), W.light(px, T + 3.4, pz, '#ffdca0', 2.4)) for px, pz in ((-X + 2, -6), (X - 2, -4), (0, Z - 2))]; E_('elevator', X + 1.62, b + .02, L0, 90, id='house' + (name or ''), to=T - b); name or E_('check', X + 3.4, b, 0, 90, id='house', r=2.5)
# ---------------------------------------------------------------- the ground: streets with kerbs, the canal, the wall along the sea
def flat_(x0, x1, z0, z1, m, y=Y, up=0.):
    W.quad((x0, y + up, z1), (x1, y + up, z1), (x1, y + up, z0), (x0, y + up, z0), m, uv=[[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]])
def mark(x0, x1, z0, z1, m=LINE):
    with W.set(solid=False): flat_(x0, x1, z0, z1, m, Y, .014)
CZ, CW = AZ[4][0], 7.      # the canal: its middle and half its width
def roads():
    lim = EDGE - 8
    for i, (x, w) in enumerate(AX):
        cuts = [(-lim, CZ - CW), (CZ + CW, lim)]
        for a, b in cuts: flat_(x - w / 2, x + w / 2, a, b, ROAD)
        zs = [-lim] + [q for z, d in AZ for q in (z - d / 2, z + d / 2)] + [lim]
        for a, b in zip(zs[::2], zs[1::2]):
            if b - a < 20: continue
            if w < 28: [mark(x - .08, x + .08, t, t + 3) for t in np.arange(a + 7, b - 8, 7)] if w < 17 else [mark(x + s - .06, x + s + .06, a + 6, b - 6, YLW) for s in (-.18, .18)]
            else: [mark(x + s - .08, x + s + .08, t, t + 3) for t in np.arange(a + 7, b - 8, 7) for s in (-9.5, 9.5)]
            for e, z0 in ((1, a + 1.2), (-1, b - 1.2)): [mark(x - w / 2 + .6 + k * 1.1, x - w / 2 + 1.15 + k * 1.1, min(z0, z0 + e * 3.4), max(z0, z0 + e * 3.4)) for k in range(int((w - 1) / 1.1))]
    ex = [-lim] + [q for x, w in AX for q in (x - w / 2, x + w / 2)] + [lim]
    for j, (z, d) in enumerate(AZ):
        for a, b in zip(ex[::2], ex[1::2]):
            if j == 4: flat_(a, b, z - d / 2, z - CW, WALK); flat_(a, b, z + CW, z + d / 2, WALK); continue
            flat_(a, b, z - d / 2, z + d / 2, ROAD)
            if b - a < 20: continue
            [mark(t, t + 3, z - .08, z + .08) for t in np.arange(a + 7, b - 8, 7)]
            for e, x0 in ((1, a + 1.2), (-1, b - 1.2)): [mark(min(x0, x0 + e * 3.4), max(x0, x0 + e * 3.4), z - d / 2 + .6 + k * 1.1, z - d / 2 + 1.15 + k * 1.1) for k in range(int((d - 1) / 1.1))]
    # the canal: walls down to the water, bridges where the avenues cross
    for s in (-1, 1):
        z = CZ + s * CW; q = ((-EDGE, z), (EDGE, z)) if s < 0 else ((EDGE, z), (-EDGE, z)); W.quad((q[0][0], -2, z), (q[1][0], -2, z), (q[1][0], Y, z), (q[0][0], Y, z), SEAWALL)
        for a, b in zip([-EDGE] + ex[2::2], ex[1::2] + [EDGE]): b - a > 8 and railing([(a + .3, z + s * .35), (b - .3, z + s * .35)], Y)
    for x, w in AX:
        W.box((x, Y - .8, CZ), (w + 5, .8, CW * 2 + .4), WHT, bevel=0, top=WALK); flat_(x - w / 2, x + w / 2, CZ - CW - .2, CZ + CW + .2, ROAD, Y, .03)
        for s in (-1, 1): railing([(x + s * (w / 2 + 2.2), CZ - CW), (x + s * (w / 2 + 2.2), CZ + CW)], Y, 'gold'); W.box((x + s * (w / 2 + 2.2), Y, CZ), (.5, .35, CW * 2), WHT, bevel=0)
    # the walk along the sea, all the way round, and its wall
    E, I = EDGE, lim
    for a in (0, 90, 180, 270):
        with W.at(0, 0, 0, a):
            flat_(-E, E, I, E, DECKW if a == 0 else WALK, Y, .0 if a in (0, 180) else -.004); W.quad((-E, -2.5, E), (E, -2.5, E), (E, Y, E), (-E, Y, E), SEAWALL); 
            # to the south and the north every avenue runs down into the sea: the way out for the board, and back in
            gaps = sorted(x if a == 0 else -x for x, _ in AX) if a in (0, 180) else []; ends = [-E + .5] + [t for g in gaps for t in (g - 7, g + 7)] + [E - .5]; [railing([(p, E - .4), (q_, E - .4)], Y, 'cyan' if a else 'gold') for p, q_ in zip(ends[::2], ends[1::2]) if q_ - p > 1]
            for g in gaps:
                W.quad((g - 7, -1.2, E + 19), (g + 7, -1.2, E + 19), (g + 7, Y, E - .02), (g - 7, Y, E - .02), ROAD)
                for s in (-1, 1): X = g + s * 7.2; W.mesh([(X - .2, Y + .25, E - .1), (X + .2, Y + .25, E - .1), (X + .2, -.9, E + 19), (X - .2, -.9, E + 19), (X - .2, -3, E - .1), (X + .2, -3, E - .1), (X + .2, -3, E + 19), (X - .2, -3, E + 19)], [[0, 3, 2], [0, 2, 1], [1, 2, 6], [1, 6, 5], [0, 4, 7], [0, 7, 3], [3, 7, 6], [3, 6, 2]], [(0, 0), (.4, 0), (.4, 19), (0, 19), (0, 3), (.4, 3), (.4, 22), (0, 22)], WHT); [W.lathe((X, Y + .2 - 5.2 * t, E + 19 * t), [(.17, 0), (.17, .16), (0, .2)], neon('gold', .7), 8, solid=False) for t in (.05, .3, .55)]
def railing(pts, y, glow=None):
    """steel posts, a hand rail, glass between them"""
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / 3)); d = V(x1 - x0, 0, z1 - z0) / L; m = V(x0, y, z0)
        with W.set(solid=False):
            for i in range(n + 1): p = m + d * L * i / n; W.box(tuple(p), (.07, 1.04, .07), DARK, bevel=0)
            W.beam((x0, y + 1.06, z0), (x1, y + 1.06, z1), .10, .07, CHROME, bevel=0); W.beam((x0, y + .55, z0), (x1, y + .55, z1), .04, .05, CHROME, bevel=0)
            if glow: W.beam((x0, y + .10, z0), (x1, y + .10, z1), .05, .06, neon(glow, .55 if glow != 'gold' else .28), bevel=0)
        with W.set(show=False): W.beam((x0, y - .05, z0), (x1, y - .05, z1), .10, 1.1, CHROME, bevel=0)
def block(x, z, w, d):
    """the raised pavement of a block with its kerb"""
    c = 2.2; a, b = w / 2, d / 2; P = [(x + a - c, z + b), (x + a, z + b - c), (x + a, z - b + c), (x + a - c, z - b), (x - a + c, z - b), (x - a, z - b + c), (x - a, z + b - c), (x - a + c, z + b)]; W.slab(P, Y - .2, Y + .16, WALK, side=KERB)
    # the roads end at the straight sides of the block: where its corners are cut off, the street needs a piece of its own
    for sx in (-1, 1):
        for sz in (-1, 1): X, Z = x + sx * a, z + sz * b; T = [(X, Z), (X - sx * c, Z), (X, Z - sz * c)][::-sx * sz]; W.mesh([(p, Y, q_) for p, q_ in T], [[0, 1, 2]], [(p, -q_) for p, q_ in T], WALK if abs(Z - CZ) < AZ[4][1] / 2 + .1 else ROAD, n=np.tile(V(0, 1, 0), (3, 1)))
    q = CR
    for A, L, D in ((0, w, d), (180, w, d), (90, d, w), (270, d, w)):
        with W.at(x, Y + .16, z, A):
            for i, t in enumerate(np.arange(-L / 2 + 9, L / 2 - 6, 11.5)):
                (W.put('lampA', t, 0, D / 2 - .7) or W.light(t, 5.6, D / 2 + 1.2, '#ffd9a0', 2.6)) if i % 2 == 0 else W.put('tree%d' % q.randint(3), t, 0, D / 2 - 1.3, q.uniform(0, 360), q.uniform(.95, 1.35))
                q.uniform() < .30 and W.put('benchC', t + 4, 0, D / 2 - 1.5, 180); q.uniform() < .25 and W.put('bin', t + 2.2, 0, D / 2 - .9, 0, 1, q.choice(['#ff8f6a', '#5fb8b0', '#ffd070', '#8fa6d8']))
            W.put('signal', L / 2 - 2.6, 0, D / 2 - 1.0, 0)
# ---------------------------------------------------------------- what stands on the blocks
hub = lambda x, z: math.exp(-((x - 60) ** 2 + (z + 70) ** 2) / 150 ** 2) + .75 * math.exp(-((x + 170) ** 2 + (z + 230) ** 2) / 120 ** 2) + .5 * math.exp(-((x - 210) ** 2 + (z - 40) ** 2) / 110 ** 2)
def lots(x, z, w, d, high, seed):
    """a block cut into four to six buildings round a yard"""
    q = np.random.RandomState(seed + 40); W0, D0 = w - 2 * SIDE, d - 2 * SIDE; tall = hub(x, z)
    if high:
        for i, (sx, sz) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
            a, b = W0 * (.5 + q.uniform(-.06, .06)) - 4, D0 * (.5 + q.uniform(-.06, .06)) - 4; X, Z = x + sx * (W0 - a) / 2, z + sz * (D0 - b) / 2; big = q.uniform() < .62 or i == seed % 4; face = ('W' if sx < 0 else 'E') + ('N' if sz < 0 else 'S')
            h = (48 + 150 * tall) * q.uniform(.62, 1.15) if big else q.uniform(18, 34); LOT[(seed, i)](X, Z, a, b, seed, face) if (seed, i) in LOT else openhouse(X, Z, a, b, 62, seed) if (seed, i) == (14, 2) else tower(X, Z, a, b, h, seed=seed * 7 + i, face=face) if big else flats(X, Z, a, b, h, seed * 7 + i, face)
    else:
        nx = 3 if W0 > 70 else 2; wx = W0 / nx
        for sz in (-1, 1):
            b = D0 * .40
            for i in range(nx): a = wx - (.0 if q.uniform() < .5 else 2.6); X = x - W0 / 2 + (i + .5) * wx; face = ('N' if sz < 0 else 'S') + ('W' if i == 0 else '') + ('E' if i == nx - 1 else ''); h = q.uniform(13, 34) + 26 * tall; key = (seed, i + (sz > 0) * 3); LOT[key](X, z + sz * (D0 - b) / 2, a, b, seed, face) if key in LOT else flats(X, z + sz * (D0 - b) / 2, a, b, h, seed * 11 + i + (sz > 0) * 3, face)
        yard(x, z, W0, D0 * .2, seed)
def yard(x, z, w, d, seed):
    q = np.random.RandomState(seed + 70); [W.put('tree%d' % q.randint(3), x + t, Y + .16, z + q.uniform(-1, 1) * d * .2, q.uniform(0, 360), q.uniform(.8, 1.1)) for t in np.arange(-w / 2 + 6, w / 2 - 4, 12)]; [W.put('benchC', x + t, Y + .16, z + d * .3, 180) for t in (-10, 12)]; [W.put('lampB', x + t, Y + .16, z - d * .3) or W.light(x + t, Y + 3, z - d * .3, '#ffdca0', 1.6) for t in (-18, 0, 18)]
def park(x, z, w, d, seed):
    q = np.random.RandomState(seed + 8); hill = lambda X, Z: Y + .2 + np.clip(1 - np.maximum(np.abs(X - x) / (w / 2), np.abs(Z - z) / (d / 2)) ** 4, 0, 1) * (1.3 + 1.5 * noise(np.stack([X * .03, X * 0 + seed, Z * .03], -1)) - 1.6 * np.exp(-((X - x) ** 2 + (Z - z) ** 2) / 260)); w1, d1 = w - 2 * SIDE, d - 2 * SIDE
    W.grid(x - w1 / 2, x + w1 / 2, z - d1 / 2, z + d1 / 2, 2.6, hill, M('grass', '#eaf2c8', 3.4)); at = lambda X, Z: float(hill(np.array([X]), np.array([Z]))[0])
    # a pond with a small fountain, a path round it and two that cross
    W.lathe((x, Y - .2, z), [(11.5, .0), (11.5, .72), (11.0, .86), (10.4, .86), (10.2, .3)], KERB, 44); n = 40; v = [(0, Y + .42, 0)] + [(sin(t) * 10.4, Y + .42, cos(t) * 10.4) for t in np.linspace(0, 2 * pi, n + 1)]
    with W.at(x, 0, z): W.mesh(v, [[0, i, i + 1] for i in range(1, n + 1)], [(a[0], a[2]) for a in v], M('pool', '#ffffff', 1), n=np.tile(V(0, 1, 0), (len(v), 1))); W.lathe((0, Y + .1, 0), [(1.3, 0), (1.1, .5), (.35, .7), (.3, 1.5), (1.2, 1.9), (1.25, 2.02), (.3, 1.8), (0, 1.8)], KERB, 24)
    ring = [(x + sin(t) * 16, z + cos(t) * 16) for t in np.linspace(0, 2 * pi, 33)]; path = lambda P, r=1.7: [ribbon(P, i, r, at) for i in range(len(P) - 1)]
    path(ring); [path([(x + ux * t, z + uz * t) for t in np.linspace(17, L, 10)]) for ux, uz, L in ((1, 0, w1 / 2), (-1, 0, w1 / 2), (0, 1, d1 / 2), (0, -1, d1 / 2))]
    for k in range(26):
        X, Z = x + q.uniform(-.46, .46) * w1, z + q.uniform(-.46, .46) * d1
        if math.hypot(X - x, Z - z) < 20 or min(abs(X - x), abs(Z - z)) < 4: continue
        (palm2(X, at(X, Z), Z, q.uniform(7, 10), .1, k) if q.uniform() < .22 else W.put('tree%d' % q.randint(3), X, at(X, Z) - .1, Z, q.uniform(0, 360), q.uniform(1.3, 2.1)))
    [(lambda X, Z: W.put('bush' if q.uniform() < .6 else 'bushB', X, at(X, Z), Z, q.uniform(0, 360), q.uniform(.7, 1.4)))(x + q.uniform(-.48, .48) * w1, z + q.uniform(-.48, .48) * d1) for _ in range(34)]
    [(W.put('benchC', x + sin(t) * 19, at(x + sin(t) * 19, z + cos(t) * 19), z + cos(t) * 19, math.degrees(t) + 180), W.put('lampB', x + sin(t + .3) * 19, at(x + sin(t + .3) * 19, z + cos(t + .3) * 19), z + cos(t + .3) * 19), W.light(x + sin(t + .3) * 19, Y + 4.4, z + cos(t + .3) * 19, '#ffdca0', 2.)) for t in np.arange(.4, 6.2, .785)]
def ribbon(P, i, r, at):
    a, b = V(*P[i]), V(*P[i + 1]); c0, c1 = V(*P[max(0, i - 1)]), V(*P[min(len(P) - 1, i + 2)]); n0, n1 = b - c0, c1 - a; s0, s1 = [V(-n[1], n[0]) / np.linalg.norm(n) * r for n in (n0, n1)]; Q = [(p[0], max(at(*p), at(*(p + V(.01, 0)))) + .10, p[1]) for p in (a + s0, b + s1, b - s1, a - s0)]; L = np.linalg.norm(b - a); W.quad(*Q, M('slabs', '#e2cfae', 2.4, wet=.25), uv=[[i * L, 0], [i * L + L, 0], [i * L + L, 2 * r], [i * L, 2 * r]])
def market(x, z, w, d, seed):
    q = np.random.RandomState(seed); inlay(x, z, w, d)
    with W.set(show=False): [W.box((x + i * 9.5, Y, z + j * 11), (3, 1.4, 1.6), DARK, bevel=0) for i in range(-3, 4) for j in range(-2, 3) if abs(i) + abs(j) > 1]
    [W.put('stallC', x + i * 9.5, Y + .16, z + j * 11, 0 if j % 2 else 180, 1.15, q.choice(['#ffffff', '#ffd9b0', '#c8f0e4', '#ffc4d4', '#d8d4ff'])) or W.light(x + i * 9.5, Y + 2.2, z + j * 11 + (1 if j % 2 else -1), '#ffc070', 1.3) for i in range(-3, 4) for j in range(-2, 3) if abs(i) + abs(j) > 1]
    [palm2(x + sx * w * .36, Y + .1, z + sz * d * .36, 9, .08, int(sx * 3 + sz) + 9) for sx in (-1, 0, 1) for sz in (-1, 1)]
    for j in range(-2, 2):        # strings of lamps from stall to stall
        for i in range(-3, 3): cable((x + i * 9.5, Y + 6.2, z + j * 11 + 5.5), (x + (i + 1) * 9.5, Y + 6.2, z + j * 11 + 5.5), 1.); [W.lathe(tuple(on_line((x + i * 9.5, Y + 6.2, z + j * 11 + 5.5), (x + (i + 1) * 9.5, Y + 6.2, z + j * 11 + 5.5), 1., t) - V(0, .2, 0)), [(0, 0), (.13, .1), (0, .22)], M('plain', q.choice(['#ffd28a', '#ff9a6a', '#8ae8ff']), 1, .9), 6, solid=False) for t in (.2, .5, .8)]
        [W.cyl((x + i * 9.5, Y, z + j * 11 + 5.5), .06, 6.3, DARK, 6) for i in (-3, 0, 3)]
def inlay(x, z, w, d, rays=False):
    """a pattern in the pavement: bands of blue stone, and thin lines of light between them"""
    a, b, y = w / 2 - 7, d / 2 - 7, Y + .185; BL, IV = M('slabs', '#5f7f98', 2.0, wet=.6, dirt=.05), M('slabs', '#fff4dc', 2.0, wet=.4)
    with W.set(solid=False):
        bar = lambda x0, x1, z0, z1, m, h=0: W.quad((x0, y + h, z1), (x1, y + h, z1), (x1, y + h, z0), (x0, y + h, z0), m, uv=[[x0, z1], [x1, z1], [x1, z0], [x0, z0]])
        for s in (-1, 1): bar(x - a, x + a, z + s * b - .7, z + s * b + .7, BL); bar(x + s * a - .7, x + s * a + .7, z - b + .7, z + b - .7, BL); bar(x - a + .7, x + a - .7, z + s * (b - .95) - .05, z + s * (b - .95) + .05, neon('cyan', .7), .004); bar(x + s * (a - .95) - .05, x + s * (a - .95) + .05, z - b + .7, z + b - .7, neon('cyan', .7), .004)
        if rays:
            n = 48; ring = lambda r0, r1, t0, t1, m: W.quad(*[(x + sin(t) * r, y, z + cos(t) * r) for r, t in ((r1, t0), (r1, t1), (r0, t1), (r0, t0))], m, uv=[[t0 * 32, r1], [t1 * 32, r1], [t1 * 32, r0], [t0 * 32, r0]])
            for i in range(n): t0, t1 = i / n * 2 * pi, (i + 1) / n * 2 * pi; ring(31.5, 33.6, t0, t1, BL if i % 2 else IV); ring(33.8, 33.9, t0, t1, neon('gold', .7))
        else:
            for i in range(-3, 3): bar(x + i * 9.5 + 4.55, x + i * 9.5 + 4.95, z - b + 1.6, z + b - 1.6, IV)
            for j in range(-2, 2): X = z + j * 11 + 5.5; bar(x - a + 1.6, x + a - 1.6, X - 1.3, X - .5, BL, .003); bar(x - a + 1.6, x + a - 1.6, X + .5, X + 1.3, BL, .003)
def clock(x, z, w, d):
    """the square, and the tower that is seen from everywhere"""
    ST, TL = M('ashlar', '#f0dcc0', 3.0, dirt=.05), M('tiles', '#2f9a94', 2.2); H = 176.
    for i, (r_, y_) in enumerate(((31, .3), (30.4, .6), (29.8, .9))): W.lathe((x, Y + .1, z), [(r_, 0), (r_, y_), (0, y_)], WALK if i == 2 else KERB, 64)
    b = Y + 1.0
    with W.at(x, 0, z):
        for y0, y1, s0, s1 in ((b, b + 16, 13, 12), (b + 16, b + 92, 10.5, 9.4), (b + 92, b + 118, 11.6, 11.6)):
            P0 = [(s0, s0), (s0, -s0), (-s0, -s0), (-s0, s0)]; g = lambda t, s0=s0, s1=s1: (1 + (s1 / s0 - 1) * t, 0.); shaft(P0, False, y0, y1, 4 if y1 < b + 100 else 1, '#f3dcc0' if y1 < b + 90 else '#f7ead4', .35, bay=2.6, fl=4.2, grow=g if s0 != s1 else None); lid([(s1 + .8, s1 + .8), (s1 + .8, -s1 - .8), (-s1 - .8, -s1 - .8), (-s1 - .8, s1 + .8)], y1 + .4, ST, 1.0, WHT)
        for sx in (-1, 1):
            for sz in (-1, 1): W.box((sx * 9.6, b + 16.4, sz * 9.6), (2.6, 76, 2.6), ST, bevel=0); W.box((sx * 11.8, b + 92, sz * 11.8), (2.2, 34, 2.2), ST, bevel=0); W.lathe((sx * 11.8, b + 126, sz * 11.8), [(1.7, 0), (1.5, .6), (0, 6)], TL, 8)
        T = b + 118.4; W.lathe((0, T, 0), [(9.6, 0), (9.6, 9), (10.4, 9.4), (10.4, 10.2), (8.4, 10.6)], WHT, 32); [W.box((sin(t) * 9.4, T, cos(t) * 9.4), (1., 9.4, 1.), ST, a=math.degrees(t), bevel=0) for t in np.linspace(0, 2 * pi, 13)[:-1]]
        W.lathe((0, T + 10.4, 0), [(8.6, 0), (8.0, 3), (5.6, 9), (2.6, 14), (1.5, 20), (1.5, 24), (2.2, 24.6), (.9, 27), (.25, 40), (0, 42)], TL, 28)
        # four faces, nineteen metres across, lit from behind
        for a in (0, 90, 180, 270):
            with W.at(0, b + 105, 0, a), W.set(solid=False):
                R = rot(90); W.lathe((0, 0, 11.6), [(9.9, 0), (9.9, .9), (9.1, 1.0), (9.0, .5)], M('steel', '#e0a94a', 1.6), 48, R=R); W.lathe((0, 0, 11.6), [(9.1, .5), (0, .52)], M('plain', '#ffe9bd', 1, .46), 48, R=R)
                for i in range(12): t = i * pi / 6; big = i % 3 == 0; (lambda c, s, l, w_: W.quad(*[(c[0] + p * w_ * cos(t) + r_ * l * sin(t), c[1] - p * w_ * sin(t) + r_ * l * cos(t), 12.2) for p, r_ in ((-1, -1), (1, -1), (1, 1), (-1, 1))], DARK))((sin(t) * 7.6, cos(t) * 7.6), 0, 1.0 if big else .6, .36 if big else .2)
                for t, l, w_ in ((210, 4.9, .42), (0, 7.2, .28)): t = math.radians(t); W.quad(*[(p * w_ * cos(t) + r_ * sin(t), -p * w_ * sin(t) + r_ * cos(t), 12.28) for p, r_ in ((-1, -1.2), (1, -1.2), (.5, l), (-.5, l))], DARK)
                W.lathe((0, 0, 12.2), [(.7, 0), (.6, .2), (0, .25)], M('steel', '#e0a94a', 1.6), 16, R=R)
            with W.at(0, b, 0, a): W.box((-3.2, 0, 13.0), (1.2, 7, 1.2), ST, bevel=0); W.box((3.2, 0, 13.0), (1.2, 7, 1.2), ST, bevel=0); W.box((0, 7, 13.0), (8.4, 1.4, 1.5), ST, bevel=0); W.quad((-2.6, 0, 12.99), (2.6, 0, 12.99), (2.6, 7, 12.95), (-2.6, 7, 12.95), DARK, solid=False); [W.box((s * 1.28, .2, 13.0), (2.3, 5.2, .16), M('panel', '#2f7f86', 1.6, wear=.2), bevel=.04, solid=False) for s in (-1, 1)]; W.box((0, 5.7, 13.02), (5.0, .9, .1), M('plain', '#ffdf9e', 1, .7), bevel=0, solid=False); [W.box((s * 2.52, 0, 13.7), (.10, 6.9, .10), neon('cyan', .8), bevel=0, solid=False) for s in (-1, 1)]
        for t in np.linspace(0, 2 * pi, 17)[:-1]: W.put('lampB', sin(t) * 27, b, cos(t) * 27); W.light(sin(t) * 27, b + 3.4, cos(t) * 27, '#ffdca0', 2.2); W.put('plantC', sin(t + .2) * 27.4, b, cos(t + .2) * 27.4, t * 50); W.put('benchC', sin(t - .2) * 25, b, cos(t - .2) * 25, math.degrees(t - .2))
    inlay(x, z, w, d, True)
    for sx in (-1, 1):
        for sz in (-1, 1): palm2(x + sx * w * .40, Y + .1, z + sz * d * .40, 11, .06, int(sx + 3 * sz) + 9); palm2(x + sx * w * .29, Y + .1, z + sz * d * .42, 9, .08, int(sx + 5 * sz) + 9); palm2(x + sx * w * .42, Y + .1, z + sz * d * .27, 9.6, .08, int(2 * sx + 5 * sz) + 9)
def hotels(x, z, w, d, seed):
    q = np.random.RandomState(seed + 21); W0, D0 = w - 2 * SIDE, d - 2 * SIDE
    for i in range(2): X = x + (i - .5) * W0 * .52; tower(X, z - D0 * .2, W0 * .44, D0 * .48, q.uniform(34, 66), 3, seed=seed * 5 + i, shape=['round', 'oval', 'cut'][q.randint(3)], tint=q.choice(PASTEL), base=9.6)
    # a pool among palms on the side of the sea
    P = [(x + sin(t) * 13 * (1 + .18 * sin(2 * t)), z + D0 * .29 + cos(t) * 6.4) for t in np.linspace(0, 2 * pi, 29)[:-1]]; W.slab(P, Y, Y + .42, KERB); v = [(a, Y + .45, b) for a, b in [(x, z + D0 * .29)] + [(x + (a - x) * .94, z + D0 * .29 + (b - z - D0 * .29) * .92) for a, b in P + P[:1]]]; W.mesh(v, [[0, i, i + 1] for i in range(1, 29)], [(a[0] - x, a[2] - z - D0 * .29) for a in v], M('pool', '#ffffff', 1), n=np.tile(V(0, 1, 0), (len(v), 1)))
    [palm2(x + q.uniform(-.46, .46) * W0, Y + .1, z + D0 * (.12 if i % 2 else .46), q.uniform(7, 11), .12, seed + i) for i in range(9)]; [W.put('cafe', x + t, Y + .16, z + D0 * .43, t * 9) for t in np.arange(-W0 * .4, W0 * .42, 7)]
# ---------------------------------------------------------------- a track for the train above the streets
def loop(x0, x1, z0, z1, r, step=8., m=40):
    """a round of straights and bends. Each bend begins r before the corner, tightens, holds and opens again, so that whoever rides it is not thrown from one moment to the next"""
    u = np.linspace(0, 1, m + 1); k = np.minimum(1, np.minimum(u, 1 - u) / .3); k = k * k * (3 - 2 * k); t = np.r_[0, np.cumsum((k[1:] + k[:-1]) / 2)]; t *= pi / 2 / t[-1]; h = (t[1:] + t[:-1]) / 2; X, Z = np.r_[0, np.cumsum(np.cos(h))], np.r_[0, np.cumsum(np.sin(h))]; X, Z = X / X[-1] * r, Z / X[-1] * r; Z = Z / Z[-1] * r; P = []
    for (cx, cz), (ax, az), (bx, bz) in (((x1, z0), (-1, 0), (0, 1)), ((x1, z1), (0, -1), (-1, 0)), ((x0, z1), (1, 0), (0, -1)), ((x0, z0), (0, 1), (1, 0))): P += [(float(cx + ax * (r - a) + bx * b), float(cz + az * (r - a) + bz * b)) for a, b in zip(X, Z)]
    P.append(P[0]); O = []
    for a, b in zip(P, P[1:]): L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(L / step)); O += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
    return O
MONO, MY = loop(-190, 250, -215, 205, 32), Y + 13.
def bar(P, w, h, m, solid=True, loop=True):
    """a bar along P (its lower middle), without a seam in its bends. loop: all the way round, first point not repeated"""
    P = np.array(P, float); n = len(P); D = np.roll(P, -1, 0) - P
    if not loop: D[-1] = D[-2]
    l = np.linalg.norm(D, axis=1); D /= l[:, None]; T = np.roll(D, 1, 0) + D; T[0] = T[0] if loop else D[0]; T[:, 1] = 0; T /= np.linalg.norm(T, axis=1, keepdims=True); N = np.c_[T[:, 2], np.zeros(n), -T[:, 0]]; O = N / np.maximum(.5, (N * np.c_[D[:, 2], np.zeros(n), -D[:, 0]]).sum(1) / np.maximum(1e-6, np.hypot(D[:, 0], D[:, 2])))[:, None]
    I = np.r_[np.arange(n), 0]; S = np.r_[0, np.cumsum(l)]; U, i = V(0, 1, 0), np.arange(n if loop else n - 1)
    for a, b, q, k in ((O * w / 2, O * w / 2 + U * h, N, h), (-O * w / 2 + U * h, -O * w / 2, -N, h), (O * w / 2 + U * h, -O * w / 2 + U * h, np.tile(U, (n, 1)), w), (-O * w / 2, O * w / 2, np.tile(-U, (n, 1)), w)):
        W.mesh(np.r_[(P + a)[I], (P + b)[I]], np.r_[np.c_[i + 1, i, i + n + 1], np.c_[i + 1, i + n + 1, i + n + 2]], np.r_[np.c_[S, S * 0], np.c_[S, S * 0 + k]], m, n=np.r_[q[I], q[I]], solid=solid)
def monorail():
    n = len(MONO); d = 0; bar([(a, MY - 1.6, b) for a, b in MONO], 1.0, 1.4, WHT); bar([(a, MY - .40, b) for a, b in MONO], 1.06, .10, neon('cyan', .5), solid=False)
    for i in range(n):
        (a, b), (c, e) = MONO[i], MONO[(i + 1) % n]; L = math.hypot(c - a, e - b); d += L
        if d > 25:        # a pillar, but not in the middle of a crossing or in the canal
            if min(abs(a - x) for x, _ in AX) > 14 or min(abs(b - z) for z, _ in AZ) > 14:
                if abs(b - CZ) > CW + 2: d = 0; W.lathe((a, Y - .1, b), [(1.3, 0), (1.3, .7), (.75, 1.0), (.62, MY - Y - 4), (1.3, MY - Y - 1.5), (1.3, MY - Y - 1.0)], WHT, 14); W.lathe((a, Y + .75, b), [(1.32, 0), (1.32, .14)], neon('gold', .5), 14, solid=False)
def skybridge(a, b, y, w=4.4):
    """a street of glass from tower to tower"""
    a, b = V(a[0], y, a[1]), V(b[0], y, b[1]); L = np.linalg.norm(b - a); A = math.degrees(math.atan2(*(b - a)[[0, 2]])); m = (a + b) / 2
    with W.at(*m, A): W.box((0, -.5, 0), (w, .5, L), WHT, bevel=0, top=DECKW); [W.beam((s * w / 2, 1.1, -L / 2), (s * w / 2, 1.1, L / 2), .10, .10, CHROME, bevel=0) for s in (-1, 1)]; [W.quad(*((s * w / 2, 0, -s * L / 2), (s * w / 2, 0, s * L / 2), (s * w / 2, 1.1, s * L / 2), (s * w / 2, 1.1, -s * L / 2)), M('plain', '#a8dce8', 1, .10)) for s in (-1, 1)]; [W.beam((s * w / 2, -.45, -L / 2), (s * w / 2, -.45, L / 2), .12, .12, neon('pink', .7), bevel=0, solid=False) for s in (-1, 1)]; [W.pipe([(-w / 2, 0, z), (-w / 2, 2.6, z), (-w / 4, 3.5, z), (w / 4, 3.5, z), (w / 2, 2.6, z), (w / 2, 0, z)], .06, DARK, 5, solid=False) for z in np.arange(-L / 2 + 2, L / 2, 4)]
# ---------------------------------------------------------------- all of it
# parts of the city, each in a file of its own (bake/city_parts/*.py): LOT[(block, lot)] = f(x, z, w, d, block, face) puts a building of its own on a lot; FINE.append((x0, y0, z0, x1, y1, z1, k)) is a room high up that gets fine light; AFTER.append(f) adds what comes last.
# block = row * 6 + column in PLAN; lots of a T block: 0 north-west, 1 north-east, 2 south-east, 3 south-west; of an M block: 0 to 2 the north side from the west, 3 to 5 the south side
LOT, AFTER, FINE = {}, [], []; PARTS_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'city_parts')
for p_ in sorted(os.listdir(PARTS_)):
    if p_.endswith('.py'): exec(compile(open(os.path.join(PARTS_, p_)).read(), p_, 'exec'))
roads(); monorail()
for j, row in enumerate(PLAN):
    for i, k in enumerate(row):
        (x, w), (z, d) = mid(AX, i), mid(AZ, j); s = j * 6 + i; block(x, z, w, d)
        if k in 'TM': lots(x, z, w, d, k == 'T', s)
        elif k == 'P': park(x, z, w, d, s)
        elif k == 'K': market(x, z, w, d, s)
        elif k == 'C': clock(x, z, w, d)
        else: hotels(x, z, w, d, s)
# the great street gets a strip of palms down its middle
for j in range(6):
    z, d = mid(AZ, j); W.slab([(43, z + d / 2 - 7), (43, z - d / 2 + 7), (37, z - d / 2 + 7), (37, z + d / 2 - 7)], Y - .2, Y + .22, WALK, side=KERB); [palm2(40, Y + .1, t, 10 + (k % 3), .05, k + j * 9) if k % 2 == 0 else W.put('bush', 40, Y + .2, t, k * 40, 1.3) for k, t in enumerate(np.arange(z - d / 2 + 11, z + d / 2 - 8, 8.5))]
[palm2(t, Y, 366, 9 + k % 3, .1, k) for k, t in enumerate(np.arange(-360, 361, 15))]; [(W.put('lampB', t + 7, Y, 367.5), W.light(t + 7, Y + 3.4, 367.5, '#ffdca0', 1.8), W.put('benchC', t + 4, Y, 366.4, 0)) for t in np.arange(-360, 350, 15)]
for a in (90, 180, 270):
    with W.at(0, 0, 0, a): [(W.put('lampB', t, Y, 367.5), W.light(t, Y + 3.4, 367.5, '#ffdca0', 1.6)) for t in np.arange(-355, 356, 18)]
for f_ in AFTER: f_()
# far away: more city beyond the water, only shapes
def isle(x, z, a, L, n, seed):
    """a piece of city on the other shore"""
    q = np.random.RandomState(seed)
    with W.at(x, 0, z, a), W.set(group='far', solid=False):
        W.box((0, -3, 0), (L, 6, 150), SEAWALL, bevel=0)
        for k in range(n): X = q.uniform(-.48, .48) * L; Z = q.uniform(-60, 60); s = q.uniform(22, 44); h = (24 + 150 * math.exp(-(X / L * 5) ** 2) * q.uniform(.4, 1)) * q.uniform(.6, 1); P, soft = poly('box', s, s * q.uniform(.7, 1.2)); P = [(X + p[0], Z + p[1]) for p in P]; shaft(P, soft, 3, 3 + h, q.choice([0, 1, 2]), q.choice(PASTEL + DEEP), .3, 4, 4); W.slab(P, 2 + h, 3 + h, WHT)
[isle(sin(math.radians(a)) * R, cos(math.radians(a)) * R, a, L, n, a) for a, R, L, n in ((20, 1000, 620, 26), (75, 1120, 700, 28), (140, 1050, 560, 24), (200, 980, 640, 26), (255, 1150, 720, 30), (320, 1040, 600, 26))]
# what the life of the city is made of (src/places/city_life.js): the blocks it walks and drives round, the track, where one can sit
def spots(name): return [[round(float(x), 2) for x in (*t, math.degrees(math.atan2(Q[0, 2], Q[2, 2])))] for Q, t, _ in W.kinds[name]['at']]
E_('streets', 0, Y, 0, blocks=[[round(q, 2) for q in (x, z, w, d)] + [PLAN[j][i]] for j in range(6) for i in range(6) for (x, w), (z, d) in [(mid(AX, i), mid(AZ, j))]], ax=AX, az=AZ, mono=[[round(a, 2), round(b, 2)] for a, b in MONO], my=MY)
# a lamp that would stand in a lamp post goes, tables in front of a post or a bench move aside
W.kinds['lampB']['at'] = [o for o in W.kinds['lampB']['at'] if math.hypot(o[1][0] - 177.2, o[1][2] - 19) > .3]
for x, z, dx, dz in ((166.2, -14., 0, -.3), (239., -195.1, 0, .3), (261., -86.6, 0, .2), (296.4, 228.5, -.45, -.15), (331., -234.4, -.5, .35)):
    for o in W.kinds['cafe']['at']:
        if math.hypot(o[1][0] - x, o[1][2] - z) < .15: o[1][0] += dx; o[1][2] += dz
E_('hides', 0, 0, 0, L=HIDES); E_('spots', 0, Y, 0, bench=spots('benchC'), cafe=spots('cafe'), stall=spots('stallC'))
E_('check', 58.4, Y + .2, 60, 180, id='street', r=4); E_('check', -9, Y + 1, -160 + 24, 0, id='park', r=4); E_('check', 95, Y + 1.2, -20, 180, id='clock', r=4); E_('check', 0, Y, 367, 0, id='sea', r=4); E_('check', 95, Y + .2, 80, 180, id='market', r=4)
# how the light is spread: fine where people walk, coarse high up
def near(c):
    n = np.maximum(0, c[:, 1] - Y - 6) * 2.5 + np.maximum(0, np.maximum(np.abs(c[:, 0]), np.abs(c[:, 2])) - EDGE) * .2
    for x0, y0, z0, x1, y1, z1, k in FINE: n = np.where((c >= (x0, y0, z0)).all(1) & (c <= (x1, y1, z1)).all(1), np.minimum(n, k), n)       # rooms high up, where he walks too
    return n
if __name__ == '__main__':
    quick = 'quick' in sys.argv
    if 'dry' in sys.argv:
        t = sum(len(p['t']) for p in W.P if p['show']); s = sum(len(p['t']) for p in W.P if p['solid']); K = {k: (len(q['at']), [sum(len(p['t']) for p in l) for l in q['L']]) for k, q in W.kinds.items() if q['at']}; print('triangles', t, 'solid', s, 'pieces', len(W.P), 'lamps', len(W.lights)); print(K); by = {}
        for p in W.P: by[LAYERS[p['layer']]] = by.get(LAYERS[p['layer']], 0) + len(p['t'])
        if 'solid' in sys.argv:       # only what is solid, without light, for the tests of the rules (dev/city.mjs)
            import json; T = np.concatenate([p['v'][p['t']].reshape(-1, 9) for p in W.P if p['solid']]).astype('<f4'); T.tofile('/tmp/city_solid.f32'); json.dump(W.ents, open('/tmp/city_ents.json', 'w'), default=lambda q: q.tolist() if hasattr(q, 'tolist') else float(q))
        print(by); sys.exit()
    from PIL import Image; Image.fromarray(np.zeros((64, 64), np.uint8)).save('public/city_sea.png')
    LIGHT = dict(az=238, el=16, sun=[1., .72, .44], sunI=4.2, sky=[.22, .30, .50], glow=(9., 8., 7.))
    W.finish('city', fine=6.5 if quick else 5., coarse=36., near=near, rays=24 if quick else 96, light=LIGHT, probe=((-380, 1, -380), (380, 61, 380), 10. if quick else 7.))
