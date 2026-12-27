"""What moves in the storage hall, of the same stuff as the hall itself: belts, parcels, shelves on wheels, doors. python3 bake/hall_gear.py -> public/hall_gear.bin (read by src/gfx/gear.js, drawn by src/places/hall_make.js)"""
import os
here = os.path.dirname(os.path.abspath(__file__)); part = lambda f, a, b: open(os.path.join(here, f)).read().split(a, 1)[1].split(b, 1)[0]
exec(open(os.path.join(here, 'quay.py')).read().split('# ================================================================ the ground')[0])
exec('def inline(' + part('gear.py', 'def inline(', 'def torn('))
exec('RD, Y0' + part('hall.py', 'RD, Y0', 'ROUTE = []')); cos, sin, pi = math.cos, math.sin, math.pi; exec('PAL = [' + part('hall.py', 'PAL = [', 'for k in range(6): W.kind('))
FONT |= {'5': '11111100001111000001000011000101110', '1': '00100011000010000100001000010001110', '7': '11111000010001000100010000100001000', '8': '01110100011000101110100011000101110', '6': '01110100001000011110100011000101110'}
G = {}; TAPE, INK, KRAFT, RUB, WHT = M('plain', '#dcc79c', 1), M('plain', '#3a2f28', 1), M('cardboard', '#c49a66', 1.6), M('plain', '#1f2328', 1), M('plain', '#f2ecdc', 1)
def kind(name, f, near): W.kind(name, whole(f), near=near); G[name] = W.kinds[name]
def arrow(w, x, y, z, s, m): # this way up
    for q in (-1, 1): X = x + q * s * .6; w.quad((X - s * .12, y, z), (X + s * .12, y, z), (X + s * .12, y + s * .7, z), (X - s * .12, y + s * .7, z), m); w.mesh([(X - s * .36, y + s * .7, z), (X + s * .36, y + s * .7, z), (X, y + s * 1.2, z)], [[0, 1, 2]], [(0, 0), (1, 0), (.5, 1)], m)
    w.quad((x - s, y - s * .24, z), (x + s, y - s * .24, z), (x + s, y - s * .1, z), (x - s, y - s * .1, z), m)
# ---- a metre of belt, a metre wide: rubber slats, a yellow chevron that shows which way it runs (+z)
def slats(w):
    for i in range(2): w.box((0, -.10, -.25 + i * .5), (1, .10, .455), RUB.but(tint=rgb('#30353c' if i else '#2a2e35')), bevel=.02)
    w.mesh([(-.16, .004, -.30), (0, .004, -.02), (.16, .004, -.30), (.16, .004, -.10), (0, .004, .18), (-.16, .004, -.10)], [[0, 4, 1], [0, 5, 4], [1, 4, 3], [1, 3, 2]], [(0, 0)] * 6, M('plain', '#f0b52e', 1, .25), n=np.tile(V(0, 1, 0), (6, 1)))
kind('slats', slats, 40)
# ---- parcels that ride on them: as big as BOX in hall_rules.js says, standing on 0
def parcel_(sx, h, sz, c, k):
    def f(w):
        m = KRAFT.but(tint=rgb(c)); w.box((0, 0, 0), (sx, h, sz), m, bevel=.035); e = .006
        for q in (1, -1):
            with w.at(0, 0, 0, 0 if q > 0 else 180): w.quad((-.13, h * .45, sz / 2 + e), (.13, h * .45, sz / 2 + e), (.13, h - .03, sz / 2 + e), (-.13, h - .03, sz / 2 + e), TAPE)
            with w.at(0, 0, 0, 90 * q): w.quad((-.3, h * .3, sx / 2 + e), (.3, h * .3, sx / 2 + e), (.3, h * .72, sx / 2 + e), (-.3, h * .72, sx / 2 + e), WHT); [w.quad((-.24, h * .3 + (.07 + i * .1) * h, sx / 2 + e * 2), (.24 - i * .07, h * .3 + (.07 + i * .1) * h, sx / 2 + e * 2), (.24 - i * .07, h * .3 + (.11 + i * .1) * h, sx / 2 + e * 2), (-.24, h * .3 + (.11 + i * .1) * h, sx / 2 + e * 2), INK) for i in range(3)]
        w.quad((-.13, h + e, sz / 2 - .03), (.13, h + e, sz / 2 - .03), (.13, h + e, -sz / 2 + .03), (-.13, h + e, -sz / 2 + .03), TAPE)
        if k == 2:
            for s in (-1, 1): w.box((s * sx * .3, -.004, 0), (.07, h + .016, sz + .02), M('plain', '#c9482f', 1), bevel=0)
        if k == 0: arrow(w, sx * .28, h * .25, sz / 2 + e, .22, INK)
    return f
