// The loose snow all round the turntable: The Big Plough drives through it, throws it about and gets stuck in it (src/gfx/snowbank.js). What it does to the snow stays until the fight starts again
import * as THREE from 'three'; import { SnowBank, noise } from '../gfx/snowbank.js';
const { sin, cos, hypot, abs, min, max, random } = Math, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), rnd = (a, b) => a + random() * (b - a);
// its plough, and its wheels on both sides
const HULL = [[-1.75, 1.75, .10, 2.5, 4.05], [-1.3, 1.3, .55, -3.6, 2.5], [-1.2, -.8, .02, -2.6, 2.4], [.8, 1.2, .02, -2.6, 2.4]];
export class EdgeSnow {
  constructor(R) { const deep = (x, z) => { const r = hypot(x, z), k = sm(14.1, 15.6, r) * (1 - sm(20.9, 21.6, r)), n = .72 + .56 * noise(x * .55 + 30, z * .55 + 30); return k * (.07 + .10 * noise(x * .9 + 7, z * .9 + 7) + 1.30 * sm(16.4, 20.4, r) ** 1.35 * n) * sm(2.3, 4.6, abs(x) + (r < 15 ? 9 : 0)); }; this.bank = new SnowBank(R, [-21.6, -21.6, 21.6, 21.6], .24, () => 150, deep, 110); this.acc = 0; this.fly = new Map(); this.rise = []; this.on = false; }
  get on() { return this.bank.on; } set on(v) { this.bank.on = v; }
  reset() { this.bank.reset(); this.fly.clear(); this.rise.length = 0; }
  // a piece of wall comes up out of the floor, and goes to bits again
  up(m) { this.rise.push({ m, k: 0 }); this.bank.shade(m.pos.x, m.pos.z, 1.15, [134, 152, 186]); this.bank.shade(m.pos.x, m.pos.z, .42, [84, 104, 150]); }
  each(m, r, k) { for (const o of [-.5, .5]) this.bank.heap(m.pos.x + sin(m.yaw) * o, m.pos.z + cos(m.yaw) * o, r, k); }
  gone(m, k, yaw) { const B = this.bank, i = this.rise.findIndex(q => q.m === m); if (i >= 0) this.rise.splice(i, 1); B.flat(m.pos.x, m.pos.z, 1.45); B.shade(m.pos.x, m.pos.z, 1.15, [168, 168, 168]); for (let j = 0; j < 4 + k * 9; j++) { const v = k * rnd(1, 9), w = rnd(-3, 3) * (.4 + k); B.toss(m.pos.x + rnd(-.8, .8), m.pos.y - rnd(0, .5), m.pos.z + rnd(-.8, .8), sin(yaw) * v + cos(yaw) * w, rnd(1, 3 + k * 4), cos(yaw) * v - sin(yaw) * w, rnd(.12, .22 + k * .2)); } }
  tick(dt, f, fx, lobs, balls = []) {
    const B = this.bank;
    for (let i = this.rise.length - 1; i >= 0; i--) { const q = this.rise[i], o = q.k; q.k = min(1, q.k + dt / .28); this.each(q.m, .92, (q.k - o) * .92); if (q.k >= 1) this.rise.splice(i, 1); }
    for (const q of balls) if (!this.fly.has(q)) { const l = B.toss(q.p.x, q.p.y, q.p.z, 0, 0, 0, q.r); l.held = l.ball = true; l.f = [1, 1, 1]; l.c = [.50, .64, .86]; this.fly.set(q, l); }
    // what it throws: big lumps that burst and leave a heap where they come down
    for (const q of lobs) if (q.snow && !this.fly.has(q)) { const l = B.toss(q.p.x, q.p.y, q.p.z, 0, 0, 0, 1.15); l.held = true; this.fly.set(q, l); }
    for (const [q, l] of this.fly) { l.p.copy(q.p); if (l.ball) { l.s = q.r * 1.08; l.q.premultiply(Q.setFromAxisAngle(P.set(cos(q.yaw), 0, -sin(q.yaw)), q.v * dt / max(.5, q.r))); if (balls.includes(q)) { if (random() < dt * (q.held ? 16 : 26)) fx.puff(P.set(q.p.x + rnd(-1, 1) * q.r, 150.15, q.p.z + rnd(-1, 1) * q.r), 1, '#eef4fb', .4, 1.8, .45, .5); if (random() < dt * 14) B.toss(q.p.x + rnd(-1, 1), q.p.y + rnd(-.5, 1) * q.r, q.p.z + rnd(-1, 1), rnd(-2, 2) + sin(q.yaw) * q.v * .3, rnd(1, 3), rnd(-2, 2) + cos(q.yaw) * q.v * .3, rnd(.08, .2)); continue; } } else { l.q.multiply(Q.setFromEuler(E.set(dt * 5, dt * 2, 0))); if (lobs.includes(q)) continue; } this.fly.delete(q); const i = B.L.indexOf(l); if (i >= 0) B.L.splice(i, 1); const to = q.to || q.p; if (q.to) B.heap(to.x, to.z, .95, .34); for (let k = 0; k < (l.ball ? 24 : 9); k++) B.toss(to.x + (l.ball ? rnd(-1, 1) : 0), l.ball ? 150.4 + rnd(0, 2) : 150.4, to.z + (l.ball ? rnd(-1, 1) : 0), rnd(-4, 4) * (l.ball ? 1.7 : 1), rnd(2, 5) * (l.ball ? 1.3 : 1), rnd(-4, 4) * (l.ball ? 1.7 : 1), rnd(.10, l.ball ? .5 : .26)); fx.puff(P.copy(to).setY(150.5), l.ball ? 22 : 10, '#eef4fb', l.ball ? 1.4 : 1, l.ball ? 7 : 5, l.ball ? 1 : .8, 1.4); } this.acc = min(.1, this.acc + dt);
    while (this.acc >= 1 / 60) { this.acc -= 1 / 60; B.tick(); if (!f || f.dead || f.st === 'enter' || f.y0 > .15) continue; const v = f.v || 0, turn = f.st === 'spin' ? abs(f.w || 0) * 3 : 0; if (abs(v) < .2 && turn < .5 && !this.last) continue; this.last = abs(v) >= .2 || turn >= .5;
      M.compose(P.set(f.pos.x, f.pos.y, f.pos.z), Q.setFromEuler(E.set(0, f.yaw, 0)), ONE); const V = B.press(M, HULL, sin(f.dir) * v, cos(f.dir) * v);
      if (V > .02 && (abs(v) > 5 || turn) && random() < min(.8, V * 6)) { const s = random() < .5 ? -1 : 1; P.set(s * rnd(.4, 1.8), rnd(.5, 1.1), v < 0 ? -3.6 : 3.9).applyMatrix4(M); B.toss(P.x, P.y, P.z, cos(f.yaw) * s * rnd(2, 5) + sin(f.yaw) * v * .35, rnd(2.5, 5.5), -sin(f.yaw) * s * rnd(2, 5) + cos(f.yaw) * v * .35, rnd(.10, .28)); } }
    B.draw();
  }
  // it has run into the wall: a heap goes up, some of it far back over the floor
  crash(f) { const B = this.bank, s = sin(f.yaw), c = cos(f.yaw); for (let i = 0; i < 26; i++) { const w = rnd(-2.2, 2.2), k = rnd(-7, 2.5); B.toss(f.pos.x + s * 4 + c * w, 151 + rnd(0, 1.2), f.pos.z + c * 4 - s * w, s * k + c * w * 1.6, rnd(4, 9), c * k - s * w * 1.6, rnd(.14, .5)); } }
  dispose() { this.bank.dispose(); }
}
