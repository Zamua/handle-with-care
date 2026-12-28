"""The surfaces with cut-outs: leaves and flowers, stains, shop signs and posters, and the goods seen behind windows. Used by surf.py. Cells are named in ATLAS: x, y, w, h in 0..1 from the bottom left."""
import numpy as np, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from textures import *
from textures import N, xx, yy
from scipy.ndimage import distance_transform_edt, gaussian_filter
ATLAS = {'branch': (27, 0, .5, .5, .5), 'bougain': (27, .5, .5, .5, .5), 'frond': (27, 0, 0, .25, .5), 'ivy': (27, .25, 0, .25, .5), 'tuft': (27, .5, .25, .25, .25), 'daisy': (27, .75, .25, .25, .25), 'olive': (27, .5, 0, .25, .25), 'weed': (27, .75, 0, .25, .25),
         'drip1': (28, 0, .5, .25, .5), 'drip2': (28, .25, .5, .25, .5), 'bricks': (28, .5, .5, .5, .5), 'oil': (28, 0, .25, .25, .25), 'moss': (28, .25, .25, .25, .25), 'rust': (28, .5, 0, .25, .5), 'litter': (28, .75, .25, .25, .25), 'cover': (28, 0, 0, .25, .25), 'grate': (28, .25, 0, .25, .25), 'splat': (28, .75, 0, .25, .25)}
def cell(k, up=1): l, x, y, w, h = ATLAS[k]; return slice(int(round((1 - y - h) * N)), int(round((1 - y) * N))), slice(int(round(x * N)), int(round((x + w) * N)))
class Leafs:
    def __init__(s, k): s.y, s.x = cell(k); s.h, s.w = s.y.stop - s.y.start, s.x.stop - s.x.start; s.z = np.full((s.h, s.w), -9., np.float32); s.c = np.zeros((s.h, s.w, 3), np.float32); s.g = np.zeros((s.h, s.w), np.float32)
    def leaf(s, x, y, a, l, w, z, c, kind='leaf', vein=.12):
        """x, y from the bottom left in cell pixels, a: which way it points (0 right, 90 up)"""
        a = math.radians(a); y = s.h - y; cx, cy = x + math.cos(a) * l / 2, y - math.sin(a) * l / 2; R = int(max(l, w) * .75) + 3; x0, x1, y0, y1 = max(0, int(cx) - R), min(s.w, int(cx) + R), max(0, int(cy) - R), min(s.h, int(cy) + R)
        if x1 <= x0 or y1 <= y0: return
        Y, X = np.mgrid[y0:y1, x0:x1]; dx, dy = X - cx, cy - Y; u = (dx * math.cos(a) + dy * math.sin(a)) / (l / 2); v = (-dx * math.sin(a) + dy * math.cos(a)) / (w / 2)
        P = {'leaf': lambda u: np.clip(1 - u * u, 0, 1) ** .8 * (1.1 - .28 * u), 'heart': lambda u: np.clip(1 - np.abs(u) ** 2.6, 0, 1) ** .7 * (1.1 - .5 * u), 'blade': lambda u: np.clip(1 - np.clip(u, -1, 1), 0, 2) ** .7 * .6 * (u > -1), 'petal': lambda u: np.clip(1 - u * u, 0, 1) ** .5 * (1 + .35 * u), 'stem': lambda u: (np.abs(u) < 1) * 1.}[kind](u); m = (np.abs(v) < P) & (np.abs(u) <= 1); q = np.abs(v) / np.maximum(P, 1e-3)
        ve = np.exp(-(v * w / 2 / 1.1) ** 2) * (l > 14) + .5 * (np.abs(np.sin((u - np.abs(v) * .45) * (6 + l * .10))) < .16) * (l > 34); hh = z + .30 * (1 - q * q) - .08 * ve; o = m & (hh > s.z[y0:y1, x0:x1]); shade = 1 + (.10 * np.sign(v) - .16 * (1 - q) + vein * 1.6 * ve + .16 * u) * (kind != 'stem'); s.z[y0:y1, x0:x1][o] = hh[o]; s.c[y0:y1, x0:x1][o] = (np.array(c)[None, None] * shade[..., None])[o]
    def put(s, H, C, A): on = s.z > -8; H[s.y, s.x] = np.where(on, s.z, 0); C[s.y, s.x] = s.c; A[s.y, s.x] = on
def spread(C, A):
    """colour runs out under the see-through part, so that small mips keep it"""
    i = distance_transform_edt(~A, return_distances=False, return_indices=True); return C[i[0], i[1]]
