"""python3 dev/tilly-isles.py: the islands alone for the sketches -> out/isles.npz"""
import os, sys, numpy as np; sys.path.insert(0, 'bake'); s = open('bake/dawn_gear.py').read(); here = os.path.abspath('bake'); s = s[:s.index('for f_ in sorted')]
E = {'__name__': 'gear', '__file__': here + '/dawn_gear.py'}; exec(compile(s, here + '/dawn_gear.py', 'exec'), E); exec(compile(open('bake/dawn_gears/tilly.py').read(), 'tilly.py', 'exec'), E); exec(compile(open('bake/dawn_gears/tilly_wrecks.py').read(), 'tilly_wrecks.py', 'exec'), E); o = {}
for j, k in enumerate(['tisle0', 'tisle1', 'tisle2', 'tscale0', 'tscale1', 'tscale2', 'tbarn', 'tpole', 'tharpoon', 'tbuoy', 'tlink', 'tshackle', 'tanchor', 'tpearl', 'twreck0', 'twreck1', 'twreck2', 'twreck3', 'tnet', 'tweed']):
    P = E['G'][k]['L'][0]; V_, T_, C_, g_ = [], [], [], []; n = 0
    AV = dict(cliff=.62, sand=.80, grass=.55, rock=.6, bark=.6, leaves=.6, rusty=.5, planks=.6)
    for p in P: V_.append(p['v']); T_.append(p['t'] + n); C_.append((p['tint'][p['t'][:, 0]] * AV.get(E['LAYERS'][p['layer']], .9)) * (np.array([.62, .85, .45]) if E['LAYERS'][p['layer']] in ('grass', 'leaves') else 1)); g_.append(np.full(len(p['t']), float(np.max(p['glow'])))); n += len(p['v'])
    o.update({'v%d' % j: np.concatenate(V_), 't%d' % j: np.concatenate(T_).astype(np.int64), 'c%d' % j: np.concatenate(C_), 'g%d' % j: np.concatenate(g_)}); print(k, sum(map(len, T_)), 'triangles', [sum(len(p['t']) for p in q) for q in E['G'][k]['L']])
np.savez('out/isles.npz', **o)
