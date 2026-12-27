"""Who only the great ship and the way home have: Derek the sea anemone, Mr Stowe without anything on, the teapot at Dennis's side, the small gold key. python3 bake/ship_models.py [quick] [name ...] -> public/ship_models.bin
The bodies of the robots and neighbors that come back are taken as they are from the files of the older places (BACK), because a place loads one file of models only."""
import sys; from folk import *; import stars
SKIN = lambda more=None, seed=0.: hide('#c9828a', '#e8b0a4', '#f6dcc8', '#b8646e', lambda P: smooth(.35, .05, P[..., 1]), lambda P: .55 * smooth(.02, .10, P[..., 2]), .006, seed, .42, .040, more)
def derek():
    """a sea anemone in a bow tie, who has sat on somebody else's shell all his life. Slow, kind, tired: heavy lids"""
    O = V(0, .70, .0); E = O + V(.066, .028, .118); C = Cast('derek', 1024); b = C.bone; b('root', (0, 0, 0)); b('stalk1', (0, .14, 0), 'root'); b('stalk2', (0, .34, 0), 'stalk1'); b('head', (0, .56, 0), 'stalk2'); b('jaw', (0, .655, .02), 'head'); b('tie', (0, .515, .125), 'stalk2'); C.pair('eye', E, 'head'); C.pair('lid', E, 'head'); C.E, C.hs = E, 1.
    A = [i / 10 * 2 * math.pi + .16 for i in range(10)]; R0 = [V(math.sin(a) * .105, .815 - .020 * math.cos(a), math.cos(a) * .080 - .02) for a in A]; [b(f't{i}', p, 'head') for i, p in enumerate(R0)]
    mo = lambda P: P[..., 1] - (.655 + .012 * smooth(.02, .07, ax(P))); band = lambda p: smooth(.30, .10, np.abs(p[:, 1] / .062 % 1 - .5)) * smooth(.52, .40, p[:, 1])
    def more(c, a): k = (band(c.p) * .45)[:, None]; return a * (1 - k) + rgb('#a8566a') * k
    def hw(v, at, W, jaw=False): W[:] = 0; n = smooth(.62, .55, v[:, 1]); W[:, at['jaw' if jaw else 'head']] = 1 - n; W[:, at['stalk2']] = n; return W
    sk = SKIN(more); C.part('stalk', [S(cap((0, .06, 0), (0, .30, 0), .150, .108), None, 'stalk1'), S(cap((0, .30, 0), (0, .56, 0), .108, .100), None, 'stalk2', .04), S(ell((0, .030, 0), (.215, .050, .205)), None, 'root', .05), *[S(ell((math.sin(a) * .185, .016, math.cos(a) * .178), (.052, .026, .052)), None, 'root', .02) for a in np.arange(9) * 2 * math.pi / 9], S(half((0, .002, 0), (0, -1, 0)), None, None, .003, '-')], .0066, 1100, .03, lambda P: .004 * np.abs(np.sin(W1(P) * 9)) * smooth(.05, .2, P[..., 1]) + .004 * np.sin(P[..., 1] * 100) * smooth(.5, .4, P[..., 1]), **sk)
    head(C, [S(ell(O, (.150, .130, .138)), None, 'head'), S(ell(O + V(0, -.060, .035), (.122, .070, .110)), None, 'head', .05), S(ell(O + V(0, .080, -.01), (.140, .060, .120)), None, 'head', .04), S(cap((0, .54, 0), (0, .62, .0), .098, .108), None, 'head', .05), *both(S(ell(O + V(.095, -.028, .070), (.042, .034, .045)), None, 'head', .03), S(ell(E + V(0, 0, .010), .0350), None, 'head', .006, '-'))], mo, sk, z0=.04, tris=1700, res=.0050, meat='#8a3a4a', weigh=hw)
    eyes(C, .0330, ('#7f9a6a', '#3f5a3a'), look=(.10, -.05, 1.), lid=sk, R=.72, open_=.42)
    for i, a in enumerate(A):       # ten soft arms where others have hair, the ones behind are longer
        L = .150 + .050 * (1 - math.cos(a)) / 2; d = V(math.sin(a) * .72, 1., math.cos(a) * .50 - .10); p = R0[i]; m, t = p + d * L * .55, p + d * L * V(1.25, 1., 1.25) + V(0, -.012, 0)
        C.part('arm', [S(cap(p - V(0, .03, 0), m, .034, .027), None, f't{i}'), S(cap(m, t, .027, .021), None, f't{i}', .012), S(ell(t, .029), None, f't{i}', .012)], .0054, 190, .004, lambda P: .0014 * np.sin(P[..., 1] * 190), **hide('#c9707e', '#efb2a6', '#fbe6d2', None, lambda P, t=t: smooth(.10, .02, np.linalg.norm(P - t, axis=-1)), rough=.4, seed=i))
    T = V(0, .515, .128); C.part('tie', [*both(S(plate(T + V(.052, 0, 0), [(-.050, -.012), (.040, -.044), (.046, 0), (.040, .044), (-.050, .012)], .012, .006), None, 'tie')), S(box(T + V(0, 0, .004), (.017, .019, .016), .007), None, 'tie', .004)], .0040, 420, .002, lambda P: .003 * np.sin(ax(P) * 160) * smooth(.02, .05, ax(P)), **cloth('#20222c', '#c9a24a', lambda p: smooth(.30, .20, cells(p, .020, 1, 0.)[0]), 4., .1, t=.0024))
    C.part('collar', [S(torus((0, .520, 0), (0, 1, 0), .104, .0095, 2.0), None, 'stalk2')], .0048, 260, .001, None, **cloth('#f3efe6', seed=2., worn=.2, t=.0024)); return C
