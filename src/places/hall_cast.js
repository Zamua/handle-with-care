// Who works only in the storage hall: a crate that grows legs when somebody comes near, and the Stacker, who wants everything in a box.
// step has this = Foe (src/sim/foes.js) and runs in node too; draw has this = FoeGfx (src/gfx/foegfx.js)
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { turn, wrap } from '../sim/hero.js'; import drawn from './hall_look.js'; import * as Pile from './hall_stack.js'; import { MOVE, BIG, REACH, SPOT, PLAN, SLAMS, post, tower } from './stacker_moves.js'; import { watch, where } from '../sim/bend.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x);
function sticker(dt, d, to, H) {
  const G = this.G, dy = abs(H.pos.y - this.pos.y);
  if (!this.out) { if (d < 6.5 && dy < 2.5 || this.hp < this.max || this.age > 16 && d < 13) { this.out = 1; this.yaw = to; this.to('unfold'); G.emit('unfold', { f: this }); } return [0, 0]; }
  if (this.st === 'unfold') { if (this.s > .8) this.to('move'); return [0, 0]; }
  if (this.st === 'leap') { if (!this.did && d < 1.15 && abs(H.pos.y + .5 - this.pos.y - .45) < 1.15) { this.did = 1; G.hurt(this.k.dmg, this.pos, .8); } if (this.gnd && this.s > .15) { this.to('rest'); this.wait = rnd(.9, 1.4); } return [0, 0]; }
  if (this.st === 'wind') { this.yaw = turn(this.yaw, to, dt * 8); if (this.s > .5) { this.to('leap'); this.leap = true; this.gnd = false; const v = min(9, 3.2 + d * 2); this.vel.set(sin(this.yaw) * v, 5.6, cos(this.yaw) * v); G.emit('leap', { f: this }); } return [0, 0]; }
  if (this.st === 'rest') { this.yaw = turn(this.yaw, to, dt * 4); if (this.s > this.wait) this.to('move'); return [sin(to + PI) * 1.4, cos(to + PI) * 1.4]; }
  this.yaw = turn(this.yaw, this.moveV > 1 ? atan2(this.vel.x, this.vel.z) : to, dt * 11); /* while he is at it they keep away (standBack in game.js) */ if (G.standBack() > 1 && d < 9 && this.gnd) { const q = to + (d < 6.5 ? 2.5 : 1.6) * this.side, v = d < 6.5 ? 5 : 3; return [sin(q) * v, cos(q) * v]; } if (d < 3.4 && dy < 1.8 && !H.dead && G.busy('sticker') < (G.standBack() ? 1 : 2) && this.s > .3) { G.helped = 1; this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; }
  if (this.blocked > 0 && this.gnd && random() < dt * 5) { this.gnd = false; this.vel.y = 8.2; } const w = sin(this.age * 1.7 + this.seed) * .7; return d < 2.6 ? [sin(to + 1.5 * this.side) * 3, cos(to + 1.5 * this.side) * 3] : [sin(to + w) * this.k.speed, cos(to + w) * this.k.speed];
}
// ---- the Stacker. He claps a box as big as a room over whoever stands still. The last one of a row jams: he bends down to pull it loose, and then his head can be reached
// Four things only he does: Packed! (box), Special delivery (parcel), House of boxes (stack), Clean sweep (broom). + : he goes straight on to it
// They come in strings (PLAN), and each has its own answer. box: roll out of the mark late; the second time he holds it up longer and the mark goes on following; later a ring runs out from it. parcel: the first and third are kicked to where Hob runs to, the second at his feet. stack: it falls where he is running to, so turn round. broom: jump
const wall = (G, on, b) => { const W = G.bigW ??= [0, 1, 2, 3, 4].map(i => { const m = new Mover('stack', i % 2 ? .2 : BIG.w, i > 3 ? .2 : BIG.h, i % 2 || i > 3 ? BIG.w : .2, 3); m.on = false; m.glass = true; G.ph.movers.push(m); return m; }); W.forEach((m, i) => { m.on = on; if (!on) return; const w = b.yaw + i * PI / 2, r = i > 3 ? 0 : BIG.w / 2 - .1; m.yaw = b.yaw; m.pos.set(b.p.x + sin(w) * r, b.p.y + BIG.h, b.p.z + cos(w) * r); }); };
export function bigStep(G, dt) { const f = G.fight?.boss && G.foes.find(f => f.t === 'stacker'), b = f?.box; Pile.piles(G, dt, f?.st === 'stack' && !f.dead); if (!b) { if (G.bigW?.[0].on) wall(G, false); return; } // under it he is held by its measure alone, so that the camera may stay outside
  { const z = f.home, x = f.pos.x - z.x, y = f.pos.z - z.z, k = min(1, 17.5 / (hypot(x, y) || 1)); if (f.st !== 'enter') { f.pos.x = z.x + min(15, x * k); f.pos.z = z.z + y * k; } }
  wall(G, b.st === 'down' && !f.dead && !f.got && f.st !== 'caught', b); if (f.st === 'caught' && G.hero.st !== 'rail') { const H = G.hero, R = BIG.w / 2 - .6; H.pos.x = max(b.p.x - R, min(b.p.x + R, H.pos.x)); H.pos.z = max(b.p.z - R, min(b.p.z + R, H.pos.z)); H.pos.y = min(H.pos.y, b.p.y + .9); } }
