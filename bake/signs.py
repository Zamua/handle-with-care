"""Every word that stands on something in a place: text() (quay.py) and text2() (letters.py) both end up in put(). Letters are cut from real typefaces (bake/fonts, all under the Open Font License; only shapes go
into the game, no font files) and made the way the thing would be made: painted with a shade, cut from wood or tin, sprayed through a stencil, carved, chalked, lit from inside, set with bulbs.
Which one a word gets: its own style=, else WORDS, else the place it is baked for (PLACES). python3 bake/signs.py out.png -> a sheet of all of them. LOG keeps what was put where (SIGNLOG=file writes it down)."""
import json, math, os, sys
import numpy as np, shapely, shapely.geometry as sg, shapely.affinity as sa
from shapely.ops import unary_union
from worldkit import M
FONTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts'); _f, _g = {}, {}; LOG = []
# font, how it is made, big and small letters as written or Like This, how much paint is gone, and what else the way of making it needs
STYLES = dict(
    shop=dict(f='chonburi', how='shade', wear=.25, shade='#a83a28'), slab=dict(f='alfaslab', how='shade', wear=.3, shade='#1d2b3c'), script=dict(f='oleo', how='shade', title=True, wear=.2, shade='#8e2f22'),
    boat=dict(f='bevan', how='shade', wear=.35, shade='#a83a28'), wood=dict(f='bevan', how='cut', wear=.3), tin=dict(f='elsie', how='cut', wear=.15, metal=True),
    stencil=dict(f='stencil', how='flat', wear=.55), number=dict(f='alfaslab', how='flat', wear=.35), carve=dict(f='ribeye', how='carve', wear=.2), hill=dict(f='germania', how='cut', wear=.3),
    burn=dict(f='ribeye', how='flat', wear=.15), circus=dict(f='rye', how='shade', wear=.2, shade='#2c4a66'), bulbs=dict(f='alfaslab', how='bulbs', wear=.15), stage=dict(f='alfaslab', how='shade', wear=.12, shade='#3a1210'),
    lit=dict(f='bowlby', how='lit'), deco=dict(f='limelight', how='lit'), chalk=dict(f='chalk', how='flat', skin='plain'), brush=dict(f='rammetto', how='flat', wear=.3), plate=dict(f='staat', how='flat', wear=.35), poster=dict(f='rye', how='shade', wear=.15, shade='#1f3550'))
PLACES = dict(quay='shop', home='shop', dawn='shop', wood='carve', hall='lit', hall_gear='number', snow='hill', cloud='circus', works='plate', ship='tin')
WORDS = {'STOWE': 'stencil', 'WE MOVE HOMES': 'stencil', 'PQ': 'number', 'SHUT': 'brush', 'OFFICE': 'deco', 'CAFE': 'deco', 'HATS': None, 'SCHOOL': 'lit', 'ENGINES': 'tin'}
PLACE = os.path.basename(sys.argv[0]).replace('.py', '') if sys.argv else ''
def ttf(k):
    """the same letters for pictures (surf_art.py, city_signs.py)"""
    if os.path.exists(f'{FONTS}/{k}.ttf'): return f'{FONTS}/{k}.ttf'
    q = f'/tmp/{k}.ttf'
    if not os.path.exists(q): from fontTools.ttLib import TTFont; F = TTFont(f'{FONTS}/../../pwa/{k}.woff2'); F.flavor = None; F.save(q)
    return q
def font(k):
    if k not in _f:
        from fontTools.ttLib import TTFont
        F = TTFont(f'{FONTS}/{k}.ttf'); G = F.getGlyphSet(); from fontTools.pens.boundsPen import BoundsPen; b = BoundsPen(G); G[F.getBestCmap()[ord('H')]].draw(b); _f[k] = (F.getBestCmap(), G, b.bounds[3])
    return _f[k]
