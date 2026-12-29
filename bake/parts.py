"""The parts he finds for his guns, each made in the gun's own frame (nothing to mount: it sits where it is modelled), and what shuts the places they are hidden in: fixed pieces and moving ones apart (src/gfx/parts.js, src/gfx/spots.js, sizes in src/sim/spots.js).
python3 bake/parts.py [name ...] -> /tmp/arms, then with "write" -> public/parts.bin. python3 bake/parts.py try: only whether every shape and colour can be worked out"""
import sys, os; from arms import *
def hexrod(a, b, r):
    """a six-sided bar from a to b, r: from its middle to a flat"""
    a, b = V(*a), V(*b); L = np.linalg.norm(b - a); w = (b - a) / L; u = np.cross(w, V(1, 0, 0) if abs(w[0]) < .8 else V(0, 1, 0)); u = u / np.linalg.norm(u); v = np.cross(w, u); K = [(math.cos(t), math.sin(t)) for t in np.arange(3) * math.pi / 3]
    def f(P): q = P - a; x, y, z = q @ u, q @ v, q @ w; return np.maximum(np.max([np.abs(x * c + y * d) for c, d in K], 0) - r, np.maximum(-z, z - L))
    lo, hi = np.minimum(a, b) - r * 1.2, np.maximum(a, b) + r * 1.2; return f, lo, hi
def yarn(c, col, r, seed=0.): return lambda q: dict(alb=(rgb(col) * (.42 + .58 * (np.abs(np.sin(wound(q.p, c, seed)[0])) ** .5))[:, None]) * np.clip(.45 + .55 * q.ao, 0, 1)[:, None], rough=.92, metal=0.)
def wound(P, c, seed=0.):
    """threads wound round a ball in patches, each patch another way"""
    q = P - V(*c); n = q / (np.linalg.norm(q, axis=-1, keepdims=True) + 1e-9); ax = np.array([[1, .2, .1], [-.3, 1, .2], [.1, -.4, 1], [.8, .7, -.3], [-.7, .5, .8]]); ax = ax / np.linalg.norm(ax, axis=1, keepdims=True); k = np.argmin(np.abs(n @ ax.T) + .10 * np.arange(5) * .3, -1); h = (n * ax[k]).sum(-1); return h * 40., k   # 25 threads over the ball, 4 mm each: finer than that the bake can't hold them
def p_wool():
    """Tacker: a ball of wool in a tin cup, its thread runs through an eye to the mouth"""
    C = one('p_wool'); c = (0, .186, .060); RW = '#cf2f3c'
    C.part('ball', [A(ell(c, (.050, .047, .050)))], .0021, 1500, .001, mat=yarn(c, RW, .05), hgt=lambda p, n: .0016 * np.abs(np.sin(wound(p, c)[0])), sheen=.5)
    C.part('cup', [A(turned((0, .128, .060), [(0, 0), (.030, 0), (.040, .014), (.046, .034), (.043, .035), (.036, .016), (.026, .004), (0, .004)])), A(box((0, .126, .060), (.020, .006, .034), .002), .004)], .0020, 620, .001, mat=steel('#a2a6aa', .24, 2.))
    C.part('needles', [A(cyl((s * .052, .150, .034), (-s * .058, .238, .092), .0028, .0028, .001)) for s in (1, -1)] + [A(ell((s * .058 * -1, .241, .094), (.0068, .0068, .0068))) for s in (1, -1)], .0016, 420, .0005, mat=enamel('#f0b52a', 3., .22, wear=0.), coat=.6)
    C.part('eye', [A(torus((0, .120, .300), (0, 0, 1), .0095, .0026)), A(cyl((0, .098, .300), (0, .112, .300), .0032, .0032, .001)), A(torus((0, .110, .3815), (0, 0, 1), .0080, .0024))], .0015, 420, .0005, mat=brass(.16, 4.))
    C.part('thread', [A(tube([(0, .176, .108), (0, .150, .180), (0, .128, .250), (0, .120, .300), (0, .112, .345), (0, .110, .3815), (0, .094, .400), (0, .076, .405)], .0026))], .0014, 700, .0005, mat=lambda q: dict(alb=np.tile(rgb(RW), (len(q.p), 1)) * (.7 + .3 * np.sin(q.p[:, 2] * 2 * np.pi / .004 + q.p[:, 0] * 900))[:, None], rough=.9, metal=0.)); return C
