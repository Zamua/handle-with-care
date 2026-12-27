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
def stacker():
    """eight metres of order: a lifting mast on two floor polishers, with spectacles, a peaked cap and a brush for a moustache"""
    foes2.SZ = 1.2; C = Cast('stacker', 1024); C.scale = 1.6; b = lambda n, p, q=None: C.bone(n, m_(*p), q); pr = lambda n, p, q=None: C.pair(n, tuple(m_(*p)), q)
    b('hips', (0, 3.5, 0)); b('mast', (0, 3.75, 0), 'hips'); b('chest', (0, 4.95, 0), 'mast'); b('cab', (0, 6.35, .08), 'chest'); b('jaw', (0, 6.62, .30), 'cab'); b('hat', (0, 7.44, .05), 'cab'); b('browL', (.25, 7.36, .62), 'cab'); b('browR', (-.25, 7.36, .62), 'cab'); b('duster', (.30, 5.5, -.45), 'chest')
    pr('arm', (.98, 5.78, 0), 'chest'); pr('fore', (1.22, 4.35, .06), 'arm'); pr('hand', (1.22, 3.0, .22), 'fore'); pr('thigh', (.46, 3.38, 0), 'hips'); pr('shin', (.62, 1.95, .10), 'thigh'); pr('foot', (.66, .42, 0), 'shin')
    s2 = (1, -1)
    C.part('pelvis', [S(bx((0, 3.48, 0), (.50, .26, .36), .10), None, 'hips'), S(cy((-.62, 3.38, 0), (.62, 3.38, 0), .17), None, 'hips', .01), S(bx((0, 3.70, .30), (.30, .10, .10), .04), None, 'hips', .006)], .0085, 620, .006, None, **big(O_, [plane(1, 3.48 * K)], [tuple(m_(s * x, 3.62, .37)) for s in s2 for x in (.18, .40)], .012, seed=1., hazard=(lambda p: smooth(3.42 * K, 3.40 * K, p[:, 1]) * (np.abs(p[:, 0]) < .5 * K), (1, 1, 0), .06)))
    C.part('railsA', [S(beam((s * .27, 3.6, 0), (s * .27, 5.35, 0), .075, .12, .02, up=(0, 0, 1)), None, 'mast') for s in s2] + [S(beam((-.27, y, -.06), (.27, y, -.06), .05, .05, .01), None, 'mast', .001) for y in (3.9, 4.45)], .0062, 520, .001, None, **big(B_, [], [tuple(m_(s * .27, y, .125)) for s in s2 for y in (3.8, 4.2, 4.6)], .009, seed=2.))
    C.part('railsB', [S(beam((s * .14, 4.55, .02), (s * .14, 6.35, .02), .05, .09, .015, up=(0, 0, 1)), None, 'chest') for s in s2] + [S(cy((0, 5.95, -.1), (0, 6.6, .02), .17, .14), None, 'cab', .004)] + [S(to((0, 6.05 + i * .13, -.07 + i * .026), (0, 1, .18), .165, .035), None, 'cab', .002) for i in range(4)], .0062, 620, .001, None, **iron('#a3a8ad', .28, 3., .3))
    C.part('chains', [tb([(s * .05, 3.75, .07), (s * .05, 4.5, .09), (s * .05, 5.2, .07)], .032, 'mast') for s in s2], .0058, 300, .001, None, **iron('#6f7276', .34, 72., .5, lambda p, n: .003 * np.sign(np.sin(p[:, 1] * 330))))
    T = [S(bx((0, 5.42, .08), (.60, .56, .40), .20), None, 'chest'), S(bx((0, 4.98, .06), (.42, .22, .30), .12), None, 'chest', .03)]
    def shirt(p, n): return smooth(.30, .28, np.abs(p[:, 0]) / K + (6.0 - p[:, 1] / K) * .16) * smooth(.2, .5, n[:, 2]) * (p[:, 1] > 5.0 * K)
    bd = big(NV, [plane(1, 5.05 * K)], [], .012, seed=4., wear=.8); bm = bd['mat']
    def body(k): m = bm(k); w = shirt(k.p, k.n)[:, None]; m['alb'] = m['alb'] * (1 - w) + rgb(C_) * (1 + .04 * fbm(k.p, .03, 3))[:, None] * w; m['metal'] = m['metal'] * (1 - w[:, 0]); return m
    C.part('body', T, .0092, 1100, .02, lambda P: .003 * fbm(P, .10, 2), mat=body, hgt=bd['hgt'], soft=.05, coat=.3)
    C.part('lapel', [S(bx((s * .30, 5.60, .46), (.055, .36, .03), .02, (0, 0, s * 14)), None, 'chest') for s in s2] + [S(bx((.40, 5.42, .485), (.13, .02, .02), .01), None, 'chest', .001)], .0062, 360, .001, None, **big(B_, [], [], seed=5.))
    C.part('buttons', [S(el((0, y, .485), (.045, .045, .03)), None, 'chest') for y in (5.62, 5.40, 5.18)] + [S(cp((x, 5.38, .49), (x, 5.62 + h, .49), .022), None, 'chest', .0004) for x, h in ((.33, .02), (.40, .06), (.47, 0))], .0046, 420, .0004, None, **iron('#d9a33a', .25, 6., .1))
    C.part('tie', [S(el((s * .155, 5.95, .47), (.15, .105, .06), (0, 0, s * 8)), None, 'chest') for s in s2] + [S(el((0, 5.95, .50), (.055, .06, .06)), None, 'chest', .004)], .0060, 420, .004, None, **cloth('#c0392b', '#8d2419', 2., dirt=.3))
    C.part('yoke', [S(cy((-.98, 5.80, 0), (.98, 5.80, 0), .12), None, 'chest'), *[S(el((s * .98, 5.80, 0), (.22, .24, .24)), None, 'chest', .01) for s in s2]], .0078, 460, .01, None, **big(O_, [], [], seed=7.))
    # a duster on his back, always at hand
    C.part('stick', [S(cp((.30, 4.75, -.42), (.30, 6.1, -.48), .035), None, 'duster'), S(bx((.30, 5.2, -.40), (.10, .05, .08), .02), None, 'chest', .001)], .0055, 160, .001, None, **wood('#c8965a', '#8a5a2c', 1.))
    C.part('feathers', [S(el((.30 + .10 * math.cos(a) * q, 6.30 + .20 * h, -.48 + .10 * math.sin(a) * q), (.11, .22, .11), (math.sin(a) * 25 * q, 0, -math.cos(a) * 25 * q)), None, 'duster', .008) for h in (0, 1.0) for a in np.arange(6) * 1.05 for q in (1.3 - h * .5,)], .0085, 620, .008, lambda P: .006 * np.sin(P[..., 0] * 260) * np.sin(P[..., 2] * 260), lambda k: dict(alb=mixc('#e58fa0', '#a83f5a', np.clip(.4 + .5 * fbm(k.p, .015, 3), 0, 1)), rough=.9), lambda p, n: .002 * noise(p, .006), sheen=.8, sss=.3, soft=.05)
    # head: a cream box, neat edges
    HD = (0, 6.98, .14); C.part('head', [S(bx(HD, (.50, .40, .42), .16), None, 'cab'), S(bx((0, 6.62, .12), (.34, .12, .32), .08), None, 'cab', .01), S(cy((-.60, 6.95, .05), (.60, 6.95, .05), .13), None, 'cab', .006)], .0085, 900, .01, lambda P: .002 * fbm(P, .08, 2), **big(C_, [plane(1, 6.72 * K)], [tuple(m_(s * .515, 7.2, z)) for s in s2 for z in (-.1, .3)], .010, seed=10., wear=.7))
    C.part('jaw', [S(bx((0, 6.60, .40), (.27, .09, .14), .05), None, 'jaw')], .0068, 260, .002, None, **big(C_, [], [], seed=11., wear=.7)); C.part('mouth', [S(bx((0, 6.69, .50), (.24, .025, .05), .01), None, 'cab')], .006, 80, .001, None, lambda k: dict(alb=np.tile(rgb('#3a1410'), (len(k.p), 1)), rough=.7), None, uv=.5, soft=.05)
    E = lambda s, z=.58: (s * .245, 7.06, z); C.part('specs', [S(to(E(s, .60), (0, 0, 1), .205, .034), None, 'cab') for s in s2] + [S(cp((-.05, 7.08, .62), (.05, 7.08, .62), .026), None, 'cab', .001)] + [S(cp((s * .44, 7.08, .59), (s * .54, 7.10, .05), .022), None, 'cab', .001) for s in s2], .0050, 620, .001, None, **iron('#d9a33a', .22, 12., .05))
    c0 = m_(*E(1)); C.part('eyes', [S(el(E(s, .555), (.185, .185, .06)), None, 'cab') for s in s2], .0062, 320, .001, None, **lamp('#ffd27a', tuple(c0), .19 * K))
    C.part('pupils', [S(el(E(s, .612), (.062, .075, .02)), None, 'cab') for s in s2], .0045, 160, .001, None, lambda k: dict(alb=np.tile(rgb('#1d1410'), (len(k.p), 1)), rough=.2), None, uv=.8, coat=.8, soft=.05)
    bris = lambda p, n: .0035 * np.abs(np.sin(p[:, 0] * 420 + noise(p, .01) * 2)); hair = lambda c1, c2: lambda k: dict(alb=mixc(c1, c2, np.clip(.4 + .4 * np.sin(k.p[:, 0] * 420) + .3 * fbm(k.p, .01, 2), 0, 1)), rough=.85)
    C.part('tache', [S(bx((s * .17, 6.80 - .02, .60), (.20, .085, .07), .05, (0, 0, -s * 14)), None, 'cab', .008) for s in s2], .0058, 420, .008, lambda P: .003 * np.sin(P[..., 0] * 420), hair('#7a4a2a', '#3f2413'), bris, sheen=.5, soft=.05)
    for s, q in ((1, 'L'), (-1, 'R')): C.part('brow' + q, [S(bx((s * .25, 7.35, .64), (.17, .04, .05), .03, (0, 0, s * 6)), None, 'brow' + q)], .0056, 160, .002, lambda P: .002 * np.sin(P[..., 0] * 420), hair('#7a4a2a', '#3f2413'), bris, sheen=.5, soft=.05)
    C.part('cap', [S(cy((0, 7.36, .08), (0, 7.54, .06), .50, .52, .03), None, 'hat'), S(cy((0, 7.52, .06), (0, 7.70, .02), .60, .56, .07), None, 'hat', .01)], .0085, 620, .008, None, **cloth(B_, '#2b4673', 3., dirt=.3)); C.part('peak', [S(el((0, 7.40, .52), (.44, .05, .30), (14, 0, 0)), None, 'hat')], .0070, 240, .002, None, **leather('#1c1f26', 1.) if False else iron('#1c1f26', .25, 14., 0.)); C.part('badge', [S(ngon(m_(0, 7.60, .60), (0, .1, 1), .11 * K, .02 * K, 8), None, 'hat')], .0048, 100, .001, None, **iron('#f0bb3a', .2, 15., 0.))
    # arms: thin girders with a ram along them, hands like forks
    C.part('upper', [S(beam((.98, 5.80, 0), (1.22, 4.35, .06), .085, .105, .03), None, 'armL'), S(cp((.93, 5.35, .15), (1.12, 4.5, .17), .055), None, 'armL', .002)], .0068, 420, .003, None, both=True, **big(B_, [], [tuple(m_(1.04, 5.4, .11)), tuple(m_(1.14, 4.8, .13))], .010, seed=20.)); C.part('elbow', [S(el((1.22, 4.35, .06), (.17, .19, .19)), None, 'foreL'), S(beam((1.22, 4.35, .06), (1.22, 3.10, .20), .075, .095, .03), None, 'foreL', .008)], .0072, 460, .006, None, both=True, **big(O_, [], [tuple(m_(1.30, y, .12)) for y in (4.0, 3.6)], .010, seed=21.))
    C.part('hand', [S(bx((1.22, 2.93, .24), (.20, .15, .12), .05), None, 'handL'), *[S(bx((1.22 + x, 2.58, .26 + .02), (.055, .34, .04), .02), None, 'handL', .008) for x in (-.13, .13)], S(cp((1.04, 2.95, .32), (1.02, 2.62, .48), .045), None, 'handL', .008)], .0062, 520, .006, None, both=True, **iron('#c2c6ca', .26, 22., .25))
    # legs: two struts each, a round knee, a floor polisher for a foot
    C.part('thigh', [S(beam((.46, 3.38, 0), (.62, 1.95, .10), .10, .12, .03), None, 'thighL'), S(cp((.44, 3.1, .16), (.58, 2.15, .24), .06), None, 'thighL', .002)], .0072, 420, .003, None, both=True, **big(B_, [], [tuple(m_(.52, 2.9, .13)), tuple(m_(.58, 2.4, .19))], .010, seed=23.)); C.part('knee', [S(cy((.42, 1.95, .10), (.82, 1.95, .10), .21), None, 'shinL'), S(cp((.62, 1.85, .10), (.66, .55, 0), .085, .07), None, 'shinL', .01), S(cp((.50, 1.7, 0), (.56, .75, -.08), .04), None, 'shinL', .002)], .0072, 520, .006, None, both=True, **big(O_, [], [], seed=24.))
    C.part('dome', [S(cy((.66, .20, .06), (.66, .46, .03), .60, .34, .10), None, 'footL'), S(el((.66, .42, 0), .20), None, 'footL', .02)], .0088, 520, .01, None, both=True, **big(C_, [plane(1, .24 * K)], [tuple(m_(.66 + .46 * math.cos(a), .33, .05 + .46 * math.sin(a))) for a in np.arange(6) * 1.05], .010, seed=25., wear=.9)); C.part('brush', [S(cy((.66, .02, .06), (.66, .21, .06), .66, .62, .03), None, 'footL')], .0088, 320, .002, lambda P: .003 * np.sin(np.arctan2(P[..., 0] - .66 * K, P[..., 2] - .06 * K) * 60), lambda k: dict(alb=mixc('#d9b45a', '#8a6a2a', np.clip(.4 + .4 * np.sin(np.arctan2(k.p[:, 0] - .66 * K, k.p[:, 2]) * 60) + .3 * (1 - k.ao), 0, 1)), rough=.9), None, both=True, uv=.8, soft=.05)
    return C
