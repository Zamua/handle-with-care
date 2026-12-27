# The moving things of the part `sign`: the clock's hand, the cradle and the toast of the way up, the butter lorry and what falls off it
BRASS_, NAVY, BUT, FOIL = M('steel', '#e0a94a', 1.6), M('panel', '#2b3a5c', 2.2, wear=.2), M('plain', '#ffd84e', 1, .10), M('panel', '#cfe4ee', 1.2)
def plate2(w, P, z0, z1, m, s=None):
    """a flat thing with any outline (x, y), its faces to -z and +z"""
    with w.at(0, 0, 0, R=rot(90)): w.slab([(x, -y) for x, y in P], z0, z1, m, side=s or m, bottom=True)
def part_hand(w):   # turns on the hole at 0 0 0, points up, its face looks to +z: 7.2 to the tip, 1.2 of tail
    R = [(.0, 7.2), (-.30, 7.05), (-.48, 6.6), (-.50, 5.9), (-.42, 4.2), (-.20, 2.6), (-.15, .5), (-.15, -.5), (-.34, -.9), (-.24, -1.2), (.24, -1.2), (.34, -.9), (.15, -.5), (.15, .5), (.20, 2.6), (.42, 4.2), (.50, 5.9), (.48, 6.6), (.30, 7.05)]
    plate2(w, R, -.10, .10, BRASS_); plate2(w, [(x * .70, .0 + y * .965 if y > 0 else y * .9) for x, y in R], -.13, .13, NAVY)
    for s in (-1, 1): w.lathe((0, 0, s * .10), [(.20, 0), (.52, 0), (.52, .07), (.44, .11), (.20, .11), (.20, 0)], BRASS_, 14 if w.low else 32, R=rot(90 * s))
    if not w.low: [w.lathe((0, y, s * .13), [(.11, 0), (.09, .04), (0, .05)], BRASS_, 14, R=rot(90 * s)) for y in (4.4, 5.1, 5.8) for s in (-1, 1)]
kind('part_hand', part_hand, 70)
def cradle_(w):     # the cleaners' cradle: its floor is the top of y 0; the wall is at -z
    w.box((0, -.30, 0), (3.5, .30, 2.5), DECK_, bevel=.03); w.box((0, -.26, 1.27), (3.5, .16, .08), GD, bevel=0); [w.box((s * 1.77, -.26, 0), (.08, .16, 2.5), GD, bevel=0) for s in (-1, 1)]; [w.box((s * 1.9, -.34, -1.28), (.30, .9, .26), DARK, bevel=.03) for s in (-1, 1)]
    if not w.low: w.lathe((-1.35, 0, -.9), [(.20, 0), (.26, .42), (.28, .42), (.24, .36), (0, .34)], M('panel', '#3aa0d0', 1.4), 18); w.pipe([(1.3, .0, -1.0), (1.45, 1.3, -1.1)], .025, DARK, 6)
DECK_ = M('planks', '#c99c6c', 2., wear=.3); kind('sgn_cradle', cradle_, 60)
def pop_(w):        # two slices side by side as they come up out of the toaster. One stands on their upper edge, y 0
    for z in (-.62, .62): plate2_ = [(-1.25, -1.3), (1.25, -1.3), (1.25, -.55), (1.36, -.35), (1.3, -.1), (1.0, 0), (-1.0, 0), (-1.3, -.1), (-1.36, -.35), (-1.25, -.55)]; plate2(w, plate2_, z - .24, z + .24, M('plain', '#b06a2e', 1)); plate2(w, [(x * .88, -.62 + (y + .62) * .84) for x, y in plate2_], z - .26, z + .26, M('plain', '#ffdd9c', 1, .1))
kind('sgn_pop', pop_, 50)
def pat_(w):        # a pat of butter for a slice of twelve metres: lies on +z, a little melted
    P = [(1.55, 1.35), (1.62, -1.2), (1.2, -1.5), (.95, -2.5), (.60, -2.6), (.42, -1.6), (-.55, -1.5), (-.75, -2.0), (-1.0, -2.0), (-1.2, -1.45), (-1.6, -1.2), (-1.5, 1.4)]; plate2(w, P, 0, .22, BUT); plate2(w, [(1.1, 1.0), (1.1, -.9), (-1.1, -.9), (-1.1, 1.0)], .2, .62, BUT)
kind('sgn_pat', pat_, 200)
def butter_(w):     # one block that has slid off the lorry
    w.box((0, 0, 0), (1.5, .55, 1.0), BUT, bevel=.10); w.box((-.42, -.01, 0), (.68, .575, 1.03), FOIL, bevel=.08)
kind('sgn_butter', butter_, 40)
def splat_(w): w.lathe((0, 0, 0), [(1.35, .0), (1.2, .05), (.5, .09), (0, .10)], BUT, 12 if w.low else 24)
kind('sgn_splat', splat_, 40)
def lorry_(w):      # the butter lorry: 8.6 long, looks to +z, its load is open. White paint takes no color here, it is cream and blue
    CREAM_, BLUE = M('panel', '#fff1cf', 3.), M('panel', '#3f78c4', 3.); hull(w, [(2.05, 1.12, .30, 2.55, .06), (2.3, 1.22, .24, 2.85, .08), (3.2, 1.22, .22, 2.85, .10), (3.75, 1.18, .22, 1.60, .10), (4.2, 1.02, .28, 1.40, .1), (4.32, .86, .36, 1.2, .1)], CREAM_, 26); glasshouse(w, [(2.6, 1.10, 1.62, 2.62, .12), (3.2, 1.14, 1.60, 2.66, .16), (3.62, 1.08, 1.56, 2.1, .16), (3.9, .9, 1.5, 1.62, .1)])
    w.box((0, .42, -1.15), (2.5, .22, 6.3), DARK, bevel=.03); [w.box((s * 1.22, .62, -1.15), (.10, .75, 6.3), BLUE, bevel=.02) for s in (-1, 1)]; w.box((0, .62, 1.96), (2.44, 1.2, .10), BLUE, bevel=.02); [w.box((s * 1.28, .70, -1.15), (.03, .10, 6.1), GD, bevel=0) for s in (-1, 1)]; w.box((0, .30, -4.26), (2.3, .12, .08), TAIL, bevel=0)
    q = np.random.RandomState(4)
    for k in range(6 if not w.low else 3):
        L = 6.0 / (6 if not w.low else 3)
        for s in ((-.6, .6) if not w.low else (0,)): w.box((s, .64, 1.45 - (k + .0) * L - (L - 1) / 2), (1.12 if not w.low else 2.3, .95 + (.16 * q.uniform() if not w.low else .08), L - .06), BUT if (k + (s > 0)) % 3 else FOIL, bevel=.08)
    [w.lathe((s * .72, .70, 4.18), [(0, 0), (.20, .0), (.17, .10), (0, .13)], HEAD, 8 if w.low else 16, R=rot(90)) for s in (-1, 1)]; pods(w, (-.75, .75), (-3.3, -1.0, 3.2), .46, .0)
    # a slab of butter as long as a man over the cab, so that one sees from far off what he carries
    w.box((0, 2.90, 2.75), (1.9, .62, .95), BUT, bevel=.12); w.box((.55, 2.89, 2.75), (.7, .645, .98), FOIL, bevel=.10)
kind('sgn_lorry', lorry_, 45)
