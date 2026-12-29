"""Big Tilly, the old sea giant that sleeps upright off Pell Quay. Sculpted at a fiftieth of her size, then enlarged. Everything here is in metres. She lies straight in the bake: +z her nose, +y her back, +x her left, arms straight out along x; upright, her chest's +z points up and her belly looks ahead. Two models on the same bones: `tilly` (body, arms, tail) and `tillyhead`. Her islands and the pieces to climb on are loose (dawn_gears/tilly.py).
python3 bake/tilly.py [quick] [tilly|tillyhead] -> out/*.npz; python3 bake/tilly.py pack -> public/tilly.bin"""
import os, sys, types; import bosses; from bosses import *; K = bosses.K = .02; THIN = float(os.environ.get('THIN', .86))     # a model holds at most 65535 corners: less when the bake says so
from scipy.interpolate import PchipInterpolator as PC
SP = [('tail3', -190), ('tail2', -165), ('tail1', -138), ('tail0', -110), ('hip', -80), ('s1', -52), ('s2', -24), ('chest', 6), ('neck0', 34), ('neck1', 50), ('neck2', 66), ('head', 82)]       # her back bone from the tail forward (tilly_rig.js)
#        z     half width  up   down
OUT = np.array([(-205, 1.5, 1, 1), (-190, 5, 4, 4), (-165, 10, 8, 8), (-138, 19, 13, 14), (-110, 33, 20, 22), (-80, 49, 27, 31), (-52, 61, 31, 36), (-24, 68, 34, 39), (6, 72, 34, 38), (24, 62, 31, 33), (34, 50, 26, 28), (50, 37, 21, 24), (66, 28, 18, 21), (82, 21.5, 15.5, 17), (93, 16, 11, 13)], float)
IW, IU, ID = [PC(OUT[:, 0], OUT[:, i]) for i in (1, 2, 3)]; Z0, Z1 = -205, 93
NS = 44       # scales round her body. How many rows of them there are up to z, so that each is about as long as it is wide
_z = np.linspace(Z0, Z1, 900); _q = NS / (2 * np.pi * np.sqrt((IW(_z) ** 2 + (.5 * (IU(_z) + ID(_z))) ** 2) / 2)); ROW = np.r_[0, np.cumsum(.5 * (_q[1:] + _q[:-1]) * np.diff(_z))]
DEEP, SEA, MOSS, PALE, CREAM = '#17343f', '#3c7a78', '#6f8f3a', '#cdbf97', '#efe2bd'
def h2(i, j, s=0.): return np.abs(np.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453) % 1
def plates(a, s, seed=0., per=0, rim=.07):
    """scales like tiles on a roof. a: across, s: towards their free edge, both in scales. Gives the height (0 to about 1), how far along its scale a spot is (0 root, 1 edge), how far it is from the rim, and a number of its own for each. rim: how wide its edge slopes down; wide where one climbs, since a few big triangles make an open box of a steep edge"""
    H = np.full(a.shape, -1.); T = np.zeros(a.shape); E = np.zeros(a.shape); R = np.zeros(a.shape); j0 = np.floor(s)
    for dj in (-1, 0):
        j = j0 + dj; o = (j % 2) * .5; i = np.round(a - o); du = a - o - i; r = h2(np.mod(i, per) if per else i, j, seed); t = s - j - .10 * (r - .5); u = t / 1.72; w = .57 * np.sqrt(np.clip(1 - np.clip((t - .80) / .92, 0, 1) ** 2.2, 0, 1)); m = np.minimum(w - np.abs(du), (1 - u) * 1.72)
        h = np.where(m > 0, (.12 + (.78 + .22 * r) * np.clip(u, 0, 1) - .55 * du * du + .13 * (.07 / rim) ** .5 * bell(du, np.maximum(.07, .7 * rim)) * smooth(.1, .5, u)) * smooth(0, rim, m), -1.); k = h > H; H = np.where(k, h, H); T = np.where(k, u, T); E = np.where(k, m, E); R = np.where(k, r, R)
    return np.maximum(H, 0), np.clip(T, 0, 1), E, R
def barn(P, size=.085, seed=9):
    """barnacles as big as barrels and cars, in patches: relief, how sure it is one, how near its mouth"""
    sh = P.shape[:-1]; p = P.reshape(-1, 3); w = smooth(.15, .75, noise(p, .42, 21. + seed)); o = np.zeros(len(p)); on_, d = o.copy(), o + 1.; k = w > .01
    if k.any(): f, _, r = cells(p[k], size, seed); q = w[k] * smooth(.50, .58, r); on_[k] = smooth(.46, .38, f) * q; d[k] = f; o[k] = q * (smooth(.46, .22, f) - 1.0 * smooth(.16, .08, f)) * size * .34
    return o.reshape(sh), on_.reshape(sh), d.reshape(sh)
def near(P, e, far, f):
    """f only where the surface is close: everything else is air or deep inside"""
    o = np.zeros(P.shape[:-1]); k = np.abs(e) < far
    if k.any(): o[k] = f(P[k])
    return o
def radius(P):
    p = P / K; z = np.clip(p[..., 2], Z0, Z1); w = IW(z); h = np.where(p[..., 1] > 0, IU(z), ID(z)); return p, w, h
# where the old irons sit (dawn_gears/tilly.py draws them; none on her chest, and the one in her left arm has no wound, because both arms share one picture), and the ring the chain has rubbed raw round her neck
SORE = [((-66.5, -11, -29.5), 6.0), ((-21.8, 18.3, 47), 5.0), ((0, 18.5, 70), 5.2), ((41.5, 2, 42), 3.4), ((0, 26.5, 42), 3.4)]
def sore(P):
    """1 in the middle of a wound, running out to 0 where the skin is well again; and the rim that has swollen round it"""
    p = P / K; m, sw = np.zeros(P.shape[:-1]), np.zeros(P.shape[:-1]); n = .10 * noise(P, .05, 31.)
    for i, (c, r) in enumerate(SORE):
        if i: d = np.linalg.norm(p - V(*c), axis=-1) / r + n; m = np.maximum(m, smooth(1.25, .15, d)); sw = sw + bell(d - .48, .20) - 1.3 * bell(d, .24); continue
        # the one in her flank is a long ragged tear, aslant, never a round spot with a hole in it
        q = p - V(*c); u = q[..., 1] * .5 + q[..., 2] * .866; w_ = q[..., 1] * .866 - q[..., 2] * .5 + 1.1 * np.sin(u * .9) + 8 * n; d = np.sqrt((u / 1.7) ** 2 + (w_ / .42) ** 2 + (q[..., 0] / 1.2) ** 2) / r; m = np.maximum(m, .72 * smooth(1.15, .2, d)); sw = sw + .35 * bell(d - .7, .25) - .3 * bell(d, .3)
    z = np.abs(p[..., 2] - 42) + 6 * n; k = np.where((p[..., 1] < 30) & (np.abs(p[..., 0]) < 48), 1, 0); return np.maximum(m, .72 * smooth(3.0, .8, z) * k), sw - .55 * bell(z, 1.5) * k
def trunkF(P):
    p, w, h = radius(P); q = np.sqrt((np.abs(p[..., 0]) / w) ** 2.3 + (np.abs(p[..., 1]) / h) ** 2.3); e = (q - 1) * np.minimum(w, h) * .86; z = p[..., 2]
    return np.maximum(e, np.maximum(Z0 - z, z - Z1)) * K
def round_(P): p, w, h = radius(P); return p, np.arctan2(p[..., 0] / w, p[..., 1] / h), w     # 0 on her back, +-pi on her belly
def lap(p): return smooth(43, 60, np.abs(p[..., 0])) * smooth(-14, 4, p[..., 2])       # 1 on her shoulders: there the scales go all round to the front
def trunkS(P):
    p, a, w = round_(P); top = smooth(25, 30, p[..., 2]) * smooth(42, 52, np.abs(p[..., 0])); return plates(a / (2 * np.pi) * NS, -np.interp(p[..., 2], _z, ROW), per=NS, rim=.07 + .19 * smooth(-16, 2, p[..., 2])), smooth(2.12, 1.78, np.abs(a) * (1 - .45 * lap(p)) + .10 * noise(P, .3, 4.)) * smooth(-203, -180, p[..., 2]) * (1 - top), 2 * np.pi * w / NS
def pleats(P):      # the deep folds from her chin to her belly
    p, a, w = round_(P); b = np.pi - np.abs(a); b = b * np.sign(a); m = (1 - lap(p)) * smooth(1.12, .92, np.abs(b)) * smooth(-10, 22, p[..., 2]); return np.abs(np.sin(b * 8.5 + .22 * np.sin(p[..., 2] * .045 + b * 2))), m
def scutes(P):      # broad plates across her belly, from the tail to under her chest, like a crocodile's. How far along its plate a spot is (0 where it comes out from under the last, 1 at its edge), how surely it is belly, which plate
    p, a, w = round_(P); b = np.abs(np.pi - np.abs(a)); s = (p[..., 2] + 5.5 * b * b + 1.1 * noise(P, .30, 41.) + .4 * noise(P, .09, 42.)) / 8.2; s = s + .26 * np.sin(s * 2.1) + .12 * np.sin(s * 4.7 + 1); return 1 - (s - np.floor(s)), smooth(1.12, .90, b) * smooth(-200, -180, p[..., 2]) * smooth(26, 12, p[..., 2]) * (1 - lap(p)), np.floor(s)
def splits(P, j):      # where a row is parted into two or three plates: never above each other, so it is no net. 1 in the joint, and which plate of the row
    p, a, w = round_(P); b = (np.pi - np.abs(a)) * np.sign(a) + .05 * noise(P, .25, 47.); x1 = -.50 + .62 * h2(j, 0 * j, 5.); x2 = x1 + .42 + .45 * h2(j, 0 * j, 6.); two = h2(j, 0 * j, 7.) > .45; o = bell(b - x1, .022); o = np.maximum(o, two * bell(b - x2, .022)); return o, (b > x1) * 1. + two * (b > x2)
