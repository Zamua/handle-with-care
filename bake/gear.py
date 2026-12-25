"""Things that move or break, built and lit like the town: crates, the shutter. python3 bake/gear.py -> public/gear.bin"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quay.py')).read().split('# ================================================================ the ground')[0])
H = .455
def sides(f, faces=(0, 90, 180, 270)):
    """f draws one side, looking at +z, x from -H to H, y from 0 to 2H"""
    for i, a in enumerate(faces):
        with W.at(0, 0, 0, a): f(i)
def edges(m, w=.075, t=.020, bevel=.014):
    """twelve bars round a cube"""
    e = H + t - w / 2
    for x in (-1, 1):
        for z in (-1, 1): W.box((x * e, 0, z * e), (w, 2 * H + t, w), m, bevel=bevel)
        for y in (0, 2 * H + t - w): W.box((0, y, x * e), (2 * e - w, w, w), m, bevel=bevel); W.box((x * e, y, 0), (w, w, 2 * e - w), m, bevel=bevel)
def nail(x, y, z, r=.011, m=None): W.lathe((x, y, z), [(r, 0), (r * .8, r * .45), (0, r * .6)], m or IRN, 7, R=rot(90))
def corner(m, s=.17, t=.030):
    """iron shoes on the eight corners"""
    e = H + t
    for x in (-1, 1):
        for z in (-1, 1):
            for y in (0, 2 * H + t - s):
                W.box((x * (e - s / 2), y, z * (e - .006)), (s, s, .014), m, bevel=.004); W.box((x * (e - .006), y, z * (e - s / 2)), (.014, s, s), m, bevel=.004)
                if W.low: continue
                for a, b in ((.035, .035), (s - .035, .035), (.035, s - .035)):
                    with W.at(0, 0, 0, 0 if z > 0 else 180): nail(x * z * (e - a) if z < 0 else x * (e - a), y + b, e + .002, .013, BRZ)
def arrows(m, z, s=.11, y=H):
    for x in (-1, 1):
        q = lambda *p: [(x * .10 + a * s, y + b * s) for a, b in p]; plate(q((-.24, -1), (.24, -1), (.24, .1), (.62, .1), (0, 1), (-.62, .1), (-.24, .1)), z, 1, m, 9)
    plate([(-.17, y - s * 1.35), (.17, y - s * 1.35), (.17, y - s * 1.18), (-.17, y - s * 1.18)], z, 1, m, 9)
def crate_w(w):
    pal = ('#ffd9a0', '#f4c488', '#ffe6bc', '#eab878', '#fccf98'); n = 5; g = 2 * H / n; q = np.random.RandomState(4); P_ = lambda c: M('planks', c, 1.6, wear=.4)
    W.box((0, .03, 0), (2 * H - .07, 2 * H - .06, 2 * H - .07), M('plain', '#2a1a0e', 1.1), bevel=0)
    def side(i):
        for j in range(n): t = q.uniform(-.006, .006); board((q.uniform(-.004, .004), j * g + .006, H - .028 + t), (2 * H - .02, g - .013, .036), P_(pal[(i * 2 + j) % 5]), i * 2 + j, rot(0, 0, q.uniform(-.5, .5)))
        a = 45 if i % 2 else -45; board((-.0425 * (1 if a > 0 else -1) * -.7, H - .03, H - .006), (1.13, .085, .026), P_('#d9a468'), i, rot(0, 0, a))
        for s in (-1, 1): board((s * (H - .018), 0, H + .004), (.082, 2 * H + .024, .030), P_('#e2ac6e'), i + 1 + s); board((0, H + s * (H - .032) - .035, H + .005), (2 * H - .11, .078, .028), P_('#e2ac6e'), i + 3 + s)
        if W.low: return
        for s in (-1, 1):
            for j in range(n): nail(s * (H - .034), j * g + g * .32, H + .019); nail(s * (H - .010), j * g + g * .70, H + .019)
            nail(s * .30, H + .045 + s * .30 * (1 if a > 0 else -1), H + .021)
    sides(side)
    for j in range(n): board((0, 2 * H - .024, -H + g * (j + .5)), (2 * H - .02, .034, g - .013), P_(pal[(j * 2) % 5]), j)
    for s in (-1, 1): board((s * (H - .02), 2 * H - .002, 0), (.085, .026, 2 * H + .03), P_('#e2ac6e'), 2 + s)
    corner(IRN)
    if not W.low:
        pic('stowe', -.20, .62, .20, .27, out=H + .012)
        with W.at(0, 0, 0, 180): pic('nopark', .19, .60, .20, .27, out=H + .012)
        with W.at(0, 0, 0, 90):
            for x in (-.13, .13): W.pipe([(x, .60, H + .01), (x, .565, H + .05), (x * .6, .535, H + .062), (0, .528, H + .064)], .012, M('canvas', '#d9c08a', .4), 6)
def crate_m(w):
    blue = PNT('#4f80d6'); dark = PNT('#24468f'); W.box((0, .02, 0), (2 * H - .05, 2 * H - .03, 2 * H - .05), blue, bevel=.02)
    def side(i):
        n = 5 if W.low else 9
        for j in range(n):
            x = (j - (n - 1) / 2) * (.74 / n)
            if abs(x) < .20: W.box((x, .10, H - .030), (.05, .10, .035), blue, bevel=.012); W.box((x, .71, H - .030), (.05, .10, .035), blue, bevel=.012)
            else: W.box((x, .10, H - .030), (.05, .71, .035), blue, bevel=.012)
        W.box((0, .225, H - .020), (.44, .46, .020), M('panel', '#e9e6da', 2., wear=.6), bevel=.006); arrows(dark, H + .002, .13, .475)
        if W.low: return
        for x in (-1, 1):
            for y in (.255, .655): nail(x * .195, y, H + .001, .010, BRZ)
        if i % 2 == 0: W.box((-.10, .800, H - .01), (.09, .085, .03), IRN, bevel=.006); W.box((.10, .800, H - .01), (.09, .085, .03), IRN, bevel=.006); W.pipe([(-.10, .83, H + .03), (-.10, .80, H + .05), (.10, .80, H + .05), (.10, .83, H + .03)], .010, STEEL, 6)
        else: W.pipe([(-.10, .755, H - .005), (-.10, .775, H + .035), (.10, .775, H + .035), (.10, .755, H - .005)], .012, IRN, 6)
    sides(side); W.box((0, 2 * H - .02, 0), (.62, .026, .62), dark, bevel=.010); W.box((0, 2 * H + .004, 0), (.52, .012, .52), blue, bevel=.005); edges(dark, .095, .024, .020); corner(M('steel', '#9aa3ad', .9, wear=.5), .13, .032)
PNT = lambda c, wear=.55: M('panel', c, 2., wear=wear, dirt=.2)
def crate_b(w):
    red, dk = PNT('#e03a26'), PNT('#6e1a12'); W.box((0, .02, 0), (2 * H - .06, 2 * H - .03, 2 * H - .06), red, bevel=.02)
    def side(i):
        pic('hazard', 0, .215, .74, .20, out=H - .003); W.box((0, .105, H - .028), (.76, .22, .022), IRN, bevel=.004)
        for x in (-1, 1): W.box((x * .27, .36, H - .030), (.20, .46, .030), red, bevel=.012)
        W.box((0, .38, H - .030), (.27, .42, .034), M('panel', '#f2e6cf', 2., wear=.6), bevel=.010)
        # a flame on the plate
        plate([(0, .74), (-.035, .67), (-.09, .60), (-.095, .52), (-.06, .455), (0, .43), (.06, .455), (.095, .52), (.075, .585), (.045, .62), (.03, .68)], H + .009, 1, dk, 9); plate([(0, .59), (-.04, .535), (-.035, .48), (0, .46), (.035, .48), (.04, .53)], H + .011, 1, M('panel', '#f2b233', 2.), 9)
        if W.low: return
        for x in (-1, 1):
            for y in (.41, .77): nail(x * .115, y, H + .004, .010, IRN)
            for k in range(4): W.box((x * .27, .44 + k * .085, H - .004), (.13, .022, .012), dk, bevel=.003)
    sides(side); edges(dk, .085, .024, .018); corner(IRN, .15, .032); W.cyl((0, 2 * H, 0), .17, .035, IRN, 18); W.cyl((0, 2 * H + .03, 0), .125, .03, BRZ, 18)
    W.dome((0, 2 * H + .055, 0), .085, .075, M('plain', '#ff5a2a', 1., .85), 14, 5)
    for a in range(0, 360, 90 if not W.low else 180):
        with W.at(0, 0, 0, a): W.pipe([(.135, 2 * H + .03, 0), (.12, 2 * H + .12, 0), (0, 2 * H + .15, 0)], .009, IRN, 6)
        if not W.low:
            with W.at(0, 0, 0, a + 45): W.pipe([(.15, 2 * H + .02, 0), (.24, 2 * H + .05, .02), (.34, 2 * H + .02, 0), (.40, 2 * H + .01, 0)], .014, M('canvas', '#3a3128', .4), 6)
def crate_a(w):
    ol, dk, ye = PNT('#7f9163'), PNT('#414f35'), PNT('#f0b730'); W.box((0, .02, 0), (2 * H - .05, .64, 2 * H - .05), ol, bevel=.03); W.box((0, .675, 0), (2 * H - .01, .235, 2 * H - .01), ol.but(tint=ol.tint * .92), bevel=.04); W.box((0, .655, 0), (2 * H - .035, .03, 2 * H - .035), IRN, bevel=0)
    def side(i):
        W.box((0, .20, H - .034), (.60, .36, .026), ye, bevel=.010)
        for x in (-.17, 0, .17): W.box((x, .255, H - .012), (.075, .14, .020), dk, bevel=.008); W.lathe((x, .395, H - .012 + .010), [(.0375, 0), (.036, .02), (.026, .055), (.010, .080), (0, .084)], dk, 10)
        for x in (-1, 1):
            W.box((x * .24, .585, H - .015), (.085, .15, .035), IRN, bevel=.008); W.cyl((x * .24 - .035, .665, H + .012), .012, .07, STEEL, 8, R=rot(0, 0, -90))
            if not W.low: nail(x * .24, .610, H + .021, .012, BRZ); [nail(x * .27, y, H - .006, .010, IRN) for y in (.225, .535)]
        if i % 2 and not W.low: W.pipe([(-.12, .80, H), (-.12, .82, H + .045), (.12, .82, H + .045), (.12, .80, H)], .014, M('canvas', '#c9b07a', .4), 7)
    sides(side)
    for x in (-1, 1):
        for z in (-1, 1): W.box((x * (H - .02), 0, z * (H - .02)), (.09, .66, .09), dk, bevel=.016)
        W.box((x * .28, 2 * H - .004, 0), (.09, .022, 2 * H - .03), dk, bevel=.006)
    W.box((0, 0, 0), (2 * H + .02, .07, 2 * H + .02), dk, bevel=.016)
def crate_s(w):
    wh, te, rd = PNT('#eef3ea'), PNT('#2f9f8e'), PNT('#dc3a26'); W.box((0, .02, 0), (2 * H - .05, .70, 2 * H - .05), wh, bevel=.05); W.box((0, .715, 0), (2 * H + .012, .19, 2 * H + .012), te, bevel=.05); W.box((0, 0, 0), (2 * H + .012, .10, 2 * H + .012), te, bevel=.03)
    def side(i):
        # a tin of soup in a round window
        W.lathe((0, .41, H - .028), [(.235, 0), (.235, .022), (.215, .034), (.195, .034), (.185, .020)], STEEL, 12 if W.low else 26, R=rot(90)); W.lathe((0, .41, H - .028), [(.19, .012), (0, .012)], M('plain', '#ffe2a6', 1., .42), 18, R=rot(90))
        W.lathe((0, .285, H - .012), [(.088, 0), (.092, .010), (.088, .018), (.088, .235), (.092, .243), (.086, .252), (0, .252)], M('plain', '#d8402c', 1., .16), 14 if W.low else 22, a0=-90, a1=90); W.lathe((0, .345, H - .012), [(.0905, 0), (.0905, .10)], M('plain', '#fff2d8', 1., .24), 18, a0=-90, a1=90)
        for x in (-1, 1):
            W.box((x * .33, .64, H - .01), (.075, .15, .032), STEEL, bevel=.008); W.box((x * (H - .035), .10, H - .035), (.06, .615, .06), te, bevel=.018)
            if not W.low: [nail(x * .33, y, H - .018, .010, IRN) for y in (.16, .56)]
        if not W.low: W.box((0, .76, H + .004), (.26, .055, .02), M('panel', '#1f7467', 2.), bevel=.006)
    sides(side); W.pipe([(-.20, 2 * H, 0), (-.18, 2 * H + .055, 0), (.18, 2 * H + .055, 0), (.20, 2 * H, 0)], .020, IRN, 8); [W.box((x * .20, 2 * H - .006, 0), (.09, .016, .12), IRN, bevel=.004) for x in (-1, 1)]
def shutter(w, town=True):
    """the gate of the cable car: 9.2 wide, 4.5 high, middle of its foot at the origin; the same from both sides"""
    B, Hh = 9.2, 4.5; blue, deep, oc = M('panel', '#5f86ad', 2.6, wear=.45, dirt=.25), M('panel', '#2c4568', 2.4, wear=.6, dirt=.3), M('panel', '#d99a2e', 2.4, wear=.6)
    n = 14 if W.low else 27; h = (Hh - .42) / n; k = 3 if W.low else 5
    for f in (0, 180):
        with W.at(0, 0, 0, f):
            prof = []
            for i in range(n):
                y = .40 + i * h; t = np.linspace(0, math.pi, k + 1); prof += [(.055 + .045 * math.sin(a) ** .7, y + h * (.06 + .86 * j / k)) for j, a in enumerate(t)]
            for i in range(n):
                P = prof[i * (k + 1):(i + 1) * (k + 1)] + ([prof[(i + 1) * (k + 1)]] if i < n - 1 else []); row = n * .36 < i < n * .60; m = oc if row else blue; X = np.linspace(-B / 2, B / 2, 6)
                for a, b in zip(X, X[1:]):
                    for (o0, h0), (o1, h1) in zip(P, P[1:]):
                        d = V(0, -(o1 - o0), h1 - h0); W.quad((a, h0, o0), (b, h0, o0), (b, h1, o1), (a, h1, o1), m if h1 - h0 > h * .1 else deep, uv=[[a, h0], [b, h0], [b, h1], [a, h1]])
            # the foot: a beam with a rubber lip and stripes
            W.box((0, .05, .075), (B, .33, .10), deep, bevel=.02, skip='z'); W.box((0, 0, .07), (B, .06, .07), M('plain', '#191a1d', 1.), bevel=.01, skip='z')
            for i in range(8): pic('hazard', -B / 2 + .575 + i * 1.15, .215, 1.15, .22, out=.128)
            # two iron posts that stiffen it, the lock, handles
            for x in (-3.05, 0, 3.05):
                W.box((x, .36, .105), (.20, Hh - .36, .07), deep, bevel=.018, skip='z')
                if not W.low: [nail(x + s * .068, .52 + i * .36, .141, .016, IRN) for i in range(11) for s in (-1, 1)]
            for x in (-1.55, 1.55):
                W.box((x, .46, .12), (.36, .30, .05), IRN, bevel=.012, skip='z'); W.pipe([(x - .12, .56, .14), (x - .12, .56, .22), (x + .12, .56, .22), (x + .12, .56, .14)], .018, BRZ, 8)
            W.box((0, 1.02, .16), (.44, .52, .10), IRN, bevel=.03, skip='z'); W.cyl((0, 1.34, .26), .10, .03, BRZ, 18, R=rot(90)); W.box((0, 1.10, .27), (.05, .16, .05), BRZ, bevel=.01)
            if not town: continue
            # its name across it, posters
            pic('dance', 3.85, 1.62, .72, .96, out=.104); pic('lost', -3.80, 1.45, .60, .80, out=.104); pic('nopark', -2.25, 1.42, .60, .80, out=.104)
W.kind('shutter_', shutter, near=26); W.kind('shutter2_', lambda w: shutter(w, False), near=26); GEAR = {'shutter': W.kinds['shutter_'], 'shutter2': W.kinds['shutter2_']}
for n_, f_ in (('crate_w', crate_w), ('crate_m', crate_m), ('crate_b', crate_b), ('crate_a', crate_a), ('crate_s', crate_s)): W.kind(n_, f_, near=11); GEAR[n_] = W.kinds[n_]
def shopdoor(w):
    """the leaf of Hob's front door: hinge at 0 on the floor, 1.18 wide towards +x, front to +z, finished on both sides"""
    L, h, n, D = 1.18, 1.6, 6, M('paintwood', '#c95a40', 1.4, wear=.5); R = L / 2; q = np.random.RandomState(4)
    for i in range(n):
        u = (i + .5) * L / n; top = h + math.sqrt(max(0, R * R - (abs(u - R) + L / n * .35) ** 2)); W.box((u, .015, 0), (L / n - .010, top - .02, .055), D.but(tint=np.clip(D.tint * q.uniform(.88, 1.06), 0, 1)), bevel=.012)
    for s in (-1, 1):
        W.box((R, .10, s * .040), (L - .06, .16, .026), D, bevel=.01); W.box((R, .86, s * .040), (L - .06, .14, .026), D, bevel=.01)
        for y in (.38, 1.52): W.box((L * .40, y, s * .042), (L * .74, .065, .016), IRN, bevel=.006); W.lathe((L * .79, y + .033, s * .036), [(.05, 0), (.045, .012), (0, .016)], IRN, 10, R=rot(90 * s)); [W.dome((x, y + .033, s * .050), .015, .010, IRN, 6, 3) for x in (.08, .30, .55)] if s > 0 else None
        W.lathe((L * .87, 1.02, s * .028), [(.055, 0), (.05, .014), (.02, .024), (.018, .05), (.045, .062), (.05, .085), (.035, .105), (0, .11)], BRZ, 14, R=rot(90 * s)); W.box((L * .87, .88, s * .030), (.055, .09, .012), BRZ, bevel=.004)
    [W.cyl((0, y - .05, 0), .030, .17, IRN, 10) for y in (.36, 1.50)]
    W.box((.50, 1.16, -.040), (.20, .15, .012), BRZ, bevel=.004) if False else W.box((R, 1.12, .050), (.34, .045, .018), BRZ, bevel=.005)
