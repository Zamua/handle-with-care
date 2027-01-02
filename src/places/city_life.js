// Who and what is on the move in the city: cars round every block, cars in the air over the avenues, the train on its beam, people on the pavements, on benches and in cafés. No drawing here.
import { dodge } from '../sim/dodge.js'; import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import POSTS from './city/posts.js';
const V3 = THREE.Vector3, { sin, cos, PI, min, max, abs, hypot, atan2, floor } = Math, wrap = d => atan2(sin(d), cos(d)), O = { x: 0, z: 0, yaw: 0 };
// the same numbers every time, so the city is the same city tomorrow
export const dice = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// round a block with the block on the right hand: whoever drives on the right never crosses anybody's way
const Q = [0, 0, 0];
export class Round {
  constructor(x, z, a, b, r) { this.x = x; this.z = z; this.a = a; this.b = b; this.r = r; const L = [2 * (b - r), 2 * (a - r)], A = r * PI / 2; this.L = L; this.A = A; this.len = 2 * (L[0] + L[1]) + 4 * A; }
  // out: further to the left, away from the block
  at(s, out = 0, o = O) {
    s = (s % this.len + this.len) % this.len; let k = 0; while (k < 3 && s >= this.L[k & 1] + this.A) { s -= this.L[k & 1] + this.A; k++; } const l = this.L[k & 1], { a, b, r } = this, D = [[0, -1], [1, 0], [0, 1], [-1, 0]][k], P = [[-a, b - r], [-a + r, -b], [a, -b + r], [a - r, b]][k], rx = -D[1], rz = D[0];
    if (s <= l) { o.x = this.x + P[0] + D[0] * s - rx * out; o.z = this.z + P[1] + D[1] * s - rz * out; o.yaw = atan2(D[0], D[1]); } else { const t = (s - l) / r, q = r + out, c = cos(t), n = sin(t); o.x = this.x + P[0] + D[0] * l + rx * r - rx * q * c + D[0] * q * n; o.z = this.z + P[1] + D[1] * l + rz * r - rz * q * c + D[1] * q * n; o.yaw = atan2(D[0] * c + rx * n, D[1] * c + rz * n); } return o;
  }
}
// along a closed line of points
export class Ring { constructor(P) { this.P = P; this.S = [0]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; this.S.push(this.S[i] + hypot(b[0] - a[0], b[1] - a[1])); } this.len = this.S.at(-1); }
  at(s, o = O) { s = (s % this.len + this.len) % this.len; let a = 0, b = this.P.length; while (b - a > 1) { const m = a + b >> 1; if (this.S[m] <= s) a = m; else b = m; } const p = this.P[a], q = this.P[(a + 1) % this.P.length], k = (s - this.S[a]) / (this.S[a + 1] - this.S[a]); o.x = p[0] + (q[0] - p[0]) * k; o.z = p[1] + (q[1] - p[1]) * k; o.yaw = atan2(q[0] - p[0], q[1] - p[1]); return o; } }
