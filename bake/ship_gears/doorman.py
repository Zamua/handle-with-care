"""The Doorman, piece by piece, what comes out of him, and what moves in the room of clocks and the ballroom (read into ship_gear.py, drawn by src/places/ship/doorman_draw.js).
He looks towards +z. dm_body stands on his hips, dm_head on his neck, arms and legs hang from their joint, a leaf turns on its hinge at x 0"""
def door(w, W_, H_, m, trim, th=.10, x=0., y=0., z=0., n=2, both=True):
    """a panelled door, its foot in the middle at x, y, z"""
    b = 0 if w.low else .02; w.box((x, y, z), (W_, H_, th), m, bevel=b)
    if w.low: return
    for s in ((1, -1) if both else (1,)):
        for j in range(n):
            h = (H_ - .10 * (n + 1)) / n; Y = y + .10 + j * (h + .10)
            w.box((x, Y, z + s * th / 2), (W_ - .20, h, .035), trim, bevel=.012); w.box((x, Y + .06, z + s * (th / 2 + .012)), (W_ - .32, h - .12, .035), m, bevel=.012)
CRM, DRED, DGRN, DNAVY, DMUS, DTEAL, BRSS, DARK, MAT_, BOOT, SLATE, WARM, EYEW, PUP = M('planks', '#efe2c4', 1.4, wear=.15), M('panel', '#c23a30', 1.6, wear=.12), M('panel', '#3f6b4c', 1.6, wear=.15), M('panel', '#2f4a78', 1.6, wear=.15), M('panel', '#d99a34', 1.6, wear=.15), M('panel', '#3d8a8c', 1.6, wear=.15), M('plain', '#e0a94a', 1.1), M('plain', '#1c1614', 1.), M('plain', '#a9814c', 1.), M('panel', '#47613a', 1.2), M('panel', '#4b5563', 1.2, wear=.2), M('plain', '#ffd58c', 1., .9), M('plain', '#fdf6e4', 1., .35), M('plain', '#231a16', 1.)
OUTR, OUTB, OUTY, OUTC = DRED.but('#a62f27'), DNAVY.but('#26406b'), DMUS.but('#bd8327'), DTEAL.but('#317376')
def bristle(w, W_, D_, h, m, seed=3):
    """the bristles of a mat, upwards from y 0"""
    if w.low: w.box((0, 0, 0), (W_, h, D_), m, bevel=0); return
    q = np.random.RandomState(seed); nx, nz = int(W_ / .09), int(D_ / .09); w.box((0, 0, 0), (W_, h * .55, D_), m.but(m.tint * .72), bevel=0)
    for i in range(nx):
        for j in range(nz): k = q.uniform(.85, 1.12); w.box(((i + .5) / nx * W_ - W_ / 2, h * .4, (j + .5) / nz * D_ - D_ / 2), (.066, h * .6 * k, .066), m.but(m.tint * q.uniform(.86, 1.1)), a=q.uniform(-14, 14), bevel=0, skip='y')
