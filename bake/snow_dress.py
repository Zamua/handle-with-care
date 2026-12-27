# ---- pines, snowmen, lost things. Part of snow.py
W.group = 'main'; q = np.random.RandomState(12); PINES = []
def steep(x, z): return math.hypot(gy(x + 1, z) - gy(x - 1, z), gy(x, z + 1) - gy(x, z - 1)) / 2
for k in range(5200):
    x, z = q.uniform(-185, 150), q.uniform(-185, 150); R = math.hypot(x, z)
    if R > 190 or R < 47 or abs(R - RING) < 5.5 or abs(z + 124) < 9 and x > -45 or (x > 8 and z < -96): continue
    d = float(off(np.array([x]), np.array([z]))[0]); c = noise(V(x, 0, z)[None], .045)[0]
    if d < 2.6 or q.uniform() > (.62 if d < 16 else .16) * (.45 + 1.2 * c) or any((x - a) ** 2 + (z - b) ** 2 < 9.6 for a, b in PINES[-900:]): continue
    if climb_near(np.array([x]), np.array([z]))[0][0] < 7.5: continue
    if gy(x, z) < 14 or steep(x, z) > 1.15 or len(PINES) >= 330: continue
    PINES.append((x, z)); s = q.uniform(.8, 1.9)
    y = gy(x, z); W.put(f'pine{k % 4}', x, y, z, k * 77 % 360, s, ('#ffffff', '#e8f4ea', '#f4ecdc')[k % 3])
    if d < 45: tree(x, y, z, s)
print('pines', len(PINES), flush=True)
def man(x, y, z, a, s=1.): E_('snowman', x, y, z, a, sc=s)
man(16, 106, 107.4, 200); man(33, 106, 108, 215, 1.2); man(-70, 96, 91.6, 170); man(-83, 96, 82, 110, 1.15); man(-56.5, 96, 92.4, 190, .8); man(12.4, 30, -111, 240); man(-32, 30, -131, 60, 1.1); man(-9, 150.7, 36, 150, .9)
p = S2.P[int(262 / .5)]; e = S2.d[int(262 / .5)]; E_('lost', p[0] + e[2] * 3.4, p[1] + .7, p[2] - e[0] * 3.4, id='s_sledge')
for id_, x, y, z in (('s_carrot', 37, 106.4, 105), ('s_mitten', -62, 96, 94.4), ('s_globe', -40.4, 96, 64), ('s_ticket', -54.6, 96, 61), ('s_skate', -14, 32.65, -108.6), ('s_lamp', 9, 30, -136.6), ('s_bell', 90, 30, -121.8), ('s_scarf', 2.3, T0 + 5, 57), ('s_flask', 0, T0 + 4.05, -13), ('s_cushion', -1.6, T0 + 3.25, -24), ('s_goggles', 9.8, 150.7, 36.4)): E_('lost', x, y, z, id=id_)
# ---- the great round door they came out of, in the side of the mountain
def greatdoor(x, y, z, r=5.4):
    ST_, DK = M('panel', '#8796a8', 2.6, wear=.4), M('plain', '#0c1016')
    with W.at(x, y, z):
        W.lathe((0, 0, -9), [(r + 1.5, 0), (r + 1.5, 9.4), (r + 1.2, 9.9), (r + .1, 9.9), (r, 9.7), (r, 7.2)], ST_, 48, R=rot(90)); W.lathe((0, 0, -1.8), [(r, .02), (0, .03)], DK, 40, R=rot(90)); W.lathe((0, 0, -1.8), [(r - .02, 2.6), (r - .02, 0)], M('plain', '#1a222c'), 48, R=rot(90)) if False else None
        for k in range(16): a_ = k * pi / 8; W.lathe((sin(a_) * (r + .75), cos(a_) * (r + .75), .88), [(.24, 0), (.22, .16), (0, .2)], BRASS, 10, R=rot(90), solid=False)
        [W.blob((s * (r * .8), -r - .4, 1.4), (3.4, 1.6, 2.4), SNOWP, 60 + s, .2, 1.4, 14, solid=False) for s in (-1, 1)]; W.blob((0, r + 1.5, -2.4), (r * 1.1, 1.1, 3.), SNOWP, 63, .2, 1.4, 18, solid=False)
        with W.at(r + 1.1, 0, 1.4, 82):      # the leaf, swung open
            W.lathe((-r, 0, 0), [(0, -.5), (r - .5, -.5), (r - .1, -.1), (r - .1, .4), (r - .6, .6), (r * .45, .62), (r * .42, .9), (0, .92)], ST_, 48, R=rot(90)); [W.box((-r, -.2, .62), (r * 1.7, .4, .3), M('panel', '#e0b13a', 2.), R=rot(0, 0, a_), solid=False) for a_ in (0, 90)]; W.lathe((-r, 0, .9), [(1.3, 0), (1.3, .2), (1.05, .2), (1.05, 0)], BRASS, 28, R=rot(90), solid=False)
