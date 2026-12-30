"""The Rust Sea, second place of the second story: a village of hermit crabs on a sandbank, then from wreck to wreck over red water, round the masts and down the anchor chains, and an old sea fort at the end. python3 bake/rust.py [dry|quick] -> public/rust.bin, rust_sea.png
z ahead, x to the left of who looks that way. The water is at y = 0."""
import sys, os, json
from worldkit import *
from worldkit import noise_
import signs
cos, sin, pi = math.cos, math.sin, math.pi; W = World(); E_ = W.ent; rnd = np.random.RandomState(23)
SAND, ROCK, RUST, STEEL = M('sand', '#e2a06c', 3.2), M('cliff', '#c98058', 5.), M('rusty', '#c9805a', 2.4), M('steel', '#aeb6ba', 1.8, wear=.3)
WOOD, DARK, ROPE = M('planks', '#c9a27a', 1.6, wear=.25), M('panel', '#3c444c', 1.6), M('wicker', '#d8b98a', .5); GLASS, LINE, WARM = M('plain', '#2f5a66', 1), M('plain', '#ffd27a', 1, 1.), M('plain', '#ffb765', 1, .9); CYAN = M('plain', '#7af0ff', 1, 1.); BRASS = M('steel', '#e0b04a', 1.4, wear=.1)
CLOTH = M('cloth', '#ffffff', 1.1); SAIL = M('canvas', '#efe2c6', 2.2); HUES = ['#e0725a', '#57a39c', '#e6b657', '#7f9fc9', '#d98fa3', '#8fb06c', '#efe3c8']
paint = lambda h, w=.4: M('panel', h, 3.2, wear=w); PINK, WH = M('panel', '#f0a6bd', 6., wear=.12), M('panel', '#f2efe9', 7., wear=.10); RND = lambda L=HUES: L[rnd.randint(len(L))]; dim = lambda h, k: rgb(h) * k
# ---------------------------------------------------------------- the way. Everything the walk in node, the rules and the looks need to know is in here
DOCK, P1, P2, G2 = (0., 2.6, 94.5, 3.6), (-19., 4.6, 129., 4.6), (22., 13., 183., 4.8), (22., 13., 211.)
LINER = (-14., 10., 312., 17.); T0 = (-14., 10., 327., 3.); S1, S2 = (-7., 11.2, 338.5), (1., 17.6, 348.5); T1, T2, BO, T3, T4 = (8., 24., 361., 4.4), (-31., 47., 393., 4.4), (-14., 47.4, 409., 11.), (5., 51., 426., 4.4), (12., 66., 499., 5.)
AR = (0., 14., 612., 25.)
def aim(q): return [q[0], q[1], q[2]]
#        id    x    ring  z    r   which way, where to
MASTS = [('m1', 3., 12.6, 112., 5., -1, [aim(P1)]), ('m2', -22., 15., 148., 5., 1, None), ('m3', 3., 18.4, 161., 5., -1, [aim(P2)]), ('m4', -10., 29.5, 373.5, 5., 1, [aim(T2)]), ('m5', 25., 61., 438., 5., -1, None), ('m6', 8., 66., 459., 5., 1, None), ('m7', 30., 70.5, 477., 5., -1, [aim(T4)])]
XY = {m[0]: [m[1], m[2], m[3]] for m in MASTS}; NEXT = dict(m2=['m3'], m5=['m6'], m6=['m7'])
C1 = [(22, 14.4, 215.5), (21, 13.2, 226), (15, 8.6, 243), (6, 5.4, 260), (-4, 5.6, 275), (-12, 9.4, 288), (-14, 12.2, 294.5)]; C2 = [(12, 67.2, 504.5), (11.6, 64, 513), (10, 53, 530), (6, 40, 548), (3, 28.6, 565), (.6, 20, 580), (0, 16.2, 588.5)]
# ---------------------------------------------------------------- the ground: a sandbank with the village on it, a neck, a round cove
def half(z): z = np.asarray(z, float); v = 16.5 + 2.2 * np.sin(z * .13); c = np.sqrt(np.maximum(18.5 ** 2 - (z - 74) ** 2, 0)); n = 7.2; q = np.where(z < 46, v, np.maximum(n, v + (n - v) * np.clip((z - 46) / 7, 0, 1))); return np.where((z > 54) & (z < 95), np.maximum(c, n), np.where(z >= 95, 0, q))
def out(x, z): x, z = np.asarray(x, float), np.asarray(z, float); return np.hypot(np.maximum(np.abs(x) - half(np.clip(z, -14, 91)), 0), np.maximum(np.maximum(-14 - z, z - 91), 0))
def ground(x, z): x, z = np.asarray(x, float), np.asarray(z, float); P = np.stack([x, 0 * x, z], -1); e = out(x, z); n = noise(P, .07); m = noise(P + V(0, 9, 0), .21); return 2.4 + .16 * m * np.clip((np.abs(x) - 3) / 4, 0, 1) - 8.6 * (1 - np.exp(-(np.maximum(e - .4, 0) / 12.) ** 1.35)) * (1 + .15 * n) + .05 * np.sin(x * 1.1 + z * 2.3 + 3 * n) * np.clip(e / 3, 0, 1)
G = lambda x, z: float(ground(x, z))
def earth(P): k = np.clip(.5 + .6 * noise(P * V(1, 0, 1), .10), 0, 1)[:, None]; a, b = rgb('#e9b184'), rgb('#d08a5c'); wet = np.clip((1.5 - P[:, 1]) / 1.4, 0, 1)[:, None]; return (a + (b - a) * k) * (1 - .38 * wet) * (1 + .10 * noise(P, .6)[:, None])
W.grid(-54, 54, -54, 118, 1.6, ground, SAND, tint=earth)
def gridmesh(P, m, tint=None, flip=False, **k):
    P = np.asarray(P, float); n, q = P.shape[:2]; du, dv = np.gradient(P, axis=0), np.gradient(P, axis=1); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9; N = -N if flip else N; i, j = [a.ravel() for a in np.meshgrid(np.arange(n - 1), np.arange(q - 1), indexing='ij')]; a, b, c, d = i * q + j, (i + 1) * q + j, (i + 1) * q + j + 1, i * q + j + 1
    t = np.r_[np.c_[a, b, c], np.c_[a, c, d]]; X = P.reshape(-1, 3); f = np.cross(X[t[:, 1]] - X[t[:, 0]], X[t[:, 2]] - X[t[:, 0]]); g = np.linalg.norm(f, axis=1) > 1e-7; t = t[g]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, q // 2], axis=0), axis=1))]; H = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[n // 2], axis=0), axis=1))]; uv = np.stack(np.broadcast_arrays(L[:, None], H[None]), -1).reshape(-1, 2); W.mesh(X, t[:, ::-1] if flip else t, uv, m, n=N.reshape(-1, 3), tint=None if tint is None else np.asarray(tint).reshape(-1, 3), **k)
# ---------------------------------------------------------------- ships. The deck of each is at y = 0 of its own frame, z towards the bow
def hull(L, B, K, hue, low='#a4583c', deck=WOOD, sheer=0., rake=.10, fine=2.2, stripe=None, lip=.55, seg=30, mat='panel', solid=True, wear=.45, stern=.30):
    """L long, B half as wide, K from the deck to the keel"""
    t = np.linspace(-1, 1, seg); u = np.linspace(0, 1, 12); T, U = np.meshgrid(t, u, indexing='ij'); f = np.maximum(T, 0); bk = np.maximum(-T, 0); b = B * (1 - f ** fine) * (1 - stern * bk ** 3); y1 = sheer * (f ** 2.2 + .5 * bk ** 2.5) + lip; kl = -K * (1 - .75 * f ** 5 - .35 * bk ** 4); fat = .42 + .9 * f ** 1.5; X = b * U ** fat; Y = kl + (y1 - kl) * U; Z = T * L / 2 + rake * L * U ** 1.4 * f ** 5
    m = M(mat, '#ffffff', 3.4, wear=wear, dirt=.3); top, lo = rgb(hue), rgb(low); w = np.clip((Y + K * .52 + .25 * np.sin(Z * .9)) / .35, 0, 1)[..., None]; C = lo + (top - lo) * w
    if stripe: s = np.clip(1 - np.abs(Y - y1 + .9) / .28, 0, 1)[..., None] ** .5; C = C + (rgb(stripe) - C) * (s > .4)
    with W.set(solid=solid):
        for sd in (1, -1): gridmesh(np.stack([sd * X, Y, Z], -1), m, C, flip=sd > 0)
        x_, z_, y_ = X[:, -1], Z[:, -1], y1[:, -1]                                # inside of the rail, its top, and the flat stern
        for sd in (1, -1): gridmesh(np.stack([np.stack([sd * np.maximum(x_ - .22, 0), y_, z_ - .1], -1), np.stack([sd * np.maximum(x_ - .22, 0), y_ - lip - .1, z_ - .1], -1)], 1), m, np.tile(top * .82, (seg, 2, 1)), flip=sd < 0); gridmesh(np.stack([np.stack([sd * (x_ + .06), y_ + .02, z_], -1), np.stack([sd * np.maximum(x_ - .28, 0), y_ + .02, z_ - .12], -1)], 1), WOOD, flip=sd < 0)
        bck = np.stack([np.stack([X[0], Y[0], Z[0]], -1), np.stack([-X[0], Y[0], Z[0]], -1)]); gridmesh(bck, m, np.stack([C[0], C[0]])); W.box((0, y_[0] - lip - .05, z_[0] + .12), (2 * x_[0] - .1, lip + .08, .22), WOOD, bevel=.03)
        k = x_ > .3; pts = [(float(a - .15), float(c - .05)) for a, c in zip(x_[k], z_[k])]; pts = pts + [(0., float(z_[-1] - .5))] + [(-a, c) for a, c in pts[::-1]]; W.slab(pts, -.35, 0, deck, bevel=0) if not sheer else gridmesh(np.stack([np.stack([-np.maximum(x_ - .15, 0), y_ - lip, z_], -1), np.stack([np.maximum(x_ - .15, 0), y_ - lip, z_], -1)], 1), deck)
