// The two big brothers while they carry a house: what is solid about them. Every limb is a body of its own (brothers_shape.js, cut out of what one sees) and goes with the drawn bone, so Hob walks through between
// their legs, stands on whatever is flat enough and is carried along by it. The one behind wears a step on his belt and a tool chest on his back: up those one gets to the porch.
// Without a picture (tests) they stand in the pose below. place() runs in every step of the rules, pose() after every picture
import * as THREE from 'three'; import { ConvexHull } from 'three/examples/jsm/math/ConvexHull.js'; import { Mover } from '../../sim/phys.js'; import SHAPE from './brothers_shape.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { max, min, hypot } = Math, ONE = new V3(1, 1, 1), E = new THREE.Euler(0, 0, 0, 'YXZ'), q = new Q4(), a = new V3(), n0 = new V3(), A = new M4();
const POSE = { hull: [-0.076, 4.119, 0.04, 0, 0, 0, 1], pelvis: [-0.076, 2.698, -1.6, 0.02, 0, 0, 1], cab: [-0.076, 5.119, 1.79, 0.032, -0.385, 0.013, 0.922], jaw: [-0.332, 4.513, 2.043, 0.046, -0.385, 0.019, 0.922], hat: [-0.57, 6.015, 2.447, 0.032, -0.385, 0.013, 0.922], boom: [2.374, 5.719, 0.99, 0.038, -0.005, 0.056, 0.998], boom2: [3.917, 7.327, 0.069, -0.024, 0.017, 0.034, 0.999], hook: [4, 1.75, 2.95, 0, 0, 0, 1], arm: [-2.696, 5.569, 0.99, -0.108, 0.085, -0.058, 0.989], fore: [-4.179, 3.633, 0.9, -0.09, 0, 0.02, 0.996], fist: [-3.75, 1.85, 2.75, 0, 0.05, 0, 0.999], hipL: [0.944, 2.698, -1.6, -0.143, 0.018, 0.125, 0.982], hipR: [-1.096, 2.698, -1.6, -0.144, -0.008, -0.119, 0.982], kneeL: [1.796, 2.475, -0.593, -0.011, -0.015, 0.029, 0.999], kneeR: [-1.925, 2.465, -0.576, -0.007, 0.002, -0.005, 1], footL: [1.85, 0.42, -1.65, 0, 0.12, 0, 0.993], footR: [-1.85, 0.42, -1.65, 0, -0.12, 0, 0.993], rack: [-0.076, 6.519, -0.76, 0, 0, 0, 1] };
// what the one behind wears: [bone, middle x, foot, middle z, width, height, depth], from the middle of the bone. Every hold is a good 2 m above the one before, so one jump and a grab will do, and all are as wide as he is. Drawn by the kinds `tailstep` and `toolchest` (bake/dawn_gears/brothers.py)
export const WEAR = { step: ['pelvis', 0, -.49, -2.02, 2.8, .14, 2.54], tools: ['hull', 0, -.92, -2.84, 3.3, 3.44, .66], drawer: ['hull', 0, -.92, -3.62, 2.8, 1.1, .9], fill: ['hull', 0, .10, -1.95, 2.6, 1.7, 1.12] };
const PLANTED = new Set(['footL', 'footR', 'fist', 'hook']), NEAR = 26, box = (x, y, z, w, h, d) => [-1, 1].flatMap(i => [0, 1].flatMap(j => [-1, 1].map(k => new V3(x + i * w / 2, y + j * h, z + k * d / 2)))), points = L => { const P = []; for (let i = 0; i < L.length; i += 3) P.push(new V3(L[i] / 100, L[i + 1] / 100, L[i + 2] / 100)); return P; };
// a closed skin round these corners, about its own middle, and its planes
let made = null; const forms = () => made ??= [...SHAPE.map(([n, b, L]) => [n, b, points(L)]), ...Object.entries(WEAR).map(([n, [b, ...B]]) => [n, b, box(...B)])].map(([name, bone, P]) => {
  const c = P.reduce((s, p) => s.add(p), new V3()).divideScalar(P.length), T = [], F = []; for (const p of P) p.sub(c); let r = 0; for (const p of P) r = max(r, p.length()); for (const f of new ConvexHull().setFromPoints(P).faces) { let e = f.edge; const C = []; do { C.push(e.head().point); e = e.next; } while (e !== f.edge); for (let i = 1; i < C.length - 1; i++) for (const p of [C[0], C[i], C[i + 1]]) T.push(p.x, p.y, p.z); F.push([f.normal.x, f.normal.y, f.normal.z, f.constant]); }
  return { name, bone, c, r, T, F };
});
export class Brothers {
  constructor(ph, men) {
    this.men = men; this.fresh = 9; this.rel = men.map(() => Object.fromEntries(Object.entries(POSE).map(([k, p]) => [k, new M4().compose(new V3(p[0], p[1], p[2]), new Q4(p[3], p[4], p[5], p[6]).normalize(), ONE)]))); this.fix = men.map(() => ({})); this.root = men.map(() => new M4());
    this.limbs = men.flatMap((M, i) => forms().filter(f => i || !WEAR[f.name]).map(f => { const m = new Mover('carrier', .1, .1, .1, /^(claw|mast|boom|rack|jaw|hat|pipes)$/.test(f.name) ? 11 : 3, f.T), l = { i, f, m, D: new M4(), now: new M4(), old: new M4(), set: false, dt: 1 / 60 }; m.r = f.r; m.q = new Q4(); m.glass = true; m.limb = f.name; m.has = () => false; m.ride = l.D; m.at = (p, o = new V3()) => o.copy(p).applyMatrix4(l.D).sub(p).divideScalar(l.dt); ph.movers.push(m); return l; }));
  }
  // where a brother stands, as a matrix. The bones are told from there
  at(i, o) { const M = this.men[i]; return o.compose(M.pos, q.setFromEuler(E.set(M.pitch, M.yaw, 0)), ONE); }
  // after a picture: the bones as they were drawn
  pose(i, B) { const R = this.at(i, A).invert(), L = this.rel[i], X = this.fix[i]; for (const k in L) { L[k].multiplyMatrices(R, B.b[k].w); if (PLANTED.has(k)) (X[k] ??= new M4()).copy(B.b[k].w); } this.fresh = 0; }
  place(dt, H) {
    this.fresh++; this.men.forEach((M, i) => this.at(i, this.root[i])); for (const l of this.limbs) {
      const { m, f, i } = l, M = this.men[i], on = !H || hypot(H.pos.x - M.pos.x, H.pos.z - M.pos.z) < NEAR; m.on = on; if (!on) { l.set = false; continue; }
      // a hand or a foot on the ground stays there while the rest goes on
      l.old.copy(l.now); const X = this.fresh < 4 && this.fix[i][f.bone]; if (X) l.now.copy(X); else l.now.multiplyMatrices(this.root[i], this.rel[i][f.bone]); l.dt = dt || 1 / 60; if (l.set && dt > 0) l.D.copy(l.old).invert().premultiply(l.now); else l.D.identity();
      a.copy(m.pos); m.pos.copy(f.c).applyMatrix4(l.now); m.q.setFromRotationMatrix(l.now); if (l.set && dt > 0) m.vel.copy(m.pos).sub(a).divideScalar(dt); else m.vel.set(0, 0, 0); if (m.vel.lengthSq() > 400) { m.vel.set(0, 0, 0); l.D.identity(); } l.set = true;
    }
  }
  // a leg may come down where he stands: whoever is in it is set beside it, the short way
  free(H) {
    if (H.dead || H.cling || H.board) return; for (const { m, f } of this.limbs) {
      if (!m.on || a.set(H.pos.x, H.pos.y + .7, H.pos.z).distanceToSquared(m.pos) > f.r * f.r) continue; a.sub(m.pos).applyQuaternion(q.copy(m.q).invert()); let best = 1e9, N = null; for (const p of f.F) { const d = p[3] - (p[0] * a.x + p[1] * a.y + p[2] * a.z); if (d < 0) { N = null; break; } n0.set(p[0], p[1], p[2]).applyQuaternion(m.q); const l = hypot(n0.x, n0.z); if (l > .5 && d / l < best) { best = d / l; N = [n0.x / l, n0.z / l]; } }
      if (N) { H.pos.x += N[0] * (best + .31); H.pos.z += N[1] * (best + .31); }
    }
  }
}
