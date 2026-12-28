"""Lost Property (read into ship.py after all the parts): every piece hangs at the end of a small climb of its own, off the way. Four short hops up, each a bit narrower than the one before, and then a long one that has to be aimed. dev/ship-lost.mjs goes after all of them.
The first point of each is where he starts from, on a floor of the way; the others are the tops of what he jumps on"""
CLIMBS = {
    's9_base1': [(58.1, 10, 67.0), (58.9, 13.0, 60.0), (58.5, 15.7, 54.0), (56.4, 18.2, 48.4), (51.9, 20.4, 45.2), (51.9, 20.1, 33.1)],
    's9_base2': [(14.9, 10, 64.8), (11.5, 12.3, 59.7), (9.1, 14.6, 54.8), (10.8, 17.2, 48.9), (10.9, 19.5, 42.7), (19.6, 18.5, 33.5)],
    's9_base3': [(-26.2, 10.5, -66.0), (-32.7, 13.0, -63.6), (-37.2, 15.4, -66.2), (-42.6, 17.6, -64.5), (-43.9, 20.5, -59.0), (-39.0, 19.2, -47.9)],
    's9_base4': [(8.9, 10, 73.8), (4.5, 13.1, 69.5), (6.0, 15.8, 64.5), (12.3, 19.0, 63.4), (18.2, 21.5, 65.4), (28.4, 21.6, 59.3)],
    's9_door1': [(75.7, 22, -19.3), (80.2, 25.2, -22.7), (85.1, 27.7, -20.4), (90.3, 29.9, -16.4), (90.6, 32.3, -11.0), (86.5, 31.8, 1.7)],
    's9_door2': [(59.9, 40, 56.2), (55.4, 42.9, 53.5), (49.9, 45.5, 54.2), (47.7, 48.0, 60.1), (45.5, 50.8, 65.9), (54.1, 50.3, 74.3)],
    's9_house1': [(46.4, 44, -56.1), (40.1, 46.5, -52.6), (33.6, 49.5, -49.7), (28.2, 51.9, -52.7), (21.3, 54.2, -50.6), (9.3, 54.2, -52.9)],
    's9_house2': [(59.6, 44, -60.5), (62.7, 46.9, -56.4), (63.4, 50.0, -50.0), (58.6, 52.6, -47.3), (53.1, 55.2, -46.7), (40.3, 54.0, -42.4)],
    's9_moves1': [(63.1, 10, 71.4), (66.6, 13.0, 65.5), (69.8, 16.2, 59.5), (70.3, 18.6, 52.7), (74.0, 21.1, 48.6), (84.0, 19.8, 39.7)],
    's9_moves2': [(66.9, 22, -56.4), (71.2, 24.4, -52.5), (71.7, 26.8, -46.2), (66.9, 29.4, -42.1), (61.9, 32.1, -41.2), (48.6, 32.5, -44.0)],
    's9_moves3': [(-73.8, 20, -26.9), (-79.6, 23.2, -30.4), (-84.2, 25.6, -27.2), (-83.3, 28.9, -21.7), (-80.0, 31.7, -17.7), (-70.4, 30.8, -11.2)],
    's9_moves4': [(-70.4, 38, 57.2), (-69.8, 41.3, 52.1), (-66.0, 44.0, 47.4), (-64.7, 46.7, 41.1), (-68.9, 49.5, 35.6), (-65.9, 49.5, 22.9)],
}
BRASSL = M('plain', '#d9a441', 1)
def cords(w, r, sq):
    """what it hangs on: its cords meet in a ring, and one goes on up"""
    [w.pipe([(sin(t) * r, -.03, cos(t) * r), (0, 5.2, 0)], .022, IRONG, 4, ends=False) for t in np.arange(4) * pi / 2 + (pi / 4 if sq else 0)]; w.lathe((0, 5.1, 0), [(0, 0), (.10, .05), (.10, .2), (0, .26)], BRASSL, 8); w.pipe([(0, 5.3, 0), (0, 24, 0)], .035, IRONG, 4, ends=False)
def lp_table(w): w.lathe((0, -.10, 0), [(0, 0), (.74, 0), (.80, .04), (.80, .10), (0, .10)], M('planks', '#b98552', 1.2, wear=.3), 12 if w.low else 28); w.lathe((0, -.80, 0), [(0, 0), (.10, .04), (.07, .20), (.12, .42), (.08, .56), (.30, .70)], WOODD, 8 if w.low else 14); cords(w, .76, False)
def lp_drawer(w):
    m = M('paintwood', '#4f8f8a', 1.4, wear=.3); w.box((0, -.52, 0), (1.44, .44, 1.40), m, bevel=.03); w.box((0, -.08, 0), (1.50, .08, 1.46), WOODD, bevel=.02); w.box((0, -.56, .72), (1.52, .56, .07), M('paintwood', '#e0b04a', 1.4, wear=.3), bevel=.02); [w.dome((s * .36, -.30, .75), .06, .06, BRASSL, 8, 3) for s in (-1, 1)]; cords(w, .98, True)
def lp_stool(w): w.lathe((0, -.26, 0), [(0, 0), (.54, 0), (.60, .08), (.60, .18), (.50, .26), (0, .26)], M('cloth', '#b5483c', 1.), 12 if w.low else 26); w.lathe((0, -.34, 0), [(0, 0), (.56, 0), (.58, .10)], WOODD, 12 if w.low else 26); [w.lathe((sin(t) * .4, -.86, cos(t) * .4), [(0, 0), (.035, 0), (.05, .54)], WOODD, 6) for t in np.arange(4) * pi / 2]; cords(w, .56, False)
def lp_tray(w): w.lathe((0, -.08, 0), [(0, 0), (.84, 0), (.92, .10), (.88, .10), (.82, .08), (0, .08)], BRASSL, 16 if w.low else 36); w.lathe((0, -.42, 0), [(0, 0), (.16, .06), (.30, .34)], BRASSL, 12); cords(w, .86, False)
for n_, f_ in (('lp_table', lp_table), ('lp_drawer', lp_drawer), ('lp_stool', lp_stool), ('lp_tray', lp_tray)): W.kind(n_, f_, far=170, near=22)
for j_, (id_, C_) in enumerate(CLIMBS.items()):
    for i_, (x, y, z) in enumerate(C_[1:]):
        n_, s_ = (('lp_drawer', 1.46), ('lp_table', 1.4), ('lp_drawer', 1.46), ('lp_stool', 1.06), ('lp_tray', 1.56))[i_]; q_ = C_[i_]; a_ = math.degrees(math.atan2(q_[0] - x, q_[2] - z)); W.put(n_, x, y, z, a_)
        with W.set(show=False, solid=True): box((x, y - .30, z), (s_, .30, s_), WOODD, a=a_, bevel=0)
        way(x, y + 1, z)
    E_('lost', x, y + .7, z, id=id_); W.put('shade', x, y + 4.4, z, 0, .8, '#e8c465'); W.light(x, y + 3.6, z, '#ffd890', 5., 14.)       # its own lamp shows from afar where it is
