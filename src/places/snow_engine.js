// The Big Plough, the last fight on Whistle Mountain. It jumps off its rails and drives where it wants: it steers like something long and heavy, slides in its bends, and always has Hob in its eye. It aims, digs its wheels in and comes. Whoever steps aside lets it run into the snow at the edge, and there it is stuck.
// Only the rules, no picture. The old fight on the straight rails is still in snow_cast.js: FREE = false there
import * as THREE from 'three'; import { wrap, turn } from '../sim/hero.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, sign, PI, random } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x), clamp = (x, l, h) => min(h, max(l, x));
export const ENGINE = { nose: 4.1, tail: 3.7, half: 1.62, edge: 19.5, out: 17.4, run: 22, hop: .62, gate: -25 };
const PLAN = [['charge', 'shovel', 'charge', 'spin'], ['charge', 'charge', 'spin', 'shovel'], ['charge', 'spin', 'charge', 'shovel', 'charge']];
export function engine(dt, d, to, H) {
  const G = this.G, z = this.home, E = ENGINE, ph = this.hp > this.max * .64 ? 0 : this.hp > this.max * .32 ? 1 : 2, fast = 1 - ph * .12, st = this.st; this.v ??= 0; this.dir ??= this.yaw; this.w ??= 0; this.y0 ??= 0;
  if (st !== 'enter') { if (ph !== this.phase) { if (this.phase !== undefined) this.late = ph; this.phase = ph; } } else { this.pos.set(z.x, z.y, z.z - 11); this.v = 0; this.yaw = this.dir = 0; this.free = false; }
  const x = () => this.pos.x - z.x, y = () => this.pos.z - z.z, near = wrap(to - this.yaw), sp = abs(this.v);
  // speed v is reached with force f; w is how fast it would like to turn. It can't turn tighter than its length lets it, and it slides a little outwards
  const drive = (v, f, w, grip = 5) => { this.v += clamp(v - this.v, -f * dt, f * dt); const m = max(.12, abs(this.v) / 5.2); this.w += (clamp(w, -m, m) - this.w) * min(1, dt * 6); this.yaw = wrap(this.yaw + this.w * dt); this.dir = wrap(this.dir + wrap(this.yaw - this.dir) * min(1, dt * grip)); };
  // towards a yaw, but round the edge of the arena and not into it
  const steer = (q, k = 3) => { const r = hypot(x(), y()), o = atan2(x(), y()), out = cos(this.yaw - o), lim = 10.4 - max(0, out) * 3.4; if (r > lim) { const s = sign(wrap(this.yaw - o)) || 1, tan = o + s * PI / 2, in_ = o + s * PI * .78, k2 = clamp((r - lim) / 3, 0, 1); q = tan + wrap(in_ - tan) * k2; k = 5; } return wrap(q - this.yaw) * k; };
  const next = () => { if (this.late) { const p = this.late; this.late = 0; this.plan = null; this.to('roar'); G.emit('roar', { f: this, ph: p }); helpers(this, p); return; } if (!this.plan?.length) this.plan = [...PLAN[ph]]; this.job = this.plan.shift(); this.to('move'); };
  if (st === 'enter') { this.run = 0; return; }
  if (st === 'roar') { drive(0, 30, 0); if (this.s > 2.4) { if (!this.free) this.to('jump'); else next(); } }
  // off the rails with a leap
  else if (st === 'jump') { const t = this.s - .55; if (t < 0) drive(-1.2, 8, 0); else { if (!this.free) { this.free = true; this.v = 9; G.emit('ploughjump', { f: this }); } const k = min(1, t / E.hop); this.y0 = 4 * k * (1 - k) * 1.25; drive(9, 1, clamp(near, -1.2, 1.2), 9); if (k >= 1) { this.y0 = 0; G.emit('ploughland', { f: this }); G.ring(this.pos.clone(), 13, 10); next(); } } }
  // it hunts him: a big bend that brings its nose round to him
  else if (st === 'move') { drive(8.5 + ph * 1.3, 12, steer(to + (this.job === 'shovel' ? .8 * this.side : 0))); if (this.late && this.s > .3) next(); else if (this.job === 'charge' ? this.s > 1.1 && abs(near) < .30 && d > 7 || this.s > 5.5 : this.s > (this.job === 'spin' ? 1.0 : .7) && (this.job !== 'spin' || d < 7.5 || this.s > 3)) { this.to(this.job || 'charge'); this.n = 0; if (this.st === 'charge') G.emit('ploughbell', { q: this }); if (this.st === 'spin') G.emit('whistle2', { f: this }); } }
  else if (st === 'charge') {
    const T = 1.05 * fast; if (this.s < T) { this.did = 0; drive(-1.6, 26, 0); if (this.s < T * .62) this.yaw = turn(this.yaw, to, dt * 1.5); this.dir = this.yaw; this.w = 0; line(this, this.s / T); }
    else { if (!this.go) { this.go = 1; G.emit('ploughrun', { q: this }); } drive(this.brake ? 0 : E.run + ph * 1.5, this.brake ? 34 : 46, this.s < T + .35 && !this.brake ? clamp(near, -.4, .4) : 0, 14); if (!this.brake) line(this, 1); if (this.did && !this.brake) this.brake = 1; if (this.brake && this.v < 1) { this.brake = this.go = 0; next(); } }
  }
  // nose in the snow, the wheels turn and nothing happens
  else if (st === 'hot') { this.v = 0; this.w = 0; this.dir = this.yaw; if (this.s > 5.4 - ph * .4) { G.emit('cool', { f: this }); this.to('back'); } }
  else if (st === 'back') { drive(this.s < .35 ? -1 : -8, 16, this.s < .35 ? 0 : clamp(-near, -1, 1) * -1.6, 12); if (this.s > 1.35 || hypot(x(), y()) < 7) next(); }
  // it goes round him and throws what lies on its plough
  else if (st === 'shovel') { const T = .75 * fast, m = 3 + ph; drive(9 + ph, 10, steer(to + 1.15 * this.side)); if (this.s > .5 + this.n * T && this.n < m) { const i = this.n++; a.set(H.pos.x + (i ? H.vel.x * .5 + rnd(-2, 2) : 0), z.y, H.pos.z + (i ? H.vel.z * .5 + rnd(-2, 2) : 0)); G.lob(this, new V3(0, 2.2, 3.6), a.clone(), 10, 1.25); G.lobs.at(-1).snow = true; G.emit('scoop', { f: this }); } if (this.s > 1.2 + m * T) { this.side = -this.side; next(); } }
  // round and round on the spot: the tail sweeps the floor, and every turn sends out a ring of snow to jump over
  else if (st === 'spin') { const T = .8 * fast, n = 2 + ph, k = this.s - T; if (k < 0) { drive(2, 16, 0); this.did = 0; G.warn(this.tailAt ??= new V3(), 4.4, this.s / T); this.tailAt.copy(this.pos); } else { const U = n * 1.0 * fast, e = clamp(k / .25, 0, 1) * clamp((U + .5 - k) / .5, 0, 1); this.v += -this.v * min(1, dt * 3); this.w = 5.6 * e * this.side; this.yaw = wrap(this.yaw + this.w * dt); if (this.n < n && k > .25 + this.n * 1.0 * fast) { this.n++; this.did = 0; G.ring(this.pos.clone(), 27, 10 + ph * 1.4); G.emit('sweep', { f: this }); } if (k > U + .5) { this.dir = this.yaw; next(); } } }
  else next();
  // where that takes it. It never gets its nose through the wall of snow
  if (this.st !== 'charge') this.go = this.brake = 0; const D = this.dir; this.pos.x += sin(D) * this.v * dt; this.pos.z += cos(D) * this.v * dt; this.pos.y = z.y + this.y0; this.run = this.v; this.du = this.v * dt + (this.st === 'hot' ? dt * 9 * (sin(this.s * 3) > -.2 ? 1 : 0) : 0); this.moveV = 0;
  for (const l of [E.nose, -E.tail]) { const px = x() + sin(this.yaw) * l, pz = y() + cos(this.yaw) * l, r = hypot(px, pz), over = r - (l > 0 ? E.edge : E.edge - .4); if (over <= 0) continue; this.pos.x -= px / r * over; this.pos.z -= pz / r * over; if (l < 0) { this.v = max(this.v, 0); continue; } if (this.st === 'charge' && this.go && this.v > 11) { this.crash = this.v; this.v = 0; this.go = this.brake = 0; this.to('hot'); G.emit('ploughcrash', { f: this, p: this.pos }); G.emit('hot', { f: this }); } else if (this.v > 0) this.v *= .9; }
  if (this.st !== st && !(this.st === 'hot')) this.did = 0; this.off = this.go; body(this, dt, H);
}
// the way it is going to come
function line(f, k) { const m = f.marks ??= [...Array(9)].map(() => new V3()); let n = 0; for (const p of m) { const r = 5 + n++ * 3.3; p.set(f.pos.x + sin(f.yaw) * r, f.home.y, f.pos.z + cos(f.yaw) * r); if (hypot(p.x - f.home.x, p.z - f.home.z) < 18.5) f.G.warn(p, 2.3, k); } }
// nobody stands inside it. Fast it hurts, slow it only pushes
function body(f, dt, H) {
  const G = f.G, E = ENGINE, s = sin(f.yaw), c = cos(f.yaw), at = (p, r) => { const x = p.x - f.pos.x, z = p.z - f.pos.z, l = x * s + z * c, o = x * c - z * s; return l < E.nose + r && l > -E.tail - r && abs(o) < E.half + r ? [l, o] : null; };
  if (!H.dead && !H.lock && H.pos.y < f.pos.y + 2.7 && f.y0 < .9) { const q = at(H.pos, .34); if (q) {
    const [l, o] = q, u = sign(o) || 1, spin = f.st === 'spin' && abs(f.w) > 2, hit = abs(f.v) > 4.5 || spin; if (hit && !f.did) { f.did = 1; const e = u * 1.4; G.hurt(f.st === 'charge' ? f.k.dmg : 9, a.set(H.pos.x - c * e - s * .6 * sign(f.v), H.pos.y, H.pos.z + s * e - c * .6 * sign(f.v)).clone(), f.st === 'charge' ? 2.6 : 2.2); if (!spin) f.t0 = G.time; }
    if (f.did && f.st !== 'charge' && !spin && G.time - (f.t0 || 0) > 1.4) f.did = 0;
    const side = E.half + .36 - abs(o), end = l > 0 ? E.nose + .36 - l : l + E.tail + .36, k = min(dt * 16, min(side, end)); if (side < end) { H.pos.x += c * u * k; H.pos.z -= s * u * k; } else { const w = l > 0 ? 1 : -1; H.pos.x += s * w * k; H.pos.z += c * w * k; } } }
  // out of the deep snow at the edge with him
  if (!H.lock) { const x = H.pos.x - f.home.x, z = H.pos.z - f.home.z, r = hypot(x, z); if (r > E.out && r < 20.5) { H.pos.x -= x / r * (r - E.out); H.pos.z -= z / r * (r - E.out); } }
  if (abs(f.v) > 7 || f.st === 'spin' && abs(f.w) > 2) for (const q of [...G.foes]) if (q !== f && !q.dead && !q.k.fly && !q.walk && at(q.pos, q.k.r * .7)) q.die({ flat: true });
  if (abs(f.v) > 1 || f.st === 'spin') { G.smash(a.set(f.pos.x + s * 3, f.home.y + .6, f.pos.z + c * 3), 2.2, { hot: true }); if (f.st === 'spin' || f.v < 0) G.smash(a.set(f.pos.x - s * 3, f.home.y + .6, f.pos.z - c * 3), 2, { hot: true }); }
}
// they come in through the gate the engine came through, one after the other
function helpers(f, p) { const G = f.G; G.snow.wall = { t: 0, open: true }; for (let i = 0; i < (p === 1 ? 2 : 3); i++) { const q = G.spawnAt(p === 1 || i === 2 ? 'blower' : 'mover', f.home.x + (i % 2 ? 1.1 : -1.1), f.home.y, f.home.z + ENGINE.gate - i * 2.2, f.zone, 0); q.drop = false; q.walk = { z: q.pos.z, t: -.7 - i * .15, n: q.pos.x, x: [-4.5, 4.5, 0][i] }; } G.emit('gate', { on: true }); }
export function walkIn(G, S, dt) {
  const g = S.wall; if (!g) return; const L = G.foes.filter(f => f.walk && !f.dead); g.t += dt;
  for (const f of L) { const w = f.walk; w.t += dt; f.s = 0; f.stag = 0; f.vel.set(0, 0, 0); f.gnd = true; f.pos.y = f.home.y; const boss = G.foes.find(q => q.k.boss && !q.dead), n = w.z, busy = boss && n < -19.8 && n > -22 && hypot(boss.pos.x, boss.pos.z + 17) < 6.5 && w.t < 6; f.pos.x = w.n; f.pos.z = w.z; f.moveV = 0; if (w.t < 0 || busy) continue; f.moveV = 5; f.pos.z = w.z += 5 * dt; const k = clamp((f.pos.z + 19) / 5, 0, 1), to = w.x; f.pos.x = w.n += (to - w.n) * k * dt * 2.4; f.yaw = 0; if (f.pos.z > -13.4) { f.walk = null; f.home.set(f.pos.x, f.pos.y, f.pos.z); f.to('move'); } }
  if (g.open && !L.length && g.t > 1.2) { g.open = false; G.emit('gate', { on: false }); }
}
