# Small moving things of the side stories: a lamp for a stage, a hat for a cat, a balloon, a bowl of soup
def lampP(w):       # stands on the ground, its light looks to +z
    [w.beam((0, .95, 0), (sin(a) * .42, 0, cos(a) * .42), .035, .035, DARK) for a in (0, 2.1, 4.2)]; w.lathe((0, 1.12, -.18), [(0, 0), (.15, .02), (.19, .30), (.26, .46), (.24, .46), (.0, .36)], PAINTW, 9 if w.low else 20, R=rot(78)); w.lathe((0, 1.18, .19), [(0, 0), (.19, .0), (0, .05)], HEAD, 9 if w.low else 18, R=rot(78))
kind('lampP', lampP, 20)
def cathat(w):      # a small top hat; its foot is 0
    w.lathe((0, 0, 0), [(.062, 0), (.064, .008), (.040, .010), (.038, .075), (.044, .080), (0, .082)], M('cloth', '#5a2a8a', 3.), 8 if w.low else 18); w.lathe((0, .010, 0), [(.0405, 0), (.0405, .016)], GD, 8 if w.low else 18)
kind('cathat', cathat, 12)
def balloonP(w):    # 0 is the knot
    w.lathe((0, 0, 0), [(.03, 0), (.012, .03), (.10, .12), (.20, .27), (.235, .42), (.20, .56), (.11, .645), (0, .67)], M('panel', '#ff2a2a', 1.2), 12 if w.low else 28)
kind('balloonP', balloonP, 22)
def soupP(w): w.lathe((0, 0, 0), [(.06, 0), (.13, .06), (.15, .12), (.14, .12), (.0, .10)], PAINTW, 9 if w.low else 20); w.lathe((0, .098, 0), [(.135, 0), (0, .004)], M('plain', '#e8842e', 1, .12), 9 if w.low else 20)
kind('soupP', soupP, 12)
