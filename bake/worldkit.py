"""Building kit for places. Everything becomes triangles with a surface, a tint and texture coordinates in metres; then bake() lays the light into the corners.
Metres, y up. A material is (surface, tint, metres per tile, glow)."""
import json, math, struct, os, multiprocessing as mp
import numpy as np
LAYERS = ['plaster', 'panel', 'concrete', 'paving', 'tiles', 'planks', 'corrugated', 'grass', 'rock', 'sand', 'cardboard', 'steel', 'leaves', 'brick', 'cloth', 'plain']
V = lambda *a: np.array(a, float)
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
class M:
    """a surface. scale: metres per tile, glow: 0..1, tint: hex"""
    def __init__(s, layer, tint='#ffffff', scale=2.4, glow=0.): s.layer = LAYERS.index(layer); s.tint = rgb(tint) if isinstance(tint, str) else np.array(tint, float); s.scale = scale; s.glow = glow
    def but(s, tint=None, scale=None, glow=None): return M(LAYERS[s.layer], s.tint if tint is None else tint, scale or s.scale, s.glow if glow is None else glow)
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
    def __init__(s): s.P = []; s.ents = []; s.stack = [(np.eye(3), np.zeros(3))]; s.solid = True; s.group = 'main'; s.flex = 0; s.rnd = np.random.RandomState(7); s.shade = 1.; s.low = False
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
    def mesh(s, v, t, uv, m, n=None, solid=None, tint=None):
        """v corners, t triangles, uv in metres"""
        v, t, uv = np.asarray(v, float), np.asarray(t, int), np.asarray(uv, float)
        if len(t) == 0: return
        if n is None: c = v[t]; f = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); f /= np.linalg.norm(f, axis=1, keepdims=True) + 1e-12; v, uv, n = v[t].reshape(-1, 3), uv[t].reshape(-1, 2), np.repeat(f, 3, 0); tint = None if tint is None else np.asarray(tint)[t].reshape(-1, 3); t = np.arange(len(v)).reshape(-1, 3)
        R, o = s.stack[-1]; T = np.broadcast_to(m.tint, (len(v), 3)) if tint is None else np.asarray(tint); s.P.append(dict(v=v @ R.T + o, n=np.asarray(n) @ R.T, uv=uv / m.scale, t=t, layer=m.layer, tint=T * s.shade, glow=m.glow if m.layer not in (12, 14) else s.flex, solid=s.solid if solid is None else solid, group=s.group))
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
                s.mesh(vs, ts, uv, m, n=np.array(ns), **k)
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
    def cyl(s, c, r, h, m, seg=20, r2=None, bevel=.03, cap=True, R=None, **k): r2 = r if r2 is None else r2; b = min(bevel, h * .3, r2 * .4); s.lathe(c, [(0, 0), (r - b, 0), (r, b), (r2, h - b), (r2 - b, h), (0, h)] if cap else [(r, 0), (r2, h)], m, seg, R=R, **k)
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
        if bottom: s.mesh(np.c_[p[:, 0], np.full(n, y0), p[:, 1]], tri[:, ::-1], p, side, n=np.tile(V(0, -1, 0), (n, 1)), **k)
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
    def finish(s, name, fine=.9, coarse=3.5, near=None, rays=96, light=None, probe=None, view=140):
        """near(points) -> how far from where people walk; light: the sun and sky for the bake; probe: (low corner, high corner, cell)"""
        P = s.P; print(name, 'pieces', len(P), 'triangles', sum(len(p['t']) for p in P), flush=True); tris = np.concatenate([p['v'][p['t']] for p in P if p['group'] != 'far' or True]).astype(np.float32); col = np.concatenate([p['v'][p['t']] for p in P if p['solid']]).astype(np.float32); cl = np.concatenate([np.full(len(p['t']), p['layer']) for p in P if p['solid']]).astype(np.uint8)
        good = np.linalg.norm(np.cross(col[:, 1] - col[:, 0], col[:, 2] - col[:, 0]), axis=1) > 1e-6; col, cl = col[good], cl[good]
        # ---- cut long triangles so the light has corners to live in
        A = []
        for p in P: v, n, u, t = p['v'], p['n'], p['uv'], p['t']; T = np.broadcast_to(p['tint'], (len(v), 3)); d = np.c_[v, n, u, T]; d, t = subdivide(d, t, (lambda c: np.interp(near(c), [4, 45], [fine, coarse])) if near else (lambda c: np.full(len(c), fine)), 3 if p['group'] == 'far' else 9); A.append((d, t, p['layer'], p['glow'], p['group']))
        D = np.concatenate([a[0] for a in A]); off = np.cumsum([0] + [len(a[0]) for a in A]); T = np.concatenate([a[1] + o for a, o in zip(A, off)]); L = np.concatenate([np.full(len(a[0]), a[2]) for a in A]); E = np.concatenate([np.full(len(a[0]), a[3]) for a in A]); Gp = np.concatenate([np.full(len(a[1]), {'far': 1, 'tower': 2}.get(a[4], 0)) for a in A]); print('corners', len(D), 'triangles', len(T), flush=True)
        q = np.round(np.c_[D[:, :3] * 500, D[:, 3:6] * 60, D[:, 6:8] * 400, D[:, 8:11] * 200, L * 7, E * 99]).astype(np.int32); _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); D, L, E, T = D[first], L[first], E[first], inv.ravel()[T]; good = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0]); T, Gp = T[good], Gp[good]; print('welded', len(D), len(T), flush=True)
        D[:, 3:6] /= np.linalg.norm(D[:, 3:6], axis=1, keepdims=True) + 1e-9; gi, sunv = bake_light(D, T, L, E, light, rays)
        J = dict(ents=s.ents, chunks=[]); B = bytearray()
        def add(a):
            while len(B) % 4: B.append(0)
            o = len(B); B.extend(a.tobytes()); return [o, int(a.size)]
        c8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype(np.uint8); C = D[T][:, :, :3].mean(1); key = np.floor(C / [36, 60, 36]).astype(int); key = np.c_[key, L[T[:, 0]] == 12, Gp]; key[Gp == 1] = [0, 0, 0, 0, 1]; key[Gp == 2] = [0, 0, 0, 0, 2]; uq, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
        for k in range(len(uq)):
            t = T[inv == k]; u, q = np.unique(t, return_inverse=True); q = q.reshape(-1, 3); d = D[u]; lo, hi = d[:, :3].min(0), d[:, :3].max(0); e = float((hi - lo).max()) or 1.
            # texture coordinates: move every piece back by whole tiles
            uv = d[:, 6:8].copy(); shift = np.zeros_like(uv); comp = np.arange(len(u))
            uv -= np.floor(np.median(uv, 0)); uv = np.where(np.abs(uv) > 31.9, np.mod(uv, 1), uv)
            J['chunks'].append(dict(n=len(u), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi], e=round(e, 5), leaf=int(uq[k][3]), far=int(uq[k][4] == 1), tower=int(uq[k][4] == 2), p=add(np.c_[np.round((d[:, :3] - lo) / e * 65535).astype(np.uint16), L[u].astype(np.uint16)]), nn=add(np.c_[np.round(d[:, 3:6] * 127).astype(np.int8), np.round(E[u] * 127).astype(np.int8)]), uv=add(np.round(uv / 32 * 32767).astype(np.int16)), c=add(np.c_[c8(d[:, 8:11]), c8(sunv[u])]), g=add(c8(gi[u])), i=add(q.astype(np.uint32 if len(u) > 65535 else np.uint16).ravel()), big=int(len(u) > 65535)))
        J['col'] = dict(p=add(col.reshape(-1).astype(np.float32)), l=add(cl))
        if probe is not None:
            lo, hi, cell = V(*probe[0]), V(*probe[1]), probe[2]; n = np.ceil((hi - lo) / cell).astype(int); g = np.stack(np.meshgrid(*[lo[i] + (np.arange(n[i]) + .5) * cell for i in range(3)], indexing='ij'), -1).transpose(2, 1, 0, 3).reshape(-1, 3); pr = bake_probes(g, light); J['probe'] = dict(lo=lo.tolist(), n=n.tolist(), cell=cell, d=add(c8(pr)))
        h = json.dumps(J, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(f'public/{name}.bin', 'wb').write(struct.pack('<I', len(h)) + h + bytes(B)); print(f'{name}.bin', round((len(B) + len(h)) / 1e6, 2), 'MB', len(J['chunks']), 'chunks,', len(col), 'solid triangles', flush=True)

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
    s = rs.EmbreeScene(); m = TriangleMesh(s, tris); return s, m
def _dirs(n, seed): r = np.random.default_rng(seed); u = (np.arange(n) + r.uniform(0, 1, n)) / n; a = 2 * np.pi * ((np.arange(n) * .61803398875 + r.uniform()) % 1); return np.c_[np.sqrt(u) * np.cos(a), np.sqrt(u) * np.sin(a), np.sqrt(1 - u)]
def _frame(n): s = np.where(n[:, 2] >= 0, 1., -1.); a = -1 / (s + n[:, 2]); b = n[:, 0] * n[:, 1] * a; return np.c_[1 + s * n[:, 0] ** 2 * a, s * b, -s * n[:, 0]], np.c_[b, s + n[:, 1] ** 2 * a, -n[:, 1]]
def _sun(ix): S = _S; o = S['P'][ix] + S['N'][ix] * .02 + S['sun'] * .01; h = S['scene'].run(o.astype(np.float32), np.tile(S['sun'], (len(ix), 1)).astype(np.float32), query='OCCLUDED'); return np.asarray(h) < 0 if np.asarray(h).dtype != bool else ~np.asarray(h)
def _gather(a):
    ix, rays, seed = a; S = _S; n = len(ix); d = _dirs(rays, seed); r = np.random.default_rng(seed + 1).uniform(0, 2 * np.pi, n); N = S['N'][ix]; T, Bt = _frame(N); c, s = np.cos(r)[:, None], np.sin(r)[:, None]; T, Bt = T * c + Bt * s, Bt * c - T * s
    W = (T[:, None] * d[None, :, :1] + Bt[:, None] * d[None, :, 1:2] + N[:, None] * d[None, :, 2:]).reshape(-1, 3); O = np.repeat(S['P'][ix] + N * .015, rays, 0); return _trace(O, W, n, rays, np.repeat(ix, rays))
def _trace(O, W, n, rays, own=None):
    S = _S; h = S['scene'].run(O.astype(np.float32), W.astype(np.float32), output=1); pid = h['primID']; miss = pid < 0; sky = np.where(W[:, 1:2] > 0, 1., .35); ok = np.ones(len(O)); out = np.zeros((len(O), 4)); out[miss, 3] = sky[miss, 0]; q = ~miss; t = S['T'][pid[q]]; u, v = h['u'][q][:, None], h['v'][q][:, None]; back = (h['Ng'][q] * W[q]).sum(1) if 'Ng' in h else None
    R = S['R']; w = 1 - u - v; out[q, :3] = (R[t[:, 0]] * w + R[t[:, 1]] * u + R[t[:, 2]] * v); face = (S['FN'][pid[q]] * W[q]).sum(1) > 0; near = h['tfar'][q] < .6; bad = face & ~S['TWO'][pid[q]]; z = out[q]; z[bad] = 0; out[q] = z; k = ok[q]; k[bad] = 0; ok[q] = k; ok = ok.reshape(n, rays).sum(1); return np.c_[out.reshape(n, rays, 4).sum(1) / np.maximum(ok, 1)[:, None], ok / rays]
def _probe(a): pts, rays, seed = a; r = np.random.default_rng(seed); i = np.arange(rays) + .5; y = 1 - 2 * i / rays; f = i * 2.399963; d = np.c_[np.sqrt(1 - y * y) * np.cos(f), y, np.sqrt(1 - y * y) * np.sin(f)]; return _trace(np.repeat(pts, rays, 0), np.tile(d, (len(pts), 1)), len(pts), rays)
def bake_light(D, T, L, E, light, rays):
    """two rounds of light going from surface to surface. Colours are those of the game's sun and sky"""
    S = _S; S.clear(); el, az = math.radians(light['el']), math.radians(light['az']); S['sun'] = V(math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)); S['P'], S['N'], S['T'] = D[:, :3], D[:, 3:6], T; tris = D[:, :3][T].astype(np.float32); fn = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0]); S['FN'] = fn / (np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12); S['TWO'] = np.isin(L[T[:, 0]], (12, 14)); S['scene'], S['mesh'] = _scene(tris)
    base = {0: .62, 1: .6, 2: .5, 3: .42, 4: .5, 5: .45, 6: .55, 7: .0, 8: .38, 9: .62, 10: .5, 11: .5, 12: .0, 13: .42, 14: .7, 15: .62}; alb = np.array([base[int(l)] for l in range(16)])[L][:, None] * D[:, 8:11] ** 2; g = L == 7; alb[g] = np.array([.13, .20, .05]) * (D[g, 8:11] ** 2 * 1.2); g = L == 12; alb[g] = np.array([.10, .20, .04]) * D[g, 8:11] ** 2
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
def bake_probes(g, light, rays=48):
    with mp.get_context('fork').Pool(os.cpu_count()) as p: o = np.concatenate(p.map(_probe, [(q, rays, i) for i, q in enumerate(np.array_split(g, max(1, len(g) // 8000)))]))
    print('probes', len(g), flush=True); return np.c_[np.sqrt(np.clip(o[:, :3] * 1., 0, 2) / 2), np.clip(o[:, 3] * 1.45, 0, 1)]
