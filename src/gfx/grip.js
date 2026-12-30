// How Hob holds a weapon: his fist round the handle, and the weapon clear of the rest of him. Everything is measured by dev/grips.mjs
import * as THREE from 'three'; import { models } from './model.js'; import { ACTS, shown } from './moves.js'; const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { min, max, abs, hypot } = Math;
// the fist, for a weapon drawn 1.75 and 2.25 times its size. p: middle of the handle from the wrist, turn: the weapon in the hand; first finger, middle, ring: first joint, second joint; thumb
const FIST = [[1.75, { p: [-.0217, -.0105, .0313], turn: [.0877, .2555, .2473], a: [1.3938, 1.2947, 1.0454, 1.6249], b: [1.5407, 1.5021, 1.3686, 1.1063] }], [2.25, { p: [-.0240, -.0246, .0266], turn: [-.0601, .2294, .1661], a: [1.1980, 1.2641, 1.1391, 1.6656], b: [1.4237, 1.2958, 1.1717, 1.1123] }]];
const E = new THREE.Euler(), O = { p: new V3(), turn: new Q4(), a: [0, 0, 0, 0], b: [0, 0, 0, 0] };
export function fist(s) { const [[s0, A], [s1, B]] = FIST, k = min(1.3, max(-.3, (s - s0) / (s1 - s0))), m = (a, b) => a + (b - a) * k; O.p.set(...A.p.map((x, i) => m(x, B.p[i]))); O.turn.setFromEuler(E.set(...A.turn.map((x, i) => m(x, B.turn[i])))); for (let i = 0; i < 4; i++) { O.a[i] = m(A.a[i], B.a[i]); O.b[i] = m(A.b[i], B.b[i]); } return O; }
// a weapon as a heap of balls, without its handle
const HEAP = {}; export function balls(name, W = .05) {
  const id = name + W; if (HEAP[id]) return HEAP[id]; const M = models[name]; if (!M) return []; const p = M.G.attributes.position.array, C = new Map(); for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2]; if (y < .034 && z < .10 && z > -.07 && abs(x) < .07) continue; const k = `${Math.floor(x / W)},${Math.floor(y / W)},${Math.floor(z / W)}`; let c = C.get(k); if (!c) C.set(k, c = [x, y, z, x, y, z]); c[0] = min(c[0], x); c[1] = min(c[1], y); c[2] = min(c[2], z); c[3] = max(c[3], x); c[4] = max(c[4], y); c[5] = max(c[5], z); }
  return HEAP[id] = [...C.values()].map(c => ({ c: new V3((c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2), r: hypot(c[3] - c[0], c[4] - c[1], c[5] - c[2]) * .42 }));
}
// where he is thick, Dennis on his back the last: bone, middle from there, half sizes
export const THICK = [['head', [0, .165, .045], [.245, .235, .25]], ['chest', [0, .055, -.015], [.175, .19, .185]], ['hips', [0, .045, 0], [.185, .13, .17]], ['chest', [0, -.05, -.28], [.19, .19, .13]]];
// the lower end of the handle, below his fist
export const BUTT = { c: new V3(0, -.045, .005), r: .016 };
// a gill gives way: b is its tip, a where it grows, len its length, t where it would like to be, most: how far it can bend from there. Of all ways round the weapon it takes the nearest, and rather the one of a picture ago (c.was) than a new one. M: where the weapon is
const qa = new V3(), qb = new V3(), qc = new V3(), qd = new V3(), qe = new V3(), qf = new V3(), im = new THREE.Matrix4(), RINGS = [.2, .4, .65, .9, 1.2, 1.6, 2.1], AT = [.35, .7, 1, 1.25];
// more: a second thing to keep off at the same time, [M, size, list]
const im2 = new THREE.Matrix4();
export const aside = (M, size, list, more) => { im.copy(M).invert(); if (more) im2.copy(more[0]).invert(); const near = (a, u, len, im, size, list) => { let k = 0; for (const f of AT) { qa.copy(a).addScaledVector(u, len * f).applyMatrix4(im); for (const B of list) { const l = B.r * size + .095 - qa.distanceTo(B.c) * size; if (l > k) k = l; } } return k; }, into = (a, u, len) => { const k = near(a, u, len, im, size, list); return more ? Math.max(k, near(a, u, len, im2, more[1], more[2])) : k; };
  return (b, a, len, t, most, c) => {
    qb.copy(b).sub(a).normalize(); const k0 = into(a, qb, len); if (k0 < .002) { c.was = null; return false; }
    qc.copy(t).sub(a).normalize(); qd.set(qb.y, -qb.x, 0); if (qd.lengthSq() < .01) qd.set(0, qb.z, -qb.y); qd.normalize(); qe.crossVectors(qb, qd); const was = c.was; let best = 1e9; qf.copy(qb);
    const look = u => { if (u.dot(qc) < Math.cos(most)) return; const s = into(a, u, len) * 14 + .30 * (1 - u.dot(qb)) + (was ? .45 * (1 - u.dot(was)) : 0); if (s < best) { best = s; qf.copy(u); } }; if (was) look(DIR.copy(was));
    for (const r of RINGS) for (let i = 0; i < 12; i++) { const o = i * Math.PI / 6; look(DIR.copy(qb).multiplyScalar(Math.cos(r)).addScaledVector(qd, Math.sin(r) * Math.cos(o)).addScaledVector(qe, Math.sin(r) * Math.sin(o))); }
    (c.was = was || new V3()).copy(qf); b.copy(a).addScaledVector(qf, len); return true;
  }; };
