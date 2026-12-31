// Hob on the board. He really steers: the board turns, bites with its edge and flies when the ground falls away faster than he does. Nothing is drawn here.
// yaw is the way he GOES and nothing else ever turns it round. How the board lies over that way is its own number, tail (and spin while he is in the air): 0 is forward, half a turn is backward. He may ride on either way round (sw: backward)
import * as THREE from 'three'; import { caught, slide, GR } from './grind.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, sign, round } = Math, a = new V3(), AHEAD = new V3(), DOWN = new V3(0, -1, 0), clamp = (x, l, h) => min(h, max(l, x)), wrap = d => atan2(sin(d), cos(d)), ease = (x, to, k, dt) => x + (to - x) * (1 - Math.exp(-k * dt));
// boost: what Dennis' motor adds, and top: the most with it (much less than on the hoverboard), carve: how much tighter duck turns, whip: the push out of a long carve, clean: how far off straight (radians) a landing may be to be a good one, lose: how much of his speed a landing right across costs at once, scrape: what it takes while the board lies across, hold: how many seconds he slides on like that when it is right across, heavy: how he brings it round then (how strongly he is drawn to the front, how much it is held back), help: how far off straight he sees it coming and gets it right by himself
// go: speed on the flat, hill: what a slope adds, tuck and brake: what leaning adds or takes, turn: how fast he comes round (rad/s) at low and at high speed, g: gravity, pop: how high a jump goes, short press and long
export const B = { go: 10.5, hill: 37, tuck: 4.5, brake: 9, least: 6, most: 33, turn: [2.3, 1.35], g: 21, pop: [5.6, 9.4], load: .55, dbl: 8.2, spin: 9.2, grab: 1.3, bite: 5.5, boost: 7, top: 37, carve: 1.75, whip: 2.6, clean: .5, lose: .16, scrape: .15, hold: .95, heavy: [3.55, .70], help: .75 };
export class Board {
  // L: the run he is on (Slide in places/snow_rules.js)
  constructor(H, L, s, v) { const d = L.dir(s, a); this.H = H; this.L = L; this.s = s; this.v = v; this.yaw = abs(wrap(H.yaw - atan2(d.x, d.z))) < 1 ? H.yaw : atan2(d.x, d.z); this.t = 0; this.e = 0; this.f = 0; this.tail = 0; this.load = 0; this.spin = this.flip = this.vs = 0; this.up = H.st === 'air'; this.y = H.pos.y; this.vy = H.vel.y; this.slope = -d.y; this.bank = 0; this.airT = 0; this.wob = 0; this.wobV = 0; this.gate = 0; this.steer = 0; this.n = L.near(H.pos, s); this.want = 0; this.snow = true; this.sw = false; this.duck = this.boost = false; this.cut = this.cutT = 0; this.skew = 0; this.late = false; this.lateT = this.tailV = this.hold = 0; this.on = null; this.r = null; H.st = this.up ? 'air' : 'ground'; H.m = H.dodge = null; H.gliding = H.crouch = false; }
  floor(x, z, up = 1.1, down = 1.6) { const p = this.H.pos, h = this.H.ph.ray(a.set(x, p.y + up, z), DOWN, up + down, true); return h && h.n.y > .5 ? h.p.y : null; }
  step(dt, I) {
    const H = this.H, p = H.pos, L = this.L, x00 = p.x, z00 = p.z; this.t += dt; H.inv = max(0, H.inv - dt); H.landT += dt; H.shootT = 0;
    // ---- what he asks for, seen from the camera
    const cy = cos(I.face ?? this.yaw), sy = sin(I.face ?? this.yaw), x0 = -I.x * cy + I.z * sy, f0 = I.x * sy + I.z * cy, e = H.stun > 0 ? 0 : clamp(x0 * 1.42, -1, 1); this.steer = e; H.stun = max(0, H.stun - dt); this.e = ease(this.e, e, abs(e) > abs(this.e) ? B.bite : 7.5, dt); this.f = ease(this.f, abs(f0) > .3 ? f0 : 0, 5, dt);
    const n = this.n = L.near(p, this.s), D = L.dir(this.s = n.s), way = atan2(D.x, D.z), w = L.wideAt(n.s); let rel = wrap(this.yaw - way);
    const sn = sin(this.yaw), cs = cos(this.yaw), k = clamp((this.v - 8) / 16, 0, 1), left = max(0, L.len - n.s);
    // a narrow slide (none that says how wide it is) leads him: the less he steers, the more it keeps him to its middle and round its bends, in the air too
    if (!L.wide && !this.on) rel += clamp((clamp(-n.side * .13, -.5, .5) - rel) * 4, -2.4, 2.4) * (1 - abs(e)) * dt;
    if (this.on) this.rail(dt, I); else if (!this.up) {
      // ---- the snow under him: behind, below, and to both sides
      const y0 = this.floor(p.x, p.z), yb = this.floor(p.x - sn * .8, p.z - cs * .8), yf = this.floor(p.x + sn * .8, p.z + cs * .8), yl = this.floor(p.x + cs * .5, p.z - sn * .5), yr = this.floor(p.x - cs * .5, p.z + sn * .5);
      if (y0 === null || y0 < p.y - .9) this.leave(0); else {
        let sl = yf !== null && abs(yf - y0) < 1 && yb !== null ? (yf - yb) / 1.6 : yb !== null ? (y0 - yb) / .8 : this.slope; sl = clamp(sl, -1.2, 1.1); const bk = yl !== null && yr !== null ? clamp(yl - yr, -1.3, 1.3) : 0;
        this.slope = ease(this.slope, sl, 16, dt); this.bank = ease(this.bank, bk, 12, dt);
        // ---- turning: the edge, the pull of the hill, and nobody turns round to go up. Down on the edge (duck) he carves: far tighter, and it costs him nothing. Out of a long one comes a push
        const cut = this.duck && abs(this.e) > .2 && !H.stun ? abs(this.e) : 0, c = this.cut = ease(this.cut, cut, 9, dt); if (cut > .3 && sign(this.e) === (this.cs || sign(this.e))) { this.cs = sign(this.e); this.cutT += dt; } else { if (this.cutT > .5) { this.v = min(this.boost ? B.top : B.most, this.v + B.whip * min(1, this.cutT)); H.emit('whip', { k: min(1, this.cutT) }); } this.cutT = 0; this.cs = 0; }
        const low = this.duck && !cut ? 1 : 0, f = max(this.f, low), wide = 1.45 + c * .1, over = max(0, abs(n.side) - w * 1.0) * sign(n.side), W = -this.e * (B.turn[0] + (B.turn[1] - B.turn[0]) * k) * (1 + (B.carve - 1) * c) - this.bank * .95 * (1 - abs(this.e) * .5) - clamp(over * .16, -1.6, 1.6); rel = clamp(rel + W * dt, -wide, wide); if (abs(rel) > .8) rel -= (rel - sign(rel) * .8) * min(1, dt * (abs(e) > .2 ? 1.2 : 2.6)); else if (abs(e) < .1) rel *= 1 - min(1, dt * .45); this.yaw = way + rel;
        const to = clamp(B.go - this.slope * B.hill + (f > 0 ? f * B.tuck : f * B.brake) + (this.boost ? B.boost : 0) - abs(this.e) * 3 * (1 - c) - min(6, abs(over) * 1.6), B.least, this.boost ? B.top : B.most) * clamp(left / 34, .2, 1); this.v += (to - this.v) * min(1, dt * (to > this.v ? this.boost ? 1.7 : .85 : left < 34 ? 1.5 : f < -.2 ? 1.3 : .5));
        // the board lies across the way: it scrapes until he has it round again
        const x = abs(sin(this.skew)); if (x > .3) this.v = max(B.least, this.v - x * ((this.late ? 6 : 9) + (this.late ? this.v * B.scrape : 0)) * dt);
        // ---- down in the knees, and up
        if (I.jump) this.want = .14; else this.want = max(0, this.want - dt); if ((this.want > 0 || this.load > 0) && I.held) { this.load = min(1, this.load + dt / B.load); this.want = 0; } else if (this.load > 0 || this.want > 0) { const q = B.pop[0] + (B.pop[1] - B.pop[0]) * this.load; this.want = 0; this.leave(q); }
        if (!this.up) {
          p.x += sn * this.v * dt; p.z += cs * this.v * dt; const g = this.floor(p.x, p.z), gv = this.v * this.slope, free = p.y + this.vy * dt - B.g * dt * dt;
          if (g === null || g < free - .10 && this.vy > gv - 40 && g < p.y - .14) this.leave(0); else { const dy = g - p.y; this.vy = ease(this.vy, gv, 18, dt); p.y += abs(dy) > .5 ? dy : (gv * dt) + (dy - gv * dt) * min(1, dt * 26); if (p.y < g - .05) p.y = g - .05; H.gnd = { p: a.clone().set(p.x, g, p.z), n: new V3(0, 1, 0), tag: 3, mover: null }; }
        }
      }
    } else {
      // ---- in the air: left and right turn him round himself, a second press is one more push and a somersault
      this.airT += dt; if (I.jump && !this.second && this.airT > .10 && H.has.dennis) { this.second = true; this.vy = max(this.vy * .3, 0) + B.dbl; this.rolled = .001; H.emit('jump', { kind: 'double' }); } this.load = max(0, this.load - dt * 5);
      if (this.rolled) { this.rolled = min(1, this.rolled + dt / .72); const q = this.rolled; this.flip = -(q * q * (3 - 2 * q)) * 2 * PI; }
      // it must also come round in time: close over the snow the body finishes the turn by itself
      const under = this.vy < 5 ? this.floor(p.x + sn * this.v * .35, p.z + cs * this.v * .35, 1, 14) : null, left_ = under === null ? 9 : (this.vy + Math.sqrt(max(0, this.vy * this.vy + 2 * B.g * max(0, p.y - under)))) / B.g, near = left_ < .42; this.left = left_;
      // he turns as far and as fast as the stick says, and nothing stops him. Off a lip without a jump only when there is time for it. Let go, and he slows down; close over the snow he looks where he lands and gets it straight if there isn't much missing
      const free = this.power || this.vs || left_ > .9, want = abs(e) > .2 && this.airT > .05 && free && !H.stun ? -sign(e) * (abs(e) - .2) / .8 * B.spin * (this.duck ? B.grab : 1) : 0; this.vs = ease(this.vs, want, want ? 12 : 7, dt); this.spin += this.vs * dt;
      if (left_ < .5) { const T = this.tail + this.spin + this.vs * left_ * (want ? 1 : .4), o = round(T / PI) * PI - T; if (abs(o) < B.help) this.spin += clamp(o * min(1, dt / max(.05, left_)), -3.4 * dt, 3.4 * dt); }
      rel = clamp(rel - this.e * (this.vs ? .15 : .42) * dt, -1.45, 1.45); if (this.boost) this.v = min(B.top - 3, this.v + 4 * dt); this.yaw = way + rel; this.vy = max(-36, this.vy - B.g * (this.vy > 0 ? 1 : 1.12) * dt); this.slope = ease(this.slope, clamp(this.vy / max(8, this.v), -.7, .5), 2.4, dt); this.bank = ease(this.bank, 0, 3, dt);
      const oy = p.y; p.x += sn * this.v * dt; p.z += cs * this.v * dt; p.y += this.vy * dt; const g = this.vy < 4 ? H.ph.ray(a.set(p.x, max(oy, p.y) + .7, p.z), DOWN, max(oy, p.y) + .7 - p.y + .02, true) : null; if (g && g.n.y > .5) this.land(g.p.y);
    }
    if (!this.on) this.catch(dt);
    // ---- trunks, rocks and walls
    // at full speed he makes over half a metre in a step, as much as a trunk is thick: so first whether he would be inside one now, for from in there he is never pushed out again
    { const ux = p.x - x00, uz = p.z - z00, l = hypot(ux, uz); if (l > .2 && l < 2 && this.t > .1) { const h = H.ph.ray(a.set(x00, p.y + .8, z00), AHEAD.set(ux / l, 0, uz / l), l + .05, true); if (h && abs(h.n.y) < .5) { p.x = h.p.x - ux / l * .2; p.z = h.p.z - uz / l * .2; } } }
    for (const hh of [.6, 1.1]) { a.set(p.x, p.y + hh, p.z); const ox = a.x, oz = a.z; if (H.ph.push(a, .34)) { const nx = a.x - ox, nz = a.z - oz, l = hypot(nx, nz); if (l > .004 && l < 2) { p.x += nx; p.z += nz; const hit = -(sin(this.yaw) * nx + cos(this.yaw) * nz) / l; if (hit > .3 && this.t > .3) this.bump(nx / l, nz / l, hit); } } }
    // ---- how the board lies: forward or backward, a little turned out in a bend, across when he brakes. After a bad landing he needs a moment to bring it round
    if (!this.on) { const lies = this.up ? 0 : -this.e * (.30 + .10 * (1 - k)) * (1 - this.cut) + (this.f < -.25 && !this.duck ? (this.e < 0 ? -1 : 1) * this.f * -.95 : 0), o = wrap((this.sw ? PI : 0) + lies - this.tail); if (this.late) { /* heavy: first the edge holds, then his whole weight swings it round, a touch too far and back. One motion, never a snap */ this.lateT += dt; const q = clamp((this.lateT - this.hold) / .45, 0, 1), [w, z] = B.heavy; this.tailV += (o * w * w * q * q * (3 - 2 * q) - this.tailV * 2 * z * w) * dt; this.tail = wrap(this.tail + this.tailV * dt); if (abs(o) < .05 && abs(this.tailV) < .25) this.late = false; } else { this.tailV = 0; this.tail = wrap(this.tail + clamp(o * (1 - Math.exp(-8 * dt)), -14 * dt, 14 * dt)); } this.skew = this.up ? 0 : wrap((this.sw ? PI : 0) - this.tail); }
    this.wobV += (-this.wob * 130 - this.wobV * 9) * dt; this.wob += this.wobV * dt;
    H.st = this.up ? 'air' : 'ground'; H.kind = this.up ? 'fall' : 'run'; H.tAir = this.up ? this.airT : 0; H.yaw = this.yaw; H.vel.set(sin(this.yaw) * this.v, this.up ? this.vy : this.v * this.slope, cos(this.yaw) * this.v);
  }
  // over a lip with bent knees: they stretch by themselves
  leave(q) { if (!q && this.load > .12) q = B.pop[0] + (B.pop[1] - B.pop[0]) * this.load; this.vy = clamp(max(this.v * this.slope, this.vy), -14, 9.5) + q; this.up = true; this.airT = 0; this.top = this.H.pos.y; this.spin = this.flip = this.vs = 0; this.rolled = 0; this.second = false; this.power = q; this.from = this.s; this.H.gnd = null; if (q) { this.H.emit('pop', { k: this.load }); } else this.H.emit('hop', {}); this.load = 0; }
  // what matters is how the board lies over the way he goes. Straight, whichever end is ahead: he rides on like that. Anything else: it scrapes, costs speed, and he turns it to the front again. Only a somersault that isn't over throws him off his balance
  land(y) {
    const H = this.H, d = this.L.dir(this.s, new V3()), fall = -this.vy + this.v * d.y, { half, off } = this.lie(), ok = !this.rolled || this.rolled > .80, clean = ok && abs(off) < B.clean; H.pos.y = y; const air = this.airT; this.up = false; this.slope = clamp(d.y, -.8, .4); this.vy = this.v * this.slope; H.landT = 0; H.landV = clamp(fall / 17, .1, 1); this.sw = clean && half % 2 !== 0; this.late = !clean; this.lateT = 0; this.hold = .1 + (B.hold - .1) * sin(off) ** 2; this.tailV = clean ? 0 : clamp(this.vs * .25, -1.6, 1.6);
    const spins = abs(this.spin) / PI; this.tail = wrap(this.tail + this.spin); this.spin = this.flip = this.vs = 0; if (!clean) { this.v *= 1 - B.lose * (ok ? .15 + .85 * sin(off) ** 2 : .56); this.wobV = (ok ? 1.5 : 9) * (off > 0 ? 1 : -1); if (!ok) H.stun = .35; } else if (air > .5) this.v = min(max(this.v, B.most), this.v + .8); this.told(air, spins, clean);
  }
  // half turns that he lies round, and what is missing to that
  lie() { const T = this.tail + this.spin, half = round(T / PI); return { half, off: T - half * PI }; }
  told(air, spins, ok) { this.did = { k: this.H.landV, air, halves: ok ? round(spins) : 0, flips: ok && this.rolled ? 1 : 0, ok, sw: this.sw }; this.rolled = 0; this.H.emit('touch', this.did); }
  // ---------------------------------------------------------------- rails, with the same rules as under the hoverboard (grind.js). r: this board as those rules know it
  lend() { const H = this.H, r = this.r ??= { pos: H.pos, vel: new V3(), ph: H.ph, rider: H, t: 9, freeT: 0, easy: { reach: .9, up: .5, down: 1.1, along: .72 }, e: 0, lean: 0, load: 0, slope: 0, bob: 0, bobV: 0, pitch: 0, on: null }; r.lines = this.L.lines; r.t = this.t + 9; r.yaw = this.yaw; r.tail = this.tail; r.spin = this.spin; r.up = this.up; r.air = r.airT = this.airT; r.steer = this.steer; r.boost = this.boost; r.wobV = 0; return r; }
  catch(dt) {
    const H = this.H; if (!this.L.lines || H.lock || H.stun > .1 || this.up && this.rolled && this.rolled < .85) return; const r = this.lend(), y0 = this.yaw; r.vel.set(sin(this.yaw) * this.v, this.up ? this.vy : this.v * this.slope, cos(this.yaw) * this.v); const vy = r.vel.y, got = caught(r); if (!got) { if (this.up) { this.yaw = r.yaw; if (r.vel.y < vy) this.vy = r.vel.y; } return; }
    // he stands on it as he comes down on it: forward, backward, or the board across. Pushing hard to the side lays it across too
    const { half } = this.lie(), T = this.tail + this.spin - wrap(r.on.way - y0), q = round(T / (PI / 2)) * PI / 2, spins = this.up ? abs(this.spin) / PI : 0, air = this.up ? this.airT : 0; this.sw = half % 2 !== 0; this.tail = T; this.spin = this.flip = this.vs = 0; this.on = r.on; this.on.lies = abs(sin(q)) < .5 && abs(this.steer) > .6 ? q - sign(this.steer) * 1.42 : q; this.on.v = min(this.on.v, max(this.v, GR.least)); this.up = this.late = false; this.load = this.want = 0; this.cut = this.cutT = 0; this.wobV += r.wobV; this.told(air, spins, true); H.emit('railon', { k: this.on.fall });
  }
  rail(dt, I) {
    const H = this.H, r = this.lend(), q = this.on, v0 = q.v; r.on = q; r.e = this.e; r.lean = 0; r.load = this.load; r.slope = this.slope; if (I.jump) { r.popped = false; }
    // on it he turns round as in the air, and comes to rest where he lets go
    const e = this.steer, want = this.duck && abs(e) > .3 ? -e * 3.8 : 0; if (want) { q.lies += want * dt; q.turns = true; } else if (q.turns) { q.turns = false; q.lies = round(q.lies / (PI / 2)) * PI / 2; }
    slide(r, dt, 0, this.duck ? 0 : e, !!I.jump); q.v = min(q.v, this.boost ? max(v0, min(B.top, v0 + 6 * dt)) : B.most); this.wobV += r.wobV; this.yaw = r.yaw; this.v = hypot(r.vel.x, r.vel.z); this.load = r.load; this.slope = r.slope; this.e = r.e; this.f = 0; this.bank = 0; this.airT = 0; this.tail += (q.lies - this.tail) * min(1, dt * 11); this.skew = 0;
    if (r.on) return void (H.gnd = { p: a.clone().copy(H.pos), n: new V3(0, 1, 0), tag: 3, mover: null });
    // off it: he is in the air, and the board comes back to the way it lay before unless he turns it
    this.yaw = atan2(r.vel.x, r.vel.z); this.v = hypot(r.vel.x, r.vel.z); this.on = null; this.vy = r.vel.y; this.up = true; this.airT = 0; this.top = H.pos.y; this.power = r.popped ? 1 : 0; this.rolled = 0; this.second = false; this.load = this.want = 0; H.gnd = null; const h = round(this.tail / PI); this.sw = abs(this.tail / PI - h) < .3 ? h % 2 !== 0 : this.sw; this.tail = wrap(this.tail); if (r.fell) { r.fell = 0; H.emit('slip', {}); } H.emit('railoff', { jump: !!r.popped }); r.popped = false;
  }
  bump(nx, nz, hit) { const H = this.H, vx = sin(this.yaw) * this.v, vz = cos(this.yaw) * this.v, d = vx * nx + vz * nz, x = vx - 1.5 * d * nx, z = vz - 1.5 * d * nz; this.v = max(4.5, hypot(x, z) * .62); { const d = this.L.dir(this.s, new V3()), way = atan2(d.x, d.z); /* a knock turns him aside, never round */ let to = atan2(x, z); if (hit > .6) { /* head on into something thin: past it on the side that goes down, or else on one and the same until he is by. Otherwise he stands there and knocks for ever */ const c = -nz * vx + nx * vz, g = -nz * d.x + nx * d.z; if (abs(g) > .25) this.past = sign(g); else if (!(this.pastT > this.t)) this.past = c < 0 ? -1 : 1; this.pastT = this.t + .5; to = atan2(-nz * this.past + nx * .25, nx * this.past + nz * .25); } this.yaw = way + clamp(wrap(this.yaw + clamp(wrap(to - this.yaw), -.6, .6) - way), -1.45, 1.45); } if (hit > .5 && !(this.hitT > this.t)) { this.hitT = this.t + .8; this.sw = false; this.late = true; this.wobV = 11 * (nx * cos(this.yaw) - nz * sin(this.yaw) > 0 ? 1 : -1); H.stun = .25; H.emit('bump', { nx, nz, k: hit }); } }
}

