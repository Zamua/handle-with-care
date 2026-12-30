// The yellow van on the move, for the scenes of every place. Its wheels turn and steer by themselves, whoever moves it (wheels, called by the Stage). Ride drives it along a curve: nose where it is going, springs under it, a jolt from every step in the ground, and where the ground ends it flies.
// strap(burn) puts Dennis into his rack on the back doors, burn: his fire, 0 to 1.6; call it every picture after the van has been moved. off() takes him out again
import * as THREE from 'three'; import { rackOf } from './rack.js'; import { damp, clamp, Spring, wrap } from './pose.js'; const { sin, cos, atan2, abs, min, max, random, hypot } = Math, V3 = THREE.Vector3, v = (x = 0, y = 0, z = 0) => new V3(x, y, z), rnd = (a, b) => a + random() * (b - a), E1 = new THREE.Euler(), ONE = v(1, 1, 1), RAD = .40, BASE = 1.25;
export function wheels(B, dt) {
  if (B.wheel && !isFinite(B.wheel.x + B.wheel.z + B.wheel.yaw + B.wheel.a + B.wheel.st)) B.wheel = null; const m = B.root.elements, w = B.wheel ??= { x: m[12], y: m[13], z: m[14], a: 0, st: 0, yaw: 0, spin: 0 }, dx = m[12] - w.x, dy = m[13] - w.y, dz = m[14] - w.z, d = dx * m[8] + dy * m[9] + dz * m[10], yaw = atan2(m[8], m[10]), dy1 = wrap(yaw - w.yaw), jump = hypot(dx, dy, dz) > 3; w.x = m[12]; w.y = m[13]; w.z = m[14]; w.yaw = yaw; if (dt < 1e-4) return;
  if (!jump) w.a = (w.a + d / RAD) % (Math.PI * 2); w.st = damp(w.st, !jump && abs(d) > .002 ? clamp(atan2(dy1 * 2 * BASE, abs(d)) * Math.sign(d), -.55, .55) : 0, 10, dt);
  for (let i = 0; i < 4; i++) B.b['w' + i].q.setFromEuler(E1.set(w.a + (i > 1 ? w.rear || 0 : 0), i < 2 ? w.st : 0, 0, 'YXZ'));   // w0 and w1 are in front. rear: what the hind wheels have turned on their own
}
export class Ride {
  constructor({ R, stage, hob, act, fx }) { Object.assign(this, { stage, hob, act, fx }); this.rack = rackOf(R, 1.3315, -2.42, .139, -2.04); this.off(); }
  rel(x, y, z) { return v(x, y, z).applyMatrix4(this.stage.van.root); } seat() { return this.rel(0, 1.20, -2.43); } tail() { return this.rel(0, 1.20, -2.80); }
  strap(burn = 0) {
    const { act, hob, fx, rack } = this, a = act.den ??= { p: v(), q: new THREE.Quaternion() }, M = this.stage.van.root, X = v(), Y = v(), Z = v(); M.extractBasis(X, Y, Z); a.p.copy(this.rel(0, 1.20, -2.42)); a.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Z, Y.clone().negate())); hob.b.dennis.s.setScalar(.001); rack.begin(); rack.add(M); rack.end(); if (!burn) return;
    const d = Z.clone().negate(), p = this.tail(); for (let i = 0; i < 5 * burn; i++) { const w = rnd(7, 14) * burn; fx.p({ x: p.x + d.x * rnd(0, .5), y: p.y + d.y * rnd(0, .5), z: p.z + d.z * rnd(0, .5), vx: d.x * w + rnd(-.8, .8), vy: d.y * w + rnd(-.8, .8), vz: d.z * w + rnd(-.8, .8), life: rnd(.12, .38), s0: .34 * burn, s1: .08, c: [1, rnd(.4, .7), .15], k: 3.5, kind: 0 }); }
    if (random() < .5) fx.p({ x: p.x + d.x * 2, y: p.y + d.y * 2, z: p.z + d.z * 2, vx: d.x * 2, vy: .5, vz: d.z * 2, life: rnd(.9, 1.8), s0: .3, s1: 1.2, c: [.55, .52, .54], k: .5, kind: 2 }, false);
  }
  off() { this.rack.begin(); this.rack.end(); if (this.act.den) { this.act.den = null; this.hob.b.dennis.s.setScalar(1); } }
  // P: points on the ground [x, z], the first where its middle stands now, the second in front of its nose. ground(x, z): how high the ground is there
  start(P, ground) { this.C = new THREE.CatmullRomCurve3(P.map(p => v(p[0], 0, p[1])), false, 'centripetal'); this.C.arcLengthDivisions = 600; this.len = this.C.getLength(); this.ground = ground; this.d = this.v = this.a = 0; this.lift = new Spring(150, 9, 0); this.dive = new Spring(90, 8, 0); this.lean = new Spring(90, 8, 0); this.F = this.B = this.yaw = undefined; this.stage.vanFly = true; }
  // speed: how fast it wants to go, grip: how quickly it gets there
  go(dt, speed, grip = 2.4) {
    const v0 = this.v; this.v += clamp(speed - this.v, -14 * dt, grip * 5 * dt); this.d = min(this.len - .1, this.d + this.v * dt); const u = this.d / this.len, at = k => this.C.getPointAt(clamp(k / this.len, 0, 1)), f = at(this.d + BASE), b = this.d < BASE ? at(0).addScaledVector(this.C.getTangentAt(0), this.d - BASE) : at(this.d - BASE), yaw = atan2(f.x - b.x, f.z - b.z), acc = dt > 1e-4 ? (this.v - v0) / dt : 0; this.a = damp(this.a, acc, 12, dt);
    // each axle by itself: it rides on the ground, and falls when that is gone
    let hit = 0; for (const [n, q] of [['F', f], ['B', b]]) { const g = this.ground(q.x, q.z), A = this[n] ??= { y: g, v: 0, on: true, g }; A.v -= 22 * dt; A.y += A.v * dt; A.on = A.y <= g + .004; if (A.on) { const up = dt > 1e-4 ? clamp((g - A.g) / dt, -9, 9) : 0; hit = max(hit, up - A.v); A.y = g; A.v = min(up, 2.5); } A.g = g; } const yf = this.F.y, yb = this.B.y, y = (yf + yb) / 2; this.air = !this.F.on && !this.B.on; if (hit > 1.2) { this.lift.kick(-min(1.6, hit * .22)); this.land?.(hit); }
    const turn = dt > 1e-4 ? wrap(yaw - (this.yaw ?? yaw)) / dt : 0; this.yaw = yaw; if (!this.air) this.lift.kick(rnd(-1, 1) * min(1, this.v / 12) * dt * 3);
    const hv = this.lift.step(0, dt), dv = this.dive.step(clamp(this.a * -.011, -.10, .10), dt), ln = this.lean.step(clamp(this.v * turn * .009, -.09, .09), dt), van = this.stage.van; this.shake = this.shake || 0;
    van.root.compose(v((f.x + b.x) / 2 + rnd(-1, 1) * this.shake, y + max(-.07, hv * .5) + rnd(-1, 1) * this.shake, (f.z + b.z) / 2), new THREE.Quaternion().setFromEuler(E1.set(atan2(yb - yf, 2 * BASE) + dv, yaw, ln, 'YXZ')), ONE); van.flush(); return this.d;
  }
}