def under(w, c, r, h, m, n=16): w.lathe(c, [(r * sin(t), -h * cos(t)) for t in np.linspace(0, pi / 2, 5)], m, n)       # the lower half of a ball
def dm_body(w):
    b = 0 if w.low else .04
    # the frame, four doors for a coat; in front it is open and goes in deeper than he is
    [w.box((s * .98, 0, .05), (.46, 2.24, 1.36), CRM, bevel=b) for s in (-1, 1)]; w.box((0, 2.02, .05), (2.42, .30, 1.44), CRM, bevel=b); w.box((0, -.12, .05), (2.5, .22, 1.5), CRM, bevel=b)
    with w.at(1.24, .02, .05, 90): door(w, 1.2, 2.0, DTEAL, OUTC, .09, both=False)
    with w.at(-1.24, .02, .05, -90): door(w, 1.2, 2.0, DMUS, OUTY, .09, both=False)
    with w.at(0, .02, -.66, 180): door(w, 2.0, 2.0, DNAVY, OUTB, .09, n=3, both=False)
    w.box((0, .08, -.54), (1.52, 1.96, .06), DARK, bevel=0); [w.box((s * .755, .08, .05), (.02, 1.96, 1.2), DARK, bevel=0) for s in (-1, 1)]; w.box((0, .085, .05), (1.5, .02, 1.2), DARK, bevel=0); w.box((0, 1.99, .05), (1.5, .03, 1.2), DARK, bevel=0)
    if w.low: return
    # bell push, number plate, a doorstep for a belt, shoulders like a porch
    w.cyl((.99, 1.34, .72), .10, .05, BRSS, 18, R=rot(90)); w.cyl((.99, 1.34, .765), .05, .03, EYEW, 14, R=rot(90)); w.box((-.99, 1.18, .73), (.24, .30, .03), DNAVY, bevel=.01); w.box((-.99, 1.24, .748), (.05, .18, .01), EYEW, bevel=0)
    w.box((0, -.16, .92), (1.9, .10, .42), STONE_, bevel=.03); [w.box((s * 1.18, 2.12, .05), (.62, .16, 1.5), SLATE, R=rot(0, 0, -s * 14), bevel=.03) for s in (-1, 1)]; [w.box((x, 2.02, .79), (.12, .12, .05), BRSS, bevel=0) for x in np.linspace(-1.05, 1.05, 9)]
    w.lathe((1.12, 1.86, .86), [(0, 0), (.07, .02), (.10, .10), (.08, .24), (0, .30)], WARM, 10); w.lathe((1.12, 2.12, .86), [(.12, 0), (.03, .08), (0, .09)], SLATE, 10)
STONE_ = M('ashlar', '#c9c0ae', 1.6, dirt=.1)
def dm_head(w):
    b = 0 if w.low else .03; n = 10 if w.low else 26
    A = lambda r, a: (r * cos(a), r * sin(a) * .92)
    # a house front's top light: a half round frame, rays in it, lit from behind
    w.box((0, 0, 0), (1.62, .62, .62), CRM, bevel=b)
    T = np.linspace(0, pi, n + 1); [w.beam((A(.70, t)[0], .62 + A(.70, t)[1], 0), (A(.70, u)[0], .62 + A(.70, u)[1], 0), .24, .62, CRM) for t, u in zip(T, T[1:])] if w.low else [w.box((A(.72, (t + u) / 2)[0], .62 + A(.72, (t + u) / 2)[1] - .1, 0), (.72 * pi / n * 1.12, .20, .62), CRM, R=rot(0, 0, math.degrees((t + u) / 2) - 90), bevel=0) for t, u in zip(T, T[1:])]
    w.lathe((0, .62, .06), [(.66, 0), (0, 0)], WARM, n, R=rot(90)); w.lathe((0, .62, -.2), [(.66, 0), (0, 0)][::-1], SLATE, n, R=rot(90))
    if not w.low: [w.beam((cos(t) * .2, .62 + sin(t) * .2, .09), (cos(t) * .64, .62 + sin(t) * .60, .09), .05, .06, CRM) for t in np.linspace(.0, pi, 7)]; w.lathe((0, .62, .05), [(.24, 0), (.24, .08), (.17, .08), (.17, 0)], CRM, 20, R=rot(90))
    # two spy holes for eyes, a letter box for a mouth, a knocker's lion ring for a nose, a moustache off a mat
    for s in (-1, 1):
        w.lathe((s * .40, .70, .24), [(.27, 0), (.29, .10), (.22, .15), (.20, .08)], BRSS, n, R=rot(90)); w.lathe((s * .40, .70, .24), [(.21, .09), (.14, .13), (0, .15)], EYEW, n, R=rot(90))
    w.box((0, .10, .30), (1.02, .34, .05), BRSS, bevel=b * .5); w.box((0, .16, .322), (.82, .20, .02), DARK, bevel=0)
    if not w.low:
        w.lathe((0, .53, .30), [(.13, 0), (.15, .05), (.10, .14), (0, .19)], BRSS, 18, R=rot(90)); w.pipe([(sin(t) * .12, .44 - cos(t) * .10, .44) for t in np.linspace(-2.6, 2.6, 14)], .032, BRSS, 8)
        for s in (-1, 1):
            with w.at(s * .30, .42, .33, R=rot(90, 0, s * 12)): bristle(w, .50, .15, .13, MAT_.but('#7d5a34'), 5 + s)
    # the hat: a porch
    w.box((0, 1.24, .02), (2.0, .12, .98), CRM, bevel=b); [w.box((s * .50, 1.42, .02), (1.18, .10, 1.10), SLATE, R=rot(0, 0, -s * 24), bevel=b) for s in (-1, 1)]; w.mesh([(-.92, 1.36, .44), (.92, 1.36, .44), (0, 1.74, .44), (-.92, 1.36, -.40), (.92, 1.36, -.40), (0, 1.74, -.40)], [[0, 1, 2], [4, 3, 5]], [(0, 0)] * 6, CRM); w.box((0, 1.66, -.12), (.22, .42, .22), DRED.but('#a4553f', layer='brick', scale=1.), bevel=0); w.box((0, 2.08, -.12), (.28, .06, .28), CRM, bevel=0)
    if not w.low: [w.box((x, 1.18, .47), (.09, .08, .06), CRM, bevel=0) for x in np.linspace(-.85, .85, 9)]; w.cyl((0, 1.47, .45), .09, .02, BRSS, 14, R=rot(90))