const DIR = new V3();
// the arm that carries a weapon. From the pose he should have it looks for the nearest one in which the weapon goes through nothing of him: the hand moved (0 to 2), the elbow swung (3), the weapon turned (4 to 6). It starts from what it found a picture ago, so it moves on without jumps
const STEP = [.035, .035, .035, .3, .16, .16, .16], q = new V3(), d = new V3(), w = new V3(), qi = new Q4(), rv = new V3();
export class Hold {
  constructor() { this.o = new Float64Array(7); this.p = new Float64Array(7); this.b = new Float64Array(7); this.out = new Float64Array(7); this.E = new V3(); this.H = new V3(); this.off = new V3(); this.Qw = new Q4(); this.Qg = new Q4(); this.pole = new V3(); this.tgt = new V3(); this.list = []; }
  // c: { tgt, pole, from: his shoulder, arm: its length, bend(tgt, pole): works the arm out and leaves elbow in E and the hand's turn in Qw, off: from the wrist to the handle, turn: the weapon in the hand, size, balls, eggs: [place, turn, middle, half sizes], rods: [a, b, thickness], aim: 0 to 1, floor: how high it is, or null }
  put(c, o) { const t = this.tgt.copy(c.tgt); t.x += o[0]; t.y += o[1]; t.z += o[2]; t.sub(c.from); const l = t.length(); if (l > c.arm) t.multiplyScalar(c.arm / l); d.copy(t).normalize(); this.pole.copy(c.pole).applyAxisAngle(d, o[3]); t.add(c.from); c.bend(t, this.pole); const a = hypot(o[4], o[5], o[6]); if (a > 1e-6) this.Qw.premultiply(qi.setFromAxisAngle(rv.set(o[4], o[5], o[6]).divideScalar(a), a)); this.H.copy(t); this.Qg.copy(this.Qw).multiply(c.turn); this.off.copy(c.off).applyQuaternion(this.Qw).add(t); }
  cost(c, o) {
    this.put(c, o); let s = 0; const L = this.list, z = c.size; while (L.length < c.balls.length) L.push(new V3()); c.balls.forEach((B, i) => L[i].copy(B.c).multiplyScalar(z).applyQuaternion(this.Qg).add(this.off));
    const n = c.balls.length; for (const [P, Q, m, r] of c.eggs) { qi.copy(Q).invert(); for (let i = 0; i < n; i++) { const R = c.balls[i].r * z + .018; q.copy(L[i]).sub(P); if (q.lengthSq() > .36) continue; q.applyQuaternion(qi); const l = hypot((q.x - m[0]) / (r[0] + R), (q.y - m[1]) / (r[1] + R), (q.z - m[2]) / (r[2] + R)); if (l < 1) { const k = (1 - l) * (min(r[0], r[1], r[2]) + R); s += k * k; } } }
    const rod = (a, b, r, u1 = 1) => { d.copy(b).sub(a); const l2 = d.lengthSq() + 1e-9; for (let i = 0; i < n; i++) { q.copy(L[i]).sub(a); const u = max(0, min(u1, q.dot(d) / l2)), k = c.balls[i].r * z + r - q.addScaledVector(d, -u).length(); if (k > 0) s += k * k; } };
    rod(c.from, this.E, .070); rod(this.E, this.H, .048, .62); for (const [a, b, r] of c.rods) rod(a, b, r);
    if (c.floor !== null) for (let i = 0; i < n; i++) { const k = c.balls[i].r * z + c.floor + .01 - L[i].y; if (k > 0) s += k * k; }
    const b = this.b, u = (i, k) => { let e = 0; for (let n = i; n < i + 3; n++) e += (o[n] - b[n]) ** 2 + .15 * o[n] * o[n]; return e * k; }; this.deep = s; return s * 900 + u(0, 2.5) + ((o[3] - b[3]) ** 2 + .15 * o[3] ** 2) * .015 + u(4, .10 + 2.5 * c.aim);
  }
  // leaves the arm where it ends up. It gives way quickly and comes back slowly, so that in a stride, where legs and arms come by again and again, it stays out of their way instead of shaking. swing: he throws it, his arm has to follow at once. now: he takes up this pose from one picture to the next
  run(c, dt, now) {
    const o = this.o, p = this.p, b = this.b, out = this.out; if (now) o.fill(0); else { const k = Math.exp(-dt * (this.swing ? 34 : 1.1 + 6 * c.aim)); for (let i = 0; i < 7; i++) o[i] *= k; } b.set(o); let best = this.cost(c, o);
    const down = (o, e0, f, N) => { for (let n = 0; n < N; n++) { let got = false; for (let i = 0; i < 7; i++) for (const s of [1, -1]) { p.set(o); p[i] += STEP[i] * f * s; const e = this.cost(c, p); if (e < e0 - 1e-7) { e0 = e; o.set(p); got = true; break; } } if (!got) f *= .4; if (f < .02) break; } return e0; };
    if (this.deep > 2e-7) best = down(o, best, now ? 1 : max(.06, min(1, Math.sqrt(this.deep) * 16)), now ? 24 : 5);
    // stuck: the way out may lie on another side
    this.rest = (this.rest || 0) - dt; if (best > .25 && (now || this.rest < 0)) { this.rest = .02; const t = this.t ??= new Float64Array(7); for (const s of now ? SEEDS : [SEEDS[this.turn = ((this.turn || 0) + 1) % SEEDS.length]]) { t.set(s); const e = down(t, this.cost(c, t), .8, now ? 16 : 6); if (e < best * .7) { best = e; o.set(t); } } }
    const k = now ? 1 : 1 - Math.exp(-dt * SOFT); for (let i = 0; i < 7; i++) { const m = now ? 9 : STEP[i] * dt * 200; out[i] += max(-m, min(m, (o[i] - out[i]) * k)); } this.put(c, out);
  }
}
const SOFT = 50, SEEDS = [[-.12, .05, 0, 0, 0, 0, 0], [-.10, .10, .10, 0, -.5, 0, 0], [-.10, .05, .10, 0, .5, 0, 0], [-.12, .05, .05, .5, 0, -.6, 0], [-.05, .05, .15, -.5, 0, .6, 0], [-.10, 0, -.10, 0, 0, 0, .6]];

