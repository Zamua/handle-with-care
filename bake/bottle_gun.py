"""Ship in a Bottle: a bottle in a brass cradle on a handle, with a little ship in it. python3 bake/bottle_gun.py -> public/bottle.bin. Made like the first eight (bake/arms.py): the handle runs along y through the origin, the front is +z. There is no glass here, so the bottle is held together by bands of it, and one looks in between."""
import sys, os; from arms import *; from arms import slim as slim_
CY, RB = .162, .074
glassy = lambda seed=0.: enamel('#8fd0bd', seed, .10, wear=.05)
def boat(C, o, s, res=.0026):
    """the ship itself, s: how big, o: where its deck is. Used in the bottle and out of it"""
    o = V(*o); P = lambda x, y, z: tuple(o + V(x, y, z) * s)
    hullf = [A(cap(P(0, -.10, -.30), P(0, -.10, .22), .165 * s, .150 * s)), A(cap(P(0, -.06, .20), P(0, .02, .52), .13 * s, .03 * s), .05 * s), X(box(P(0, .16, 0), (.60 * s, .19 * s, .90 * s), .01 * s), .008 * s), A(box(P(0, .03, -.36), (.13 * s, .09 * s, .09 * s), .02 * s), .012 * s)]
    C.part('hull', hullf, res * 1.1, 620, .001, mat=lambda c: (lambda o_: (o_.update(alb=np.where((smooth(.030, .022, np.abs((c.p[:, 1] - o[1]) / s + .055)) > .5)[:, None], rgb('#f0c866'), o_['alb'])), o_)[1])(wood('#9a4a30', 2, 2.)(c)), coat=.5)
    C.part('deck', [A(box(P(0, -.030, -.06), (.125 * s, .012 * s, .36 * s), .01 * s))], res, 160, .0005, mat=wood('#d8b07a', 2, 5.))
    C.part('mast', [A(cap(P(0, 0, -.14), P(0, .62, -.14), .017 * s, .011 * s)), A(cap(P(0, 0, .16), P(0, .52, .16), .016 * s, .010 * s)), A(cap(P(0, .03, .44), P(0, .18, .74), .013 * s, .008 * s)), *[A(cap(P(-w, y, z), P(w, y, z), .010 * s, .010 * s)) for w, y, z in ((.24, .54, -.13), (.27, .30, -.13), (.20, .45, .17), (.22, .24, .17))]], res * .9, 420, .0006, mat=wood('#6b4226', 1, 3.))
    # sails full of wind
    def cloth_(c): st = smooth(.32, .26, np.abs((c.p[:, 0] - o[0]) / (.105 * s) % 1 - .5))[:, None]; return dict(alb=rgb('#f6ead0') * (1 - st) + rgb('#e0654a') * st, rough=.75)
    C.part('sail', [q for w, y0, y1, z in ((.21, .32, .53, -.13), (.24, .07, .29, -.13), (.17, .26, .44, .17), (.19, .05, .23, .17)) for q in (A(ell(P(0, (y0 + y1) / 2, z + .035), (w * s, (y1 - y0) * .58 * s, .070 * s))), X(ell(P(0, (y0 + y1) / 2, z + .004), (w * 1.02 * s, (y1 - y0) * .60 * s, .070 * s)), .004 * s))], res * .9, 1100, .0006, mat=cloth_, both=True)
    C.part('flag', [A(box(P(.05, .655, -.14), (.055 * s, .030 * s, .006 * s), .003 * s)), A(ell(P(0, .63, -.14), (.018 * s,) * 3))], res * .8, 90, .0004, mat=flatc('#57a39c', .6)); C.part('gun', [A(cap(P(sx * .10, -.075, z), P(sx * .185, -.070, z), .021 * s, .018 * s)) for sx in (-1, 1) for z in (-.20, -.03, .14)], res * .8, 260, .0004, mat=brass(.2), coat=.4)
def bands(C, five=False):
    ring = lambda z, r, w=.0075: A(torus((0, CY, z), (0, 0, 1), r, w))
    bars = [A(cap((math.cos(a) * RB, CY + math.sin(a) * RB, -.060), (math.cos(a) * RB, CY + math.sin(a) * RB, .150), .0042)) for a in np.arange(4) * math.pi / 2 + math.pi / 4]
    C.part('glass', [ring(-.066, RB * .80, .010), ring(-.030, RB), ring(.120, RB), *bars, A(turned((0, CY, 0), [(RB * .98, .140), (RB * .80, .172), (RB * .46, .196), (RB * .34, .206), (RB * .34, .244), (RB * .46, .247), (RB * .46, .262), (RB * .24, .262), (RB * .24, .206), (RB * .40, .188), (RB * .74, .163), (RB * .90, .140)], (0, 0, 1)))], .0028, 1500, .001, mat=glassy(3.), coat=.9)
