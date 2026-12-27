"""Whistle Mountain: snow, a town on a slope, a railway that goes round and round. python3 bake/snow.py [quick] -> public/snow.bin
x right (east), z towards the south, y up, cloud lies in the valley at about 8. The mountain stands round (0, 0).
The way goes: snowdrift, short slide, village, long slide, yard, old viaduct, cable, train (built at y 300, the world goes past it), turntable at the top."""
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
    def near(s, x, z):
        sh = np.shape(x); q = np.c_[np.ravel(x), np.ravel(z)]; D, i = s.T.query(q); e = q - s.P[i][:, [0, 2]]; along = (e * s.d[i][:, [0, 2]]).sum(1); side = e[:, 0] * -s.d[i][:, 2] + e[:, 1] * s.d[i][:, 0]; return D.reshape(sh), (s.s[i] + along).reshape(sh), side.reshape(sh), (s.P[i][:, 1] + along * s.d[i][:, 1]).reshape(sh)
    def top(s, x, z):
        """height of the ground of the slide there"""
        D, l, a, y = s.near(x, z); a = np.abs(a); y = y + np.minimum(np.maximum(a - s.w * .62, 0) ** 2 * .16, 3.2)
        for at, gap, deep in s.jumps: y = y + 1.5 * np.clip((l - at + 9) / 9, 0, 1) ** 2 * (l < at) - deep * ((l >= at) & (l < at + gap)) - .2 * np.clip(1 - (l - at - gap) / 6, 0, 1) * (l >= at + gap)
        return D, l, y
RING, RINGY = 62., 128.       # the railway goes round the mountain here
JUMPS = [(58, 5.5, 1.6), (140, 8., 14.), (214, 9.5, 14.), (312, 11.5, 14.)]
S1 = Run('s1', [(8, 106, 101), (-4, 103, 101), (-18, 98.8, 97), (-30, 96.4, 91), (-38, 96, 87)], 5.)
S2 = Run('s2', [(-79, 96, 66), (-95, 93.6, 54), (-118, 88.6, 42), (-140, 83.4, 22), (-150, 78.4, -4), (-136, 74.4, -24), (-112, 70.6, -24), (-98, 66.4, -40), (-108, 61, -64), (-134, 55.6, -78), (-139, 50.4, -102), (-118, 45.4, -119), (-90, 39.6, -113), (-70, 35.4, -108), (-52, 32, -115), (-34, 30.1, -118)], 6., JUMPS)
RUNS = [S1, S2]
PADS = [(24, 101, 17, 10, 106.), (-58, 75, 23, 17, 96.), (-10, -121, 26, 18.5, 30.), (0, 4, 33, 40, 150.), (99, -124, 9, 8, 30.)]       # x, z, half size, height: flat ground
part('snow_climb.py')
RR = [0, 44, 70, 100, 130, 172, 240, 330]; HH = [152, 150, 118, 84, 50, 6, -26, -40]
def ground(x, z, holes=True):
    p = np.stack([x, np.zeros_like(x), z], -1); R = np.hypot(x, z); an = np.arctan2(x, z); h = np.interp(R + 7 * np.sin(an * 3 + 1) + 5 * np.sin(an * 7), RR, HH) + noise(p, .035) * 9 * np.clip((R - 44) / 20, 0, 1) + noise(p, .11) * 2.4 * np.clip((R - 44) / 20, 0, 1)
    v = np.hypot((x - 60) / 34, (z + 130) / 26); h = h - 46 * np.clip(1.25 - v, 0, 1) ** .7
    q, t = [], []
    for a, b, c, e, y in PADS: q.append(np.hypot(np.maximum(np.abs(x - a) - c + 4, 0), np.maximum(np.abs(z - b) - e + 4, 0)) - 4); t.append(np.full(np.shape(x), y))
    for r_ in RUNS: D, l, y = r_.top(x, z); q.append(np.maximum(D - r_.w * 1.35, 0)); t.append(y if holes else r_.near(x, z)[3])
    q.append(np.maximum(np.abs(R - RING) - 3.6, 0)); t.append(np.full(np.shape(x), RINGY)); D, y = climb_near(x, z); q.append(np.maximum(D - 3.9, 0)); t.append(y)
    q = np.maximum(np.stack(q), 0); w = 1 / (q + .02) ** 4; f = (w * np.stack(t)).sum(0) / w.sum(0); k = np.clip(1 - q.min(0) / 55, 0, 1); k = .9 * k * k * (3 - 2 * k); h = h * (1 - k) + f * k; k = np.clip(1 - q.min(0) / 13, 0, 1); k = k * k * (3 - 2 * k); h = h * (1 - k) + f * k
    c = np.clip((x - 14.2) / 1.2, 0, 1) * np.clip((90 - x) / 1.2, 0, 1); return np.where(c > 0, np.minimum(h, 30.02 - 1.5 * c + np.maximum(np.abs(z + 124) - 4.4, 0) * 1.5 + 60 * (c < .02)), h)       # the old bridge stays free of snow
