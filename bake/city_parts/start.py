# the opening: the garden on the roof, Dot at the foot of the lift, the cake shop with the wheel in front of it. What happens: src/places/city/start.js
def start_():
    P = Y + .16; T = Y + 62; E_('check', 8, T, -34, 104, id='roof', r=5); E_('start', 8, T, -34, 104); E_('say', 16, T, -25, id='c6_down', r=9)
    E_('npc', 23.2, P, -17.5, -168, id='dot'); E_('goal', 23.2, P, -17.5, id='dot'); E_('board', 24.0, P + .04, -14.6, 150); E_('check', 18.5, P, -15.2, 83, id='dot', r=7)
    E_('vendor', 21.4, P, -44.5, 90, id='c6a'); E_('vendor', 58.8, P, 131, -90, id='c6b')
    E_('cakes', 79.6, P, 124.6, 180, crumb=[76.4, P, 125.9, 200], land=[66.4, P, 124.6], roof=[79.6, 25.76, 131.6]); E_('goal', 79.6, P, 124.6, id='wheel'); E_('check', 73, P, 119.5, 0, id='cake', r=5)
AFTER.append(start_)
# lawns with palms between the last streets and the walk along the sea, in the west, the north and the east. The south has its beach (people.py)
def lawns_():
    I = 363.9; GR = M('grass', '#eaf2c8', 3.4); q = np.random.RandomState(61); xs = [(c - w / 2, c + w / 2) for c, w in AX]; zs = [(c - w / 2, c + w / 2) for c, w in AZ]; gaps = lambda L: [(a, b) for a, b in zip([-I] + [t[1] for t in L], [t[0] for t in L] + [I]) if b - a > 1]; canal = lambda a, b: a < CZ < b and b - a > 2 * CW
    def bed(x0, x1, z0, z1):
        W.slab([(x1, z1), (x1, z0), (x0, z0), (x0, z1)], Y - .2, Y + .14, GR, side=KERB); w, d = x1 - x0, z1 - z0
        for k in range(max(1, int(w * d / 620))): px, pz = q.uniform(x0 + 2.5, x1 - 2.5), q.uniform(z0 + 2.5, z1 - 2.5); palm2(px, Y + .1, pz, q.uniform(8, 12), .07, k + int(px)) if k % 2 else W.put('bush' if k % 4 else 'bushB', px, Y + .1, pz, k * 70, q.uniform(1., 1.6))
    for a, b in gaps(xs): bed(a, b, -I, zs[0][0])
    for a, b in gaps(zs)[1:-1]: bed(-I, xs[0][0], a, b); bed(xs[-1][1], I, a, b)
AFTER.append(lawns_)
# twelve lost things, all of them up where one has to climb, ride a lift or find the stairs
for i_, p_ in dict(c6_glove=(-281.8, 30.6, -284.4), c6_kite=(-2.1, 27, -278), c6_spoon=(304.4, 19.8, -278), c6_phone=(272.4, 19.8, -171.4), c6_duck=(-228.4, 25.76, -66.6), c6_ticket=(-172.6, 23.4, 41.8), c6_wig=(272.2, 32.96, 64.5), c6_ball=(-228.4, 23.4, 151), c6_medal=(93.5, 22.16, 173.3), c6_plant=(-100, Y + 78, -72), c6_lunch=(68, Y + 98, -158), c6_key=(-14, Y + 62, -44)).items(): AFTER.append(lambda i_=i_, p_=p_: E_('lost', p_[0], p_[1] + .6, p_[2], id=i_))
