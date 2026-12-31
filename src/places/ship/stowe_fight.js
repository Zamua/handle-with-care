// The last fight of the great ship: a shell of four layers, and who is in it. Rooms, furniture, hats, suits: each one smaller, quicker and more frightened than the one before. How he thinks; no drawing in here, it also runs in node. stowe_look.js draws him.
// What the fight has about the place lies in war(G): belts, whirl, trio (the three great hats), dome (the copper that shuts over the last shell)
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { MAG } from '../../sim/tilt.js'; import { turn, wrap } from '../../sim/hero.js'; import hall from '../hall_rules.js'; import { ahead, watch } from './lead.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random, round } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x), clamp = (x, l, h) => max(l, min(h, x)), sm = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k));
export const FLOOR = 28, ARENA = 22.5, CHAIR = [0, FLOOR, 24];
// r, h: what one can hit. y: how high the middle of the shell is, R: how big it is, head: how big he himself looks in it, legs: how far out he sets his feet, to: how much of him is left when it comes off, room: how far from the middle he goes, open: seconds he is open for, hit: how big he is to a shot, if not r
export const LAYER = [
  { name: 'rooms', r: 4.7, h: 12.4, mid: 7, aim: [8, 8], y: 7.4, R: 4.9, head: 3.1, legs: 8.4, to: .74, room: 4.5, speed: 3.2, open: 5.4 },
  { name: 'furniture', r: 3.2, h: 8.4, mid: 4.8, aim: [5.4, 5.4], y: 5.0, R: 3.3, head: 2.35, legs: 5.6, to: .47, room: 9, speed: 5, open: 5 },
  { name: 'hats', r: 2.4, h: 6.3, mid: 3.5, aim: [3.9, 3.9], y: 3.65, R: 2.45, head: 2.05, legs: 4.1, to: .25, room: 13.5, speed: 7.6, open: 4.6 },
  { name: 'suits', r: 1.6, h: 3.7, mid: 1.8, aim: [2.0, 5.1], y: 1.7, R: 1.5, head: 1.9, legs: 0, to: 0, room: 15, speed: 7.4, open: 10.5, hit: 2.2 },
];
// what he does: one string of moves in each shell, always the same, + straight on without a step between. As a house he stamps, once, twice and with both feet, and then swallows and brings it all up again. In his furniture he stamps twice as he did before, and then comes the storm. Of the hats he makes a game, but first he pops out of them at whoever runs. With nothing left but suits he bites and then bursts. After the last move he pulls his head in and looks for something that fits
const PLAN = [['stomp', '+belts'], ['stomp', '+whirl'], ['out', '+out', '+trio'], ['pounce', '+buttons']];
export const DOME = { r: 3.0, top: 1.45, h: 4.4, n: 12, tick: .9, up: .55 }, TRIO = { r: 8.5, h: 3.4, w: 1.6, swaps: 5, each: .70, wait: 4.4, bow: .95, thump: [1.5, 3.0] }, BELT = { L: 12.5, w: 3.6, near: 6.4, v: 6.2, tell: 1.35, on: 4.6, turn: .34 }, WHIRL = { tell: 1.6, on: 6.0, snap: 5.6, w: .82, winds: 4, R: 13, wave: 2.3, beat: 2.9 };
// stomp: seconds until a foot comes down, and until both do. leap: crouch, T: in the air, up: how high, r: how wide he lands, lock: from here on (0 to 1) the mark stays. burst: when each row of buttons goes, the last one all round. puff: seconds out of breath after it
export const STOMP = { one: 1.2, two: 2.2, r: 2.5, r2: 3.7, still: .58 }, LEAP = { crouch: .62, T: 1.0, up: 3.2, r: 2.1, lock: .40, dmg: 9, puff: 3.4 }, BURST = { at: [.95, 1.45, 1.95, 2.75], n: [7, 6, 7, 18], puff: 3.6 }, BURP = { up: 1.0, end: 3.1, fall: 1.95 }, OUT = { T: 1.15, r: 3.1, duck: .5, still: .58 }, NEAR = [, , 9, 6.6];
const FITS = ['b9_fit1', 'b9_fit2', 'b9_fit3', 'b9_fit4', 'b9_fit5'];
export const war = G => (G.ship ??= { rooms: [], board: null, dash: null, lifts: [] }).stowe ??= { belts: [], whirl: null, hats: [], air: [] /* both empty now, the test players still look in there */, trio: null, dome: null, fit: 0 };
const flat = (p, q) => hypot(p.x - q.x, p.z - q.z), gone = (G, m) => { const i = G.ph.movers.indexOf(m); if (i >= 0) G.ph.movers.splice(i, 1); };
// a point in his own space: x to his left, z ahead
export const own = (f, x, y, z, o = new V3()) => o.set(f.pos.x + cos(f.yaw) * x + sin(f.yaw) * z, f.pos.y + y, f.pos.z - sin(f.yaw) * x + cos(f.yaw) * z);
const inside = (p, r) => { const l = hypot(p.x, p.z); if (l > r) { p.x *= r / l; p.z *= r / l; } return p; };
// ---- belts out of the doors of his rooms. They run in to him, and swing slowly round
function layBelts(G, f, S, to) { const n = 4; for (let i = 0; i < n; i++) { const w = to + i * 2 * PI / n; hall.ent(G, { k: 'belt', id: `st:${i}`, p: [0, FLOOR + .14, 0], a: 0, size: [BELT.w, .5, BELT.L], v: BELT.v, boxes: 6.6 }); const b = G.belts.pop(); G.belts.push(b); b.stowe = 1; b.w0 = w; b.m.on = false; for (const q of b.boxes) q.m.on = false; S.belts.push(b); } S.belts.t = 0; G.emit('stbelts', { on: true }); }
function lift(G, S) { for (const b of S.belts) { gone(G, b.m); for (const q of b.boxes) gone(G, q.m); const i = G.belts.indexOf(b); if (i >= 0) G.belts.splice(i, 1); } S.belts = []; }
function runBelts(G, S, dt) {
  const B = S.belts, f = S.f, H = G.hero; if (!B.length || !f) return; B.t += dt; const on = B.t > BELT.tell, k = clamp(B.t / BELT.tell, 0, 1), out = clamp((B.t - BELT.tell - BELT.on) / .5, 0, 1), turnv = on && !out ? BELT.turn * clamp(wrap(atan2(H.pos.x - f.pos.x, H.pos.z - f.pos.z) - B[0].w0) * 2, -1, 1) : 0; /* his mouth goes after whoever is there, slowly */ B.k = k * (1 - out); if (B.t < BELT.tell + .15) for (const b of B) G.over(b, { p: (b.laneP ??= new V3()).set(f.pos.x, FLOOR, f.pos.z), d: (b.laneD ??= new V3()).set(sin(b.w0), 0, cos(b.w0)), w: BELT.w / 2, k: .15 + .85 * k, far: BELT.near + BELT.L, from: BELT.near - 1, hatch: 1, run: -1 }); /* where they are going to lie */
  for (const b of B) {
    b.w0 += turnv * dt; const s = sin(b.w0), c = cos(b.w0), r = BELT.near + BELT.L / 2; b.dx = -s; b.dz = -c; b.yaw = b.m.yaw = wrap(b.w0 + PI); b.p.set(f.pos.x + s * r, FLOOR + .14, f.pos.z + c * r); b.m.on = on && !out; b.m.vel.set(b.dx * b.v + c * turnv * r, 0, b.dz * b.v - s * turnv * r);
    for (const q of b.boxes) { if (b.m.on && q.s < 1 - b.L / 2) q.in = 1; /* in at the outer end one by one, never on top of somebody */ q.m.on = b.m.on && !!q.in && q.s > -b.L / 2 && q.s < b.L / 2 - .2; q.m.yaw = b.yaw; q.m.pos.set(b.p.x + b.dx * q.s + b.dz * q.side, b.p.y + q.h, b.p.z + b.dz * q.s - b.dx * q.side); q.m.vel.copy(b.m.vel); }
  }
  // whoever lets himself be carried all the way in is thrown out again
  if (on && !out && !H.dead && !H.lock && flat(H.pos, f.pos) < BELT.near + .7 && H.pos.y < FLOOR + 2 && G.hurt(11, f.pos, 2.6)) G.emit('stbite', { p: H.pos.clone() });
  if (out >= 1) { lift(G, S); G.emit('stbelts', { on: false }); }
}
// ---- his furniture goes round him low over the floor, and between it warm air rises out of four vents
function blow(G, S, f, to) { const n = [4, 6, 7], L = []; [8.2, 13.6, 18.8].forEach((r, j) => { for (let i = 0; i < n[j]; i++) L.push({ r, w: i * 2 * PI / n[j] + j, k: (i * 3 + j) % 6, way: j & 1 ? -1 : 1 }); }); const V = Array.from({ length: WHIRL.winds }, (_, i) => { const w = to + (i + .12) * 2 * PI / WHIRL.winds; return { k: 'wind', stowe: 1, p: new V3(f.pos.x + sin(w) * 10.9, FLOOR, f.pos.z + cos(w) * 10.9), r: 2.3, h: 10, v: 9, s: 0, a: 0 }; }); for (const v of V) inside(v.p, ARENA - 3).setY(FLOOR); S.whirl = { t: 0, L, V, c: f.pos.clone(), k: 0, turn: WHIRL.tell + WHIRL.on * .52 }; f.storms++; /* half way it stops dead and goes the other way round */ (G.sky ??= {}).winds?.push(...V); G.emit('stwhirl', { on: true }); }
function still(G, S) { if (!S.whirl) return; if (G.sky?.winds) G.sky.winds = G.sky.winds.filter(w => !w.stowe); S.whirl = null; }
// it breathes: all three rings draw in and go out again together, as he leads them, and the gap between them goes with them
export const breath = W => WHIRL.wave * sin(max(0, W.t - WHIRL.tell) / WHIRL.beat * 2 * PI) * W.k;
export const chairAt = (W, q, o = new V3()) => { const r = q.r + breath(W); return o.set(W.c.x + sin(q.w) * r, FLOOR + .05, W.c.z + cos(q.w) * r); };
function whirl(G, S, dt) {
  const W = S.whirl, H = G.hero; if (!W) return; W.t += dt; const on = W.t > WHIRL.tell, end = W.t > WHIRL.tell + WHIRL.on; W.k = clamp(W.k + (end ? -dt * 2 : dt / WHIRL.tell), 0, 1); const v = WHIRL.w * sm((W.t - WHIRL.tell * .5) / 1.2) * W.k * clamp((W.turn - W.t) / .45, -1, 1); if (W.t > W.turn && !W.did) { W.did = 1; G.emit('stturn', { p: W.c.clone() }); }
  const far = WHIRL.tell + WHIRL.on + .5, tell = (W.t - far + 1.3) / 1.3; if (tell > 0) G.warn(W.c, WHIRL.snap, min(1, tell));
  for (const q of W.L) { { /* whatever is about to come past him throws a red round before it */ const o = q.sign ??= new V3(), w = v * 11 / (q.r * .5 + 5) * q.way, w0 = q.w; q.w += w * .4; chairAt(W, q, o); q.w = w0; o.y = FLOOR; if (!end && W.t > WHIRL.tell * .5 && H.pos.y < FLOOR + 3 && hypot(o.x, o.z) < ARENA && flat(o, H.pos) < 7) G.warn(o, 1.35, .7); } q.w += q.way * v * 11 / (q.r * .5 + 5) * dt; if (on && !end && H.pos.y < FLOOR + 1.25 && !H.dead && flat(chairAt(W, q, a), H.pos) < 1.35 && hypot(a.x, a.z) < ARENA) G.hurt(8, a, 1.6); } if (end && W.k <= 0) { /* all of it comes home at once */ if (!H.dead && flat(H.pos, W.c) < WHIRL.snap && H.pos.y < FLOOR + 2.2) G.hurt(11, W.c, 2); G.smash(a.copy(W.c).setY(FLOOR + .5), WHIRL.snap, { hot: true }); G.ring(a.copy(W.c).setY(FLOOR), 20, 9.5); G.emit('stsnap', { p: W.c.clone(), r: WHIRL.snap }); still(G, S); G.emit('stwhirl', { on: false }); }
}
// ---- three great hats, and he is under one of them. They change places, and then somebody has to look
function trio(G, S, dt) {
  const T = S.trio, f = S.f, H = G.hero; if (!T) return; T.t += dt; const N = T.N, E = T.each, u = T.t - 1.1, i = Math.floor(u / E);
  if (u > 0 && i < N && i !== T.i) { T.i = i; if (T.sw) T.L.forEach(h => { h.a = h.b; }); const x = random() * 3 | 0, A = T.L[x], B = T.L[(x + 1 + (random() * 2 | 0)) % 3]; T.sw = [A, B]; [A.b, B.b] = [B.a, A.a]; G.emit('stswap', { p: A.p.clone() }); }
  const k = u > 0 && i < N ? sm(u % E / (E * .92)) : 1; T.L.forEach(h => { const moves = T.sw?.includes(h) && i < N, w0 = h.a * 2 * PI / 3, dw = moves ? wrap((h.b - h.a) * 2 * PI / 3) : 0, w = (moves ? w0 + dw * k : h.b * 2 * PI / 3) + T.w, r = TRIO.r + (moves ? sin(k * PI) * (h === T.sw[0] ? 3.4 : -3.4) : 0); a.set(sin(w) * r, FLOOR, cos(w) * r); h.v = dt > 0 ? flat(a, h.p) / dt : 0; h.p.copy(a); h.m.pos.set(a.x, FLOOR + TRIO.h + (1 - sm(T.t / .6)) * 12, a.z); h.m.on = T.t > .55; if (T.t < .6 && T.t > -.35) G.warn(h.mark ??= h.p.clone(), TRIO.w + .5, clamp((T.t + .35) / .9, 0, 1), 1); if (T.t > .5 && !h.set) { h.set = 1; if (flat(H.pos, h.p) < TRIO.w + .5 && H.pos.y < FLOOR + 2.5) G.hurt(8, h.p, 1.8); } if (h.v > 3 && flat(H.pos, h.p) < TRIO.w + 1.0 && H.pos.y < FLOOR + 2) { G.hurt(7, h.p, 1.8); } if (h.m.on && flat(H.pos, h.p) < TRIO.w + .1 && H.pos.y < FLOOR + 2) out(H, h.p, TRIO.w + .35); });
  T.look = u > N * E;
  // and while one looks they all stamp, in step, so that nobody hears which of them breathes
  const q = u - N * E; T.up = 0; if (T.look) TRIO.thump.forEach((w, n) => { T.up = max(T.up, q > w - .55 && q < w ? sin(clamp((q - w + .55) / .55, 0, 1) ** 1.6 * PI) : 0); if (q > w && T.n === n) { T.n++; for (const h of T.L) G.ring(h.p, 6.2, 7.5); G.emit('stthump', { L: T.L }); } });
  if (T.t >= .5) { f.pos.copy(T.L[T.me].p); f.pos.y = FLOOR; }
}
function lose(G, S) { if (S.trio) for (const h of S.trio.L) gone(G, h.m); S.trio = null; }
const out = (H, p, r) => { const x = H.pos.x - p.x, z = H.pos.z - p.z, l = hypot(x, z) || 1; if (l < r) { H.pos.x = p.x + x / l * r; H.pos.z = p.z + z / l * r; } };
// ---- the last shell shuts itself with plates of copper. Boots hold on them, and at the top it is open: there he looks out to see whether anybody is still there
const cone = (r, top, h, n) => { const P = [], at = (i, y) => { const w = i / n * 2 * PI, q = y ? top : r; return [sin(w) * q, y ? 0 : -h, cos(w) * q]; }; for (let i = 0; i < n; i++) { const A = at(i, 0), B = at(i + 1, 0), C = at(i + 1, 1), D = at(i, 1); P.push(...A, ...B, ...C, ...A, ...C, ...D, 0, 0, 0, ...D, ...C); } return P; };
function shut(G, S, f) { const m = new Mover('st:dome', DOME.r * 2, DOME.h, DOME.r * 2, MAG, cone(DOME.r, DOME.top, DOME.h, DOME.n)); m.pos.set(f.pos.x, FLOOR + DOME.h, f.pos.z); m.yaw = f.yaw; m.on = false; m.mag = false; G.ph.movers.push(m); S.dome = { m, t: 0, k: 0, soon: false }; G.emit('stdome', { on: true, p: f.pos.clone() }); }
function dome(G, S, dt) { const D = S.dome, H = G.hero; if (!D) return; D.t += dt; if (D.open) { D.k = max(0, D.k - dt / .35); if (D.k <= 0) { gone(G, D.m); S.dome = null; } return; } D.k = min(1, D.k + dt / DOME.up); if (!D.m.on) { out(H, D.m.pos, DOME.r + .55); if (D.k >= 1) D.m.on = D.m.mag = true; } }
function open(G, S) { const D = S.dome; if (!D || D.open) return; D.open = true; D.m.on = D.m.mag = false; G.emit('stdome', { on: false, p: D.m.pos.clone() }); }
export function tidy(G) { const S = war(G); lift(G, S); still(G, S); lose(G, S); if (S.dome) { gone(G, S.dome.m); S.dome = null; } }
// from above: on the rim of his last shell, or over his furniture in the wind
const above = (G, f) => f.lay === 3 ? G.hero.pos.y > FLOOR + DOME.h - 1.5 : f.lay === 1 && G.hero.pos.y > FLOOR + 4;
export const dress = (f, i) => { const L = LAYER[i]; f.lay = i; f.k = { ...f.k, r: L.hit ?? L.r, h: L.h, mid: L.mid, aim: L.aim }; };
const bottom = f => max(1, round(f.max * LAYER[f.lay].to));
function step(dt, d, to) {
  const G = this.G, H = G.hero, S = war(G), p = this.pos; S.f = this; if (this.lay === undefined) dress(this, 0); const st = this.st, L = LAYER[this.lay]; this.moveV = 0; if (st === 'enter' || st === 'bare') return;
  const face = (r, w = to) => { this.yaw = turn(this.yaw, w, dt * r); }, go = (w, v) => { p.x += sin(w) * v * dt; p.z += cos(w) * v * dt; this.moveV = v; }, next = () => { const k = this.plan?.[0]; this.n = 0; if (k?.[0] === '+') { this.plan.shift(); this.lone = this.plan.length > 0; this.to(k.slice(1)); return; } this.to('move'); };
  // a layer is off: whatever he has about stops, and the next one is smaller
  if (st !== 'roar' && this.hp <= bottom(this) + .5) {
    tidy(G); G.emit('stpeel', { f: this, lay: this.lay, p: p.clone().setY(FLOOR + L.y) }); this.plan = null; this.storms = 0; this.hop = 0; this.swell = 0; p.y = FLOOR; if (this.lay === 3) { bare(G, this); return; } dress(this, this.lay + 1); this.to('roar'); this.n = 0; G.emit('roar', { f: this, ph: this.lay }); if (this.lay === 3) G.emit('say', { id: 'phase3' }); return;
  }
  // nobody stands inside him
  if (!H.lock && !H.tilt && st !== 'trio' && st !== 'out' && !(this.hop > .3) && H.pos.y < FLOOR + L.h * .6 && !S.dome) out(H, p, L.r * .72);
  if (st === 'roar') { if (this.s > .5) face(2.5); if (this.s > 2.4) next(); return; } if (st === 'alert' || st === 'sleep') { next(); return; }
  if (this.lay === 2 && !S.told && this.s > 3 && !S.small) { S.small = 1; G.emit('say', { id: 'k9_small' }); } if (this.lay === 3 && !S.derek && st === 'hot') { S.derek = 1; G.later.push([3.4, () => { if (!this.dead && this.st !== 'bare') G.emit('say', { id: 'k9_derek' }); }]); }
  const fast = [1, .92, .86, .82][this.lay];
  if (st === 'move') {
    // the big ones come after him. The small ones stalk: a few steps round him, sideways, never with their back to him
    if (!this.did) { this.did = 1; const small = this.lay > 1, w = small ? to + PI + (random() < .5 ? -1 : 1) * rnd(.45, .8) : atan2(H.pos.x, H.pos.z) + rnd(-1.1, 1.1), r = small ? NEAR[this.lay] * rnd(.9, 1.1) : L.room * rnd(.7, 1); this.goal = new V3(sin(w) * r, FLOOR, cos(w) * r); if (small) { this.goal.x += H.pos.x; this.goal.z += H.pos.z; inside(this.goal, L.room); } }
    const x = this.goal.x - p.x, z = this.goal.z - p.z, l = hypot(x, z), w = atan2(x, z), top = this.lay > 1 ? l > 6 ? L.speed : L.speed * .52 : L.speed; if (l > .3) { this.v = min(top, (this.v || 0) + dt * L.speed * 2.5, l * 3); go(w, this.v); } else this.v = 0; face(this.lay > 1 ? 9 : 3 + this.lay);
    if (this.s > [1.1, 1, .9, .8][this.lay] && (l < .4 || this.s > [2.3, 2, 1.7, 1.5][this.lay])) { this.v = 0; if (!this.plan) this.plan = PLAN[this.lay].slice(); const k = this.plan.shift()?.replace('+', ''); this.n = 0; this.lone = this.plan.length > 0; if (k) this.to(k); else { this.plan = null; pull(G, this, S); } } return;
  }
  // a tower goes up over him, follows him, stops, and comes down. Twice; and then he rears up and it is two of them
  if (st === 'stomp') {
    const two = this.n === 2, T = this.T = (two ? STOMP.two : STOMP.one) * fast, R = two ? STOMP.r2 : STOMP.r, m = this.mark ??= new V3(), aim = this.s < T - STOMP.still; /* the mark runs ahead of him and then stands still */
    if (!this.did) { if (aim) { ahead(G, T - this.s, a); const e = flat(a, p); let w = atan2(a.x - p.x, a.z - p.z); if (two) w = this.yaw + clamp(wrap(w - this.yaw), -.7, .7); const near = [6.4, 4.6][this.lay] + (two ? 1 : 0), q = clamp(e, near, two ? 12.5 : [14.5, 12.5][this.lay]); m.set(p.x + sin(w) * q, FLOOR, p.z + cos(w) * q); inside(m, ARENA - .5).setY(FLOOR); this.leg = null; } face(two ? aim ? 3 : 0 : 1.6); G.warn(m, R, clamp(this.s / T, 0, 1)); if (this.s > T) { this.did = 1; if (flat(H.pos, m) < R && H.pos.y < FLOOR + 3) G.hurt(two ? 16 : 14, m, 2.2); G.smash(a.copy(m).setY(FLOOR + .5), R, { hot: true }); G.emit('pound', { p: m.clone(), k: two ? 1.5 : 1.1 }); G.emit('ststomp', { p: m.clone(), two }); G.ring(m, two ? 22 : 15, two ? 11 : 10); } }
    else if (this.s > T + (two ? 1.15 : .6)) { if (++this.n < (this.lay ? 2 : 3)) this.to('stomp'); else next(); } return;
  }
  if (st === 'belts') { if (!this.did) { this.did = 1; layBelts(G, this, S, to); } face(4, S.belts[0]?.w0); /* one of them runs straight into his mouth */ if (!S.belts.length) this.to('burp'); return; }
  // so much of it, so fast: it comes up again
  if (st === 'burp') { if (!this.did) face(3.5); if (!this.did && this.s > BURP.up) { this.did = 1; G.ring(p, 20, 11); /* first over that. And all he has swallowed flies up high and comes down after it, one of it where somebody is running to */ for (let i = 0; i < 5; i++) { const w = this.yaw + [0, .55, -.55, .25, -.3][i], r = i ? rnd(9, 17) : clamp(d, 7, 18); a.set(p.x + sin(w) * r, FLOOR, p.z + cos(w) * r); if (!i) ahead(G, BURP.fall, a).setY(FLOOR); inside(a, ARENA - 1.5).setY(FLOOR); G.lob(this, new V3(0, L.y - .5, L.R), a.clone(), 9, BURP.fall + i * .13); } G.emit('stburp', { p: own(this, 0, L.y + 1, L.R), yaw: this.yaw }); } if (this.s > BURP.end) next(); return; }
  if (st === 'whirl') { if (!this.did) { this.did = 1; this.storms ??= 0; blow(G, S, this, to); } { const W = S.whirl; this.yaw = wrap(this.yaw + dt * 1.5 * (W ? W.k * clamp((W.turn - W.t) / .45, -1, 1) : 0)); } if (!S.whirl) next(); return; }
  if (st === 'trio') {
    if (!this.did) { this.did = 1; this.hp0 = this.hp; const w = atan2(p.x, p.z), L_ = [0, 1, 2].map(i => { const m = new Mover('st:hat', TRIO.w * 2, TRIO.h, TRIO.w * 2, 11, cone(TRIO.w, TRIO.w, TRIO.h, 16)); m.on = false; m.pos.set(0, FLOOR + 16, 0); m.glass = m.thru = true; /* the camera does not jump in at them */ G.ph.movers.push(m); return { a: i, b: i, m, p: new V3(sin(w + i * 2 * PI / 3) * TRIO.r, FLOOR, cos(w + i * 2 * PI / 3) * TRIO.r), v: 0 }; }); this.games = (this.games || 0) + 1; S.trio = { t: -TRIO.bow, w, me: 0, L: L_, i: -1, n: 0, up: 0, N: TRIO.swaps + min(2, this.games - 1), each: TRIO.each - .06 * min(2, this.games - 1), from: p.clone() }; G.emit('sttrio', { on: true }); }
    // his own hat lets a shot through, the other two do not
    const T = S.trio; if (!T) { next(); return; }
    // first he takes his leave, very politely, and is gone with a jump
    if (T.t < .5) { if (T.t < -.3) { p.copy(T.from); face(6); } else { const k = clamp((T.t + .3) / .8, 0, 1); p.lerpVectors(T.from, T.L[T.me].p, sm(k)).setY(FLOOR); this.hop = sin(k * PI) * 1.5; } T.L[T.me].m.on = false; this.hp0 = this.hp; return; } this.hop = 0; T.L[T.me].m.on = false; if (T.look && this.hp < this.hp0 - 1) { lose(G, S); G.emit('sttrio', { on: false, found: true }); pull(G, this, S); return; } if (!T.look) this.hp0 = this.hp; if (T.look && T.t > 1.1 + T.N * T.each + TRIO.wait) { lose(G, S); G.emit('sttrio', { on: false }); this.to('out'); } return;
  }
  // nobody has found him: then he comes himself, out of the top and on to whoever was looking
  if (st === 'out') { const D = this.lone ? OUT.duck : 0, u = (this.s - D) / OUT.T; /* in a string he first draws himself in under his hats */ if (!this.did) { this.did = 1; this.from = p.clone(); this.mark = H.pos.clone().setY(FLOOR); if (D) G.emit('stduck', { p: p.clone() }); } if (u * OUT.T < OUT.T - OUT.still) ahead(G, OUT.T * (1 - u), this.mark).setY(FLOOR); inside(this.mark, ARENA - L.r - 1.5); if (this.s > .15) G.warn(this.mark, OUT.r, clamp((this.s - .15) / (D + OUT.T - .15), 0, 1), 1); face(8); if (u < 0) return; if (this.did === 1) { this.did = 1.5; G.emit('stpop', { p: p.clone() }); } const k = sm(u); p.lerpVectors(this.from, this.mark, k).setY(FLOOR); this.hop = u < 1 ? sin(u * PI) * 3 : 0; if (u >= 1 && this.did < 2) { this.did = 2; if (flat(H.pos, p) < OUT.r && H.pos.y < FLOOR + 2) G.hurt(12, p, 2); G.ring(p, 16, 10); G.emit('pound', { p: p.clone(), k: .8 }); G.emit('sthop', { p: p.clone() }); } if (u > 1.5) next(); return; }
  // up, all his coats out like wings, and down on him. The mark goes with him until he is on his way. The last time a coat comes down on himself
  if (st === 'pounce') { const D = LEAP, u = (this.s - D.crouch) / D.T; if (!this.did) { this.did = 1; this.mark = new V3().copy(H.pos).setY(FLOOR); G.emit('sttell', { p: p.clone() }); }
    if (u < D.lock) { ahead(G, D.T * (1 - u), this.mark).setY(FLOOR); inside(this.mark, ARENA - L.r - 1); face(10); } G.warn(this.mark, D.r, clamp(this.s / (D.crouch + D.T), 0, 1), 1); if (u <= 0) return; if (this.did === 1) { this.did = 2; this.from = p.clone(); G.emit('stleap', { p: p.clone() }); }
    const k = min(1, u), e = k * k * (3 - 2 * k); p.x = this.from.x + (this.mark.x - this.from.x) * e; p.z = this.from.z + (this.mark.z - this.from.z) * e; this.hop = sin(k ** 1.25 * PI) * D.up; p.y = FLOOR + this.hop * 1.5; if (u < 1) return; p.y = FLOOR; this.hop = 0; if (flat(H.pos, p) < D.r && H.pos.y < FLOOR + 1.6) G.hurt(D.dmg, p, 1.8); G.emit('sthop', { p: p.clone() }); if (++this.n < (this.tired ? 3 : 2)) { G.ring(p, 14, 9.5); this.to('pounce'); } else if (this.plan?.length) { G.ring(p, 14, 9.5); next(); } else { puffed(this, D.puff); this.hood = 1; } /* no ring at the last one: now it is Hob's turn */ return; }
  // out of breath: now everything gets through
  if (st === 'puff') { this.swell = 0; if (this.s > this.rest) { this.hood = 0; next(); } return; }
  // he takes in air till every button he owns is tight, and then they go, row by row, each row throws him back a step; the last breath goes off all round
  if (st === 'buttons') {
    const B = BURST, k = this.n, t = B.at[k]; if (!this.did) { this.did = 1; this.back = 0; G.emit('stswell', { p: p.clone(), T: B.at[0] }); } { const g = k < 3 ? B.at[k] - this.s : 0; if (k < 3 && g > .16) { ahead(G, g + d / 11, a); face(9, atan2(a.x - p.x, a.z - p.z)); } } this.swell = k > 3 ? 0 : k === 3 ? sm((this.s - B.at[2] - .15) / .6) * 1.25 : sm(this.s / B.at[0]) * (1 - k * .22);
    if (k < 4 && this.s > t) { this.n++; const n = B.n[k], all = k === 3; for (let i = 0; i < n; i++) { const w = all ? this.yaw + (i + .5) * 2 * PI / n : this.yaw + (i - (n - 1) / 2) * .25; G.shots.push({ k: 'bolt', foe: true, p: new V3(p.x + sin(w) * .9, FLOOR + .8, p.z + cos(w) * .9), v: new V3(sin(w) * 11, 0, cos(w) * 11), t: 0, dmg: 7, r: .24, life: 2.6 }); } this.back = all ? 0 : 5.5; G.emit('stburst', { p: own(this, 0, 1.4, .8), yaw: this.yaw, all }); }
    if (this.back > .1) { p.x -= sin(this.yaw) * this.back * dt; p.z -= cos(this.yaw) * this.back * dt; inside(p, ARENA - L.r - 1).setY(FLOOR); this.back *= 1 - min(1, dt * 9); } if (k > 3 && this.s > B.at[3] + .35) puffed(this, B.puff); return;
  }
  if (st === 'hot') { const T = L.open; if (S.dome && S.dome.k >= 1 && !S.dome.up) { S.dome.up = true; this.k = { ...this.k, h: DOME.h + 1.2, mid: DOME.h + .55, aim: [DOME.h + .55, DOME.h + .55] }; } if (S.dome && !S.dome.soon && this.s > T - DOME.tick) { S.dome.soon = true; G.emit('tick', { c: { m: S.dome.m, p0: S.dome.m.pos } }); } if (this.s > T) { if (S.dome) dress(this, 3); open(G, S); if (this.lay === 3) this.tired = (this.tired || 0) + 1; G.emit('cool', { f: this }); next(); } return; }
  next();
}
const puffed = (f, s) => { f.rest = s; f.n = 0; f.to('puff'); f.G.emit('stpuff', { p: f.pos.clone() }); };
// he pulls his head in and looks for one that fits
function pull(G, f, S) {
  f.plan = null; f.to('hot'); G.emit('hot', { f }); if (f.lay === 3) shut(G, S, f); if (!S.head) { S.head = 1; G.emit('say', { id: 'k9_head' }); } else G.emit('stfit', { f, id: FITS[S.fit++ % FITS.length] });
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
  after(G, dt) { const S = G.ship?.stowe; if (!S || !S.f || S.bare) return; watch(G, dt); whirl(G, S, dt); trio(G, S, dt); dome(G, S, dt); },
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
