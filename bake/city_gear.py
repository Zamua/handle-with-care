"""What drives and flies in the city, of the same stuff as the city itself. python3 bake/city_gear.py -> public/city_gear.bin (read by src/gfx/gear.js). White paint takes the color each one is given; the front looks to +z, the foot is what hovers"""
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'quay.py')).read().split('# ================================================================ the ground')[0])
from city_signs import CITY
cos, sin, pi = math.cos, math.sin, math.pi; G = {}
PAINTW, DARK, CHR, SEAT, GLS = M('panel', '#ffffff', 3.4), M('panel', '#232836', 2.4), M('steel', '#d6dee4', 1.4), M('canvas', '#8a4a35', .7), M('tower', '#5f7f90', 1, .0, wear=0)
HEAD, TAIL, CY, PK, GD = M('plain', '#fff2cf', 1, 1.), M('plain', '#ff2a22', 1, .9), M('plain', '#22d8ff', 1, .95), M('plain', '#ff3f9e', 1, .95), M('plain', '#ffb52e', 1, .95)
def kind(name, f, near): W.kind(name, f, near=near); G[name] = W.kinds[name]
def hull(w, secs, m, n=20, p=2.8, ends=True, glow=None):
    """a smooth body: secs is [(z, half width, bottom, top, how far the top draws in)], rounded like a soap"""
    n = 12 if w.low else n; S = []
    zs = [s[0] for s in secs]; k = len(secs) if w.low else (len(secs) - 1) * 3 + 1; Z = np.interp(np.linspace(0, len(secs) - 1, k), range(len(secs)), zs)
    from scipy.interpolate import PchipInterpolator as Pc
    u = np.arange(len(secs)); q = np.linspace(0, len(secs) - 1, k); col = [Pc(u, [s[i] for s in secs])(q) for i in range(5)]; a = np.linspace(0, 2 * pi, n + 1); X = []
    for z, hw, y0, y1, t in zip(*col):
        c, s = np.cos(a), np.sin(a); x = np.sign(c) * np.abs(c) ** (2 / p); y = np.sign(s) * np.abs(s) ** (2 / p); X.append(np.c_[x * hw * (1 - t * np.clip(y * .5 + .5, 0, 1)), (y0 + y1) / 2 + y * (y1 - y0) / 2, np.full(n + 1, z)])
    X = np.array(X); du = np.gradient(X, axis=0); dv = np.empty_like(X); dv[:, 1:-1] = X[:, 2:] - X[:, :-2]; dv[:, 0] = dv[:, -1] = X[:, 1] - X[:, -2]; N = np.cross(dv, du); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; i, j = [g.ravel() for g in np.meshgrid(np.arange(len(X) - 1), np.arange(n), indexing='ij')]; o = n + 1
    w.mesh(X.reshape(-1, 3), np.r_[np.c_[i * o + j, i * o + j + 1, (i + 1) * o + j + 1], np.c_[i * o + j, (i + 1) * o + j + 1, (i + 1) * o + j]], np.tile([.5, .6], (len(X) * o, 1)) if m is GLS else np.c_[np.tile(a * .5, len(X)), np.repeat(X[:, 0, 2], o)], m, n=N.reshape(-1, 3))
    for e, sg in ((0, -1), (-1, 1)):
        if ends: P = X[e][:-1]; c = P.mean(0); f = [[n, (g + 1) % n, g] if sg < 0 else [n, g, (g + 1) % n] for g in range(n)]; w.mesh(np.r_[P, c[None]], f, np.tile([.5, .6], (n + 1, 1)) if m is GLS else np.r_[P, c[None]][:, :2], m, n=np.tile(V(0, 0, sg), (n + 1, 1)))
def pods(w, xs, zs, r, y=.0, c=CY):
    """rings of light it floats on"""
    for x in xs:
        for z in zs: w.lathe((x, y, z), [(r * .55, .0), (r, .02), (r * 1.04, .12), (r * .8, .24), (0, .26)], DARK, 10 if w.low else 20); w.lathe((x, y - .015, z), [(r * .62, .0), (r * .92, .004)], c, 10 if w.low else 20) if w.low else [w.lathe((x, y - .015 - j * .012, z), [(r * (.88 - j * .22), .012), (r * (.76 - j * .22), 0), (r * (.70 - j * .22), .012)], c, 20) for j in range(3)]
