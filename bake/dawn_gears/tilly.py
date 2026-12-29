# The three small islands off the quay, which Big Tilly carries on her shoulders and on her head, what men have left sticking in her, and the pieces one climbs on. The islands' heights, coarser, go to the rules (src/places/dawn/tilly_ground.js): python3 bake/tilly_ground.py
exec(open(here + '/tilly_isles.py').read())
def loft(w, rings, m, tint=None, close=False, uvs=1.):
    """a skin over rings of points (each n x 3), smooth all over"""
    n = len(rings[0]); V_ = np.concatenate(rings); i, j = [q.ravel() for q in np.meshgrid(np.arange(len(rings) - 1), np.arange(n), indexing='ij')]; j1 = (j + 1) % n; T = np.r_[np.c_[i * n + j, (i + 1) * n + j, (i + 1) * n + j1], np.c_[i * n + j, (i + 1) * n + j1, i * n + j1]]; F = np.cross(V_[T[:, 1]] - V_[T[:, 0]], V_[T[:, 2]] - V_[T[:, 0]]); ok = np.linalg.norm(F, axis=1) > 1e-7; T, F = T[ok], F[ok]; N = np.zeros_like(V_)
    for c in range(3): np.add.at(N, T[:, c], F)
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; up = np.abs(N[:, 1]).mean() > .55; L = np.concatenate([np.full(n, k * 1.) for k in range(len(rings))]); a = np.tile(np.arange(n) / n, len(rings)); per = np.linalg.norm(np.roll(rings[0], 1, 0) - rings[0], axis=1).sum()
    ti = None if tint is None else np.broadcast_to(tint, V_.shape); fn = np.abs(N[T].mean(1)); gr = np.full(len(T), 1) if up else np.where(fn[:, 1] > .8, 1, np.where(fn[:, 0] > fn[:, 2], 0, 2))       # each side gets the picture from straight ahead, or it is stretched where a side looks between x and z
    for g in np.unique(gr): u, inv = np.unique(T[gr == g], return_inverse=True); q = V_[u]; w.mesh(q, inv.reshape(-1, 3), np.c_[q[:, 2] if g == 0 else q[:, 0], q[:, 2] if g == 1 else q[:, 1]] * uvs, m, n=N[u], tint=None if ti is None else ti[u])
