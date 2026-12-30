"""The Heap, a first stretch of the second story: a street of raccoons who live in fridges, a yard, and a climb over a gorge on the hooks of cranes. python3 bake/heap.py [dry|quick] -> public/heap.bin
z ahead, x to the left of who looks that way."""
import sys, os, json
from worldkit import *
cos, sin, pi = math.cos, math.sin, math.pi; W = World(); E_ = W.ent; rnd = np.random.RandomState(11)
SOIL, RUST, STEEL, WHITE, PLAIN = M('earth', '#c9a283', 4.2), M('rusty', '#c98a62', 2.2), M('steel', '#aeb6ba', 1.8, wear=.3), M('paintwood', '#e9e4d8', 2.0, wear=.35), M('plain', '#ffffff', 1)
DARK, GLASS, LINE = M('panel', '#3c444c', 1.6), M('plain', '#3d5a66', 1), M('plain', '#ffd27a', 1, 1.); CLOTH = M('cloth', '#ffffff', 1.1); WOOD = M('planks', '#c99a6a', 1.6, wear=.2)
HUES = ['#e0725a', '#57a39c', '#e6b657', '#7f9fc9', '#d98fa3', '#8fb06c', '#efe3c8']
paint = lambda h, w=.4: M('panel', h, 3.2, wear=w)      # painted sheet metal: with paintwood every fridge was a crate of planks
SILO, PILE = M('corrugated', '#c48a68', 2.4, wear=.5), M('earth', '#a9806c', 3.)
# ---------------------------------------------------------------- the ground: a street between hills, a round yard, and then a gorge
YZ, YR, EDGE, DEEP = 66., 18., 88., -36.; S1, S2, S3, TOP = (0., 4., 145.), (42., 8.5, 163.), (42., 14., 188.), (-13., 22., 251.); TR = 18.
def half(z): return np.where(np.abs(z - YZ) < YR + 1, np.sqrt(np.maximum((YR + 1) ** 2 - (z - YZ) ** 2, 0)), 0).clip(7.6 + 1.6 * np.sin(z * .17))      # how wide the way is at z
def ground(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); n = noise(np.stack([x, 0 * x, z], -1), .06); m = noise(np.stack([x, 0 * x + 9, z], -1), .17); e = np.maximum(np.abs(x) - half(z), 0); e = np.maximum(e, np.maximum(-13 - z, 0)); up = 15 * (1 - np.exp(-e / 7.)) * (1 + .30 * n) + .10 * e + .7 * m * np.clip(e / 4, 0, 1)
    g = np.clip((z - EDGE - 1.5 - np.maximum(np.abs(x) - 60, 0) * .5) / 5., 0, 1); g = g * g * (3 - 2 * g); far = np.clip((z - 300) / 60, 0, 1); wide = np.clip((np.abs(x - 10) - 78 - 8 * n) / 26, 0, 1); low = DEEP + 3 * m + 52 * wide ** 1.3 + 40 * far ** 1.5
    return up * (1 - g) + low * g + .12 * m * (e <= 0) * (1 - g)
G = lambda x, z: float(ground(x, z))
def earth(P): k = .5 + .5 * noise(P * V(1, 0, 1), .11); a, b = rgb('#d6aa86'), rgb('#b69a92'); q = np.clip((P[:, 1] + 30) / 34, 0, 1)[:, None]; w = np.exp(-((P[:, 0] - 1.7 * np.sin(P[:, 2] * .13)) / 2.6) ** 2) * (P[:, 2] < 90) * .16; return (a + (b - a) * k[:, None]) * (1 - w[:, None]) * (1 + .12 * noise(P, .5)[:, None]) * (.62 + .38 * q)
W.grid(-60, 60, -60, 96, 1.5, ground, SOIL, tint=earth)
with W.set(solid=False): W.grid(-60, 60, 96, 420, 4., ground, SOIL, tint=earth); W.grid(-180, -60, -60, 420, 6., ground, SOIL, tint=earth); W.grid(60, 180, -60, 420, 6., ground, SOIL, tint=earth); W.grid(-180, 180, -150, -60, 6., ground, SOIL, tint=earth)
# ---------------------------------------------------------------- old things. Each stands on (0, 0, 0)
def fridge(w, h='#efe3c8', s=1.): m = paint(h); w.box((0, 0, 0), (1.5 * s, 2.7 * s, 1.35 * s), m, bevel=.12); w.box((0, 1.75 * s, .68 * s), (1.42 * s, .03, .03), DARK, bevel=0); w.box((.55 * s, 1.95 * s, .72 * s), (.07, .5 * s, .09), STEEL, bevel=.01); w.box((.55 * s, .9 * s, .72 * s), (.07, .7 * s, .09), STEEL, bevel=.01)
def sofa(w, h='#e0725a'): m = CLOTH.but(tint=rgb(h)); w.box((0, .22, 0), (3.0, .5, 1.3), m, bevel=.1); w.box((0, .5, -.5), (3.0, 1.0, .42), m, bevel=.14); [w.box((s * 1.4, .3, .05), (.42, .82, 1.35), m, bevel=.14) for s in (-1, 1)]; [w.box((s * .6, .7, .12), (1.14, .22, .95), m, bevel=.08) for s in (-1, 1)]; [w.cyl((x, 0, z), .07, .24, DARK, 6) for x in (-1.3, 1.3) for z in (-.5, .5)]
def wardrobe(w, h='#c99a6a'): m = M('planks', h, 1.8, wear=.2); w.box((0, 0, 0), (2.1, 3.2, 1.1), m, bevel=.07); w.box((0, 3.2, 0), (2.3, .16, 1.25), m, bevel=.05); w.box((0, .3, .56), (.04, 2.6, .03), DARK, bevel=0); [w.cyl((s * .2, 1.6, .6), .06, .1, STEEL, 8, R=rot(x=90)) for s in (-1, 1)]
def telly(w, h='#7f9fc9'): m = paint(h, .3); w.box((0, .3, 0), (1.7, 1.25, 1.1), m, bevel=.13); w.box((-.2, .5, .53), (1.1, .85, .06), GLASS, bevel=.02); [w.cyl((.6, y, .55), .09, .06, STEEL, 10, R=rot(x=90)) for y in (.75, 1.1)]; [w.beam((0, 1.5, 0), (s * .55, 2.3, 0), .035, .035, STEEL) for s in (-1, 1)]; [w.cyl((x, 0, z), .06, .32, DARK, 6) for x in (-.65, .65) for z in (-.35, .35)]
def tub(w, h='#efe3c8'): m = paint(h, .3); w.lathe((0, .25, 0), [(.45, 0), (.8, .25), (.9, .8), (1.0, .85), (1.0, .92), (.82, .9), (.72, .3), (0, .16)], m, 20)
def tyre(w): w.lathe((0, 0, 0), [(.45, .06), (.62, 0), (.95, .04), (1.05, .2), (.95, .36), (.62, .4), (.45, .34), (.42, .2), (.45, .06)], M('plain', '#3f3d42', 1), 18)
def drum(w, h='#57a39c'): m = paint(h, .7); w.cyl((0, 0, 0), .62, 1.7, m, 16, bevel=.05); [w.lathe((0, y, 0), [(.62, -.05), (.67, 0), (.62, .05)], m, 16) for y in (.55, 1.12)]
def lampshade(w, h='#e6b657'): w.cyl((0, 0, 0), .32, .08, DARK, 12); w.cyl((0, .05, 0), .04, 1.9, STEEL, 6); w.lathe((0, 1.6, 0), [(.62, 0), (.34, .75), (.32, .74), (.6, 0)], CLOTH.but(tint=rgb(h)), 16)
def pot(w, h='#d98fa3'): m = paint(h, .4); w.lathe((0, 0, 0), [(.34, 0), (.45, .1), (.45, .55), (.5, .6), (.42, .6), (.38, .1), (0, .06)], m, 14); w.beam((.45, .5, 0), (1.0, .55, 0), .09, .07, DARK)
def washer(w, h='#e9e4d8', drum_=True):
    m = paint(h, .3); w.box((0, 0, 0), (1.5, 1.5, 1.3), m, bevel=.1)
    if drum_: w.lathe((0, .72, .66), [(.30, 0), (.52, 0), (.54, .06), (.46, .12), (.42, .06), (0, .1)], STEEL, 20, R=rot(x=90)); w.box((0, 1.22, .66), (1.3, .2, .03), DARK, bevel=0); [w.cyl((x, 1.32, .68), .06, .05, LINE, 8, R=rot(x=90)) for x in (.35, .52)]
BIG = [lambda w, h: fridge(w, h), sofa, wardrobe, telly, washer, tub, drum]
SMALL = dict(tyre=lambda w: tyre(w), pot=lambda w: pot(w), lampshade=lambda w: lampshade(w), drum=lambda w: drum(w), telly=lambda w: telly(w), tub=lambda w: tub(w), fridge=lambda w: fridge(w), sofa=lambda w: sofa(w))
from surf_art import ATLAS
import signs
def card(k, up, side, h, w, bend=.1):      # grass on a bent card, as in town.py
    _, u, v, a, b = ATLAS[k]; up, side = V(*up), V(*side); f = np.cross(side, up); P, U_, T_ = [], [], []
    for j in range(3):
        t = j / 2
        for i in range(2): P.append(up * h * t + side * w * (i - .5) + f * bend * h * t * t); U_.append([u + a * (.004 + .992 * i), v + b * (.004 + .992 * t)]); T_.append(np.ones(3) * (.45 + .55 * t))
    old = W.flex; W.flex = .1; W.mesh(P, [[0, 1, 3], [0, 3, 2], [2, 3, 5], [2, 5, 4]], U_, M('sprigs', '#ffffff', 1.), n=np.tile(V(0, 1, .1), (6, 1)), tint=np.array(T_), solid=False); W.flex = old
