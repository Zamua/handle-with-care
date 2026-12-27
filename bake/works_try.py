"""The works. For now the plain corridor in which the magnet boots are tried out. python3 bake/works.py [quick] -> public/works.bin
z is the way through, y up. Copper is tagged 12 and always has a fine light line at its edge."""
import sys, os
from worldkit import *
cos, sin, pi = math.cos, math.sin, math.pi; W = World(); MAG = 12
GREY, FLOOR, DARK, COP, LINE, LAMP, RIB = M('panel', '#8f959c', 3.), M('concrete', '#a3a7ac', 4.), M('panel', '#4a5058', 3.), M('steel', '#d9803f', 1.6, wear=.15), M('plain', '#ffd9a0', 1, .9), M('plain', '#ffe2b0', 1, 1.), M('panel', '#3c4b46', 2.4)
E_ = W.ent
def basis(up, along):
    """x across, y out of the surface, z along"""
    y = np.array(up, float); y /= np.linalg.norm(y); z = np.array(along, float); z = z - y * (z @ y); z /= np.linalg.norm(z); return np.stack([np.cross(y, z), y, z], 1)
def quat(R):
    w = math.sqrt(max(0, 1 + R[0, 0] + R[1, 1] + R[2, 2])) / 2
    if w > 1e-3: return [float((R[2, 1] - R[1, 2]) / 4 / w), float((R[0, 2] - R[2, 0]) / 4 / w), float((R[1, 0] - R[0, 1]) / 4 / w), w]
    x = math.sqrt(max(0, 1 + R[0, 0] - R[1, 1] - R[2, 2])) / 2; y = math.sqrt(max(0, 1 - R[0, 0] + R[1, 1] - R[2, 2])) / 2; z = math.sqrt(max(0, 1 - R[0, 0] - R[1, 1] + R[2, 2])) / 2
    k = int(np.argmax([x, y, z])); s = [x, y, z]; i, j = [q for q in range(3) if q != k]; s[i] = math.copysign(s[i], R[k, i] + R[i, k]); s[j] = math.copysign(s[j], R[k, j] + R[j, k]); return [*map(float, s), 0.]
def sheet(p, up, along, w, l, n=1, line=True, lines=None):
    """copper on a wall: p the middle of its face, w across, l along. Seams every few metres, a light line down both edges"""
    R = basis(up, along)
    with W.at(*p, R=R):
        with W.set(tag=MAG): W.quad((-w / 2, 0, l / 2), (w / 2, 0, l / 2), (w / 2, 0, -l / 2), (-w / 2, 0, -l / 2), COP)
        with W.set(solid=False):
            k = max(1, round(l / 3.2)); [W.box((0, 0, -l / 2 + i * l / k), (w, .012, .05), DARK, bevel=0, skip='y') for i in range(1, k)]
            if line: [W.box((s * (w / 2 - .10), 0, 0), (.07, .02, l), LINE, bevel=0, skip='y') for s in (-1, 1)]
def plate(id, p, up, along, w, l, on, off, at):
    """one that lets go"""
    R = basis(up, along); P = np.array(p, float); top = P + R[:, 1] * .22; E_('plate', *top, id=id, size=[w, .22, l], q=[round(v, 5) for v in quat(R)], on=on, off=off, at=at)
    with W.at(*P, R=R), W.set(solid=False):
        with W.set(group='own:' + id): W.box((0, 0, 0), (w, .22, l), COP, bevel=.03); W.box((0, -.5, 0), (w * .5, .5, l * .5), DARK, bevel=0)
        with W.set(group='own:' + id + '_l'): [W.box((s * (w / 2 - .12), .22, 0), (.09, .025, l - .2), LINE, bevel=0) for s in (-1, 1)]; [W.box((0, .22, s * (l / 2 - .12)), (w - .2, .025, .09), LINE, bevel=0) for s in (-1, 1)]
