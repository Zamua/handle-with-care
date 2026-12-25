"""Hob the newt and Dennis the bomb, with real surfaces. python3 bake/hob2.py [quick]"""
import sys; from surfkit import *
# ---- things every painter needs
def weave(p, n, t=.0024, h=.00035):
    """crossed threads, seen from whichever side the surface faces"""
    w = np.abs(n) ** 4; w /= w.sum(-1, keepdims=True); k = 2 * np.pi / t; o = 0
    for i, (a, b) in enumerate(((1, 2), (0, 1), (0, 1))):
        ax = (0, 2, 1)[i]; a, b = {0: (2, 1), 2: (0, 1), 1: (0, 2)}[ax]; u, v = p[..., a] * k, p[..., b] * k; o = o + w[..., ax] * (np.sin(u) * np.sin(v) + .5 * np.abs(np.sin(u * .5)))
    return h * o
def twill(p, n, t=.0030, h=.0004):
    w = np.abs(n) ** 4; w /= w.sum(-1, keepdims=True); k = 2 * np.pi / t; s = lambda u, v: np.abs(np.sin((u + v * .8) * k * .5)); return h * (w[..., 0] * s(p[..., 2], p[..., 1]) + w[..., 2] * s(p[..., 0], p[..., 1]) + w[..., 1] * s(p[..., 0], p[..., 2]))
def crease(p, size, seed=0., n=2, sharp=1.6): return np.clip(ridge(p, size, seed, n), 0, 1) ** sharp
def folds(p, size, seed=0.):
    """cloth that hangs and bunches: broad soft rolls, some of them pinched into an edge"""
    size = np.asarray(size, float); a = noise(p, size, seed); q = p + .35 * size.min() * np.stack([noise(p, size * 1.4, seed + k) for k in (3., 4., 5.)], -1); b = 1 - np.abs(noise(q, size * 1.25, seed + 7.)); return .45 * smooth(-1.1, 1.2, a) + .55 * np.clip(b, 0, 1) ** 1.3 * smooth(-.6, .9, noise(p, size * 2.2, seed + 9.))
def grime(c, base, col='#3b2b1c', k=.55, lo=.72, hi=.25, size=.03): d = smooth(lo, hi, c.ao + .12 * fbm(c.p, size, 3, 5.)) * k; return base * (1 - d[:, None]) + rgb(col) * base * d[:, None] * 1.2, d
def scratch(p, size=.05, seed=0., w=.035): # thin straight-ish marks
    o = 0
    for i in range(3): R = euler(37 * i + 11, 61 * i + 20, 23 * i); q = (p @ R) / np.array([size * .06, size, size]); o = np.maximum(o, smooth(w, w * .2, np.abs(noise(q * size, size, seed + i * 3.1) - 1.25)))
    return o
def metal(c, col='#a7abb0', rough=.32, dirt='#2b2622', seed=0.):
    a = rgb(col) * (1 + .07 * fbm(c.p, .02, 4, seed))[:, None]; e = smooth(12, 90, c.cv); a = a * (1 + .25 * e)[:, None]; g = smooth(.85, .35, c.ao + .1 * fbm(c.p, .012, 3, seed + 2)); a = a * (1 - .75 * g)[:, None] + rgb(dirt) * .75 * g[:, None]
    return dict(alb=a, rough=np.clip(rough + .10 * fbm(c.p, .015, 4, seed + 4) + .3 * g - .08 * e, .12, .9), metal=1 - .6 * g)
def leather(c, col='#70452a', edge='#b98350', seed=0.):
    a = rgb(col) * (1 + .13 * fbm(c.p, .02, 4, seed))[:, None]; e = smooth(70, 220, c.cv + 40 * fbm(c.p, .012, 3, seed + 1)); a = a * (1 - .7 * e[:, None]) + rgb(edge) * .7 * e[:, None]; a, d = grime(c, a, '#1c120a'); return dict(alb=a, rough=np.clip(.52 + .10 * fbm(c.p, .02, 3, seed + 3) - .1 * e + .2 * d, .3, .95), metal=0.)
def grain(p, s=.0042, h=.0003, seed=0): a, b, _ = cells(p, s, seed); return h * smooth(.0, .30, b - a) + h * .6 * fbm(p, .010, 3)
SKIN, SKIN2, BELLY, SPOT, GILL, TIP = '#49aa8b', '#2b8379', '#eccb93', '#1c5357', '#e2452f', '#ff9474'
MUST, MUSTD, NAVY, CREAM, RED = '#d1932f', '#8a530c', '#24355a', '#e4d8bd', '#b3261a'

