// Sliding along edges with the hoverboard: rails, benches, low walls, the edge of a roof. And ramps: anything flat that slopes up, which throws the board into the air at its upper edge. Nothing is drawn here.
import * as THREE from 'three'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, sign, floor, PI } = Math, a = new V3(), clamp = (x, l, h) => min(h, max(l, x)), wrap = d => atan2(sin(d), cos(d)), ease = (x, to, k, dt) => x + (to - x) * (1 - Math.exp(-k * dt));
// reach: how far beside a line it is still caught, up and down: how far over and under it, wide: from here on the way down he is drawn towards it, pull: how fast at most, along: how much of his way must go along it (cosine), slow: below this it does not hold, least: the pace it keeps, pop: the jump off, aside: how fast he leaves to the side he steers to, sink: how deep the board sits on it
export const GR = { reach: 1.5, up: .6, down: .55, wide: 3.2, pull: 9, along: .66, slow: 4.5, least: 10, go: 27, pop: 9.8, aside: 4.6, sink: .14, again: .45 };
const CELL = 12;
// all lines of a place, found again by where he is. L: [what it is made of, x, y, z, x, y, z, ...]
export class Lines {
  constructor(L) {
    this.L = L.map(([k, ...n]) => { const P = [], S = [0]; for (let i = 0; i < n.length; i += 3) P.push(new V3(n[i], n[i + 1], n[i + 2])); for (let i = 1; i < P.length; i++) S.push(S[i - 1] + P[i].distanceTo(P[i - 1])); return { k, P, S, len: S.at(-1), loop: P.length > 3 && P[0].distanceTo(P.at(-1)) < .1 }; });
    this.C = new Map(); this.L.forEach(l => { for (let i = 1; i < l.P.length; i++) { const p = l.P[i - 1], q = l.P[i], r = GR.wide; for (let x = floor((min(p.x, q.x) - r) / CELL); x <= floor((max(p.x, q.x) + r) / CELL); x++) for (let z = floor((min(p.z, q.z) - r) / CELL); z <= floor((max(p.z, q.z) + r) / CELL); z++) { const k = x * 4096 + z; let c = this.C.get(k); if (!c) this.C.set(k, c = []); c.push([l, i]); } } });
  }
  // the place s metres along, and which way it goes there
  at(l, s, p, d) { if (l.loop) s = (s % l.len + l.len) % l.len; let i = 1; while (i < l.P.length - 1 && l.S[i] < s) i++; const A = l.P[i - 1], B = l.P[i], n = l.S[i] - l.S[i - 1]; d.copy(B).sub(A).divideScalar(n); return p.copy(A).addScaledVector(d, clamp(s - l.S[i - 1], 0, n)); }
  // the line under him, if he comes down on one and goes along it
  near(p, v, not, reach = GR.reach, up = GR.up, along = GR.along) {
    const sp = hypot(v.x, v.z); let best = null, bd = 9; if (sp < GR.slow) return null; for (const [l, i] of this.C.get(floor(p.x / CELL) * 4096 + floor(p.z / CELL)) || []) {
      if (l === not || l.off) continue; const A = l.P[i - 1], B = l.P[i], dx = B.x - A.x, dz = B.z - A.z, n2 = dx * dx + dz * dz; if (n2 < 1e-4) continue; const t = ((p.x - A.x) * dx + (p.z - A.z) * dz) / n2, n = Math.sqrt(n2); if (t < -.3 / n || t > 1 + .3 / n) continue; const k = clamp(t, 0, 1), y = A.y + (B.y - A.y) * k - GR.sink, h = p.y - y; if (h > up || h < -GR.down) continue;
      const e = hypot(p.x - A.x - dx * k, p.z - A.z - dz * k), c = (v.x * dx + v.z * dz) / n / sp; if (e > reach || abs(c) < along) continue; if (e < bd) { bd = e; best = { l, s: l.S[i - 1] + (l.S[i] - l.S[i - 1]) * k, dir: sign(c) }; } } return best;
  }
}
const P = new V3(), D = new V3();
// a near miss: coming down beside a line and along it, he drifts over to it, unless he steers away
function drawn(B, not) {
  const p = B.pos, v = B.vel, o = B.lines.near(p, v, not, GR.wide, 3.5, .86); if (!o) return false; B.lines.at(o.l, o.s, P, D); const dx = P.x - p.x, dz = P.z - p.z, e = hypot(dx, dz), side = -dx * cos(B.yaw) + dz * sin(B.yaw); if (e < .3 || B.steer * side < 0 && abs(B.steer) > .35) return false;
  const left = max(.08, (p.y - P.y + GR.sink) / max(4, -v.y + 3)), k = min(e, GR.pull * DT, e * DT / left) / e; a.set(p.x + dx * k, p.y + .6, p.z + dz * k); const x = a.x, z = a.z; if (B.ph.push(a, .30) && hypot(a.x - x, a.z - z) > .02) return false; p.x = x; p.z = z; return false;
} const DT = 1 / 60;
// in the air: is there something to slide along?
export function caught(B) {
  const v = B.vel; if (!B.lines || !B.rider || B.back || !B.up || B.air < .1 || v.y > 1.5) return false; const not = B.t < (B.freeT || 0) ? B.last : null, o = B.lines.near(B.pos, v, not); if (!o) return drawn(B, not);
  B.lines.at(o.l, o.s, P, D); const w = o.dir > 0 ? atan2(D.x, D.z) : atan2(-D.x, -D.z), nose = wrap(B.yaw + B.tail + B.spin - w), across = abs(nose) > .5 || abs(B.steer) > .6;
  B.on = { ...o, v: max(GR.least, abs(v.x * D.x + v.z * D.z) * 1.02), t: 0, off: B.pos.clone().sub(P), tail: across ? (nose || -B.steer) > 0 ? 1.42 : -1.42 : 0, k: o.l.k, e: 0, fall: clamp(-v.y / 14, 0, 1) }; B.on.off.y += GR.sink; B.up = false; B.air = 0; B.airT = 0; B.hop = false; v.y = 0; B.wobV += (across ? 3.4 : 2) * (B.n = -(B.n || 1)); B.bobV -= .5 + B.on.fall * 1.4; if (B.rider) { B.rider.landT = 0; B.rider.landV = .25 + B.on.fall * .4; } B.slid = B.on; return true;
}
// away from the line and into the air. up: how fast, side: right is plus
export function leave(B, up, side = 0, jump = false) {
  const q = B.on; if (!q) return; B.on = null; B.last = q.l; B.freeT = B.t + GR.again; const s = sin(B.yaw), c = cos(B.yaw); B.vel.set(s * q.v - c * side, up, c * q.v + s * side); B.up = B.power = true; B.hop = jump; B.air = .02; B.second = false; B.load = 0; B.unslid = true; if (jump) B.popped = true;
}
// one step along it. f: throttle, e: steering, right is plus
export function slide(B, dt, f, e, jump) {
  const q = B.on, L = B.lines, l = q.l; q.t += dt; if (abs(e) > .5 && q.t > .12) q.tail = ease(q.tail, -sign(e) * 1.42, 9, dt); q.e = ease(q.e, e, 6, dt);
  L.at(l, q.s, P, D); const up = D.y * q.dir, to = f > .15 ? GR.go : f < -.25 ? GR.least * .8 : GR.least + 5; q.v += clamp(to - q.v, -(f < -.25 ? 16 : 2.2) * dt, 6 * dt) - up * 11 * dt; q.v = clamp(q.v, 6, 31); const was = q.s; q.s += q.v * q.dir * dt;
  if (jump) return leave(B, GR.pop + clamp(up * q.v, -4, 5), q.e * GR.aside, true);
  if (!l.loop && (q.s < 0 || q.s > l.len)) { q.s = clamp(q.s, 0, l.len); L.at(l, q.s, P, D); B.pos.set(P.x + q.off.x, P.y - GR.sink + q.off.y, P.z + q.off.z); return leave(B, clamp(up * q.v, -9, 6) + 2.4, 0); }
  L.at(l, q.s, P, D); const w = q.dir > 0 ? atan2(D.x, D.z) : atan2(-D.x, -D.z); q.off.multiplyScalar(Math.exp(-13 * dt)); B.yaw += wrap(w - B.yaw) * (1 - Math.exp(-14 * dt)); B.vel.set(D.x * q.v * q.dir, 0, D.z * q.v * q.dir); B.v = q.v; B.slip = 0; B.ground = P.y - GR.sink; B.water = false;
  // something stands on it: he hops off to the freer side
  a.set(P.x + q.off.x, P.y + 1.0, P.z + q.off.z); const x = a.x, z = a.z; if (B.ph.push(a, .30) && hypot(a.x - x, a.z - z) > .05) { const r = -(a.x - x) * cos(B.yaw) + (a.z - z) * sin(B.yaw); q.v *= .75; q.s = was; B.wobV += 8 * sign(r || 1); B.hit = 7; return leave(B, 6.5, sign(r || 1) * 5); }
  B.pos.set(P.x + q.off.x, P.y - GR.sink + q.off.y, P.z + q.off.z); B.e = ease(B.e, sin(q.t * 3.1) * .16 + sin(q.t * 5.3 + 1) * .10 + q.e * .3, 7, dt); B.lean = ease(B.lean, B.e * .4, 9, dt); B.load = ease(B.load, .62 + sin(q.t * 2.3) * .12, 9, dt); B.slope = ease(B.slope, abs(q.tail) > .8 ? 0 : clamp(up, -.6, .6), 10, dt); B.pitch = .13; B.bobV += (-B.bob * 60 - B.bobV * 7) * dt; B.bob += B.bobV * dt;
}
// ---------------------------------------------------------------- ramps. R: [x, y, z of the middle of its foot, the way it goes up in degrees, width, length, height]
export const RAMP = { most: 13, least: 5, lift: 1.12, air: 5, far: 14, beside: 1.5, pull: 5 };
export const ramps = L => L.map(([x, y, z, w, wide, l, h]) => ({ x, y, z, s: sin(w * PI / 180), c: cos(w * PI / 180), w: wide / 2, l, h, k: h / l, r: l + 2 }));
// the ramp under the board, and how high it is there
export function under(B, x, z, y) { for (const r of B.ramps || []) { const dx = x - r.x, dz = z - r.z; if (abs(dx) > r.r || abs(dz) > r.r) continue; const u = dx * r.c - dz * r.s, t = dx * r.s + dz * r.c; if (abs(u) > r.w + .12 || t < 0 || t > r.l) continue; const h = r.y + r.k * t; if (y < h - .9 || y > h + .35) continue; O.r = r; O.y = h; return O; } return null; } const O = { r: null, y: 0 };
// how fast he goes up it
export const climb = (B, r) => (B.vel.x * r.s + B.vel.z * r.c) * r.k;
// close before a ramp and riding towards it, he is led onto it if he would only just miss it, unless he steers
export function led(B, f, e, dt) {
  if (B.up || B.back || !B.rider || f < .15 || abs(e) > .45 || B.v < 6) return; const p = B.pos, s = sin(B.yaw), c = cos(B.yaw); for (const r of B.ramps || []) {
    const dx = p.x - r.x, dz = p.z - r.z, u = dx * r.c - dz * r.s, t = dx * r.s + dz * r.c; if (t < -RAMP.far || t > r.l || abs(u) > r.w + RAMP.beside || abs(p.y - r.y - max(0, t) * r.k) > 1.2 || s * r.s + c * r.c < .94) continue;
    B.yaw += wrap(atan2(r.s, r.c) - B.yaw) * (1 - Math.exp(-2.6 * dt)); const over = max(0, abs(u) - r.w * .4); if (!over) return; const k = -sign(u) * min(over, clamp(over * B.v / max(3, -t), 0, RAMP.pull) * dt), x = p.x + r.c * k, z = p.z - r.s * k; a.set(x, p.y + .6, z); if (B.ph.push(a, .30) && t < 0 && hypot(a.x - x, a.z - z) > .02) return; p.x = x; p.z = z; return;
  }
}