G1, G2, G3 = (.30, .44, .14), (.40, .55, .18), (.22, .36, .13)
def pick(r, *c): a = np.array(c[r.integers(len(c))]); return a * r.uniform(.82, 1.18) * r.uniform(.94, 1.06, 3)
def sprigs():
    H = np.zeros((N, N), np.float32); C = np.zeros((N, N, 3), np.float32); A = np.zeros((N, N), bool); q = N / 1024
    L = Leafs('branch'); r = np.random.default_rng(1)
    def twig(L, x, y, a, l, n, sz, cols, kind='leaf', wr=.5, wood=(.34, .25, .17), depth=0, z=0., bend=0.):
        px, py = x, y
        for k in range(12): a2 = a + bend * k; L.leaf(px, py, a2, l / 12 * 1.25, max(2., (4.5 - depth * 1.2) * (1 - k / 16)) * q, z + .3, wood, 'stem'); px += math.cos(math.radians(a2)) * l / 12; py += math.sin(math.radians(a2)) * l / 12
        for k in range(n): t = (k + .6) / n; a2 = a + bend * 12 * t; X = x + math.cos(math.radians(a + bend * 6 * t)) * l * t; Y = y + math.sin(math.radians(a + bend * 6 * t)) * l * t; sd = 1 if k % 2 else -1; s = sz * r.uniform(.75, 1.15) * (1 - .35 * t); L.leaf(X, Y, a2 + sd * r.uniform(35, 70), s, s * wr, z + r.uniform(0, .8), pick(r, *cols), kind)
        L.leaf(px, py, a + bend * 12 + r.uniform(-15, 15), sz * .8, sz * .8 * wr, z + .8, pick(r, *cols), kind)
    twig(L, 256 * q, 8 * q, 90, 440 * q, 15, 86 * q, (G1, G2, G3), z=.4)
    for k in range(6): sd = 1 if k % 2 else -1; twig(L, 256 * q, (60 + k * 54) * q, 90 - sd * (52 - k * 3), (215 - k * 14) * q, 11, 80 * q, (G1, G2, G3), depth=1, z=r.uniform(0, .4), bend=sd * 1.)
    L.put(H, C, A)
    L = Leafs('bougain'); MG = ((.78, .10, .42), (.86, .20, .50), (.66, .06, .36))
    for k in range(7):
        a = 90 + (k - 3) * 21; l = r.uniform(330, 440) * q * (1 - abs(k - 3) * .06); twig(L, 256 * q, 6 * q, a, l, 9, 50 * q, (G1, G3), 'heart', .75, z=.0, bend=(3 - k) * .8)
        for m in range(17):
            t = r.uniform(.25, 1); X = 256 * q + math.cos(math.radians(a)) * l * t + r.normal(0, 26) * q; Y = math.sin(math.radians(a)) * l * t + r.normal(0, 26) * q; b = r.uniform(0, 360); cc = pick(r, *MG)
            for j in range(3): L.leaf(X, Y, b + j * 120 + r.uniform(-14, 14), 40 * q, 34 * q, .8 + r.uniform(0, .6), cc, 'heart', .06)
            L.leaf(X - 3 * q, Y, 0, 7 * q, 7 * q, 2.4, (.95, .93, .70), 'petal')
    L.put(H, C, A)
    L = Leafs('frond')      # one feather of a palm leaf
    for k in range(70):
        t = k / 69; y = (6 + t * 440) * q
        for sd in (-1, 1): ln = (118 * math.sin(math.pi * min(1, .20 + t * .72)) ** .8 + 8) * q; L.leaf(128 * q, y, 90 - sd * (72 - 48 * t) + r.uniform(-4, 4), ln, 11.5 * q, .3 + t * .4 + r.uniform(0, .25), pick(r, (.34, .50, .15), (.44, .58, .20), (.28, .43, .14)), 'leaf')
    L.leaf(128 * q, 0, 90, 490 * q, 7 * q, 2., (.58, .60, .28), 'blade'); L.put(H, C, A)
    L = Leafs('ivy')
    for k, (x, top, ln, a) in enumerate(((128, 0, 495, 0), (96, 6, 400, -5), (163, 10, 430, 5), (70, 34, 250, -9), (190, 28, 300, 8), (46, 66, 150, -14), (212, 60, 170, 13), (118, 60, 330, -9), (146, 90, 360, 9))): twig(L, x * q, (511 - top) * q, -90 + a + r.uniform(-2, 2), ln * q, max(6, int(ln / 27)), 47 * q, (G3, G1, (.26, .40, .16)), 'heart', .88, (.30, .22, .15), 1, r.uniform(0, .5))
    L.put(H, C, A)
    L = Leafs('tuft'); [L.leaf((128 + r.normal(0, 30)) * q, 0, 90 + r.normal(0, 24), r.uniform(110, 250) * q, r.uniform(7, 12) * q, r.uniform(0, 1), pick(r, (.46, .56, .20), (.38, .50, .17), (.66, .62, .32)), 'blade') for _ in range(75)]; L.put(H, C, A)
    L = Leafs('daisy'); [L.leaf((128 + r.normal(0, 34)) * q, 0, 90 + r.normal(0, 25), r.uniform(70, 170) * q, 9 * q, r.uniform(0, .6), pick(r, G2, G1), 'blade') for _ in range(50)]
    for _ in range(17):
        X, Y, cc, b = r.uniform(26, 230) * q, r.uniform(90, 232) * q, [(.93, .91, .84), (.95, .75, .22), (.90, .42, .30), (.80, .55, .85)][r.integers(4)], r.uniform(0, 60); L.leaf(X, Y - 70 * q, 90, 70 * q, 3 * q, .7, G2, 'stem')
        for j in range(8): L.leaf(X, Y, b + j * 45, 19 * q, 10 * q, 1.4 + j * .02, cc, 'petal', .04)
        L.leaf(X - 5 * q, Y, 0, 10 * q, 10 * q, 2.6, (.86, .60, .12), 'petal')
    L.put(H, C, A)
    L = Leafs('olive')
    for k in range(6): twig(L, 128 * q, 4 * q, 90 + (k - 2.5) * 23, r.uniform(170, 225) * q, 13, 44 * q, ((.44, .52, .32), (.36, .46, .26), (.54, .60, .42)), 'leaf', .30, (.40, .33, .26), 1)
    L.put(H, C, A)
    L = Leafs('weed')
    for k in range(26): a = 90 + r.normal(0, 40); l = r.uniform(90, 200) * q; L.leaf(128 * q, 2 * q, a, l, r.uniform(26, 44) * q, r.uniform(0, 1), pick(r, G2, G1, (.44, .50, .16)), 'leaf')
    L.put(H, C, A)
    e = 8; al = np.clip(.5 + (distance_transform_edt(A) - distance_transform_edt(~A)) / (2 * e * q), 0, 1); C = spread(C, A); H = np.where(A, H, 0); return H, C, .50 + 0 * xx, 8, 0 * xx, al