def wheel(id, p, r, w, v, r0=0):
    E_('wheel', *p, id=id, r=r, r0=r0, w=w, v=v); n = 36
    with W.set(solid=False, group='own:' + id), W.at(*p, R=np.stack([V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)], 0).T if False else rot(z=-90)):
        W.lathe((0, -w / 2, 0), [(r - .5, 0), (r, 0), (r, w), (r - .5, w)], COP, n, smooth=False); [W.lathe((0, y, 0), [(r + .012, 0), (r + .012, .08)], LINE, n) for y in (-w / 2 + .1, w / 2 - .18)]
        for i in range(12): a = i * pi / 6; W.beam((0, 0, 0), (cos(a) * (r - .3), 0, sin(a) * (r - .3)), w * .6, .5, RIB)
        W.cyl((0, -w / 2 - .4, 0), 1.4, w + .8, DARK, 24)
        for i in range(n // 2): a = i * 4 * pi / n; W.box((cos(a) * (r + .01), -w / 2 + .3, sin(a) * (r + .01)), (.04, w - .6, .04), DARK, a=-math.degrees(a), bevel=0)
def lamp(x, y, z, L=1.2, k=2.):
    """hangs down, so that he sees which way down is"""
    with W.set(solid=False): W.pipe([(x, y, z), (x, y - L, z)], .02, DARK, 5); W.lathe((x, y - L - .3, z), [(.34, 0), (.30, .1), (.08, .3)], RIB, 14); W.lathe((x, y - L - .32, z), [(0, 0), (.24, .02), (.2, .1)], LAMP, 12)
    W.light(x, y - L - .7, z, '#ffd9a0', k)
def tube(pts, z0, z1, m): [W.quad((*a, z1), (*b, z1), (*b, z0), (*a, z0), m) for a, b in zip(pts, pts[1:])]
box = W.box
# 1 a hall with one wall of copper, a ledge at its top and nothing else that leads there
box((0, -.5, 13), (16, .5, 38), FLOOR); box((8.3, 0, 13), (.6, 12, 38), GREY); box((-8.3, 0, 13), (.6, 12, 38), GREY); box((0, 0, -6.3), (17, 12, .6), GREY); box((0, 12, 13), (17, .4, 38), DARK)
sheet((7.98, 3.6, 12), (-1, 0, 0), (0, 0, 1), 7.2, 10); box((6.6, 6.9, 22), (2.8, .3, 9.6), GREY); [lamp(x, 12, z, 2.4) for x, z in ((-3, 4), (3, 12), (-3, 20), (3, 28))]
E_('start', 0, 0, 0, 0); E_('check', 0, 0, 0, 0, id='start', r=4); [E_('crate', x, 7.2, 24 + i, 0, t='w') for i, x in enumerate((6.2, 6.8))]
# 2 a corridor with copper all the way round, first with corners, then rounder
box((0, 8, 32.2), (17, 4, .6), GREY); [box((s * 6.3, 0, 32.2), (4.6, 8, .6), GREY) for s in (-1, 1)]
sheet((0, .02, 46), (0, 1, 0), (0, 0, 1), 8, 28); sheet((4, 4, 46), (-1, 0, 0), (0, 0, 1), 8, 28); sheet((-4, 4, 46), (1, 0, 0), (0, 0, 1), 8, 28); sheet((0, 8, 46), (0, -1, 0), (0, 0, 1), 8, 28); box((0, -.6, 46), (9, .6, 28), DARK)
for z in (39, 46, 53): W.light(0, 4, z, '#ffe2b0', 1.6)
oc = [(cos(i * pi / 4 + pi / 8) * 5.41, 5 + sin(i * pi / 4 + pi / 8) * 5.41) for i in range(8)]
for i in range(8):
    a, b = V(*oc[i], 0), V(*oc[(i + 1) % 8], 0); m = (a + b) / 2; sheet((m[0], m[1] - (.98 if False else 0), 74), (-m[0], 5 - m[1], 0), (0, 0, 1), np.linalg.norm(b - a), 28, line=False)
with W.set(solid=False): [W.box((x, y, 74), (.09, .03, 28), LINE, bevel=0) for x, y in oc]
for z in (66, 74, 82): W.light(0, 5, z, '#ffe2b0', 1.6)
E_('check', 0, 0, 62, 0, id='round', r=4)
# 3 the floor is gone: only the ceiling goes on, and then a wheel that turns
box((0, -1, 91), (14, 1, 6), FLOOR); [box((s * 7.3, -10, 116), (.6, 32, 56), GREY) for s in (-1, 1)]; box((0, -10.4, 116), (14, .4, 56), DARK); box((0, 21, 116), (15, .4, 56), DARK); box((0, 10, 88.2), (15, 11.4, .5), GREY)
sheet((6.98, 4.5, 91), (-1, 0, 0), (0, 1, 0), 6, 9.); sheet((4, 9, 100), (0, -1, 0), (0, 0, 1), 6, 24); box((4, 9.03, 100), (6.2, .5, 24), DARK); [lamp(x, 21, z, 5) for x, z in ((-4, 96), (-4, 108), (0, 122), (0, 136))]
wheel('w1', (4, 0, 121), 7.5, 5, .42)
# 4 plates that let go, left and right by turns, over the same drop
box((0, -1, 134.65), (13.8, 1, 11.9), FLOOR); [W.quad((s * x0, y0, 60), (s * x1, y0, 60), (s * x1, y1, 60), (s * x0, y1, 60), GREY) for s in (-1, 1) for x0, x1, y0, y1 in ((2.05, 5.4, -.5, 2.95),)]; E_('check', 0, 0, 137, 0, id='plates', r=4); box((0, -10.4, 162), (14, .4, 40), DARK); [box((s * 7.3, -10, 162), (.6, 26, 40), GREY) for s in (-1, 1)]; box((0, 16, 162), (15, .4, 40), DARK)
for i in range(4): s = 1 if i % 2 == 0 else -1; plate('p%d' % i, (s * 3.6, 2.6, 144.5 + i * 7.4), (-s, 0, 0), (0, 0, 1), 6, 7.6, 3.4, 1.5, i * 1.6)
[W.beam((s * 3.9, 2.6, 144.5 + i * 7.4), (s * 7.1, 2.6, 144.5 + i * 7.4), .4, .4, DARK) for i in range(4) for s in [1 if i % 2 == 0 else -1]]; [lamp(0, 16, z, 5) for z in (148, 158, 168)]
box((0, -1, 179.5), (15, 1, 13), FLOOR); E_('check', 0, 0, 181, 0, id='end', r=4); box((0, -1, 186.3), (15, 18, .6), GREY)
def near(c): return np.maximum(0, np.abs(c[:, 0]) - 9)
if __name__ == '__main__':
    quick = 'quick' in sys.argv
    if 'dry' in sys.argv:       # only what is solid, for dev/walk-works.mjs before anything is baked
        S = [p for p in W.P if p['solid']]; json.dump(dict(ents=W.ents, p=np.round(np.concatenate([p['v'][p['t']].reshape(-1) for p in S]), 4).tolist(), l=np.concatenate([np.full(len(p['t']), p['tag'] if p.get('tag') is not None else p['layer']) for p in S]).tolist()), open('/tmp/try_col.json', 'w')); print(len(W.P), 'pieces', len(W.ents), 'ents'); sys.exit()
    from PIL import Image
    Image.fromarray(np.zeros((64, 64), np.uint8)).save('public/works_sea.png')
    W.finish('works', fine=1.5, coarse=6., near=near, rays=48, light=dict(az=200, el=72, sun=[1, .86, .66], sunI=.0, sky=[.20, .18, .16], glow=(3., 2.6, 2.)), probe=((-9, -9, -7), (9, 20, 188), 4.))