def off(x, z):
    """how far from ground that is made to be walked on"""
    return np.minimum.reduce([np.hypot(np.maximum(np.abs(x - a) - c, 0), np.maximum(np.abs(z - b) - e, 0)) for a, b, c, e, _ in PADS] + [np.maximum(r_.near(x, z)[0] - r_.w * 1.3, 0) for r_ in RUNS])
def icy(P):
    k = np.zeros(len(P))
    for r_ in RUNS: D, l, a, y = r_.near(P[:, 0], P[:, 2]); k = np.maximum(k, np.clip((r_.w * .74 - np.abs(a)) / 1.2, 0, 1) * np.clip(l / 5, 0, 1) * np.clip((r_.len - l) / 6, 0, 1))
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
    W.group = 'main'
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
def track(P, w=2.9, sleepers=True):
    """rails along points"""
    P = np.array(P, float); Q, s = even(P, 2.); d = np.gradient(Q, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); e = np.stack([d[:, 2], 0 * d[:, 0], -d[:, 0]], 1); [W.beam(tuple(a), tuple(b), .12, .16, RAILM, solid=False, bevel=0) for k in (-1, 1) for a, b in zip(Q + e * k * w / 2 + V(0, .18, 0), Q[1:] + e[1:] * k * w / 2 + V(0, .18, 0))]
    if sleepers: Q2, _ = even(P, 1.1); d2 = np.gradient(Q2, axis=0); [W.box((p[0], p[1] - .06, p[2]), (w + 1.1, .16, .34), SLEEP, a=math.degrees(math.atan2(g[0], g[2])), solid=False, bevel=0) for p, g in zip(Q2, d2)]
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
        if sign: W.box((0, h - .55, d / 2 + .12), (len(sign) * .42 + .5, .62, .12), M('planks', '#3d5a56', 1.4), bevel=.03, solid=False); text(sign, (0, h - .24, d / 2 + .2), .38, M('plain', '#ffe6a8', 2, .45))
def rock(x, z, s, seed=0): W.blob((x, gy(x, z) + s * .1, z), (s, s * .8, s), M('rock', '#9aa0b0', 5.), seed, .35, 1.4, 12)
def icicle(x, y, z, foot): E_('icicle', x, y, z, foot=foot)

