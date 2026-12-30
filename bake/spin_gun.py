"""The second story's first weapon: the drum of a washing machine on a handle. python3 bake/spin_gun.py -> public/spin.bin. Made like the first eight (bake/arms.py): the handle runs along y through the origin, the front is +z."""
import sys, os; from arms import *; from arms import slim as slim_
CY, R0 = .150, .088
def front(col, C):
    ring = [(R0 * .80, .000), (R0 * 1.10, .000), (R0 * 1.16, .016), (R0 * 1.08, .036), (R0 * .88, .040), (R0 * .78, .026)]
    C.part('mouth', [A(turned((0, CY, .176), ring, (0, 0, 1)))], .0028, 900, .001, mat=steel('#d4d8dc', .10), coat=.6, hgt=turned_h(2)); C.part('seal', [A(torus((0, CY, .186), (0, 0, 1), R0 * .80, .0075))], .0026, 420, .001, mat=rubber('#2a2c31', 2.)); C.part('door', [A(tube([(-R0 * 1.10, CY + .030, .200), (-R0 * 1.42, CY + .034, .206), (-R0 * 1.42, CY - .034, .206), (-R0 * 1.10, CY - .030, .200)], .0058))], .0024, 260, .001, mat=steel('#a2a6aa', .24))
def w_spin():
    C = one('w_spin'); grip(C, '#23343a', True); trigger(C, '#d4d8dc'); W, H, L = .094, .092, .112
    ink = lambda c: [('#e8503c', text('SPIN', c.p, (.095, CY - .058, .035), (0, 0, -1), (0, 1, 0), .034, 'lilita') * (c.n[:, 0] > .6) + text('SPIN', c.p, (-.095, CY - .058, .035), (0, 0, 1), (0, 1, 0), .034, 'lilita') * (c.n[:, 0] < -.6)), ('#e8503c', smooth(.0050, .0038, np.abs(c.p[:, 1] - CY + .034)) * (np.abs(c.n[:, 0]) > .5))]
    # half a washing machine: the enamel case, its round front, the drum with its holes behind the glass
    C.part('case', [A(box((0, CY, .062), (W, H, L), .026)), X(cyl((0, CY, .06), (0, CY, .20), R0 * .86, R0 * .86, .002), .003), *[X(box((s * .098, CY + .040, .020 + i * .013), (.012, .018, .0028), .002), .001) for s in (1, -1) for i in range(6)]], .0030, 1500, .002, mat=enamel('#8fd6cc', 7., .16, wear=.7, decal=ink), hgt=enamel_h(7., lambda p, n: -.0010 * smooth(.0030, .0010, np.minimum(np.abs(p[:, 2] + .012), np.abs(p[:, 2] - .150)))), coat=.7)
    hole = lambda p: smooth(.0036, .0026, np.hypot(((np.arctan2(p[:, 1] - CY, p[:, 0]) / (2 * np.pi) * 24 + .5 * (np.floor(p[:, 2] / .016) % 2)) % 1 - .5) * .020, (p[:, 2] / .016) % 1 * .016 - .008))
    C.part('drum', [A(pipe((0, CY, .058), (0, CY, .180), R0 * .85, R0 * .80)), A(cyl((0, CY, .050), (0, CY, .060), R0 * .84, R0 * .84, .002)), *[A(cap((math.cos(a) * R0 * .76, CY + math.sin(a) * R0 * .76, .066), (math.cos(a) * R0 * .76, CY + math.sin(a) * R0 * .76, .172), .0085), .004) for a in (.5, 2.6, 4.7)]], .0030, 1100, .001, mat=lambda c: (lambda o: (o.update(alb=o['alb'] * (1 - .85 * hole(c.p) * (np.abs(c.n[:, 2]) < .6))[:, None]), o)[1])(steel('#c6ccd2', .16)(c)), coat=.4)
    front('', C)
    # on top the drawer for the powder, the big dial, two lights; at the back the hose
    C.part('top', [A(box((0, CY + .098, .030), (.070, .014, .062), .010)), A(cyl((0, CY + .104, .092), (0, CY + .122, .092), .020, .017, .004))], .0026, 620, .001, mat=enamel('#f4efe2', 3., .2), coat=.7); C.part('dial', [A(cyl((0, CY + .110, .030), (0, CY + .132, .030), .034, .029, .005)), A(box((0, CY + .134, .030), (.0042, .005, .026), .002), .002)], .0024, 520, .001, mat=enamel('#e8503c', 5., .2), coat=.8)
    C.part('lamp', [A(ell((s * .046, CY + .113, .066), (.0085, .0070, .0085))) for s in (1, -1)], .0018, 160, .0005, mat=flatc('#8ff0e4', .2), glow=1., ao=0); gauge(C, (0, CY + .012, -.054), (0, .15, -1), .034, '#d4d8dc', .55)
    C.part('hose', [A(tube([(-.052, CY + .060, -.046), (-.066, CY + .040, -.100), (-.040, CY - .055, -.112), (-.016, CY - .100, -.070), (0, .040, -.030)], .0105))], .0026, 620, .001, mat=rubber('#c9c6bd', 4.), hgt=lambda p, n: .0016 * np.abs(np.sin((p[:, 1] + p[:, 2]) * 330))); C.part('clip', [A(torus((-.055, CY + .056, -.056), (.2, .3, 1), .0125, .0032)), A(torus((-.018, CY - .098, -.072), (.3, .8, .7), .0125, .0032))], .0018, 240, .0005, mat=brass(.24)); C.part('foot', [A(cyl((s * .066, CY - .104, z), (s * .066, CY - .088, z), .014, .012, .003)) for s in (1, -1) for z in (-.020, .140)], .0026, 280, .001, mat=rubber('#26282c', 5.))
    Screws([((s * .0945, CY + .066, z), (s, 0, 0)) for s in (1, -1) for z in (-.034, .150)] + [((s * .0945, CY - .078, z), (s, 0, 0)) for s in (1, -1) for z in (-.034, .150)], .0058).add(C); C.extra['muzzle'] = [0, CY, .222]; return C
