# The glass hall inside: a large, clean floor, one chair, one cup. He owns everybody's things and uses these two
E_('zone', 0, HALL_Y, 0, id='boss', size=[23, 14, 23], round=1, boss='ship_boss', music='boss')
BR_, SEAT = M('plain', '#c89038', 1.1), M('cloth', '#7a4a3c', .8, wear=.3)
with W.set(solid=False):
    # rings let into the floor: they tell how far away something is
    for r0, r1, m in ((3.2, 3.32, BR_), (3.5, 4.5, WOODD), (4.68, 4.8, BR_), (10.9, 11.02, BR_), (11.2, 12.4, WOODD), (12.58, 12.7, BR_), (22.3, 22.42, BR_), (22.6, 24.9, WOODD)): W.lathe((0, HALL_Y, 0), [(r1, .012), (r0, .012)], m, 96)
    for i in range(16): t = i * pi / 8 + pi / 16; W.beam((sin(t) * 12.8, HALL_Y + .004, cos(t) * 12.8), (sin(t) * 22.2, HALL_Y + .004, cos(t) * 22.2), .10, .02, BR_)
with W.at(0, HALL_Y, 24.0, 180):
    # seat, back with four staves, legs
    box((0, .38, 0), (.50, .05, .48), SEAT, bevel=.02); box((0, .33, 0), (.54, .05, .52), WOODD, bevel=.015)
    for s in (-1, 1):
        W.beam((s * .23, 0, .22), (s * .22, .38, .21), .05, .05, WOODD); W.beam((s * .23, 0, -.24), (s * .22, 1.08, -.27), .05, .05, WOODD)
    box((0, .96, -.27), (.50, .13, .035), WOODD, bevel=.012); box((0, .53, -.245), (.42, .05, .03), WOODD, bevel=.01); [box((x, .57, -.255), (.035, .40, .02), WOODD, bevel=0) for x in (-.14, -.047, .047, .14)]
    # the cup on the seat, chipped, with its handle
    with W.set(solid=False):
        CUP = M('plain', '#f3ead8', 1.); W.lathe((.04, .432, .02), [(0, .004), (.035, .004), (.052, .03), (.058, .105), (.052, .105), (.045, .03), (0, .02)], CUP, 20); W.pipe([(.04 + .055 + .03 * sin(a), .487 + .030 * cos(a), .02) for a in np.linspace(.15, pi - .15, 9)], .007, CUP, 6); W.lathe((.04, .432, .02), [(.0565, .078), (.0590, .078), (.0590, .088), (.0565, .088)], M('plain', '#4f74a8', 1.), 20)
W.light(0, HALL_Y + 2.6, 23.4, '#ffcf90', 1.6, 7.)
