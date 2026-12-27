"""Pell Quay: the town, the harbour, the lighthouse. python3 bake/quay.py [quick] -> public/quay.bin
x right (east), z towards the south, y up, the sea is at 0. The way goes: yard, lane, roofs, market, cable car, two piers, causeway, lighthouse."""
import sys, os
from worldkit import *
W = World(); r = np.random.RandomState(11)
CREAM, CORAL, SKYB, BUTTER, WHITE, MINT, ROSE = '#f7e9cc', '#f0937a', '#a9d3d2', '#f4cd7c', '#f6f1e6', '#a8d2b0', '#eeb3a6'
plaster = lambda c: M('plaster', c, 3.2)
CONC, CONCD, PAVE, SETTS = M('slabs', '#d0c3aa', 2.4, wear=.3, dirt=.12), M('quay', '#9c958a', 3., dirt=.2), M('paving', '#b8a88f', 3.2, dirt=.08), M('setts', '#b9ae9e', 1.9, dirt=.1)
TILE, TILET, TILEN = M('tiles', '#e0674a', 2.2), M('tiles', '#4fb0a4', 2.2), M('tiles', '#3f5f8f', 2.2)
WOOD, WOODD, WOODT = M('planks', '#d9a771', 1.6), M('planks', '#9a6b45', 1.6), M('planks', '#5ab0a8', 1.6)
BRASS, STEEL, IRON = M('steel', '#eec06a', 1.5), M('steel', '#cfd6dc', 1.5), M('steel', '#7d8590', 1.5)
NAVY, YEL, REDP, ORG = M('panel', '#33476b', 2.4), M('panel', '#f2b233', 2.4), M('panel', '#d94a35', 2.4), M('panel', '#ef8a3a', 2.4)
STOWE = M('panel', '#3b6fd6', 2.4)
GLASS, DARKG, WARM, CYAN = M('plain', '#3d6f86', 2), M('plain', '#1c2c3a', 2), M('plain', '#ffd58a', 2, .42), M('plain', '#7fe9ff', 2, .6)
LEAF, LEAFD, LEAFY, GRASS, ROCK, SAND = M('leaves', '#ffffff', 2.6), M('leaves', '#c2dcb0', 2.6), M('leaves', '#f4e39a', 2.6), M('grass', '#f4f0d2', 3.4), M('rock', '#f0dcc4', 7.), M('sand', '#ffffff', 5.)
CLOTH = lambda c: M('cloth', c, 2.)

# ---- small things
FONT = dict(A='01110100011000111111100011000110001', B='11110100011000111110100011000111110', C='01111100001000010000100001000001111', D='11110100011000110001100011000111110', E='11111100001000011110100001000011111', F='11111100001000011110100001000010000', G='01111100001000010011100011000101111', H='10001100011000111111100011000110001', I='01110001000010000100001000010001110', K='10001100101010011000101001001010001', L='10000100001000010000100001000011111', M='10001110111010110101100011000110001', N='10001110011010110011100011000110001', O='01110100011000110001100011000101110', P='11110100011000111110100001000010000', Q='01110100011000110001101011001001101', R='11110100011000111110101001001010001', S='01111100001000001110000010000111110', T='11111001000010000100001000010000100', U='10001100011000110001100011000101110', V='10001100011000110001100010101000100', W='10001100011000110101101011101110001', X='10001100010101000100010101000110001', Y='10001100010101000100001000010000100', Z='11111000010001000100010001000011111')
FONT |= {"'": '00100001000000000000000000000000000', '9': '01110100011000101111000010000101110', '0': '01110100011001110101110011000101110', '&': '01100100101010001000101011001001101', '%': '11001110010001000100010001001110011', '4': '00010001100101010010111110001000010', '2': '01110100010000100110010001000011111', '3': '11110000010000101110000010000111110'}
def text(t, c, h, m, a=0, out=.02):
    """flat letters, middle at c, reading along +x as seen from +z"""
    p = h / 7; w = len(t) * 6 * p - p
    with W.at(*c, a):
        for i, ch in enumerate(t):
            if ch == ' ': continue
            g = FONT[ch]
            for y in range(7):
                x = 0
                while x < 5:
                    if g[y * 5 + x] == '1':
                        x1 = x
                        while x1 < 5 and g[y * 5 + x1] == '1': x1 += 1
                        X0, X1 = -w / 2 + (i * 6 + x) * p, -w / 2 + (i * 6 + x1) * p; Y = h / 2 - y * p; W.quad((X0, Y - p, out), (X1, Y - p, out), (X1, Y, out), (X0, Y, out), m, solid=False); x = x1
                    else: x += 1
def lamp(x, y, z, a=0, h=3.6):
    with W.at(x, y, z, a):
        W.lathe((0, 0, 0), [(.20, 0), (.20, .12), (.10, .30), (.055, .5), (.045, h)], NAVY, 10); W.pipe([(0, h - .05, 0), (0, h + .25, .06), (0, h + .36, .3), (0, h + .25, .5)], .035, NAVY, 6, solid=False); W.lathe((0, h - .06, .5), [(.26, .02), (.24, .08), (.08, .26), (.03, .34)], NAVY, 12, solid=False); W.dome((0, h - .22, .5), .17, .2, WARM.but(glow=.7), 10, 4, solid=False)
def barrel(x, y, z, m=None, s=1.): W.lathe((x, y, z), [(0, 0), (.30 * s, 0), (.34 * s, .22 * s), (.36 * s, .45 * s), (.34 * s, .68 * s), (.30 * s, .9 * s), (.26 * s, .9 * s), (.25 * s, .86 * s), (0, .86 * s)], m or WOOD, 14); [W.lathe((x, y + q * s, z), [(.345 * s, 0), (.372 * s, .015), (.372 * s, .06), (.345 * s, .075)], IRON, 14, solid=False) for q in (.17, .62)]
def planter(x, y, z, s=1., tall=False):
    W.lathe((x, y, z), [(0, 0), (.34 * s, 0), (.46 * s, .5 * s), (.52 * s, .52 * s), (.52 * s, .62 * s), (.42 * s, .62 * s), (.40 * s, .54 * s), (0, .54 * s)], M('plaster', '#d77f56', 2), 14)
    with W.set(flex=.12):
        if tall: [W.blob((x + dx, y + (1. + .65 * i) * s, z), (.50 * s - i * .1 * s, .42 * s, .50 * s - i * .1 * s), LEAF, i + int(x * 7), .3, 2.2, 10) for i, dx in enumerate((0, .03, -.02))]
        else: W.blob((x, y + .85 * s, z), (.55 * s, .42 * s, .55 * s), r.choice([LEAF, LEAFY, LEAFD]), int(x * 13 + z), .32, 2.2, 10)
def palm(x, y, z, h=6., lean=.12, seed=0, n=9):
    q = np.random.RandomState(seed + 5); a = q.uniform(0, 6.28); pts = [(x + math.cos(a) * lean * h * (t ** 1.7), y + h * t, z + math.sin(a) * lean * h * (t ** 1.7)) for t in np.linspace(0, 1, 7)]; W.pipe([(pts[0][0], y - .5, pts[0][2])] + pts, [.27, .25, .20, .17, .155, .145, .14, .13], M('planks', '#b98d66', 1.1), 9); T = V(*pts[-1])
    with W.set(solid=False):
        W.blob(T, .3, LEAFD, seed, .2, 2, 8)
        for i in range(n):
            f = i / n * 6.283 + q.uniform(-.2, .2); L = q.uniform(2.3, 3.) * (h / 6) ** .4; up = q.uniform(.35, .75) if i % 3 else 1.1; d = V(math.cos(f), 0, math.sin(f)); sd = V(-d[2], 0, d[0]); P = []; k = 4 if W.low else 7
            for j in range(k + 1): t = j / k; c = T + d * L * t * (1 - .12 * t) + V(0, L * (up * t - 1.15 * t * t), 0); w = .46 * math.sin(math.pi * min(1, .12 + t * .88)) ** .7 * (1 - .25 * t); P.append((c, w, t))
            v, uv, nn = [], [], []
            for c, w, t in P: v += [c - sd * w + V(0, -.42 * w, 0), c, c + sd * w + V(0, -.42 * w, 0)]; uv += [[0, t * L], [w + .1, t * L], [2 * w + .2, t * L]]; nn += [V(-sd[0] * .5, .85, -sd[2] * .5), V(0, 1, 0), V(sd[0] * .5, .85, sd[2] * .5)]
            t = []
            for j in range(k): o = j * 3; t += [[o, o + 1, o + 4], [o, o + 4, o + 3], [o + 1, o + 2, o + 5], [o + 1, o + 5, o + 4]]
            with W.set(flex=.42): W.mesh(v, t, uv, LEAF if i % 2 else LEAFY, n=np.array(nn))
def tree(x, y, z, s=1., m=None, seed=0):
    W.pipe([(x, y - .4, z), (x + .1 * s, y + 1.2 * s, z), (x - .05 * s, y + 2.4 * s, z + .1 * s)], [.24 * s, .17 * s, .13 * s], M('planks', '#a97f5c', 1.), 8); q = np.random.RandomState(seed)
    with W.set(solid=False, flex=.2): W.blob((x, y + 3.1 * s, z), (1.5 * s, 1.15 * s, 1.5 * s), m or LEAF, seed, .35, 1.7, 16); [W.blob((x + q.uniform(-1, 1) * s, y + q.uniform(2.6, 3.8) * s, z + q.uniform(-1, 1) * s), q.uniform(.6, .95) * s, m or LEAF, seed + 3 + i, .35, 1.9, 12) for i in range(3)]
def rail(pts, y, m=NAVY, h=1.0, gap=1.6):
    """a railing along pts (x, z)"""
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / gap)); [W.cyl((x0 + (x1 - x0) * i / n, y, z0 + (z1 - z0) * i / n), .045, h, m, 8, solid=False) for i in range(n + 1)]
        for q in (h, h * .55): W.beam((x0, y + q, z0), (x1, y + q, z1), .07, .07, BRASS if q == h else m, solid=False, bevel=.015)
        with W.set(solid=True): W.quad((x0, y, z0), (x1, y, z1), (x1, y + h, z1), (x0, y + h, z0), HID) if False else None
        WALLS.append((x0, z0, x1, z1, y, h))
WALLS = []; HID = None
def steps(x, y, z, a, w, rise, n, run=.42, m=None):
    with W.at(x, y, z, a):
        for i in range(n): W.box((0, -.6, run * (i + .5)), (w, .6 + rise * (i + 1) / n, run + .02), m or CONC, bevel=.03, skip='yz' if i < n - 1 else 'y')
