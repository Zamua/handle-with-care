"""The ship from the hall of coats to the clocks (read into ship.py): belts and warm air, a living room that a bolt brings, a kitchen where it snows, a long slide that ends on copper, an attic with a lamp that looks for him, rings, stairs on the ceiling, a library that goes up, and the corridor for the board.
What moves in it: src/places/ship/moves.js, its loose things: bake/ship_gears/moves.py. fit() puts a piece of furniture, solid as far as he can bump into it"""
_before = dict(globals())   # every part runs in the same names: at the end the others get theirs back
from scipy.interpolate import CubicSpline
OAK_, DARK_, CREAM_, IRONB, BRASS_, SHEET_, NIGHT, FROST, TILEB = M('planks', '#a87342', 1.4, wear=.2), M('planks', '#5b3a26', 1.4, wear=.15), M('plain', '#f1e6cd', 1), M('panel', '#2b3138', 1.6, wear=.3), M('plain', '#d9a441', 1), M('plain', '#f4efe4', 1), M('plain', '#1d2f49', 1., .25), M('plain', '#cfe4f5', 1., .05), M('tiles', '#cfe0dc', 1.2)
CEIL = M('planks', '#d9ccb0', 1.6, wear=.1); CLOTHS = ('#b5483c', '#3f7f78', '#d6a03e', '#5a6fa8', '#8a5a86', '#6f8f4c'); BOOKS = [M('plain', c, 1) for c in ('#a8432f', '#2f5f7f', '#c99a3a', '#4f7a4c', '#7a4a6a', '#d9cdb0')]
# ================ furniture: how it is built (w, colour), and how much room it takes: across, high, deep
def f_sofa(w, c):
    m, d = M('cloth', c, 1.2), M('cloth', c, 1.2, dirt=.3); w.box((0, .16, 0), (2.3, .32, 1.0), d, bevel=.05); w.box((0, .44, -.40), (2.3, .72, .28), m, bevel=.09)
    for s in (-1, 1): w.box((s * 1.04, .2, 0), (.26, .56, 1.02), m, bevel=.09); w.box((s * .46, .46, .08), (.88, .17, .74), m, bevel=.06)
    if not w.low: [w.lathe((x, 0, z), [(.05, 0), (.06, .17), (0, .17)], DARK_, 7) for x in (-1, 1) for z in (-.4, .4)]; w.box((.72, .62, -.12), (.42, .36, .14), M('cloth', '#e9d9b0', 1), R=rot(-18, 14, 6), bevel=.05)
def f_arm(w, c):
    m = M('cloth', c, 1.2); w.box((0, .16, 0), (1.1, .32, .96), m, bevel=.05); w.box((0, .44, -.38), (1.1, .78, .26), m, bevel=.09); w.box((0, .46, .08), (.62, .16, .7), m, bevel=.05); [w.box((s * .45, .2, .02), (.24, .54, .94), m, bevel=.08) for s in (-1, 1)]
def f_bed(w, c):
    w.box((0, .14, 0), (1.7, .30, 2.3), OAK_, bevel=.03); w.box((0, .42, .02), (1.6, .22, 2.16), SHEET_, bevel=.07); w.box((0, .48, .34), (1.7, .20, 1.5), M('cloth', c, 1.), bevel=.08); w.box((0, .1, -1.15), (1.8, 1.25, .12), DARK_, bevel=.05); w.box((0, .1, 1.18), (1.8, .72, .10), DARK_, bevel=.04); [w.box((s * .40, .60, -.80), (.68, .18, .42), SHEET_, bevel=.07) for s in (-1, 1)]
def f_cup(w, c):
    w.box((0, .08, 0), (1.5, 2.3, .7), M('paintwood', c, 1.4, wear=.3), bevel=.03); w.box((0, 2.38, 0), (1.64, .14, .82), DARK_, bevel=.04)
    for s in (-1, 1): w.box((s * .37, .26, .35), (.68, 1.98, .05), M('paintwood', c, 1.4, wear=.15), bevel=.02); w.lathe((s * .10, 1.2, .38), [(.03, 0), (.045, .04), (0, .06)], BRASS_, 7, R=rot(90))
def f_books(w, c):
    q = np.random.RandomState(int(sum(rgb(c)) * 1000)); [w.box((s * .96, 0, 0), (.08, 2.6, .42), DARK_, bevel=0) for s in (-1, 1)]; w.box((0, 0, -.18), (1.9, 2.6, .05), OAK_, bevel=0); w.box((0, 2.56, 0), (2.1, .1, .5), DARK_, bevel=.02)
    for j in range(5):
        w.box((0, .06 + j * .5, 0), (1.86, .05, .38), OAK_, bevel=0); x = -.9
        while x < .8:
            l = q.uniform(.25, .6) if w.low else q.uniform(.06, .22); h = q.uniform(.26, .40); w.box((x + l / 2, .11 + j * .5, .03), (l - .012, h, .26), BOOKS[q.randint(6)], bevel=0, skip='zY'); x += l + (.18 if q.rand() < .12 else 0)
def f_count(w, c):
    w.box((0, .08, 0), (1.6, .84, .62), M('paintwood', c, 1.4, wear=.25), bevel=.02); w.box((0, .92, .02), (1.66, .07, .70), M('concrete', '#dcd6c8', 2.), bevel=.02)
    for s in (-1, 1): w.box((s * .39, .16, .32), (.72, .68, .03), M('paintwood', c, 1.4), bevel=.01); w.box((s * .39, .74, .345), (.22, .03, .03), BRASS_, bevel=0)
def f_sink(w, c): f_count(w, c); w.box((0, .955, .03), (.95, .05, .48), M('steel', '#c9d0d4', 1.), bevel=.02); w.box((0, .985, .03), (.8, .025, .36), IRONB, bevel=0); w.pipe([(0, 1., -.2), (0, 1.34, -.2), (0, 1.38, -.02), (0, 1.28, .04)], .025, M('steel', '#dfe5e8', 1.), 6)
def f_stove(w, c):
    w.box((0, .06, 0), (.95, .92, .66), CREAM_, bevel=.03); w.box((0, .16, .34), (.74, .46, .03), IRONB, bevel=.01); w.box((0, .22, .36), (.54, .28, .02), M('plain', '#ff9a3c', 1, .7), bevel=0); w.box((0, .98, -.30), (.95, .32, .06), CREAM_, bevel=.02); [w.lathe((x, .98, z), [(.13, 0), (.13, .02), (.09, .03), (0, .03)], IRONB, 10) for x in (-.24, .24) for z in (-.12, .18)]
    if not w.low: [w.lathe((-.3 + i * .2, .80, .33), [(.035, 0), (.03, .04), (0, .04)], IRONB, 7, R=rot(90)) for i in range(4)]
    w.lathe((-.24, 1.01, .18), [(0, 0), (.17, 0), (.18, .22), (.16, .22), (.15, .03), (0, .03)], M('plain', c, 1), 14)
def f_fridge(w, c): w.box((0, .05, 0), (1., 2.0, .8), M('plain', c, 1), bevel=.10); w.box((0, 1.34, .40), (.94, .03, .02), IRONB, bevel=0); [w.box((.38, y, .44), (.05, h, .06), BRASS_, bevel=.01) for y, h in ((.7, .5), (1.46, .34))]
def f_tub(w, c):
    n = 12 if w.low else 26; w.lathe((0, .16, 0), [(.42, 0), (.70, .10), (.82, .46), (.90, .52), (.86, .56), (.76, .46), (.62, .16)], SHEET_, n, R=np.diag([1.35, 1, .85])); w.lathe((0, .56, 0), [(.74, 0), (0, .01)], M('plain', '#bfe0e6', 1., .05), n, R=np.diag([1.35, 1, .85])); [w.lathe((x, 0, z), [(.06, 0), (.09, .08), (.05, .2)], BRASS_, 7) for x in (-.7, .7) for z in (-.42, .42)]
    w.pipe([(1.16, 0, 0), (1.16, .98, 0), (.98, 1.0, 0), (.94, .88, 0)], .03, BRASS_, 6); q = np.random.RandomState(3); [w.blob((q.uniform(-.8, .8), .74, q.uniform(-.45, .45)), (.17, .11, .17), M('plain', '#ffffff', 1), i, .1, 1.6, 6) for i in range(3 if w.low else 11)]
