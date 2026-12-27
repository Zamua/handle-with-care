"""The wide mountain round the way through Whistle Mountain: a meadow beside the start, a road and a street down to the lower town, a frozen lake, cabins in the woods, engine sheds behind the yard.
Run inside snow.py, before ground() is used. The way itself (drift, slide, village square, lift, run, yard, viaduct, cable, train, top) stays where it was.
Houses are shapes that are stored once (W.kind) and stand in many places"""
class Way:
    """a road over the snow: points (x, height, z), half as wide as it is"""
    def __init__(s, w, *p): s.w = w; s.P, s.s = even(through(p)); s.T = cKDTree(s.P[:, [0, 2]])
    def near(s, x, z): D, i = s.T.query(np.c_[np.ravel(x), np.ravel(z)]); return D.reshape(np.shape(x)), s.P[i, 1].reshape(np.shape(x))
YM, YT, YC, YL, YW, YB, YS = 104., 89.5, 82., 74., 83., 92., 30.       # meadow, long street, church square, lake, clearing, bell rock, sheds
VPADS = [(74, 110, 24, 18, YM), (-62, 121, 27, 8, YT), (-70, 152, 30, 11, YC), (-150, 176, 14, 12, YW), (-123, 128, 8, 7, YB), (-16, -172, 36, 22, YS)]
WAYS = [Way(8, (38, 106, 102), (45, 105, 104), (52, 104, 106)), Way(3.6, (54, YM, 122), (40, 103.4, 127), (22, 102.4, 126), (2, 100.6, 122), (-18, 98.4, 114), (-32, 96.6, 104), (-41, 96, 94), (-43, 96, 90)),
        Way(3.2, (-57.5, 96, 89), (-57.5, 95.2, 97), (-58, 92, 106), (-59, YT, 114)), Way(3., (-40, YT, 126), (-32, 87, 134), (-33, 84, 144), (-42, YC, 152)), Way(2.6, (-64, YT, 128), (-64, YC, 142)),
        Way(4., (-58, YC, 161), (-55, 79, 169), (-56, 75, 177), (-58, YL + .3, 183)), Way(3., (-98, YC, 154), (-108, 80, 163), (-114, 76.8, 176), (-111, YL + .3, 188)), Way(3., (-110, YL + .3, 208), (-126, 76.6, 206), (-142, 80.6, 196), (-149, YW, 186)),
        Way(3., (-150, YW, 166), (-147, 86.6, 152), (-136, 90.4, 138), (-126, YB, 131)), Way(3., (-117, YB, 126), (-101, 90.4, 122), (-87, YT, 121)), Way(4., (-38, YS, -125), (-43, YS, -134), (-43, YS, -146), (-41, YS, -154))]
LAKE = (-74., 206., 40., 24.)
def shore(x, z):
    """how far outside of the lake"""
    e = np.hypot((x - LAKE[0]) / LAKE[2], (z - LAKE[1]) / LAKE[3]); return (e - 1) * (LAKE[2] * LAKE[3]) / np.hypot((x - LAKE[0]) / (e + 1e-9) * LAKE[3] / LAKE[2], (z - LAKE[1]) / (e + 1e-9) * LAKE[2] / LAKE[3]).clip(LAKE[3] * .8, LAKE[2])
class Sledge(Run):
    """its banks sink into the ice at the end"""
    def top(s, x, z): D, l, a, y = s.near(x, z); a = np.abs(a); return D, l, y + np.minimum(np.maximum(a - s.w * .62, 0) ** 2 * .16, 3.2) * np.clip((s.len - 6 - l) / 22, 0, 1) * np.clip(l / 8, .15, 1)
S3 = Sledge('s3', [(56, YM, 126), (52, 102.6, 134), (40, 98, 146), (18, 92.6, 156), (-6, 87.6, 160), (-24, 82.6, 170), (-34, 78, 184), (-42, 74.6, 196), (-50, YL + .1, 202)], 5.)
GAPX = (-52., -34.)          # here the rim of the lake is open: it runs over the edge, and is frozen there
def land(x, z):
    """distance and height of everything new that one can walk on"""
    q, t = [], []
    for a, b, c, e, y in VPADS: q.append(np.hypot(np.maximum(np.abs(x - a) - c + 4, 0), np.maximum(np.abs(z - b) - e + 4, 0)) - 4); t.append(np.full(np.shape(x), y))
    for w in WAYS: D, y = w.near(x, z); q.append(D - w.w); t.append(y)
    d = shore(x, z); q.append(d - 5.5); t.append(np.full(np.shape(x), YL) + .3 * np.clip(d / 1.6, 0, 1)); return q, t
def massif(x, z, h):
    k = (z > 60) | (z < -100) & (x < 34)
    if not k.any(): return h
    h = h.copy(); h[k] = _massif(x[k], z[k], h[k]); return h
def _massif(x, z, h):
    """the shoulders of the mountain that carry it, and hills round the lake"""
    q, t = land(x, z); D, l, y = S3.top(x, z); q = np.maximum(np.stack(q + [D - S3.w * 1.35]), 0); t = np.stack(t + [y]); w = 1 / (q + 3.) ** 4; f = (w * t).sum(0) / w.sum(0); d = q.min(0); p = np.stack([x, 0 * x, z], -1); n, m = noise(p, .03), noise(p, .012)
    g = f - np.maximum(d - 9, 0) * (.62 + .22 * m) + n * 8 * np.clip((d - 3) / 20, 0, 1); s = shore(x, z); k = np.clip((s - 7) / 13, 0, 1); k = k * k * (3 - 2 * k); far = np.clip((s - 24) / 60, 0, 1); south = np.clip((z - 184) / 14, 0, 1) * np.clip(np.maximum(GAPX[0] - x, x - GAPX[1]) / 9, 0, 1)
    b = YL + (13 + 7 * n) * k - 110 * far ** 1.2; g = np.where((s < 90) & (south > 0), np.maximum(g, b * south + g * (1 - south)), g); return np.maximum(h, g)
def lakeice(P): return np.clip(-shore(P[:, 0], P[:, 2]) / 1.5, 0, 1)
