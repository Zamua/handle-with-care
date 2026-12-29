"""The weapons the later bosses give: a cuckoo clock and a night light, what they grow at level five, and the bird. python3 bake/guns.py [name ...], then "write"
Made like the first eight (bake/arms.py): the handle runs along y through the origin, the front is +z."""
import sys, os; from arms import *; from arms import slim as slim_
PINE, SHINGLE, CREAM, NIGHT = '#6b3a1c', '#8f2f1f', '#f1e6cb', '#23408f'
def star(r, k=.45, n=5, a0=math.pi / 2): return [((r if i % 2 == 0 else r * k) * math.cos(a0 + i * math.pi / n), (r if i % 2 == 0 else r * k) * math.sin(a0 + i * math.pi / n)) for i in range(2 * n)]
def moon(r):
    a = np.radians(np.linspace(55, 305, 13)); o = [(r * math.cos(t), r * math.sin(t)) for t in a]; b = np.radians(np.linspace(292, 68, 11)); c = .42 * r; q = .86 * r; return o + [(c + q * math.cos(t), q * math.sin(t)) for t in b]
def leaf(c, out, up, l=.020, w=.0085, t=.0032):
    """a carved leaf that lies flat: out where its tip points, up away from the wood. Euler angles are not needed: the field turns the points"""
    c, o, u = V(*c), V(*out), V(*up); o /= np.linalg.norm(o); u /= np.linalg.norm(u); s = np.cross(o, u); m = c + o * l
    def f(P): q = P - m; x, y, z = q @ o / l, q @ s, q @ u; k = np.clip(1 - x * x, 0, 1); return np.maximum(np.maximum(np.abs(y) - w * k ** .8, np.abs(z - .002 * k) - t * (.35 + .65 * k)), (np.abs(x) - 1) * l) * .7
    return f, m - l, m + l

