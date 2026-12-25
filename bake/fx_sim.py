"""Smoke and fire for the effects: a small gas simulation on a grid, looked at from the side and written as a sheet of pictures.
Every picture keeps, in grey panes: light from the right, left, above, below, the front, behind, how thick it is, how hot it is.
python bake/fx_sim.py <boom|puff> [cells] -> /tmp/fx/<name>.npz"""
import sys, os, math, time
import numpy as np
from scipy import fft
from scipy.ndimage import gaussian_filter, zoom
from numba import njit, prange, set_num_threads
W = os.cpu_count(); set_num_threads(W); F = np.float32

@njit(parallel=True, fastmath=True)
def pull(q, u, v, w, dt, out):
    """each cell gets what the wind brings: looked up behind it, straight between the eight neighbours"""
    X, Y, Z = q.shape
    for i in prange(X):
        for j in range(Y):
            for k in range(Z):
                x = i - dt * u[i, j, k]; y = j - dt * v[i, j, k]; z = k - dt * w[i, j, k]
                x = min(max(x, 0.), X - 1.001); y = min(max(y, 0.), Y - 1.001); z = min(max(z, 0.), Z - 1.001); a = int(x); b = int(y); c = int(z); x -= a; y -= b; z -= c
                out[i, j, k] = (((q[a, b, c] * (1 - z) + q[a, b, c + 1] * z) * (1 - y) + (q[a, b + 1, c] * (1 - z) + q[a, b + 1, c + 1] * z) * y) * (1 - x) + ((q[a + 1, b, c] * (1 - z) + q[a + 1, b, c + 1] * z) * (1 - y) + (q[a + 1, b + 1, c] * (1 - z) + q[a + 1, b + 1, c + 1] * z) * y) * x)
@njit(parallel=True, fastmath=True)
def mend(q, f, b, u, v, w, dt, out):
    """there and back again shows the error: take half of it off, and never leave the range of the neighbours"""
    X, Y, Z = q.shape
    for i in prange(X):
        for j in range(Y):
            for k in range(Z):
                x = i - dt * u[i, j, k]; y = j - dt * v[i, j, k]; z = k - dt * w[i, j, k]; a = int(min(max(x, 0.), X - 1.001)); m = int(min(max(y, 0.), Y - 1.001)); c = int(min(max(z, 0.), Z - 1.001)); lo = 1e9; hi = -1e9
                for d in range(2):
                    for e in range(2):
                        for g in range(2): s = q[a + d, m + e, c + g]; lo = min(lo, s); hi = max(hi, s)
                out[i, j, k] = min(max(f[i, j, k] + .5 * (q[i, j, k] - b[i, j, k]), lo), hi)

