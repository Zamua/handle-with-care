# python3 bake/ui.py [names]: the parts the interface is made of -> public/ui/*.webp. Two materials only: worn painted metal for what is pressed or read off, paper and tape for words.
# Every part is a height map lit from the upper left. The frames carry only light, shadow, bare metal and rivets: the color comes from the page, so one picture serves all colors.
import io, os, sys
import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as blur

OUT = 'public/ui/'
L = np.array([-.42, -.62, .66]); L /= np.linalg.norm(L)
STEEL, BRASS, DARK = (.60, .62, .66), (.80, .58, .24), (.17, .18, .21)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(h, w, s, seed, wrap=True):
    n = blur(np.random.default_rng(seed).standard_normal((h, w)), s, mode='wrap' if wrap else 'reflect')
    return n / n.std()


def grid(w, h):
    y, x = np.mgrid[0:h, 0:w] + .5
    return x, y


# how far inside a rounded box, in pixels
def box(x, y, x0, y0, x1, y1, r):
    qx, qy = np.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r, np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r
    return -(np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r)


# light on a surface: plain part, shine, and for metal a sky above and a warm ground below
def lit(H, col, metal, gloss=40, spec=.5):
    gy, gx = np.gradient(H)
    n = np.stack([-gx, -gy, np.ones_like(H)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    d = np.clip(n @ L, 0, 1)
    hv = L + np.array([0, 0, 1]); hv /= np.linalg.norm(hv)
    s = np.clip(n @ hv, 0, 1) ** gloss * spec
    ao = np.clip(1 - np.maximum(blur(H, 5) - H, 0) * .16, .35, 1)
    up = -n[..., 1]
    env = .42 + .75 * ss(-.05, .55, up) + .30 * np.exp(-((up + .42) / .16) ** 2) + .25 * -n[..., 0]
    m = np.asarray(metal)[..., None] if np.ndim(metal) else metal
    base = np.asarray(col, float)
    if base.ndim == 1: base = np.broadcast_to(base, H.shape + (3,))
    c = base * ((.30 + 1.05 * d[..., None]) * (1 - m) + m * (.35 + .5 * d + .75 * env)[..., None])
    return (c + s[..., None] * (1 + .5 * m)) * ao[..., None], d, s, ao


def save(name, rgb, a, q=88):
    im = Image.fromarray((np.dstack([np.clip(rgb, 0, 1), np.clip(a, 0, 1)]) * 255 + .5).astype(np.uint8), 'RGBA')
    im.save(OUT + name + '.webp', quality=q, alpha_quality=95, method=6)
    print(name, im.size, os.path.getsize(OUT + name + '.webp'))


# paint gets no color here, only what the light does to it; opaque where the metal shows
def tint(H, bare, bare_col, inside, name, gloss=30, spec=.35, k=1.1, q=88):
    c, d, s, ao = lit(H, (1, 1, 1), 0, gloss, 0)
    flat = .30 + 1.05 * L[2]
    r = c[..., 0] / flat
    white, black = np.clip((r - 1) * k, 0, .75) + s * .9, np.clip((1 - r) * k, 0, .85)
    a = np.clip(white + black * (1 - white), 0, 1)
    rgb = np.repeat((white / np.maximum(a, 1e-4))[..., None], 3, -1)
    m, *_ = lit(H, bare_col, 1, 50, .5)
    b = np.clip(bare, 0, 1)[..., None]
    rgb = rgb * (1 - b) + m * b
    save(name, rgb, np.maximum(a, b[..., 0]) * inside, q)


def rivets(H, bare, x, y, P, r):
    for px, py in P:
        d = np.hypot(x - px, y - py)
        H += np.where(d < r, np.sqrt(np.maximum(0, 1 - (d / r) ** 2)) * r * .75, 0) - 1.6 * ss(r * 1.55, r * 1.02, d) * (d >= r)
        bare = np.maximum(bare, ss(r + .6, r - .6, d))
    return H, bare


# where paint has come off: along edges, never evenly
def worn(e, N, reach, amount):
    return ss(.0, .35, N * .5 + amount - e / reach)


def plate():  # border-image, slice 40, drawn at 20
    n, c, m = 176, 40, 96
    x, y = grid(n, n)
    d = box(x, y, 0, 0, n, n, 22)
    N = noise(m, m, 2.2, 3) * .75 + noise(m, m, .9, 4) * .4
    N = N[(y.astype(int) - c) % m, (x.astype(int) - c) % m]
    H = 5 * ss(0, 7, d) - 3.2 * ss(11, 15, d) * 1.0 + .10 * N
    H = H + 1.2 * ss(15, 20, d) - .06 * N
    rim = np.minimum(np.abs(d - 9), d + 1.5)
    bare = np.maximum(worn(np.abs(d - 9), N, 7, -.08), worn(d, N, 5, .25)) * .95
    H -= bare * .7
    H, bare = rivets(H, bare, x, y, [(27, 27), (n - 27, 27), (27, n - 27), (n - 27, n - 27)], 6.5)
    tint(H, bare, STEEL, ss(0, 1.4, d), 'plate')


def slot():  # a hollow with a steel lip: bars, counters, windows. Slice 20, drawn at 10
    n = 100
    x, y = grid(n, n)
    d = box(x, y, 0, 0, n, n, 16)
    N = noise(60, 60, 1.6, 9)[(y.astype(int) - 20) % 60, (x.astype(int) - 20) % 60]
    H = 6 * ss(0, 4.5, d) - 9 * ss(6, 11, d) + .12 * N
    a = ss(0, 1.3, d)
    rgb, *_ = lit(H, np.array([.55, .57, .62]) * (1 + .10 * N[..., None]), 1, 50, .6)
    lip = ss(10.5, 8.5, d)
    sh = .75 * ss(24, 8, d - 5 * ss(50, 0, y))  # what the lip throws into the hollow
    A = np.maximum(lip, sh * (1 - lip))
    save('slot', rgb * lip[..., None], A * a)


def cap():  # a round push button: steel ring, rubber gap, painted dome. The second cell is pressed
    n = 224; out = []
    x, y = grid(n, n)
    r = np.hypot(x - n / 2, y - n / 2); th = np.arctan2(y - n / 2, x - n / 2)
    N = noise(n, n, 2.4, 12) * .7 + noise(n, n, 1, 13) * .4
    for press in (0, 1):
        R, G = 109, 91
        H = 9 * ss(R, R - 6, r) - 9 * ss(97, G, r) + .10 * N
        H += (9 - 7 * press) * ss(G - 1, G - 9, r) + (5 if not press else 2.5) * (1 - (r / G) ** 2) * (r < G)
        dome = r < G - 1.5
        ring = ss(G + 4, G + 7, r)
        chips = worn(np.abs(r - (G - 6)), N, 6, .12) * dome
        steel, *_ = lit(H + np.sin(th * 2) * 0, np.array(STEEL) * .80, 1, 50, .6)
        c, dd, s, ao = lit(H, (1, 1, 1), 0, 26, 0)
        q = c[..., 0] / (.30 + 1.05 * L[2])
        gl = .34 * ss(.62, .30, np.hypot((x - n * .44) / n / .74, (y - n * .28) / n / .42)) * (1 - press * .6)
        white = np.clip((q - 1) * 1.2, 0, .7) + gl
        black = np.clip((1 - q) * 1.2, 0, .8) + .22 * press
        a = np.clip(white + black * (1 - white), 0, 1)
        rgb = np.repeat((white / np.maximum(a, 1e-4))[..., None], 3, -1)
        rgb = rgb * (1 - chips[..., None]) + steel * 1.15 * chips[..., None]; a = np.maximum(a, chips)
        gap = 1 - ss(G - 3, G - 1, r) * 1
        rgb = rgb * gap[..., None] + (steel * ring[..., None] + np.array([.03, .035, .045]) * (1 - ring[..., None])) * (1 - gap[..., None])
        a = a * gap + (1 - gap)
        out.append((rgb, a * ss(R + 1, R - .5, r)))
    save('cap', np.hstack([o[0] for o in out]), np.hstack([o[1] for o in out]), 90)


def dial():  # the round window of the weapon, brass, with marks for the way to the next level
    n = 256
    x, y = grid(n, n); r = np.hypot(x - n / 2, y - n / 2); th = np.arctan2(y - n / 2, x - n / 2)
    N = noise(n, n, 2, 21) * .6 + noise(n, n, .9, 22) * .4
    H = 10 * ss(126, 118, r) - 7 * ss(108, 101, r) - 6 * ss(84, 78, r) + .12 * N
    for i in range(8):
        a = i * np.pi / 4 + np.pi / 8; H, _ = rivets(H, 0 * r, x, y, [(n / 2 + 113 * np.cos(a), n / 2 + 113 * np.sin(a))], 4.6)
    col = np.array(BRASS) * (1 + .10 * N[..., None])
    rgb, *_ = lit(H, col, 1, 50, .6)
    groove = ss(104, 101, r) * ss(80, 83, r)          # the ring where the level fills, dark
    inner = ss(80, 77, r)
    navy, *_ = lit(H, (.07, .15, .22), 0, 20, .15)
    glow = np.exp(-((x - n * .5) ** 2 + (y - n * .36) ** 2) / 4200)[..., None] * np.array([.10, .24, .28])
    lines = (.02 * (np.abs(((x + y) % 14) - 7) < 1.2))[..., None]
    rgb = rgb * (1 - groove[..., None] - inner[..., None]) + np.array([.04, .05, .07]) * groove[..., None] + (navy + glow + lines) * inner[..., None]
    save('dial', rgb, ss(127, 125.4, r), 90)


def drum(M=10, PR=95, name="drum"):  # the wheel of weapons, ten places; drum11: one more, for the clam
    n = 1000
    x, y = grid(n, n); X, Y = x - n / 2, y - n / 2; r = np.hypot(X, Y); th = np.arctan2(Y, X)
    N = noise(n, n, 2.6, 31) * .6 + noise(n, n, 1, 32) * .4; B = noise(n, n, 30, 33)
    H = 11 * ss(498, 486, r) - 8 * ss(470, 462, r) + .10 * N; bare = ss(462, 466, r)
    brass = bare.copy()
    pk = np.full((n, n), 1e9); RR = 350
    for i in range(M):
        a = i * 2 * np.pi / M - np.pi / 2; pk = np.minimum(pk, np.hypot(X - RR * np.cos(a), Y - RR * np.sin(a)))
    H += 6 * ss(PR + 12, PR + 5, pk) - 14 * ss(PR + 1, PR - 7, pk)
    hub = r - 16; H += 9 * ss(196, 186, hub) - 12 * ss(176, 166, hub)
    ringb = np.maximum(ss(PR + 13, PR + 10, pk) * ss(PR - 6, PR - 2, pk), ss(198, 194, hub) * ss(164, 170, hub)); brass = np.maximum(brass, ringb)
    P = [(n / 2 + d * np.cos((i + .5) * 2 * np.pi / M - np.pi / 2), n / 2 + d * np.sin((i + .5) * 2 * np.pi / M - np.pi / 2)) for d in (432, 252) for i in range(M)]
    H, rv = rivets(H, 0 * r, x, y, P, 9)
    chips = np.maximum.reduce([worn(np.abs(pk - PR - 13), N, 9, .0), worn(np.abs(r - 461), N, 9, .0), worn(np.abs(hub - 199), N, 9, .0), .8 * (N * .5 + B * .45 > 1.55)])
    paint = np.array([.085, .22, .30]) * (1 + .10 * B[..., None] + .03 * N[..., None])
    well = np.maximum(ss(PR - 2, PR - 8, pk), ss(170, 164, hub))
    paint = paint * (1 - well[..., None]) + np.array([.035, .075, .11]) * well[..., None]
    p, *_ = lit(H, paint * 1.25, 0, 24, .22); s, *_ = lit(H, np.array(STEEL) * .8, 1, 50, .5); b, *_ = lit(H, np.array(BRASS) * (1 + .1 * N[..., None]), 1, 50, .55)
    ch = np.maximum(chips * (1 - brass) * (1 - well), rv)[..., None]; rgb = p * (1 - ch) + s * ch; rgb = rgb * (1 - brass[..., None]) + b * brass[..., None]
    save(name, rgb, ss(499, 497, r), 84)


def grunge():  # laid over flat paint, 256, repeats
    n = 256
    B, M, F = noise(n, n, 26, 41), noise(n, n, 5, 42), noise(n, n, .8, 43)
    v = .040 * B + .018 * M + .016 * F
    rng = np.random.default_rng(44)
    im = Image.new('L', (n * 3, n * 3), 0); dr = ImageDraw.Draw(im)
    for _ in range(26):
        px, py = rng.uniform(n, 2 * n, 2); a = rng.normal(-.5, .5); l = rng.uniform(8, 46)
        for ox in (-n, 0, n):
            for oy in (-n, 0, n): dr.line([(px + ox, py + oy), (px + ox + np.cos(a) * l, py + oy + np.sin(a) * l)], fill=int(rng.uniform(60, 150)), width=1)
    sc = np.asarray(im)[n:2 * n, n:2 * n] / 255
    v = v + .20 * sc - .10 * np.roll(sc, 1, 0)
    a = np.clip(np.abs(v), 0, 1); save('grunge', np.repeat((v > 0).astype(float)[..., None], 3, -1), a, 60)


def label():  # a parcel label, border-image: slice 32, drawn at 16, edges repeat every 64
    n, c, m = 192, 32, 128
    x, y = grid(n, n)
    N = noise(m, m, 2.2, 51)[(y.astype(int) - c) % m, (x.astype(int) - c) % m]
    d = box(x, y, 3, 3, n - 3, n - 3, 9) + N * .45
    a = ss(0, 1.4, d)
    paper = np.array([.985, .945, .845]) * (1 + .012 * N[..., None]) - .05 * ss(14, 0, d)[..., None]
    k = ((x + y) % 32) / 32; band = ss(5, 6, d) * ss(15, 14, d)
    red, blue = (k > .06) & (k < .44), (k > .56) & (k < .94)
    ink = band * (N * .3 + .92).clip(.55, 1)
    for on, col in ((red, (.86, .25, .16)), (blue, (.10, .36, .50))):
        w = (ink * on)[..., None]; paper = paper * (1 - w) + np.array(col) * w
    save('label', paper, a, 90)


def tape():  # brown parcel tape with torn ends: slice 44 left and right, drawn at 22
    w, h, c = 88 + 256, 104, 44
    x, y = grid(w, h); rng = np.random.default_rng(61)
    def torn(s):
        p = np.interp(np.arange(h), np.linspace(0, h, 15), np.where(np.arange(15) % 2, 3, 17) + rng.uniform(-3, 4, 15)); return p[:, None] + 0 * x
    d = np.minimum(x - torn(0), w - x - torn(1)); d = np.minimum(d, np.minimum(y - 3, h - 3 - y))
    F = noise(h, 256, (.5, 22), 62)[:, (x[0].astype(int) - c) % 256]; W = noise(h, 256, (9, 5), 63)[:, (x[0].astype(int) - c) % 256]
    H = F * .10 + W * .8
    col = np.array([.80, .59, .35]) * (1 + .035 * F[..., None] + .03 * W[..., None])
    rgb, *_ = lit(H, col, 0, 18, .22); rgb *= 1.02
    e = ss(12, 0, np.minimum(y - 3, h - 3 - y))[..., None]; rgb = rgb * (1 - .16 * e) + .10 * ss(3, 0, np.abs(y - 9))[..., None]
    save('tape', rgb, ss(0, 1.6, d) * .97, 86)


def stamp():  # the frame of a postage stamp, 200, open in the middle
    n = 200
    x, y = grid(n, n); d = np.minimum.reduce([x - 6, y - 6, n - 6 - x, n - 6 - y]); a = ss(0, 1.4, d)
    s = (n - 12) / 11
    for i in range(12):
        p = 6 + i * s
        for q in ((p, 6), (p, n - 6), (6, p), (n - 6, p)): a = np.minimum(a, ss(4.6, 6.0, np.hypot(x - q[0], y - q[1])))
    hole = ss(21, 23, d); line = ss(20.2, 21, d) * ss(24, 23, d)
    N = noise(n, n, 1.5, 71)[..., None]; rgb = np.array([.985, .955, .875]) * (1 + .01 * N); rgb = rgb * (1 - line[..., None]) + np.array([.10, .20, .27]) * line[..., None]
    save('stamp', rgb, a * (1 - ss(23, 24, d)), 90)


def girder():  # the boss's bar: a steel beam with danger stripes at both ends. Slice 0 88, drawn at 44
    w, h = 88 * 2 + 128, 84
    x, y = grid(w, h); d = box(x, y, 0, 0, w, h, 14)
    N = noise(h, 128, 2, 81)[:, (x[0].astype(int) - 88) % 128]
    win = box(x, y, 74, 20, w - 74, h - 20, 8)
    H = 6 * ss(0, 6, d) + .12 * N + 4 * ss(-9, -5, win) - 11 * ss(-3, 3, win); end = ss(-8, -10, win)
    k = ((x * np.where(x < w / 2, 1, -1) + y) % 40) / 40; st = ss(.02, .06, k) * ss(.52, .48, k)
    col = np.where(st[..., None] > .5, np.array([1.0, .72, .10]), np.array([.13, .13, .15])) * (1 + .06 * N[..., None])
    p, *_ = lit(H, col, 0, 26, .3); s, *_ = lit(H, np.array(STEEL) * (.92 + .1 * N[..., None]), 1, 50, .5)
    ch = np.maximum(worn(d, N, 7, .32), worn(np.abs(win + 9), N, 6, .1)) * end; H2, rv = rivets(H, 0 * x, x, y, [(16, h / 2), (w - 16, h / 2)], 8)
    m = np.maximum(np.maximum(1 - end, ch), rv)[..., None]; s2, *_ = lit(H2, STEEL, 1, 50, .6); s = np.where(rv[..., None] > .5, s2, s)
    rgb = p * (1 - m) + s * m; a = ss(0, 1.4, d)
    hollow = ss(1, 3, win); sh = .7 * ss(20, 2, win - 4 * ss(h, 0, y)); rgb = rgb * (1 - hollow[..., None]); a = a * (1 - hollow) + sh * hollow
    save('girder', rgb, a, 90)


def nut():  # a hexagon nut: the level of a weapon
    n = 224; k = n / 128
    x, y = grid(n, n); X, Y = (x - n / 2) / k, (y - n / 2) / k; d = 54 - np.maximum.reduce([np.abs(X * np.cos(a) + Y * np.sin(a)) for a in (0, np.pi / 3, 2 * np.pi / 3)]); r = np.hypot(X, Y)
    N = noise(n, n, 2.2, 91); H = k * (7 * ss(0, 8, d) + 3 * ss(60, 48, r) - 9 * ss(43, 37, r)) + .12 * N
    rgb, *_ = lit(H, np.array(BRASS) * (1.05 + .08 * N[..., None]), 1, 50, .6); i = ss(39, 36, r)[..., None]; rgb = rgb * (1 - i) + np.array([.06, .10, .14]) * i
    save('nut', rgb, ss(0, .9, d), 90)


def knob():  # the grip of a slider and of the stick, brass, milled
    n = 128
    x, y = grid(n, n); r = np.hypot(x - 64, y - 64); th = np.arctan2(y - 64, x - 64); N = noise(n, n, 2, 95)
    t = ss(-.4, .4, np.cos(th * 20)); e = 62 - 3 * (1 - t); H = 9 * ss(e, e - 9, r) - 4 * ss(42, 35, r) + 2.4 * t * ss(42, 48, r) + 4 * (1 - (r / 36) ** 2) * (r < 36) + .06 * N
    rgb, *_ = lit(H, np.array(BRASS) * (1.05 + .05 * N[..., None]), 1, 50, .6); save('knob', rgb, ss(0, 1.3, e - r), 90)


def bracket():  # what closes round the target: four corners of a brass clamp
    n = 144
    x, y = grid(n, n); X, Y = np.abs(x - n / 2), np.abs(y - n / 2); m = np.maximum(X, Y)
    d = np.minimum(np.minimum(66 - m, m - 53), np.minimum(X, Y) - 26); d = np.minimum(d, 112 - X - Y)
    H = 6 * ss(0, 6, d); rgb, *_ = lit(H, (1.0, .74, .20), .5, 40, .6); o = ss(-4, -2.5, d); i = ss(0, 1.4, d)[..., None]
    save('bracket', rgb * i + np.array([.05, .06, .08]) * (1 - i), o, 90)


def font(px):
    f = TTFont('pwa/lilita.woff2'); f.flavor = None; b = io.BytesIO(); f.save(b); b.seek(0); return ImageFont.truetype(b, px)


# the name of the game as a shop sign: thick tin letters, painted, worn at the edges, standing on a dark plate cut to their shape
def logo():
    W, HH = 2100, 460; F, S = font(300), font(196)
    a, b = Image.new('L', (W, HH), 0), Image.new('L', (W, HH), 0); da, db = ImageDraw.Draw(a), ImageDraw.Draw(b); X = 60
    for t, f, dr, dy, gap in (('HOB', F, da, 0, 4), ('&', S, db, 52, 6), ('DENNIS', F, da, 0, 0)):
        for ch in t: dr.text((X, 60 + dy), ch, font=f, fill=255); X += f.getlength(ch) + 5
        X += gap
    W = int(X + 60); y, x = np.mgrid[0:HH, 0:W]; A, B = (np.asarray(i)[:, :W] / 255 for i in (a, b)); M = np.maximum(A, B)
    di = edt(M > .5); do = edt(M <= .5); N = noise(HH, W, 2.6, 101) * .7 + noise(HH, W, 1.1, 102) * .4; C = noise(HH, W, 24, 103)
    H = 15 * np.sqrt(np.clip(1 - (1 - np.clip(di / 17, 0, 1)) ** 2, 0, 1)) + .10 * N
    t = np.clip((y - 90) / 250, 0, 1)[..., None]
    white = np.array([1.0, .965, .86]) * (1 - t) + np.array([1.0, .86, .60]) * t; amber = np.array([1.0, .80, .20]) * (1 - t) + np.array([.98, .50, .10]) * t
    col = (white * A[..., None] + amber * B[..., None]) / np.maximum(M, 1e-3)[..., None]
    p, *_ = lit(H, col * 1.02, 0, 22, .35); s, *_ = lit(H, np.array(STEEL) * .7, 1, 40, .4)
    ch = np.maximum(worn(np.abs(di - 5), N, 9, -.28), (N * .55 + C * .4 > 1.78) * 1.)[..., None] * .85; p = p * (1 - ch) + s * ch
    # behind: an orange edge that goes down, and round everything the plate
    ext = np.zeros_like(M)
    for k in range(20): ext = np.maximum(ext, np.roll(M, k, 0))
    ed = edt(np.maximum(ext, 0) <= .5); back = ss(20, 18.5, ed); g = edt(ed < 19)
    HB = 7 * ss(0, 7, g) - 4 * ss(8, 12, g) + .1 * N; q, *_ = lit(HB, np.array([.075, .19, .26]) * (1.25 + .08 * C[..., None]), 0, 24, .3); w = worn(np.abs(g - 6), N, 6, -.05)[..., None]; q2, *_ = lit(HB, STEEL, 1, 50, .5); q = q * (1 - w) + q2 * w
    q *= (1 - .6 * np.clip(blur(np.roll(ext, 10, 0), 9), 0, 1))[..., None]
    e = np.array([.80, .27, .07]) * (.75 + .4 * (1 - t)) * (1 + .05 * N[..., None]); rgb = q * (1 - ext[..., None]) + e * ext[..., None]
    rgb = rgb * (1 - M[..., None]) + p * M[..., None]; ys = np.where((back > 0).any(1))[0]; xs = np.where((back > 0).any(0))[0]
    rgb, back = rgb[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], back[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]; save('logo', rgb, back, 88)


ALL = dict(plate=plate, slot=slot, cap=cap, dial=dial, drum=drum, drum11=lambda: drum(11, 86, "drum11"), grunge=grunge, label=label, tape=tape, stamp=stamp, girder=girder, nut=nut, knob=knob, bracket=bracket, logo=logo)
os.makedirs(OUT, exist_ok=True)
for k in sys.argv[1:] or ALL: ALL[k]()