W.kind('shopdoor', shopdoor, near=20); GEAR['shopdoor'] = W.kinds['shopdoor']
# ---- what hangs in the sky in the opening: a house pulled out of the ground, and the ship that pulls
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'letters.py')).read(), 'letters.py', 'exec'))
def inline(w, name, x=0, y=0, z=0, a=0, size=1., tint='#ffffff', R=None):
    """what W.put would scatter becomes part of the thing itself"""
    R0, t0 = w.stack[-1]; S = np.broadcast_to(np.asarray(size, float), 3); Q = R0 @ (yaw(a) if R is None else R); o = t0 + R0 @ V(x, y, z); c = rgb(tint) if isinstance(tint, str) else np.asarray(tint, float); L = w.kinds[name]['L']
    for p in L[-1 if w.low or name in ('sash', 'jar', 'bread') else 0]:
        n = (p['n'] / S) @ Q.T; w.P.append({**p, 'v': (p['v'] * S) @ Q.T + o, 'n': n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9), 'tint': p['tint'] * c, 'solid': False, 'show': True})
def whole(f):
    def g(w):
        keep = w.lights; w.put = lambda *a, **k: inline(w, *a, **k); w.show = True
        try: f(w)
        finally: del w.put; w.lights = keep
    return g
def torn(w, hx, hz, deep, seed=5):
    """the ground that came along: earth, stones, roots, pipes, a piece of cellar"""
    q = np.random.RandomState(seed); n, k = (28, 5) if w.low else (72, 14); a = np.linspace(0, 2 * math.pi, n + 1); vs, uv = [], []
    for j in range(k + 1):
        t = j / k; r = (1 - t ** 1.7) ** .62 * (1 + .10 * math.sin(t * 9))
        for i, u in enumerate(a):
            e = u % (2 * math.pi); m_ = 1 / max(abs(math.cos(e)) ** 5 + abs(math.sin(e)) ** 5, 1e-6) ** .2; b = 1 + .10 * math.sin(e * 3 + j) + .07 * math.sin(e * 7 + j * 2.3) + .045 * math.sin(e * 17 + j * 4.1); vs.append((math.cos(e) * hx * m_ * r * b, -.12 - deep * t * (1 + .12 * math.sin(e * 4 + 1) + .07 * math.sin(e * 11)), math.sin(e) * hz * m_ * r * b)); uv.append((e * hx, -deep * t * 1.4))
    v = np.array(vs); T = np.array([t_ for j in range(k) for i in range(n) for o in (j * (n + 1) + i,) for t_ in ([o, o + 1, o + n + 2], [o, o + n + 2, o + n + 1])]); f = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]]); N = np.zeros_like(v); [np.add.at(N, T[:, c], f) for c in range(3)]; N[::n + 1] = N[n::n + 1] = N[::n + 1] + N[n::n + 1]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; N *= np.sign((N * (v - [0, 0, 0])).sum(1, keepdims=True)).mean() if False else 1; w.mesh(v, T, uv, M('soil', '#a5805c', 2.6), n=N, tint=np.clip(rgb('#c49a70')[None] * (1 - .35 * np.clip(-v[:, 1:2] / deep, 0, 1)), 0, 1))
    if w.low: return
    for i in range(46): u, t = q.uniform(0, 6.28), q.uniform(.03, .8); r = (1 - t ** 1.7) ** .62; s = q.uniform(.12, .46); w.blob((math.cos(u) * hx * r * 1.02, -.15 - deep * t, math.sin(u) * hz * r * 1.02), (s * 1.2, s * .8, s), M('ashlar' if i % 4 == 0 else 'rock', q.choice(['#cdbb9c', '#a8947a', '#8f8070']), 2.4), i, .3, 1.7, 9)
    for i in range(40):
        u, t = q.uniform(0, 6.28), q.uniform(.0, .92); r = (1 - t ** 1.7) ** .62; o = V(math.cos(u) * hx * r * .98, -.1 - deep * t, math.sin(u) * hz * r * .98); d = V(math.cos(u) * .5, -1, math.sin(u) * .5); L = q.uniform(.5, 2.0); c = q.normal(0, .22, (3, 3)); w.pipe([tuple(o), tuple(o + d * L * .35 + c[0] * L), tuple(o + d * L * .7 + c[1] * L), tuple(o + d * L + c[2] * L)], [.055 * L ** .5, .036 * L ** .5, .022 * L ** .5, .006], M('bark', '#a07c58', .8), 6)
    for x, z, r, L, m in ((1.6, .8, .16, 1.5, M('rusty', '#8f7a68', 1.2)), (-1.9, -.4, .12, 1.9, M('corrugated', '#6f8f86', 1.2)), (.3, -1.5, .20, 1.2, M('plaster', '#b5633f', 1.4)), (-.6, 1.6, .06, 2.4, BRZ)):
        y = -deep * .62; w.lathe((x, y - L, z), [(r * .8, 0), (r, 0), (r, L), (r * 1.25, L), (r * 1.25, L + .1)], m, 14, R=rot(q.uniform(-14, 14), 0, q.uniform(-14, 14))); w.lathe((x, y - L * .5, z), [(r * 1.0, 0), (r * 1.22, .01), (r * 1.22, .14), (r, .15)], m, 14)
    with w.at(hx * .30, -1.75, hz * .84, 8):       # a corner of the cellar, shelf and jars still in it
        br = M('brick', '#b98d70', 1.7, dirt=.3); [w.box((-.9 + .30 * i + (.15 if j % 2 else 0), .16 * j, -.05), (.285, .148, .34), br.but(tint=np.clip(br.tint * q.uniform(.75, 1.1), 0, 1)), bevel=.016) for j in range(9) for i in range(7) if not (j < 2 and i in (0, 1, 6)) and not (j == 2 and i == 0) and not (j < 1)]; board((0, .74, .24), (1.3, .04, .26), OAK, 1); [w.put('jar', -.5 + i * .24, .78, .24, i * 50, 1.2, q.choice(['#d8a066', '#8fb08a', '#c9503f'])) for i in range(4)]
    for i in range(26): u = i / 26 * 6.283 + q.uniform(-.1, .1); m_ = 1 / max(abs(math.cos(u)) ** 5 + abs(math.sin(u)) ** 5, 1e-6) ** .2; s = q.uniform(.5, .95); w.box((math.cos(u) * hx * m_ * .97, -.16 + q.uniform(-.03, .04), math.sin(u) * hz * m_ * .97), (s, .15, s * .8), STONE.but(tint=np.clip(STONE.tint * q.uniform(.7, 1.), 0, 1)), R=rot(q.uniform(-9, 9), q.uniform(0, 90), q.uniform(-9, 9)), bevel=.03)
    for i in range(16): u = q.uniform(0, 6.28); card('ivy', (math.cos(u) * hx * 1.04, -.1, math.sin(u) * hz * 1.04), (math.cos(u) * .1, -1, math.sin(u) * .1), (-math.sin(u), 0, math.cos(u)), q.uniform(.7, 1.6), q.uniform(.5, .9), (math.cos(u), .4, math.sin(u)), .3, (1, 1, .8), .8, .08)