def p_roller():
    """Emulsion: a paint roller across the mouth, below"""
    C = one('p_roller'); Y, Z = -.040, .335; PK = '#ff5f9e'
    nap = lambda p: fbm(p, .0045, 2, 3.)
    C.part('nap', [A(cyl((-.112, Y, Z), (.112, Y, Z), .037, .037, .006))], .0024, 1500, .002, mat=lambda q: dict(alb=mixc('#f4e9d4', PK, smooth(-.4, .3, fbm(q.p, .05, 3, 5.) + .55)) * np.clip(.5 + .5 * q.ao, 0, 1)[:, None], rough=.45, metal=0.), hgt=lambda p, n: .0011 * nap(p), coat=.5)
    C.part('ends', [A(cyl((s * .110, Y, Z), (s * .120, Y, Z), .030, .026, .002)) for s in (1, -1)], .002, 360, .001, mat=enamel('#2c5a9c', 2., .2, wear=0.), coat=.5)
    C.part('wire', [A(tube([(s * .118, Y, Z), (s * .134, Y, Z - .004), (s * .136, Y - .004, Z - .040), (s * .130, Y - .004, Z - .066), (s * .06, Y + .002, Z - .092), (s * .012, Y + .010, Z - .110)], .0046)) for s in (1, -1)], .0019, 900, .001, mat=steel('#c9ccd0', .18))
    C.part('stem', [A(cyl((0, Y + .010, Z - .098), (0, Y + .040, Z - .185), .0125, .0150, .004)), A(box((0, -.004, .165), (.018, .018, .014), .004), .006)], .0022, 460, .001, mat=enamel('#c4291d', 4., .24, wear=0.), coat=.5)
    C.part('drips', [A(cap((x, Y - .030, Z + z), (x, Y - .030 - l, Z + z), .0045, .0068), .004) for x, z, l in ((-.07, .012, .026), (.02, .004, .040), (.085, .010, .020))], .0018, 420, .001, mat=lambda q: dict(alb=np.tile(rgb(PK), (len(q.p), 1)), rough=.12, metal=0.), coat=1.); return C
def p_snooze():
    """Good Morning: the top of an alarm clock, two bells and the big button between them"""
    C = one('p_snooze'); y = .128; z = .045
    C.part('foot', [A(box((0, y - .006, z), (.018, .012, .040), .004)), A(cyl((-.026, y + .044, z), (.026, y + .044, z), .046, .046, .006), .004)], .0022, 900, .001, mat=enamel('#2f7f86', 3., .2, wear=0.), hgt=enamel_h(3.), coat=.6)
    def face(q):
        r = np.hypot(q.p[:, 1] - y - .044, q.p[:, 2] - z); t = np.arctan2(q.p[:, 1] - y - .044, (q.p[:, 2] - z) * np.sign(q.p[:, 0])); a = np.tile(rgb('#f7efd9'), (len(r), 1)); u = t / (2 * np.pi) * 12; m = smooth(.10, .06, np.abs(u - np.round(u))) * (r > .029) * (r < .035)
        for an, l, w in ((2.2, .016, .0026), (.35, .026, .0020)): d = np.abs(np.sin(t - an)) * r; m = np.maximum(m, smooth(w, w * .6, d) * (np.cos(t - an) > 0) * (r < l))
        return dict(alb=a * (1 - m)[:, None] + rgb('#221a14') * m[:, None], rough=.2, metal=0.)
    C.part('face', [A(cyl((-.0275, y + .044, z), (.0275, y + .044, z), .038, .038, .001))], .0018, 400, .0003, mat=face, coat=1.)
    C.part('rim', [A(torus((s * .0268, y + .044, z), (1, 0, 0), .0410, .0042)) for s in (1, -1)] + [A(turned((0, y + .082, z + s * .036), [(0, .024), (.013, .022), (.023, .013), (.027, 0), (.0245, 0), (.020, .010), (0, .018)], (0, .86, s * .5))) for s in (1, -1)] + [A(cyl((0, y + .070, z + s * .028), (0, y + .094, z + s * .042), .004, .004, .001)) for s in (1, -1)], .0021, 1700, .001, mat=brass(.15, 5.))
    C.part('button', [A(cyl((0, y + .086, z), (0, y + .110, z), .006, .006, .001)), A(turned((0, y + .106, z), [(0, 0), (.021, 0), (.024, .006), (.021, .015), (.012, .020), (0, .021)]))], .0019, 700, .001, mat=enamel('#d8261c', 6., .14, wear=0.), coat=1.); return C
