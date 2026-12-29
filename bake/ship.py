"""Stowe's great ship from inside: one hollow shell, 210 m across, walls of rooms out of other people's houses, and a glass hall that hangs in the middle. python3 bake/ship.py [quick | dry] -> public/ship.bin
dry: only what is solid and what stands where, for dev/walk-ship.mjs (seconds).
x to the east, z to the south, y up, the middle is at 0, 0. The way begins at the hatch in the south (z 80, y 10) and winds up along the wall: east, north, west, once more over the hatch, east, north, and then in to the glass hall. Each stretch has its own height, so that the later ones are in sight from the earlier.
The parts (bake/ship_parts/*.py) are run in here and may use everything above them. Until a part exists its bare stand-in is built."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from town_night import fonts; fonts()
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'works.py')).read().split('# ---- the room itself')[0])
HERE = os.path.dirname(os.path.abspath(__file__)); DRY, QUICK = 'dry' in sys.argv, 'quick' in sys.argv; SR = np.random.RandomState(9009)
# ================ what it is made of
PAPER = [('#c9785c', '#d98f70'), ('#6f9a8d', '#82ad9f'), ('#d8b25a', '#e4c274'), ('#7c8fb8', '#90a2c8'), ('#b8708a', '#c8859d'), ('#93a86a', '#a5b97e'), ('#c4a37c', '#d4b58f'), ('#5f7f94', '#7394a8')]
def paper(k): return M('plaster', PAPER[k % len(PAPER)][0], 3., dirt=.12)
WOOD, WOODD, SKIRT, HULL, RIB, RUGR, RUGB, KTILE, SNOWF, GLASSF = M('planks', '#b98452', 1.8, wear=.25), M('planks', '#6f4a30', 1.8, wear=.2), M('planks', '#efe4cc', 1.6), M('panel', '#39485a', 4., wear=.35, dirt=.25), M('panel', '#c98b3a', 2.6, wear=.3, dirt=.15), M('plain', '#a8433a', 1.), M('plain', '#3f5f8f', 1.), M('tiles', '#dfe6e0', 1.6), M('plain', '#eef4fb', 2.), M('steel', '#d9b56a', 1.4)
R_HULL, HALL_R, HALL_Y, BELLY = 106., 26., 28., 34.          # the shell, the glass hall and its floor, the open hatch in the belly
HIDES = []                                             # floors: what lies wholly behind one of them is not drawn (src/gfx/hides.js)
ROOMS_ = W.rooms_ = []      # rooms whose people get their light from inside (worldkit's lifted)
def way(*p): ROUTE.append(W.world(*p))
def hard(x0, x1, y0, y1, z0, z1):
    """solid, not seen: only inside something that is drawn"""
    with W.set(show=False, solid=True): box(((x0 + x1) / 2, y0, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), HULL, bevel=0)
def drop(x, y, z, L=9., k=8., c='#ffc98a', reach=24.):
    """a lamp from somebody's ceiling, on its cord"""
    W.put('shade', x, y - L, z, 0, 1., PAPER[int(abs(x * 7 + z * 3)) % 8][1]); W.pipe([(x, y, z), (x, y - L, z)], .02, IROND, 4, ends=False, solid=False); W.light(x, y - L - .5, z, c, k, reach)
W.kind('shade', lambda w: (w.lathe((0, -.42, 0), [(.56, 0), (.30, .36), (.07, .42)], M('plaster', '#ffffff', 1.), 10 if w.low else 24), w.dome((0, -.34, 0), .16, -.16, LITW, 8 if w.low else 14, 5)), far=400, near=26, cast=False)
def floor(x0, x1, z0, z1, y, m=None, th=.7, rim=True):
    """a floor cut out of a house: boards, and the sawn edge with its beams showing"""
    HIDES.append([x0 + .3, x1 - .3, y - th + .1, y - .1, z0 + .3, z1 - .3]); w, d, cx, cz = x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2; box((cx, y - th, cz), (w, th, d), WOODD, top=m or WOOD, bevel=.04)
    with W.set(solid=False):
        if rim:
            [box((cx, y - .20, s), (w + .12, .22, .12), SKIRT, bevel=.02) for s in (z0, z1)]; [box((s, y - .20, cz), (.12, .22, d + .12), SKIRT, bevel=.02) for s in (x0, x1)]
        n = max(1, round(w / 4)); [box((x0 + (i + .5) * w / n, y - th - .45, cz), (.35, .45, d - .3), WOODD, bevel=0) for i in range(n)]
    n, m_ = max(1, round(w / 7)), max(1, round(d / 7)); [way(x0 + (i + .5) * w / n, y + 1, z0 + (j + .5) * d / m_) for i in range(n) for j in range(m_)]
