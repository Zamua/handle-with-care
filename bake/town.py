"""How the town is built up close: fronts with real depth, roofs of real tiles, shops with goods in them, plants of real leaves. Run inside quay.py and wood.py, after the plain versions of the same things.
The plain versions stay as what is solid (redo): fights, jumps and ways do not change with the looks."""
from surf_art import ATLAS, SIGNS as _S, GOODS
import surf_art as _A, shapely as _sh, shapely.geometry as _sg
if not _S: _A.signs()
_R = np.random.RandomState(77)
def redo(old, new):
    def f(*a, **k):
        with W.set(show=False): old(*a, **k)
        if W.show:
            with W.set(solid=False): new(*a, **k)
    f.plain = old; return f
def ghost(): return W.set(show=False)
def air(): return W.set(solid=False)
mix3 = lambda a, b, t: np.asarray(a) * (1 - t) + np.asarray(b) * t
SETT, SLAB, FLAG, ASH, STONE, DARKS = M('setts', '#e6dac6', 1.9), M('slabs', '#c4b498', 3.0), M('ashlar', '#d3c4a6', 2.8, dirt=.15), M('ashlar', '#e6d5b8', 2.6, dirt=.12), M('slabs', '#dccfb5', 2.2, wear=.5, dirt=.10), M('slabs', '#9c907e', 2.2, wear=.4, dirt=.15)
PAINT = lambda c, wear=.35: M('paintwood', c, 1.1, wear=wear)
OAK, OAKD, BRZ, VERD, IRN = M('planks', '#b98a5c', 1.1, wear=.5), M('planks', '#7d5638', 1.1, wear=.4), M('steel', '#c98f45', .9, wear=.3), M('steel', '#7fb39d', .9, dirt=.3), M('panel', '#2f3338', 2.2, wear=.5)
stucco = lambda c, dirt=.0: M('plaster', c, 3.0, wear=.30, dirt=dirt)
# ---------------------------------------------------------------- pieces
def board(c, size, m, k=0, R=None):
    """one plank, standing on c: its grain runs along its longest side, and only one of the drawn boards lies on it"""
    sx, h, sz = size; hx, hz = sx / 2, sz / 2; ax = int(np.argmax(size)); S = m.scale; k = k % 6; v0 = k * .37
    with W.at(*c, R=R):
        for a, b, e, g in (((-hx, 0, hz), (hx, 0, hz), (hx, h, hz), (-hx, h, hz)), ((hx, 0, -hz), (-hx, 0, -hz), (-hx, h, -hz), (hx, h, -hz)), ((hx, 0, hz), (hx, 0, -hz), (hx, h, -hz), (hx, h, hz)), ((-hx, 0, -hz), (-hx, 0, hz), (-hx, h, hz), (-hx, h, -hz)), ((-hx, h, hz), (hx, h, hz), (hx, h, -hz), (-hx, h, -hz)), ((-hx, 0, -hz), (hx, 0, -hz), (hx, 0, hz), (-hx, 0, hz))):
            P = np.array((a, b, e, g)); d = P.max(0) - P.min(0); o = [i for i in range(3) if i != ax and d[i] > 1e-9]; o = o[0] if o else ax; lo = P.min(0); u = (k + .10 + .80 * (P[:, o] - lo[o]) / max(d[o], 1e-9)) / 6 * S; v = P[:, ax] + v0 if d[ax] > 1e-9 else P[:, [i for i in range(3) if i not in (ax, o)][0]] * .5 + v0; W.quad(a, b, e, g, m, uv=[[u[i], v[i]] for i in range(4)])
def pic(k, x, y, w, h, m=None, out=.0, z=0., flip=False, tint='#ffffff', glow=0., **q):
    """a picture out of an atlas, middle at x, y in the plane z, looking at +z"""
    l, u, v, a, b = {**ATLAS, **_S, **GOODS}[k]; m = M(LAYERS[l], tint, 1., glow or (.40 if l == 30 else 0.)); e = .002; uv = [[u + e, v + e], [u + a - e, v + e], [u + a - e, v + b - e], [u + e, v + b - e]]; uv = [uv[1], uv[0], uv[3], uv[2]] if flip else uv; W.mesh([(x - w / 2, y - h / 2, z + out), (x + w / 2, y - h / 2, z + out), (x + w / 2, y + h / 2, z + out), (x - w / 2, y + h / 2, z + out)], [[0, 1, 2], [0, 2, 3]], uv, m, n=np.tile(V(0, 0, 1), (4, 1)), solid=False, **q)
def stain(k, x, y, w, h, z=0., flip=False, tint='#ffffff'): pic(k, x, y, w, h, out=.012, z=z, flip=flip, tint=tint)
def flat(k, x, y, z, w, h, a=0, tint='#ffffff'):
    """a picture lying on the ground"""
    if k == 'moss' and tint == '#ffffff': tint = '#a9a27c'
    with W.at(x, y + .012, z, R=yaw(a) @ rot(-90)): pic(k, 0, 0, w, h, tint=tint)
def card(k, c, up, side, h, w, n, flex=.2, tint=(1, 1, 1), dark=.72, bend=.18):
    """leaves on a bent card: c its foot, up and side directions, n where its light comes from. The foot moves little in the wind"""
    l, u, v, a, b = ATLAS[k]; c, up, side, n = V(*c), V(*up), V(*side), V(*n); f = np.cross(side, up); P, U_, T_ = [], [], []
    for j in range(3):
        t = j / 2
        for i in range(2): P.append(c + up * h * t + side * w * (i - .5) + f * bend * h * t * t); U_.append([u + a * (.004 + .992 * i), v + b * (.004 + .992 * t)]); T_.append(np.array(tint) * (dark + (1 - dark) * t))
    i = [[0, 1, 3], [0, 3, 2], [2, 3, 5], [2, 5, 4]]; old = W.flex; W.flex = flex; W.mesh(P, i, U_, M('sprigs', '#ffffff', 1.), n=np.tile(n / np.linalg.norm(n), (6, 1)), tint=np.array(T_), solid=False); W.flex = old
def crown(k, c, r, n, size, seed=0, flex=.25, tint=((1, 1, 1),), up=.35, wide=.9, fill=.0):
    """a head of leaves: cards that point outwards, lit as if it were one round thing"""
    q = np.random.RandomState(abs(int(seed))); c = V(*c); r = np.broadcast_to(np.asarray(r, float), 3); n = max(3, n // 3) if W.low else n; size = size * 1.55 if W.low else size
    for i in range(n):
        y = 1 - 2 * (i + .5) / n; y = y * .5 + .5 * y if y > -.5 else y * .7; a = i * 2.39996 + q.uniform(-.3, .3); d = V(math.sqrt(max(0, 1 - y * y)) * math.cos(a), y, math.sqrt(max(0, 1 - y * y)) * math.sin(a)); f = q.uniform(.45, .92) - fill; p = c + d * r * f; u = d + V(0, up, 0) + q.normal(0, .25, 3); u /= np.linalg.norm(u); s = np.cross(u, d + q.normal(0, .5, 3)); s /= np.linalg.norm(s) + 1e-9; z = size * q.uniform(.75, 1.2); t = np.array(tint[q.randint(len(tint))]) * (.62 + .38 * (y * .5 + .5)) * q.uniform(.85, 1.1); card(k, p - u * z * .35, u, s, z, z * wide, d * V(1, .8, 1) + V(0, .45, 0), flex, t)
def wall(w, h, holes, m, z=0., depth=.24, inner=None, x0=None, y0=0.):
    """a wall in the plane z looking at +z, from y0 up to h. holes: (left, right, bottom, top, arched)"""
    x0 = -w / 2 if x0 is None else x0; X = sorted({x0, x0 + w} | {round(v, 4) for q in holes for v in q[:2]}); Y = sorted({y0, h} | {round(v, 4) for q in holes for v in q[2:4]}); inner = inner or m
    for b, t in zip(Y, Y[1:]):
        run = None
        for l, r_ in list(zip(X, X[1:])) + [(None, None)]:
            full = l is not None and not any(q[0] - 1e-3 <= l and r_ <= q[1] + 1e-3 and q[2] - 1e-3 <= b and t <= q[3] + 1e-3 for q in holes)
            if full and run is None: run = l
            if not full and run is not None: e = l if l is not None else X[-1]; W.quad((run, b, z), (e, b, z), (e, t, z), (run, t, z), m, uv=[[run, b], [e, b], [e, t], [run, t]]); run = None
    for l, r_, b, t, arch in holes:
        d = z - depth; c, R = (l + r_) / 2, (r_ - l) / 2; top = t - R * arch if arch else t; W.quad((l, b, z), (l, b, d), (l, top, d), (l, top, z), inner); W.quad((r_, b, d), (r_, b, z), (r_, top, z), (r_, top, d), inner); W.quad((l, b, z), (r_, b, z), (r_, b, d), (l, b, d), inner)
        if not arch: W.quad((l, t, d), (r_, t, d), (r_, t, z), (l, t, z), inner); continue
        a = np.linspace(math.pi, 0, 9 if W.low else 15); P = [(c + math.cos(k) * R, top + math.sin(k) * R * arch) for k in a]
        for p, q in zip(P, P[1:]): W.quad((p[0], p[1], d), (q[0], q[1], d), (q[0], q[1], z), (p[0], p[1], z), inner); W.quad((p[0], p[1], z), (q[0], q[1], z), (q[0], t, z), (p[0], t, z), m, uv=[p, q, (q[0], t), (p[0], t)])
def plate(pts, z, sg, m, cell=1.):
    """a flat wall with any outline (x, y), cut into squares, so that light lies evenly on it"""
    p = np.array(pts); G = _sg.Polygon(p).buffer(0); vs, ts = [], []
    for X in np.arange(math.floor(p[:, 0].min()), p[:, 0].max(), cell):
        for Y_ in np.arange(p[:, 1].min(), p[:, 1].max(), cell):
            c = G.intersection(_sg.box(X, Y_, X + cell, Y_ + cell))
            for g in getattr(c, 'geoms', [c]):
                if g.geom_type != 'Polygon' or g.area < 1e-5: continue
                for t in _sh.constrained_delaunay_triangles(g).geoms: v = np.array(t.exterior.coords)[:3]; s = (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0]); k = len(vs); vs.extend(v if s * sg > 0 else v[::-1]); ts.append([k, k + 1, k + 2])
    vs = np.array(vs); W.mesh(np.c_[vs, np.full(len(vs), z)], ts, vs, m, n=np.tile(V(0, 0, sg), (len(vs), 1)))
def band(w, d, prof, m, y=0.):
    """a moulding round a house: prof is (how far out, height)"""
    for (o0, h0), (o1, h1) in zip(prof, prof[1:]):
        for a, (L, D) in enumerate(((w, d), (d, w), (w, d), (d, w))):
            with W.at(0, y, 0, a * 90): W.quad((-L / 2 - o0, h0, D / 2 + o0), (L / 2 + o0, h0, D / 2 + o0), (L / 2 + o1, h1, D / 2 + o1), (-L / 2 - o1, h1, D / 2 + o1), m)
def strip(w, prof, m, z=0.):
    for (o0, h0), (o1, h1) in zip(prof, prof[1:]): W.quad((-w / 2, h0, z + o0), (w / 2, h0, z + o0), (w / 2, h1, z + o1), (-w / 2, h1, z + o1), m)
    for s in (-1, 1): P = [(s * w / 2, h, z + o) for o, h in prof] + [(s * w / 2, prof[-1][1], z), (s * w / 2, prof[0][1], z)]; n = len(P); W.mesh(P, [[0, i, i + 1] if s > 0 else [0, i + 1, i] for i in range(1, n - 1)], [(p[2], p[1]) for p in P], m)
