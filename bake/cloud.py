"""Fairweather: a market town on balloons above the clouds. python3 bake/cloud.py [quick] -> public/cloud.bin
x right (east), z towards the south, y up, the clouds are at 0. The way goes: pier, market, terraces, big deck, wind tower, flag line, nets, up to the back of the theatre, its stage."""
import sys, os
from worldkit import *
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wood.py')).read().split('# ================================================================ the ground: a few')[0])
W.ents.clear(); W.P.clear(); WALLS.clear(); W.lights.clear()
# nothing grows up here: the wood's huts, floors and lamps without their moss, leaves and toadstools
_put = W.put; W.put = lambda n, *a, **k: None if n in ('fallen', 'weed', 'toad', 'fern', 'fernB', 'daisy_', 'grassA', 'grassB') else _put(n, *a, **k)
flat = lambda *a, **k: None; _card = card; card = lambda n, *a, **k: None if n == 'ivy' else _card(n, *a, **k)
from scipy.interpolate import CubicSpline
def through(pts, k=12):
    """the same curve as the game's rails: centripetal Catmull-Rom"""
    p = [np.array(q, float) for q in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; o = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t0 = 0.; t1 = t0 + np.linalg.norm(b - a) ** .5; t2 = t1 + np.linalg.norm(c - b) ** .5; t3 = t2 + np.linalg.norm(d - c) ** .5
        for t in np.linspace(t1, t2, k, endpoint=False): A1 = (t1 - t) / (t1 - t0) * a + (t - t0) / (t1 - t0) * b; A2 = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; A3 = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d; B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; o.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
    return np.array(o + [p[-2]])
RIM, KEEL, GOLD = M('steel', '#eec06a', 1.2), M('planks', '#8a5f44', 1.8), M('steel', '#ffd27a', 1.5)
SAIL = ['#e8584a', '#f6e3bd', '#3f93a0', '#f2b03c', '#c86a94', '#7f6fb4']
FLOOR, FLOORR, FLOORB = M('planks', '#d3a878', 2.2), M('planks', '#c98a6c', 2.2), M('planks', '#a9b7b4', 2.2)
def oct_(x, z, hx, hz, c=3.): return [(x - hx + c, z - hz), (x + hx - c, z - hz), (x + hx, z - hz + c), (x + hx, z + hz - c), (x + hx - c, z + hz), (x - hx + c, z + hz), (x - hx, z + hz - c), (x - hx, z - hz + c)]
def balloon(x, y, z, R, seed=0, n=12, neck=True):
    """y: the foot of its neck. Striped, a little pear-shaped"""
    q = np.random.RandomState(seed); a, b = [M('cloth', c, 2.) for c in q.choice(SAIL, 2, replace=False)]; t = np.linspace(-.42 * pi, pi / 2, 8 if W.low else 12); prof = [(R * .22, 0)] + [(R * cos(k) * (1. if k > 0 else 1 - .10 * sin(-k)), R * 1.38 + R * (1.02 if k > 0 else 1.2) * sin(k)) for k in t]; prof[-1] = (.001, prof[-1][1]); g = 360 / n
    with W.set(solid=False):
        for i in range(n): W.lathe((x, y, z), prof, (a, b)[i % 2], 2 if W.low else 4, i * g, (i + 1) * g)
        W.lathe((x, y - .05, z), [(R * .23, 0), (R * .23, R * .07), (R * .19, R * .07)], RIM, 14); W.lathe((x, y + R * 1.30, z), [(R * 1.0, 0), (R * 1.03, R * .02), (R * 1.03, R * .10), (R * 1.0, R * .12)], M('cloth', '#f4d490', 2), 24)
def hang(x, y, z, R, h, corners, seed=0):
    """a balloon h over the floor y, with ropes down to the corners"""
    balloon(x, y + h, z, R, seed)
    for a, b in corners: W.pipe([(a, y, b), (a + (x - a) * .5, y + h * .62, z + (b - z) * .5), (x + (a - x) * .10, y + h + .1, z + (b - z) * .10)], .035, ROPE, 5, ends=False, solid=False)
def raft(pts, y, m=None, th=.35, keel=1.6, group=None):
    """a floor in the air: boards, a brass edge, and a boat's belly under it"""
    p = np.array(pts, float); c = p.mean(0); slab(pts, y - th, y, m or FLOOR, KEEL, bottom=True)
    for (x0, z0), (x1, z1) in zip(p, np.roll(p, -1, 0)): W.beam((x0, y - th - .02, z0), (x1, y - th - .02, z1), .16, .22, RIM, solid=False)
    if keel:
        for k, f in ((.35, .86), (.7, .62), (1., .3)): s = [(c[0] + (a - c[0]) * f, c[1] + (b - c[1]) * f) for a, b in pts]; slab(s, y - th - keel * k, y - th - keel * (k - .36), KEEL, KEEL, bottom=True, solid=False)
def fence(pts, y, h=1.05): ropes([(x, y, z) for x, z in pts], h)
def fan(x, y, z, r, a=0):
    """a fan in a ring, blowing up. Its blades are turned by the game"""
    W.lathe((x, y - .5, z), [(r * .96, 0), (r * 1.08, 0), (r * 1.12, .25), (r * 1.08, .5), (r * .96, .5), (r * .96, 0)], RIM, 26, solid=False); [W.beam((x - cos(t) * r, y - .42, z - sin(t) * r), (x + cos(t) * r, y - .42, z + sin(t) * r), .09, .12, IRON, solid=False) for t in (0, pi / 3, 2 * pi / 3)]; W.cyl((x, y - .75, z), r * .2, .6, BRASS, 12, solid=False)
def wind(x, y0, z, r, top, v=6.5, **k):
    """a shaft of rising air from y0 to top"""
    E_('wind', x, y0, z, r=r, h=top - y0, v=v, **k); fan(x, y0, z, r)
def lot(x, y, z, a, n, w=7, d=6, h=6, R=5.2, seed=0, roof='dome', c=None, near_=False):
    """a stolen house under its balloon, with its number"""
    q = np.random.RandomState(seed); low = W.low; W.low = not near_
    house(x, y, z, a, w, d, h, c or q.choice([CREAM, CORAL, SKYB, BUTTER, MINT, ROSE]), roof, None, 'door', seed, foot=.2); W.low = low
    with W.at(x, y, z, a):
        W.lathe((0, -2.6, 0), [(.3, 0), (w * .42, 1.2), (max(w, d) * .62, 2.45), (max(w, d) * .6, 2.6), (0, 2.6)], M('rock', '#cdb294', 4.), 14)
        ny = 3.55 if h >= 6 else h * .62 + .55; W.box((w * .28, ny - .53, d / 2 + .22), (1.5, 1.06, .1), M('panel', '#ffffff', 2), bevel=.03, solid=False); text2(str(n), (w * .28, ny, d / 2 + .28), .72, REDP)
    top = {'dome': h + min(w, d) * .5 + 1.6, 'hip': h + 2.6, 'barrel': h + w * .3 + .8, 'flat': h + .6}[roof]; t = math.radians(a); C = [(x + cos(t) * u * w / 2 + sin(t) * v * d / 2, z - sin(t) * u * w / 2 + cos(t) * v * d / 2) for u in (-1, 1) for v in (-1, 1)]
    balloon(x, y + top + 2.2, z, R, seed + 3); [W.pipe([(p, y + h * .98, q_), (x + (p - x) * .9, y + top + .8, z + (q_ - z) * .9), (x + (p - x) * .22, y + top + 2.3, z + (q_ - z) * .22)], .04, ROPE, 5, ends=False, solid=False) for p, q_ in C]
def tent(x, y, z, a, c, w=3.4, sign=None, goods=None):
    """a market stall with a striped roof"""
    q = np.random.RandomState(int(abs(x * 7 + z * 3)))
    with W.at(x, y, z, a):
        W.box((0, 0, 0), (w - .4, .95, 1.2), LOG, top=DECK); [W.cyl((X, 0, Z), .05, 2.6, LOG, 6) for X in (-w / 2 + .3, w / 2 - .3) for Z in (-.7, .7)]; awning(0, 2.85, -.9, 0, w, 2.2, c, .5)
        for i in range(3): X = (i - 1) * (w - .6) / 3; W.box((X, .95, .1), (.8, .2, .85), DECK, bevel=.02, skip='Y'); [W.blob((X + q.uniform(-.26, .26), 1.1 + q.uniform(0, .08), .1 + q.uniform(-.28, .28)), .13, M('plain', (goods or ['#d8483a', '#f4d34a', '#8fc04f'])[i]), k, .08, 1, 6, solid=False) for k in range(8)]
        if sign: k_ = sum(map(ord, sign)) % 4; signs.made(W, sign, (0, 3.2, .24), .40, *((c, '#fff1d0') if k_ % 2 else ('#fff1d0', signs.deep(c))), style=('circus', 'script', 'shop', 'slab')[k_], kind=('notch', 'round', 'arch', 'notch')[k_], shade='#2a3350' if k_ % 2 else '#d9b777')
def board_(x, y, z, a, lines, w=3.4, h=2.):
    with W.at(x, y, z, a): [W.cyl((q, -.2, 0), .09, h + 1.2, LOG, 8) for q in (-w / 2 + .3, w / 2 - .3)]; W.box((0, .9, 0), (w, h - .5, .12), M('panel', '#fff4dc', 2), bevel=.03); [text2(t, (0, y_, .06), s, M('plain', c), 0, room=w - 1.) for t, y_, s, c in lines]

# ================================================================ A the pier: the last balloon comes up here
Y = 20.; raft(oct_(0, 62, 11, 9), Y); hang(-13.4, Y, 62, 6.4, 13, [(-10.6, 56), (-10.6, 68), (-8, 70.6)], 1); hang(13.4, Y, 64, 6.4, 14, [(10.6, 58), (10.6, 68), (8, 70.6)], 2)
fence([(3., 53.2), (8, 53.2), (10.8, 56), (10.8, 58.3)], Y); fence([(10.8, 61.7), (10.8, 68), (8, 70.8)], Y); fence([(-3., 53.2), (-8, 53.2), (-10.8, 56), (-10.8, 60.3)], Y); fence([(-10.8, 63.7), (-10.8, 68), (-8, 70.8)], Y); fence([(8, 70.8), (-8, 70.8)], Y)
E_('van', 7.6, Y - 90, 66.4, 215); hang(7.4, Y, 65.6, 2.7, 4.6, [(6.5, 64.7), (8.3, 64.7), (6.5, 66.5), (8.3, 66.5)], 44)      # what they came in; the van has stayed behind
with W.at(7.4, Y, 65.6, 8): W.box((0, 0, 0), (1.9, .16, 1.9), LOG, bevel=.03); [W.box((u * .9, .1, v * .9), (1.9 if v else .12, .82, .12 if v else 1.9), M('wicker', '#d9b27a', .7), bevel=.03) for u, v in ((1, 0), (-1, 0), (0, 1), (0, -1))]
E_('start', 0, Y + .1, 65, 180); E_('check', 0, Y, 65, 180, id='pier', r=4)
board_(-5.6, Y, 56.4, 24, [('HOUSE SALE', 2.10, .31, '#d23a2c'), ('NO 12', 1.62, .46, '#2c3f66'), ('TODAY', 1.18, .22, '#2c3f66')]); E_('say', 0, Y, 56, id='c_pier', r=4.4)
crates(6.4, Y, 57.4, -30, (3, 2, 1), 'wwwwmw'); crates(-8.4, Y, 64, 80, (2, 1), 'wws'); crates(-5.4, Y, 69, 10, (2,), 'wa'); lpost(-3.2, Y, 54.4, 30); lpost(3.2, Y, 54.4, -30)
bridge((0, Y, 53.2), (0, 22, 35.2), .5, 3.4)

# ================================================================ B the market
Y = 22.; raft(oct_(0, 14, 24, 21, 6), Y, keel=3.4)
fence([(2.2, 35), (18, 35), (24, 29), (24, 10.7)], Y); fence([(-2.2, 35), (-18, 35), (-24, 29), (-24, 10.3)], Y); fence([(-24, 6.9), (-24, -1), (-23, -2)], Y); fence([(-19, -6), (-18, -7), (-3.6, -7)], Y); fence([(3.6, -7), (18, -7)], Y); fence([(24, 7.), (24, -1), (18, -7)], Y)
[hang(x, Y, z, 7.5, 17, c, s) for x, z, c, s in ((-29, 30, [(-24, 28), (-20, 33), (-24, 20)], 3), (29, 32, [(24, 28), (20, 33), (24, 20)], 4), (-29, -4, [(-24, 0), (-20, -5), (-24, 8)], 5))]
for i, (x, z, a, c, s) in enumerate(((-7.6, 24, 60, '#e5533d', 'MAPS'), (7.6, 25, -60, '#3f8f94', 'KEYS'), (-9.6, 15, 80, '#e2a33a', 'SOUP'), (9.8, 15.4, -80, '#c86a94', 'ROPE'), (-8, 5, 110, '#5f5f9f', 'HATS'), (-17, 26, 40, '#3f8f94', None), (17, 24, -50, '#e2a33a', None))): tent(x, Y, z, a, c, 3.6, s)
for i, (x, z, a, h) in enumerate(((-19, 14, 90, 6), (-17.6, 3.6, 70, 6.6), (18.6, 14.6, -90, 6))): hut(x, Y, z, a, 2.7, 3.2, None, None, 20 + i, True, False, ('SOLD', 'SALE', 'NAILS')[i])
W.lathe((0, Y, 14), [(2.4, 0), (2.4, .5), (2.1, .6), (2.1, .45), (0, .45)], CONC, 24); W.lathe((0, Y + .45, 14), [(.5, 0), (.3, .6), (.24, 3.4), (.5, 3.7), (0, 3.8)], BRASS, 14); balloon(0, Y + 4.6, 14, 1.3, 40, 8)
[lpost(x, Y, z, a) for x, z, a in ((-4, 31, 0), (4, 31, 0), (-13, 20, 90), (13, 20, -90), (-13, 8, 90), (13, 8, -90), (-6, -4, 180), (6, -4, 180))]
E_('check', 0, Y, 32, 180, id='market', r=4); E_('npc', 3.4, Y, 28.6, 0, id='plum'); E_('say', 0, Y, 28.6, id='c_market', r=5); E_('vendor', -11.4, Y, -2.4, 30, id='market'); E_('say', -10, Y, 0, id='c_nan', r=5)
crates(-13, Y, 30, 20, (3, 2, 1), 'wwwwwm'); crates(14, Y, 29.6, -30, (2, 1), 'wbw'); crates(20.8, Y, 20, 90, (3, 2), 'wwaww'); crates(-21, Y, 21, 90, (2, 2, 1), 'wwwwm'); crates(-14, Y, -3, 0, (2, 1), 'was'); crates(3.4, Y, 6, 30, (2, 1), 'www'); crates(-3.6, Y, -4.6, 0, (3, 2), 'wbwwm')
for t, x, z in (('packer', 6, 2), ('packer', 10, 0), ('packer', 3, -2), ('packer', 12, 4), ('mover', 8, -4), ('mover', 13.6, -3)): foe(t, x, Y, z, 0, 'crowd')
E_('say', 15, Y, 3, id='c_wind', r=5)
# the first wind blows over boards: nothing can go wrong
wind(18, Y + .5, -.4, 2., Y + 9.8); TY = 28.
raft(oct_(27.6, 0, 7, 5.4, 2), TY); W.beam((27.6, TY - 2, 0), (24.4, Y - .6, 0), .5, .5, LOG); hang(27.6, TY, -11, 4.6, 11, [(22, -4.6), (33, -4.6)], 6); fence([(20.6, 3.4), (22.6, 5.2), (32.6, 5.2), (34.4, 3.4)], TY); fence([(20.6, -3.4), (22.6, -5.2), (32.6, -5.2), (34.4, -3.4)], TY)
crates(24.6, TY, 3.8, 0, (3, 1), 'wwaw'); crates(30.6, TY, -4, 0, (2,), 'ws'); E_('say', 31.4, TY, 0, id='c_shafts', r=3.4); foe('drone', 30, TY, 2, 0, 'terrace'); E_('lost', 22.4, TY + .6, -4, id='c_kite')
wind(39.4, 20, -1, 2.3, 37); P2 = 33.; raft(oct_(47.6, -3, 4.4, 5, 1.6), P2); hang(47.6, P2, -12, 4.4, 10, [(44, -7.6), (51, -7.6)], 7); crates(46.4, P2, 1, 0, (2, 1), 'wws'); foe('packer', 48, P2, -4, -90, 'p2'); foe('packer', 49, P2, -1, -90, 'p2'); foe('mover', 50.4, P2, -5, -90, 'p2')
wind(56.4, 24, -4.6, 2.3, 42.5)

# ================================================================ C the big deck. It hangs by itself (its pieces are turned when it tips)
DC = (78., -6.); DY = 38.; W.group = 'tower'
ring8 = lambda c, R, n=24: [(c[0] + cos(t) * R, c[1] + sin(t) * R) for t in np.linspace(0, 2 * pi, n + 1)[:-1]]
raft(ring8(DC, 17.4), DY, FLOORR, .5, 3.4); W.lathe((DC[0], DY + .012, DC[1]), [(16.6, 0), (16.2, 0)], GOLD, 60, solid=False); W.lathe((DC[0], DY + .012, DC[1]), [(6.2, 0), (5.9, 0)], GOLD, 40, solid=False)
for a0, a1 in ((190, 305), (332, 530)): ropes(arc(DC, 17.1, a0, a1, DY)) 
for t in (20, 75, 130, 205, 250, 290, 345): p = pol(DC, t, 16.4); lpost(p[0], DY, p[1], 270 - t, 3.4)
for t, a, n, k in ((50, 40, (3, 2), 'wawsw'), (110, 0, (2, 1), 'wba'), (225, 70, (3, 1), 'wwsw'), (270, 0, (2, 1), 'wma'), (335, 80, (2, 1), 'saw')): p = pol(DC, t, 14.6); crates(p[0], DY, p[1], a, n, k)
[W.box((*(lambda p: (p[0], DY, p[1]))(pol(DC, t, 10)),), (3.2, 1.1, 1.), LOG, a=90 - t + 90, bevel=.06) for t in (30, 150, 270)]
for t in (45, 135, 225, 315): p = pol(DC, t, 17.6); W.box((p[0], DY - .6, p[1]), (1.1, 1.5, 1.1), BRASS, a=-t, bevel=.08)
W.group = 'main'
def put(L, c, Y_, zone, w): [foe(t, *(lambda p: (p[0], Y_, p[1]))(pol(c, a, R)), 0, zone, w) for t, a, R in L]
E_('zone', DC[0], DY, DC[1], id='deck', size=[14.8, 8, 14.8], round=1, music='fight'); E_('say', 64.6, DY, -6, id='c_deck', r=4)
put([('packer', 340, 9), ('packer', 0, 11), ('packer', 20, 9), ('packer', 40, 11), ('mover', 350, 13), ('mover', 30, 13), ('mover', 90, 12)], DC, DY, 'deck', 0); put([('mover', 60, 11), ('mover', 200, 11), ('mover', 320, 11), ('packer', 0, 9), ('packer', 120, 9), ('packer', 240, 9), ('floater', 10, 9), ('floater', 180, 10)], DC, DY, 'deck', 1); put([('lifter', 0, 10), ('mover', 90, 12), ('mover', 270, 12), ('packer', 60, 9), ('packer', 140, 9), ('packer', 300, 9), ('floater', 40, 9), ('drone', 220, 10)], DC, DY, 'deck', 2)
# the big fan behind it, started with the first bolt
FA = 318; p = pol(DC, FA, 12.4); E_('valve', p[0], DY + .02, p[1], 90 - FA, id='fan1', opens='fan1', after='deck', turns=3, to=[*pol(DC, FA, 23)]); E_('tell', *(pol(DC, FA, 9)[0], DY, pol(DC, FA, 9)[1]), id='c_fans', r=3, after='deck'); F1 = pol(DC, FA, 22.6)

# ================================================================ D the wind tower
TC = (114., -42.); wind(F1[0], 28, F1[1], 3.2, 54, 7.5, by='fan1')
T = lambda t, R: pol(TC, t, R); STONEW = M('plaster', '#f6e8cf', 3.2)
W.lathe((TC[0], 24, TC[1]), [(1., 0), (5.4, 6), (6.6, 10), (6.4, 30), (5.8, 52), (6.2, 53)], STONEW, 40); [W.lathe((TC[0], y, TC[1]), [(r_ + .02, 0), (r_ + .35, .15), (r_ + .35, .6), (r_, .8)], M('plaster', '#e0674a', 3.2), 40, solid=False) for y, r_ in ((35, 6.6), (43, 6.5), (51.4, 6.4), (59.4, 6.2), (67.4, 6.))]
hang(TC[0] + 13, 30, TC[1] - 13, 9, 22, [(TC[0] + 5, TC[1] - 5)], 9); hang(TC[0] + 15, 26, TC[1] + 12, 8.4, 26, [(TC[0] + 5, TC[1] + 5)], 10)
def terrace(t0, t1, y, r2=12.):
    ring(TC, 5.6, r2, t0, t1, y, FLOORB); ropes(arc(TC, r2 - .2, t0 + 7, t1 - 7, y))
YA, YB, YC_, YDD, YE = 45., 53., 61., 69., 77.
terrace(104, 164, YA); terrace(18, 58, YB); terrace(-104, -58, YC_); terrace(-194, -148, YDD); ring(TC, 0.02, 10.4, 0, 360, YE, FLOORR); ropes(arc(TC, 10.2, 175, 232, YE)); ropes(arc(TC, 10.2, 250, 470, YE))
p = T(136, 10); E_('check', p[0], YA, p[1], 60, id='vane', r=5); p = T(116, 7.6); E_('vendor', p[0], YA, p[1], 90 - 116, id='vane') if False else None
p = T(110, 8.6); crates(p[0], YA, p[1], -20, (2, 1), 'saw'); p = T(156, 7.4); crates(p[0], YA, p[1], 30, (2, 1), 'wwm')
p = T(80, 11.4); wind(p[0], 40, p[1], 2.4, 57.5); p = T(38, 8); E_('say', p[0], YB, p[1], id='c_float', r=5)
for t, tt, R, y, zn in (('packer', 30, 8, YB, 't1'), ('packer', 44, 9, YB, 't1'), ('mover', 24, 10, YB, 't1'), ('floater', 40, 10, YB, 't1'), ('mover', -70, 8, YC_, 't2'), ('mover', -92, 9, YC_, 't2'), ('packer', -80, 8, YC_, 't2'), ('packer', -84, 10, YC_, 't2'), ('floater', -170, 9, YDD, 't3'), ('mover', -180, 8, YDD, 't3'), ('packer', -164, 8, YDD, 't3'), ('packer', -172, 10, YDD, 't3'), ('drone', 20, 7, YE, 't4'), ('drone', -60, 7, YE, 't4'), ('floater', -100, 6, YE, 't4')): p = T(tt, R); foe(t, p[0], y, p[1], 90 - tt, zn)
# two that blow in turns, then one with a wind from the side
p = T(0, 11.6); wind(p[0], 46, p[1], 2.5, 65.5, 7.2, beat=[6., .62, 0.]); p = T(-34, 11.8); wind(p[0], 46, p[1], 2.5, 66, 7.2, beat=[6., .62, .5])
p = T(-128, 11.6); wind(p[0], 55, p[1], 2.5, 74, 7.); p = T(-128, 11.6); E_('gust', p[0], 66, p[1], r=5, h=9, push=[round(cos(math.radians(-128)) * 2.4, 2), round(sin(math.radians(-128)) * 2.4, 2)]); p = T(144, 12.6); wind(p[0], 63, p[1], 2.6, 82.5, 7.)
for tt, R, y, a, n, k in ((52, 7.4, YB, 30, (2, 1), 'wwa'), (-64, 7.2, YC_, 0, (2, 1), 'wsw'), (-98, 10, YC_, 60, (2,), 'wa'), (-154, 7.4, YDD, 20, (3, 1), 'wbww'), (-190, 7.4, YDD, 0, (2,), 'sa'), (60, 7.4, YE, 0, (2, 1), 'wmw'), (-30, 8, YE, 40, (2,), 'as')): p = T(tt, R); crates(p[0], y, p[1], a, n, k)
W.cyl((TC[0], YE, TC[1]), .5, 6, BRASS, 14); W.lathe((TC[0], YE + 6, TC[1]), [(.6, 0), (1.2, .5), (.6, 1.1), (.1, 3.2), (0, 3.3)], GOLD, 18)      # the vane itself turns: drawn by the game
p = T(240, 7.6); E_('say', p[0], YE, p[1], id='c_vane', r=5); p = T(95, 8.6); E_('lost', p[0], YE + .6, p[1], id='c_hat')
s = T(241, 9.4); RAIL = [(s[0], YE + 1., s[1]), (96, 74.5, -60), (76, 68, -72), (54, 60, -64), (42, 52, -44), (50, 44, -32), (66, 37, -42), (80, 30, -64), (88, 23, -90), (84, 17.5, -110), (75, 14.4, -121)]
E_('rail', pts=[[round(float(v), 2) for v in p] for p in RAIL], id='cable'); RUN = through(RAIL); W.pipe(RUN - V(0, .1, 0), .10, M('panel', '#ffc93f', 1.), 8, solid=False)
_t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.array(RAIL), axis=0), axis=1))]; CS = CubicSpline(_t, np.array(RAIL))
def side(t0, t1, off, dy, n): o = []; [o.append((lambda p, d: [round(float(v), 2) for v in (p[0] + d[2] * off, p[1] + dy, p[2] - d[0] * off)])(CS(t), (lambda d: d / math.hypot(d[0], d[2]))(CS(t, 1)))) for t in np.linspace(t0, t1, n)]; return o
R2, R3 = side(30, 96, 4.6, .6, 7), side(110, _t[-1] - 20, -4.6, .5, 7)
for k, pts in (('cable2', R2), ('cable3', R3)): E_('rail', pts=pts, id=k); W.pipe(through(pts) - V(0, .085, 0), .085, M('panel', '#ffc93f', 1.), 8, solid=False)
for i in range(6, len(RUN) - 4, 9):      # small balloons carry the line; flags between them
    a, d = RUN[i], RUN[i + 1] - RUN[i - 1]; d /= np.linalg.norm(d); e = V(d[2], 0, -d[0]) * (3.2 if (i // 9) % 2 else -3.2); W.pipe([a - V(0, .3, 0), a + e * .6 + V(0, .5, 0), a + e + V(0, 3.4, 0)], .04, ROPE, 5, solid=False); balloon(a[0] + e[0], a[1] + 3.4, a[2] + e[2], 1.5, 60 + i, 8)
for i in range(0, len(RUN) - 9, 9): bunting(RUN[i] - V(0, .35, 0), RUN[i + 9] - V(0, .35, 0), .2, 9)

# ================================================================ E the nets under the town
Y = 11.; NET = M('cloth', '#c9a86a', .5)
def net(x, z, hx, hz, y=Y, ropes_=4):
    """a rope net pulled tight between balloons: boards where one walks, holes at the edge"""
    raft(oct_(x, z, hx, hz, 2.4), y, M('planks', '#b99c76', 2.2), .22, 0)
    for s in np.arange(-hx, hx + .1, 1.2): W.beam((x + s, y - .30, z - hz - 1.8), (x + s, y - .30, z + hz + 1.8), .05, .05, ROPE, solid=False, bevel=0)
    for s in np.arange(-hz, hz + .1, 1.2): W.beam((x - hx - 1.8, y - .30, z + s), (x + hx + 1.8, y - .30, z + s), .05, .05, ROPE, solid=False, bevel=0)
    [W.pipe([(x + a * hx, y, z + b * hz), (x + a * (hx + 2), y + 12, z + b * (hz + 2)), (x + a * (hx + 3), y + 26, z + b * (hz + 3))], .07, ROPE, 6, solid=False) for a in (-1, 1) for b in (-1, 1)]
net(70, -127, 8.6, 8); E_('check', 69, Y, -127, -90, id='net', r=5); E_('vendor', 75.4, Y, -132.4, -30, id='net'); crates(76.8, Y, -125.4, 0, (2, 2), 'wwaw'); crates(66, Y, -133, 0, (3, 1), 'wsww'); E_('npc', 53, Y, -120.6, 20, id='finch0') if False else None
HK = [(49, Y + 9.6, -130.5, 'h1'), (31.4, Y + 9.8, -134.5, 'h2')]
for x, y, z, i in HK: E_('hook', x, y, z, id=i, len=6.2); W.pipe([(x, y + .3, z), (x, y + 15, z)], .05, ROPE, 6, solid=False); balloon(x, y + 15, z, 2.6, int(x), 10)
net(14, -138, 8.4, 7.4)
for t, x, z in (('mover', 9.4, -140), ('mover', 13.4, -143), ('packer', 15.4, -136), ('packer', 12.4, -134), ('packer', 17.4, -141), ('floater', 11.4, -137)): foe(t, x, Y, z, 90, 'n1')
crates(19.6, Y, -142.4, 0, (2, 1), 'wwm'); crates(8.2, Y, -133.4, 0, (2,), 'as'); lot(20, Y + .2, -153.6, 0, 7, 7, 6, 5, 4.6, 71, 'barrel', None, True)
raft(oct_(12, -150.6, 2.2, 2.2, .7), 12., None, .3, .8); raft(oct_(10, -159, 2.2, 2.2, .7), 12.8, None, .3, .8); E_('lost', 20.6, Y + .6, -134, id='c_slipper')
net(0, -171, 9.4, 9); E_('say', 6.4, Y, -165, id='c_net', r=4.4); E_('npc', 5.4, Y, -163.6, 60, id='finch')
for t, x, z in (('packer', 6, -174), ('packer', 7, -170), ('mover', 7.4, -177), ('packer', -6, -165), ('mover', -7, -176), ('drone', -6, -170)): foe(t, x, Y, z, 90, 'n2')
crates(7.4, Y, -178, 0, (2, 1), 'wwa'); crates(-7.6, Y, -164, 0, (2, 2, 1), 'wwwsm'); E_('lost', -7.4, Y + .6, -178.4, id='c_gnome')
# Mr Finch's house: he winds it up himself, standing on its roof
RF = 16.4; E_('lift', 0, RF, -171.2, id='u1', size=[7, 5.2, 7], to=[0, 23.6, 0], bob=0, sway=[0, 0, 0], T=9., look='finch'); E_('valve', 0, RF + .02, -171.2, 0, id='u1', lift='u1', turns=4); E_('say', 0, RF + 6, -171.2, id='c_rise', r=2.4); wind(6.2, Y + .5, -169.4, 1.7, RF + 3.4, 6.)

# ================================================================ F behind the stage
Y = 40.; raft([(-17, -141), (17, -141), (17, -164), (13, -167.4), (-13, -167.4), (-17, -164)], Y, FLOOR, .5, 3.); E_('check', 0, Y, -164.4, 0, id='back', r=4.4); E_('say', 0, Y, -162.6, id='c_back', r=4.6)
fence([(4, -167.2), (13, -167.2), (16.8, -164), (16.8, -141)], Y); fence([(-4, -167.2), (-13, -167.2), (-16.8, -164), (-16.8, -141)], Y)
E_('zone', 0, Y, -152.4, id='back', size=[15.4, 9, 10.4], music='fight'); E_('say', 0, Y, -152, id='c_paint', r=5)
for t, x, z, w in (('packer', -6, -148, 0), ('packer', 6, -148, 0), ('packer', 0, -146, 0), ('packer', -10, -150, 0), ('mover', 9, -146, 0), ('mover', -9, -145, 0), ('floater', 0, -149, 0), ('mover', 12, -150, 1), ('mover', -12, -150, 1), ('mover', 0, -145, 1), ('drone', 6, -150, 1), ('drone', -6, -150, 1), ('floater', 5, -154, 1), ('packer', -4, -146, 1), ('lifter', 8, -146, 2), ('lifter', -8, -146, 2), ('packer', 3, -147, 2), ('packer', -3, -147, 2), ('packer', 11, -156, 2), ('floater', -5, -152, 2), ('floater', 6, -152, 2)): foe(t, x, Y, z, 180, 'back', w)
crates(14.6, Y, -160, 90, (3, 2), 'wwaws'); crates(-14.6, Y, -160, 90, (3, 2), 'wsmwa'); crates(14.8, Y, -143.6, 0, (2, 1), 'was'); crates(-14.8, Y, -143.6, 0, (2, 1), 'wab'); E_('lost', 15.6, Y + .6, -163, id='c_opera')
for i, (x, z) in enumerate(((-9, -157), (0, -156), (9, -157), (-5, -150), (5, -150), (-11, -147.6), (11, -147.6))): E_('flat', x, Y, z, 0, id=i, w=5., h=4., set=i % 2)
# the great arch: what one sees from the pier
def arch():
    c, P = M('plaster', '#a8463f', 3.2), GOLD
    for s in (-1, 1): W.box((s * 12.8, Y - .5, -140), (9.6, 16.5, 1.6), c, bevel=.12); W.box((s * 8.2, Y - .3, -139.2), (1.2, 16, 1.4), P, bevel=.1); W.box((s * 17.4, Y - .5, -139.6), (1.6, 19, 2.2), P, bevel=.12); W.lathe((s * 17.4, Y + 18.5, -139.6), [(1.3, 0), (1.3, .4), (.5, .9), (.9, 1.8), (.2, 2.8), (0, 2.9)], P, 16)
    W.box((0, Y + 12.4, -140), (16.6, 3.6, 1.6), c, bevel=.1); W.box((0, Y + 12.1, -139), (17.6, .7, 1.6), P, bevel=.08); W.box((0, Y + 16, -139.8), (36.4, .9, 2.4), P, bevel=.1)
    t = np.linspace(0, pi, 17); v = [(0, Y + 16.9, -139.6)] + [(cos(k) * 13, Y + 16.9 + sin(k) * 8.4, -139.6) for k in t]; W.mesh(v, [[0, i, i + 1] for i in range(1, 17)], [(a[0], a[1]) for a in v], c, solid=False); W.mesh([(a, b, -140.4) for a, b, _ in v], [[0, i + 1, i] for i in range(1, 17)], [(a[0], a[1]) for a in v], c, solid=False); W.pipe([(cos(k) * 13.2, Y + 16.9 + sin(k) * 8.6, -139.8) for k in t], .5, P, 8, solid=False)
    text('FAIRWEATHER', (0, Y + 19.6, -139.5), 1.9, M('plain', '#fff0c4', 2, 1.), style='stage'); text('HOUSE SALE', (0, Y + 14.2, -139.1), 1.35, M('plain', '#fff0c4', 2, 1.), style='stage')
    [W.beam((s * 2.2, Y + 25, -139.6), (s * 1.4, Y + 30, -139.6), .3, .3, P, solid=False) for s in (-1, 1)]; W.box((0, Y + 29.8, -139.6), (4.2, .5, .8), P, bevel=.05, solid=False)
arch(); E_('door', 0, Y, -140.4, 0, id='curtain', w=15.2, h=12.2); E_('valve', 0, Y + .02, -146.4, 0, id='curtain', opens='curtain', after='back', turns=3, to=[0, -140]); E_('tell', 0, Y, -148, id='c_curtain', r=3.4, after='back')

# ================================================================ G the stage, and everybody round it
SC = (0., -120.); raft(ring8(SC, 17.6, 30), Y, FLOORR, .5, 4.); raft([(-15, -141), (15, -141), (15, -134), (-15, -134)], Y + .001, FLOORR, .5, 0)      # as wide as the arch, its ends lie under the stands
W.lathe((SC[0], Y + .012, SC[1]), [(16.4, 0), (16., 0)], GOLD, 60, solid=False); W.lathe((SC[0], Y + .012, SC[1]), [(4.6, 0), (4.3, 0)], GOLD, 40, solid=False)
for k in range(5):
    r0, r1, y = 18.4 + k * 2.4, 18.4 + (k + 1) * 2.4, Y + .9 + k * 1.1; W.lathe((SC[0], Y - 1.2, SC[1]), [(r1, y - Y + 1.2), (r0, y - Y + 1.2), (r0, 0)], M('plaster', '#b9564c', 3.2), 56, -143, 143); W.lathe((SC[0], y + .02, SC[1]), [(r0 + .95, 0), (r0 + .95, .42), (r0 + .3, .42), (r0 + .3, 0)], M('planks', '#f0d9ae', 1.6), 56, -141, 141)
W.lathe((SC[0], Y - 4, SC[1]), [(8, -3), (24, 0), (30.4, 3), (30.4, 11.2), (30.8, 11.3), (30.8, 11.8), (30.2, 11.8), (30.2, 9.2)], M('plaster', '#f3dcae', 3.2), 56, -143, 143)
for t in range(-130, 131, 26): a = math.radians(t); x, z = SC[0] + sin(a) * 30.6, SC[1] + cos(a) * 30.6; W.cyl((x, Y + 7, z), .22, 6, RIM, 10); hang(SC[0] + sin(a) * 36, Y + 8, SC[1] + cos(a) * 36, 5.4, 13, [(x, z)], 280 + t); lantern(x, Y + 13.2, z, .2, 1.3) if t else None
for t in range(-130, 130, 26): a, b = math.radians(t), math.radians(t + 26); bunting((SC[0] + sin(a) * 30.6, Y + 12.8, SC[1] + cos(a) * 30.6), (SC[0] + sin(b) * 30.6, Y + 12.8, SC[1] + cos(b) * 30.6), 1.4, 18)
E_('check', 0, Y, -136, 0, id='stage', r=3.4); E_('zone', SC[0], Y, SC[1], id='stage', size=[13.4, 14, 13.4], round=1, boss='auction', music='boss')
for t, a, n, k in ((60, 30, (2, 1), 'saa'), (120, -30, (2, 1), 'saa'), (0, 90, (2, 1), 'saa'), (180, 90, (2,), 'aa')): p = pol(SC, t, 14.6); crates(p[0], Y, p[1], a, n, k)

for t in (30, 150): p = pol(SC, t, 13.4); wind(p[0], Y + .05, p[1], 1.6, Y + 8, 7., beat=[7., .55, t / 300])

# ================================================================ H the rest of the town: houses with numbers, everywhere
LOTS = [(-22, 27, -22, 15, 1), (20, 24, -30, -20, 2), (-36, 36, -40, 30, 3), (30, 26, -56, -30, 4), (-20, 22, -56, 10, 5), (-44, 44, -72, 40, 8), (18, 34, -84, -12, 9), (-24, 34, -88, 14, 10), (-48, 24, -100, 40, 14), (100, 30, 14, -80, 18), (124, 44, -4, -100, 19), (40, 74, -100, -20, 20), (-58, 46, -128, 70, 21), (-46, 52, -160, 100, 22), (54, 46, -156, -110, 23), (46, 36, -186, -140, 13), (-30, 20, -186, 150, 25)]
for i, (x, y, z, a, n) in enumerate(LOTS): lot(x, y, z, a, n, 6.4 + i % 3, 5.6 + i % 2, 5.4 + (i % 3) * .9, 4.8 + (i % 4) * .4, 100 + i, ('dome', 'hip', 'barrel')[i % 3])
W.low = True; q = np.random.RandomState(9); W.group = 'far'
for i in range(46):       # far balloons
    a, d = q.uniform(0, 2 * pi), q.uniform(105, 230); x, z = 30 + cos(a) * d, -50 + sin(a) * d; y = q.uniform(8, 90); R_ = q.uniform(3, 8); balloon(x, y + 3, z, R_, 200 + i, 8); W.box((x, y, z), (R_ * .5, R_ * .4, R_ * .5), KEEL, bevel=0, solid=False); [W.beam((x + s * R_ * .22, y + R_ * .4, z), (x + s * R_ * .2, y + 3.1, z), .05, .05, ROPE, solid=False, bevel=0) for s in (-1, 1)]
W.low = False; W.group = 'main'
E_('lost', 14, 22.6, 32.4, id='c_bell'); E_('lost', -21.4, 22.6, 27, id='c_photo'); E_('lost', 51, 33.6, 1, id='c_keys'); p = T(-150, 10.6); E_('lost', p[0], YDD + .6, p[1], id='c_brush'); p = T(112, 11); E_('lost', p[0], YA + .6, p[1], id='c_whistle'); p = pol(DC, 160, 15.6); E_('lost', p[0], DY + .6, p[1], id='c_wool'); E_('lost', -8.6, 11.6, -163, id='c_ballet') if False else E_('lost', 63.6, 11.6, -122.4, id='c_ballet')

W.group = 'main'; VW = dict(globals()); exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vast_cloud.py')).read(), 'vast_cloud.py', 'exec'), VW); NEW = VW['NEW']      # names of its own, so that nothing here is overwritten
ROUTE = np.array([(0, 66), (0, 30), (14, 4), (27, 0), (48, -3), (62, -6), (94, -22), (110, -34), (118, -30), (128, -42), (114, -56), (100, -46), (114, -42), (96, -60), (76, -72), (54, -64), (42, -44), (50, -32), (66, -42), (80, -64), (88, -90), (84, -110), (72, -126), (40, -132), (14, -138), (11, -156), (0, -171), (0, -150), (0, -120)], float)
def near(c):
    d = np.full(len(c), 1e9)
    for a, b in zip(ROUTE, ROUTE[1:]): e = b - a; t = np.clip(((c[:, 0] - a[0]) * e[0] + (c[:, 2] - a[1]) * e[1]) / (e @ e + 1e-9), 0, 1); d = np.minimum(d, np.hypot(c[:, 0] - a[0] - e[0] * t, c[:, 2] - a[1] - e[1] * t))
    for (x, z), R in ((DC, 18), (SC, 20), ((0, 14), 24), (TC, 13), *(((x, z), R) for x, z, R in NEW)): d = np.minimum(d, np.maximum(0, np.hypot(c[:, 0] - x, c[:, 2] - z) - R))
    return np.maximum(d - 7, 0)
if __name__ == '__main__':
    quick = 'quick' in sys.argv; E_('walls', w=[[round(float(v), 2) for v in x] for x in WALLS]); LIGHT = dict(az=238, el=17, sun=[1., .66, .42], sunI=4.2, sky=[1.15, 1.02, 1.12])
    from PIL import Image
    Image.fromarray(np.zeros((8, 8), np.uint8)).save('public/cloud_sea.png')
    W.finish('cloud', fine=1.6 if quick else 1.5, coarse=9 if quick else 8., near=near, rays=20 if quick else 128, light=LIGHT, probe=((-128, 6, -184), (132, 86, 92), 5. if quick else 4.))