def port(x, y, z, a, r=.34, m=GLASS):
    with W.at(x, y, z, a), W.set(solid=False): W.lathe((0, 0, 0), [(r + .10, 0), (r + .10, .06), (r, .09), (r - .02, .04)], BRASS, 14, R=rot(x=90)); W.cyl((0, 0, .0), r, .05, m, 14, R=rot(x=90))
def pole(x, z, y0, y1, r=.34, m=WOOD, seg=12): W.cyl((x, y0, z), r, y1 - y0, m, seg, r2=r * .72, bevel=.04)
def yard(y, w, r=.17, a=0): W.beam((-w * cos(a), y, w * sin(a)), (w * cos(a), y, -w * sin(a)), r, r, WOOD, solid=False)
def sail(x0, x1, y0, y1, z, belly=1.4, m=SAIL, torn=True, seed=0, hue=None):       # hangs from its yard, both sides are seen
    n = 9; q = np.random.RandomState(seed); u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n), indexing='ij'); edge = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, 5), q.uniform(.0, .38 if torn else .06, 5)); v2 = v * (1 - edge[:, None]); X = x0 + (x1 - x0) * u + (v2 - .5) * .0; Y = y1 + (y0 - y1) * v2; Z = z + belly * np.sin(u * pi) * np.sin(np.clip(v2 * 1.1, 0, 1) * pi * .9); P = np.stack([X, Y, Z], -1); old = W.flex; W.flex = .25; mm = m.but(tint=rgb(hue)) if hue else m
    with W.set(solid=False): gridmesh(P, mm); gridmesh(P + V(0, 0, .03), mm, flip=True)
    W.flex = old
def rope(a, b, sag=.4, r=.035, m=DARK): a, b = V(*a), V(*b); W.pipe([a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0) for t in np.linspace(0, 1, 9)], r, m, 5, solid=False)
# what moves is a piece of its own, built round (0, 0, 0) far below; src/places/rust.js carries it to where it is
WAYS = {}
def own(id): y = -200 - 40 * len(WAYS); WAYS[id] = y; return W.set(solid=False, group='own:' + id), W.at(0, y, 0)
def ringmast(id, x, y, z, r, s, aims, foot=-7., top=9., hue='#efe3c8', a=0., rise=None, w=5.2, crow=False):
    """a mast with a ring that runs round it, and the yards over it with what is left of a sail"""
    up = y + (rise or 0); pole(x, z, foot, up + top, .42 if up < 40 else .34)
    with W.at(x, 0, z, a), W.set(solid=False): yard(up + 4.6, w); sail(-w * .92, w * .92, up + 5., up + 8.4, .3, 1.2, seed=int(z), hue=hue); yard(up + 8.6, w * .8); W.lathe((0, up + top, 0), [(.42, 0), (.5, .2), (.3, .5), (0, .62)], BRASS, 12); [W.lathe((0, y + h, 0), [(.40, -.12), (.52, -.08), (.52, .08), (.40, .12)], BRASS, 16) for h in ((-.42, .42) if not rise else (-.42, rise + .42))]; W.pipe([(0, up + 8.6, 0), (w * .8, up + 8.6, 0), (w, up + 4.6, 0)], .03, DARK, 5); [rope((sx * w * .95, up + 4.6, 0), (sx * .2, up + top - .3, 0), .1) for sx in (-1, 1)]
    E_('hook', x, y, z, id=id, len=6.2, mast=dict(r=r, s=s, **(dict(rise=rise, v=4.4) if rise else {})), aims=aims or [XY[n] for n in NEXT[id]])
    g, at_ = own(id)
    with g, at_: W.lathe((0, 0, 0), [(.50, -.16), (.66, -.12), (.66, .12), (.50, .16)], BRASS, 18); W.box((0, -.12, .80), (.30, .24, .40), BRASS, bevel=.04); W.pipe([(.24 * sin(q), .24 * cos(q), 1.18) for q in np.linspace(0, 2 * pi, 13)], .055, BRASS, 7)
    g, at_ = own(id + 'lit')
    with g, at_: W.lathe((0, 0, 0), [(.67, -.07), (.74, -.05), (.74, .05), (.67, .07)], CYAN, 18); W.pipe([(.24 * sin(q), .24 * cos(q), 1.18) for q in np.linspace(0, 2 * pi, 13)], .075, CYAN, 7)
def deckrim(x, y, z, r, seg=28):
    with W.set(solid=False): W.lathe((x, y - .12, z), [(r + .02, 0), (r + .02, .09)], LINE, seg)
def rockstack(x, z, top, r, seed): W.blob((x, -6, z), (r, top + 6, r), ROCK, seed=seed, rough=.22, f=1.7, seg=22)
# ---- homes of the hermit crabs: whatever was hollow and nobody used any more
def door(w=1.3, h=2.1, z=0.):
    with W.set(solid=False): W.box((0, .1, z - .12), (w, h * .72, .22), WARM, bevel=.02); W.cyl((0, .1 + h * .72, z - .12), w / 2, .22, WARM, 18, R=rot(x=90)); W.pipe([(-w / 2, 0, z + .08), (-w / 2, h * .72, z + .08)] + [(-w / 2 * cos(q), h * .72 + w / 2 * sin(q), z + .08) for q in np.linspace(.2, pi - .2, 7)] + [(w / 2, h * .72, z + .08), (w / 2, 0, z + .08)], .10, WOOD, 7); W.box((0, -.05, z + .5), (w + .7, .16, .9), WOOD, bevel=.03)
def filled(*L):      # nobody can stand inside what is only a shell
    with W.set(show=False): [W.cyl((0, .1, 0), a, h, WOOD, 14, bevel=0) for a, h in L]
def round_window(x, y, z, a, r=.32): port(x, y, z, a, r, WARM)
def teapot(h, s=1.):
    m = paint(h, .3); R = 2.7 * s; W.lathe((0, 0, 0), [(1.7 * s, 0), (R * .92, .7 * s), (R, 1.7 * s), (R * .9, 2.7 * s), (1.45 * s, 3.4 * s)], m, 26); W.lathe((0, 3.35 * s, 0), [(1.62 * s, 0), (1.6 * s, .16 * s), (.9 * s, .62 * s), (.22 * s, .8 * s)], m, 24); W.dome((0, 4.1 * s, 0), .36 * s, .5 * s, BRASS, 14); W.pipe([(R * .9, 1.2 * s, 0), (R * 1.35, 1.6 * s, 0), (R * 1.55, 2.6 * s, 0), (R * 1.85, 3.1 * s, 0)], np.array([.62, .46, .32, .30]) * s, m, 12); W.pipe([(-R * .85, 2.7 * s, 0), (-R * 1.5, 2.8 * s, 0), (-R * 1.6, 1.6 * s, 0), (-R * .95, .9 * s, 0)], .22 * s, m, 10)
    with W.set(solid=False): W.lathe((0, 1.62 * s, 0), [(R + .005, -.16), (R + .03, 0), (R + .005, .16)], paint('#efe3c8', .2), 26)
    door(1.3, 2.1, R * .93); round_window(1.55 * s, 2.3 * s, R * .74, 34, .3 * s); W.light(0, 1.4, R + 1., '#ffb765', 5., 8.)
def helmet(h='#c98a3a', s=1.):
    m = M('steel', '#d9a04c', 1.6, wear=.25); W.lathe((0, 0, 0), [(2.5 * s, 0), (2.6 * s, .35 * s), (1.9 * s, .7 * s), (1.8 * s, .9 * s)], m, 24); W.dome((0, 1.2 * s, 0), 2.1 * s, 2.5 * s, m, 26, 9, lip=0); W.lathe((0, .8 * s, 0), [(1.8 * s, 0), (2.1 * s, .5 * s)], m, 26)
    filled((1.65 * s, 2.55 * s), (1.1 * s, 3.1 * s))
    for a in (90, -90, 180): b = math.radians(a); port(sin(b) * 2.02 * s, 2.2 * s, cos(b) * 2.02 * s, a, .62 * s, WARM)
    [W.beam((sin(a) * 2.5 * s, .2, cos(a) * 2.5 * s), (sin(a) * 2.5 * s, .55, cos(a) * 2.5 * s), .22, .22, BRASS, solid=False) for a in np.arange(12) * pi / 6]; door(1.2, 2.0, 2.04 * s); W.pipe([(-.5 * s, 3.3 * s, -1.2 * s), (-.6 * s, 4.2 * s, -1.6 * s), (-.6 * s, 4.9 * s, -1.6 * s)], .22 * s, RUST, 9); W.light(0, 1.4, 3.1 * s, '#ffb765', 5., 8.)