def glyph(k, ch):
    """a letter as a shape, its capitals one unit high, and how far it is to the next one"""
    if (k, ch) not in _g:
        from fontTools.pens.recordingPen import DecomposingRecordingPen
        cm, G, cap = font(k); n = cm[ord(ch)]; p = DecomposingRecordingPen(G); G[n].draw(p); C, c = [], []
        for op, a in p.value:
            if op == 'moveTo': c = [a[0]]
            elif op == 'lineTo': c.append(a[0])
            elif op in ('qCurveTo', 'curveTo'):
                if a[-1] is None: q0 = tuple(np.add(a[0], a[-2]) / 2); c = [q0]; a = (*a[:-1], q0)       # a round one without a corner anywhere
                if op == 'qCurveTo': pts = list(a); S = [(pts[i], tuple((np.add(pts[i], pts[i + 1]) / 2)) if i < len(pts) - 2 else pts[-1]) for i in range(len(pts) - 1)]
                else: S = [a]
                for s in S:
                    q = np.array([c[-1], *s], float); bend = np.linalg.norm(np.diff(q, axis=0), axis=1).sum() / cap; m = max(2, min(7, round(bend * 9)))
                    for t in np.linspace(0, 1, m + 1)[1:]: w = [(1 - t) ** 2, 2 * t * (1 - t), t * t] if len(q) == 3 else [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3]; c.append(tuple(np.dot(w, q)))
            elif op in ('closePath', 'endPath') and len(c) > 2: C.append(np.array(c) / cap); c = []
        area = [np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]) for q in C]; o = sg.Polygon()
        if C: s = np.sign(area[int(np.argmax(np.abs(area)))]); o = unary_union([sg.Polygon(q).buffer(0) for q, a in zip(C, area) if a * s > 0]); h = [sg.Polygon(q).buffer(0) for q, a in zip(C, area) if a * s < 0]; o = o.difference(unary_union(h)) if h else o
        _g[k, ch] = (o.simplify(.006), G[n].width / cap)
    return _g[k, ch]
def word(t, k, h, room):
    """the whole word round 0, 0, not wider than room"""
    x, o = 0, []
    for ch in t:
        g, a = glyph(k, ch)
        if not g.is_empty: o.append(sa.translate(g, x))
        x += a * 1.03
    P = unary_union(o); a, b, c, d = P.bounds; f = min(1, room / ((c - a) * h)); fx = h * f; fy = h * min(1, f / .84); return sa.scale(sa.translate(P, -(a + c) / 2, -.5).simplify(.018 if h < .45 else .010 if h < 1 else .006), fx, fy, origin=(0, 0)), fy      # small words need fewer corners
def lay(W, g, z, m, **k):
    """a flat shape at z"""
    vs, ts = [], []
    for p in getattr(g, 'geoms', [g]):
        if p.is_empty or p.geom_type != 'Polygon' or p.area < 1e-7: continue
        for q in shapely.constrained_delaunay_triangles(p).geoms: v = np.array(q.exterior.coords)[:3]; s = (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0]); ts.append([len(vs), len(vs) + 1, len(vs) + 2]); vs.extend(v if s > 0 else v[::-1])
    if vs: v = np.array(vs); W.mesh(np.c_[v, np.full(len(v), z) if np.isscalar(z) else z(v)], ts, v, m, n=np.tile([0., 0, 1], (len(v), 1)) if np.isscalar(z) else None, solid=False, keep=True, **k)
def rings(g):
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type == 'Polygon' and not p.is_empty: yield from (np.array(q.coords) for q in [shapely.geometry.polygon.orient(p).exterior, *shapely.geometry.polygon.orient(p).interiors])
def sides(W, g, z0, z1, m):
    """the edge of a thick letter"""
    v, t, u, n = [], [], [], []
    for q in rings(g):
        L = 0
        for a, b in zip(q, q[1:]): d = b - a; l = np.linalg.norm(d); i = len(v); v += [(*a, z0), (*b, z0), (*b, z1), (*a, z1)]; n += [(d[1] / (l + 1e-9), -d[0] / (l + 1e-9), 0)] * 4; u += [(L, 0), (L + l, 0), (L + l, z1 - z0), (L, z1 - z0)]; t += [[i, i + 1, i + 2], [i, i + 2, i + 3]]; L += l
    if v: W.mesh(v, t, u, m, n=np.array(n), solid=False, keep=True)
def thick(W, g, z, d, face, edge):
    """a letter cut from a board, its edge broken so that it catches the light"""
    b = min(d * .45, math.sqrt(g.area) * .02); inn = g.buffer(-b, join_style='mitre'); inn = inn if inn.area > g.area * .4 else g; b = b if inn is not g else 0; sides(W, g, z, z + d - b, edge); lay(W, inn, z + d, face)
    if b: B = g.boundary; lay(W, g.difference(inn), lambda v: np.where(shapely.distance(shapely.points(v), B) < b * .3, z + d - b, z + d), face)