def dm_leaf(w):
    """a leaf of a double door, .75 wide and 1.92 high, on its hinge"""
    door(w, .74, 1.92, DRED, OUTR, .08, x=.375, n=3); [w.lathe((.63, .92, s * .04), [(0, 0), (.05, .0), (.03, .05), (.065, .09), (.05, .14), (0, .15)], BRSS, 7 if w.low else 14, R=rot(s * 90)) for s in (-1, 1)]; [w.box((.0, y, 0), (.05, .14, .13), BRSS, bevel=0) for y in (.24, 1.5)]
def dm_arm(w): door(w, .40, 1.02, DTEAL, OUTC, .13, y=-1.06); w.lathe((0, -.0, -.10), [(0, 0), (.13, 0), (.13, .2), (0, .2)], BRSS, 8 if w.low else 16, R=rot(90))
def dm_hand(w):
    """a great brass knocker for a hand: a cuff, a palm, the ring he knocks with"""
    n = 7 if w.low else 18; w.lathe((0, -.16, 0), [(.12, 0), (.20, .04), (.17, .16), (.22, .20)], BRSS, n); under(w, (0, -.16, 0), .20, .20, BRSS, n); w.pipe([(sin(t) * .27, -.46 - cos(t) * .24, .03) for t in np.linspace(-2.75, 2.75, 8 if w.low else 20)], .075, BRSS, 5 if w.low else 10); w.lathe((0, -.72, -.02), [(0, 0), (.10, .03), (.10, .10), (0, .13)], BRSS, n)
def dm_leg(w): door(w, .42, .56, DNAVY, OUTB, .30, y=-.58, n=1); w.lathe((0, 0, -.18), [(0, 0), (.15, 0), (.15, .36), (0, .36)], BRSS, 8 if w.low else 14, R=rot(90))
def dm_boot(w):
    n = 8 if w.low else 18; w.lathe((0, .16, 0), [(.21, 0), (.23, .16), (.27, .34), (.29, .36), (.29, .42), (.22, .42)], BOOT, n); w.box((0, 0, .10), (.50, .07, .86), DARK, bevel=0 if w.low else .03)
    v = [(-.23, .06, -.28), (.23, .06, -.28), (.24, .06, .50), (-.24, .06, .50), (-.21, .34, -.24), (.21, .34, -.24), (.20, .20, .42), (-.20, .20, .42)]; w.mesh(v, [[3, 2, 6], [3, 6, 7], [1, 0, 4], [1, 4, 5], [2, 1, 5], [2, 5, 6], [0, 3, 7], [0, 7, 4], [7, 6, 5], [7, 5, 4]], [(q[0], q[2]) for q in v], BOOT)
    if not w.low: w.dome((0, .10, .44), .23, .16, BOOT, 14, 5)
def dm_mat(w):
    """his doormat, 1.5 by .9, thick with bristles; dark letters would only be read once"""
    bristle(w, 1.5, .9, .09, MAT_)
    if not w.low: [w.box((x, .058, z), (a, .05, b), DRED, bevel=0) for x, z, a, b in ((0, .36, 1.36, .05), (0, -.36, 1.36, .05), (.66, 0, .05, .72), (-.66, 0, .05, .72))]
