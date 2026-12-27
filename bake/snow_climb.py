# ---- the last stretch: the train comes out of a tunnel, up past the station and in front of the turntable. Part of snow.py, read before ground() is used
def climb_at(a, R, y): t = math.radians(a); return (sin(t) * R, y, cos(t) * R)
CLIMB = [climb_at(*q) for q in ((-104, 48.5, 139.6), (-90, 49, 141.2), (-72, 49, 143.2), (-50, 48.8, 145.2), (-28, 48.8, 147.2), (-8, 48.6, 149.1), (8, 47, 149.9), (22, 42.8, 150), (36, 38, 150), (52, 33.8, 150), (70, 31.4, 150), (90, 30.4, 150), (115, 30.2, 150), (138, 30.6, 150))] + [(14.6, 150, -27.6), (8.6, 150, -28.2), (3.8, 150, -25.8), (1., 150, -21.8), (0, 150, -17), (0, 150, -10), (0, 150, 0)]
CLP, CLS = even(through(CLIMB)); CLD = np.gradient(CLP, axis=0); CLD /= np.linalg.norm(CLD[:, [0, 2]], axis=1, keepdims=True); CLT = cKDTree(CLP[:, [0, 2]]); SHED = (12., 30.)      # from where to where the tunnel goes
# how far from the middle of the track, and how high the track is there
def climb_near(x, z): D, i = CLT.query(np.c_[np.ravel(x), np.ravel(z)]); return D.reshape(np.shape(x)), CLP[i, 1].reshape(np.shape(x))
def climb():
    n = int(np.searchsorted(CLS, CLS[-1] - 13.4)); P, d = CLP[:n], CLD[:n]; e = np.stack([d[:, 2], 0 * d[:, 0], -d[:, 0]], 1); st = np.r_[np.arange(0, n - 1, 3), n - 1]
    # wagons are wider than the engine: two rails for each
    for w in (-2.2, -1.45, 1.45, 2.2): Q = (P + e * w)[st] + V(0, .16, 0); [W.beam(tuple(a), tuple(b), .12, .16, RAILM, solid=False, bevel=0) for a, b in zip(Q, Q[1:])]
    for i in range(0, n, 3): W.box((P[i, 0], P[i, 1] - .06, P[i, 2]), (5.8, .16, .42), SLEEP, a=math.degrees(math.atan2(d[i, 0], d[i, 2])), solid=False, bevel=0)
    # the tunnel: a stone vault, dark inside, with the mountain heaped over it
    i0, i1 = [int(np.searchsorted(CLS, s)) for s in SHED]; ST, IN = M('ashlar', '#8f8d96', 3.), M('ashlar', '#4c4a55', 3.); r = 4.6; ar = [(r, -.6)] + [(r * cos(t), 6.4 + r * sin(t)) for t in np.linspace(0, pi, 13)] + [(-r, -.6)]
    ring_ = lambda i, k=1., o=0.: [P[i] + e[i] * (x * k) + d[i] * o + V(0, 6.4 + (y - 6.4) * k if y > 0 else y, 0) for x, y in ar]; idx = list(range(i0, i1, 4)) + [i1]
    with W.set(solid=False):
        for i, j in zip(idx, idx[1:]):
            A, B, C, D = ring_(i), ring_(j), ring_(i, 1.2), ring_(j, 1.2)
            for k in range(len(ar) - 1): W.quad(A[k], B[k], B[k + 1], A[k + 1], IN); W.quad(C[k + 1], D[k + 1], D[k], C[k], SNOWP)
        for i, sg in ((i1, 1), (i0, -1)):
            A, C = ring_(i, 1., .3 * sg), ring_(i, 1.2, .3 * sg); B, D = ring_(i, 1., -.3 * sg), ring_(i, 1.2, -.3 * sg)
            for k in range(len(ar) - 1): q_ = [A[k], C[k], C[k + 1], A[k + 1]]; W.quad(*(q_ if sg > 0 else q_[::-1]), ST); o_ = [C[k], D[k], D[k + 1], C[k + 1]]; W.quad(*(o_ if sg > 0 else o_[::-1]), ST)
        p, c = P[i1], d[i1]; g_ = math.degrees(math.atan2(c[0], c[2]))
        with W.at(*p, g_): W.box((0, 11.5, .1), (1.3, 1.5, .8), ST, bevel=.08); W.box((0, 12.1, -.6), (10.2, .7, 1.9), ST, bevel=.08, top=SNOWP)
        # the back is shut, so that nobody looks through
        W.lathe(tuple(P[i0] + d[i0] * .8 + V(0, 4, 0)), [(8, .02), (0, .03)], M('plain', '#0c1016'), 20, R=rot(90) if False else rot(0, g_) @ rot(90))
        for s, side_, R_, seed in ((13, -1, 6., 1), (13, 1, 6., 2), (20, -1, 5.6, 3), (20, 1, 5.8, 4), (26, -1, 4.6, 5), (26, 1, 4.8, 6)): i = int(np.searchsorted(CLS, s)); q_ = P[i] + e[i] * side_ * (r * 1.2 + R_ * 1.12); W.blob((q_[0], q_[1] + 1.6, q_[2]), (R_, R_ * 1.35, R_), M('rock', '#9aa0b0', 6.), seed, .3, 1.2, 14)
        for s, side_, seed in ((12, 0, 7), (17, -.6, 8), (18, .7, 9), (24, 0, 10)): i = int(np.searchsorted(CLS, s)); q_ = P[i] + e[i] * side_ * 5.; W.blob((q_[0], q_[1] + 13.6, q_[2]), (6.4, 2.6, 5.4), SNOWP, 20 + seed, .22, 1.2, 14)
    # posts of the gate in the wall of snow
    for s in (-1, 1): W.box((s * 3.9, 149.4, -20.2), (.7, 5.6, .7), TIMB, bevel=.05, solid=False); W.box((s * 3.9, 155., -20.2), (1., .3, 1.), SNOWP, bevel=.05, solid=False)
    W.box((0, 154.2, -20.2), (8.4, .5, .5), TIMB, solid=False); W.group = 'own:gate'
    with W.set(solid=False), W.at(900, 0, 0): [W.box((-3.25 + i * .93, .1, 0), (.86, 3.7, .14), TIMB, bevel=.03) for i in range(8)]; [W.box((0, y, .14), (7.3, .34, .14), TIMBD, bevel=.03) for y in (.7, 2.7)]; W.beam((-3.3, .9, .15), (3.3, 2.9, .15), .3, .12, TIMBD)
    W.group = 'own:flat'
    with W.set(solid=False), W.at(1000, 0, 0): wagon(0, 13., 6.4, m=WAGB, y=0.); W.box((0, 0, -5.4), (5.6, 1.1, 1.4), WAG, bevel=.08); [W.box((x_, 0, z_), (1.1, .95, 1.1), TIMB, a=x_ * 40, bevel=.05) for x_, z_ in ((-2.2, 3.9), (-1.9, 5.2), (2.3, 4.6))]
    W.group = 'main'; E_('climb', 0, 0, 0, pts=np.round(CLP[::4], 2).tolist() + [np.round(CLP[-1], 2).tolist()], w=3, jumps=[])