def window(x, y, z, a, w=1.0, h=1.3, lit=False, box=False, shut=None, frame=None):
    fr = frame or M('planks', WHITE, 1.2)
    if W.low:
        with W.at(x, y, z, a), W.set(solid=False):
            W.box((0, -.1, .02), (w + .26, h + .2, .08), fr, skip='zy'); W.quad((-w / 2, 0, .065), (w / 2, 0, .065), (w / 2, h, .065), (-w / 2, h, .065), WARM if lit else GLASS)
            if shut is not None: [W.quad((q * (w * .5 + w * .27 + .1) - w * .25, 0, .04), (q * (w * .5 + w * .27 + .1) + w * .25, 0, .04), (q * (w * .5 + w * .27 + .1) + w * .25, h, .04), (q * (w * .5 + w * .27 + .1) - w * .25, h, .04), M('planks', shut, 1.1)) for q in (-1, 1)]
        return
    with W.at(x, y, z, a), W.set(solid=False):
        W.quad((-w / 2, 0, .02), (w / 2, 0, .02), (w / 2, h, .02), (-w / 2, h, .02), WARM if lit else GLASS)
        for q in (-1, 1): W.box((q * (w / 2 + .05), -.08, .05), (.12, h + .16, .12), fr, bevel=.02)
        W.box((0, h, .06), (w + .3, .13, .16), fr, bevel=.02); W.box((0, -.13, .10), (w + .36, .13, .26), fr, bevel=.02); W.box((0, 0, .04), (.05, h, .05), fr, bevel=.01); W.box((0, h * .58, .04), (w, .05, .05), fr, bevel=.01)
        if shut is not None: [W.box((q * (w * .5 + w * .27 + .1), -.02, .05), (w * .5, h + .04, .07), M('planks', shut, 1.1), bevel=.015) for q in (-1, 1)]
        if box:
            W.box((0, -.42, .26), (w + .2, .28, .3), M('planks', '#c86b48', 1.2), bevel=.02)
            with W.set(flex=.08): [W.blob((dx, -.08, .28), (.24, .2, .2), LEAF, int(x * 5 + dx * 9 + y), .35, 3, 8) for dx in np.linspace(-w * .4, w * .4, 3)]; [W.blob((dx, .06, .34), .07, M('plain', c), 1, .1, 1, 6) for dx, c in zip(np.linspace(-w * .42, w * .42, 5), ('#ff5a4a', '#ffd23f', '#ff7fa0', '#ffffff', '#ff5a4a'))]
def port(x, y, z, a, s=.45, lit=False):
    with W.at(x, y, z, a), W.set(solid=False): R = rot(90); W.lathe((0, 0, 0), [(s, 0), (s + .13, .02), (s + .13, .1), (s, .13), (s - .03, .06)], BRASS, 18, R=R); W.lathe((0, 0, .03), [(s, 0), (0, .0001)], WARM if lit else GLASS, 18, R=R)
def door(x, y, z, a, m=None, w=1.2, h=2.2):
    with W.at(x, y, z, a), W.set(solid=False): W.box((0, 0, .02), (w, h, .08), m or WOODT, bevel=.02); W.lathe((0, h, .0), [(w / 2, 0), (w / 2, .1), (0, .1)], m or WOODT, 16, 90, 270, R=rot(90)); [W.box((q * (w / 2 + .09), 0, .06), (.18, h, .2), CONC, bevel=.03) for q in (-1, 1)]; W.pipe([(math.cos(t) * (w / 2 + .09), h + math.sin(t) * (w / 2 + .09), .06) for t in np.linspace(0, math.pi, 9)], .1, CONC, 6); port(0, h * .72, .07, 0, .2, True); W.box((0, -.02, .32), (w + .5, .1, .6), CONC, bevel=.03)
def awning(x, y, z, a, w=3., d=1.5, c='#e5533d', drop=.55, solid=True):
    with W.at(x, y, z, a):
        n = max(2, int(w / .5)); W.quad((-w / 2, -drop, d), (w / 2, -drop, d), (w / 2, 0, 0), (-w / 2, 0, 0), CLOTH(c), solid=solid)
        W.quad((w / 2, -drop - .03, d), (-w / 2, -drop - .03, d), (-w / 2, -.03, 0), (w / 2, -.03, 0), CLOTH(c), solid=False)
        with W.set(flex=.1, solid=False): W.quad((-w / 2, -drop - .28, d + .01), (w / 2, -drop - .28, d + .01), (w / 2, -drop, d), (-w / 2, -drop, d), CLOTH(c))
        [W.beam((q * (w / 2 - .06), -.05, .02), (q * (w / 2 - .06), -drop - .02, d - .05), .05, .05, IRON, solid=False) for q in (-1, 1)]
def chimney(x, y, z, h=1.6, m=None):
    W.box((x, y, z), (.7, h, .7), m or plaster(WHITE), bevel=.06); W.box((x, y + h, z), (.9, .14, .9), CONC); [W.cyl((x + q, y + h + .14, z), .13, .42, M('plaster', '#d77f56', 2), 10) for q in (-.2, .2)]
def house(x, y, z, a, w, d, h, c=CREAM, roof='dome', tile=None, front='door', seed=0, back=False, lit=.25, shut=None, foot=3.):
    """a stucco house, front to +z. roof: dome, barrel, hip, flat"""
    q = np.random.RandomState(seed + 31); wall = plaster(c); tile = tile or q.choice([TILE, TILET, TILEN]); shut = shut or q.choice(['#3f8f94', '#c95a40', '#3f5f8f', '#e2a33a'])
    with W.at(x, y, z, a):
        W.box((0, -foot, 0), (w, h + foot, d), wall, bevel=.22, top=PAVE if roof == 'flat' else None); W.box((0, -foot, 0), (w + .14, foot + .5, d + .14), M('rock', '#cdb9a2', 4.), bevel=.08)
        floors = max(1, int(h / 3.)); fh = h / floors
        for f in range(floors):
            n = max(1, int((w - .8) / 2.1))
            for i in range(n):
                X = (i - (n - 1) / 2) * (w - .8) / n
                if f == 0 and front == 'door' and i == n // 2: door(X, 0, d / 2, 0, r.choice([WOODT, WOODD, M('planks', '#c95a40', 1.4)])); continue
                if f == 0 and front == 'shop': continue
                if q.uniform() < .22: port(X, f * fh + 1.7, d / 2, 0, .42, q.uniform() < lit)
                else: window(X, f * fh + 1.05, d / 2, 0, .95, 1.25, q.uniform() < lit, q.uniform() < .4, shut if q.uniform() < .7 else None)
            for sg, A in ((1, 90), (-1, -90)):
                for i in range(max(1, int((d - 1) / 3))): Z = (i - (max(1, int((d - 1) / 3)) - 1) / 2) * 2.6; window(sg * w / 2, f * fh + 1.1, Z, A, .85, 1.15, q.uniform() < lit, False, shut)
            if back: window(0, f * fh + 1.1, -d / 2, 180, 1., 1.2, q.uniform() < lit, False, shut)
            if f: W.box((0, f * fh - .1, 0), (w + .16, .2, d + .16), plaster(WHITE), bevel=.06)
        if front == 'shop':
            W.quad((-w / 2 + .5, .55, d / 2 + .02), (w / 2 - .5, .55, d / 2 + .02), (w / 2 - .5, 2.3, d / 2 + .02), (-w / 2 + .5, 2.3, d / 2 + .02), WARM.but(glow=.3), solid=False); W.box((0, 0, d / 2 + .08), (w - .8, .55, .2), M('planks', shut, 1.2)); [W.box((X, .5, d / 2 + .05), (.1, 1.85, .12), M('planks', WHITE, 1), solid=False, bevel=.02) for X in np.linspace(-w / 2 + .5, w / 2 - .5, 4)]; awning(0, 3., d / 2, 0, w - .5, 1.5, shut)
        if roof == 'dome': R = min(w, d) / 2; W.box((0, h, 0), (w + .3, .28, d + .3), plaster(WHITE), bevel=.08); W.lathe((0, h + .28, 0), [(R * .96, 0), (R * .96, .35), (R * .9, .45)], plaster(WHITE), 28); W.dome((0, h + .7, 0), R * .92, R * .72, tile, 28, 9); W.lathe((0, h + .66 + R * .72, 0), [(.3, 0), (.3, .22), (.16, .35), (.10, .8), (.2, .9), (.0, 1.25)], BRASS, 12)
        elif roof == 'barrel':
            W.box((0, h, 0), (w + .3, .25, d + .3), plaster(WHITE), bevel=.08); R = w / 2 + .05; t = np.linspace(0, math.pi, 15); v, n, uv = [], [], []
            for Z in (-d / 2 - .1, d / 2 + .1): v += [(math.cos(k) * R, h + .25 + math.sin(k) * R * .55, Z) for k in t]; n += [(math.cos(k) * .55, math.sin(k), 0) for k in t]; uv += [(Z, k * R) for k in t]
            n = np.array(n); n /= np.linalg.norm(n, axis=1, keepdims=True); W.mesh(v, [q_ for i in range(14) for q_ in ([i, i + 1 + 15, i + 1], [i, i + 15, i + 16])], uv, tile, n=n)
            for sg, Z in ((1, d / 2 + .08), (-1, -d / 2 - .08)): vv = [(0, h + .25, Z)] + [(math.cos(k) * R, h + .25 + math.sin(k) * R * .55, Z) for k in t]; W.mesh(vv, [[0, i, i + 1] if sg > 0 else [0, i + 1, i] for i in range(1, 15)], [(a_[0], a_[1]) for a_ in vv], wall)
            port(0, h + .25 + R * .24, d / 2 + .08, 0, min(.5, R * .2), True)
        elif roof == 'hip':
            H = min(w, d) * .36; e = .45; k = max(0, (w - d) / 2) if w > d else 0; j = max(0, (d - w) / 2) if d > w else 0; A, B, C, D = (-w / 2 - e, h, d / 2 + e), (w / 2 + e, h, d / 2 + e), (w / 2 + e, h, -d / 2 - e), (-w / 2 - e, h, -d / 2 - e); P, Q = (-k, h + H, j), (k, h + H, -j) if j else (k, h + H, 0)
            if j: P, Q = (0, h + H, j), (0, h + H, -j); W.mesh([A, B, P], [[0, 1, 2]], [(0, 0), (w, 0), (w / 2, H * 1.5)], tile); W.quad(B, C, Q, P, tile, uv=[(0, 0), (d, 0), (d / 2 + j, H * 1.5), (d / 2 - j, H * 1.5)]); W.mesh([C, D, Q], [[0, 1, 2]], [(0, 0), (w, 0), (w / 2, H * 1.5)], tile); W.quad(D, A, P, Q, tile, uv=[(0, 0), (d, 0), (d / 2 + j, H * 1.5), (d / 2 - j, H * 1.5)])
            else: W.quad(A, B, Q, P, tile, uv=[(0, 0), (w, 0), (w / 2 + k, H * 1.5), (w / 2 - k, H * 1.5)]); W.mesh([B, C, Q], [[0, 1, 2]], [(0, 0), (d, 0), (d / 2, H * 1.5)], tile); W.quad(C, D, P, Q, tile, uv=[(0, 0), (w, 0), (w / 2 + k, H * 1.5), (w / 2 - k, H * 1.5)]); W.mesh([D, A, P], [[0, 1, 2]], [(0, 0), (d, 0), (d / 2, H * 1.5)], tile)
            W.box((0, h - .12, 0), (w + .9, .13, d + .9), M('planks', WHITE, 1.4), bevel=.03); chimney(w * .28, h + H * .2, -d * .12, H * .8 + .6)
        else:
            for X, Z, sx, sz in ((0, d / 2 - .13, w, .26), (0, -d / 2 + .13, w, .26), (w / 2 - .13, 0, .26, d - .5), (-w / 2 + .13, 0, .26, d - .5)): W.box((X, h - .02, Z), (sx, .42, sz), plaster(WHITE), bevel=.07)
        if q.uniform() < .5: X = w / 2 + .12; Z = -d / 2 + .5; W.pipe([(X, 0, Z), (X, h * .6, Z), (X, h * .72, Z + .15), (X, h * .85, Z + .15), (X, h + .8, Z + .15)], .09, BRASS, 8, solid=False)