mountain()
RQ = [(sin(t) * RING, RINGY, cos(t) * RING) for t in np.linspace(0, 2 * pi, 160)]; W.group = 'far'; track(RQ, 4.4, False); [W.box((sin(t) * RING, RINGY - .06, cos(t) * RING), (6., .18, .5), SLEEP, a=math.degrees(t) + 90, solid=False, bevel=0) for t in np.linspace(0, 2 * pi, 200, endpoint=False)]; W.group = 'main'
# ================================================================ A the snowdrift
Y = 106.; E_('start', 22, Y + .1, 101, 270); E_('check', 22, Y, 101, 270, id='drift', r=4); E_('van', 30, Y - .5, 97, 250)
W.blob((30, Y - .8, 96), (4.2, 2.0, 3.6), SNOWP, 4, .2, 1.4, 16); W.blob((34, Y - .5, 103), (4., 2.6, 3.), SNOWP, 5, .2, 1.4, 16)
fence([(37, 109), (26, 110.4), (10, 109.5)]); E_('say', 14, Y, 101, id='s_drift', r=4); crates(18, Y, 95, 20, (3, 2), 'wwwaw'); crates(27, Y, 107, -10, (2, 1), 'wws')
E_('slide', 0, 0, 0, id='s1', pts=np.round(S1.P[::4], 2).tolist(), w=S1.w, jumps=[])
E_('slide', 0, 0, 0, id='s2', pts=np.round(S2.P[::4], 2).tolist(), w=S2.w, jumps=[[a, b] for a, b, _ in S2.jumps])
# ================================================================ B the village
Y = 96.; VX, VZ = -58, 75
E_('check', -42, Y, 85, 270, id='village', r=5); E_('npc', -47, Y, 72, 120, id='master1'); E_('say', -45, Y, 82, id='s_village', r=6)
chalet(-51, Y, 66, 20, 9, 6.4, 3.6, '#e0b98a', seed=1, sign='TICKETS'); chalet(-64, Y, 88, 190, 7, 6, 3.4, '#c98a5a', seed=2); chalet(-50, Y, 91, 200, 6, 5.6, 3.2, '#d8a878', seed=3); chalet(-73, Y, 61.5, 30, 6.4, 5.6, 3.3, '#b87a50', seed=4, sign='CAKES'); chalet(-78, Y, 88, 150, 6.4, 6, 3.4, '#d9a877', seed=5)
E_('vendor', -58.6, Y, 63.4, 20, id='village'); lamp(-56, Y, 72, 0); lamp(-68, Y, 80, 90); lamp(-44, Y, 79, 180)
for t, x, z in (('packer', -58, 78), ('packer', -61, 75), ('packer', -63, 80), ('mover', -66, 76), ('mover', -68, 71)): foe(t, x, Y, z, 90, 'green')
foe('blower', -77, Y, 70, 90, 'alone'); E_('say', -72, Y, 73, id='s_blower', r=5)
crates(-55, Y, 86, 10, (3, 2, 1), 'wwbwaw'); crates(-69, Y, 85, 40, (2, 2), 'wsww'); crates(-74, Y, 78, 80, (3, 1), 'wwmw'); crates(-60, Y, 69, 0, (2, 1), 'waw')
fence([(-38, 92.5), (-55, 97), (-70, 96), (-83, 90), (-85.5, 78), (-86, 70)]); E_('check', -78.6, Y, 67, 225, id='slide', r=3.4); E_('say', -78, Y, 68, id='s_slide', r=4)
# ================================================================ D the yard
Y = 30.; CX, CZ = -10, -121; TZ = -124.
E_('check', -31, Y, -117, 90, id='yard', r=5); E_('say', -30, Y, -117, id='s_yard', r=5); E_('zone', CX + 1, Y, CZ, id='yard', size=[21, 8, 15.5], music='fight')
track([(-36, Y, TZ), (90, Y, TZ)]); E_('plough', -40, Y, TZ, to=[22, Y, TZ], zone='yard')
for t, x, z, w in (('packer', 0, -114, 0), ('packer', 4, -117, 0), ('packer', 4, -130, 0), ('packer', -2, -132, 0), ('mover', 6, -112, 0), ('mover', 7, -131, 0), ('blower', -2, -112, 1), ('blower', 2, -133, 1), ('packer', -12, -110, 1), ('packer', -14, -133, 1), ('mover', 6, -116, 1), ('drone', -4, -128, 1), ('drone', 0, -114, 1), ('lifter', 6, -114, 2), ('blower', -10, -133, 2), ('mover', 5, -131, 2), ('packer', -2, -111, 2), ('packer', -4, -133, 2), ('packer', -14, -111, 2), ('drone', -8, -118, 2)): foe(t, x, Y, z, 270, 'yard', w)
container(-14, Y, -108.6, 0, '#3b6fd6', logo=True); container(2, Y, -107.6, 4, '#d94a35'); container(-20, Y, -135, 0, '#4f9f94'); container(-3, Y, -136, -3, '#ef8a3a', logo=True)
crates(-22, Y, -110, 20, (3, 2), 'wbwaw'); crates(-26, Y, -131, 80, (2, 2), 'swaw'); crates(9, Y, -109.6, -20, (3, 2, 1), 'wwwasw'); crates(9.4, Y, -134, 10, (2, 1), 'saw')
fence([(-34, -111), (-31, -105), (-22, -104), (10, -104), (15, -109), (15, -120.6)], Y); fence([(15, -127.4), (15, -134), (8, -138), (-28, -138), (-34.5, -133), (-35.5, -126.4)], Y); [W.box((15, Y - .5, z), (.9, 4.4, .9), TIMB) for z in (-120.4, -127.6)]
E_('door', 15, Y, TZ, 90, id='bar2', w=6.6, h=3.2); E_('valve', 9.6, Y + .02, -117.4, 90, id='points', opens='bar2', after='yard', to=[13, -121])
# ================================================================ E the old viaduct
G0, G1 = 56., 70.
def viaduct(x0, x1, y, z, w=7.):
    W.box(((x0 + x1) / 2, y - 1.4, z), (x1 - x0, 1.38, w), STONEW, top=SNOW); [W.box(((x0 + x1) / 2, y - .4, z + s * (w / 2)), (x1 - x0, 1.0, .5), STONEW, top=SNOWP) for s in (-1, 1)]