def hob():
    C = Cast('hob', 2048); b = C.bone
    b('hips', (0, .50, 0)); b('spine', (0, .60, -.005), 'hips'); b('chest', (0, .72, -.01), 'spine'); b('neck', (0, .875, -.008), 'chest'); b('head', (0, .955, -.002), 'neck'); b('jaw', (0, 1.045, .015), 'head')
    E = V(.126, 1.205, .128); C.pair('eye', E, 'head'); C.pair('lid', E, 'head'); C.pair('low', E, 'head'); C.pair('brow', (.128, 1.285, .165), 'head'); C.pair('lip', (.200, 1.092, .130), 'head'); C.pair('cheek', (.190, 1.060, .110), 'head'); b('lipU', (0, 1.064, .285), 'head'); b('lipD', (0, 1.036, .275), 'jaw'); b('tongue', (0, 1.030, .06), 'jaw')
    A, B, H = V(.150, .825, -.01), V(.262, .672, -.018), V(.340, .545, .018); C.pair('clav', (.045, .835, .0), 'chest'); C.pair('arm', A, 'clav'); C.pair('fore', B, 'arm'); C.pair('twist', (B + H) / 2, 'fore'); C.pair('hand', H, 'fore'); d = (H - B) / np.linalg.norm(H - B); X = V(-d[1], d[0], 0); X /= np.linalg.norm(X); Z = np.cross(X, d); Z = Z if Z[2] > 0 else -Z
    o = lambda x, y, z: H + X * x + d * y + Z * z      # x: out of the back of the hand, y: along the arm, z: towards the thumb
    FG = dict(ring=(-.037, .066, .036, .030, -.10), midd=(-.002, .073, .040, .033, .0), indx=(.034, .068, .038, .031, .10)); J = {}
    for k, (z, y, l0, l1, sp) in FG.items(): p0 = o(.004, y, z); p1 = o(-.004, y + l0, z + sp * l0); p2 = o(-.022, y + l0 + l1 * .86, z + sp * (l0 + l1)); J[k] = (p0, p1, p2); C.pair(k + '0', p0, 'hand'); C.pair(k + '1', p1, k + '0')
    J['thumb'] = (o(-.012, .026, .040), o(-.020, .054, .064), o(-.030, .086, .072)); C.pair('thumb0', J['thumb'][0], 'hand'); C.pair('thumb1', J['thumb'][1], 'thumb0')
    C.pair('thigh', (.085, .50, .0), 'hips'); C.pair('shin', (.098, .315, .015), 'thigh'); C.pair('foot', (.105, .105, -.012), 'shin'); C.pair('toe', (.115, .045, .095), 'foot')
    T = [V(0, .515, -.09), V(0, .455, -.205), V(0, .378, -.315), V(0, .315, -.430), V(0, .285, -.548), V(0, .295, -.670)]
    for i in range(5): b(f'tail{i}', T[i], f'tail{i - 1}' if i else 'hips')
    G = [((.196, 1.180, -.035), (.62, .74, -.28), .29), ((.216, 1.112, -.050), (.90, .22, -.40), .315), ((.200, 1.045, -.045), (.82, -.28, -.42), .25)]
    for i, (p, q, L) in enumerate(G): q = V(*q) / np.linalg.norm(q); C.pair(f'gill{i}', p, 'head'); C.pair(f'gilt{i}', V(*p) + q * L * .5, f'gill{i}')
    b('dennis', (0, .78, -.17), 'chest')
    for i in range(4): b(f'fin{i}', (0, .62, -.292), 'dennis')
    C.pair('hemF', (.085, .575, .115), 'hips'); b('hemB', (0, .575, -.135), 'hips'); b('strap', (.105, .925, -.05), 'chest')

    # ---- head -------------------------------------------------------------------------------------------------
    ax = lambda P: np.abs(P[..., 0]); line = lambda x: 1.050 - .60 * x ** 2 + .082 * smooth(.09, .215, x); mouth = lambda P: P[..., 1] - line(ax(P))
    skull = [S(ell((0, 1.120, .010), (.212, .160, .182)), None, 'head'), S(ell((0, 1.070, .118), (.198, .096, .168)), None, 'head', .075), S(ell((0, 1.010, .02), (.135, .085, .135)), None, 'head', .06), S(cap((0, .985, -.012), (0, .870, -.012), .074, .070), None, 'neck', .05), S(ell((0, 1.105, .235), (.070, .032, .045)), None, 'head', .04)]
    skull += [q for x in (S(ell((.126, 1.195, .100), (.094, .092, .088)), None, 'head', .035), S(ell((.182, 1.068, .070), (.066, .058, .085)), None, 'head', .045)) for q in (x, x.flip())]
    skull += [q for x in (S(ell(E + V(0, .0, .018), .0805), None, 'head', .010, '-'), S(ell((.036, 1.132, .283), (.0105, .007, .016), (20, 30, 0)), None, 'head', .007, '-')) for q in (x, x.flip())]
    zc = lambda P: smooth(-.012, .03, P[..., 2]); slit = lambda P: np.maximum(np.abs(mouth(P)) - .0022, -(P[..., 2] - .005))
    cav = lambda P: np.maximum(ell((0, 1.062, .110), (.168, .075, .145))[0](P), np.abs(mouth(P) - .004) - .034 * np.sqrt(np.clip(1 - (P[..., 0] / .172) ** 2 - np.clip((P[..., 2] - .10) / .150, -9, 9) ** 2, 0, 1)) - .001)
    skull += [S((slit, V(-.4, .8, -.1), V(.4, 1.3, .5)), None, None, .003, '-'), S((cav, V(-.4, .8, -.1), V(.4, 1.3, .5)), None, None, .006, '-')]
    inside = lambda P: smooth(.004, .013, -np.minimum(ell((0, 1.070, .118), (.198, .096, .168))[0](P), ell((0, 1.075, .03), (.185, .10, .165))[0](P))) * smooth(.052, .042, np.abs(mouth(P))) * smooth(-.060, -.045, P[..., 2]) * smooth(.008, .003, np.abs(cav(P)))      # the walls of the hollow, all the way back
    def headD(P):
        x, y, z = ax(P), P[..., 1], P[..., 2]; m = mouth(P); f = smooth(-.02, .06, z); Q = np.stack([x, y, z], -1); e = np.linalg.norm(Q - E - V(0, 0, .006), axis=-1)
        o = f * (.0048 * bell(m - .0105, .0075) + .0052 * bell(m + .0110, .0080)) * smooth(.215, .16, x)                                  # lips
        o = o - .0042 * f * bell(m - .027 - .10 * np.clip(x - .1, 0, 1), .007) * smooth(.06, .13, x)                                 # the fold above the corner of the mouth
        o = o + .0042 * bell(e - .0920, .0060) * smooth(1.24, 1.19, y) - .0045 * bell(e - .1040, .0055) * smooth(1.215, 1.16, y) + .0030 * bell(e - .1130, .007) * smooth(1.20, 1.15, y)  # bags under the eyes
        o = o - .0035 * bell(np.linalg.norm(Q - V(.205, 1.103, .062), axis=-1), .017)                                                # dimple
        n = smooth(.985, .955, y); o = o + n * .0045 * np.sin(y * 330 + 1.6 * noise(P, [.09, .05, .09], 3.)) * smooth(.865, .90, y)          # folds of the neck
        o = o + .0075 * bell(e - .094, .012) * smooth(1.215, 1.27, y) * smooth(.06, .12, z); o = o - .003 * smooth(.030, .0, x) * bell(z - .19, .05) * smooth(1.12, 1.17, y)
        o = o + .0016 * fbm(P, .045, 2, 2.); return np.where(z > 0, np.minimum(o, .0004 + .35 * np.abs(m)), o)      # nothing may grow across the mouth
    def warts(P): a, _, r = cells(P, .021, 3, .8); return smooth(.36, .10, a) * smooth(.45, .75, r), smooth(.36, .30, a) * smooth(.24, .30, a) * smooth(.45, .75, r)
    def skinH(back):
        def h(p, n):
            t = back(p); w, _ = warts(p); a, b_, _ = cells(p, .0052, 1); fine = .00036 * smooth(.0, .32, b_ - a); i = inside(p); return ((.0021 * w * t + fine * (1.25 - .5 * t) + .00025 * fbm(p, .004, 2)) * (1 - i) - .0009 * crease(p, [.018, .018, .018], 8., 3, 5) * (1 - i) * (.4 + .6 * (1 - t)) + i * (.0016 * np.sin(p[:, 2] * 420 + 6 * ax(p)) * (mouth(p) > 0) * smooth(.02, .06, p[:, 2]) + .0006 * fbm(p, .006, 3)) - (.0016 * crease(p, [.045, .009, .045], 3., 3, 3) + .0006 * crease(p, .008, 6., 2, 4)) * smooth(1.035, 1.0, p[:, 1]) * smooth(.80, .86, p[:, 1]) * (np.hypot(p[:, 0], p[:, 2]) < .19))
        return h
    def skinC(c, belly, back, blush=None):
        """newt: deep green over teal, dark blots with a pale rim, a warm belly, redder where it is thin"""
        p = c.p; n1, n2 = fbm(p, .09, 4, 1.), fbm(p, .022, 4, 2.); a = mixc(SKIN, SKIN2, np.clip(.45 + .28 * n1 + .16 * n2 + .25 * smooth(-.3, .9, c.n[:, 1]) * back, 0, 1)); a = a * (1 + .07 * fbm(p, .005, 2, 4.))[:, None]
        q = p + .010 * np.stack([noise(p, .03, k) for k in (5., 6., 7.)], -1); s, _, r = cells(q, .062, 5); s = s + .10 * noise(p, .009, 9.); R = .20 + .28 * r; sf = .035 + .075 * smooth(.10, -.04, p[:, 2]); on = smooth(R + sf * 1.5, R - sf * 1.5 - .02, s) * back * smooth(.12, .3, r); ring = bell(s - R - .05, .05) * back * smooth(.12, .3, r)
        a = a * (1 - .30 * ring[:, None]) + rgb('#8fd08c') * .30 * ring[:, None]; a = a * (1 - .82 * on[:, None]) + rgb(SPOT) * .82 * on[:, None]
        be = np.clip(belly + .10 * n2 * (belly > .01) * (belly < .99), 0, 1); bc = mixc(BELLY, '#d98d54', np.clip(.35 + .35 * n1 + .1 * n2, 0, 1)); a = a * (1 - be[:, None]) + bc * be[:, None]; s2, _, r2 = cells(q + .3, .030, 8); f = smooth(.23, .15, s2 + .06 * n2) * smooth(.55, .8, r2) * be * .65; a = a * (1 - f[:, None]) + rgb('#5c4a2c') * f[:, None]
        w, _ = warts(p); a = a * (1 + .20 * (w * back)[:, None]); 
        if blush is not None: a = a * (1 - blush[:, None]) + rgb('#d8573c') * blush[:, None]
        k = smooth(.95, .35, c.ao); a = a * (1 - .30 * k)[:, None] * (1 - k[:, None] * np.array([0., .12, .16])); return a, np.clip(.46 + .07 * n2 - .10 * w * back + .05 * fbm(p, .006, 2, 3.) + .10 * k, .28, .8)
    hb = lambda P: smooth(1.03, 1.10, P[..., 1] + .06 * smooth(.0, -.15, P[..., 2])) 
    def headM(c):
        p = c.p; x = ax(p); m = mouth(p); f = smooth(-.02, .06, p[:, 2]); belly = smooth(.012, -.022, m + .03 * smooth(.05, -.04, p[:, 2])) * smooth(-.10, .0, p[:, 2]); e = np.linalg.norm(np.stack([x, p[:, 1], p[:, 2]], -1) - E, axis=1)
        bl = .42 * bell(np.linalg.norm(np.stack([x, p[:, 1], p[:, 2]], -1) - V(.200, 1.078, .150), axis=1), .036) + .55 * smooth(.094, .084, e) + .30 * f * bell(m, .011) + .35 * bell(np.linalg.norm(np.stack([x, p[:, 1], p[:, 2]], -1) - V(.036, 1.132, .283), axis=1), .012)
        a, r = skinC(c, belly, hb(p), np.clip(bl, 0, .8)); i = inside(p)[:, None]; dp = smooth(.172, .05, np.hypot(x / 1.12, p[:, 2] - .035)); meat = mixc('#c4525a', '#3a0d16', np.clip(dp ** .8 + .14 * fbm(p, .012, 3), 0, 1)); ve = np.clip(crease(p, .022, 5., 3, 7) - .15, 0, 1)[:, None] * .5; meat = meat * (1 - ve) + rgb('#6a1424') * ve
        rim = smooth(.030, .016, np.abs(m)) * smooth(-.12, -.08, p[:, 2]) * smooth(-.004, .004, -(np.abs(m) - .0072)) ; a = a * (1 - .62 * rim[:, None]) + mixc('#c9665c', '#e39a7c', np.clip(.5 + .5 * fbm(p, .01, 3), 0, 1)) * .62 * rim[:, None]; gum = (smooth(.150, .185, np.hypot(x / 1.12, p[:, 2] - .035)) * smooth(.034, .012, np.abs(m)))[:, None] * .55; meat = meat * (1 - gum) + rgb('#e08a84') * gum; return dict(alb=a * (1 - i) + meat * i, rough=r * (1 - i[:, 0]) + (.10 + .06 * dp) * i[:, 0], ao=np.clip((1 - .55 * dp * i[:, 0]) * (1 + rim * (np.clip(.72 / np.maximum(c.ao, .06), 1, 12) - 1)), 0, 1 / np.maximum(c.ao, .06)))
    def headW(v, at, W):
        x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; m = mouth(v); s = .0006 + .055 * smooth(.055, -.05, z); jaw = smooth(s, -s, m) * smooth(-.11, -.03, z) * smooth(.955, 1.0, y); L = v[:, 0] >= 0; q = np.stack([x, y, z], -1); g = lambda n, p, r: np.exp(-(np.linalg.norm(q - V(*p), axis=1) / r) ** 2)
        ne = smooth(1.005, .93, y); ch = smooth(.93, .86, y); W[:, at['head']] = 1; f = {'brow': g(0, (.128, 1.285, .165), .042) * .95, 'cheek': g(0, (.190, 1.060, .110), .040) * .8, 'lip': g(0, (.205, 1.095, .135), .034) * .9}; lu = g(0, (0, 1.066, .285), .060) * (m > 0); ld = g(0, (0, 1.036, .275), .060) * (m <= 0)
        for k, w in f.items():
            for sd, on in (('L', L), ('R', ~L)): W[:, at[k + sd]] = w * on
        tot = sum(f.values()) + 1e-9; W[:, at['lipU']] = lu * .9; W[:, at['lipD']] = ld * .9; rest = np.clip(1 - np.minimum(tot, 1) - lu * .9 - ld * .9, 0, 1); W[:, at['jaw']] = jaw * rest; W[:, at['head']] = (1 - jaw) * rest
        W *= (1 - ne)[:, None]; W[:, at['neck']] = ne * (1 - ch); W[:, at['chest']] = ne * ch; return W
    def closed(P): m = mouth(P); q = P.copy(); q[..., 1] -= np.sign(m) * np.minimum(np.abs(m), .0085 * smooth(.055, .010, np.abs(m)) * smooth(-.004, .030, P[..., 2])); return q      # he is cut with his lips a finger apart, then shut
    C.part('head', skull, .0036, 7600, .05, headD, headM, skinH(hb), uv=1.45, sss=.75, coat=.42, weigh=headW, micro=.0009, warp=closed)
    # a tongue, and small teeth nobody ever sees properly
    C.part('tongue', [S(ell((0, 1.024, .120), (.090, .019, .112)), None, 'tongue')], .005, 420, .02, lambda P: -.0050 * bell(P[..., 0], .012) * smooth(.235, .19, P[..., 2]) + .0015 * fbm(P, .03, 2), lambda c: dict(alb=mixc('#d85a68', '#7a1f34', np.clip(.25 + .14 * fbm(c.p, .014, 3) + .55 * smooth(.14, .03, c.p[:, 2]), 0, 1)) * (1 - .35 * bell(c.p[:, 0], .008))[:, None], rough=np.clip(.20 + .10 * fbm(c.p, .008, 2), .1, .4)), lambda p, n: .0009 * smooth(.45, .1, cells(p, .0042)[0]), uv=1.1, sss=.7, coat=1., solid=False)
    # ---- the crest: a frilled membrane with rays in it
    cz = np.linspace(-.200, .135, 7); 
    def crestF(P):
        z = P[..., 2]; y = P[..., 1]; a = np.arctan2(y - 1.115, z - .010); r = np.hypot((y - 1.115) / .160, (z - .010) / .180); top = np.interp(a, [.35, .75, 1.2, 1.7, 2.3, 2.9, 3.3], [.0, .10, .28, .40, .36, .20, .0]) * (1 + .13 * np.sin(a * 34) + .06 * np.sin(a * 77)); wob = .030 * np.sin(a * 11 + 1) * np.clip(r - 1, 0, .5) + .010 * np.sin(a * 34) * np.clip(r - 1.05, 0, .5)
        return np.maximum(np.maximum(np.abs(P[..., 0] - wob) - np.interp(r, [.9, 1.05, 1.4], [.017, .0075, .0036]), (r - 1 - top) * .15), (.86 - r) * .15)       # hollow inside the head, or it shows in his mouth 
    mem = lambda p, rays: dict(alb=mixc(mixc(GILL, '#8e1f2a', np.clip(.35 + .4 * fbm(p, .02, 3), 0, 1)), TIP, rays), rough=.42)
    C.part('crest', [S((lambda P: np.maximum(crestF(P), 1.150 - P[..., 1] - 9 * np.maximum(0, -.02 - P[..., 2])), V(-.045, 1.02, -.26), V(.045, 1.38, .17)), None, 'head'), S(ell((0, 1.115, .008), (.198, .148, .170)), None, None, .006, '-')], .0030, 2100, .006, None, lambda c: mem(c.p, .75 * smooth(1.12, 1.42, np.hypot((c.p[:, 1] - 1.115) / .16, (c.p[:, 2] - .01) / .18) + .06 * noise(c.p, .02))), lambda p, n: .0011 * np.abs(np.sin(np.arctan2(p[:, 1] - 1.115, p[:, 2] - .010) * 34)) ** .6 - .0006 * crease(p, .014, 3., 3, 4), sss=1., coat=.4, soft=.05, solid=False)
    # ---- eyes: an amber dish behind a clear, wet front
    look = V(.17, .01, 1.); look /= np.linalg.norm(look)
    def eyeQ(p): q = p - E; q = q / np.linalg.norm(q, axis=1, keepdims=True); a = np.arccos(np.clip(q @ look, -1, 1)); u = np.cross(look, V(0, 1, 0)); u /= np.linalg.norm(u); w = np.cross(u, look); return a, np.arctan2(q @ w, q @ u), q
    def eyeM(c):
        a, t, q = eyeQ(c.p); R = .66; f = a / R; fib = fbm(np.stack([np.cos(t) * .5, np.sin(t) * .5, a * .06], -1), .045, 4, 1.); fi2 = fbm(np.stack([np.cos(t) * .5, np.sin(t) * .5, a * .02], -1), .016, 2, 4.)
        iris = mixc('#f7b52a', '#c4560e', np.clip(.15 + .9 * smooth(.55, 1.0, f) + .28 * fib, 0, 1)); iris = iris * (1 + .22 * fi2 + .10 * fib)[:, None]; col = bell(f - .60 - .03 * fib, .07); iris = iris * (1 - .45 * col[:, None]) + rgb('#ffe27a') * .45 * col[:, None]; iris = iris * (1 - .80 * smooth(.86, 1.0, f))[:, None]
        px = np.hypot(np.cos(t) * a / 1.10, np.sin(t) * a / .96); pu = smooth(.335, .300, px + .008 * fib)[:, None]; iris = iris * (1 - pu) + rgb('#0a0706') * pu
        wh = mixc('#efe6d3', '#d9b49a', np.clip(smooth(.85, 1.7, a) + .10 * fbm(c.p, .02, 3), 0, 1)); vein = np.clip(crease(c.p, .020, 3., 3, 9) - .2, 0, 1) * smooth(.85, 1.35, a); wh = wh * (1 - .55 * vein[:, None]) + rgb('#b8402f') * .55 * vein[:, None]; k = smooth(R + .015, R - .03, a)[:, None]
        sh = 1 - .42 * smooth(.25, .85, q[:, 1]); return dict(alb=(wh * (1 - k) + iris * k) * sh[:, None], rough=.35, ao=.85)
    C.part('eye', [S(ell(E, .0755), None, 'eyeL')], .005, 900, .01, None, eyeM, lambda p, n: (lambda a: .0075 * smooth(.64, .28, a) * -1)(eyeQ(p)[0]), both=True, uv=1.7, coat=1., sss=.25, ao=.25, micro=.0011, solid=False)
    er = lambda P: np.linalg.norm(P - E, axis=-1)
    def lidP(sg, y0, r1, r0): f = lambda P: np.maximum(np.maximum(er(P) - r1, r0 - er(P)), -((P[..., 1] - E[1]) * sg * .84 + (P[..., 2] - E[2]) * (-.54) + y0)); return (f, E - .10, E + .10)
    lidM = lambda c: (lambda a: dict(alb=a[0], rough=a[1]))(skinC(c, np.zeros(len(c.p)), np.ones(len(c.p)) * .55, .45 * smooth(.012, .0, np.abs((c.p[:, 1] - E[1]) * .84 - (c.p[:, 2] - E[2]) * .54 + .004)) + .08))
    lidH = lambda p, n: .0009 * np.sin(np.arctan2(p[:, 1] - E[1], p[:, 2] - E[2]) * 26 + noise(p, .03) * 1.2) * smooth(.03, .06, p[:, 1] - E[1]) + .0003 * smooth(.0, .3, (lambda z: z[1] - z[0])(cells(p, .0052, 1)))
    C.part('lid', [S(lidP(1, .004, .0862, .0772), None, 'lidL'), S(torus(E, (0, .84, -.54), .0815, .0052), None, 'lidL', .004)], .0032, 900, .003, None, lidM, lidH, both=True, uv=1.2, sss=.8, coat=.45, solid=False)
    C.part('low', [S(lidP(-1, -.050, .0850, .0772), None, 'lowL')], .0036, 420, .003, None, lidM, lidH, both=True, sss=.8, coat=.5, solid=False)
    # ---- gills: a fleshy stalk, two rows of soft fringes
    for i, (p, q, L) in enumerate(G):
        p, q = V(*p), V(*q); q /= np.linalg.norm(q); side = np.cross(q, V(0, 0, 1)); side /= np.linalg.norm(side); fw = np.cross(side, q); bend = lambda t, L=L, q=q, side=side, fw=fw: q * L * t + fw * L * .16 * t * t * (1 if fw[2] < 0 else -1) + V(0, -.02 * t * t, 0)
        at_ = lambda t, p=p, bend=bend: p + bend(t); ts = np.linspace(-.10, 1, 9); Q = [S(cap(at_(a), at_(c_), .0245 * (1 - .74 * max(a, 0)), .0245 * (1 - .74 * c_)), None, f'gill{i}L' if a < .45 else f'gilt{i}L', .006) for a, c_ in zip(ts[:-1], ts[1:])]
        for j in range(17):
            t = .13 + .0500 * j; l = L * (.37 + .05 * math.sin(j * 2.4)) * math.sin(math.pi * (.20 + .72 * t)) ** .8
            for sg in (1, -1): a0 = at_(t + (.02 if sg > 0 else 0)); dr = q * .62 + side * sg * .78 + V(0, 0, (-.34, .02, .30)[j % 3]); a1 = a0 + dr * l * .55; a2 = a1 + (dr * .8 + q * .35 + V(0, -.30, 0)) * l * .5; bn = f'gill{i}L' if t < .5 else f'gilt{i}L'; Q += [S(cap(a0, a1, .0068, .0050), None, bn, .005), S(cap(a1, a2, .0050, .0024), None, bn, .002)]
        axis = Path([at_(t) for t in np.linspace(-.1, 1, 8)], n=8)
        def gm(c, axis=axis, L=L): dd, l = axis.near(c.p); k = np.clip(smooth(.010, .055, dd) * .85 + .25 * smooth(.5, 1., l / L), 0, 1); a = mixc(mixc(GILL, '#9c2230', np.clip(.40 + .35 * fbm(c.p, .025, 3), 0, 1)), TIP, k); v = crease(c.p, [.012, .012, .012], 4., 2, 7) * (1 - k); a = a * (1 - .5 * v[:, None]) + rgb('#5e0f1e') * .5 * v[:, None]; g = smooth(.35, -.02, l / L)[:, None] * .75; return dict(alb=a * (1 - g) + rgb(SKIN2) * g, rough=np.clip(.40 + .08 * fbm(c.p, .01, 2), .25, .7))
        C.part(f'gill{i}', Q, .0028, 2600, .004, None, gm, lambda p, n: .00045 * fbm(p, .006, 3), both=True, soft=.05, sss=1., coat=.4, agg=3, uv=.8, ao=.8, solid=False, thick=lambda v, axis=axis: .7 + .3 * smooth(.01, .04, axis.near(v)[0]))
    C.k = 1; clothes(C, A, B, H, d); hands(C, H, d, o, J, X, Z, skinC, skinH); tail(C, T, skinC, skinH, mem); from dennis import dennis; dennis(C)
    return C