def tiled(P, rows, width, m, tw=.30, bulge=.075, seed=0, lap=1.22, pal=None, flatf=False):
    """a roof of single tiles. P(u, v) gives points, u across 0..1, v up 0..1; width(v): metres across. Every tile its own colour and tilt"""
    if getattr(W, "plain_roofs", False): return     # nobody comes near: the painted roof below is enough
    q = np.random.RandomState(seed); pal = pal or ((1, 1, 1), (.86, .84, .84), (1.08, .98, .90), (.94, .80, .74), (1.12, 1.06, .98)); S = 3; vs, ns, uv, ts, cs = [], [], [], [], []; k = 0; ss = np.linspace(0, 1, S + 1); b = bulge * (np.sin(ss * np.pi) ** (.6 if not flatf else .35))
    for j in range(rows):
        v0, v1 = j / rows, min(1., (j + lap) / rows); n = max(1, int(round(width((j + .5) / rows) / tw)))
        for i in range(n):
            u = (i + ss + (.5 * (j % 2) if flatf else 0)) / n; u = np.clip(u, 0, 1)
            if u[-1] - u[0] < .3 / n: continue
            A, B = P(u, np.full(S + 1, v0)), P(u, np.full(S + 1, v1)); up = B[2] - A[2]; ac = A[-1] - A[0]; N = np.cross(ac, up); N /= np.linalg.norm(N) + 1e-9; ac /= np.linalg.norm(ac) + 1e-9; t = q.uniform(-.012, .02); lift = .040 + t; a_ = A + N * (b + lift)[:, None]; b_ = B + N * (b * .82 + .002)[:, None]; low = A + N * (b - .022 if not flatf else 0 * b)[:, None]
            if flatf: a_ = a_ - (up / np.linalg.norm(up)) * (.42 / rows * np.linalg.norm(P(np.array([.5]), np.array([1.])) - P(np.array([.5]), np.array([0.])))) * (np.sin(ss * np.pi) * .9)[:, None]; low = a_ - N * .03
            sl = np.gradient(b, ss * tw); nn = N[None] - ac[None] * sl[:, None] * .8; nn /= np.linalg.norm(nn, axis=1, keepdims=True); f = -up / np.linalg.norm(up); o = len(vs) * 0 + k; vs += [a_, b_, a_, low]; ns += [nn, nn, np.tile(f, (S + 1, 1)), np.tile(f, (S + 1, 1))]; h = (i * .37 + j * .61) % 3; L = np.linalg.norm(up); uv += [np.c_[ss * tw + h, np.full(S + 1, h)], np.c_[ss * tw + h, np.full(S + 1, h + L)], np.c_[ss * tw + h, np.full(S + 1, h)], np.c_[ss * tw + h, np.full(S + 1, h + .06)]]; c = np.array(pal[q.randint(len(pal))]) * q.uniform(.82, 1.10); cs.append(np.clip(m.tint * c, 0, 1)); r_ = np.arange(S); g = k; ts += [np.c_[g + r_, g + r_ + 1, g + S + 1 + r_ + 1], np.c_[g + r_, g + S + 1 + r_ + 1, g + S + 1 + r_]]; g = k + 2 * (S + 1); ts += [np.c_[g + S + 1 + r_, g + S + 1 + r_ + 1, g + r_ + 1], np.c_[g + S + 1 + r_, g + r_ + 1, g + r_]]; k += 4 * (S + 1)
    with W.set(group='small'): W.mesh(np.concatenate(vs), np.concatenate(ts), np.concatenate(uv), m, n=np.concatenate(ns), tint=np.repeat(np.array(cs), 4 * (S + 1), 0))
def cable(a, b, sag, r=.014, m=None, n=9): a, b = V(*a), V(*b); W.pipe([tuple(a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0)) for t in np.linspace(0, 1, n)], r, m or IRN, 4, solid=False, ends=False)
def on_line(a, b, sag, t): a, b = V(*a), V(*b); return a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0)
# ---------------------------------------------------------------- things that come in numbers
def _sash(w):       # a window frame for a hole of 1 x 1.35
    m = PAINT('#ffffff', .3); [w.box((s * .47, 0, 0), (.06, 1.35, .09), m, bevel=.012) for s in (-1, 1)]; [w.box((0, y, 0), (.88, .07, .09), m, bevel=.012) for y in (0, .72, 1.28)]
    if not w.low: w.box((0, .07, -.01), (.035, 1.22, .05), m, bevel=.008); [w.box((0, y, -.01), (.88, .03, .045), m, bevel=.008) for y in (.38, 1.0)]
def _shutter(w):    # hinge at x 0, leaf towards +x, .5 x 1.4
    m = PAINT('#ffffff', .55)
    if w.low: w.box((.25, 0, 0), (.5, 1.4, .034), m, bevel=0); w.box((.25, .07, 0), (.40, 1.26, .05), PAINT('#e4e4e4', .55), bevel=0); return
    [w.box((x, 0, 0), (.06, 1.4, .045), m, bevel=.01) for x in (.03, .47)]; [w.box((.25, y, 0), (.38, .08, .04), m, bevel=.01) for y in (0, .66, 1.32)]
    for y0, n in ((.09, 9), (.75, 9)): [w.box((.25, y0 + i * .0635, 0), (.38, .012, .055), m, R=rot(38), bevel=0) for i in range(n)]
    [w.box((.06, y, .026), (.16, .035, .012), IRN, bevel=0) for y in (.22, 1.12)]
def _sill(w): w.box((0, -.10, .08), (1.22, .10, .30), STONE, bevel=.025); [w.box((x, -.24, .06), (.10, .15, .16), STONE, bevel=.02) for x in (-.42, .42)] if not w.low else None
def _head(w):       # stones over a window
    w.box((0, 0, .03), (.20, .34, .16), STONE, bevel=.02); [w.box((s * (.16 + .19 * i), -.01 * i, .02), (.17, .26, .10), STONE, bevel=.015, R=rot(0, 0, -s * (4 + i * 3))) for s in (-1, 1) for i in range(3)] if not w.low else w.box((0, 0, .02), (1.2, .26, .1), STONE)
def _box(w):        # flowers in front of a window
    w.box((0, -.34, .24), (1.05, .24, .26), M('plaster', '#b9603c', 1.4, wear=.5, dirt=.2), bevel=.02); [w.box((x, -.40, .20), (.03, .06, .30), IRN) for x in (-.4, .4)] if not w.low else None
    crown('olive', (0, 0, .28), (.50, .20, .16), 14, .30, 3, .10); crown('daisy', (0, .08, .30), (.52, .22, .16), 15, .30, 5, .12, up=1.)
def _pot(w):
    w.lathe((0, 0, 0), [(0, .01), (.16, 0), (.18, .03), (.25, .33), (.29, .34), (.30, .41), (.26, .42), (.235, .36), (0, .36)], M('plaster', '#b5633f', 1.3, wear=.45, dirt=.25), 18); w.lathe((0, .355, 0), [(.235, 0), (0, .02)], M('soil', '#8a7a68', .8), 12)
def _shrub(k, r, n, size, col, seed): return lambda w: (_pot(w), w.pipe([(0, .3, 0), (.02, .6, .01)], .025, M('bark', '#8a6d50', .6), 5) if not w.low else None, crown(k, (0, .42 + r * .8, 0), (r, r * .95, r), n, size, seed, .16, col))
def _agave(w):
    _pot(w); q = np.random.RandomState(4)
    for i in range(6 if w.low else 13): a = i * 2.4; t = .35 + .5 * (i / 13); d = V(math.cos(a), 0, math.sin(a)); u = d * (1 - t) + V(0, t + .25, 0); u /= np.linalg.norm(u); card('weed', V(0, .36, 0) + d * .03, u, V(-d[2], 0, d[0]), .62, .5, d + V(0, 1, 0), .04, (.80, 1.0, .92), .6, -.28)
def _barrel(w):
    m = M('planks', '#a9784d', 1.0, wear=.4, dirt=.2); n = 9 if w.low else 16; prof = [(.30, 0), (.345, .22), (.365, .46), (.345, .70), (.30, .92)]
    for i in range(n):
        a = i / n * 2 * math.pi; e = math.pi / n * .94; c = m.tint * w.rnd.uniform(.80, 1.1); vs, uv = [], []
        for r, y in prof: vs += [(math.sin(a - e) * r, y, math.cos(a - e) * r), (math.sin(a) * r * 1.012, y, math.cos(a) * r * 1.012), (math.sin(a + e) * r, y, math.cos(a + e) * r)]; uv += [(i * .31, y), (i * .31 + .06, y), (i * .31 + .13, y)]
        t = [q_ for j in range(4) for o in (j * 3,) for q_ in ([o, o + 1, o + 4], [o, o + 4, o + 3], [o + 1, o + 2, o + 5], [o + 1, o + 5, o + 4])]; vn = np.array(vs) * V(1, 0, 1); w.mesh(vs, t, uv, m, n=vn / np.linalg.norm(vn, axis=1, keepdims=True), tint=np.tile(np.clip(c, 0, 1), (len(vs), 1)))
    w.lathe((0, 0, 0), [(.288, 0), (.288, .04), (.30, .05)], m, n); w.lathe((0, .85, 0), [(.30, .07), (.275, .07), (.275, 0), (0, .001)], m, n); [w.lathe((0, y, 0), [(r_, 0), (r_ + .014, .004), (r_ + .014 + k, .05), (r_ + k, .054)], M('rusty', '#6a6c70', .8), n) for y, r_, k in ((.03, .303, .012), (.20, .340, .008), (.66, .347, -.008), (.83, .318, -.012))]
def _slat(w):       # a shallow market crate, .62 x .42
    m = M('planks', '#c9a276', .9, wear=.5, dirt=.15); [w.box((0, y, s * .20), (.62, .075, .014), m, bevel=0) for s in (-1, 1) for y in (.02, .12)]; [w.box((s * .305, y, 0), (.014, .075, .40), m, bevel=0) for s in (-1, 1) for y in (.02, .12)]; [w.box((x, 0, z), (.035, .22, .035), m, bevel=0) for x in (-.285, .285) for z in (-.18, .18)]; w.box((0, .02, 0), (.6, .014, .4), m, bevel=0)
def fruit(c, r=.052, sq=.94, leaf=False, layer='plain', wide=7, deep=5, stem=None):
    def f(w):
        _slat(w); q = np.random.RandomState(3)
        for i in range(wide if not w.low else 5):
            for j in range(deep if not w.low else 3): x, z = (i - (wide - 1) / 2) * r * 1.62, (j - (deep - 1) / 2) * r * 1.62; t = rgb(c) * q.uniform(.82, 1.12); y = .085 + (.05 if (i + j) % 2 else 0) + q.uniform(0, .015); w.lathe((x * (1 if not w.low else 1.4), y, z * (1 if not w.low else 1.6)), [(r * math.sin(a), r * sq * (1 - math.cos(a))) for a in np.linspace(.0, math.pi, 4 if w.low else 6)], M(layer, np.clip(t, 0, 1), .5), 7 if w.low else 10)
        if leaf: [card('olive', (q.uniform(-.2, .2), .14, q.uniform(-.12, .12)), (q.uniform(-.6, .6), 1, q.uniform(-.6, .6)), (1, 0, .3), .16, .16, (0, 1, 0), .02) for _ in range(5)]
    return f
def _greens(w): _slat(w); [crown('weed', (x, .14, z), (.10, .08, .10), 9, .20, int(x * 50) + 9, .02, ((.95, 1.15, .75), (.8, 1.05, .8)), up=.8) for x in (-.2, 0, .2) for z in (-.1, .1)]
def _fish(w):
    _slat(w); w.box((0, .05, 0), (.58, .08, .38), M('plain', '#d9e6ea', .3), bevel=.02); q = np.random.RandomState(8)
    for i in range(6 if not w.low else 4):
        x = -.23 + i * (.092 if not w.low else .15); c = [(.52, .60, .66), (.72, .42, .34), (.44, .52, .60)][i % 3]
        with w.at(x, .15, .01, q.uniform(-10, 10) + 90, R=None):
            L = 7; vs, uv = [], []; pr = [(-.17, .008), (-.13, .034), (-.05, .045), (.03, .038), (.10, .016), (.13, .012), (.18, .045)]
            for u_, h_ in pr: vs += [(u_, 0, -h_), (u_, .024 * min(1, h_ / .03), 0), (u_, 0, h_)]; uv += [(u_, 0), (u_, .05), (u_, .1)]
            t = [q_ for j in range(L - 1) for o in (j * 3,) for q_ in ([o, o + 1, o + 4], [o, o + 4, o + 3], [o + 1, o + 2, o + 5], [o + 1, o + 5, o + 4])]; w.mesh(vs, t, uv, M('steel', np.array(c), .4)); w.dome((-.125, .018, .012), .008, .006, M('plain', '#101010', 1), 6, 3)
def _bread(w):
    w.lathe((0, 0, 0), [(0, 0), (.22, 0), (.29, .16), (.31, .17), (.29, .19), (.21, .05), (0, .05)], M('wicker', '#c99f63', .5), 14); q = np.random.RandomState(6)
    for i in range(9 if not w.low else 5): a = i * 2.4; r = .035 * i ** .75; w.blob((math.cos(a) * r, .15 + .05 * (i < 4) + q.uniform(0, .03), math.sin(a) * r), (.095, .055, .060), M('plaster', np.array([.70, .46, .24]) * q.uniform(.8, 1.15), .5), i, .12, 2, 9)
