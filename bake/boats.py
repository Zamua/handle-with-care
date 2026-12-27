"""The boats: a sloop under sail, a fishing smack, a rowing boat, of the same stuff as the town. python3 bake/boats.py -> public/boats.bin (read by src/gfx/gear.js, sailed by src/gfx/boats.js)
The bow looks to +z and the water is at 0; every hull goes well below it. What is painted (_paint, _sail) is white here and takes the color each boat is given"""
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'quay.py')).read().split('# ================================================================ the ground')[0])
from scipy.interpolate import PchipInterpolator as Pc
cos, sin, pi = math.cos, math.sin, math.pi; G = {}
def kind(name, f, near): W.kind(name, f, near=near); G[name] = W.kinds[name]
PAINT, WHT, LOW, TEAK, OAK, OAKD = M('paintwood', '#ffffff', 1.7, wear=.45), M('paintwood', '#ece3cf', 1.5, wear=.4, dirt=.1), M('paintwood', '#7c3a2c', 1.7, wear=.3, wet=.5, dirt=.3), M('planks', '#b98452', 1.0, wear=.3), M('planks', '#c99a63', .8, wear=.3), M('planks', '#8a5d39', .8, wear=.3)
ROPE, ROPEB, IRN, BRZ, DARK = M('wicker', '#d2b47c', .22), M('wicker', '#5f8f9a', .22), M('steel', '#59606a', .8, wear=.3), M('steel', '#c99a4e', .8, wear=.3), M('plain', '#26313a', 1)
TAR, FISHB, NET = M('canvas', '#5d7d72', 1., dirt=.2), M('panel', '#a9bcc6', .8, wet=.6), M('wicker', '#5f7f78', .3, dirt=.2)
SAILC, TANC = M('cloth', '#ffffff', 1.6), M('canvas', '#a8553a', 1.1, dirt=.2)

# ---------------------------------------------------------------- a hull of overlapping planks
class Hull:
    """t: 0 stern to 1 bow; g: 0 keel to 1 rail. beam, rail, keel: (t, value) points"""
    def __init__(s, L, beam, rail, keel, rake=.45, fine=1.):
        s.L = L; s.b, s.r, s.k = [Pc(*np.array(q, float).T) for q in (beam, rail, keel)]; s.rake = rake; s.fine = fine
    def x(s, t, g): a = (1 - (1 - g) ** 2.3) ** .60; return s.b(t) * (a + (g ** (1.05 * s.fine) - a) * np.clip(t, 0, 1) ** 2.6)
    def y(s, t, g): return s.k(t) + (s.r(t) - s.k(t)) * g
    def z(s, t, g): return (t - .5) * s.L + s.rake * (g - 1) * t ** 5 - .10 * (g - .5) * (1 - t) ** 5
    def p(s, t, g, q=1): return np.stack(np.broadcast_arrays(q * s.x(t, g), s.y(t, g), s.z(t, g)), -1)
    def g_at(s, t, y): return np.clip((y - s.k(t)) / (s.r(t) - s.k(t)), 0, 1)
    def wide(s, t, y): return s.x(t, s.g_at(t, y))
def shell(w, H, mats, n=18, lap=.022):
    """mats: one surface for every row of planks from the keel up, None where another part has it"""
    n = 9 if w.low else n; T = 1 - (1 - np.linspace(0, 1, n)) ** 1.25; K = len(mats); G_ = np.linspace(0, 1, K + 1) ** .86
    for q in (-1, 1):
        for k, m in enumerate(mats):
            if m is None: continue
            a, b = H.p(T, G_[k], q), H.p(T, G_[k + 1], q); u = np.gradient(a + b, axis=0); N = np.cross(u, b - a) * -q; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; N[-1] = N[-2]
            e = lap * np.clip((1 - T) * 9, 0, 1)[:, None] * (k > 0); lo = a + N * e; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(b, axis=0), axis=1))]; h = np.linalg.norm(b - a, axis=1).max(); o = k * .283
            i = np.arange(n - 1); f = np.r_[np.c_[i, i + 1, n + i + 1], np.c_[i, n + i + 1, n + i]]; f = f if q < 0 else f[:, ::-1]
            c = np.cross((np.r_[lo, b])[f[0, 1]] - (np.r_[lo, b])[f[0, 0]], (np.r_[lo, b])[f[0, 2]] - (np.r_[lo, b])[f[0, 0]]); f = f if c @ N[0] > 0 else f[:, ::-1]
            w.mesh(np.r_[lo, b], f, np.r_[np.c_[np.full(n, o + .02), L], np.c_[np.full(n, o + .02 + min(h, .26)), L]], m, n=np.r_[N, N], wear=.12)
            if k and not w.low: g_ = f[:, ::-1]; w.mesh(np.r_[a - N * .004, lo], f, np.r_[np.c_[np.full(n, o), L], np.c_[np.full(n, o + .02), L]], m, n=np.r_[N * .3 + V(0, -.95, 0), N * .3 + V(0, -.95, 0)], wear=.6)
def transom(w, H, m, g0=0.):
    g = np.linspace(g0, 1, 5 if w.low else 9); P = np.r_[H.p(0., g[::-1], -1), H.p(0., g, 1)] + V(0, 0, -.004); c = P.mean(0); n = len(P); w.mesh(np.r_[P, c[None]], [[n, i + 1, i] for i in range(n - 1)] + [[n, 0, n - 1]], [(p[1], p[0]) for p in np.r_[P, c[None]]], m, n=np.tile(V(0, 0, -1), (n + 1, 1)))
