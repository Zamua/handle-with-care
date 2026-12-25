// Small tools for posing bodies in code: springs, and limbs that reach for a place.
import * as THREE from 'three'; const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
export const out = t => 1 - (1 - t) ** 3, back = t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export class Spring { constructor(k = 120, d = 14, x = 0) { this.k = k; this.d = d; this.x = x; this.v = 0; } step(to, dt) { dt = Math.min(dt, .033); for (let i = 0; i < 2; i++) { this.v += ((to - this.x) * this.k - this.v * this.d) * dt / 2; this.x += this.v * dt / 2; } return this.x; } kick(v) { this.v += v; } }
const E = new THREE.Euler(0, 0, 0, 'YXZ'); export const eu = (q, x, y, z) => q.setFromEuler(E.set(x, y, z, 'YXZ'));
const u = new V3(), w = new V3(), d = new V3(), k = new V3(), n = new V3(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4();
// two bones a, b with the end c. P, Q: where a hangs and how its parent is turned (all in the body's own space). T: where c should be, pole: to which side the joint bends, end: how c is turned, or null to go along with b
export function reach(B, a, b, c, P, Q, T, pole, end) {
  const la = b.l.length(), lb = c.l.length(); d.copy(T).sub(P); let L = d.length(); const M = (la + lb) * .995; if (L > M) L = M; if (L < Math.abs(la - lb) + .02) L = Math.abs(la - lb) + .02; d.normalize(); const x = (L * L + la * la - lb * lb) / (2 * L), h = Math.sqrt(Math.max(0, la * la - x * x)); n.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); k.copy(d).multiplyScalar(x).addScaledVector(n, h);
  q1.setFromUnitVectors(u.copy(b.l).normalize(), w.copy(k).normalize()); k.negate().addScaledVector(d, L).normalize(); q2.setFromUnitVectors(u.copy(c.l).normalize(), k); a.q.copy(q3.copy(Q).invert()).multiply(q1); b.q.copy(q3.copy(q1).invert()).multiply(q2); if (end) c.q.copy(q3.copy(q2).invert()).multiply(end); else c.q.identity();
}
