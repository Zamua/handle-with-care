"""People with real surfaces. A model is sculpted from the shapes of modelkit.py, cut down to a light mesh, unwrapped,
and then every texel looks the sculpture up again: colour, relief, polish, wear and dirt are painted there.
The relief is kept in the space of the resting model, so it needs no tangents: the bones turn it with the body.
A painter gets a Point (see below) and gives back dict(alb=, rough=, metal=); a relief function gives height in metres."""
import json, math, os, struct, io, multiprocessing as mp
import numpy as np, numba as nb, fast_simplification, xatlas
from scipy.ndimage import map_coordinates, distance_transform_edt, zoom, gaussian_filter
from scipy.spatial import cKDTree
from scipy import sparse; import scipy.sparse.csgraph
from skimage.measure import marching_cubes
from PIL import Image, ImageDraw, ImageFont
from modelkit import S, V, rgb, smooth, field, euler, ell, cap, box, cyl, torus, turned, plate, half, mirror, bent

# ---- noise that repeats every 1 (64 cells), read from a block
_r = np.random.RandomState(7); _N = zoom(np.pad(_r.rand(48, 48, 48), 3, mode='wrap'), 4, order=3)[12:-12, 12:-12, 12:-12].astype(np.float32); _N = (_N - _N.mean()) / _N.std()
_M = _N.shape[0]
@nb.njit(parallel=False, fastmath=True, cache=True)
def _look(N, P, out):
    M = N.shape[0]
    for i in range(len(P)):
        x, y, z = P[i, 0] * M, P[i, 1] * M, P[i, 2] * M; a, b, c = math.floor(x), math.floor(y), math.floor(z); u, v, w = x - a, y - b, z - c; a, b, c = int(a) % M, int(b) % M, int(c) % M; d, e, f = (a + 1) % M, (b + 1) % M, (c + 1) % M
        out[i] = ((N[a, b, c] * (1 - w) + N[a, b, f] * w) * (1 - v) + (N[a, e, c] * (1 - w) + N[a, e, f] * w) * v) * (1 - u) + ((N[d, b, c] * (1 - w) + N[d, b, f] * w) * (1 - v) + (N[d, e, c] * (1 - w) + N[d, e, f] * w) * v) * u
def noise(P, size, seed=0.):
    """about -2 to 2. size: how big one lump is, in metres"""
    s = P.shape[:-1]; Q = np.ascontiguousarray(P.reshape(-1, 3) / (np.asarray(size, float) * 48) + np.array([.37, .71, .13]) * seed, np.float64); o = np.empty(len(Q), np.float32); _look(_N, Q, o); return o.reshape(s)
def fbm(P, size, n=4, seed=0., gain=.5):
    o = 0; a = 1; t = 0
    for i in range(n): o = o + a * noise(P, np.asarray(size, float) / 2 ** i, seed + i * 1.7); t += a * a; a *= gain
    return o / math.sqrt(t)
ridge = lambda P, size, seed=0., n=3: 1 - np.abs(fbm(P, size, n, seed)) * 1.1      # near 1 along thin winding lines
def cells(P, size, seed=0, jitter=.9):
    """distance to the nearest and to the second nearest point of a jittered grid, and which one it was (0 to 1); in cells"""
    q = P.reshape(-1, 3) / size; lo = np.floor(q.min(0)).astype(int) - 2; hi = np.ceil(q.max(0)).astype(int) + 2; g = np.stack(np.meshgrid(*[np.arange(a, b) for a, b in zip(lo, hi)], indexing='ij'), -1).reshape(-1, 3)
    h = np.abs(np.sin(g @ np.array([[127.1, 269.5, 113.5], [311.7, 183.3, 271.9], [74.7, 246.1, 124.6]]) + seed) * 43758.5453) % 1; d, i = cKDTree(g + .5 + (h - .5) * jitter).query(q, 2); s = P.shape[:-1]; return d[:, 0].reshape(s), d[:, 1].reshape(s), h[i[:, 0], 0].reshape(s)