def f_basin(w, c): w.lathe((0, 0, 0), [(.17, 0), (.09, .1), (.08, .62), (.18, .72), (.32, .86), (.30, .9), (.2, .78), (0, .76)], SHEET_, 10 if w.low else 18); w.box((0, 1.25, -.22), (.6, .8, .04), FROST, bevel=0); w.box((0, 1.2, -.25), (.7, .9, .04), OAK_, bevel=.01)
def f_clock(w, c):
    w.box((0, 0, 0), (.72, .34, .48), DARK_, bevel=.03); w.box((0, .34, 0), (.52, 1.5, .36), OAK_, bevel=.02); w.box((0, 1.84, 0), (.70, .72, .46), DARK_, bevel=.03); w.lathe((0, 2.2, .235), [(.27, 0), (.25, .02), (0, .02)], M('plain', '#fff2d2', 1, .4), 12 if w.low else 22, R=rot(90)); w.box((0, .5, .185), (.30, 1.1, .02), IRONB, bevel=0); w.lathe((0, .72, .20), [(.10, 0), (0, .02)], BRASS_, 12, R=rot(90)); [w.box((dx, 2.18, .265), (.03 if dx == 0 else .16, .2 if dx == 0 else .03, .01), IRONB, bevel=0) for dx in (0, .07)]
def f_piano(w, c): w.box((0, 0, -.12), (1.7, 1.42, .5), DARK_, bevel=.03); w.box((0, .66, .28), (1.6, .12, .42), DARK_, bevel=.02); w.box((0, .78, .34), (1.4, .03, .22), SHEET_, bevel=0); [w.box((s * .74, 0, .40), (.09, .66, .09), DARK_, bevel=0) for s in (-1, 1)]; w.box((0, .98, .16), (.9, .34, .02), SHEET_, R=rot(-14), bevel=0); [w.box((-.62 + i * .115, .81, .28), (.05, .02, .13), IRONB, bevel=0) for i in range(12) if i % 7 not in (2, 6)] if not w.low else None
def f_fire(w, c):
    m = M('brick', '#b8674c', 2.); [w.box((s * .82, 0, 0), (.42, 1.4, .5), m, bevel=.02) for s in (-1, 1)]; w.box((0, .98, 0), (1.24, .42, .5), m, bevel=0); w.box((0, 1.4, .04), (2.3, .12, .66), DARK_, bevel=.03); w.box((0, 1.52, -.08), (1.5, 1.6, .3), m, bevel=0); w.box((0, 0, -.2), (1.24, .98, .08), IRONB, bevel=0); w.box((0, .02, .3), (1.9, .06, .5), M('concrete', '#8f8a80', 2.), bevel=.01)
    for i, a in enumerate((-20, 15, 70)): w.lathe((-.3 * cos(a), .13 + .1 * (i == 2), -.02), [(.07, -.35), (.07, .35), (0, .35)], DARK_, 7, R=rot(0, a, 90))
    [w.lathe((x, .16, 0), [(.12, 0), (.15, .12), (.05, .36), (0, .5)], M('plain', '#ff9a30', 1, 1.), 7) for x in (-.22, .02, .26)]; [w.lathe((x, 1.52, .1), [(.07, 0), (.10, .12), (.04, .26), (.06, .3), (0, .3)], M('plain', col, 1), 9) for x, col in ((-.8, '#3f7f78'), (.75, '#c4553c'))]
def f_stand(w, c): w.lathe((0, 0, 0), [(.26, 0), (.22, .05), (.04, .1), (.035, 1.75), (.06, 1.8), (0, 1.86)], DARK_, 8); [w.pipe([(0, 1.6, 0), (sin(a) * .26, 1.68, cos(a) * .26), (sin(a) * .3, 1.8, cos(a) * .3)], .02, DARK_, 5) for a in (0, 2.1, 4.2)]; w.lathe((.27, 1.6, .02), [(.24, .1), (.13, .12), (.12, .24), (0, .26)], M('cloth', c, 1), 12); w.box((-.2, .8, -.16), (.34, .86, .16), M('cloth', c, 1), bevel=.07)
def f_lamp(w, c): w.lathe((0, 0, 0), [(.2, 0), (.18, .04), (.03, .07), (.03, 1.45), (0, 1.45)], BRASS_, 8); w.lathe((0, 1.36, 0), [(.34, 0), (.19, .42), (.17, .42), (.32, 0)], M('plaster', c, 1.), 10 if w.low else 18); w.lathe((0, 1.42, 0), [(0, 0), (.12, .02), (.12, .22), (0, .24)], LITW, 8)
def f_pic(w, c): w.box((0, 0, 0), (1.0, .76, .06), BRASS_, bevel=.02); w.box((0, .07, .035), (.86, .62, .012), M('plain', c, 1), bevel=0); w.box((.1, .09, .045), (.60, .2, .008), M('plain', '#4f7a5c', 1), bevel=0); w.lathe((-.2, .5, .042), [(.08, 0), (0, .01)], M('plain', '#ffe2a0', 1, .2), 10, R=rot(90))
def f_win(w, c):
    w.box((0, 0, -.02), (1.7, 2.1, .06), NIGHT, bevel=0); [w.box((x, -.06, .03), (.1, 2.2, .1), SKIRT, bevel=0) for x in (-.88, 0, .88)]; [w.box((0, y, .03), (1.8, .1, .1), SKIRT, bevel=0) for y in (-.08, 1.0, 2.06)]; w.box((0, -.18, .12), (2.0, .1, .3), SKIRT, bevel=.02)
    for s in (-1, 1): w.box((s * 1.02, -.1, .13), (.38, 2.4, .10), M('cloth', c, 1.), bevel=.04)
def f_trunk(w, c): w.box((0, 0, 0), (1.3, .62, .8), M('paintwood', c, 1.2, wear=.4), bevel=.03); w.lathe((-.66, .62, 0), [(.0, 0), (.40, 0), (.40, 1.32), (0, 1.32)], M('paintwood', c, 1.2, wear=.4), 14, R=rot(z=-90)); [w.box((x, -.004, 0), (.09, .66, .83), IRONB, bevel=0) for x in (-.45, .45)]; w.box((0, .5, .41), (.16, .2, .04), BRASS_, bevel=0)
def f_pile(w, c): w.blob((0, .0, 0), (1., .55, .85), SNOWF, 5, .12, 1.3, 9 if w.low else 16)
FURN = dict(sofa=(f_sofa, 2.3, .62, 1.), arm=(f_arm, 1.1, .62, .96), bed=(f_bed, 1.7, .68, 2.3), cup=(f_cup, 1.6, 2.5, .8), books=(f_books, 2.1, 2.66, .5), count=(f_count, 1.66, .99, .7), sink=(f_sink, 1.66, .99, .7), stove=(f_stove, .95, 1., .66), fridge=(f_fridge, 1., 2.05, .8), tub=(f_tub, 2.2, .72, 1.4), basin=(f_basin, .5, .9, .5), clock=(f_clock, .72, 2.56, .48), piano=(f_piano, 1.7, 1.42, .9), fire=(f_fire, 2.1, 1.5, .6), stand=(f_stand, .3, 1.8, .3), lamp=(f_lamp, .3, 1.4, .3), pic=(f_pic, 0, 0, 0), win=(f_win, 0, 0, 0), trunk=(f_trunk, 1.32, 1., .82), pile=(f_pile, 0, 0, 0))
MOVED = None        # the room that is being furnished, if it moves: then its things are part of it, and what is solid is told to the game
def fit(n, x, y, z, a=0, c='#b5483c', s=1., R=None, hit=True):
    f, w, h, d = FURN[n]
    if MOVED is not None:
        with W.at(x, y, z, a, R=R), W.set(solid=False):
            keep = W.low; W.low = n in ('books', 'pic', 'lamp', 'stand'); f(W, c); W.low = keep
        if w and hit: q = abs(math.sin(math.radians(a))) > .5; MOVED.append([round(float(v), 2) for v in (x, y, z, d if q else w, h, w if q else d)])
        return
    k = 'mv_' + n + c
    if k not in W.kinds: W.kind(k, lambda q, f=f, c=c: f(q, c), far=70, near=15, occ=True)
    W.put(k, x, y, z, a, s, '#ffffff', R)
    if w and hit:
        with W.at(x, y, z, a): hard(-w * s / 2, w * s / 2, 0, h * s, -d * s / 2, d * s / 2)
def rug(x, y, z, w, d, m=None, a=0):
    with W.set(solid=False), W.at(x, y, z, a): box((0, 0, 0), (w, .025, d), m or RUGR, bevel=0, skip='Y'); box((0, .004, 0), (w - .5, .03, d - .5), CREAM_, bevel=0, skip='Y'); box((0, .008, 0), (w - .7, .032, d - .7), m or RUGR, bevel=0, skip='Y')
def ceiling(x, y, z, w, d):
    """painted boards under a roof"""
    box((x, y - .05, z), (w, .05, d), CEIL, bevel=0, skip='Y', solid=False)
