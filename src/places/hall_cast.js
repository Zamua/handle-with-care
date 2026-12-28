// Who works only in the storage hall: a crate that grows legs when somebody comes near, and the Stacker, who wants everything in a box.
// step has this = Foe (src/sim/foes.js) and runs in node too; draw has this = FoeGfx (src/gfx/foegfx.js)
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { turn, wrap } from '../sim/hero.js'; import drawn from './hall_look.js'; import { MOVE, BIG, REACH } from './stacker_moves.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x);
function sticker(dt, d, to, H) {
  const G = this.G, dy = abs(H.pos.y - this.pos.y);
  if (!this.out) { if (d < 6.5 && dy < 2.5 || this.hp < this.max || this.age > 16 && d < 13) { this.out = 1; this.yaw = to; this.to('unfold'); G.emit('unfold', { f: this }); } return [0, 0]; }
  if (this.st === 'unfold') { if (this.s > .8) this.to('move'); return [0, 0]; }
  if (this.st === 'leap') { if (!this.did && d < 1.15 && abs(H.pos.y + .5 - this.pos.y - .45) < 1.15) { this.did = 1; G.hurt(this.k.dmg, this.pos, .8); } if (this.gnd && this.s > .15) { this.to('rest'); this.wait = rnd(.9, 1.4); } return [0, 0]; }
  if (this.st === 'wind') { this.yaw = turn(this.yaw, to, dt * 8); if (this.s > .5) { this.to('leap'); this.leap = true; this.gnd = false; const v = min(9, 3.2 + d * 2); this.vel.set(sin(this.yaw) * v, 5.6, cos(this.yaw) * v); G.emit('leap', { f: this }); } return [0, 0]; }
  if (this.st === 'rest') { this.yaw = turn(this.yaw, to, dt * 4); if (this.s > this.wait) this.to('move'); return [sin(to + PI) * 1.4, cos(to + PI) * 1.4]; }
  this.yaw = turn(this.yaw, this.moveV > 1 ? atan2(this.vel.x, this.vel.z) : to, dt * 11); if (d < 3.4 && dy < 1.8 && !H.dead && G.busy('sticker') < 2 && this.s > .3) { this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; }
  if (this.blocked > 0 && this.gnd && random() < dt * 5) { this.gnd = false; this.vel.y = 8.2; } const w = sin(this.age * 1.7 + this.seed) * .7; return d < 2.6 ? [sin(to + 1.5 * this.side) * 3, cos(to + 1.5 * this.side) * 3] : [sin(to + w) * this.k.speed, cos(to + w) * this.k.speed];
}
// ---- the Stacker. He claps a box as big as a room over whoever stands still. The last one of a row jams: he bends down to pull it loose, and then his head can be reached
const PLAN = [['box', 'parcel'], ['box', 'broom', 'box', 'parcel'], ['broom', 'box', 'parcel', 'box']], SLAMS = [2, 3, 3];
const wall = (G, on, b) => { const W = G.bigW ??= [0, 1, 2, 3, 4].map(i => { const m = new Mover('stack', i % 2 ? .2 : BIG.w, i > 3 ? .2 : BIG.h, i % 2 || i > 3 ? BIG.w : .2, 3); m.on = false; G.ph.movers.push(m); return m; }); W.forEach((m, i) => { m.on = on; if (!on) return; const w = b.yaw + i * PI / 2, r = i > 3 ? 0 : BIG.w / 2 - .1; m.yaw = b.yaw; m.pos.set(b.p.x + sin(w) * r, b.p.y + BIG.h, b.p.z + cos(w) * r); }); };
export function bigStep(G, dt) { const f = G.fight?.boss && G.foes.find(f => f.t === 'stacker'), b = f?.box; if (!b) { if (G.bigW?.[0].on) wall(G, false); return; } // under it he is held by its measure alone, so that the camera may stay outside
  { const z = f.home, x = f.pos.x - z.x, y = f.pos.z - z.z, k = min(1, 17.5 / (hypot(x, y) || 1)); if (f.st !== 'enter') { f.pos.x = z.x + min(15, x * k); f.pos.z = z.z + y * k; } }
  wall(G, b.st === 'down' && !f.dead && !f.got && f.st !== 'caught', b); if (f.st === 'caught' && G.hero.st !== 'rail') { const H = G.hero, R = BIG.w / 2 - .6; H.pos.x = max(b.p.x - R, min(b.p.x + R, H.pos.x)); H.pos.z = max(b.p.z - R, min(b.p.z + R, H.pos.z)); H.pos.y = min(H.pos.y, b.p.y + .9); } }
