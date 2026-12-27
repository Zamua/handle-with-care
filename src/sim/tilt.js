// Magnet boots. On plates of copper (tag MAG) "down" is the plate he stands on: his whole step runs in a frame of its own, laid so that the plate is a flat floor, and is turned back into the world afterwards.
// Everything outside sees H.pos and H.vel in the world, as always. Only H.yaw belongs to the frame while H.tilt is set: ask H.dir() for the way he faces. No drawing in here, it also runs in node
import * as THREE from 'three';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, min, max, abs, hypot, atan2, acos, PI } = Math, UP = new V3(0, 1, 0), a = new V3(), b = new V3(), c = new V3(), n0 = new V3(), qa = new Q4(), wrap = d => atan2(sin(d), cos(d));
export const MAG = 12;
// mid: half his height, reach: how far a plate pulls once he is off the ground's hold, pull: how far one over his head does while he stands upright, near: how much nearer the other one has to be before he falls to it, turn: how fast he turns in the air and on a plate (rad/s), snap: seconds from a floor on to a wall
export const TILT = { mid: .62, reach: 13, pull: 4.5, near: .86, turn: 8.5, bend: 14, snap: .17, wall: .62, level: .012 };
// where a frame lies: world = q * local + t
export class Frame {
  constructor() { this.q = new Q4(); this.t = new V3(); this.i = new Q4(); this.up = new V3(0, 1, 0); }
  set() { this.i.copy(this.q).invert(); this.up.set(0, 1, 0).applyQuaternion(this.q); return this; }
  out(p, o = new V3()) { return o.copy(p).applyQuaternion(this.q).add(this.t); } in(p, o = new V3()) { return o.copy(p).sub(this.t).applyQuaternion(this.i); }
  far(d, o = new V3()) { return o.copy(d).applyQuaternion(this.q); } near(d, o = new V3()) { return o.copy(d).applyQuaternion(this.i); }
  // turned by r round a spot of the world, which keeps its place in the frame
  turn(r, at) { b.copy(at).sub(this.t).applyQuaternion(r); this.q.premultiply(r).normalize(); this.t.copy(at).sub(b); return this.set(); }
  // up goes towards n by at most w. ahead: the way to roll over when it is right above him, so that he keeps his direction
  lean(n, w, at, ahead) { const d = min(1, max(-1, this.up.dot(n))), k = acos(d); if (k < 1e-5) return 0; const x = c.crossVectors(this.up, n); if (x.lengthSq() < 1e-4) x.copy(ahead).addScaledVector(this.up, -ahead.dot(this.up)); x.normalize(); this.turn(qa.setFromAxisAngle(x, min(k, w)), at); return max(0, k - w); }
  // how far it is turned on the spot, once it is level again
  get yaw() { return 2 * atan2(this.q.y, this.q.w); }
  copy(f) { this.q.copy(f.q); this.t.copy(f.t); return this.set(); }
}
// what is solid, seen from a frame
export class Tilted {
  constructor(ph, F) { this.real = ph; this.F = F; this.o = new V3(); this.d = new V3(); this.movers = { includes: m => ph.movers.includes(m.real) }; this.seen = new Map(); }
  mover(m) { let q = this.seen.get(m); if (!q) { const F = this.F, v = new V3(), p = new V3(), at = new V3(); q = Object.create(m, { real: { value: m }, vel: { get: () => F.near(m.vel, v) }, pos: { get: () => F.in(m.pos, p) } }); if (m.at) q.at = l => F.near(m.at(F.out(l, at), v), v); this.seen.set(m, q); } return q; }
  ray(o, d, far, statics) { const F = this.F, h = this.real.ray(F.out(o, this.o).clone(), F.far(d, this.d).clone(), far, statics); if (!h) return null; F.in(h.p, h.p); F.near(h.n, h.n); if (h.mover) h.mover = this.mover(h.mover); return h; }
  clear(p, q, statics = true) { return this.real.clear(this.F.out(p), this.F.out(q), statics); }
  floor(x, y, z, down = 3) { return this.ray(new V3(x, y, z), new V3(0, -1, 0), down); }
  push(p, r) { const w = this.F.out(p); if (!this.real.push(w, r)) return false; this.F.in(w, p); return true; }
}
// the way he looks, in the world
export const facing = (H, o = new V3()) => { o.set(sin(H.yaw), 0, cos(H.yaw)); return H.tilt ? H.tilt.far(o, o) : o; };
export const upOf = H => H.tilt ? H.tilt.up : UP;
// a stick pushed under a camera that may stand anyhow: x, z and the way he faces, on the plate he stands on
export function steer(H, right, ahead, above, x, y) {
  const F = H.tilt, f = F ? F.near(ahead, a) : a.copy(ahead); if (hypot(f.x, f.z) < .25) { const u = F ? F.near(above, b) : b.copy(above); f.addScaledVector(u, f.y < 0 ? 1 : -1); } f.y = 0; f.normalize(); const face = atan2(f.x, f.z), r = F ? F.near(right, b) : b.copy(right); const s = r.x * -f.z + r.z * f.x < 0 ? -1 : 1; return { x: f.x * -y - f.z * x * s, z: f.z * -y + f.x * x * s, face };
}
// the same under a camera that turns after him: C is its frame (or nothing), yaw the way it looks in there. Its floor is folded on to his, so straight on stays straight on while it is still coming round
export function follow(H, C, yaw, x, y) {
  const F = H.tilt, d = a.set(-sin(yaw), 0, -cos(yaw)), up = C ? C.up : UP, to = F ? F.up : UP; if (C) C.far(d, d); if (up.dot(to) < -.98) { d.addScaledVector(to, -d.dot(to)).normalize(); } else d.applyQuaternion(qa.setFromUnitVectors(up, to)); if (F) F.near(d, d); d.y = 0; d.normalize(); return { x: -d.x * -y + d.z * x, z: -d.z * -y - d.x * x, face: atan2(-d.x, -d.z) };
}
// upright again at once: whatever takes hold of him (a rail, a ring, a scene) needs him so. Nothing of him but his turn changes
export function level(H) {
  const F = H.tilt; if (!F) return; const d = facing(H, new V3()), y = H.pos.y - F.in(H.pos, a).y; if (hypot(d.x, d.z) < .1) d.copy(F.up); H.tilt = null; H.yaw = atan2(d.x, d.z); H.apex += y; if (F.up.y < .7) { H.pos.addScaledVector(F.up, TILT.mid); H.pos.y -= TILT.mid; if (H.st === 'ground') { H.st = 'air'; H.kind = 'fall'; } } H.gnd = null; H.snap = null; H.cling = null; H.emit('level', {});
}
const isMag = h => !!h && h.tag === MAG && (!h.mover || h.mover.mag !== false);
// which way is up for him now? Plates count while they are switched on
function want(G, H, F) {
  const up = F ? F.up : UP, ph = G.ph, m = a.copy(H.pos).addScaledVector(up, TILT.mid).clone(), down = n0.copy(up).negate().clone();
  if (H.st === 'ground') { // the middle of what lies under him, so that a bend is smooth
    const s = new V3(), x = new V3(cos(H.yaw), 0, -sin(H.yaw)), z = new V3(sin(H.yaw), 0, cos(H.yaw)); if (F) { F.far(x, x); F.far(z, z); } let on = 0, k = 0; for (const [u, v] of [[0, 0], [0, .34], [0, -.34], [.26, 0], [-.26, 0]]) { const h = ph.ray(b.copy(m).addScaledVector(x, u).addScaledVector(z, v).clone(), down, TILT.mid + .55); if (!h) continue; k++; if (isMag(h) && h.n.dot(up) > .3) { s.add(h.n); on++; } else if (!u && !v && up.y < .8) return { n: UP, off: true }; }
    if (on) return { n: s.normalize(), on: true }; return { n: UP, off: up.y < .8, none: !k };
  }
  // in the air: the plate below him, or the one over his head once it is the nearer one
  const side = new V3(cos(H.yaw), 0, -sin(H.yaw)); if (F) F.far(side, side); const at = o => ph.ray(b.copy(m).addScaledVector(side, o).clone(), down, TILT.reach), lo = at(0) || at(.2) || at(-.2), hi = ph.ray(m.clone(), up.clone(), F ? TILT.reach : TILT.pull), L = isMag(lo) ? lo.d : 1e9, U = isMag(hi) ? hi.d : 1e9, base = lo ? lo.d : 1e9;
  if (H.flip) { const q = H.flip; if (q.t > G.time && (L < 1e9 || U < 1e9)) return { n: q.n, on: true }; H.flip = null; }
  // ordinary ground closer under him than any plate: he lands there
  if (F && up.y < .98) { const g = ph.ray(m.clone(), new V3(0, -1, 0), 1); if (g && !isMag(g) && g.n.y > .8 && g.d < base) return { n: UP }; }
  if (U < 1e9 && U < base * TILT.near) { H.flip = { n: hi.n.clone(), t: G.time + .5 }; return { n: H.flip.n, on: true }; } if (L < 1e9) return { n: lo.n.clone(), on: true }; return { n: UP, off: up.y < .8 };
}
// a wall of copper in front of his feet or his belly while he moves towards it
function wall(G, H, F) {
  const up = F ? F.up : UP, v = b.copy(H.vel).addScaledVector(up, -H.vel.dot(up)), l = v.length(); if (l < 1.2) return null; v.divideScalar(l); const d = v.clone(), o = a.copy(H.pos).addScaledVector(up, H.st === 'ground' ? .5 : TILT.mid).clone(), h = G.ph.ray(o, d, TILT.wall); return (isMag(h) || F && h && up.y < .72 && h.n.y > .8) && h.n.dot(up) < .72 && h.n.dot(d) < -.35 ? { h, d, l } : null;
}
// one step of his with the boots on
export function bootStep(G, dt, I) {
  const H = G.hero; H.magnet = true; const tied = H.rail || H.hook || H.turn || H.lost || H.chute || H.board || H.seat; if (tied) { level(H); return H.step(dt, I); } let F = H.tilt; if (H.lock && !F) return H.step(dt, I);
  if (H.snap) return snapStep(H, dt); if (H.cling) return F ? inside(G, H, F, dt, I) : H.step(dt, I);
  const w = !H.dead && !H.lock && wall(G, H, F); if (w) { startSnap(H, w); return snapStep(H, dt); }
  const t = want(G, H, F), up = F ? F.up : UP; if (!F && t.n.dot(UP) > 1 - 1e-4) return H.step(dt, I); if (!F) F = H.tilt = new Frame();
  // off the edge of a plate, or it went dead under him
  if (t.off && H.st === 'ground') { H.leave('fall'); H.jumps = 1; } const air = H.st !== 'ground', at = a.copy(H.pos).addScaledVector(up, air ? TILT.mid : 0).clone(), rest = F.lean(t.n, dt * (air ? TILT.turn : TILT.bend), at, facing(H, new V3())), v0 = F.near(H.vel, b).y; H.up1 = t.n; inside(G, H, F, dt, I);
  // the pull goes to where down will be, not to where his feet point while he turns
  if (air && rest > .02 && H.st === 'air' && H.tilt) { const k = F.near(H.vel, b).y - v0; if (k < 0 && !H.gliding) { H.vel.addScaledVector(F.up, -k).addScaledVector(t.n, k); } }
  if (H.tilt && rest < TILT.level && t.n.dot(UP) > 1 - 1e-4 && !H.cling && !H.m) settle(H);
}
// the step itself, as if the plate were level ground. What it reports is told afterwards, in the world
function inside(G, H, F, dt, I) {
  const ph = H.ph, emit = H.emit, near = H.near, safe = H.safe.clone(), sy = H.safeYaw, said = [], T = F.ph ??= new Tilted(ph, F); F.in(H.pos, H.pos); F.near(H.vel, H.vel); F.in(H.safe, H.safe); H.ph = T; H.emit = (n, d) => said.push([n, d]); H.near = (p, yaw) => G.nearest(p, yaw, 3.0, 1.1, F); const may = H.may, low = H.lowY; H.may = p => may(F.out(p)); H.lowY = undefined;
  try { H.step(dt, I); } finally { H.ph = ph; H.emit = emit; H.near = near; H.may = may; H.lowY = low; H.safe.copy(safe); H.safeYaw = sy; F.out(H.pos, H.pos); F.far(H.vel, H.vel); }
  for (const [n, d] of said) { if (d?.p) d.p = F.out(d.p); emit(n, d); }
}
// level again: the frame goes, and what he remembers moves with it
function settle(H) { const F = H.tilt, y = F.yaw; H.apex += F.t.y; H.yaw = wrap(H.yaw + y); if (H.gnd?.mover?.real) H.gnd = { ...H.gnd, mover: H.gnd.mover.real }; H.tilt = null; H.flip = null; H.emit('upright', { yaw: y, t: F.t.clone() }); }
// ---- from one face on to the next: his feet swing over to it, and he runs on
function startSnap(H, { h, d, l }) {
  const F = H.tilt ??= new Frame(), up0 = F.up.clone(), n = h.n.clone(), t = d.clone().addScaledVector(n, -d.dot(n)), climb = up0.addScaledVector(n, -up0.dot(n)); const go = climb.lengthSq() > .04 ? climb.normalize().multiplyScalar(-d.dot(n)).add(t) : t; if (go.lengthSq() < .01) go.copy(climb); go.normalize();
  const f1 = new Frame().copy(F); f1.lean(n, 9, H.pos, d); const to = h.p.clone().addScaledVector(n, .01).addScaledVector(go, .30), l1 = f1.near(go, new V3()); H.snap = { t: 0, from: H.pos.clone(), to, n, v: go.multiplyScalar(min(max(l, 5), 8)), yaw: atan2(l1.x, l1.z), y0: H.yaw, d, mover: h.mover }; H.dodge = null; if (H.m && !H.m.air) H.m = null; H.gliding = false; H.emit('stick', { p: h.p.clone(), n });
}
function snapStep(H, dt) {
  const s = H.snap, F = H.tilt, k0 = s.t; s.t = min(1, s.t + dt / TILT.snap); const e = x => x * x * (3 - 2 * x), k = e(s.t), left = F.up.angleTo(s.n), w = left * min(1, (k - e(k0)) / max(1e-4, 1 - e(k0))); F.lean(s.n, w, H.pos, s.d); const p = F.in(H.pos, a).clone(); H.pos.lerpVectors(s.from, s.to, k).addScaledVector(F.up, sin(k * PI) * .10); F.t.add(b.copy(H.pos).sub(F.out(p, c))); H.yaw = s.y0 + wrap(s.yaw - s.y0) * k; H.vel.copy(s.v); H.landT += dt;
  if (s.t < 1) return; H.snap = null; H.st = 'ground'; H.kind = 'run'; H.tGnd = 0; H.jumps = 0; H.tAir = 0; H.co = .1; H.gnd = { p: H.pos.clone(), n: s.n.clone(), d: 0, tag: MAG, mover: null }; H.apex = F.in(H.pos, a).y; H.flip = null;
}
// a blow, wherever he stands: which way he is thrown is worked out on his own floor
export function struck(H, n, from, k) { const F = H.tilt; if (!F) return H.hurt(n, from, k); F.in(H.pos, H.pos); F.near(H.vel, H.vel); try { return H.hurt(n, from && F.in(from), k); } finally { F.out(H.pos, H.pos); F.far(H.vel, H.vel); } }
