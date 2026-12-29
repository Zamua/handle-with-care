"""python3 dev/tilly-draw.py frames.json out.jpg|out.mp4 [columns] [fps]: draws Big Tilly as a sketch, with her true pictures, light, sea and depth, without a page and without a graphics chip.
frames.json: [{ t, eye, look, fov, sea (height or null), bones: [12 numbers each, world matrix by columns] | null for the resting pose, isles: [[12 numbers]...], dots: [[x, y, z, r, '#colour']] , glow: [three numbers] }]"""
import sys, json, io, math, os, subprocess, numpy as np, numba as nb
from PIL import Image, ImageDraw
J = json.load(open(sys.argv[1])); out = sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3; fps = int(sys.argv[4]) if len(sys.argv) > 4 else 12; W, H = int(os.environ.get('W', 640)), int(os.environ.get('H', 360))
MD = []
for m_ in ('tilly', 'tillyhead'):
    if not os.path.exists(f'out/{m_}.npz'): continue
    z = dict(np.load(f'out/{m_}.npz')); B = json.loads(str(z['bones'])); im = lambda k: np.asarray(Image.open(io.BytesIO(z[k].tobytes())).convert('RGB'), np.float32) / 255; MD.append(dict(R0=np.array([b[2:5] for b in B], float), TC=im('tc'), TN=im('tn') * 2 - 1, TM=im('tm'), v=z['v'], N=z['N'], uv=z['uv'], t=z['t'].astype(int), ix=z['ix'], w=z['w']))
SUN = np.array([.55, .42, .30]); SUN = SUN / np.linalg.norm(SUN); hx = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
isl = np.load('out/isles.npz', allow_pickle=True) if os.path.exists('out/isles.npz') else None
@nb.njit(fastmath=True, cache=True, parallel=False)
def ras(P, T, dep, idx, bc, k0):
    H, W = dep.shape
    for k in range(len(T)):
        a, b, c = P[T[k, 0]], P[T[k, 1]], P[T[k, 2]]
        if a[2] < .5 or b[2] < .5 or c[2] < .5: continue
        A = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if A >= 0: continue
        x0, x1 = max(0, math.ceil(min(a[0], b[0], c[0]))), min(W - 1, math.floor(max(a[0], b[0], c[0]))); y0, y1 = max(0, math.ceil(min(a[1], b[1], c[1]))), min(H - 1, math.floor(max(a[1], b[1], c[1])))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                u = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / A; v = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / A; t = 1 - u - v
                if u < 0 or v < 0 or t < 0: continue
                q = u / a[2] + v / b[2] + t / c[2]
                if q > dep[y, x]: dep[y, x] = q; idx[y, x] = k0 + k; bc[y, x, 0] = u / a[2] / q; bc[y, x, 1] = v / b[2] / q; bc[y, x, 2] = t / c[2] / q
