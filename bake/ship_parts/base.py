# The hatch and what hangs over everything: who waits by the van, Mrs Oakley's bathroom, the rails under the roof. What moves on them: src/places/ship/base.js
def folk9(who, x, y, z, a, act='chat', **k): E_('folk', x, y, z, a, who=who, act=act, **k)
# ---- the neighbors have made themselves at home beside the van
folk9('oakley', 5.4, HY, 83.4, 215, 'lean'); E_('say', 5.4, HY, 83.4, id='t9_oakley', r=3.6); folk9('nightbaker', 13.6, HY, 91.6, 240, 'chat'); E_('say', 13.4, HY, 90, id='t9_baker', r=3.4); folk9('finchman', -4.4, HY, 90.6, 170, 'chat'); E_('say', -4.4, HY, 90.4, id='t9_finch', r=3.2); E_('say', -9, HY, 90, id='t9_nan', r=3.4)
# the baker's own oven, which has been here for a week
with W.at(15.8, HY, 92.4, 215):
    box((0, 0, 0), (2.6, 1.9, 1.5), M('brick', '#c9775a', 1.6), bevel=.08); W.quad((-.6, .72, .76), (.6, .72, .76), (.6, 1.42, .76), (-.6, 1.42, .76), M('plain', '#ff9a3a', 1, 1.), solid=False); box((0, .60, .84), (1.7, .1, .5), WOOD, bevel=.02); box((.5, 1.9, -.2), (.6, 2.2, .6), M('plaster', '#d9b8a0', 1.6), bevel=.04); [W.put('bread', x, .70, .9, 90 * x, 1.) for x in (-.5, 0, .5)]; W.light(0, 1.1, 1.8, '#ff9a4a', 5., 9.)
# Mr Finch's balloons, tied to a chair
W.put('chair', -6.2, HY, 91.8, 200)
with W.set(solid=False):
    for i, (dx, dy, dz) in enumerate(((0, 4.6, 0), (.8, 4.1, .3), (-.7, 4.0, .4), (.3, 3.7, -.7), (-.4, 5.2, -.4), (.5, 5.3, .5))): W.pipe([(-6.2, HY + .9, 91.8), (-6.2 + dx * .4, HY + dy * .6, 91.8 + dz * .4), (-6.2 + dx, HY + dy - .4, 91.8 + dz)], .008, CLOTH('#ffffff'), 3); W.lathe((-6.2 + dx, HY + dy - .42, 91.8 + dz), [(0, 0), (.06, .05), (.30, .32), (.36, .56), (.26, .82), (0, .92)], M('plain', ['#d8402c', '#f2b233', '#3b6fd6', '#7fae5a', '#b8708a', '#efe4cc'][i], 1.), 14)