def skyhouse(w):
    """8 by 7.2 m, two floors under a dome, floor at 0"""
    w.stack.append((np.eye(3), np.zeros(3)))
    try:
        house2(0, 0, 0, 0, 7.7, 6.9, 6., '#f1dcae', 'dome', TILE, 'door', 6, True, .5, '#3f8f94', .15); torn(w, 4.35, 3.95, 3.1)
        if not w.low:
            with w.at(0, 0, -3.45, 180): vine(-2.2, .1, 5.2, 2.0, 'bougain', 4, 1.2)
            with w.at(3.85, 0, 0, 90):       # washing that nobody took in
                w.pipe([(-2.9, 4.0, .75), (-1, 3.86, .8), (1, 3.86, .8), (2.9, 4.0, .75)], .012, IRN, 4); [w.pipe([(s * 2.9, 4.0, 0), (s * 2.9, 4.0, .78)], .025, IRN, 6) for s in (-1, 1)]
                for i, (x, c, l) in enumerate(((-2.1, '#efe6d2', .95), (-1.2, '#c9482f', .6), (-.4, '#e8d9b0', .8), (.5, '#3f7f8f', .7), (1.4, '#efe6d2', 1.0), (2.2, '#d9a02c', .55))):
                    X = np.linspace(-.36, .36, 7); f = lambda a, y: .80 + .07 * math.sin(a * 9 + i) + (.10 * y if y else 0); P = [(x + a, 3.88 - y * l, f(a, y)) for y in (0, .5, 1) for a in X]; T_ = [t for r_ in (0, 1) for j in range(6) for o in (r_ * 7 + j,) for t in ([o, o + 7, o + 8], [o, o + 8, o + 1])]; mm = M('canvas', c, .8); w.mesh(P, T_, [(p[0], p[1]) for p in P], mm, n=np.tile(V(0, .1, 1), (21, 1))); w.mesh(np.array(P) - V(0, 0, .01), np.array(T_)[:, ::-1], [(p[0], p[1]) for p in P], mm, n=np.tile(V(0, .1, -1), (21, 1)))
    finally: w.stack.pop()
