// Hob on the board. He really steers: the board turns, bites with its edge and flies when the ground falls away faster than he does. Nothing is drawn here.
import * as THREE from 'three'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, sign, round } = Math, a = new V3(), DOWN = new V3(0, -1, 0), clamp = (x, l, h) => min(h, max(l, x)), wrap = d => atan2(sin(d), cos(d)), ease = (x, to, k, dt) => x + (to - x) * (1 - Math.exp(-k * dt));
// go: speed on the flat, hill: what a slope adds, tuck and brake: what leaning adds or takes, turn: how fast he comes round (rad/s) at low and at high speed, g: gravity, pop: how high a jump goes, short press and long
export const B = { go: 10.5, hill: 37, tuck: 4.5, brake: 9, least: 6, most: 33, turn: [2.3, 1.35], g: 21, pop: [5.6, 9.4], load: .55, dbl: 8.2, spin: 6.6, bite: 5.5 };
export class Board {
  // L: the run he is on (Slide in places/snow_rules.js)
  constructor(H, L, s, v) { const d = L.dir(s, a); this.H = H; this.L = L; this.s = s; this.v = v; this.yaw = abs(wrap(H.yaw - atan2(d.x, d.z))) < 1 ? H.yaw : atan2(d.x, d.z); this.t = 0; this.e = 0; this.f = 0; this.tail = 0; this.load = 0; this.spin = this.flip = this.vs = 0; this.up = H.st === 'air'; this.y = H.pos.y; this.vy = H.vel.y; this.slope = -d.y; this.bank = 0; this.airT = 0; this.wob = 0; this.wobV = 0; this.gate = 0; this.steer = 0; this.n = L.near(H.pos, s); this.want = 0; H.st = this.up ? 'air' : 'ground'; H.m = H.dodge = null; H.gliding = H.crouch = false; }
  floor(x, z, up = 1.1, down = 1.6) { const p = this.H.pos, h = this.H.ph.ray(a.set(x, p.y + up, z), DOWN, up + down, true); return h && h.n.y > .5 ? h.p.y : null; }
  step(dt, I) {
    const H = this.H, p = H.pos, L = this.L; this.t += dt; H.inv = max(0, H.inv - dt); H.landT += dt; H.shootT = 0;
    // ---- what he asks for, seen from the camera
    const cy = cos(I.face ?? this.yaw), sy = sin(I.face ?? this.yaw), x0 = -I.x * cy + I.z * sy, f0 = I.x * sy + I.z * cy, e = H.stun > 0 ? 0 : clamp(x0 * 1.42, -1, 1); this.steer = e; H.stun = max(0, H.stun - dt); this.e = ease(this.e, e, abs(e) > abs(this.e) ? B.bite : 7.5, dt); this.f = ease(this.f, abs(f0) > .3 ? f0 : 0, 5, dt);
    const n = this.n = L.near(p, this.s), D = L.dir(this.s = n.s), way = atan2(D.x, D.z), w = L.wideAt(n.s); let rel = wrap(this.yaw - way);
    const sn = sin(this.yaw), cs = cos(this.yaw), k = clamp((this.v - 8) / 16, 0, 1), left = max(0, L.len - n.s);
    if (!this.up) {
      // ---- the snow under him: behind, below, and to both sides
      const y0 = this.floor(p.x, p.z), yb = this.floor(p.x - sn * .8, p.z - cs * .8), yf = this.floor(p.x + sn * .8, p.z + cs * .8), yl = this.floor(p.x + cs * .5, p.z - sn * .5), yr = this.floor(p.x - cs * .5, p.z + sn * .5);
      if (y0 === null || y0 < p.y - .9) this.leave(0); else {
        let sl = yf !== null && abs(yf - y0) < 1 && yb !== null ? (yf - yb) / 1.6 : yb !== null ? (y0 - yb) / .8 : this.slope; sl = clamp(sl, -1.2, 1.1); const bk = yl !== null && yr !== null ? clamp(yl - yr, -1.3, 1.3) : 0;
        this.slope = ease(this.slope, sl, 16, dt); this.bank = ease(this.bank, bk, 12, dt);
        // ---- turning: the edge, the pull of the hill, and nobody turns round to go up
        const over = max(0, abs(n.side) - w * 1.0) * sign(n.side), W = -this.e * (B.turn[0] + (B.turn[1] - B.turn[0]) * k) - this.bank * .95 * (1 - abs(this.e) * .5) - clamp(over * .16, -1.6, 1.6); rel = clamp(rel + W * dt, -1.45, 1.45); if (abs(rel) > .8) rel -= (rel - sign(rel) * .8) * min(1, dt * (abs(e) > .2 ? 1.2 : 2.6)); else if (abs(e) < .1) rel *= 1 - min(1, dt * .45); this.yaw = way + rel;
        const to = clamp(B.go - this.slope * B.hill + (this.f > 0 ? this.f * B.tuck : this.f * B.brake) - abs(this.e) * 2.2 - min(6, abs(over) * 1.6), B.least, B.most) * clamp(left / 34, .2, 1); this.v += (to - this.v) * min(1, dt * (to > this.v ? .85 : left < 34 ? 1.5 : this.f < -.2 ? 1.3 : .5));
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
      const want = abs(e) > .55 && this.airT > .16 && !near && (this.vs || left_ > .6) ? -e * B.spin : 0; this.vs = ease(this.vs, want, want ? 9 : 6, dt); this.spin += this.vs * dt; if (!want) { const r = this.spin / (2 * PI), to = (abs(r - Math.trunc(r)) > .35 ? round(r + sign(r) * .15) : Math.trunc(r)) * 2 * PI; this.spin += (to - this.spin) * min(1, dt * (near ? 11 : 4)); }
      rel = clamp(rel - this.e * .42 * dt, -1.3, 1.3); this.yaw = way + rel; this.vy = max(-36, this.vy - B.g * (this.vy > 0 ? 1 : 1.12) * dt); this.slope = ease(this.slope, clamp(this.vy / max(8, this.v), -.7, .5), 2.4, dt); this.bank = ease(this.bank, 0, 3, dt);
      const oy = p.y; p.x += sn * this.v * dt; p.z += cs * this.v * dt; p.y += this.vy * dt; const g = this.vy < 4 ? H.ph.ray(a.set(p.x, max(oy, p.y) + .7, p.z), DOWN, max(oy, p.y) + .7 - p.y + .02, true) : null; if (g && g.n.y > .5) this.land(g.p.y);
    }
    // ---- trunks, rocks and walls
    for (const hh of [.6, 1.1]) { a.set(p.x, p.y + hh, p.z); const ox = a.x, oz = a.z; if (H.ph.push(a, .34)) { const nx = a.x - ox, nz = a.z - oz, l = hypot(nx, nz); if (l > .004 && l < 2) { p.x += nx; p.z += nz; const hit = -(sin(this.yaw) * nx + cos(this.yaw) * nz) / l; if (hit > .3 && this.t > .3) this.bump(nx / l, nz / l, hit); } } }
    this.tail = ease(this.tail, -this.e * (.30 + .10 * (1 - k)) + (this.f < -.25 ? (this.e < 0 ? -1 : 1) * this.f * -.95 : 0), 8, dt); this.wobV += (-this.wob * 130 - this.wobV * 9) * dt; this.wob += this.wobV * dt;
    H.st = this.up ? 'air' : 'ground'; H.kind = this.up ? 'fall' : 'run'; H.tAir = this.up ? this.airT : 0; H.yaw = this.yaw; H.vel.set(sin(this.yaw) * this.v, this.up ? this.vy : this.v * this.slope, cos(this.yaw) * this.v);
  }
  // over a lip with bent knees: they stretch by themselves
  leave(q) { if (!q && this.load > .12) q = B.pop[0] + (B.pop[1] - B.pop[0]) * this.load; this.vy = clamp(max(this.v * this.slope, this.vy), -14, 9.5) + q; this.up = true; this.airT = 0; this.top = this.H.pos.y; this.spin = this.flip = this.vs = 0; this.rolled = 0; this.second = false; this.power = q; this.from = this.s; this.H.gnd = null; if (q) { this.H.emit('pop', { k: this.load }); } else this.H.emit('hop', {}); this.load = 0; }
  land(y) {
    const H = this.H, d = this.L.dir(this.s, new V3()), fall = -this.vy + this.v * d.y, r = round(this.spin / (2 * PI)), off = abs(this.spin - r * 2 * PI) / PI, ok = off < .5 && (!this.rolled || this.rolled > .80); H.pos.y = y; const air = this.airT; this.up = false; this.slope = clamp(d.y, -.8, .4); this.vy = this.v * this.slope; H.landT = 0; H.landV = clamp(fall / 17, .1, 1); this.tail += this.spin - r * 2 * PI; this.spin = this.flip = 0;
    if (!ok) { this.v *= .72; this.wobV = 9 * (off > 0 ? 1 : -1); H.stun = .35; } else if (air > .5) this.v = min(B.most, this.v + .8); this.did = { k: H.landV, air, spins: ok ? abs(r) : 0, flips: ok && this.rolled ? 1 : 0, ok }; this.rolled = 0; H.emit('touch', this.did);
  }
  bump(nx, nz, hit) { const H = this.H, vx = sin(this.yaw) * this.v, vz = cos(this.yaw) * this.v, d = vx * nx + vz * nz, x = vx - 1.5 * d * nx, z = vz - 1.5 * d * nz; this.v = max(4.5, hypot(x, z) * .62); this.yaw += clamp(wrap(atan2(x, z) - this.yaw), -1.1, 1.1); if (hit > .5 && !(this.hitT > this.t)) { this.hitT = this.t + .8; this.wobV = 11 * (nx * cos(this.yaw) - nz * sin(this.yaw) > 0 ? 1 : -1); H.stun = .25; H.emit('bump', { nx, nz, k: hit }); } }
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
