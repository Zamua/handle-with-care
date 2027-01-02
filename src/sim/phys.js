// What is solid. No drawing in here, so it also runs in node for the tests.
import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh'; import { bodies } from './bodies.js';
const V3 = THREE.Vector3, ray = new THREE.Ray(), t0 = new V3(), t1 = new V3(), t2 = new V3(), t3 = new V3(), qi = new THREE.Quaternion(), Q4 = THREE.Quaternion, box = new THREE.Box3(), DOWN = new V3(0, -1, 0);
const QUADS = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], filled = ([x0, y0, z0, x1, y1, z1]) => [0, .3, .6].flatMap(k => { const d = k * Math.min(x1 - x0, y1 - y0, z1 - z0) / 2, X = [x0 + d, x1 - d], Y = [y0 + d, y1 - d], Z = [z0 + d, z1 - d], v = i => [X[i & 1], Y[i >> 1 & 1], Z[i >> 2]]; return QUADS.flatMap(([a, b, c, e]) => [a, c, b, a, e, c].flatMap(v)); });
const swap = (p, l, L) => {
  const P = [], T = [], gone = new Set(); for (const [C, tag, form] of L) { let n = 0; for (let i = 0; i < p.length; i += 9) { let all = true; for (let j = i; j < i + 9 && all; j += 3) all = C.some(c => Math.abs(c[0] - p[j]) < .07 && Math.abs(c[1] - p[j + 1]) < .07 && Math.abs(c[2] - p[j + 2]) < .07); if (all) { gone.add(i / 9); n++; } } if (n) { P.push(...form); for (let i = 0; i < form.length; i += 9) T.push(tag); } }
  const q = new Float32Array(p.length - gone.size * 9 + P.length), t = new Uint8Array(q.length / 9); let k = 0; for (let i = 0; i < l.length; i++) if (!gone.has(i)) { q.set(p.subarray(i * 9, i * 9 + 9), k * 9); t[k++] = l[i]; } q.set(P, k * 9); t.set(T, k); return [q, t];
};
class Solid { constructor(pos, tags) { const g = new THREE.BufferGeometry(), n = pos.length / 3, ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); this.bvh = new MeshBVH(g, { maxLeafSize: 6 }); this.tags = tags; const buf = this.bvh._roots[0]; this.F = new Float32Array(buf); this.S = new Uint16Array(buf); this.U = new Uint32Array(buf); this.I = g.index.array; this.X = pos; } }
// something that stands in the bake has been taken away: its corners go far below, where neither a ray nor a push finds them, and come back in a game where it still stands. at: x, z, how far around; over: everything above this height
const lift = (b, { at: [x, z, r], over }, gone) => { const X = b.X; if (!b.spot) { b.spot = []; for (let i = 0; i < X.length; i += 9) { let top = -1e9, out = 0; for (let k = i; k < i + 9; k += 3) { out = Math.max(out, Math.hypot(X[k] - x, X[k + 2] - z)); top = Math.max(top, X[k + 1]); } if (out < r && top > over) b.spot.push(i); } b.was = b.spot.map(i => [X[i + 1], X[i + 4], X[i + 7]]); } b.spot.forEach((i, n) => { for (let k = 0; k < 3; k++) X[i + 1 + k * 3] = gone ? -1e5 : b.was[n][k]; }); };
// The nearest triangle of b along ray, no further than far: its number (T), how far (D) and which way it faces (N). The same answer as raycastFirst of three-mesh-bvh, but that makes a dozen objects for every triangle on the way, and rays go out by the hundred in every step
const N = new V3(), P = new V3(), A = new V3(), B = new V3(), C = new V3(), HIT = { T: -1, D: 0 }, todo = new Uint32Array(256), TRI = new THREE.Triangle(); let ox = 0, oy = 0, oz = 0, ix = 0, iy = 0, iz = 0;
// does it meet this box within far
const meets = (F, i, far) => {
  let lo = 0, hi = far, a = (F[i] - ox) * ix, b = (F[i + 3] - ox) * ix; if (a > b) { const t = a; a = b; b = t; } if (a > lo) lo = a; if (b < hi) hi = b; a = (F[i + 1] - oy) * iy; b = (F[i + 4] - oy) * iy; if (a > b) { const t = a; a = b; b = t; } if (a > lo) lo = a; if (b < hi) hi = b;
  a = (F[i + 2] - oz) * iz; b = (F[i + 5] - oz) * iz; if (a > b) { const t = a; a = b; b = t; } if (a > lo) lo = a; if (b < hi) hi = b; return lo <= hi;
};
function cast(b, far) {
  const { F, S, U, I, X } = b, d = ray.direction, l = d.length() || 1; let n = 0; HIT.T = -1; HIT.D = far; ox = ray.origin.x; oy = ray.origin.y; oz = ray.origin.z; ix = 1 / d.x; iy = 1 / d.y; iz = 1 / d.z; if (meets(F, 0, far / l)) todo[n++] = 0;
  while (n) {
    const i = todo[--n]; if (!meets(F, i, HIT.D / l)) continue; if (S[i * 2 + 15] === 0xffff) {
      for (let k = U[i + 6], e = k + S[i * 2 + 14]; k < e; k++) { const p = I[k * 3] * 3, q = I[k * 3 + 1] * 3, r = I[k * 3 + 2] * 3; A.set(X[p], X[p + 1], X[p + 2]); B.set(X[q], X[q + 1], X[q + 2]); C.set(X[r], X[r + 1], X[r + 2]); if (!ray.intersectTriangle(A, B, C, false, t0)) continue; const D = ray.origin.distanceTo(t0); if (HIT.T < 0 ? D <= HIT.D : D < HIT.D) { HIT.D = D; HIT.T = I[k * 3]; P.copy(t0); THREE.Triangle.getNormal(A, B, C, N); } }
    } else { const L = i + 8, R = i + U[i + 6] * 8, x = U[i + 7], far = HIT.D / l, a = meets(F, L, far), c = meets(F, R, far); if ((x === 0 ? d.x : x === 1 ? d.y : d.z) >= 0) { if (c) todo[n++] = R; if (a) todo[n++] = L; } else { if (a) todo[n++] = L; if (c) todo[n++] = R; } }
  }
  return HIT.T >= 0;
}
// moves c out of every triangle of b nearer than r, one after the other in the order of the tree, without leaving anything behind
function shove(b, c, r) {
  const { F, S, U, I, X } = b, h = r + .15, x0 = c.x - h, y0 = c.y - h, z0 = c.z - h, x1 = c.x + h, y1 = c.y + h, z1 = c.z + h; let n = 1, hit = false; todo[0] = 0;
  while (n) {
    const i = todo[--n]; if (F[i] > x1 || F[i + 1] > y1 || F[i + 2] > z1 || F[i + 3] < x0 || F[i + 4] < y0 || F[i + 5] < z0) continue; if (S[i * 2 + 15] !== 0xffff) { todo[n++] = i + U[i + 6] * 8; todo[n++] = i + 8; continue; }
    for (let k = U[i + 6], e = k + S[i * 2 + 14]; k < e; k++) { const p = I[k * 3] * 3, q = I[k * 3 + 1] * 3, w = I[k * 3 + 2] * 3; TRI.a.set(X[p], X[p + 1], X[p + 2]); TRI.b.set(X[q], X[q + 1], X[q + 2]); TRI.c.set(X[w], X[w + 1], X[w + 2]); TRI.closestPointToPoint(c, t1); const d = t1.distanceTo(c); if (d < r && d > 1e-5) { hit = true; c.addScaledVector(t2.copy(c).sub(t1).divideScalar(d), r - d); } }
  }
  return hit;
}
// a box that may move: lifts, doors, crates that stand in the way. pos is the middle of its top. shape: other corners than those of the box, three to a triangle
export class Mover {
  constructor(id, sx, h, sz, tag = 0, shape) { this.b = new Solid(new Float32Array(shape || new THREE.BoxGeometry(sx, h, sz).translate(0, -h / 2, 0).toNonIndexed().attributes.position.array), null); this.id = id; this.tag = tag; this.pos = new V3(); this.vel = new V3(); this.on = true; this.yaw = 0; this.r = Math.hypot(sx, h, sz); this.size = [sx / 2, h, sz / 2]; }
  // a wheel: turns round an axis through a spot at w radians a second (turn, once a step). q: how it lies, for anything that is not only turned about the vertical
  spin(ax, w, c) { this.q ??= new Q4(); this.ax = ax.clone().normalize(); this.sp = w; this.c = c.clone(); this.arm = this.pos.clone().sub(c); this.a = 0; this.q0 = this.q.clone(); this.w = ax.y * w; this.at = (p, o = new V3()) => o.copy(this.ax).multiplyScalar(this.sp).cross(t1.copy(p).sub(this.c)); return this; }
  turn(dt) { this.a += this.sp * dt; this.q.setFromAxisAngle(this.ax, this.a); this.pos.copy(this.arm).applyQuaternion(this.q).add(this.c); this.q.multiply(this.q0); }
  // is this point inside, or nearer than r
  has(p, r = 0) { if (this.q) { const l = t1.copy(p).sub(this.pos).applyQuaternion(qi.copy(this.q).invert()), [w, h, d] = this.size; return this.on && l.y < r && l.y > -h - r && Math.abs(l.x) < w + r && Math.abs(l.z) < d + r; } const x = p.x - this.pos.x, z = p.z - this.pos.z, y = this.pos.y - p.y, c = Math.cos(this.yaw), s = Math.sin(this.yaw), [w, h, l] = this.size; return this.on && y > -r && y < h + r && Math.abs(x * c - z * s) < w + r && Math.abs(x * s + z * c) < l + r; }
}
export const hit = () => ({ d: 0, p: new V3(), n: new V3(), tag: 0, mover: null });
export class Phys {
  // cores: boxes [x0, y0, z0, x1, y1, z1] that fill something hollow in the bake, so that nobody slips through its skin and stays inside. With a seventh entry the box is not filled, but puts whoever gets into it out on the nearer side in z
  // recast: [[eight corners], tag, triangles]: a box of the bake that doesn't fit what is drawn there makes way for a better form. Where the bake has no such box, nothing changes
  // id: of the place, for the bodies of what the bake only draws (bodies.js)
  constructor(W, cores = [], recast = [], id) { this.st = W.solid ??= Phys.fixed(W, cores, recast, id); this.out = cores.filter(b => b[6]); this.movers = []; }
  // the same for every game in this place
  static fixed(W, cores, recast = [], id) { let p = W.arr(Float32Array, W.J.col.p), l = W.arr(Uint8Array, W.J.col.l); if (recast.length) [p, l] = swap(p, l, recast); const x = (W.more_ ??= bodies(W, id) || []), c = cores.filter(b => !b[6]).flatMap(filled), n = p.length + c.length, P = new Float32Array(n + x.length), L = new Uint8Array(P.length / 9); P.set(p); P.set(c, p.length); P.set(x, n); L.set(l); W.spent?.(); return new Solid(P, L); }
  // P.taken of a place (quay.js): gone or not. What it leaves behind is a body of its own, turned from left: [radius, height], ...
  take(t, gone) { lift(this.st, t, gone); if (!gone) return; const g = new THREE.LatheGeometry(t.left.map(p => new THREE.Vector2(...p)), 28).toNonIndexed(), m = new Mover('left', t.at[2] * 2, 1, t.at[2] * 2, t.tag, g.attributes.position.array); m.pos.set(t.at[0], t.y, t.at[1]); this.movers.push(m); }
  // the nearest thing along a line: where, which way it faces, which surface. into: hit() of the caller, filled in again each time, for rays that go out in every step. back: the line meets it from behind, so it comes out of something solid there. Pass it where nobody keeps the answer
  ray(o, d, far, statics, into) {
    let best = null; ray.origin.copy(o); ray.direction.copy(d); if (cast(this.st, far)) { best = into || hit(); best.d = HIT.D; best.p.copy(P); best.n.copy(N); best.tag = this.st.tags[HIT.T / 3 | 0]; best.mover = null; }
    if (statics !== true) for (const m of this.movers) { if (!m.on || statics >= 2 && m.crate || statics === 3 && m.glass || statics === 2 && m.thru || t1.copy(m.pos).sub(o).lengthSq() > (far + m.r) ** 2) continue; ray.origin.copy(o).sub(m.pos); const c = Math.cos(-m.yaw), s = Math.sin(-m.yaw); if (m.q) { qi.copy(m.q).invert(); ray.origin.applyQuaternion(qi); ray.direction.copy(d).applyQuaternion(qi); } else if (m.yaw) { const x = ray.origin.x, z = ray.origin.z; ray.origin.x = x * c + z * s; ray.origin.z = -x * s + z * c; ray.direction.set(d.x * c + d.z * s, d.y, -d.x * s + d.z * c); } else ray.direction.copy(d); if (cast(m.b, best ? best.d : far) && (!best || HIT.D < best.d)) { best ??= into || hit(); const { n, p } = best; n.copy(N); p.copy(P); if (m.q) { n.applyQuaternion(m.q); p.applyQuaternion(m.q); } else if (m.yaw) { n.applyAxisAngle(t2.set(0, 1, 0), m.yaw); p.applyAxisAngle(t2, m.yaw); } p.add(m.pos); best.d = HIT.D; best.tag = m.tag; best.mover = m; } }
    if (best && (best.back = best.n.dot(d) > 0)) best.n.negate(); return best;
  }
  clear(a, b, statics = true) { const d = t2.copy(b).sub(a), l = d.length(); return l < .01 || !this.ray(a.clone(), d.clone().divideScalar(l), l - .05, statics); }
  // into true: only what stands still counts
  floor(x, y, z, down = 3, into) { return into === true ? this.ray(t3.set(x, y, z), DOWN, down, true) : this.ray(t3.set(x, y, z), DOWN, down, undefined, into); }
  // what drives (full) is solid all through: met fast enough he is past its skin within one step, and from inside that would hold him in. So whoever is in there comes out on the nearest side first
  out_(m, c, r) { const [w, h, l] = m.size; if (c.y > 0 || c.y < -h || Math.abs(c.x) >= w || Math.abs(c.z) >= l) return false; if (w - Math.abs(c.x) < l - Math.abs(c.z)) c.x = (c.x < 0 ? -1 : 1) * (w + r); else c.z = (c.z < 0 ? -1 : 1) * (l + r); return true; }
  // the vehicle this point is in
  within(p) { for (const m of this.movers) if (m.full && m.has(p)) return m; return null; }
  // moves c out of everything nearer than r
  push(c, r) {
    let hit = false; for (const o of this.out) { const x0 = o[0], y0 = o[1], z0 = o[2], x1 = o[3], y1 = o[4], z1 = o[5]; if (c.x > x0 && c.x < x1 && c.y > y0 && c.y < y1 && c.z > z0 && c.z < z1) { c.z = c.z - z0 < z1 - c.z ? z0 - r : z1 + r; hit = true; } }
    if (shove(this.st, c, r)) hit = true;
    for (const m of this.movers) if (m.on && t1.copy(m.pos).sub(c).lengthSq() < (r + m.r) ** 2) { c.sub(m.pos); if (m.q) c.applyQuaternion(qi.copy(m.q).invert()); else if (m.yaw) c.applyAxisAngle(t2.set(0, 1, 0), -m.yaw); if (m.full && this.out_(m, c, r)) hit = true; if (shove(m.b, c, r)) hit = true; if (m.q) c.applyQuaternion(m.q); else if (m.yaw) c.applyAxisAngle(t2.set(0, 1, 0), m.yaw); c.add(m.pos); } return hit;
  }
}