def container(x, y, z, a=0, c='#d94a35', L=6., H=2.5, logo=False, D=2.44):
    m = M('corrugated', c, 2.); f = M('panel', c, 3.)
    with W.at(x, y, z, a):
        W.box((0, .1, 0), (L - .16, H - .2, D - .12), m, bevel=.01, top=M('corrugated', c, 2.))
        for X in (-L / 2 + .09, L / 2 - .09): [W.box((X, 0, Z), (.18, H, .18), f, bevel=.025) for Z in (-D / 2 + .09, D / 2 - .09)]; [W.box((X, Y, 0), (.18, .18, D - .36), f, bevel=.025) for Y in (0, H - .18)]
        for Z in (-D / 2 + .09, D / 2 - .09): [W.box((0, Y, Z), (L - .36, .18, .18), f, bevel=.025) for Y in (0, H - .18)]
        with W.set(solid=False):
            for X in (-.75, -.25, .25, .75): W.cyl((L / 2 + .03, .15, X), .025, H - .3, STEEL, 6)
            if logo: text('STOWE', (0, H * .52, D / 2 - .03), .95, M('plain', '#ffffff'), 0, .03); text('STOWE', (0, H * .52, -D / 2 + .03), .95, M('plain', '#ffffff'), 180, .03)
def bollard(x, y, z): W.lathe((x, y, z), [(.22, 0), (.18, .1), (.15, .38), (.24, .46), (.24, .56), (.10, .62), (0, .62)], NAVY, 12)
def boat(x, z, a, c='#e5533d', s=1.):
    with W.at(x, 0, z, a), W.set(solid=True):
        n = 9; v = []; uv = []
        for i in range(n):
            t = i / (n - 1); w = 1.05 * math.sin(math.pi * min(1, .28 + t * .72)) ** .8 * s; Z = (t - .45) * 5.2 * s; sh = (.55 + .35 * abs(t - .35) ** 1.5 * 3) * s
            for X, Y in ((-w, sh), (-w * .82, .05 * s), (0, -.35 * s), (w * .82, .05 * s), (w, sh)): v.append((X, Y, Z)); uv.append((X, Z))
        t = [q for i in range(n - 1) for j in range(4) for o in (i * 5 + j,) for q in ([o, o + 5, o + 6], [o, o + 6, o + 1])]; W.mesh(v, np.array(t)[:, ::-1], uv, M('planks', c, 1.6)); W.mesh(v, t, uv, WOOD)
        W.slab([(-.8 * s, -1.9 * s), (.8 * s, -1.9 * s), (.85 * s, 1.2 * s), (-.85 * s, 1.2 * s)], .1, .22 * s, WOOD); W.box((0, .2, -.6 * s), (1.1 * s, 1.1 * s, 1.2 * s), plaster(WHITE)); W.box((0, .2 + 1.1 * s, -.6 * s), (1.4 * s, .1, 1.5 * s), M('planks', c, 1.6)); W.cyl((0, .2, .7 * s), .05, 2.8 * s, WOODD, 8, solid=False)

exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'town.py')).read(), 'town.py', 'exec'))        # the same things again, as they are seen from near
# ---- entities
def crates(x, y, z, a, rows, kinds='', boom=None):
    """a stack: rows is how many stand in each layer, kinds: w wood, m metal, b boom, a ammo, s soup, one letter each from the ground up"""
    k = 0; S = .92
    with W.at(x, y, z, a):
        for j, n in enumerate(rows):
            for i in range(n): t = kinds[k] if k < len(kinds) else 'w'; k += 1; W.ent('crate', (i - (n - 1) / 2) * S * 1.03, j * S, 0, float(r.uniform(-7, 7)), t=t)
E_ = W.ent
def foe(t, x, y, z, a=0, zone=None, wave=0, **k): E_('foe', x, y, z, a, t=t, zone=zone, wave=wave, **k)

