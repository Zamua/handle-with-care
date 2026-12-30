// Who works only in the clockworks: the Winder, who runs only as long as his spring does and has a friend to wind him, and the Sergeant in a clock case, who walks all round the inside of a drum.
// step has this = Foe (src/sim/foes.js) and runs in node too; draw has this = FoeGfx (src/gfx/foegfx.js)
import * as THREE from 'three'; import { turn, wrap } from '../sim/hero.js'; import { Frame } from '../sim/tilt.js'; import drawn from './works_foes.js'; import { DRILL } from './works_rules.js'; import { BELL, PEND, EMPTY, MAXLOW, SALUTE, SWING, FOLLOW, MARCH, STAMP, WAVE, bellTime } from './works_moves.js';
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
// strings of orders, always in this order: + = straight on from the one before. The first of the two ends with a breather, the second with his spring run down
const PLAN = [[['drill', '+stamp'], ['bells', '+march']], [['pend', '+drill', '+stamp'], ['bells', '+march', '+stamp']], [['pend', '+drill', '+stamp'], ['march', '+bells', '+stamp']]], REST = 3.6;
const drumOf = G => G.copper?.find(c => c.k === 'drum');
// the frame of somebody who stands at w, z in the drum, his feet h from the copper
export const stand = (f, D, w, z, h = 0) => { const C = D.m.pos, R = D.e.r - h; f.pos.set(C.x + sin(w) * R, C.y - cos(w) * R, C.z + z); const F = f.tilt ??= new Frame(); F.q.setFromAxisAngle(Z, w); F.t.set(0, 0, 0); F.set(); return f; };
const spot = (D, w, z, h, o = new V3()) => o.set(D.m.pos.x + sin(w) * (D.e.r - h), D.m.pos.y - cos(w) * (D.e.r - h), D.m.pos.z + z);
function sergeant(dt) {
  const G = this.G, H = G.hero, D = drumOf(G); if (!D) return; const R = D.e.r, C = D.m.pos, st = this.st, sp = D.m.sp || 0; if (!this.bells) { this.w ??= 0; this.z ??= 5; this.yaw = PI; this.bells = []; this.help = []; this.way = 1; } this.w += sp * dt;
  const hx = H.pos.x - C.x, hy = H.pos.y - C.y, hw = atan2(hx, -hy), hz = H.pos.z - C.z, high = R - hypot(hx, hy), dw = wrap(hw - this.w) * R, dz = hz - this.z, d = this.d = hypot(dw, dz), to = this.toH = atan2(dw, dz), ph = this.hp > this.max * .66 ? 0 : this.hp > this.max * .33 ? 1 : 2, face = r => { this.yaw = turn(this.yaw, to, dt * r); };
  const go = (w, v) => { this.w += sin(w) * v * dt / R; this.z = clamp(this.z + cos(w) * v * dt, -9, 9); this.moveV = v; }, begin = k => { this.n = 0; this.moveV = 0; this.arm = 0; this.to(k); }, next = () => { this.moveV = 0; const P = this.plan; if (P?.[0]?.[0] === '+') return begin(P.shift().slice(1)); if (P && !P.length) { this.plan = null; if (this.odd) { this.odd = 0; this.to('hot'); this.wound = 0; this.sent = 0; G.emit('hot', { f: this }); return; } this.rest = REST; } this.to('move'); }; stand(this, D, this.w, this.z); this.gnd = true;
  { const v = wrap(hw - (this.hw0 ?? hw)) * R / max(dt, .004); this.hw0 = hw; this.run_ = (this.run_ || 0) + (clamp(v, -9, 9) - (this.run_ || 0)) * min(1, dt * 5); } // which way Hob runs
  this.bellStep(dt, D, hw, hz, high); this.pendStep(dt, D, hw, hz, high); this.waveStep(dt, D, hw, hz, high);
  if (st === 'enter') { this.moveV = 0; return; } if (ph !== this.phase) { const was = this.phase; this.phase = ph; if (was !== undefined) { this.to('roar'); this.plan = null; this.rest = this.odd = 0; this.waves = []; this.arm = 0; G.emit('roar', { f: this, ph }); return; } }
  G.drumV = 0; // he keeps out of the way of what swings
  { const q = this.pend; if (q && !q.held && q.k > .3 && st !== 'march') { const e = this.z - q.z, o = abs(e) < .3 ? (this.z > 0 ? -1 : 1) : Math.sign(e), room = o > 0 ? 9 - q.z : 9 + q.z, g = room > 2.7 ? o : -o; if (abs(e) < 2.7 || g !== o) this.z = clamp(this.z + g * 4 * dt, -9, 9); } }
  if (st === 'roar') { this.moveV = 0; face(3); if (this.s > 2.3) next(); return; }
  if (st === 'alert' || st === 'sleep') { next(); return; }
  if (st === 'move') { this.arm = 0; const near = d < 5, far = d > 7.5; face(4); if (far) go(this.yaw, d > 16 ? 10 : [4.2, 5.2, 6.4][ph]); else if (near) go(this.yaw + PI, 2.2); else go(this.yaw + PI / 2 * this.way, 2.0); if (this.s > (this.rest || [1.5, 1.3, 1.1][ph]) && d < 14 || this.s > 5) { this.way = -this.way; this.rest = 0; if (!this.plan?.length) { const i = this.turnOf ??= {}; i[ph] = (i[ph] ?? -1) + 1; this.odd = i[ph] % 2; this.plan = PLAN[ph][this.odd].slice(); } begin(this.plan.shift()); } return; }
  this.moveV = 0; { /* whoever runs on round the drum ends up over his head, where no picture holds them both: so he comes after him, also in the middle of a string */ const l = abs(dw); if (l < FOLLOW.from) this.after = 0; else if (/salute|bells|march|stamp|drill/.test(st)) { const S = this.after ||= Math.sign(dw), v = min(FOLLOW.v, (l - FOLLOW.from) * 2.5 + .5); this.w += S * v * dt / R; this.moveV = v; } }
  if (st === 'drill') {
    // "Left!" is where Hob has his left when he looks at him: the side of the Sergeant's right fist. Always the same calls in the same order (DRILL.calls), in strict time, so that one can count along; a small letter: that one he holds back, and in the last part he shouts the wrong word with it. The arm never is
    const T = DRILL.beat[ph], L = DRILL.calls[ph], c = L[this.n], held = c === 'r' || c === 'l', hold = held ? DRILL.hold : 0; if (!this.arm) { this.arm = /L/i.test(c) ? -1 : 1; this.did = 0; this.word = held && ph === 2 ? -this.arm : this.arm; G.emit('shout', { f: this, left: this.word < 0 }); }
    const W = T * .66, u = this.du = (this.s < W ? this.s : this.s < W + hold ? W : this.s - hold) / T; this.hd = hold ? clamp((this.s - W) / hold, 0, 1) : 0;
    if (this.s < T + hold - DRILL.still) { face(5); if (d > 6.5) go(this.yaw, 5); }
    if (u >= 1 && !this.did) { this.did = 1; const fw = dw * sin(this.yaw) + dz * cos(this.yaw), lx = dw * cos(this.yaw) - dz * sin(this.yaw); if (fw > -1 && fw < DRILL.reach && lx * this.arm > -.35 && abs(lx) < 5.4 && high < 2.7) G.hurt(this.k.dmg, this.pos, 1.9); const q = this.yaw; G.emit('slam', { p: spot(D, this.w + (sin(q) * 4 + cos(q) * 2 * this.arm) / R, this.z + cos(q) * 4 - sin(q) * 2 * this.arm, 0), tilt: this.tilt }); }
    if (this.s > T + hold + .38) { this.arm = 0; if (++this.n >= L.length) next(); else this.s = 0; } return;
  }
  // a boot goes up, higher than one thinks it can, and comes down: jump. In the last part twice, and the second time he waits
  if (st === 'stamp') {
    const hit = this.fall = this.n ? STAMP.again : STAMP.hit; if (this.s < hit) face(2.5); if (!this.did && this.s >= hit) { this.did = 1; this.wave(this.w + (sin(this.yaw) * 1 + cos(this.yaw) * .95) / R, this.z + cos(this.yaw) * 1 - sin(this.yaw) * .95); G.emit('halt', { f: this }); if (d < 2.6 && high < 1.6) G.hurt(this.k.dmg, this.pos, 1.8); }
    if (this.s > hit + STAMP.after) { if (++this.n < (ph > 1 ? 2 : 1)) { this.s = 0; this.did = 0; } else this.to('salute'); } return;
  }
  // counted off: he salutes, and that is a good moment for Hob
  if (st === 'salute') { face(3); if (!this.did && this.s > .34) { this.did = 1; G.emit('salute', { f: this }); } if (this.s > SALUTE) next(); return; }
  // out of the little door in his case, one after the other, a row on the copper; then the whole row goes off with one shove, and he puts his fists over his ears
  if (st === 'bells') {
    const B = bellTime(ph), i = this.n; if (this.s < B.push - .7) { const t = min(1.4, B.push - this.s + d / 10), x = dw + clamp(this.run_ || 0, -7, 7) * t; this.yaw = turn(this.yaw, atan2(x, dz), dt * (i ? 2.4 : 5)); /* the whole row turns with him, to where Hob is running */ } if (this.s < B.push) this.row = this.yaw;
    if (i < B.n && this.s > B.first + i * B.every) { this.n++; this.bells.push({ w: this.w, z: this.z, vw: sin(this.row), vz: cos(this.row), t: 0, roll: 0, held: 1, at: this.s, x: (i - (B.n - 1) / 2) * BELL.gap, h: 1.8 }); }
    for (const b of this.bells) if (b.held) { const u = clamp((this.s - b.at) / B.lay, 0, 1), e = u * u * (3 - 2 * u), x = b.x * e, z = 1.35 + 2.0 * e; b.w = this.w + (sin(this.row) * z + cos(this.row) * x) / R; b.z = this.z + cos(this.row) * z - sin(this.row) * x; b.h = 3.25 - 3.25 * e + sin(u * PI) * .7; if (u >= 1 && !b.down) { b.down = 1; b.h = 0; G.emit('bellout', { p: spot(D, b.w, b.z, .6) }); } if (this.s >= B.push) { const q = this.row + b.x * .085; b.held = 0; b.h = 0; b.t = 0; b.vw = sin(q) * 8.5; b.vz = cos(q) * 8.5; } }
    if (this.s >= B.push && !this.did) { this.did = 1; G.emit('bellgo', { f: this, p: spot(D, this.w + sin(this.row) * 3 / R, this.z + cos(this.row) * 3, .6) }); } if (this.s > B.push + .5) face(.35); if (this.s > B.end) next(); return;
  }
  // he takes his line, has the big one come down in front of him, drags it back with both fists and heaves it
  if (st === 'pend') {
    const S = this.side ||= Math.sign(dw + (this.run_ || 0) * .8) || 1; if (this.s < SWING.grab) { this.yaw = turn(this.yaw, S * PI / 2, dt * 7); this.z += clamp(clamp(hz, -8, 8) - this.z, -7 * dt, 7 * dt); const room = S * dw; if (room < 7) this.w -= S * min(6.5, (7 - room) * 5) * dt / R; this.moveV = 3; } else this.yaw = turn(this.yaw, S * PI / 2, dt * 9);
    if (!this.pend && this.s < SWING.grab) { this.pend = { t: 0, z: this.z, w: this.w + S * 4.3 / R, w0: hw, k: 0, held: 1, S }; G.emit('pend', { f: this }); } const q = this.pend, u = this.s; if (q?.held) {
      q.z = this.z; const back = u > SWING.grab + .12 && u < SWING.back; if (back) { go(this.yaw + PI, 4.2); this.moveV = 2; } if (u > SWING.grab && !this.did) { this.did = 1; G.emit('pendgrab', { f: this }); }
      const near = 4.3 - 1.1 * clamp((u - SWING.grab) / .3, 0, 1) + .5 * clamp((u - SWING.back - .1) / .2, 0, 1); q.w = this.w + S * near / R; if (u >= SWING.go) { q.held = 0; q.t = 0; q.a0 = max(.30, S * wrap(hw + clamp(this.run_ || 0, -7, 7) * .5 / R - q.w)); /* where he is in the half second it takes */ q.w0 = q.w + S * q.a0; G.emit('pendgo', { f: this, p: spot(D, q.w, q.z, 2) }); } }
    if (u > SWING.go && u < SWING.go + .22) go(this.yaw, 5); if (u > SWING.end) { this.side = 0; next(); } return;
  } this.side = 0;
  // About turn: he marches on the spot, and it is the drum that goes. The floor brings Hob to his boots. From the second part of the fight on he turns about in the middle, and the floor with him
  if (st === 'march') {
    const M = MARCH, S0 = this.dirM ??= Math.sign(dw) || 1, two = ph > 1, u = this.s, turnd = two && u >= M.first + M.turn, S = turnd ? -S0 : S0, on = u >= M.first && u < M.end; this.yaw = turn(this.yaw, u < M.snap ? -S0 * PI / 2 : S * PI / 2, dt * (u < M.snap ? 9 : 17)); this.walks = on ? S : 0;
    this.w -= sp * dt; stand(this, D, this.w, this.z); if (on) { const v = -S * M.v[ph]; G.drumV = v + (v - sp) * 3; } else if (u >= M.end) G.drumV = -sp * 5;
    if (!this.did && u >= M.snap) { this.did = 1; G.emit('aboutturn', { f: this }); } if (this.did === 1 && turnd) { this.did = 2; G.emit('aboutturn', { f: this }); } if (this.did < 3 && u >= M.end) { this.did = 3; G.emit('halt', { f: this }); if (d < M.r && high < 1.6) G.hurt(this.k.dmg, this.pos, 1.8); }
    const k = Math.floor((u - M.first) / M.beat); if (on && k !== this.stepN) { this.stepN = k; if (k & 1) this.wave(this.w + S * .9 / R, this.z); G.emit('stomp', { f: this, p: spot(D, this.w + S * .9 / R, this.z, 0) }); if (d < M.r && high < 1.6) G.hurt(9, this.pos, 1.7); }
    if (this.did === 3 && u >= M.end + .28) { this.did = 4; G.emit('stomp', { f: this, p: this.pos }); G.emit('salute', { f: this }); } if (u > M.end + (this.plan?.length ? M.on : M.rest)) { this.dirM = this.stepN = undefined; this.walks = 0; next(); } return;
  } this.walks = 0; this.dirM = this.stepN = undefined;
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
  wave(w, z) { (this.waves ??= []).push({ w, z, r: 1.2 }); },
  // round and round on the copper, and it goes with the copper
  waveStep(dt, D, hw, hz, high) { for (const q of [...this.waves || []]) { q.w += (D.m.sp || 0) * dt; q.r += WAVE.v * dt; const l = hypot(wrap(hw - q.w) * D.e.r, hz - q.z); if (!q.hit && !this.dead && abs(l - q.r) < WAVE.thick && high < WAVE.high) { q.hit = 1; this.G.hurt(9, spot(D, q.w, q.z, .5), 1.5); } if (q.r > WAVE.far || this.dead) this.waves.splice(this.waves.indexOf(q), 1); } },
  bellStep(dt, D, hw, hz, high) { const G = this.G, R = D.e.r; for (const b of [...this.bells || []]) { if (b.held && this.st === 'bells' && !this.dead) continue; if (b.held) { b.held = b.h = 0; b.t = BELL.roll; b.vw = b.vz = 0; } b.t += dt; const k = b.t < BELL.roll ? 1 : max(0, 1 - (b.t - BELL.roll) * 4); b.w += (b.vw * k / R + (D.m.sp || 0)) * dt; b.z += b.vz * k * dt; b.roll += hypot(b.vw, b.vz) * k * dt / .55; if (abs(b.z) > 12) { b.vz *= -1; b.z = clamp(b.z, -12, 12); } const d = hypot(wrap(hw - b.w) * R, hz - b.z); if (!b.rang && b.t > BELL.roll) { b.rang = 1; G.emit('ring', { p: spot(D, b.w, b.z, .6) }); } if (b.t > BELL.roll + BELL.ring || d < 1 && high < 1.4 && b.t > .25 || this.dead) { this.bells.splice(this.bells.indexOf(b), 1); const p = spot(D, b.w, b.z, .6); if (d < BELL.r && high < 3.2 && !this.dead) G.hurt(11, p, 1.7); G.emit('blast', { p, r: BELL.r }); } } },
  pendStep(dt, D, hw, hz, high) { const q = this.pend, G = this.G; if (!q) return; if (q.held && (this.st !== 'pend' || this.dead)) { q.held = 0; q.t = PEND.long + 1; q.a0 = 0; } if (q.held) { q.k = min(1, q.k + dt / .75); return; } if (q.a0 === 0) { q.k = max(0, q.k - dt / .9); if (!q.k) this.pend = null; return; } q.t += dt; const out = q.t > PEND.long || this.dead; q.k = clamp(q.k + (out ? -dt : dt) / .9, 0, 1); if (out && !q.k) { this.pend = null; return; } q.w0 += (D.m.sp || 0) * dt; q.z += clamp(hz - q.z, -1, 1) * 1.3 * dt; { const k = min(1, q.t / 1.8), e = k * k * (3 - 2 * k), A0 = q.a0 / cos(PEND.shove); /* thrown, not let go */ q.a = -q.S * (A0 + (PEND.wide - A0) * e) * cos(PEND.shove + q.t * 2 * PI / PEND.swing); q.w = q.w0 + q.a; } const s = Math.sign(sin(PEND.shove + q.t * 2 * PI / PEND.swing)); if (s !== q.s) { q.s = s; G.emit('swish', { p: spot(D, q.w, q.z, 2) }); } if (q.k > .8 && abs(wrap(hw - q.w)) * D.e.r < 1.5 && abs(hz - q.z) < 1.25 && high < 3) G.hurt(12, spot(D, q.w, q.z, 1, a).clone(), 2.2); },
};
export default {
  winder: { kind: { hp: 46, r: .40, h: .95, mid: .5, speed: 7.6, wash: 30, xp: 14, dmg: 7, tumble: .5 }, step: winder, draw: drawn.winder },
  sergeant: { kind: { hp: 3400, r: 1.35, h: 6.4, mid: 3.4, speed: 4, wash: 900, xp: 900, dmg: 12, heavy: 2, solder: 3, boss: 1, aim: [4.4, 3.4],
    // his case takes most of it, until the spring has run down. The key in his back is what counts
    soft(f, k, from, o) { if (f.st !== 'hot') { if (!o.splash) o.clang = 1; return k * .75; } if (from) { const F = f.in ? null : f.tilt, p = F ? F.in(from) : from, q = F ? F.in(f.pos) : f.pos; if (abs(wrap(atan2(p.x - q.x, p.z - q.z) - f.yaw)) > 1.9) { o.key = 1; return k * 1.7; } } return k; } }, step: sergeant, draw: drawn.sergeant, more: extra },
};