def tuft(k, h, w_, n): return lambda w: [card(k, (0, 1, 0), (math.cos(a), 0, math.sin(a)), h, w_) for a in np.linspace(0, math.pi, n, endpoint=False)][:1 if w.low else 9]
for k, a_ in dict(h_grass=('tuft', .55, .6, 3), h_daisy=('daisy', .46, .5, 3), h_weed=('weed', .32, .38, 2)).items(): W.kind(k, tuft(*a_), 52, 12, cast=False, thin=True)
for k, f in SMALL.items(): W.kind('h_' + k, f, far=95, near=20, occ=True); W.kind('j_' + k, f, far=700, near=16)      # j: far off on the hills, without a shadow on the slope under them
def lean(x, z, wild=20.):        # how a thing lies that has rolled down there: flat on the slope, a little off
    e = .7; n = V((G(x - e, z) - G(x + e, z)) / (2 * e), 1, (G(x, z - e) - G(x, z + e)) / (2 * e)); n /= np.linalg.norm(n); f = np.cross(n, V(1, 0, .01)); f /= np.linalg.norm(f); return np.stack([np.cross(n, f), n, f], 1) @ rot(rnd.uniform(-wild, wild), rnd.uniform(0, 360), rnd.uniform(-wild, wild))
dim = lambda h, k: rgb(h) * k
HEAPSOIL = M('earth', '#6e574e', 2.6)
def mound(x, z, r, h=.55, far=False, n=None, big=1.):
    """a pile: dark earth and rubbish inside, big things at its foot, smaller ones up to the top, all of them touching. The deeper a thing lies the darker it is"""
    y = G(x, z); H = r * h; k_ = 'j_' if far else 'h_'
    with W.set(solid=False): W.blob((x, y - H * .15, z), (r * .92, H, r * .92), HEAPSOIL, seed=int(x * 7 + z) % 97, rough=.18, seg=14)
    n = n or int(7 + r * r * 1.5)
    for i in range(n):
        t = (i + .5) / n; a = i * 2.39996 + rnd.uniform(-.3, .3); d = math.sqrt(t) * r * 1.04; px, pz = x + sin(a) * d, z + cos(a) * d; c = math.sqrt(max(0, 1 - min(1, d / r) ** 2)); g_ = G(px, pz); py = max(g_, y - H * .15 + H * c) if d < r else g_
        s = big * (rnd.uniform(.75, 1.05) if t < .4 else rnd.uniform(.95, 1.45)); nm = ('fridge', 'sofa', 'telly', 'tub', 'drum', 'telly', 'fridge', 'pot', 'lampshade')[rnd.randint(9)] if t < .5 else ('fridge', 'sofa', 'telly', 'drum', 'tyre', 'fridge')[rnd.randint(6)]
        up = V(sin(a) * d / r * .9, 1., cos(a) * d / r * .9); up /= np.linalg.norm(up); f_ = np.cross(up, V(cos(a), 0, -sin(a))); f_ /= np.linalg.norm(f_); R = np.stack([np.cross(up, f_), up, f_], 1) @ rot(rnd.uniform(-26, 26), rnd.uniform(0, 360), rnd.uniform(-26, 26))
        W.put(k_ + nm, px, py - .42 * s, pz, R=R, size=s, tint='#ffffff' if nm == 'tyre' else dim(HUES[rnd.randint(len(HUES))], rnd.uniform(.50, .98)))
def litter(n, spot, size=(.8, 1.15), sink=.25, names=tuple(SMALL)):
    for _ in range(n):
        x, z = spot(); k = rnd.uniform(*size); W.put('h_' + names[rnd.randint(len(names))], x, G(x, z) - sink * k, z, R=lean(x, z), size=k, tint=dim(HUES[rnd.randint(len(HUES))], rnd.uniform(.6, 1.)))
RNDH = lambda: HUES[rnd.randint(len(HUES))]
# ---------------------------------------------------------------- fridges somebody lives in: a door that stands open, a warm light, a stove pipe, an awning
WARM = M('plain', '#ffb765', 1, .9)
def home(x, z, a, h, s=2.5, y=None, awn=None, word=None, n=0):
    m = paint(h, .35); y = G(x, z) - .1 if y is None else y; w_, t_, d_ = 1.5 * s, 2.7 * s, 1.35 * s
    with W.at(x, y, z, a):
        W.box((0, 0, 0), (w_, t_, d_), m, bevel=.28); f = d_ / 2; W.box((0, .12, f - .02), (1.5, 2.25, .10), WARM, bevel=.02, solid=False); [W.box((sx * .84, .05, f + .05), (.16, 2.4, .16), STEEL, bevel=.03, solid=False) for sx in (-1, 1)]; W.box((0, 2.4, f + .05), (1.86, .18, .18), STEEL, bevel=.03, solid=False)
        with W.at(-.88, .1, f + .1, -62): W.box((.75, 0, 0), (1.5, 2.25, .12), m, bevel=.05, solid=False); W.box((1.3, 1.0, .1), (.07, .45, .1), STEEL, bevel=.01, solid=False)
        for wx, wy, r in ((-.9, t_ * .66, .42), (.85, t_ * .74, .34)): W.cyl((wx, wy, f - .02), r + .09, .10, STEEL, 18, R=rot(x=90), solid=False); W.cyl((wx, wy, f + .03), r, .07, WARM, 18, R=rot(x=90), solid=False); W.beam((wx - r, wy, f + .12), (wx + r, wy, f + .12), .04, .04, STEEL, solid=False); W.beam((wx, wy - r, f + .12), (wx, wy + r, f + .12), .04, .04, STEEL, solid=False)
        W.cyl((w_ * .28, t_ - .1, -.3), .17, 1.5, RUST, 10, solid=False); W.lathe((w_ * .28, t_ + 1.45, -.3), [(.34, 0), (.05, .28)], RUST, 10, solid=False); W.light(0, 1.5, f + 1.0, '#ffb765', 5., 9.)
        with W.set(solid=False):        # what makes it a fridge, and what makes it a house
            W.box((0, 2.86, f - .02), (w_ * .93, .07, .09), DARK, bevel=0); [W.box((-w_ * .47, hy, f + .02), (.16, .34, .16), STEEL, bevel=.03) for hy in (2.45, t_ * .5, t_ - .5)]; W.box((w_ * .40, t_ * .62, f + .13), (.11, 1.25, .11), STEEL, bevel=.04); [W.box((w_ * .40, t_ * .62 + d, f + .05), (.13, .10, .14), STEEL, bevel=.01) for d in (.06, 1.08)]
            q = np.random.RandomState(int(abs(x * 31 + z * 7))); W.box((-.06, t_ * .60, f + .012), (.52, .68, .012), M('plain', '#f3ecd8', 1), R=rot(z=q.uniform(-9, 9)), bevel=0); W.box((-.06, t_ * .60 + .56, f + .03), (.13, .13, .05), M('plain', '#d0483a', 1), bevel=.02); [W.box((-.10 + e * .03, t_ * .60 + .16 + e * .13, f + .022), (.30 - e * .05, .035, .006), DARK, bevel=0) for e in range(3)]
            for e in range(4): W.cyl((q.uniform(-.35, .42) * w_, t_ * q.uniform(.80, .93), f), .11, .05, M('plain', RNDH(), 1), 10, R=rot(x=90))
            W.box((0, 0, f + .55), (2.1, .16, .9), WOOD, bevel=.02); W.beam((w_ * .30, 2.72, f), (w_ * .30, 2.72, f + .5), .05, .05, STEEL); W.dome((w_ * .30, 2.46, f + .5), .13, .16, WARM, 8); W.lathe((w_ * .30, 2.56, f + .5), [(.30, 0), (.06, .20)], RUST, 10)
            W.box((-.9, t_ * .66 - .78, f + .16), (1.0, .20, .30), WOOD, bevel=.02)      # flowers under the round window
            for e in range(5): W.put('h_daisy', -1.24 + e * .17, t_ * .66 - .62, f + .17, e * 70, .9)
            if n % 2 == 0:      # a ladder up to the lid, and a chair on it
                [W.beam((w_ / 2 + .16, 0, d), (w_ / 2 + .10, t_ + .35, d), .06, .06, WOOD) for d in (-.3, .25)]; [W.beam((w_ / 2 + .15, .35 + e * .42, -.3), (w_ / 2 + .15, .35 + e * .42, .25), .05, .05, WOOD) for e in range(int(t_ / .42))]
            else: W.pipe([(-w_ / 2 - .08, 0, .3), (-w_ / 2 - .08, t_ * .8, .3), (-w_ / 2 - .08, t_ * .86, 0), (-w_ / 2 + .3, t_ + .1, 0)], .07, RUST, 7)
            if n % 3 == 1: W.pipe([(-w_ * .3, t_ - .1, 0), (-w_ * .3, t_ + 1.5, 0)], .035, STEEL, 5); [W.beam((-w_ * .3 - .5 + e * .08, t_ + 1.0 + e * .2, 0), (-w_ * .3 + .5 - e * .08, t_ + 1.0 + e * .2, 0), .03, .03, STEEL) for e in range(3)]
            if word:        # a shop: its board over the awning, a counter with things on it
                W.box((0, 3.22, f + .10), (w_ * .92, .92, .10), M('paintwood', '#2f4a55', 1.5, wear=.25), bevel=.03); signs.put(W, word, (0, 3.68, f + .16), .52, M('paintwood', '#ffe3a6', 1.5, .35), 0, .02, style='shop', room=w_ * .80)
                with W.at(w_ * .5 + .2, 0, f + 1.0, 14):
                    W.box((0, 0, 0), (2.0, .95, .7), WOOD, bevel=.03, solid=True); W.box((0, .95, 0), (2.2, .07, .9), CLOTH.but(tint=rgb(awn or '#e6b657')), bevel=.01)
                    for e in range(5): W.cyl((-.8 + e * .4, 1.02, q.uniform(-.15, .15)), q.uniform(.10, .16), q.uniform(.18, .42), paint(RNDH(), .1), 12, bevel=.02)
        if awn:
            for i in range(6): W.box(((i - 2.5) * w_ / 6, 2.95, f + .55), (w_ / 6 - .01, .07, 1.3), CLOTH.but(tint=rgb(awn if i % 2 else '#efe3c8')), R=rot(x=16), bevel=.01, solid=False)
            [W.beam((sx * w_ * .46, 0, f + 1.1), (sx * w_ * .46, 2.8, f + 1.1), .07, .07, WOOD, solid=False) for sx in (-1, 1)]