# ---- the cuckoo clock: a small wooden house on a handle. The dial looks at whoever carries it, the bird's door at everybody else
Y0, Z0 = .112, .050
def w_cuckoo():
    C = one('w_cuckoo'); grip(C, '#5a2f18', True); trigger(C, '#c08f3a'); W, H, L = .068, .060, .128
    # the walls: boards that run lengthwise, a round door hole in front
    board = lambda p, n: groove(np.abs(((p[:, 1] - .052) / .0205) % 1 - .5) * .0205 - .0095, .0009, .0010) * (np.abs(n[:, 0]) > .6)
    name = lambda c: [(CREAM, text('CUCKOO', c.p, (.068, .119, .052), (0, 0, -1), (0, 1, 0), .046, 'lilita') * (c.n[:, 0] > .6) + text('CUCKOO', c.p, (-.068, .119, .052), (0, 0, 1), (0, 1, 0), .046, 'lilita') * (c.n[:, 0] < -.6))]
    w = wood(PINE, 2, 3., .32)
    def walls(c):
        o = w(c)
        for col, k in name(c): k = np.clip(k * (1 - .5 * smooth(1.2, 1.9, fbm(c.p, .008, 3, 5.))), 0, 1); o['alb'] = o['alb'] * (1 - k)[:, None] + rgb(col) * (.75 + .25 * c.ao)[:, None] * k[:, None]
        return o
    C.part('house', [A(box((0, Y0, Z0), (W, H, L), .004)), A(plate((0, .168, Z0), [(-W, -.006), (W, -.006), (0, .050)], L, .002), .002), X(cyl((0, .128, .120), (0, .128, .20), .0300, .0300, .001)), X(box((0, .108, .160), (.0300, .020, .040), .002)), A(box((0, .046, .035), (.034, .012, .085), .006), .004)], .0027, 2000, .002, mat=walls, hgt=lambda p, n: wood_h(2, 3.)(p, n) + board(p, n), coat=.25)
    C.part('dark', [A(box((0, .122, .136), (.034, .036, .003), .002))], .003, 40, .001, mat=flatc('#1a0d07', .9), solid=False)
    # the roof: two slopes of shingles, a ridge, a carved edge along the front and the back
    slope = [A(box((s * .0500, .1905, Z0), (.0700, .0070, L + .026), .003, (0, 0, -s * 39))) for s in (1, -1)]
    ROW = .0165; u = lambda p: np.abs(p[:, 0]) / math.cos(math.radians(39)) / ROW
    def shingle(p, n): r = np.floor(u(p)); f = u(p) - r; z = p[:, 2] / .019 + .5 * (r % 2); g = np.abs(z % 1 - .5); k = (n[:, 1] > .45); return k * (.0022 * f - .0016 * smooth(.455, .49, g))
    def red(c): r = np.floor(u(c.p)); z = np.floor(c.p[:, 2] / .019 + .5 * (r % 2)); h = np.abs(np.sin(r * 12.9 + z * 78.2) * 43758.5) % 1; o = wood(SHINGLE, 0, 7., .42)(c); o['alb'] = o['alb'] * (.72 + .5 * h)[:, None]; return o
    C.part('roof', slope, .0026, 1500, .002, mat=red, hgt=shingle, coat=.15)
    C.part('ridge', [A(cyl((0, .2375, Z0 - L - .028), (0, .2375, Z0 + L + .028), .0072, .0072, .003))] + [A(ell((0, .2385, z), (.0115, .0115, .0115))) for z in (Z0 - L - .030, Z0 + L + .030)], .0022, 420, .002, mat=brass(.22, 4.))
    edge = []
    for z, d in ((Z0 + L + .024, 1), (Z0 - L - .024, -1)):
        for s in (1, -1):
            for i in range(5): k = .10 + .185 * i; edge.append(A(leaf((s * (.006 + k * .098), .2300 - k * .080, z), (s * .62, -.78, 0), (0, 0, d), .0135, .0088, .0040), .0015))
    C.part('leaves', edge, .0019, 1700, .001, mat=enamel('#3f7a34', 9., .36, under=PINE, wear=.8), hgt=lambda p, n: .0003 * fbm(p, .004, 2), coat=.3); C.part('berries', [A(ell((x, y, z), (.0062, .0062, .0062))) for z in (Z0 + L + .030, Z0 - L - .030) for x, y in ((-.0095, .219), (.0095, .219), (0, .206))], .0017, 260, .0005, mat=enamel('#d0261c', 8., .16, wear=.3), coat=.9)
    # the dial at the back
    q = V(0, .122, Z0 - L); r0 = .0440
    C.part('rim', [A(torus(tuple(q + V(0, 0, -.004)), (0, 0, 1), .0465, .0058)), A(torus(tuple(q + V(0, 0, -.006)), (0, 0, 1), .0390, .0012))], .0020, 620, .001, mat=brass(.16, 2.))
    def dial(c):
        x, y = -(c.p[:, 0] - q[0]), c.p[:, 1] - q[1]; r = np.hypot(x, y); t = np.arctan2(x, y); h = t / (2 * np.pi) * 12; m = t / (2 * np.pi) * 60; a = np.tile(rgb('#f4ead2'), (len(x), 1)); th = np.abs(h - np.round(h)) / 12 * 2 * np.pi * r; tm = np.abs(m - np.round(m)) / 60 * 2 * np.pi * r; main = np.round(h) % 3 == 0
        k = smooth(.0034, .0026, th) * main * (r > .0245) * (r < .0365) + smooth(.0018, .0012, th) * ~main * (r > .0275) * (r < .0355) + smooth(.0007, .0003, tm) * (r > .0400) * (r < .0425); rose = smooth(.0010, .0004, np.abs(r - .0125 - .0035 * np.cos(t * 6))) * .55; k = np.clip(np.maximum(k, rose), 0, 1); dirt = smooth(.6, 1.8, fbm(c.p, .02, 4, 6.)) * .25; a = a * (1 - dirt[:, None]) + rgb('#b08a50') * dirt[:, None]; return dict(alb=a * (1 - k)[:, None] + rgb('#33160b') * k[:, None], rough=.24, metal=0.)
    C.part('dial', [A(cyl(tuple(q + V(0, 0, -.0040)), tuple(q + V(0, 0, .002)), r0, r0, .0008))], .0020, 90, .0005, mat=dial, coat=.7, uv=2., solid=False)
    hand = lambda a, l, w: A(cap((0, q[1], q[2] - .0068), (-math.sin(a) * l, q[1] + math.cos(a) * l, q[2] - .0068), w, w * .55)); C.part('hands', [hand(-.55, .0215, .0024), hand(.62, .0330, .0019), A(cyl((0, q[1], q[2] - .0095), (0, q[1], q[2] - .003), .0050, .0050, .001))], .0013, 260, .0008, mat=steel('#1d1a18', .3))
    C.part('spray', [A(leaf((s * (.050 + .001 * i), .100 - .0105 * i + .002, Z0 - L - .002), (s * .55, -.4 + .35 * i, 0), (0, 0, -1), .0125, .0070, .0042), .001) for s in (1, -1) for i in range(3)], .0019, 460, .001, mat=enamel('#3f7a34', 10., .36, under=PINE, wear=.8), coat=.3)
    # the bird's door, wide open, a sill and a rail in front of it, and the bird that looks out
    F = Z0 + L
    C.part('doors', [A(box((s * .0400, .124, F + .020), (.0026, .0330, .0190), .0015, (0, s * 22, 0))) for s in (1, -1)], .0020, 320, .001, mat=enamel('#2f7f86', 12., .30, under=PINE, decal=lambda c: [(CREAM, smooth(.0016, .0008, np.abs(np.maximum(np.abs(c.p[:, 1] - .124) - .0245, np.abs(c.p[:, 2] - F - .020) - .0115))))]), coat=.4)
    C.part('frame', [A(torus((0, .128, F + .001), (0, 0, 1), .0315, .0042)), X(box((0, .100, F), (.06, .022, .02), .001)), A(box((0, .0840, F + .017), (.0500, .0050, .0200), .002)), A(box((0, .0750, F + .006), (.0110, .0100, .0080), .003), .003)] + [A(box((s * .0312, .108, F + .001), (.0040, .0220, .0040), .001)) for s in (1, -1)], .0020, 620, .001, mat=wood('#a4632d', 0, 5.), hgt=wood_h(0, 5.), coat=.35)
    C.part('rail', [A(cap((-.045, .1020, F + .034), (.045, .1020, F + .034), .0022))] + [A(cyl((x, .087, F + .034), (x, .102, F + .034), .0017, .0017, .0005)) for x in np.linspace(-.042, .042, 7)], .0014, 420, .0005, mat=brass(.2, 6.))
    birdy(C, V(0, .121, F + .004), .80)
    # the works below: two chains with fir cones, the pendulum between them, a key at the side
    for s, y in ((1, .010), (-1, -.012)):
        x = s * .043; z = .128; C.part('chain%d' % s, [A(torus((x, .046 - i * .0062, z), (1, 0, 0) if i % 2 else (0, 0, 1), .0032, .0010)) for i in range(int((.046 - y) / .0062) + 1)], .0009, 420, .0003, mat=brass(.24, 7.))
        def cone(P, x=x, y=y, z=z): d = P - V(x, y - .030, z); t = np.arctan2(d[..., 0], d[..., 2]) / (2 * np.pi) * 8; r = d[..., 1] / .0082; return .0028 * (1 - np.abs(((t + .5 * np.floor(r)) % 1) - .5) * 2) * (1 - (r % 1))
        C.part('cone%d' % s, [A(ell((x, y - .030, z), (.0135, .0290, .0135))), A(cyl((x, y - .006, z), (x, y + .002, z), .0055, .0035, .001))], .0018, 760, .001, disp=cone, mat=steel('#7a4a24', .42, 8.), hgt=lambda p, n: .0003 * fbm(p, .003, 2))
    C.part('swing', [A(cyl((0, .040, .150), (.008, -.018, .150), .0016, .0016, .0004)), A(cyl((.0085, -.026, .1465), (.0085, -.026, .1535), .0155, .0155, .002))], .0016, 300, .0005, mat=brass(.14, 9.))
    for s in (1, -1): C.part('key%d' % s, [A(cyl((s * .066, .086, -.032), (s * .092, .086, -.032), .0050, .0045, .001)), A(cyl((s * .066, .086, -.032), (s * .071, .086, -.032), .0110, .0110, .0015)), A(torus((s * .098, .098, -.032), (0, 0, 1), .0100, .0032)), A(torus((s * .098, .074, -.032), (0, 0, 1), .0100, .0032))], .0018, 420, .001, mat=brass(.18, 11.))
    C.part('straps', [A(box((0, .0515, z), (.0715, .0030, .0065), .001)) for z in (-.050, .150)] + [A(box((s * .0700, .080, z), (.0022, .0300, .0065), .001)) for s in (1, -1) for z in (-.050, .150)], .0020, 520, .001, mat=steel('#4c4742', .42, 12.)); Screws([((s * .0722, y, z), (s, 0, 0)) for s in (1, -1) for z in (-.050, .150) for y in (.062, .098)], .0042, .0016).add(C, '#c08f3a')
    C.extra['muzzle'] = [0, .125, .225]; return C

