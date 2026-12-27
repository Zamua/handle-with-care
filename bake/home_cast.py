"""Who comes back for the last fight: the engine, the station master and Mrs Ambrose, taken out of snow_models.bin as they are. python3 bake/home_cast.py -> public/home_cast.bin"""
import json, struct
WHO = ('plough', 'penguin', 'ambrose'); b = open('public/snow_models.bin', 'rb').read(); n = struct.unpack('<I', b[:4])[0]; J = json.loads(b[4:4 + n]); at = 4 + n; out, B = {}, bytearray()
SIZE = {'p': 2, 'nn': 1, 'uv': 2, 'm': 1, 'bi': 1, 'bw': 1, 'i': 2, 'c': 1}
def take(a, w):
    """a: [where, how many, packed bytes, stride]"""
    k = a[2] if len(a) > 2 and a[2] else a[1] * w; o = len(B); B.extend(b[at + a[0]:at + a[0] + k]); B.extend(bytes(-len(B) % 4)); return [o, *a[1:]]
for w in WHO:
    m = dict(J[w])
    for k, s in SIZE.items():
        if isinstance(m.get(k), list): m[k] = take(m[k], s)
    m['lod'] = [take(q, 2) for q in m.get('lod', [])]
    if isinstance(m.get('tex'), dict): m['tex'] = {k: take([o, l], 1) for k, (o, l) in m['tex'].items()}
    out[w] = m
h = json.dumps(out).encode(); h += b' ' * (-len(h) % 4); open('public/home_cast.bin', 'wb').write(struct.pack('<I', len(h)) + h + B); print('home_cast.bin', len(B) >> 10, 'KB')