[home(*h) for h in ((-10.2, 4, 78, '#efe3c8', 2.6, None, '#57a39c', 'TEA', 0), (10.4, 9, -84, '#e0725a', 2.4, None, '#e6b657', None, 1), (-10.6, 17, 98, '#57a39c', 2.9, None, None, None, 1), (11.0, 21, -98, '#efe3c8', 2.8, None, '#d98fa3', 'ODD SOCKS', 3), (-10.2, 30, 82, '#e6b657', 2.4, None, '#7f9fc9'), (10.2, 34, -80, '#7f9fc9', 2.7, None, None, None, 4))]
[home(x, z, a, h, 2.2, G(x, z) + dy) for x, z, a, h, dy in ((-15.5, 11, 88, '#d98fa3', .4), (16.0, 15, -92, '#8fb06c', .4), (-16.4, 24, 80, '#efe3c8', .4), (16.0, 28, -86, '#e6b657', .2))]
# the edge of the street: tyres sunk to the middle, grass behind them
for sd in (-1, 1):
    z = -8.
    while z < 38.:
        z += rnd.uniform(1.75, 2.0)
        if rnd.rand() < .22: z += rnd.uniform(1.4, 3.6)
        x = sd * (7.0 + .35 * math.sin(z * .5)); R_ = yaw(90 + rnd.uniform(-10, 10)) @ rot(x=90)
        with W.at(x, G(x, z) - .22, z, R=R_ * rnd.uniform(.78, .95)): tyre(W)
for _ in range(900):
    z = rnd.uniform(-20, 94); x = rnd.choice((-1, 1)) * (6.9 + abs(rnd.normal(0, 4.))) if z < 42 else rnd.choice((-1, 1)) * rnd.uniform(3, 20); W.put(('h_grass', 'h_grass', 'h_weed', 'h_daisy')[rnd.randint(4)], x, G(x, z) - .03, z, rnd.uniform(0, 360), size=rnd.uniform(.7, 1.35), tint=dim('#d9c79a', rnd.uniform(.7, 1.)))
# washing and lamps on lines across the street
def line_(a, b, sag=1.1, wash=False, n=9):
    a, b = V(*a), V(*b); P = [a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0) for t in np.linspace(0, 1, 17)]; L = np.linalg.norm(b - a); aw = math.degrees(math.atan2(b[0] - a[0], b[2] - a[2])) + 90
    with W.set(solid=False):
        W.pipe(P, .025, DARK, 5)
        for i in range(1, n):
            t = i / n; p = a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0)
            if wash: s, k = rnd.uniform(.6, 1.2), rnd.uniform(.8, 1.5); W.box((p[0], p[1] - k, p[2]), (s, k, .03), CLOTH.but(tint=rgb(RNDH())), R=yaw(aw) @ rot(x=rnd.uniform(-9, 9)), bevel=0)
            else: W.dome((p[0], p[1] - .20, p[2]), .12, .14, M('plain', ['#ffcf7a', '#ff9f6a', '#9fe6d8'][i % 3], 1, 1.), 8)
for z, w_, y in ((7, 0, 6.2), (13, 1, 6.6), (19.5, 0, 6.8), (26, 1, 6.4), (32, 0, 6.0)): line_((-9.4, y, z), (9.6, y + .3, z + 2), wash=bool(w_))
def barrel(x, z): W.cyl((x, G(x, z), z), .55, 1.1, RUST, 14, bevel=.04); W.cyl((x, G(x, z) + 1.02, z), .47, .12, M('plain', '#ff8a3a', 1, 1.), 14, solid=False); W.light(x, G(x, z) + 2, z, '#ff9a4a', 6., 10.)
FIRES = [(-5.4, 1.5), (5.6, 7.5), (4.2, 13.5), (-4.6, 27.5), (-12.5, 58), (12.5, 74)]; [barrel(*p) for p in FIRES]
def seat(x, z, a, f=sofa, h=None):
    with W.at(x, G(x, z) - .04, z, a): f(W, h or RNDH())
for q in ((6.6, 11.8, -120), (5.8, 15.6, -40, tub, '#efe3c8'), (-6.6, 25.6, 70), (-6.9, 29.6, 125, telly, '#57a39c'), (-3.6, 30.4, 200, telly, '#e0725a')): seat(*q)
def sign(x, z, a, w=2.6, h='#e6b657'):
    with W.at(x, G(x, z), z, a), W.set(solid=False): W.beam((0, 0, 0), (0, 3.1, 0), .14, .14, WOOD); W.box((.3, 2.2, .1), (w, .75, .09), M('paintwood', h, 1.5, wear=.3), bevel=.03); W.mesh([(w / 2 + .3, 2.2, .1), (w / 2 + .3, 2.95, .1), (w / 2 + .85, 2.575, .1)], [[0, 1, 2], [2, 1, 0]], [[0, 0], [0, 1], [1, .5]], M('paintwood', h, 1.5, wear=.3))
sign(-5.6, 40, -90); sign(6.2, 84, -90, 2.4, '#57a39c')
# ---------------------------------------------------------------- the yard: low walls to hide behind, a ring of things all round
for i, (x, z, a, f) in enumerate(((-8, 62, 20, washer), (-9.6, 62.8, 14, washer), (8, 60, -15, washer), (9.6, 60.6, -26, fridge), (0, 71, 5, wardrobe), (-6, 74, -40, tub), (7.6, 73, 30, sofa), (0, 57.5, 0, tub))): seat(x, z, a, f)
def pile(x, z, a, back):     # one thing that can be bumped into, leaning and half sunk, and behind it more and more of them up the slope. back: which way the slope goes
    with W.at(x, G(x, z) - rnd.uniform(.05, .45), z, R=yaw(a) @ rot(rnd.uniform(-9, 5), 0, rnd.uniform(-9, 9))): BIG[rnd.randint(len(BIG))](W, RNDH())
    b = V(sin(math.radians(back)), cos(math.radians(back))); s = V(b[1], -b[0])
    for k in range(5): p = V(x, z) + b * rnd.uniform(.9, 4.6) + s * rnd.uniform(-1.6, 1.6); W.put('h_' + ('fridge', 'sofa', 'telly', 'tub', 'drum', 'fridge', 'telly')[rnd.randint(7)], p[0], G(*p) - rnd.uniform(.2, .55), p[1], R=lean(*p, 26), size=rnd.uniform(.85, 1.25), tint=dim(HUES[rnd.randint(len(HUES))], rnd.uniform(.55, .95)))
    if rnd.rand() < .6: p = V(x, z) - b * rnd.uniform(.9, 1.3) + s * rnd.uniform(-1., 1.); W.put('h_' + ('tyre', 'pot', 'pot', 'tyre')[rnd.randint(4)], p[0], G(*p) - .10, p[1], R=lean(*p, 6), size=rnd.uniform(.6, .9), tint=HUES[rnd.randint(len(HUES))])
t_ = 0.
while t_ < 360:
    a = math.radians(t_); rr = YR + rnd.uniform(.7, 2.0); x, z = sin(a) * rr, YZ + cos(a) * rr; t_ += rnd.uniform(5.2, 9.)
    if abs(x) > 8.4: pile(x, z, t_ + 180 + rnd.uniform(-50, 50), t_)
for sd in (-1, 1):
    z = -16.
    while z < 50:
        x = sd * (float(half(np.array(z))) + rnd.uniform(1.4, 2.7))
        if not any(abs(z - q) < 2.7 for q in ((4, 17, 30) if sd < 0 else (9, 21, 34))): pile(x, z, -90 * sd + rnd.uniform(-45, 45), 90 * sd)
        z += rnd.uniform(1.9, 3.3)
