// The room of clocks and the ballroom: the Doorman, who has waited for visitors all his life, and a room that changes round them while they dance (bake/ship_parts/doorman.py has what stands there).
// Here is what happens, it runs without a page; doorman_draw.js has the look, doorman_film.js the scene. G.ballroom: the host (pos, yaw, st, open, ...), the parts that move (k: how far the change has got) and what has come out of his door
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { wrap, turn } from '../../sim/hero.js'; import { ahead, watch } from './lead.js'; import make from './doorman_draw.js'; import films from './doorman_film.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), b = new V3(), DOWN = new V3(0, -1, 0), sm = (l, h, x) => { const k = min(1, max(0, (x - l) / (h - l))); return k * k * (3 - 2 * k); };
// where he waits, where he holds the door open afterwards, where the middle of the floor is; the change: seconds until each part has come
const START = [60, 40, 17, PI], POST = [56.3, 40, 13.2, .55], MID = [60, 40, 29]; export const EVENT = { west: [.5, 3.2], kitchen: [.9, 4.1], east: [3., 4.7], end: 5.6 };
// his four moves: three places behind one door, and the mat. He fights in strings of them, always the same ones: before each he listens at his own door, and it knocks once for every place that is coming, in the order they will come (CALL). Then one after another without a walk between, and after the last he is open.
// Each has its own answer. logs: jump, the last one keeps him waiting. snow: change direction in the storm, then roll out of the lane when the sneeze is really there. belt: turn round at every slam, and jump what the big one sends out. mat: stay off it, or be gone before he pulls
const STRINGS = [[['logs', 'mat'], ['snow', 'mat']], [['logs', 'belt', 'mat'], ['snow', 'logs', 'mat']], [['snow', 'belt', 'mat'], ['logs', 'belt', 'snow', 'mat']]];
// CALL: seconds a knock. KNOCK: how long he struggles with what wants out. FLIP: round on his heel, and what one sees of the next place before the door opens again. OPEN: how long he is open after a string without the mat, or when the mat has got somebody
export const CALL = { first: .30, each: .40, end: .25 }, FLIP = { spin: .55, end: 1.10 }, KNOCK = { snow: 1.15, logs: 1.35, belt: 1.1, guest: .95 };
const REACH = 12.5, BELT = 13, FRONT = 1.5, OPEN = { all: 3.8, got: 3.0, guest: 1.2 };      // how far the snow blows, how many pieces of belt there are, where his doorstep is
// the snow ends in a sneeze: from ah on he holds it back, at choo it comes. From the second part on it comes twice, and the second time he holds it back longer (slow). Trunks: when each is heaved out, the third will not come at first. Parcels: he digs them out of himself and slams them on the belt, which throws them to where somebody is running, and the last is bigger than his door
export const SNEEZE = { ah: 1.7, lock: 2.15, choo: 2.62, far: 13, v: 14, again: .5, slow: .62, end: .6 }, LOGS = [[.42, 1.32, 2.85], [.42, 1.32, 2.85], [.42, 1.32, 2.85, 3.75]], PAR = { beat: 1.05, first: .55, n: [2, 2, 3], big: 1.75, L: 4.2, v: 14, fly: .56, lock: .10, r: 2.1, R: 3.0 };
export const heaves = R => LOGS[min(2, R.phase || 0)], parcels = R => PAR.n[min(2, R.phase || 0)];
const LAST = { snow: () => 99, logs: R => heaves(R).at(-1) + .75, belt: R => PAR.first + .3 + PAR.beat * (parcels(R) - 1) + PAR.big + 1.2 };
// the mat: whirled over his head, flicked out along the floor to where somebody is about to be, pulled away. Whoever is not on it any more sees him go over backwards, door open
export const MAT = { flick: .62, down: .95, yank: 1.75, end: 2.25, L: 12, w: 2.6, trip: 4.4, bow: 1.3 };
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
  reset(G) { G.inString = undefined; this.ev = -1; this.k = { west: 0, east: 0, kitchen: 0 }; this.pos.set(...START); this.yaw = START[3]; this.to('wait'); this.open = 0; this.balls.length = this.logs.length = this.parcels.length = 0; this.worlds = []; this.next = 0; this.len = 0; this.phase = this.rounds = this.due = 0; this.guests = null; this.f = null; this.spoke = {}; this.then = []; this.turnN = 0; this.mat = null; this.su = 0; for (const m of this.belt) m.on = false; this.place(G, 0); G.emit('ballreset', {}); }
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
// he turns to where somebody will be in t seconds if they just run on, and what he sends there flies at v
const aim = (f, dt, t, v = 8, w = 3) => { const H = f.G.hero, d = max(0, hypot(H.pos.x - f.pos.x, H.pos.z - f.pos.z) - FRONT), p = ahead(f.G, min(1.6, max(0, t) + (v ? d / v : 0)), a); f.yaw = turn(f.yaw, atan2(p.x - f.pos.x, p.z - f.pos.z), dt * w); };
const opens = (G, R, f) => { f.to('open'); R.n = R.su = R.sneezed = R.sn = R.stamp = 0; R.sk = 1; R.boxT = PAR.first; R.since = 9; R.spot = null; G.emit('dooropen', { w: R.worlds }); };
const cast = { doorman: {
  kind: { chief: 1, /* no goal marker on his face (goalmark.js) */ hp: 2200, r: 1.55, h: 4.4, mid: 2.1, speed: 2.7, wash: 0, xp: 240, dmg: 12, heavy: 1, solder: 0, near: 60, title: 'The Doorman',
    // his doors keep everything off. Behind them he can be hurt, and only from the front
    soft(f, k, from, o) {
      const R = f.G.ballroom; f.fold = 0; if (!R || f.st === 'enter' || f.st === 'host' || f.st === 'bow') { o.clang = 1; return 0; }
      const p = from || f.G.hero.pos; if (R.open > .5 && R.front(p, 1.15)) { o.weak = 1; k *= f.st === 'trip' ? 1.8 : f.st === 'air' ? 1.7 : .95; if (!R.spoke.hit) { R.spoke.hit = 1; say(f.G, 'd9_knock'); } R.hurtT = .35; } else { k *= .08; o.clang = 1; R.clangT = .25; }
      // each part of the evening ends where it should, and he is never done for
      const stop = f.max * [.64, .30, .002][R.phase]; k = min(k, f.hp - stop); if (f.hp - k <= stop + .5) R.due = 1; return max(0, k);
    } },
  step(dt, d, to, H) {
    const G = this.G, R = G.ballroom, still = [0, 0]; if (!R) return still; R.f = this; this.fold = 0; this.vel.y = 0; R.next -= dt; if (R.worlds[0] !== 'guest' && (this.st === 'call' || this.st === 'knock' || this.st === 'open' || this.st === 'flip' || this.st === 'mat')) G.inString = G.time + .25; else G.inString ??= 0; /* his visitors wait until he rests */ const look = w => { this.yaw = turn(this.yaw, to, dt * w); };
    if (this.st === 'enter') { look(2.2); this.ready = !R.film; if (!R.film && this.s > .5) { this.to('move'); R.next = .6; } return still; }
    if (R.due && ['move', 'call', 'knock', 'air', 'open', 'flip', 'trip'].includes(this.st)) { R.due = 0; R.phase++; if (R.phase > 2) { yields(G, R, this); return still; } R.then = []; this.to(R.phase === 1 ? 'host' : 'shut'); R.guests = [...GUESTS[R.phase - 1]]; G.emit('ballphase', { n: R.phase }); if (R.phase === 1) { R.ev = 0; G.emit('say', { id: 'd9_kitchen' }); } }
    // he claps his hands, and the room changes
    if (this.st === 'host') { look(1.2); if (this.s > EVENT.end) { this.to('knock'); R.worlds = ['guest']; } return still; }
    if (this.st === 'move') {
      if (!R.spoke.manners && R.rounds > 1) { R.spoke.manners = 1; say(G, 'd9_manners'); }
      if (d < 4 && abs(H.pos.y - this.pos.y) < 3) R.close = (R.close || 0) + dt; else R.close = 0;
      if (R.close > .7) R.next = min(R.next, 0);
      // whoever has gone out into the corridor does not get his dance from there: he comes after them
      const off = d > 14 && this.pos.z < 41.5 && this.s < 7; if (off) R.next = max(R.next, .1);
      if (R.next <= 0 && !H.dead) { R.rounds++; if (R.guests?.length) { R.worlds = ['guest']; this.to('knock'); G.emit('doorknock', { w: R.worlds }); } else { R.then = pick(R); R.string = [...R.then]; R.worlds = []; R.calls = 0; this.to('call'); G.emit('doorlisten', {}); } return still; }
      // towards the visitor, a little sideways, never too near
      look(3.2); const q = to + (d > 11 ? .25 : d < 6.5 ? 2.7 : 1.45) * this.side, v = this.k.speed * (off ? 2 : 1); return [sin(q) * v, cos(q) * v];
    }
    // it knocks in him, once for each place that is coming
    if (this.st === 'call') { look(3); const n = R.string.length; if (R.calls < n && this.s > CALL.first + R.calls * CALL.each) { G.emit('doorcall', { w: R.string[R.calls], i: R.calls, n }); R.calls++; } if (this.s > CALL.first + n * CALL.each + CALL.end) { const w = R.then.shift(); if (w === 'mat') pull(G, R, this); else { R.worlds = [w]; this.to('knock'); G.emit('doorknock', { w: R.worlds }); } } return still; }
    if (this.st === 'knock') { if (R.worlds[0] === 'logs') aim(this, dt, KNOCK.logs - this.s + heaves(R)[0]); else look(R.worlds[0] === 'belt' ? 3.4 : 2.6); if (R.worlds[0] === 'logs' && this.s > .3) path(G, R, (this.s - .3) / (KNOCK.logs - .3 + heaves(R)[0])); if (this.s > KNOCK[R.worlds[0]]) { opens(G, R, this); } return still; }
    if (this.st === 'open') {
      const W = R.worlds, w = W[0], len = w === 'guest' ? 1.9 : LAST[w](R);
      if (w === 'belt') { /* he swings the belt to where the next one is to land, and keeps it still while one is on it */ if (!(R.boxT < PAR.lock) && R.since > PAR.L / PAR.v + .05) aim(this, dt, R.boxT + PAR.L / PAR.v + PAR.fly, 0, 3.4); }
      else if (w === 'snow') { const t = R.su || 0; if (t < SNEEZE.ah) aim(this, dt, 0, 8.2, 1.7); else if (t < SNEEZE.lock) aim(this, dt, (SNEEZE.choo - t) / R.sk, SNEEZE.v, 3.2); }
      else if (w === 'logs') { const h = heaves(R)[R.n] - this.s; if (h > .34) aim(this, dt, h, 8, 3); } else look(1.05);
      if (W[0] === 'guest' && this.s > .4 + R.n * .55 && R.guests?.length) { R.n++; guest(G, R, R.guests.shift()); }
      if (this.s > len || w === 'snow' && R.su > SNEEZE.choo + SNEEZE.end && R.sneezed >= sneezes(R)) { if (R.then[0] === 'mat') { R.then.shift(); R.worlds = []; this.to('flip'); G.emit('doorflip', { w: ['mat'] }); } else if (R.then.length) { R.worlds = [R.then.shift()]; this.to('flip'); G.emit('doorflip', { w: R.worlds }); } else { R.rest = w === 'guest' ? OPEN.guest : OPEN.all; this.to('air'); } } return still;
    }
    // one place follows another: he slams the door, goes once round on his heel, a step of a waltz nearer if somebody is far off, and it is somewhere else
    if (this.st === 'flip') {
      const w = R.worlds[0]; if (w === 'logs') { aim(this, dt, FLIP.end - this.s + heaves(R)[0]); if (this.s > .35) path(G, R, (this.s - .35) / (FLIP.end - .35 + heaves(R)[0])); } else look(3.2);
      if (this.s > (w ? FLIP.end : FLIP.spin + .05)) { if (!w) { pull(G, R, this); return still; } opens(G, R, this); return still; }
      const v = this.s < FLIP.spin ? min(6, max(0, d - 8.5) * 2.6) * sin(this.s / FLIP.spin * PI) : 0; return [sin(to) * v, cos(to) * v]; }
    if (this.st === 'air') { if (this.s > (R.rest ?? OPEN.all)) this.to('shut'); return still; }        // out of breath, the door still open
    if (this.st === 'shut') { if (this.s > .4) { this.to('move'); R.next = .55; R.worlds = []; } return still; }
    if (this.st === 'mat') {
      const M = R.mat, u = this.s; if (u < MAT.flick) { aim(this, dt, MAT.yank - u - .06, 0, 6); M.yaw = this.yaw; M.L = reach(G, R, MAT.L); const v = min(6, max(0, d - 8.5) * 2.6) * sin(u / MAT.flick * PI); return [sin(to) * v, cos(to) * v]; }
      if (!M.out) { M.out = 1; M.dots = Array.from({ length: max(1, Math.round(M.L / 2.3)) }, (_, i) => R.out(0, .02, 1.4 + 2.3 * (i + .5))); G.emit('matout', { M }); }
      if (u < MAT.yank) { for (const p of M.dots) G.warn(p, 1.4, (u - MAT.flick) / (MAT.yank - MAT.flick)); if (u > MAT.down && !M.set) { M.set = 1; G.emit('matdown', { p: R.out(0, .05, 1.4 + M.L * .8) }); } return still; }
      if (!M.gone) { M.gone = 1; const x = H.pos.x - R.pos.x, z = H.pos.z - R.pos.z, s = sin(R.yaw), c = cos(R.yaw), on = x * s + z * c; if (on > .6 && on < 1.6 + M.L && abs(x * c - z * s) < MAT.w / 2 + .15 && H.pos.y - this.pos.y < .5 && !H.dead) { b.copy(H.pos); b.x += s * 2; b.z += c * 2; /* his feet go to where the mat goes */ M.got = G.hurt(10, b.clone(), 1.5); } for (const p of M.dots) G.smash(p, 1.4, { hot: true }); G.emit('matpull', { got: M.got }); }
      if (u > MAT.end) { this.to(M.got ? 'bowing' : 'trip'); G.emit(M.got ? 'matgot' : 'mattrip', { p: this.pos.clone() }); } return still;
    }
    if (this.st === 'trip') { if (this.s > MAT.trip) this.to('shut'); return still; }           // he sits there, and the door has come open
    if (this.st === 'bowing') { look(1.5); if (this.s > MAT.bow) { R.rest = OPEN.got; this.to('air'); } return still; }
    return still;
  },
  // drawn by doorman_draw.js, out of the place's own gear
  draw() { this.B.on = false; },
} };
// the strings of this part of the evening take turns
const pick = R => { if (R.force) return [...R.force]; /* dev/film/clips.js asks for one */ const L = STRINGS[min(2, R.phase || 0)]; return [...L[R.turnN++ % L.length]]; };
const sneezes = R => R.phase > 0 ? 2 : 1;
const path = (G, R, k) => G.over('ball:path', { p: (R.path ??= new V3()).copy(R.out(0, .02, FRONT + .6)), d: (R.pathD ??= new V3()).set(sin(R.yaw), 0, cos(R.yaw)), w: 2.4, k: min(1, k), far: 8 });
const pull = (G, R, f) => { R.close = 0; R.worlds = []; R.then = []; R.mat = { yaw: f.yaw, L: 0 }; f.to('mat'); G.emit('matup', {}); };
// how far there is floor and no wall before his doorstep
const reach = (G, R, most) => { R.out(0, .45, FRONT, a); const g = G.ph.ray(a, b.set(sin(R.yaw), 0, cos(R.yaw)), most + 1, 2); let L = min(most, (g ? g.d : 99) - .5); for (let i = 1; i <= L; i++) if (!G.ph.ray(R.out(0, .5, FRONT + i, a), DOWN, 1.2, 2)) { L = i - 1; break; } return max(0, L); };
// he has had enough, and he has never had such an evening
const yields = (G, R, f) => {
  G.inString = undefined; const z = f.zone; for (const o of G.foes) if (o !== f && o.zone === z && !o.dead) { o.gone = true; G.emit('gone', { f: o }); } R.pos.copy(f.pos); R.yaw = f.yaw; R.f = null; f.gone = true; G.foes = G.foes.filter(o => !o.gone); R.logs.length = R.balls.length = R.parcels.length = 0; G.shots.length = G.rings.length = G.lobs.length = 0; R.worlds = []; R.to('bow');
  G.lastP = R.out(0, 1.6, FRONT + .8); G.bounty(G.lastP, z.id, .4); G.xp += f.k.xp; z.left = 0; G.emit('hostbow', {}); G.later.push([1.2, () => G.nextWave(z)]);
};

