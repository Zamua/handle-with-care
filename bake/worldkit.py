"""Building kit for places. Everything becomes triangles with a surface, a tint and texture coordinates in metres; then bake() lays the light into the corners.
Metres, y up. A material is (surface, tint, metres per tile, glow)."""
import json, math, struct, os, multiprocessing as mp
import numpy as np
LAYERS = ['plaster', 'panel', 'concrete', 'paving', 'tiles', 'planks', 'corrugated', 'grass', 'rock', 'sand', 'cardboard', 'steel', 'leaves', 'brick', 'cloth', 'plain', 'setts', 'slabs', 'ashlar', 'paintwood', 'rusty', 'cliff', 'soil', 'quay', 'bark', 'wicker', 'canvas', 'sprigs', 'stains', 'signs', 'goods', 'mosaic', 'trunk', 'shingle', 'endgrain', 'earth'] + [''] * 4 + ['room', 'pool', 'tower', 'screen']
SOFT, CUT, STAIN = (12, 14, 26, 27), (12, 27, 29), 28      # moves in the wind; seen from both sides and cut out; blended into what lies under it
# which of the first sixteen each one is to the light that bounces
KIN = {16: 3, 17: 2, 18: 3, 19: 5, 20: 5, 21: 8, 22: 3, 23: 2, 24: 5, 25: 5, 26: 14, 27: 12, 28: 15, 29: 15, 30: 5, 31: 15, 32: 10, 33: 4, 34: 5, 35: 3, 40: 3, 41: 15, 42: 11, 43: 15}
V = lambda *a: np.array(a, float)
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
class M:
    """a surface. scale: metres per tile, glow: 0..1, tint: hex, wear: how much of the skin is gone (edges of boxes take it as it is, faces a third), wet and dirt: 0..1. A glow over 1 throws more light on what is around it in the bake, the thing itself is then as bright as SHINE"""
    def __init__(s, layer, tint='#ffffff', scale=2.4, glow=0., wear=0., wet=0., dirt=0.): s.layer = LAYERS.index(layer); s.tint = rgb(tint) if isinstance(tint, str) else np.array(tint, float); s.scale = scale; s.glow = glow; s.wear, s.wet, s.dirt = wear, wet, dirt
    def but(s, tint=None, scale=None, glow=None, layer=None, **k): return M(layer or LAYERS[s.layer], s.tint if tint is None else tint, scale or s.scale, s.glow if glow is None else glow, k.get('wear', s.wear), k.get('wet', s.wet), k.get('dirt', s.dirt))
def yaw(a): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rot(x=0, y=0, z=0): x, z = math.radians(x), math.radians(z); return yaw(y) @ np.array([[1, 0, 0], [0, math.cos(x), -math.sin(x)], [0, math.sin(x), math.cos(x)]]) @ np.array([[math.cos(z), -math.sin(z), 0], [math.sin(z), math.cos(z), 0], [0, 0, 1]])
noise_ = np.random.RandomState(3).uniform(-1, 1, (64, 64, 64))
def noise(p, f=1.):
    """soft noise at points (n, 3)"""
    q = np.asarray(p, float) * f; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t); o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o + noise_[(i[..., 0] + a) & 63, (i[..., 1] + b) & 63, (i[..., 2] + c) & 63] * (t[..., 0] if a else 1 - t[..., 0]) * (t[..., 1] if b else 1 - t[..., 1]) * (t[..., 2] if c else 1 - t[..., 2])
    return o