for k_, (s_, c_) in enumerate((((1.7, 1.05, 1.5), '#c49a66'), ((1.4, .62, 1.9), '#d8b27c'), ((1.9, 1.25, 1.6), '#b58754'))): kind(f'ride{k_}', parcel_(*s_, c_, k_), 34)
# ---- what the one at the end piles up: a hall box, 1.9 each way, steel corners, a big white label
def pile(w):
    S = 1.9; h = S / 2; w.box((0, 0, 0), (S - .08, S, S - .08), KRAFT.but(tint=rgb('#c9a06c')), bevel=.03); ST = M('panel', '#3f63a0', 1.6, wear=.45, dirt=.1)
    for x in (-1, 1):
        for z in (-1, 1): w.box((x * (h - .08), 0, z * (h - .08)), (.18, S, .18), ST, bevel=.02)
    for y in (0, S - .15):
        for q in (0, 90, 180, 270):
            with w.at(0, 0, 0, q): w.box((0, y, h - .07), (S - .3, .15, .15), ST, bevel=.02)
    for q in (0, 90, 180, 270):
        with w.at(0, 0, 0, q):
            z = h - .032; w.quad((-.50, .62, z), (.50, .62, z), (.50, 1.36, z), (-.50, 1.36, z), WHT); arrow(w, .22, .80, z + .006, .19, M('plain', '#c9482f', 1)); [w.quad((-.42, .74 + i * .13, z + .006), (-.12 + .05 * (i % 2), .74 + i * .13, z + .006), (-.12 + .05 * (i % 2), .80 + i * .13, z + .006), (-.42, .80 + i * .13, z + .006), INK) for i in range(4)]
    w.box((0, S - .02, 0), (S - .5, .025, .30), TAPE, bevel=0)
kind('pile', pile, 30)
# ---- a whole rack on wheels: 33 long, 13 high, 12 deep; its open side is z = -6 (what looks at the floor)
def rack(w):
    L, H_, D = 33., 13., 12.
    for x in np.linspace(-L / 2 + .3, L / 2 - .3, 4):
        for z in (-D / 2 + .22, D / 2 - .3): w.box((x, .3, z), (.42, H_ - .3, .42), UPR, bevel=.04)
        w.box((x, .1, 0), (.5, .7, D - .1), DARK, bevel=.04)
        if not w.low:
            for z in (-D / 2 + .7, D / 2 - 1.): w.lathe((x + .3, .42, z), [(0, 0), (.42, 0), (.42, .22), (0, .22)], RUB, 20, R=rot(0, 0, -90)); w.lathe((x + .53, .42, z), [(0, 0), (.2, 0), (.16, .05), (0, .06)], BEAM, 14, R=rot(0, 0, -90))
    for y in (.8, 6.9, 12.62):
        for z in (-D / 2 + .1, D / 2 - .1): w.box((0, y - .1, z), (L, .48, .2), BEAM, bevel=.03)
        w.box((0, y + .1, 0), (L - .1, .2, D - .4), DECK, bevel=0)
    w.box((0, .05, -D / 2 + .05), (L, .62, .16), M('panel', '#e9ad28', 2.6, wear=.4), bevel=.03)
    for i in range(int(L / 1.1)): X = -L / 2 + .3 + i * 1.1; w.mesh([(X, .08, -D / 2 - .035), (X + .5, .08, -D / 2 - .035), (X + .85, .64, -D / 2 - .035), (X + .35, .64, -D / 2 - .035)], [[0, 2, 1], [0, 3, 2]], [(0, 0)] * 4, M('plain', '#1c1d20', 1))
    for x, y, k, s in ((-11, 1.1, 0, .86), (0, 1.1, 5, .92), (11, 1.1, 2, .86), (-11, 7.2, 4, .86), (0, 7.2, 1, .76), (11, 7.2, 3, .76)):
        with w.at(x, y, .4, R=yaw(180) * s): _far(k)(w)
    for i, (x, y, s) in enumerate(((-5.4, 1.1, 1.3), (-5.2, 2.4, .9), (5.6, 1.1, 1.5), (-5.6, 7.2, 1.6), (5.4, 7.2, 1.2), (5.7, 8.4, .8))): w.box((x, y, -4.2), (s, s, s), KRAFT.but(tint=rgb(('#c49a66', '#d8b27c', '#b58754')[i % 3])), a=i * 17, bevel=.03)
    if w.low: return
    for x in (-L / 2 + .3, L / 2 - .3): w.lathe((x, 13.0, -D / 2 + .3), [(.16, 0), (.16, .16), (.10, .28), (0, .32)], M('plain', '#ff8a2a', 1, 1.), 14)