# what stays of him when everything is off: jacket, tie, shoes and shell are left out, and what was under them is pale and soft
GONE = {'jacket', 'lapel', 'shirt', 'tie', 'gold', 'square', 'sleeve', 'cuff', 'shell', 'shoe'}
def crab():
    C = stars.stowe(); C.name = 'crab'; C.size = 1280; C.parts = [q for q in C.parts if q['name'] not in GONE]; i = C.at.pop('shell'); C.at['tail'] = i; C.bones[i] = ('tail', C.bones[i][1], V(0, .62, -.15))
    soft = lambda s=0.: hide('#e59a86', '#f2bda6', '#fbe4d0', '#d98070', lambda P: smooth(.75, 1.0, P[..., 1]), lambda P: .6 * smooth(.02, .14, P[..., 2]), .006, s, .46, .045)
    bw = lambda v, at, W: (W.__setitem__((slice(None), at['chest']), smooth(.50, .70, v[:, 1])), W.__setitem__((slice(None), at['root']), 1 - smooth(.50, .70, v[:, 1])), W)[-1]
    C.part('belly', [S(ell((0, .80, .035), (.205, .270, .175)), None, 'chest'), S(ell((0, .575, .005), (.200, .135, .185)), None, 'root', .06), *both(S(cap((.07, .965, .02), (.205, .950, .03), .066, .066), None, 'chest', .05))], .0074, 1500, .02, lambda P: .005 * bell(np.abs(P[..., 1] / .085 % 1 - .5), .10) * smooth(.95, .80, P[..., 1]), weigh=bw, **soft())
    P = [V(0, .60, -.12), V(0, .60, -.26), V(.02, .52, -.36), V(.05, .42, -.36), V(.05, .37, -.28), V(.03, .40, -.22)]; C.part('tail', [S(cap(a, c, .150 - k * .024, .126 - k * .024), None, 'tail', .02) for k, (a, c) in enumerate(zip(P, P[1:]))], .0070, 900, .012, lambda Q: .006 * np.abs(np.sin((Q[..., 1] * .6 - Q[..., 2]) * 46)), **soft(3.))
    hard = lambda s: stars_crust(C); C.part('upper', [S(ell((.235, .945, .045), (.070, .068, .070)), None, 'armL'), S(cap((.245, .945, .05), (.465, .745, .16), .056, .046), None, 'armL', .02), S(cap((.465, .745, .16), (.500, .630, .370), .046, .050), None, 'foreL', .014)], .0062, 760, .01, lambda P: .0035 * smooth(.40, .12, cells(P, .030, 6)[0]), both=True, **hard(0))
    for k in range(3): e = stars.LEG[k][2]; C.part('toe', [S(cap(e, e + V(0, -.088, .012), .023, .006), None, f'foot{k}L')], .0056, 120, .002, None, both=True, **hard(0))
    return C
