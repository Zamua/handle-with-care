// Stowe's staff. Every attack is announced: they wind up first, and what they throw is slow enough to walk out of.
import * as THREE from 'three'; import { wrap, turn } from './hero.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), b = new V3(), rnd = (x, y) => x + random() * (y - x);
export const KIND = {
  packer: { hp: 20, r: .36, h: .72, mid: .40, speed: 6.6, wash: 20, xp: 8, dmg: 5 }, mover: { hp: 78, r: .46, h: 1.85, mid: 1.05, speed: 4.4, wash: 55, xp: 22, dmg: 6 },
  drone: { hp: 40, r: .48, h: .6, mid: 0, speed: 5.4, wash: 41, xp: 16, dmg: 5, fly: 1 }, lifter: { hp: 330, r: 1.05, h: 2.5, mid: 1.2, speed: 3.1, wash: 252, xp: 110, dmg: 14, heavy: 1, solder: 1 },
  foreman: { hp: 5200, r: 1.9, h: 7, mid: 4.4, speed: 2.2, wash: 700, xp: 700, dmg: 13, heavy: 2, solder: 3, boss: 1 },
};
export class Foe {
  constructor(G, t, x, y, z, yaw, zone) { const k = this.k = KIND[t]; this.G = G; this.t = t; this.hp = this.max = Math.round(k.hp * (G.tough || 1)); this.pos = new V3(x, y, z); this.home = this.pos.clone(); this.vel = new V3(); this.yaw = yaw; this.zone = zone; this.st = 'sleep'; this.s = 0; this.age = 0; this.flash = 0; this.splat = null; this.dead = false; this.gnd = true; this.wait = 0; this.stag = 0; this.side = random() < .5 ? -1 : 1; this.seed = random() * 9; this.fold = 0; this.slow = 0; this.air = 0; this.moveV = 0; this.anim = {}; if (k.fly) this.pos.y += 2.6; }
  get mid() { return b.set(this.pos.x, this.pos.y + this.k.mid, this.pos.z); }
  to(st) { this.st = st; this.s = 0; this.did = 0; }
  wake() { if (this.st !== 'sleep') return; this.to('alert'); this.G.emit('alert', { f: this }); }
  hit(n, from, o = {}) { // returns what it took
    if (this.dead || this.gone) return 0; const G = this.G, h = this.k; let k = n; if (G.held(this)) k *= 2; if (this.t === 'lifter' && from) { const d = abs(wrap(atan2(from.x - this.pos.x, from.z - this.pos.z) - this.yaw)); if (d > 2.0) { k *= 2; o.weak = 1; } else if (d < .8 && !o.splash) { k *= .55; o.clang = 1; } } if (h.boss) { if (this.st === 'hot') { k *= 2; o.weak = 1; } else if (this.st === 'enter' || this.st === 'roar') k *= .2; }
    k = min(k, this.hp); this.hp -= k; this.flash = 1; if (this.st === 'sleep') { this.wake(); G.rouse(this); } if (o.push && !h.boss) { const dx = this.pos.x - from.x, dz = this.pos.z - from.z, l = hypot(dx, dz) || 1, q = o.push / (h.heavy ? 5 : 1); this.vel.x += dx / l * q; this.vel.z += dz / l * q; if (o.lift && !h.heavy) { this.vel.y = o.lift; this.gnd = false; this.air = .01; } }
    if (!h.heavy && !h.fly && (o.push || n > h.hp * .28) && this.st !== 'alert') { this.stag = max(this.stag, o.push ? .55 : .22); if (this.st === 'wind' || this.st === 'shoot') this.to('move'); } this.lastHit = { from: from ? from.clone() : null, k, push: o.push || 0 }; G.emit('hit', { f: this, n: k, weak: o.weak, clang: o.clang, arm: o.arm, p: o.p }); if (this.hp <= .01) this.die(o); return k;
  }
  die(o = {}) { if (this.dead) return; this.dead = true; this.to('dead'); this.G.onDead(this, o); }
  floor(x, z, up = 1, down = 1.6) { a.set(x, this.pos.y + up, z); return this.G.ph.ray(a, b.set(0, -1, 0), up + down); }
  step(dt) {
    this.s += dt; this.age += dt; this.flash = max(0, this.flash - dt * 7); this.slow = max(0, this.slow - dt); if (this.fold > 0 && !this.folding) this.fold = max(0, this.fold - dt * .35); this.folding = false; const G = this.G, H = G.hero, k = this.k;
    if (this.dead) return; const dx = H.pos.x - this.pos.x, dz = H.pos.z - this.pos.z, d = this.d = hypot(dx, dz), to = atan2(dx, dz); this.toH = to; const held = G.held(this), cap = this.slow > 0 ? .45 : 1; let wx = 0, wz = 0;
    if (this.stag > 0) { this.stag -= dt; } else if (held && !k.boss) { this.dance = true; this.yaw += dt * 1.5 * this.side; if (this.st === 'wind' || this.st === 'shoot' || this.st === 'charge') this.to('move'); }
    else { this.dance = false; if (this.st === 'sleep') { if (!G.quiet && !this.zone?.locked && d < (k.fly ? 17 : 14) && abs(dy(H, this)) < 6 && (!this.zone || this.zone.on)) { this.wake(); } } else if (this.st === 'alert') { this.yaw = turn(this.yaw, to, dt * 9); if (this.s > .5) this.to('move'); } else { const w = this[this.t](dt, d, to, H); if (w) { wx = w[0] * cap; wz = w[1] * cap; } } }
    if (k.boss) return; // the foreman moves by himself
    // others keep their distance
    for (const f of G.foes) if (f !== this && !f.dead) { const ex = this.pos.x - f.pos.x, ez = this.pos.z - f.pos.z, l = hypot(ex, ez), m = this.k.r + f.k.r + .25; if (l < m && l > .01 && abs(this.pos.y - f.pos.y) < 2) { wx += ex / l * (m - l) * 7; wz += ez / l * (m - l) * 7; } }
    if (this.post) { if (abs(this.pos.y - this.home.y) > 1) this.post = false; else wx = wz = 0; }
    const ac = this.leap ? 0 : this.stag > 0 ? 4 : k.fly ? 5 : k.heavy ? (this.st === 'charge' ? 22 : 9) : 16, ql = min(1, ac * dt * .7); this.vel.x += (wx - this.vel.x) * ql; this.vel.z += (wz - this.vel.z) * ql; this.moveV = hypot(this.vel.x, this.vel.z);
    if (k.fly) { const g = this.gy ?? this.home.y; if ((this.gt = (this.gt || 0) - dt) < 0) { this.gt = .3; const f = G.ph.floor(this.pos.x, this.pos.y + .5, this.pos.z, 14); this.gf = f ? f.p.y : this.home.y; } this.gy = max(this.gf ?? g, H.pos.y - .5); const ty = this.gy + (this.hover ?? 2.7) + sin(this.age * 1.9 + this.seed) * .25; this.vel.y += ((ty - this.pos.y) * 3.2 - this.vel.y) * min(1, dt * 4); a.set(this.pos.x + this.vel.x * dt, this.pos.y + this.vel.y * dt, this.pos.z + this.vel.z * dt); G.ph.push(a, .45); const zn = this.zone; if (zn?.box && !zn.inside(a.x, a.z, 1.5)) { if (!zn.inside(a.x, this.pos.z, 1.5)) { a.x = this.pos.x; this.vel.x *= -.5; } if (!zn.inside(this.pos.x, a.z, 1.5)) { a.z = this.pos.z; this.vel.z *= -.5; } if (zn.inside(this.pos.x, this.pos.z, 1.5)) { this.side *= -1; } else { a.x += (zn.p.x - a.x) * dt; a.z += (zn.p.z - a.z) * dt; } } this.pos.copy(a); return; }
    // on foot
    let nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt; if (this.gnd && !this.leap) { const f = this.floor(nx, nz, .9, 1.4); if (!f || f.n.y < .55 || (this.zone?.box && !this.zone.inside(nx, nz, 1.5))) { nx = this.pos.x; nz = this.pos.z; this.vel.x *= -.3; this.vel.z *= -.3; this.side *= -1; this.blocked = .4; } }
    this.blocked = max(0, (this.blocked || 0) - dt); a.set(nx, this.pos.y + max(k.r + .22, .55), nz); const ox = a.x, oz = a.z; if (G.ph.push(a, k.r)) { const l = hypot(a.x - ox, a.z - oz); if (l > dt * 1.2) { this.blocked = .4; if (this.st === 'charge' && l > this.moveV * dt * .6) this.crash = true; } } this.pos.x = a.x; this.pos.z = a.z;
    if (this.gnd) { const f = this.floor(this.pos.x, this.pos.z, .8, .7); if (f) this.pos.y += (f.p.y - this.pos.y) * min(1, dt * 18); else { this.gnd = false; this.vel.y = min(this.vel.y, 0); } } else { this.vel.y -= 25 * dt; const oy = this.pos.y; this.pos.y += this.vel.y * dt; if (this.vel.y < 0) { a.set(this.pos.x, oy + .5, this.pos.z); const f = G.ph.ray(a, b.set(0, -1, 0), oy - this.pos.y + .52); if (f) { this.pos.y = f.p.y; this.gnd = true; if (this.vel.y < -7) G.emit('thud', { p: this.pos, k: k.heavy ? 1 : .4 }); this.vel.y = 0; this.leap = false; } } }
    if (this.pos.y < G.floorY) { this.die({ sea: true }); }
  }
  // ---- small, fast, in packs: crouch, open wide, jump
  packer(dt, d, to, H) {
    const G = this.G; if (this.st === 'leap') { if (!this.did && d < 1.15 && abs(H.pos.y + .5 - this.pos.y - .4) < 1.1) { this.did = 1; G.hurt(this.k.dmg, this.pos, 1); } if (this.gnd && this.s > .15) { this.to('rest'); this.wait = rnd(.5, 1.0); } return [0, 0]; }
    if (this.st === 'wind') { this.yaw = turn(this.yaw, to, dt * 10); if (this.s > .42) { this.to('leap'); this.leap = true; this.gnd = false; const v = min(9.5, 3.5 + d * 2.1); this.vel.set(sin(this.yaw) * v, 5.0, cos(this.yaw) * v); G.emit('leap', { f: this }); } return [0, 0]; }
    if (this.st === 'rest') { this.yaw = turn(this.yaw, to, dt * 4); if (this.s > this.wait) this.to('move'); return [sin(to + PI) * 1.6, cos(to + PI) * 1.6]; }
    this.yaw = turn(this.yaw, this.moveV > 1 ? atan2(this.vel.x, this.vel.z) : to, dt * 12); if (d < 3.0 && abs(H.pos.y - this.pos.y) < 1.8 && !H.dead) { if (G.busy('packer') < 2 + G.hard && this.s > .25) { this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; } const q = to + 1.45 * this.side; return [sin(q) * 3.4 - sin(to) * (2.4 - d), cos(q) * 3.4 - cos(to) * (2.4 - d)]; }
    if (this.blocked > 0 && this.gnd && random() < dt * 5) { this.gnd = false; this.vel.y = 8.5; } const w = sin(this.age * 2.2 + this.seed) * .55; return [sin(to + w) * this.k.speed, cos(to + w) * this.k.speed];
  }
  // ---- keeps his distance, steps aside, lifts the gun, fires three
  mover(dt, d, to, H) {
    const G = this.G; this.yaw = turn(this.yaw, to, dt * (this.st === 'shoot' ? 2.2 : 7)); const see = () => (this.seeT = (this.seeT || 0) - dt) > 0 ? this.sees : (this.seeT = .3, this.sees = G.ph.clear(a.set(this.pos.x, this.pos.y + 1.2, this.pos.z), b.set(H.pos.x, H.pos.y + .8, H.pos.z), 2));
    if (this.st === 'wind') { if (this.shove) { if (this.s > .38) { G.emit('swipe', { f: this }); if (d < 2.3 && abs(H.pos.y - this.pos.y) < 1.4) G.hurt(8, this.pos, 1.7); this.to('move'); this.wait = 1.1; this.shove = 0; } return [0, 0]; } if (this.s > .62) { this.to('shoot'); this.n = 0; } return [0, 0]; }
    if (this.st === 'shoot') { if (this.s > this.n * .24) { this.n++; G.fire(this, a.set(-.62, .78, .55), 15 + G.hard * 2, this.k.dmg, this.n > 1 ? .25 : .55); } if (this.n >= 3) { this.to('move'); this.wait = rnd(1.0, 2.0) - G.hard * .2; } return [0, 0]; }
    if (d < 2.0 && this.s > .5 && abs(H.pos.y - this.pos.y) < 1.4) { this.shove = 1; this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; }
    if (this.s > this.wait && d < 19 && see() && G.busy('mover') < 2 + G.hard) { this.shove = 0; this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; }
    const lost = this.sees ? 0 : this.lostT || 0; if (this.blocked > .3 && (lost < 1 || random() < dt * .4)) this.side *= -1; let q = to + PI / 2 * this.side, v = this.k.speed * .8; if (d > 12 || !this.sees) { q = to + (.4 + min(1.1, lost * .4)) * this.side; v = this.k.speed; } else if (d < 5.5) { q = to + PI - .6 * this.side; v = this.k.speed; } return [sin(q) * v, cos(q) * v];
  }
  drone(dt, d, to, H) {
    const G = this.G; this.yaw = turn(this.yaw, to, dt * 5); if (this.st === 'wind') { if (this.s > .7) { G.fire(this, a.set(0, -.2, .35), 13, this.k.dmg, .4, 'tape'); if (++this.n >= 2) { this.to('move'); this.wait = rnd(1.4, 2.4); } else this.s = .35; } return [0, 0]; } if (this.s > (this.wait || 1) && d < 16 && G.busy('drone') < 2) { this.n = 0; this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; } this.hover = 2.5 + sin(this.seed * 7) * .5; const q = to + (d > 9 ? .5 : d < 5 ? 2.6 : PI / 2) * this.side; return [sin(q) * this.k.speed, cos(q) * this.k.speed];
  }
  // ---- the forklift: looks, hoots, charges in a line. When he meets a wall he sits there seeing stars, with his battery to you
  lifter(dt, d, to, H) {
    const G = this.G; if (this.st === 'stun') { if (this.s > 2.3) { this.to('move'); this.wait = 1; } return [0, 0]; }
    if (this.st === 'charge') { this.yaw = turn(this.yaw, to, dt * .55); if (!this.did && d < 2.5 && abs(wrap(to - this.yaw)) < 1.1 && H.pos.y - this.pos.y < 1.3) { this.did = 1; G.hurt(this.k.dmg, this.pos, 2.2); } G.smash(a.set(this.pos.x + sin(this.yaw) * 1.6, this.pos.y + .6, this.pos.z + cos(this.yaw) * 1.6), 1.3); if (this.crash) { this.crash = false; if (this.s > .3) { this.to('stun'); G.emit('crash', { f: this }); return [0, 0]; } } if (this.s > 1.45) { this.to('rest'); return [0, 0]; } return [sin(this.yaw) * 13.5, cos(this.yaw) * 13.5]; }
    if (this.st === 'rest') { if (this.s > .9) { this.to('move'); this.wait = rnd(1.2, 2.2); } return [0, 0]; }
    if (this.st === 'wind') { this.yaw = turn(this.yaw, to, dt * (this.s < .75 ? 4 : .6)); if (this.toss) { if (this.s > .8 && !this.did) { this.did = 1; G.lob(this, a.set(0, 1.6, 1.4), H.pos, 12); } if (this.s > 1.2) { this.to('move'); this.wait = rnd(1.5, 2.4); } return [0, 0]; } if (this.s > 1.05) { this.to('charge'); this.crash = false; G.emit('charge', { f: this }); } return [0, 0]; }
    this.yaw = turn(this.yaw, to, dt * 2.1); if (this.s > (this.wait || 1.2) && abs(wrap(to - this.yaw)) < .5 && !H.dead) { this.toss = d > 12 || H.pos.y - this.pos.y > 1.4 || (d > 7 && random() < .4) ? 1 : 0; this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; } return d > 5 ? [sin(this.yaw) * this.k.speed, cos(this.yaw) * this.k.speed] : [0, 0];
  }
  // ---- the Foreman. He works by the book: hook, load, stamp, then he runs hot and opens the vents
  foreman(dt, d, to, H) {
    const G = this.G, z = this.home, ph = this.hp > this.max * .62 ? 0 : this.hp > this.max * .30 ? 1 : 2, fast = 1 - ph * .13; if (ph !== this.phase) { if (this.phase !== undefined) { this.to('roar'); G.emit('roar', { f: this, ph }); if (ph === 1) for (let i = 0; i < 4; i++) G.spawnAt('packer', z.x + sin(i * 1.57) * 9, z.y, z.z + cos(i * 1.57) * 9); if (ph === 2) { for (let i = 0; i < 3; i++) G.spawnAt('drone', z.x + sin(i * 2.1) * 8, z.y, z.z + cos(i * 2.1) * 8); } } this.phase = ph; }
    const st = this.st, face = r => { this.yaw = turn(this.yaw, to, dt * r); };
    if (st === 'roar') { if (this.s > 1.7) this.next(ph); return; }
    if (st === 'move') { face(1.8); const tx = z.x + sin(this.age * .23) * 5, tz = z.z + cos(this.age * .31) * 4.5, ex = tx - this.pos.x, ez = tz - this.pos.z, l = hypot(ex, ez), v = min(l, this.k.speed); if (l > .1) { this.pos.x += ex / l * v * dt; this.pos.z += ez / l * v * dt; } this.moveV = v; if (this.s > 1.1 * fast) { this.moveV = 0; if (!this.plan?.length) return this.next(ph); this.to(this.plan[0]); this.plan.shift(); this.n = 0; } return; }
    this.moveV = 0; if (d < 2.6 && st !== 'hot' && H.pos.y - this.pos.y < 1.4 && this.legT < this.age) { this.legT = this.age + 1.5; }
    if (st === 'hook') { face(this.s < .5 ? 3 : .8); if (!this.did) { this.mark ??= new V3(); if (this.s < .85 * fast) { const lead = .25; this.mark.set(H.pos.x + H.vel.x * lead, z.y, H.pos.z + H.vel.z * lead); const mx = this.mark.x - this.pos.x, mz = this.mark.z - this.pos.z, ml = hypot(mx, mz), q = min(max(ml, 3.4), 14); this.mark.x = this.pos.x + mx / ml * q; this.mark.z = this.pos.z + mz / ml * q; } G.warn(this.mark, 2.5, this.s / (1.2 * fast)); if (this.s > 1.2 * fast) { this.did = 1; G.emit('pound', { p: this.mark, k: 1 }); G.smash(this.mark, 2.6); if (hypot(H.pos.x - this.mark.x, H.pos.z - this.mark.z) < 2.5 && H.pos.y - z.y < 2.4) G.hurt(this.k.dmg, this.mark, 2); if (ph) G.ring(this.mark, 9 + ph * 2, 8); } } else if (this.s > 1.75 * fast) { if (++this.n < 2 + ph) { this.s = .25; this.did = 0; } else this.next(ph); } return; }
    if (st === 'load') { face(2); if (this.s > .7 && this.n < 5 + ph * 2 && this.s > .7 + this.n * .26) { const i = this.n++; a.set(H.pos.x + (i ? rnd(-5.5, 5.5) : 0), z.y, H.pos.z + (i ? rnd(-5.5, 5.5) : 0)); G.lob(this, new V3(-2.4, 5.4, 2.4), a.clone(), 11, 1.35); } if (this.s > 3.2) this.next(ph); return; }
    if (st === 'stamp') { face(1); if (this.s > .85 * fast) { this.s = .1; this.n++; G.emit('pound', { p: this.pos, k: 1.2 }); G.ring(this.pos, 19, 10 + ph * 1.6); if (this.n > 1 + ph) { this.next(ph); } } return; }
    // a log let down from the ship, and it rolls across the floor: over it, or round the end of it
    if (st === 'log') { face(2.4); if (this.s > .5 && this.n < 1 + ph && this.s > .5 + this.n * 1.5) { this.n++; G.log(this, H.pos, random() < .5 ? 1 : -1); } if (this.s > 1.4 + (1 + ph) * 1.5) this.next(ph); return; }
    if (st === 'sweep') { const T = 3.1 * fast; if (this.s > .9) { const q = (this.s - .9) / T; this.sw = q * PI * 2 * (this.dir ||= 1); this.yaw += dt * 2 * PI / T * this.dir; const wa = abs(wrap(to - this.yaw)); if (d < 14 && wa < .16 + 1 / max(d, 3) * .5 && H.pos.y - z.y < 1.0 && !H.crouch) G.hurt(this.k.dmg, this.pos, 1.8); if (q >= 1) { this.dir *= -1; this.next(ph); } } return; }
    if (st === 'hot') { if (this.s > 5.2 - ph * .4) { G.emit('cool', { f: this }); this.next(ph); } return; }
    if (st === 'enter') return; this.next(ph);
  }
  next(ph) { if (!this.plan?.length) { if (this.plan && this.st !== 'hot') { this.plan = null; this.to('hot'); this.G.emit('hot', { f: this }); return; } this.plan = (this.G.plan || [['hook', 'load'], ['sweep', 'hook', 'stamp'], ['stamp', 'sweep', 'load', 'hook']])[ph].slice(); } this.to('move'); }
}
const dy = (H, f) => H.pos.y - f.pos.y;
