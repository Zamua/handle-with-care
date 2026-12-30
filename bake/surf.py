"""The 32 surfaces of the towns, drawn from noise. python3 bake/surf.py [name ...] -> public/surf.bin
Each layer is three webp pictures: colour | relief x, relief y, roughness | shade in the corners, height (or cut-out for leaves, stains and signs), metal.
Where a layer can be tinted, bare grey takes the tint and coloured pixels (rust, wood under the paint, brick under the plaster) keep their own colour."""
import os, sys, io, json, struct, multiprocessing as mp
os.environ.setdefault('TEXN', '1024')
from textures import *
from textures import N, xx, yy
LAYERS = ['plaster', 'panel', 'concrete', 'paving', 'tiles', 'planks', 'corrugated', 'grass', 'rock', 'sand', 'cardboard', 'steel', 'leaves', 'brick', 'cloth', 'plain',
          'setts', 'slabs', 'ashlar', 'paintwood', 'rusty', 'cliff', 'soil', 'quay', 'bark', 'wicker', 'canvas', 'sprigs', 'stains', 'signs', 'goods', 'mosaic', 'trunk', 'shingle', 'endgrain', 'earth']
ART = ('sprigs', 'stains', 'signs', 'goods')
rs = np.random.default_rng
col = lambda r, g, b: np.stack([r + 0 * xx, g + 0 * xx, b + 0 * xx], -1)
def courses(rows, per, seed, vary=.35, rad=.012, warp=.004, wf=9):
    """stones laid in rows: distance to the joint (in tile lengths), a random number for each stone (3 of them), place inside the stone"""
    r = rs(seed); hs = r.uniform(1 - vary, 1 + vary, rows); hs /= hs.sum(); y0 = np.r_[0, np.cumsum(hs)]; X = (xx + fbm(wf, 4, seed + 1) * warp) % 1; Y = (yy + fbm(wf, 4, seed + 2) * warp) % 1
    row = np.clip(np.searchsorted(y0, Y.ravel(), 'right').reshape(N, N) - 1, 0, rows - 1); D = np.zeros((N, N), np.float32); ID = np.zeros((N, N, 3), np.float32); UV = np.zeros((N, N, 2), np.float32)
    for k in range(rows):
        n = max(1, int(round(per + r.uniform(-1, 1) * per * .2))); w = r.uniform(1 - vary, 1 + vary, n); w /= w.sum(); x0 = np.r_[0, np.cumsum(w)]; off = r.uniform(); m = row == k; x = (X[m] + off) % 1; i = np.clip(np.searchsorted(x0, x, 'right') - 1, 0, n - 1)
        hx, hy = w[i] / 2, hs[k] / 2; dx = np.abs(x - x0[i] - hx) - hx + rad; dy = np.abs(Y[m] - y0[k] - hy) - hy + rad; D[m] = -(np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - rad); ID[m] = r.uniform(0, 1, (n, 3))[i]; UV[m] = np.stack([(x - x0[i]) / w[i], (Y[m] - y0[k]) / hs[k]], -1)
    return D, ID, UV
def cracks(f, seed, w=.012, dens=.0):
    """thin wandering lines, only here and there"""
    return sm(w * 2.2, w * .7, np.abs(fbm(f, 7, seed, .55))) * sm(dens, dens + .22, fbm(3, 4, seed + 2))
