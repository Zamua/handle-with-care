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

ALL = dict(w_cuckoo=w_cuckoo, cuckoo=cuckoo, cuckoowing=cuckoowing, w5_cuckoo=w5_cuckoo, w_lamp=w_lamp, w5_lamp=w5_lamp)
if __name__ == '__main__':
    a = sys.argv[1:]; n = [k for k in a if k in ALL] or ([] if a else list(ALL))
    for k in n: build(ALL[k](), '/tmp/arms')
    if 'write' in a or not a: L = [k for k in ALL if os.path.exists(f'/tmp/arms/{k}.npz')]; [slim_(k) for k in L]; write(L, '/tmp/arms/slim', 'public/guns.bin', stiff=True)
