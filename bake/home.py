"""Pell Quay by night: the town of level 1 (town_night.py) with its lamps out. python3 bake/home.py [quick | dry] -> public/home.bin
dry: only what is solid and what stands where, for the tests without pictures (seconds).
Directions as in quay.py: x to the sea, z to the south, y up. All light that is baked into the corners here is lamplight; the game hides it, district by district, until the lamps are on (src/gfx/dusk.js). So never bake sunlight or moonlight into gi here."""
import glob, os, sys
import numpy as np
from town_night import town, HERE
DRY, QUICK = 'dry' in sys.argv, 'quick' in sys.argv
g = town([("NIGHT = ''", f"NIGHT = '{globals().get('TOWN', 'home')}'")]); globals().update({k: v for k, v in g.items() if not k.startswith('__')})
ENTS, W.ents = W.ents, []
def clear(x0, x1, y0, y1, z0, z1, pick=lambda p: True):
    """takes away whatever lies wholly inside this box, seen or solid, and the scattered things in it"""
    lo, hi = np.array([x0, y0, z0]), np.array([x1, y1, z1])
    def inside(p): v = p['v']; return (v.min(0) >= lo).all() and (v.max(0) <= hi).all() and pick(p)
    n = len(W.P); W.P = [p for p in W.P if not inside(p)]
    for q in W.kinds.values(): q['at'] = [a for a in q['at'] if not ((a[1] >= lo).all() and (a[1] <= hi).all())]
    WALLS[:] = [w for w in WALLS if not (x0 <= min(w[0], w[2]) and max(w[0], w[2]) <= x1 and z0 <= min(w[1], w[3]) and max(w[1], w[3]) <= z1 and y0 <= w[4] <= y1)]
    W.lights[:] = [l for l in W.lights if not ((np.array(l[0]) >= lo).all() and (np.array(l[0]) <= hi).all())]; return n - len(W.P)
def hard(x0, x1, y0, y1, z0, z1, m=CONC):
    """solid, not seen"""
    with W.set(show=False, solid=True): W.box(((x0 + x1) / 2, y0, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), m, bevel=0)
def crates_(x, y, z, a, rows, kinds): crates(x, y, z, a, rows, kinds)
def keep(k, *ids):
    """things of level 1 that stay as they are"""
    for e in ENTS:
        if e['k'] == k and (not ids or e.get('id') in ids): W.ents.append(e)
keep('moor')        # the boats, drawn by src/gfx/boats.js

from contextlib import contextmanager
@contextmanager
def carried(name):
    """all that is built in here belongs to one piece that the game moves, small things too (put() alone would leave them behind)"""
    n = {k: len(q['at']) for k, q in W.kinds.items()}
    with W.set(group='own:' + name, solid=False): yield
    for k, q in W.kinds.items():
        new, q['at'] = q['at'][n.get(k, 0):], q['at'][:n.get(k, 0)]
        for Q, o, T in new:
            inv = np.linalg.inv(Q)
            for p in q['L'][-1]: m_ = p['n'] @ inv; W.P.append(dict(p, v=p['v'] @ Q.T + o, n=m_ / (np.linalg.norm(m_, axis=1, keepdims=True) + 1e-9), tint=p['tint'] * T, group='own:' + name, solid=False, show=True))
# ---------------------------------------------------------------- what is gone
clear(71, 85, 5, 60, 57, 71)                                                        # the lighthouse: it stands in Stowe's hall. Its foot stays
W.lathe((78, 6.2, 63.5), [(5.3, 0), (5.3, .5), (4.9, .7), (4.5, .5), (4.4, .12), (0, .12)], CONC, 28)
clear(-95.9, -82.95, 7.9, 24, 13.9, 25.2); clear(-66.6, -59.8, 3.4, 13, 13.9, 26)      # both stairs into Hob's lane: the robots have shut it in
# ---------------------------------------------------------------- Hob's lane: one flat floor of 29 by 27 m
W.slab([(-95.2, 26.1), (-82.9, 26.1), (-82.9, 13.4), (-95.2, 13.4)], 3, 8., SETTS); W.slab([(-67.5, 26.1), (-65., 26.1), (-65., 13.4), (-67.5, 13.4)], 3, 8., SETTS)
hold(-95.4, 13.4, 25.6, 8., 17.)
for x, z, a in ((-64.9, 16.6, 90), (-64.9, 22.8, 90)): [container(x, 8. + k * 2.5, z, a, c, 6., 2.5, k == 1) for k, c in enumerate(('#3b6fd6', '#d94a35', '#3b6fd6'))]
for x in (-91.8, -85.8): [container(x, 8. + k * 2.5, 12.4, 0, c, 6., 2.5, k == 0) for k, c in enumerate(('#3b6fd6', '#f2b233', '#3b6fd6'))]
# where the stairs came up from the harbor front: a wall of boxes on its square
for x, z in ((-59., 16.4), (-59., 22.6)): [container(x, 3.2 + k * 2.5, z, 90, c, 6., 2.5, k == 1) for k, c in enumerate(('#d94a35', '#3b6fd6', '#3b6fd6'))]