def house_(x0, x1, z0, z1, y, h, k, S=(), N=(), E=(), We=(), roof=True, sides='SNEW', p=None):
    """walls round a room, paper inside. The holes of N and S from the west corner, of E and We from the north corner"""
    p, q = p or paper(k), paper(k + 3)       # wall() puts its first paper on the left as one goes
    if 'N' in sides: wall(x0, z0, x1, z0, y, h, q, p, N)
    if 'S' in sides: wall(x1, z1, x0, z1, y, h, q, p, [(x1 - x0 - a, *r) for a, *r in S])
    if 'E' in sides: wall(x1, z0, x1, z1, y, h, q, p, E)
    if 'W' in sides: wall(x0, z1, x0, z0, y, h, q, p, [(z1 - z0 - a, *r) for a, *r in We])
    if roof: box(((x0 + x1) / 2, y + h, (z0 + z1) / 2), (x1 - x0 + .5, .4, z1 - z0 + .5), HULL, bevel=.05); [box(((x0 + x1) / 2, y + h - .22, z0 + (i + .5) * (z1 - z0) / 3), (x1 - x0, .22, .22), DARK_, bevel=0, solid=False) for i in range(3)]; ceiling((x0 + x1) / 2, y + h, (z0 + z1) / 2, x1 - x0, z1 - z0)
def hung(x, y, z, r, top=26):
    """what holds a thing up that hangs in the ship: four chains to one hook"""
    with W.set(solid=False): [W.pipe([(x + a * r, y, z + b * r), (x, y + 8, z)], .05, IRONG, 4, ends=False) for a in (-1, 1) for b in (-1, 1)]; W.pipe([(x, y + 8, z), (x, y + top, z)], .08, IRONG, 5, ends=False); W.lathe((x, y + 7.6, z), [(.4, 0), (.5, .4), (.2, .9), (0, .9)], RIB, 12)
def press(x, y, z, a, w=5.):
    """the big wardrobe that the belts bring their furniture out of. Its back is the way it comes from; the belt runs out in front (+z)"""
    with W.at(x, y, z, a):
        p = M('paintwood', '#7f5a3c', 2., wear=.2); [box((s * (w / 2 + .2), -.02, 0), (.4, 3.6, 2.6), p, bevel=.04) for s in (-1, 1)]; box((0, -.02, -1.35), (w + .8, 3.6, .2), p, bevel=.03); box((0, 3.5, 0), (w + 1.2, .4, 3.), DARK_, bevel=.08)
        with W.set(solid=False):
            box((0, 0, -1.22), (w, 3.5, .06), INKM, bevel=0); [box((0, 2.9, z_), (w, .14, .14), BRASS_, bevel=0) for z_ in (-.4,)]; q = np.random.RandomState(8); [box((-w / 2 + .3 + i * .32, 1.75, -.4), (.10, 1.15, .7), M('cloth', CLOTHS[i % 6], 1), a=q.uniform(-9, 9), bevel=.04) for i in range(int(w / .32) - 1)]
            for s in (-1, 1):       # its doors stand open
                with W.at(s * (w / 2 + .35), 0, 1.3, s * 62): box((s * 1.1, .05, 0), (2.2, 3.4, .10), p, bevel=.03); box((s * 1.1, .5, .07), (1.6, 2.5, .04), M('paintwood', '#946b49', 2.), bevel=.01)
def foes(z, L, y, a=0): [[foe(t, x, y, q, a, z, w_) for t, x, q in l] for w_, l in enumerate(L)]

# ================ 3 the belts. A hall where furniture goes for a ride: out of the wardrobe, over the drop, and off at the end
FY1 = 22.
floor(56, 76, 46, 72, HY); bar([(56, 60), (56, 46), (62.6, 46)], HY); bar([(67.4, 46), (76, 46), (76, 72)], HY); bar([(56, 72), (56, 78)], HY) if 0 else None
wall(76, 72, 56, 72, HY, 5, paper(3), paper(6), [(15.4, 0, 1.9, 2.7)]); E_('check', 62, HY, 66, 200, id='belts', r=5); E_('say', 63, HY, 58, id='k9_belts', r=7); [drop(x, HY + 18, z, 11., 13.) for x, z in ((61, 52), (71, 62))]
press(65, HY, 55.8, 180); belt('b1', 65, HY + .06, 39.4, 180, 30., 4.2, 4.4, boxes=6., spill=1); hung(65, HY, 34, 2.1)
rug(69.6, HY, 64, 7, 5, RUGB); fit('sofa', 70, HY, 70.9, 180, '#3f7f78'); fit('arm', 66.4, HY, 70.8, 160, '#d6a03e'); fit('piano', 74.9, HY, 64.6, -90); fit('clock', 74.9, HY, 69.6, -90); fit('lamp', 72.4, HY, 70.9); fit('bed', 58, HY, 50, 90, '#5a6fa8'); fit('trunk', 58.4, HY, 47.4, 10, '#4f7a6c'); fit('cup', 72.6, HY, 49, 180, '#8fae9f'); [fit('pic', x, HY + 2., 71.8, 180, CLOTHS[i]) for i, x in enumerate((64, 67.4, 71))]; crates(74, HY, 57, 0, (3, 2), 'wwwam')
# a side room: an old man who has not noticed that his room has flown away
floor(56.2, 64.4, 72.35, 77., HY, WOOD); house_(56.2, 64.4, 72.3, 77., HY, 3.5, 5, sides='SEW'); rug(60, HY, 74.8, 3.6, 2.8); fit('arm', 58.4, HY, 75.2, 60, '#6f8f4c'); E_('folk', 58.5, HY, 75.26, 60, who='elder', act='sit', seat=.56, id='knitter'); E_('say', 59.4, HY, 74.8, id='t9_knit', r=2.7); fit('fire', 63.9, HY, 74.8, -90); fit('books', 61, HY, 76.6, 180, '#a8432f'); fit('lamp', 57., HY, 76.4); fit('win', 58.6, HY + .9, 76.8, 180, '#b5483c'); W.light(60, HY + 2.6, 74.6, '#ffc07a', 6., 10.)
with W.set(solid=False): [W.dome((58.9 + i * .22, HY, 74.2 - i * .1), .12, .2, M('cloth', c, 1), 9, 4) for i, c in enumerate(('#b5483c', '#d6a03e', '#3f7f78'))]
# ---- over there: a bedroom floor with the first big fan, and behind it whoever packs the beds
floor(54, 82, 2, 22, HY); bar([(54, 11.6), (54, 22), (62.4, 22)], HY); bar([(67.6, 22), (70.6, 22)], HY); bar([(75.4, 22), (82, 22), (82, 2), (54, 2), (54, 4.4)], HY); crates(80.4, HY, 20, 0, (3, 1), 'wwsw'); drop(73, HY + 14, 12, 7., 13.); drop(57, HY + 14, 18, 7., 13.)
[fit('bed', x, HY, 4.2, 0, c) for x, c in ((72, '#b5483c'), (75, '#5a6fa8'), (78, '#d6a03e'))]; fit('cup', 80.8, HY, 9, -90, '#b98a5c'); fit('cup', 80.8, HY, 11, -90, '#8fae9f'); fit('stand', 80.6, HY, 14); rug(74, HY, 12, 7, 6, RUGR); fit('trunk', 69, HY, 3.4, 0, '#8a5a86'); foes('coatbelt', [[('sticker', 71, 14), ('sticker', 78, 16), ('packer', 74, 10)]], HY)
wind(58.6, HY, 8, 3., 8.6); belt('b2', 46.8, 17.5, 8, 270, 14.6, 3.6); [hung(x, 17.5, 8, 2.1, 20) for x in (42.4, 51.2)]; E_('say', 60, HY, 14, id='k9_wind', r=.1) if 0 else None
# where that belt ends: a piece of attic floor to drop on to, with the second fan in it. It blows all the time, like the first
floor(29.6, 39., -2., 11., 14.4); bar([(39, -2), (29.6, -2), (29.6, 11), (39, 11)], 14.4); wind(34., 14.4, 3.4, 3., 10.4); E_('check', 36.6, 14.4, 8.6, 160, id='fans', r=5); drop(31, 25.4, 9.6, 6., 10.)
with W.set(solid=False): [W.pipe([(x, 14.4, z), (x, 60, z)], .06, IRONG, 5, ends=False) for x in (29.6, 39.) for z in (-2., 11.)]
# from there small lamps lead up to the conveyor above, and along both its sides to where it comes from
with W.set(solid=False):
    for s_ in (-1, 1): [W.dome((x, FY1 + .14, -10 + s_ * 2.13), .10, .12, LITW, 8, 3) for x in np.arange(40.2, 59, 1.8)]
    p_, q_ = V(39, 15.5, -2), V(39.7, FY1 + .1, -7.87); W.cyl((39, 14.4, -2), .07, 1.1, IRONG, 6); o_ = [p_ + (q_ - p_) * t - V(0, 1.6 * t * (1 - t), 0) for t in np.linspace(0, 1, 11)]; W.pipe([tuple(o) for o in o_], .02, IRONG, 4, ends=False); [W.dome(tuple(o - V(0, .06, 0)), .10, -.14, LITW, 8, 3) for o in o_[1:-1]]
