# The machine of the last fight, in pieces (src/places/dawn/engine_look.js puts them together), and what goes round in its light: a boat, a piece of the quay, a house. Its forward is +z, meters. Then the lamps to call by and what stands round the floor
eI, eD, eP, eR, eB, eS, eC = M('panel', '#2f4b54', 1.9, wear=.45, dirt=.3), M('panel', '#20282c', 1.6, dirt=.3), M('panel', '#3d6470', 1.7, wear=.5, dirt=.25), M('rusty', '#a65a34', 1.8), M('plain', '#d9a03c', 1.1), M('steel', '#c9ced0', 1.), M('plain', '#c8703a', 1.1)
eW, eWD, eRED, eFIRE, eWARM = M('planks', '#8a5a36', 1.6, wear=.3), M('paintwood', '#5a3a26', 1.4, wear=.4), M('paintwood', '#b8412a', 1.5, wear=.45), M('plain', '#ff7a26', 1., 1.), M('plain', '#ffd58a', 1., 1.)
eX, eZ = rot(0, 0, -90), rot(90, 0, 0)       # what a lathe stands on: along +x, along +z
eN = lambda w, n: max(6, n // 3) if w.low else n
eB_ = lambda w, b: 0 if w.low else b
def rivets(w, R_, z, n, m=None, r=.05, a0=0, a1=360):
    if w.low: return
    for i in range(n): t = math.radians(a0 + (a1 - a0) * i / n); w.lathe((math.sin(t) * R_, math.cos(t) * R_, z), [(r, -.02), (r * .8, .03), (0, .045)], m or eB, 6, R=np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1.]]) @ rot(0, 0, -math.degrees(t)))
