"""python3 dev/sketch-mesh.py tow towbot -> /tmp/view/<name>.mesh.json: the bare shape of a model with one plain colour for each corner, no pictures. For dev/tow-sketch.mjs, to see how parts fit before the real bake on the Mac"""
import sys, os, json, multiprocessing as mp, numpy as np; H_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bake'); sys.path[:0] = [H_, H_ + '/city_models_parts']
import surfkit as sk, city_models as cm
def one(a):
    n, i = a; C = CS[n]; q = C.parts[i]; q['res'] *= 2.2; q['tris'] = q['tris'] // 2; q['disp'] = None if q['name'] not in ('waist', 'neck') else q['disp']; v, N, t, W = sk._mesh((C, i, 1.)); k = sk.Point(); k.p, k.n, k.cv, k.ao, k.h = v, N, np.zeros(len(v)), np.ones(len(v)), np.zeros(len(v)); o = q['mat'](k); c = np.clip(np.broadcast_to(o['alb'], (len(v), 3)), 0, 1); out = []
    for sg in ((1, -1) if q['both'] else (1,)):
        w = W.argmax(1); 
        if sg < 0: nm = [b[0] for b in C.bones]; sw = [nm.index(x[:-1] + {'L': 'R', 'R': 'L'}[x[-1]]) if x[-1] in 'LR' and x[:-1] + {'L': 'R', 'R': 'L'}[x[-1]] in nm else j for j, x in enumerate(nm)]; w = np.array(sw)[w]
        out.append((v * [sg, 1, 1] * 5, t if sg > 0 else t[:, ::-1], c, w, q['name']))
    return out
if __name__ == '__main__':
    CS = {n: cm.ALL[n]() for n in sys.argv[1:]}; sk_jobs = [(n, i) for n in CS for i in range(len(CS[n].parts))]
    with mp.get_context('fork').Pool(4) as P: R = P.map(one, sk_jobs, 1)
    os.makedirs('/tmp/view', exist_ok=True)
    for n in CS:
        P_, I, K, B, o, cnt = [], [], [], [], 0, {}
        for (m, _), L in zip(sk_jobs, R):
            if m == n:
                for v, t, c, w, nm in L: P_.append(v); I.append(t + o); K.append(c); B.append(w); o += len(v); cnt[nm] = len(t)
        P_ = np.concatenate(P_); json.dump(dict(p=P_.ravel().round(3).tolist(), i=np.concatenate(I).ravel().tolist(), c=np.concatenate(K).ravel().round(3).tolist(), b=np.concatenate(B).tolist(), bones=[[x[0], x[1], *(float(q) * 5 for q in x[2])] for x in CS[n].bones], e=float((P_.max(0) - P_.min(0)).max())), open(f'/tmp/view/{n}.mesh.json', 'w')); print(n, len(P_), sum(len(t) for t in I))