W.light(43, FY1 + 2.4, -10, '#ffcf96', 5., 14.); drop(52, FY1 + 12, -13.4, 6., 10.)
# whoever falls off all this finds a fan on the ground right below, once he has been at the belts (src/places/ship/moves.js): it carries him back up beside that floor
wind(45.5, 0, -3., 3., 16.6, by='belly9'); [W.light(45.5 + a, 2.6, -3 + b, '#ffcf96', 4., 13.) for a, b in ((-4, 2), (4, -2))]
belt('b3', 49.6, FY1 + .06, -10, 270, 20., 4.0, 4.4, boxes=7., spill=1); hung(46, FY1, -10, 2.1); press(61., FY1, -10, 270)
# ---- the hall where the furniture is sorted: a wall of paper to the south and to the west, so that one comes in with the sofas
floor(56, 84, -24, -4, FY1); wall(84, -4, 56, -4, FY1, 8, paper(3), paper(0), [(6, 1.4, 3, 3), (15, 1.4, 3, 3)]); wall(56, -4, 56, -24, FY1, 8, paper(3), paper(0), [(6, 0, 4.9, 3.7), (15, 1.4, 3, 3)]); [hard(a, b, FY1 + 1.4, FY1 + 4.4, c, d) for a, b, c, d in ((76.5, 79.5, -4.1, -3.9), (67.5, 70.5, -4.1, -3.9), (55.9, 56.1, -20.5, -17.5))]
with W.set(solid=False): [(box((x, FY1 + 1.4, -4), (.1, 3, .12), SKIRT, bevel=0), box((x, FY1 + 2.8, -4), (3, .1, .12), SKIRT, bevel=0)) for x in (78, 69)]; box((56, FY1 + 1.4, -19), (.12, 3, .1), SKIRT, bevel=0); box((56, FY1 + 2.8, -19), (.12, .1, 3), SKIRT, bevel=0)
bar([(84, -11.6), (84, -4)], FY1); bar([(56, -24), (60.4, -24)], FY1); bar([(69.6, -24), (84, -24), (84, -16.4)], FY1); E_('zone', 73.2, FY1, -14, id='belts', size=[9.8, 8, 9.6], music='fight'); [drop(x, FY1 + 14, -14, 8., 13.) for x in (62, 79)]; crates(57.4, FY1, -21.6, 0, (3, 1), 'wawm')
rug(73.2, FY1, -14, 11, 8, RUGB); fit('piano', 82.2, FY1, -6.2, -150); fit('books', 64, FY1, -4.7, 180, '#2f5f7f'); fit('cup', 74, FY1, -4.8, 180, '#b98a5c'); fit('clock', 81.6, FY1, -23.4, 0); fit('sofa', 75, FY1, -23.2, 0, '#8a5a86'); fit('lamp', 72.6, FY1, -23.2); fit('arm', 58, FY1, -16.4, 80, '#b5483c'); [fit('pic', x, FY1 + 2., -4.25, 180, CLOTHS[i]) for i, x in enumerate((61.6, 65.6, 73.4, 81.6))]
foes('belts', ([('sticker', 66, -18), ('sticker', 80, -18), ('blower', 79, -9), ('packer', 69, -20)], [('floater', 68, -20), ('floater', 78, -20), ('winder', 80, -16), ('sticker', 67, -8), ('winder', 76, -8)]), FY1); E_('valve', 80, FY1 + .02, -14, 180, id='room1', after='belts', to=[65, -34])

# ================ room 1: a living room with the fire still burning
def moved(id, p, size, frm, valve, h, look, fill, hooks=(), wins=(), rad=5.6, solid=True):
    """like room() in ship.py, and furnished: fill() with the middle of its floor at 0, 0, 0"""
    global MOVED
    w, d = size; MOVED = []
    with W.set(group='own:' + id, solid=False), W.at(*p):
        box((0, -.6, 0), (w, .6, d), WOODD, top=WOOD, bevel=.04); [box((s * (w / 2 - .08), -.3, 0), (.16, h + .3, d), HULL, bevel=0) for s in (-1, 1)]; [box((s * (w / 2 - .23), 0, 0), (.14, h, d), paper(look + (s > 0)), bevel=0) for s in (-1, 1)]
        box((0, h, 0), (w + .3, .3, d + .3), HULL, bevel=.04); [box((s * (w / 2 - .34), 0, 0), (.08, .28, d - .1), SKIRT, bevel=0) for s in (-1, 1)]; [box((0, h - .2, z), (w - .6, .2, .2), DARK_, bevel=0) for z in np.arange(-d / 2 + 1.5, d / 2 - 1, 3.4)]; ceiling(0, h, 0, w - .5, d - .3)
        for z in (-d / 2 + .02, d / 2 - .02): [box((s * (w / 2 - .15), 0, z), (.44, h, .2), SKIRT, bevel=.02) for s in (-1, 1)]; box((0, h - .3, z), (w, .34, .2), SKIRT, bevel=.02)
        for i in range(max(2, int(d / 3))): box((0, -1., -d / 2 + (i + .5) * d / max(2, int(d / 3))), (w - .3, .42, .3), DARK_, bevel=0)
        [W.beam((x, h + .3, z), (x * .2, h + 6, 0), .16, .16, IRONG) for x in (-w / 2, w / 2) for z in (-d / 2, d / 2)]; W.lathe((0, h + 5.6, 0), [(.7, 0), (.7, .5), (.3, 1.2), (0, 1.3)], RIB, 16); fill()
    S, MOVED = MOVED, None
    if solid: E_('room', *p, id=id, size=[w, h, d], **{'from': list(frm)}, via=None, by=valve, hooks=list(hooks)); E_('roomfit', *p, id=id, L=S)
    ROOMS_.append((p[0] - w / 2, p[0] + w / 2, p[2] - d / 2, p[2] + d / 2, p[1], p[1] + h)); way(p[0], p[1] + 1, p[2]); way(*frm); [W.light(p[0], p[1] + h - 1.2, p[2] + z, '#ffc98a', 4.5, 13.) for z in ((-d / 4, d / 4) if d > 12 else (0,))]; return S
def living():
    rug(0, .01, 1, 4.6, 9, RUGR); rug(0, .01, 8.6, 2.6, 1.3, M('wicker', '#a8854f', 1.)); fit('fire', -3.95, 0, .6, 90); W.lathe((-1.6, .03, .6), [(0, 0), (.5, 0), (.5, .02)], CREAM_, 14)
    fit('sofa', 3.5, 0, .6, -90, '#3f7f78'); fit('arm', 3.4, 0, 4., -110, '#d6a03e'); fit('arm', -3.4, 0, 4.2, 110, '#b5483c'); fit('books', -3.95, 0, -3.6, 90, '#4f7a4c'); fit('books', -3.95, 0, -5.8, 90, '#7a4a6a'); fit('piano', 3.6, 0, -4.4, -90); fit('clock', -3.9, 0, 7.6, 90); fit('lamp', 3.7, 0, 2.5); fit('lamp', -3.7, 0, -8); fit('cup', 3.75, 0, -7.6, -90, '#8fae9f')
    [fit('win', 4.18, .95, z, -90, '#b5483c') for z in (6.6, -1.9)]; [fit('pic', s * 4.16, 2.2, z, -90 * s, CLOTHS[i % 6]) for i, (s, z) in enumerate(((1, .6), (1, 4.), (-1, 4.2), (-1, 2.8), (-1, -8), (1, -5.6)))]
    with W.set(solid=False): W.box((-1.1, .03, 2.4), (.24, .1, .5), M('cloth', '#b5483c', 1), a=20, bevel=.03); W.box((-.75, .03, 2.5), (.24, .1, .5), M('cloth', '#b5483c', 1), a=8, bevel=.03); W.lathe((0, 3.5, 1), [(.62, 0), (.30, .4), (.05, .46), (.03, 1.4)], paper(2), 18); W.dome((0, 3.62, 1), .2, -.18, LITW, 10, 4)
moved('room1', (65, FY1, -34), (9, 20), (30, 52, -24), 'room1', 4.8, 1, living); E_('say', 65, FY1, -27, id='k9_room1', r=5)