def isle_(k):
    def f(w):
        lo = w.low; I = ISLES[k]; ax, az = I['a']; nr, na = (10, 34) if lo else (34, 120); e = .8       # rings of points: the shore is a smooth line all round
        rr = np.linspace(0, 1, nr + 1) ** .85; X, Z = [q.ravel() for q in (rr[:, None] * ax * np.sin(np.arange(na) / na * 2 * pi), rr[:, None] * az * np.cos(np.arange(na) / na * 2 * pi))]
        wv = lambda t: 1 + .055 * noise(np.stack([np.sin(t) * 2.2 + k * 3, np.cos(t) * 2.2, 0 * t], -1)) + .03 * noise(np.stack([np.sin(t) * 6 + k, np.cos(t) * 6, 0 * t], -1))       # its shore is no ellipse
        def at(x, z):
            n = np.stack([isle_h(k, x - e, z) - isle_h(k, x + e, z), np.full(x.shape, 2 * e), isle_h(k, x, z - e) - isle_h(k, x, z + e)], -1); return np.stack([x, isle_h(k, x, z), z], -1), n / np.linalg.norm(n, axis=-1, keepdims=True)
        P, N = at(X, Z); q_ = 1 + (wv(np.arctan2(X / ax, Z / az)) - 1) * np.clip((np.hypot(X / ax, Z / az) - .6) / .4, 0, 1) ** 2; P[:, 0] *= q_; P[:, 2] *= q_; i, j = [q.ravel() for q in np.meshgrid(np.arange(nr), np.arange(na), indexing='ij')]; j1 = (j + 1) % na; a, b, c, d = i * na + j, (i + 1) * na + j, (i + 1) * na + j1, i * na + j1; T = np.r_[np.c_[a, b, c], np.c_[a, c, d][i > 0]]
        # what is rock, sand and grass: a number at every point, and the triangles are cut along its zero, so the edges between them are lines and not teeth
        nz_ = noise(P * .11 + k); wob = noise(P * .35 + 4 + k); E = 1.5; flat = 2 * E / np.sqrt((isle_h(k, P[:, 0] + E, P[:, 2]) - isle_h(k, P[:, 0] - E, P[:, 2])) ** 2 + (isle_h(k, P[:, 0], P[:, 2] + E) - isle_h(k, P[:, 0], P[:, 2] - E)) ** 2 + 4 * E * E); C3 = np.c_[flat - .62 + .04 * wob, -.9 + .5 * wob - P[:, 1], np.full(len(P), 9.)]
        def cut(V_, T_, f, keep):
            """V_: rows of points (x y z, normal, numbers), only where column f is above 0 (keep 1) or below (-1)"""
            s = V_[:, f] * keep; out, new = [], []; m = len(V_); t = s[T_]; full = (t > 0).all(1); out.append(T_[full])
            for q in T_[(t > 0).any(1) & ~full]:
                poly = []
                for u in range(3):
                    p0, p1 = q[u], q[(u + 1) % 3]
                    if s[p0] > 0: poly.append(p0)
                    if (s[p0] > 0) != (s[p1] > 0): g = s[p0] / (s[p0] - s[p1]); new.append(V_[p0] * (1 - g) + V_[p1] * g); poly.append(m + len(new) - 1)
                for u in range(1, len(poly) - 1): out.append(np.array([[poly[0], poly[u], poly[u + 1]]]))
            return (np.r_[V_, np.array(new)] if new else V_), np.concatenate(out)
        W_ = np.c_[P, N, C3, np.clip(1 + .10 * nz_, .8, 1.2)]; S_, Ts = cut(W_, T, 6, -1); F_, Tf = cut(W_, T, 6, 1); A_, Ta = cut(F_, Tf, 7, 1); G_, Tg = cut(F_, Tf, 7, -1)
        # rubble along the foot of the rocks, where it meets the sand
        E_ = np.sort(np.r_[Ts[:, [0, 1]], Ts[:, [1, 2]], Ts[:, [2, 0]]], 1); z_ = np.abs(S_[:, 6]) < 1e-6; E_ = E_[z_[E_].all(1)]; E_ = E_[(S_[E_, 7] > -.6).all(1)] if len(E_) else E_; q0 = np.random.RandomState(60 + k); last = []
        for u in (E_[q0.permutation(len(E_))] if len(E_) else []):
            p = S_[u, :3].mean(0); s = q0.uniform(.28, .75)
            if len(last) >= (14 if lo else 60) or math.hypot(p[0], p[2]) < ISLES[k]['open'] or any(np.hypot(p[0] - l[0], p[2] - l[2]) < (1.6 if lo else .75) for l in last): continue
            last.append(p); w.blob((p[0], p[1] - .12 * s, p[2]), (s * 1.25, s * .75, s), M('rock', '#a89c8a', 2.2, wear=.2), len(last), .3, 1.5, 6 if lo else 8)
        for m, Q_, t, tint, side in ((M('cliff', '#ffffff', 5.0, dirt=.1), S_, Ts, V(.80, .74, .66), 1), (M('sand', '#ffffff', 3.4), A_, Ta, V(.86, .80, .66), 0), (M('grass', '#ffffff', 3.0), G_, Tg, V(.80, .92, .55), 0)):
            if not len(t): continue
            fn = np.abs(Q_[t][:, :, 3:6].mean(1)) * V(1, .8, 1); gr = fn.argmax(1) if side else 0 * t[:, 0]       # rock: each side gets the picture from straight ahead, or it is stretched where a side looks between x and z
            for g_ in np.unique(gr):
                u, inv = np.unique(t[gr == g_], return_inverse=True); p = Q_[u, :3]; n = Q_[u, 3:6]; n = n / np.linalg.norm(n, axis=1, keepdims=True); uv = np.c_[p[:, 2] if g_ == 0 else p[:, 0], p[:, 2] if g_ == 1 else p[:, 1]] if side else p[:, [0, 2]]; w.mesh(p, inv.reshape(-1, 3), uv, m, n=n, tint=tint * Q_[u, 9:10], wet=None if side else np.clip((-1.2 - p[:, 1]) / 2, 0, 1))
        q = np.random.RandomState(20 + k); h1 = lambda x, z: float(isle_h(k, np.array(float(x)), np.array(float(z))))
        for _ in range(4 if lo else 13):          # boulders where the cliffs end
            t = q.uniform(0, 6.28); r_ = q.uniform(.62, .93); x, z = math.sin(t) * ax * r_, math.cos(t) * az * r_; s = q.uniform(.7, 1.9)
            if math.hypot(x, z) < ISLES[k]['open'] + 1.5 or h1(x, z) > 7: continue
            w.blob((x, h1(x, z) - .2 * s, z), (s * 1.2, s * .8, s), M('rock', '#a89c8a', 2.2, wear=.2), int(t * 9), .3, 1.5, 10)
        # what holds it up: rock that runs in under the turf, with weed and roots hanging from the rim, because now one looks up at it
        th = np.arange(na) / na * 2 * pi; sh = [(1., 0.), (1.02, -.7), (1.01, -1.9), (.96, -3.4), (.88, -4.6), (.70, -5.8), (.42, -6.7), (.0, -7.)] if k == 1 else [(1., 0.), (1.03, -.9), (1.045, -2.6), (1.02, -4.8), (1.04, -7.2), (.99, -9.6), (.95, -12.), (.84, -14.8), (.66, -17.), (0., -18.)]; R_, C_ = [], []
        for u, (q_, y_) in enumerate(sh):
            x, z = ax * q_ * np.sin(th) * wv(th), az * q_ * np.cos(th) * wv(th); g_ = lambda f, s_: noise(np.stack([x * f, np.full(na, u * 1.3 * f * 4 + k + s_), z * f], -1)); o = (g_(.16, 0) + .6 * g_(.42, 5)) * (u > 0); f_ = 1 + (.045 if k == 1 else .075) * o * (q_ > .1); y0 = isle_h(k, ax * np.sin(th), az * np.cos(th)); R_.append(np.stack([x * f_, y0 * max(0, 1 - u * .3) - 3.4 * min(1, u * .3) + y_ + 1.1 * o * (u > 1) - 1.6 * np.clip(g_(.5, 9), 0, 2) * (k == 1 and u in (3, 4)), z * f_], -1)); mo = np.clip((.75 - u * .13 if k == 1 else .8 - u * .055) + .45 * g_(.3, 2), 0, 1)[:, None]; C_.append(V(.80, .76, .68) * (1 - mo) + V(.50, .66, .36) * mo)
        loft(w, R_, M('cliff', '#ffffff', 5.0, dirt=.1), np.concatenate(C_))
        q1 = np.random.RandomState(90 + k)
        for i in range(10 if lo else 70):
            t = q1.uniform(0, 6.28); g_ = float(wv(np.array([t]))[0]); x, z = ax * g_ * math.sin(t), az * g_ * math.cos(t); y = h1(x * .99, z * .99) - .3; l = q1.uniform(2.0, 7.5) * (.6 if k == 1 else 1); o = V(math.sin(t), 0, math.cos(t)); p = V(x, y, z); w.pipe([tuple(p - o * .8 + V(0, .3, 0)), tuple(p + o * .35), tuple(p + o * .45 + V(0, -l * .5, 0)), tuple(p + o * .2 + V(0, -l, 0))], [.18, .30, .22, .04], M('grass', '#5d7a38' if i % 3 else '#4a5f30', 1.1), 4 if lo else 5)
        if k == 1: w.lathe((0, -.35, 0), [(2.6, 0), (2.2, .52), (1.5, .60), (1.0, .42), (0, .36)], M('soil', '#5a4636', 1.2), 9 if lo else 18)      # the ground is torn where the anchor went in
        for x, z, h, bend in I['trees']:       # they all lean the same way: the wind out here never stops
            y = h1(x, z); pts = [(x + bend * h * (t ** 1.8), y - .6 + h * t, z + .25 * bend * h * t * t) for t in np.linspace(0, 1, 6)]; w.pipe(pts, [.42, .34, .28, .22, .17, .11], M('bark', '#8d7458', 1.2, dirt=.1), 5 if lo else 8); p = V(*pts[-1])
            for i, (dx, dy, dz, r_) in enumerate(((1.0, .1, 0, 1.7), (-.7, -.5, .8, 1.3), (.3, .6, -.8, 1.35), (2.2, -.3, .3, 1.2))): w.blob(tuple(p + V(dx, dy, dz)), (r_ * 1.35, r_ * .62, r_), M('grass', '#7f9a4c' if i % 2 else '#6b8a42', 1.6), i + k * 5, .34, 2.2, 8 if lo else 12)
        if k == 1:         # somebody has been up here on holiday, years ago
            x, z = I['chair']; y = h1(x, z); RED, CRE, WOODY = M('cloth', '#d8462f', .8), M('cloth', '#f3e6c8', .8), M('planks', '#b98a56', .8, wear=.3)
            with w.at(x, y, z, 200):
                for s in (-.55, .55): w.pipe([(s, 0, -.9), (s, .55, .1), (s, 1.5, 1.0)], .05, WOODY, 4); w.pipe([(s, 0, .8), (s, .8, -.4)], .05, WOODY, 4)
                for i in range(6):
                    x0 = -.5 + i / 6; m = CRE if i % 2 else RED; prof = [(.62, -.75), (.34, -.2), (.38, .15), (.85, .55), (1.45, .95)]
                    for (y0, z0), (y1, z1) in zip(prof, prof[1:]): w.quad((x0, y0, z0), (x0, y1, z1), (x0 + 1 / 6, y1, z1), (x0 + 1 / 6, y0, z0), m); w.quad((x0, y0 - .02, z0), (x0 + 1 / 6, y0 - .02, z0), (x0 + 1 / 6, y1 - .02, z1), (x0, y1 - .02, z1), m)
            fx_, fz_ = I['flag']; y = h1(fx_, fz_); w.pipe([(fx_, y - .5, fz_), (fx_ + .5, y + 6.2, fz_)], .08, WOODY, 5); W3 = [(0, 0), (.7, -.10), (1.4, .06), (2.1, -.12), (2.7, 0)]
            for (a0, d0), (a1, d1) in zip(W3, W3[1:]):
                g = lambda a, d, v_: (fx_ + .5 + a, y + 6.1 - v_ * (1.25 - .16 * a) - .12 * a, fz_ + d); w.quad(g(a0, d0, 1), g(a1, d1, 1), g(a1, d1, 0), g(a0, d0, 0), RED); w.quad(g(a1, d1 - .02, 1), g(a0, d0 - .02, 1), g(a0, d0 - .02, 0), g(a1, d1 - .02, 0), RED)
    return f