# ================================================================ the ground
LAND = np.array([(-210, 130), (-60, 92), (-58, 55), (-60, 24), (-56, -8), (-40, -34), (-24, -48), (8, -72), (44, -74), (110, -70), (118, -120), (60, -160), (-60, -175), (-210, -140)], float)
PADS = [(-80, 39.4, 17, 13.1, 7.6), (-80.6, 19, 11.4, 7, 7.6), (-61, 20, 5, 4.6, 2.75), (-78, 6, 14, 6.5, 8.8), (-78, -11.5, 14, 11.5, 9.8), (-74, -52, 22.5, 21.5, 10.6), (-40, -58.5, 6.2, 11, 14.6), (-50, -58, 3.2, 5.6, 9.6), (-101.5, 14, 6.5, 47, 16.6), (-47, 28, 12, 46, 1.6), (-24, 28, 5, 46, -4.5)]
def inside(x, z, poly):
    s = np.zeros(x.shape, bool); d = np.full(x.shape, 1e9)
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]; e = b - a; wx, wz = x - a[0], z - a[1]; t = np.clip((wx * e[0] + wz * e[1]) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(wx - e[0] * t, wz - e[1] * t)); c = (a[1] > z) != (b[1] > z); s ^= c & (x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    return np.where(s, d, -d)
# two streets that go round the whole bay: points along the middle, half as wide, height
ROUND = [([(-80, 112), (-108, 84), (-121, 50), (-121, -40), (-116, -78), (-98, -100), (-70, -110), (-42, -106), (-18, -96)], 6., 23.5), ([(-100, 136), (-128, 104), (-142.8, 60), (-142.8, -40), (-138, -88), (-110, -121), (-72, -132), (-36, -127), (-8, -116)], 7.2, 30.)]
def beside(x, z, L):
    p = np.array(L, float); d = np.full(np.shape(x), 1e9)
    for a, b in zip(p, p[1:]): e = b - a; t = np.clip(((x - a[0]) * e[0] + (z - a[1]) * e[1]) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(x - a[0] - e[0] * t, z - a[1] - e[1] * t))
    return d
BETWEEN = np.array(ROUND[0][0] + ROUND[1][0][::-1], float)      # between the two the ground is as flat as the lower one, up to the wall of the upper one
def ground(x, z):
    p = np.stack([x, np.zeros_like(x), z], -1); d = inside(x, z, LAND) + 5 * noise(p, .05) + 1.6 * noise(p, .19); h = np.where(d > 0, 1.0 + 7.5 * (1 - np.exp(-d / 9)) + np.maximum(d - 16, 0) * .33, d * .35 + 1.0); h = np.maximum(h, -7) + 1.1 * noise(p, .11) * np.clip(d / 12, 0, 1); h = h + np.maximum(0, -x - 105) * .12 + np.maximum(0, -z - 85) * .16
    q = np.stack([np.maximum(np.maximum(np.abs(x - a) - c, np.abs(z - b) - e), 0) for a, b, c, e, _ in PADS] + [np.maximum(beside(x, z, L) - w_ + .6, 0) for L, w_, _ in ROUND]); hs = [p_[4] for p_ in PADS] + [y_ - .4 for _, _, y_ in ROUND]; w = 1 / (q + .05) ** 3; f = sum(w[i] * hs[i] for i in range(len(hs))) / w.sum(0); k = np.clip(1 - q.min(0) / np.where((x > -118) & (z > -102) & (z < 90) & (x < -40), 30, 9), 0, 1); k = k * k * (3 - 2 * k); h = h * (1 - k) + f * k; h = np.where((inside(x, z, BETWEEN) > 0) & (beside(x, z, ROUND[1][0]) > 3.2), np.minimum(h, ROUND[0][2] - .6), h)
    di = np.hypot(x - 78, z - 52); isle = 6.2 - .1 - np.maximum(0, di - 21) * 1.1 + 1.1 * noise(p, .22) * np.clip((di - 19) / 4, 0, 1); return np.maximum(h, np.where(di < 40, np.minimum(isle, 5.6), -9))
def gtint(p):
    n = noise(p, .07)[:, None]; return np.clip(np.array([.98, .95, .82]) + n * np.array([.07, .03, .05]), 0, 1)
steep = lambda x, z: np.hypot(ground(x + .5, z) - ground(x - .5, z), ground(x, z + .5) - ground(x, z - .5))
isrock = lambda x, z, y: (steep(x, z) > .95) | ((np.hypot(x - 78, z - 52) < 42))
issand = lambda x, z, y: (y < 1.7) & (np.hypot(x - 78, z - 52) >= 42)
W.grid(-206, 126, -172, 128, 2.6, ground, GRASS, gtint, hole=lambda x, z, y: y < -5)

# ================================================================ A the yard: Hob's repair counter
Y = 8.
W.show = False
W.slab([(-95, 51), (-66, 51), (-66, 26), (-95, 26)], Y - 6, Y, CONC, M('rock', '#cdb9a2', 4.), group='main') if False else W.slab([(-95, 51), (-66, 51), (-66, 26), (-95, 26)], Y - 6, Y, CONC, M('rock', '#cdb9a2', 4.))
for (x0, z0, x1, z1) in ((-95, 51, -95, 26), (-66, 51, -66, 40)): W.beam((x0, Y + .55, z0), (x1, Y + .55, z1), .5, 1.1, plaster(CREAM), bevel=.1); W.beam((x0, Y + 1.15, z0), (x1, Y + 1.15, z1), .7, .14, CONC)
W.beam((-95, Y + .55, 26), (-82.6, Y + .55, 26), .5, 1.1, plaster(CREAM), bevel=.1); W.beam((-73.4, Y + .55, 26), (-66, Y + .55, 26), .5, 1.1, plaster(CREAM), bevel=.1)
W.show = True
HX0, HX1, HZ0, HZ1 = -2.1, -.3, -1.45, .25       # the hole Dennis made, as wide as Hob can fall through it
with W.set(show=False), W.at(-81, Y, 45.6, 180):      # the shop, front to the north
    # Hob's house can be walked into: what is solid follows home(), hall() and shop() in harbor.py. a, b: x from and to, c, d: z, then the heights
    WD = M('planks', '#8f6a48', 1.6)
    [W.box(((a + b) / 2, y0, (c + d) / 2), (b - a, y1 - y0, d - c), m, bevel=0) for m, L in ((plaster(CREAM), (
        (-7.5, 7.5, -4, -3.72, -.5, 4.6), (-7.5, -4.4, -3.72, .38, -.5, 4.6), (3., 7.5, -3.72, .38, -.5, 4.6),                                          # round the living room
        (-4.4, HX0, -3.72, .38, 3.35, 4.6), (HX1, 3., -3.72, .38, 3.35, 4.6), (HX0, HX1, -3.72, HZ0, 3.35, 4.6), (HX0, HX1, HZ1, .38, 3.35, 4.6),      # its ceiling, but for the hole
        (-7.5, .85, .38, 1.2, -.5, 4.6), (1.95, 7.5, .38, 1.2, -.5, 4.6), (.85, 1.95, .38, 1.2, 2.15, 4.6),                                            # the way through to it
        (2.65, 7.5, 1.2, 4, -.5, 4.6), (.15, 2.65, 1.2, 4, 2.75, 4.6), (.15, .6, 3.76, 4, 0, 2.75), (1.8, 2.65, 3.76, 4, 0, 2.75), (.6, 1.8, 3.76, 4, 2.1, 2.75),      # the hall and the front door
        (-7.5, -6.2, 1.2, 4, -.5, 4.6), (-1., .15, 1.2, 4, -.5, 4.6), (-6.2, -1., 1.2, 1.36, -.5, 4.6), (-6.2, -1., 1.36, 4, 3.4, 4.6), (-6.2, -6., 3.76, 4, 0, 3.4), (-1.2, -1., 3.76, 4, 0, 3.4), (-6., -1.2, 3.76, 4, 2.2, 3.4))),   # the workshop and its gate
        (WD, ((-4.4, 3., -3.72, .38, -.5, .01), (.85, 1.95, .38, 1.2, -.5, .01), (.15, 2.65, 1.2, 4, -.5, .01),
        (1.40, 2.50, -3.70, -3.02, 0, .89), (-4.18, -2.52, -3.72, -3.33, 0, 2.35), (-3.98, -3.52, -2.93, -2.51, 0, .46), (-3.55, -2.25, -.12, .34, 0, .90),      # stove, shelves, the crate with the lamp, the chest
        (-6.05, -3.45, 1.36, 2.06, 0, .89), (-3.25, -1.35, 1.36, 1.94, 0, 2.40), (-2.15, -1.25, 2.61, 3.51, 0, .46)))) for a, b, c, d, y0, y1 in L]            # workbench, shelves, tyres
    for X, Z, A in ((-3.35, -1.75, 62), (.55, -2.70, -14)):       # the two armchairs
        with W.at(X, 0, Z, A): W.box((0, 0, .02), (.90, .48, .84), WD, bevel=0); W.box((0, .48, -.36), (.90, .52, .22), WD, bevel=0)
    for (X, Z, sx, sz) in ((HX0 / 2 - 3.875, 0, HX0 + 7.75, 8.5), (HX1 / 2 + 3.875, 0, 7.75 - HX1, 8.5), ((HX0 + HX1) / 2, HZ0 / 2 - 2.125, HX1 - HX0, HZ0 + 4.25), ((HX0 + HX1) / 2, HZ1 / 2 + 2.125, HX1 - HX0, 4.25 - HZ1)): W.box((X, 4.5, Z), (sx, .3, sz), plaster(WHITE), bevel=0)
    [W.box((X, 4.8, Z), (sx, .4, sz), plaster(WHITE), bevel=.07) for X, Z, sx, sz in ((0, 4.05, 15.4, .3), (0, -4.05, 15.4, .3), (7.55, 0, .3, 7.8), (-7.55, 0, .3, 7.8))]
    [W.box((-3.6 + q * 2.6, 0, 4.05), (.35, 3.6, .3), YEL) for q in (-1, 1)]; W.box((-3.6, 3.4, 4.05), (5.6, .35, .34), YEL)
    door(1.2, 0, 4., 0, M('planks', '#c95a40', 1.4)); window(4.4, 1., 4., 0, 2.2, 1.5, True, True, None); awning(4.4, 3.2, 4., 0, 3.4, 1.5, '#e2a33a'); W.box((-.4, 5.3, 3.9), (6.5, 1.7, .22), NAVY, bevel=.05); text('HOB FIXES IT', (0, 5.88, 4.02), .72, M('plain', '#ffe6a8', 2, .55)); [W.beam((q, 4.8, 3.2), (q, 5.9, 3.8), .08, .08, IRON) for q in (-3.6, 3.6)]
    W.dome((4.6, 4.8, -1.2), 1.9, 1.5, TILET, 24, 7); W.lathe((4.6, 6.3, -1.2), [(.2, 0), (.14, .3), (.05, 1.4), (.16, 1.5), (0, 1.75)], BRASS, 10); chimney(-6.2, 4.8, -2.4, 1.5)
    for X, L in ((-7.2, 4.2), (6.9, 5.4)): W.pipe([(X, 0, 4.12), (X, 3., 4.12), (X, 3.4, 4.2), (X, 4.6, 4.2)], .1, BRASS, 8, solid=False)
# the van that will not start stands in the yard: a model, placed by the game
E_('van', -72.5, Y, 43.5, 200); E_('start', -81.5, Y, 38.5, 180); E_('check', -81.5, Y, 38.5, 180, id='yard', r=4)
for x, z in ((-93, 49), (-93.6, 47.6), (-92, 49.6), (-67.5, 28)): barrel(x, Y, z, r.choice([WOOD, M('panel', '#4c8fb0', 2), M('panel', '#d94a35', 2)]))
planter(-73.6, Y, 41.2 + 8.6); planter(-86.8, Y, 40.9, 1.1); planter(-69, Y, 49.6, 1.4, True); lamp(-83.2, Y, 27.2, 180); lamp(-72.8, Y, 27.2, 180); lamp(-94, Y, 38, 90)
W.show = False
W.box((-92.6, Y, 33.5), (2.6, .85, 5.2), WOODD, top=WOOD); W.box((-92.6, Y + .85, 32), (1.2, .5, .9), REDP); W.cyl((-92.8, Y + .85, 34.5), .35, .16, STEEL, 16); W.box((-88.4, Y, 29), (3.2, 1.3, 1.6), STOWE, bevel=.08); W.box((-86.0, Y, 29.3), (1.2, .7, 1.2), WOOD, bevel=.04)
W.show = True
W.show = False
for i, (x, z, h) in enumerate(((-93.9, 29.4, 1.2), (-92.6, 28.2, .8), (-91.2, 27.6, .5))): W.lathe((x, Y, z), [(.55, 0), (.62, .1), (.62, h - .1), (.55, h), (.36, h), (.34, h - .1), (.34, 0)], M('plain', '#2c2c30'), 18)
W.show = True
crates(-88, Y, 35.8, 20, (3, 2, 1), 'wwwwww'); crates(-70.5, Y, 33.4, -30, (3, 1), 'wwww'); crates(-72.6, Y, 27.6, 5, (2, 1), 'wmw'); crates(-93, Y, 43.6, 90, (3, 2), 'wwsww')
None       # stands in the gateway: the first thing to climb
E_('lost', -84.3, Y + 5.3, 47.4, id='teapot'); E_('say', -78, Y, 27.5, id='gate', r=6)

# ================================================================ B the lane, with a stack of Stowe's things across it, and the roofs
LANE = [(23.4, 8.), (12, 8.), (2, 9.2), (-10, 10.2), (-31, 11.)]
W.slab([(-83, 26), (-67.4, 26), (-67.4, 13), (-83, 13)], 3, 8., SETTS); W.slab([(-83, 11), (-67.4, 11), (-67.4, 1), (-83, 1)], 3, 9.2, SETTS); W.slab([(-83, -1), (-67.4, -1), (-67.4, -22), (-83, -22)], 3, 10.2, SETTS); W.slab([(-83, -23.6), (-67.4, -23.6), (-67.4, -34), (-83, -34)], 3, 11., SETTS)
for z, y0, y1 in ((13.2, 8., 9.2), (1.2, 9.2, 10.2), (-21.8, 10.2, 11.)): steps(-75.2, y0, z, 180, 15.6, y1 - y0, 5)
for x in (-82.4, -68.): [W.box((x, y - .3, (z0 + z1) / 2), (1.1, .46, abs(z0 - z1)), CONC, bevel=.06) for z0, z1, y in ((26, 13.4, 8.), (11, 1.4, 9.2), (-1, -21.8, 10.2), (-23.8, -34, 11.))]
# the pavement goes on to the walls of the houses, so that no ditch is left between them
def apron(x0, x1, z0, z1, y, show=.03):
    """ground up to y, seen a little lower where another floor lies on it"""
    c, w = ((x0 + x1) / 2, y - 1.6, (z0 + z1) / 2), (x1 - x0, 1.6, z1 - z0)
    with W.set(show=False): W.box(c, w, CONC, bevel=0)
    with W.set(solid=False, show=True): W.box(c, (w[0], w[1] - show, w[2]), CONC, bevel=0, skip='y')
for z0, z1, y in ((13.4, 26, 8.), (1.4, 13.4, 9.2), (-21.8, 1.4, 10.2), (-32.9, -21.8, 11.)): apron(-84.4, -82.9, z0, z1, y + .16, 0); apron(-67.5, -66., z0, z1, y + .16, 0)
house(-62.9, 9.2, 8.8, -90, 9.4, 8, 5., ROSE, 'barrel', TILEN, 'shop', 3, back=True)
# the house to climb: cart, awning, balcony, roof
house(-87.4, 9.2, 5.8, 90, 11, 8.2, 5.2, CORAL, 'flat', None, 'door', 4)
W.box((-81.2, 9.2, 8.6), (1.6, 1.15, 2.4), WOODT, bevel=.06); [W.lathe((-81.2 + q * .86, 9.2 + .5, 8.6), [(0, -.06), (.48, -.06), (.52, 0), (.48, .06), (0, .06)], WOODD, 16, R=rot(0, 0, 90)) for q in (-1, 1)]
W.box((-82.4, 11.9, 3.4), (2.2, .22, 5.2), CONC, bevel=.05); [W.beam((-83.2, 11.0, z), (-81.8, 11.9, z), .16, .16, NAVY) for z in (1.4, 5.4)]; crates(-82.4, 12.12, 1.9, 0, (1,), 's')
house(-87.2, 10.2, -7.4, 90, 9.4, 8, 5.4, CREAM, 'flat', None, 'door', 5); house(-87.4, 10.2, -20.6, 90, 9.6, 8.4, 6.2, SKYB, 'flat', None, 'shop', 6)
house(-63.1, 10.2, -5.6, -90, 11.4, 8.2, 7.4, WHITE, 'dome', TILE, 'shop', 7, back=True); house(-63.3, 10.2, -19.6, -90, 10.6, 8.2, 5.6, BUTTER, 'hip', TILEN, 'door', 8, back=True)
# across the lane
q_ = np.random.RandomState(5)
for i in range(6):
    for k in range(4): container(-81.6 + i * 2.62 + q_.uniform(-.06, .06), 10.2 + k * 2.5, -7.6 + q_.uniform(-.5, .5), 90 + q_.uniform(-2.5, 2.5), ['#3b6fd6', '#d94a35', '#3b6fd6', '#f2b233', '#3b6fd6', '#3f8f94'][q_.randint(6)], 6., 2.5, k == 1 and i % 2 == 0)
# on the roofs: tanks, washing, a plank
for x, y, z in ((-89.4, 14.5, 3.4), (-89.6, 15.7, -10)): W.cyl((x, y - .12, z), .8, 1.7, M('panel', '#6fb0a8', 2.), 18); W.dome((x, y + 1.58, z), .8, .35, BRASS, 18, 4); [W.beam((x + q, y - .1, z), (x + q, y + .3, z), .1, .1, IRON) for q in (-.6, .6)]
W.box((-87.4, 14.3, -1.2), (1.5, .12, 4.4), WOOD, R=rot(-14, 0, 0), bevel=.02) if False else None
for z0, z1, y, x in ((1.6, 9.8, 16.4, -90.6), (-24, -17.4, 18.6, -90.8)):
    for z in (z0, z1): W.cyl((x, y - 2.4, z), .06, 2.5, WOODD, 8, solid=False)
    W.pipe([(x, y - .02 - .5 * math.sin(math.pi * t), z0 + (z1 - z0) * t) for t in np.linspace(0, 1, 9)], .015, IRON, 4, solid=False)
    with W.set(flex=.45, solid=False):
        for i, t in enumerate(np.linspace(.12, .82, 5)): z = z0 + (z1 - z0) * t; yy = y - .05 - .5 * math.sin(math.pi * (t + .06)); c = CLOTH(['#f6f1e6', '#e5533d', '#5aa7c8', '#f4cd7c', '#f6f1e6'][i]); a, b = (x, yy - 1.1, z), (x, yy - 1.1, z + 1.); W.quad(a, b, (x, yy, z + 1.), (x, yy, z), c)
E_('check', -98.6, 17., 19.5, 180, id='roofs', r=5); crates(-85, 14.4, 9.2, 0, (2,), 'aw'); foe('packer', -87, 15.6, -6, 0, 'roof'); foe('packer', -85.4, 15.6, -9, 0, 'roof'); foe('packer', -88.4, 15.6, -9, 0, 'roof'); foe('mover', -87.4, 16.4, -20, 0, 'roof'); foe('mover', -86, 16.4, -23, 0, 'roof')
for t_, x_, z_ in (('packer', -100, 6), ('packer', -102.6, 4), ('packer', -98.4, 3), ('mover', -101, -5), ('packer', -99, -8), ('packer', -103.4, -9.6), ('lifter', -101, -17), ('packer', -98.6, 38), ('packer', -102.6, 40), ('mover', -100.6, 43)): foe(t_, x_, 17.05, z_, 0, 'street')
crates(-97.2, 17.05, 11.6, 90, (3, 1), 'wawm'); crates(-105.2, 17.05, -3.4, 90, (2, 1), 'wws'); crates(-97.2, 17.05, -10.6, 90, (3, 2), 'wbwww'); crates(-105., 17.05, -22.6, 90, (3, 2, 1), 'wwswwa'); crates(-97.4, 17.05, -27.6, 0, (2, 1), 'wma'); crates(-105., 17.05, 36, 90, (2, 1), 'wsw'); crates(-97.2, 17.05, 50.6, 90, (3, 2, 1), 'wwmssa')
foe('packer', -79, 8., 17, 0, 'lane'); foe('packer', -76.4, 8., 15, 0, 'lane'); foe('packer', -77.6, 9.2, 6, 0, 'lane'); foe('packer', -79.6, 9.2, 4.6, 0, 'lane'); foe('packer', -75.6, 9.2, 4.6, 0, 'lane'); foe('mover', -77.8, 10.2, -2.6, 0, 'lane')
crates(-69.2, 8., 21.6, 80, (2, 1), 'wwa'); crates(-69.2, 9.2, 9.4, 90, (3, 2), 'wbwww'); crates(-81.3, 8., 15.4, 90, (2,), 'ww'); crates(-69.4, 10.2, -2.6, 90, (2, 1), 'was'); crates(-90, 16.42, -23.8, 0, (2, 1), 'wws')
E_('pickup', -78, 8.05, 18.5, what='tacker'); E_('say', -78, 8, 21, id='lane', r=6); E_('say', -78, 9.4, 1.5, id='block', r=6)
lamp(-82.3, 8., 24, 90); lamp(-68.7, 9.2, 3, -90); lamp(-82.3, 10.2, -14, 90); lamp(-68.7, 11., -26, -90); planter(-68.8, 8.1, 14.6); planter(-82, 10.3, -18); planter(-68.8, 10.3, -13, 1.2, True); W.box((-76, 10.2, -15), (1.8, .5, .7), WOOD); W.box((-80, 10.2, -16.4), (2.4, 1.5, 1.5), REDP, bevel=.2)
E_('lost', -91, 16.45, -18.2, id='kite'); E_('lost', -66, 17.95, -3, id='cat')

# ================================================================ C the market
Y = 11.
W.show = False      # from here to market.py: what is solid, not what is seen
W.slab([(-94, -34), (-54, -34), (-54, -72), (-94, -72)], 3, Y, PAVE, M('rock', '#cdb9a2', 4.))
for q in ((-95.2, -94, -73.2, -32.9), (-54, -52.55, -73.2, -32.9), (-94, -54, -73.2, -72), (-94, -83, -34, -32.9), (-73, -54, -34, -32.9)): apron(*q, Y)
W.lathe((-74, Y, -53), [(0, 0), (4.6, 0), (4.6, .22), (4.2, .24), (4.2, .6), (4.35, .62), (4.35, .8), (3.75, .8), (3.75, .4), (0, .4)], CONC, 32); W.lathe((-74, Y + .4, -53), [(.9, 0), (.7, .5), (.42, .9), (.4, 1.6), (1.6, 2.0), (1.7, 2.2), (1.5, 2.2), (.3, 1.95), (.28, 2.8), (.8, 3.05), (.85, 3.2), (.2, 3.2), (.16, 3.5), (0, 3.5)], CONC, 24)
W.lathe((-74, Y + .62, -53), [(3.75, 0), (0, .001)], M('plain', '#5fd0dc', 3), 28, solid=False)
with W.at(-74, Y + 3.9, -53): W.blob((0, .3, 0), (.32, .3, .75), BRASS, 3, .05, 1, 14); W.pipe([(0, .3, -.7), (0, .7, -1.), (0, 1.1, -.8)], [.1, .08, .02], BRASS, 6); W.blob((0, .5, .7), (.26, .22, .28), BRASS, 2, .05, 1, 12)
W.show = True
ring = [(-98.4, -40, 90, 9.4, CORAL, 'shop', 'dome'), (-98.6, -50.6, 90, 10, CREAM, 'door', 'hip'), (-98.4, -62.2, 90, 10.4, SKYB, 'shop', 'barrel'), (-89, -76.6, 0, 9.6, BUTTER, 'shop', 'hip'), (-77.6, -76.8, 0, 11, WHITE, 'door', 'dome'), (-65.6, -76.6, 0, 11, CORAL, 'shop', 'barrel'), (-49.6, -39.6, -90, 9.4, MINT, 'shop', 'hip')]
for i, (x, z, a, w, c, f, ro) in enumerate(ring): house(x, Y, z, a, w, 8, [6.2, 7.4, 5.8, 6.4, 8.6, 6., 6.6][i], c, ro, None, f, 20 + i)
house(-90.4, Y, -31.2, 180, 6.6, 6.4, 5., ROSE, 'dome', TILET, 'door', 31); house(-62.6, Y, -30.2, 180, 13, 7.4, 6.8, SKYB, 'hip', TILE, 'shop', 32, back=True)
def stall(x, z, a, c, goods):
    with W.at(x, Y, z, a):
        W.box((0, 0, 0), (3.2, .95, 1.3), WOODD, top=WOOD); [W.cyl((X, 0, Z), .05, 2.7, WOODD, 6) for X in (-1.5, 1.5) for Z in (-.8, .8)]; awning(0, 2.95, -1., 0, 3.6, 2.3, c, .5); q = np.random.RandomState(int(x * x) % 99)
        for i in range(3):
            W.box((-1.05 + i * 1.05, .95, .1), (.9, .22, .9), WOOD, bevel=.02, skip='Y'); [W.blob((-1.05 + i * 1.05 + q.uniform(-.3, .3), 1.12 + q.uniform(0, .08), .1 + q.uniform(-.3, .3)), .13, M('plain', goods[i % len(goods)]), k, .08, 1, 6, solid=False) for k in range(9)]
stall = redo(stall, stall2)
stall(-88.6, -46, 90, '#e5533d', ['#f29a3a', '#e5533d', '#7fc04f']); stall(-88.4, -58, 90, '#3f8f94', ['#f4d34a', '#c9502f', '#ff8fa0']); stall(-82.6, -68, 0, '#e2a33a', ['#7fc04f', '#f29a3a']); stall(-61, -38.6, 200, '#3f5f8f', ['#e8e0cf', '#5fb0c8'])
for x, z, a in ((-91.6, -37, 135), (-56.6, -37, -135), (-91.6, -69.4, 45), (-66, -69.8, 0), (-80, -36, 180), (-57, -66, -60)): lamp(x, Y, z, a, 4.)
for x, z in ((-92.4, -52), (-71, -70.6), (-55.4, -47), (-86.6, -36)): planter(x, Y, z, 1.25, True)
palm(-82, Y, -44.5, 6.4, .1, 2); palm(-66, Y, -62.5, 7., .12, 3); palm(-64.4, Y, -44.2, 5.6, .15, 4)
W.show = False
[W.box((x, Y - .05, z), (2., .35, 2.), CONC) for x, z in ((-82, -44.5), (-66, -62.5), (-64.4, -44.2))]
W.box((-70, Y, -40.2), (2.4, .5, .8), WOOD); W.box((-79.6, Y, -61.6), (2.4, .5, .8), WOOD, a=30); container(-86.5, Y, -51.8, 78, '#3b6fd6', 6, 2.5, True) if False else None
W.show = True
E_('vendor', -57.2, Y, -43, -60, id='market'); E_('check', -62, Y, -46, 180, id='market', r=7); E_('zone', -74, Y, -52, id='market', size=[19, 8, 18], door='shutter', music='fight')
for w_, L in enumerate(([('packer', -80, -60), ('packer', -76, -62), ('packer', -72, -62), ('packer', -68, -60), ('mover', -74, -66)], [('mover', -86, -64), ('mover', -62, -66), ('mover', -88, -48), ('packer', -60, -58), ('packer', -60, -54), ('packer', -88, -54)], [('lifter', -74, -67), ('packer', -64, -52), ('packer', -84, -52), ('packer', -66, -48), ('drone', -70, -60), ('drone', -80, -58)])): [foe(t, x, Y, z, 0, 'market', w_) for t, x, z in L]
crates(-91.4, Y, -43, 90, (3, 2, 1), 'wwbwww'); crates(-68.6, Y, -70.4, 0, (4, 3, 1), 'wmwwwasw'); crates(-56, Y, -52.4, 90, (2, 1), 'sas'); crates(-90, Y, -66, 60, (3, 1), 'wwaw'); crates(-78, Y, -35.6, 0, (3,), 'wsw')
E_('say', -77, Y, -36.5, id='market', r=6); E_('lost', -74, Y + 4.05, -51.6, id='trumpet')
# the way up to the cable car, behind a shutter
W.show = False
for z in (-52.6, -63.4): W.box((-53.6, Y, z), (1.6, 5.4, 1.6), plaster(CREAM), bevel=.12); W.box((-53.6, Y + 5.4, z), (2., .3, 2.), CONC); W.dome((-53.6, Y + 5.7, z), .7, .6, TILET, 16, 5)
W.box((-53.6, Y + 4.5, -58), (1.1, 1.1, 9.4), plaster(CREAM), bevel=.1); W.box((-54.25, Y + 4.55, -58), (.14, .95, 6.4), NAVY); text('CABLE CAR', (-54.33, Y + 5.02, -58), .56, M('plain', '#ffe6a8', 2, .6), -90)
E_('door', -53.6, Y, -58, 90, id='shutter', w=9.2, h=4.5); E_('valve', -56.2, Y, -65.6, 60, id='shutter', opens='shutter')
W.show = True
steps(-52.6, Y, -58, 90, 9, 4., 11, .46)
W.show = False
W.slab([(-47.7, -49), (-35, -49), (-35, -68), (-47.7, -68)], 4, 15., PAVE, M('rock', '#cdb9a2', 4.))
W.show = True
with W.set(show=False): W.box((-50.4, Y - 3, -52.9), (5.6, 5.4, 1.), plaster(CREAM), bevel=.1); W.box((-50.4, Y - 3, -63.1), (5.6, 5.4, 1.), plaster(CREAM), bevel=.1)
with W.set(solid=False): exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'market.py')).read(), 'market.py', 'exec'))
# the station: a roof on four posts, the big wheel, the cable
W.show = False
for x, z in ((-45.6, -65), (-38.4, -65), (-45.6, -59.5), (-38.4, -59.5)): W.lathe((x, 15, z), [(.34, 0), (.34, .3), (.2, .5), (.18, 4.6), (.4, 5.)], NAVY, 14)
with W.at(-42, 20, -62.2): R = 4.4; [W.dome((0, 0, 0), 4.9, 1.7, TILE, 32, 7, .25), W.lathe((0, 1.65, 0), [(.5, 0), (.5, .3), (.14, .5), (.07, 1.8), (.24, 1.95), (0, 2.3)], BRASS, 14), W.lathe((0, -.02, 0), [(0, 0), (5.1, 0)], WOOD, 32, smooth=False)]
W.lathe((-42, 18.6, -62.2), [(0, -.1), (1.9, -.1), (2.1, 0), (1.9, .1), (0, .1)], YEL, 28); W.cyl((-42, 18.6, -62.2), .3, 1.5, IRON, 12)
W.show = True
E_('check', -43, 15, -56, 90, id='cable', r=5); crates(-46.4, 15, -51.4, 0, (2, 1), 'saa'); lamp(-36.4, 15, -50.4, -90); rail([(-47.4, -49.3), (-35.3, -49.3), (-35.3, -56.4)], 15.); rail([(-35.3, -63.6), (-35.3, -67.7), (-47.4, -67.7)], 15.); E_('say', -42, 15, -57, id='cable', r=5); planter(-46.6, 15, -66.6, 1.1)
RAIL = [(-37, 16.1, -60), (-30, 16.6, -58), (-16, 17.8, -50), (2, 15.6, -40), (18, 12.4, -36), (34, 9.2, -40), (46, 6.4, -50), (54, 4.2, -56)]
RAIL2 = [(-14, 19.6, -45), (0, 17.2, -35), (16, 14., -31), (30, 11.2, -34.5), (40, 9.2, -41)]
E_('rail', pts=[list(p) for p in RAIL], id='cable'); E_('rail', pts=[list(p) for p in RAIL2], id='cable2')
def pylon(x, z, h):
    g = -5; [W.beam((x + a * 1.7, g, z + b * 1.7), (x + a * .5, h, z + b * .5), .28, .28, REDP) for a in (-1, 1) for b in (-1, 1)]
    for i in range(5): t0, t1 = i / 5, (i + 1) / 5; s0, s1 = 1.7 - 1.2 * t0, 1.7 - 1.2 * t1; y0, y1 = g + (h - g) * t0, g + (h - g) * t1; [W.beam((x - s0, y0, z + q * s0), (x + s1, y1, z + q * s1), .12, .12, WHITEP, solid=False) for q in (-1, 1)]; [W.beam((x + q * s0, y0, z - s0), (x + q * s1, y1, z + s1), .12, .12, WHITEP, solid=False) for q in (-1, 1)]
    W.box((x, h, z), (2.6, .4, 1.4), YEL)