# ================ 4 the kitchen where it snows, and the slide
floor(44, 74, -66, -44, FY1, SNOWF); wall(44, -66, 74, -66, FY1, 7, paper(1), TILEB, [(6, 1.3, 4.4, 4.), (15, 1.5, 2.2, 2.4), (25, 1.5, 2.2, 2.4)]); wall(74, -66, 74, -44, FY1, 7, paper(1), TILEB, [(11, 1.5, 3, 2.6)]); hard(47.8, 52.2, FY1 + 1.3, FY1 + 5.3, -66.1, -65.95); [hard(x - 1.1, x + 1.1, FY1 + 1.5, FY1 + 3.9, -66.1, -65.95) for x in (59, 69)]; hard(73.95, 74.1, FY1 + 1.5, FY1 + 4.1, -56.5, -53.5)
bar([(60.4, -44), (44, -44), (44, -55.4)], FY1); bar([(74, -44), (69.6, -44)], FY1); E_('check', 64, FY1, -48, 210, id='frost', r=5); E_('say', 62, FY1, -53, id='k9_frost', r=6); drop(60, FY1 + 14, -55, 7., c='#dfeaff'); drop(69, FY1 + 14, -62, 8.); foe('blower', 53, FY1, -53, 60, 'cold'); foe('winder', 60, FY1, -61, 60, 'cold'); foe('sticker', 66, FY1, -58, 0, 'cold')
[fit(n, x, FY1, -65.5, 0, c) for n, x, c in (('fridge', 73.2, '#d9efe6'), ('count', 71.6, '#6f9a8d'), ('sink', 69.7, '#6f9a8d'), ('count', 67.8, '#6f9a8d'), ('stove', 66.3, '#b5483c'), ('count', 64.7, '#6f9a8d'), ('count', 62.8, '#6f9a8d'), ('count', 58.2, '#6f9a8d'))]; crates(72.4, FY1, -48, 0, (3, 2), 'wwwaw')
W.put('table', 68, FY1, -56, 0, 1.5); hard(67.3, 68.7, FY1, FY1 + 1.1, -56.7, -55.3); [W.put('chair', 68 + sin(b) * 1.4, FY1, -56 + cos(b) * 1.4, math.degrees(b) + 180, 1.2, c) for b, c in ((.4, '#c9584a'), (2.4, '#4f8a86'), (4.4, '#d6a03e'))]
[fit('pile', x, FY1 - .06, z, a, s=s) for x, z, a, s in ((50, -64.4, 0, 2.2), (47, -62.6, 40, 1.5), (53.6, -64.6, 20, 1.6), (72.6, -61, 70, 1.3), (57, -46, 10, 1.4), (46, -46.4, 60, 1.5), (62, -65, 30, 1.), (68, -52, 10, .9))]
with W.set(solid=False):
    q_ = np.random.RandomState(12); [box((x, FY1 + .99, -65.45), (1.5, q_.uniform(.06, .22), .56), SNOWF, bevel=.05) for x in (71.6, 67.8, 64.7, 62.8, 58.2)]; box((73.2, FY1 + 2.05, -65.5), (.96, .3, .78), SNOWF, bevel=.12); [W.lathe((x, y, z), [(.09 * s, 0), (.05 * s, -.35 * s), (0, -.9 * s)][::-1], FROST, 6) for x, y, z, s in [(q_.uniform(45, 73), FY1 + q_.choice([5.2, 6.6]), -65.7, q_.uniform(.5, 1.3)) for _ in range(26)]]
    [box((x, FY1 + 1.3, -66), (.12, 4., .14), SKIRT, bevel=0) for x in (47.9, 52.1)]; box((52.9, FY1 + 1.3, -64.9), (.1, 3.9, 2.), SKIRT, bevel=0, a=20)     # the window that was left open
