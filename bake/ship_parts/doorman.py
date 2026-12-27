"""The room of clocks and the ballroom (read into ship.py). x 42 to 78, z 10 to 72, the floor at KY.
clocks: every clock out of every house, each with a time of its own, and a little room behind one of the tall cases
ballroom: panelled walls, a floor for dancing, a balcony for the band. The west wall is two halves that slide apart on their track (own:dm_west_n, own:dm_west_s), the east wall sinks (own:dm_east) once the kitchen (own:dm_kitchen) hangs in front of it. All of them are baked where they are when shut or arrived, src/places/ship/doorman.js moves them and has their solid parts: the ent `dance` tells it which"""
PARQ, TEAL, ROSY, GOLD, VELV, IVORY, NOON, SOOT = M('planks', '#c08a4e', 1.2, wear=.12), M('plaster', '#2f6d70', 3., dirt=.08), M('plaster', '#b5655a', 3., dirt=.1), M('steel', '#e0b45a', 1.4), M('plain', '#8f2f38', 1.), M('plain', '#f6ecd4', 1., .22), M('plain', '#bcd8ff', 1., .55), M('plain', '#2b2320', 1.)
DH, DR = 12., np.random.RandomState(903); CASES = []
def seen(c, size, m, **k):
    with W.set(solid=False): box(c, size, m, **{'bevel': .03, **k})
def dress(x0, z0, x1, z1, y, h, holes=(), wood=WOODD, step=2.4):
    """panels below, a rail over them and a cornice, on the side to the left as one goes from the first corner to the second (m of wall())"""
    L = math.hypot(x1 - x0, z1 - z0)
    with W.at(x0, y, z0, math.degrees(math.atan2(x1 - x0, z1 - z0)) - 90):
        a = 0.; spans = []
        for q, o, w, k in sorted(holes):
            if o < 1.3: spans.append((a, q - w / 2 - .2)); a = q + w / 2 + .2
        spans.append((a, L))
        for a, b in spans:
            if b - a < .1: continue
            c, n = (a + b) / 2, max(1, round((b - a) / step)); s = (b - a) / n; seen((c, 0, -.20), (b - a, 1.25, .07), wood, bevel=0); seen((c, 1.25, -.22), (b - a, .10, .13), SKIRT, bevel=.02); seen((c, 0, -.23), (b - a, .26, .10), SKIRT, bevel=.02); [seen((a + (i + .5) * s, .40, -.245), (s - .5, .68, .04), wood, bevel=.015) for i in range(n)]
        seen((L / 2, h - .42, -.26), (L, .42, .22), SKIRT, bevel=.05); seen((L / 2, h - .62, -.21), (L, .09, .09), GOLD, bevel=0)
def fine(x0, z0, x1, z1, y, h, m, holes=(), back=HULL, **k): wall(x0, z0, x1, z1, y, h, m, back, holes); dress(x0, z0, x1, z1, y, h, holes, **k)
# ================ what tells the time
def _dial(rim, wide):
    def f(w):
        n = 14 if w.low else 32; w.lathe((0, 0, 0), [(1., 0), (1. + wide * .3, .10), (1. - wide * .35, .17), (1. - wide, .09)], rim, n, R=rot(90)); w.lathe((0, 0, 0), [(1. - wide, .06), (0, .06)], IVORY, n, R=rot(90))
        for i in range(12):
            t = i * pi / 6; q = i % 3 == 0
            if q or not w.low: w.box((sin(t) * (.98 - wide - .10), cos(t) * (.98 - wide - .10), .065), (.055 if q else .03, .17 if q else .10, .02), SOOT, R=rot(0, 0, -i * 30), bevel=0)
    return f
W.kind('dm_dialA', _dial(GOLD, .13), far=130, near=16); W.kind('dm_dialB', _dial(WOODD, .20), far=130, near=16)
W.kind('dm_hand', lambda w: (w.box((0, .36, 0), (.075, .86, .02), SOOT, bevel=0), w.box((0, -.12, .0), (.05, .16, .02), SOOT, bevel=0)), far=90, near=30, cast=False)
def clock(x, y, r, t=None, rim=None, z=-.21):
    """on a wall, in the space of the wall (W.at): t the hour it shows, 0 to 12"""
    t = DR.uniform(0, 12) if t is None else t; W.put('dm_dialA' if (DR.rand() < .5 if rim is None else rim) else 'dm_dialB', x, y, z, 180, r)
    for a, l, w, d in ((t * 30, .52, 1.5, .085), (t % 1 * 360, .80, 1., .10)): W.put('dm_hand', x, y, z - d * r, 0, V(r * w, r * l, r), R=rot(0, 180, -a))
