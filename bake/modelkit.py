"""Sculpting kit: a model is a set of shells, each a signed distance field made of simple shapes, turned into a mesh.
Metres, +y up, +z ahead, +x to the model's left. Every shape can belong to a bone; skin weights follow from the distances."""
import json, math, struct, os
import numpy as np
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes
import fast_simplification

V = lambda *a: np.array(a, float)
def rgb(h):
    if not isinstance(h, str): return np.array(h, float)
    return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def euler(x=0, y=0, z=0):
    x, y, z = np.radians([x, y, z]); cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ---- shapes: (field, low corner, high corner)
def _turned(c, half, rot):
    R = euler(*rot) if rot is not None else np.eye(3); e = np.abs(R) @ np.asarray(half, float)
    return R, c - e, c + e
def ell(c, r, rot=None):
    c, r = V(*c), np.broadcast_to(np.asarray(r, float), 3); R, lo, hi = _turned(c, r, rot)
    def f(P):
        q = (P - c) @ R; k = np.linalg.norm(q / r, axis=-1); g = np.linalg.norm(q / (r * r), axis=-1)
        return np.where(k < 1e-6, -r.min(), k * (k - 1) / np.maximum(g, 1e-9))
    return f, lo, hi
def cap(a, b, r1, r2=None):
    a, b = V(*a), V(*b); r2 = r1 if r2 is None else r2; d = b - a; L = d @ d + 1e-12; m = max(r1, r2)
    def f(P):
        t = np.clip((P - a) @ d / L, 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (r1 + (r2 - r1) * t)
    return f, np.minimum(a, b) - m, np.maximum(a, b) + m
def box(c, h, r=.01, rot=None):
    c, h = V(*c), V(*h); R, lo, hi = _turned(c, h, rot)
    def f(P):
        q = np.abs((P - c) @ R) - h + r; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
    return f, lo, hi
def cyl(a, b, r1, r2=None, r=.008):
    """a (tapered) cylinder with rounded edges"""
    a, b = V(*a), V(*b); r2 = r1 if r2 is None else r2; d = b - a; L = np.linalg.norm(d); d = d / L; m = max(r1, r2); sl = math.cos(math.atan2(abs(r1 - r2), L))
    def f(P):
        q = P - a; y = q @ d; rad = np.linalg.norm(q - y[..., None] * d, axis=-1); t = np.clip(y / L, 0, 1)
        dx = (rad - (r1 + (r2 - r1) * t)) * sl + r; dy = np.abs(y - L / 2) - L / 2 + r
        return np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - r
    return f, np.minimum(a, b) - m, np.maximum(a, b) + m
def torus(c, ax, R, r, flat=1.):
    c, ax = V(*c), V(*ax); ax = ax / np.linalg.norm(ax)
    def f(P):
        q = P - c; u = q @ ax; return np.hypot(u / flat, np.linalg.norm(q - u[..., None] * ax, axis=-1) - R) * min(1, flat) - r
    return f, c - R - r * max(1, flat), c + R + r * max(1, flat)
def turned(c, prof, ax=(0, 1, 0)):
    """something from a lathe: prof is a closed outline of (radius, height), the axis itself may be left out"""
    c, ax = V(*c), V(*ax); ax = ax / np.linalg.norm(ax); p = np.array(prof, float); n = len(p); m = np.abs(p).max() * 1.45
    def f(P):
        q = P - c; y = q @ ax; x = np.linalg.norm(q - y[..., None] * ax, axis=-1); d = np.full(x.shape, 1e9); s = np.ones(x.shape)
        for i in range(n):
            a, b = p[i], p[(i + 1) % n]; e = b - a; wx, wy = x - a[0], y - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e + 1e-12), 0, 1)
            if not (a[0] < 1e-6 and b[0] < 1e-6): d = np.minimum(d, (wx - e[0] * t) ** 2 + (wy - e[1] * t) ** 2)
            c1 = y >= a[1]; c2 = y < b[1]; c3 = e[0] * wy > e[1] * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        return s * np.sqrt(d)
    return f, c - m, c + m
def plate(c, pts, h, r=.006, rot=None):
    """a flat piece cut along pts (x, y), h thick in both directions of z"""
    c = V(*c); p = np.array(pts, float); n = len(p); R, lo, hi = _turned(c, (np.abs(p[:, 0]).max(), np.abs(p[:, 1]).max(), h), rot)
    def f(P):
        q = (P - c) @ R; x, y = q[..., 0], q[..., 1]; d = np.full(x.shape, 1e9); s = np.ones(x.shape)
        for i in range(n):
            a, b = p[i], p[(i + 1) % n]; e = b - a; wx, wy = x - a[0], y - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e + 1e-12), 0, 1)
            d = np.minimum(d, (wx - e[0] * t) ** 2 + (wy - e[1] * t) ** 2); c1 = y >= a[1]; c2 = y < b[1]; c3 = e[0] * wy > e[1] * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        u = s * np.sqrt(d) + r; w = np.abs(q[..., 2]) - h + r
        return np.hypot(np.maximum(u, 0), np.maximum(w, 0)) + np.minimum(np.maximum(u, w), 0) - r
    return f, lo, hi
