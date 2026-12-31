# ---- the long run, for the board: from a peak in the west down to the yard, more than a kilometre and a half. Part of snow.py
# where it goes (x, z), then how steep it is and how wide, by the metre
WAY = [(-1352, 40), (-1290, 42), (-1230, 70), (-1165, 95), (-1100, 60), (-1050, 0), (-985, -45), (-915, -35), (-860, 20), (-800, 70), (-735, 75), (-685, 25), (-640, -40), (-575, -75), (-505, -50), (-450, 10), (-385, 40), (-320, 10), (-285, -50), (-245, -105), (-185, -128), (-130, -112), (-85, -108), (-52, -115), (-34, -118)]
STEEP = [(0, .02), (10, .05), (24, .42), (70, .40), (95, .24), (190, .22), (230, .33), (300, .24), (520, .25), (575, .36), (640, .26), (690, .20), (703, .20), (712, .40), (745, .34), (780, .22), (960, .26), (1000, .20), (1110, .22), (1150, .40), (1200, .30), (1262, .16), (1275, .55), (1320, .40), (1360, .26), (1480, .26), (1560, .15), (1640, .07), (1700, .05)]
WIDE = [(0, 9), (40, 15), (100, 22), (290, 20), (330, 16), (400, 20), (640, 21), (690, 13), (740, 14), (790, 9), (950, 8.5), (985, 10), (1110, 10), (1150, 17), (1240, 15), (1330, 17), (1400, 20), (1540, 13), (1640, 9), (1700, 7)]
GAPS = [(702, 13., 24.), (1262, 20., 32.)]; GULLY, CAVE, WOODS, ROLLS = (770, 965), (985, 1100), (415, 655), ((236, 24, 1.3), (264, 24, 1.5), (292, 26, 1.7))
KICKS = [(150, -7, 7, 1.9), (356, 5, 8, 2.5), (1192, -8, 7, 2.2), (1382, 7, 7, 2.2), (1462, -5, 9, 2.8)]       # where the lip is, how far to the left, how wide, how high
class Piste(Run):
    def __init__(s):
        Run.__init__(s, 's2', [(x, 0, z) for x, z in WAY], 21.); k = np.interp(s.s, *zip(*STEEP)); fall = np.r_[0, np.cumsum((k[1:] + k[:-1]) / 2 * np.diff(s.s))]; s.P[:, 1] = 30.1 + fall[-1] - fall; d = np.gradient(s.P, axis=0); s.d = d / np.linalg.norm(d[:, [0, 2]], axis=1, keepdims=True); s.Q = s.P[::24]; s.jumps = GAPS
    def wide(s, l): return np.interp(l, *zip(*WIDE))
    def ice(s, l, P): g = lambda q: np.clip(np.minimum(l - q[0], q[1] - l) / 14, 0, 1); return np.clip(.10 + np.maximum(g(GULLY), g(CAVE)) * .9 + .5 * np.clip(noise(P, .045) * 2 - .5, 0, 1), 0, 1)
    def top(s, x, z):
        D, l, a, y = s.near(x, z); w = s.wide(l); g = np.clip(np.minimum(l - GULLY[0] - 6, GULLY[1] - l) / 22, 0, 1); b = np.abs(a); y = y + np.minimum(np.maximum(b - w * .62, 0) ** 2 * (.05 + .05 * g), 3. + 4.5 * g)
        for at, long, h in ROLLS: y = y + h * np.sin(np.clip((l - at) / long, 0, 1) * pi) ** 2
        y = y + .45 * noise(np.stack([x, 0 * x, z], -1), .07) * np.clip(l / 40, 0, 1) * np.clip((s.len - l) / 60, 0, 1) * (1 - g)
        for at, gap, deep in s.jumps: e = noise(np.stack([a, 0 * a, a * 0 + at], -1), .3) * 1.1; y = y + 2.5 * np.clip((l - at + 11) / 11, 0, 1) ** 2 * (l < at + e) - deep * ((l >= at + e) & (l < at + gap + e))
        return D, l, y
