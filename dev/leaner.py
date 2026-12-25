"""python3 dev/leaner.py in.bin out.bin: the baked light of a world file in 64 steps instead of 256 (worldkit.write does it by itself now)"""
import sys, json, struct, gzip, numpy as np
fold = lambda d: ((d << 1) ^ (np.zeros_like(d) - (d >> 7))).astype(np.uint8)
def lean(src, dst):
    b = bytearray(open(src, 'rb').read()); n = struct.unpack('<I', b[:4])[0]; J = json.loads(bytes(b[4:4 + n])); o = 4 + n
    for c in J.get('chunks', []) + [l for k in J.get('kinds', []) for l in k['lods']]:
        at, m, w = c['g']; a = np.frombuffer(bytes(b[o + at:o + at + m]), np.uint8).reshape(w, -1); a = np.cumsum((a >> 1) ^ (np.zeros_like(a) - (a & 1)), 1, dtype=np.uint8); a = np.minimum((a.astype(int) + 2) // 4 * 4, 255).astype(np.uint8); b[o + at:o + at + m] = fold(np.diff(a, axis=1, prepend=np.zeros((w, 1), np.uint8))).tobytes()
    print(src, len(gzip.compress(open(src, 'rb').read(), 9)), '->', len(gzip.compress(bytes(b), 9))); open(dst, 'wb').write(b)
if __name__ == '__main__': lean(*sys.argv[1:3])