def p_line():
    """Please Hold: a tin can on the speaker and two on their strings: the party line"""
    C = one('p_line'); Y = .080
    can = lambda a, b, r: [A(pipe(a, b, r, r * .90))] + [A(torus(V(*a) + (V(*b) - V(*a)) * k, V(*b) - V(*a), r, r * .055), .001) for k in (.06, .35, .5, .65, .97)] + [A(cyl(a, V(*a) + (V(*b) - V(*a)) * .06, r * .96, r * .96, .001))]
    C.part('can', can((0, Y, .188), (0, Y, .282), .046) , .0022, 1500, .001, mat=lambda q: (lambda o, k: dict(alb=np.where(k[:, None], rgb('#d9483b') * (.75 + .25 * q.ao)[:, None], o['alb']), rough=np.where(k, .5, o['rough']), metal=np.where(k, 0., o['metal'])))(steel('#c9ccd0', .22, 3.)(q), (np.abs(q.p[:, 2] - .236) < .024) & (np.hypot(q.p[:, 0], q.p[:, 1] - Y) > .044)))
    C.part('small', sum([can((s * .098, .052, .110), (s * .118, .046, .178), .027) for s in (1, -1)], []), .0020, 1700, .001, mat=lambda q: (lambda o, k: dict(alb=np.where(k[:, None], rgb('#e9b13a') * (.75 + .25 * q.ao)[:, None], o['alb']), rough=np.where(k, .5, o['rough']), metal=np.where(k, 0., o['metal'])))(steel('#c9ccd0', .22, 4.)(q), (np.abs(q.p[:, 2] - .146) < .015)))
    C.part('string', [A(tube([(s * .0, .128, .200), (s * .040, .120, .190), (s * .075, .098, .150), (s * .094, .072, .118), (s * .097, .054, .104)], .0026)) for s in (1, -1)] + [A(torus((0, Y, .200), (0, 0, 1), .0480, .0028))], .0014, 900, .0005, mat=lambda q: dict(alb=np.tile(rgb('#efe3c2'), (len(q.p), 1)) * (.7 + .3 * np.sin((q.p[:, 0] + q.p[:, 2]) * 2 * np.pi / .005))[:, None], rough=.9, metal=0.)); return C