def mixc(a, b, k): return rgb(a) * (1 - k[..., None]) + rgb(b) * k[..., None]
bell = lambda x, w: np.exp(-(x / w) ** 2)
def seg(P, a, b):
    """distance to the line from a to b, and how far along it"""
    a, b = V(*a), V(*b); d = b - a; t = np.clip((P - a) @ d / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1), t
class Path:
    """a line through points: near(P) gives the distance to it and the length along it"""
    def __init__(s, pts, closed=False, n=24):
        from scipy.interpolate import CubicSpline
        p = np.array(pts, float); p = np.r_[p, p[:1]] if closed else p; t = np.arange(len(p)); c = CubicSpline(t, p, bc_type='periodic' if closed else 'natural'); s.p = c(np.linspace(0, t[-1], n * len(p))); s.l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s.p, axis=0), axis=1))]; s.t = cKDTree(s.p)
    def near(s, P):
        q = P.reshape(-1, 3); d, i = s.t.query(q); j = np.clip(i, 1, len(s.p) - 2); a = s.p[j - 1]; b = s.p[j + 1]; e = b - a; u = np.clip(((q - a) * e).sum(1) / (e * e).sum(1), 0, 1); d = np.linalg.norm(q - a - u[:, None] * e, axis=1); return d.reshape(P.shape[:-1]), (s.l[j - 1] + u * (s.l[j + 1] - s.l[j - 1])).reshape(P.shape[:-1])
def stitches(d, l, gap=.0085, w=.0011, h=.0008):
    """a sewn line: thread that comes up and goes down"""
    u = np.abs(l / gap % 1 - .5) * 2; return h * smooth(w * 1.4, w * .3, d) * smooth(.78, .5, u) - h * .7 * bell(d, w * 2.4)
_F = {}
def text(s, P, c, right, up, size, font='DejaVuSans-Bold', soft=.6):
    """letters on a surface: 1 inside. c: the middle, right and up: directions, size: height of the block in metres"""
    k = (s, font)
    if k not in _F:
        f = None
        for d in ('/usr/share/fonts/truetype/dejavu/', '/usr/share/fonts/', os.environ.get('FONTS', '') + '/'):
            if os.path.exists(d + font + '.ttf'): f = ImageFont.truetype(d + font + '.ttf', 160); break
        f = f or ImageFont.load_default(160); L = s.split('\n'); b = [f.getbbox(q) for q in L]; W = max(q[2] for q in b) + 40; H = 190 * len(L); im = Image.new('L', (W, H)); D = ImageDraw.Draw(im); [D.text(((W - q[2]) / 2, i * 190 + 5), t, 255, font=f) for i, (t, q) in enumerate(zip(L, b))]; _F[k] = gaussian_filter(np.asarray(im, np.float32) / 255, 1.5)
    im = _F[k]; H, W = im.shape; right, up = V(*right), V(*up); right = right / np.linalg.norm(right); up = up / np.linalg.norm(up); q = P - V(*c); k = H / size; return map_coordinates(im, [H / 2 - q @ up * k, W / 2 + q @ right * k], order=1, mode='constant')

class Point: pass
def _grad(f, p, e):
    """gradient, and how the surface bends: above 0 on edges, below 0 in corners (1/m)"""
    c = f(p); g = []; L = -6 * c
    for i in range(3): d = np.zeros(3); d[i] = e; a, b = f(p + d), f(p - d); g.append((a - b) / (2 * e)); L = L + a + b
    g = np.stack(g, -1); return c, g, L / (e * e)

