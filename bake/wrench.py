"""What Hob's wrench grows as it goes up, drawn on top of the wrench of bake/arms.py: 2 a hammer face, 3 a blade, 4 a sleeve with light, 5 jaws edged in gold.
python3 bake/wrench.py [name ...] then "write" -> public/wrench.bin"""
import sys, os, math; from arms import *; import arms
Y = .520; CY = '#2ec4ff'; lit = lambda g=.95: dict(mat=flatc(CY, .3), glow=g, ao=0)
band_ = lambda v, m, w: smooth(.0010, -.0010, np.abs(v - m) - w); NAVY = '#1d3f86'; paint = lambda c, seed, decal=None: enamel(c, seed, .24, decal=decal)
# one tool all the way: each level makes the head sturdier, sharper and brighter, in the same steel
DARK = '#59606a'
# 2: a forged hammer face on the barrel
def crank2():
    C = one('crank2', 768); r = lambda P: np.hypot(P[..., 0], P[..., 1] - Y); zc = lambda z0, z1, a, b=None, e=.006: cyl((0, Y, z0), (0, Y, z1), a, b if b else a, e); ang = lambda p: np.arctan2(p[:, 1] - Y, p[:, 0])
    octo = lambda R0, z0, z1, e=.010: (lambda P: np.maximum(np.max([(P[..., 0] * math.cos(t) + (P[..., 1] - Y) * math.sin(t)) for t in np.arange(8) * math.pi / 4 + math.pi / 8], 0) - R0 + np.maximum(np.maximum(z0 + e - P[..., 2], P[..., 2] - z1 + e), 0) * .8, np.maximum(z0 - P[..., 2], P[..., 2] - z1)), V(-.12, Y - .12, z0 - .02), V(.12, Y + .12, z1 + .02))
    C.part('head', [A(octo(.0780, .150, .262, .014)), A(zc(.095, .160, .0480, .0620), .012), X(torus((0, Y, .178), (0, 0, 1), .0850, .0060), .002)], .0030, 1500, .003, mat=steel('#8d949d', .20, 31., blue=lambda c: .30 * smooth(.215, .262, c.p[:, 2])), hgt=lambda p, n: groove(p[:, 2] - .232, .0012, .0014) + .00008 * fbm(p, .004, 3))
    C.part('band', [A(pipe((0, Y, .098), (0, Y, .128), .0600, .0350))], .0026, 460, .001, mat=enamel(REDP, 33., .24), hgt=enamel_h(33.), coat=.5); C.part('glow', [A(torus((0, Y, .178), (0, 0, 1), .0775, .0050))], .0022, 520, .001, **lit())
    C.part('ribs', [A(tube([(s * .040, Y - .050, .000), (s * .050, Y - .060, .050), (s * .046, Y - .056, .110), (s * .036, Y - .046, .150)], .0085), .001) for s in (1, -1)], .0026, 460, .001, mat=brass(.2, 3.)); return C
# 3: a blade at the back, ground to an edge
def crank3():
    from shapes2d import inside
    C = one('crank3', 768); P_ = [(-.030, .070), (-.090, .092), (-.150, .150), (-.196, .176), (-.232, .110), (-.244, .020), (-.232, -.070), (-.196, -.136), (-.156, -.108), (-.100, -.062), (-.030, -.060)]; f = inside([(y + Y, z) for z, y in P_], 0, .040, .002); cz, cy = -.02, Y + .02
    rad = lambda P: np.hypot(P[..., 2] - cz, (P[..., 1] - cy) * .92); wed = lambda P: np.maximum(f[0](P), (np.abs(P[..., 0]) - .0230 * smooth(.232, .120, rad(P)) - .0022) * .8); hole = lambda P: np.hypot(P[..., 2] + .118, (P[..., 1] - Y - .012) * .62) - .0230
    C.part('blade', [A((wed, V(-.05, Y - .16, -.26), V(.05, Y + .20, -.01))), X((hole, V(-.06, Y - .06, -.16), V(.06, Y + .08, -.08)), .003)], .0030, 1900, .001, mat=steel(DARK, .20, 41., blue=lambda c: 0), hgt=lambda p, n: groove(np.hypot(p[:, 2] - cz, (p[:, 1] - cy) * .92) - .178, .0013, .0016) + .00006 * np.sin(p[:, 1] * 2400))
    C.part('edge', [A((lambda P: np.maximum(wed(P) - .0012, .196 - rad(P)), V(-.05, Y - .16, -.26), V(.05, Y + .20, -.10)))], .0026, 900, .001, mat=steel('#d3d9e0', .10, 43.))
    C.part('glow', [A(tube([(s * .0170, Y + .118, -.128), (s * .0135, Y + .070, -.158), (s * .0125, Y + .015, -.168), (s * .0135, Y - .040, -.156), (s * .0170, Y - .078, -.128)], .0048)) for s in (1, -1)], .0022, 700, .001, **lit())
    C.part('socket', [A(box((0, Y, -.050), (.0360, .0560, .0260), .010))], .0028, 460, .002, mat=enamel('#e2a414', 44., .24), hgt=enamel_h(44.), coat=.5); return C
