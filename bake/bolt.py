"""The bolt his wrench is made for: a pad to run round on, the bolt itself with a port for the claws in every side, and the line of light to the gate.
python3 bake/bolt.py [name ...], then "write" -> public/bolt.bin. Sizes here are metres in the game; sculpted at a quarter of that, so that wear and scratches have the size they have on his tools, and drawn four times as big (Q in src/gfx/bolt.js)."""
import arms as T; from arms import *
Q = .25; P3 = lambda p: tuple(x * Q for x in p)
C_ = lambda a, b, r1, r2=None, r=.008: cyl(P3(a), P3(b), r1 * Q, (r1 if r2 is None else r2) * Q, r * Q)
PI_ = lambda y0, y1, ro, ri: pipe((0, y0 * Q, 0), (0, y1 * Q, 0), ro * Q, ri * Q); B_ = lambda c, h, r=.01, rot=None: box(P3(c), P3(h), r * Q, rot)
polar = lambda a, r, y=0.: (math.sin(a) * r, y, math.cos(a) * r); BLUE = '#2ec4ff'
def cast(n, size): C = one(n, size); C.scale = .5; return C
rad = lambda p: np.hypot(p[:, 0], p[:, 2]) / Q; ang = lambda p: np.arctan2(p[:, 0], p[:, 2])
def flat(pts, y, h, r=.006):
    """a flat piece on the ground, pts as (x, z)"""
    return plate((0, y * Q, 0), [(x * Q, z * Q) for x, z in pts], h * Q, r * Q, (90, 0, 0))

def boltpad():
    C = cast('boltpad', 512)
    # the plate: a rim, the track he runs on, and a dark well in the middle for the bolt to go down into
    tread = lambda p, n: (n[:, 1] > .8) * (.0024 * smooth(.35, .75, np.sin(p[:, 0] * 2 * np.pi / .030) * np.sin(p[:, 2] * 2 * np.pi / .030)) * smooth(.92, .96, rad(p)) * smooth(1.62, 1.58, rad(p))) + groove(np.abs(rad(p) - .88) * Q, .0016, .0016) + groove(np.abs(rad(p) - 1.66) * Q, .0016, .0016)
    C.part('plate', [A(turned((0, 0, 0), [(r * Q, y * Q) for r, y in ((.52, 0), (1.92, 0), (1.92, .022), (1.88, .046), (.52, .046))]))], .0052, 900, .001, mat=lambda c: (lambda o: dict(o, rough=np.clip(o['rough'] + .16 + .10 * fbm(c.p, .05, 3, 2.), .3, .95), metal=o.get('metal', 0) * .55))(steel('#565d66', .46, 5.)(c)), hgt=tread)
    C.part('rim', [A(PI_(.0, .062, 1.90, 1.70))], .0046, 900, .001, mat=enamel(YEL, 91., .32, decal=lambda c: [('#17181b', smooth(.03, -.03, np.abs((ang(c.p) * 24 / (2 * np.pi) + rad(c.p) * 1.4) % 1 - .5) - .25))]), coat=.4)
    C.part('well', [A(C_((0, 0, 0), (0, .014, 0), .58, .58, .002))], .0046, 120, .0005, mat=flatc('#050607', .95), ao=0)
    C.part('collar', [A(PI_(.0, .088, .66, .535))] + [A(C_(polar(a, .60, .07), polar(a, .60, .104), .034, .030, .006), .001) for a in np.arange(12) * np.pi / 6], .0036, 1300, .001, mat=steel('#8d939a', .26, 9.))
    C.part('ring', [A(PI_(.04, .060, .790, .735))], .0040, 420, .0005, mat=flatc(BLUE, .3), glow=.95, ao=0)
    # which way round: arrows on the track
    def arrow(a):
        r, w, l, d = 1.27, .20, .20, .11; o = [(0, l), (w, 0), (w, -d), (0, l - d), (-w, -d), (-w, 0)]
        return [((r + x) * math.sin(a) + z * math.cos(a), (r + x) * math.cos(a) - z * math.sin(a)) for x, z in o]
    C.part('arrows', [A(flat(arrow(i * np.pi / 3 + o), .046, .009, .004)) for i in range(6) for o in (0, .19)], .0038, 620, .0003, mat=flatc(BLUE, .3), glow=.8, ao=0)
    Screws([(P3(polar(a + .13, 1.80, .062)), (0, 1, 0)) for a in np.arange(10) * np.pi / 5], .010, .003).add(C, tris=420); return C