// ================ what comes out of the door
const lane = (G, R, k) => R.lane.forEach((p, i) => { const d = 2.6 + i * 2.6; G.warn(p.set(R.pos.x + sin(R.laneW) * d, R.pos.y + .02, R.pos.z + cos(R.laneW) * d), 1.45, k); });
const run = (G, R, dt) => {
  const H = G.hero, f = R.f, on = f && !f.dead && !f.dance && f.st === 'open' && R.open > .6, W = on ? R.worlds : [], z = G.zones.ball, y = R.pos.y;
  // the storm: it pushes everybody back who stands in it, and brings snowballs
  const cold = W.includes('snow'); if (!cold) { R.su = 0; R.sneezed = 0; R.sk = 1; R.sn = 0; } else { R.su += dt * R.sk; /* the same breath once more, and longer */ if (R.sneezed === 1 && sneezes(R) > 1 && R.sk === 1 && R.su > SNEEZE.choo + SNEEZE.again) { R.su = SNEEZE.ah; R.sk = SNEEZE.slow; R.sn = 0; } }
  const blows = cold && !R.sneezed && R.su < SNEEZE.ah;
  R.storm = blows ? min(1, (R.storm || 0) + dt * 1.6) : max(0, (R.storm || 0) - dt * 2.5);
  if (R.storm > .05 && blows) {
    a.subVectors(H.pos, R.pos); const d = hypot(a.x, a.z) || 1, in_ = d < REACH && H.pos.y - y < 3.6 && R.front(H.pos, .55); if (in_ && !H.lock && !H.dead && !H.rail) { const k = 5.2 * R.storm * (1 - .45 * d / REACH) * dt; H.pos.x += a.x / d * k; H.pos.z += a.z / d * k; } R.blown = in_;
    if ((R.ballT = (R.ballT ?? .3) - dt) < 0) { R.ballT = .36; R.odd = !R.odd; const w = R.odd ? 0 : (random() < .5 ? -1 : 1) * (.25 + random() * .3), q = R.yaw + w, p = R.out((random() - .5) * .8, .35, FRONT); R.balls.push({ p, v: new V3(sin(q) * 8.2, 0, cos(q) * 8.2), r: .28, t: 0, s: 0 }); }
  } else R.blown = false;
  // and then it tickles: one ball as big as he is wide, straight along the marks
  if (cold && !blows) {
    if (R.sn < 1) { R.sn = 1; R.lane = [0, 1, 2, 3, 4].map(() => new V3()); G.emit('sneezeup', { again: R.sneezed > 0 }); } if (R.su < SNEEZE.lock) R.laneW = R.yaw;
    if (R.su < SNEEZE.choo) lane(G, R, (R.su - SNEEZE.ah) / (SNEEZE.choo - SNEEZE.ah));
    else if (R.sn < 2) { R.sn = 2; R.sneezed++; const s = sin(R.laneW), c = cos(R.laneW); R.balls.push({ p: R.out(0, .7, FRONT), v: new V3(s * SNEEZE.v, 0, c * SNEEZE.v), r: .7, max: 1.3, t: 0, s: 0, big: 1, lane: R.lane }); G.emit('sneeze', { p: R.out(0, 1.2, FRONT) }); }
  }
  for (const q of R.balls) { q.t += dt; if (q.lane) for (const p of q.lane) if ((p.x - q.p.x) * q.v.x + (p.z - q.p.z) * q.v.z > 0) G.warn(p, 1.45, 1); /* the lane is lit until it has rolled by */ q.r = min(q.max || .62, q.r + dt * (q.big ? 2.4 : .30)); q.p.addScaledVector(q.v, dt); q.s += hypot(q.v.x, q.v.z) * dt / q.r; const g = G.ph.ray(a.set(q.p.x, q.p.y + .6, q.p.z), DOWN, 2.4, 2); if (!g) { q.fall = (q.fall || 0) + 20 * dt; q.p.y -= q.fall * dt; } else q.p.y = g.p.y + q.r; const hit = hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < q.r + .42 && H.pos.y < q.p.y + q.r && H.pos.y + 1.6 > q.p.y - q.r; if (hit) kick(G, q.p, q.big ? 11 : 6, q.big ? 2 : 1.1); if (hit || q.t > 3.2 || q.p.y < y - 12 || G.ph.ray(q.p, b.copy(q.v).normalize(), q.r + .15, 2)) { q.off = true; G.emit('ballburst', { p: q.p.clone(), r: q.r, big: q.big }); } }
  // trunks, one after the other, and they unroll until nobody gets round the end: over them
  if (W.includes('logs')) { if (f.s > (heaves(R)[R.n] ?? 99)) { R.n++; const p = R.out(0, .6, FRONT + .1); R.logs.push({ p, d: new V3(sin(R.yaw), 0, cos(R.yaw)), yaw: R.yaw, w: .55, v: 6.5, s: 0, t: 0 }); G.emit('logout', { p }); } }
  for (const q of R.logs) {
    q.t += dt; q.v = min(9.2, q.v + 6 * dt); q.w = min(3.6, q.w + dt * 5); q.s += q.v * dt / .6; q.p.addScaledVector(q.d, q.v * dt); const g = G.ph.ray(a.set(q.p.x, q.p.y + .5, q.p.z), DOWN, 2.6, 2); if (g) { q.p.y += (g.p.y + .6 - q.p.y) * min(1, dt * 14); q.fall = 0; } else { q.fall = (q.fall || 0) + 22 * dt; q.p.y -= q.fall * dt; }
    const on_ = (p, r) => { const x = p.x - q.p.x, z_ = p.z - q.p.z; return abs(x * q.d.x + z_ * q.d.z) < .55 + r && abs(x * q.d.z - z_ * q.d.x) < q.w + r && p.y < q.p.y + .42 && p.y > q.p.y - 1.6; };
    if (!q.hit && on_(H.pos, .28)) { q.hit = 1; kick(G, b.copy(H.pos).addScaledVector(q.d, -1), 11, 2); } for (const o of G.foes) if (o !== f && !o.dead && !o.k.fly && on_(o.pos, .3) && q.t > .25) o.die({ flat: true });
    G.smash(q.p, 1.1, { hot: true }); if (!q.fall && q.t < 2) G.over(q, { p: (q.on ??= new V3()).copy(q.p).addScaledVector(q.d, .8).setY(q.p.y - .58), d: q.d, w: q.w, k: 1, far: 5 }); /* the floor before it lights up, also for whoever has it coming from outside the picture */
    if (q.t > 5 || q.p.y < y - 14 || !q.fall && [-1, 0, 1].some(i => G.ph.ray(a.set(q.p.x + q.d.z * i * q.w * .8, q.p.y + .1, q.p.z - q.d.x * i * q.w * .8), q.d, .75, 2))) { q.off = true; if (q.p.y > y - 5) G.emit('logcrash', { q }); }
  }
  // the belt: a short one, he swings it round to whoever is running, and it throws what he slams on it to where they will be
  const want = W.includes('belt') && !!f, boss = want && R.stamp >= parcels(R); if (want && !R.len) { R.beltL = max(1, reach(G, R, PAR.L)); G.emit('beltout', {}); R.boxT = PAR.first; R.stamp = 0; R.since = 9; }
  if (want) R.beltYaw = R.yaw; const w0 = R.beltW ?? R.beltYaw, spin_ = want && dt ? wrap(R.beltYaw - w0) / dt : 0; R.beltW = R.beltYaw; R.since = (R.since ?? 9) + dt;
  R.len = want ? min(R.beltL, max(.01, (R.len || 0) + 15 * dt)) : max(0, (R.len || 0) - 18 * dt); const s = sin(R.beltYaw || 0), c = cos(R.beltYaw || 0);
  R.belt.forEach((m, i) => { const was = m.on; m.on = i + .5 < R.len; if (!m.on) return; m.yaw = R.beltYaw; m.pos.set(R.pos.x + s * (FRONT + i + .5), y + .4, R.pos.z + c * (FRONT + i + .5)); { const r_ = (FRONT + i + .5) * spin_; m.vel.set(s * 5.2 + c * r_, 0, c * 5.2 - s * r_); } if (!was || spin_) for (const o of [H, ...G.foes]) if (o.pos !== R.f?.pos && m.has(a.copy(o.pos).setY(o.pos.y + .05), .3)) { o.pos.y = max(o.pos.y, y + .42); } });
  if (want && R.len > 1 && R.stamp <= parcels(R)) {
    const T = PAR.L / PAR.v + PAR.fly; R.boxT -= dt; if (R.boxT < .5 && R.boxT > 0) { /* where it is going to come down: the mark stands still from the slam on */ if (R.boxT > PAR.lock || !R.spot) { R.spot ??= new V3(); ahead(G, R.boxT + T, R.spot); const l = max(PAR.L + FRONT + 1.6, min(14, hypot(R.spot.x - R.pos.x, R.spot.z - R.pos.z))); R.far = l; } R.spot.set(R.pos.x + s * R.far, y + .02, R.pos.z + c * R.far); G.warn(R.spot, boss ? PAR.R : PAR.r, (.5 - R.boxT) / (.5 + T), 1); }
    if (R.boxT < 0 && R.spot) { R.stamp++; const big = R.stamp > parcels(R); R.boxT = big ? 99 : R.stamp === parcels(R) ? PAR.big : PAR.beat; R.since = 0; G.emit('stampdown', { p: R.out(0, .8, FRONT), big }); R.parcels.push({ p: new V3(R.pos.x + s * FRONT, y + .4, R.pos.z + c * FRONT), d: new V3(s, 0, c), yaw: R.beltYaw + (random() - .5) * .3, far: 0, k: big ? 1.75 : 1, v: PAR.v, t: 0, vy: 0, L: PAR.L, to: R.spot, t0: .5 }); R.spot = null; }
  } else if (!want) R.spot = null;
  for (const q of R.parcels) {
    q.t += dt; const on = PAR.L / PAR.v, T = on + PAR.fly, big = q.k > 1, hit = hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < (big ? 1.3 : .85) && H.pos.y < q.p.y + .72 * q.k && H.pos.y > q.p.y - 1; G.warn(q.to, big ? PAR.R : PAR.r, min(1, (.5 + q.t) / (.5 + T)), 1);
    if (q.t < on) { q.p.x += q.d.x * q.v * dt; q.p.z += q.d.z * q.v * dt; } else { q.at ??= q.p.clone(); const k = min(1, (q.t - on) / PAR.fly); q.vy = 1; q.p.lerpVectors(q.at, q.to, k); q.p.y = y + .4 * (1 - k) + 4 * 1.9 * k * (1 - k); }
    if (hit) { kick(G, b.copy(H.pos).addScaledVector(q.d, -1), big ? 12 : 8, 1.8); q.off = true; }
    else if (q.t >= T) { q.off = true; const fl = G.ph.ray(a.set(q.to.x, y + .8, q.to.z), DOWN, 1.6, 2); if (fl) { if (hypot(H.pos.x - q.to.x, H.pos.z - q.to.z) < (big ? PAR.R : PAR.r) && H.pos.y < y + 1.6) kick(G, q.to, big ? 12 : 8, 1.8); G.smash(a.copy(q.to).setY(y + .5), big ? PAR.R : PAR.r, { hot: true }); if (big) { G.ring(b.copy(q.to).setY(y), 13, 9.5); G.emit('parcelbig', { p: q.to.clone() }); } } }
    if (q.off) G.emit('parcel', { p: q.p.clone(), big }); }
  for (const n of ['balls', 'logs', 'parcels']) R[n] = R[n].filter(q => !q.off);
};

export default {
  id: 'doorman', films, make, cast, names: { s9_door1: 'Dancing shoe', s9_door2: 'Whisk' },
  ent(G, e) { if (e.k !== 'dance') return false; G.ballroom = new Ballroom(G, e); return true; },
  before(G, dt) {
    const R = G.ballroom, z = G.zones.ball; if (!R || !z) return; const H = G.hero; if (R.f) watch(G, dt); R.t += dt; R.age += dt;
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