def w_bottle():
    C = one('w_bottle'); grip(C, '#5a3220', True); trigger(C, '#e0b04a')
    C.part('cradle', [A(box((0, CY - RB - .012, .040), (.030, .012, .118), .008)), *[A(torus((0, CY, z), (0, 0, 1), RB + .008, .0070)) for z in (-.004, .092)], A(box((0, .066, .012), (.020, .030, .034), .008), .010)], .0028, 900, .001, mat=brass(.20), coat=.5, hgt=turned_h(2))
    C.part('back', [A(turned((0, CY, 0), [(0, -.092), (RB * .84, -.092), (RB * .92, -.080), (RB * .92, -.060), (0, -.060)], (0, 0, 1)))], .0030, 520, .001, mat=wood('#8a4a2c', 0, 1.), hgt=wood_h(0, 1.), coat=.5)
    bands(C); C.part('sea', [A(ell((0, CY - .040, .042), (.058, .020, .100))), *[A(ell((math.sin(i * 2.4) * .032, CY - .024, -.03 + i * .024), (.020, .008, .013)), .006) for i in range(7)]], .0030, 420, .002, mat=enamel('#2f8f98', 6., .16, wear=0.), coat=.8)
    boat(C, (0, CY - .012, .028), .110, .0020)
    # a cork on a chain, a compass, a helm at the side
    C.part('cork', [A(cyl((0, CY, .252), (0, CY, .286), RB * .23, RB * .29, .003))], .0024, 200, .002, mat=wood('#c99a62', 2, 8.)); gauge(C, (0, CY + .010, -.094), (0, .15, -1), .034, '#e0b04a', .9)
    C.part('helm', [A(torus((.092, CY, .044), (1, 0, 0), .034, .0052)), A(ell((.094, CY, .044), (.008, .010, .010))), *[A(cap((.092, CY, .044), (.092, CY + math.sin(a) * .049, .044 + math.cos(a) * .049), .0036, .0044)) for a in np.arange(6) * math.pi / 3]], .0022, 620, .0006, mat=wood('#a8683a', 1, 4.), coat=.5)
    C.part('cord', [A(tube([(0, CY + RB * .4, .236), (.030, CY + .066, .200), (.040, CY + .088, .120), (.020, CY + .086, .092)], .0036))], .0020, 260, .0005, mat=flatc('#e8d6b0', .8)); Screws([((s * .016, CY - RB - .006, z), (0, -1, 0)) for s in (1, -1) for z in (-.050, .130)], .0050).add(C); C.extra['muzzle'] = [0, CY, .300]; return C
def bottle():
    """what he throws"""
    C = one('bottle', 256); g = lambda z, r: A(torus((0, 0, z), (0, 0, 1), r, .010)); C.part('glass', [g(-.10, .070), g(.0, .080), g(.10, .076), *[A(cap((math.cos(a) * .078, math.sin(a) * .078, -.10), (math.cos(a) * .078, math.sin(a) * .078, .11), .0065)) for a in np.arange(5) * 1.2566], A(pipe((0, 0, .12), (0, 0, .22), .034, .024)), A(turned((0, 0, 0), [(.080, .10), (.034, .15), (.030, .15), (.072, .10)], (0, 0, 1)))], .0040, 620, .001, mat=glassy(1.), coat=.9); C.part('cork', [A(cyl((0, 0, .21), (0, 0, .25), .026, .031, .003))], .0036, 90, .001, mat=wood('#c99a62', 2, 8.)); boat(C, (0, -.01, -.01), .135, .0036); return C
def shipling():
    """the ship once it is out: one long from stern to bowsprit"""
    C = one('shipling', 512); boat(C, (0, .14, 0), 1., .0125); return C
def w5_bottle():
    """what it grows: a second, smaller bottle under the first, and a lantern"""
    C = one('w5_bottle'); c = V(0, CY - RB - .046, .070); C.part('small', [A(torus(tuple(c + V(0, 0, z)), (0, 0, 1), .028, .0048)) for z in (-.040, .0, .040)] + [A(cap(tuple(c + V(math.cos(a) * .029, math.sin(a) * .029, -.04)), tuple(c + V(math.cos(a) * .029, math.sin(a) * .029, .045)), .0032)) for a in np.arange(5) * 1.2566] + [A(pipe(tuple(c + V(0, 0, .046)), tuple(c + V(0, 0, .092)), .015, .010))], .0024, 620, .0006, mat=glassy(2.), coat=.9)
    C.part('lantern', [A(cyl((0, CY + RB + .012, .044), (0, CY + RB + .022, .044), .020, .018, .003)), A(cyl((0, CY + RB + .062, .044), (0, CY + RB + .074, .044), .021, .006, .003)), *[A(cap((math.cos(a) * .017, CY + RB + .02, .044 + math.sin(a) * .017), (math.cos(a) * .017, CY + RB + .064, .044 + math.sin(a) * .017), .0022)) for a in np.arange(4) * math.pi / 2]], .0022, 420, .0006, mat=brass(.18), coat=.5); C.part('flame', [A(ell((0, CY + RB + .042, .044), (.010, .016, .010)))], .0020, 120, .0004, mat=flatc('#ffd27a', .3), glow=1., ao=0); return C
ALL = dict(w_bottle=w_bottle, bottle=bottle, shipling=shipling, w5_bottle=w5_bottle)
if __name__ == '__main__':
    if 'check' in sys.argv: [print(k, len(f().parts), 'parts') for k, f in ALL.items()]; sys.exit()
    for k in ALL: build(ALL[k](), '/tmp/arms'); slim_(k)
    write(list(ALL), '/tmp/arms/slim', 'public/bottle.bin', stiff=True)