def birdy(C, at, k=1., tail=True):
    """a carved bird, front +z, about .11 long at k = 1. Its wings are models of their own: they beat"""
    a = lambda x, y, z: tuple(at + V(x, y, z) * k); e = lambda x, y, z: (x * k, y * k, z * k); BL = enamel('#2b78c4', 31., .26, under='#b98a55', wear=.7, decal=lambda c: [('#f3b13a', smooth(.004 * k, -.004 * k, (c.p - at)[:, 1] + .010 * k - .35 * (c.p - at)[:, 2]) * ((c.p - at)[:, 2] > -.02 * k))])
    C.part('bird', [A(ell(a(0, 0, -.006), e(.0205, .0200, .0330), (-14, 0, 0))), A(ell(a(0, .0195, .0230), e(.0165, .0165, .0170)), .008 * k)] + ([A(ell(a(0, .004, -.043), e(.0115, .0040, .0230), (16, 0, 0)), .008 * k)] if tail else []) + [A(leaf(a(0, .034, .016), (0, .8, -.6), (0, .6, .8), .0085 * k, .0045 * k, .0020 * k), .003 * k)], .0019 * k, 700, .002 * k, mat=BL, hgt=lambda p, n: .0003 * fbm(p, .005, 2, 4.), coat=.5)
    C.part('beak', [A(turned(a(0, .0180, .0370), [(0, -.004 * k), (.0072 * k, 0), (.0040 * k, .010 * k), (0, .019 * k)], (0, -.12, 1)))], .0013 * k, 140, .0005, mat=enamel('#f0a01c', 33., .22, wear=.3), coat=.6)
    C.part('eyes', [A(ell(a(s * .0125, .0240, .0300), e(.0052, .0052, .0052))) for s in (1, -1)], .0012 * k, 120, .0003, mat=flatc('#fbf6ea', .15), coat=1.); C.part('pupils', [A(ell(a(s * .0150, .0246, .0335), e(.0028, .0028, .0028))) for s in (1, -1)], .0008 * k, 80, .0002, mat=flatc('#120c0a', .1), coat=1.)
def cuckoo():
    """the bird that flies: with the spring it came on still at its tail"""
    C = small('cuckoo', 512, .42); birdy(C, V(0, 0, 0)); C.part('spring', [A(helix((0, -.004, 0), 2, .0062, -.100, -.050, 5, .0013))], .0011, 420, .0003, mat=steel('#c9ccd0', .18)); return C
def cuckoowing():
    """one wing, from the shoulder along +x"""
    C = small('cuckoowing', 256, .42); ft = lambda p: smooth(.0011, .0004, np.abs(((p[:, 0] / .0115) % 1 - .5) * .0115)) * (p[:, 2] < .006) * (p[:, 0] > .018)
    C.part('wing', [A(ell((.030, 0, 0), (.034, .0034, .0170)))] + [A(ell((.018 + i * .0125, -.0005, -.012 - .002 * i), (.0075, .0026, .0190), (0, -10 - 9 * i, 0)), .003) for i in range(4)], .0017, 420, .001, mat=enamel('#2b78c4', 35., .28, under='#b98a55', wear=.8, decal=lambda c: [('#f3b13a', smooth(-.018, -.024, c.p[:, 2]))]), hgt=lambda p, n: -.0006 * ft(p), coat=.4); return C
