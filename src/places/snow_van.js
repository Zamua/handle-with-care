// The van arrives on Whistle Mountain: out of the great door, sideways over the snow and nose first into a drift, which gives way (src/gfx/snowbank.js). It stays there for the rest of the level.
// Every step is 1/60 s and nothing in it is left to chance, so the same van lies in the same hole after a skip and after a reload. The film (snow_film.js) only says when it runs and when it is seen.
import * as THREE from 'three'; import { SnowBank, noise } from '../gfx/snowbank.js'; import { Ride } from '../gfx/ride.js';
const { sin, cos, min, max, abs, PI, exp, hypot, atan2 } = Math, V3 = THREE.Vector3, v = (x = 0, y = 0, z = 0) => new V3(x, y, z), E = new THREE.Euler(), Q = new THREE.Quaternion(), ONE = v(1, 1, 1), clamp = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, S = 1 / 60, C = '#dbe7ff';
// where the drift lies, where the van comes to rest [x, z, nose], when its nose is in the snow, when it stands
const HEAP = [28.0, 98.5, 2.5, 2.0], REST = [29.75, 95.9, -.62], HIT = 1.36, STAND = 2.05, WHEELS = [[-.96, -.70], [.70, .96]].flatMap(([a, b]) => [[a, b, .02, .85, 1.65], [a, b, .02, -1.65, -.85]]), HULL = [[-.86, .86, .34, -1.95, 2.02]];
const LAND = 3.25;       // a lump that was thrown up comes down on the roof
// where it lies in the end, for the rules: x, y, z, nose in degrees, no wall beside it, nose down and leaning over (as pose() leaves it on level ground)
export const LIES = [29.752, 106.13, 95.729, REST[2] * 180 / PI, 0, [.131, .091]];
export class VanCrash {
  constructor({ R, stage, hob, act, fx, snd, eye }) { Object.assign(this, { R, stage, act, fx, snd, eye }); this.ride = new Ride({ R, stage, hob, act, fx }); this.ground = () => 106; this.bank = new SnowBank(R, [21.6, 82.5, 36.4, 104.6], .125, () => 106, () => 0, 110); this.on = false; }
  // the floor of the level is known only now, and it is the same in every new game: the snow is laid out once. Without what stands on it, or the solid van would lie under itself
  fit(ph) { if (this.fitted === ph) return; this.fitted = ph; const f = (x, z) => ph.ray(v(x, 107.4, z), v(0, -1, 0), 4, true)?.p.y ?? 106, B = this.bank, { nx, nz, c, x0, z0 } = B; this.ground = f; if (!this.laid) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * c, z = z0 + j * c, k = j * nx + i, e = 7 * (1 - hypot((x - 29) / 7.4, max(0, abs(z - 93.4) - 4.6) / 6.6)) - 1.7 * noise(x * .8 + 2, z * .8) - .5 * noise(x * 2.6, z * 2.6), d = hypot((x - HEAP[0]) / HEAP[2] * .85, (z - HEAP[1]) / HEAP[2]); B.g[k] = f(x, z) - .03; B.h0[k] = B.g[k] + (.13 + .06 * noise(x * .7, z * .7)) * sm(0, 1.1, e) + HEAP[3] * exp(-(d ** 2.6) * 1.1) * (.82 + .30 * noise(x * .8 + 4, z * .8)) + .55 * exp(-(((x - 25.6) / 1.5) ** 2) - ((z - 100.4) / 1.3) ** 2); } this.start(); this.laid = true; this.end(); }
  start() { this.bank.reset(); this.t = 0; this.done = false; this.den = null; this.spin = 0; this.said = new Set(); this.puff = 0; this.y = this.at(0).y; this.big = null; this.pose(0); }
  // where its middle is t seconds after the door. It slides: the nose points where it wants, the van goes where it must
  at(t) {
    const u = min(t, STAND), x0 = 32, z0 = 77.2, V = 12.6, tb = HIT, L = V * tb, s = u < tb ? V * u : L + V * .245 * (1 - exp(-(u - tb) / .245 * 1.0)), D = L + V * .245, k = clamp(s / D), side = sm(.45, 1, k), x = x0 + (REST[0] - x0) * side, z = z0 + (REST[1] - z0) * k;
    const w = -.42 * sm(.40, .85, u) + .78 * sm(.72, 1.18, u) - .98 * sm(1.0, HIT + .55, u); return { x, z, w: w / (-.62) * REST[2], v: u < tb ? V : V * exp(-(u - tb) / .245), y: 106 };
  }
  pose(t) {
    const q = this.at(t), g = this.ground, h = t - HIT, f = [sin(q.w), cos(q.w)], a = g(q.x + f[0] * 1.25, q.z + f[1] * 1.25), b = g(q.x - f[0] * 1.25, q.z - f[1] * 1.25), rest = sm(0, .5, h);
    // the tail comes up, stands for a moment, drops, bounces once
    const kick = h < 0 ? 0 : h < .34 ? .46 * sin(h / .34 * PI / 2) : h < .52 ? .46 : h < .86 ? .46 * (1 - ((h - .52) / .34) ** 2) : h < 1.16 ? .085 * sin((h - .86) / .30 * PI) : 0, still = sm(LAND, LAND + .08, t) * (1 - .55 * sm(LAND + .08, LAND + .5, t));
    const pitch = atan2(b - a, 2.5) + (t < HIT ? sin(t * 23) * .012 : 0) + kick + .115 * rest + .035 * still, roll = (t < HIT ? sin(t * 9) * .05 + .10 * sm(.5, .8, t) * (1 - sm(.9, 1.2, t)) : 0) + .10 * sm(.1, 1, h) - .02 * still + (this.jolt || 0) * .05, y = (a + b) / 2 + (t < .32 ? .55 * (1 - (t / .32) ** 2) : abs(sin(t * 14)) * .035 * (1 - rest)) + kick * 1.15 + .16 * rest - .07 * still - (this.jolt || 0) * .12;
    this.x = q.x; this.z = q.z; this.w = q.w; this.v = q.v; const r = this.stage.van.root; r.compose(v(q.x, y, q.z), Q.setFromEuler(E.set(pitch, q.w, roll, 'YXZ')), ONE); this.lift = kick; return r;
  }
  once(n, t) { if (this.t < t || this.said.has(n)) return false; this.said.add(n); return true; }
  // one step of 1/60 s. loud: with sounds and powder, that is: when somebody watches
  one(loud) {
    const o = this.t; this.t += S; const t = this.t, B = this.bank, M = this.pose(t), { fx, snd } = this, cam = this.eye(), vx = (this.at(t).x - this.at(o).x) / S, vz = (this.at(t).z - this.at(o).z) / S, rel = (x, y, z) => v(x, y, z).applyMatrix4(M), rnd = (a, b) => B.rnd(a, b);
    if (t < STAND + 1.4) { if (this.v > .02 || t < HIT) B.press(M, WHEELS, vx, vz, .16); if (this.z > 92.4) B.press(M, HULL, vx, vz, .55); } else B.slide(1, B.nx - 2, 1, B.nz - 2, t < STAND + 2.4 ? 1 : 0);
    if (t < HIT && t > .3) for (let i = 0; i < 2; i++) { const x = rnd(-1, 1) < 0 ? -.85 : .85, p = rel(x, .05, rnd(-1.4, -1)); if (rnd() < .4 && this.z > 83) B.toss(p.x, p.y + .1, p.z, vx * .25 + rnd(-1.5, 1.5), rnd(1.4, 3.4), vz * .3 + rnd(-1, 1), rnd(.05, .13)); if (loud) fx.puff(p, 1, C, .6, 3.2, .7, 1.4); }
    // into the drift: a wave of snow goes up over the nose and falls ahead and to the sides
    if (t > HIT && t < HIT + .34) { const k = 1 - (t - HIT) / .34, f = [sin(this.w), cos(this.w)]; for (let i = 0; i < 5; i++) { const s = rnd(-1.2, 1.2), p = rel(s, rnd(.5, 1.5), 2.25), out = s * rnd(1.2, 3.4), sp = rnd(1.5, 6.5) * (.5 + .5 * k); B.toss(p.x, p.y, p.z, f[0] * sp + f[1] * out, rnd(2.4, 7.2) * (.55 + .45 * k), f[1] * sp - f[0] * out, rnd(.09, .36) * (rnd() < .15 ? 1.6 : 1)); } if (loud && rnd() < .5) fx.puff(rel(rnd(-1.2, 1.2), rnd(.4, 1.6), 2.3), 1, C, .85, 6, .75, 1.7); }
    if (this.once('hit', HIT) && loud) { snd('slam', rel(0, 1, 2)); snd('snowpuff', rel(0, 1, 2)); snd('boom', rel(0, 1, 2), .5); cam.hit(.9); }
    if (this.once('drop', HIT + .84)) { for (const x of [-.9, .9]) { const p = rel(x, 0, -1.5); B.heap(p.x, p.z, .5, .10); for (let i = 0; i < 7; i++) B.toss(p.x, p.y + .15, p.z, rnd(-1.8, 1.8), rnd(1.2, 2.8), rnd(-1.8, 1.8), rnd(.05, .12)); if (loud) fx.puff(p, 3, C, .7, 3.4, .7, 1.2); } if (loud) { snd('slam', rel(0, .4, -1.6), .7); cam.hit(.35); } }
    // the biggest lump goes up high and lands on the roof
    if (this.once('big', HIT + .10)) { const p = rel(.35, 1.3, 2.4), T = LAND - this.t, q = this.stage.van.root.clone(); this.t = LAND; const to = v(.12, 2.42, .15).applyMatrix4(this.pose(LAND)); this.t = LAND - T; this.pose(this.t); this.big = B.toss(p.x, p.y, p.z, (to.x - p.x) / T, (to.y - p.y) / T + 5.25 * T, (to.z - p.z) / T, .74, () => false); }
    if (this.big && !this.big.held && t >= LAND) { const l = this.big; l.held = true; const I = new THREE.Matrix4().copy(M).invert(); l.p.set(.12, 2.42, .15); l.f = [1.25, .62, 1.15]; l.q.identity(); l.M = M; for (let i = 0; i < 9; i++) { const w = i * .7, p = rel(.12 + sin(w) * .4, 2.6, .15 + cos(w) * .4); B.toss(p.x, p.y, p.z, sin(w) * rnd(1, 2.4), rnd(1, 2.4), cos(w) * rnd(1, 2.4), rnd(.07, .17)); } if (loud) { fx.puff(rel(.1, 2.6, .1), 4, C, .6, 3, .7, 1.2); snd('snowpuff', rel(0, 2, 0)); snd('land', rel(0, 2, 0)); cam.hit(.2); } }
    // Dennis: the straps give way, and he goes on alone, over the roof and head first into the drift
    const seat = rel(0, 1.20, -2.42); if (!this.den && t < HIT + .16) { if (loud) this.ride.strap(t < HIT ? .75 + .5 * (sin(t * 31) > -.4) : .3); } else {
      if (!this.den) { const T = .98, to = v(26.7, 107.35, 99.75); this.den = { p: seat.clone(), v: v((to.x - seat.x) / T, (to.y - seat.y) / T + 5.25 * T, (to.z - seat.z) / T), t: 0, in: false }; if (loud) snd('toss', seat); }
      const d = this.den; d.t += S; if (!d.in) { d.v.y -= 10.5 * S; d.p.addScaledVector(d.v, S); if (d.t > .97) { d.in = true; B.heap(d.p.x, d.p.z, .34, -.9); for (let i = 0; i < 12; i++) { const w = i * .53; B.toss(d.p.x, d.p.y, d.p.z, sin(w) * rnd(.8, 2.2), rnd(2, 4.4), cos(w) * rnd(.8, 2.2), rnd(.06, .18)); } if (loud) { fx.puff(d.p, 5, C, .6, 3.6, .8, 1.3); snd('snowpuff', d.p); snd('metal', d.p, .5); } } }
      if (loud) { const a = this.act.den ??= { p: v(), q: new THREE.Quaternion() }; if (d.in) a.p.set(d.p.x, 90, d.p.z); else { a.p.copy(d.p); a.q.setFromEuler(E.set(PI / 2 + d.t * 7.2, this.w, 0, 'YXZ')); } }
    }
    B.tick(); if (t > LAND + 1.6) this.done = true;
  }
  step(dt) { if (this.done) return; this.acc = min(.1, (this.acc || 0) + dt); while (this.acc >= S && !this.done) { this.acc -= S; this.one(true); } }
  // as it lies there in the end
  end() { if (!this.said) this.start(); while (!this.done) this.one(false); for (let i = this.bank.L.length - 1; i >= 0; i--) if (!this.bank.L[i].held) this.bank.L.splice(i, 1); this.den = null; }
  // out of the snow comes somebody
  burst(x, z, loud = true) { const B = this.bank, y = B.at(x, z); B.heap(x, z, .8, -2.6); for (let i = 0; i < 26; i++) { const w = i * .61, r = B.rnd(.6, 2.6); B.toss(x + sin(w) * .25, y - .1, z + cos(w) * .25, sin(w) * r, B.rnd(2.2, 5.2), cos(w) * r, B.rnd(.06, .22)); } if (loud) { this.fx.puff(v(x, y, z), 4, C, .5, 4.4, .6, 1.2); this.snd('snowpuff', v(x, y, z)); } }
  // he wades through it: the snow stays open behind him
  tread(p) { const B = this.bank, i = Math.round((p.x - B.x0) / B.c), j = Math.round((p.z - B.z0) / B.c); if (i < 2 || j < 2 || i > B.nx - 3 || j > B.nz - 3 || this.foot && hypot(p.x - this.foot.x, p.z - this.foot.z) < .14) return; this.foot = p.clone(); const d = B.at(p.x, p.z) - B.g[j * B.nx + i] - .05; if (d < .02) return; B.in.fill(0); B.heap(p.x, p.z, d > .4 ? .55 : .3, -d); if (d > .35) { for (let k = 0; k < 3; k++) B.toss(p.x, p.y + min(d, .9), p.z, B.rnd(-1.4, 1.4), B.rnd(1, 2.6), B.rnd(-1.4, 1.4), B.rnd(.05, .13)); this.snd('step', p, 1); } }
  // a wheel in the air goes on turning; a knock from inside; everything drawn
  draw(dt, on) {
    const B = this.bank; B.on = on; const eye = this.eye(); if (eye) eye.over = on ? this.top ??= (x, z) => { const i = (x - B.x0) / B.c, j = (z - B.z0) / B.c; return i < 0 || j < 0 || i > B.nx - 1 || j > B.nz - 1 ? -1e9 : B.at(x, z) + .3; } : null; const r = this.ride.rack; r.begin(); if (!on) { r.end(); return; }
    this.jolt = max(0, (this.jolt || 0) - dt * 2.2); if (this.done) { this.pose(this.t); if (B.L.some(l => !l.held)) { this.a2 = min(.1, (this.a2 || 0) + dt); while (this.a2 >= S) { this.a2 -= S; B.tick(); } } }
    const van = this.stage.van; this.spin = this.t < HIT || this.t > 90 ? 0 : max(0, this.spin + dt * (this.t < HIT + .6 && !this.done ? 60 : -7.5)); this.spin = min(26, this.spin); this.turned = (this.turned || 0) + this.spin * dt; if (van.wheel) van.wheel.rear = this.turned % (PI * 2); van.flush(); r.add(van.root); r.end(); B.draw();
  }
  // the van has been pulled out: only the snow with the hole it left
  left(p, on) { const B = this.bank; if (this.out !== this.fitted) { this.out = this.fitted; this.end(); B.L.length = 0; const r = this.ride.rack; r.begin(); r.end(); } if (p) this.tread(p); B.on = on; if (on) { B.tick(); B.draw(); } }
  dispose() { const eye = this.eye(); if (eye) eye.over = null; this.bank.dispose(); this.ride.rack.dispose?.(); }
}
