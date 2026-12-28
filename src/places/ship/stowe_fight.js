// The last fight of the great ship: a shell of four layers, and who is in it. Rooms, furniture, hats, suits: each one smaller, quicker and more frightened than the one before. How he thinks; no drawing in here, it also runs in node. stowe_look.js draws him.
// What the fight has about the place lies in war(G): air (what flies to a mark), belts, whirl, hats, trio (the three great hats), dome (the copper that shuts over the last shell)
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { MAG } from '../../sim/tilt.js'; import { turn, wrap } from '../../sim/hero.js'; import hall from '../hall_rules.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random, round } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x), clamp = (x, l, h) => max(l, min(h, x)), sm = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k));
export const FLOOR = 28, ARENA = 22.5, CHAIR = [0, FLOOR, 24];
// r, h: what one can hit. y: how high the middle of the shell is, R: how big it is, head: how big he himself looks in it, legs: how far out he sets his feet, to: how much of him is left when it comes off, room: how far from the middle he goes, open: seconds he is open for, hit: how big he is to a shot, if not r
export const LAYER = [
  { name: 'rooms', r: 4.7, h: 12.4, mid: 7, aim: [8, 8], y: 7.4, R: 4.9, head: 3.1, legs: 8.4, to: .74, room: 4.5, speed: 3.2, open: 5.4 },
  { name: 'furniture', r: 3.2, h: 8.4, mid: 4.8, aim: [5.4, 5.4], y: 5.0, R: 3.3, head: 2.35, legs: 5.6, to: .47, room: 9, speed: 5, open: 5 },
  { name: 'hats', r: 2.4, h: 6.3, mid: 3.5, aim: [3.9, 3.9], y: 3.65, R: 2.45, head: 2.05, legs: 4.1, to: .25, room: 13.5, speed: 7.6, open: 4.6 },
  { name: 'suits', r: 1.6, h: 3.7, mid: 1.8, aim: [2.0, 5.1], y: 1.7, R: 1.5, head: 1.9, legs: 0, to: 0, room: 15, speed: 7.4, open: 10.5, hit: 2.2 },
];
// what he does, in order. After that he pulls his head in and looks for something that fits. From under the hats he comes out dizzy anyway
// Big he tramples, small he is quick: he darts, leaps and spins, always announced, and after each of them he is out of breath for a moment
const PLAN = [[['stomp', 'belts'], ['throw', 'stomp'], ['belts', 'throw']], [['whirl'], ['charge', 'throw'], ['whirl', 'throw']], [['pounce', 'fan', 'trio'], ['dart', 'jumps', 'fan']], [['dart', 'buttons', 'pounce'], ['spin', 'jumps', 'dart'], ['flee', 'pounce', 'spin']]];
export const DOME = { r: 3.0, top: 1.45, h: 4.4, n: 12, tick: .9, up: .55 }, HAT = { far: 14, T: 1.9 }, TRIO = { r: 8.5, h: 3.4, w: 1.6, swaps: 5, each: .72, wait: 4.2 }, BELT = { L: 12.5, w: 3.6, near: 6.4, v: 6.2, tell: 1.1, on: 6.6, turn: .20 }, WHIRL = { tell: 1.5, on: 6.4, w: .82, winds: 4, R: 13 };
// by layer. dart: n times, tell: seconds before each, v: how fast. leap: n times, crouch, T: in the air, up: how high, r: how wide he lands, lock: from here on (0 to 1) the mark stays. spin: v: how fast, acc: how quickly he comes about, puff: seconds out of breath
export const DART = [, , { n: 2, tell: .95, v: 17, dmg: 8, y: 2.2 }, { n: 3, tell: .78, v: 18, dmg: 7, y: 1.35 }], LEAP = [, , { n: 1, crouch: .55, T: 1.0, up: 2.2, r: 2.9, lock: .3, dmg: 8 }, { n: 2, crouch: .5, T: .95, up: 2.9, r: 2.0, lock: .28, dmg: 7 }], SPIN = { tell: .75, on: 3.0, v: 8.2, acc: 14, dmg: 7, puff: 3.2 }, NEAR = [, , 9, 6.2];
const FITS = ['b9_fit1', 'b9_fit2', 'b9_fit3', 'b9_fit4', 'b9_fit5'];
export const war = G => (G.ship ??= { rooms: [], board: null, dash: null, lifts: [] }).stowe ??= { air: [], belts: [], whirl: null, hats: [], trio: null, dome: null, fit: 0 };
const flat = (p, q) => hypot(p.x - q.x, p.z - q.z), gone = (G, m) => { const i = G.ph.movers.indexOf(m); if (i >= 0) G.ph.movers.splice(i, 1); };
// a point in his own space: x to his left, z ahead
export const own = (f, x, y, z, o = new V3()) => o.set(f.pos.x + cos(f.yaw) * x + sin(f.yaw) * z, f.pos.y + y, f.pos.z - sin(f.yaw) * x + cos(f.yaw) * z);
const inside = (p, r) => { const l = hypot(p.x, p.z); if (l > r) { p.x *= r / l; p.z *= r / l; } return p; };
// ---- things that fly to a mark: whole rooms, wardrobes
function hurl(G, f, to, T, k, r, dmg) { const p = own(f, rnd(-.6, .6) * LAYER[f.lay].R, LAYER[f.lay].y + LAYER[f.lay].R * .7, 0), g = 15; to = inside(to.clone().setY(FLOOR), ARENA - 1); war(G).air.push({ k, p, from: p.clone(), to, v: new V3((to.x - p.x) / T, (to.y - p.y) / T + g * T / 2, (to.z - p.z) / T), g, T, t: 0, r, dmg, spin: rnd(0, 6), n: random() * 8 | 0 }); G.emit('sthurl', { p, k }); }
function air(G, S, dt) { const H = G.hero; for (const q of [...S.air]) { q.t += dt; q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); G.warn(q.to, q.r, clamp(q.t / q.T, 0, 1)); if (q.t < q.T) continue; S.air.splice(S.air.indexOf(q), 1); if (flat(H.pos, q.to) < q.r && H.pos.y - FLOOR < 2.4) G.hurt(q.dmg, q.to, 1.7); G.smash(a.copy(q.to).setY(FLOOR + .5), q.r, { hot: true }); G.emit('stland', { p: q.to.clone(), k: q.k, r: q.r, n: q.n }); } }
// ---- belts out of the doors of his rooms. They run in to him, and swing slowly round
function layBelts(G, f, S, to) { const n = 4; for (let i = 0; i < n; i++) { const w = to + .45 + i * 2 * PI / n; hall.ent(G, { k: 'belt', id: `st:${i}`, p: [0, FLOOR + .14, 0], a: 0, size: [BELT.w, .5, BELT.L], v: BELT.v, boxes: 6.6 }); const b = G.belts.pop(); G.belts.push(b); b.stowe = 1; b.w0 = w; b.m.on = false; for (const q of b.boxes) q.m.on = false; S.belts.push(b); } S.belts.t = 0; S.belts.way = random() < .5 ? -1 : 1; G.emit('stbelts', { on: true }); }
function lift(G, S) { for (const b of S.belts) { gone(G, b.m); for (const q of b.boxes) gone(G, q.m); const i = G.belts.indexOf(b); if (i >= 0) G.belts.splice(i, 1); } S.belts = []; }
function runBelts(G, S, dt) {
  const B = S.belts, f = S.f, H = G.hero; if (!B.length || !f) return; B.t += dt; const on = B.t > BELT.tell, k = clamp(B.t / BELT.tell, 0, 1), out = clamp((B.t - BELT.tell - BELT.on) / .5, 0, 1), turnv = on && !out ? BELT.turn * B.way : 0; B.k = k * (1 - out);
  for (const b of B) {
    b.w0 += turnv * dt; const s = sin(b.w0), c = cos(b.w0), r = BELT.near + BELT.L / 2; b.dx = -s; b.dz = -c; b.yaw = b.m.yaw = wrap(b.w0 + PI); b.p.set(f.pos.x + s * r, FLOOR + .14, f.pos.z + c * r); b.m.on = on && !out; b.m.vel.set(b.dx * b.v + c * turnv * r, 0, b.dz * b.v - s * turnv * r);
    for (const q of b.boxes) { q.m.on = b.m.on && q.s > -b.L / 2 && q.s < b.L / 2 - .2; q.m.yaw = b.yaw; q.m.pos.set(b.p.x + b.dx * q.s + b.dz * q.side, b.p.y + q.h, b.p.z + b.dz * q.s - b.dx * q.side); q.m.vel.copy(b.m.vel); }
  }
  // whoever lets himself be carried all the way in is thrown out again
  if (on && !out && !H.dead && !H.lock && flat(H.pos, f.pos) < BELT.near + .7 && H.pos.y < FLOOR + 2 && G.hurt(11, f.pos, 2.6)) G.emit('stbite', { p: H.pos.clone() });
  if (out >= 1) { lift(G, S); G.emit('stbelts', { on: false }); }
}
// ---- his furniture goes round him low over the floor, and between it warm air rises out of four vents
function blow(G, S, f, to) { const n = [5, 8, 11], L = []; [8.2, 13.6, 18.8].forEach((r, j) => { for (let i = 0; i < n[j]; i++) L.push({ r, w: i * 2 * PI / n[j] + j, k: (i * 3 + j) % 6, way: j & 1 ? -1 : 1 }); }); const V = Array.from({ length: WHIRL.winds }, (_, i) => { const w = to + (i + .12) * 2 * PI / WHIRL.winds; return { k: 'wind', stowe: 1, p: new V3(f.pos.x + sin(w) * 10.9, FLOOR, f.pos.z + cos(w) * 10.9), r: 2.3, h: 10, v: 9, s: 0, a: 0 }; }); for (const v of V) inside(v.p, ARENA - 3).setY(FLOOR); S.whirl = { t: 0, L, V, c: f.pos.clone(), k: 0 }; (G.sky ??= {}).winds?.push(...V); G.emit('stwhirl', { on: true }); }
function still(G, S) { if (!S.whirl) return; if (G.sky?.winds) G.sky.winds = G.sky.winds.filter(w => !w.stowe); S.whirl = null; }
export const chairAt = (W, q, o = new V3()) => o.set(W.c.x + sin(q.w) * q.r, FLOOR + .05, W.c.z + cos(q.w) * q.r);
function whirl(G, S, dt) {
  const W = S.whirl, H = G.hero; if (!W) return; W.t += dt; const on = W.t > WHIRL.tell, end = W.t > WHIRL.tell + WHIRL.on; W.k = clamp(W.k + (end ? -dt * 2 : dt / WHIRL.tell), 0, 1); const v = WHIRL.w * sm((W.t - WHIRL.tell * .5) / 1.2) * W.k;
  for (const q of W.L) { q.w += q.way * v * 11 / (q.r * .5 + 5) * dt; if (on && !end && H.pos.y < FLOOR + 1.25 && !H.dead && flat(chairAt(W, q, a), H.pos) < 1.15 && hypot(a.x, a.z) < ARENA) G.hurt(8, a, 1.6); } if (end && W.k <= 0) { still(G, S); G.emit('stwhirl', { on: false }); }
}
// ---- hats that come back
function toss(G, S, f, n, wide) { for (let i = 0; i < n; i++) S.hats.push({ o: own(f, 0, 0, 1.4), w: f.yaw + (i - (n - 1) / 2) * wide, t: 0, k: i % 4, p: new V3(), side: (i & 1 ? 1 : -1) }); G.emit('stfan', { p: f.pos.clone() }); }
function hats(G, S, dt) { const H = G.hero; for (const q of [...S.hats]) { q.t += dt; const u = q.t / HAT.T, l = sin(u * PI) * HAT.far, s = sin(u * 2 * PI) * 2.2 * q.side; q.p.set(q.o.x + sin(q.w) * l + cos(q.w) * s, FLOOR + .62, q.o.z + cos(q.w) * l - sin(q.w) * s); if (u > 1) { S.hats.splice(S.hats.indexOf(q), 1); continue; } if (!H.dead && flat(q.p, H.pos) < .95 && H.pos.y < FLOOR + .85) G.hurt(7, q.p, 1.2); } }
// ---- three great hats, and he is under one of them. They change places, and then somebody has to look
function trio(G, S, dt) {
  const T = S.trio, f = S.f, H = G.hero; if (!T) return; T.t += dt; const N = TRIO.swaps, u = T.t - 1.1, i = Math.floor(u / TRIO.each);
  if (u > 0 && i < N && i !== T.i) { T.i = i; if (T.sw) T.L.forEach(h => { h.a = h.b; }); const x = random() * 3 | 0, A = T.L[x], B = T.L[(x + 1 + (random() * 2 | 0)) % 3]; T.sw = [A, B]; [A.b, B.b] = [B.a, A.a]; G.emit('stswap', { p: A.p.clone() }); }
  const k = u > 0 && i < N ? sm(u % TRIO.each / (TRIO.each * .92)) : 1; T.L.forEach(h => { const moves = T.sw?.includes(h) && i < N, w0 = h.a * 2 * PI / 3, dw = moves ? wrap((h.b - h.a) * 2 * PI / 3) : 0, w = (moves ? w0 + dw * k : h.b * 2 * PI / 3) + T.w, r = TRIO.r + (moves ? sin(k * PI) * (h === T.sw[0] ? 3.4 : -3.4) : 0); a.set(sin(w) * r, FLOOR, cos(w) * r); h.v = dt > 0 ? flat(a, h.p) / dt : 0; h.p.copy(a); h.m.pos.set(a.x, FLOOR + TRIO.h + (1 - sm(T.t / .6)) * 12, a.z); h.m.on = T.t > .55; if (h.v > 3 && flat(H.pos, h.p) < TRIO.w + 1.0 && H.pos.y < FLOOR + 2) { G.hurt(7, h.p, 1.8); } if (h.m.on && flat(H.pos, h.p) < TRIO.w + .1 && H.pos.y < FLOOR + 2) out(H, h.p, TRIO.w + .35); });
  T.look = u > N * TRIO.each; f.pos.copy(T.L[T.me].p); f.pos.y = FLOOR;
}
function lose(G, S) { if (S.trio) for (const h of S.trio.L) gone(G, h.m); S.trio = null; }
const out = (H, p, r) => { const x = H.pos.x - p.x, z = H.pos.z - p.z, l = hypot(x, z) || 1; if (l < r) { H.pos.x = p.x + x / l * r; H.pos.z = p.z + z / l * r; } };
// ---- the last shell shuts itself with plates of copper. Boots hold on them, and at the top it is open: there he looks out to see whether anybody is still there
const cone = (r, top, h, n) => { const P = [], at = (i, y) => { const w = i / n * 2 * PI, q = y ? top : r; return [sin(w) * q, y ? 0 : -h, cos(w) * q]; }; for (let i = 0; i < n; i++) { const A = at(i, 0), B = at(i + 1, 0), C = at(i + 1, 1), D = at(i, 1); P.push(...A, ...B, ...C, ...A, ...C, ...D, 0, 0, 0, ...D, ...C); } return P; };
function shut(G, S, f) { const m = new Mover('st:dome', DOME.r * 2, DOME.h, DOME.r * 2, MAG, cone(DOME.r, DOME.top, DOME.h, DOME.n)); m.pos.set(f.pos.x, FLOOR + DOME.h, f.pos.z); m.yaw = f.yaw; m.on = false; m.mag = false; G.ph.movers.push(m); S.dome = { m, t: 0, k: 0, soon: false }; G.emit('stdome', { on: true, p: f.pos.clone() }); }
function dome(G, S, dt) { const D = S.dome, H = G.hero; if (!D) return; D.t += dt; if (D.open) { D.k = max(0, D.k - dt / .35); if (D.k <= 0) { gone(G, D.m); S.dome = null; } return; } D.k = min(1, D.k + dt / DOME.up); if (!D.m.on) { out(H, D.m.pos, DOME.r + .55); if (D.k >= 1) D.m.on = D.m.mag = true; } }
function open(G, S) { const D = S.dome; if (!D || D.open) return; D.open = true; D.m.on = D.m.mag = false; G.emit('stdome', { on: false, p: D.m.pos.clone() }); }
export function tidy(G) { const S = war(G); S.air = []; S.hats = []; lift(G, S); still(G, S); lose(G, S); if (S.dome) { gone(G, S.dome.m); S.dome = null; } }
// from above: on the rim of his last shell, or over his furniture in the wind
const above = (G, f) => f.lay === 3 ? G.hero.pos.y > FLOOR + DOME.h - 1.5 : f.lay === 1 && G.hero.pos.y > FLOOR + 4;
export const dress = (f, i) => { const L = LAYER[i]; f.lay = i; f.k = { ...f.k, r: L.hit ?? L.r, h: L.h, mid: L.mid, aim: L.aim }; };
const bottom = f => max(1, round(f.max * LAYER[f.lay].to));
function step(dt, d, to) {
  const G = this.G, H = G.hero, S = war(G), p = this.pos; S.f = this; if (this.lay === undefined) dress(this, 0); const st = this.st, L = LAYER[this.lay]; this.moveV = 0; if (st === 'enter' || st === 'bare') return;
  const face = (r, w = to) => { this.yaw = turn(this.yaw, w, dt * r); }, go = (w, v) => { p.x += sin(w) * v * dt; p.z += cos(w) * v * dt; this.moveV = v; }, next = () => { this.n = 0; this.to('move'); };
  // a layer is off: whatever he has about stops, and the next one is smaller
  if (st !== 'roar' && this.hp <= bottom(this) + .5) {
    tidy(G); G.emit('stpeel', { f: this, lay: this.lay, p: p.clone().setY(FLOOR + L.y) }); this.plan = null; this.turnN = 0; this.hop = 0; p.y = FLOOR; if (this.lay === 3) { bare(G, this); return; } dress(this, this.lay + 1); this.to('roar'); this.n = 0; G.emit('roar', { f: this, ph: this.lay }); if (this.lay === 3) G.emit('say', { id: 'phase3' }); return;
  }
  // nobody stands inside him
  if (!H.lock && !H.tilt && st !== 'trio' && !(this.hop > .3) && H.pos.y < FLOOR + L.h * .6 && !S.dome) out(H, p, L.r * .72);
  if (st === 'roar') { if (this.s > .5) face(2.5); if (this.s > 2.4) next(); return; } if (st === 'alert' || st === 'sleep') { next(); return; }
  if (this.lay === 2 && !S.told && this.s > 3 && !S.small) { S.small = 1; G.emit('say', { id: 'k9_small' }); } if (this.lay === 3 && !S.derek && st === 'hot') { S.derek = 1; G.later.push([3.4, () => { if (!this.dead && this.st !== 'bare') G.emit('say', { id: 'k9_derek' }); }]); }
  const fast = [1, .92, .86, .82][this.lay];
  if (st === 'move') {
    // the big ones come after him, the small ones come round him, close enough for what they do next
    if (!this.did) { this.did = 1; const small = this.lay > 1, w = small ? to + PI + (random() < .5 ? -1 : 1) * rnd(.5, 1.1) : atan2(H.pos.x, H.pos.z) + rnd(-1.1, 1.1), r = small ? NEAR[this.lay] * rnd(.85, 1.15) : L.room * rnd(.7, 1); this.goal = new V3(sin(w) * r, FLOOR, cos(w) * r); if (small) { this.goal.x += H.pos.x; this.goal.z += H.pos.z; inside(this.goal, L.room); } }
    const x = this.goal.x - p.x, z = this.goal.z - p.z, l = hypot(x, z), w = atan2(x, z); if (l > .3) { this.v = min(L.speed, (this.v || 0) + dt * L.speed * 2.5, l * 3); go(w, this.v); } else this.v = 0; this.lay === 3 && l > 1.5 ? face(9, w) : face(3 + this.lay);
    if (this.s > [1.9, 1.6, .8, .5][this.lay] && (l < .4 || this.s > [3.4, 3.4, 1.7, 1.3][this.lay])) { this.v = 0; if (!this.plan) this.plan = PLAN[this.lay][(this.turnN = (this.turnN || 0)) % PLAN[this.lay].length].slice(), this.turnN++; const k = this.plan.shift(); this.n = 0; if (k) this.to(k); else { this.plan = null; pull(G, this, S); } } return;
  }
  // a tower goes up over him, follows him, stops, and comes down
  if (st === 'stomp') { const T = 1.2 * fast, m = this.mark ??= new V3(); if (!this.did) { if (this.s < T * .55) { m.copy(H.pos); const l = flat(m, p), q = clamp(l, 6.4, 13.5); m.x = p.x + (m.x - p.x) / (l || 1) * q; m.z = p.z + (m.z - p.z) / (l || 1) * q; inside(m, ARENA - .5).setY(FLOOR); this.leg = null; } face(1.6); G.warn(m, 2.5, clamp(this.s / T, 0, 1)); if (this.s > T) { this.did = 1; if (flat(H.pos, m) < 2.5 && H.pos.y < FLOOR + 3) G.hurt(14, m, 2.2); G.smash(a.copy(m).setY(FLOOR + .5), 2.6, { hot: true }); G.emit('pound', { p: m.clone(), k: 1.1 }); G.ring(m, 15, 9.5); } } else if (this.s > T + .55) { if (++this.n < 3) this.to('stomp'); else next(); } return; }
  // rooms, or wardrobes
  if (st === 'throw') { const n = [4, 5][this.lay] ?? 4; face(2); if (this.n < n && this.s > .7 + this.n * .42) { const i = this.n++, lead = i === 1 ? .8 : 0; hurl(G, this, a.set(H.pos.x + H.vel.x * lead + (i > 1 ? rnd(-6, 6) : 0), FLOOR, H.pos.z + H.vel.z * lead + (i > 1 ? rnd(-6, 6) : 0)), 1.5, L.name, this.lay ? 2.0 : 2.9, this.lay ? 9 : 12); } if (this.s > 1.7 + n * .42) next(); return; }
  if (st === 'belts') { if (!this.did) { this.did = 1; layBelts(G, this, S, to); } face(.8); if (!S.belts.length) next(); return; }
  // straight at him, and he does not turn once he runs
  if (st === 'charge') { const T = 1.05 * fast; if (this.did < 2) { if (this.s < T * .7) { face(5); const c = this.end ??= new V3(), l = clamp(d + 5, 9, 26); c.set(p.x + sin(this.yaw) * l, FLOOR, p.z + cos(this.yaw) * l); inside(c, ARENA - L.r - .6); } const D = this.dots ??= [0, 1, 2, 3].map(() => new V3()); D.forEach((q, i) => { q.lerpVectors(p, this.end, (i + .8) / 3.8).setY(FLOOR); G.warn(q, 2.7, clamp(this.s / T, 0, 1)); }); if (this.s > T) { this.did = 2; this.run = 0; G.emit('charge', { f: this }); } return; }
    if (this.did === 2) { const x = this.end.x - p.x, z = this.end.z - p.z, l = hypot(x, z); this.run = min(17, this.run + dt * 40); go(atan2(x, z), min(this.run, l / dt)); if (!this.bit && d < L.r + .8 && H.pos.y < FLOOR + 2.4) { this.bit = 1; G.hurt(13, p, 2.6); } G.smash(own(this, 0, .6, 2, a), 2.6, {}); if (l < .3) { this.did = 3; this.s = 0; this.bit = 0; G.emit('pound', { p: p.clone(), k: .8 }); } return; } if (this.s > .8) next(); return; }
  if (st === 'whirl') { if (!this.did) { this.did = 1; blow(G, S, this, to); } this.yaw = wrap(this.yaw + dt * 1.2 * (S.whirl?.k || 0)); if (!S.whirl) next(); return; }
  if (st === 'fan') { face(this.s < .5 ? 7 : 1); if (this.s > .7 && this.n < 2 && this.s > .7 + this.n * .8) { this.n++; toss(G, S, this, this.n > 1 ? 4 : 5, .36); } if (this.s > 2.3) next(); return; }
  // small jumps on the spot: he is beside himself
  if (st === 'jumps') { const T = .72 * fast; face(4); const i = Math.floor(this.s / T); this.hop = i < 3 ? sin((this.s % T) / T * PI) : 0; if (i > this.n && i <= 3) { this.n = i; G.ring(p, 16, 8 + this.lay * .8); G.emit('sthop', { p: p.clone() }); } if (this.s > T * 3 + .5) { this.hop = 0; next(); } return; }
  if (st === 'trio') {
    if (!this.did) { this.did = 1; this.hp0 = this.hp; const w = atan2(p.x, p.z), L_ = [0, 1, 2].map(i => { const m = new Mover('st:hat', TRIO.w * 2, TRIO.h, TRIO.w * 2, 11, cone(TRIO.w, TRIO.w, TRIO.h, 16)); m.on = false; m.glass = m.thru = true; /* the camera does not jump in at them */ G.ph.movers.push(m); return { a: i, b: i, m, p: new V3(sin(w + i * 2 * PI / 3) * TRIO.r, FLOOR, cos(w + i * 2 * PI / 3) * TRIO.r), v: 0 }; }); S.trio = { t: 0, w, me: 0, L: L_, i: -1 }; G.emit('sttrio', { on: true }); }
    // his own hat lets a shot through, the other two do not
    const T = S.trio; if (!T) { next(); return; } T.L[T.me].m.on = false; if (T.look && this.hp < this.hp0 - 1) { lose(G, S); G.emit('sttrio', { on: false, found: true }); pull(G, this, S); return; } if (!T.look) this.hp0 = this.hp; if (T.look && T.t > 1.1 + TRIO.swaps * TRIO.each + TRIO.wait) { lose(G, S); G.emit('sttrio', { on: false }); G.ring(p, 18, 10); G.emit('pound', { p: p.clone(), k: .7 }); next(); } return;
  }
  // small and quick: straight at him, again and again, each time along the marks on the floor
  if (st === 'dart') { const D = DART[this.lay], T = D.tell * (this.n ? .88 : 1), run = this.did === 2;
    if (!run) { if (!this.did) { this.did = 1; this.end = new V3(); this.line = [0, 1, 2, 3, 4].map(() => new V3()); G.emit('sttell', { p: p.clone() }); } if (this.s < T * .62) { face(14); const l = clamp(d + 4.5, 7, 17); this.end.set(p.x + sin(this.yaw) * l, FLOOR, p.z + cos(this.yaw) * l); inside(this.end, ARENA - L.r - 1); } this.line.forEach((q, i) => { q.lerpVectors(p, this.end, (i + 1) / 5).setY(FLOOR); G.warn(q, L.r * .8, clamp(this.s / T, 0, 1)); }); if (this.s > T) { this.did = 2; this.run = 6; this.bit = 0; G.emit('stdart', { p: p.clone() }); } return; }
    const x = this.end.x - p.x, z = this.end.z - p.z, l = hypot(x, z); this.run = min(D.v, this.run + dt * 90); if (l > .05) go(atan2(x, z), min(this.run, l / dt)); if (!this.bit && !H.dead && d < L.r + .55 && H.pos.y < FLOOR + D.y) { this.bit = 1; G.hurt(D.dmg, p, 1.8); } if (l < .3) { if (++this.n < D.n) this.to('dart'); else puffed(this, 2.8); } return; }
  // up, and down on him. The mark goes with him until he is on his way
  if (st === 'pounce') { const D = LEAP[this.lay], u = (this.s - D.crouch) / D.T; if (!this.did) { this.did = 1; this.mark = new V3().copy(H.pos).setY(FLOOR); G.emit('sttell', { p: p.clone() }); }
    if (u < D.lock) { this.mark.set(H.pos.x, FLOOR, H.pos.z); inside(this.mark, ARENA - L.r - 1); face(10); } G.warn(this.mark, D.r, clamp(this.s / (D.crouch + D.T), 0, 1)); if (u <= 0) return; if (this.did === 1) { this.did = 2; this.from = p.clone(); G.emit('stdart', { p: p.clone() }); }
    const k = min(1, u), e = k * k * (3 - 2 * k); p.x = this.from.x + (this.mark.x - this.from.x) * e; p.z = this.from.z + (this.mark.z - this.from.z) * e; this.hop = sin(k * PI) * D.up; p.y = FLOOR + this.hop * 1.5; if (u < 1) return; p.y = FLOOR; this.hop = 0; if (flat(H.pos, p) < D.r && H.pos.y < FLOOR + 1.6) G.hurt(D.dmg, p, 1.8); G.emit('sthop', { p: p.clone() }); if (++this.n < D.n) { G.ring(p, 9, 8.5); this.to('pounce'); } else puffed(this, 2.6); /* no ring at the last one: now it is Hob's turn */ return; }
  // round like a top, all his coats out. He is quicker than Hob, but he cannot turn a corner, and hangers fly off him
  if (st === 'spin') { const D = SPIN; if (!this.did) { this.did = 1; this.turnV = 0; this.go = new V3(); G.emit('sttell', { p: p.clone() }); } const on = this.s - D.tell; this.turnV = min(1, this.turnV + dt / D.tell); this.yaw = wrap(this.yaw + dt * 17 * this.turnV); if (on < 0) { G.warn(this.mark = this.foot ??= new V3(), L.r + .7, clamp(this.s / D.tell, 0, 1)); this.foot.set(p.x, FLOOR, p.z); return; } if (this.did === 1) { this.did = 2; G.emit('stspin', { p: p.clone() }); }
    const q = this.go; q.x += sin(to) * D.acc * dt; q.z += cos(to) * D.acc * dt; const v = hypot(q.x, q.z); if (v > D.v) q.multiplyScalar(D.v / v); p.addScaledVector(q, dt); const r = hypot(p.x, p.z); if (r > ARENA - L.r - 1) { const nx = p.x / r, nz = p.z / r, o = q.x * nx + q.z * nz; if (o > 0) { q.x -= 1.8 * o * nx; q.z -= 1.8 * o * nz; G.emit('sthop', { p: p.clone() }); } inside(p, ARENA - L.r - 1); } this.moveV = min(v, D.v);
    if (!H.dead && d < L.r + .45 && H.pos.y < FLOOR + 1.35 && G.hurt(D.dmg, p, 1.8)) q.multiplyScalar(-.6); if (on > .3 + this.n * .6) { const w0 = this.n++ * .5; for (let i = 0; i < 4; i++) { const w = w0 + i * PI / 2; G.shots.push({ k: 'tape', foe: true, p: new V3(p.x + sin(w) * .9, FLOOR + .8, p.z + cos(w) * .9), v: new V3(sin(w) * 9, 0, cos(w) * 9), t: 0, dmg: 6, r: .22, life: 2.2 }); } } if (on > D.on) puffed(this, D.puff); return; }
  // out of breath: now everything gets through
  if (st === 'puff') { this.turnV = max(0, (this.turnV || 0) - dt * 1.6); this.yaw = wrap(this.yaw + dt * 12 * this.turnV); if (this.s > this.rest) next(); return; }
  // away from him, all the way round, and hangers behind him. Then he has made up his mind and comes back
  if (st === 'flee') { if (!this.did) { this.did = 1; const w = atan2(p.x, p.z), h = atan2(H.pos.x, H.pos.z); this.way = wrap(w - h) > 0 ? 1 : -1; } const w = atan2(p.x, p.z), r = hypot(p.x, p.z), q = w + this.way * (PI / 2 + clamp((r - 15.5) * .22, -.8, .8)); face(12, q); this.v = min(11.5, (this.v || 0) + dt * 30); go(q, this.v); if (this.s > .4 + this.n * .42) { this.n++; G.fire(this, a.set(0, 1.2, -.6), 15, 6, .55, 'tape'); } if (this.s > 2.3) { this.v = 0; this.n = 0; this.to(this.plan?.shift() || 'dart'); } return; }
  if (st === 'buttons') { face(this.s < .5 ? 9 : 2.5); if (this.n < 3 && this.s > .65 + this.n * .62) { const k = this.n++, n = 6 + (k & 1); for (let i = 0; i < n; i++) { const w = this.yaw + (i - (n - 1) / 2) * .26, o = own(this, 0, .75, .9); G.shots.push({ k: 'bolt', foe: true, p: o, v: new V3(sin(w) * 11, 0, cos(w) * 11), t: 0, dmg: 7, r: .24, life: 2.6 }); } G.emit('foeshot', { f: this, p: own(this, 0, 1, 1), v: new V3() }); } if (this.s > 2.5) next(); return; }
  if (st === 'hot') { const T = L.open; if (S.dome && S.dome.k >= 1 && !S.dome.up) { S.dome.up = true; this.k = { ...this.k, h: DOME.h + 1.2, mid: DOME.h + .55, aim: [DOME.h + .55, DOME.h + .55] }; } if (S.dome && !S.dome.soon && this.s > T - DOME.tick) { S.dome.soon = true; G.emit('tick', { c: { m: S.dome.m, p0: S.dome.m.pos } }); } if (this.s > T) { if (S.dome) dress(this, 3); open(G, S); if (this.lay === 3) this.tired = (this.tired || 0) + 1; G.emit('cool', { f: this }); next(); } return; }
  next();
}
const puffed = (f, s) => { f.rest = s; f.n = 0; f.to('puff'); f.G.emit('stpuff', { p: f.pos.clone() }); };
// he pulls his head in and looks for one that fits
function pull(G, f, S) {
  f.to('hot'); G.emit('hot', { f }); if (f.lay === 3) shut(G, S, f); if (!S.head) { S.head = 1; G.emit('say', { id: 'k9_head' }); } else G.emit('stfit', { f, id: FITS[S.fit++ % FITS.length] });
}
// ---- nothing left to take off
function bare(G, f) { f.hp = 1; f.to('bare'); f.hop = 0; f.gone = true; f.led = dt => { f.s += dt; f.age += dt; f.flash = max(0, f.flash - dt * 7); }; f.k = { ...f.k, boss: 0, r: .5, h: .8, mid: .4 }; inside(f.pos, 16).setY(FLOOR); const S = war(G); S.bare = { p: f.pos.clone(), t: 0, down: false }; G.shots = G.shots.filter(s => !s.foe); G.rings.length = 0; G.lobs.length = 0; G.emit('stowebare', { p: f.pos.clone(), f }); /* it falls out of all his coats: here and not at the end, so that it has reached Hob before anybody talks */ G.bounty(f.pos.clone().setY(FLOOR + 2), 'boss'); }
export const put = 'Put the wrench down';
function still_(G, S, dt, I) {
  const B = S.bare, H = G.hero, f = S.f; B.t += dt; if (H.dead) return; I.fire = I.throw = false; H.inv = max(H.inv, .5);
  if (B.said === undefined && B.t > 2.2) { B.said = 1; G.emit('say', { id: 'k9_bare' }); }
  if (!B.down) { const press = I.act || I.melee; I.melee = false; if (flat(H.pos, f.pos) < 5 && H.st === 'ground' && B.t > 1.2) { G.near = { k: 'part', say: put, i: 'down' }; if (press) { I.act = false; B.down = true; B.d = 0; H.lock = true; H.vel.set(0, 0, 0); H.yaw = atan2(f.pos.x - H.pos.x, f.pos.z - H.pos.z); G.emit('stwrench', { p: H.pos.clone() }); } } return; }
  I.melee = I.act = false; B.d += dt; H.yaw = turn(H.yaw, atan2(f.pos.x - H.pos.x, f.pos.z - H.pos.z), dt * 6); if (B.d > 2.3 && !B.over) { B.over = true; const z = f.zone; if (z) { z.fin = true; z.left = 0; } G.fight = null; G.done.add('z:boss'); G.done.add('bare'); H.lock = false; G.emit('bare', { p: f.pos.clone() }); }
}
export const rules = {
  held: (G, z) => !!z.boss && G.done.has('bare'),
  before(G, dt, I) { const S = G.ship?.stowe; if (!S) return; if (G.fight?.boss || S.f) { G.sky ??= { winds: [] }; runBelts(G, S, dt); } if (S.bare && !S.bare.over) still_(G, S, dt, I); },
  after(G, dt) { const S = G.ship?.stowe; if (!S || !S.f || S.bare) return; air(G, S, dt); whirl(G, S, dt); hats(G, S, dt); trio(G, S, dt); dome(G, S, dt); },
};
export const cast = {
  greatstowe: {
    kind: { hp: 5200, r: 4.7, h: 12.4, mid: 7, speed: 4, wash: 0, xp: 1300, dmg: 13, heavy: 2, solder: 0, boss: 1, aim: [8, 8],
      // his things take most of it as long as his head is out: he sees it coming. Never more than one layer at a time
      soft(f, k, from, o) {
        const hot = f.st === 'hot'; if (f.st === 'bare') return 0; if (f.st === 'trio' && !war(f.G).trio?.look) { k *= .1; o.clang = 1; } else if (!hot && f.st !== 'puff' && !above(f.G, f)) { k *= .5; if (!o.splash) o.clang = 1; }
        if (hot && f.lay === 3) { if (above(f.G, f)) k *= 1.5; else { k *= .35; o.clang = 1; } } if (f.st === 'puff') k *= 1.5; if (f.lay === 3) k *= 1 + .6 * (f.tired || 0); /* he tires: whoever needs longer gets more for each shot */ return min(k, max(0, f.hp - bottom(f)) / (hot ? 2 : f.st === 'enter' || f.st === 'roar' ? .2 : 1));
      } }, step, draw() { },
  },
};
