# What the hoverboard can slide along (src/sim/grind.js), and everyday things that happen to stand like a ramp: planks on crates, a fallen sign, a trailer, an upturned boat
GRINDS, RAMPS_ = [], []        # GRINDS: (what it is made of, points in the world). r steel, s stone, w wood, c cloth. Benches are not here: src/places/city/grind.js takes them from the entity `spots`
def slide_(k, pts): GRINDS.append((k, [W.world(*p) for p in pts]))
railing0_, lid0_, bridge0_ = railing, lid, skybridge
def railing(pts, y, glow=None): railing0_(pts, y, glow); slide_('r', [(a, y + 1.10, b) for a, b in pts])
def smooth_(P):
    """a closed outline whose small bends become round ones, just as src/sim/grind.js (round) rides them; None if it has a real corner"""
    n = len(P); P = [V(*p) for p in P]; D = [P[(i + 1) % n] - P[i] for i in range(n)]; L = [np.linalg.norm(d) for d in D]; D = [d / l for d, l in zip(D, L)]; T, Q = [], []
    for i in range(n):
        if D[i - 1] @ D[i] < .80: return None
        T.append(D[i - 1] if L[i - 1] > 2.2 * L[i] else D[i] if L[i] > 2.2 * L[i - 1] else D[i - 1] * L[i] + D[i] * L[i - 1]); T[-1] = T[-1] / np.linalg.norm(T[-1])
    for i in range(n):
        u, w, a, b, l = T[i], T[(i + 1) % n], P[i], P[(i + 1) % n], L[i]; an = sum(math.acos(min(1, q @ D[i])) for q in (u, w)); m = 1 if an * l / 8 > .35 else math.ceil(an / .13) or 1
        for t in np.arange(m) / m: Q.append(a * (2 * t ** 3 - 3 * t * t + 1) + b * (3 * t * t - 2 * t ** 3) + u * (t ** 3 - 2 * t * t + t) * l + w * (t ** 3 - t * t) * l)
    return Q
def lid(P, y, m, lip=.9, edge=None, s=1., a=0):
    Q = [tuple((yaw(a) @ V(p[0] * s, 0, p[1] * s))[[0, 2]] * .985) for p in P] if lip and W.world(0, y, 0)[1] < 75 else None; R = Q and smooth_(Q); lid0_(P, y, m, 0 if R else lip, edge, s, a)
    if R: R = R if sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(R, R[1:] + R[:1])) < 0 else R[::-1]; bar([(q[0], y - lip / 2, q[1]) for q in R], .34, lip, edge or m)
    if Q: slide_('s', [(q[0], y + lip / 2, q[1]) for q in Q + Q[:1]])
def skybridge(a, b, y, w=4.4):
    bridge0_(a, b, y, w); p, q = V(a[0], y + 1.15, a[1]), V(b[0], y + 1.15, b[1]); d = (q - p) / np.linalg.norm(q - p); o = V(d[2], 0, -d[0]) * w / 2
    for s in (-1, 1): slide_('r', [tuple(p + o * s), tuple(q + o * s)])
def split_(k, P):
    """a line that turns sharply is several lines; a corner ends the ride"""
    out, L = [], [P[0]]
    for i in range(1, len(P)):
        if math.dist(P[i], L[-1]) < .05: continue
        if len(L) > 1:
            u, v = V(*L[-1]) - V(*L[-2]), V(*P[i]) - V(*L[-1])
            if u @ v < .80 * np.linalg.norm(u) * np.linalg.norm(v): out.append(L); L = [L[-1]]
        L.append(P[i])
    out.append(L); return [(k, l) for l in out if len(l) > 1 and sum(math.dist(p, q) for p, q in zip(l, l[1:])) > 1.6]
