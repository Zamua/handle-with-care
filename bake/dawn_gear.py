"""Loose things of the last level: Dot's board, and from the town by night the tea trolley, the teapot, tugs and balloons. Parts add theirs in bake/dawn_gears/*.py. python3 bake/dawn_gear.py -> public/dawn_gear.bin"""
import glob, os
here = os.path.dirname(os.path.abspath(__file__)); s = open(here + '/home_gear.py').read(); G_ = {'__name__': 'gear', '__file__': here + '/home_gear.py', 'here': here}
exec(compile(s[:s.rindex('things(G, ')], 'home_gear.py', 'exec'), G_); globals().update({k: v for k, v in G_.items() if not k.startswith('__')})
# the board is built by the city's file: only its colors and itself are taken from there
import math, numpy as np
c = open(here + '/city_gear.py').read(); a = c.index('def board(w):'); PAINTW, DARK, CHR, CY, PK = M('panel', '#ffffff', 3.4), M('panel', '#232836', 2.4), M('steel', '#d6dee4', 1.4), M('plain', '#22d8ff', 1, .95), M('plain', '#ff3f9e', 1, .95)
exec(compile(c[a:c.index("kind('board', board, 14)")] + "kind('board', board, 14)", 'city_gear.py', 'exec'))
for f_ in sorted(glob.glob(here + '/dawn_gears/*.py')): exec(compile(open(f_).read(), f_, 'exec'))
things(G, 'public/dawn_gear.bin')
