# ---- three more ways down from the peak, for the races against the clock (src/places/snow_slopes.js). Part of snow.py, right after snow_run.py
# Each is a run like the long one: where it goes (x, z), how steep and how wide it is by the metre, its gaps (where the ground ends, how long, how deep), its rolls (from, how long, how high) and its ramps of planks (where the lip is, how far to the left, how wide, how high)
class Slope(Run):
    def __init__(s, id, way, y0, steep, wide, gaps=(), rolls=(), kicks=(), woods=(), icy=()):
        Run.__init__(s, id, [(x, 0, z) for x, z in way], 14.); L = s.len; k = np.interp(s.s, *zip(*steep)); s.P[:, 1] = y0 - np.r_[0, np.cumsum((k[1:] + k[:-1]) / 2 * np.diff(s.s))]; d = np.gradient(s.P, axis=0); s.d = d / np.linalg.norm(d[:, [0, 2]], axis=1, keepdims=True); s.Q = s.P[::24]; s.jumps, s.WIDE, s.rolls, s.kicks, s.woods, s.slick = list(gaps), wide, rolls, kicks, woods, icy
    def wide(s, l): return np.interp(l, *zip(*s.WIDE))
    def ice(s, l, P): return np.clip(.10 + sum(np.clip(np.minimum(l - a, b - l) / 14, 0, 1) * .8 for a, b in s.slick) + .5 * np.clip(noise(P, .045) * 2 - .5, 0, 1), 0, 1)
    def top(s, x, z):
        D, l, a, y = s.near(x, z); w = s.wide(l); y = y + np.minimum(np.maximum(np.abs(a) - w * .62, 0) ** 2 * .055, 3.6)
        for at, long, h in s.rolls: y = y + h * np.sin(np.clip((l - at) / long, 0, 1) * pi) ** 2
        y = y + .4 * noise(np.stack([x, 0 * x, z], -1), .07) * np.clip(l / 40, 0, 1) * np.clip((s.len - l) / 60, 0, 1)
        for at, gap, deep in s.jumps: e = noise(np.stack([a, 0 * a, a * 0 + at], -1), .3) * 1.1; y = y + 2.5 * np.clip((l - at + 11) / 11, 0, 1) ** 2 * (l < at + e) - deep * ((l >= at + e) & (l < at + gap + e))
        return D, l, y
# green: wide and gentle, rolls and hurdles. blue: bends through the trees, round the gates. black: steep, two gaps
SA = Slope('s4', [(-1312, 132), (-1296, 176), (-1256, 214), (-1200, 230), (-1144, 216), (-1094, 196), (-1040, 200), (-990, 228), (-938, 246), (-884, 238), (-832, 214), (-776, 206), (-722, 222), (-676, 236)], 476., [(0, .03), (12, .06), (28, .34), (80, .28), (180, .24), (330, .27), (520, .25), (640, .22), (690, .10), (740, .05)], [(0, 9), (40, 13), (110, 16), (560, 16), (640, 13), (740, 12)], rolls=((196, 24, 1.5), (224, 24, 1.6), (430, 26, 1.9)), kicks=((132, 0, 8, 1.9), (352, -5, 8, 2.2), (556, 4, 8, 2.4)))
SB = Slope('s5', [(-1340, -48), (-1322, -96), (-1278, -132), (-1222, -132), (-1178, -164), (-1158, -214), (-1112, -248), (-1058, -238), (-1020, -198), (-968, -186), (-926, -218), (-902, -266), (-852, -286), (-802, -264), (-758, -230), (-706, -236), (-672, -276), (-630, -300)], 474., [(0, .03), (12, .06), (28, .38), (90, .30), (250, .27), (420, .32), (600, .28), (760, .24), (800, .10), (850, .05)], [(0, 9), (40, 12), (120, 13), (700, 13), (780, 12), (860, 12)], kicks=((236, 3, 7, 2.1), (604, -3, 7, 2.3)), woods=((110, 780),))
SC = Slope('s6', [(-1420, 100), (-1452, 150), (-1448, 212), (-1410, 268), (-1354, 306), (-1290, 326), (-1226, 330), (-1166, 356), (-1110, 392), (-1048, 404), (-986, 388), (-926, 384), (-870, 408), (-812, 424), (-752, 416)], 478., [(0, .03), (12, .08), (28, .50), (110, .46), (190, .30), (206, .28), (222, .48), (330, .38), (430, .44), (520, .30), (540, .28), (556, .50), (660, .40), (780, .34), (850, .12), (930, .05)], [(0, 9), (40, 12), (120, 14), (780, 14), (860, 12), (930, 12)], gaps=((206, 15., 22.), (540, 18., 26.)), kicks=((404, 4, 8, 2.4), (706, -4, 8, 2.6)), icy=((580, 700),))
SLOPES = [SA, SB, SC]; WEST += SLOPES; FINISH = 46.       # the line is so far before its end: there he has room to slow down
for s_ in SLOPES:
    a_ = min((float(r_.near(s_.P[:, 0], s_.P[:, 2])[0].min()), r_.id) for r_ in WEST if r_ is not s_); print('slope', s_.id, round(s_.len), 'm, from', round(s_.P[0][1]), 'down to', round(s_.P[-1][1]), 'nearest other run', a_, flush=True)
