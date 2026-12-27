// Who works only in the storage hall: the Sticker, a crate until somebody comes near, and the Stacker, who wants everything in its place.
// step has this = Foe (src/sim/foes.js) and runs in node too; draw has this = FoeGfx (src/gfx/foegfx.js)
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { turn, wrap } from '../sim/hero.js'; import drawn from './hall_look.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x);
// how long a label slows him, and what one jump takes off that
export const LABEL = { t: 2, jump: 1.05, slow: .5 };
export const stick = G => { G.sticky = LABEL.t; G.emit('label', {}); };
function sticker(dt, d, to, H) {
  const G = this.G, dy = abs(H.pos.y - this.pos.y);
  if (!this.out) { if (d < 4.4 && dy < 2.5 || this.hp < this.max || this.age > 16 && d < 13) { this.out = 1; this.yaw = to; this.to('unfold'); G.emit('unfold', { f: this }); } return [0, 0]; }
  if (this.st === 'unfold') { if (this.s > .5) this.to('move'); return [0, 0]; }
  if (this.st === 'leap') { if (!this.did && d < 1.15 && abs(H.pos.y + .5 - this.pos.y - .45) < 1.15) { this.did = 1; if (G.hurt(this.k.dmg, this.pos, .5)) stick(G); } if (this.gnd && this.s > .15) { this.to('rest'); this.wait = rnd(.9, 1.4); } return [0, 0]; }
  if (this.st === 'wind') { this.yaw = turn(this.yaw, to, dt * 8); if (this.s > .5) { this.to('leap'); this.leap = true; this.gnd = false; const v = min(9, 3.2 + d * 2); this.vel.set(sin(this.yaw) * v, 5.6, cos(this.yaw) * v); G.emit('leap', { f: this }); } return [0, 0]; }
  if (this.st === 'rest') { this.yaw = turn(this.yaw, to, dt * 4); if (this.s > this.wait) this.to('move'); return [sin(to + PI) * 1.4, cos(to + PI) * 1.4]; }
  this.yaw = turn(this.yaw, this.moveV > 1 ? atan2(this.vel.x, this.vel.z) : to, dt * 11); if (d < 3.4 && dy < 1.8 && !H.dead && G.busy('sticker') < 2 && this.s > .3) { this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; }
  if (this.blocked > 0 && this.gnd && random() < dt * 5) { this.gnd = false; this.vel.y = 8.2; } const w = sin(this.age * 1.7 + this.seed) * .7; return d < 2.6 ? [sin(to + 1.5 * this.side) * 3, cos(to + 1.5 * this.side) * 3] : [sin(to + w) * this.k.speed, cos(to + w) * this.k.speed];
}
// ---- the Stacker. His boxes stay where they fall, and a box that stands crooked is more than he can bear: he bends down to it, and then his head can be reached
const S = 1.9, MOST = 22, PLAN = [['row', 'parcel', 'row'], ['row', 'broom', 'parcel', 'row'], ['broom', 'row', 'parcel', 'row']];
export const stacks = G => G.stacks ??= [];
const lay = (G, p, yaw, crook) => { const L = stacks(G); let y = p.y; for (const b of L) if (!b.gone && hypot(b.p.x - p.x, b.p.z - p.z) < S * .8) y = max(y, b.y1 + S); if (y > p.y + S * 2.2) return null; const m = new Mover('stack', S, S, S, 3), b = { p: new V3(p.x, y, p.z), y1: y, y: y + 15, v: 0, yaw, crook, m, t: 0, st: 'fall', k: random() * 3 | 0 }; m.yaw = yaw; m.on = false; G.ph.movers.push(m); L.push(b); if (L.filter(b => !b.gone).length > MOST) L.find(b => !b.gone && b.st === 'stand').gone = .01; return b; };
export const dropAll = G => { for (const b of stacks(G)) { const i = G.ph.movers.indexOf(b.m); if (i >= 0) G.ph.movers.splice(i, 1); } G.stacks = []; };
export function stackStep(G, dt) {
  const H = G.hero; if (G.stacks?.length && !G.fight?.boss && !G.zones.door.fin) dropAll(G); if (G.zones.door.fin) for (const b of stacks(G)) b.gone ||= .01; for (const b of [...stacks(G)]) { b.t += dt; if (b.gone) { b.gone += dt * 3; b.m.on = false; if (b.gone >= 1) { G.stacks.splice(G.stacks.indexOf(b), 1); G.ph.movers.splice(G.ph.movers.indexOf(b.m), 1); } continue; }
    if (b.st === 'fall') { const T = .85; G.warn(b.p, 1.35, min(1, b.t / T)); b.y = b.y1 + 15 * (1 - (b.t / T) ** 2); if (b.t >= T) { b.y = b.y1; b.st = 'stand'; b.m.on = true; G.emit('stacked', { b }); if (hypot(H.pos.x - b.p.x, H.pos.z - b.p.z) < 1.3 && H.pos.y > b.y1 - .5 && H.pos.y < b.y1 + S) { G.hurt(12, b.p, 1.8); const w = atan2(H.pos.x - b.p.x, H.pos.z - b.p.z), k = 1.75; H.pos.x = b.p.x + sin(w) * k; H.pos.z = b.p.z + cos(w) * k; } G.smash(b.p, 1.2, { hot: true }); } }
    else { let y = 0; for (const o of G.stacks) if (o !== b && !o.gone && o.st === 'stand' && o.y1 < b.y1 && hypot(o.p.x - b.p.x, o.p.z - b.p.z) < S * .8) y = max(y, o.y1 + S); y = max(y, b.base ?? (b.base = G.zones.door.p.y)); if (b.y > y + .01) { b.v += 26 * dt; b.y = max(y, b.y - b.v * dt); } else b.v = 0; b.y1 = b.y; b.p.y = b.y; }
    b.m.yaw = b.yaw; b.m.pos.set(b.p.x, b.y + S, b.p.z); }
}
function stacker(dt, d, to, H) {
  const G = this.G, z = this.home, ph = this.hp > this.max * .66 ? 0 : this.hp > this.max * .33 ? 1 : 2, fast = [1, .88, .70][ph], st = this.st, face = r => { this.yaw = turn(this.yaw, to, dt * r); };
  if (ph !== this.phase) { if (this.phase !== undefined) { this.to('roar'); this.plan = null; G.emit('roar', { f: this, ph }); for (let i = 0; i < (ph === 1 ? 3 : 4); i++) G.spawnAt(ph === 1 || i % 2 ? 'sticker' : 'packer', z.x + sin(i * 2.1 + 1) * 11, z.y, z.z + cos(i * 2.1 + 1) * 11); } this.phase = ph; return; }
  const next = () => { this.moveV = 0; if (this.plan && !this.plan.length) { this.plan = null; const B = stacks(G).filter(b => !b.gone && b.st === 'stand' && b.crook && b.y1 < z.y + .5); this.box = B.sort((p, q) => p.p.distanceTo(this.pos) - q.p.distanceTo(this.pos))[0]; return this.to('seek'); } this.plan ??= PLAN[ph].slice(); this.to('move'); };
  const walk = (x, y, v, near = .3) => { const ex = x - this.pos.x, ez = y - this.pos.z, l = hypot(ex, ez); if (l < near) { this.moveV = 0; return true; } v = min(v, l * 3 + .4); this.pos.x += ex / l * v * dt; this.pos.z += ez / l * v * dt; this.moveV = v; this.yaw = turn(this.yaw, atan2(ex, ez), dt * 5); return false; };
  if (st === 'enter') return; if (st === 'roar') { this.moveV = 0; face(3); if (this.s > 2.4) next(); return; }
  if (st === 'move') { if (!this.goal || this.s < dt * 1.5) { const w = atan2(this.pos.x - z.x, this.pos.z - z.z) + (this.way = -(this.way || 1)) * rnd(1, 2.2), r = rnd(4, 8.5); this.goal = new V3(z.x + sin(w) * r, z.y, z.z + cos(w) * r); this.laps = ph === 2 ? 3 : 0; }
    // in the last third he runs about and takes boxes away under his arm
    if (walk(this.goal.x, this.goal.z, [3.4, 4.6, 8.6][ph], .8) && this.laps-- > 0) { const w = atan2(this.goal.x - z.x, this.goal.z - z.z) + this.way * 1.9; this.goal.set(z.x + sin(w) * 7.5, z.y, z.z + cos(w) * 7.5); const b = stacks(G).find(b => !b.gone && b.st === 'stand' && hypot(b.p.x - this.pos.x, b.p.z - this.pos.z) < 4); if (b) { b.gone = .01; G.emit('tidied', { b }); } }
    if (d < 2.1 && this.moveV > 6 && H.pos.y - this.pos.y < 2 && !(this.bump > this.age)) { this.bump = this.age + 1.5; G.hurt(8, this.pos, 1.8); } if (this.moveV < .1) face(3); if (this.s > (ph === 2 ? 3.4 : 1.9 * fast)) { this.moveV = 0; const w = this.plan.shift(); this.to(w); this.n = 0; } return; }
  this.moveV = 0;
  // a row of boxes from left to right, through the place where he stands
  if (st === 'row') { face(this.s < .5 ? 5 : 0); if (this.s > .7 * fast && !this.did) { this.did = 1; const w = this.yaw + PI / 2, s = this.hand = -(this.hand || 1), c = H.pos; this.rowAt = [...Array(7)].map((_, i) => { const q = (i - 3) * s * 2.15; return new V3(c.x + sin(w) * q, z.y, c.z + cos(w) * q); }).filter(p => hypot(p.x - z.x, p.z - z.z) < 15.6 && hypot(p.x - this.pos.x, p.z - this.pos.z) > 2.4); } if (this.did && this.n < this.rowAt.length && this.s > .7 * fast + this.n * .15) { const i = this.n++, k = i % 3 === 1; lay(G, this.rowAt[i], this.yaw + (k ? rnd(.3, .6) * (random() < .5 ? -1 : 1) : 0), k); if (!i) G.emit('rowfall', { f: this }); } if (this.did && this.s > 2.5 * fast) next(); return; }
  if (st === 'parcel') { face(3); const N = 2 + ph; if (this.n < N && this.s > .8 + this.n * .7 * fast) { const i = this.n++; a.set(H.pos.x + H.vel.x * .5 * (i % 2), z.y, H.pos.z + H.vel.z * .5 * (i % 2)); G.lob(this, new V3(-1.2, 6, 1.6), a.clone(), 11, 1.2); } if (this.s > 1.5 + N * .7 * fast) next(); return; }
  // the broom goes once round, as wide as the floor. It is low: over it
  if (st === 'broom') { const T = 3.3 * fast; if (this.s < 1) { face(2); this.sw = 0; this.dir = this.way || 1; } else { const q = (this.s - 1) / T; this.sw = q; this.yaw += dt * 2 * PI / T * this.dir; if (d < 17 && abs(wrap(to - this.yaw)) < .14 + .5 / max(d, 2) && H.pos.y - z.y < .75) G.hurt(this.k.dmg, this.pos, 1.8); if (q >= 1) { this.sw = 0; next(); } } return; }
  if (st === 'seek') { const b = this.box; if (!b || b.gone) { if (this.s > .2) { this.to('hot'); G.emit('hot', { f: this }); } return; } if (walk(b.p.x, b.p.z, 5.5, 2.7) || this.s > 5) { this.moveV = 0; this.to('hot'); G.emit('hot', { f: this, b }); } return; }
  if (st === 'hot') { if (this.box && !this.box.gone) { this.yaw = turn(this.yaw, atan2(this.box.p.x - this.pos.x, this.box.p.z - this.pos.z), dt * 5); this.box.yaw += sin(this.s * 9) * dt * .25; } if (this.s > 5.2 - ph * .5) { if (this.box) { this.box.crook = false; this.box = null; } G.emit('cool', { f: this }); next(); } return; }
  next();
}
export default {
  sticker: { kind: { hp: 34, r: .48, h: .95, mid: .5, speed: 5.6, wash: 30, xp: 12, dmg: 3, near: 5, tumble: .45 }, step: sticker, draw: drawn.sticker },
  stacker: { kind: { hp: 5600, r: 1.25, h: 8, mid: 4.6, speed: 3.4, wash: 800, xp: 800, dmg: 12, heavy: 2, solder: 3, boss: 1, aim: [6.6, 2.9] }, step: stacker, draw: drawn.stacker },
};
