# On the breakfast table of the crooked house: the butter that slides, and an egg that somebody is looking for
def butter_(w): n = 8 if w.low else 18; w.lathe((0, 0, 0), [(0, 0), (.17, 0), (.21, .025), (.0, .02)], M('plain', '#f7f3e6', .6), n); w.box((0, .022, 0), (.2, .08, .12), M('plain', '#f2cf5a', .6, .04), bevel=0 if w.low else .012)
def egg_(w): w.blob((0, 0, 0), (.085, .07, .07), M('plain', '#f3d9bd', .5), 1, .0, 1, 7 if w.low else 14)
kind('butter', butter_, 14); kind('egg', egg_, 14)