# ---------------------------------------------------------------- things to slide along that were missing: low walls with light under their edge, and long benches
STONE_ = M('slabs', '#e6d8c0', 1.8, wear=.3)
def ledge_(x, z, a, L=9., y=Y):
    with W.at(x, y, z, a): W.box((0, 0, 0), (.62, .74, L), STONE_, bevel=.03); W.box((0, .74, 0), (.80, .12, L + .16), WHT, bevel=.02); [W.box((s * .33, .66, 0), (.05, .06, L - .3), neon('cyan', .5), bevel=0, solid=False) for s in (-1, 1)]; slide_('s', [(0, .86, -L / 2 - .08), (0, .86, L / 2 + .08)])
def wave_(x, z, a, L=39., A=1.3, y=Y):       # a long bench that winds
    P = [(A * sin(t * 3 * pi) * min(1, t * 9, (1 - t) * 9), t * L - L / 2) for t in np.linspace(0, 1, 40)]
    with W.at(x, y, z, a):
        bar([(p, 0, q) for p, q in P], .62, .74, STONE_, loop=False); bar([(p, .66, q) for p, q in P], .71, .06, neon('cyan', .5), solid=False, loop=False); bar([(p, .74, q) for p, q in P], .80, .12, WHT, loop=False); slide_('s', [(p, .86, q) for p, q in P])
        for p, q in (P[0], P[-1]): W.lathe((p, 0, q), [(.50, 0), (.50, .74), (.60, .74), (.60, .86), (0, .86)], WHT, 18)
def settle_(x, z, a, L=8.4, y=Y):
    with W.at(x, y, z, a): [W.box((-.24 + i * .16, .46, 0), (.13, .06, L), DECKW, bevel=.01) for i in range(4)]; W.beam((0, .56, -L / 2), (0, .56, L / 2), .07, .06, CHROME, bevel=0); [W.box((0, 0, t), (.52, .46, .10), DARK, bevel=.01) for t in np.linspace(-L / 2 + .5, L / 2 - .5, 5)]; slide_('w', [(0, .59, -L / 2), (0, .59, L / 2)])
# ---------------------------------------------------------------- the ramps. Each looks along +z: its foot at 0, its upper edge at z l, h high
CRATE_, STEELP, SKIPM = M('planks', '#b98a5c', 1.2, wear=.4), M('steel', '#8b9299', 1.4, dirt=.35), M('panel', '#f0b030', 1.6, wear=.5, dirt=.25)
def deck_(w, l, h, m, thick=.07, x=0, z0=0, solid=True, **k):
    """a sloping sheet from the ground up"""
    t = V(0, h, l) / math.hypot(h, l); W.beam((x, z0 * h / l - thick / 2 + .02, z0), (x, h - thick / 2, l), w, thick, m, bevel=0, solid=solid, **k)
def cone_(x, z, y=0): W.lathe((x, y, z), [(.24, 0), (.24, .05), (.17, .06), (.05, .62), (0, .64)], M('panel', '#ff7a3a', 1.4), 10, solid=False); W.lathe((x, y + .28, z), [(.135, 0), (.10, .14)], WHT, 10, solid=False)
def r_plank(l=5.8, h=1.75, w=2.5):       # boards on a stack of crates, unloaded and forgotten
    for i, (s, q) in enumerate(((-.94, .0), (-.31, -.22), (.32, .08), (.95, -.12))): deck_(.58, l, h, CRATE_ if i % 2 else DECKW, .08, s, q)
    W.box((-.62, 0, l - .75), (1.15, h - .40, 1.1), CRATE_, 4, bevel=.03); W.box((.62, 0, l - .72), (1.1, h - .42, 1.1), M('planks', '#a87a4c', 1.2, wear=.4), -5, bevel=.03); W.box((.3, 0, l + .55), (1.0, .95, .9), CRATE_, 14, bevel=.03); W.box((-1.0, 0, l + .75), (.8, .7, .8), M('paintwood', '#2f8f8a', 1.3, wear=.5), -20, bevel=.03)
    [W.beam((s * .55, h - .47, l - 1.4), (s * .55, h - .47, l - .15), .08, .10, DARK, bevel=0) for s in (-1, 1)]; return w, l, h
