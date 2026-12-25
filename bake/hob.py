"""Hob, the newt, and Dennis, the bomb on his back."""
from modelkit import *
SKIN, BELLY, SPOT, GILL, TIP = '#3fae8c', '#f3deb0', '#1f7a6d', '#f2573f', '#ff9a86'
COAT, COATD, SHIRT, TROUS, BOOT, SOLE, GLOVE, STRAP = '#f0a01c', '#b96c0e', '#f4ead6', '#2f3f63', '#7a4426', '#e8dcc2', '#5a3524', '#4a3022'
CREAM, RED, DARK, STEEL = '#efe6d2', '#d8351f', '#15161b', '#9aa3ad'

def hob():
    m = Model('hob'); b = m.bone
    b('hips', (0, .50, 0)); b('spine', (0, .60, -.005), 'hips'); b('chest', (0, .72, -.01), 'spine'); b('head', (0, .92, .0), 'chest'); b('jaw', (0, 1.02, .02), 'head')
    m.pair('eye', (.128, 1.205, .125), 'head'); m.pair('lid', (.128, 1.205, .125), 'head')
    m.pair('arm', (.150, .825, -.01), 'chest'); m.pair('fore', (.262, .672, -.018), 'arm'); m.pair('hand', (.340, .545, .018), 'fore')
    m.pair('thigh', (.085, .50, .0), 'hips'); m.pair('shin', (.098, .315, .015), 'thigh'); m.pair('foot', (.105, .105, -.012), 'shin'); m.pair('toe', (.115, .045, .095), 'foot')
    T = [V(0, .515, -.09), V(0, .455, -.205), V(0, .375, -.315), V(0, .310, -.430), V(0, .275, -.545)]
    for i in range(4): b(f'tail{i}', T[i], f'tail{i - 1}' if i else 'hips')
    G = [((.205, 1.165, -.03), (.62, .72, -.30), .27), ((.222, 1.105, -.045), (.86, .22, -.42), .285), ((.205, 1.045, -.04), (.80, -.26, -.42), .235)]
    for i, (p, d, L) in enumerate(G): m.pair(f'gill{i}', p, 'head')
    b('dennis', (0, .78, -.17), 'chest')
    for i in range(4): b(f'fin{i}', (0, .62, -.292), 'dennis')

    # ---- head: wide and flat like a newt's, eyes that stand up out of it
    mouth = lambda P: P[..., 1] - (1.052 - .30 * np.abs(P[..., 0]) ** 2 / .21 * .5 + .085 * smooth(.10, .22, np.abs(P[..., 0])))      # the line where the mouth closes, up at the corners
    skull = [S(ell((0, 1.115, .015), (.218, .165, .185)), SKIN, 'head'), S(ell((0, 1.068, .120), (.200, .105, .165)), SKIN, 'head', .07), S(ell((0, .985, -.01), (.105, .09, .095)), SKIN, 'head', .05)]
    skull += [q for x in (S(ell((.128, 1.185, .098), (.088, .088, .082)), SKIN, 'head', .045), S(ell((.172, 1.075, .075), (.075, .062, .085)), SKIN, 'head', .05)) for q in (x, x.flip())]
    skull += [q for x in (S(ell((.128, 1.212, .150), (.079, .079, .079)), SKIN, 'head', .012, '-'), S(ell((.040, 1.128, .279), (.012, .008, .014)), SPOT, 'head', .010, '-')) for q in (x, x.flip())]
    below = (lambda P: np.maximum(mouth(P), -P[..., 2] - .005)), V(-.4, .8, -.1), V(.4, 1.2, .5); above = (lambda P: -np.maximum(mouth(P), -P[..., 2] - .005) + .003), *below[1:]
    r = np.random.RandomState(5); spots = [(r.uniform(-.22, .22), r.uniform(1.10, 1.3), r.uniform(-.2, .1), r.uniform(.012, .030)) for _ in range(26)]
    def skin(v, N, C):
        belly = smooth(1.062, 1.030, v[:, 1] + .05 * smooth(.0, .2, v[:, 2])) * smooth(-.06, .02, v[:, 2]); C = C * (1 - belly[:, None]) + rgb(BELLY) * belly[:, None]
        for x, y, z, q in spots: d = np.linalg.norm(v - V(x, y, z), axis=1); on = smooth(q * 1.25, q * .8, d)[:, None] * .8; C = C * (1 - on) + rgb(SPOT) * on
        blush = np.exp(-((np.abs(v[:, 0]) - .185) / .035) ** 2 - ((v[:, 1] - 1.075) / .03) ** 2 - ((v[:, 2] - .15) / .06) ** 2)[:, None] * .45; C = C * (1 - blush) + rgb('#ff8a68') * blush
        top = smooth(1.12, 1.27, v[:, 1])[:, None] * .22; C = C * (1 - top) + rgb('#1f8f86') * top; return C
    ridge = lambda P: np.maximum(np.abs(P[..., 0]) - .009, np.abs(np.hypot((P[..., 1] - 1.115) / .165, (P[..., 2] - .015) / .185) - 1.) - np.interp(P[..., 2], [-.2, -.12, .0, .10], [.10, .34, .30, .0])) * .16
    m.shell([S((ridge, V(-.03, 1.1, -.25), V(.03, 1.42, .14)), GILL, 'head', .006), S(half((0, 1.12, 0), (0, -1, 0)), None, None, .01, '-')], .007, 420, .008, .4, ao=.5)
    cut = lambda shape, col, bone: S(shape, col, bone, .008, '-')
    m.shell(skull + [cut((lambda P: -np.minimum(-mouth(P), P[..., 2] + .01) * 1., V(-.4, .8, -.1), V(.4, 1.2, .5)), '#7c2f2c', 'head')], .0085, 3000, .05, .36, paint=skin, soft=.02)
    m.shell([S(ell((0, 1.066, .118), (.196, .100, .160)), SKIN, 'jaw'), S(ell((.0, 1.045, .02), (.17, .085, .13)), SKIN, 'jaw', .05), cut((lambda P: -mouth(P) - .003, V(-.4, .8, -.1), V(.4, 1.3, .5)), '#7c2f2c', 'jaw'), cut(ell((0, 1.075, .115), (.166, .060, .130)), '#7c2f2c', 'jaw')], .0085, 1100, .03, .38, paint=skin, soft=.02)
    m.shell([S(ell((0, 1.075, .09), (.160, .070, .135)), '#5c1a22', 'head')], .012, 220, .02, .5, ao=0)
    m.shell([S(ell((0, 1.030, .135), (.085, .018, .095)), '#e8615c', 'jaw')], .01, 220, .02, .4, ao=0)
    def eye(v, N, C):
        d = (v - V(.128, 1.205, .125)) / .075; d /= np.linalg.norm(d, axis=1, keepdims=True); look = V(.20, .02, 1.); look /= np.linalg.norm(look); a = np.arccos(np.clip(d @ look, -1, 1)); up = (d @ V(0, 1, 0) - look[1])
        iris = smooth(.66, .61, a); C = rgb('#fbf6e8') * (1 - iris[:, None]) + (rgb('#f6a81c') * (1 - .35 * np.clip(up * 1.6 + .3, 0, 1))[:, None]) * iris[:, None]; ring = smooth(.10, .02, np.abs(a - .62))[:, None] * .75; C = C * (1 - ring) + rgb('#7a3a08') * ring
        pup = smooth(.40, .35, np.hypot(a, .0))[:, None]; C = C * (1 - pup) + rgb('#120c0a') * pup; hl = np.arccos(np.clip(d @ (look + V(-.22, .30, 0)) / np.linalg.norm(look + V(-.22, .30, 0)), -1, 1)); s = smooth(.15, .10, hl)[:, None]; C = C * (1 - s) + s; return C, dict(glow=s[:, 0] * .5)
    m.shell([S(ell((.128, 1.205, .125), .075), '#ffffff', 'eyeL')], .0055, 1500, .01, .08, paint=eye, both=True, ao=.35)
    lid = lambda P: np.maximum(np.maximum(np.linalg.norm(P - V(.128, 1.205, .125), axis=-1) - .0835, .0765 - np.linalg.norm(P - V(.128, 1.205, .125), axis=-1)), -(P[..., 1] - 1.205) * .86 + (P[..., 2] - .125) * .50 - .004)
    m.shell([S((lid, V(.03, 1.1, .03), V(.23, 1.31, .23)), '#2f9a82', 'lidL')], .0045, 520, .004, .4, both=True, ao=.3)
    # ---- gills: a stalk with soft fronds on both sides
    for i, (p, d, L) in enumerate(G):
        p, d = V(*p), V(*d); d /= np.linalg.norm(d); side = np.cross(d, V(0, 0, 1)); side /= np.linalg.norm(side); q = [S(cap(p - d * .03, p + d * L * .55, .026, .017), GILL, f'gill{i}L'), S(cap(p + d * L * .5, p + d * L, .017, .008), TIP, f'gill{i}L', .02)]
        for j in range(5):
            for sg in (1, -1): o = p + d * L * (.24 + .155 * j); l = L * (.34 - .035 * j); q.append(S(cap(o, o + (d * .72 + side * sg * .72 + V(0, 0, -.12)) * l, .0135, .006), TIP, f'gill{i}L', .012))
        m.shell(q, .0062, 760, .012, .42, both=True, soft=.05, edge=.02, ao=.5, agg=3)
    # ---- body
    m.shell([S(ell((0, .765, -.005), (.128, .125, .098)), SHIRT, 'chest'), S(ell((0, .635, .012), (.128, .115, .108)), SHIRT, 'spine', .05), S(cap((0, .86, -.005), (0, .95, .0), .062, .066), SKIN, 'head', .02)], .011, 620, .04, .85, soft=.04)
    front = lambda P: .016 + .055 * smooth(.72, .88, P[..., 1]) + .03 * smooth(.62, .52, P[..., 1]) - np.abs(P[..., 0]) - np.where(P[..., 2] < .02, 9, 0)
    coat = [S(ell((0, .772, -.012), (.158, .135, .122)), COAT, 'chest'), S(ell((0, .640, .004), (.152, .13, .130)), COAT, 'spine', .05), S(cap((-.095, .835, -.012), (.095, .835, -.012), .066), COAT, 'chest', .04), S(cap((0, .575, .0), (0, .535, .0), .150, .158), COAT, 'hips', .04)]
    m.shell(coat + [S(ell((0, .70, .0), (.134, .26, .106)), COATD, 'chest', .008, '-'), S(box((0, .47, 0), (.3, .045, .3), .004), COATD, 'hips', .010, '-'), S((lambda P: -front(P), V(-.1, .4, 0), V(.1, 1, .3)), COATD, 'chest', .012, '-')], .0085, 1900, .04, .72, soft=.045,
        paint=lambda v, N, C: C * (1 - .30 * np.exp(-((v[:, 1] - .545) / .004) ** 2))[:, None])
    m.shell([S(torus((0, .885, -.004), (0, 1, -.12), .082, .026, 1.25), '#27406e', 'chest'), S(box((0, .885, .10), (.030, .06, .05), .01), '#27406e', None, .01, '-')], .009, 420, .01, .8, soft=.05)   # scarf-like collar
    for z in (.80, .72, .64): m.shell([S(ell((.056 if z > .7 else .040, z - .012, .108 if z > .7 else .128), (.011, .011, .008)), '#fff2cf', 'chest' if z > .7 else 'spine')], .004, 70, .002, .3)
    m.shell([S(box((.085, .625, .118), (.040, .036, .012), .010, (0, 24, 0)), COAT, 'spine'), S(box((.086, .652, .121), (.043, .013, .015), .008, (0, 24, 0)), COATD, 'spine', .004)], .007, 260, .006, .72, both=True, soft=.05)
    # ---- arms: sleeves pushed up, bare forearm, a big glove
    A, B, H = V(.150, .825, -.01), V(.262, .672, -.018), V(.340, .545, .018); d = (H - B) / np.linalg.norm(H - B)
    m.shell([S(ell(A + V(-.008, .0, 0), (.066, .064, .068)), COAT, 'armL'), S(cap(A, B, .058, .052), COAT, 'armL', .03), S(cap(B, B + d * .045, .053, .054), COAT, 'foreL', .02), S(torus(B + d * .052, d, .045, .013), COATD, 'foreL', .006)], .0085, 760, .02, .72, soft=.028, both=True)
    m.shell([S(cap(B + d * .02, H, .036, .031), SKIN, 'foreL')], .009, 180, .01, .4, both=True, soft=.04)
    o = lambda x, y, z: H + np.array([[d[2], 0, d[0]], [0, 1, 0], [-d[0], 0, d[2]]]) @ V(0, 0, 0) + d * y + V(d[1], -d[0], 0) * -x + V(0, 0, 1) * z      # x: back of the hand outwards, y: along the arm, z: towards the thumb
    q = [S(cap(H - d * .048, H - d * .008, .048, .044), GLOVE, 'handL'), S(torus(H - d * .050, d, .040, .013), '#7a4b30', 'handL', .006), S(ell(o(.004, .042, .0), (.050, .054, .052)), GLOVE, 'handL', .02)]
    for z in (-.036, .0, .036): q += [S(cap(o(.012, .070, z), o(.002, .108, z * 1.05), .0215, .021), GLOVE, 'handL', .008), S(cap(o(.002, .108, z * 1.05), o(-.034, .112, z), .021, .019), GLOVE, 'handL', .006), S(cap(o(-.034, .112, z), o(-.050, .084, z), .019, .017), GLOVE, 'handL', .006)]
    q += [S(cap(o(-.012, .035, .046), o(-.040, .066, .060), .022, .020), GLOVE, 'handL', .012), S(cap(o(-.040, .066, .060), o(-.058, .090, .036), .020, .017), GLOVE, 'handL', .006)]
    m.shell(q, .0062, 1350, .012, .66, both=True, soft=.02)
    # ---- trousers, boots
    m.shell([S(ell((0, .515, -.003), (.138, .085, .118)), TROUS, 'hips'), *[x for y in (S(cap((.078, .49, .0), (.098, .315, .015), .085, .067), TROUS, 'thighL', .03), S(cap((.098, .315, .015), (.103, .20, .0), .066, .068), TROUS, 'shinL', .015)) for x in (y, y.flip())], S(torus((0, .553, -.002), (0, 1, 0), .128, .013, 1.5), STRAP, 'hips', .004)], .0095, 1150, .03, .85, soft=.035)
    m.shell([S(box((0, .553, .130), (.024, .019, .010), .005), '#e8c25a', 'hips')], .005, 90, .003, .3, .9)
    boot = [S(cap((.103, .235, .002), (.105, .115, -.010), .080, .070), BOOT, 'shinL'), S(torus((.103, .240, .002), (0, 1, 0), .068, .020), '#94582f', 'shinL', .006), S(cap((.105, .10, -.022), (.112, .066, .055), .070, .064), BOOT, 'footL', .03), S(ell((.118, .066, .118), (.080, .064, .088)), BOOT, 'toeL', .035), S(box((.1, -.10, .05), (.3, .125, .4), .004), SOLE, None, .008, '-')]
    m.shell(boot, .0085, 1150, .02, .5, both=True, soft=.022, paint=lambda v, N, C: C * (1 - .35 * np.exp(-((v[:, 1] - .070 - .02 * smooth(.02, .15, v[:, 2])) / .005) ** 2) * smooth(.0, .06, v[:, 2]))[:, None])
    m.shell([S(ell((.108, .022, -.022), (.078, .030, .080)), SOLE, 'footL'), S(ell((.119, .022, .122), (.089, .030, .094)), SOLE, 'toeL', .04), S(box((.1, -.06, .05), (.3, .062, .4), .002), SOLE, None, .003, '-'), *[S(box((.11, .0, z), (.2, .009, .009), .003), SOLE, None, .003, '-') for z in (-.07, -.03, .01, .05, .09, .13, .17)]], .0075, 700, .02, .8, both=True, soft=.022)
    # ---- tail
    q = [S(cap(T[i], T[i + 1], [.082, .068, .052, .034][i], [.068, .052, .034, .012][i]), SKIN, f'tail{i}', .02) for i in range(4)]; fin = lambda P: np.interp(P[..., 2], [-.60, -.52, -.40, -.25, -.12], [.0, .055, .072, .05, .0])
    curve = lambda P: np.interp(-P[..., 2], [-t[2] for t in T], [t[1] for t in T]); f = (lambda P: np.maximum(np.abs(P[..., 0]) - .007, np.maximum(np.abs(P[..., 1] - curve(P)) - fin(P) - np.interp(P[..., 2], [-.60, -.545, -.43, -.315, -.2], [0, .012, .034, .052, .068]), np.abs(P[..., 2] + .36) - .235))), V(-.05, .1, -.62), V(.05, .7, -.1)
    q += [S(f, GILL, f'tail{i}', .02) for i in range(1)]
    def tail(v, N, C):
        e = np.abs(v[:, 1] - curve(v)) - np.interp(v[:, 2], [-.60, -.545, -.43, -.315, -.2], [0, .012, .034, .052, .068]); a = smooth(.004, .03, e)[:, None]; C = rgb(SKIN) * (1 - a) + rgb(GILL) * a; under = smooth(.15, .6, -N[:, 1])[:, None] * (1 - a); C = C * (1 - under) + rgb(BELLY) * under
        for x, y, z, s in [(.05, .50, -.16, .022), (-.05, .47, -.2, .018), (.045, .41, -.28, .02), (-.04, .37, -.36, .017), (.03, .345, -.41, .014), (.0, .55, -.14, .02), (-.055, .43, -.25, .014)]: on = smooth(s * 1.3, s * .8, np.linalg.norm(v - V(x, y, z), axis=1))[:, None] * .8; C = C * (1 - on) + rgb(SPOT) * on
        return C
    q[-1].bone = None; m.shell(q, .0085, 1300, .02, .38, paint=tail, soft=.03)
    # ---- Dennis. His nose is up, his motor is down, and his face looks back at you
    c = V(0, .78, -.292); prof = [(0, .235), (.040, .230), (.078, .208), (.108, .168), (.126, .110), (.130, .04), (.128, -.03), (.115, -.10), (.086, -.155), (.070, -.175), (0, -.175)]
    m.shell([S(turned(c, prof), CREAM, 'dennis'), S(half(c + V(0, .126, 0), (0, 1, 0)), CREAM, None, .002, '-'), S(half(c + V(0, -.104, 0), (0, -1, 0)), CREAM, None, .002, '-')], .0075, 700, .002, .30, soft=.05)
    m.shell([S(turned(c, prof), RED, 'dennis'), S(half(c + V(0, .131, 0), (0, -1, 0)), RED, None, .002, '-')], .0075, 420, .002, .26, soft=.05)
    m.shell([S(turned(c, [(x * .985, y) for x, y in prof]), '#2a2522', 'dennis'), S(half(c + V(0, -.02, 0), (0, 1, 0)), '#2a2522', None, .002, '-')], .0075, 320, .002, .4, soft=.05)
    for i in range(6): a = 60 * i; m.shell([S(turned(c, [(x * 1.0, y) for x, y in prof]), '#f2b41c', 'dennis'), S(box(c + euler(0, a, 0) @ V(0, -.130, .11), (.030, .05, .05), .001, (0, a, 32)), None, None, .002, '&')], .005, 90, .002, .35, soft=.05, ao=0)
    m.shell([S(box(c + V(0, .035, -.118), (.088, .062, .030), .026), DARK, 'dennis'), S(box(c + V(0, .035, -.152), (.078, .052, .012), .018), '#050506', 'dennis', .004, '-')], .0065, 620, .006, .35, .3, soft=.05)
    m.shell([S(turned(c + V(0, -.205, 0), [(.038, .04), (.052, .04), (.060, -.01), (.074, -.035), (.066, -.035), (.050, -.008), (.038, .03)]), STEEL, 'dennis'), S(torus(c + V(0, -.178, 0), (0, 1, 0), .064, .011), '#5d6670', 'dennis', .004)], .006, 620, .004, .35, .9, soft=.05)
    m.shell([S(ell(c + V(0, .240, 0), (.020, .014, .020)), STEEL, 'dennis'), S(cyl(c + V(0, .235, 0), c + V(0, .222, 0), .034, .036, .004), STEEL, 'dennis', .003)], .0055, 160, .003, .3, .9, soft=.05)
    for i in range(4):
        a = 45 + 90 * i; m.shell([S(plate(c + euler(0, a, 0) @ V(.0, -.115, 0), [(.095, .095), (.128, .075), (.185, -.035), (.185, -.105), (.150, -.105), (.090, -.045)], .0085, .006, (0, a, 0)), RED, f'fin{i}')], .0065, 260, .004, .35, soft=.05)
    m.extra['face'] = [0, round(.78 + .035, 4), round(-.292 - .1405, 4), .076, .050]; m.extra['jet'] = [0, .78 - .245, -.292]
    for sg in (1, -1): m.tube([(sg * .075, .90, .045), (sg * .088, .915, -.02), (sg * .088, .90, -.09), (sg * .080, .87, -.150)], .013, STRAP, 'chest', 6); m.tube([(sg * .098, .87, .088), (sg * .122, .76, .118), (sg * .135, .66, .105), (sg * .150, .62, .02), (sg * .12, .64, -.12), (sg * .09, .67, -.19)], .012, STRAP, ['chest', 'chest', 'spine', 'spine', 'spine', 'chest'], 6)
    return m.bake(floor=None)
if __name__ == '__main__': write([hob()], '/tmp/hob.bin')
