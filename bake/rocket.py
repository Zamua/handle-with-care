"""The rocket board: Dot's hoverboard after Dennis has been bolted to its tail. python3 bake/rocket.py -> public/rocket.bin (read by src/gfx/gear.js, moved by src/gfx/rocket.js). The deck without its rings, one ring for itself (it folds flat on Hob's back), and the cradle that holds Dennis, built round his own middle"""
import os
here = os.path.dirname(os.path.abspath(__file__)); s_ = open(os.path.join(here, 'city_gear.py')).read(); exec(compile(s_[:s_.index('def board(w):')].replace('here = os.path.dirname(os.path.abspath(__file__))', ''), 'city_gear.py', 'exec')); G.clear()
RED, CREAM, HAZ, LEA = M('panel', '#c8321f', 1.6, wear=.25), M('panel', '#efe2c4', 1.6, wear=.2), M('plain', '#e2a51c', 1), M('canvas', '#6e4226', .8)
# half as wide at the tail as in the middle, so that the bell of his motor hangs free
UP = lambda z: .13 * np.clip((z - .46) / .32, 0, 1) ** 1.8 + .05 * np.clip((-z - .50) / .28, 0, 1) ** 1.6; WIDE = lambda z: .205 * (1 - (abs(z) / .80) ** 5) ** .5 * (1 - .10 * math.cos(z * 3.6)); T = .045
def deck(w):
    lo = w.low; n = 9 if lo else 31; Z = np.linspace(-.78, .78, n)
    for side, m, y in ((1, M('panel', '#2a3040', .5, wear=.1), 0.), (-1, PAINTW, -T)):
        v = [(x, y + UP(z), z) for z in Z for x in (-WIDE(z), WIDE(z))]; f = [q for i in range(n - 1) for q in ([2 * i, 2 * i + 2, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 1])]; w.mesh(v, f if side > 0 else [q[::-1] for q in f], [(a[0], a[2]) for a in v], m)
    for s in (-1, 1):
        for y0, y1, o, m in ((-T, -.030, .0, PAINTW), (-.030, -.016, .006, PK if s > 0 else CY), (-.016, .0, .0, PAINTW)):
            v = [(s * (WIDE(z) + o), y + UP(z), z) for z in Z for y in (y0, y1)]; f = [q for i in range(n - 1) for q in ([2 * i, 2 * i + 1, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 2])]; w.mesh(v, f if s < 0 else [q[::-1] for q in f], [(a[2], a[1]) for a in v], m)
    if lo: return
    # two stripes to the nose in his colors, grip where the feet stand, screws
    for x, m in ((-.028, RED), (.028, CREAM)):
        z = np.linspace(.02, .70, 13); v = [(x + d, .0025 + UP(q), q) for q in z for d in (-.021, .021)]; w.mesh(v, [q for i in range(12) for q in ([2 * i, 2 * i + 2, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 1])], [(a[0], a[2]) for a in v], m)
    [w.box((0, .001, z), (.27, .007, .022), CHR, bevel=0) for z in (-.02, -.33)]; w.box((0, .001 + UP(.60), .60), (.28, .008, .030), CHR, bevel=0)
    [w.lathe((x, .002 + UP(z), z), [(.011, 0), (.009, .005), (0, .006)], CHR, 7) for x in (-.12, .12) for z in (-.02, -.33, .60)]
    w.box((0, -.075, 0), (.16, .05, .44), DARK, bevel=.012); [w.box((s * .083, -.055, 0), (.006, .014, .36), PK if s > 0 else CY, bevel=0) for s in (-1, 1)]
def ring(w):        # 0 is where it hangs on the board
    n = 14 if w.low else 32; w.lathe((0, -.125, 0), [(.10, .02), (.155, .0), (.175, .03), (.17, .10), (.12, .125), (.0, .125)], DARK, n); w.lathe((0, -.133, 0), [(.11, .012), (.158, .0)], CY, n); w.lathe((0, -.073, 0), [(.178, 0), (.178, .02)], CY, n); w.lathe((0, -.120, 0), [(0, 0), (.045, 0), (.03, .03)], CHR, 8 if w.low else 16)
def hoop(w, y, r, m, wide, thick, k):
    a = np.linspace(0, 2 * pi, k + 1); P = [(r, -wide / 2), (r + thick, -wide / 2), (r + thick, wide / 2), (r, wide / 2)]; w.lathe((0, y, 0), [*P, P[0]], m, k)