W.tag = 3; viaduct(15, G0, Y, TZ); viaduct(G1, 97, Y, TZ); W.tag = None
for x in (22, 39, 56, 71, 88):
    W.box((x, -20, TZ), (4., Y + 18.7, 6.4), STONEW, bevel=.1)
for a, b in ((22, 39), (39, 56), (71, 88)):
    m, R_ = (a + b) / 2, (b - a) / 2 - 2
    for sg in (-1, 1):
        for k in range(int(R_ / .9) + 1): d_ = R_ - k * .9 - .45; dr = .5 + R_ * .8 * (1 - math.sqrt(max(0, 1 - (max(d_, 0) / R_) ** 2))); W.box((m + sg * d_, Y - 1.4 - dr, TZ), (.95, dr, 6.2), STONEW, bevel=0, solid=False)
E_('check', 19, Y, TZ, 90, id='bridge', r=3.6); E_('say', 24, Y, TZ, id='s_bridge', r=4)
for x in (30, 37, 44): [W.box((x, Y - .4, TZ + s * 3.6), (.5, 6.4, .5), TIMB) for s in (-1, 1)]; W.box((x, Y + 5.6, TZ), (.7, .6, 8.4), TIMB, solid=False); W.box((x, Y + 6.2, TZ), (1., .3, 8.6), SNOWP, solid=False); [icicle(x, Y + 5.6, TZ + k, Y) for k in (-2.2, 0, 2.2)]
foe('blower', 49, Y, TZ, 270, 'bridge'); foe('packer', 41, Y, TZ - 1, 270, 'bridge'); foe('packer', 41, Y, TZ + 1.5, 270, 'bridge')
HX = (G0 + G1) / 2; E_('hook', HX, Y + 9.6, TZ, id='arm', len=6.2); E_('arm', G0 - 2.6, Y, TZ - 5.4, h=11.2); W.box((G0 - 2.6, Y - 3, TZ - 4.4), (2.4, 2.9, 3.4), STONEW); W.cyl((G0 - 2.6, Y - .1, TZ - 5.4), .22, 12.4, TIMB, 10); E_('valve', 52.6, Y + .02, TZ + .4, 90, id='signal', hook='arm', turns=2, to=[G0 - 1.6, TZ - 3]); E_('say', 51, Y, TZ, id='s_gap', r=3.4)
crates(27, Y, TZ + 2.4, 0, (2, 1), 'aws'); crates(47, Y, TZ - 2.6, 0, (2, 1), 'wwm'); crates(74, Y, TZ - 2.6, 0, (2, 1), 'wsa'); foe('drone', 76, Y, TZ, 270, 'cabin'); foe('mover', 82, Y, TZ, 270, 'cabin'); foe('packer', 84, Y, TZ - 1, 270, 'cabin')
CAB = [(103, Y + 1.3, -124), (124, 28.4, -120), (150, 24, -104), (172, 19.4, -76), (186, 15, -44), (196, 11, -10), (200, 8, 20)]
E_('rail', pts=[list(map(float, p)) for p in CAB], id='cable'); E_('say', 98, Y, TZ, id='s_cable', r=4)
P_ = through(CAB); W.pipe(P_ - V(0, .1, 0), .10, M('panel', '#ffc93f', 1.), 8, solid=False); [W.box((103, Y - 1, TZ + s * 1.6), (.5, 5., .5), TIMB) for s in (-1, 1)]; W.box((103, Y + 4, TZ), (.7, .5, 4.4), TIMB, solid=False)
for i in (16, 30, 44, 58): p = P_[i]; W.beam((p[0], -30, p[2] + 2.6), (p[0], p[1] + 3.4, p[2] + 2.6), .5, .5, TIMB, solid=False); W.beam((p[0], p[1] + 3.1, p[2] + 2.8), (p[0], p[1] + 3.1, p[2] - .4), .3, .3, TIMB, solid=False)
# ================================================================ F the train. It stands still, at 300, and runs to -z
T0 = 300.; part('snow_train.py')
# ================================================================ G the top
part('snow_top.py'); part('snow_dress.py')

