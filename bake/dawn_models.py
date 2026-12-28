"""Bodies of level nine for others. Three of level nine for the last level, byte for byte, so that it need not load all of that level's figures. python3 bake/dawn_models.py: public/ship_models.bin (bake/ship_models.py) -> public/dawn_models.bin, and public/derek.bin: Derek alone, for every level, because he sits on Mr Stowe's shell"""
import json, struct
FILES = dict(dawn_models=['derek', 'crab', 'potside'], derek=['derek']); SIZE = dict(p=2, nn=1, c=1, m=1, bi=1, bw=1, uv=2, i=2)
raw = open('public/ship_models.bin', 'rb').read(); n = struct.unpack('<I', raw[:4])[0]; src, base = json.loads(raw[4:4 + n]), raw[4 + n:]
def move(x, size):
    at, ln, *r = x; nb = r[0] if r and r[0] else ln * size
    while len(B) % 4: B.append(0)
    o = len(B); B.extend(base[at:at + nb]); return [o, ln, *r]
for file, names in FILES.items():
    J, B = {}, bytearray()
    for m in names:
        M = J[m] = dict(src[m])
        for k, s in SIZE.items():
            if M.get(k): M[k] = move(M[k], s)
        if M.get('lod'): M['lod'] = [move(q, 2) for q in M['lod']]
        if isinstance(M.get('tex'), dict): M['tex'] = {k: move(q, 1) for k, q in M['tex'].items()}
    h = json.dumps(J, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(f'public/{file}.bin', 'wb').write(struct.pack('<I', len(h)) + h + bytes(B)); print(file + '.bin', round((len(h) + len(B)) / 1e6, 2), 'MB', names)