def half(c, n, far=2.):
    """everything on the side n points to"""
    c, n = V(*c), V(*n); n = n / np.linalg.norm(n); return (lambda P: -((P - c) @ n)), c - far, c + far
def mirror(shape):
    f, lo, hi = shape; M = V(-1, 1, 1); a, b = lo * M, hi * M; return (lambda P: f(P * M)), np.minimum(a, b), np.maximum(a, b)
def bent(shape, g):
    """the same shape, looked up at other places: g moves the points"""
    f, lo, hi = shape; return (lambda P: f(g(P))), lo - .05, hi + .05

class S:
    """a shape in a shell. op '+' adds, '-' cuts, k: how softly"""
    def __init__(s, shape, col=None, bone=None, k=None, op='+', soft=None): s.f, s.lo, s.hi = shape; s.col, s.bone, s.k, s.op, s.soft = col, bone, k, op, soft
    def flip(s):
        f, lo, hi = mirror((s.f, s.lo, s.hi)); b = s.bone; b = b[:-1] + {'L': 'R', 'R': 'L'}[b[-1]] if b and b[-1] in 'LR' else b
        return S((f, lo, hi), s.col, b, s.k, s.op, s.soft)

def field(parts, k, P):
    F = np.full(P.shape[:-1], 1e3)
    for s in parts:
        kk = max(k if s.k is None else s.k, 1e-5); d = s.f(P)
        if s.op == '&': F = np.maximum(F, d); continue
        if s.op == '-': h = np.clip(.5 - .5 * (F + d) / kk, 0, 1); F = F * (1 - h) - d * h + kk * h * (1 - h)
        else: h = np.clip(.5 + .5 * (F - d) / kk, 0, 1); F = F * (1 - h) + d * h - kk * h * (1 - h)
    return F