def _tall(w):
    """a tall case clock, 2.7 m, a glass door in front of the pendulum (which the game swings)"""
    b = 0 if w.low else .03; w.box((0, 0, 0), (.74, .5, .46), WOODD, bevel=b); [w.box((s * .25, .5, 0), (.10, 1.3, .38), WOOD, bevel=0) for s in (-1, 1)]; w.box((0, .5, -.15), (.5, 1.3, .06), SOOT, bevel=0); w.box((0, 1.72, .02), (.62, .10, .40), WOODD, bevel=0); w.box((0, 1.8, 0), (.72, .72, .46), WOOD, bevel=b); w.box((0, 2.52, 0), (.86, .10, .56), WOODD, bevel=b)
    if not w.low: [w.dome((s * .32, 2.62, .1), .06, .12, GOLD, 8, 4) for s in (-1, 1)]
    w.lathe((0, 2.62, 0), [(.30, 0), (.18, .12), (.05, .16), (.06, .24), (0, .3)], WOODD, 8 if w.low else 16)
W.kind('dm_tall', _tall, far=120, near=18)
def tall(x, z, a):
    """against a wall, it looks towards a"""
    W.put('dm_tall', x, KY, z, a); t = math.radians(a); hard(x - .38, x + .38, KY, KY + 2.6, z - .38, z + .38); CASES.append([round(x, 2), KY, round(z, 2), a])
    with W.at(x, KY, z, a + 180): clock(0, 2.16, .29, rim=1, z=-.19)
W.kind('dm_chair', lambda w: (w.box((0, .42, 0), (.50, .09, .48), VELV, bevel=0 if w.low else .03), [w.box((x, 0, z), (.05, .42, .05), GOLD, bevel=0) for x in (-.21, .21) for z in (-.2, .2)], [w.box((x, .5, -.21), (.045, .62, .045), GOLD, bevel=0) for x in (-.21, .21)], w.box((0, .98, -.21), (.5, .16, .05), GOLD, bevel=0), w.box((0, .62, -.21), (.3, .3, .03), VELV, bevel=0)), far=90, near=16)
def chair(x, z, a): W.put('dm_chair', x, KY, z, a); hard(x - .24, x + .24, KY, KY + .5, z - .24, z + .24)
W.kind('dm_col', lambda w: (w.lathe((0, 0, 0), [(.62, 0), (.62, .22), (.50, .34), (.42, .50), (.38, 9.9), (.50, 10.2), (.62, 10.5), (.62, 10.8)], SKIRT, 10 if w.low else 22), w.lathe((0, 10.0, 0), [(.41, 0), (.45, .06), (.41, .12)], GOLD, 10 if w.low else 22), w.lathe((0, .46, 0), [(.44, 0), (.48, .06), (.44, .12)], GOLD, 10 if w.low else 22)), far=400, near=26, big=True, occ=True)
def pillar(x, z):
    W.put('dm_col', x, KY, z)
    with W.set(show=False): W.cyl((x, KY, z), .44, 10.8, SKIRT, 10, bevel=0)