for i in range(7): pile((i - 3) * 2.7 + rnd.uniform(-.5, .5), -18.6 + rnd.uniform(-.5, .4), rnd.uniform(-40, 40), 180)
# what is trodden into the street: doors, boards and flat boxes laid over the soft places, carpets before the homes
CARD = M('cardboard', '#e0c49c', 1.6)
def flat(x, z, a, w, d, m, up=.03):
    e = .6; n = V((G(x - e, z) - G(x + e, z)) / (2 * e), 1, (G(x, z - e) - G(x, z + e)) / (2 * e)); n /= np.linalg.norm(n); f = V(sin(math.radians(a)), 0, cos(math.radians(a))); f -= n * (f @ n); f /= np.linalg.norm(f)
    with W.set(solid=False): W.box((x, G(x, z) + up - .05, z), (w, .06, d), m, R=np.stack([np.cross(n, f), n, f], 1), bevel=.012)
z = -9.
while z < 84:
    if not 46 < z < 48: x = 1.7 * sin(z * .13) + rnd.uniform(-.25, .25); flat(x, z, rnd.uniform(-7, 7), rnd.uniform(2.3, 3.3), rnd.uniform(.55, .8), WOOD.but(tint=rgb(['#c99a6a', '#b98a62', '#d8b083', '#a9a08e', '#c98a6a'][rnd.randint(5)])), rnd.uniform(.02, .045))
    z += rnd.uniform(.82, 1.05) if rnd.rand() < .86 else 2.2
for _ in range(46):
    z = rnd.uniform(-9, 84); x = rnd.uniform(-1, 1) * (float(half(np.array(z))) - 1.2)
    if abs(x - 1.7 * sin(z * .13)) > 2.4: flat(x, z, rnd.uniform(0, 180), rnd.uniform(.9, 1.9), rnd.uniform(.7, 1.3), CARD if rnd.rand() < .55 else paint(RNDH(), .7), rnd.uniform(.012, .03))
for x, z, a, w, d, h in ((-5.0, 4.4, 80, 2.2, 3.4, '#b4506a'), (5.2, 9.2, 96, 2.0, 3.2, '#4f8f98'), (-5.2, 17, 90, 2.3, 3.4, '#d98a4a'), (5.6, 21.2, 84, 2.1, 3.2, '#8a6aa0'), (-5.0, 30, 92, 2.0, 3.0, '#6f9a5a'), (5.2, 34, 88, 2.1, 3.2, '#c9584a'), (0, 66, 20, 5.4, 7.4, '#9a4660')):
    for k, (kw, h_) in enumerate(((1., h), (.80, '#efdcb4'), (.70, h), (.30, '#e6b657'))): flat(x, z, a, w * kw, d - w * (1 - kw), CLOTH.but(tint=rgb(h_)), .035 + .010 * k)
# nobody climbs out over the hills
wl = []; zs = list(np.arange(-12, 89, 4.)); [wl.append([float(sd * (half(np.array(z0)) + 3.4)), float(z0), float(sd * (half(np.array(z1)) + 3.4)), float(z1), -2, 26]) for sd in (-1, 1) for z0, z1 in zip(zs, zs[1:])]; wl.append([-14., -13., 14., -13., -2, 26]); E_('walls', 0, 0, 0, w=wl)
# ---------------------------------------------------------------- the end of the ground: a jetty of planks over the gorge
def deckbox(x, z, w, d, y): W.box((x, y - .35, z), (w, .35, d), WOOD, bevel=.05); [W.beam((x + sx * w * .44, y - .3, z + sz * d * .4), (x + sx * w * .3, y - 7, z + sz * d * .2 - 2), .3, .3, RUST, solid=False) for sx in (-1, 1) for sz in (-1, 1)]
W.box((0, -2.2, EDGE - 3.5), (15.6, 2.22, 7.0), WOOD, bevel=.06); deckbox(0, EDGE - .5, 8, 7, .12)
# ---------------------------------------------------------------- stacks: a heap of big things with a flat top
def tower(x, z, top, r=2.9, seed=0, base=DEEP):
    q = np.random.RandomState(seed); g = base; core = r * .82; W.lathe((x, g, z), [(core * 1.5, 0), (core * 1.05, 6), (core, top - g - .5), (core, top - g - .3)], SILO, 14, smooth=False); y = top - 2.7
    with W.set(solid=False):
        while y > max(g + 1, top - 30):
            n = max(5, int(core * 2.2)); a0 = q.uniform(0, 360)
            for k in range(n):
                a = a0 + k * 360 / n; b = math.radians(a); f = BIG[q.randint(len(BIG))]
                with W.at(x + sin(b) * (core - .15), y + q.uniform(-.2, .3), z + cos(b) * (core - .15), R=yaw(a) @ rot(q.uniform(-7, 7), 0, q.choice([0, 0, 90, -90]) + q.uniform(-7, 7))): f(W, HUES[q.randint(len(HUES))])
            y -= 2.5
    W.cyl((x, top - .4, z), r, .4, WOOD.but(scale=2.2), 28, bevel=.08)
    with W.set(solid=False): W.lathe((x, top - .12, z), [(r + .02, 0), (r + .02, .09)], LINE, 28)