def inside(w, H, floor, deck, wall, n=14, ends=(.012, .985), hole=None, t_=.05):
    """the planks as seen from within and the deck. floor: a function of t. hole: (from z, to z, half width) of a well"""
    n = 8 if w.low else n; T = np.linspace(*ends, n)
    if hole: T = np.unique(np.r_[T, [(z / H.L + .5) for z in hole[:2]]]); n = len(T)
    y = floor(T); hw = np.maximum(.01, H.wide(T, y) - t_); top = np.maximum(.01, H.x(T, 1.) - t_); Z, Zt = H.z(T, H.g_at(T, y)), H.z(T, 1.)
    for i in range(n - 1):
        for q in (-1, 1):
            a, b, c, d = [(q * hw[i], y[i], Z[i]), (q * hw[i + 1], y[i + 1], Z[i + 1]), (q * top[i + 1], H.r(T[i + 1]), Zt[i + 1]), (q * top[i], H.r(T[i]), Zt[i])]; P = (a, b, c, d) if q > 0 else (b, a, d, c); P = P if np.cross(V(*P[1]) - V(*P[0]), V(*P[3]) - V(*P[0]))[0] * q < 0 else (P[1], P[0], P[3], P[2]); w.quad(*P, wall, uv=[(p[1], p[2]) for p in P])
        zm = (Z[i] + Z[i + 1]) / 2; e = hole[2] if hole and hole[0] < zm < hole[1] else 0
        for x0, x1 in ((-1, -e), (e, 1)) if e else ((-1, 1),):
            X = lambda s, j: s * hw[j] if abs(s) == 1 else s
            P = [(X(x0, i), y[i], Z[i]), (X(x0, i + 1), y[i + 1], Z[i + 1]), (X(x1, i + 1), y[i + 1], Z[i + 1]), (X(x1, i), y[i], Z[i])]; w.quad(*P, deck, uv=[(p[0], p[2]) for p in P])
    a = H.p(ends[0], 1.); yb = float(y[0]); w.quad((hw[0], yb, Z[0]), (-hw[0], yb, Z[0]), (-top[0], a[1], Zt[0]), (top[0], a[1], Zt[0]), wall)
def rail(w, H, m, n=16, wide=.11, high=.05, t0=0., t1=1., g=1., out=0.):
    n = 8 if w.low else n; T = np.linspace(t0, t1, n)
    for q in (-1, 1):
        P = H.p(T, g, q) + np.c_[np.full(n, q * out), np.zeros(n), np.zeros(n)]; s = V(wide / 2, 0, 0); R_ = [P - s, P + s, P + s + V(0, high, 0), P - s + V(0, high, 0)]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        for a, b, nn in ((0, 1, V(0, -1, 0)), (1, 2, V(1, 0, 0)), (2, 3, V(0, 1, 0)), (3, 0, V(-1, 0, 0))):
            i = np.arange(n - 1); f = np.r_[np.c_[i, n + i, n + i + 1], np.c_[i, n + i + 1, i + 1]]; v = np.r_[R_[a], R_[b]]; c = np.cross(v[f[0, 1]] - v[f[0, 0]], v[f[0, 2]] - v[f[0, 0]]); w.mesh(v, f if c @ nn > 0 else f[:, ::-1], np.r_[np.c_[np.zeros(n), L], np.c_[np.full(n, .1), L]], m, n=np.tile(nn, (2 * n, 1)), wear=.5)
    if t0 == 0: a = H.p(0., g); w.beam((-a[0] - .03, a[1] + high / 2, a[2]), (a[0] + .03, a[1] + high / 2, a[2]), wide, high, m, bevel=.0)

# ---------------------------------------------------------------- what lies about on a boat
def rope(w, pts, r=.016, m=None): w.pipe(pts, r, m or ROPE, 3 if w.low else 6, ends=False)
def wire(w, a, b, r=.011): w.pipe([a, b], r, IRN, 3, ends=False)
def coil(w, x, y, z, r=.2, k=4, m=None):
    if w.low: w.lathe((x, y, z), [(r, 0), (r, .035 * k), (r * .5, .035 * k)], m or ROPE, 8); return
    n = 12 * k; a = np.linspace(0, 2 * pi * k, n); R = r * (.86 + .14 * np.sin(a * .37 + x)); w.pipe([(x + cos(t) * q, y + .02 + .032 * t / (2 * pi), z + sin(t) * q) for t, q in zip(a, R)], .021, m or ROPE, 5); w.pipe([(x + r, y + .02, z), (x + r * 1.5, y + .02, z + r * .5), (x + r * 1.6, y + .02, z + r * 1.2)], .021, m or ROPE, 5)
def ring(w, x, y, z, a, r=.27, R=None):
    with w.at(x, y, z, a, R=R):
        n = 10 if w.low else 24
        for i in range(8): t = np.linspace(i * pi / 4, (i + 1) * pi / 4, 3 if w.low else 5); w.pipe([(cos(q) * r, sin(q) * r, 0) for q in t], .062, WHT if i % 2 else M('paintwood', '#c8402c', 1.), 5 if w.low else 8, ends=False)
def fender(w, x, y0, y1, z): rope(w, [(x, y0, z), (x, y1 + .3, z)], .012); w.lathe((x, y1, z), [(0, 0), (.06, .02), (.095, .09), (.095, .26), (.05, .34), (0, .36)], M('panel', '#e8e2d0', 1., wear=.4, dirt=.3), 7 if w.low else 12)
def tyre(w, x, y, z, a, r=.27):
    with w.at(x, y, z, a): w.lathe((0, 0, 0), [(r * .55, -.07), (r * .9, -.08), (r, -.03), (r, .03), (r * .9, .08), (r * .55, .07), (r * .55, -.07)], M('plain', '#23262a', 1), 9 if w.low else 18, R=rot(90)); rope(w, [(0, r * .7, .0), (0, r + .45, -.02)], .014)