class Cast:
    def __init__(s, name, size=2048): s.name, s.size = name, size; s.bones = []; s.at = {}; s.parts = []; s.extra = {}; s.scale = 1.; s.dirt = 160
    def bone(s, n, p, parent=None): s.at[n] = len(s.bones); s.bones.append((n, s.at[parent] if parent else -1, V(*p))); return s
    def pair(s, n, p, parent=None):
        for q, x in (('L', 1), ('R', -1)): s.bone(n + q, (p[0] * x, p[1], p[2]), parent + q if parent and parent + q in s.at else parent)
    def part(s, name, parts, res=.004, tris=1200, k=.02, disp=None, mat=None, hgt=None, both=False, soft=.03, uv=1., sss=0., sheen=0., coat=0., glow=0., ao=1., weigh=None, solid=True, micro=.0011, agg=4, thick=None, warp=None, dense=None):
        """disp: metres added to the sculpture itself, hgt: fine relief that only the light sees. sss: glows through, sheen: cloth, coat: wet or varnished. uv: more or fewer texels than its size asks for. warp: a place in a pulled-open pose -> the place at rest; the mesh is cut in the open pose, so that lips that touch stay apart. dense: two functions, there and back, that blow up the places which are seen from near: they get more of the triangles"""
        s.parts.append(dict(name=name, parts=parts, res=res, tris=tris, k=k, disp=disp, mat=mat, hgt=hgt, both=both, soft=soft, uv=uv, sss=sss, sheen=sheen, coat=coat, glow=glow, ao=ao, weigh=weigh, solid=solid, micro=micro, agg=agg, thick=thick, warp=warp, dense=dense))
    def F(s, q):
        base = lambda P: field(q['parts'], q['k'], P); d = q['disp']; return (lambda P: base(P) - d(P)) if d else base

def _mesh(a):
    C, i, cut = a; q = C.parts[i]; F0 = C.F(q); wp = q['warp']; F = (lambda P: F0(wp(P))) if wp else F0; r = q['res']; add = [p for p in q['parts'] if p.op == '+']; m = .014
    for _ in range(3):
        lo = np.min([p.lo for p in add], 0) - r * 3 - m; hi = np.max([p.hi for p in add], 0) + r * 3 + m; n = np.ceil((hi - lo) / r).astype(int) + 1; ax = [lo[j] + np.arange(n[j]) * r for j in range(3)]
        G = np.concatenate([F(np.stack(np.meshgrid(ax[0][o:o + 24], ax[1], ax[2], indexing='ij'), -1)).astype(np.float32) for o in range(0, n[0], 24)])
        if G.min() < -r * .35: break
        r *= .55
    v, t, _, _ = marching_cubes(G, 0., spacing=(r,) * 3)
    if np.einsum('ij,ij->i', v[t[:, 0]], np.cross(v[t[:, 1]], v[t[:, 2]])).sum() < 0: t = t[:, ::-1]
    want = max(12, int(q['tris'] * cut))
    if len(t) > want:
        dn = q['dense']; v = dn[0](v.astype(float) + lo) if dn else v; v, t = fast_simplification.simplify(v.astype(np.float32), t.astype(np.int32), target_count=want, agg=q['agg']); v = dn[1](v.astype(float)) - lo if dn else v
    if q['dense']:      # crumbs that hang loose beside it
        E = np.r_[t[:, :2], t[:, 1:]]; l = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(v),) * 2), False)[1]; t = t[np.bincount(l)[l[t[:, 0]]] > 60]
    v = v.astype(float) + lo; e = r * .7
    for _ in range(3): c, g, _l = _grad(F, v, e); v -= np.clip(c / np.maximum((g * g).sum(1), .2), -r, r)[:, None] * g
    e1, e2 = v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]; ok = np.linalg.norm(np.cross(e1, e2), axis=1) > 1e-10; t = t[ok]; u, inv = np.unique(t, return_inverse=True); v = v[u]; t = inv.reshape(t.shape)
    if wp: v = wp(v)
    g = _grad(F0, v, r * (.3 if wp else .8))[1]; N = g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
    if q['dense']:      # a point that happens to sit in a crease must not turn its whole neighbourhood away from the sun: half of the direction comes from the triangles round it
        fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); a = np.zeros_like(v); [np.add.at(a, t[:, j], fn) for j in range(3)]; a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-12; N = N + 1.2 * a; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    # which bones hold it: by distance, then smoothed along the surface
    W = np.zeros((len(v), len(C.bones)))
    if q['weigh']: W = q['weigh'](v, C.at, W)
    else:
        for p in q['parts']:
            if p.bone is None: continue
            d = np.abs(p.f(v)) if p.op == '-' else np.maximum(p.f(v), 0); W[:, C.at[p.bone]] = np.maximum(W[:, C.at[p.bone]], np.exp(-d / (p.soft or q['soft'])))
    W = W / np.maximum(W.max(1, keepdims=True), 1e-30); far = ~(W.max(1) > .5); W[far] = 0; W[far, C.at[next(p.bone for p in q['parts'] if p.bone)]] = 1
    W = np.where(W < .02 * W.max(1, keepdims=True), 0, W) ** 1.6; W /= W.sum(1, keepdims=True) + 1e-12
    if (W.max(1) < .999).any():
        E = np.r_[t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]; A = sparse.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(v),) * 2); A = ((A + A.T) > 0).astype(float); A = sparse.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
        for _ in range(3): W = W * .5 + (A @ W) * .5
    return v, N, t, W