SCAR = [((-26, -9), (10, 2), 1.0), ((-20, -16), (15, -7), .7), ((8, -58), (27, -42), 1.0), ((-24, -84), (6, -66), .9), ((-9, -112), (14, -100), .8), ((-8, -40), (-2, -30), .6)]       # (x, z) from, to, how wide
def scars(P):       # old rakes across her belly
    p = P / K; o = np.zeros(P.shape[:-1])
    for (x0, z0), (x1, z1), w in SCAR:
        d = V(x1 - x0, z1 - z0); L = np.hypot(*d); d = d / L; u = ((p[..., 0] - x0) * d[0] + (p[..., 2] - z0) * d[1]) / L; q = -(p[..., 0] - x0) * d[1] + (p[..., 2] - z0) * d[0] - 1.6 * np.sin(u * 2.6) - .4 * noise(P, .12, 43.)
        for k in (-2.6, 0, 2.4): o = np.maximum(o, bell(q - k, .8 * w) * smooth(-.02, .12, u) * smooth(1.02, .8, u + .03 * k))
    return o * (p[..., 1] < -4)
def bellyC(P):      # what that does to her belly's colour
    t, m, j = scutes(P); k = .5 * m * smooth(.10, .0, np.minimum(t, 1 - t)) + .24 * m * smooth(.45, .05, t); jo, w_ = splits(P, j); k = np.maximum(k, .42 * m * jo); v_ = m * .24 * (h2(j, w_, 3.) - .5); sc = .9 * scars(P); st = m * smooth(.1, .9, fbm(P, .22, 4, 44.)) * .38
    def f(a): a = a * (1 - k + v_)[:, None]; a = a * (1 - st[:, None]) + rgb('#5c6a58') * st[:, None]; return a * (1 - sc[:, None]) + rgb('#c9a294') * sc[:, None]
    return f
def trunkD(P):
    def f(Q):
        (h, t, e, r), m, big = trunkS(Q); s, g = pleats(Q); p = Q / K; fold = .6 * bell(np.sin(p[..., 2] * .20 + .45 * np.cos(p[..., 0] * .24) + 1.3 * noise(Q, .30, 2.)), .45) * smooth(30, 46, p[..., 2]) * (1 - m) * .7      # folds across the front of her neck, where it bends
        so, sw = sore(Q); sw = sw * .6; m = m * (1 - .85 * so)
        return (1.0 * sw + (h * (.38 - .05 * smooth(-16, 2, p[..., 2]) - .10 * smooth(26, 36, p[..., 2])) * np.minimum(big, 9.5) - .5) * m + ((s ** .55) * 1.9 - 1.1) * g * (1 - .8 * m) - .7 * fold + (lambda c_: (1.5 * c_[0] * smooth(1., .93, c_[0]) * (1 - .7 * splits(Q, c_[2])[0]) - .6) * c_[1] * (1 - .35 * g))(scutes(Q)) - .5 * scars(Q) + fbm(Q, .5, 3, 2.) * .7 * (1 - .8 * g)) * K + barn(Q)[0] * (1 - .75 * g) * smooth(20, 12, p[..., 2])
    return near(P, trunkF(P), 7 * K, f) if P.ndim > 2 else f(P)
# her neck and shoulders are climbed, so they get more of the triangles: blown up before they are thinned out, and back
_dz = np.linspace(-260, 140, 1601); _ds = 1 + 1.4 * smooth(-28, -4, _dz) * smooth(96, 84, _dz); _dc = np.cumsum(_ds) * (_dz[1] - _dz[0])
# (no barnacles from her shoulders up, where one climbs: near by each is a dozen big triangles, like a broken post)
def closer(v): p = v / K; k = np.interp(p[:, 2], _dz, _ds); return np.c_[p[:, 0] * k, p[:, 1] * k, np.interp(p[:, 2], _dz, _dc)] * K
def back(v): p = v / K; z = np.interp(p[:, 2], _dc, _dz); k = np.interp(z, _dz, _ds); return np.c_[p[:, 0] / k, p[:, 1] / k, z] * K
def skin(c, bk, sc=None, seed=0., pl=None, b0=.0, bn=(.085, 9, 1.), gap=0., be_=None):
    """bk: 1 on her back, 0 on her belly. sc: what plates() gave and how much of a scale it is. pl: her folds. bn: the barnacles of its relief (size, seed, how much), or they are painted where none sit. gap: how dark the joints between scales are, for what is only seen from afar. be_: changes the colour of her belly"""
    p = c.p; n1, n2, n3 = fbm(p, .60, 4, 1. + seed), fbm(p, .13, 4, 2. + seed), fbm(p, .030, 3, 3. + seed); b = smooth(.30, .62, np.clip(bk + .13 * n1 + .06 * n2, 0, 1)); a = mixc(DEEP, SEA, np.clip(.40 + .26 * n1 + .22 * n2, 0, 1)); wear = 0 * n1
    if sc is not None:
        (h, t, e, r), m = sc; a = a * (1 + m * (.42 * (r - .5) - .34 * smooth(.45, .0, t)))[:, None]; a = a * (1 + .10 * m * np.sin(t * 46 + 2 * n2))[:, None]; wear = m * smooth(.13, .02, e) * smooth(.30, .6, t) * np.clip(.75 + .35 * n2, 0, 1); a = a * (1 - .62 * wear[:, None]) + rgb('#a9b79a') * .62 * wear[:, None]
        w2 = (m * smooth(.75, .98, r) * .5)[:, None]; a = a * (1 - w2) + a * V(1.25, .95, .70) * w2       # here and there a scale that has gone brown
    be = mixc(PALE, CREAM, np.clip(.45 + .20 * n2 + .12 * n1, 0, 1)); be = be * (1 - .07 * smooth(.2, 1.2, n1))[:, None]
    if pl is not None: s, g = pl; k = (g * smooth(.42, .04, s))[:, None]; be = be * (1 - .72 * k) + rgb('#5a3a48') * .72 * k
    sp = smooth(.5, 1.1, fbm(p, .055, 2, 7. + seed)) * .09; be = be * (1 - sp[:, None]) + rgb('#6f8a80') * sp[:, None]; be = be if be_ is None else be_(be); q_ = 0 * n1
    if gap: (h, t, e, r), m = sc; q_ = gap * m * np.maximum(smooth(.16, .03, e), .8 * smooth(.30, .0, t)); be = be * (1 + m * .55 * (r - .5))[:, None]
    a = be * (1 - b[:, None]) + a * b[:, None]; a = a * (1 + .10 * n3)[:, None]
    mo = smooth(.25, .95, c.n[:, 1] * .75 + .30 * n1 + .25 * n2 - .10) * b * np.clip(.8 + .25 * n3, 0, 1) * (1 - .6 * wear) * (1 - .6 * (gap > 0)); mc = mixc('#33482a', '#788c48', np.clip(.45 + .35 * n3 + .25 * n2, 0, 1)); a = a * (1 - .58 * mo[:, None]) + mc * .58 * mo[:, None]
    ba, o, d = barn(p, *bn[:2]); o = o * (1 - b0) * bn[2]; a = a * (1 - .9 * o[:, None]) + mixc('#d6cdb2', '#4a4438', smooth(.17, .09, d) + .35 * smooth(.30, .44, d) + .12 * n3) * .9 * o[:, None]
    k = smooth(.95, .35, c.ao); a = a * ((1 - .50 * k) * (1 - q_))[:, None]; return a, np.clip(.38 + .32 * mo + .3 * o + .07 * n2 - .08 * (1 - b), .22, .95), mo
def stained(p, k): t = (smooth(-.2, 1.1, fbm(p, .16, 4, 45.)) * .45)[:, None]; return lambda a: (a * (1 - t) + rgb('#7d8068') * t) * V(k, k * .97, k * .90)      # her cream skin, less clean
def skinH(p, n):    # the fine relief: pores, cracks, wrinkles
    a, b_, _ = cells(p, .045, 1); return .0016 * smooth(0, .22, b_ - a) - .0030 * crease(p, [.16, .06, .16], 3., 3, 4) + .0022 * fbm(p, .035, 3)
def along(v, at, W):    # between two bones of the back both hold it
    z = v[:, 2] / K; s = np.array([b for _, b in SP], float); i = np.clip(np.searchsorted(s, z) - 1, 0, len(s) - 2); u = np.clip((z - s[i]) / (s[i + 1] - s[i]), 0, 1); u = u * u * (3 - 2 * u) * .5 + u * .5
    for j in range(len(z)): W[j, at[SP[i[j]][0]]] += 1 - u[j]; W[j, at[SP[i[j] + 1][0]]] += u[j]
    return W
def trunkW(v, at, W):    # her shoulders go a little way with the arms
    W = along(v, at, W); p = v / K; k = smooth(62, 84, np.abs(p[:, 0])) * smooth(-14, 2, p[:, 2]) * .85
    W *= (1 - k)[:, None]; W[:, at['shoulderL']] += k * (p[:, 0] > 0); W[:, at['shoulderR']] += k * (p[:, 0] < 0); return W
def mount(P):       # her flesh has grown up round the islands on her shoulders: wide at the rim, narrow where the arm begins
    p = P / K; z = p[..., 2]; k = np.clip((z - 8) / 20, 0, 1.2); rx, ry = 17.5 + 5.6 * k, 15.5 + 4.0 * k; u = np.hypot((p[..., 0] - 62) / rx, p[..., 1] / ry); e = (u - 1) * ry * .92; t = z - 29.4 - 1.6 * noise(P, .16, 12.) - .8 * noise(P, .4, 13.); m = np.clip(.5 + .5 * (e - t) / 3.4, 0, 1); return np.maximum(e * m + t * (1 - m) + 3.4 * m * (1 - m), 6 - z) * K * .92