def wall(x0, z0, x1, z1, y, h, m, back=None, holes=(), th=.32):
    """a wall with doors and windows: holes (metres from x0 z0, height above the floor, w, h). m: the paper to the left as one goes from the first corner to the second, back: the other side"""
    L = math.hypot(x1 - x0, z1 - z0); xs = sorted({0., L, *[min(L, max(0, q)) for a, b, w, k in holes for q in (a - w / 2, a + w / 2)]})
    with W.at(x0, y, z0, math.degrees(math.atan2(x1 - x0, z1 - z0)) - 90):
        for a, b in zip(xs, xs[1:]):
            ys = [0.]
            for q, o, w, k in sorted(holes, key=lambda q: q[1]):
                if a >= q - w / 2 - .01 and b <= q + w / 2 + .01: ys += [o, o + k]
            ys.append(h)
            for y0, y1 in zip(ys[::2], ys[1::2]):
                if y1 - y0 < .05 or b - a < .02: continue
                box(((a + b) / 2, y0, -th / 4), (b - a, y1 - y0, th / 2), m, bevel=0, skip='Z'); box(((a + b) / 2, y0, th / 4), (b - a, y1 - y0, th / 2), back or m, bevel=0, skip='z')
        with W.set(solid=False):
            for q, o, w, k in holes: [box((q + s * (w / 2 + .06), o, 0), (.2, k + .14, th + .14), SKIRT, bevel=.02) for s in (-1, 1)]; box((q, o + k, 0), (w + .5, .2, th + .16), SKIRT, bevel=.02)
def bar(pts, y, h=1., m=None):
    """a banister"""
    for a, b in zip(pts, pts[1:]):
        a, b = V(a[0], y, a[1]), V(b[0], y, b[1]); L = np.linalg.norm(b - a); n = max(1, round(L / 1.6)); [W.put('spindle', *(a + (b - a) * i / n)) for i in range(n + 1)]; W.pipe([tuple(a + V(0, h, 0)), tuple(b + V(0, h, 0))], .055, m or WOODD, 6, solid=False)
        with W.set(show=False): W.beam(tuple(a + V(0, h / 2, 0)), tuple(b + V(0, h / 2, 0)), .1, h, HULL)
W.kind('spindle', lambda w: w.lathe((0, 0, 0), [(.07, 0), (.07, .10), (.03, .16), (.055, .45), (.03, .75), (.05, .95), (0, 1.0)], SKIRT, 6 if w.low else 10), far=110, near=14)
def ramp(a, b, w, m=None, th=.5):
    a, b = V(*a), V(*b); W.beam(tuple(a - V(0, th / 2, 0)), tuple(b - V(0, th / 2, 0)), w, th, m or WOOD); [way(*(a + (b - a) * t + V(0, 1, 0))) for t in np.linspace(0, 1, max(2, int(np.linalg.norm(b - a) / 6)))]
def wind(x, y, z, r, h, v=8.5, **k):
    """warm air out of a big ventilator in the floor"""
    E_('wind', x, y, z, r=r, h=h, v=v, **k)
    with W.set(solid=False): W.lathe((x, y, z), [(r + .3, 0), (r + .3, .12), (r, .12), (r, 0)], RIB, 32); [box((x, y + .03, z), (2 * r, .06, .12), IRONG, a=q, bevel=0) for q in (0, 45, 90, 135)]
def belt(id, x, y, z, a, L, v, w=4., **k):
    """what is solid and the belt itself is made by the rules (hall_rules.js): L long, runs towards a"""
    E_('belt', x, y, z, a, id=id, size=[w, .5, L], v=v, **k)
    with W.at(x, y, z, a), W.set(solid=False): [box((s * (w / 2 + .13), -.52, 0), (.24, .60, L), SYL, bevel=.04) for s in (-1, 1)]; box((0, -.62, 0), (w, .16, L), BELTM, bevel=0); [W.pipe([(-w / 2, -.25, s * (L / 2 - .02)), (w / 2, -.25, s * (L / 2 - .02))], .24, GRT, 12) for s in (-1, 1)]
    with W.at(x, y, z, a): [way(0, 1, q) for q in np.arange(-L / 2, L / 2, 6)]
def room(id, p, size, frm, valve, h=5., look=0, hooks=(), via=None):
    """a whole room that a bolt moves: p the middle of its floor when it has arrived, size (across, along z), frm where it hangs before. Open at both ends of z. Its solid parts are made by the rules (ship_rules.js), it is drawn as own:<id>"""
    w, d = size; E_('room', *p, id=id, size=[w, h, d], **{'from': list(frm)}, via=via, by=valve, hooks=list(hooks)); way(p[0], p[1] + 1, p[2]); way(*frm)
    with W.set(group='own:' + id, solid=False), W.at(*p):
        box((0, -.6, 0), (w, .6, d), WOODD, top=WOOD, bevel=.04); [box((s * (w / 2 - .15), 0, 0), (.3, h, d), paper(look + (s > 0)), bevel=.02) for s in (-1, 1)]; box((0, h, 0), (w + .3, .3, d + .3), HULL, bevel=.04); [box((s * (w / 2 - .34), 0, 0), (.08, .28, d - .1), SKIRT, bevel=0) for s in (-1, 1)]
        box((0, .01, 0), (w * .5, .03, d * .7), RUGR if look % 2 else RUGB, bevel=0); [W.beam((x, h + .3, z), (x * .2, h + 6, 0), .16, .16, IRONG) for x in (-w / 2, w / 2) for z in (-d / 2, d / 2)]; W.lathe((0, h + 5.6, 0), [(.7, 0), (.7, .5), (.3, 1.2), (0, 1.3)], RIB, 16)
    W.light(p[0], p[1] + h - 1, p[2], '#ffc98a', 1.6, 12.)
