"""Loose things of the great ship, one file per part in bake/ship_gears/. python3 bake/ship_gear.py [dry] -> public/ship_gear.bin (read by src/gfx/gear.js)"""
import glob, os, sys
here = os.path.dirname(os.path.abspath(__file__)); s = open(here + '/works_gear.py').read(); G_ = {'__name__': 'gear', '__file__': here + '/works_gear.py'}
exec(compile(s[:s.rindex("if 'dry' in sys.argv")], 'works_gear.py', 'exec'), G_); globals().update({k: v for k, v in G_.items() if not k.startswith('__')}); G.clear(); CLOTH = lambda c: M('cloth', c, .7, wear=.15)
for f_ in sorted(glob.glob(here + '/ship_gears/*.py')): exec(compile(open(f_).read(), f_, 'exec'))
if 'dry' in sys.argv: print({k: [sum(len(p['t']) for p in l) for l in q['L']] for k, q in G.items()}); sys.exit()
things(G, 'public/ship_gear.bin')
