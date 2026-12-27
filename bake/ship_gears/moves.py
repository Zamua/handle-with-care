"""Loose things of the stretch between the coats and the clocks: a metre of belt and what rides on it, the blades of a fan, half a door, the head of the big lamp, the hoverboard, the ironing board he goes down the snow on, and what the robots carry about. Read into the gear bake of the ship, where kind(), M() and the rest come from"""
_oak, _dark, _cream, _iron, _brass, _white, _red, _glow = M('planks', '#a87342', 1.2, wear=.2), M('planks', '#5b3a26', 1.2, wear=.15), M('plain', '#f1e6cd', 1), M('panel', '#2b3138', 1.4, wear=.3), M('plain', '#d9a441', 1), M('plain', '#f4efe4', 1), M('panel', '#d94a35', 1.4, wear=.3), M('plain', '#e8f6ff', 1., 3.)
def _slats(w):
    for i in range(2): w.box((0, -.10, -.25 + i * .5), (1, .10, .455), M('plain', '#30353c' if i else '#262b32', 1), bevel=0 if w.low else .02)
    w.mesh([(-.16, .004, -.30), (0, .004, -.02), (.16, .004, -.30), (.16, .004, -.10), (0, .004, .18), (-.16, .004, -.10)], [[0, 4, 1], [0, 5, 4], [1, 4, 3], [1, 3, 2]], [(0, 0)] * 6, M('plain', '#f0b52e', 1, .25), n=np.tile(V(0, 1, 0), (6, 1)))
kind('mv_slats', _slats, 34)
# ---- as big as BOX in hall_rules.js says, flat on top, because he stands on them: a chest of drawers, a child's bed, a sofa with a mattress on it
def _chest(w):
    b = 0 if w.low else .03; w.box((0, .10, 0), (1.62, .87, 1.42), M('paintwood', '#f3ead8', 1.4, wear=.25), bevel=b); w.box((0, .97, 0), (1.7, .08, 1.5), _oak, bevel=b); [w.box((x, 0, z), (.12, .12, .12), _dark, bevel=0) for x in (-.7, .7) for z in (-.6, .6)]
    for s in (1, -1):
        with w.at(0, 0, 0, 0 if s > 0 else 180):
            for y in (.16, .56):
                for x in (-.4, .4):
                    w.box((x, y, .71), (.74, .34, .03), M('paintwood', '#ffffff', 1.4, wear=.1), bevel=0 if w.low else .012)
                    if not w.low: w.lathe((x, y + .17, .725), [(.03, 0), (.045, .03), (0, .05)], _brass, 9, R=rot(90))
kind('mv_ride0', _chest, 26)
def _bed(w):
    b = 0 if w.low else .05; w.box((0, .12, 0), (1.36, .20, 1.86), _oak, bevel=0 if w.low else .02); [w.box((x, 0, z), (.1, .3, .1), _oak, bevel=0) for x in (-.62, .62) for z in (-.86, .86)]; w.box((0, .32, 0), (1.34, .28, 1.84), _white, bevel=b); w.box((0, .33, .28), (1.40, .29, 1.30), M('cloth', '#f0f0f0', 1.), bevel=b)
    if not w.low: [w.box((0, .621, -.18 + i * .30), (1.36, .006, .10), _red, bevel=0) for i in range(4)]; w.box((0, .44, -.66), (.86, .18, .40), M('plain', '#ffffff', 1), bevel=.08)
kind('mv_ride1', _bed, 26)
def _sofa(w):
    b = 0 if w.low else .08; m = M('cloth', '#f2f2f2', 1.2); w.box((0, .12, 0), (1.86, .30, 1.5), m, bevel=b / 2); w.box((0, .30, -.58), (1.86, .66, .34), m, bevel=b); [w.box((s * .80, .16, .06), (.28, .74, 1.4), m, bevel=b) for s in (-1, 1)]; [w.box((s * .32, .42, .16), (.62, .20, 1.1), m, bevel=b) for s in (-1, 1)]; [w.box((x, 0, z), (.12, .14, .12), _dark, bevel=0) for x in (-.8, .8) for z in (-.6, .6)]
    w.box((0, .95, 0), (1.9, .30, 1.6), _white, bevel=0 if w.low else .09)
    if not w.low: [w.box((0, .955, s * .802), (1.7, .05, .01), M('plain', '#7f9fc0', 1), bevel=0) for s in (-1, 1)]; [w.pipe([(x, .10, -.82), (x, 1.26, -.80), (x, 1.262, .80), (x, .10, .78)], .018, _dark, 5) for x in (-.5, .5)]
kind('mv_ride2', _sofa, 26)
# ---- the blades of a fan a metre wide, turning round y
def _fan(w):
    for i in range(6):
        with w.at(0, 0, 0, i * 60): w.beam((.14, 0, 0), (.96, 0, 0), .30, .02, _red if i % 2 else _cream, bevel=0)
    w.lathe((0, -.06, 0), [(0, 0), (.16, 0), (.18, .06), (.12, .13), (0, .15)], _brass, 10 if w.low else 22)