class Model:
    def __init__(s, name): s.name = name; s.bones = []; s.at = {}; s.shells = []; s.out = []; s.extra = {}; s.cut = 1.
    def bone(s, n, p, parent=None): s.at[n] = len(s.bones); s.bones.append((n, s.at[parent] if parent else -1, V(*p))); return s
    def pair(s, n, p, parent=None):
        """a bone on each side"""
        for q, x in (('L', 1), ('R', -1)): s.bone(n + q, (p[0] * x, p[1], p[2]), parent + q if parent and parent + q in s.at else parent)
    def __getstate__(s): d = dict(s.__dict__); d['shells'] = []; return d
    def shell(s, parts, res=.012, tris=800, k=.02, rough=.6, metal=0., glow=0., paint=None, soft=.03, edge=.006, both=False, agg=4, ao=1.):
        s.shells.append(dict(parts=parts, res=res, tris=tris, k=k, rough=rough, metal=metal, glow=glow, paint=paint, soft=soft, edge=edge, agg=agg, ao=ao))
        if both: s.shells.append(dict(s.shells[-1], parts=[p.flip() for p in parts], paint=(lambda v, N, C, g=paint: g(v * V(-1, 1, 1), N * V(-1, 1, 1), C)) if paint else None))
    def bricks(s, L, r=.012, bone='root', rough=.6, metal=0., glow=0., n=1):
        """boxes with cut edges, 44 triangles each: (middle, half size, colour[, turn]); n cells along every edge catch the soft shadows"""
        for q in L:
            c, h, col = V(*q[0]), V(*q[1]), q[2]; shape = box(c, h, r, q[3] if len(q) > 3 else None); R, _, _ = _turned(c, h, q[3] if len(q) > 3 else None); r_ = min(r, h.min() * .6); X, NN, T = [], [], []
            for ax in range(3):
                for sg in (-1, 1):
                    a, b = (ax + 1) % 3, (ax + 2) % 3; m = [n if h[i] > 4 * r else 1 for i in (a, b)]; g = [np.linspace(-1, 1, k + 1) for k in m]; o = len(X)
                    for u in g[0]:
                        for w in g[1]: p = np.zeros(3); p[ax] = sg * h[ax]; p[a] = u * (h[a] - r_); p[b] = w * (h[b] - r_); X.append(p); k = np.zeros(3); k[ax] = sg; NN.append(k)
                    for i in range(m[0]):
                        for j in range(m[1]): e = o + i * (m[1] + 1) + j; f = [[e, e + m[1] + 1, e + m[1] + 2], [e, e + m[1] + 2, e + 1]]; T += f if sg > 0 else [z[::-1] for z in f]
            def face(P, nn): o = len(X); X.extend(P); NN.extend([nn / np.linalg.norm(nn)] * len(P)); f = [[o, o + i, o + i + 1] for i in range(1, len(P) - 1)]; k = np.cross(P[1] - P[0], P[2] - P[0]) @ nn; T.extend(f if k > 0 else [z[::-1] for z in f])
            for ax in range(3):      # the cut edges, and the corners
                a, b = (ax + 1) % 3, (ax + 2) % 3
                for sa in (-1, 1):
                    for sb in (-1, 1):
                        def P(e, k): p = np.zeros(3); p[ax] = e * (h[ax] - r_); p[a] = sa * (h[a] - (r_ if k else 0)); p[b] = sb * (h[b] - (0 if k else r_)); return p
                        nn = np.zeros(3); nn[a] = sa; nn[b] = sb; face([P(-1, 0), P(1, 0), P(1, 1), P(-1, 1)], nn)
            for sx in (-1, 1):
                for sy in (-1, 1):
                    for sz in (-1, 1): d = V(sx, sy, sz); face([d * (h - r_ * (1 - np.eye(3)[i])) for i in range(3)], d)
            s.shells.append(dict(parts=[S(shape, col, bone)], k=.001, rough=rough, metal=metal, glow=glow, ao=1., soft=.03, mesh=(c + np.array(X) @ R.T, np.array(NN) @ R.T, np.array(T)))); s.shells[-1]['paint'] = None
        return s
    def bake(s, ares=.022, reach=(.03, .08, .2), dark=(.35, .33, .30), floor=None):
        solid = [q for q in s.shells if q['ao']] or s.shells; adds = [p for q in solid for p in q['parts'] if p.op == '+']
        lo = np.min([p.lo for p in adds], 0) - .1; hi = np.max([p.hi for p in adds], 0) + .1; n = np.ceil((hi - lo) / ares).astype(int) + 1
        G = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * ares for i in range(3)], indexing='ij'), -1); A = np.min([field(q['parts'], q['k'], G) for q in solid], 0)
        if floor is not None: A = np.minimum(A, G[..., 1] - floor)
        look = lambda p: map_coordinates(A, ((p - lo) / ares).T, order=1, mode='nearest')
        for q in s.shells:
            if 'mesh' in q:
                v, N, t = q['mesh']; W = np.zeros((len(v), len(s.bones))); W[:, s.at[q['parts'][0].bone]] = 1; ao = 1 - sum(w * np.clip((d - look(v + N * d)) / d, 0, 1.1) for d, w in zip(reach, dark)); s.put(v, N, np.tile(rgb(q['parts'][0].col), (len(v), 1)), q['rough'], q['metal'], q['glow'], np.clip(ao, .1, 1), W, t); continue
            P, r = q['parts'], q['res']; add = [p for p in P if p.op == '+']
            for _ in range(3):      # thin pieces fall between the samples: look closer
                a = np.min([p.lo for p in add], 0) - r * 3; e = np.max([p.hi for p in add], 0) + r * 3; m = np.ceil((e - a) / r).astype(int) + 1
                F = field(P, q['k'], np.stack(np.meshgrid(*[a[i] + np.arange(m[i]) * r for i in range(3)], indexing='ij'), -1))
                if F.min() < -r * .35: break
                r *= .55
            v, t, _, _ = marching_cubes(F, 0., spacing=(r,) * 3)
            if np.einsum('ij,ij->i', v[t[:, 0]], np.cross(v[t[:, 1]], v[t[:, 2]])).sum() < 0: t = t[:, ::-1]
            q['tris'] = max(12, int(q['tris'] * s.cut))
            if len(t) > q['tris']: v, t = fast_simplification.simplify(v.astype(np.float32), t.astype(np.int32), target_count=q['tris'], agg=q['agg'])
            v = v.astype(float) + a; N = np.stack([field(P, q['k'], v + d) - field(P, q['k'], v - d) for d in np.eye(3) * r * .6], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
            C = np.zeros((len(v), 3)); cw = np.zeros(len(v)); W = np.zeros((len(v), len(s.bones)))
            for p in P:
                d = np.abs(p.f(v)) if p.op == '-' else np.maximum(p.f(v), 0)
                if p.col is not None: g = np.exp(-d / q['edge']); C += g[:, None] * rgb(p.col); cw += g
                if p.bone is not None: W[:, s.at[p.bone]] = np.maximum(W[:, s.at[p.bone]], np.exp(-d / (p.soft or q['soft'])))
            C /= np.maximum(cw, 1e-12)[:, None]; g = np.full(len(v), float(q['glow'])); ro = np.full(len(v), float(q['rough'])); me = np.full(len(v), float(q['metal']))
            if q['paint']:
                C = q['paint'](v, N, C)
                if isinstance(C, tuple): C, extra = C; g = extra.get('glow', g); ro = extra.get('rough', ro); me = extra.get('metal', me)
            ao = 1 - sum(w * np.clip((d - look(v + N * d)) / d, 0, 1.1) for d, w in zip(reach, dark)) * q['ao']; s.put(v, N, C, ro, me, g, np.clip(ao, .1, 1), W, t)
        return s
    def put(s, v, N, C, ro, me, gl, ao, W, t):
        W = np.where(W < .02 * W.max(1, keepdims=True), 0, W) ** 1.6; ix = np.argsort(-W, 1)[:, :4]
        if ix.shape[1] < 4: ix = np.pad(ix, ((0, 0), (0, 4 - ix.shape[1])))
        w = np.take_along_axis(W, ix, 1); w[:, W.shape[1]:] = 0; w /= w.sum(1, keepdims=True) + 1e-12
        s.out.append((v, N, np.c_[C, np.broadcast_to(ro, len(v)), np.broadcast_to(me, len(v)), np.broadcast_to(gl, len(v)), np.broadcast_to(ao, len(v))], ix, w, t))
    def tube(s, pts, r, col, bone, seg=8, rough=.6, metal=0., glow=0., ao=.9):
        """a bent pipe or cable; bone may be a list, one for every point"""
        p = np.array(pts, float); m = len(p); d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); u = np.cross(d, V(.13, .11, .98)); u /= np.linalg.norm(u, axis=1, keepdims=True); w = np.cross(d, u)
        a = np.linspace(0, 2 * np.pi, seg, endpoint=False); r = np.broadcast_to(r, (m,)); N = (u[:, None] * np.cos(a)[:, None] + w[:, None] * np.sin(a)[:, None]).reshape(-1, 3); X = np.repeat(p, seg, 0) + N * np.repeat(r, seg)[:, None]
        i, j = [x.ravel() for x in np.meshgrid(np.arange(m - 1), np.arange(seg), indexing='ij')]; q = (j + 1) % seg; t = np.r_[np.c_[i * seg + j, i * seg + q, (i + 1) * seg + q], np.c_[i * seg + j, (i + 1) * seg + q, (i + 1) * seg + j]]
        W = np.zeros((len(X), len(s.bones)))
        for k, b in enumerate(bone if isinstance(bone, list) else [bone] * m): W[k * seg:(k + 1) * seg, s.at[b]] = 1
        s.put(X, N, np.tile(rgb(col), (len(X), 1)), rough, metal, glow, ao, W, t); return s

