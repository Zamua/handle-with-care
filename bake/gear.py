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
things(GEAR, 'public/gear.bin')