rug(0, HY, 76, 5, 9, '#a8433a'); lampst(-3.4, HY, 72); lampst(3.4, HY, 72); lampst(-16.8, HY, 94, 3.); stood('sofa', -1.4, HY, 93.6, 180, (2.6, .9, 1.1), '#5a8f8a'); W.put('table', -1.2, HY, 91.8); W.put('s_pot', -1.2, HY + .78, 91.8, 30, .6, '#cfe0e6')
# ---- Mrs Oakley's bathroom, over the hatch: up by way of a bookcase and a wardrobe
stood('books', -16.9, HY, 76.4, 90, (1.7, 2.3, .4), '#ffffff'); wardrobe(-16.8, HY, 79.6, 90, '#a5683c'); floor(-24, -18.1, 80.6, 86, 15.2); floor(-36, -24, 78, 92, 17., KTILE)
BT = M('tiles', '#a9d3cf', 1.2); wall(-36, 92, -36, 78, 17, 5.4, HULL, BT, [(7, 1.4, 1.8, 1.8)]); wall(-24, 92, -36, 92, 17, 5.4, HULL, BT); box((-30, 22.4, 85), (12.4, .4, 14.4), HULL, bevel=.05); bar([(-36, 78), (-24, 78), (-24, 80.4)], 17.); bar([(-24, 86.2), (-24, 92)], 17.)
stood('s_haul1', -33.6, 17, 88.6, 90, (1.3, .8, 2.), '#ffffff'); W.put('shade', -30, 20.6, 85, 0, 1., '#d98f70'); W.light(-30, 20, 85, '#ffe2b0', 5., 14.); rug(-30.6, 17, 86, 2.6, 3.6, '#e8b8c4'); W.lathe((-26.4, 17, 91), [(0, 0), (.18, 0), (.10, .12), (.10, .62), (.36, .78), (.38, .92), (.32, .90), (0, .74)], M('panel', '#f4f1ea', 1.2), 18); box((-26.4, 18.7, 91.76), (.9, 1.2, .05), M('steel', '#dfeef2', 1., 0), bevel=.01, solid=False); wardrobe(-29.6, 17, 91.2, 180, '#dfe6e0')
[box((-31 + (i % 3) * .5, 17, 80.2 + (i // 3) * .4), (.36, .2, .26), M('plain', ['#f2ede2', '#e8b8c4', '#a9d3cf'][i % 3], 1.), a=i * 17, bevel=.05, solid=False) for i in range(6)]; ROOMS_.append((-36, -24, 78, 92, 17., 22.4)); way(-30, 18, 85)
# ---- two great rails under the roof. Furniture goes round on them without an end
RAILS = ((44., 79.), (88., 93.))
with W.set(solid=False):
    for r_, y in RAILS:
        P = [(sin(t) * r_, y, cos(t) * r_) for t in np.linspace(0, 2 * pi, 73)]; W.pipe(P, .16, RIB, 6)
        for t in np.arange(12) * pi / 6: W.pipe([(sin(t) * r_, y, cos(t) * r_), (sin(t) * r_, 121 + (0 if r_ > 70 else 22), cos(t) * r_)], .09, IRONG, 5)
# the second hat, on the shelf over the coats; the door out of the stairs
E_('say', 7, 38, -57, id='idle2', r=4)
# ---- the machine that takes and never gives back: it stands at the edge of the glass hall, with its mouth on the floor (the last scene: src/places/ship/film.js)
MAW = (21.3, HALL_Y, 12.); BRASSM, INK = M('panel', '#c98b3a', 1.4, wear=.35, dirt=.2), M('plain', '#e07a28', 1, .5)
hard(20.2, 22.6, HALL_Y, HALL_Y + 2.6, 10.8, 13.4)
with W.at(*MAW, math.degrees(math.atan2(-MAW[0], -MAW[2]))), W.set(solid=False):
    box((0, 0, -.45), (3.0, 2.5, .9), BRASSM, bevel=.08); [box((s_ * 1.18, 0, .35), (.64, 2.2, .8), BRASSM, bevel=.06) for s_ in (-1, 1)]; box((0, .95, .35), (1.8, 1.25, .8), BRASSM, bevel=.06); W.quad((-.86, .02, .06), (.86, .02, .06), (.86, .95, .06), (-.86, .95, .06), INK)
    box((0, 0, .95), (1.9, .05, .5), HULL, a=0, bevel=.02); [W.lathe((x_, y_, .80), [(k_ * .3, 0), (k_ * .3, .12), (k_, .12), (k_, 0)], GLASSF, 20, R=rot(x=90)) for x_, y_, k_ in ((-.55, 1.75, .42), (.22, 1.55, .30), (.72, 1.85, .24))]
    [W.pipe([(x_, 2.4, -.4), (x_, 3.6, -.4), (x_ * 1.6, 5.2, -1.2)], .13, GLASSF, 8) for x_ in (-.9, .9)]; W.dome((0, 2.5, -.45), .34, .30, LITW, 14, 5)
W.light(20.0, HALL_Y + 1.2, 11.2, '#ff9a48', 3., 8.)