def stars_crust(C): q = next(q for q in C.parts if q['name'] == 'leg0'); return {k: q[k] for k in ('mat', 'hgt', 'coat', 'sss', 'soft')}      # the shell of his own legs
def pot_():
    """the teapot from Hob's roof (pot0 in bake/works_gear.py, the same outline), a chip in its spout. The lid and the strap are bones of their own: made small as long as they are not there"""
    C = Cast('potside', 512); C.bone('root', (0, 0, 0)); C.bone('lid', (0, .53, 0), 'root'); C.bone('strap', (0, .40, 0), 'root')
    glaze = lambda c: (lambda k: dict(alb=grime(c, mixc('#c7b0d6', '#f2e8d8', k), '#5a4a5a', .5)[0], rough=.20 + .1 * (c.ao < .5)))(smooth(.030, .024, np.abs(c.p[:, 1] - .36)) * .9)
    sp = Path([(.30, .20, 0), (.44, .27, 0), (.52, .40, 0), (.60, .50, 0)], n=16); hd = Path([(-.36, .40, 0), (-.52, .46, 0), (-.60, .34, 0), (-.52, .20, 0), (-.34, .16, 0)], n=20)
    spout = (lambda P: (lambda d, l: np.maximum(d - np.interp(l, [0, .2, .45], [.085, .055, .042]), P[..., 1] - .490 + .3 * (P[..., 0] - .58)))(*sp.near(P)), V(.15, .08, -.12), V(.68, .56, .12)); hdl = (lambda P: hd.near(P)[0] - .030, V(-.66, .10, -.05), V(-.28, .52, .05))
    C.part('pot', [S(turned((0, 0, 0), [(0, 0), (.20, 0), (.20, .03), (.28, .06), (.34, .12), (.385, .20), (.40, .28), (.385, .36), (.34, .43), (.26, .49), (.17, .53), (0, .53)]), None, 'root'), S(spout, None, 'root', .03), S(hdl, None, 'root', .02), S(cyl((0, .49, 0), (0, .60, 0), .135, .135, .002), None, None, .004, '-'), S(ell((.625, .475, .02), (.030, .026, .026)), None, None, .002, '-')], .0085, 2200, .012, lambda P: .001 * fbm(P, .08, 2), glaze, coat=1.)
    C.part('lid', [S(turned((0, 0, 0), [(0, .52), (.175, .52), (.165, .555), (.05, .60), (.03, .63), (.055, .67), (.02, .70), (0, .70)]), None, 'lid')], .0068, 520, .003, None, glaze, coat=1.)
    st = Path([(-.08, .44, .352), (-.10, .80, .30), (-.02, 1.08, .0), (.08, .80, -.30), (.08, .44, -.352)], n=24); C.part('strap', [S((lambda P: (lambda d, l: d - .020)(*st.near(P)), V(-.40, .40, -.45), V(.30, 1.2, .45)), None, 'strap'), S((lambda P: np.maximum(np.abs(np.hypot(P[..., 0], P[..., 2]) - .355) - .012, np.abs(P[..., 1] - .44) - .022), V(-.42, .38, -.42), V(.42, .50, .42)), None, 'strap', .004)], .0085, 700, .003, None, **cloth('#8a5a3a', '#5a3a22', seed=3., t=.008)); return C