def shot(f):
    eye, look = np.array(f['eye'], float), np.array(f['look'], float); fw = look - eye; fw /= np.linalg.norm(fw); rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, fw); fl = H / 2 / math.tan(math.radians(f.get('fov', 50)) / 2)
    def pr(P): q = P - eye; d = q @ fw; s = np.where(np.abs(d) < .01, .01, d); return np.stack([W / 2 + q @ rt / s * fl, H / 2 - q @ up / s * fl, d], 1)
    dep = np.zeros((H, W)); idx = np.full((H, W), -1, np.int64); bc = np.zeros((H, W, 3)); BO = []; n0 = 0
    for q in ([] if f.get('nobody') else MD):
        R0 = q['R0']; M = np.array([np.c_[np.eye(3), r] for r in R0]) if not f.get('bones') else np.array(f['bones'], float).reshape(-1, 4, 3).transpose(0, 2, 1); A = M[:, :, :3]; o = M[:, :, 3] - np.einsum('bij,bj->bi', A, R0); X = np.einsum('vkij,vk->vij', A[q['ix']], q['w']); O = np.einsum('vki,vk->vi', o[q['ix']], q['w']); ras(pr(np.einsum('vij,vj->vi', X, q['v']) + O), q['t'], dep, idx, bc, n0); BO.append((n0, q, X)); n0 += len(q['t'])
    G = []; k0 = n0
    KIND = 'tisle0 tisle1 tisle2 tscale0 tscale1 tscale2 tbarn tpole tharpoon tbuoy tlink tshackle tanchor tpearl twreck0 twreck1 twreck2 twreck3 tnet tweed'.split()
    for j, m in [(j, m) for j, m in enumerate(f.get('isles') or [])] + [(KIND.index(q['k']), q['m']) for q in f.get('loose') or []]:
        if isl is None or m is None: continue
        m = np.array(m, float).reshape(4, 3).T; P = isl['v%d' % j] @ m[:, :3].T + m[:, 3]; T = isl['t%d' % j]; ras(pr(P), T, dep, idx, bc, k0); e1, e2 = P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]; n = np.cross(e1, e2); G.append((k0, T, n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9), isl['c%d' % j], isl['g%d' % j])); k0 += len(T)
    yy, xx = np.mgrid[0:H, 0:W]; D = fw + rt * ((xx - W / 2) / fl)[..., None] + up * ((H / 2 - yy) / fl)[..., None]; dl = np.linalg.norm(D, axis=-1); Dn = D / dl[..., None]; h = np.clip(Dn[..., 1], -1, 1)
    hor, top = np.array([.80, .74, .66]), np.array([.36, .55, .72]); sky = hor + (top - hor) * np.clip(h * 2.4, 0, 1)[..., None] ** .7; sky = sky + np.array([.5, .35, .15]) * np.clip(Dn @ SUN, 0, 1)[..., None] ** 60; img = sky.copy(); dist = np.where(dep > 0, 1 / np.maximum(dep, 1e-9), 1e9)
    def light(al, n, rough, d): l = np.clip(n @ SUN, 0, 1); hv = SUN - d; hv /= np.linalg.norm(hv, axis=-1, keepdims=True); sp = np.clip((n * hv).sum(-1), 0, 1) ** (8 + 80 * (1 - rough)) * (1 - rough) * .6; return al * (l[..., None] * np.array([1.5, 1.32, 1.05]) + (.5 + .5 * n[..., 1:2]) * np.array([.42, .52, .62]) + .10) + sp[..., None] * (l > 0)[..., None]
    for n_, q, X in BO:
        b = (idx >= n_) & (idx < n_ + len(q['t']))
        if not b.any(): continue
        TC, TN, TM, uv = q['TC'], q['TN'], q['TM'], q['uv']; T = q['t'][idx[b] - n_]; bb = bc[b]; U = np.einsum('ij,ijk->ik', bb, uv[T][:, :, :2]); s = len(TC); iy = np.clip((U[:, 1] * s).astype(int), 0, s - 1); ix_ = np.clip((U[:, 0] * s).astype(int), 0, s - 1); n = TN[iy, ix_]; sg = np.sign(uv[T[:, 0], 2]); n = n * np.stack([sg, np.ones_like(sg), np.ones_like(sg)], 1); n = np.einsum('ijk,ik->ij', X[T[:, 0]], n); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; cl = f.get('clay'); al = np.full((len(n), 3), .5) if cl else TC[iy, ix_] ** 1.6
        if cl: n = np.einsum('ijk,ik->ij', X[T[:, 0]], np.einsum('ij,ijk->ik', bb, q['N'][T])); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        img[b] = light(al, n, TM[iy, ix_, 1], Dn[b]) * (.45 + .55 * TM[iy, ix_, :1])
    for k0_, T, n, c, g in G:
        b = (idx >= k0_) & (idx < k0_ + len(T)); i = idx[b] - k0_
        if len(i): gl = ((f.get('glow') or []) + [0] * 999)[[g_[0] for g_ in G].index(k0_)]; img[b] = light(c[i] ** 1.6, n[i], .9, Dn[b]) + (g[i] * gl)[:, None] * np.array([1.6, .35, .12])
    for x, y, z_, r, col in f.get('dots') or []:
        p = pr(np.array([[x, y, z_]], float))[0]
        if p[2] > 1: q = (xx - p[0]) ** 2 + (yy - p[1]) ** 2 < max(1.6, r * fl / p[2]) ** 2; q &= dist > p[2]; img[q] = hx(col); dist[q] = p[2]
    if f.get('sea') is not None:
        y0 = f['sea']; t = np.where(D[..., 1] < -1e-4, (y0 - eye[1]) / np.minimum(D[..., 1], -1e-4), 1e9); hit = (t > 0) & (t < np.minimum(dist, 6000)); Q = eye + D * t[..., None]; T_ = f.get('t', 0); a = np.exp(-t / 500)
        nx = (.10 * np.cos(Q[..., 0] * .21 + T_ * 1.1 + 2 * np.sin(Q[..., 2] * .05)) + .09 * np.cos(Q[..., 0] * .73 + Q[..., 2] * .5 + T_ * 2)) * a; nz = (.10 * np.cos(Q[..., 2] * .27 + T_ + np.sin(Q[..., 0] * .06)) + .08 * np.cos(Q[..., 2] * .9 - Q[..., 0] * .4 + T_ * 1.7)) * a; n = np.stack([nx, np.ones_like(nx), nz], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
        fr = .03 + .97 * np.clip(1 + (Dn * n).sum(-1), 0, 1) ** 5; R = Dn - 2 * (Dn * n).sum(-1, keepdims=True) * n; ref = hor + (top - hor) * np.clip(np.abs(R[..., 1]) * 2.4, 0, 1)[..., None] ** .7 + np.array([1., .8, .5]) * np.clip(R @ SUN, 0, 1)[..., None] ** 120; under = np.where(dist < 1e8, (dist - t) * dl, 1e3); under = np.clip(under, 0, 1e3); dk = np.exp(-under / 9)[..., None]; deep = np.array([.03, .25, .30]); body = img * dk * np.array([.5, .85, .85]) + deep * (1 - dk); foam = np.clip(1 - under / 1.6, 0, 1)[..., None] * .8; col = body * (1 - fr[..., None]) + ref * fr[..., None]; col = col * (1 - foam) + .95 * foam; img = np.where(hit[..., None], col, img); dist = np.where(hit, t, dist)
    k = (1 - np.exp(-dist * dl * f.get('fog', .0011)))[..., None]; img = img * (1 - k) + (sky * .5 + hor * .5) * k; return Image.fromarray((np.clip(img, 0, 1) ** (1 / 1.5) * 255).astype(np.uint8))
if out.endswith('.mp4'):
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-pix_fmt', 'yuv420p', '-crf', '24', out], stdin=subprocess.PIPE); [p.stdin.write(shot(f).tobytes()) for f in J]; p.stdin.close(); p.wait()
else:
    L = [shot(f) for f in J]; c = min(cols, len(L)); S = Image.new('RGB', (W * c, H * math.ceil(len(L) / c)))
    for i, (p, f) in enumerate(zip(L, J)): ImageDraw.Draw(p).text((6, 4), str(f.get('name', '')), fill=(0, 0, 0)); S.paste(p, (i % c * W, i // c * H))
    S.save(out, quality=88)
print(out)