def bucket(w, x, y, z, m=None): w.lathe((x, y, z), [(0, 0), (.11, 0), (.15, .26), (.165, .26), (.165, .28), (.14, .28), (.10, .03), (0, .03)], m or M('steel', '#aeb7bb', .8, wear=.4), 7 if w.low else 14); w.low or w.pipe([(x + cos(t) * .155, y + .27 - sin(t) * .05, z + sin(t) * .13) for t in np.linspace(0, pi, 7)], .007, IRN, 4)
def brassport(w, x, y, z, a, r, lit):
    with w.at(x, y, z, a): k = 9 if w.low else 20; w.lathe((0, 0, 0), [(r + .035, -.02), (r + .035, .018), (r + .02, .03), (r, .028), (r, .008)], BRZ, k, R=rot(90)); w.lathe((0, 0, .008), [(r, 0), (0, .001)], WARM if lit else GLASS, k, R=rot(90))
def lantern(w, x, y, z): w.lathe((x, y, z), [(0, 0), (.075, 0), (.075, .03), (.05, .04)], BRZ, 7 if w.low else 12); w.lathe((x, y + .04, z), [(.05, 0), (.06, .06), (.05, .13)], M('plain', '#ffd58a', 1, .5), 7 if w.low else 12); w.lathe((x, y + .17, z), [(.075, 0), (.05, .05), (.02, .07), (0, .10)], BRZ, 7 if w.low else 12)
def cleat(w, x, y, z): w.low or (w.box((x, y, z), (.04, .05, .06), IRN, bevel=0), w.box((x, y + .05, z), (.045, .03, .20), IRN, bevel=0))
def anchor(w, x, y, z, a):
    with w.at(x, y, z, a): w.pipe([(0, .03, -.35), (0, .05, .25)], .022, IRN, 5); w.pipe([(cos(t) * .24, .05, .02 + sin(t) * .24) for t in np.linspace(.15, pi - .15, 5 if w.low else 9)], [.012] + [.024] * (3 if w.low else 7) + [.012], IRN, 5); w.pipe([(-.2, .10, -.27), (.2, .02, -.27)], .016, OAKD, 5)
def fishbox(w, x, y, z, a, full=True):
    with w.at(x, y, z, a):
        for q in (-1, 1): [w.box((0, .02 + k * .10, q * .19), (.62, .085, .02), OAK, bevel=0) for k in range(2)]; [w.box((q * .30, .02 + k * .10, 0), (.02, .085, .36), OAK, bevel=0) for k in range(2)]
        w.box((0, 0, 0), (.60, .02, .38), OAKD, bevel=0)
        if full:
            w.box((0, .10, 0), (.56, .04, .34), M('plain', '#dfeaee', .3), bevel=0)
            for i in range(3 if w.low else 6): w.lathe((-.21 + i * (.21 if w.low else .085), .165, -.13 + (i % 2) * .03), [(0, 0), (.025, .03), (.042, .11), (.02, .22), (.035, .29), (0, .29)], FISHB, 6, R=rot(90, (i * 37 % 13) - 6))
def bolt_row(w, pts, r=.012): w.low or [w.lathe(p, [(r, 0), (0, r * .7)], IRN, 7) for p in pts]

# ---------------------------------------------------------------- the sloop
SL = Hull(7.4, [(0, .80), (.22, 1.08), (.45, 1.20), (.70, 1.02), (.88, .54), (1, .035)], [(0, .84), (.35, .70), (.70, .84), (1, 1.20)], [(0, -.30), (.2, -.52), (.55, -.62), (.82, -.50), (.94, -.20), (1, .30)], .5)
DK = lambda t: SL.r(t) - .20; MZ = .62; FOOT, PEAK = 1.98, 7.45
WELL = (-2.75, -.95, .60)
def sloop_paint(w):
    shell(w, SL, [None, None, None, PAINT, PAINT, PAINT, PAINT, None]); transom(w, SL, PAINT, .40)