def goldkey():
    """the key to Dennis's clock, large enough for a picture of its own. Its ring is the origin, it points down"""
    C = Cast('goldkey', 256); C.bone('root', (0, 0, 0)); g = lambda c: metal(c, '#ffcb52', .18, '#7a4a18')
    C.part('key', [S(torus((0, 0, 0), (0, 0, 1), .030, .0085), None, 'root'), S(torus((-.040, -.015, 0), (0, 0, 1), .022, .0080), None, 'root', .004), S(torus((.040, -.015, 0), (0, 0, 1), .022, .0080), None, 'root', .004), S(cap((0, -.030, 0), (0, -.155, 0), .0095), None, 'root', .004), S(box((.023, -.137, 0), (.020, .010, .006), .002), None, 'root', .002), S(box((.019, -.111, 0), (.014, .007, .006), .002), None, 'root', .002)], .0040, 700, .001, None, g, coat=.7); return C
ALL = dict(derek=derek, crab=crab, potside=pot_, goldkey=goldkey)
BACK = dict(hall_models=['sticker'], cloud_models=['floater'], snow_models=['blower'], works_models=['mouse', 'tock', 'fob'])   # the neighbors and the Shaker come with home_models.bin (`also` in src/places/ship.js)
def raised(name, dy, dz):
    """his head sits higher than it was sculpted, as in stars.py"""
    z = dict(np.load(f'out/{name}.npz')); B = json.loads(str(z['bones'])); up = np.array([not b[0].startswith(stars.BODY + ('tail',)) for b in B]); w = (z['w'] * up[z['ix']]).sum(1, keepdims=True); z['v'] = z['v'] + w * np.array([0, dy, dz])
    for b, u in zip(B, up):
        if u: b[3] = round(b[3] + dy, 5); b[4] = round(b[4] + dz, 5)
    z['bones'] = json.dumps(B); np.savez(f'out/{name}.npz', **z)
def gather(path):
    """adds the bodies of the older places to the file, byte for byte"""
    raw = open(path, 'rb').read(); n = struct.unpack('<I', raw[:4])[0]; J = json.loads(raw[4:4 + n]); B = bytearray(raw[4 + n:])
    def take(src, m):
        def a(x):
            at, ln, *r = x
            while len(B) % 4: B.append(0)
            o = len(B); return o, ln, r
        M = dict(src[0][m]); base = src[1]; SZ = dict(p=2, nn=1, c=1, m=1, bi=1, bw=1, uv=2, i=2)
        def move(x, size):
            at, ln, *r = x; nb = r[0] if r and r[0] else ln * size
            while len(B) % 4: B.append(0)
            o = len(B); B.extend(base[at:at + nb]); return [o, ln, *r]
        for k, s in SZ.items():
            if M.get(k): M[k] = move(M[k], s)
        if M.get('lod'): M['lod'] = [move(q, 2) for q in M['lod']]
        if isinstance(M.get('tex'), dict): M['tex'] = {k: move(q, 1) for k, q in M['tex'].items()}
        J[m] = M
    for f, L in BACK.items():
        p = f'public/{f}.bin'
        if not os.path.exists(p): print('NOT THERE', p, L); continue
        r = open(p, 'rb').read(); k = struct.unpack('<I', r[:4])[0]; src = json.loads(r[4:4 + k]), r[4 + k:]
        for m in L: take(src, m) if m in src[0] else print('NOT IN', p, m)
    h = json.dumps(J, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(path, 'wb').write(struct.pack('<I', len(h)) + h + bytes(B)); print(path, round((len(h) + len(B)) / 1e6, 2), 'MB', list(J))
if __name__ == '__main__':
    a = sys.argv[1:]; os.makedirs('out', exist_ok=True)
    for n in [x for x in a if x in ALL] or (list(ALL) if 'gather' not in a else []): C = ALL[n](); build(C, 'out', C.size // 2 if 'quick' in a else C.size, procs=2); n == 'crab' and raised(n, .068, .030)
    if all(os.path.exists(f'out/{n}.npz') for n in ALL): write(list(ALL), 'out', 'public/ship_models.bin'); gather('public/ship_models.bin')
