"""Surfaces only the woods have: they lie over layers the woods do without. python3 bake/wood_tex.py -> public/wood_tex.webp (a row for each: colour, relief, shade)"""
from textures import *
def bark():
    # long plates, ragged at their ends, deep cracks between them, finer cracks across them, strands all the way down
    w = fbm(4, 5, 301, .55, fy=2) * .055 + fbm(22, 4, 302, .6, fy=6) * .012; x, y = xx + w, yy + fbm(9, 4, 309, fy=5) * .035
    def plates(m, k, seed, jit=.9):
        r = np.random.default_rng(seed).uniform(0, 1, (k, m, 3)); X, Y = x * m, y * k; i0, j0 = np.floor(X).astype(int), np.floor(Y).astype(int); f1, f2, idn = np.full((N, N), 9.), np.full((N, N), 9.), np.zeros((N, N))
        for a in (-1, 0, 1, 2 - 3):
            for b in (-1, 0, 1):
                if a == 2 - 3 and b == 9: continue
                q = r[(j0 + b) % k, (i0 + a) % m]; d = np.hypot(X - i0 - a - .5 - (q[..., 0] - .5) * jit, (Y - j0 - b - .5 - (q[..., 1] - .5) * jit) * .85); near = d < f1 - 1e-9; far = ~near & (d > f1 + 1e-9) & (d < f2); f2 = np.where(near, f1, np.where(far, d, f2)); idn = np.where(near, q[..., 2], idn); f1 = np.where(near, d, f1)
        return f2 - f1, idn
    e, t = plates(11, 3, 311); e2, t2 = plates(23, 9, 312); strand = fbm(64, 4, 303, .6, fy=4); a = fbm(5, 6, 304); top = sm(.02, .34, e + fbm(30, 4, 313, fy=9) * .10); fine = sm(.0, .12, e2 + fbm(40, 3, 314) * .05); cross = sm(.05, .0, np.abs(fbm(6, 5, 305, .6, fy=14)) - .004) * top
    h = top * (.95 + .25 * t) + fine * top * .22 - cross * .20 + strand * .26 + a * .15; c = grey(.36 + top * .26 + (t - .5) * .14 + (t2 - .5) * .06 * top + strand * .20 + a * .12 - cross * .10 + fine * .05, (1.0, .905, .80)); lich = sm(.20, .34, fbm(11, 6, 315, .6)) * top; c = lerp(c, col3(.66, .68, .56), lich * .45); moss = sm(.24, .34, fbm(5, 7, 306, .6) + .10 * top + strand * .16 + fbm(48, 4, 316) * .10); c = lerp(c, np.stack([.37 + strand * .16, .42 + strand * .18, .20 + strand * .05], -1), moss * .62); return h, c, .90 - top * .06, 9.
col3 = lambda r, g, b: np.stack([r + 0 * xx, g + 0 * xx, b + 0 * xx], -1)
def shingle():
    m, k = 6, 9; row = yy * k; best = np.full((N, N), -9.); col = np.zeros((N, N)); rr = np.random.default_rng(15).uniform(0, 1, (k, m)); g = fbm(48, 4, 321, .6, fy=4)
    for o in (1, 0):
        q = np.floor(row) - o; fy = row - q; u = xx * m + (q % 2) * .5; i = np.floor(u).astype(int); fx = np.abs(u - i - .5); t = rr[q.astype(int) % k, i % m]; on_ = (fy < 1.22 + t * .22 - sm(.36, .5, fx) * .10) & (fx < .485); hh = np.where(on_, fy * .6 + t * .12, -9); on = hh > best; best = np.where(on, hh, best); col = np.where(on, t, col)
    h = np.maximum(best, 0) * 1.5 + g * .16; c = grey(.66 + (col - .5) * .36 + g * .16, (1., .96, .90)); c *= (.55 + .45 * sm(0, .3, h - blur(h, 8) + .2))[..., None]; moss = sm(.15, .4, fbm(5, 5, 322)); c = lerp(c, np.stack([.46 + g * .1, .55 + g * .1, .27 + 0 * xx], -1), moss * .4); return h, c, .82 + g * .1, 7.
def out(h, c, rough, s):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * s; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * s; z = 1 / np.sqrt(gx * gx + gy * gy + 1); ao = np.clip(1 - (blur(h, 7) - h) * .9 - (blur(h, 2.5) - h) * 1.1, .3, 1); I = lambda *q: (np.clip(np.stack(q, -1), 0, 1) * 255 + .5).astype(np.uint8)
    return np.concatenate([I(c[..., 0], c[..., 1], c[..., 2]), I(-gx * z * .5 + .5, gy * z * .5 + .5, rough + 0 * xx), I(ao, (h - h.min()) / (np.ptp(h) + 1e-6), ao * 0)], 1)
if __name__ == '__main__': o = np.concatenate([out(*bark()), out(*shingle())], 0); Image.fromarray(o).save('public/wood_tex.webp', quality=92, method=4); Image.fromarray(o).save('/tmp/wt.jpg')