def broom():
    """as long as half his floor: it lies on the ground and goes round with him. The head points to +z"""
    C = Cast('broom8', 512); C.scale = 1.6; C.bone('root', (0, 0, 0)); 
    C.part('wood', [S(bx((0, .52, 9.4), (.17, .11, 7.0), .05), None, 'root'), S(cp((0, 2.6, .2), (0, .56, 6.2), .085), None, 'root', .004), S(cp((0, .58, 5.0), (0, .62, 8.6), .07), None, 'root', .004)], .012, 520, .004, None, **wood('#b8452f', '#7f2a1c', .5, 1.)); C.part('steel', [S(bx((0, .53, z), (.20, .14, .10), .03), None, 'root') for z in (2.6, 6.2, 9.4, 12.6, 16.2)], .010, 300, .002, None, uv=.7, **iron('#c2c6ca', .3, 2.))
    C.part('bristles', [S(bx((0, .22, 9.4), (.24, .22, 6.95), .05), None, 'root')], .013, 620, .003, lambda P: .006 * np.sin(P[..., 2] * 120) * smooth(.5 * K, 0, P[..., 1]), lambda k: dict(alb=mixc('#e2b84a', '#9a7426', np.clip(.4 + .4 * np.sin(k.p[:, 2] * 260) + .3 * fbm(k.p, .02, 3), 0, 1)), rough=.9), lambda p, n: .003 * np.abs(np.sin(p[:, 2] * 260)), soft=.05, uv=.7); return C
ALL = dict(sticker=sticker, stacker=stacker, broom8=broom); BIG = ('stacker', 'broom8')
if __name__ == '__main__':
    a = sys.argv[1:]
    for n in [x for x in a if x in ALL] or list(ALL):
        C = ALL[n](); build(C, 'out', C.size // 2 if 'quick' in a else C.size, procs=4)
        if n in BIG: enlarged(n, 1 / K, {})
    if all(os.path.exists(f'out/{n}.npz') for n in ALL): write(list(ALL), 'out', 'public/hall_models.bin', q8=(70, 64, 62))