# 4: the handle in a sleeve of steel with light running up it, the hub in heavier cheeks
def crank4():
    C = one('crank4', 768); rr = lambda p: np.hypot(p[:, 1] - Y, p[:, 2]); q = [t for t in np.arange(3) * 2.0944 + .52]
    C.part('cheeks', [f for s in (1, -1) for f in (A(cyl((s * .0400, Y, 0), (s * .0760, Y, 0), .0880, .0760, .009)), X(cyl((s * .0660, Y, 0), (s * .10, Y, 0), .0540, .0540, .002), .0015), X(cyl((s * .03, Y, 0), (s * .0425, Y, 0), .0600, .0600, .001), .001))], .0030, 1700, .001, mat=steel(DARK, .22, 51.), hgt=lambda p, n: groove(rr(p) - .0720, .0012, .0014))
    C.part('hub', [A(cyl((s * .058, Y, 0), (s * .0780, Y, 0), .0310, .0250, .004)) for s in (1, -1)], .0026, 460, .001, mat=brass(.16, 9.)); C.part('glow', [A(pipe((s * .0600, Y, 0), (s * .0700, Y, 0), .0500, .0370)) for s in (1, -1)] + [A(box((s * .0445, .318, 0), (.0030, .1000, .0060), .002)) for s in (1, -1)] + [A(box((0, .318, s * .0445), (.0060, .1000, .0030), .002)) for s in (1, -1)], .0024, 1100, .001, **lit(1.))
    C.part('sleeve', [A(cyl((0, .200, 0), (0, .436, 0), .0440, .0460, .006)), X(cyl((0, .19, 0), (0, .45, 0), .0290, .0290, .001))] + [X(box((s * .0480, .318, 0), (.0065, .1080, .0105), .003), .001) for s in (1, -1)] + [X(box((0, .318, s * .0480), (.0105, .1080, .0065), .003), .001) for s in (1, -1)] + [A(torus((0, yy, 0), (0, 1, 0), .0460, .0070), .002) for yy in (.206, .430)], .0030, 1700, .002, mat=steel('#747b84', .22, 12.), hgt=lambda p, n: groove(p[:, 1] - .318, .0011, .0012)); return C
# 5: open jaws of the same dark steel, edged in gold
def crank5():
    C = one('crank5', 1024); from shapes2d import inside; E = Y + .062
    J = [(.016, .000), (.078, -.014), (.120, .024), (.146, .090), (.146, .166), (.116, .236), (.066, .272), (.074, .212), (.078, .156), (.064, .104), (.040, .072), (.014, .060)]; K = [(.070, .010), (.108, .036), (.132, .094), (.132, .162), (.108, .220), (.100, .160), (.092, .100)]
    C.part('jaws', [A(inside([(E + b, s * a) for a, b in J], 0, .0250, .007), .004) for s in (1, -1)], .0034, 2200, .003, mat=steel(DARK, .18, 61.), hgt=lambda p, n: groove(np.abs(p[:, 0]) - .0150, .0012, .0013) * (np.abs(n[:, 0]) < .6))
    C.part('trim', [A(inside([(E + b, s * a) for a, b in K], g * .0245, .0052, .002), .001) for s in (1, -1) for g in (1, -1)], .0030, 1300, .001, mat=brass(.13, 63.)); C.part('lips', [A(tube([(0, E + .222, s * .0700), (0, E + .156, s * .0775), (0, E + .106, s * .0640), (0, E + .074, s * .0380)], .0110), .001) for s in (1, -1)], .0030, 640, .001, mat=steel('#d3d9e0', .10, 5.))
    C.part('glow', [A(tube([(x, E + .030, s * .072), (x, E + .092, s * .1080), (x, E + .160, s * .1120), (x, E + .206, s * .1010)], .0050)) for s in (1, -1) for x in (.0300, -.0300)], .0024, 900, .001, **lit(1.))
    C.part('yoke', [A(pipe((0, Y + .040, 0), (0, Y + .074, 0), .0640, .0390))], .0028, 500, .002, mat=enamel('#17181b', 62., .22), coat=.6)
    C.part('crown', [A(torus((0, .190, 0), (0, 1, 0), .0420, .0080)), A(torus((0, .446, 0), (0, 1, 0), .0500, .0080)), A(turned((0, 0, 0), [(0, -.186), (.014, -.184), (.033, -.170), (.038, -.150), (.036, -.112), (.030, -.100), (0, -.100)], (0, 1, 0)))], .0028, 900, .001, mat=brass(.14, 7.)); return C
ALL = [crank2, crank3, crank4, crank5]
if __name__ == '__main__':
    a = sys.argv[1:]
    for f in ALL:
        if f.__name__ in a or not a or a == ['write']: build(f(), '/tmp/wrench')
    write([f.__name__ for f in ALL], '/tmp/wrench', 'public/wrench.bin', stiff=True)