@nb.njit(cache=True)
def _raster(uv, t, S, T, B):
    for k in range(len(t)):
        a, b, c = uv[t[k, 0]], uv[t[k, 1]], uv[t[k, 2]]; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9: continue
        x0, x1 = max(0, int(min(a[0], b[0], c[0]) - 1.5)), min(S - 1, int(max(a[0], b[0], c[0]) + 1.5)); y0, y1 = max(0, int(min(a[1], b[1], c[1]) - 1.5)), min(S - 1, int(max(a[1], b[1], c[1]) + 1.5))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px, py = x + .5, y + .5; w1 = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / d; w2 = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / d; w0 = 1 - w1 - w2; m = min(w0, w1, w2)
                if m > -.0001 or (m > -.35 and T[y, x] < 0 and _near(a, b, c, px, py) < 1.0):
                    T[y, x] = k; B[y, x, 0] = w0; B[y, x, 1] = w1; B[y, x, 2] = w2
@nb.njit(cache=True)
def _near(a, b, c, x, y):
    m = 1e9
    for p, q in ((a, b), (b, c), (c, a)):
        ex, ey = q[0] - p[0], q[1] - p[1]; u = ((x - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey + 1e-12); u = min(1., max(0., u)); m = min(m, (x - p[0] - u * ex) ** 2 + (y - p[1] - u * ey) ** 2)
    return m

def _paint(a):
    C, i, p, n, tx, AO, alo, ar = a; q = C.parts[i]; F = C.F(q); bad = n
    for _ in range(3): c = F(p); p = p - (np.clip(c, -.004, .004))[:, None] * n
    e = max(tx * .8, .0007); _, g, _ = _grad(F, p, e); N = g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9); N = np.where((N * n).sum(1, keepdims=True) < .1, n, N)
    c = Point(); c.p, c.n = p, N; c.cv = _grad(F, p, .004)[2]; look = lambda x: map_coordinates(AO, ((x - alo) / ar).T, order=1, mode='nearest')
    ao = np.ones(len(p)); z = max(1., C.scale)
    for d, w in ((.008 * z, .30), (.018 * z, .30), (.04 * z, .22)): ao -= w * np.clip((d - look(p + N * d)) / d - .12, 0, 1) * 1.1
    c.ao = np.clip(ao, .06, 1) ** q['ao'] if q['ao'] else np.ones(len(p))
    M = N
    if q['hgt']:
        h = q['hgt']; t1 = np.cross(N, np.where(np.abs(N[:, :1]) > .8, V(0, 1, 0), V(1, 0, 0))); t1 /= np.linalg.norm(t1, axis=1, keepdims=True); t2 = np.cross(N, t1); e = max(tx * .6, q['micro'] * .5); H0 = h(p, N); a1 = (h(p + t1 * e, N) - h(p - t1 * e, N)) / (2 * e); a2 = (h(p + t2 * e, N) - h(p - t2 * e, N)) / (2 * e); M = N - t1 * np.clip(a1, -1.6, 1.6)[:, None] - t2 * np.clip(a2, -1.6, 1.6)[:, None]; M /= np.linalg.norm(M, axis=1, keepdims=True); c.h = H0
        c.ao = c.ao * np.clip(1 + H0 * C.dirt, .55, 1.0)
    else: c.h = np.zeros(len(p))
    o = q['mat'](c); al = np.clip(np.broadcast_to(o['alb'], (len(p), 3)), 0, 1); f = lambda k, d: np.clip(np.broadcast_to(np.asarray(o.get(k, d), float), len(p)), 0, 1)
    u = lambda x: np.round(x * 255).astype(np.uint8); return u(al), u(M * .5 + .5), np.stack([u(c.ao * f('ao', 1.)), u(f('rough', .6)), u(f('metal', 0.))], 1)