def glasshouse(w, secs, posts=()): hull(w, secs, GLS, 16, 3.2); [w.pipe(p, .035, PAINTW, 5) for p in posts]
def car(kindof):
    def f(w):
        L, H = dict(car=(2.05, 1.), taxi=(2.1, 1.08), van=(2.5, 1.5), sport=(2.2, .82))[kindof]
        if kindof == 'van': hull(w, [(-L, .84, .28, 1.75, .06), (-L + .25, .98, .22, 1.98, .08), (0, 1.02, .20, 2.02, .08), (L * .5, 1.0, .20, 1.92, .12), (L * .72, .96, .22, 1.10, .10), (L * .93, .86, .28, .92, .1), (L, .66, .36, .78, .1)], PAINTW); glasshouse(w, [(L * .38, .93, 1.12, 1.80, .14), (L * .58, .90, 1.05, 1.66, .16), (L * .76, .72, 1.02, 1.14, .1)])
        else:
            hull(w, [(-L, .62, .38, .80, .1), (-L * .92, .86, .28, .92 * H + .02, .12), (-L * .45, .98, .22, .98 * H, .14), (L * .2, .99, .22, .94 * H, .14), (L * .7, .94, .24, .82 * H, .16), (L * .93, .78, .30, .70 * H, .2), (L, .52, .38, .60 * H, .2)], PAINTW, 24)
            glasshouse(w, [(-L * .66, .60, .86 * H, .92 * H, .1), (-L * .42, .82, .80 * H, 1.36 * H, .30), (-L * .05, .84, .80 * H, 1.44 * H, .30), (L * .24, .78, .78 * H, 1.22 * H, .28), (L * .48, .58, .76 * H, .84 * H, .1)]); hull(w, [(-L * .36, .56, 1.34 * H, 1.40 * H, .1), (-L * .1, .60, 1.40 * H, 1.475 * H, .1), (L * .12, .52, 1.30 * H, 1.37 * H, .1)], PAINTW, 14)
        [w.lathe((s * .62, .56 * min(H, 1.1), L * .925), [(0, 0), (.15, .0), (.13, .06), (0, .09)], HEAD, 8 if w.low else 16, R=rot(90)) for s in (-1, 1)]; w.box((0, .60 * min(H, 1.1) + (.5 if kindof == 'van' else 0), -L * .965), (1.15, .075, .08), TAIL, bevel=0); w.box((0, .24, 0), (1.55, .05, L * 1.5), DARK, bevel=0)
        [w.box((s * 1.0, .335, 0), (.03, .045, L * 1.25), CY, bevel=0) for s in (-1, 1)]; pods(w, (-.62, .62), (-L * .62, L * .62), .34, .0)
        if kindof == 'taxi': w.box((0, 1.53, -.2), (.86, .26, .22), GD, bevel=.03); [w.quad((s * 1.0, .62, -s * (-1.0 + i * .25)), (s * 1.0, .62, -s * (-1.0 + i * .25 + .125)), (s * .995, .74, -s * (-1.0 + i * .25 + .125)), (s * .995, .74, -s * (-1.0 + i * .25)), DARK) for s in (-1, 1) for i in range(8)]
    return f
for k_ in ('car', 'taxi', 'van', 'sport'): kind(k_, car(k_), 30)
def bus(w):
    hull(w, [(-4.9, 1.0, .45, 2.8, .03), (-4.6, 1.22, .36, 3.02, .04), (0, 1.26, .34, 3.08, .04), (4.4, 1.24, .34, 3.02, .05), (4.95, 1.02, .46, 2.5, .10)], PAINTW, 20, 6.)
    for s in (-1, 1): w.quad((s * 1.265, 1.45, -s * -4.2), (s * 1.265, 1.45, -s * 4.0), (s * 1.24, 2.55, -s * 4.0), (s * 1.24, 2.55, -s * -4.2), M('tower', '#5f7f90', 1, .6, wear=2 / 7), uv=[[0, .25], [6, .25], [6, .92], [0, .92]]); w.box((s * 1.27, .62, 0), (.03, .07, 8.4), GD, bevel=0); u, v, a, b = CITY['cake' if s > 0 else 'noodle']; w.quad((s * 1.285, .78, -s * -2.6), (s * 1.285, .78, -s * 2.6), (s * 1.285, 1.36, -s * 2.6), (s * 1.285, 1.36, -s * -2.6), M('screen', '#ffffff', 1, .34), uv=[[u, v], [u + a, v], [u + a, v + b], [u, v + b]])
    w.quad((-.98, 1.25, 4.93), (.98, 1.25, 4.93), (.95, 2.5, 4.93), (-.95, 2.5, 4.93), M('tower', '#5f7f90', 1, 1., wear=2 / 7), uv=[[0, .36], [1, .36], [1, .84], [0, .84]]); [w.lathe((s * .72, .80, 4.90), [(0, 0), (.16, 0), (0, .08)], HEAD, 8 if w.low else 14, R=rot(90)) for s in (-1, 1)]; w.box((0, .9, -4.93), (1.7, .10, .06), TAIL, bevel=0); w.box((0, 2.62, 4.90), (1.4, .26, .10), GD, bevel=0); pods(w, (-.75, .75), (-3.4, 3.4), .46, .06)
