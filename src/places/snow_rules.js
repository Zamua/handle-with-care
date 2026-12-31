// What only happens on Whistle Mountain: slides, icicles, wind, a train that never stands still, a floor that turns. G.snow holds all of it, snow.js draws it
import * as THREE from 'three'; import { K } from '../sim/hero.js'; import { Board, Lift } from '../sim/board.js'; import { push } from '../sim/ride.js'; import { rails } from './snow_rails.js'; import { walkIn } from './snow_engine.js'; import { walls } from './snow_walls.js'; import * as Catch from './snow_catch.js'; import { Mover } from '../sim/phys.js'; import races, { sign } from './snow_slopes.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, a = new V3(), b = new V3(), c = new V3(), DOWN = new V3(0, -1, 0), wrap = d => atan2(sin(d), cos(d)), clamp = (x, l, h) => min(h, max(l, x));
// the train runs above this height. The long run is higher still, but far in the west
export const aboard = p => p.y > TRAIN && p.x > -300;
export const SOUP = new V3(.05, 301.52, -21.15);
export const TRAIN = 250, DECK = 300, SNOW = 297.1, DEEP = -50, GAP = -40.4, WIND = { calm: 2.4, warn: .9, blow: 1.9 }, LINE = { every: 13, bell: 2.2, v: 11, cars: [0, -6.1, -11.8], floor: 1.28 };
// measured on the map, as the bake does it
export class Slide {
  constructor(e) { this.id = e.id; this.w = e.w; this.wide = e.wide; this.jumps = e.jumps; this.P = e.pts.map(p => new V3(...p)); this.L = [0]; for (let i = 1; i < this.P.length; i++) this.L.push(this.L[i - 1] + hypot(this.P[i].x - this.P[i - 1].x, this.P[i].z - this.P[i - 1].z)); this.len = this.L.at(-1); this.gates = e.checks || [2.2]; this.wash = []; }
  // half as wide as the way is here
  wideAt(s) { if (!this.wide) return this.w; const i = this.seg(s), k = clamp((s - this.L[i]) / (this.L[i + 1] - this.L[i]), 0, 1); return this.wide[i] * (1 - k) + this.wide[i + 1] * k; }
  seg(s) { const L = this.L; let i = min(L.length - 2, max(0, s / this.len * (L.length - 1) | 0)); while (i > 0 && L[i] > s) i--; while (i < L.length - 2 && L[i + 1] < s) i++; return i; }
  at(s, o = new V3()) { const i = this.seg(s); return o.lerpVectors(this.P[i], this.P[i + 1], clamp((s - this.L[i]) / (this.L[i + 1] - this.L[i]), 0, 1)); }
  dir(s, o = new V3()) { return this.at(min(this.len, s + 1.5), o).sub(this.at(max(0, s - 1.5), c)).normalize(); }
  // how far along, how far beside (left is positive), how high over the line. from: where he was, so that a bend further down is not taken for this one
  near(p, from) { let B = 1e9, s = 0; const lo = from === undefined ? 0 : this.seg(max(0, from - 8)), hi = from === undefined ? this.P.length - 2 : this.seg(min(this.len, from + 14)); for (let i = lo; i <= hi; i++) { const u = this.P[i], v = this.P[i + 1], x = v.x - u.x, z = v.z - u.z, t = clamp(((p.x - u.x) * x + (p.z - u.z) * z) / (x * x + z * z), 0, 1), d = (p.x - u.x - x * t) ** 2 + (p.z - u.z - z * t) ** 2; if (d < B) { B = d; s = this.L[i] + (this.L[i + 1] - this.L[i]) * t; } } const q = this.at(s, a), n = this.dir(s, b); return { s, d: Math.sqrt(B), side: (p.x - q.x) * n.z - (p.z - q.z) * n.x, up: p.y - q.y }; }
}
// said once, and only to somebody who has just found out the hard way
const tell = (G, id) => { if (!G.said.has(id)) { G.said.add(id); G.emit('say', { id }); } };
const state = G => G.snow ??= { slides: [], ice: [], winds: [], men: [], disc: { a: 0, w: 0 }, t: 0 };
// ---------------------------------------------------------------- down the mountain on an ironing board
const TRICK = 5; // for half a turn, from a whole one on
// The board stands at the snowboard hire, where all the real ones are gone, in the middle of the only way to the ice. near, wide: how close he comes along the way and across it. show: how long he holds it up. Whoever has come further than the first check in an old save has it already
const HIRE = { near: 1.5, wide: 2.6, show: .95 };
const have = (G, S) => S.iron ??= G.done.has('iron') || !!G.check && G.check.id !== 'drift';
const take = (G, S) => { S.iron = true; G.done.add('iron'); };
function hire(G, S, dt) {
  const H = G.hero, o = S.hire; if (S.show !== undefined) { S.show += dt; H.vel.x = H.vel.z = 0; if (S.show > HIRE.show) { S.show = undefined; H.lock = false; } return; }
  if (have(G, S) || !o || H.lock || H.dead || H.st !== 'ground' || abs(H.pos.x - o.p.x) > HIRE.near || abs(H.pos.z - o.p.z) > HIRE.wide || abs(H.pos.y - o.p.y) > 2) return;
  take(G, S); S.show = 0; H.lock = true; H.yaw = atan2(o.p.x - H.pos.x, o.p.z - H.pos.z); G.emit('iron', { p: o.p }); tell(G, 's_drift');
}
export function ride(G, S, dt, I) {
  const H = G.hero; for (const L of S.slides) if (!L.lines) rails(G, L); if (H.seat) { S.on = null; I.crouch = I.low = I.fire = I.melee = I.throw = I.dodge = I.blow = false; if (H.seat.done) { const L = S.slides.find(l => l.id === 's2'), v = H.seat.v, y = H.seat.yaw; H.seat = null; for (const w of L.wash) w.got = false; H.board = new Board(H, L, L.near(H.pos).s, 8); H.board.up = true; H.board.vy = 3; H.board.yaw = y; S.on = H.board; S.gate = 0; H.emit('pop', { k: 0 }); G.emit('slide', { L }); } return; }
  hire(G, S, dt); const busy = H.rail || H.hook || H.turn || H.cling || H.dead || H.lock || S.wipe; let B = H.board;
  if (!B) {
    S.on = null; if (busy) return; if (S.chair && H.st === 'ground' && hypot(H.pos.x - S.chair.p.x, H.pos.z - S.chair.p.z) < 1.7 && abs(H.pos.y - S.chair.p.y) < 1.5) { take(G, S); H.seat = new Lift(H, S.chair); G.emit('chair', {}); return; }
    for (const L of S.slides) { const n = L.near(H.pos); if (n.s > 2 && n.s < L.len - 14 && n.d < L.wideAt(n.s) * .85 && n.up > -1.8 && n.up < 2.6 && H.vel.y < 3) { take(G, S); B = H.board = new Board(H, L, n.s, clamp(hypot(H.vel.x, H.vel.z), 7, 12)); S.gate = L.gates.findLast(g => g <= n.s + 3) ?? L.gates[0]; G.emit('slide', { L }); break; } } if (!B) return;
  }
  S.on = B; if (S.wipe) return; const L = B.L, n = B.n; if (L.len - B.s < 4.5) { H.board = S.on = null; H.st = 'air'; H.kind = 'fall'; H.vel.y = 3.2; H.tAir = 0; H.jumps = 1; H.gnd = null; G.emit('slideend', { L }); return; }
  for (const g of L.gates) if (B.s > g && g > S.gate && !B.up) S.gate = g;
  // too deep: a cloud of snow, and he is back above the last flag
  // far off beside a run there is no way back on: after a moment that counts as a fall
  S.lost = L.wide && abs(n.side) > L.wideAt(B.s) + 24 ? (S.lost || 0) + dt : 0;
  if (n.up < -11 || H.pos.y < -4 || S.lost > 1.2) { S.lost = 0; S.wipe = .01; G.stats.falls++; H.lock = true; G.emit('wipe', { p: H.pos.clone() }); }
  // the same buttons as on the hoverboard: fire is Dennis' motor, duck the edge
  B.boost = push(B, dt, !!I.fire) && !H.lock; B.duck = !!(I.low || I.crouch); if (B.boost !== !!B.blew) { B.blew = B.boost; G.emit('runboost', { on: B.boost }); }
  I.crouch = I.low = I.fire = I.melee = I.throw = I.dodge = I.blow = false;
}
export function rideAfter(G, S, dt) {
  const H = G.hero, B = H.board; if (H.seat) { H.safe.copy(S.chair.p); H.safeYaw = S.chair.yaw; return; }
  if (S.wipe) { S.wipe += dt; if (S.wipe > .55 && B) { const L = B.L, s = max(3, S.gate), p = L.at(s, a), d = L.dir(s, b), y = G.ph.ray(c.set(p.x, p.y + 6, p.z), DOWN, 12, true)?.p.y ?? p.y; H.pos.set(p.x, y + 1.6, p.z); H.yaw = atan2(d.x, d.z); H.vel.set(0, 0, 0); H.st = 'air'; H.board = S.on = new Board(H, L, s, 14); H.lock = false; S.wipe = 0; G.emit('unwipe', {}); } }
  if (!B) return; if (B.did) { trick(G, B.did); B.did = null; } const L = B.L, g = L.at(S.gate, a), d = L.dir(S.gate, b); H.safe.set(g.x, g.y + .8, g.z); H.safeYaw = atan2(d.x, d.z); G.smash(c.set(H.pos.x + sin(H.yaw) * .8, H.pos.y + .4, H.pos.z + cos(H.yaw) * .8), .8, { hot: true });
  // washers: only the ones near him are there. What he has once taken stays taken until he comes down again from the top
  for (const w of L.wash) { const o = w.s - B.s; if (w.c && !G.coins.includes(w.c)) { w.c = null; w.got = true; } if (!w.c && !w.got && o > -5 && o < 150) { const h = G.ph.ray(c.set(w.p.x, w.p.y + 5, w.p.z), DOWN, 12, true); G.coins.push(w.c = { k: 'money', v: 2, look: 'washer', p: w.p.clone().setY((w.air ? w.p.y : h ? h.p.y : w.p.y) + .6 + w.h), vel: new V3(), t: 1, spin: w.s * .4, on: 0, fy: null, rest: true, near: 2.1 }); } else if (w.c && !w.c.on && (o < -22 || o > 170)) { G.coins.splice(G.coins.indexOf(w.c), 1); w.c = null; } }
}
// a clean landing pays for what he did up there
const trick = (G, d) => { if (!d.ok) return; const m = (d.halves > 1 ? d.halves : 0) + d.flips * 4, n = Math.ceil(m / 2); if (!n) return; for (let i = 0; i < m; i++) G.later.push([.05 + i * .07, () => { G.money += TRICK; G.emit('coin', { v: TRICK, p: G.hero.pos }); }]); G.emit('trick', { n }); };
// ---------------------------------------------------------------- the train
function train(G, S, dt, I) {
  const H = G.hero, on = aboard(H.pos); if (!on) { if (S.train) { S.train = false; S.tun = null; } return; } if (!S.train) { S.train = true; for (const f of G.foes) if (f.pos.y < TRAIN) { f.gone = true; G.emit('gone', { f }); } G.foes = G.foes.filter(f => !f.gone); }
  // still on the rail beside it, or in the air: nothing on the train starts yet
  if (S.hop) { S.wind = S.gust = 0; S.tunT = 2.4; return; } if (S.past) S.past += Catch.CATCH.run * dt;
  // wind from the left: it is heard first, then it pushes. Low down it hardly gets him
  S.wind = 0; S.gust = 0; for (const w of S.winds) { const T = WIND.calm + WIND.warn + WIND.blow; if (abs(H.pos.z - w.p[2]) > w.size[2] + 1 || S.rear !== undefined) { w.t = 0; continue; } const o = w.t || 0; w.t = (o + dt) % T; const k = w.t - WIND.calm; if (k > 0 && o <= WIND.calm) G.emit('gust', { w }); S.gust = k > 0 ? min(1, k / WIND.warn) : 0; if (k > WIND.warn) { S.wind = min(1, (k - WIND.warn) / .25, (T - w.t) / .3 + .1); if (!H.rail && !H.hook && !H.turn && !H.lock) { const v = (H.st === 'air' ? 4.2 : H.crouch ? .5 : 2.7) * S.wind; H.pos.x += w.dir[0] * v * dt; H.pos.z += w.dir[2] * v * dt; } for (const f of G.foes) if (!f.dead && abs(f.pos.z - w.p[2]) < w.size[2]) f.pos.x += w.dir[0] * S.wind * dt * (f.k.fly ? 2 : 0); } }
  // tunnels, as long as he is up on the roofs
  const roof = H.pos.y > DECK + 4 && H.pos.z < 55 && H.pos.z > 20; if (!S.tun && roof && !H.dead && (S.tunT = (S.tunT ?? 2.8) - dt) < 0) { S.tun = { z: H.pos.z - 74, hit: false, bell: false }; }
  if (S.tun) { const q = S.tun; q.z += 24 * dt; const l = (H.pos.z - q.z - 15) / 24; if (!q.bell && l < 1.7) { q.bell = true; G.emit('tunnel', { q }); } q.in = abs(H.pos.z - q.z) < 15; if (q.in && !q.hit && H.pos.y > DECK + 4.3 && !H.crouch && !H.rail) { q.hit = true; tell(G, 's_tunnel'); G.hurt(9, a.set(H.pos.x, H.pos.y, H.pos.z - 2).clone(), 1.6); } for (const f of [...G.foes]) if (!f.dead && f.pos.y + f.k.h > DECK + 6.2 && abs(f.pos.z - q.z) < 15) f.die({ flat: true }); if (q.z > 110) { S.tun = null; S.tunT = 3.4; } }
  // Derek has put out some soup for them, on the box behind the dining car. He takes it from close by, or as he goes past it, over the roof too
  if (H.pos.y > DECK - .3 && (H.pos.z < SOUP.z - .8 || hypot(H.pos.x - SOUP.x, H.pos.z - SOUP.z) < 2) && H.pos.z > GAP && !H.dead && !G.done.has('soup')) { G.done.add('soup'); const n = min(H.hpMax - H.hp, 20); H.hp += n; G.emit('soup', { n, p: SOUP.clone() }); tell(G, 's_soup'); }
  // robots come out of the van behind him until he has uncoupled it
  const o = G.valves.find(o => o.id === 'couple'), past = G.check && (G.check.id === 'front' || G.check.id === 'top'); if (past && S.rear === undefined) { S.rear = 99; if (o) { o.k = 1; o.st = 'done'; } }
  if (o && S.van && S.rear === undefined) { if (o.k >= 1) { S.rear = 0; G.emit('uncoupled', {}); for (const f of G.foes) if (f.pos.z > GAP - .4) { f.gone = true; G.emit('gone', { f }); } G.foes = G.foes.filter(f => !f.gone); } else if (H.pos.z < GAP + .5 && !H.dead) { S.vanT = (S.vanT ?? 1.2) - dt; if (S.vanT < 0 && G.foes.filter(f => f.boxcar && !f.dead).length < 3 && (S.vanN = (S.vanN || 0) + 1) < 13) { S.vanT = 2.3; const x = (Math.random() - .5) * 1.6, f = G.spawnAt('packer', x, DECK + .1, S.van.p[2] + .4, null, PI); f.drop = false; f.boxcar = true; f.vel.set(x, 6.4, -9.5); f.leap = true; f.gnd = false; G.emit('vandoor', { f }); } } }
  else if (S.rear !== undefined) S.rear += dt;
}
// while it runs level with him the second train is solid too: two flat wagons with a wall on the far side (own:side in bake/snow_train.py)
function beside(G, S) {
  if (!S.beside) { const add = (x, y, z, w, h, d) => { const m = new Mover('side', w, h, d, 3); m.pos.set(x, y, z); G.ph.movers.push(m); return m; }; S.beside = [-82.8, -66.8].flatMap(z => [add(11.5, DECK, z, 5.6, .5, 13), add(13.4, DECK + 2.6, z, .3, 2.6, 12)]); }
  for (const m of S.beside) m.on = S.side > .98;
}
// the second train draws level, and over they come
function boarders(G, S, dt) {
  const z = G.zones.flat; if (!z) return; z.rides = true; const live = z.on && !z.fin; if (live) tell(G, 's_beside'); S.side = clamp((S.side || 0) + (live ? dt / 1.6 : -dt / 2.5), 0, 1); beside(G, S); if (!live && !S.side) return; if (z.wave !== S.sideW) { S.sideW = z.wave; let i = 0; for (const f of G.foes) if (f.zone === z && !f.k.fly && !f.dead) { f.over = { t: (z.wave ? .5 : 1.5) + i++ * .28, to: f.home.clone() }; f.pos.set(11.6, DECK, f.home.z); f.vel.set(0, 0, 0); f.to('alert'); f.gnd = true; } }
  for (const f of G.foes) if (f.over && !f.dead) { f.over.t -= dt; if (f.over.t > 0) { f.pos.set(11.6, DECK, f.over.to.z); f.vel.set(0, 0, 0); f.s = 0; f.stag = 0; } else { const T = .95; f.vel.set((f.over.to.x - f.pos.x) / T, 12.5 * T, 0); f.gnd = false; f.leap = true; f.over = null; G.emit('leap', { f }); } }
}
// ---------------------------------------------------------------- the goods train in the yard
// Out of one tunnel, round the bend and into the other, always the same way. The wagons bring the robots: they ride in and jump off, nobody falls from the sky. Bell and lamps come first; whoever stands on the rails is knocked over, robots too
export class Loop {
  constructor(e) { [this.x0, this.y, this.z] = e.p; this.r = e.r; this.x1 = e.x1; this.cx = (this.x0 + this.x1) / 2; this.arc = PI * this.r; this.lead = 18; this.len = this.lead * 2 + this.arc; this.zone = e.zone; this.s = 0; this.v = 0; this.st = 'away'; this.t = LINE.every - 3.5; this.n = 0; this.cars = LINE.cars.map(d => ({ d, p: new V3(this.x0, this.y, this.z + this.lead), a: PI, on: false })); this.marks = [...Array(11)].map((_, i) => { const s = this.lead + this.arc * (i + .5) / 11, p = new V3(); this.at(s, p); return { s, p }; }); }
  // where the line is s metres along, and which way it runs there
  at(s, o) { const q = s - this.lead, f = q / this.r; if (q < 0) { o.set(this.x0, this.y, this.z - q); return PI; } if (q > this.arc) { o.set(this.x1, this.y, this.z + q - this.arc); return 0; } o.set(this.cx + cos(f) * this.r, this.y, this.z - sin(f) * this.r); return atan2(-sin(f), -cos(f)); }
  place() { for (const c of this.cars) { const s = this.s + c.d; c.a = this.at(s, c.p); c.on = this.st === 'run' && s > 5 && s < this.len - 5; } }
}
function goods(G, S, dt) {
  const q = S.loop, z = q && G.zones[q.zone]; if (!z) return; z.rides = true; const H = G.hero, gate = G.doors.bar2, on = z.on && !z.fin; if (gate && !gate.open && H.pos.x > 14.3 && H.pos.x < 16 && H.pos.z < -100 && H.pos.y < q.y + 12) H.pos.x = 14.3; // nobody jumps over the shut gate
  if (!on && q.st === 'away') { if (!z.fin) { q.t = LINE.every - 3.5; q.n = 0; } return; } q.t += dt;
  if (z.wave > q.n && on) { q.n = z.wave; q.load = []; let i = 0; for (const f of G.foes) if (f.zone === z && !f.dead && f.s < .2) { const n = i++, d = f.home; f.ride = { car: 1 + n % 2, x: n % 4 < 2 ? -.45 : .45, z: ((n >> 2) - .5 + (n % 4 < 2 ? 0 : .5)) * 1.7, s: q.lead + q.r * clamp(atan2(q.z - d.z, d.x - q.cx), .28, 2.5) }; q.load.push(f); } }
  if (z.wave < q.n) q.n = max(0, z.wave); const load = G.foes.some(f => f.ride && !f.dead);
  if (q.st === 'away') { if (load || q.t > LINE.every && z.left > 1) { q.st = 'bell'; q.t = 0; q.s = 3; q.v = 0; q.full = load; G.emit('goodsbell', { q }); } }
  else if (q.st === 'bell') { for (const m of q.marks) G.warn(m.p, 1.9, min(1, q.t / LINE.bell)); if (q.t > LINE.bell) { q.st = 'run'; q.v = LINE.v; q.hit = 0; q.struck = new Set(); G.emit('goodsrun', { q }); } }
  else { q.s += q.v * dt; for (const m of q.marks) if (m.s > q.s + 4) G.warn(m.p, 1.9, 1); if (q.s + LINE.cars[2] > q.len) { q.st = 'away'; q.t = 0; q.v = 0; G.emit('goodsgone', { q }); } } q.place();
  for (const f of G.foes) if (f.ride && !f.dead) { const r = f.ride, c = q.cars[r.car], k = cos(c.a), n = sin(c.a); f.pos.set(c.p.x + r.x * k + r.z * n, q.y + LINE.floor + (f.k.fly ? 1 : 0), c.p.z - r.x * n + r.z * k); f.vel.set(0, 0, 0); f.s = 0; f.stag = 0; f.yaw = c.a; f.gnd = true; if (q.st === 'run' && q.s + c.d > r.s) { const T = f.k.heavy ? 1.05 : .9; f.ride = null; if (!f.k.fly) { f.vel.set((f.home.x - f.pos.x) / T, 12.5 * T - LINE.floor / T, (f.home.z - f.pos.z) / T); f.gnd = false; f.leap = true; } G.emit('leap', { f }); } }
  if (q.st !== 'run') return;
  for (let i = 0; i < 3; i++) { const c = q.cars[i], n = sin(c.a), k = cos(c.a), L = i ? 2.75 : 3.3, w = i ? 1.25 : 1.55, up = i ? 1.7 : 3; if (!c.on) continue; const side = (p, r) => { const x = p.x - c.p.x, z = p.z - c.p.z, l = x * n + z * k, o = x * k - z * n; return abs(l) < L + r && abs(o) < w + r && p.y < q.y + up && p.y > q.y - 1 ? o || .01 : 0; };
    // off the rails with him: a knock, and never inside the engine
    const o = H.lock ? 0 : side(H.pos, .32); if (o) { const u = Math.sign(o); if (q.t - q.hit > 1.2) { q.hit = q.t; tell(G, 'plough1'); G.hurt(16, a.set(H.pos.x - u * k, H.pos.y, H.pos.z + u * n).clone(), 2.2); } const d = min(dt * 14, w + .36 - abs(o)) * u; H.pos.x += k * d; H.pos.z -= n * d; }
    for (const f of [...G.foes]) { if (f.dead || f.ride || f.leap || q.struck.has(f)) continue; const o = side(f.pos, f.k.r * .7); if (!o) continue; q.struck.add(f); if (f.k.heavy) f.hit(f.max * .5, a.set(f.pos.x - Math.sign(o) * k, f.pos.y, f.pos.z + Math.sign(o) * n).clone(), { splash: 1, push: 16 }); else f.die({ flat: true }); G.emit('goodshit', { p: f.pos }); }
  }
}
// off the train and on the platform, at the check before the turntable
export const OFF = [2.6, 150.75, 32.4];
export function arrive(G) { const S = state(G), H = G.hero, k = G.checks.find(c => c.id === 'top'); H.lock = false; H.put(...OFF, PI); H.vel.set(0, 0, 0); S.lift = false; S.tun = null; for (const f of G.foes) if (f.pos.y > TRAIN) { f.gone = true; G.emit('gone', { f }); } G.foes = G.foes.filter(f => !f.gone); if (k && G.check !== k) { G.check = k; G.emit('check', { id: k.id }); } G.emit('top', {}); }
export default {
  races,   // against the clock (snow_slopes.js)
  ent(G, e) {
    const S = state(G); if (e.k === 'slide') { const L = new Slide(e); S.slides.push(L); // washers: [from, to, how far left at the start, at the end, how high, how far they sway]
      for (const [s0, s1, a0, a1, h = 0, wave = 0] of e.coins || [[12, L.len - 14, 0, 0, 0, L.w * .42]]) for (let s = s0; s <= s1; s += 3) { const air = L.jumps.some(([j, g]) => s > j - 1 && s < j + g + 1), p = L.at(s, new V3()), d = L.dir(s, a), l = hypot(d.x, d.z), k = a0 + (a1 - a0) * (s - s0) / (s1 - s0) + sin((s - s0) * (wave > 4 ? .042 : .085)) * wave; p.x += d.z / l * k; p.z -= d.x / l * k; L.wash.push({ s, p, h, air, c: null, got: false }); } }
    else if (e.k === 'seat') S.chair = { p: new V3(...e.p), yaw: (e.a || 0) * PI / 180, up: new THREE.CatmullRomCurve3(e.up.map(p => new V3(...p))), top: new THREE.CatmullRomCurve3(e.top.map(p => new V3(...p))) };
    else if (e.k === 'icicle') S.ice.push({ p: new V3(...e.p), foot: e.foot, y: 0, v: 0, st: 'hang', t: 0, at: new V3(e.p[0], e.foot, e.p[2]) }); else if (e.k === 'wind') S.winds.push({ ...e, t: 0 }); else if (e.k === 'snowman') S.men.push({ p: new V3(...e.p), a: (e.a || 0) * PI / 180, s: e.sc || 1, on: true });
    else if (e.k === 'loop') S.loop = new Loop(e); else if (e.k === 'arm') S.arm = { p: new V3(...e.p), h: e.h, k: 0 }; else if (e.k === 'van5') S.van = e; else if (e.k === 'up') S.up = e; else if (e.k === 'hire') S.hire = { p: new V3(...e.p), yaw: (e.a || 0) * PI / 180 }; else if (e.k === 'climb') S.climb = new Slide(e); else if (e.k === 'window') S.window = e; else return false; return true;
  },
  before(G, dt, I) {
    const S = state(G), H = G.hero, p = H.pos; S.t += dt; sign(G); Catch.before(G, S, dt, I); ride(G, S, dt, I); train(G, S, dt, I); boarders(G, S, dt); goods(G, S, dt);
    // how deep is too deep, here
    let y = .25; if (!G.wet) { G.skin = aboard(p) && p.x > -110 && !H.board && !H.seat ? SNOW : null; if (H.board || H.seat) y = -20; else if (S.hop) y = 200; else if (p.x < -110) y = DEEP; else if (p.y > TRAIN) y = S.rear > .5 && S.rear < 98 && p.z > GAP + .2 || S.rear > 98 && p.z > GAP + .2 ? 900 : SNOW + .1; else if (hypot(p.x, p.z) < 46) y = 138.5; else if (!H.rail && p.x > 100 && p.z > -50 && p.z < 62) y = 62; else if (!H.rail && p.x > 138 && p.z <= -50) y = 31; else if (p.x > (p.z < -140 ? 88 : 87) && p.z <= -50) y = 6; else if (!H.rail && p.x > 36 && p.z < -131 && p.x < (p.z < -140 ? 88 : 80)) y = 27; else if (p.x > 14 && p.x < 104 && p.z < -110) y = 17; }   // off the mountain: caught before he touches the slopes far below, never while he stands on them
    G.floorY = y;
    for (const q of S.ice) { q.t += dt; if (q.st === 'hang') { if (!H.dead && hypot(p.x - q.p.x, p.z - q.p.z) < 3.4 && p.y < q.p.y && p.y > q.foot - 2) { q.st = 'shake'; q.t = 0; G.emit('crack', { q }); } } else if (q.st === 'shake') { G.warn(q.at, 1.1, q.t / 1.1, 1); if (q.t > .6) { q.st = 'fall'; q.v = 0; } } else if (q.st === 'fall') { G.warn(q.at, 1.1, 1, 1); q.v += 30 * dt; q.y += q.v * dt; if (q.y >= q.p.y - q.foot - 1.2) { q.st = 'gone'; q.t = 0; G.emit('icefall', { p: q.at }); if (hypot(p.x - q.at.x, p.z - q.at.z) < 1.2 && abs(p.y - q.foot) < 2) G.hurt(8, q.at, 1.2); for (const f of [...G.foes]) if (!f.dead && !f.k.boss && f.pos.distanceTo(q.at) < 1.3 + f.k.r) f.hit(60, q.at, { push: 5, lift: 4 }); G.smash(q.at, 1); } } else if (q.t > 8) { q.st = 'hang'; q.y = 0; q.t = 0; } }
    for (const m of S.men) { if (m.on && m.p.distanceTo(p) < (H.board ? 1.6 : 1.25) * m.s) { m.on = false; m.t = G.time; G.emit('snowman', { m }); if (H.board) { G.money += 12; G.emit('coin', { v: 12, p: m.p }); } else G.pay(a.copy(m.p).setY(m.p.y + .8).clone(), 12); } else if (!m.on && G.time - m.t > 40 && m.p.distanceTo(p) > 30) m.on = true; }
    // the arm of the old signal brings the swing point round over the hole
    if (S.arm) { const o = G.valves.find(o => o.hook === 'arm'), h = o?.h || G.hooks.find(h => h.id === 'arm'); if (h) { const t = h.at0 ??= h.p.clone().setY(h.top ?? h.p.y), k = o ? o.k : 1, x = t.x - S.arm.p.x, z = t.z - S.arm.p.z, w = atan2(x, z) + (1 - k) * 1.9, r = hypot(x, z); S.arm.yaw = w; S.arm.r = r; S.arm.k = k; h.p.set(S.arm.p.x + sin(w) * r, t.y, S.arm.p.z + cos(w) * r); } }
    // the floor that turns takes everybody along
    const D = S.disc; if (D.w) { D.a = wrap(D.a + D.w * dt); const go = q => { const x = q.x, z = q.z; if (hypot(x, z) < 13) { const s = sin(D.w * dt), k = cos(D.w * dt); q.x = x * k + z * s; q.z = z * k - x * s; } }; if (p.y > 145 && p.y < TRAIN) { if (H.st === 'ground' && !H.lock) go(p); for (const f of G.foes) if (!f.k.boss && f.gnd && !f.k.fly) go(f.pos); } }
  },
  after(G, dt, I) {
    const S = state(G), H = G.hero; rideAfter(G, S, dt); walkIn(G, S, dt); walls(G, S, dt);
    // the cable goes into the cloud, and comes out of it beside the track (snow_catch.js)
    if (H.rail?.r.id === 'cable' && H.rail.s > H.rail.r.len - 5) { H.rail.r.off = G.time + 1; Catch.start(G, S, true); } else Catch.after(G, S, dt);
    const z = G.zones.flat; if (z?.fin && G.doors.bar3 && !G.doors.bar3.open) G.open('bar3');
    // the last wagon: through the tunnel and up. The scene `summit` shows it and calls `arrive` when he stands on the platform; without a picture (tests) he is there at once
    if (S.up && !S.lift && aboard(H.pos) && H.pos.z < S.up.p[2] + 1.5 && H.st === 'ground' && !H.dead && !H.lock) { S.lift = true; H.lock = true; S.film = false; G.emit('goup', {}); if (!S.film) G.later.push([1.1, () => arrive(G)]); }
  },
};