kind('mv_fan', _fan, 60)
# ---- one half of a front door, hinge at 0, 3.4 wide towards +x, 4.34 high
def _leaf(w):
    p, q = M('paintwood', '#f4f0ea', 1.6, wear=.2), M('paintwood', '#ffffff', 1.6, wear=.08); w.box((1.69, .02, 0), (3.36, 4.32, .13), p, bevel=0 if w.low else .02)
    for s in (1, -1):
        for y, h in ((.35, 1.35), (2.05, .5)): [w.box((x, y, s * .072), (1.25, h, .03), q, bevel=0 if w.low else .012) for x in (.92, 2.46)]
        [w.box((x, 2.9, s * .072), (1.25, 1.05, .02), M('plain', '#ffd98a', 1, .55), bevel=0) for x in (.92, 2.46)]; w.lathe((3.12, 1.85, s * .07), [(.05, 0), (.10, .08), (.07, .16), (0, .18)], _brass, 8 if w.low else 16, R=rot(90 * s))
    w.box((2.2, 1.2, .075), (.42, .10, .03), _brass, bevel=0)
kind('mv_leaf', _leaf, 50)
# ---- the head of the lamp that looks for him: a big round eye that shines along +z, 0 is its middle
def _eye(w):
    n = 18 if w.low else 44; w.lathe((0, 0, 0), [(0, -1.3), (.7, -1.2), (1.15, -.6), (1.3, .2), (1.36, .7), (1.24, .78), (1.16, .5)], _iron, n, R=rot(90)); w.lathe((0, 0, 0), [(1.18, .5), (.8, .62), (0, .68)], _glow, n, R=rot(90)); w.lathe((0, 0, 0), [(1.31, .16), (1.40, .24), (1.31, .34)], _brass, n, R=rot(90))
    with w.at(0, 0, 0): w.pipe([(-1.42, 0, 0), (-1.5, 1.1, 0), (-.7, 2.0, 0), (.7, 2.0, 0), (1.5, 1.1, 0), (1.42, 0, 0)], .12, _iron, 5 if w.low else 9)
    for i in range(3): w.box((0, 1.28 - .1 * i, -.1 - .35 * i), (.5, .16, .10), _iron, bevel=0)
kind('mv_eye', _eye, 80)
# ---- the hoverboard, the same one as in the city
_c = open(os.path.join(here, 'city_gear.py')).read(); _g = dict(globals()); exec(next(l for l in _c.split('\n') if l.startswith('PAINTW, ')), _g); exec(next(l for l in _c.split('\n') if l.startswith('HEAD, TAIL')), _g); exec('def board(w):' + _c.split('def board(w):', 1)[1].split("\nkind('board'", 1)[0], _g); kind('mv_board', _g['board'], 14)
# ---- an ironing board, 1.5 m along z, its top is y 0: good enough for snow
def _iron_board(w):
    Z = np.linspace(-.78, .78, 7 if w.low else 19); hw = lambda z: .20 * (1 - max(0, (z - .1) / .72) ** 2.4) ** .5 if z > .1 else .20 * (1 - max(0, (-z - .70) / .09) ** 2) ** .5; hw_ = [max(.02, hw(min(z, .775))) for z in Z]; n = len(Z); c = M('cloth', '#5f8fb5', .8)
    for y, m, up in ((0, c, 1), (-.05, _iron, 0)): v = [(s * h, y, z) for z, h in zip(Z, hw_) for s in (-1, 1)]; f = [q for i in range(n - 1) for q in ([2 * i, 2 * i + 2, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 1])]; w.mesh(v, f if up else [q[::-1] for q in f], [(a[0], a[2]) for a in v], m)
    for s in (-1, 1): v = [(s * h, y, z) for z, h in zip(Z, hw_) for y in (-.05, 0)]; f = [q for i in range(n - 1) for q in ([2 * i, 2 * i + 1, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 2])]; w.mesh(v, f if s < 0 else [q[::-1] for q in f], [(a[2], a[1]) for a in v], c)
    if not w.low: [w.box((x, .001, z), (.05, .004, .05), M('plain', '#f4efe4', 1), a=45, bevel=0) for x, z in ((-.09, -.5), (.08, -.3), (-.07, -.08), (.09, .12), (-.06, .32), (.04, .5))]
    [w.pipe([(s * .12, -.07, -.5), (-s * .10, -.09, .34)], .014, M('steel', '#c9d0d4', 1.), 5) for s in (-1, 1)]
kind('mv_iron', _iron_board, 14)
# ---- what the robots carry: a chair, a standard lamp, a pile of plates. 0 is where it lies on their heads
def _chair(w): w.box((0, .42, 0), (.46, .06, .46), _oak, bevel=0); [w.box((x, 0, z), (.05, .42, .05), _oak, bevel=0) for x in (-.2, .2) for z in (-.2, .2)]; [w.box((x, .48, -.2), (.05, .5, .05), _oak, bevel=0) for x in (-.2, .2)]; [w.box((0, y, -.2), (.40, .09, .03), _red, bevel=0) for y in (.62, .84)]
def _shade(w): w.lathe((0, 0, 0), [(.26, 0), (.15, .32), (.14, .32), (.24, 0)], M('plaster', '#e4c274', 1.), 8 if w.low else 20); w.lathe((0, .1, 0), [(.02, 0), (.02, 1.0), (.16, 1.03), (.17, 1.07), (0, 1.07)], _brass, 6 if w.low else 12)
def _plates(w): [w.lathe((.012 * math.sin(i * 2.1), i * .045, .012 * math.cos(i * 1.7)), [(0, 0), (.09, 0), (.19, .035), (.19, .045), (.09, .015), (0, .015)], M('plain', c, 1), 8 if w.low else 18) for i, c in enumerate(('#f4efe4', '#7fb0c8', '#f4efe4', '#e0a08c', '#f4efe4', '#f4efe4', '#8fc0a4', '#f4efe4'))]
kind('mv_load0', _chair, 22); kind('mv_load1', _shade, 22); kind('mv_load2', _plates, 22)
