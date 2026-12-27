"""Puts models from one packed file into another in place of the old ones, without the rest of out/ at hand: python3 bake/swap.py public/people.bin new.bin"""
import json, struct, sys
def load(p): b = open(p, 'rb').read(); n = struct.unpack('<I', b[:4])[0]; return json.loads(b[4:4 + n]), b[4 + n:]
def bytes_of(e, k): return e[2] if len(e) == 4 else e[1] * (1 if k == 'tex' else {'p': 2, 'uv': 2, 'i': 2}.get(k, 1))
def main(old, new):
    A, B = load(old), load(new); J, out = {}, bytearray()
    def move(e, k, src):
        while len(out) % 4: out.append(0)
        o = len(out); out.extend(src[e[0]:e[0] + bytes_of(e, k)]); return [o, *e[1:]]
    for name in list(A[0]) + [n for n in B[0] if n not in A[0]]:
        m, src = (B[0][name], B[1]) if name in B[0] else (A[0][name], A[1]); q = dict(m)
        for k in ('p', 'nn', 'uv', 'm', 'c', 'bi', 'bw', 'i'):
            if isinstance(q.get(k), list): q[k] = move(q[k], k, src)
        if 'lod' in q: q['lod'] = [move(e, 'i', src) for e in q['lod']]
        if isinstance(q.get('tex'), dict): q['tex'] = {k: move(e, 'tex', src) for k, e in q['tex'].items()}
        J[name] = q
    h = json.dumps(J, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(old, 'wb').write(struct.pack('<I', len(h)) + h + bytes(out)); print(old, round((len(out) + len(h)) / 1e6, 2), 'MB, new:', *B[0])
if __name__ == '__main__': main(*sys.argv[1:3])