def r_sign(k='karaoke', l=9.2, h=2.45, w=2.36):        # a tall sign that has come off its wall and lies on a cooling box, still lit
    u, v, uw, vh = CITY[k]; e = .001; deck_(w + .14, l, h, DARK, .20); q = h / l
    for s in (-1, 1): W.beam((s * (w / 2 + .06), .05, .05), (s * (w / 2 + .06), h + .03, l), .10, .09, CHROME, bevel=0, solid=False)
    W.quad((w / 2, .16 * q + .035, .16), (-w / 2, .16 * q + .035, .16), (-w / 2, h + .012 - .1 * q, l - .1), (w / 2, h + .012 - .1 * q, l - .1), M('screen', '#ffffff', 1, .5), uv=[[u + uw - e, v + e], [u + e, v + e], [u + e, v + vh - e], [u + uw - e, v + vh - e]], solid=False)
    W.box((0, 0, l - 1.1), (2.0, h - .56, 1.3), M('panel', '#cfd2cc', 2.4, wear=.4, dirt=.3), bevel=.05); W.box((0, .3, l - .42), (1.6, 1.0, .06), M('corrugated', '#9aa0a0', 1.2), bevel=0); W.pipe([(-.7, h - .5, l - .5), (-.9, .5, l + .6), (-1.5, .05, l + 1.3), (-1.2, .04, l + 2.2)], .05, DARK, 5, solid=False); W.light(0, h + .6, l * .6, HUE[k], 2.); return w, l, h
def r_trailer(l=7.4, h=2.05, w=2.6):       # a car trailer, tipped back to load, with nobody there
    deck_(w, l, h, DECKW, .10); [W.beam((s * (w / 2 + .05), .02, 0), (s * (w / 2 + .05), h - .02, l), .10, .16, SKIPM, bevel=0) for s in (-1, 1)]
    for s in (-1, 1):
        for t in (3.7, 4.65): W.lathe((s * 1.42, .43, t), [(0, -.11), (.38, -.11), (.43, -.06), (.43, .06), (.38, .11), (0, .11)], DARK, 18, R=rot(z=90)); W.lathe((s * 1.42, .43, t), [(.2, -.13), (.2, .13)], CHROME, 10, R=rot(z=90), solid=False)
        W.beam((s * .5, h - .16, l - .2), (0, .75, l + 1.5), .12, .12, SKIPM, bevel=0); W.beam((s * .9, 0, l - .5), (s * .9, h - .16, l - .5), .10, .10, DARK, bevel=0); W.box((s * 1.0, 0, l - .5), (.3, .05, .3), DARK, bevel=0)
    W.beam((0, 0, l + 1.45), (0, .8, l + 1.45), .10, .10, DARK, bevel=0); W.box((0, .74, l + 1.6), (.2, .14, .4), CHROME, bevel=0); [W.box((s * 1.1, h - .30, l + .03), (.24, .12, .05), neon('red', .7), bevel=0, solid=False) for s in (-1, 1)]; return w, l, h
def r_skip(l=6.0, h=1.75, w=2.4):       # a builder's skip with an old steel door laid over its edge
    deck_(w, l, h, STEELP, .06); z0, z1 = l - 1.05, l + 1.9; H = h - .34
    for s in (-1, 1): W.quad(*((s * .85, 0, z0 + .5), (s * .85, 0, z1 - .5), (s * 1.15, H, z1), (s * 1.15, H, z0))[::-s], SKIPM); W.quad(*((s * .80, .1, z0 + .5), (s * .80, .1, z1 - .5), (s * 1.10, H, z1), (s * 1.10, H, z0))[::s], SKIPM); W.beam((s * 1.15, H, z0), (s * 1.15, H, z1), .12, .12, SKIPM, bevel=0)
    W.quad((.85, 0, z0 + .5), (-.85, 0, z0 + .5), (-1.15, H, z0), (1.15, H, z0), SKIPM); W.quad((-.85, 0, z1 - .5), (.85, 0, z1 - .5), (1.15, H, z1), (-1.15, H, z1), SKIPM); W.beam((-1.15, H, z1), (1.15, H, z1), .12, .12, SKIPM, bevel=0); W.beam((-1.15, H, z0), (1.15, H, z0), .12, .12, SKIPM, bevel=0)
    q = np.random.RandomState(4); [W.blob((q.uniform(-.7, .7), H - .45, q.uniform(z0 + .9, z1 - .6)), q.uniform(.3, .5), M('concrete', '#b9ac98', 2.), i, .4, 1, 7) for i in range(6)]; W.beam((-.4, .7, z1 - .8), (-.9, H + .7, z1 - .2), .09, .12, CRATE_, bevel=0, solid=False); return w, l, h
