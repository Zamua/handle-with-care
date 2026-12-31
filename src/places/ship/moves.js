// From the coats to the clocks: what is solid in the rooms that a bolt brings, the big lamp that looks for him and calls robots, doors that fly open before the board, robots that are busy carrying furniture until they notice him. And how all of it is drawn, with every belt, every fan and all copper that lets go in the ship.
// The rules run without a page. What stands there: bake/ship_parts/moves.py, loose things: bake/ship_gears/moves.py
import { Strips } from '../../gfx/strips.js'; import { Motor } from '../../gfx/snowride.js'; import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { Lines, ramps } from '../../sim/grind.js'; import grind from '../city/grind.js'; import { Ironing } from '../../gfx/ironing.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, clamp = (x, a, b) => max(a, min(b, x)), rad = PI / 180, UP = new V3(0, 1, 0), Z1 = new V3(0, 0, 1), a = new V3(), b = new V3(), c = new V3();
// the lamp: how fast its light walks, how wide it is, how long he may stand in it, how long it holds on to him, when it may call again, and how often in all
export const LAMP = { v: 5, r: 2.3, seen: .5, hold: 3.2, rest: 10, calls: 3, call: .8 };
// how near he is when a door flies open, and how far behind him it falls shut
const DOOR = { on: 16, off: 26 };
// the ironing board leans in the snow at the top of the slide. He takes it with him (hire in ../snow_rules.js), and at the bottom it slides on without him and stays there
export const more = [{ k: 'hire', p: [50.6, 22, -58.4], a: 230 }, { k: 'block', p: [-88.6, 28.6, 6.8], size: [10.8, .4, 7.6] }];       // block: the upper side of the two plates that let go, should somebody glide down on to it
const BOTTOM = { x: -46.1, y: 8.05, edge: -36 };
const state = G => G.moves9 ??= { lifts: [], doors: [], eye: null };
// what the board slides along and jumps from is felt, seen and heard as in the city. Its events get names of their own here, because `slide` is the ironing board's in the snow
const asCity = G => ({ city: { board: G.ship.board }, emit: (n, e) => G.emit('board_' + n, e) });
const tell = (G, id) => { if (!G.said.has(id)) { G.said.add(id); G.emit('say', { id }); } };
// ---- furniture in a room that moves: y is its foot, above the floor of the room
const solids = (G, id, L) => L.map(([x, y, z, w, h, d]) => { const m = new Mover('room:' + id, w, h, d, 3); m.at0 = new V3(x, y + h, z); G.ph.movers.push(m); return m; });
// ---- the lamp. Its light goes to and fro along a line; what stands in between throws a shadow in which it does not see him
class Eye {
  constructor(G, e) { this.p = new V3(...e.p); this.by = e.by; this.home = e.home; this.paths = e.paths.map(P => { const L = P.map(p => new V3(...p)), S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + L[i].distanceTo(L[i - 1])); return { L, S, len: S.at(-1) }; }); this.aim = this.paths[0].L[0].clone(); this.n = 0; this.reset(); }
  reset() { this.st = 'look'; this.t = 0; this.see = 0; this.rest = 0; this.k = 0; this.s = 0; this.dir = 1; this.called = false; }
  at(P, s, o) { let i = 1; while (i < P.L.length - 1 && P.S[i] < s) i++; return o.lerpVectors(P.L[i - 1], P.L[i], clamp((s - P.S[i - 1]) / (P.S[i] - P.S[i - 1]), 0, 1)); }
  // does its light fall on him: near the line of light, and nothing in the way
  lit(G) { const m = c.copy(G.hero.pos); m.y += .9; const d = a.copy(this.aim).sub(this.p).normalize(), w = b.copy(m).sub(this.p), l = w.dot(d); return l > 0 && w.addScaledVector(d, -l).length() < LAMP.r && G.ph.clear(this.p.clone().addScaledVector(d, 1.6), m.clone(), true); }
  step(G, dt) {
    const H = G.hero, p = H.pos, on = !H.dead && !H.lock && this.home.some(([x0, x1, z0, z1]) => p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) && p.y > 12 && !G.quiet, P = this.paths[G.done.has('r:' + this.by) ? 1 : 0]; this.rest = max(0, this.rest - dt); this.t += dt; this.k += ((on ? 1 : 0) - this.k) * min(1, dt * 2.5);
    if (!on) { if (this.st !== 'look') { this.st = 'look'; this.t = 0; } this.see = 0; }
    if (this.st === 'look') {
      this.s += this.dir * LAMP.v * dt; if (this.s > P.len) { this.s = P.len; this.dir = -1; } if (this.s < 0) { this.s = 0; this.dir = 1; } const to = this.at(P, this.s, a), l = to.distanceTo(this.aim); this.aim.lerp(to, l < .3 ? 1 : min(1, 14 * dt / l));
      const lit = on && this.lit(G); this.see = clamp(this.see + (lit ? dt : -dt * .8), 0, LAMP.seen); if (this.see >= LAMP.seen) { this.st = 'seen'; this.t = 0; this.lostT = 0; this.called = false; G.emit('spotted', { p: this.p }); }
    } else {
      const l = a.copy(p).sub(this.aim).length(); this.aim.lerp(p, min(1, 11 * dt / max(l, .01))); this.lostT = this.lit(G) ? 0 : this.lostT + dt;
      if (!this.called && this.t > LAMP.call) { this.called = true; if (!this.rest && this.n < LAMP.calls) { this.rest = LAMP.rest; this.n++; this.call(G); } }
      if (this.t > LAMP.hold || this.lostT > .9) { this.st = 'look'; this.see = 0; this.t = 0; let bs = 0, bd = 1e9; for (let s = 0; s <= P.len; s += 1) { const d = this.at(P, s, a).distanceTo(this.aim); if (d < bd) { bd = d; bs = s; } } this.s = bs; this.dir = random() < .5 ? 1 : -1; }
    }
  }
  // two that fly come out of the dark on the side of the lamp
  call(G) { const p = G.hero.pos, w = atan2(this.p.x - p.x, this.p.z - p.z); for (const s of [-1, 1]) { const x = p.x + sin(w + s * .7) * 8, z = p.z + cos(w + s * .7) * 8, f = G.spawnAt('drone', x, max(p.y, G.hero.safe.y), z, null, w + PI); f.k9 = true; } G.emit('calls', { p: this.p }); tell(G, 'k9_seen'); }
}
// ---- robots at work: to and fro with something on their heads until they see him or are hit. Only those on foot that are not part of a fight
const WORK = ['packer', 'sticker', 'winder', 'shaker'];
function employ(G) {
  let n = 0; for (const f of G.foes) { if (!f.zone?.free || f.job || f.dead || f.st !== 'sleep' || !WORK.includes(f.t)) continue; if (n++ % 3 === 2) continue; const w = f.yaw + PI / 2; f.job = { k: n % 3, x: sin(w), z: cos(w), s: 1, wait: random() }; 
    f[f.t] = function (dt, d, to) { const q = this.job; if (d < 14 && abs(G.hero.pos.y - this.pos.y) < 6 && !G.quiet || this.hp < this.max || this.stag > 0) { delete this[this.t]; this.job = null; this.to('alert'); G.emit('alert', { f: this }); G.emit('dropped', { p: this.pos.clone(), k: q.k }); for (const o of G.foes) if (o.job && o.pos.distanceTo(this.pos) < 9) G.later.push([.1 + random() * .3, () => { o.stag = max(o.stag, .02); if (o.job) o.hurry = true; }]); return [0, 0]; }
      if (this.hurry) { this.hurry = false; delete this[this.t]; this.job = null; this.to('alert'); G.emit('dropped', { p: this.pos.clone(), k: q.k }); return [0, 0]; }
      if (q.wait > 0) { q.wait -= dt; return [0, 0]; } const u = (this.pos.x - this.home.x) * q.x + (this.pos.z - this.home.z) * q.z; if (u * q.s > 2 || this.blocked > 0) { q.s = u > 0 ? -1 : 1; q.wait = .8 + random(); this.blocked = 0; } const yaw = atan2(q.x * q.s, q.z * q.s), e = atan2(sin(yaw - this.yaw), cos(yaw - this.yaw)); this.yaw += clamp(e, -dt * 5, dt * 5); return abs(e) > .6 ? [0, 0] : [q.x * q.s * 1.5, q.z * q.s * 1.5]; };
    f.to('work'); }
}
// ---- the climb over the belts: while the second fan lifts him the view comes softly round to the upper belt, and after a fall round to the fan on the ground that brings him up again. Never while the player turns it. Fans, belt end: bake/ship_parts/moves.py
// At the inner end of the upper belt the wardrobe stands across: there it comes round to the way past it, and arrows on the floor show it (PAST)
export const CLIMB = { fan: [34, 3.4], floor: 14.4, belt: [44, -10], ground: [45.5, -3], far: 34, v: 1.9, ease: .3 }, PAST = [[58.4, -13.1, -.35], [59.6, -14.9, .75], [62.2, -15.6, PI / 2]];
export function climbView(G, C, dt) {
  const S = state(G), H = G.hero, p = H.pos, far = ([x, z]) => hypot(p.x - x, p.z - z), g = CLIMB.ground, on = !H.dead && !H.lock && !H.lost && !H.chute && !G.fight && C.free > .35; let to = null;
  if (p.y > 8 && far(g) < CLIMB.far) S.high = true; else if (far(g) >= CLIMB.far) S.high = false;
  if (S.high && H.st === 'ground' && p.y < 1.5) { S.high = false; if (G.done.has('n:belly9')) S.seek = 2.5; }
  if (S.seek > 0) { S.seek = p.y > 1.5 && H.wind != null || !(C.free > .35) ? 0 : S.seek - dt; if (far(g) > 3) to = g; }
  if (H.st !== 'air') S.lift = false; else if (H.wind != null && far(CLIMB.fan) < 3.4 && p.y > CLIMB.floor + 1) S.lift = true;
  if (S.lift && p.z > -7) to = CLIMB.belt;
  // through the doorway the view comes close behind him, and turns only then: else the door post would come between
  const level = p.y > 21 && p.y < 27, door = level && !G.fight && p.x > 51.6 && p.x < 60 && p.z > -14.2 && p.z < -7; S.close = (S.close || 0) + ((door ? 1 : 0) - (S.close || 0)) * (1 - Math.exp(-(door ? 3.2 : 1.6) * dt)); if (S.close > .002) { C.far = 1 - .5 * S.close * S.close * (3 - 2 * S.close); S.drew = true; } else if (S.drew) { S.drew = false; C.far = 1; }
  if (level && p.x > 56.6 && p.x < 62 && p.z > -16.5 && p.z < -7.5 && S.close > .75) to = p.z > -13.4 ? [60.5, -15.4] : [73, -15];
  // softly into the turn and out of it
  let want = 0; if (on && to) { const d = atan2(to[0] - p.x, to[1] - p.z) - C.yaw, w = atan2(sin(d), cos(d)); if (abs(w) < .2 && to === g) S.seek = 0; want = clamp(w * 2.6, -CLIMB.v, CLIMB.v); }
  if (!on) { S.turn = 0; return; } const m = CLIMB.v / CLIMB.ease * dt; S.turn = (S.turn || 0) + clamp(want - (S.turn || 0), -m, m); C.yaw += S.turn * dt;
}
export default {
  id: 'moves', more,
  ent(G, e) {
    const S = state(G); if (e.k === 'belt' && e.id === 'b3') e.boxes = 8.8; // room to land between two parcels
    if (e.k === 'roomfit') { if (e.lift) S.lifts.push({ id: e.id, p: new V3(...e.p), M: solids(G, e.id, e.L) }); else { const r = G.ship.rooms.find(r => r.id === e.id); r.M.push(...solids(G, e.id, e.L)); r.put(0); } return true; }
    if (e.k === 'grinds') { S.lines = new Lines(e.L); return true; } if (e.k === 'ramps') { S.ramps = ramps(e.L); return true; }
    if (e.k === 'block') { const m = new Mover('block', ...e.size, 3); m.pos.set(e.p[0], e.p[1] + e.size[1], e.p[2]); G.ph.movers.push(m); return true; }
    if (e.k === 'hire') { const Q = G.snow ??= { slides: [], ice: [], winds: [], men: [], disc: { a: 0, w: 0 }, t: 0 }; Q.hire = { p: new V3(...e.p), yaw: e.a * rad }; Q.iron = false; G.said.add('s_drift'); return true; }
    if (e.k === 'lamp9') { S.eye = new Eye(G, e); return true; }
    if (e.k === 'doors9') { S.doors = e.L.map(([x, y, z, w]) => ({ p: new V3(x, y, z), yaw: w * rad, k: 0, v: 0, open: false })); return true; }
    return false;
  },
  before(G, dt) {
    const S = state(G), H = G.hero; if (!S.set) { S.set = true; for (const f of S.lifts) f.l = G.lifts.find(l => l.id === f.id); } if ((S.jobT = (S.jobT || 0) - dt) < 0) { S.jobT = 1; employ(G); }
    for (const { l, M } of S.lifts) for (const m of M) { m.pos.copy(l.m.pos).add(m.at0); m.vel.copy(l.m.vel); }
    const B = G.ship.board; if (B && !B.lines) { B.lines = S.lines; B.ramps = S.ramps; }
    if (!G.done.has('n:belly9') && G.checks.indexOf(G.check) >= G.checks.findIndex(c => c.id === 'belts')) G.done.add('n:belly9'); // the fan in the belly under the belts
    if (S.eye) S.eye.step(G, dt); const Q = G.snow; if (Q?.hire) { if (S.rode && !H.board && !Q.wipe) { Q.iron = false; S.left = true; } S.rode = !!H.board; if (S.left && H.pos.distanceTo(Q.hire.p) < 40) S.left = false; }
    for (const d of S.doors) { const l = d.p.distanceTo(H.pos), was = d.open; d.open = l < (was ? DOOR.off : DOOR.on); if (d.open && !was && dt > 0 && G.time > .5) G.emit('bang', { p: d.p, v: G.ship.board?.rider ? 1 : .4 }); if (d.open) { d.v += ((1 - d.k) * 420 - d.v * 24) * dt; d.k = min(1.12, d.k + d.v * dt); } else { d.v = 0; d.k = max(0, d.k - dt * 1.6); } }
    const r2 = G.ship.rooms.find(r => r.id === 'room2'); if (r2 && r2.k > .15 && r2.k < .98) tell(G, 'k9_room2'); const r3 = S.lifts[0]?.l; if (r3 && r3.wound > .12 && r3.wound < .95) tell(G, 'k9_room3');
  },
  after(G, dt) { if (G.ship.board) grind.after(asCity(G), dt); },
  make(X) {
    const slides = grind.make(X);
    const { R, fx, snd } = X, M = new M4(), N = new M4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), s1 = new V3(), one = new V3(1, 1, 1), rnd = (x, y) => x + random() * (y - x), COUNT = { mv_slats: 150, mv_ride0: 10, mv_ride1: 10, mv_ride2: 10, mv_fan: 8, mv_leaf: 12, mv_eye: 1, mv_board: 1, mv_iron: 1, mv_load0: 6, mv_load1: 6, mv_load2: 6 };
    const iron = new Ironing(X.hob), stand = new M4(); let slip = null;
    let W = null; const S = { red: 0 };
    const at = (g, x, y, z, yaw = 0, s = one, pitch = 0, roll = 0, col = [1, 1, 1]) => W[g].add(M.compose(a.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, roll)), s === one ? one : s1.set(...s)), ...col);
    const near = (p, r) => hypot(p.x - R.cam.position.x, p.y - R.cam.position.y, p.z - R.cam.position.z) < r, CO = [[1, 1, 1], [.62, .82, .78], [.95, .72, .45], [.62, .68, .90], [.86, .50, .44], [.74, .82, .56]];
    // belts: slats from roller to roller, and the furniture on them
    const belts = G => { for (const o of G.belts || []) { if (!o.boxes || o.stowe /* stowe_look.js draws these */ || !near(o.p, 90)) continue; const n = o.L, r = ((o.run % 1) + 1) % 1, back = o.v0 * o.dir < 0 ? PI : 0; for (let i = -1; i < n; i++) { const s0 = max(-n / 2, i + r - n / 2), s1_ = min(n / 2, i + 1 + r - n / 2), l = s1_ - s0; if (l < .05) continue; const s = (s0 + s1_) / 2; at('mv_slats', o.p.x + o.dx * s, o.p.y, o.p.z + o.dz * s, o.yaw + back, [o.w - .06, 1, l]); }
      o.boxes.forEach((m, i) => { if (m.fall < 1.4) at('mv_ride' + m.k, m.m.pos.x, m.m.pos.y - m.h, m.m.pos.z, m.m.yaw, one, min(1.2, m.fall * 2.4), 0, CO[(i * 5 + o.id.charCodeAt(1)) % 6]); }); } };
    // warm air: the fan turns, streaks and bits of fluff go up in it, and rings show how high it carries
    const winds = (dt, G) => { for (const w of G.sky?.winds || []) { const d = hypot(R.cam.position.x - w.p.x, R.cam.position.z - w.p.z); if (d > 75) continue; const k = w.r * .95; at('mv_fan', w.p.x, w.p.y + .08, w.p.z, w.a, [k, 1.6, k]); if (w.s < .08) { w.hush = 0; continue; } const nr = 1 - d / 75;
      for (let i = dt * w.h * w.s * nr * (.9 + w.r * .5); i > random(); i--) { const A = rnd(0, 6.28), r = w.r * Math.sqrt(random()) * .95, y = w.p.y + random() * w.h * .9, k = 1 - (y - w.p.y) / w.h; fx.p({ x: w.p.x + cos(A) * r, y, z: w.p.z + sin(A) * r, vx: -sin(A) * 1.4, vy: w.v * w.s * rnd(1.3, 2.1), vz: cos(A) * 1.4, life: rnd(.45, .8), s0: .035, s1: .02, a: .5, c: [1, .90, .74], k: .8 + k * .5, kind: 1, long: rnd(14, 26), pow: .7, in: .3 }); }
      if (random() < dt * 5 * nr * w.s) { const A = rnd(0, 6.28), r = w.r * rnd(.3, .9); fx.p({ x: w.p.x + cos(A) * r, y: w.p.y + .3, z: w.p.z + sin(A) * r, vx: -sin(A) * 2, vy: w.v * 1.1, vz: cos(A) * 2, life: w.h / w.v / 1.2, s0: .09, s1: .07, spin: rnd(-7, 7), sway: 9, c: [[1, .95, .85], [.9, .5, .42], [.5, .7, .8]][random() * 3 | 0], kind: 5 }, false); }
      const u = (X.T * .42 + w.p.x * .13) % 1; if (d < 45) { const P = [], y = w.p.y + u * w.h, rr = w.r * (1 + .06 * sin(u * 20)); for (let i = 0; i <= 28; i++) P.push(new V3(w.p.x + cos(i / 28 * 6.2832) * rr, y, w.p.z + sin(i / 28 * 6.2832) * rr)); fx.rib.strip(P, .05, [1.2, 1.0, .7], () => .42 * w.s * sin(u * PI) * nr, R.cam.position); }
      // the one on the ground that brings him up again is seen from afar: warm rings and thin lines that drift up and fade
      if (w.by === 'belly9') { const col = [1.2, .46, .05]; for (let i = 0; i < 16; i++) { const k = (X.T * .34 + (i * .618) % 1) % 1, A = i * 2.4 + k * 1.2, r = w.r * (.55 + .4 * ((i * .37) % 1)), y = k * w.h, l = 2.6; fx.rib.strip([0, .5, 1].map(q => new V3(w.p.x + cos(A + q * .12) * r, w.p.y + min(w.h, y + q * l), w.p.z + sin(A + q * .12) * r)), .05, col, q => .95 * w.s * sin(q * PI * .8 + .3) * (1 - k) * min(1, k * 8), R.cam.position); }
        for (let n = 0; n < 4; n++) { const k = (X.T * .3 + n / 4) % 1, P = []; for (let i = 0; i <= 28; i++) P.push(new V3(w.p.x + cos(i / 28 * 6.2832) * w.r, w.p.y + k * w.h, w.p.z + sin(i / 28 * 6.2832) * w.r)); fx.rib.strip(P, .08, col, () => .85 * w.s * min(1, k * 6) * (1 - k), R.cam.position); } }
      if (w.beat && !w.hush && w.s > .2) { w.hush = 1; snd('whoosh', w.p); } } };
    // arrows on the floor from the end of the upper belt round the wardrobe, one lighting up after the other, until the fight in the hall begins
    const past = G => { const z = G.zones?.belts, p = G.hero.pos; if (!z || z.on || z.fin || G.done.has('z:belts') || p.y < 19 || hypot(p.x - 58, p.z + 13) > 26) return; PAST.forEach(([x, z, w], i) => { const f = [sin(w), cos(w)], k = .45 + .55 * max(0, sin(X.T * 4 - i * 1.1)); for (const o of [0, .42]) fx.rib.strip([[-.62, -.5], [0, .12], [.62, -.5]].map(([s, l]) => new V3(x + f[0] * (l + o) + f[1] * s, 22.07, z + f[1] * (l + o) - f[0] * s)), .10, [1.3, .85, .2], () => k, R.cam.position); }); };
    // copper that lets go: shakes while it ticks, then drops back and its line goes out
    let strips = null; const copper = (dt, G) => { for (const c of G.copper || []) { if (c.k !== 'plate' || !c.e.on) continue; c.k0 = (c.k0 ?? 1) + ((c.on ? 1 : 0) - (c.k0 ?? 1)) * min(1, dt * 14); a.set(0, -(1 - c.k0) * .16 + (c.soon ? sin(G.time * 60) * .012 : 0), 0).applyQuaternion(c.m.q); X.own.move(c.id, M.makeTranslation(a.x, a.y, a.z)); X.own.move(c.id + '_l', M, c.on && !(c.soon && sin(G.time * 28) < 0)); } };
    const eye = (dt, G) => { const E = state(G).eye; if (!E) return; const d = c.copy(E.aim).sub(E.p).normalize(); W.mv_eye.add(M.compose(E.p, q.setFromUnitVectors(Z1, d), one)); if (E.k < .02) return; const hot = E.st === 'seen' ? 1 : E.see / LAMP.seen; S.red += (hot - S.red) * min(1, dt * 12); const o = b.copy(E.p).addScaledVector(d, .7).clone(), L = E.aim.distanceTo(o), end = G.ph.ray(o, d, L + 12, true), t = o.clone().addScaledVector(d, end ? min(L + 12, end.d) : L + 6);
      X.stage.fleet.beam(t, LAMP.r, o, .95, E.k * (.5 + .35 * S.red + (hot === 1 ? .15 * sin(X.T * 24) : 0))); fx.fill(0, t.addScaledVector(d, -1), S.red > .5 ? '#ffb08a' : '#bfe4ff', 6.5, E.k * (1.1 + S.red * .6)); };
    const motor = new Motor(X); const board = (dt, G) => { const B = G.ship?.board, H = G.hero, T = X.T; if (H.board) { if (H.st !== 'air' && !H.board.up && random() < dt * 40) fx.puff(b.set(H.pos.x - sin(H.yaw) * .8, H.pos.y + .08, H.pos.z - cos(H.yaw) * .8), 1, '#f2f8ff', .4, 1.8, .6, .5); X.audio.grind?.set(H.board.up ? 0 : .05, 700); } motor.tick(dt, H.board); };
    // where the ironing board is: leaning at the slide, in his hands, on his back, under his feet, or on its way over the floor at the bottom
    const ironing = (dt, G) => { const Q = G.snow, o = Q?.hire, H = G.hero; if (!o) return; stand.compose(a.copy(o.p).setY(o.p.y + .62), q.setFromEuler(e.set(-PI / 2 - .10, o.yaw, .06)), one); const left = state(G).left, m = iron.step(dt, H.board ? 'feet' : Q.show < .6 || Q.iron ? 'hands' : left ? null : 'stand', stand, X.mode === 'scene'); if (!left) slip = null;
      if (m) { if (iron.mode === 'stand' ? near(o.p, 90) : X.hob.show) W.mv_iron.add(N.multiplyMatrices(m, M.makeTranslation(0, .06, 0))); }
      else if (slip) { const l = slip; l.t = min(l.T, l.t + dt); const k = l.t / l.T, d = l.d * k * (2 - k), x = l.p.x + l.x * d, z = l.p.z + l.z * d; if (x < BOTTOM.edge) { l.vy -= 20 * dt; l.y = max(BOTTOM.y, l.y + l.vy * dt); if (l.y === BOTTOM.y && l.vy < -1) { snd('clack', b.set(x, l.y, z)); fx.puff(b, 3, '#f2f8ff', .25, 1.4, .4); l.vy = 0; } } else l.y = l.p.y - d * .16; if (near(b.set(x, l.y, z), 90)) at('mv_iron', x, l.y + .05, z, l.yaw + 1.9 * k * k, one, l.y > BOTTOM.y ? .16 : 0); } };
    const doors = G => { for (const d of state(G).doors) { if (!near(d.p, 110)) continue; const s = sin(d.yaw), k = cos(d.yaw), w = d.k * 1.72; for (const n of [-1, 1]) { const x = d.p.x + k * n * 3.32, z = d.p.z - s * n * 3.32; at('mv_leaf', x, d.p.y, z, n < 0 ? d.yaw - w : d.yaw + PI + w, one, 0, 0, CO[(d.p.x * 3 | 0) & 3]); } } };
    // it snows in the kitchen, most of it in through the open window
    const snow = (dt, G) => { const C = R.cam.position; if (C.x < 34 || C.x > 84 || C.z > -32 || C.z < -78 || C.y < 16 || C.y > 36) return; for (let i = dt * 70; i > random(); i--) { const x = rnd(44, 74), z = rnd(-66, -44); fx.p({ x, y: 22 + rnd(4, 7), z, vx: rnd(-.6, .6), vy: rnd(-1.6, -1), vz: rnd(.1, .8), life: rnd(3, 4.6), s0: .035, s1: .035, sway: 3, c: [.92, .96, 1], k: 1.1, kind: 5, spin: 2 }, false); } for (let i = dt * 26; i > random(); i--) fx.p({ x: rnd(48, 52), y: rnd(23.6, 26.6), z: -65.8, vx: rnd(-1, 2), vy: rnd(-1, .3), vz: rnd(3, 6), life: rnd(1, 1.8), s0: .045, s1: .03, sway: 2, c: [.95, .98, 1], k: 1.2, kind: 5 }, false); };
    const loads = G => { for (const f of G.foes) if (f.job && !f.dead && near(f.pos, 60)) at('mv_load' + f.job.k, f.pos.x, f.pos.y + f.k.h + .06 + (f.moveV > .2 ? abs(sin(X.T * 9 + f.seed)) * .05 : 0), f.pos.z, f.yaw + .3, one, sin(X.T * 5 + f.seed) * .05, cos(X.T * 4 + f.seed) * .06); };
    const by = (p, r = 34) => p && p.distanceTo(X.G.hero.pos) < r;
    return {
      on: {
        ...Object.fromEntries(Object.entries(slides.on).map(([n, f]) => ['board_' + n, f])), runboost(e) { motor.on.runboost(e); }, 'h:whip'(e) { motor.on['h:whip'](e); },
        iron({ p }) { snd('solder', p); fx.puff(p, 12, '#eef4fb', .5, 2.6, .7); X.G.later.push([.3, () => { X.hob.look1('glee', 1.2); fx.sparks(a.copy(X.G.hero.pos).setY(X.G.hero.pos.y + 1.2), 14, '#ffe39a', 5); }], [.62, () => snd('toss', X.G.hero.pos)]); },
        slideend({ L }) { X.audio.grind?.set(0, 600); snd('land', X.G.hero.pos, .5); const p = X.G.hero.pos.clone(), v = L.dir(L.len - 4, new V3()).setY(0).normalize(), d = max(1, (BOTTOM.x - p.x) / v.x), w = max(9, hypot(X.G.hero.vel.x, X.G.hero.vel.z)); slip = { p, x: v.x, z: v.z, d, T: 2 * d / w, t: 0, y: p.y, vy: 0, yaw: atan2(v.x, v.z) }; },
        tick({ c }) { if (by(c.p0, 30)) snd('tick', c.p0); }, plateoff({ c }) { if (by(c.p0, 30)) snd('clack', c.p0, .7); }, plateon({ c }) { if (by(c.p0, 30)) snd('fit', c.p0, .5); },
        spotted({ p }) { snd('alert', X.G.hero.pos); X.cam.hit(.15); }, calls({ p }) { snd('siren', X.G.hero.pos); },
        bang({ p, v }) { snd('slam', p, v); X.cam.hit(.32 * v); fx.puff(b.copy(p).setY(p.y + 1), 8, '#d8c8a8', .5, 4 * v, .6); fx.scrap(b.copy(p).setY(p.y + 2), v > .5 ? 10 : 4, ['#d8b27a', '#a87342', '#f1e6cd'], true, 6 * v, .5); },
        dropped({ p, k }) { snd(k === 2 ? 'glass' : 'crate', p); fx.scrap(b.copy(p).setY(p.y + 1.1), k === 2 ? 14 : 8, k === 2 ? ['#f4efe4', '#7fb0c8', '#e0a08c'] : ['#a87342', '#d8ad72', '#e4c274'], k !== 2, 4, .45); },
        slide() { snd('whoosh', X.G.hero.pos); }, pop() { snd('jump', X.G.hero.pos); },
        hoverup() { snd('high', X.G.hero.pos); }, hoverdown({ k }) { snd('land', X.G.hero.pos, k); X.cam.hit(.12 + k * .4); }, bump({ k }) { snd('metal', X.G.hero.pos); X.cam.hit(min(.6, k * .03)); },
      },
      tick(dt, G) { if (!G?.ship) return; if (X.mode === 'play') climbView(G, X.cam, dt); if (G.show) { strips ??= new Strips(R, G.show.filter(e => e.k === 'strip')); strips.step(dt, X.T); } W ??= Object.fromEntries(Object.entries(COUNT).map(([n, k]) => [n, new X.Gear(R, n, k, /^mv_ride/.test(n) ? 'GIVE' : undefined /* a parcel near the lens hides nobody */)])); for (const k in W) W[k].begin(); belts(G); past(G); winds(dt, G); copper(dt, G); eye(dt, G); ironing(dt, G); board(dt, G); if (G.ship.board) slides.tick(dt, asCity(G)); doors(G); snow(dt, G); loads(G); for (const k in W) W[k].end(); },
      reset() { if (X.cam) X.cam.far = 1; slip = null; iron.free(); S.red = 0; }, leave() { if (X.cam) X.cam.far = 1; iron.leave(); slides.leave(); strips?.dispose(); strips = null; if (W) for (const k in W) W[k].dispose(); W = null; },
    };
  },
};
