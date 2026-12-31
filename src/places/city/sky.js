// Races over the roofs of the city, on the rocket board. A track (sky_tracks.js) is a way over roofs that are there anyway, and what the racers have put up for it: planks, ramps, cables, rafts, fans, and things that are in the way. All of that is only there during a race. The clock, the count and the solder are those of every place (src/sim/races.js), what is drawn is in sky_draw.js
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { Lines, ramps, GR } from '../../sim/grind.js'; import { SIZE } from '../city_life.js'; import { TRACKS } from './sky_tracks.js';
const V3 = THREE.Vector3, { sin, cos, abs, min, max, hypot, atan2, PI, sign, floor } = Math, RAD = PI / 180, DOWN = new V3(0, -1, 0), a = new V3(), b = new V3(), clamp = (x, l, h) => min(h, max(l, x)), wrap = d => atan2(sin(d), cos(d));
// gate: how wide and high one is, and how far beside it still counts. off: so far beside the way he is put back, under: so far below it. back: seconds the picture is dark when he is put back, pace: how fast he sets off then
// hit: what is left of his pace when he runs into something, fine: seconds on top for it, again: seconds until the next thing can hit him, hop: how fast the roof of a car throws him up, lead: so far before a cable he is drawn towards it, aside: how fast. catch: how near the board has to come to a cable from the ground
export const SKY = { gate: 7, wide: 13, tall: 40, off: 36, under: 13, back: .45, pace: 22, hit: .5, graze: .8, up: 9, curb: .9, lag: 2.6, near: 10, fine: 1, again: .7, lead: 22, aside: 9, hop: 11, catch: { reach: 1.7, up: .5, down: .8, along: .8 } };
// ---------------------------------------------------------------- the way
// q.way: [x, z, y or 0 for "on the roof there", what?] what: 'g' a gate, 'a' a gate in the air, where nobody can be put back
export function lay(q, ph) {
  const top = (x, z, y) => { const h = ph.ray(a.set(x, y || 140, z), DOWN, 200, 2); return h ? h.p.y : 0; }, P = q.way.map(([x, z, y]) => new V3(x, y || top(x, z), z)), C = new THREE.CatmullRomCurve3(P, false, 'centripetal'); C.arcLengthDivisions = (P.length - 1) * 40; const len = C.getLength(), n = Math.ceil(len / 2), L = C.getSpacedPoints(n), S = q.way.map((_, i) => C.getLengths()[i * 40]);
  return { P, L, len, step: len / n, S, gates: q.way.flatMap(([, , , k], i) => { if (!k) return []; const d = C.getTangent(i / (P.length - 1)); return [{ i, s: S[i], p: P[i], yaw: atan2(d.x, d.z), air: k === 'a' }]; }) };
}
// the things with their heights: 0 is "on the roof there", a plank's upper end lies over the edge of the roof it leads to
export function stood(q, ph) {
  const top = (x, z) => ph.ray(a.set(x, 140, z), DOWN, 200, 2)?.p.y ?? 0, on = (p, m = 0) => p[1] ? p : [p[0], top(p[0], p[2]) + m, p[2]]; return q.things.map(t => ({ ...t, ...(t.p ? { p: on(t.p, t.k === 'load' ? 1.5 : 0) } : {}), ...(t.a?.length ? { a: on(t.a, .06), b: on(t.b, 1) } : {}), ...(t.k === 'road' ? { P: t.P.map(p => on(p, .06)) } : {}) }));
}
// a road that hangs in the air: along points, w wide. Its triangles, with the upper side first in each piece (sky_draw.js colours it by that)
export function ribbon(P, w, h = .5) {
  const C = new THREE.CatmullRomCurve3(P, false, 'centripetal'), n = Math.ceil(C.getLength() / 3), L = C.getSpacedPoints(n), E = L.map((p, i) => { const d = L[min(n, i + 1)].clone().sub(L[max(0, i - 1)]).setY(0).normalize(), x = d.z * w / 2, z = -d.x * w / 2; return [new V3(p.x + x, p.y, p.z + z), new V3(p.x - x, p.y, p.z - z), new V3(p.x - x, p.y - h, p.z - z), new V3(p.x + x, p.y - h, p.z + z)]; }), T = [], quad = (a, b, c, d) => { for (const v of [a, b, c, a, c, d]) T.push(v.x, v.y, v.z); };
  for (let i = 0; i < n; i++) { const A = E[i], B = E[i + 1]; for (let k = 0; k < 4; k++) quad(A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]); } quad(E[0][3], E[0][2], E[0][1], E[0][0]); quad(...E[n]); return { T, L };
}
const tilted = (A, B, w, h) => { const d = B.clone().sub(A), l = d.length(), m = new THREE.Matrix4().lookAt(B, A, new V3(0, 1, 0)), g = new THREE.BoxGeometry(w, h, l).translate(0, -h / 2, 0).applyMatrix4(m); return g.toNonIndexed().attributes.position.array; };
// the solid ones among the things of a track. Everything is given in metres of the world, angles in degrees as in the bakes
export function solids(T) {
  const L = []; for (const [i, t] of T.entries()) {
    if (t.k === 'plank') { const A = new V3(...t.a), B = new V3(...t.b), m = new Mover('sky:' + i, t.w, .3, A.distanceTo(B), 11, tilted(A, B, t.w, .3)); m.pos.copy(A).add(B).multiplyScalar(.5); L.push(m); }
    else if (t.k === 'road') { const P = t.P.map(p => new V3(...p)), c = new THREE.Box3().setFromPoints(P), o = c.getCenter(new V3()), m = new Mover('sky:' + i, t.w, .5, t.w, 11, ribbon(P.map(p => p.clone().sub(o)), t.w).T); m.pos.copy(o); m.r = c.getSize(a).length() / 2 + t.w; m.thru = false; L.push(m); }
    else if (t.k === 'raft') { const m = new Mover('sky:' + i, t.w, 1.1, t.l, 11); m.pos.set(...t.p); m.yaw = (t.a || 0) * RAD; m.raft = t; L.push(m); }
    else if (t.k === 'block') { const [w, h, l] = t.size, m = new Mover('sky:' + i, w, h, l, 11); m.pos.set(t.p[0], t.p[1] + h, t.p[2]); m.yaw = (t.a || 0) * RAD; L.push(m); }
  } return L;
}
// where something that swings or drives stands at time t
export function moved(t, T, o = new V3()) { const [x, y, z] = t.p, w = (t.a || 0) * RAD, k = t.k === 'load' ? sin(T * 2 * PI / t.T + (t.o || 0)) * t.far : 0; return o.set(x + cos(w) * k, y, z - sin(w) * k); }
// the cars in the air near a place: calls f(x, y, z, yaw, kind) for each (as city_make.js draws them)
const KINDS = ['car', 'sport', 'van', 'taxi', 'car'];
export function flying(L, p, r, f) { for (const s of L.sky) { const o = s.ns ? p.x : p.z, along = s.ns ? p.z : p.x; if (abs(o - s.c) > r || abs(s.y + 1 - p.y) > 6) continue; const run = s.s0 + L.t * s.v * s.dir, i0 = Math.ceil((along - r - run) / s.gap), i1 = floor((along + r - run) / s.gap); for (let i = i0; i <= i1; i++) { const z = run + i * s.gap, id = ((i * 13 + s.seed * 5) % 45 + 45) % 45; f(s.ns ? s.c : z, s.y + (id % 3) * .9, s.ns ? z : s.c, s, SIZE[KINDS[id % 5]]); } } }
// ---------------------------------------------------------------- a race: what stands there for it, where he is on the way, what he runs into, and where he comes back to
export class Sky {
  constructor(G, q) { this.G = G; this.q = q; this.w = lay(q, G.ph); const T = this.things = stood(q, G.ph); this.M = solids(T); this.lines = new Lines(T.filter(t => t.k === 'cable').map(t => ['r', ...t.P.flat()])); this.ramps = ramps(T.filter(t => t.k === 'ramp').map(t => [...t.p, t.a, t.w, t.l, t.h])); this.roads = T.filter(t => t.k === 'road').map(t => ({ w: t.w / 2, L: ribbon(t.P.map(p => new V3(...p)), t.w).L })); this.haz = T.filter(t => ['bar', 'load'].includes(t.k)).map(t => ({ t, p: moved(t, 0), down: 0 })); this.fans = T.filter(t => t.k === 'fan').map(t => ({ t, p: new V3(...t.p), on: 0 })); this.T = 0; this.falls = this.hits = 0; }
  open() { const { G } = this, B = G.city.board, H = G.hero; this.was = { lines: B.lines, ramps: B.ramps, safe: H.safe.clone(), yaw: H.safeYaw }; G.ph.movers.push(...this.M); B.lines = this.lines; B.ramps = this.ramps; B.easy = SKY.catch; this.traffic(); }
  // more cars in the air, as soon as the streets are awake
  traffic() { const L = this.G.city.life; if (!L || !this.q.lanes || this.added) return; this.added = this.q.lanes.map((l, i) => ({ s0: 0, seed: 3 + i * 7, ...l })); L.sky.push(...this.added); }
  close() { const { G } = this, B = G.city.board, W = this.was; if (!W) return; this.was = null; G.ph.movers = G.ph.movers.filter(m => !this.M.includes(m)); if (this.added) { G.city.life.sky = G.city.life.sky.filter(s => !this.added.includes(s)); this.added = null; } if (B.rider) B.off(); B.on = B.last = B.inc = null; B.lines = W.lines; B.ramps = W.ramps; B.easy = null; G.hero.vel.set(0, 0, 0); G.hero.safe.copy(W.safe); G.hero.safeYaw = W.yaw; G.skyrun = null; }
  // to the start. race: the clock (src/sim/races.js)
  again(race) { this.race = race; this.st = 'run'; for (const h of this.haz) h.down = 0; for (const f of this.fans) f.on = 0; this.at = this.w.gates[0]; this.falls = this.hits = this.hurt = this.dark = this.stuck = 0; this.rode = this.hop = null; race.gates = this.w.gates.slice(1).map(g => ({ p: g.p.toArray(), r: 0, dir: g.yaw, air: g.air, s: g.s })); this.put(this.at, 0); }
  put(g, v) {
    const { G } = this, B = G.city.board, H = G.hero; if (B.rider) B.off(); B.on = B.last = B.inc = B.fall = B.by = null; B.stair = undefined; H.put(g.p.x, g.p.y, g.p.z, g.yaw); H.vel.set(0, 0, 0); H.seat = null; H.lock = false; B.pos.copy(g.p); B.pos.y = B.floor(g.p.x, g.p.z, g.p.y + .5); H.pos.copy(B.pos); B.out(H); B.yaw = B.way = g.yaw; H.yaw = g.yaw; B.t = 1; B.up = B.spent = false; B.vel.set(sin(g.yaw) * v, 0, cos(g.yaw) * v); B.v = v; B.wob = B.wobV = B.steer = B.kicked = B.after = B.driftT = 0; B.skids = false; H.st = 'ground'; H.gnd = null; this.i = this.far = max(0, floor(g.s / this.w.step) - 1); this.lag = 0;
  }
  // before the board moves. Nothing but the board works here: he can't get off, and nothing else asks for his button
  before(dt, I) {
    const { G, race } = this, B = G.city.board; G.near = null; B.in = false; B.look = 1; I.act = I.ride = I.grip = false; this.traffic(); if (race.wait) return; this.T += dt; for (const m of this.M) if (m.raft?.up) { const y = m.pos.y; m.pos.y = m.raft.p[1] + sin(this.T * 2 * PI / m.raft.T + (m.raft.o || 0)) * m.raft.up; m.vel.set(0, dt ? (m.pos.y - y) / dt : 0, 0); }
    if (this.st === 'back' && (this.dark += dt) > SKY.back) { this.put(this.at, SKY.pace); this.st = 'run'; G.emit('skyagain', {}); } if (race.st === 'run' && this.st === 'run') { /* wedged in somewhere: whoever wants on and can't is put back too */ const on = hypot(I.x, I.z) + (I.fire ? 1 : 0) > .4; this.stuck = B.v < 1.5 && on ? this.stuck + dt : 0; if (this.i > this.far) { this.far = this.i; this.lag = 0; } else if (on) this.lag += dt; if (this.stuck > 1.3 || this.lag > SKY.lag) this.fell('stuck'); return; }
    // falling, or there: he brakes
    I.x = -sin(B.yaw); I.z = -cos(B.yaw); I.face = B.yaw; I.jump = I.held = I.fire = I.low = I.crouch = false; B.least = 0; if (this.st === 'back') B.vel.multiplyScalar(Math.exp(-3 * dt));
  }
  // after it
  after(dt) {
    const { G, w, race } = this, B = G.city.board, p = B.pos; G.near = null; if (race.st !== 'run' || this.st !== 'run') return; this.hurt -= dt; if (!this.over(dt)) this.lead(dt); this.curb(); if (!B.rider) return this.fell('off the board');
    // where he is along the way
    const at = i => { const q = w.L[i]; return (q.x - p.x) ** 2 + (q.z - p.z) ** 2 + ((q.y - p.y) * .3) ** 2; }; for (let k = 1; k < 8 && this.i + k < w.L.length; k++) if (at(this.i + k) < at(this.i)) { this.i += k; k = 0; }
    const c = w.L[this.i], g = w.gates[race.n + 1]; if (g) {
      const s = sin(g.yaw), k = cos(g.yaw), u = (p.x - g.p.x) * s + (p.z - g.p.z) * k, side = (p.x - g.p.x) * k - (p.z - g.p.z) * s;
      if (u >= 0 && u < 12 && abs(side) < SKY.wide && p.y > g.p.y - 2.6 && p.y < g.p.y + SKY.tall) { if (!g.air) this.at = g; race.pass(); if (race.st !== 'run') return; }
      else if (this.i * w.step > g.s + 22) return this.fell('missed gate ' + (race.n + 1));
    }
    if (hypot(c.x - p.x, c.z - p.z) > SKY.off || p.y < c.y - SKY.under || p.y < 6) return this.fell(p.y < c.y - SKY.under ? 'below' : 'beside');
    for (const f of this.fans) { f.on = max(0, f.on - dt); if (!f.on && hypot(p.x - f.p.x, p.z - f.p.z) < (f.t.r || 3) && p.y > f.p.y - .3 && p.y < f.p.y + 4) { f.on = .6; B.on = null; B.up = B.hop = B.power = true; B.air = 0; B.second = false; B.vel.y = f.t.up; G.emit('skyfan', { p: f.p, f }); } }
    for (const h of this.haz) { const { t } = h; moved(t, this.T, h.p); if (h.down) { h.down += dt; continue; } const x = p.x - h.p.x, z = p.z - h.p.z, r = (t.a || 0) * RAD, u = x * cos(r) - z * sin(r), v = x * sin(r) + z * cos(r); if (t.k === 'bar' ? abs(u) < t.w / 2 + .3 && abs(v) < .55 && p.y < h.p.y + .62 && p.y > h.p.y - 1 : abs(u) < 1.5 && abs(v) < 1.5 && p.y > h.p.y - 1.9 && p.y < h.p.y + 1.7) { h.down = .001; this.bump(h.p, t); } }
    if (G.city.life) flying(G.city.life, p, 9, (x, y, z, s, [cw, ch, cl]) => { if (this.hurt > 0) return; const u = s.ns ? p.x - x : p.z - z, v = s.ns ? p.z - z : p.x - x; if (abs(u) > cw / 2 + .4 || abs(v) > cl / 2 + .5 || p.y > y + ch + .25 || p.y < y - 1.7) return; if (p.y > y + ch - .75) { this.hurt = .3; B.up = B.hop = true; B.air = 0; B.second = false; B.vel.y = SKY.hop; G.emit('skyhop', { p: p.clone() }); } else { this.bump(p, { k: 'car' }); /* in the air it throws him up a little, so that he still gets across */ if (B.up) B.vel.y = max(B.vel.y, SKY.up); if (s.ns) B.vel.x += sign(u) * 4; else B.vel.z += sign(u) * 4; } });
  }
  // a jump straight up from a cable stays over it, also in a bend, and comes down on it again. The stick to the side leaves it for good
  over(dt) {
    const B = this.G.city.board, p = B.pos, v = B.vel; if (B.on) { this.rode = B.on; this.hop = null; return false; } const q = this.rode; this.rode = null; if (q && B.up && B.hop && abs(B.steer) < .85 && q.s > 2 && q.s < q.l.len - 6) this.hop = { l: q.l, s: q.s, dir: q.dir }; const h = this.hop; if (!h) return false;
    const u = hypot(v.x, v.z); h.s += u * dt * h.dir; if (!B.up || abs(B.steer) > .95 || h.s < 1 || h.s > h.l.len - 1) { this.hop = null; return false; } this.lines.at(h.l, h.s, a, b); b.multiplyScalar(h.dir); const w = atan2(b.x, b.z), k = min(1, dt * 14); p.x += (a.x - p.x) * k; p.z += (a.z - p.z) * k; v.x = sin(w) * u; v.z = cos(w) * u; B.yaw += wrap(w - B.yaw) * k; return true;
  }
  // near a cable he is drawn over to it, as to a ramp (led in grind.js), so that a thumb finds it: before its beginning, and wherever he comes down beside it
  lead(dt) {
    const B = this.G.city.board, p = B.pos; if (B.on || B.v < 8 || B.skids || B.t < (B.freeT || 0)) return; const s = sin(B.yaw), c = cos(B.yaw); for (const l of this.lines.L) {
      let n = 0, m = 1e9; for (let i = 0; i < l.P.length; i++) { const q = l.P[i], e = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (e < m) { m = e; n = i; } } const A = l.P[n], d = l.T[n], x = p.x - A.x, z = p.z - A.z, h = hypot(d.x, d.z) || 1, u = (x * d.x + z * d.z) / h, w = (x * d.z - z * d.x) / h; if (u < -SKY.lead || u > 6 && n === l.P.length - 1 || abs(w) > SKY.near || p.y < A.y - 2 || p.y > A.y + 9 || (s * d.x + c * d.z) / h < .8) continue;
      const k = -sign(w) * min(abs(w), SKY.aside * dt); p.x += d.z / h * k; p.z -= d.x / h * k; B.yaw += wrap(atan2(d.x, d.z) - B.yaw) * (1 - Math.exp(-3 * dt)); return; }
  }
  // the curbs of a hanging road hold him: he slides along them and loses a little pace, only its ends are open
  curb() {
    const B = this.G.city.board, p = B.pos, v = B.vel; if (B.on || B.up && B.hop) return; for (const { w, L } of this.roads) {
      let n = 0, m = 1e9; for (let i = 0; i < L.length; i++) { const e = (L[i].x - p.x) ** 2 + (L[i].z - p.z) ** 2 + (L[i].y - p.y) ** 2; if (e < m) { m = e; n = i; } } if (n < 1 || n > L.length - 2 || m > (w + 3) ** 2 || abs(p.y - L[n].y) > 1.8) continue;
      const A = L[n - 1], C = L[n + 1], h = hypot(C.x - A.x, C.z - A.z), dx = (C.x - A.x) / h, dz = (C.z - A.z) / h, side = (p.x - L[n].x) * dz - (p.z - L[n].z) * dx, o = abs(side) - (w - SKY.curb), out = (v.x * dz - v.z * dx) * sign(side); if (o < 0 || o > 2.5) return;
      const k = -sign(side); p.x += dz * o * k; p.z -= dx * o * k; if (out > 0) { v.x += dz * out * k; v.z -= dx * out * k; const f = v.x * dx + v.z * dz; if (f > 0) B.yaw += wrap(atan2(dx, dz) - B.yaw) * .2; B.v = hypot(v.x, v.z); } return; }
  }
  bump(p, t) { const B = this.G.city.board, k = t.k === 'car' ? SKY.graze : SKY.hit; if (this.hurt > 0) return; this.hurt = SKY.again; this.hits++; this.race.penalty(SKY.fine, p.clone()); B.vel.x *= k; B.vel.z *= k; B.v *= k; if (B.on) B.on.v *= k; B.wobV += 12; B.flew = false; B.idle = 0; this.G.emit('skyhit', { p: p.clone(), t }); }
  fell(why) { this.rode = this.hop = null; this.st = 'back'; this.dark = this.stuck = 0; this.falls++; this.G.emit('skyfall', { p: this.G.city.board.pos.clone(), why }); }
}
// the board with all the tracks on it, on the corner where he got his own, and where he stands before it. Only once he has a board, and while nobody is after him
export const SIGN = { p: [16, 4.16, -16.3], yaw: 0 }, SPOT = { p: [16, 4.16, -14.7], r: 2.4, i: 'board', say: 'Roof races' };
// what the city's rules say about it
export const races = {
  at: G => G.city?.board && G.done.has('met:dot') && !G.fight && !G.tower?.far ? SPOT : null,
  list: () => TRACKS.map(q => q.card ??= { id: q.id, name: q.name, goal: q.goal, solder: q.solder, mark: q.mark, tone: q.tone, line: (q.one || q.way).map(w => [w[0], w[1]]) }),
  start(G, race) { const q = TRACKS.find(t => t.id === race.c.id); if (G.skyrun?.q !== q) { G.skyrun?.close(); G.skyrun = new Sky(G, q); G.skyrun.open(); } G.skyrun.again(race); },
  after(G, race, dt) { G.skyrun?.after(dt); }, stop(G) { G.skyrun?.close(); },
};