def w5_cuckoo():
    """two dormers with golden doors on the roof, a golden cock's comb of rays round the dial, more cones"""
    C = one('w5_cuckoo', 512); D = [(s, z) for s in (1, -1) for z in (.118, .000)]
    C.part('dormers', [A(box((s * .072, .205, z), (.0260, .0260, .0400), .002)) for s, z in D] + [X(cyl((s * .072, .208, z + .020), (s * .072, .208, z + .06), .0170, .0170, .001)) for s, z in D], .0028, 1200, .001, mat=wood(PINE, 2, 21., .3), hgt=wood_h(2, 21.), coat=.3)
    C.part('tops', [A(box((s * .072 + q * .0170, .2385, z + .004), (.0215, .0042, .0480), .002, (0, 0, -q * 40))) for s, z in D for q in (1, -1)], .0026, 900, .001, mat=gold(21.), hgt=lambda p, n: .0006 * np.sin(p[:, 2] * 2 * np.pi / .012) * (n[:, 1] > .4)); C.part('rings', [A(torus((s * .072, .208, z + .0405), (0, 0, 1), .0180, .0034)) for s, z in D], .0020, 700, .001, mat=gold(22.))
    rays = [(math.cos(a), math.sin(a), .030 if i % 2 else .020) for i, a in enumerate(np.linspace(0, 2 * np.pi, 25)[:-1])]; C.part('rays', [A(torus((0, .122, Z0 - .137), (0, 0, 1), .0530, .0040))] + [A(cap((x * .052, .122 + y * .052, Z0 - .137), (x * (.054 + l), .122 + y * (.054 + l), Z0 - .137), .0040, .0012), .001) for x, y, l in rays], .0022, 1300, .001, mat=gold(23.))
    for i, (s, z) in enumerate(D): birdy(C, V(s * .072, .203, z + .030), .52, False)
    return C

# ---- the night light: a lamp as a child has it by the bed, moon and stars cut into the tin, only with the lens of something much bigger in front
YL = .100
def w_lamp():
    C = one('w_lamp'); grip(C); trigger(C, '#c08f3a'); at = lambda a, r: (math.cos(a) * r, YL + math.sin(a) * r)
    shell = [(.0, -.118), (.030, -.116), (.052, -.100), (.0610, -.070), (.0630, .060), (.0680, .085), (.0880, .125), (.1000, .160), (.1030, .205), (.0950, .205), (.0920, .165), (.0800, .130), (.050, .100), (.0, .098)]
    def deco(c):
        x, y, z = c.p.T; y = y - YL; r = np.hypot(x, y); t = np.arctan2(y, x); o = []; h = np.stack([t * .066 / .024, z / .024], 1); i = np.floor(h); s = np.abs(np.sin(i @ V(127.1, 311.7)) * 43758.5) % 1; f = h - i - .5 - .28 * np.stack([np.cos(s * 40), np.sin(s * 40)], 1); d = np.hypot(f[:, 0], f[:, 1]) * .024; o.append((CREAM, smooth(.0019, .0011, d) * (s > .45) * (r > .055)))
        for s_ in (1, -1): o.append((CREAM, text('NIGHT LIGHT', c.p, (s_ * .0618, YL + .012, -.012), (0, 0, -s_), (-s_ * .19, .98, 0), .020, 'lilita') * (np.sign(x) == s_) * (c.n[:, 0] * s_ > .2)))
        o.append(('#c9992f', smooth(.0006, -.0006, np.abs(z - .068) - .0035))); return o
    C.part('shell', [A(turned((0, YL, 0), shell, (0, 0, 1))), A(box((0, .043, .000), (.026, .018, .070), .009), .010)], .0030, 2200, .003, mat=enamel(NIGHT, 41., .20, decal=deco), hgt=enamel_h(41., lambda p, n: groove(p[:, 2] + .070, .0009, .0011) + groove(p[:, 2] - .060, .0009, .0011)), coat=.75)
    # the light that comes through the tin
    G = lambda a, b: lambda c: dict(alb=mixc(a, b, smooth(-1., 1.2, fbm(c.p, .02, 2, 3.))), rough=.35, metal=0.)
    side = lambda s, pts, t, z: plate((s * .0632 * math.cos(math.radians(t)), YL - .0632 * math.sin(math.radians(t)), z), pts, .0034, .0010, (t, s * 90, 0)); cut = [A(side(s, moon(.0175), 27, -.032)) for s in (1, -1)] + [A(side(s, star(r), t, z)) for s in (1, -1) for r, t, z in ((.0105, 21, .026), (.0080, 44, .004), (.0070, 41, .044))]
    C.part('stars', cut, .0014, 1100, .0003, mat=G('#ffc857', '#ffe6a4'), glow=.95, ao=0, solid=False)
    # in front: a brass collar, the rings of the lens, four bars that guard it
    C.part('collar', [A(turned((0, YL, 0), [(.0960, .192), (.1080, .190), (.1115, .200), (.1115, .222), (.1060, .232), (.0970, .230), (.0940, .214)], (0, 0, 1)))] + [A(cyl((*at(a, .1080), .196), (*at(a, .1080), .226), .0085, .0085, .002), .003) for a in np.linspace(.39, 6.67, 9)[:-1]], .0028, 1300, .001, mat=brass(.17, 13.), hgt=lambda p, n: .00005 * np.sin(p[:, 2] * 2 * np.pi / .0011) + .00008 * fbm(p, .005, 2)); Screws([((*at(a, .1080), .2262), (0, 0, 1)) for a in np.linspace(.39, 6.67, 9)[:-1]], .0052, .002).add(C, '#8d9094')
    rl = lambda p: np.hypot(p[..., 0], p[..., 1] - YL)
    def lens(P): r = rl(P); k = (r - .034) / .0125; return np.where((r > .034) & (P[..., 2] > .20), .0050 * (1 - (k % 1)), 0.) + np.where(r <= .034, .0120 * np.sqrt(np.clip(1 - (r / .034) ** 2, 0, 1)), 0.)
    def glass(c): r = rl(c.p) / .094; k = smooth(1.05, .1, r); g = np.abs(((rl(c.p) - .034) / .0125) % 1 - .02) * (rl(c.p) > .034); a = mixc('#ff9d2e', '#fff6d8', k); return dict(alb=a * (.62 + .38 * smooth(.0, .16, g) + .38 * (rl(c.p) <= .034) * .9)[:, None].clip(0, 1), rough=.06, metal=0.)
    C.part('lens', [A(cyl((0, YL, .188), (0, YL, .212), .0950, .0950, .001))], .0024, 1700, .0005, disp=lens, mat=glass, glow=.60, coat=1., ao=.25)
    C.part('guard', [A(tube([(*at(a, .1040), .226), (*at(a, .080), .2440), (*at(a, .034), .2500)], .0032)) for a in (.785, 2.356, 3.927, 5.498)] + [A(torus((0, YL, .2500), (0, 0, 1), .0340, .0034), .002)], .0019, 1000, .0008, mat=steel('#a9adb0', .2, 14.))
    # on top: the chimney of an old lamp and the handle it hangs by
    C.part('chimney', [A(turned((0, 0, .020), [(0, .150), (.0330, .150), (.0330, .166), (.0240, .170), (.0240, .186), (.0350, .190), (.0370, .195), (.0230, .206), (.0230, .212), (.0290, .215), (.0170, .226), (0, .230)], (0, 1, 0)))] + [X(cyl((0, .178, .020), (.05 * math.cos(a), .178, .020 + .05 * math.sin(a)), .0040, .0040, .0005)) for a in np.linspace(0, 6.283, 11)[:-1]], .0021, 900, .001, mat=brass(.2, 15.)); C.part('ember', [A(cyl((0, .170, .020), (0, .187, .020), .0215, .0215, .001))], .003, 60, .0005, mat=flatc('#ffb63f', .4), glow=1., ao=0, solid=False)
    C.part('bail', [A(tube([(math.cos(t) * .0600, .148 + math.sin(t) * .112, .020 - .030 * math.sin(t)) for t in np.linspace(-.05, math.pi + .05, 11)], .0027))] + [A(cyl((s * .054, .143, .020), (s * .066, .143, .020), .0080, .0080, .002)) for s in (1, -1)], .0018, 560, .0008, mat=steel('#a2a6aa', .26, 16.)); C.part('hold', [A(cyl((-.024, .260, -.010), (.024, .260, -.010), .0088, .0088, .004)), A(ell((0, .260, -.010), (.020, .0105, .0105)), .006)], .0020, 260, .001, mat=wood('#a4632d', 0, 17.), hgt=wood_h(0, 17.), coat=.4)
    # behind: the cord one pulls, with a wooden star on it; a switch; below: the pipe of oil
    C.part('back', [A(cyl((0, YL, -.128), (0, YL, -.110), .024, .028, .003)), A(torus((0, YL, -.112), (0, 0, 1), .0300, .0036))], .0020, 320, .001, mat=brass(.2, 18.)); C.part('cord', [A(ell((.0, YL - .010 - i * .0054, -.132 - .010 * math.sin(i * .28)), (.0022, .0022, .0022))) for i in range(12)], .0010, 420, .0002, mat=brass(.16, 19.)); C.part('bob', [A(plate((0, YL - .086, -.134), star(.0165, .52), .0048, .002))], .0016, 220, .001, mat=enamel('#f2b52c', 42., .24, under='#b98a55', wear=.8), coat=.6)
    C.part('tank', [A(cyl((0, .020, .085), (0, .020, .165), .0215, .0215, .008)), A(torus((0, .020, .104), (0, 0, 1), .0215, .0018)), A(torus((0, .020, .146), (0, 0, 1), .0215, .0018)), A(box((0, .046, .110), (.0070, .018, .012), .003), .004)], .0022, 520, .001, mat=steel('#b8653a', .2, 20.)); C.part('pipe', [A(tube([(0, .020, .160), (0, .020, .182), (0, .000, .196), (0, .004, .196)][:3] + [(0, -.004, .190)], .0040)), A(tube([(.018, .020, .125), (.034, .030, .120), (.050, .052, .105), (.054, .070, .090)], .0038))], .0018, 320, .001, mat=steel('#b8653a', .2, 22.))
    gauge(C, (0, .152, -.086), (0, .55, -1), .0200, '#c08f3a', .35, False); C.extra['muzzle'] = [0, YL, .262]; return C