def buoy(h='#e0523c', s=1.):
    W.lathe((0, 0, 0), [(2.0 * s, 0), (2.4 * s, .5 * s), (2.4 * s, 1.8 * s), (1.3 * s, 3.4 * s), (1.0 * s, 3.5 * s)], paint(h, .45), 22); W.lathe((0, 1.85 * s, 0), [(2.36 * s, 0), (1.9 * s, .7 * s)], paint('#efe3c8', .4), 22); [W.beam((sin(a) * .95 * s, 3.4 * s, cos(a) * .95 * s), (sin(a) * .4 * s, 5.4 * s, cos(a) * .4 * s), .10, .10, STEEL, solid=False) for a in np.arange(4) * pi / 2 + .4]; W.cyl((0, 5.3 * s, 0), .5 * s, .14, STEEL, 12); W.dome((0, 5.44 * s, 0), .32 * s, .5 * s, LINE, 12); door(1.2, 2.0, 2.40 * s); round_window(1.5 * s, 1.7 * s, 1.9 * s, 38, .28); W.light(0, 5.6 * s, .6, '#ffcf7a', 4., 10.)
def cup(h, s=1.):
    m = paint(h, .3); filled((1.65 * s, 2.4 * s), (1.05 * s, 3.05 * s)); W.lathe((0, 0, 0), [(3.4 * s, .0), (3.6 * s, .18), (1.5 * s, .22)], paint('#efe3c8', .3), 26); W.lathe((0, .2, 0), [(1.95 * s, 0), (2.1 * s, 1.2 * s), (1.9 * s, 2.4 * s), (1.2 * s, 3.1 * s), (0, 3.2 * s)], m, 24); W.pipe([(1.95 * s, 2.3 * s, 0), (3.1 * s, 2.2 * s, 0), (3.1 * s, 1.0 * s, 0), (2.05 * s, .8 * s, 0)], .2 * s, m, 9); W.set(solid=False).__enter__(); W.lathe((0, .2 + 1.2 * s, 0), [(2.105 * s, -.12), (2.13 * s, 0), (2.105 * s, .12)], paint('#4a6fa8', .2), 24); W.solid = True; door(1.2, 2.0, 2.05 * s); round_window(-1.4 * s, 1.9 * s, 1.55 * s, -40, .26); W.light(0, 1.4, 3.2 * s, '#ffb765', 4., 8.)
def upturned(h, s=1.):     # a rowing boat with its keel to the sky, on low walls of driftwood
    W.box((0, 0, -.1), (3.6 * s, 1.7 * s, 6.6 * s), WOOD, bevel=.05)
    with W.at(0, 2.0 * s, 0, R=rot(z=180)): hull(8.6 * s, 2.5 * s, 1.9 * s, h, low='#efe3c8', lip=.3, seg=22, mat='paintwood')
    with W.at(1.8 * s, 0, .2, 90): door(1.2, 1.9, .06); round_window(1.8 * s, 1.1 * s, .04, 0, .26); W.light(0, 1.2, 1.2, '#ffb765', 4., 8.)
    W.pipe([(0, 3.4 * s, -1.6), (0, 4.8 * s, -1.6)], .15, RUST, 8)
for f, x, z, a, k in ((lambda: teapot('#57a39c', 1.05), -11.6, 7, 78, 0), (lambda: helmet(s=1.1), 11.2, 11, -80, 0), (lambda: buoy(s=1.05), -11.8, 20, 98, 0), (lambda: upturned('#e6b657', 1.0), 11.6, 24.5, 180, 0), (lambda: cup('#e0725a', 1.05), -11.4, 33, 80, 0), (lambda: teapot('#d98fa3', .92), 11.8, 37, -100, 0), (lambda: buoy('#4a6fa8', .9), 13.6, 2, -70, 0), (lambda: cup('#efe3c8', .8), -14.8, 43, 120, 0)):
    with W.at(x, G(x, z) - .12, z, a): f()
# ---- small things
def anchor(w):
    m = RUST; w.pipe([(0, .4, 0), (0, 3.2, 0)], .14, m, 8); w.pipe([(-1.25, 1.35, 0), (-.95, .6, 0), (0, .2, 0), (.95, .6, 0), (1.25, 1.35, 0)], np.array([.08, .16, .2, .16, .08]), m, 8); w.beam((-.8, 2.7, 0), (.8, 2.7, 0), .13, .13, m); w.pipe([(.28 * sin(q), 3.45 + .28 * cos(q), 0) for q in np.linspace(0, 2 * pi, 11)], .07, m, 6)
def barrel(w): w.lathe((0, 0, 0), [(.42, 0), (.56, .55), (.42, 1.1), (0, 1.1)], WOOD, 14); [w.lathe((0, y, 0), [(r, -.05), (r + .03, 0), (r, .05)], RUST, 14) for y, r in ((.22, .50), (.88, .50))]
def lantern(w): w.pipe([(0, 0, 0), (0, 2.7, 0), (.3, 3.0, 0), (.62, 2.85, 0)], .06, RUST, 6); w.lathe((.62, 2.35, 0), [(.17, 0), (.20, .1), (.20, .38), (.05, .52)], LINE, 10)
def coil(w): [w.pipe([((.5 - .05 * i) * sin(q), .08 + i * .13, (.5 - .05 * i) * cos(q)) for q in np.linspace(0, 2 * pi, 15)], .075, ROPE, 6) for i in range(3)]
def coral(w):
    q = np.random.RandomState(4)
    for i in range(6): a = i * 1.05; w.pipe([(0, 0, 0), (.22 * sin(a), .45, .22 * cos(a)), (.5 * sin(a + .4), .8 + .3 * (i % 3), .5 * cos(a + .4))], np.array([.13, .10, .06]), M('plain', '#f08a78', 1), 6)
def shellk(w): w.lathe((0, .16, 0), [(.0, -.16), (.26, -.05), (.22, .12), (.12, .32), (.0, .52)], M('plaster', '#f6dcc4', .5), 10, R=rot(z=70))
def starf(w): [w.beam((0, .05, 0), (.42 * sin(a), .02, .42 * cos(a)), .16, .09, M('plaster', '#f0805a', .5)) for a in np.arange(5) * 2 * pi / 5]
def weed(w): [w.pipe([(0, 0, 0), (.12 * sin(a), .5, .12 * cos(a)), (.32 * sin(a + .6), 1.0 + .2 * (i % 2), .32 * cos(a + .6))], np.array([.05, .045, .012]), M('cloth', '#7f9a62', .8), 5) for i, a in enumerate(np.arange(5) * 1.26)]
def link(w): w.pipe([(.30 * sin(q), 0, .60 * cos(q)) for q in np.linspace(0, 2 * pi, 13)], .115, M('steel', '#d8a24a', 1.2, wear=.35), 7, solid=False)
for n, f, k in (('barrel', barrel, dict(occ=True)), ('coil', coil, {}), ('coral', coral, {}), ('shell', shellk, dict(cast=False, thin=True)), ('star', starf, dict(cast=False, thin=True)), ('weed', weed, dict(cast=False, thin=True)), ('lantern', lantern, dict(far=140)), ('anchor', anchor, dict(far=260, occ=True)), ('link', link, dict(far=420, near=40))): W.kind('r_' + n, f, **{**dict(far=70, near=16), **k})
for x, z, a, s in ((-7.2, 26.5, 30, 1.), (15.5, 30, -60, 1.1), (-15, 14, 80, 1.2), (8, 51, 200, 1.1)): W.put('r_anchor', x, G(x, z) - .3, z, R=yaw(a) @ rot(z=24, x=-12), size=s)
for x, z in ((-6.4, 3), (6.6, 8.5), (-6.8, 15), (7, 19), (-6.6, 28.4), (7.2, 31), (-6.2, 40), (6, 46), (-5.8, 55), (5.6, 60), (-3.4, 93), (3.4, 93)): W.put('r_lantern', x, G(x, z) - .1, z, 180 if x < 0 else 0); W.light(x * .94, G(x, z) + 2.5, z, '#ffc56a', 2.6, 7.)
for _ in range(560):
    z = rnd.uniform(-20, 100); x = rnd.choice((-1, 1)) * (float(half(np.array(np.clip(z, -14, 91)))) * rnd.uniform(.35, 1.) + abs(rnd.normal(0, 3.5))); y = G(x, z)
    if y < .15 or abs(x) < 4: continue
    k = ('shell', 'star', 'weed', 'coral', 'shell', 'weed')[rnd.randint(6)]; W.put('r_' + k, x, y - .04, z, rnd.uniform(0, 360), size=rnd.uniform(.6, 1.3) * (.9 if k != 'coral' else rnd.uniform(.7, 1.3)), tint='#ffffff' if k != 'coral' else dim(('#ffffff', '#ffd0a0', '#ff9ab0')[rnd.randint(3)], 1.))
