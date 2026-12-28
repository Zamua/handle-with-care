"""Tock's Clockworks: one enormous open room under the city, a kilometre of wheels. python3 bake/works.py [quick|dry] -> public/works.bin
z is the way through, x to the right when one looks along it from behind (so +x is on the left of the picture), y up. All parts of the way lie in the one room, above one another; from every later one the earlier ones are in sight, and from the first the round window at the end.
Copper (tag 12) is what the boots hold on to: always the same sheet with a fine light line at its edge. What turns is only told here (cog, wheel, plate, spin) and drawn by src/places/works.js."""
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quay.py')).read().split('# ================================================================ the ground')[0])
cos, sin, pi = math.cos, math.sin, math.pi; MAG = 12; QR = np.random.RandomState(7001); box = W.box; ROUTE = []
# her part: old, polished, looked after. His: painted over it
BRICK, IRONG, IROND, BRA_, COP, LINE = M('brick', '#a8755a', 4., dirt=.25), M('panel', '#33524a', 2.6, wear=.35, dirt=.15), M('panel', '#22302d', 2.6, dirt=.25), M('plain', '#d9a03c', 1.6), M('steel', '#5b88bd', 3.4, .03, dirt=.03), M('plain', '#2fd9ff', 1, 1.01)
PLK, PLKD, GRT, STN = M('planks', '#b98452', 1.8, wear=.25), M('planks', '#7d5636', 1.8, wear=.2), M('steel', '#8a7a5c', 1.6, dirt=.3), M('ashlar', '#a58d74', 3.2, dirt=.2)
SBL, SYL, SCON, BELTM = M('panel', '#3b6fd6', 2.6, wear=.4, dirt=.12), M('panel', '#f2b233', 2.6, wear=.4, dirt=.12), M('concrete', '#a9a49a', 4., dirt=.25), M('plain', '#22262c', 1.)
WIN = M('plain', '#ffb347', 1, 1.); LITW, MILK, INKM, WHTM = M('plain', '#ffd08a', 1, .8), M('plain', '#fff0cf', 2, 1.), M('plain', '#2a2320', 1), M('plain', '#f2ecdc', 1)
def way(*p): ROUTE.append(W.world(*p))
# ---- frames for things that do not stand upright
def basis(up, along):
    """x across, y out of the surface, z along"""
    y = np.array(up, float); y /= np.linalg.norm(y); z = np.array(along, float); z = z - y * (z @ y); z /= np.linalg.norm(z); return np.stack([np.cross(y, z), y, z], 1)
def quat(R):
    K = np.array([[R[0, 0] - R[1, 1] - R[2, 2], 0, 0, 0], [R[0, 1] + R[1, 0], R[1, 1] - R[0, 0] - R[2, 2], 0, 0], [R[0, 2] + R[2, 0], R[1, 2] + R[2, 1], R[2, 2] - R[0, 0] - R[1, 1], 0], [R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1], R.trace()]]) / 3; w, v = np.linalg.eigh(K, 'L'); return [round(float(x), 5) for x in v[:, -1]]
RIMC, OFFL, OFFA = M('steel', '#2a3f5e', 2.2, dirt=.05), M('plain', '#5f7f8c', 1, .10), M('plain', '#1c3050', 1)
# every magnet surface is of the one blue steel (COP, once copper), and has arrows from edge to edge that say where it goes
def arrows_(at, l, w, m, d=.05, flip=False, lane=2.0, every=2.4, n=1):
    """at(s, t, d): the spot s along, t across (0 in the middle), d off the face. n: pieces of an arm, for a bend"""
    k = max(1, round(w / lane)); b = w / k; k2 = max(1, round(l / every)); e = l / k2; W_ = min(.80, b * .36)
    for i in range(k):
        t0 = -w / 2 + (i + .5) * b
        for j in range(k2):
            c = (j + .5) * e; f = lambda t: c + .52 - abs(t) * .72
            for s in (-1, 1):
                for q in range(n): a_, b_ = sorted((s * W_ * q / n, s * W_ * (q + 1) / n)); P = [at(f(a_) - .5, t0 + a_, d), at(f(b_) - .5, t0 + b_, d), at(f(b_), t0 + b_, d), at(f(a_), t0 + a_, d)]; W.quad(*(P[::-1] if flip else P), m, keep=True)