def tallwin(q, o, w, h):
    """a tall window in a wall, moonlight behind it, curtains drawn back"""
    with W.set(solid=False):
        W.box((q, o, -.19), (w, h, .03), NOON, bevel=0); [W.box((q + s * (w / 2 + .05), o - .1, -.23), (.14, h + .2, .12), SKIRT, bevel=.02) for s in (-1, 1)]; W.box((q, o - .16, -.28), (w + .5, .14, .26), SKIRT, bevel=.02); W.box((q, o + h, -.23), (w + .3, .16, .14), SKIRT, bevel=.02); [W.box((q + x, o, -.215), (.07, h, .05), SKIRT, bevel=0) for x in (-w / 6, w / 6)]; [W.box((q, o + h * k, -.215), (w, .07, .05), SKIRT, bevel=0) for k in (.3, .62)]
        W.pipe([(q - w / 2 - .7, o + h + .35, -.42), (q + w / 2 + .7, o + h + .35, -.42)], .05, GOLD, 6)
        for s in (-1, 1): W.pipe([(q + s * (w / 2 + .30), o + h + .3, -.38), (q + s * (w / 2 + .22), o + h * .6, -.38), (q + s * (w / 2 + .42), o + 1.1, -.38), (q + s * (w / 2 + .40), o - .6, -.38)], .24, VELV, 7); W.lathe((q + s * (w / 2 + .42), o + 1.05, -.38), [(.27, 0), (.29, .07), (.27, .14)], GOLD, 10)

# ================ the room of clocks
fine(54, 72, 74, 72, KY, DH, ROSY); fine(74, 72, 74, 48, KY, DH, ROSY, [(13, 0, 1.5, 2.5)]); fine(44, 48, 44, 60.4, KY, DH, ROSY)
fine(74, 48, 44, 48, KY, DH, ROSY, [(14, 0, 5.2, 6.2)], back=TEAL)
def many_(x0, z0, x1, z1, L, lo=2.9, keep=()):
    """clocks all over a wall: big ones first, none over another"""
    got = list(keep)
    with W.at(x0, KY, z0, math.degrees(math.atan2(x1 - x0, z1 - z0)) - 90):
        for r_, n in ((1.25, 2), (.8, 5), (.5, 9), (.32, 12)):
            for _ in range(n * 14):
                r = r_ * DR.uniform(.85, 1.15); x, y = DR.uniform(r + .5, L - r - .5), DR.uniform(lo + r, 10.6 - r)
                if n and all(math.hypot(x - a, y - b) > r * 1.25 + c * 1.25 + .1 for a, b, c in got): got.append((x, y, r)); clock(x, y, r); n -= 1
with W.at(74, KY, 72, -180 + 90): clock(5.6, 6.3, 2.7, 10.13, rim=1)
many_(54, 72, 74, 72, 20); many_(74, 72, 74, 48, 24, keep=[(5.6, 6.3, 3.), (13, 1.6, 2.)]); many_(44, 48, 44, 60.4, 12.4); many_(74, 48, 44, 48, 30, keep=[(14, 3., 4.2), (14, 8.4, 1.7)])
with W.at(74, KY, 48, -90 - 90): clock(14, 8.6, 1.6, 3.4, rim=1)
for x, z, a in ((56.4, 71.4, 180), (60.2, 71.4, 180), (64.6, 71.4, 180), (73.4, 61.8, 270), (73.4, 56, 270), (73.4, 51, 270), (44.6, 54.2, 90), (44.6, 58.2, 90), (56.2, 48.62, 0), (63.8, 48.62, 0)): tall(x, z, a)
with W.set(solid=False): box((60, KY, 60), (9, .025, 13), RUGR, bevel=0); box((60, KY, 60), (8, .035, 12), M('plain', '#c99a55', 1.), bevel=0); box((60, KY, 60), (7.7, .045, 11.7), RUGR, bevel=0)
# a case whose door stands ajar: behind it somebody has put away the ones that cry
floor(74.4, 81, 55, 63, KY)
with W.at(74, KY, 59, 90): [seen((s * .98, 0, -.36), (.34, 3.0, .5), WOOD) for s in (-1, 1)]; seen((0, 2.95, -.36), (2.6, .22, .66), WOODD); seen((0, 3.17, -.36), (1.9, .5, .46), WOOD); seen((0, 3.67, -.36), (2.2, .14, .6), WOODD)
with W.at(73.42, KY, 59.8, 200): seen((.72, .05, 0), (1.44, 2.4, .08), WOOD); seen((.72, .4, .02), (1.0, 1.6, .08), SOOT, bevel=0); W.lathe((1.3, 1.2, .1), [(0, 0), (.06, .02), (0, .1)], GOLD, 8, R=rot(90), solid=False)
hard(73.3, 74, KY, KY + 2.9, 60.0, 60.3); hard(73.3, 74, KY, KY + 2.9, 57.85, 58.2)
fine(81, 63, 81, 55, KY, 5, paper(5)); fine(74.2, 63, 81, 63, KY, 5, paper(5)); fine(81, 55, 74.2, 55, KY, 5, paper(5)); seen((77.6, KY + 5, 59), (7.2, .3, 8.4), HULL); many_(81, 63, 81, 55, 8, lo=1.4, keep=[(0, 9, 4), (8, 9, 4), (4, 9.4, 4)]); crates(79.6, KY, 57, 0, (2, 1), 'was'); drop(77.6, KY + 5, 59, 1.6, 5.)
W.box((79.4, KY, 61.6), (1.6, .9, 1.4), WOODD, bevel=.04); CUCKOO = [[80.75, KY + 2.4, 57.4, 270], [80.75, KY + 2.9, 60.8, 270], [77.4, KY + 2.6, 62.75, 180], [73.75, KY + 3.6, 53.4, 270], [44.25, KY + 3.8, 51, 90]]

