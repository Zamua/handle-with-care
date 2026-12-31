"""Whistle Mountain: snow, a town on a slope, a railway that goes round and round. python3 bake/snow.py [quick] -> public/snow.bin
x right (east), z towards the south, y up, cloud lies in the valley at about 8. The mountain stands round (0, 0).
The way goes: snowdrift, short slide, village, ski lift, the long run on the board (snow_run.py, west of everything else), yard, old viaduct, cable, train (built at y 300, the world goes past it), turntable at the top."""
import sys, os
from worldkit import *
HERE = os.path.dirname(os.path.abspath(__file__)); part = lambda f: exec(compile(open(os.path.join(HERE, f)).read(), f, 'exec'), globals())
exec(open(os.path.join(HERE, 'quay.py')).read().split('# ================================================================ the ground')[0])
cos, sin, pi = math.cos, math.sin, math.pi
from scipy.spatial import cKDTree
SNOW, SNOWP, ICE = M('grass', '#ffffff', 3.), M('plaster', '#eef4ff', 2.4), M('grass', '#d4ecff', 3., wear=1.)
TIMB, TIMBD, REDR = M('planks', '#a8693f', 1.6), M('planks', '#6d4630', 1.6), M('tiles', '#c8402f', 2.2)
STONEW, SLEEP, RAILM = M('ashlar', '#a9a7ae', 3.), M('planks', '#5a4334', 1.2), M('steel', '#aeb6c0', 1.5)
def through(pts, k=12):
    """the same curve as the game's rails: centripetal Catmull-Rom"""
    p = [np.array(q, float) for q in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; o = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t0 = 0.; t1 = t0 + np.linalg.norm(b - a) ** .5; t2 = t1 + np.linalg.norm(c - b) ** .5; t3 = t2 + np.linalg.norm(d - c) ** .5
        for t in np.linspace(t1, t2, k, endpoint=False): A1 = (t1 - t) / (t1 - t0) * a + (t - t0) / (t1 - t0) * b; A2 = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; A3 = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d; B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; o.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
    return np.array(o + [p[-2]])
def even(P, step=.5):
    """a line in equal steps: points, and how far along each one is"""
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; s = np.linspace(0, L[-1], max(2, int(L[-1] / step))); return np.stack([np.interp(s, L, P[:, i]) for i in range(3)], 1), s

# ================================================================ the mountain
class Run:
    """a slide: a trough down the mountain. jumps: (where the ground ends, how long the hole is, how deep)"""
    def __init__(s, id, pts, w, jumps=()): s.id, s.w, s.jumps = id, w, jumps; s.P, s.s = even(through(pts)); s.len = s.s[-1]; s.T = cKDTree(s.P[:, [0, 2]]); d = np.gradient(s.P, axis=0); s.d = d / np.linalg.norm(d[:, [0, 2]], axis=1, keepdims=True)
    def wide(s, l): return np.full(np.shape(l), float(s.w))
    def ice(s, l, P): return 1.
    def near(s, x, z):
        sh = np.shape(x); q = np.c_[np.ravel(x), np.ravel(z)]; D, i = s.T.query(q); e = q - s.P[i][:, [0, 2]]; along = (e * s.d[i][:, [0, 2]]).sum(1); side = e[:, 0] * -s.d[i][:, 2] + e[:, 1] * s.d[i][:, 0]; return D.reshape(sh), (s.s[i] + along).reshape(sh), side.reshape(sh), (s.P[i][:, 1] + along * s.d[i][:, 1]).reshape(sh)
    def top(s, x, z):
        """height of the ground of the slide there"""
        D, l, a, y = s.near(x, z); a = np.abs(a); y = y + np.minimum(np.maximum(a - s.w * .62, 0) ** 2 * .16, 3.2)
        for at, gap, deep in s.jumps: y = y + 1.5 * np.clip((l - at + 9) / 9, 0, 1) ** 2 * (l < at) - deep * ((l >= at) & (l < at + gap)) - .2 * np.clip(1 - (l - at - gap) / 6, 0, 1) * (l >= at + gap)
        return D, l, y
RING, RINGY = 62., 128.       # the railway goes round the mountain here
S1 = Run('s1', [(8, 106, 101), (-4, 103, 101), (-18, 98.8, 97), (-30, 96.4, 91), (-38, 96, 87)], 5.)
part('snow_run.py'); part('snow_slopes.py')      # S2, and the slopes for the races
part('vast_snow.py'); RUNS = [S1, S2, S3, *SLOPES]
PADS = [(24, 101, 17, 10, 106.), (-58, 75, 23, 17, 96.), (-10, -121, 26, 18.5, 30.), (0, 4, 33, 40, 150.), (99, -124, 9, 8, 30.), (-82, 64, 7, 7, 96.), (PEAK[0], PEAK[2], 9, 8, PEAK[1])]       # x, z, half size, height: flat ground
part('snow_climb.py')
RR = [0, 44, 70, 100, 130, 172, 240, 330]; HH = [152, 150, 118, 84, 50, 6, -26, -40]
LOOPX, LOOPZ, LOOPR = (9., -27.), -100., 18.       # the railway bends through the yard, out of one tunnel and into the other
G0, G1 = 50., 77.       # wider than he can jump, glide and grab (23.4 m, dev/reach.mjs): it takes the ring
def ground(x, z):
    p = np.stack([x, np.zeros_like(x), z], -1); R = np.hypot(x, z); an = np.arctan2(x, z); h = np.interp(R + 7 * np.sin(an * 3 + 1) + 5 * np.sin(an * 7), RR, HH) + noise(p, .035) * 9 * np.clip((R - 44) / 20, 0, 1) + noise(p, .11) * 2.4 * np.clip((R - 44) / 20, 0, 1)
    v = np.hypot((x - 60) / 34, (z + 130) / 26); h = h - 46 * np.clip(1.25 - v, 0, 1) ** .7
    west = x < -120; h[west] = np.maximum(h[west], backridge(x[west], z[west]))
    h = massif(x, z, h); q, t = land(x, z)
    for a, b, c, e, y in PADS: q.append(np.hypot(np.maximum(np.abs(x - a) - c + 4, 0), np.maximum(np.abs(z - b) - e + 4, 0)) - 4); t.append(np.full(np.shape(x), y))
    for r_ in RUNS: D, l, y = r_.top(x, z); q.append(np.maximum(D - r_.wide(l) * 1.35, 0)); t.append(y)
    q.append(np.maximum(np.abs(R - RING) - 3.6, 0)); t.append(np.full(np.shape(x), RINGY)); D, y = climb_near(x, z); q.append(np.maximum(D - 3.9, 0)); t.append(y)
    q = np.maximum(np.stack(q), 0); w = 1 / (q + .02) ** 4; f = (w * np.stack(t)).sum(0) / w.sum(0); k = np.clip(1 - q.min(0) / 55, 0, 1); k = .9 * k * k * (3 - 2 * k); h = h * (1 - k) + f * k; k = np.clip(1 - q.min(0) / 13, 0, 1); k = k * k * (3 - 2 * k); h = h * (1 - k) + f * k
    h = np.where((x > 15.6) & (x < 95.6), np.minimum(h, np.where(np.abs(z + 124) < 3.6, 29.2, 30. + np.maximum(np.abs(z + 124) - 5, 0) * 1.4 + np.maximum(np.abs(z + 124) - 15, 0) * 1.2)), h)       # the old bridge stays free of snow, and the snow beside it is level with its walls
    c = np.clip((x - 47) / 5, 0, 1) * np.clip((91 - x) / 5, 0, 1); h = np.minimum(h, np.where(c > 0, 11 + np.maximum(np.abs(z + 124) - 15, 0) * 2.4 + 45 * (1 - c), 999))       # under the gap it goes down deep, and there is no way round on the slope
    for m in LOOPX: d = np.abs(x - m); h = np.where((z > -104) & (z < -93.4), np.where(d < 4.4, np.minimum(h, 29.96), h), h)       # the tunnels of the yard
    return h
def off(x, z):
    """how far from ground that is made to be walked on"""
    return np.minimum.reduce([np.maximum(q, 0) for q in land(x, z)[0]] + [np.hypot(np.maximum(np.abs(x - a) - c, 0), np.maximum(np.abs(z - b) - e, 0)) for a, b, c, e, _ in PADS] + [(lambda n: np.maximum(n[0] - r_.wide(n[1]) * 1.3, 0))(r_.near(x, z)) for r_ in RUNS])
def was(f, *a):
    """what f says of the mountain without the slopes for the races: whatever is thrown at random asks this, so that it falls where it always has"""
    r_, w_ = RUNS[:], WEST[:]; RUNS[:], WEST[:] = r_[:3], w_[:1]
    try: return f(*a)
    finally: RUNS[:], WEST[:] = r_, w_
def icy(P):
    k = lakeice(P)
    for r_ in RUNS: D, l, a, y = r_.near(P[:, 0], P[:, 2]); k = np.maximum(k, np.clip((r_.wide(l) * .74 - np.abs(a)) / 1.2, 0, 1) * np.clip(l / 5, 0, 1) * np.clip((r_.len - l) / 6, 0, 1) * r_.ice(l, P))
    return k
def patch(x0, z0, n, a):
    """a square of the mountain with n x n fields, and a hem that hides the seams"""
    k = np.linspace(0, a, n + 1); X, Z = np.meshgrid(x0 + k, z0 + k, indexing='ij'); Y = ground(X, Z); e = .35; N = np.stack([ground(X - e, Z) - ground(X + e, Z), np.full(X.shape, 2 * e), ground(X, Z - e) - ground(X, Z + e)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); m = n + 1; i, j = [q.ravel() for q in np.meshgrid(np.arange(n), np.arange(n), indexing='ij')]; A, B, C, D = i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j
    P = np.stack([X, Y, Z], -1).reshape(-1, 3); T = np.r_[np.c_[A, B, C], np.c_[A, C, D]]; ic = icy(P); way = off(P[T].mean(1)[:, 0], P[T].mean(1)[:, 2]) < 1.2; tint = np.array([1., 1., 1.]) * (1 - ic[:, None]) + np.array([.86, .95, 1.]) * ic[:, None]
    for q, tag in ((way, 3), (~way, 7)):
        if q.any(): u, t = np.unique(T[q], return_inverse=True); W.tag = tag; W.mesh(P[u], t.reshape(-1, 3), P[u][:, [0, 2]], SNOW, n=N.reshape(-1, 3)[u], tint=tint[u], wear=ic[u])
    W.tag = None; r_ = np.r_[np.arange(m) * m, (m - 1) * m + np.arange(1, m), (np.arange(m - 1) * m + m - 1)[::-1], np.arange(1, m - 1)[::-1]]; lo = P[r_] - V(0, 1.6 if n > 8 else 5, 0); k = len(r_); q = np.arange(k); nx = (q + 1) % k; W.mesh(np.r_[P[r_], lo], np.r_[np.c_[q, nx, q + k], np.c_[nx, nx + k, q + k], np.c_[q, q + k, nx], np.c_[nx, q + k, nx + k]], np.r_[P[r_], lo][:, [0, 2]], SNOW, n=np.tile(N.reshape(-1, 3)[r_], (2, 1)), solid=False)
def mountain(step=1.25):
    for x0 in range(-240, 240, 20):
        for z0 in range(-240, 240, 20):
            g = np.linspace(0, 20, 9); X, Z = np.meshgrid(x0 + g, z0 + g); d = min(float(off(X, Z).min()), float(np.abs(np.hypot(X, Z) - RING).min()) + 1, float(climb_near(X, Z)[0].min()) + 1); n = 16 if d < 5 else 8 if d < 26 else 4 if math.hypot(x0 + 10, z0 + 10) < 190 else 2
            W.group = 'main' if d < 60 else 'far'; patch(x0, z0, n, 20.)
    for x0 in range(-240, 240, 20):
        for z0 in range(240, 360, 20): W.group = 'far'; patch(x0, z0, 4 if z0 < 300 and x0 < 40 else 2, 20.)
    W.group = 'main'; westside(patch)
gy = lambda x, z: float(ground(np.array([float(x)]), np.array([float(z)]))[0])

# ================================================================ things of the mountain
PINEM, PINESN = M('bark', '#4f7f68', 1.6), M('plaster', '#f2f6ff', 2.4)
def skirt(x, y, z, r, h, m, n, q, droop=.16, thick=0.):
    """one storey of a pine: a cone whose hem is all points, low between them"""
    k = 2 * n; t = np.arange(k) * pi / n + q.uniform(0, 6.28); R_ = r * np.where(np.arange(k) % 2 == 0, q.uniform(.92, 1.12, k), q.uniform(.62, .74, k)); yy = np.where(np.arange(k) % 2 == 0, -droop * r, .06 * r) + thick
    hem = np.stack([x + np.sin(t) * R_, y + yy, z + np.cos(t) * R_], 1); mid = np.stack([x + np.sin(t) * R_ * .5, y + h * .40 + thick + yy * .1, z + np.cos(t) * R_ * .5], 1); P = np.r_[hem, mid, [[x, y + h + thick, z]]]; a = np.arange(k); b = (a + 1) % k
    W.mesh(P, np.r_[np.c_[a, b, a + k], np.c_[b, b + k, a + k], np.c_[a + k, b + k, np.full(k, 2 * k)]], np.c_[np.r_[t, t, 0] * r * .6, np.r_[np.zeros(k), np.full(k, h * .6), h]], m)
def pine(x, z, s=1., seed=0, y=None, trunk=True):
    y = gy(x, z) if y is None else y; q = np.random.RandomState(seed); n = 3 if W.low else 5
    with W.set(solid=False):
        W.cyl((x, y - .6, z), .20 * s, 1.9 * s, TIMBD, 6)
        for i in range(n): u = 1.66 if n < 5 else 1.; c = 5 if n < 5 else 7 if i < 3 else 6; r_ = (1.85 - i * .33 * u) * s; h = y + (.85 + i * .92 * u) * s; skirt(x, h, z, r_, 1.55 * u * s, PINEM, c, np.random.RandomState(seed * 9 + i)); skirt(x, h, z, r_ * .86, 1.50 * u * s, PINESN, c, np.random.RandomState(seed * 9 + i), .10, .13 * s * u ** 2.4)
    if trunk: tree(x, y, z, s)
def tree(x, y, z, s):
    with W.set(show=False): W.cyl((x, y - 1, z), .42 * s, 5 * s, TIMB, 8, cap=False)
for i_ in range(4): W.kind(f'pine{i_}', lambda w, i_=i_: pine(0, 0, 1., i_ + 3, 0., trunk=False), far=420, near=34, cast=True, big=True)
def fence(pts, y=None, h=1.0):
    for (a, b), (c, d) in zip(pts, pts[1:]):
        n = max(1, round(math.hypot(c - a, d - b) / 2.)); f = lambda t: (a + (c - a) * t, (gy(a + (c - a) * t, b + (d - b) * t) if y is None else y), b + (d - b) * t)
        for i in range(n + 1): p = f(i / n); W.box((p[0], p[1] - .3, p[2]), (.14, h + .4, .14), TIMB, solid=False)
        for i in range(n): p, q_ = f(i / n), f((i + 1) / n); [W.beam((p[0], p[1] + k, p[2]), (q_[0], q_[1] + k, q_[2]), .07, .12, TIMB, solid=False) for k in (h * .5, h * .92)]
        lo = min(f(0)[1], f(1)[1]); WALLS.append((a, b, c, d, lo - .2, h + 1.4 + abs(f(0)[1] - f(1)[1])))
def track(P, w=2.9, sleepers=True, up=.11):
    """rails along points"""
    P = np.array(P, float); Q, s = even(P, 2.); d = np.gradient(Q, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); e = np.stack([d[:, 2], 0 * d[:, 0], -d[:, 0]], 1); [W.beam(tuple(a), tuple(b), .12, .16, RAILM, solid=False, bevel=0) for k in (-1, 1) for a, b in zip(Q + e * k * w / 2 + V(0, up, 0), Q[1:] + e[1:] * k * w / 2 + V(0, up, 0))]
    if sleepers: Q2, _ = even(P, 1.1); d2 = np.gradient(Q2, axis=0); [W.box((p[0], p[1] - .125, p[2]), (w + 1.1, .16, .34), SLEEP, a=math.degrees(math.atan2(g[0], g[2])), solid=False, bevel=0) for p, g in zip(Q2, d2)]
def chalet(x, y, z, a, w=7., d=6., h=3.4, c='#d9a877', roof=REDR, seed=0, sign=None):
    """a wooden house with a steep red roof, front to +z"""
    q = np.random.RandomState(seed); H = w * .52
    with W.at(x, y, z, a):
        W.box((0, -2, 0), (w + .2, 2.7, d + .2), STONEW, bevel=.08); W.box((0, .6, 0), (w, h - .6, d), M('planks', c, 1.6), bevel=.05)
        for sg in (-1, 1): W.mesh([(-w / 2, h, sg * d / 2), (w / 2, h, sg * d / 2), (0, h + H, sg * d / 2)], [[0, 1, 2] if sg > 0 else [0, 2, 1]], [(0, 0), (w, 0), (w / 2, H)], M('planks', c, 1.6))
        o = .8; dz = d / 2 + .8
        for sg in (-1, 1):
            p = [(sg * (w / 2 + o), h - o * H / (w / 2), sg * dz), (sg * (w / 2 + o), h - o * H / (w / 2), -sg * dz), (0, h + H, -sg * dz), (0, h + H, sg * dz)]; up = V(0, .16, 0); W.quad(*[V(*k) + up for k in p], roof); sn = [V(*p[0]) + (V(*p[3]) - V(*p[0])) * (.30 + .10 * ((seed + (sg > 0)) % 3)), V(*p[1]) + (V(*p[2]) - V(*p[1])) * (.24 + .13 * ((seed * 2 + (sg > 0)) % 3)), V(*p[2]), V(*p[3])]; W.quad(*[k + up * 2.6 for k in sn], SNOW, solid=False); W.quad(sn[0] + up, sn[1] + up, sn[1] + up * 2.6, sn[0] + up * 2.6, SNOWP, solid=False); W.quad(*[V(*k) for k in p[::-1]], TIMBD, solid=False); a_, b_ = V(*p[0]), V(*p[1]); W.quad(a_, b_, b_ + up, a_ + up, roof, solid=False)
            for z_ in (dz, -dz): u, v = V(sg * (w / 2 + o), h - o * H / (w / 2), z_), V(0, h + H, z_); W.beam(tuple(u), tuple(v + V(0, .1, 0)), .12, .34, M('planks', '#f0e2c8', 1.2), solid=False)
        door(0 if w < 6 else -w * .22, .5, d / 2, 0, M('planks', q.choice(['#3f8f94', '#c95a40', '#e2a33a']), 1.4), 1.1, 1.9); W.box((-w * .22 if w >= 6 else 0, 0, d / 2 + .5), (1.8, .5, 1.), STONEW)
        if w >= 6: window(w * .24, 1.3, d / 2, 0, 1.2, 1.1, True, False, '#c95a40')
        window(0, h + .4, d / 2, 0, .9, .9, True)
        for sg, A in ((1, 90), (-1, -90)): [window(sg * w / 2, 1.3, Z, A, .9, 1., q.uniform() < .7, False, '#3f8f94') for Z in (-d * .22, d * .22)]
        W.box((w * .24, h + H * .3, -d * .2), (.8, H * .9 + .5, .8), STONEW); W.box((w * .24, h + H * 1.2 + .5, -d * .2), (.95, .22, .95), SNOWP)
        if sign: signs.made(W, sign, (0, h - .22 + (.1 if len(sign) > 9 else 0), d / 2 + .14), .62 if len(sign) > 9 else .5, ('#2f5a50', '#8e2f22', '#33476b')[sum(map(ord, sign)) % 3], '#ffe6a8', kind='arch', wood='#d9a771', glow=.8)
def rock(x, z, s, seed=0): W.blob((x, gy(x, z) + s * .1, z), (s, s * .8, s), M('rock', '#9aa0b0', 5.), seed, .35, 1.4, 12)
def icicle(x, y, z, foot): E_('icicle', x, y, z, foot=foot)

mountain()
RQ = [(sin(t) * RING, RINGY, cos(t) * RING) for t in np.linspace(0, 2 * pi, 160)]; W.group = 'far'; track(RQ, 4.4, False, .18); [W.box((sin(t) * RING, RINGY - .06, cos(t) * RING), (6., .18, .5), SLEEP, a=math.degrees(t) + 90, solid=False, bevel=0) for t in np.linspace(0, 2 * pi, 200, endpoint=False)]; W.group = 'main'
# ================================================================ A the snowdrift
Y = 106.; E_('start', 22, Y + .1, 101, 270); E_('check', 22, Y, 101, 270, id='drift', r=4); E_('van', 30, Y - .5, 97, 250)
# the drift that the van runs into is made in the game (src/gfx/snowbank.js): it gives way
fence([(31, 109.8), (26, 110.4), (10, 109.5)]); crates(18, Y, 95, 20, (3, 2), 'wwwaw'); crates(27, Y, 107, -10, (2, 1), 'wws')
def hire(x, y, z):
    """the snowboard hire: a gate over the way to the ice, its racks empty. The one board that is left, for ironing, is put there by the game"""
    with W.at(x, y, z, 90):
        for s_ in (-1, 1): W.box((s_ * 2.45, -.3, 0), (.26, 4.5, .26), TIMB, bevel=.03); W.beam((s_ * 2.4, 3.15, 0), (s_ * 1.75, 3.85, 0), .12, .12, TIMB, solid=False); W.box((s_ * 1.9, 4.0, -.06), (.12, .95, .10), TIMB, bevel=.02, solid=False)
        with W.set(solid=False):
            W.box((0, 3.82, 0), (5.7, .24, .28), TIMB, bevel=.03); [W.box((s_ * 2.5, 4.06, 0), (.7, .12, .42), SNOWP, bevel=.05) for s_ in (-1, 1)]; W.box((0, 4.10, .05), (4.3, .72, .10), M('planks', '#3d5a56', 1.4), bevel=.03); W.box((0, 4.81, .03), (4.5, .13, .34), SNOWP, bevel=.05); text('SNOWBOARDS', (0, 4.45, .115), .42, M('plain', '#ffe6a8', 2, .45))
        # an empty rack on the far side: pegs, and the shapes of the boards that used to hang there
        with W.set(solid=False):
            for i in range(5): k = -3.15 - i * .50; W.box((k, .50, -.10), (.34, 1.30, .02), M('plain', '#e9dcc0'), bevel=0); [W.cyl((k + d_, 1.42, .0), .025, .22, IRON, 6, R=rot(90)) for d_ in (-.09, .09)]
        W.box((-4.15, .22, -.18), (2.9, 1.86, .10), M('planks', '#c79a6a', 1.4), bevel=.02); W.box((-4.15, 2.08, -.14), (3.1, .12, .42), SNOWP, bevel=.05, solid=False); [W.box((k, -.3, -.28), (.16, 2.4, .12), TIMB, bevel=.02) for k in (-2.95, -5.35)]
hire(18.2, Y, 101)
E_('slide', 0, 0, 0, id='s1', pts=np.round(S1.P[::4], 2).tolist(), w=S1.w, jumps=[])
run_ents(); slope_ents()
# ================================================================ B the village
Y = 96.; VX, VZ = -58, 75
E_('check', -42, Y, 85, 270, id='village', r=5); E_('npc', -47, Y, 72, 120, id='master1'); E_('say', -45, Y, 82, id='s_village', r=6)
chalet(-51, Y, 66, 20, 9, 6.4, 3.6, '#e0b98a', seed=1, sign='TICKETS'); chalet(-64, Y, 88, 190, 7, 6, 3.4, '#c98a5a', seed=2); chalet(-50, Y, 91, 200, 6, 5.6, 3.2, '#d8a878', seed=3); chalet(-73, Y, 61.5, 30, 6.4, 5.6, 3.3, '#b87a50', seed=4, sign='CAKES'); chalet(-78, Y, 88, 150, 6.4, 6, 3.4, '#d9a877', seed=5)
E_('vendor', -58.6, Y, 63.4, 20, id='village'); lamp(-56, Y, 72, 0); lamp(-68, Y, 80, 90); lamp(-44, Y, 79, 180)
for t, x, z in (('packer', -58, 78), ('packer', -61, 75), ('packer', -63, 80), ('mover', -66, 76), ('mover', -68, 71)): foe(t, x, Y, z, 90, 'green')
foe('blower', -77, Y, 70, 90, 'alone'); E_('say', -72, Y, 73, id='s_blower', r=5)
crates(-55, Y, 86, 10, (3, 2, 1), 'wwbwaw'); crates(-69, Y, 85, 40, (2, 2), 'wsww'); crates(-74, Y, 78, 80, (3, 1), 'wwmw'); crates(-60, Y, 69, 0, (2, 1), 'waw')
fence([(-47.5, 95), (-54, 96.8)]); fence([(-61, 96.6), (-70, 96), (-83, 90), (-85.5, 78), (-88, 70), (-90, 62), (-86, 56), (-79, 55)]); E_('check', -78.6, Y, 67, 225, id='slide', r=3.4); E_('say', -78, Y, 68, id='s_slide', r=4)
# ================================================================ D the yard
Y = 30.; CX, CZ = -10, -121; TZ = -124.
E_('check', -31, Y, -117, 90, id='yard', r=5); E_('say', -30, Y, -117, id='s_yard', r=5); E_('zone', CX + 1, Y, CZ, id='yard', size=[21, 8, 15.5], music='fight')
BEND = [(LOOPX[0], Y, z) for z in (-88, -94)] + [((LOOPX[0] + LOOPX[1]) / 2 + LOOPR * cos(t), Y, LOOPZ - LOOPR * sin(t)) for t in np.linspace(0, pi, 41)] + [(LOOPX[1], Y, z) for z in (-94, -88)]
track(BEND); E_('loop', LOOPX[0], Y, LOOPZ, x1=LOOPX[1], r=LOOPR, zone='yard'); track([(4, Y, TZ), (G0 - 1.6, Y, TZ)]); track([(G1 + 1.6, Y, TZ), (96.4, Y, TZ)])
# where the old line ends
for s_ in (-1, 1): W.box((3.4, Y - .3, TZ + s_ * 1.1), (.4, 1.7, .4), TIMB); W.beam((3.5, Y + 1.1, TZ + s_ * 1.1), (5.6, Y + .1, TZ + s_ * 1.1), .22, .22, TIMB, solid=False)
W.box((3.3, Y + .75, TZ), (.45, .7, 3.6), M('planks', '#d8452f', 1.4)); W.blob((2.2, Y - .3, TZ), (1.7, .9, 2.6), SNOWP, 71, .2, 1.4, 12, solid=False)
def tunnel(x, z, r=2.9, deep=7.6):
    ST_, DK = M('panel', '#8796a8', 2.6, wear=.4), M('plain', '#04050a')
    with W.at(x, Y + 1.9, z):
        W.lathe((0, 0, deep), [(r + .75, 0), (r + .75, deep + .35), (r + .6, deep + .7), (r + .1, deep + .7), (r, deep + .55), (r, 0)], ST_, 40, R=rot(-90)); W.lathe((0, 0, deep - .1), [(r, .02), (0, .03)], DK, 36, R=rot(-90))
        for k in range(12): a_ = k * pi / 6; W.lathe((sin(a_) * (r + .36), cos(a_) * (r + .36), -.72), [(.17, 0), (.15, .12), (0, .15)], BRASS, 10, R=rot(-90), solid=False)
        for s_ in (-1, 1): W.blob((s_ * (r + 1.9), -1.0, 1.9), (2.0, 2.7, 2.6), SNOWP, 80 + s_, .2, 1.4, 14)
        W.blob((0, r + 1.0, 3.6), (r * 1.25, .9, 3.4), SNOWP, 83, .2, 1.4, 16, solid=False)
    for s_ in (-1, 1): W.cyl((x + s_ * 4.3, Y - .2, z - 1.6), .10, 3.3, TIMB, 8); W.box((x + s_ * 4.3, Y + 3.0, z - 1.6), (.5, .62, .42), M('panel', '#2c333c', 1.4)); W.box((x + s_ * 4.3, Y + 3.62, z - 1.6), (.62, .10, .56), SNOWP, solid=False)
    WALLS.append((x - 3, z + .4, x + 3, z + .4, Y - .2, 4.6))
for x_ in LOOPX: tunnel(x_, -101.2)
# every robot in the yard comes on a wagon: here is where it gets off (never on the rails)
for t, x, z, w in (('packer', -4, -124, 0), ('packer', -14, -125, 0), ('mover', 4, -129, 0), ('packer', -9, -112, 0), ('packer', -20, -127, 0), ('blower', -2, -132, 1), ('packer', -12, -110, 1), ('packer', -6, -110, 1), ('mover', 8, -127, 1), ('drone', -16, -128, 1), ('packer', -24, -124, 1), ('lifter', -6, -128, 2), ('blower', -16, -132, 2), ('mover', 6, -124, 2), ('packer', -9, -109, 2), ('drone', 0, -126, 2), ('packer', -22, -128, 2)): foe(t, x, Y, z, 270, 'yard', w)
container(-14, Y, -104.2, 4, '#3b6fd6', logo=True); container(-3.4, Y, -104.6, -3, '#d94a35'); container(-20, Y, -135, 0, '#4f9f94'); container(-3, Y, -136, -3, '#ef8a3a', logo=True)
crates(-8.6, Y, -105.4, 20, (3, 2), 'wbwaw'); crates(-26, Y, -131, 80, (2, 2), 'swaw'); crates(13, Y, -112.4, -20, (2, 2, 1), 'wwasw'); crates(9.4, Y, -134, 10, (2, 1), 'saw')
fence([(-34, -111), (-32.4, -103)], Y); fence([(-22.4, -101.6), (4.4, -101.6)], Y); fence([(14.2, -103), (15, -109), (15, -120.2)], Y); fence([(15, -127.8), (15, -134), (8, -138), (-28, -138), (-34.5, -133), (-35.5, -126.4)], Y); [W.box((15, Y - .5, z), (.9, 4.4, .9), TIMB) for z in (-120.1, -127.9)]
# a wagon and one of its axles, moved by the game. Built far off
W.group = 'own:wagon'; WX, WY = 900., 100.; WOOD_, IRON_ = M('planks', '#b98a56', 1.4), M('panel', '#39424d', 2.)
with W.set(solid=False):
    W.box((WX, WY + .62, 0), (2.3, .16, 5.), WOOD_, bevel=.03); [W.box((WX + s_ * .55, WY + .40, 0), (.2, .24, 4.9), IRON_, bevel=.02) for s_ in (-1, 1)]
    for s_ in (-1, 1): W.box((WX + s_ * 1.12, WY + .78, 0), (.09, .46, 5.), M('planks', '#c8402c', 1.4), bevel=.02); W.box((WX, WY + .78, s_ * 2.46), (2.2, .46, .09), M('planks', '#c8402c', 1.4), bevel=.02); [W.box((WX + s_ * 1.18, WY + .70, k), (.07, .62, .14), IRON_, bevel=.01) for k in (-2.2, -.75, .75, 2.2)]; W.box((WX, WY + .42, s_ * 2.72), (.18, .16, .55), IRON_, bevel=.02); [W.lathe((WX + k, WY + .50, s_ * 2.5), [(.16, 0), (.16, .05), (.05, .06), (.05, .26), (.0, .26)], IRON_, 12, R=rot(90 * s_)) for k in (-.7, .7)]
    text('STOWE', (WX + 1.17, WY + 1.12, 0), .26, M('plain', '#ffe6a8', 2, .3), 90); text('STOWE', (WX - 1.17, WY + 1.12, 0), .26, M('plain', '#ffe6a8', 2, .3), -90)
W.group = 'own:axle'
with W.set(solid=False):
    W.cyl((WX + 50, WY, 0), .001, .001, IRON_, 6)
    for s_ in (-1, 1): W.lathe((WX + 50 + s_ * .72, WY, 0), [(0, .0), (.10, .0), (.10, .05), (.27, .03), (.30, .06), (.36, .06), (.36, -.03), (.31, -.03), (.30, 0), (.0, .0)], IRON_, 24, R=rot(0, 0, -90 * s_)); [W.box((WX + 50 + s_ * .76, WY, 0), (.05, .54, .07), M('panel', '#8a3428', 2.), R=rot(k), bevel=0) for k in (0, 45, 90, 135)]
    W.box((WX + 50, WY - .045, 0), (1.4, .09, .09), IRON_, bevel=0)
W.group = 'main'
E_('door', 15, Y, TZ, 90, id='bar2', w=6.6, h=3.2); E_('valve', 9.6, Y + .02, -117.4, 90, id='points', opens='bar2', after='yard', to=[13, -121])
# ================================================================ E the old viaduct
BAY = 44.4       # beside the track, where he turns the signal
def viaduct(x0, x1, y, z, w=7.):
    W.box(((x0 + x1) / 2, y - 1.4, z), (x1 - x0, 1.38, w), STONEW, top=SNOW)
    for s_ in (-1, 1): [W.box(((a + b) / 2, y - .4, z + s_ * (w / 2)), (b - a, 1.0, .5), STONEW, top=SNOWP) for a, b in ([(x0, BAY - 2.6), (BAY + 2.6, x1)] if s_ > 0 and x0 < BAY < x1 else [(x0, x1)])]
W.tag = 3; viaduct(15, G0, Y, TZ); viaduct(G1, 97, Y, TZ); W.box((BAY, Y - 1.4, TZ + 5.8), (5.7, 1.38, 4.7), STONEW, top=SNOW); W.tag = None
W.box((BAY, Y - .4, TZ + 8.1), (5.7, 1., .5), STONEW, top=SNOWP); [W.box((BAY + k * 2.6, Y - .4, TZ + 5.7), (.5, 1., 4.8), STONEW, top=SNOWP) for k in (-1, 1)]; [W.beam((BAY + k, Y - 1.3, TZ + 7.6), (BAY + k, Y - 4.6, TZ + 3.4), .5, .5, TIMB, solid=False) for k in (-2, 2)]
for x, top in ((22, 0), (39, 0), (56, 9), (71, 13), (88, 0)): W.box((x, -20, TZ), (4., Y + 18.7 - top, 6.4), STONEW, bevel=.1, solid=not top)
for x, y in ((56, Y - 10.4), (71, Y - 14.4)): q_ = np.random.RandomState(int(x)); [W.box((x + q_.uniform(-1.3, 1.3), y - .4, TZ + k), (q_.uniform(.9, 1.6), q_.uniform(.9, 2.6), 1.2), STONEW, a=q_.uniform(-14, 14), bevel=.06, solid=False) for k in (-2.4, -1.1, .2, 1.4, 2.5)]
# an arch: its stones come down from the deck to the pier. The two beside the gap have broken off
for a, b, to in ((22, 39, None), (39, 56, G0 - .4), (71, 88, -G1 - .4)):
    m, R_ = (a + b) / 2, (b - a) / 2 - 2
    for sg in (-1, 1):
        for k in range(int(R_ / .9) + 1):
            d_ = R_ - k * .9 - .45; dr = .5 + R_ * .8 * (1 - math.sqrt(max(0, 1 - (max(d_, 0) / R_) ** 2))); x = m + sg * d_
            if to is None or (x < to if to > 0 else x > -to): W.box((x, Y - 1.4 - dr, TZ), (.95, dr, 6.2), STONEW, bevel=0, solid=False)
# the broken ends: stones that stick out, rails bent down, a sleeper that hangs on
for x, s_ in ((G0, 1), (G1, -1)):
    q_ = np.random.RandomState(int(x))
    for k in np.arange(-3, 3.1, .86): l = q_.uniform(.25, .95); W.box((x + s_ * (l / 2 - .1), Y - 1.36 + q_.uniform(0, .2), TZ + k), (l, q_.uniform(.7, 1.1), .82), STONEW, a=q_.uniform(-5, 5), bevel=.05, solid=False)
    for k, L_, out in ((-1, 2.6, .5), (1, 1.7, -.3)):
        t = np.linspace(0, 1, 7); p = [(x + s_ * (-1.7 + (L_ + 1.7) * u), Y + .11 - max(0, u - .42) ** 2 * 5.2, TZ + k * 1.45 + out * max(0, u - .4) ** 2 * 2) for u in t]; [W.beam(p_, r_, .12, .16, RAILM, solid=False, bevel=0) for p_, r_ in zip(p, p[1:])]
    W.box((x - s_ * .8, Y - .11, TZ + .2), (.34, .16, 3.4), SLEEP, a=9 * s_, solid=False, bevel=0)
E_('check', 19, Y, TZ, 90, id='bridge', r=3.6); E_('say', 24, Y, TZ, id='s_bridge', r=4)
for x in (30, 37, 44): [W.box((x, Y - .4, TZ + s * 3.6), (.5, 6.4, .5), TIMB) for s in (-1, 1)]; W.box((x, Y + 5.6, TZ), (.7, .6, 8.4), TIMB, solid=False); W.box((x, Y + 6.2, TZ), (1., .3, 8.6), SNOWP, solid=False); [icicle(x, Y + 5.6, TZ + k, Y) for k in (-2.2, 0, 2.2)]
foe('blower', 41.6, Y, TZ, 270, 'bridge'); foe('packer', 35, Y, TZ - 1, 270, 'bridge'); foe('packer', 35, Y, TZ + 1.5, 270, 'bridge')
HX = (G0 + G1) / 2; E_('hook', HX, Y + 9.6, TZ, id='arm', len=6.2); E_('arm', G0 - 2.6, Y, TZ - 5.4, h=11.2); W.box((G0 - 2.6, Y - 3, TZ - 4.4), (2.4, 2.9, 3.4), STONEW); W.cyl((G0 - 2.6, Y - .1, TZ - 5.4), .22, 12.4, TIMB, 10); E_('valve', BAY, Y + .02, TZ + 5.7, 90, id='signal', hook='arm', turns=2, to=[G0 - 1.6, TZ - 3]); E_('say', 43, Y, TZ, id='s_gap', r=3.4)
crates(27, Y, TZ + 2.4, 0, (2, 1), 'aws'); crates(40, Y, TZ - 2.6, 0, (2, 1), 'wwm'); crates(80, Y, TZ - 2.6, 0, (2, 1), 'wsa'); foe('drone', 82, Y, TZ, 270, 'cabin'); foe('mover', 85, Y, TZ, 270, 'cabin'); foe('packer', 87, Y, TZ - 1, 270, 'cabin')
CAB = [(103, Y + 1.3, -124), (124, 28.4, -120), (150, 24, -104), (172, 19.4, -76), (186, 15, -44), (196, 11, -10), (200, 8, 20)]
E_('rail', pts=[list(map(float, p)) for p in CAB], id='cable'); E_('say', 98, Y, TZ, id='s_cable', r=4)
P_ = through(CAB); W.pipe(P_ - V(0, .1, 0), .10, M('panel', '#ffc93f', 1.), 8, solid=False); [W.box((103, Y - 1, TZ + s * 1.6), (.5, 6.2, .5), TIMB) for s in (-1, 1)]; W.box((103, Y + 5.2, TZ), (.7, .5, 4.4), TIMB, solid=False)
# what holds the start of the rail, and the opening in the end fence (edges in src/places/snow.js) that it goes out through: two tall posts, and a striped bar on each side that comes down to the rail, so that this is a way for whoever rides and for nobody else
def trestle(x, foot):
    i = int(np.searchsorted(P_[:, 0], x)) - 1; d_ = P_[i + 1] - P_[i]; p = P_[i] + d_ * (x - P_[i][0]) / d_[0] - V(0, .1, 0); d_ /= np.linalg.norm(d_); e_ = V(-d_[2], 0, d_[0]); W.pipe([tuple(p - d_ * .11), tuple(p + d_ * .11)], .16, IRON_, 10, solid=False); [W.beam(tuple(V(p[0], foot - .3, p[2]) + e_ * k * .55), tuple(p + e_ * k * .10 - V(0, .08, 0)), .13, .13, TIMB, solid=False) for k in (-1, 1)]; h_ = p[1] - foot
    if h_ > .7: W.beam(tuple(V(p[0], foot + h_ * .38, p[2]) - e_ * .38), tuple(V(p[0], foot + h_ * .38, p[2]) + e_ * .38), .09, .09, TIMB, solid=False)
    return p
p = trestle(103.3, Y); W.pipe([(102.86, Y + 1.2, TZ - .02), (103.02, Y + 1.2, TZ)], .19, M('plain', '#d8452f'), 12, solid=False); trestle(107., Y); p = trestle(110.5, 29.85); YEL, BLK = M('plain', '#ffc93f'), M('plain', '#22242a')
for k in (-1, 1):
    z = p[2] + k * 1.4; W.box((110.5, 29.3, z), (.24, 2.75, .24), TIMB, bevel=.03, solid=False); W.box((110.5, 32.05, z), (.36, .12, .36), SNOWP, bevel=.04, solid=False); W.box((110.5, 31.55, z), (.27, .30, .27), YEL, bevel=.02, solid=False); W.box((110.5, 31.05, z), (.27, .16, .27), BLK, bevel=.02, solid=False)
    bar = [V(110.5, p[1] - .06, p[2] + k * .14), V(110.5, p[1] - .06, p[2] + k * .62), V(110.5, 30.80, z)]
    for a_, b_ in zip(bar, bar[1:]): n_ = max(1, round(np.linalg.norm(b_ - a_) / .2)); [W.beam(tuple(a_ + (b_ - a_) * i / n_), tuple(a_ + (b_ - a_) * (i + 1) / n_), .07, .11, (YEL, BLK)[i % 2], solid=False, bevel=0) for i in range(n_)]
# masts beside the rail: each carries it from below on an arm, and nothing of them is over the rail, where he rides and jumps
for i in (16, 30, 44, 58):
    p = P_[i] - V(0, .1, 0); d_ = P_[i + 1] - P_[i - 1]; d_ /= np.linalg.norm(d_); e_ = V(-d_[2], 0, d_[0]) / math.hypot(d_[0], d_[2]); m_ = p + e_ * 2.6
    W.beam((m_[0], -30, m_[2]), (m_[0], p[1] + .15, m_[2]), .5, .5, TIMB, solid=False); W.box((m_[0], p[1] + .13, m_[2]), (.62, .12, .62), SNOWP, bevel=.04, solid=False); W.beam(tuple(m_ - V(0, .34, 0)), tuple(p - e_ * .25 - V(0, .34, 0)), .26, .26, TIMB, solid=False); W.beam(tuple(m_ - V(0, 2.3, 0)), tuple(p + e_ * .7 - V(0, .44, 0)), .18, .18, TIMB, solid=False); W.pipe([tuple(p - d_ * .16), tuple(p + d_ * .16)], .17, IRON_, 10, solid=False); W.beam(tuple(p - V(0, .40, 0)), tuple(p - V(0, .05, 0)), .14, .14, IRON_, solid=False)
# ================================================================ F the train. It stands still, at 300, and runs to -z
T0 = 300.; part('snow_train.py')
# ================================================================ G the top
part('snow_top.py'); part('snow_dress.py'); dress_run(); dress_slopes(); part('vast_whistle.py')

ROUTE = [np.array([(24, 101), (8, 101)], float), S1.P[::8, [0, 2]], np.array([(-38, 87), (-58, 76), (-79, 66)], float), S2.P[::24, [0, 2]], *[r_.P[::24, [0, 2]] for r_ in SLOPES], np.array([(-34, -118), (-10, -121), (15, -124), (103, -124)], float), P_[:, [0, 2]]]
def near(c):
    d = np.full(len(c), 1e9)
    for r_ in ROUTE:
        for a, b in zip(r_, r_[1:]): e = b - a; t = np.clip(((c[:, 0] - a[0]) * e[0] + (c[:, 2] - a[1]) * e[1]) / (e @ e + 1e-9), 0, 1); d = np.minimum(d, np.hypot(c[:, 0] - a[0] - e[0] * t, c[:, 2] - a[1] - e[1] * t))
    d = np.minimum(d, 4 + np.minimum.reduce([np.maximum(q, 0) for q in land(c[:, 0], c[:, 2])[0]]))      # the new land: a little coarser than the way itself
    for a, b, k in ((VX, VZ, 20), (CX, CZ, 20), (0, 0, 20)): d = np.minimum(d, np.maximum(0, np.hypot(c[:, 0] - a, c[:, 2] - b) - k))
    return np.where((c[:, 1] > 250) & (c[:, 0] > -300), np.maximum(np.abs(np.where(c[:, 1] > 390, (c[:, 0] + 50) % 100 - 50, c[:, 0])) - 6, 0) * 1.2, np.where(c[:, 0] > 400, 5., np.maximum(d - 7, 0) + np.maximum(0, 6 - c[:, 1]) * 4))
if __name__ == '__main__':
    quick = 'quick' in sys.argv; E_('walls', w=[[round(float(v), 2) for v in x] for x in WALLS]); LIGHT = dict(az=290, el=30, sun=[1., .86, .66], sunI=4.4, sky=[1.0, 1.16, 1.42], ground=(.60, .65, .72))
    if 'dry' in sys.argv:       # only what is solid, without light, for dev/snow-slopes.mjs before anything is baked
        S_ = [p for p in W.P if p['solid']]; np.concatenate([p['v'][p['t']].reshape(-1, 9) for p in S_]).astype('<f4').tofile('/tmp/snow_solid.f32'); np.concatenate([np.full(len(p['t']), p['tag'] if p.get('tag') is not None else p['layer']) for p in S_]).astype(np.uint8).tofile('/tmp/snow_solid.u8'); json.dump(W.ents, open('/tmp/snow_ents.json', 'w'), default=lambda q: q.tolist() if hasattr(q, 'tolist') else float(q)); print('triangles', sum(len(p['t']) for p in W.P if p['show']), 'solid', sum(len(p['t']) for p in S_)); sys.exit()
    from PIL import Image
    Image.fromarray(np.zeros((8, 8), np.uint8)).save('public/snow_sea.png')
    W.extra = dict(snow=1)
    W.finish('snow', fine=1.8 if quick else 1.5, coarse=12 if quick else 9., near=near, rays=16 if quick else 112, light=LIGHT, probe=((-168, 20, -204), (112, 164, 242), 7. if quick else 6.), always=('sand',))
