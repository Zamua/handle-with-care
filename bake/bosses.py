"""The big ones. Sculpted at a fifth of their size, so that bolts, chips and rust come out right, then enlarged. The shapes and the way back to full size, for thief.py, van.py and acre.py"""
import sys; from surfkit import *; import foes2; from foes2 import *; from hob2 import leather, grain, grime, scratch, metal, folds
K = .2; m_ = lambda *p: V(*p) * K
bx = lambda c, h, r=.05, rot=None: box(m_(*c), m_(*h), r * K, rot); el = lambda c, r, rot=None: ell(m_(*c), m_(*r) if np.ndim(r) else r * K, rot); cp = lambda a, b, r, r2=None: cap(m_(*a), m_(*b), r * K, (r2 or r) * K); cy = lambda a, b, r, r2=None, e=.03: cyl(m_(*a), m_(*b), r * K, (r2 or r) * K, e * K); to = lambda c, a, R, r, f=1.: torus(m_(*c), a, R * K, r * K, f); tb = lambda pts, r, bone, k=.01, n=8: tube([m_(*p) for p in pts], r * K, bone, k * K, n)
def beam(a, b, w, h, r=.04, taper=1., up=(0, 1, 0)):
    """a box girder from a to b"""
    a, b = m_(*a), m_(*b); L = np.linalg.norm(b - a); d = (b - a) / L; x = np.cross(V(*up), d); x /= np.linalg.norm(x); y = np.cross(d, x); w, h, r = w * K, h * K, r * K
    def f(P): q = P - a; t = q @ d; k = 1 - (1 - taper) * np.clip(t / L, 0, 1); e = np.stack([np.abs(q @ x) - w * k + r, np.abs(q @ y) - h * k + r, np.abs(t - L / 2) - L / 2 + r], -1); return np.linalg.norm(np.maximum(e, 0), axis=-1) + np.minimum(e.max(-1), 0) - r
    s = w + h; return f, np.minimum(a, b) - s, np.maximum(a, b) + s
nut = lambda c, ax_, r=.09, h=.05, bone=None: S(ngon(m_(*c), ax_, r * K, h * K), None, bone, .0003)
def enlarged(name, k, names, out='out'):
    f = f'{out}/{name}.npz'; z = dict(np.load(f)); B = json.loads(str(z['bones'])); z['v'] = z['v'] * k
    for b in B: b[0] = names.get(b[0], b[0]); b[2:] = [round(float(x) * k, 4) for x in b[2:]]
    z['bones'] = json.dumps(B); np.savez(f, **z)