def clothes(C, A, B, H, d):
    ax = lambda P: np.abs(P[..., 0]); W1 = lambda P: np.arctan2(P[..., 0], P[..., 2])
    # ---- striped jersey
    C.part('shirt', [S(ell((0, .765, -.005), (.126, .125, .097)), None, 'chest'), S(ell((0, .635, .010), (.127, .115, .107)), None, 'spine', .05), S(torus((0, .868, -.006), (0, 1, -.1), .070, .012, 1.5), None, 'chest', .012)], .006, 900, .04, lambda P: .0045 * folds(P, [.10, .035, .10], 2.) * smooth(.85, .78, P[..., 1]),
        lambda c: (lambda a: dict(alb=grime(c, a, '#6b5130', .6)[0], rough=.88))(mixc('#efe5cc', '#2f6a8c', smooth(.30, .22, np.abs((c.p[:, 1] + .003 * noise(c.p, .05)) / .0265 % 1 - .5)) * smooth(.862, .855, c.p[:, 1])) * (1 + .05 * fbm(c.p, .01, 3))[:, None]), lambda p, n: .00045 * np.abs(np.sin(W1(p) * 95)) ** .5 * np.where(p[:, 1] > .853, 2.2, 1) + .0002 * np.sin(p[:, 1] * 2600), sheen=.8, soft=.04, uv=.8)
    # ---- the work jacket: waxed canvas, open in front
    edge = lambda P: .018 + .050 * smooth(.71, .87, P[..., 1]) + .030 * smooth(.63, .52, P[..., 1])
    front = lambda P: edge(P) - ax(P) - np.where(P[..., 2] < .02, 9, 0)
    fold = lambda P: .0105 * folds(P + V(0, .35, 0) * ax(P)[..., None], [.10, .034, .085], 1.) * (.35 + .65 * smooth(.76, .62, P[..., 1])) + .0070 * folds(P - V(0, .6, 0) * ax(P)[..., None], [.08, .028, .08], 6.) * smooth(.72, .80, P[..., 1]) - .0030 * bell(P[..., 1] - .553, .006) + .0032 * bell(np.abs(front(P) + .009), .006) * smooth(.0, .05, P[..., 2])
    coat = [S(ell((0, .772, -.012), (.156, .133, .122)), None, 'chest'), S(ell((0, .640, .003), (.150, .13, .131)), None, 'spine', .05), S(cap((-.092, .832, -.012), (.092, .832, -.012), .064), None, 'chest', .04), S(cap((0, .585, .0), (0, .520, .0), .148, .166), None, 'hips', .04), S(ell((0, .70, .0), (.133, .30, .105)), None, None, .006, '-'), S(box((0, .41, 0), (.3, .10, .3), .004), None, None, .008, '-'), S((lambda P: -front(P), V(-.1, .4, 0), V(.1, 1, .3)), None, None, .008, '-'), S(ell((0, .905, .01), (.078, .070, .085)), None, None, .008, '-')]
    def coatH(p, n):
        x = np.abs(p[:, 0]); y = p[:, 1]; out = smooth(-.2, .3, (n * np.c_[p[:, 0], np.zeros(len(p)), p[:, 2]]).sum(1) / (np.hypot(p[:, 0], p[:, 2]) + 1e-6)); f = -front(p); o = weave(p, n, .0040, .00042) + .0005 * fbm(p, .008, 3); fr = smooth(.0, .05, p[:, 2])
        for off in (.0060, .0215): o = o + np.where(fr > .01, stitches(np.abs(f - off), y), 0) * fr
        for y0 in (.5235, .5290): o = o + stitches(np.abs(y - y0), W1(p) * .15)
        s1 = np.abs(p[:, 0]); bk = smooth(.0, -.05, p[:, 2]); o = o - .0016 * bell(s1, .0016) * bk + bk * (stitches(np.abs(s1 - .0050), y) ); yk = np.abs(y - .792 - .10 * x); o = o - .0014 * bell(yk, .0016) * bk + bk * stitches(np.abs(yk - .0055), p[:, 0]); ss = np.abs(p[:, 2] + .012); sd = smooth(.10, .13, x); o = o + sd * (stitches(np.abs(ss - .005), y) - .0014 * bell(ss, .0015)); return o * out
    def canvas(c, seed=0., lo=.52):
        p = c.p; a = mixc(MUST, '#ad6a17', np.clip(.42 + .30 * fbm(p, .08, 4, seed) + .13 * fbm(p, .012, 3, seed + 1), 0, 1)); w = smooth(55, 150, c.cv + 30 * fbm(p, .010, 3, 2.)) * .5 + .40 * smooth(.0005, .0010, c.h); w = np.clip(w, 0, .75); a = a * (1 - w[:, None]) + rgb('#f3d48c') * w[:, None]
        oil = smooth(1.25, 1.9, fbm(p, .045, 4, seed + 8.)) * .30; a = a * (1 - oil[:, None]) + rgb('#4a2f12') * oil[:, None]; a, g = grime(c, a, '#8a5a24', .36); low = smooth(lo + .07, lo, p[:, 1] + .012 * fbm(p, .03, 3, 4.)) * .28; a = a * (1 - low[:, None]) + rgb('#7a5a2c') * low[:, None]; return a, np.clip(.74 + .08 * fbm(p, .02, 3, 3.) - .20 * oil + .10 * w, .42, .95)
    def coatM(c):
        a, r = canvas(c); p = c.p; r2 = np.hypot(p[:, 0], p[:, 2]); inn = smooth(.0, -.3, (c.n * np.c_[p[:, 0], 0 * r2, p[:, 2]]).sum(1) / r2) * smooth(.88, .84, p[:, 1]); chk = .5 + .25 * (np.sin(p[:, 1] * 420) > 0) + .25 * (np.sin(W1(p) * 60) > 0); lin = mixc('#5a2020', '#8f3a2c', chk); a = a * (1 - inn[:, None]) + lin * inn[:, None]; st = smooth(.0125, .0112, np.minimum(np.abs(p[:, 1] - .583), np.abs(p[:, 1] - .812))) * smooth(.020, .010, p[:, 2]) * (1 - inn); ce = cells(p, .0052, 2)[0]; a = a * (1 - st[:, None]) + rgb('#dfe3d8') * (.78 + .3 * smooth(.6, .1, ce) - .10 * np.clip(fbm(p, .02, 3), 0, 2))[:, None] * st[:, None]; return dict(alb=a, rough=(r + .1 * inn) * (1 - st) + .30 * st, metal=.25 * st)      # a reflecting strip round the back, so that he shows from behind
    C.part('coat', coat, .0050, 4200, .04, fold, coatM, coatH, sheen=.45, soft=.045, uv=1.1)
    # collar, turned down
    colF = lambda P: np.maximum(np.maximum(np.abs(np.hypot(P[..., 0], (P[..., 2] + .008) * 1.02) - (.083 + .030 * smooth(.915, .845, P[..., 1]))) - .0055, np.abs(P[..., 1] - .882 + .045 * np.clip(P[..., 2], -.05, .2)) - .036 - .022 * smooth(.02, .09, P[..., 2])), P[..., 2] - .055)
    C.part('collar', [S((colF, V(-.14, .81, -.14), V(.14, .95, .14)), None, 'chest')], .0036, 1100, .004, lambda P: .003 * fbm(P, .05, 2, 3.), lambda c: (lambda a: dict(alb=a[0], rough=a[1]))(canvas(c, 3.)), lambda p, n: weave(p, n, .0040, .00042) + stitches(np.abs(p[:, 1] - .853 + .045 * np.clip(p[:, 2], -.05, .2) + .022 * smooth(.02, .09, p[:, 2])), W1(p) * .11), sheen=.45, soft=.05)
    # pockets with flaps, buttons, a sewn-on name
    pr = (0, 27, 0); pc = V(.088, .622, .120); R = euler(*pr); L_ = lambda p: (p - pc) @ R
    def pockH(p, n): q = L_(p); u = np.minimum(.036 - np.abs(q[:, 0]), .034 - np.abs(q[:, 1] + .002)); fl = q[:, 1] > .012; return weave(p, n, .0040, .00042) + np.where(fl, stitches(np.abs(q[:, 1] - .0185), q[:, 0]), stitches(np.abs(u - .0045), q[:, 0] + q[:, 1]))
    C.part('pocket', [S(box(pc, (.038, .036, .011), .009, pr), None, 'spine'), S(box(pc + R @ V(0, .026, .004), (.042, .0165, .0125), .006, pr), None, 'spine', .003)], .0036, 420, .003, lambda P: .002 * crease(P, .04, 2.), lambda c: (lambda a: dict(alb=a[0], rough=a[1]))(canvas(c, 5.)), pockH, both=True, sheen=.45, soft=.05)
    def button(p0, n, bone, r=.0105): n = V(*n) / np.linalg.norm(n); u = np.cross(n, V(0, 1, 0)); u /= np.linalg.norm(u); w = np.cross(u, n); C.part('button', [S(cyl(V(*p0) - n * .004, V(*p0) + n * .004, r, r, .002), None, bone), *[S(cyl(V(*p0) + u * a + w * b - n * .001, V(*p0) + u * a + w * b + n * .02, .0015, .0015, .0005), None, None, .001, '-') for a in (-.003, .003) for b in (-.003, .003)], S(torus(V(*p0) + n * .004, n, r * .82, .0012), None, bone, .001)], .0016, 150, .001, None, lambda c: metal(c, '#b88a3e', .30), None, solid=False, uv=.9)
    button((.057, .800, .101), (.35, .2, 1), 'chest'); button((.049, .712, .118), (.3, 0, 1), 'spine'); button((.046, .632, .131), (.3, 0, 1), 'spine'); [button(pc * V(s, 1, 1) + V(s, 1, 1) * (R @ V(0, .020, .0165)), (s * .45, 0, .9), 'spine', .0075) for s in (1, -1)]
    tc = V(-.092, .775, .094); tr = (-12, -38, 0); TR = euler(*tr)
    def tagM(c): q = (c.p - tc) @ TR; t = text('HOB', c.p, tc - TR @ V(0, .001, 0), TR @ V(1, 0, 0), TR @ V(0, 1, 0), .0235); e = np.maximum(np.abs(q[:, 0]) - .029, np.abs(q[:, 1]) - .0125); a = mixc('#e9dfc6', '#a3281c', np.clip(t + smooth(-.004, -.003, e), 0, 1)); return dict(alb=grime(c, a, '#6b5130', .7)[0], rough=.85)
    C.part('tag', [S(box(tc, (.032, .0155, .004), .003, tr), None, 'chest')], .0028, 120, .002, None, tagM, lambda p, n: .0005 * text('HOB', p, tc, TR @ V(1, 0, 0), TR @ V(0, 1, 0), .0235) + weave(p, n, .0018, .0002), sheen=.4, uv=1.6, solid=False)
    # ---- sleeves pushed up into folds, bare forearm
    L = np.linalg.norm(B - A); u = (B - A) / L
    def slv(P): t = (P - A) @ u / L; g = smooth(.25, .85, t); return .0110 * folds(P, [.05, .030, .05], 2.) + .0060 * bell(t - .04, .10) * np.sin(t * 60 + 2 * noise(P, .05, 5.)) + g * .0085 * np.sin(t * 22 + 1.6 * noise(P, .05, 3.)) 
    def slvH(p, n): t, l = seg(p, A, B); k = (p - A) @ u; e = np.abs(k - .026 - .15 * (p[:, 1] - A[1])); return weave(p, n, .0040, .00042) + stitches(np.abs(e - .004), W1(p - A) * .06) - .0015 * bell(e, .0016)
    def slvM(c):
        a, r = canvas(c, 7., .60); p = c.p; u = (p - A) @ ((B - A) / np.linalg.norm(B - A)); st = smooth(.0125, .0112, np.abs(u - .098)); ce = cells(p, .0052, 2)[0]; return dict(alb=a * (1 - st[:, None]) + rgb('#dfe3d8') * (.78 + .3 * smooth(.6, .1, ce))[:, None] * st[:, None], rough=r * (1 - st) + .30 * st, metal=.25 * st)
    C.part('sleeve', [S(ell(A + V(-.010, .0, 0), (.064, .062, .066)), None, 'armL'), S(cap(A, B, .056, .052), None, 'armL', .03), S(cap(B, B + d * .034, .054, .055), None, 'foreL', .02), S(torus(B + d * .036, d, .047, .0125, 1.35), None, 'foreL', .004), S(torus(B + d * .018, d, .0480, .0125, 1.2), None, 'foreL', .004), S(cyl(B + d * .040, B + d * .09, .042, .042, .004), None, None, .004, '-')], .0044, 1700, .02, slv, slvM, slvH, both=True, sheen=.45, soft=.030, uv=1.05)
    # ---- neckerchief with a knot
    sc = lambda P: .0050 * np.sin(np.arctan2(P[..., 0], P[..., 2]) * 3 + P[..., 1] * 260 + 1.5 * noise(P, .04)) * smooth(.95, .90, P[..., 1]) * smooth(.862, .880, P[..., 1])
    def dots(c): t = W1(c.p) * .09; a = np.hypot((t / .022 + .5 * (np.floor(c.p[:, 1] / .018) % 2)) % 1 - .5, c.p[:, 1] / .018 % 1 - .5); return dict(alb=grime(c, mixc('#b52a38', '#f0e6cc', smooth(.22, .16, a)) * (1 + .06 * fbm(c.p, .01, 3))[:, None], '#2a0c0c', .6)[0], rough=.82)
    C.part('scarf', [S(torus((0, .905, -.004), (0, 1, -.16), .080, .0185, 1.25), None, 'neck'), S(torus((0, .888, .004), (0, 1, -.22), .086, .0155, 1.2), None, 'chest', .010), S(ell((.022, .872, .092), (.019, .016, .015)), None, 'chest', .006), S(plate((.030, .832, .104), [(-.007, .035), (.007, .035), (.021, -.036), (.004, -.026), (-.014, -.040)], .0050, .003, (-12, 6, 14)), None, 'chest', .006), S(plate((.008, .838, .106), [(-.006, .028), (.006, .028), (.009, -.034), (-.006, -.022), (-.019, -.026)], .0048, .003, (-14, -4, -16)), None, 'chest', .004)], .0036, 1500, .006, sc, dots, lambda p, n: weave(p, n, .0020, .0002), sheen=.9, soft=.03)
    # ---- trousers, belt, tools
    leg = lambda P: np.stack([ax(P), P[..., 1], P[..., 2]], -1)
    def trD(P): q = leg(P); k = bell(P[..., 1] - .325, .06); f = bell(P[..., 1] - .25, .035); return .0110 * folds(q + V(0, .5, 0) * q[..., 2:3], [.09, .026, .06], 3.) * np.clip(k * smooth(.03, -.03, P[..., 2]) + f + .35, 0, 1) + .0060 * folds(q, [.04, .06, .06], 5.) * smooth(.40, .47, P[..., 1]) - .016 * smooth(.292, .262, P[..., 1])
    kn = V(.098, .325, .080)
    def trH(p, n):
        q = leg(p); side = np.abs(p[:, 2] - .008 + .02 * (p[:, 1] - .3)); os = smooth(.09, .12, q[:, 0]); o = twill(p, n) + os * (stitches(np.abs(side - .0045), p[:, 1]) - .0014 * bell(side, .0016)); e = np.maximum(np.abs(q[:, 0] - kn[0]) - .036, np.abs(p[:, 1] - kn[1]) - .040); fr = smooth(.03, .05, p[:, 2]); return o + fr * (.0011 * smooth(.0012, -.0012, e) + stitches(np.abs(e + .0045), p[:, 0] + p[:, 1]))
    def trM(c):
        p = c.p; q = leg(p); a = mixc('#465f86', '#2b3d5e', np.clip(.5 + .3 * fbm(p, .07, 4) + .15 * fbm(p, .01, 3), 0, 1)); fr = smooth(.03, .05, p[:, 2]); f = np.clip(smooth(90, 220, c.cv + 40 * fbm(p, .012, 3)) * .30 + fr * .32 * bell(p[:, 1] - .40, .07) + .30 * smooth(.0004, .0009, c.h), 0, .7); a = a * (1 - f[:, None]) + rgb('#a3b6d0') * f[:, None]
        e = np.maximum(np.abs(q[:, 0] - kn[0]) - .036, np.abs(p[:, 1] - kn[1]) - .040); k = (fr * smooth(.0012, -.0012, e))[:, None]; pa = mixc('#a37a50', '#7d5936', np.clip(.5 + .4 * fbm(p, .02, 4), 0, 1)); a = a * (1 - k) + pa * k; st = smooth(.0005, .0012, c.h)[:, None] * .5 * (1 - k); a = a * (1 - st) + rgb('#d09040') * st; return dict(alb=grime(c, a, '#2a2014', .6)[0], rough=np.clip(.80 + .06 * fbm(p, .02, 3), .5, 1))
    C.part('trousers', [S(ell((0, .515, -.003), (.136, .085, .117)), None, 'hips'), *[x for y in (S(cap((.078, .49, .0), (.098, .315, .015), .085, .069), None, 'thighL', .025), S(cap((.098, .315, .015), (.103, .215, .0), .068, .071), None, 'shinL', .015)) for x in (y, y.flip())]], .0048, 2800, .03, trD, trM, trH, sheen=.5, soft=.035)
    C.part('belt', [S(torus((0, .553, -.002), (0, 1, 0), .131, .0085, 2.1), None, 'hips'), S(box((-.050, .553, .124), (.030, .015, .005), .004, (0, -22, 0)), None, 'hips', .004)], .0040, 700, .004, None, lambda c: leather(c, '#5e3822'), lambda p, n: grain(p) + stitches(np.abs(np.abs(p[:, 1] - .553) - .0120), W1(p) * .13), soft=.05)
    C.part('buckle', [S(box((0, .553, .138), (.026, .021, .005), .004), None, 'hips'), S(box((0, .553, .138), (.017, .012, .02), .003), None, None, .003, '-'), S(cap((-.016, .553, .141), (.020, .553, .142), .0028), None, 'hips', .001)], .0026, 320, .002, None, lambda c: metal(c, '#c79a4a', .28), lambda p, n: -.0004 * scratch(p, .03))
    pq = V(-.150, .500, .020); C.part('pouch', [S(box(pq, (.024, .045, .040), .012, (0, 0, 8)), None, 'hips'), S(box(pq + V(-.006, .034, .0), (.024, .018, .043), .009, (0, 0, 8)), None, 'hips', .003)], .0040, 420, .004, lambda P: .002 * fbm(P, .03, 2), lambda c: leather(c, '#94592f', '#c08a50', 3.), lambda p, n: grain(p, .0045, .0003, 2) + stitches(np.abs(np.abs(p[:, 2] - pq[2]) - .034), p[:, 1]), soft=.05)
    for z, col, r, l in ((-.018, '#b3261a', .0090, .058), (.004, '#d9a21c', .0082, .050)): C.part('driver', [S(cap(pq + V(.004, .045, z), pq + V(-.004, .045 + l, z), r * .8, r), None, 'hips'), *[S(cap(pq + V(r * math.cos(a), .040, z + r * math.sin(a)), pq + V(-.006 + r * math.cos(a), .10, z + r * math.sin(a)), .0018), None, None, .002, '-') for a in np.linspace(0, 6.28, 7)[:-1]]], .0026, 190, .003, None, lambda c, col=col: (lambda e: dict(alb=grime(c, rgb(col) * (1 + .06 * fbm(c.p, .01, 3))[:, None], '#1a1210', .7)[0], rough=.32 + .1 * fbm(c.p, .01, 3)))(0), lambda p, n: -.0003 * scratch(p, .02), coat=.4, soft=.05)
    C.part('spanner', [S(box(pq + V(.0, .062, .026), (.0032, .045, .0068), .002, (0, 0, 6)), None, 'hips'), S(cyl(pq + V(-.010, .112, .026), pq + V(.000, .112, .026), .0155, .0155, .002), None, 'hips', .006), S(box(pq + V(-.005, .127, .026), (.02, .014, .0072), .002), None, None, .002, '-')], .0026, 220, .003, None, lambda c: metal(c, '#b4b8bc', .30, seed=4.), lambda p, n: -.0004 * scratch(p, .03, 2.), soft=.05)
    # ---- wellington boots: old green rubber, a pale band, mud
    def bootD(P): y = P[..., 1]; return .0085 * folds(P, [.08, .022, .07], 4.) * bell(y - .165, .035) + .0035 * bell(y - .262, .008) - .0025 * bell(y - .245, .003) + .0022 * bell(np.linalg.norm(P - V(.116, .062, .115), axis=-1) - .088, .003)
    def bootM(c):
        p = c.p; a = mixc('#7f9a3c', '#587530', np.clip(.45 + .35 * fbm(p, .06, 4) + .12 * fbm(p, .01, 3), 0, 1)); w = smooth(45, 130, c.cv + 25 * fbm(p, .012, 3)) * .45; a = a * (1 - w[:, None]) + rgb('#b9c97c') * w[:, None]; bd = smooth(.003, -.003, np.abs(p[:, 1] - .262) - .0085)[:, None]; a = a * (1 - bd) + rgb('#cdbf8d') * bd; s = scratch(p, .05, 5.)[:, None] * .35; a = a * (1 - s) + rgb('#a9b57c') * s
        mud = smooth(.10, .02, p[:, 1] + .030 * fbm(p, .03, 4, 6.)); sp = smooth(.30, .22, cells(p, .020, 4)[0]) * smooth(.62, .7, cells(p, .020, 4)[2]) * smooth(.20, .08, p[:, 1]); mud = np.clip(mud + sp, 0, 1) * .85; mc = mixc('#a58862', '#7d6242', np.clip(.5 + .4 * fbm(p, .012, 4), 0, 1)); a = a * (1 - mud[:, None]) + mc * mud[:, None]; return dict(alb=grime(c, a, '#1b160e', .6)[0], rough=np.clip(.36 + .08 * fbm(p, .02, 4) + .45 * mud + .12 * w, .2, .95))
    C.part('boot', [S(cap((.103, .250, .002), (.105, .115, -.010), .077, .070), None, 'shinL'), S(cap((.105, .10, -.022), (.112, .066, .055), .070, .064), None, 'footL', .03), S(ell((.118, .066, .118), (.080, .062, .086)), None, 'toeL', .035), S(cyl((.103, .262, .002), (.103, .32, .002), .066, .068, .004), None, None, .005, '-'), S(half((.103, .272, 0), (0, 1, 0)), None, None, .005, '-'), S(box((.1, -.10, .05), (.3, .125, .4), .004), None, None, .006, '-')], .0046, 1700, .02, bootD, bootM, lambda p, n: .0002 * fbm(p, .005, 3) - .0004 * scratch(p, .05, 5.) + .0007 * smooth(.10, .02, p[:, 1] + .030 * fbm(p, .03, 4, 6.)) * fbm(p, .006, 3), both=True, soft=.022, coat=.28)
    foot = [(cap((.105, .10, -.022), (.112, .066, .055), .070, .064)[0], 'footL'), (ell((.118, .066, .118), (.080, .062, .086))[0], 'toeL')]
    def print_(P): Q = P.copy(); Q[..., 1] = .070; a_, b_ = foot[0][0](Q), foot[1][0](Q); h_ = np.clip(.5 + .5 * (a_ - b_) / .035, 0, 1); return a_ * (1 - h_) + b_ * h_ - .035 * h_ * (1 - h_) - .0055
    def soleF(P): y = P[..., 1]; u = print_(P) + .0025 * bell(y - .020, .0022) + .006 * smooth(.012, .0, y); w = np.abs(y - .0185) - .0185; lugs = .0055 * smooth(.35, .75, np.abs(((P[..., 2] + .7) / .030) % 1 - .5) * 2) - y; lugs = np.where(np.abs(P[..., 0] - .112) > .012, lugs, .0055 - y); return np.maximum(np.hypot(np.maximum(u + .004, 0), np.maximum(w + .004, 0)) + np.minimum(np.maximum(u, w) + .004, 0) - .004, lugs)
    def soleW(v, at, W): t = smooth(.025, .075, v[:, 2]); W[:, at['toeL']] = t; W[:, at['footL']] = 1 - t; return W
    C.part('sole', [S((soleF, V(.02, -.004, -.11), V(.215, .045, .225)), None, 'footL')], .0036, 1100, .002, None, lambda c: (lambda m: dict(alb=grime(c, mixc('#d8c89c', '#8d7550', m), '#4a3a26', .5)[0], rough=np.clip(.62 + .2 * m, 0, 1)))(np.clip(.25 + .40 * fbm(c.p, .02, 4) + .5 * smooth(.024, .006, c.p[:, 1]), 0, 1)), lambda p, n: .0004 * fbm(p, .006, 3) - .0010 * bell(p[:, 1] - .028, .0014), both=True, weigh=soleW)