def dock(w):        # in Dennis's own space: 0 his middle, y to his nose, -z where his face is, the board at z .21
    k = 12 if w.low else 28; hoop(w, -.060, .1275, CHR, .030, .010, k); hoop(w, .150, .1140, CHR, .022, .010, k)
    for y, r in ((-.060, .134), (.150, .121)):
        for s in (-1, 1): w.beam((s * r * .80, y, r * .62), (s * .105, y, .215), .030 if y < 0 else .022, .012, CHR, bevel=0)
        if w.low: continue
        w.beam((-.12, y, .206), (.12, y, .206), .034, .014, RED, bevel=0); [w.lathe((s * .105, y, .200), [(.013, 0), (.013, .008), (.006, .009), (.006, .018), (0, .019)], HAZ, 8, R=rot(-90)) for s in (-1, 1)]
        # a wing nut where the hoop is closed, at his side
        w.box((r + .010, y - .010, -.004), (.022, .020, .008), CHR, bevel=0); w.lathe((r + .014, y, .0), [(.006, 0), (.006, .020), (0, .022)], HAZ, 7, R=rot(0, 0, -90)); w.box((r + .030, y - .017, -.003), (.008, .034, .006), HAZ, bevel=0)
# ---- the magnet boots, worn over his own (src/gfx/magboots.js): a shell round heel and instep that hangs on the bone of his foot, and a cap that hangs on his toes, so that it bends where he does
CUP, INKB, LIT = M('panel', '#e07a3c', .5, .09, wear=.25), M('panel', '#26384f', .5, wear=.2), M('plain', '#2fd9ff', 1, 1.5)
def rounds(w, rows, m, n): # rows: y, half as wide, z behind, z in front. One skin through all of them, seen from outside
    v, uv = [], []
    for y, a, z0, z1 in rows:
        for i in range(n + 1): t = i * 2 * math.pi / n; c, s = math.cos(t), math.sin(t); f = lambda q: math.copysign(abs(q) ** .8, q); v.append((a * f(s), y, (z0 + z1) / 2 + (z1 - z0) / 2 * f(c))); uv.append((i / n * .6, y))
    k = n + 1; t = [q for j in range(len(rows) - 1) for i in range(n) for q in ([j * k + i, j * k + i + 1, (j + 1) * k + i + 1], [j * k + i, (j + 1) * k + i + 1, (j + 1) * k + i])]; w.mesh(v, t, uv, m)
def magnet(w, p, s, R, d=.018): # the red horseshoe everybody knows, open upwards, flat against x y
    with w.at(*p, R=R):
        k = 5 if w.low else 12; r0, r1 = .5 * s, s; q = [(math.cos(t), math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, k + 1)]; ring = [(-1, .9 * s / s)] + q + [(1, .9)]
        for (c0, s0), (c1, s1) in zip(ring, ring[1:]):
            A, B, C, D = (c0 * r1, s0 * r1), (c1 * r1, s1 * r1), (c1 * r0, s1 * r0 if s1 <= 0 else s1 * r1), (c0 * r0, s0 * r0 if s0 <= 0 else s0 * r1)
            w.quad((*A, d), (*B, d), (*C, d), (*D, d), RED); w.quad((*A, 0), (*B, 0), (*B, d), (*A, d), RED); w.quad((*C, 0), (*D, 0), (*D, d), (*C, d), RED)
        for x in (-1, 1): w.box((x * .75 * s, .9 * s, d / 2), (.5 * s, .42 * s, d), LIT, bevel=0)
def magfoot(w):
    n = 12 if w.low else 28; rounds(w, [(-.128, .070, -.100, .090), (-.128, .094, -.120, .112), (-.108, .098, -.124, .114)], INKB, n); rounds(w, [(-.108, .092, -.118, .110), (-.094, .092, -.118, .110)], LIT, n)
    rounds(w, [(-.094, .096, -.122, .112), (-.060, .096, -.120, .110), (-.015, .092, -.112, .098), (.030, .088, -.104, .086), (.066, .088, -.102, .082)], CUP, n); rounds(w, [(.060, .096, -.110, .090), (.060, .100, -.114, .094), (.092, .100, -.114, .094), (.092, .078, -.092, .072)], BRA if 'BRA' in globals() else HAZ, n)
    [magnet(w, (s * .092, -.035, -.012), .036, rot(0, s * 90, 0)) for s in (-1, 1)]; w.box((0, -.05, -.134), (.05, .075, .026), INKB, bevel=.006); w.box((0, -.03, -.149), (.022, .035, .006), LIT, bevel=0)
def magtoe(w):
    n = 10 if w.low else 24; rounds(w, [(-.066, .070, -.020, .110), (-.066, .098, -.030, .134), (-.046, .100, -.030, .138)], INKB, n); rounds(w, [(-.046, .094, -.028, .132), (-.033, .094, -.028, .132)], LIT, n); rounds(w, [(-.033, .098, -.032, .136), (.000, .098, -.032, .134), (.040, .088, -.030, .118), (.068, .064, -.026, .088), (.082, .030, -.010, .050), (.084, .001, .018, .022)], CUP, n)
kind('rk_deck', deck, 14); kind('rk_ring', ring, 14); kind('rk_dock', dock, 12); kind('magfoot', magfoot, 9); kind('magtoe', magtoe, 9); W.rnd = None
things(G, 'public/rocket.bin')
