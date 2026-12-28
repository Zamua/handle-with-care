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

# ---- the round button that a thrown wrench hits (src/gfx/knock.js). Its face looks along +z, the middle of the cap is at 0
azi = lambda p: np.arctan2(p[:, 1], p[:, 0]); rz = lambda p: np.hypot(p[:, 0], p[:, 1]) / Q; ring_ = lambda z0, z1, ro, ri: pipe((0, 0, z0 * Q), (0, 0, z1 * Q), ro * Q, ri * Q); disc = lambda z0, z1, r, e=.01: C_((0, 0, z0), (0, 0, z1), r, r, e)
SPAN = lambda s, k=1.: [((x * math.cos(.785) + s * z * math.sin(.785)) * k, (-x * math.sin(.785) + s * z * math.cos(.785)) * k) for x, z in ((-.036, 0), (.036, 0), (.036, .095), (.092, .130), (.092, .200), (.052, .232), (.040, .232), (.040, .165), (-.040, .165), (-.040, .232), (-.052, .232), (-.092, .200), (-.092, .130), (-.036, .095))]
def knock():
    C = cast('knock', 1024); wasp = lambda c: [('#17181b', smooth(.03, -.03, np.abs((azi(c.p) * 16 / (2 * np.pi) + rz(c.p) * 1.1) % 1 - .5) - .25) * (c.n[:, 2] > .5))]
    C.part('rim', [A(turned((0, 0, 0), [(r * Q, z * Q) for r, z in ((.545, -.20), (.66, -.20), (.70, -.15), (.70, -.02), (.655, .055), (.565, .055), (.545, .03))], (0, 0, 1)))], .0052, 1900, .001, mat=enamel(YEL, 31., .28, decal=wasp), hgt=enamel_h(31.), coat=.5)
    C.part('back', [A(disc(-.26, -.10, .60, .02)), A(B_((0, 0, -.29), (.17, .30, .05), .02), .01), A(B_((0, 0, -.33), (.24, .13, .04), .015), .008)], .0056, 700, .001, mat=steel('#4d535b', .42, 7.))
    C.part('collar', [A(ring_(-.10, .050, .430, .392))], .0040, 1100, .001, mat=steel('#a0a6ad', .22, 17.))
    Screws([(P3((math.cos(a) * .612, math.sin(a) * .612, .055)), (0, 0, 1)) for a in np.arange(8) * np.pi / 4 + .2], .011, .003).add(C, tris=380); return C

def knockring():
    """the ring of light, on its own, so that it can go dark"""
    C = cast('knockring', 256)
    C.part('light', [A(ring_(-.06, .012, .545, .425))], .0044, 900, .0005, mat=flatc(BLUE, .25), glow=.95, coat=1., ao=0); return C

def knockcap():
    C = cast('knockcap', 512); dome = turned((0, 0, 0), [(r * Q, z * Q) for r, z in ((0, -.10), (.382, -.10), (.382, .035), (.35, .085), (.27, .125), (.15, .150), (0, .158))], (0, 0, 1)); sign = [plate((0, 0, .15 * Q), [(x * Q, y * Q) for x, y in SPAN(s, 1.12)], .06 * Q, .004 * Q) for s in (1, -1)]
    # the wrench is let into the cap, dark, so that it reads from across a square
    C.part('cap', [A(dome)], .0040, 1500, .001, mat=enamel('#efe6d0', 37., .24, decal=lambda c: [('#14171c', smooth(.0010, -.0010, np.minimum(*[f(np.stack([c.p[:, 0], c.p[:, 1], np.full(len(c.p), .15 * Q)], -1)) for f, _, _ in sign])) * (c.n[:, 2] > .3))]), hgt=enamel_h(37.), coat=.8); return C

def knockboard():
    """the dark board behind a big one, so that it stands out before a bright sky"""
    C = cast('knockboard', 512); o8 = lambda r: [(math.cos(a) * r * Q, math.sin(a) * r * Q) for a in np.pi / 8 + np.arange(8) * np.pi / 4]
    C.part('board', [A(plate((0, 0, -.26 * Q), o8(1.12), .05 * Q, .01 * Q))], .0080, 300, .001, mat=enamel('#141a24', 81., .55), hgt=enamel_h(81.))
    C.part('edge', [A(plate((0, 0, -.25 * Q), o8(1.20), .035 * Q, .01 * Q)), X(plate((0, 0, -.25 * Q), o8(1.08), .2 * Q, .002 * Q), .001)], .0070, 420, .001, mat=enamel(YEL, 83., .32), hgt=enamel_h(83.), coat=.4); return C

def knockpole():
    """a pole 1 long, stretched to the height it needs"""
    C = cast('knockpole', 256); C.part('pole', [A(C_((0, 0, -.24), (0, 1, -.24), .085, .085, .004))], .0056, 160, .001, mat=steel('#565d66', .42, 21.)); return C
def knockfoot():
    C = cast('knockfoot', 512); C.part('foot', [A(C_((0, 0, -.24), (0, .05, -.24), .34, .33, .02)), A(C_((0, .04, -.24), (0, .30, -.24), .16, .105, .01), .02)], .0050, 500, .001, mat=enamel(YEL, 41., .34), hgt=enamel_h(41.)); Screws([(P3((math.cos(a) * .27, .05, -.24 + math.sin(a) * .27)), (0, 1, 0)) for a in np.arange(6) * np.pi / 3], .011, .003).add(C, tris=260); return C

