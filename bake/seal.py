"""Nothing is drawn from behind, so a floor without an underside is a hole for whoever stands below it. seal() looks at every face from where people and cameras can be:
faces marked maybe (undersides the kit adds by itself) stay only if somebody can see them, and what is seen from behind gets a back of its own. What nobody can see costs nothing."""
import json, math, os
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
FLAT = (12, 27, 29); STAIN = 28; WHOLE = 600        # drawn from both sides; lies on something else; up to so many triangles a shape is closed as a whole
def _scene(tri):
    from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
    s = rs.EmbreeScene(); return s, TriangleMesh(s, tri.astype(np.float32))
def _cast(S, o, d, far=1., what=1, step=400000):
    """what: 1 all about the hit, 2 only whether there is one within far"""
    if not len(o): return dict(tfar=np.zeros(0), primID=np.zeros(0, int)) if what == 1 else np.zeros(0, bool)
    R = []
    for a in range(0, len(o), step): q = o[a:a + step].astype(np.float32); R.append(S[0].run(q, d[a:a + step].astype(np.float32), np.full(len(q), far, np.float32), output=1))
    if what == 1: return {k: np.concatenate([r[k] for r in R]) for k in ('tfar', 'primID')}
    return np.concatenate([r['primID'] >= 0 for r in R])