def _fill(m, T):
    """the empty room between the pieces: a rim of the nearest colour, further out a soft wash, which costs next to nothing in the file"""
    d, e = distance_transform_edt(T < 0, return_indices=True); near = m[e[0], e[1]]; n = len(m); s = Image.fromarray(near).resize((n // 32, n // 32), Image.BOX).resize((n, n), Image.BICUBIC); return np.where((d > 6)[..., None], np.asarray(s), near)
def build(C, out, size=None, cut=1., procs=4, q8=(96, 97, 96)):
    """sculpts, unwraps, paints. out: folder that gets <name>.npz with everything write() needs"""
    size = size or C.size; global _C; ctx = mp.get_context('fork'); import time; t0 = time.time(); globals()['_JOB'] = C
    with ctx.Pool(procs) as P: L = P.map(_mesh_i, [(i, cut) for i in range(len(C.parts))], 1)
    print(C.name, 'meshes', round(time.time() - t0, 1), 's', [(q['name'], len(l[2])) for q, l in zip(C.parts, L)]); at = xatlas.Atlas()
    for q, (v, N, t, W) in zip(C.parts, L): at.add_mesh((v * q['uv']).astype(np.float32), t.astype(np.uint32), N.astype(np.float32))
    co, po = xatlas.ChartOptions(), xatlas.PackOptions(); co.max_cost = 6.; co.normal_seam_weight = 1.; co.max_iterations = 3; po.resolution = size; po.padding = max(2, size // 340); po.bilinear = True; po.create_image = False; at.generate(co, po)
    A = max(at.width, at.height); k = size / A; print('  atlas', at.width, at.height, 'filled', round(float(np.mean(at.utilization)), 2), 'charts', at.chart_count); X = []; o = 0; T = np.full((size, size), -1, np.int32); B = np.zeros((size, size, 3), np.float32); tri = []
    for j, (v, N, t, W) in enumerate(L): vm, ix, uv = at[j]; X.append((v[vm], N[vm], W[vm], uv * np.array([at.width, at.height]) * k, ix.astype(int))); 
    allp, alln, alluv, allt, who = [], [], [], [], []
    for j, (v, N, W, uv, t) in enumerate(X): allp.append(v); alln.append(N); alluv.append(uv); allt.append(t + o); who.append(np.full(len(t), j)); o += len(v)
    allp, alln, alluv, allt, who = [np.concatenate(z) for z in (allp, alln, alluv, allt, who)]; _raster(alluv.astype(float), allt, size, T, B)
    # room round every point, for the shade: distances on a grid
    ar = .007 * C.scale; S_ = [q for q in C.parts if q['solid']]; lo = np.min([p.lo for q in S_ for p in q['parts'] if p.op == '+'], 0) - .06; hi = np.max([p.hi for q in S_ for p in q['parts'] if p.op == '+'], 0) + .06; lo[0] = min(lo[0], -hi[0]); hi[0] = -lo[0]; n = np.ceil((hi - lo) / ar).astype(int) + 1; G = np.full(n, 1., np.float32)
    with ctx.Pool(procs) as P:
        M = np.full(n, 1., np.float32) if any(q['both'] for q in C.parts) else None      # parts made once and shown on both sides also shade the other side
        for j, a0, g in P.imap_unordered(_room, [(i, lo, ar, n) for i, q in enumerate(C.parts) if q['solid']]):
            sl = tuple(slice(a, a + m) for a, m in zip(a0, g.shape)); G[sl] = np.minimum(G[sl], g)
            if C.parts[j]['both']: M[sl] = np.minimum(M[sl], g)
        if M is not None: G = np.minimum(G, M[::-1])
        yy, xx = np.nonzero(T >= 0); tt = T[yy, xx]; w = B[yy, xx]; p = np.einsum('ij,ijk->ik', w, allp[allt[tt]]); nn = np.einsum('ij,ijk->ik', w, alln[allt[tt]]); nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9; pj = who[tt]
        print('  texels', len(yy), round(time.time() - t0, 1), 's'); global _AO; jobs = []
        area = np.linalg.norm(np.cross(allp[allt[:, 1]] - allp[allt[:, 0]], allp[allt[:, 2]] - allp[allt[:, 0]]), axis=1); a_, b_ = alluv[allt[:, 1]] - alluv[allt[:, 0]], alluv[allt[:, 2]] - alluv[allt[:, 0]]; au = np.abs(a_[:, 0] * b_[:, 1] - a_[:, 1] * b_[:, 0])
        for j in range(len(C.parts)):
            ix = np.nonzero(pj == j)[0]; f = who == j; tx = math.sqrt(area[f].sum() / max(au[f].sum(), 1e-9))
            for a in range(0, len(ix), 60000): jobs.append((ix[a:a + 60000], j, tx))
    np.save('/tmp/_ao_%s.npy' % C.name, G)
    im = [np.zeros((size, size, 3), np.uint8) for _ in range(3)]
    with ctx.Pool(procs) as P:
        for ix, r in P.imap_unordered(_paint_i, [(ix, j, p[ix], nn[ix], tx, lo, ar) for ix, j, tx in jobs], 1):
            for m, d in zip(im, r): m[yy[ix], xx[ix]] = d
    im = [_fill(m, T) for m in im]; print('  painted', round(time.time() - t0, 1), 's')
    # the mesh with its mirrored half
    vs, Ns, Ws, us, ms, ts = [], [], [], [], [], []; o = 0; sw = np.arange(len(C.bones))
    for n_, i in C.at.items():
        if n_[-1] in 'LR' and n_[:-1] + 'LR'['LR'.index(n_[-1]) ^ 1] in C.at: sw[i] = C.at[n_[:-1] + 'LR'['LR'.index(n_[-1]) ^ 1]]
    for q, (v, N, W, uv, t) in zip(C.parts, X):
        th = q['thick'](v) if q['thick'] else np.ones(len(v)); m = np.stack([q['sss'] * th, np.full(len(v), q['sheen']), np.full(len(v), q['coat']), np.full(len(v), q['glow'])], 1)
        for sg in ((1, -1) if q['both'] else (1,)):
            f = V(sg, 1, 1); vs.append(v * f); Ns.append(N * f); Ws.append(W if sg > 0 else W[:, sw]); us.append(np.c_[uv / size, np.full(len(v), sg)]); ms.append(m); ts.append((t if sg > 0 else t[:, ::-1]) + o); o += len(v)
    v, N, W, uv, m, t = [np.concatenate(z) for z in (vs, Ns, Ws, us, ms, ts)]; ix = np.argsort(-W, 1)[:, :4]; ix = np.pad(ix, ((0, 0), (0, max(0, 4 - ix.shape[1])))); w = np.take_along_axis(W, ix, 1); w = np.where(w < .02, 0, w); w /= w.sum(1, keepdims=True)
    def webp(a, ql): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=ql, method=4); return np.frombuffer(b.getvalue(), np.uint8)
    os.makedirs(out, exist_ok=True); np.savez(f'{out}/{C.name}.npz', v=v, N=N, uv=uv, m=m, t=t, ix=ix, w=w, bones=json.dumps([[b, int(pp), *[round(float(x), 5) for x in r]] for b, pp, r in C.bones]), extra=json.dumps(C.extra), **{'t' + n_: webp(a, ql) for n_, a, ql in zip('cnm', im, q8)}); Image.fromarray(np.concatenate(im, 1)).resize((size * 3 // 2, size // 2)).save(f'{out}/{C.name}.jpg'); print('  done', len(v), 'vertices', len(t), 'triangles', round(time.time() - t0, 1), 's')
def _mesh_i(a): i, cut = a; return _mesh((_JOB, i, cut))
def _room(a):
    i, lo, ar, n = a; q = _JOB.parts[i]; add = [p for p in q['parts'] if p.op == '+']; a0 = np.maximum(((np.min([p.lo for p in add], 0) - .09 - lo) / ar).astype(int), 0); a1 = np.minimum(((np.max([p.hi for p in add], 0) + .09 - lo) / ar).astype(int) + 1, n); ax = [lo[j] + np.arange(a0[j], a1[j]) * ar for j in range(3)]; F = _JOB.F(q)
    return i, a0, np.concatenate([F(np.stack(np.meshgrid(ax[0][o:o + 16], ax[1], ax[2], indexing='ij'), -1)).astype(np.float32) for o in range(0, len(ax[0]), 16)])
_A = {}
def _paint_i(a):
    ix, j, p, n, tx, lo, ar = a; k = _JOB.name
    if k not in _A: _A[k] = np.load('/tmp/_ao_%s.npy' % k)
    return ix, _paint((_JOB, j, p, n, tx, _A[k], lo, ar))

def write(names, src, path, q8=(80, 80, 74), thin={}, own={}):
    """the finished ones in one file, pictures included"""
    J, B = {}, bytearray()
    def add(a):
        while len(B) % 4: B.append(0)
        o = len(B); B.extend(a.tobytes()); return [o, a.size]
    c8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype(np.uint8)
    import meshoptimizer as mo, meshoptimizer.simplifier as ms, ctypes as ct
    f_, u_, z_ = ct.POINTER(ct.c_float), ct.POINTER(ct.c_uint), ct.c_size_t; ms.lib.meshopt_simplifyWithAttributes.argtypes = [u_, u_, z_, f_, z_, z_, f_, z_, f_, z_, ct.POINTER(ct.c_ubyte), z_, ct.c_float, ct.c_uint, f_]      # the package declares them wrongly
    def fewer(z, k, e=.05):
        """the same corners, fewer triangles between them: for far away and for phones"""
        ix = z['t'].astype(np.uint32).ravel(); out = np.zeros_like(ix); p = z['v'].astype(np.float32); A = np.c_[z['N'], z['uv'][:, :2] * 2].astype(np.float32); n = mo.simplify_with_attributes(out, ix, np.ascontiguousarray(p), np.ascontiguousarray(A), np.array([.25, .25, .25, .05, .05], np.float32), target_index_count=int(len(ix) * k) // 3 * 3, target_error=e, options=0); q = out[:n].copy()
        if k < .1 and n > len(ix) * k * 1.3: n = mo.simplify_sloppy(out, ix, np.ascontiguousarray(p), target_index_count=int(len(ix) * k) // 3 * 3, target_error=.05); q = out[:n].copy() if n > 300 else q      # so far off that nobody sees which bolt went
        return q
    def packed(a, st, enc): r = np.frombuffer(enc, np.uint8); return [add(r)[0], a.size, r.size, st]     # place, numbers, bytes in the file, bytes per corner
    vtx = lambda a: packed(a, a.itemsize * a.shape[1], mo.encode_vertex_buffer(a)); tri = lambda i, n: packed(i, 2, mo.encode_index_buffer(i, vertex_count=n))
    def order(i, n): o = np.zeros_like(i); mo.optimize_vertex_cache(o, i, vertex_count=n); return o
    def pic(b, x):
        """small for the way over the net. Shade, roughness and metal at half size"""
        a = Image.open(io.BytesIO(b.tobytes())).convert('RGB'); a = a.resize((a.width // 2, a.height // 2), Image.BOX) if x == 'm' else a; o = io.BytesIO(); a.save(o, 'WEBP', quality=own.get(k, q8)['cnm'.index(x)], method=6, **(dict(use_sharp_yuv=True) if x == 'c' else {})); return np.frombuffer(o.getvalue(), np.uint8)
    for k in names:
        z = dict(np.load(f'{src}/{k}.npz')); n = len(z['v']); th = thin.get(k, 1); I = [order(q, n) for q in (fewer(z, th) if th < 1 else z['t'].astype(np.uint32).ravel(), fewer(z, .42 * th ** .7), fewer(z, .15), fewer(z, .06, .12))]; mp_ = np.zeros(n, np.uint32); mo.optimize_vertex_fetch_remap(mp_, I[0], vertex_count=n); u = mp_ < n; u[np.concatenate(I)] = True; k0 = int((mp_ < n).sum()); mp_[(mp_ >= n) & u] = np.arange(k0, int(u.sum())); mp_[~u] = np.arange(int(u.sum()), n); inv = np.argsort(mp_)[:int(u.sum())]; n = len(inv); I = [mp_[q].astype(np.uint32) for q in I]      # corners nobody uses stay behind
        for q in ('v', 'N', 'uv', 'm', 'ix', 'w'): z[q] = z[q][inv]
        v = z['v']; lo = v.min(0); e = float((v.max(0) - lo).max()); W = c8(z['w']); W[:, 0] += (255 - W.sum(1, dtype=int)).astype(np.uint8); assert n < 65536
        J[k] = dict(n=n, lo=[round(float(x), 5) for x in lo], e=round(e, 6), bones=json.loads(str(z['bones'])), p=vtx(np.c_[(np.round((v - lo) / e * 16383) * 4).astype(np.uint16), np.zeros(n, np.uint16)]), nn=vtx(np.c_[np.round(z['N'] * 127), z['uv'][:, 2] * 127].astype(np.int8)), uv=vtx((np.round(np.clip(z['uv'][:, :2], 0, 1) * 8191) * 8).astype(np.uint16)), m=vtx(c8(z['m'])), bi=vtx(z['ix'].astype(np.uint8)), bw=vtx(W), i=tri(I[0], n), lod=[tri(q, n) for q in I[1:]], tex={x.upper(): add(pic(z['t' + x], x)) for x in 'cnm'}, rest=1, **json.loads(str(z['extra'])))
        print(k, n, 'vertices', [len(q) // 3 for q in I], 'triangles', round(sum(J[k][q][2] for q in ('p', 'nn', 'uv', 'm', 'bi', 'bw', 'i')) / 1e6 + sum(q[2] for q in J[k]['lod']) / 1e6, 2), 'MB body, pictures', [round(x[1] / 1e6, 2) for x in J[k]['tex'].values()])
    h = json.dumps(J, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(path, 'wb').write(struct.pack('<I', len(h)) + h + bytes(B)); print(path, round((len(B) + len(h)) / 1e6, 2), 'MB')
