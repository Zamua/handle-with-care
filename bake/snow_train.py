# ---- the train, as he runs over it (y 300), what goes past it, and the small one that goes round the mountain. Part of snow.py
WAG = M('panel', '#8a3a34', 2.4, wear=.4, dirt=.2); WAGB, FRAME, BRS = M('panel', '#33476b', 2.4, wear=.4, dirt=.2), M('panel', '#3a3d46', 2.4, wear=.3, dirt=.4), M('steel', '#eec06a', 1.5)
def wheels(z, n=2, x=2.5, r=.75, y=-1.7):
    for k in range(n):
        for s in (-1, 1): W.lathe((s * x, y, z + k * 2.0), [(r + .12, 0), (r + .12, .08), (r, .1), (r, .3), (r * .7, .32), (r * .25, .24), (0, .3)], FRAME, 18, R=rot(0, 0, -90 * s), solid=False)
def wagon(z, L=18., w=7., m=None, deck=None, y=T0, rim=True):
    """a flat wagon: its floor is at y"""
    with W.at(0, y, z):
        W.tag = 3; W.box((0, -.5, 0), (w, .5, L), m or WAG, bevel=.06, top=deck or WOODD); W.tag = None; W.box((0, -1.1, 0), (w * .5, .62, L - .6), FRAME, bevel=.04, solid=False)
        [wheels(sg * (L / 2 - 3.2) - 1., 2, w / 2 - .7) for sg in (-1, 1)]; [W.beam((0, -.8, sg * L / 2), (0, -.8, sg * (L / 2 + 1.3)), .3, .3, FRAME, solid=False) for sg in (-1, 1)]; [W.lathe((sx * w * .3, -.6, sg * L / 2), [(.3, .62), (.3, .55), (.09, .5), (.09, 0)][::-1], BRS, 12, R=rot(90 * sg), solid=False) for sg in (-1, 1) for sx in (-1, 1)]
        if rim: [W.box((s * (w / 2 - .09), 0, Z), (.16, .5, .16), FRAME, solid=False) for s in (-1, 1) for Z in np.linspace(-L / 2 + .3, L / 2 - .3, 7)]
def straps(x, y, z, w, h, d, n=3):
    for Z in np.linspace(-d * .36, d * .36, n): [W.box((x + s * (w / 2 + .03), y, z + Z), (.05, h, .22), M('cloth', '#f2b233', 1.), solid=False, bevel=0) for s in (-1, 1)]; W.box((x, y + h, z + Z), (w + .1, .05, .22), M('cloth', '#f2b233', 1.), solid=False, bevel=0)
