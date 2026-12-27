"""Who works in the storage hall, and what they hold. python3 bake/hall_models.py [quick] [names] -> public/hall_models.bin"""
import sys; from surfkit import *; import foes2; from foes2 import *; from hob2 import leather, grain, grime, scratch, metal, folds
from bosses import K, m_, bx, el, cp, cy, to, tb, beam, nut, enlarged
Y_, C_, B_, O_, NV = '#f2bf2a', '#e9dfc6', '#3f63a0', '#e07a2a', '#24324a'
_en = enamel; big = lambda *a, wear=1., **k: _en(*a, wear=wear * .8, **k)
def wood(col='#c8965a', dark='#8a5a2c', w=.146, seed=0., marks=(), lab=None):
    """boards of a crate, nailed; lab(p, n) -> 0..1 where a sticky label is, in yellow"""
    def ax(p, n): a = np.argmax(np.abs(n), 1); u = np.where(a == 1, p[:, 2], p[:, 1]); l = np.where(a == 0, p[:, 2], p[:, 0]); return u, l, a
    def gap(p, n): u, l, a = ax(p, n); return np.abs((u / w + 50) % 1 - .5) * w - (w / 2 - .005)
    def mat(k):
        p = k.p; u, l, a = ax(p, k.n); i = np.floor(u / w + 50); q = np.stack([l * .9 + i * 3.1, u * 14, i * 1.7 + a], -1); g = fbm(q, .35, 4, seed); r = np.sin(noise(q, .9, seed + 2) * 9 + u * 90) * .5; al = mixc(col, dark, np.clip(.30 + .24 * g + .16 * r + .18 * np.sin(i * 12.9 + a * 3), 0, 1)); e = smooth(18, 80, k.cv)[:, None] * .45; al = al * (1 - e) + rgb('#ecd0a0') * e; al = al * (1 - .75 * smooth(-.004, .001, gap(p, k.n)))[:, None]
        al, d = grime(k, al, '#2f2013', .6, .7, .2); ro = .72 + .1 * g; 
        if lab is not None:
            m, t = lab(p, k.n); al = al * (1 - m[:, None]) + (rgb(Y_) * (1 + .05 * fbm(p, .02, 3))[:, None]) * m[:, None]; al = al * (1 - t[:, None]) + rgb('#2a2420') * t[:, None]; ro = ro * (1 - m) + .42 * m
        return dict(alb=al, rough=np.clip(ro, .3, .95))
    return dict(mat=mat, hgt=lambda p, n: -.0030 * smooth(-.005, .002, gap(p, n)) + .0010 * fbm(p * V(1, 1, 1), .012, 3, seed) + (.0016 * lab(p, n)[0] if lab is not None else 0), soft=.05)
def label(p, n):
    """a yellow label on each side, black edge, an arrow that says: here"""
    f = np.abs(n[:, 2]) >= np.abs(n[:, 0]); u = np.where(f, p[:, 0] * np.sign(n[:, 2]), -p[:, 2] * np.sign(n[:, 0])); v = p[:, 1] - .73; on = np.abs(n[:, 1]) < .5; b = np.maximum(np.abs(u) - .20, np.abs(v) - .145); m = smooth(.003, -.001, b) * on
    ln = smooth(.004, .0, np.abs(b + .022) - .004); ar = np.maximum(np.abs(v) - .028, np.abs(u + .05) - .085); hd = np.maximum(np.abs(v) - (.125 - u) * .85, .035 - u); return m, m * np.maximum(ln, smooth(.002, -.002, np.minimum(ar, hd)))
