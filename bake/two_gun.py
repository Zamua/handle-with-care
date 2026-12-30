"""The Twice Works' weapon: a price gun as big as a drill. python3 bake/two_gun.py -> public/two.bin. Made like the others (bake/arms.py): the handle runs along y through the origin, the front is +z."""
import sys, os; from arms import *; from arms import slim as slim_
CY = .128
def star(c, r, n, t):
    """a sale star lying in the xy plane, thick t"""
    return [A(box((c[0], c[1], c[2]), (r * .72, r * .72, t), .001, (0, 0, i * 90 / n))) for i in range(n)]
def w_two():
    C = one('w_two'); grip(C, '#3a2a20', True); trigger(C, '#d4d8dc')
    ink = lambda c: [('#e23b3b', text('2 = 1', c.p, (.062, CY + .004, .070), (0, 0, -1), (0, 1, 0), .046, 'lilita') * (c.n[:, 0] > .6) + text('2 = 1', c.p, (-.062, CY + .004, .070), (0, 0, 1), (0, 1, 0), .046, 'lilita') * (c.n[:, 0] < -.6)), ('#e23b3b', smooth(.0060, .0046, np.abs(c.p[:, 1] - CY + .040)) * (np.abs(c.n[:, 0]) > .5))]
    # the case, long and low, with a beak the label comes out of
    C.part('case', [A(box((0, CY, .055), (.056, .056, .110), .020)), A(box((0, CY - .012, .178), (.046, .034, .050), .012), .012), X(box((0, CY - .034, .222), (.036, .010, .030), .002), .001)], .0030, 1500, .002, mat=enamel('#ffcf2a', 7., .16, wear=.7, decal=ink), hgt=enamel_h(7., lambda p, n: -.0010 * smooth(.0030, .0010, np.abs(p[:, 2] - .140))), coat=.7)
    # the roll of labels on top, between two wheels, and the band that runs to the beak
    C.part('roll', [A(cyl((-.030, CY + .088, .030), (.030, CY + .088, .030), .056, .056, .003))], .0028, 760, .001, mat=lambda c: dict(alb=np.where((np.abs(np.hypot(c.p[:, 1] - CY - .088, c.p[:, 2] - .030) / .0045 % 1 - .5) < .2)[:, None] & (np.abs(c.n[:, 0]) > .6)[:, None], rgb('#c9b58a'), rgb('#f6efdc')), rough=.62))
    C.part('wheel', [A(cyl((s * .031, CY + .088, .030), (s * .038, CY + .088, .030), .064, .062, .003)) for s in (1, -1)] + [X(cyl((-.06, CY + .088 + math.sin(a) * .038, .030 + math.cos(a) * .038), (.06, CY + .088 + math.sin(a) * .038, .030 + math.cos(a) * .038), .0125, .0125, .001), .001) for a in np.arange(5) * 2 * math.pi / 5], .0026, 900, .001, mat=enamel('#e23b3b', 5., .2), coat=.8)
    C.part('axle', [A(cyl((-.048, CY + .088, .030), (.048, CY + .088, .030), .009, .009, .002)), *[A(box((s * .043, CY + .064, .030), (.004, .034, .012), .003)) for s in (1, -1)]], .0024, 420, .001, mat=steel('#c6ccd2', .16), coat=.4)
    C.part('band', [A(tube([(0, CY + .142, .046), (0, CY + .118, .106), (0, CY + .062, .150), (0, CY + .030, .196)], .0032)), A(box((0, CY + .032, .172), (.026, .0022, .040), .001, (28, 0, 0)))], .0024, 420, .001, mat=flatc('#f6efdc', .6))
    # the next label looks out of the beak; in front a rubber wheel that presses it on
    C.part('next', star((0, CY - .012, .234), .030, 3, .0022), .0020, 420, .0005, mat=lambda c: dict(alb=np.where((np.hypot(c.p[:, 0], c.p[:, 1] - CY + .012) < .017)[:, None], rgb('#e23b3b'), rgb('#ffe04a')), rough=.4), glow=.35)
    C.part('press', [A(cyl((-.024, CY - .052, .206), (.024, CY - .052, .206), .015, .015, .003))], .0024, 340, .001, mat=rubber('#26282c', 5.)); C.part('fork', [A(box((s * .029, CY - .040, .200), (.003, .020, .010), .002)) for s in (1, -1)], .0022, 240, .001, mat=steel('#a2a6aa', .24))
    # at the back the little window with the price, and the bell of the till
    gauge(C, (0, CY + .006, -.056), (0, .15, -1), .032, '#d4d8dc', .55); C.part('bell', [A(ell((0, CY + .060, .118), (.022, .016, .022))), A(cyl((0, CY + .054, .118), (0, CY + .060, .118), .025, .024, .002)), A(ell((0, CY + .078, .118), (.0055, .0055, .0055)))], .0022, 420, .001, mat=brass(.16), coat=.6)
    Screws([((s * .0565, CY + dy, z), (s, 0, 0)) for s in (1, -1) for z in (-.030, .138) for dy in (.036,)], .0056).add(C); C.extra['muzzle'] = [0, CY - .012, .250]; return C
def twolabel():
    """the label in the air and on a robot: a yellow star with a red middle and a 2 on it"""
    C = one('twolabel', 256); C.part('star', star((0, 0, 0), .11, 4, .0045), .0040, 520, .001, mat=lambda c: dict(alb=np.where((text('2=1', c.p, (0, 0, .004), (1, 0, 0), (0, 1, 0), .062, 'lilita') + text('2=1', c.p, (0, 0, -.004), (-1, 0, 0), (0, 1, 0), .062, 'lilita') > .5)[:, None], rgb('#ffffff'), np.where((np.hypot(c.p[:, 0], c.p[:, 1]) < .064)[:, None], rgb('#e23b3b'), rgb('#ffe04a'))), rough=.45), glow=.25); return C
def w5_two():
    """what it grows: a second roll behind the first, and a crown of price stars"""
    C = one('w5_two'); C.part('roll2', [A(cyl((-.026, CY + .068, -.060), (.026, CY + .068, -.060), .036, .036, .003))], .0028, 420, .001, mat=flatc('#f6efdc', .6)); C.part('wheel2', [A(cyl((s * .027, CY + .068, -.060), (s * .034, CY + .068, -.060), .042, .040, .003)) for s in (1, -1)], .0026, 420, .001, mat=brass(.18), coat=.5)
    C.part('stars', [k for s in (1, -1) for k in star((s * .060, CY + .030, .160), .024, 3, .004)], .0022, 420, .0005, mat=flatc('#ffe04a', .3), glow=.6, ao=0); return C
ALL = dict(w_two=w_two, twolabel=twolabel, w5_two=w5_two)
if __name__ == '__main__':
    if 'check' in sys.argv: [print(k, len(f().parts), 'parts') for k, f in ALL.items()]; sys.exit()
    for k in ALL: build(ALL[k](), '/tmp/arms'); slim_(k)
    write(list(ALL), '/tmp/arms/slim', 'public/two.bin', stiff=True)