def stains():
    H = np.zeros((N, N), np.float32); C = np.full((N, N, 3), .3, np.float32); A = np.zeros((N, N), np.float32); Rg = np.full((N, N), .85, np.float32); Mt = np.zeros((N, N), np.float32)
    def loc(k): sy, sx = cell(k); h, w = sy.stop - sy.start, sx.stop - sx.start; v, u = np.mgrid[0:h, 0:w]; return sy, sx, (u + .5) / w, 1 - (v + .5) / h
    f1, f2, f3, st = fbm(6, 7, 601, .6), fbm(20, 6, 602, .6), fbm(3, 6, 603), fbm(60, 4, 604, fy=2)
    for k, sd in (('drip1', 0), ('drip2', 7)):
        sy, sx, u, v = loc(k); L = np.interp(u, np.linspace(0, 1, 40), np.random.default_rng(610 + sd).uniform(.0, 1, 40) ** 1.7 * .8 + .12); e = sm(0, .09, u) * sm(1, .91, u); a = sm(1 - L - .04, 1 - L * .35, v) * (.55 + .9 * st[sy, sx]) + sm(.80, 1., v) * .6; A[sy, sx] = np.clip(a * e, 0, 1) * .80; C[sy, sx] = grey(.17 + f2[sy, sx] * .06, (1.05, .97, .84)); Rg[sy, sx] = .8
    sy, sx, u, v = loc('rust'); r = np.random.default_rng(620); a = 0 * u
    for _ in range(9): x, l, w = r.uniform(.2, .8), r.uniform(.3, .95), r.uniform(.02, .07); a = np.maximum(a, np.exp(-((u - x + f1[sy, sx] * .03) / (w * (1 + (1 - v) * .8))) ** 2) * sm(1 - l, 1 - l * .3, v))
    A[sy, sx] = np.clip(a * (.75 + .8 * st[sy, sx]) * sm(1, .97, v), 0, 1) * .85; C[sy, sx] = np.stack([.42 + f2[sy, sx] * .12, .21 + f2[sy, sx] * .07, .10 + 0 * u], -1)
    sy, sx, u, v = loc('bricks'); d = np.hypot((u - .5) / .46, (v - .5) / .42) + f1[sy, sx] * .75; inside = sm(.84, .80, d); import surf; bh, bc, *_ = surf.lay('brick'); bb = bc[sy, sx] * np.array([.80, .46, .34]); rim = sm(.74, .82, d); H[sy, sx] = (bh[sy, sx] * .5 - .9) * (1 - rim) + rim * .1; C[sy, sx] = lerp(bb, grey(.72 + f2[sy, sx] * .1, (1, .96, .9)), rim); A[sy, sx] = inside; Rg[sy, sx] = .9
    sy, sx, u, v = loc('oil'); d = np.hypot(u - .5, v - .5) * 2 + f1[sy, sx] * .8; A[sy, sx] = sm(.80, .55, d) * .8 + sm(.95, .8, d) * .15 * (d < .95); C[sy, sx] = .10; Rg[sy, sx] = .22 + .3 * sm(.3, .8, d)
    sy, sx, u, v = loc('moss'); d = np.hypot(u - .5, v - .5) * 2 + f1[sy, sx] * 1.1; m = sm(.78, .60, d + f2[sy, sx] * .5); A[sy, sx] = m; C[sy, sx] = np.stack([.30 + f2[sy, sx] * .16, .38 + f2[sy, sx] * .16, .13 + f2[sy, sx] * .06], -1); H[sy, sx] = m * .8 + f2[sy, sx] * .5; Rg[sy, sx] = .95
    sy, sx, u, v = loc('splat'); r = np.random.default_rng(640); a = sm(.42, .38, np.hypot(u - .5, v - .5) + f1[sy, sx] * .25)
    for _ in range(26): t, q, s = r.uniform(0, 6.28), r.uniform(.26, .47), r.uniform(.006, .035); a = np.maximum(a, sm(s, s * .8, np.hypot(u - .5 - math.cos(t) * q, v - .5 - math.sin(t) * q)))
    A[sy, sx] = a; C[sy, sx] = .88; H[sy, sx] = a * .3; Rg[sy, sx] = .45
    L = Leafs('litter'); r = np.random.default_rng(650); [L.leaf(r.uniform(10, L.w - 30), r.uniform(20, L.h - 20), r.uniform(0, 360), r.uniform(14, 32) * N / 1024, r.uniform(7, 13) * N / 1024, r.uniform(0, 1), pick(r, (.55, .40, .18), (.44, .30, .14), (.50, .50, .22), (.78, .14, .44), (.62, .20, .14)), 'leaf') for _ in range(46)]; on = L.z > -8; C[L.y, L.x] = spread(L.c, on); A[L.y, L.x] = on; H[L.y, L.x] = np.where(on, L.z, 0) * .6
    # iron: a manhole cover with a fish on it, and a drain
    sy, sx, u, v = loc('cover'); x, y = (u - .5) * 2, (v - .5) * 2; R = np.hypot(x, y); t = np.arctan2(y, x); ring = sm(.03, .01, np.abs(R - .88)) + sm(.02, .005, np.abs(R - .60)); lug = (np.abs(((t * 24 / 6.283) % 1) - .5) < .28) * (R > .64) * (R < .82); fish = ((x / .40) ** 2 + (y / .17) ** 2 < 1) | ((x > .30) & (x < .52) & (np.abs(y) < (x - .28) * .9)); eye = np.hypot(x + .24, y - .04) < .035; hh = ring * .6 + lug * .5 + (fish & ~eye) * .5; hh = gaussian_filter(hh, .8); H[sy, sx] = hh * 1.6 - 1.5 * sm(.02, .0, np.abs(R - .945)); w = sm(.2, .5, hh); C[sy, sx] = grey(.20 + .22 * w + f2[sy, sx] * .06, (1.03, .97, .90)); A[sy, sx] = R < .985; Rg[sy, sx] = .62 - .28 * w; Mt[sy, sx] = .8
    sy, sx, u, v = loc('grate'); fr = np.maximum(np.abs(u - .5), np.abs(v - .5)) * 2; bar = np.abs(((u * 9) % 1) - .5) < .27; rim = fr > .86; mid = np.abs(v - .5) < .04; on = bar | rim | mid; H[sy, sx] = gaussian_filter(on * 2.2, .7); C[sy, sx] = grey(np.where(on, .26 + f2[sy, sx] * .08, .02), (1.03, .97, .9)); A[sy, sx] = fr < .985; Rg[sy, sx] = np.where(on, .45, .95); Mt[sy, sx] = on * .8
    return H, C, Rg, 9, Mt, A