def bolt():
    """the foot of its head is at 0, the thread goes down from there. It is a left-handed one: he runs with the bolt on his left, and it sinks"""
    C = cast('bolt', 512); H, Ap = .46, .40; F = [i * np.pi / 3 for i in range(6)]; mid = .235; hexa = [(math.cos(a) * Ap / math.cos(np.pi / 6), math.sin(a) * Ap / math.cos(np.pi / 6)) for a in [np.pi / 6 + f + np.pi / 6 for f in F]]
    out = lambda f, r, y=mid: polar(f, r, y)
    C.part('head', [A(flat(hexa, .5 * H + .02, .5 * H - .02, .05)), A(C_((0, 0, 0), (0, .06, 0), .47, .455, .02), .002), X(C_((0, H - .035, 0), (0, H + .1, 0), .285, .30, .004), .001)] + [X(C_(out(f, Ap - .045), out(f, Ap + .1), .122, .122, .003), .001) for f in F], .0040, 2300, .001,
        mat=enamel(YEL, 71., .27, decal=lambda c: [('#17181b', smooth(.0010, -.0006, np.abs(((ang(c.p) * .43 + c.p[:, 1] / Q) % .13) - .065) - .032) * (c.p[:, 1] > .062 * Q) * (c.p[:, 1] < .096 * Q))]), hgt=enamel_h(71., lambda p, n: groove(np.abs(p[:, 1] / Q - .105) * Q, .0010, .0012)), coat=.5)
    # a port in every side: ring, three slots for the claws, light behind
    def port(f):
        u = V(math.cos(f), 0, -math.sin(f)); q = lambda a, r, d: tuple(V(*out(f, d)) + (u * math.cos(a) + V(0, 1, 0) * math.sin(a)) * r); return [A(pipe(P3(out(f, Ap - .04)), P3(out(f, Ap + .022)), .150 * Q, .108 * Q), .0008)] + [X(C_(q(a, .104, Ap - .03), q(a, .104, Ap + .06), .026), .0005) for a in (np.pi / 2, np.pi / 2 + 2.0944, np.pi / 2 - 2.0944)]
    C.part('ports', [s for f in F for s in port(f)], .0030, 2100, .001, mat=steel('#a0a6ad', .22, 13.))
    C.part('lights', [A(C_(out(f, Ap - .055), out(f, Ap - .034), .116, .116, .002)) for f in F], .0034, 300, .0003, mat=flatc(BLUE, .2), glow=.95, coat=1., ao=0)
    # on top, sunk in: a spanner, in light
    C.part('dish', [A(C_((0, H - .06, 0), (0, H - .030, 0), .295, .295, .002))], .0040, 160, .0005, mat=steel('#3c4148', .34, 3.), hgt=lambda p, n: .0002 * np.sin(rad(p) * 260))
    t = math.pi / 4; R2 = lambda x, z: (x * math.cos(t) + z * math.sin(t), -x * math.sin(t) + z * math.cos(t)); jaw = lambda s: [R2(x, s * z) for x, z in ((-.036, 0), (.036, 0), (.036, .095), (.092, .130), (.092, .200), (.052, .232), (.040, .232), (.040, .165), (-.040, .165), (-.040, .232), (-.052, .232), (-.092, .200), (-.092, .130), (-.036, .095))]
    C.part('sign', [A(flat(jaw(s), H - .024, .010, .004), .0005) for s in (1, -1)], .0030, 520, .0003, mat=flatc(BLUE, .3), glow=.95, ao=0)
    def thread(P):      # left-handed, .09 a turn
        y = P[..., 1] / Q; k = (y / .09 - np.arctan2(P[..., 0], P[..., 2]) / (2 * np.pi)) % 1; return .030 * Q * (1 - 2 * np.abs(k - .5)) * 1.2
    C.part('shaft', [A(C_((0, -.92, 0), (0, .02, 0), .285, .285, .01))], .0040, 2600, .001, disp=thread, mat=steel('#7d838a', .24, 15.)); return C

def boltline():
    """one piece of the line to the gate, .5 long towards +x"""
    C = cast('boltline', 256); C.scale = .2; C.part('bed', [A(B_((.25, .012, 0), (.246, .020, .120), .010)), X(B_((.25, .036, 0), (.215, .012, .060), .004), .0005)], .0030, 260, .0005, mat=steel('#5b6169', .4, 5.), hgt=lambda p, n: groove(np.abs(np.abs(p[:, 2]) / Q - .09) * Q, .001, .001))
    C.part('light', [A(B_((.25, .024, 0), (.213, .006, .058), .003))], .0026, 60, .0003, mat=flatc(BLUE, .3), glow=.95, ao=0); return C

def boltrope():
    """the wire the ring of the crane comes up on, 1 long, downwards"""
    C = cast('boltrope', 64); C.scale = .2; C.part('wire', [A(C_((0, -1, 0), (0, 0, 0), .028, .028, .002))], .0060, 48, .001, mat=steel('#3a3d42', .5, 8.)); return C

ALL = dict(boltrope=boltrope, boltpad=boltpad, bolt=bolt, boltline=boltline)
if __name__ == '__main__':
    a = sys.argv[1:]
    for k in [k for k in ALL if k in a or not a]: build(ALL[k](), '/tmp/arms')
    if 'write' in a or not a: [slim(k) for k in ALL]; write(list(ALL), '/tmp/arms/slim', 'public/bolt.bin', stiff=True)