WZ = [73., 52.6, 32.2, 11.8, -8.6, -29., -49.4]; FZ, NZ = -74.8, -98.2; T = T0
W.group = 'own:rear'
wagon(WZ[0]); W.box((0, T, WZ[0] + 8.6), (6.8, 1., .3), WAG); crates(-2.2, T, 70, 10, (2, 1), 'aws'); crates(2.3, T, 67, 40, (2, 2), 'wwww'); E_('rail', pts=[[12, 327, 172], [7, 321, 142], [2, 312, 112], [0, 305.6, 85]], id='line'); E_('check', 0, T, 77, 180, id='wagon', r=5); E_('say', 0, T, 74, id='s_train', r=5)
wagon(WZ[1]); house(0, T, 51., 180, 6., 14, 5., CORAL, 'flat', None, 'door', 3, foot=.0); straps(0, T, 51, 6.2, 5.4, 14); W.box((0, T, 60.1), (2.2, 1.9, 1.7), TIMB, bevel=.05); foe('packer', 0, T + 5, 48, 180, 'roofs'); crates(1.6, T + 5, 54, 0, (1,), 'w')
wagon(WZ[2], m=WAGB); house(0, T, 32., 180, 6., 15, 5., BUTTER, 'flat', None, 'door', 5, foot=.0); straps(0, T, 32, 6.2, 5.4, 15); foe('packer', -1, T + 5, 33, 180, 'roofs'); foe('packer', 1, T + 5, 29, 180, 'roofs'); foe('drone', 0, T + 5, 28, 180, 'roofs'); E_('say', 0, T + 5, 47, id='s_tunnel', r=4.5)
wagon(WZ[3]); crates(-2.3, T, 16, 10, (2, 1), 'wws'); crates(2.3, T, 8, 0, (2, 2), 'waww'); foe('blower', 0, T, 6.6, 180, 'flat1'); foe('mover', 2, T, 5, 180, 'flat1'); foe('packer', -2, T, 9, 180, 'flat1'); E_('wind', 0, T, 12, size=[4.5, 6, 11], dir=[1, 0, 0]); E_('say', 0, T, 19, id='s_wind', r=4); W.pipe([(-3.2, T, 19.6), (-3.2, T + 3.4, 19.6)], .05, FRAME, 6, solid=False)
# the dining car: a way along both sides, lit windows
D_ = M('panel', '#2f5f57', 2.4, wear=.2); wagon(WZ[4], m=WAGB, rim=False)
with W.at(0, T, WZ[4]):
    with W.set(show=False): W.box((0, 0, 0), (4.2, 3.7, 15.4), D_)
    with W.set(solid=False): [W.box((0, 0, sg * 4.42), (4.2, 3.7, 6.56), D_, bevel=.10) for sg in (-1, 1)]; W.box((0, 0, 0), (4.2, 1.2, 2.4), D_, bevel=0); W.box((0, 2.95, 0), (4.2, .75, 2.4), D_, bevel=0); W.box((-1.2, 1.2, 0), (1.8, 1.75, 2.4), M('cloth', '#b03a3a', 1.4), bevel=0); W.quad((-.28, 1.25, 1.1), (-.28, 1.25, -1.1), (-.28, 2.9, -1.1), (-.28, 2.9, 1.1), WARM.but(glow=.22))
    W.box((0, 3.7, 0), (4.7, .3, 16), M('panel', '#e8dcc0', 2.4), bevel=.1, top=SNOWP); [W.box((s * 2.12, .95, 0), (.06, .12, 15.2), BRS, solid=False) for s in (-1, 1)]
    for s in (-1, 1):
        for i in range(5): (W.box((s * 2.12, 1.15, -6 + i * 3.), (.10, 1.75, 2.3), BRS, solid=False, bevel=.02) if (s, i) != (1, 2) else [W.box((2.12, y_, dz_), sz_, BRS, solid=False, bevel=.02) for y_, dz_, sz_ in ((1.15, 0, (.12, .1, 2.3)), (2.82, 0, (.12, .1, 2.3)), (1.15, 1.1, (.12, 1.75, .1)), (1.15, -1.1, (.12, 1.75, .1)))]); W.quad(*([(s * 2.19, 1.25, -6 + i * 3. + s * 1.03), (s * 2.19, 1.25, -6 + i * 3. - s * 1.03), (s * 2.19, 2.8, -6 + i * 3. - s * 1.03), (s * 2.19, 2.8, -6 + i * 3. + s * 1.03)]), WARM.but(glow=.34), solid=False) if (s, i) != (1, 2) else None
