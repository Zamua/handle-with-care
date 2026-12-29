// The room of clocks and the ballroom: the Doorman, who has waited for visitors all his life, and a room that changes round them while they dance (bake/ship_parts/doorman.py has what stands there).
// Here is what happens, it runs without a page; doorman_draw.js has the look, doorman_film.js the scene. G.ballroom: the host (pos, yaw, st, open, ...), the parts that move (k: how far the change has got) and what has come out of his door
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { wrap, turn } from '../../sim/hero.js'; import make from './doorman_draw.js'; import films from './doorman_film.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), b = new V3(), DOWN = new V3(0, -1, 0), sm = (l, h, x) => { const k = min(1, max(0, (x - l) / (h - l))); return k * k * (3 - 2 * k); };
// where he waits, where he holds the door open afterwards, where the middle of the floor is; the change: seconds until each part has come
const START = [60, 40, 17, PI], POST = [56.3, 40, 13.2, .55], MID = [60, 40, 29]; export const EVENT = { west: [.5, 3.2], kitchen: [.9, 4.1], east: [3., 4.7], end: 5.6 };
// his four moves: three places behind one door, and the mat. knock: how long he struggles with what wants out, last: how long the door stays open
const WORLDS = ['snow', 'logs', 'belt'], LAST = { snow: 4.0, logs: 3.35, belt: 5.0 }, KNOCK = { snow: 1.3, logs: 1.35, belt: 1.1, guest: .95 }, REACH = 12.5, BELT = 13, FRONT = 1.5;      // how long each stays open, how far the snow blows, how long the belt gets, where his doorstep is
// the snow ends in a sneeze: from ah on he holds it back, at choo it comes. Trunks: when each is heaved out. Parcels: he digs them out of himself and slams them on the belt, one every beat, and the last is bigger than his door
export const SNEEZE = { ah: 2.55, lock: 3.0, choo: 3.25, far: 13 }, HEAVE = i => .42 + .9 * i, PAR = { beat: .84, n: 3, big: 1.5 };
// the mat: whirled over his head, flicked out along the floor, pulled away. Whoever is not on it any more sees him go over backwards, door open
export const MAT = { flick: .62, down: 1.0, yank: 1.85, end: 2.35, L: 11, w: 2.2, trip: 2.3, bow: 1.5 };
const GUESTS = [['winder', 'winder', 'floater'], ['shaker', 'packer', 'packer']];
export class Ballroom {
  constructor(G, e) {
    const mv = ([x, y, z, w, h, d], n) => { const m = new Mover('ball:' + n, w, h, d, n === 'kit' || n === 'belt' ? 3 : 11); m.at0 = new V3(x, y + h, z); m.pos.copy(m.at0); G.ph.movers.push(m); return m; };
    this.e = e; this.up = e.up; this.kit = e.kit.map(([x, y, z, w, h, d]) => mv([x, e.p[1] + y, z, w, h, d], 'kit')); this.west = e.halves.map(q => mv(q, 'west')); this.east = mv(e.east, 'east'); this.belt = Array.from({ length: BELT }, (_, i) => { const m = mv([0, -90, 0, 2.3, .4, 1.02], 'belt'); m.on = false; return m; });
    this.pos = new V3(...START); this.yaw = START[3]; this.st = 'wait'; this.t = 0; this.open = 0; this.age = 0; this.k = { west: 0, east: 0, kitchen: 0 }; this.ev = -1; this.balls = []; this.logs = []; this.parcels = []; this.len = 0; this.worlds = []; this.next = 0; this.walk = 0; this.spoke = {}; this.then = []; this.turnN = 0;
    if (G.done.has('z:ball')) this.settled(G); this.place(G, 0);
  }
  settled(G) { this.ev = 99; this.k = { west: 1, east: 1, kitchen: 1 }; this.pos.set(...POST); this.yaw = POST[3]; this.to('post'); this.open = 0; if (G.doors?.ballout) { G.doors.ballout.open = true; G.doors.ballout.k = 1; } G.done.add('d:ballout'); }
  to(st) { this.st = st; this.t = 0; }
  // where the moving parts are: 0 before the change, 1 after it
  place(G, dt) {
    const set = (m, x, y, z) => { if (dt > 0) m.vel.set((x - m.pos.x) / dt, (y - m.pos.y) / dt, (z - m.pos.z) / dt); else m.vel.set(0, 0, 0); m.pos.set(x, y, z); }, { west, east, kitchen } = this.k;
    this.west.forEach((m, i) => set(m, m.at0.x, m.at0.y, m.at0.z + (i ? 1 : -1) * this.e.west * west)); set(this.east, this.east.at0.x, this.east.at0.y - (this.e.east[4] + .06) * east, this.east.at0.z); this.east.on = east < .999; this.lift = this.up * (1 - kitchen); for (const m of this.kit) set(m, m.at0.x, m.at0.y + this.lift, m.at0.z);
  }
  // back to how it was, when a fight starts again
  reset(G) { this.ev = -1; this.k = { west: 0, east: 0, kitchen: 0 }; this.pos.set(...START); this.yaw = START[3]; this.to('wait'); this.open = 0; this.balls.length = this.logs.length = this.parcels.length = 0; this.worlds = []; this.next = 0; this.len = 0; this.phase = this.rounds = this.due = 0; this.guests = null; this.f = null; this.spoke = {}; this.then = []; this.turnN = 0; this.mat = null; for (const m of this.belt) m.on = false; this.place(G, 0); G.emit('ballreset', {}); }
  // from his doorstep: a spot x to his left and z ahead
  out(x, y, z, o = new V3()) { const s = sin(this.yaw), c = cos(this.yaw); return o.set(this.pos.x + x * c + z * s, this.pos.y + y, this.pos.z - x * s + z * c); }
  // is p in front of the door, within w radians
  front(p, w) { return abs(wrap(atan2(p.x - this.pos.x, p.z - this.pos.z) - this.yaw)) < w; }
  change(G, dt) {
    const was = this.ev, t = this.ev += dt, at = (n, k) => k * k * (3 - 2 * k); for (const n of ['west', 'east', 'kitchen']) { const [l, h] = EVENT[n], k = min(1, max(0, (t - l) / (h - l))), o = this.k[n]; this.k[n] = n === 'kitchen' ? 1 - (1 - k) ** 2 * (1 + .6 * k) : at(n, k); if (o < 1 && this.k[n] >= 1) G.emit('ballstop', { n }); else if (!o && this.k[n] > 0) G.emit('ballgo', { n }); }
    if (was < EVENT.kitchen[1] && t >= EVENT.kitchen[1]) { const y = this.e.p[1]; for (const [x, z, k] of [[83.6, 27.4, 'ammo'], [85.5, 21, 'ammo'], [86, 34, 'ammo'], [82, 35, 'soup']]) G.drop(new V3(x, y + 1.4, z), k); }
  }
}
const inKitchen = (x, z, m) => x > 76 && x < 89.4 - m && abs(z - 28) < 10.4 - m;
const say = (G, id) => { if (!G.said.has(id)) { G.said.add(id); G.emit('say', { id }); } };
// somebody comes out of his door, a visitor like the others
const guest = (G, R, t) => { const z = G.zones.ball, p = R.out((random() - .5) * .5, .55, FRONT + .5), f = G.spawnAt(t, p.x, p.y, p.z, z, R.yaw); z.left++; f.drop = false; if (f.k.fly) f.pos.y = p.y + 1; else { f.vel.set(sin(R.yaw) * 6, 5, cos(R.yaw) * 6); f.gnd = false; f.leap = true; } G.emit('guest', { f, p }); };
const kick = (G, p, n, k = 1.6) => G.hurt(n, p.clone(), k);

