// Six legs that carry a heavy body. The body glides, almost level; under it the legs lift, reach and plant one after another, a wave from the back to the front on each side, so that at least three always stand.
// A shoe stands on one spot of the floor until it is lifted. Nobody has to say "walk": it follows from how B.root moves and turns.
import * as THREE from 'three'; import { damp, sm, limb, eu, Spring } from './pose.js'; const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, max, min, hypot, atan2, PI } = Math;
const P = new V3(), T = new V3(), a = new V3(), qA = new Q4(), qB = new Q4(), qF = new Q4(), inv = new THREE.Matrix4(), wrap = d => atan2(sin(d), cos(d));
const SWING = .38, REACH = .46;      // the part of a stride a leg is in the air; how far a shoe may be left behind before it must come along
export class Legs {
  constructor(B) {
    const j = B.b; this.B = B; this.L = []; if (j.shin0L) for (let i = 0; i < 3; i++) for (const [n, x] of [['L', 1], ['R', -1]]) { const leg = j[`leg${i}${n}`], shin = j[`shin${i}${n}`], foot = j[`foot${i}${n}`]; this.L.push({ i, x, leg, shin, foot, rest: foot.r.clone(), pole: new V3(shin.l.x, .55, shin.l.z * .8).normalize(), off: ((2 - i) / 3 + (x > 0 ? 0 : .5)) % 1, p: new V3(), from: new V3(), was: new V3(), v: new V3(), yaw: 0, y0: 0, u: -1, h: 0, out: 0, pitch: 0 }); }
    this.ph = 0; this.go = this.run = this.fz = this.fx = this.az = this.ax = this.turn = this.W = this.v = 0; this.T = 0; this.vl = new V3(); this.fresh = true; this.hang = 0;
    this.sink = new Spring(55, 9); this.roll = new Spring(26, 6.5); this.nod = new Spring(26, 6.5); this.side = new Spring(26, 7);      // weight: slow, and always a little late
  }
  // first: where the shoes are. up: he hangs. ride: the floor goes with him. tuck: how far apart he stands, 1 is his own way. high: how much higher than usual he carries himself, on tiptoe
  before(dt, { up, ride, cross, tuck = 1, high = 0 } = {}) {
    this.tuck = tuck; this.high = high;
    const m = this.B.root.elements, yaw = atan2(m[8], m[10]); this.T += dt; if (this.fresh || hypot(m[12] - this.x, m[13] - this.y, m[14] - this.z) > .6 || abs(wrap(yaw - this.yaw)) > .9) { this.fresh = false; this.x = m[12]; this.y = m[13]; this.z = m[14]; this.yaw = yaw; this.v = this.turn = this.go = 0; this.vl.set(0, 0, 0); for (const f of this.L) this.home(f, yaw); }
    if (dt <= 1e-6) return; const dx = m[12] - this.x, dz = m[14] - this.z, dy = m[13] - this.y, dw = wrap(yaw - this.yaw); this.x = m[12]; this.y = m[13]; this.z = m[14]; this.yaw = yaw; const loose = up || ride || abs(dy) / dt > .5;
    // speed as he feels it: ahead and to the side
    const s = sin(yaw), c = cos(yaw), vz = loose ? 0 : (dx * s + dz * c) / dt, vx = loose ? 0 : (dx * c - dz * s) / dt, oz = this.vl.z, ox = this.vl.x; this.vl.z = damp(oz, vz, 12, dt); this.vl.x = damp(ox, vx, 12, dt); this.az = damp(this.az, (this.vl.z - oz) / dt, 10, dt); this.ax = damp(this.ax, (this.vl.x - ox) / dt, 10, dt); this.turn = damp(this.turn, loose ? 0 : dw / dt, 10, dt); this.v = hypot(this.vl.x, this.vl.z); const V = this.v + abs(this.turn) * .55;
    this.fz = this.v > .05 ? this.vl.z / max(this.v, .5) : 0; this.fx = this.v > .05 ? this.vl.x / max(this.v, .5) : 0; this.run = sm(1.6, 4, this.v); this.hang = damp(this.hang, up ? 1 : 0, 5, dt);
    // long, slow strides. After he has stopped the last shoes still find their place
    let off = 0, air = 0; for (const f of this.L) { this.spot(f, a); off = max(off, hypot(a.x - f.p.x, a.z - f.p.z), abs(wrap(yaw - f.yaw)) * .3); if (f.u >= 0) air = 1; } const walk = V > .14, busy = walk || off > .06 || air; this.go = damp(this.go, walk ? min(1, V / .8) : 0, walk ? 7 : 4, dt);
    const stride = .72 + .17 * min(V, 3), rate = walk ? max(.72, V / stride) : busy ? 1.05 : 0; if (busy && !this.was) this.ph = this.vl.z < -.05 ? 1 / 3 : 0; this.was = busy; if (busy) this.ph = (this.ph + dt * rate) % 1; this.W = this.ph * PI * 2;
    for (const f of this.L) {
      const w = this.spot(f, a); if (f.seen) f.v.set(damp(f.v.x, (w.x - f.was.x) / dt, 14, dt), 0, damp(f.v.z, (w.z - f.was.z) / dt, 14, dt)); f.seen = 1; f.was.copy(w);
      if (loose) { f.p.copy(w); f.yaw = yaw; f.h = f.out = 0; f.u = -1; f.pitch = damp(f.pitch, up ? .5 : 0, 5, dt); f.v.set(0, 0, 0); continue; }
      const q = (this.ph - f.off + 2) % 1, far = hypot(w.x - f.p.x, w.z - f.p.z), need = walk ? far > .04 || abs(wrap(yaw - f.yaw)) > .1 || q < .1 : far > .045 || abs(wrap(yaw - f.yaw)) > .14;
      const taut = hypot(f.rest.x - f.leg.r.x, f.leg.r.y + high - f.rest.y, hypot(f.p.x - w.x, f.p.z - w.z) * (((f.p.x - w.x) * s + (f.p.z - w.z) * c) * f.rest.z < 0 ? 0 : 1) + abs(f.rest.z * (1 - .2 * this.go) - f.leg.r.z)) > .855;      // the leg is nearly straight: it must come along now
      if (f.u < 0 && busy && need && (taut || far > REACH || q < SWING * .4 && this.L.reduce((n, g) => n + (g.u >= 0), 0) < 3)) { f.u = 0; f.from.copy(f.p); f.y0 = f.yaw; }
      if (f.u >= 0) {
        // it is peeled off the floor, carried high with the knee leading, held for a moment, and set down
        f.u = min(1, f.u + dt * max(rate, 1.05) / SWING); const u = f.u, e = sm(.10, .94, u), stand = walk ? (1 - SWING) / max(rate, .72) * .5 : 0, sp = hypot(f.v.x, f.v.z), k = min(stand, .36 / (sp + 1e-6)), G = .5 + .5 * this.go;   // ahead by half of what he will cover while it stands
        f.p.set(f.from.x + (w.x + f.v.x * k - f.from.x) * e, this.y, f.from.z + (w.z + f.v.z * k - f.from.z) * e); f.yaw = f.y0 + wrap(yaw + this.turn * stand - f.y0) * e; f.h = (.17 * sm(0, .42, u) * (1 - sm(.58, 1, u) ** 1.25)) * G; f.out = sin(PI * u) * .045 * G; f.pitch = (.62 * sm(0, .22, u) * (1 - sm(.35, .72, u)) - .26 * sm(.55, .8, u) * (1 - sm(.88, 1, u))) * G;   // toe down as it leaves, toe up as it arrives
        if (u >= 1) { f.u = -1; f.h = f.pitch = f.out = 0; this.sink.kick(-.13 * G); this.roll.kick(f.x * -.10 * G); this.tap?.(f.p, .22 + .3 * this.go); }
      } else { f.h = f.out = 0; f.p.y = this.y; const t = this.T % 3.4; f.pitch = cross && !busy && f.i === 0 && f.x < 0 && t < 1.05 ? -max(0, sin(t / .35 * PI * 2 - PI / 2) + .2) * .28 : damp(f.pitch, 0, 18, dt); }      // a cross man taps his toe
    }
    // the weight leans over the side that stands, and comes late when he sets off, turns and stops
    const g = this.go, W = this.W; this.sink.step(-.020 * g - .03 * this.run, dt); this.roll.step(-sin(W + .5) * .055 * g - this.turn * .035 - this.ax * .02, dt); this.nod.step(max(-.16, min(.16, -this.az * .045)) + this.fz * .035 + this.run * .08, dt); this.side.step(sin(W + .5) * .034 * g, dt);
  }
  home(f, yaw) { this.spot(f, f.p); f.yaw = yaw; f.u = -1; f.h = f.pitch = f.out = 0; f.seen = 0; f.v.set(0, 0, 0); }
  // where a shoe would like to be, in the world
  spot(f, out) { const r = f.rest; return out.set(r.x * this.tuck, 0, r.z * this.tuck * (1 - .2 * this.go)).applyMatrix4(this.B.root); }
  // then: the body rides on them, and the legs reach from it to the shoes
  after() {
    const o = this.B.b.root, h = this.hang; if (!this.L.length) { o.o.y = 0; return; }
    o.o.set(this.side.x, max(-.11, this.sink.x) + this.high, 0); eu(o.q, this.nod.x * .55, sin(this.W + .2) * .030 * this.go, this.roll.x);
    const R = this.B.root.elements, k = hypot(R[4], R[5], R[6]); inv.copy(this.B.root).invert(); for (const f of this.L) {
      P.copy(f.leg.l).applyQuaternion(o.q).add(o.o).add(o.l); T.copy(f.p); T.y += f.h + f.rest.y * k; T.applyMatrix4(inv); T.x += f.x * f.out; const py = wrap(f.yaw - this.yaw); if (h > .01) { const q = this.T * 7 + f.i * 1.7 + f.x; T.set(T.x + f.x * (-.16 + sin(q) * .05) * h, T.y + (-.10 + cos(q) * .07) * h, T.z + sin(q * .8 + 1) * .09 * h); }
      // when the toe goes down the ankle comes up, or the shoe would go through the floor
      T.y += abs(sin(f.pitch)) * .085; limb(f.leg, f.shin, f.foot.l, P, o.q, T, f.pole, f.pole, qA, qB); eu(qF, f.pitch, py, 0); f.foot.q.copy(qB).invert().multiply(qF);
    }
  }
}