WHITEP = M('panel', '#f4efe4', 2.4)
W.show = False
pylon(-7.5, -48.5, 14.6); pylon(26, -31.2, 7.4)
W.show = True
# what he slides along: a worn steel tube, a thinner one below it, ties between, held up by the pylons
def through(pts, k=12):
    """the same curve as the game's rails: centripetal Catmull-Rom"""
    p = [np.array(q, float) for q in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; o = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t0 = 0.; t1 = t0 + np.linalg.norm(b - a) ** .5; t2 = t1 + np.linalg.norm(c - b) ** .5; t3 = t2 + np.linalg.norm(d - c) ** .5
        for t in np.linspace(t1, t2, k, endpoint=False): A1 = (t1 - t) / (t1 - t0) * a + (t - t0) / (t1 - t0) * b; A2 = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; A3 = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d; B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; o.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
    return np.array(o + [p[-2]])
RAILM = M('panel', '#ffc93f', 1.)
def track(pts, posts, r=.13):
    c = through(pts); W.pipe(c - np.array([0, r, 0]), r, RAILM, 10, solid=False); W.pipe(c - np.array([0, .78, 0]), .07, REDP, 8, solid=False)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
    for i, t in enumerate(np.arange(.6, s[-1] - .3, 1.3)):
        a, b = [np.array([np.interp(t + e, s, c[:, k]) for k in range(3)]) for e in (0, 1.3)]; W.beam(tuple(a - [0, .22, 0]), tuple(a - [0, .8, 0]), .09, .09, REDP, solid=False)
        if t + 1.3 < s[-1]: W.beam(tuple(a - [0, .76, 0]), tuple(b - [0, .24, 0]), .05, .05, REDP, solid=False)
        if i % 4 == 0: W.cyl(tuple(a - [0, .30, 0]), .19, .16, IRON, 10, solid=False)
    for (x, y, z) in posts: p = c[np.argmin(np.linalg.norm(c[:, [0, 2]] - [x, z], axis=1))]; W.beam((x, y, z), (p[0], p[1] - .74, p[2]), .3, .3, YEL, solid=False)
track(RAIL, [(-36.6, 15, -60), (-7.9, 14.9, -48.3), (26, 7.7, -31.9), (53.6, 3, -56)]); track(RAIL2, [(-7.1, 14.9, -48.3), (26, 7.7, -31.0)], .11)

# ================================================================ D the harbour
Y = 3.
CONCQ = M('concrete', '#d5cfc4', 4.)
def pier(x0, x1, z0, z1, y=Y):
    W.slab([(x0, z1), (x1, z1), (x1, z0), (x0, z0)], y - 1.3, y, CONCQ, CONCD, bottom=True)
    for x in np.arange(x0 + 1.4, x1, 5): [W.cyl((x, -6, z), .55, y + 5, CONCD, 12, cap=False) for z in (z0 + 1.2, z1 - 1.2)]
    for x0_, z0_, x1_, z1_ in ((x0, z0, x1, z0), (x0, z1, x1, z1), (x0, z0, x0, z1), (x1, z0, x1, z1)): L = math.hypot(x1_ - x0_, z1_ - z0_); W.beam((x0_, y + .06, z0_), (x1_, y + .06, z1_), .42, .16, M('panel', '#f2b233', 1.4), bevel=.03)
W.show = False
pier(50, 80, -76, -36); pier(52, 86, -20.25, 5)
W.show = True
W.slab([(44, -70), (120, -70), (120, -104), (44, -104)], -2, Y, CONCQ, CONCD)
# pier one
E_('check', 55.5, Y, -56, 90, id='pier1', r=5); E_('zone', 66, Y, -56, id='pier1', size=[13, 9, 19], music='fight'); E_('say', 57, Y, -56, id='pier1', r=5)
for t, x, z, w_ in (('mover', 70, -64, 0), ('mover', 73, -50, 0), ('packer', 66, -60, 0), ('packer', 67, -52, 0), ('packer', 70, -56, 0), ('drone', 68, -56, 1), ('drone', 72, -62, 1), ('drone', 72, -48, 1), ('lifter', 75, -57, 1), ('mover', 74, -62, 2), ('mover', 74, -50, 2), ('mover', 76, -56, 2), ('packer', 68, -64, 2), ('packer', 70, -48, 2), ('packer', 66, -56, 2), ('packer', 71, -58, 2), ('packer', 71, -53, 2)): foe(t, x, Y, z, -90, 'pier1', w_)
container(61, Y, -72.6, 0, '#3b6fd6', 6, 2.5, True); container(61.6, Y + 2.5, -72.6, 3, '#f2b233'); container(68, Y, -72.4, 0, '#d94a35'); container(77.4, Y, -66, 90, '#4f9f94'); container(77.4, Y, -59.6, 90, '#3b6fd6', logo=True); container(77.4, Y + 2.5, -62.8, 90, '#ef8a3a'); container(56, Y, -44, 90, '#4f9f94'); container(53, Y, -41.6, 90, '#d94a35')
for x, z in ((51.2, -64), (51.2, -50), (62, -37), (78.6, -44), (52.6, -37)): bollard(x, Y, z)
crates(64.6, Y, -46.6, 40, (3, 2, 1), 'wwbwaw'); crates(57.4, Y, -69.4, 0, (2, 2), 'wmsa'); crates(72.6, Y, -70, 90, (3,), 'waw'); crates(66.4, Y + 5.02 - 2.5, -72.2, 0, (1,), 'w') if False else None; E_('lost', 63.2, Y + 5.02, -72.6, id='globe')
lamp(51, Y, -57, 90, 4.6); lamp(79, Y, -52, -90, 4.6)
W.show = False
W.box((74, Y, -41.6), (3.4, 2.7, 2.6), plaster(WHITE), bevel=.1); W.box((74, Y + 2.7, -41.6), (4, .2, 3.2), REDP); window(74, Y + 1.1, -40.3, 0, 1.6, 1., True); window(72.3, Y + 1.1, -41.6, -90, 1.2, 1., True)
W.show = True
barrel(71.6, Y, -39.4); barrel(70.8, Y, -39, M('panel', '#d94a35', 2))
# the gap, with a hook over it
def gantry(x, z, a, h=15., reach=17., wet=False):
    with W.at(x, Y, z, a):
        [W.beam((X, -8 if wet else 0, Z), (X * .8, h, Z), .75, .75, ORG) for X in (-4.4, 4.4) for Z in (-3, 3)]; [W.box((X, 0, 0), (1.3, .9, 8.4), IRON, bevel=.1) for X in (-4.4, 4.4) if not wet]; [W.beam((-3.9, h * .68, Z), (3.9, h * .68, Z), .5, .5, ORG) for Z in (-3, 3)]; [W.beam((-4.2, h * .1, Z), (3.8, h * .68, Z), .2, .2, WHITEP, solid=False) for Z in (-3, 3)]
        for Z in (-3, 3): W.beam((-3.6, h, Z), (-3.6, h, Z + .01), .1, .1, ORG)
        W.box((0, h, 2), (2.6, 1.5, 2 * 9.), ORG, bevel=.08); W.box((0, h + .2, 9 + reach / 2), (2.2, 1.2, reach), YEL, bevel=.08); W.box((0, h + 1.5, -4), (3.6, 2.6, 4.4), NAVY, bevel=.15); W.box((-2.6, h - 2.4, 3.4), (1.9, 2.2, 2.2), WHITEP, bevel=.15); W.quad((-3.4, h - 1.8, 4.52), (-1.8, h - 1.8, 4.52), (-1.8, h - .5, 4.52), (-3.4, h - .5, 4.52), GLASS, solid=False); W.beam((0, h + 1.4, 0), (0, h + 6.4, 0), .5, .5, ORG); [W.pipe([(0, h + 6.2, 0), (0, h + 1.3, Z)], .06, IRON, 5, solid=False) for Z in (9 + reach * .85, -5)]; text('STOWE', (1.32, h + .75, 2), 1., M('plain', '#ffffff'), 90)
W.show = False
gantry(63, -50.6 + 7.4, 0, 14., 14.)
W.show = True
E_('hook', 63, 14.6, -29.6, id='gap', len=6.2)
E_('say', 63, Y, -38.4, id='gap', r=4)
# pier two: containers to climb, loads that travel
E_('check', 63, Y, -15.6, 0, id='pier2', r=7); E_('vendor', 57.4, Y, -15.6, 30, id='pier')
W.show = False       # as one smooth wall, so that no kerb or gap gives him a hold
for a_, b_, h_ in (((51.72, -20.52), (86.28, -18.06), 8.02), ((51.72, -18.06), (54.2, -12.02), 8.02), ((83.8, -18.06), (86.28, -12.02), 8.02)): W.box(((a_[0] + b_[0]) / 2, -1, (a_[1] + b_[1]) / 2), (b_[0] - a_[0], h_ + 1, b_[1] - a_[1]), CONCQ, bevel=0)
for x_ in (52.96, 85.04): W.box((x_, -1, -9.), (2.48, 6.52, 6.1), CONCQ, bevel=0)
W.show = True
# a wall two containers high round the side towards the gap: only who swings gets onto it
WALL2 = [(54.85 + i * 5.66, -19.28, 0, c, y, l) for y, C_ in ((0, (('#3b6fd6', 0), ('#d94a35', 0), ('#f2b233', 0), ('#4f9f94', 0), ('#3b6fd6', 1), ('#d94a35', 0))), (2.5, (('#d94a35', 0), ('#4f9f94', 0), ('#3b6fd6', 1), ('#d94a35', 0), ('#ef8a3a', 0), ('#4f9f94', 0)))) for i, (c, l) in enumerate(C_)]
for x, z, a, c, y, l in WALL2: container(x, Y + y, z, a, c, 5.64, logo=bool(l))
for x, z, a, c, y, l in ((52.97, -15.02, 90, '#ef8a3a', 0, 0), (52.97, -15.02, 90, '#f2b233', 2.5, 0), (52.97, -8.98, 90, '#d94a35', 0, 0), (52.97, -2.94, 90, '#3b6fd6', 0, 1), (52.97, -5.6, 88, '#f2b233', 2.5, 0), (85.03, -15.02, 90, '#d94a35', 0, 0), (85.03, -15.02, 90, '#4f9f94', 2.5, 0), (85.03, -8.98, 90, '#3b6fd6', 0, 1)): container(x, Y + y, z, a, c, logo=bool(l))
E_('zone', 68, Y, -7, id='pier2', size=[14, 9, 13], door='bar2', music='fight')
for t, x, z, w_ in (('mover', 72, -4, 0), ('mover', 64, 0, 0), ('drone', 70, -8, 0), ('drone', 62, -6, 0), ('packer', 68, -2, 0), ('packer', 70, 0, 0), ('packer', 66, 0, 0), ('lifter', 72, -2, 1), ('mover', 78, -4, 1), ('mover', 60, -2, 1), ('drone', 68, 0, 1), ('packer', 64, -12, 1), ('packer', 74, -10, 1), ('lifter', 76, 0, 2), ('lifter', 62, 0, 2), ('drone', 66, -4, 2), ('drone', 72, -4, 2), ('drone', 69, -10, 2)): foe(t, x, Y, z, 180, 'pier2', w_)
crates(60, Y, 2.6, 0, (3, 1), 'wbww'); crates(80, Y, 2.2, 0, (3, 2, 1), 'wwwasw'); crates(66, Y, -15.4, 30, (2,), 'sa'); crates(79.6, Y + 2.52, -8, 90, (2,), 'ww') if False else None; E_('lost', 76.6, Y + 5.02, -19.28, id='tuba')
W.show = False
gantry(78, -30.5, 0, 16., 15., True)
W.show = True
lamp(85, Y, 0, -90, 4.6); lamp(55.2, Y, -13, 90, 4.6); [bollard(x, Y, 3.4) for x in (56, 64, 84)]
E_('door', 74, Y, 4.6, 0, id='bar2', w=8, h=3.2)
# the causeway: broken in two places, floats go up and down in the gaps
Z = 5.
W.show = False
W.slab([(70, 12), (78, 12), (78, 5), (70, 5)], 1.6, Y, CONCQ, CONCD, bottom=True); [W.cyl((x, -6, 10), .6, 8, CONCD, 12, cap=False) for x in (71.4, 76.6)]
W.show = True
W.show = False
W.slab([(71, 24.6), (77.4, 25.2), (77.6, 20.4), (70.6, 19.6)], 1.6, 3.6, CONCQ, CONCD, bottom=True); [W.cyl((x, -6, 22.4), .6, 8, CONCD, 12, cap=False) for x in (72.4, 76.)]
W.show = True
E_('lift', 74, 3., 15.8, id='f1', size=[3.4, .5, 2.6], to=[0, 0, 0], bob=.35, sway=[2.6, 0, 0], T=6.); E_('lift', 74, 3.4, 28.8, id='f2', size=[3.2, .5, 2.6], to=[0, 2.6, 0], bob=0, sway=[0, 0, 0], T=5.)
foe('drone', 74, 3.5, 22, 180, 'cause'); foe('drone', 70, 3.5, 24, 180, 'cause'); crates(76.2, 3.6, 22.4, 0, (1,), 'a'); rail([(70.2, 5), (70.2, 11.8)], Y); rail([(77.8, 5), (77.8, 11.8)], Y); E_('say', 74, Y, 8, id='cause', r=4)

# ================================================================ E the lighthouse
Y = 6.2; cx, cz = 78, 52
W.lathe((cx, 0, cz), [(19.6, 2.), (19.2, Y - .4), (19.2, Y), (0, Y)], PAVE, 48, smooth=False) if False else None
W.show = False
pts = [(cx + math.cos(t) * 19.2, cz + math.sin(t) * 19.2) for t in np.linspace(0, 2 * math.pi, 49)[:-1]]; W.slab(pts[::-1], 1., Y, PAVE, M('rock', '#cdb9a2', 4.))
W.slab([(70.6, 36.6), (77.6, 36.6), (77.2, 31.4), (71, 31.4)], 2, Y, PAVE, M('rock', '#cdb9a2', 4.))
for k in range(40):
    t0, t1 = k / 40 * 2 * math.pi, (k + 1) / 40 * 2 * math.pi; tm = (t0 + t1) / 2; X, Zz = cx + math.cos(tm) * 18.8, cz + math.sin(tm) * 18.8
    if abs(math.atan2(math.sin(tm + math.radians(104)), math.cos(tm + math.radians(104)))) < .24: continue
    W.beam((cx + math.cos(t0) * 18.8, Y + .45, cz + math.sin(t0) * 18.8), (cx + math.cos(t1) * 18.8, Y + .45, cz + math.sin(t1) * 18.8), .55, .9, plaster(CREAM), bevel=.1)
    if k % 4 == 0: W.box((X, Y, Zz), (.95, 1.35, .95), plaster(WHITE), bevel=.1, a=-math.degrees(tm)); W.dome((X, Y + 1.35, Zz), .42, .4, BRASS, 14, 5)
LX, LZ = 78, 63.5; W.group = 'tower'  # one piece, so that it can go
W.lathe((LX, Y - 1, LZ), [(5.4, 0), (5.4, 1.6), (5., 1.9), (4.4, 1.9), (4.35, 3.)], CONC, 36)
for i in range(6): y0, y1 = 2 + i * 4.2, 2 + (i + 1) * 4.2; rad = lambda y: 4.2 - y * .068; W.lathe((LX, Y, LZ), [(rad(y0), y0), (rad(y1), y1)], plaster('#e5533d' if i % 2 else WHITE), 36)
T = Y + 27.2; W.lathe((LX, T, LZ), [(2.35, 0), (2.9, .5), (3.6, .7), (3.6, 1.), (2.1, 1.)], CONC, 36); W.lathe((LX, T + 1, LZ), [(1.75, 0), (1.75, .5)], NAVY, 24); W.lathe((LX, T + 1.5, LZ), [(1.65, 0), (1.65, 2.3)], M('plain', '#ffe9a8', 2, .75), 24, solid=False); [W.beam((LX + math.cos(t) * 1.72, T + 1.4, LZ + math.sin(t) * 1.72), (LX + math.cos(t) * 1.72, T + 3.9, LZ + math.sin(t) * 1.72), .12, .12, NAVY) for t in np.linspace(0, 6.283, 9)[:-1]]; W.lathe((LX, T + 3.8, LZ), [(2.1, 0), (2.1, .15), (1.5, .7), (.5, 1.5), (.2, 1.7), (.12, 2.6), (.25, 2.7), (0, 3.1)], TILET, 24)
for k in range(16): t = k / 16 * 6.283; W.cyl((LX + math.cos(t) * 3.4, T + 1, LZ + math.sin(t) * 3.4), .04, .9, NAVY, 6, solid=False)
W.pipe([(LX + math.cos(t) * 3.4, T + 1.9, LZ + math.sin(t) * 3.4) for t in np.linspace(0, 6.283, 33)], .05, BRASS, 6, solid=False); door(LX, Y + .9, LZ - 4.28, 180, M('planks', '#3f8f94', 1.4), 1.4, 2.4); steps(LX, Y, LZ - 6.4, 0, 3., .9, 4, .4); [port(LX + math.sin(a) * rad(h_) * 1.0, Y + h_, LZ + math.cos(a) * rad(h_) * 1.0, math.degrees(a), .42, True) for h_, a in ((8, 2.7), (12.6, 3.5), (17, 2.6), (21, 3.4))]
W.group = 'near'
with W.at(66.4, Y, 60.4, 128): W.box((0, -.5, 0), (7, 4, 5), plaster(WHITE), bevel=.2); W.box((0, 3.4, 0), (7.6, .25, 5.6), CONC); W.dome((0, 3.6, 0), 2.4, 1.6, TILE, 24, 7); door(1.4, 0, 2.5, 0); window(-1.4, 1., 2.5, 0, 1.3, 1.2, True, True)
W.show = True
E_('check', 74.4, Y, 34.4, 0, id='light', r=4); E_('say', 74.4, Y, 35, id='light', r=4); E_('zone', cx, Y, cz - 2, id='light', size=[17, 14, 16], round=1, boss='foreman', music='boss'); E_('boss', 78, Y, 52, 180, t='foreman')
crates(64.4, Y, 47, 100, (2, 1), 'saa'); crates(91, Y, 45, -60, (2, 1), 'saa'); crates(90.6, Y, 58.6, -120, (3, 1), 'wwww'); E_('pad', 70, Y, 45, a=0, id='land'); lamp(63.6, Y, 53, 90, 4.4); lamp(92.2, Y, 52, -90, 4.4); palm(88.6, Y - .2, 62.6, 6.4, .14, 9); palm(62.8, Y - .2, 42.6, 5.6, .16, 12); E_('lost', 88, Y + .1, 65.2, id='glasses')

with W.set(solid=False): exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'harbor.py')).read(), 'harbor.py', 'exec'))

exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vast.py')).read(), 'vast.py', 'exec'))
# ================================================================ around it: the rest of the town, trees, boats, far islands
q = np.random.RandomState(21); far = []
taken = [(-80, 38, 20), (-78, 5, 16), (-78, -15, 16), (-74, -52, 30), (-44, -58, 13), (-88, 20, 12), *VAST_TAKEN]
for k in range(900):
    x, z = q.uniform(-190, -30), q.uniform(-150, 100); y = float(ground(np.array([x]), np.array([z]))[0]); s = float(steep(np.array([x]), np.array([z]))[0])
    if y < 5 or s > .7 or any(abs(x - a) < c and abs(z - b) < c for a, b, c in taken) or len(far) > 110 or (x < -66 and abs(z - 30) < 6 and False): continue
    w, d, h = q.uniform(7, 11), q.uniform(7, 9), q.choice([4.6, 6.2, 7.6, 9.4]); taken.append((x, z, 9.5)); far.append(1); an = math.degrees(math.atan2(30 - x, -10 - z)) + q.uniform(-25, 25); W.low = True; house(x, y + .3, z, an, w, d, h, q.choice([CREAM, CORAL, SKYB, BUTTER, WHITE, MINT, ROSE]), q.choice(['dome', 'hip', 'barrel', 'hip']), None, q.choice(['door', 'shop']), 100 + k, foot=5.)