ROUTE = [np.array([(24, 101), (8, 101)], float), S1.P[::8, [0, 2]], np.array([(-38, 87), (-58, 76), (-79, 66)], float), S2.P[::8, [0, 2]], np.array([(-34, -118), (-10, -121), (15, -124), (103, -124)], float), P_[:, [0, 2]]]
def near(c):
    d = np.full(len(c), 1e9)
    for r_ in ROUTE:
        for a, b in zip(r_, r_[1:]): e = b - a; t = np.clip(((c[:, 0] - a[0]) * e[0] + (c[:, 2] - a[1]) * e[1]) / (e @ e + 1e-9), 0, 1); d = np.minimum(d, np.hypot(c[:, 0] - a[0] - e[0] * t, c[:, 2] - a[1] - e[1] * t))
    for a, b, k in ((VX, VZ, 20), (CX, CZ, 20), (0, 0, 20)): d = np.minimum(d, np.maximum(0, np.hypot(c[:, 0] - a, c[:, 2] - b) - k))
    return np.where(c[:, 1] > 250, np.maximum(np.abs(np.where(c[:, 1] > 390, (c[:, 0] + 50) % 100 - 50, c[:, 0])) - 6, 0) * 1.2, np.where(c[:, 0] > 400, 5., np.maximum(d - 7, 0) + np.maximum(0, 6 - c[:, 1]) * 4))
if __name__ == '__main__':
    quick = 'quick' in sys.argv; E_('walls', w=[[round(float(v), 2) for v in x] for x in WALLS]); LIGHT = dict(az=290, el=30, sun=[1., .86, .66], sunI=4.4, sky=[1.0, 1.16, 1.42], ground=(.60, .65, .72))
    from PIL import Image
    Image.fromarray(np.zeros((8, 8), np.uint8)).save('public/snow_sea.png')
    W.extra = dict(snow=1)
    W.finish('snow', fine=1.8 if quick else 1.5, coarse=12 if quick else 9., near=near, rays=16 if quick else 112, light=LIGHT, probe=((-124, 20, -144), (112, 164, 116), 6. if quick else 5.), always=('sand',))