def w5_lamp():
    """a sun: long and short golden rays round the lens, a ring of small lenses behind them"""
    C = one('w5_lamp', 512); at = lambda a, r: (math.cos(a) * r, YL + math.sin(a) * r); R_ = [(a, .064 if i % 2 == 0 else .038) for i, a in enumerate(np.linspace(0, 2 * np.pi, 25)[:-1])]
    def ray(a, l): p = [(0, -.0135), (l * .55, -.0080 + .003), (l, 0), (l * .55, .0080 + .001), (0, .0135)]; return plate((*at(a, .1130), .206), p, .0042, .0018, (0, 0, math.degrees(a)))
    C.part('sun', [A(ray(a, l), .002) for a, l in R_] + [A(torus((0, YL, .206), (0, 0, 1), .1150, .0075), .002)], .0030, 2400, .001, mat=gold(31.), hgt=lambda p, n: .0003 * fbm(p, .006, 3)); C.part('beads', [A(ell((*at(a, .1150), .2150), (.0078, .0078, .0078))) for a, l in R_ if l < .05], .0021, 700, .0005, mat=lambda c: dict(alb=np.tile(rgb('#ffe9a8'), (len(c.p), 1)), rough=.08, metal=0.), glow=.9, coat=1., ao=0)
    C.part('bands', [A(pipe((0, YL, z), (0, YL, z + .012), .0665, .0600)) for z in (-.074, .044)], .0026, 700, .001, mat=gold(32.)); C.part('crown', [A(turned((0, 0, .020), [(.0225, .212), (.0310, .213), (.0340, .222), (.0290, .226), (.0225, .224)], (0, 1, 0)))] + [A(cap((.031 * math.cos(a), .222, .020 + .031 * math.sin(a)), (.038 * math.cos(a), .240, .020 + .038 * math.sin(a)), .0036, .0014), .001) for a in np.linspace(0, 6.283, 9)[:-1]], .0021, 620, .001, mat=gold(33.)); return C