kind('bus', bus, 44)
def train(w):       # one car of the train above the streets; it sits over its beam
    hull(w, [(-5.6, 1.25, -.5, 2.55, .10), (-5.2, 1.42, -.6, 2.72, .10), (0, 1.46, -.6, 2.78, .10), (5.2, 1.42, -.6, 2.72, .10), (5.6, 1.25, -.5, 2.55, .10)], PAINTW, 20, 4.6)
    for s in (-1, 1): w.quad((s * 1.43, .85, -s * -4.8), (s * 1.43, .85, -s * 4.8), (s * 1.36, 2.05, -s * 4.8), (s * 1.36, 2.05, -s * -4.8), M('tower', '#5f7f90', 1, .85, wear=2 / 7), uv=[[0, .30], [7, .30], [7, .90], [0, .90]]); w.box((s * 1.455, .40, 0), (.03, .12, 10.2), CY, bevel=0)
    w.quad((-.95, 1.0, 5.64), (.95, 1.0, 5.64), (.95, 2.0, 5.64), (-.95, 2.0, 5.64), GLS, uv=[[.5, .6]] * 4); w.box((0, .3, 5.62), (1.6, .08, .06), HEAD, bevel=0); w.box((0, .3, -5.62), (1.6, .08, .06), TAIL, bevel=0)
kind('train', train, 70)
def bot(w):         # a small post drone with a parcel under it
    hull(w, [(-.30, .10, -.06, .10, .1), (-.18, .22, -.10, .17, .1), (.10, .24, -.10, .18, .1), (.30, .13, -.04, .12, .1)], PAINTW, 14); w.lathe((0, .04, .27), [(0, 0), (.075, 0), (0, .04)], CY, 10, R=rot(90)); [(w.beam((s * .2, .08, z * .16), (s * .42, .12, z * .34), .04, .03, DARK), w.lathe((s * .42, .10, z * .34), [(.17, 0), (.19, .03), (.17, .06)], DARK, 9 if w.low else 16), w.lathe((s * .42, .115, z * .34), [(.165, .0), (0, .006)], M('plain', '#9fb0b8', 1), 9)) for s in (-1, 1) for z in (-1, 1)]; w.box((0, -.42, 0), (.36, .30, .36), M('cardboard', '#d2a26a', 1.), bevel=.01)
kind('bot', bot, 14)
def walker(w):      # a waiter on one wheel: a round robot of a metre
    w.lathe((0, 0, 0), [(0, 0), (.20, .03), (.24, .16), (.18, .30), (.10, .34)], DARK, 10 if w.low else 20); w.lathe((0, .30, 0), [(.12, 0), (.27, .12), (.31, .34), (.26, .56), (.12, .64)], PAINTW, 10 if w.low else 24); w.lathe((0, .90, 0), [(.0, 0), (.20, .03), (.25, .16), (.20, .30), (0, .36)], PAINTW, 10 if w.low else 24); w.box((0, 1.0, .19), (.32, .15, .09), DARK, bevel=.03); [w.lathe((s * .075, 1.075, .235), [(0, 0), (.034, 0), (0, .012)], CY, 8 if w.low else 14, R=rot(90)) for s in (-1, 1)]; w.pipe([(0, 1.25, 0), (.02, 1.42, -.02)], .012, CHR, 5); w.lathe((.02, 1.41, -.02), [(0, 0), (.03, .03), (0, .06)], GD, 8)
    w.pipe([(-.30, .74, .02), (-.38, .70, .16), (-.22, .80, .36)], .035, CHR, 6); w.pipe([(.30, .74, .02), (.38, .70, .16), (.22, .80, .36)], .035, CHR, 6); w.lathe((0, .82, .42), [(0, 0), (.24, .0), (.26, .025), (0, .02)], CHR, 10 if w.low else 22); [w.lathe((x, .84, z), [(.035, 0), (.045, .11), (0, .11)], M('plain', c, 1), 8) for x, z, c in ((-.10, .42, '#ff7a5a'), (.06, .36, '#ffd04a'), (.08, .50, '#7ad0c0'))]