# ---- the hull: a boiler lying on its belly, plates of the wreck over it, a window in front, a fire under it, two chimneys, and a hole in its back for the lid
def e_hull(w):
    n = eN(w, 40); w.lathe((0, 0, -2.6), [(0, -.35), (1.1, -.28), (1.8, 0), (2.08, .3), (2.08, 4.75), (1.95, 5.05), (1.52, 5.2)], eI, n, R=eZ)
    for z in (-2.2, -.8, .8, 2.1): w.lathe((0, 0, z - .11), [(2.08, 0), (2.17, .03), (2.17, .19), (2.08, .22)], eB if z in (-2.2, 2.1) else eD, n, R=eZ)
    for z in (-2.2, 2.1): rivets(w, 2.16, z, 26, eC)
    # the window: a thick brass ring, inside it a warm room for the key
    w.lathe((0, 0, 2.55), [(1.52, 0), (1.62, .1), (1.56, .3), (1.32, .36), (1.24, .22), (1.24, -.75)], eB, n, R=eZ); w.lathe((0, 0, 1.78), [(1.26, 0), (0, 0)], M('plain', '#b8642c', 1., .45), n, R=eZ)
    if not w.low:
        for i in range(12): t = i / 12 * 2 * math.pi; w.lathe((math.sin(t) * 1.46, math.cos(t) * 1.46, 2.88), [(.10, 0), (.10, .07), (0, .08)], eS, 6, R=eZ)
    # plates of the ship, nailed on, each a little crooked; one still has a round window
    for x, y, z, a, b, r, m in ((1.55, 1.35, -.9, 1.5, 1.9, -48, eP), (-1.75, 1.05, .6, 1.4, 1.7, 58, eR), (-1.95, -.45, -1.2, 1.5, 1.8, 102, eP), (1.98, -.35, .5, 1.3, 1.6, -100, eR), (.75, 1.95, 1.15, 1.2, 1.2, -20, eR)):
        with w.at(x, y, z, R=rot(0, 0, r)):
            w.box((0, .06, 0), (a, .07, b), m, a=7 if m is eR else -5, bevel=eB_(w, .015))
            if not w.low: [w.lathe((sx * a * .42, .13, sz * b * .42), [(.055, 0), (.04, .03), (0, .04)], eB, 6) for sx in (-1, 1) for sz in (-1, 1)]
    # the fire box hangs under the front, open to the front: its doors are pieces of their own
    w.box((0, -3.05, 1.1), (2.5, 1.45, .16), eD, bevel=0); [w.box((s * 1.24, -3.05, 1.85), (.16, 1.5, 1.6), eI, bevel=eB_(w, .04)) for s in (-1, 1)]; w.box((0, -3.2, 1.85), (2.7, .18, 1.7), eD, bevel=eB_(w, .04)); w.box((0, -1.68, 1.9), (2.7, .2, 1.7), eB, bevel=eB_(w, .05)); w.box((0, -3.05, .5), (1.7, 1.2, 1.2), eI, bevel=eB_(w, .06))
    # a round door at the back with a hand wheel, and its number
    w.lathe((0, 0, -2.95), [(0, 0), (.62, 0), (.72, .08), (.72, .2)], eR, eN(w, 24), R=eZ); w.lathe((0, 0, -3.2), [(.36, 0), (.44, 0), (.44, .08), (.36, .08), (.36, 0)], eB, eN(w, 20), R=eZ); [w.beam((-.38 * math.cos(t), -.38 * math.sin(t), -3.16), (.38 * math.cos(t), .38 * math.sin(t), -3.16), .06, .06, eB, bevel=0) for t in (0, 1.05, 2.1)]; w.lathe((0, 0, -3.2), [(0, 0), (.08, 0), (.08, .3)], eS, eN(w, 10), R=eZ)
    # chimneys, aslant to the back
    for s, l in ((-1, 2.5), (1, 1.9)):
        with w.at(s * .85, 1.6, -1.9, R=rot(-20, 0, -s * 9)): w.lathe((0, 0, 0), [(.42, 0), (.36, .25), (.34, l), (.50, l + .06), (.52, l + .3), (.40, l + .34), (.36, l - .1), (0, l - .1)], eD, eN(w, 20)); w.lathe((0, l * .55, 0), [(.35, 0), (.40, .04), (.40, .2), (.35, .24)], eRED, eN(w, 20)); w.beam((0, l * .7, .3), (-s * .5, -.1, 1.5), .06, .06, eS, bevel=0)
    # the hole for the lid, with what glows in it
    w.lathe((0, 1.98, -.35), [(1.0, 0), (1.0, .28), (.84, .30), (.80, .06), (0, .05)], eB, eN(w, 28)); w.lathe((0, 2.05, -.35), [(.80, .02), (0, .03)], M('plain', '#ff9a3c', 1., .8), eN(w, 20))
    # hips and shoulders: axles through and through
    w.lathe((-2.45, -1.55, -.2), [(0, 0), (.46, 0), (.5, .1), (.5, 4.8), (.46, 4.9), (0, 4.9)], eD, eN(w, 20), R=eX); w.lathe((-2.75, .25, .35), [(0, 0), (.36, 0), (.36, 5.5), (0, 5.5)], eD, eN(w, 20), R=eX)
    # copper pipes along its flanks, a gauge, the socket of the neck
    for s in (-1, 1): w.pipe([(s * 1.35, -1.6, 1.6), (s * 2.0, -1.05, 1.3), (s * 2.22, -.2, .9), (s * 2.12, .75, .3), (s * 1.7, 1.42, -.4), (s * 1.1, 1.8, -.6)], .11, eC, 5 if w.low else 9)
    w.lathe((0, 1.75, 1.55), [(.95, 0), (.85, .45), (.6, .62), (0, .62)], eI, eN(w, 24)); w.lathe((0, 2.05, 1.55), [(.90, 0), (.95, .05), (.95, .16), (.86, .2)], eB, eN(w, 24))
    if not w.low: w.lathe((1.2, 1.1, 2.4), [(0, 0), (.3, 0), (.34, .06), (.34, .14), (.28, .16)], eB, 18, R=eZ); w.lathe((1.2, 1.1, 2.4), [(.29, .13), (0, .14)], M('plain', '#f4ecd6', 1., .3), 18, R=eZ); w.box((1.24, 1.16, 2.56), (.03, .2, .01), eRED, bevel=0)