def dm_flap(w): w.box((0, -.20, 0), (.84, .20, .035), BRSS.but('#edbd62'), bevel=0 if w.low else .012)
def dm_brow(w): w.pipe([(-.20, -.05, -.04), (-.18, 0, .05), (.18, 0, .05), (.20, -.05, -.04)], .045, BRSS, 5 if w.low else 8)
def dm_pupil(w): w.lathe((0, 0, 0), [(.105, 0), (.06, .03), (0, .035)], PUP, 8 if w.low else 18, R=rot(90)); w.lathe((.035, .045, .03), [(.03, 0), (0, .012)], M('plain', '#ffffff', 1., 1.), 8, R=rot(90))
# ---- what is behind his door: three small worlds, 1.44 wide, 1.86 high, 1.05 deep, the threshold at 0, 0, 0
SNO, NIGHTB, PINE, PINED, TRNK, HILLB = M('plain', '#f2f7ff', 1., .30), M('plain', '#5f8fd6', 1., .55), M('plain', '#3f7d5c', 1., .15), M('plain', '#2c5c49', 1., .1), M('planks', '#8a5a35', .8), M('plain', '#c3d8f4', 1., .4)
def back(w, m, low=None): w.box((0, 0, -1.06), (1.46, 1.88, .02), m, bevel=0)
def cone(w, x, y, z, s, m, cap=None):
    n = 7 if w.low else 12
    for k in range(3): w.lathe((x, y + s * k * .30, z), [(s * (.42 - k * .10), 0), (s * (.10 - .03 * k), s * .40), (0, s * .42)], cap if cap and k == 2 else m, n)
def dm_snow(w):
    back(w, NIGHTB); w.lathe((0, 1.42, -1.03), [(.17, 0), (0, .01)], M('plain', '#fff6d0', 1., 1.4), 16, R=rot(90)); w.mesh([(-.73, .3, -1.0), (.73, .3, -1.0), (-.33, 1.22, -1.0), (.05, .7, -1.0), (.40, 1.36, -1.0), (.73, .8, -1.0), (-.73, .74, -1.)], [[0, 1, 3], [0, 3, 2], [0, 2, 6], [1, 5, 4], [1, 4, 3]], [(0, 0)] * 7, HILLB)
    v = [(-.73, 0, 0), (.73, 0, 0), (.73, .12, -.45), (-.73, .10, -.45), (-.73, .46, -.98), (.73, .40, -.98)]; w.mesh(v, [[0, 1, 2], [0, 2, 3], [3, 2, 5], [3, 5, 4]], [(q[0], q[2]) for q in v], SNO); cone(w, -.50, .16, -.55, .62, PINED, SNO); cone(w, .54, .18, -.60, .72, PINE, SNO); cone(w, .22, .34, -.88, .44, PINED, SNO)
    if not w.low: w.box((-.12, .36, -.88), (.22, .16, .16), TRNK, bevel=0); w.box((-.12, .52, -.88), (.28, .05, .22), SNO, bevel=0); w.box((-.12, .40, -.795), (.06, .07, .01), WARM, bevel=0)
def dm_forest(w):
    back(w, M('plain', '#e9c98a', 1., .7)); w.box((0, -.01, -.52), (1.46, .04, 1.04), M('plain', '#6f8f45', 1., .1), bevel=0)
    for x, z, r in ((-.60, -.95, .08), (-.32, -.98, .06), (.10, -.98, .07), (.42, -.94, .08), (.64, -.80, .10), (-.66, -.50, .11), (.66, -.34, .07)): w.cyl((x, 0, z), r, 1.86, TRNK, 6 if w.low else 10, bevel=0)
    for x, y, z, r in ((-.45, 1.6, -.8, .38), (.42, 1.66, -.75, .40), (0, 1.78, -.9, .34), (-.6, 1.72, -.4, .24), (.62, 1.75, -.3, .22)): w.dome((x, y - r * .5, z), r, r, PINE, 7 if w.low else 12, 4); under(w, (x, y - r * .5, z), r, r * .4, PINED, 7 if w.low else 12)
    if not w.low:
        for i, (x, y) in enumerate(((-.16, .14), (.16, .14), (0, .40))): w.lathe((x, y, -.70), [(0, 0), (.14, 0), (.14, .34), (0, .34)], TRNK, 12, R=rot(90)); w.lathe((x, y, -.355), [(.12, 0), (0, .005)], M('plain', '#e8c088', 1., .2), 12, R=rot(90))
