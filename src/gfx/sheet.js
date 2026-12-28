// A sheet of paper shown to somebody: she pinches it by its edge, the fingers flat behind it, the thumb in front, and the sheet goes wherever the hand goes. Measured by dev/sheet.mjs
import * as THREE from 'three'; const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1);
// in the frame of the hand, from the wrist: x out of the palm, y to the thumb, z along the fingers. lean: how far the fingers point away from her, edge: where the side of the sheet by her thumb is, foot: its lower edge, gap: how far in front of the fingers it lies
export const PINCH = { lean: .42, tip: -.10, yaw: -.20, edge: .006, foot: .078, gap: .034, fing: -.25, thumb: [.6, .28, 0] };
const M = new M4(), qa = new Q4(), qb = new Q4(), a = new V3(), b = new V3(), c = new V3(), one = new V3(), OUT = new M4(), IN = new M4();
const hands = new WeakMap(), pinch = (g, P) => { let q = hands.get(g); if (!q) hands.set(g, q = [new Q4(), new Q4(), new Q4()]); const H = g.H.R, F = qb.copy(H.grip).invert(); /* a turn told in the frame of the hand, as its bones want it */ const own = (q, e) => { q.setFromEuler(new THREE.Euler(...e)); q.premultiply(F).multiply(H.grip); }; own(q[0], [0, P.fing, 0]); own(q[1], P.thumb); return q; };
// g: whose hand, m: the sheet (a plane w wide and h high before its scale), at: where the palm goes, roll: how the sheet is swung in the hand
export function show(g, m, at, w, h, roll = 0, P = PINCH) {
  const q = pinch(g, P); a.set(Math.sin(P.yaw) * Math.cos(P.tip), -Math.sin(P.tip), Math.cos(P.yaw) * Math.cos(P.tip)); b.crossVectors(Y, a).normalize(); c.crossVectors(a, b); /* a: where the sheet looks, b: to its right, c: up */
  const l = P.lean + roll, s = Math.sin(l), k = Math.cos(l), y = one.copy(b).multiplyScalar(k).addScaledVector(c, s).clone(), z = c.clone().multiplyScalar(k).addScaledVector(b, -s); g.reach(at, 'R', q[2].setFromRotationMatrix(M.makeBasis(a, y, z)), false, q);
  const e = m.scale.x, H = g.H.R; OUT.makeRotationFromQuaternion(qa.copy(H.grip).invert()); /* right and up of the sheet, told in the frame of the hand */ const kl = Math.cos(P.lean), sl = Math.sin(P.lean), r = new V3(0, kl, -sl), u = new V3(0, sl, kl);
  IN.makeBasis(r, u, X); IN.setPosition(new V3(P.gap, 0, 0).addScaledVector(r, P.edge - w * e / 2).addScaledVector(u, P.foot + h * e / 2)); M.multiplyMatrices(g.b.handR.w, OUT).multiply(IN).decompose(m.position, m.quaternion, one);
}