W.low = True
n = 0
for k in range(1600):
    x, z = q.uniform(-195, 60), q.uniform(-160, 118); y = float(ground(np.array([x]), np.array([z]))[0]); s = float(steep(np.array([x]), np.array([z]))[0])
    if y < 2.2 or s > .9 or any(abs(x - a) < c * .72 and abs(z - b) < c * .72 for a, b, c in taken) or n > 120 or (-68 < x < -30 and -72 < z < -44): continue
    n += 1; taken.append((x, z, 4)); (palm(x, y, z, q.uniform(4.6, 7.6), q.uniform(.05, .2), k, 8) if q.uniform() < .45 or y < 6 else tree(x, y, z, q.uniform(.9, 1.7), q.choice([LEAF, LEAFD, LEAFY]), k))
for k in range(90):
    t = q.uniform(0, 1); i = q.randint(1, 9); a, b = LAND[i], LAND[i + 1]; p = a + (b - a) * t + q.normal(0, 4, 2); y = float(ground(p[:1], p[1:])[0]); s = q.uniform(.6, 2.4)
    if any(abs(p[0] - a_) < c * .8 and abs(p[1] - b_) < c * .8 for a_, b_, c in taken[:6]): continue
    W.blob((p[0], y - .2 * s, p[1]), (s, s * .8, s * 1.1), M('rock', '#e8d3ba', 5.), k, .35, 1.3, 14)