kind('waiter', walker, 16)
def board(w):
    """the hoverboard: 1.5 m, deck at 0, nose and tail turned up, two rings of light under it and a line of light round its edge"""
    lo = w.low; n = 9 if lo else 27; Z = np.linspace(-.78, .78, n); up = lambda z: .13 * np.clip((abs(z) - .46) / .32, 0, 1) ** 1.8; wide = lambda z: .205 * (1 - (abs(z) / .80) ** 5) ** .5 * (1 - .10 * math.cos(z * 3.6)); T = .045
    for side, m, y in ((1, M('panel', '#2a3040', .5, wear=.1), 0.), (-1, PAINTW, -T)):        # the deck, and what one sees from below
        v = [(x, y + up(z), z) for z in Z for x in (-wide(z), wide(z))]; f = [q for i in range(n - 1) for q in ([2 * i, 2 * i + 2, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 1])]; w.mesh(v, f if side > 0 else [q[::-1] for q in f], [(a[0], a[2]) for a in v], m)
    for s in (-1, 1):       # its edge, with the light in it
        for y0, y1, o, m in ((-T, -.030, .0, PAINTW), (-.030, -.016, .006, PK if s > 0 else CY), (-.016, .0, .0, PAINTW)):
            v = [(s * (wide(z) + o), y + up(z), z) for z in Z for y in (y0, y1)]; f = [q for i in range(n - 1) for q in ([2 * i, 2 * i + 1, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 2])]; w.mesh(v, f if s < 0 else [q[::-1] for q in f], [(a[2], a[1]) for a in v], m)
    for z in (-.44, .44):       # rings it floats on
        w.lathe((0, -.17, z), [(.10, .02), (.155, .0), (.175, .03), (.17, .10), (.12, .125), (.0, .125)], DARK, 14 if lo else 32); w.lathe((0, -.178, z), [(.11, .012), (.158, .0)], CY, 14 if lo else 32); w.lathe((0, -.118, z), [(.178, 0), (.178, .02)], CY, 14 if lo else 32); w.lathe((0, -.165, z), [(0, 0), (.045, 0), (.03, .03)], CHR, 8 if lo else 16)
    if lo: return
    [w.box((s * .05, .002, z), (.02, .006, .34), M('plain', c, 1, .5), a=s * 18, bevel=0) for z, c in ((-.0, '#ff4f9a'), (.0, '#38dcff')) for s in ((1,) if c == '#ff4f9a' else (-1,))]; [w.box((0, .001 + up(z), z), (.30, .008, .035), CHR, bevel=0) for z in (-.56, .56)]
    w.box((0, -.075, 0), (.16, .05, .44), DARK, bevel=.012); [w.box((s * .083, -.055, 0), (.006, .014, .36), PK if s > 0 else CY, bevel=0) for s in (-1, 1)]
kind('board', board, 14)
def cabin(w):       # the glass lift: floor, three sides, a roof of light; open towards its house
    w.box((0, -.16, 0), (2.9, .16, 2.9), PAINTW, bevel=.03); w.box((0, 2.75, 0), (2.9, .14, 2.9), PAINTW, bevel=.04); w.box((0, 2.72, 0), (2.3, .03, 2.3), HEAD, bevel=0); w.lathe((0, -.17, 0), [(.7, 0), (1.05, .005)], CY, 12 if w.low else 30)
    [w.box((sx * 1.4, 0, sz * 1.4), (.09, 2.75, .09), CHR, bevel=0) for sx in (-1, 1) for sz in (-1, 1)]; [w.beam(p, q_, .07, .07, CHR, bevel=0) for p, q_ in (((-1.4, 1.05, 1.4), (1.4, 1.05, 1.4)), ((-1.4, 1.05, -1.4), (-1.4, 1.05, 1.4)), ((1.4, 1.05, -1.4), (1.4, 1.05, 1.4)))]
    [w.quad(*p, GLS.but(tint='#bfeaf2'), uv=[[.5, .6]] * 4) for p in ([(-1.4, 0, 1.42), (1.4, 0, 1.42), (1.4, .95, 1.42), (-1.4, .95, 1.42)], [(1.42, 0, 1.4), (1.42, 0, -1.4), (1.42, .95, -1.4), (1.42, .95, 1.4)], [(-1.42, 0, -1.4), (-1.42, 0, 1.4), (-1.42, .95, 1.4), (-1.42, .95, -1.4)])]
