// Sliding along edges with the hoverboard: rails, benches, low walls, the edge of a roof. And ramps: anything flat that slopes up, which throws the board into the air at its upper edge. Nothing is drawn here.
import * as THREE from 'three'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, sign, floor, PI } = Math, a = new V3(), clamp = (x, l, h) => min(h, max(l, x)), wrap = d => atan2(sin(d), cos(d)), ease = (x, to, k, dt) => x + (to - x) * (1 - Math.exp(-k * dt));
// reach: how far beside a line it is still caught, up and down: how far over and under it, wide: from here on the way down he is drawn towards it, pull: how fast at most, early: seconds he may be too early or too late for a line, turn: how much of his way must go along it for that, g: how he falls, drop: how fast at most he is brought down on to a line that would end too soon, along: how much of his way must go along it (cosine), slow: below this it does not hold, least: the pace it keeps, pop: the jump off, aside: how fast he leaves to the side he steers to, sink: how deep the board sits on it, again and away: so long the same line doesn't catch it after a jump, straight up and with the stick to the side
// hard: how much sideways pull (m/s2) counts as the full force of a bend, most: he brakes by himself before a bend that would pull more
// lean: what the stick does to his balance, self: how much of a bend he leans into without being told, tip: how far off balance he gets, slip: seconds beyond it until he comes off
export const GR = { hard: 34, most: 46, lean: .65, self: .7, tip: 1.3, slip: .85, reach: 1.5, up: .6, down: .55, wide: 3.4, early: .40, turn: .84, g: 23, drop: 52, pull: 9, along: .66, slow: 4.5, least: 10, go: 31, boost: 7, pop: 9.8, aside: 4.6, sink: .14, again: .45, away: 1.4 };
const CELL = 12;
// a row of points that bends in small steps becomes a round bend, with the way it goes at every point. Corners and long pieces stay as they are. The same is done to what is drawn (smooth_ in bake/city_parts/grind.py)
export function round(P) {
  const n = P.length - 1, loop = n > 2 && P[0].distanceTo(P[n]) < .1, D = [], L = []; for (let i = 0; i < n; i++) { L.push(P[i + 1].distanceTo(P[i]) || 1e-6); D.push(P[i + 1].clone().sub(P[i]).divideScalar(L[i])); }
  const way = i => { const a = i > 0 ? i - 1 : loop ? n - 1 : -1, b = i < n ? i : loop ? 0 : -1; if (a < 0) return D[b]; if (b < 0) return D[a]; return D[a].dot(D[b]) < .80 ? null : L[a] > 2.2 * L[b] ? D[a] : L[b] > 2.2 * L[a] ? D[b] : D[a].clone().multiplyScalar(L[b]).addScaledVector(D[b], L[a]).normalize(); };
  const Q = [P[0]], T = [way(0) || D[0]]; for (let i = 0; i < n; i++) { const u = way(i) || D[i], w = way(i + 1) || D[i], an = Math.acos(clamp(u.dot(D[i]), -1, 1)) + Math.acos(clamp(w.dot(D[i]), -1, 1)), m = an * L[i] / 8 > .35 ? 1 : Math.ceil(an / .05) || 1;
    for (let k = 1; k <= m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t, l = L[i]; Q.push(k === m ? P[i + 1] : P[i].clone().multiplyScalar(2 * t3 - 3 * t2 + 1).addScaledVector(P[i + 1], 3 * t2 - 2 * t3).addScaledVector(u, (t3 - 2 * t2 + t) * l).addScaledVector(w, (t3 - t2) * l)); T.push(k === m ? w : P[i].clone().multiplyScalar(6 * t2 - 6 * t).addScaledVector(P[i + 1], 6 * t - 6 * t2).addScaledVector(u, (3 * t2 - 4 * t + 1) * l).addScaledVector(w, (3 * t2 - 2 * t) * l).normalize()); } }
  return [Q, T];
}
// all lines of a place, found again by where he is. L: [what it is made of, x, y, z, x, y, z, ...]
export class Lines {
  constructor(L) {
    this.L = L.map(([k, ...n]) => { const R = [], S = [0]; for (let i = 0; i < n.length; i += 3) R.push(new V3(n[i], n[i + 1], n[i + 2])); const [P, T] = round(R); for (let i = 1; i < P.length; i++) S.push(S[i - 1] + P[i].distanceTo(P[i - 1])); return { k, P, T, S, len: S.at(-1), loop: P.length > 3 && P[0].distanceTo(P.at(-1)) < .1 }; });
    this.C = new Map(); this.L.forEach(l => { for (let i = 1; i < l.P.length; i++) { const p = l.P[i - 1], q = l.P[i], r = 9; for (let x = floor((min(p.x, q.x) - r) / CELL); x <= floor((max(p.x, q.x) + r) / CELL); x++) for (let z = floor((min(p.z, q.z) - r) / CELL); z <= floor((max(p.z, q.z) + r) / CELL); z++) { const k = x * 4096 + z; let c = this.C.get(k); if (!c) this.C.set(k, c = []); c.push([l, i]); } } });
  }
  // the place s metres along, and which way it goes there
  at(l, s, p, d) { if (l.loop) s = (s % l.len + l.len) % l.len; let i = 1, b = l.P.length - 1; while (i < b) { const m = i + b >> 1; if (l.S[m] < s) i = m + 1; else b = m; } const A = l.P[i - 1], n = l.S[i] - l.S[i - 1], k = clamp((s - l.S[i - 1]) / n, 0, 1); d.copy(l.T[i - 1]).lerp(l.T[i], k).normalize(); return p.copy(A).lerp(l.P[i], k); }
  // how much it bends there, seen by somebody who rides it (1 / radius, right is plus)
  bend(l, s, dir) { this.at(l, s - 2, U, F); const a = atan2(F.x, F.z); this.at(l, s + 2, U, F); return -wrap(atan2(F.x, F.z) - a) / 4 * dir; }
  // the line under him, if he comes down on one and goes along it
  near(p, v, not, reach = GR.reach, up = GR.up, along = GR.along, down = GR.down) {
    const sp = hypot(v.x, v.z); let best = null, bd = 9; if (sp < GR.slow) return null; for (const [l, i] of this.C.get(floor(p.x / CELL) * 4096 + floor(p.z / CELL)) || []) {
      if (l === not || l.off) continue; const A = l.P[i - 1], B = l.P[i], dx = B.x - A.x, dz = B.z - A.z, n2 = dx * dx + dz * dz; if (n2 < 1e-4) continue; const t = ((p.x - A.x) * dx + (p.z - A.z) * dz) / n2, n = Math.sqrt(n2); if (t < -.3 / n || t > 1 + .3 / n) continue; const k = clamp(t, 0, 1), y = A.y + (B.y - A.y) * k - GR.sink, h = p.y - y; if (h > up || h < -down) continue;
      const e = hypot(p.x - A.x - dx * k, p.z - A.z - dz * k), c = (v.x * dx + v.z * dz) / n / sp; if (e > reach || abs(c) < along) continue; if (e < bd) { bd = e; best = { l, s: l.S[i - 1] + (l.S[i] - l.S[i - 1]) * k, dir: sign(c) }; } } return best;
  }
}
const P = new V3(), D = new V3(), U = new V3(), F = new V3();
// a jump that would carry him over the whole of a rail he is lined up with ends early, just so that he still comes down on it: first the lift of the held button goes, and if that isn't enough he comes down faster
function short(B, not) {
  const p = B.pos, v = B.vel, sp = hypot(v.x, v.z); if (sp < GR.slow || abs(B.steer) > .35) return; for (const [l, i] of B.lines.C.get(floor((p.x + v.x * .35) / CELL) * 4096 + floor((p.z + v.z * .35) / CELL)) || []) {
    if (l === not || l.off || l.loop || l.len < 6) continue; const A = l.P[i - 1], C = l.P[i], dx = C.x - A.x, dz = C.z - A.z, m = hypot(dx, dz); if (m < .05) continue; const c = (v.x * dx + v.z * dz) / m / sp, w = (p.x - A.x) * dz / m - (p.z - A.z) * dx / m; if (abs(c) < .97 || abs(w) > 1.6) continue;
    // left: metres to its far end, h: how high he is over it (it may slope), up: how fast that grows
    const E = l.P[c > 0 ? l.P.length - 1 : 0], left = ((E.x - p.x) * dx + (E.z - p.z) * dz) / m * sign(c), k = (C.y - A.y) / m, h = p.y + GR.sink - A.y - k * ((p.x - A.x) * dx + (p.z - A.z) * dz) / m, up = v.y - k * sign(c) * sp, q = up * up + 2 * GR.g * h; if (left < 1 || left > l.len + sp * .6 || q < 0 || h < -1.6) continue;
    const far = (up + Math.sqrt(q)) / GR.g * sp; if (far < left - 4) continue; const T = (left - 1.2) / sp; let g = far > left - .8 ? 2 * (h + up * T) / (T * T) : 0; if (T < .04) continue; if (g > GR.drop) { g = GR.drop; if ((up + Math.sqrt(max(0, up * up + 2 * g * h))) / g * sp * .62 > left) continue; } B.hop = false; if (g > GR.g) v.y -= (g - GR.g) * DT; return;
  }
}
// in the air he drifts over to the line he is going to come down beside, and flies a little further or less far to meet a short one, unless he steers away. All of it is worked out from where he will be when he has fallen to its height
function drawn(B, not) {
  const p = B.pos, v = B.vel, sp = hypot(v.x, v.z); if (sp < GR.slow) return false; const quick = 1 + clamp((sp - 22) / 32, 0, .5), /* with the motor on a rail is there and gone in a moment: he is drawn from further off */ fall = y => { const q = v.y * v.y + 2 * GR.g * (p.y - y); return q < 0 ? -1 : (v.y + Math.sqrt(q)) / GR.g; }; short(B, not); let best = null, bd = 9;
  let t = fall(p.y - .3); for (let n = 0; n < 2; n++) { best = null; bd = 9; const x = p.x + v.x * t, z = p.z + v.z * t; for (const [l, i] of B.lines.C.get(floor(x / CELL) * 4096 + floor(z / CELL)) || []) {
    if (l === not || l.off) continue; const A = l.P[i - 1], C = l.P[i], dx = C.x - A.x, dz = C.z - A.z, m = hypot(dx, dz); if (m < .05) continue; const c = (v.x * dx + v.z * dz) / m / sp; if (abs(c) < GR.turn) continue;
    const k = clamp(((x - A.x) * dx + (z - A.z) * dz) / m, 0, m), u = (x - A.x - dx / m * k) * dx / m + (z - A.z - dz / m * k) * dz / m, w = (x - A.x) * dz / m - (z - A.z) * dx / m, y = A.y + (C.y - A.y) * k / m - GR.sink, h = fall(y); if (h < 0 || p.y < y - .3 && v.y < 0) continue; const e = abs(w) + abs(u) * .4 + abs(h - t) * sp * .1; if (abs(w) > (l.len < 4 ? 2.2 : GR.wide) * quick || abs(u) > min(9 * quick, sp * GR.early) || e > bd) continue; bd = e; best = { l, h, u, w, dx: dx / m, dz: dz / m, dir: sign(c) }; } if (!best) return false; t = best.h; }
  const { w, u, h, dx, dz, dir } = best, side = (dz * cos(B.yaw) + dx * sin(B.yaw)) * w; if (abs(w) > .3 && B.steer * side < 0 && abs(B.steer) > .35) return false; const left = max(.06, h), kw = -sign(w) * min(abs(w), GR.pull * quick * DT, abs(w) * DT / left), ku = -sign(u) * min(abs(u), sp * .40 * DT, abs(u) * DT / left);
  a.set(p.x + dz * kw + dx * ku, p.y + .6, p.z - dx * kw + dz * ku); const x = a.x, z = a.z; if (B.ph.push(a, .30) && hypot(a.x - x, a.z - z) > .02) return false; p.x = x; p.z = z; const to = atan2(dx * dir, dz * dir), o = wrap(to - atan2(v.x, v.z)) * (1 - Math.exp(-3 * DT)), co = cos(o), si = sin(o), vx = v.x; v.x = vx * co + v.z * si; v.z = v.z * co - vx * si; B.yaw += o; return false;
} const DT = 1 / 60;
// in the air: is there something to slide along?
export function caught(B) {
  const v = B.vel; if (!B.lines || !B.rider || B.back || B.up && B.air < .1) return false; const not = B.t < (B.freeT || 0) ? B.last : null; if (B.up && v.y > 1.5) return drawn(B, not); const o = B.up ? B.lines.near(B.pos, v, not) : B.inc ? null : B.easy ? B.lines.near(B.pos, v, not, B.easy.reach, B.easy.up, B.easy.along, B.easy.down) : B.lines.near(B.pos, v, not, .55, .25, .93); /* easy: a board without a motor under it, which can't hop up by itself */ if (!o) return B.up && drawn(B, not);
  B.lines.at(o.l, o.s, P, D); const w = o.dir > 0 ? atan2(D.x, D.z) : atan2(-D.x, -D.z), nose = wrap(B.yaw + B.tail + B.spin - w), across = abs(nose) > .5 || abs(B.steer) > .6;
  B.on = { ...o, v: max(GR.least, abs(v.x * D.x + v.z * D.z) * 1.02), t: 0, off: B.pos.clone().sub(P), tail: across ? (nose || -B.steer) > 0 ? 1.42 : -1.42 : 0, k: o.l.k, e: 0, c: 0, b: clamp((v.x * D.z - v.z * D.x) * -.03 * o.dir, -.4, .4), bv: 0, slip: 0, seed: B.t * 7 % 6, way: B.yaw, fall: clamp(-v.y / 14, 0, 1) }; B.on.off.y += GR.sink; B.up = false; B.air = 0; B.airT = 0; B.hop = false; v.y = 0; B.wobV += (across ? 3.4 : 2) * (B.n = -(B.n || 1)); B.bobV -= .5 + B.on.fall * 1.4; if (B.rider) { B.rider.landT = 0; B.rider.landV = .25 + B.on.fall * .4; } B.on.side = B.on.tail; B.slid = B.on; return true;
}
// away from the line and into the air. up: how fast, side: right is plus
export function leave(B, up, side = 0, jump = false) {
  const q = B.on; if (!q) return; B.on = null; B.last = q.l; B.freeT = B.t + GR.again; const s = sin(B.yaw), c = cos(B.yaw); B.vel.set(s * q.v - c * side, up, c * q.v + s * side); B.up = B.power = true; B.hop = jump; B.air = .02; B.second = false; B.load = 0; B.unslid = true; if (jump) B.popped = true;
}
// one step along it. f: throttle, e: steering, right is plus. c: the force of the bend, b: how far he is off balance (beyond 1 he slips), both with right as plus
export function slide(B, dt, f, e, jump) {
  const q = B.on, L = B.lines, l = q.l; q.t += dt; q.e = ease(q.e, e, 8, dt); L.at(l, q.s, P, D); const up = D.y * q.dir, k = L.bend(l, q.s, q.dir), next = L.bend(l, q.s + q.v * .35 * q.dir, q.dir);
  q.c = ease(q.c, clamp(q.v * q.v * k / GR.hard, -1.3, 1.3), 10, dt); const c = q.c, off = abs(q.b);
  // balance: the stick leans him, a bend pulls him outwards, and the longer he slides the more it sways. Left alone he stays on
  const sway = min(.30, .06 + q.t * .035) * (sin(q.t * 1.3 + q.seed) * .6 + sin(q.t * 2.3 + q.seed * 2) * .4); q.bv += ((GR.tip * (GR.lean * q.e - (1 - GR.self) * c + sway) - q.b) * 16 - q.bv * 5.5) * dt; q.b += q.bv * dt; q.slip = q.t > .8 && abs(q.b) > 1 ? q.slip + dt : max(0, q.slip - dt * 1.5);
  // he is quick where he stands well in a bend, and slower when he sways
  const lim = Math.sqrt(GR.most / max(1e-3, abs(k), abs(next))), to = min(lim, f > .15 || B.boost && f > -.25 ? GR.go + (B.boost ? GR.boost : 0) + (off < .45 ? min(1, abs(c)) * 3 : 0) - max(0, off - .6) * 6 : f < -.25 ? GR.least * .8 : GR.least + 5); q.v += clamp(to - q.v, -(f < -.25 ? 16 : q.v > lim ? 26 : 2.2) * dt, (B.boost ? 11 : 6.5) * dt) - up * 11 * dt; q.v = clamp(q.v, 6, 41); const was = q.s; q.s += q.v * q.dir * dt; q.tail = q.side || -q.e * .30;
  if (jump) { const away = abs(e) > .35; leave(B, GR.pop + clamp(up * q.v, -4, 5), (away ? sign(e) * max(abs(q.e), abs(e)) : q.e) * GR.aside, true); if (away) B.freeT = B.t + GR.away; return; }
  if (!l.loop && (q.s < 0 || q.s > l.len)) { q.s = clamp(q.s, 0, l.len); L.at(l, q.s, P, D); B.pos.set(P.x + q.off.x, P.y - GR.sink + q.off.y, P.z + q.off.z); return leave(B, clamp(up * q.v, -9, 6) + 2.4, 0); }
  if (q.slip > GR.slip) { const r = sign(q.b); B.fell = 1; B.wobV += 9 * r; leave(B, 3.4, r * 4.2); B.freeT = B.t + 1.3; return; }
  L.at(l, q.s + q.v * .5 * q.dir, U, F); L.at(l, q.s, P, D); const w = q.dir > 0 ? atan2(D.x, D.z) : atan2(-D.x, -D.z); q.off.multiplyScalar(Math.exp(-13 * dt)); B.yaw += wrap(w - B.yaw) * (1 - Math.exp(-20 * dt)); q.way = hypot(U.x - P.x, U.z - P.z) > 3 ? atan2(U.x - P.x, U.z - P.z) : w; B.vel.set(D.x * q.v * q.dir, 0, D.z * q.v * q.dir); B.v = q.v; B.slip = 0; B.ground = P.y - GR.sink; B.water = false;
  // something stands on it: he hops off to the freer side
  a.set(P.x + q.off.x, P.y + 1.0, P.z + q.off.z); const x = a.x, z = a.z; if (B.ph.push(a, .30) && hypot(a.x - x, a.z - z) > .05) { const r = -(a.x - x) * cos(B.yaw) + (a.z - z) * sin(B.yaw); q.v *= .75; q.s = was; B.wobV += 8 * sign(r || 1); B.hit = 7; return leave(B, 6.5, sign(r || 1) * 5); }
  B.pos.set(P.x + q.off.x, P.y - GR.sink + q.off.y, P.z + q.off.z); B.e = ease(B.e, clamp(c * .75 + q.e * .8 + q.b * .3 + sin(q.t * 3.1) * .06, -1.25, 1.25), 9, dt); B.lean = ease(B.lean, B.e * .4, 9, dt); B.load = ease(B.load, min(1, .45 + abs(c) * .45 + sin(q.t * 2.3) * .08), 9, dt); if (off > .6) B.wobV += sin(q.t * 15) * (off - .6) * 60 * dt; B.slope = ease(B.slope, abs(q.tail) > .8 ? 0 : clamp(up, -.6, .6), 10, dt); B.pitch = .10; B.bobV += (-B.bob * 60 - B.bobV * 7) * dt; B.bob += B.bobV * dt;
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