kind('rack', rack, 60)
# ---- the shelf with the van: boards, orange beams, stripes, four shoes that run on the posts
def shelf(w):
    X, Z = 12.4, 11.; n = 10
    for i in range(n): w.box((-X / 2 + (i + .5) * X / n, -.12, 0), (X / n - .03, .12, Z - .2), DECK.but(tint=np.clip(DECK.tint * (.88 + .22 * ((i * 7) % 5) / 5), 0, 1)), bevel=.014)
    for s in (-1, 1): w.box((0, -.52, s * (Z / 2 - .1)), (X, .50, .2), BEAM, bevel=.03); w.box((s * (X / 2 - .1), -.52, 0), (.2, .50, Z - .3), BEAM, bevel=.03)
    for x in (-3, 0, 3): w.box((x, -.48, 0), (.26, .34, Z - .3), UPR, bevel=.03)
    for x in (-1, 1):
        for z in (-1, 1): w.box((x * (X / 2 - .1), -.8, z * (Z / 2 - .2)), (.52, 1.3, .52), DARK, bevel=.05)
        for i in range(8): w.quad((x * (X / 2 - .5) - .18, .004, -Z / 2 + .7 + i * 1.25), (x * (X / 2 - .5) - .18, .004, -Z / 2 + 1.3 + i * 1.25), (x * (X / 2 - .5) + .18, .004, -Z / 2 + 1.5 + i * 1.25), (x * (X / 2 - .5) + .18, .004, -Z / 2 + .9 + i * 1.25), YEL)
kind('vanshelf', shelf, 60)
# ---- the hatch: 4.9 wide, 4.2 high, goes up
def hdoor(w):
    w.box((0, 0, 0), (4.9, 4.2, .14), M('panel', '#c4562e', 2.6, wear=.55, dirt=.25), bevel=.03)
    for y in (.1, 1.4, 2.7, 3.94): w.box((0, y, 0), (4.8, .16, .26), DARK, bevel=.03)
    for x in (-2.1, 0, 2.1): w.box((x, .1, 0), (.16, 3.95, .24), DARK, bevel=.03)
    for s in (0, 180):
        with w.at(0, 0, 0, s): text('4118', (0, 2.02, .075), .8, M('plain', '#f2e6c8', 1))
