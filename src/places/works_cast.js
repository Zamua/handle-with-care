// Who works only in the clockworks: the Winder, who runs only as long as his spring does and has a friend to wind him, and the Sergeant in a clock case, who walks all round the inside of a drum.
// step has this = Foe (src/sim/foes.js) and runs in node too; draw has this = FoeGfx (src/gfx/foegfx.js)
import * as THREE from 'three'; import { turn, wrap } from '../sim/hero.js'; import { Frame } from '../sim/tilt.js'; import drawn from './works_foes.js'; import { DRILL } from './works_rules.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), Z = new V3(0, 0, 1), rnd = (x, y) => x + random() * (y - x), clamp = (x, a, b) => max(a, min(b, x));
// how long a spring lasts, how long winding takes
export const SPRING = { full: 11, low: 3.5, wind: 1.25 };
const mate = f => { let best = null; for (const o of f.G.foes) if ((o.o || o) !== f && o.t === 'winder' && !o.dead && !(o.o || o).led) { const d = hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z); if (abs(o.pos.y - f.pos.y) < 2 && d < 24 && (!best || d < best.d)) best = { f: o.o || o, p: o.pos, d }; } return best; };
function winder(dt, d, to, H) {
  const G = this.G; this.run ??= SPRING.full * rnd(.45, 1); const M = mate(this);
  if (this.st === 'winding') { const m = M?.f; if (!m || M.d > 2 || m.run > SPRING.low * 2 && this.s > .1) { this.to('move'); return [0, 0]; } this.yaw = turn(this.yaw, atan2(M.p.x - this.pos.x, M.p.z - this.pos.z), dt * 12); if (this.s > SPRING.wind) { m.run = SPRING.full; if (m.st === 'empty') m.to('move'); G.emit('wound', { f: m }); this.to('move'); } return [0, 0]; }
  // run down: he stands where he is, and is as harmless as a lamp
  if (this.run <= 0) { if (this.st !== 'empty') { this.to('empty'); this.leap = false; G.emit('rundown', { f: this }); } return [0, 0]; } if (this.st === 'empty') this.to('move'); this.run -= dt;
  // the other one comes first
  if (M && M.f.run !== undefined && M.f.run < SPRING.low && this.gnd && this.st !== 'leap' && this.run > 1) { const w = atan2(M.p.x - this.pos.x, M.p.z - this.pos.z); if (M.d < 1.15) { this.to('winding'); return [0, 0]; } if (this.st !== 'move') this.to('move'); this.yaw = turn(this.yaw, w, dt * 14); return [sin(w) * 8.5, cos(w) * 8.5]; }
  return this.packer(dt, d, to, H);
}
// ---- the Sergeant. w: how far round the drum he stands (0 at the bottom), z: how far along it. Everything is worked out on the unrolled drum
export const BELL = { n: [3, 4, 5], every: .42, roll: 2.5, ring: 1.1, r: 3.1 }, PEND = { long: 9, swing: 3.4, wide: 1.7 }, EMPTY = [8, 7.5, 7], MAXLOW = 13, TURN = .24;
const PLAN = [['drill', 'bells'], ['drill', 'pend', 'bells'], ['drill', 'bells', 'pend', 'drill']];
const drumOf = G => G.copper?.find(c => c.k === 'drum');
// the frame of somebody who stands at w, z in the drum, his feet h from the copper
export const stand = (f, D, w, z, h = 0) => { const C = D.m.pos, R = D.e.r - h; f.pos.set(C.x + sin(w) * R, C.y - cos(w) * R, C.z + z); const F = f.tilt ??= new Frame(); F.q.setFromAxisAngle(Z, w); F.t.set(0, 0, 0); F.set(); return f; };
const spot = (D, w, z, h, o = new V3()) => o.set(D.m.pos.x + sin(w) * (D.e.r - h), D.m.pos.y - cos(w) * (D.e.r - h), D.m.pos.z + z);
function sergeant(dt) {
  const G = this.G, H = G.hero, D = drumOf(G); if (!D) return; const R = D.e.r, C = D.m.pos, st = this.st, sp = D.m.sp || 0; if (!this.bells) { this.w ??= 0; this.z ??= 5; this.yaw = PI; this.bells = []; this.help = []; this.way = 1; } this.w += sp * dt;
  const hx = H.pos.x - C.x, hy = H.pos.y - C.y, hw = atan2(hx, -hy), hz = H.pos.z - C.z, high = R - hypot(hx, hy), dw = wrap(hw - this.w) * R, dz = hz - this.z, d = this.d = hypot(dw, dz), to = this.toH = atan2(dw, dz), ph = this.hp > this.max * .66 ? 0 : this.hp > this.max * .33 ? 1 : 2, face = r => { this.yaw = turn(this.yaw, to, dt * r); };
  const go = (w, v) => { this.w += sin(w) * v * dt / R; this.z = clamp(this.z + cos(w) * v * dt, -9, 9); this.moveV = v; }, next = () => { this.moveV = 0; this.to('move'); }; stand(this, D, this.w, this.z); this.gnd = true;
  this.bellStep(dt, D, hw, hz, high); this.pendStep(dt, D, hw, hz, high);
  if (st === 'enter') { this.moveV = 0; return; } if (ph !== this.phase) { const was = this.phase; this.phase = ph; if (was !== undefined) { this.to('roar'); this.plan = null; this.empty = 0; this.arm = 0; G.emit('roar', { f: this, ph }); return; } }
  if (ph === 2 && !this.dead) { this.dv = (this.dv || 0) + dt; G.drumV = TURN * (this.dv % 18 < 9 ? 1 : -1); } else G.drumV = 0;
  if (st === 'roar') { this.moveV = 0; face(3); if (this.s > 2.3) next(); return; }
  if (st === 'alert' || st === 'sleep') { next(); return; }
  if (st === 'move') { this.arm = 0; const near = d < 5, far = d > 7.5; face(4); if (far) go(this.yaw, d > 16 ? 10 : [4.2, 5.2, 6.4][ph]); else if (near) go(this.yaw + PI, 2.2); else go(this.yaw + PI / 2 * this.way, 1.6); if (this.s > [1.7, 1.4, 1.1][ph] && d < 14 || this.s > 5) { this.way = -this.way; this.plan ??= PLAN[ph].slice(); const k = this.plan.shift(); this.n = 0; this.moveV = 0; if (k) this.to(k); else { this.plan = null; this.to('hot'); this.wound = 0; this.sent = 0; G.emit('hot', { f: this }); } } return; }
  this.moveV = 0;
  if (st === 'drill') {
    // "Left!" is where Hob has his left when he looks at him: the side of the Sergeant's right fist. In the last third the word is wrong half of the time, the arm never is
    const T = DRILL.beat[ph], n = DRILL.calls[ph]; if (!this.arm) { this.arm = this.n && random() < .45 ? this.last : -(this.last || (random() < .5 ? 1 : -1)); this.last = this.arm; this.did = 0; this.word = ph === 2 && random() < .5 ? -this.arm : this.arm; G.emit('shout', { f: this, left: this.word < 0 }); }
    if (this.s < T * .62) { face(5); if (d > 6.5) go(this.yaw, 5); }
    if (this.s >= T && !this.did) { this.did = 1; const fw = dw * sin(this.yaw) + dz * cos(this.yaw), lx = dw * cos(this.yaw) - dz * sin(this.yaw); if (fw > -1 && fw < DRILL.reach && lx * this.arm > -.35 && abs(lx) < 5.4 && high < 2.7) G.hurt(this.k.dmg, this.pos, 1.9); const q = this.yaw; G.emit('slam', { p: spot(D, this.w + (sin(q) * 4 + cos(q) * 2 * this.arm) / R, this.z + cos(q) * 4 - sin(q) * 2 * this.arm, 0), tilt: this.tilt }); }
    if (this.s > T + .38) { this.arm = 0; if (++this.n >= n) next(); else this.s = 0; } return;
  }
  if (st === 'bells') { face(3); if (this.n < BELL.n[ph] && this.s > .7 + this.n * BELL.every) { const i = this.n++, w = this.yaw + (i - (BELL.n[ph] - 1) / 2) * .42; this.bells.push({ w: this.w + sin(w) * 2 / R, z: this.z + cos(w) * 2, vw: sin(w) * 8, vz: cos(w) * 8, t: 0, roll: 0 }); G.emit('bellout', { p: this.pos }); } if (this.s > 1.1 + BELL.n[ph] * BELL.every) next(); return; }
  if (st === 'pend') { face(2); if (!this.did && this.s > .8) { this.did = 1; this.pend = { t: 0, z: clamp(hz, -8, 8), w0: hw - PEND.wide, k: 0 }; G.emit('pend', { f: this }); } if (this.s > 1.5) next(); return; }
  // run down. Two little ones come to wind him; as long as nobody gets to him he stays that way, but not for ever
  if (st === 'hot') {
    if (this.sent < 2 && this.s > 1 + this.sent * .7) { const s = this.sent++ ? 1 : -1, f = G.spawnAt('winder', C.x, C.y, C.z, this.zone); f.drop = false; f.w = this.w + s * 1.9; f.z = clamp(-this.z, -7, 7); stand(f, D, f.w, f.z); f.boss = this; f.led = q => help.call(f, q, D); f.st = 'move'; this.help.push(f); }
    if (this.wound >= 1 || this.s > MAXLOW || this.sent >= 2 && this.s > EMPTY[ph] && !this.help.some(f => !f.dead)) { for (const f of this.help) if (!f.dead) f.die({}); this.help = []; this.to('wake'); G.emit('cool', { f: this }); } return;
  }
  if (st === 'wake') { if (this.s > 1.1) next(); return; } next();
}
// one of those who come to wind him: along the drum to his back, and then he turns the key
function help(dt, D) {
  this.s += dt; this.age += dt; this.flash = max(0, this.flash - dt * 7); if (this.dead) return; const B = this.boss, R = D.e.r; this.w += (D.m.sp || 0) * dt; if (B.dead) return this.die({}); const bw = B.w - sin(B.yaw) * 1.6 / R, bz = B.z - cos(B.yaw) * 1.6, x = wrap(bw - this.w) * R, y = bz - this.z, l = hypot(x, y), q = atan2(x, y);
  if (this.stag > 0) this.stag -= dt; else if (l > .5) { if (this.st !== 'move') this.to('move'); const v = min(5.4, l * 6); this.w += sin(q) * v * dt / R; this.z += cos(q) * v * dt; this.moveV = v; this.yaw = turn(this.yaw, q, dt * 12); this.run = 9; } else { this.moveV = 0; if (this.st !== 'winding') this.to('winding'); this.yaw = turn(this.yaw, B.yaw, dt * 9); B.wound = (B.wound || 0) + dt / 3.2; } stand(this, D, this.w, this.z); this.gnd = true;
}
// what rolls, rings and goes off; and what swings
const extra = {
  bellStep(dt, D, hw, hz, high) { const G = this.G, R = D.e.r; for (const b of [...this.bells || []]) { b.t += dt; const k = b.t < BELL.roll ? 1 : max(0, 1 - (b.t - BELL.roll) * 4); b.w += (b.vw * k / R + (D.m.sp || 0)) * dt; b.z += b.vz * k * dt; b.roll += hypot(b.vw, b.vz) * k * dt / .55; if (abs(b.z) > 12) { b.vz *= -1; b.z = clamp(b.z, -12, 12); } const d = hypot(wrap(hw - b.w) * R, hz - b.z); if (!b.rang && b.t > BELL.roll) { b.rang = 1; G.emit('ring', { p: spot(D, b.w, b.z, .6) }); } if (b.t > BELL.roll + BELL.ring || d < 1 && high < 1.4 && b.t > .25 || this.dead) { this.bells.splice(this.bells.indexOf(b), 1); const p = spot(D, b.w, b.z, .6); if (d < BELL.r && high < 3.2 && !this.dead) G.hurt(11, p, 1.7); G.emit('blast', { p, r: BELL.r }); } } },
  pendStep(dt, D, hw, hz, high) { const q = this.pend, G = this.G; if (!q) return; q.t += dt; const out = q.t > PEND.long || this.dead; q.k = clamp(q.k + (out ? -dt : dt) / .9, 0, 1); if (out && !q.k) { this.pend = null; return; } q.w0 += (D.m.sp || 0) * dt; q.z += clamp(hz - q.z, -1, 1) * 1.3 * dt; q.a = PEND.wide * -cos(q.t * 2 * PI / PEND.swing); q.w = q.w0 + PEND.wide + q.a; const s = Math.sign(sin(q.t * 2 * PI / PEND.swing)); if (s !== q.s) { q.s = s; G.emit('swish', { p: spot(D, q.w, q.z, 2) }); } if (q.k > .8 && abs(wrap(hw - q.w)) * D.e.r < 1.5 && abs(hz - q.z) < 1.25 && high < 3) G.hurt(12, spot(D, q.w, q.z, 1, a).clone(), 2.2); },
};
export default {
  winder: { kind: { hp: 46, r: .40, h: .95, mid: .5, speed: 7.6, wash: 30, xp: 14, dmg: 7, tumble: .5 }, step: winder, draw: drawn.winder },
  sergeant: { kind: { hp: 5400, r: 1.35, h: 6.4, mid: 3.4, speed: 4, wash: 900, xp: 900, dmg: 12, heavy: 2, solder: 3, boss: 1, aim: [4.4, 3.4],
    // his case takes most of it, until the spring has run down. The key in his back is what counts
    soft(f, k, from, o) { if (f.st !== 'hot') { if (!o.splash) o.clang = 1; return k * .75; } if (from) { const F = f.in ? null : f.tilt, p = F ? F.in(from) : from, q = F ? F.in(f.pos) : f.pos; if (abs(wrap(atan2(p.x - q.x, p.z - q.z) - f.yaw)) > 1.9) { o.key = 1; return k * 1.7; } } return k; } }, step: sergeant, draw: drawn.sergeant, more: extra },
};