S2 = Piste(); PEAK = S2.P[0] - V(6, 0, 0); print('run', round(S2.len), 'm, from', round(S2.P[0][1]), flush=True)
WEST = [S2]       # every run that lies on it; snow_slopes.py adds the ones for the races
def backridge(x, z):
    """the mountain that carries the run: high beside it here, falling away there, down into the cloud further out"""
    if not len(x): return np.zeros(0)
    Q = np.concatenate([r_.Q for r_ in WEST]); D = np.hypot(x[:, None] - Q[None, :, 0], z[:, None] - Q[None, :, 2]); m = D.min(1); w = np.exp(-(D - m[:, None]) / 14); y = (w * Q[None, :, 1]).sum(1) / w.sum(1); p = np.stack([x, 0 * x, z], -1); wall = 62 * np.clip(noise(p + V(40, 0, 11), .0095) * 2.1 + .16, -.55, 1.3); t = np.clip((m - 26) / 75, 0, 1); t = t * t * (3 - 2 * t)
    return y + 1.5 + wall * t + noise(p, .035) * 9 * t + noise(p, .11) * 2.2 * t - .72 * np.maximum(m - 105 + 25 * noise(p, .02), 0)
def westside(patch):
    for x0 in range(-1720, -240, 40):
        for z0 in range(-560, 680, 40):
            g = np.linspace(0, 40, 9); X, Z = np.meshgrid(x0 + g, z0 + g); d = min(float(r_.near(X, Z)[0].min()) for r_ in WEST)
            if d > 420 or float(ground(X, Z).max()) < -12: continue
            W.group = 'main' if d < 70 else 'far'
            if d < 30: [patch(x0 + i, z0 + j, 16 if float(off(X[:5, :5] + i, Z[:5, :5] + j).min()) < 5 else 8, 20.) for i in (0, 20) for j in (0, 20)]
            else: patch(x0, z0, 8 if d < 130 else 4, 40.)
    W.group = 'main'
def along(l, a=0., S=S2):
    """a point of a run: l metres down it, a metres to the left, and which way it goes there"""
    i = min(len(S.P) - 1, int(l / S.s[1])); d = S.d[i]; x, z = S.P[i][0] + d[2] * a, S.P[i][2] - d[0] * a; return x, gy(x, z), z, math.degrees(math.atan2(d[0], d[2]))
# ---- the lift: it leaves the village into a cloud and comes out of it below the peak
LIFTA = [(-82, 99.4, 63.5), (-112, 110, 70), (-150, 130, 79), (-188, 151, 89)]; LIFTB = [(-1458, PEAK[1] - 20, 16), (-1431, PEAK[1] + 12, 23), (-1396, PEAK[1] + 12, 33), (PEAK[0] - 6, PEAK[1] + 3.4, PEAK[2] + 3)]
def run_ents():
    k = np.arange(0, len(S2.P), 8); w = lambda l: round(float(S2.wide(l)), 1)
    E_('slide', 0, 0, 0, id='s2', pts=np.round(S2.P[k], 2).tolist(), w=S2.w, wide=[w(S2.s[i]) for i in k], jumps=[[a, b] for a, b, _ in GAPS], coins=[[30, 90, 0, 0], [118, 146, -7, -7], [158, 172, -7, -7, 2.4], [240, 318, 0, 0], [330, 352, 5, 5], [366, 384, 5, 5, 3.2], [425, 640, 0, 0, 0, 9], [706, 712, 0, 0, 2.], [790, 860, 5.5, 5.5], [880, 950, -5.5, -5.5], [1000, 1090, 0, 0, 0, 4], [1160, 1188, -8, -8], [1202, 1218, -8, -8, 2.8], [1266, 1279, 0, 0, 2.2], [1350, 1378, 7, 7], [1392, 1408, 7, 7, 2.8], [1430, 1458, -5, -5], [1474, 1494, -5, -5, 3.4], [1520, 1600, 0, 0, 0, 3]], checks=[8, 330, 640, 975, 1205])
    E_('seat', -80.4, 96, 65.5, 270, up=LIFTA, top=LIFTB)
ORG, BLU, WHT = M('plain', '#f0702a'), M('plain', '#2f62c9'), M('plain', '#f6efe2')
def poles(S, clear=()):
    """along both sides, so that one sees where it goes and how fast it is"""
    for i, l in enumerate(np.arange(30, S.len - 60, 24)):
        if any(a - 3 < l < a + g + 3 for a, g, _ in S.jumps) or any(a - 4 < l < b + 4 for a, b in clear): continue
        for sg in (-1, 1): x, y, z, _ = along(l, sg * float(S.wide(l)) * 1.02, S); W.cyl((x, y - .4, z), .055, 2.3, ORG if sg > 0 else BLU, 7, solid=False); W.cyl((x, y + 1.35, z), .062, .22, WHT, 7, solid=False)