function stacker(dt, d, to, H) {
  const G = this.G, z = this.home, ph = this.hp > this.max * .66 ? 0 : this.hp > this.max * .33 ? 1 : 2, st = this.st, at = x => Array.isArray(x) ? x[ph] : x, face = r => { this.yaw = turn(this.yaw, to, dt * r); }, box = this.box ??= { p: new V3(z.x + 3, z.y, z.z + 5.5), yaw: .3, st: 'down', m: new THREE.Matrix4() }, setDown = () => { if (box.st !== 'held') return; box.st = 'down'; box.p.set(this.pos.x + sin(this.yaw) * 3.6, z.y, this.pos.z + cos(this.yaw) * 3.6); box.yaw = this.yaw; };
  if (ph !== this.phase && st !== 'caught') { if (this.phase !== undefined) { this.to('roar'); this.plan = null; setDown(); this.mark = null; G.emit('roar', { f: this, ph }); for (let i = 0; i < (ph === 1 ? 3 : 4); i++) G.spawnAt(ph === 1 || i % 2 ? 'sticker' : 'packer', z.x + sin(i * 2.1 + 1) * 11, z.y, z.z + cos(i * 2.1 + 1) * 11); } this.phase = ph; return; }
  const next = () => { this.moveV = 0; this.mark = null; if (!this.plan?.length) this.plan = PLAN[ph].slice(); this.to('move'); };
  const walk = (x, y, v, near = .3) => { const ex = x - this.pos.x, ez = y - this.pos.z, l = hypot(ex, ez); if (l < near) { this.moveV = 0; return true; } v = min(v, l * 3 + .4); this.pos.x += ex / l * v * dt; this.pos.z += ez / l * v * dt; this.moveV = v; this.yaw = turn(this.yaw, atan2(ex, ez), dt * 5); return false; };
  if (st === 'enter') return; if (st === 'roar') { this.moveV = 0; face(3); if (this.s > MOVE.roar) next(); return; }
  if (st === 'move') {
    if (!this.goal || this.s < dt * 1.5) { const w = atan2(this.pos.x - z.x, this.pos.z - z.z) + (this.way = -(this.way || 1)) * rnd(1, 2.2), r = rnd(4, 8.5); this.goal = new V3(z.x + sin(w) * r, z.y, z.z + cos(w) * r); this.laps = ph === 2 ? 3 : 0; }
    // the broom is 17 m long, so he comes near before he takes it out
    if (this.s > at(MOVE.move) && this.s < 7) { if (!this.plan?.length) this.plan = PLAN[ph].slice(); if (this.plan[0] === 'broom' && !walk(H.pos.x, H.pos.z, 7 + ph, 11)) return; }
    // in the last third he runs about
    if (walk(this.goal.x, this.goal.z, [3.4, 4.6, 8.6][ph], .8) && this.laps-- > 0) { const w = atan2(this.goal.x - z.x, this.goal.z - z.z) + this.way * 1.9; this.goal.set(z.x + sin(w) * 7.5, z.y, z.z + cos(w) * 7.5); }
    if (d < 2.1 && this.moveV > 6 && H.pos.y - this.pos.y < 2 && !(this.bump > this.age)) { this.bump = this.age + 1.5; G.hurt(8, this.pos, 1.8); } if (this.moveV < .1) face(3); if (this.s > at(MOVE.move)) { this.moveV = 0; if (!this.plan?.length) this.plan = PLAN[ph].slice(); const w = this.plan.shift(); this.n = 0; this.to(w === 'box' ? 'fetch' : w); } return;
  }
  // the box stays where he left it: he goes there first
  if (st === 'fetch') { if (walk(box.p.x, box.p.z, 6 + ph * 1.5, 3.7) || this.s > 4) { this.moveV = 0; this.to('lift'); G.emit('lift', { f: this }); } return; }
  this.moveV = 0; if (st === 'lift') { if (this.s < MOVE.grip) this.yaw = turn(this.yaw, atan2(box.p.x - this.pos.x, box.p.z - this.pos.z), dt * 8); else { box.st = 'held'; face(4); } if (this.s > MOVE.lift) this.to('aim'); return; }
  // the ring on the floor follows Hob, stands still for a moment, and then the box comes down
  if (st === 'aim') {
    const x = H.pos.x - z.x, y = H.pos.z - z.z, k = min(1, REACH / (hypot(x, y) || 1)); a.set(z.x + min(16, x * k), z.y, z.z + y * k); this.mark = this.s < dt * 1.5 || !this.mark ? a.clone() : this.mark.lerp(a, min(1, dt * 8)); face(7); const D = hypot(this.mark.x - this.pos.x, this.mark.z - this.pos.z), v = D > 3.9 ? min(9 + ph * 1.5, (D - 3.8) * 4) : D < 3.2 ? -4 : 0; this.pos.x += sin(this.yaw) * v * dt; this.pos.z += cos(this.yaw) * v * dt; this.moveV = abs(v);
    G.warn(this.mark, BIG.r, this.s / (at(MOVE.aim) + MOVE.contact)); if (this.s > at(MOVE.aim)) { this.to('slam'); G.emit('swing', { f: this }); } return;
  }
  if (st === 'slam') {
    const m = this.mark, D = hypot(m.x - this.pos.x, m.z - this.pos.z), v = this.s < MOVE.contact ? (D - 3.6) / max(.06, MOVE.contact - this.s) : 0; this.yaw = turn(this.yaw, atan2(m.x - this.pos.x, m.z - this.pos.z), dt * 9); this.pos.x += sin(this.yaw) * max(-6, min(16, v)) * dt; this.pos.z += cos(this.yaw) * max(-6, min(16, v)) * dt;
    if (!this.did) { G.warn(m, BIG.r, min(1, (at(MOVE.aim) + this.s) / (at(MOVE.aim) + MOVE.contact))); if (this.s >= MOVE.contact) { this.did = 1; this.n++; box.st = 'down'; box.p.copy(m); box.yaw = this.yaw; G.emit('slam', { p: m }); G.smash(m, 2.4, { hot: true }); const l = hypot(H.pos.x - m.x, H.pos.z - m.z); this.got = l < BIG.w / 2 && H.pos.y < z.y + 2.2 && !H.dead; if (this.got) { G.hurt(14, m, 0); H.vel.set(0, 0, 0); } else if (l < BIG.r + .3 && H.pos.y < z.y + 1) { const w = atan2(H.pos.x - m.x, H.pos.z - m.z); H.pos.x = m.x + sin(w) * (BIG.w * .72 + .3); H.pos.z = m.z + cos(w) * (BIG.w * .72 + .3); } } }
    if (this.got && this.did && this.s > MOVE.contact + .25) { this.got = false; this.to('caught'); G.emit('caughtin', { f: this }); return; }
    if (this.s > MOVE.slam) { if (this.n >= SLAMS[ph]) { this.to('hot'); G.emit('hot', { f: this }); } else { box.st = 'held'; this.to('again'); } } return;
  }
  if (st === 'caught') { if (this.s > MOVE.caught) { box.st = 'held'; H.inv = max(H.inv, 1.4); this.to('again'); } return; }
  if (st === 'again') { face(3); if (this.s > MOVE.again) this.to('aim'); return; }
  if (st === 'hot') { this.yaw = turn(this.yaw, atan2(box.p.x - this.pos.x, box.p.z - this.pos.z), dt * 5); if (this.s > at(MOVE.hot)) { this.to('free'); G.emit('loose', { f: this }); G.emit('cool', { f: this }); } return; }
  if (st === 'free') { this.pos.x -= sin(this.yaw) * 1.6 * dt; this.pos.z -= cos(this.yaw) * 1.6 * dt; if (this.s > MOVE.free) next(); return; }
  if (st === 'parcel') { face(3); const P = MOVE.parcel, N = at(P.n); if (this.n < N && this.s > P.first + this.n * at(P.every)) { const i = this.n++; a.set(H.pos.x + H.vel.x * .5 * (i % 2), z.y, H.pos.z + H.vel.z * .5 * (i % 2)); G.lob(this, new V3(.45, 7.4, 3.7), a.clone(), 11, 1.2); } if (this.s > P.first + P.rest + N * at(P.every)) next(); return; }
  // the broom goes once round, as wide as the floor. It is low: over it
  if (st === 'broom') { const T = at(MOVE.broom.turn), w = MOVE.broom.wind; if (this.s < w) { face(2); this.sw = 0; this.dir = this.way || 1; } else { const q = (this.s - w) / T; this.sw = q; this.yaw += dt * 2 * PI / T * this.dir; if (d < 17 && abs(wrap(to - this.yaw)) < .14 + .5 / max(d, 2) && H.pos.y - z.y < .75) G.hurt(this.k.dmg, this.pos, 1.8); if (q >= 1) { this.sw = 0; next(); } } return; }
  next();
}
export default {
  sticker: { kind: { hp: 34, r: .48, h: .95, mid: .5, speed: 5.6, wash: 30, xp: 12, dmg: 6, near: 5, tumble: .45 }, step: sticker, draw: drawn.sticker },
  stacker: { kind: { hp: 5600, r: 1.25, h: 8, mid: 4.6, speed: 3.4, wash: 800, xp: 800, dmg: 12, heavy: 2, solder: 3, boss: 1, aim: [6.6, 4.0] }, step: stacker, draw: drawn.stacker },
};