# ---------------------------------------------------------------- the way through
# districts: id, the corners of the map it has (x0, x1, z0, z1; the first that fits), and where its light starts from
DISTRICTS = [('harbour', (18, 130, -105, 130), (68, -9)), ('market', (-104, 18, -83, -27.5), (-74, -53)), ('lane', (-95.8, -62.5, -27.5, 70), (-81, 40)), ('front', (-62.5, 18, -27.5, 95), (-30, 24)), ('hill', (-215, 18, -180, 130), (-146, -4))]
E_('districts', 0, 0, 0, L=[[i, list(b), list(o)] for i, b, o in DISTRICTS])
E_('start', 78, 6.2, 48, 180); E_('check', 78, 6.2, 48, 180, id='rock', r=5)
keep('lift', 'f1', 'f2'); keep('rail', 'bell'); keep('hook', 'gap')
for e in ENTS:
    if e['k'] == 'rail' and e['id'] == 'cable': W.ents.append({**e, 'pts': [[54, 4.0, -56], [46, 6.4, -50], [34, 9.2, -40], [18, 12.4, -36], [2, 15.6, -40], [-16, 17.8, -50], [-30, 16.6, -58], [-37, 16.1, -60]]})
# the rock and the causeway
crates_(70, 6.2, 60, 40, (3, 1), 'wwsw'); crates_(88, 6.2, 44, -30, (2, 1), 'waw'); crates_(76.2, 3.6, 22.4, 0, (1,), 'a')
for x, z in ((76, 41), (79.4, 39.6), (77.4, 38)): foe('packer', x, 6.2, z, 0, 'rock')
foe('drone', 74, 3.6, 22, 180, 'cause')
E_('door', 74, 3, 4.6, 0, id='bar', w=8, h=3.2); E_('valve', 72, 3.02, 8.6, 180, id='bar', opens='bar')
# pier two: Mrs Oakley, the first fight, the harbour's lamps
E_('check', 74, 3, 1.4, 180, id='harbour', r=5); E_('zone', 69, 3, -8, id='harbour', size=[14, 9, 12], music='fight', door='bar')
for t, x, z, w_ in (('packer', 66, -10, 0), ('packer', 70, -11, 0), ('packer', 72, -8, 0), ('mover', 63, -8, 0), ('mover', 76, -12, 0), ('drone', 70, -8, 1), ('drone', 64, -6, 1), ('packer', 66, -12, 1), ('packer', 72, -13, 1), ('mover', 78, -4, 1), ('mover', 60, -4, 1), ('lifter', 68, -13, 2), ('packer', 62, -11, 2), ('packer', 75, -11, 2), ('drone', 70, -4, 2)): foe(t, x, 3, z, 0, 'harbour', w_)
crates_(60, 3, 2.6, 0, (3, 1), 'wwww'); crates_(80, 3, 2.2, 0, (3, 2, 1), 'wwwasw'); crates_(66, 3, -15.4, 30, (2,), 'sa'); E_('vendor', 57.4, 3, -14.6, 30, id='pier')
E_('valve', 68, 3.02, -9.4, 0, id='lamps_harbour', lamps='harbour', hook='gap', after='harbour')
# pier one: the first Shaker, by itself; then up the cable
E_('check', 63, 3, -39, 180, id='pier1', r=6); foe('shaker', 66, 3, -56, 0, 'pier1')
for x, z in ((70, -64), (72, -50)): foe('packer', x, 3, z, 0, 'pier1')
crates_(57.4, 3, -69.4, 0, (2, 2), 'wmsa'); crates_(72.6, 3, -70, 90, (3,), 'waw'); crates_(64.6, 3, -46.6, 40, (3, 2, 1), 'wwwwaw')
# the cable car, the market: the second fight, its lamps
E_('check', -41, 15, -57, -90, id='cable', r=5); crates_(-46.4, 15, -51.4, 0, (2, 1), 'saa')
E_('check', -58, 11, -57, -90, id='market', r=5); E_('zone', -74, 11, -52, id='market', size=[19, 8, 18], music='fight')
for t, x, z, w_ in (('shaker', -80, -60, 0), ('packer', -76, -45, 0), ('packer', -72, -62, 0), ('packer', -84, -50, 0), ('mover', -86, -64, 1), ('mover', -62, -66, 1), ('mover', -86, -42, 1), ('packer', -66, -44, 1), ('packer', -80, -44, 1), ('drone', -70, -60, 1), ('shaker', -66, -62, 2), ('shaker', -84, -44, 2), ('packer', -76, -64, 2), ('packer', -64, -50, 2), ('drone', -78, -58, 2)): foe(t, x, 11, z, 0, 'market', w_)
E_('valve', -74, 11.02, -45.6, 180, id='lamps_market', lamps='market', after='market'); E_('vendor', -57.2, 11, -43, -60, id='market')
crates_(-91.4, 11, -43, 90, (3, 2, 1), 'wwawww'); crates_(-68.6, 11, -70.4, 0, (4, 3, 1), 'wmwwwasw'); crates_(-56, 11, -52.4, 90, (2, 1), 'sas'); crates_(-90, 11, -66, 60, (3, 1), 'wwaw')
# from the market on: up to the streets by a balloon, down to the harbor front along a string of lamps. From the front a goods cable goes up again, past Hob's roof
E_('balloon', -76, 11, -27.4, id='up', to=[-90.6, 16.9, -20.6])
E_('rail', 0, 0, 0, pts=[[-50.7, 12.9, -30.8], [-49, 13.2, -29.6], [-43, 11., -24.6], [-39, 7.4, -18], [-36.6, 4.6, -13.2]], id='string', free=1)
E_('rail', 0, 0, 0, pts=[[-29.4, 4.4, 55.4], [-37, 7.8, 57.4], [-46, 11.6, 61], [-58, 13.2, 61.6], [-72, 16.4, 59.6], [-84, 19.2, 57.4], [-93, 19.6, 56.6], [-98.4, 18.4, 56]], id='goods', free=1)
E_('check', -76, 11, -31, 0, id='upper', r=4); E_('check', -99, 17, -20, 0, id='street', r=4); E_('check', -36, 3.2, -10, 0, id='front', r=5); E_('check', -98.6, 17, 52, 180, id='south', r=4); E_('check', -146, 30, 2, 90, id='tower', r=5)
# until the parts of these two are built, their bolts stand here alone
if not os.path.exists(HERE + '/home_parts/front.py'): E_('valve', -34, 3.24, 24, 90, id='lamps_front', lamps='front')
if not os.path.exists(HERE + '/home_parts/hill.py'): E_('valve', -140, 30.02, -4, 90, id='lamps_hill', lamps='hill')
# Hob's lane under its net: last fight
NET = 16.1
E_('net', 0, 0, 0, box=[-95.2, -61., -3.2, 58.], h=NET, sag=.9)
E_('check', -80, 8, 17.4, 0, id='lane', r=5); E_('zone', -80.4, 8, 27.3, id='yard', size=[14.6, 12, 14.6], round=1, boss='foreman', music='boss')
# ---------------------------------------------------------------- the parts of others: each may use everything above
for f_ in sorted(glob.glob(HERE + '/home_parts/*.py')): exec(compile(open(f_).read(), f_, 'exec'))