greatdoor(32, 111.4, 81.2)
# ---- for the last scene: a flat wagon with a poster, and two balloons. Each round its own middle, far away from everything
W.group = 'own:poster'
with W.set(solid=False), W.at(500, 0, 0):
    wagon(0, 10., 5.6, y=0.); W.box((2.75, .3, 0), (.10, 2.5, 4.4), TIMBD, bevel=.02); W.quad((2.82, .45, 1.95), (2.82, .45, -1.95), (2.82, 2.65, -1.95), (2.82, 2.65, 1.95), M('plain', '#f6e7bd')); W.quad((2.83, .50, 1.9), (2.83, .50, -1.9), (2.83, .62, -1.9), (2.83, .62, 1.9), M('plain', '#c8402f')); W.quad((2.83, 2.5, 1.9), (2.83, 2.5, -1.9), (2.83, 2.62, -1.9), (2.83, 2.62, 1.9), M('plain', '#c8402f'))
    text('BIG SALE', (2.85, 2.05, 0), .60, M('plain', '#c8402f'), 90); text('TODAY', (2.85, 1.38, 0), .42, M('plain', '#1f3550'), 90); text('IN THE CLOUDS', (2.85, .88, 0), .32, M('plain', '#1f3550'), 90); [W.box((x_, 0, z_), (1.1, .9, 1.1), WOODP if 'WOODP' in globals() else TIMB, a=x_ * 40, bevel=.04) for x_, z_ in ((-1.4, 3.6), (-1.7, -3.4))]
def balloon(x, r, ca, cb, bw, gild=False):
    """the bag, ropes and a basket whose floor is at 0"""
    with W.set(solid=False), W.at(x, 0, 0):
        H_ = bw * 1.0 + 2.2; n, m = 32, 15; t, a = np.meshgrid(np.linspace(0, 1, m), np.linspace(0, 2 * pi, n + 1), indexing='ij'); R_ = r * np.where(t > .42, np.sqrt(np.clip(1 - ((t - .42) / .58) ** 2, 0, 1)), .16 + .84 * np.sin(np.clip(t / .42, 0, 1) * pi / 2) ** 1.15); bul = 1 + .035 * np.abs(np.sin(a * n / 4)); Yb = H_ + t * r * 2.25; P = np.stack([np.sin(a) * R_ * bul, Yb, np.cos(a) * R_ * bul], -1); dt_, da = np.gradient(P, axis=0), np.gradient(P, axis=1); da[:, 0] = da[:, -1] = (P[:, 1] - P[:, -2]) / 2; N = np.cross(dt_, da); N[-1] = (0, 1, 0); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9
        for c, k0 in ((ca, 0), (cb, 1)):
            J_ = [j for j in range(n) if (j // 2) % 2 == k0]; I_, J_ = [v.ravel() for v in np.meshgrid(np.arange(m - 1), J_, indexing='ij')]; o = I_ * (n + 1) + J_; T_ = np.r_[np.c_[o, o + 1, o + n + 2], np.c_[o, o + n + 2, o + n + 1]]; W.mesh(P.reshape(-1, 3), T_, np.c_[a.ravel() * r, t.ravel() * r * 2.4], M('cloth', c, 1.6), n=N.reshape(-1, 3)); W.mesh(P.reshape(-1, 3) * V(.99, 1, .99), T_[:, ::-1], np.c_[a.ravel() * r, t.ravel() * r * 2.4], M('cloth', c, 1.6), n=-N.reshape(-1, 3))
        h = bw / 2; WK = M('wicker', '#c89a5c', 1.4); [W.box((s * h, 0, 0), (.12, 1.0, bw), WK, bevel=.03) for s in (-1, 1)]; [W.box((0, 0, s * h), (bw, 1.0, .12), WK, bevel=.03) for s in (-1, 1)]; W.box((0, -.1, 0), (bw, .14, bw), TIMBD); [W.beam((s * h, 1.02, -h), (s * h, 1.02, h), .2, .14, BRASS if gild else TIMB) for s in (-1, 1)]; [W.beam((-h, 1.02, s * h), (h, 1.02, s * h), .2, .14, BRASS if gild else TIMB) for s in (-1, 1)]
        [W.pipe([(sx * h, 1.05, sz * h), (sx * r * .17 * .72, H_ + .1, sz * r * .17 * .72)], .03, TIMBD, 5) for sx in (-1, 1) for sz in (-1, 1)]; W.lathe((0, H_ - .75, 0), [(.0, 0), (.22, 0), (.26, .3), (.12, .42), (0, .42)], BRASS, 12); [W.lathe((sx * (h + .16), .35, sz * h * .5), [(0, 0), (.16, .05), (.2, .3), (.1, .5), (0, .52)], M('canvas', '#cdbb93', 1.), 10) for sx in (-1, 1) for sz in (-1, 1)]
        if gild: W.lathe((0, H_ + r * 2.25 - .1, 0), [(.5, 0), (.3, .5), (.12, .7), (.3, 1.1), (0, 1.5)], BRASS, 14); W.lathe((0, H_ + r * .92, 0), [(r * 1.045, 0), (r * 1.06, .3), (r * 1.045, .6)], M('plain', '#e8c04a'), 40)
W.group = 'own:balA'; balloon(700., 5.2, '#7a3fa0', '#f0d9a0', 2.6, True)
W.group = 'own:balB'; balloon(800., 3.4, '#d8432f', '#f4ead2', 1.7)
W.group = 'main'