kind('hdoor', hdoor, 40)
# ---- the great round door: a wheel of steel that rolls aside. It stands on its middle, its face looks to -x
def round_(w):
    R_, T = 21.6, 1.5; n = 48 if w.low else 120; ST = M('panel', '#7f8fa6', 5., wear=.45, dirt=.3); q = rot(0, 0, 90)
    w.lathe((T / 2, 0, 0), [(0, 0), (R_ - .25, 0), (R_, .25), (R_, T - .25), (R_ - .25, T), (R_ - 2.2, T), (R_ - 2.5, T - .35), (0, T - .35)], ST, n, R=q)
    for r_, wd, h, m in ((R_ - 1.2, 1.7, .22, BEAM), (13.6, 1.1, .30, UPR), (5.2, 1.4, .5, DARK)): w.lathe((-T / 2 + (.35 if r_ < 19 else 0), 0, 0), [(r_ - wd / 2, 0), (r_ - wd / 2, h), (r_ + wd / 2, h), (r_ + wd / 2, 0)], m, n, R=q)
    for i in range(12):
        a = i * pi / 6
        with w.at(-T / 2 + .3, 0, 0, R=rot(math.degrees(a))): w.box((-.12, 5.6, 0), (.5, 7.6, 1.0), UPR, bevel=.08); w.box((-.1, 14.0, 0), (.42, 4.8, .8), UPR, bevel=.08); [w.lathe((-.36, y, 0), [(.22, 0), (.20, .08), (.0, .12)], M('steel', '#c9ced4', 1), 10, R=q) for y in ((6.2, 12.6, 14.6, 18.2) if not w.low else ())]
        with w.at(-T / 2, 0, 0, R=rot(math.degrees(a + pi / 12))): w.box((-.05, 20.2, 0), (.5, 1.3, 2.2), M('panel', '#e9ad28', 2.6, wear=.4), bevel=.06)
    w.lathe((-T / 2 + .1, 0, 0), [(0, .9), (2.4, .8), (3.4, .5), (4.4, 0)], ST, 48, R=q); w.lathe((-T / 2 - .75, 0, 0), [(0, .25), (.9, .2), (1.2, 0)], BEAM, 32, R=q)
    for i in range(24): # daylight between the plates
        with w.at(-T / 2 + .36, 0, 0, R=rot(i * 15 + 7.5)): w.box((-.06, 7.2, 0), (.1, 3.6, .14), DAY, bevel=0); w.box((-.06, 15.2, 0), (.1, 3.2, .20), DAY, bevel=0)
    for r_, wd in ((18.75, .22), (12.2, .16)): w.lathe((-T / 2 + .35, 0, 0), [(r_ - wd, 0), (r_ - wd, .09), (r_ + wd, .09), (r_ + wd, 0)], DAY, n, R=q)
DAY = M('plain', '#e8f3ff', 1, 1.); kind('rounddoor', round_, 220)
# ---- the bakery on its way: hangs in four wires under a crane, later it stands on a wagon
def bakery(w):
    global r; r = np.random.RandomState(4); _shop[0] = 1; house(0, 0, -.6, 0, 11, 5.6, 4.6, '#f3d3a0', 'hip', TILE, 'shop', 11, foot=.1, lit=1.)
kind('bakery', bakery, 60)
def ride(w):
    w.box((0, -.5, 0), (13, .5, 8), DECK, bevel=.03); [w.box((0, -.62, s * 3.9), (13, .5, .2), BEAM, bevel=.03) for s in (-1, 1)]
    for x in (-6.2, 6.2):
        for z in (-3.7, 3.7): w.pipe([(x, -.1, z), (x * .18, 13, z * .18)], .04, DARK, 5, ends=False)
    w.box((0, 12.8, 0), (3.4, .7, 2), BEAM, bevel=.08); w.pipe([(0, 13.4, 0), (0, 40, 0)], .07, DARK, 6, ends=False)
kind('crane', ride, 90)
# ---- small things: a doorbell on its bracket, a lampshade with a fringe (0 is its lower edge), a label that sticks
def bell(w): w.box((0, -.10, .02), (.16, .34, .04), DARK, bevel=.01); w.pipe([(0, .14, .03), (0, .20, .20), (0, .12, .27)], .018, IRN, 6); w.lathe((0, -.12, .27), [(.15, 0), (.135, .03), (.10, .10), (.07, .19), (0, .23)], M('steel', '#f0bb4a', 1), 22); w.lathe((0, -.17, .27), [(0, 0), (.035, .03), (0, .07)], DARK, 10); w.pipe([(0, -.15, .27), (0, -.55, .27)], .01, M('plain', '#c0392b', 1), 5)
def shade(w):
    w.lathe((0, 0, 0), [(.52, 0), (.50, .06), (.30, .46), (.26, .50), (.25, .50), (.29, .45), (.49, .05), (.51, 0)], M('canvas', '#e88f9c', .7), 12 if w.low else 36); w.lathe((0, .49, 0), [(.27, 0), (.28, .02), (.26, .04)], M('steel', '#eec06a', 1), 24)
    if not w.low: [w.box((math.sin(a) * .51, -.11, math.cos(a) * .51), (.03, .12, .012), M('cloth', '#f4e3b0', .4), a=math.degrees(a), bevel=0) for a in np.linspace(0, 6.283, 41)[:-1]]