# ---------------------------------------------------------------- done
E_('walls', w=[[round(float(v), 2) for v in x] for x in WALLS])
def near_(c):
    """how far a spot is from where one plays: the whole town now, not only the way of level 1"""
    d = near(c); x, y, z = c.T; hill = np.minimum.reduce([np.maximum(beside(x, z, L) - w - 3, 0) for L, w, _ in ROUND]); return np.minimum(d, hill + 9 + np.maximum(0, y - 40) * .5)
def dry(path):
    import json
    sol = [p for p in W.P if p['solid']]; col = np.concatenate([p['v'][p['t']] for p in sol]).astype(np.float32); cl = np.concatenate([np.full(len(p['t']), p['tag'] if p.get('tag') is not None else p['layer'] if p['layer'] < 16 else KIN.get(p['layer'], 15)) for p in sol]).astype(np.uint8)
    good = np.linalg.norm(np.cross(col[:, 1] - col[:, 0], col[:, 2] - col[:, 0]), axis=1) > 1e-6; col, cl = col[good], cl[good]; B = bytearray(col.tobytes()); o = len(B); B.extend(cl.tobytes())
    J = dict(ents=W.ents, life={}, chunks=[], kinds=[], col=dict(p=[0, int(col.size)], l=[o, int(cl.size)])); h = json.dumps(J, default=float).encode(); h += b' ' * (-len(h) % 4); open(path, 'wb').write(struct.pack('<I', len(h)) + h + bytes(B)); print(path, 'solid', len(col))
if __name__ == '__main__':
    if DRY: dry('/tmp/home-dry.bin'); sys.exit()
    from PIL import Image
    gx, gz = np.meshgrid(np.linspace(-210, 130, 512), np.linspace(-175, 130, 512)); Image.fromarray(np.clip((ground(gx, gz) + 7) / 8 * 255, 0, 255).astype(np.uint8)).save('public/home_sea.png')
    import worldkit; worldkit.ROUGH.update(p=.0025, g=6, col=512)        # the largest place of all
    LIGHT = dict(az=40, el=48, sun=[0, 0, 0], sunI=0, sky=[0, 0, 0], glow=(22., 13., 5.5), air=True)
    W.life.pop('chim', None); W.finish('home', fine=1.5, coarse=9., near=near_, rays=24 if QUICK else 128, light=LIGHT, probe=((-166, -1, -136), (104, 41, 122), 3.6 if QUICK else 3.))