function stacker(dt, d, to, H) {
  const G = this.G, z = this.home, ph = this.hp > this.max * .66 ? 0 : this.hp > this.max * .33 ? 1 : 2, st = this.st, at = x => Array.isArray(x) ? x[ph] : x, face = (r, w = to) => { this.yaw = turn(this.yaw, w, dt * r); }, box = this.box ??= { p: new V3(z.x + 3, z.y, z.z + 5.5), yaw: .3, st: 'down', m: new THREE.Matrix4() }, setDown = () => { if (box.st !== 'held') return; box.st = 'down'; box.p.set(this.pos.x + sin(this.yaw) * 3.6, z.y, this.pos.z + cos(this.yaw) * 3.6); box.yaw = this.yaw; };
  watch(G, dt); const refill = () => { if (this.plan?.length) return; const L = PLAN[ph], i = this.turnOf ??= {}; i[ph] = (i[ph] ?? -1) + 1; this.plan = L[i[ph] % L.length].slice(); };
  if (ph !== this.phase && st !== 'caught') { if (this.phase !== undefined) { this.to('roar'); this.plan = null; this.fresh = 1; this.back = 0; Pile.clear(G); setDown(); this.mark = null; G.emit('roar', { f: this, ph }); for (let i = 0; i < (ph === 1 ? 3 : 4); i++) G.spawnAt(ph === 1 || i % 2 ? 'sticker' : 'packer', z.x + sin(i * 2.1 + 1) * 11, z.y, z.z + cos(i * 2.1 + 1) * 11); } this.phase = ph; return; }
  const next = () => { this.moveV = 0; this.mark = null; refill(); const w = this.plan[0], go = w[0] === '+'; this.goal = null; if (go || this.fresh) { this.plan.shift(); this.fresh = 0; this.n = 0; const k = go ? w.slice(1) : w; this.to(k === 'box' ? 'fetch' : k); } else this.to('move'); };
  const walk = (x, y, v, near = .3) => { const ex = x - this.pos.x, ez = y - this.pos.z, l = hypot(ex, ez); if (l < near) { this.moveV = 0; return true; } v = min(v, l * 3 + .4); this.pos.x += ex / l * v * dt; this.pos.z += ez / l * v * dt; this.moveV = v; this.yaw = turn(this.yaw, atan2(ex, ez), dt * 5); return false; };
  if (st === 'enter') return; if (st === 'roar') { this.moveV = 0; face(3); if (this.s > MOVE.roar) next(); return; }
  // between two moves he strolls round Hob with his hands behind his back, stops, and measures him for the box, or shows him what he thinks of him. taunt: seconds since he stopped
  if (st === 'move') {
    refill(); const T = at(MOVE.move), k = this.plan[0].replace('+', ''); if (!this.goal || this.s < dt * 1.5) { const w = atan2(this.pos.x - z.x, this.pos.z - z.z) + (this.way = -(this.way || 1)) * rnd(.7, 1.3), r = rnd(4, 7.5); this.goal = new V3(z.x + sin(w) * r, z.y, z.z + cos(w) * r); }
    this.taunt = this.s - (T - MOVE.taunt); if (this.taunt < 0) { walk(this.goal.x, this.goal.z, [3.4, 4.2, 5.2][ph], .8); return; }
    // the broom is 17 m long, so he comes near before he takes it out
    this.moveV = 0; face(4); if (this.s < T) return; if (k === 'broom' && this.s < T + 2.5 && !walk(H.pos.x, H.pos.z, 7 + ph, 11)) return;
    this.moveV = 0; this.plan.shift(); this.n = 0; this.to(k === 'box' ? 'fetch' : k); return;
  }
  // the box stays where he left it: he goes there first
  if (st === 'fetch') { if (walk(box.p.x, box.p.z, 8 + ph, 3.7) || this.s > 4) { this.moveV = 0; this.to('lift'); G.emit('lift', { f: this }); } return; }
  this.moveV = 0; if (st === 'lift') { if (this.s < MOVE.grip) this.yaw = turn(this.yaw, atan2(box.p.x - this.pos.x, box.p.z - this.pos.z), dt * 8); else { box.st = 'held'; face(4); } if (this.s > MOVE.lift) this.to('aim'); return; }
  // the ring on the floor follows Hob, stands still for a moment, and then the box comes down
  if (st === 'aim') {
    this.held = this.n === 1; const AIM = at(MOVE.aim) + (this.held ? MOVE.hold : 0); /* he has caught him with the last one: one more, but only at his feet, so that it jams after all */ where(G, this.n >= SLAMS[ph] ? 0 : min(1, AIM + MOVE.contact - this.s) + .06, a); const x = a.x - z.x, y = a.z - z.z, k = min(1, REACH / (hypot(x, y) || 1)); a.set(z.x + min(16, x * k), z.y, z.z + y * k); this.mark = this.s < dt * 1.5 || !this.mark ? a.clone() : this.mark.lerp(a, min(1, dt * 10)); face(7); const D = hypot(this.mark.x - this.pos.x, this.mark.z - this.pos.z), far = this.held ? 7.4 : 5.2 /* so that one sees his arms: he steps back for it and comes with the box. Held back: further */, v = D > far + .25 ? min(9 + ph * 1.5, (D - far) * 4) : D < far - .25 ? -min(7, (far - D) * 5) : 0; this.pos.x += sin(this.yaw) * v * dt; this.pos.z += cos(this.yaw) * v * dt; this.moveV = abs(v);
    G.warn(this.mark, BIG.r, this.s / (AIM + MOVE.contact)); if (this.s > AIM) { this.aimed = AIM; this.to('slam'); G.emit('swing', { f: this }); } return;
  }
  if (st === 'slam') {
    const m = this.mark, D = hypot(m.x - this.pos.x, m.z - this.pos.z), v = this.s < MOVE.contact ? (D - 3.6) / max(.06, MOVE.contact - this.s) : 0; this.yaw = turn(this.yaw, atan2(m.x - this.pos.x, m.z - this.pos.z), dt * 9); this.pos.x += sin(this.yaw) * max(-6, min(16, v)) * dt; this.pos.z += cos(this.yaw) * max(-6, min(16, v)) * dt;
    if (!this.did) { G.warn(m, BIG.r, min(1, (this.aimed + this.s) / (this.aimed + MOVE.contact))); if (this.s >= MOVE.contact) { this.did = 1; this.n++; box.st = 'down'; box.p.copy(m); box.yaw = this.yaw; G.emit('slam', { p: m }); G.smash(m, 2.4, { hot: true }); const l = hypot(H.pos.x - m.x, H.pos.z - m.z); this.got = l < BIG.w / 2 && H.pos.y < z.y + 2.2 && !H.dead; if (this.got) { G.hurt(14, m, 0); H.vel.set(0, 0, 0); } else if (l < BIG.r + .3 && H.pos.y < z.y + 1) { const w = atan2(H.pos.x - m.x, H.pos.z - m.z); H.pos.x = m.x + sin(w) * (BIG.w * .72 + .3); H.pos.z = m.z + cos(w) * (BIG.w * .72 + .3); } } }
    /* the floor jumps after it: a moment later the ring runs out */ if (this.did === 1 && this.s > MOVE.contact + .14) { this.did = 2; if (!this.got && (ph > 1 || ph && this.n >= SLAMS[ph])) G.ring(m.clone(), 11, 8.5); }
    if (this.got && this.did && this.s > MOVE.contact + .25) { this.got = false; this.to('caught'); G.emit('caughtin', { f: this }); return; }
    if (this.s > MOVE.slam) { if (this.n >= SLAMS[ph]) { this.to('hot'); G.emit('hot', { f: this }); } else if (this.n === 1 && !ph) this.to('peek'); else { box.st = 'held'; this.to('again'); } } return;
  }
  if (st === 'caught') { if (this.s > MOVE.caught) { box.st = 'held'; H.inv = max(H.inv, 1.4); this.to('again'); } return; }
  // is he in it? A pat on the lid, the near side up, a look underneath: empty
  if (st === 'peek') { this.yaw = turn(this.yaw, atan2(box.p.x - this.pos.x, box.p.z - this.pos.z), dt * 5); if (this.s > MOVE.peek) { box.st = 'held'; this.to('again'); } return; }
  if (st === 'again') { face(3); if (this.s > MOVE.again) this.to('aim'); return; }
  if (st === 'hot') { this.yaw = turn(this.yaw, atan2(box.p.x - this.pos.x, box.p.z - this.pos.z), dt * 5); if (this.s > at(MOVE.hot)) { this.to('free'); G.emit('loose', { f: this }); G.emit('cool', { f: this }); } return; }
  if (st === 'free') { this.pos.x -= sin(this.yaw) * 1.6 * dt; this.pos.z -= cos(this.yaw) * 1.6 * dt; if (this.s > MOVE.free) next(); return; }
  // Special delivery: he juggles them, lets one after the other drop on to his boot and kicks it at Hob, left, right, left. The last one comes down on his own head
  if (st === 'parcel') { face(3); const P = post(ph); if (this.n < P.n && this.s >= P.first + this.n * P.E) { const i = this.n++; where(G, i % 2 ? 0 : MOVE.parcel.fly, a).setY(z.y); G.lob(this, new V3((i % 2 ? 1 : -1) * .45, 1.7, 2.5), a.clone(), 11, MOVE.parcel.fly); G.emit('volley', { f: this }); } if (this.s > P.end) next(); return; }
  // House of boxes: a tower as high as himself, box by box, beside the line to Hob. Then he goes round it until it stands between them, leans back and shoves it over
  if (st === 'stack') {
    const P = tower(ph), S = MOVE.stack, end = this.plan?.[0]?.[0] === '+' ? P.down + S.short : P.end; if (this.s < dt * 1.5 || !this.site) { let best = -1; for (const o of [.5, -.5, .9, -.9, 1.4, -1.4]) { const w = to + o, x = this.pos.x + sin(w) * SPOT, y = this.pos.z + cos(w) * SPOT, g = G.ph.floor(x, z.y + 1.5, y, 4), q = min(4, hypot(x - H.pos.x, y - H.pos.z)) - abs(o) * .5 - (hypot(x - z.x, y - z.z) > 14 ? 5 : 0) - (hypot(x - box.p.x, y - box.p.z) < 3.4 ? 3 : 0) - (g && abs(g.p.y - z.y) < .25 ? 0 : 6); if (q > best || !this.site || best < 0) { best = q; (this.site ??= new V3()).set(x, z.y, y); } } this.tower = null; this.line = null; }
    const T = this.site, look = r => { this.yaw = turn(this.yaw, atan2(T.x - this.pos.x, T.z - this.pos.z), dt * r); }, up = !this.tower || !this.tower.gone;
    if (this.s < P.up) { look(6); if (this.n < P.n && this.s >= P.first + this.n * P.every) { this.n++; this.tower = Pile.place(G, T, this.yaw, this.tower); G.emit('piled', { p: T, n: this.n }); } return; }
    if (this.s < P.push) { const free = this.s < P.lock, lead = P.push + MOVE.stack.fall - this.s; /* while he leans back he still goes round it a little */ const late = !free && this.s < P.push - .12; if (free || late || !this.line) { where(G, min(1.5, P.down - this.s), a); this.want = atan2(a.x - T.x, a.z - T.z); } const w = atan2(T.x - this.pos.x, T.z - this.pos.z), v = free ? max(-2.6, min(2.6, wrap(this.want - w) * 5)) : late ? max(-1.5, min(1.5, wrap(this.want - w) * 5)) : wrap((this.line ??= w) - w) * 8, q = w + v * dt, r = hypot(T.x - this.pos.x, T.z - this.pos.z), R = r + ((free ? SPOT : SPOT + .60) - r) * min(1, dt * (free ? 5 : 9)); this.pos.x = T.x - sin(q) * R; this.pos.z = T.z - cos(q) * R; this.moveV = abs(v) * R; look(12); if (!free && this.did < 1) { this.did = 1; this.line = q; if (up) Pile.topple(G, this.tower, q, lead - MOVE.stack.fall, MOVE.stack.fall); G.emit('heave1', { f: this }); } if (late) { this.line = q; if (this.tower) this.tower.dir = q; } return; }
    // hands on it, and all his weight after them
    if (this.did < 2) { this.did = 2; G.emit('shoved', { f: this, up }); } const u = this.s - P.push; if (u < .35) { const v = (up ? 1.9 : 4.4) * (1 - u / .35); this.pos.x += sin(this.yaw) * v * dt; this.pos.z += cos(this.yaw) * v * dt; this.moveV = v; } if (this.s > end) { this.site = null; next(); } return;
  }
  // Clean sweep: once round over his head, down on the floor, and then all the way round, as wide as the floor. It is low: over it
  if (st === 'broom') {
    const B = MOVE.broom, T = at(B.turn), w = B.wind; this.hurry = this.plan?.[0]?.[0] === '+'; if (this.s < w) { if (this.s < dt * 1.5) this.dir = this.back ? -1 : 1; /* always from the left first: there the buttons on a phone don't hide it */ this.sw = 0; face(this.s < .5 ? 3 : 4, to - this.dir * B.twist * (this.s < .5 ? 0 : 1)); if (this.s > .5) G.over(this, { c: this.pos, w: this.yaw, dir: this.dir, r0: 2.5, r1: 17, k: this.s / w }); if (this.s + dt >= w) G.emit('broomdown', { f: this }); return; }
    const q = (this.s - w) / T; if (q < 1) { this.sw = q; if (q < .95) G.over(this, { c: this.pos, w: this.yaw, dir: this.dir, r0: 2.5, r1: 17, k: 1 }); const v = min(1, (this.s - w) * 5) * min(1, (1 - q) * 9 + .12); this.yaw += dt * 2 * PI / T * 1.09 * v * this.dir; if (d < 17 && abs(wrap(to - this.yaw)) < .14 + .5 / max(d, 2) && H.pos.y - z.y < .75) G.hurt(this.k.dmg, this.pos, 1.8); return; }
    this.sw = 0; if (ph > 1 && !this.back) { this.back = 1; this.to('broom'); return; } if (this.s > w + T + (this.hurry ? B.short : B.rest)) { this.back = 0; next(); } return;
  }
  next();
}
export default {
  sticker: { kind: { hp: 34, r: .48, h: .95, mid: .5, speed: 5.6, wash: 30, xp: 12, dmg: 6, near: 5, tumble: .45 }, step: sticker, draw: drawn.sticker },
  stacker: { kind: { hp: 4300, r: 1.25, h: 8, mid: 4.6, speed: 3.4, wash: 800, xp: 800, dmg: 12, heavy: 2, solder: 3, boss: 1, aim: [6.6, 4.0] }, step: stacker, draw: drawn.stacker },
};