# ---- the clam: an old shell on a handle, held by its hinge, and in it a pearl that beats. Both halves and the pearl are cut out of this one model in the page (src/gfx/clam.js), so the numbers of the hinge, the two angles and the pearl stand in there too
HC, LID, BED, PEARL, RIBS = V(0, .134, -.052), math.radians(21), math.radians(-2), V(0, .143, .098), 18.
def clam_local(P, a): q = P - HC; c, s = math.cos(a), math.sin(a); return q[..., 0], q[..., 1] * c - q[..., 2] * s, q[..., 1] * s + q[..., 2] * c
def clam_world(x, y, z, a): c, s = math.cos(a), math.sin(a); return V(x, HC[1] + y * c + z * s, HC[2] - y * s + z * c)
# sharp on the crest, round in the valley
def clam_wave(f): return 1 - 2 * np.sqrt(np.sin(RIBS * f / 2) ** 2 + .006)
def clam_form(x, z):
    """seen from above: how far out (1 is the lip), the wave of the lip, the height of the dome, the ribs, and the place in the fan"""
    f = np.arctan2(x, z + .022); r = np.hypot(x, z + .022) / .30; w = clam_wave(f); e = np.hypot(x / .128, (z - .135) / .140) / (1 + .050 * w * np.clip(r, 0, 1)); d = lambda e: np.clip(1 - np.clip(e, 0, 1) ** 2.4, 0, 1) ** .55
    return e, .015 * w * np.clip(r, 0, 1.1) ** 2, lambda e: (.080 - .085 * np.clip(z, 0, .3)) * d(e) + .0100 * w * smooth(.08, .7, r) * (.25 + .75 * d(e)), f, r
def clam_scar(x, z):
    """three old cuts of claws across the lid"""
    o = 0.
    for x0, z0, x1, z1 in ((-.018, .070, .070, .180), (.012, .058, .092, .152), (-.040, .098, .036, .205)): d = V(x1 - x0, z1 - z0); t = np.clip(((x - x0) * d[0] + (z - z0) * d[1]) / (d @ d), 0, 1); o = np.maximum(o, smooth(.0062 * np.sqrt(np.clip(4 * t * (1 - t), 0, 1)) + 1e-5, 0, np.hypot(x - x0 - t * d[0], z - z0 - t * d[1])))
    return o
def clam_half(s, a):
    """s: 1 the upper half, -1 the lower one"""
    def f(P):
        x, y, z = clam_local(P, a); Y = s * y; e, w, h, _, _ = clam_form(x, z); m = s * w; h = (lambda h: lambda q: h(q) - clam_scar(x, z) * .0042)(h) if s > 0 else h; i = np.where(e * 1.085 < 1, m + h(e * 1.085) - .0065, -1.); return np.maximum(np.maximum(np.maximum(Y - m - h(e), i - Y), m + .0015 - Y), (e - 1) * .10) * .48
    c = [clam_world(x, y, z, a) for x in (-.145, .145) for y in ((-.02, .105) if s > 0 else (-.105, .02)) for z in (-.012, .300)]; return f, np.min(c, 0), np.max(c, 0)
def clam_on(s, a, f, r, up=0.): x, z = math.sin(f) * r * .30, math.cos(f) * r * .30 - .022; e, w, h, _, _ = clam_form(np.array(x), np.array(z)); return clam_world(x, float(w + s * (h(e) + up)), z, a)
def clam_lip(f):
    r = np.linspace(.5, 1.2, 400); e = clam_form(np.sin(f) * r * .30, np.cos(f) * r * .30 - .022)[0]; return float(r[np.argmin(np.abs(e - .985))])
def clam_up(s, a, f, r): p, q, u = clam_on(s, a, f, r), clam_on(s, a, f + .06, r), clam_on(s, a, f, r + .05); n = np.cross(q - p, u - p); n = n / np.linalg.norm(n); return p, n * (1 if n[1] * s > 0 else -1)
def shell_skin(s, a):
    def f(c):
        x, y, z = clam_local(c.p, a); Y = s * y; e, w, h, t, r = clam_form(x, z); ins = smooth(.0045, .0015, Y - (s * w + h(e * 1.085) - .0065)) * (e < .93); lip = smooth(.80, .97, e) * smooth(.012, .002, Y - s * w); rib = clam_wave(t); g = fbm(c.p, .03, 4, 3. + s); ring = np.sin(r * 58 + 1.6 * fbm(c.p, .06, 2, 8.))
        o = mixc('#3d2a30', '#c79d74', np.clip(.46 + .46 * rib + .16 * g, 0, 1)); o = o * (1 - .20 * smooth(.2, 1., ring))[:, None]; k = smooth(-.2, 1., np.sin(r * 17 + .8)) * .55; o = o * (1 - k)[:, None] + rgb('#7a1a34') * k[:, None] * (.75 + .25 * rib)[:, None]        # rose bands across the ribs, as it grew
        k = smooth(.35, 1.5, fbm(c.p, .045, 4, 17. + s) - .55 * rib - (.2 if s > 0 else 0)) * smooth(.95, .5, r) * .8; o = o * (1 - k)[:, None] + rgb('#1d4a44') * k[:, None]; o = o * (1 - .50 * smooth(.62, 1., e) * (1 - ins))[:, None]; dirt = smooth(.55, .15, c.ao) * .6; o = o * (1 - dirt)[:, None] + rgb('#1c1216') * dirt[:, None]; sc = clam_scar(x, z) * (s > 0) * (1 - ins); k = smooth(.02, .25, sc) * smooth(.75, .35, sc); o = o * (1 - k)[:, None] + rgb('#ead2ac') * k[:, None]; k = smooth(.45, .9, sc); o = o * (1 - k)[:, None] + rgb('#241016') * k[:, None]
        q = np.stack([.60 + .12 * np.sin(g * 3. + e * 7), .42 + .10 * np.sin(g * 3. + e * 7 + 2.1), .58 + .14 * np.sin(g * 3. + e * 7 + 4.2)], -1); k = np.exp(-np.clip(np.linalg.norm(c.p - PEARL, axis=-1) - .044, 0, 1) / .030); q = q * (1 - .85 * k)[:, None] + rgb('#ff4a22') * (.85 * k)[:, None];        # the pearl's light on the mother-of-pearl
        o = o * (1 - ins)[:, None] + q * (.55 + .45 * c.ao)[:, None] * ins[:, None]; o = o * (1 - lip)[:, None] + rgb('#2b1040') * lip[:, None]; k = smooth(.90, .975, e) * (1 - ins) * smooth(-.004, .001, Y - s * w); o = o * (1 - k)[:, None] + rgb('#e8b988') * k[:, None]
        return dict(alb=np.clip(o, 0, 1), rough=np.clip(.46 + .10 * g - .30 * ins - .15 * lip, .08, 1), metal=0.)
    return f