for k_ in range(3): kind('tisle%d' % k_, isle_(k_), 700)
IRON, WEEDY, ROPE_, TIMBER = M('plaster', '#84441f', 1.3, dirt=.5), M('grass', '#5d7a38', .9), M('cloth', '#c2ab7c', .5), M('planks', '#8a6a48', 2.0, wear=.4, dirt=.3)
def hoop(w, P, r, m, seg):
    """a pipe along a closed, flat line, without a gap where its ends meet. P: its points, the last one is not the first again"""
    p = np.array(P, float); d = np.roll(p, -1, 0) - np.roll(p, 1, 0); d /= np.linalg.norm(d, axis=1, keepdims=True); u = np.cross(p[len(p) // 3] - p[0], p[2 * len(p) // 3] - p[0]); u /= np.linalg.norm(u); L = np.r_[0, np.cumsum(np.linalg.norm(np.roll(p, -1, 0) - p, axis=1))]
    p, d = np.r_[p, p[:1]], np.r_[d, d[:1]]; u = np.tile(u, (len(p), 1)); q = np.cross(d, u); a = np.linspace(0, 2 * pi, seg + 1); N = u[:, None] * np.cos(a)[:, None] + q[:, None] * np.sin(a)[:, None]; X = p[:, None] + N * r; uv = np.stack(np.broadcast_arrays(a[None] * r, L[:, None]), -1)
    i, j = [x.ravel() for x in np.meshgrid(np.arange(len(p) - 1), np.arange(seg), indexing='ij')]; o = seg + 1; w.mesh(X.reshape(-1, 3), np.r_[np.c_[i * o + j, i * o + j + 1, (i + 1) * o + j + 1], np.c_[i * o + j, (i + 1) * o + j + 1, (i + 1) * o + j]], uv.reshape(-1, 2), m, n=N.reshape(-1, 3))
def ring_(w, c, R, r, m, ax_=0, n=18, seg=7, sq=1.):
    """a closed ring round c, in the plane that ax_ (0 x, 1 y, 2 z) stands on"""
    n = 9 if w.low else n; t = np.arange(n) / n * 2 * pi; o = np.zeros((n, 3)); o[:, (ax_ + 1) % 3] = np.cos(t) * R; o[:, (ax_ + 2) % 3] = np.sin(t) * R * sq; hoop(w, V(*c) + o, r, m, 4 if w.low else seg)
def weeds(w, pts, seed, n, l=(.8, 2.4)):
    q = np.random.RandomState(seed)
    for i in range(n // 3 if w.low else n): p = V(*pts[q.randint(len(pts))]) + q.uniform(-.25, .25, 3); d = q.uniform(*l); w.pipe([tuple(p + V(0, .1, 0)), tuple(p + V(q.uniform(-.2, .2), -d * .5, q.uniform(-.2, .2))), tuple(p + V(q.uniform(-.2, .2), -d, q.uniform(-.2, .2)))], [.13, .11, .02], WEEDY, 4)
def shells(w, pts, seed, n, s=(.12, .3)):
    q = np.random.RandomState(seed)
    for i in range(n // 4 if w.low else n): p = V(*pts[q.randint(len(pts))]) + q.uniform(-.3, .3, 3); r = q.uniform(*s); w.blob(tuple(p), (r, r * .8, r), M('rock', '#d8ceb8', .8), i, .2, 1.5, 6)
# ---- the steps on the way up. A shield that stands out of her: moss on a flat top, a pale worn rim. Origin: the top where it leaves the body, out along +z
def tscale(WD, LN, seed, cracked=False):
    def f(w):
        n = 20 if w.low else 52; t = np.arange(n) / n * 2 * pi; z0, zc = -1.6, LN * .38; s_, c_ = np.sin(t), np.cos(t); ex = lambda v_, e: np.sign(v_) * np.abs(v_) ** e; nz_ = noise(np.stack([s_ * 1.3 + seed, c_ * 1.3, 0 * t], -1)); chip = noise(np.stack([s_ * 5 + seed, c_ * 5, 0 * t], -1)) * (.045 if cracked else .015); x = WD / 2 * ex(s_, .78) * (1 + .03 * nz_ + chip); z = np.where(c_ > 0, zc + (LN - zc) * ex(c_, .92) * (1 + .04 * nz_ + chip), zc + (zc - z0) * ex(c_, .55)); P = lambda q, y, k=1.: np.stack([x * q, y if np.ndim(y) else np.full(n, float(y)), zc + (z - zc) * q * k], -1)
        # flat on top, because that is how the rules see it. The rim is bone, worn pale by a hundred years of weather: one must find it from 40 m off
        root = np.clip(1 - (z - z0) / (LN - z0), 0, 1); BONE_ = V(.74, .66, .48) if cracked else V(.92, .86, .68); loft(w, [P(0, .0), P(.4, .0), P(.77, .0)], M('grass', '#ffffff', 2.2), V(1.0, .92, .50) if cracked else V(1.12, 1.25, .60)); loft(w, [P(.77, .0), P(.80, .05), P(.95, .05), P(1., -.09)], M('rock', '#ffffff', 1.5), BONE_ * 1.32); loft(w, [P(1., -.09), P(1.02, -.34), P(1.0, -.52)], M('rock', '#ffffff', 1.5, dirt=.2), BONE_)
        loft(w, [P(1.0, -.52), P(.99, -.60 - .5 * root), P(.90, -.78 - 1.5 * root), P(.62, -.90 - 2.2 * root), P(0, -1.8)], M('cliff', '#ffffff', 3.2), V(.80, .74, .58) if cracked else V(.74, .90, .78))
        if cracked:       # it won't hold him long
            for L in ([(-.52, .55), (-.24, .30), (-.10, .62), (.12, .34), (.26, .66), (.56, .48)], [(-.10, .62), (-.04, .84), (.06, .99)], [(.12, .34), (.06, .10), (.16, -.10)]): w.pipe([(a * WD * .93, .03, b * LN) for a, b in L], [.03] + [.10] * (len(L) - 2) + [.05], M('soil', '#2a1d16', 1.2), 4)
        q = np.random.RandomState(seed)
        for i in range(2 if w.low else 8):       # weed that hangs from the rim
            j = q.randint(n)
            if z[j] < .5: continue
            p = V(x[j], -.12, z[j]); l = q.uniform(.7, 2.2); o = V(x[j], 0, z[j] - zc); o /= np.linalg.norm(o); w.pipe([tuple(p - o * .2 + V(0, .1, 0)), tuple(p + o * .12), tuple(p + o * .1 + V(0, -l, 0))], [.12, .14, .02], WEEDY, 4)
        for i in range(2 if w.low else 6): j = q.randint(n); r = q.uniform(.16, .36); w.blob((x[j] * .96, -.85 - .8 * root[j], zc + (z[j] - zc) * .96), (r, r, r), M('rock', '#d8ceb8', .8), i, .2, 1.5, 7)
    return f
kind('tscale0', tscale(5., 4., 3), 420); kind('tscale1', tscale(8., 5., 8), 420); kind('tscale2', tscale(5., 4., 5, True), 420)
def tbarn(w):
    """a barnacle to stand on, 3 m across, with its lid shut"""
    BA, n = M('rock', '#efe6cf', 1.8), 12 if w.low else 26; w.lathe((0, 0, 1.55), [(2.5, -3.0), (2.25, -2.0), (1.85, -.7), (1.62, -.12), (1.5, .02), (1.32, .03), (1.28, -.06)], BA, n); w.lathe((0, 0, 1.55), [(1.3, -.05), (.7, .0), (0, .01)], M('rock', '#b9c49a', 1.4), n)
    for i in range(6 if w.low else 13): a = i / (6 if w.low else 13) * 2 * pi + .1; d = V(math.sin(a), 0, math.cos(a)); c = V(0, 0, 1.55); w.pipe([tuple(c + d * 2.5 + V(0, -3.0, 0)), tuple(c + d * 1.9 + V(0, -.85, 0)), tuple(c + d * 1.6 + V(0, -.16, 0))], [.30, .20, .10], BA, 5)
    w.blob((0, -2.4, -.2), (2.3, 1.6, 1.8), M('cliff', '#7fa39c', 2.6), 4, .25, 1.5, 8 if w.low else 13)
    for x, y, z, r in ((2.1, -1.9, 2.2, .75), (-2.2, -2.2, 1.1, .85), (.5, -2.4, 3.7, .6)): w.lathe((x, y, z), [(r * 1.2, -1.), (r * .75, 0), (r * .5, .02), (r * .4, -.3), (0, -.3)], BA, 7 if w.low else 12)
kind('tbarn', tbarn, 380)
def tpole(w):
    """a broken mast that sticks out of her, 8 m, with an iron ring round its end to catch"""
    n = 6 if w.low else 12; w.pipe([(0, -.3, -2.2), (0, 0, 0), (0, .3, 4), (0, .5, 7.6)], [.46, .44, .38, .33], TIMBER, n)
    for i in range(3 if w.low else 7): a = i * 2.4; w.pipe([(.2 * math.sin(a), .5 + .2 * math.cos(a), 7.4), (.24 * math.sin(a), .52 + .24 * math.cos(a), 7.9 + .5 * abs(math.sin(i * 3.1)))], [.12, .015], M('planks', '#c9a071', 1.), 4)      # splinters
    for z, r in ((.5, .50), (3.2, .45), (6.9, .40)): ring_(w, (0, z * .066, z), r, .09, IRON, 2, 14, 5)
    ring_(w, (0, -.45, 6.9), .62, .10, M('steel', '#d9b25a', 1.2), 2, 16, 6); L = [(0, .1, z) for z in np.linspace(.5, 5, 9)]; weeds(w, L, 3, 12); shells(w, [(0, 0, .3), (.2, -.2, 1.), (-.2, .1, .8)], 4, 12)
    if not w.low: w.pipe([(0, .55, 5.6), (.5, -.6, 5.7), (.45, -2.3, 5.6), (.5, -3.1, 5.8)], [.07, .07, .07, .05], ROPE_, 5)
kind('tpole', tpole, 420)
# ---- what hurts her
def tharpoon(w):
    """an old whaling iron. Origin at the wound, out along +z, the barbs behind it"""
    n = 6 if w.low else 12; w.pipe([(0, 0, -1.4), (0, 0, 3), (0, .06, 7)], [.42, .40, .34], IRON, n); w.pipe([(0, 0, -2.6), (0, 0, -1.9), (0, 0, -1.2)], [.02, .5, .62], IRON, n)
    for s in (-1, 1): w.pipe([(0, 0, -2.0), (s * .75, 0, -1.1), (s * 1.15, 0, -.35)], [.34, .24, .03], IRON, 4 if w.low else 7)
    for z in ((2.0,) if w.low else (1.7, 1.95, 2.2, 2.45, 2.7, 2.95)): ring_(w, (0, .01, z), .44, .13, ROPE_, 2, 14, 5)
    ring_(w, (0, .06, 8.1), 1.15, .23, IRON, 0, 22, 8); w.blob((0, .06, 7.0), (.5, .5, .5), IRON, 2, .05, 1.5, 8 if w.low else 12); weeds(w, [(0, 0, z) for z in np.linspace(.6, 6.6, 10)], 6, 14, (.6, 2.0)); shells(w, [(.2, .2, z) for z in (.4, .8, 1.2, 4.2)], 7, 12)
kind('tharpoon', tharpoon, 420)
def tbuoy(w):
    """the barrel that floats at the other end of the rope"""
    n = 10 if w.low else 24; RE, WH = M('paintwood', '#e0482e', 1.4, wear=.45), M('paintwood', '#f4ead0', 1.4, wear=.45); r = lambda y: .98 - .20 * (y / 1.2) ** 2
    for a, b, m in ((-1.2, -.4, RE), (-.4, .4, WH), (.4, 1.2, RE)): w.lathe((0, 0, 0), [(r(y), y) for y in np.linspace(a, b, 3 if w.low else 5)], m, n)
    w.lathe((0, 0, 0), [(r(1.2), 1.2), (r(1.2) - .08, 1.2), (r(1.2) - .1, 1.1), (0, 1.1)], TIMBER, n); w.lathe((0, 0, 0), [(0, -1.2), (r(1.2), -1.2)], TIMBER, n)
    for y in (-.95, -.42, .42, .95): w.lathe((0, y, 0), [(r(y), -.07), (r(y) + .05, -.06), (r(y) + .05, .06), (r(y), .07)], IRON, n)
    ring_(w, (0, 1.42, 0), .38, .09, IRON, 0, 16, 6); weeds(w, [(.8 * math.sin(a), -.7, .8 * math.cos(a)) for a in np.arange(9) * .7], 8, 10, (.8, 1.9)); shells(w, [(.95 * math.sin(a), -.6, .95 * math.cos(a)) for a in np.arange(9) * .7], 9, 14, (.07, .16))
kind('tbuoy', tbuoy, 420)
def tlink(w):
    """one link of an anchor chain, 3.4 m long along z"""
    n = 4 if w.low else 9; a = np.linspace(-pi / 2, pi / 2, n); P = [(.72 * math.sin(t), 0, .62 + .72 * math.cos(t)) for t in a] + [(-.72 * math.sin(t), 0, -.62 - .72 * math.cos(t)) for t in a]; hoop(w, P, .36, IRON, 5 if w.low else 9); w.pipe([(-.6, 0, 0), (0, 0, 0), (.6, 0, 0)], [.26, .19, .26], IRON, 5 if w.low else 8)
    if not w.low: shells(w, [(.7, .3, .3), (-.7, .3, -.5)], 3, 6, (.08, .2))
kind('tlink', tlink, 420)
def tshackle(w):
    """the lock of the chain, 4 m, its pin along x: the pin has a big bright eye, so one sees where to pull"""
    n = 6 if w.low else 13; a = np.linspace(-pi / 2, pi / 2, n); w.pipe([(-1.0, 0, -1.7), (-1.05, 0, -.6)] + [(1.15 * math.sin(t), 0, .55 + 1.05 * math.cos(t)) for t in a] + [(1.05, 0, -.6), (1.0, 0, -1.7)], .40, IRON, 6 if w.low else 11)
    for s in (-1, 1): w.lathe((s * 1.0, 0, -1.45), [(0, -.36), (.62, -.36), (.68, 0), (.62, .36), (0, .36)], IRON, 8 if w.low else 16, R=np.array([[0., 1, 0], [-1, 0, 0], [0, 0, 1]]))
    PIN = M('steel', '#d9b25a', 1.2, wear=.4); w.pipe([(-1.75, 0, -1.45), (1.9, 0, -1.45)], .30, PIN, 6 if w.low else 12); w.blob((-1.75, 0, -1.45), (.25, .46, .46), PIN, 1, .03, 1.5, 9); ring_(w, (2.55, 0, -1.45), .72, .19, PIN, 1, 18, 8); weeds(w, [(0, -.3, 1.6), (.9, -.3, .8), (-.9, -.3, .4)], 5, 7, (.8, 2.2)); shells(w, [(-1, .3, .3), (.6, .3, 1.3)], 6, 8)
kind('tshackle', tshackle, 420)
def tanchor(w):
    """the big one, 18 m. Origin where it goes into the ground, the shank up, leaning 20 degrees to her left"""
    a = math.radians(-20); R = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1.]]); n = 6 if w.low else 12
    with w.at(0, 0, 0, R=R):
        w.pipe([(0, -3.6, 0), (0, 0, 0), (0, 7, 0), (0, 13.2, 0)], [1.05, .92, .78, .62], IRON, n); t = np.linspace(-1.15, 1.15, 7 if w.low else 15); AR = [(6.2 * math.sin(q), 2.6 - 6.4 * math.cos(q), 0) for q in t]; w.pipe(AR, [1.15 - .5 * abs(q) for q in t], IRON, n)
        for s in (-1, 1):       # the palms, shaped like spades
            c = V(s * 5.3, .5, 0); u = V(s * .38, .92, 0); v_ = V(0, 0, 1.); o = V(-s * .92, .38, 0); sp = [(0, 2.9), (1.1, 1.5), (1.65, 0), (1.2, -1.5), (0, -1.9), (-1.2, -1.5), (-1.65, 0), (-1.1, 1.5)]; A = np.array([c + v_ * x + u * y + o * .22 for x, y in sp]); B = np.array([c + v_ * x + u * y - o * .22 for x, y in sp]); A, B = (A, B) if s > 0 else (A[::-1], B[::-1]); m0, m1 = np.repeat(A.mean(0)[None], 8, 0), np.repeat(B.mean(0)[None], 8, 0); loft(w, [m1, B], IRON); loft(w, [B, A], IRON); loft(w, [A, m0], IRON)
        w.pipe([(0, 11.6, -4.7), (0, 11.6, -1.2), (0, 11.6, 1.2), (0, 11.6, 4.7)], [.42, .68, .68, .42], TIMBER, n)
        for z in (-3.6, -1.6, 1.6, 3.6): ring_(w, (0, 11.6, z), .66 if abs(z) < 2 else .55, .10, IRON, 2, 14, 5)
        w.blob((0, 13.2, 0), (.95, .95, .8), IRON, 3, .04, 1.5, 9 if w.low else 14); ring_(w, (0, 14.9, 0), 1.5, .26, M('steel', '#d9b25a', 1.2, wear=.5), 2, 24, 8)
        for i in range(2 if w.low else 5): ring_(w, (0, 2.2 + i * .34, 0), 1.0, .17, ROPE_, 1, 14, 5)
        weeds(w, [(0, y, .3) for y in (3, 5, 8, 10)] + [(0, 11.4, z) for z in (-4, -3, -2, 2, 3, 4)] + [(5.6, 1, 0), (-5.6, 1, 0)], 12, 34, (1.2, 4.2)); shells(w, [(.6, y, .4) for y in (.5, 1, 1.6, 4, 6)] + [(-.6, y, -.4) for y in (.5, 1.2, 3)], 13, 40, (.16, .42))
kind('tanchor', tanchor, 700)
def tpearl(w):
    """what she gives him in the end: round, 1 m"""
    w.blob((0, 0, 0), (.5, .5, .5), M('plain', '#fff1e4', 1., .55), 1, .0, 1., 14 if w.low else 40)
kind('tpearl', tpearl, 260)