E_('window', 2.2, T, -8.6, 90); E_('say', 2.9, T, -5, id='s_dining', r=3.4); E_('wind', 0, T, -8.6, size=[4.5, 6, 8], dir=[1, 0, 0]); crates(-2.8, T, -2.6, 0, (1,), 'm'); W.box((-2.9, T, -13), (1.3, 3.4, 2.2), TIMB, bevel=.06)
# the van full of robots
wagon(WZ[5]); W.box((0, T, WZ[5] - 1), (6.4, 3.2, 14.4), M('corrugated', '#3b6fd6', 2.), bevel=.06, top=SNOWP); text('STOWE', (3.22, T + 1.7, WZ[5]), 1.3, M('plain', '#ffffff'), 90); text('STOWE', (-3.22, T + 1.7, WZ[5]), 1.3, M('plain', '#ffffff'), -90); W.box((0, T + .1, WZ[5] - 8.24), (2.6, 2.6, .1), M('plain', '#1c2c3a'), solid=False)
W.box((.6, T, WZ[5] + 7.4), (2.2, 1.5, 1.6), TIMB, bevel=.05); foe('drone', 0, T + 3, -30, 180, 'van5'); crates(1.6, T + 3.2, -26, 0, (2,), 'ww')
W.group = 'own:front'
wagon(WZ[6], m=WAGB); E_('valve', 0, T + .02, -45.4, 180, id='couple', turns=2, to=[0, -40.8]); E_('van5', 0, T, WZ[5] - 8.3, edge=WZ[6] + 9); E_('say', 0, T, -47, id='s_couple', r=5); E_('check', 0, T, -54.4, 180, id='front', r=2.6); crates(-2.4, T, -52, 0, (2, 1), 'saa'); crates(2.4, T, -50, 0, (2, 2), 'wmww')
wagon(FZ, 28., 12.); E_('zone', 0, T, FZ - .5, id='flat', size=[6.4, 8, 14.5], music='fight'); [W.box((s * 5.9, T, FZ + z), (.2, .55, 3.4), WAG, solid=True) for s in (-1, 1) for z in (-11, -5.5, 0, 5.5, 11)]
for t, x, z, w in (('packer', 0, -2, 0), ('packer', 2, 2, 0), ('packer', -2, 4, 0), ('mover', 3, -6, 0), ('mover', -3, -8, 0), ('packer', 0, -6, 0), ('blower', 2, 0, 1), ('blower', -2, -8, 1), ('mover', 3, 4, 1), ('drone', 0, -3, 1), ('drone', 2, -7, 1), ('packer', -3, 0, 1), ('packer', 3, -4, 1), ('lifter', 0, -4, 2), ('mover', -3, 6, 2), ('mover', 3, -9, 2), ('packer', 0, 5, 2), ('packer', 3, 0, 2), ('blower', -3, -10, 2)): foe(t, x, T, FZ + z, 0, 'flat', w)
W.box((-3.4, T, FZ + 3), (2.4, 1.5, 2.4), TIMB); W.box((3.2, T, FZ - 5), (2.4, 1.5, 2.4), TIMB); crates(-4.4, T, FZ + 11, 0, (2, 1), 'asw'); crates(4.2, T, FZ + 9, 0, (2, 1), 'wwa'); crates(-4.2, T, FZ - 11, 0, (2, 2), 'saww'); crates(4.4, T, FZ - 11.6, 0, (2, 1), 'wab')
wagon(NZ, 14., m=WAGB); W.box((0, T, NZ - 5.6), (6.4, 3., 2.), WAG, bevel=.08); E_('door', 0, T, FZ - 14.0, 0, id='bar3', w=7, h=1.2); E_('up', 0, T, NZ + 1, to=[0, 150.7, 33], a2=180); E_('say', 0, T, NZ + 5.4, id='s_front', r=3); crates(-2.2, T, NZ + 3, 0, (2, 1), 'mms')
def engine(z=0., y=0., s=1.):
    """the big engine with its plough, nose to -z"""
    with W.at(0, y, z, R=np.eye(3) * s):
        W.box((0, -.6, 0), (5.4, .8, 12.5), FRAME, bevel=.08); W.lathe((0, 1.9, 4.4), [(0, 0), (2.1, 0), (2.2, .15), (2.2, 7.8), (2.0, 8.1), (0, 8.15)], M('panel', '#c8402f', 2.4, wear=.2, dirt=.15), 26, R=rot(-90)); [W.lathe((0, 1.9, z_), [(2.24, 0), (2.28, .04), (2.28, .2), (2.24, .24)], BRS, 26, R=rot(-90)) for z_ in (3., .6, -1.8)]
        W.box((0, .2, 4.9), (5.2, 4.6, 3.4), M('panel', '#c8402f', 2.4, wear=.2), bevel=.12); W.box((0, 4.8, 4.9), (5.9, .3, 4.2), FRAME, bevel=.1, top=SNOWP); [W.quad(*[(sg * 2.63, a_, 4.9 + sg * b_) for a_, b_ in ((2.4, 1.), (2.4, -1.), (4., -1.), (4., 1.))], WARM.but(glow=.4), solid=False) for sg in (1, -1)]
        W.lathe((0, 3.9, -2.2), [(.5, 0), (.45, .3), (.42, 1.5), (.75, 2.2), (.8, 2.35), (.6, 2.36), (.5, 2.)], FRAME, 18); W.dome((0, 3.9, .8), .7, .8, BRS, 16, 6)
        for sg in (-1, 1): W.mesh([(0, -1.6, -6.9), (sg * 3.4, -1.6, -4.6), (sg * 3.7, 2.0, -5.0), (0, 1.5, -8.4)], [[0, 1, 2], [0, 2, 3]] if sg < 0 else [[0, 2, 1], [0, 3, 2]], [(0, 0), (4, 0), (4, 3.4), (0, 3.4)], YEL); W.mesh([(0, -1.6, -6.9), (sg * 3.4, -1.6, -4.6), (sg * 3.7, 2.0, -5.0), (0, 1.5, -8.4)], [[0, 2, 1], [0, 3, 2]] if sg < 0 else [[0, 1, 2], [0, 2, 3]], [(0, 0), (4, 0), (4, 3.4), (0, 3.4)], FRAME)
        [wheels(z_, 2, 2.35, .95, -1.2) for z_ in (-2.8, 2.)]