def _ball(n, lo=-1., hi=1.): y = lo + (np.arange(n) + .5) / n * (hi - lo); r = np.sqrt(1 - y * y); a = np.arange(n) * 2.39996; return np.c_[r * np.cos(a), y, r * np.sin(a)]
class Lump:
    """pieces as one heap of triangles"""
    def __init__(s, P):
        s.P = P; n = np.array([len(p['t']) for p in P]); s.C = np.concatenate([p['v'][p['t']] for p in P]); s.of = np.repeat(np.arange(len(P)), n); s.at = np.concatenate([np.arange(k) for k in n]); g = np.cross(s.C[:, 1] - s.C[:, 0], s.C[:, 2] - s.C[:, 0]); l = np.linalg.norm(g, axis=1); s.area = l / 2; s.N = g / (l[:, None] + 1e-12)
        L = np.array([p['layer'] for p in P]); s.flat = np.isin(L, FLAT)[s.of]; s.maybe = np.array([bool(p.get('maybe')) for p in P])[s.of]; s.hard = np.nonzero(~s.flat & (s.area > 1e-7))[0]; s.S = _scene(s.C[s.hard])
        # shapes: triangles of one piece that share corners
        K = np.round(s.C.reshape(-1, 3) * 500).astype(np.int64); K = np.c_[np.repeat(s.of, 3), K]; _, s.vid = np.unique(K, axis=0, return_inverse=True); s.vid = s.vid.ravel().reshape(-1, 3); m = s.vid.max() + 1; e = np.r_[s.vid[:, [0, 1]], s.vid[:, [1, 2]]]; _, lab = connected_components(coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(m, m)), directed=False); s.comp = lab[s.vid[:, 0]]; s.size = np.bincount(s.comp)
    def dots(s, ix, most=24):
        """spots on triangles: which one, where"""
        k = np.clip(np.ceil(s.area[ix] / 1.5), 1, most).astype(int); t = np.repeat(ix, k); j = np.concatenate([np.arange(q) for q in k]) if len(k) else np.zeros(0); a, b = (j * .754877666 + .33) % 1, (j * .569840291 + .33) % 1; f = a + b > 1; a, b = np.where(f, 1 - a, a), np.where(f, 1 - b, b); C = s.C[t]; return t, C[:, 0] + (C[:, 1] - C[:, 0]) * a[:, None] + (C[:, 2] - C[:, 0]) * b[:, None]
    def seen(s, ix, eyes, side, K=32, told=None):
        """which of the triangles ix are seen from their front (1) or their back (-1). eyes: spots, each dot asks some near and some further ones"""
        out = np.zeros(len(s.C), bool)
        if not len(ix) or not len(eyes): return out
        reach = np.minimum(160, 6 + 60 * np.sqrt(np.bincount(s.comp, s.area, len(s.size))[s.comp])); t, X = s.dots(ix); X = X + s.N[t] * (side * .006); q = np.random.RandomState(3).permutation(len(eyes)); few = [(cKDTree(e), e, min(k, len(e))) for e, k in ((eyes, K // 4), (eyes[q[:max(K, len(q) // 7)]], K // 4), (eyes[q[:max(K, len(q) // 50)]], K // 2), *([(told, 6)] if told is not None else []))]
        for a in range(0, len(t), 60000):
            x, u = X[a:a + 60000], t[a:a + 60000]; E = np.concatenate([e[np.atleast_2d(t_.query(x, k=k, workers=-1)[1].T).T] for t_, e, k in few], 1); d = E - x[:, None]; r = np.linalg.norm(d, axis=2); ok = ((d * s.N[u][:, None]).sum(2) * side > np.maximum(.03 * r, .04)) & (r < reach[u][:, None]); i, j = np.nonzero(ok); hit = _cast(s.S, x[i], d[i, j] * .998, what=2); i, j = i[~hit], j[~hit]
            if side < 0 and len(i):        # right behind it something looks this way: a thin thing, nobody misses its back
                b = -d[i, j] / r[i, j][:, None]; h = _cast(s.S, x[i] + b * .016 / np.maximum((b * s.N[u[i]]).sum(1), .1)[:, None], b * .3); f = s.hard[np.maximum(h['primID'], 0)]; i = i[~((h['primID'] >= 0) & ((s.N[f] * b).sum(1) < 0))]
            out[u[i]] = True
        return out
    def doubled(s, ix, there, w=-1):
        """of the triangles ix: whose back is there already, since another face lies in the same plane, or up to 3 cm before it, and looks that way (all of it, some of it). Two of them would flicker. w=1: whose front is there already"""
        full, some = np.zeros(len(s.C), bool), np.zeros(len(s.C), bool)
        if not len(ix): return full, some
        half = s.N @ np.array([.531, .623, .574]) > 0; t, X = s.dots(ix, 60)
        for h in (False, True):
            o = np.nonzero(((half == h) == (w > 0)) & there & (s.area > 1e-7) & ~s.flat)[0]; k = half[t] == h
            if not len(o) or not k.any(): continue
            u, x = t[k], X[k]; r = _cast(_scene(s.C[o]), x + s.N[u] * .004 * (1 if w < 0 else -1), s.N[u] * (-.034 if w < 0 else .008)); hit = (r['primID'] >= 0) & ((s.N[o[np.maximum(r['primID'], 0)]] * s.N[u]).sum(1) * w > .99); n = np.bincount(u, minlength=len(s.C)); c = np.bincount(u, hit, len(s.C)); full |= (n > 0) & (c >= .97 * n); some |= (c > 0) & (c < .97 * n)
        return full, some
    def free(s, eyes):
        """eyes that are not inside of something: from in there one mostly sees backs"""
        if not len(eyes): return eyes
        D = _ball(48); h = _cast(s.S, np.repeat(eyes, 48, 0), np.tile(D, (len(eyes), 1)) * 400.); hit = h['primID'] >= 0; f = s.hard[np.maximum(h['primID'], 0)]; back = hit & ((s.N[f] * np.tile(D, (len(eyes), 1))).sum(1) > 0); return eyes[back.reshape(-1, 48).sum(1) <= .45 * np.maximum(hit.reshape(-1, 48).sum(1), 12)]
def eyes_of(L, W, near, most=16000, reach=1e9):
    """where people stand and where the camera behind them hangs"""
    sol = [p for p in W.P if p['solid']]
    if not sol: return np.zeros((0, 3))
    C = np.concatenate([p['v'][p['t']] for p in sol]); g = np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0]); l = np.linalg.norm(g, axis=1) + 1e-12; up = np.abs(g[:, 1] / l) > .7; S = _scene(C); C, A = C[up], l[up] / 2; q = np.random.RandomState(11); n = np.minimum(np.ceil(A / 1.6), 4000).astype(int); t = np.repeat(np.arange(len(C)), n); a, b = q.uniform(size=(2, len(t))); f = a + b > 1; a, b = np.where(f, 1 - a, a), np.where(f, 1 - b, b); X = C[t, 0] + (C[t, 1] - C[t, 0]) * a[:, None] + (C[t, 2] - C[t, 0]) * b[:, None]
    if near is not None: X = X[np.asarray(near(X)) < reach]
    _, i = np.unique(np.floor(X / 1.4).astype(int), axis=0, return_index=True); X = X[i]; X = X[~_cast(S, X + [0, .08, 0], np.tile([0, 1.75, 0], (len(X), 1)), what=2)]
    X = X[q.permutation(len(X))]
    if len(X) > most: g = 1.4 * (len(X) / most) ** .5; _, i = np.unique(np.floor(X / [g, 2., g]).astype(int), axis=0, return_index=True); X = X[i]      # further apart, but everywhere
    # where something lies for him he does stand, whatever is seen from there
    sure = np.array([e['p'] for e in W.ents if e['k'] in ('crate', 'say', 'lost', 'check', 'vendor', 'shop', 'folk', 'pad') and len(e.get('p', ())) == 3], float).reshape(-1, 3); sure = np.concatenate([sure + d for d in ([0, 1.5, 0], [1.3, 1.5, 0], [-1.3, 1.5, 0], [0, 1.5, 1.3], [0, 1.5, -1.3])])
    H = X + [0, 1.5, 0]; E = [H]; w = q.uniform(0, 2 * np.pi, len(H))
    for k, (up_, far) in enumerate(((.38, 5.4), (.38, 5.4), (.05, 4.), (2.2, 9.))): a = w + k * 2.1; d = np.c_[np.sin(a), np.full(len(a), up_), np.cos(a)]; d /= np.linalg.norm(d, axis=1, keepdims=True); h = _cast(S, H, d * far); r = np.where(h['primID'] >= 0, np.minimum(h['tfar'], 1) * far, far) - .4; E.append((H + d * r[:, None])[r > 1.])
    return np.r_[L.free(np.concatenate(E)), sure]
def backs(L, front, back, name=''):
    """the pieces with what is needed: maybe faces nobody sees go, what is seen from behind is turned or doubled"""
    big = L.size[L.comp] > 60; whole = lambda m: np.where(big, m, np.bincount(L.comp, m & ~big, len(L.size))[L.comp] > 0)
    keep = whole(front) | ~L.maybe; mass = np.bincount(L.comp, L.area * back, len(L.size))[L.comp]; back = back & (mass > .1) & ~L.flat & ~L.maybe
    full = np.bincount(L.comp, L.area, len(L.size)); part = np.bincount(L.comp, L.area * back, len(L.size)); back = back | ((part > .3 * full) & (L.size <= WHOLE))[L.comp] & ~L.flat & ~L.maybe
    for _ in range(1): v = np.zeros(L.vid.max() + 1, bool); v[L.vid[back & big]] = True; back = back | big & v[L.vid].any(1)
    none = np.bincount(L.comp, front, len(L.size))[L.comp] == 0; hit = np.bincount(L.comp, back, len(L.size))[L.comp] > 0; back = (whole(back) | hit & none & (L.size[L.comp] <= WHOLE)) & ~L.flat & ~L.maybe & (L.area > 1e-8); turned = back & none & (L.size[L.comp] <= WHOLE); twin = back; keep &= ~L.doubled(np.nonzero(L.maybe & keep)[0], keep & ~L.maybe, 1)[0]; full, some = L.doubled(np.nonzero(twin)[0], keep & ~turned); twin = twin & ~full; keep &= ~turned; out = []; order = np.argsort(L.of, kind='stable'); cut = np.searchsorted(L.of[order], np.arange(len(L.P) + 1)); n0 = int((~L.maybe).sum())
    for k, p in enumerate(L.P):
        i = order[cut[k]:cut[k + 1]]; a, b = keep[i], twin[i]
        if a.all(): out.append(p)
        elif a.any() or p['solid']:
            if p['solid']: out.append(dict(p, show=False))        # what is solid stays what it was
            if a.any(): out.append(dict(p, t=p['t'][L.at[i[a]]], solid=False))
        for b, deep in ((b & ~some[i], 0.), (b & some[i], .02)):
            if not b.any(): continue
            t = p['t'][L.at[i[b]]]; u, q = np.unique(t, return_inverse=True); T = p['tint']; T = T[u] if np.ndim(T) > 1 and len(T) == len(p['v']) else T; out.append(dict(p, v=p['v'][u] + p['n'][u] * deep, n=-p['n'][u], uv=p['uv'][u], code=p['code'][u] if np.ndim(p['code']) else p['code'], tint=T, t=q.reshape(-1, 3)[:, ::-1], solid=False))
    if os.environ.get('SEAL') == name:
        m = np.nonzero(twin & ~turned)[0]; ly = np.array([p['layer'] for p in L.P])[L.of]; from collections import Counter; print(Counter(ly[m].tolist()).most_common(8), 'shape sizes', np.percentile(L.size[L.comp[m]], [5, 25, 50, 75, 95]), 'area', np.percentile(L.area[m], [5, 25, 50, 75, 95]).round(4)); w = Counter(L.of[m].tolist()).most_common(14); print([(n, int(L.P[k]['layer']), len(L.P[k]['t']), L.P[k]['v'].mean(0).round(1).tolist(), np.ptp(L.P[k]['v'], 0).round(1).tolist()) for k, n in w])
    print('seal', name, 'of', n0, 'triangles: undersides', int((L.maybe & keep).sum()), 'backs', int((twin & ~turned).sum()), 'turned round', int(turned.sum()), flush=True); return out
def alone(P, ground=None, name='', also=None, eyes=None):
    """something that is carried, lifted or put anywhere: looked at from all sides, from below too unless it stands on the ground"""
    see = [p for p in P if p['show'] and p['layer'] != STAIN]
    if not see: return [p for p in P if not p.get('maybe')]
    F = None
    if ground is not None: q = 1e3; F = dict(see[0], v=np.array([[-q, ground, -q], [-q, ground, q], [q, ground, q], [q, ground, -q]], float), n=np.tile([0, 1., 0], (4, 1)), uv=np.zeros((4, 2)), t=np.array([[0, 1, 2], [0, 2, 3]]), layer=15, maybe=False, solid=False, tint=np.ones(3))
    L = Lump(see + ([F] if F else [])); X = np.concatenate([p['v'] for p in see]); lo, hi = X.min(0), X.max(0); c, r = (lo + hi) / 2, np.linalg.norm(hi - lo) / 2; E = np.concatenate([c + _ball(240, -1 if F is None else -.3) * (r * k + 1.) for k in (1.05, 2.2)]); E = E if F is None else E[E[:, 1] > ground + .3]; E = eyes if eyes is not None and len(eyes) else E; full = np.arange(len(L.C)); mine = full[L.of < len(see)]
    back = L.seen(mine[~L.flat[mine] & ~L.maybe[mine]], E, -1, 96); back |= also[0] if also else False; front = L.seen(mine[back[mine] | L.maybe[mine]], E, 1, 96); front |= also[1] if also else False; front |= _others(L, back, front, E, 96); o = backs(L, front, back, name); o = [p for p in o if not (F and p['v'].shape == F['v'].shape and (p['v'] == F['v']).all())]; return o + [p for p in P if not p.get('maybe') and (not p['show'] or p['layer'] == STAIN)]
def _others(L, back, front, E, K):
    """a shape seen from behind may show its front elsewhere: ask its other triangles too"""
    c = np.zeros(len(L.size), bool); c[L.comp[back]] = True; f = np.zeros(len(L.size), bool); f[L.comp[front]] = True; ix = np.nonzero((c & ~f)[L.comp] & (L.size[L.comp] <= WHOLE) & ~back)[0]; return L.seen(ix, E, 1, K)
def seal(W, near=None, name=''):
    """W.P and W.kinds, just before the light is made. eyes.json: further spots to look from, found by dev/check/under.mjs (EYES=1)"""
    G = {}
    for p in W.P:
        if p['show'] and p['layer'] != STAIN: G.setdefault(p['group'] if p['group'].startswith('own:') or p['group'] == 'tower' else '', []).append(p)
    E = np.zeros((0, 3)); rest = [p for p in W.P if not p.get('maybe') and (not p['show'] or p['layer'] == STAIN)]; out = []
    if G:
        L = Lump(sum(G.values(), [])); E = eyes_of(L, W, near); f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'eyes.json'); told = json.load(open(f)).get(name, []) if os.path.exists(f) else []; told = np.array(told, float) if told else None; print('seal: eyes', len(E), 'triangles', len(L.C), flush=True); back = L.seen(np.nonzero(~L.flat & ~L.maybe)[0], E, -1, told=told); front = L.seen(np.nonzero(back | L.maybe)[0], E, 1, told=told); front |= _others(L, back, front, E, 48); at = 0
        for g, P in G.items():
            n = sum(len(p['t']) for p in P); w = slice(at, at + n); at += n
            if g: out += alone(P, None, g, (back[w], front[w])); back[w] = False; front[w] = True
        own = {id(p) for g, P in G.items() if g for p in P}; out += [p for p in backs(L, front, back, 'place') if id(p) not in own]
    # what stands about by the hundred: seen as from the people nearest to some of them
    for k, q in W.kinds.items():
        if not q['at']: continue
        g, e = _stands(W, q), _near(q, E) if len(q['at']) > 150 else None
        q['L'] = [alone(P, g, f'{k} {i}', eyes=e) if any(p['show'] for p in P) and (i == 0 or len(q['at']) < 100) else [p for p in P if not p.get('maybe')] for i, P in enumerate(q['L'])]        # far off nobody looks into a tree from below
    W.P[:] = out + rest
