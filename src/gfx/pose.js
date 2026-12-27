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

// ---- curves through keys. rows: [time, value, value, ...]; loop: the last row runs into the first. Returns f(t, out)
export function curve(rows, loop = 0) {
  const n = rows.length, m = rows[0].length - 1, T = rows.map(r => r[0]), tan = rows.map((r, i) => {
    const a = i ? rows[i - 1] : loop ? rows[n - 1] : r, b = i < n - 1 ? rows[i + 1] : loop ? rows[0] : r, ta = i || !loop ? a[0] : a[0] - loop, tb = i < n - 1 || !loop ? b[0] : b[0] + loop, h = tb - ta || 1;
    return r.slice(1).map((x, c) => { const l = x - a[c + 1], q = b[c + 1] - x; return !loop && (l * q <= 0) ? 0 : (b[c + 1] - a[c + 1]) / h; });
  });
  return (t, out = []) => {
    if (loop) { t %= loop; if (t < 0) t += loop; } let i = n - 1; while (i > 0 && T[i] > t) i--; const j = i < n - 1 ? i + 1 : loop ? 0 : i, a = rows[i], b = rows[j];
    if (i === j || t <= T[0] && !loop) { for (let c = 0; c < m; c++) out[c] = a[c + 1]; return out; }
    const h = (j ? T[j] : T[j] + loop) - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2; for (let c = 0; c < m; c++) out[c] = h0 * a[c + 1] + h1 * h * tan[i][c] + h2 * b[c + 1] + h3 * h * tan[j][c]; return out;
  };
}
// a limb of two bones, turned in the plane its joint bends in, so that sleeves and trousers do not wring. PA, QA: where a hangs and how its parent is turned. T: where the end should be, pole: the side the joint points to, rest: the same side while the model rests. Leaves the turn of b in qB
const m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), X = new V3(), Y = new V3(), Z = new V3(), K0 = new V3(), D0 = new V3();
const basis = (out, dir, side) => { X.copy(dir).normalize(); Z.crossVectors(X, side).normalize(); Y.crossVectors(Z, X); return out.makeBasis(X, Y, Z); };
export function limb(a, b, lb, P, Q, T, pole, rest, qA, qB) {
  const A = b.l.length(), B = lb.length(); d.copy(T).sub(P); let L = d.length(); const M = (A + B) * .997, m = Math.abs(A - B) + .03; if (L > M) L = M; if (L < m) L = m; if (d.lengthSq() < 1e-9) d.set(0, -1, 0); d.normalize();
  const x = (L * L + A * A - B * B) / (2 * L), h = Math.sqrt(Math.max(0, A * A - x * x)); n.copy(pole).addScaledVector(d, -pole.dot(d)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1).addScaledVector(d, -d.z); n.normalize();
  K0.copy(d).multiplyScalar(x).addScaledVector(n, h); D0.copy(d).multiplyScalar(L).sub(K0);
  // both bones lie in the plane of d and n: their common hinge is d x n
  const turn = (q, from, to) => { u.copy(rest).addScaledVector(w.copy(from).normalize(), -rest.dot(w)); basis(m2, from, u); Z.crossVectors(d, n); X.copy(to).normalize(); Y.crossVectors(Z, X); m1.makeBasis(X, Y, Z).multiply(m2.transpose()); q.setFromRotationMatrix(m1); };
  turn(qA, b.l, K0); turn(qB, lb, D0); a.q.copy(q3.copy(Q).invert()).multiply(qA); b.q.copy(q3.copy(qA).invert()).multiply(qB); return T;
}
// ---- things that hang and trail: a row of bones whose ends are little weights in the world. o: k stiffness, d damping, air drag, g weight, lim: how far a piece may bend (radians)
const j = new V3(), t = new V3(), r = new V3(), qp = new Q4(), qt = new Q4(), qd = new Q4();
export class Chain {
  constructor(bones, tip, o) { this.o = { k: 160, d: 12, air: 1, g: 3, lim: 1, soft: 1, ...o }; this.L = bones.map((b, i) => ({ b, e: (bones[i + 1] ? bones[i + 1].l : tip).clone(), len: (bones[i + 1] ? bones[i + 1].l : tip).length(), p: new V3(), v: new V3(), t: new V3(), base: new Q4() })); this.fresh = true; }
  reset() { this.fresh = true; }
  // P, Q: where the first joint is and how its parent is turned, in the world. base(i, q): the pose it would like
  // off(p, from, length, rest, most, joint): moves the end of a joint out of what it must not go through
  step(dt, P, Q, base, s = 1, off) {
    const o = this.o, n = Math.min(4, Math.max(1, Math.ceil(dt * 110))), h = dt / n; if (dt < 1e-5) return; const jump = this.at && this.at.distanceToSquared(P) > 2.2; (this.at ??= new V3()).copy(P); if (jump) this.fresh = true;
    j.copy(P); qp.copy(Q); this.L.forEach((c, i) => {
      base(i, c.base); qt.copy(qp).multiply(c.base); t.copy(c.e).multiplyScalar(s).applyQuaternion(qt).add(j); const len = c.len * s, k = o.k * o.soft ** i;
      if (this.fresh) { c.p.copy(t); c.v.set(0, 0, 0); c.t.copy(t); } r.copy(t).sub(c.t).divideScalar(dt); const f = Math.min(1, 40 / (r.length() + 1e-6)); r.multiplyScalar(f);
      for (let q = 1; q <= n; q++) { const a = q / n, tx = c.t.x + (t.x - c.t.x) * a, ty = c.t.y + (t.y - c.t.y) * a, tz = c.t.z + (t.z - c.t.z) * a, v = c.v, p = c.p; v.x += ((tx - p.x) * k + (r.x - v.x) * o.d - v.x * o.air) * h; v.y += ((ty - p.y) * k + (r.y - v.y) * o.d - v.y * o.air - o.g) * h; v.z += ((tz - p.z) * k + (r.z - v.z) * o.d - v.z * o.air) * h; p.addScaledVector(v, h); }
      if (off && off(c.p, j, len, t, o.lim * 2.2, c)) c.v.multiplyScalar(.7);
      c.t.copy(t); u.copy(c.p).sub(j); w.copy(t).sub(j).normalize(); if (u.lengthSq() < 1e-8) u.copy(w); u.normalize(); let g = Math.acos(clamp(u.dot(w), -1, 1)); qd.setFromUnitVectors(w, u); if (g > o.lim * (off ? 2.2 : 1)) { qd.slerp(q3.identity(), 1 - o.lim * (off ? 2.2 : 1) / g); u.copy(w).applyQuaternion(qd); const out = c.v.dot(k_.copy(c.p).sub(j).normalize()); c.v.addScaledVector(k_, -out * .5); c.v.multiplyScalar(.96); }
      c.p.copy(j).addScaledVector(u, len); c.v.addScaledVector(u, -c.v.dot(u) + r.dot(u)); qd.multiply(qt); c.b.q.copy(q3.copy(qp).invert()).multiply(qd); qp.copy(qd); j.copy(c.p);
    }); this.fresh = false;
  }
}
const k_ = new V3();
// x comes after something that has gone from a to b in dt seconds, k: how fast. damp() takes only b, so behind something that moves it is out by a little more after every late picture, and that shakes. This is exact for any dt
export const follow = (x, a, b, dt, k) => { const q = k * dt, e = Math.exp(-q), u = q > 1e-5 ? (1 - e) / q : 1; return x * e + a * (u - e) + b * (1 - u); };
// a soft follower with a pace of its own (s: x where it is, v how fast): it starts, stops and turns without a jolt. The same as follow(), worked out exactly for a goal that went evenly from a to b, so uneven picture times don't show. w: how quick. c: how much of the goal's pace it takes over at once; it stays 2 (1 - c) / w seconds behind
export const chase = (s, a, b, dt, w, c = 0) => { if (dt <= 1e-6) return s.x; const v = (b - a) / dt, l = -2 * (1 - c) * v / w, z = s.x - a - l, B = s.v - v + w * z, E = Math.exp(-w * dt), y = z + B * dt; s.x = b + l + y * E; s.v = v + (B - w * y) * E; return s.x; };