def dm_hall(w):
    back(w, M('plain', '#7e8aa0', 1., .35)); w.box((0, -.02, -.52), (1.46, .04, 1.04), M('plain', '#8d939c', 1.), bevel=0); w.box((0, .02, -.5), (.86, .10, 1.0), BLU, bevel=0); w.box((0, .12, -.5), (.72, .02, 1.02), DARK, bevel=0)
    for s in (-1, 1):
        for y in (.05, .52, 1.0, 1.46): w.box((s * .60, y, -.62), (.26, .03, .82), YLW, bevel=0); [w.box((s * .60, y + .03, -.30 - i * .27), (.20, .20 + .07 * ((i + int(y * 9)) % 3), .20), M('plain', '#b98a56', 1.), bevel=0) for i in range(3)]
        w.box((s * .48, 0, -.22), (.04, 1.8, .04), YLW, bevel=0)
    w.box((0, 1.5, -.7), (.5, .05, .3), M('plain', '#fff2cf', 1., 1.4), bevel=0); w.box((0, .14, -.7), (.34, .30, .30), M('plain', '#c79a62', 1.), bevel=0); w.box((0, .14, -.7), (.06, .305, .305), DRED, bevel=0)
# ---- what comes out
def dm_log(w):
    """lies along x, one metre long, .6 thick from its middle: stretched to the length it needs"""
    n = 10 if w.low else 20; w.lathe((-.5, 0, 0), [(.58, 0), (.60, .03), (.59, .5), (.60, .97), (.58, 1.)], TRNK.but('#7a4d2c'), n, R=rot(0, 0, -90)); w.lathe((.5, 0, 0), [(.58, 0), (0, .004)], M('plain', '#e2b57c', 1.), n, R=rot(0, 0, -90)); w.lathe((-.5, 0, 0), [(0, -.004), (.58, 0)], M('plain', '#e2b57c', 1.), n, R=rot(0, 0, -90))
    if not w.low: [w.lathe((.505 if s > 0 else -.505, 0, 0), [(r, -.004), (r - .05, .004)] if s > 0 else [(r - .05, -.004), (r, .004)], M('plain', '#b9824c', 1.), 18, R=rot(0, 0, -90)) for s in (-1, 1) for r in (.42, .22)]; [w.beam((x, cos(a) * .57, sin(a) * .57), (x + .16, cos(a) * .57, sin(a) * .57), .09, .10, TRNK.but('#5f3b22')) for x, a in ((-.4, 0), (-.1, 1.2), (.2, 2.4), (-.3, 3.5), (.1, 4.4), (.25, 5.5))]
def dm_ball(w): w.lathe((0, 0, 0), [(sin(t), -cos(t)) for t in np.linspace(0, pi, 6 if w.low else 11)], M('plain', '#eef5ff', 1., .12), 8 if w.low else 18)
def dm_belt(w):
    """a metre of belt that he pushes out before him, its top at y 0"""
    w.box((0, -.06, 0), (2.3, .06, 1.), DARK, bevel=0); [w.box((s * 1.22, -.30, 0), (.14, .36, 1.), YLW, bevel=0) for s in (-1, 1)]; w.box((0, -.30, 0), (2.3, .10, 1.), BLU, bevel=0)
    if not w.low: [w.cyl((s * 1.30, -.12, z), .06, .02, BRSS, 8, R=rot(0, 0, -s * 90), bevel=0) for s in (-1, 1) for z in (-.3, .3)]