// the chair lift: he hops on, it carries him up into the cloud, and out of the cloud to the peak. up, top: the two ropes
export const SEAT = { hop: .55, up: 6.2, top: 5.2, hang: 2.36, side: 1.3 };
export class Lift {
  constructor(H, C) { this.H = H; this.C = C; this.t = 0; this.v = 0; this.from = H.pos.clone(); this.y0 = H.yaw; this.part = 0; this.yaw = H.yaw; this.k = 0; this.p = C.up.getPointAt(0); this.sway = 0; H.m = H.dodge = null; H.gliding = H.crouch = false; H.vel.set(0, 0, 0); }
  step(dt, I) {
    const H = this.H, C = this.C; this.t += dt; H.inv = max(0, H.inv - dt); H.landT += dt; if (I.jump && this.t > 1) this.skip = true; const on = this.t > SEAT.hop, T = this.part ? SEAT.top : SEAT.up, cv = this.part ? C.top : C.up;
    if (on) { this.v = min(1, this.v + dt / (this.part ? .01 : 1.4)); this.k = min(1, this.k + dt / T * this.v * (this.skip && !this.part ? 3.5 : 1) * (this.part ? 1 - .55 * ease(0, 1, 1, max(0, this.k - .75) * 8) : 1)); if (this.k >= 1) { if (this.part) this.done = true; else { this.part = 1; this.k = 0; H.emit('cloud', {}); return this.step(1e-4, {}); } } }
    const p = cv.getPointAt(this.k, this.p), d = cv.getTangentAt(this.k, a), yaw = atan2(d.x, d.z); this.way = yaw; this.sway = sin(this.t * 2.1) * .05 * this.v; const q = min(1, this.t / SEAT.hop), e = q * q * (3 - 2 * q); this.yaw = this.part ? yaw : this.y0 + wrap(yaw - this.y0) * e;
    const x = p.x, y = p.y - SEAT.hang, z = p.z + SEAT.side; H.pos.set(this.from.x + (x - this.from.x) * e, this.from.y + (y - this.from.y) * e + sin(q * PI) * .55, this.from.z + (z - this.from.z) * e); if (this.part) H.pos.set(x, y, z);
    H.yaw = this.yaw; H.st = on ? 'ground' : 'air'; H.kind = on ? 'run' : 'jump'; H.tAir = on ? 0 : this.t; H.gnd = null; H.vel.set(0, on ? 0 : cos(q * PI) * 5, 0);
  }
}