def tag(w): Y = M('plain', '#f2bf2a', 1, .15); [(lambda P: w.quad(*(P if s > 0 else P[::-1]), Y))([(-.20, -.15, s * .003), (.20, -.15, s * .003), (.20, .15, s * .003), (-.20, .15, s * .003)]) for s in (1, -1)]; [w.quad((x0, y0, .006), (x1, y0, .006), (x1, y1, .006), (x0, y1, .006), INK) for x0, y0, x1, y1 in ((-.18, -.13, .18, -.12), (-.18, .12, .18, .13), (-.18, -.12, -.17, .12), (.17, -.12, .18, .12), (-.12, -.03, .04, .03))]; w.mesh([(.03, -.09, .006), (.13, 0, .006), (.03, .09, .006)], [[0, 1, 2]], [(0, 0), (1, 0), (0, 1)], INK)
kind('bell', bell, 30); kind('shade', shade, 30); kind('tag', tag, 30)
# ---- the train, seen only from the door: engine, and a flat wagon with somebody's house on it
def wheels(w, xs, r_=.55):
    for x in xs: [w.lathe((x, r_, s * .95), [(0, 0), (r_, 0), (r_, .10), (r_ * .86, .14), (r_ * .8, .05), (.18, .05), (.14, .16), (0, .18)], M('steel', '#5a6068', 1.), 12 if w.low else 24, R=rot(90 * s)) for s in (-1, 1)]
def wagon(k):
    def f(w):
        w.box((0, .9, 0), (12.6, .45, 7.8), M('planks', '#8f6a45', 2.), bevel=.04); w.box((0, .55, 0), (12.6, .5, 1.6), DARK, bevel=.04); [w.box((0, 1.0, s * 3.9), (12.6, .4, .16), BEAM, bevel=.03) for s in (-1, 1)]; wheels(w, (-4.6, -3.2, 3.2, 4.6)); w.box((6.9, .75, 0), (1.4, .16, .2), DARK, bevel=0)
        with w.at(0, 1.35, 0): _far(k)(w)
    return f
for k_ in range(3): kind(f'wagon{k_}', wagon((4, 1, 2)[k_]), 80)
def flat(w): w.box((0, .9, 0), (12.6, .45, 7.8), M('planks', '#8f6a45', 2.), bevel=.04); w.box((0, .55, 0), (12.6, .5, 1.6), DARK, bevel=.04); [w.box((0, 1.0, s * 3.9), (12.6, .4, .16), BEAM, bevel=.03) for s in (-1, 1)]; wheels(w, (-4.6, -3.2, 3.2, 4.6)); w.box((6.9, .75, 0), (1.4, .16, .2), DARK, bevel=0)
kind('flat', flat, 80)
def engine(w):
    RD_, BK, BR = M('panel', '#b5372a', 2., wear=.3), M('panel', '#23282f', 2., wear=.3), M('steel', '#e0b45a', 1.); n = 18 if w.low else 40
    w.box((0, .9, 0), (11, .5, 3.), BK, bevel=.05); w.lathe((-1.2, 2.9, 0), [(0, 0), (1.5, 0), (1.55, .1), (1.55, 6.0), (1.4, 6.1), (0, 6.15)], RD_, n, R=rot(0, 0, -90)); [w.lathe((-.8 + i * 1.7, 2.9, 0), [(1.57, 0), (1.62, .04), (1.62, .18), (1.57, .22)], BR, n, R=rot(0, 0, -90)) for i in range(4)]
    w.box((-3.4, 1.4, 0), (4.0, 4.0, 3.6), RD_, bevel=.1); w.box((-3.4, 5.4, 0), (4.8, .3, 4.3), BK, bevel=.08); [w.quad((-4.6, 3.2, s * 1.82) if s > 0 else (-2.2, 3.2, s * 1.82), (-2.2, 3.2, s * 1.82) if s > 0 else (-4.6, 3.2, s * 1.82), (-2.2, 4.8, s * 1.82) if s > 0 else (-4.6, 4.8, s * 1.82), (-4.6, 4.8, s * 1.82) if s > 0 else (-2.2, 4.8, s * 1.82), M('plain', '#ffc676', 1, .8)) for s in (-1, 1)]
    w.lathe((3.9, 4.2, 0), [(.42, 0), (.40, .9), (.75, 1.8), (.82, 2.0), (.6, 2.05)], BK, n); w.dome((1.4, 4.3, 0), .6, .7, BR, n, 6); w.lathe((4.95, 2.9, 0), [(0, .1), (.5, .08), (.55, 0)], M('plain', '#fff0c0', 1, 1.), 20, R=rot(0, 0, -90))
    w.mesh([(5.4, .15, -1.9), (7.4, .15, 0), (5.4, .15, 1.9), (5.4, 1.7, -1.7), (6.6, 1.5, 0), (5.4, 1.7, 1.7)], [[0, 4, 1], [0, 3, 4], [1, 4, 5], [1, 5, 2], [3, 5, 4]], [(0, 0), (2, 0), (4, 0), (0, 2), (2, 2), (4, 2)], M('panel', '#e9ad28', 2.)); wheels(w, (-3.6, 3.6), .7); wheels(w, (-1.4, .4, 2.2), .95)