# ================ the ballroom
floor(42, 78, 10, 48, KY, PARQ); floor(57, 63, 7.4, 10, KY); [bar([(x, 10), (x, 8.8)], KY) for x in (57.1, 62.9)]
with W.set(solid=False):
    for R_, w_, m in ((13.6, .5, WOODD), (12.8, .14, GOLD), (5.2, .30, WOODD), (4.6, .12, GOLD)): W.lathe((60, KY, 29), [(R_, .0), (R_, .016), (R_ - w_, .016), (R_ - w_, 0)], m, 72)
    for i in range(8): t = i * pi / 4; W.beam((60 + sin(t) * 5.3, KY + .006, 29 + cos(t) * 5.3), (60 + sin(t) * 12.6, KY + .006, 29 + cos(t) * 12.6), .22, .02, WOODD)
fine(78, 10, 42, 10, KY, DH, TEAL, [(18, 0, 5, 5)]); dress(42, 48, 78, 48, KY, DH, [(18, 0, 5.2, 6.2)]); wall(42, 48, 44, 48, KY, DH, TEAL, HULL); wall(74, 48, 78, 48, KY, DH, TEAL, HULL)
for a, b in ((48, 39), (17, 10)): fine(78, a, 78, b, KY, DH, TEAL)
[W.box((78, KY, z), (.5, DH, .3), SKIRT, bevel=.03) for z in (16.86, 39.14)]
with W.at(78, KY, 10, 180): [tallwin(q, 1.9, 2.6, 6.4) for q in (26.6, 32)]; tallwin(12.2, 1.9, 2.2, 6.4)
with W.at(42, KY, 48, 0): [tallwin(q, 1.9, 2.6, 6.4) for q in (4.4, 10.2, 25.8, 31.6)]
for x, z in ((43.4, 11), (77, 11), (43.4, 47), (77, 47), (55.6, 10.9), (64.4, 10.9), (55.2, 47.1), (64.8, 47.1)): pillar(x, z)
for x, z, a in ((46.4, 46.9, 180), (47.4, 46.9, 180), (52.2, 46.9, 180), (68, 46.9, 180), (72, 46.9, 180), (73, 46.9, 180), (47.4, 11.1, 0), (48.4, 11.1, 0), (77, 42.2, 270), (77, 43.4, 270)): chair(x, z, a)
# the ceiling is a frame: in the middle it is open, and the great lamp hangs through
for x0, x1, z0, z1 in ((42, 51, 10, 48), (69, 78, 10, 48), (51, 69, 10, 20), (51, 69, 38, 48)): W.box(((x0 + x1) / 2, KY + DH, (z0 + z1) / 2), (x1 - x0, .5, z1 - z0), M('plaster', '#e9dcc0', 3., dirt=.1), bevel=0, top=HULL)
with W.set(solid=False):
    for a, b in (((51, 20), (69, 20)), ((69, 20), (69, 38)), ((69, 38), (51, 38)), ((51, 38), (51, 20))): W.beam((a[0], KY + DH - .1, a[1]), (b[0], KY + DH - .1, b[1]), .5, .5, SKIRT); W.beam((a[0], KY + DH - .38, a[1]), (b[0], KY + DH - .38, b[1]), .2, .1, GOLD)
    W.pipe([(60, KY + 13.2, 29), (60, 78, 29)], .09, IRONG, 6); W.lathe((60, KY + 9.6, 29), [(0, 0), (.3, .1), (.5, .5), (.2, 1.), (.14, 2.4), (.4, 2.9), (.1, 3.6), (0, 3.7)], GOLD, 20)
    for R_, y, n in ((2.7, 10.3, 14), (1.6, 11.5, 8)):
        W.lathe((60, KY + y, 29), [(R_ + .08, 0), (R_ + .08, .16), (R_ - .08, .16), (R_ - .08, 0), (R_ + .08, 0)], GOLD, 40)
        for i in range(n): t = i * 2 * pi / n; x, z = 60 + sin(t) * R_, 29 + cos(t) * R_; W.cyl((x, KY + y + .16, z), .06, .3, MILK, 6, bevel=0); W.dome((x, KY + y + .46, z), .07, .18, LITW, 6, 3)
        [W.pipe([(60, KY + y + 1.1, 29), (60 + sin(t) * R_, KY + y + .1, 29 + cos(t) * R_)], .035, GOLD, 5) for t in np.arange(4) * pi / 2]