def _sack(w):
    m = M('canvas', '#b79a6d', .7, dirt=.25); w.lathe((0, 0, 0), [(0, 0), (.20, 0), (.27, .06), (.28, .22), (.24, .40), (.20, .46), (.235, .50), (.225, .53), (.18, .49), (0, .46)], m, 9 if w.low else 14); [w.blob((math.cos(a) * r, .475, math.sin(a) * r), .035, M('plain', '#8a5a34', .4), i, .1, 1, 6) for i, (a, r) in enumerate((k * 2.4, .045 * k ** .55) for k in range(16 if not w.low else 0))]
def _jar(w): w.lathe((0, 0, 0), [(0, 0), (.05, 0), (.06, .02), (.06, .12), (.045, .15), (.045, .16)], M('plain', '#ffffff', .4), 7 if w.low else 12); w.lathe((0, .16, 0), [(.05, 0), (.052, .025), (0, .028)], BRZ, 7 if w.low else 12)
def _amph(w): w.lathe((0, 0, 0), [(0, 0), (.10, 0), (.12, .04), (.24, .36), (.25, .52), (.16, .72), (.09, .80), (.09, .90), (.13, .94), (.12, .97), (.075, .93), (.07, .82), (0, .80)], M('plaster', '#c27a4e', 1.2, wear=.5, dirt=.2), 10 if w.low else 20); [w.pipe([(s * .095, .86, 0), (s * .22, .84, 0), (s * .245, .70, 0), (s * .19, .62, 0)], .022, M('plaster', '#c27a4e', 1.2), 6) for s in (-1, 1)]
def _chair(w):
    m = PAINT('#ffffff', .6); [w.pipe([(x, 0, z * 1.15), (x * .92, .45, z)] + ([(x * .95, .92, z * 1.25)] if z < 0 else []), .017, IRN, 6) for x in (-.19, .19) for z in (-.18, .18)]; [w.box((0, .45, -.16 + i * .08), (.44, .02, .066), m, bevel=0) for i in range(5)]; [w.box((0, y, -.215), (.42, .07, .018), m, R=rot(-8), bevel=0) for y in (.62, .76, .88)]
def _table(w): w.lathe((0, 0, 0), [(.24, 0), (.22, .03), (.05, .08), (.03, .14), (.03, .66), (.09, .71)], IRN, 12); w.lathe((0, .71, 0), [(0, 0), (.40, 0), (.42, .015), (.40, .035), (0, .036)], M('mosaic', '#7fa8a4', .5, wear=.3), 10 if w.low else 26); w.lathe((.13, .746, .08), [(.028, 0), (.036, .06), (.03, .06), (.0, .02)], M('plain', '#eee6d2', 1), 10); w.lathe((.13, .746, .08), [(0, .002), (.065, .002), (.07, .01)], M('plain', '#eee6d2', 1), 10)
def _bench(w):
    m = M('panel', '#4f8a86', .9, wear=.6); [w.box((0, .44, -.17 + i * .085), (1.9, .035, .07), m, bevel=.008) for i in range(5)]; [w.box((0, .58 + i * .105, -.235 - i * .022), (1.9, .075, .03), m, bevel=.008) for i in range(4)]
    for x in (-.78, .78): w.pipe([(x, 0, .24), (x, .20, .15), (x, .42, .20), (x, .43, -.2), (x, .66, -.27), (x, 1.0, -.34)], .026, IRN, 6); w.pipe([(x, 0, -.32), (x, .20, -.14), (x, .43, -.2)], .026, IRN, 6); w.pipe([(x, .64, -.27), (x, .70, .02), (x, .66, .22), (x, .56, .24), (x, .43, .18)], .022, IRN, 6)
def _bulb(w): w.lathe((0, -.16, 0), [(0, -.06), (.05, -.05), (.075, .0), (.06, .06), (.03, .09)], M('plain', '#ffd9a0', 1, .62), 7 if w.low else 12); w.lathe((0, -.08, 0), [(.032, 0), (.032, .06), (0, .08)], BRZ, 8)
def _flag(w): w.mesh([(-.16, 0, 0), (.16, 0, 0), (0, -.36, .03), (0, -.15, .05)], [[0, 3, 1], [0, 2, 3], [3, 2, 1]], [(0, 0), (.3, 0), (.15, .36), (.15, .15)], M('canvas', '#ffffff', .8)); w.mesh([(-.16, 0, -.004), (.16, 0, -.004), (0, -.36, .026), (0, -.15, .046)], [[0, 1, 3], [0, 3, 2], [3, 1, 2]], [(0, 0), (.3, 0), (.15, .36), (.15, .15)], M('canvas', '#ffffff', .8))
def _tuft(k, h, w_, n): return lambda w: [card(k, (0, 0, 0), (0, 1, 0), (math.cos(a), 0, math.sin(a)), h, w_, (0, 1, .1), .10, dark=.45, bend=.1) for a in np.linspace(0, math.pi, n, endpoint=False)][:1 if w.low else 9]
def _pigeonbox(w): pass
def _lantern(w):    # on an arm from the wall at z 0
    w.box((0, -.12, .015), (.12, .34, .03), IRN, bevel=.01); w.pipe([(0, .12, .02), (0, .20, .16), (0, .16, .30), (0, .06, .32)], .016, IRN, 6); w.pipe([(0, -.05, .02), (0, .06, .12), (0, .17, .17)], .010, IRN, 5)
    with w.at(0, -.36, .32): w.lathe((0, .30, 0), [(.15, 0), (.13, .035), (.05, .10), (.02, .14)], IRN, 6 if w.low else 6, smooth=False); w.lathe((0, 0, 0), [(.07, 0), (.115, .29)], M('plain', '#ffcf88', 1, .60), 6, smooth=False); [w.beam((math.sin(a) * .075, 0, math.cos(a) * .075), (math.sin(a) * .122, .30, math.cos(a) * .122), .014, .014, IRN) for a in np.linspace(0, 2 * math.pi, 6, endpoint=False)] if not w.low else None; w.lathe((0, -.03, 0), [(.0, 0), (.05, .0), (.085, .03)], IRN, 6)
def _fan(w):        # a cooler on the wall
    m = M('panel', '#d8d4c6', 1.6, wear=.5, dirt=.35); w.box((0, 0, .20), (.86, .62, .36), m, bevel=.03); w.lathe((-.12, .31, .385), [(.25, 0), (.25, .02), (.22, .025)], IRN, 20, R=rot(90)); w.lathe((-.12, .31, .383), [(.23, 0), (0, .001)], M('plain', '#15171a', 1), 20, R=rot(90))
    if w.low: return
    [w.lathe((-.12, .31, .395), [(k, 0), (k + .008, .008), (k, .014)], IRN, 18, R=rot(90)) for k in (.05, .11, .17)]; [w.box((-.12 + math.cos(a) * .10, .31 + math.sin(a) * .10 - .03, .384), (.13, .06, .006), M('steel', '#8d9196', 1), R=rot(0, 0, math.degrees(a)), bevel=0) for a in (0.3, 1.87, 3.44, 5.0)]; [w.box((.30, .10 + i * .07, .385), (.16, .03, .012), IRN, bevel=0) for i in range(6)]; [w.box((x, -.10, .16), (.04, .10, .34), IRN) for x in (-.3, .3)]; w.pipe([(.43, .1, .2), (.52, .08, .2), (.54, -.2, .1), (.54, -.9, .06)], .022, M('plain', '#c9c2b0', 1), 6)
def _meter(w): w.box((0, 0, .07), (.36, .46, .14), M('panel', '#7f8f87', 1.2, wear=.6, dirt=.3), bevel=.02); w.lathe((0, .30, .142), [(.10, 0), (.10, .02), (.085, .024), (0, .02)], BRZ, 14, R=rot(90)); w.lathe((0, .30, .165), [(.08, 0), (0, .001)], M('plain', '#e8e2cc', 1), 14, R=rot(90)); w.box((.02, .305, .167), (.008, .06, .004), M('plain', '#a02818', 1), bevel=0); w.pipe([(0, 0, .07), (0, -.9, .07)], .03, BRZ, 8); w.lathe((0, -.45, .07), [(.05, 0), (.055, .02), (.055, .06), (.05, .08)], BRZ, 8)
def _dish(w): w.lathe((0, .5, .10), [(0, 0), (.20, .03), (.36, .12), (.44, .22), (.43, .235), (.34, .14), (0, .02)], M('panel', '#d9d5c8', 1.4, wear=.4, dirt=.3), 18, R=rot(58)); w.pipe([(0, 0, 0), (0, .42, 0), (0, .52, .08)], .03, IRN, 6); w.pipe([(0, .30, .30), (0, .74, .44)], .010, IRN, 4); w.box((0, .72, .42), (.05, .05, .09), IRN)
def _gull(w): pass
KIN_ = [('sash', _sash, 150, 16), ('shutter', _shutter, 150, 15), ('sill', _sill, 110, 18), ('head', _head, 110, 18), ('fbox', _box, 80, 15), ('barrel2', _barrel, 90, 13), ('sack', _sack, 50, 9), ('jar', _jar, 26, 7), ('amph', _amph, 70, 12), ('chair', _chair, 50, 12), ('table', _table, 50, 12), ('bench', _bench, 70, 14), ('bulb', _bulb, 80, 8), ('flag', _flag, 90, 30), ('lantern', _lantern, 90, 10), ('fan', _fan, 80, 11), ('meter', _meter, 60, 10), ('dish', _dish, 120, 16), ('agave', _agave, 70, 11), ('greens', _greens, 40, 8), ('fishbox', _fish, 34, 9), ('bread', _bread, 34, 9),
        ('oranges', fruit('#e07a1c', .055, .94, True), 36, 8), ('lemons', fruit('#e8c22c', .050, 1.12, True), 36, 8), ('tomato', fruit('#c42f1c', .050, .80), 36, 8), ('plums', fruit('#56285a', .042, 1.05, wide=8, deep=6), 36, 8), ('limes', fruit('#6f9a2c', .046, 1.05), 36, 8), ('slat', _slat, 40, 9)]
for n_, f_, far_, near_ in KIN_: W.kind(n_, f_, far_, near_, cast=n_ not in ('jar', 'bulb', 'meter'), thin=False, big=n_ in ('shutter', 'barrel2'), lamp=dict(bulb=(0, -.2, 0, '#ffbf78', .42), lantern=(0, -.25, .38, '#ffbf78', 1.9)).get(n_))
W.kind('shrubA', _shrub('branch', .36, 26, .40, ((1, 1, 1), (.9, 1.05, .8)), 1), 80, 13); W.kind('shrubB', _shrub('bougain', .38, 24, .42, ((1, 1, 1),), 2), 80, 13); W.kind('shrubC', _shrub('olive', .34, 30, .36, ((1, 1, 1),), 3), 80, 13); W.kind('grassA', _tuft('tuft', .46, .5, 3), 46, 12, cast=False, thin=True); W.kind('grassB', _tuft('daisy', .40, .42, 3), 46, 12, cast=False, thin=True); W.kind('weed', _tuft('weed', .26, .30, 2), 34, 9, cast=False, thin=True)
W.kind('bush', lambda w: crown('branch', (0, .55, 0), (.95, .65, .95), 46, .72, 7, .2, ((1, 1, 1), (.86, 1, .8), (1.1, 1.05, .8))), 130, 22, thin=True, big=True); W.kind('bushB', lambda w: crown('bougain', (0, .5, 0), (.9, .6, .9), 34, .75, 9, .2), 130, 22, thin=True, big=True)
for k_ in range(3):
    def _tree(w, k=k_):
        q = np.random.RandomState(40 + k); b = M('bark', '#8d7458', 1.2, dirt=.1); top = V(.15 * (k - 1), 2.0, .1); w.pipe([(0, -.5, 0), (.02, .3, 0), (.10 * (k - 1), 1.2, .04), tuple(top)], [.26, .19, .15, .13], b, 7 if w.low else 11); H = [(V(q.uniform(-1.1, 1.1), q.uniform(2.7, 3.9), q.uniform(-1.1, 1.1)), q.uniform(.9, 1.25)) for _ in range(5)] + [(V(0, 3.7, 0), 1.3)]
        for i, (c, r) in enumerate(H): w.pipe([tuple(top - V(0, .15, 0)), tuple((top + c) / 2 + V(0, -.15, 0)), tuple(c)], [.09, .06, .025], b, 5) if not w.low else None; crown('branch' if k < 2 else 'olive', c, (r, r * .78, r), 34 if k < 2 else 44, .95 if k < 2 else .8, 50 + i + k * 9, .3, ((1, 1, 1), (.88, .98, .8), (1.12, 1.06, .78)))
    W.kind('tree%d' % k_, _tree, 220, 30, big=True, occ=False)
