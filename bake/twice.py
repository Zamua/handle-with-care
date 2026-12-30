"""The Twice Works: a round pit the moles once dug, and in the middle of it a white tower that eats everything old. The way winds up its wall, once round and a quarter, and ends on the tower's roof. python3 bake/twice.py [dry|quick] -> public/twice.bin
Angles in degrees round the tower (x = sin, z = cos), r from its middle, y above the moles' street."""
import sys, os, json
from contextlib import ExitStack
from worldkit import *
import signs
cos, sin, pi = math.cos, math.sin, math.pi; W = World(); E_ = W.ent; rnd = np.random.RandomState(23); rad = math.radians
def P(a, r, y=0.): return (round(sin(rad(a)) * r, 3), y, round(cos(rad(a)) * r, 3))
def on(a, r, y=0., t=0.): return W.at(*P(a, r, y), a + t)       # +z looks away from the tower, +x the way he goes
WAY, WALL, DEEP, BRIM = 48., 63., -46., 122.
# ---------------------------------------------------------------- where everything is. Ledges: (angle, radius, height, how wide)
S0, S1, SE, SR = -17., 77., 88., 36.; DOCK = (100., WAY, 1., 17.); SHOP = (286., WAY, 54., 17.); ROOF = (0., 0., 94., 24.)
L1, L2, L3, L4, L5 = (170.5, WAY, 11., 4.4), (200., WAY, 13., 4.8), (254., WAY, 32., 4.6), (352., WAY, 54., 5.), (432., 46., 64., 4.8)
ROPE_A = dict(p=P(126.5, WAY, 11.5), sink=1.5, q=P(146, WAY, -7.), up=14.8, size=[4.8, .5, 4.8], yaw=146)
GA, GY, GW, GH = 188., 9.5, 7.5, 13.; ROPE_B = dict(p=P(178, WAY, 19.5), sink=2.5, q=P(GA, WAY, GY + GH), up=12.5, size=[.5, GH, GW], yaw=GA, gate=1)
PAIRS = dict(p1=(P(208.5, WAY, 23.), P(220, WAY, 12.), 4., 16.), p2=(P(231.5, WAY, 31.5), P(243, WAY, 24.), 4., 21.), p3=(P(455, 44, 91.), P(467, 33.5, 82.), 4., 22.))
CORKS = dict(c1=(P(261.5, WAY, 42.), 18.), c2=(P(442, 44, 73.5), 17.)); RING = dict(r=37., y=72., tilt=10., at=352., n=7, T=42.)
BELTS = [('t0', 313.5, 180, 3.2), ('t1', 326.5, 90, 2.4), ('t2', 339.5, 180, 4.)]; STAMP_UP = 6.5; ARMS = (49., 169., 289.); TANK = 229.; CHIM = 158.
# ---------------------------------------------------------------- what things are made of
EARTH, CLAY, ROCK = M('earth', '#c99a72', 4.4), M('soil', '#8a6048', 3.), M('cliff', '#c9a88e', 7.); WOOD, POST = M('planks', '#c4935f', 1.7, wear=.2), M('bark', '#8a6242', 1.4)
WHITE, WHITE2, PINK = M('panel', '#f1eeea', 5., wear=.06), M('panel', '#dcd8d6', 4., wear=.12), M('panel', '#f08fb2', 5., wear=.08); FLOOR = M('panel', '#828d9a', 5., wear=.10); STEEL, DARK, RUST = M('steel', '#b4bbc0', 1.8, wear=.2), M('panel', '#3d434d', 1.8), M('rusty', '#c98a62', 2.2)
BRASS, IRON = M('panel', '#d9a640', 2., wear=.35), M('panel', '#4d4a52', 2., wear=.4); LAMP, HOT, CYAN, ROSE = M('plain', '#ffcf82', 1, 1.), M('plain', '#ff8436', 1, 1.), M('plain', '#7af0ff', 1, .9), M('plain', '#ff7aa8', 1, 1.); CLOTH = M('cloth', '#ffffff', 1.1); BRICK = M('brick', '#b9674c', 2.6, wear=.2)
HUES = ['#d9654f', '#4f9a93', '#e2ae4a', '#6d8fc0', '#cf8197', '#84a560', '#e9d9b6', '#a26bb0']; paint = lambda h, w=.4: M('panel', h, 3.2, wear=w); cl = lambda h: CLOTH.but(tint=rgb(h)); hue = lambda: HUES[rnd.randint(len(HUES))]; dim = lambda h, k: rgb(h) * k
OWN = {}; ny = [-300.]
def own(id):        # a piece the place moves about: built round (0, 0, 0) far below the pit (src/places/twice.js)
    ny[0] -= 34.; OWN[id] = ny[0]; c = ExitStack(); [c.enter_context(q) for q in (W.set(solid=False, group='own:' + id), W.at(0, ny[0], 0))]; return c
