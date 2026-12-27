"""A flat outline with thickness: inside(points (y, z), x of its middle, half as thick). Rounded a little at the rim."""
import numpy as np
def inside(pts, x0, h, r=.0025):
    p = np.array(pts, float); q = np.roll(p, -1, 0)
    def f(P):
        u = P[..., 1:]; d = np.full(u.shape[:-1], 9.); s = np.ones(u.shape[:-1])
        for a, b in zip(p, q):
            e = b - a; w = u - a; t = np.clip((w @ e) / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm(w - t[..., None] * e, axis=-1)); c1 = u[..., 0] >= a[0]; c2 = u[..., 0] < b[0]; c3 = e[0] * w[..., 1] > e[1] * w[..., 0]; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        a = s * d + r; b = np.abs(P[..., 0] - x0) - h + r; return np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - r
    lo = np.r_[x0 - h, p.min(0)]; hi = np.r_[x0 + h, p.max(0)]; return f, lo, hi
