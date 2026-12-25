"""Surfaces only the woods have: they lie over layers the woods do without. python3 bake/wood_tex.py -> public/wood_tex.webp (a row for each: colour, relief, shade)"""
from textures import *
def bark():
    # long plates with deep cracks between them, wandering upwards
    w = fbm(3, 4, 301, fy=2) * .10 + fbm(9, 3, 302, fy=3) * .03; x = xx + w; d = np.full((N, N), 9.); k = 9
    for i in range(k):
        r = np.random.default_rng(310 + i); y = yy; path = (i + .5 + .32 * np.sin(2 * np.pi * (y * r.integers(1, 3) + r.uniform())) + .16 * np.sin(2 * np.pi * (y * r.integers(3, 6) + r.uniform()))) / k; q = np.abs(((x - path + .5) % 1) - .5); wd = .55 + .45 * np.sin(2 * np.pi * (y * 2 + r.uniform())); d = np.minimum(d, q * k / (.55 + .6 * wd))
    plate = sm(.05, .42, d); crossc = sm(.05, .0, np.abs(fbm(5, 4, 305, fy=11)) - .012) * sm(.2, .5, d); grain = fbm(30, 4, 303, .6, fy=5); a = fbm(5, 6, 304); h = plate * 1.15 - crossc * .35 + grain * .22 + a * .2; c = grey(.44 + plate * .30 + grain * .16 + a * .12 - crossc * .12, (1.0, .90, .78)); moss = sm(.12, .42, fbm(4, 6, 306) + .25 * plate); c = lerp(c, np.stack([.40 + grain * .1, .50 + grain * .12, .22 + 0 * xx], -1), moss * .55); return h, c, .88 - plate * .06, 8.
def shingle():
    m, k = 6, 9; row = yy * k; best = np.full((N, N), -9.); col = np.zeros((N, N)); rr = np.random.default_rng(15).uniform(0, 1, (k, m)); g = fbm(48, 4, 321, .6, fy=4)
    for o in (1, 0):
        q = np.floor(row) - o; fy = row - q; u = xx * m + (q % 2) * .5; i = np.floor(u).astype(int); fx = np.abs(u - i - .5); t = rr[q.astype(int) % k, i % m]; on_ = (fy < 1.22 + t * .22 - sm(.36, .5, fx) * .10) & (fx < .485); hh = np.where(on_, fy * .6 + t * .12, -9); on = hh > best; best = np.where(on, hh, best); col = np.where(on, t, col)
    h = np.maximum(best, 0) * 1.5 + g * .16; c = grey(.66 + (col - .5) * .36 + g * .16, (1., .96, .90)); c *= (.55 + .45 * sm(0, .3, h - blur(h, 8) + .2))[..., None]; moss = sm(.15, .4, fbm(5, 5, 322)); c = lerp(c, np.stack([.46 + g * .1, .55 + g * .1, .27 + 0 * xx], -1), moss * .4); return h, c, .82 + g * .1, 7.
def out(h, c, rough, s):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * s; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * s; z = 1 / np.sqrt(gx * gx + gy * gy + 1); ao = np.clip(1 - (blur(h, 7) - h) * .9 - (blur(h, 2.5) - h) * 1.1, .3, 1); I = lambda *q: (np.clip(np.stack(q, -1), 0, 1) * 255 + .5).astype(np.uint8)
    return np.concatenate([I(c[..., 0], c[..., 1], c[..., 2]), I(-gx * z * .5 + .5, gy * z * .5 + .5, rough + 0 * xx), I(ao, (h - h.min()) / (np.ptp(h) + 1e-6), ao * 0)], 1)
if __name__ == '__main__': o = np.concatenate([out(*bark()), out(*shingle())], 0); Image.fromarray(o).save('public/wood_tex.webp', quality=92, method=4); Image.fromarray(o).save('/tmp/wt.jpg')