def grind(id, pts, every=8., top=124.):
    """a rail to slide down: the same yellow line as in the other levels, on the very curve the game takes him along (centripetal Catmull-Rom), with small lamps under it. It hangs from arms that go out to one side and up. At its foot stands a post with a lamp, so that one sees where it begins"""
    p = [np.array(q, float) for q in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; o = []
    for q in zip(p, p[1:], p[2:], p[3:]):
        t = np.r_[0, np.cumsum([np.linalg.norm(b - a) ** .5 for a, b in zip(q, q[1:])])]; mix = lambda A, B, i, j, u: (A * (t[j] - u) + B * (u - t[i])) / (t[j] - t[i])
        for u in np.linspace(t[1], t[2], 12, endpoint=False): a = [mix(q[i], q[i + 1], i, i + 1, u) for i in range(3)]; o.append(mix(mix(a[0], a[1], 0, 2, u), mix(a[1], a[2], 1, 3, u), 1, 2, u))
    o = np.array(o + [p[-2]]); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]; at = lambda d: V(*[np.interp(d, l, o[:, k]) for k in range(3)]); u = V(0, 1, 0); n = max(1, round((l[-1] - 10) / every)); rods = []; YEL = M('panel', '#ffc93f', 1., .3)
    with W.set(solid=False):
        W.pipe(o - u * .1, .10, YEL, 8); [W.dome(tuple(at(d) - u * .34), .10, -.11, LITW, 8, 3) for d in np.arange(1.5, l[-1] - 1, 2.4)]
        for i in range(n):
            d = 7 + i * (l[-1] - 12) / max(1, n - 1); a, b = at(d - .5), at(d + .5); s = V(b[2] - a[2], 0, a[0] - b[0]); s = s / np.linalg.norm(s); q = [at(d) - u * .16, at(d) - u * .16 + s * 1.0, at(d) + s * 2.4 + u * 1.5]; q.append(V(q[2][0], top, q[2][2])); W.pipe(q, .06, IRONG, 6); rods.append([[round(float(v), 2) for v in x] for x in q])
        a = o[0]; W.lathe((a[0], a[1] - 1.2, a[2]), [(.34, 0), (.34, .08), (.12, .16), (.09, 1.02)], YEL, 12); W.dome((a[0], a[1] - .2, a[2]), .17, .17, LITW, 12, 5)
    hard(a[0] - .2, a[0] + .2, a[1] - 1.2, a[1] - .15, a[2] - .2, a[2] + .2); W.light(o[0][0], o[0][1] + .3, o[0][2], '#ffd27a', 3., 8.); E_('rail', 0, 0, 0, pts=pts, id=id, free=1, rods=rods)
def part(name):
    """is this part built yet? then its file is run, else the stand-in after it"""
    f = f'{HERE}/ship_parts/{name}.py'
    if not os.path.exists(f): return False
    exec(compile(open(f).read(), f, 'exec'), globals()); return True

# ================ the shell: rows of other people's rooms, open towards the middle, some lit
def _cell(k):
    a, b = PAPER[k % 8]; q = np.random.RandomState(k)
    def f(w):
        W_, H_, D_ = 8.6, 6.4, 4.4; lit = k % 4 != 3; pa = M('plaster', a, 3., .20 if lit else .05, dirt=.12); fl = [WOOD, KTILE, M('planks', '#8f5f3c', 1.8)][k % 3]
        w.box((0, -.3, 0), (W_ + .5, .3, D_), WOODD, top=fl, bevel=0); w.box((0, H_, 0), (W_ + .5, .3, D_), HULL, bevel=0); [w.box((s * (W_ / 2 + .1), 0, 0), (.3, H_, D_), pa, bevel=0) for s in (-1, 1)]; w.box((0, 0, -D_ / 2 + .1), (W_, H_, .2), pa, bevel=0)
        w.quad((-1.1, 1.6, -D_ / 2 + .22), (1.1, 1.6, -D_ / 2 + .22), (1.1, 4., -D_ / 2 + .22), (-1.1, 4., -D_ / 2 + .22), M('plain', '#ffcf86', 1, .55) if lit else M('plain', '#3a5878', 1, .12))
        if w.low: return
        w.box((0, 0, -D_ / 2 + .25), (W_, .25, .08), SKIRT, bevel=0); [w.box((x, 1.45, -D_ / 2 + .24), (.14, 2.7, .1), SKIRT, bevel=0) for x in (-1.15, 0, 1.15)]
        x = q.uniform(-3, -2); w.box((x, 0, -.6), (1.5, 3.4, 1.), WOODD, bevel=.04); w.box((2.4, 0, -.2), (2.2, .5, 1.6), M('plain', b, 1), bevel=.1); w.box((2.4, .5, -.9), (2.2, .8, .4), M('plain', b, 1), bevel=.1)
        w.lathe((0, H_ - 1.6, 0), [(.5, 0), (.25, .34), (.05, .4)], SKIRT, 10); w.dome((0, H_ - 1.55, 0), .2, -.16, LITW if lit else MILK, 8, 4)
    return f
