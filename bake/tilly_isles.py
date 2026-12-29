# how high the three islands are: 0 on her left shoulder, 1 on the crown of her head, 2 on her right shoulder. Used by dawn_gears/tilly.py (what is drawn) and tilly_ground.py (what is solid)
HZ = 0.       # the open place is the middle of each island, level, y 0. x to her left, z ahead: the rocks stand at the back, so one sees him from the front. On the crown they are two horns with a gate between them (x -4 to 4), the way up from her neck
ISLES = [
    dict(a=(20.5, 17), open=7.7, peaks=[(4.5, -12.6, 11, 5.0, 11), (-7, -12.0, 8, 4.4, 6), (15.2, -3.5, 4.4, 6.0, 4.4)], trees=[(-10.5, -8.5, 6.6, -.42), (12.6, 5, 5.4, -.5), (-13.5, 1.5, 4.8, -.45)]),
    dict(a=(20.6, 17), open=7.4, peaks=[(-10.8, -10.2, 6.2, 5.6, 13.5), (10.6, -10.2, 6.0, 5.0, 10), (-15.4, -2, 4.4, 6.0, 5)], trees=[(13.0, -4.4, 7.4, -.4), (-12, 5.5, 5.6, -.45), (14.6, 1, 5, -.5)], chair=(10.6, 4.6), flag=(12.2, 8.0)),
    dict(a=(20.5, 17), open=7.7, peaks=[(-4.5, -12.6, 10.5, 5.0, 10), (7, -12, 7, 4.2, 5.6), (-15.2, -2.5, 4.2, 6.0, 4.8)], trees=[(10.5, -8, 6.4, -.42), (-12.4, 5.5, 5, -.5), (13.6, 2, 5.2, -.45)])]
def isle_h(k, X, Z):
    """height over the open place at x, z"""
    I = ISLES[k]; ax, az = I['a']; X, Z = np.asarray(X, float), np.asarray(Z, float); Q = np.stack([X, 0 * X, Z], -1).reshape(-1, 3); nse = lambda f, s: noise(Q * f + s).reshape(X.shape); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    n1, n2 = nse(.09, 3. + k * 5), nse(.28, 9. + k); r = np.hypot(X / ax, Z / az); d0 = np.hypot(X, Z); h = -3.4 * sm(.44, 1.0, r + .03 * n1); c = sm(I['open'], I['open'] + 2.6, d0 + .3 * n1)
    for x, z, rx, rz, H in I['peaks']: d = np.hypot((X - x) / rx, (Z - z) / rz) + .10 * n1 + .05 * n2; h = h + (H + 1.5) * (1 + .16 * n2 + .10 * nse(.62, 21. + k)) * (.50 * sm(1.0, .74, d) + .50 * sm(.86, .0, d)) * c * sm(1.0, .93, r)
    return h + .30 * n2 * c * sm(1.0, .85, r)