def ship(w):
    """Stowe's ship: 18 m wide, 44 long (bow at +z), mostly seen from below"""
    q = np.random.RandomState(12); B, BD, CR, OR, ST, DK = M('panel', '#3f69ad', 3.6, wear=.35, dirt=.25), M('panel', '#254a92', 3.2, wear=.4, dirt=.35), M('panel', '#efe4cc', 3., wear=.35, dirt=.2), M('panel', '#ef8a34', 2.4, wear=.5, dirt=.2), M('steel', '#a9b0b6', 2.), M('panel', '#33373d', 2.2, wear=.5, dirt=.3); GL = M('plain', '#a9f0ff', 1, .9)
    # the hull: ribs from stern to bow, flat below, round at the shoulders
    Z = [-22, -21, -14, 0, 12, 18, 21, 22.2]; WD = [7.6, 8.6, 9, 9, 8.8, 7.4, 5.0, 3.4]; LO = [-2.4, -3.0, -3.2, -3.2, -3.1, -2.6, -1.8, -1.0]; HI = [2.4, 3.0, 3.2, 3.2, 3.1, 2.8, 2.2, 1.6]
    ring_ = lambda i: [(WD[i] * a, (LO[i] if b < 0 else HI[i]) * abs(b), Z[i]) for a, b in ((-.72, -1), (.72, -1), (.93, -.72), (1, -.25), (1, .35), (.90, .84), (.70, 1), (-.70, 1), (-.90, .84), (-1, .35), (-1, -.25), (-.93, -.72))]
    R_ = [ring_(i) for i in range(len(Z))]
    for r0, r1 in zip(R_, R_[1:]):
        for j in range(12): a, b, c, d = V(*r0[j]), V(*r0[(j + 1) % 12]), V(*r1[(j + 1) % 12]), V(*r1[j]); w.quad(a, b, c, d, BD if j in (0,) else CR if j in (3, 9) else B)
    for r_, sg in ((R_[0], 1), (R_[-1], -1)): c = np.mean(r_, 0); [w.mesh([c, r_[(j + 1) % 12], r_[j]] if sg > 0 else [c, r_[j], r_[(j + 1) % 12]], [[0, 1, 2]], [(0, 0), (1, 0), (0, 1)], BD) for j in range(12)]
    w.box((0, 3.1, -14), (11.4, 2.4, 11.4), CR, bevel=.5); w.box((0, 5.4, -14), (9.6, .5, 9.4), B, bevel=.15); [w.quad((-4.6 + i * 1.55, 3.95, -8.26), (-3.25 + i * 1.55, 3.95, -8.26), (-3.25 + i * 1.55, 4.95, -8.26), (-4.6 + i * 1.55, 4.95, -8.26), M('plain', '#ffd58a', 1, .7)) for i in range(6)]
    w.box((0, -4.0, 2), (11.6, .95, 31), DK, bevel=.22)      # the keel box
    for s in (-1, 0, 1): w.lathe((s * 5.2, -.6, -21.6), [(1.5, 0), (1.9, .3), (2.0, 1.4), (1.7, 1.7), (2.2, 2.0), (2.35, 3.2), (2.1, 3.25), (1.6, 2.4)], DK, 14 if w.low else 30, R=rot(-90)); w.lathe((s * 5.2, -.6, -23.9), [(1.75, 0), (0, .12)], M('plain', '#7fe9ff', 1, .8), 14 if w.low else 26, R=rot(-90))
    for x in (-3, 3):
        for z in (-8, 4, 14): w.lathe((x, -3.95, z), [(1.0, 0), (1.25, .12), (1.6, .80), (1.6, .95), (1.42, .95), (1.2, .5)], ST, 12 if w.low else 28, R=rot(180)); w.lathe((x, -4.5, z), [(1.22, 0), (0, .06)], GL, 12 if w.low else 24, R=rot(180))
    if w.low: return
    below = lambda x, z, sx, sz, m, h=.14, y=-3.2, b=.03: w.box((x, y - h, z), (sx, h + .05, sz), m, bevel=b)
    for z in np.arange(-19, 17, 2.6):         # plates, each a little prouder or paler than the next
        for x in (-6.0, 6.0):
            if abs(z) > 18: continue
            t = BD.tint * q.uniform(.78, 1.18); below(x, z, .72 * 0 + 1.1 + q.uniform(0, .5), 2.4, BD.but(tint=np.clip(t, 0, 1)), q.uniform(.04, .16))
    for i in range(16): z = -12.5 + i * 1.92; [w.box((x, -4.12, z), (q.uniform(1.0, 2.4), .16, q.uniform(.9, 1.6)), M('panel', q.choice(['#454a52', '#2b2e34', '#5a5146', '#3a3f47']), 1.8, wear=.6, dirt=.3), bevel=.03) for x in (-4.4, 0, 4.4) if not any(abs(x - a) < 2.1 and abs(z - b) < 2. for a in (-3, 3) for b in (-8, 4, 14)) or x == 0]
    for z0 in (-3.0, 9.0):                    # loading hatches with striped edges, slats in the vents
        w.box((0, -4.16, z0), (3.0, .16, 4.4), OR, bevel=.05); w.box((0, -4.20, z0), (2.5, .1, 3.9), DK, bevel=.03); [w.box((0, -4.26, z0 - 1.7 + i * .38), (2.4, .08, .14), ST, bevel=.01) for i in range(10)]
        for s in (-1, 1): [w.at(s * 1.38, -4.17, z0 - 1.65 + i * 1.1, R=yaw(90) @ rot(90)).__enter__() and (pic('hazard', 0, 0, 1.1, .20, z=.002), w.stack.pop()) for i in range(4)]
    for z in (-15.5, 17.0): w.box((0, -3.3, z), (7.2, .3, 1.8), DK, bevel=.05); [w.box((-3.2 + i * .46, -3.42, z), (.10, .2, 1.6), ST, bevel=.01, R=rot(0, 0, 25)) for i in range(15)]
    for s in (-1, 1):                         # pipes along the shoulders, lamps, ladders, letters, the containers
        for k, (r, m) in enumerate(((.20, M('rusty', '#b98a5a', 1.4)), (.13, ST), (.10, OR))): w.pipe([(s * (7.0 + k * .42), -2.95 + k * .16, -18), (s * (7.0 + k * .42), -2.95 + k * .16, 4 + k * 3), (s * (6.4 + k * .3), -3.2, 6 + k * 3), (s * 5.6, -3.7, 7 + k * 3)], r, m, 10)
        for z in np.arange(-17, 17, 3.4): w.lathe((s * 8.62, -2.2, z), [(.20, 0), (.22, .08), (.16, .10)], ST, 12, R=rot(0, 0, s * 135) if s > 0 else rot(0, 0, -135)); w.lathe((s * 8.70, -2.28, z), [(.15, 0), (0, .06)], M('plain', '#ff7a4a' if s < 0 else '#8effa8', 1, .95), 10, R=rot(0, 0, s * -135))
        for z in np.arange(-18, 17, 5.8): w.box((s * 9.02, -.8, z), (.16, 2.6, .34), BD, bevel=.04)
        text2('STOWE', (s * 9.12, .15, 2), 2.0, M('paintwood', '#fff4dc', 3., wear=.3), 90 * s); text2('WE MOVE HOMES', (s * 9.12, -1.02, 2), .62, M('paintwood', '#ffd98a', 3.), 90 * s) if True else None
        [stain_ for stain_ in ()]; [pic(['drip1', 'drip2'][i % 2], 0, 0, 0.01, 0.01) for i in range(0)]
        for i, (z, y, c) in enumerate(((-3, 3.2, '#d94a35'), (3.4, 3.2, '#4f9f94'), (9.8, 3.2, '#ef8a3a'), (.2, 5.7, '#3b6fd6'), (6.6, 5.7, '#d9b04a'))): container2(s * 4.2, y, z, 90, c, 6., 2.5)
        for z in (-3, .2, 3.4, 6.6, 9.8): w.pipe([(s * 7.0, 3.1, z), (s * 5.6, 5.7 if z in (-3, 9.8) else 8.25, z), (s * 2.8, 5.75 if z in (-3, 9.8) else 8.28, z), (0, 3.2, z)], .06, M('canvas', '#e08a34', .6), 6)
    text2('STOWE', (0, 0, 0), .01, B) if False else None
    with w.at(0, -4.18, -11.6, R=yaw(180) @ rot(90)): text2('STOWE', (0, 0, 0), 2.2, M('paintwood', '#fff4dc', 3., wear=.3), 0, .03)
    for i in range(3): w.pipe([(-1.5 + i * 1.5, 5.8, -16 + i), (-1.5 + i * 1.5, 8.6 + i * .7, -16 + i)], [.07, .02], ST, 6)
    w.dome((3, 5.9, -16.4), 1.0, .7, CR, 20, 6); w.lathe((-3, 5.9, -12), [(.5, 0), (.5, 1.2), (.7, 1.3), (.7, 1.6), (.4, 1.6)], DK, 16)