W.light(50, FY1 + 4, -65, '#bcd8ff', 5., 14.)
# ---- the slide: over the washing up, round two bends, over a gap, and out on to copper
P_ = np.array([(48, 21.9, -60), (43, 21.3, -63.5), (33, 19.8, -76), (20, 18.1, -87), (6, 16.5, -90), (-5, 14.8, -84.5), (-11, 13.4, -76), (-18, 12., -69), (-27, 10.4, -66), (-36, 8.9, -66.6)], float); t_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P_, axis=0), axis=1))]; n_ = 110; u_ = np.linspace(0, t_[-1], n_); S_ = CubicSpline(t_, P_)(u_); SW, LIP, GAP_ = 3.2, 66., 6.
def lift_(s): return 1.3 * np.sin(np.clip((s - 26) / 13, 0, 1) * pi) ** 2 + (1.5 * np.clip((s - LIP + 8) / 8, 0, 1) ** 1.6 if s <= LIP else 0)
SP = np.array([q + V(0, lift_(s), 0) for q, s in zip(S_, u_)]); T_ = np.gradient(S_, axis=0); T_[:, 1] = 0; T_ /= np.linalg.norm(T_, axis=1, keepdims=True); NS = np.cross(T_, V(0, 1, 0))
prof = [(-SW - .6, 1.3), (-SW + .3, .3), (-SW / 2, 0), (SW / 2, 0), (SW - .3, .3), (SW + .6, 1.3)]
across = np.r_[0, np.cumsum([math.dist(p, q) for p, q in zip(prof, prof[1:])])]; pn = np.array([(0, 1.)] * 6); k_ = [np.array([-(q[1] - p[1]), q[0] - p[0]]) / math.dist(p, q) for p, q in zip(prof, prof[1:])]; pn = np.array([k_[0], *[(p + q) / np.linalg.norm(p + q) for p, q in zip(k_, k_[1:])], k_[-1]])
def piece(i0, i1):
    """the slide from one point to the next as one skin of snow with soft edges, boards under it, and a banister"""
    I = np.arange(i0, i1 + 1); v = np.array([[SP[i] + NS[i] * u + V(0, h, 0) for u, h in prof] for i in I]); n = np.array([[NS[i] * a + V(0, b, 0) for a, b in pn] for i in I]); uv = np.array([[(c, u_[i]) for c in across] for i in I])
    k = np.array([(a * 6 + j) for a in range(len(I) - 1) for j in range(5)]); t = np.r_[np.c_[k, k + 1, k + 7], np.c_[k, k + 7, k + 6]]; W.mesh(v.reshape(-1, 3), t, uv.reshape(-1, 2), SNOWF, n=n.reshape(-1, 3)); W.mesh(v.reshape(-1, 3) - V(0, .35, 0), t[:, ::-1], uv.reshape(-1, 2), WOODD, solid=False)
    for i in I[:-1]:
        for s in (-1, 1): W.beam(tuple(SP[i] + NS[i] * s * (SW + .7) + V(0, 1.2, 0)), tuple(SP[i + 1] + NS[i + 1] * s * (SW + .7) + V(0, 1.2, 0)), .3, .5, paper(i // 9), solid=False)
cut_ = [i for i in range(n_ - 1) if not (u_[i] > LIP - .1 and u_[i + 1] < LIP + GAP_)]; g_ = next(i for i, (p, q) in enumerate(zip(cut_, cut_[1:])) if q > p + 1); piece(cut_[0], cut_[g_] + 1); piece(cut_[g_ + 1], cut_[-1] + 1)
for i in (10, 34, 52, 80, 98):       # door frames of the rooms it goes through
    a = SP[i]; yw = math.degrees(math.atan2(T_[i][0], T_[i][2]))
    with W.at(*a, yw), W.set(solid=False):
        [box((s * (SW + 1.1), -.4, 0), (.5, 5.6, .5), SKIRT, bevel=.03) for s in (-1, 1)]; box((0, 5.1, 0), (2 * SW + 3., .5, .6), SKIRT, bevel=.04); box((0, 5.6, 0), (2 * SW + 4.6, 1.8, .3), paper(i), bevel=0); [box((s * (SW + 1.85), -.4, 0), (1.1, 6., .3), paper(i), bevel=0) for s in (-1, 1)]; W.lathe((0, 4.5, 0), [(.45, 0), (.2, .4), (.05, .6)], paper(i + 3), 12)
    W.light(*(a + V(0, 4.2, 0)), '#ffc98a', 3., 14.); hung(a[0], a[1] + 7, a[2], 2.2, 30)
lip_ = int(np.searchsorted(u_, LIP - .1)); e_ = SP[lip_]; [W.beam(tuple(SP[k] - NS[k] * SW + V(0, y, 0)), tuple(SP[k] + NS[k] * SW + V(0, y, 0)), .25, .2, M('plain', '#d94a35', 1), solid=False) for k, y in ((lip_, -.12),)]
E_('slide', 0, 0, 0, id='sh', pts=np.round(S_, 2).tolist(), w=SW, jumps=[[LIP, GAP_]], checks=[2.2, 44., 76.]); [way(*(q + V(0, 1, 0))) for q in S_[::3]]
DY_ = 8.; floor(-48, -30, -76, -56, DY_); bar([(-30, -71.6), (-30, -76), (-48, -76)], DY_); bar([(-48, -56), (-30, -56), (-30, -61.6)], DY_); drop(-37, 22, -71, 7., 11.); [fit('trunk', x, DY_, z, a, c) for x, z, a, c in ((-46.6, -74.6, 0, '#8a5a86'), (-44.6, -74.9, 8, '#4f7a6c'))]; fit('cup', -46.8, DY_, -58, 90, '#b98a5c'); crates(-33, DY_, -57.4, 0, (2, 1), 'was')
# the wall: copper at its foot and at its top, between them two rows that let go in turns
CW = -47.7; strip([(-39.6, DY_ + .03, -66.6), (CW, DY_ + .03, -66.6), (CW, DY_ + 4.4, -66.6)], (0, 1, 0), 8, r=2.8); strip([(CW, 20., -66.6), (CW, 24.4, -66.6), (-49.4, 24.4, -66.6), (-50., 24.06, -66.6)], (1, 0, 0), 8, r=[1.2, .8]); hard(-49.5, -48.05, DY_, 23.3, -70.6, -62.6)
for j, y in enumerate((14.4, 18.)): [lets(f'cw{j}{k}', (CW - .22, y, -66.6 + s * 2.01), (1, 0, 0), (0, 1, 0), 4., 3.56, on=2.8, off=1.5, at=(j + k) % 2 * 2.15) for k, s in enumerate((-1, 1))]
with W.set(solid=False): box((-48.6, DY_ - .7, -66.6), (.9, 17., 8.8), paper(2), bevel=0); [box((-48.1, DY_, -66.6 + s * 4.25), (.7, 16.3, .3), SKIRT, bevel=.03) for s in (-1, 1)]

# ================ 5 the attic, and the lamp that looks for him. Behind the cupboards it does not see him
EY = 24.; floor(-66, -48.04, -80, -60, EY); bar([(-48.1, -71), (-48.1, -80), (-66, -80), (-66, -60), (-62.4, -60)], EY); bar([(-52.6, -60), (-48.1, -60), (-48.1, -62.2)], EY); E_('check', -52, EY, -70, 300, id='rings', r=5); E_('say', -54, EY, -69, id='k9_rings', r=5); crates(-64.4, EY, -78.4, 0, (3, 1), 'wwas'); foes('edge', [[('floater', -62, -66), ('winder', -62, -76)]], EY)
[fit(n, x, EY, z, a, c) for n, x, z, a, c in (('books', -50.4, -66.2, 0, '#a8432f'), ('cup', -57.6, -66, 180, '#b98a5c'), ('cup', -59.3, -66, 180, '#8fae9f'), ('books', -53.6, -73.4, 0, '#2f5f7f'), ('books', -55.8, -73.4, 0, '#c99a3a'), ('cup', -63.4, -71, 0, '#7f8fb0'), ('trunk', -49.6, -78.8, 0, '#8a5a86'), ('trunk', -61, -78.9, 0, '#4f7a6c'), ('stand', -64.8, -63, 0, '#5a6fa8'), ('bed', -57, -78.4, 90, '#6f8f4c'))]; E_('valve', -55, EY + .02, -76, 0, id='room2', to=[-68, -44])
[W.light(*p, '#ffc98a', 2.8, 11.) for p in ((-57, EY + 2.5, -76), (-51, EY + 2.5, -68))]; LAMP = (-40, 36., -43)
E_('lamp9', *LAMP, id='eye', paths=[[[-51, EY, -63.4], [-62, EY, -63.4], [-61, EY, -69.4], [-56, EY, -70], [-51, EY, -71.4], [-50, EY, -76.4], [-61, EY, -76]], [[-56, EY, -62], [-60, EY + 3, -60], [-64.4, 28, -51.2], [-68, 27, -44], [-73, 24.5, -37], [-77, 20.5, -28], [-86, 20.5, -28]]], by='room2', home=[[-66.5, -47, -81, -59], [-95, -50, -60, -25]])
with W.set(solid=False): W.pipe([(-40, 39.4, -43), (-40, 90, -43)], .14, IRONG, 6, ends=False); W.lathe((-40, 38.4, -43), [(.9, 0), (1.1, .5), (.5, 1.3), (0, 1.4)], RIB, 18)

# ================ room 2: a bathroom. Its towel rings hang under it
def bath():
    box((0, .01, 0), (7.2, .03, 13.6), TILEB, bevel=0); [box((s * 3.5, 0, 0), (.06, 1.7, 13.8), TILEB, bevel=0) for s in (-1, 1)]; [box((s * 3.46, 1.7, 0), (.12, .1, 13.8), M('plain', '#3f7f78', 1), bevel=0) for s in (-1, 1)]; fit('tub', -1.9, 0, -3.8, 90, hit=False); fit('tub', 1.9, 0, 3.6, 90, hit=False); [fit('basin', 3.2, 0, z, -90, hit=False) for z in (-5.4, -4.)]; fit('cup', -3.1, 0, 3.6, 90, '#dfe9e4', hit=False); fit('win', -3.42, 1.2, -.2, 90, '#5a6fa8'); fit('win', 3.42, 1.2, -.8, -90, '#5a6fa8')
    [W.pipe([(x, -.9, -5), (x, -.9, 2), (x * .4, -1.3, 4), (x * .4, -1.2, 6.4)], .11, COP, 7) for x in (-1.8, 1.2)]; W.lathe((0, 3.6, 0), [(.5, 0), (.4, .3), (.05, .4), (.03, 1.)], MILK, 14); [W.pipe([(-1 + i * .0, 3., 1.6 + i * .5), (-1, 2.2, 1.6 + i * .5)], .012, BRASS_, 3) for i in range(2)]
    for x, z, y in ((4.2 - 3.35, -6.6 + 6.6, 0),): pass
moved('room2', (-68.6, 35.5, -44.6), (8, 14), (-30, 60, -40), 'room2', 4.6, 4, bath, hooks=['k1', 'k2']); E_('hook', -64.4, 33, -51.2, id='k1', len=6.2); E_('hook', -72.8, 29, -37, id='k2', len=6.2)
with W.set(group='own:room2', solid=False): [W.pipe([(x, y + .5, z), (x, 35., z)], .05, BRASS_, 5, ends=False) for x, y, z in ((-64.8, 33, -51.2), (-72.4, 29, -37.8))]; box((-72.4, 34.7, -37.8), (.8, .3, .6), DARK_, bevel=0)

# ================ 6 the staircase on the ceiling
SY = 20.; floor(-94, -70, -30, -6, SY); bar([(-70, -13.6), (-70, -6), (-89, -6)], SY); bar([(-94, -30), (-84, -30)], SY); bar([(-72, -30), (-70, -30), (-70, -23.6)], SY); wall(-94, -15.6, -94, -30, SY, 6, paper(7), paper(4), [(7, 1.4, 2.6, 2.6)]); hard(-94.1, -93.9, SY + 1.4, SY + 4., -23.9, -21.3); E_('check', -80, SY, -24, 0, id='stairs', r=5); E_('say', -82, SY, -18, id='k9_stairs', r=6); drop(-76, 36, -20, 8., 13.); crates(-72, SY, -8, 0, (2, 2, 1), 'wwaws'); foes('stairs0', [[('sticker', -84, -12), ('shaker', -79, -14), ('sticker', -75, -12)]], SY)
rug(-82, SY, -20, 5, 7, RUGR); fit('clock', -92.9, SY, -17.4, 90); fit('stand', -92.8, SY, -27.6, 0, '#b5483c'); fit('sofa', -92.9, SY, -25.8, 90, '#d6a03e'); W.light(-89, SY + 7, -12, '#ffd09a', 7., 18.)
# a bathroom beside it, somebody in the bath
floor(-69.7, -61.4, -23.4, -13.6, SY, TILEB); house_(-69.9, -61.4, -23.4, -13.6, SY, 3.6, 7, We=[(4.9, 0, 2., 2.7)], p=TILEB); fit('tub', -63.4, SY, -17.6, 90, hit=False); hard(-64.3, -62.4, SY, SY + .7, -18.8, -16.4); E_('folk', -63.4, SY - .12, -17.9, 270, who='local', act='sit', seat=.42, id='bather'); E_('say', -65.6, SY, -18, id='t9_bath', r=3.); fit('basin', -68.6, SY, -13.95, 180); fit('basin', -67.2, SY, -13.95, 180); fit('cup', -65, SY, -14.1, 180, '#dfe9e4'); fit('win', -66, SY + 1., -23.2, 0, '#5a6fa8'); rug(-66.2, SY, -18, 2.2, 1.5, RUGB); W.light(-66, SY + 2.8, -18.4, '#ffe0b0', 4.5, 9.)
# copper up the wall and on to the ceiling, then two flights: steps, brass rods and a runner, all of it hanging down
CX = -88.6; TOP_ = 32.; strip([(-86.4, SY + .03, -11), (-93.6, SY + .03, -11), (-93.6, TOP_, -11), (-83.6, TOP_, -11)], (0, 1, 0), 9, r=[2.8, 2.8], rims=([(18.4, 99)], [])); hard(-95, -93.9, SY, TOP_, -15.6, -6)
CE = [(-6.5, TOP_), (-4., TOP_), (3.2, 28.), (10.4, 28.), (15.8, 31.), (24.4, 31.)]; CWD = 10.
def ceil_(z0, y0, z1, y1):
    """a piece of ceiling to walk on, seen as a floor from the other side"""
    a, b = CX - CWD / 2, CX + CWD / 2
    if abs(y0 - y1) < .1: return sheet((CX, y0, (z0 + z1) / 2), (0, -1, 0), (0, 0, 1), CWD, z1 - z0)
    with W.set(show=False, tag=MAG): W.quad((a, y0, z0), (b, y0, z0), (b, y1, z1), (a, y1, z1), COP)
    n = round(abs(y1 - y0) / .34); d = 1 if y1 < y0 else -1
    with W.set(solid=False):
        for i in range(n):
            zz, hh = z0 + (i + .5) * (z1 - z0) / n, y0 + (i + (1 if d > 0 else 0)) * (y1 - y0) / n; hh = min(y0 + i * (y1 - y0) / n, y0 + (i + 1) * (y1 - y0) / n) + .02; box((CX, hh, zz), (CWD, .7, abs(z1 - z0) / n + .01), COP, bevel=0); i % 2 or arrows_(lambda s, t, d: (CX + t, hh - d, zz - .28 + s), .56, CWD - .6, LINE, .04, False)
        for s in (-1, 1): W.beam((CX + s * (CWD / 2 + .1), y0 + .3, z0), (CX + s * (CWD / 2 + .1), y1 + .3, z1), .3, 1.1, SKIRT); W.beam((CX + s * (CWD / 2 - .16), y0 - .03, z0), (CX + s * (CWD / 2 - .16), y1 - .03, z1), .08, .05, LINE)
    W.beam((CX, y0 + .8, z0), (CX, y1 + .8, z1), CWD + .2, .3, IRONG)       # its upper side has a body, should somebody glide down on to it
    [way(CX, y0 + (y1 - y0) * t - 1, z0 + (z1 - z0) * t) for t in (.25, .75)]
[ceil_(*a, *b) for a, b in zip(CE, CE[1:]) if not (a[1] == 28. == b[1])]
[lets(f'st{i}', (CX, 28.22, 3.2 + (i + .5) * 3.6), (0, -1, 0), (0, 0, 1), CWD, 3.5, on=3.0, off=1.4, at=i * 2.2) for i in (0, 1)]; [way(CX, 27, z) for z in (5, 9)]
with W.set(solid=False):
    for a, b in zip(CE, CE[1:]):
        for s in (-1, 1):
            x = CX + s * (CWD / 2 + .05); W.pipe([(x, a[1] - 1., a[0]), (x, b[1] - 1., b[0])], .06, WOODD, 6); [W.put('spindle', x, a[1] + (b[1] - a[1]) * t, a[0] + (b[0] - a[0]) * t, 0, 1., '#ffffff', rot(z=180)) for t in np.linspace(0, 1, max(3, int((b[0] - a[0]) / 1.1)))]
    box((CX, 28.6, 6.8), (CWD + .8, .4, 7.6), IRONG, bevel=.04)
[fit(n, x, TOP_ if z < 0 else 31., z, a, c, R=rot(180, a), hit=False) for n, x, z, a, c in (('clock', -84.3, -13, 90, '#fff'), ('lamp', -84.2, -9, 0, '#e4c274'), ('stand', -92.6, 22.6, 0, '#5a6fa8'), ('lamp', -84.4, 22.8, 0, '#d98f70'))]
[W.light(CX, y - 2.2, z, '#ffd09a', 4., 14.) for y, z in ((TOP_, -9), (28, 7), (31, 20))]; wall(-94.2, 21, -94.2, -5.8, 25., 9., paper(2), paper(4)); [fit('pic', -94., y, z, 90, CLOTHS[i % 6], 1.5, R=yaw(90) @ rot(z=180)) for i, (y, z) in enumerate(((31, -3), (30, 1.4), (29.4, 5), (29.6, 9), (30.6, 13), (31.4, 17)))]
# ---- the hall at its other end: somebody's front hall, and the second fight
FY2 = 20.; floor(-92, -66, 22, 42, FY2, KTILE); bar([(-82.6, 42), (-92, 42), (-92, 34)], FY2); floor(-94.6, -92, 22, 29.6, FY2, KTILE); bar([(-92.1, 29.6), (-94.6, 29.6), (-94.6, 22), (-66, 22)], FY2); bar([(-66, 42), (-73.4, 42)], FY2); wall(-66, 22, -66, 42, FY2, 6, paper(2), paper(5), [(5, 1.4, 2.6, 2.6), (15, 1.4, 2.6, 2.6)]); [hard(-66.1, -65.9, FY2 + 1.4, FY2 + 4, z - 1.3, z + 1.3) for z in (27, 37)]
E_('zone', -79, FY2, 32, id='stairs', size=[11.6, 8, 8.6], music='fight'); [drop(x, FY2 + 15, 34, 8., 13.) for x in (-86, -72)]; rug(-79, FY2, 32, 8, 6, RUGR); fit('clock', -66.7, FY2, 32, -90); fit('stand', -67, FY2, 40.8, 0, '#6f8f4c'); fit('cup', -67, FY2, 34.6, -90, '#7f8fb0'); fit('sofa', -87.4, FY2, 41, 180, '#b5483c'); fit('arm', -84.4, FY2, 41, 170, '#3f7f78'); crates(-90.6, FY2, 24, 0, (2, 1), 'wsa')
foes('stairs', ([('floater', -85, 36), ('floater', -72, 36), ('packer', -81, 38), ('packer', -76, 38)], [('shaker', -72, 27), ('floater', -86, 30), ('sticker', -80, 26), ('blower', -70.6, 38)]), FY2, 180)
# ---- room 3: a library, and it goes up with him in it
UP3 = 18.; E_('lift', -78, FY2 + .02, 47, id='room3', size=[9, .5, 9], to=[0, UP3, 0], T=1); E_('valve', -78, FY2 + .04, 47, 180, id='room3', lift='room3', after='stairs')
def library():
    rug(0, .01, 0, 5, 6, RUGB); [fit('books', s * 4.02, 0, z, -90 * s, c) for s, z, c in ((-1, -3.1, '#a8432f'), (-1, 3.1, '#2f5f7f'), (1, -3.1, '#c99a3a'), (1, 3.1, '#4f7a4c'))]; fit('arm', -3.5, 0, 0, 90, '#8a5a86'); fit('cup', 3.95, 0, 0, -90, '#b98a5c'); fit('lamp', -3.8, 0, 1.4)
    with W.set(solid=False): W.lathe((0, 3.5, 0), [(.7, 0), (.34, .42), (.05, .5), (.03, 1.1)], paper(5), 18); W.dome((0, 3.62, 0), .24, -.2, LITW, 10, 4)
L_ = moved('room3', (-78, FY2 + .02, 47), (9, 9), (-78, FY2 + UP3, 47), 'room3', 4.6, 2, library, solid=False); E_('roomfit', -78, FY2 + .02, 47, id='room3', lift=1, L=[[-4.3, 0, 0, .4, 4.9, 9], [4.3, 0, 0, .4, 4.9, 9], [0, 4.6, 0, 9.3, .3, 9.3], *L_]); E_('say', -78, FY2, 47, id='k9_room3', r=.1)

# ================ 7 the corridor for the board: seven people's hallways in a row, all doors shut
GY = FY2 + UP3; floor(-83, -66, 52, 59.4, GY); floor(-76, -66, 59.4, 66, GY); bar([(-82.6, 52), (-83, 52), (-83, 59.4), (-76, 59.4), (-76, 66), (-66, 66)], GY); bar([(-73.4, 52), (-66, 52), (-66, 56.2)], GY); E_('check', -72, GY, 57, 90, id='ride', r=5); E_('say', -73, GY, 60, id='k9_ride', r=4); drop(-79, GY + 12, 56, 6., 12.); crates(-81.6, GY, 53.6, 90, (2,), 'ws'); E_('board', -72, GY, 61, 90); fit('cup', -80.6, GY, 58.6, 180, '#8fae9f'); fit('trunk', -78.6, GY, 58.5, 180, '#8a5a86'); fit('stand', -67.2, GY, 53, 0, '#b5483c')
RW = 4.6; RIDE = [(-66, GY, 61), (-60, GY, 63.6), (-44, GY + .6, 74.6), (-22, GY - 1.6, 84), (0, GY + 1.4, 87.4), (24, GY + .4, 84), (42, GY + 2, 73), (47, GY + 2, 68.6)]; t_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.array(RIDE), axis=0), axis=1))]; NQ = 54; Q_ = CubicSpline(t_, np.array(RIDE))(np.linspace(0, t_[-1], NQ)); D_ = np.gradient(Q_, axis=0); D_[:, 1] = 0; D_ /= np.linalg.norm(D_, axis=1, keepdims=True); N_ = np.cross(D_, V(0, 1, 0))
UP_ = V(0, 1, 0); OPEN_ = range(23, 32); DOORS_ = (7, 14, 21, 42, 49); GRATE = M('steel', '#8d99a2', 1.4)
for i, (a, b) in enumerate(zip(Q_, Q_[1:])):
    at_ = lambda u, h=0.: (a + N_[i] * u + UP_ * h, b + N_[i + 1] * u + UP_ * h)
    (A, D), (B, C) = at_(-RW), at_(RW); see = i in OPEN_; k = i // 7
    if see:       # a stretch of windows: through the floor one sees the hatch, the van and the night below it
        with W.set(show=False): W.quad(A, B, C, D, WOOD)
        with W.set(solid=False):
            for u0, u1 in ((-RW, -2.3), (2.3, RW)): (p, s_), (q, r_) = at_(u0), at_(u1); W.quad(p, q, r_, s_, WOOD); W.quad(*[v - UP_ * .4 for v in (s_, r_, q, p)], WOODD)
            for u in (-2.3, -1.15, 0, 1.15, 2.3): p, q = at_(u, -.10); W.beam(tuple(p), tuple(q), .10, .18, GRATE)
            for t in (0, .5): p, q = a + (b - a) * t, N_[i]; W.beam(tuple(p - q * 2.3 - UP_ * .10), tuple(p + q * 2.3 - UP_ * .10), .07, .16, GRATE)
        for s in (-1, 1):
            p, q = at_(s * RW); P = (p, q, q + UP_ * 6, p + UP_ * 6)
            with W.set(show=False): W.quad(*P, k_ := WOOD)
            with W.set(solid=False): [W.beam(tuple(p + UP_ * y), tuple(q + UP_ * y), .16, h, SKIRT) for y, h in ((.2, .4), (2.8, .12), (5.7, .6))]; W.beam(tuple(p), tuple(p + UP_ * 6), .16, .22, SKIRT)
    else:
        W.quad(A, B, C, D, WOOD); W.quad(*[q - UP_ * .4 for q in (D, C, B, A)], WOODD, solid=False)
        for s in (-1, 1):
            p, q = at_(s * RW); P = (p, q, q + UP_ * 6, p + UP_ * 6) if s < 0 else (q, p, p + UP_ * 6, q + UP_ * 6); W.quad(*P, paper(k)); W.quad(*P[::-1], HULL, solid=False)
            with W.set(solid=False): p, q = at_(s * (RW - .06)); W.beam(tuple(p + UP_ * .2), tuple(q + UP_ * .2), .1, .4, SKIRT); W.beam(tuple(p + UP_ * 1.5), tuple(q + UP_ * 1.5), .08, .1, SKIRT)
            if i % 7 in (2, 5) and i not in DOORS_:
                m = (a + b) / 2 + N_[i] * s * (RW - .08); yw = math.degrees(math.atan2(*(-N_[i] * s)[[0, 2]])); fit('pic' if (i + s) % 3 else 'win', *(m + UP_ * (2.3 if (i + s) % 3 else 1.5)), yw, CLOTHS[(i + s) % 6], 1.25)
        with W.set(solid=False): (p, s_), (q, r_) = at_(-1.5, .015), at_(1.5, .015); W.quad(p, q, r_, s_, RUGR if k % 2 else RUGB)
    W.quad(*[q + UP_ * 6 for q in (D, C, B, A)], paper(k + 3)); W.quad(*[q + UP_ * 6.3 for q in (A, B, C, D)], HULL, solid=False)
    if i % 4 == 1:
        W.light(*(a + UP_ * 4.4), '#ffc98a', 2.6, 11.)
        with W.set(solid=False): W.lathe(tuple(a + UP_ * 5.2), [(.42, 0), (.3, .4), (.04, .5), (.03, .8)], paper(i), 10); W.lathe(tuple(a + UP_ * 5.16), [(0, 0), (.26, .06), (.2, .2)], LITW, 10)
    way(*(a + UP_))