def p_battery():
    """Jumper Cables: a fat spare battery on top, between the two cables"""
    C = one('p_battery'); Y = .222
    def skin(q):
        z = q.p[:, 2]; o = steel('#c08f3a', .2, 3.)(q); k = z < .064; a = np.where(k[:, None], rgb('#1f2226'), o['alb']); s = 0
        for sg in (1, -1): s = np.maximum(s, text('SPARE', q.p, (sg * .029, Y + .029, .008), (0, 0, -sg), (-sg * .7071, .7071, 0), .016, 'lilita') * (q.n[:, 0] * sg + q.n[:, 1] > .5))      # high up, above the cables
        a = a * (1 - s)[:, None] + rgb('#ffe2a0') * s[:, None]; b = (np.abs(z + .044) < .004) | (np.abs(z - .056) < .003); a = np.where(b[:, None], rgb('#e0572f'), a); return dict(alb=a, rough=np.where(k, .28, o['rough']), metal=np.where(k, 0., o['metal']))
    C.part('cell', [A(cyl((0, Y, -.058), (0, Y, .092), .041, .041, .005))], .0024, 1000, .001, mat=skin, coat=.6)
    C.part('pole', [A(cyl((0, Y, .090), (0, Y, .104), .013, .012, .002)), A(cyl((0, Y, -.063), (0, Y, -.056), .030, .030, .002))], .0018, 260, .001, mat=steel('#d5d8db', .14))
    C.part('straps', [A(pipe((0, Y, z - .006), (0, Y, z + .006), .0440, .0405)) for z in (-.022, .038)] + [A(box((0, .180, z), (.020, .012, .007), .003)) for z in (-.022, .038)], .0020, 700, .001, mat=steel('#6f747a', .35, 5.))
    C.part('lead', [A(tube([(0, Y, .100), (0, Y - .006, .118), (0, Y - .040, .122), (0, .150, .118), (0, .128, .112)], .0060))], .0018, 420, .001, mat=rubber('#a31d17', 2.)); return C
def p_moon():
    """Thunderclam: a small silver moon over the shell, that the tide follows"""
    C = one('p_moon'); c = V(0, .335, .090)
    cres = lambda P: np.maximum(np.hypot(np.hypot(P[..., 2] - c[2], P[..., 1] - c[1]) , P[..., 0] * 2.2) - .046, .040 - np.hypot(P[..., 2] - c[2] - .024, P[..., 1] - c[1] - .010))
    C.part('moon', [A((cres, c - .05, c + .05))], .0019, 1300, .001, mat=lambda q: (lambda o: dict(alb=o['alb'] * (1 - .25 * (cells(q.p, .014, 2)[0] < .3))[:, None], rough=.24, metal=.7))(steel('#dfe6ee', .2, 2.)(q)), hgt=lambda p, n: -.0011 * smooth(.32, .1, cells(p, .014, 2)[0]), glow=.35, coat=.5)
    C.part('wire', [A(tube([(0, .214, -.060), (0, .270, -.066), (0, .335, -.030), (0, .372, .030), (0, .378, .084), (0, .366, .088)], .0034)), A(torus((0, .3815, .088), (1, 0, 0), .0060, .0020))], .0016, 620, .0005, mat=brass(.16, 3.))
    C.part('foot', [A(cyl((0, .200, -.060), (0, .220, -.060), .0120, .0085, .002)), A(torus((0, .206, -.060), (0, 1, 0), .0120, .0034))], .0018, 320, .001, mat=brass(.18, 7.)); return C
