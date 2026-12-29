"""Two places where parts for his guns are hidden, too big for a model: the tower with no door by the first pier of Pell Quay, its room is entered through a cage in the floor, up a magnet strip; and the hollow trunk in the dark water of Tall Acre. python3 bake/spots.py -> public/spots.bin (read by src/gfx/gear.js, set up by src/gfx/spots.js). What is solid of them stands in src/sim/spots.js with the same numbers"""
import os
here = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(here, 'quay.py')).read().split('# ================================================================ the ground')[0])
sin, cos, pi = math.sin, math.cos, math.pi; G = {}; MAG = 12; E_ = way = lambda *a, **k: None
def kind(name, f, near): W.kind(name, f, near=near); G[name] = W.kinds[name]
_src = open(os.path.join(here, 'works.py')).read(); exec(_src[_src.index('def ribbon('):_src.index('def sheet(')])
IRONG, COP, RIMC, OFFL = M('panel', '#33524a', 2.6, wear=.35, dirt=.15), M('steel', '#5b88bd', 3.4, .03, dirt=.03), M('steel', '#2a3f5e', 2.2, dirt=.05), M('plain', '#5f7f8c', 1, .10)
STO, OAK, OAKD, TEAL, DARK, FLOOR = M('ashlar', '#cdbb9c', 2.6, dirt=.12), M('planks', '#8f6a48', 1.5), M('planks', '#5f4630', 1.5), M('planks', '#4f9c94', 1.5, wear=.2), M('steel', '#2c3036', 2.2, dirt=.2), M('planks', '#94704c', 1.4, wear=.5)
def b0(c, s, m, **k): k.setdefault('bevel', 0); W.box(c, s, m, **k)
T_, H_ = 3.5, 24.; X_, Z0_, Z1_ = 4.3, -3.9, 7.3; hx, hz0, hz1 = 1.75, T_ + .05, T_ + 2.75
def tower(w):
    b0((0, 0, 0), (7.9, 1.0, 7.9), STO); b0((0, -3, 0), (7., H_ + 3, 7.), STO)
    for y in (7.6, 15.6): b0((0, y, 0), (7.3, .35, 7.3), STO)
    if not w.low:
        for sx in (1, -1):      # corner stones
            for sz in (1, -1):
                for k in range(11): b0((sx * 3.42, 1.3 + k * 2.05, sz * 3.42), (.62 + .3 * (k % 2), .8, .92 - .3 * (k % 2)), STO)
    # the room: its floor reaches out over the face, with a hole where the strip comes up
    b0((0, H_ - .3, (Z0_ + T_) / 2), (X_ * 2, .3, T_ - Z0_), OAK, top=FLOOR)
    for s in (1, -1): b0((s * (hx + X_) / 2, H_ - .3, (hz0 + Z1_) / 2), (X_ - hx, .3, Z1_ - hz0), OAK, top=FLOOR)
    b0((0, H_ - .3, (hz1 + Z1_) / 2), (2 * hx, .3, Z1_ - hz1), OAK, top=FLOOR)
    for x in (-3.9, -2.2, 2.2, 3.9): W.beam((x, H_ - 4.6, T_ - .1), (x, H_ - .45, Z1_ - .5), .36, .36, OAKD, bevel=0); W.beam((x, H_ - .45, T_ - .2), (x, H_ - .45, Z1_), .3, .3, OAKD, bevel=0)
    # walls: boards below, a row of barred windows all round
    def wall(a, b, n):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        with W.at(mx, H_, mz, math.degrees(math.atan2(-(b[1] - a[1]), b[0] - a[0]))):
            b0((0, 0, 0), (L, 1.0, .22), TEAL); b0((0, 3.1, 0), (L, .9, .22), TEAL)
            for i in range(n + 1): b0((-L / 2 + L * i / n, 0, 0), (.3, 4., .32), OAKD)
            for h in (1.0, 3.0): b0((0, h, 0), (L, .12, .34), OAKD)
            for i in range(0, int(L / .42) + 1, 2 if w.low else 1): x = -L / 2 + i * .42; W.beam((x, 1., 0), (x, 3.1, 0), .06, .06, DARK, bevel=0)
    wall((-X_, Z1_), (X_, Z1_), 4); wall((-X_, Z0_), (X_, Z0_), 4); wall((-X_, Z0_), (-X_, Z1_), 5); wall((X_, Z0_), (X_, Z1_), 5)
    zc, zl = (Z0_ + Z1_) / 2, (Z1_ - Z0_) / 2; b0((0, H_ + 3.95, zc), (X_ * 2 + 1., .22, zl * 2 + 1.), OAKD)
    for k in range(9): f = 1 - k / 9.; b0((0, H_ + 4.17 + k * .5, zc), ((X_ * 2 + 1.1) * f + .3, .5, (zl * 2 + 1.1) * f + .3), TILE)
    W.beam((0, H_ + 8.5, zc), (0, H_ + 11.4, zc), .12, .12, DARK, bevel=0)
    # the cage below the hole: bars one sees through and nobody gets through
    CB = H_ - 7.3
    for x0, z0, x1, z1 in ((-hx, T_, -hx, hz1), (hx, T_, hx, hz1), (-hx, hz1, hx, hz1)):
        n = int(math.hypot(x1 - x0, z1 - z0) / .44) // (2 if w.low else 1)
        for i in range(n + 1): t = i / n; W.beam((x0 + (x1 - x0) * t, CB, z0 + (z1 - z0) * t), (x0 + (x1 - x0) * t, H_ - .3, z0 + (z1 - z0) * t), .07, .07, DARK, bevel=0)
        for h in (CB, CB + 2.3, CB + 4.6): W.beam((x0, h, z0), (x1, h, z1), .13, .13, DARK, bevel=0)
    strip([(0, .05, 8.6), (0, .05, T_ + .42), (0, H_ + .12, T_ + .42), (0, H_ + .12, 1.0)], (0, 1, 0), 2.2, r=[1.7, .8], back=.3)
    # inside: a crate with a red cloth, two lamps
    b0((0, H_, -1.9), (1.5, .75, 1.2), OAK); b0((0, H_ + .75, -1.9), (1.66, .08, 1.36), CLOTH('#e5533d'))
    for s in (1, -1): b0((s * 3.95, H_ + 2.5, 1.2), (.34, .06, .06), DARK); W.lathe((s * 3.75, H_ + 2.0, 1.2), [(0, 0), (.13, 0), (.16, .06), (.13, .34), (.05, .44), (0, .46)], WARM.but(glow=.8), 10)