def slope_ents():
    for S in SLOPES:
        k = np.arange(0, len(S.P), 8); w = lambda l: round(float(S.wide(l)), 1); E_('slide', 0, 0, 0, id=S.id, pts=np.round(S.P[k], 2).tolist(), w=S.w, wide=[w(S.s[i]) for i in k], jumps=[[a, b] for a, b, _ in S.jumps], coins=[c for l, a, _, h in S.kicks for c in ([l - 34, l - 13, a, a], [l + 3, l + 17, a, a, h + 1])] + [[a - 1, a + g, 0, 0, 2.2] for a, g, _ in S.jumps], checks=[8] + [round(v) for v in np.arange(150, S.len - 90, 130) if not any(a - 30 < v < a + g + 25 for a, g, _ in S.jumps)], ends=round(S.len - FINISH, 1))
def arch(S, l, back, ink, checks):
    """over the way: two posts, a beam, and on it a band of squares at the finish"""
    w = float(S.wide(l)) * 1.0; x, _, z, yw = along(l, 0, S)
    ys = [along(l, sg * w, S)[1] for sg in (-1, 1)]; top = max(ys) + 5.6
    with W.at(x, 0, z, yw):
        for sg, y in zip((-1, 1), ys): W.box((sg * w, y - 1, 0), (.42, top - y + 1.5, .42), TIMB, bevel=.04); W.box((sg * w, top + .5, 0), (.62, .16, .62), SNOWP, bevel=.05, solid=False); W.beam((sg * w, top - 1.5, 0), (sg * (w - 1.5), top - .1, 0), .18, .18, TIMB, solid=False)
        with W.set(solid=False):
            W.box((0, top, 0), (2 * w, .3, .34), TIMB, bevel=.03); W.box((0, top - 1.15, 0), (2 * w - 2.6, 1.05, .12), M('planks', back, 1.4), bevel=.02); W.box((0, top + .3, 0), (2 * w, .14, .5), SNOWP, bevel=.05)
            if checks:
                n = 2 * round((2 * w - 3) / .7 / 2); g = (2 * w - 3) / n
                for f in (-1, 1):
                    for i in range(n):
                        for j in (0, 1): W.box((-w + 1.5 + (i + .5) * g, top - 1.05 + j * .43, f * .075), (g * .98, .41, .02), M('plain', '#f6efe2' if (i + j) % 2 else '#16181d'), bevel=0)
            else: signs.made(W, 'START', (0, top - .62, -.10), .62, back, ink, 180, kind='tag', w=5.2, hb=.95, wood='#d9a771')
def dress_slopes():
    q = np.random.RandomState(77)
    for S, col in zip(SLOPES, ('#2f7a46', '#2f62c9', '#23262d')):
        poles(S); ramps(S, S.kicks); gapflags(S); arch(S, 17, col, '#ffe6a8', False); arch(S, S.len - FINISH, col, '#ffe6a8', True); K = []; n = 0
        # a net behind the end, so that nobody rides on into nothing
        x, y, z, yw = along(S.len - 2, 0, S)
        with W.at(x, y, z, yw):
            for i in range(9): u = (i - 4) * 3.; W.box((u, -1.2, 1), (.14, 2.9, .14), TIMB, solid=False)
            [W.beam((-12.4, h, 1), (12.4, h, 1), .07, .3, ORG, solid=False) for h in (.45, 1.0, 1.45)]
        def plant(l, a, s, k, solid):
            x, y, z, _ = along(l, a, S)
            if any((x - b) ** 2 + (z - c) ** 2 < 10 for b, c in K[-260:]): return 0
            K.append((x, z)); W.put(f'pine{k % 4}', x, y, z, k * 77 % 360, s, ('#ffffff', '#e8f4ea', '#f4ecdc')[k % 3])
            if solid: tree(x, y, z, s * .8)
            return 1
        for k in range(1500):
            l, sg = q.uniform(34, S.len - 20), q.choice((-1, 1)); w = float(S.wide(l)); a = w * 1.24 + 1.5 + q.uniform(0, 1) ** 1.7 * 60; wood = any(u - 20 < l < v + 10 for u, v in S.woods)
            if n > 420 or any(at - 5 < l < at + g + 5 and a < 26 for at, g, _ in S.jumps): continue
            x, y, z, _ = along(l, sg * a, S); D = min((float((D := r_.near(np.array([x]), np.array([z])))[0][0]) - float(r_.wide(D[1][0])) * 1.2 for r_ in WEST))
            if D < 1 or steep(x, z) > 1.1 or q.uniform() > (.85 if wood else .20 + 1.1 * noise(V(x, 0, z)[None], .03)[0]): continue
            n += plant(l, sg * a, q.uniform(.9, 2.1), k, D < 6 or steep(x, z) < .95)
        # in the woods some stand on the way itself, to the side of the line through the gates
        m = 0
        for u, v in S.woods:
            for l in np.arange(u + 10, v - 10, 15.):
                if any(at - 34 < l < at + 34 for at, *_ in S.kicks): continue
                w = float(S.wide(l)); m += plant(l, q.choice((-1, 1)) * q.uniform(.72, .95) * w, q.uniform(1., 1.5), int(l * 7), True)
        print('pines on', S.id, n, 'and in the way', m, flush=True)
