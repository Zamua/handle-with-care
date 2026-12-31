"""Everything that stands on the new land of vast_snow.py: the lower town with its clock tower, the frozen lake, the cabins, the giant snowman, the engine sheds. Run inside snow.py after snow_dress.py"""
def plain(build):
    """for the inside of a kind: other kinds and lamps don't work in there. No stains either (one of them and the windows lose their glass), and snow that is not ground, which grows green on stored things"""
    def f(w):
        global pic, SNOW
        old = pic, SNOW; w.put = lambda *a, **k: None; w.light = lambda *a, **k: None; pic = lambda *a, **k: None; SNOW = SNOWP
        try: build(w)
        finally: del w.put, w.light; pic, SNOW = old
    return f
W.group = 'main'; radians = math.radians
GREENR, BLUER, YELR = M('tiles', '#4f7f6a', 2.2), M('tiles', '#4d6a94', 2.2), M('tiles', '#c98a35', 2.2); CREAMW, IRONB = M('plaster', '#f3e6cf', 2.6), M('panel', '#39424d', 2.)
# ---- houses: width, depth, height, wood, roof
CH = [(7.5, 6.4, 3.6, '#d9a877', REDR), (6.4, 6., 3.4, '#b87a50', GREENR), (8.4, 6.6, 6.2, '#e0c09a', REDR), (7., 6.2, 6., '#c98a5a', BLUER), (6.2, 5.6, 3.3, '#8f5f42', YELR), (9.6, 7., 6.6, '#d8a878', GREENR)]
def _chalk(k):
    w_, d_, h_, c_, r_ = CH[k]
    def f(w):
        chalet(0, 0, 0, 0, w_, d_, h_, c_, r_, seed=20 + k)
        if h_ > 5:      # a balcony along the front, and windows over it
            w.box((0, 3.1, d_ / 2 + .55), (w_ - .4, .14, 1.1), TIMBD, bevel=.02); [w.box((x, 3.24, d_ / 2 + 1.04), (.09, .8, .09), TIMB, bevel=0) for x in np.linspace(-w_ / 2 + .3, w_ / 2 - .3, 7 if w.low else 13)]; w.box((0, 4.0, d_ / 2 + 1.04), (w_ - .4, .1, .16), TIMB, bevel=.02); [window(x, 3.9, d_ / 2, 0, 1., 1.2, True, False, '#c95a40') for x in (-w_ * .28, w_ * .28)]
    return plain(f)
for k_ in range(6): W.kind('chal%d' % k_, _chalk(k_), 520, 26, big=True, occ=True, lamp=(CH[k_][0] * .24, 1.9, CH[k_][1] / 2 + 1.2, '#ffbf78', 4.))
def khouse(x, y, z, a, k, s=1., foot=0., solid=True):
    """one of the stored houses. What he bumps into and stands on is a plain shape of the same size. foot: how far its base goes down"""
    w_, d_, h_, _, _ = CH[k]; W.put('chal%d' % k, x, y, z, a, s); H = w_ * .52; o = .8
    with W.at(x, y, z, a, R=yaw(a) * s):
        if foot: W.box((0, -foot, 0), (w_ + .24, foot + .3, d_ + .24), STONEW, bevel=.06)
        if not solid: return
        with W.set(show=False, solid=True):
            W.box((0, -2, 0), (w_, h_ + 2, d_), TIMB); dz = d_ / 2 + .8; e = h_ - o * H / (w_ / 2)
            for sg in (-1, 1): p = [(sg * (w_ / 2 + o), e, sg * dz), (sg * (w_ / 2 + o), e, -sg * dz), (0, h_ + H, -sg * dz), (0, h_ + H, sg * dz)]; W.quad(*[V(*q_) + V(0, .3, 0) for q_ in p], REDR); W.quad(*[V(*q_) for q_ in p[::-1]], REDR); W.mesh([(-w_ / 2, h_, sg * d_ / 2), (w_ / 2, h_, sg * d_ / 2), (0, h_ + H, sg * d_ / 2)], [[0, 1, 2] if sg > 0 else [0, 2, 1]], [(0, 0), (1, 0), (0, 1)], TIMB)
            W.box((w_ * .24, h_ + H * .3, -d_ * .2), (.8, H * .9 + .7, .8), TIMB)
            if h_ > 5: W.box((0, 3.1, d_ / 2 + .55), (w_ - .4, .14, 1.1), TIMB); W.box((0, 3.24, d_ / 2 + 1.04), (w_ - .4, .86, .1), TIMB)
def sign(x, y, z, a, t, c='#3d5a56', h=.38):
    with W.at(x, y, z, a), W.set(solid=False): signs.made(W, t, (0, 0, 0), h * 1.25, c, '#ffe6a8', kind='arch' if len(t) < 9 else 'notch', wood='#d9a771', glow=.8)
# ---- small things
def _pile(w): [w.lathe(((i - (4 - j) / 2) * .46, .23 + j * .40, -1.1), [(0, 0), (.22, .0), (.23, 2.2), (0, 2.2)], M('bark', '#9a7a5e', 1.) if (i + j) % 3 else M('planks', '#c79a6a', 1.), 7 if w.low else 10, R=rot(90)) for j in range(4) for i in range(5 - j)]; w.box((0, 1.72, 0), (1.5, .16, 2.1), SNOWP, bevel=.05)
def _sled(w): [w.pipe([(s * .28, .06, -.6), (s * .28, .05, .45), (s * .28, .16, .68), (s * .28, .34, .74)], .03, IRONB, 5) for s in (-1, 1)]; [w.box((x, .24, 0), (.13, .04, 1.2), M('planks', '#c8402f', 1.2), bevel=.01) for x in (-.24, -.08, .08, .24)]; [w.box((0, .06, z), (.5, .18, .07), TIMB, bevel=0) for z in (-.4, .35)]
def _skis(w):
    w.box((0, 0, 0), (2.2, .1, .5), TIMB, bevel=.02); [w.box((x, .1, 0), (.1, 1.1, .1), TIMB, bevel=0) for x in (-1., 1.)]; w.box((0, 1.1, 0), (2.2, .1, .14), TIMB, bevel=.02)
    for i in range(7): c = ('#d8452f', '#3b6fd6', '#e8b83a', '#3f8f94')[i % 4]; w.box((-.8 + i * .27, .08, .16), (.09, 1.75 + .1 * (i % 3), .03), M('plain', c), R=rot(-7), bevel=0)