W.light(60, KY + 9.4, 29, '#ffd49a', 13., 24.); [W.light(x, KY + 5, z, '#ffc98a', 2.6, 13.) for x, z in ((47, 15), (73, 15), (47, 43), (73, 43))]; [drop(x, KY + DH, z, 4.6) for x, z in ((47, 15.6), (47, 42), (73, 42))]
for x in (52, 68): drop(x, KY + 14, 60, 6.)
drop(60, KY + 15, 66, 7.)
# the band's balcony, and what they left behind
W.box((71.6, KY + 3.9, 11.9), (10.6, .3, 3.5), WOODD, top=WOOD, bevel=.04); bar([(66.4, 10.3), (66.4, 13.5)], KY + 4.2); bar([(68.6, 13.5), (76.8, 13.5), (76.8, 10.3)], KY + 4.2); way(71, KY + 5.2, 12); W.light(71, KY + 6.8, 12.6, '#ffc98a', 1.6, 7.)
[W.beam((x, KY + 2.5, 10.2), (x, KY + 3.9, 13.), .22, .22, GOLD, solid=False) for x in (67.4, 71.6, 75.8)]; seen((71.6, KY + 3.8, 13.66), (10.8, .5, .1), SKIRT)
for x, a in ((68.6, 20), (70.6, 0), (74.2, -20)): W.put('dm_chair', x, KY + 4.2, 11.6, a)
W.slab([(66.0, 14.2), (68.2, 14.2), (68.2, 15.9), (67.7, 16.8), (66.7, 17.0), (66.0, 16.4)], KY + .72, KY + 1.12, SOOT, bevel=.03); seen((67.1, KY + .62, 14.15), (2.0, .12, .4), IVORY, bevel=0); [W.cyl((x, KY, z), .07, .72, SOOT, 8, bevel=0) for x, z in ((66.3, 14.6), (67.9, 14.6), (67, 16.5))]; hard(66.2, 68, KY, KY + .8, 14.4, 16.2); seen((67.1, KY, 13.4), (.9, .5, .4), VELV)
bar([(42.75, 47.6), (42.75, 10.4)], KY)                                      # a banister behind the wall that slides, so that nobody dances out
# ================ the walls that go, on their track
with W.set(solid=False): [W.beam((42, KY + y, -4.2), (42, KY + y, 62.2), .34, .2, RIB) for y in (-.34, DH + .12)]; [W.beam((42, KY + DH + .2, z), (45, KY + DH + 4, z), .2, .2, IRONG) for z in (-3, 7, 51, 61)]
def slide(name, z0, z1):
    with W.set(group='own:' + name, solid=False): fine(42, z0, 42, z1, KY + .02, DH - .04, TEAL)
    with W.set(group='own:' + name, solid=False), W.at(42, KY, z0, -90): [tallwin(q, 1.9, 2.6, 6.4) for q in ((4., 9.5, 15.) if name[-1] == 'n' else (4., 9.5, 15.))]