class World:
    def __init__(s): s.P = []; s.ents = []; s.stack = [(np.eye(3), np.zeros(3))]; s.solid = True; s.group = 'main'; s.flex = 0; s.rnd = np.random.RandomState(7); s.shade = 1.; s.low = False; s.show = True; s.dirt = 0.; s.kinds = {}; s.lights = []; s.life = {}; s.tag = None      # tag: what the ground counts as for the feet, if not what it looks like (0..15)
    # ---- things that stand about by the hundred. kind(name, how it is built): built once (and once simpler, with s.low), put() as often as you like
    def kind(s, name, build, far=60, near=14, cast=True, big=False, thin=False, occ=False, lods=2, lamp=None):
        """far: metres until it is gone, near: until it gets simpler, thin: fewer and fewer of them far off, occ: takes part in the light for others"""
        L = []; keep = (s.P, s.stack, s.low, s.solid, s.group, s.flex, s.shade)
        for k in range(lods): s.P, s.stack, s.low, s.solid = [], [(np.eye(3), np.zeros(3))], k > 0, False; build(s); L.append(s.P)
        s.P, s.stack, s.low, s.solid, s.group, s.flex, s.shade = keep; s.kinds[name] = dict(L=L, far=far, near=near, cast=cast, big=big, thin=thin, occ=occ, lamp=lamp, at=[])
    def put(s, name, x=0, y=0, z=0, a=0, size=1., tint='#ffffff', R=None):
        q = s.kinds[name]['lamp']
        if q:
            with s.at(x, y, z, a): s.light(*q)
        R0, t0 = s.stack[-1]; Q = R0 @ (yaw(a) if R is None else R) * np.asarray(size, float); s.kinds[name]['at'].append((Q, t0 + R0 @ V(x, y, z), rgb(tint) if isinstance(tint, str) else np.asarray(tint, float)))
    def light(s, x, y, z, c='#ffc98a', k=1., reach=9.): s.lights.append((s.world(x, y, z), rgb(c) ** 2.2 * k, reach))      # a lamp that lights what is near it, only in the bake
    def room(s, x0, x1, y0, y1, z0, z1): s.__dict__.setdefault('rooms', []).append((*s.world(x0, y0, z0), *s.world(x1, y1, z1)))      # a room with a floor and a ceiling: whoever is in it is to be lit by what is in it
    def airy(s, g, cell):
        """points of the grid that lie in the floor or above the ceiling of a room see nothing of its lamps: they are taken from inside it"""
        for x0, y0, z0, x1, y1, z1 in getattr(s, 'rooms', ()):
            q = (g[:, 0] > min(x0, x1)) & (g[:, 0] < max(x0, x1)) & (g[:, 2] > min(z0, z1)) & (g[:, 2] < max(z0, z1)) & (g[:, 1] > y0 - cell) & (g[:, 1] < y1 + cell * .5); g[q, 1] = np.clip(g[q, 1], y0 + min(1., (y1 - y0) * .4), y1 - .7)
    # ---- where things are put: with w.at(x, y, z, yaw): ...
    class _At:
        def __init__(s, w, T): s.w, s.T = w, T
        def __enter__(s): s.w.stack.append(s.T); return s.w
        def __exit__(s, *a): s.w.stack.pop()
    def at(s, x=0, y=0, z=0, a=0, R=None): R0, t0 = s.stack[-1]; return World._At(s, (R0 @ (yaw(a) if R is None else R), t0 + R0 @ V(x, y, z)))
    def world(s, *p): R, t = s.stack[-1]; return [round(float(v), 3) for v in R @ V(*p) + t]
    def yaw(s, a=0): R, t = s.stack[-1]; d = R @ yaw(a) @ V(0, 0, 1); return round(math.degrees(math.atan2(d[0], d[2])), 1)
    def ent(s, kind, x=0, y=0, z=0, a=0, **k): e = dict(k=kind, p=s.world(x, y, z), a=s.yaw(a), **k); s.ents.append(e); return e
    class _Set:
        def __init__(s, w, k): s.w, s.k = w, k
        def __enter__(s): s.old = {q: getattr(s.w, q) for q in s.k}; [setattr(s.w, q, v) for q, v in s.k.items()]; return s.w
        def __exit__(s, *a): [setattr(s.w, q, v) for q, v in s.old.items()]
    def set(s, **k): return World._Set(s, k)
    # ---- raw triangles
    def mesh(s, v, t, uv, m, n=None, solid=None, tint=None, wear=None, wet=None, dirt=None, maybe=False, keep=False):
        """v corners, t triangles, uv in metres. maybe: a face that finish() keeps only if somebody can see it (seal.py). keep: never made simpler, for letters (lighter)"""
        v, t, uv = np.asarray(v, float), np.asarray(t, int), np.asarray(uv, float); uv = uv - (np.floor(uv.mean(0) / m.scale) * m.scale if m.layer < 40 and len(uv) else 0)      # near 0, so that it keeps its fineness
        if len(t) == 0: return
        if n is None: c = v[t]; f = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); f /= np.linalg.norm(f, axis=1, keepdims=True) + 1e-12; v, uv, n = v[t].reshape(-1, 3), uv[t].reshape(-1, 2), np.repeat(f, 3, 0); tint = None if tint is None else np.asarray(tint)[t].reshape(-1, 3); t = np.arange(len(v)).reshape(-1, 3)
        R, o = s.stack[-1]; T = np.broadcast_to(m.tint, (len(v), 3)) if tint is None else np.asarray(tint); wear = m.wear / 3 if wear is None and m.wear else wear; q7 = lambda x: np.round(np.clip(np.broadcast_to(x, len(v)), 0, 1) * 7).astype(int); code = m.layer + 64 * q7(m.wear if wear is None else wear) + 512 * q7(m.wet if wet is None else wet) + 4096 * q7(max(m.dirt, s.dirt) if dirt is None else dirt); s.P.append(dict(v=v @ R.T + o, n=np.asarray(n) @ R.T, uv=uv / m.scale, t=t, layer=m.layer, code=code, tint=T * s.shade, glow=m.glow if m.layer not in SOFT else s.flex, solid=False if maybe else s.solid if solid is None else solid, show=s.show, group=s.group, tag=s.tag, maybe=maybe, keep=keep))
    def quad(s, a, b, c, d, m, uv=None, **k):
        """a b c d anticlockwise as you look at it. uv: a to b is across, a to d is up"""
        a, b, c, d = V(*a), V(*b), V(*c), V(*d); w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); s.mesh([a, b, c, d], [[0, 1, 2], [0, 2, 3]], uv or [[0, 0], [w, 0], [w, h], [0, h]], m, **k)
    def box(s, c, size, m, a=0, bevel=.04, top=None, skip='', R=None, uvo=None, **k):
        """a box standing on c (middle of its foot). skip: sides left out, of 'xXyYzZ'"""
        hx, h, hz = size[0] / 2, size[1], size[2] / 2; b = min(bevel, hx * .45, h * .45, hz * .45); b = 0 if s.low or min(size) < .13 or max(size) < .5 else b; ou, ov = uvo or (s.rnd.uniform(0, 4), s.rnd.uniform(0, 4)) if False else (c[0] * .37 % 3, 0)
        with s.at(*c, a, R=R):
            f = [('z', V(0, 0, -1), V(-1, 0, 0), hx, hz), ('Z', V(0, 0, 1), V(1, 0, 0), hx, hz), ('x', V(-1, 0, 0), V(0, 0, 1), hz, hx), ('X', V(1, 0, 0), V(0, 0, -1), hz, hx)]
            for n, d, u, w, q in f:
                if n in skip: continue
                o = d * q; p = lambda x, y: o + u * x + V(0, y, 0); s.quad(p(-w + b, b), p(w - b, b), p(w - b, h - b), p(-w + b, h - b), m, uv=[[ou - w + b, b], [ou + w - b, b], [ou + w - b, h - b], [ou - w + b, h - b]], **k)
            mt = top or m
            if 'Y' not in skip: s.quad((-hx + b, h, hz - b), (hx - b, h, hz - b), (hx - b, h, -hz + b), (-hx + b, h, -hz + b), mt, uv=[[-hx + b, -hz + b], [hx - b, -hz + b], [hx - b, hz - b], [-hx + b, hz - b]], **k)
            if 'y' not in skip: s.quad((-hx + b, 0, -hz + b), (hx - b, 0, -hz + b), (hx - b, 0, hz - b), (-hx + b, 0, hz - b), m, **k)
            elif s.show: s.quad((-hx + b, b, -hz + b), (hx - b, b, -hz + b), (hx - b, b, hz - b), (-hx + b, b, hz - b), m, **{**k, 'maybe': True})
            if b > .002:
                X, Z = (-hx, hx), (-hz, hz)
                vs, ts, ns, uv = [], [], [], []
                def strip(p, q, n1, n2, L):
                    i = len(vs); vs.extend([p[0], p[1], q[1], q[0]]); ns.extend([n1, n1, n2, n2]); uv.extend([[0, 0], [L, 0], [L, b * 1.4], [0, b * 1.4]]); cr = np.cross(vs[i + 1] - vs[i], vs[i + 2] - vs[i]); ts.extend([[i, i + 1, i + 2], [i, i + 2, i + 3]] if cr @ (n1 + n2) > 0 else [[i, i + 2, i + 1], [i, i + 3, i + 2]])
                for sx in (-1, 1):
                    for sz in (-1, 1): strip((V(sx * hx, b, sz * (hz - b)), V(sx * hx, h - b, sz * (hz - b))), (V(sx * (hx - b), b, sz * hz), V(sx * (hx - b), h - b, sz * hz)), V(sx, 0, 0), V(0, 0, sz), h)
                for sy, y, yb in ((1, h, h - b), (-1, 0, b)):
                    if (sy > 0 and 'Y' in skip) or (sy < 0 and 'y' in skip): continue
                    for q in (-1, 1):
                        strip((V(-hx + b, yb, q * hz), V(hx - b, yb, q * hz)), (V(-hx + b, y, q * (hz - b)), V(hx - b, y, q * (hz - b))), V(0, 0, q), V(0, sy, 0), 2 * hx); strip((V(q * hx, yb, -hz + b), V(q * hx, yb, hz - b)), (V(q * (hx - b), y, -hz + b), V(q * (hx - b), y, hz - b)), V(q, 0, 0), V(0, sy, 0), 2 * hz)
                        for r in (-1, 1): i = len(vs); vs.extend([V(q * hx, yb, r * (hz - b)), V(q * (hx - b), yb, r * hz), V(q * (hx - b), y, r * (hz - b))]); ns.extend([V(q, 0, 0), V(0, 0, r), V(0, sy, 0)]); uv.extend([[0, 0], [b, 0], [0, b]]); cr = np.cross(vs[i + 1] - vs[i], vs[i + 2] - vs[i]); ts.append([i, i + 1, i + 2] if cr @ V(q, sy, r) > 0 else [i, i + 2, i + 1])
                s.mesh(vs, ts, uv, m, n=np.array(ns), wear=m.wear or None, **k)
    def lathe(s, c, prof, m, seg=24, a0=0, a1=360, smooth=True, R=None, **k):
        """turned: prof is (radius, height) from the foot up, seen from outside"""
        seg = max(7, seg // 2) if s.low else seg; p = np.array(prof, float); n = len(p); full = a1 - a0 >= 360; a = np.radians(np.linspace(a0, a1, seg + 1)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; rm = max(p[:, 0].max(), .01)
        # corners sharper than about 35 degrees stay sharp
        rings = []; d = np.diff(p, axis=0); nn = np.c_[d[:, 1], -d[:, 0]]; nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-12
        for i in range(n - 1):
            na = nn[i] if i == 0 or nn[i] @ nn[i - 1] < .8 or not smooth else nn[i] + nn[i - 1]; nb = nn[i] if i == n - 2 or nn[i] @ nn[i + 1] < .8 or not smooth else nn[i] + nn[i + 1]; rings.append((p[i], p[i + 1], na / np.linalg.norm(na), nb / np.linalg.norm(nb), L[i], L[i + 1]))
        sn, cs = np.sin(a), np.cos(a); vs, ns, uv, ts = [], [], [], []
        for (r0, y0), (r1, y1), na, nb, l0, l1 in rings:
            i = sum(len(q) for q in vs); vs.append(np.r_[np.c_[sn * r0, np.full(seg + 1, y0), cs * r0], np.c_[sn * r1, np.full(seg + 1, y1), cs * r1]]); ns.append(np.r_[np.c_[sn * na[0], np.full(seg + 1, na[1]), cs * na[0]], np.c_[sn * nb[0], np.full(seg + 1, nb[1]), cs * nb[0]]]); u = a * max(r0, r1, rm * .5); uv.append(np.r_[np.c_[u, np.full(seg + 1, l0)], np.c_[u, np.full(seg + 1, l1)]]); j = np.arange(seg)
            if r0 > 1e-6: ts.append(np.c_[i + j, i + j + 1, i + seg + 1 + j + 1])
            if r1 > 1e-6: ts.append(np.c_[i + j, i + seg + 1 + j + 1, i + seg + 1 + j])
        with s.at(*c, R=R): s.mesh(np.concatenate(vs), np.concatenate(ts), np.concatenate(uv), m, n=np.concatenate(ns), **k)
    def cyl(s, c, r, h, m, seg=20, r2=None, bevel=.03, cap=True, R=None, **k): r2 = r if r2 is None else r2; b = min(bevel, h * .3, r2 * .4); s.lathe(c, ([(0, 0), (r - b, 0), (r, b), (r2, h - b), (r2 - b, h), (0, h)] if b > 0 else [(0, 0), (r, 0), (r2, h), (0, h)]) if cap else [(r, 0), (r2, h)], m, seg, R=R, **k); None if cap or not s.show or r < .02 else s.disc(c, r, m, max(7, seg // 2) if s.low else seg, R, **k)
    def disc(s, c, r, m, seg=20, R=None, **k):
        """the underside of a post, if somebody can see it"""
        a = np.arange(seg) / seg * 2 * np.pi; q = np.c_[np.sin(a) * r, np.zeros(seg), np.cos(a) * r]; j = np.arange(1, seg - 1)
        with s.at(*c, R=R): s.mesh(q, np.c_[0 * j, j + 1, j], q[:, [0, 2]], m, n=np.tile(V(0, -1, 0), (seg, 1)), **{**k, 'maybe': True})
    def dome(s, c, r, h, m, seg=24, n=7, lip=.0, **k): s.lathe(c, ([(r + lip, 0)] if lip else []) + [(r * math.cos(t), h * math.sin(t)) for t in np.linspace(0, math.pi / 2, n)], m, seg, **k)
    def pipe(s, pts, r, m, seg=8, ends=True, **k):
        p = np.array(pts, float); n = len(p); d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); u = np.zeros_like(p); u[0] = np.cross(d[0], V(.31, .2, .93)); u[0] /= np.linalg.norm(u[0])
        for i in range(1, n): u[i] = u[i - 1] - d[i] * (u[i - 1] @ d[i]); u[i] /= np.linalg.norm(u[i])
        w = np.cross(d, u); a = np.linspace(0, 2 * np.pi, seg + 1); r = np.broadcast_to(r, (n,)); N = u[:, None] * np.cos(a)[:, None] + w[:, None] * np.sin(a)[:, None]; X = p[:, None] + N * r[:, None, None]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; uv = np.stack(np.broadcast_arrays(a[None] * r.max(), L[:, None]), -1)
        i, j = [q.ravel() for q in np.meshgrid(np.arange(n - 1), np.arange(seg), indexing='ij')]; o = seg + 1; t = np.r_[np.c_[i * o + j, i * o + j + 1, (i + 1) * o + j + 1], np.c_[i * o + j, (i + 1) * o + j + 1, (i + 1) * o + j]]; s.mesh(X.reshape(-1, 3), t, uv.reshape(-1, 2), m, n=N.reshape(-1, 3), **k)
        if ends:
            for e, sg in ((0, -1), (n - 1, 1)): q = np.r_[X[e, :-1], p[e:e + 1]]; j = np.arange(seg); s.mesh(q, np.c_[np.full(seg, seg), j, (j + 1) % seg] if sg > 0 else np.c_[np.full(seg, seg), (j + 1) % seg, j], np.zeros((seg + 1, 2)), m, **k)
    def beam(s, a, b, w, h, m, **k):
        """a straight bar from a to b"""
        a, b = V(*a), V(*b); d = b - a; L = np.linalg.norm(d); z = d / L; x = np.cross(V(0, 1, 0), z); x = x / np.linalg.norm(x) if np.linalg.norm(x) > 1e-3 else V(1, 0, 0); y = np.cross(z, x); s.box((a + b) / 2 - y * h / 2, (w, h, L), m, R=np.stack([x, y, z], 1), bevel=k.pop('bevel', min(w, h) * .12), **k)
    def slab(s, pts, y0, y1, m, side=None, bevel=.06, bottom=False, **k):
        """a floor with any outline: pts (x, z) anticlockwise from above (x right, z towards you)"""
        p = np.array(pts, float); area = np.sum(p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1]); p = p[::-1] if area > 0 else p; n = len(p); tri = earcut(p); side = side or m; s.mesh(np.c_[p[:, 0], np.full(n, y1), p[:, 1]], tri, p * V(1, -1), m, n=np.tile(V(0, 1, 0), (n, 1)), **k)
        if bottom or s.show: s.mesh(np.c_[p[:, 0], np.full(n, y0), p[:, 1]], tri[:, ::-1], p, side, n=np.tile(V(0, -1, 0), (n, 1)), **(k if bottom else {**k, 'maybe': True}))
        L = 0
        for i in range(n): a, b = p[i], p[(i + 1) % n]; w = np.linalg.norm(b - a); s.quad((a[0], y0, a[1]), (b[0], y0, b[1]), (b[0], y1, b[1]), (a[0], y1, a[1]), side, uv=[[L, y0], [L + w, y0], [L + w, y1], [L, y1]], **k); L += w
    def grid(s, x0, x1, z0, z1, step, f, m, tint=None, solid=True, hole=None):
        """ground: f(x, z) heights"""
        nx, nz = int(round((x1 - x0) / step)) + 1, int(round((z1 - z0) / step)) + 1; X, Z = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(z0, z1, nz), indexing='ij'); Y = f(X, Z); e = .3; N = np.stack([f(X - e, Z) - f(X + e, Z), np.full(X.shape, 2 * e), f(X, Z - e) - f(X, Z + e)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); i, j = [q.ravel() for q in np.meshgrid(np.arange(nx - 1), np.arange(nz - 1), indexing='ij')]; a, b, c, d = i * nz + j, i * nz + j + 1, (i + 1) * nz + j + 1, (i + 1) * nz + j
        P = np.stack([X, Y, Z], -1).reshape(-1, 3); t = np.r_[np.c_[a, b, c], np.c_[a, c, d]]
        if hole is not None: c_ = P[t].mean(1); t = t[~hole(c_[:, 0], c_[:, 2], c_[:, 1])]
        u, q = np.unique(t, return_inverse=True); s.mesh(P[u], q.reshape(-1, 3), np.c_[X.ravel(), Z.ravel()][u], m, n=N.reshape(-1, 3)[u], solid=solid, tint=None if tint is None else tint(P[u]))
    def blob(s, c, r, m, seed=0, rough=.25, f=1.6, seg=14, flat=1., solid=None, squash=0):
        """a lump: rock or a head of leaves"""
        seg = max(8, seg * 2 // 3) if s.low else seg; n = seg // 2 + 1; t, a = np.meshgrid(np.linspace(0, np.pi, n), np.linspace(0, 2 * np.pi, seg + 1), indexing='ij'); D = np.stack([np.sin(t) * np.sin(a), np.cos(t), np.sin(t) * np.cos(a)], -1).reshape(-1, 3); r = np.broadcast_to(np.asarray(r, float), 3)
        F = lambda d: d * r * (1 + rough * noise(d * f + seed * 7.3) + rough * .4 * noise(d * f * 2.7 + seed))[:, None] * V(1, flat, 1); X = F(D); e = .05; A = np.cross(D, V(.3, 1, .2)); A /= np.linalg.norm(A, axis=1, keepdims=True); B = np.cross(D, A); g = lambda d: F(d / np.linalg.norm(d, axis=1, keepdims=True)); N = np.cross(g(D + A * e) - g(D - A * e), g(D + B * e) - g(D - B * e)); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; N *= np.sign((N * D).sum(1, keepdims=True))
        i, j = [q.ravel() for q in np.meshgrid(np.arange(n - 1), np.arange(seg), indexing='ij')]; o = seg + 1; T = np.r_[np.c_[i * o + j, (i + 1) * o + j, (i + 1) * o + j + 1], np.c_[i * o + j, (i + 1) * o + j + 1, i * o + j + 1]]; R = r.mean()
        with s.at(*c): s.mesh(X, T, np.c_[a.ravel() * R, t.ravel() * R], m, n=N, solid=solid)

    # ---- out
    def finish(s, name, fine=.9, coarse=3.5, near=None, rays=96, light=None, probe=None, view=140, always=()):
        """near(points) -> how far from where people walk; light: the sun and sky for the bake; probe: (low corner, high corner, cell)"""
        rnd = np.random.RandomState(5); tris = lambda P: sum(len(p['t']) for p in P); many = {}
        import seal; seal.seal(s, near, name)
        for k, q in s.kinds.items():        # a handful of a small thing costs less as part of the walls
            if not q['at']: continue
            if len(q['at']) * tris(q['L'][0]) > 2600: many[k] = q; continue
            for Q, o, T in q['at']:
                inv = np.linalg.inv(Q).T
                for p in q['L'][0]: n = p['n'] @ inv.T; s.P.append(dict(p, v=p['v'] @ Q.T + o, n=n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9), tint=p['tint'] * T, group='main', solid=False, show=True))
        sol = [p for p in s.P if p['solid']]; P = [p for p in s.P if p['show']]; print(name, 'pieces', len(P), 'triangles', tris(P), 'kinds', {k: (len(q['at']), [tris(l) for l in q['L']]) for k, q in many.items()}, flush=True); col = np.concatenate([p['v'][p['t']] for p in sol]).astype(np.float32); cl = np.concatenate([np.full(len(p['t']), p['tag'] if p.get('tag') is not None else p['layer'] if p['layer'] < 16 else KIN.get(p['layer'], 15)) for p in sol]).astype(np.uint8)
        good = np.linalg.norm(np.cross(col[:, 1] - col[:, 0], col[:, 2] - col[:, 0]), axis=1) > 1e-6; col, cl = col[good], cl[good]
        # ---- groups called own:<name> stay in one piece, for the place to move about (own in the chunk, userData.own in the game)
        own = sorted({p['group'] for p in P if p['group'].startswith('own:')}); GK = {'far': 1, 'tower': 2, 'small': 3, **{g: 4 + i for i, g in enumerate(own)}}
        # ---- cut long triangles so the light has corners to live in
        A = []
        for p in P: v, n, u, t = p['v'], p['n'], p['uv'], p['t']; T = np.broadcast_to(p['tint'], (len(v), 3)); c = p['code']; d = np.c_[v, n, u, T, c // 64 % 8, c // 512 % 8, c // 4096]; d, t = subdivide(d, t, (lambda c: np.interp(near(c), [4, 45], [fine, coarse])) if near else (lambda c: np.full(len(c), fine)), 3 if p['group'] == 'far' or p['layer'] in (27, 28, 29, 40, 41, 43) else 9); A.append((d, t, p['layer'], p['glow'], 'small' if p['group'] == 'main' and p['layer'] != STAIN and np.ptp(v, 0).max() < .75 else p['group'], p.get('keep', False)))
        D = np.concatenate([a[0] for a in A]); off = np.cumsum([0] + [len(a[0]) for a in A]); T = np.concatenate([a[1] + o for a, o in zip(A, off)]); L = np.concatenate([np.full(len(a[0]), a[2]) for a in A]); E = np.concatenate([np.full(len(a[0]), a[3]) for a in A]); Gp = np.concatenate([np.full(len(a[1]), GK.get(a[4], 0)) for a in A]); Kp = np.concatenate([np.full(len(a[1]), a[5]) for a in A]); print('corners', len(D), 'triangles', len(T), flush=True)
        q = np.round(np.c_[D[:, :3] * 500, D[:, 3:6] * 60, D[:, 6:8] * 400, D[:, 8:11] * 200, D[:, 11:14], L * 7, E * 99]).astype(np.int32); _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); D, L, E, T = D[first], L[first], E[first], inv.ravel()[T]; good = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0]); T, Gp, Kp = T[good], Gp[good], Kp[good]; print('welded', len(D), len(T), flush=True)
        D[:, 3:6] /= np.linalg.norm(D[:, 3:6], axis=1, keepdims=True) + 1e-9
        # ---- the light: stains and leaves stop none of it, scattered things ask for theirs at five points, large ones stand in the way of it too
        bD, bT, bL, bE = [D[:, :11]], [T[~np.isin(L[T[:, 0]], (27, STAIN, 29))]], [L], [E]; m = len(D); ask = {}
        for k, q in many.items():
            pts = np.concatenate([p['v'] for p in q['L'][0]]); mid = (pts.min(0) + pts.max(0)) / 2; hy = pts[:, 1].max(); w = float(max(pts[:, 0].max() - pts[:, 0].min(), pts[:, 2].max() - pts[:, 2].min())) / 2; Qs, os_ = np.array([a[0] for a in q['at']]), np.array([a[1] for a in q['at']]); n = len(Qs); ask[k] = (m, n); N5 = np.array([[0, 1, 0], [.8, .6, 0], [-.8, .6, 0], [0, .6, .8], [0, .6, -.8]]); P5 = np.array([[mid[0], hy + .03, mid[2]]] + [[mid[0] + x * (w + .03), mid[1] + .1 * hy, mid[2] + z * (w + .03)] for x, z in ((1, 0), (-1, 0), (0, 1), (0, -1))]); X = np.einsum('nij,mj->nmi', Qs, P5) + os_[:, None]; d = np.zeros((n * 5, 11)); d[:, :3] = X.reshape(-1, 3); d[:, 3:6] = np.tile(N5, (n, 1)); d[:, 8:11] = .8; i = m + np.arange(n)[:, None] * 5; bD.append(d); bT.append(np.concatenate([i + [0, 1, 2], i + [0, 3, 4]])); bL.append(np.full(n * 5, 15)); bE.append(np.zeros(n * 5)); m += n * 5
            if q['occ']:
                for p in q['L'][-1]:
                    if p['layer'] in (27, STAIN, 29): continue
                    for Q, o, T_ in q['at']: d = np.zeros((len(p['v']), 11)); d[:, :3] = p['v'] @ Q.T + o; x = p['n'] @ np.linalg.inv(Q); d[:, 3:6] = x / (np.linalg.norm(x, axis=1, keepdims=True) + 1e-9); d[:, 8:11] = p['tint'] * T_; bD.append(d); bT.append(p['t'] + m); bL.append(np.full(len(d), p['layer'])); bE.append(np.zeros(len(d))); m += len(d)
        bD, bT, bL, bE = np.concatenate(bD), np.concatenate(bT), np.concatenate(bL), np.concatenate(bE); kin = np.arange(64); kin[list(KIN)] = list(KIN.values()); print('light for', len(bD), 'corners', flush=True); gi, sunv = bake_light(bD, bT, kin[bL], np.where(np.isin(bL, SOFT + (40, 42)), 0, bE), light, rays); gi = lamplight(bD, gi, s.lights)
        pr_ = None
        if probe is not None: lo, hi, cell = V(*probe[0]), V(*probe[1]), probe[2]; n = np.ceil((hi - lo) / cell).astype(int); g = np.stack(np.meshgrid(*[lo[i] + (np.arange(n[i]) + .5) * cell for i in range(3)], indexing='ij'), -1).transpose(2, 1, 0, 3).reshape(-1, 3); s.airy(g, cell); g = lifted(g, getattr(s, 'rooms_', ())); pr_ = dict(lo=lo.tolist(), n=n.tolist(), cell=cell, d=c8(bake_probes(g, light, [(p, c * float(light['air']), r) for p, c, r in s.lights] if light.get('air') else ())))
        S = dict(own=own, box=getattr(s, "box_", 36.), high=getattr(s, "high_", 60.), extra=getattr(s, 'extra', {}), ents=s.ents, life=s.life, D=D, T=T, L=L, E=E, Gp=Gp, Kp=Kp, gi=gi, sunv=sunv, many=many, ask=ask, col=col, cl=cl, always=always, probe=pr_, far=near(D[T][:, :, :3].mean(1)) if near else np.zeros(len(T)))
        import pickle; pickle.dump(S, open(f'/tmp/lit-{name}.pkl', 'wb')); cut(name, S)       # what took long is kept: `python3 bake/worldkit.py <name>` cuts it up again
