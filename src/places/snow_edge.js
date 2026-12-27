// The loose snow all round the turntable: The Big Plough drives through it, throws it about and gets stuck in it (src/gfx/snowbank.js). What it does to the snow stays until the fight starts again
import * as THREE from 'three'; import { SnowBank, noise } from '../gfx/snowbank.js';
const { sin, cos, hypot, abs, min, max, random } = Math, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), rnd = (a, b) => a + random() * (b - a);
// its plough, and its wheels on both sides
const HULL = [[-1.75, 1.75, .10, 2.5, 4.05], [-1.3, 1.3, .55, -3.6, 2.5], [-1.2, -.8, .02, -2.6, 2.4], [.8, 1.2, .02, -2.6, 2.4]];
export class EdgeSnow {
  constructor(R) { const deep = (x, z) => { const r = hypot(x, z), k = sm(14.1, 15.6, r) * (1 - sm(20.9, 21.6, r)), n = .72 + .56 * noise(x * .55 + 30, z * .55 + 30); return k * (.07 + .10 * noise(x * .9 + 7, z * .9 + 7) + 1.30 * sm(16.4, 20.4, r) ** 1.35 * n) * sm(2.3, 4.6, abs(x) + (r < 15 ? 9 : 0)); }; this.bank = new SnowBank(R, [-21.6, -21.6, 21.6, 21.6], .24, () => 150, deep, 60); this.acc = 0; this.fly = new Map(); this.on = false; }
  get on() { return this.bank.on; } set on(v) { this.bank.on = v; }
  reset() { this.bank.reset(); this.fly.clear(); }
  tick(dt, f, fx, lobs) {
    const B = this.bank;
    // what it throws: big lumps that burst and leave a heap where they come down
    for (const q of lobs) if (q.snow && !this.fly.has(q)) { const l = B.toss(q.p.x, q.p.y, q.p.z, 0, 0, 0, 1.15); l.held = true; this.fly.set(q, l); }
    for (const [q, l] of this.fly) { l.p.copy(q.p); l.q.multiply(Q.setFromEuler(E.set(dt * 5, dt * 2, 0))); if (lobs.includes(q)) continue; this.fly.delete(q); const i = B.L.indexOf(l); if (i >= 0) B.L.splice(i, 1); B.heap(q.to.x, q.to.z, .95, .34); for (let k = 0; k < 9; k++) B.toss(q.to.x, 150.4, q.to.z, rnd(-4, 4), rnd(2, 5), rnd(-4, 4), rnd(.10, .26)); fx.puff(P.copy(q.to).setY(150.5), 10, '#eef4fb', 1, 5, .8, 1.4); } this.acc = min(.1, this.acc + dt);
    while (this.acc >= 1 / 60) { this.acc -= 1 / 60; B.tick(); if (!f || f.dead || f.st === 'enter' || f.y0 > .15) continue; const v = f.v || 0, turn = f.st === 'spin' ? abs(f.w || 0) * 3 : 0; if (abs(v) < .2 && turn < .5 && !this.last) continue; this.last = abs(v) >= .2 || turn >= .5;
      M.compose(P.set(f.pos.x, f.pos.y, f.pos.z), Q.setFromEuler(E.set(0, f.yaw, 0)), ONE); const V = B.press(M, HULL, sin(f.dir) * v, cos(f.dir) * v);
      if (V > .02 && (abs(v) > 5 || turn) && random() < min(.8, V * 6)) { const s = random() < .5 ? -1 : 1; P.set(s * rnd(.4, 1.8), rnd(.5, 1.1), v < 0 ? -3.6 : 3.9).applyMatrix4(M); B.toss(P.x, P.y, P.z, cos(f.yaw) * s * rnd(2, 5) + sin(f.yaw) * v * .35, rnd(2.5, 5.5), -sin(f.yaw) * s * rnd(2, 5) + cos(f.yaw) * v * .35, rnd(.10, .28)); } }
    B.draw();
  }
  // it has run into the wall: a heap goes up, some of it far back over the floor
  crash(f) { const B = this.bank, s = sin(f.yaw), c = cos(f.yaw); for (let i = 0; i < 26; i++) { const w = rnd(-2.2, 2.2), k = rnd(-7, 2.5); B.toss(f.pos.x + s * 4 + c * w, 151 + rnd(0, 1.2), f.pos.z + c * 4 - s * w, s * k + c * w * 1.6, rnd(4, 9), c * k - s * w * 1.6, rnd(.14, .5)); } }
  dispose() { this.bank.dispose(); }
}