class Gas:
    def __init__(s, X, Y, Z, seed=1):
        s.n = (X, Y, Z); s.u, s.v, s.w, s.d, s.t, s.f = [np.zeros(s.n, F) for _ in range(6)]; s.r = np.random.default_rng(seed); s.g = np.meshgrid(*[np.arange(n, dtype=F) for n in s.n], indexing='ij', sparse=True)
        k = [2 * np.pi * fft.fftfreq(X), 2 * np.pi * fft.fftfreq(Y), 2 * np.pi * fft.rfftfreq(Z)]; s.k = np.meshgrid(*[np.where(np.abs(q) > 3.1, 0, q).astype(F) for q in k], indexing='ij', sparse=True); s.k2 = sum(q * q for q in s.k); s.k2[s.k2 < 1e-6] = 1e9
        e = [np.minimum(g, n - 1 - g) for g, n in zip(s.g, s.n)]; s.rim = np.prod([np.clip(q / 7, 0, 1) for q in np.broadcast_arrays(*e)], 0).astype(F)
    def noise(s, scale, oct=4):
        o = np.zeros(s.n, F); a = 1.
        for i in range(oct): m = [max(3, int(n / scale * 2 ** i) + 3) for n in s.n]; q = s.r.standard_normal(m).astype(F); z = zoom(q, [n / (b - 2) for n, b in zip(s.n, m)], order=3 if i < 3 else 1)[tuple(slice(0, n) for n in s.n)]; o[:z.shape[0], :z.shape[1], :z.shape[2]] += a * z; a *= .55
        return o / o.std()
    def ball(s, c, r, soft=2.): return 1 / (1 + np.exp(np.clip((np.sqrt((s.g[0] - c[0]) ** 2 + (s.g[1] - c[1]) ** 2 + (s.g[2] - c[2]) ** 2) - r) / soft, -30, 30)))
    def level(s, grow=None):
        """no gas may pile up, except where the fire makes it grow"""
        a, b, c = [fft.rfftn(q, workers=W) for q in (s.u, s.v, s.w)]; kx, ky, kz = s.k; D = 1j * (kx * a + ky * b + kz * c)
        if grow is not None: D = D - fft.rfftn(grow, workers=W)
        P = -D / s.k2; s.u, s.v, s.w = [fft.irfftn(q - 1j * k * P, s.n, workers=W).astype(F) for q, k in ((a, kx), (b, ky), (c, kz))]
    def curl(s, k):
        """gives back the small whirls the grid swallows"""
        dx = lambda q, a: (np.roll(q, -1, a) - np.roll(q, 1, a)) * .5
        x = dx(s.w, 1) - dx(s.v, 2); y = dx(s.u, 2) - dx(s.w, 0); z = dx(s.v, 0) - dx(s.u, 1); m = np.sqrt(x * x + y * y + z * z); a, b, c = dx(m, 0), dx(m, 1), dx(m, 2); l = np.sqrt(a * a + b * b + c * c) + 1e-5; a /= l; b /= l; c /= l; s.u += k * (b * z - c * y); s.v += k * (c * x - a * z); s.w += k * (a * y - b * x)
    def move(s, dt):
        U = (s.u, s.v, s.w); out = []
        for q in (s.u, s.v, s.w, s.d, s.t, s.f):
            f, b, o = np.empty(s.n, F), np.empty(s.n, F), np.empty(s.n, F); pull(q, *U, dt, f); pull(f, *U, -dt, b); mend(q, f, b, *U, dt, o); out.append(o)
        s.u, s.v, s.w, s.d, s.t, s.f = out
        for q in (s.u, s.v, s.w, s.d, s.t): q *= s.rim

def look(d, t, dens, out, hot=1.):
    """seen along z, from the front. d: smoke, t: heat"""
    a = np.clip(d, 0, None) * dens
    def through(ax, rev, k):
        q = np.flip(a2, ax) if rev else a2; c = np.cumsum(q, ax) - q * .5; c = np.flip(c, ax) if rev else c; return .72 * np.exp(-c * k) + .20 * np.exp(-c * k * .22) + .08 * np.exp(-c * k * .05)
    a2 = .7 * a + .3 * gaussian_filter(a, 2.); L = [through(0, True, 1.), through(0, False, 1.), through(1, True, 1.), through(1, False, 1.), through(2, False, 1.), through(2, True, 1.)]     # right, left, above, below, front, behind
    T = np.exp(-(np.cumsum(a, 2) - a)); w = T * (1 - np.exp(-a)); A = 1 - np.exp(-a.sum(2)); s = w.sum(2) + 1e-6; P = [(l * w).sum(2) / s for l in L]
    e = np.clip(t - .12, 0, None) ** 3 * hot * dens; q = e * 1.2; TT = T * np.exp(-(np.cumsum(q, 2) - q)); H = (e * TT).sum(2)
    m = np.clip(A * 40, 0, 1); P = [p * m + (gaussian_filter(p * A, 6) / (gaussian_filter(A, 6) + 1e-4)) * (1 - m) for p in P]
    out.append(np.stack([*P, A, np.sqrt(np.clip(H / 6., 0, 1))]).transpose(0, 2, 1)[:, ::-1].astype(np.float16))

