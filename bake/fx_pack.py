"""Writes the sheets the game loads: python bake/fx_pack.py boom:160 puff:128 -> public/fx_<name>.webp, src/gfx/books.json
A sheet has eight grey panes, four beside each other: light from right, left, above, below / front, behind, thickness, heat."""
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d, map_coordinates
J = {}
for q in sys.argv[1:]:
    name, c = q.split(':'); c = int(c); z = np.load('/tmp/fx/%s.npz' % name); a = z['a'].astype(np.float32); cols = int(z['cols']); n = min(len(a), cols * cols); a = a[:n]; _, _, H, W = a.shape; box = []
    for f in a:      # each picture is cut to what it shows, so that a small early ball gets as many dots as the big late cloud
        m = np.maximum(f[6], f[7]) > .02; y = np.where(m.any(1))[0]; x = np.where(m.any(0))[0]; box.append((x[0], x[-1], y[0], y[-1]) if len(x) else box[-1])
    box = np.array(box, float); cx = gaussian_filter1d((box[:, 0] + box[:, 1]) / 2, 2.); cy = gaussian_filter1d((box[:, 2] + box[:, 3]) / 2, 2.); h = np.maximum(np.maximum(box[:, 1] - cx, cx - box[:, 0]), np.maximum(box[:, 3] - cy, cy - box[:, 2])) + 2.5; h = np.maximum.accumulate(gaussian_filter1d(h, 1.)); h = np.maximum(h, np.maximum(np.maximum(box[:, 1] - cx, cx - box[:, 0]), np.maximum(box[:, 3] - cy, cy - box[:, 2])) + 2)
    S = np.zeros((8, cols * c, cols * c), np.float32); g = (np.arange(c) + .5) / c * 2 - 1; edge = np.clip((1 - np.maximum(*np.abs(np.meshgrid(g, g)))) * c / 5, 0, 1)
    for i, f in enumerate(a):
        yy, xx = np.meshgrid(cy[i] + g * h[i], cx[i] + g * h[i], indexing='ij')
        for k in range(8): p = map_coordinates(f[k], [yy, xx], order=3 if k < 6 else 1, mode='nearest' if k < 6 else 'constant'); S[k, i // cols * c:(i // cols + 1) * c, i % cols * c:(i % cols + 1) * c] = p if k < 6 else p * edge
    im = np.concatenate([np.concatenate(list(S[:4]), 1), np.concatenate(list(S[4:]), 1)], 0); im = Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)); im.convert('RGB').save('public/fx_%s.webp' % name, quality=72, method=5)
    o = [W / 2, H * (1 - {'boom': .33, 'puff': .42}[name])]; J[name] = dict(cols=cols, n=n, z=[[round(float((cx[i] - o[0]) / (W / 2)), 4), round(float((o[1] - cy[i]) / (H / 2)), 4), round(float(h[i] / (W / 2)), 4)] for i in range(n)]); print(name, im.size, J[name]['z'][0], J[name]['z'][-1])
json.dump(J, open('src/gfx/books.json', 'w'), separators=(',', ':'))