def _palmhead(w):   # the crown of a palm, on top of a trunk that is built where it stands
    q = np.random.RandomState(3); n = 13 if w.low else 24; w.blob((0, -.05, 0), (.20, .26, .20), M('bark', '#7d6242', .7), 2, .2, 2, 8)
    for i in range(n):
        f = i * 2.39996; t = i / n; el = 1.15 - 1.55 * t; L = 2.5 + .5 * math.sin(t * 3.1); d = V(math.cos(f), 0, math.sin(f)); side = V(-d[2], 0, d[0]); k = 4 if w.low else 7; P, U_, N, T_ = [], [], [], []; l, u, v, a, b = ATLAS['frond']; p = V(0, .1, 0); e = el
        for j in range(k + 1):
            s = j / k; wd = .50; up = V(0, math.cos(e), 0) - d * math.sin(e); fold = up * .20
            for m_, x in ((-1, 0), (0, .5), (1, 1)): P.append(p + side * wd * m_ - (fold if m_ else 0 * fold)); U_.append([u + a * (.01 + .98 * x), v + b * (.01 + .98 * s)]); nn = up + side * m_ * .35 + V(0, .3, 0); N.append(nn / np.linalg.norm(nn)); T_.append(np.array([1.0, 1.0, .9]) * (.70 + .30 * s) * (1.0 if t < .75 else .78))
            p = p + (d * math.cos(e) + V(0, math.sin(e), 0)) * L / k; e -= (.62 + .5 * t) * 1.9 / k * (.4 + s)
        t_ = [q_ for j in range(k) for o in (j * 3,) for q_ in ([o, o + 1, o + 4], [o, o + 4, o + 3], [o + 1, o + 2, o + 5], [o + 1, o + 5, o + 4])]
        with w.set(flex=.34): w.mesh(P, t_, U_, M('sprigs', '#ffffff', 1.), n=np.array(N), tint=np.array(T_))
W.kind('palmhead', _palmhead, 260, 30, big=True)
# ---------------------------------------------------------------- the same things as in quay.py, seen from near
def lamp2(x, y, z, a=0, h=3.6):
    G_ = M('corrugated', '#2c5148', 2.6, wear=.35, dirt=.15)
    with W.at(x, y, z, a):
        W.lathe((0, 0, 0), [(.24, 0), (.24, .10), (.20, .13), (.17, .30), (.12, .40), (.14, .46), (.10, .52), (.075, .62), (.065, h * .55), (.085, h * .56), (.085, h * .59), (.058, h * .60), (.05, h - .1), (.08, h - .06), (.05, h)], G_, 8 if W.low else 14); W.pipe([(0, h - .05, 0), (0, h + .22, .04), (0, h + .36, .22), (0, h + .30, .44), (0, h + .10, .50)], .030, G_, 7)
        if not W.low: W.pipe([(0, h - .45, .02), (0, h - .30, .20), (0, h - .02, .26), (0, h + .16, .16), (0, h + .12, .06)], .014, G_, 5); W.pipe([(0, h * .57, .07), (0, h * .57, .42)], .012, G_, 5)
        with W.at(0, h - .28, .5): W.lathe((0, .30, 0), [(.24, 0), (.21, .05), (.08, .15), (.03, .22), (.045, .25), (0, .29)], G_, 12); W.lathe((0, 0, 0), [(.0, -.04), (.08, -.02), (.14, .12), (.16, .30)], M('plain', '#ffd596', 1, .55), 12); W.light(0, -.12, 0, '#ffc27c', 3.4)
def barrel2(x, y, z, m=None, s=1.): W.put('barrel2', x, y, z, x * 77 % 360, s, '#ffffff' if m is None or m is WOOD else np.clip(m.tint * 1.2, 0, 1))
def planter2(x, y, z, s=1., tall=False): k = int(abs(x * 13 + z * 7)); W.put(['shrubA', 'shrubB', 'shrubC', 'agave'][k % 4] if not tall else 'shrubA', x, y, z, k * 40, s * (1.55 if tall else 1.35))
def palm2(x, y, z, h=6., lean=.12, seed=0, n=9):
    q = np.random.RandomState(seed + 5); a = q.uniform(0, 6.28); pts = [(x + math.cos(a) * lean * h * (t ** 1.7), y + h * t, z + math.sin(a) * lean * h * (t ** 1.7)) for t in np.linspace(0, 1, 9)]; k = 7 if W.low else 14; W.pipe([(pts[0][0], y - .5, pts[0][2])] + pts, [.34, .27, .21, .18, .165, .155, .15, .15, .155, .17], M('bark', '#a58a68', 1.1, dirt=.08), k)
    if not W.low:           # the feet of old leaves, all the way up
        for i in range(int(h * 7)): t = i / (h * 7); j = min(7, int(t * 8)); f = t * 8 - j; p = V(*pts[j]) * (1 - f) + V(*pts[j + 1]) * f; an = i * 2.4; W.box(tuple(p + V(math.cos(an), 0, math.sin(an)) * .15), (.13, .11, .05), M('bark', '#8a6e4c', .8), R=yaw(90 - math.degrees(an)) @ rot(24), bevel=0)
    W.put('palmhead', *pts[-1], seed * 50, (h / 6) ** .4 * (1.05 if h > 5 else .95))
def tree2(x, y, z, s=1., m=None, seed=0): W.put('tree%d' % (seed % 3), x, y, z, seed * 67, s, '#ffffff' if m is None else np.clip(m.tint * 1.05, 0, 1))
def rail2(pts, y, m=None, h=1.0, gap=1.6):
    I_ = M('panel', '#2c4a45', 1.6, wear=.6)
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / gap)); a = math.degrees(math.atan2(-(z1 - z0), x1 - x0))
        with W.at(x0, y, z0, a):
            for i in range(n + 1): W.lathe((L * i / n, 0, 0), [(.07, 0), (.07, .04), (.035, .08), (.032, h - .05), (.055, h - .02), (.05, h + .03), (0, h + .07)], I_, 8)
            W.pipe([(0, h - .02, 0), (L, h - .02, 0)], .032, BRZ, 8); W.box((L / 2, .10, 0), (L, .035, .035), I_, bevel=0); W.box((L / 2, h - .22, 0), (L, .03, .03), I_, bevel=0)
            if not W.low: [W.box((x, .12, 0), (.018, h - .33, .018), I_, bevel=0) for x in np.arange(.14, L - .05, .14)]
def steps2(x, y, z, a, w, rise, n, run=.42, m=None):
    q = np.random.RandomState(int(abs(x * 7 + z)))
    with W.at(x, y, z, a):
        for i in range(n):
            k = max(1, int(w / 1.9)); e = np.r_[-w / 2, np.sort(np.linspace(-w / 2, w / 2, k + 1)[1:-1] + q.uniform(-.3, .3, k - 1)), w / 2]
            for u, v in zip(e, e[1:]): W.box(((u + v) / 2, -.6, run * (i + .5)), (v - u - .012, .6 + rise * (i + 1) / n + q.uniform(-.006, .004), run + .05), STONE.but(tint=np.clip(STONE.tint * q.uniform(.84, 1.06), 0, 1), dirt=.2), bevel=.03, skip='yZ' if i < n - 1 else 'y')
def glass(x, y, w, h, z, lit=False, panes=1): u = _R.randint(0, 15); W.quad((x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y + h, z), (x - w / 2, y + h, z), M('room', (_R.uniform(.2, .9), _R.uniform(.2, .9), _R.uniform(.2, .9)), 1., .42 if lit else .0), uv=[[u, 1], [u + panes, 1], [u + panes, 2], [u, 2]])
def window2(x, y, z, a, w=1.0, h=1.3, lit=False, box=False, shut=None, frame=None, deep=.2, cut=True):
    """what sits in a hole in the wall. cut: there is a hole, else it is set in front"""
    with W.at(x, y, z, a):
        d = -deep if cut else .02; glass(0, 0, w, h, d + .015, lit, 1 if w < 1.6 else 2); [W.put('sash', (i - .5) * w / 2 if w > 1.6 else 0, 0, d + .05, 0, (w / (2 if w > 1.6 else 1), h / 1.35, 1)) for i in ((0, 1) if w > 1.6 else (0,))]; W.put('sill', 0, 0, 0, 0, (w, 1, 1)); W.put('head', 0, h + .02, 0, 0, (w, 1, 1))
        if shut is not None: c = rgb(shut) * _R.uniform(.85, 1.1); [W.put('shutter', s * (w / 2 + .01), -.03, .03, 0 if s > 0 else 180, (w, h / 1.35, 1), np.clip(c, 0, 1), R=yaw((-_R.choice([4, 6, 10, 38])) if s > 0 else 180 + _R.choice([4, 7, 12, 44]))) for s in (-1, 1)]
        if box: W.put('fbox', 0, -.02, .04, 0, (w, 1, 1))
        stain(_R.choice(['drip1', 'drip2']), 0, -.62, w * 1.15, 1.0, flip=_R.rand() < .5)
def port2(x, y, z, a, s=.45, lit=False):
    with W.at(x, y, z, a):
        W.lathe((0, 0, 0), [(s - .05, .02), (s, .0), (s + .10, .0), (s + .13, .03), (s + .12, .08), (s + .04, .11), (s - .02, .10), (s - .05, .03)], BRZ, 12 if W.low else 26, R=rot(90)); k = 14; t = np.linspace(0, 2 * math.pi, k, endpoint=False); W.mesh([(0, 0, .035)] + [(math.cos(q) * s, math.sin(q) * s, .035) for q in t], [[0, 1 + i, 1 + (i + 1) % k] for i in range(k)], [(3.5, 1.5)] + [(3.5 + .49 * math.cos(q), 1.5 + .49 * math.sin(q)) for q in t], M('room', (.5, .4, _R.uniform(.2, .8)), 1., .44 if lit else 0))
        if not W.low: [W.lathe((math.cos(q) * (s + .07), math.sin(q) * (s + .07), .085), [(.017, 0), (.015, .012), (0, .016)], BRZ, 6, R=rot(90)) for q in np.linspace(0, 2 * math.pi, 9)[:-1]]
        stain('rust', 0, -s - .45, s * 1.2, .9, flip=_R.rand() < .5, tint='#d8c8b0')
def archstones(R, h, n=7, d=.28, z=.03, t=.085):
    """the stones over a round door, cut as wedges so that they sit close: R the opening, h where the round begins"""
    for i in range(n):
        g = .010 / R; a0, a1 = math.pi * i / n + g, math.pi * (i + 1) / n - g; mid = i == n // 2; o, f, K = R + d + .05 * mid, z + t + (.03 if mid else 0), 4; A = np.linspace(a0, a1, K); p = lambda r_, a, q: (math.cos(a) * r_, h + math.sin(a) * r_, q)
        for a, b in zip(A, A[1:]): W.quad(p(R, a, f), p(o, a, f), p(o, b, f), p(R, b, f), STONE, uv=[[R * a, 0], [R * a, d], [R * b, d], [R * b, 0]]); W.quad(p(o, a, f), p(o, a, z - t), p(o, b, z - t), p(o, b, f), STONE); W.quad(p(R, b, f), p(R, b, z - t), p(R, a, z - t), p(R, a, f), STONE)
        W.quad(p(R, a0, f), p(R, a0, z - t), p(o, a0, z - t), p(o, a0, f), STONE); W.quad(p(o, a1, f), p(o, a1, z - t), p(R, a1, z - t), p(R, a1, f), STONE)
