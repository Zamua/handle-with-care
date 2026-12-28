// What is solid. No drawing in here, so it also runs in node for the tests.
import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh'; import { bodies } from './bodies.js';
const V3 = THREE.Vector3, ray = new THREE.Ray(), t1 = new V3(), t2 = new V3(), qi = new THREE.Quaternion(), Q4 = THREE.Quaternion, box = new THREE.Box3(), DOWN = new V3(0, -1, 0);
const QUADS = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], filled = ([x0, y0, z0, x1, y1, z1]) => [0, .3, .6].flatMap(k => { const d = k * Math.min(x1 - x0, y1 - y0, z1 - z0) / 2, X = [x0 + d, x1 - d], Y = [y0 + d, y1 - d], Z = [z0 + d, z1 - d], v = i => [X[i & 1], Y[i >> 1 & 1], Z[i >> 2]]; return QUADS.flatMap(([a, b, c, e]) => [a, c, b, a, e, c].flatMap(v)); });
const swap = (p, l, L) => {
  const P = [], T = [], gone = new Set(); for (const [C, tag, form] of L) { let n = 0; for (let i = 0; i < p.length; i += 9) { let all = true; for (let j = i; j < i + 9 && all; j += 3) all = C.some(c => Math.abs(c[0] - p[j]) < .07 && Math.abs(c[1] - p[j + 1]) < .07 && Math.abs(c[2] - p[j + 2]) < .07); if (all) { gone.add(i / 9); n++; } } if (n) { P.push(...form); for (let i = 0; i < form.length; i += 9) T.push(tag); } }
  const q = new Float32Array(p.length - gone.size * 9 + P.length), t = new Uint8Array(q.length / 9); let k = 0; for (let i = 0; i < l.length; i++) if (!gone.has(i)) { q.set(p.subarray(i * 9, i * 9 + 9), k * 9); t[k++] = l[i]; } q.set(P, k * 9); t.set(T, k); return [q, t];
};
class Solid { constructor(pos, tags) { const g = new THREE.BufferGeometry(), n = pos.length / 3, ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); this.bvh = new MeshBVH(g, { maxLeafSize: 6 }); this.tags = tags; } }
// a box that may move: lifts, doors, crates that stand in the way. pos is the middle of its top. shape: other corners than those of the box, three to a triangle
export class Mover {
  constructor(id, sx, h, sz, tag = 0, shape) { this.b = new Solid(new Float32Array(shape || new THREE.BoxGeometry(sx, h, sz).translate(0, -h / 2, 0).toNonIndexed().attributes.position.array), null); this.id = id; this.tag = tag; this.pos = new V3(); this.vel = new V3(); this.on = true; this.yaw = 0; this.r = Math.hypot(sx, h, sz); this.size = [sx / 2, h, sz / 2]; }
  // a wheel: turns round an axis through a spot at w radians a second (turn, once a step). q: how it lies, for anything that is not only turned about the vertical
  spin(ax, w, c) { this.q ??= new Q4(); this.ax = ax.clone().normalize(); this.sp = w; this.c = c.clone(); this.arm = this.pos.clone().sub(c); this.a = 0; this.q0 = this.q.clone(); this.w = ax.y * w; this.at = (p, o = new V3()) => o.copy(this.ax).multiplyScalar(this.sp).cross(t1.copy(p).sub(this.c)); return this; }
  turn(dt) { this.a += this.sp * dt; this.q.setFromAxisAngle(this.ax, this.a); this.pos.copy(this.arm).applyQuaternion(this.q).add(this.c); this.q.multiply(this.q0); }
  // is this point inside, or nearer than r
  has(p, r = 0) { if (this.q) { const l = t1.copy(p).sub(this.pos).applyQuaternion(qi.copy(this.q).invert()), [w, h, d] = this.size; return this.on && l.y < r && l.y > -h - r && Math.abs(l.x) < w + r && Math.abs(l.z) < d + r; } const x = p.x - this.pos.x, z = p.z - this.pos.z, y = this.pos.y - p.y, c = Math.cos(this.yaw), s = Math.sin(this.yaw), [w, h, l] = this.size; return this.on && y > -r && y < h + r && Math.abs(x * c - z * s) < w + r && Math.abs(x * s + z * c) < l + r; }
}
export class Phys {
  // cores: boxes [x0, y0, z0, x1, y1, z1] that fill something hollow in the bake, so that nobody slips through its skin and stays inside. With a seventh entry the box is not filled, but puts whoever gets into it out on the nearer side in z
  // recast: [[eight corners], tag, triangles]: a box of the bake that doesn't fit what is drawn there makes way for a better form. Where the bake has no such box, nothing changes
  // id: of the place, for the bodies of what the bake only draws (bodies.js)
  constructor(W, cores = [], recast = [], id) { let p = W.arr(Float32Array, W.J.col.p), l = W.arr(Uint8Array, W.J.col.l); if (recast.length) [p, l] = swap(p, l, recast); const x = (W.more_ ??= bodies(W, id) || []), c = cores.filter(b => !b[6]).flatMap(filled), n = p.length + c.length, P = new Float32Array(n + x.length), L = new Uint8Array(P.length / 9); P.set(p); P.set(c, p.length); P.set(x, n); L.set(l); this.st = new Solid(P, L); this.out = cores.filter(b => b[6]); this.movers = []; }
  // the nearest thing along a line: where, which way it faces, which surface. back: the line meets it from behind, so it comes out of something solid there
  ray(o, d, far, statics) {
    let best = null; ray.origin.copy(o); ray.direction.copy(d); const h = this.st.bvh.raycastFirst(ray, THREE.DoubleSide, 0, far); if (h) best = { d: h.distance, p: h.point.clone(), n: h.face.normal.clone(), tag: this.st.tags[h.face.a / 3 | 0], mover: null };
    if (statics !== true) for (const m of this.movers) { if (!m.on || statics >= 2 && m.crate || statics === 3 && m.glass || statics === 2 && m.thru || t1.copy(m.pos).sub(o).lengthSq() > (far + m.r) ** 2) continue; ray.origin.copy(o).sub(m.pos); const c = Math.cos(-m.yaw), s = Math.sin(-m.yaw); if (m.q) { qi.copy(m.q).invert(); ray.origin.applyQuaternion(qi); ray.direction.copy(d).applyQuaternion(qi); } else if (m.yaw) { const x = ray.origin.x, z = ray.origin.z; ray.origin.x = x * c + z * s; ray.origin.z = -x * s + z * c; ray.direction.set(d.x * c + d.z * s, d.y, -d.x * s + d.z * c); } else ray.direction.copy(d); const q = m.b.bvh.raycastFirst(ray, THREE.DoubleSide, 0, best ? best.d : far); if (q && (!best || q.distance < best.d)) { const n = q.face.normal.clone(), p = q.point.clone(); if (m.q) { n.applyQuaternion(m.q); p.applyQuaternion(m.q); } else if (m.yaw) { n.applyAxisAngle(t2.set(0, 1, 0), m.yaw); p.applyAxisAngle(t2, m.yaw); } best = { d: q.distance, p: p.add(m.pos), n, tag: m.tag, mover: m }; } }
    if (best && best.n.dot(d) > 0) { best.n.negate(); best.back = true; } return best;
  }
  clear(a, b, statics = true) { const d = t2.copy(b).sub(a), l = d.length(); return l < .01 || !this.ray(a.clone(), d.clone().divideScalar(l), l - .05, statics); }
  floor(x, y, z, down = 3) { return this.ray(new V3(x, y, z), DOWN, down); }
  // moves c out of everything nearer than r
  push(c, r) {
    let hit = false; for (const [x0, y0, z0, x1, y1, z1] of this.out) if (c.x > x0 && c.x < x1 && c.y > y0 && c.y < y1 && c.z > z0 && c.z < z1) { c.z = c.z - z0 < z1 - c.z ? z0 - r : z1 + r; hit = true; }
    const go = b => { box.setFromCenterAndSize(c, t2.set(2 * r + .3, 2 * r + .3, 2 * r + .3)); b.bvh.shapecast({ intersectsBounds: q => q.intersectsBox(box), intersectsTriangle: t => { t.closestPointToPoint(c, t1); const d = t1.distanceTo(c); if (d < r && d > 1e-5) { hit = true; c.addScaledVector(t2.copy(c).sub(t1).divideScalar(d), r - d); } return false; } }); };
    go(this.st); for (const m of this.movers) if (m.on && t1.copy(m.pos).sub(c).lengthSq() < (r + m.r) ** 2) { c.sub(m.pos); if (m.q) c.applyQuaternion(qi.copy(m.q).invert()); else if (m.yaw) c.applyAxisAngle(t2.set(0, 1, 0), -m.yaw); go(m.b); if (m.q) c.applyQuaternion(m.q); else if (m.yaw) c.applyAxisAngle(t2.set(0, 1, 0), m.yaw); c.add(m.pos); } return hit;
  }
}