kind('e_hull', e_hull, 70)
# the key as Dennis has it, only very big. It turns in the window
def e_key(w): n = eN(w, 24); w.lathe((0, 0, -.6), [(0, 0), (.13, 0), (.13, .95), (.2, 1.), (.2, 1.12), (0, 1.12)], eS, n, R=eZ); [w.lathe((s * .52, 0, .42), [(.27, -.07), (.46, -.08), (.5, 0), (.46, .08), (.27, .07), (.25, 0), (.27, -.07)], eB, n, R=eZ) for s in (-1, 1)]; w.box((0, -.11, .42), (.62, .22, .16), eB, bevel=eB_(w, .03))
kind('e_key', e_key, 50)
# glass: only two streaks of light on it, the rest is left out
kind('e_glint', lambda w: [w.quad((x, -h, 0), (x + d, -h, 0), (x + d + .5, h, 0), (x + .5, h, 0), M('plain', '#fff6e0', 1., .7)) for x, d, h in ((-.55, .10, .62), (-.32, .04, .66))], 40)
# the doors of the fire: hinge at 0, 1.2 wide to +x (the other one is turned over), 1.3 high
def e_door(w): w.box((.6, -1.3, 0), (1.18, 1.3, .14), eI, bevel=eB_(w, .03)); [w.box((.6, y, z), (1.1, .12, .06), eB, bevel=0) for y in (-1.12, -.34) for z in (-.09, .09)]; [w.box((.28 + i * .22, -.92, z), (.08, .5, .05), eFIRE, bevel=0) for i in range(4) for z in (-.08, .08)]; w.lathe((1.05, -.65, .1), [(.09, 0), (.09, .1), (0, .12)], eS, eN(w, 10), R=eZ)
kind('e_door', e_door, 50)
def e_fire(w):
    w.quad((-1.1, -.7, 0), (1.1, -.7, 0), (1.1, .6, 0), (-1.1, .6, 0), eFIRE); r = np.random.RandomState(4)
    for i in range(7 if w.low else 16): w.blob((r.uniform(-.95, .95), -.62 + r.uniform(0, .18), .15 + r.uniform(0, .6)), .20, eFIRE if i % 3 else eD, i, seg=6)
kind('e_fire', e_fire, 50)
def e_lid(w): # hinge at its back edge (0, 0, 0), it lies to +z
    n = eN(w, 28); w.lathe((0, 0, 1.0), [(0, .34), (.3, .32), (.8, .18), (1.02, .04), (1.02, -.06), (0, -.06)][::-1], eRED, n); w.lathe((0, .30, 1.0), [(0, 0), (.14, 0), (.14, .16), (.2, .2), (.2, .28), (0, .3)], eB, n)
    if not w.low: [w.lathe((math.sin(t) * .82, .16, 1. + math.cos(t) * .82), [(.06, 0), (.05, .05), (0, .06)], eB, 6) for t in np.arange(10) * .628]
kind('e_lid', e_lid, 50)
# ---- its head: one lens in a drum like the light of a lighthouse, with an upper and a lower lid of brass leaves, so that it can look at something
def e_head(w):
    n = eN(w, 40); w.lathe((0, 0, -1.15), [(0, 0), (.7, .04), (1.0, .25), (1.28, .8), (1.40, 1.35), (1.40, 1.9), (1.52, 1.95), (1.52, 2.12), (1.30, 2.14), (1.22, 1.75), (0, 1.6)], eI, n, R=eZ)
    for z, r in ((-.55, 1.2), (.3, 1.42)): w.lathe((0, 0, z), [(r, 0), (r + .07, .03), (r + .07, .15), (r, .18)], eB, n, R=eZ)
    rivets(w, 1.42, .72, 18, eC); [w.lathe((s * 1.38 - (.22 if s < 0 else 0), 0, .1), [(0, 0), (.42, 0), (.42, .22), (0, .22)], eD, eN(w, 18), R=eX) for s in (-1, 1)]
    # a hood over it, and a small bell on top, torn off somewhere
    w.lathe((0, 0, .85), [(1.62, 0), (1.72, .62), (1.66, .64), (1.55, .02)], eR, eN(w, 24), a0=105, a1=255, R=rot(90, 0, 180)); w.pipe([(-.5, 1.2, -.3), (-.45, 1.8, -.3), (.45, 1.8, -.3), (.5, 1.2, -.3)], .07, eS, 5 if w.low else 8); w.lathe((0, 1.36, -.3), [(.30, 0), (.24, .06), (.18, .26), (.08, .36), (0, .37)], eB, eN(w, 16))
kind('e_head', e_head, 70)
def e_glass(w): # rings of cut glass, tinted by how bright it is
    n = eN(w, 36)
    for i, (a, b, h) in enumerate(((1.22, .98, .0), (.98, .74, .10), (.74, .50, .19), (.50, 0, .26))): w.lathe((0, 0, h), [(a, 0), (a, .07), (b, .13)], M('plain', '#ffe9b8' if i % 2 else '#ffdf9c', 1., 1.), n, R=eZ)
