# How far it is to whatever stands in the water, for the foam round it. Read out of a finished place (public/<id>.bin), so it takes seconds and needs no new light.
#   python3 bake/shore.py quay|wood|home|dawn ...      also run by itself at the end of a bake
# public/<id>_sea.png: r how deep the sea is (height of the ground, -7 to 1), g how far to the next wall, post or beach at the waterline (0 to 6 m)
import json, re, struct, sys, os
import numpy as np
from PIL import Image
N, REACH, BOX = 1024, 6., dict(quay=(-210, -175, 130, 130), home=(-210, -175, 130, 130), dawn=(-210, -175, 130, 130), wood=(-130, -190, 290, 170), rust=(-230, -140, 230, 840))

def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[:4])[0]; J = json.loads(b[4:4 + n]); o = 4 + n
    def arr(t, q):
        at, ln, *s = q; w = np.dtype(t).itemsize
        if not s: return np.frombuffer(b, t, ln, o + at)
        s = s[0]; d = np.zeros(ln, np.uint32); raw = np.frombuffer(b, np.uint8, ln * w, o + at)
        for j in range(w): d |= raw[j * ln:(j + 1) * ln].astype(np.uint32) << np.uint32(8 * j)
        v = (d >> 1).astype(np.int64) ^ -(d & 1).astype(np.int64); v = np.cumsum(v.reshape(s, -1), 1); return v.T.reshape(-1).astype(np.int64) & ((1 << 8 * w) - 1)
    return J, arr

HARD = re.compile(r'f_pile|f_rock|stump|trunk|barrel|gatepost|decklet')
def section(T, y, L):
    h = T[:, :, 1] - y; on_ = (h.min(1) < 0) & (h.max(1) >= 0); T, h = T[on_], h[on_]; E = []
    for a, b in ((0, 1), (1, 2), (2, 0)):
        on = (h[:, a] < 0) != (h[:, b] < 0); k = h[:, a] / np.where(on, h[:, a] - h[:, b], 1); E.append(np.where(on[:, None], T[:, a] + (T[:, b] - T[:, a]) * k[:, None], np.nan)[:, [0, 2]])
    E = np.stack(E, 1); keep = ~np.isnan(E[:, :, 0])
    if len(E): L.append(E[keep].reshape(-1, 2, 2))
# the lines in which a place cuts the water at height y
def cut(J, arr, y=.03):
    L = []
    for c in J['chunks']:
        if c.get('small') or c['leaf'] == 2 or not c['lo'][1] < y < c['hi'][1]: continue
        P = arr('<u2', c['p']).reshape(-1, 4)[:, :3] / 65535 * c['e'] + np.array(c['lo']); T = P[arr('<u4' if c['big'] else '<u2', c['i']).reshape(-1, 3).astype(np.int64)]; section(T, y, L)
    # things that stand about by the hundred: posts, rocks, big trees
    for k in J.get('kinds', []):
        c = k['lods'][0]; M = arr('<f4', k['m']).reshape(-1, 3, 4)
        if not HARD.match(k['name']): continue
        P = arr('<u2', c['p']).reshape(-1, 4)[:, :3] / 65535 * c['e'] + np.array(c['lo']); I = arr('<u4' if c['big'] else '<u2', c['i']).reshape(-1, 3).astype(np.int64)
        for m in M: section((P @ m[:, :3].T + m[:, 3])[I], y, L)
    return np.concatenate(L) if L else np.zeros((0, 2, 2))

def shore(name):
    from scipy.ndimage import distance_transform_edt as edt
    f = f'public/{name}_sea.png'; x0, z0, x1, z1 = BOX[name]; deep = Image.open(f).convert('RGB').getchannel(0).resize((N, N), Image.BICUBIC); L = cut(*read(f'public/{name}.bin')); M = N * 2; on = np.ones((M, M), bool)
    d = L[:, 1] - L[:, 0]; n = np.ceil(np.hypot(*d.T) / .06).astype(int) + 1; i = np.repeat(np.arange(len(L)), n); k = (np.arange(len(i)) - np.repeat(np.cumsum(n) - n, n)) / np.maximum(np.repeat(n, n) - 1, 1); p = L[i, 0] + d[i] * k[:, None]
    # the same place in the picture as the shader looks for it: 0 to 1 over the box
    u = ((p[:, 0] - x0) / (x1 - x0) * M).astype(int); w = ((p[:, 1] - z0) / (z1 - z0) * M).astype(int); ok = (u >= 0) & (u < M) & (w >= 0) & (w < M); on[w[ok], u[ok]] = False
    far = edt(on, sampling=((z1 - z0) / M, (x1 - x0) / M)).reshape(N, 2, N, 2).mean((1, 3)); g = Image.fromarray(np.clip(far / REACH * 255, 0, 255).astype(np.uint8)); Image.merge('RGB', (deep, g, Image.new('L', (N, N)))).save(f); print(f, len(L), 'lines in the water,', os.path.getsize(f) // 1024, 'KB', flush=True)

if __name__ == '__main__':
    for n in sys.argv[1:]: shore(n)