// a weapon on its way into his hand: muzzle up, its top away from his head. k: 0 as it tumbles, 1 as he will hold it, yaw: his
const cm = new THREE.Matrix4(), cq = new Q4(), cx = new V3(), cy = new V3(), cz = new V3();
export const arrive = (turn, yaw, k) => { cz.set(-Math.cos(yaw) * .35, 1, Math.sin(yaw) * .35).normalize(); cy.set(-Math.cos(yaw), 0, Math.sin(yaw)); cx.crossVectors(cy, cz).normalize(); cy.crossVectors(cz, cx); return turn.slerp(cq.setFromRotationMatrix(cm.makeBasis(cx, cy, cz)), k); };
// held up for a picture of him: where the hand is (arm lengths from the shoulder), the elbow, and how the weapon is turned. prize in the air, hero on the ground
export const UP = {
  w_tacker: { prize: [0.94, 0.7, 0.45, 0.14, 0.37, 0.57, -1.44, 1.19, -1.63, -0.03, -0.0], hero: [0.82, 0.79, 0.29, -0.75, -0.5, 0.12, -1.57, -1.67, 0.45, 0, 0] },
  w_paint: { prize: [0.77, 0.61, 0.15, -0.44, 0.04, 0.22, -1.62, -1.72, 0.89, -0.01, 0.01], hero: [0.98, 0.86, -0.09, -0.35, -0.07, 0.37, -1.65, -1.75, 0.77, -0.01, -0.01] },
  w_horn: { prize: [0.87, 0.75, 0.23, -0.28, 0.4, 0.2, -1.66, -1.8, 0.79, -0.02, 0.01], hero: [0.63, 0.94, 0.43, -0.99, 0.37, 0.47, -1.57, -1.68, 0.3, 0.0, 0] },
  w_spin: { prize: [0.87, 0.75, 0.23, -0.28, 0.4, 0.2, -1.66, -1.8, 0.79, -0.02, 0.01], hero: [0.63, 0.94, 0.43, -0.99, 0.37, 0.47, -1.57, -1.68, 0.3, 0.0, 0] },
  w_bottle: { prize: [0.87, 0.75, 0.23, -0.28, 0.4, 0.2, -1.66, -1.8, 0.79, -0.02, 0.01], hero: [0.63, 0.94, 0.43, -0.99, 0.37, 0.47, -1.57, -1.68, 0.3, 0.0, 0] },
  w_two: { prize: [0.94, 0.7, 0.45, 0.14, 0.37, 0.57, -1.44, 1.19, -1.63, -0.03, -0.0], hero: [0.82, 0.79, 0.29, -0.75, -0.5, 0.12, -1.57, -1.67, 0.45, 0, 0] },
  w_toast: { prize: [0.88, 0.56, 0.15, -0.02, 0.34, -0.08, -2.01, -1.71, -0.54, -0.09, -0.01], hero: [0.95, 0.86, 0.11, -0.49, -0.07, 0.6, -1.57, -0.74, -0.25, -0.04, -0.0] },
  w_cables: { prize: [0.74, 0.77, 0.48, -0.87, 0.3, 0.38, -1.58, -1.73, 0.74, 0.0, 0], hero: [0.83, 0.88, 0.01, -0.25, 0.01, 0.31, -1.57, -1.73, 0.84, 0, 0] },
  w_hold: { prize: [0.62, 0.43, 0.34, -0.17, -0.14, 0.28, -1.18, 0.48, -0.84, -0.04, -0.04], hero: [0.7, 0.77, 0.28, -0.78, 0.0, 0.6, -1.56, 0.25, -1.45, -0.0, 0.0] },
  w_flat: { prize: [0.83, 0.7, 0.55, -0.6, -0.06, 0.28, -1.5, 0.14, -1.1, -0.01, -0.0], hero: [1, 0.68, 0.51, -0.91, -0.27, 0.08, -1.58, -1.8, 0.98, 0, 0] },
  w_piano: { prize: [0.85, 0.71, 0.54, -0.81, 0.16, 0.02, -1.71, -1.8, 0.41, -0.03, 0.0], hero: [0.96, 0.72, 0.48, -0.92, -0.52, -0.22, -1.57, -1.8, 0.51, -0.0, 0] },
  w_lamp: { prize: [0.88, 0.77, 0.5, -0.67, 0.05, 0.2, -1.59, -1.76, 0.83, -0.0, 0.01], hero: [1.0, 0.85, 0.03, -1, -0.82, 0.11, -1.57, -0.17, -0.28, 0.01, 0.0] },
  w_clam: { prize: [0.73, 0.12, 0.27, 0, 0.19, -0.23, 0.8, 0.63, 0.48, -0.34, -0.05], hero: [0.69, 0.88, 0.73, -0.06, -1.04, -0.38, -0.35, -0.33, 1.02, -0.13, 0.1] },
  w_cuckoo: { prize: [0.61, 0.48, 0.33, -0.17, -0.23, 0.22, -1.05, 0.2, -0.35, -0.15, -0.05], hero: [0.99, 0.89, 0.2, -0.45, 0.08, 0.28, -1.57, -0.78, -0.08, 0.0, 0.01] },
};
// (he cheers with it held up as on the ground)
const KEYS = { prize: .09, hero: .46, cheer: .1 }, made = {}; export const raised = (name, model) => { const u = UP[model]?.[name === 'cheer' ? 'hero' : name]; return u && ((made[model] ??= {})[name] ??= shown(ACTS[name], KEYS[name], Object.fromEntries(['ax', 'ay', 'az', 'ex', 'ey', 'ez', 'wx', 'wy', 'wz'].map((k, i) => [k, u[i]]).concat([['wf', 1], ['cu', 1], ['ab', 1]])), u[9] === undefined || name === 'cheer' ? {} : { ny: u[9], nz: u[10] }, name === 'cheer' ? { in: .34, out: .4 } : {})); };
export const forget = () => { for (const k in made) delete made[k]; };