for i, ((x, y, z), r) in enumerate(((S1, 4.6), (S2, 4.4), (S3, 4.4))): tower(x, z, y, r, i + 3)
tower(TOP[0], TOP[2], TOP[1], TR, 9)
# ---------------------------------------------------------------- cranes. What moves is a piece of its own: src/places/heap.js carries it along with its hook
YELL = paint('#e8b23c', .55); WAYS = {}; Hh = 11.
def truss(a, b, w=1.1, m=YELL):
    a, b = V(*a), V(*b); d = b - a; L = np.linalg.norm(d); d /= L; s = np.cross(V(0, 1, 0), d); s /= np.linalg.norm(s); u = np.cross(d, s); n = max(2, int(L / w / 1.4)); C = [s * i * w / 2 + u * j * w / 2 for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    with W.set(solid=False):
        for c in C: W.beam(a + c, b + c, .14, .14, m)
        for i in range(n):
            for k in range(4): p, q = C[k], C[(k + 1) % 4]; W.beam(a + d * L * i / n + (p if i % 2 else q), a + d * L * (i + 1) / n + (q if i % 2 else p), .08, .08, m)
def trolley(id):      # built round (0, 0, 0) far below, the hook hangs at its foot
    i = len(WAYS); y = -120 - 20 * i; WAYS[id] = y
    with W.set(solid=False, group='own:' + id), W.at(0, y, 0):
        W.box((0, Hh - .2, 0), (1.9, .5, 1.5), YELL, bevel=.06); [W.cyl((sx * .75, Hh + .35, sz * .5), .22, .16, DARK, 12, R=rot(x=90)) for sx in (-1, 1) for sz in (-1, 1)]; W.beam((0, 1.0, 0), (0, Hh, 0), .09, .09, DARK); W.box((0, .75, 0), (.62, .75, .5), paint('#e0523c', .4), bevel=.08); W.dome((0, Hh - .32, .5), .16, .16, LINE, 10)
def gantry(id, p, q, T, ph, legs=()):
    p, q = V(*p), V(*q); d = (q - p) / np.linalg.norm(q - p); up = V(0, Hh + .95, 0); truss(p - d * 7 + up, q + d * 7 + up, 1.3); trolley(id); E_('hook', *p, id=id, go=dict(to=(q - p).round(3).tolist(), T=T, ph=ph)); s = np.cross(V(0, 1, 0), d); s /= np.linalg.norm(s)
    for k in legs:
        c = p + d * k + up
        for sd in (-1, 1): e = c + s * sd * 10; e[1] = DEEP; truss(c + s * sd * 1.2, e, 1.0, RUST)
gantry('h1', (0, 7.4, 100), (0, 9.4, 128), 10., .0, (-6, 34))
# the one that goes round: a mast, a long arm and its counterweight
CX, CZ, CR = 21., 160., 15.; HY2 = 13.2; truss((CX, DEEP, CZ), (CX, HY2 + Hh + 1, CZ + .01), 1.9, YELL); E_('hook', CX, HY2, CZ - CR, id='h2', ride=dict(c=[CX, CZ], r=CR, T=15., ph=.5)); trolley('h2'); WAYS['jib'] = -120 - 20 * len(WAYS)
with W.set(group='own:jib'), W.at(0, WAYS['jib'], 0): truss((0, 0, -7), (0, 0, CR + 2), 1.2); W.box((0, -.9, -7.4), (2.2, 2.0, 2.0), M('concrete', '#b9ada0', 2.), bevel=.06, solid=False); W.box((1.1, -1.7, 1.4), (1.5, 1.8, 1.8), paint('#e0523c', .4), bevel=.1, solid=False); W.beam((0, .6, 0), (0, 4.4, 0), .3, .3, YELL, solid=False); W.beam((0, 4.3, 0), (0, .6, CR), .06, .06, DARK, solid=False); W.beam((0, 4.3, 0), (0, .6, -7), .06, .06, DARK, solid=False)
# the high one stands still: only Dennis 2's shove on the line gets him up there
h3 = (42., 14.7, 176.); E_('hook', *h3, id='h3'); truss((29, h3[1] + 5.6, h3[2]), (55, h3[1] + 5.6, h3[2]), 1.2); [truss((x, DEEP, h3[2]), (x, h3[1] + 5, h3[2] + .01), 1.2, RUST) for x in (29.6, 54.4)]
with W.set(solid=False): W.beam((h3[0], h3[1] + .5, h3[2]), (h3[0], h3[1] + 5.4, h3[2]), .09, .09, DARK); W.box((h3[0], h3[1] + .75, h3[2]), (.62, .75, .5), paint('#e0523c', .4), bevel=.08)
UX = V(TOP[0] - S3[0], 0, TOP[2] - S3[2]); LL = np.linalg.norm(UX); UX /= LL; at = lambda s, y: tuple(V(S3[0], y, S3[2]) + UX * s)
gantry('h4', at(15, 22.2), at(25, 24.), 7., .0, (-5,)); gantry('h5', at(52, 27.6), at(42, 26.6), 7., .0, (-6,))
# ---------------------------------------------------------------- up there: the last yard, and the Squeeze behind it
with W.at(TOP[0], TOP[1], TOP[2]):
    t_ = 0.
    while t_ < 360:
        a = math.radians(t_); t_ += rnd.uniform(5.5, 8.5) if rnd.rand() < .72 else rnd.uniform(20, 34); p = V(sin(a), cos(a)); k = p @ -UX[[0, 2]]; p = p * (TR - rnd.uniform(.9, 1.7))
        if k < .86 and p[1] < TR * .84:      # open where he comes from and where he goes on
            f = [washer, telly, tub, drum, fridge][rnd.randint(5)]
            with W.at(p[0], -rnd.uniform(0, .12), p[1], R=yaw(t_ + 180 + rnd.uniform(-50, 50)) @ rot(rnd.uniform(-5, 5), 0, rnd.uniform(-6, 6))): f(W, RNDH())
            if rnd.rand() < .5 and f in (washer, telly):
                with W.at(p[0], 1.5, p[1], R=yaw(rnd.uniform(0, 360)) @ rot(rnd.uniform(-8, 8), 0, rnd.uniform(-8, 8))): [telly, tub, washer][rnd.randint(3)](W, RNDH())
            q = p * 1.05; W.put('h_' + ('sofa', 'telly', 'tub', 'fridge')[rnd.randint(4)], q[0], rnd.uniform(-1.4, -.5), q[1], R=rot(rnd.uniform(-40, 40), rnd.uniform(0, 360), rnd.uniform(-40, 40)), size=rnd.uniform(.9, 1.3), tint=HUES[rnd.randint(len(HUES))])
    for x, z, a, f in ((-6, 1, 30, washer), (7, -2, -30, telly), (1, 7, 0, sofa)):
        with W.at(x, 0, z, a): f(W, RNDH())
# the Squeeze: a press as high as a tower, between two pillars. Its block goes up and down by itself (own:press)
PX, PZ = -34., 372.; PINK, WH = M('panel', '#f0a6bd', 6., wear=.15), M('panel', '#f2efe9', 7., wear=.12)
with W.set(solid=False), W.at(PX, DEEP, PZ, 172):
    W.box((0, 0, 0), (74, 16, 40), WH, bevel=1.2); [W.box((sx * 30, 14, 0), (13, 112, 26), WH, bevel=1.4) for sx in (-1, 1)]; [W.box((sx * 30, 14 + i * 22, 13.2), (13.4, 2.2, .6), PINK, bevel=.1) for sx in (-1, 1) for i in range(1, 5)]; [W.box((sx * 26.5, 118, 0), (31, 18, 32), WH, bevel=.6, solid=True) for sx in (-1, 1)]; [W.box((sx * 20.6, 123, 16.2), (19, 4, .6), PINK, bevel=.1) for sx in (-1, 1)]; [W.cyl((sx * 14, 88, 0), 3.2, 32, STEEL, 18) for sx in (-1, 1)]; [W.dome((sx * 38, 136, 12), 1.6, 1.6, M('plain', '#ff7aa8', 1, 1.), 12) for sx in (-1, 1)]
    W.box((0, 16, 0), (42, 7, 26), PILE, bevel=1.)
# its roof: plates with seams, hatches and pipes, a rail round the edge, and somebody has been up here before
with W.at(PX, DEEP + 136, PZ, 172), W.set(solid=False):
    q = np.random.RandomState(5); PL = [M('panel', h, 3., wear=.35, dirt=.3) for h in ('#a9a39c', '#b5aea5', '#9c968f', '#ae9ca0')]
    for i in (0, 1, 2, 3, 8, 9, 10, 11):
        for j in range(5): W.box((-38.5 + i * 7, 0, -12.8 + j * 6.4), (6.86, .05, 6.26), PL[q.randint(4)], bevel=.02)
    for sd in (-1, 1):
        for sx in (-1, 1):
            W.beam((sx * 41, 1.1, sd * 15.4), (sx * 11.6, 1.1, sd * 15.4), .10, .10, PINK); W.beam((sx * 41, .6, sd * 15.4), (sx * 11.6, .6, sd * 15.4), .06, .06, STEEL); [W.beam((x, 0, sd * 15.4), (x, 1.15, sd * 15.4), .10, .10, STEEL) for x in np.linspace(sx * 41, sx * 11.6, 9)]
            W.box((sx * 27.5, .03, sd * 14.2), (27, .04, .5), M('paintwood', '#e6b657', 2., wear=.5), bevel=0)
    # the two edges of the gap in the middle: a strip in yellow and black
    for sx in (-1, 1):
        W.box((sx * 12.5, 0, 0), (2.9, .05, 31.), PL[1], bevel=.02); [W.box((sx * 11.7, .05, -14.6 + i * 1.62), (1.2, .03, .81), M('paintwood', '#e6b657', 2., wear=.4), bevel=0) for i in range(19)]
    W.pipe([(41, .5, -8), (36, .5, -8), (36, .5, -13), (24, .5, -13)], .35, RUST, 9); [W.cyl((x, 0, z), .9, 1.6, STEEL, 16) for x, z in ((-38, 12), (-35.4, 12.6), (38, 10))]; W.pipe([(-39, 0, -13), (-39, 9, -13)], .12, STEEL, 6); W.dome((-39, 9, -13), .4, .4, M('plain', '#ff7aa8', 1, 1.), 10)
with W.at(-1., 100.05, 377., 230): sofa(W, '#57a39c')
with W.at(-4., 100.05, 379.6, 200): telly(W, '#e6b657')
with W.set(solid=False), W.at(-3., 100.05, 382.2, 172):
    W.beam((-3.4, 0, 0), (-3.4, 3.6, 0), .10, .10, WOOD); W.beam((3.4, 0, 0), (3.4, 3.6, 0), .10, .10, WOOD); W.pipe([(-3.4, 3.5, 0), (0, 3.1, 0), (3.4, 3.5, 0)], .025, DARK, 5); [W.box((-2.4 + i * 1.2, 2.0 + abs(i - 2) * .1, 0), (.9, 1.2, .03), CLOTH.but(tint=rgb(HUES[i])), bevel=0) for i in range(5)]
WAYS['press'] = -420
with W.set(solid=False, group='own:press'), W.at(0, -420, 0): W.box((0, 0, 0), (46, 24, 30), WH, bevel=1.6); W.box((0, 1.5, 0), (47, 3, 31), PINK, bevel=.3); W.box((0, 12, 15.2), (30, 5, .5), M('plain', '#7af0ff', 1, .8), bevel=.1)
# the piece between the two halves of that roof is its head (src/places/squeeze.js): one round eye with two lids and two brows, a boom with a hook of its own, a neck, and two fists on long arms. Each built round its own middle, far below
CYAN = M('plain', '#35b4cf', 1, .42); INK = M('plain', '#0b2230', 1.); GREY = M('panel', '#6b6f7a', 3., wear=.3); own = lambda id, y: (WAYS.__setitem__(id, y), W.set(solid=False, group='own:' + id), W.at(0, y, 0))[1:]
def piece(id, y):
    from contextlib import ExitStack
    c = ExitStack(); [c.enter_context(q) for q in own(id, y)]; return c
with piece('head', -860):
    W.box((0, -9, 0), (20, 18, 16), WH, bevel=1.6); [W.box((sx * 8.75, -4, 8.1), (2.6, 4, .5), PINK, bevel=.1) for sx in (-1, 1)]; [W.box((sx * 10.1, -4, 0), (.5, 4, 15), PINK, bevel=.1) for sx in (-1, 1)]; W.cyl((0, 0, 8), 7.5, 1.4, PINK, 40, R=rot(x=90)); W.cyl((0, 0, 9.0), 6.0, .5, DARK, 40, R=rot(x=90)); W.cyl((0, 0, 9.3), 5.5, .5, CYAN, 40, R=rot(x=90)); W.box((0, -8.4, 8.2), (11, 1.1, .4), DARK, bevel=.1); [W.box((x, -8.3, 8.45), (.9, .9, .3), STEEL, bevel=.08) for x in np.linspace(-4.6, 4.6, 8)]
    [W.cyl((sx * 10, 5, 0), 2.6, 2.4, GREY, 24, R=rot(z=-90 * sx)) for sx in (-1, 1)]; [W.dome((sx * 7.5, 9, 4), 1.1, 1.1, M('plain', '#ff7aa8', 1, 1.), 12) for sx in (-1, 1)]
    [W.beam((sx * 3.4, 9, -5), (sx * 1.0, 13.2, 15.6), .5, .5, PINK) for sx in (-1, 1)]; W.beam((0, 9, -7), (0, 13.6, 4), .4, .4, STEEL); truss((-8.6, 13.2, 16), (8.6, 13.2, 16), 1.1)
with piece('hook0', -890): W.box((0, 9., 0), (1.9, .5, 1.5), YELL, bevel=.06); W.beam((0, 1.0, 0), (0, 9., 0), .09, .09, DARK); W.box((0, .75, 0), (.62, .75, .5), paint('#e0523c', .4), bevel=.08); W.dome((0, 8.9, .5), .16, .16, LINE, 10)
for k, sd in (('lidA', 1), ('lidB', -1)):
    with piece(k, -910 - 14 * (sd < 0)): W.box((0, 0 if sd > 0 else -5.5, 0), (10.6, 5.5, .7), WH, bevel=.25); W.box((0, .25 if sd > 0 else -.95, .1), (10.7, .7, .8), PINK, bevel=.1)
for k, sd in (('browA', -1), ('browB', 1)):
    with piece(k, -940 - 10 * (sd > 0)): W.box((0, -.7, 0), (6.6, 1.4, 1.5), PINK, bevel=.4)
for k, L in (('crack1', ((-.8, 5.2, .6, 2.6), (.6, 2.6, -1.0, .4), (.6, 2.6, 3.0, 1.6), (-1.0, .4, -.2, -1.2))), ('crack2', ((3.6, -4.0, 1.4, -1.6), (1.4, -1.6, -.2, -1.2), (1.4, -1.6, 3.8, .2), (-.2, -1.2, -2.4, -2.6), (-2.4, -2.6, -4.6, -2.0), (-2.4, -2.6, -2.0, -4.8)))):
    with piece(k, -965 - 15 * (k == 'crack2')): [W.beam((a, b, 0), (c, d, 0), .26, .12, DARK) for a, b, c, d in L]
with piece('pupil', -1120): W.cyl((0, 0, 0), 2.7, .16, INK, 32, R=rot(x=90)); W.cyl((-.95, 1.0, .1), .55, .06, M('plain', '#e8fbff', 1, .9), 16, R=rot(x=90)) # it looks at him, and he stands out against it
with piece('neck', -1000): W.cyl((0, 0, 0), 2.6, 1., STEEL, 24)
with piece('ring', -1006): W.cyl((0, -.6, 0), 3.4, 1.2, PINK, 24)
for i, k in enumerate(('fistA', 'fistB')):
    with piece(k, -1020 - 16 * i): W.box((0, .5, 0), (5.4, 4.3, 5.4), WH, bevel=.55); W.box((0, 0, 0), (5.0, .7, 5.0), DARK, bevel=.1); W.box((0, 2.2, 0), (5.6, 1.0, 5.6), PINK, bevel=.12); W.cyl((0, 4.8, 0), 1.7, 1.2, GREY, 20); [W.box((x, .9, 2.75), (.9, .9, .3), DARK, bevel=.1) for x in (-1.6, 0, 1.6)]
    for j, n in enumerate(('up', 'fore')):
        with piece(n + 'AB'[i], -1060 - 8 * i - 4 * j): W.cyl((0, 0, 0), 1.15 if j == 0 else .8, 1., GREY if j == 0 else STEEL, 18)
    with piece('elbow' + 'AB'[i], -1080 - 8 * i): W.cyl((-1.3, 0, 0), 1.75, 2.6, PINK, 22, R=rot(z=-90)); W.cyl((-1.5, 0, 0), .8, 3., DARK, 16, R=rot(z=-90))
with piece('cube', -1100): W.box((0, 0, 0), (2.2, 2.2, 2.2), WH, bevel=.12); W.box((.3, .5, .1), (2.1, .7, 2.2), PINK, bevel=.1); W.cyl((-.2, 1.2, 1.1), .62, .12, CYAN, 20, R=rot(x=84, y=8)); W.cyl((-.2, 1.22, 1.17), .3, .1, INK, 16, R=rot(x=84, y=8)); W.box((.6, -.02, -.5), (1.1, .8, 1.3), GREY, bevel=.08); W.box((-.8, 1.5, -.5), (.7, .75, .9), YELL, bevel=.08); W.beam((-1.0, .3, 1.14), (1.0, .8, 1.14), .12, .1, STEEL)
E_('hook', PX, -500, PZ, id='hook0')
# ---------------------------------------------------------------- the second climb: over beds, past two magenta points, up between padded walls, over baskets that sink, round the big wheel, and on to the roof of the Squeeze
B1, B2, B3 = (-13., 20., 278.5), (-10., 23.5, 295.), (3., 27., 307.); T1, T2, T3, T4, T5 = (17., 31.5, 316.), (-42., 46., 322.), (-42., 60., 339.2), (11., 64., 336.), (51., 80., 336.); G1, G2, G3 = (4., 42., 319.), (-20., 50., 322.), (8., 106., 363.)
WHL, WR, WN, WT = (30., 72., 336.), 10., 8, 26.; K1, B4, ROOF = (37., 88.4, 343.), (20., 85., 352.), (-6., 100., 366.)
SOFT = 40; PADB = [rgb('#7f9fc9'), rgb('#d98fa3'), rgb('#57a39c'), rgb('#e6b657')]
def mattress(w, c, sx, sz, h=.62, k=0, R=None, solid=True, tag=None):       # stripes along it, seams and buttons; c: the middle of its underside
    with w.at(*c, R=np.eye(3) if R is None else R), w.set(solid=solid, tag=tag):
        w.box((0, 0, 0), (sx, h, sz), CLOTH.but(tint=rgb('#f3ead6')), bevel=.16)
        with w.set(solid=False):
            n = max(3, int(sx / .75))
            for i in range(0, n, 2): w.box(((i + .5 - n / 2) * sx / n, h - .03, 0), (sx / n * .8, .05, sz - .3), CLOTH.but(tint=PADB[k % 4]), bevel=.01)
            for y in (.10, h - .12):
                for sd in (-1, 1): w.box((0, y, sd * sz / 2), (sx - .3, .07, .06), CLOTH.but(tint=PADB[k % 4]), bevel=.02); w.box((sd * sx / 2, y, 0), (.06, .07, sz - .3), CLOTH.but(tint=PADB[k % 4]), bevel=.02)
            for i in range(1, n):
                for j in range(1, int(sz / .9)): w.dome(((i - n / 2) * sx / n, h, (j - int(sz / .9) / 2) * sz / int(sz / .9)), .07, .04, DARK, 6)
def bedstead(w, sx, sz, h=.62):       # the brass ends of a big bed, and a pillow
    with w.set(solid=False):
        for sd, y in ((-1, 1.0), (1, .55)):
            z = sd * (sz / 2 + .12); w.pipe([(-sx / 2, -1.0, z), (-sx / 2, h + y, z), (-sx * .3, h + y + .4, z), (sx * .3, h + y + .4, z), (sx / 2, h + y, z), (sx / 2, -1.0, z)], .09, LAMPB, 7); [w.beam((x * sx / 6, -.2, z), (x * sx / 6, h + y + .25, z), .07, .07, LAMPB) for x in (-2, -1, 0, 1, 2)]; [w.dome((x * sx / 2, h + y, z), .15, .22, LAMPB, 8) for x in (-1, 1)]
LAMPB = paint('#d9a640', .3)
BR = 3.1
for i, (x, y, z) in enumerate((B2, B3, B4)):
    tower(x, z, y - 1.24, 2.5, 20 + i)
    with W.at(x, y - 1.24, z, (12, -40, 70)[i]): mattress(W, (0, 0, 0), 5.9, 5.9, .62, i, rot(0, 5, 0)); mattress(W, (0, .62, 0), 5.9, 5.9, .62, i + 1); bedstead(W, 6.0, 6.0, 1.24)
    E_('bed', x, y, z, id=f'b{i + 2}', r=BR)
WAYS['b1'] = -520
with W.set(solid=False, group='own:b1'), W.at(0, -520, 0): mattress(W, (0, -.62, 0), 5.9, 5.9, .62, 3); W.box((0, -.86, 0), (6.1, .24, 6.1), WOOD, bevel=.04); bedstead(W, 6.0, 6.0, 0); [W.beam((sx * 3.0, -.7, sz * 3.0), (0, 13., 0), .07, .07, DARK) for sx in (-1, 1) for sz in (-1, 1)]; W.beam((0, 13., 0), (0, 21., 0), .12, .12, DARK); W.box((0, 12.7, 0), (.9, .9, .7), paint('#e0523c', .4), bevel=.08)
E_('bed', *B1, id='b1', r=BR, after='top', low=26., size=[5.9, .62, 5.9])
truss((B1[0] - 24, B1[1] + 21.5, B1[2] + 3), (B1[0] + 24, B1[1] + 21.5, B1[2] + 3), 1.4); [truss((B1[0] + s * 23, DEEP, B1[2] + 3), (B1[0] + s * 23, B1[1] + 21, B1[2] + 3.01), 1.3, RUST) for s in (-1, 1)]
for i, (t, r) in enumerate(((T1, 4.4), (T2, 4.4), (T4, 4.4), (T5, 4.4))): tower(t[0], t[2], t[1], r, 30 + i)
tower(T3[0], T3[2], T3[1], 7., 37)
def point(id, p, way, arm, **k):      # a magenta point, and the arm that holds it from behind
    E_('hook', *p, id=id, reel=True, way=way, **k); a, b = V(*p), V(*arm)
    with W.set(solid=False): W.beam((a[0], a[1] + .9, a[2]), (a[0], a[1] + 6.2, a[2]), .08, .08, DARK)
    truss((a[0], a[1] + 6.9, a[2]), (b[0], a[1] + 6.9, b[2] + .01), 1.1); truss((b[0], DEEP, b[2]), (b[0], a[1] + 8, b[2] + .01), 1.3, RUST)
point('g1', G1, [-1., .1], (4., 0, 334.), len=16, out=8., up=9.5); point('g2', G2, [-1., 0.], (-20., 0, 310.), len=15, out=8., up=9.5)
# padded walls: two wardrobes as high as a house, mattresses nailed to what faces the gap
SX, SZ, SW = T2[0], 329.0, 4.6
for sd in (-1, 1):
    W.box((SX + sd * (SW / 2 + 1.2), T2[1] - 2.6, SZ + .2), (1.2, T3[1] - T2[1] + 4.8, 4.8), WOOD.but(tint=rgb('#a8704a')), bevel=.06); W.box((SX + sd * (SW / 2 + 1.2), T3[1] + 2.2, SZ + .2), (1.5, .3, 5.1), WOOD, bevel=.05, solid=False)
    for i in range(6): mattress(W, (SX + sd * (SW / 2 + .6), T2[1] - .4 + i * 2.5, SZ + .1), 2.4, 4.3, .6, i, rot(z=90 * sd), tag=SOFT)
W.box((SX, T2[1] - 2.6, SZ + 2.7), (SW + 3.4, T3[1] - T2[1] + 2.58, .6), WOOD.but(tint=rgb('#94603f')), bevel=.02); [W.box((SX, T2[1] + 1.5 + i * 3.2, SZ + 2.36), (SW, .16, .12), LINE, bevel=.02, solid=False) for i in range(4)]
# baskets: half a wardrobe on four ropes. Whoever stands in one goes down with it
SINKS = ((-27., 60.6, 337.), (-14.5, 62.0, 333.), (-3., 63.4, 336.5))
for i, p in enumerate(SINKS):
    y = -560 - 30 * i; WAYS[f's{i}'] = y; WAYS[f'r{i}'] = y - 14
    with W.set(solid=False, group=f'own:s{i}'), W.at(0, y, 0): W.box((0, -.3, 0), (3.6, .3, 3.6), WOOD, bevel=.05); [W.box((sx * 1.75, -.34, 0), (.16, .42, 3.7), paint(HUES[i], .3), bevel=.03) for sx in (-1, 1)]; [W.box((0, -.34, sz * 1.75), (3.7, .42, .16), paint(HUES[i], .3), bevel=.03) for sz in (-1, 1)]; [W.beam((sx * 1.7, 0, sz * 1.7), (0, 4.4, 0), .06, .06, DARK) for sx in (-1, 1) for sz in (-1, 1)]; W.box((0, 4.2, 0), (.6, .5, .5), YELL, bevel=.06)
    with W.set(solid=False, group=f'own:r{i}'), W.at(0, y - 14, 0): W.beam((0, 0, 0), (0, 1., 0), .10, .10, DARK)
    E_('sink', *p, id=f's{i}', size=[3.6, .34, 3.6])
truss((-36., 75.5, 340.), (4., 75.5, 340.), 1.4); [truss((p[0], 75.5, p[2] - .4), (p[0], 75.5, 340.4), .9) for p in SINKS]; [truss((x, DEEP, 341.5), (x, 76, 341.51), 1.4, RUST) for x in (-35.5, 3.5)]
# the big wheel: one rim behind the seats, a hub like the door of a washing machine
WAYS['wheel'] = -700
with W.set(solid=False, group='own:wheel'), W.at(0, -700, 0):
    for r_, w_ in ((WR, .24), (WR - 1.5, .13)): W.pipe([(sin(a) * r_, cos(a) * r_, 2.6) for a in np.linspace(0, 2 * pi, 49)], w_, paint('#e2487f', .25), 8, ends=False)
    for k in range(WN): a = k * 2 * pi / WN; W.beam((0, 0, 2.6), (sin(a) * WR, cos(a) * WR, 2.6), .22, .22, paint('#efe3c8', .3)); a += pi / WN; W.beam((sin(a) * 2.4, cos(a) * 2.4, 2.6), (sin(a) * WR, cos(a) * WR, 2.6), .10, .10, STEEL); W.dome((sin(a) * WR, cos(a) * WR, 2.3), .2, .2, LINE, 8)
    W.cyl((0, 0, 1.9), 2.6, 1.2, paint('#efe3c8', .3), 28, R=rot(x=90)); W.cyl((0, 0, 1.6), 2.1, .5, STEEL, 28, R=rot(x=90)); W.cyl((0, 0, 1.45), 1.7, .4, GLASS, 28, R=rot(x=90))
for k in range(WN):
    WAYS[f'c{k}'] = y = -740 - 12 * k
    with W.set(solid=False, group=f'own:c{k}'), W.at(0, y, 0): W.box((0, -.3, 0), (3.4, .3, 3.2), WOOD, bevel=.05); W.box((0, -.42, 0), (3.5, .2, 3.3), paint(HUES[k % 7], .3), bevel=.05); [W.beam((sx * 1.5, -.2, 1.5), (0, 0, 2.6), .12, .12, STEEL) for sx in (-1, 1)]
truss((WHL[0], DEEP, WHL[2] + 5.2), (WHL[0], WHL[1] + 1.4, WHL[2] + 5.21), 2.2); W.cyl((WHL[0], WHL[1], WHL[2] + 4.9), .5, 2.2, DARK, 14, R=rot(x=90), solid=False)
E_('wheel', *WHL, id='wheel', r=WR, n=WN, T=WT, size=[3.4, .42, 3.2])
# all of it once more in a row: a swing with a shove, a bed, a point, and the roof
E_('hook', *K1, id='k1'); truss((K1[0], K1[1] + 6.6, K1[2]), (K1[0], K1[1] + 6.6, K1[2] + 15), 1.1); truss((K1[0], DEEP, K1[2] + 14), (K1[0], K1[1] + 7.6, K1[2] + 14.01), 1.4, RUST)
with W.set(solid=False): W.beam((K1[0], K1[1] + .5, K1[2]), (K1[0], K1[1] + 6.3, K1[2]), .09, .09, DARK); W.box((K1[0], K1[1] + .75, K1[2]), (.62, .75, .5), paint('#e0523c', .4), bevel=.08)
point('g3', G3, [-.85, .3], (14., 0, 384.), len=18, out=8., up=8.)
# ---------------------------------------------------------------- hills of old things: strewn everywhere he does not walk
def spot(x0, x1, z0, z1, k=1.5):
    def f():
        while True:
            x, z = rnd.uniform(x0, x1), rnd.uniform(z0, z1)
            if z > EDGE + 2 or abs(x) > float(half(np.array(z))) + k or z < -14: return x, z
    return f
litter(110, spot(-34, 34, -34, 90), (.7, 1.0), .16, ('tyre', 'pot', 'drum', 'telly', 'tub'))
def mounds(count, sp, r0, r1, **k):      # they keep their distance, so that the slope is seen between them
    L = []
    for _ in range(count * 30):
        if len(L) >= count: break
        x, z = sp(); r = rnd.uniform(r0, r1)
        if all(math.hypot(x - a, z - b) > (r + c) * .92 for a, b, c in L): L.append((x, z, r)); mound(x, z, r, **k)
mounds(46, spot(-30, 30, -30, 90, 3.6), 2.0, 3.6, h=.62); mounds(44, spot(-58, 58, -58, 94, 15), 3.4, 6.0, big=1.25, n=26); mounds(46, spot(-80, 95, 104, 296), 4., 8., big=1.7, n=30); mounds(50, spot(-170, 170, -100, 400, 62), 7., 13., far=True, big=2.6, n=34)
# great piles that stand out of the gorge and behind the hills
for i, (x, z, r, h) in enumerate(((-34, 118, 13, 34), (-46, 168, 18, 50), (74, 128, 17, 46), (84, 206, 24, 74), (-60, 226, 20, 62), (30, 262, 13, 40), (-96, 110, 26, 58), (110, 60, 28, 60), (-84, 30, 24, 40), (62, 300, 26, 84), (-100, 300, 34, 96), (120, 330, 40, 90), (78, 380, 22, 60), (-70, -50, 26, 44), (60, -60, 26, 40))):
    b = min(G(x, z), 0) - 2 if z > 96 else G(x, z) - 6; q = np.random.RandomState(40 + i); a0 = q.uniform(0, 6.28)
    for k, (d, kr, kh) in enumerate(((0, .82, .84), (.55, .72, .62), (.62, .66, .44), (.5, .7, .30))):
        a1 = a0 + k * 2.2; cx, cz, rr, hh = x + sin(a1) * d * r, z + cos(a1) * d * r, r * kr, h * kh
        with W.set(solid=False): W.blob((cx, b, cz), (rr, hh, rr), HEAPSOIL.but(scale=4.), seed=i * 5 + k, rough=.16, f=1.8, seg=34)
        for _ in range(int(26 + rr * hh * .34)):
            a, t = q.uniform(0, 2 * pi), math.acos(q.uniform(.02, 1.)); n = V(sin(a) * sin(t), cos(t), cos(a) * sin(t)); p = n * V(rr, hh, rr) * .955; up = n / V(rr, hh, rr); up = up / np.linalg.norm(up) + V(0, .35, 0); up /= np.linalg.norm(up); f_ = np.cross(up, V(cos(a), .01, -sin(a))); f_ /= np.linalg.norm(f_)
            W.put('j_' + ('fridge', 'sofa', 'telly', 'tub', 'drum', 'fridge', 'telly')[q.randint(7)], cx + p[0], b + p[1] - .5, cz + p[2], R=np.stack([np.cross(up, f_), up, f_], 1) @ rot(q.uniform(-24, 24), q.uniform(0, 360), q.uniform(-24, 24)), size=q.uniform(1.4, 1.8 + r * .06), tint=dim(HUES[q.randint(len(HUES))], q.uniform(.45, .95)))
# ---------------------------------------------------------------- what happens where
E_('start', 0, G(0, -2), -2, 0); C_ = lambda x, y, z, id, a=0, r=4.: E_('check', x, y, z, a, id=id, r=r); C_(0, G(0, -2), -2, 'heap'); C_(0, G(0, 42), 42, 'yard', r=6.); C_(0, .1, 85, 'gorge', r=5.); C_(*S1, 'stack'); C_(*S2, 'arm'); C_(*S3, 'high'); C_(TOP[0] - UX[0] * 13, TOP[1], TOP[2] - UX[2] * 13, 'top', math.degrees(math.atan2(UX[0], UX[2])), 6.)
for t, id in ((T1, 'soft'), (T2, 'walls'), (T3, 'baskets'), (T4, 'wheel'), (T5, 'last')): E_('check', *t, 0, id=id, r=8.5 if id == 'baskets' else 4.4)
E_('check', *ROOF, 0, id='squeeze', r=9.); [E_('say', *t, id=i, r=8.) for t, i in ((T2, 'p_walls'), (T3, 'p_baskets'), (ROOF, 'p_roof'))]
E_('say', 0, 0, 4, id='p_hello', r=6.); E_('say', 0, 0, 24, id='p_robots', r=6.); E_('say', 0, 0, 84, id='p_hooks', r=6.); E_('say', *S2, id='p_push', r=4.5); E_('pickup', 0, G(0, 43.5), 43.5, what='spin')
E_('zone', 0, 0, YZ, id='yard', size=[YR - 1, 14, YR - 1], round=1, music='fight'); E_('zone', PX, 100.05, PZ, id='squeeze', size=[43, 12, 43], round=1, boss=1, music='boss'); E_('zone', TOP[0], TOP[1], TOP[2], id='top', size=[TR - 1.4, 16, TR - 1.4], round=1, music='fight')
foe = lambda t, x, z, zn, w_, y=.05: E_('foe', x, y, z, 180, t=t, zone=zn, wave=w_)
for t, x, z, w_ in (('fetcher', -5, 74, 0), ('fetcher', 5, 74, 0), ('fetcher', 0, 77, 0), ('fetcher', -9, 70, 0), ('fetcher', 9, 70, 0), ('valet', -7, 76, 1), ('valet', 7, 76, 1), ('fetcher', -3, 78, 1), ('fetcher', 3, 78, 1), ('fetcher', -11, 66, 1), ('fetcher', 11, 66, 1), ('buzzer', -8, 76, 2), ('buzzer', 8, 76, 2), ('valet', 0, 77, 2), ('fetcher', -5, 78, 2), ('fetcher', 5, 78, 2)): foe(t, x, z, 'yard', w_)
for t, x, z, w_ in (('valet', -6, 6, 0), ('valet', 6, 6, 0), ('fetcher', -9, 2, 0), ('fetcher', 9, 2, 0), ('fetcher', 0, 10, 0), ('buzzer', -8, 8, 1), ('buzzer', 8, 8, 1), ('buzzer', 0, 11, 1), ('fetcher', -4, 9, 1), ('fetcher', 4, 9, 1), ('valet', -9, 0, 2), ('valet', 9, 0, 2), ('valet', 0, 9, 2), ('fetcher', -5, 10, 2), ('fetcher', 5, 10, 2), ('fetcher', -11, 4, 2), ('fetcher', 11, 4, 2)): foe(t, TOP[0] + x, TOP[2] + z, 'top', w_, TOP[1] + .05)
def crates(x, y, z, L):
    for i, t in enumerate(L): E_('crate', x + (i % 3) * 1.0 + (i // 3) * .1, (G(x, z) if y is None else y) + 0, z + (i // 3) * 1.0, i * 13, t=t)
crates(-6.4, None, 8.4, 'www'); crates(5.2, None, 20.5, 'wwmw'); crates(-6.2, None, 21, 'ww'); crates(-6, None, 45, 'waw'); crates(4.6, None, 45, 'waw'); crates(-14, None, 66, 'waa'); crates(12, None, 66, 'aaw'); crates(3.6, .02, 82, 'waw'); crates(S1[0] + 1.6, S1[1], S1[2] + 1.6, 'ww'); crates(S2[0] + 1.4, S2[1], S2[2] - 2, 'ww'); crates(S3[0] + 1, S3[1], S3[2] + 1.6, 'wa'); crates(TOP[0] - UX[0] * 13 + 3, TOP[1], TOP[2] - UX[2] * 13 + 3, 'waaw'); crates(TOP[0] + 9, TOP[1], TOP[2] + 6, 'aaw'); crates(T1[0] + 1.4, T1[1], T1[2] + 1.6, 'wa'); crates(T2[0] + 1.6, T2[1], T2[2] - 2.6, 'ww'); crates(T4[0] - .4, T4[1], T4[2] + 2.2, 'wm'); crates(T5[0] + 1, T5[1], T5[2] - 2.6, 'ww'); crates(3., 100.05, 361., 'asa'); crates(-70., 100.05, 365., 'asa'); crates(-66., 100.05, 384., 'aw')
# raccoons: who, where, which way, what they do
for w_, x, z, a, act in (('pip', 3.0, 4.6, -150, ''), ('nettle', 6.4, 12.0, -120, 'sit'), ('moss', -3.4, 24.8, 160, ''), ('cub', -4.9, 28.8, 40, ''), ('cub', 2.6, 15.6, -160, ''), ('old', -7.4, 5.6, 95, ''), ('moss', 7.6, 32.4, -110, ''), ('nettle', -5.8, 38.5, 60, '')): E_('folk', x, G(x, z), z, a, who=w_, act=act)
E_('fires', 0, 0, 0, L=[[x, round(G(x, z) + 1.1, 2), z] for x, z in FIRES])
def near(c):       # how far from where he goes: the ground of the first part, and only what stands high in the second
    old = np.maximum(np.abs(c[:, 0] - 8) - 62, np.maximum(c[:, 2] - 285, -30 - c[:, 2])); up = np.maximum(np.maximum(np.abs(c[:, 0] - 5) - 54, 24 - c[:, 1]), np.maximum(270 - c[:, 2], c[:, 2] - 368)); return np.maximum(0, np.minimum(old, up)) * 1.6
if __name__ == '__main__':
    quick = 'quick' in sys.argv; json.dump(dict(own=WAYS, Hh=Hh, press=[PX, DEEP, PZ, 172]), open('src/places/heap_own.json', 'w')); print(len(W.P), 'pieces', sum(len(p['t']) for p in W.P), 'triangles', len(W.ents), 'ents')
    if 'dry' in sys.argv:       # only what is solid, for the walk in node
        S = [p for p in W.P if p['solid']]; json.dump(dict(ents=W.ents, p=np.round(np.concatenate([p['v'][p['t']].reshape(-1) for p in S]), 4).tolist(), l=np.concatenate([np.full(len(p['t']), p['tag'] if p.get('tag') is not None else p['layer']) for p in S]).tolist(), stacks=[(0, .12, EDGE - .5, 3.5), (*S1, 4.6), (*S2, 4.4), (*S3, 4.4), (*TOP, TR), (*T1, 4.4), (*T2, 4.4), (*T3, 7.), (*T4, 4.4), (*T5, 4.4), (*ROOF, 9.)], beds=[B1, B2, B3, B4], sinks=SINKS, wheel=[*WHL, WR, WN, WT], shaft=[SX, SZ, SW], press=[PX, PZ]), open('/tmp/heap_col.json', 'w')); sys.exit()
    from PIL import Image
    Image.fromarray(np.zeros((8, 8), np.uint8)).save('public/heap_sea.png')
    W.finish('heap', fine=2., coarse=8., near=near, rays=20 if quick else 96, light=dict(az=212, el=36, sun=[1., .78, .57], sunI=4.4, sky=[1.15, 1.05, 1.2]), probe=((-60, -12, -20), (66, 116, 384), 6.))
