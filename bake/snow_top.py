# ---- the station at the top and the turntable. Part of snow.py
Y = 150.; TR_, WR = 13., 20.
E_('check', 0, Y + .7, 33, 180, id='top', r=4); E_('vendor', -6.4, Y + .7, 33.6, 160, id='top'); E_('npc', 5, Y + .7, 33, 210, id='master2'); E_('say', 0, Y + .7, 31, id='s_top', r=3); E_('zone', 0, Y, 0, id='top', size=[15.5, 14, 15.5], round=1, boss='plough', music='boss')
W.tag = 3; W.box((0, Y - 1, 33), (22, 1.7, 9), STONEW, top=WOODD, bevel=.08); W.tag = None; steps(0, Y, 26.4, 0, 6, .7, 4, .5, STONEW); chalet(0, Y + .7, 40.4, 180, 13, 6, 4., '#d9a877', seed=9, sign='WHISTLE MOUNTAIN')
crates(8.4, Y + .7, 30.6, 0, (2, 2), 'aaas'); crates(-9, Y + .7, 31, 20, (2, 1), 'was'); lamp(-3.6, Y + .7, 29.6, 180); lamp(3.6, Y + .7, 29.6, 180)
fence([(-3.4, 28), (-11, 28.6), (-11, 37)], Y); fence([(3.4, 28), (11, 28.6), (11, 37)], Y)
# the floor: solid as it stands, seen as a disc that turns
with W.set(show=False): W.tag = 3; W.lathe((0, Y - .8, 0), [(24, 0), (24, .83), (0, .83)], CONC, 40, smooth=False); W.tag = None
W.lathe((0, Y - .4, 0), [(TR_ + .1, .0), (TR_ + .1, .44), (TR_ + .9, .46), (TR_ + 1., .3)], STONEW, 60, solid=False)
W.group = 'own:disc'
with W.set(solid=False):
    W.lathe((0, Y, 0), [(TR_, -.3), (TR_, .05), (TR_ - .5, .06), (TR_ - .5, .035), (0, .036)], WOODD, 60, smooth=False); [W.box((s * 1.45, Y + .02, 0), (.18, .16, TR_ * 2 - .4), RAILM, bevel=.02) for s in (-1, 1)]; [W.box((0, Y + .02, z), (4., .06, .4), SLEEP, bevel=0) for z in np.arange(-TR_ + .8, TR_ - .4, 1.2)]
    [W.box((sx * 2.6, Y + .03, 0), (.14, .05, TR_ * 1.9), YEL, bevel=0) for sx in (-1, 1)]; W.lathe((0, Y, 0), [(1.1, .04), (1.05, .10), (0, .11)], BRASS, 24)
W.group = 'main'
q = np.random.RandomState(4)
def ridge(a0, a1, na=150):
    """the wall of snow all round, pushed up by a plough: one long bank with a soft crest, and a way in"""
    a = np.radians(np.linspace(a0, a1, na)); k = np.minimum(1, np.minimum(np.linspace(a0, a1, na) - a0, a1 - np.linspace(a0, a1, na)) / 7.) ** .6; c = np.stack([np.sin(a) * 6.2, a * 0 + 3, np.cos(a) * 6.2], 1); h = (2.5 + 1.5 * noise(c, .55) + .7 * noise(c + 9, 1.5)) * (.35 + .65 * k); f = 1.1 * noise(c + 21, .9) - .4
    pr = [(0, -.3), (.05, .28), (.25, .62), (.75, .90), (1.35, 1.), (2.1, .93), (3.2, .62), (4.6, .22), (6.4, -.25)]; L = np.stack([np.stack([np.sin(a) * (WR + .15 + x + f * min(1, x) * .8), Y + y * h + .25 * noise(c * 1.7 + x * 3, 1.3) * (0 < y), np.cos(a) * (WR + .15 + x + f * min(1, x) * .8)], 1) for x, y in pr], 1)
    da, dp = np.gradient(L, axis=0), np.gradient(L, axis=1); N = np.cross(da, dp); N *= np.sign(N[:, 4, 1:2])[:, None]; N /= np.linalg.norm(N, axis=2, keepdims=True); m = len(pr); I, J = [v.ravel() for v in np.meshgrid(np.arange(na - 1), np.arange(m - 1), indexing='ij')]; o = I * m + J
    T_ = np.r_[np.c_[o, o + m, o + m + 1], np.c_[o, o + m + 1, o + 1]]; P = L.reshape(-1, 3); q_ = P[T_[4]]; f_ = np.cross(P[T_[:, 1]] - P[T_[:, 0]], P[T_[:, 2]] - P[T_[:, 0]]); T_ = T_ if (f_ * N.reshape(-1, 3)[T_[:, 0]]).sum() > 0 else T_[:, ::-1]
    W.mesh(P, T_, np.c_[np.repeat(a * WR, m), np.tile(np.linspace(0, 8, m), na)], SNOW, n=N.reshape(-1, 3), solid=False)
ridge(10.5, 169, 132); ridge(189, 349.5, 134); climb()       # between the two is the gate for the engine
with W.set(show=False): W.lathe((0, Y, 0), [(WR, 0), (WR, 5)], CONC, 60, 10, 350); W.lathe((0, Y, 0), [(WR, 5), (WR, 0)], CONC, 60, 10, 350) if False else None
for t in (40, 130, 220, 310): a_ = math.radians(t); W.blob((sin(a_) * 15.6, Y - .1, cos(a_) * 15.6), (1.7, 1.25, 1.7), SNOWP, t, .15, 1.4, 14); crates(sin(a_ + .3) * 16.6, Y, cos(a_ + .3) * 16.6, t, (2, 1), 'saa')