kind('e_glass', e_glass, 70)
def e_lash(w): # one half: six leaves, bent over the lens; the middle of the lens is 0, 0, 0
    K = 3 if w.low else 6; prev = None
    for i in range(K):
        a0, a1 = i / K * 180 - 90 + .8, (i + 1) / K * 180 - 90 - .8; n = 2 if w.low else 3; ph = np.linspace(4, 86, 4 if w.low else 7); r = 1.36 + .018 * (i % 2); v = []; uv = []
        for t in np.linspace(a0, a1, n + 1):
            for p in ph: q, s = math.radians(t), math.radians(p); v.append((r * math.sin(q), r * math.cos(q) * math.sin(s), r * math.cos(q) * math.cos(s) * .62)); uv.append((q * r, s * r))
        m = len(ph); T_ = [t for x in range(n) for y in range(m - 1) for t in ((x * m + y, (x + 1) * m + y, (x + 1) * m + y + 1), (x * m + y, (x + 1) * m + y + 1, x * m + y + 1))]; N_ = np.array(v); N_ /= np.linalg.norm(N_, axis=1)[:, None]; mt = eB if i % 2 else eC; w.mesh(v, T_, uv, mt, n=N_); w.mesh(np.array(v) * .97, [t[::-1] for t in T_], uv, eD, n=-N_)
kind('e_lash', e_lash, 60)
# ---- limbs. Girders of the pier, 3 m long from joint to joint, along +z
def girder(L, a, b, m, m2):
    def f(w):
        for sx in (-1, 1):
            for sy in (-1, 1): w.beam((sx * a, sy * a, .15), (sx * b, sy * b, L - .15), .15, .15, m, bevel=0)
        K = 2 if w.low else 5
        for i in range(K):
            u, v_ = i / K, (i + 1) / K; r0, r1 = a + (b - a) * u, a + (b - a) * v_; z0, z1 = .15 + u * (L - .3), .15 + v_ * (L - .3); s = 1 if i % 2 else -1
            for sx in (-1, 1): w.beam((sx * r0, s * r0, z0), (sx * r1, -s * r1, z1), .08, .08, m2, bevel=0); w.beam((s * r0, sx * r0, z0), (-s * r1, sx * r1, z1), .08, .08, m2, bevel=0)
        for z, r in ((0, a), (L, b)): w.lathe((-r - .18, 0, z), [(0, 0), (.34, 0), (.38, .05), (.38, 2 * r + .31), (.34, 2 * r + .36), (0, 2 * r + .36)], eB, eN(w, 18), R=eX)
        w.lathe((0, 0, L * .3), [(.13, 0), (.13, L * .36), (.08, L * .36), (.08, L * .62)], eS, eN(w, 10), R=eZ)
    return f
kind('e_thigh', girder(3., .42, .36, eI, eR), 60); kind('e_shin', girder(3., .34, .42, eR, eI), 60); kind('e_neck', girder(1.9, .34, .26, eI, eB), 60); kind('e_arm', girder(1.7, .26, .22, eD, eR), 60)
def e_knee(w): n = eN(w, 24); w.lathe((-.62, 0, 0), [(0, 0), (.42, 0), (.5, .08), (.5, 1.16), (.42, 1.24), (0, 1.24)], eD, n, R=eX); [w.lathe((s * .64 - (.1 if s < 0 else 0), 0, 0), [(0, 0), (.3, 0), (.3, .1), (0, .1)], eB, n, R=eX) for s in (-1, 1)]; w.lathe((0, 0, .40), [(.44, 0), (.40, .16), (.22, .28), (0, .30)], eRED, n, R=eZ)
kind('e_knee', e_knee, 50)
def e_boot(w): # sole at 0; the ankle is at y 1.15. The bow of a tug over timber
    w.box((0, 0, .25), (1.9, .22, 2.9), eWD, bevel=eB_(w, .05)); [w.box((0, .02, z), (2.0, .24, .3), eR, bevel=0) for z in (-.9, .3, 1.4)]
    with w.at(0, .22, 0): w.slab([(-.85, -1.05), (.85, -1.05), (.9, .6), (.55, 1.35), (0, 1.75), (-.55, 1.35), (-.9, .6)][::-1], 0, .55, eRED, bevel=eB_(w, .08)); w.slab([(-.7, -.9), (.7, -.9), (.72, .4), (.4, .95), (0, 1.2), (-.4, .95), (-.72, .4)][::-1], .55, .85, eI, bevel=eB_(w, .08))
    w.lathe((-.6, 1.15, 0), [(0, 0), (.38, 0), (.42, .06), (.42, 1.14), (.38, 1.2), (0, 1.2)], eB, eN(w, 20), R=eX); [w.box((s * .52, .8, 0), (.14, .5, .8), eD, bevel=0) for s in (-1, 1)]; [w.lathe((s * .5, .72, .95), [(.13, 0), (.13, .04), (0, .05)], eB, eN(w, 10)) for s in (-1, 1)]