// ================ the host while he fights. this: the foe, R: the room
const cast = { doorman: {
  kind: { hp: 2200, r: 1.55, h: 4.4, mid: 2.1, speed: 2.7, wash: 0, xp: 240, dmg: 12, heavy: 1, solder: 0, near: 60, title: 'The Doorman',
    // his doors keep everything off. Behind them he can be hurt, and only from the front
    soft(f, k, from, o) {
      const R = f.G.ballroom; f.fold = 0; if (!R || f.st === 'enter' || f.st === 'host' || f.st === 'bow') { o.clang = 1; return 0; }
      const p = from || f.G.hero.pos; if (R.open > .5 && R.front(p, 1.15)) { o.weak = 1; k *= f.st === 'trip' ? 2.3 : 1.6; if (!R.spoke.hit) { R.spoke.hit = 1; say(f.G, 'd9_knock'); } R.hurtT = .35; } else { k *= .08; o.clang = 1; R.clangT = .25; }
      // each part of the evening ends where it should, and he is never done for
      const stop = f.max * [.64, .30, .002][R.phase]; k = min(k, f.hp - stop); if (f.hp - k <= stop + .5) R.due = 1; return max(0, k);
    } },
  step(dt, d, to, H) {
    const G = this.G, R = G.ballroom, still = [0, 0]; if (!R) return still; R.f = this; this.fold = 0; this.vel.y = 0; R.next -= dt; const look = w => { this.yaw = turn(this.yaw, to, dt * w); };
    if (this.st === 'enter') { look(2.2); this.ready = !R.film; if (!R.film && this.s > .5) { this.to('move'); R.next = .9; } return still; }
    if (R.due && ['move', 'knock', 'air', 'open', 'flip', 'trip'].includes(this.st)) { R.due = 0; R.phase++; if (R.phase > 2) { yields(G, R, this); return still; } R.then = []; this.to(R.phase === 1 ? 'host' : 'shut'); R.guests = [...GUESTS[R.phase - 1]]; G.emit('ballphase', { n: R.phase }); if (R.phase === 1) { R.ev = 0; G.emit('say', { id: 'd9_kitchen' }); } }
    // he claps his hands, and the room changes
    if (this.st === 'host') { look(1.2); if (this.s > EVENT.end) { this.to('knock'); R.worlds = ['guest']; } return still; }
    if (this.st === 'move') {
      if (!R.spoke.manners && R.rounds > 1) { R.spoke.manners = 1; say(G, 'd9_manners'); }
      if (d < 4 && abs(H.pos.y - this.pos.y) < 3) R.close = (R.close || 0) + dt; else R.close = 0;
      if (R.close > .7 && R.next < 1.2 && R.was !== 'mat') { pull(G, R, this); return still; }
      if (R.next <= 0 && !H.dead) { if (!R.guests?.length) { const w = pick(R); if (w[0] === 'mat') { pull(G, R, this); return still; } R.then = w.slice(1); R.worlds = [w[0]]; } else R.worlds = ['guest']; this.to('knock'); R.rounds++; G.emit('doorknock', { w: R.worlds }); return still; }
      // towards the visitor, a little sideways, never too near
      look(3.2); const q = to + (d > 11 ? .25 : d < 6.5 ? 2.7 : 1.45) * this.side, v = this.k.speed * (d > 14 ? 1.25 : 1); return [sin(q) * v, cos(q) * v];
    }
    if (this.st === 'knock') { look(R.worlds[0] === 'belt' ? 3.4 : 2.6); if (R.worlds[0] === 'logs' && this.s > .3) (R.path ??= [0, 1, 2, 3].map(() => new V3())).forEach((p, i) => G.warn(p.copy(R.out(0, .02, FRONT + 1.2 + 2.7 * i)), 1.5, (this.s - .3) / (KNOCK.logs - .3 + HEAVE(0)))); if (this.s > KNOCK[R.worlds[0]]) { this.to('open'); R.n = 0; G.emit('dooropen', { w: R.worlds }); } return still; }
    if (this.st === 'open') {
      const W = R.worlds, len = W[0] === 'guest' ? 1.9 : max(...W.map(w => LAST[w])); look(W.includes('belt') ? .12 : W.includes('snow') ? .85 : 1.05);
      if (W[0] === 'guest' && this.s > .4 + R.n * .55 && R.guests?.length) { R.n++; guest(G, R, R.guests.shift()); }
      if (this.s > len) { if (R.then.length) { R.worlds = [R.then.shift()]; this.to('flip'); G.emit('doorflip', { w: R.worlds }); } else this.to('air'); } return still;
    }
    // late in the evening one place follows another: he slams the door, goes once round on his heel, and it is somewhere else
    if (this.st === 'flip') { look(2.4); if (this.s > .95) { this.to('open'); R.n = 0; G.emit('dooropen', { w: R.worlds }); } return still; }
    if (this.st === 'air') { if (this.s > 1.9) this.to('shut'); return still; }        // out of breath, the door still open
    if (this.st === 'shut') { if (this.s > .4) { this.to('move'); R.next = 1.1 + random() * .6 - .3 * R.phase; R.worlds = []; } return still; }
    if (this.st === 'mat') {
      const M = R.mat, u = this.s; if (u < MAT.flick) { look(4); M.yaw = this.yaw; M.L = reach(G, R, MAT.L); return still; }
      if (!M.out) { M.out = 1; M.dots = Array.from({ length: max(1, Math.round(M.L / 2.3)) }, (_, i) => R.out(0, .02, 1.4 + 2.3 * (i + .5))); G.emit('matout', { M }); }
      if (u < MAT.yank) { for (const p of M.dots) G.warn(p, 1.25, (u - MAT.flick) / (MAT.yank - MAT.flick)); if (u > MAT.down && !M.set) { M.set = 1; G.emit('matdown', { p: R.out(0, .05, 1.4 + M.L * .8) }); } return still; }
      if (!M.gone) { M.gone = 1; const x = H.pos.x - R.pos.x, z = H.pos.z - R.pos.z, s = sin(R.yaw), c = cos(R.yaw), on = x * s + z * c; if (on > .6 && on < 1.6 + M.L && abs(x * c - z * s) < MAT.w / 2 + .15 && H.pos.y - this.pos.y < .5 && !H.dead) { b.copy(H.pos); b.x += s * 2; b.z += c * 2; /* his feet go to where the mat goes */ M.got = G.hurt(10, b.clone(), 1.5); } for (const p of M.dots) G.smash(p, 1.4, { hot: true }); G.emit('matpull', { got: M.got }); }
      if (u > MAT.end) { this.to(M.got ? 'bowing' : 'trip'); G.emit(M.got ? 'matgot' : 'mattrip', { p: this.pos.clone() }); } return still;
    }
    if (this.st === 'trip') { if (this.s > MAT.trip) this.to('shut'); return still; }           // he sits there, and the door has come open
    if (this.st === 'bowing') { look(1.5); if (this.s > MAT.bow) { this.to('move'); R.next = .6; } return still; }
    return still;
  },
  // drawn by doorman_draw.js, out of the place's own gear
  draw() { this.B.on = false; },
} };
// one after another, the mat between them, never the same twice running. In the last part of the evening two places in one go
const ORDER = ['snow', 'mat', 'logs', 'belt', 'mat', 'logs', 'snow', 'mat', 'belt'];
const pick = R => { if (R.force) return [...R.force]; /* dev/film/clips.js asks for one */ const w = ORDER[R.turnN++ % ORDER.length]; if (w === R.was) return pick(R); R.was = w; if (R.phase < 2 || w === 'mat') return [w]; const o = WORLDS[(WORLDS.indexOf(w) + 1 + (R.turnN & 1)) % 3]; R.was = o; return [w, o]; };
const pull = (G, R, f) => { R.was = 'mat'; R.close = 0; R.worlds = []; R.mat = { yaw: f.yaw, L: 0 }; f.to('mat'); G.emit('matup', {}); };
// how far there is floor and no wall before his doorstep
const reach = (G, R, most) => { R.out(0, .45, FRONT, a); const g = G.ph.ray(a, b.set(sin(R.yaw), 0, cos(R.yaw)), most + 1, 2); let L = min(most, (g ? g.d : 99) - .5); for (let i = 1; i <= L; i++) if (!G.ph.ray(R.out(0, .5, FRONT + i, a), DOWN, 1.2, 2)) { L = i - 1; break; } return max(0, L); };
// he has had enough, and he has never had such an evening
const yields = (G, R, f) => {
  const z = f.zone; for (const o of G.foes) if (o !== f && o.zone === z && !o.dead) { o.gone = true; G.emit('gone', { f: o }); } R.pos.copy(f.pos); R.yaw = f.yaw; R.f = null; f.gone = true; G.foes = G.foes.filter(o => !o.gone); R.logs.length = R.balls.length = R.parcels.length = 0; G.shots.length = G.rings.length = G.lobs.length = 0; R.worlds = []; R.to('bow');
  G.lastP = R.out(0, 1.6, FRONT + .8); G.bounty(G.lastP, z.id, .4); G.xp += f.k.xp; z.left = 0; G.emit('hostbow', {}); G.later.push([1.2, () => G.nextWave(z)]);
};