def sweep(g, dx, dy):
    """where a letter goes when it is pushed"""
    o = [g, sa.translate(g, dx, dy)]
    for q in rings(g): o += [sg.Polygon([a, b, b + (dx, dy), a + (dx, dy)]).buffer(0) for a, b in zip(q, q[1:])]
    return unary_union([p for p in o if p.area > 0])
def clean(g, e):
    """without splinters"""
    return unary_union([p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.buffer(-e).area > 0]).simplify(e * .6)
def put(W, t, c, h, m, a=0, out=.02, style=None, room=None, **k):
    """middle at c, capitals h high, reading along +x as seen from +z. m: its paint, and with glow how much of it shines by itself"""
    n = style or (WORDS.get(t.strip()) or ('number' if t.replace(' ', '').isdigit() else PLACES.get(PLACE, 'shop'))); S = {**STYLES[n], **k}; room = room or max(len(t) * .86 * h, .8 * h); t = ' '.join(t.split()) if S['how'] != 'flat' else t; g, h = word(t.title() if S.get('title') else t, S['f'], h, room)
    if W.show and not W.low: LOG.append((t, n, W.world(*c), W.yaw(a), round(h, 3), W.group))
    p = lambda tint, glow=0., wear=S.get('wear', 0.): M(S.get('skin', 'paintwood'), tint, 2.1, glow, wear=wear, dirt=.1); hx = lambda q: '#%02x%02x%02x' % tuple(int(round(min(1, max(0, v)) * 255)) for v in q); own = hx(m.tint); dark = hx(m.tint * .42); how = S['how']
    with W.at(*c, a):
        if W.low: return lay(W, g.simplify(h * .03), out, M('plain', own, 2, m.glow * .5))
        if how == 'flat': lay(W, g, out, p(own, m.glow * .4))
        elif how == 'shade':        # a sign painter's word: the letter, its shade to the lower left, a thin dry line between them
            s = h * .085; gap = g.buffer(h * .018, quad_segs=1, join_style='mitre', mitre_limit=1.5); lay(W, g, out, p(own, m.glow * .35)); lay(W, clean(sweep(gap, -s, -s).simplify(h * .012).difference(gap), h * .008), out, p(S['shade'], m.glow * .12))
        elif how == 'carve':        # cut into the board and painted: dark where the upper edge throws its shadow
            e = h * .045; lit = g.intersection(sa.translate(g, e, -e)); lay(W, lit, out, p(own, m.glow * .35)); lay(W, g.difference(lit), out, M('plain', '#17130f')); lay(W, sa.translate(g, e * .6, -e * .6).difference(g), out, p(hx(m.tint * .8 + .1), 0))
        elif how == 'cut': d = max(.025, h * .11); thick(W, g, out - .015, d, M('steel', own, 1.3, wear=S['wear']) if S.get('metal') else p(own, m.glow * .3), M('steel', dark, 1.3) if S.get('metal') else p(dark))
        elif how in ('lit', 'bulbs'):
            d = max(.04, h * .14); tin = M('panel', '#3a3f48', 1.6, wear=.3) if how == 'lit' else M('paintwood', S.get('edge', '#8e2f22'), 1.6, wear=.2); rim = g.buffer(h * .035, join_style='mitre', mitre_limit=2); sides(W, rim, out - .015, out + d, tin); sides(W, sa.scale(g, 1, 1), out + d, out + d * .6, tin); lay(W, rim.difference(g), out + d, tin); lay(W, g, out + d * .6, M('plain', own, 2, max(.35, m.glow * .9)) if how == 'lit' else p(own, m.glow * .25))
            if how == 'bulbs':
                line = g.buffer(-min(h * .062, math.sqrt(g.area) * .03)); at = []
                for q in rings(line):
                    q = sg.LinearRing(q) if len(q) > 3 else None
                    if q is None: continue
                    k_ = max(1, int(q.length / (h * .15)))
                    for i in range(k_):
                        x, y = q.interpolate((i + .5) / k_, normalized=True).coords[0]
                        if all((x - u) ** 2 + (y - v) ** 2 > (h * .105) ** 2 for u, v in at): at.append((x, y))
                r = h * .034; b = M('plain', '#fff0b8', 2, .9); w = np.linspace(0, 2 * np.pi, 7)[:-1]; v, t_, u = [], [], []
                for x, y in at: i = len(v); v += [(x + math.cos(o) * r, y + math.sin(o) * r, out + d * .62) for o in w] + [(x, y, out + d * .62 + r * 1.5)]; u += [(0, 0)] * 7; t_ += [[i + j, i + (j + 1) % 6, i + 6] for j in range(6)]
                if v: W.mesh(v, t_, u, b, solid=False, keep=True)