for x, z, n in ((-7.8, 11.5, 'barrel'), (-8.6, 12.4, 'barrel'), (7.6, 15.6, 'barrel'), (8., 28.6, 'coil'), (-7.4, 24, 'coil'), (6.6, 42, 'barrel'), (-6.6, 47, 'coil'), (6.8, 58, 'barrel')): W.put('r_' + n, x, G(x, z) - .03, z, rnd.uniform(0, 360))
def flags(a, b, sag=.9, wash=False, n=9):
    a, b = V(*a), V(*b); at = lambda t: a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0); aw = math.degrees(math.atan2(b[0] - a[0], b[2] - a[2])) + 90
    with W.set(solid=False):
        W.pipe([at(t) for t in np.linspace(0, 1, 15)], .025, DARK, 5); old = W.flex; W.flex = .2
        for i in range(1, n):
            p = at(i / n); h = CLOTH.but(tint=rgb(RND()))
            if wash: s, k = rnd.uniform(.5, 1.), rnd.uniform(.7, 1.3); W.box((p[0], p[1] - k, p[2]), (s, k, .03), h, R=yaw(aw), bevel=0)
            else: r = yaw(aw); c = lambda x, y: tuple(p + r @ V(x, y, 0)); W.mesh([c(-.28, 0), c(.28, 0), c(0, -.62)], [[0, 1, 2], [2, 1, 0]], [[0, 0], [.5, 0], [.25, .6]], h)
        W.flex = old
for z, w_, y in ((6, 0, 7.6), (14, 1, 7.2), (22, 0, 7.8), (31, 1, 7.), (39, 0, 7.4)): flags((-9.8, y, z), (9.8, y + .4, z + 2.5), wash=bool(w_))
# planks trodden into the sand, down the middle
z = -9.
while z < 92:
    x = 1.5 * sin(z * .12) if z < 60 else 0.
    if not 62 < z < 88: W.box((x + rnd.uniform(-.2, .2), G(x, z) - .04, z), (rnd.uniform(2.4, 3.2), .08, rnd.uniform(.5, .75)), WOOD.but(tint=rgb(RND(['#c99a6a', '#b98a62', '#d8b083', '#a9a08e']))), a=rnd.uniform(-7, 7), bevel=.012, solid=False)
    z += rnd.uniform(.8, 1.1)
# the stall where the gun lies
with W.at(-4.4, G(-4.4, 42.5), 42.5, 70):
    W.box((0, 0, 0), (2.6, 1.0, .9), WOOD, bevel=.04); W.set(solid=False).__enter__(); W.box((0, 1.0, 0), (2.8, .07, 1.1), CLOTH.but(tint=rgb('#4a6fa8')), bevel=.01); [W.beam((sx * 1.25, 0, -.4), (sx * 1.25, 2.7, -.4), .08, .08, WOOD) for sx in (-1, 1)]
    for i in range(6): W.box(((i - 2.5) * .46, 2.65, 0), (.45, .05, 1.5), CLOTH.but(tint=rgb('#e0725a' if i % 2 else '#efe3c8')), R=rot(x=14), bevel=0)
    for i in range(5): x = -1.0 + i * .5; W.lathe((x, 1.18, .05), [(.0, -.30), (.12, -.28), (.13, .06), (.05, .18), (.05, .30)], M('plain', ('#6fb0a0', '#8fc9b4', '#c9b46a')[i % 3], 1), 10, R=rot(z=88))
    W.solid = True
# rocks and wrecks at the edge of the bank. Behind the start: half a freighter, so that the way is ahead
for i, (x, z, t, r) in enumerate(((-24, -8, 5, 6), (-26, 14, 4, 6), (25, 4, 6, 6), (27, 30, 5, 7), (-25, 40, 6, 6), (-22, 58, 5, 5), (22, 55, 6, 6), (-24, 84, 7, 5), (25, 88, 6, 6), (-33, 24, 8, 7), (36, 16, 9, 8))): rockstack(x, z, t, r, i * 3 + 1)
with W.at(2, 9.5, -31, R=yaw(82) @ rot(z=16, x=-3)): hull(58, 8, 13, '#4f8f98', sheer=2.4, stripe='#efe3c8', seg=36); W.box((0, 0, -16), (10, 6, 9), paint('#efe3c8', .5), bevel=.2); W.box((0, 6, -16), (8, 3, 6), paint('#efe3c8', .5), bevel=.2); [port(5.05, 3.8, -19 + i * 2, 90, .5, WARM) for i in range(4)]; W.cyl((0, 9, -17), 1.4, 4, paint('#e0523c', .4), 18); [port(7.86 - abs(z_) * .012, -2.6, z_, 90, .42) for z_ in np.arange(-22, 14, 4.)]
# the cove: ribs of an old ship stand all round it like a cage
with W.set(solid=True):
    for sd in (-1, 1):
        for i, z in enumerate(np.arange(60, 90, 5.)): r = math.sqrt(19.4 ** 2 - (z - 74) ** 2); W.pipe([(sd * (r + .4), 1.2, z), (sd * (r + 1.8), 4.6, z), (sd * (r + 1.2), 8.4, z), (sd * (r - 1.6), 11.4, z)], np.array([.55, .5, .4, .22]), WOOD.but(tint=rgb('#a88462')), 8)
    for x, z, a in ((-6, 68, 20), (7, 71, -15), (-6.4, 85.2, -30), (8.2, 83, 10)): 
        with W.at(x, G(x, z) - .1, z, a): W.box((0, 0, 0), (2.4, 1.25, 1.1), paint(RND(), .5), bevel=.08); W.box((0, 1.25, 0), (2.5, .08, 1.2), WOOD, bevel=.02)
def crane_flag(x, z, h):
    with W.at(x, 0, z), W.set(solid=False): pole(0, 0, -5, h, .2); sail(-.2, 2.6, h - 1.6, h - .1, 0, .3, torn=False, hue=RND())
# the pier
W.box((0, 2.24, 92.2), (7.4, .36, 7.6), WOOD, bevel=.06); [W.cyl((x, -6, z), .24, 9.4, WOOD, 10) for x in (-3.5, 3.5) for z in (89.4, 92.6, 95.8)]; [W.put('r_coil', x, 2.62, z) for x, z in ((-2.7, 95),)]
with W.set(solid=False): W.box((0, 2.61, 95.9), (7.2, .03, .24), LINE, bevel=0)
# ---------------------------------------------------------------- the first crossing
ringmast(*MASTS[0], hue='#e0725a', a=20)
with W.at(3, -2.2, 110, R=yaw(28) @ rot(z=9, x=4)): hull(19, 3.6, 4, '#57a39c', stripe='#efe3c8', solid=False)
def island(x, y, z, r, seed, hull_=True, hue='#e6b657', a=0.):       # a ship lying there whose deck he comes down on
    with W.at(x, y, z, a): hull(r * 5.2, r * 1.02, y + 3.6, hue, stripe=RND(['#efe3c8', '#e0523c', '#2f4a55']), lip=.42, stern=.1)
    deckrim(x, y + .13, z, r * .8)
island(*P1, 3, hue='#e6b657', a=24)
with W.at(P1[0], P1[1], P1[2], 24): W.box((0, 0, -8.2), (4.4, 2.6, 4), paint('#efe3c8', .5), bevel=.14); W.box((0, 2.6, -8.2), (5, .2, 4.6), paint('#e0725a', .4), bevel=.05); [port(sx * 1.2, 1.5, -6.14, 0, .36, WARM) for sx in (-1, 1)]; W.cyl((1.2, 2.8, -9), .3, 1.6, RUST, 10); W.put('r_barrel', 2.6, 0, -4.2); W.put('r_coil', -2.8, 0, 7)
ringmast(*MASTS[1], hue='#7f9fc9', a=-30); ringmast(*MASTS[2], hue='#efe3c8', a=15)
with W.at(-22, -1.4, 147, R=yaw(-40) @ rot(z=-12, x=-5)): hull(22, 3.8, 5, '#d98fa3', stripe='#efe3c8', solid=False)
with W.at(3, -1.8, 162, R=yaw(70) @ rot(z=10, x=6)): hull(24, 4.2, 5, '#8fb06c', stripe='#efe3c8', solid=False)
# the galleon: he lands on its stern, goes along its deck and leaves over its bow
with W.at(22, 13, 197):
    hull(38, 5.6, 15, '#9a5a3e', low='#7a4030', deck=WOOD, stripe='#e6b657', lip=.6, stern=.05, mat='planks', wear=.2, fine=3.4, rake=.05); W.lathe((0, .01, -14), [(4.0, 0), (4.0, .03)], LINE, 28, solid=False)
    for sd in (-1, 1): [port(sd * 5.5, -3.4, z_, 90 * sd, .55, WARM if i % 2 else GLASS) for i, z_ in enumerate(np.arange(-14, 9, 3.4))]
    pole(0, -4.5, 0, 24, .42); yard(12, 7); yard(19, 5); sail(-6.4, 6.4, 5.2, 11.9, -4.2, 2.2, seed=5); sail(-4.6, 4.6, 13.4, 18.9, -4.2, 1.6, seed=6); pole(0, 7, 0, 18, .34); yard(10, 5.6); sail(-5.2, 5.2, 4.8, 9.9, 7.3, 1.8, seed=7); [rope((sd * 5.2, .5, z_ + dz), (0, h, z_), .2, .04) for sd in (-1, 1) for z_, h in ((-4.5, 18), (7, 14)) for dz in (-2, 0, 2)]
    W.box((3.6, 0, -8), (2.2, 1.3, 1.6), WOOD, bevel=.05); W.put('r_barrel', -3.8, 0, -9); W.put('r_barrel', -4.2, 0, -7.8); W.put('r_barrel', 3.9, 0, 2); W.put('r_coil', -3.9, 0, 1); W.put('r_lantern', 4.6, 0, -12, 180); W.put('r_lantern', -4.6, 0, -12)