export const SIZE = { car: [1.95, 1.42, 4.0], taxi: [1.95, 1.5, 4.0], sport: [1.95, 1.2, 4.2], van: [1.95, 2.0, 4.9], bus: [2.5, 3.06, 9.7], train: [2.9, 2.75, 11] }, WHO = ['local', 'clerk', 'sailor', 'baker', 'elder', 'child', 'fisher', 'singer', 'keeper'];
const PAINT = [[.95, .96, 1], [.98, .42, .34], [.22, .62, .72], [1, .72, .30], [.36, .38, .52], [.94, .62, .74], [.55, .78, .60], [.16, .18, .26], [.70, .60, .92]], LANE = 2.7;
// the post drones fly round a block, over its lane, each on a route of its own that dev/city-flights.mjs has found free (posts.js). lane: how far the lane lies from the block, turn: how round they go at a corner, r: how much room one needs with its parcel, size: how big it is drawn
export const FLY = { lane: LANE, turn: 5.5, r: 1.0, size: 1.2, each: 2, bob: .15 };
// where the street is narrow the cars of a block keep a little further out: { block: metres }. ASIDE: what stands in a lane, they squeeze past it, and no bus goes there: { block: [where along the way, half its length, how far out] }. Checked by dev/city-flights.mjs street
const OUT = { 1: .3, 5: .5, 9: .3, 17: .5, 25: .4, 29: .3, 33: .6 }, ASIDE = { 13: [10, 8, -1.35] }, EASE = 15;
export class Lane extends Round {
  constructor(i, ...a) { super(...a); this.out = OUT[i] || 0; this.aside = ASIDE[i]; }
  car(s, o) { const A = this.aside; if (!A) return this.at(s, this.out, o); let d = ((s - A[0]) % this.len + this.len) % this.len; if (d > this.len / 2) d -= this.len; const k = max(0, min(1, (A[1] + EASE - abs(d)) / EASE)); this.at(s, this.out + A[2] * k * k * (3 - 2 * k), o); if (k > 0 && k < 1) o.yaw += Math.atan(-Math.sign(d) * A[2] * 6 * k * (1 - k) / EASE); return o; }
}
export class Life {
  constructor(ph, e, spots, lifts = []) {
    this.lifts = lifts;    this.e = e; this.Y = e.p[1]; const q = dice(77), pick = L => L[floor(q() * L.length)]; this.t = 0; this.ph = ph; this.loops = []; this.walk = []; this.talk = []; this.sit = [];
    e.blocks.forEach(([x, z, w, d, k], i) => {
      const L = new Lane(i, x, z, w / 2 + LANE, d / 2 + LANE, 5.5), C = []; const n = i % 4 === 1 ? 3 : 4; for (let j = 0; j < n; j++) { const kind = j === 0 && i % 4 === 1 ? 'bus' : pick(['car', 'car', 'taxi', 'van', 'sport', 'car']); C.push({ L, kind, s: L.len * (j + .5 * q()) / n, v: 8, go: kind === 'bus' ? 7 : 8.5 + q() * 1.5, x: 0, z: 0, yaw: 0, col: kind === 'taxi' ? [1, .80, .22] : kind === 'bus' ? pick([[.96, .36, .32], [.20, .66, .70]]) : pick(PAINT), half: SIZE[kind][2] / 2 }); } if (L.aside) for (const c of C) if (c.kind === 'bus') { c.kind = 'van'; c.half = SIZE.van[2] / 2; } C.sort((a, b) => a.s - b.s); this.loops.push({ L, C, x, z, r: hypot(w, d) / 2 + 6 });
      // the pavement is five metres wide; trees and lamps stand by the kerb, shops have the other side
      const P = new Round(x, z, w / 2, d / 2, 2.2), m = k === 'P' ? 10 : k === 'C' || k === 'K' ? 16 : 14; for (let j = 0; j < m; j++) { const who = pick(WHO), dir = q() < .5 ? 1 : -1, size = .92 + q() * .16; this.walk.push({ P, who, s: q() * P.len, dir, v: (who === 'child' ? 1.0 : who === 'elder' ? .75 : 1.15) + q() * .45, out: -(dir > 0 ? 2.5 + q() * .8 : 3.4 + q() * .55), off: q(), size, tint: this.tint(q), side: 0, x, z, yaw: 0 }); const W = this.walk.at(-1); if (who !== 'child' && j % 5 === 2) for (let c = 0; c < (j % 10 === 2 ? 2 : 1); c++) this.walk.push({ ...W, who: 'child', of: W, out: W.out + (c ? dir > 0 ? -.62 : 1.2 : .62), size: .74 + q() * .14, tint: this.tint(q), off: q() }); }
      for (let j = 0; j < 4; j++) { const s = q() * P.len, o = P.at(s, -3.1, {}), a = q() * 6.28, three = q() < .35 ? 3 : 2; for (let h = 0; h < three; h++) { const w = a + h * 2 * PI / three, r = three > 2 ? .72 : .55; this.talk.push({ who: pick(WHO), x: o.x + sin(w) * r, y: this.Y + .16, z: o.z + cos(w) * r, yaw: w + PI, clip: h === 0 ? 'talk' : 'stand', off: q(), size: .92 + q() * .16, tint: this.tint(q), turn: h, group: this.talk.length - h, till: 0 }); } }
    });
    for (const [x, y, z, a] of spots?.bench || []) for (const s of [-.52, .5]) if (q() < .36) { const w = a * PI / 180; this.sit.push(this.person(q, x + cos(w) * s, y, z - sin(w) * s, w)); }
    for (const [x, y, z, a] of spots?.cafe || []) for (const b of [40, 215]) if (q() < .5) { const w = (a + b) * PI / 180; this.sit.push(this.person(q, x + sin(w) * .85, y, z + cos(w) * .85, w + PI)); }
    for (const [x, y, z, a] of spots?.stall || []) { const w = a * PI / 180; this.talk.push({ ...this.person(q, x - sin(w) * 1.15, y, z - cos(w) * 1.15, w), clip: 'talk' }); for (const s of [-.6, .6]) if (q() < .55) this.talk.push({ ...this.person(q, x + sin(w) * 1.5 + cos(w) * s, y, z + cos(w) * 1.5 - sin(w) * s, w + PI + s * .4), clip: 'stand' }); }
    for (const [x, y, z, a, clip] of spots?.folks || []) this.talk.push({ ...this.person(q, x, y, z, a * PI / 180), clip });
    // over the avenues the air is a street as well, a level for each direction of the compass
    this.sky = []; for (const [L, ns] of [[e.ax, 1], [e.az, 0]]) for (const [i, [c, w]] of L.entries()) if (i % 2 || w > 20) for (const dir of [1, -1]) this.sky.push({ ns, c: c - (ns ? dir : -dir) * w * .2, dir, y: this.Y + (ns ? 25 + i % 3 * 4 : 37.5 + i % 3 * 5), v: 20 + q() * 9, gap: 52 + q() * 26, s0: q() * 500, seed: i * 7 + dir }); this.paint = PAINT;
    this.posts = POSTS.filter(r => e.blocks[r[0]]).flatMap((r, i) => { const b = e.blocks[r[0]], L = new Round(b[0], b[1], b[2] / 2 + FLY.lane, b[3] / 2 + FLY.lane, FLY.turn), v = 3.4 + i * 7 % 5 * .5; return Array.from({ length: FLY.each }, (_, k) => ({ r, L, v, dir: i % 3 === 1 ? -1 : 1, s0: L.len * (k / FLY.each + i * .37 % 1), i: i * 3 + k })); });
    this.ring = new Ring(e.mono); this.trains = [0, .5].map(k => ({ s: k * this.ring.len, v: 13 })); this.pool = {}; this.solid(ph);
  }
  // where a drone is at that time
  post(d, t, o) { d.L.at(d.s0 + d.dir * d.v * t, d.r[1], o); if (d.dir < 0) o.yaw += PI; o.y = this.Y + d.r[2] + sin(t * 1.7 + d.i) * FLY.bob; return o; }
  tint(q) { const a = .86 + q() * .2; return [a + q() * .12, a + q() * .1, a + q() * .12]; }
  person(q, x, y, z, yaw) { return { who: WHO[floor(q() * WHO.length)], x, y, z, yaw, off: q(), size: .94 + q() * .12, tint: this.tint(q) }; }
  // past what stands in the way on the pavement
  round(o) { Q[0] = o.x; Q[1] = this.Y; Q[2] = o.z; dodge(this.past, Q); o.x = Q[0]; o.z = Q[2]; return o; }
  around(L) { this.past = L; if (L) for (const o of this.talk) this.round(o); }
  // what is near him is solid: he can stand on a roof and be driven about
  solid(ph) { for (const [k, n] of [['car', 7], ['van', 3], ['bus', 2], ['train', 6]]) { const [w, h, l] = SIZE[k]; this.pool[k] = Array.from({ length: n }, (_, i) => { const m = new Mover('t:' + k + i, w, h, l, 11); m.on = false; m.full = true; ph.movers.push(m); return m; }); } }
  keep = [];      // where nobody walks: { x, z, r }
  step(dt, H, board) {
    this.t += dt; const p = H.pos, near = {}; const put = (k, o, y, v, d) => { (near[k] ??= []).push({ o, y, v, d }); };
    for (const l of this.loops) { const n = l.C.length, on = hypot(p.x - l.x, p.z - l.z) < l.r + 60; for (let i = 0; i < n; i++) { const c = l.C[i], b = l.C[(i + 1) % n], gap = ((b.s - c.s) % c.L.len + c.L.len) % c.L.len - c.half - b.half; let to = min(c.go, max(0, (gap - 2.5) * .9));
      if (on) { const s = sin(c.yaw), k = cos(c.yaw), far = q => { const x = q.x - c.x, z = q.z - c.z, a = x * s + z * k - c.half, side = x * k - z * s; return abs(q.y - this.Y) < 1.3 && a > -.5 && a < 11 && abs(side) < 1.75 ? a : 99; }, d = min(H.gnd?.mover?.car === c ? 99 : far(p), board ? far(board.pos) : 99); if (d < 90) { to = min(to, max(0, (d - 1.6) * 1.1)); if (to < .3 && c.v < 1) { c.wait = (c.wait || 0) + dt; if (c.wait > 1.5) { c.wait = -3 - (i * 7 % 5); this.honk = c; } } } }
      c.v += max(-dt * 14, min(dt * 3.5, to - c.v)); c.s += c.v * dt; if (c.s > c.L.len) c.s -= c.L.len; c.L.car(c.s, c); if (on) { const d = hypot(c.x - p.x, c.z - p.z); if (d < 26) put(c.kind === 'van' || c.kind === 'bus' ? c.kind : 'car', c, this.Y + SIZE[c.kind][1], c.v, d); } } }
    for (const t of this.trains) { t.s = (t.s + t.v * dt) % this.ring.len; t.cars = [0, 1, 2].map(i => { const a = this.ring.at(t.s - i * 11.6 - 5, {}), b = this.ring.at(t.s - i * 11.6 + 5, {}); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, yaw: atan2(b.x - a.x, b.z - a.z) }; }); for (const c of t.cars) { const d = hypot(c.x - p.x, c.z - p.z); if (d < 30) put('train', c, this.e.my + SIZE.train[1], t.v, d); } }
    for (const k in this.pool) { const L = (near[k] || []).sort((a, b) => a.d - b.d); this.pool[k].forEach((m, i) => { const q = L[i]; m.on = !!q; if (!q) { m.car = null; return; } m.car = q.o; m.pos.set(q.o.x, q.y, q.o.z); m.yaw = q.o.yaw; m.vel.set(sin(q.o.yaw) * q.v, 0, cos(q.o.yaw) * q.v); }); }
    // on foot. They go round him, and jump out of the way of the board
    const fast = board?.rider && board.v > 7, X = fast ? board.pos : p; for (const w of this.walk) { w.s = w.of ? w.of.s - w.dir * .12 : w.s + w.dir * w.v * dt; if (abs(w.x - X.x) > 14 && abs(w.x - X.x) < 9e3 && this.t - (w.seen || 0) < .25) continue; w.seen = this.t; w.P.at(w.s, w.out + w.side, w); if (this.past) this.round(w); if (w.dir < 0) w.yaw += PI;
      const dx = w.x - X.x, dz = w.z - X.z, d = hypot(dx, dz), R = fast ? 5.5 : 1.5; let to = 0; if (d < R && abs(X.y - this.Y) < 2) { const lx = cos(w.yaw) * w.dir, lz = -sin(w.yaw) * w.dir, side = dx * lx + dz * lz; to = (side >= 0 ? 1 : -1) * (R - abs(side)) * (fast ? .5 : .8); } for (const l of this.lifts) if (hypot(w.x - l.p.x, w.z - l.p.z) < 4.6) to = -w.out - 1.1; for (const l of this.keep) if (hypot(w.x - l.x, w.z - l.z) < l.r + 1.6) to = -w.out - 1.1; w.side += (to - w.side) * min(1, dt * (fast ? 9 : 5)); w.side = max(-1.2, min(3, w.side)); if (abs(w.side) > .01) w.seen = 0; }
  }
}