def shell_h(s, a):
    def f(p, n): x, y, z = clam_local(p, a); e, w, h, t, r = clam_form(x, z); out = smooth(.001, .005, s * y - (s * w + h(e * 1.085) - .0065)); return out * (.0011 * np.abs(np.sin(r * 29 + .8 * fbm(p, .06, 2, 8.))) + .0005 * fbm(p, .008, 3) + .0006 * np.cos(RIBS * 3 * t) * smooth(.2, .6, r))
    return f
def clam_bed():
    f0, lo, hi = ell(clam_world(0, -.032, .150, BED), (.085, .019, .098))
    def f(P): x, y, z = clam_local(P, BED); e, w, h, _, _ = clam_form(x, z); return np.maximum(f0(P), (-y + w - h(e * 1.085) + .0050) * .5)
    return f, lo, hi
def w_clam():
    C = one('w_clam'); grip(C, '#5a2f18', True); trigger(C, '#c08f3a')
    for s, a, n in ((-1, BED, 'lower'), (1, LID, 'upper')): C.part(n, [A(clam_half(s, a), .0005)], .0026, 3000, .0005, mat=shell_skin(s, a), hgt=shell_h(s, a), coat=.35)
    # the flesh it lies on, blue with light spots, and a frill of it along the lip
    def flesh(c): d, _, _ = cells(c.p, .013, 4.); k = smooth(.34, .20, d); o = mixc('#0a2f5c', '#137a90', smooth(-1, 1.2, fbm(c.p, .03, 3, 6.))); return dict(alb=o * (1 - k)[:, None] + rgb('#8fe0c8') * k[:, None], rough=.18, metal=0.)
    FR = np.linspace(-1.0, 1.0, 61)
    def frill(s, a): L = [clam_lip(f) * .925 for f in FR]; return tube([(lambda x, z: clam_world(x, float(clam_form(np.array(x), np.array(z))[1]) + s * .0075, z, a))(math.sin(f) * r * .30, math.cos(f) * r * .30 - .022) for f, r in zip(FR, L)], lambda q: .0012 + .0050 * np.sqrt(np.clip(1 - (2 * q - 1) ** 2, 0, 1)), 6)
    C.part('bed', [A(clam_bed())], .0032, 420, .002, mat=flesh, coat=.9); C.part('frill', [A(frill(s, a)) for s, a in ((-1, BED), (1, LID))], .0024, 1400, .0005, mat=flesh, coat=.9, glow=.10)
    def pearl(c):
        q = (c.p - PEARL) / .044; g = fbm(c.p, .030, 3, 5.); d = np.hypot(q[:, 0], q[:, 1]); sw = .5 + .5 * np.sin(3 * np.arctan2(q[:, 1], q[:, 0]) + 5.5 * d + 1.2 * g); k = np.clip(.30 + .52 * q[:, 2] + .42 * (sw - .5) + .10 * g, 0, 1)       # a storm that turns round a white-hot middle
        o = mixc('#6a0208', '#ff2410', smooth(0, .42, k)); o = o * (1 - smooth(.40, .72, k))[:, None] + rgb('#ff9a2a') * smooth(.40, .72, k)[:, None]; w = smooth(.68, .95, k); return dict(alb=np.clip(o * (1 - w)[:, None] + rgb('#fff2c4') * w[:, None], 0, 1), rough=.07, metal=0.)
    C.part('pearl', [A(ell(tuple(PEARL), (.044, .044, .044)))], .0030, 700, .0005, mat=pearl, glow=1., coat=1., ao=0)
    # the hinge: a brass pin through both, brass fingers in the grooves of the shell, a collar on the handle with rope round it
    F = math.pi / RIBS; C.part('pin', [A(cyl(tuple(HC - V(.074, 0, 0)), tuple(HC + V(.074, 0, 0)), .0155, .0155, .002))] + [A(cyl(tuple(HC + V(x - .010, 0, 0)), tuple(HC + V(x + .010, 0, 0)), .0215, .0215, .003), .001) for x in (-.050, 0, .050)] + [A(ell(tuple(HC + V(s * .078, 0, 0)), (.0150, .0215, .0215)), .002) for s in (1, -1)], .0024, 1000, .001, mat=brass(.2, 3.))
    C.part('fingers', [A(tube([clam_on(s, a, k * F, r, .002) for r in np.linspace(.09, .52, 9)], lambda q: .0118 - .0040 * q)) for s, a in ((-1, BED), (1, LID)) for k in (-5, -1, 1, 5)] + [A(ell(tuple(clam_on(s, a, k * F, .53, .002)), (.0120, .0120, .0120)), .002) for s, a in ((-1, BED), (1, LID)) for k in (-5, -1, 1, 5)], .0022, 2000, .001, mat=brass(.22, 5.))
    C.part('collar', [A(cyl((0, .036, -.002), (0, .078, .004), .0245, .0300, .004)), A(torus((0, .037, -.002), (0, 1, 0), .0240, .0045), .002), A(cap((0, .062, -.020), tuple(HC + V(0, -.012, .002)), .0140, .0110), .006), A(box((0, .068, .038), (.0110, .0090, .0420), .005), .006), A(box((0, .043, .037), (.0050, .0220, .0095), .003), .004), A(cap((0, .021, .0805), (0, .066, .072), .0030), .003)], .0025, 700, .001, mat=steel('#4c4742', .40, 7.)); Screws([((s * .0275, .062, .003), (s, 0, 0)) for s in (1, -1)], .0060, .0022).add(C, '#c08f3a')
    rope = lambda P, n: .0011 * np.sin((np.arctan2(p_x(P), P[..., 2]) * 14 + P[..., 1] * 900)); C.part('rope', [A(torus((0, y, -.001 + (y - .04) * .1), (0, 1, 0), .0275, .0042)) for y in (.044, .0515, .059)], .0020, 520, .0005, mat=leather_rope, hgt=rope)
    # an iron band over each half, riveted on when it once broke
    BF = np.linspace(-1.02, 1.02, 73); C.part('bands', [A(tube([clam_on(s, a, f, .70 * clam_lip(f), .0005) for f in BF], .0060, 5)) for s, a in ((-1, BED), (1, LID))], .0024, 2000, .001, mat=steel('#3b3a40', .46, 9.)); C.part('rivets', [A(ell(tuple(clam_on(s, a, k * 2 * F, .70 * clam_lip(k * 2 * F), .0060)), (.0078, .0078, .0078))) for s, a in ((-1, BED), (1, LID)) for k in (-2, -1, 0, 1, 2)], .0021, 700, .001, mat=brass(.26, 12.))
    # what has settled on it in all those years
    B = []
    for f, r, k in ((-.62, .50, 1.15), (-.50, .56, .8), (-.74, .58, .7), (-.40, .42, .6), (-.16, .30, .9), (-.02, .36, .65), (.92, .52, .9), (.80, .58, .6)): p, n = clam_up(1, LID, f, r * clam_lip(f)); B += [A(turned(tuple(p - n * .002), [(0, 0), (.0110 * k, 0), (.0072 * k, .0110 * k), (.0044 * k, .0112 * k), (.0030 * k, .0060 * k), (0, .0060 * k)], tuple(n)))]
    C.part('barnacles', B, .0016, 760, .0008, mat=lambda c: dict(alb=np.clip(rgb('#b9b2a4') * (.35 + .55 * c.ao)[:, None], 0, 1), rough=.7, metal=0.), hgt=lambda p, n: .0005 * fbm(p, .004, 3))
    C.extra['muzzle'] = [round(float(q), 4) for q in PEARL]; return C