def r_boat(l=6.4, h=1.8, w=2.1, c='#e2543f'):        # a flat rowing boat, turned over to be painted, its bow up on a trestle
    m, n = M('paintwood', c, 1.4, wear=.4), 9; f = lambda t: (w / 2 * (1 - .30 * max(0, (t - .55) / .45) ** 2), h * t, l * t); P = [f(t) for t in np.linspace(0, 1, n)]
    for (a0, y0, z0), (a1, y1, z1) in zip(P, P[1:]):
        W.quad((a0, y0 + .02, z0), (-a0, y0 + .02, z0), (-a1, y1 + .02, z1), (a1, y1 + .02, z1), m); W.quad((-a0, y0 - .06, z0), (a0, y0 - .06, z0), (a1, y1 - .06, z1), (-a1, y1 - .06, z1), DECKW)
        for s in (-1, 1): d0, d1 = min(.42, y0 + .03), min(.42, y1 + .03); W.quad(*((s * a0, y0 + .02, z0), (s * a1, y1 + .02, z1), (s * (a1 + .16), y1 - d1, z1 + .02), (s * (a0 + .16), y0 - d0, z0))[::s], m); W.beam((s * (a0 + .16), y0 - d0 + .03, z0), (s * (a1 + .16), y1 - d1 + .03, z1), .07, .06, DECKW, bevel=0, solid=False)
    [W.beam((x, .07, .3), (x, h * .97 + .05, l * .97), .06, .05, WHT, bevel=0, solid=False) for x in (-.45, .45)]
    a1 = P[-1][0]; W.quad((-a1, h + .02, l), (a1, h + .02, l), (a1 + .16, h - .42, l + .02), (-a1 - .16, h - .42, l + .02), m); W.quad((-a1 - .16, h - .42, l + .02), (a1 + .16, h - .42, l + .02), (a1, h + .02, l), (-a1, h + .02, l), m)
    for s in (-1, 1): W.beam((s * .6, 0, l - 1.2), (s * .6, h - .30, l - .75), .09, .09, CRATE_, bevel=0); W.beam((s * .6, 0, l - .35), (s * .6, h - .30, l - .75), .09, .09, CRATE_, bevel=0)
    W.beam((-.95, h - .32, l - .75), (.95, h - .32, l - .75), .12, .12, CRATE_, bevel=0); W.lathe((1.6, 0, l - 1.), [(0, 0), (.17, 0), (.19, .34), (.16, .34), (.15, .28), (0, .28)], M('panel', c, 1.), 12); W.beam((-1.5, .03, 1.2), (-1.7, .03, 3.9), .06, .05, DECKW, bevel=0, solid=False); W.box((-1.72, .01, 4.2), (.2, .04, .7), DECKW, bevel=0, solid=False); return w - .1, l, h