def cut(name, S):
        """the lit place into what the game loads: fewer triangles where nobody sees them, pieces neither too large nor too many"""
        s = type('', (), S); D, T, L, E, Gp, gi, sunv, many, ask, col, cl, always = [S[k] for k in ('D', 'T', 'L', 'E', 'Gp', 'gi', 'sunv', 'many', 'ask', 'col', 'cl', 'always')]; rnd = np.random.RandomState(5)
        T, Gp = lighter(D, T, L, E, Gp, gi[:len(D)], sunv[:len(D)], S['far'], S.get('Kp'))
        J = dict(**S.get('extra', {}), ents=s.ents, life=s.life, chunks=[], layers=sorted({LAYERS[l] for l in set(L.tolist()) | {p['layer'] for q in many.values() for l in q['L'] for p in l} if l < 40} | set(always) | ({'grass', 'cliff', 'soil', 'sand'} if 7 in L or 8 in L else set()) | ({'goods'} if 40 in L or 42 in L else set()) | ({'leaves'} if 43 in L else set()) | ({'mosaic'} if 41 in L else set()))); B = bytearray()
        def add(a):
            while len(B) % 4: B.append(0)
            o = len(B); B.extend(a.tobytes()); return [o, int(a.size)]
        chunk = lambda *a, **k: pack(add, *a, **k)
        side = np.where(np.isin(L, CUT), 1, np.where(L == STAIN, 2, 0)); uq, inv = pieces(D[T][:, :, :3].mean(1), side[T[:, 0]], Gp, most_=S.get("box", 36.), high=S.get("high", 60.))
        for k in range(len(uq)): t = T[inv == k]; u, q = np.unique(t, return_inverse=True); J['chunks'].append(chunk(D[u], L[u], E[u], q.reshape(-1, 3), sunv[u], gi[u], least=91.75, leaf=int(uq[k][0]), far=int(uq[k][1] == 1), tower=int(uq[k][1] == 2), small=int(uq[k][1] == 3), **({'own': S['own'][uq[k][1] - 4][4:]} if uq[k][1] > 3 else {})))
        # ---- scattered things, sorted into squares of eight metres
        J['kinds'] = []
        for k, q in many.items():
            m, n = ask[k]; g = gi[m:m + n * 5].reshape(n, 5, 4).mean(1); sv = sunv[m:m + n * 5].reshape(n, 5).mean(1); Qs, os_, Ts = np.array([a[0] for a in q['at']]), np.array([a[1] for a in q['at']]), np.array([a[2] for a in q['at']]); pts = np.concatenate([p['v'] for p in q['L'][0]]); r = float(np.linalg.norm(pts, axis=1).max()); cell = 8 if q['far'] < 90 else 24; kk = np.floor(os_ / cell).astype(int); _, ci = np.unique(kk, axis=0, return_inverse=True); ci = ci.ravel(); o = np.lexsort((rnd.uniform(size=n), ci)); lods, leaf = [], 0
            for P_ in q['L']:
                d, l, e_, t = join(P_)
                leaf |= int(np.isin(l, CUT).any()); lods.append(chunk(d, l, e_, t, np.ones(len(d)), np.c_[np.zeros((len(d), 3)), self_shade(d, t, l, r)]))
            cells = [[int(np.searchsorted(ci[o], c)), int((ci == c).sum())] for c in range(ci.max() + 1)]; [c.extend([round(float(x), 2) for x in (lambda p: [*(p.min(0) + p.max(0)) / 2, np.linalg.norm(p.max(0) - p.min(0)) / 2 + r * np.abs(Qs).max() * 1.2])(os_[o][c[0]:c[0] + c[1]])]) for c in cells]
            # a shape is stored between 0 and 1: its own size and corner go into the place it stands
            for L_ in lods: L_['at'] = [L_['e'], *L_['lo']]
            c8 = C8; J['kinds'].append(dict(name=k, n=n, far=q['far'], near=q['near'], cast=int(q['cast']), big=int(q['big']), thin=int(q['thin']), leaf=leaf, lods=lods, cells=cells, m=add(np.concatenate([Qs[o], os_[o][:, :, None]], 2).astype(np.float32).ravel()), t=add(np.c_[c8(np.clip(Ts[o], 0, 1)), c8(sv[o])]), g=add(c8(g[o]))))
        c8 = C8; J['col'] = dict(p=add(col.reshape(-1).astype(np.float32)), l=add(cl))
        if s.probe: J['probe'] = dict(s.probe, d=add(s.probe['d']))
        write(f'public/{name}.bin', J, B); print(len(J['chunks']), 'chunks,', len(col), 'solid triangles', flush=True)
        import subprocess; subprocess.run(['node', '--max-old-space-size=6000', 'bake/apart.mjs', name], check=True)        # faces that lie on each other would flicker