def spindrum():
    """what is seen to go round in its mouth: three blades and a ring, with a wet sock in it"""
    C = one('spindrum', 256); C.part('blade', [A(box((math.cos(a) * R0 * .48, math.sin(a) * R0 * .48, 0), (R0 * .30, .010, .010), .004, (0, 0, math.degrees(a)))) for a in (0, 2.0944, 4.1888)] + [A(ell((0, 0, .002), (.018, .018, .016)), .004)], .0034, 420, .001, mat=steel('#d4d8dc', .16), coat=.4); return C
def spinwash():
    """what it throws when nobody is in it: a wet bundle, a sock, a striped towel, something red"""
    C = one('spinwash', 256); cl = lambda col, st=None: (lambda c: dict(alb=np.tile(rgb(col), (len(c.p), 1)) * (.72 + .28 * smooth(-.4, .6, fbm(c.p, .02, 3)))[:, None] * (1 - .45 * (smooth(.3, .2, np.abs(c.p[:, 0] / .034 % 1 - .5))[:, None] if st else 0)), rough=.55))
    wr = lambda P: .009 * fbm(P, .035, 3) + .004 * np.sin(P[..., 1] * 90 + P[..., 0] * 40)
    C.part('towel', [A(ell((0, 0, 0), (.085, .070, .080))), A(cap((.03, .05, .02), (.11, .09, -.03), .026), .03), A(cap((-.05, -.03, .03), (-.12, -.08, .06), .024), .03)], .0046, 620, .012, wr, cl('#e9f2f4', 1)); C.part('red', [A(torus((.01, .005, -.01), (.4, 1, .2), .074, .024)), A(cap((-.06, .05, -.03), (-.10, .10, -.07), .022), .02)], .0046, 460, .01, wr, cl('#d8503c')); C.part('sock', [A(cap((.05, -.04, .05), (.09, -.11, .06), .024)), A(cap((.09, -.11, .06), (.05, -.14, .09), .021), .02)], .0040, 260, .006, wr, cl('#3f8f9a', 1)); return C
def w5_spin():
    """what it grows: a crown of spray nozzles, a bigger dial"""
    C = one('w5_spin'); C.part('nozzle', [A(cyl((math.cos(a) * R0 * 1.24, CY + math.sin(a) * R0 * 1.24, .150), (math.cos(a) * R0 * 1.30, CY + math.sin(a) * R0 * 1.30, .232), .0125, .0085, .003)) for a in np.arange(6) * math.pi / 3 + .52] + [A(torus((0, CY, .160), (0, 0, 1), R0 * 1.25, .0060))], .0028, 900, .001, mat=brass(.18), coat=.5); C.part('tip', [A(ell((math.cos(a) * R0 * 1.30, CY + math.sin(a) * R0 * 1.30, .234), .0075)) for a in np.arange(6) * math.pi / 3 + .52], .0020, 240, .0005, mat=flatc('#8ff0e4', .2), glow=1., ao=0); return C
ALL = dict(w_spin=w_spin, spindrum=spindrum, spinwash=spinwash, w5_spin=w5_spin)
if __name__ == '__main__':
    if 'check' in sys.argv: [print(k, len(f().parts), 'parts') for k, f in ALL.items()]; sys.exit()
    for k in ALL: build(ALL[k](), '/tmp/arms'); slim_(k)
    write(list(ALL), '/tmp/arms/slim', 'public/spin.bin', stiff=True)