def r_drum(l=6.6, h=1.95, w=2.4):       # two big reels of cable and a sheet of steel against them
    deck_(w, l, h, STEELP, .06)
    for s in (-1, 1): W.lathe((s * .95, .86, l - .55), [(0, -.09), (.86, -.09), (.86, .09), (0, .09)], CRATE_, 24, R=rot(z=90))
    W.lathe((0, .86, l - .55), [(.56, -.86), (.56, .86)], M('cloth', '#2a3040', .5), 18, R=rot(z=90)); W.beam((-1.0, h - .12, l - .6), (1.0, h - .12, l - .6), .16, .14, CRATE_, bevel=0)
    W.lathe((1.5, 0, l + 1.3), [(0, 0), (.62, 0), (.62, .12), (.34, .12), (.34, .62), (.62, .62), (.62, .74), (0, .74)], CRATE_, 20); W.pipe([(1.1, .4, l + 1.2), (.4, .06, l + 1.6), (-.3, .05, l + 2.4), (-1.2, .05, l + 2.1)], .05, DARK, 5, solid=False); return w, l, h
def r_road(l=5.6, h=1.5, w=2.6):        # road works: a heap of sand and the plate that belongs over the hole
    deck_(w, l, h, STEELP, .06); W.blob((0, .1, l + .05), (1.75, 1.18, 1.5), M('sand', '#d9b98c', 3.), 3, .10, 1.4, 16, solid=True)
    [cone_(x, z) for x, z in ((-1.9, .2), (1.9, .2), (-2.3, l - .4), (2.3, l + .2), (-1.2, l + 2.2), (1.3, l + 2.4))]; W.box((-2.4, 0, l + 1.6), (.1, 1.0, .1), DARK, bevel=0, solid=False); W.lathe((-2.4, 1.0, l + 1.6), [(0, 0), (.12, .04), (.12, .2), (0, .25)], neon('gold', .9), 8, solid=False); W.beam((2.2, .05, 2.2), (2.5, .05, 4.0), .06, .06, DECKW, bevel=0, solid=False); W.box((2.55, .03, 4.2), (.3, .04, .4), CHROME, bevel=0, solid=False); return w, l, h
JIB = dict(x=-190., z=-19., l=43., side=3.6, top=1.2)       # the arm of a crane that has come down on the train's beam: a long way up from the middle of the avenue
def r_jib(l=43., h=12.9, w=2.3):
    m = M('panel', '#f0b030', 1.8, wear=.5, dirt=.2); n = 26; at = lambda t, x=0, d=0.: (x, h * t - d, l * t); deck_(w, l, h, M('planks', '#c99c6c', 1.6, wear=.5), .07)
    for s in (-1, 1): W.beam(at(0, s * 1.12, -.03), at(1, s * 1.12, .06), .13, .13, m, bevel=0, solid=False); W.beam(at(.06, s * .5, .9), at(1, s * .5, .95), .11, .11, m, bevel=0, solid=False)
    for i in range(1, n):
        a, b = i / n, (i + 1) / n
        for s in (-1, 1): W.beam(at(a, s * 1.1, .05), at((a + b) / 2, s * .5, .92 * min(1, a * 9)), .06, .06, m, bevel=0, solid=False); W.beam(at((a + b) / 2, s * .5, .92 * min(1, a * 9)), at(b, s * 1.1, .05), .06, .06, m, bevel=0, solid=False)
        if i % 5 == 0: [W.lathe(at(a, s * 1.12, -.04), [(0, 0), (.09, .03), (0, .12)], neon('red', .8), 6, solid=False) for s in (-1, 1)]
    # what carries it before it reaches the beam, its cable, and the block with the hook
    for t in (.36, .70): [W.beam((s * .95, 0, l * t), (s * .55, h * t - .95, l * t), .16, .16, DARK, bevel=0) for s in (-1, 1)]; W.beam((-.75, h * t * .45, l * t), (.75, h * t * .45, l * t), .10, .10, DARK, bevel=0)
    W.box((-2.6, 0, 5.5), (1.0, .8, 1.5), M('concrete', '#c8c0b4', 2.), 12, bevel=.05); [cone_(x, z) for x, z in ((-2.4, 2.2), (2.4, 2.2), (-2.2, 9), (2.2, 9))]; return w, l, h
