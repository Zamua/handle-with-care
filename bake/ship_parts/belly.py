# The belly of the ship: what he took and did not want after all. Rooms without walls, mountains of teapots, and the open hatch in the middle with the night below it
BE = np.random.RandomState(33)
def pol(a, r, dy=0.): a = math.radians(a); return (sin(a) * r, dy, cos(a) * r)
def potheap(a, r, R, h, n):
    """a mountain of teapots. One can climb it"""
    x, _, z = pol(a, r); W.lathe((x, 0, z), [(R, 0), (R * .82, h * .30), (R * .52, h * .66), (R * .20, h * .95), (0, h)], M('plain', '#8d8478', 2.), 22)
    for i in range(n):
        u = math.sqrt(BE.uniform(.0, 1.12)); t = BE.uniform(0, 2 * pi); y = h * float(np.interp(u, [0, .20, .52, .82, 1, 1.2], [1, .95, .66, .30, 0, 0])); q = BE.uniform(-28, 28) * min(1, u * 2)
        W.put('s_pot', x + sin(t) * u * R, y - .10, z + cos(t) * u * R, size=BE.uniform(.85, 1.9), tint=['#cfe0e6', '#e9d9b8', '#d78f7a', '#9fb9a0', '#e8c465', '#8fa6c4', '#f2ede2'][BE.randint(7)], R=rot(q, BE.uniform(0, 360), BE.uniform(-28, 28)))
    [W.light(x + sin(t) * R * 1.1, 4.5, z + cos(t) * R * 1.1, '#ffcf96', 4., 16.) for t in (0, 2.1, 4.2)]
potheap(200, 70, 10, 6.4, 300); potheap(48, 78, 7.4, 4.6, 170); potheap(318, 60, 6, 3.6, 130)
def parlor(a, r, k):
    """a living room that has lost its walls"""
    x, _, z = pol(a, r); c = ['#a8433a', '#3f5f8f', '#5a7f5a', '#7a4f78', '#b9803a'][k % 5]
    with W.at(x, 0, z, a + 180):
        rug(0, 0, 0, 7.6, 5.6, c); stood('sofa', 0, 0, -2.3, 0, (2.6, .9, 1.1)); stood('s_haul0', -2.7, 0, .3, 62, (1.5, .95, 1.4)); lampst(1.9, 0, -2.4, 4., 15.); W.put('table', 0, 0, .1)
        if k % 2: stood('s_haul2', 3.2, 0, .4, -72, (2., 1.5, 1.1))
        else: stood('books', 3.4, 0, -.4, -80, (1.7, 2.3, .4), '#ffffff')
        if k % 3 == 0: stood('s_haul4', -3.4, 0, -2.4, 24, (.8, 2.7, .55), '#ffffff')
        W.put('s_pot', .1, .78, .1, 40, .6, pale()); way(0, 1, 0)
for k, (a, r_) in enumerate(((22, 74), (76, 62), (128, 74), (166, 56), (238, 80), (264, 60), (338, 84))): parlor(a, r_, k)
# beds in a row, as they were taken, slippers and all
for i in range(5):
    x, _, z = pol(180 + i * 5.2 - 10, 91); stood('s_haul3', x, 0, z, 180 + i * 5.2 - 10, (1.8, .75, 2.5)); lampst(*[q for q in pol(180 + i * 5.2 - 7.4, 91.4)]) if i % 2 == 0 else None
x, _, z = pol(176, 87); E_('say', x, 0, z, id='idle', r=6); [box((x + s * .14, 0, z), (.11, .07, .27), CLOTH('#a8433a'), a=8 * s, bevel=.02, solid=False) for s in (-1, 1)]
# a tower of wardrobes with a view, and what waits on top of it
x, _, z = pol(108, 58); wardrobe(x, 0, z, 20); wardrobe(x + 2., 0, z + .7, 20, '#7f4a2c'); stood('books', x - 1.9, 0, z - .5, 20, (1.7, 2.3, .4), '#ffffff'); stood('sofa', x - 3.9, 0, z - 1.1, 20, (2.6, .9, 1.1)); wardrobe(x + 2., 3.1, z + .7, 35, '#3f6a5e'); crates(x, 3.1, z, 20, (1,), 's')
# baths, clocks and pianos that nobody has sorted yet
for a, r_, k, size in ((8, 88, 's_haul1', (2., .8, 1.3)), (13, 90, 's_haul1', (2., .8, 1.3)), (18, 93, 's_haul1', (2., .8, 1.3)), (148, 90, 's_haul4', (.8, 2.7, .55)), (151, 92, 's_haul4', (.8, 2.7, .55)), (154, 90.6, 's_haul4', (.8, 2.7, .55)), (157, 92.4, 's_haul4', (.8, 2.7, .55)), (222, 56, 's_haul2', (2., 1.5, 1.1)), (302, 82, 's_haul2', (2., 1.5, 1.1)), (306, 84, 's_haul0', (1.5, .95, 1.4)), (60, 52, 's_haul0', (1.5, .95, 1.4))): x, _, z = pol(a, r_); stood(k, x, 0, z, BE.uniform(0, 360), size)
# washing on lines from lamp to lamp round the open hatch
for a in (30, 90, 150, 210, 270, 330):
    p, q = V(*pol(a, 41)), V(*pol(a + 14, 41)); [W.cyl(tuple(o), .09, 3.4, IRONG, 8) for o in (p, q)]; L = [p + (q - p) * t + V(0, 3.2 - 1.1 * t * (1 - t), 0) for t in np.linspace(0, 1, 9)]; W.pipe([tuple(o) for o in L], .015, CLOTH('#e8dcc4'), 4, solid=False)
    for t in np.linspace(.1, .9, 8): o = p + (q - p) * t + V(0, 3.17 - 1.1 * t * (1 - t), 0); W.put(f's_coat{BE.randint(3)}', *o, a + 97, 1., pale())
[foe(t, x, 0, z, 0, 'belly') for t, x, z in (('packer', 30, 60), ('packer', 34, 58), ('mover', 50, 38), ('sticker', -36, 56), ('sticker', -40, 52), ('packer', -60, 30), ('winder', -62, -20), ('winder', -58, -24), ('mover', 60, -30), ('packer', 18, -52), ('packer', 22, -56))]
[crates(*[pol(a, r_)[i] for i in (0, 1, 2)], a, (3, 1), k) for a, r_, k in ((36, 60, 'wwaw'), (84, 74, 'wwwm'), (118, 88, 'wsww'), (178, 74, 'wwaw'), (216, 88, 'wwwa'), (250, 70, 'wsww'), (296, 66, 'wwaw'), (346, 66, 'wwwm'))]
[W.light(sin(t) * 62, 8, cos(t) * 62, '#ffb870', 5., 30.) for t in np.arange(12) * pi / 6]; [way(sin(t) * r, 1, cos(t) * r) for t in np.arange(24) * pi / 12 for r in (44, 66, 88)]
E_('say', 4, 0, 40, id='idle3', r=5)