def chain(P, n_=2.2):
    import itertools
    P = np.array(P, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; f = np.linspace(0, t[-1], 400); C = np.stack([np.interp(f, t, P[:, i]) for i in range(3)], 1)
    for _ in range(3): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
    C = catmull(P); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; s = .4; k = 0
    while s < L[-1]:
        p = V(*[np.interp(s, L, C[:, i]) for i in range(3)]); q = V(*[np.interp(min(s + .3, L[-1]), L, C[:, i]) for i in range(3)]); d = q - p; d = d / (np.linalg.norm(d) + 1e-9); x = np.cross(V(0, 1, 0), d); x /= np.linalg.norm(x); y = np.cross(d, x); W.put('r_link', *(p - V(0, .14, 0)), R=np.stack([x, y, d], 1) @ rot(z=90 * (k % 2) + 45)); s += .92; k += 1
def catmull(P, n=40):      # the same curve as THREE.CatmullRomCurve3, centripetal, closely enough
    P = np.asarray(P, float); Q = np.r_[[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]; O = []
    for i in range(1, len(Q) - 2):
        p = Q[i - 1:i + 3]; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1) ** .5)]; u = np.linspace(t[1], t[2], n, endpoint=i == len(Q) - 3)[:, None]; L = lambda a, b, A, B: A + (B - A) * (u - t[a]) / (t[b] - t[a]); A1, A2, A3 = L(0, 1, p[0], p[1]), L(1, 2, p[1], p[2]), L(2, 3, p[2], p[3]); B1 = A1 + (A2 - A1) * (u - t[0]) / (t[2] - t[0]); B2 = A2 + (A3 - A2) * (u - t[1]) / (t[3] - t[1]); O.append(B1 + (B2 - B1) * (u - t[1]) / (t[2] - t[1]))
    return np.concatenate(O)
E_('rail', 0, 0, 0, pts=[list(p) for p in C1], id='chain1', free=1); chain(C1)
# ---------------------------------------------------------------- the liner: a white ship from another planet with its sun deck, where the second fight is
LX, LY, LZ, LR = LINER
with W.at(LX, LY, LZ, 90):
    hull(84, 18.6, 15, '#efe9dc', low='#b0573c', deck=WOOD.but(scale=2.4), stripe='#e0523c', seg=44, lip=.7, fine=2.6, wear=.35)
    for sd in (-1, 1): [port(sd * 18.4 * (1 - max(0, z_ / 42) ** 2.6) , -3.2, z_, 90 * sd, .6, WARM if (i * 7) % 3 else GLASS) for i, z_ in enumerate(np.arange(-36, 22, 3.4))]
    with W.at(0, 0, -29): W.box((0, 0, 0), (24, 5.4, 15), paint('#efe9dc', .4), bevel=.3); W.box((0, 5.4, -1), (18, 4, 10), paint('#efe9dc', .4), bevel=.3); [port(x, 2.7, 7.55, 0, .7, WARM) for x in np.arange(-9.6, 10, 3.2)]; [port(x, 7.4, 4.05, 0, .55, WARM) for x in np.arange(-6.4, 7, 3.2)]; [W.cyl((x, 9.2, -2), 1.7, 7.5, paint('#e0523c', .35), 20, r2=1.55) for x in (-4.6, 4.6)]; [W.lathe((x, 15, -2), [(1.62, 0), (1.62, 1.1)], paint('#2f3a44', .3), 20) for x in (-4.6, 4.6)]
    with W.at(0, 0, 29): W.box((0, 0, 0), (9, 3.2, 6), paint('#efe9dc', .4), bevel=.25); pole(0, 0, 3.2, 17, .3); [rope((sd * 5, .5, 5), (0, 16.6, 0), .3) for sd in (-1, 1)]; [port(x, 1.8, -3.05, 180, .5, WARM) for x in (-2.6, 0, 2.6)]
    W.lathe((0, .005, 0), [(3.6, 0), (4.4, .0), (4.4, .34), (3.7, .34), (3.6, .02)], M('tiles', '#9fd8d0', 1.2), 30); W.cyl((0, .0, 0), 3.62, .06, M('plain', '#2f8f98', 1), 30, bevel=0, solid=False)      # what was a pool
    for a in np.arange(8) * 45 + 22: 
        b = math.radians(a); x, z_ = sin(b) * 13.6, cos(b) * 13.6
        with W.at(x, 0, z_, a + 180): W.box((0, .25, 0), (.75, .10, 1.9), CLOTH.but(tint=rgb(RND())), bevel=.02, solid=False); W.box((0, .3, -.95), (.75, .85, .10), CLOTH.but(tint=rgb('#efe3c8')), R=rot(x=-28), bevel=.02, solid=False); [W.beam((sx * .32, 0, dz), (sx * .32, .28, dz), .05, .05, STEEL, solid=False) for sx in (-1, 1) for dz in (-.8, .7)]
with W.set(solid=False):
    for i, x in enumerate((LX - 18, LX + 18)): W.cyl((x, LY, LZ + 15), .06, 2.7, STEEL, 6); W.lathe((x, LY + 2.2, LZ + 15), [(1.7, 0), (.05, .7)], CLOTH.but(tint=rgb(HUES[i * 2])), 14)
flags((LX - 22, LY + 11, LZ), (LX + 22, LY + 9, LZ + 3), 2.4, n=22)
# ---------------------------------------------------------------- up through the rigging. The sails that throw him
def drum(p, r, id, hue):
    x, y, z = p; W.cyl((x, y - .14, z), r, .14, CLOTH.but(tint=rgb(hue)), 26, bevel=.03); W.set(solid=False).__enter__(); W.pipe([(x + r * sin(a), y - .05, z + r * cos(a)) for a in np.linspace(0, 2 * pi, 27)], .11, BRASS, 7); W.lathe((x, y + .012, z), [(r * .5, 0), (r * .62, 0)], CLOTH.but(tint=rgb('#efe3c8')), 26); W.solid = True; E_('sail', x, y, z, id=id, r=r, up=19.)
    for a in np.arange(3) * 2.1 + .5: W.beam((x + sin(a) * r, y - .1, z + cos(a) * r), (x + sin(a) * r * .4, min(y - 4, y * .3), z + cos(a) * r * .4), .13, .13, WOOD, solid=False)
drum(S1, 3., 's1', '#e0725a'); drum(S2, 3., 's2', '#57a39c')
pole(S1[0], S1[2], -6, S1[1] - 3.6, .5); pole(S2[0], S2[2], -6, S2[1] - 4.6, .5); pole(S1[0] + 3.7, S1[2] + 3, -6, 20, .3); pole(S2[0] + 3.8, S2[2] - 2, -6, 30, .3)
def nest(q, hue='#c9a27a', post=True, seed=0):        # a crow's nest: a round platform on a mast
    x, y, z, r = q; W.cyl((x, y - .4, z), r, .4, WOOD.but(scale=2.2), 28, bevel=.08); deckrim(x, y, z, r); W.lathe((x, y - 2.6, z), [(.5, 0), (.7, .4), (r * .86, 2.2)], WOOD, 14); pole(x, z, -8, y - 2.4, .62)
    with W.set(solid=False):
        for a in np.arange(8) * pi / 4: W.beam((x + sin(a) * r * .8, y - .42, z + cos(a) * r * .8), (x + sin(a) * .5, y - 4.4, z + cos(a) * .5), .12, .12, WOOD)
        for h in np.arange(6, y - 6, 9.): W.lathe((x, h, z), [(.60, 0), (.72, .1), (.60, .2)], BRASS, 12)
    with W.at(x, 0, z, seed * 47): yard(y - 7, 5.4); sail(-4.8, 4.8, y - 14.5, y - 7.2, .5, 1.8, seed=seed, hue=hue)
nest(T1, '#7f9fc9', seed=1); nest(T2, '#e6b657', seed=2); nest(T3, '#d98fa3', seed=3); nest(T4, '#efe3c8', seed=4)
ringmast(*MASTS[3], hue='#e0725a', a=-25, rise=23.)
for (x, z, a, h) in ((T1[0], T1[2], 30, '#7f9fc9'), (-10, 373.5, -60, '#e0725a'), (T2[0], T2[2], 100, '#efe3c8'), (BO[0], BO[2], 10, '#57a39c'), (T3[0], T3[2], 140, '#e6b657'), (25, 438, 60, '#d98fa3'), (8, 459, -20, '#8fb06c'), (30, 477, 90, '#7f9fc9'), (T4[0], T4[2], -40, '#e0725a')):
    with W.at(x, -1.2 + rnd.uniform(-.8, .6), z, R=yaw(a) @ rot(z=rnd.uniform(-9, 9), x=rnd.uniform(-5, 5))): hull(rnd.uniform(24, 34), rnd.uniform(4.6, 6.4), 6, h, stripe='#efe3c8', solid=False); W.box((0, 0, -7), (5, 3, 5), paint('#efe3c8', .5), bevel=.15, solid=False)