def on_(R, p): return lambda s, t, d: tuple(np.array(p, float) + R[:, 0] * t + R[:, 1] * d + R[:, 2] * s)
def ribbon(P, N, w, back=.3, rims=((), ()), solid_back=None):
    """a magnet strip through the points P with the normals N, w across: copper between two raised blue iron rims with a line of glass in each. What glows is drawn by src/gfx/strips.js from the entity: dark until he has the boots.
    rims: for the right and the left side (as one goes) the stretches (from, to) in metres without a rim, where another strip joins"""
    P, N = np.array(P, float), np.array(N, float); N /= np.linalg.norm(N, axis=1, keepdims=True); T = np.gradient(P, axis=0); S = np.cross(N, T); S /= np.linalg.norm(S, axis=1, keepdims=True); k = len(P); D = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; h = w / 2
    def skin(a, b, m, nn, **o):     # a: right edge, b: left edge, each (across, out)
        A, B = P + S * a[0] + N * a[1], P + S * b[0] + N * b[1]; l = math.hypot(b[0] - a[0], b[1] - a[1]); q = np.arange(k - 1); W.mesh(np.r_[A, B], np.r_[np.c_[q, q + 1, q + k + 1], np.c_[q, q + k + 1, q + k]], np.r_[np.c_[np.zeros(k), D], np.c_[np.full(k, l), D]], m, n=np.r_[nn, nn], **o)
    with W.set(tag=MAG): skin((-h, 0), (h, 0), COP, N)
    if back:
        with W.set(solid=back > .1 if solid_back is None else solid_back): skin((h + .24, -back), (-h - .24, -back), IRONG, -N)
        for e, d in ((0, -1), (-1, 1)): # both ends shut
            a, b = P[e] - S[e] * (h + .24) - N[e] * back, P[e] + S[e] * (h + .24) - N[e] * back; u = N[e] * back; W.quad(*((a, b, b + u, a + u) if d > 0 else (b, a, a + u, b + u)), RIMC, solid=False)
    with W.set(solid=False):
        for s, gaps in ((1, rims[0]), (-1, rims[1])):
            on = np.array([not any(a - 1e-6 <= (D[i] + D[i + 1]) / 2 <= b + 1e-6 for a, b in gaps) for i in range(k - 1)]); X = [(h - .04, 0), (h - .04, .10), (h + .02, .16), (h + .24, .16), (h + .30, .08), (h + .30, -back if back else 0)]
            for (x0, y0), (x1, y1) in zip(X, X[1:]):
                l = math.hypot(x1 - x0, y1 - y0)
                if l < .01: continue
                nx, ny = -(y1 - y0) / l, (x1 - x0) / l; nn = S * s * nx + N * ny; a, b = P + S * s * x0 + N * y0, P + S * s * x1 + N * y1; q = np.arange(k - 1)[on]
                if not len(q): continue
                t = np.r_[np.c_[q, q + 1, q + k + 1], np.c_[q, q + k + 1, q + k]]; t = t if s > 0 else t[:, ::-1]; W.mesh(np.r_[a, b], t, np.r_[np.c_[np.zeros(k), D], np.c_[np.full(k, l), D]], OFFL if x0 == h + .02 else RIMC, n=np.r_[nn, nn])
        for d in np.arange(2.4, D[-1] - .5, 4.8): i = min(k - 2, int(np.searchsorted(D, d)) - 1); f = (d - D[i]) / (D[i + 1] - D[i]); p, n = P[i] + (P[i + 1] - P[i]) * f, N[i] + (N[i + 1] - N[i]) * f; t = np.cross(S[i], n); W.box(tuple(p), (w - .1, .008, .035), RIMC, bevel=0, skip='y', R=np.stack([S[i], n / np.linalg.norm(n), t / np.linalg.norm(t)], 1))
    R0 = W.stack[-1][0]; E_('strip', 0, 0, 0, w=round(w, 2), P=[[round(float(v), 3) for v in W.world(*p)] for p in P], N=[[round(float(v), 3) for v in R0 @ n] for n in N], gaps=[[list(map(float, g)) for g in r] for r in rims]); [way(*(p + n)) for p, n in list(zip(P, N))[::4]]
