// How Hob moves. Everything a hand feels is a number in K.
import { BACK } from './both.js'; import * as THREE from 'three'; import { ledge, onCling, L as EDGE } from './ledge.js'; import { grab, onMast } from './mast.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, sign } = Math;
export const K = {
  run: 6.9, crawl: 2.6, shoot: 6.1, acc: 62, dec: 58, turnAcc: 95, airAcc: 30, airDec: 7, up: 23, down: 32, jump: 9.6, dbl: 8.7, high: 14.6, longV: 7.4, longH: 12.6, dodgeH: 12.5, dodgeT: .34, ball: 11, sink: 2.3, glide: 6.6, coyote: .12, buffer: .14, r: .30, top: 1.28,
  /* r: up to the third wrench level and from the fourth on. near: up to there nothing asks what stands in between, and explosive crates go off; further out only what the blow can get at */ slam: { dmg: 36, r: [3.2, 5.65], near: [2.6, 4.6] }, throwDmg: 14,
};
// the blows with the wrench: k = how he moves (HITS in gfx/moves.js), t = when he is free again, hit = when it lands (hit2 = a second time), next = when the next one may follow, r and at = how far round which point ahead of him, step = how fast he goes in, tail = how long its trail lasts after the hit
const HIT = {
  cross: { k: 'cross', t: .34, hit: .10, dmg: 12, r: 1.75, step: 5.4, next: .19, push: 5 }, back: { k: 'back', t: .34, hit: .10, dmg: 12, r: 1.75, step: 5.4, next: .19, push: 5, tail: .24 },
  jab: { k: 'jab', t: .32, hit: .09, dmg: 14, r: 1.6, at: 1.35, step: 7, next: .18, push: 3 }, rise: { k: 'rise', t: .44, hit: .13, dmg: 15, r: 1.95, step: 5.6, next: .27, push: 1, lift: 7, tail: .13 },
  whirl: { k: 'whirl', t: .58, hit: .12, hit2: .29, dmg: 10, r: 2.9, at: 0, step: 6, next: .42, push: 5, lift: 3, tail: .40 }, heave: { k: 'heave', t: .52, hit: .18, dmg: 22, r: 2.4, at: .9, step: 6.5, next: .36, push: 10, lift: 4 },
  slam: { k: 'slam', t: .52, hit: .17, dmg: 24, r: 2.2, step: 7, next: .42, push: 11, lift: 5, last: true },
};
// the last one as the wrench grows: from the second level its weight carries him through whatever stands there (dash = m/s), at the fifth it splits the ground ahead
const LUNGE = { ...HIT.slam, t: .60, hit: .28, r: 2.5, step: 0, next: .46, dash: 18 }, SPLIT = { ...HIT.slam, t: .88, hit: .36, r: 2.4, step: 2.6, next: .60, split: true };
// every level of the wrench puts one more blow into the row
export const ROW = [[HIT.cross, HIT.back, HIT.slam], [HIT.cross, HIT.back, HIT.rise, LUNGE], [HIT.cross, HIT.back, HIT.rise, HIT.whirl, LUNGE], [HIT.cross, HIT.back, HIT.jab, HIT.rise, HIT.whirl, LUNGE], [HIT.cross, HIT.back, HIT.jab, HIT.rise, HIT.whirl, HIT.heave, SPLIT]];
// how far a thrown one flies, by level
export const THROW = [11, 12, 13, 14, 15];
// a fall that cannot be undone, and the way back: seconds until the picture is shut and he is put back, the same when it cost him his last health, how fast he drops, how high over the ledge the parachute lets him in and how long it carries him
export const FALL = { shut: .62, dead: 1.15, max: 26, min: 9, high: 2.3, sec: .86, room: 2.75, hop: .30 };
// a long fall that ends on firm ground, with nothing done about it by the player: Dennis breaks it, late. least: only when he would hit the ground faster than this (m/s, 8 m of falling), spin: s his motor runs before it pulls, soft: how fast he then sinks (m/s), pull: how hard it takes hold, over: m of floating at the end, most: s, then he lets go (a slope too steep to stand on)
export const BREAK = { least: 22.6, spin: .26, soft: 4, pull: 9, over: 1.2, most: 1.3, keep: .4 };
// jumping off a rail. along: the stick points at least so far away from its way (cosine), again and low: a second press counts from this height on and, once he comes down, no lower than this (m), keep: how much of the rail's way stays in it, up and back: how fast up, and how much of his pace is left when he jumps back, side and on: so long this rail doesn't catch him again (s)
export const OFF = { along: .77, again: .12, low: .9, keep: .6, up: 8.8, back: .6, side: 1.2, on: 3 };
export const blow = (n, lvl) => ROW[(lvl || 1) - 1][n];
// the bolt that opens a gate: at = when the beam has it and he goes to it, lock = when the wrench sits in it. How often round, how fast (turns of the clock, rad/s), how high it stands and how far it sinks in one turn
export const BOLT = { turns: 2, speed: 3.3, up: .47, down: -.41, pitch: .09, r: 1.06, arm: .36, back: .3, at: .54, go: .26, lock: .82, near: 3.4 };
// a point that reels him in: cast = s until the beam has it, acc and top = how he gets faster (m/s2, m/s), arm = how far over his feet he holds the beam, near = how close he gets before he flies on, out and up = with how much, bend = how far the stick turns that, max = longest (s)
export const REEL = { cast: .16, acc: 62, top: 25, arm: 1.35, near: .55, out: 7.5, up: 10.5, bend: .7, max: 2.6, len: 22, least: 4 };
// the other Dennis (has.two): two pushes in the air after the jump, up or the way the stick points, and no gliding and no catching afterwards. The three together get him as far and as high as he ever has to: every gap on Sheen is measured by them (dev/leaps.mjs). up and run: along the stick (m/s), high: with the stick at rest, acc: how well he steers in it, tall, long, longH: the crouched jumps, one push may follow them, line: his push while Hob hangs on the beam, once per point, most: the fastest swing after it, keep: up to this pace a push leaves him what he has
export const TWO = { up: 10.4, run: 10.2, high: 12.4, acc: 20, tall: 14.6, long: 7.6, longH: 13, line: 14, most: 24, keep: 14 };
// instead of the roll he shoots along the ground. v: how fast (m/s), hold: so long at full speed, t: until he runs again (s), rest: so long before the next one, turn: how well the stick bends it, inv: so long nothing hurts him
export const DASH = { v: 20, hold: .20, t: .36, rest: .30, turn: 3, inv: .28 };
// padded walls (tag SOFT), only for the other Dennis: jump at one and he springs across to the one opposite. out, up: how hard, keep: s in which the stick hardly counts, wait: how early the press may come (s), near: so close it counts (m), slow: he slides down it no faster
export const SOFT = 40, KICK = { out: 9.6, up: 12.8, keep: .5, wait: .24, near: .62, slow: -3.2 };
// how he swings. g: how heavy he hangs, push: what the stick adds, top: fastest, haul and least: how fast the line gets shorter and down to what (m), snap: how hard a line that is too long pulls him in, slack: it starts as long as he is away and does not jerk him, keep and up: how much of his rise stays when he lets go and what is added, off: slowest he then flies, far: how far beyond its line a ring can be caught, sink: how much faster he comes down on Dennis after a swing, until he lands
export const LINES = [
  { g: 24, push: 15, top: 15, haul: 2, least: 5.2, snap: 14, keep: .7, up: 8.2, off: 8.5, far: 10, sink: 1 },
  { g: 21, push: 11, top: 12.6, haul: 2.4, least: 5.8, snap: 9, slack: true, keep: .45, up: 6, off: 7.4, far: 9, sink: 2 },
  { g: 18, push: 9, top: 11.6, haul: 2, least: 6, snap: 7, slack: true, keep: .42, up: 5.9, off: 7.1, far: 8, sink: 2.8 },
];
// how he holds on: 'hold' while the button is held, 'twice' until it is pressed again, 'jump' until he jumps, 'auto' takes a ring by himself and jumps off it
// taut: the line has no slack. It starts as long as he is away, down to `short` m, takes itself in when he comes closer, gets longer by at most `pay` m/s, and falling speed turns into swing
export const HANG = { how: 'twice', line: LINES[1], sure: .3, reach: 7.5, taut: true, short: 2.4, pay: 1.5 };
const RING = [[0, 0]]; for (let i = 0; i < 8; i++) RING.push([sin(i * PI / 4) * .2, cos(i * PI / 4) * .2]);
const a = new V3(), b = new V3(), UP = new V3(0, 1, 0), DOWN = new V3(0, -1, 0); export const wrap = d => atan2(sin(d), cos(d)); export const turn = (from, to, k) => from + wrap(to - from) * min(1, k);
export class Hero {
  constructor(ph, emit) { this.ph = ph; this.emit = emit; this.pos = new V3(); this.vel = new V3(); this.hpMax = 50; this.hp = 50; this.put(0, 0, 0, 0); this.lock = false; this.has = { crank: true, dennis: true }; }
  // ground of its own under the middle of him: only there is a fall undone, not on the last inch of an edge
  // astray [x, z, r] of a place, up to 9.5 m high: roots and posts in the water with no way up again. They are not where he is taken back to
  stray(p) { return !!this.astray && p.y < 9.5 && this.astray.some(([x, z, r]) => hypot(p.x - x, p.z - z) < r); }
  under() { const p = this.pos, h = this.ph.ray(new V3(p.x, p.y + 1, p.z), new V3(0, -1, 0), 2, true); return !!h && h.n.y > .8 && abs(h.p.y - p.y) < .6; }
  put(x, y, z, yaw = 0) { this.puts = (this.puts || 0) + 1; this.pull = null; this.calm = 0; this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.yaw = yaw; this.st = 'air'; this.gnd = null; this.co = this.buf = 0; this.jumps = 0; this.tAir = 0; this.tGnd = 0; this.m = null; this.mBuf = 0; this.inv = 0; this.dodge = null; this.crouch = false; this.gliding = false; this.kind = 'fall'; this.rail = null; this.hook = null; this.turn = null; this.board = this.seat = null; this.stun = 0; this.dead = false; this.safe = this.pos.clone(); this.safeYaw = yaw; this.thrown = false; this.wallN = null; this.cling = null; this.edgeT = 0; this.apex = y; this.shootT = 0; this.landT = 9; this.mCount = 0; this.lost = this.chute = null; this.over = false; this.brake = this.tilt = this.snap = this.flip = null; }
  floor(up, down) { let best = null; for (let i = 0; i < 9; i++) { const q = RING[i]; a.set(this.pos.x + q[0], this.pos.y + up, this.pos.z + q[1]); const h = this.ph.ray(a, DOWN, up + down); if (h && h.n.y > .58 && h.d > .001 && (!best || h.p.y > best.p.y + (i ? .015 : 0))) best = h; } return best; }
  // board, seat: what carries him (sim/board.js). While one of them is set it alone moves him
  // wind: how fast the air rises where he is (m/s), set by a place's rules, null in still air
  // I: x, z where to (world, length up to 1), jump/held, crouch/crouchE, melee, throw, aim, face (yaw of the camera)
  step(dt, I) {
    if (this.board || this.seat || this.lost || this.chute || this.turn || this.rail || this.hook || this.cling || this.st === 'ground') this.brake = null;
    if (this.board || this.seat) return (this.board || this.seat).step(dt, this.lock && !this.seat ? { x: 0, z: 0, face: I.face } : I); const p = this.pos, v = this.vel; this.inv = max(0, this.inv - dt); this.shootT = max(0, this.shootT - dt); this.landT += dt; this.edgeT = max(0, this.edgeT - dt); this.stun = max(0, this.stun - dt);
    if (this.lost) return this.onLost(dt); if (this.chute) return this.onChute(dt);
    if (this.dead || this.lock) I = { x: 0, z: 0, face: I.face };
    if (this.turn) return this.onTurn(dt, I); if (this.rail) return this.onRail(dt, I); if (this.hook) return this.onHook(dt, I); if (this.cling) return onCling(this, dt, I);
    const wl = min(1, hypot(I.x, I.z)), onG = this.st === 'ground'; if (I.jump) this.buf = K.buffer; else this.buf = max(0, this.buf - dt); if (I.melee) this.mBuf = .16; else this.mBuf = max(0, this.mBuf - dt);
    if (onG && this.gnd?.mover) { const m = this.gnd.mover; p.addScaledVector(m.at ? m.at(p) : m.vel, dt); if (m.w) this.yaw += m.w * dt; }
    if (onG) { this.swung = false; this.shot = false; this.co = K.coyote; this.jumps = 0; this.tAir = 0; this.tGnd += dt; } else { this.co = max(0, this.co - dt); this.tAir += dt; }
    const strafe = this.shootT > 0 || !!this.pull?.walk; this.strafe = strafe; this.crouch = onG && !!I.crouch && !this.dodge && !this.m;
    // ---- dodge: a roll on the ground, on the spot of the crouch key
    this.dashT = max(0, (this.dashT || 0) - dt); this.dashBuf = I.dodge ? .25 : max(0, (this.dashBuf || 0) - dt); if (this.has.two) { if (this.dashBuf > 0 && onG && !this.dodge && !this.m && !this.dashT) { const d = wl > .2 ? atan2(I.x, I.z) : strafe ? this.yaw + PI : this.yaw; this.dashBuf = 0; this.dodge = { t: 0, d, jet: true }; if (!strafe) this.yaw = d; this.crouch = false; this.inv = max(this.inv, DASH.inv); this.emit('dodge', { rel: wrap(d - this.yaw), jet: true, d }); } }
    else if (I.dodge && onG && !this.dodge && !this.m) { const d = wl > .2 ? atan2(I.x, I.z) : strafe ? this.yaw + PI : this.yaw; this.dodge = { t: 0, d }; this.inv = max(this.inv, K.dodgeT * .8); this.emit('dodge', { rel: wrap(d - this.yaw) }); }
    // with the boots a held crouch at a run is a ball that rolls on for as long as it is held, and can be steered
    this.crT = I.crouch && onG ? (this.crT || 0) + dt : 0; if (this.boots && !this.has.two && this.crT > .03 && !this.dodge && !this.m && !strafe && wl > .5 && hypot(v.x, v.z) > 3.5) { this.dodge = { t: 0, d: atan2(I.x, I.z), ball: true, v: hypot(v.x, v.z) }; this.emit('ball', {}); }
    if (this.dodge?.ball) { const q = this.dodge; q.t += dt; if (wl > .2) q.d = turn(q.d, atan2(I.x, I.z), dt * 6); q.v += (K.ball - q.v) * min(1, dt * 5); const s = hypot(v.x, v.z); q.stuck = q.t > .2 && s < q.v * .3 ? (q.stuck || 0) + dt : 0; v.x = sin(q.d) * q.v; v.z = cos(q.d) * q.v; this.yaw = q.d; if (!I.crouch || !onG || wl < .15 || q.stuck > .12) this.dodge = null; }
    else if (this.dodge?.jet) { const q = this.dodge; q.t += dt; if (wl > .2 && abs(wrap(atan2(I.x, I.z) - q.d)) < 1.6) q.d = turn(q.d, atan2(I.x, I.z), dt * DASH.turn); const u = max(0, (q.t - DASH.hold) / (DASH.t - DASH.hold)), k = DASH.v + (K.run * wl - DASH.v) * min(1, u * u * (3 - 2 * u)); v.x = sin(q.d) * k; v.z = cos(q.d) * k; if (!strafe) this.yaw = q.d; if (q.t > DASH.t || !onG) { this.dodge = null; this.dashT = DASH.rest; } }
    else if (this.dodge) { const q = this.dodge; q.t += dt; const k = K.dodgeH * (q.t < K.dodgeT * .65 ? 1 : .45); v.x = sin(q.d) * k; v.z = cos(q.d) * k; if (q.t > K.dodgeT || !onG) this.dodge = null; }
    // ---- along the ground
    else if (!this.m || this.m.air) {
      const long = this.kind === 'long' && !onG; let sp = this.crouch ? K.crawl : this.gliding ? K.glide : strafe ? K.shoot : K.run; const two = this.has.two && !onG && this.shot; if (long) sp = this.has.two ? TWO.longH : K.longH; else if (two) sp = TWO.run; if (this.stun > 0) sp *= .35;
      const tx = I.x * sp, tz = I.z * sp, dx = tx - v.x, dz = tz - v.z, dl = hypot(dx, dz), against = v.x * I.x + v.z * I.z < 0; let ac = onG ? (wl > .05 ? (against ? K.turnAcc : K.acc) : K.dec) : wl > .05 ? K.airAcc : K.airDec; if (long) ac = wl > .05 ? 10 : 3; else if (two) ac = wl > .05 ? against || hypot(v.x, v.z) <= sp + .1 ? TWO.acc : K.airDec : 5; if (onG || this.hook || this.jumps > 1) this.flung = false; else if (this.flung && !against && hypot(v.x, v.z) > sp) ac = min(ac, K.airDec); /* flung on by a point: pushing on does not slow him */ if (this.stun > 0) ac *= .3; if (this.brake) ac *= this.brake.k; if (this.kicked > 0) ac = 2; const st = min(dl, ac * dt); if (dl > 1e-6) { v.x += dx / dl * st; v.z += dz / dl * st; }
      if (strafe) this.yaw = turn(this.yaw, I.face, dt * 20); else if (wl > .1 && !long) this.yaw = turn(this.yaw, atan2(I.x, I.z), dt * (onG ? 17 : 10));
    } else { v.x *= 1 - min(1, dt * 9); v.z *= 1 - min(1, dt * 9); }
    const soft = this.has.two && !onG && this.tAir > .06 ? this.padded() : null; if (onG || this.jumps > 1) this.kickN = null; this.kicked = onG ? 0 : max(0, (this.kicked || 0) - dt); if (soft) { if (I.jump) { this.wall = this.kicked > 0 ? .5 : KICK.wait; I.jump = false; } if (soft.d < KICK.near) { if (this.wall > 0) this.spring(soft.n); else if (v.y < KICK.slow) v.y = KICK.slow; } } this.wall = max(0, (this.wall || 0) - dt);
    // ---- up: jump, high jump, long jump, second jump
    const sp = hypot(v.x, v.z), fwd = v.x * sin(this.yaw) + v.z * cos(this.yaw);
    if (this.buf > 0 && (onG || this.co > 0) && !(this.m && !this.m.done)) {
      const lift = onG && this.gnd?.mover ? max(0, this.gnd.mover.vel.y) : 0; let kind = 'jump'; const cr = I.crouch || this.dodge;
      if (cr && this.has.dennis && sp > 3.4 && fwd > 2) { kind = 'long'; v.y = this.has.two ? TWO.long : K.longV; const d = wl > .2 ? atan2(I.x, I.z) : this.yaw, k = this.has.two ? TWO.longH : K.longH; this.yaw = d; v.x = sin(d) * k; v.z = cos(d) * k; } else if (cr && this.has.dennis) { kind = 'high'; v.y = this.has.two ? TWO.tall : K.high; }
      else v.y = K.jump;
      v.y += lift; this.leave(kind); this.jumps = kind === 'jump' ? 1 : 2; if (this.dodge?.jet) this.dashT = DASH.rest; this.dodge = null; this.emit('jump', { kind });
    } else if (I.jump && !onG && this.jumps < (this.has.two ? 3 : 2) && this.has.dennis && this.tAir > .06 && !(this.m?.slam)) { v.y = this.has.two ? wl > .2 ? TWO.up : TWO.high : K.dbl; const n = this.jumps = this.has.two ? max(2, this.jumps + 1) : 2; this.shot = !!this.has.two; this.kind = n > 2 ? 'triple' : 'double'; this.buf = 0; this.tAir = .07; if (wl > .2) { const k = max(sp, 5), d = atan2(I.x, I.z); if (this.shot) { /* off a swing he is faster than the push: it turns him, it never slows him */ const s = max(TWO.run * wl, min(TWO.keep, v.x * sin(d) + v.z * cos(d))); v.x = sin(d) * s; v.z = cos(d) * s; this.yaw = d; } else { v.x = v.x * .35 + sin(d) * k * .65; v.z = v.z * .35 + cos(d) * k * .65; } } this.m = null; this.emit('jump', { kind: 'double', n }); }
    if (!onG || this.st === 'air') {
      const up = this.wind ?? null, glide = this.has.dennis && !this.has.two && I.held && (v.y < -.6 || up !== null) && !this.m?.slam && this.tAir > (up === null ? .25 : .1) && !this.dead && this.stun <= 0; if (glide !== this.gliding) { this.gliding = glide; this.emit(glide ? 'glide' : 'fold'); if (glide && this.kind !== 'long') this.kind = 'glide'; }
      if (this.breaks(dt, glide)) { const q = this.brake; q.v = max(q.v - K.down * q.k * dt, -38); v.y += ((q.let ? q.v : -BREAK.soft) - v.y) * min(1, dt * q.r); q.k = min(1, v.y / q.v); }
      else if (this.st === 'air') { let g = v.y > 0 ? K.up : K.down; if (v.y > 0 && !I.held && this.kind === 'jump') g *= 1.9; if (abs(v.y) < 1.3 && I.held) g *= .75; if (this.m?.slam) g = this.m.t < .16 ? 4 : 95; if (glide) { v.y += ((up ?? -K.sink * (this.swung ? HANG.line.sink : 1)) - v.y) * min(1, dt * (up === null ? 11 : 5)); } else v.y -= g * dt; v.y = max(v.y, -38); }
    } else this.gliding = false;
    this.melee(dt, I, wl);
    // ---- go there
    const oy = p.y, was = new V3(p.x, oy + .62, p.z), cut = this.dodge?.jet ? Math.ceil(dt * DASH.v / .2) : 1; { const k = (this.brake?.k ?? 1) / cut; p.x += v.x * dt * k; p.z += v.z * dt * k; } if (this.st !== 'ground') p.y += v.y * dt; this.apex = max(this.apex, p.y);
    // a dash is so fast that one step would carry him through a thin door: he takes it in short pieces
    this.wallN = null; for (let i = 0; i < cut; i++) { if (i) { p.x += v.x * dt / cut; p.z += v.z * dt / cut; } for (const hh of this.crouch ? [.62] : [.62, .98]) { a.set(p.x, p.y + hh, p.z); const ox = a.x, oy2 = a.y, oz = a.z; if (this.ph.push(a, K.r)) { const nx = a.x - ox, nz = a.z - oz, ny = a.y - oy2, l = hypot(nx, nz); if (l > 1e-5) { p.x += nx; p.z += nz; const d = (v.x * nx + v.z * nz) / l; if (d < 0) { v.x -= d * nx / l; v.z -= d * nz / l; } this.wallN = [nx / l, nz / l]; } if (ny < -.02 && v.y > 0 && abs(ny) > l) v.y = 0; } } }
    if (this.st === 'ground') { const h = this.floor(.45, .40); if (!h) { this.st = 'air'; v.y = this.gnd?.mover ? this.gnd.mover.vel.y : 0; this.kind = 'fall'; this.apex = p.y; this.gnd = null; this.tAir = 0; this.jumps = 1; } else { this.gnd = h; const dy = h.p.y - p.y; p.y += abs(dy) < .05 ? dy : dy * min(1, dt * 24); if (h.p.y - p.y > .28) p.y = h.p.y - .28; if (!h.mover && !(h.tag > 6 && h.tag < 10) && h.n.y > .9 && this.tGnd > .25 && p.distanceToSquared(this.safe) > .09 && !this.stray(p) && this.under()) { this.safe.copy(p); this.safeYaw = this.yaw; } } }
    else if (v.y <= 0) { const h = this.floor(.34 + max(0, oy - p.y), .02); if (h && h.p.y >= p.y - .02 && h.p.y <= oy + .36) this.land(h); else if (!this.brake?.on) ledge(this, I, wl); } else if (v.y < 3.5 && this.tAir > .12) ledge(this, I, wl);
    this.whole(was);
  }
  // walls and roofs are thin skins, and being pushed out of one may push him through another: the middle of his body never passes anything that is built. was: where it was before this step
  // Only into it: out of it he may always go, or whoever a lift has carried into a floor would hang in there for good
  whole(was) {
    const p = this.pos, v = this.vel, to = b.set(p.x, p.y + .62, p.z).sub(was), l = to.length(); if (l < 1e-4) return; const h = this.ph.ray(was, to.divideScalar(l), l, true); if (!h || h.back) return; this.cling = null;
    // from above: he stands on it. From below or from the side: he stays on this side of it
    if (h.n.y > .6 && !this.hook) { p.copy(h.p); if (this.st === 'ground') this.gnd = h; else this.land(h); return; }
    // and only slides along it, or he would hang in the air at a wall
    const n = h.n, go = new V3(p.x, p.y + .62, p.z).sub(was), into = go.dot(n); if (into < 0) go.addScaledVector(n, -into * 1.02); const far = go.length(), free = far > 1e-4 && !this.ph.ray(was, go.clone().divideScalar(far), far + .02, true);
    p.set(was.x, was.y - .62, was.z); if (free) p.add(go); const k = v.dot(h.n); if (k < 0) v.addScaledVector(h.n, -k);
  }
  // does Dennis break this fall now? brake: { on: he pulls (before that his motor only runs up), t: s since then, v: how fast he would be falling without it, k: how much slower than that he is, y: the ground }.
  // Slower along the same way: he comes down exactly where he would have come down anyway, so it is no glide and leads nowhere new. Not over water or nothing, not when the player glides, jumps or slams
  breaks(dt, glide) {
    const p = this.pos, v = this.vel, q = this.brake; if (this.st !== 'air' || glide || !this.has.dennis || this.has.two || this.tilt || this.dead || this.m?.slam || (this.wind ?? null) !== null || v.y > (q?.on ? -.5 : -12)) { this.brake = null; return false; }
    // where he is heading; past a wall, or beside an edge he will just catch, what is under him
    const w = q?.on ? q.v : v.y, far = 14, l = far / -w, low = this.lowY ?? -1e9, ok = h => h && h.n.y > .58 && h.p.y >= low; const L = hypot(v.x * l, far, v.z * l), way = new V3(v.x * l, -far, v.z * l).normalize(); let h = null;
    for (const [x, z] of RING) { const g = this.ph.ray(a.set(p.x + x, p.y + .4, p.z + z), way, L); if (ok(g) && (!h || g.p.y > h.p.y)) h = g; } if (!h || q?.on) { const g = this.floor(.4, h ? 1.6 : far); if (ok(g) && (!h || g.p.y > h.p.y)) h = g; }
    if (!h && !q) return false; if (h) { if (q) { q.gone = 0; q.y = h.p.y; } } else if ((q.gone += dt) > .1 && !q.on || q.let && q.k > .95) { this.brake = null; return false; } const d = p.y - (h ? h.p.y : q.y);
    const at = min(38, Math.sqrt(w * w + 2 * K.down * max(0, d))), pull = (at - BREAK.soft) / BREAK.pull + BREAK.over;
    // it was only an edge and he has missed it: Dennis lets go, and he is soon as fast as he would have been. He takes hold again further down
    if (q?.on) { if ((q.t += dt) > BREAK.most && !q.let) { this.brake = null; return false; } q.miss = d > pull + (q.let ? 0 : 1) ? q.miss + dt : 0; q.let = q.gone > .1 || q.miss > (q.let ? 0 : .08); if (q.let) q.t = 0; q.r = q.let ? BREAK.pull : max(BREAK.pull, (-v.y - BREAK.soft) / max(.12, d * .5)); return true; }
    if (at < BREAK.least || d > pull - w * BREAK.spin) { this.brake = null; return false; }
    if (!q) { this.brake = { on: false, t: 0, v: w, k: 1, y: h.p.y, gone: 0, miss: 0, r: BREAK.pull }; this.emit('spin', {}); return false; }
    q.t += dt; if (d > pull) return false; q.on = true; q.t = 0; q.v = w; this.emit('catch', { v: -w }); return true;
  }
  // the padded wall he is at, or flies at and reaches in a moment
  padded() { const v = this.vel; let best = null; a.set(this.pos.x, this.pos.y + .62, this.pos.z); for (let i = 0; i < 4; i++) { const x = [1, -1, 0, 0][i], z = [0, 0, 1, -1][i], to = v.x * x + v.z * z, h = this.ph.ray(a, new V3(x, 0, z), max(KICK.near, this.kicked > 0 && to > 0 ? 5 : to * KICK.wait)); if (h && h.tag === SOFT && abs(h.n.y) < .3 && !(this.kickN && this.kickN.x * h.n.x + this.kickN.z * h.n.z > .5) && (!best || h.d < best.d)) best = { d: h.d, n: h.n.clone() }; } return best; }
  spring(n) { const v = this.vel, l = hypot(n.x, n.z) || 1, x = n.x / l, z = n.z / l; v.x = x * KICK.out; v.z = z * KICK.out; v.y = KICK.up; this.wall = 0; this.kicked = KICK.keep; this.kickN = { x, z }; this.leave('double'); this.jumps = 1; this.shot = false; this.tAir = .07; this.yaw = atan2(x, z); this.m = null; this.emit('wallkick', {}); }
  leave(kind) { this.st = 'air'; this.kind = kind; this.co = this.buf = 0; this.gnd = null; this.tAir = 0; this.apex = this.pos.y; this.gliding = false; }
  land(h) { const v = this.vel, fall = this.apex - h.p.y, slam = this.m?.slam, vy = v.y; this.pos.y = h.p.y; v.y = 0; this.st = 'ground'; this.gnd = h; this.tGnd = 0; this.co = K.coyote; this.landT = 0; this.landV = min(1, -vy / 22); this.gliding = false; if (this.brake?.on) { const k = max(BREAK.keep, this.brake.k); v.x *= k; v.z *= k; } this.brake = null; if (slam) { this.m.t = 0; this.m.slam = false; this.m.landed = true; this.m.len = .34; v.x = v.z = 0; this.emit('slam', { p: this.pos.clone() }); } this.emit('land', { fall, v: this.landV, tag: h.tag, slam, kind: this.kind }); this.kind = 'run'; }
  // ---- the crank: three hits, a slam from the air, and a throw that comes back
  melee(dt, I, wl) {
    if (!this.has.crank) return; const v = this.vel, onG = this.st === 'ground'; let m = this.m;
    if (I.throw && !this.thrown && !m) { this.thrown = true; this.m = { throw: true, t: 0, len: .3, air: !onG }; if (I.face !== undefined) this.yaw = I.face; this.emit('throw', {}); return; }
    if (m) {
      const ot = m.t; m.t += dt; if (m.slam) return; if (m.landed || m.throw) { if (m.t > m.len) this.m = null; return; } const q = m.q; if (q.dash) this.dash(m, q); for (const at of [q.hit, q.hit2]) if (ot < at && m.t >= at) this.emit('swing', { q, second: at !== q.hit }); if (!q.dash && m.t < q.hit + .06) { const s = this.edgy() ? 0 : q.step * m.k; v.x = sin(this.yaw) * s; v.z = cos(this.yaw) * s; } m.done = m.t > q.next;
      if (this.mBuf > 0 && m.t > q.next && !q.last) { this.swing(m.n + 1, I, wl); return; } if (m.t > q.t) { this.m = null; this.row = q.last ? 0 : m.n + 1; this.rowT = .22; } return;
    }
    // a little late with the next press: the row goes on all the same
    if ((this.rowT = max(0, (this.rowT || 0) - dt)) <= 0) this.row = 0;
    if (this.thrown && (I.throw || I.melee)) this.emit('recall', {});
    if (this.mBuf > 0 && !this.thrown && !this.dodge) { if (!onG && this.tAir > .1) { this.mBuf = 0; this.m = { slam: true, t: 0, air: false }; v.y = max(v.y * .3, 3.4); v.x *= .5; v.z *= .5; this.gliding = false; this.emit('windup', {}); } else if (onG) this.swing(blow(this.row, this.wlvl) ? this.row : 0, I, wl); }
  }
  // nothing to stand on just ahead: no blow takes him there
  edgy() { return !this.ph.ray(a.set(this.pos.x + sin(this.yaw) * .9, this.pos.y + .6, this.pos.z + cos(this.yaw) * .9), DOWN, 1.5, true); }
  // the lunge: straight ahead, never over an edge
  dash(m, q) { const v = this.vel, on = m.t > .09 && m.t < q.hit, sx = sin(this.yaw), sz = cos(this.yaw); let k = on ? q.dash * m.k : 0; if (on && this.edgy()) k = 0; if (on || m.t < q.hit + .06) { v.x = sx * k; v.z = sz * k; } m.dash = k > 1; }
  swing(n, I, wl) { this.mBuf = 0; this.row = 0; const q = blow(n, this.wlvl) || blow(0, this.wlvl); if (wl > .2) this.yaw = atan2(I.x, I.z); let k = wl > .2 || n ? 1 : .55; const t = this.near?.(this.pos, this.yaw); if (t) { this.yaw = atan2(t.x - this.pos.x, t.z - this.pos.z); k = min(1.6, max(0, (hypot(t.x - this.pos.x, t.z - this.pos.z) - .9) / ((q.step || 7) * .16))); } if (q.dash) k = t ? 1 : .42; this.m = { n, q, t: 0, k }; this.emit('whoosh', { n }); }
  // ---- rails: a curve to slide along. Jump clears what lies on it and comes down on it again; jump with the stick to the side or back, or a second jump on the way up, takes him off it wherever he is. Left and right change to the next one
  // does he want off now? nx, nz: which way the rail goes. 'side': where the stick points, 'on': straight ahead
  offRail(q, nx, nz, I) { if (!I.jump || this.lock) return null; const l = hypot(I.x, I.z); if (l > .4 && (I.x * nx + I.z * nz) / l < OFF.along) return 'side'; return q.y > OFF.again && (q.vy > 0 || q.y > OFF.low) ? 'on' : null; }
  // off it with the pace he has. He can still jump once more and glide
  leap(q, nx, nz, I, how) {
    const l = hypot(I.x, I.z), side = how === 'side', x = side ? nx * OFF.keep + I.x / l : nx, z = side ? nz * OFF.keep + I.z / l : nz, m = hypot(x, z) || 1, v = q.v * (side && (I.x * nx + I.z * nz) / l < -.5 ? OFF.back : 1);
    this.rail = null; this.leave('jump'); this.jumps = 1; this.vel.set(x / m * v, OFF.up, z / m * v); this.yaw = atan2(x, z); this.offFor = side ? OFF.side : OFF.on; this.emit('jump', { kind: 'jump' });
  }
  // w: 1 the way the line runs, -1 back (both.js)
  ride(r, s, w = 1) { this.cling = null; this.rail = { r, s, w, v: max(9, hypot(this.vel.x, this.vel.z)), y: 0, vy: 0, side: 0, lean: 0, off: null }; this.st = 'rail'; this.m = null; this.dodge = null; this.gliding = false; this.emit('rail', {}); }
  onRail(dt, I) {
    if (this.rail.r.ride) return this.rail.r.ride.step(this, this.rail, dt, I);
    const q = this.rail; q.v += (15.5 - q.v) * min(1, dt * .8); q.s += q.w * q.v * dt; const n0 = q.r.dir(q.s, b).multiplyScalar(q.w), nl = hypot(n0.x, n0.z) || 1, off = this.offRail(q, n0.x / nl, n0.z / nl, I); if (off) { const d = I.x * n0.z - I.z * n0.x, o = off === 'side' && !q.hop && abs(d) > .5 ? q.r.beside?.(q.s, sign(d), this.pos, q.w) : null; if (!o || (o.w > 0 ? o.s > o.r.len - 8 : o.s < 8)) return this.leap(q, n0.x / nl, n0.z / nl, I, off); q.gone = true; q.hop = { t: 0, from: this.pos.clone() }; q.r = o.r; q.s = o.s; q.w = o.w; q.y = q.vy = q.wait = 0; this.emit('jump', { kind: 'rail' }); I.jump = false; }
    if (I.jump) this.buf = .16; else this.buf = max(0, this.buf - dt); if (q.y <= 0 && this.buf > 0) { q.vy = 8.6; q.y = .01; this.buf = 0; this.emit('jump', { kind: 'rail' }); } if (q.y > 0) { q.vy -= 26 * dt; q.y = max(0, q.y + q.vy * dt); if (q.y === 0) this.emit('clack', {}); }
    const c = q.r.at(q.s, a), n = q.r.dir(q.s, b).multiplyScalar(q.w); this.yaw = atan2(n.x, n.z); const side = I.x * n.z - I.z * n.x; q.lean += (side * -.5 - q.lean) * min(1, dt * 6); this.side = side;
    if (q.hop) { q.hop.t += dt / .42; const k = min(1, q.hop.t); this.pos.copy(q.hop.from).lerp(c, k); this.pos.y += sin(k * PI) * 1.2; if (k >= 1) { q.hop = null; this.emit('clack', {}); } } else { this.pos.set(c.x, c.y + .05 + q.y, c.z); if (abs(side) < .35) q.gone = false; if (abs(side) > .6 && q.y <= 0 && !q.gone) { const o = q.r.beside?.(q.s, sign(side), this.pos, q.w); if (o && (q.wait = (q.wait || 0) + dt) > .03) { q.gone = true; q.hop = { t: 0, from: this.pos.clone() }; q.r = o.r; q.s = o.s; q.w = o.w; q.wait = 0; this.emit('jump', { kind: 'rail' }); } } else q.wait = 0; }
    this.vel.set(n.x * q.v, 0, n.z * q.v); if (q.w > 0 ? q.s >= q.r.len - .3 : q.s <= .3) { const back = q.w < 0, k = back ? BACK.out / (hypot(n.x, n.z) || 1) : 8.5; this.rail = null; this.leave('jump'); this.jumps = 1; this.vel.set(n.x * k, back ? BACK.up : 7.5, n.z * k); this.emit('jump', { kind: 'jump' }); }
  }
  // ---- the hook: he throws the crank's end over a ring and swings. A point that reels (h.reel) does not let him swing, it pulls him in
  grapple(h) { this.cling = null; this.hook = { h, L: max(3.2, min(HANG.line.slack ? 99 : h.len, this.pos.distanceTo(h.p) * .95)), t: 0 }; if (HANG.taut && !h.reel) { this.hook.L = max(HANG.short, hypot(this.pos.x - h.p.x, this.pos.y + 1.1 - h.p.y, this.pos.z - h.p.z)); this.hook.fresh = true; } this.gnd = null; this.crouch = false; if (h.reel) this.hook.reel = { s: 0, stuck: 0 }; this.st = 'hook'; this.m = null; this.gliding = false; this.dodge = null; this.vel.y = max(this.vel.y, -4); this.jumps = 1; if (h.mast) grab(this); this.emit('hook', {}); }
  onHook(dt, I) {
    if (this.hook.reel) return this.onReel(dt, I); if (this.hook.mast) return onMast(this, dt, I); const q = this.hook, p = this.pos, v = this.vel, c = q.h.p, S = HANG.line; q.t += dt; a.set(p.x, p.y + 1.1, p.z); const wl = hypot(I.x, I.z); v.y -= S.g * dt; if (wl > .1) { v.x += I.x * S.push * dt; v.z += I.z * S.push * dt; this.yaw = turn(this.yaw, atan2(I.x, I.z), dt * 5); } else this.yaw = turn(this.yaw, atan2(v.x, v.z), hypot(v.x, v.z) > 3 ? dt * 5 : 0); { const d = (min(q.h.len, S.least) - q.L) * min(1, dt * S.haul); q.L += HANG.taut ? min(d, HANG.pay * min(1, q.t * 2) * dt) : d; }
    a.addScaledVector(v, dt); b.copy(a).sub(c); const l = b.length(); if (HANG.taut && l < q.L) { q.L = max(min(q.L, HANG.short), l); if (l < q.L - .05) q.fresh = true; } if (l > q.L) { b.divideScalar(l); const o = v.dot(b) - (q.h.v ? q.h.v.dot(b) : 0); if (o > 0) v.addScaledVector(b, -o); if (q.fresh) { q.fresh = false; const w = wl > .1 ? new V3(I.x / wl, 0, I.z / wl) : new V3(v.x, 0, v.z); w.addScaledVector(b, -w.dot(b)); if (o > 0 && w.lengthSq() > .01) v.addScaledVector(w.normalize(), o * .8); } a.copy(c).addScaledVector(b, l + (q.L - l) * min(1, dt * S.snap)); } const s = v.length(), most = q.shot ? TWO.most * S.top / 15 : S.top; if (s > most) v.multiplyScalar(most / s); this.ph.push(a, .4); const was = new V3(p.x, p.y + .62, p.z); p.set(a.x, a.y - 1.1, a.z); this.whole(was);
    // he hangs on for as long as the button is held. After a pause no finger is on it: then he waits for the next press
    if (q.wait && I.grip) q.wait = false;
    // Dennis 2 pushes him on the line too: the first jump makes the swing bigger, along the stick or the way he swings, and only the next one lets go
    if (this.has.two && I.jump && !q.shot && q.t > .1) { q.shot = true; I.jump = false; const x = wl > .2 ? I.x / wl : v.x, z = wl > .2 ? I.z / wl : v.z, l = hypot(x, z) || 1; v.x += x / l * TWO.line * S.top / 15; v.z += z / l * TWO.line * S.top / 15; this.emit('jump', { kind: 'long', line: true }); }
    if (q.t > .15 && (I.jump || q.off || HANG.how === 'hold' && !I.grip && !q.wait)) { this.hook = null; this.leave('double'); this.swung = true; this.jumps = 1; v.y = max(v.y * S.keep, 0) + S.up; if (wl > .3 && v.x * I.x + v.z * I.z < 4 * wl) { v.x = I.x / wl * 7.5; v.z = I.z / wl * 7.5; } const h = hypot(v.x, v.z), k = max(h, S.off); if (h > .5) { v.x *= k / h; v.z *= k / h; } this.emit('jump', { kind: 'double' }); this.emit('unhook', {}); } const f = this.floor(.2, .05); if (f && q.t > .3) { this.hook = null; this.st = 'air'; }
  }
  // ---- reeled in: the beam takes hold, he flies straight at the point, faster and faster, and past it with a jump's worth of swing left. One press is enough, the button need not be held; a jump lets go early
  onReel(dt, I) {
    const q = this.hook, r = q.reel, p = this.pos, v = this.vel, c = q.h.p, d = r.d ??= new V3(); q.t += dt; d.set(c.x - p.x, c.y - p.y - REEL.arm, c.z - p.z); const l = d.length() || 1e-3; d.divideScalar(l); if (hypot(d.x, d.z) > .15) this.yaw = turn(this.yaw, atan2(d.x, d.z), dt * 14);
    if (q.t < REEL.cast) { v.multiplyScalar(1 - min(1, dt * 9)); if (v.y < 0) v.y *= 1 - min(1, dt * 12); }
    else { if (!r.on) { r.on = true; this.emit('reel', { h: q.h, l }); } r.s = min(REEL.top, max(r.s, 5) + REEL.acc * dt); v.copy(d).multiplyScalar(min(r.s, l / dt)); }
    const was = new V3(p.x, p.y + .62, p.z), x0 = p.x, y0 = p.y, z0 = p.z; p.addScaledVector(v, dt); for (const [h, R] of [[1.0, .30], [.38, .30]]) { a.set(p.x, p.y + h, p.z); if (this.ph.push(a, R)) p.set(a.x, a.y - h, a.z); } this.whole(was);
    // he has to come nearer. Where something is in the way he lets go instead of hanging there
    if (r.on) r.stuck = (x0 - p.x) * d.x + (y0 - p.y) * d.y + (z0 - p.z) * d.z > -.25 * r.s * dt ? r.stuck + dt : 0; if (!this.hook) return;
    if (r.on && (l < REEL.near + r.s * dt || r.stuck > .12)) return this.fling(I, r.stuck <= .12); if (q.t > .12 && I.jump || q.t > REEL.max) return this.fling(I, false);
  }
  // off the point. The place says where to (h.way) and how hard, the stick turns that a little. arrived: false when he let go on the way
  fling(I, arrived) {
    const h = this.hook.h, v = this.vel, d = this.hook.reel.d, wl = hypot(I.x, I.z); let w = atan2(d.x, d.z), s = min(REEL.out, hypot(v.x, v.z)); if (arrived) { if (h.way) w = atan2(h.way[0], h.way[1]); else if (hypot(d.x, d.z) < .2) w = this.yaw; s = h.out ?? REEL.out; } if (wl > .3) { const b = h.bend ?? REEL.bend; w += max(-b, min(b, wrap(atan2(I.x, I.z) - w))); }
    this.hook = null; this.leave('double'); this.jumps = 1; this.buf = 0; this.yaw = w; this.flung = arrived; v.set(sin(w) * s, arrived ? h.up ?? REEL.up : K.dbl, cos(w) * s); this.emit(arrived ? 'reeled' : 'jump', { h, kind: 'double' }); this.emit('unhook', { reel: true });
  }
  // ---- the bolt: his wrench locks into one of its six sides and he runs round it, the bolt on his left. Any push turns it. He stays on it for as long as the button is held, also when it is done
  crank(o) { const p = this.pos, a0 = atan2(p.x - o.p.x, p.z - o.p.z), s = PI / 3; this.turn = { o, t: 0, v: 0, a: o.rot + Math.round((a0 + BOLT.back - o.rot) / s) * s, from: p.clone(), yaw: this.yaw, face: atan2(o.p.x - p.x, o.p.z - p.z) }; this.m = this.dodge = null; this.gliding = false; this.crouch = false; this.vel.set(0, 0, 0); this.mBuf = this.buf = 0; this.emit('turn', { o }); }
  onTurn(dt, I) {
    const q = this.turn, o = q.o, p = this.pos, v = this.vel, was = q.t; q.t += dt; this.st = 'ground'; this.kind = 'run'; this.tGnd += dt; this.jumps = 0; this.strafe = false; const k = min(1, max(0, q.t - BOLT.at) / BOLT.go), e = k * k * (3 - 2 * k), on = q.t > BOLT.lock; if (on && was <= BOLT.lock) this.emit('locked', { o });
    if (o.k >= 1) q.v = 0; const w = on && o.k < 1 && hypot(I.x, I.z) > .3 ? BOLT.speed * min(1, hypot(I.x, I.z) * 1.2) : 0; q.v += (w - q.v) * min(1, dt * (w > q.v ? 3.2 : 9)); if (q.v < .02 && !w) q.v = 0; const d = min(q.v * dt, (1 - o.k) * o.turns * 2 * PI); q.a += d; o.rot += d; if (o.k < 1 && (o.k = min(1, o.k + d / (o.turns * 2 * PI))) > .99999) { o.k = 1; this.emit('turned', { o }); }
    // where he stands: a little behind the bar, so that he pushes it in front of him. a: the side the bar points to
    const x = o.p.x + sin(q.a) * BOLT.r - cos(q.a) * BOLT.arm, z = o.p.z + cos(q.a) * BOLT.r + sin(q.a) * BOLT.arm, yaw = atan2(cos(q.a), -sin(q.a)); if (!k) { v.set(0, 0, 0); this.yaw = q.yaw + wrap(q.face - q.yaw) * min(1, q.t / .15); } else if (k < 1) { p.x = q.from.x + (x - q.from.x) * e; p.z = q.from.z + (z - q.from.z) * e; this.yaw = q.face + wrap(yaw - q.face) * e; const s = 1 / BOLT.go * 1.5 * (1 - abs(2 * k - 1)); v.set((x - q.from.x) * s, 0, (z - q.from.z) * s); } else { p.x = x; p.z = z; this.yaw = yaw; v.set(sin(yaw) * q.v * BOLT.r, 0, cos(yaw) * q.v * BOLT.r); }
    if (this.gnd?.mover) p.y += this.gnd.mover.vel.y * dt; const f = this.floor(.5, .6); if (f) { this.gnd = f; p.y += (f.p.y - p.y) * min(1, dt * 20); }
    if (q.wait && I.grip) q.wait = false; if (I.jump || I.dodge || on && !I.grip && !q.wait) { this.turn = null; this.emit('unlock', { o }); if (I.jump) { const s = o.lift ? .3 : 4; v.set(sin(q.a) * s, K.jump, cos(q.a) * s); this.leave('jump'); this.jumps = 1; this.emit('jump', { kind: 'jump' }); } else { const s = o.lift ? 0 : 2; v.set(sin(q.a) * s, 0, cos(q.a) * s); }; }
  }
  // ---- lost: he only drops, through nothing, until he is out of sight. end: the height of what is down there (null: nothing), deep: how far he goes into it, stay: he never fell, the ground is only out of bounds
  onLost(dt) { const q = this.lost, p = this.pos, v = this.vel; q.t += dt; this.tAir += dt; if (q.stay || q.hid) { v.set(0, 0, 0); return; } v.y = max(v.y - K.down * dt, -FALL.max); v.x *= 1 - min(1, dt * 1.2); v.z *= 1 - min(1, dt * 1.2); p.addScaledVector(v, dt); if (q.end !== null && p.y <= q.end - q.deep) { q.hid = true; p.y = q.end - q.deep; } else if (q.end === null || p.y > q.end - .3) q.at.set(p.x, p.y + .6, p.z); }
  // ---- and back: under Dennis's parachute, or with a hop where the ceiling is too low for it (h is small then)
  onChute(dt) { const q = this.chute, p = this.pos, k = min(1, (q.t += dt) / q.sec); this.tAir += dt; p.y = q.y + q.h * (q.bare ? 1 - k * k : (1 - k) * (1 + .25 * k)); this.vel.set(0, q.bare ? -2 * q.h * k / q.sec : -q.h / q.sec, 0); if (k < 1) return; p.y = q.y + .02; const f = this.floor(.4, .5); this.chute = null; if (f) this.land(f); this.landV = q.bare ? .3 : .42; this.emit('touch', { bare: q.bare }); }
  hurt(n, from, k = 1) { if (this.inv > 0 || this.dead || this.lock) return false; this.hp = max(0, this.hp - n); this.inv = 1.1; if (from && !this.rail && !this.hook && !(this.steady && k < 2)) { const dx = this.pos.x - from.x, dz = this.pos.z - from.z, l = hypot(dx, dz) || 1; this.vel.x = dx / l * 6 * k; this.vel.z = dz / l * 6 * k; if (k > 1.4) { this.vel.y = 6.5; if (this.st === 'ground') this.leave('fall'); this.jumps = 1; } this.stun = .22 * k; } if (!this.steady || this.hp <= 0) this.m = null; if (this.cling) this.edgeT = EDGE.again; this.cling = null; this.turn = null; if (this.hp <= 0) { this.dead = true; this.rail = this.hook = this.board = this.seat = null; if (this.st === 'rail' || this.st === 'hook') this.st = 'air'; this.emit('dead', {}); } else this.emit('hurt', { n }); return true; }
}
