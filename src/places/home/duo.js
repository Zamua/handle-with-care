// The two brothers together. They share what they can take: whoever is hit, it goes off the same bar, so nobody has to choose. One holds, one hits, and at the end both at once. What they run into is each other.
// Every move is a small script (function*) that waits for the two; what the body does in each is the Foreman's own (src/sim/foes.js): pounce, charge, hot; or theirs alone (pairs.js)
import * as THREE from 'three'; import { Foe } from '../../sim/foes.js'; import { wrap } from '../../sim/hero.js'; import { tidy, smash } from '../../sim/hurl.js'; import { DO } from './calls.js'; import { state } from '../home_rules.js'; import { fetch, bat, rope, direct2, turnRope } from './pairs.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), wall = new V3(), clamp = (x, l, h) => min(h, max(l, x)), base = Foe.prototype.foreman, hit0 = Foe.prototype.hit;
export const C = [-80.4, 8, 27.3], HP = .74, APART = 5.3, BUMP = 7.4, EDGE = 10.6;
// four moves that only two can do. The first in the first two parts is new in it
// they come as strings, always in the same order: '+' is the one who does not wait for his brother to nod. After each string one of them is out of breath, or both have run into each other
const PLAN = [['pass', '+rush', 'open'], ['rope', '+toss', 'open', 'pass', '+rush', '+rush', 'open'], ['toss', '+rush', '+rush', 'open', 'rope', '+pass', '+rush', '+rush', 'open']];
// where the engine drives: up the street from the harbor front, once round Hob's lane and out again
export const TRACK = [[-67.6, 68], [-67.6, 58], [-68.2, 48], [-72, 38.5], [-79.6, 29], [-86.2, 21.6], [-90.4, 23], [-90, 31], [-84.6, 36.6], [-76.4, 37.4], [-70, 43], [-67.8, 52], [-67.6, 60], [-67.6, 68]], SPEED = 15;
export const duo = G => state(G).duo, home = () => new V3(...C);
export function spawn(G) {
  const z = G.zones.yard; G.fight = z; G.clearBoss?.(); const D = state(G).duo = { G, ph: 0, turn: 0, i: 0, crashed: false, run: null, train: null, over: false }; for (const [n, x, s] of [['a', 6, -1], ['b', -6, 1]]) { const f = D[n] = G.spawnAt('foreman', C[0] + x, C[1], C[2] - 6, z, s * .5); f.home = home(); f.drop = false; f.max = f.hp = Math.round(f.max * HP); f.phase = 0; f.long = 150; f.duo = D; f.night = n === 'a'; f.foreman = step; f.next = function () { this.to('guard'); }; f.to('enter'); }
  D.a.bro = D.b; D.b.bro = D.a; /* one limit for both of them, see pace in foes.js */ const both = (f, n, from, o) => { f.room = D.room; f.roomT = D.roomT; const k = hit0.call(f, n, from, o); D.room = f.room; D.roomT = f.roomT; return k; }, share = k => { D.b.hp = D.a.hp = max(0, k); };
  D.a.hit = function (n, from, o) { const k = both(this, n, from, o); share(this.hp); return k; }; D.b.hit = function (n, from, o) { const k = both(this, n, from, o); if (this.hp <= .01) { D.a.hp = 0; D.a.lastHit = this.lastHit; this.hp = 1; D.a.die(o); } else share(this.hp); return k; }; D.b.die = () => { D.b.hp = 1; D.a.hp = 0; D.a.die({}); };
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
  if (this.st === 'fetch') return fetch(this, dt); if (this.st === 'bat') return bat(this, dt); if (this.st === 'rope') return;
  if (this.st === 'heft') { this.yaw = wrap(this.yaw + clamp(wrap(atan2(this.bro.pos.x - this.pos.x, this.bro.pos.z - this.pos.z) - this.yaw) * 5, -3, 3) * dt * (this.s < .6 ? 1 : 0)); this.moveV = 0; if (this.s > 1.5) this.to('guard'); return; }
  if (this.phase !== D.ph) this.phase = D.ph; const hp = this.hp; this.hp = this.max * [.9, .5, .2][D.ph]; base.call(this, dt, d, to, H); this.hp = hp;
}
// his vents stand open: now he can be hurt
export const open = (f, quiet) => { f.skid = f.run = 0; f.dazed = 0; f.to('hot'); if (!quiet) f.G.emit('hot', { f }); };
// ---- the scripts. yield: one step, gives back dt
const wait = function* (s) { while (s > 0) s -= yield; }, until = function* (ok, most = 9) { while (!ok() && most > 0) most -= yield; };
const free = f => f.st === 'guard', idle = function* (...L) { yield* until(() => L.every(free), 12); for (const f of L) if (!free(f)) f.to('guard'); };
const inside = (p, r = EDGE) => { const x = p.x - C[0], z = p.z - C[2], l = hypot(x, z); if (l > r) { p.x = C[0] + x / l * r; p.z = C[2] + z / l * r; } return p.setY(C[1]); };
// so far from Hob, on the side w away from where he is seen from the middle
const beside = (G, f, w, r) => { const g = f.at_ ??= new V3(); return () => { const H = G.hero.pos, q = atan2(H.x - C[0], H.z - C[2]) + w; return inside(g.set(C[0] + sin(q) * r, 0, C[2] + cos(q) * r)); }; };
// on the far side of Hob, seen from the brother
const behind = (G, f, from, r) => { const g = f.at_ ??= new V3(); return () => { const H = G.hero.pos, x = H.x - from.pos.x, z = H.z - from.pos.z, l = hypot(x, z) || 1; return inside(g.set(H.x + x / l * r, 0, H.z + z / l * r)); }; };
// at Hob's side, not behind him: there he would stand between him and the camera
const flank = (G, f, from, r) => { const g = f.at_ ??= new V3(); let s = 0; return () => { const H = G.hero.pos, x = H.x - from.pos.x, z = H.z - from.pos.z, l = hypot(x, z) || 1; s ||= (f.pos.x - H.x) * z - (f.pos.z - H.z) * x < 0 ? -1 : 1; return inside(g.set(H.x + z / l * r * s + x / l * 2, 0, H.z - x / l * r * s + z / l * 2)); }; };
const back = (G, f) => { f.goal = beside(G, f, f.night ? 2.3 : -2.3, 7.5); f.fast = 3.8; };
// a glance at each other and a nod, then it begins
const cue = function* (D) { if (D.quick) { yield* wait(.12); return; } D.nod = D.G.time; D.cue = true; yield* wait(.62); D.cue = false; };
const MOVES = {
  // one fetches a container and throws it to the other, who punches it on
  *pass(D, L, O) { yield* idle(L, O); L.goal = null; O.goal = flank(D.G, O, L, 7); O.fast = 6.5; O.near = 9; yield* until(() => O.near < 1.6 && hypot(L.pos.x - O.pos.x, L.pos.z - O.pos.z) > 9, 2.2); O.goal = null; O.ready = 1; yield* cue(D); L.to('fetch'); yield* until(() => D.ball || L.st !== 'fetch', 3); O.ready = 0; if (D.soon) return; yield* until(() => !D.ball, 6); yield* idle(L, O); },
  // a chain between them, and Hob in the middle
  *rope(D, L, O) { yield* idle(L, O); const w = atan2(L.pos.x - C[0], L.pos.z - C[2]), at = (f, k) => { const g = f.at_ ??= new V3(); f.goal = () => g.set(C[0] + sin(w) * 8.6 * k, C[1], C[2] + cos(w) * 8.6 * k); f.fast = 6.5; }; at(L, 1); at(O, -1); L.near = O.near = 9; yield* until(() => L.near < .8 && O.near < .8, 3.4); if (!free(L) || !free(O)) return; yield* cue(D); if (!free(L) || !free(O)) return; rope(D, L, O); yield* until(() => !D.rope, 14); yield* idle(L, O); },
  // the one who has just had his turn comes on all fours before anybody has looked round
  *rush(D, L, O) { const G = D.G, ok = f => free(f) && !(D.ball && D.ball.to === f) && f !== D.ran_; yield* until(() => ok(O) || ok(L), 5); const f = ok(O) ? O : L, w = f.bro; if (!free(f)) return; D.ran_ = f; f.goal = null; f.to('charge'); f.n = 0; /* out of his way */ w.goal = beside(G, w, 2.4, 8.5); w.fast = 7; if (D.soon) { yield* until(() => f.st !== 'charge' || f.s > 1.2, 3); return; } yield* idle(L, O); },
  // one takes the other by the belt and throws him
  *toss(D, L, O) { yield* idle(L, O); L.goal = null; const g = O.at_ ??= new V3(); O.goal = () => { const H = D.G.hero.pos, x = H.x - L.pos.x, z = H.z - L.pos.z, l = hypot(x, z) || 1; return inside(g.set(L.pos.x + x / l * 4.6 + z / l * 2, 0, L.pos.z + z / l * 4.6 - x / l * 2)); }; O.fast = 7; yield* until(() => O.near < 1, 2.4); O.goal = null; if (!free(O) || !free(L)) return; yield* cue(D); if (!free(O) || !free(L)) return; L.to('heft'); O.n = 0; O.did = 0; O.high = 1; O.to('pounce'); yield* idle(L, O); },
  // both of them at him, from two sides, chests first. If he slips out they have each other
  *headon(D, L, O) { yield* idle(L, O); const G = D.G; L.goal = beside(G, L, 2.1, 8.5); O.goal = behind(G, O, L, 8); L.fast = O.fast = 7; yield* until(() => L.near < 1.2 && O.near < 1.6, 3.2); L.goal = O.goal = null; yield* cue(D); for (const f of [L, O]) { f.to('charge'); f.n = 0; } yield* idle(L, O); },
  // out of breath, and the other steps in front of him
  *open(D, L, O) { yield* idle(L, O); if (D.crashed) { D.crashed = false; return; } open(L); /* these seconds are the player's: his brother goes to the side, out of the line from Hob to him */ const g = O.at_ ??= new V3(); let side = 0; O.goal = () => { const H = D.G.hero.pos, x = H.x - L.pos.x, z = H.z - L.pos.z, l = hypot(x, z) || 1; side ||= (O.pos.x - L.pos.x) * z - (O.pos.z - L.pos.z) * x < 0 ? -1 : 1; const at = k => inside(g.set(L.pos.x + z / l * 7.5 * k - x / l * 2, 0, L.pos.z - x / l * 7.5 * k - z / l * 2)); if (hypot(at(side).x - L.pos.x, g.z - L.pos.z) < 5.4) side = -side; return at(side); }; O.fast = 5; yield* until(() => L.st !== 'hot', 6); yield* idle(L, O); },
  // the late train. Both stand in the way and look at it
  *train(D, L, O) { const G = D.G, T = D.train = track(G); const P = T.at(T.hit, new V3()); L.goal = () => a.set(P.x + 2.2, C[1], P.z - 2.4); O.goal = () => wall.set(P.x - 2.9, C[1], P.z + 2.7); L.fast = O.fast = 6.4; L.near = O.near = 9; yield* until(() => L.near < 1.2 && O.near < 1.2, 2.6); T.on = true; G.emit('latetrain', { T }); L.fast = O.fast = 4.6; yield* until(() => T.done, 16); yield* idle(L, O); },
};
function* script(D) {
  const G = D.G; yield* idle(D.a, D.b); for (;;) {
    if (D.next > D.ph) { D.ph = D.next; D.i = 0; D.crashed = false; for (const f of [D.a, D.b]) { f.phase = D.ph; f.goal = null; f.to('roar'); } G.emit('roar', { f: D.a, ph: D.ph }); const n = D.ph === 1 ? 4 : 3; for (let i = 0; i < n; i++) { const w = i * 2 * PI / n + .8; G.spawnAt(D.ph === 1 ? 'packer' : 'drone', C[0] + sin(w) * 10, C[1], C[2] + cos(w) * 10); } yield* idle(D.a, D.b); }
    if (D.ph && !D.ran && D.a.hp < D.a.max * .46) { D.ran = true; yield* MOVES.train(D, D.a, D.b); D.crashed = false; continue; }
    const P = PLAN[D.ph], n = D.G.force || P[D.i++ % P.length], m = n.replace('+', ''); D.quick = n !== m; D.soon = !D.G.force && P[D.i % P.length] === '+rush'; if (m !== 'rush') D.ran_ = null; const L = D.turn ? D.b : D.a, O = L.bro; D.mv = m; if (m !== 'open') D.turn = 1 - D.turn; yield* MOVES[m](D, L, O); yield* wait(P[D.i % P.length][0] === '+' ? .05 : .5);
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
  const D = duo(G); if (!D) return; tidy(D.a); tidy(D.b); if (D.a.gone || !G.foes.includes(D.a) && !D.over) { state(G).duo = null; return; } if (D.a.dead) { if (!D.over) { D.over = true; if (D.ball) smash(G, D.ball.q); D.ball = D.rope = null; D.b.to('enter'); tidy(D.b); D.b.goal = null; if (D.train) D.train.on = false; for (const f of [...G.foes]) if (!f.k.boss && !f.dead) f.die({ quiet: true }); } return; }
  if (!D.run) return; const ph = D.a.hp > D.a.max * .64 ? 0 : D.a.hp > D.a.max * .30 ? 1 : 2; if (ph > D.ph) D.next = ph; D.run.next(dt); direct2(G, D, dt); turnRope(G, D, dt); train(G, D, dt);
  const { a: A, b: B } = D; for (const f of [A, B]) if (f.shove) { const q = f.shove; if ((q.hold = (q.hold ?? 0) - dt) > 0) continue; f.pos.x += q.x * q.v * dt; f.pos.z += q.z * q.v * dt; q.v -= 34 * dt; if (q.v <= 0) f.shove = null; }
  const x = A.pos.x - B.pos.x, z = A.pos.z - B.pos.z, l = hypot(x, z) || 1, run = f => f.st === 'charge' && f.run > 2 && !f.skid;
  // where one is going to come down the other makes room
  for (const [f, w] of [[A, B], [B, A]]) if (f.up && f.mark && !w.up) { const X = w.pos.x - f.mark.x, Z = w.pos.z - f.mark.z, L = hypot(X, Z) || 1; if (L < 5.4) { const k = min(5.4 - L, 14 * dt); w.pos.x += X / L * k; w.pos.z += Z / L * k; } }
  // into each other: both see stars
  if (l < BUMP + .5 && (run(A) || run(B)) && !A.shove && !B.shove) { const q = [A, B].find(run), w = q.bro; const beside = run(A) && run(B) && l < APART - .3 /* side by side after him: their shoulders meet */; if (beside || cos(q.yaw) * (w.pos.z - q.pos.z) + sin(q.yaw) * (w.pos.x - q.pos.x) > l * .5) { const e = beside ? [(w.pos.x - q.pos.x) / l, (w.pos.z - q.pos.z) / l] : [sin(q.yaw), cos(q.yaw)]; D.crashed = true; const p = A.pos.clone().add(B.pos).multiplyScalar(.5).setY(C[1] + 3.6); open(q); open(w, true); q.dazed = w.dazed = 1; q.shove = { x: -e[0], z: -e[1], v: 13, hold: .13 }; w.shove = { x: e[0], z: e[1], v: 13, hold: .13 }; G.emit('brothers', { p }); } }
  if (l < APART && !A.up && !B.up) { const k = max(min(4.4 - l, .35), min((APART - l), (run(A) || run(B) || A.shove || B.shove ? 18 : 6) * dt)), still = f => f.st !== 'guard' || !f.goal, wa = still(A) && !still(B) ? 0 : still(B) && !still(A) ? 1 : .5; A.pos.x += x / l * k * wa; A.pos.z += z / l * k * wa; B.pos.x -= x / l * k * (1 - wa); B.pos.z -= z / l * k * (1 - wa); }
  for (const f of [A, B]) { const x = f.pos.x - C[0], z = f.pos.z - C[2], l = hypot(x, z), R = EDGE + 1; if (l > R) { f.pos.x = C[0] + x / l * R; f.pos.z = C[2] + z / l * R; } if ((f.shove || f.st === 'guard') && f.inWall(f.pos.x, f.pos.z, wall)) f.pos.add(wall); }
}
// ---- the neighbors can do something about the big ones, too: they open the moment
const big = (G, n) => { const D = duo(G); return !D?.run || D.a.dead ? [] : [D.a, D.b].filter(f => !/roar|hot|lift|drag|enter|pounce|heft|fetch|bat|rope/.test(f.st)).sort((x, y) => x.pos.distanceToSquared(n.p) - y.pos.distanceToSquared(n.p)).slice(0, 1); };
for (const [who, at, st] of [['oakley', .6, 'drag'], ['finch', .9, 'lift'], ['baker', .7, 'stuck']]) {
  const was = { ...DO[who] }; DO[who].pick = (G, n) => { const L = who === 'baker' ? [] : was.pick(G, n); return L.length ? L : duo(G)?.run && G.fight ? big(G, n) : was.pick(G, n); };
  DO[who].step = (G, n, dt) => { const f = n.L[0]; if (!f?.duo) return was.step(G, n, dt); if (n.hit || n.t < at || f.dead) return; n.hit = 1; f.skid = f.run = 0; if (st === 'stuck') { f.stuck = 3.2; f.dough = 3.2; G.emit('dough', { n, f }); open(f); } else { f.drag = n.p; f.to(st); G.emit(st === 'lift' ? 'lifted' : 'dragged', { n, f }); } };
}