def rounded(pts, up, r=2.6, step=8.):
    """points and normals of a way with round corners. up: the normal at its beginning. r: how round, one number or one for each corner"""
    pts = [np.array(p, float) for p in pts]; d = [(b - a) / np.linalg.norm(b - a) for a, b in zip(pts, pts[1:])]; n = np.array(up, float); r = r if isinstance(r, (list, tuple)) else [r] * (len(pts) - 2); P, N = [pts[0]], [n]
    for c, a, b, r_ in zip(pts[1:-1], d, d[1:], r):
        q = math.acos(np.clip(a @ b, -1, 1)); x = np.cross(a, b); x /= np.linalg.norm(x); l = r_ * math.tan(q / 2); m = max(2, round(math.degrees(q) / step)); o = np.cross(x, a); s = c - a * l        # o: towards the middle of the bend
        for i in range(m + 1): t = q * i / m; P.append(s + a * r_ * sin(t) + o * r_ * (1 - cos(t))); N.append(n * cos(t) + np.cross(x, n) * sin(t) + x * (x @ n) * (1 - cos(t)))
        n = N[-1]
    P.append(pts[-1]); N.append(n); keep = [0] + [i for i in range(1, len(P)) if np.linalg.norm(P[i] - P[i - 1]) > .02]; return [P[i] for i in keep], [N[i] for i in keep]
def strip(pts, up, w, r=2.6, back=.3, rims=((), ()), **k): P, N = rounded(pts, up, r); ribbon(P, N, w, back, rims, **k)
def sheet(p, up, along, w, l, line=True, back=.35, seams=True):
    """a straight one: p the middle of its face, w across, l along"""
    R = basis(up, along); p = np.array(p, float)
    if line: return ribbon([p - R[:, 2] * l / 2, p + R[:, 2] * l / 2], [R[:, 1]] * 2, w, back) or R
    with W.at(*p, R=R), W.set(tag=MAG): W.quad((-w / 2, 0, l / 2), (w / 2, 0, l / 2), (w / 2, 0, -l / 2), (-w / 2, 0, -l / 2), COP)
    way(*(p + np.array(up) * 1.)); return R
def lets(id, p, up, along, w, l, on=0, off=0, at=0, show=None, **k):
    """copper that can let go: by the clock (on, off, at), or as the game says (k). show: between two bends, how much of w is to be seen; its lines of light then go on where those in the rims of the bends end"""
    sw, e, f = (w, l / 2 - .12, .09) if show is None else (show, l / 2 + .13, .16)
    R = basis(up, along); P = np.array(p, float); top = P + R[:, 1] * .22; E_('plate', *top, id=id, size=[w, .22, l], q=quat(R), on=on, off=off, at=at, **k); way(*(P + R[:, 1]))
    with W.at(*P, R=R), W.set(solid=False):
        with W.set(group='own:' + id): box((0, 0, 0), (w, .22, l), COP, bevel=.03); arrows_(lambda s, t, d: (t, d, s - l / 2), l, sw - .5, OFFA, .235, True); show and [box((0, .05, s * e), (sw, .14, .24), RIMC, bevel=0) for s in (-1, 1)]
        with W.set(group='own:' + id + '_l'): arrows_(lambda s, t, d: (t, d, s - l / 2), l, sw - .5, LINE, .262, True); [box((s * (sw / 2 - .12), .22, 0), (.09, .025, l - .2), LINE, bevel=0) for s in (-1, 1)]; [box((0, .19 if show else .22, s * e), (sw if show else w - .2, .025, f), LINE, bevel=0) for s in (-1, 1)]
