"""What unfolds out of the Tow Truck when he stands up: hips, a chest full of engine, legs, the left arm with its fist, the joints of the right one. All the rest of him is the truck itself (tow.py): his cab is the head, the wheels sit at his shoulders, on his back and at his heels, the bed is his back and his calves, the crane his right arm. How the two fit together: src/places/city/tow_parts.js.
He stands with his soles on the floor and looks ahead (z), nine metres high"""
import foes2; from cloud_models import *; from tow import ORA, CRE, NAVY, DARK, haz, tubeS
# how far out his arms are; the left forearm and the fist are drawn at x 2.10 and blown up from there
AX, BIG_ = 2.72, 1.40
F_ = lambda x, y, z: (AX + (x - 2.10) * BIG_, 5.05 + (y - 5.05) * 1.10, z * BIG_)
H_ = lambda x, y, z: (AX + (x - 2.10) * BIG_, 3.29 + (y - 3.45) * BIG_, z * BIG_)
G_ = lambda *h: tuple(q * BIG_ for q in h)
def towbot():
    foes2.SZ = 1.6; C = Cast('towbot', 1024); C.scale = 1.5; b = lambda n, p, q=None: C.bone(n, m_(*p), q)
    b('root', (0, 0, 0)); b('hips', (0, 4.30, 0), 'root'); b('waist', (0, 4.65, 0), 'hips'); b('chest', (0, 5.25, 0), 'waist'); b('neck', (0, 7.25, .40), 'chest')
    for n, s in (('L', 1), ('R', -1)): b('clav' + n, (s * 1.2, 7.0, 0), 'chest'); b('arm' + n, (s * AX, 7.0, 0), 'clav' + n)
    b('foreL', (AX, 5.05, 0), 'armL'); b('handL', H_(2.10, 3.45, 0), 'foreL'); b('finL', H_(2.20, 2.70, 0), 'handL'); b('tipL', H_(2.20, 2.20, 0), 'finL'); b('thuL', H_(1.84, 3.02, .60), 'handL')
    b('foreR', (-AX, 4.525, 0), 'armR'); b('handR', (-AX, 1.69, 0), 'foreR')
    for n, s in (('L', 1), ('R', -1)): b('thigh' + n, (s * 1.02, 4.15, 0), 'hips'); b('shin' + n, (s * 1.42, 2.50, .05), 'thigh' + n); b('foot' + n, (s * 1.72, .75, -.10), 'shin' + n); b('toe' + n, (s * 1.72, .28, 1.02), 'foot' + n)
    dark = iron('#4a4a50', .42, 1.); steel = iron('#b0aca4', .24, 2., rust=.22)
    # ---- hips and waist
    C.part('pelvis', [S(bx((0, 4.22, 0), (.78, .34, .56), .16), None, 'hips'), S(bx((0, 3.86, .04), (.34, .34, .50), .14), None, 'hips', .05)], .0100, 620, .004, None, **enamel(NAVY, [plane(0, .42 * K), plane(0, -.42 * K)], [(s * .62 * K, y * K, .57 * K) for s in (1, -1) for y in (4.05, 4.40)], .0085, wear=1.2, seed=21.))
    C.part('buckle', [S(cy((0, 4.22, .48), (0, 4.22, .68), .29), None, 'hips'), S(to((0, 4.22, .68), (0, 0, 1), .24, .045), None, 'hips', .002), nut((0, 4.22, .69), (0, 0, 1), .13, .06, 'hips')], .0062, 300, .001, None, **brass(5.))
    C.part('hipball', [S(el((1.0, 4.15, 0), .42), None, 'thighL'), S(cy((.55, 4.15, 0), (1.40, 4.15, 0), .20), None, 'thighL', .01)], .0085, 300, .002, None, both=True, **steel)
    rg = lambda P: .028 * K * np.sin(P[..., 1] / K * 2 * math.pi / .17)
    C.part('waist', [S(cy((0, 4.45, 0), (0, 5.40, 0), .60, .72), None, 'waist')], .0090, 620, .002, rg, weigh=lambda v, at, W: (lambda t: (W.__setitem__((slice(None), at['hips']), 1 - t), W.__setitem__((slice(None), at['chest']), t), W)[2])(smooth(4.55 * K, 5.30 * K, v[:, 1])), **rubber('#242327'))
    C.part('pistW', [S(cp((.62, 4.45, .42), (.74, 5.45, .46), .085), None, 'waist'), S(cp((.62, 4.45, .42), (.67, 4.90, .44), .125), None, 'waist', .003)], .0070, 180, .001, None, both=True, **iron('#c9ccd0', .18, 12., rust=.1))
    # ---- the chest: sheet steel round an engine, wide at the top, with a radiator that glows when he works
    C.part('chest', [S(bx((0, 6.30, 0), (1.42, .92, .86), .30), None, 'chest'), S(bx((0, 6.98, -.04), (1.80, .44, .74), .26), None, 'chest', .09), S(bx((0, 5.58, 0), (1.12, .36, .70), .20), None, 'chest', .06)]
        + [S(bx((0, 6.08, .98), (.92, .56, .40), .13), None, None, .012, '-')], .0120, 2200, .010, lambda P: .003 * fbm(P, .14, 2),
        **enamel(ORA, [plane(1, 6.72 * K, (-9, 0, -9), (9, 9, 9)), line(m_(1.12, 5.4, .9), m_(1.12, 6.7, .9)), line(m_(-1.12, 5.4, .9), m_(-1.12, 6.7, .9)), plane(2, 0.)], [(s * x * K, y * K, z * K) for s in (1, -1) for x, y, z in ((1.24, 5.7, .84), (1.24, 6.5, .86), (1.5, 6.95, .70), (.3, 6.92, .72), (.9, 6.92, .72))], .0085, [], 1.1, seed=22.))
    C.part('core', [S(bx((0, 6.08, .60), (.90, .54, .10), .06), None, 'chest')], .0090, 160, .001, None, mat=lambda k: (lambda r: dict(alb=rgb('#ff7a22') * (1 - r) + rgb('#ffd58a') * r, rough=.5))(smooth(.8, .0, np.hypot(k.p[:, 0] / K / .9, (k.p[:, 1] / K - 6.08) / .54))[:, None]), glow=.95, ao=0)
    C.part('grid', [S(bx((x, 6.08, .92), (.050, .56, .06), .04), None, 'chest') for x in np.linspace(-.76, .76, 9)] + [S(bx((0, y, .95), (.94, .055, .07), .04), None, 'chest', .004) for y in (5.50, 6.08, 6.66)], .0085, 760, .002, None, **iron('#c9ccd0', .20, 4., rust=.18))
    C.part('sash', [S(bx((0, 5.24, .0), (1.02, .13, .72), .08), None, 'chest')], .0095, 420, .002, None, **enamel(CRE, [], [], .006, wear=1.25, hazard=haz(lambda p: np.ones(len(p)), .085), seed=23.))
    C.part('neck', [S(cy((0, 7.10, .10), (0, 7.62, .38), .62, .50), None, 'neck')], .0090, 380, .002, rg, **rubber('#242327', seed=2.))
    C.part('yoke', [S(cy((1.40, 7.0, 0), (AX - .18, 7.0, 0), .62, .56), None, 'clavL'), S(to((AX - .30, 7.0, 0), (1, 0, 0), .56, .08), None, 'clavL', .004)], .0090, 360, .002, None, both=True, **dark)
    # ---- the left arm: a piston for an upper arm, a forearm like a barrel, a fist
    C.part('shball', [S(el((AX, 7.0, 0), .60), None, 'armL'), S(cy((AX, 7.0, 0), (AX + .50, 7.0, 0), .30), None, 'armL', .01)], .0090, 340, .002, None, both=True, **steel)
    C.part('upper', [S(bx((AX, 6.04, 0), (.50, .52, .55), .19), None, 'armL'), S(cy((AX, 6.75, 0), (AX, 5.30, 0), .32), None, 'armL', .02)], .0100, 520, .003, None, **enamel(NAVY, [plane(2, 0.)], [((AX + .51) * K, y * K, z * K) for y in (5.75, 6.35) for z in (-.34, .34)], .0085, wear=1.2, seed=24.))
    C.part('elbow', [S(cy((AX - .56, 5.05, 0), (AX + .56, 5.05, 0), .44), None, 'foreL'), nut((AX + .61, 5.05, 0), (1, 0, 0), .26, .06, 'foreL'), nut((AX - .61, 5.05, 0), (1, 0, 0), .26, .06, 'foreL')], .0085, 340, .001, None, **steel)
    C.part('fore', [S(cy(F_(2.10, 4.92, 0), F_(2.10, 3.66, 0), .60, 1.12, .16), None, 'foreL'), S(bx(F_(2.10, 4.24, .46), (.44, .54, .46), .16), None, 'foreL', .03)], .0110, 900, .004, lambda P: .002 * fbm(P, .12, 2), **enamel(ORA, [plane(1, 4.55 * K), plane(1, 3.95 * K)], [(x * K, y * K, 1.10 * K) for x in (AX - .28, AX + .28) for y in (3.86, 4.48)], .0085, wear=1.15, seed=25.))
    C.part('cuff', [S(cy(F_(2.10, 3.86, 0), F_(2.10, 3.52, 0), 1.19, 1.23), None, 'foreL')], .0090, 380, .002, None, **enamel(CRE, [], [], .006, wear=1.25, hazard=haz(lambda p: np.ones(len(p)), .085), seed=26.))
    C.part('palm', [S(cy(H_(2.10, 3.75, 0), H_(2.10, 3.30, 0), .59), None, 'handL'), S(bx(H_(2.12, 3.06, 0), G_(.42, .42, .74), .23), None, 'handL', .02), S(cy(H_(2.20, 2.70, -.72), H_(2.20, 2.70, .72), .31), None, 'handL', .01)], .0095, 560, .003, None, **enamel(NAVY, [], [tuple(q * K for q in H_(2.55, 3.1, z)) for z in (-.48, 0, .48)], .0085, wear=1.3, seed=27.))
    C.part('finger', [S(bx(H_(2.20, 2.46, z), G_(.215, .30, .215), .14), None, 'finL') for z in (-.49, 0, .49)], .0080, 420, .002, None, **steel)
    C.part('tip', [S(bx(H_(2.18, 1.96, z), G_(.195, .34, .20), .16), None, 'tipL') for z in (-.49, 0, .49)] + [S(cy(H_(2.20, 2.20, -.69), H_(2.20, 2.20, .69), .21), None, 'tipL', .006)], .0080, 520, .002, None, **dark)
    C.part('thumb', [S(bx(H_(1.74, 2.70, .62), G_(.19, .42, .20), .15, (0, 0, -14)), None, 'thuL')], .0080, 200, .002, None, **steel)
    # ---- the right arm is the crane; these are only its joints, and a sleeve with two rams round the forearm
    C.part('elbowR', [S(cy((-AX - .62, 4.525, 0), (-AX + .62, 4.525, 0), .48), None, 'foreR')] + [nut((-AX + s * .67, 4.525, 0), (1, 0, 0), .28, .06, 'foreR') for s in (1, -1)], .0095, 340, .001, None, **steel)
    C.part('band', [S(bx((-AX, 5.55, .10), (.56, .16, .62), .10), None, 'armR')], .0095, 260, .002, None, **enamel(NAVY, [], [((-AX - .57) * K, 5.55 * K, z * K) for z in (-.3, .1, .5)], .0085, wear=1.2, seed=35.))
    C.part('sleeve', [S(bx((-AX, 3.68, 0), (.54, .62, .56), .14), None, 'foreR'), S(bx((-AX, 3.06, 0), (.62, .12, .64), .06), None, 'foreR', .006)], .0105, 560, .002, None, **enamel(NAVY, [plane(1, 3.95 * K)], [((-AX - .55) * K, y * K, z * K) for y in (3.35, 4.05) for z in (-.36, .36)], .0085, [('MIND YOUR HEAD', m_(-AX - .54, 3.66, 0), (-1, 0, 0), (0, 0, 1), .040, CRE)], 1.2, seed=28.))
    C.part('ramR', [S(cy((-AX + s * .36, 3.10, .20), (-AX + s * .36, 2.05, .12), .10), None, 'foreR') for s in (1, -1)] + [S(bx((-AX, 2.02, .08), (.50, .10, .22), .05), None, 'foreR', .004)], .0080, 260, .001, None, **iron('#c9ccd0', .18, 12., rust=.1))
    # ---- the legs: girders in a coat of sheet steel, a knee that has seen a few kerbs, big flat boots
    C.part('thigh', [S(cp((1.03, 4.0, 0), (1.42, 2.62, .04), .27), None, 'thighL')], .0095, 320, .002, None, both=True, **dark)
    C.part('tcoat', [S(bx((1.21, 3.38, .06), (.46, .56, .52), .19, (0, 0, 13)), None, 'thighL')], .0105, 560, .003, None, both=True, **enamel(ORA, [plane(1, 3.36 * K)], [(x * K, y * K, .59 * K) for x, y in ((1.0, 3.05), (1.52, 3.05), (.90, 3.70), (1.42, 3.70))], .0085, wear=1.15, seed=29.))
    C.part('kjoint', [S(cy((1.00, 2.50, .05), (1.86, 2.50, .05), .34), None, 'shinL'), nut((1.90, 2.50, .05), (1, 0, 0), .22, .05, 'shinL')], .0085, 300, .001, None, both=True, **steel)
    C.part('kcap', [S(bx((1.42, 2.58, .52), (.52, .40, .15), .12, (-6, 0, 0)), None, 'shinL')], .0085, 300, .002, None, both=True, **enamel(CRE, [], [], .006, wear=1.35, hazard=haz(lambda p: np.ones(len(p)), .085), seed=30.))
    C.part('shin', [S(bx((1.56, 1.58, -.04), (.48, .70, .50), .16, (0, 0, 7)), None, 'shinL'), S(bx((1.68, 1.04, .06), (.72, .40, .76), .20), None, 'shinL', .07)], .0110, 760, .004, None, both=True, **enamel(ORA, [plane(1, 1.62 * K), plane(0, 1.60 * K, (0, 0, 0), (9, 1.62 * K, 9))], [(x * K, y * K, .42 * K) for x, y in ((1.22, 2.1), (1.78, 2.1), (1.28, 1.8), (1.86, 1.8))], .0085, wear=1.2, seed=31.))
    C.part('ankle', [S(el((1.72, .74, -.08), .36), None, 'footL'), S(cy((1.24, .74, -.08), (2.20, .74, -.08), .18), None, 'footL', .01)], .0085, 240, .002, None, both=True, **steel)
    C.part('foot', [S(bx((1.72, .34, .10), (.74, .33, 1.00), .17), None, 'footL'), S(bx((1.72, .60, .06), (.56, .26, .70), .17), None, 'footL', .05)], .0110, 600, .003, None, both=True, **enamel(NAVY, [], [(2.47 * K, .34 * K, z * K) for z in (-.5, 0, .5)], .0085, wear=1.35, seed=32.))
    C.part('sole', [S(bx((1.72, .06, .07), (.79, .06, 1.04), .04), None, 'footL'), S(bx((1.72, .06, 1.42), (.79, .06, .32), .04), None, 'toeL')], .0095, 280, .002, None, both=True, **rubber('#1d1d20', seed=4.))
    C.part('toe', [S(bx((1.72, .32, 1.32), (.74, .26, .42), .17), None, 'toeL')], .0100, 280, .002, None, both=True, **enamel(NAVY, [], [], .0085, wear=1.4, seed=33.))
    return C
MODELS = dict(towbot=towbot); BIG = ('towbot',)