def shoulders():
    s = []
    for x in (S(el((64, -1, 12.5), (24, 23, 19)), None, 'chest', 9 * K), S((mount, m_(35, -24, 4), m_(89, 24, 36)), None, 'chest', 6 * K), S(el((28, -27, 7), (32, 14, 22), (0, 10, 0)), None, 'chest', 9 * K), S(el((38, 21, 13), (27, 12, 19)), None, 'chest', 8 * K), S(el((36, 1, 25.5), (20, 15, 10), (0, 28, 0)), None, 'chest', 8 * K)): s += [x, x.flip()]
    return s
def fan(z, H, L, i):
    """one of the ragged plates that stand along her back, leaning towards the tail"""
    rs = np.random.RandomState(i + 3); n = 5; pts = [(-L * .5, -4)]
    for j in range(n): u = (j + .5) / n; h = H * math.sin(math.pi * (.16 + .66 * u)) * rs.uniform(.82, 1.12); x = L * (-.5 + u) + H * .32 * u; pts += [(x - L * .07, h), (x + L * .10, h * .70)]
    return S(plate(m_(0, float(IU(z)) - .6, z), [(x * K, y * K) for x, y in pts + [(L * .5, -4)]], 1.1 * K, 1.0 * K, (0, 90, 0)), None, 'chest', .4 * K)
# Her arms are drawn as for narrow shoulders and then moved out by DX, her hands also made bigger from the wrist on by HS
DX, HS = 24, 1.25
def moved(kw, s=1.):
    c0 = V(150, -2, 16) * K; A = lambda P: (P - V(DX * K, 0, 0) - c0) / s + c0; B = lambda p: (p - c0) * s + c0 + V(DX * K, 0, 0); o = dict(kw)
    o['parts'] = [S(((lambda f: lambda P: f(A(P)) * s)(q.f), B(np.asarray(q.lo, float)), B(np.asarray(q.hi, float))), q.col, q.bone, q.k and q.k * s, q.op, q.soft) for q in kw['parts']]
    if kw.get('disp'): o['disp'] = lambda P: kw['disp'](A(P)) * s
    def mat(c): c2 = types.SimpleNamespace(**{**vars(c), 'p': A(c.p)}); r = kw['mat'](c2); c.ao = c2.ao; return r
    o['mat'] = mat; o['weigh'] = lambda v, at, W: kw['weigh'](A(v), at, W); return o
# ---- her arms. Along x; the elbow's inner side is +z, the back of the arm -z and up
AX = np.array([(38, 21.5, 16), (52, 21.6, 17.2), (66, 19.4, 19), (82, 16.4, 17), (98, 15.6, 17), (112, 16, 18.2), (128, 13.2, 15.4), (142, 10, 12.2), (152, 6.8, 10.2), (162, 6.2, 10)], float); AY, AZ = [PC(AX[:, 0], AX[:, i]) for i in (1, 2)]; NA = 18
_x = np.linspace(44, 192, 500); _p = NA / (2 * np.pi * .5 * (AY(np.clip(_x, 38, 150)) + AZ(np.clip(_x, 38, 150)))); ROWA = np.r_[0, np.cumsum(.5 * (_p[1:] + _p[:-1]) * np.diff(_x))]
def armF(P):
    p = P / K; x = np.clip(p[..., 0], 44, 162); e_ = np.sqrt(np.clip(1 - np.clip((x - 141) / 11, 0, 1) ** 2, .05, 1)); h, w = AY(x) * e_, AZ(x) * e_; q = np.hypot((p[..., 1] + 2) / h, (p[..., 2] - 16) / w); o = np.maximum((q - 1) * np.minimum(h, w) * .9, np.maximum(44 - p[..., 0], p[..., 0] - 151)); b = np.linalg.norm(p - V(44, -2, 13), axis=-1) - 19; k = np.clip(.5 + .5 * (o - b) / 6, 0, 1); return (o * (1 - k) + b * k - 6 * k * (1 - k)) * K      # a round shoulder, so that it stays closed however the arm hangs
def sail(P):        # the fin along the back of her forearm, with rays
    p = P / K; x = p[..., 0]; u = (x - 103) / 44; ray = np.abs(np.sin(u * 5.5 * np.pi)); d = 23 * np.sin(np.pi * np.clip(u, 0, 1) ** .62) ** .8 * (.80 + .20 * ray); d = np.where((u < 0) | (u > 1), -3, d); z = 16 - AZ(np.clip(x, 38, 150)) * .55 - p[..., 2]; th = 2.1 * (1 - .42 * np.clip(z / 20, 0, 1)) + .35 * ray
    return np.maximum.reduce([np.abs(p[..., 1] + 1) - th, (z - d - 5) * .7, -z, 101 - x, x - 149]) * K
def armA_(P): p = P / K; return np.arctan2(p[..., 2] - 16, p[..., 1] + 2)       # 0 up, +-pi where the palm is
def armB_(P): a = armA_(P) + .35; return np.abs(np.where(a > np.pi, a - 2 * np.pi, a))       # how far round from the top of her arm, without a jump on its under side
def armU(P):         # under her upper arm lie broad plates across it, as on her belly. How far along its plate a spot is, how surely it is there, which plate
    p = P / K; x = p[..., 0]; b = np.pi - armB_(P); s = (x + 2.6 * b * b + 1.3 * noise(P, .30, 51.) + .4 * noise(P, .09, 52.)) / 6.4; s = s + .24 * np.sin(s * 2.3 + 1) + .10 * np.sin(s * 5.1); return s - np.floor(s), smooth(1.45, 1.0, b + .12 * noise(P, .3, 53.)) * smooth(44, 52, x) * smooth(122, 108, x) * smooth(3.2, 1.2, armF(P) / K), np.floor(s)
def armS(P): p = P / K; a = armA_(P); x = p[..., 0]; b = np.arcsin(np.clip((44 - x) / 23, 0, 1)); return plates(a / (2 * np.pi) * NA, np.interp(x, _x, ROWA) - b * 2.7, 5., NA), np.maximum(smooth(2.35, 1.95, armB_(P) * (1 - .55 * smooth(74, 54, x)) + .1 * noise(P, .3, 6.)), .7) * smooth(3.5, 1.2, armF(P) / K) * smooth(26, 34, x)
def armD(P):
    def f(Q): (h, t, e, r), m = armS(Q); p = Q / K; u, k_, _ = armU(Q); m = m * (1 - k_); fold = (1 - k_) * bell(np.sin(p[..., 0] * .42 + .6 * noise(Q, .4, 3.)), .25) * (bell(p[..., 0] - 98, 13) + bell(p[..., 0] - 150, 8)) * (1 - m); skin_ = smooth(2.6, .8, armF(Q) / K); return (((h * 1.75 - .4) * m + (1.7 * u * smooth(1., .92, u) - .6) * k_ - .8 * fold + .55 * fbm(Q, .4, 3, 5.)) * K + barn(Q, .075, 5)[0] * smooth(152, 140, p[..., 0])) * skin_      # none of it on the fin, which is thin: it tore
    return near(P, armF(P), 6 * K, f) if P.ndim > 2 else f(P)
def armW(v, at, W):
    x = v[:, 0] / K; k = [smooth(43, 61, x), smooth(83, 113, x), smooth(138, 160, x), smooth(162, 174, x), smooth(175, 186, x), 0 * x]; o = 1.
    for n, a, b in zip(('shoulderL', 'armAL', 'armBL', 'handL', 'finAL', 'finBL'), [1 + 0 * x] + k[:5], k): W[:, at[n]] = a * (1 - b)
    return W
# her hand: a paddle with four fingers and a thumb (+z). The palm looks down
FN = [((156, -2, 5.5), (180, -2.6, -.5), 3.5, 2.7), ((158, -1.6, 12), (188, -2.4, 9.5), 3.9, 3.0), ((158, -1.6, 19.5), (189, -2.4, 20), 3.9, 3.0), ((156, -2, 26), (183, -2.8, 30), 3.6, 2.8), ((151, -3, 27), (168, -4.5, 39), 3.7, 2.9)]
def fingers(P):      # how far along the nearest finger, and how far from its middle line
    q = P / K; D = np.full(P.shape[:-1], 1e9); T = np.zeros(P.shape[:-1])
    for a, b, r, _ in FN: d, t = seg(q, a, b); d = d / r; k = d < D; D = np.where(k, d, D); T = np.where(k, t, T)
    return T, D
def web(P):
    q = P / K; x, z = q[..., 0] - 142, q[..., 2] - 16; a = np.arctan2(z, x); R = np.hypot(x, z); tip = [(math.atan2(b[2] - 16, b[0] - 142), math.hypot(b[0] - 142, b[2] - 16)) for _, b, _, _ in FN]; A = np.array([t[0] for t in tip]); L = np.array([t[1] for t in tip]); r = np.interp(a, A, L, left=0, right=0); i = np.clip(np.searchsorted(A, a) - 1, 0, 3); u = np.clip((a - A[i]) / (A[i + 1] - A[i]), 0, 1); r = r * (.95 - .20 * np.sin(np.pi * u)); return np.maximum(np.abs(q[..., 1] + 2.4) - .75, (R - r) * .75) * K
def hand():
    s = [S(el((157, -2, 16), (14, 5.8, 13.5)), None, 'handL', 3 * K), S(el((149, -2, 16), (12.5, 7.8, 10.6)), None, 'handL', 3 * K), S((web, m_(142, -5, -8), m_(192, 1, 44)), None, 'handL', 1.2 * K)]
    for a, b, r, q in FN: s += [S(cp(a, b, r, q), None, 'handL', 2 * K), S(el(V(*a) * .28 + V(*b) * .72 + V(0, .5, 0), (3.6, q + .7, q + .7)), None, 'handL', 1.4 * K)]
    return s
