# The crane that shakes a house beside the first street, the steps up to its door, and Hob's lane made ready for the last fight. What moves (the crane's arm, the house, what is in it) is in bake/home_gear.py
# ---- the arm of level 1's crane and the container on it go: the new arm turns. Its mast grows by eight metres
clear(-97.9, -70., 26.4, 29., -8.7, -6.5); clear(-97.4, -95.4, 24.7, 27, -8.8, -6.4); clear(-76.6, -73.3, 20.7, 27, -10.8, -4.4, lambda p: p['v'][:, 1].min() > 20.8)
for sx in (-1, 1):
    for sz in (-1, 1): W.beam((-93.2 + sx * 1.1, 28, -7.6 + sz * 1.1), (-93.2 + sx * 1.1, 35.2, -7.6 + sz * 1.1), .28, .28, YL)
for k in range(3):
    for a, b in (((-1.1, -1.1), (1.1, -1.1)), ((1.1, -1.1), (1.1, 1.1)), ((1.1, 1.1), (-1.1, 1.1)), ((-1.1, 1.1), (-1.1, -1.1))): W.beam((-93.2 + a[0], 28 + k * 2.4, -7.6 + a[1]), (-93.2 + b[0], 30.4 + k * 2.4, -7.6 + b[1]), .14, .14, YL)
W.cyl((-93.2, 35.1, -7.6), 1.9, .5, CONC, 24)
# three lamps on it, one for each district: housings only, the glass is drawn (finale_make.js)
W.box((-94.6, 19.0, -7.6), (.3, 4.6, 1.5), M('paintwood', '#3f6f7f', 1.4), bevel=.06)
for k in range(3): W.lathe((-94.75, 19.9 + k * 1.4, -7.6), [(.62, 0), (.62, .34), (.52, .4), (.5, .1), (0, .1)], IRON, 22, R=rot(0, 0, 90)); W.light(-95.6, 19.9 + k * 1.4, -7.6, '#ffd890', .6, 6)
# ---- up over the wall of the street to the door: three steps and a gangplank with a rope
PLK = M('planks', '#b98a56', 1.4)
for i in range(3): W.box((-97.25 + i * .5, 17., 1.5), (.52, .42 + i * .42, 2.2), PLK, bevel=.03)
W.box((-95.1, 18.12, 1.5), (1.5, .14, 2.2), PLK, bevel=.03); W.beam((-94.9, 17.0, .7), (-95.6, 18.12, .7), .14, .14, PLK); W.beam((-94.9, 17.0, 2.3), (-95.6, 18.12, 2.3), .14, .14, PLK)
for z in (.36, 2.64): W.box((-95.7, 18.2, z), (.12, 1.1, .12), PLK, bevel=.02); W.box((-97.5, 17., z), (.12, 1.4, .12), PLK, bevel=.02); W.pipe([(-97.5, 18.3, z), (-96.6, 18.35, z), (-95.7, 19.2, z)], .03, M('plain', '#d8c9a4', 1), 6)
W.light(-96.2, 20.2, 1.5, '#ffd08a', 1.2, 8)
E_('craneHouse')
# ---- Hob's lane is swept clean for the last fight: benches, low walls and posts inside the ring are gone
def ring_(p): v = p['v']; lo, hi = v.min(0), v.max(0); x, z = np.clip(-80.4, lo[0], hi[0]) + 80.4, np.clip(27.3, lo[2], hi[2]) - 27.3; return math.hypot(x, z) < 14.2 and hi[1] > 8.1
print('swept', clear(-95.6, -82., 3.9, 17.6, 14., 25.2) + clear(-95.3, -60., 7.0, 13.4, 13.6, 40.45, ring_))      # and what was left of the stairs under the floor
# ---- the way of the van up the lane at the end, from the south to where it stops: pots, cones and what else stands about there
def near_(p):
    v = p['v'] if isinstance(p, dict) else p; lo, hi = v.min(0), v.max(0); return hi[1] > 8.12 and max(hi[0] - lo[0], hi[2] - lo[2]) < 4
print('off the road', sum(clear(x0, x1, 7.9, 12.5, z0, z1, near_) for x0, x1, z0, z1 in ((-70., -66.6, 40.4, 57.), (-76.5, -66., 34., 40.7), (-71.2, -66.6, 40.4, 41.6))))
# ---- Hob's lane: a neighbor at three corners of it, with a lamp to call them by
for i_, (w_, x, z, a) in enumerate((('oakley', -91.7, 17.3, 48), ('baker', -69.2, 17.6, -48), ('finch', -69.4, 38., -132))): E_('neighbor', x, 8, z, a, id=w_ + '_yard', who=w_, r=30, need='net')
# ---- Hob's own house is one piece: at the very end it goes up. Everything of it that is seen is in the group own:hobhome, the small things too, and there is bare ground under it
HLO, HHI = np.array([-89.4, 7.9, 40.9]), np.array([-72.6, 19., 50.4]); mine_ = lambda lo, hi: (lo >= HLO).all() and (hi <= HHI).all(); n_ = 0
for k_, q_ in W.kinds.items():
    for a_ in [a for a in q_['at'] if mine_(a[1], a[1])]:
        Q_, o_, T_ = a_; inv_ = np.linalg.inv(Q_).T
        for p_ in q_['L'][0]: m_ = p_['n'] @ inv_.T; W.P.append(dict(p_, v=p_['v'] @ Q_.T + o_, n=m_ / (np.linalg.norm(m_, axis=1, keepdims=True) + 1e-9), tint=p_['tint'] * T_, group='own:hobhome', solid=False, show=True))
    q_['at'] = [a for a in q_['at'] if not mine_(a[1], a[1])]
for p_ in W.P:
    if p_['show'] and mine_(p_['v'].min(0), p_['v'].max(0)) and np.ptp(p_['v'][:, 1]) + p_['v'][:, 1].min() > 7.99: p_['group'] = 'own:hobhome'; n_ += len(p_['t'])
W.slab([(-88.6, 49.6), (-73.4, 49.6), (-73.4, 41.6), (-88.6, 41.6)], 7.4, 7.955, M('rock', '#8f7f68', 3.), solid=False); print("Hob's house", n_, 'triangles')