kind('e_boot', e_boot, 60)
def e_wheel(w): # paddle wheel, axle x, r 2.0, 1.1 wide
    n = eN(w, 40); K = 7 if w.low else 14
    for s in (-1, 1): w.lathe((s * .5 - .05, 0, 0), [(1.62, 0), (1.78, 0), (1.78, .1), (1.62, .1), (1.62, 0)], eRED, n, R=eX); w.lathe((s * .5 - .05, 0, 0), [(.5, .1), (.5, 0), (0, 0)] if s < 0 else [(0, .1), (.5, .1), (.5, 0)], eB, eN(w, 20), R=eX) if 0 else None
    for i in range(K):
        t = i / K * 2 * math.pi; y, z = math.cos(t), math.sin(t)
        with w.at(0, y * 1.72, z * 1.72, R=rot(math.degrees(t), 0, 0)): w.box((0, -.28, 0), (1.18, .56, .09), eW if i % 3 else eWD, bevel=0)
        [w.beam((s * .5, y * .3, z * .3), (s * .5, y * 1.72, z * 1.72), .07, .12, eRED if i % 2 else eWD, bevel=0) for s in (-1, 1)] if not w.low or i % 2 == 0 else None
    w.lathe((-.72, 0, 0), [(0, 0), (.3, 0), (.36, .08), (.36, 1.36), (.3, 1.44), (0, 1.44)], eB, eN(w, 20), R=eX)
kind('e_wheel', e_wheel, 60)
def e_link(w): # one of a chain, .44 long
    if w.low: w.box((0, -.05, 0), (.16, .1, .5), eD, bevel=0); return
    p = [(.09 * math.cos(t), .0, (.13 if math.sin(t) > 0 else -.13) + .09 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 13)]; w.pipe(p, .032, eD, 5, ends=False)
kind('e_link', e_link, 34)
# ---- the biggest bolt of the game: six sides, 3 m high, its top at 0, and what of its thread can be seen below
def e_bolt(w):
    r = 3.72; P = [(r * math.sin(t), r * math.cos(t)) for t in np.arange(6) * math.pi / 3 + math.pi / 6]; w.slab(P[::-1], -3., 0, eB, bevel=eB_(w, .22)); n = eN(w, 48)
    w.lathe((0, 0, 0), [(2.9, 0), (2.9, .012), (2.6, .012)], eC, n); w.lathe((0, 0, 0), [(1.5, .0), (1.5, .016), (1.36, .016)], eC, n); w.lathe((0, -3.35, 0), [(2.2, 0), (4.35, .05), (4.35, .32), (3.0, .36)], eS, n)
    q = [(1.6, -9.6)]; k = 5 if w.low else 13
    for i in range(k): y = -9.2 + i * 5.8 / k; q += [(2.0, y), (2.3, y + 2.9 / k)]
    w.lathe((0, 0, 0), [(0, -9.6), *q, (2.0, -3.4)], eS, n)
    if not w.low: [w.box((math.sin(t) * 2.2, .0, math.cos(t) * 2.2), (.5, .02, .12), eD, a=math.degrees(t), bevel=0) for t in np.arange(12) * math.pi / 6]
kind('e_bolt', e_bolt, 110)
# ---- what goes round in the light. Its floor is 0, sizes as ISLES in engine_air.js
def under(w, x, z, seed): # the soil that came up with it
    r = np.random.RandomState(seed)
    for i in range(3 if w.low else 8): w.blob((r.uniform(-x, x) * .7, -1.75 - r.uniform(0, .5), r.uniform(-z, z) * .7), r.uniform(.6, 1.2), M('soil', '#7a5a40', 2.) if i % 2 else M('rock', '#8a8378', 2.), seed + i, seg=8)
