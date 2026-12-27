"""What turns in the works: toothed wheels of every size, a chain, a pendulum, a drum with a spring. python3 bake/works_gear.py [dry] -> public/works_gear.bin (read by src/gfx/gear.js, drawn by src/places/works.js)
Every wheel lies flat (its axle is y) and is built for a pitch of 1/12: 24 teeth have radius 1. At the same scale all of them fit into each other: radius = teeth / 24 * scale."""
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); part = lambda f, a, b: open(os.path.join(here, f)).read().split(a, 1)[1].split(b, 1)[0]
from worldkit import *
W = World()
exec('def inline(' + part('gear.py', 'def inline(', 'def torn('))
cos, sin, pi = math.cos, math.sin, math.pi; G = {}
# hers: polished brass, copper, dark green iron. His: painted over it, blue and yellow
BRA, COPP, GRN, INK, SHINE = M('plain', '#d9a03c', 1.1), M('plain', '#c8703a', 1.1), M('panel', '#2f4a40', 1.6, wear=.4, dirt=.15), M('panel', '#1d2826', 1.4, dirt=.2), M('steel', '#f4dc9a', .8)
BLU, YLW = M('panel', '#3b6fd6', 1.6, wear=.4, dirt=.1), M('panel', '#f2b233', 1.6, wear=.4, dirt=.1)
def kind(name, f, near): W.kind(name, whole(f), near=near); G[name] = W.kinds[name]
def rim(w, teeth, h, r0, m, side=None, tip=.62, out=.040, deep=.052):
    """a ring of teeth, r0 its inner radius, h its width"""
    R = teeth / 24; n = teeth; side = side or m; o = []
    for i in range(n):
        for u, r in ((-.27, R - deep), (-.15 * tip / .62, R + out), (.15 * tip / .62, R + out), (.27, R - deep)): a = (i + u) / n * 2 * pi; o.append((r * sin(a), r * cos(a)))
    k = len(o); P = np.array(o); I = np.array([(r0 * sin((i // 4 + (i % 4 - 1.5) * .25) / n * 2 * pi), r0 * cos((i // 4 + (i % 4 - 1.5) * .25) / n * 2 * pi)) for i in range(k)]); j = (np.arange(k) + 1) % k; t = np.arange(k)
    for s, y in ((1, h / 2), (-1, -h / 2)): v = np.r_[np.c_[P[:, 0], np.full(k, y), P[:, 1]], np.c_[I[:, 0], np.full(k, y), I[:, 1]]]; T = np.r_[np.c_[t, j, k + j], np.c_[t, k + j, k + t]]; w.mesh(v, T if s > 0 else T[:, ::-1], v[:, [0, 2]], side, n=np.tile(V(0, s, 0), (2 * k, 1)))
    L = np.r_[0, np.cumsum(np.linalg.norm(np.roll(P, -1, 0) - P, axis=1))]
    v = np.r_[np.c_[P[:, 0], np.full(k, -h / 2), P[:, 1]], np.c_[P[:, 0], np.full(k, h / 2), P[:, 1]]]; w.mesh(v, np.r_[np.c_[t, j, k + j], np.c_[t, k + j, k + t]], np.r_[np.c_[L[:k], np.zeros(k)], np.c_[L[:k], np.full(k, h)]], m)
    a = np.linspace(0, 2 * pi, max(24, n) + 1) if not w.low else np.linspace(0, 2 * pi, 21); q = len(a); v = np.r_[np.c_[r0 * np.sin(a), np.full(q, -h / 2), r0 * np.cos(a)], np.c_[r0 * np.sin(a), np.full(q, h / 2), r0 * np.cos(a)]]; i = np.arange(q - 1); w.mesh(v, np.r_[np.c_[i, q + i + 1, i + 1], np.c_[i, q + i, q + i + 1]], np.r_[np.c_[a * r0, np.zeros(q)], np.c_[a * r0, np.full(q, h)]], side, n=np.tile(np.c_[-np.sin(a), np.zeros(q), -np.cos(a)], (2, 1)))
def hub(w, r, h, m, m2): w.lathe((0, -h / 2, 0), [(0, 0), (r * .92, 0), (r, h * .06), (r, h * .94), (r * .92, h), (r * .62, h), (r * .55, h * 1.10), (r * .3, h * 1.12), (r * .26, h * 1.04), (0, h * 1.04)], m, 12 if w.low else 28); w.lathe((0, 0, 0), [(0, -h * .62), (r * .5, -h * .62), (r * .55, -h * .5)], m2, 10 if w.low else 20)
def arms(w, n, r0, r1, wd, h, m, curve=0.):
    """spokes that swell towards the rim, bent when curve is set"""
    K = 2 if w.low or not curve else 5
    for i in range(n):
        a = i / n * 2 * pi
        for s in range(K):
            u, z = s / K, (s + 1) / K; p = lambda q: ((r0 + (r1 - r0) * q) * sin(a + curve * sin(q * pi)), 0, (r0 + (r1 - r0) * q) * cos(a + curve * sin(q * pi))); w.beam(p(u), p(z), h * .62, wd * (1.15 - .35 * sin((u + z) / 2 * pi)), m, bevel=.004)
        if not w.low: p = ((r1 + .004) * sin(a), 0, (r1 + .004) * cos(a)); w.lathe((p[0], -h * .47, p[2]), [(wd * 1.1, 0), (wd * 1.1, h * .94), (0, h * .94)], m, 9)
def cog(teeth, n, h, m, m2, curve=0., band=None):
    def f(w):
        R = teeth / 24; r0 = R - max(.13, R * .13); rim(w, teeth, h, r0, m); arms(w, n, R * .2, r0 + .01, R * .11, h, m2, curve); hub(w, max(.1, R * .21), h * 1.35, m2, SHINE)
        if band: [w.lathe((0, s * h / 2, 0), [(r0 + .02, -.004 * s), (r0 + .02, .012 * s), (R - .075, .012 * s), (R - .075, -.004 * s)], band, 20 if w.low else 48) for s in (-1, 1)]
        if not w.low: [w.lathe((sin(a) * (R - .10), h / 2, cos(a) * (R - .10)), [(.016, 0), (.013, .010), (0, .012)], SHINE, 7) for a in np.arange(teeth // 4) / (teeth // 4) * 2 * pi]
    return f
def plain(teeth, h, m, m2, holes=6):
    """a small full wheel with round windows"""
    def f(w):
        R = teeth / 24; rim(w, teeth, h, R * .72, m); w.lathe((0, -h * .3, 0), [(0, 0), (R * .74, 0), (R * .74, h * .6), (0, h * .6)], m, 14 if w.low else 30); hub(w, R * .26, h * 1.5, m2, SHINE)
        if not w.low: [w.lathe((sin(a) * R * .5, -h * .31, cos(a) * R * .5), [(R * .11, 0), (R * .11, h * .62), (0, h * .62)], INK, 12) for a in np.arange(holes) / holes * 2 * pi]
    return f
kind('cog12', plain(12, .22, BRA, GRN, 5), 26); kind('cog24', cog(24, 5, .16, BRA, BRA, .22), 46); kind('cog24g', cog(24, 6, .18, GRN, GRN, 0, BRA), 46); kind('cog36', cog(36, 6, .15, COPP, COPP, .18), 70); kind('cog48', cog(48, 8, .16, GRN, GRN, 0, BRA), 100); kind('cog72', cog(72, 10, .17, BRA, GRN, .10, COPP), 150); kind('cog24b', cog(24, 6, .18, YLW, BLU), 46); kind('cog36b', cog(36, 6, .16, BLU, BLU, 0, YLW), 70)
# the wheel that lets go and holds, tooth by tooth
def escape(w):
    n = 30; o = [(r * sin(a), r * cos(a)) for i in range(n) for a, r in ((i / n * 2 * pi, 1.06), ((i + .16) / n * 2 * pi, .90), ((i + .82) / n * 2 * pi, .86))]
    w.slab(o, -.05, .05, SHINE, bottom=True); [w.lathe((0, s * .05, 0), [(.80, -.002 * s), (.80, .008 * s), (.2, .008 * s)], COPP, 36) for s in (-1, 1)]; arms(w, 5, .15, .8, .1, .14, BRA); hub(w, .18, .3, BRA, SHINE)
kind('escape', escape, 60)
# a chain: one link, a metre long, along z; every second one is turned
def link(w):
    n = 8 if w.low else 14; P = [(.21 * cos(a), 0, (.32 if a < pi else -.32) + .21 * sin(a)) for a in np.linspace(0, 2 * pi, n + 1)]; w.pipe([*P[:-1], P[0]], .085, BRA, 6 if w.low else 9, ends=False)
kind('link', link, 40)
def pend(w): w.box((0, -10, 0), (.16, 10, .08), BRA, bevel=.02); w.lathe((0, -10.6, 0), [(0, -.20), (.9, -.16), (1.25, -.04), (1.25, .04), (.9, .16), (0, .20)], SHINE, 18 if w.low else 48, R=rot(90)); w.lathe((0, -10.6, .16), [(.62, 0), (.62, .07), (.5, .07)], COPP, 16 if w.low else 40, R=rot(90)); w.box((0, -.2, 0), (.6, .3, .3), GRN)
kind('pend', pend, 90)
# the drum with the spring in it, a rope wound round it
def drum(w):
    w.lathe((0, -1.1, 0), [(0, 0), (1.12, 0), (1.12, .14), (1., .14), (1., 2.06), (1.12, 2.06), (1.12, 2.2), (0, 2.2)], GRN, 16 if w.low else 40); hub(w, .3, 2.6, BRA, SHINE)
    for i in range(5 if w.low else 14): y = -.86 + i * (1.72 / (4 if w.low else 13)); w.lathe((0, y, 0), [(1., -.06), (1.075, 0), (1., .06)], COPP, 16 if w.low else 40)
kind('drum', drum, 60)
# ---- what is his: belts, arms that paint, hooks for what hangs in rows
def slats(w): w.box((0, -.10, 0), (1, .10, .94), M('plain', '#262b31', 1.), bevel=0 if w.low else .02); w.box((0, 0, 0), (1, .012, .10), YLW, bevel=0)
kind('slats', slats, 30)
def armfoot(w): w.lathe((0, -1.1, 0), [(.0, 0), (.62, 0), (.62, .5), (.42, .62), (.34, 2.4), (.44, 2.5), (.44, 2.9), (0, 2.95)], BLU, 10 if w.low else 26); w.lathe((0, .2, 0), [(.40, 0), (.41, .16), (.38, .18)], YLW, 10 if w.low else 26)
def armhead(w):
    w.beam((0, 0, 0), (0, .5, 1.9), .34, .30, YLW, bevel=.04); w.beam((0, .5, 1.8), (0, .1, 3.3), .26, .24, BLU, bevel=.04); w.lathe((-.24, .5, 1.85), [(0, 0), (.27, 0), (.27, .48), (0, .48)], SHINE, 9 if w.low else 20, R=rot(z=-90))
    w.lathe((0, -.95, 3.4), [(0, 0), (.44, .04), (.40, .42), (.30, .5), (.12, .56), (.10, 1.1), (0, 1.1)], M('plain', '#d8321e', 1.), 9 if w.low else 22)
kind('armfoot', armfoot, 34); kind('armhead', armhead, 34)
def hanger(w): w.pipe([(0, 1.5, 0), (0, .55, 0)], .035, INK, 5); w.lathe((0, .40, 0), [(0, 0), (.24, 0), (.24, .1), (.08, .2), (0, .2)], YLW, 7 if w.low else 16)
kind('hanger', hanger, 40)
# ---- teapots in three shapes, light so that the game may tint them, each with its label
CHN, LBL, DOT = M('plain', '#f2ede2', 1., .0), M('plain', '#fbf6e8', 1), M('plain', '#c8372a', 1)
def pot(body, lid, sp, hd):
    def f(w):
        n = 9 if w.low else 26; w.lathe((0, 0, 0), body, CHN, n); w.lathe((0, 0, 0), lid, CHN, n); r, y = sp
        w.pipe([(0, y, r * .85), (0, y + .06, r * 1.25), (0, y + .22, r * 1.45), (0, y + .33, r * 1.62)], [.075, .055, .038, .034], CHN, 5 if w.low else 9); R_, h = hd; w.pipe([(0, h + .17, -r * .82), (0, h + .22, -r * 1.25), (0, h + .10, -r * 1.52), (0, h - .08, -r * 1.36), (0, h - .16, -r * .86)], .032, CHN, 5 if w.low else 8)
        w.quad((-r * 1.02, .19, .13), (-r * 1.02, .19, -.13), (-r * 1.02, .37, -.13), (-r * 1.02, .37, .13), LBL); w.quad((r * 1.02, .19, -.13), (r * 1.02, .19, .13), (r * 1.02, .37, .13), (r * 1.02, .37, -.13), LBL)
        if not w.low: [w.quad((s * r * 1.03, .22, -s * .10), (s * r * 1.03, .22, s * .10), (s * r * 1.03, .245, s * .10), (s * r * 1.03, .245, -s * .10), DOT) for s in (-1, 1)]
    return f
kind('pot0', pot([(0, 0), (.20, 0), (.20, .03), (.34, .12), (.40, .28), (.34, .44), (.17, .53)], [(.19, .52), (.17, .57), (.05, .61), (.03, .64), (.055, .68), (0, .71)], (.38, .22), (.38, .30)), 22)
kind('pot1', pot([(0, 0), (.24, 0), (.27, .05), (.29, .30), (.25, .55), (.15, .66)], [(.17, .65), (.14, .71), (.04, .74), (.06, .81), (0, .84)], (.28, .30), (.28, .40)), 22)
kind('pot2', pot([(0, 0), (.30, 0), (.30, .02), (.42, .10), (.44, .20), (.34, .34), (.18, .40)], [(.20, .39), (.16, .44), (.05, .46), (.05, .52), (0, .54)], (.42, .13), (.42, .22)), 22)
# ---- a small bomb from far off; close by it is Dennis's own body. Middle and face (-z) as his bone in the model
def bomblet(w):
    n = 8 if w.low else 20; RED_, CRM = M('panel', '#c42a1b', .8, wear=.3, dirt=.2), M('plain', '#e2d6b8', 1.)
    w.lathe((0, 0, 0), [(.070, -.175), (.086, -.155), (.115, -.10), (.128, -.03), (.130, .04), (.126, .11)], RED_, n); w.lathe((0, 0, 0), [(.126, .11), (.108, .168), (.078, .208), (.04, .23), (0, .254)], CRM, n); w.lathe((0, 0, 0), [(.05, -.245), (.078, -.243), (.06, -.215), (.068, -.175)], INK, n)
    w.box((0, -.031, -.135), (.184, .132, .034), INK, bevel=0 if w.low else .01)
    for i in range(4):
        with w.at(0, 0, 0, 45 + 90 * i): w.mesh([(.095, -.02, 0), (.128, -.04, 0), (.185, -.15, 0), (.185, -.22, 0), (.15, -.22, 0), (.09, -.16, 0)] * 2, [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5], [6, 8, 7], [6, 9, 8], [6, 10, 9], [6, 11, 10]], [(0, 0)] * 12, CRM)
kind('bomblet', bomblet, 34)
# ---- wheels that lie flat and that he walks on: the same wheel with boards between its spokes, because it is solid from rim to rim
BOARD = M('planks', '#8f6238', .22, wear=.2)
def floor(teeth, n, h, m, m2, **k):
    f0 = cog(teeth, n, h, m, m2, **k)
    def f(w):
        R = teeth / 24; r0 = R - max(.13, R * .13); t = h / 2 - .004; f0(w); w.lathe((0, 0, 0), [(0, -t), (r0 + .01, -t), (r0 + .01, t), (0, t)], BOARD, 20 if w.low else 48)
        for a in np.arange(n) / n * 360: q = math.radians(a); l = r0 - R * .2; w.box((sin(q) * (R * .2 + l / 2), t - .001, cos(q) * (R * .2 + l / 2)), (R * .035, .004, l), BRA, bevel=0, R=rot(y=a))
    return f
kind('floor24', floor(24, 5, .16, BRA, BRA), 46); kind('floor72', floor(72, 10, .17, BRA, GRN, band=COPP), 150)
# ---- the grille behind the drum: shut until the Sergeant is beaten. y 0 is the lowest point of the drum, which is 16 in radius; its bars stand too close for Hob
def grille(w):
    r, top = 15.95, 20.5
    for i in range(51): x = (i - 25) * .62; c = math.sqrt(r * r - x * x); y0 = 16 - c; w.box((x, y0, 0), (.13, min(top, 16 + c) - y0, .13), GRN, bevel=0)
    for y in (1.6, 6.2, 10.8, 15.4, 20.): c = math.sqrt(r * r - (y - 16) ** 2); w.box((0, y - .16, 0), (2 * c, .32, .22), BRA, bevel=0)
    [w.lathe((0, 8.5, z * .12), [(3.3, 0), (3.5, .10), (3.1, .10), (3.1, 0)], BRA, 20 if w.low else 48, R=rot(x=90 if z > 0 else -90)) for z in (-1, 1)]
kind('grille', grille, 150)
# ---- the Sergeant's armor: the case of a tall clock, legs, arms with fists like anvils, the key in his back. y 0 of the case is his hip
WOOD, WOODD, GLS = M('planks', '#b5834f', 1.3, wear=.2), M('planks', '#7a5230', 1.3, wear=.2), M('plain', '#fff0cf', 1, .36)
def scase(w):
    b = 0 if w.low else .05; w.box((0, 0, 0), (3.3, .55, 2.1), WOODD, bevel=b); w.box((0, .55, 0), (2.8, 3.3, 1.75), WOOD, bevel=b); w.box((0, 3.85, 0), (3.4, .35, 2.15), WOODD, bevel=b); w.box((0, 4.2, 0), (2.9, .5, 1.8), WOOD, bevel=b)
    for s in (-1, 1): w.lathe((s * 1.42, .55, .84), [(.17, 0), (.13, .12), (.13, 3.15), (.17, 3.3)], BRA, 8 if w.low else 16); w.lathe((s * 1.42, .55, -.84), [(.17, 0), (.13, .12), (.13, 3.15), (.17, 3.3)], BRA, 8 if w.low else 16); w.lathe((s * 1.35, 4.2, .75), [(.10, 0), (.16, .3), (.2, .5), (.0, .85)], BRA, 8 if w.low else 14); w.lathe((s * 1.62, 3.3, 0), [(0, 0), (.42, 0), (.42, .3), (0, .3)], GRN, 9 if w.low else 20, R=rot(z=-90 * s))
    w.box((0, 1.95, 0), (2.88, .42, 1.83), BLU, bevel=b / 2); w.box((0, 2.05, 0), (2.92, .16, 1.87), YLW, bevel=b / 3)
    w.box((0, .72, .84), (1.35, 1.15, .14), INK, bevel=b / 2); w.lathe((0, 3.05, .87), [(.86, -.02), (.90, .12), (.78, .16), (.74, .08)], BRA, 14 if w.low else 36, R=rot(x=90)); w.lathe((0, 3.05, .87), [(.75, .08), (0, .08)], GLS, 14 if w.low else 36, R=rot(x=90))
    if not w.low: [w.box((sin(a) * .62, 3.05 + cos(a) * .62, .97), (.05, .16, .02), INK, bevel=0, R=rot(z=-math.degrees(a))) for a in np.arange(12) * pi / 6]; w.lathe((0, 1.30, .93), [(.30, 0), (.28, .05), (0, .07)], SHINE, 20, R=rot(x=90)); w.box((0, 1.3, .92), (.07, .55, .03), SHINE, bevel=0)
    w.lathe((0, 2.75, -.86), [(.62, 0), (.60, .10), (.40, .14), (.2, .16), (.2, .34), (.0, .34)], BRA, 12 if w.low else 30, R=rot(x=-90))
kind('scase', scase, 60)
def limb(w): w.lathe((0, 0, 0), [(.30, 0), (.24, .1), (.19, .5), (.24, .9), (.30, 1)], GRN, 8 if w.low else 18, R=rot(x=90)); w.lathe((0, 0, 0), [(.25, .44), (.27, .5), (.25, .56)], BRA, 8 if w.low else 18, R=rot(x=90))
kind('limb', limb, 60)
def sshoe(w): w.box((0, 0, .22), (1.05, .30, 1.75), INK, bevel=0 if w.low else .06); w.box((0, .28, .12), (.85, .34, 1.3), YLW, bevel=0 if w.low else .08); w.lathe((-.42, .62, -.1), [(0, 0), (.3, 0), (.3, .84), (0, .84)], GRN, 9 if w.low else 18, R=rot(z=-90))
kind('sshoe', sshoe, 60)
def sfist(w):
    b = 0 if w.low else .10; w.box((0, -.72, .1), (1.35, 1.35, 1.35), BLU, bevel=b); w.box((0, -.80, .72), (1.42, .75, .5), YLW, bevel=b); w.lathe((0, 0, -.95), [(0, 0), (.45, 0), (.52, .15), (.45, .4), (0, .4)], BRA, 9 if w.low else 22, R=rot(x=90))
    if not w.low: [w.lathe((-.5 + i * .333, -.42, .98), [(.12, 0), (.10, .07), (0, .10)], SHINE, 10, R=rot(x=90)) for i in range(4)]
kind('sfist', sfist, 60)
# a key to wind with: its stem goes along -z from 0
def skey(w):
    w.lathe((0, 0, 0), [(0, -.3), (.13, -.3), (.13, .55), (.22, .62), (.22, .80), (.13, .86), (0, .9)], SHINE, 8 if w.low else 18, R=rot(x=-90))
    for s in (-1, 1): n = 7 if w.low else 16; P = [(s * (.62 + .42 * cos(q)), .42 * sin(q), -1.02) for q in np.linspace(0, 2 * pi, n + 1)]; w.pipe([*P[:-1], P[0]], .115, SHINE, 6 if w.low else 10, ends=False)
    w.box((0, -.13, -1.02), (.5, .26, .2), SHINE, bevel=0 if w.low else .04)
kind('skey', skey, 40)
# an alarm clock that rolls: round its x
def alarm(w):
    n = 12 if w.low else 32; w.lathe((-.24, 0, 0), [(.0, 0), (.50, 0), (.56, .05), (.56, .43), (.50, .48), (0, .48)], M('panel', '#c42a1b', .9, wear=.2), n, R=rot(z=-90)); [w.lathe((s * .245, 0, 0), [(.46, 0), (.44, .03), (0, .03)], GLS, n, R=rot(z=-90 * s)) for s in (-1, 1)]
    for a in (0, 90, 180, 270):
        with w.at(0, 0, 0, R=rot(x=a + 45)): w.lathe((0, .52, 0), [(.22, 0), (.22, .02), (.17, .12), (.05, .17), (0, .18)], BRA, 8 if w.low else 16)
    if not w.low: [w.box((s * .285, 0, 0), (.02, .34, .05), INK, bevel=0) for s in (-1, 1)]; [w.box((s * .29, 0, .10), (.02, .05, .26), INK, bevel=0) for s in (-1, 1)]
kind('alarm', alarm, 40)
# ---- a clock for a wall, one across, its hands by themselves
def trolley(w):
    # two shelves on small wheels, a handle behind, a teapot and cups on top. It rolls to +z
    n = 7 if w.low else 14; bv = 0 if w.low else .02
    for y in (.22, .80): w.box((0, y, 0), (1.10, .045, 1.30), GRN, bevel=bv); [w.box((s * .55, y + .04, 0), (.03, .06, 1.30), BRA, bevel=0) for s in (-1, 1)]; [w.box((0, y + .04, s * .65), (1.10, .06, .03), BRA, bevel=0) for s in (-1, 1)]
    for x in (-.53, .53):
        for z in (-.62, .62): w.pipe([(x, .10, z), (x, .92, z)], .022, BRA, 5 if w.low else 8); w.lathe((x - .03, .10, z), [(0, 0), (.10, 0), (.10, .06), (0, .06)], INK, n, R=rot(z=-90))
    w.pipe([(-.53, .92, -.62), (-.53, 1.12, -.82), (.53, 1.12, -.82), (.53, .92, -.62)], .024, BRA, 6 if w.low else 10)
    for x, z in ((-.34, .46), (-.10, .50), (.36, .44), (.30, .50)): w.lathe((x, .26, z), [(.05, 0), (.085, .09), (.07, .1), (0, .02)], M('plain', '#efe6d2', 1.), n)
    w.lathe((-.05, .26, 0), [(0, 0), (.13, 0), (.17, .08), (.15, .18), (.07, .23), (0, .24)], M('plain', '#c8583e', 1.), n)
kind('trolley', trolley, 40)
def wall(w):
    n = 14 if w.low else 40; w.lathe((0, 0, 0), [(1.0, -.12), (1.12, .04), (1.0, .14), (.92, .06)], BRA, n, R=rot(x=90)); w.lathe((0, 0, 0), [(.92, .06), (0, .06)], M('plain', '#fff0cf', 1, .34), n, R=rot(x=90)); [w.box((sin(a) * .78, cos(a) * .78, .07), (.05, .16, .02), INK, bevel=0, R=rot(z=-math.degrees(a))) for a in np.arange(12) * pi / 6]
kind('wall', wall, 30); kind('hand', lambda w: w.box((0, -.08, 0), (.06, .72, .02), INK, bevel=0), 30)
if 'dry' in sys.argv: print({k: [sum(len(p['t']) for p in l) for l in q['L']] for k, q in G.items()}); sys.exit()
things(G, 'public/works_gear.bin')
