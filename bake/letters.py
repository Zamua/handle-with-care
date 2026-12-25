"""Real letters cut out of the sign font: text2(words, middle, height, surface, turn). Run after town.py (gear.py, wood_look.py)"""
from PIL import ImageFont
import shapely.ops as _so
_ft = ImageFont.truetype('/tmp/lilita.ttf', 200); _gl = {}
def glyph(ch):
    """a letter as a shape, one unit high"""
    if ch not in _gl:
        from PIL import Image, ImageDraw
        w = int(_ft.getlength(ch)) + 8; im = Image.new('L', (w, 240)); ImageDraw.Draw(im).text((4, 10), ch, 255, _ft); a = np.array(im) > 127; b = []
        for y in range(0, 240, 4):       # runs of points, joined and smoothed
            r_ = a[y]; d = np.flatnonzero(np.diff(np.r_[0, r_.astype(int), 0]))
            b += [_sg.box(u, 240 - y - 4.2, v, 240 - y + .2) for u, v in zip(d[::2], d[1::2])]
        g = _so.unary_union(b).simplify(3.2) if b else _sg.Polygon(); _gl[ch] = (_sh.affinity.scale(g, 1 / 145, 1 / 145, origin=(0, 0)) if b else g, _ft.getlength(ch) / 145)
    return _gl[ch]
import shapely.affinity
def text2(t, c, h, m, a=0, out=.02):
    L = [glyph(ch) for ch in t]; w = sum(q[1] for q in L) * h * 1.06; x = -w / 2; vs, ts = [], []
    for g, ad in L:
        for p in getattr(g, 'geoms', [g]):
            if p.is_empty: continue
            for q in _sh.constrained_delaunay_triangles(p).geoms: v = np.array(q.exterior.coords)[:3]; s = (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0]); k = len(vs); vs.extend((v if s > 0 else v[::-1]) * h + (x, -h * (.36 + 45 / 145))); ts.append([k, k + 1, k + 2])
        x += ad * h * 1.06
    if vs:
        vs = np.array(vs)
        with W.at(*c, a): W.mesh(np.c_[vs[:, 0], vs[:, 1], np.full(len(vs), out)], ts, vs, m, n=np.tile(V(0, 0, 1), (len(vs), 1)), solid=False)