// ================ what comes out of the door
const run = (G, R, dt) => {
  const H = G.hero, f = R.f, on = f && !f.dead && !f.dance && f.st === 'open' && R.open > .6, W = on ? R.worlds : [], z = G.zones.ball, y = R.pos.y;
  // the storm: it pushes everybody back who stands in it, and brings snowballs
  const blows = W.includes('snow') && f.s < SNEEZE.ah;
  R.storm = blows ? min(1, (R.storm || 0) + dt * 1.6) : max(0, (R.storm || 0) - dt * 2.5);
  if (R.storm > .05 && blows) {
    a.subVectors(H.pos, R.pos); const d = hypot(a.x, a.z) || 1, in_ = d < REACH && H.pos.y - y < 3.6 && R.front(H.pos, .55); if (in_ && !H.lock && !H.dead && !H.rail) { const k = 5.2 * R.storm * (1 - .45 * d / REACH) * dt; H.pos.x += a.x / d * k; H.pos.z += a.z / d * k; } R.blown = in_;
    if ((R.ballT = (R.ballT ?? .3) - dt) < 0) { R.ballT = .42; const w = (random() - .5) * .8 + (random() < .5 ? wrap(atan2(H.pos.x - R.pos.x, H.pos.z - R.pos.z) - R.yaw) * .8 : 0), q = R.yaw + max(-.6, min(.6, w)), p = R.out((random() - .5) * .8, .35, FRONT); R.balls.push({ p, v: new V3(sin(q) * 8.2, 0, cos(q) * 8.2), r: .28, t: 0, s: 0 }); }
  } else R.blown = false;
  // and then it tickles: one ball as big as he is wide, straight along the marks
  if (W.includes('snow') && !blows) {
    if (R.n < 1) { R.n = 1; R.lane = [0, 1, 2, 3, 4].map(() => new V3()); G.emit('sneezeup', {}); } if (f.s < SNEEZE.lock) R.laneW = R.yaw + max(-.7, min(.7, wrap(atan2(H.pos.x - R.pos.x, H.pos.z - R.pos.z) - R.yaw)));
    if (f.s < SNEEZE.choo) R.lane.forEach((p, i) => { const d = 2.6 + i * 2.4; G.warn(p.set(R.pos.x + sin(R.laneW) * d, y + .02, R.pos.z + cos(R.laneW) * d), 1.45, (f.s - SNEEZE.ah) / (SNEEZE.choo - SNEEZE.ah)); });
    else if (R.n < 2) { R.n = 2; const s = sin(R.laneW), c = cos(R.laneW); R.balls.push({ p: R.out(0, .7, FRONT), v: new V3(s * 13, 0, c * 13), r: .7, max: 1.3, t: 0, s: 0, big: 1 }); G.emit('sneeze', { p: R.out(0, 1.2, FRONT) }); }
  }
  for (const q of R.balls) { q.t += dt; q.r = min(q.max || .62, q.r + dt * (q.big ? 2.4 : .30)); q.p.addScaledVector(q.v, dt); q.s += hypot(q.v.x, q.v.z) * dt / q.r; const g = G.ph.ray(a.set(q.p.x, q.p.y + .6, q.p.z), DOWN, 2.4, 2); if (!g) { q.fall = (q.fall || 0) + 20 * dt; q.p.y -= q.fall * dt; } else q.p.y = g.p.y + q.r; const hit = hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < q.r + .42 && H.pos.y < q.p.y + q.r && H.pos.y + 1.6 > q.p.y - q.r; if (hit) kick(G, q.p, q.big ? 11 : 6, q.big ? 2 : 1.1); if (hit || q.t > 3.2 || q.p.y < y - 12 || G.ph.ray(q.p, b.copy(q.v).normalize(), q.r + .15, 2)) { q.off = true; G.emit('ballburst', { p: q.p.clone(), r: q.r, big: q.big }); } }
  // three trunks, one after the other: over them, or round the end
  if (W.includes('logs')) { if (R.n < 3 && f.s > HEAVE(R.n)) { R.n++; const p = R.out(0, .6, FRONT + .1); R.logs.push({ p, d: new V3(sin(R.yaw), 0, cos(R.yaw)), yaw: R.yaw, w: .55, v: 6.5, s: 0, t: 0 }); G.emit('logout', { p }); } }
  for (const q of R.logs) {
    q.t += dt; q.v = min(9.2, q.v + 6 * dt); q.w = min(2.3, q.w + dt * 2.6); q.s += q.v * dt / .6; q.p.addScaledVector(q.d, q.v * dt); const g = G.ph.ray(a.set(q.p.x, q.p.y + .5, q.p.z), DOWN, 2.6, 2); if (g) { q.p.y += (g.p.y + .6 - q.p.y) * min(1, dt * 14); q.fall = 0; } else { q.fall = (q.fall || 0) + 22 * dt; q.p.y -= q.fall * dt; }
    const on_ = (p, r) => { const x = p.x - q.p.x, z_ = p.z - q.p.z; return abs(x * q.d.x + z_ * q.d.z) < .55 + r && abs(x * q.d.z - z_ * q.d.x) < q.w + r && p.y < q.p.y + .42 && p.y > q.p.y - 1.6; };
    if (!q.hit && on_(H.pos, .28)) { q.hit = 1; kick(G, b.copy(H.pos).addScaledVector(q.d, -1), 11, 2); } for (const o of G.foes) if (o !== f && !o.dead && !o.k.fly && on_(o.pos, .3) && q.t > .25) o.die({ flat: true });
    G.smash(q.p, 1.1, { hot: true }); if (!q.fall && q.t < 2) (q.on ??= [new V3(), new V3()]).forEach((p, i) => G.warn(p.set(q.p.x + q.d.x * 4.2 + q.d.z * (i - .5) * 2.2, q.p.y - .58, q.p.z + q.d.z * 4.2 - q.d.x * (i - .5) * 2.2), 1.3, .8)); /* the floor before it lights up, also for whoever has it coming from outside the picture */
    if (q.t > 5 || q.p.y < y - 14 || !q.fall && [-1, 0, 1].some(i => G.ph.ray(a.set(q.p.x + q.d.z * i * q.w * .8, q.p.y + .1, q.p.z - q.d.x * i * q.w * .8), q.d, .75, 2))) { q.off = true; if (q.p.y > y - 5) G.emit('logcrash', { q }); }
  }
  // the belt: he pushes it out before him as far as there is room, and it brings parcels
  const want = W.includes('belt'); if (want && !R.len) { R.beltYaw = R.yaw; R.beltL = reach(G, R, BELT); G.emit('beltout', {}); R.boxT = .5; R.stamp = 0; }
  R.len = want ? min(R.beltL, max(.01, (R.len || 0) + 15 * dt)) : max(0, (R.len || 0) - 18 * dt); const s = sin(R.beltYaw || 0), c = cos(R.beltYaw || 0);
  R.belt.forEach((m, i) => { const was = m.on; m.on = i + .5 < R.len; if (!m.on) return; m.yaw = R.beltYaw; m.pos.set(R.pos.x + s * (FRONT + i + .5), y + .4, R.pos.z + c * (FRONT + i + .5)); m.vel.set(s * 5.2, 0, c * 5.2); if (!was) for (const o of [H, ...G.foes]) if (o.pos !== R.f?.pos && m.has(a.copy(o.pos).setY(o.pos.y + .05), .3)) { o.pos.y = max(o.pos.y, y + .42); } });
  if (want && R.len > 3 && (R.boxT -= dt) < 0) { R.stamp++; const big = R.stamp > PAR.n; R.boxT = big ? 99 : R.stamp === PAR.n ? PAR.big : PAR.beat; G.emit('stampdown', { p: R.out(0, .8, FRONT), big }); R.parcels.push({ p: new V3(R.pos.x + s * FRONT, y + .4, R.pos.z + c * FRONT), d: new V3(s, 0, c), yaw: R.beltYaw + (random() - .5) * .3, far: 0, k: big ? 1.75 : 1, v: big ? 8.6 : 7.4, t: 0, vy: 0, L: R.beltL }); }
  for (const q of R.parcels) { q.t += dt; q.far += q.v * dt; q.p.addScaledVector(q.d, q.v * dt); if (q.far > q.L) { q.vy -= 22 * dt; q.p.y += q.vy * dt; const g = G.ph.ray(a.set(q.p.x, q.p.y + .8, q.p.z), DOWN, 1, 2); if (g || q.p.y < y - 12) { q.off = true; if (g) G.emit('parcel', { p: q.p.clone(), big: q.k > 1 }); } } const hit = hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < (q.k > 1 ? 1.3 : .85) && H.pos.y < q.p.y + .72 * q.k && H.pos.y > q.p.y - 1; if (hit && !q.hit) { q.hit = 1; kick(G, b.copy(H.pos).addScaledVector(q.d, -1), q.k > 1 ? 12 : 8, 1.8); q.off = true; G.emit('parcel', { p: q.p.clone(), big: q.k > 1 }); } if (q.t > 4) q.off = true; }
  for (const n of ['balls', 'logs', 'parcels']) R[n] = R[n].filter(q => !q.off);
};