def o_wool(): C = p_wool(); C.name = 'o_wool'; C.parts = C.parts[:3]; return C      # as it lies there, without its thread
# ---- what shuts the places: 1 across, drawn bigger there
SEAM = '#ffb43a'      # light that comes out of the cracks
def seam(name, pr, res=.006, tris=300): C = one(name); C.scale = .9; C.part('seam', pr, res, tris, .001, mat=lambda q: dict(alb=np.tile(rgb(SEAM), (len(q.p), 1)), rough=.5, metal=0.), glow=1., ao=0); return C
def new(name): C = one(name); C.scale = .9; return C
black = lambda q: dict(alb=np.tile(rgb('#17120f'), (len(q.p), 1)), rough=.95, metal=0.)
def s_sh_case():
    """an iron cupboard on the wall that needs current, a dead box beside it; front +z"""
    C = new('s_sh_case'); C.part('case', [A(box((0, .44, -.155), (.50, .44, .015), .004))] + [A(box((s * .485, .44, -.08), (.018, .44, .085), .004)) for s in (1, -1)] + [A(box((0, .012, -.08), (.48, .012, .085), .003)), A(box((0, .86, -.08), (.48, .02, .085), .003))], .010, 900, .004, mat=lambda q: (lambda o, k: dict(alb=o['alb'] * (1 - .75 * k)[:, None], rough=o['rough'], metal=o['metal'] * (1 - k)))(steel('#4d5055', .45)(q), smooth(.0, -.03, q.p[:, 2]) * (np.abs(q.p[:, 0]) < .468)))
    C.part('frame', [A(box((s * .47, .42, .010), (.030, .44, .036), .006)) for s in (1, -1)] + [A(box((0, .87, .020), (.52, .055, .050), .008))], .008, 900, .003, mat=steel('#4d5055', .4))
    C.part('box', [A(box((.62, .48, .02), (.075, .105, .040), .010))], .006, 500, .002, mat=enamel('#e2a414', 4., .3, wear=.6)); C.part('dead', [A(cyl((.62 + x, .52, .055), (.62 + x, .52, .068), .018, .018, .004)) for x in (-.032, .032)] + [A(tube([(.62, .58, .02), (.62, .74, .01), (.55, .84, .02)], .010))], .005, 420, .001, mat=rubber('#1b1c1f')); return C
def s_sh_slats():       # hangs from 0 down
    C = new('s_sh_slats'); C.part('slats', [A(box((0, -.40, 0), (.44, .40, .012), .003))], .008, 700, .003, mat=enamel('#2f7f86', 3., .4, wear=.7), hgt=lambda p, n: .010 * np.sin(p[:, 1] * 2 * np.pi / .055)); return C
def s_sh_seam(): return seam('s_sh_seam', [A(box((0, .028, .010), (.42, .005, .008), .001))])
def s_ha_curb():
    """a cellar hatch on a curb of stone, dark inside; lying, up +y"""
    C = new('s_ha_curb'); C.part('curb', [A(box((s * .47, .08, 0), (.05, .08, .52), .010)) for s in (1, -1)] + [A(box((0, .08, s * .47), (.52, .08, .05), .010)) for s in (1, -1)], .010, 900, .004, mat=lambda q: dict(alb=np.tile(rgb('#9a917f'), (len(q.p), 1)) * (1 + .14 * fbm(q.p, .06, 4))[:, None] * (.4 + .6 * q.ao)[:, None], rough=.9, metal=0.), hgt=lambda p, n: .005 * fbm(p, .03, 3))
    C.part('rim', [A(box((s * .432, .160, 0), (.012, .010, .432), .003)) for s in (1, -1)] + [A(box((0, .160, s * .432), (.432, .010, .012), .003)) for s in (1, -1)], .008, 500, .003, mat=steel('#4d5055', .42)); C.part('pit', [A(box((0, .008, 0), (.43, .006, .43), .002))], .010, 120, .003, mat=black, ao=0); return C
def s_ha_door():        # one of the two, its hinge at 0, it reaches to +x
    C = new('s_ha_door'); C.part('door', [A(box((.207, 0, 0), (.205, .014, .418), .004)), A(cyl((0, 0, -.40), (0, 0, .40), .013, .013, .002), .004)], .008, 700, .003, mat=enamel('#7a2f22', 5., .5, wear=.8), hgt=lambda p, n: .003 * (np.sin(p[:, 0] * 150) * np.sin(p[:, 2] * 150) > .5)); return C
def s_ha_nut():
    C = new('s_ha_nut'); C.part('nut', [A(hexrod((0, .012, 0), (0, .100, 0), .120)), A(cyl((0, .09, 0), (0, .122, 0), .070, .062, .008))], .006, 900, .003, mat=steel('#c08f3a', .28, 3.)); C.part('washer', [A(cyl((0, 0, 0), (0, .016, 0), .17, .17, .004))], .006, 400, .002, mat=steel('#8d9196', .3)); return C