# what the board can slide along here, and what it can jump from (src/sim/grind.js). Nobody needs it to get through
smooth9 = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., (x - a) / (b - a)))); GRINDS9, RAMPS9 = [], []; line_ = lambda i0, i1, u, h, to=2.55, e=None: [Q_[i] + N_[i] * (u + (to * np.sign(u) - u) * smooth9(*(e or (i1 - 4., i1 - .5)), i)) + UP_ * h for i in range(i0, i1 + 1)]       # their ends lead away from the wall and to the next door
P = line_(23, 46, 3.55, 1.02, 2.1, (35.5, 41.5)); GRINDS9.append(['r', P])       # a handrail along the windows, through the next door and round the bend, so that he comes off it in line with the last door
W.pipe([tuple(p) for p in P], .06, BRASS_, 8); [W.pipe([tuple(p - UP_ * 1.02), tuple(p)], .035, BRASS_, 6, solid=False) for p in P]; [W.dome(tuple(p), .10, .10, BRASS_, 10, 4, solid=False) for p in (P[0], P[-1])]
with W.set(show=False): [W.beam(tuple(p - UP_ * .52), tuple(q - UP_ * .52), .08, 1.0, WOOD) for p, q in zip(P, P[1:])]
q_ = np.random.RandomState(31)
for i0, i1, u in ((28, 40, -4.08),):       # a long low bookcase along the other wall, where he comes down behind the ramp
    P = line_(i0, i1, u, 1.46); GRINDS9.append(['w', P]); [W.beam(tuple(p - UP_ * (.04 + o)), tuple(q - UP_ * (.04 + o)), w_, .08, m) for p, q in zip(P, P[1:]) for o, w_, m in ((0, .94, OAK_), (.68, .84, DARK_), (1.36, .84, DARK_))]
    with W.set(show=False): [W.beam(tuple(p - UP_ * .74), tuple(q - UP_ * .74), .80, 1.4, WOOD) for p, q in zip(P, P[1:])]
    with W.set(solid=False):
        for p, n in zip(P, N_[i0:i1 + 1]): W.beam(tuple(p - n * .42 - UP_ * .74), tuple(p + n * .42 - UP_ * .74), .09, 1.38, DARK_, bevel=0)
        for p, q, n in zip(P, P[1:], N_[i0:]):
            for o in (.72, 1.40):
                for k in range(4): v0, v1 = p + (q - p) * (.06 + k * .23), p + (q - p) * (.06 + k * .23 + .21); t = q_.uniform(.42, .55); W.beam(tuple(v0 - UP_ * (o + .0 - t / 2)), tuple(v1 - UP_ * (o - t / 2)), q_.uniform(.5, .66), t, BOOKS[q_.randint(len(BOOKS))], bevel=0)
