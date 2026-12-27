"""The town of level 1 as something to build on: runs quay.py up to its bake and gives back everything it knows (W, house, lamp, ground, near ...). quay.bin is never touched.
What the town is made of takes a minute, so it is kept in /tmp until one of its files changes."""
import glob, hashlib, os, pickle, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
KEEP = ('P', 'ents', 'kinds', 'lights', 'life')
def fonts():
    from fontTools.ttLib import TTFont
    for f in ('lilita', 'rubik'):
        if not os.path.exists(f'/tmp/{f}.ttf'): t = TTFont(os.path.join(HERE, '..', 'pwa', f + '.woff2')); t.flavor = None; t.save(f'/tmp/{f}.ttf')
def tools(n, g):
    """only what a file teaches, its functions and materials, not what it builds"""
    import ast; t = open(os.path.join(HERE, n)).read()
    for q in ast.parse(t).body:
        if isinstance(q, ast.FunctionDef) or isinstance(q, ast.Assign) and 'W.' not in ast.get_source_segment(t, q):
            try: exec(compile(ast.Module([q], []), n, 'exec'), g)
            except Exception as e: print('not kept', n, q.lineno, e)
def town(patch=()):
    """patch: (old, new) in the text of quay.py. Each has to be found, so that a change in the town is noticed here"""
    fonts(); f = os.path.join(HERE, 'quay.py'); s = open(f).read().replace("if __name__ == '__main__':", 'if False:')
    for a, b in patch:
        if a not in s: raise SystemExit('town_night: not in quay.py any more: ' + a[:80])
        s = s.replace(a, b)
    files = sorted(glob.glob(HERE + '/vast*.py')) + [HERE + '/' + n for n in ('town.py', 'market.py', 'harbor.py', 'letters.py', 'worldkit.py', 'surf_art.py')]
    kept = '/tmp/town-' + hashlib.md5((s + ''.join(open(x).read() for x in files)).encode()).hexdigest()[:12] + '.pkl'; g = {'__name__': 'town', '__file__': f}
    if os.path.exists(kept):        # the tools and the ground are made again, the houses are taken from the shelf
        head, rest = s.split('# ================================================================ A the yard'); exec(compile(head, f, 'exec'), g); W = g['W']; tail = rest[rest.index('ROUTE = np.array'):rest.index('import collections')]; exec(compile(tail, f, 'exec'), g)
        with open(kept, 'rb') as h: d, g['WALLS'][:] = pickle.load(h)
        for k in KEEP: setattr(W, k, d[k])
        # what the later files teach
        exec(compile(open(os.path.join(HERE, 'letters.py')).read(), 'letters.py', 'exec'), g)
        for n in ('market.py', 'vast.py', 'vast_front.py'): tools(n, g)
    else:
        exec(compile(s, f, 'exec'), g); W = g['W']
        with open(kept, 'wb') as h: pickle.dump(({k: getattr(W, k) for k in KEEP}, g['WALLS']), h, 4)
    W.show = W.solid = True; W.low = False; W.group = 'main'; return g