# the capstan: two long arms that turn round their mast
BX, BY, BZ, BL = BO; pole(BX, BZ, -8, BY + 9, .5); E_('boom', BX, BY, BZ, id='boom', len=BL, w=2.2, T=13.)
g, at_ = own('boom')
with g, at_:
    W.cyl((0, -.7, 0), 1.3, 1.1, BRASS, 20)
    for a in (0, 90):
        with W.at(0, 0, 0, a): W.box((0, -.34, 0), (2.2, .34, 2 * BL), WOOD, bevel=.05); [W.box((0, .005, sd * (BL - .3)), (2.1, .02, .3), LINE, bevel=0) for sd in (-1, 1)]; [W.beam((0, 5.2, 0), (0, 0, sd * BL * .85), .06, .06, DARK) for sd in (-1, 1)]; W.beam((0, -.5, -BL * .8), (0, -.5, BL * .8), .4, .4, WOOD)
ringmast(*MASTS[4], hue='#57a39c', a=10); ringmast(*MASTS[5], hue='#e6b657', a=-35); ringmast(*MASTS[6], hue='#d98fa3', a=30)
E_('rail', 0, 0, 0, pts=[list(p) for p in C2], id='chain2', free=1); chain(C2)
# ---------------------------------------------------------------- the old sea fort: the last fight
AX, AY, AZ, RR = AR; STONE = M('ashlar', '#d8a888', 3.4)
W.cyl((AX, AY - .5, AZ), RR, .5, M('slabs', '#e0b898', 3.2), 56, bevel=.14); W.lathe((AX, -8, AZ), [(RR + 1.6, 0), (RR + .6, 8), (RR + .1, AY + 7.3), (RR + .1, AY + 7.5)], STONE, 56); deckrim(AX, AY, AZ, RR, 56)
with W.set(solid=False):
    for i in range(18): a = i * pi / 9; W.box((AX + sin(a) * (RR + .7), 5.2, AZ + cos(a) * (RR + .7)), (2.0, 2.4, .5), DARK, a=math.degrees(a), bevel=.1); W.box((AX + sin(a) * (RR + .3), AY - 1.4, AZ + cos(a) * (RR + .3)), (1.5, .9, .9), STONE, a=math.degrees(a), bevel=.08)
    W.lathe((AX, AY + .012, AZ), [(5.4, 0), (6.0, 0)], M('paintwood', '#e6b657', 2., wear=.5), 40); W.lathe((AX, AY + .012, AZ), [(17.6, 0), (18.0, 0)], M('paintwood', '#e6b657', 2., wear=.5), 56)
AMASTS = [(AX + sin(a) * 13, AY + 8., AZ + cos(a) * 13) for a in (0, math.radians(120), math.radians(240))]; NEXT.update(a1=[], a2=[], a3=[]); XY.update(a1=[0, 0, 0])
for i, p in enumerate(AMASTS):
    NEXT[f'a{i + 1}'] = []; ringmast(f'a{i + 1}', *p, 4.6, 1 if i % 2 else -1, None, foot=AY - .4, top=8.5, hue=HUES[i * 2], a=i * 60, w=4.2); W.lathe((p[0], AY, p[2]), [(1.25, 0), (1.25, .35), (.8, .5), (.7, 1.5), (.5, 1.6)], STONE, 18)
# ---------------------------------------------------------------- the Salvager: a tug on four legs. All of it pieces of its own: src/places/rust_sv.js
def sv(id): return own('sv_' + id)
g, at_ = sv('hull')
with g, at_:
    hull(24, 5.6, 7.5, '#f2efe9', low='#b86a4a', deck=M('panel', '#c9c2ba', 3.), stripe='#f0a6bd', lip=.8, fine=2.4, wear=.16, rake=.06, stern=.12, seg=34)
    W.box((0, 0, .4), (7.6, 4.8, 6.6), WH, bevel=.5); W.box((0, 4.8, .2), (8.6, .5, 7.6), PINK, bevel=.16); W.box((0, 5.3, -.4), (5.2, 1.6, 4.4), WH, bevel=.4)
    [W.lathe((sx * 1.85, 2.7, 3.72), [(1.62, 0), (1.62, .3), (1.34, .42), (1.30, .12)], PINK, 26, R=rot(x=90)) for sx in (-1, 1)]; [W.cyl((sx * 1.85, 2.7, 3.66), 1.36, .22, CYAN, 26, R=rot(x=90)) for sx in (-1, 1)]     # its two eyes
    W.cyl((0, 0, -6.4), 1.5, 6.4, PINK, 22, r2=1.3); W.lathe((0, 6.2, -6.4), [(1.36, 0), (1.5, .3), (1.5, .8), (1.2, .9)], DARK, 22); W.lathe((0, 3.4, -6.4), [(1.5, 0), (1.52, .9)], WH, 22)
    [W.cyl((sx * 4.6, -1.6, z_), 1.25, 1.7, STEEL, 18, R=rot(z=90 * sx)) for sx in (-1, 1) for z_ in (-6, 5)]; W.pipe([(-5.4, .9, 4), (-3.4, .95, 9.4), (0, 1.0, 12.4), (3.4, .95, 9.4), (5.4, .9, 4)], .42, M('plain', '#3f3d42', 1), 9); [W.lathe((sx * 5.2, -1.2, z_), [(.35, -.2), (.75, -.16), (.75, .16), (.35, .2)], M('plain', '#3f3d42', 1), 14, R=rot(z=90)) for sx in (-1, 1) for z_ in (-9, -2.6, 1.2)]
    signs.put(W, 'GLINT', (5.42, -2.9, -.6), 1.5, PINK, 90, .03, style='shop', room=9.); signs.put(W, 'GLINT', (-5.42, -2.9, -.6), 1.5, PINK, -90, .03, style='shop', room=9.)
    W.cyl((0, 0, 7.6), 1.0, 1.1, STEEL, 18, R=rot(z=0)); W.cyl((-1.3, .9, 7.6), .75, 2.6, RUST, 16, R=rot(z=-90)); W.beam((3., 6.9, -2), (3., 10, -2), .16, .16, STEEL); W.dome((3., 10, -2), .4, .5, M('plain', '#ff7aa8', 1, 1.), 12); W.beam((-2.4, 6.9, -1), (-2.4, 9, -1), .10, .10, STEEL)
g, at_ = sv('jaw')           # a scoop under its bow, hinged at the back
with g, at_: [W.box((sx * 3.1, -1.6, 2.4), (.7, 1.9, 5.6), PINK, bevel=.2) for sx in (-1, 1)]; W.box((0, -2.1, 3.4), (6.6, .7, 4.4), WH, bevel=.2); [W.box((x, -1.5, 5.3), (.62, 1.1, .5), STEEL, R=rot(x=16), bevel=.12) for x in np.arange(-2.6, 2.7, 1.3)]
for k in 'AB':
    g, at_ = sv('brow' + k)
    with g, at_: W.box((0, -.32, 0), (3.5, .64, .9), PINK, bevel=.18)
    g, at_ = sv('pupil' + k)
    with g, at_: W.cyl((0, 0, 0), .56, .10, M('plain', '#0f1a22', 1), 20, R=rot(x=90)); W.cyl((-.2, .2, .1), .16, .04, M('plain', '#ffffff', 1, 1.), 10, R=rot(x=90))
for n, L in (('crack1', [[(-1.1, .9), (-.2, .2), (-.5, -.4), (.3, -1.1)]]), ('crack2', [[(1., .8), (.3, .1), (.7, -.3), (-.2, -.9)], [(.3, .1), (-.9, .3)]])):
    g, at_ = sv(n)
    with g, at_: [W.beam((*a, 0), (*b, 0), .09, .05, M('plain', '#0f1a22', 1)) for l in L for a, b in zip(l, l[1:])]
g, at_ = sv('thigh')         # one long (scaled to fit), all four legs use copies of the next three
W.stack and g
with g, at_: W.box((0, 0, 0), (1.5, 1, 1.5), WH, bevel=.06); W.box((0, .1, 0), (1.62, .12, 1.62), PINK, bevel=.02)
def leg(i):
    for n, w_, m in (('thigh', 1.35, WH), ('shin', 1.0, PINK)):
        g, at_ = sv(n + str(i))
        with g, at_: W.cyl((0, 0, 0), w_ * .5, 1, m, 14, r2=w_ * .42, bevel=0); W.lathe((0, .30, 0), [(w_ * .56, 0), (w_ * .56, .10)], STEEL, 14)
    g, at_ = sv('knee' + str(i))
    with g, at_: W.lathe((0, -.95, 0), [(.3, 0), (.95, .25), (1.05, .95), (.95, 1.65), (.3, 1.9)], STEEL, 16)
    g, at_ = sv('foot' + str(i))
    with g, at_: W.lathe((0, 0, 0), [(2.0, 0), (2.1, .4), (1.2, 1.1), (.6, 1.7)], RUST, 18); [W.box((sin(a) * 1.9, 0, cos(a) * 1.9), (.7, .6, 1.3), STEEL, a=math.degrees(a), bevel=.1) for a in (0, 2.1, 4.2)]
