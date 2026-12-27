// How the Shaker moves (its rules: places/home/shaker.js). It has no eyes, so everything about it listens: two horns turn after every sound, the fists come up empty and it looks at them all the same.
// Slowly it goes on its feet. In a hurry it goes like an ape on crutches: both fists come down far ahead, the body swings through between them and lands on its feet. A fist or a boot that is on the ground stays where it is, the rest of it follows.
import * as THREE from 'three'; import { Prop, models } from './model.js'; import { eu, damp, clamp, sm, mix, reach, wrap, Spring } from './pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { sin, cos, abs, PI, max, min, hypot, atan2, sqrt, random } = Math, TAU = PI * 2, rnd = (a, b) => a + random() * (b - a), v = (x, y, z) => new V3(x, y, z), ONE = v(1, 1, 1), UP = v(0, 1, 0);
const a = v(), c = v(), n = v(), d = v(), z = v(), T = v(), pole = v(), q1 = new Q4(), q2 = new Q4(), m1 = new M4(), m2 = new M4(), SIDES = [['L', 1], ['R', -1]];
// a hand: where the wrist is, which way the fingers point, where the palm looks (all: outwards, up, ahead), how far it is closed
const H = (p, dir, palm, curl) => [...p, ...dir, ...palm, curl], blend = (A, B, w) => { if (w > .001) for (let i = 0; i < 10; i++) A[i] += (B[i] - A[i]) * w; return A; };
export const HAND = {
  hang: H([.86, .98, .40], [.22, -.90, .38], [-.90, -.10, .40], .45), open: H([1.36, 1.72, .30], [.45, .50, .74], [-.62, -.05, .78], -.15), clap: H([.27, 1.30, 1.18], [-.10, -.05, 1], [-1, 0, 0], .55), look: H([.40, 1.22, .86], [-.10, .25, .96], [-.25, .96, -.10], .10),
  wide: H([1.58, 1.62, .42], [.75, .55, .35], [-.40, -.05, .90], -.25), up: H([.98, 2.32, .34], [.25, .90, .35], [-.35, -.20, .92], -.25), house: H([.225, 1.36, .74], [-.05, .12, .99], [-1, 0, 0], .28), pull: H([.62, .62, .52], [-.10, -.86, .50], [-.55, -.35, -.75], .85), fling: H([.52, 1.62, 1.42], [.20, .20, .96], [-.60, .10, .78], -.20), slap: H([.74, .30, 1.02], [.12, -.20, .97], [0, -1, .05], -.10), knuckle: H([.62, .37, 0], [0, -1, .06], [-.25, .06, -.97], 1.25),
};
const STRIDE = 2.5, HANDS = [0, .40], FEET = [.48, .84], ANKLE = .17;
export class Shaker {
  constructor(g) {
    this.g = g; const f = g.f, b = this.b = g.b; this.legs = b.shinL.l.length() + b.footL.l.length(); this.ph = 0; this.run = 0; this.t = f.seed * 7; this.hands = SIDES.map(() => ({ h: [...HAND.hang], p: v(), on: false, u: 1, from: v(), w: 0 })); this.feet = SIDES.map(() => ({ p: v(), yaw: f.yaw, u: 1, on: true, from: v(), fy: 0, dur: .25, up: 0 })); this.horn = SIDES.map(() => [new Spring(90, 8), new Spring(90, 8)]); this.neck = new Spring(60, 6); this.heave = new Spring(140, 12); this.w = {}; this.set = false; this.st = f.st;
    this.house = models.birdhouse8 && f.st === 'sleep' ? new Prop(g.B.R, 'birdhouse8') : null; g.falling = (dt, fx, G) => this.die(dt, fx, G); const bye = g.dispose.bind(g); g.dispose = () => { this.house?.dispose(); this.house = null; bye(); };
  }
  // between the world and the space between its feet
  local(w, o) { const x = w.x - this.X.x, y = w.y - this.X.y, k = w.z - this.X.z; return o.set(x * this.c - k * this.s, y, x * this.s + k * this.c); }
  world(x, y, k, o) { return o.set(this.X.x + x * this.c + k * this.s, this.X.y + y, this.X.z - x * this.s + k * this.c); }
  at(f, off) { (this.X ??= v()).set(f.pos.x + off.x, f.pos.y, f.pos.z + off.z); this.yaw = f.yaw; this.c = cos(f.yaw); this.s = sin(f.yaw); }
  floor(fx, p) { const r = fx.ph?.floor?.(p.x, this.X.y + .6, p.z, 1.3); return r ? r.p.y : this.X.y; }
  // a weight that comes and goes
  to(k, on, up = 9, down = up, dt = this.dt) { return this.w[k] = damp(this.w[k] || 0, on ? 1 : 0, on ? up : down, dt); }
  step(dt, t, f, fx, G, LX, LZ, TW) {
    const g = this.g, st = f.st, H = G?.hero, b = this.b; this.dt = dt; this.t += dt; this.at(f, g.off); t = this.t; if (st !== this.st) { this.was = this.st; this.st = st; if (st === 'alert') { this.neck.kick(-3); this.loose(); } if (st === 'grab') this.heave.kick(3.5); }
    const vx = f.vel.x, vz = f.vel.z, sp = f.stag > 0 && !f.stuck ? 0 : hypot(vx, vz), heard = st === 'move' && f.heard > 0, stuck = this.to('stuck', f.stuck > 0 && !f.dead, 12, 5), run = this.run = damp(this.run, st === 'move' && stuck < .3 ? sm(2.1, 3.4, sp) : 0, sp > 2.1 ? 12 : 9, dt); if (f.stuck > 0) f.stuck = max(0, f.stuck - dt);
    if (!this.set) { this.set = true; this.feet.forEach((o, i) => { this.world(SIDES[i][1] * .36, 0, 0, o.p); o.yaw = f.yaw; }); }
    this.walk(dt, f, fx, G, sp, vx, vz, run);
    // ---- what the hands are doing
    const slow = 1 - run, sleep = this.to('sleep', st === 'sleep' && !!this.house, 9, 14), wind = this.to('wind', st === 'wind', 11, 30), hold = this.to('hold', st === 'hold', 26, 14), grab = this.gw = st === 'grab' ? sm(0, .15, f.s) : damp(this.gw || 0, 0, 11, dt), alert = this.to('alert', st === 'alert' || st === 'move' && f.age < 0, 16, 7), miss = st === 'rest' && this.was === 'grab' ? sm(.12, .4, f.s) * (1 - sm(.95, 1.25, f.s)) : 0, thrown = st === 'rest' && this.was === 'hold' ? 1 - sm(.25, .8, f.s) : 0, daze = this.to('daze', f.stag > .15 && !f.stuck && st !== 'hold', 14, 6);
    const beat = (t % 2.6) / 2.6, rattle = sleep * sm(.05, .10, beat) * (1 - sm(.40, .46, beat)), ear = sleep * sm(.46, .58, beat) * (1 - sm(.88, .98, beat)), shake = sin(t * 34) * rattle;
    this.hands.forEach((o, i) => {
      const k = SIDES[i][1], P = this.P ??= []; for (let j = 0; j < 10; j++) P[j] = HAND.hang[j]; const w1 = sin(t * 1.3 + i * 2.1), w2 = sin(t * .83 + i * 1.7); P[0] += w1 * .04; P[1] += w2 * .05 + (heard ? .16 : 0); P[2] += w1 * .05 + (heard ? .12 : 0); P[9] += w2 * .15;
      if (run > .01) blend(P, HAND.knuckle, run);
      if (sleep > .01) { blend(P, HAND.house, sleep); P[1] += shake * .085 + ear * .74; P[0] += ear * k * .30; P[2] -= ear * .30; }
      blend(P, HAND.up, alert * .85); blend(P, HAND.open, wind); if (wind > .3 && st === 'wind') { P[0] += sin(t * 31 + i) * .012; P[9] += sin(t * 23 + i * 2) * .10; } if (grab > .01) { const q = grab; blend(P, HAND.clap, q); if (st === 'grab') { P[2] += sin(q * PI) * .30; P[0] += sin(q * PI) * .10; } if (H && !(st === 'rest')) { this.local(H.pos, a); if (abs(a.x) < 1.2 && a.z > .8 && a.z < 3.2 && abs(a.y) < 1) { P[0] = mix(P[0], .30 + a.x * k, q); P[1] = mix(P[1], a.y + .66, q); P[2] = mix(P[2], a.z - .12, q); } } }
      blend(P, HAND.look, miss); blend(P, HAND.fling, thrown); if (daze) { blend(P, HAND.up, daze * .55); P[0] += sin(t * 11 + i * 2.4) * .16 * daze; P[1] += cos(t * 9.4 + i * 1.6) * .22 * daze; } if (stuck > .01) { blend(P, HAND.pull, stuck); P[1] += max(0, sin(t * 5.2)) * .10 * stuck; }
      const s = st === 'grab' ? 60 : st === 'hold' ? 40 : st === 'wind' ? 17 : st === 'sleep' ? 60 : st === 'alert' ? 15 : thrown ? 26 : 10, q = 1 - Math.exp(-s * dt); for (let j = 0; j < 10; j++) o.h[j] += (P[j] - o.h[j]) * q;
    });
    // ---- what the trunk is doing
    const p = this.ph * TAU, br = sin(t * 1.7), idle = slow * (1 - wind) * (1 - hold), heave = this.heave.step(0, dt), sway = sin(t * .7) * idle, held = hold > .01 ? this.jerk(f, H, dt) : 0, tug = stuck * max(0, sin(t * 5.2));
    const hx = sway * .05 + this.lean(0) * .35, hy = -.035 - .03 * (heard ? 1 : 0) - wind * .11 - grab * .05 - run * (.10 + .055 * cos(p - .6)) - daze * .05 - alert * .02 + br * .006 - hold * (.07 + held * .06) - stuck * .10 + tug * .13 - miss * .03 + shake * .010, hz = -wind * .10 + grab * .14 - hold * .08 + this.lean(1) * .35;
    const pit = run * (.50 + .16 * cos(p + .3)) - wind * .20 + grab * .20 - hold * .10 + miss * .10 + daze * .06 + LX * .5 + clamp(-g.az * .006, -.2, .2) * slow + (heard ? .10 : 0) * slow + stuck * .16 - tug * .20 - alert * .12 + thrown * .22, roll = LZ * .5 + clamp(g.turn * .05, -.25, .25) - sway * .04 + daze * sin(t * 8) * .07 + ear * -.08, turn = TW * .5 + sway * .06;
    const o = { hx, hy, hz, pit, roll, turn, bp: br * .012 + run * .10 * sin(p) + wind * -.10 + grab * .12 + LX * .4 + heave * .25 - held * .10 + miss * .12 + shake * .02, by: TW * .5 + sin(t * .9) * .05 * idle + (heard ? 0 : 0) + shake * .05, br: LZ * .4 + ear * -.12 };
    // ---- the hands that have him, and the fists on the ground
    this.hands.forEach((q, i) => { const k = SIDES[i][1], A = q.a ??= []; for (let j = 0; j < 10; j++) A[j] = q.h[j]; A[0] *= k; A[3] *= k; A[6] *= k; if (q.w > .01) { this.local(q.p, a); A[0] = mix(A[0], a.x, q.w); A[1] = mix(A[1], a.y + .37 + q.up, q.w); A[2] = mix(A[2], a.z, q.w); } if (hold > .01 && H) { this.local(H.pos, a); A[0] = mix(A[0], a.x + k * .285, hold); A[1] = mix(A[1], a.y + .60, hold); A[2] = mix(A[2], a.z - .16, hold); A[3] = mix(A[3], -k * .04, hold); A[4] = mix(A[4], .05, hold); A[5] = mix(A[5], 1, hold); A[6] = mix(A[6], -k, hold); A[7] = mix(A[7], 0, hold); A[8] = mix(A[8], 0, hold); A[9] = mix(A[9], .62, hold); } });
    this.solve(o, wind, stuck); this.listen(dt, f, st, heard, sleep, ear);
    if (this.house) this.carry(dt, fx, G);
  }
  // it is thrown about by what it shakes
  jerk(f, H, dt) { const y = H ? H.pos.y - f.pos.y : 1.5, s = clamp((y - (this.y0 ?? y)) / max(dt, .004) / 7, -1, 1); this.y0 = y; return this.jk = damp(this.jk || 0, s, 30, dt); }
  lean(i) { const m = (this.feet[0].p[i ? 'z' : 'x'] + this.feet[1].p[i ? 'z' : 'x']) / 2, o = (this.feet[0].p[i ? 'x' : 'z'] + this.feet[1].p[i ? 'x' : 'z']) / 2, x = i ? o - this.X.x : m - this.X.x, k = i ? m - this.X.z : o - this.X.z; return clamp(i ? x * this.s + k * this.c : x * this.c - k * this.s, -.25, .25) * (1 - this.run); }
  // ---- where fists and boots come down
  walk(dt, f, fx, G, sp, vx, vz, run) {
    const was = this.going, go = this.going = was ? run > .30 : run > .45; if (go !== !!was) { if (go) this.ph = .66; for (const o of this.feet) if (!o.on) { o.from.copy(o.p); o.from.y += o.up; o.fy = o.yaw; o.u = 0; o.dur = .18; } } const T0 = STRIDE / max(sp, 2.2); if (go) this.ph = (this.ph + dt / T0) % 1; const near = G?.hero && G.hero.pos.distanceTo(f.pos) < 26;
    const inside = (w, off) => { const q = (this.ph - off + 1) % 1; return q >= w[0] && q < w[1]; }, left = (w, off) => ((w[0] + off - this.ph + 1) % 1) * T0;
    this.feet.forEach((o, i) => {
      const k = SIDES[i][1], off = i * .035, other = this.feet[1 - i], home = this.world(k * .36, 0, -.02, c); home.x += vx * .10; home.z += vz * .10;
      if (go) { const on = inside(FEET, off); if (o.on && !on) { o.on = false; o.u = 0; o.from.copy(o.p); o.fy = o.yaw; } if (!o.on) { const l = left(FEET, off); o.dur = max(.05, l + o.u * (1 - FEET[1] + FEET[0]) * T0); if (on) o.u = min(1, o.u + dt / .16); else o.u = min(1, o.u + dt / max(dt, l) * (1 - o.u)); this.aimed(o, k * .30, .34, l, vx, vz); if (o.u >= 1) this.land(o, fx, G, near, .5); } }
      else if (o.on) { const e = hypot(home.x - o.p.x, home.z - o.p.z), w = abs(wrap(f.yaw + k * .16 - o.yaw)); if ((e > .15 || w > .40) && other.on && !(f.stuck > 0)) { o.on = false; o.u = 0; o.dur = clamp(.30 - sp * .035, .15, .30); o.from.copy(o.p); o.fy = o.yaw; } }
      else { o.u = min(1, o.u + dt / o.dur); this.aimed(o, k * .36, -.02 + min(.24, sp * .08), (1 - o.u) * o.dur, vx, vz); if (o.u >= 1) this.land(o, fx, G, near, .35); }
      o.up = o.on ? 0 : sin(clamp(o.u) * PI) * (go ? .24 : .13);
    });
    this.hands.forEach((o, i) => {
      const k = SIDES[i][1], off = i * .05; o.w = damp(o.w, go ? 1 : 0, go ? 13 : 8, dt); if (!go) { if (o.on) o.on = false; o.up = damp(o.up || 0, .2, 6, dt); if (o.w < .02) o.set = false; return; }
      if (!o.set) { o.set = true; o.on = false; o.u = 0; const A = o.h; this.world(A[0] * k, max(0, A[1] - .37), A[2], o.p); o.p.y = this.X.y; o.from.copy(o.p); }
      const on = inside(HANDS, off); if (o.on && !on) { o.on = false; o.u = 0; o.from.copy(o.p); } if (!o.on) { const l = left(HANDS, off); if (on) o.u = min(1, o.u + dt / .09); else o.u = min(1, o.u + dt / max(dt, l) * (1 - o.u)); this.aimed(o, k * .60, .82, l, vx, vz); if (o.u >= 1) { this.land(o, fx, G, near, 1); this.heave.kick(1.2); } } o.up = o.on ? 0 : sin(clamp(o.u) * PI) * .34;
    });
  }
  // on its way to where it will be needed: beside the body, ahead of where the body is by then
  aimed(o, x, ahead, l, vx, vz) { const e = sm(0, 1, o.u); this.world(x, 0, ahead, T); T.x += vx * l; T.z += vz * l; o.p.x = mix(o.from.x, T.x, e); o.p.z = mix(o.from.z, T.z, e); o.p.y = mix(o.from.y, this.X.y, e); if (o.yaw !== undefined) o.yaw = o.fy + wrap(this.yaw + Math.sign(x) * .16 - o.fy) * e; }
  land(o, fx, G, near, k) { o.on = true; o.u = 1; o.p.y = this.floor(fx, o.p); if (near && k > .4) { fx.puff?.(o.p, k > .8 ? 3 : 2, '#b8ab98', .28 * k + .1, .9, .45); if (k > .8) G.emit?.('foot', { p: o.p }); } }
  // ---- all of it on to the bones
  solve(o, wind, stuck, down = 0) {
    const b = this.b, Ph = (this.Ph ??= v()).copy(b.hips.r), Qh = eu(b.hips.q, o.pit, o.turn, o.roll); Ph.x += o.hx; Ph.y += o.hy; Ph.z += o.hz; const F = this.F ??= [v(), v()]; let drop = 0;
    // no leg is longer than it is: first the hips give way, then the heel comes up
    this.feet.forEach((q, i) => { this.local(q.p, F[i]); F[i].y += ANKLE + q.up; a.copy(b['thigh' + SIDES[i][0]].l).applyQuaternion(Qh).add(Ph); const M = this.legs * .985, e = M * M - (F[i].x - a.x) ** 2 - (F[i].z - a.z) ** 2; drop = max(drop, a.y - F[i].y - sqrt(max(.04, e))); }); this.dr = damp(this.dr || 0, min(drop, .30), drop > (this.dr || 0) ? 26 : 12, this.dt); Ph.y -= this.dr; b.hips.o.copy(Ph).sub(b.hips.r);
    this.feet.forEach((q, i) => { const [s, k] = SIDES[i], th = b['thigh' + s]; a.copy(th.l).applyQuaternion(Qh).add(Ph); const l = F[i].distanceTo(a), M = this.legs * .985; let heel = q.on ? 0 : sin(clamp(q.u) * PI) * .55; if (l > M) { F[i].lerp(a, 1 - M / l); heel += min(.7, (l - M) * 3); } const w = wrap(q.yaw - this.yaw); eu(q2, heel, w, 0); reach(null, th, b['shin' + s], b['foot' + s], a, Qh, F[i], pole.set(sin(w) + k * .18, 0, cos(w)), q2); });
    eu(b.body.q, o.bp, o.by, o.br); const Qb = (this.Qb ??= new Q4()).copy(Qh).multiply(b.body.q), Pb = (this.Pb ??= v()).copy(b.body.l).applyQuaternion(Qh).add(Ph);
    this.hands.forEach((q, i) => {
      const [s, k] = SIDES[i], A = q.a, ar = b['arm' + s]; a.copy(ar.l).applyQuaternion(Qb).add(Pb); d.set(A[3], A[4], A[5]).normalize(); n.set(A[6], A[7], A[8]).addScaledVector(d, -n.dot(d)); if (n.lengthSq() < 1e-4) n.set(-k, 0, 0).addScaledVector(d, k * d.x); n.normalize(); z.crossVectors(d, n); m1.makeBasis(d, n, z); d.set(k * .742, -.670, 0); n.set(-k * .670, -.742, 0); z.crossVectors(d, n); m2.makeBasis(d, n, z).transpose(); q2.setFromRotationMatrix(m1.multiply(m2));
      reach(null, ar, b['fore' + s], b['hand' + s], a, Qb, this.clear(T.set(A[0], A[1], A[2]), k), pole.set(k * mix(.95, .30, down), mix(mix(-.15, -.55, wind), -.45, down), mix(-.60, -.35, wind) + stuck * .2 - down * .3), q2); const c1 = A[9] * -k; eu(b['fing' + s].q, 0, 0, c1); eu(b['ftip' + s].q, 0, 0, c1 * .95 + (A[9] < 0 ? 0 : -k * .12)); eu(b['thumb' + s].q, 0, 0, -c1 * .40);
    });
  }
  // a hand never goes through its own shoulder: the elbow would jump to the other side
  clear(T, k) { const l = T.distanceTo(a); if (l < .85) { T.z += (.85 - l) * .9; T.x += k * (.85 - l) * .5; } return T; }
  // ---- the horns: both on what it hears, or each on its own round
  listen(dt, f, st, heard, sleep, ear) {
    const t = this.t, e = f.ear && (heard || st === 'wind' || st === 'alert') ? this.local(f.ear, a) : null, y = e ? atan2(e.x, e.z) : 0; this.tw = (this.tw || 0) - dt; const flick = this.tw < 0; if (flick) { this.tw = rnd(.5, 2.2); this.horn[random() * 2 | 0][1].kick(rnd(-5, 5)); }
    this.horn.forEach(([Y, X], i) => { const [s, k] = SIDES[i], yaw = Y.step(e ? clamp(y, -1.5, 1.5) - k * .10 : sin(t * .9 + i * 2.2) * .85 + sin(t * 2.3 + i) * .15 - k * sleep * .5, dt), up = X.step(e ? .42 : .10 + sin(t * 1.4 + i * 1.9) * .16 - (st === 'hold' ? .3 : 0), dt); eu(this.b['horn' + s].q, up, yaw, i === 0 ? ear * .28 : 0); });
    const w = this.neck.step(clamp(this.g.turn * .05, -.2, .2), dt); eu(this.b.collar.q, clamp(w, -.3, .3) * .6 + (e ? .05 : 0), 0, w * .4);
  }
  // ---- the little house it shakes while nobody is about
  loose() { const h = this.house; if (!h || this.fly) return; this.fly = { v: v(-this.s * 5.5 + this.c * 2.5, 6.5, -this.c * 5.5 - this.s * 2.5), t: 0 }; }
  carry(dt, fx, G) {
    const m = this.house.mesh; this.house.on = this.g.B.on; if (!this.fly) { const L = this.local; const p = (this.hp ??= v()).set(0, 0, 0); this.hands.forEach(q => { p.x += q.a[0] / 2; p.y += q.a[1] / 2; p.z += q.a[2] / 2; }); this.world(p.x, p.y + .02, p.z + .21, m.position); m.quaternion.setFromAxisAngle(UP, this.yaw + PI * .9); return; }
    const q = this.fly; q.t += dt; q.v.y -= 16 * dt; m.position.addScaledVector(q.v, dt); m.quaternion.multiply(q1.setFromAxisAngle(T.set(.6, .3, .74).normalize(), dt * 9)); const y = fx.ph?.floor?.(m.position.x, m.position.y + .5, m.position.z, 12)?.p.y ?? -99; if (m.position.y < y + .12 || q.t > 3) { if (q.t < 3) { fx.scrap?.(m.position, 9, ['#d8b04a', '#a8452f', '#cf9d62'], true, 4); G?.emit?.('thud', { p: m.position.clone(), k: .3 }); } this.house.dispose(); this.house = null; }
  }
  // ---- done for: the knees go, both hands slap down, then it tips on to them
  die(dt, fx, G) {
    const g = this.g, q = g.down, f = g.f, t = q.t += dt, B = g.B, u = B.u.uGlowCol.value, bl = random() < .4 ? 1.6 : .12; this.dt = dt; this.t += dt; u.set(bl * 1.6, bl * .5, bl * .3); const X = { x: 0, z: 0 }; this.at(f, g.off); q.end = 1.35; this.house && this.loose(); if (this.house) this.carry(dt, fx, G);
    const k = sm(.10, .48, t), fall = sm(.42, .78, t), tip = sm(.80, 1.35, t); this.feet.forEach(o => { if (!o.on) { o.u = min(1, o.u + dt / .12); o.up = damp(o.up, 0, 16, dt); o.p.y = mix(o.p.y, this.X.y, .25); if (o.u >= 1 && o.up < .01) o.on = true; } });
    if (!q.set) { q.set = 1; this.hands.forEach(o => { o.on = false; }); q.h0 = this.b.hips.o.clone(); q.e = new THREE.Euler().setFromQuaternion(this.b.hips.q, 'YXZ'); } const slam = fall >= .98 && !q.hit; if (slam) { q.hit = 1; G?.emit?.('foot', { p: f.pos }); this.heave.kick(-4); SIDES.forEach(([, s]) => { this.world(s * .74, .05, 1.1, a); fx.puff?.(a, 4, '#b8ab98', .4, 1.6, .5); }); }
    const h = this.heave.step(0, dt), w = sin(t * 26) * (1 - fall) * .10; this.hands.forEach((o, i) => { const s = SIDES[i][1], A = o.a ??= [...o.h], P = this.P; for (let j = 0; j < 10; j++) P[j] = mix(HAND.wide[j], HAND.slap[j], fall); P[1] += sin(t * 21 + i * 2) * .10 * (1 - fall); P[0] *= s; P[3] *= s; P[6] *= s; const r = 1 - Math.exp(-dt * (fall > .5 ? 40 : 12 * sm(0, .1, t))); for (let j = 0; j < 10; j++) A[j] += (P[j] - A[j]) * r; });
    this.solve({ hx: mix(q.h0.x, 0, k), hy: mix(q.h0.y, -.40, k) - tip * .04 + h * .04, hz: mix(q.h0.z, .06, k) + tip * .16, pit: mix(q.e.x, -.16, k) + fall * .78 + tip * .34 + h * .08, roll: mix(q.e.z, q.sd * .10, k) + tip * q.sd * .22 + w * .5, turn: q.e.y * (1 - k), bp: -.18 * k * (1 - fall) + tip * .16 + h * .1, by: w, br: tip * q.sd * .12 }, 0, 0, k * (1 - fall));
    this.horn.forEach(([Y, Z], i) => { eu(this.b['horn' + SIDES[i][0]].q, Z.step(-.5 * k + tip * .9, dt), Y.step(SIDES[i][1] * .6 * k, dt), 0); }); if (random() < dt * 34) { this.world(rnd(-.6, .6), rnd(.6, 1.7), rnd(-.4, .7), a); fx.sparks?.(a, 3, '#ffd27a', 4); } if (random() < dt * 22) { this.world(rnd(-.3, .3), 1.5 - fall * .4, fall * .6, a); fx.puff?.(a, 1, '#4a4642', .5, .8, .9, 2); }
    B.root.compose(this.X, q1.setFromAxisAngle(UP, f.yaw), ONE); B.flush(); if (t > q.end) { g.down = null; this.world(0, .9, .5, a); q.pop(a.clone()); }
  }
}
// the drawing side of its entry in the cast (this: its FoeGfx)
export function drawShaker(dt, t, f, b, fx, G, LX, LZ, TW) { (this.sk ??= new Shaker(this)).step(dt, t, f, fx, G, LX, LZ, TW); }