def e_quay(w):
    Q = M('quay', '#c9c0ae', 2.6); w.box((0, -.34, 0), (6.4, .34, 5.), M('setts', '#cfc3ad', 2.4), bevel=0); w.box((0, -1.6, 0), (6.4, 1.26, 5.), Q, bevel=eB_(w, .08)); under(w, 3., 2.4, 5); [w.box((0, .0, s * 2.35), (6.4, .02, .3), M('slabs', '#e2d8c4', 1.6), bevel=0) for s in (-1, 1)]
    w.lathe((2.5, 0, 1.9), [(.22, 0), (.18, .1), (.18, .36), (.3, .42), (.3, .54), (0, .58)], eD, eN(w, 16)); w.pipe([(-2.9, -.9, 2.5), (-2.9, -1.3, 2.75), (-1.6, -1.55, 2.8), (-.2, -1.25, 2.7), (0, -.9, 2.5)], .07, M('plain', '#d8c08a', 1.), 5)
kind('e_quay', e_quay, 90)
def e_house(w): # 6 by 5.4, its flat roof is 0, 5.4 high
    w.box((0, -5.1, 0), (5.8, 5., 5.2), M('plaster', '#f3dfc0', 3.), bevel=0); w.box((0, -5.4, 0), (6., .5, 5.4), M('concrete', '#a59c8c', 2.), bevel=0); w.box((0, -.22, 0), (6., .22, 5.4), M('tiles', '#c9713f', 2.), bevel=eB_(w, .04)); under(w, 2.6, 2.4, 9)
    for s, L, D in ((0, 5.8, 2.6), (90, 5.2, 2.9), (180, 5.8, 2.6), (270, 5.2, 2.9)):
        with w.at(0, 0, 0, s):
            for x in (-1.4, 1.4): w.box((x, -2.5, D), (1.0, 1.4, .06), eWARM.but(glow=.7), bevel=0); w.box((x, -2.58, D + .06), (1.3, .1, .24), M('paintwood', '#f6efe0', 1.4), bevel=0); [w.box((x + q * .74, -2.5, D + .03), (.42, 1.4, .07), M('paintwood', '#2f7d8c', 1.4), bevel=0) for q in (-1, 1)]; w.box((x, -2.5, D + .04), (.06, 1.4, .05), M('paintwood', '#f6efe0', 1.4), bevel=0)
    w.box((0, -4.9, 2.62), (1.1, 2.1, .1), M('planks', '#c4482e', 1.4), bevel=0)
    if not w.low: [w.box((x, -3.25, 2.95), (.32, .06, .7), M('cloth', '#e9b63a' if i % 2 else '#fbf6e8', 1.), bevel=0) for i, x in enumerate(np.linspace(-.8, .8, 6))]
kind('e_house', e_house, 100)
def e_boat(w): # 2.4 by 5.6, thwarts and boards are 0
    m = M('paintwood', '#3f86a0', 1.5, wear=.3); P = [(-1.2, -2.6), (1.2, -2.6), (1.28, 0), (1.1, 1.6), (.6, 2.5), (0, 2.95), (-.6, 2.5), (-1.1, 1.6), (-1.28, 0)][::-1]; q = [(x * .62, z * .84) for x, z in P]; n = len(P)
    for i in range(n): j = (i + 1) % n; a, b, c, d = P[i], P[j], q[j], q[i]; w.quad((c[0], -1.3, c[1]), (d[0], -1.3, d[1]), (a[0], .16, a[1]), (b[0], .16, b[1]), eW); w.quad((d[0], -1.28, d[1]), (c[0], -1.28, c[1]), (b[0], .16, b[1]), (a[0], .16, a[1]), m); w.beam((a[0], .16, a[1]), (b[0], .16, b[1]), .12, .1, M('paintwood', '#f3ead6', 1.4, wear=.2), bevel=0)
    w.slab(q, -1.36, -1.3, m, bevel=0); w.slab([(x * .93, z * .93) for x, z in P], -.12, 0, eW, bevel=0)
    if not w.low: [w.beam((s * 1.1, .2, -1.), (s * 2.0, .5, 1.4), .05, .05, eWD, bevel=0) for s in (-1, 1)]; w.lathe((0, 0, -1.9), [(.0, 0), (.3, 0), (.34, .1), (.3, .2), (.18, .2), (.14, .1), (.18, 0)], M('plain', '#e2543a', 1.), 14)