def s_ha_seam(): return seam('s_ha_seam', [A(box((0, .163, 0), (.008, .006, .41), .001))] + [A(box((s * .418, .163, 0), (.005, .006, .41), .001)) for s in (1, -1)])
def s_co_stump():
    """a hollow stump; its hole at +z"""
    C = new('s_co_stump'); bark = lambda p: fbm(p, V(.05, .30, .05), 4, 2.)
    C.part('stump', [A(turned((0, 0, 0), [(0, 0), (.56, 0), (.44, .12), (.40, .45), (.42, .80), (.36, .84), (0, .80)])), X(cyl((0, .42, .06), (0, .42, .60), .215, .215, .01), .02)] + [A(cap((math.cos(a) * .38, .12, math.sin(a) * .38), (math.cos(a) * .66, .0, math.sin(a) * .66), .10, .045), .06) for a in (-.2, .75, 2.3, 3.4, 4.5)], .012, 2400, .006, mat=lambda q: dict(alb=mixc('#6d4a2c', '#a0764a', smooth(-1, 1.2, bark(q.p))) * (.35 + .65 * q.ao)[:, None] * (1 - .8 * smooth(.235, .215, np.hypot(q.p[:, 0], q.p[:, 1] - .42)) * smooth(.34, .22, q.p[:, 2]) * (q.p[:, 2] > 0))[:, None], rough=.95, metal=0.), hgt=lambda p, n: .014 * bark(p)); return C
def s_co_cork():        # 0: its middle, the ring to +z
    C = new('s_co_cork'); C.part('cork', [A(cyl((0, 0, -.12), (0, 0, .12), .185, .205, .012))], .008, 900, .003, mat=lambda q: dict(alb=np.tile(rgb('#a9764a'), (len(q.p), 1)) * (1 - .45 * (cells(q.p, .035, 3)[0] < .22))[:, None] * np.clip(.5 + .5 * q.ao, 0, 1)[:, None], rough=.95, metal=0.), hgt=lambda p, n: -.006 * smooth(.3, .1, cells(p, .035, 3)[0])); C.part('ring', [A(torus((0, -.088, .150), (0, .25, 1), .088, .017)), A(cyl((0, 0, .11), (0, 0, .165), .034, .028, .006)), A(cyl((0, 0, .115), (0, 0, .128), .062, .062, .004))], .006, 500, .002, mat=steel('#8d9196', .3)); return C
def s_co_seam(): return seam('s_co_seam', [A(pipe((0, .42, .395), (0, .42, .405), .222, .196))])
def shell(s, pearl='#f3e4e6', deep='#c9a6c4'):
    """half a giant clam round (0, .26, 0), s: 1 the upper one"""
    RB = 9.
    def f(P):
        x, y, z = P[..., 0], s * (P[..., 1] - .26), P[..., 2]; t = np.arctan2(x, z + .42); r = np.hypot(x, z + .42) / .86; w = np.cos(t * RB) * .9 * np.clip(r, 0, 1) ** 1.5; e = np.hypot(x / .50, z / .42) / (1 + .07 * w); m = s * .060 * w * np.clip(r, 0, 1.1); d = np.clip(1 - np.clip(e, 0, 1) ** 2.2, 0, 1) ** .6; return np.maximum(np.maximum(y - m - (.24 + .055 * w) * d, m + .006 - y), (e - 1) * .3) * .5
    a, b = ('#b9a68c', '#6f5a62') if s > 0 else ('#a08d78', '#5b4a55')
    def col(q):
        r = np.hypot(q.p[:, 0], q.p[:, 2] + .42); k = 1 + .15 * fbm(q.p, .04, 4); c = mixc(a, b, smooth(-.8, .8, np.cos(np.arctan2(q.p[:, 0], q.p[:, 2] + .42) * RB * 2) + .5 * np.sin(r * 34))) * (.45 + .55 * q.ao)[:, None] * k[:, None]; i = smooth(.2, .5, -s * q.n[:, 1]) * smooth(.12, .07, np.abs(q.p[:, 1] - .26)); c = c * (1 - i)[:, None] + mixc(pearl, deep, smooth(-1, 1, np.sin(r * 26 + np.arctan2(q.p[:, 0], q.p[:, 2] + .42) * 4))) * i[:, None]; return dict(alb=c, rough=.55 - .37 * i, metal=0.)
    return (f, V(-.56, -.06, -.50), V(.56, .60, .50)), col