# ---- what turns. cog: only to look at; by its own kind, r = how big, pitch says the size of a tooth
TEETH = dict(cog12=12, cog24=24, cog24g=24, cog24b=24, cog36=36, cog36b=36, cog48=48, cog72=72, escape=24, drum=24); COGS = []
def cog(k, x, y, z, s, up=(1, 0, 0), v=.2, a=0, h=None): p = W.world(x, y, z); COGS.append(dict(k=k, p=p, s=round(s, 3), h=h or 0, q=quat(W.stack[-1][0] @ basis(up, (0, 1, 0) if abs(up[1]) < .9 else (0, 0, 1))), v=round(v, 4), a=round(a, 3))); return p
def train(x, y, z, s, kinds, way_, up=(1, 0, 0), v=.12, off=0.):
    """wheels that drive each other: the first at x y z, each next one in the direction given (degrees in the plane of the wheels)"""
    R = basis(up, (0, 1, 0) if abs(up[1]) < .9 else (0, 0, 1)); p = V(x, y, z); r0 = TEETH[kinds[0]] / 24 * s; cog(kinds[0], *p, s, up, v); w = v * r0
    for k, d in zip(kinds[1:], way_): r_ = TEETH[k] / 24 * s; t = math.radians(d); p = p + (R[:, 0] * sin(t) + R[:, 2] * cos(t)) * (r0 + r_ - .06 * s); w = -w; cog(k, *p, s, up, w / r_, off); r0 = r_