kind('e_boat', e_boat, 90)
# ---- a post with a lamp and a bell, to call by. The lamp's glass is a piece of its own
def e_post(w):
    n = eN(w, 16); w.lathe((0, 0, 0), [(.34, 0), (.34, .1), (.2, .16), (.12, .3), (.075, .5), (.065, 2.75), (0, 2.8)], eD, n); w.pipe([(0, 2.55, 0), (0, 2.9, .12), (0, 2.92, .42), (0, 2.76, .55)], .04, eD, 6); w.lathe((0, 2.38, .55), [(.0, .36), (.07, .35), (.24, .26), (.25, .22)][::-1], eRED, n)
    w.beam((0, 1.62, 0), (0, 1.62, .34), .05, .05, eD, bevel=0); w.lathe((0, 1.34, .32), [(.17, 0), (.13, .05), (.10, .17), (.04, .24), (0, .25)], eB, n); w.pipe([(0, 1.36, .32), (0, 1.0, .33)], .012, M('plain', '#e8dcc0', 1.), 4); w.lathe((0, .93, .33), [(0, 0), (.035, .02), (.035, .07), (0, .09)], eRED, 6)
kind('e_post', e_post, 40); kind('e_bulb', lambda w: w.lathe((0, 0, 0), [(0, -.02), (.12, .0), (.19, .12), (.21, .24), (0, .25)], eWARM, eN(w, 14)), 60)
# ---- what stands round the floor
def p_bench(w): [w.box((0, .42, -.16 + i * .16), (1.9, .05, .13), eW, bevel=0) for i in range(3)]; [w.box((0, .62 + i * .17, -.27 - i * .04), (1.9, .13, .05), eW, bevel=0) for i in range(2)]; [w.beam((s * .75, 0, .16), (s * .75, .43, .14), .06, .06, eD, bevel=0) for s in (-1, 1)]; [w.beam((s * .75, 0, -.3), (s * .75, .95, -.36), .06, .06, eD, bevel=0) for s in (-1, 1)]
def p_lamp(w): n = eN(w, 16); w.lathe((0, 0, 0), [(.26, 0), (.26, .12), (.12, .3), (.07, .5), (.055, 3.0), (.14, 3.06), (.14, 3.12), (0, 3.12)], M('panel', '#2f5a52', 1.4), n); w.lathe((0, 3.12, 0), [(.12, 0), (.23, .42), (0, .42)], eWARM, n); w.lathe((0, 3.54, 0), [(.28, 0), (.10, .2), (.03, .3), (0, .36)], M('panel', '#2f5a52', 1.4), n)
def p_boat(w):
    with w.at(0, .74, 0): P = [(-.62, -1.4), (.62, -1.4), (.7, 0), (.5, .9), (0, 1.6), (-.5, .9), (-.7, 0)][::-1]; q = [(x * .6, z * .85) for x, z in P]; n = len(P); m = M('paintwood', '#e8b23c', 1.5, wear=.3); [(w.quad((q[(i + 1) % n][0], -.74, q[(i + 1) % n][1]), (q[i][0], -.74, q[i][1]), (P[i][0], 0, P[i][1]), (P[(i + 1) % n][0], 0, P[(i + 1) % n][1]), eW), w.quad((q[i][0], -.72, q[i][1]), (q[(i + 1) % n][0], -.72, q[(i + 1) % n][1]), (P[(i + 1) % n][0], 0, P[(i + 1) % n][1]), (P[i][0], 0, P[i][1]), m)) for i in range(n)]; w.slab(q, -.76, -.70, m, bevel=0); [w.box((0, -.2, z), (1.2, .06, .3), eW, bevel=0) for z in (-.8, .3)]
def p_tub(w): n = eN(w, 18); w.lathe((0, 0, 0), [(.42, 0), (.5, .62), (.55, .64), (.55, .72), (.46, .72), (.42, .56), (0, .56)], M('plain', '#c8703a', 1.), n); [w.blob((x, .82, z), .3, M('grass', c, 1.), i, seg=7) for i, (x, z, c) in enumerate(((-.16, .1, '#6f9a4a'), (.18, .06, '#84ad55'), (0, -.18, '#5d8a45')))]; [w.blob((x, 1.06, z), .09, M('plain', '#e8553f', 1.), i, seg=5) for i, (x, z) in enumerate(((-.2, .16), (.2, .1), (.03, -.2)))]
def p_bike(w):
    n = eN(w, 22)
    for z in (-.52, .52): w.lathe((-.02, .34, z), [(.30, 0), (.34, 0), (.34, .04), (.30, .04), (.30, 0)], eD, n, R=eX); [w.beam((0, .34 - .3 * math.cos(t), z - .3 * math.sin(t)), (0, .34 + .3 * math.cos(t), z + .3 * math.sin(t)), .012, .012, eS, bevel=0) for t in np.arange(1 if w.low else 4) * .785]
    m = M('plain', '#3f9a8c', 1.); [w.beam(a, b, .045, .045, m, bevel=0) for a, b in (((0, .34, -.52), (0, .8, -.2)), ((0, .8, -.2), (0, .84, .34)), ((0, .84, .34), (0, .34, .52)), ((0, .34, 0), (0, .8, .36)), ((0, .34, 0), (0, .8, -.2)), ((0, .34, 0), (0, .34, -.52)))]; w.box((0, .86, -.24), (.16, .06, .28), eWD, bevel=0); w.beam((-.26, 1.0, .3), (.26, 1.0, .3), .04, .04, eS, bevel=0); w.box((0, .62, .62), (.36, .26, .28), M('wicker', '#c89a5c', 1.), bevel=0)