def ramp_(f, x, z, a, y=Y, **k):
    with W.at(x, y, z, a): w, l, h = f(**k); RAMPS_.append((W.world(0, 0, 0), W.yaw(0), w, l, h))
def ramps():
    B0, B1, S = 95.7, 114.3, 369.9
    ramp_(r_plank, 33.4, 84, 180)                       # in sight of where he starts
    ramp_(r_plank, -174, B0, 90); ramp_(r_sign, 20, B0, 270, k='karaoke'); ramp_(r_boat, -62, B1, 90, c='#2f8f8a'); ramp_(r_drum, 236, B1, 270); ramp_(r_skip, 166, B0, 90); ramp_(r_trailer, 330, B1, 270)
    ramp_(r_boat, -130, S, 90); ramp_(r_sign, 218, S, 270, k='noodle'); ramp_(r_plank, S, -60, 0); ramp_(r_drum, S, 160, 180); ramp_(r_boat, -S, 40, 180, c='#f0a72e'); ramp_(r_skip, -S, -210, 0); ramp_(r_trailer, 70, -S, 90); ramp_(r_plank, -150, -S, 270)
    ramp_(r_trailer, 47, 349, 0); ramp_(r_drum, -190, 350, 0); ramp_(r_road, 150, 290, 180); ramp_(r_road, -58, 0, 90); ramp_(r_road, -80, -30, 180); ramp_(r_sign, 33.2, -96, 0, k='arcade')
    J = JIB; a = math.degrees(math.atan2(-(J['side'] - J['top']), -J['l'])); L = math.hypot(J['l'], J['side'] - J['top']); ramp_(r_jib, J['x'] + J['side'], J['z'], a, l=L)
    # low walls and long benches: along the canal, and round the sea. Several in a row, so that he can hop from one to the next
    for x in (-150, -136, -122, -20, -6, 76, 178, 192, 206): ledge_(x, 93.4, 90)
    for x in (-158, -145, -30, -17, -4, 180, 193, 275, 288): settle_(x, 116.4, 90)
    for t in (-100, -86, -72, 100, 114, 128): settle_(-(S - 4.6), t, 0)
    for t in (-86, 114): wave_(S - 4.6, t, 0); wave_(t, -(S - 4.6), 90)
AFTER.append(ramps)
def slides():
    m = MONO + MONO[:1]; slide_('r', [(a, MY - .19, b) for a, b in m])
    for a, s in ((0, 1), (180, -1)):       # the walls beside the ways down into the sea
        with W.at(0, 0, 0, a): [slide_('s', [(g * s + e * 7.2, Y + .25, EDGE - .1), (g * s + e * 7.2, .5, EDGE + 13.7)]) for g, _ in AX for e in (-1, 1)]
    for n, k, P in (('stallC', 'c', ((-1.5, 2.95, -.1), (1.5, 2.95, -.1))),):
        for Q, t, _ in W.kinds[n]['at']: GRINDS.append((k, [[round(float(v), 3) for v in Q @ V(*p) + t] for p in P]))
    # nothing of the pavement stands in a ramp, or where he comes down behind it
    def free(p):
        for (x, y, z), a, w, l, h in RAMPS_:
            c, s = cos(math.radians(a)), sin(math.radians(a)); dx, dz = p[0] - x, p[2] - z; u, v = dx * c - dz * s, dx * s + dz * c
            if abs(p[1] - y) < 2 and abs(u) < w / 2 + .5 and -9 < v < l + 4: return False
        return True
    for n in ('bin', 'plantC', 'lampB', 'benchC', 'bush', 'cafe'): W.kinds[n]['at'] = [q for q in W.kinds[n]['at'] if free(q[1])]
    L = [q for k, p in GRINDS for q in split_(k, p)]; E_('grinds', 0, 0, 0, L=[[k] + [round(float(v), 3) for p in P for v in p] for k, P in L]); E_('ramps', 0, 0, 0, L=[[round(float(v), 3) for v in (*p, a, w, l, h)] for p, a, w, l, h in RAMPS_])
AFTER.append(slides)