for k in range(8): W.kind(f'cell{k}', _cell(k), far=900, near=44, big=True, occ=True, cast=False)
HATCH = 13.                                            # half as wide as the hatch in the south, in degrees
def shell():
    for y0, y1, a0, a1 in ((-14, 6, 0, 360), (6, 36, HATCH, 360 - HATCH), (36, 122, 0, 360)): W.lathe((0, 0, 0), [(R_HULL, y1), (R_HULL, y0)], HULL, 72, a0=a0, a1=a1)     # seen from inside
    W.lathe((0, 122, 0), [(0, 34), (40, 30), (78, 17), (R_HULL, 0)], HULL, 72, solid=False)
    step = 9.4 / (R_HULL - 2.6); n = int(2 * pi / step)
    for j in range(16):
        y = -.0 + j * 7.4
        for i in range(n):
            t = (i + (j % 2) * .5) * 2 * pi / n; dg = math.degrees(t) % 360
            if y < 36 and min(dg, 360 - dg) < HATCH + 3.4 and y + 7 > 6: continue
            if SR.rand() < .07: continue
            k = SR.randint(8); W.put(f'cell{k}', sin(t) * (R_HULL - 2.6), y, cos(t) * (R_HULL - 2.6), math.degrees(t) + 180, 1., np.clip(np.ones(3) * SR.uniform(.82, 1.06), 0, 1))
    for i in range(24): t = (i + .5) * pi / 12; W.beam((sin(t) * (R_HULL - .6), 36, cos(t) * (R_HULL - .6)), (sin(t) * (R_HULL - .6), 122, cos(t) * (R_HULL - .6)), 1., 1.2, RIB, solid=False)
    # the frame of the great hatch, and the night behind it
    for s in (-1, 1): t = math.radians(s * HATCH); box((sin(t) * R_HULL, 5.6, cos(t) * R_HULL), (1.6, 31, 1.6), RIB, a=s * HATCH, bevel=.12)
    t = np.radians(np.linspace(-HATCH, HATCH, 7)); [W.beam((sin(a) * R_HULL, y, cos(a) * R_HULL), (sin(b) * R_HULL, y, cos(b) * R_HULL), 1.6, 1.4, RIB) for a, b in zip(t, t[1:]) for y in (6, 36)]
    # the belly: things that fell off and were never picked up, round a hatch that stands open to the night
    W.lathe((0, 0, 0), [(R_HULL, 0), (BELLY, 0), (BELLY, -1.6)], HULL, 72); W.lathe((0, 0, 0), [(BELLY + .1, .0), (BELLY + .1, .5), (BELLY + 1.3, .5), (BELLY + 1.3, 0)][::-1], RIB, 72)
def middle():
    """the glass hall, seen from everywhere: its floor, its ribs, the chains it hangs by. The panes are drawn by the game"""
    W.lathe((0, HALL_Y, 0), [(4, -9), (15, -5.5), (HALL_R, -1.2), (HALL_R + 1, -.6), (HALL_R + 1, 0), (0, 0)], WOODD, 64)
    with W.set(solid=False):
        W.lathe((0, HALL_Y, 0), [(HALL_R + 1.1, -.5), (HALL_R + 1.4, .25), (HALL_R + .9, .4)], GLASSF, 64); W.lathe((0, HALL_Y - 9.6, 0), [(0, 0), (3, .1), (4, .7)], LITW, 24)
        A = [(HALL_R * cos(a), HALL_Y + 27 * sin(a)) for a in np.linspace(0, pi / 2 * .97, 9)]
        for i in range(16): t = i * pi / 8 + pi / 16; W.pipe([(sin(t) * r, y, cos(t) * r) for r, y in A], .22, GLASSF, 8)
        for r, y in A[2:7:2]: W.pipe([(sin(t) * r, y, cos(t) * r) for t in np.linspace(0, 2 * pi, 49)], .14, GLASSF, 6)
        W.lathe((0, HALL_Y + 26.6, 0), [(2.2, 0), (2.2, .6), (.8, 2.2), (.3, 5), (0, 5.4)], GLASSF, 24); W.pipe([(0, HALL_Y + 31, 0), (0, 150, 0)], .35, IRONG, 8)
        [W.pipe([(sin(t) * HALL_R, HALL_Y, cos(t) * HALL_R), (sin(t) * 74, 118, cos(t) * 74)], .16, IRONG, 6) for t in np.arange(8) * pi / 4 + pi / 8]     # none over the gate in the north
    with W.set(show=False, solid=True): W.lathe((0, 0, 0), [(HALL_R + 1, HALL_Y + 6)] + A[2:], HULL, 48); W.lathe((0, 0, 0), [(HALL_R + 1, HALL_Y), (HALL_R + 1, HALL_Y + 6)], HULL, 60, a0=187, a1=533)     # the panes: only by the door in the north
    W.light(0, HALL_Y + 15, 0, '#ffcd98', 120., 110.); [W.light(sin(t) * 16, HALL_Y + 4, cos(t) * 16, '#ffc070', 5., 26.) for t in np.arange(6) * pi / 3]; [way(sin(t) * r, HALL_Y + 1, cos(t) * r) for t in np.arange(8) * pi / 4 for r in (4, 14, 23)]
shell(); middle()

