// The magnet boots, worn over his own: a shell on each foot and a cap on its toes (bake/rocket.py: magfoot, magtoe). The same pieces lie on their stand and fly to him in the scene in which he gets them
import * as THREE from 'three'; const V3 = THREE.Vector3, M4 = THREE.Matrix4, A = new M4(), B = new M4(), T = new M4(), V = new V3(), W = new V3(), ONE = new V3(1, 1, 1);
const PARTS = [['footL', 'magfoot'], ['footR', 'magfoot'], ['toeL', 'magtoe'], ['toeR', 'magtoe']], BONE = { foot: [.105, .105, -.012], toe: [.115, .045, .095] };
// where a piece is when the pair stands on a level spot: his feet as he was made, the sole at 0
const REST = Object.fromEntries(PARTS.map(([b]) => { const p = BONE[b.slice(0, -1)]; return [b, new M4().makeTranslation(b.endsWith('L') ? p[0] : -p[0], p[1] + .024, p[2])]; }));
export class MagBoots {
  constructor(R, Gear, hob) { this.hob = hob; this.G = { magfoot: new Gear(R, 'magfoot', 6), magtoe: new Gear(R, 'magtoe', 6) }; this.on = true; }
  begin() { for (const k in this.G) this.G[k].begin(); } end() { for (const k in this.G) this.G[k].end(); }
  worn(X, G) { const H = G.hero; if (H.tilt && !X.cam.prey && X.mode === 'play') { /* on walls and ceilings the lamps are below him: a little light of his own, from where the camera is */ V.copy(H.pos).addScaledVector(H.tilt.up, 1.8); W.copy(X.R.cam.position).sub(V).normalize(); X.fx.fill(0, V.addScaledVector(W, 1.9), '#dff2ff', 7, .7); }
    const B_ = this.hob.B; if (B_.on) for (const [b, k] of PARTS) this.G[k].add(B_.b[b].w, 1, 1, 1, 2); }
  // the pair at M. k: 0 to 1, from there on to his feet
  pair(M, k = 0) { for (const [b, n] of PARTS) { A.multiplyMatrices(M, REST[b]); if (k > 0) { const e = A.elements, f = this.hob.B.b[b].w.elements; for (let i = 0; i < 16; i++) e[i] += (f[i] - e[i]) * k; } this.G[n].add(A, 1, 1, 1, 2); } }
  dispose() { for (const k in this.G) this.G[k].dispose(); }
}
// for award(): something that flies to him
export const flying = m => ({ r: .24, on: true, S: { mesh: {} }, at(p, q, s, k = 0) { m.fly = new M4().compose(p, q, new V3(s, s, s)).multiply(T.makeTranslation(0, -.12, -.03)); m.fit = k; }, dispose() { m.fly = null; } });