def sticker():
    """a crate that is none"""
    C = Cast('sticker', 1024); C.scale = 1.; b = C.bone; b('body', (0, .30, 0)); b('lid', (0, 1.12, -.42), 'body'); b('eyes', (0, 1.0, .1), 'body'); b('arm', (-.45, .86, .12), 'body'); b('fore', (-.66, .60, .22), 'arm'); b('gun', (-.62, .66, .56), 'fore')
    for q, z in (('F', 1), ('B', -1)): C.pair('leg' + q, (.29, .32, .29 * z), 'body'); C.pair('foot' + q, (.37, .10, .37 * z), 'leg' + q)
    H = .435; inside = S(box((0, .82, 0), (H - .05, .40, H - .05), .01), None, None, .002, '-')
    C.part('sides', [S(box((0, .30 + .40, 0), (H - .018, .40, H - .018), .008), None, 'body'), inside], .0085, 1000, .002, lambda P: .0015 * fbm(P, .08, 2), **wood(lab=label))
    bar = []
    for s in (-1, 1):
        for t in (-1, 1): bar.append(S(box((s * (H - .03), .70, t * (H - .03)), (.045, .40, .045), .008), None, 'body', .001))
        for y in (.335, 1.06): bar += [S(box((0, y, s * (H - .012)), (H - .07, .038, .026), .007), None, 'body', .001), S(box((s * (H - .012), y, 0), (.026, .038, H - .07), .007), None, 'body', .001)]
    C.part('bars', bar, .0080, 1100, .001, None, **wood('#b98448', '#7a4d24', .3, 4.))
    C.part('nails', [S(ngon((x, y, s * (H + .016)), (0, 0, 1), .012, .005), None, 'body', .0004) for s in (-1, 1) for x in (-.38, .38) for y in (.335, 1.06)] + [S(ngon((s * (H + .016), y, x), (1, 0, 0), .012, .005), None, 'body', .0004) for s in (-1, 1) for x in (-.38, .38) for y in (.335, 1.06)], .0055, 420, .0004, None, uv=.7, **iron('#7d7f82', .4, 2., .4))
    C.part('lid', [S(box((0, 1.135, 0), (H + .012, .034, H + .012), .008), None, 'lid'), *[S(box((x, 1.172, 0), (.05, .014, H - .02), .006), None, 'lid', .001) for x in (-.27, .27)]], .0085, 620, .001, None, **wood(seed=7.))
    C.part('dark', [S(box((0, .93, 0), (H - .055, .10, H - .055), .02), None, 'body')], .014, 160, .002, None, lambda k: dict(alb=np.tile(rgb('#15110e'), (len(k.p), 1)), rough=.9), None, uv=.4, soft=.05)
    # what looks out from under the lid
    E = V(.165, 1.04, .20); C.part('cups', [S(cyl(E + V(0, 0, -.12), E + V(0, 0, .02), .100, .118, .008), None, 'eyes'), S(cyl(E + V(0, 0, -.004), E + V(0, 0, .06), .094, .105, .002), None, None, .002, '-'), S(torus(E + V(0, 0, .018), (0, 0, 1), .112, .010), None, 'eyes', .001)], .0062, 520, .002, None, both=True, **iron('#7e8286', .34, 3., .5)); C.part('stalk', [S(cap((0, .92, .06), (0, 1.02, .09), .05), None, 'eyes'), S(cap((-.12, 1.02, .10), (.12, 1.02, .10), .034), None, 'eyes', .01)], .008, 200, .004, None, **iron('#5b5e63', .4, 5.))
    C.part('lens', [S(ell(E + V(0, 0, -.004), (.096, .096, .036)), None, 'eyes')], .0072, 200, .001, None, both=True, **lamp(AMB, E, .10)); C.part('brow', [S(box(E + V(0, .098, .035), (.115, .010, .062), .006, (24, 0, 20)), None, 'eyes')], .0058, 180, .001, None, both=True, **enamel(Y_, [], [], wear=1.2, seed=8.))
    # four legs with springs in them, shoes like doorstops
    for q, z in (('F', 1), ('B', -1)):
        C.part('leg' + q, [S(cyl((.28, .34, .28 * z), (.34, .20, .34 * z), .034, .030, .004), None, f'leg{q}L'), S(cyl((.30, .30, .30 * z), (.37, .10, .37 * z), .016, .016, .003), None, f'leg{q}L', .001), coil((.335, .215, .335 * z), (.366, .11, .366 * z), .030, .0075, 3, f'leg{q}L')], .0056, 560, .001, None, both=True, **iron('#a9601e', .42, 8. + z, .4)); C.part('foot' + q, [S(box((.385, .046, .385 * z + .02), (.075, .044, .098), .034), None, f'foot{q}L'), S(ell((.37, .10, .37 * z), .036), None, f'foot{q}L', .008)], .0068, 420, .004, None, both=True, **enamel(Y_, [plane(1, .03)], [], .008, wear=1.4, seed=9. + z))
    # the arm: a sprung lever, a gun with a roll of labels, one label ready on its tongue
    C.part('arm', [S(ell((-.45, .86, .12), .058), None, 'arm'), S(cap((-.45, .86, .12), (-.66, .60, .22), .026), None, 'arm', .008), S(ell((-.66, .60, .22), .045), None, 'fore', .004), S(cap((-.66, .60, .22), (-.62, .66, .56), .024), None, 'fore', .006)], .0066, 520, .004, None, **iron('#898d91', .32, 11., .4))
    C.part('gun', [S(box((-.62, .66, .66), (.075, .075, .115), .022), None, 'gun'), S(cyl((-.70, .78, .60), (-.54, .78, .60), .098, .098, .012), None, 'gun', .012), S(box((-.62, .605, .80), (.085, .012, .055), .006), None, 'gun', .006)], .0070, 620, .004, None, **enamel(O_, [plane(0, -.62)], [(-.62 + s * .078, .66 + y, .62 + z) for s in (-1, 1) for y in (-.05, .05) for z in (-.05, .09)], .009, wear=1.1, seed=12.))
    C.part('roll', [S(turned((-.62, .78, .60), [(.03, -.090), (.085, -.090), (.085, .090), (.03, .090)], (1, 0, 0)), None, 'gun')], .0075, 260, .001, None, lambda k: dict(alb=mixc(Y_, '#c7951c', np.clip(.3 + .3 * np.sin(np.hypot(k.p[:, 1] - .78, k.p[:, 2] - .60) * 900), 0, 1)), rough=.4), None, coat=.4, soft=.05)
    C.part('ready', [S(box((-.62, .625, .93), (.135, .005, .105), .003, (-8, 0, 0)), None, 'gun')], .0042, 240, .0005, lambda P: .004 * np.sin(P[..., 0] * 18), lambda k: (lambda e, a_: dict(alb=(rgb(Y_)[None] * (1 - e[:, None]) + rgb('#2a2420') * e[:, None]), rough=.4))(np.maximum(smooth(.004, .0, np.abs(np.maximum(np.abs(k.p[:, 0] + .62) - .115, np.abs(k.p[:, 2] - .93) - .085)) - .004), smooth(.002, -.002, np.maximum(np.abs(k.p[:, 0] + .62) - .02, np.abs(k.p[:, 2] - .92) - .05))), 0), None, glow=.12, uv=1.2, soft=.05)
    return C