# ---- drawn things
K = 2
def F(s, f='lilita'):
    from signs import ttf; return ImageFont.truetype(ttf(f), int(s * K * N / 1024))      # what each shop is lettered in: bake/fonts
def fit(t, s, w, f):
    while max(F(s, f).getlength(q) for q in t.split('\n')) > w * K * N / 1024: s -= 1
    return s
class Pic:
    def __init__(s): s.im = Image.new('RGBA', (N * K, N * K), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im); s.m = Image.new('L', (N * K, N * K), 0); s.md = ImageDraw.Draw(s.m); s.at_ = (0, 0)
    q = property(lambda s: K * N / 1024)
    def P(s, *p): return [(v + s.at_[i % 2]) * s.q for i, v in enumerate(p)]
    def rect(s, x, y, w, h, c, r=0, o=None, ow=0, z=None): s.d.rounded_rectangle(s.P(x, y, x + w, y + h), r * s.q, c, o, int(ow * s.q)); z is not None and s.md.rounded_rectangle(s.P(x, y, x + w, y + h), r * s.q, z)
    def ell(s, x, y, w, h, c, o=None, ow=0, z=None): s.d.ellipse(s.P(x, y, x + w, y + h), c, o, int(ow * s.q)); z is not None and s.md.ellipse(s.P(x, y, x + w, y + h), z)
    def poly(s, p, c, z=None): p = s.P(*p); s.d.polygon(p, c); z is not None and s.md.polygon(p, z)
    def line(s, p, c, w=3): s.d.line(s.P(*p), c, max(1, int(w * s.q)), 'curve')
    def text(s, x, y, t, sz, c, f='lilita', a='mm', st=0, sc=None, z=None): s.d.text(s.P(x, y), t, c, F(sz, f), a, stroke_width=int(st * s.q), stroke_fill=sc, align='center'); z is not None and s.md.text(s.P(x, y), t, z, F(sz, f), a, align='center')
    def out(s): i = np.asarray(s.im.resize((N, N), Image.LANCZOS)).astype(np.float32) / 255; h = np.asarray(s.m.resize((N, N), Image.LANCZOS)).astype(np.float32) / 255; on = i[..., 3] > .5; return h, spread(i[..., :3], on) if not on.all() else i[..., :3], i[..., 3]