p_x = lambda P: P[..., 0]
def leather_rope(c): return dict(alb=np.clip(rgb('#b9935a') * (.35 + .65 * c.ao)[:, None] * (1 + .15 * np.sin(np.arctan2(c.p[:, 0], c.p[:, 2]) * 14 + c.p[:, 1] * 900))[:, None], 0, 1), rough=.85, metal=0.)
def w5_clam():
    """gold on every rib and along both lips, a point on each rib, and small red pearls between them"""
    C = one('w5_clam', 512); R_ = [k * 2 * math.pi / RIBS for k in (-2, -1, 0, 1, 2)]; H = ((-1, BED), (1, LID))
    C.part('ribs', [A(tube([clam_on(s, a, f, r, .0010) for r in np.linspace(.30, clam_lip(f) * .97, 12)], lambda q: .0032 + .0036 * q)) for s, a in H for f in R_], .0024, 2600, .001, mat=gold(41.)); C.part('points', [A(cap(tuple(clam_on(s, a, f, clam_lip(f) * .97, .001)), tuple(clam_on(s, a, f, clam_lip(f) * .97, .010) + V(math.sin(f), s * .35, math.cos(f)) * .034), .0090, .0018)) for s, a in H for f in R_], .0021, 900, .001, mat=gold(42.))
    def lip(s, a): return tube([(lambda r: (lambda x, z: clam_world(x, float(clam_form(np.array(x), np.array(z))[1]) + s * .0050, z, a))(math.sin(f) * r * .30, math.cos(f) * r * .30 - .022))(clam_lip(f)) for f in np.linspace(-1.05, 1.05, 71)], lambda q: .0022 + .0032 * np.sqrt(np.clip(1 - (2 * q - 1) ** 2, 0, 1)), 5)
    C.part('lips', [A(lip(s, a)) for s, a in H], .0024, 1800, .001, mat=gold(43.)); bead = lambda c: dict(alb=np.tile(rgb('#e01c1c'), (len(c.p), 1)), rough=.08, metal=0.)
    C.part('beads', [A(ell(tuple(clam_on(1, LID, k * math.pi / RIBS, .84 * clam_lip(k * math.pi / RIBS), .004)), (.0100, .0100, .0100))) for k in (-5, -3, -1, 1, 3, 5)], .0021, 560, .0005, mat=bead, glow=.8, coat=1., ao=0)
    return C

ALL = dict(w_cuckoo=w_cuckoo, cuckoo=cuckoo, cuckoowing=cuckoowing, w5_cuckoo=w5_cuckoo, w_lamp=w_lamp, w5_lamp=w5_lamp, w_clam=w_clam, w5_clam=w5_clam)
if __name__ == '__main__':
    a = sys.argv[1:]; n = [k for k in a if k in ALL] or ([] if a else list(ALL))
    for k in n: build(ALL[k](), '/tmp/arms')
    if 'write' in a or not a: L = [k for k in ALL if os.path.exists(f'/tmp/arms/{k}.npz')]; [slim_(k) for k in L]; write(L, '/tmp/arms/slim', 'public/guns.bin', stiff=True)