def frame(W, c, w, h, m, a=0, out=.02, line=None, notch=.0):
    """a painted line round the edge of a board, its corners cut in"""
    l = line or h * .035; n = notch or h * .10; o = sg.box(-w / 2, -h / 2, w / 2, h / 2)
    for x in (-1, 1):
        for y in (-1, 1): o = o.difference(sg.Point(x * w / 2, y * h / 2).buffer(n, 3))
    with W.at(*c, a): lay(W, o.difference(o.buffer(-l, join_style='mitre')), out, m)
def shape(kind, w, h):
    """the outline of a board: plain, notch (corners cut in), round (ends), arch (higher in the middle), swallow (a ribbon), tag (one pointed end)"""
    o = sg.box(-w / 2, -h / 2, w / 2, h / 2); n = min(w, h) * .16
    if kind == 'notch':
        for x in (-1, 1):
            for y in (-1, 1): o = o.difference(sg.Point(x * w / 2, y * h / 2).buffer(n, 3))
    elif kind == 'round': o = o.buffer(-n * 1.6).buffer(n * 1.6, 3)
    elif kind == 'arch': u = np.linspace(-1, 1, 15); o = sg.Polygon([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h * .36)] + [(-x * w * .36, h * .36 + h * .30 * math.sqrt(max(0, 1 - x * x))) for x in u] + [(-w / 2, h * .36)])
    elif kind == 'swallow': o = sg.Polygon([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2 - h * .3, 0), (w / 2, h / 2), (-w / 2, h / 2), (-w / 2 + h * .3, 0)])
    elif kind == 'tag': o = sg.Polygon([(-w / 2, -h / 2), (w / 2 - h * .5, -h / 2), (w / 2, 0), (w / 2 - h * .5, h / 2), (-w / 2, h / 2)])
    return o
def made(W, t, c, h, back, ink, a=0, style=None, kind='notch', both=False, w=None, hb=None, line=None, wood='#6b4630', turn=False, **k):
    """a whole sign: a board cut to shape with its edge of bare wood, a painted line round it and the word, middle at c. both: the word on the back too. turn: a tag that points to the left"""
    S = STYLES[style or PLACES.get(PLACE, 'shop')]; w = w or len(t) * h * .86 + h * 1.3; hb = hb or h * 1.75; o = shape(kind, w, hb); o = sa.scale(o, -1, 1, origin=(0, 0)) if turn else o; d = max(.05, h * .16); f = M('paintwood', back, 1.7, wear=.3, dirt=.15); e = M('planks', wood, 1.2, wear=.3)
    with W.at(*c, a):
        if W.low: lay(W, o, d / 2, M('plain', back)); both and _turned(W, lambda: lay(W, sa.scale(o, -1, 1, origin=(0, 0)), d / 2, M('plain', back)))
        else:
            for z in (0, 180) if both else (0,):
                q = o if not z else sa.scale(o, -1, 1, origin=(0, 0)); r = q.buffer(-hb * .085); l = q.buffer(-hb * .125)
                with W.at(a=z): sides(W, q, 0 if both else -d / 2, d / 2 - .012, e); lay(W, q.difference(q.buffer(-.012)), lambda v, B=q.boundary: np.where(shapely.distance(shapely.points(v), B) < .004, d / 2 - .012, d / 2), e); lay(W, q.buffer(-.012).difference(r), d / 2, f); lay(W, l, d / 2, f); lay(W, r.difference(l), d / 2, M('paintwood', line or ink, 1.7, wear=.3))
            if not both: _turned(W, lambda: lay(W, sa.scale(o, -1, 1, origin=(0, 0)), d / 2, e))
        x = (-1 if turn else 1) * (-hb * .10 if kind == 'tag' else 0); y = -hb * (.09 if kind == 'arch' else .02); h = h * .88 if kind == 'arch' else h
        for z in (0, 180) if both else (0,):
            with W.at(a=z): put(W, t, (x if not z else -x, y, 0), h, M('plain', ink, 2, k.get('glow', .3)), 0, d / 2 + .006, style, room=w - hb * (.55 if kind in ('notch', 'round') else .8 if kind == 'tag' else .4), **{q: v for q, v in k.items() if q != 'glow'})