def claws():         # as long as a car: thick and ringed where they come out of the flesh, bent down, worn at the points
    s = []
    for i, (a, b, r, q) in enumerate(FN):
        a, b = V(*a), V(*b); d = (b - a) / np.linalg.norm(b - a); w = r / 3.7; L = (6.6, 7.8, 7.4, 6.2, 6.0)[i]; P = [b - d * 1.6 + V(0, .9, 0), b + d * (r * .55) + V(0, 1.0, 0), b + d * (r * .55 + L * .5) + V(0, .1, 0), b + d * (r * .55 + L) + V(0, -2.7, 0)]; R = [1.9 * w, 2.0 * w, 1.35 * w, .28]
        s += [S(cp(P[k], P[k + 1], R[k], R[k + 1]), None, 'finBL', .5 * K) for k in range(3)]
    return s
def along_claw(P):   # 0 where it leaves the finger, 1 at its point
    q = P / K; D = np.full(P.shape[:-1], 1e9); T = np.zeros(P.shape[:-1])
    for a, b, r, _ in FN: a, b = V(*a), V(*b); d = (b - a) / np.linalg.norm(b - a); e = np.linalg.norm(q - b - d * 3.5, axis=-1); k = e < D; D = np.where(k, e, D); T = np.where(k, ((q - b) @ d) / (r * .55 + 7.), T)
    return np.clip(T, 0, 1)
def clawD(P): t = along_claw(P); return (.16 * np.sin(t * 34 + .8 * noise(P, .1, 3.)) * smooth(.75, .2, t) + .16 * fbm(P, .05, 3, 6.)) * K
def clawM(c):
    t = along_claw(c.p); n = fbm(c.p, .07, 4, 2.); a = mixc('#2a231d', '#b7a67e', np.clip(smooth(.12, .85, t) + .18 * n + .10 * np.sin(t * 34), 0, 1)); g = (smooth(.45, 0, t) * smooth(-.1, .8, n) * .5)[:, None]; return dict(alb=a * (1 - g) + rgb('#3f4a24') * g, rough=.42 + .15 * n.clip(-1, 1))
def webbed(P): p = P / K; return smooth(1.15, 1.6, fingers(P)[1]) * smooth(163, 169, p[..., 0])
def handS(P): p = P / K; return plates((p[..., 2] - 16) / 4.6, (p[..., 0] - 140) / 4.2, 8.), np.maximum(smooth(-1.4, .6, p[..., 1] + .5), .8) * smooth(1.7, 1.2, fingers(P)[1] - 6 * smooth(168, 160, p[..., 0]))
def handD(P):
    (h, t, e, r), m = handS(P); p = P / K; f, d = fingers(P); low = smooth(-1.5, -4, p[..., 1]); return (h * .95 * m + .75 * (bell(f - .44, .055) + .8 * bell(f - .93, .06)) * smooth(-2.5, .5, p[..., 1]) * smooth(1.7, 1.1, d) - .45 * (bell(f - .36, .014) + bell(f - .52, .014) + bell(f - .64, .012)) * smooth(1.7, 1.1, d) + .28 * np.sin(np.arctan2(p[..., 2] - 16, p[..., 0] - 142) * 46) * webbed(P) - .55 * bell(np.sin(p[..., 0] * .55 + .4 * noise(P, .2, 3.)), .2) * low + .3 * fbm(P, .25, 3, 9.)) * K
def webM(c, a, r):     # the skin between her fingers is thin and dusky, with veins
    w = webbed(c.p); v_ = smooth(.80, .97, ridge(c.p, .16, 5., 3)); k = (.62 * w)[:, None]; a = a * (1 - k) + mixc('#3d5a5c', '#7c4a4a', np.clip(.35 + .4 * fbm(c.p, .2, 3, 4.) + .5 * v_, 0, 1)) * k; return dict(alb=a, rough=r)
def handM(c):
    k_ = smooth(162, 146, c.p[:, 0] / K); q = handS(c.p); a, r, _ = skin(c, (.5 + .75 * np.clip(c.n[:, 1], -.7, .7)) * (1 - k_) + (1.30 - .40 * armB_(c.p)) * k_, q, 7., b0=1., gap=.55, be_=stained(c.p, .88))       # towards the wrist it is coloured as the arm is
    return webM(c, a, r)
def flip(root, tip, w0, w1, sweep, th, bones):
    """a paddle: from root to tip, its width along z"""
    root, tip = V(*root), V(*tip); d = tip - root; L = np.linalg.norm(d); d = d / L; up = np.cross(V(0, 0, 1), d); up /= np.linalg.norm(up); fw = np.cross(d, up)
    def f(P):
        q = P / K - root; t = q @ d; u = np.clip(t / L, -.2, 1.0); c = sweep * u ** 2; w = (w0 + (w1 - w0) * u) * np.sqrt(np.clip(1.03 - np.clip(u, 0, 1) ** 5, .03, 2)); h = th * (1 - .72 * np.clip(u, 0, 1)); a = (q @ fw - c) / w; b = (q @ up) / h; e = (np.sqrt(np.abs(a) ** 2.4 + b * b + 1e-9) - 1) * h * .8; return np.maximum(np.maximum(e, (t - L)), -6 - t) * K
    lo = np.minimum(root, tip) - 20; hi = np.maximum(root, tip) + 20
    def wgh(v, at, W):
        t = ((v / K - root) @ d) / L; W[:, at[bones[0]]] = 1 - smooth(.24, .46, t); W[:, at[bones[1]]] = smooth(.24, .46, t) * (1 - smooth(.56, .80, t)); W[:, at[bones[2]]] = smooth(.56, .80, t); return W
    pts = [root + d * L * s for s in (0, .36, .68)]; return S((f, m_(*lo), m_(*hi)), None, bones[0]), wgh, pts, (root, d, up, fw, L)
F2 = flip((42, -14, -88), (88, -27, -116), 13, 8, -13, 6.2, ('fbaL', 'fbbL', 'fbcL')); F3 = flip((2.5, 0, -187), (46, 0, -206), 13, 6.5, -10, 3.2, ('fluL', 'flvL', 'flwL'))
EYE = V(18., 12., 104.); ER = 4.6; LOOK = V(.42, -.02, .9); LOOK /= np.linalg.norm(LOOK)
def bones(C):
    b = lambda n, p, par=None: C.bone(n, m_(*p), par); P2 = lambda n, p, par: C.pair(n, tuple(m_(*p)), par); b('root', (0, 0, 0)); Z = dict(SP); b('s2', (0, 0, Z['s2']), 'root')
    for L in (['s2', 's1', 'hip', 'tail0', 'tail1', 'tail2', 'tail3'], ['s2', 'chest', 'neck0', 'neck1', 'neck2', 'head']):
        for a, c in zip(L, L[1:]): b(c, (0, 0, Z[c]), a)
    b('jaw', (0, -2, 90), 'head'); b('throat', (0, -9, 86), 'head'); b('tongue', (0, -9, 98), 'jaw')
    for n in ('eye', 'lidU', 'lidD'): P2(n, EYE, 'head')
    P2('pup', EYE + LOOK * ER, 'eye'); P2('brow', (18, 19, 104.5), 'head'); P2('shoulder', (38 + DX, 2, 16), 'chest')
    for n, x, par in (('armA', 44, 'shoulder'), ('armB', 98, 'armA'), ('hand', 150, 'armB'), ('finA', 150 + 18 * HS, 'hand'), ('finB', 150 + 30 * HS, 'finA')): P2(n, (x + DX, -2, 16), par)
    for n, p, par in (('fba', F2[2][0], 'hip'), ('fbb', F2[2][1], 'fba'), ('fbc', F2[2][2], 'fbb'), ('flu', F3[2][0], 'tail3'), ('flv', F3[2][1], 'flu'), ('flw', F3[2][2], 'flv')): P2(n, p, par)
# ---- what got caught on her in all those years, and says how big she is: a trawler and a channel buoy. They don't hurt
def frame(c, yaw, pitch, roll): return V(*c), euler(pitch, yaw, roll)
def basis(c, z, y): z = V(*z); z /= np.linalg.norm(z); x = np.cross(V(*y), z); x /= np.linalg.norm(x); return V(*c), np.stack([x, np.cross(z, x), z], 1)
def chest(x, z):      # where the skin of her chest is, seen from the front
    y = np.linspace(-45, 0, 451); P = np.stack([0 * y + x, y, 0 * y + z], -1); e = [np.linalg.norm((P - V(*c)) / V(*r), axis=1) - 1 for c, r in (((64, -1, 13), (24, 23, 20)), ((28, -27, 7), (32, 14, 22)))]; return float(y[np.argmax(np.minimum.reduce([trunkF(P * K)] + e) < 0)])
BOAT = basis((36, chest(36, 17) + .5, 17), (.90, .12, .42), (-.20, -.80, .56)); BUOY = basis((-113 - DX, 13.4, 12), (.3, .1, 1), (-.45, 1, -.3))
def boatF(P):
    q = (P / K - BOAT[0]) @ BOAT[1]; x, y, z = q[..., 0], q[..., 1], q[..., 2]; t = np.clip(z / 8.5, -1, 1); w = 2.6 * np.sqrt(np.clip(1 - np.abs(np.where(t > 0, t, t * .72)) ** 2.6, 0, 1)) + 1e-3; sheer = 1.9 + 1.1 * t * t; bot = -1.9 + 1.2 * np.clip(t, 0, 1) ** 2; k = np.clip((y - bot) / 3.2, .0, 1) ** .55; hull = np.maximum.reduce([np.abs(x) - w * k, y - sheer, bot - y, np.abs(z) - 8.5]); deck = np.maximum.reduce([np.abs(x) - w * k + .3, .9 - y, np.abs(z) - 7.9]); hull = np.maximum(hull, -deck)
    bx_ = lambda cx, cy_, cz, hx, hy, hz: np.maximum.reduce([np.abs(x - cx) - hx, np.abs(y - cy_) - hy, np.abs(z - cz) - hz]); cab = np.minimum(bx_(0, 2.4, -3.2, 1.45, 1.6, 1.9), bx_(0, 4.1, -3.2, 1.75, .16, 2.3)); win = np.minimum(bx_(0, 3.0, -3.2, 2, .45, 1.3), bx_(0, 3.0, -1.4, 1.0, .45, .5)); cab = np.maximum(cab, -np.where(np.abs(np.abs(x) - 1.45) < .2, win, 9)); mast = np.maximum(np.hypot(x, z - 2.2) - .20, np.abs(y - 4.2) - 3.6); boom = np.maximum(np.hypot(x - .0, (y - 3.0) - (z - 2.2) * .5) - .14, np.abs(z - 4.6) - 2.6); return np.minimum.reduce([hull * .8, cab, mast, boom]) * K