def boom(n):
    X, Y, Z = n, n, n; g = Gas(X, Y, Z, 4); c = (X / 2, Y * .33, Z / 2); R = n * .095; N = g.noise(n * .14, 5); N2 = g.noise(n * .30, 3); b = g.ball(c, R * (1 + .35 * N2), 1.); g.t = (b * (1.7 + .5 * N)).clip(0).astype(F); g.f = (b * (1.7 + .8 * N)).clip(0).astype(F); g.d = (b * (.5 - .5 * N)).clip(0).astype(F); out = []; steps = 144; E = g.noise(n * .10, 3)
    q = [g.g[i] - c[i] for i in range(3)]; l = np.sqrt(sum(x * x for x in q)) + 1; push = n * .034 * (1 + .6 * N2 + .5 * N) * g.ball(c, R * 1.35, 2.); g.u, g.v, g.w = [(push * x / l).astype(F) for x in q]
    # jets: a blast is never round
    for _ in range(12):
        e = g.r.standard_normal(3); e[1] = abs(e[1]) * 1.1 - .25; e /= np.linalg.norm(e); p = g.ball([c[i] + e[i] * R * .8 for i in range(3)], R * .38, 1.5) * n * .065 * g.r.uniform(.4, 1.3); g.u += (p * e[0]).astype(F); g.v += (p * e[1]).astype(F); g.w += (p * e[2]).astype(F)
    for i in range(steps):
        s = i / steps; burn = np.minimum(g.f, .075) * (g.t > .1); g.f -= burn; g.t += burn * 1.5; g.d += burn * 1.9; grow = burn * (1.5 if i < 16 else .35); g.t = np.maximum(g.t - g.t ** 2 * .010 - (.007 + .02 * s), 0); g.d += np.clip(.55 - np.abs(g.t - .55), 0, 1) * (g.t > .05) * .035
        g.v += g.t * n * (.00020 if s < .4 else .00010); g.curl(.16 * n / 128); g.level(grow.astype(F)); k = .92 if i < 24 else .965; g.u *= k; g.v *= k; g.w *= k; g.d = np.maximum(g.d * (.996 if s < .4 else .965) - (0 if s < .35 else .0060 * s * np.clip(1 + .8 * E, 0, None)), 0).astype(F); g.move(1.)
        if i % 9 in (0, 2, 4, 6) and len(out) < 64: look(g.d, g.t, 16. / n, out)
    return out, 8
def puff(n):
    X, Y, Z = n, n, n; g = Gas(X, Y, Z, 9); c = (X / 2, Y * .42, Z / 2); R = n * .12; N = g.noise(n * .15, 5); N2 = g.noise(n * .3, 3); b = g.ball(c, R * (1 + .35 * N2), 1.2); g.d = (b * (1.3 + .9 * N)).clip(0).astype(F); out = []; steps = 98; E = g.noise(n * .10, 3); q = [g.g[i] - c[i] for i in range(3)]; l = np.sqrt(sum(x * x for x in q)) + 1; p = n * .040 * (1 + .7 * N2 + .5 * N) * g.ball(c, R * 1.35, 2.)
    g.u, g.v, g.w = [(p * x / l).astype(F) for x in q]
    for _ in range(10):
        e = g.r.standard_normal(3); e /= np.linalg.norm(e); p = g.ball([c[i] + e[i] * R * .8 for i in range(3)], R * .4, 1.5) * n * .06 * g.r.uniform(.4, 1.2); g.u += (p * e[0]).astype(F); g.v += (p * e[1]).astype(F); g.w += (p * e[2]).astype(F)
    for i in range(steps):
        s = i / steps; g.v += g.d * n * .00012; g.curl(.14 * n / 128); g.level((np.minimum(g.d, 1) * (.12 if i < 12 else 0)).astype(F)); k = .94 if i < 20 else .987; g.u *= k; g.v *= k; g.w *= k; g.d = np.maximum(g.d * (.994 if s < .3 else .975) - (0 if s < .25 else .0035 * np.clip(1 + .8 * E, 0, None)), 0).astype(F); g.move(1.)
        if i % 2 == 0 and len(out) < 49: look(g.d, g.t, 16. / n, out)
    return out, 7
if __name__ == '__main__':
    name = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 96; t = time.time(); out, cols = globals()[name](n); os.makedirs('/tmp/fx', exist_ok=True); np.savez('/tmp/fx/%s.npz' % name, a=np.stack(out), cols=cols); print(name, np.stack(out).shape, round(time.time() - t), 's')