def deep(c): v = M('plain', c).tint * .3; return '#%02x%02x%02x' % tuple(int(q * 255) for q in v)
def _turned(W, f):
    with W.at(a=180): f()
def star(W, c, r, m, a=0, out=.02, n=5, k=.45, turn=90):
    q = [(math.cos(math.radians(turn + i * 180 / n)) * r * (1 if i % 2 == 0 else k), math.sin(math.radians(turn + i * 180 / n)) * r * (1 if i % 2 == 0 else k)) for i in range(2 * n)]
    with W.at(*c, a): lay(W, sg.Polygon(q), out, m)
def sale(W, c, a=0, w=4.3, h=2.44):
    """the printed poster at the end of the mountains: BIG SALE today, in the clouds. A house goes up under a balloon while the clouds wait"""
    ink = lambda k, wear=.12, **q: M('paintwood', k, 2.6, wear=wear, **q); RED, NAVY, GOLD, CREAM = '#c8402f', '#1f3550', '#e2a33a', '#f8ecc9'; X, Y = w / 2, h / 2
    def f(g, m): lay(W, g, .02, m)
    with W.at(*c, a):
        page = sg.box(-X, -Y, X, Y); sky = sg.box(-X + .12, -Y + .12, X - .12, Y - .12); rim = sky.difference(sky.buffer(-.045, join_style='mitre')); sky = sky.buffer(-.045, join_style='mitre'); f(page.difference(sky).difference(rim), ink(CREAM)); f(rim, ink(RED))
        mid = (1.42, .20); rays = unary_union([sg.Polygon([mid, (mid[0] + 6 * math.cos(q - .105), mid[1] + 6 * math.sin(q - .105)), (mid[0] + 6 * math.cos(q + .105), mid[1] + 6 * math.sin(q + .105))]) for q in np.arange(0, 6.28, math.pi / 7.5)]).intersection(sky)
        cl = unary_union([sg.Point(x, -Y + .165 + y).buffer(r, 8) for x, y, r in ((-1.95, .02, .30), (-1.55, .06, .34), (-1.12, .0, .26), (-.7, .04, .30), (-.28, .0, .25), (.16, .05, .31), (.62, .0, .27), (1.02, .03, .30), (1.45, .0, .25), (1.86, .06, .32))]).intersection(sky)
        # the balloon and its house
        bx, by, r = 1.42, .50, .50; T = np.linspace(0, 2 * math.pi, 49); bag = sg.Polygon([(bx + r * math.sin(t) * (1 if math.cos(t) > 0 else (1 - .42 * math.cos(t) ** 2 * abs(math.cos(t)))), by + r * math.cos(t) * (1 if math.cos(t) > 0 else 1.18)) for t in T]); inner = sa.scale(bag, .62, 1.02, origin=(bx, by)); core = sa.scale(bag, .24, 1.02, origin=(bx, by)); hx, hy = bx, -.50
        wall = sg.box(hx - .25, hy - .17, hx + .25, hy + .16); roof = sg.Polygon([(hx - .34, hy + .14), (hx + .34, hy + .14), (hx + .19, hy + .36), (hx - .19, hy + .36)]); chim = sg.box(hx + .10, hy + .34, hx + .19, hy + .47); door = sg.box(hx - .05, hy - .17, hx + .07, hy + .06); win = unary_union([sg.box(hx - .20, hy - .04, hx - .10, hy + .07), sg.box(hx + .12, hy - .04, hx + .21, hy + .07)]); rope = unary_union([sg.LineString([(hx + u * .30, hy + .15), (bx + u * .17, by - .62)]).buffer(.012) for u in (-1, -.35, .35, 1)]); art = unary_union([bag, wall, roof, chim]); edge = art.buffer(.028).difference(art)
        ribbon = sa.rotate(sa.translate(shape('swallow', 1.60, .46), -1.03, -.03), 3, origin='center'); band = ribbon.buffer(.035).difference(ribbon)
        g1, _ = word('BIG SALE', 'rye', .74, 2.62); g1 = sa.scale(g1, 1, 1.12, origin=(0, 0)); g1 = sa.translate(g1, -.56, .66); g1 = g1.buffer(.012, quad_segs=1).simplify(.004); s1 = sweep(g1.buffer(.018), -.075, -.075).difference(g1.buffer(.018)); g2, _ = word('TODAY', 'alfaslab', .31, 1.22); g2 = sa.rotate(sa.translate(g2, -1.03, -.03), 3, origin=(-1.03, -.03)); g3, _ = word('in the Clouds', 'oleo', .40, 2.15); g3 = sa.rotate(sa.translate(g3, -.62, -.60), 3, origin='center'); w3 = g3.buffer(.045)
        used = sg.Polygon()
        for g, m in ((g2, ink(CREAM)), (g1, ink(RED)), (s1, ink(NAVY)), (ribbon, ink(NAVY)), (band, ink(GOLD)), (g3, ink(NAVY)), (w3, ink('#ffffff', .05)), (cl, ink('#ffffff', .05)), (door, ink(NAVY)), (win, ink(GOLD)), (wall, ink('#f0937a')), (roof, ink(NAVY)), (chim, ink(RED)), (core, ink(RED)), (inner, ink(CREAM)), (bag, ink(RED)), (edge, ink(NAVY)), (rope, ink(NAVY)), (rays, ink('#f3d58c')), (sky, ink('#f9e8b8'))):
            q = g.simplify(.004).difference(used).buffer(0); lay(W, clean(q, .003), .02, m); used = unary_union([used, g.simplify(.004)])
        for x in (-1, 1):
            for y in (-1, 1): W.lathe((x * (X - .06), y * (Y - .06), .02), [(.03, 0), (.028, .012), (0, .016)], M('steel', '#c98f45', .9), 8, R=_flat(), solid=False)
