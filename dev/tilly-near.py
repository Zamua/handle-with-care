"""python3 dev/tilly-near.py frames.json [metres]: does the camera get into Big Tilly? The nearest point of her skin to the camera in every frame, and the frames where that is nearer than so many metres (3), with Hob's own way to it"""
import sys, json, numpy as np
J = json.load(open(sys.argv[1])); lim = float(sys.argv[2]) if len(sys.argv) > 2 else 3; bad = 0
Q = []
for m in ('tilly', 'tillyhead'): z = dict(np.load(f'out/{m}.npz')); B = json.loads(str(z['bones'])); Q.append((np.array([b[2:5] for b in B], float), z['v'], z['ix'], z['w']))
for f in J:
    if not f.get('bones'): continue
    M = np.array(f['bones'], float).reshape(-1, 4, 3).transpose(0, 2, 1); A = M[:, :, :3]; eye = np.array(f['eye'], float); d = 1e9; hob = np.array(f['hob'], float); between = 0
    for R0, v, ix, w in Q: o = M[:, :, 3] - np.einsum('bij,bj->bi', A, R0); near = np.linalg.norm(M[:, :, 3] - eye, axis=1); P = np.einsum('vkij,vk,vj->vi', A[ix], w, v) + np.einsum('vki,vk->vi', o[ix], w); d = min(d, np.linalg.norm(P - eye, axis=1).min()); q = P - eye; u = hob - eye; L = np.linalg.norm(u); u = u / L; t = q @ u; between += int(((t > .5) & (t < L - 2) & (np.linalg.norm(q - t[:, None] * u, axis=1) < .9)).sum())
    if between and f.get('climb', 1): print(f.get('name'), 'her skin between camera and Hob', between)
    if d < lim: bad += 1; print(f.get('name'), 'camera %.1f m from her skin' % d)
print(len(J), 'frames,', bad, 'too near')