def lighter(D, T, L, E, Gp, gi, sunv, far, keep=None):
    """fewer triangles, the more so the further from where people walk. A corner only goes if place, direction, picture, tint and light stay as good as they were"""
    import ctypes as ct, meshoptimizer as mo; from meshoptimizer import simplifier; z, vp = ct.c_size_t, ct.c_void_p; simplifier.lib.meshopt_simplifyWithAttributes.argtypes = [vp, vp, z, vp, z, z, vp, z, vp, z, vp, z, ct.c_float, ct.c_uint, vp]; simplifier.lib.meshopt_simplifyWithAttributes.restype = z        # pip install meshoptimizer
    side = np.isin(L, CUT) | (L == STAIN); lot = np.where(side[T[:, 0]], -1, np.where(Gp == 1, 4, np.digitize(far, (9, 28, 60)))); lot = lot if keep is None else np.where(keep & (Gp != 1), -1, lot); P = np.round(D[:, :3], 3).astype(np.float32); A = np.c_[D[:, 3:6], D[:, 6:8], D[:, 8:11], D[:, 11:14], gi, sunv, E].astype(np.float32); out, gp = [T[lot < 0]], [Gp[lot < 0]]
    # a corner two lots share stays where it is
    _, pid = np.unique(P, axis=0, return_inverse=True); pid = pid.ravel(); seen = np.zeros((pid.max() + 1, 5), bool); [seen.__setitem__((pid[T[lot == k]].ravel(), k), True) for k in range(5)]; lock = (seen.sum(1) > 1)[pid]
    for k, (tol, n_, uv, tint, l_) in enumerate(((.006, .14, .015, .07, .036), (.02, .25, .035, .12, .06), (.05, .36, .08, .20, .10), (.14, .55, .15, .3, .16), (.9, 1.6, 1.2, .9, .5))):
        if k < 2: out.append(T[lot == k]); gp.append(Gp[lot == k]); continue        # left as it is: triangles in even rows pack better, and the game makes its own simpler shapes for far away (farther() in world.js)
        for g in np.unique(Gp[lot == k]):
            t = T[(lot == k) & (Gp == g)]; u, q = np.unique(t, return_inverse=True); q = q.ravel().astype(np.uint32); w = tol / np.array([n_] * 3 + [uv] * 2 + [tint] * 3 + [.2] * 3 + [l_] * gi.shape[1] + [l_ * 1.5, .1], np.float32); d = np.zeros(len(q), np.uint32); part = np.ascontiguousarray(P[u]); m = mo.simplify_with_attributes(d, q, part, np.ascontiguousarray(A[u]), w.astype(np.float32), vertex_lock=lock[u].astype(np.uint8), target_index_count=int(len(q) * .2) // 3 * 3 if k == 4 else 0, target_error=tol, options=mo.SIMPLIFY_ERROR_ABSOLUTE | (mo.SIMPLIFY_PRUNE if k > 2 else 0)); d = u[d[:m]].reshape(-1, 3); print('lighter', k, int(g), len(t), '->', len(d), flush=True); out.append(d); gp.append(np.full(len(d), g))
    T_, gp = np.concatenate(out), np.concatenate(gp); u, f = np.unique(T, return_index=True); at = np.zeros(len(D), int); at[u] = f; key = at[T_].min(1) // 3; kept = [np.where(lot == k)[0] for k in (-1, 0, 1)]; key[:sum(map(len, kept))] = np.concatenate(kept); o = np.argsort(key, kind='stable'); return T_[o], gp[o]        # back in the order they were built, which packs best
def pieces(C, side, Gp, most=22000, least=2500, most_=36., high=60.):
    """which piece a triangle belongs to: squares of 36 m (the game cuts full ones up again, world.js); crumbs join the nearest piece of their sort"""
    inv = np.zeros(len(C), int); uq = []
    for sd in np.unique(side):
        for g in np.unique(Gp[side == sd]):
            all_ = np.where((side == sd) & (Gp == g))[0]
            if g in (1, 2) or g > 3: inv[all_] = len(uq); uq.append((sd, g)); continue
            box = most_ if sd == 0 else 60.; _, k = np.unique(np.floor(C[all_] / [box, high, box]).astype(int), axis=0, return_inverse=True); k = k.ravel(); done = [all_[k == j] for j in range(k.max() + 1)]
            mid = lambda q: np.r_[(C[q].min(0) + C[q].max(0)) / 2]; few = least if sd == 0 else 1200
            while len(done) > 1:
                n = np.array([len(q) for q in done]); a = int(n.argmin())
                if n[a] >= few: break
                M_ = np.array([mid(q) for q in done]); d = np.linalg.norm((M_ - M_[a]) * [1, .6, 1], axis=1) + (n + n[a] > most) * 1e3; d[a] = 1e9; b = int(d.argmin())
                if d[b] > (45 if sd == 0 else 70): inv[done[a]] = len(uq); uq.append((sd, g)); done.pop(a); continue        # stands alone
                done[b] = np.r_[done[b], done[a]]; done.pop(a)
            for q in done: q.sort(); inv[q] = len(uq); uq.append((sd, g))
    print('pieces to draw', len(uq), flush=True); return uq, inv
# ---- small enough to send: a corner is told as the step from the one before it, high and low bytes apart (undone in readWorld, src/gfx/world.js)
def thin(a, s):
    w = a.dtype.itemsize; u = {1: np.uint8, 2: np.uint16, 4: np.uint32}[w]; x = np.frombuffer(a.tobytes(), u).reshape(-1, s); d = np.diff(x, axis=0, prepend=np.zeros((1, s), u)); d = (d << np.array(1, u)) ^ (np.zeros_like(d) - (d >> np.array(8 * w - 1, u))); return d.astype(u).T.copy().reshape(-1).view(np.uint8).reshape(-1, w).T.tobytes()
ROUGH = dict(p=.0014, g=4, col=0)        # a very large place may be a little coarser: worldkit.ROUGH.update(...) in its bake
def coarse(a, k, e):
    """what no eye can tell apart: places to 1.4 mm, directions in steps of 3, light in 64 steps"""
    a = a.copy()
    if k == 'g': s = ROUGH['g']; return np.minimum((a.astype(int) + s // 2) // s * s, 255).astype(np.uint8)
    if k == 'p': n = max(1, round(ROUGH['p'] * 65535 / e)); a[:, :3] = np.minimum((a[:, :3].astype(int) + n // 2) // n * n, 65535)
    if k == 'nn': a[:, :3] = (np.round(a[:, :3].astype(np.int8) / 3.) * 3).astype(np.int8).astype(np.uint8)
    return a
def write(path, J, B):
    """J names arrays in B as [from, how many]; those of the shapes become [from, how many, numbers a corner]"""
    O = bytearray(); size = dict(p=2, nn=1, uv=2, c=1, g=1); cols = dict(p=4, nn=4, uv=2, c=4, g=4); get = lambda r, t: np.frombuffer(bytes(B[r[0]:r[0] + r[1] * np.dtype(t).itemsize]), t)
    def put(b):
        while len(O) % 4: O.append(0)
        o = len(O); O.extend(b); return o
    def shape(c, far=1.):
        I = get(c['i'], np.uint32 if c['big'] else np.uint16); u, f = np.unique(I, return_index=True); o = u[np.argsort(f)]; inv = np.zeros(c['n'], I.dtype); inv[o] = np.arange(len(o), dtype=I.dtype)       # corners in the order they are used
        for k in cols: a = get(c[k], {2: np.uint16, 1: np.uint8}[size[k]]).reshape(-1, cols[k])[o]; a = coarse(a, k, c['e'] if far else 1e9); c[k] = [put(thin(a, cols[k])), int(a.size), cols[k]]
        c['n'] = len(o); c['i'] = [put(thin(inv[I], 1)), int(I.size), 1]
    raw = lambda r, t: [put(bytes(B[r[0]:r[0] + r[1] * np.dtype(t).itemsize])), r[1]]
    for c in J.get('chunks', []): shape(c)
    for k in J.get('kinds', []): [shape(c) for c in k['lods']]; k['m'] = raw(k['m'], np.float32); k['t'] = raw(k['t'], np.uint8); k['g'] = raw(k['g'], np.uint8)
    for k in J.get('things', {}).values(): [shape(c, 0) for c in k['lods']]
    if 'col' in J and ROUGH['col']: q = np.round(get(J['col']['p'], np.float32) * ROUGH['col']) / ROUGH['col']; at, n = J['col']['p']; B[at:at + n * 4] = q.astype(np.float32).tobytes()
    if 'col' in J: J['col'] = dict(p=raw(J['col']['p'], np.float32), l=raw(J['col']['l'], np.uint8))
    if 'probe' in J: d = J['probe']['d']; J['probe']['d'] = [put(thin(get(d, np.uint8), 4)), d[1], 4]
    h = json.dumps(J, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(path, 'wb').write(struct.pack('<I', len(h)) + h + bytes(O)); print(path, round((len(O) + len(h)) / 1e6, 2), 'MB', flush=True)
# ---- one thing by itself
def join(P):
    """pieces as one list of corners, each corner once"""
    d = np.concatenate([np.c_[p['v'], p['n'], p['uv'], np.broadcast_to(p['tint'], (len(p['v']), 3)), p['code'] // 64 % 8, p['code'] // 512 % 8, p['code'] // 4096] for p in P]); l = np.concatenate([np.full(len(p['v']), p['layer']) for p in P]); e_ = np.concatenate([np.full(len(p['v']), p['glow']) for p in P]); of = np.cumsum([0] + [len(p['v']) for p in P]); t = np.concatenate([p['t'] + a for p, a in zip(P, of)]); d[:, 3:6] /= np.linalg.norm(d[:, 3:6], axis=1, keepdims=True) + 1e-9; w = np.unique(np.round(np.c_[d[:, :3] * 2000, d[:, 3:6] * 60, d[:, 6:8] * 400, d[:, 8:] * 200, l, e_ * 99]).astype(np.int32), axis=0, return_index=True, return_inverse=True); d, l, e_, t = d[w[1]], l[w[1]], e_[w[1]], w[2].ravel()[t]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 2] != t[:, 0])]
    return d, l, e_, t
SHINE = .5
C8 = c8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype(np.uint8)
LW = lambda d, l: (l + 64 * np.round(d[:, 11]) + 512 * np.round(d[:, 12]) + 4096 * np.round(d[:, 13])).astype(np.uint16)
def pack(add, d, l, e_, t, sun, g, least=0., **k):
    lo, hi = d[:, :3].min(0), d[:, :3].max(0); e = max(float((hi - lo).max()) or 1., least); uv = d[:, 6:8].copy()
    # texture coordinates: move every piece back by whole tiles
    for q_ in np.unique(l): uv[l == q_] -= np.floor(np.median(uv[l == q_], 0)) if q_ not in (40, 41) else 0
    uv = np.where((np.abs(uv) > 31.9) & ~np.isin(l, (41,))[:, None], np.mod(uv, 1), uv)
    return dict(n=len(d), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi], e=round(e, 5), p=add(np.c_[np.round((d[:, :3] - lo) / e * 65535).astype(np.uint16), LW(d, l)]), nn=add(np.c_[np.round(d[:, 3:6] * 127).astype(np.int8), np.round(np.where(e_ > 1, SHINE, e_) * 127).astype(np.int8)]), uv=add(np.round(np.clip(uv / 32, -1, 1) * 32767).astype(np.int16)), c=add(np.c_[c8(d[:, 8:11]), c8(sun)]), g=add(c8(g)), i=add(t.astype(np.uint32 if len(d) > 65535 else np.uint16).ravel()), big=int(len(d) > 65535), **k)
def things(kinds, path):
    """things that move, each with its simpler self: they take their light from the air where they stand"""
    kinds = {k: dict(q, L=[[p for p in P if not p.get('maybe')] for P in q['L']]) for k, q in kinds.items()}        # built whole already
    J, B = dict(things={}), bytearray()
    def add(a):
        while len(B) % 4: B.append(0)
        o = len(B); B.extend(a.tobytes()); return [o, int(a.size)]
    for k, q in kinds.items():
        lods, leaf = [], 0
        for P in q['L']: d, l, e_, t = join(P); r = float(np.linalg.norm(d[:, :3], axis=1).max()); leaf |= int(np.isin(l, CUT).any()); lods.append(pack(add, d, l, e_, t, np.ones(len(d)), np.c_[np.zeros((len(d), 3)), self_shade(d, t, l, r)]))
        J['things'][k] = dict(near=q['near'], leaf=leaf, lods=lods); print(k, [len(p) for p in [sum((x['t'].tolist() for x in P), []) for P in q['L']]], flush=True)
    n_ = {LAYERS[p['layer']] for q in kinds.values() for P in q['L'] for p in P}; J['layers'] = sorted(n_ | ({'goods'} if 'room' in n_ or 'tower' in n_ else set()) | ({'leaves'} if 'screen' in n_ else set())); write(path, J, B)
def lamplight(D, gi, lights):
    """adds the light of single lamps to what the sky gives"""
    if not lights: return gi
    from scipy.spatial import cKDTree
    P, N = D[:, :3], D[:, 3:6]; tree = cKDTree(P); add = np.zeros((len(P), 3)); O, W_, I, C = [], [], [], []
    for p, c, reach in lights:
        i = np.array(tree.query_ball_point(p, reach), int)
        if not len(i): continue
        d = np.array(p) - P[i]; r2 = (d * d).sum(1); d /= np.sqrt(r2)[:, None] + 1e-6; k = (np.maximum((N[i] * d).sum(1), 0) * .85 + .15 * (N[i] * d > -.2).all(1)) / (r2 + .35) * np.clip(1 - r2 / reach ** 2, 0, 1) ** 2; q = k * c.max() > .004; O.append(P[i][q] + N[i][q] * .03); W_.append((np.array(p) - O[-1]) * .93); I.append(i[q]); C.append(k[q][:, None] * c)
    O, W_, I, C = map(np.concatenate, (O, W_, I, C)); print('lamps', len(lights), 'rays', len(O), flush=True); h = np.concatenate([_S['scene'].run(O[a:a + 500000].astype(np.float32), W_[a:a + 500000].astype(np.float32), np.ones(len(O[a:a + 500000]), np.float32), output=1)['tfar'] for a in range(0, len(O), 500000)]); v = (h >= .999)[:, None]
    for j in range(3): add[:, j] = np.bincount(I, (C * v)[:, j], len(P))
    g = gi.copy(); g[:, :3] = np.sqrt(np.clip(gi[:, :3] ** 2 * 2 + add, 0, 2) / 2); return g
def self_shade(d, t, l, r, rays=48):
    """how open a thing is in its own corners"""
    tt = t[~np.isin(l[t[:, 0]], (27, 28, 29))]
    if len(tt) < 4: return np.ones(len(d))
    S, m = _scene(d[:, :3][tt].astype(np.float32)); dr = _dirs(rays, 3); T, B = _frame(d[:, 3:6]); W = (T[:, None] * dr[None, :, :1] + B[:, None] * dr[None, :, 1:2] + d[:, None, 3:6] * dr[None, :, 2:]).reshape(-1, 3); O = np.repeat(d[:, :3] + d[:, 3:6] * .004, rays, 0); h = S.run(O.astype(np.float32), W.astype(np.float32), output=1); hit = (h['primID'] >= 0) * np.clip(1.2 - h['tfar'] / max(.15, r * .8), 0, 1); o = 1 - hit.reshape(len(d), rays).mean(1); return np.where(np.isin(l, (27, 28, 29)), 1, np.clip(o * 1.06, .12, 1))
def subdivide(d, t, limit, rounds=9):
    if rounds < 9: return d, t
    for _ in range(rounds):
        p = d[:, :3][t]; e = np.stack([np.linalg.norm(p[:, (i + 1) % 3] - p[:, i], axis=1) for i in range(3)], 1); lim = limit(p.mean(1)); big = e.max(1) > lim * 1.35
        if not big.any(): break
        k = e.argmax(1); a, b, c = [t[np.arange(len(t)), (k + i) % 3] for i in range(3)]; ed = np.sort(np.c_[a, b][big], 1); u, inv = np.unique(ed, axis=0, return_inverse=True); inv = inv.ravel(); mid = (d[u[:, 0]] + d[u[:, 1]]) / 2; m = len(d) + inv; d = np.concatenate([d, mid]); t = np.concatenate([t[~big], np.c_[a[big], m, c[big]], np.c_[m, b[big], c[big]]])
    return d, t
def earcut(p):
    """triangles of a simple outline, clockwise in (x, z), so that they look up"""
    ix = list(range(len(p))); T = []; cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    while len(ix) > 3:
        for k in range(len(ix)):
            i, j, l = ix[k - 1], ix[k], ix[(k + 1) % len(ix)]; a, b, c = p[i], p[j], p[l]
            if cr(a, b, c) >= -1e-9: continue
            if any(cr(a, b, p[q]) < 0 and cr(b, c, p[q]) < 0 and cr(c, a, p[q]) < 0 for q in ix if q not in (i, j, l)): continue
            T.append([i, j, l]); ix.pop(k); break
        else: ix.pop(0)
    T.append(ix); return np.array(T)
# ---- light
_S = {}
def _scene(tris):
    from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
    s = rs.EmbreeScene(); m = TriangleMesh(s, tris); s.run(np.zeros((1, 3), np.float32), np.array([[0, 1, 0]], np.float32)); return s, m        # one ray builds it here: embree's own threads don't come along into the workers
def _dirs(n, seed): r = np.random.default_rng(seed); u = (np.arange(n) + r.uniform(0, 1, n)) / n; a = 2 * np.pi * ((np.arange(n) * .61803398875 + r.uniform()) % 1); return np.c_[np.sqrt(u) * np.cos(a), np.sqrt(u) * np.sin(a), np.sqrt(1 - u)]
def _frame(n): s = np.where(n[:, 2] >= 0, 1., -1.); a = -1 / (s + n[:, 2]); b = n[:, 0] * n[:, 1] * a; return np.c_[1 + s * n[:, 0] ** 2 * a, s * b, -s * n[:, 0]], np.c_[b, s + n[:, 1] ** 2 * a, -n[:, 1]]
def _sun(ix): S = _S; o = S['P'][ix] + S['N'][ix] * .02 + S['sun'] * .01; h = S['scene'].run(o.astype(np.float32), np.tile(S['sun'], (len(ix), 1)).astype(np.float32), query='OCCLUDED'); return np.asarray(h) < 0 if np.asarray(h).dtype != bool else ~np.asarray(h)
def _gather(a):
    ix, rays, seed = a; S = _S; n = len(ix); d = _dirs(rays, seed); r = np.random.default_rng(seed + 1).uniform(0, 2 * np.pi, n); N = S['N'][ix]; T, Bt = _frame(N); c, s = np.cos(r)[:, None], np.sin(r)[:, None]; T, Bt = T * c + Bt * s, Bt * c - T * s
    W = (T[:, None] * d[None, :, :1] + Bt[:, None] * d[None, :, 1:2] + N[:, None] * d[None, :, 2:]).reshape(-1, 3); O = np.repeat(S['P'][ix] + N * .015, rays, 0); return _trace(O, W, n, rays, np.repeat(ix, rays))
def _trace(O, W, n, rays, own=None):
    S = _S; h = S['scene'].run(O.astype(np.float32), W.astype(np.float32), output=1); pid = h['primID']; miss = pid < 0; sky = np.where(W[:, 1:2] > 0, 1., .35); ok = np.ones(len(O)); out = np.zeros((len(O), 4)); out[miss, 3] = sky[miss, 0]; q = ~miss; t = S['T'][pid[q]]; u, v = h['u'][q][:, None], h['v'][q][:, None]; back = (h['Ng'][q] * W[q]).sum(1) if 'Ng' in h else None
    R = S['R']; w = 1 - u - v; out[q, :3] = (R[t[:, 0]] * w + R[t[:, 1]] * u + R[t[:, 2]] * v); face = (S['FN'][pid[q]] * W[q]).sum(1) > 0; near = h['tfar'][q] < .6; bad = face & ~S['TWO'][pid[q]]; z = out[q]; mist = S.get('mist')
    if mist is not None: z[:, :3] += np.where(W[q][:, 1:2] > 0, mist[1], mist[0]) * (1 - np.exp(-h['tfar'][q] / mist[2]))[:, None]      # a hall as large as a town: the air in it is lit too, warm from below, cool from above
    z[bad] = 0; out[q] = z; k = ok[q]; k[bad] = 0; ok[q] = k; ok = ok.reshape(n, rays).sum(1); return np.c_[out.reshape(n, rays, 4).sum(1) / np.maximum(ok, 1)[:, None], ok / rays]
def _probe(a): pts, rays, seed = a; r = np.random.default_rng(seed); i = np.arange(rays) + .5; y = 1 - 2 * i / rays; f = i * 2.399963; d = np.c_[np.sqrt(1 - y * y) * np.cos(f), y, np.sqrt(1 - y * y) * np.sin(f)]; return _trace(np.repeat(pts, rays, 0), np.tile(d, (len(pts), 1)), len(pts), rays)
def bake_light(D, T, L, E, light, rays):
    """two rounds of light going from surface to surface. Colours are those of the game's sun and sky"""
    S = _S; S.clear(); S['mist'] = light.get('mist') and tuple(np.array(x) for x in light['mist']); el, az = math.radians(light['el']), math.radians(light['az']); S['sun'] = V(math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)); S['P'], S['N'], S['T'] = D[:, :3], D[:, 3:6], T; tris = D[:, :3][T].astype(np.float32); fn = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0]); S['FN'] = fn / (np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12); S['TWO'] = np.isin(L[T[:, 0]], (12, 14)); S['scene'], S['mesh'] = _scene(tris)
    base = {0: .62, 1: .6, 2: .5, 3: .42, 4: .5, 5: .45, 6: .55, 7: .0, 8: .38, 9: .62, 10: .5, 11: .5, 12: .0, 13: .42, 14: .7, 15: .62}; alb = np.array([base[int(l)] for l in range(16)])[L][:, None] * D[:, 8:11] ** 2; g = L == 7; alb[g] = np.array(light.get('ground', (.13, .20, .05))) * (D[g, 8:11] ** 2 * 1.2); g = L == 12; alb[g] = np.array([.10, .20, .04]) * D[g, 8:11] ** 2
    n = len(D); ix = np.array_split(np.arange(n), max(1, n // 6000)); fork = mp.get_context('fork'); nw = os.cpu_count()
    with fork.Pool(nw) as p: sv = np.concatenate(p.map(_sun, ix)).astype(float)
    nl = np.maximum(S['N'] @ S['sun'], 0); suncol = np.array(light['sun']) * light['sunI']; skyc = np.array(light['sky']); S['R'] = alb * (suncol * (sv * nl)[:, None] * .7 + skyc * .45) + (E ** 2)[:, None] * np.array(light.get('glow', (2.2, 2.2, 2.2))) * D[:, 8:11] ** 2 * (~np.isin(L, (12, 14)))[:, None]; out = None
    for k in range(2):
        with fork.Pool(nw) as p: out = fill(np.concatenate(p.map(_gather, [(i, rays if k else rays // 2, 17 + j) for j, i in enumerate(ix)])), T)
        S['R'] = alb * (suncol * (sv * nl)[:, None] * .7 + skyc * out[:, 3:] + out[:, :3]) + (E ** 2)[:, None] * np.array(light.get('glow', (2.2, 2.2, 2.2))) * D[:, 8:11] ** 2 * (~np.isin(L, (12, 14)))[:, None]; print('light', k + 1, flush=True)
    return np.c_[np.sqrt(np.clip(out[:, :3], 0, 2) / 2), out[:, 3]], sv
def fill(o, T):
    """corners that sit inside something get the light of their neighbours"""
    g, ok = o[:, :4].copy(), o[:, 4] > .45; E_ = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; E_ = np.r_[E_, E_[:, ::-1]]
    for _ in range(12):
        if ok.all(): break
        q = ~ok[E_[:, 0]] & ok[E_[:, 1]]; a, b = E_[q, 0], E_[q, 1]; c = np.bincount(a, minlength=len(g)).astype(float); s = np.stack([np.bincount(a, g[b, i], len(g)) for i in range(4)], 1); n = c > 0; g[n] = s[n] / c[n, None]; ok = ok | n
    return g
def lifted(g, rooms):
    """a room (x0, x1, z0, z1, floor, ceiling) is measured from inside: a point in its floor or over its ceiling is moved to where the air is"""
    g = g.copy()
    for x0, x1, z0, z1, lo, hi in rooms:
        q = (g[:, 0] > x0 - 1) & (g[:, 0] < x1 + 1) & (g[:, 2] > z0 - 1) & (g[:, 2] < z1 + 1); y = g[:, 1].copy(); near = q & (np.abs(y - lo) < 1.3); over = q & (y > hi - .4) & (y < hi + 1.8); g[near, 1] = lo + 1.4; g[over, 1] = hi - .9
        q &= near | over; g[q, 0] = np.clip(g[q, 0], x0 + .5, x1 - .5); g[q, 2] = np.clip(g[q, 2], z0 + .5, z1 - .5)
    return g
def bake_probes(g, light, lamps=(), rays=48):
    """lamps: those that also light what moves (light['air'] of a place that has no sky: how much of it, True is all)"""
    with mp.get_context('fork').Pool(os.cpu_count()) as p: o = np.concatenate(p.map(_probe, [(q, rays, i) for i, q in enumerate(np.array_split(g, max(1, len(g) // 8000)))]))
    for p, c, reach in lamps:
        d = np.array(p) - g; r = np.linalg.norm(d, axis=1); i = np.nonzero(r < reach)[0]
        if len(i): h = _S['scene'].run(g[i].astype(np.float32), (d[i] * .93).astype(np.float32), np.ones(len(i), np.float32), output=1)['tfar'] >= .999; o[i, :3] += (np.clip(1 - (r[i] / reach) ** 2, 0, 1) ** 2 * h / (r[i] ** 2 + 2.) * .4)[:, None] * c
    print('probes', len(g), flush=True); return np.c_[np.sqrt(np.clip(o[:, :3] * 1., 0, 2) / 2), np.clip(o[:, 3] * 1.45, 0, 1)]
if __name__ == '__main__':
    import sys, pickle; cut(sys.argv[1], pickle.load(open(f'/tmp/lit-{sys.argv[1]}.pkl', 'rb')))