def _flat(): from worldkit import rot; return rot(90)
def _bye():
    if os.environ.get('SIGNLOG'): json.dump(LOG, open(os.environ['SIGNLOG'], 'w'))
import atexit; atexit.register(_bye)
def look(W, box, px, file=None, bg='#b9c4c8', sun=(-.45, .75, .6)):
    """what lies in box (x0, y0, x1, y1) seen from the front, drawn flat: only for judging shapes"""
    from PIL import Image, ImageDraw
    x0, y0, x1, y1 = box; K = 2; im = Image.new('RGB', (int((x1 - x0) * px) * K, int((y1 - y0) * px) * K), bg); d = ImageDraw.Draw(im); s = np.array(sun) / np.linalg.norm(sun); T = []
    for p in W.P:
        c = np.broadcast_to(p['tint'], (len(p['v']), 3))
        for t in p['t']:
            v = p['v'][t]; n = np.cross(v[1] - v[0], v[2] - v[0]); l = np.linalg.norm(n)
            if l > 0 and n[2] / l > 1e-3: T.append((v[:, 2].max(), v, np.clip(c[t[0]] * min(1.25, .42 + .8 * max(0, n @ s / l) + p['glow']), 0, 1)))
    for _, v, c in sorted(T, key=lambda q: q[0]): d.polygon([((x - x0) * px * K, (y1 - y) * px * K) for x, y, _ in v], tuple(int(q * 255) for q in c))
    im = im.resize((im.width // K, im.height // K), Image.LANCZOS); file and im.save(file); return im
if __name__ == '__main__':
    from worldkit import World
    W = World(); N = list(STYLES); T = dict(stencil='STOWE', number='4118', chalk='LEFT  RIGHT', poster='BIG SALE', stage='THEATRE', carve='TALL ACRE', hill='BAKERY', script='CABLE CAR', deco='OFFICE', burn='TO THE LAKE')
    for i, k in enumerate(N): x, y = (i % 3) * 7, -(i // 3) * 1.7; W.box((x, y - .7, 0), (6.6, 1.4, .1), M('planks', {'poster': '#f6e7bd', 'burn': '#d9a771', 'stencil': '#3b6fd6', 'brush': '#f1ead8'}.get(k, '#3d5a56'), 1.6)); put(W, T.get(k, 'FISH & CHIPS'), (x, y, .05), .8, M('plain', {'poster': '#c8402f', 'burn': '#4a2418', 'brush': '#c8402f'}.get(k, '#ffe6a8'), 2, .4), style=k, room=6)
    look(W, (-3.5, -(len(N) - 1) // 3 * 1.7 - .9, 17.5, .9), 90, sys.argv[1]); print(sum(len(p['t']) for p in W.P), 'triangles')