def write(models, path):
    """all models in one file: header (json) and arrays"""
    J, B = {}, bytearray()
    def add(a):
        while len(B) % 4: B.append(0)
        o = len(B); B.extend(a.tobytes()); return [o, a.size]
    for m in models:
        n = 0; T = []
        for q in m.out: T.append(q[5] + n); n += len(q[0])
        v, N, M, ix, w = [np.concatenate([q[i] for q in m.out]) for i in range(5)]; T = np.concatenate(T); lo, hi = v.min(0), v.max(0); e = float((hi - lo).max())
        c8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype(np.uint8); W8 = c8(w); W8[:, 0] += 255 - W8.sum(1, dtype=int).astype(np.uint8)
        J[m.name] = dict(n=n, lo=[round(float(x), 5) for x in lo], e=round(e, 6), bones=[[b, p, *[round(float(x), 5) for x in q]] for b, p, q in m.bones], p=add(np.c_[np.round((v - lo) / e * 65535).astype(np.uint16), np.zeros(n, np.uint16)]), nn=add(np.c_[np.round(N * 127).astype(np.int8), np.zeros(n, np.int8)]),
            c=add(np.c_[c8(M[:, :3]), c8(M[:, 3])]), m=add(np.c_[c8(M[:, 4]), c8(M[:, 5]), c8(M[:, 6]), np.zeros(n, np.uint8)]), bi=add(ix.astype(np.uint8)), bw=add(W8), i=add(T.astype(np.uint16).ravel()), **m.extra)
        assert n < 65536; print(f'{m.name}: {n} vertices, {len(T)} triangles, {len(m.bones)} bones')
    h = json.dumps(J, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    open(path, 'wb').write(struct.pack('<I', len(h)) + h + bytes(B)); print(path, round((len(B) + len(h)) / 1e6, 2), 'MB')