R_, Y_, TH, L_ = 2.45, .35, .5, 26.; BARK, INNER, MOSS, SHROOM, STEM = M('bark', '#8a6e52', 2.4), M('trunk', '#7d5b3c', 2.2), M('grass', '#a9c070', 2.2), M('plain', '#63e0c4', 1, .75), M('plain', '#d9e8d0', 1, .15)
def log(w):
    """0 is the water line at its mouth, it runs to +z. Round, broken open in front, a floor of earth at its end"""
    q = np.random.RandomState(4); n, k = (14, 5) if w.low else (40, 27); a = np.linspace(0, 2 * pi, n + 1); Z = np.linspace(0, L_, k); A, ZZ = np.meshgrid(a, Z); C, S = np.cos(A), np.sin(A)
    lump = lambda s, f, h: h * (np.sin(A * 3 + ZZ * .5 * f + s) * .5 + np.sin(A * 7 - ZZ * .9 * f + 2 * s) * .3 + np.sin(A * 13 + ZZ * 1.7 * f) * .2)
    ro = R_ + TH + .06 + lump(1., 1., .10) * np.minimum(1, ZZ + .4); ri = R_ + .10 - np.abs(lump(3., 1., .09)); z0 = -(.35 + .55 * np.abs(np.sin(A * 2.5 + 1)) * (S > -.1) + .25 * np.sin(A * 9) ** 2) * np.maximum(0, 1 - ZZ / 2.)      # the front is broken, not sawn
    o = n + 1; i, j = [g.ravel() for g in np.meshgrid(np.arange(k - 1), np.arange(n), indexing='ij')]; t = np.r_[np.c_[i * o + j, i * o + j + 1, (i + 1) * o + j + 1], np.c_[i * o + j, (i + 1) * o + j + 1, (i + 1) * o + j]]
    def skin(r, m, inside):
        P = np.stack([C * r, Y_ + S * r, ZZ + z0], -1); du, dv = np.gradient(P, axis=0), np.gradient(P, axis=1); dv[:, 0] = dv[:, -1] = P[:, 1] - P[:, -2]; N = np.cross(dv, du); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; out = np.stack([C, S, 0 * C], -1); sg = np.sign((N * out).sum(-1).mean()); N = N * sg * (-1 if inside else 1); p = P.reshape(-1, 3); f = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); g = (f * out.reshape(-1, 3)[t[:, 0]]).sum(1).mean() > 0; W.mesh(p, t if g != inside else t[:, ::-1], np.c_[(A * R_).ravel(), ZZ.ravel()], m, n=N.reshape(-1, 3)); return P
    O, I = skin(ro, BARK, False), skin(ri, INNER, True)
    for j in range(n): W.quad(tuple(I[0, j]), tuple(I[0, j + 1]), tuple(O[0, j + 1]), tuple(O[0, j]), M('endgrain', '#c79a68', 2.), uv=None)      # broken wood in front
    for z, d in ((L_ - .5, -1), (L_, 1)): v = [(cos(x) * (R_ + (TH if d > 0 else .1)), Y_ + sin(x) * (R_ + (TH if d > 0 else .1)), z) for x in a[:-1]]; W.mesh(v + [(0, Y_, z)], [(n, p, (p + 1) % n)[::d] for p in range(n)], [(x, y) for x, y, _ in v] + [(0, Y_)], INNER if d < 0 else M('endgrain', '#a57e54', 3.))
    b0((0, -2, (21.4 + L_ - .4) / 2), (2 * R_ + .3, 2.5, L_ - .4 - 21.4), M('soil', '#7a6248', 2.4), top=MOSS, bevel=.10)
    # moss on top, stumps of boughs, roots at the back
    for i in range(4 if w.low else 13): z = 1.2 + i * (24 / (4 if w.low else 13)) + q.uniform(-.5, .5); x = q.uniform(-1.5, 1.5); W.blob((x, Y_ + math.sqrt((R_ + TH) ** 2 - x * x) - .10, z), (q.uniform(.7, 1.3), .24, q.uniform(.8, 1.5)), MOSS, i, .25, 1.6, 6 if w.low else 10)
    for x, y, z, dx, dy, dz, r in ((1.9, 2.3, 6, 1.5, 1.4, 1.0, .42), (-2.2, 2.0, 12.5, -1.7, .9, .8, .36), (1.2, 2.9, 17, .7, 1.9, 1.0, .30)): W.pipe([(x, y, z), (x + dx * .5, y + dy * .6, z + dz * .5), (x + dx, y + dy, z + dz)], [r, r * .7, r * .5], BARK, 7 if w.low else 11)
    for i in range(7): x = i / 7 * 2 * pi; W.pipe([(cos(x) * 2.2, Y_ + sin(x) * 2.2, L_ - .6), (cos(x) * 3.3, Y_ + sin(x) * 3.1, L_ + .9), (cos(x + .3) * 4.4, Y_ + sin(x + .3) * 4., L_ + 1.8)], [.7, .42, .12], BARK, 6 if w.low else 10)
    # mushrooms that shine, the way in
    for i in range(11):
        s = 1 if i % 2 else -1; z = 2.6 + i * 1.95; x = pi / 2 - s * q.uniform(.95, 1.5); c = V(cos(x) * (R_ + .02), Y_ + sin(x) * (R_ + .02), z); d = V(-cos(x), -sin(x) * .3 + .8, 0); d = d / np.linalg.norm(d); r = q.uniform(.13, .22); u = np.stack([np.cross(d, V(0, 0, 1)), d, V(0, 0, 1)], 1)
        for e, f in ((0, 1.), (.26, .62)): b = c + V(0, 0, e); W.pipe([b, b + d * .24 * f], .035 * f, STEM, 6); W.lathe(tuple(b + d * .20 * f), [(0, .02), (r * f, 0), (r * f * .86, r * f * .42), (r * f * .4, r * f * .66), (0, r * f * .7)], SHROOM, 10, R=u)
kind('sp_tower', tower, 130); kind('sp_log', log, 90)
if __name__ == '__main__': W.rnd = None; things(G, 'public/spots.bin')
