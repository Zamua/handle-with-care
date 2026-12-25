"""Who only lives in Tall Acre. python3 bake/wood_things.py -> public/wood_models.bin"""
from modelkit import *
from things import add, one, STEEL, DARK, YEL, RED, BRASS, WHITE
import math
def ambrose():
    """Mrs Ambrose, the post: a snail with a cap, a bag and all day"""
    m = Model('ambrose'); b = m.bone; b('root', (0, 0, 0)); b('body', (0, .16, 0), 'root'); b('neck', (0, .30, .34), 'body'); b('head', (0, .92, .52), 'neck'); m.pair('eye', (.085, 1.05, .56), 'head'); b('shell', (0, .34, -.18), 'body'); b('bag', (.20, .62, .40), 'neck'); b('cap', (0, 1.06, .50), 'head'); b('tail', (0, .10, -.55), 'body')
    SK, SKD, SH, SH2 = '#e6b48c', '#c98a68', '#3f9c94', '#f3dcae'
    add(m, [(ell((0, .13, .10), (.25, .14, .62)), SK), (ell((0, .07, .0), (.30, .075, .74)), SKD, None, .05), (ell((0, .20, .36), (.20, .17, .24)), SK, None, .08)], res=.022, tris=900, k=.05, rough=.3, bone='body', paint=lambda v, N, C: C * (.90 + .14 * np.sin(v[:, 2] * 46) * np.sin(v[:, 0] * 40))[:, None])
    add(m, [(cap((0, .10, -.52), (0, .05, -.98), .15, .025), SKD)], res=.02, tris=260, rough=.3, bone='tail')
    add(m, [(cap((0, .26, .36), (0, .58, .46), .175, .135), SK), (cap((0, .56, .455), (0, .88, .52), .135, .12), SK, None, .06)], res=.018, tris=700, k=.05, rough=.3, bone='neck', paint=lambda v, N, C: C * (.92 + .12 * np.sin(v[:, 1] * 52) * np.sin(v[:, 0] * 44))[:, None])
    add(m, [(ell((0, .93, .54), (.165, .15, .165)), SK), (ell((0, .87, .665), (.115, .075, .075)), SK, None, .04), (ell((0, .835, .735), (.055, .012, .016)), '#8a4a3a', None, .004)], res=.015, tris=760, k=.03, rough=.3, bone='head')
    [m.tube([(s * .06, .87, .70), (s * .10, .84, .78), (s * .13, .86, .83)], [.020, .016, .018], SKD, 'head', 6) for s in (-1, 1)]
    m.shell([S(cap((.075, 1.02, .58), (.125, 1.27, .62), .034, .026), SK, 'eyeL'), S(ell((.13, 1.32, .63), (.070, .072, .066)), WHITE, 'eyeL', .008)], res=.008, tris=900, k=.004, soft=.003, rough=.12, both=True)
    m.shell([S(ell((.128, 1.318, .686), (.036, .040, .015)), '#5a3410', 'eyeL')], res=.006, tris=260, rough=.1, both=True, ao=0); m.shell([S(ell((.127, 1.318, .697), (.020, .024, .008)), DARK, 'eyeL')], res=.004, tris=160, rough=.05, both=True, ao=0)
    m.shell([S(torus((.134, 1.32, .69), (.06, 0, 1), .078, .009), '#c94f7a', 'eyeL')], res=.008, tris=260, rough=.25, both=True)
    # the shell goes round and round
    lens = lambda r: .235 * math.sqrt(max(0., 1 - (r / .47) ** 2)) + .13 * math.exp(-(r / .15) ** 2)
    def fade(v, N, C): r = np.hypot(v[:, 1] - .72, v[:, 2] + .25); k = np.clip(r / .44, 0, 1)[:, None]; return V(.90, .52, .26) * (1 - k) ** 1.2 + V(.16, .50, .50) * (1 - (1 - k) ** 1.2)
    add(m, [(ell((0, .72, -.25), (.24, .44, .44)), SH), (ell((0, .72, -.25), (.33, .17, .17)), SH, None, .12), (ell((0, .52, -.02), (.21, .20, .22)), SH, None, .06)], res=.018, tris=2200, k=.05, rough=.2, bone='shell', paint=fade); add(m, [(torus((0, .44, .06), (0, .75, .6), .19, .045), SH2)], res=.018, tris=420, rough=.3, bone='shell')
    for s_ in (-1, 1):      # a cream line that goes round and round on each side
        P, R_ = [], []
        for t in np.linspace(0, 1, 90): r = .43 * (1 - t) ** 1.25 + .012; a = -1.1 - t * 17.5; P.append((s_ * (lens(r) - .004), .72 + math.sin(a) * r, -.25 + math.cos(a) * r)); R_.append(.007 + .034 * (1 - t))
        m.tube(P, R_, SH2, 'shell', 8, .25)
    # a post cap, a bag, and a strap
    add(m, [(cyl((0, 1.045, .49), (0, 1.13, .475), .135, .15, .015), RED), (ell((0, 1.145, .47), (.175, .045, .165)), RED, None, .02)], res=.012, tris=420, k=.015, rough=.8, bone='cap'); add(m, [(ell((0, 1.050, .61), (.115, .014, .075)), '#23252b')], res=.010, tris=160, rough=.25, bone='cap'); add(m, [(ell((0, 1.10, .628), (.030, .030, .012)), BRASS)], res=.007, tris=100, rough=.2, metal=.9, bone='cap')
    m.tube([(-.13, .72, .40), (-.02, .66, .60), (.14, .56, .58), (.235, .48, .46)], .020, '#7a4a2a', 'neck', 6); m.tube([(-.13, .72, .40), (0, .74, .30), (.16, .60, .30), (.235, .48, .42)], .020, '#7a4a2a', 'neck', 6)
    add(m, [(box((.285, .36, .44), (.075, .135, .165), .03), '#9a5f34'), (box((.355, .42, .44), (.016, .085, .170), .012), '#7a4a2a', None, .004)], res=.014, tris=420, rough=.7, bone='bag'); add(m, [(ell((.374, .36, .44), (.010, .020, .020)), BRASS)], res=.006, tris=80, rough=.2, metal=.9, bone='bag'); m.bricks([((.27 + i * .012, .50 + .012 * i, .40 + i * .035), (.008, .05, .07), [WHITE, '#f2d9a0', '#cfe3f0'][i % 3], (4 * i, 0, -6 + 5 * i)) for i in range(4)], .003, bone='bag', rough=.9)
    return m.bake(.03, floor=0)
