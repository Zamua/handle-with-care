# The first half of the way: who lives there, what the two fights do, lamps on the piers, what there is to find. Rules: src/places/home/fights.js
def say(id, x, y, z, r_=5): E_('say', x, y, z, id=id, r=r_)
def rope(x, y0, y1, z): W.box((x, y0, z), (.09, y1 - y0, .09), IRN, bevel=0); W.box((x, y0, z), (.7, .5, .7), IRN, bevel=.08)
def hung(name, x, y, z, a, w, d, h, c, up, roof='gable', **k):
    """a house of its own piece, on a rope. Not solid: the game puts the solid there"""
    with carried(name): house(x, y, z, a, w, d, h, c, roof=roof, foot=0., **k); rope(x, y + h, up, z)

# ---- the harbour
lamp(57, 3, .6, 40, 4.6); lamp(76, 3, -16.4, 180, 4.6); lamp(66, 3, 2.6, 0, 4.6); lamp(57.6, 3, -44, 120, 4.6); lamp(70, 3, -66.6, 180, 4.6); lamp(69.4, 3, -41, -120, 4.6)
house(85.6, 3, -10.4, -90, 5.6, 4.4, 4.6, '#f3c9b4', roof='gable', seed=31, lit=.6, foot=0.)
E_('neighbor', 77, 3, 9.4, -90, id='oakley1', who='oakley', r=24); say('h_oakley', 74, 3.4, 15, 5)
hung('shakenA', 69, 17.6, -9, 20, 5.2, 4.8, 4.4, '#9fc7d9', 36.5, seed=41)
# what falls out of it, one thing for each wave: where it comes down
with W.set(group='own:fallbath', solid=False):
    with W.at(64.4, 3, -5.6, 25): W.lathe((0, 0, 0), [(.0, .16), (.8, .18), (1.05, .6), (1.16, 1.05), (1.24, 1.08), (1.1, 1.0), (.95, .55), (.0, .4)], M('panel', '#f4f1ea', 1.2, wet=.5), 22); [W.cyl((sx * .6, 0, sz * .6), .1, .3, BRASS if 'BRASS' in globals() else IRN, 8) for sx in (-1, 1) for sz in (-1, 1)]
with W.set(group='own:fallpiano', solid=False):
    with W.at(73.4, 3, -8.4, -20): W.box((0, 0, 0), (1.9, 1.5, .75), M('paintwood', '#4a2d22', 1.2, wear=.3), bevel=.05); W.box((0, .72, .52), (1.8, .16, .36), M('paintwood', '#4a2d22', 1.2, wear=.3), bevel=.03); W.box((0, .89, .53), (1.66, .03, .26), M('plain', '#f7f3e6', .6), bevel=0); [W.box((-.72 + i * .16, .92, .47), (.06, .03, .15), M('plain', '#1b1b1f', .4), bevel=0) for i in range(10) if i % 7 not in (2, 6)]
with W.set(group='own:fallbed', solid=False):
    with W.at(67, 3, -12.2, 80): W.box((0, .12, 0), (1.7, .3, 2.5), OAK, bevel=.04); W.box((0, .42, 0), (1.6, .34, 2.4), M('plain', '#f2efe8', 1.), bevel=.12); W.box((0, .72, .35), (1.66, .1, 1.7), M('plain', '#cf4a3a', 1.), bevel=.05); W.box((0, .74, -.9), (1.1, .16, .45), M('plain', '#ffffff', 1.), bevel=.07); [W.box((0, 0, s * 1.26), (1.8, 1.3 if s < 0 else .85, .1), OAK, bevel=.04) for s in (-1, 1)]
E_('shaken', 69, 17.6, -9, 0, id='shakenA', zone='harbour', items=[dict(own='fallbath', p=[64.4, 3, -5.6], size=[2.2, 1.05, 2.2], a=25), dict(own='fallpiano', p=[73.4, 3, -8.4], size=[1.9, 1.5, 1.1], a=-20), dict(own='fallbed', p=[67, 3, -12.2], size=[1.7, .8, 2.5], a=80, spring=1)])
# ---- the first shaker, the pelican
say('h_shaker', 64, 3, -47, 6); E_('neighbor', 58.6, 3, -50, 90, id='pelican1', who='pelican', r=18, say='Whistle'); say('h_cable', -8, 17, -45, 14)
# ---- the market: two houses that go up and come down again, one after the other
hung('liftA', -83.6, 11, -57.4, 90, 4.6, 4.6, 4.2, '#efb08a', 41, seed=51); hung('liftB', -64.8, 11, -47.6, -90, 4.6, 4.6, 4.2, '#a9cfae', 41, seed=52)
# the ship's tugs that the houses hang from: where, which way
E_('tugs', 0, 0, 0, L=[[69, 36.6, -9, 20], [-83.6, 41, -57.4, 60], [-64.8, 41, -47.6, -40]])
for n_, x_, z_, t_ in (('liftA', -83.6, -57.4, 0), ('liftB', -64.8, -47.6, 9)): E_('lifted', x_, 11, z_, 0, id=n_, zone='market', size=[4.7, 4.2, 4.7], h=7.5, off=t_)
E_('neighbor', -66.6, 11, -36.4, 180, id='baker1', who='baker', r=22); say('h_baker', -60.6, 11, -56.6, 4)
say('h_net', -99.6, 17, 6, 6)
# the trolley lies where it came down (drawn by src/places/home/night.js)
hard(82.4, 84.2, 6.2, 7.1, 49.2, 50.6)
# ---- what was shaken out of the houses
for id_, x, y, z in (('n_base1', 70, 6.3, 68.6), ('n_base2', 80.4, 8.1, -20.6), ('n_base3', 77, 8., -63), ('n_base4', -88, 13.9, -71.4)): E_('lost', x, y, z, id=id_)