soft = lambda: W.set(solid=False)
# ---------------------------------------------------------------- the pit
def polar(A, B, f, m, tint=None, solid=True, flip=False):
    """a skin over two directions: f(a, b) -> x, y, z arrays"""
    a, b = np.meshgrid(A, B, indexing='ij'); g = lambda a, b: np.stack(f(a, b), -1); X = g(a, b); e = 1e-2; N = np.cross(g(a, b + e) - g(a, b - e), g(a + e, b) - g(a - e, b)); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9; na, nb = a.shape; i, j = [q.ravel() for q in np.meshgrid(np.arange(na - 1), np.arange(nb - 1), indexing='ij')]; k = i * nb + j; t = np.r_[np.c_[k, k + 1, k + nb + 1], np.c_[k, k + nb + 1, k + nb]]
    if flip: t = t[:, ::-1]; N = -N
    v = X.reshape(-1, 3); c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); s = np.sign((c * N.reshape(-1, 3)[t[:, 0]]).sum(1).mean()); t = t if s > 0 else t[:, ::-1]
    da = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X[:, nb // 2], axis=0), axis=1))]; db = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X[na // 2], axis=0), axis=1))]; U = np.stack(np.meshgrid(da, db, indexing='ij'), -1).reshape(-1, 2); W.mesh(v, t, U, m, n=N.reshape(-1, 3), solid=solid, tint=None if tint is None else tint(v))
def wall_r(a, y):       # the wall steps back a little every few metres, where the moles changed their spades
    a, y = np.asarray(a, float), np.asarray(y, float); s = np.sin(np.radians(a)) * 60, np.cos(np.radians(a)) * 60; n = noise(np.stack([s[0], y * .5, s[1]], -1), .055); m = noise(np.stack([s[0], y, s[1]], -1), .19); q = (y - 6) / 13.; st = np.floor(q) + np.clip((q - np.floor(q)) * 7, 0, 1); up = np.clip((y - 98) / 24, 0, 1)
    return WALL + 2.6 * n + .8 * m + 1.1 * (st - 4) * .55 + 14 * up ** 1.7
def strata(v):
    y = v[:, 1] + 3.5 * noise(v * V(1, 0, 1), .035); C = np.array([rgb(h) for h in ('#7c4f43', '#a4684a', '#c98a55', '#d9a86a', '#b87a5c', '#8c6a72', '#c79a78', '#e0b987', '#b98a6a', '#d8b48c')]); q = np.clip((y + 46) / 17.5, 0, 8.999); i = q.astype(int); f = np.clip((q - i - .86) / .14, 0, 1)[:, None]; k = np.clip((v[:, 1] + 46) / 70, .34, 1)[:, None]; return (C[i] * (1 - f) + C[i + 1] * f) * (1 + .13 * noise(v, .4)[:, None]) * k
polar(np.arange(0, 361, 2.), np.r_[np.arange(DEEP, 98, 2.3), np.arange(98, BRIM + 1, 3.)], lambda a, y: (np.sin(np.radians(a)) * wall_r(a, y), y, np.cos(np.radians(a)) * wall_r(a, y)), ROCK, strata, flip=False)
def brim(a, r): x, z = np.sin(np.radians(a)) * r, np.cos(np.radians(a)) * r; r0 = wall_r(a, BRIM * np.ones_like(a)); q = np.maximum(r - r0, 0); return x, BRIM + 1.5 * np.sin(q * .2) * 0 + 5 * noise(np.stack([x, 0 * x, z], -1), .03) * np.clip(q / 8, 0, 1) + 26 * np.clip((q - 60) / 120, 0, 1) ** 1.4, z
def brim_(a, t): return brim(a, wall_r(a, BRIM * np.ones_like(a)) + t)
polar(np.arange(0, 361, 5.), np.array([0, 3, 7, 13, 21, 33, 50, 75, 110, 160, 230.]), brim_, EARTH, lambda v: rgb('#cfa27c') * (1 + .15 * noise(v, .1)[:, None]))
W.cyl((0, DEEP - 1, 0), 70, 1., M('soil', '#5a3a30', 4.), 48, bevel=0, solid=False)
# ---------------------------------------------------------------- the moles' street, a shelf in the wall
def street(a, r): x, z = np.sin(np.radians(a)) * r, np.cos(np.radians(a)) * r; q = np.clip((r - 55.5) / 6, 0, 1); e = np.maximum(np.clip((-11.5 - a) / 5, 0, 1), 0); return x, .10 * noise(np.stack([x, 0 * x, z], -1), .3) * np.clip((r - SR) / 2, 0, 1) * np.clip((S1 - 2 - a) / 3, 0, 1) + 2.2 * q ** 2 * np.clip((86 - a) / 8, 0, 1) + 5. * e ** 2, z
def dirt(v): r = np.hypot(v[:, 0], v[:, 2]); k = np.exp(-((r - 46.5 - 1.2 * np.sin(np.arctan2(v[:, 0], v[:, 2]) * 9)) / 3.4) ** 2)[:, None]; return (rgb('#b98662') * (1 - k) + rgb('#dcb288') * k) * (1 + .12 * noise(v, .5)[:, None])
polar(np.linspace(S0, SE, 66), np.linspace(SR, WALL + 4, 20), street, EARTH, dirt); under = lambda y: SR + .5 + 2.2 * np.sin(np.clip(-y / 14, 0, 1) * 2.4) * np.clip(-y / 5, 0, 1) + 9 * np.clip((-y - 14) / 32, 0, 1)
def cliff_(a, y): r = under(y) + (1.5 * noise(np.stack([np.sin(np.radians(a)) * 40, y, np.cos(np.radians(a)) * 40], -1), .14) - .5) * np.clip(-y / 2, 0, 1) - .5 * np.clip((y + 1.2) / 1.2, 0, 1); return np.sin(np.radians(a)) * r, y, np.cos(np.radians(a)) * r
polar(np.linspace(S0, SE, 53), np.r_[np.arange(DEEP, -3, 3.), -3, -1.6, -.6, 0.], cliff_, ROCK, strata, flip=False)
for a, sg in ((S0, 1), (SE, -1)): polar(np.linspace(0, 1, 9), np.r_[np.arange(DEEP, -3, 4.), -3., 0.], lambda t, y, a=a: tuple(np.stack([sin(rad(a)) * (under(y) - .5 + t * (WALL + 4 - under(y))), y, cos(rad(a)) * (under(y) - .5 + t * (WALL + 4 - under(y)))])), ROCK, strata, flip=sg > 0)
sy = lambda a, r: float(street(np.array(float(a)), np.array(float(r)))[1])
# the start is closed off: the end of a tunnel that has come down
for i in range(15): a = S0 + rnd.uniform(-.5, 4.5); r = 38 + i * 1.6; W.blob(P(a, r, rnd.uniform(-.4, .6)), (rnd.uniform(1.4, 2.4), rnd.uniform(1.6, 3.6), rnd.uniform(1.4, 2.4)), ROCK.but(tint=dim('#b98a68', rnd.uniform(.7, 1.))), seed=i, rough=.3)
wl = []
def fence(a0, r0, a1, r1, y0, y1): p, q = P(a0, r0), P(a1, r1); wl.append([p[0], p[2], q[0], q[2], y0, y1])
fence(S0 + 4, 34, S0 + 4, 62, -4, 22); [fence(a, 60, a + 6, 60, -4, 26) for a in range(int(S0), 82, 6)]
# ---------------------------------------------------------------- the moles: hills with round doors, lamps, a chimney of tins; doors high up in the wall
WARM = M('plain', '#ffb35e', 1, .95)
def door(h, r=1.05, lit=True):      # a round door that stands a little open, in the plane z = 0 looking along +z
    W.cyl((0, r, -.25), r + .22, .42, POST, 24, R=rot(x=90)); W.cyl((0, r, .08), r, .14, WARM if lit else DARK, 24, R=rot(x=90))
    with W.at(-r, 0, .22, -58): W.cyl((r, r, 0), r, .14, M('planks', h, 1.2, wear=.25), 24, R=rot(x=90), solid=True); W.dome((r * 1.75, r, .16), .09, .1, BRASS, 8); [W.box((r, r * .5 + r * k, .10), (r * 1.6, .11, .07), IRON, bevel=.02) for k in (0, .9)]
def window(x, y, z, r=.42): W.cyl((x, y, z - .06), r + .10, .16, POST, 16, R=rot(x=90)); W.cyl((x, y, z + .04), r, .10, WARM, 16, R=rot(x=90)); W.beam((x - r, y, z + .16), (x + r, y, z + .16), .05, .05, POST); W.beam((x, y - r, z + .16), (x, y + r, z + .16), .05, .05, POST)
def lantern(x, y, z, s=1.): W.dome((x, y, z), .17 * s, .24 * s, LAMP, 10); W.lathe((x, y + .20 * s, z), [(.26 * s, 0), (.05, .16 * s)], IRON, 10); W.cyl((x, y - .06, z), .13 * s, .08, IRON, 10)
W.kind('mush', lambda w: (w.lathe((0, 0, 0), [(.10, 0), (.07, .25), (.08, .42), (0, .42)], M('plain', '#e9dcc0', 1), 8), w.dome((0, .36, 0), .30, .22, M('plain', '#ffffff', 1), 12, lip=.02)), 60, 14, cast=False)
W.kind('stone', lambda w: w.blob((0, .30, 0), (.5, .36, .45), ROCK.but(scale=2.), seed=4, rough=.3, seg=10), 60, 14)
from surf_art import ATLAS
def card(k, h, w, a, bend=.1):
    _, u, v, x, b = ATLAS[k]; up, side = V(0, 1, 0), V(cos(a), 0, sin(a)); f = np.cross(side, up); Q, U_, T_ = [], [], []
    for j in range(3):
        for i in range(2): t = j / 2; Q.append(up * h * t + side * w * (i - .5) + f * bend * h * t * t); U_.append([u + x * (.004 + .992 * i), v + b * (.004 + .992 * t)]); T_.append(np.ones(3) * (.45 + .55 * t))
    old = W.flex; W.flex = .1; W.mesh(Q, [[0, 1, 3], [0, 3, 2], [2, 3, 5], [2, 5, 4]], U_, M('sprigs', '#ffffff', 1.), n=np.tile(V(0, 1, .1), (6, 1)), tint=np.array(T_), solid=False); W.flex = old
for k, q, h, w_, n in (('grass', 'tuft', .55, .6, 3), ('daisy', 'daisy', .46, .5, 3)): W.kind('t_' + k, lambda w, q=q, h=h, w_=w_, n=n: [card(q, h, w_, a) for a in np.linspace(0, pi, n, endpoint=False)][:1 if W.low else 9], 55, 12, cast=False, thin=True)
BUSY = [(*P(a, r)[::2], d) for a, r, d in ((-1, 51, 3.), (14.5, 38.2, 3.), (40, 51.6, 3.), (56, 39, 3.), (69, 53, 2.5), (52.8, 57.7, .8), (9.5, 50.5, 2.6), (33, 51, 2.6), (52, 50.6, 2.6), (5.6, 49.2, .9), (24, 50, .9), (31, 49, .9), (43.5, 49.4, .9), (57, 49.6, .9), (69, 47, .9), *((q, 38.6, .7) for q in (-4, 9, 21, 32, 43, 55, 67)))]
def room_(x, z, d=.75):       # does something small still fit here? Then it has its place
    if any(math.hypot(x - a, z - b) < d + e for a, b, e in BUSY): return False
    BUSY.append((x, z, d)); return True
def hill(a, r, h, R=4.4, t=0., word=None, n=0):
    y = sy(a, r) - .3
    with on(a, r, y, 180 + t):
        BUSY.append((*W.world(0, 0, -R * .35)[::2], R * 1.08)); BUSY.append((*W.world(0, 0, R * .42)[::2], 1.9))
        W.blob((0, 0, -R * .35), (R, R * 1.12, R * .9), M('soil', '#9a6c4e', 3.), seed=n * 3 + 1, rough=.10, seg=26); f = R * .42
        W.cyl((0, 1.3, f - 1.5), 1.62, 2.1, CLAY, 22, R=rot(x=90)); [W.box((0, -.12 + i * .02, f + 1.1 + i * .5), (2.0 - i * .2, .34, .5), ROCK.but(scale=2.4), bevel=.07) for i in range(2)]
        with soft():
            W.lathe((0, 1.3, f + .45), [(1.62, 0), (1.62, .22), (1.36, .30), (1.36, 0)], POST, 22, R=rot(x=90))
            with W.at(0, .24, f + .40): door(h)
            lantern(1.72, 2.35, f + .7); W.beam((1.72, 2.8, f - .2), (1.72, 2.8, f + .75), .07, .07, IRON); W.light(0, 1.6, f + 1.6, '#ffb765', 9., 15.)
            for sx, wy in ((-1, R * .62), (1, R * .74)):
                with W.at(sx * R * .42, wy, R * .20, sx * 26, ): window(0, 0, .12, .36); W.cyl((0, 0, -.7), .52, .74, CLAY, 14, R=rot(x=90), solid=True)
            W.cyl((-R * .35, R * .8, -R * .35), .24, 1.5, RUST, 10); W.lathe((-R * .35, R * .8 + 1.45, -R * .35), [(.42, 0), (.05, .30)], RUST, 10)
            for i in range(9): b = rnd.uniform(0, 2 * pi); d = rnd.uniform(.1, .8); W.put(('t_grass', 't_daisy', 't_grass')[i % 3], sin(b) * d * R * .8, R * 1.10 * math.sqrt(max(0, 1 - (d * .82) ** 2)) - .16, -R * .35 + cos(b) * d * R * .7, size=rnd.uniform(.8, 1.2), tint=dim('#b9c98a', .9))
            for i in range(5):
                b = rnd.choice((-1, 1)) * rnd.uniform(.75, 1.5); mx, mz = sin(b) * R * 1.3, -R * .35 + cos(b) * R * 1.3; w_ = W.world(mx, 0, mz)
                if room_(w_[0], w_[2], .4): W.put('mush', mx, sy(math.degrees(math.atan2(w_[0], w_[2])), math.hypot(w_[0], w_[2])) - y - .02, mz, size=rnd.uniform(.45, .95), tint=hue())
            if word: W.box((0, 3.05, f + .5), (3.3, .8, .12), WOOD, bevel=.04); signs.put(W, word, (0, 3.45, f + .58), .46, M('paintwood', '#ffe3a6', 1.5, .4), 0, .02, style='shop', room=2.8)
for i, (a, r, h, R, t, w) in enumerate(((-6, 57.5, '#d9654f', 4.3, -8, None), (4.5, 58.5, '#4f9a93', 4.7, 6, 'SOUP'), (15, 57.8, '#e2ae4a', 4.2, -6, None), (25.5, 58.6, '#6d8fc0', 4.8, 4, 'SPADES'), (36.5, 58., '#cf8197', 4.4, -4, None), (47.5, 58.4, '#84a560', 4.6, 8, None), (58, 58., '#a26bb0', 4.3, -8, 'BED'))): hill(a, r, h, R, t, w, i)
def nook(a, y, h, n=0):       # a door in the bare wall, a balcony of boards, a ladder down from it
    r = float(wall_r(a, y + 1)) - .7
    with on(a, r, y, 180), soft():
        W.cyl((0, 1.25, -1.2), 1.6, 1.5, CLAY, 20, R=rot(x=90))
        with W.at(0, .18, .32): door(h, 1.0)
        W.box((0, -.1, 1.4), (4.2, .16, 2.4), WOOD, bevel=.03); [W.beam((sx * 1.8, -.1, 2.4), (sx * 1.8, -1.9, -.2), .13, .13, POST) for sx in (-1, 1)]; [W.beam((x, 0, 2.5), (x, .95, 2.5), .08, .08, POST) for x in (-2, -.7, .7, 2)]; W.beam((-2.1, .95, 2.5), (2.1, .95, 2.5), .08, .08, WOOD); lantern(1.5, 2.1, .6); W.light(0, 1.6, 1.6, '#ffb765', 5., 11.)
        if n % 2: [W.beam((1.5 + d, -.1, 2.7), (1.5 + d, -7.5, 2.0), .07, .07, WOOD) for d in (0, .6)]; [W.beam((1.5, -.5 - i * .5, 2.66 - i * .05), (2.1, -.5 - i * .5, 2.66 - i * .05), .05, .05, WOOD) for i in range(14)]
        if n % 3 == 0: [W.box((-1.7 + i * .75, .55, 2.52), (.55, .72, .03), cl(hue()), bevel=0) for i in range(3)]
for i, (a, y) in enumerate(((-2, 13), (11, 18), (22, 12.5), (31, 22), (43, 14), (54, 20), (66, 12), (8, 33), (38, 35), (62, 38), (128, 9), (139, 24), (148, 4), (162, 30), (180, 27), (190, 8), (214, 24), (222, 44), (236, 20), (272, 28), (316, 44), (330, 38), (338, 66), (120, 40), (100, 26), (84, 38), (20, 62), (48, 78), (80, 86), (112, 72), (150, 58), (176, 66), (200, 84), (230, 78), (290, 82), (320, 88))): nook(a, y, HUES[i % 8], i)
# rails along the street with carts on them, two stalls, lamps on lines, spades, mushrooms
with soft():
    for r in (41.2, 42.4): W.pipe([P(a, r, sy(a, r) + .13) for a in np.arange(-9, 74, 2.)], .055, IRON, 6)
    for a in np.arange(-9, 74, 1.5):
        with on(a, 41.8, sy(a, 41.8) + .02): W.box((0, 0, 0), (.24, .08, 2.0), POST, bevel=.01)
def cart(a, load=None, h='#8a5a3c'):
    with on(a, 41.8, sy(a, 41.8) + .14):
        W.box((0, .38, 0), (2.1, .95, 1.4), M('planks', h, 1.4, wear=.3), bevel=.05)
        with soft():
            [W.cyl((x, .24, z - .06), .26, .12, IRON, 14, R=rot(x=90)) for x in (-.65, .65) for z in (-.62, .62)]; [W.box((x, .36, 0), (.10, 1.0, 1.46), IRON, bevel=.01) for x in (-.9, .9)]; load and load()
def soil_(): W.blob((0, 1.25, 0), (.95, .55, .6), M('soil', '#7a5240', 2.), seed=5, rough=.2)
cart(2, soil_); cart(30, lambda: [W.cyl((x, 1.3, z), .28, .5, paint(hue()), 10) for x in (-.5, .1, .6) for z in (-.3, .3)]); cart(63, soil_, '#6d8fc0')
def stall(a, r, t, h, f):
    with on(a, r, sy(a, r), 180 + t):
        W.box((0, 0, 0), (3.2, 1.0, 1.1), WOOD, bevel=.04)
        with soft(): [W.beam((x, 0, z), (x, 2.7 + .3 * (z < 0), z), .10, .10, POST) for x in (-1.6, 1.6) for z in (-.9, .7)]; [W.box((-1.5 + i * .6, 2.75, -.1), (.59, .07, 2.3), cl(h if i % 2 else '#efe3c8'), R=rot(x=-9), bevel=.01) for i in range(6)]; [f(-1.1 + i * .55) for i in range(5)]; lantern(1.3, 2.1, .5); W.light(0, 2.2, .9, '#ffc070', 6., 11.)
stall(9.5, 50.5, 4, '#d9654f', lambda x: W.lathe((x, 1.02, 0), [(.16, 0), (.24, .12), (.24, .16), (.2, .14), (0, .10)], paint(hue(), .1), 12)); stall(33, 51, -6, '#4f9a93', lambda x: lantern(x, 1.1, 0, .9)); stall(52, 50.6, 5, '#e2ae4a', lambda x: W.blob((x, 1.14, 0), (.2, .15, .2), M('plain', hue(), 1), seed=int(x * 9) % 7, rough=.1, seg=8))
def string(p, q, sag=1.2, n=9, wash=False):
    p, q = V(*p), V(*q); T = np.linspace(0, 1, 15); aw = math.degrees(math.atan2(q[0] - p[0], q[2] - p[2])) + 90
    with soft():
        W.pipe([p + (q - p) * t - V(0, sag * 4 * t * (1 - t), 0) for t in T], .025, DARK, 5)
        for i in range(1, n):
            t = i / n; c = p + (q - p) * t - V(0, sag * 4 * t * (1 - t), 0)
            if wash: s, k = rnd.uniform(.5, 1.), rnd.uniform(.7, 1.2); W.box((c[0], c[1] - k, c[2]), (s, k, .03), cl(hue()), R=yaw(aw) @ rot(x=rnd.uniform(-8, 8)), bevel=0)
            else: W.dome((c[0], c[1] - .2, c[2]), .12, .14, M('plain', ['#ffcf7a', '#ff9f6a', '#ffe6b0'][i % 3], 1, 1.), 8)
def pole(a, r, h=6.):
    y = sy(a, r); W.cyl(P(a, r, y - .2), .13, h + .2, POST, 9, solid=False); return P(a, r, y + h)
for i, a in enumerate((-4, 9, 21, 32, 43, 55, 67)): p = pole(a, 38.6, 5.6 + i % 2 * .5); string(p, P(a + (4 if i % 2 else -4), 61.5, 8.4), wash=i % 3 == 1, n=11); q = P(a, 48., 5.2); W.light(*q, '#ffc98a', 7., 15.)
def lamp(a, r):      # where somebody stands and talks
    x, y, z = P(a, r, sy(a, r)); W.cyl((x, y - .2, z), .09, 3.3, POST, 9)
    with soft(): W.box((x, y - .1, z), (.5, .3, .5), ROCK, bevel=.06); lantern(x, y + 3.2, z, 1.7); W.light(x, y + 3., z, '#ffc98a', 9., 11.)
[lamp(*q) for q in ((5.6, 49.2), (24, 50.), (31, 49.), (43.5, 49.4), (57, 49.6), (69, 47.))]
for _ in range(300):
    a, r = rnd.uniform(S0 + 5, S1 - 4), rnd.choice([rnd.uniform(36.8, 39.6), rnd.uniform(53, 59.5)], p=[.45, .55]); k = ('t_grass', 't_daisy', 't_grass', 'stone', 'mush')[rnd.randint(5)]; q = P(a, r, sy(a, r) - .04)
    if k[0] == 't' or room_(q[0], q[2]): W.put(k, *q, rnd.uniform(0, 360), size=rnd.uniform(.5, 1.2), tint=dim('#c6c58e', rnd.uniform(.7, 1.)))
def spade(a, r, h):
    with on(a, r, sy(a, r), rnd.uniform(0, 360)), soft(): W.beam((0, .3, 0), (0, 1.5, .25), .07, .07, WOOD); W.box((0, 1.5, .25), (.4, .07, .07), WOOD, bevel=.02); W.box((0, -.15, -.05), (.36, .55, .05), paint(h), bevel=.02)
[spade(*q) for q in ((-1, 54, '#d9654f'), (20, 53.6, '#4f9a93'), (21, 53.9, '#e2ae4a'), (42, 53.6, '#6d8fc0'))]
# ---------------------------------------------------------------- white floors that somebody has bolted on to the pit
def strut(a, r, y, w=.55, m=WHITE2, dy=9.): W.beam(P(a, r, y), P(a, float(wall_r(a, y - dy)) + .8, y - dy), w, w, m, solid=False); W.beam(P(a, r, y - .1), P(a, float(wall_r(a, y)) + .8, y - .1), w, w, m, solid=False)
def ledge(L, white=True, h=.5):
    a, r, y, w = L; c = P(a, r, y - h); W.cyl(c, w, h, WHITE if white else WOOD, 30, bevel=.07)
    with soft(): W.lathe((c[0], y - .16, c[2]), [(w + .02, 0), (w + .02, .11)], ROSE if white else LAMP, 30); W.cyl((c[0], y - h - .5, c[2]), w * .7, .5, WHITE2 if white else POST, 20)
    da = math.degrees(w * .6 / r); [strut(a + d, r, y - .8, .4 if white else .32, WHITE2 if white else POST) for d in (-da, da)]
[ledge(L, w) for L, w in ((L1, False), (L2, True), (L3, False), (L4, True), (L5, True))]
def deck(D, tint='#c9c6cc'):
    a, r, y, w = D; x, _, z = P(a, r); W.cyl((x, y - 1.2, z), w, 1.2, WHITE.but(tint=tint), 56, bevel=.12)
    with soft():
        W.lathe((x, y - .42, z), [(w + .03, 0), (w + .03, .24)], ROSE, 56); W.cyl((x, y - 2.6, z), w * .62, 1.4, WHITE2, 32); W.lathe((x, y, z), [(w - .9, 0), (w - .9, .012), (w - 1.25, .012), (w - 1.25, 0)], PINK, 56); [W.beam((x, y - 2.2, z), (x + sin(b) * (w - .6), y - 1.2, z + cos(b) * (w - .6)), .5, .5, WHITE2) for b in np.linspace(0, 2 * pi, 12, endpoint=False)]
    [strut(a + d, r + 2, y - 1.8, .9, WHITE2, 15) for d in (-14, -5, 5, 14)]
deck(DOCK); W.blob(P(112.6, 60.3, 1.8), (3.2, 4.2, 2.4), ROCK, seed=71, rough=.12, seg=18); deck(SHOP, '#7c8794')
# the way over from the street, under an arch in white and pink
with on(S1 + 1.6, WAY, 0, 90): W.box((0, -.9, 0), (6.4, .95, 9.), WOOD, bevel=.05, R=rot(x=-6)); W.box((0, -.5, -3.6), (6.4, .62, 4.), WOOD, bevel=.05)
with on(S1 - 3.5, WAY, 0, -90):
    [W.box((x, -.3, 0), (1.5, 8.2, 1.5), WHITE, bevel=.2) for x in (-5.2, 5.2)]
    W.box((0, 7.0, 0), (13.4, 2.6, 1.7), WHITE, bevel=.3)
    with soft(): W.box((0, 6.7, 0), (13.6, .34, 1.9), PINK, bevel=.06); signs.put(W, 'TWICE WORKS', (0, 8.35, .92), 1.25, M('paintwood', '#e0487e', 2., .5), 0, .10, style='shop', room=11.); [W.box((x, 2 + i * 1.6, 0), (1.56, .24, 1.56), PINK, bevel=.03) for x in (-5.2, 5.2) for i in range(2)]; [W.dome((x, 9.55, 0), .34, .34, ROSE, 12) for x in (-5.8, 5.8)]
# ---------------------------------------------------------------- old things and what they look like when the tower has done with them
def fridge(w, h, s=1.): m = paint(h); w.box((0, 0, 0), (1.5 * s, 2.7 * s, 1.35 * s), m, bevel=.12); w.box((0, 1.75 * s, .68 * s), (1.42 * s, .03, .03), DARK, bevel=0); [w.box((.55 * s, y * s, .72 * s), (.07, .5 * s, .09), STEEL, bevel=.01) for y in (1.95, .95)]
def telly(w, h): m = paint(h, .3); w.box((0, .3, 0), (1.7, 1.25, 1.1), m, bevel=.13); w.box((-.2, .5, .53), (1.1, .85, .06), M('plain', '#3d5a66', 1), bevel=.02); [w.cyl((.6, y, .55), .09, .06, STEEL, 10, R=rot(x=90)) for y in (.75, 1.1)]; [w.beam((0, 1.5, 0), (s * .55, 2.3, 0), .035, .035, STEEL) for s in (-1, 1)]
def washer(w, h): m = paint(h, .3); w.box((0, 0, 0), (1.5, 1.5, 1.3), m, bevel=.1); w.lathe((0, .72, .66), [(.30, 0), (.52, 0), (.54, .06), (.46, .12), (.42, .06), (0, .1)], STEEL, 20, R=rot(x=90)); w.box((0, 1.22, .66), (1.3, .2, .03), DARK, bevel=0)
def drum(w, h): m = paint(h, .6); w.cyl((0, 0, 0), .62, 1.7, m, 16, bevel=.05); [w.lathe((0, y, 0), [(.62, -.05), (.67, 0), (.62, .05)], m, 16) for y in (.55, 1.12)]
def chair(w, h): m = cl(h); w.box((0, .25, 0), (1.5, .5, 1.2), m, bevel=.1); w.box((0, .6, -.48), (1.5, 1.1, .36), m, bevel=.12); [w.box((s * .72, .4, .05), (.3, .66, 1.2), m, bevel=.1) for s in (-1, 1)]
def clock(w, h): m = paint(h, .3); w.box((0, 0, 0), (.95, 2.6, .7), m, bevel=.07); w.cyl((0, 2.1, .33), .36, .08, M('plain', '#f3ecd8', 1), 18, R=rot(x=90)); w.box((0, 2.6, 0), (1.15, .18, .85), m, bevel=.05)
THINGS = [fridge, telly, washer, drum, chair, clock]; NEW = '#f4f2ef'
def thing(x, y, z, a, f=None, h=None, solid=True):
    with W.at(x, y, z, a), W.set(solid=solid): (f or THINGS[rnd.randint(len(THINGS))])(W, h or hue())
def belt(id, a, r, y, l, w, run, v, along=90, stripe='#8a8f98'):
    """a floor that runs. Its slats are a piece of their own that goes round by one slat again and again. run: which way, seen from the way he goes"""
    c = P(a, r, y); t = a + along; go = t + run; E_('belt', *c, id=id, size=[w, .5, l], yaw=t, run=go, v=v); side = run % 180 == 90; L_, w_ = (w, l) if side else (l, w)
    with W.at(c[0], y, c[2], go), soft():
        W.box((0, -.62, 0), (w_ + .5, .52, L_ + .3), DARK, bevel=.05); [W.box((sx * (w_ / 2 + .18), -.6, 0), (.3, .66, L_ + .5), WHITE, bevel=.05, solid=True) for sx in (-1, 1)]; [W.cyl((-w_ / 2, -.28, sz * L_ / 2), .26, w_, STEEL, 14, R=rot(z=-90)) for sz in (-1, 1)]; [W.box((sx * (w_ / 2 + .18), .07, k), (.3, .012, .5), PINK, bevel=0) for sx in (-1, 1) for k in np.arange(-L_ / 2 + .5, L_ / 2, 1.)]
    n = int(L_)
    with own(id): [W.box((0, -.075, k - n / 2), (w_ - .1, .08, .44), M('panel', stripe, 2.), bevel=.02) for k in range(n)]; [W.mesh([(-.5, .012, k - .3), (.5, .012, k - .3), (0, .012, k + .3)], [[0, 2, 1]], [[0, 0], [1, 0], [.5, 1]], M('plain', '#f6c2d4', 1), n=np.tile(V(0, 1, 0), (3, 1))) for k in np.arange(-n / 2 + .0, n / 2 - .5, 1.)]
# the first hall: where everything arrives. Two belts across, things of all colours, low counters to hide behind
belt('b0', DOCK[0] - 7, WAY + 6.8, DOCK[2] + .5, 13., 3.4, 0, 2.6); belt('b1', DOCK[0] + 3, WAY - 7.5, DOCK[2] + .5, 13., 3.4, 180, 2.6)
def spot(D, x, z): a, r, y, w = D; q = yaw(a + 90) @ V(x, 0, z); c = P(a, r); return c[0] + q[0], y, c[2] + q[2]         # x: to his left (towards the wall is -x), z: the way he goes
def counter(D, x, z, t, w=3.):
    p = spot(D, x, z)
    with W.at(*p, D[0] + 90 + t): W.box((0, 0, 0), (w, 1.05, .8), WHITE, bevel=.12); W.box((0, .74, 0), (w + .04, .14, .84), PINK, bevel=.03, solid=False); W.box((0, 1.05, 0), (w * .5, .5, .5), WHITE2, bevel=.08); W.box((0, 1.12, .24), (w * .4, .34, .05), CYAN, bevel=.01, solid=False)
[counter(DOCK, *q) for q in ((-1, -5, 10), (5, 3, -30), (-5, 5, 24), (1, 9.4, 0))]
for i, (x, z, t, f) in enumerate(((13, -4, -80, fridge), (12.6, -1.6, -96, telly), (13.4, 2.4, -70, chair), (-13.2, -3, 90, washer), (-13, 0, 80, drum), (-12.6, 3.4, 110, clock), (9.6, 10.6, 200, washer), (-9.8, 10.2, 160, fridge), (-8.6, -10.8, 40, telly))): thing(*spot(DOCK, x, z), DOCK[0] + 90 + t, f, HUES[i % 8])
def mast(D, x, z, h=7.):        # a white lamp post with a pink lamp
    p = spot(D, x, z); W.cyl(p, .22, h, WHITE, 12)
    with soft(): W.dome((p[0], p[1] + h, p[2]), .42, .5, ROSE, 14); W.cyl((p[0], p[1] + h - .1, p[2]), .5, .12, PINK, 14); W.light(p[0], p[1] + h + .4, p[2], '#ff9ac0', 3., 11.)
[mast(DOCK, *q) for q in ((11.6, -11, 6), (-11.6, 11, 6), (11.6, 11, 6))]
# the second: where they are painted over. Vats, spray arms, half a row still coloured and half already white
def vat(D, x, z):
    p = spot(D, x, z); W.cyl(p, 1.7, 1.9, WHITE, 26, bevel=.12)
    with soft(): W.cyl((p[0], p[1] + 1.86, p[2]), 1.5, .08, M('plain', '#ffffff', 1, .12), 26); W.lathe((p[0], p[1] + 1.2, p[2]), [(1.72, 0), (1.72, .26)], PINK, 26); [W.lathe((p[0] + sin(b) * 1.7, p[1] + 1.9 - q, p[2] + cos(b) * 1.7), [(.0, 0), (.09, .05), (.06, q), (0, q)], M('plain', '#ffffff', 1), 8) for b, q in ((.3, .8), (1.1, .5), (2.5, 1.0), (4.2, .7), (5.1, .4))]
[vat(SHOP, *q) for q in ((-4.6, -3), (5.4, 4.6))]; [counter(SHOP, *q) for q in ((4.4, -5.6, 26), (-4, 7.4, -20))]; [mast(SHOP, *q) for q in ((-11.6, -11, 6), (11.6, -11, 6), (-11.6, 11, 6))]
belt('b2', SHOP[0], WAY + 9.4, SHOP[2] + .5, 16., 3.2, 0, 2.2)
for i, (x, z, t, f) in enumerate(((13.4, -3.6, -84, fridge), (13.2, -1, -98, washer), (13.4, 1.6, -80, clock), (12.8, 4.2, -100, telly), (9.4, 11., 210, chair), (-9, 11.4, 150, drum))): thing(*spot(SHOP, x, z), SHOP[0] + 90 + t, f, HUES[(i * 3) % 8] if i < 2 else NEW)
def pool(D, x, z, r, h):
    p = spot(D, x, z); q = np.random.RandomState(int(abs(x * 7 + z))); b = np.linspace(0, 2 * pi, 20, endpoint=False); R_ = r * (1 + .22 * np.sin(b * 3 + q.uniform(0, 6)) + .1 * np.sin(b * 5)); W.mesh(np.c_[p[0] + np.sin(b) * R_, np.full(20, p[1] + .014), p[2] + np.cos(b) * R_], [[0, j, j + 1] for j in range(1, 19)], np.c_[np.sin(b), np.cos(b)], M('plain', h, 1), n=np.tile(V(0, 1, 0), (20, 1)), solid=False)
[pool(SHOP, *q) for q in ((-2, 1, 1.7, '#ffffff'), (7.4, 1.4, 1.1, '#ffffff'), (1.5, -8, 1.3, '#f6bcd0'), (-7.4, 3.4, 1.2, '#ffffff'), (2.4, 9.5, 1., '#f6bcd0'))]
# ---------------------------------------------------------------- ropes. A wheel on an arm out of the wall over every hook, and what hangs on it are pieces of their own
WHEELS = {}
def arm(a, r, y, m=None, dy=5.): m = m or WHITE2; R1 = float(wall_r(a, y + 1)) + 1; W.beam(P(a, r - 1.4, y + 1.1), P(a, R1, y + 1.1), .6, .7, m); W.beam(P(a, r + 2, y + .9), P(a, R1, y - dy), .4, .4, m); W.box(P(a, r, y - .1), (.5, 1.3, .9), DARK, a=a, bevel=.06, solid=False)
def pulley(id, a, r, y, R=1.1): WHEELS[id] = [*P(a, r, y), a, R]        # turned by src/places/twice.js
with own('wheel'):
    for sz in (-.2, .2): W.lathe((0, 0, sz - .05), [(.95, 0), (1.12, 0), (1.12, .1), (.95, .1), (.95, 0)], BRASS, 28, R=rot(x=90))
    W.cyl((0, 0, -.2), .92, .4, WOOD, 28, R=rot(x=90)); W.cyl((0, 0, -.34), .22, .68, IRON, 14, R=rot(x=90)); [W.beam((0, 0, z), (sin(b) * .98, cos(b) * .98, z), .14, .07, BRASS) for b in np.linspace(0, 2 * pi, 5, endpoint=False) for z in (-.24, .24)]
for k in ('hook', 'hookB'):       # an iron hook, and the pale one of the tower
    with own(k): W.beam((0, 1.1, 0), (0, 2.2, 0), .10, .10, DARK); W.box((0, .62, 0), (.74, .85, .56), paint('#e0523c', .4) if k == 'hook' else WHITE, bevel=.1); W.box((0, .92, 0), (.78, .16, .60), BRASS if k == 'hook' else PINK, bevel=.03); W.dome((0, 1.45, 0), .16, .16, LAMP if k == 'hook' else ROSE, 10); W.pipe([(0, .62, 0), (0, .3, 0), (.20, .05, 0), (.10, -.18, 0), (-.16, -.12, 0), (-.2, .06, 0)], .07, STEEL, 7)
with own('rope'): W.beam((0, 0, 0), (0, 1., 0), .10, .10, DARK)
def line_(a0, r0, a1, r1, y): n = max(2, int(abs(a1 - a0) / 4)); W.pipe([P(a0 + (a1 - a0) * t, r0 + (r1 - r0) * t, y + 1.1) for t in np.linspace(0, 1, n + 1)], .05, DARK, 5, solid=False)
ang = lambda p: (math.degrees(math.atan2(p[0], p[2])) % 360, math.hypot(p[0], p[2]))
def tie(id, p, y, m=None): a, r = ang(p); arm(a, r, y, m); pulley(id, a, r, y)
def rope(id, q, y, yb=None): yb = yb or y; E_('rope', *q['p'], **{k: v for k, v in q.items() if k != 'p'}, id=id); tie(id, q['p'], y); tie(id + '2', q['q'], yb); (a0, r0), (a1, r1) = ang(q['p']), ang(q['q']); line_(a0, r0, a1, r1, y)
rope('ra', ROPE_A, 23.); rope('rb', ROPE_B, 41.)
with own('ram'): W.box((0, -.5, 0), (4.8, .5, 4.8), WOOD, bevel=.05); [W.box((sx * 2.36, -.56, 0), (.18, .62, 4.9), RUST, bevel=.03) for sx in (-1, 1)]; [W.box((0, -.56, sz * 2.36), (4.9, .62, .18), RUST, bevel=.03) for sz in (-1, 1)]; [W.beam((sx * 2.3, 0, sz * 2.3), (0, 6.4, 0), .07, .07, DARK) for sx in (-1, 1) for sz in (-1, 1)]; W.box((0, 6.2, 0), (.6, .5, .5), BRASS, bevel=.06); W.lathe((0, -.2, 0), [(2.45, 0), (2.45, .02)], LAMP, 4)
# the hoarding across the way: a shutter in the middle of it
def hoarding():
    with on(GA, WAY, 0, 90):       # +z the way he goes, +x towards the tower's side
        x0, x1, y0, y1 = -(WALL + 2 - WAY), 17., -8., 40.; T = .9; hw = GW / 2
        for a, b, c, d in ((x0, -hw, y0, y1), (hw, x1, y0, y1), (-hw, hw, y0, GY), (-hw, hw, GY + GH, y1)): W.box(((a + b) / 2, c, 0), (b - a, d - c, T), WHITE, bevel=.02)
        with soft():
            for sz in (-1, 1):
                z = sz * (T / 2 + .06); W.box(((x0 + x1) / 2, y1 - .8, z), (x1 - x0, .8, .12), PINK, bevel=.02); W.box((x1 - .4, y0, z), (.8, y1 - y0, .12), PINK, bevel=.02)
                for i in range(int(GH / .8)): [W.box((sx * (hw + .3), GY + i * .8 + .4 * (sx > 0), z), (.6, .4, .1), M('paintwood', '#e6b657', 2., wear=.2), bevel=0) for sx in (-1, 1)]
                [W.box((0, y - .25, z), (GW + 1.2, .5, .1), M('paintwood', '#3d434d', 2.), bevel=0) for y in (GY - .2, GY + GH + .4)]
            signs.put(W, 'GOOD AS NEW', (1.2, 30.5, -T / 2 - .06), 4.4, M('paintwood', '#e0487e', 3., .35), 180, .18, style='shop', room=28.)
            W.cyl((-1, 5, -T / 2 - .2), 4.6, .2, PINK, 36, R=rot(x=90)); W.cyl((-1, 5, -T / 2 - .3), 3.9, .2, WHITE, 36, R=rot(x=90)); W.box((-1, 3.6, -T / 2 - .4), (1.9, 2.6, .2), M('plain', '#e0487e', 1, .2), bevel=.1); W.cyl((-1, 6.6, -T / 2 - .4), .75, .2, M('plain', '#e0487e', 1, .2), 20, R=rot(x=90))
            [W.beam((x, y1 + .2, 0), (x, y1 + 1.8, -1.4), .1, .1, DARK) for x in (-10, -3, 4, 11)]; [W.dome((x, y1 + 1.6, -1.5), .35, .3, LAMP, 10) for x in (-10, -3, 4, 11)]
        [W.beam((x, y0, 0), (x * 1.0, y0 - 14, 9), .8, .8, WHITE2, solid=False) for x in (-11, 11)]
hoarding()
with own('rbm'): [W.box((0, -GH + i * GH / 6 + .02, 0), (.42, GH / 6 - .04, GW), WHITE2 if i % 2 else PINK, bevel=.05) for i in range(6)]; [W.box((sx * .24, -GH / 2 - 1., 0), (.08, 2., 2.), M('plain', '#ffffff', 1), bevel=.02) for sx in (-1, 1)]; W.beam((0, 0, 0), (0, 2., 0), .2, .2, DARK)
# two hooks on one rope
def pair(id, y, m=None): p, q, sink, up = PAIRS[id]; E_('pair', *p, id=id, q=q, sink=sink, up=up); (a0, r0), (a1, r1) = ang(p), ang(q); tie(id + 'a', p, y, m) if id != 'p3' else pulley(id + 'a', a0, r0, y); tie(id + 'b', q, y, m) if id != 'p3' else pulley(id + 'b', a1, r1, y); line_(a0, r0, a1, r1, y)
pair('p1', 38.); pair('p2', 50.); pair('p3', 109.)
def cork(id, y): p, up = CORKS[id]; E_('cork', *p, id=id, up=up); a, r = ang(p); arm(a, r, y); pulley(id, a, r, y)
cork('c1', 69.); cork('c2', 99.)
for id in CORKS:        # what pulls so hard on the other end: an iron weight behind a latch
    with own('w' + id): W.cyl((0, -2.6, 0), 1.25, 2.4, IRON, 24, r2=1.05, bevel=.12); W.lathe((0, -.2, 0), [(.5, 0), (.34, .2), (.34, .3), (0, .3)], IRON, 18); W.pipe([(-.3, 0, 0), (-.4, .5, 0), (0, .85, 0), (.4, .5, 0), (.3, 0, 0)], .11, IRON, 8); W.lathe((0, -1.9, 0), [(1.24, 0), (1.21, .3)], M('plain', '#e0487e', 1, .2), 24)
# p3 hangs from a boom on the roof
for k, (a, r) in (('p3a', ang(PAIRS['p3'][0])), ('p3b', ang(PAIRS['p3'][1]))): W.beam(P(a, 20.5, 94.), P(a, 21.5, 111.), .7, .7, WHITE); W.beam(P(a, 20., 110.2), P(a, r + 1.4, 110.2), .6, .8, WHITE, solid=False); W.beam(P(a, 21., 101.), P(a, r - 3, 110.), .4, .4, PINK, solid=False)
# ---------------------------------------------------------------- belts under stamps, over nothing
for i, (id, a, run, v) in enumerate(BELTS):
    y = SHOP[2]; belt(id, a, WAY, y + .02, 8., 4.6, run, v); E_('stamp', *P(a, WAY, y + .02), id='s' + id, r=2.0, up=STAMP_UP, T=3.1, ph=round(.37 * i, 2), yaw=a)
    strut(a, WAY + 1, y - 1.2, .5)
    with on(a, WAY, y, 90): [W.box((sx * 3.3, -2., 0), (.8, 16.5, 1.1), WHITE, bevel=.1) for sx in (-1, 1)]; W.box((0, 13.6, 0), (8.2, 1.6, 1.8), WHITE, bevel=.2); W.box((0, 13.4, 0), (8.3, .3, 1.9), PINK, bevel=.04, solid=False); W.dome((-3.3, 15.2, 0), .35, .35, ROSE, 10, solid=False); W.dome((3.3, 15.2, 0), .35, .35, ROSE, 10, solid=False)
    with own('s' + id): W.box((0, 0, 0), (3.4, .5, 3.4), M('plain', '#e0487e', 1, .1), bevel=.08); W.box((0, .5, 0), (3.5, 2.4, 3.5), WHITE, bevel=.2); W.cyl((0, 2.9, 0), .55, 9., STEEL, 16); W.box((0, 1.4, 0), (3.6, .3, 3.6), PINK, bevel=.05)
for a in (306.8, 320., 333., 345.7):        # what one can stand on between them
    with on(a, WAY, SHOP[2] - .5, 90): W.box((0, 0, 0), (4.6, .5, 2.7 if a not in (306.8, 345.7) else 2.4), WHITE, bevel=.06)
    strut(a, WAY, SHOP[2] - .8, .4)
# ---------------------------------------------------------------- the big chain round the tower
ry = lambda a, o=8.6: RING['y'] + o - RING['tilt'] * cos(rad(a - RING['at'])); E_('ring', 0, RING['y'], 0, id='ring', **{k: RING[k] for k in ('r', 'tilt', 'at', 'n', 'T')})
with soft():
    for d in (-.7, .7): W.pipe([P(a, RING['r'] + d, ry(a)) for a in np.arange(0, 361, 6.)], .16, PINK, 7, ends=False)
    W.pipe([P(a, RING['r'], ry(a, 9.1)) for a in np.arange(0, 361, 6.)], .24, WHITE2, 7, ends=False)
    for a in np.arange(7, 360, 24.): W.beam(P(a, 17., ry(a, 9.1)), P(a, RING['r'], ry(a, 9.1)), .4, .5, WHITE); W.beam(P(a, 17.4, ry(a, 4.)), P(a, RING['r'] - 7, ry(a, 9.)), .3, .3, WHITE2)
with own('chair'): W.box((0, 8.2, 0), (1.1, .5, 2.0), WHITE, bevel=.08); [W.cyl((x, 8.75, z - .08), .2, .16, DARK, 12, R=rot(x=90)) for x in (-.4, .4) for z in (-.7, .7)]; W.beam((0, 1.9, 0), (0, 8.3, 0), .10, .10, DARK)
# ---------------------------------------------------------------- the tower. What it is made of are old things; what one sees is a white skin (own:skin), as long as it lasts
TR = 17.; PATCH = np.random.RandomState(9)
prof = [(27., DEEP), (27., DEEP + 7), (22, DEEP + 14), (TR + .8, DEEP + 22)] + [(TR, y) for y in np.arange(-20, 80, 6.)] + [(TR, 80), (TR + 1.5, 84), (ROOF[3] - .8, 91.5), (ROOF[3], 92.6), (ROOF[3], 93.86)]
W.lathe((0, 0, 0), prof, M('panel', '#8f8a86', 4.), 40, solid=True)
with soft():
    for y in np.arange(-22, 79, 5.):       # doors, lids, shutters and bricks, nailed on
        n = 15
        for i in range(n):
            a = (i + (y // 5) % 2 * .5) * 360 / n + PATCH.uniform(-1, 1); w = 2 * pi * TR / n * PATCH.uniform(.86, 1.02); k = PATCH.randint(5); m = (paint(HUES[PATCH.randint(8)], .5), BRICK, M('planks', HUES[PATCH.randint(8)], 1.8, wear=.3), paint(HUES[PATCH.randint(8)], .3), RUST)[k]
            with on(a, TR - .22, y): W.box((0, 0, 0), (w, 4.9, .55), m, bevel=.08); (window(0, 2.6, .34, .8) if PATCH.rand() < .22 else W.box((w * .32, 2.2, .3), (.12, .9, .14), STEEL, bevel=.02) if k in (0, 3) else None)
    [W.lathe((0, y, 0), [(TR + .55, 0), (TR + .75, .2), (TR + .75, .7), (TR + .55, .9)], M('panel', '#d9654f', 4., wear=.4), 40) for y in (-1, 29, 59)]
with own('skin'):       # its foot at 0, a metre high: scaled to what is left of it
    W.lathe((0, 0, 0), [(TR + .95, 0), (TR + .95, 1.)], WHITE.but(scale=40.), 48); W.disc((0, 1., 0), TR + .95, WHITE, 40, R=rot(x=180))
with own('band'): W.lathe((0, 0, 0), [(TR + 1.0, 0), (TR + 1.3, .15), (TR + 1.3, 1.35), (TR + 1.0, 1.5)], PINK, 48); [W.box(P(b, TR + 1.3, .45), (.5, .5, .12), ROSE, a=b, bevel=.03) for b in np.arange(0, 360, 20)]
with own('row'): [(W.box(P(b, TR + .95, 0), (2.2, 3., .2), DARK, a=b, bevel=.05), W.box(P(b, TR + 1.0, .15), (1.9, 2.7, .22), CYAN.but(glow=.55), a=b, bevel=.03)) for b in np.arange(0, 360, 30)]
with own('water'): W.lathe((0, 0, 0), [(TR + 1.1, 0), (TR + 1.6, .2), (TR + 1.5, .7), (TR + 1.1, 1.)], M('plain', '#a8e8f4', 1, .35), 48)
# the furnace at its foot
with soft():
    for b in np.arange(0, 360, 30.):
        with on(b, 26.6, DEEP + .5): W.box((0, 0, 0), (6.4, 5.6, 1.4), IRON, bevel=.2); W.box((0, .7, .55), (4.8, 3.9, .4), HOT, bevel=.1); [W.beam((x, .6, .95), (x, 4.7, .95), .22, .22, IRON) for x in (-1.6, 0, 1.6)]
        W.light(*P(b, 34., DEEP + 5), '#ff7a30', 26., 46.)
    [W.pipe([P(a, 26, DEEP + 4), P(a, 40, DEEP + 3), P(a, 52, DEEP + 6), P(a, 60, DEEP + 16), P(a, 61, 40), P(a, 67, 44)], 1.3, m, 12) for a, m in ((112, WHITE2), (270, PINK), (318, WHITE2))]
    W.lathe(P(CHIM, WALL - .5, DEEP), [(7., 0), (6., 20), (5.4, 100), (4.8, 184), (5.6, 186), (5.6, 190), (4.2, 190), (4.2, 180)], BRICK, 26); [W.lathe(P(CHIM, WALL - .5, y), [(6.1, 0), (6.1, 2.6)], WHITE, 26) for y in (8, 50, 92, 120)]; W.pipe([P(CHIM, 26, DEEP + 5), P(CHIM, WALL - 4, DEEP + 5)], 3., IRON, 14)
# chutes: what the moles have, going in at the top
def chute(a0, y0, a1, y1):
    p, q = V(*P(a0, WALL + 1, y0)), V(*P(a1, TR, y1)); d = q - p; L = np.linalg.norm(d); d /= L
    with soft():
        W.beam(p, q, 3.6, .3, WHITE2); s = np.cross(V(0, 1, 0), d); s /= np.linalg.norm(s); [W.beam(p + s * k * 1.8 + V(0, .5, 0), q + s * k * 1.8 + V(0, .5, 0), .25, 1.3, WHITE) for k in (-1, 1)]; [W.beam(p + s * k * 1.95 + V(0, .7, 0), q + s * k * 1.95 + V(0, .7, 0), .1, .3, PINK) for k in (-1, 1)]
        for t in np.linspace(.06, .9, 8): c = p + d * L * t; thing(c[0], c[1] + .15, c[2], rnd.uniform(0, 360), solid=False)
chute(18, 46, 14, 38); chute(120, 62, 128, 52); chute(275, 26, 268, 16)
# ---------------------------------------------------------------- the roof: a round floor, three posts with a wheel over the middle, a hatch, the tank
RY, RR = ROOF[2], ROOF[3]
W.cyl((0, RY - .5, 0), RR, .5, FLOOR, 64, bevel=.10)      # not white: the sun stands on it, and what is white must show
with soft():
    W.lathe((0, RY - .36, 0), [(RR + .03, 0), (RR + .03, .2)], ROSE, 64); [W.lathe((0, RY, 0), [(r + .22, 0), (r + .22, .012), (r - .22, .012), (r - .22, 0)], PINK, 64) for r in (RR - 1.2, 11., 7.2)]
    for i in range(24):
        with on(i * 15, 17, RY): W.box((0, 0, 0), (.16, .012, 9.), M('plain', '#b9c2ca', 1), bevel=0)
    for i in range(12):
        with on(i * 30 + 15, 9.1, RY): W.box((0, .0, 0), (1.3, .012, .5), M('plain', '#e0487e', 1), bevel=0)
TOPY = RY + 25.
for a in ARMS:
    W.beam(P(a, RR - .6, RY - .3), P(a, 28.6, RY + 21), .9, .9, WHITE); W.beam(P(a, 28.9, RY + 20.6), P(a, 1.2, TOPY + .6), .7, .8, WHITE, solid=False); W.beam(P(a, 25.4, RY + 11), P(a, 19, RY + 22.6), .4, .4, PINK, solid=False); pulley(f'a{int(a)}', a, 28.4, RY + 20.4, .9); W.pipe([P(a, 28.4, RY + 21.5), P(a, .6, TOPY + 1.5)], .05, DARK, 5, solid=False)
    E_('hook', *P(a, 28.4, RY + 8.6), id=f'q{int(a)}'); wl_ = None
W.cyl((0, TOPY - .2, 0), 2.2, 1.6, WHITE, 28, bevel=.2, solid=False); W.lathe((0, TOPY + .2, 0), [(2.24, 0), (2.24, .5)], PINK, 28, solid=False); W.dome((0, TOPY + 1.4, 0), 1.2, 1., ROSE, 16, solid=False)
with on(TANK, 30.5, RY):
    with soft():
        W.beam((0, -8, -12), (0, -1.4, 1), 1.4, 1.4, WHITE2); W.beam((0, -1.6, -8), (0, -1.6, 4), 2.4, 1., WHITE2); W.cyl((0, -1, 0), 5.2, 12.5, WHITE, 36, bevel=.5, solid=True); [W.lathe((0, y, 0), [(5.22, 0), (5.34, .1), (5.34, .7), (5.22, .8)], PINK, 36) for y in (.6, 9.4)]; W.dome((0, 11.5, 0), 5., 1.6, WHITE2, 32, solid=True); [signs.put(W, c, (5.33 * sin(b), 6.4, -5.33 * cos(b)), 1.9, M('paintwood', '#e0487e', 2., .4), 180 - math.degrees(b), .08, style='shop', room=2.2) for c, b in zip('RINSE', (.62, .32, .03, -.29, -.58))]
        [W.cyl((x, 3.4, -5.02), .7, .3, CYAN, 20, R=rot(x=90)) for x in (-1.8, 0, 1.8)]; W.cyl((0, .1, -6.5), 1.1, 1.7, WHITE2, 20, R=rot(x=90), solid=True); W.cyl((0, .1, -7.0), 1.35, .4, BRASS, 20, R=rot(x=90), solid=True)
with own('plug'): W.cyl((0, 0, 0), 1.0, .5, M('plain', '#3a3d46', 1), 20, R=rot(x=90)); W.lathe((0, 0, .5), [(.42, 0), (.55, .1), (.42, .2), (.28, .1), (.42, 0)], STEEL, 16, R=rot(x=90))
# ---------------------------------------------------------------- Quality Control: a drum on a column, a lens as big as a door, a green eyeshade, a stamp in one hand and tweezers in the other
RED = M('panel', '#c93f34', 3., wear=.45); INK = M('plain', '#cf2a3a', 1, .15)
with own('qbody'): W.lathe((0, 0, 0), [(2.6, 0), (3.6, .5), (3.9, 1.4), (3.9, 3.4), (3.5, 4.3), (2.4, 4.8), (0, 4.9)], WHITE, 40); W.lathe((0, 1.9, 0), [(3.94, 0), (4.08, .1), (4.08, .8), (3.94, .9)], PINK, 40); W.box((0, .75, 3.7), (3., .7, .5), DARK, bevel=.1); [W.box((x, .9, 3.98), (.3, .4, .06), CYAN, bevel=.02) for x in (-.9, -.3, .3, .9)]; [W.cyl((sx * 3.7, 3.1, 0), 1.0, 1.0, STEEL, 22, R=rot(z=-90 * sx)) for sx in (-1, 1)]
with own('qlabel'): W.box((0, 0, 0), (.9, .03, 2.2), M('plain', '#ffffff', 1), bevel=0); [W.box((0, .02, -.7 + i * .35), (.6, .02, .1), INK, bevel=0) for i in range(4)]
with own('qhead'):       # the lens looks along +z
    W.lathe((0, 0, -.4), [(2.75, 0), (3.1, .1), (3.2, .5), (3.1, .9), (2.75, 1.)], PINK, 44, R=rot(x=90)); W.cyl((0, 0, -.9), 2.8, .9, WHITE, 40, R=rot(x=90)); W.lathe((0, 0, -1.9), [(1.0, 0), (2.4, .5), (2.8, 1.1)], WHITE, 36, R=rot(x=90)); W.cyl((0, 0, .02), 2.72, .12, M('plain', '#d9fbff', 1, .55), 40, R=rot(x=90)); W.cyl((0, 0, -2.2), .8, .5, DARK, 18, R=rot(x=90)); [W.cyl((sx * 3.1, 0, -.35), .5, .7, STEEL, 16, R=rot(x=90)) for sx in (-1, 1)]
with own('qiris'): W.cyl((0, 0, 0), 1.55, .08, M('plain', '#2fa9c9', 1, .5), 32, R=rot(x=90)); W.cyl((0, 0, .06), .85, .07, M('plain', '#0b2230', 1), 28, R=rot(x=90)); W.cyl((-.5, .55, .12), .26, .05, M('plain', '#ffffff', 1, .9), 14, R=rot(x=90))
for k, s in (('qlidA', 1), ('qlidB', -1)):       # half a lid each
    with own(k): b = np.linspace(0, pi, 17); W.mesh(np.r_[[(0, 0, 0)], np.c_[np.cos(b) * 2.78, np.sin(b) * 2.78 * s, 0 * b]], [[0, j + 1, j + 2] if s > 0 else [0, j + 2, j + 1] for j in range(16)], np.r_[[(0, 0)], np.c_[np.cos(b), np.sin(b)]], WHITE, n=np.tile(V(0, 0, 1), (18, 1))); W.box((0, -.06 if s > 0 else -.10, -.02), (5.5, .16, .12), PINK, bevel=.02)
with own('qshade'): b = np.linspace(-1.25, 1.25, 17); W.lathe((0, 0, 0), [(3.15, 0), (3.3, .1), (3.3, .8), (3.15, .9)], M('panel', '#2f6a4a', 3.), 36, a0=-100, a1=100); [W.mesh(np.r_[np.c_[np.sin(b) * 3.2, 0 * b, np.cos(b) * 3.2], np.c_[np.sin(b) * 5.2, 0 * b - .9 + .5 * np.abs(np.sin(b)), np.cos(b) * 5.0]], [[j, j + 17, j + 18] if u else [j, j + 18, j + 17] for j in range(16)] + [[j, j + 18, j + 1] if u else [j, j + 1, j + 18] for j in range(16)], np.zeros((34, 2)), M('plain', '#4fc98a', 1, .3), n=np.tile(V(0, 1 if u else -1, .2), (34, 1))) for u in (0, 1)]
with own('qneck'): W.cyl((0, 0, 0), 1.0, 1., STEEL, 20, bevel=0)
with own('qcol'): W.cyl((0, 0, 0), 2.2, 1., WHITE2, 26, bevel=0)
with own('qarm'): W.cyl((0, 0, 0), .52, 1., WHITE, 16, bevel=0)
with own('qjoint'): W.dome((0, 0, 0), .95, .95, PINK, 18); W.lathe((0, 0, 0), [(0, -.95), (.67, -.67), (.95, 0)], PINK, 18)
with own('qstamp'):       # its face is at 0, looking down
    W.box((0, 0, 0), (4.4, .3, 3.2), INK, bevel=.05); W.box((0, .3, 0), (4.8, .9, 3.6), WHITE, bevel=.16); W.box((0, .55, 0), (4.9, .25, 3.7), PINK, bevel=.03); W.lathe((0, 1.2, 0), [(1.1, 0), (.62, .4), (.55, 1.2), (.95, 1.9), (1.0, 2.5), (.6, 3.0), (0, 3.1)], M('planks', '#b06a3a', 2., wear=.1), 24)
with own('qmark'): W.box((0, .0, 0), (4.4, .02, 3.2), M('plain', '#cf2a3a', 1), bevel=0); W.box((0, .012, 0), (4.0, .02, 2.8), WHITE, bevel=0); W.box((0, .02, 0), (3.6, .02, .5), M('plain', '#cf2a3a', 1), R=rot(y=24), bevel=0); W.box((0, .021, 0), (3.6, .02, .5), M('plain', '#cf2a3a', 1), R=rot(y=-24), bevel=0)
for k, s in (('qpinA', 1), ('qpinB', -1)):
    with own(k): W.beam((0, 0, 0), (s * .9, -2.2, 0), .5, .6, STEEL); W.beam((s * .9, -2.2, 0), (s * .1, -4.4, 0), .34, .5, STEEL); W.box((s * .15, -4.7, 0), (.2, .5, .7), PINK, bevel=.04)
with own('qweight'): W.cyl((0, 0, 0), 2.7, 3.2, IRON, 32, r2=2.3, bevel=.25); W.lathe((0, .8, 0), [(2.68, 0), (2.6, .7)], M('plain', '#e6b657', 1, .1), 32); W.lathe((0, 3.1, 0), [(1.1, 0), (.7, .5), (.7, .8), (0, .8)], IRON, 20); W.pipe([(-.6, 3.7, 0), (-.8, 4.6, 0), (0, 5.3, 0), (.8, 4.6, 0), (.6, 3.7, 0)], .22, IRON, 10)
# what it was once: the red scales of a grocer
with own('scale'): W.box((0, 0, 0), (4.6, .8, 3.4), RED, bevel=.25); W.lathe((0, .8, 0), [(1.7, 0), (1.2, .6), (1.0, 2.4), (1.5, 3.0)], RED, 26); W.cyl((0, 4.6, -.6), 2.5, 1.2, RED, 40, R=rot(x=90)); W.cyl((0, 4.6, .55), 2.2, .12, M('plain', '#f6edd6', 1), 40, R=rot(x=90)); W.lathe((0, 4.6, .55), [(2.2, 0), (2.5, .05), (2.5, .22), (2.2, .24)], BRASS, 40, R=rot(x=90)); [W.box((sin(b) * 1.85, 4.6 + cos(b) * 1.85, .68), (.09, .30, .03), DARK, R=rot(z=-math.degrees(b)), bevel=0) for b in np.linspace(-2.4, 2.4, 13)]; W.cyl((0, 6.9, 0), .5, .7, BRASS, 16); W.lathe((0, 7.6, 0), [(.3, 0), (2.1, .5), (2.4, .8), (2.3, .82), (.2, .3)], BRASS, 32); [W.cyl((x, 0, z), .3, .1, DARK, 10) for x in (-1.8, 1.8) for z in (-1.2, 1.2)]
with own('needle'): W.beam((0, -.4, 0), (0, 1.6, 0), .12, .06, M('plain', '#c93f34', 1)); W.cyl((0, 0, -.03), .2, .1, BRASS, 14, R=rot(x=90))
for i in range(4):       # its white skin comes off in pieces
    with own(f'qshard{i}'): W.lathe((0, 0, 0), [(3.4, 0), (3.6, 1.2), (3.2, 2.4)], WHITE, 8, a0=-34, a1=34); W.lathe((0, 0, 0), [(3.3, 0), (3.5, 1.2), (3.1, 2.4)], WHITE2, 8, a0=-34, a1=34)
# ---------------------------------------------------------------- behind the pit: hills, white pipes that go there, a few of the moles' own chimneys
with soft():
    for i in range(16): a = i * 22.5 + rnd.uniform(-6, 6); r = rnd.uniform(150, 215); W.blob(P(a, r, BRIM - 6), (rnd.uniform(24, 42), rnd.uniform(16, 44), rnd.uniform(24, 42)), EARTH.but(tint=dim('#c79a7c', rnd.uniform(.7, 1.))), seed=i + 60, rough=.22, seg=22, solid=True)
    for a in (30, 140, 260, 330): W.pipe([P(a, 78, BRIM - 14), P(a, 86, BRIM + 6), P(a, 100, BRIM + 8), P(a, 190, BRIM + 22)], 2.2, WHITE2 if a != 140 else PINK, 12, solid=True)
# ---------------------------------------------------------------- what happens where
C_ = lambda L, id, r=None: E_('check', *P(*L[:3]), L[0] + 90, id=id, r=r or L[3] + .4); E_('start', *P(-6, 46.5, sy(-6, 46.5)), 84); E_('check', *P(-6, 46.5, sy(-6, 46.5)), 84, id='twice', r=4.); C_((88, WAY, 1., 5.), 'dock'); C_((114, WAY, 1., 4.), 'ropes')
[C_(L, i) for L, i in ((L1, 'shutter'), (L2, 'pairs'), (L3, 'cork'), ((274, WAY, 54., 5.), 'shop'), ((303.5, WAY, 54., 4.), 'belts'), (L4, 'ring'), (L5, 'last'))]; E_('check', *P(109, 17.5, RY), 289, id='control', r=8.)
say = lambda a, r, y, id, R=6.: E_('say', *P(a, r, y), id=id, r=R); say(1, 46.5, 0, 'p_hello'); say(27, 46.5, 0, 'p_tower'); say(68, WAY, 0, 'p_gate', 7.); say(114, WAY, 1, 'p_rope'); say(L1[0], WAY, L1[2], 'p_shutter', 5.); say(L2[0], WAY, L2[2], 'p_pairs', 5.); say(L3[0], WAY, L3[2], 'p_cork', 5.); say(303.5, WAY, 54, 'p_belts', 5.); say(L4[0], WAY, L4[2], 'p_ring', 5.); say(109, 19, RY, 'p_roof', 8.)
E_('pickup', *P(49, 46.5, sy(49, 46.5)), what='two')
zone = lambda D, id, m='fight', **k: E_('zone', *P(*D[:3]), id=id, size=[D[3] - 1.2, 14, D[3] - 1.2], round=1, music=m, **k); zone(DOCK, 'dock'); zone(SHOP, 'shop'); zone(ROOF, 'control', 'boss', boss=1)
def foe(t, D, x, z, zn, w): p = spot(D, x, z); E_('foe', p[0], p[1] + .05, p[2], D[0] - 90, t=t, zone=zn, wave=w)
for t, x, z, w in (('fetcher', -5, 8, 0), ('fetcher', 5, 8, 0), ('fetcher', 0, 6, 0), ('fetcher', -9, 4, 0), ('valet', 0, 12.5, 0), ('valet', -7, 10, 1), ('valet', 7.6, 8, 1), ('fetcher', -3, 11, 1), ('fetcher', 3, 11, 1), ('painter', 0, 13, 1), ('buzzer', -8, 9, 2), ('buzzer', 6.6, 11.6, 2), ('painter', -6, 11, 2), ('fetcher', 4, 11, 2), ('fetcher', 10, 3, 2), ('valet', 0, 13, 2)): foe(t, DOCK, x, z, 'dock', w)
for t, x, z, w in (('painter', 0, 12, 0), ('fetcher', -5, 9, 0), ('fetcher', 5, 9.4, 0), ('valet', 8, 9, 0), ('fetcher', -9, 2, 0), ('painter', -7, 10, 1), ('painter', 7.4, 10, 1), ('buzzer', 0, 12, 1), ('buzzer', -9, 6, 1), ('valet', 3, 12.6, 1), ('fetcher', 10, 0, 1), ('valet', -6, 11, 2), ('valet', 6.4, 11.4, 2), ('painter', 0, 13, 2), ('buzzer', 9, 5, 2), ('fetcher', -3, 9.6, 2), ('fetcher', 3, 9.4, 2), ('fetcher', -10, 0, 2)): foe(t, SHOP, x, z, 'shop', w)
def crates(a, r, y, L): [E_('crate', *V(*P(a, r, y)) + yaw(a) @ V((i % 3) * 1.05, 0, (i // 3) * 1.05), a, t=t) for i, t in enumerate(L)]
crates(-1, 51, None or sy(-1, 51), 'www'); crates(13.5, 38.2, 0, 'waw'); crates(40, 51.6, sy(40, 51.6), 'wwmw'); crates(56, 39, 0, 'waa'); crates(69, 53, sy(69, 53), 'wa'); crates(117, 41.5, 1, 'waa'); crates(113, 52.5, 1, 'aaw'); crates(108, 36.5, 1, 'ww'); crates(L1[0] + 1, 50.2, L1[2], 'ww'); crates(L2[0] + 1, 50.4, L2[2], 'wa'); crates(L3[0], 50.4, L3[2], 'ww'); crates(281, 60.6, 54, 'waa'); crates(298, 38.5, 54, 'aaw'); crates(L4[0] + 1, 50.8, L4[2], 'ww'); crates(L5[0] + 1, 48.2, L5[2], 'aa'); crates(95, 19.6, RY, 'asa'); crates(200, 20.5, RY, 'as'); crates(330, 20.5, RY, 'sa')
for who, a, r, t, act in (('dig', 3.5, 47.6, -60, ''), ('mum', 26, 48.4, -80, ''), ('kid', 28.5, 46.6, 200, ''), ('grand', 13, 51.8, 190, 'sit'), ('kid', 40, 47.6, 100, ''), ('dig', 46.5, 51.6, 180, ''), ('mum', 58.5, 51.8, 190, ''), ('dig', 66, 44.4, 150, '')): E_('folk', *P(a, r, sy(a, r)), a + t, who=who, act=act)
E_('walls', 0, 0, 0, w=wl)
ROUTE = [(a, r, y) for a in np.arange(-14, 78, 6.) for r in (42., 54.) for y in (1.,)] + [(DOCK[0] + d, r, 2.) for d in (-14, 0, 14) for r in (38, 48, 58)] + [(SHOP[0] + d, r, 55.) for d in (-14, 0, 14) for r in (38, 48, 58)] + [(a, WAY, y) for a, y in ((126, 5), (134, 9), (146, 9), (169, 12), (177, 14), (187, 16), (200, 14), (208, 18), (220, 22), (231, 26), (243, 32), (254, 33), (261, 45), (262, 54), (306, 55), (315, 55), (325, 55), (335, 55), (345, 55), (352, 55))] + [(a, 37., RING['y'] - 3 - RING['tilt'] * cos(rad(a - 352))) for a in range(352, 440, 9)] + [(432, 46, 68), (442, 41, 78), (450, 39, 88), (462, 35, 92)] + [(a, r, RY + 1) for r in (0, 12, 22) for a in range(0, 360, 40)]
RP = np.array([P(*q) for q in ROUTE])
def near(c): from scipy.spatial import cKDTree; return np.maximum(0, cKDTree(RP).query(c)[0] - 5.) * 1.5
if __name__ == '__main__':
    quick = 'quick' in sys.argv; json.dump(dict(own=OWN, wheels=WHEELS, roof=[RY, RR], arms=ARMS, tank=TANK, chim=[*P(CHIM, WALL - .5, DEEP + 190)], tr=TR, deep=DEEP, fires=[P(b, 30., DEEP + 4) for b in range(0, 360, 60)]), open('src/places/twice_own.json', 'w')); print(len(W.P), 'pieces', sum(len(p['t']) for p in W.P), 'triangles', len(W.ents), 'ents', len(OWN), 'own')
    if 'dry' in sys.argv:
        S = [p for p in W.P if p['solid']]; Lg = lambda L: [*P(*L[:3]), L[3]]; json.dump(dict(ents=W.ents, p=np.round(np.concatenate([p['v'][p['t']].reshape(-1) for p in S]), 4).tolist(), l=np.concatenate([np.full(len(p['t']), p['tag'] if p.get('tag') is not None else p['layer']) for p in S]).tolist(), dock=Lg(DOCK), shop=Lg(SHOP), roof=Lg(ROOF), L=[Lg(q) for q in (L1, L2, L3, L4, L5)], gate=[GA, WAY, GY, GW, GH], belts=[Lg((a, WAY, 54., 1.2)) for a in (306.8, 320., 333., 345.7)]), open('/tmp/twice_col.json', 'w')); sys.exit()
    from PIL import Image
    if 'geo' in sys.argv: import worldkit; W.lights = []; worldkit.bake_light = lambda d, *a, **k: (np.ones((len(d), 4)) * .3, np.ones(len(d)))      # for the checks only: no light at all
    Image.fromarray(np.zeros((8, 8), np.uint8)).save('public/twice_sea.png')
    W.finish('twice', fine=2., coarse=8., near=near, rays=20 if quick else 96, light=dict(az=60, el=58, sun=[1., .86, .68], sunI=4.6, sky=[1.05, 1.1, 1.3]), probe=None if 'geo' in sys.argv else ((-72, -14, -72), (72, 122, 72), 6.))
