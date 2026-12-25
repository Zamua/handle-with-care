"""Tileable surfaces, drawn from noise. Each layer: colour + height, and relief + roughness + shade. Colours are light and grey where a tint will be laid over them.
python3 bake/textures.py -> public/tex_a.webp, public/tex_b.webp (columns of 512 px layers)"""
import numpy as np, sys, os
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from PIL import Image
N = int(os.environ.get("TEXN", 512)); yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N
NAMES = ['plaster', 'panel', 'concrete', 'paving', 'tiles', 'planks', 'corrugated', 'grass', 'rock', 'sand', 'cardboard', 'steel', 'leaves', 'brick', 'cloth', 'plain']
def perlin(fx, fy, seed, x=None, y=None):
    r = np.random.default_rng(seed * 7919 + fx * 31 + fy); a = r.uniform(0, 2 * np.pi, (fy, fx)); gx, gy = np.cos(a), np.sin(a); X = (xx if x is None else x) * fx; Y = (yy if y is None else y) * fy
    x0, y0 = np.floor(X).astype(int), np.floor(Y).astype(int); u, v = X - x0, Y - y0; f = lambda t: t * t * t * (t * (t * 6 - 15) + 10); g = lambda i, j, dx, dy: gx[j % fy, i % fx] * dx + gy[j % fy, i % fx] * dy
    a, b, c, d = g(x0, y0, u, v), g(x0 + 1, y0, u - 1, v), g(x0, y0 + 1, u, v - 1), g(x0 + 1, y0 + 1, u - 1, v - 1); s, t = f(u), f(v); return (a + (b - a) * s + ((c + (d - c) * s) - (a + (b - a) * s)) * t) * 1.414
def fbm(f, o=5, seed=0, gain=.5, fy=None, x=None, y=None):
    s = n = 0; a = 1.
    for i in range(o):
        if f * 2 ** i > N // 2: break
        s = s + a * perlin(f * 2 ** i, (fy or f) * 2 ** i, seed + i, x, y); n += a; a *= gain
    return s / n