def buoyF(P):
    q = (P / K - BUOY[0]) @ BUOY[1]; y = q[..., 1]; r = np.hypot(q[..., 0], q[..., 2]); a = np.arctan2(q[..., 0], q[..., 2]); body = np.maximum(r - 2.1, np.abs(y) - 1.0) ; rim = np.hypot(r - 2.1, y) - .32; k = np.clip((y - 1) / 4.2, 0, 1); leg = np.maximum(np.abs(r - 1.5 * (1 - k) - .35) - .14, np.maximum(np.abs(np.sin(a * 2)) * r - .16, np.abs(y - 3.0) - 2.2)); top = np.maximum(r - .62, np.abs(y - 5.6) - .55); ring = np.hypot(r - 1.0, y - 3.1) - .13; return np.minimum.reduce([body, rim, leg * .7, top, ring]) * K
def junkM(c):
    p = c.p / K; o = np.tile(rgb('#6b5a4a'), (len(p), 1)); n = fbm(c.p, .05, 3); ru = smooth(.1, .9, fbm(c.p, .07, 4, 3.) + .55 * (1 - c.ao)); q = (p - BOAT[0]) @ BOAT[1]; b = np.linalg.norm(q, axis=1) < 12; hu = np.where((q[:, 1] < -.1)[:, None], rgb('#a63a2a'), np.where((q[:, 1] < .25)[:, None], rgb('#efe6cf'), rgb('#2f6f96'))); hu = np.where(((q[:, 1] > 2.0) & (np.abs(q[:, 2] + 3.2) < 2.5) & (np.abs(q[:, 0]) < 2))[:, None], rgb('#e9dcc0'), hu); hu = np.where(((np.abs(q[:, 1] - .95) < .25) & (np.abs(c.n @ BOAT[1][:, 1]) > .7))[:, None], rgb('#9a7a55'), hu); o = np.where(b[:, None], hu, o)
    q = (p - BUOY[0]) @ BUOY[1]; b = np.linalg.norm(q, axis=1) < 8; bu = np.where((np.abs(q[:, 1] - 3.2) < .75)[:, None], rgb('#f3ead2'), rgb('#d3392a')); o = np.where(b[:, None], bu, o); o = o * (1 + .08 * n)[:, None]; o = o * (1 - .62 * ru[:, None]) + mixc('#7a4526', '#3c2a22', np.clip(.5 + .4 * n, 0, 1)) * .62 * ru[:, None]; g = smooth(.3, 1., fbm(c.p, .10, 3, 8.))[:, None] * .5; return dict(alb=o * (1 - g) + rgb('#5f7a34') * g, rough=.5 + .3 * ru)
def junk():
    L = [S((boatF, m_(*(BOAT[0] - 10)), m_(*(BOAT[0] + 10))), None, 'chest'), S((buoyF, m_(*(BUOY[0] - 8)), m_(*(BUOY[0] + 8))), None, 'armBR')]
    return L
def body():
    C = Cast('tilly', 2048); C.scale = 2.4; C.dirt = 50; bones(C)
    def trunkM(c): (q, m, _), pl = trunkS(c.p), pleats(c.p); so_ = smooth(42, 52, np.abs(c.p[:, 0] / K)) * smooth(-10, -2, c.p[:, 2] / K); c.ao = c.ao * (1 - so_) + np.clip(.45 + .75 * q[0] + .5 * (1 - m), 0, 1) * so_; a = np.abs(round_(c.p)[1]) * (1 - .45 * lap(c.p / K)); so, sw = sore(c.p); al, r, _ = skin(c, 1.32 - .43 * a, (q, m * (1 - .85 * so)), pl=pl, be_=bellyC(c.p), bn=(.085, 9, (1 - .75 * pl[1]) * smooth(20, 12, c.p[:, 2] / K))); g = (smooth(8, -75, c.p[:, 2] / K + 9 * fbm(c.p, .3, 3, 14.)) * .62 * (1 - m))[:, None]; al = al * (1 - g) + al * V(.56, .70, .60) * g; p_ = c.p / K; ro = (smooth(22, 29, p_[:, 2] + 3 * fbm(c.p, .2, 3, 15.)) * smooth(19, 25, np.abs(p_[:, 0])) * .85)[:, None]; al = al * (1 - ro) + (mixc('#8d8a72', '#5f7a3a', np.clip(.5 + .7 * fbm(c.p, .12, 4, 16.), 0, 1))) * ro; k = (.88 * smooth(.02, .55, so))[:, None]; raw = mixc('#d98a86', '#a2333c', np.clip(1.25 * so - .25 + .18 * fbm(c.p, .03, 3), 0, 1)); raw = raw * (1 - .6 * smooth(.88, 1., so))[:, None]; return dict(alb=al * (1 - k) + raw * k, rough=r * (1 - k[:, 0]) + .28 * k[:, 0])
    C.part('trunk', [S((trunkF, m_(-74, -41, Z0 - 1), m_(74, 36, Z1 + 1)), None, 's2')] + shoulders(), .72 * K, int(34000 * THIN), .02, trunkD, trunkM, skinH, uv=.60, coat=.3, sss=.12, weigh=trunkW, micro=.006, dense=(closer, back))
    fz = [12, -1, -16, -32, -48, -64, -80, -96, -111, -125, -139, -152, -164, -175]; fh = [1.45 * q for q in (7.5, 10.5, 12, 13, 13, 12.4, 11.5, 10.5, 9.4, 8.2, 7, 5.8, 4.6, 3.4)]; L = [fan(z, h, 7 + h * .62, i) for i, (z, h) in enumerate(zip(fz, fh))]
    def fanM(c): p = c.p / K; u = np.clip((p[:, 1] - IU(np.clip(p[:, 2], Z0, Z1))) / 11, 0, 1); a, r, _ = skin(c, 1., None, 11., b0=.3); t = (.75 * smooth(.25, .95, u + .1 * fbm(c.p, .1, 3)))[:, None]; return dict(alb=a * (1 - t) + mixc('#b56a4a', '#e0a876', u) * t, rough=r)
    C.part('fans', L, .42 * K, 3200, .4 * K, lambda P: (.30 * np.sin(P[..., 2] / K * 1.7 - P[..., 1] / K * .5) + .3 * fbm(P, .12, 3, 3.)) * K, fanM, skinH, uv=.6, coat=.2, sss=.35, weigh=along, micro=.004)
    def armM(c): q = armS(c.p); u, k_, j_ = armU(c.p); q = (q[0], q[1] * (1 - k_)); c.ao = np.clip(.34 + .85 * q[0][0], 0, 1) * q[1] + .92 * (1 - q[1]); a = armB_(c.p) * (1 - .55 * smooth(74, 54, c.p[:, 0] / K)); s = smooth(1.5, 3.5, armF(c.p) / K)[:, None]; al, r, _ = skin(c, 1.30 - .40 * a, q, 5., gap=.65, be_=stained(c.p, .82), bn=(.075, 5, smooth(152, 140, c.p[:, 0] / K) * smooth(2.6, .8, armF(c.p) / K))); g_ = 1 - k_ * (.58 * smooth(.10, .0, np.minimum(u, 1 - u)) + .22 * smooth(.45, .05, u) + .20 * (h2(j_, 0 * j_, 9.) - .5)); st_ = (k_ * (.16 + .42 * smooth(-.1, .9, fbm(c.p, .20, 4, 54.))))[:, None]; al = (al * (1 - st_) + rgb('#5c6a58') * st_) * g_[:, None]; w = mixc('#24525a', '#b0644c', smooth(-2, -14, c.p[:, 2] / K + 0 * a)); return dict(alb=al * (1 - .7 * s) + w * .7 * s * (.8 + .4 * np.abs(np.sin((c.p[:, 0] / K - 103) / 44 * 5.5 * np.pi)))[:, None], rough=r)
    C.part('arm', [S((armF, m_(20, -27, -9), m_(161, 24, 42)), None, 'armAL'), S((sail, m_(102, -4, -24), m_(148, 2, 12)), None, 'armBL', 1.6 * K)], .62 * K, int(7000 * THIN), .02, armD, armM, skinH, both=True, uv=.72, coat=.3, sss=.12, weigh=armW, micro=.005); C.parts[-1] = moved(C.parts[-1])
    C.part('hand', hand(), .40 * K, 6200, .02, handD, handM, skinH, both=True, uv=.95, coat=.3, sss=.18, weigh=armW, micro=.004); C.parts[-1] = moved(C.parts[-1], HS)
    C.part('claws', claws(), .20 * K, 800, .01, clawD, clawM, lambda p, n: .0016 * fbm(p, [.10, .012, .012], 3, 1.), both=True, uv=1.1, coat=.5, sss=0, weigh=armW, micro=.003); C.parts[-1] = moved(C.parts[-1], HS)
    def paddle(g, w0, w1, sweep, amp):
        root, d, up, fw, L = g
        # scales on the thick half, long finger bones that spread under the skin towards its edge
        def look(P): q = P / K - root; t = (q @ d) / L; w = q @ fw + 1.2 * noise(P, .12, 61.); return t, plates(w / 4.4, q @ d / 4.0, 21.), smooth(.62, .42, t + .05 * noise(P, .2, 62.)), np.abs(np.sin(w * (.62 - .22 * t) + 1.2 * t)) ** 1.6 * smooth(.34, .56, t)
        def D(P): t, (h, _, e, r), m, ray = look(P); q = P / K - root; u = np.clip(t, 0, 1); flat = smooth(.90, .55, np.abs(q @ fw - sweep * u * u) / (w0 + (w1 - w0) * u)) * smooth(1., .85, t); return ((h * 1.0 - .3) * m + .85 * ray + fbm(P, .2, 2, 8.) * .35) * K * amp * flat      # none of it on the thin rim, or that tears
        def M_(c):
            t, q, m, ray = look(c.p); c.ao = np.clip(.34 + .85 * q[0], 0, 1) * m + (.62 + .38 * ray) * (1 - m); a, r, _ = skin(c, .5 + .9 * np.clip(c.n @ up, -.6, .6), (q, m), 7., gap=.6, be_=stained(c.p, .70)); u_ = smooth(.1, -.5, c.n @ up)
            st = (u_ * (.42 + .44 * smooth(-.1, .9, fbm(c.p, .18, 4, 63.))))[:, None]; a = a * (1 - .16 * u_ - .42 * u_ * m * smooth(.30, .05, q[0]))[:, None]; a = a * (1 - st) + rgb('#4a6152') * st; e = (smooth(.52, 1., t + .06 * fbm(c.p, .2, 3, 64.)) * (.80 - .30 * ray))[:, None]; return dict(alb=a * (1 - e) + mixc('#24525a', '#8a5548', .7 * smooth(.8, 1.02, t)) * e, rough=r)
        return D, M_
    for n, F_, tr in (('fb', F2, 1400), ('flu', F3, 1100)): D, M_ = paddle(F_[3], *((13, 8, -13, 1.) if n == 'fb' else (13, 6.5, -10, .55))); C.part(n, [F_[0]], .8 * K, tr, .01, D, M_, skinH, both=True, uv=.60, coat=.25, sss=.25, weigh=F_[1], micro=.005)
    for n, q, tr in zip(('boat', 'buoy'), junk(), (1900, 1100)): C.part(n, [q], .17 * K, tr, .02 * K, None, junkM, lambda p, n: .0012 * fbm(p, .02, 3), uv=1.3, micro=.002)
    # weed that hangs from her neck and shoulders like a mane
    L = []; rm = np.random.RandomState(7)
    for i in range(18):       # only on the flanks, flat on her skin; where one climbs there is none
        s = 1 if i % 2 else -1; a0 = rm.uniform(1.72, 2.55); z0 = rm.uniform(50, 80); l = rm.uniform(10, 21); n = 6; pts = []
        for k in range(n + 1): z = z0 - l * k / n; a = a0 + .05 * math.sin(k * 1.3 + i * 2); sa, ca = math.sin(a), math.cos(a); q = (abs(sa) ** 2.3 + abs(ca) ** 2.3) ** (-1 / 2.3); o = .5 + .5 * k / n; pts.append((s * (float(IW(z)) + o) * sa * q, (float(ID(z)) + o) * ca * q, z))
        r = rm.uniform(.95, 1.5); L += [S(cp(a, b_, r * (1 - .6 * (k / n) ** 2), r * (1 - .6 * ((k + 1) / n) ** 2)), None, 'neck1') for k, (a, b_) in enumerate(zip(pts, pts[1:]))]
    C.part('mane', L, .42 * K, 4400, .5 * K, lambda P: .4 * K * fbm(P, .05, 2, 6.), weedM, weedH, uv=.5, coat=.3, sss=.3, weigh=along); return C