for k in range(46): t = q.uniform(0, 6.283); R = q.uniform(21, 29); s = q.uniform(1., 3.2); W.blob((cx + math.cos(t) * R, 1.2 - (R - 21) * .3, cz + math.sin(t) * R), (s, s * .8, s), M('rock', '#e8d3ba', 5.), k + 200, .35, 1.3, 14) if not (4.4 < t < 5. ) else None
W.low = False
for x, z, a, c in ((-34, -20, 40, '#e5533d'), (-22, -32, 100, '#3f8f94'), (8, -56, 20, '#e2a33a'), (45, -58, 170, '#3f5f8f'), (34, -24, 200, '#e5533d'), (106, -14, 10, '#3f8f94'), (-44, 30, 300, '#e2a33a'), (106, -48, 80, '#5aa7c8')): boat(x, z, a, c, q.uniform(1., 1.35))
with W.set(group='far', solid=False):
    for x, z, R, h in ((420, 160, 90, 55), (560, -80, 130, 80), (360, -330, 110, 60), (120, 520, 120, 45), (-160, 520, 90, 30), (640, 330, 100, 70)): W.blob((x, -4, z), (R, h, R * .8), M('rock', '#d8d8d0', 40.), int(x), .35, 1.8, 26); W.blob((x + R * .3, -4, z + R * .3), (R * .6, h * .55, R * .6), M('grass', '#dfe6c8', 30.), int(z), .3, 1.6, 20)

ROUTE = np.array([(-81, 40), (-76, 22), (-76, 2), (-76, 20), (-101, 19.5), (-101, 40), (-101, -28), (-87, -20), (-78, -34), (-74, -53), (-56, -58), (-42, -58), (54, -56), (66, -56), (63, -30), (68, -10), (74, 6), (74, 34), (78, 52)], float)
def near(c):
    d = np.full(len(c), 1e9)
    for a, b in zip(ROUTE, ROUTE[1:]):
        if a[0] == -42: continue
        e = b - a; t = np.clip(((c[:, 0] - a[0]) * e[0] + (c[:, 2] - a[1]) * e[1]) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(c[:, 0] - a[0] - e[0] * t, c[:, 2] - a[1] - e[1] * t))
    d = np.maximum(np.minimum(d, np.maximum(0, np.hypot(c[:, 0] + 74, c[:, 2] + 53) - 20)) - 8, 0) + np.maximum(0, c[:, 1] - 24) * .5
    d = np.where((abs(c[:, 1] - 3) < .9) & (abs(c[:, 0] + 13.9) < 3.5) & ((abs(c[:, 2] - 45) < 1.4) | (abs(c[:, 2] - 59.2) < .6)), np.minimum(d, 26), d)      # the name of the ferry: from 28 on lighter() takes letters apart
    return np.where((c[:, 0] > -60) & (c[:, 0] < -26) & (abs(c[:, 2] - 29) < 45) & (c[:, 1] > 3.6) & (c[:, 1] < 13), np.minimum(d, 11.5), d)     # the houses of the harbor front
import collections
with W.set(solid=False): hills()
if __name__ == '__main__':
    import collections
    quick = 'quick' in sys.argv; E_('walls', w=[[round(float(v), 2) for v in x] for x in WALLS]); LIGHT = dict(az=272, el=30, sun=[1., .73, .43], sunI=4.4, sky=[.20, .30, .50], glow=(26., 15., 6.))   # half of what the game has (gi 2 there), so that it fits into a byte
    # how deep the sea is, for foam along the shore
    from PIL import Image
    gx, gz = np.meshgrid(np.linspace(-210, 130, 512), np.linspace(-175, 130, 512)); h = ground(gx, gz)
    for x0, x1, z0, z1 in ((50, 80, -76, -36), (52, 86, -20.25, 5), (70, 78, 5, 12), (44, 120, -104, -70)): pass
    Image.fromarray(np.clip((h + 7) / 8 * 255, 0, 255).astype(np.uint8)).save('public/quay_sea.png')
    W.life['chim'] = sorted((c for c in CHIM if near(np.array([c]))[0] < 60), key=lambda c: near(np.array([c]))[0])
    W.finish('quay', fine=1.5 if quick else 1.15, coarse=9., near=near, rays=24 if quick else 128, light=LIGHT, probe=((-106, -1, -82), (104, 35, 76), 3. if quick else 2.4))