for f in (p_bench, p_lamp, p_boat, p_tub, p_bike): kind(f.__name__, f, 34)
# ---- what they help with: a rope (1 m, to be stretched), its hook, a strong magnet, a stamp as big as a table, a postage stamp for the lens
kind('e_rope', lambda w: w.box((0, 0, 0), (.09, 1., .09), M('plain', '#d8c08a', 1.), bevel=0), 60)
def e_hook(w): w.pipe([(0, 0, 0), (0, -.35, 0), (.28, -.62, 0), (.12, -.95, 0), (-.26, -.84, 0)], .1, eS, 5 if w.low else 9); w.lathe((0, -.05, 0), [(0, 0), (.17, .04), (.17, .16), (0, .2)], eB, eN(w, 14))
kind('e_hook', e_hook, 40)
def e_stamp(w): n = eN(w, 26); w.lathe((0, 0, 0), [(0, 0), (.95, 0), (.95, .16), (.8, .3), (.3, .42), (.2, .7), (.24, 1.3), (.42, 1.6), (.36, 1.95), (0, 2.05)], eWD, n); w.lathe((0, 0, 0), [(.96, .02), (.98, .06), (.96, .13)], eRED, n)
kind('e_stamp', e_stamp, 50)
def e_label(w): # a postage stamp for something very big, 3 m wide and bent round the lens; its edge has teeth, on it a small house and what it costs
    n = 4 if w.low else 12; R_ = 2.4; P = lambda x, y, d=0.: ((R_ + d) * math.sin(x / R_), y, (R_ + d) * math.cos(x / R_) - R_)
    def sheet(x0, x1, y0, y1, m, d, back=False):
        k = max(1, round((x1 - x0) / 3.2 * n))
        for i in range(k): a, b = x0 + (x1 - x0) * i / k, x0 + (x1 - x0) * (i + 1) / k; q = [P(a, y0, d), P(b, y0, d), P(b, y1, d), P(a, y1, d)]; w.quad(*(q[::-1] if back else q), m)
    pap, red, blu = M('plain', '#fbf4e2', 1.), M('plain', '#d8452e', 1.), M('plain', '#2f6f9a', 1.); sheet(-1.5, 1.5, -1.6, 1.6, pap, 0); sheet(-1.5, 1.5, -1.6, 1.6, pap, -.02, True); sheet(-1.25, 1.25, -1.35, 1.35, red, .012); sheet(-1.12, 1.12, -1.22, 1.22, pap, .02); sheet(-1.05, 1.05, -1.15, .2, blu, .028); sheet(-.5, .5, -.75, .15, pap, .036); sheet(-.14, .14, -.75, -.3, red, .044); q = [P(-.68, .12, .04), P(.68, .12, .04), P(0, .72, .04)]; w.mesh(q, [[0, 1, 2]], [(0, 0), (1, 0), (.5, 1)], red); sheet(.55, .68, .75, 1.08, red, .03); sheet(.82, .95, .75, 1.08, red, .03)
    if not w.low:
        for i in range(15): x = -1.5 + (i + .5) * .2; [w.quad(P(x - .05, y - .05, 0), P(x + .05, y - .05, 0), P(x + .05, y + .05, 0), P(x - .05, y + .05, 0), pap) for y in (-1.63, 1.63)]
        for i in range(16): y = -1.6 + (i + .5) * .2; [w.quad(P(x - .05, y - .05, 0), P(x + .05, y - .05, 0), P(x + .05, y + .05, 0), P(x - .05, y + .05, 0), pap) for x in (-1.53, 1.53)]
kind('e_label', e_label, 60)