W.kind('skyhouse', whole(skyhouse), near=85); W.kind('ship', whole(ship), near=230); GEAR['skyhouse'], GEAR['ship'] = W.kinds['skyhouse'], W.kinds['ship']
# ---- the shop machine: old enamel, chrome, a knitted cosy on its head
pi = math.pi
def _shop(w):
    q = np.random.RandomState(21); EN, DE, CR, CH, DK = M('plain', '#d67a90', 1.6, wet=.45, dirt=.20), M('plain', '#8a4a5e', 1.4, wet=.3, dirt=.35), M('plain', '#efe2c6', 1.6, wet=.35, dirt=.22), M('steel', '#dfe2e4', 1., dirt=.05), M('plain', '#14181a', 1); LO = w.low; H0, H1, X, Z = 2.12, 2.52, .85, .47
    # the body: a slab with round shoulders, seen from the front
    a = np.linspace(0, pi / 2, 4 if LO else 9); R = H1 - H0; O = [(X, .16), (X, H0)] + [(X - R + math.cos(t) * R, H0 + math.sin(t) * R) for t in a[1:]] + [(-X + R - math.cos(t) * R, H0 + math.sin(t) * R) for t in a[::-1]] + [(-X, .16)]; c = [(0, 1.2, Z)] + [(x, y, Z) for x, y in O]
    w.mesh(c, [[0, i, i % len(O) + 1] for i in range(1, len(O) + 1)], [(p[0], p[1]) for p in c], EN, n=np.tile(V(0, 0, 1), (len(c), 1))); b = [(x, y, -Z) for x, y, _ in c]; w.mesh(b, [[0, i % len(O) + 1, i] for i in range(1, len(O) + 1)], [(p[0], p[1]) for p in b], DE, n=np.tile(V(0, 0, -1), (len(b), 1)))
    for (x0, y0), (x1, y1) in zip(O, O[1:]):
        n = lambda x, y: V(1, 0, 0) * np.sign(x) if y <= H0 + 1e-6 else (lambda v: v / np.linalg.norm(v))(V(x - np.sign(x) * (X - R), y - H0, 0)) if abs(x) > X - R + 1e-6 else V(0, 1, 0)
        L = math.hypot(x1 - x0, y1 - y0); w.mesh([(x0, y0, Z), (x0, y0, -Z), (x1, y1, -Z), (x1, y1, Z)], [[0, 1, 2], [0, 2, 3]], [(0, y0), (2 * Z, y0), (2 * Z, y0 + L), (0, y0 + L)], EN, n=np.array([n(x0, y0), n(x0, y0), n(x1, y1), n(x1, y1)]))
    [w.pipe([(x * 1.004, y * 1.002, z) for x, y in O], .026, CH, 5 if LO else 9) for z in (Z, -Z)]
    w.box((0, .05, 0), (1.80, .13, 1.06), DE, bevel=.03); [w.lathe((x, 0, z), [(.09, 0), (.09, .04), (.05, .06)], DK, 8 if LO else 14) for x in (-.72, .72) for z in (-.38, .38)]
    # the lower front: cream, ribbed, with chrome lines
    w.box((0, .24, Z + .02), (1.56, .80, .05), CR, bevel=.02); [w.box((0, y, Z + .05), (1.60, .028, .03), CH, bevel=.008) for y in (.22, 1.03, 1.245)]
    # the picture tube: a deep chrome frame, rounded, bolts at its corners
    F = [(math.copysign(.60, sx) + math.cos(t) * .10, 1.72 + math.copysign(.39, sy) + math.sin(t) * .10) for sx, sy, t0 in ((1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 1.5 * pi)) for t in np.linspace(t0, t0 + pi / 2, 3 if LO else 6)]; w.pipe([(x, y, Z + .07) for x, y in F + F[:1]], .052, CH, 6 if LO else 12, ends=False); w.box((0, 1.30, Z + .03), (1.30, .84, .07), DK, bevel=.02)
    if not LO:
        [w.lathe((x, 1.72 + y, Z + .115), [(.024, 0), (.020, .010), (0, .012)], M('steel', '#8f969a', .6), 8, R=rot(90)) for x in (-.665, .665) for y in (-.455, .455)]
        for x0, y0, x1, y1 in ((-.42, 1.98, -.20, 1.84), (-.38, 1.99, -.26, 1.91), (.30, 1.50, .47, 1.42), (.34, 1.47, .44, 1.425), (.10, 2.03, .16, 1.93)): w.mesh([(x0, y0, Z + .112), (x1, y1, Z + .112), (x1 + .004, y1 + .004, Z + .112), (x0 + .004, y0 + .004, Z + .112)], [[0, 1, 2], [0, 2, 3]], [(0, 0)] * 4, M('plain', '#bfe8e4', 1, .18), n=np.tile(V(0, 0, 1), (4, 1)))
    # buttons with chrome rims, the coin slot, the crank
    for i in range(6):
        x, y = .34 + (i % 3) * .15, .92 - (i // 3) * .15; w.lathe((x, y, Z + .045), [(.062, 0), (.062, .014), (.048, .022)], CH, 8 if LO else 18, R=rot(90)); w.lathe((x, y, Z + .06), [(.046, 0), (.044, .018), (.03, .026), (0, .028)], M('plain', ['#f4b52a', '#35a59a', '#f6f3ea'][i % 3], 1, .42), 8 if LO else 16, R=rot(90))
    w.box((-.44, .74, Z + .05), (.34, .24, .03), CH, bevel=.012); w.box((-.44, .90, Z + .075), (.15, .018, .012), DK, bevel=0); w.lathe((-.52, .80, Z + .08), [(.03, 0), (.028, .02), (0, .024)], CH, 8 if LO else 14, R=rot(90)); w.box((-.37, .775, Z + .075), (.07, .055, .012), DK, bevel=.004)
    w.lathe((X, 1.05, .10), [(.11, 0), (.11, .02), (.06, .05), (.05, .10), (0, .10)], CH, 8 if LO else 18, R=rot(0, 0, -90)); w.pipe([(X + .07, 1.05, .10), (X + .10, 1.22, .16), (X + .12, 1.42, .22)], .020, CH, 5 if LO else 9); w.lathe((X + .12, 1.40, .22), [(0, 0), (.05, .02), (.062, .06), (.05, .10), (0, .12)], M('plain', '#c9304a', 1), 8 if LO else 16)
    w.box((0, .34, Z + .03), (1.10, .34, .05), DK, bevel=.02); w.pipe([(-.56, .33, Z + .06), (.56, .33, Z + .06), (.56, .69, Z + .06), (-.56, .69, Z + .06), (-.56, .33, Z + .06)], .018, CH, 4 if LO else 7)
    # the sign: a lit box with lamps round it, lace below
    SG = M('plain', '#fff0d2', 1, .34); w.box((0, 2.30, .50), (1.52, .42, .16), CH, bevel=.05); w.box((0, 2.345, .575), (1.36, .33, .03), SG, bevel=.012); text2("NAN'S", (0, 2.51, .592), .27, M('plain', '#e0304f', 1, .50), 0, .014)
    for i in range(10 if LO else 26):
        n_ = 10 if LO else 26; u = i / n_ * 3.74; x, y = (-.72 + u, 2.325) if u < 1.44 else (.72, 2.325 + u - 1.44) if u < 1.80 else (.72 - (u - 1.80), 2.695) if u < 3.24 else (-.72, 2.695 - (u - 3.24)); w.lathe((x, y, .585), [(.022, 0), (.024, .012), (.014, .028), (0, .032)], M('plain', '#ffd98a', 1, .85), 5 if LO else 8, R=rot(90))
    if not LO:
        LC = M('canvas', '#f2e8d6', .3)
        for i in range(13): x = -.72 + i * .12; t = np.linspace(pi, 2 * pi, 7); vs = [(x, 2.285, .575)] + [(x + math.cos(k) * .062, 2.285 + math.sin(k) * .075, .578) for k in t]; w.mesh(vs, [[0, k, k + 1] for k in range(1, 7)], [(p[0], p[1]) for p in vs], LC, n=np.tile(V(0, 0, 1), (8, 1)))
    # the cosy: ribs of thick wool in three colours, a ball on top
    n = 20 if LO else 96; rows = 5 if LO else 12; A = np.linspace(0, 2 * pi, n + 1); cols = ['#d9607c', '#f0e4cc', '#3f9f98', '#f0e4cc']; G_ = lambda v, u: (lambda r: V(math.sin(u) * .74 * r, 2.50 + .40 * v ** 1.0 + .0, math.cos(u) * .40 * r - .02))((1 - v ** 2.4) ** .5 * (1 + .035 * abs(math.sin(u * 12))) + .02)
    for k in range(rows):
        v0, v1 = k / rows, (k + 1) / rows; vs = [G_(min(v, .995), u) * 1. for v in (v0, (v0 + v1) / 2, v1) for u in A]; [vs.__setitem__(n + 1 + i, vs[n + 1 + i] * V(1.02, 1., 1.03) + V(0, .008, 0)) for i in range(n + 1)]; T = [t for j in (0, 1) for i in range(n) for o in (j * (n + 1) + i,) for t in ([o, o + 1, o + n + 2], [o, o + n + 2, o + n + 1])]; vv = np.array(vs); N_ = np.zeros_like(vv); f = np.cross(vv[np.array(T)[:, 1]] - vv[np.array(T)[:, 0]], vv[np.array(T)[:, 2]] - vv[np.array(T)[:, 0]]); [np.add.at(N_, np.array(T)[:, e], f) for e in range(3)]; N_ /= np.linalg.norm(N_, axis=1, keepdims=True) + 1e-9; w.mesh(vv, T, [(math.fmod(i, n + 1) / n * 3.6, vv[i][1]) for i in range(len(vv))], M('cloth', cols[(k // 2) % 4], .16), n=N_)
    [w.blob((q.normal(0, .035), 2.96 + q.normal(0, .03), -.02 + q.normal(0, .035)), (.085, .085, .085), M('cloth', '#f0e4cc', .2), i, .35, 6., 6 if LO else 9) for i in range(2 if LO else 9)]
    if LO: return
    _sidechips(w, X)
    # what years have left: stickers, vents, a plug, scratches down to the metal
    for s, k, x, y, W_, H_, t in ((1, 'regatta', -.12, 1.50, .30, .40, 5), (1, 'dance', -.24, .92, .26, .36, -7), (-1, 'lost', .05, 1.42, .30, .40, -4), (-1, 'cable', -.10, .95, .44, .11, 8)):
        with w.at(s * X, y, x, s * 90), w.at(0, 0, 0, R=rot(0, 0, t)): pic(k, 0, 0, W_, H_, z=.006)
    with w.at(-.66, .52, Z + .048, R=rot(0, 0, 9)): pic('hazard', 0, 0, .20, .05, z=.004)
    for x, y, r, c_, t in ((.66, .52, .065, '#f4b52a', 0), (-.68, .40, .05, '#3f9f98', 0)): w.lathe((x, y, Z + .046), [(r, 0), (r, .003), (0, .003)], M('plain', c_, 1), 16, R=rot(90)); w.lathe((x, y, Z + .050), [(r * .45, 0), (0, .001)], M('plain', '#fff6e2', 1), 12, R=rot(90))
    for s in (-1, 1): [w.box((s * (X + .002), .42 + i * .055, -.18), (.012, .022, .34), DK, bevel=0) for i in range(7)]
    w.box((.2, .30, -Z - .04), (.30, .24, .08), M('steel', '#8f969a', .8), bevel=.02); w.pipe([(.2, .34, -Z - .06), (.24, .10, -Z - .16), (.50, .02, -Z - .12), (.80, .02, -Z - .02)], .018, DK, 6)
    for i in range(80):         # chips along the edges
        s = q.choice([-1, 1]); y = q.uniform(.2, 2.1); r = q.uniform(.006, .022) * (1 + (i % 9 == 0)); k = 6; tt = np.linspace(0, 6.28, k + 1)[:-1]; vs = [(s * (X - .03 - q.uniform(0, .05)) + math.cos(e) * r, y + math.sin(e) * r * q.uniform(.7, 1.8), Z + .0025) for e in tt]; w.mesh(vs, [[0, e, e + 1] for e in range(1, k - 1)], [(0, 0)] * k, M('rusty', '#6b4a3a', .8), n=np.tile(V(0, 0, 1), (k, 1)))
def _sidechips(w, X):
    q = np.random.RandomState(5)
    for i in range(70):
        s = q.choice([-1, 1]); e_ = q.choice([-1, 1]); z, y, r = e_ * (.44 - abs(q.normal(0, .03))), q.uniform(.17, 2.1) ** 1. if q.rand() < .7 else q.uniform(.17, .34), q.uniform(.006, .024); k = 6; t = np.linspace(0, 6.28, 7)[:-1]; vs = [(s * (X + .0025), y + math.sin(a) * r * q.uniform(.7, 1.8), z + math.cos(a) * r) for a in t]; T = [[0, a, a + 1] for a in range(1, 5)]; w.mesh(vs, np.array(T)[:, ::-1] if s > 0 else T, [(0, 0)] * 6, M('rusty', '#6b4a3a', .8), n=np.tile(V(s, 0, 0), (6, 1)))
def _flap(w):
    """hinge at its upper edge"""
    CH = M('steel', '#cfd3d5', .9, wear=.4, dirt=.2); w.box((0, -.30, .0), (1.02, .29, .022), CH, bevel=.008); w.box((0, -.05, .02), (.40, .022, .03), CH, bevel=.008); text2('PUSH', (0, -.17, .012), .085, M('plain', '#3a4042', 1), 0, .004) if not w.low else None
W.kind('nanshop', whole(_shop), near=26); W.kind('nanflap', whole(_flap), near=20); GEAR['nanshop'], GEAR['nanflap'] = W.kinds['nanshop'], W.kinds['nanflap']
# ---- what stands in the way on the rails. The rail's top runs through 0 along z; both look the same from either side
YEL, BLK = M('panel', '#f6b21c', 1.2, wear=.35, dirt=.15), M('plain', '#17181a', 1)
def _grip(w):
    """a trolley that holds on to the rail: wheels above, jaws below"""
    LO = w.low; ST = M('steel', '#8f979b', .7, dirt=.2)
    for z in (-.30, .30): w.lathe((-.07, .10, z), [(.13, 0), (.13, .03), (.085, .045), (.085, .095), (.13, .11), (.13, .14)], ST, 10 if LO else 20, R=rot(0, 0, -90)); w.lathe((-.12, .10, z), [(.04, 0), (.04, .24), (0, .25)], BLK, 8, R=rot(0, 0, -90))
    for s_ in (-1, 1): w.box((s_ * .17, -.30, 0), (.06, .52, .84), YEL, bevel=.02); w.box((s_ * .12, -.32, 0), (.10, .10, .60), ST, bevel=.02)
    if not LO: [w.lathe((s_ * .20, y, z), [(.028, 0), (.026, .02), (0, .026)], ST, 6, R=rot(0, 0, -90 * s_)) for s_ in (-1, 1) for y in (-.18, .10) for z in (-.34, 0, .34)]
def _bars(w, X, Y0, Y1, z, n=6):
    """yellow and black slanting stripes, on both faces"""
    H = Y1 - Y0; W_ = 2 * X; k = W_ / n
    for s_ in (-1, 1):
        for i in range(-2, n + 1, 2):
            P = [(-X + i * k, Y0), (-X + (i + 1) * k, Y0), (-X + (i + 1) * k + H, Y1), (-X + i * k + H, Y1)]; P = [(x, y) for x, y in (lambda g: list(g.exterior.coords)[:-1] if g.geom_type == 'Polygon' and g.area > 1e-4 else [])(sg_.Polygon(P).intersection(sg_.box(-X, Y0, X, Y1)))]
            if len(P) < 3: continue
            a = sum(P[j][0] * P[(j + 1) % len(P)][1] - P[(j + 1) % len(P)][0] * P[j][1] for j in range(len(P))); P = P if a * s_ > 0 else P[::-1]; w.mesh([(x, y, s_ * z) for x, y in P], [[0, j, j + 1] for j in range(1, len(P) - 1)], P, BLK, n=np.tile(V(0, 0, s_), (len(P), 1)))
def _railzap(w):
    """a live clamp: striped shield, two coils with a spark between them, red lamps"""
    LO = w.low; _grip(w); w.box((0, .14, 0), (1.80, .38, .20), YEL, bevel=.03); _bars(w, .88, .16, .50, .1025, 10); CO = M('steel', '#c98146', .5, dirt=.1); IN = M('plain', '#e9e2d2', 1, wet=.4); RED = M('plain', '#ff2a18', 1, 1.)
    for s_ in (-1, 1):
        w.lathe((s_ * .33, .50, 0), [(.085, 0), (.085, .03), (.05, .04), (.075, .07), (.05, .10), (.075, .13), (.05, .16), (.075, .19), (.045, .22)], IN, 10 if LO else 18); w.lathe((s_ * .33, .72, 0), [(.03, 0), (.03, .05), (.075, .09), (.085, .14), (.06, .20), (0, .22)], CO, 10 if LO else 18)
        w.lathe((s_ * 1.04, .22, 0), [(.0, 0), (.13, .0), (.13, .04), (.105, .05)], BLK, 10 if LO else 18); w.lathe((s_ * 1.04, .27, 0), [(.105, 0), (.105, .15), (.075, .21), (0, .235)], RED, 10 if LO else 18); w.box((s_ * .96, .21, 0), (.22, .05, .12), YEL, bevel=.01)
        w.pipe([(s_ * .20, .02, .15), (s_ * .40, -.16, .20), (s_ * .42, .16, .13)], .022, M('plain', '#b8281c', 1), 5 if LO else 8)
    for z in (-1, 1): w.lathe((0, .33, z * .115), [(.10, 0), (.10, .02), (.085, .03)], BLK, 12 if LO else 22, R=rot(90 if z > 0 else -90)); w.lathe((0, .33, z * .125), [(.085, 0), (.06, .03), (0, .04)], RED, 12 if LO else 22, R=rot(90 if z > 0 else -90))
def _railsaw(w):
    """what carries the saw: an arm to one side, a motor, a guard, red lamps"""
    LO = w.low; _grip(w); RED = M('plain', '#ff2a18', 1, 1.); ST = M('steel', '#8f979b', .7, dirt=.2)
    for z in (-1, 1): w.pipe([(-.19, -.10, z * .20), (-.52, .06, z * .20), (-.66, .36, z * .14), (-.54, .46, z * .10)], .045, YEL, 6 if LO else 10)
    w.lathe((0, .50, -.30), [(.0, 0), (.15, 0), (.17, .03), (.17, .20), (.13, .23)], M('panel', '#c8301f', .9, wear=.4, dirt=.2), 12 if LO else 24, R=rot(90)); [w.box((math.sin(a) * .172, .50 + math.cos(a) * .172 - .008, -.19), (.02, .016, .16), BLK, bevel=0) for a in np.linspace(0, 6.28, 13)[:-1]] if not LO else None
    t = np.linspace(-1.9, 1.9, 9 if LO else 21); w.pipe([(math.sin(a) * .61, .50 + math.cos(a) * .61, 0) for a in t], .040, YEL, 6 if LO else 10); [w.pipe([(math.sin(a) * .61, .50 + math.cos(a) * .61, 0) for a in np.linspace(b, b + .22, 4)], .043, BLK, 6 if LO else 10) for b in np.arange(-1.8, 1.7, .5)]
    for s_ in (-1, 1): w.pipe([(s_ * .58, .30, 0), (s_ * .38, .08, -.14), (s_ * .17, 0, -.16)], .035, YEL, 6 if LO else 9); w.box((s_ * .74, .20, -.05), (.62, .16, .07), YEL, bevel=.02); [w.box((s_ * (.52 + k * .18), .20, -.05), (.08, .162, .074), BLK, bevel=0) for k in range(3)]; w.lathe((s_ * 1.04, .22, -.05), [(0, 0), (.13, 0), (.13, .05), (.105, .06), (.105, .20), (.075, .26), (0, .285)], RED, 10 if LO else 18)
def _railblade(w):
    """round its own middle, both faces"""
    LO = w.low; n = 18; r0, r1 = .435, .53; ST = M('steel', '#dfe4e6', .6, dirt=.02); k = np.arange(n * 2); a = k * pi / n; P = []
    for i in range(n): b = i * 2 * pi / n; P += [(math.sin(b) * r0, math.cos(b) * r0), (math.sin(b + .06) * r1, math.cos(b + .06) * r1), (math.sin(b + .20) * (r0 + .02), math.cos(b + .20) * (r0 + .02))]
    m = len(P)
    for s_ in (-1, 1): v = [(0, 0, s_ * .012)] + [(x, y, s_ * .008) for x, y in P]; T = [[0, 1 + j, 1 + (j + 1) % m] for j in range(m)]; w.mesh(v, T if s_ < 0 else np.array(T)[:, ::-1], [(x, y) for x, y, _ in v], ST, n=np.tile(V(0, 0, s_), (len(v), 1))); [w.lathe((0, 0, s_ * .010), [(r, 0), (r - .012, .004), (r - .03, .004), (r - .04, 0)], M('plain', '#e2341f', 1), 16 if LO else 36, R=rot(90 * s_)) for r in (.37,)]; w.lathe((0, 0, s_ * .01), [(.15, 0), (.15, .02), (.06, .03), (.05, .06), (0, .065)], M('plain', '#e2341f', 1), 12 if LO else 24, R=rot(90 * s_)); [w.lathe((math.sin(c) * .235, math.cos(c) * .235, s_ * .0125), [(.036, 0), (0, .001)], BLK, 10, R=rot(90 * s_)) for c in np.arange(5) * 2 * pi / 5]
    e = [(x, y, z) for z in (-.008, .008) for x, y in P]; w.mesh(e, [f for j in range(m) for f in ([j, m + (j + 1) % m, (j + 1) % m], [j, m + j, m + (j + 1) % m])], [(0, 0)] * len(e), ST, n=np.array([V(x, y, 0) / math.hypot(x, y) for x, y, _ in e]))
import shapely.geometry as sg_
for k_, f_, n_ in (('railzap', _railzap, 30), ('railsaw', _railsaw, 30), ('railblade', _railblade, 34)): W.kind(k_, whole(f_), near=n_); GEAR[k_] = W.kinds[k_]
# ---- only in scenes: Mrs Oakley's hoover (the head points to +z, the handle leans back), and Hob's slippers
def _hoover(w):
    LO = w.low; RD, CR, TL = M('panel', '#c8402c', .8, wear=.35, dirt=.1), M('panel', '#efe3c8', .8, wear=.3), M('canvas', '#c9782c', .6, dirt=.25); n = 12 if LO else 26; lean = rot(-17)
    w.box((0, .025, .10), (.36, .075, .24), RD, bevel=.028); w.box((0, .085, .06), (.24, .065, .20), CR, bevel=.028); w.box((0, .012, .10), (.375, .028, .255), BLK, bevel=.010); w.lathe((0, .118, .160), [(.040, 0), (.040, .012), (.030, .016), (0, .018)], M('plain', '#ffe9b0', 1, .8), n, R=rot(90)); w.lathe((0, .118, .150), [(.052, 0), (.052, .014), (.041, .020)], STEEL, n, R=rot(90))
    for s_ in (-1, 1): w.lathe((s_ * .165, .045, -.035), [(0, 0), (.045, 0), (.045, .03), (0, .03)], BLK, n, R=np.array([[0, s_, 0], [0, 0, 1], [s_, 0, 0]], float) if s_ > 0 else np.array([[0, -1, 0], [0, 0, -1], [1, 0, 0]], float))
    with w.at(0, .10, .02, R=lean):
        w.lathe((0, 0, 0), [(.0, 0), (.085, .0), (.095, .03), (.095, .10), (.070, .14), (.035, .16)], CR, n); w.lathe((0, .045, 0), [(.0965, 0), (.0965, .022)], RD, n)
        # the bag: full, a seam down its front, gathered at the top
        with w.at(0, .14, .045, R=np.diag([1., 1., .82])): w.lathe((0, 0, 0), [(.035, 0), (.075, .03), (.115, .10), (.130, .20), (.128, .32), (.108, .43), (.075, .52), (.034, .575), (.040, .60), (0, .605)], TL, n + 6)
        w.box((0, .22, .1475), (.020, .33, .008), CR, bevel=.003); w.lathe((0, .705, .045), [(.040, 0), (.044, .012), (.040, .024)], STEEL, n)
        w.pipe([(0, .10, -.055), (0, .86, -.055), (0, .98, -.045), (0, 1.09, -.10)], .0145, STEEL, 7 if LO else 12); w.pipe([(0, .985, -.047), (0, 1.09, -.10), (0, 1.13, -.13)], .021, BLK, 7 if LO else 12); w.pipe([(0, .73, .045), (0, .76, -.01), (0, .77, -.05)], .008, STEEL, 6)
        # the cord on its two hooks
        for y in (.36, .80): w.box((0, y, -.080), (.055, .016, .045), BLK, bevel=.004)
        for k_ in range(2 if LO else 5): a_ = np.linspace(0, 2 * pi, 9 if LO else 17); w.pipe([(math.sin(t) * (.030 + k_ * .004), .588 + math.cos(t) * (.215 + k_ * .004), -.082 - k_ * .005) for t in a_], .0048, BLK, 5)
def _slippers(w):
    PL, FU = M('canvas', '#a5432f', .35, dirt=.2), M('canvas', '#ecdcb8', .25, dirt=.15); n = 12 if w.low else 24
    for x, z, a_ in ((-.075, .0, 7), (.085, .035, -16)):
        with w.at(x, 0, z, R=yaw(a_)):
            with w.at(0, 0, 0, R=np.diag([.62, 1., 1.52])): w.lathe((0, 0, 0), [(.082, 0), (.088, .006), (.088, .016), (.080, .020), (0, .020)], M('canvas', '#6a4a34', .4), n)
            with w.at(0, .018, .045, R=np.diag([.72, .85, 1.18])): w.dome((0, 0, 0), .073, .062, PL, n, 6)
            with w.at(0, .020, -.040, R=np.diag([.62, 1., 1.])): w.lathe((0, 0, 0), [(.072, 0), (.080, .010), (.080, .030), (.071, .036), (.062, .030), (.060, .006), (0, .004)], FU, n)
            w.dome((0, .066, .040), .020, .018, FU, 10, 4)
for k_, f_ in (('hoover', _hoover), ('slippers', _slippers)): W.kind(k_, whole(f_), near=14); GEAR[k_] = W.kinds[k_]
things(GEAR, 'public/gear.bin')