def _tent(w):
    n = 8; c = M('cloth', '#d8553a', 1.6); d = M('cloth', '#f0e2c8', 1.6)
    for i in range(n): a, b = i * 2 * pi / n, (i + 1) * 2 * pi / n; m = c if i % 2 else d; w.quad((sin(a) * 1.5, 0, cos(a) * 1.5), (sin(b) * 1.5, 0, cos(b) * 1.5), (sin(b) * 1.3, 1.7, cos(b) * 1.3), (sin(a) * 1.3, 1.7, cos(a) * 1.3), m); w.mesh([(sin(a) * 1.3, 1.7, cos(a) * 1.3), (sin(b) * 1.3, 1.7, cos(b) * 1.3), (0, 2.5, 0)], [[0, 1, 2]], [(0, 0), (1, 0), (.5, 1)], m)
    w.quad((-.45, 0, 1.52), (.45, 0, 1.52), (.4, 1.5, 1.36), (-.4, 1.5, 1.36), M('plain', '#2a1e1a')); w.cyl((0, 2.45, 0), .04, .6, TIMB, 5)
def _bunt(w):       # a string of small flags, one long, 1 m
    for i in range(6): x = -.5 + (i + .5) / 6; w.mesh([(x - .055, 0, 0), (x + .055, 0, 0), (x, -.16, 0)], [[0, 2, 1], [0, 1, 2]], [(0, 0), (.1, 0), (.05, .15)], M('cloth', ('#d8452f', '#f4d35e', '#3f8f94', '#ffffff')[i % 4], 1.))
for n_, f_, far_ in (('pile', _pile, 130), ('sled', _sled, 80), ('skis', _skis, 90), ('tent', _tent, 170)): W.kind(n_, plain(f_), far_, 16, big=n_ == 'tent')
def solidbox(x, y, z, a, sx, sy, sz):
    with W.set(show=False, solid=True): W.box((x, y, z), (sx, sy, sz), TIMB, a=a)
def pile(x, z, a, y=None): y = gy(x, z) if y is None else y; W.put('pile', x, y, z, a); solidbox(x, y, z, a, 1.9, 1.8, 2.2)
def sled(x, z, a, y=None): W.put('sled', x, gy(x, z) if y is None else y, z, a)
def skis(x, z, a): y = gy(x, z); W.put('skis', x, y, z, a); solidbox(x, y, z, a, 2.2, 1.2, .4)
def tent(x, z, a): W.put('tent', x, YL + .02, z, a); W.lathe((x, YL, z), [(1.5, 0), (1.3, 1.7), (0, 2.5)], TIMB, 8) if False else solidbox(x, YL, z, a, 2.3, 1.9, 2.3)
def bench(x, z, a, y=None): W.put('bench', x, gy(x, z) if y is None else y, z, a); solidbox(x, gy(x, z) if y is None else y, z, a, 1.9, .47, .5)
def flags(a, b, sag=.7, n=None):
    """a rope with small flags from one to the other"""
    a, b = V(*a), V(*b); L = float(np.linalg.norm(b - a)); n = n or max(6, int(L / .5)); P = [a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0) for t in np.linspace(0, 1, n + 1)]; W.pipe([tuple(p) for p in P[::2]], .02, TIMBD, 4, solid=False); d = (b - a) / L; h = V(d[0], 0, d[2])
    for i, (p, q_) in enumerate(zip(P, P[1:])): W.mesh([p, q_, (p + q_) / 2 - V(0, .42, 0)], [[0, 2, 1], [0, 1, 2]], [(0, 0), (.4, 0), (.2, .4)], M('cloth', ('#d8452f', '#f4d35e', '#3f8f94', '#ffffff')[i % 4], 1.), solid=False)
def low(pts, h=1.0):
    """a fence one can jump over: what stops him is the fence, not the air over it"""
    for (a, b), (c, d) in zip(pts, pts[1:]):
        L = math.hypot(c - a, d - b); n = max(1, round(L / 2.2)); f = lambda t: (a + (c - a) * t, gy(a + (c - a) * t, b + (d - b) * t), b + (d - b) * t); P = [f(i / n) for i in range(n + 1)]
        for p in P: W.box((p[0], p[1] - .4, p[2]), (.15, h + .5, .15), TIMB, solid=False, bevel=.02); W.box((p[0], p[1] + h + .1, p[2]), (.22, .09, .22), SNOWP, solid=False, bevel=.03)
        for p, q_ in zip(P, P[1:]):
            [W.beam((p[0], p[1] + k, p[2]), (q_[0], q_[1] + k, q_[2]), .07, .13, TIMB, solid=False) for k in (h * .5, h * .92)]
            with W.set(show=False, solid=True): W.beam((p[0], p[1] + h * .45, p[2]), (q_[0], q_[1] + h * .45, q_[2]), .12, h, TIMB)
def steps_down(w, n, wd):
    """logs across a steep street"""
    d = np.gradient(w.P, axis=0)
    for i in np.linspace(2, len(w.P) - 3, n).astype(int): p = w.P[i]; W.box((p[0], gy(p[0], p[2]) - .12, p[2]), (wd, .2, .24), TIMB, a=math.degrees(math.atan2(d[i][0], d[i][2])), solid=False, bevel=.04)