def dm_slat(w): w.box((0, -.004, 0), (2.2, .014, .14), M('plain', '#e8c14e', 1.), bevel=0)
def dm_parcel(w): b = 0 if w.low else .03; w.box((0, 0, 0), (.9, .8, .9), M('plain', '#c79a62', 1.), bevel=b); w.box((0, 0, 0), (.14, .81, .91), DRED, bevel=0); w.box((0, 0, 0), (.91, .81, .14), DRED, bevel=0)
# ---- the rooms: a pendulum, a cuckoo in its house, two dressmaker's dummies that dance
def dm_pend(w): w.box((0, -.92, 0), (.03, .92, .015), BRSS, bevel=0); w.lathe((0, -.95, -.02), [(0, 0), (.13, .005), (.13, .03), (0, .045)], BRSS, 9 if w.low else 20, R=rot(90))
def dm_house(w):
    b = 0 if w.low else .02; w.box((0, 0, 0), (.62, .62, .30), TRNK, bevel=b); [w.box((s * .20, .62, .03), (.56, .06, .48), PINE.but('#a03c30', glow=0.), R=rot(0, 0, -s * 38), bevel=b) for s in (-1, 1)]; w.box((0, .60, 0), (.34, .20, .28), TRNK, bevel=0); w.lathe((0, .22, .15), [(.17, 0), (0, .02)], EYEW, 18, R=rot(90)); w.box((0, .22, .175), (.02, .13, .01), DARK, bevel=0); w.box((.04, .215, .175), (.09, .02, .01), DARK, bevel=0); w.box((0, .47, .15), (.17, .20, .012), DARK, bevel=0)
    if not w.low: [w.lathe((x, -.55, .10), [(0, 0), (.05, .03), (.04, .16), (0, .2)], TRNK, 8) for x in (-.12, .12)]; [w.pipe([(x, 0, .1), (x, -.36, .1)], .006, BRSS, 3) for x in (-.12, .12)]
def dm_cuckoo(w): w.dome((0, 0, 0), .07, .08, DMUS, 8, 4); under(w, (0, 0, 0), .07, .05, DMUS, 8); w.dome((0, .08, .03), .05, .06, DMUS, 8, 4); under(w, (0, .08, .03), .05, .03, DMUS, 8); w.lathe((0, .09, .07), [(.022, 0), (0, .07)], DRED, 6, R=rot(90)); w.box((0, -.03, -.13), (.05, .02, .14), DTEAL, bevel=0); w.beam((0, 0, -.02), (0, 0, -.35), .02, .02, BRSS)
def dummy(w, x, a, dress, skirt):
    n = 9 if w.low else 20
    with w.at(x, 0, 0, a):
        w.lathe((0, 0, 0), [(.27, 0), (.27, .05), (.05, .09), (.035, .7), (.0, .7)], DARK, n)
        w.lathe((0, .62, 0), [(.56 if skirt else .20, 0), (.44 if skirt else .20, .22), (.17, .46), (.15, .54), (.21, .78), (.19, .90), (.07, .97), (.065, 1.06), (0, 1.08)], dress, n); w.lathe((0, 1.68, 0), [(.075, 0), (.085, .03), (.03, .07), (.05, .12), (0, .17)], BRSS, n)
        [w.pipe([(s * .20, 1.46, 0), (s * .36, 1.28, .16), (s * .20, 1.30, .42)], .045, dress, 5 if w.low else 8) for s in (-1, 1)]
def dm_pair(w): dummy(w, 0, 0, M('plain', '#2f4a78', 1.), False); w.stack.append((yaw(180), V(0, 0, .74))); dummy(w, 0, 0, M('plain', '#d98a94', 1.), True); w.stack.pop()
for n_, f_, near_ in (('body', dm_body, 34), ('head', dm_head, 34), ('leaf', dm_leaf, 30), ('arm', dm_arm, 24), ('hand', dm_hand, 26), ('leg', dm_leg, 20), ('boot', dm_boot, 22), ('mat', dm_mat, 16), ('flap', dm_flap, 20), ('brow', dm_brow, 20), ('pupil', dm_pupil, 24), ('snow', dm_snow, 24), ('forest', dm_forest, 24), ('hall', dm_hall, 24), ('log', dm_log, 24), ('ball', dm_ball, 22), ('belt', dm_belt, 22), ('slat', dm_slat, 22), ('parcel', dm_parcel, 20), ('pend', dm_pend, 14), ('house', dm_house, 14), ('cuckoo', dm_cuckoo, 12), ('pair', dm_pair, 16)): kind('dm_' + n_, f_, near_)
