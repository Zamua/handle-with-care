// The two brothers together. They share what they can take: whoever is hit, it goes off the same bar, so nobody has to choose. One holds, one hits, and at the end both at once. What they run into is each other.
// Every move is a small script (function*) that waits for the two; what the body does in each is the Foreman's own (src/sim/foes.js): hook, load, stamp, charge, hot
import * as THREE from 'three'; import { Foe } from '../../sim/foes.js'; import { wrap } from '../../sim/hero.js'; import { DO } from './calls.js'; import { state } from '../home_rules.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), wall = new V3(), clamp = (x, l, h) => min(h, max(l, x)), base = Foe.prototype.foreman, hit0 = Foe.prototype.hit;
export const C = [-80.4, 8, 27.3], HP = .74, APART = 5.3, BUMP = 5.0, EDGE = 10.6;
const PLAN = [['hook', 'wall', 'load', 'open'], ['wall', 'rings', 'hook', 'open', 'wall', 'load', 'open'], ['both', 'rings', 'wall', 'open', 'both', 'load', 'open']];
// where the engine drives: up the street from the harbor front, once round Hob's lane and out again
export const TRACK = [[-67.6, 68], [-67.6, 58], [-68.2, 48], [-72, 38.5], [-79.6, 29], [-86.2, 21.6], [-90.4, 23], [-90, 31], [-84.6, 36.6], [-76.4, 37.4], [-70, 43], [-67.8, 52], [-67.6, 60], [-67.6, 68]], SPEED = 15;
export const duo = G => state(G).duo, home = () => new V3(...C);
export function spawn(G) {
  const z = G.zones.yard; G.fight = z; G.clearBoss?.(); const D = state(G).duo = { G, ph: 0, turn: 0, i: 0, crashed: false, run: null, train: null, over: false }; for (const [n, x, s] of [['a', 6, -1], ['b', -6, 1]]) { const f = D[n] = G.spawnAt('foreman', C[0] + x, C[1], C[2] - 6, z, s * .5); f.home = home(); f.drop = false; f.max = f.hp = Math.round(f.max * HP); f.phase = 0; f.duo = D; f.night = n === 'a'; f.foreman = step; f.next = function () { this.to('guard'); }; f.to('enter'); }
  D.a.bro = D.b; D.b.bro = D.a; const share = k => { D.b.hp = D.a.hp = max(0, k); };
  D.a.hit = function (n, from, o) { const k = hit0.call(this, n, from, o); share(this.hp); return k; }; D.b.hit = function (n, from, o) { const k = hit0.call(this, n, from, o); if (this.hp <= .01) { D.a.hp = 0; D.a.lastHit = this.lastHit; this.hp = 1; D.a.die(o); } else share(this.hp); return k; }; D.b.die = () => { D.b.hp = 1; D.a.hp = 0; D.a.die({}); };
  z.left = 1; z.wave = 0; z.waves = [[]]; return D;
}
// the talking is over
export function begin(G) { const D = duo(G); if (!D || D.run) return; for (const f of [D.a, D.b]) f.to('roar'); D.run = script(D); D.run.next(); }
// where he stands while it is not his turn: goal(), and how fast he goes there
function guard(f, dt, to) {
  const g = f.goal?.(), face = min(2.6, max(-2.6, wrap(to - f.yaw) * 2)); f.yv = (f.yv || 0) + (face - (f.yv || 0)) * min(1, dt * 9); f.yaw = wrap(f.yaw + f.yv * dt); f.vg ??= 0; if (!g) { f.moveV = 0; f.vg = 0; return; }
  const x = g.x - f.pos.x, z = g.z - f.pos.z, l = hypot(x, z), v = min(l * 2.2, f.fast || 3.8); f.vg += clamp(v - f.vg, -14 * dt, 9 * dt); f.near = l; if (l > .15) { f.pos.x += x / l * f.vg * dt; f.pos.z += z / l * f.vg * dt; f.moveV = f.vg; } else f.moveV = 0;
}
function step(dt, d, to, H) {
  const D = this.duo, G = this.G; if (this.dough > 0) this.dough -= dt; if (this.st === 'enter') return; if (this.st === 'guard') return guard(this, dt, to);
  if (this.st === 'lift') { const t = this.s, y0 = C[1]; this.pos.y = y0 + (t < 1.5 ? 2.6 * sin(min(1, t / 1.4) * PI / 2) : max(0, 2.6 - 24 * (t - 1.5) ** 2)); if (t > 1.5 && this.pos.y <= y0 + .01) { this.pos.y = y0; G.emit('pound', { p: this.pos.clone(), k: 1.2 }); open(this); } return; }
  if (this.st === 'drag') { const k = this.drag, x = k.x - this.pos.x, z = k.z - this.pos.z, l = hypot(x, z) || 1; if (hypot(this.pos.x - C[0], this.pos.z - C[2]) < EDGE + .6 || x * (this.pos.x - C[0]) + z * (this.pos.z - C[2]) < 0) { this.pos.x += x / l * 2.6 * dt; this.pos.z += z / l * 2.6 * dt; } this.moveV = 2.6; if (this.s > 1.5) open(this); return; }
  if (this.phase !== D.ph) this.phase = D.ph; const hp = this.hp; this.hp = this.max * [.9, .5, .2][D.ph]; base.call(this, dt, d, to, H); this.hp = hp;
}
// his vents stand open: now he can be hurt
export const open = (f, quiet) => { f.skid = f.run = 0; f.to('hot'); if (!quiet) f.G.emit('hot', { f }); };
// ---- the scripts. yield: one step, gives back dt
const wait = function* (s) { while (s > 0) s -= yield; }, until = function* (ok, most = 9) { while (!ok() && most > 0) most -= yield; };
const free = f => f.st === 'guard', idle = function* (...L) { yield* until(() => L.every(free), 12); for (const f of L) if (!free(f)) f.to('guard'); };
const inside = (p, r = EDGE) => { const x = p.x - C[0], z = p.z - C[2], l = hypot(x, z); if (l > r) { p.x = C[0] + x / l * r; p.z = C[2] + z / l * r; } return p.setY(C[1]); };
// so far from Hob, on the side w away from where he is seen from the middle
const beside = (G, f, w, r) => { const g = f.at_ ??= new V3(); return () => { const H = G.hero.pos, q = atan2(H.x - C[0], H.z - C[2]) + w; return inside(g.set(C[0] + sin(q) * r, 0, C[2] + cos(q) * r)); }; };
// on the far side of Hob, seen from the brother
const behind = (G, f, from, r) => { const g = f.at_ ??= new V3(); return () => { const H = G.hero.pos, x = H.x - from.pos.x, z = H.z - from.pos.z, l = hypot(x, z) || 1; return inside(g.set(H.x + x / l * r, 0, H.z + z / l * r)); }; };
const back = (G, f) => { f.goal = beside(G, f, f.night ? 2.3 : -2.3, 7.5); f.fast = 3.8; };
const MOVES = {
  *hook(D, L, O) { back(D.G, O); L.n = 0; L.to('hook'); L.n = 1 + D.ph > 1 ? 1 : 0; yield* idle(L); back(D.G, L); O.n = 0; O.to('hook'); yield* idle(O); },
  *load(D, L, O) { back(D.G, O); L.to('load'); L.n = 0; if (D.ph) { yield* wait(1.4); O.to('hook'); O.n = D.ph; } yield* idle(L, O); },
  // one on each side of him, and both stamp at once: two rings that meet where he stands
  *rings(D, L, O) { for (const [f, s] of [[L, 1], [O, -1]]) { f.goal = beside(D.G, f, s * 1.75, 7.6); f.fast = 6; } yield* until(() => L.near < 1 && O.near < 1, 2.6); for (const f of [L, O]) { f.to('stamp'); f.n = D.ph; } yield* idle(L, O); },
  // one goes round behind him, the other comes: the brother is the wall. Whoever steps aside in time lets them run into each other
  *wall(D, L, O) { L.goal = null; O.goal = behind(D.G, O, L, 6); O.fast = 6.6; const H = D.G.hero; if (hypot(H.pos.x - L.pos.x, H.pos.z - L.pos.z) < 6) { L.goal = beside(D.G, L, PI, 6); L.fast = 5; } yield* until(() => O.near < 1.3, 2.8); L.goal = null; L.to('charge'); L.n = 0; yield* until(() => L.s > .62 || !(L.st === 'charge'), 2); O.goal = null; D.wall = true; yield* idle(L); D.wall = false; },
  // both of them at him, from two sides
  *both(D, L, O) { const G = D.G; L.goal = beside(G, L, 2.1, 8.5); O.goal = behind(G, O, L, 8); L.fast = O.fast = 7; yield* until(() => L.near < 1.2 && O.near < 1.6, 3.2); L.goal = O.goal = null; for (const f of [L, O]) { f.to('charge'); f.n = 0; } D.wall = true; yield* idle(L, O); D.wall = false; },
  // out of breath, and the other steps in front of him
  *open(D, L, O) { if (D.crashed) { D.crashed = false; return; } back(D.G, O); open(L); yield* wait(2.1); if (L.st === 'hot') { const g = O.at_ ??= new V3(); O.goal = () => { const H = D.G.hero.pos, x = H.x - L.pos.x, z = H.z - L.pos.z, l = hypot(x, z) || 1; return inside(g.set(L.pos.x + x / l * 5.6 + z / l * 1.6, 0, L.pos.z + z / l * 5.6 - x / l * 1.6)); }; O.fast = 5; yield* until(() => O.near < 1 || L.st !== 'hot', 1.8); O.to('hook'); O.n = D.ph; } yield* idle(L, O); },
  // the late train. Both stand in the way and look at it
  *train(D, L, O) { const G = D.G, T = D.train = track(G); T.on = true; G.emit('latetrain', { T }); const P = T.at(T.hit, new V3()); L.goal = () => a.set(P.x + 2.2, C[1], P.z - 2.4); O.goal = () => wall.set(P.x - 3.4, C[1], P.z + 3.1); L.fast = O.fast = 4.6; yield* until(() => T.done, 16); yield* idle(L, O); },
};
function* script(D) {
  const G = D.G; yield* idle(D.a, D.b); for (;;) {
    if (D.next > D.ph) { D.ph = D.next; D.i = 0; D.crashed = false; for (const f of [D.a, D.b]) { f.phase = D.ph; f.goal = null; f.to('roar'); } G.emit('roar', { f: D.a, ph: D.ph }); const n = D.ph === 1 ? 4 : 3; for (let i = 0; i < n; i++) { const w = i * 2 * PI / n + .8; G.spawnAt(D.ph === 1 ? 'packer' : 'drone', C[0] + sin(w) * 10, C[1], C[2] + cos(w) * 10); } yield* idle(D.a, D.b); }
    if (D.ph && !D.ran && D.a.hp < D.a.max * .46) { D.ran = true; yield* MOVES.train(D, D.a, D.b); D.crashed = false; continue; }
    const P = PLAN[D.ph], m = P[D.i++ % P.length], L = D.turn ? D.b : D.a, O = L.bro; if (m !== 'open') D.turn = 1 - D.turn; yield* MOVES[m](D, L, O); yield* wait(.5);
  }
}
// ---- the engine's way as a table: places every quarter of a metre
function track(G) {
  const c = new THREE.CatmullRomCurve3(TRACK.map(([x, z]) => new V3(x, 0, z))), len = c.getLength(), n = Math.round(len * 2), P = c.getSpacedPoints(n); let y = 8; for (const [i, p] of P.entries()) { const h = G.ph.ray(new V3(p.x, 13, p.z), new V3(0, -1, 0), 12, true); y = p.y = h ? h.p.y : y; } for (let k = 0; k < 6; k++) for (let i = 1; i < n; i++) P[i].y = (P[i - 1].y + P[i].y * 2 + P[i + 1].y) / 4;
  const T = { s: 6, v: 0, len, P, t: 0, on: false, done: false, pos: new V3(), yaw: 0, met: new Set(), at: (s, o) => { const u = clamp(s / len, 0, 1) * n, i = min(n - 1, u | 0); return o.lerpVectors(P[i], P[i + 1], u - i); } }; T.hit = [...Array(200)].map((_, i) => i / 200 * len).reduce((b, s) => T.at(s, a).distanceTo(wall.set(C[0], C[1], C[2])) < T.at(b, a).distanceTo(wall) ? s : b, 0); return T;
}
const f1 = new V3(), f2 = new V3(); const lie = T => { T.at(T.s + 3, f1); T.at(max(0, T.s - 3), f2); T.pos.copy(f1).add(f2).multiplyScalar(.5); T.yaw = atan2(f1.x - f2.x, f1.z - f2.z); T.pitch = -Math.asin(clamp((f1.y - f2.y) / 6, -1, 1)); };
function train(G, D, dt) {
  const T = D.train, H = G.hero; if (!T?.on) return; T.t += dt; if (T.t < 1.6) { lie(T); T.marks ??= [...Array(9)].map((_, i) => T.at(T.hit - 13 + i * 3.4, new V3())); } T.v = T.t < .9 ? 0 : min(SPEED, T.v + 14 * dt); T.s += T.v * dt; lie(T); if (T.s < T.hit + 14) for (const [i, m] of T.marks.entries()) if (T.hit - 13 + i * 3.4 > T.s) G.warn(m, 2.2, min(1, T.t / 2.4));
  const s = sin(T.yaw), c = cos(T.yaw), rel = p => { const x = p.x - T.pos.x, z = p.z - T.pos.z; return [x * s + z * c, x * c - z * s]; }; for (const f of [D.a, D.b]) { const [l, o] = rel(f.pos); if (!T.met.has(f) && l < 6.4 && l > -3 && abs(o) < 4.4 && T.v > 8) { T.met.add(f); f.shove = { x: c * (o < 0 ? -1 : 1), z: -s * (o < 0 ? -1 : 1), v: 15 }; open(f); G.emit('trainhit', { f, p: f.pos.clone().setY(C[1] + 3) }); } }
  for (const f of G.foes) if (!f.k.boss && !f.dead && !f.k.fly) { const [l, o] = rel(f.pos); if (abs(l) < 4.3 && abs(o) < 2) f.die({ flat: true }); }
  if (!H.dead && !H.lock && H.pos.y < T.pos.y + 2.7) { const [l, o] = rel(H.pos), side = abs(o) < 2.0, u = o < 0 ? -1 : 1; if (side && l < 4.5 && l > -4.1) { if (!T.bit && T.v > 4) { T.bit = 1; G.hurt(12, a.set(H.pos.x - c * u - s, H.pos.y, H.pos.z + s * u - c).clone(), 2.4); } const k = min(dt * 18, 2.0 - abs(o)); H.pos.x += c * u * k; H.pos.z -= s * u * k; } }
  if (T.s > T.len - 5) { T.on = false; T.done = true; G.emit('traingone', {}); }
}
// ---- once a step, before everybody moves
export function direct(G, dt) {
  const D = duo(G); if (!D) return; if (D.a.gone || !G.foes.includes(D.a) && !D.over) { state(G).duo = null; return; } if (D.a.dead) { if (!D.over) { D.over = true; D.b.to('enter'); D.b.goal = null; if (D.train) D.train.on = false; for (const f of [...G.foes]) if (!f.k.boss && !f.dead) f.die({ quiet: true }); } return; }
  if (!D.run) return; const ph = D.a.hp > D.a.max * .64 ? 0 : D.a.hp > D.a.max * .30 ? 1 : 2; if (ph > D.ph) D.next = ph; D.run.next(dt); train(G, D, dt);
  const { a: A, b: B } = D; for (const f of [A, B]) if (f.shove) { const q = f.shove; f.pos.x += q.x * q.v * dt; f.pos.z += q.z * q.v * dt; q.v -= 34 * dt; if (q.v <= 0) f.shove = null; }
  const x = A.pos.x - B.pos.x, z = A.pos.z - B.pos.z, l = hypot(x, z) || 1, run = f => f.st === 'charge' && f.run > 2 && !f.skid;
  // into each other: both see stars
  if (l < BUMP + .5 && (run(A) || run(B)) && !A.shove && !B.shove) { const q = [A, B].find(run), w = q.bro; if (cos(q.yaw) * (w.pos.z - q.pos.z) + sin(q.yaw) * (w.pos.x - q.pos.x) > l * .5) { D.crashed = true; const p = A.pos.clone().add(B.pos).multiplyScalar(.5).setY(C[1] + 3.6); open(q); open(w, true); q.shove = { x: -sin(q.yaw), z: -cos(q.yaw), v: 5 }; w.shove = { x: sin(q.yaw), z: cos(q.yaw), v: 5 }; G.emit('brothers', { p }); } }
  if (l < APART) { const k = max(4.4 - l, min((APART - l), (run(A) || run(B) || A.shove || B.shove ? 18 : 6) * dt)), still = f => f.st !== 'guard' || !f.goal, wa = still(A) && !still(B) ? 0 : still(B) && !still(A) ? 1 : .5; A.pos.x += x / l * k * wa; A.pos.z += z / l * k * wa; B.pos.x -= x / l * k * (1 - wa); B.pos.z -= z / l * k * (1 - wa); }
  for (const f of [A, B]) { const x = f.pos.x - C[0], z = f.pos.z - C[2], l = hypot(x, z), R = EDGE + 1; if (l > R) { f.pos.x = C[0] + x / l * R; f.pos.z = C[2] + z / l * R; } if ((f.shove || f.st === 'guard') && f.inWall(f.pos.x, f.pos.z, wall)) f.pos.add(wall); }
}
// ---- the neighbors can do something about the big ones, too: they open the moment
const big = (G, n) => { const D = duo(G); return !D?.run || D.a.dead ? [] : [D.a, D.b].filter(f => !/roar|hot|lift|drag|enter/.test(f.st)).sort((x, y) => x.pos.distanceToSquared(n.p) - y.pos.distanceToSquared(n.p)).slice(0, 1); };
for (const [who, at, st] of [['oakley', .6, 'drag'], ['finch', .9, 'lift'], ['baker', .7, 'stuck']]) {
  const was = { ...DO[who] }; DO[who].pick = (G, n) => { const L = who === 'baker' ? [] : was.pick(G, n); return L.length ? L : duo(G)?.run && G.fight ? big(G, n) : was.pick(G, n); };
  DO[who].step = (G, n, dt) => { const f = n.L[0]; if (!f?.duo) return was.step(G, n, dt); if (n.hit || n.t < at || f.dead) return; n.hit = 1; f.skid = f.run = 0; if (st === 'stuck') { f.stuck = 3.2; f.dough = 3.2; G.emit('dough', { n, f }); open(f); } else { f.drag = n.p; f.to(st); G.emit(st === 'lift' ? 'lifted' : 'dragged', { n, f }); } };
}