kind('cabin', cabin, 60)
def buoy(w):        # out where the board turns round: a float, a cage and a lamp on top. The sea is at 0
    n = 10 if w.low else 26; w.lathe((0, -.7, 0), [(0, 0), (.9, .10), (1.15, .5), (1.15, .95), (.95, 1.12), (.0, 1.16)], M('panel', '#ff8a2a', 2.), n); w.lathe((0, .06, 0), [(1.16, 0), (1.17, .05), (1.16, .10)], M('panel', '#fff4e0', 2.), n)
    [w.beam((cos(a) * .72, .44, sin(a) * .72), (cos(a) * .24, 2.5, sin(a) * .24), .08, .08, M('panel', '#ff8a2a', 2.), bevel=0) for a in (0, pi / 2, pi, pi * 1.5)]; w.lathe((0, 1.35, 0), [(.50, 0), (.55, .05), (.50, .10), (.45, .05), (.50, 0)], M('panel', '#fff4e0', 2.), n); w.lathe((0, 2.45, 0), [(0, 0), (.34, 0), (.34, .10), (0, .12)], DARK, n); w.lathe((0, 2.56, 0), [(.20, 0), (.25, .14), (.20, .32), (0, .40)], GD, 8 if w.low else 18)
kind('buoy', buoy, 60)
# ---------------------------------------------------------------- animals: a body, and legs, tails and wings of their own that src/places/city_make.js moves. All white paint, each gets its color
FUR, NOSE, EYE, BEAK = M('cloth', '#ffffff', .8), M('plain', '#1c1a1e', 1), M('plain', '#120f14', 1), M('plain', '#ff9a3a', 1)
def ball(w, p, r, m, n=12, sq=(1, 1, 1)): w.lathe(p, [(0, -r * sq[1]), (r * .7 * sq[0], -r * .7 * sq[1]), (r * sq[0], 0), (r * .7 * sq[0], r * .7 * sq[1]), (0, r * sq[1])], m, 6 if w.low else n)
def dog(w):         # the foot of the body is at the height of the hips, 0; it looks to +z
    hull(w, [(-.34, .05, -.02, .10, .1), (-.26, .125, -.09, .16, .1), (-.02, .125, -.08, .15, .1), (.18, .15, -.13, .18, .1), (.30, .09, -.04, .17, .1), (.34, .04, .02, .12, .1)], FUR, 14, 2.3)
    hull(w, [(.22, .08, .06, .22, .1), (.30, .085, .16, .36, .1), (.36, .085, .24, .44, .1)], FUR, 12, 2.2, True)
    hull(w, [(.24, .06, .30, .44, .1), (.33, .115, .25, .485, .1), (.42, .105, .26, .47, .1), (.49, .065, .265, .38, .1), (.60, .05, .27, .35, .1), (.63, .02, .29, .33, .1)], FUR, 14, 2.3); ball(w, (0, .345, .625), .028, NOSE, 8)
    for s in (-1, 1): ball(w, (s * .062, .405, .462), .019, EYE, 8); hull(w, [(.29, .012, .24, .40, .1), (.34, .022, .20, .45, .1), (.39, .012, .25, .41, .1)], FUR, 8) if False else w.mesh([(s * .085, .46, .29), (s * .085, .46, .38), (s * .165, .30, .32), (s * .155, .31, .37), (s * .12, .47, .335)], [[0, 2, 3], [0, 3, 1], [0, 4, 2], [1, 3, 4], [0, 3, 2], [0, 1, 3], [0, 2, 4], [1, 4, 3]], [(0, 0), (1, 0), (0, 1), (1, 1), (.5, 0)], FUR)
    w.lathe((0, .19, .275), [(.10, 0), (.107, .02), (.10, .04)], M('plain', '#e2433a', 1), 10 if w.low else 16, R=rot(38))