def lay(n):
    metal = 0. * xx; alpha = None
    if n == 'plaster':      # lime plaster by hand: arcs of the trowel, sand, hairlines, old patches
        arcs = np.zeros((N, N), np.float32); r = rs(1)
        for q in range(150):
            cx, cy, R = r.uniform(0, 1), r.uniform(0, 1), r.uniform(.05, .16); dx, dy = (xx - cx + .5) % 1 - .5, (yy - cy + .5) % 1 - .5; an = r.uniform(0, 6.28); L = np.hypot(dx, dy); band = np.exp(-((L - R) / .016) ** 2) * sm(.1, .8, (dx * np.cos(an) + dy * np.sin(an)) / (L + 1e-6)); arcs = np.maximum(arcs, band * r.uniform(.4, 1))
        sand = fbm(120, 3, 2, .8); big = fbm(3, 5, 3); patch = sm(.12, .16, fbm(3, 6, 4, .52)); cr = cracks(5, 5, .008, .05); h = arcs * .20 + fbm(9, 5, 6) * .35 + sand * .10 + patch * .10 - cr * .35; c = grey(.86 + big * .07 + arcs * .03 + sand * .03 - patch * .055 - cr * .32); return h, c, .86 - arcs * .10 + patch * .05, 11, metal, None
    if n == 'panel':        # painted sheet: seams, screws, scratches down to the primer and the steel
        d, i, uv = courses(2, 2, 11, .12, .02, .0); seam = sm(.004, .001, d); lip = sm(.004, .010, d) * sm(.020, .012, d); fr = np.abs(d - .032); t = np.arctan2(yy - .5, xx - .5); riv = np.zeros((N, N), np.float32)
        gx, gy = (xx * 14) % 1 - .5, (yy * 14) % 1 - .5; riv = sm(.17, .11, np.hypot(gx, gy)) * sm(.060, .055, d) * sm(.010, .018, d); scr = np.zeros((N, N), np.float32); r = rs(12)
        for q in range(70): cx, cy, a, L = r.uniform(0, 1), r.uniform(0, 1), r.normal(.4, .5), r.uniform(.02, .11); dx, dy = (xx - cx + .5) % 1 - .5, (yy - cy + .5) % 1 - .5; u, v = dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a); scr = np.maximum(scr, sm(.0014, .0004, np.abs(v + u * u * .6)) * sm(L, L * .8, np.abs(u)))
        wear = sm(.030, .002, d + fbm(14, 6, 13, .6) * .030 + .006) * sm(-.12, .16, fbm(7, 5, 14)); chip = np.clip(wear + sm(.40, .44, fbm(16, 5, 15, .55)) * .9, 0, 1); prim = np.clip(sm(.0, .45, chip) - sm(.55, .8, chip), 0, 1); steel = sm(.62, .82, chip); a = fbm(4, 6, 16); dirt = sm(.05, .5, a + .25 * fbm(24, 4, 17)); run = sm(.15, .5, fbm(40, 3, 18, fy=2)) * sm(.0, .4, fbm(5, 3, 19))
        h = -seam * 1.3 + lip * .16 + riv * .34 - chip * .10 + a * .06 - scr * .05; c = grey(.90 + a * .05 + (i[..., 0] - .5) * .05 - dirt * .07 - run * .09); c = lerp(c, col(.46, .30, .21) + (fbm(30, 4, 20) * .12)[..., None], prim * .95); c = lerp(c, col(.50, .49, .46), np.maximum(steel, scr * .7)); c *= (1 - .7 * seam)[..., None]; return h, c, .36 + dirt * .22 + chip * .18 + a * .05, 10, np.maximum(steel, scr * .6), None
    if n == 'tin':          # one pressed sheet with no seams: soft dents, chips down to the primer, rust that runs, scratches. Only in the second story's surf.bin, in place of 'panel' (swap in src/places/heap.js)
        a = fbm(3, 5, 416); dent = sm(.30, .02, cells(5, 401)[0][..., 0] + .10 * fbm(6, 4, 402)) * sm(-.05, .25, fbm(3, 4, 403)); chip = np.clip(sm(.44, .50, fbm(9, 6, 415, .58)) + sm(.40, .44, fbm(24, 5, 417, .55)) * .8 * sm(.0, .3, fbm(4, 4, 418)), 0, 1); prim = np.clip(sm(.0, .45, chip) - sm(.55, .8, chip), 0, 1); steel = sm(.70, .9, chip); scr = np.zeros((N, N), np.float32); r = rs(412)
        for q in range(26): cx, cy, an, L = r.uniform(0, 1), r.uniform(0, 1), r.normal(.4, .8), r.uniform(.02, .12); dx, dy = (xx - cx + .5) % 1 - .5, (yy - cy + .5) % 1 - .5; u, v = dx * np.cos(an) + dy * np.sin(an), -dx * np.sin(an) + dy * np.cos(an); scr = np.maximum(scr, sm(.0013, .0004, np.abs(v + u * u * .6)) * sm(L, L * .8, np.abs(u)))
        dirt = sm(.05, .5, a + .25 * fbm(24, 4, 420)); run = sm(.18, .5, fbm(40, 3, 421, fy=2)) * sm(.0, .4, fbm(5, 3, 422)); peel = fbm(110, 2, 423) * .02
        h = -dent * .55 + a * .10 - chip * .12 - scr * .05 + peel; c = grey(.92 + a * .05 - dirt * .06 - run * .06); c = lerp(c, col(.62, .42, .30), run[..., None] * .22 if run.ndim == 2 and np.ndim(prim) == 3 else run * .22); c = lerp(c, col(.48, .29, .19) + (fbm(30, 4, 424) * .12)[..., None], prim * .9); c = lerp(c, col(.50, .47, .43), np.maximum(steel, scr * .4)); return h, c, .32 + dirt * .22 + chip * .2 + a * .05, 9, np.maximum(steel, scr * .5), None
    if n == 'concrete': a = fbm(4, 8, 31); d = cells(46, 32)[0][..., 0]; pits = sm(.24, .10, d) * sm(.05, .35, fbm(8, 4, 33)); form = np.cos(yy * 2 * np.pi * 5) ** 60; cr = cracks(4, 34, .007, .02); st = sm(.1, .5, fbm(6, 6, 35)); h = a * .30 - pits * .30 - form * .10 - cr * .5 + fbm(90, 3, 36) * .07; c = grey(.74 + a * .16 - pits * .14 - cr * .32 - st * .09 - form * .03, (1, .985, .955)); return h, c, .88 - st * .10, 9, metal, None
    if n == 'paving':       # flagstones of every shape, worn hollow, moss in the joints
        w = fbm(6, 4, 40) * .012; d, i, r = cells(8, 41, .82); q = i[..., 0]; e = (d[..., 1] - d[..., 0]) + fbm(20, 4, 42) * .05; g = sm(.17, .07, e); dome = sm(.05, .55, e); a = fbm(14, 6, 43); chip = sm(.22, .10, e + .10 * fbm(30, 4, 44)) * sm(.1, .3, fbm(9, 4, 45)); pit = sm(.2, .08, cells(60, 46)[0][..., 0]) * sm(.0, .35, fbm(6, 4, 47)); tl = (r[q] - .5); lay_ = np.sin((xx * np.cos(tl * 6) + yy * np.sin(tl * 6)) * 60 + a * 6) * .5
        h = dome * .55 + a * .30 - g * 1.1 + tl * .35 - chip * .25 - pit * .16 + tl * ((xx * 8) % 1 - .5) * .3; hue = r[(q * 7 + 3) % len(r)]; c = grey(.70 + tl * .20 + a * .15 - pit * .1 + lay_ * .02) * lerp(np.array([1.02, .96, .87]), np.array([.95, .96, .96]), sm(.55, .95, hue)); c = lerp(c, col(.35, .31, .25) * (1 + fbm(60, 3, 48) * .5)[..., None], g * .9); moss = g * sm(.0, .25, fbm(5, 5, 49)) + .5 * chip * sm(.2, .4, fbm(5, 5, 49)); c = lerp(c, col(.30, .36, .16) * (1 + fbm(70, 3, 50) * .9)[..., None], np.clip(moss, 0, 1) * .8); return h, c, .74 - dome * .16 + a * .10 + g * .2, 14, metal, None
    if n == 'tiles': return tiles()
    if n == 'planks': return planks(False)
    if n == 'paintwood': return planks(True)
    if n == 'corrugated':
        k = 8; t = (xx * k) % 1; w = np.clip(np.abs(t - .5) * 5.2 - .75, 0, 1); w = w * w * (3 - 2 * w); d1 = fbm(11, 6, 81, .58); rust = sm(.25, .37, d1 + .16 * fbm(3, 4, 82, fy=2) + (w - .5) * .05); edge = np.clip(sm(.16, .26, d1 + .16 * fbm(3, 4, 82, fy=2)) - rust, 0, 1); run = sm(.12, .5, fbm(36, 3, 85, fy=1)) * sm(.0, .3, fbm(4, 4, 86)); dent = fbm(3, 3, 87); a = fbm(6, 6, 83); h = w * 2.2 - rust * .12 + dent * .5 + rust * fbm(50, 4, 88) * .3; c = grey(.86 + a * .09 + w * .03 - run * .13); ru = fbm(24, 5, 84); c = lerp(c, col(.72, .62, .54), edge * .5); c = lerp(c, np.stack([.44 + .22 * ru, .22 + .13 * ru, .12 + .06 * ru], -1), rust); return h, c, .42 + rust * .45 + a * .1 + run * .15, 14, metal, None
    if n == 'grass':
        rng = rs(9); h = np.zeros((N, N), np.float32); tone = np.zeros((N, N), np.float32); a = fbm(4, 6, 91); dry = np.zeros((N, N), np.float32)
        for q in range(14000):
            x, y, l, an = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(14, 44), rng.normal(-1.57, .8); t = np.arange(0, l, .6); px, py = x + np.cos(an) * t + .012 * t * t * rng.normal(), y + np.sin(an) * t; z = rng.uniform(.15, 1) * (.35 + .65 * t / l); w = rng.uniform(-.5, .5); dr = rng.uniform() < .12
            for o in ((0, 0), (1, 0)):
                X, Y = (px + o[0]).astype(int) % N, py.astype(int) % N; on = z > h[Y, X]; h[Y[on], X[on]] = z[on]; tone[Y[on], X[on]] = w + t[on] / l * .6; dry[Y[on], X[on]] = dr
        h = blur(h, .6); c = np.stack([.46 + tone * .20 + a * .18, .60 + tone * .20 + a * .10, .22 + tone * .08], -1); c = lerp(c, col(.72, .66, .36), blur(dry, .5) * .6); c = c * (.30 + .95 * h)[..., None]; return h * 1.2, c, .84 + 0 * xx, 5, metal, None
    if n in ('rock', 'cliff'):      # broken stone: beds of different hardness, split into blocks, chipped, lichen
        cl = n == 'cliff'; s0 = 400 if cl else 100; d, i, uv = courses(*((9, 3) if cl else (5, 4)), s0, .62, .02, .055 if cl else .11, 4); d2, i2, uv2 = courses(*((22, 7) if cl else (13, 9)), s0 + 40, .6, .008, .035 if cl else .07, 6)
        T = lambda i, uv: (i[..., 0] - .5) * 1. + (i[..., 1] - .5) * (uv[..., 0] - .5) * 1.1 + (i[..., 2] - .5) * (uv[..., 1] - .5) * 1.1; rid = 1 - np.abs(fbm(7, 7, s0 + 5, .58)) * 2.2; fine = fbm(26, 6, s0 + 6, .66); bed = fbm(3, 7, s0 + 7, .62, fy=30 if cl else 8)
        h = T(i, uv) * 1.25 + sm(0, .030, d) * .55 + T(i2, uv2) * .50 + sm(0, .012, d2) * .16 + rid * .45 + bed * .5 + fine * .30; h2 = h - blur(h, 22); v = i[..., 0] - .5; li = sm(.20, .30, fbm(7, 7, s0 + 33, .62)); w = fbm(3, 5, s0 + 34); g = sm(.010, .0, d)
        c = grey(.60 + v * .14 + h2 * .15 + fine * .14 + bed * .10 - g * .14) * lerp(np.array([1.05, .95, .82]), np.array([.97, .96, .94]), sm(-.25, .35, w)); c = lerp(c, col(.72, .70, .50) + (fine * .2)[..., None], li * .28); return h, c, .87 - h2 * .05, 13, metal, None
    if n == 'sand': g = rs(1).uniform(-1, 1, (N, N)); rip = np.sin((yy * 14 + fbm(3, 4, 111) * 1.8) * 2 * np.pi); rip = np.sign(rip) * np.abs(rip) ** 1.3 * sm(-.3, .2, fbm(4, 4, 114)); sh = sm(.12, .07, cells(40, 115)[0][..., 0]) * (rs(116).uniform(0, 1, 1600)[cells(40, 115)[1][..., 0]] > .82); h = rip * .30 + fbm(6, 6, 112) * .5 + blur(g, .9) * .30 + sh * .3; c = grey(.84 + rip * .04 + fbm(5, 6, 113) * .10 + blur(g, .7) * .16, (1, .92, .75)); c = lerp(c, col(.95, .90, .84), sh * .8); return h, c, .93 + 0 * xx, 8, metal, None
    if n == 'cardboard': fl = np.cos(yy * 2 * np.pi * 64) * .05; a = fbm(5, 7, 121); tape = sm(.052, .049, np.abs(xx - .5)); cre = np.clip(cracks(5, 122, .02, -.05), 0, 1); h = fl * (1 - tape) + a * .22 + tape * .12 - cre * .35 + tape * fbm(30, 3, 125, fy=6) * .08; c = grey(.78 + a * .10 + fl * .5 - cre * .1, (.92, .72, .49)); c = lerp(c, np.stack([.78 + a * .1, .64 + a * .08, .40 + 0 * a], -1), tape * .85); return h, c, .88 - tape * .5, 9, metal, None
    if n == 'steel': br = fbm(3, 8, 131, .8, fy=120); a = fbm(5, 7, 132); sc = cracks(9, 134, .004, .0); tar = sm(.1, .5, a); h = br * .10 + a * .10 - sc * .12; c = grey(.74 + br * .10 + a * .06 - tar * .16) * lerp(np.array([.99, 1, 1.02]), np.array([1.0, .93, .84]), tar * .5); return h, c, .27 + br * .12 + tar * .28 + sc * .1, 6, .95 - tar * .25, None
    if n == 'leaves': return leaves()
    if n == 'brick': d, i, uv = courses(12, 5, 141, .06, .006, .004, 14); g = sm(.0045, .0015, d); a = fbm(18, 6, 142); r = i[..., 0]; bad = i[..., 1] > .86; ch = sm(.012, .0, d + fbm(30, 4, 143) * .012) * sm(-.1, .2, fbm(8, 4, 144)); h = (1 - g) * .8 + a * .30 - ch * .4 - bad * .25 + (i[..., 2] - .5) * .2; c = grey(.74 + (r - .5) * .30 + a * .18 - bad * .10 + fbm(4, 5, 145) * .1); c = lerp(c, grey(.74 + fbm(80, 3, 146) * .2, (1, .97, .90)), g); return h, c, .86 + a * .08, 12, metal, None
    if n == 'cloth': wv = np.sin(xx * 2 * np.pi * 200) * np.sin(yy * 2 * np.pi * 200); st = sm(-.05, .05, np.sin(xx * 2 * np.pi * 4)); f = fbm(5, 4, 151, fy=2); fd = sm(-.2, .5, fbm(4, 6, 152)); hem = sm(.012, .008, np.abs(((xx * 4 + .5) % 1) - .5) / 4) * .3; h = wv * .06 + f * .7 + hem * .3; c = grey(.84 + wv * .05 - fd * .06 + f * .04); c = lerp(c, col(.97, .94, .86) - (fd * .07)[..., None], st); return h, c, .92 + 0 * xx, 9, metal, None
    if n == 'canvas': wv = np.sin(xx * 2 * np.pi * 220) * np.sin(yy * 2 * np.pi * 220); f = fbm(5, 5, 153, fy=3); fd = sm(-.2, .5, fbm(4, 6, 154)); cr = np.abs(fbm(6, 4, 155)); h = wv * .07 + f * .6 - sm(.05, .0, cr) * .2; c = grey(.86 + wv * .06 - fd * .08 + f * .06); return h, c, .92 + 0 * xx, 9, metal, None
    if n == 'plain': a = fbm(6, 7, 161); sp = sm(.3, .5, fbm(30, 5, 163, .6)); h = a * .16 + fbm(70, 3, 162) * .06; c = grey(.90 + a * .06 - sp * .05); return h, c, .50 + a * .14 + sp * .14, 5, metal, None
    if n == 'setts':        # small cut stones in rows, round-shouldered, polished by feet
        d, i, uv = courses(11, 9, 501, .16, .020, .008, 12); g = sm(.006, .0, d); dome = sm(.0, .030, d); a = fbm(26, 5, 502); big = fbm(3, 5, 503); til = i[..., 1:] - .5; h = dome * .95 + a * .20 - g * .5 + (i[..., 0] - .5) * .30 + (til[..., 0] * (uv[..., 0] - .5) + til[..., 1] * (uv[..., 1] - .5)) * .7; v = i[..., 0] - .5; c = grey(.62 + v * .22 + a * .14 + big * .08) * lerp(np.array([1.02, .96, .90]), np.array([.94, .97, .99]), sm(.35, .9, i[..., 1])); dirt = col(.30, .26, .20) * (1 + fbm(80, 3, 504) * .6)[..., None]; c = lerp(c, dirt, sm(.012, .001, d) * .92); moss = sm(.014, .002, d) * sm(.05, .3, fbm(5, 5, 505)); c = lerp(c, col(.30, .38, .15) * (1 + fbm(90, 3, 506) * .8)[..., None], moss * .85); return h, c, .80 - dome * .34 + a * .12, 15, metal, None
    if n == 'slabs':        # big sawn stone, worn hollow and stained
        d, i, uv = courses(5, 3, 511, .30, .012, .003, 8); g = sm(.0045, .0015, d); a = fbm(8, 7, 512, .55); ch = sm(.020, .0, d + fbm(26, 5, 513) * .022) * sm(.0, .2, fbm(7, 4, 514)); pit = sm(.20, .06, cells(70, 515)[0][..., 0]) * sm(-.05, .3, fbm(5, 5, 516) + (i[..., 2] - .5) * .3); vein = np.sin((yy * 40 + a * 5 + i[..., 0] * 40)) * .5; cr = cracks(4, 517, .009, .10); sh = sm(.0, .02, d); h = sh * .5 + a * .20 - g * .9 - ch * .45 - pit * .28 - cr * .5 + (i[..., 1] - .5) * .28 + vein * .02; v = i[..., 0] - .5; c = grey(.77 + v * .17 + a * .13 - pit * .13 - cr * .25 + vein * .025) * lerp(np.array([1.02, .96, .86]), np.array([1.03, .93, .82]), i[..., 1]); st = sm(.10, .5, fbm(4, 7, 518)); c = c * (1 - st * .16)[..., None]; c = lerp(c, col(.36, .31, .23) * (1 + fbm(80, 3, 519) * .5)[..., None], g * .9); moss = sm(.010, .001, d) * sm(.08, .3, fbm(5, 5, 520)); c = lerp(c, col(.34, .40, .18), moss * .7); return h, c, .72 + st * .12 + a * .08 + g * .2, 12, metal, None
    if n == 'ashlar':       # a wall of rough blocks
        d, i, uv = courses(6, 4, 531, .30, .016, .007, 10); g = sm(.007, .001, d); a = fbm(10, 7, 532, .58); face = 0
        dd, q, rr = cells(16, 533, 1, 1); q = q[..., 0]; ga, gb = rs(534).uniform(-1, 1, (2, len(rr))); face = blur(rr[q] * .5 - dd[..., 0] * .3, 2.); h = sm(0, .035, d) * .9 + face * .55 + a * .45 - g * .5 + (i[..., 0] - .5) * .5; v = i[..., 0] - .5; h2 = h - blur(h, 20); c = grey(.68 + v * .20 + h2 * .16 + a * .12) * lerp(np.array([1.03, .94, .83]), np.array([.96, .96, .95]), i[..., 1]); c = lerp(c, col(.60, .55, .47) * (1 + fbm(90, 3, 535) * .4)[..., None], g * .85); li = sm(.2, .32, fbm(6, 6, 536, .6)); c = lerp(c, col(.50, .52, .30), li * .35); return h, c, .88 + 0 * xx, 15, metal, None
    if n == 'rusty':        # old iron: paint left in islands
        a = fbm(11, 6, 541, .58); paint = sm(-.16, -.11, a); rim = np.clip(sm(-.24, -.16, a) - paint, 0, 1); ru = fbm(18, 6, 542, .62); b = fbm(4, 4, 543); run = sm(.1, .5, fbm(44, 3, 544, fy=2)); h = paint * .28 + ru * .5 * (1 - paint) + rim * .10; c = np.stack([.42 + .26 * ru + b * .06, .22 + .16 * ru + b * .03, .12 + .08 * ru], -1); c = lerp(c, grey(.84 + b * .07 - run * .16), paint); c = lerp(c, col(.30, .16, .10), rim * .6); return h, c, .86 - paint * .36 + run * .1, 11, metal, None
    if n == 'soil': d, i, r = cells(26, 551, 1); q = i[..., 0]; peb = sm(.42, .10, d[..., 0]) * (r[q] > .55); a = fbm(6, 7, 552); f = fbm(60, 4, 553, .7); h = a * .5 + f * .3 + peb * .7; c = np.stack([.40 + a * .16 + f * .12, .31 + a * .13 + f * .10, .21 + a * .09 + f * .07], -1); c = lerp(c, grey(.60 + (r[q] - .7) * .5, (1, .95, .87)), peb * .9); return h, c, .93 - peb * .15, 11, metal, None
    if n == 'quay':         # a working dock: poured slabs, broken edges, oil, tyre marks, patches
        d, i, uv = courses(2, 2, 561, .02, .004, .0015, 8); g = sm(.006, .002, d); a = fbm(5, 8, 562, .55); ag = cells(90, 563)[0][..., 0]; worn = sm(-.05, .3, fbm(4, 6, 564)); ch = sm(.022, .0, d + fbm(22, 5, 565) * .030) * sm(-.05, .15, fbm(6, 4, 566)); cr = cracks(3, 567, .010, -.02); oil = sm(.20, .34, fbm(3, 6, 568, .45)); ty = sm(.10, .28, fbm(26, 3, 569, fy=2)) * np.exp(-(((xx - .31 + .02 * np.sin(yy * 6.28)) / .035) ** 2)) + sm(.10, .28, fbm(26, 3, 570, fy=2)) * np.exp(-(((xx - .72 - .03 * np.sin(yy * 6.28)) / .035) ** 2)); h = a * .30 - g * 1.1 - ch * .55 - cr * .6 + sm(.4, .1, ag) * worn * .22 + fbm(120, 2, 571) * .05; c = grey(.66 + a * .17 + sm(.4, .1, ag) * worn * .08 - cr * .16 + (i[..., 0] - .5) * .08, (1, .98, .945)); c = c * (1 - .15 * oil - .17 * ty)[..., None]; c = lerp(c, col(.25, .23, .20), g * .85); return h, c, .86 - oil * .12 - ty * .05, 11, metal, None
    if n == 'bark': w = fbm(3, 4, 301, fy=2) * .08; a = fbm(7, 5, 302, .6, fy=22); ring = np.sin((yy * 13 + fbm(5, 4, 303) * .8) * 2 * np.pi); s_ = sm(-.6, .9, ring); fib = fbm(60, 4, 304, .65, fy=5); h = s_ * .8 + fib * .4 + a * .3; c = grey(.50 + s_ * .16 + fib * .22 + a * .12, (1.03, .88, .70)); return h, c, .92 + 0 * xx, 13, metal, None
    if n == 'wicker': k = 14; X, Y = xx * k, yy * k * 2; o = (np.floor(X).astype(int) + np.floor(Y).astype(int)) % 2; u, v = X % 1 - .5, Y % 1 - .5; a_ = np.sqrt(np.maximum(0, 1 - (v / .5) ** 2)) * (.55 + .45 * np.cos(u * np.pi)) * (o == 0); b_ = np.sqrt(np.maximum(0, 1 - (u / .30) ** 2)) * .8 * (o == 1); h = np.maximum(a_, b_); f = fbm(90, 3, 572, fy=20); rr = rs(573).uniform(0, 1, (k * 2, k))[np.floor(Y).astype(int) % (2 * k), np.floor(X).astype(int) % k]; c = grey((.45 + .45 * h) * (.88 + .24 * rr) + f * .08, (1., .80, .55)); return h * 1.4, c, .78 + 0 * xx, 12, metal, None
    if n == 'mosaic':
        d, i, r = cells(30, 581, .42); q = i[..., 0]; e = d[..., 1] - d[..., 0]; g = sm(.16, .08, e); a = fbm(40, 4, 582); h = sm(.05, .35, e) * .7 + (r[q] - .5) * .3 - g * .4 + a * .05; c = grey(.80 + (r[q] - .5) * .34 + a * .05); c = lerp(c, col(.52, .47, .40), g); return h, c, .34 + (r[q] * .2) + g * .5, 11, metal, None
    if n in ('trunk', 'shingle', 'endgrain', 'earth'): import wood_tex; h, c, rough, s = dict(trunk=wood_tex.bark, shingle=wood_tex.shingle, endgrain=wood_tex.endgrain, earth=wood_tex.earth)[n](); return h, c, rough, s, metal, None
    import surf_art; return surf_art.draw(n)