def ramps(S, KICKS):
    """ramps of planks with a red lip"""
    for l, a, w, h in KICKS:
        L, n = 9., 9; x, _, z, yw = along(l - L, a, S); g = np.linspace(0, 1, n + 1); d = V(math.sin(math.radians(yw)), 0, math.cos(math.radians(yw))); e = V(d[2], 0, -d[0]); y1 = along(l, a, S)[1]; base = [gy(*(V(x, 0, z) + d * L * t)[[0, 2]]) for t in g]; C = [V(x, 0, z) + d * L * t + V(0, b_ - .12 + (h + .12) * t ** 1.8, 0) for t, b_ in zip(g, base)]
        for i in range(n):
            p, q = C[i], C[i + 1]; m = REDR.but(layer='plain') if i == n - 1 else TIMB; W.quad(p - e * w / 2, q - e * w / 2, q + e * w / 2, p + e * w / 2, m) if np.cross(q - p, e)[1] > 0 else W.quad(p + e * w / 2, q + e * w / 2, q - e * w / 2, p - e * w / 2, m)
            for sg in (-1, 1): s_ = e * sg * w / 2; f_ = [p + s_, q + s_, q + s_ - V(0, h + 1.5, 0), p + s_ - V(0, h + 1.5, 0)]; W.quad(*f_, TIMBD, solid=False); W.quad(*f_[::-1], TIMBD, solid=False)
        b_ = C[-1]; f_ = [b_ + e * w / 2, b_ - e * w / 2, b_ - e * w / 2 - V(0, h + 1.5, 0), b_ + e * w / 2 - V(0, h + 1.5, 0)]; W.quad(*f_, TIMBD, solid=False); W.quad(*f_[::-1], TIMBD, solid=False)
        for sg in (-1, 1): r_ = b_ + e * sg * (w / 2 + .3); W.cyl((r_[0], r_[1] - h - 1, r_[2]), .07, h + 3.4, WHT, 8, solid=False); pennant(r_ + V(0, 1.4, 0), d, ORG)
def gapflags(S):
    """flags at the edges of the great gaps"""
    for at, gap, _ in S.jumps:
        for sg in (-1, 1):
            for k in (.55, .9): x, y, z, yw = along(at - 3, sg * k * float(S.wide(at)), S); W.cyl((x, y - .3, z), .07, 3.6, WHT, 8, solid=False); pennant(V(x, y + 2.3, z), V(math.sin(math.radians(yw)), 0, math.cos(math.radians(yw))), REDR.but(layer='plain'))
