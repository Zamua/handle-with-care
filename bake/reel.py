"""The point that reels him in: a cage of two crossed diamonds round a bright core, so that from every side it is a diamond and never a ring. Enamel and light are magenta: blue belongs to the swing points, the bolts and the magnets.
python3 bake/reel.py -> public/reel.bin. Metres; drawn about as big (src/main.js)."""
import arms as T; from arms import *
PINK, GLOW = '#c4129a', '#ff2f98'; W_, H_ = .44, .56      # half as wide and half as high as it is
at = lambda a, q, y=0.: (math.cos(a) * q, y, math.sin(a) * q)
def frame(k, w, d, ax, r=.010):
    """a diamond standing up, k of the full size, its bar 2w wide and 2d deep. ax: 0 across x, 2 across z"""
    n = math.hypot(1 / W_, 1 / H_)
    def f(P):
        u, v = np.abs(P[..., ax]), P[..., 2 - ax]; e = (u / W_ + np.abs(P[..., 1]) / H_ - k) / n; x, y = np.abs(e) - w + r, np.abs(v) - d + r; return np.hypot(np.maximum(x, 0), np.maximum(y, 0)) + np.minimum(np.maximum(x, y), 0) - r
    m = V(W_, H_, W_) * k + .08; return f, -m, m
def gem(rw, rh, r=.012):
    n = math.sqrt(2 / rw ** 2 + 1 / rh ** 2); f = lambda P: (np.abs(P[..., 0]) / rw + np.abs(P[..., 2]) / rw + np.abs(P[..., 1]) / rh - 1) / n - r; m = V(rw, rh, rw) + .04; return f, -m, m
def reelpoint():
    C = one('reelpoint', 512); C.scale = .9; q4 = [i * math.pi / 2 for i in range(4)]
    band = lambda c: [('#17181b', smooth(.012, -.004, np.abs(np.abs(c.p[:, 1]) / H_ - .5) - .085))]
    C.part('frame', [A(frame(1., .036, .050, ax), .006) for ax in (0, 2)], .0075, 2400, .002, mat=enamel(PINK, 71., .26, decal=band), coat=.5)
    C.part('light', [A(frame(.865, .0085, .020, ax, .004)) for ax in (0, 2)], .0060, 1000, .001, mat=flatc(GLOW, .3), glow=.95, ao=0)
    C.part('corners', [A(cyl(at(a, W_ - .075), at(a, W_ + .045), .066, .040, .010), .004) for a in q4] + [A(cyl((0, -H_ + .10, 0), (0, -H_ - .075, 0), .074, .030, .010), .004)], .0065, 1100, .002, mat=steel('#7f858c', .28, 3.))
    C.part('studs', [A(ell(at(a, W_ + .045), (.024, .024, .024))) for a in q4], .0050, 260, .001, mat=brass(.2, 9.))
    C.part('core', [A(gem(.150, .215))], .0160, 260, .001, mat=flatc(GLOW, .12), glow=1., coat=1., ao=0)
    C.part('belt', [A(torus((0, 0, 0), (0, 1, 0), .175, .014))] + [A(cap(at(a, .180), at(a, W_ - .06), .0115), .004) for a in q4], .0055, 620, .002, mat=brass(.2, 9.))
    C.part('neck', [A(cyl((0, H_ - .11, 0), (0, H_ + .060, 0), .078, .052, .012)), A(ell((0, H_ + .075, 0), (.074, .060, .074)), .012), A(cyl((0, H_ + .10, 0), (0, H_ + .160, 0), .030, .030, .004), .004)], .0065, 700, .002, mat=steel('#5d6269', .32, 6.)); C.part('collar', [A(torus((0, H_ + .030, 0), (0, 1, 0), .060, .012))], .0055, 260, .001, mat=brass(.2, 7.))
    return C
if __name__ == '__main__': os.makedirs('/tmp/arms/slim', exist_ok=True); build(reelpoint(), '/tmp/arms'); slim('reelpoint'); write(['reelpoint'], '/tmp/arms/slim', 'public/reel.bin', stiff=True)