def tiles():                # half-round roof tiles for roofs far away; near ones are built
    m, k = 9, 7; best = np.full((N, N), -9., np.float32); idv = np.zeros((N, N)); rr = rs(5).uniform(0, 1, (k, m, 2)); X = xx * m; Y = yy * k
    for o in (1, 0):
        q = np.floor(Y).astype(int) - o; fy = Y - q
        for kind in (0, 1):
            sh = .5 * kind; i = np.floor(X + sh).astype(int); u = X + sh - i - .5; j = rr[q % k, i % m, 0]; prof = np.sqrt(np.maximum(0, 1 - (u / .47) ** 2)); hh = np.where(fy < 1.10 + (j - .5) * .12, (prof * .62 if kind else .34 - prof * .34) + fy * .30 + (j - .5) * .10, -9); on = hh > best; best = np.where(on, hh, best); idv = np.where(on, rr[q % k, i % m, 1], idv)
    a = fbm(14, 6, 52); li = sm(.2, .32, fbm(7, 6, 53, .6)); h = best * 1.9 + a * .12; sh = sm(-.10, .35, h - blur(h, 16) + .16); c = grey(.78 + (idv - .5) * .34 + a * .16) * (.45 + .55 * sh)[..., None]; c = lerp(c, col(.62, .60, .42), li * .35); return h, c, .74 + a * .12, 11, 0 * xx, None