def wheel(id, p, r, w, v, r0=0, on='', look='cog48', copper=True):
    """a wheel he rides. on: the bolt that starts it (its copper is dead until then)"""
    E_('wheel', *p, id=id, r=r, r0=r0, w=w, v=v, on=on, look=look)
    with W.set(solid=False), W.at(*p, R=rot(z=-90)):
        for g, m in ((id, None), (id + '_l', LINE)):
            with W.set(group='own:' + g):
                n = 72 if r > 14 else 48
                if m is None:
                    W.lathe((0, -w / 2, 0), [(r - .35, 0), (r, 0), (r, w), (r - .35, w)], COP, n, smooth=False); [W.lathe((0, y, 0), [(r - .5, -.25), (r + .10, -.25), (r + .10, .0), (r - .5, 0)], BRA_, n) for y in (-w / 2, w / 2 + .25)]
                    if r0: W.lathe((0, -w / 2, 0), [(r0 + .3, w), (r0, w), (r0, 0), (r0 + .3, 0)], COP, n, smooth=False); [W.lathe((0, y, 0), [(r0 - .02, -.12), (r + .1, -.12), (r + .1, .12), (r0 - .02, .12)], IRONG, n) for y in (-w / 2, w / 2)]
                    N = 10 if r > 14 else 8; ri = r0 or r
                    for i in range(N):
                        a = i * 2 * pi / N
                        for y in ((-w * .5, w * .5) if r0 else (0,)):
                            if r0: continue
                            W.beam((0, y, 0), (cos(a) * (r - .3), y, sin(a) * (r - .3)), w * .5, r * .07, IRONG); W.lathe((cos(a) * r * .55, y - w * .28, sin(a) * r * .55), [(r * .06, 0), (r * .06, w * .56), (0, w * .56)], BRA_, 14)
                    if not r0: W.cyl((0, -w / 2 - .5, 0), r * .17, w + 1., BRA_, 28); W.cyl((0, -w / 2 - .8, 0), r * .09, w + 1.6, IRONG, 20)
                    for i in range(n // 4): a = i * 8 * pi / n; box((cos(a) * (r + .01), -w / 2 + .3, sin(a) * (r + .01)), (.03, w - .6, .04), RIMC, a=-math.degrees(a), bevel=0)
                    if r0: [box((cos(a) * (r0 - .01), -w / 2 + .3, sin(a) * (r0 - .01)), (.03, w - .6, .05), RIMC, a=-math.degrees(a), bevel=0) for a in np.arange(n // 4) * 8 * pi / n]
                e_ = .04 if m is None else .07        # arrows all round, the way he runs: over the top of a full one, up inside a hollow one
                if r0: arrows_(lambda s, t, d: (cos(s / r0) * (r0 - d), t, sin(s / r0) * (r0 - d)), r0 * 2 * pi, w - .7, m or OFFA, e_, True)
                else: arrows_(lambda s, t, d: (cos(-s / r) * (r + d), t, sin(-s / r) * (r + d)), r * 2 * pi, w - .7, m or OFFA, e_, True)
                if m is not None: [W.lathe((0, y, 0), [(q + s * .012, 0), (q + s * .012, .09)] if s > 0 else [(q + s * .012, .09), (q + s * .012, 0)], LINE, n) for y in (-w / 2 + .1, w / 2 - .19) for q, s in ([(r, 1)] + ([(r0, -1)] if r0 else []))]
# ---- the room itself
def lamp_(x, y, z, L=2., k=2., big=False, reach=16.):
    """hangs straight down: so that he always sees where down is"""
    s = 1.9 if big else 1.; W.put('lampT', x, y - L, z, 0, s); W.pipe([(x, y, z), (x, y - L, z)], .022 * s, IROND, 4, ends=False, solid=False); W.light(x, y - L - .5 * s, z, '#ffd09a', k * s * 1.5, reach)
W.kind('lampT', lambda w: (w.lathe((0, -.42, 0), [(.52, 0), (.48, .08), (.20, .34), (.05, .42)], M('panel', '#33524a', 1.4, wear=.4), 10 if w.low else 26), w.dome((0, -.40, 0), .20, -.17, LITW, 8 if w.low else 16, 5)), far=500, near=26, cast=False)
def rail3(pts, y, gap=2.): # brass posts, two bars
    for a, b in zip(pts, pts[1:]):
        a, b = V(a[0], 0, a[1]), V(b[0], 0, b[1]); L = np.linalg.norm(b - a); n = max(1, round(L / gap)); [W.put('post', *(a + (b - a) * i / n + V(0, y, 0))) for i in range(n + 1)]; [W.pipe([tuple(a + V(0, y + h, 0)), tuple(b + V(0, y + h, 0))], .032, BRA_, 6, solid=False) for h in (.95, .5)]
        with W.set(show=False): W.beam(tuple(a + V(0, y + .5, 0)), tuple(b + V(0, y + .5, 0)), .08, 1., IRONG)
W.kind('post', lambda w: w.lathe((0, 0, 0), [(.10, 0), (.10, .05), (.04, .12), (.035, .88), (.075, .95), (.06, 1.04), (0, 1.07)], M('steel', '#e2b25a', 1.), 7 if w.low else 12), far=110, near=14)
def deck(x0, x1, z0, z1, y, his=False, th=.6, m=None, hang=0., feet=True, edge=True):
    """a floor: boards in a brass frame on iron beams. his: concrete in a blue and yellow one"""
    w, d = x1 - x0, z1 - z0; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; m = m or (SCON if his else PLK); E1 = SYL if his else BRA_; box((cx, y - th, cz), (w, th, d), m if his else IRONG, top=m, bevel=.03)
    with W.set(solid=False):
        if edge: [box((cx, y - .16, s), (w + .1, .18, .14), E1, bevel=.03) for s in (z0, z1)]; [box((s, y - .16, cz), (.14, .18, d + .1), E1, bevel=.03) for s in (x0, x1)]
        [box((cx, y - th - .5, z), (w - .6, .5, .4), SBL if his else IRONG, bevel=.03) for z in np.linspace(z0 + 1.2, z1 - 1.2, max(2, round(d / 7)))]
        if feet:
            for x in (x0 + 1., x1 - 1.):
                for z in np.linspace(z0 + 1.2, z1 - 1.2, max(2, round(d / 24))): W.put('leg', x, y - th - .4, z)
        if hang: [W.pipe([(x, y - .1, z), (x, y + hang, z)], .06, IROND, 5, ends=False) for x in (x0 + .2, x1 - .2) for z in (z0 + .2, z1 - .2)]
    [way(x, y, z) for x in np.arange(x0 + 3, x1 - 1, 7) for z in np.arange(z0 + 3, z1 - 1, 7)] if w * d > 40 else way(cx, y, cz)
def _leg(w): # an iron foot that goes down into the dark, with a bracket like a leaf
    w.box((0, -46, 0), (.7, 45.8, .7), IRONG, bevel=.06); w.box((0, -.4, 0), (1.5, .4, 1.5), IRONG, bevel=.05)
    if not w.low:
        for a in (0, 90, 180, 270):
            with w.at(0, 0, 0, a): w.pipe([(0, -4.2, .35), (0, -2.4, .6), (0, -1., 1.3), (0, -.3, 2.4)], [.10, .13, .13, .10], IRONG, 6); w.lathe((0, -1.7, .98), [(.30, -.06), (.30, .06)], BRA_, 12, R=rot(z=90))
        [w.box((0, y, 0), (.95, .22, .95), BRA_, bevel=.04) for y in (-5, -16, -30)]
W.kind('leg', _leg, far=400, near=40, big=True)
# a bay of the wall: a brick arch between two iron columns, 22 wide and 36 high; now and then a lit window or a gallery in it
def _bay(k):
    def f(w):
        A, H_ = 22., 36.; n = 8 if w.low else 18; r_ = 8.6; t = np.linspace(0, pi, n + 1); y0 = 20.; a = [(-r_ * cos(q), y0 + r_ * sin(q)) for q in t]
        for x0, x1 in ((-A / 2, -r_), (r_, A / 2)): w.quad((x0, 0, 0), (x1, 0, 0), (x1, H_, 0), (x0, H_, 0), BRICK, uv=[[x0, 0], [x1, 0], [x1, H_], [x0, H_]])
        for (x0, q0), (x1, q1) in zip(a, a[1:]): w.quad((x0, q0, 0), (x1, q1, 0), (x1, H_, 0), (x0, H_, 0), BRICK, uv=[[x0, q0], [x1, q1], [x1, H_], [x0, H_]])
        ring = [(-r_, 0), *a, (r_, 0)]
        for (x0, q0), (x1, q1) in zip(ring, ring[1:]): w.quad((x0, q0, 0), (x0, q0, -3), (x1, q1, -3), (x1, q1, 0), STN)
        w.quad((-r_, 0, -3), (r_, 0, -3), (r_, y0 + r_, -3), (-r_, y0 + r_, -3), BRICK.but(tint='#7d5545'))
        for s in (-1, 1): w.box((s * (A / 2), 0, .5), (1.6, H_, 1.6), IRONG, bevel=.1); w.box((s * (A / 2), H_ - 2, .6), (2.6, 2., 2.4), IRONG, bevel=.1); w.box((s * A / 2, 0, .6), (2.4, 1.4, 2.4), IRONG, bevel=.1)
        w.box((0, H_ - .8, .5), (A, .8, 1.6), BRA_ if k == 1 else IRONG, bevel=.06)
        if k == 1: # windows of the old workshops, warm
            for x in (-4.4, 0, 4.4):
                for y in (3, 11.5): w.quad((x - 1.5, y, -2.9), (x + 1.5, y, -2.9), (x + 1.5, y + 5.6, -2.9), (x - 1.5, y + 5.6, -2.9), WIN); [w.quad((x + q - .09, y, -2.84), (x + q + .09, y, -2.84), (x + q + .09, y + 5.6, -2.84), (x + q - .09, y + 5.6, -2.84), IROND) for q in (-1.41, -.5, .5, 1.41)]; [w.quad((x - 1.5, y + q, -2.84), (x + 1.5, y + q, -2.84), (x + 1.5, y + q + .18, -2.84), (x - 1.5, y + q + .18, -2.84), IROND) for q in (0, 1.8, 3.6, 5.42)]
        if k == 2 and not w.low: # a gallery
            w.box((0, 9.4, -1.2), (17, .4, 3.4), PLK, bevel=.03); [w.box((x, 9.8, .3), (.09, 1.1, .09), BRA_, bevel=0) for x in np.linspace(-8, 8, 13)]; w.box((0, 10.9, .3), (17, .1, .14), BRA_, bevel=0); w.quad((-1.2, 9.8, -2.95), (1.2, 9.8, -2.95), (1.2, 13, -2.95), (-1.2, 13, -2.95), LITW)
    return f
for k_ in range(3): W.kind(f'bay{k_}', _bay(k_), far=1200, near=70, big=True, occ=True, cast=False)
X0, X1, Z0, Z1, YB, YT = -108., 112., -34., 780., -34., 236.
def shell():
    with W.set(solid=False):
        for i, z in enumerate(np.arange(Z0 + 11, Z1 - 5, 22)):
            for j in range(7):
                for s, x, a in ((1, X0, 90), (-1, X1, -90)): k = QR.choice([0, 1, 1, 2]) if j < 6 else 0; W.put(f'bay{k}', x, YB + j * 36, z, a)
        for i, x in enumerate(np.arange(X0 + 11, X1 - 5, 22)):
            for j in range(7): W.put(f'bay{QR.choice([0, 0, 1, 2])}', x, YB + j * 36, Z0, 0)
        # the end wall leaves a hole for the great dial
        for x in np.arange(X0 + 11, X1 - 5, 22):
            for j in range(7):
                if not (abs(x) < 34 and 3 < j < 7): W.put('bay0', x, YB + j * 36, Z1, 180)
                if abs(x) < 60 and 2 < j < 7: W.put('bay0', x, YB + j * 36, Z1 + 66, 180)   # what one sees through the dial, over the roof of her room
        for x in (-65, 69): W.box((x, YB + 108, Z1 + 33), (1.4, 146, 68), BRICK, bevel=0)
        W.box((2, YB + 252, Z1 + 33), (136, 1.4, 68), IROND, bevel=0)
        # floodlights nobody sees: gold and sea green by turns, so that the wheels stand before something
        for i, z in enumerate(np.arange(10, 770, 76)):
            for s in (-1, 1): W.light(2 + s * 62, 66 if (i + s) % 4 else 40, z, '#ffb765' if (i + (s > 0)) % 2 else '#69c4cf', 190., 130.); W.light(2 + s * 56, 150, z + 38, '#69c4cf' if (i + (s > 0)) % 2 else '#ffb765', 190., 130.)
        # the roof: iron ribs, gratings to the street with daylight in them
        W.quad((X0, YT - 18, Z0), (X1, YT - 18, Z0), (X1, YT - 18, Z1), (X0, YT - 18, Z1), M('panel', '#2a302e', 6., dirt=.3))
        for z in np.arange(Z0 + 22, Z1, 44): box((2, YT - 24, z), (X1 - X0, 5.5, 2.2), IRONG, bevel=.15); [W.beam((s * 60 + 2, YT - 24, z), (s * 104 + 2, YT - 62, z), 2., 2.6, IRONG) for s in (-1, 1)]
        W.quad((X0, YB, Z1), (X1, YB, Z1), (X1, YB, Z0), (X0, YB, Z0), M('plain', '#16110d', 8.))
SHAFTS = []
def grating(x, z, w=9., d=14.): # a hole to the street: bright, with bars; the game draws the beam under it
    y = YT - 18.05; W.quad((x - w / 2, y, z - d / 2), (x + w / 2, y, z - d / 2), (x + w / 2, y, z + d / 2), (x - w / 2, y, z + d / 2), M('plain', '#e8f0ff', 2, 1.), solid=False); [box((x - w / 2 + i * w / 8, y - .4, z), (.3, .35, d), IRONG, bevel=0, solid=False) for i in range(9)]; SHAFTS.append([x, z, w, d])
def horn(x, y, z, a, L=6.): # her speaking tubes end in one of these
    with W.at(x, y, z, a), W.set(solid=False): W.pipe([(0, -L, 0), (0, -.3, 0), (0, 0, .12), (0, .06, .4)], .06, BRA_, 8); W.lathe((0, .06, .36), [(.07, 0), (.10, .25), (.24, .5), (.48, .66), (.50, .68), (.46, .66), (.2, .46), (0, .3)], BRA_, 20, R=rot(x=90))
def clockface(p, r, a=0, lit=True, num=True, hands=(-50, 130)):
    with W.at(*p, a), W.set(solid=False):
        W.lathe((0, 0, 0), [(r * 1.10, -.25), (r * 1.12, .16), (r * 1.02, .22), (r, .10)], BRA_, 56, R=rot(x=90)); W.lathe((0, 0, 0), [(r, .10), (0, .10)], MILK.but(glow=.5) if lit else WHTM, 56, R=rot(x=90))
        for i in range(60): q = i * pi / 30; L = .13 if i % 5 == 0 else .05; m = r * (.95 - L / 2); box((sin(q) * m, cos(q) * m, .11), (r * (.035 if i % 5 == 0 else .012), r * L, .03), INKM, bevel=0, R=rot(z=-math.degrees(q)) )
        for h, L, w in ((hands[0], .52, .055), (hands[1], .82, .035)):
            with W.at(0, 0, .16, R=rot(z=-h)): W.mesh([(-w * r, -.1 * r, 0), (w * r, -.1 * r, 0), (w * .5 * r, L * r * .8, 0), (0, L * r, 0), (-w * .5 * r, L * r * .8, 0)], [[0, 1, 2], [0, 2, 4], [4, 2, 3]], [(0, 0)] * 5, INKM)
        W.lathe((0, 0, .10), [(r * .07, 0), (r * .06, .16), (0, .2)], BRA_, 16, R=rot(x=90))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'works_way.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'works_dress.py')).read())
RT = np.array(ROUTE, float)
def near(c):
    from scipy.spatial import cKDTree
    return np.maximum(cKDTree(RT).query(c)[0] - 8, 0)
def cuts(o):
    """does this wheel go through something one can stand on or bump into? Those of field() are thrown there blindly, and two stood right across the halls"""
    global SOLID
    if SOLID is None: SOLID = np.concatenate([p['v'][p['t']] for p in W.P if p['solid']])
    c, r, (x, y, z, w) = np.array(o['p']), o['s'] * TEETH[o['k']] / 24.6, o['q']; n = np.array([2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)])
    T = SOLID[(SOLID.min(1) <= c + r).all(1) & (SOLID.max(1) >= c - r).all(1)]; s = (T - c) @ n; m = (s.min(1) < 0) & (s.max(1) > 0)
    for t, h in zip(T[m] - c, s[m]):
        a, b = [t[i] + (t[(i + 1) % 3] - t[i]) * h[i] / (h[i] - h[(i + 1) % 3]) for i in range(3) if (h[i] < 0) != (h[(i + 1) % 3] < 0)][:2]; d = b - a
        if np.linalg.norm(a + d * np.clip(-(a @ d) / max(d @ d, 1e-9), 0, 1)) < r - .25: return True
    return False
SOLID = None
if __name__ == '__main__':
    quick = 'quick' in sys.argv; COGS[:] = [o for o in COGS if not cuts(o)]; E_('cogs', L=COGS); E_('shafts', L=SHAFTS)
    if 'dry' in sys.argv:       # only what is solid, for dev/walk-works.mjs before anything is baked
        S = [p for p in W.P if p['solid']]; json.dump(dict(ents=W.ents, p=np.round(np.concatenate([p['v'][p['t']].reshape(-1) for p in S]), 4).tolist(), l=np.concatenate([np.full(len(p['t']), p['tag'] if p.get('tag') is not None else p['layer']) for p in S]).tolist()), open('/tmp/works_col.json', 'w')); print(len(W.P), 'pieces', sum(len(p['t']) for p in W.P), 'triangles', len(W.ents), 'ents', len(COGS), 'cogs', {k: len(q['at']) for k, q in W.kinds.items() if q['at']}); sys.exit()
    from PIL import Image
    Image.fromarray(np.zeros((64, 64), np.uint8)).save('public/works_sea.png')
    W.finish('works', fine=1.8 if quick else 1.5, coarse=16 if quick else 11., near=near, rays=16 if quick else 96, light=dict(az=200, el=72, sun=[1, .9, .74], sunI=.35, sky=[.34, .28, .21], glow=(3., 2.6, 2.), air=True), probe=((-30, 44, -20), (74, 184, 836), 9. if quick else 6.))
