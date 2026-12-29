"""python3 dev/tilly-rise.py frames.json out.jpg [columns]: a sketch of the frames of dev/tilly-rise.mjs, with a body made of rings along her bones (no model needed), sea, falls and drops with true depth. W, H: size of one picture"""
import sys, json, math, os, numpy as np, numba as nb
from PIL import Image, ImageDraw
J = json.load(open(sys.argv[1])); C = int(sys.argv[3]) if len(sys.argv) > 3 else 4; W, H = int(os.environ.get('W', 480)), int(os.environ.get('H', 270))
SP = [('tail3', -190), ('tail2', -165), ('tail1', -138), ('tail0', -110), ('hip', -80), ('s1', -52), ('s2', -24), ('chest', 6), ('neck0', 34), ('neck1', 50), ('neck2', 66), ('head', 82)]
R = np.array([(-190, 5, 4, 4), (-165, 9, 8, 8), (-138, 15, 12, 13), (-110, 23, 17, 19), (-80, 31, 22, 25), (-52, 37, 25, 29), (-24, 42, 27, 31), (6, 45, 27, 30), (24, 38, 25, 26), (34, 27, 21, 21), (50, 21, 18, 18), (66, 20, 17, 17), (82, 22, 18, 17), (96, 24, 19, 17), (108, 23, 16, 16.5), (118, 18, 13, 15), (124, 11, 10, 12), (126, 5, 6, 8)], float)
def mesh():      # corners, triangles, colours, two bones and how much of the second
    V, T, K, B = [], [], [], []; N = 28; zs = np.arange(-190, 126.1, 4); names = [n for n, _ in SP]; bz = np.array([z for _, z in SP], float)
    def ring(i0, n): [T.extend([(i0 + j, i0 + N + j, i0 + (j + 1) % N), (i0 + (j + 1) % N, i0 + N + j, i0 + N + (j + 1) % N)]) for j in range(N)]
    for i, z in enumerate(zs):
        w, u, d = [np.interp(z, R[:, 0], R[:, k]) for k in (1, 2, 3)]; b = int(np.clip(np.searchsorted(bz, z) - 1, 0, len(bz) - 1)); c = min(b + 1, len(bz) - 1); f = 0 if b == c else (z - bz[b]) / (bz[c] - bz[b])
        for j in range(N): a = 2 * math.pi * j / N; s, q = math.sin(a), math.cos(a); V.append((s * w, q * (u if q > 0 else d), z)); K.append((.80, .76, .62) if q < -.35 and int(j) % 2 else (.70, .66, .53) if q < -.35 else (.27, .47, .45)); B.append((names[b], names[c], f))
        if i < len(zs) - 1: ring(i * N, N)
    for s, t in ((1, 'L'), (-1, 'R')):
        for bone, x0, L, r0, r1, rz in (('armA', 44, 54, 15, 11, 1), ('armB', 98, 52, 11, 9, 1), ('hand', 150, 20, 5, 4, 3.6), ('finA', 168, 14, 4, 3, 4.2), ('finB', 180, 10, 3, 2, 5)):
            i0 = len(V); n = 6
            for i in range(n):
                k = i / (n - 1); r = r0 + (r1 - r0) * k
                for j in range(N): a = 2 * math.pi * j / N * s; V.append((s * (x0 + L * k), math.cos(a) * r, 16 + math.sin(a) * r * rz)); K.append((.24, .44, .43)); B.append((bone + t, bone + t, 0))
                if i < n - 1: ring(i0 + i * N, N)
    return np.array(V), np.array(T), np.array(K), B