def planks(paint):
    k = 6; i = np.floor(xx * k).astype(int); u = (xx * k) % 1; r = rs(6).uniform(0, 1, (k, 4)); y2 = (yy + r[i, 0]) % 1; e = np.minimum(np.minimum(u, 1 - u) / k, np.minimum(y2, 1 - y2)); g = sm(.0055, .001, e); round_ = sm(0, .012, e); grain = np.zeros((N, N), np.float32); ring = np.zeros((N, N), np.float32)
    for j in range(k):
        m = i == j; kn = rs(60 + j); wx = fbm(4, 4, 70 + j, fy=2) * .035; kx, ky, kr = (j + kn.uniform(.25, .75)) / k, kn.uniform(0, 1), kn.uniform(.008, .016); dy = (yy - ky + .5) % 1 - .5; dk = np.hypot((xx - kx), dy * .55); pull = np.exp(-(dk / .03) ** 2) * .02 * np.sign(xx - kx); w = fbm(56, 5, 60 + j, .66, fy=2, x=(xx + wx + pull) % 1); rg = np.sin((xx + wx + pull) * 2 * np.pi * 46 + fbm(3, 3, 80 + j) * 5) * .5; knot = sm(kr, kr * .6, dk); w = w * (1 - knot) + knot * -.6; grain[m] = w[m]; ring[m] = rg[m]
    nails = np.zeros((N, N), np.float32)
    for q in (.25, .75): nails = np.maximum(nails, sm(.0045, .003, np.hypot(np.abs(u - q) / k, np.abs((y2 + .5) % 1 - .5) - .014)))
    h = round_ * .7 - g * .8 + grain * .42 + ring * .05 + (r[i, 1] - .5) * .25 - nails * .4; wood = grey(.66 + grain * .34 + ring * .07 + (r[i, 1] - .5) * .24, (1.03, .97, .90)); wood = wood * (1 - .72 * g)[..., None]; wood = lerp(wood, col(.25, .20, .17), nails * .8); rough = .74 + grain * .16
    if not paint: return h, wood, rough, 10, 0 * xx, None
    a = fbm(17, 6, 90, .60) + grain * .16 + sm(.012, .0, e) * .13; off = sm(.29, .34, a); lip = np.clip(sm(.25, .30, a) - off, 0, 1); al = cracks(16, 95, .02, -.1) * .5; p = grey(.88 + grain * .05 + (r[i, 1] - .5) * .06 + fbm(5, 5, 92) * .06 - al * .12); p = p * (1 - .7 * g)[..., None]; bare = np.stack([.60 + grain * .30, .46 + grain * .24, .33 + grain * .18], -1) * (1 - .7 * g)[..., None]; c = lerp(p, bare, off); c = c * (1 - lip * .12)[..., None]; h = round_ * .7 - g * .8 + grain * (.14 + .3 * off) + (1 - off) * .22 - al * .1; return h, c, .50 + off * .32 + grain * .08, 11, 0 * xx, None