del WAYS['sv_thigh']; W.P = [p for p in W.P if p['group'] != 'own:sv_thigh']
[leg(i) for i in range(4)]
g, at_ = sv('boom')          # its crane arm, one metre long in z, drawn as long as it has to be
with g, at_: [W.beam((sx * .55, sy * .5, 0), (sx * .55, sy * .5, 1), .16, .16, PINK) for sx in (-1, 1) for sy in (-1, 1)]; [W.beam((sx * .55, -.5, k * .1), (sx * .55, .5, k * .1 + .1), .08, .012, PINK) for sx in (-1, 1) for k in range(10)]
g, at_ = sv('mast')
with g, at_: W.cyl((0, 0, 0), .8, 7, STEEL, 16, r2=.6); W.box((0, 6.4, 0), (1.9, 1.3, 1.9), PINK, bevel=.2)
g, at_ = sv('claw')          # a grab that hangs mouth down, its foot is at y = 0
with g, at_:
    W.cyl((0, 3.6, 0), .8, 1.1, STEEL, 16); W.dome((0, 4.7, 0), .8, .5, PINK, 16)
    for a in np.arange(4) * pi / 2 + pi / 4: d = V(sin(a), 0, cos(a)); W.pipe([d * .5 + V(0, 3.8, 0), d * 2.2 + V(0, 3.0, 0), d * 2.5 + V(0, 1.5, 0), d * 1.5 + V(0, .1, 0)], np.array([.3, .42, .36, .12]), WH, 9); W.lathe(tuple(d * 2.3 + V(0, 2.3, 0)), [(.44, 0), (.44, .3)], PINK, 10)
g, at_ = sv('rope')          # one metre upwards
with g, at_: W.cyl((0, 0, 0), .09, 1, DARK, 7, bevel=0)
g, at_ = sv('tow')
with g, at_: W.cyl((0, 0, 0), .13, 1, M('steel', '#d8a24a', 1.2), 8, bevel=0)
g, at_ = sv('hook')
with g, at_: W.pipe([(0, .9, 0), (0, .3, 0), (.5, -.2, 0), (.35, -.8, 0), (-.25, -.85, 0), (-.5, -.4, 0)], np.array([.2, .22, .24, .22, .18, .06]), M('steel', '#d8a24a', 1.2), 9)
g, at_ = sv('anchor')
with g, at_: W.at(0, 0, 0).__enter__(); anchor(W); W.stack.pop()
for i in range(4):
    g, at_ = sv('junk' + str(i))
    with g, at_: (barrel(W) if i % 2 else W.box((0, 0, 0), (1.1, 1.1, 1.1), paint(HUES[i], .5), bevel=.08))
g, at_ = sv('coils')         # the line that is wound round the mast, one metre high
with g, at_: [W.lathe((0, .06 + i * .125, 0), [(.60, -.05), (.72, 0), (.60, .05)], M('steel', '#d8a24a', 1.2), 14) for i in range(8)]
g, at_ = own('washing')      # when it is all over somebody lives in it
with g, at_: flags((-5, 6, -3), (3.4, 9.4, -2), .6, wash=True, n=7); W.beam((-5, 0, -3), (-5, 6.2, -3), .12, .12, WOOD)
# ---------------------------------------------------------------- the horizon: ships from everywhere. Nobody sailed here
def rocket(s, h):
    m = paint(h, .4); W.lathe((0, 0, 0), [(2.2 * s, 0), (3.2 * s, 5 * s), (3.4 * s, 11 * s), (2.6 * s, 18 * s), (1.2 * s, 23 * s), (0, 25.5 * s)], m, 24); W.lathe((0, 17 * s, 0), [(2.75 * s, 0), (2.7 * s, 1.2 * s)], paint('#efe3c8', .3), 24)
    for a in (0, 120, 240):
        with W.at(0, 0, 0, a): W.slab([(2.4 * s, -.2 * s), (7 * s, -.2 * s), (7 * s, .2 * s), (2.4 * s, .2 * s)], -3 * s, 1.5 * s, paint('#efe3c8', .4)); W.beam((2.6 * s, 7 * s, 0), (6.6 * s, 1.2 * s, 0), .4 * s, .9 * s, m)
    [port(0, y * s, 3.36 * s, 0, 1.0 * s, GLASS) for y in (9, 13)]
def submarine(s, h):
    m = paint(h, .5); t = np.linspace(-1, 1, 26); r = 3.6 * s * np.sqrt(np.clip(1 - np.abs(t) ** 3.2, 0, 1)); W.pipe([(0, 0, x * 21 * s) for x in t], np.maximum(r, .05), m, 18); W.box((0, 2.6 * s, 2 * s), (2.4 * s, 4.6 * s, 6.4 * s), m, bevel=.6 * s); W.pipe([(0, 7 * s, 2 * s), (0, 10 * s, 2 * s), (0, 10.3 * s, 3 * s)], .25 * s, STEEL, 8); [port(3.5 * s, .6 * s, z_ * s, 90, .7 * s, WARM) for z_ in (-8, -4, 0, 4, 8)]; W.box((0, -.2 * s, -19 * s), (9 * s, .4 * s, 3 * s), m, bevel=.1)
def saucer(s, h): W.lathe((0, 0, 0), [(0, -2.2 * s), (5 * s, -1.6 * s), (13 * s, .4 * s), (13.4 * s, .9 * s), (12.6 * s, 1.4 * s), (5.4 * s, 2.6 * s)], paint(h, .4), 36); W.dome((0, 2.5 * s, 0), 5.3 * s, 4.6 * s, M('panel', '#7fc9c4', 3., wear=.1), 26); [W.dome((sin(a) * 11 * s, 1.55 * s, cos(a) * 11 * s), .7 * s, .5 * s, LINE, 10) for a in np.arange(12) * pi / 6]
def galleon(s, h):
    with W.at(0, 0, 0): hull(34 * s, 5.2 * s, 9 * s, h, low='#7a4030', sheer=3.4 * s, stripe='#e6b657', mat='planks', wear=.2)
    for z_, t in ((-7 * s, 24 * s), (4 * s, 28 * s), (12 * s, 20 * s)): pole(0, z_, 0, t, .4 * s); [(yard_ := W.beam((-w * s, y * t, z_), (w * s, y * t, z_), .3 * s, .3 * s, WOOD), sail(-w * s * .9, w * s * .9, y * t - 7 * s, y * t - .2, z_ + .4, 1.8 * s, seed=int(z_ + y * 50), hue=RND(['#efe3c8', '#d9c9a4', '#e0a08a']))) for y, w in ((.52, 6), (.86, 4.4))]
def freighter(s, h): hull(60 * s, 7 * s, 11 * s, h, sheer=2.5 * s, stripe='#efe3c8', seg=36); W.box((0, 0, -20 * s), (10 * s, 9 * s, 8 * s), paint('#efe3c8', .5), bevel=.2 * s); W.cyl((0, 9 * s, -20 * s), 1.6 * s, 5 * s, paint('#e0523c', .4), 16); [W.box((x * 3.1 * s, 0, z_ * s), (2.9 * s, (2.8 if (x + k) % 2 else 5.4) * s, 5.6 * s), M('corrugated', HUES[(x + k) % 7], 2.4, wear=.4), bevel=.05) for k, z_ in enumerate((-10, -4, 2, 8, 14)) for x in (-1, 0, 1)]
def goal(): pass
FAR = [(galleon, 62, 128, 1.1, '#8a4a34', 30, 7, 0), (rocket, -58, 118, 1.5, '#e0523c', 0, 0, 24), (freighter, 78, 214, 1.1, '#4f8f98', 160, 5, -4), (submarine, -52, 200, 1.3, '#e6b657', 40, 0, -10), (saucer, -78, 262, 1.6, '#c9cfd6', 0, 18, 8), (galleon, 54, 292, 1.3, '#5a6a8a', 200, -9, 0), (rocket, 66, 350, 2.0, '#57a39c', 40, 14, -12), (freighter, -92, 350, 1.5, '#d98a4a', 20, -14, 6), (submarine, 60, 404, 1.2, '#d98fa3', -30, 0, 14), (saucer, 86, 470, 2.0, '#d9b36a', 0, -24, 0), (galleon, -58, 462, 1.6, '#7a4a34', 70, 8, -4), (freighter, -84, 548, 1.6, '#8fb06c', 150, 10, 4), (rocket, 84, 580, 2.6, '#efe3c8', 0, -28, 10), (galleon, 74, 660, 1.5, '#4a6a6a', 120, -8, 5), (submarine, -78, 640, 1.9, '#7f9fc9', 100, 0, 18), (freighter, -140, 130, 2.2, '#c9584a', 100, 9, 8), (rocket, 150, 120, 3.2, '#e6b657', 0, 20, 14), (galleon, 160, 300, 2.6, '#8a4a34', 60, 12, 0), (saucer, -170, 440, 3.4, '#b9c4c9', 0, 30, 10), (freighter, 190, 470, 3.0, '#57a39c', 40, -16, 6), (rocket, -160, 640, 3.6, '#d98fa3', 0, 16, -18), (galleon, -110, -40, 2.0, '#6a4a3a', 80, -10, 6), (freighter, 100, 20, 1.6, '#e0a24a', 80, 12, 0), (submarine, 40, 760, 3.0, '#4f8f98', 70, 0, -16), (freighter, -80, 800, 2.8, '#c9584a', 95, 14, 8), (galleon, 130, 780, 3.0, '#7a5a3a', 60, -12, 0)]
with W.set(solid=False):
    for f, x, z, s, h, a, tz, tx in FAR:
        deep = dict(galleon=.6, freighter=1.5, rocket=-2, submarine=0, saucer=1.)[f.__name__] * s
        with W.at(x, deep, z, R=yaw(a) @ rot(x=tx, z=tz)): f(s, h)
    for i in range(46):      # masts, bows and buoys standing out of the water between them
        x, z = rnd.uniform(-120, 120), rnd.uniform(110, 720)
        if min(abs(x - np.interp(z, [90, 129, 183, 215, 312, 361, 393, 426, 499, 612], [0, -19, 22, 22, -14, 8, -31, 5, 12, 0])), 200) < (24 if z < 560 else 62): continue
        if i % 3: pole(x, z, -5, rnd.uniform(6, 17), .3); W.beam((x - 3, 5, z), (x + 3, 5.4, z), .2, .2, WOOD)
        else:
            with W.at(x, rnd.uniform(-1, 2), z, R=yaw(rnd.uniform(0, 360)) @ rot(x=rnd.uniform(-28, 28), z=rnd.uniform(-24, 24))): hull(rnd.uniform(12, 22), rnd.uniform(2.4, 4), 4, RND(), stripe='#efe3c8', seg=20)
    # rocks far out, and at the end of it all the chimneys of the Twice Works
    for i in range(26): a = i * 2.39996; r = 190 + 14 * (i % 7) * 2; W.blob((sin(a) * r, -8, 320 + cos(a) * r * 2.3), (rnd.uniform(18, 40), rnd.uniform(20, 58), rnd.uniform(18, 40)), ROCK.but(scale=9.), seed=i + 60, rough=.3, f=1.5, seg=18)
    for i, (x, h, r) in enumerate(((-34, 120, 9), (-6, 150, 11), (24, 128, 9), (52, 104, 8))): W.cyl((x, -5, 1010), r, h, WH.but(scale=12.), 26, r2=r * .8, bevel=0); [W.lathe((x, h * k, 1010), [(r * (1 - .2 * k) + .15, 0), (r * (1 - .2 * k) + .1, 5)], PINK, 26) for k in (.5, .7, .92)]
    W.box((8, -5, 1016), (150, 46, 40), WH.but(scale=12.), bevel=1.)