# ================================================================ the meadow above the edge of the world
giantX, giantZ = 82., 106.; Yg = YM
def giant(x, z):
    """a snowman as tall as a house, with steps of packed snow up to his hat"""
    y = YM; W.blob((x, y + 3.4, z), (4.6, 4.2, 4.6), SNOWP, 5, .05, 1., 30); W.blob((x, y + 9.6, z), (3.3, 3.1, 3.3), SNOWP, 6, .05, 1., 26); W.blob((x, y + 14., z), (2.3, 2.2, 2.3), SNOWP, 7, .04, 1., 24)
    W.lathe((x, y + 15.7, z), [(0, 0), (2.7, 0), (2.7, .3), (1.6, .35), (1.55, 2.6), (0, 2.6)], M('cloth', '#2f3b4c', 2.), 24); W.lathe((x, y + 16.1, z), [(1.68, 0), (1.68, .5)], M('cloth', '#c8402f', 1.), 24, solid=False)
    with W.at(x, y, z, 250), W.set(solid=False):
        W.lathe((0, 13.9, 2.1), [(.34, 0), (.24, .9), (0, 2.1)], M('plaster', '#ee7a1c', 1.), 10, R=rot(80)); [W.blob((s * .8, 14.8, 1.93), (.27, .3, .16), M('rock', '#2b2a2e', 1.), 3, .1, 1, 10) for s in (-1, 1)]; [W.blob((sin(t) * 1.25, 13.2 - .35 * cos(t * 1.6), cos(t) * 2.05), .15, M('rock', '#2b2a2e', 1.), 4, .1, 1, 8) for t in np.linspace(-.55, .55, 6)]; [W.blob((0, h_, r_), (.3, .3, .2), M('rock', '#2b2a2e', 1.), 5, .1, 1, 10) for h_, r_ in ((10.9, 2.95), (9.7, 3.3), (8.5, 3.15))]
        W.lathe((0, 11.75, 0), [(2.2, 0), (2.5, .25), (2.5, .7), (2.1, 1.)], M('cloth', '#c8402f', 1.), 26); W.box((1.6, 8.7, 2.75), (.9, 3.3, .3), M('cloth', '#c8402f', 1.), R=rot(-6), bevel=.05); [W.pipe([(s * 2.8, 10.4, 0), (s * 5.2, 11.8, .6), (s * 6.6, 11.6, 1.2)], [.22, .16, .1], TIMBD, 7) for s in (-1, 1)]; [W.pipe([(s * 5.6, 11.75, .8), (s * 6.4, 12.8, .5)], .07, TIMBD, 5) for s in (-1, 1)]
    # steps: up round him, each a jump from the last
    for i in range(11): t = radians(200 + i * 33); r_ = 5.6 - i * .22; h_ = 1.3 + i * 1.32; W.box((x + sin(t) * r_, y + h_ - .5, z + cos(t) * r_), (2.1, .5, 1.9), SNOWP, a=math.degrees(t), bevel=.12); W.beam((x + sin(t) * (r_ - .4), y + h_ - .7, z + cos(t) * (r_ - .4)), (x + sin(t) * 2.2, y + h_ - 1.5, z + cos(t) * 2.2), .26, .26, TIMBD, solid=False)
giant(giantX, giantZ)
khouse(60, YM, 97, 0, 5); sign(60, YM + 2.85, 101.75, 0, 'COCOA'); khouse(74, YM, 96.6, -8, 1); khouse(91, YM, 98.6, -30, 0)
[bench(x, z, a) for x, z, a in ((56, 103.6, 180), (64, 103.6, 180), (92, 112, 90), (92, 119, 90), (72, 124.6, 0))]; [sled(x, z, a) for x, z, a in ((60, 121.5, 230), (57.4, 120, 200), (62.4, 123.6, 260), (66, 101.6, 40), (47, 107, 90))]; skis(67, 100.4, 0); skis(52, 99.6, 10); [pile(x, z, a) for x, z, a in ((80.4, 96, 4), (68.4, 94.6, 90))]
low([(50.5, 94), (52, 92.6), (96, 92.6), (97.4, 95), (97.4, 125.6), (94, 127.4), (64, 127.4)]); [lamp(x, YM, z, a) for x, z, a in ((54, 107, 90), (69, 103, 180), (88, 103, 200), (70, 121, 0), (90, 123, 250), (60, 116.6, 90))]
# a fort of snow blocks for children
for i, (x, z, a, n) in enumerate(((68, 113, 0, 5), (65.2, 115.4, 90, 4), (70.8, 115.4, 90, 3))):
    with W.at(x, YM, z, a): [W.box(((k - (n - 1) / 2) * 1.05 + .5 * (j % 2), j * .62, 0), (1.0, .6, .8), SNOWP, bevel=.08) for j in range(2) for k in range(n - j)]
for a_, b_ in (((54, YM + 3.5, 107), (69, YM + 3.5, 103)), ((69, YM + 3.5, 103), (88, YM + 3.5, 103))): flags(a_, b_, 1.)
# the road down to the village
R1 = WAYS[1]
for s_ in np.arange(8, R1.s[-1] - 16, 13): i = int(np.searchsorted(R1.s, s_)); p, d_ = R1.P[i], R1.P[i + 1] - R1.P[i]; d_ /= np.hypot(d_[0], d_[2]); x, z = p[0] - d_[2] * 3.4, p[2] + d_[0] * 3.4; lamp(x, gy(x, z), z, math.degrees(math.atan2(d_[2], -d_[0])))
low([(p[0] + n_[0], p[2] + n_[1]) for p, n_ in [(R1.P[i], (lambda d: (-d[2] / math.hypot(d[0], d[2]) * 4.4, d[0] / math.hypot(d[0], d[2]) * 4.4))(R1.P[i + 2] - R1.P[i])) for i in np.linspace(30, len(R1.P) - 60, 12).astype(int)]]) if False else None
khouse(9, gy(9, 131.5), 131.5, 188, 4, foot=5); khouse(-10, gy(-10, 128) , 128, 200, 1, foot=5); khouse(33, gy(33, 135), 135, 180, 3, foot=5)

def post(x, z, y, a, *names):
    """a signpost. names: what it says, and which way the arrow points: 1 right, -1 left"""
    W.cyl((x, y - .3, z), .09, 2.9, TIMBD, 8); W.blob((x, y + 2.65, z), (.2, .14, .2), SNOWP, 2, .1, 1, 8, solid=False)
    for i, (t, s_) in enumerate(names):
        w_ = len(t) * .27 + .7
        with W.at(x, y + 2.2 - i * .52, z, a), W.set(solid=False): W.box((s_ * .12, -.2, .12), (w_, .42, .07), M('planks', '#f0dcb0', 1.4), bevel=.02); e = s_ * (.12 + 0) + s_ * w_ / 2; W.mesh([(e, -.2, .155), (e, .22, .155), (e + s_ * .3, .01, .155)], [[0, 2, 1] if s_ > 0 else [0, 1, 2]], [(0, 0), (.4, 0), (.2, .3)], M('planks', '#f0dcb0', 1.4)); W.mesh([(e, -.2, .085), (e, .22, .085), (e + s_ * .3, .01, .085)], [[0, 1, 2] if s_ > 0 else [0, 2, 1]], [(0, 0), (.4, 0), (.2, .3)], M('planks', '#f0dcb0', 1.4)); text(t, (s_ * .06, .01, .16), .25, M('plain', '#5a2f22', 2), 0, .008, style='burn')
post(47.5, 118, gy(47.5, 118), 180, ('VILLAGE', 1), ('SLEDGES', -1)); post(-59.6, 83, 96., 180, ('TOWN', -1)); post(-54.2, 112.4, YT, 0, ('LIFT', -1)); post(-60.8, 126.6, YT, 180, ('LAKE', 1)); post(-62.3, 161, YC, 180, ('LAKE', -1)); post(-60.6, 173, gy(-60.6, 173), 0, ('TOWN', 1))