def broom():
    """as long as half his floor: it lies on the ground and goes round with him. The head points to +z"""
    C = Cast('broom8', 512); C.scale = 1.6; C.bone('root', (0, 0, 0)); 
    C.part('wood', [S(bx((0, .52, 9.4), (.17, .11, 7.0), .05), None, 'root'), S(cp((0, 2.6, .2), (0, .56, 6.2), .085), None, 'root', .004), S(cp((0, .58, 5.0), (0, .62, 8.6), .07), None, 'root', .004)], .012, 520, .004, None, **wood('#b8452f', '#7f2a1c', .5, 1.)); C.part('steel', [S(bx((0, .53, z), (.20, .14, .10), .03), None, 'root') for z in (2.6, 6.2, 9.4, 12.6, 16.2)], .010, 300, .002, None, uv=.7, **iron('#c2c6ca', .3, 2.))
    C.part('bristles', [S(bx((0, .22, 9.4), (.24, .22, 6.95), .05), None, 'root')], .013, 620, .003, lambda P: .006 * np.sin(P[..., 2] * 120) * smooth(.5 * K, 0, P[..., 1]), lambda k: dict(alb=mixc('#e2b84a', '#9a7426', np.clip(.4 + .4 * np.sin(k.p[:, 2] * 260) + .3 * fbm(k.p, .02, 3), 0, 1)), rough=.9), lambda p, n: .003 * np.abs(np.sin(p[:, 2] * 260)), soft=.05, uv=.7); return C
ALL = dict(sticker=sticker, broom8=broom); BIG = ('broom8',)      # the Stacker and his box: stacker.py
if __name__ == '__main__':
    a = sys.argv[1:]
    for n in [x for x in a if x in ALL] or list(ALL):
        C = ALL[n](); build(C, 'out', C.size // 2 if 'quick' in a else C.size, procs=4)
        if n in BIG: enlarged(n, 1 / K, {})
    # joined into the packed file in place of the old ones, the others stay as they are
    write([n for n in ALL if os.path.exists(f'out/{n}.npz')], 'out', 'out/hall_some.bin', q8=(70, 64, 62)); import swap; swap.main('public/hall_models.bin', 'out/hall_some.bin')