def leaves():
    rng = rs(14); h = np.zeros((N, N), np.float32); tone = np.zeros((N, N), np.float32)
    for q in range(1500):
        x, y, an, l = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(0, 6.28), rng.uniform(26, 52); R = int(l) + 1; oy, ox = np.mgrid[-R:R + 1, -R:R + 1]; u = (ox * np.cos(an) + oy * np.sin(an)) / l; v = (-ox * np.sin(an) + oy * np.cos(an)) / (l * .40); m = np.abs(v) < (1 - u * u) * np.clip(1.1 - u * .25, 0, 1); vein = np.abs(np.sin((u * 1.0 - np.abs(v) * .5) * 16)) < .16; z = q / 1500 + .22 * (1 - np.abs(v)) - .12 * (np.abs(v) < .06) - .03 * vein; Y, X = (oy + int(y)) % N, (ox + int(x)) % N; on = m & (z > h[Y, X]); h[Y[on], X[on]] = z[on]; w = rng.uniform(-1, 1); tone[Y[on], X[on]] = (w - .6 * (np.abs(v) < .05) - .15 * vein)[on]
    c = np.stack([.40 + tone * .11, .56 + tone * .09, .22 + tone * .05], -1) * (.25 + .95 * h)[..., None]; return h * 1.8, c, .52 + 0 * xx, 6, 0 * xx, None
