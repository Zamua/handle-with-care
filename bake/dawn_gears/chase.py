# What falls from the ship on the way back over the bay, and the buoys that show the way. 0, 0, 0: the middle at the waterline
HULL, HULLD, STRIPE, BRASS, GLOW, RUST = M('panel', '#3f69ad', 2.4, wear=.4, dirt=.3), M('panel', '#254a92', 2.4, wear=.4, dirt=.35), M('panel', '#ef8a34', 2., wear=.5), M('steel', '#c79a4a', 1.2), M('plain', '#ffc873', 1., 3.), M('rusty', '#9a5a38', 1.4)
def bit_plate(w):       # a piece of the hull with its ribs still on
    w.box((0, -.35, 0), (4.4, .3, 3.2), HULL, bevel=0 if w.low else .05); w.box((0, -.05, 1.2), (4.4, .06, .5), STRIPE, bevel=0); [w.box((x, -.75, 0), (.22, .45, 3.0), HULLD, bevel=0) for x in (-1.6, 0, 1.6)]
    if not w.low: [w.lathe((x, -.05, z), [(.09, 0), (.07, .05), (0, .06)], BRASS, 6) for x in (-2, -1, 0, 1, 2) for z in (-1.4, .7)]
def bit_funnel(w):      # a funnel, lying down
    n = 10 if w.low else 22; w.lathe((0, 0, -2.2), [(0, 0), (1.05, 0), (1.05, 3.6), (1.3, 4.1), (1.3, 4.4), (1.0, 4.4), (.9, 3.4), (0, 3.4)], HULLD, n, R=rot(90)); w.lathe((0, 0, -.6), [(1.08, 0), (1.12, .1), (1.12, .8), (1.08, .9)], STRIPE, n, R=rot(90))
def bit_wheel(w):       # a brass wheel as high as a man
    n = 14 if w.low else 34; w.lathe((0, -.18, 0), [(1.35, 0), (1.75, 0), (1.75, .36), (1.35, .36), (1.35, 0)], BRASS, n); w.lathe((0, -.22, 0), [(0, 0), (.4, 0), (.4, .44), (0, .44)], RUST, 8 if w.low else 16); [w.box((math.cos(a) * .85, -.1, math.sin(a) * .85), (1.05, .2, .22), RUST, a=-math.degrees(a), bevel=0) for a in (0, 1.257, 2.513, 3.77, 5.027)]
def buoy(w):            # it rocks on the water, its lamp shows the way
    n = 9 if w.low else 20; w.lathe((0, -.6, 0), [(0, 0), (.6, .1), (.85, .5), (.85, .8), (.5, 1.1), (.22, 1.2)], STRIPE, n); w.lathe((0, .55, 0), [(.12, 0), (.10, 1.5), (.3, 1.55), (.3, 1.62), (0, 1.62)], RUST, n); w.lathe((0, 2.18, 0), [(0, 0), (.22, .02), (.26, .22), (.2, .42), (0, .5)], GLOW, n)
for n_, f_c, d_ in (('bit_plate', bit_plate, 60), ('bit_funnel', bit_funnel, 60), ('bit_wheel', bit_wheel, 60), ('buoy', buoy, 70)): kind(n_, f_c, d_)
