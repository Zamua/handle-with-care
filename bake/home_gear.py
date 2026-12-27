"""Loose things of the town by night: the tea trolley, the teapot, the ship's tugs. python3 bake/home_gear.py -> public/home_gear.bin"""
import glob, os
here = os.path.dirname(os.path.abspath(__file__)); s = open(here + '/works_gear.py').read(); G_ = {'__name__': 'gear', '__file__': here + '/works_gear.py'}
exec(compile(s[:s.rindex("if 'dry' in sys.argv")], 'works_gear.py', 'exec'), G_); globals().update({k: v for k, v in G_.items() if not k.startswith('__')})
for k in list(G):
    if k not in ('trolley', 'pot0'): del G[k]
NAVY, RED, LAMP = M('panel', '#20304a', 1.6, wear=.4, dirt=.2), M('panel', '#d94a35', 1.4, wear=.4), M('plain', '#bfe9ff', 1., 3.)
def tug(w):
    """a small lifting ship, 9 m long, the rope begins at 0, 0, 0"""
    n = 8 if w.low else 18; w.box((0, .3, 0), (8.4, 1.5, 3.2), NAVY, bevel=0 if w.low else .35); w.box((-1.6, 1.8, 0), (3., 1.3, 2.3), RED, bevel=0 if w.low else .2); w.box((-.02, 2.1, 0), (.2, .6, 1.7), LAMP, bevel=0)
    for s in (-1, 1):
        w.lathe((s * 3.6, -.35, 0), [(0, 0), (.7, .05), (.85, .4), (.6, .75), (0, .8)], INK, n); w.lathe((s * 3.6, -.4, 0), [(0, 0), (.5, 0), (.5, .06)], LAMP, n)
        w.box((s * 1.2, .9, 1.64), (.5, .3, .06), LAMP, bevel=0); w.box((s * 1.2, .9, -1.64), (.5, .3, .06), LAMP, bevel=0)
    w.lathe((0, -.1, 0), [(0, 0), (.5, .05), (.6, .3), (0, .45)], INK, n)
kind('tug', tug, 120)
def balloon(w):
    """a basket with a floor of 3 by 3 m (its top is y 0) under a striped balloon"""
    n = 12 if w.low else 32; P = [(.55, 3.6), (.9, 4.0), (1.9, 5.2), (2.5, 6.6), (2.6, 7.7), (2.2, 8.9), (1.2, 9.8), (0, 10.05)]; C = [M('plain', c, 1.) for c in ('#e5533d', '#f7ead0')]
    for i in range(12):
        t0, t1 = i * pi / 6, (i + 1) * pi / 6; m = max(1, n // 12); V_, F_ = [], []
        for j, (r_, y) in enumerate(P):
            for k in range(m + 1): t = t0 + (t1 - t0) * k / m; V_.append((cos(t) * r_, y, sin(t) * r_))
        for j in range(len(P) - 1):
            for k in range(m): q = j * (m + 1) + k; F_ += [[q, q + m + 1, q + 1], [q + 1, q + m + 1, q + m + 2]]
        w.mesh(V_, F_, [(0, 0)] * len(V_), C[i % 2])
    OAK_, WICK = M('planks', '#a87342', 1.2, wear=.2), M('planks', '#c79a5c', .7, wear=.2)
    w.box((0, -.3, 0), (3., .3, 3.), OAK_, bevel=0 if w.low else .04)
    for x, z, a, b in ((0, 1.46, 3., .08), (0, -1.46, 3., .08), (1.46, 0, .08, 3.), (-1.46, 0, .08, 3.)): w.box((x, 0, z), (a, .32, b), WICK, bevel=0)
    for x in (-1.4, 1.4):
        for z in (-1.4, 1.4): w.pipe([(x, 0, z), (x * .95, 1.8, z * .95), (x * .36, 3.7, z * .36)], .025, INK, 4 if w.low else 6)
kind('balloon', balloon, 60)
for f_ in sorted(glob.glob(here + '/home_gears/*.py')): exec(compile(open(f_).read(), f_, 'exec'))
things(G, 'public/home_gear.bin')