def hoist():
    """what his tacker hangs from. The foot of the post is at 0, the arm goes 3.2 to -x, 5.75 up; the button sits on the post at 3.2 and looks to +z"""
    C = cast('hoist', 1024); st = lambda c: [('#17181b', smooth(.004, -.004, np.abs(((c.p[:, 1] + c.p[:, 0] * .8) / Q / .34) % 1 - .5) * .34 * Q - .085 * Q) * (c.p[:, 1] < 1.5 * Q) * (c.p[:, 1] > .22 * Q))]
    C.part('foot', [A(B_((0, .06, 0), (.46, .06, .46), .03)), A(B_((0, .15, 0), (.25, .06, .25), .03), .02)], .0070, 420, .001, mat=steel('#4d535b', .46, 3.))
    C.part('post', [A(B_((0, 3.02, 0), (.15, 2.92, .15), .035))], .0075, 900, .001, mat=enamel(YEL, 51., .32, decal=st), hgt=enamel_h(51.), coat=.3, uv=.8)
    C.part('arm', [A(B_((-1.55, 5.80, 0), (1.85, .11, .11), .03)), A(tube([P3((-.10, 4.95, 0)), P3((-.95, 5.74, 0))], .07 * Q))], .0070, 900, .001, mat=enamel(YEL, 53., .32), hgt=enamel_h(53.), coat=.3, uv=.8)
    C.part('head', [A(B_((-3.2, 5.74, 0), (.22, .17, .20), .04)), A(B_((-3.42, 5.80, 0), (.05, .14, .14), .02)), A(B_((.26, 5.80, 0), (.10, .20, .20), .04)), A(B_((0, 3.2, .20), (.20, .30, .08), .03), .01), A(B_((0, 5.98, 0), (.19, .06, .19), .02))], .0064, 900, .001, mat=steel('#4d535b', .40, 5.))
    # the winch on the post, with the wire that runs up to the arm
    C.part('drum', [A(C_((-.21, 1.75, .30), (.21, 1.75, .30), .17, .17, .01)), A(C_((-.24, 1.75, .30), (-.20, 1.75, .30), .25, .25, .01)), A(C_((.20, 1.75, .30), (.24, 1.75, .30), .25, .25, .01))], .0056, 1100, .001, mat=steel('#7d838a', .30, 9.), hgt=lambda p, n: .0012 * np.sin(p[:, 0] / Q * 2 * np.pi / .045) * (np.abs(p[:, 0]) < .19 * Q))
    C.part('case', [A(B_((0, 1.75, .19), (.27, .30, .05), .03)), A(B_((.33, 1.75, .26), (.08, .16, .16), .03))], .0060, 420, .001, mat=enamel('#1f8d87', 57., .32), hgt=enamel_h(57.), coat=.4)
    C.part('wire', [A(tube([P3((-.12, 1.75, .13)), P3((-.21, 2.1, .06)), P3((-.21, 5.70, .06))], .018 * Q))], .0050, 120, .0005, mat=steel('#3a3d42', .5, 8.)); return C

def cageplate():
    """what it lies on: a round tray, .06 high"""
    C = cast('cageplate', 512); C.part('tray', [A(C_((0, 0, 0), (0, .045, 0), .90, .90, .01)), A(PI_(0, .085, .95, .86), .004)], .0060, 900, .001, mat=steel('#565d66', .42, 13.), hgt=lambda p, n: (n[:, 1] > .8) * .0022 * smooth(.35, .75, np.sin(p[:, 0] * 2 * np.pi / .034) * np.sin(p[:, 2] * 2 * np.pi / .034)))
    return C
def cagelid():
    """bars, a roof and an eye for the wire: goes up without the tray. 1.86 high"""
    C = cast('cagelid', 512); n = 10
    C.part('bars', [A(C_(polar(i * 2 * np.pi / n, .84, .06), polar(i * 2 * np.pi / n, .84, 1.42), .028, .028, .004)) for i in range(n)], .0050, 1500, .0005, mat=steel('#7d838a', .30, 25.))
    C.part('rings', [A(PI_(.09, .17, .89, .79)), A(PI_(.76, .81, .875, .805))], .0050, 1300, .001, mat=enamel(YEL, 61., .32, decal=lambda c: [('#17181b', smooth(.03, -.03, np.abs((ang(c.p) * 18 / (2 * np.pi) + c.p[:, 1] / Q * 2.) % 1 - .5) - .25) * (c.p[:, 1] < .3 * Q))]), hgt=enamel_h(61.), coat=.4)
    C.part('roof', [A(turned((0, 0, 0), [(r * Q, y * Q) for r, y in ((0, 1.40), (.90, 1.40), (.92, 1.46), (.62, 1.60), (.20, 1.70), (0, 1.72))]))], .0056, 900, .001, mat=enamel(YEL, 63., .30), hgt=enamel_h(63., lambda p, n: groove(np.abs((ang(p) * n_ / (2 * np.pi)) % 1 - .5) * rad(p) * Q * .6, .0016, .0016)), coat=.5)
    C.part('eye', [A(torus(P3((0, 1.79, 0)), (0, 0, 1), .075 * Q, .024 * Q))], .0040, 260, .001, mat=steel('#a0a6ad', .25, 27.)); return C
n_ = 10

ALL = dict(boltrope=boltrope, boltpad=boltpad, bolt=bolt, boltline=boltline, knock=knock, knockring=knockring, knockcap=knockcap, knockboard=knockboard, knockpole=knockpole, knockfoot=knockfoot, hoist=hoist, cageplate=cageplate, cagelid=cagelid)
if __name__ == '__main__':
    a = sys.argv[1:]
    for k in [k for k in ALL if k in a or not a]: build(ALL[k](), '/tmp/arms')
    if 'write' in a or not a: [slim(k) for k in ALL]; write(list(ALL), '/tmp/arms/slim', 'public/bolt.bin', stiff=True)