def door2(x, y, z, a, m=None, w=1.2, h=2.2, cut=False, deep=.24, leaf=True):
    c = (m or WOODT).tint; D = PAINT(np.clip(c, 0, 1), .6); q = np.random.RandomState(int(abs(x * 31 + z * 7)))
    with W.at(x, y, z, a):
        d = -deep if cut else .03; n = max(4, int(w / .19)); R = w / 2
        for i in range(n if leaf else 0): u = -R + (i + .5) * w / n; tp = h + math.sqrt(max(0, R * R - (abs(u) + w / n * .4) ** 2)); W.box((u, .02, d), (w / n - .012, tp - .02, .05), D.but(tint=np.clip(D.tint * q.uniform(.86, 1.08), 0, 1)), bevel=.012)
        for v in (.35, 1.75) if leaf else (): W.box((-.04, v, d + .035), (w * .88, .07, .02), IRN, bevel=.008); [W.dome((u, v + .035, d + .044), .02, .012, IRN, 6, 3) for u in np.linspace(-R * .8, R * .7, 5)]
        W.lathe((R * .68, 1.05, d + .03), [(.05, 0), (.045, .02), (.02, .03), (.02, .05), (.045, .06), (.04, .09), (0, .1)], BRZ, 12, R=rot(90)) if leaf else None; [W.box((s * (R + .11), 0, .03), (.22, h * .5 + .0, .18), STONE, bevel=.03) for s in (-1, 1)]; [W.box((s * (R + .10), h * .5, .03), (.20, h * .5, .16), STONE, bevel=.03) for s in (-1, 1)]; k = 7
        if not leaf: archstones(R, h)      # a door one goes through is seen from near
        for i in range(k if leaf else 0): t = math.pi * (i + .5) / k; W.box((math.cos(t) * (R + .12), h + math.sin(t) * (R + .12) - .13, .03), (.31, .26, .17 if i != k // 2 else .24), STONE, R=rot(0, 0, math.degrees(t) - 90), bevel=.03)
        W.box((0, -.16, .34), (w + .7, .17, .66), STONE, bevel=.04); W.put('lantern', R + .42, h * .95, 0, 0, 1.) if leaf else None; pic(['n7', 'n12', 'n9', 'n31'][q.randint(4)], -R - .42, h * .82, .24, .24, out=.02); stain('moss', q.uniform(-.8, .8), .1, 1.2, .5)
def awning2(x, y, z, a, w=3., d=1.5, c='#e5533d', drop=.55, solid=True):
    if W.low:
        with W.at(x, y, z, a): W.quad((-w / 2, -drop, d), (w / 2, -drop, d), (w / 2, 0, 0), (-w / 2, 0, 0), CLOTH(c)); W.quad((-w / 2, -drop - .22, d), (w / 2, -drop - .22, d), (w / 2, -drop, d), (-w / 2, -drop, d), CLOTH(c))
        return
    """cloth that sags between its arms, with a scalloped edge"""
    with W.at(x, y, z, a):
        nx, nz = max(4, int(w / .22)) // 2 * 2, 6; m = M('cloth', np.clip(rgb(c) * .92, 0, 1), 2., dirt=.12); X = np.linspace(-w / 2, w / 2, nx + 1); vs, uv = [], []
        for j in range(nz + 1):
            t = j / nz
            for x_ in X: vs.append((x_, -drop * t ** 1.12 - .10 * math.sin(math.pi * t) * (.6 + .4 * math.cos(x_ * 5.)), d * t)); uv.append((x_, t * math.hypot(d, drop)))
        t = [q_ for j in range(nz) for i in range(nx) for o in (j * (nx + 1) + i,) for q_ in ([o, o + nx + 1, o + nx + 2], [o, o + nx + 2, o + 1])]; v = np.array(vs); n = np.zeros_like(v); f = np.cross(v[np.array(t)[:, 1]] - v[np.array(t)[:, 0]], v[np.array(t)[:, 2]] - v[np.array(t)[:, 0]]); [np.add.at(n, np.array(t)[:, k], f) for k in range(3)]; n /= np.linalg.norm(n, axis=1, keepdims=True); W.mesh(v, t, uv, m, n=n); W.mesh(v - n * .008, np.array(t)[:, ::-1], uv, m.but(tint=np.clip(m.tint * .8, 0, 1)), n=-n)
        with W.set(flex=.16):   # the valance: a rounded tongue for every stripe
            sw = .25; k = max(1, int(round(w / sw))); g = 6
            for i in range(k):
                x0 = -w / 2 + i * w / k; P, U_ = [], []
                for e in range(g + 1): s = e / g; X_ = x0 + s * w / k; P += [(X_, -drop, d), (X_, -drop - .10 - .14 * math.sin(math.pi * s) ** .6, d + .02)]; U_ += [(X_, 0), (X_, .25)]
                tt = [q_ for e in range(g) for o in (e * 2,) for q_ in ([o, o + 1, o + 3], [o, o + 3, o + 2])]; W.mesh(P, tt, U_, m, n=np.tile(V(0, 0, 1), (len(P), 1))); W.mesh(np.array(P) - V(0, 0, .008), np.array(tt)[:, ::-1], U_, m, n=np.tile(V(0, 0, -1), (len(P), 1)))
        for s in np.linspace(-1, 1, max(2, int(w / 1.6) + 1)): W.pipe([(s * (w / 2 - .05), -.02, .02), (s * (w / 2 - .05), -drop - .02, d - .02)], .018, IRN, 6); W.pipe([(s * (w / 2 - .05), -drop - .02, d - .03), (s * (w / 2 - .05), -drop - .30, .04)], .014, IRN, 6)
        W.pipe([(-w / 2, -drop, d), (w / 2, -drop, d)], .022, OAK, 6); W.pipe([(-w / 2, .02, .06), (w / 2, .02, .06)], .06, m.but(tint=np.clip(m.tint * .85, 0, 1)), 8)
def chimney2(x, y, z, h=1.6, m=None):
    W.box((x, y, z), (.72, h, .72), M('brick', '#b9714f', 1.3, dirt=.3, wear=.4), bevel=.05); W.box((x, y + h, z), (.92, .10, .92), STONE, bevel=.03); W.box((x, y + h + .10, z), (.80, .08, .80), STONE, bevel=.03)
    for q in (-.19, .19): W.lathe((x + q, y + h + .18, z), [(.15, 0), (.15, .04), (.11, .10), (.10, .34), (.14, .38), (.14, .43), (.10, .43), (.08, .3)], M('plaster', '#b5633f', 1.2, dirt=.3), 12)
    CHIM.append(W.world(x, y + h + .7, z))
CHIM = []
def balcony(x, y, w=2.6, d=1.0, m=None, seed=0):
    """hangs on the front, floor at y"""
    I_ = M('panel', '#23292c', 1.6, wear=.4); q = np.random.RandomState(seed); W.box((x, y - .16, d / 2), (w, .16, d), STONE, bevel=.04); [W.mesh([(x + s - .08 + e * .16, y - .16 - b, c_) for e in (0, 1) for b, c_ in ((0, .02), (0, d * .8), (.12, d * .72), (.38, .16), (.46, .02))], [[0, 1, 2], [0, 2, 3], [0, 3, 4], [5, 7, 6], [5, 8, 7], [5, 9, 8], [1, 6, 7], [1, 7, 2], [2, 7, 8], [2, 8, 3], [3, 8, 9], [3, 9, 4]], [(c_, b) for e in (0, 1) for b, c_ in ((0, 0), (0, .8), (.12, .7), (.38, .16), (.46, 0))], STONE) for s in (-w * .36, w * .36)]
    P = [(x - w / 2 + .05, .06), (x - w / 2 + .05, d - .06), (x + w / 2 - .05, d - .06), (x + w / 2 - .05, .06)]
    for (x0, z0), (x1, z1) in zip(P, P[1:]):
        L = math.hypot(x1 - x0, z1 - z0); W.beam((x0, y + .94, z0), (x1, y + .94, z1), .055, .03, I_); W.beam((x0, y + .08, z0), (x1, y + .08, z1), .025, .025, I_); n = max(2, int(L / (.13 if not W.low else .3)))
        for i in range(n + 1):      # bars with a belly
            t = i / n; px, pz = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t; o = V(-(z1 - z0), 0, x1 - x0) / L * -1; o = o if o @ V(px - x, 0, pz - .1) > 0 else -o; W.pipe([(px, y + .08, pz)] + ([tuple(V(px, y + h_, pz) + o * b) for h_, b in ((.24, .10), (.42, .11), (.64, .02))] if not W.low else []) + [(px, y + .94, pz)], .010, I_, 4, ends=False)
    for i in range(q.randint(1, 4)): W.put(q.choice(['shrubB', 'shrubC', 'agave', 'shrubA']), x + q.uniform(-w * .38, w * .38), y, d * .68, q.uniform(0, 360), q.uniform(.75, 1.05))
def ivy(x, y0, y1, w, seed=0, dens=1.):
    """hangs down from its top in strands, dark leaves behind bright ones, thin at the tips"""
    q = np.random.RandomState(seed); H = y1 - y0; n = max(3, int(w * 2.3 * dens)); n = max(2, n // 2) if W.low else n; big = 1.5 if W.low else 1.
    for i in range(n):
        u = (i + q.uniform(.2, .8)) / n * 2 - 1; X = x + u * w * .62; L = H * np.clip(q.uniform(.45, 1.05) * (1 - .45 * abs(u) ** 2), .25, 1); y = y1 + q.uniform(-.04, .06); end = y1 - L; line = []; lean = q.uniform(-.25, .25)
        while y > end:
            f = (y1 - y) / max(L, .1); s = (.66 - .30 * f) * q.uniform(.85, 1.2) * big; X += lean * s * .5 + q.normal(0, .05); lean = np.clip(lean + q.normal(0, .15), -.4, .4); line.append((X, y, .05))
            for back in ((1, 0) if f < .7 and not W.low else (0,)):
                a = q.uniform(-.35, .35); c = np.array([.50, .56, .46]) * q.uniform(.85, 1.1) if back else np.array([1, 1, 1]) * q.uniform(.72, 1.05); S = s * (1.25 if back else 1); card('ivy', (X + q.normal(0, .06), y - S * .42, (.07 if back else .15) + q.uniform(0, .05)), (math.sin(a) * .5, 1, -.10), (1, -math.sin(a) * .5, 0), S, S * .55, (q.uniform(-.5, .5), .5, 1), .05, c, 1., 0)
            y -= s * .52
        if len(line) > 1 and not W.low: W.pipe(line + [(X, end - .05, .06)], .010, M('trunk', '#6f5a40', .6), 4, ends=False)
def vine(x, y0, y1, w, k='ivy', seed=0, dens=1.):
    """grows on a wall, at z 0"""
    if k == 'ivy': return ivy(x, y0, y1, w, seed, dens)
    q = np.random.RandomState(seed); n = int(w * (y1 - y0) * 5.5 * dens); n = n // 3 if W.low else n; sz = .55 if not W.low else .95
    for i in range(n):
        t = q.uniform() ** .8; y = y0 + (y1 - y0) * t; X = x + q.normal(0, w * .26 * (.55 + .8 * t)); s = sz * q.uniform(.7, 1.2); a = q.uniform(-.5, .5)
        if k == 'ivy': card('ivy', (X, y + s * .5, .05 + q.uniform(0, .10)), (math.sin(a) * .3, -1, .10), (-1, math.sin(a) * .3, 0), s, s * .55, (q.uniform(-.5, .5), .5, 1), .06, (1, 1, 1), 1., 0) if 0 else card('ivy', (X, y - s * .5, .16 + q.uniform(0, .10)), (math.sin(a) * .3, 1, -.14), (1, -math.sin(a) * .3, 0), s, s * .55, (q.uniform(-.5, .5), .5, 1), .06, np.array([1, 1, 1]) * q.uniform(.8, 1.1), 1., 0)
        else: u = V(q.uniform(-.7, .7), q.uniform(.2, 1), q.uniform(.4, .9)); u /= np.linalg.norm(u); sd = np.cross(u, V(q.uniform(-.3, .3), .2, 1)); card(k if q.rand() < .72 else 'branch', (X, y, .02), u, sd / np.linalg.norm(sd), s, s, (u[0] * .6, .6, 1), .12, np.array([1, 1, 1]) * q.uniform(.82, 1.08))
def shopfront(w, h, kind, sign, c, seed=0):
    """a shop in a hole of the front, at z 0: w wide, h high, 1.3 deep, with its things in it"""
    q = np.random.RandomState(seed); D = 1.35; Pn = PAINT(c, .5); g = dict(fish='kitchen', buns='bread', tea='jars', rope='tools', lamp='jars', hair='curtain')[sign]; dim = .85
    n = max(1, int(round(w / 2.4)))
    if sign in ('buns', 'tea', 'lamp'):
        W.quad((-w / 2, 0, -D), (w / 2, 0, -D), (w / 2, h, -D), (-w / 2, h, -D), M('planks', '#c79a64', 1.2, .16))
        for j, yy in enumerate((.95, 1.42, 1.89)):
            W.box((0, yy, -D + .20), (w - .1, .035, .36), OAK, bevel=0)
            for i in range(int((w - .4) / (.62 if sign == 'buns' else .135))):
                X = -w / 2 + .35 + i * (.62 if sign == 'buns' else .135)
                if sign == 'buns': W.put('bread' if (i + j) % 3 else 'slat', X, yy + .03, -D + .22, q.uniform(0, 360) if (i + j) % 3 else 0, .92, q.uniform(.85, 1.1) * np.array([1, 1, 1.]).clip(0, 1))
                elif q.rand() < .9: W.put('jar', X, yy + .03, -D + .16 + (i % 2) * .13, 0, q.uniform(1.0, 1.75) if yy < 1.8 else q.uniform(1, 1.4), np.array(rgb(q.choice(['#c4552f', '#d9a441', '#6f9a4c', '#4f7f9a', '#e6d9b8', '#8a3f5f', '#7a4a2a', '#d9c9a0']))))
    else: [pic(g, -w / 2 + (i + .5) * w / n, h / 2, w / n, h, z=-D, tint=(dim,) * 3) for i in range(n)]
    [W.quad((s * w / 2, 0, -D if s < 0 else 0), (s * w / 2, 0, 0 if s < 0 else -D), (s * w / 2, h, 0 if s < 0 else -D), (s * w / 2, h, -D if s < 0 else 0), M('planks', '#a78a62', 1.4)) for s in (-1, 1)][:0]; W.quad((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, -D), (-w / 2, 0, -D), M('planks', '#8a6848', 1.5)); W.quad((-w / 2, h, -D), (w / 2, h, -D), (w / 2, h, 0), (-w / 2, h, 0), M('planks', '#6d5a48', 1.5))
    W.quad((-w / 2, 0, 0), (-w / 2, 0, -D), (-w / 2, h, -D), (-w / 2, h, 0), M('planks', '#a78a62', 1.4)); W.quad((w / 2, 0, -D), (w / 2, 0, 0), (w / 2, h, 0), (w / 2, h, -D), M('planks', '#a78a62', 1.4))
    door_x = w / 2 - .62; cw = w - 1.35      # the counter window takes the rest
    W.box((-.675, 0, -.08), (cw, .86, .22), Pn, bevel=.02); k = max(2, int(cw / .8)); [W.box((-.675 - cw / 2 + (i + .5) * cw / k, .14, .035), (cw / k - .16, .58, .025), Pn.but(tint=np.clip(Pn.tint * .82, 0, 1)), bevel=.012) for i in range(k)]; W.box((-.675, .86, -.10), (cw + .08, .07, .42), OAK, bevel=.02); W.box((-.675, .80, -.62), (cw, .05, .75), OAKD)
    [W.box((x_, .93, -.02), (.07, h - 1.05, .09), Pn, bevel=.012) for x_ in np.linspace(-w / 2 + .04, w / 2 - 1.31, k + 1)]; W.box((-.675, h - .56, -.02), (cw, .06, .08), Pn, bevel=.012); W.box((0, h - .12, -.02), (w, .13, .12), Pn, bevel=.02); W.box((w / 2 - 1.27, 0, -.02), (.10, h, .12), Pn, bevel=.02); W.box((w / 2 - .04, 0, -.02), (.09, h, .12), Pn, bevel=.02)
    [W.put('bulb', x_, h - .22, -.55) for x_ in np.linspace(-w * .34, w * .34, 3)]; [W.light(x_, h - .5, z_, '#ffc27c', 1.5) for x_ in (-w * .3, w * .3) for z_ in (-.5, .75)]
    # the door stands open
    with W.at(w / 2 - 1.22, 0, -.05, 62 + q.uniform(0, 20)): W.box((.55, 0, 0), (1.05, .95, .05), Pn, bevel=.015); [W.box((x_, .95, 0), (.08, h - 1.15, .05), Pn, bevel=.01) for x_ in (.06, 1.03)]; W.box((.55, h - .28, 0), (1.05, .08, .05), Pn, bevel=.01); W.lathe((.95, 1.0, .03), [(.03, 0), (.02, .04), (.035, .06), (0, .08)], BRZ, 8, R=rot(90))
    G_ = dict(fish=['fishbox', 'fishbox', 'lemons'], buns=['bread', 'bread', 'bread'], tea=['bread', 'lemons', 'limes'], rope=['slat', 'slat'], lamp=['slat', 'slat'], hair=['slat', 'limes'])[sign]
    for i in range(k): x_ = -.675 - cw / 2 + (i + .5) * cw / k; W.put(G_[i % len(G_)], x_, .87, -.52, q.uniform(-6, 6), 1.0)
    for i in range(int(cw * 5)): W.put('jar', -.675 + q.uniform(-cw / 2 + .1, cw / 2 - .1), .93, -.17 + q.uniform(-.05, .05), 0, q.uniform(.8, 1.25), np.array(rgb(q.choice(['#c4552f', '#d9a441', '#6f9a4c', '#4f7f9a', '#e6d9b8', '#8a3f5f']))))
    if sign == 'rope': [W.pipe([(-.675 + math.cos(t) * r_ + dx, 1.35 + dy + math.sin(t) * r_, -.30 + .015 * i) for i, t in enumerate(np.linspace(0, 6.283 * 3, 40))], .022, M('wicker', '#d3b27a', .25), 5) for dx, dy, r_ in ((-1.2, .3, .22), (-.4, .35, .26), (.5, .3, .20))]
    # sign with two bent lamps over it
    sw = min(w * .82, 3.6); sh_ = sw / 4; 
    with W.at(0, 2.93, 1.30, R=rot(-6)): W.box((0, 0, 0), (sw + .16, sh_ + .14, .07), Pn, bevel=.02); pic(sign, 0, .07 + sh_ / 2, sw, sh_, z=.04, out=.004); [W.pipe([(X, sh_ * .8, -.04), (X, sh_ * .8 + .35, -1.25)], .014, IRN, 5) for X in (-sw * .4, sw * .4)]; [(W.pipe([(X, sh_ + .10, -.02), (X, sh_ + .34, .10), (X, sh_ + .34, .34), (X, sh_ + .24, .42)], .012, IRN, 5), W.lathe((X, sh_ + .10, .44), [(.11, 0), (.06, .09), (.03, .13)], M('panel', '#26463f', 1), 10), W.dome((X, sh_ + .08, .44), .045, .04, M('plain', '#ffd596', 1, .6), 8, 3), W.light(X, sh_ + .04, .46, '#ffc27c', .8)) for X in (-sw * .28, sw * .28)]
    for s in (): X = s * sw * .28; W.pipe([(X, h + .30 + sh_, .03), (X, h + .56 + sh_, .16), (X, h + .56 + sh_, .42), (X, h + .44 + sh_, .52)], .014, IRN, 5); W.lathe((X, h + .30 + sh_, .54), [(.12, 0), (.07, .09), (.03, .14)], M('panel', '#26463f', 1), 10); W.dome((X, h + .27 + sh_, .54), .05, .05, M('plain', '#ffd596', 1, .6), 8, 3)
LAMPS_ = []
SHOPS = ['fish', 'buns', 'tea', 'rope', 'lamp', 'hair']
_shop = [0]
def house2(x, y, z, a, w, d, h, c=CREAM, roof='dome', tile=None, front='door', seed=0, back=False, lit=.25, shut=None, foot=3.):
    q = np.random.RandomState(seed + 31); c = rgb(c) if isinstance(c, str) else np.array(c); c = np.clip(c * np.array([.94, .92, .88]), 0, 1); wallm = stucco(c); tile = tile or [TILE, TILET, TILEN][q.randint(3)]; shut = shut or q.choice(['#2f7d7c', '#a8452f', '#2f4f7f', '#c98f2f', '#4f6f3f']); LO = W.low; r0 = .14
    with W.at(x, y, z, a):
        floors = max(1, int(h / 3.)); fh = h / floors; plinth = .75
        for side, (L, D) in enumerate(((w, d), (d, w), (w, d), (d, w))):       # front, right, back, left
            if side == 2 and not (back or LO): 
                with W.at(0, 0, 0, 180): wall(L - 2 * r0, h, [], wallm, D / 2, y0=-foot)
                continue
            with W.at(0, 0, 0, side * 90):
                Z = D / 2; holes, todo = [], []; n = max(1, int((L - .9) / (2.25 if side == 0 else 2.9)))
                for f in range(floors):
                    if f == 0 and side == 0 and front == 'shop':
                        W_ = L - 1.5; H_ = 2.45; holes.append((-W_ / 2, W_ / 2, 0, H_, 0)); todo.append(('shop', W_, H_)); continue
                    for i in range(n):
                        X = (i - (n - 1) / 2) * (L - .9) / n; yy = f * fh + 1.0
                        if f == 0 and side == 0 and i == n // 2: holes.append((X - .6, X + .6, 0, 2.2 + .6, 1)); todo.append(('door', X, 0)); continue
                        u = q.uniform()
                        if u < .13 and side == 0: todo.append(('port', X, yy + .7)); continue
                        if u < .13 or (side != 0 and u < .25): continue
                        bal = side == 0 and f == floors - 1 and floors > 1 and (i == n // 2 if front == 'shop' or n % 2 else i == 0) and not LO
                        if bal: holes.append((X - .55, X + .55, f * fh + .12, f * fh + 2.35, .35)); todo.append(('bal', X, f * fh + .12)); continue
                        ar = .35 if (seed % 3 == 0) else 0; holes.append((X - .5, X + .5, yy, yy + 1.4, ar)); todo.append(('win', X, yy))
                if side == 0 and front == 'shop' and not LO: wall(L - 2 * r0, h, holes, wallm, Z, .30, stucco(c * .95), y0=0); wall(L - 2 * r0, 0, [], wallm, Z, y0=-foot)
                else: wall(L - 2 * r0, h, holes, wallm, Z, .22 if side or front != 'door' else .26, stucco(c * .95), y0=-foot if front != 'shop' or side else 0)
                if side == 0 and front == 'shop' and LO: wall(L - 2 * r0, 0, [], wallm, Z, y0=-foot)
                for k, X, Y in todo:
                    if k == 'win': window2(X, Y, Z, 0, 1., 1.4, q.uniform() < lit, side == 0 and q.uniform() < .42 and not LO, shut if q.uniform() < .85 else None, deep=.20)
                    elif k == 'port': port2(X, Y, Z, 0, .42, q.uniform() < lit)
                    elif k == 'door': door2(X, 0, Z, 0, M('planks', shut, 1), cut=True)
                    elif k == 'bal':
                        glass(X, Y, 1.1, 2.23, Z - .20, True); [W.box((X + s * .27, Y, Z - .15), (.50, 2.2, .05), PAINT(shut, .4), bevel=.012, skip='zZ') for s in ()]; [W.box((X + s, Y, Z - .16), (.07, 2.15, .08), PAINT('#e9e2d0'), bevel=.01) for s in (-.51, 0, .51)]; [W.box((X, Y + e, Z - .16), (1.06, .06, .07), PAINT('#e9e2d0'), bevel=.01) for e in (0, .7, 1.45)]; [W.put('shutter', X + s * .56, Y + .02, Z + .03, 0, (1.12, 1.55, 1), np.clip(rgb(shut), 0, 1), R=yaw(-8 if s > 0 else 188)) for s in (-1, 1)]; W.put('head', X, Y + 2.27, Z, 0, (1.1, 1, 1))
                        with W.at(0, 0, Z): balcony(X, Y, min(2.9, (L - .6)), 1.0, seed=seed)
                    elif k == 'shop':
                        if LO: glass(0, 0, X, Y, Z - .2, True, 3); awning2(0, 3., Z, 0, w - .5, 1.5, shut)
                        else:
                            sg = SHOPS[_shop[0] % 6]; _shop[0] += 1
                            with W.at(0, 0, Z): shopfront(X, Y, 0, sg, shut, seed)
                            awning2(0, 3.42, Z, 0, w - 1.0, 1.35, q.choice(['#c9482f', '#2f7d7c', '#d49a2c', '#3a5f95']), .55)
                # plinth, dirt along the ground, a patch where the plaster fell off
                if LO: continue
                gaps = [(-9e9, -L / 2 - .07)] + sorted((q_[0] - .22, q_[1] + .22) for q_ in holes if q_[2] < .2) + [(L / 2 + .07, 9e9)]
                for (a0, a1), (b0, b1) in zip(gaps, gaps[1:]):
                    if b0 - a1 > .2:
                        with W.at((a1 + b0) / 2, 0, Z): strip(b0 - a1, [(.07, -foot), (.07, plinth - .06), (.03, plinth), (0, plinth + .01)], ASH)
                for _ in range(2 if side else 1):
                    X = q.uniform(-L * .4, L * .4); Y = q.uniform(1.3, h - .8)
                    if not any(q_[0] - .8 < X < q_[1] + .8 and q_[2] - .7 < Y < q_[3] + .7 for q_ in holes): stain('bricks', X, Y, 1.5, 1.35, Z, q.rand() < .5)
                if side:            # the blank sides: an old advert painted on the wall, a climber, a pipe
                    free = lambda X, Y, w_, h_: not any(q_[0] - .35 - w_ / 2 < X < q_[1] + .35 + w_ / 2 and q_[2] - .3 - h_ / 2 < Y < q_[3] + .3 + h_ / 2 for q_ in holes); g_ = np.random.RandomState(seed * 7 + side); k_ = SHOPS[(seed + side) % 6]; as_ = _S[k_][3] / _S[k_][4]
                    for t in range(40):
                        w_ = (4.4 - t * .05) if L > 5 else 2.4; h_ = w_ / as_; X = g_.uniform(-1, 1) * max(0, L / 2 - w_ / 2 - .3); Y = g_.uniform(2.6, max(2.7, h - 1.5))
                        if L > 3.4 and h > 5 and free(X, Y, w_, h_): pic(k_, X, Y, w_, h_, out=.008, z=Z, tint=(.86, .80, .70)); [stain('bricks', X + g_.uniform(-.4, .4) * w_, Y + g_.uniform(-.4, .4) * h_, 1.1, 1.0, Z + .004, g_.rand() < .5) for _ in range(2)]; break
                    with W.at(0, 0, Z): W.pipe([(L / 2 - .42, h - .3, .10), (L / 2 - .42, .1, .10)], .055, M('corrugated', '#7d8a86', 2.), 8) if g_.rand() < .7 else None; vine(g_.uniform(-.3, .3) * L, .1, min(h - .6, g_.uniform(3., 6.5)), g_.uniform(1.2, 2.4), 'ivy' if g_.rand() < .7 else 'bougain', seed + side, 1.) if g_.rand() < .75 else None
                for X in np.arange(-L / 2 + .6, L / 2, 1.5): stain(['drip1', 'drip2'][q.randint(2)], X + q.uniform(-.2, .2), h - .62, 1.4, q.uniform(.9, 1.6), Z, q.rand() < .5)
                for X in np.arange(-L / 2 + .3, L / 2, .8):
                    if q.rand() < .5 and not any(q_[0] - .3 < X < q_[1] + .3 and q_[2] < .2 for q_ in holes): W.put('weed' if q.rand() < .7 else 'grassA', X, 0, Z + .10, q.uniform(0, 360), q.uniform(.5, 1.))
        # corners: rounded plaster, or stones one over the other
        for sx in (-1, 1):
            for sz in (-1, 1):
                X, Z = sx * (w / 2 - r0), sz * (d / 2 - r0); a0 = {(1, 1): 0, (1, -1): 90, (-1, -1): 180, (-1, 1): 270}[(sx, sz)]; W.lathe((X, 0, Z), [(r0, -foot), (r0, h)], wallm, 12 if not LO else 6, a0, a0 + 90)
                if not LO and (sz > 0 or back):
                    W.lathe((X, 0, Z), [(r0 + .07, -foot), (r0 + .07, plinth - .06), (r0 + .03, plinth), (r0, plinth + .01)], ASH, 12, a0, a0 + 90)
                    if seed % 2 == 0: [W.box((sx * (w / 2 - (.24 if i % 2 else .15) + .04), plinth + i * .36, sz * (d / 2 - (.15 if i % 2 else .24) + .04)), (.48 if i % 2 else .30, .345, .30 if i % 2 else .48), STONE.but(tint=np.clip(STONE.tint * q.uniform(.82, 1.05), 0, 1)), bevel=.03) for i in range(int((h - plinth - .3) / .36))]
        for f in range(1, floors): band(w, d, [(0, -.12), (.05, -.10), (.09, -.02), (.09, .03), (.04, .06), (0, .08)] if not LO else [(0, -.1), (.08, -.06), (.08, .04), (0, .07)], STONE, f * fh)
        cor = [(0, -.42), (.05, -.40), (.05, -.30), (.12, -.22), (.22, -.12), (.24, -.02), (.24, .05), (.18, .08)] if not LO else [(0, -.3), (.2, -.1), (.2, .06)]; band(w, d, cor, STONE, h)
        if not LO:
            for side, (L, D) in enumerate(((w, d), (d, w), (w, d), (d, w))):
                if side == 2 and not back: continue
                with W.at(0, h, 0, side * 90): [W.box((X, -.30, D / 2 + .09), (.10, .12, .12), STONE, bevel=.015) for X in np.arange(-L / 2 + .1, L / 2, .26)]
        cm = M('plaster', np.clip(tile.tint * .95, 0, 1), .9, dirt=.08); gm = M('plain', np.clip(tile.tint * .92, 0, 1), .8, dirt=.05); se = seed * 3 + 1
        if roof == 'dome':
            R = min(w, d) / 2; W.box((0, h, 0), (w + .3, .26, d + .3), STONE, bevel=.06, top=SLAB); W.lathe((0, h + .26, 0), [(R * .96, 0), (R * .96, .10), (R * .93, .13), (R * .93, .36), (R * .98, .42), (R * .98, .48), (R * .90, .52)], STONE, 40 if not LO else 20)
            if LO: W.dome((0, h + .7, 0), R * .92, R * .72, tile, 24, 7)
            else:
                for i in range(12): t = i / 12 * 6.283; port2(math.sin(t) * R * .925, h + .50, math.cos(t) * R * .925, math.degrees(t), .06, False) if 0 else None
                B = lambda u, v: np.stack([np.sin(u * 2 * np.pi) * R * .92 * np.cos(v * 1.40), h + .72 + R * .72 * np.sin(v * 1.40), np.cos(u * 2 * np.pi) * R * .92 * np.cos(v * 1.40)], -1); tiled(B, int(R * 3.4), lambda v: 2 * np.pi * R * .92 * math.cos(v * 1.40), gm, .34, .035, se, 1.35, ((1, 1, 1), (.80, .92, .95), (1.1, 1.04, .92), (.9, .9, .82), (.7, .85, .8)), True)
                W.dome((0, h + .69, 0), R * .90, R * .705, tile, 24, 7)
            W.lathe((0, h + .64 + R * .72, 0), [(.42, -.06), (.40, .06), (.30, .12), (.22, .30), (.26, .34), (.12, .46), (.09, .80), (.20, .92), (.21, 1.02), (.10, 1.14), (.03, 1.25), (.025, 1.7), (0, 1.75)], BRZ, 16)
        elif roof == 'barrel':
            W.box((0, h, 0), (w + .3, .25, d + .3), STONE, bevel=.06); R = w / 2 + .05; t = np.linspace(0, math.pi, 25 if not LO else 13)
            if 1: R_ = R; R = R if LO else R - .04; vs = [(math.cos(k) * R, h + .25 + math.sin(k) * R * .55, Z) for Z in (-d / 2 - .1, d / 2 + .1) for k in t]; N = np.array([(math.cos(k) * .55, math.sin(k), 0) for _ in (0, 1) for k in t]); K = len(t); W.mesh(vs, [q_ for i in range(K - 1) for q_ in ([i, i + 1, i + 1 + K], [i, i + K + 1, i + K])], [(Z, k * R) for Z in (0, d) for k in t], tile, n=N / np.linalg.norm(N, axis=1, keepdims=True)); R = R_
            if not LO:
                for s in (0, 1): B = (lambda s: lambda u, v: np.stack([(1 if s else -1) * np.cos(v * np.pi / 2) * R, h + .27 + np.sin(v * np.pi / 2) * R * .55, ((.5 - u) if s else (u - .5)) * (d + .2)], -1))(s); tiled(B, int(R * 3.3), lambda v: d + .2, cm, .30, .070, se + s)
                W.pipe([(0, h + .30 + R * .55, -d / 2 - .1), (0, h + .30 + R * .55, d / 2 + .1)], .13, cm, 10)
            for sg, Z in ((1, d / 2 + .08), (-1, -d / 2 - .08)):
                plate([(math.cos(k) * R, h + .25 + math.sin(k) * R * .55) for k in t], Z, sg, wallm); e = [(math.cos(k) * (R + .02), h + .25 + math.sin(k) * (R + .02) * .55, Z + sg * .02) for k in t]; W.pipe(e, .11, STONE, 7)
            port2(0, h + .25 + R * .24, d / 2 + .08, 0, min(.5, R * .2), True)
        elif roof == 'hip':
            H = min(w, d) * .36; e = .45; k = max(0, (w - d) / 2) if w > d else 0; j = max(0, (d - w) / 2) if d > w else 0; A, B, C, D = [V(*p) for p in ((-w / 2 - e, h, d / 2 + e), (w / 2 + e, h, d / 2 + e), (w / 2 + e, h, -d / 2 - e), (-w / 2 - e, h, -d / 2 - e))]; P, Q = (V(0, h + H, j), V(0, h + H, -j)) if j else (V(-k, h + H, 0), V(k, h + H, 0)); faces = [(A, B, P, P), (B, C, Q, P), (C, D, Q, Q), (D, A, P, Q)] if j else [(A, B, Q, P), (B, C, Q, Q), (C, D, P, Q), (D, A, P, P)]
            for i, (p0, p1, p2, p3) in enumerate(faces):
                L0, L1 = np.linalg.norm(p1 - p0), np.linalg.norm(p2 - p3); sl = np.linalg.norm((p2 + p3) / 2 - (p0 + p1) / 2)
                if LO: W.mesh([p0, p1, p2, p3], [[0, 1, 2], [0, 2, 3]] if L1 > .01 else [[0, 1, 2]], [(0, 0), (L0, 0), (L0 / 2 + L1 / 2, sl), (L0 / 2 - L1 / 2, sl)], tile)
                else: F_ = (lambda p0, p1, p2, p3: lambda u, v: (p0[None] * (1 - u)[:, None] + p1[None] * u[:, None]) * (1 - v)[:, None] + (p3[None] * (1 - u)[:, None] + p2[None] * u[:, None]) * v[:, None])(p0, p1, p2, p3); tiled(F_, int(sl / .36), lambda v, L0=L0, L1=L1: L0 + (L1 - L0) * v, cm, .30, .070, se + i); n_ = np.cross(p1 - p0, p3 - p0); n_ = n_ / np.linalg.norm(n_) * .03; W.mesh([p0 - n_, p1 - n_, p2 - n_, p3 - n_], [[0, 1, 2], [0, 2, 3]] if L1 > .01 else [[0, 1, 2]], [(0, 0), (L0, 0), (L0, sl), (0, sl)], tile)
            if not LO:
                for p, r_ in ((A, P), (B, P if j else Q), (C, Q), (D, Q if j else P), (P, Q)):
                    L = np.linalg.norm(r_ - p); n = max(1, int(L / .38))
                    if L > .1: [W.pipe([tuple(p + (r_ - p) * (i / n) + V(0, .09, 0)), tuple(p + (r_ - p) * min(1, (i + 1.15) / n) + V(0, .06, 0))], [.14, .11], cm.but(tint=np.clip(cm.tint * q.uniform(.8, 1.1), 0, 1)), 7) for i in range(n)]
                W.box((0, h + .02, 0), (w + .7, .10, d + .7), PAINT('#d9ceb6'), bevel=.02); [W.box((s * (w / 2 + .22), h - .10, Z), (.42, .11, .09), OAKD, bevel=.01) for s in (-1, 1) for Z in np.arange(-d / 2 + .3, d / 2, .6)]; [W.box((X, h - .10, d / 2 + .22), (.09, .11, .42), OAKD, bevel=.01) for X in np.arange(-w / 2 + .3, w / 2, .6)]
                for s in (1,): W.pipe([(-w / 2 - .5, h - .02, d / 2 + .54), (w / 2 + .5, h - .02, d / 2 + .54)], .07, BRZ, 8)
            chimney2(w * .28, h + H * .2, -d * .12, H * .8 + .6)
        else:
            W.quad((-w / 2 + .1, h, d / 2 - .1), (w / 2 - .1, h, d / 2 - .1), (w / 2 - .1, h, -d / 2 + .1), (-w / 2 + .1, h, -d / 2 + .1), M('slabs', ['#e0ab86', '#d6aa8c', '#dcc4a4'][seed % 3], 1.25, wet=.25, dirt=.3)); [flat('moss' if i % 2 else 'oil', q.uniform(-w * .4, w * .4), h + .004 + i * .001, q.uniform(-d * .4, d * .4), 1.8, 1.4, q.uniform(0, 360), tint=(.7, .66, .5)) for i in range(4)] if not LO else None
            for X, Z, sx, sz in ((0, d / 2 - .13, w, .26), (0, -d / 2 + .13, w, .26), (w / 2 - .13, 0, .26, d - .5), (-w / 2 + .13, 0, .26, d - .5)): W.box((X, h - .02, Z), (sx, .30, sz), wallm, bevel=.03); W.box((X, h + .28, Z), (sx + .08, .12, sz + .08), STONE, bevel=.03)
            if not LO: W.put('dish', w * .32, h + .0, -d * .3, 40 + seed * 30, 1.4); [W.put(q.choice(['shrubA', 'shrubC', 'agave', 'shrubB']), q.uniform(-w * .4, w * .4), h, -d * .38, 0, q.uniform(.9, 1.3)) for _ in range(3)]
        if LO: return
        # what hangs on the front: pipes, wires, a cooler, a meter, posters, something green
        Z = d / 2; s = 1 if q.rand() < .5 else -1; X = s * (w / 2 - .42); W.pipe([(X, h - .15, Z + .30), (X, h - .40, Z + .10), (X, .5, Z + .10), (X, .22, Z + .14), (X, .12, Z + .34)], .055, BRZ if seed % 2 else M('panel', '#8b9a90', 1.4, wear=.6, dirt=.3), 9); [W.lathe((X, yy, Z + .10), [(.075, 0), (.08, .01), (.08, .05), (.075, .06)], IRN, 10) for yy in np.arange(.8, h - .5, 1.25)]
        X = -s * (w / 2 - .45)
        if h > 4.5: W.put('fan', X + s * .15, h - 1.6 if floors > 1 else 2.6, Z)
        W.put('meter', X, 1.35, Z); cable((-w / 2 + .2, h - .52, Z + .05), (w / 2 - .2, h - .55, Z + .05), .10, .012); cable((-w / 2 + .2, h - .58, Z + .06), (w / 2 - .2, h - .50, Z + .06), .16, .009); cable((X, 1.8, Z + .07), (X + s * .02, h - .55, Z + .05), 0, .011)
        if front == 'door' or w > 9.5: pic(['dance', 'stowe', 'regatta', 'lost', 'nopark'][seed % 5], -s * (w / 2 - 1.05) if front == 'door' else s * (w / 2 - .42) * 0 + -s * (w / 2 - .40), 1.75, .54, .72, z=Z, out=.02, tint=(.92, .9, .86)) if front == 'door' else None
        g = seed % 4
        if g == 0: 
            with W.at(0, 0, Z): vine(s * (w / 2 - .8), .3, h + .2, 2.2, 'bougain', seed)
        elif g == 1:
            with W.at(0, 0, Z): vine(-s * (w / 2 - .4), 1.2, h - .1, 1.7, 'ivy', seed)
        with W.at(s * w / 2, 0, 0, 90 * s): vine(d * .25, .2, h * .9, 2.4, 'ivy' if g % 2 else 'bougain', seed + 5, .8)
def stall2(x, z, a, c, goods):
    q = np.random.RandomState(int(abs(x * 3 + z))); fish = '#5fb0c8' in goods
    with W.at(x, Y, z, a):
        m = PAINT(q.choice(['#4f7f7a', '#a8553a', '#5f6f8f']), .6); n = 17
        for i in range(n): W.box((-1.6 + (i + .5) * 3.2 / n, .06, .62), (3.2 / n - .012, .80, .035), m.but(tint=np.clip(m.tint * q.uniform(.86, 1.1), 0, 1)), bevel=.008)
        [W.box((s * 1.58, .06, 0), (.05, .80, 1.24), m, bevel=.01) for s in (-1, 1)]; W.box((0, .86, 0), (3.3, .06, 1.36), OAK, bevel=.015); W.box((0, 0, .60), (3.24, .08, .08), OAKD)
        [W.lathe((X, 0, Z), [(.055, 0), (.05, .05), (.045, 2.65), (.07, 2.7), (.05, 2.78), (0, 2.82)], OAKD, 8) for X in (-1.5, 1.5) for Z in (-.8, .8)]; awning2(0, 2.95, -1., 0, 3.6, 2.3, c, .5); [W.pipe([(X, 2.3, .8), (X, 2.62, .5)], .02, OAKD, 5) for X in (-1.5, 1.5)]; W.box((0, 2.42, .80), (3.0, .06, .05), OAKD)
        K = (['fishbox', 'fishbox', 'lemons', 'fishbox'] if fish else ['bread', 'tomato', 'lemons', 'bread'] if '#ff8fa0' in goods else ['limes', 'greens', 'oranges', 'greens'] if len(goods) == 2 else ['oranges', 'tomato', 'limes', 'plums'])
        for i in range(5):
            for j in range(2):
                with W.at((i - 2) * .645, .92 + j * .20 * (1 - 0), .36 - j * .46, R=rot(13 if K[(i + j) % 4] != 'bread' else 0)): W.put(K[(i + j * 2) % 4], 0, 0, 0, q.uniform(-3, 3), 1.)
        W.box((0, .92, -.12), (3.1, .20, .42), OAKD, bevel=0); W.put('bulb', -.7, 2.66, .1); W.put('bulb', .7, 2.66, .1); [W.light(X, 2.3, Z, '#ffcf94', 1.3) for X in (-1., 1.) for Z in (.1, .9)]
        for i in range(6): X = -1.2 + i * .48; h_ = q.uniform(.25, .42); W.pipe([(X, 2.44, .80), (X, 2.44 - h_ * .3, .80)], .005, IRN, 3); (W.lathe((X, 2.44 - h_, .80), [(0, 0), (.03, .03), (.045, h_ * .4), (.02, h_ * .7), (0, h_ * .72)], M('steel', '#8da0ac', .4), 8) if fish else W.pipe([(X, 2.44 - h_ * .3, .80), (X + .02, 2.44 - h_ * .7, .82), (X, 2.44 - h_, .80)], [.02, .032, .012], M('plaster', ['#8a3a26', '#c98a3a', '#7d9a4a'][i % 3], .5), 7))
        for i in range(3): W.box((-1.0 + i * 1.0, .30, .645), (.34, .20, .012), M('plain', '#1f2a26', 1), R=rot(0, 0, q.uniform(-5, 5)), bevel=0)
        W.put('sack', 2.0, 0, .3, 30, 1.1); W.put('sack', 2.1, 0, -.4, 80, .95); W.put('barrel2', -2.05, 0, .1, 10, .85); W.put(K[0], -2.05, .80, .1, 20, .9); W.put('slat', 1.95, .0, .95, 12, 1.05); W.put(K[2], 1.95, .23, .95, 4, 1.)
        stain_ = None; flat('litter', .4, 0, 1.5, 1.8, 1.4, q.uniform(0, 360))
def container2(x, y, z, a=0, c='#d94a35', L=6., H=2.5, logo=False, D=2.44):
    """a real one: deep ribs, corner castings, doors with four bars, stickers"""
    t = np.clip(rgb(c) * .80, 0, 1); m, f, dk = M('rusty', t, 2.4, wear=.4, dirt=.15), M('panel', t * .92, 2.6, wear=.9, dirt=.15), M('panel', t * .75, 2., wear=.8); q = np.random.RandomState(int(abs(x * 7 + z * 13 + y)))
    if q.rand() < .72: m = M('panel', t, 3.1, wear=.35, dirt=.12)
    with W.at(x, y, z, a):
        lo, hi = .17, H - .17; hx, hz = L / 2 - .16, D / 2 - .06; p = .28; dp = .055
        for s in (-1, 1):       # long walls, pressed in and out
            n = int(2 * hx / p); X = []; [X.extend([(-hx + (i + k) * 2 * hx / n, o) for k, o in ((0, 0), (.32, 0), (.5, dp), (.82, dp))]) for i in range(n)]; X.append((hx, 0))
            for (x0, o0), (x1, o1) in zip(X, X[1:]): P = [(x0, lo, s * (hz - o0)), (x1, lo, s * (hz - o1)), (x1, hi, s * (hz - o1)), (x0, hi, s * (hz - o0))]; U_ = [[x0, 0], [x1, 0], [x1, hi], [x0, hi]]; W.quad(*(P if s > 0 else [P[1], P[0], P[3], P[2]]), m, uv=U_ if s > 0 else [U_[1], U_[0], U_[3], U_[2]])
        n = int(2 * hx / .42)
        for i in range(n): x0, x1, xm = -hx + i * 2 * hx / n, -hx + (i + 1) * 2 * hx / n, -hx + (i + .5) * 2 * hx / n; W.quad((x0, H - .03, hz), (xm, H - .06, hz), (xm, H - .06, -hz), (x0, H - .03, -hz), m.but(dirt=.35, wet=.25)); W.quad((xm, H - .06, hz), (x1, H - .03, hz), (x1, H - .03, -hz), (xm, H - .06, -hz), m.but(dirt=.35, wet=.25))
        for X in (-L / 2 + .09, L / 2 - .09):
            for Z in (-D / 2 + .09, D / 2 - .09): W.box((X, .1, Z), (.17, H - .2, .17), f, bevel=.02); [W.box((X, Y, Z), (.21, .15, .21), dk, bevel=.02) for Y in (-.005, H - .145)]; [W.box((X, Y + .045, Z + (.104 if Z > 0 else -.104)), (.09, .055, .006), M('plain', '#0c0c0d', 1), bevel=0) for Y in (0, H - .145)]
            [W.box((X, Y, 0), (.15, .16, D - .36), f, bevel=.02) for Y in (.0, H - .17)]
        for Z in (-D / 2 + .09, D / 2 - .09): [W.box((0, Y, Z), (L - .38, .16, .15), f, bevel=.02) for Y in (.0, H - .17)]
        with W.at(-L / 2 + .10, 0, 0, -90): W.quad((-hz, lo, 0), (hz, lo, 0), (hz, hi, 0), (-hz, hi, 0), m)
        with W.at(L / 2 - .08, 0, 0, 90):
            for s in (-1, 1): W.box((s * hz / 2, lo, 0), (hz - .03, hi - lo, .05), f, bevel=.02); [W.box((s * hz / 2, Y, .03), (hz - .22, .5, .02), m, bevel=.01) for Y in (.35, 1.0, 1.65)]; [(W.pipe([(s * X, lo + .02, .075), (s * X, hi - .02, .075)], .020, M('steel', '#b9b4a8', 1, dirt=.3), 7), [W.box((s * X, Y, .055), (.09, .06, .06), dk, bevel=.01) for Y in (.3, .9, 1.6, 2.15)], W.box((s * X - s * .13, 1.02, .10), (.28, .035, .02), M('steel', '#b9b4a8', 1), bevel=.005)) for X in (.26, .78)]
            pic('hazard', -.62, .30, .44, .10, out=.045); text('%d' % (1000 + q.randint(8999)) if 0 else 'PQ', (.62, 2.02, .04), .13, M('plain', '#e9e6da', 1), 0, .012)
        if logo:
            for s in (0, 180):
                with W.at(0, 0, 0, s): pic('stowe', 0, H * .52, 1.35, 1.8, z=D / 2 - .05); [W.box((X, H * .5 - .12, D / 2 - .07), (.9, .24, .03), M('plain', '#e9e6da', 1), bevel=0) for X in (-1.5, 1.5)]
        for s in (0, 180):
            with W.at(0, 0, 0, s): [stain('rust', q.uniform(-hx + .4, hx - .4), H - .75, .7, 1.1, D / 2 - .055, q.rand() < .5) for _ in range(3)]
def bollard2(x, y, z):
    m = M('rusty', '#2f3336', 1.); W.lathe((x, y, z), [(.32, 0), (.32, .05), (.20, .08), (.17, .16), (.15, .34), (.22, .42), (.27, .48), (.26, .56), (.14, .62), (0, .63)], m, 20); W.lathe((x, y, z), [(.24, .10), (.30, .14), (.24, .20)], M('wicker', '#b49763', .3), 14); W.lathe((x, y, z), [(.23, .18), (.29, .22), (.22, .28)], M('wicker', '#a88b58', .3), 14); W.pipe([(x + .24, y + .2, z), (x + .6, y + .03, z + .2), (x + 1.0, y + .03, z - .1), (x + 1.3, y + .03, z + .3)], .045, M('wicker', '#a88b58', .3), 7)
for n_, f_ in dict(lamp=lamp2, barrel=barrel2, planter=planter2, palm=palm2, tree=tree2, steps=steps2, door=door2, awning=awning2, chimney=chimney2, house=house2, container=container2, bollard=bollard2, port=port2).items(): globals()[n_] = redo(globals()[n_], f_)
_w0 = window
def window(x, y, z, a, w=1.0, h=1.3, lit=False, box=False, shut=None, frame=None):
    with W.set(show=False): _w0(x, y, z, a, w, h, lit, box, shut, frame)
    if W.show:
        with W.set(solid=False): window2(x, y, z, a, w, h, lit, box, shut, cut=False)
_r0 = rail
def rail(pts, y, m=NAVY, h=1.0, gap=1.6):
    with W.set(show=False): _r0(pts, y, m, h, gap)
    with W.set(solid=False): rail2(pts, y, m, h, gap)