def sloop_fit(w):
    shell(w, SL, [LOW, LOW, LOW, None, None, None, None, WHT]); transom(w, SL, LOW)
    inside(w, SL, DK, TEAK, WHT, hole=WELL); rail(w, SL, OAK); rail(w, SL, OAKD, wide=.05, high=.06, g=.86, out=.02, t1=.985)
    # the keel, the stem, the rudder and its tiller
    P = [(0, float(SL.k(t)) - .02, float(SL.z(t, 0.))) for t in np.linspace(.05, .93, 6)] + [tuple(SL.p(1., g) * V(0, 1, 1) + V(0, 0, .03)) for g in (0., .35, .7, 1.08)]; w.pipe(P, .055, OAKD, 4 if w.low else 6)
    w.box((0, -.62, -3.86), (.05, 1.38, .34), OAKD, bevel=.012); w.beam((0, .80, -3.84), (0, 1.06, -2.35), .05, .055, OAK); [w.box((0, y, -3.74), (.09, .05, .26), BRZ, bevel=0) for y in (.05, .52)]
    # the well with its benches
    z0, z1, ww = WELL; y0 = .14; d = lambda z: float(DK(z / SL.L + .5))
    w.quad((-ww, y0, z1), (-ww, y0, z0), (ww, y0, z0), (ww, y0, z1), TEAK) if False else w.quad((-ww, y0, z1), (ww, y0, z1), (ww, y0, z0), (-ww, y0, z0), TEAK)
    for q in (-1, 1): P = [(q * ww, y0, z0), (q * ww, y0, z1), (q * ww, d(z1), z1), (q * ww, d(z0), z0)]; P = P if q < 0 else [P[1], P[0], P[3], P[2]]; P = P if np.cross(V(*P[1]) - V(*P[0]), V(*P[3]) - V(*P[0]))[0] * q < 0 else [P[1], P[0], P[3], P[2]]; w.quad(*P, WHT)
    w.quad((-ww, y0, z0), (ww, y0, z0), (ww, d(z0), z0), (-ww, d(z0), z0), WHT); w.quad((ww, y0, z1), (-ww, y0, z1), (-ww, d(z1), z1), (ww, d(z1), z1), WHT)
    for q in (-1, 1): w.box((q * (ww - .13), .44, (z0 + z1) / 2), (.27, .045, z1 - z0 - .02), OAK, bevel=.01); w.box((q * (ww + .015), d(-1.8) - .02, (z0 + z1) / 2), (.045, .15, z1 - z0 + .06), OAK, bevel=.012)
    w.box((0, d(z0) - .04, z0 - .01), (2 * ww + .07, .14, .045), OAK, bevel=.012); w.box((0, .44, z0 + .17), (2 * ww - .3, .045, .30), OAK, bevel=.01); w.box((-.33, .485, -1.55), (.24, .09, .62), M('cloth', '#d9a441', .6), bevel=.035); w.box((.33, .485, -2.05), (.24, .09, .5), M('cloth', '#3f7f88', .6), bevel=.035)
    # the cabin: round shoulders, brass ports, a hatch and little doors
    S = [(-.95, .74, .50), (-.2, .78, .52), (.9, .66, .47), (1.62, .44, .37), (1.86, .33, .10)]; Q = lambda s: [(s[1] + .02, -.04), (s[1], s[2] * .55), (s[1] * .95, s[2] * .86), (s[1] * .78, s[2] * .98), (0, s[2] * 1.10)]; row = lambda s: [(q * x, d(s[0]) + y, s[0]) for q, L in ((1, Q(s)), (-1, Q(s)[-2::-1])) for x, y in L]
    A = np.array([row(s) for s in S]); m_ = A.shape[1]; du, dv = np.gradient(A, axis=0), np.gradient(A, axis=1); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; N = N if N[1, 4, 1] > 0 else -N
    for lo, hi, mt in ((0, 2, WHT), (2, m_ - 3, M('paintwood', '#dcd0b4', 1.5, wear=.3)), (m_ - 3, m_ - 1, WHT)):
        idx = np.arange(m_ * len(S)).reshape(len(S), m_); f = []
        for i in range(len(S) - 1):
            for j in range(lo, hi): a, b, c, e = idx[i, j], idx[i + 1, j], idx[i + 1, j + 1], idx[i, j + 1]; f += [[a, b, c], [a, c, e]]
        X = A.reshape(-1, 3); c = np.cross(X[f[0][1]] - X[f[0][0]], X[f[0][2]] - X[f[0][0]]); f = np.array(f); f = f if c @ N.reshape(-1, 3)[f[0][0]] > 0 else f[:, ::-1]; w.mesh(X, f, np.c_[(X[:, 1] if mt is WHT else X[:, 0]), X[:, 2]], mt, n=N.reshape(-1, 3))
    b = A[0]; w.mesh(np.r_[b, [[0, d(-.95), -.95]]], [[m_, i, i + 1] for i in range(m_ - 1)] if np.cross(b[0] - V(0, d(-.95), -.95), b[1] - V(0, d(-.95), -.95))[2] < 0 else [[m_, i + 1, i] for i in range(m_ - 1)], [(p[0], p[1]) for p in np.r_[b, [[0, 0, 0]]]], WHT, n=np.tile(V(0, 0, -1), (m_ + 1, 1)))
    for q in (-1, 1):
        for z, r_ in ((-.45, .13), (.18, .13), (.82, .11)): s = np.interp(z, [k[0] for k in S], [k[1] for k in S]); brassport(w, q * s, d(z) + .25, z, q * 90, r_ * .8, z < 0)
        w.box((q * .17, d(-.95) - .30, -.975), (.32, .74, .03), OAK, bevel=.0); w.low or [w.box((q * .17, d(-.95) - .22 + k * .09, -.995), (.20, .035, .012), OAKD, bevel=0) for k in range(3)]; w.pipe([(q * .60, d(z) + .60 - abs(z) * .02, z) for z in (-.8, -.1, .6, 1.2)], .017, OAKD, 5); w.low or [w.pipe([(q * .60, d(z) + .47, z), (q * .60, d(z) + .60, z)], .012, BRZ, 5) for z in (-.8, -.1, .6, 1.2)]
    w.box((0, d(-.6) + .53, -.55), (.70, .06, .78), TEAK, bevel=.015); [w.box((q * .37, d(-.6) + .50, -.35), (.03, .06, 1.25), OAK, bevel=0) for q in (-1, 1)]
    # mast, bowsprit and everything that holds them
    w.cyl((0, .40, MZ), .085, 7.55, OAK, 8 if w.low else 14, .045); w.lathe((0, 7.93, MZ), [(.045, 0), (.075, .02), (.075, .06), (0, .11)], BRZ, 10); w.lathe((0, d(MZ) + .53, MZ), [(.16, 0), (.13, .05), (.085, .09)], M('canvas', '#6f6a5c', .6), 8 if w.low else 14)
    w.pipe([(0, 1.02, 2.75), (0, 1.40, 4.65)], [.065, .035], OAK, 6 if w.low else 9); T1 = (0, 6.55, MZ); wire(w, T1, (0, 1.39, 4.6), .014); wire(w, (0, 1.36, 4.5), (0, .10, 3.62)); wire(w, (0, 7.85, MZ), (0, 1.25, 3.72)) if False else None
    w.beam((-.62, 5.05, MZ - .02), (.62, 5.05, MZ - .02), .05, .035, OAK, bevel=0)
    for q in (-1, 1):
        t = lambda z: z / SL.L + .5; f = [(q * (float(SL.b(t(z))) + .03), float(SL.r(t(z))) + .02, z) for z in (.22, .58, .94)]; [wire(w, p, (q * .05, 6.6 if k != 1 else 7.6, MZ)) if k != 1 else (wire(w, p, (q * .60, 5.07, MZ)), wire(w, (q * .60, 5.07, MZ), (q * .04, 7.7, MZ))) for k, p in enumerate(f)]
        w.low or [(w.box((p[0] - q * .01, p[1] - .20, p[2]), (.02, .24, .035), BRZ, bevel=0), w.lathe((p[0], p[1] + .10, p[2]), [(0, 0), (.032, .02), (.032, .07), (0, .09)], OAKD, 7)) for p in f]
        for k in range(0 if w.low else 9): h = .42 + k * .36; a, c = [np.array(p) + (np.array((q * .05, 6.6, MZ)) - np.array(p)) * (h / 5.9) for p in (f[0], f[2])]; w.pipe([a, (a + c) / 2 - V(0, .012, 0), c], .009, ROPE, 3, ends=False)
        wire(w, (q * .74, .90, -3.62), (0, 6.6, MZ), .009); cleat(w, q * .86, d(-3.1) + .01, -3.1); cleat(w, q * .50, d(2.5) + .01, 2.5); lantern(w, q * .93, float(SL.r(.33)) + .05, -1.25) if q > 0 else None
        for z in (-2.2, 1.1): x = float(SL.b(t(z))); fender(w, q * (x + .10), float(SL.r(t(z))) + .05, .06, z)
    # what lies on deck
    coil(w, .30, d(2.2) + .01, 2.15, .17, 4); coil(w, -.72, d(-3.1) + .01, -3.15, .15, 3, ROPEB); anchor(w, -.12, d(2.65) + .01, 2.55, 14); bucket(w, .72, d(-3.15), -3.2, M('planks', '#b5804c', .5)); ring(w, 0, .98, -3.63, 0, .22)
    [w.pipe([(x, .84, -3.60), (x, 1.24, -3.60)], .018, BRZ, 5) for x in (-.55, 0, .55)]; w.pipe([(-.76, .86, -3.45), (-.70, 1.24, -3.58), (0, 1.26, -3.64), (.70, 1.24, -3.58), (.76, .86, -3.45)], .020, BRZ, 5)
