"""what a sheet looks like in a plain light: python bake/fx_view.py boom out.jpg [every]"""
import sys, numpy as np
from PIL import Image
z = np.load('/tmp/fx/%s.npz' % sys.argv[1]); a = z['a'].astype(np.float32); e = int(sys.argv[3]) if len(sys.argv) > 3 else 4; a = a[::e]; L = []
def fire(h): k = h * h * 6; r = lambda a, b: np.clip((h - a) / (b - a), 0, 1); return np.stack([k * 2.2, k * (.16 + .62 * r(.1, .9) ** 1.2), k * (.015 + .38 * r(.35, 1.) ** 2)], -1) * 2.
for f in a:
    R, Lf, T, B, Fr, Bk, A, H = f; c = np.stack([R * 1.0 * k1 + T * k2 + Fr * k3 + B * k4 for k1, k2, k3, k4 in ((1.0, .8, .2, .15), (.86, .85, .24, .13), (.66, .95, .33, .10))], -1) * .55; bg = np.array([.18, .24, .30]); L.append(bg * (1 - A[..., None]) + c * A[..., None] + fire(H))
n = len(L); cols = 5; rows = -(-n // cols); h, w = L[0].shape[:2]; S = np.zeros((rows * h, cols * w, 3), np.float32)
for i, l in enumerate(L): S[i // cols * h:(i // cols + 1) * h, i % cols * w:(i % cols + 1) * w] = l
S = (S * (2.51 * S + .03)) / (S * (2.43 * S + .59) + .14); im = Image.fromarray((np.clip(S, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)); k = min(1.6, 1900 / im.width); im.resize((int(im.width * k), int(im.height * k)), 3).save(sys.argv[2], quality=88)