def hands(C, H, d, o, J, X, Z, skinC, skinH):
    back = lambda P: smooth(-.02, .02, (P - H) @ X) * .8
    q = [S(cap(H - d * .125, H - d * .02, .0375, .033), None, 'foreL', .02), S(ell(o(.002, .036, .0), (.040, .046, .045)), None, 'handL', .02)]; r = dict(ring=.0165, midd=.0180, indx=.0175, thumb=.0185)
    for k, (a, m, e) in J.items(): R = r[k]; q += [S(cap(a - (m - a) * .3, m, R * 1.04, R * .94), None, k + '0L', .008), S(cap(m, e, R * .94, R * .90), None, k + '1L', .004), S(ell(e + (e - m) * .10, R * 1.17), None, k + '1L', .007)]
    knk = [J[k][1] for k in J]; palm = lambda c: np.clip(smooth(.012, -.018, (c.p - H) @ X - .10 * ((c.p - H) @ d)) + .0, 0, 1)
    def hd(P): return sum(.0016 * np.sin(np.clip((P - m) @ d, -.012, .012) * 900) * bell(np.linalg.norm(P - m, axis=-1), .017) for m in knk) + .0008 * fbm(P, .03, 2)
    def hm(c): tip = sum(bell(np.linalg.norm(c.p - e, axis=1), .022) for _, _, e in J.values()); a, r_ = skinC(c, palm(c), back(c.p), np.clip(.30 * tip + .10, 0, .5)); g_ = smooth(.7, .3, c.ao)[:, None]; return dict(alb=a * (1 - .45 * g_), rough=r_)
    def w(v, at, W):
        for s in q:
            D = np.maximum(s.f(v), 0); W[:, at[s.bone]] = np.maximum(W[:, at[s.bone]], np.exp(-D / (.012 if s.bone[-2] in '01' else .02)))
        t = np.clip((v - (H - d * .15)) @ d / .15, 0, 1); f = W[:, at['foreL']].copy(); W[:, at['twistL']] = f * smooth(.2, .8, t); W[:, at['foreL']] = f * (1 - smooth(.2, .8, t)); return W
    C.part('hand', q, .0034, 2300, .010, hd, hm, skinH(back), both=True, uv=1.5, sss=.75, coat=.35, micro=.0009); C.parts[-1]['weigh'] = w
    # a worn glove without fingers
    cut = [S(half(J[k][0] + d * (.012 if k != 'thumb' else 0) + (J['thumb'][1] - J['thumb'][0]) * (.55 if k == 'thumb' else 0), (J[k][1] - J[k][0])), None, None, .003, '-') for k in ()]
    gl = [S(ell(o(.002, .034, .0), (.0445, .050, .0495)), None, 'handL'), S(cap(H - d * .020, H + d * .012, .0385, .0400), None, 'handL', .016), *[S(cap(J[k][0] - d * .008, J[k][0] + (J[k][1] - J[k][0]) * .38, r[k] + .0052, r[k] + .0040), None, 'handL' if k != 'thumb' else 'thumb0L', .007) for k in J], *[S(cap(J[k][0] + (J[k][1] - J[k][0]) * .40, J[k][1] + (J[k][1] - J[k][0]) * .4, r[k] + .0012), None, None, .002, '-') for k in J], S(torus(H - d * .020, d, .0350, .0070, 1.5), None, 'handL', .003)]
    def gH(p, n): l = (p - H) @ d; bk = smooth(.0, .02, (p - H) @ X); z = (p - H) @ Z; return grain(p, .0040, .0003, 4) + stitches(np.abs(l + .0085), z) + bk * sum(stitches(np.abs(z - z0 - .1 * (l - .04)), l, .008) * smooth(.012, .02, l) * smooth(.062, .055, l) for z0 in (-.018, .017))
    C.part('glove', gl, .0036, 1300, .008, lambda P: .0030 * folds(P, [.03, .014, .03], 4.), lambda c: leather(c, '#8a5832', '#cf9c66', 6.), gH, both=True, soft=.018, uv=1.4)
    C.part('strapw', [S(torus(H - d * .020, d, .0405, .0050, 2.2), None, 'handL'), S(box(H - d * .020 + X * .0455, (.004, .010, .010), .002, (0, 0, math.degrees(math.atan2(X[1], X[0])))), None, 'handL', .002)], .0030, 260, .002, None, lambda c: leather(c, '#2e2018', '#6e4c30', 2.), lambda p, n: grain(p), both=True)