slide('dm_west_n', 10.05, 28.98); slide('dm_west_s', 29.02, 47.95)
with W.set(group='own:dm_east', solid=False): fine(78, 38.98, 78, 17.02, KY + .02, DH - .1, TEAL)
with W.set(group='own:dm_east', solid=False), W.at(78, KY, 38.98, 90): [tallwin(q, 1.9, 2.6, 6.4) for q in (4.5, 11, 17.5)]
# ================ somebody's kitchen, comes down on its chains. What is solid in it: x, foot, z, across, high, deep, seen from its own floor
KIT = [[84.2, -.6, 28, 12.0, .6, 22], [84.2, 0, 17.16, 12.0, 8.4, .3], [84.2, 0, 38.84, 12.0, 8.4, .3], [90.05, 0, 28, .3, 8.4, 22], [84.2, 8.4, 28, 12.0, .3, 22], [83.6, 0, 28.6, 2.6, .92, 1.5], [89.2, 0, 24, 1.2, 1.1, 2.2], [89.25, 0, 33, 1.1, 3.3, 2.8], [85, 0, 17.9, 5.4, .95, 1.1], [80.4, 0, 18.0, 1.2, 2.3, 1.2]]
MINTY, CHQ, CHROME = M('panel', '#9fc7b0', 1.6, wear=.15), M('plaster', '#e8d49a', 3., dirt=.1), M('steel', '#b9c0c4', 1.6)
with W.set(group='own:dm_kitchen', solid=False), W.at(0, KY, 0):
    box((84.19, -.6, 28), (11.94, .6, 21.98), WOODD, top=KTILE, bevel=0); [box((84.19, 0, z), (11.94, 8.4, .3), CHQ, bevel=0) for z in (17.16, 38.84)]; box((90.05, 0, 28), (.3, 8.4, 21.98), CHQ, bevel=0); box((84.2, 8.4, 28), (12.1, .3, 22.1), HULL, bevel=.03); [seen((78.3, 0, z), (.26, 8.4, .5), SKIRT) for z in (17.2, 38.8)]; seen((78.3, 8.1, 28), (.26, .5, 21.8), SKIRT)
    for z in range(9): [box((79 + x * 1.33 + (z % 2) * .66, .004, 18.6 + z * 2.4), (.66, .012, 1.2), M('plain', '#7fa59a', 1.), bevel=0) for x in range(8)]
    seen((84.2, 1.7, 38.66), (11.6, .1, .08), MINTY, bevel=0); seen((84.2, 1.7, 17.34), (11.6, .1, .08), MINTY, bevel=0); seen((89.88, 1.7, 28), (.08, .1, 21.4), MINTY, bevel=0)
    # table with a cloth and somebody's breakfast
    box((83.6, .84, 28.6), (2.6, .08, 1.5), WOOD, bevel=.02); [box((83.6 + x, 0, 28.6 + z), (.12, .84, .12), WOODD, bevel=0) for x in (-1.15, 1.15) for z in (-.6, .6)]; box((83.6, .90, 28.6), (1.5, .025, 1.54), VELV, bevel=0); [W.cyl((x, .93, z), .16, .025, WHTM, 14, bevel=0) for x, z in ((83, 28.3), (84.1, 28.9))]; W.lathe((83.6, .93, 28.5), [(0, 0), (.13, .02), (.17, .12), (.13, .24), (.05, .28), (0, .33)], MINTY, 16); [W.cyl((x, .93, z), .06, .10, MINTY, 10, bevel=0) for x, z in ((83.3, 28.7), (84.3, 28.6))]
    # cooker with a hood, pots
    box((89.2, 0, 24), (1.2, 1.06, 2.2), WHTM, bevel=.05); box((88.57, .2, 24), (.06, .6, 1.5), SOOT, bevel=.02); box((88.5, .84, 24), (.05, .05, 1.5), CHROME, bevel=0); [W.cyl((89.2 + x, 1.06, 24 + z), .24, .04, SOOT, 14, bevel=0) for x in (-.25, .3) for z in (-.5, .5)]; W.cyl((89., 1.1, 23.5), .24, .30, COP, 16); W.cyl((89.45, 1.1, 24.5), .2, .2, MINTY, 16); W.lathe((89.35, 3.6, 24), [(1.1, 0), (1.1, .2), (.35, 1.1), (.35, 4.7)], CHROME, 4, a0=45, a1=405, smooth=False)
    # dresser with plates
    box((89.3, 0, 33), (1.0, 1.05, 2.8), MINTY, bevel=.03); box((89.55, 1.05, 33), (.5, 2.15, 2.8), MINTY, bevel=.02); box((89.3, 3.2, 33), (1.1, .1, 3.0), MINTY, bevel=.02); [box((88.78, .15, 33 + z), (.04, .75, .8), CHQ, bevel=.01) for z in (-.9, 0, .9)]
    for y in (1.55, 2.25): seen((89.24, y - .05, 33), (.16, .05, 2.7), WOODD, bevel=0); [W.lathe((89.27, y + .22, 32 + i * .5), [(0, 0), (.14, .01), (.2, .04)], [WHTM, M('plain', '#7fa3c9', 1.)][i % 2], 14, R=rot(0, 0, 80)) for i in range(5)]
    # counter, sink, fridge, a window with the light on
    box((85, 0, 17.9), (5.4, .87, 1.0), MINTY, bevel=.03); box((85, .87, 17.92), (5.5, .08, 1.1), WOOD, bevel=.02); [box((82.9 + i * 1.05, .1, 18.42), (.9, .66, .04), CHQ, bevel=.01) for i in range(5)]; box((85.4, .92, 17.9), (1.1, .05, .7), CHROME, bevel=.01); W.pipe([(85.4, .95, 17.5), (85.4, 1.5, 17.5), (85.4, 1.55, 17.7), (85.4, 1.42, 17.85)], .035, CHROME, 8); box((80.4, 0, 18), (1.2, 2.3, 1.2), WHTM, bevel=.12); box((80.0, 1.2, 18.64), (.06, .6, .06), CHROME, bevel=0); box((80.4, 1.02, 18.6), (1.16, .03, .03), SOOT, bevel=0)
    with W.at(84.2, 0, 17.0, 180): tallwin(-1.2, 2.6, 2.4, 2.6)
    # lamp, chains, the big ring they hang from
    W.pipe([(83.6, 8.4, 28.6), (83.6, 5.4, 28.6)], .03, IROND, 4); W.lathe((83.6, 5.0, 28.6), [(.7, 0), (.35, .4), (.08, .5)], VELV, 20); W.dome((83.6, 5.06, 28.6), .2, -.16, LITW, 10, 4)
    [W.beam((x, 8.7, z), (84.2 + (x - 84.2) * .1, 19, 28 + (z - 28) * .1), .2, .2, IRONG) for x in (78.8, 89.6) for z in (18, 38)]; W.lathe((84.2, 18.6, 28), [(1.2, 0), (1.2, .7), (.5, 1.6), (0, 1.7)], RIB, 20); W.pipe([(84.2, 20, 28), (84.2, 46, 28)], .22, IRONG, 8)