def cells(g, seed, jitter=.9, k=2):
    r = np.random.default_rng(seed); i = np.arange(g * g); p = np.stack([(i % g + .5 + r.uniform(-.5, .5, g * g) * jitter) / g, (i // g + .5 + r.uniform(-.5, .5, g * g) * jitter) / g], 1)
    P = np.concatenate([p + [a, b] for a in (-1, 0, 1) for b in (-1, 0, 1)]); d, q = cKDTree(P).query(np.stack([xx.ravel(), yy.ravel()], 1), k=k); return d.reshape(N, N, k) * g, (q % (g * g)).reshape(N, N, k), r.uniform(0, 1, g * g)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); blur = lambda a, s: gaussian_filter(a, s, mode='wrap')
grey = lambda v, tint=(1, 1, 1): np.stack([v * t for t in tint], -1)
lerp = lambda a, b, t: np.asarray(a) * (1 - np.asarray(t)[..., None]) + np.asarray(b) * np.asarray(t)[..., None]
def grid(nx, ny, off=0.):
    row = np.floor(yy * ny); u = (xx * nx + (row % 2) * off) % 1; v = (yy * ny) % 1; i = np.floor(xx * nx + (row % 2) * off) % nx; r = np.random.default_rng(3).uniform(0, 1, (ny, nx)); return u, v, r[row.astype(int) % ny, i.astype(int)], np.minimum(np.minimum(u, 1 - u) / nx, np.minimum(v, 1 - v) / ny)
def layer(n):
    h = fbm(8, 5, 1) * .1; rough = np.full((N, N), .8); s = 6.
    if n == 'plaster': a = fbm(5, 6, 11); b = fbm(22, 4, 12); trowel = fbm(6, 4, 13, fy=18); h = a * .25 + b * .16 + trowel * .3; c = grey(.86 + a * .12 + trowel * .07) * (1 - .10 * sm(.1, .5, fbm(3, 5, 15))[..., None]); rough = .82 + b * .1; s = 7
    elif n == 'panel':
        u, v, r, e = grid(2, 2, 0); seam = sm(.007, .003, e); hx, hy = (xx * 16) % 1 - .5, (yy * 16) % 1 - .5; riv = sm(.16, .10, np.hypot(hx, hy)) * (e < .044) * (e > .018); scr = sm(.44, .60, fbm(6, 6, 21, .6)); wear = sm(.030, .0, e + fbm(12, 5, 22) * .03) * .7; edge = np.clip(wear * sm(-.1, .25, fbm(20, 4, 23)), 0, 1)
        h = -seam * 1.2 + riv * .5 - edge * .08 + fbm(3, 2, 24) * .12; c = grey(.90 + (r - .5) * .06 + fbm(4, 5, 25) * .07 - scr * .08); c = lerp(c, grey(.42 + .1 * fbm(30, 3, 26), (1.05, .98, .9)), edge * .75); c *= (1 - .6 * seam)[..., None]; rough = .42 + fbm(7, 5, 27) * .16 + scr * .15 + seam * .3; s = 7
    elif n == 'concrete': a = fbm(4, 7, 31); pits = sm(.26, .13, cells(40, 32)[0][..., 0]) * sm(.0, .3, fbm(8, 3, 33)); u, v, r, e = grid(2, 2); j = sm(.006, .002, e); h = a * .18 - pits * .16 - j; c = grey(.76 + a * .16 - pits * .06 - j * .3 + (r - .5) * .05, (1, .985, .955)); rough = .86 + a * .08; s = 7
    elif n == 'paving':
        d, i, r = cells(7, 41, .55); e = d[..., 1] - d[..., 0] + fbm(16, 3, 42) * .04; g = sm(.13, .04, e); dome = sm(.0, .5, e); a = fbm(18, 5, 43); h = dome * .7 + a * .18 - g * .8 + r[i[..., 0]] * .25; c = grey(.72 + (r[i[..., 0]] - .5) * .22 + a * .12, (1, .97, .92)); c = lerp(c, (.42, .38, .31), g * .8); rough = .72 + g * .2 + a * .1; s = 9
    elif n == 'tiles':
        m, k = 8, 8; row = yy * k; best = np.full((N, N), -9.); col = np.zeros((N, N)); rr = np.random.default_rng(5).uniform(0, 1, (k, m))
        for o in (1, 0):
            q = np.floor(row) - o; fy = row - q; u = xx * m + (q % 2) * .5; i = np.floor(u).astype(int); fx = u - i - .5; inside = fy < 1.05 + np.sqrt(np.maximum(0, .25 - fx * fx)) * .9; hh = np.where(inside, fy * .55 + np.sqrt(np.maximum(0, .27 - fx * fx)) * .5, -9); on = hh > best; best = np.where(on, hh, best); col = np.where(on, rr[q.astype(int) % k, i % m], col)
        a = fbm(12, 5, 52); h = np.maximum(best, 0) * 1.4 + a * .08; c = grey(.80 + (col - .5) * .34 + a * .14); c *= (.62 + .38 * sm(-.0, .3, h - blur(h, 9) + .22))[..., None]; rough = .62 + a * .15; s = 7
    elif n == 'planks':
        k = 5; i = np.floor(xx * k).astype(int); u = (xx * k) % 1; r = np.random.default_rng(6).uniform(0, 1, (k, 3)); y2 = (yy + r[i, 0]) % 1; e = np.minimum(np.minimum(u, 1 - u) / k, np.minimum(y2, 1 - y2) * 1.); g = sm(.006, .001, e); grain = np.zeros((N, N))
        for j in range(k): m = i == j; w = fbm(40, 4, 60 + j, .6, fy=2, x=xx + fbm(4, 3, 70 + j) * .02); grain[m] = w[m]
        h = -g * 1.1 + grain * .35 + (r[i, 1] - .5) * .2; c = grey(.74 + grain * .30 + (r[i, 1] - .5) * .24, (1.02, .97, .90)); c *= (1 - .65 * g)[..., None]; rough = .72 + grain * .15; s = 6
    elif n == 'corrugated': w = np.cos(xx * 2 * np.pi * 8); w = np.sign(w) * np.abs(w) ** .55; rust = sm(.18, .52, fbm(5, 6, 81, .6) + .25 * fbm(3, 4, 82, fy=2)); h = w * 1.6 - rust * .1; c = grey(.88 + fbm(6, 5, 83) * .08 + w * .04); c = lerp(c, np.stack([.42 + .1 * fbm(20, 4, 84), .24 + .05 * fbm(20, 4, 84), .15 + 0 * xx], -1), rust * .65); rough = .45 + rust * .4 + fbm(9, 4, 85) * .1; s = 7
    elif n == 'grass':
        rng = np.random.default_rng(9); h = np.zeros((N, N)); tone = np.zeros((N, N)); a = fbm(5, 5, 91)
        for q in range(5200):
            x, y, l, an = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(9, 24), rng.normal(-1.57, .75); t = np.arange(0, l, .7); px = (x + np.cos(an) * t + .02 * t * t * rng.normal()).astype(int) % N; py = (y + np.sin(an) * t).astype(int) % N; z = rng.uniform(.2, 1) * (.35 + .65 * t / l); on = z > h[py, px]; h[py[on], px[on]] = z[on]; w = rng.uniform(-.5, .5); tone[py[on], px[on]] = w + t[on] / l * .5
        h = blur(h, .7); c = np.stack([.50 + tone * .22 + a * .16, .64 + tone * .20 + a * .10, .26 + tone * .10], -1) * (.45 + .75 * h)[..., None]; rough = np.full((N, N), .88); s = 3.5
    elif n == 'rock': a = fbm(4, 7, 101, .55); rid = 1 - np.abs(fbm(5, 6, 102, .55)) * 2.4; d, i, r = cells(6, 103, 1); cr = sm(.10, .0, d[..., 1] - d[..., 0] + fbm(12, 4, 104) * .12); h = a * .8 + rid * .5 - cr * .6 + r[i[..., 0]] * .3; c = grey(.66 + a * .24 + rid * .10 - cr * .25 + (r[i[..., 0]] - .5) * .1, (1, .95, .88)); rough = .85 + a * .1; s = 8
    elif n == 'sand': rip = np.sin((yy * 14 + fbm(3, 4, 111) * 1.6) * 2 * np.pi); g = np.random.default_rng(1).uniform(-1, 1, (N, N)); h = rip * .22 + fbm(6, 5, 112) * .4 + blur(g, .8) * .25; c = grey(.86 + rip * .035 + fbm(5, 5, 113) * .08 + blur(g, .6) * .12, (1, .92, .74)); rough = np.full((N, N), .93); s = 5
    elif n == 'cardboard':
        fl = np.cos(yy * 2 * np.pi * 64) * .05; a = fbm(5, 6, 121); tape = sm(.052, .048, np.abs(xx - .5)); cre = sm(.62, .8, fbm(5, 5, 122) + .3 * fbm(20, 3, 123)); h = fl * (1 - tape) + a * .12 + tape * .25 - cre * .2; c = grey(.80 + a * .09 + fl * .5, (.92, .72, .49)); c = lerp(c, np.stack([.80 + a * .06, .66 + a * .06, .42 + 0 * a], -1), tape * .85); rough = .88 - tape * .5; s = 6
    elif n == 'steel': br = fbm(3, 7, 131, .75, fy=60); a = fbm(5, 6, 132); h = br * .12 + a * .06; c = grey(.72 + br * .10 + a * .08, (.98, 1, 1.03)); rough = .34 + br * .14 + sm(.1, .5, a) * .22; s = 5
    elif n == 'leaves':
        rng = np.random.default_rng(14); h = np.full((N, N), .0); tone = np.zeros((N, N))
        for q in range(900):
            x, y, an, l = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(0, 6.28), rng.uniform(16, 30); R = int(l) + 1; oy, ox = np.mgrid[-R:R + 1, -R:R + 1]; u = (ox * np.cos(an) + oy * np.sin(an)) / l; v = (-ox * np.sin(an) + oy * np.cos(an)) / (l * .42); m = np.abs(v) < (1 - u * u) * np.clip(1.1 - u * .2, 0, 1); z = q / 900 + .25 * (1 - np.abs(v)) - .15 * (np.abs(v) < .08); Y, X = (oy + int(y)) % N, (ox + int(x)) % N; on = m & (z > h[Y, X]); h[Y[on], X[on]] = z[on]; w = rng.uniform(-1, 1); tone[Y[on], X[on]] = (w - .5 * (np.abs(v) < .07))[on]
        c = np.stack([.42 + tone * .10, .60 + tone * .09, .24 + tone * .05], -1) * (.35 + .8 * h)[..., None]; h = h * 1.6; rough = np.full((N, N), .6); s = 3
    elif n == 'brick': u, v, r, e = grid(5, 12, .5); g = sm(.010, .004, e + fbm(24, 3, 141) * .004); a = fbm(16, 5, 142); h = (1 - g) * .8 + a * .22; c = grey(.76 + (r - .5) * .30 + a * .16); c = lerp(c, (.74, .71, .66), g); rough = .85 + a * .08; s = 6
    elif n == 'cloth': wv = np.sin(xx * 2 * np.pi * 128) * np.sin(yy * 2 * np.pi * 128); st = sm(-.06, .06, np.sin(xx * 2 * np.pi * 4)); f = fbm(4, 4, 151, fy=2); h = wv * .05 + f * .5; c = grey(.86 + wv * .05) * 1.; c = lerp(c, (.98, .96, .90), st); rough = np.full((N, N), .9); s = 6
    else: a = fbm(6, 6, 161); h = a * .10 + fbm(40, 3, 162) * .05; c = grey(.90 + a * .05); rough = .55 + a * .12; s = 4
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * s; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * s; z = 1 / np.sqrt(gx * gx + gy * gy + 1); ao = np.clip(1 - (blur(h, 7) - h) * .9 - (blur(h, 2.5) - h) * 1.1, .3, 1)
    I = lambda *q: (np.clip(np.stack(q, -1), 0, 1) * 255 + .5).astype(np.uint8); return I(c[..., 0], c[..., 1], c[..., 2]), I(-gx * z * .5 + .5, gy * z * .5 + .5, rough), I(ao, (h - h.min()) / (np.ptp(h) + 1e-6), ao * 0)
if __name__ == '__main__':
    A, B, C = zip(*[layer(n) for n in NAMES]); g = lambda L: np.concatenate([np.concatenate(L[i * 4:i * 4 + 4], 1) for i in range(4)], 0)
    for L, n in ((A, 'a'), (B, 'b'), (C, 'c')): Image.fromarray(g(L)).save(f'public/tex_{n}.webp', quality=88 if n != 'b' else 92, method=4)
    Image.fromarray(g(A)).resize((1024, 1024)).save('/tmp/tex.jpg')
    # soft noise for clouds, wear and water
    Image.fromarray(np.stack([(np.clip(fbm(f, 6, q) * .9 + .5, 0, 1) * 255).astype(np.uint8) for f, q in ((4, 201), (8, 211), (16, 221))], -1)).save('public/noise.png')