def moved(pr, d): f, lo, hi = pr; d = V(*d); return (lambda P: f(P - d)), lo + d, hi + d
HINGE = (0, .27, -.38)
def s_cl_bed(): C = new('s_cl_bed'); pr, col = shell(-1, '#4a3f86', '#2f5a86'); C.part('bed', [A(pr)], .010, 2200, .005, mat=col, hgt=lambda p, n: .006 * np.sin(np.hypot(p[:, 0], p[:, 2] + .42) * 90), coat=.3); return C
def s_cl_lid():         # 0: its hinge at the back
    C = new('s_cl_lid'); pr, col = shell(1); H = V(*HINGE); C.part('lid', [A(moved(pr, -H))], .010, 2600, .005, mat=lambda q: col(type('q', (), dict(p=q.p + H, n=q.n, ao=q.ao, cv=getattr(q, 'cv', None)))()), hgt=lambda p, n: .006 * np.sin(np.hypot(p[:, 0], p[:, 2] + H[2] + .42) * 90) + .004 * fbm(p, .03, 3), coat=.3); return C
def s_cl_seam(): return seam('s_cl_seam', [A((lambda P: (lambda t, r: np.maximum(np.abs(P[..., 1] - .26 - .060 * np.cos(t * 9.) * .9 * np.clip(r, 0, 1) ** 1.5 * np.clip(r, 0, 1.1)) - .009, (np.hypot(P[..., 0] / .485, P[..., 2] / .405) - 1) * .3) * .6)(np.arctan2(P[..., 0], P[..., 2] + .42), np.hypot(P[..., 0], P[..., 2] + .42) / .86), V(-.5, .2, -.42), V(.5, .32, .42)))], .008, 900)
ALL = {f.__name__: f for f in (o_wool, p_wool, p_roller, p_snooze, p_line, p_battery, p_moon, s_sh_case, s_sh_slats, s_sh_seam, s_ha_curb, s_ha_door, s_ha_nut, s_ha_seam, s_co_stump, s_co_cork, s_co_seam, s_cl_bed, s_cl_lid, s_cl_seam)}
if __name__ == '__main__':
    a = sys.argv[1:]; n = [k for k in a if k in ALL] or ([] if 'write' in a else list(ALL))
    if 'try' in a:
        for k in n:
            C = ALL[k](); assert C.name == k; P = np.random.RandomState(1).uniform(-.1, .1, (400, 3)); q = type('q', (), dict(p=P, n=P / np.linalg.norm(P, axis=1, keepdims=True), ao=np.ones(400), cv=np.zeros(400)))()
            for s in C.parts:
                f = C.F(s)(P.reshape(20, 20, 3)); assert f.shape == (20, 20), (k, s['name'], f.shape); o = s['mat'](q); assert np.shape(o['alb']) == (400, 3), (k, s['name']); s['hgt'] and s['hgt'](P, q.n)
            print(k, len(C.parts))
        sys.exit()
    for k in n: build(ALL[k](), '/tmp/arms')
    L = [k for k in ALL if os.path.exists(f'/tmp/arms/{k}.npz')]; assert len(L) == len(ALL), set(ALL) - set(L); [slim(k) for k in L]; write(L, '/tmp/arms/slim', 'public/parts.bin', stiff=True)
