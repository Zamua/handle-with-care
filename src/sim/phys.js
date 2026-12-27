// What is solid. No drawing in here, so it also runs in node for the tests.
import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh';
const V3 = THREE.Vector3, ray = new THREE.Ray(), t1 = new V3(), t2 = new V3(), qi = new THREE.Quaternion(), Q4 = THREE.Quaternion, box = new THREE.Box3(), DOWN = new V3(0, -1, 0);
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
  constructor(W) { this.st = new Solid(W.arr(Float32Array, W.J.col.p).slice(), W.arr(Uint8Array, W.J.col.l)); this.movers = []; }
  // the nearest thing along a line: where, which way it faces, which surface
  ray(o, d, far, statics) {
    let best = null; ray.origin.copy(o); ray.direction.copy(d); const h = this.st.bvh.raycastFirst(ray, THREE.DoubleSide, 0, far); if (h) best = { d: h.distance, p: h.point.clone(), n: h.face.normal.clone(), tag: this.st.tags[h.face.a / 3 | 0], mover: null };
    if (statics !== true) for (const m of this.movers) { if (!m.on || statics >= 2 && m.crate || statics === 3 && m.glass || statics === 2 && m.thru || t1.copy(m.pos).sub(o).lengthSq() > (far + m.r) ** 2) continue; ray.origin.copy(o).sub(m.pos); const c = Math.cos(-m.yaw), s = Math.sin(-m.yaw); if (m.q) { qi.copy(m.q).invert(); ray.origin.applyQuaternion(qi); ray.direction.copy(d).applyQuaternion(qi); } else if (m.yaw) { const x = ray.origin.x, z = ray.origin.z; ray.origin.x = x * c + z * s; ray.origin.z = -x * s + z * c; ray.direction.set(d.x * c + d.z * s, d.y, -d.x * s + d.z * c); } else ray.direction.copy(d); const q = m.b.bvh.raycastFirst(ray, THREE.DoubleSide, 0, best ? best.d : far); if (q && (!best || q.distance < best.d)) { const n = q.face.normal.clone(), p = q.point.clone(); if (m.q) { n.applyQuaternion(m.q); p.applyQuaternion(m.q); } else if (m.yaw) { n.applyAxisAngle(t2.set(0, 1, 0), m.yaw); p.applyAxisAngle(t2, m.yaw); } best = { d: q.distance, p: p.add(m.pos), n, tag: m.tag, mover: m }; } }
    if (best && best.n.dot(d) > 0) best.n.negate(); return best;
  }
  clear(a, b, statics = true) { const d = t2.copy(b).sub(a), l = d.length(); return l < .01 || !this.ray(a.clone(), d.clone().divideScalar(l), l - .05, statics); }
  floor(x, y, z, down = 3) { return this.ray(new V3(x, y, z), DOWN, down); }
  // moves c out of everything nearer than r
  push(c, r) {
    let hit = false; const go = b => { box.setFromCenterAndSize(c, t2.set(2 * r + .3, 2 * r + .3, 2 * r + .3)); b.bvh.shapecast({ intersectsBounds: q => q.intersectsBox(box), intersectsTriangle: t => { t.closestPointToPoint(c, t1); const d = t1.distanceTo(c); if (d < r && d > 1e-5) { hit = true; c.addScaledVector(t2.copy(c).sub(t1).divideScalar(d), r - d); } return false; } }); };
    go(this.st); for (const m of this.movers) if (m.on && t1.copy(m.pos).sub(c).lengthSq() < (r + m.r) ** 2) { c.sub(m.pos); if (m.q) c.applyQuaternion(qi.copy(m.q).invert()); else if (m.yaw) c.applyAxisAngle(t2.set(0, 1, 0), -m.yaw); go(m.b); if (m.q) c.applyQuaternion(m.q); else if (m.yaw) c.applyAxisAngle(t2.set(0, 1, 0), m.yaw); c.add(m.pos); } return hit;
  }
}