export default {
  id: 'doorman', films, make, cast, names: { s9_door1: 'Dancing shoe', s9_door2: 'Whisk' },
  ent(G, e) { if (e.k !== 'dance') return false; G.ballroom = new Ballroom(G, e); return true; },
  before(G, dt) {
    const R = G.ballroom, z = G.zones.ball; if (!R || !z) return; const H = G.hero; R.t += dt; R.age += dt;
    if (!R.set) { R.set = true; const was = z.inside; z.inside = (x, y, m = 0) => was.call(z, x, y, m) || R.k.kitchen >= 1 && inKitchen(x, y, m); if (z.fin) R.settled(G); R.phase = R.rounds = 0; R.whisk = G.lost.find(l => l.id === 's9_door2'); R.whiskY = R.whisk?.p.y; }
    if (!z.fin && z.wave < 0 && (R.f || R.ev >= 0)) R.reset(G);
    if (R.ev >= 0 && R.ev < 90) R.change(G, dt); R.place(G, dt); if (R.whisk) R.whisk.p.y = R.whiskY + R.lift;
    if (!R.f && z.on && !z.fin && R.st === 'wait') { R.f = G.foes.find(f => f.t === 'doorman' && f.zone === z) || null; if (R.f) { R.f.yaw = R.yaw; R.f.to('enter'); } }
    for (const m of R.kit) if (R.lift > 0 && m.has(H.pos)) H.pos.y = m.pos.y + .02;                       // whoever is in its way stands on it
    if (R.f && !R.f.dead && z.on) { const f = R.f; f.pos.x = min(76.4, f.pos.x); R.pos.copy(f.pos); R.yaw = f.yaw; R.moveV = f.moveV; }
    const f = R.f, open = f && !f.dance ? f.st === 'open' || f.st === 'air' || f.st === 'trip' : false; R.open += max(-dt * 4, min(dt * 5, (open ? 1 : 0) - R.open)); if (f?.dance && f.st !== 'move' && f.st !== 'host' && f.st !== 'enter') f.to('shut'); R.hurtT = max(0, (R.hurtT || 0) - dt); R.clangT = max(0, (R.clangT || 0) - dt);
    run(G, R, dt);
    // afterwards: he bows, goes to the door and holds it
    if (!f && z.fin || R.st === 'bow' || R.st === 'go') {
      if (R.st === 'bow' && R.t > 2.6) R.to('go'); if (R.st === 'go') { const x = POST[0] - R.pos.x, q = POST[2] - R.pos.z, d = hypot(x, q), v = min(4.2, 1 + R.t * 4) * dt; if (d < .12 || R.t > 11) { R.pos.set(...POST); R.yaw = turn(R.yaw, POST[3], dt * 5); R.moveV = 0; if (abs(wrap(R.yaw - POST[3])) < .1) { R.to('post'); G.open('ballout'); G.emit('hostpost', {}); } } else { const H = G.hero, hx = H.pos.x - R.pos.x, hz = H.pos.z - R.pos.z, l = hypot(hx, hz) || 1, on = (hx * x + hz * q) / l / d, by = l < 5 && l < d && on > 0 ? on * min(1, (5 - l) / 1.5) * 1.6 : 0, s = hx * q - hz * x > 0 ? -1 : 1, wx = x / d + s * q / d * by, wz = q / d - s * x / d * by, w = hypot(wx, wz); /* he goes round whoever stands in his way */ R.yaw = turn(R.yaw, atan2(wx, wz), dt * 6); R.pos.x += wx / w * min(d, v); R.pos.z += wz / w * min(d, v); R.moveV = v / dt; } }
      if (R.st === 'post' && z.fin && !H.lock && !H.dead && G.doors.ballout.k > .5 && hypot(H.pos.x - R.pos.x, H.pos.z - R.pos.z) < 11 && abs(H.pos.y - R.pos.y) < 2) say(G, 'd9_after');
    }
  },
  after(G, dt) {
    const R = G.ballroom, H = G.hero; if (!R || H.lock || H.dead || H.rail || H.seat) return; const x = H.pos.x - R.pos.x, z = H.pos.z - R.pos.z, d = hypot(x, z), y = H.pos.y - R.pos.y, r = 1.75;
    // nobody walks through him: each gives way, he when Hob has a wall behind him
    if (d < r && y > -1 && y < 4.3) { const q = r - d, ux = d > .01 ? x / d : sin(R.yaw), uz = d > .01 ? z / d : cos(R.yaw); a.set(H.pos.x + ux * q, H.pos.y + .9, H.pos.z + uz * q); const wall = G.ph.push(b.copy(a), .4); if (!wall) { H.pos.x = a.x; H.pos.z = a.z; } else { H.pos.x += b.x - a.x + ux * q; H.pos.z += b.z - a.z + uz * q; if (R.f) { R.f.pos.x -= ux * q * .6; R.f.pos.z -= uz * q * .6; } } }
  },
};
export const steps = { START, POST, MID };