def letter():
    m = one('letter'); m.bricks([((0, 0, 0), (.16, .10, .008), WHITE), ((.11, .055, .009), (.028, .030, .002), RED)], .003, rough=.9); m.tube([(-.155, .095, .010), (0, -.01, .011), (.155, .095, .010)], .004, '#b8a888', 'root', 4); return m.bake(.03)
def log():
    """what the second boss rolls at you: ten metres of tree, cut at both ends, two turns of cling film"""
    m = one('log'); FILM = '#a9d8d2'
    def bark(v, N, C):
        a = np.arctan2(v[:, 1], v[:, 2]); r = np.hypot(v[:, 1], v[:, 2]); k = (.80 + .22 * np.sin(a * 9 + np.sin(v[:, 0] * 1.7) * 1.6) + .10 * np.sin(a * 23 + v[:, 0] * 3))[:, None]; end = np.abs(N[:, 0]) > .6; ringed = V(.86, .66, .42) * (.86 + .16 * np.sin(r * 42))[:, None]
        return np.where(end[:, None], ringed, C * k)
    add(m, [(cyl((-5, 0, 0), (5, 0, 0), .64, .64, .05), '#8a5a34')], res=.06, tris=1500, rough=.9, paint=bark)
    for x in (-2.9, 2.5): add(m, [(cyl((x - .55, 0, 0), (x + .55, 0, 0), .675, .675, .02), FILM)], res=.05, tris=420, rough=.2)
    return m.bake(.07)
if __name__ == '__main__': write([ambrose(), letter(), log()], 'public/wood_models.bin')