a, b = Q_[25] + N_[25] * -2.8, Q_[27] + N_[27] * -2.8; d = b - a; l = math.hypot(d[0], d[2]); d = d / l; b = a + d * 4.6 + UP_ * .72; h = b[1] - a[1]; yw = math.degrees(math.atan2(d[0], d[2]))       # a door off its hinges, with its top end on two suitcases
RAMPS9.append([*np.round(a, 3).tolist(), round(yw, 2), 2.4, 4.6, round(float(h), 3)]); W.beam(tuple(a - UP_ * .03), tuple(b - UP_ * .03), 2.4, .09, M('paintwood', '#7fae9f', 2., wear=.3), bevel=0)
with W.set(solid=False):
    for t0, t1 in ((.06, .46), (.54, .94)):
        for s in (-1, 1): n = N_[26] * s * .54; W.beam(tuple(a + (b - a) * t0 + n + UP_ * .02), tuple(a + (b - a) * t1 + n + UP_ * .02), .78, .03, M('paintwood', '#a4cbbd', 2., wear=.3), bevel=0)
    W.dome(tuple(a + (b - a) * .5 + N_[26] * .9 + UP_ * .02), .06, .07, BRASS_, 8, 3)
    for s, c, k in ((-1, '#8a5a3c', .72), (1, '#b5483c', .68)): p = a + d * 4.1 + N_[27] * s * .5; g = Q_[27][1]; box((p[0], g - .02, p[2]), (.86, k, .8), M('cloth', c, 1., wear=.2), a=yw, bevel=.05); [box((*(p + d * q)[[0]], g + .0, (p + d * q)[2]), (.89, k + .01, .07), DARK_, a=yw, bevel=.01) for q in (-.22, .22)]
r3_ = lambda P: [round(float(x), 3) for p in P for x in p]; E_('grinds', 0, 0, 0, L=[[k, *r3_(P)] for k, P in GRINDS9]); E_('ramps', 0, 0, 0, L=RAMPS9)
DL = []
for i in DOORS_:       # the frame of a double door; its two halves are drawn by the game and fly open before him
    a = Q_[i]; yw = math.degrees(math.atan2(D_[i][0], D_[i][2])); DL.append([*np.round(a, 3).tolist(), round(yw, 2)])
    with W.at(*a, yw):
        [box((s * 4.02, -.2, 0), (1.2, 6.2, .4), paper(i // 7), bevel=0) for s in (-1, 1)]; box((0, 4.4, 0), (6.9, 1.6, .4), paper(i // 7), bevel=0)
        with W.set(solid=False): [box((s * 3.44, -.1, 0), (.24, 4.6, .6), SKIRT, bevel=.03) for s in (-1, 1)]; box((0, 4.36, 0), (7.3, .3, .62), SKIRT, bevel=.03)
E_('doors9', 0, 0, 0, id='bang', L=DL); E_('dash', 0, 0, 0, id='ride', to=[49, GY + 2, 66], r=7.)
for _n in set(globals()) - set(_before) - {'_before', '_n'}: del globals()[_n]
globals().update(_before); del _before
