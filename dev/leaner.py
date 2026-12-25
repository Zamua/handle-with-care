"""python3 dev/leaner.py in.bin out.bin: a world file made before `coarse` in worldkit.py, with the same rounding (worldkit.write does it by itself now)"""
import os, sys, json, struct, gzip, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../bake')
from worldkit import coarse, thin
def thick(b, n, s, u):
    """thin undone"""
    w = np.dtype(u).itemsize; d = np.frombuffer(b, np.uint8).reshape(w, -1).T.copy().reshape(-1).view(u).reshape(s, -1); d = (d >> np.array(1, u)) ^ (np.zeros_like(d) - (d & np.array(1, u))); return np.cumsum(d, 1, dtype=u).T.copy()
def lean(src, dst):
    b = bytearray(open(src, 'rb').read()); was = len(gzip.compress(bytes(b), 9)); n = struct.unpack('<I', b[:4])[0]; J = json.loads(bytes(b[4:4 + n])); o = 4 + n
    for c in J.get('chunks', []) + [l for k in J.get('kinds', []) for l in k['lods']]:
        for k, u in (('p', np.uint16), ('nn', np.uint8), ('g', np.uint8)):
            at, m, s = c[k]; e = o + at + m * np.dtype(u).itemsize; a = thick(bytes(b[o + at:e]), m, s, u); assert thin(a, s) == bytes(b[o + at:e]); b[o + at:e] = thin(coarse(a, k, c['e']), s)
    print(src, was, '->', len(gzip.compress(bytes(b), 9))); open(dst, 'wb').write(b)
if __name__ == '__main__': lean(*sys.argv[1:3])