def finish(n):
    h, c, rough, s, metal, alpha = lay(n); q_ = dict(setts=.55, slabs=.42, paving=.42).get(n, 0); c = c * (1 - q_) + np.asarray(c).mean((0, 1)) * q_       # floors stay quiet, so that what walks on them is seen
    s = s * N / 1024; bl = 2 * np.pi; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * s; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * s; z = 1 / np.sqrt(gx * gx + gy * gy + 1); ao = np.clip(1 - (blur(h, 12) - h) * .8 - (blur(h, 4) - h) * 1.0, .22, 1)
    I = lambda *q: (np.clip(np.stack([v + 0 * xx for v in q], -1), 0, 1) * 255 + .5).astype(np.uint8); H = (h - h.min()) / (np.ptp(h) + 1e-6) if alpha is None else alpha; return I(c[..., 0], c[..., 1], c[..., 2]), I(-gx * z * .5 + .5, gy * z * .5 + .5, rough), I(ao, H, metal)
def one(n):
    o = []; D = os.environ.get('SURF', '/tmp/surf'); os.makedirs(D, exist_ok=True)
    fine = n in ('grass', 'sand', 'leaves', 'soil', 'cloth', 'canvas')
    for k, (im, q) in enumerate(zip(finish(n), (74, 66, 70) if fine else (76, 60, 74) if n in SOFT else (80, 80, 80))): im = Image.fromarray(im); (im if k < 2 or n in ART else im.resize((N // 2, N // 2), Image.BOX)).save(f'{D}/{n}_{"abc"[k]}.webp', quality=q, method=5)
    return n
SOFT = {'grass', 'sand', 'mosaic', 'cliff', 'rock', 'endgrain', 'canvas', 'earth', 'soil', 'plaster', 'trunk', 'cloth', 'bark'}        # noisy ones, where a smaller picture looks the same
def pack():
    D = os.environ.get('SURF', '/tmp/surf'); J, B = {}, b''
    for n in LAYERS:
        J[n] = []
        if n in ('paving', 'leaves'): continue        # no place shows them any more
        for k in 'abc': b = open(f'{D}/{n}_{k}.webp', 'rb').read(); J[n].append([len(B), len(b)]); B += b
    h = json.dumps(dict(names=LAYERS, at=J)).encode(); h += b' ' * (-len(h) % 4); open('public/surf.bin', 'wb').write(struct.pack('<I', len(h)) + h + B); print('surf.bin', round(len(B) / 1e6, 2), 'MB')
def swap(names):
    """these surfaces anew inside public/surf.bin, all others as they are"""
    b = open('public/surf.bin', 'rb').read(); n = struct.unpack('<I', b[:4])[0]; J = json.loads(b[4:4 + n]); D = b[4 + n:]; d = os.environ.get('SURF', '/tmp/surf'); at, B = {}, b''
    for k, L in J['at'].items():
        at[k] = []
        for i, (o, l) in enumerate(L): q = open(f'{d}/{k}_{"abc"[i]}.webp', 'rb').read() if k in names else D[o:o + l]; at[k].append([len(B), len(q)]); B += q
    for k in names:
        if k not in at: at[k] = []; [at[k].append([len(B), len(q)]) or (B := B + q) for i in range(3) for q in [open(f'{d}/{k}_{"abc"[i]}.webp', 'rb').read()]]
    J['at'] = at; h = json.dumps(J).encode(); h += b' ' * (-len(h) % 4); open('public/surf.bin', 'wb').write(struct.pack('<I', len(h)) + h + B); print('surf.bin', round(len(B) / 1e6, 2), 'MB')
def sheet(names, out, k='a', w=512): cols = min(4, len(names)); o = Image.new('RGB', (cols * w, -(-len(names) // cols) * w)); D = os.environ.get('SURF', '/tmp/surf'); [o.paste(Image.open(f'{D}/{n}_{k}.webp').convert('RGB').resize((w, w)), (i % cols * w, i // cols * w)) for i, n in enumerate(names)]; o.save(out, quality=88)
if __name__ == '__main__':
    names = [n for n in sys.argv[1:] if n in LAYERS or n == 'tin'] or LAYERS
    with mp.Pool(4) as p:
        for n in p.imap_unordered(one, names): print(n, end=' ', flush=True)
    if 'swap' in sys.argv: swap(names)
    elif 'nopack' not in sys.argv: pack()