def sloop_spar(w):       # boom and gaff, lying straight back; the mast is at 0, 0
    w.pipe([(0, FOOT - .10, -.10), (0, FOOT - .03, -1.9), (0, FOOT + .06, -3.95)], [.045, .055, .035], OAK, 6 if w.low else 10); w.pipe([(0, 5.38, -.09), (0, PEAK + .06, -2.42)], [.045, .03], OAK, 6 if w.low else 10)
    [w.lathe((0, y, 0), [(.10, 0), (.115, .012), (.115, .035), (.10, .047)], OAKD, 8 if w.low else 14) for y in np.linspace(FOOT + .1, 5.25, 5 if w.low else 9)]; w.box((0, FOOT - .16, -.10), (.08, .12, .1), BRZ, bevel=0); w.box((0, 5.32, -.09), (.12, .10, .10), BRZ, bevel=0)
    wire(w, (0, 6.95, -.03), (0, 6.75, -1.55), .010); wire(w, (0, 7.45, -.03), (0, 7.25, -2.15), .010); [w.pipe([(q * .05, FOOT + .02, -3.55), (q * .02, 5.6, -.05)], .007, ROPE, 3, ends=False) for q in (-1, 1)]
    rope(w, [(0, FOOT - .02, -3.35), (0, 1.35, -3.42), (0, 1.02, -3.50)], .014); rope(w, [(.03, FOOT - .02, -3.42), (.10, 1.4, -3.46), (.14, 1.02, -3.50)], .012)