weedM = lambda c: dict(alb=mixc('#2f4a1e', '#8a9a3c', np.clip(.5 + .3 * fbm(c.p, .08, 3) - .5 * smooth(.9, .4, c.ao), 0, 1)), rough=.45); weedH = lambda p, n: .003 * np.sin(p[:, 0] * 240 + 3 * noise(p, .04))
# ---- her head, 48 m wide. The upper head is hollow below, the jaw is a bowl of its own that lies in it
lipy = lambda x, z: -2.4 - 4.6 * smooth(112, 91, z) * smooth(5, 17, np.abs(x)) + 1.2 * bell(x, 6) * smooth(114, 124, z) - .9 * bell(np.abs(x) - 12, 4) * smooth(110, 118, z)       # a grim line, down at the corners
NOS = V(4.1, 11.0, 122.6)
TUSK = [(7.6, 122.4, 5.4, 1.5), (13.2, 118.0, 7.0, 1.85), (17.0, 110.4, 4.8, 1.5)]      # x, z, how high over the lip, how thick
def horn(s, cut=99):
    """old, ringed and overgrown, sweeping out and down. The right one broke off long ago"""
    pts = [(19, 8.5, 90), (25, 10, 87), (30.5, 9, 85), (34.5, 5, 84.5), (36, -1, 87), (35, -6.5, 92), (32.5, -10, 98)][:cut]; r = [5.6, 5.2, 4.6, 3.9, 3.1, 2.1, .9]
    return [S(cp((a[0] * s, a[1], a[2]), (b[0] * s, b[1], b[2]), r[i], r[i + 1]), None, 'head', 3.2 * K) for i, (a, b) in enumerate(zip(pts, pts[1:]))]
RIDGE = [(8.0, 16.4, 113), (17.5, 18.2, 109.5), (24.6, 15.4, 100.5)]       # the flesh over her eyes: level at rest, the bones brow turn it
def upper():
    s = [S(el((0, 3.0, 95.5), (21.5, 12.6, 19)), None, 'head'), S(el((0, 1.5, 109), (17.4, 8.6, 15.8)), None, 'head', 5 * K), S(el((0, 6.8, 115.5), (12.5, 6.2, 10.0)), None, 'head', 4 * K), S(cp((0, -1, 74), (0, 1, 90), 13, 15), None, 'head', 5 * K)]
    for x in (S(el((16, -1, 95), (8.2, 9, 14)), None, 'head', 4 * K), S(el(EYE + V(-4.0, -.3, -4.0), (7.2, 7.2, 7.4)), None, 'head', 2.5 * K), S(cp(*RIDGE[:2], 2.2, 2.8), None, 'head', 2.2 * K), S(cp(*RIDGE[1:], 2.8, 2.3), None, 'head', 2.2 * K), S(el((4.4, 11.0, 120.4), (3.6, 3.0, 4.2)), None, 'head', 1.6 * K)): s += [x, x.flip()]
    for x in (S(el(EYE, ER + 1.0), None, 'head', .8 * K, '-'), S(el(NOS + V(0, .2, .2), (1.8, 1.4, 2.9), (-24, 14, 0)), None, 'head', .7 * K, '-')): s += [x, x.flip()]
    def collar(P): p = P / K - V(0, 14.4, 94); u = np.hypot(p[..., 0] / 21.4, p[..., 2] / 17.6); return np.hypot((u - 1) * 19.2 * .92, p[..., 1] * .95) * K - (2.5 - 1.5 * smooth(10, 6, np.abs(p[..., 0])) * (p[..., 2] < 0)) * K      # she has grown up round the rim of the island on her head
    s += [S((collar, m_(-26, 11, 72), m_(26, 18, 116)), None, 'head', 2.4 * K)]
    s += [S((lambda P: (P[..., 1] / K - lipy(P[..., 0] / K, P[..., 2] / K)) * K * .85, m_(-40, -26, 87.5), m_(40, 1, 130)), None, None, .6 * K, '-')]
    s += [S(el((0, -4.2, 105.5), (17.2, 8.4, 18.2)), None, None, .5 * K, '-')]; return s
def headS(P):
    p = P / K; x, y, z = p[..., 0], p[..., 1], p[..., 2]; a = np.arctan2(x, y + 6); e = np.linalg.norm(np.stack([np.abs(x), y, z], -1) - EYE, axis=-1); m = smooth(107, 101, z + .12 * np.abs(x)) * smooth(-7, -3, y) * smooth(8.4, 10.6, e) * smooth(82, 86, z); return plates(a * 6.2, -z / 3.9, 3.), m, e
def upperD(P):
    p = P / K; x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]; m = y - lipy(x, z); (h, _, _, _), sm_, e = headS(P); fr = smooth(88, 94, z)
    o = fr * (.95 * bell(m - 1.2, 1.2) - .55 * bell(m - 3.6, .6) - .40 * bell(m - 5.8, .55)) * smooth(9, 6, m); u = smooth(EYE[1] + .2, EYE[1] - 2.0, y) * smooth(9, 12, x)
    o = o + u * (1.25 * bell(e - 6.9, .95) - .85 * bell(e - 8.3, .5) + .9 * bell(e - 9.6, .8) - .55 * bell(e - 10.9, .5))         # two bags under each eye: she hasn't slept for nights
    for tx_, tz_, th_, tr_ in TUSK: w_ = V(tx_, (tz_ - 103) * .9); w_ /= np.linalg.norm(w_); o = o - 2.6 * bell(np.hypot(x - tx_ - w_[0] * 1.6, z - tz_ - w_[1] * 1.6), tr_ * 1.25) * smooth(th_ + 1.5, th_ - 1.5, m)       # the lip gives way to the tusks
    dn = np.linalg.norm((np.stack([x, y, z], -1) - NOS) / V(1.12, .95, 1), axis=-1); o = o + .62 * bell(dn - 2.5, .65) * (z > 119)
    o = o + .60 * bell(np.sin(z * .85 + .10 * x * x * .12), .30) * smooth(5, 9, y) * smooth(103, 107, z) * smooth(118.5, 114, z) * smooth(14, 9, x)       # frowns across the bridge of her nose
    ca = smooth(5.9, 8.6, e); return (o + (h * 1.35 - .35) * sm_ + (fbm(P, .30, 3, 4.) * .45 + .16 * fbm(P, .07, 2, 6.)) * ca) * K