def _near(q, E):
    """the spots next to some of its places, in its own measure"""
    if not len(E): return None
    at = q['at'][::max(1, len(q['at']) // 4000)]; O = np.array([a[1] for a in at]); d, i = cKDTree(E).query(O, k=min(6, len(E))); d, i = d.reshape(len(O), -1), i.reshape(len(O), -1); far = d[:, 0] < q['far']; pick = np.argsort(d[:, 0])[:400]; pick = pick[far[pick]]; pick = pick[::max(1, len(pick) // 40)]; return np.concatenate([(E[i[n]] - O[n]) @ np.linalg.inv(at[n][0]).T for n in pick]) if len(pick) else np.array([[0., 60., 0.]])
def _stands(W, q):
    """the height of the ground under it in its own measure, or None if most of them hang or fly"""
    lo = min((p['v'][:, 1].min() for p in q['L'][0] if p['show']), default=0); S = getattr(W, 'floor_', None)
    if S is None: S = W.floor_ = _scene(np.concatenate([p['v'][p['t']] for p in W.P if p['show'] or p['solid']]))
    A = q['at'][::max(1, len(q['at']) // 40)]; o = np.array([a[1] + a[0] @ np.array([0, lo, 0.]) for a in A]) + [0, .6, 0]; h = _cast(S, o, np.tile([0, -1.4, 0], (len(o), 1)), what=2); return lo + .02 if h.mean() > .5 else None