W.light(83.6, KY + 4.8, 28.6, '#ffe0b0', 7., 14.); W.light(88.4, KY + 5, 33, '#ffd49a', 2., 8.); [way(x, KY + 1, z) for x in (81, 87) for z in (21, 28, 35)]
# ================ what happens in here
E_('dance', 60, KY, 29, id='doorman', kit=KIT, up=27., west=13.2, east=[78, KY, 28, .36, DH, 22], halves=[[42, KY, 19.5, .34, DH, 19], [42, KY, 38.5, .34, DH, 19]], tall=CASES, cuckoo=CUCKOO)
E_('zone', 60, KY, 29, id='ball', size=[17.4, 12, 18.6], music='fight'); E_('door', 60, KY, 10, 0, id='ballout', w=5, h=5); foe('doorman', 60, KY, 17, 180, 'ball', 0)
crates(45.4, KY, 44.6, 10, (2, 1), 'awa'); crates(75.4, KY, 45, 0, (2, 1), 'aws'); crates(45.4, KY, 13.2, 0, (2, 1), 'saw')
E_('rail', 0, 0, 0, pts=[[60, KY + 1.2, 8.4], [60, KY + 2.6, 2], [66, KY + 8, -8], [76, KY + 11, -18], [76, KY + 11, -28], [66, KY + 8, -36], [60, KY + 6., -41.4]], id='line', free=1)