def dress_run():
    poles(S2, [CAVE]); ramps(S2, KICKS); gapflags(S2)
    # the cave of ice
    n, m = 58, 26; ls = np.linspace(*CAVE, n); t = np.linspace(-.16 * pi, 1.16 * pi, m); rr = 13.5
    def shell(R, up, seed, rough):
        P = []
        for l in ls: i = min(len(S2.P) - 1, int(l / S2.s[1])); d = S2.d[i]; c = S2.P[i]; e = V(d[2], 0, -d[0]); q = np.array([c + e * math.cos(a) * R + V(0, math.sin(a) * R * .78 + up, 0) for a in t]); o = q - c; o /= np.linalg.norm(o, axis=1, keepdims=True); P.append(q + o * (noise(q, .16) * rough + noise(q, .5) * rough * .35)[:, None])
        return np.array(P)
    I_, J_ = [q.ravel() for q in np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij')]; o = I_ * m + J_; T_ = np.r_[np.c_[o, o + 1, o + m + 1], np.c_[o, o + m + 1, o + m]]; A = np.c_[np.repeat(ls, m), np.tile(t * rr, n)]
    def skin(P, m_, sg, **k):
        du, dv = np.gradient(P, axis=0), np.gradient(P, axis=1); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; c = P.mean(1, keepdims=True); N *= sg * np.sign((N * (P - c)).sum(2, keepdims=True)); f = P.reshape(-1, 3); t_ = T_ if (np.cross(f[T_[0][1]] - f[T_[0][0]], f[T_[0][2]] - f[T_[0][0]]) @ N.reshape(-1, 3)[T_[0][0]]) > 0 else T_[:, ::-1]; W.mesh(f, t_, A, m_, n=N.reshape(-1, 3), **k)
    IN, OUT = shell(rr, -.6, 1, 1.9), shell(rr + 2.6, -.6, 1, 1.9); skin(IN, ICE.but(tint='#9fd4f4' and rgb('#a6d8f6')), -1); skin(OUT, SNOWP, 1)
    for k, sg in ((0, -1), (-1, 1)):
        for j in range(m - 1): f_ = [IN[k][j], IN[k][j + 1], OUT[k][j + 1], OUT[k][j]]; W.quad(*f_, ICE, solid=False); W.quad(*f_[::-1], ICE, solid=False)
    # lanterns along both walls, so that the ice glows and one sees the floor
    GLOW = M('plain', '#ffd48a', 2, .55)
    for i, l in enumerate(np.arange(CAVE[0] + 9, CAVE[1] - 4, 13)):
        for sg in (-1, 1): x, y, z, _ = along(l, sg * 11.2); W.cyl((x, y - .3, z), .06, 2.5, TIMBD, 7, solid=False); W.box((x, y + 2.35, z), (.42, .5, .42), GLOW, bevel=.05, solid=False); W.box((x, y + 2.68, z), (.56, .14, .56), TIMBD, solid=False); W.light(x - 0, y + 2.4, z, '#ffd6a4', 8.)
        x, y, z, _ = along(l + 6, 0); W.light(x, y + 6.5, z, '#fff0e0', 15.)
    # trees: thick beside it, and in the woods also on it, but never on the line of the washers
    q = np.random.RandomState(31); K = []
    def plant(l, a, s, k):
        x, y, z, _ = along(l, a)
        if any((x - b) ** 2 + (z - c) ** 2 < 10 for b, c in K[-260:]): return
        K.append((x, z))
        if any(float((n_ := r_.near(np.array([x]), np.array([z])))[0][0]) < float(r_.wide(n_[1][0])) * 1.2 + 1 for r_ in WEST[1:]): return
        W.put(f'pine{k % 4}', x, y, z, k * 77 % 360, s, ('#ffffff', '#e8f4ea', '#f4ecdc')[k % 3]); D = S2.near(np.array([x]), np.array([z]))
        if D[0][0] < float(S2.wide(D[1][0])) * 1.5 + 6 or steep(x, z) < .95: tree(x, y, z, s * .8)
    for k in range(3400):
        l, sg = q.uniform(45, S2.len - 150), q.choice((-1, 1)); a = float(S2.wide(l)) * 1.22 + 1.5 + q.uniform(0, 1) ** 1.7 * 75
        if CAVE[0] - 8 < l < CAVE[1] + 8 and a < 21 or any(at - 5 < l < at + g + 5 and a < 30 for at, g, _ in GAPS): continue
        x, y, z, _ = along(l, sg * a); D = S2.near(np.array([x]), np.array([z]))
        if D[0][0] < float(S2.wide(D[1][0])) * 1.2 + 1 or was(steep, x, z) > 1.1 or q.uniform() > .22 + 1.1 * noise(V(x, 0, z)[None], .03)[0] + .35 * (WOODS[0] - 30 < l < WOODS[1] + 20) or len(K) > 900: continue
        plant(l, sg * a, q.uniform(.9, 2.1), k)
    print('pines on the run', len(K), flush=True); K.clear()
    for l in np.arange(WOODS[0] + 12, WOODS[1] - 14, 8.5):
        c = 9 * math.sin((l - 425) * .042); w = float(S2.wide(l)) * .9; L_ = [a for a in np.arange(-w, w, 1.) + q.uniform(-.5, .5) if abs(a - c) > 5.2]; [plant(l + q.uniform(-3, 3), a, q.uniform(1.0, 1.6), int(l * 7 + a * 3)) for a in q.choice(L_, 2, replace=False)]
    print('and in the way', len(K), flush=True)
    for l, a in ((62, 6), (108, 12), (205, -9), (212, 8), (395, -11), (745, 6), (760, -7), (1140, 6), (1175, 9), (1335, -9), (1412, -10), (1505, 6), (1530, -6)): x, y, z, yw = along(l, a); man(x, y, z, yw + 180, 1.15)
    x, y, z, _ = along(1200, -8); E_('lost', x, y + 4.4, z, id='s_sledge')
    # ---- the lift: posts, a wheel at each end, the rope
    IRON = M('steel', '#59636e', 1.5)
    for pts, end in ((LIFTA, 0), (LIFTB, -1)):
        R_ = through(pts); [W.pipe(R_ + V(0, 0, s_ * 1.3), .035, IRON, 5, solid=False) for s_ in (-1, 1)]; x, y, z = pts[end]; b = gy(x, z); W.box((x, b - 1, z), (.7, y - b + 1.6, .7), TIMB); W.cyl((x, y - .12, z), 1.42, .24, REDR.but(layer='plain'), 28, solid=False); W.box((x, y + .3, z), (3.6, .35, 3.6), TIMBD, solid=False); W.box((x, y + .65, z), (4., .28, 4.), SNOWP, solid=False)
        for f in (.36, .7): p = R_[int(len(R_) * f)]; b = gy(p[0], p[2]); W.beam((p[0], max(b - 1, p[1] - 60), p[2]), (p[0], p[1] + .3, p[2]), .5, .5, TIMB, solid=False); W.beam((p[0], p[1] + .25, p[2] - 1.7), (p[0], p[1] + .25, p[2] + 1.7), .3, .3, TIMB, solid=False)
    signs.made(W, 'UP', (-83.5, 99.0, 67.4), .56, '#8e2f22', '#ffe6a8', 70, kind='tag', w=2.6, hb=.9, wood='#d9a771')
    # ---- what the game moves about: one chair, and the board (an ironing board)
    W.group = 'own:chair'
    with W.set(solid=False), W.at(560, 0, 0):
        W.cyl((0, -2.3, -.32), .035, 2.4, IRON, 8); W.box((0, .02, -.1), (.16, .22, .5), IRON); W.box((0, -2.42, -.02), (1.5, .09, .56), REDR.but(layer='planks'), bevel=.02); [W.box((0, -2.2 + i * .24, -.30), (1.5, .16, .06), REDR.but(layer='planks'), bevel=.02) for i in range(3)]; [W.box((s_ * .74, -2.36, -.02), (.05, .34, .5), IRON) for s_ in (-1, 1)]; W.box((0, -1.62, -.2), (1.5, .07, .1), SNOWP)
    # two straps from his back to the board that hangs beside Dennis: where his chest is the middle (src/gfx/ironing.js)
    W.group = 'own:boardstrap'
    with W.set(solid=False), W.at(640, 0, 0): [W.beam((.10, y0, -.13), (.335, y1, -.475), .018, .055, M('plain', '#5a3420'), bevel=0) for y0, y1 in ((.13, .27), (-.10, .02))]
    W.group = 'own:board'
    with W.set(solid=False), W.at(620, 0, 0):
        u = np.linspace(-.80, .86, 27); hw = lambda t: .205 * np.sqrt(np.clip(1 - np.clip((np.abs(t + .05) - .42) / np.where(t > -.05, .50, .34), 0, 1) ** 2.2, 0, 1)) * np.where(t > .1, 1 - .30 * np.clip((t - .1) / .76, 0, 1), 1) + .012; hy = lambda t: .30 * np.clip((t - .60) / .26, 0, 1) ** 2 * .45 + .10 * np.clip((-t - .62) / .18, 0, 1) ** 2
        for i in range(26):
            a, b = u[i], u[i + 1]; wa, wb, ya, yb = float(hw(a)), float(hw(b)), float(hy(a)), float(hy(b)); col = M('canvas', ('#1f8f96', '#f7ead0')[(i // 2) % 2], .8) if 2 < i < 24 else M('plain', '#f0702a'); th = .045
            W.quad((-wa, ya + th, a), (-wb, yb + th, b), (wb, yb + th, b), (wa, ya + th, a), col); W.quad((wa, ya, a), (wb, yb, b), (-wb, yb, b), (-wa, ya, a), IRON); W.quad((wa, ya, a), (wa, ya + th, a), (wb, yb + th, b), (wb, yb, b), M('plain', '#f0702a')); W.quad((-wb, yb, b), (-wb, yb + th, b), (-wa, ya + th, a), (-wa, ya, a), M('plain', '#f0702a'))
        for z_ in (-.27, .27): W.box((0, .045, z_), (.36, .035, .11), M('plain', '#2a2c33'), bevel=.01)
    W.group = 'main'
def pennant(p, d, m):
    e = V(d[2], 0, -d[0]); a, b, c = p + V(0, 1, 0), p + V(0, .35, 0), p + V(0, .68, 0) - d * 1.3 + e * .15; W.mesh([a, b, c], [[0, 1, 2]], [(0, 0), (0, 1), (1, .5)], m, solid=False); W.mesh([a, b, c], [[0, 2, 1]], [(0, 0), (0, 1), (1, .5)], m, solid=False)