def tail(C, T, skinC, skinH, mem):
    R = [.084, .070, .055, .040, .027, .010]; zz = [-t[2] for t in T]; mid = lambda P: np.interp(-P[..., 2], zz, [t[1] for t in T]); rad = lambda P: np.interp(-P[..., 2], zz, R); fin = lambda P: np.interp(-P[..., 2], [.12, .24, .40, .56, .68, .735], [0, .045, .068, .070, .045, .0]) * (1 + .09 * np.sin(P[..., 2] * 150) + .05 * np.sin(P[..., 2] * 333))
    q = [S(cap(T[i], T[i + 1], R[i], R[i + 1]), None, f'tail{i}', .02) for i in range(5)]; wob = lambda P, e: .0055 * np.sin(P[..., 2] * 75) * smooth(.0, .06, e)
    def f(P): e = np.abs(P[..., 1] - mid(P)) - rad(P); return np.maximum(np.maximum(np.abs(P[..., 0] - wob(P, e)) - np.interp(e, [-.02, .01, .07], [.018, .0062, .0030]), (e - fin(P)) * .8), np.abs(P[..., 2] + .43) - .31)
    q.append(S((f, V(-.04, .14, -.75), V(.04, .66, -.10)), None, None, .012)); up = lambda P: np.abs(P[..., 1] - mid(P)) - rad(P) * .85; back = lambda P: smooth(-.6, .2, (P[..., 1] - mid(P)) / rad(P))
    def m(c): e = up(c.p); k = smooth(.0, .022, e + .004 * fbm(c.p, .012, 3)); a, r = skinC(c, smooth(-.35, -.75, (c.p[:, 1] - mid(c.p)) / rad(c.p)) * (1 - k), back(c.p)); g = mem(c.p, .75 * smooth(.02, .065, e))['alb']; return dict(alb=a * (1 - k[:, None]) + g * k[:, None], rough=r * (1 - k) + .42 * k)
    def h(p, n): e = up(p); k = smooth(.0, .015, e); return skinH(back)(p, n) * (1 - k) + k * (.0010 * np.abs(np.sin(p[:, 2] * 150 + e * 9)) ** .6 - .0006 * crease(p, .014, 3., 3, 4))
    C.part('tail', q, .0046, 3000, .02, lambda P: .0012 * fbm(P, .04, 2), m, h, soft=.032, sss=.8, coat=.42, thick=lambda v: .8 + .2 * smooth(.0, .02, up(v)))

if __name__ == '__main__': Q = 'quick' in sys.argv; C = hob(); build(C, 'out', 1024 if Q else 2048) if 'write' not in sys.argv else 0; write(['hob'], 'out', 'public/people.bin')