inner = lambda p: smooth(.30, -.1, (np.sqrt((p[:, 0] / 17.2) ** 2 + ((p[:, 1] + 4.2) / 8.4) ** 2 + ((p[:, 2] - 105.5) / 18.2) ** 2) - 1.03) * 8)
MEAT = lambda c, p: mixc('#a8434f', '#2b0a14', np.clip(smooth(120, 96, p[:, 2]) + .12 * fbm(c.p, .10, 3), 0, 1))
def upperM(c):
    p = c.p / K; q, m, e = headS(c.p); a, r, mo = skin(c, .30 + .62 * smooth(-5, 5, p[:, 1]), (q, m), 3., b0=1.); i = inner(p)[:, None] * (p[:, 1] < lipy(p[:, 0], p[:, 2]) + 9)[:, None]; x = np.abs(p[:, 0]); sh = (.8 * smooth(12, 7, e) * smooth(EYE[1] + 2, EYE[1] - 2, p[:, 1]))[:, None]
    a = a * (1 - .55 * sh) + rgb('#5f4a6c') * .55 * sh; rim = smooth(6.1, 5.7, e)[:, None]; a = a * (1 - .8 * rim) + rgb('#4a2a34') * .8 * rim; tr = (smooth(1.5, .4, np.abs(x - 19.2 - .35 * np.sin(p[:, 1] * .9))) * smooth(-3, 2, p[:, 1]) * smooth(EYE[1] - 3, EYE[1] - 5, p[:, 1]) * (p[:, 2] > 98) * np.clip(.65 + .3 * fbm(c.p, .05, 3), 0, 1))[:, None] * .5; a = a * (1 - tr) + rgb('#c9d2bf') * tr; lip = (bell(p[:, 1] - lipy(p[:, 0], p[:, 2]) - .8, 1.2) * smooth(89, 95, p[:, 2]))[:, None]; a = a * (1 - .5 * lip) + rgb('#8aa596') * .5 * lip
    d = smooth(2.3, 1.2, np.linalg.norm((np.stack([x, p[:, 1], p[:, 2]], -1) - NOS) / V(1.12, .95, 2.8), axis=1))[:, None]; a = a * (1 - .88 * d) + rgb('#101a20') * .88 * d; wet = smooth(110, 120, p[:, 2]) * smooth(4, 8, p[:, 1]); nook = 1 - .75 * smooth(2.6, 1.2, np.linalg.norm(np.stack([x, p[:, 1], p[:, 2]], -1) - V(13.7, 10.9, 109.9), axis=1))       # the deep corner beside her eye: a splinter of sun fell in there
    return dict(ao=nook, alb=a * (1 - i) * (.6 + .4 * nook)[:, None] + MEAT(c, p) * i, rough=(r * (1 - .35 * wet)) * (1 - i[:, 0]) + .2 * i[:, 0])
def gum(x, z): y = float(lipy(np.float64(x), np.float64(z))); o = V(x, 0, (z - 103) * .9); return V(x, y - 1.1, z) + o / np.linalg.norm(o) * 1.0
def jaw():
    s = [S(el((0, -7.4, 105.5), (19.0, 9.4, 20.0)), None, 'jaw'), S(el((0, -8.5, 121), (12, 6.4, 6.6)), None, 'jaw', 4 * K), S(el((0, -6.7, 90), (18.2, 11.0, 11.5)), None, 'throat', 5 * K)]
    for x in (S(el((16.5, -7, 97), (6.5, 7, 13)), None, 'jaw', 3 * K),): s += [x, x.flip()]
    s += [S((lambda P: (lipy(P[..., 0] / K, P[..., 2] / K) - .45 - P[..., 1] / K) * K * .85, m_(-40, -8, 60), m_(40, 20, 130)), None, None, .6 * K, '-'), S(el((0, -4.6, 105.5), (16.2, 8.6, 17.2)), None, None, .5 * K, '-')]
    for x, z, h, r in TUSK: q = S(el(gum(x, z), (r * 1.5 + 1.1, 2.0, r * 1.5 + 1.1)), None, 'jaw', 1.6 * K); s += [q, q.flip()]
    return s
def jawP(P): p = P / K; m = lipy(p[..., 0], p[..., 2]) - p[..., 1]; b = np.arctan2(p[..., 0] / 20, -(p[..., 1] + 2) / 12); return np.abs(np.sin(b * 8.5)), smooth(1.35, 1.05, np.abs(b)) * smooth(4.0, 7.0, m) * (1 - smooth(106, 97, p[..., 2]) * smooth(11, 16, np.abs(p[..., 0]))), m
def jawD(P): s, g, m = jawP(P); return (((s ** .55) * 1.5 - .9) * g * (.35 + .65 * smooth(80, 87, P[..., 2] / K)) + 1.0 * bell(m - 1.6, 1.4) * smooth(88, 97, P[..., 2] / K) - .5 * bell(m - 4.2, .6) * (1 - g) + fbm(P, .30, 3, 4.) * .35) * K
def jawM(c):
    p = c.p / K; s, g, m = jawP(c.p); a, r, _ = skin(c, .16 + .5 * smooth(8, 3.5, m) * smooth(6, 16, np.abs(p[:, 0])), None, 5., pl=(s, g), b0=1., be_=stained(c.p, .80)); q = np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], -1); gu = np.max([smooth(t[3] * 1.5 + 2.0, t[3] * 1.5 + .2, np.linalg.norm((q - gum(t[0], t[1])) / V(1, 1.3, 1), axis=1)) for t in TUSK], 0)[:, None] * .8; a = a * (1 - gu) + mixc('#a8545c', '#5a2430', np.clip(.4 + .5 * fbm(c.p, .05, 3), 0, 1)) * gu; i = (smooth(.3, -.1, (np.sqrt((p[:, 0] / 16.2) ** 2 + ((p[:, 1] + 4.6) / 8.6) ** 2 + ((p[:, 2] - 105.5) / 17.2) ** 2) - 1.03) * 8))[:, None]; return dict(alb=a * (1 - i) + MEAT(c, p) * i, rough=r * (1 - i[:, 0]) + .2 * i[:, 0])
def headW(v, at, W): W[:, at['head']] = 1; return W
def upperW(v, at, W):
    p = v / K; q = np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], -1); d = np.minimum(seg(q, *RIDGE[:2])[0], seg(q, *RIDGE[1:])[0]); e = np.linalg.norm(q - EYE, axis=1); k = .82 * smooth(6.6, 2.4, d) * smooth(ER + .6, ER + 2.2, e); W[:, at['head']] = 1 - k; W[:, at['browL']] = k * (p[:, 0] > 0); W[:, at['browR']] = k * (p[:, 0] <= 0); return W
def jawW(v, at, W):  # its back end hangs on the neck
    z = v[:, 2] / K; j = smooth(86, 99, z); y = smooth(-9, -15, v[:, 1] / K); W[:, at['jaw']] = j * (1 - .55 * y * smooth(112, 98, z)); t = 1 - W[:, at['jaw']]; b = 1 - (1 - smooth(86, 78, z)) * smooth(19, 9, np.abs(v[:, 0]) / K); W[:, at['throat']] = t * (1 - b); W[:, at['head']] = t * b; return W       # her throat swells as she breathes, but only in the middle: at the corners of her mouth that laid the skin in a torn fold
def tusks():
    L = []
    for s in (1, -1):
        for i, (x, z, h, r) in enumerate(TUSK):
            h = h * (.42 if (s, i) == (-1, 1) else 1); y = float(lipy(np.float64(x), np.float64(z))); o = V(x, 0, (z - 103) * .9); o /= np.linalg.norm(o); F = V(s, 1, 1); a = V(x, y - 3.4, z) + o * .3; b = V(x, y - .2, z) + o * 1.4; c_ = V(x, y + h * .55, z) + o * 2.2; d = V(x, y + h, z) + o * 1.7; L += [S(cp(a * F, b * F, r * 1.5, r * 1.38), None, 'jaw', .9 * K), S(cp(b * F, c_ * F, r * 1.38, r * .86), None, 'jaw', .9 * K), S(cp(c_ * F, d * F, r * .86, r * (.62 if h < 3.2 else .30)), None, 'jaw', .9 * K)]
    return L