REST = {n: (0, 0, z) for n, z in SP}; REST.update({k + t: (s * x, y, z) for t, s in (('L', 1), ('R', -1)) for k, x, y, z in (('armA', 44, -2, 16), ('armB', 98, -2, 16), ('hand', 150, -2, 16), ('finA', 168, -2, 16), ('finB', 180, -2, 16))})
V0, T0, K0, B0 = mesh(); BN = list(REST); BI = np.array([[BN.index(a), BN.index(b)] for a, b, _ in B0]); BF = np.array([f for *_, f in B0])[:, None]; R0 = np.array([REST[n] for n in BN], float)
def ball(c, r, col, n=10): V, T = [], []; [V.append((c[0] + r * math.sin(a) * math.sin(b), c[1] + r * math.cos(a), c[2] + r * math.sin(a) * math.cos(b))) for a in np.linspace(0, math.pi, n) for b in np.linspace(0, 2 * math.pi, 2 * n, endpoint=False)]; [T.extend([(i * 2 * n + j, (i + 1) * 2 * n + j, i * 2 * n + (j + 1) % (2 * n)), (i * 2 * n + (j + 1) % (2 * n), (i + 1) * 2 * n + j, (i + 1) * 2 * n + (j + 1) % (2 * n))]) for i in range(n - 1) for j in range(2 * n)]; return np.array(V), np.array(T), np.tile(col, (len(V), 1))
@nb.njit(cache=True)
def ras(P, T, K, L, img, dep, both):
    H, W = dep.shape
    for k in range(len(T)):
        a, b, c = P[T[k, 0]], P[T[k, 1]], P[T[k, 2]]
        if a[2] < .4 or b[2] < .4 or c[2] < .4: continue
        A = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(A) < 1e-9: continue
        for y in range(max(0, math.ceil(min(a[1], b[1], c[1]))), min(H - 1, math.floor(max(a[1], b[1], c[1]))) + 1):
            for x in range(max(0, math.ceil(min(a[0], b[0], c[0]))), min(W - 1, math.floor(max(a[0], b[0], c[0]))) + 1):
                u = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / A; v = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / A; t = 1 - u - v
                if u < 0 or v < 0 or t < 0: continue
                q = u / a[2] + v / b[2] + t / c[2]
                if q > dep[y, x]:
                    dep[y, x] = q
                    for i in range(3): img[y, x, i] = K[T[k, 0], i] * L[k]
@nb.njit(cache=True)
def blot(P, r, al, img, dep):
    H, W = dep.shape
    for k in range(len(P)):
        x, y, z = P[k]
        if z < 1.5: continue
        R = max(.6, r[k] / z); q = 1 / z
        if R > 90: continue
        for j in range(max(0, int(y - R)), min(H - 1, int(y + R) + 1) + 1):
            for i in range(max(0, int(x - R)), min(W - 1, int(x + R) + 1) + 1):
                d = ((i - x) ** 2 + (j - y) ** 2) / (R * R)
                if d < 1 and q > dep[j, i] * .985:
                    a = al[k] * (1 - d)
                    for c in range(3): img[j, i, c] += ((.93, .96, .97)[c] - img[j, i, c]) * a
