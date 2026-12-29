// A long ride on several rails that run beside each other: now one ends, now something is in the way or comes towards him, and he has to be on another one by then. Left and right change the rail, one push for one rail; jump and duck are for what lies low and what hangs low.
// Whoever fails falls off and stands at the start of the ride again at once; it costs nothing, and what he has picked up stays his. After a few tries it gets slower, and in the end the game changes the rail for him where he must.
// A place gives its rides as `runs: [...]` (src/places/rides/). Everything is measured in metres along the middle of the way: u, and `off` to the right of it.
//   way: points of the middle. rails: [[u, off], ...] each, the first is where he gets on, the one with `last` is where he gets off. pace: [[u, metres a second], ...]
//   things: { k, on: number of the rail, u }: 'low' (jump), 'bar' (duck), 'block' (change), 'cart' (comes towards him and meets him at u, change), 'gift' (a balloon to jump for), 'washers' (from u to `to`; high: he has to jump for them)
import * as THREE from 'three'; import { Rail } from './rail.js'; import { BACK } from './both.js';
const V3 = THREE.Vector3, { min, max, abs, sign, hypot, atan2, sin, PI } = Math, clamp = (x, a, b) => min(b, max(a, x)), a = new V3(), b = new V3(), n = new V3(), sm = x => x * x * (3 - 2 * x);
export const R = {
  hop: .36, wait: .62, soon: 1.6,         // seconds a change of rail takes, the longest he flies when the other rail is only about to begin, and how early a jump that way still means the rail
  far: 8.5, up: 1.15,          // how far off the other rail may be, and how high he goes over
  late: .20, keep: .45,        // so long he can still hop after the end of a rail, and so long a push counts before there is a rail
  jump: 8.6, fall: 26, duck: .55, low: .5,   // the jump on the rail; how long one press ducks at least; how high he must be over what lies low
  half: { low: .5, bar: .5, block: .7, cart: 1.6 }, cart: .5, seen: 115, near: 1.5,   // half as long as each is; a cart goes so many metres for each of his, sets out so far ahead of him, and sounds its horn again so many seconds before they meet
  ease: [[3, .9], [5, .8], [7, .72]], help: 6,   // after so many tries so much of the pace, and from when on the game hops for him
  back: 17, off: .75, open: .3,         // seconds he falls, and in which the picture opens again
};
const line = (K, u) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < u) i++; if (K.length < 2) return K[0][1]; const [u0, x] = K[i], [u1, y] = K[i + 1], k = clamp((u - u0) / (u1 - u0 || 1), 0, 1); return x + (y - x) * sm(k); };
// one of the rails: like any other, and it knows where it is along the way
class Side extends Rail {
  constructor(S, q, id) { const K = q.k, u0 = K[0][0], u1 = min(K.at(-1)[0], S.len), m = Math.ceil((u1 - u0) / 1.5), P = []; for (let i = 0; i <= m; i++) P.push(put(S, u0 + (u1 - u0) * i / m, line(K, u0 + (u1 - u0) * i / m)).toArray()); super(P, id, m * 8); this.K = K; this.u0 = u0; this.u1 = u1; this.last = !!q.last; const L = this.L = [0]; for (let i = 1; i <= m; i++) L.push(L[i - 1] + hypot(...P[i].map((v, k) => v - P[i - 1][k]))); this.m = m; }
  side(u) { return line(this.K, u); }
  s(u) { const x = clamp((u - this.u0) / (this.u1 - this.u0), 0, 1) * this.m, i = min(this.m - 1, x | 0); return (this.L[i] + (this.L[i + 1] - this.L[i]) * (x - i)) * this.len / this.L[this.m]; }
  u(s) { const w = s * this.L[this.m] / this.len; let i = 0; while (i < this.m - 1 && this.L[i + 1] < w) i++; return this.u0 + (this.u1 - this.u0) * (i + clamp((w - this.L[i]) / (this.L[i + 1] - this.L[i] || 1), 0, 1)) / this.m; }
}
const put = (S, u, off, o = new V3()) => { S.at(u, o); S.dir(u, n); const l = hypot(n.x, n.z) || 1; o.x -= n.z / l * off; o.z += n.x / l * off; return o; };
// the way and the rails of one ride: the same for the rules, the drawing and the checks
export function lay(q) { if (q.laid) return q.laid; const way = new Rail(q.way, q.id, 6000); return q.laid = { way, sides: q.rails.map((r, i) => new Side(way, r, `${q.id}:${i}`)) }; }
// masts that carry the line: masts: [[u, off, y of the ground], ...], and what keeps him from walking through those that stand where he can get to
export const masts = q => (q.masts || []).map(([u, off, y]) => { const { way } = lay(q), p = put(way, u, off); way.dir(u, n); return { u, off, foot: new V3(p.x, y, p.z), y: p.y, yaw: atan2(n.x, n.z) }; });
export const posts = q => ({ k: 'walls', p: [0, 0, 0], a: 0, w: masts(q).filter(m => m.foot.y > 1).flatMap(({ foot: { x, y, z } }, i, L, r = .26) => [[x - r, z - r, x + r, z - r], [x + r, z - r, x + r, z + r], [x + r, z + r, x - r, z + r], [x - r, z + r, x - r, z - r]].map(w => [...w, y - .1, 6])) });
export class Ride {
  constructor(G, q) {
    const { way, sides: S } = lay(q), sides = S.map(r => Object.assign(Object.create(r), { ride: this })); /* laid out once for the place, but who rides on them is this game's */ this.G = G; this.q = q; this.id = q.id; this.way = way; this.sides = sides; this.tries = 0; this.u = 0; this.auto = false;
    G.rails.push(...sides);
    this.things = q.things.filter(t => t.k !== 'washers').map(t => ({ ...t, r: sides[t.on], up: true, ride: true, p: this.over(sides[t.on], t.u), s: sides[t.on].s(t.u) })); /* what is to be jumped looks as on any other rail of the place */ G.obst.push(...this.things.filter(t => t.k === 'low')); this.washers = []; for (const t of q.things) if (t.k === 'washers') for (let u = t.u; u <= t.to + .01; u += t.step || 3) this.washers.push({ u, r: sides[t.on], y: t.high ? .75 + 1.1 * sin(PI * (u - t.u) / (t.to - t.u)) : .75, got: false });
    for (const w of this.washers) { w.p = this.over(w.r, w.u); w.p.y += w.y; }
  }
  over(r, u, o = new V3()) { return put(this.way, u, r.side(u), o); }
  // where a cart is while he is at u: always so that they meet at its place, however fast he is
  cart(t, u = this.u) { return t.u + (t.u - u) * R.cart; }
  pace() { let k = 1; for (const [t, e] of R.ease) if (this.tries >= t) k = e; const P = this.q.pace; let i = 0; while (i < P.length - 2 && P[i + 1][0] < this.u) i++; const [u0, x] = P[i], [u1, y] = P[i + 1]; return (x + (y - x) * clamp((this.u - u0) / (u1 - u0), 0, 1)) * k; }
  // the rail he gets to when he hops now: d = 1 to the right, -1 to the left
  beside(r, u, off, d, v) {
    let best = null; for (const o of this.sides) { if (o === r) continue; const t = max(R.hop, (o.u0 + 1 - u) / v), w = u + v * t; if (t > R.wait || w > o.u1 - (o.last ? 6 : 2)) continue; const x = (o.side(w) - off) * d; if (x < 1 || x > R.far || best && best.x <= x) continue; best = { r: o, x, t }; } return best;
  }
  // a rail on that side that he can only just not reach yet: whoever presses too early for it stays on
  soon(q, d) { const x = q.r.side(q.u); return this.sides.some(o => o !== q.r && o.u0 > q.u && o.u0 - q.u < q.v * R.soon && (o.side(o.u0) - x) * d > 1 && (o.side(o.u0) - x) * d < R.far); }
  step(H, q, dt, I) {
    const G = this.G; if (q.u === undefined) { q.u = q.r.u(q.s); q.arm = false; q.want = q.wantT = q.duck = q.held = q.over = q.wob = 0; q.open = 1; for (const t of this.things) { if (t.k !== 'gift') t.up = true; t.on_ = 0; } } this.u = q.u; if (q.open < 1) q.open = min(1, q.open + dt / R.open);
    if (q.fall) return this.down(H, q, dt); if (q.w < 0) return this.back(H, q, dt, I);
    q.v += (this.pace() - q.v) * min(1, dt * 1.4); const was = q.u; q.u += q.v * dt; this.u = q.u; this.way.dir(q.u, n); const l = hypot(n.x, n.z) || 1, nx = n.x / l, nz = n.z / l, right = I.z * nx - I.x * nz, back = -(I.x * nx + I.z * nz);
    // ---- one push to the side is one rail over. Whoever goes on holding gets on to the next one after a while
    if (abs(right) < .35) { q.arm = true; q.held = 0; } else if (abs(right) > .55 && !q.arm && !q.hop && (q.held += dt) > .5) { q.arm = true; q.held = 0; } if (q.arm && abs(right) > .55) { q.arm = false; q.want = sign(right); q.wantT = R.keep; q.held = 0; } if (q.wantT > 0 && (q.wantT -= dt) <= 0) q.want = 0;
    // off it for good: jump to a side where no other rail is and none is about to begin, or a second jump on the way up
    const off = q.hop || q.want || q.u >= q.r.u1 ? null : H.offRail(q, nx, nz, I), d = sign(right); if (off && !(off === 'side' && abs(right) > .35 && (this.beside(q.r, q.u, q.r.side(q.u), d, q.v) || this.soon(q, d)))) return H.leap(q, nx, nz, I, off);
    if (I.jump && !q.want && abs(right) > .35 && this.beside(q.r, q.u, q.r.side(q.u), sign(right), q.v)) { q.want = sign(right); q.wantT = R.keep; q.arm = false; } else if (I.jump) H.buf = .2; else H.buf = max(0, H.buf - dt);
    if (I.low || I.crouch || back > .75 && abs(right) < .4) q.duck = max(q.duck, R.duck); else q.duck = max(0, q.duck - dt);
    const end = q.u >= q.r.u1 && !q.hop; if (this.tries >= R.help && !q.hop && !q.want) this.lead(q);
    if (q.want && !q.hop) { const o = this.beside(q.r, q.u, q.r.side(q.u), q.want, q.v); if (o) { q.hop = { t: 0, len: o.t, from: q.r, y: q.y, d: q.want }; q.r = o.r; q.want = q.wantT = 0; q.y = q.vy = 0; H.buf = 0; q.over = 0; H.emit('jump', { kind: 'rail' }); H.emit('whoosh', {}); } }
    if (q.y <= 0 && H.buf > 0 && !q.hop && !end) { q.vy = R.jump; q.y = .01; q.duck = 0; H.buf = 0; H.emit('jump', { kind: 'rail' }); } if (q.y > 0) { q.vy -= (q.duck > 0 ? 60 : R.fall) * dt; q.y = max(0, q.y + q.vy * dt); if (q.y === 0) H.emit('clack', {}); }
    // ---- where he is now
    const r = q.r; q.s = r.s(q.u); let k = 1; if (q.hop) { const h = q.hop; h.t += dt; k = min(1, h.t / h.len); put(this.way, q.u, h.from.side(min(q.u, h.from.u1)), a); put(this.way, q.u, r.side(q.u), b); H.pos.copy(a).lerp(b, sm(k)); H.pos.y += .05 + h.y * (1 - k) + sin(k * PI) * R.up; if (k >= 1) { q.hop = null; H.emit('clack', {}); } } else { put(this.way, q.u, r.side(min(q.u, r.u1)), H.pos); H.pos.y += .05 + q.y; }
    H.yaw = atan2(nx, nz); H.side = -right; q.lean += (right * .5 * (q.hop ? 1.6 : 1) - q.lean) * min(1, dt * 7); H.vel.set(nx * q.v, 0, nz * q.v); q.wob = max(0, q.wob - dt);
    // ---- the end of a rail
    if (r.last && q.u >= r.u1 - .3 && !q.hop) { H.rail = null; H.leave('jump'); H.jumps = 1; H.vel.set(nx * 8.5, 7.5, nz * 8.5); H.emit('jump', { kind: 'jump' }); this.tries = 0; if (!G.done.has('ride:' + this.id)) { G.done.add('ride:' + this.id); G.emit('ridden', { id: this.id, p: H.pos.clone() }); } return; }
    if (end && !q.hop) { q.over += dt; H.pos.y -= q.over * q.over * 13; if (q.over > R.late) return this.fail(H, q, 'end'); }
    // ---- what is on the rails
    for (const t of this.things) {
      if (!t.up) continue; const on = q.hop ? (k > .7 ? t.r === r : k < .25 && t.r === q.hop.from) : t.r === r; if (t.k === 'cart') { const c = this.cart(t, q.u), left = t.u - q.u; if (!t.on_ && left < R.seen / (1 + R.cart) && c < t.r.u1 - 1.6) { t.on_ = 1; G.emit('ridecart', { t }); } else if (t.on_ === 1 && left < q.v * R.near) { t.on_ = 2; G.emit('ridecart', { t, near: true }); } const c0 = this.cart(t, was); if (on && c - R.half.cart < q.u && c0 + R.half.cart > was) return this.fail(H, q, t.k, t); continue; }
      if (!on) continue; if (t.k === 'gift') { if (abs(t.u - q.u) < 1.3 && q.y > .35) { t.up = false; G.emit('gift', { p: t.p.clone().setY(t.p.y + 2.5) }); G.pay(t.p.clone().setY(t.p.y + 2.5), 24); } continue; }
      if (q.u + .1 < t.u - R.half[t.k] || was > t.u + R.half[t.k]) continue; if (t.k === 'low' ? q.y > R.low : t.k === 'bar' ? q.duck > 0 && q.y < .25 : false) continue;
      // what he only stumbles over costs him his balance: once is all right, twice in a row is not
      if (t.k !== 'block' && !q.wob) { t.up = false; q.wob = 5; q.v *= .72; q.lean = (q.lean < 0 ? -1 : 1) * 1.1; G.emit('ridehit', { t, p: H.pos.clone() }); } else return this.fail(H, q, t.k, t);
    }
    for (const w of this.washers) if (!w.got && w.r === r && abs(w.u - q.u) < 1 && (q.hop ? k > .6 : abs(w.y - .75 - q.y) < .8)) { w.got = true; G.take({ k: 'money', v: this.q.worth || 3, p: w.p }); }
  }
  // back the way he came: nothing is in the way and nothing comes towards him, and where a rail ends the line changes by itself
  back(H, q, dt, I) {
    q.v += (R.back - q.v) * min(1, dt * 1.4); q.u -= q.v * dt; this.u = q.u; for (const t of this.things) if (t.k === 'low' && t.u < q.u && t.u > q.u - 12) t.up = false; this.way.dir(q.u, n).negate(); const l = hypot(n.x, n.z) || 1, nx = n.x / l, nz = n.z / l, first = this.sides[0], off = q.hop ? null : H.offRail(q, nx, nz, I); if (off) return H.leap(q, nx, nz, I, off);
    H.buf = I.jump ? .2 : max(0, H.buf - dt); if (q.y <= 0 && H.buf > 0 && !q.hop) { q.vy = R.jump; q.y = .01; H.buf = 0; H.emit('jump', { kind: 'rail' }); } if (q.y > 0) { q.vy -= R.fall * dt; q.y = max(0, q.y + q.vy * dt); if (q.y === 0) H.emit('clack', {}); }
    if (!q.hop && q.r !== first && q.u - q.r.u0 < q.v * R.hop + 2) { const w = q.u - q.v * R.hop, x = q.r.side(q.u); let o = null; for (const e of this.sides) if (e !== q.r && e.u0 < q.r.u0 && w > e.u0 && w < e.u1 && (!o || abs(e.side(w) - x) < abs(o.side(w) - x))) o = e; if (o) { q.hop = { t: 0, len: R.hop, from: q.r, y: q.y, d: 1 }; q.r = o; q.y = q.vy = 0; H.emit('jump', { kind: 'rail' }); H.emit('whoosh', {}); } }
    const r = q.r; q.s = r.s(q.u); if (q.hop) { const h = q.hop, k = min(1, (h.t += dt) / h.len); put(this.way, q.u, h.from.side(max(q.u, h.from.u0)), a); put(this.way, q.u, r.side(q.u), b); H.pos.copy(a).lerp(b, sm(k)); H.pos.y += .05 + h.y * (1 - k) + sin(k * PI) * R.up; if (k >= 1) { q.hop = null; H.emit('clack', {}); } } else { put(this.way, q.u, r.side(max(q.u, r.u0)), H.pos); H.pos.y += .05 + q.y; }
    H.yaw = atan2(nx, nz); H.side = 0; q.lean += (0 - q.lean) * min(1, dt * 7); H.vel.set(nx * q.v, 0, nz * q.v); if (q.u <= r.u0 + .3 && !q.hop) { H.rail = null; H.leave('jump'); H.jumps = 1; H.vel.set(nx * BACK.out, BACK.up, nz * BACK.out); H.emit('jump', { kind: 'jump' }); }
  }
  // too many tries: just before he has to, it hops for him
  lead(q) { const r = q.r, u = q.u, near = this.things.find(t => t.up && t.r === r && (t.k === 'block' || t.k === 'cart') && t.u - 2 > u && t.u - u < q.v * .75), end = !r.last && r.u1 - u < q.v * .7; if (!near && !end) return; const ok = [1, -1].map(d => [d, this.beside(r, u, r.side(u), d, q.v)]).filter(([, o]) => o && !this.things.some(t => t.up && t.r === o.r && (t.k === 'block' || t.k === 'cart') && t.u > u && t.u - u < q.v * 1.6)); if (ok.length) { q.want = ok[0][0]; q.wantT = R.keep; } }
  fail(H, q, why, t) { const s = why === 'end' ? 0 : -1; q.fall = { t: 0, why, v: H.vel.clone().multiplyScalar(why === 'end' ? .8 : .25), up: why === 'end' ? 0 : 5, p: H.pos.clone(), turn: s }; q.hop = null; this.tries++; this.G.emit('rideoff', { p: H.pos.clone(), why, t }); }
  down(H, q, dt) { const f = q.fall; f.t += dt; f.up -= 24 * dt; H.pos.addScaledVector(f.v, dt); H.pos.y += f.up * dt; H.vel.copy(f.v).setY(f.up); if (f.t >= R.off) this.again(H); }
  again(H) {
    for (const t of this.things) { if (t.k !== 'gift') t.up = true; t.on_ = 0; } const r = this.sides[0]; H.ride(r, r.s(r.u0 + 3)); const q = H.rail; q.v = 9; q.u = r.u0 + 3; q.arm = false; q.want = q.wantT = q.duck = q.held = q.over = q.wob = 0; q.open = 0; put(this.way, q.u, r.side(q.u), H.pos); H.pos.y += .05; this.way.dir(q.u, n); H.yaw = atan2(n.x, n.z); H.vel.set(n.x * q.v, 0, n.z * q.v); this.u = q.u; this.G.emit('rideagain', {});
  }
}