# ================ 1 the hatch
HY = 10.; floor(-18, 18, 64, 96, HY); E_('start', 0, HY + .05, 82, 180); E_('check', 0, HY, 82, 180, id='hatch', r=5); E_('van', 9, HY, 88, 205); bar([(-18, 96), (-18, 73.6)], HY); bar([(-18, 70.4), (-18, 64), (-3, 64)], HY); bar([(3, 64), (18, 64)], HY)
wind(0, 0, 58, 3., 12.4); [drop(x, HY + 16, z, 8.) for x, z in ((-11, 72), (11, 72), (0, 88))]
E_('vendor', -9, HY, 91, 160, id='hatch'); crates(-14, HY, 68, 20, (3, 2, 1), 'wwwsaw'); crates(13.6, HY, 79, 90, (2, 1), 'wwa'); crates(-6, HY, 93, 0, (3,), 'wsw')
# ================ 2 the hall of coats
wall(18, 60, 18, 78, HY, 8, paper(0), paper(1), [(10, 0, 3.4, 4.2)]); wall(56, 78, 56, 60, HY, 8, paper(2), paper(3), [(11, 0, 4, 4.4)]); wall(56, 60, 18, 60, HY, 8, paper(4), HULL, [(9, 1.2, 3, 3), (29, 1.2, 3, 3)]); wall(18, 78, 56, 78, HY, 8, paper(0), HULL)
floor(18, 56, 60, 78, HY, WOOD); box((37, HY + 8, 69), (38.6, .5, 18.6), HULL, bevel=.05); E_('door', 56, HY, 67, 90, id='coats', w=4, h=4.4); E_('check', 23, HY, 70, 90, id='coats', r=4)
if not part('coats'): [drop(x, HY + 8, 69, 2.6, 1.6) for x in (24, 31, 38, 45, 52)]
# ================ 3 to 6 the moves: belts and wind, frost and rings, the stair upside down, the short ride
if not part('moves'):
    floor(56, 76, 46, 72, HY); bar([(56, 60), (56, 46), (62.6, 46)], HY); bar([(67.4, 46), (76, 46), (76, 72), (56, 72)], HY); E_('check', 62, HY, 66, 200, id='belts', r=5); [drop(x, HY + 18, z, 9.) for x, z in ((62, 52), (71, 64))]; crates(71.6, HY, 69, 0, (3, 2), 'wwwam')
    belt('b1', 65, HY, 34, 180, 24., 4.2, 4.4, boxes=6.); floor(54, 82, 2, 22, HY); wind(70, HY, 7, 3., 14.6); crates(57, HY, 5, 90, (3, 1), 'wwsw'); drop(60, HY + 14, 12, 6.); [foe('sticker', x, HY, z, 0, 'coatbelt') for x, z in ((60, 14), (76, 16), (64, 8))]; foe('packer', 72, HY, 18, 0, 'coatbelt')
    FY1 = 22.; floor(56, 84, -24, -4, FY1); bar([(84, -11.6), (84, -4), (73.5, -4)], FY1); bar([(66.5, -4), (56, -4), (56, -24), (60.4, -24)], FY1); bar([(69.6, -24), (84, -24), (84, -16.4)], FY1); E_('zone', 70, FY1, -14, id='belts', size=[13.4, 8, 9.6], music='fight'); [drop(x, FY1 + 14, -14, 7.) for x in (61, 79)]
    for w_, L_ in enumerate(([('sticker', 63, -18), ('sticker', 77, -18), ('winder', 66, -10), ('winder', 74, -10)], [('blower', 60, -14), ('winder', 80, -14), ('winder', 78, -20), ('sticker', 64, -20)])): [foe(t, x, FY1, z, 0, 'belts', w_) for t, x, z in L_]
    E_('valve', 80, FY1 + .02, -14, 180, id='room1', after='belts', to=[65, -34]); room('room1', (65, FY1, -34), (9, 20), (30, 52, -24), 'room1', look=1); crates(59, FY1, -7, 0, (3, 1), 'wawm')
    floor(44, 74, -66, -44, FY1, SNOWF); bar([(60.4, -44), (44, -44), (44, -57)], FY1); bar([(44, -63.6), (44, -66), (74, -66), (74, -44), (69.6, -44)], FY1); E_('check', 64, FY1, -48, 210, id='frost', r=5); crates(70, FY1, -62, 40, (3, 2), 'wwwaw'); drop(60, FY1 + 14, -55, 7., c='#dfeaff'); foe('blower', 54, FY1, -58, 60, 'cold'); foe('winder', 58, FY1, -62, 60, 'cold')
    from scipy.interpolate import CubicSpline
    P_ = np.array([(48, 21.9, -60), (43, 21.2, -63.5), (30, 17.4, -78), (8, 13.4, -88), (-12, 10.6, -87), (-24, 9., -80.6), (-31, 8.2, -78)], float); t_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P_, axis=0), axis=1))]; S_ = CubicSpline(t_, P_)(np.linspace(0, t_[-1], 60)); SW = 3.
    for a, b in zip(S_, S_[1:]):
        n = [np.cross(d / np.linalg.norm(d), V(0, 1, 0)) for d in (b - a,)][0]; n /= np.linalg.norm(n); prof = [(-SW - .5, 1.), (-SW + .4, .25), (-SW / 2, 0), (SW / 2, 0), (SW - .4, .25), (SW + .5, 1.)]
        for (u0, h0), (u1, h1) in zip(prof, prof[1:]): P = [a + n * u0 + V(0, h0, 0), a + n * u1 + V(0, h1, 0), b + n * u1 + V(0, h1, 0), b + n * u0 + V(0, h0, 0)]; W.quad(*P, SNOWF); W.quad(*[q - V(0, .3, 0) for q in P[::-1]], HULL, solid=False)
    E_('slide', 0, 0, 0, id='sh', pts=np.round(S_, 2).tolist(), w=SW, jumps=[]); [way(*(q + V(0, 1, 0))) for q in S_[::4]]
    floor(-48, -29, -88, -68, 8.); sheet((-47.7, 8 + 8, -78), (1, 0, 0), (0, 1, 0), 8, 16.4, back=.3); hard(-49.5, -48.05, 8, 24, -82, -74); drop(-38, 22, -78, 7.)
    floor(-66, -48.04, -80, -60, 24.); bar([(-48.1, -73.4), (-48.1, -60), (-53, -60)], 24.); bar([(-61, -60), (-66, -60), (-66, -80), (-48.1, -80)], 24.); E_('check', -52, 24, -70, 300, id='rings', r=5); foe('floater', -58, 24, -66, 0, 'edge'); foe('winder', -60, 24, -74, 0, 'edge'); foe('winder', -62, 24, -64, 0, 'edge'); crates(-63.6, 24, -77.6, 0, (3, 1), 'wwas'); drop(-57, 38, -70, 7.)
    E_('valve', -55, 24.02, -76, 0, id='room2', to=[-68, -44]); room('room2', (-68.6, 35.5, -44.6), (8, 14), (-30, 60, -40), 'room2', look=4, hooks=['k1', 'k2']); E_('hook', -64.4, 33, -51.2, id='k1', len=6.2); E_('hook', -72.8, 29, -37, id='k2', len=6.2)
    floor(-94, -70, -30, -6, 20.); bar([(-70, -20), (-70, -6), (-93, -6)], 20.); bar([(-93.6, -16), (-93.6, -30), (-84, -30)], 20.); E_('check', -80, 20, -24, 0, id='stairs', r=5); drop(-78, 38, -18, 8.); crates(-73, 20, -9, 0, (2, 2, 1), 'wwaws'); [foe(t, x, 20, z, 0, 'stairs0') for t, x, z in (('sticker', -86, -14), ('shaker', -80, -12), ('sticker', -74, -14))]
    sheet((-93.6, 20 + 6, -11), (1, 0, 0), (0, 1, 0), 9, 12.); hard(-95, -94, 20, 32, -16, -6); sheet((-88.6, 32, 4), (0, -1, 0), (0, 0, 1), 10, 39)
    FY2 = 20.; floor(-92, -66, 22, 42, FY2); bar([(-82.6, 42), (-92, 42), (-92, 34)], FY2); bar([(-92, 30), (-92, 22), (-66, 22), (-66, 42), (-73.4, 42)], FY2); hard(-92.2, -66, FY2 - 1, FY2 - .7, 22, 42); E_('zone', -78, FY2, 31, id='stairs', size=[12, 8, 9], music='fight'); [drop(x, FY2 + 16, 32, 8.) for x in (-86, -72)]
    for w_, L_ in enumerate(([('floater', -84, 36), ('floater', -72, 36), ('packer', -80, 38), ('packer', -76, 38)], [('shaker', -72, 28), ('floater', -86, 30), ('sticker', -80, 26), ('sticker', -70, 38)])): [foe(t, x, FY2, z, 180, 'stairs', w_) for t, x, z in L_]
    UP3 = 18.; E_('lift', -78, FY2 + .02, 47, id='room3', size=[9, .5, 9], to=[0, UP3, 0], T=1); E_('valve', -78, FY2 + .04, 47, 180, id='room3', lift='room3', after='stairs')
    with W.set(group='own:room3', solid=False), W.at(-78, FY2, 47): box((0, -.5, 0), (9, .5, 9), WOODD, top=KTILE, bevel=.03)
    GY = FY2 + UP3; floor(-90, -66, 52, 66, GY); bar([(-82.6, 52), (-90, 52), (-90, 66), (-66, 66)], GY); bar([(-73.4, 52), (-66, 52), (-66, 56)], GY); E_('check', -72, GY, 57, 90, id='ride', r=5); drop(-80, GY + 12, 60, 6.); crates(-87, GY, 55, 90, (2, 2), 'wsaw'); E_('board', -72, GY, 61, 90)
    RW = 4.6; RIDE = [(-66, GY, 61), (-60, GY, 63.6), (-44, GY + .6, 74.6), (-22, GY - 1.6, 84), (0, GY + 1.4, 87.4), (24, GY + .4, 84), (42, GY + 2, 73), (47, GY + 2, 68.6)]; t_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.array(RIDE), axis=0), axis=1))]; Q_ = CubicSpline(t_, np.array(RIDE))(np.linspace(0, t_[-1], 54)); N_ = np.gradient(Q_, axis=0); N_[:, 1] = 0; N_ = np.cross(N_ / np.linalg.norm(N_, axis=1, keepdims=True), V(0, 1, 0))
    for i, (a, b) in enumerate(zip(Q_, Q_[1:])):
        A, B, C, D = a - N_[i] * RW, a + N_[i] * RW, b + N_[i + 1] * RW, b - N_[i + 1] * RW; u = V(0, 1, 0); W.quad(A, B, C, D, WOOD); W.quad(*[q - u * .4 for q in (D, C, B, A)], WOODD, solid=False); W.quad(*[q + u * 6 for q in (D, C, B, A)], k := paper(i // 7)); W.quad(*[q + u * 6.3 for q in (A, B, C, D)], HULL, solid=False)
        for p, q in ((A, D), (C, B)): W.quad(p, q, q + u * 6, p + u * 6, k); W.quad(q, p, p + u * 6, q + u * 6, HULL, solid=False)
        if i % 7 == 3: W.light(*(a + u * 3), '#ffc98a', 2., 12.); way(*(a + u))
    E_('dash', 0, 0, 0, id='ride', to=[49, GY + 2, 66], r=7.)
# ================ 7 the clocks: what comes before the ballroom, and the ballroom
KY = 40.; floor(44, 74, 48, 72, KY); E_('check', 62, KY, 62, 180, id='clocks', r=5); E_('vendor', 71, KY, 66, -120, id='clocks'); crates(47, KY, 51.6, 0, (3, 1), 'wwsw'); [drop(x, KY + 14, 60, 7.) for x in (52, 68)]
BX, BZ_, BR = 60., 28., 16.          # the ballroom: its middle and how far one can walk in it
if not part('doorman'):
    floor(42, 78, 10, 48, KY); bar([(42, 48), (42, 10), (56, 10)], KY); bar([(64, 10), (78, 10), (78, 48)], KY); E_('zone', BX, KY, BZ_, id='ball', size=[BR, 12, BR], round=1, music='fight'); E_('door', BX, KY, 10, 0, id='ballout', w=8, h=4); [drop(x, KY + 18, z, 8., 3.) for x in (50, 70) for z in (19, 37)]
    for w_, L_ in enumerate(([('shaker', 52, 20), ('winder', 68, 20), ('winder', 60, 16), ('blower', 70, 32)], [('lifter', 60, 18), ('floater', 50, 24), ('floater', 70, 24)])): [foe(t, x, KY, z, 0, 'ball', w_) for t, x, z in L_]
    grind('line', [[60, KY + 1.2, 8.4], [60, KY + 2.6, 2], [66, KY + 8, -8], [76, KY + 11, -18], [76, KY + 11, -28], [66, KY + 8, -36], [60, KY + 6., -41.4]])
# ================ 8 Hob's own house, stuck on at the very edge
OY = 44.
if not part('house'):
    floor(36, 70, -74, -42, OY); E_('check', 60, OY, -46, 200, id='house', r=5); E_('zone', 52, OY, -57, id='shop', size=[12.6, 8, 12.6], round=1, music='fight'); [drop(x, OY + 14, z, 7.) for x, z in ((44, -50), (62, -66))]; crates(66, OY, -70, 40, (3, 2, 1), 'wwwasw')
    for w_, L_ in enumerate(([('mover', 48, -66), ('mover', 56, -66), ('sticker', 44, -60), ('blower', 62, -58)], [('lifter', 52, -68), ('winder', 44, -64), ('winder', 60, -64), ('shaker', 42, -54)])): [foe(t, x, OY, z, 0, 'shop', w_) for t, x, z in L_]
    E_('door', 36, OY, -56, 90, id='out', w=5, h=3.6); E_('valve', 41, OY + .02, -62, 90, id='out', opens='out', after='shop'); bar([(36, -58.5), (36, -74), (70, -74), (70, -42), (66, -42)], OY); bar([(54, -42), (36, -42), (36, -53.5)], OY)
    # from there in to the glass hall: a stair out of everybody's stairs
    ramp((36, OY, -56), (12, 38, -57), 5); floor(2, 12, -62, -52, 38.); ramp((7, 38, -52), (1.5, HALL_Y, -33), 5); floor(-5, 8, -33, -25.6, HALL_Y); [drop(x, y, z, 6.) for x, y, z in ((7, 50, -57), (1, 40, -31))]
E_('check', 1, HALL_Y, -30, 0, id='door', r=4)
if not part('stowe'): E_('zone', 0, HALL_Y, 0, id='boss', size=[23, 14, 23], round=1, boss='ship_boss', music='boss')
# ================ the belly: to look around in, and up again
if not part('belly'):
    [foe(t, x, 0, z, 0, 'belly') for t, x, z in (('packer', 30, 60), ('packer', 34, 58), ('mover', 52, 40), ('sticker', -36, 56), ('sticker', -40, 52), ('packer', -60, 30), ('winder', -62, -20), ('winder', -58, -24), ('mover', 60, -30))]
    [crates(sin(t) * 66, 0, cos(t) * 66, math.degrees(t), (3, 1), 'wwaw') for t in np.radians((25, 70, 115, 160, 205, 250, 300, 340))]; [W.light(sin(t) * 64, 7, cos(t) * 64, '#ffb870', 5., 30.) for t in np.arange(12) * pi / 6]; [way(sin(t) * r, 1, cos(t) * r) for t in np.arange(24) * pi / 12 for r in (44, 66, 88)]
def cage(id, x, z, a, to, by=None):
    """a lift out of somebody's block of flats: it stands at the edge of a floor and goes down to the belly. The game moves the cabin (src/places/ship_make.js); the rails it hangs on stay"""
    E_('elevator', x, 0, z, a, id=id, to=to, **({'by': by} if by else {})); BR = M('panel', '#c98b3a', 1.4, wear=.35, dirt=.2)
    with W.set(group='own:lift_' + id, solid=False), W.at(x, 0, z, a):
        box((0, -.16, 0), (2.9, .16, 2.9), WOODD, top=WOOD, bevel=.03); box((0, 2.75, 0), (2.96, .15, 2.96), BR, bevel=.05); box((0, 2.9, 0), (1.5, .16, 1.5), WOODD, bevel=.04); [box((x_, 0, z_), (.10, 2.75, .10), BR, bevel=0) for x_ in (-1.4, 1.4) for z_ in (-1.4, 1.4)]
        for p, q in (((-1.4, 1.4), (1.4, 1.4)), ((-1.4, -1.4), (-1.4, 1.4)), ((1.4, -1.4), (1.4, 1.4))): W.pipe([(p[0], 1.08, p[1]), (q[0], 1.08, q[1])], .05, BR, 8); W.pipe([(p[0], .12, p[1]), (q[0], .12, q[1])], .03, BR, 6); [W.pipe([(p[0] + (q[0] - p[0]) * t, .12, p[1] + (q[1] - p[1]) * t), (p[0] + (q[0] - p[0]) * t, 1.08, p[1] + (q[1] - p[1]) * t)], .02, BR, 6) for t in np.linspace(.12, .88, 7)]
        W.lathe((0, 2.44, 0), [(.30, 0), (.30, .10), (.12, .22), (.12, .31)], LITW, 16)
    with W.set(solid=False), W.at(x, 0, z, a):
        for s in (-1, 1): W.beam((s * .9, 0, 1.75), (s * .9, to + 4.2, 1.75), .16, .20, RIB)
        [W.beam((-.9, y, 1.75), (.9, y, 1.75), .10, .12, RIB) for y in np.arange(1.2, to + 4.2, 2.4)]; W.beam((-1.2, to + 4.2, 1.75), (1.2, to + 4.2, 1.75), .34, .34, RIB)
    t = math.radians(a); [W.light(x - sin(t) * 2.4, y + 3, z - cos(t) * 2.4, '#ffcf96', 4.5, 13.) for y in (0, to)]; way(x - sin(t) * 3, 1, z - cos(t) * 3)
cage('east', 86, -14, 90, 22, 'room1'); cage('west', -96, 32, 270, 20, 'room2'); cage('belts', 73, 24, 0, HY, 'check:belts')      # whoever falls off the belts is back beside them at once
cage('home', -19.6, 72, 270, HY)       # this one always goes: whoever falls down here before the other two come has a way back to the start
part('base'); part('lost')
W.box_, W.high_ = 36., 18.; E_('hides', 0, 0, 0, own=1, L=[b for b in HIDES if (b[1] - b[0]) * (b[5] - b[4]) > 90] + [[18.4, 55.6, HY + 8.05, HY + 8.45, 60.4, 77.6], [-18.5, 18.5, HALL_Y - .7, HALL_Y - .1, -18.5, 18.5]])

# ================ done
RT = np.array(ROUTE, float)
def near(c):
    from scipy.spatial import cKDTree
    return np.maximum(cKDTree(RT).query(c)[0] - 9, 0)
def dry(path):
    sol = [p for p in W.P if p['solid']]; col = np.concatenate([p['v'][p['t']] for p in sol]).astype(np.float32); cl = np.concatenate([np.full(len(p['t']), p['tag'] if p.get('tag') is not None else p['layer'] if p['layer'] < 16 else 15) for p in sol]).astype(np.uint8)
    good = np.linalg.norm(np.cross(col[:, 1] - col[:, 0], col[:, 2] - col[:, 0]), axis=1) > 1e-6; col, cl = col[good], cl[good]; B = bytearray(col.tobytes()); o = len(B); B.extend(cl.tobytes())
    J = dict(ents=W.ents, life={}, chunks=[], kinds=[], col=dict(p=[0, int(col.size)], l=[o, int(cl.size)])); h = json.dumps(J, default=float).encode(); h += b' ' * (-len(h) % 4); open(path, 'wb').write(struct.pack('<I', len(h)) + h + bytes(B))
    print(path, 'solid', len(col), 'drawn', sum(len(p['t']) for p in W.P), 'crates', sum(e['k'] == 'crate' for e in W.ents), 'lost', sum(e['k'] == 'lost' for e in W.ents), {k: len(q['at']) for k, q in W.kinds.items() if q['at']})
if __name__ == '__main__':
    if DRY: dry('/tmp/ship-dry.bin'); sys.exit()
    from PIL import Image
    Image.fromarray(np.zeros((64, 64), np.uint8)).save('public/ship_sea.png')
    W.finish('ship', fine=1.8 if QUICK else 1.4, coarse=16 if QUICK else 11., near=near, rays=16 if QUICK else 96, light=dict(az=180, el=20, sun=[0, 0, 0], sunI=0, sky=[.02, .03, .05], glow=(6., 5., 3.4), air=.75, mist=((.085, .062, .044), (.045, .060, .095), 40.)), probe=((-108, -4, -108), (108, 74, 108), 9. if QUICK else 6.))