# ================================================================ Long Street and the church square
Ht = YT
for x, z, a, k in ((-85, 116, 6, 2), (-75.4, 115.4, 0, 0), (-49.6, 115.4, 0, 3), (-40.4, 115.6, -6, 1)): khouse(x, YT, z, a, k, foot=1)
for x, z, a, k in ((-85.4, 127.4, 180, 3), (-76.6, 127.2, 180, 4), (-54.4, 127.4, 180, 5)): khouse(x, YT, z, a, k, foot=9)
sign(-75.4, YT + 3.2, 118.75, 0, 'BAKER'); sign(-49.6, YT + 2.85, 119.8, 0, 'SKATES'); sign(-54.4, YT + 2.85, 122.7, 180, 'HOTEL'); sign(-76.6, YT + 3.0, 124.25, 180, 'CLOCKS')
for x, z, a in ((-68, 117.6, 0), (-45, 124.6, 180), (-88, 121.4, 90), (-63.6, 124.8, 180), (-37, 119.4, 270)): lamp(x, YT, z, a)
[bench(x, z, a, YT) for x, z, a in ((-71, 124.6, 180), (-44.6, 117.6, 0))]; skis(-45.6, 118.8, 0); [pile(x, z, a, YT) for x, z, a in ((-80.4, 113.8, 0), (-44.6, 113.6, 0), (-81.2, 128, 90))]; sled(-58.8, 121.6, 60, YT)
[flags((x, YT + 5.4, 118.6), (x + dx, YT + 5.6, 124.4), .8) for x, dx in ((-81, 3), (-70, -2), (-50, -2))]
low([(-35.4, 121.6), (-35.6, 116)]); low([(-46.6, 129.2), (-43.8, 129.2)]); low([(-73, 129.4), (-67.4, 129.4)]); steps_down(WAYS[2], 9, 5.4); steps_down(WAYS[4], 11, 4.6); steps_down(WAYS[3], 9, 5.)
# the square: tower, fountain, stalls, a tree with lights
CTX, CTZ = -50., 146.
def clocktower(x, z, y):
    with W.at(x, y, z):
        W.box((0, -3, 0), (6., 5.2, 6.), STONEW, bevel=.12); W.box((0, 2.2, 0), (5.2, 12.6, 5.2), CREAMW, bevel=.10); [W.box((sx * 2.55, 2.2, sz * 2.55), (.5, 12.6, .5), STONEW, bevel=.05) for sx in (-1, 1) for sz in (-1, 1)]; W.box((0, 14.8, 0), (8.6, .5, 8.6), TIMBD, top=WOODD, bevel=.05)
        for a_ in (0, 90, 180, 270):
            with W.at(0, 0, 0, a_), W.set(solid=False):
                W.lathe((0, 11.9, 2.62), [(0, .14), (1.55, .14), (1.7, .22), (1.85, .22), (1.85, 0)][::-1], BRASS, 32, R=rot(90)); W.lathe((0, 11.9, 2.70), [(1.56, .08), (0, .081)], M('plain', '#fff6de', 1., .22), 32, R=rot(90)); [W.box((sin(t) * 1.3, 11.9 + cos(t) * 1.3 - .13, 2.80), (.09, .26, .04), IRONB, R=rot(0, 0, -math.degrees(t)), bevel=0) for t in np.arange(12) * pi / 6] if False else [W.box((sin(t) * 1.28, 11.84 + cos(t) * 1.28, 2.80), (.12, .12, .04), IRONB, bevel=0) for t in np.arange(12) * pi / 6]
                W.beam((0, 11.9, 2.84), (.62, 12.5, 2.84), .13, .05, IRONB); W.beam((0, 11.9, 2.86), (-.25, 13.1, 2.86), .09, .05, IRONB); window(0, 6.4, 2.6, 0, 1.1, 1.7, True)
                for x_ in (-3.9, 3.9): W.beam((x_ * .62, 12.9, 2.7), (x_, 14.7, 3.9), .22, .22, TIMB)
        [W.box((sx * 2.3, 15.3, sz * 2.3), (.5, 4.2, .5), TIMB, bevel=.04) for sx in (-1, 1) for sz in (-1, 1)]; W.lathe((0, 17.1, 0), [(1.15, 0), (1.05, .15), (.8, .5), (.62, 1.2), (.42, 1.5), (0, 1.6)], BRASS, 24, solid=False); W.box((0, 18.7, 0), (4.8, .24, .3), TIMBD, solid=False)
        for a_ in (0, 90, 180, 270):
            with W.at(0, 0, 0, a_): W.mesh([(-3.4, 19.5, 3.4), (3.4, 19.5, 3.4), (0, 25.5, 0)], [[0, 1, 2]], [(0, 0), (6.8, 0), (3.4, 7)], REDR); W.mesh([(-1.5, 23.0, 1.55), (1.5, 23.0, 1.55), (0, 25.7, 0)], [[0, 1, 2]], [(0, 0), (3, 0), (1.5, 3)], SNOW, solid=False); W.mesh([(-3.4, 19.5, 3.4), (3.4, 19.5, 3.4), (0, 19.6, 0)], [[0, 2, 1]], [(0, 0), (6.8, 0), (3.4, 3.4)], TIMBD, solid=False)
        W.lathe((0, 25.3, 0), [(.12, 0), (.08, 1.), (.3, 1.2), (.0, 1.5)], BRASS, 10, solid=False)
        # a rail round the top, open where one comes up
        for a_ in (0, 90, 180): [W.beam((-4.2, 15.3 + k, 4.2), (4.2, 15.3 + k, 4.2), .08, .12, TIMB, solid=k > .8) for k in (.5, .95)] if False else None
        for a_ in (0, 90, 180):
            with W.at(0, 0, 0, a_): [W.beam((-4.2, 15.8 + k, 4.15), (4.2, 15.8 + k, 4.15), .08, .12, TIMB) for k in (0, .45)]
        # planks up round it, from ledge to ledge
        for i in range(10):
            t = i * 45 + 225; k = t % 360; side = int(((k + 45) % 360) // 90); u = ((k + 45) % 90 - 45) / 45 * 2.5; h_ = 1.35 + i * 1.36; o_ = max(0, i - 7) * .85      # the last two stand out, or the floor above is in the way
            with W.at(0, 0, 0, side * 90): W.box((u, h_ - .22, 3.55 + o_), (2.3, .22, 1.9), TIMB, top=SNOWP, bevel=.04); W.beam((u, h_ - .2, 4.2 + o_), (u, h_ - 1.3 - o_ * .6, 2.7), .18, .18, TIMBD, solid=False)
clocktower(CTX, CTZ, YC); BELLC = (CTX, YC + 17.6, CTZ)
def fountain(x, z, y):
    W.lathe((x, y, z), [(3.4, -.4), (3.4, .7), (3.0, .8), (2.8, .55)], STONEW, 28); W.lathe((x, y, z), [(2.9, .5), (0, .52)], ICE, 28); W.lathe((x, y + .4, z), [(.5, 0), (.4, 1.8), (1.5, 2.2), (1.55, 2.4), (.3, 2.5), (.25, 3.4), (0, 3.5)], STONEW, 20)
    for i in range(14): t = i * 2 * pi / 14; h_ = 1.2 + .5 * ((i * 7) % 5) / 5; W.lathe((x + sin(t) * 1.5, y + 2.6 - h_, z + cos(t) * 1.5), [(0, 0), (.06, h_ * .5), (.16, h_), (0, h_)], ICE, 6, solid=False)
fountain(-72, 152, YC)
Y = YC; stall2(-83, 157.6, 180, '#c8402f', ('#ff8fa0',)); stall2(-76.4, 158.4, 180, '#3f8f94', ('a', 'b')); stall2(-62, 148.2, 20, '#e2a33a', ('x', 'y', 'z')); stall2(-94.6, 151.4, 90, '#c8402f', ('#5fb0c8',))
for x, z, a, k, f_ in ((-88, 144.4, 0, 0, 1), (-79.6, 144.2, 0, 5, 1), (-96, 160, 150, 4, 5), (-70, 164.4, 180, 2, 9), (-88.6, 165.4, 180, 3, 9), (-46.6, 160.4, 200, 1, 6)): khouse(x, YC, z, a, k, foot=f_)
def lighttree(x, z, y, s):
    W.put('pine2', x, y, z, 40, s); tree(x, y, z, s * .8); q_ = np.random.RandomState(4)
    for i in range(26): u = i / 26; t = i * 2.4; r_ = (1.75 * (1 - u) + .1) * s; W.blob((x + sin(t) * r_, y + (.9 + u * 4.3) * s, z + cos(t) * r_), .13, M('plain', ('#ffd66a', '#ff7a5a', '#8fe0ff')[i % 3], 1., .8), 1, 0, 1, 6, solid=False)
    W.light(x, y + 2.2 * s, z + 2 * s, '#ffcf80', 6.); W.light(x, y + 2.2 * s, z - 2 * s, '#ffcf80', 6.)
lighttree(-64.6, 156.4, YC, 2.6)
for x, z, a in ((-79, 150, 0), (-66, 146.4, 90), (-56, 154, 270), (-90, 156.6, 90), (-51, 153.4, 180), (-78, 162, 180)): lamp(x, YC, z, a)
[bench(x, z, a, YC) for x, z, a in ((-72, 147, 0), (-77, 152.4, 90), (-67, 152, 270), (-55, 150.8, 0))]; [flags(a_, b_, 1.2) for a_, b_ in (((-79, YC + 3.6, 150), (-66, YC + 3.6, 146.4)), ((-66, YC + 3.6, 146.4), (-56, YC + 3.6, 154)), ((-79, YC + 3.6, 150), (-90, YC + 3.6, 156.6)))]
low([(-62.6, 163.4), (-64.6, 163.4)]); low([(-53.6, 163.4), (-50.4, 163.4)]); low([(-84, 163.4), (-75.6, 163.4)])

# ================================================================ the lake
W.tag = 3
def jetty(x0, z0, x1, z1, w, y): W.beam((x0, y - .1, z0), (x1, y - .1, z1), w, .2, WOODD)
jetty(-86, 179.6, -86, 190, 2.6, YL + .75); jetty(-90.6, 189, -81.4, 189, 2.4, YL + .75); W.tag = None; [W.cyl((x, YL - .4, z), .16, 1.7, TIMBD, 8) for x, z in ((-87.4, 184), (-84.6, 184), (-90.4, 190.3), (-81.6, 190.3), (-90.4, 187.7), (-81.6, 187.7))]
with W.at(-95, YL, 184.6, 200):       # the boat house: boats under snow
    W.box((0, -1, 0), (8.4, 1.2, 7.4), STONEW, bevel=.05); [W.box((sx * 3.9, .2, sz * 3.3), (.4, 3.4, .4), TIMB) for sx in (-1, 1) for sz in (-1, 0, 1)]; W.box((0, .2, -3.4), (8, 3.4, .2), M('planks', '#4f7f7a', 1.6))
    for sg in (-1, 1): W.quad(*[V(*p) for p in ((sg * 4.8, 3.3, sg * 4.2), (sg * 4.8, 3.3, -sg * 4.2), (0, 6.2, -sg * 4.2), (0, 6.2, sg * 4.2))], BLUER); W.quad(*[V(*p) for p in ((sg * 4.8, 3.28, -sg * 4.2), (sg * 4.8, 3.28, sg * 4.2), (0, 6.18, sg * 4.2), (0, 6.18, -sg * 4.2))], TIMBD, solid=False); W.quad(*[V(*p) for p in ((sg * 3.4, 4.2, sg * 4.2), (sg * 3.4, 4.2, -sg * 4.2), (0, 6.26, -sg * 4.2), (0, 6.26, sg * 4.2))], SNOW, solid=False)
for x, z, a, c in ((-96.6, 184.4, 20, '#c95a40'), (-93.2, 185.4, 20, '#3f8f94')):
    with W.at(0, YL + .55, 0): boat(x, z, a, c, .8)
khouse(-66, YL + .3, 179.4, 180 + 180, 4, foot=1.5); sign(-66, YL + 3.3, 182.35, 0, 'COCOA'); khouse(-120.4, YL + .3, 197, 80, 1, foot=2); khouse(-120, YL + .3, 213, 110, 0, foot=2); khouse(-29.4, YL + .3, 209, 260, 3, foot=2)
[tent(x, z, a) for x, z, a in ((-103, 214, 20), (-97, 221, 200), (-107, 206.6, 90))]
for x, z in ((-100.4, 216, ), (-95.4, 217.6), (-103.6, 209)): W.lathe((x, YL + .02, z), [(.62, 0), (.55, .06), (.42, .03)], SNOWP, 14, solid=False); W.lathe((x, YL + .03, z), [(.44, 0), (0, .001)], M('plain', '#1d3d55', 1.), 14, solid=False)
[bench(x, z, a, YL + .3) for x, z, a in ((-60, 184, 0), (-74, 181, 0), (-33.4, 198.4, 270), (-104, 187.4, 150))]; [lamp(x, gy(x, z), z, a) for x, z, a in ((-78, 181.2, 0), (-53, 181.6, 0), (-100, 182.4, 0), (-116.6, 204, 90), (-33, 204, 270), (-52, 230.6, 180), (-90, 232.4, 180), (-66, 233.4, 180))]
skis(-70.6, 180.4, 0); [sled(x, z, a) for x, z, a in ((-56, 200, 60), (-57.6, 203, 100), (-62, 186.6, 200))]; [pile(x, z, a) for x, z, a in ((-117, 191.6, 80), (-62.4, 178.6, 0))]
# where the lake runs over the edge of the mountain and has frozen
FX, FZ_ = (GAPX[0] + GAPX[1]) / 2, 227.; low([(GAPX[0] + 1, 232.6), (GAPX[0] + 5, 230.6), (GAPX[1] - 3, 226)])
for i in range(13): x = GAPX[0] + 3 + i * 1.05; z = 232.4 - i * .55; h_ = 7 + 5 * ((i * 5) % 7) / 7; W.lathe((x, gy(x, z + 2.4) - h_ + 1.2, z + 2.6), [(0, 0), (.3, h_ * .3), (.7, h_ * .8), (.5, h_), (0, h_)], ICE, 7, solid=False)

# ================================================================ the clearing in the west wood, and the rock with the bell
khouse(-157, YW, 170, 60, 0); khouse(-157.6, YW, 183, 110, 4); [pile(x, z, a, YW) for x, z, a in ((-152.6, 166.6, 10), (-140.4, 184, 40), (-150, 168.4, 70), (-138.6, 181, 0))]; lamp(-149, YW, 173.6, 60); lamp(-142, YW, 187, 200); bench(-146, 166.4, 0, YW)
W.lathe((-146, YW - .1, 177), [(1.2, 0), (1.25, .3), (.9, .32), (.85, .1)], M('rock', '#7f8794', 2.), 12); [W.beam((-146 + sin(t) * .7, YW + .15, 177 + cos(t) * .7), (-146 - sin(t) * .1, YW + .75, 177 - cos(t) * .1), .16, .16, TIMBD, solid=False) for t in np.arange(5) * 1.257]; W.blob((-146, YW + .35, 177), (.4, .35, .4), M('plain', '#ff9a3a', 1., 1.4), 2, .2, 1, 8, solid=False); W.light(-146, YW + 1.2, 177, '#ff9a4a', 9.); [W.lathe((-146 + sin(t) * 2.7 + (-.8 * cos(t)), YW + .26, 177 + cos(t) * 2.7 + .8 * sin(t)), [(0, 0), (.27, 0), (.27, 1.6), (0, 1.6)], M('bark', '#9a7a5e', 1.), 9, R=rot(90, math.degrees(t) + 90)) for t in (.4, 2.5, 4.4)]
with W.at(-126, YB, 128, 0):
    [W.box((sx * 1.7, -1, sz * 1.7), (.4, 7.2, .4), TIMB, bevel=.04) for sx in (-1, 1) for sz in (-1, 1)]; W.box((0, -1, 0), (4.6, 1.15, 4.6), STONEW, bevel=.06)
    for a_ in (0, 90, 180, 270):
        with W.at(0, 0, 0, a_): W.mesh([(-2.7, 6., 2.7), (2.7, 6., 2.7), (0, 9.4, 0)], [[0, 1, 2]], [(0, 0), (5.4, 0), (2.7, 4)], GREENR); W.mesh([(-1.5, 7.62, 1.5), (1.5, 7.62, 1.5), (0, 9.6, 0)], [[0, 1, 2]], [(0, 0), (3, 0), (1.5, 2)], SNOW, solid=False); W.mesh([(-2.7, 6., 2.7), (2.7, 6., 2.7), (0, 6.1, 0)], [[0, 2, 1]], [(0, 0), (5.4, 0), (2.7, 2.7)], TIMBD, solid=False)
    W.box((0, 5.6, 0), (4., .26, .3), TIMBD, solid=False)
W.group = 'own:bell'; W.lathe((-126, YB + 3.5, 128), [(1.02, 0), (.92, .16), (.68, .55), (.54, 1.2), (.36, 1.62), (0, 1.75)], BRASS, 26, solid=False); W.lathe((-126, YB + 3.2, 128), [(0, 0), (.16, .08), (.16, .26), (.05, .4), (.05, 1.4)], IRONB, 10, solid=False); W.group = 'main'
low([(-129.6, 121.6), (-131, 126), (-130.6, 131)]); lamp(-119, YB, 131, 0); bench(-122, 122.6, 0, YB); W.cyl((-128.6, YB, 123.6), .07, 1.25, IRONB, 8); W.beam((-128.4, YB + 1.2, 123.8), (-129.6, YB + 1.5, 122.8), .2, .2, BRASS)

# ================================================================ the engine sheds behind the yard
def freight(x, z, a, k=0, y=YS, load=''):
    """a wagon on its rails, solid, to climb on"""
    WD, IR = M('planks', ('#b98a56', '#7f9a8a', '#a8553a')[k % 3], 1.4), IRONB
    with W.at(x, y, z, a):
        W.box((0, .8, 0), (2.9, .22, 6.6), WD, bevel=.03, top=WOODD); W.box((0, .45, 0), (1.2, .35, 6.2), IR, bevel=.02); [W.lathe((s_ * .82, .5, k_), [(0, 0), (.46, 0), (.46, .06), (.38, .08), (.38, .16), (0, .16)], IR, 16, R=rot(0, 0, -90 * s_), solid=False) for s_ in (-1, 1) for k_ in (-2.4, -1.5, 1.5, 2.4)]; [W.lathe((k_, .8, s_ * 3.3), [(.2, 0), (.2, .06), (.07, .07), (.07, .4), (0, .4)][::-1], IR, 10, R=rot(90 * s_), solid=False) for k_ in (-.9, .9) for s_ in (-1, 1)]
        if load == 'box': W.box((0, 1.02, 0), (2.8, 2.5, 6.2), WD, bevel=.05); W.box((0, 3.5, 0), (3.1, .18, 6.6), SNOWP, bevel=.06); [W.box((s_ * 1.42, 1.1, 0), (.08, 2.2, 1.9), M('planks', '#6d4630', 1.2), bevel=.02, solid=False) for s_ in (-1, 1)]; [text('STOWE', (s_ * 1.47, 2.4, 0), .5, M('plain', '#ffe6a8', 2, .2), 90 * s_) for s_ in (-1, 1)]
        if load == 'coal': [W.box((s_ * 1.4, 1.02, 0), (.1, .8, 6.4), WD, bevel=.02) for s_ in (-1, 1)]; [W.box((0, 1.02, s_ * 3.2), (2.9, .8, .1), WD, bevel=.02) for s_ in (-1, 1)]; W.blob((0, 1.3, 0), (1.35, .85, 3.), M('rock', '#2a2a30', 1.), 9, .35, 2., 14)
        if load == 'logs': [W.lathe(((i - (2 - j) / 2) * .8, 1.42 + j * .7, -2.9), [(0, 0), (.4, 0), (.4, 5.8), (0, 5.8)], M('bark', '#8a6d50', 1.), 9, R=rot(90)) for j in range(3) for i in range(3 - j)]
for z_, x0, x1 in ((-160.6, -40, 16), (-166.6, -40, 16), (-184., -22, 16)): track([(x0, YS, z_), (x1, YS, z_)], 1.64)
for x, z, a, k, l_ in ((-24, -160.6, 90, 0, 'box'), (-16.4, -160.6, 90, 1, 'logs'), (4, -160.6, 90, 2, 'coal'), (-30, -166.6, 90, 1, 'coal'), (-8, -166.6, 90, 0, 'box'), (-.4, -166.6, 90, 2, ''), (12, -166.6, 90, 0, 'logs'), (-18, -184, 90, 2, 'box')): freight(x, z, a, k, load=l_)
[(W.box((x, YS, z), (.4, 1.3, 3.), TIMB), W.box((x, YS + .8, z), (.5, .5, 3.), M('planks', '#d8452f', 1.4))) for x, z in ((17, -160.6), (17, -166.6), (17, -184), (-41, -160.6), (-41, -166.6), (-23, -184))]
def shed(x, z, y):
    """where engines sleep: three round doors in a long roof"""
    BR = M('ashlar', '#a8674f', 2.6)
    with W.at(x, y, z):
        [W.box((X, -.5, 0), (1.4, 7.6, 15), BR, bevel=.05) for X in (-13.3, -4.6, 4.6, 13.3)]; W.box((0, -.5, -7.), (28, 7.6, 1.), BR, bevel=.05); W.box((0, 6.2, 7), (28, 2.4, 1.2), BR, bevel=.05); W.box((0, 7.1, 0), (29, .4, 16.4), M('panel', '#4d5a68', 2.4), top=SNOW, bevel=.08)
        for X in (-8.95, 0, 8.95):
            [W.quad((X + sg * 4.4, 7.5, z_ * 8.3), (X + sg * 4.4, 7.5, -z_ * 8.3), (X, 10.6, -z_ * 8.3), (X, 10.6, z_ * 8.3), M('corrugated', '#7f95a8', 2.6)) for sg, z_ in ((1, 1), (-1, -1))]; [W.mesh([(X - 4.4, 7.5, e), (X + 4.4, 7.5, e), (X, 10.6, e)], [[0, 1, 2] if e > 0 else [0, 2, 1]], [(0, 0), (8.8, 0), (4.4, 3)], M('panel', '#5f7f86', 2.)) for e in (8.2, -8.2)]; W.quad((X + 2.6, 8.9, 8.3), (X + 2.6, 8.9, -8.3), (X, 10.72, -8.3), (X, 10.72, 8.3), SNOW, solid=False); W.lathe((X, 9.1, 8.25), [(.9, 0), (0, .02)], WARM, 20, R=rot(90), solid=False); W.light(X, 4.5, 1, '#ffbf78', 10.); W.box((X, 5.9, 3), (.8, .3, .8), IRONB, solid=False); W.blob((X, 5.8, 3), .22, M('plain', '#ffe0a0', 1., 1.2), 1, 0, 1, 8, solid=False)
        signs.made(W, 'ENGINES', (0, 6.62, 7.7), .6, '#1f3c4a', '#ffe6a8', style='slab', w=6.6, hb=1.15, glow=1.); [W.box((X, -.06, 0), (7.4, .08, 14), M('concrete', '#8f8a86', 3.), bevel=0) for X in (-8.95, 0, 8.95)]
        track([(-8.95, 0, -6), (-8.95, 0, 7)], 1.64); track([(8.95, 0, -6), (8.95, 0, 7)], 1.64)
shed(-34, -184.6, YS)
# an old engine in the left stall, cold, with a lid off
def oldengine(x, z, a, y):
    G_, B_ = M('panel', '#3f6f5a', 2.), BRASS
    with W.at(x, y, z, a):
        W.box((0, .7, 0), (2.7, .5, 8.6), IRONB, bevel=.04); W.lathe((0, 2.5, -1.4), [(0, 0), (1.25, 0), (1.3, .1), (1.3, 5.2), (1.1, 5.4), (0, 5.4)], G_, 26, R=rot(90)); [W.lathe((0, 2.5, k), [(1.33, 0), (1.36, .05), (1.33, .1)], B_, 26, R=rot(90), solid=False) for k in (-.4, 1.2, 2.8)]; W.box((0, 1.2, -2.9), (2.8, 3.1, 2.6), G_, bevel=.06); W.box((0, 4.3, -2.9), (3.2, .22, 3.), IRONB, bevel=.05); W.lathe((0, 3.6, 3.), [(.34, 0), (.3, 1.), (.55, 1.5), (.55, 1.7), (.4, 1.7)], IRONB, 18); W.lathe((0, 3.7, .6), [(.5, 0), (.5, .4), (.3, .7), (0, .75)], B_, 18)
        [W.lathe((s_ * 1.18, .82, k), [(0, 0), (.80, 0), (.80, .08), (.66, .10), (.66, .2), (.2, .24), (0, .24)], M('panel', '#8a3428', 2.), 22, R=rot(0, 0, -90 * s_), solid=False) for s_ in (-1, 1) for k in (-2.4, -.4, 1.6)]; W.lathe((0, 2.5, 4.05), [(.9, 0), (.8, .2), (0, .25)], IRONB, 20, R=rot(90), solid=False)
oldengine(-42.95, -184.6, 0, YS + .1)
def watertower(x, z, y):
    with W.at(x, y, z):
        [W.beam((sx * 2.4, -.5, sz * 2.4), (sx * 1.9, 7., sz * 1.9), .36, .36, TIMB) for sx in (-1, 1) for sz in (-1, 1)]; W.box((0, 6.9, 0), (6.6, .35, 6.6), TIMBD, top=WOODD, bevel=.04); W.lathe((0, 7.25, 0), [(2.3, 0), (2.35, 3.2), (2.2, 3.3)], M('planks', '#a8553a', 1.4), 26); [W.lathe((0, 7.25 + k, 0), [(2.37, 0), (2.41, .05), (2.37, .1)], IRONB, 26, solid=False) for k in (.5, 1.6, 2.7)]; W.lathe((0, 10.5, 0), [(2.8, 0), (0, 1.5)], SNOWP, 26); W.pipe([(0, 8, 2.3), (0, 8, 4.), (0, 6.6, 4.6)], .16, IRONB, 8, solid=False)
        for i in range(5): t = radians(20 + i * 52); W.box((sin(t) * 3.9, 1.2 + i * 1.32 - .24, cos(t) * 3.9), (2., .24, 1.8), TIMB, a=math.degrees(t), top=SNOWP, bevel=.04); W.beam((sin(t) * 3.9, 1.2 + i * 1.32 - .2, cos(t) * 3.9), (sin(t) * 2.4, .2 + i * 1.32, cos(t) * 2.4), .16, .16, TIMBD, solid=False)
watertower(11, -176, YS)
# coal: a black heap, a crane
W.blob((7, YS - .2, -190), (6.4, 3.4, 3.6), M('rock', '#2a2a30', 1.4), 12, .3, 1.2, 18); W.blob((9, YS + 2.4, -190.4), (3., 1.2, 1.8), SNOWP, 13, .2, 1.4, 12, solid=False)
with W.at(-4, YS, -189): W.box((0, 0, 0), (3.4, .7, 3.4), STONEW, bevel=.06); W.cyl((0, .7, 0), .5, 2., IRONB, 14); W.box((0, 2.7, -.6), (2.2, 2., 2.8), M('panel', '#e0b13a', 2.), bevel=.08); W.beam((0, 3.6, .8), (4.2, 9.4, 3.4), .4, .4, M('panel', '#e0b13a', 2.), solid=False); W.pipe([(4.2, 9.4, 3.4), (4.2, 5.6, 3.4)], .04, IRONB, 5, solid=False); W.box((4.2, 4.8, 3.4), (1., .8, 1.), IRONB, bevel=.05, solid=False)
[pile(x, z, a, YS) for x, z, a in ((-48, -156, 0), (-48, -159, 10), (15, -153.6, 80))]; [lamp(x, YS, z, a) for x, z, a in ((-39, -152.6, 180), (-14, -154, 180), (12, -156.6, 200), (-24, -174, 0), (-6, -174, 0), (4, -172, 90))]
low([(-51, -152), (-51, -168)]); low([(-14, -193), (0, -193)]); low([(19.4, -190), (19.4, -152)])

# ================================================================ far off: lit houses on the slopes, where nobody comes. Woods on the new land
def spots(n, z0, z1):
    """places thrown at random, all looked at together: x, z, how far from the way, height, slope, how thick the wood is there"""
    x, z = q.uniform(-235, 130, n), q.uniform(z0, z1, n); g = lambda a, b: ground(x + a, z + b); return np.stack([x, z, was(off, x, z), was(g, 0, 0), np.hypot(was(g, 1, 0) - was(g, -1, 0), was(g, 0, 1) - was(g, 0, -1)) / 2, noise(np.stack([x, 0 * x, z], 1), .045)], 1).tolist()
W.group = 'far'; q = np.random.RandomState(77); FARH = 0
for k, (x, z, d, y, st, c) in enumerate(spots(1500, -215, 345)):
    if FARH >= 52 or d < 24 or y < 16 or math.hypot(x, z) < 98 or st > .62 or (x > 15 and z < -90): continue
    if any((x - a) ** 2 + (z - b) ** 2 < 260 for a, b in PINES[-FARH:] if FARH): continue
    PINES.append((x, z)); FARH += 1; khouse(x, y + .2, z, math.degrees(math.atan2(-x * .2 + (x - -60) * .8, z + 60)) + q.uniform(-30, 30), k % 6, foot=4, solid=False)
W.group = 'main'; n0 = len(PINES); BUILT = [(p['v'][:, [0, 2]].min(0), p['v'][:, [0, 2]].max(0)) for p in W.P if p['solid'] and p['group'] == 'main' and not p['show']] ; HOUSES = [(at[1][0], at[1][2]) for k in range(6) for at in W.kinds['chal%d' % k]['at']]; TR = []
for k, (x, z, d, y, st, c) in enumerate(spots(14000, -215, 300)):
    if z < 90 and z > -140 or len(TR) >= 720: continue
    if d < 2.4 or q.uniform() > (.75 if d < 20 else .55) * (.45 + 1.2 * c) or any((x - a) ** 2 + (z - b) ** 2 < 12 for a, b in PINES[-730:]) or any((x - a) ** 2 + (z - b) ** 2 < 58 for a, b in HOUSES): continue
    if y < 14 or st > 1.1 or (abs(x - FX) < 14 and z > 222 and z < 262): continue
    PINES.append((x, z)); TR.append((x, z)); s = q.uniform(.9, 2.1); y = gy(x, z); W.put(f'pine{k % 4}', x, y, z, k * 77 % 360, s, ('#ffffff', '#e8f4ea', '#f4ecdc')[k % 3])
    if d < 26 or steep(x, z) < .95: tree(x, y, z, s)
for x, z, s in ((-34, 122, 1.3), (-98, 160, 1.6), (-96, 145.6, 1.4), (-41, 157, 1.4), (52, 114, 1.5), (95, 104, 1.6), (77, 121, 1.2), (-143, 170, 1.5), (-159, 176.6, 1.8), (-133, 122.8, 1.3), (-50, 180.4, 1.3), (-101, 178.6, 1.5), (-36, -156, 1.4), (18, -172, 1.3), (-50, -190, 1.5)): y = gy(x, z); W.put('pine%d' % (int(abs(x)) % 4), x, y, z, x * 31 % 360, s); tree(x, y, z, s)
print('new pines', len(TR), 'far houses', FARH, flush=True)
E_('slide', 0, 0, 0, id='s3', pts=np.round(S3.P[::4], 2).tolist(), w=S3.w, jumps=[])
for x, y, z, a, s in ((66.4, YM, 109.6, 150, 1.), (-59.4, YC, 158, 200, 1.1), (-108, YL + .3, 226, 40, 1.2), (-90, YT, 124.6, 90, .9), (-143, YW, 173, 230, 1.)): man(x, y, z, a, s)