with W.set(solid=False): engine(NZ - 7 - 2.4 - 8.4, T - .3)
W.box((0, T - 1, NZ - 15.6), (5.6, 6, 12), FRAME, solid=True) if False else None
# ---- what goes past: 160 m of mountain, again and again, and a tunnel
W.group = 'own:strip'; q = np.random.RandomState(5); per = 160.
hs = lambda x, z: 297.1 + np.where(x > 16.5, np.minimum((x - 16.5) * 1.05, 24) + 1.6 * np.sin(z * 2 * pi / 40 + 1) * np.clip((x - 16.5) / 6, 0, 1) + 1.1 * np.sin(z * 2 * pi / 16 + x) * np.clip((x - 16.5) / 6, 0, 1), np.where(x < -8, (x + 8) * .9 + 1. * np.sin(z * 2 * pi / 32) * np.clip((-8 - x) / 6, 0, 1), 0))
with W.set(solid=False), W.at(0, 0, 1200):
    for x0, x1, st in ((-44, -12, 4.), (-12, 20, 2.), (20, 48, 4.)): W.grid(x0, x1, -80, 80, st, hs, SNOW)
    [W.beam((s * 2.3, 297.24, -80), (s * 2.3, 297.24, 80), .16, .22, RAILM, bevel=0) for s in (-1, 1)]; [W.beam((12 + s * 2.3 - .5, 297.24, -80), (12 + s * 2.3 - .5, 297.24, 80), .16, .22, RAILM, bevel=0) for s in (-1, 1)]; [W.box((0, 297.02, z), (6.2, .2, .5), SLEEP, bevel=0) for z in np.arange(-79, 80, 2.)]
    for i in range(4):
        z = -70 + i * 40; W.cyl((16, 296.6, z), .16, 9., TIMBD, 8); W.box((16, 303.6, z), (2.2, .2, .2), TIMBD); [W.pipe([(16 + k, 303.9 - 1.1 * 4 * t * (1 - t), z + 40 * t) for t in np.linspace(0, 1, 7)], .03, FRAME, 4, ends=False) for k in (-.9, .9)]
    for i in range(34): x, z = (q.uniform(19, 46), q.uniform(-79, 79)) if i % 3 else (-q.uniform(16, 38), q.uniform(-79, 79)); pine(x, z, q.uniform(.9, 1.7), i, float(hs(np.array(x), np.array(z)))) if abs(abs(z) - 80) > 2 else None
    for i in range(9): x, z = q.uniform(18, 28), q.uniform(-76, 76); W.blob((x, float(hs(np.array(x), np.array(z))) - .8, z), (1.8, 1.4, 1.8), M('rock', '#9aa0b0', 5.), i, .35, 1.4, 11)