def head():
    C = Cast('tillyhead', 2048); C.scale = 1.7; C.dirt = 50; bones(C)
    C.part('upper', upper(), .55 * K, 11000, .03, upperD, upperM, skinH, uv=1.25, coat=.4, sss=.16, weigh=upperW, micro=.004)
    C.part('jaw', jaw(), .55 * K, 8000, .03, jawD, jawM, skinH, uv=1.05, coat=.4, sss=.2, weigh=jawW, micro=.004)
    def ringed(P): p = P / K; u = np.hypot(np.abs(p[..., 0]) - 19, p[..., 1] - 0) ; return np.sin((np.abs(p[..., 0]) * 1.0 - p[..., 1] * .75 + np.maximum(p[..., 2] - 86, 0) * .9) * 1.9 + .5 * noise(P, .12, 5.))
    def hornM(c): n = fbm(c.p, .09, 4); q = ringed(c.p); a = mixc('#8a7a5c', '#d8c69a', np.clip(.45 + .3 * n + .25 * q, 0, 1)) * (1 - .45 * smooth(.95, .4, c.ao))[:, None]; g = (smooth(.2, .9, fbm(c.p, .20, 3, 3.) + .5 * c.n[:, 1] - .25) * .75)[:, None]; return dict(alb=a * (1 - g) + mixc('#3f5a26', '#8ea044', np.clip(.5 + .4 * n, 0, 1)) * g, rough=.55 + .25 * g[:, 0])
    C.part('horns', horn(1) + horn(-1, 4), .42 * K, 3400, .02, lambda P: (.42 * ringed(P) + .22 * fbm(P, .16, 2)) * K, hornM, skinH, uv=1.4, coat=.15, weigh=headW, micro=.004)
    C.part('tusks', tusks(), .24 * K, 1500, .01, lambda P: .10 * K * fbm(P, [.02, .12, .02], 3, 2.), lambda c: (lambda n, d: dict(alb=mixc('#e6d8ae', '#7d6236', np.clip(.25 + .35 * n + .65 * d, 0, 1)), rough=.32))(fbm(c.p, [.02, .16, .02], 4), smooth(-1.5, -5, c.p[:, 1] / K)), lambda p, n: .0016 * crease(p, [.03, .2, .03], 2., 3, 4), uv=1.2, coat=.6, sss=.3, weigh=lambda v, at, W: (W.__setitem__((slice(None), at['jaw']), 1), W)[1], micro=.002)
    C.part('tongue', [S(el((0, -10.0, 105), (12.4, 3.0, 16)), None, 'tongue')], .7 * K, 600, .02, lambda P: -.9 * K * bell(P[..., 0] / K, 1.6), lambda c: dict(alb=mixc('#c05a66', '#5e1a2c', np.clip(.35 + .2 * fbm(c.p, .08, 3) + .5 * smooth(108, 94, c.p[:, 2] / K), 0, 1)), rough=.25), lambda p, n: .0025 * smooth(.45, .1, cells(p, .035)[0]), uv=.6, coat=.9, sss=.6)
    # old teeth, worn, no two alike, and some are gone
    rt_ = np.random.RandomState(12); L = []
    for i in range(27):
        t = (i / 26 - .5) * 4.3 + rt_.uniform(-.035, .035); q = rt_.uniform(0, 1); l = rt_.uniform(3.4, 7.2) * (1 - .35 * abs(t) / 2.15); r = rt_.uniform(.95, 1.45)
        if i in (4, 11, 19, 20): continue
        a = V(16.3 * math.sin(t), .3, 105.5 + 17.3 * math.cos(t)); b = a + V(rt_.uniform(-.7, .7) - .5 * math.sin(t), -.8 - l, rt_.uniform(-.7, .7) - .5 * math.cos(t)); L.append(S(cp(a, b, r, r * (.72 if q < .3 else .42)), None, 'head'))
    C.part('comb', L, .26 * K, 1700, .01 * K, lambda P: .10 * K * fbm(P, [.02, .12, .02], 3, 2.), lambda c: (lambda n, d: dict(alb=mixc('#ddcc9c', '#6e5630', np.clip(.25 + .35 * n + .6 * d, 0, 1)), rough=.36))(fbm(c.p, [.02, .16, .02], 4), smooth(-4.5, -1.2, c.p[:, 1] / K)), lambda p, n: .0016 * crease(p, [.03, .2, .03], 2., 3, 4), uv=.8, coat=.5, sss=.3, weigh=headW)
    def eyeM(c):
        q = c.p / K - EYE; q = q / np.linalg.norm(q, axis=1, keepdims=True); a = np.arccos(np.clip(q @ LOOK, -1, 1)); rt = np.cross(V(0, 1, 0), LOOK); rt /= np.linalg.norm(rt); u, w = q @ rt, q @ np.cross(LOOK, rt); t = np.arctan2(w, u); fib = fbm(np.stack([np.cos(t) * .6, np.sin(t) * .6, a * .08], -1), .05, 4, 1.); f = a / .80
        iris = mixc('#ffd24a', '#b8480f', np.clip(.05 + 1.0 * smooth(.35, 1, f) + .35 * fib, 0, 1)) * (1 - .8 * smooth(.84, 1., f))[:, None]
        vein = np.clip(crease(c.p, .06, 5., 3, 6) - .1, 0, 1)[:, None] * .8; wh = mixc('#e6d6b4', '#b8705c', smooth(1.0, 1.7, a)) * (1 - vein) + rgb('#a8352c') * vein; o = smooth(.98, 1.03, f)[:, None]; al = iris * (1 - o) + wh * o; hl = smooth(.17, .13, np.hypot(u + .47, w - .44))[:, None] + .7 * smooth(.08, .05, np.hypot(u - .42, w + .40))[:, None]; return dict(alb=al * (1 - hl) + V(1, .97, .9) * hl, rough=.10)
    C.part('eye', [S(el(EYE, ER), None, 'eyeL')], .3 * K, 900, .01, None, eyeM, both=True, uv=2.8, coat=1., sss=.1, glow=.22, ao=0)
    # the pupil is a piece of its own on the bone pup: a slit as here when she rages; tilly_rig.js draws it wide and round when she is calm. It is more curved than the eye, half way between both
    RT = np.cross(V(0, 1, 0), LOOK); RT /= np.linalg.norm(RT); UPE = np.cross(LOOK, RT)
    def pupF(P): q = P / K - EYE; u, w = q @ RT, q @ UPE; return np.maximum(np.abs(q @ LOOK - ER - .06 + (2.4 * u * u + .95 * w * w) / (2 * ER)) - .07, (np.hypot(u / .85, w / 2.25) - 1) * .85) * K
    pc = EYE + LOOK * ER; C.part('pup', [S((pupF, m_(*(pc - 2.7)), m_(*(pc + 2.7))), None, 'pupL')], .045 * K, 220, .001, None, lambda c: dict(alb=np.tile(rgb('#050509'), (len(c.p), 1)), rough=.08), both=True, uv=1.2, coat=1., ao=0)
    def smax(a, b, k): m = np.clip(.5 + .5 * (a - b) / k, 0, 1); return a * m + b * (1 - m) + k * m * (1 - m)
    def shell(top):     # lids: shells round the eye with a thick soft rim, that fill the whole socket. The upper one is heavy and hangs
        def f(P): q = P / K - EYE; r = np.linalg.norm(q, axis=-1) + 1e-9; n = q[..., 1] / r * 5.; f_ = q @ LOOK; e = (-n - 2.9) if top else n; t = .34 + (.20 if top else .14) * bell(e + .5, .5) - (0 if top else .05); return smax(np.abs(r - ER - .12 - t) - t, smax(e, -f_ - 2.6, .3), .42) * K * .9
        return S((f, m_(*(EYE - 6.6)), m_(*(EYE + 6.6))), None, 'lidUL' if top else 'lidDL')
    def lidM(top):
        def m(c): q = c.p / K - EYE; d = np.linalg.norm(q, axis=1); n = q[:, 1] / d * 5.; e = (-n - 2.9) if top else n; a, r, _ = skin(c, .8, None, 9., b0=1.); a = a * .72 + rgb('#7d6a7c') * .28; a = a * (1 - .13 * bell(np.sin(e * 3.4), .30) * smooth(-.6, -1.2, e))[:, None]; w = np.maximum(smooth(ER + .42, ER + .26, d), .6 * smooth(-.35, 0, e) * smooth(ER + .75, ER + .45, d))[:, None]; li = (.75 * smooth(-.62, -.30, e) * smooth(ER + .45, ER + .70, d))[:, None]; a = a * (1 - li) + rgb('#1b1a26') * li; return dict(alb=a * (1 - w) + rgb('#b4605a') * w, rough=r * (1 - .6 * w[:, 0]))
        return m
    for n, t in (('lidU', 1), ('lidD', 0)): C.part(n, [shell(t)], .13 * K, 1300, .01, None, lidM(t), skinH, both=True, uv=1.6, coat=.5, sss=.16, ao=0)
    # eyebrows of barnacles
    rs = np.random.RandomState(4); L = []
    for i in range(13):
        u = i / 12; c0 = V(23.4 - 14.5 * u + rs.uniform(-.4, .4), 16.4 + 3.2 * math.sin(.35 + u * 2.4) + rs.uniform(-.4, .4), 100.5 + 8.6 * u ** .8 + rs.uniform(-.8, .8)); r = rs.uniform(1.2, 2.0); ax_ = V(rs.uniform(-.2, .5), 1., rs.uniform(.3, .9)); ax_ /= np.linalg.norm(ax_); L += [S(cp(c0 - ax_ * 1.4, c0 + ax_ * r * .95, r, r * .6), None, 'browL', .2 * K), S(cp(c0 + ax_ * r * 1.25, c0 + ax_ * r * 1.9, r * .36), None, None, .15 * K, '-')]
    C.part('brow', L, .28 * K, 2000, .2 * K, None, lambda c: (lambda n2: dict(alb=mixc('#d8cfb4', '#6f6a54', np.clip(.35 + .3 * n2 + .8 * smooth(.9, .4, c.ao), 0, 1)), rough=.8))(fbm(c.p, .04, 3)), lambda p, n: .002 * fbm(p, .016, 3) + .0020 * np.sin(p[:, 0] * 300), both=True, uv=.95)
    L = []        # a beard of weed on her chin and along the jaw
    for i in range(21):
        a = (i / 20 - .5) * 2.5; x, z = 18.6 * math.sin(a), 105 + 19.0 * math.cos(a); l = (7 + 9 * math.cos(a) ** 2) * rs.uniform(.65, 1.15); p = V(x, -11.5 - 2 * math.cos(a), z - 1.5); pts = [p + V(.4 * math.sin(k * 2 + i), -l * k / 5, .5 * math.sin(k * 1.7 + i * 2) - .3 * k) for k in range(6)]; L += [S(cp(q, w, 1.05 * (1 - .15 * k), 1.05 * (1 - .15 * (k + 1))), None, 'jaw') for k, (q, w) in enumerate(zip(pts, pts[1:]))]
    C.part('beard', L, .36 * K, 4600, .4 * K, lambda P: .28 * K * fbm(P, .05, 2, 6.), weedM, weedH, uv=.55, coat=.3, sss=.3); return C
if __name__ == '__main__':
    Q = 'quick' in sys.argv; ALL = dict(tilly=body, tillyhead=head)
    for n in ([] if 'pack' in sys.argv else [n for n in ALL if n in sys.argv] or list(ALL)): C = ALL[n](); build(C, 'out', 1024 if Q else C.size, .7 if Q else 1.); enlarged(n, 1 / K, {})
    if all(os.path.exists(f'out/{n}.npz') for n in ALL): write(list(ALL), 'out', 'public/tilly.bin', q8=(70, 62, 60))