kind('dog', dog, 12)
def cat(w):
    hull(w, [(-.24, .04, .0, .08, .1), (-.18, .085, -.06, .11, .1), (0, .08, -.045, .10, .1), (.14, .085, -.07, .12, .1), (.21, .05, .0, .12, .1)], FUR, 14, 2.2); hull(w, [(.13, .05, .06, .20, .1), (.19, .096, .09, .265, .1), (.27, .098, .09, .26, .1), (.325, .055, .10, .19, .1), (.345, .02, .12, .16, .1)], FUR, 14, 2.2); ball(w, (0, .155, .343), .014, M('plain', '#e88a8a', 1), 8)
    for s in (-1, 1): ball(w, (s * .046, .20, .306), .019, M('plain', '#b8d43a', 1, .2), 8); ball(w, (s * .049, .20, .319), .010, EYE, 6); w.mesh([(s * .03, .25, .235), (s * .092, .225, .235), (s * .072, .335, .225), (s * .06, .235, .19)], [[0, 1, 2], [0, 2, 1], [1, 3, 2], [1, 2, 3], [3, 0, 2], [3, 2, 0]], [(0, 0), (1, 0), (.5, 1), (.5, 0)], FUR)
kind('cat', cat, 10)
def leg(w): w.lathe((0, -.36, 0), [(0, 0), (.045, .0), (.05, .04), (.034, .09), (.036, .2), (.06, .34), (.05, .40), (0, .42)], FUR, 6 if w.low else 11); w.lathe((0, -.36, .03), [(0, 0), (.045, .005), (.036, .045), (0, .05)], FUR, 6 if w.low else 10)
kind('leg', leg, 9)
def tail(w): w.pipe([(0, 0, 0), (0, .10, -.05), (0, .22, -.06), (0, .33, -.02)], [.030, .034, .028, .012], FUR, 5 if w.low else 8)
kind('tail', tail, 9)
def pigeon(w):
    hull(w, [(-.20, .03, .10, .12, .1), (-.10, .055, .07, .15, .1), (.02, .072, .04, .18, .1), (.09, .05, .08, .21, .1), (.12, .02, .12, .18, .1)], FUR, 10, 2.1); ball(w, (0, .245, .10), .042, FUR, 10); w.lathe((0, .15, .085), [(.045, 0), (.034, .07), (.03, .09)], M('steel', '#4a9a84', 1.), 8); w.lathe((0, .24, .135), [(.014, 0), (0, .035)], BEAK, 6, R=rot(90)); [ball(w, (s * .035, .255, .115), .009, M('plain', '#ff7a2a', 1), 6) for s in (-1, 1)]; [w.beam((s * .025, .06, .0), (s * .025, .0, .01), .008, .008, BEAK, bevel=0) for s in (-1, 1)]
kind('pigeon', pigeon, 8)
def wing(w): w.mesh([(0, 0, .07), (0, 0, -.09), (.15, .012, .06), (.14, .006, -.10), (.27, .0, -.04), (.22, .0, -.12)], [[0, 2, 3], [0, 3, 1], [2, 4, 5], [2, 5, 3], [0, 3, 2], [0, 1, 3], [2, 5, 4], [2, 3, 5]], [(0, 0), (0, 1), (1, 0), (1, 1), (2, 0), (2, 1)], FUR)
kind('wing', wing, 8)
def duck(w):
    hull(w, [(-.24, .03, .10, .15, .1), (-.15, .10, .0, .14, .1), (.02, .13, -.04, .15, .1), (.14, .10, -.02, .15, .1), (.20, .03, .04, .12, .1)], FUR, 12, 2.2); w.lathe((0, .10, .13), [(.055, 0), (.042, .08), (.045, .12)], FUR, 7 if w.low else 12); ball(w, (0, .25, .145), .062, FUR, 12); hull(w, [(.19, .034, .222, .25, .1), (.235, .036, .224, .24, .1), (.27, .022, .226, .236, .1)], BEAK, 8); [ball(w, (s * .05, .265, .175), .010, EYE, 6) for s in (-1, 1)]
kind('duck', duck, 10)
# what the parts of the city bring along that moves (bake/city_gears/*.py)
for p_ in sorted(os.listdir(os.path.join(here, 'city_gears'))):
    if p_.endswith('.py'): exec(compile(open(os.path.join(here, 'city_gears', p_)).read(), p_, 'exec'))
W.rnd = None
things(G, 'public/city_gear.bin')