NAVY, CREAM, RED, TEAL, OCH, INK, GRN, PINK, SKY = '#243656', '#f0e2bf', '#b8412f', '#2f7d7c', '#d69a35', '#2a2420', '#5c7a3a', '#cf7d7a', '#7fb0bd'
SIGNS = {}
def signs():
    p = Pic()
    def board(k, x, y, w, h, bg, fg, t, sz, sub=None, icon=None, r=14, f='chonburi', sh=None):
        SIGNS[k] = (29, x / 1024, 1 - (y + h) / 1024, w / 1024, h / 1024); p.at_ = (x, y); p.rect(2, 2, w - 4, h - 4, bg, r, z=90); p.rect(10, 10, w - 20, h - 20, None, r * .7, fg, 3); L = w * .5 + (h * .33 if icon else 0); sz_ = sz; sz = fit(t, sz, w - 40 - (h * 1.15 if icon else 0), f); [p.text(L - i * .5, h * (.42 if sub else .50) + i * .5, t, sz, sh, f) for i in range(9, 2, -1) if sh]; p.text(L, h * (.42 if sub else .50), t, sz, fg, f, z=200); sz = sz_
        if sub: p.text(L, h * .78, sub, sz * .34, fg, 'rubik', z=140)
        if icon: icon(h * .62, h * .5, h * .30, fg, bg)
    def fish(x, y, s, c, b): p.ell(x - s, y - s * .55, s * 1.7, s * 1.1, c, z=200); p.poly([x + s * .5, y, x + s * 1.2, y - s * .6, x + s * 1.2, y + s * .6], c, 200); p.ell(x - s * .7, y - s * .25, s * .22, s * .22, b)
    def bun(x, y, s, c, b): p.d.pieslice(p.P(x - s, y - s * .9, x + s, y + s * .9), 180, 360, c); p.rect(x - s, y + s * .1, s * 2, s * .4, c, s * .2, z=200); [p.line([x - s * .5 + i * s * .5, y - s * .5, x - s * .3 + i * s * .5, y - s * .2], b, 4) for i in range(3)]
    def cup(x, y, s, c, b): p.rect(x - s * .8, y - s * .3, s * 1.4, s * .9, c, s * .3, z=200); p.ell(x + s * .35, y - s * .15, s * .6, s * .5, None, c, 6); [p.line([x - s * .5 + i * s * .4, y - s * .5, x - s * .4 + i * s * .4, y - s * .75, x - s * .5 + i * s * .4, y - s], c, 4) for i in range(3)]
    def knot(x, y, s, c, b): p.ell(x - s, y - s * .6, s * 1.2, s * 1.2, None, c, 9); p.ell(x - s * .2, y - s * .6, s * 1.2, s * 1.2, None, c, 9)
    def bulb(x, y, s, c, b): p.ell(x - s * .7, y - s, s * 1.4, s * 1.4, c, z=200); p.rect(x - s * .3, y + s * .4, s * .6, s * .5, c, 4, z=200)
    def comb(x, y, s, c, b): p.rect(x - s, y - s * .6, s * 2, s * .4, c, 6, z=200); [p.rect(x - s + i * s * .3, y - s * .4, s * .16, s, c, 3, z=200) for i in range(7)]
    board('fish', 0, 0, 512, 128, NAVY, CREAM, 'WET FISH', 64, 'DRY FISH ON REQUEST', fish, f='rye', sh='#b8412f'); board('buns', 512, 0, 512, 128, RED, CREAM, 'Buns', 70, 'STILL WARM, MOSTLY', bun, f='oleo', sh='#6e1f18'); board('tea', 0, 128, 512, 128, TEAL, CREAM, 'TEA & LATER', 56, 'SIT DOWN', cup, f='limelight', sh='#174a4a'); board('rope', 512, 128, 512, 128, OCH, INK, 'KNOTS', 70, 'TIED WHILE YOU WAIT', knot, f='bevan'); board('lamp', 0, 256, 512, 128, CREAM, NAVY, 'LIGHT & SON', 56, 'LAMPS, WICKS, BULBS', bulb, f='elsie', sh='#d6a56a'); board('hair', 512, 256, 512, 128, PINK, INK, 'GILLS TRIMMED', 48, 'HAIR IF YOU HAVE IT', comb, f='ribeye')
    # posters 192 x 256
    def poster(k, i, bg, f): x = i * 192; SIGNS[k] = (29, x / 1024, 1 - 640 / 1024, 192 / 1024, 256 / 1024); p.at_ = (x, 384); p.rect(3, 3, 186, 250, bg, 2, z=60); f(); p.at_ = (0, 0)
    poster('dance', 0, '#e6b23c', lambda: (p.ell(46, 26, 100, 100, RED), p.poly([38, 158, 96, 70, 154, 158], NAVY), p.ell(80, 50, 32, 32, CREAM), p.text(96, 192, 'HARBOUR\nDANCE', 26, INK, 'limelight'), p.text(96, 236, 'BRING BOTH FEET', 14, INK, 'rubik')))
    poster('stowe', 1, '#2f5bb0', lambda: (p.rect(34, 40, 124, 84, '#f3f3ee', 6), p.rect(46, 56, 100, 68, '#2f5bb0'), [p.rect(48, 60 + 12 * i, 96, 7, '#f3f3ee') for i in range(5)], p.text(96, 154, 'STOWE', 42, '#ffffff', 'stencil'), p.text(96, 184, 'SELF STORAGE', 18, '#ffffff', 'rubik'), p.text(96, 220, 'YOUR THINGS,\nBUT FURTHER AWAY', 14, '#ffd84a', 'rubik')))
    poster('regatta', 2, '#8ec3c6', lambda: (p.poly([40, 150, 96, 36, 96, 150], CREAM), p.poly([102, 150, 102, 54, 150, 150], RED), p.d.pieslice(p.P(34, 126, 160, 190), 0, 180, NAVY), p.rect(3, 172, 186, 12, TEAL), p.text(96, 206, 'REGATTA', 34, NAVY, 'chonburi'), p.text(96, 234, 'ALL BOATS LOSE A LITTLE', 11, NAVY, 'rubik')))
    poster('lost', 3, '#efe6d0', lambda: (p.text(96, 34, 'LOST', 54, RED, 'chalk'), p.rect(36, 62, 120, 92, '#b9c7c0', 3), p.ell(66, 82, 62, 54, '#c98d4a'), p.poly([72, 92, 78, 68, 90, 86], '#c98d4a'), p.poly([106, 86, 118, 68, 122, 92], '#c98d4a'), p.ell(80, 100, 8, 10, INK), p.ell(106, 100, 8, 10, INK), p.text(96, 178, 'CAT. ANSWERS TO\nNOTHING.', 16, INK, 'rubik'), [p.rect(8 + i * 22.5, 212, 18, 40, '#ffffff', 0, '#999999', 1) for i in range(8)]))
    poster('nopark', 4, '#d8d3c4', lambda: (p.ell(36, 24, 120, 120, RED), p.ell(54, 42, 84, 84, '#f4f1e8'), p.line([62, 116, 130, 52], RED, 16), p.rect(70, 78, 52, 22, NAVY, 6), p.ell(76, 94, 12, 12, INK), p.ell(104, 94, 12, 12, INK), p.text(96, 176, 'NO PARKING', 34, INK, 'staat'), p.text(96, 206, 'ABOVE ROOFS', 34, INK, 'staat'), p.text(96, 234, 'EXCEPT GERALD', 13, INK, 'rubik')))
    # a strip: flags, arrows, number plates, the cable car, a clock face, a grille of a loudspeaker
    SIGNS['cable'] = (29, 0, 1 - 768 / 1024, .5, .125); p.at_ = (0, 640); p.rect(0, 0, 512, 128, NAVY, 10, z=60); p.rect(9, 9, 494, 110, None, 6, OCH, 4); [p.text(256 - i * .5, 52 + i * .5, 'CABLE CAR', 70, '#a83a28', 'alfaslab') for i in range(8, 3, -1)]; p.text(256, 52, 'CABLE CAR', 70, '#fff6d8', 'alfaslab', z=220); p.text(256, 103, 'EVERY SO OFTEN', 21, '#fff6d8', 'rubik', z=140)
    SIGNS['fixes'] = (29, .5, 1 - 768 / 1024, .5, .125); p.at_ = (512, 640); p.rect(0, 0, 512, 128, NAVY, 10, z=60); p.rect(9, 9, 494, 110, None, 6, '#4b6aa0', 4); [p.text(256 - i * .5, 63 + i * .5, 'HOB FIXES IT', 58, '#a83a28', 'alfaslab') for i in range(11, 3, -1)]; p.text(256, 63, 'HOB FIXES IT', 58, '#ffe7ae', 'alfaslab', z=220)
    SIGNS['clock'] = (29, 0, 1 - 1024 / 1024, .25, .25); p.at_ = (0, 768); p.ell(2, 2, 252, 252, '#8a6a34', z=200); p.ell(16, 16, 224, 224, '#efe5cc', z=60); [p.line([128 + 92 * math.sin(a), 128 - 92 * math.cos(a), 128 + 106 * math.sin(a), 128 - 106 * math.cos(a)], INK, 10 if i % 3 == 0 else 5) for i, a in enumerate(np.linspace(0, 2 * math.pi, 13)[:-1])]; p.line([128, 128, 86, 84], INK, 11); p.line([128, 128, 138, 44], INK, 7); p.ell(118, 118, 20, 20, RED)
    SIGNS['speaker'] = (29, .25, 0, .25, .25); p.at_ = (256, 768); p.rect(0, 0, 256, 256, '#3d4250', 24, z=80); [p.ell(24 + i * 27, 24 + j * 27, 17, 17, '#11131a', z=0) for i in range(8) for j in range(8)]
    SIGNS['arrow'] = (29, .5, .125, .25, .125); p.at_ = (512, 768); p.poly([6, 20, 190, 20, 250, 64, 190, 108, 6, 108], OCH, 90); p.text(104, 64, 'HARBOUR', 30, INK, 'bevan', z=180)
    SIGNS['hazard'] = (29, .5, 0, .25, .125); p.at_ = (512, 896); p.rect(0, 0, 256, 128, '#e0a828'); [p.poly([x, 128, x + 32, 128, x + 96, 0, x + 64, 0], INK) for x in range(-128, 256, 64)]
    for i, (k, c) in enumerate((('n7', TEAL), ('n12', RED), ('n9', NAVY), ('n31', GRN))): SIGNS[k] = (29, .75 + (i % 2) * .125, .125 - (i // 2) * .125, .125, .125); p.at_ = (768 + (i % 2) * 128, 768 + (i // 2) * 128); p.rect(4, 4, 120, 120, c, 30, z=90); p.rect(14, 14, 100, 100, None, 22, CREAM, 4); p.text(64, 64, k[1:], 62, CREAM, 'elsie', z=200)
    h, c, a = p.out(); g = fbm(14, 6, 701, .6); wear = sm(.24, .32, g + .12 * fbm(60, 4, 702)); c = c * (.92 + .10 * fbm(5, 6, 703) - .10 * sm(.1, .5, fbm(8, 6, 704)))[..., None]; c = lerp(c, np.array([.62, .55, .45]), wear * .55 * (h > .05)); return h * .8 + g * .05, c, .52 + wear * .3, 5, 0 * xx, a
GOODS = {k: (30, (i % 2) * .5, .75 - (i // 2) * .25, .5, .25) for i, k in enumerate(('jars', 'bread', 'books', 'curtain', 'kitchen', 'tools', 'rolls', 'room'))}
def goods():
    p = Pic(); r = np.random.default_rng(9); R = lambda a, b: float(r.uniform(a, b)); hx = lambda c: '#%02x%02x%02x' % tuple(int(max(0, min(1, v)) * 255) for v in c)
    WC = ['#a84a34', '#d6a13c', '#3f7f7c', '#e2d3ae', '#5f7d3c', '#7a4a6a', '#35557f', '#c97a4a']
    def back(k, wall): i = list(GOODS).index(k); p.at_ = ((i % 2) * 512, (i // 2) * 256); p.rect(0, 0, 512, 256, wall, z=20)
    def shelf(y): p.rect(0, y, 512, 9, '#7a5534', z=230); p.rect(0, y + 9, 512, 7, '#2c1d14')
    back('jars', '#6b5a44')
    for y in (76, 158, 240):
        x = 6
        while x < 496: w, h = R(22, 40), R(34, 60); c = WC[r.integers(8)]; p.rect(x, y - h, w, h, c, 7, z=140); p.rect(x + 4, y - h - 7, w - 8, 9, '#c9a24a', 3, z=160); p.rect(x + 3, y - h * .62, w - 6, h * .34, '#efe4c6', 1); p.rect(x + 3, y - h + 5, 4, h * .8, '#ffffff'); x += w + R(3, 12)
        shelf(y)
    back('bread', '#8a6b47')
    for y in (76, 158, 240):
        x = 6
        while x < 480:
            w = R(34, 70); h = R(24, 34); p.ell(x, y - h, w, h * 1.4, hx((R(.62, .78), R(.40, .50), R(.18, .26))), z=170); [p.line([x + w * t, y - h * .85, x + w * t + 7, y - h * .3], '#e9c98a', 3) for t in (.25, .45, .65)]; x += w + R(2, 9)
        shelf(y)
    back('books', '#4c3a2c')
    for y in (76, 158, 240):
        x = 4
        while x < 500: w, h = R(9, 20), R(44, 66); p.rect(x, y - h, w, h, WC[r.integers(8)], 1, z=int(R(110, 190))); p.rect(x + 2, y - h + 8, w - 4, 4, '#e6c46a'); x += w + (R(8, 30) if r.uniform() < .08 else .6)
        shelf(y)
    back('curtain', '#5a4a40'); [p.rect(i * 16, 0, 9, 256, '#d9cdb0' if i % 2 else '#c7b994', 4, z=140 + 60 * (i % 2)) for i in range(32)]; p.rect(0, 0, 512, 12, '#8a6236', z=255); p.rect(206, 12, 100, 244, '#3a2c24'); p.ell(232, 110, 48, 70, '#8a6f4c'); p.rect(238, 176, 36, 80, '#6a5238', 6)
    back('kitchen', '#c9c3ae'); [p.rect(i * 32 + 1, j * 32 + 1, 30, 30, '#dcd8c6' if (i + j) % 2 else '#7fa7a4', 2, z=60) for i in range(16) for j in range(5)]; p.rect(0, 52, 512, 5, '#6a6a68', z=200)
    for i in range(7): x = 26 + i * 70; s = R(34, 56); p.line([x + s / 2, 54, x + s / 2, 78], '#444444', 4); (p.ell if i % 2 else p.rect)(x, 76, s, s * .9, ['#a8623a', '#50585e', '#b8412f'][i % 3], z=190)
    p.rect(0, 176, 512, 80, '#8a5f3c', z=120); p.rect(0, 170, 512, 10, '#d8cbb0', z=200); [p.rect(12 + i * 100, 190, 88, 56, '#7a5233', 4, '#5a3a24', 3) for i in range(5)]
    back('tools', '#8d7450'); [p.ell(8 + i * 20, 8 + j * 20, 4, 4, '#4a3b28') for i in range(26) for j in range(13)]
    for i in range(11): x = 18 + i * 45; h = R(70, 130); c = ['#8f979c', '#b8412f', '#d69a35', '#5a4632'][r.integers(4)]; y = R(18, 40); p.rect(x + 9, y, 10, h, '#6b4a2c', 4, z=170); p.rect(x, y + h - 22, 30, 24, c, 5, z=210) if i % 3 else p.ell(x - 4, y + h - 16, 38, 38, None, c, 9, z=210)
    p.rect(0, 206, 512, 50, '#6b4a2e', z=140); p.rect(0, 200, 512, 9, '#a07848', z=220)
    back('rolls', '#54483c')
    for y in (80, 165, 250):
        x = 4
        while x < 480: d = R(30, 44); c = WC[r.integers(8)]; p.ell(x, y - d, d, d, c, z=170); p.ell(x + d * .22, y - d * .78, d * .56, d * .56, None, '#00000055', 2); p.ell(x + d * .4, y - d * .6, d * .2, d * .2, '#e8dcc0', z=60); x += d + R(1, 5)
        shelf(y - 2) if y < 240 else None
    back('room', '#8a7258'); [p.rect(i * 26, 0, 12, 170, '#96805f') for i in range(20)]; p.rect(0, 170, 512, 86, '#5f4a38', z=60); p.rect(0, 166, 512, 7, '#b59a70', z=140); p.rect(60, 40, 80, 62, '#c9a24a', 3, z=150); p.rect(68, 48, 64, 46, '#5f8f9c'); p.poly([68, 94, 96, 62, 132, 94], '#4f6e42'); p.rect(210, 30, 120, 226, '#6e4a30', 4, z=150); [p.rect(220, 44 + j * 52, 100, 40, '#2c2018', 2) for j in range(4)]; [p.rect(224 + i * 12, 52 + j * 52, 9, 32, WC[(i * 3 + j) % 8]) for i in range(8) for j in range(4)]; p.line([420, 256, 420, 120], '#3a3a3c', 6); p.poly([384, 122, 456, 122, 440, 78, 400, 78], '#f0d9a0', 200)
    h, c, a = p.out(); c = c * (.95 + .2 * fbm(9, 6, 720))[..., None]; return h, c, .62 + 0 * xx, 4, 0 * xx, np.ones((N, N))
def draw(n): return dict(sprigs=sprigs, stains=stains, signs=signs, goods=goods)[n]()