SMOKE = [(-34, 116, 1010), (-6, 146, 1010), (24, 124, 1010), (52, 100, 1010)]
# ---------------------------------------------------------------- what happens where
S0 = (0, G(0, -2), -2); E_('start', *S0, 0); C_ = lambda x, y, z, id, a=0, r=4.: E_('check', x, y, z, a, id=id, r=r); C_(*S0, 'rust'); C_(0, G(0, 50), 50, 'cove', r=6.); C_(0, 2.6, 91.5, 'pier', r=4.); C_(*P1[:3], 'barge'); C_(P2[0], P2[1], P2[2] + 3, 'galleon', r=6.); C_(LX, LY, 298, 'liner', r=6.); C_(T0[0], T0[1], 325, 'rigging', r=5.)
for q, id in ((T1, 'nest'), (T2, 'boom'), (T3, 'high'), (T4, 'last')): C_(*q[:3], id, r=4.6)
C_(AX, AY, AZ - 21, 'salvager', r=6.)
SAY = lambda x, y, z, id, r=6.: E_('say', x, y, z, id=id, r=r); SAY(0, 2.4, 5, 'r_hello'); SAY(0, 2.4, 25, 'r_ships', 6.); SAY(-2, 2.4, 42, 'r_gun', 5.); SAY(0, 2.6, 91, 'r_mast', 5.); SAY(*P1[:3], 'r_push', 5.); SAY(22, 13, 192, 'r_dennis', 5.); SAY(22, 13, 209, 'r_chain', 5.); SAY(*T0[:3], 'r_sails', 5.); SAY(*T1[:3], 'r_rise', 5.); SAY(*T4[:3], 'r_view', 6.)
E_('pickup', -2.2, G(-2.2, 43.4), 43.4, what='bottle')
E_('zone', 0, 0, 74, id='cove', size=[17.4, 14, 17.4], round=1, music='fight'); E_('zone', LX, LY, LZ, id='sundeck', size=[LR - .6, 14, LR - .6], round=1, music='fight'); E_('zone', AX, AY, AZ, id='salvager', size=[RR - .6, 16, RR - .6], round=1, boss=1, music='boss')
foe = lambda t, x, z, zn, w_, y=2.45: E_('foe', x, y, z, 180, t=t, zone=zn, wave=w_)
for t, x, z, w_ in (('fetcher', -5, 82, 0), ('fetcher', 5, 82, 0), ('fetcher', 0, 86, 0), ('valet', 0, 83, 0), ('buzzer', -9, 80, 1), ('buzzer', 9, 80, 1), ('fetcher', -11, 72, 1), ('fetcher', 11, 72, 1), ('fetcher', 0, 87, 1), ('valet', -6, 85, 2), ('valet', 6, 85, 2), ('hauler', 0, 85, 2)): foe(t, x, z, 'cove', w_)
for t, x, z, w_ in (('valet', -7, 6, 0), ('valet', 7, 6, 0), ('buzzer', 0, 9, 0), ('fetcher', -11, 0, 0), ('fetcher', 11, 0, 0), ('fetcher', -4, 11, 1), ('fetcher', 4, 11, 1), ('fetcher', 0, 13, 1), ('buzzer', -8, 9, 1), ('buzzer', 8, 9, 1), ('hauler', 0, 10, 1), ('hauler', -8, 6, 2), ('hauler', 8, 6, 2), ('valet', 0, 12, 2), ('fetcher', -12, 3, 2), ('fetcher', 12, 3, 2), ('buzzer', 0, 9, 2)): foe(t, LX + x, LZ + z, 'sundeck', w_, LY + .05)
def crates(x, y, z, L):
    for i, t in enumerate(L): E_('crate', x + (i % 3) * 1.0 + (i // 3) * .1, G(x, z) if y is None else y, z + (i // 3) * 1.0, i * 13, t=t)
crates(-7.6, None, 1, 'www'); crates(6.2, None, 21.5, 'wwmw'); crates(5.4, None, 48, 'waaw'); crates(-7.4, None, 50, 'ww'); crates(-13, None, 72, 'waa'); crates(11, None, 76, 'aaw'); crates(1.6, 2.6, 90, 'wa'); crates(P1[0] + 1.6, P1[1], P1[2] + 1.6, 'ww'); crates(18.4, 13, 200, 'waw'); crates(24.6, 13, 193, 'wa'); crates(LX + 6, LY, 326, 'waaw'); crates(LX - 9, LY, 325.6, 'aam'); crates(T1[0] + 1.6, T1[1], T1[2] + 1.6, 'ww'); crates(T2[0] - 2.4, T2[1], T2[2] - 1, 'wa'); crates(T3[0] + 1.2, T3[1], T3[2] + 1.8, 'ww'); crates(T4[0] - 3, T4[1], T4[2] - 2, 'waam'); [crates(AX + sin(a) * 21.5, AY, AZ + cos(a) * 21.5, 'awa') for a in (1.9, 4.4, 2.8)]
for w_, x, z, a, y in (('tilda', 3.2, 6.4, -150, None), ('brine', -6.6, 23.6, 110, None), ('kid', 4.4, 17.4, -140, None), ('kid', 5.6, 18.6, -100, None), ('cap', -5.9, 42.0, 80, None), ('tilda', 7.4, 33.4, -110, None), ('brine', -7.4, 35.6, 60, None), ('kid', -5.6, 53, 140, None), ('look', 25.4, 195, -120, 13.)): E_('folk', x, G(x, z) if y is None else y, z, a, who=w_)
def near(c):
    z = np.clip(c[:, 2], -10, 640); x = np.interp(z, [-10, 90, 129, 183, 215, 312, 361, 393, 426, 477, 499, 560, 612], [0, 0, -19, 22, 22, -14, 8, -31, 5, 27, 12, 4, 0]); return np.maximum(0, np.hypot(c[:, 0] - x, c[:, 2] - z) - np.where(np.abs(c[:, 2] - 612) < 40, 40, 26)) * 1.3
KEY = dict(own=WAYS, arena=list(AR), masts=[list(p) for p in AMASTS], smoke=SMOKE)
if __name__ == '__main__':
    quick = 'quick' in sys.argv; json.dump(KEY, open('src/places/rust_own.json', 'w')); print(len(W.P), 'pieces', sum(len(p['t']) for p in W.P), 'triangles', len(W.ents), 'ents')
    if 'dry' in sys.argv:
        S = [p for p in W.P if p['solid']]; json.dump(dict(ents=W.ents, p=np.round(np.concatenate([p['v'][p['t']].reshape(-1) for p in S]), 4).tolist(), l=np.concatenate([np.full(len(p['t']), p['tag'] if p.get('tag') is not None else p['layer']) for p in S]).tolist(), way=dict(DOCK=DOCK, P1=P1, P2=P2, LINER=LINER, T0=T0, S1=S1, S2=S2, T1=T1, T2=T2, BO=BO, T3=T3, T4=T4, AR=AR)), open('/tmp/rust_col.json', 'w')); sys.exit()
    from PIL import Image; x, z = np.meshgrid(np.linspace(-230, 230, 512), np.linspace(-140, 840, 512)); h = np.clip(ground(x, z), -7, 1); Image.fromarray(np.clip((h + 7) / 8 * 255, 0, 255).astype(np.uint8)).save('public/rust_sea.png')
    W.finish('rust', fine=2., coarse=8., near=near, rays=20 if quick else 96, light=dict(az=140, el=48, sun=[1., .90, .74], sunI=4.6, sky=[.86, 1.10, 1.24]), probe=((-50, 0, -20), (50, 88, 640), 7.))
    import shore; shore.shore('rust')
