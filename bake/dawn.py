"""Pell Quay just before sunrise: the town of level 1 (town_night.py), its lamps still on, the sky already light. python3 bake/dawn.py [quick | bare | dry] -> public/dawn.bin (bare: all shapes, next to no light, for the checks in dev/check)
dry: only what is solid and what stands where, for the tests without pictures (seconds).
Directions as in quay.py: x to the sea, z to the south, y up. What is baked here is the light of the sky and of the lamps; the sun itself is not up yet and is only drawn by the game (src/places/dawn_make.js), low over the sea in +x."""
import glob, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); s_ = open(HERE + '/home.py').read()
# the tools of the town by night: clear, hard, crates_, keep, carried, near_, dry
TOWN = 'dawn'; head = s_.split('# ---------------------------------------------------------------- what is gone')[0]; exec(compile(head, 'home.py', 'exec')); tail = s_[s_.index('def near_(c):'):s_.index("if __name__ == '__main__':")]; exec(compile(tail, 'home.py', 'exec'))
def grab(name, x0, x1, y0, y1, z0, z1, pick=lambda p: True):
    """whatever lies wholly in this box becomes one piece that the game moves (own:<name>). It is no longer solid: the game puts the solid there"""
    lo, hi = np.array([x0, y0, z0]), np.array([x1, y1, z1]); n = 0
    for p in W.P:
        if (p['v'].min(0) >= lo).all() and (p['v'].max(0) <= hi).all() and pick(p):
            if p['solid'] and not p['show']: p['solid'] = False; p['gone'] = 1
            else: p['group'] = 'own:' + name; p['solid'] = False; n += 1
    W.P[:] = [p for p in W.P if not p.get('gone')]
    for q in W.kinds.values():
        new = [a for a in q['at'] if (a[1] >= lo).all() and (a[1] <= hi).all()]; ids = {id(a) for a in new}; q['at'] = [a for a in q['at'] if id(a) not in ids]
        for Q, o, T in new:
            inv = np.linalg.inv(Q)
            for p in q['L'][-1]: m_ = p['n'] @ inv; W.P.append(dict(p, v=p['v'] @ Q.T + o, n=m_ / (np.linalg.norm(m_, axis=1, keepdims=True) + 1e-9), tint=p['tint'] * T, group='own:' + name, solid=False, show=True))
    WALLS[:] = [w for w in WALLS if not (x0 <= min(w[0], w[2]) and max(w[0], w[2]) <= x1 and z0 <= min(w[1], w[3]) and max(w[1], w[3]) <= z1 and y0 <= w[4] <= y1)]; return n
# ---------------------------------------------------------------- what is different from level 1
# the lighthouse is a piece of its own: it comes down on its rock in this level (part `lamp`)
print('lighthouse', grab('lighthouse', 71, 85, 6.15, 60, 57, 71)); W.lathe((78, 6.2, 63.5), [(5.3, 0), (5.3, .5), (4.9, .7), (4.5, .5), (4.4, .12), (0, .12)], CONC, 28)
clear(-85, -71.6, 9.9, 24, -11.2, -3.6)                                              # the containers in the lane: one can walk from Hob's house to the market again
# the harbor front between fish hall and boatyard: the floor of the last fight. The chandler's block in its middle is a piece of its own, the machine takes it
clear(-52, -21, 3.24, 12, 9.8, 31); clear(-45, -31, 2.9, 12, 15, 27); print('block', grab('block', -44, -29.5, 1., 18, 31, 53)); clear(-49.5, -20.5, 3.24, 12, 30, 56, lambda p: p.get('group') != 'own:block')
# ---------------------------------------------------------------- the way through
DISTRICTS = [('rock', (18, 130, -105, 130), (78, 56)), ('market', (-104, 18, -83, -27.5), (-74, -53)), ('front', (-95.8, 18, -27.5, 95), (-30, 24)), ('hill', (-215, 18, -180, 130), (-146, -4))]
E_('districts', 0, 0, 0, L=[[i, list(b), list(o)] for i, b, o in DISTRICTS])
E_('start', -28, 3.2, 27, 90); E_('check', -28, 3.2, 27, 90, id='quay', r=6)
keep('lift', 'f1', 'f2'); keep('rail', 'cable', 'cable2', 'bell'); keep('hook', 'gap')
for e_ in W.ents:
    if e_.get('id') == 'f2': e_['p'] = [74, 3.6, 27.4]                              # clear of the slope behind it