def shot(f):
    A = np.array([f['M'][n] for n in BN]).reshape(-1, 4, 4); X = A[:, :3, :3].transpose(0, 2, 1); o = A[:, 3, :3]; P = [np.einsum('vij,vj->vi', X[BI[:, k]], V0 - R0[BI[:, k]]) + o[BI[:, k]] for k in (0, 1)]; V = P[0] * (1 - BF) + P[1] * BF; parts = [(V, T0, K0)]
    h = np.array(f['M']['head']).reshape(4, 4); put = lambda V, m: V @ m[:3, :3] + m[3, :3]
    for s in (1, -1):
        parts += [(lambda b: (put(b[0], h), b[1], b[2]))(ball((s * 4, 11, 39.6), 1.9, (.03, .05, .06))), (lambda b: (put(b[0], h), b[1], b[2]))(ball((s * 18, 12, 22), 6.4, (.95, .70, .22) if f['lid'] > .3 else (.33, .36, .42)))]
        parts += [(lambda b: (put(b[0], h), b[1], b[2]))(ball((s * 20.5, 12, 27.2), 2.2, (.02, .02, .03)))] if f['lid'] > .3 else []
    for i, m in enumerate(f['isle']): b = ball((0, 0, 0), 1, (.50, .58, .28)); parts.append((put(b[0] * np.array([23, 9 if i == 1 else 7, 19]), np.array(m).reshape(4, 4)), b[1], b[2])); b = ball((0, 0, 0), 1, (.45, .42, .38)); parts.append((put(b[0] * np.array([7, 15, 6]) + (9, 3, -7), np.array(m).reshape(4, 4)), b[1], b[2]))
    if f['hob']: b = ball(np.array(f['hob']) + (0, .9, 0), .55, (.9, .42, .16)); parts.append(b); b = ball((0, 0, 0), 1, (.3, .25, .3)); parts.append((b[0] * (.7, .12, .7) + f['hob'], b[1], b[2]))
    eye, fw, up = [np.array(f[k], float) for k in ('eye', 'look', 'up')]; rt = np.cross(fw, up); fl = H / 2 / math.tan(math.radians(f['fov']) / 2)
    def pr(P): q = np.asarray(P, float) - eye; d = q @ fw; s = np.where(np.abs(d) < .01, .01, d); return np.stack([W / 2 + q @ rt / s * fl, H / 2 - q @ up / s * fl, d], 1)
    yy, xx = np.mgrid[0:H, 0:W]; D = fw + rt * ((xx - W / 2) / fl)[..., None] + up * ((H / 2 - yy) / fl)[..., None]; hh = D[..., 1] / np.linalg.norm(D, axis=-1); img = np.array([.72, .72, .70]) + (np.array([.38, .50, .62]) - .72) * np.clip(hh * 1.6, 0, 1)[..., None]; dep = np.zeros((H, W)); sun = np.array([.4, .7, -.3]); sun /= np.linalg.norm(sun)
    for V, T, K in parts: e = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); n = e / (np.linalg.norm(e, axis=1, keepdims=True) + 1e-9); n *= np.sign((n * (eye - V[T[:, 0]])).sum(1, keepdims=True)); d = np.linalg.norm(V[T[:, 0]] - eye, axis=1); ras(pr(V), T, np.asarray(K, float), .45 + .65 * np.clip(n @ sun, 0, 1) + .12 * n[:, 1], img, dep, 1)
    if f.get('tag'):
        V = np.array(f['tag']).reshape(-1, 3); Q = np.array(f['quads']); T = np.concatenate([Q[:, [0, 1, 2]], Q[:, [2, 1, 3]]]); r = np.array(f['uv']).reshape(-1, 2); K = np.tile((.12, .56, .61), (len(V), 1)); K[np.abs(r[:, 1]) > 1.2] = (.05, .1, .2); K[(np.abs(r[:, 0]) < 3.4) & (np.abs(r[:, 1]) < .55)] = (1, .85, .4); ras(pr(V), T, K, np.ones(len(T)), img, dep, 1)
    t = np.where(D[..., 1] < -1e-4, -eye[1] / np.minimum(D[..., 1], -1e-4), 1e9); hit = (t < 1e8) & (1 / t > dep); q = eye + D * t[..., None]; dk = np.clip(1 / np.maximum(dep, 1e-9) - t, 0, 1e3); wv = .02 * np.sin(q[..., 0] * .6 + np.sin(q[..., 2] * .3)) * np.exp(-t / 120); sea = np.array([.10, .27, .33]) + wv[..., None] + (np.array([.6, .64, .65]) - .2) * np.exp(-t / 40)[..., None] * 0 + (np.array([.62, .65, .65]) - np.array([.10, .27, .33])) * (1 - np.exp(-t / 420))[..., None]; k = np.exp(-dk / 10)[..., None] * (dep > 0)[..., None]; img = np.where(hit[..., None], img * k * .6 + sea * (1 - k * .6), img); foam = hit & (dk < 2.5) & (dep > 0); img[foam] = .85; dep = np.where(hit, 1 / t, dep)
    if f['wat']: w = np.array(f['wat']); blot(pr(w[:, :3]), np.full(len(w), 1.7 * fl), .10 + .5 * w[:, 3], img, dep)
    if f['fly']: w = np.array(f['fly']); blot(pr(w[:, :3]), w[:, 3] * fl, np.clip(w[:, 5] * .55, 0, 1), img, dep)
    return Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
C = min(C, len(J)); S = Image.new('RGB', (W * C, H * math.ceil(len(J) / C)))
for i, f in enumerate(J): p = shot(f); ImageDraw.Draw(p).text((6, 4), f['name'], fill=(0, 0, 0)); S.paste(p, (i % C * W, i // C * H))
S.save(sys.argv[2], quality=86); print(sys.argv[2], len(J))
