// The hoverboard. Ahead is throttle, sideways is steering (who asks for what: src/input.js); it floats over streets, stairs and water, jumps higher the longer the button is held, turns and tumbles in the air, and comes to him by itself. Nothing is drawn here.
import * as THREE from 'three'; import { caught, slide, leave, under, climb, RAMP, led } from './grind.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, sign } = Math, a = new V3(), DOWN = new V3(0, -1, 0), UP = new V3(0, 1, 0), b = new V3(), clamp = (x, l, h) => min(h, max(l, x)), wrap = d => atan2(sin(d), cos(d)), ease = (x, to, k, dt) => x + (to - x) * (1 - Math.exp(-k * dt));
// boost: how fast with go held, cruise: how fast without the motor (only where the board steers itself), roll: how it loses pace when go is let go, brake: and with the brake, push: what the motor adds at once, thin: how much of its pull is left in the air, so that he comes down where he expects to, go: the speed its turning and leaning are measured by. drift: how fast it turns then, slip: how far its nose may point away from where it goes, bite: how fast its way follows the nose, kick: the push at the end of a long one
// turn: rad/s slow, fast and with the motor at its fastest, grip: how fast it stops sliding sideways, g and soft: gravity, and gravity while the button is held on the way up, step: what it floats over without a jump
export const K = { go: 31, cruise: 23, boost: 38, shove: 5, drift: 3.1, slip: .75, bite: 2.5, kick: 6, back: 4, acc: 15, brake: 28, coast: 4, roll: [4, .3], thin: .2, turn: [2.7, 1.15, .85], grip: 3.9, deck: .26, spin: 6.8, push: 8.6, g: 23, soft: 9.5, pop: 9.8, step: 1.0, r: .50, sea: 0, call: 16, near: 3.2, head: 1.9 };
// how far it feels along stairs, in looks this far apart, and how high one step may be. SPRING: how firmly it follows them
const RUN = 8, TREAD = .3, RISER = .42, SPRING = 20;
const CATCH = { at: .19, soft: 5, pull: 9 }; // Dennis at the end of a long drop: how many seconds before the ground, how fast he lets it down, how hard he pulls
// high waves. down: how hard it is pulled after a wave that falls away, most: how fast one lifts it, pop: how much of that a jump takes along, off: from this height it flies, bank: how far it leans with the water
const WAVE = { down: 58, most: 22, pop: 8, off: .55, bank: .7 };
export class Hover {
  constructor(ph, p, yaw, sea) { this.sea = sea; this.back = false; this.ph = ph; this.pos = p.clone(); this.yaw = yaw; this.vel = new V3(); this.part = true; this.k = 1; this.fast = this.swift = true; this.turn = 3.4; this.e = this.v = this.slope = this.lean = this.air = 0; this.up = false; this.rider = null; this.t = 0; this.way = yaw; this.pitch = .11; this.water = false; this.bob = 0; this.bobV = 0; this.lost = 0; this.still = {}; this.tail = this.spin = this.vs = this.flip = this.rolled = this.wob = this.wobV = this.bank = this.load = this.steer = this.f = this.airT = 0; this.left = 9; }
  // how high the water stands: 0, or where a storm has raised it (sim/swell.js, ph.swell)
  level(x, z) { const s = this.ph.lift || this.ph.swell; return s ? K.sea + s(x, z) : K.sea; }
  floor(x, z, y = this.pos.y) { const w = this.level(x, z), h = this.ph.ray(a.set(x, y + K.step + .1, z), DOWN, 60, 2); return h && h.n.y > .5 && h.p.y > w ? h.p.y : w; }
  // over high waves it is always right on the water, up as fast as that rises. Down it lets itself be pulled only so hard: over a sharp crest at full pace it comes off and flies a little
  wave(dt, g, jump, held) {
    const p = this.pos, v = this.vel, s = sin(this.yaw), c = cos(this.yaw), was = this.wy ?? g, up = clamp((g - was) / dt, -40, WAVE.most), q = this.rise || 0; this.wy = g; const to = this.rise = up < q ? max(up, q - WAVE.down * dt) : q + (up - q) * min(1, dt * 30);
    if (jump) { v.y = K.pop + clamp(to, 0, WAVE.pop); this.up = this.hop = this.power = true; this.air = 0; this.popped = true; this.rise = 0; return; }
    p.y += to * dt; if (p.y > g + WAVE.off) { this.up = true; this.hop = this.power = false; this.air = 0; v.y = clamp(to, 0, WAVE.pop); this.rise = 0; return; } p.y = max(g - .18, p.y + (g - p.y) * min(1, dt * 14)); v.y = 0;
    this.slope = ease(this.slope, clamp((this.level(p.x + s, p.z + c) - this.level(p.x - s, p.z - c)) / 2, -.8, .8), 12, dt); this.bank = ease(this.bank, clamp((this.level(p.x + c, p.z - s) - this.level(p.x - c, p.z + s)) / 2, -.6, .6) * WAVE.bank, 8, dt);
  }
  // stairs and curbs are a slope to it: a line laid over their edges, as far as one step follows on the other. How high that is here and how steep, or null where the ground is level or makes a real jump
  stairs(g0, x, z) {
    const p = this.pos, S = this.Y ??= new Float64Array(RUN * 2 + 1), at = i => this.floor(p.x + x * i * TREAD, p.z + z * i * TREAD, i ? S[RUN + i - sign(i)] : g0); S[RUN] = g0; let lo = 0, hi = 0, flat = true; // something higher right ahead is floated over in one go, as ever
    for (const d of [1, -1]) for (let i = d; abs(i) <= RUN; i += d) { const y = at(i), w = y - S[RUN + i - d]; if (abs(w) > RISER) { if (d > 0 && i < 3 && w > 0 && w < K.step + .1) return null; break; } S[RUN + i] = y; if (abs(w) > .03) flat = false; if (d > 0) hi = i; else lo = i; } if (flat || hi - lo < 3) return null;
    const over = q => { q = min(hi, max(lo, q)); let y = -1e9; for (let i = lo; i <= q; i++) for (let j = max(i, Math.ceil(q)); j <= hi; j++) { const v = i === j ? S[RUN + i] : S[RUN + i] + (S[RUN + j] - S[RUN + i]) * (q - i) / (j - i); if (v > y) y = v; } return y; };
    const a = over(-1.5), b = over(1.5); return { y: max(g0, (a + b + over(0)) / 3), k: (b - a) / (3 * TREAD) };
  }
  // a ceiling: his head stops under it, and he comes down again
  roof() { const p = this.pos, h = this.ph.ray(a.set(p.x, p.y + .2, p.z), UP, K.head, 2); if (!h) return; p.y = max(this.ground ?? -9, h.p.y - K.head - .2); this.vel.y = min(0, this.vel.y); this.hop = false; }
  mount(H) { this.by = null; this.byT = 0; this.rider = H; this.stair = undefined; this.t = 0; H.seat = this; H.m = H.dodge = null; H.gliding = H.crouch = false; this.from = H.pos.clone(); this.y0 = H.yaw; this.way = this.yaw; }
  // his own board: he has it with him wherever he goes, and it jumps under his feet at the pace he has. In the air it saves his jump, but gives him no new one until he has touched the ground
  own(H) { if (!this.rider) { this.pos.copy(H.pos); this.vel.set(0, 0, 0); this.yaw = this.way = H.yaw; this.up = false; if (H.st === 'ground') this.spent = false; } }
  ready(H) { return !H.dead && !H.lock && !H.hook && !H.rail && !H.cling && !H.turn && !H.lost && !H.chute && !H.over && !H.seat && !H.board && !H.tilt && (H.wind ?? null) === null && (H.st === 'ground' || H.st === 'air' && !this.spent); }
  out(H) { const v = H.vel, air = H.st !== 'ground', w = hypot(v.x, v.z) > 1 ? atan2(v.x, v.z) : H.yaw; this.pos.copy(H.pos); this.yaw = w; this.vel.set(v.x, air ? min(v.y, 2) : 0, v.z); this.v = hypot(v.x, v.z); this.up = this.spent = this.second = air; this.hop = this.power = false; this.air = 0; this.on = this.last = this.inc = null; this.freeT = 0; this.e = this.spin = this.vs = this.flip = this.rolled = this.tail = this.slope = this.lean = this.bob = this.bobV = 0; this.mount(H); }
  // the first free place around the board: to the left, to the right, behind, ahead. None: he stays where he is and the board gives way
  beside(H, s, c) {
    const p = this.pos, y = p.y; for (const r of [.9, 1.3]) for (const [q, w] of [[1, 0], [-1, 0], [0, -1], [.7, -.7], [-.7, -.7], [0, 1]]) {
      const x = p.x + (c * q + s * w) * r, z = p.z + (-s * q + c * w) * r; b.set(x, y + .9, z); if (this.ph.push(a.copy(b), .42) || !this.ph.clear(a.set(p.x, y + .9, p.z), b, 2)) continue; if (!this.up && !this.water && abs(this.floor(x, z, y) - y) > .7) continue; H.pos.set(x, y + .5, z); return; }
    H.pos.set(p.x, y + .5, p.z);
  }
  // he jumps off, forward and up, and has his second jump left
  off(jump) { const H = this.rider; if (!H) return; if (this.on) { leave(this, 0); jump = true; } this.rider = this.fall = null; /* nobody on it: Dennis brakes no longer */ H.seat = null; H.st = 'air'; H.kind = 'jump'; H.tAir = 0; H.jumps = 1; H.gnd = null; const c = cos(this.yaw), s = sin(this.yaw); const low = this.mine && this.spent, k = jump ? .8 : this.mine ? min(.8, 6 / max(1, this.v)) : .2; if (!jump) this.mine && ![.50, .95].some(y => this.ph.push(b.copy(this.pos).setY(this.pos.y + y), .42)) ? H.pos.copy(this.pos).setY(this.pos.y + .3) : this.beside(H, s, c); H.vel.set(this.vel.x * k, low ? min(this.vel.y, 0) : jump ? 9.5 : 3.5, this.vel.z * k); if (low) H.jumps = 2; if (!jump) H.edgeT = .6; H.yaw = this.yaw; this.rest = 1.2; this.spin = this.vs = this.flip = this.rolled = this.tail = 0; }
  step(dt, I) {
    const H = this.rider; this.t += dt; H.inv = max(0, H.inv - dt); H.landT += dt; H.shootT = 0; const f = I.face ?? this.yaw, cy = cos(f), sy = sin(f), x0 = -I.x * cy + I.z * sy, f0 = I.x * sy + I.z * cy, on = this.t > .3;
    const st = this.steer = clamp(x0 * (this.mine ? 1 : 1.3), -1, 1); this.f = ease(this.f, abs(f0) > .3 ? f0 * (f0 > 0 ? clamp(this.v / 20 - .35, 0, 1) : 1) : 0, 5, dt); this.tricks(dt, on ? this.steer : 0);
    if (this.on) slide(this, dt, on ? f0 : 0, this.steer, on && I.jump); else { this.drive(dt, on ? f0 : 0, on ? st : 0, on && I.jump, I.held); caught(this); } if (this.rider !== H) return;
    // the first moment: he swings himself into the saddle
    const q = min(1, this.t / .34), e = q * q * (3 - 2 * q), p = this.pos; H.pos.set(this.from.x + (p.x - this.from.x) * e, this.from.y + (p.y + K.deck + this.bob * .6 - this.from.y) * e + sin(q * Math.PI) * .7, this.from.z + (p.z - this.from.z) * e); H.yaw = this.y0 + wrap(this.yaw - this.y0) * e; H.st = 'ground'; H.kind = 'run'; H.tAir = 0; H.gnd = null; H.vel.copy(this.vel); this.way = this.on ? this.on.way : this.yaw - (this.skids ? this.skew * .5 : 0);
  }
  // in the air left and right also turn him round himself, and the second press is one more push and a somersault. All of it is over before he comes down
  tricks(dt, e) {
    this.airT = this.up ? this.air : 0; if (this.up) {
      const v = this.vel.y, g = K.g, high = this.pos.y - max(this.level(this.pos.x, this.pos.z), this.ground ?? 0), left = this.left = (v + Math.sqrt(max(0, v * v + 2 * g * max(0, high)))) / g, near = left < .42; if (this.rolled) { this.rolled = min(1, this.rolled + dt / .72); const q = this.rolled; this.flip = -(q * q * (3 - 2 * q)) * 2 * Math.PI; }
      const want = abs(e) > .8 && this.airT > .22 && !near && (this.vs || left > .55) ? -e * K.spin : 0, R = 2 * Math.PI; this.vs = ease(this.vs, want, want ? 9 : 6, dt); this.spin += this.vs * dt; if (!want) { const r = this.spin / R, to = (abs(r - Math.trunc(r)) > .35 ? Math.round(r + sign(r) * .15) : Math.trunc(r)) * R; this.spin += (to - this.spin) * min(1, dt * (near ? 11 : 4)); }
    } else { this.left = 9; if (this.spin) { const r = Math.round(this.spin / (2 * Math.PI)) * 2 * Math.PI; this.did = { spins: abs(Math.round(r / 6.283)), flips: this.rolled > .8 ? 1 : 0 }; this.tail += this.spin - r; this.spin = this.vs = 0; } this.flip = this.rolled = 0; this.second = false; }
    const k = clamp(this.v / K.go, 0, 1); this.tail = ease(this.tail, this.on ? this.on.tail : -this.e * (.26 + .12 * (1 - k)) * min(1, this.v / 6), this.on ? 13 : 8, dt); this.wobV += (-this.wob * 130 - this.wobV * 9) * dt; this.wob += this.wobV * dt;
  }
  // out at the buoys it turns round by itself, in a wide bow, and gives him the reins back as soon as it looks home
  home() {
    const S = this.sea, p = this.pos; if (!S || !this.rider) return this.back = false; const x = sign(p.x) * max(0, abs(p.x) - S.b), z = sign(p.z) * max(0, abs(p.z) - S.b), l = hypot(x, z) || 1, d = l - S.r, out = (sin(this.yaw) * x + cos(this.yaw) * z) / l;
    if (!this.back) { if (d > 0 && out > -.3) { this.back = true; if (!(this.homeT > this.t)) this.turned = true; this.homeT = this.t + 20; } } else if (d < 0 && out < -.75) this.back = false; return this.back ? wrap(atan2(-x, -z) - this.yaw) : false;
  }
  // f: throttle -1..1, e: right is plus
  drive(dt, f, e, jump, held) {
    const h_ = this.home(); if (h_ !== false) { e = clamp(-h_ * 2, -1, 1); f = max(f, .75); }
    const v = this.vel, p = this.pos; this.e = ease(this.e, e, abs(e) > abs(this.e) ? 4.5 : 6.5, dt); const s0 = sin(this.yaw), c0 = cos(this.yaw), fw = v.x * s0 + v.z * c0, k = clamp(abs(fw) / K.go, 0, 1);
    this.yaw += -this.e * this.rate(abs(fw)) * (.25 + .75 * clamp(abs(fw) / 5 + (f > .1 ? .3 : 0), 0, 1)) * (this.up ? .7 : 1) * dt; if (this.skid(dt, f)) { this.travel(dt, jump, held, k, f, e); return; } const s = sin(this.yaw), c = cos(this.yaw); let u = v.x * s + v.z * c, w = v.x * c - v.z * s;
    const fly = this.boost && f > -.25, top = this.rider && this.mine ? fly ? K.boost : K.cruise : K.go; if (fly) f = max(f, .95); if (fly && !this.flew && !this.up) u += max(0, min(K.shove * min(1, (this.idle ?? 9) / .8), K.boost - u)); this.flew = fly; this.idle = fly ? 0 : (this.idle ?? 9) + dt; /* go pressed again and again, to hold a middling speed, gives no new push each time */ const to = f > .15 ? top * min(1, f * 1.1) * (1 - abs(this.e) * .16) : f < -.25 ? this.halt(dt, u) ? 0 : -K.back : 0, ac = f > .15 ? K.acc * (fly ? 1.7 - .75 * k : 1.25 - .85 * k) * (fly && this.up ? K.thin : 1) : f < -.25 ? u > 0 ? K.brake : 8 : !this.mine ? K.coast + abs(u) * .35 : this.up ? 0 : K.roll[0] + abs(u) * K.roll[1]; u += clamp(to - u, -(f > .15 && u > to ? this.mine ? max(6, K.roll[0] + u * K.roll[1]) : 6 : ac) * dt, ac * dt); w *= Math.exp(-(this.up ? .8 : K.grip) * dt); v.x = s * u + c * w; v.z = c * u - s * w; this.v = abs(u); this.slip = w; this.travel(dt, jump, held, k, f, e);
  }
  // how fast it turns at this pace: the faster, the wider the bend. Sharp ones are what the drift is for
  rate(v) { const [a, b, c] = K.turn; return v < K.go ? a + (b - a) * v / K.go : b + (c - b) * clamp((v - K.go) / (K.boost - K.go), 0, 1); }
  // the brake: he stands first, and only who goes on holding it backs up
  halt(dt, u) { if (!this.mine) return false; if (u > .3) this.wait = .35; else if (this.wait > 0) this.wait -= dt; return this.wait > 0; }
  travel(dt, jump, held, k, f, e) {
    const v = this.vel; led(this, f, e, dt); const n = Math.ceil(hypot(v.x, v.z) * dt / .3) || 1, h = dt / n; for (let i = 0; i < n; i++) this.move(h, i === 0 && jump, held); this.bobV += (-this.bob * 60 - this.bobV * 7) * dt; this.bob += this.bobV * dt; this.lean = ease(this.lean, this.e * (.22 + .42 * k), 9, dt); this.pitch = .11 - .035 * k + (this.up ? .05 : 0);
  }
  // the drift: the nose turns fast, and the way it goes comes after it without losing pace. Afterwards nose and way come together again, and a long one ends with a push
  skid(dt, f) {
    const v = this.vel, sp = hypot(v.x, v.z), on = this.drift && this.rider && !this.up && !this.back && sp > 7 && f > -.25; this.skids = on; if (on) { this.driftT = (this.driftT || 0) + dt * min(1, abs(this.e) * 1.4); this.after = .35; } else { if (this.driftT > .7 && this.rider && !this.up && f > -.25) { this.kick = min(1, this.driftT / 1.8); this.kicked = this.kick * K.kick; } this.driftT = 0; if (!(this.after > 0) || this.up) { this.after = 0; return false; } this.after -= dt; }
    if (on) { const g = this.rate(sp), e = this.e, D = K.drift + .055 * max(0, sp - K.cruise); this.yaw -= Math.sign(e) * max(0, D * abs(e) ** .6 - g * abs(e)) * dt; } /* a thumb pushes the stick only part of the way: that is enough for most of the turn */ let d = wrap(this.yaw - atan2(v.x, v.z)); if (abs(d) > 2) return false; d *= Math.exp(-(on ? K.bite + .08 * max(0, sp - K.cruise) : 10) * dt); d = clamp(d, -K.slip, K.slip);
    const fly = this.boost, to = fly ? K.boost : f > .15 ? max(K.cruise * min(1, f * 1.1), sp * .97) : sp * .97, q = sp + clamp(to - sp, -(on ? 2.5 : 5) * dt, (fly ? 13 : 6) * dt) + (this.kicked || 0); this.kicked = 0; const w = this.yaw - d; v.x = sin(w) * q; v.z = cos(w) * q; this.v = q; this.slip = -sin(d) * q; this.skew = d; return true;
  }
  // something only just in his way, such as the back of a car: he slips past its edge and keeps his pace
  aside(q, h, d, s, c) {
    if (!this.rider || q < 0 || d < 6 || d < .5 * hypot(this.vel.x, this.vel.z) || this.byT > this.t) return false; const p = this.pos, free = (l, f) => { b.set(p.x + s * f + c * l, p.y + h, p.z + c * f - s * l); return !this.ph.push(b, K.r); };
    for (const l of [.8, 1.4]) for (const k of this.e > 0 ? [-1, 1] : [1, -1]) if (free(k * l, .5) && free(k * l, 1.6) && free(k * l, 3)) { const w = 9 + max(0, this.v - K.cruise) * .4; this.by = { k, w, t: l / w + .06 }; this.byT = this.t + .6; this.wobV = 5 * k; return true; } return false;
  }
  move(dt, jump, held) {
    const p = this.pos, v = this.vel, s = sin(this.yaw), c = cos(this.yaw); p.x += v.x * dt; p.z += v.z * dt; const by = this.by; if (by) { p.x += c * by.k * by.w * dt; p.z -= s * by.k * by.w * dt; if ((by.t -= dt) < 0) { this.by = null; v.x *= .9; v.z *= .9; } }
    // on something that slopes up it keeps close to it, and its upper edge throws him into the air
    const O = this.ramps && !(this.up && v.y > 0) ? under(this, p.x, p.z, p.y) : null, was = this.inc; this.inc = O?.r;
    if (was && !O && !this.up) { const y = climb(this, was); if (y > 1 && abs((p.x - was.x) * was.c - (p.z - was.z) * was.s) < was.w + .3) { p.y = max(p.y, was.y + was.h); v.y = this.v > RAMP.least ? clamp(y * RAMP.lift, RAMP.air, RAMP.most) : y; if (jump) { v.y += K.pop * .6; this.popped = true; } this.up = this.power = true; this.hop = !!held; this.air = 0; this.threw = v.y; return; } }
    if (O && !(jump && !this.up)) { this.ground = O.y; this.water = false; const y = climb(this, O.r); if (this.up) { this.landed = clamp(-v.y / 18, .1, 1); if (this.rider) { this.rider.landT = 0; this.rider.landV = this.landed; } this.up = false; this.air = 0; } p.y += (O.y - p.y) * min(1, dt * (abs(O.y - p.y) < .35 ? 60 : 22)); v.y = 0; this.slope = ease(this.slope, y / max(3, this.v), 14, dt); return; }
    // walls: a ball ahead and one behind, high enough to pass over a curb
    if (this.stair === undefined) this.stair = this.stairs(this.floor(p.x, p.z), s, c); /* he gets on in the middle of them */
    for (const [q, h] of [[.42, 1.06], [-.42, 1.06], [.0, 1.5]]) { a.set(p.x + s * q, (this.stair ? max(p.y, this.stair.y) + max(0, this.stair.k * sign(q) * .9) : p.y) + h, p.z + c * q); const x = a.x, z = a.z; if (!this.ph.push(a, K.r * (h > 1.1 ? .7 : 1))) continue; const nx = a.x - x, nz = a.z - z, l = hypot(nx, nz); if (l < .004 || l > 2) continue; p.x += nx; p.z += nz; const d = (v.x * nx + v.z * nz) / l; if (d < 0) { if (this.by || this.aside(q, h, -d, s, c)) continue; v.x -= 1.25 * d * nx / l; v.z -= 1.25 * d * nz / l; if (d < -6 && !(this.hitT > this.t)) { this.hitT = this.t + .4; this.bobV += 1.2; this.wobV = 10 * (nx * c - nz * s > 0 ? 1 : -1); this.hit = -d; } } }
    let lv = K.sea; const g0 = this.floor(p.x, p.z), g1 = this.floor(p.x + s * .8, p.z + c * .8), g2 = this.floor(p.x - s * .8, p.z - c * .8), near = g => abs(g - p.y) < 1.4, slow = !this.up && hypot(v.x, v.z) < 9, g3 = slow ? this.floor(p.x + s * .45, p.z + c * .45) : -9, sp = hypot(v.x, v.z), S = this.stair = this.up && v.y > 0 || g0 <= (lv = this.level(p.x, p.z)) ? null : this.stairs(g0, sp > 3 ? v.x / sp : s, sp > 3 ? v.z / sp : c), g = S ? S.y : max(g0, near(g1) ? g1 - .1 : g0, near(g2) ? g2 - .1 : g0, near(g3) ? g3 - .05 : g0);   // slow over a narrow curb: it must not sink down between two looks at the ground
    this.water = g0 <= (this.ph.swell ? this.level(p.x, p.z) : K.sea) + .02; if (this.water && this.ph.swell && !this.up) { this.ground = g0; this.wave(dt, g0, jump, held); return; } if (this.bank) this.bank = ease(this.bank, 0, 8, dt); this.wy = undefined; this.ground = g;
    if (this.up) {
      this.rise = 0; this.air += dt; const soft = v.y > 0 && held && this.hop; v.y = max(-34, v.y - (soft ? K.soft : K.g) * dt); if (!held) this.hop = false;
      // a long drop: Dennis turns his flame down for the last few metres. Along the ground he goes on as fast as before
      if (this.fall ? v.y > -3 : this.rider && this.mine && v.y < -19 && this.left < CATCH.at && g > K.sea && !(this.water && this.ph.swell)) { this.fall = this.fall ? null : { t: 0, v: -v.y }; } if (this.fall) { this.fall.t += dt; v.y += (-CATCH.soft - v.y) * min(1, dt * CATCH.pull); }
      p.y += v.y * dt; if (v.y > 0) this.roof(); this.slope = ease(this.slope, clamp(v.y / max(12, this.v), -.5, .45), 4, dt); if (jump && this.air > .12 && !this.second) { this.second = true; v.y = max(v.y * .3, 0) + K.push; this.rolled = .001; this.popped = true; }
      if (p.y < g && v.y >= 12 && this.water && this.ph.swell) p.y = g; /* thrown up out of a wave that rises with him: it doesn't catch him again */ else if (p.y <= g && (v.y <= 0 || this.water && this.ph.swell && p.y < g - .1 && this.air > .1)) { this.landed = clamp(-v.y / 18, .1, 1); if (this.rider) { this.rider.landT = 0; this.rider.landV = this.landed; } this.bobV -= v.y < -4 ? min(2.6, -v.y * .13) : 0; p.y = g; v.y = 0; this.up = false; this.air = 0; this.fall = null; }
    } else {
      if (jump) { v.y = K.pop + clamp(this.slope * this.v, 0, 5); this.up = this.hop = this.power = true; this.air = 0; this.popped = true; return; }
      if (g < p.y - (S ? 1 : .5)) { this.up = true; this.hop = this.power = false; this.air = 0; v.y = min(6, max(0, this.slope * this.v)); return; }
      // on stairs it is a spring that follows the slope, so that it swings into it and out of it
      if (S || abs(this.rise) > .4 && abs(g - p.y) < .4) { const k = S?.k || 0; this.rise = clamp((this.rise || 0) + ((g - p.y - (this.rise || 0) * dt) * SPRING * SPRING + (k * sp - (this.rise || 0)) * 2 * SPRING) * dt, -30, 30); p.y += this.rise * dt; if (p.y < g0 - .12) { p.y = g0 - .12; this.rise = max(this.rise, 0); } v.y = 0; this.slope = ease(this.slope, this.rise / max(4, sp) * (sp > 3 ? sign(v.x * s + v.z * c) || 1 : 1), 14, dt); return; } this.rise = 0;
      p.y += (g - p.y) * min(1, dt * (g > p.y ? 20 : 12)); v.y = 0; this.slope = ease(this.slope, near(g1) && near(g2) ? clamp((g1 - g2) / 1.6, -.6, .6) : 0, 10, dt);
    }
  }
  // alone it keeps near him: it waits where it was left, and when he is a good way off it comes along the ground and stops beside him
  alone(dt, H, seen) {
    this.t += dt; this.rest = max(0, (this.rest || 0) - dt); const p = this.pos, w = atan2(p.x - H.pos.x, p.z - H.pos.z) + .5, x = H.pos.x + sin(w) * 1.8 - p.x, z = H.pos.z + cos(w) * 1.8 - p.z, d = hypot(x, z); if (d > K.call && !this.rest) this.come = true; if (d < 1.4) this.come = false;
    let f = 0, e = 0; if (this.come) { const r = wrap(atan2(x, z) - this.yaw); e = clamp(-r * 2.2, -1, 1); f = abs(r) > 1.3 ? .25 : clamp(d / 24, .06, .8); this.lost = this.v < 1 && d > 5 ? this.lost + dt : max(0, this.lost - dt * 2); if ((this.lost > 1.4 || d > 70) && !seen(p)) this.fetch(H, seen); } else this.lost = 0;
    this.drive(dt, f, e, false, false); if (!this.come) { this.vel.x *= Math.exp(-4 * dt); this.vel.z *= Math.exp(-4 * dt); }
  }
  // it was stuck behind a house: it starts again from a free place near him that the camera does not see
  fetch(H, seen) { for (let i = 0; i < 12; i++) { const w = H.yaw + Math.PI + (i % 2 ? 1 : -1) * i * .26, r = 15, x = H.pos.x + sin(w) * r, z = H.pos.z + cos(w) * r, h = this.ph.ray(a.set(x, H.pos.y + 3, z), DOWN, 60, 2), y = h && h.p.y > 0 ? h.p.y : 0; a.set(x, y + 1, z); if (this.ph.push(a, .8) || seen(a)) continue; this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.yaw = atan2(H.pos.x - x, H.pos.z - z); this.up = false; this.lost = 0; return true; } this.lost = .6; return false; }
}