E_('lost', 24.3, 14.95, -32.4, id='z_quay1'); E_('lost', 62, 19., -20.6, id='z_quay2'); E_('lost', 77, 21., -7, id='z_quay3')   # over the second cable, and on the arms of both cranes
container(53, 5.5, -41.6, 90, '#f2b233')                                              # the first step up the crane
W.box((66.3, 12.8, -46), (1.3, 1.7, 1.5), M('panel', '#3f8f94', 2.)); W.box((66.3, 14.5, -46), (1.5, .12, 1.7), STEEL)       # its winch, the second step
with W.set(show=False): [W.box(((a + b) / 2, 3.2, 19.6), (b - a, h, 10), CONC, bevel=0) for a, b, h in ((-58.11, -57.4, 1.), (-58.83, -58.11, 1.34), (-59.55, -58.83, 1.68), (-59.8, -59.55, 2.02))]      # the hollow under the stairs: nobody gets stuck in it. Never higher than the step above it
# somebody was mending the roof of the clock tower: planks on four posts, the only way up on it
for x in (-152.3, -149.7): [W.box((x, 52.7, z), (.14, 2.6, .14), WOOD) for z in (-.5, .3)]; W.box((x, 55.3, .8), (.16, .16, 3.4), WOOD)
for z in (.2, .75, 1.3, 1.85, 2.3): W.box((-151, 55.46, z), (3.2, .1, .5), M('planks', '#8a6a48', 1.4, wear=.5))
E_('ride', -24, 3.2, 31, 90)                                                         # Dot's board
E_('check', -60, 11, -57, -90, id='market', r=6); E_('check', -139.4, 30, 9.6, 180, id='hill', r=7); E_('check', 78, 6.2, 47, 180, id='rock', r=7); E_('check', -81, 8, 36, 180, id='lane', r=6)
E_('vendor', -57.2, 11, -43, -60, id='market'); E_('vendor', -47.4, 3.2, 14.6, 90, id='front')
# from the rock back to the harbor front, on the board: where he has to come by (x, y, z, how near)
E_('course', 78, 6.2, 44, -135, id='chase', L=[[58, 0, 20, 10], [38, 0, -4, 12], [24, 0, -34, 12], [0, 0, -38, 12], [8, 0, -8, 12], [22, 0, 18, 12], [0, 0, 38, 11], [-24, 3.2, 33, 10]])
# the last fight. bay: its floor on the harbor front, x, z, radius in src/places/dawn.js
E_('check', -29, 3.2, 24, 90, id='bay', r=.01); E_('zone', -35.5, 3.2, 33, 0, id='bay', size=[16, 30, 16], round=1, boss='engine', music='boss')
for f_ in sorted(glob.glob(HERE + '/dawn_parts/*.py')): exec(compile(open(f_).read(), f_, 'exec'))
# the boulders on the slopes are only drawn in level 1. Here he comes by all of them, so the big ones are firm
n_ = 0
with W.set(show=False): W.box((-98.4, 17., -62.2), (8., 1.5, 7.6), CONC)        # the loft under the barrel roof behind the market, or he could squeeze in past a boulder
for p in W.P:
    if p['layer'] == LAYERS.index('cliff') and p['show'] and not p['solid'] and p['group'] in ('main', 'near') and len(p['t']) < 400 and np.ptp(p['v'], 0)[[0, 2]].min() > 1.1 and np.ptp(p['v'], 0)[1] > .5: p['solid'] = True; n_ += 1
print('firm boulders', n_)
# ---------------------------------------------------------------- done
E_('walls', w=[[round(float(v), 2) for v in x] for x in WALLS])
if __name__ == '__main__':
    BARE = 'bare' in sys.argv
    if DRY: dry('/tmp/dawn-dry.bin'); sys.exit()
    from PIL import Image
    gx, gz = np.meshgrid(np.linspace(-210, 130, 512), np.linspace(-175, 130, 512)); Image.fromarray(np.clip((ground(gx, gz) + 7) / 8 * 255, 0, 255).astype(np.uint8)).save('public/dawn_sea.png')
    LIGHT = dict(az=90, el=9, sun=[0, 0, 0], sunI=0, sky=[.30, .29, .40], glow=(20., 11.5, 5.), air=True)
    W.life.pop('chim', None); W.finish('dawn', fine=1.5 if QUICK else 1.15, coarse=9., near=near_, rays=1 if BARE else 24 if QUICK else 128, light=LIGHT, probe=((-166, -1, -136), (104, 56, 122), 12. if BARE else 3.6 if QUICK else 3.))
    import shore; shore.shore('dawn')        # the foam