kind('engine', engine, 90)
# ---- what is outside: a white slope, pines, the line on its bank. Bright by itself, for eyes that come out of the dark
def outside(w):
    w.quad((146, -60, -260), (146, -60, 260), (146, 120, 260), (146, 120, -260), M('plain', '#cfe2f7', 9., .55)) if False else w.quad((148, -60, -240), (148, -60, 240), (148, 130, 240), (148, 130, -240), M('plain', '#cfe2f7', 9., .6))
    q = np.random.RandomState(9); SN = lambda g=.42: M('plain', '#dfeaf6', 6., g); X = np.linspace(0, 150, 26 if not w.low else 14); Z = np.linspace(-110, 110, 34 if not w.low else 18)
    hgt = lambda x, z: -1.2 - .06 * x + (0 if x < 60 else ((x - 60) * .55) ** 1.25) + 2.5 * math.sin(z * .05 + x * .03) * min(1, x / 20) + 1.2 * math.sin(x * .16 + z * .11) * min(1, x / 20); f_ = lambda x, z: hgt(x, z) if not 34 < x < 46 else hgt(34, z) * .2 - 2.6
    v = [(x, f_(x, z), z) for x in X for z in Z]; m = len(Z); w.mesh(v, [t for i in range(len(X) - 1) for j in range(m - 1) for a in (i * m + j,) for t in ([a, a + 1, a + m + 1], [a, a + m + 1, a + m])], [(x, z) for x, _, z in v], SN())
    for s in (-1, 1): w.box((40 + s * .95, -2.5, 0), (.14, .2, 220), M('steel', '#6a7078', 1.), bevel=0)
    for z in np.arange(-108, 109, 2.4 if not w.low else 6): w.box((40, -2.62, z), (3.2, .16, .5), WOODD, bevel=0)
    for i in range(44 if not w.low else 26):
        x, z = q.uniform(52, 140), q.uniform(-105, 105); y = f_(x, z); s = q.uniform(1., 2.2)
        for j, (r_, b) in enumerate(((2.0, .8), (1.55, 2.3), (1.05, 3.8))): w.lathe((x, y + b * s, z), [(r_ * s, 0), (r_ * .5 * s, 1.1 * s), (0, 2.1 * s)], M('plain', '#5d8a7c' if j else '#4b7568', 1, .10), 8); w.lathe((x, y + (b + .5) * s, z), [(r_ * .80 * s, 0), (r_ * .42 * s, .72 * s), (0, 1.68 * s)], SN(.36), 8)
kind('outside', outside, 400)
things(G, 'public/hall_gear.bin')
