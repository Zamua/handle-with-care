# What the brother at the back wears: a step on his belt and a chest full of tools between his back and the porch. Sizes: WEAR in src/places/dawn/brothers.js. Behind him is -z
def tailstep(w):
    S, D, Y, K, b = M('panel', '#a9b1b8', 1.3, wear=.5), M('panel', '#747d86', 1.3, wear=.4), M('panel', '#e0a52a', 1.4, wear=.5), M('panel', '#2a2c30', 1.4, wear=.4), 0 if w.low else .02
    w.box((0, 0, 0), (2.8, .14, 2.54), S, bevel=b)
    for i in range(13): w.box((-1.26 + i * .21, .02, -1.28), (.105, .10, .03), Y if i % 2 else K, bevel=0)      # the edge one jumps for
    if not w.low:
        for i in range(12):
            for j in range(9): w.box((-1.24 + i * .225, .138, -1.06 + j * .25), (.11, .006, .03), D, a=45 if (i + j) % 2 else -45, bevel=0)
    for s in (-1, 1):       # rails up to his hips, so one sees what it hangs on
        w.beam((s * 1.34, .16, -1.14), (s * 1.02, .98, .98), .10, .10, Y); w.box((s * 1.34, .02, -1.14), (.12, .22, .12), Y, bevel=0); w.box((s * 1.41, .015, 0), (.04, .11, 2.50), Y, bevel=0)
        w.beam((s * 1.02, .10, 1.10), (s * 1.02, 1.05, 1.10), .16, .12, K)
    w.box((0, .14, 1.16), (2.2, .34, .18), K, bevel=b)
kind('tailstep', tailstep, 60)
def toolchest(w):
    R_, D, S, Y, K, b = M('panel', '#2f7f8c', 1.4, wear=.5), M('panel', '#256873', 1.4, wear=.5), M('steel', '#b9c0c6', 1.2, wear=.3), M('panel', '#e0a52a', 1.4, wear=.5), M('panel', '#2a2c30', 1.4, wear=.4), 0 if w.low else .03
    w.box((0, 0, 0), (3.3, 3.44, .66), R_, bevel=b); w.box((0, 1.02, .89), (2.6, 1.7, 1.12), D, bevel=0)      # the second one fills the hollow of his back
    # the bottom drawer stands open: the next hold
    w.box((0, 0, -.78), (2.8, 1.1, .9), R_, bevel=b); w.box((0, .10, -1.235), (2.5, .82, .03), D, bevel=0 if w.low else .012); w.box((0, .60, -1.275), (1.4, .06, .05), S, bevel=0)
    for i in range(12): w.box((-1.21 + i * .22, 1.0, -1.245), (.11, .10, .03), Y if i % 2 else K, bevel=0)
    y = 1.22
    for h in (.72, .58, .48, .36):
        w.box((0, y, -.335), (2.9, h - .05, .03), D, bevel=0 if w.low else .012); w.box((0, y + h - .17, -.365), (1.4, .05, .035), S, bevel=0); y += h
    for s in (-1, 1): w.box((s * 1.61, .04, -.30), (.10, 3.30, .10), Y, bevel=0); w.box((s * 1.665, 1.6, 0), (.05, .40, .32), S, bevel=0)      # corners, and handles at the sides
    w.box((0, 3.42, -.30), (3.3, .03, .07), Y, bevel=0)
kind('toolchest', toolchest, 60)
