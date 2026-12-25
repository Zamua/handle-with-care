"""a test model for the textured path: a painted, chipped ball on a cloth foot, once in each layout. python3 bake/surftest.py out.bin"""
import sys; from surfkit import *
def ball():
    C = Cast('test_ball', 512); C.bone('root', (0, 0, 0))
    def paint(c):
        chip = smooth(.55, .8, fbm(c.p, .03, 4) + c.cv * .01); a = mixc('#c23a22', '#8d8f92', chip); dirt = smooth(.9, .3, c.ao) * .6; return dict(alb=mixc(a, '#3a2c20', dirt), rough=.32 + .2 * noise(c.p, .02) * .3 + chip * .1 + dirt * .4, metal=chip)
    C.part('ball', [S(ell((0, .25, 0), .2), None, 'root'), S(torus((0, .25, 0), (0, 1, 0), .2, .02), None, 'root', .004)], .006, 900, .004, mat=paint, hgt=lambda p, n: -.0012 * smooth(.55, .8, fbm(p, .03, 4)) + .0002 * fbm(p, .006, 3), coat=.6)
    C.part('foot', [S(box((0, .04, 0), (.17, .04, .17), .03), None, 'root')], .006, 400, .004, mat=lambda c: dict(alb=mixc('#33507e', '#22345a', smooth(-1, 1, fbm(c.p, .02, 3))), rough=.9), hgt=lambda p, n: .0005 * np.sin(p[:, 0] * 2200) * np.sin(p[:, 2] * 2200 + p[:, 1] * 2200), sheen=1.); return C
if __name__ == '__main__': build(ball(), 'out'); write(['test_ball'], 'out', sys.argv[1])