def cloth(w, P, n, bands, q, thick=.006, edge=True):
    """a sail: P(u, v) gives its points, bands of cloth sewn one above the other, seen from both sides"""
    n = max(4, n // 2) if w.low else n; bands = bands // 2 if w.low else bands; vs = [0.]
    for k in range(bands): e = (k + 1) / bands; vs += [e] if w.low else [e - .10 / bands, e]
    u = np.linspace(0, 1, n + 1); v = np.array(vs); U, V_ = np.meshgrid(u, v); X = P(U, V_); du, dv = np.gradient(X, axis=1), np.gradient(P(U, V_ + .01) - P(U, V_ - .01), axis=0) * 0 + (P(U, V_ + .01) - P(U, V_ - .01)); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; s = np.random.RandomState(3)
    for k in range(len(v) - 1):
        seam = not w.low and k % 2 == 1; t = .74 if seam else s.uniform(.93, 1.)
        for sg in (-1, 1):
            a = X[k:k + 2].reshape(-1, 3) + N[k:k + 2].reshape(-1, 3) * sg * (thick + (.004 if seam else 0)); i = np.arange(n); f = np.r_[np.c_[i, i + 1, n + 2 + i], np.c_[i, n + 2 + i, n + 1 + i]]; f = f if sg > 0 else f[:, ::-1]
            w.mesh(a, f, np.c_[np.tile(u * 3.2, 2), a[:, 1]], SAILC, n=N[k:k + 2].reshape(-1, 3) * sg, tint=np.full((len(a), 3), t))
    if edge and not w.low:       # a rope sewn into its edge
        for U1, V1 in ((np.linspace(0, 1, 12), np.zeros(12)), (np.ones(12), np.linspace(0, 1, 12)), (np.zeros(12), np.linspace(0, 1, 12))): w.pipe(P(U1, V1), .016, M('wicker', '#d8cdb0', .2), 4, ends=False)
def patch(w, P, pts, k, out=.016):
    """something sewn on, on both sides. pts: its outline in (u, v)"""
    A = np.array(pts, float); c = A.mean(0); U_, V_ = np.r_[A[:, 0], c[0]], np.r_[A[:, 1], c[1]]; X = P(U_, V_); e = 1e-2; N = np.cross(P(U_ + e, V_) - P(U_ - e, V_), P(U_, V_ + e) - P(U_, V_ - e)); N /= np.linalg.norm(N, axis=1, keepdims=True); n = len(A); f = np.array([[n, i, (i + 1) % n] for i in range(n)]); d = np.cross(X[f[0, 1]] - X[n], X[f[0, 2]] - X[n]); f = f if d @ N[n] > 0 else f[:, ::-1]
    for sg in (-1, 1): w.mesh(X + N * sg * out, f if sg > 0 else f[:, ::-1], np.c_[U_ * 3, V_ * 4], SAILC, n=N * sg, tint=np.full((n + 1, 3), k))
def sloop_sail(q):       # the wind comes from the other side. Mast at 0, 0 as for the spars; the boom swings out by 14 degrees
    c, s = cos(math.radians(14)), sin(math.radians(14))
    def main(u, v):
        A, B, C, D = [np.array(p, float) for p in ((-.10, FOOT), (-3.85, FOOT + .12), (-2.36, PEAK), (-.10, 5.36))]; p = lambda i: (A[i] * (1 - u) + B[i] * u) * (1 - v) + (D[i] * (1 - u) + C[i] * u) * v
        belly = np.sin(pi * np.clip(u, 0, 1) ** .72) * (.16 + .84 * np.sin(pi * np.clip(.10 + v * .86, 0, 1))) * .52 + .30 * u * v; z = p(0) + .10 * np.sin(pi * v) * u; y = p(1) - .05 * np.sin(pi * u) * (1 - v); return np.stack([q * (belly * c - z * s), y, z * c + belly * s * .5], -1)
    def jib(u, v):
        a, b, h = np.array((3.82, 1.52)), np.array((.10, 1.62)), np.array((.12, 6.25)); k = np.maximum(0, 1 - v); z = a[0] * k + h[0] * v + (b[0] - a[0]) * u * k; y = a[1] * k + h[1] * v + (b[1] - a[1]) * u * k; belly = np.sin(pi * np.clip(u, 0, 1) ** .8) * k ** .8 * .50 + .62 * u * k; return np.stack([q * belly, y - .10 * np.sin(pi * u) * k, z], -1)
    def f(w):
        cloth(w, main, 12, 9, q); cloth(w, lambda u, v: jib(u, v * .995), 9, 7, q)
        t = np.linspace(0, 2 * pi, 20 if w.low else 44)[:-1]; patch(w, main, [(.50 + cos(a) * .17, .55 + sin(a) * .13) for a in t], .62); patch(w, main, [(.50 + cos(a) * r * 1.28, .55 + sin(a) * r) for a, r in zip(np.linspace(0, 2 * pi, 17)[:-1] + .2, [.105, .055] * 8)], .97, .030)
        for P, L in ((main, (((0, 0), (.16, 0), (0, .10)), ((1, 0), (1, .11), (.84, 0)), ((1, 1), (.80, 1), (1, .90)), ((0, 1), (0, .90), (.2, 1)))), (jib, (((0, 0), (.18, 0), (0, .10)), ((1, 0), (1, .12), (.82, 0))))): [patch(w, P, o, .80) for o in L]
        if not w.low:
            for v in (.17, .33):
                for u in np.linspace(.08, .92, 9): p = main(np.array(u), np.array(v)); [w.pipe([p + V(e * .02, 0, 0), p + V(e * .035, -.12, .01), p + V(e * .03, -.24, -.01)], .008, M('wicker', '#efe6cc', .2), 3, ends=False) for e in (-1, 1)]
        p = jib(np.array(1.), np.array(0.)); rope(w, [p, (q * .80, 1.2, -.9), (q * .84, .86, -1.75)], .013, M('wicker', '#efe6cc', .2))
        L = np.linspace(0, 1, 7); fl = lambda e: [(q * (.05 + .16 * k + .05 * sin(k * 7)), 7.98 + e * (.15 * (1 - k * .7)) - .05 * k, -.03 - .72 * k) for k in L]; A, B = fl(0), fl(1)
        for i in range(6): w.quad(A[i], A[i + 1], B[i + 1], B[i], SAILC); w.quad(A[i + 1], A[i], B[i], B[i + 1], SAILC)
    return f
kind('sloop_paint', sloop_paint, 32); kind('sloop_fit', sloop_fit, 32); kind('sloop_spar', sloop_spar, 32); kind('sloop_sail_l', sloop_sail(-1), 32); kind('sloop_sail_r', sloop_sail(1), 32)

# ---------------------------------------------------------------- the fishing smack: one can stand on it, so its deck is flat at .55 and its house is where f_boat in vast_front.py says
SM = Hull(7.4, [(0, .98), (.2, 1.24), (.45, 1.34), (.70, 1.18), (.88, .66), (1, .04)], [(0, 1.00), (.35, .88), (.70, 1.06), (1, 1.62)], [(0, -.38), (.2, -.60), (.55, -.68), (.82, -.52), (.94, -.15), (1, .45)], .5)
FL = .55
def smack_paint(w):
    shell(w, SM, [None, None, None, PAINT, PAINT, PAINT, PAINT, None]); transom(w, SM, PAINT, .42)
    w.box((0, 2.42, -1.2), (1.86, .07, 2.12), PAINT, bevel=.02); w.box((0, 2.36, -1.2), (1.74, .07, 2.0), PAINT, bevel=0)
    for q in (-1, 1): w.box((q * .765, FL, -1.2), (.03, .30, 1.72), PAINT, bevel=0)
def smack_fit(w):
    shell(w, SM, [LOW, LOW, LOW, None, None, None, None, WHT]); transom(w, SM, LOW); inside(w, SM, lambda t: np.full(np.shape(t), FL) + np.maximum(0, np.asarray(t) - .86) * 2.6, TEAK, WHT); rail(w, SM, OAK, wide=.13); rail(w, SM, OAKD, wide=.06, high=.08, g=.84, out=.03, t1=.985)
    w.pipe([(0, float(SM.k(t)) - .02, float(SM.z(t, 0.))) for t in np.linspace(.05, .93, 6)] + [tuple(SM.p(1., g) * V(0, 1, 1) + V(0, 0, .03)) for g in (0., .35, .7, 1.06)], .06, OAKD, 4 if w.low else 6); w.box((0, -.68, -3.88), (.06, 1.5, .36), OAKD, bevel=.012)
    T = np.linspace(.08, .86, 5 if w.low else 11)
    for q in (-1, 1): [w.beam((q * (float(SM.wide(t, FL)) - .06), FL, float(SM.z(t, .5))), (q * (float(SM.b(t)) - .075), float(SM.r(t)), float(SM.z(t, 1.))), .06, .05, WHT, bevel=0) for t in T]
    # the wheelhouse
    x0, zb, zf, y1 = .75, -2.05, -.35, 2.38; hs = [(.75, 1.32, 1.05)]
    def wall_(a, L, D, holes, m=WHT):
        with w.at(0, 0, 0, a):
            X = sorted({-L / 2, L / 2, *[v for h in holes for v in h[:2]]})
            for l, r_ in zip(X, X[1:]):
                y0 = FL
                for b, e in sorted((h[2], h[3]) for h in holes if h[0] < (l + r_) / 2 < h[1]) + [(y1, y1)]:
                    if b > y0 + .01: w.quad((l, y0, D), (r_, y0, D), (r_, b, D), (l, b, D), m, uv=[(l, y0), (r_, y0), (r_, b), (l, b)])
                    y0 = e
            for l, r_, b, e in holes:
                w.quad((l, b, D - .05), (r_, b, D - .05), (r_, e, D - .05), (l, e, D - .05), GLASS if e < 2.3 and b > 1. else OAKD); f = .05
                for c_, s_ in (((l - f / 2, b - f, D - .01), (f, e - b + 2 * f, .07)), ((r_ + f / 2, b - f, D - .01), (f, e - b + 2 * f, .07)), (((l + r_) / 2, e, D - .01), (r_ - l, f, .07)), (((l + r_) / 2, b - f, D), (r_ - l + .1, f, .10))): w.box(c_, s_, OAK, bevel=0)
                if b > 1. and r_ - l > .5: w.box(((l + r_) / 2, b, D - .04), (.03, e - b, .03), OAK, bevel=0)
    c_ = (zb + zf) / 2; D_ = (zf - zb) / 2
    with w.at(0, 0, c_):
        wall_(0, 1.5, D_, [(-.64, -.06, 1.45, 2.08), (.06, .64, 1.45, 2.08)]); wall_(90, 1.7, .75, [(-.62, .55, 1.45, 2.05)]); wall_(-90, 1.7, .75, [(-.55, .62, 1.45, 2.05)]); wall_(180, 1.5, D_, [(-.10, .56, FL + .03, 2.12)])
    [w.box((q * .75, FL, z), (.09, y1 - FL, .09), OAK, bevel=.0) for q in (-1, 1) for z in (zb, zf)]; w.lathe((.17 - .5, 1.4, zb - .03), [(0, 0), (.02, .01), (.03, .03), (0, .05)], BRZ, 8, R=rot(-90)); ring(w, .82, 1.02, -1.6, 90, .22); w.pipe([(-.45, 2.45, -1.7), (-.45, 2.95, -1.7), (-.45, 3.02, -1.78)], .055, IRN, 6 if w.low else 10); lantern(w, 0, 2.50, -.35); w.lathe((.42, 2.49, -.55), [(.10, 0), (.05, .02), (.05, .10), (.10, .20), (.085, .20), (.04, .11)], BRZ, 12, R=None)
    coil(w, .35, 2.49, -1.75, .2, 3); w.box((0, 2.49, -1.3), (.5, .10, .34), TANC, bevel=.03)
    # mast, derrick, the brown sail rolled up along its boom
    w.cyl((0, FL, .55), .085, 4.9, OAK, 8 if w.low else 14, .045); w.lathe((0, 5.45, .55), [(.045, 0), (.07, .02), (.07, .06), (0, .10)], BRZ, 10); wire(w, (0, 5.2, .55), (0, 1.66, 3.62), .013); [wire(w, (q * (float(SM.b(t)) - .03), float(SM.r(t)) + .04, float((t - .5) * 7.4)), (q * .04, 5.0, .55)) for q in (-1, 1) for t in (.53, .62)]; wire(w, (0, 5.3, .55), (0, 1.1, -3.6), .010)
    w.pipe([(0, 2.72, .45), (0, 2.92, -2.75)], [.05, .035], OAK, 6 if w.low else 9)
    Z = np.linspace(.35, -2.6, 9 if w.low else 23); w.pipe([(0, 2.93 + (.45 - z) * .06 - .02, z) for z in Z], [.15 * (1 - .45 * i / (len(Z) - 1)) * (.84 if i % 3 == 1 else 1.) for i in range(len(Z))], TANC, 7 if w.low else 12); w.low or [w.lathe((0, 2.93 + (.45 - z) * .06 - .02, z), [(.135 * (1 - .45 * i / 22), -.012), (.135 * (1 - .45 * i / 22), .012)], ROPE, 12, R=rot(90)) for i, z in enumerate(Z) if i % 3 == 1]; rope(w, [(0, 2.85, -2.6), (.05, 2.0, -2.95), (0, 1.05, -3.45)])
    w.beam((0, 1.3, .66), (0, 3.6, 2.45), .07, .07, OAK); wire(w, (0, 3.6, 2.45), (0, 5.0, .57), .010); rope(w, [(0, 3.55, 2.45), (.02, 2.6, 2.5), (0, 1.75, 2.42)], .012); w.low or w.pipe([(0, 1.75, 2.42), (.05, 1.66, 2.42), (.02, 1.59, 2.42), (-.04, 1.63, 2.42)], .015, IRN, 5)
    # the drum with the net, boxes of fish, floats, pots
    for q in (-1, 1): w.box((q * .52, FL, 1.55), (.06, .62, .12), OAKD, bevel=0); w.lathe((q * .44, FL + .55, 1.55), [(0, -.02), (.30, -.02), (.30, .02), (0, .02)], OAKD, 10 if w.low else 18, R=rot(0, 0, 90))
    w.pipe([(x, FL + .55 + sin(i * 1.7) * .015, 1.55) for i, x in enumerate(np.linspace(-.42, .42, 5 if w.low else 13))], [.21 + .035 * sin(i * 2.4) for i in range(5 if w.low else 13)], NET, 8 if w.low else 14); [w.lathe((x, FL + .66 + sin(x * 9) * .08, 1.79), [(0, -.06), (.06, 0), (0, .06)], M('panel', c, 1., wear=.4), 7 if w.low else 10) for x, c in ((-.34, '#e2a33a'), (-.05, '#d9604a'), (.24, '#e2a33a'))]
    fishbox(w, .78, FL, .35, 82); fishbox(w, .80, FL + .22, .33, 90); fishbox(w, -.80, FL, .2, 96); fishbox(w, -.45, FL, -2.85, 8, False); coil(w, .55, FL + .01, -2.9, .20, 4); coil(w, -.55, FL + .02, 2.35, .16, 3, ROPEB); bucket(w, -.78, FL, .95); anchor(w, .1, FL + .10, 2.7, 0)
    P = [(-.62 - (i % 2) * .10, FL + .06 + (i // 3) * .11, .52 + (i % 3) * .14) for i in range(0)]; [tyre(w, q * (float(SM.b(t)) + .10), .52, float((t - .5) * 7.4), q * 90, .25) for q in (-1, 1) for t in (.30, .56)]; [cleat(w, q * .92, float(SM.r(.1)) + .05, -2.95) for q in (-1, 1)]
    [w.pipe([(q * .96, float(SM.r(.05)) + .02, -3.3), (q * .92, 1.42, -3.32)], .018, BRZ, 5) for q in (-1, 1)]; w.pipe([(-.92, 1.42, -3.32), (0, 1.45, -3.62), (.92, 1.42, -3.32)], .02, BRZ, 5)
kind('smack_paint', smack_paint, 26); kind('smack_fit', smack_fit, 26)

# ---------------------------------------------------------------- the rowing boat. Its floor is at .16
DO = Hull(3.7, [(0, .50), (.25, .68), (.5, .74), (.75, .60), (.9, .32), (1, .02)], [(0, .50), (.4, .40), (.75, .48), (1, .74)], [(0, -.16), (.3, -.26), (.6, -.28), (.88, -.18), (1, .12)], .26)
def dory_paint(w): shell(w, DO, [PAINT, PAINT, PAINT, PAINT, None], 14, .018); transom(w, DO, PAINT)
def dory_fit(w):
    shell(w, DO, [None, None, None, None, WHT], 14, .018); inside(w, DO, lambda t: np.full(np.shape(t), .15) + np.maximum(0, np.asarray(t) - .8) * .9, TEAK, OAK, 11, t_=.03); rail(w, DO, OAK, 12, .075, .035)
    for t in np.linspace(.12, .86, 3 if w.low else 7): P = [DO.p(t, g) * V(-1, 1, 1) + V(.05, .02, 0) for g in (1., .75, .6)]; P = [p for p in P if p[1] > .14]; Q = P + [V(0, .165, P[-1][2])] + [p * V(-1, 1, 1) for p in P[::-1]]; w.pipe(Q, .020, OAKD, 4, ends=False)
    for z in (-.95, -.05, .85): t = z / 3.7 + .5; b = float(DO.wide(t, .34)) - .02; w.box((0, .32, z), (2 * b, .035, .24), OAK, bevel=.008)
    for q in (-1, 1): w.pipe([(q * .26, .40, -1.35), (q * .33, .42, .35), (q * .30, .46, 1.0)], .021, OAK, 5 if w.low else 8); w.box((q * .26, .385, -1.55), (.12, .02, .46), OAK, bevel=.004); w.low or w.pipe([(q * .70, .40, -.30), (q * .70, .50, -.34), (q * .70, .50, -.26), (q * .70, .40, -.30)], .010, IRN, 4)
    coil(w, 0, .30, 1.30, .13, 3); bucket(w, .18, .16, -.52); w.box((-.18, .16, .42), (.30, .14, .22), TAR, bevel=.03); w.pipe([(0, .60, 1.76), (0, .50, 1.92)], .02, BRZ, 5); fishbox(w, 0, .16, -1.28, 90) if False else None
kind('dory_paint', dory_paint, 18); kind('dory_fit', dory_fit, 18)
if __name__ == '__main__': W.rnd = None; things(G, 'public/boats.bin')
