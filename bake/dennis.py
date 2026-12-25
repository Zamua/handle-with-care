"""Dennis: a demolition bomb with forty years of handling on him. His nose is up, his motor is down, his face looks back at you."""
from surfkit import *
def dennis(C, c=V(0, .78, -.292), bone='dennis'):
    from hob2 import scratch, metal, leather, grain, grime, CREAM
    prof = [(0, .235), (.040, .230), (.078, .208), (.108, .168), (.126, .110), (.130, .04), (.128, -.03), (.115, -.10), (.086, -.155), (.070, -.175), (0, -.175)]; Y = lambda P: P[..., 1] - c[1]; AN = lambda P: np.arctan2(P[..., 0] - c[0], P[..., 2] - c[2]); RR = lambda P: np.hypot(P[..., 0] - c[0], P[..., 2] - c[2])
    riv = [(y, n, o) for y, n, o in ((.112, 20, .0), (-.088, 18, .5))]
    def rivets(P):
        o = 0
        for y, n, of in riv: a = AN(P) / (2 * math.pi) * n + of; s = (a - np.round(a)) * 2 * math.pi / n * RR(P); o = np.maximum(o, np.sqrt(np.clip(1 - (s ** 2 + (Y(P) - y) ** 2) / .0046 ** 2, 0, 1)))
        return o
    vs = (0., math.pi / 2, -math.pi / 2)
    seam = lambda P: np.minimum(np.abs(Y(P) - .128), np.minimum(np.abs(Y(P) + .104), np.min([np.where((np.abs(Y(P) - .012) < .116) & (np.cos(AN(P) - a) > 0), np.abs(np.sin(AN(P) - a)) * RR(P), 9) for a in vs], 0)))
    dent = lambda P: -.006 * bell(np.linalg.norm(P - c - V(.105, .05, .075), axis=-1), .030) - .0045 * bell(np.linalg.norm(P - c - V(-.10, -.055, -.065), axis=-1), .026) - .004 * bell(np.linalg.norm(P - c - V(-.055, .185, .045), axis=-1), .022)
    hgt = lambda p, n: .0024 * rivets(p) - .0022 * bell(seam(p), .0014) + .0010 * bell(seam(p) - .004, .0016) - .0007 * scratch(p, .05, 2.) + .00012 * fbm(p, .004, 2) - .0011 * chips(p, 0)
    def chips(p, cv): q = fbm(p, .032, 4, 3.) + .35 * fbm(p, .006, 2, 1.); return smooth(1.50, 1.58, q + np.clip(cv, 0, 60) * .010 + .55 * bell(seam(p), .010) + .5 * bell(Y(p) + .150, .035))
    def body(k):
        p = k.p; y, a = Y(p), AN(p); base = mixc('#cc2c1c', '#a01c12', np.clip(.40 + .30 * fbm(p, .09, 4) + .10 * fbm(p, .012, 3), 0, 1)); fade = smooth(.2, .9, k.n[:, 1]) * .30; base = base * (1 - fade[:, None]) + rgb('#cf5a40') * fade[:, None]
        nose = smooth(.1275, .1290, y)[:, None]; cr = mixc('#ebdfc2', '#d0bf98', np.clip(.4 + .35 * fbm(p, .06, 4), 0, 1)); base = base * (1 - nose) + cr * nose; low = smooth(-.1035, -.1050, y)[:, None]; bl = mixc('#23211f', '#37322c', np.clip(.5 + .4 * fbm(p, .05, 4), 0, 1)); hz = ((a * .117 + y) / .036 % 1 < .5)[:, None] & (np.abs(y + .121) < .0125)[:, None]; bl = np.where(hz, rgb('#d79a16') * (1 + .08 * fbm(p, .02, 3))[:, None], bl); base = base * (1 - low) + bl * low
        # stencils: which way up, a number, a stripe
        for s, at, h, col in (('THIS WAY UP', .80, .026, '#e6dcc2'), ('T-7 / 250 KG', -.75, .020, '#e6dcc2'), ('DO NOT DROP', 1.95, .024, '#e6dcc2'), ('07', -2.25, .062, '#e6dcc2'), ('07', 2.65, .0, '#e6dcc2')):
            if h: R = V(math.sin(at), 0, math.cos(at)); u = (a - at + math.pi) % (2 * math.pi) - math.pi; t = text(s, np.stack([u * .128, y - (.082 if len(s) > 3 else .035), 0 * y], -1), (0, 0, 0), (1, 0, 0), (0, 1, 0), h); t = t * smooth(1.6, .5, fbm(p, .010, 3, 9.) + .2) * .9; base = base * (1 - t[:, None]) + rgb(col) * t[:, None]
        band = smooth(.0045, .0035, np.abs(y - .062) - .0)[:, None] * .0; base = base * (1 - band) + rgb(CREAM) * band
        ch = chips(p, k.cv); pr = np.clip(smooth(1.38, 1.47, fbm(p, .032, 4, 3.) + .35 * fbm(p, .006, 2, 1.) + np.clip(k.cv, 0, 60) * .010 + .55 * bell(seam(p), .010) + .5 * bell(y + .150, .035)) - ch, 0, 1); base = base * (1 - .8 * pr[:, None]) + rgb('#8a5b46') * .8 * pr[:, None]
        rust = smooth(.2, 1.4, fbm(p, .015, 4, 6.)); st = mixc('#8f9296', '#6e3a1c', rust * .8); base = base * (1 - ch[:, None]) + st * ch[:, None]; s = scratch(p, .05, 2.)[:, None] * .6; base = base * (1 - s) + rgb('#b9a79a') * s
        run = smooth(.35, 1.3, noise(np.stack([a * .13, y * .10, 0 * y], -1), .010, 4.)) * smooth(.0, -.09, y - .11) * bell(np.clip(.112 - y, 0, 1), .07) * .35; base = base * (1 - run[:, None]) + rgb('#4a2413') * run[:, None]; soot = smooth(-.06, -.175, y + .02 * fbm(p, .03, 3)) * .65; base = base * (1 - soot[:, None]) + rgb('#141210') * soot[:, None]
        base, g = grime(k, base, '#1f1610', .8); return dict(alb=base, rough=np.clip(.30 + .09 * fbm(p, .025, 4, 2.) + .22 * ch * rust + .25 * pr + .35 * soot + .3 * g + .15 * fade, .16, .9), metal=ch * (1 - .75 * rust))
    C.part('dennis', [S(turned(c, prof), None, bone), S(torus(c + V(0, .128, 0), (0, 1, 0), .1205, .0038), None, bone, .003), S(torus(c + V(0, -.104, 0), (0, 1, 0), .1140, .0042), None, bone, .003), S(box(c + V(0, .035, -.128), (.084, .058, .030), .024), None, None, .006, '-')], .0050, 3000, .003, dent, body, hgt, solid=False, coat=.55, soft=.05, uv=1.05)
    # the face: a thick rubber frame with screws and dark glass; the lamps themselves are drawn by the game
    fc = c + V(0, .035, 0)
    def frH(p, n): q = p - fc; s = np.min([np.hypot(np.abs(q[:, 0]) - .076, np.abs(q[:, 1]) - .050)], 0); return .0003 * fbm(p, .004, 3) + .0012 * smooth(.0048, .0040, s) - .0014 * smooth(.0010, .0005, np.abs(q[:, 0] - q[:, 1] * np.sign(q[:, 0] * q[:, 1]))) * smooth(.0040, .0035, s)
    def frM(k): s = np.hypot(np.abs(k.p[:, 0] - fc[0]) - .076, np.abs(k.p[:, 1] - fc[1]) - .050); sc = smooth(.0046, .0040, s); a = mixc('#1d1c1e', '#38343a', np.clip(.3 + .3 * fbm(k.p, .02, 4) + .6 * smooth(30, 110, k.cv), 0, 1)); a = a * (1 - sc[:, None]) + rgb('#a4a6a8') * sc[:, None]; return dict(alb=grime(k, a, '#0c0b0b', .6)[0], rough=np.clip(.55 + .1 * fbm(k.p, .01, 3) - .25 * sc, .2, .9), metal=sc)
    C.part('frame', [S(box(fc + V(0, 0, -.120), (.092, .066, .032), .024), None, bone), S(box(fc + V(0, 0, -.154), (.0780, .0520, .0145), .014), None, None, .005, '-')], .0036, 1100, .004, None, frM, frH, soft=.05)
    C.part('glass', [S(box(fc + V(0, 0, -.1375), (.0785, .0525, .0045), .004), None, bone)], .0044, 120, .002, None, lambda k: dict(alb='#060607' and rgb('#060607'), rough=.12), None, coat=.9, soft=.05, uv=.5)
    # motor: a burnt bell, a collar, two pipes
    def mot(k): m = metal(k, '#8d8a86', .34, seed=2.); y = Y(k.p); h = smooth(-.185, -.240, y); t = mixc('#a06a3a', '#4a5a86', np.clip(smooth(-.200, -.225, y + .006 * fbm(k.p, .02, 3)), 0, 1)); q = bell(y + .212, .022)[:, None] * .7; a = m['alb'] * (1 - q) + t * q; s = np.clip(h * .8 + .6 * (1 - k.ao), 0, .9)[:, None]; return dict(alb=a * (1 - s) + rgb('#15120f') * s, rough=np.clip(m['rough'] + .3 * s[:, 0], .2, .95), metal=m['metal'] * (1 - .6 * s[:, 0]))
    C.part('motor', [S(turned(c + V(0, -.205, 0), [(.038, .04), (.052, .04), (.060, -.01), (.076, -.038), (.068, -.040), (.050, -.008), (.038, .03)]), None, bone), S(torus(c + V(0, -.178, 0), (0, 1, 0), .064, .0105), None, bone, .003), *[S(torus(c + V(0, -.196 - .009 * i, 0), (0, 1, 0), .0565 + .0022 * i, .0026), None, bone, .002) for i in range(3)]], .0036, 1200, .003, None, mot, lambda p, n: .0002 * fbm(p, .004, 3) - .0006 * bell(np.sin(AN(p) * 9), .08) * smooth(-.215, -.205, Y(p)), soft=.05)
    C.part('cap', [S(cyl(c + V(0, .222, 0), c + V(0, .240, 0), .036, .033, .004), None, bone), S(cyl(c + V(0, .238, 0), c + V(0, .254, 0), .018, .015, .003), None, bone, .002), *[S(box(c + V(.036 * math.cos(a), .231, .036 * math.sin(a)), (.005, .02, .005), .002, (0, -math.degrees(a), 0)), None, None, .002, '-') for a in np.linspace(0, 6.283, 9)[:-1]]], .0030, 420, .002, None, lambda k: metal(k, '#b08a48', .30, seed=5.), lambda p, n: -.0004 * scratch(p, .02), soft=.05)
    for i in range(4):
        a = 45 + 90 * i; R = euler(0, a, 0); pc = c + R @ V(0, -.115, 0)
        def fm(k, R=R, pc=pc): q = (k.p - pc) @ R; b = mixc('#ebdfc2', '#cfbd96', np.clip(.4 + .35 * fbm(k.p, .05, 4, i), 0, 1)); t = smooth(-.062, -.064, q[:, 1])[:, None]; b = b * (1 - t) + rgb('#c42a1b') * t; ch = smooth(1.2, 1.3, fbm(k.p, .022, 4, 2. + i) + np.clip(k.cv, 0, 70) * .013); b = b * (1 - ch[:, None]) + rgb('#85888c') * ch[:, None]; so = smooth(-.04, -.12, q[:, 1]) * smooth(.15, .09, q[:, 0]) * .6; b = b * (1 - so[:, None]) + rgb('#15120f') * so[:, None]; g, dd = grime(k, b, '#2a1c10', .7); return dict(alb=g, rough=np.clip(.36 + .1 * fbm(k.p, .02, 3) + .3 * so, .2, .9), metal=ch)
        def fh(p, n, R=R, pc=pc): q = (p - pc) @ R; o_ = 0; o_ = -.0010 * bell(np.abs(q[:, 0] - .118 - .0) , .0012); return o_ + .0018 * np.max([np.sqrt(np.clip(1 - ((q[:, 0] - .107) ** 2 + (q[:, 1] - y) ** 2) / .0036 ** 2, 0, 1)) for y in (.05, .02, -.01, -.04, -.07)], 0) - .0005 * scratch(p, .04, 3.)
        C.part(f'fin{i}', [S(plate(pc, [(.095, .095), (.128, .075), (.185, -.035), (.185, -.105), (.150, -.105), (.090, -.045)], .0075, .005, (0, a, 0)), None, f'fin{i}')], .0044, 260, .003, None, fm, fh, coat=.4, soft=.05)
    C.extra['face'] = [0, round(c[1] + .035, 4), round(c[2] - .1432, 4), .076, .050]; C.extra['jet'] = [0, c[1] - .245, c[2]]
    # his straps: a harness of leather, one of it over Hob's shoulder like a mail bag
    pts = [(.085, .912, -.140), (.098, .936, -.060), (.088, .918, .045), (.040, .845, .124), (-.045, .735, .150), (-.120, .660, .112), (-.164, .625, .0), (-.125, .635, -.135), (-.06, .66, -.200)]; P_ = Path(pts, n=14); pp = P_.p[::3]; bn = lambda q: 'chest' if q[1] > .70 or q[2] < -.12 else 'spine'
    tn = np.gradient(pp, axis=0); tn /= np.linalg.norm(tn, axis=1, keepdims=True); out = pp - np.c_[np.zeros(len(pp)), np.minimum(pp[:, 1], .84), np.zeros(len(pp))]; out -= (out * tn).sum(1, keepdims=True) * tn; out /= np.linalg.norm(out, axis=1, keepdims=True); wd = np.cross(tn, out); K = cKDTree(pp)
    def belt(hw, ht):
        def f(P):
            q = P.reshape(-1, 3); _, i = K.query(q, k=1); best = np.full(len(q), 9.)
            for j in (i - 1, i): j = np.clip(j, 0, len(pp) - 2); e = pp[j + 1] - pp[j]; t = np.clip(((q - pp[j]) * e).sum(1) / (e * e).sum(1), 0, 1); r = q - pp[j] - t[:, None] * e; w_ = wd[j] * (1 - t)[:, None] + wd[j + 1] * t[:, None]; o_ = out[j] * (1 - t)[:, None] + out[j + 1] * t[:, None]; a_, b_ = np.abs((r * w_).sum(1)) - hw + .003, np.abs((r * o_).sum(1)) - ht + .003; l = np.abs((r * tn[j]).sum(1)); best = np.minimum(best, np.maximum(np.hypot(np.maximum(a_, 0), np.maximum(b_, 0)) + np.minimum(np.maximum(a_, b_), 0) - .003, l - .01))
            return best.reshape(P.shape[:-1])
        return f, pp.min(0) - .03, pp.max(0) + .03
    def lat(p): _, i = K.query(p); return np.abs(((p - pp[i]) * wd[i]).sum(1)), P_.near(p)[1]
    def sw(v, at, W): t = K.query(v)[1]; z = pp[t]; s = smooth(.735, .665, z[:, 1]) * smooth(-.16, -.05, z[:, 2]); W[:, at['chest']] = 1 - s; W[:, at['spine']] = s; return W
    C.part('sling', [S(belt(.0185, .0050), None, 'chest')], .0036, 1100, .003, None, lambda k: leather(k, '#7d4c2c', '#c28d54', 1.), lambda p, n: (lambda q: grain(p, .0045, .0002, 5) + stitches(np.abs(q[0] - .0148), q[1]))(lat(p)), weigh=sw)
    i = 11; R3 = np.stack([wd[i], tn[i], out[i]], 1); bc = pp[i] + out[i] * .005; loc = lambda f_: (lambda P: f_((P - bc) @ R3)); fr = lambda f_: (loc(f_), bc - .05, bc + .05)
    C.part('slingbuckle', [S(fr(box((0, 0, 0), (.027, .019, .0045), .004)[0]), None, 'chest'), S(fr(box((0, 0, 0), (.0195, .0115, .02), .003)[0]), None, None, .002, '-'), S(fr(cap((0, -.015, .003), (0, .016, .004), .0024)[0]), None, 'chest', .001)], .0026, 300, .002, None, lambda k: metal(k, '#b9bcbf', .28, seed=1.), lambda p, n: -.0004 * scratch(p, .02))
    ring = [S(torus(c + V(0, y, 0), (0, 1, 0), r, .0042, 2.6), None, bone) for y, r in ((.092, .1325),)]
    C.part('harness', ring, .0036, 700, .003, None, lambda k: leather(k, '#4a2c1a', '#93643a', 4.), lambda p, n: grain(p) + stitches(np.abs(np.abs(Y(p) - .092) - .0075), AN(p) * .13), soft=.05)