W.group = 'own:tunnel'
with W.set(solid=False), W.at(0, 0, 600):
    ST = M('ashlar', '#8f8d96', 3.); R_ = 6.9; ar = [(R_ * cos(t), 296.4 + 4.4 + 5.35 * sin(t)) for t in np.linspace(0, pi, 15)]; ar = [(R_, 296.4)] + ar + [(-R_, 296.4)]
    for (a, b), (c, d) in zip(ar, ar[1:]): W.quad((a, b, 15), (a, b, -15), (c, d, -15), (c, d, 15), ST.but(tint='#5a5862')); W.quad((c, d, 15), (c, d, -15), (a, b, -15), (a, b, 15), ST.but(tint='#5a5862'))
    out = [(-26, 292), (-26, 318), (-9, 313), (9, 311), (13, 305), (13, 292)]
    for sg in (1, -1):
        for (a, b), (c, d) in zip(ar, ar[1:]): k = 1.16; f = lambda p: (p[0] * k, 296.4 + (p[1] - 296.4) * k); u, v = f((a, b)), f((c, d)); q_ = [(a, b, sg * 15.3), (*u, sg * 15.3), (*v, sg * 15.3), (c, d, sg * 15.3)]; W.quad(*(q_ if sg > 0 else q_[::-1]), ST)
    W.blob((0, 300, 0), (1, 1, 1), SNOWP, 1, solid=False) if False else None
    for (a, b), (c, d) in zip(ar, ar[1:]): k = 1.16; W.quad((c * k, 296.4 + (d - 296.4) * k, 15.3), (c * k, 296.4 + (d - 296.4) * k, -15.3), (a * k, 296.4 + (b - 296.4) * k, -15.3), (a * k, 296.4 + (b - 296.4) * k, 15.3), SNOWP) if False else W.quad((a * k, 296.4 + (b - 296.4) * k, 15.3), (a * k, 296.4 + (b - 296.4) * k, -15.3), (c * k, 296.4 + (d - 296.4) * k, -15.3), (c * k, 296.4 + (d - 296.4) * k, 15.3), SNOWP)
    [W.blob((s * 15.4, 300, z), (7., 9., 7.), M('rock', '#9aa0b0', 6.), i, .3, 1.2, 14) for i, (s, z) in enumerate(((-1, 9), (-1, -2), (-1, -10), (1, 9), (1, -9)))]; [W.blob((x, 310.9, z), (6.5, 3.6, 7.), SNOWP, 9 + i, .25, 1.2, 14) for i, (x, z) in enumerate(((-6, 7), (5, 6), (-5, -7), (6, -7), (0, 0)))]
# the second train, beside
W.group = 'own:side'
with W.set(solid=False):
    with W.at(11.5, 0, 0): [wagon(FZ + z, 13., 5.6, M('panel', '#3b6fd6', 2.4)) for z in (-8, 8)]; [W.box((-1.9 + 3.8, T, FZ + z), (.3, 2.6, 12), M('corrugated', '#3b6fd6', 2.)) for z in (-8, 8)]; text('STOWE', (-2.83, T - .25, FZ - 8), .4, M('plain', '#ffffff'), -90)
    with W.at(11.5, 0, 0): engine(FZ - 27, T - .53, .9)
# ---- the small train that goes round the mountain, nose to -z, each piece round its own middle
W.group = 'own:eng'
with W.set(solid=False), W.at(0, 0, 0): engine(0, 399.7)
for n_, f_ in (('car1', lambda: house(0, 400, 0, 90, 9, 5.6, 5., CORAL, 'hip', TILE, 'door', 3, foot=0)), ('car2', lambda: house(0, 400, 0, 90, 10, 5.6, 4.6, BUTTER, 'barrel', TILET, 'door', 6, foot=0)), ('car3', lambda: W.box((0, 400, 0), (5.6, 4.2, 11.6), M('corrugated', '#3b6fd6', 2.), top=SNOWP))):
    W.group = 'own:' + n_
    with W.set(solid=False), W.at(100. * int(n_[3]), 0, 0): wagon(0, 13., 6.4, y=400.); f_()
W.group = 'main'
