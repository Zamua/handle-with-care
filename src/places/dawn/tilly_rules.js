// Big Tilly: three small islands off the quay that are the shoulders and the crown of something that sleeps standing up. Secret, once in a game. No drawing in here, it runs in node too. Her bones: tilly_rig.js, the shape of the islands: tilly_ground.js, the way up her neck: tilly_climb.js, how it looks: tilly.js, its scenes: tilly_film.js
// T.st: sleep (the islands lie there) -> stir (scene, the first time) -> lure (they move off, he follows) -> intro (scene) -> fight -> end (scene) -> back (asleep again, a little further left).
// It is no fight. She has old harpoons in her, a chain round her neck and an anchor in her head, he has woken her up, and she lashes out. One thing after the other (PLAN), and nothing he does hurts her: he gets out of the way, and with the light of his wrench he pulls it all out (tilly_climb.js). First from the board, by the ropes; then she smashes both fists down, and whoever rides straight at that wall of water is thrown up onto her shoulder and climbs from there. The bar is how angry she still is. In the sea nobody is ever lost here: the board catches him.
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { Rig, BODY, NOSE, sm, damp } from './tilly_rig.js'; import { ISLES } from './tilly_ground.js'; import { Climb, STILL } from './tilly_climb.js'; import { storm, flare } from './tilly_storm.js'; import { tide, still as flat, swell } from './tilly_swell.js'; import { state } from '../dawn_rules.js'; import { ARMS } from '../../sim/arms.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, v = (x = 0, y = 0, z = 0) => new V3(x, y, z), clamp = (x, l = 0, h = 1) => min(h, max(l, x)), wrap = a => atan2(sin(a), cos(a)), a = v(), b = v(), c = v(), M = new THREE.Matrix4();
export const HP = 5200, HOME = { p: [262, 0], yaw: PI / 2 }, BACKHOME = { p: [254, 46], yaw: PI / 2 + .3 }, SEA = { p: [980, -420], r: 330, out: 470 }, HEAR = 230, NEAR = 150, OFF = 200, HZ = 0;
// how high her waist is over the sea: asleep (only the islands look out), upright, at her tallest, out of sight
const SUNK = -86; export const DEEP = { sleep: -109, up: 4, tall: 20, hid: -190, dip: -148 };
// the way she leads him, between the old rocks and out to the open sea
const LEAD = [[330, -170], [400, -188], [470, -207], [570, -236], [680, -300], [860, -390], [980, -420]];
import { rockAt, alongRocks } from './far_rocks.js'; const O_ = {};
import { LEAP, SLAM, SWEEP, WALL, GULP, GRAB } from './tilly_times.js'; export { LEAP, SLAM, SWEEP, WALL, GULP, GRAB };
// round 0: the ropes. Round 1: up on her left shoulder. Round 2: up on her right one, and to the top of her head. What she does in each, over and over until everything of that round is out. pant: she is out of breath and holds still for a while. A new move with every round
const SIDE = 42, CROUCH = -78, FAR = 144, HANG = 43; export const UP = [null, 0, 2], PLAN = [['slam', 'pant', 'sweep', 'pant'], ['leap', 'wall', 'slam', 'sweep', 'wall'], ['gulp', 'wall', 'grab', 'wall', 'slam', 'leap', 'wall']];
export { SW } from '../../sim/swell.js';
export const get = G => state(G).tilly;
const say = (G, id, t = 0) => { if (!G.said.has(id)) { G.said.add(id); G.later.push([t, () => G.emit('say', { id })]); } };
// ---- what is solid: the islands and her body between them, on her bones
const isleShape = k => { const { a: [ax, az], n: [nx, nz], h } = ISLES[k], P = [], at = (i, j) => { let x = -ax + 2 * ax * i / (nx - 1), z = -az + 2 * az * j / (nz - 1); const r = max(1, hypot(x / ax, z / az)); return [x / r, h[i * nz + j] / 100, z / r]; }; for (let i = 0; i < nx - 1; i++) for (let j = 0; j < nz - 1; j++) { const A = at(i, j), B = at(i, j + 1), C = at(i + 1, j + 1), D = at(i + 1, j); for (const t of [[A, B, C], [A, C, D]]) { const [p, q, r] = t; if (hypot((q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]), (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]), (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) > .02) P.push(...p, ...q, ...r); } } return P; };
// a piece of her body: from one cut across her to the next (BODY: z, half width, up, down), in the frame of its bone
const bodyShape = i => { const [z0, w0, u0, d0] = BODY[i], [z1, w1, u1, d1] = BODY[i + 1], P = [], n = 12, o = BODY[i][4], at = (e, k) => { const t = 2 * PI * k / n, x = sin(t), y = cos(t), W = e ? w1 : w0, U = y > 0 ? e ? u1 : u0 : e ? d1 : d0; return [x * W, y * U, (e ? z1 + .4 : z0 - .4) - o]; }; for (let k = 0; k < n; k++) { const A = at(0, k), B = at(0, k + 1), C = at(1, k + 1), D = at(1, k); P.push(...A, ...D, ...C, ...A, ...C, ...B); } return P; };
export function isleY(k, x, z) { const { a: [ax, az], n: [nx, nz], h } = ISLES[k], i = clamp((x + ax) / (2 * ax) * (nx - 1), 0, nx - 1.001), j = clamp((z + az) / (2 * az) * (nz - 1), 0, nz - 1.001), I = i | 0, J = j | 0, u = i - I, w = j - J, q = (p, s) => h[p * nz + s] / 100; return (q(I, J) * (1 - w) + q(I, J + 1) * w) * (1 - u) + (q(I + 1, J) * (1 - w) + q(I + 1, J + 1) * w) * u; }
// how deep a spot is in her body, in metres, and where (o) her skin is over it. The same twelve corners as bodyShape, and a little of each piece beyond its ends: where her bones bend apart a gap opens between two of them
const mi = new THREE.Matrix4(), il = v(); export function within(T, p, o) {
  let deep = 0; for (let i = 0; i < BODY.length - 1; i++) { const [z0, w0, u0, d0, c, n] = BODY[i], [z1, w1, u1, d1] = BODY[i + 1], m = T.rig.M[n]; il.copy(p).applyMatrix4(mi.copy(m).invert()); const z = il.z + c; if (z < z0 - 2.5 || z > z1 + 2.5) continue;
    const k = clamp((z - z0) / (z1 - z0)), W = w0 + (w1 - w0) * k, U = il.y > 0 ? u0 + (u1 - u0) * k : d0 + (d1 - d0) * k, x = il.x / W, y = il.y / U, q = hypot(x, y); if (q >= 1 || q < .05) continue; const t = ((atan2(x, y) + 2 * PI) % (PI / 6)) - PI / 12, f = cos(PI / 12) / cos(t), e = (f / q - 1) * hypot(il.x, il.y); if (e > deep) { deep = e; if (o) { il.x *= f / q; il.y *= f / q; o.copy(il).applyMatrix4(m); } } }
  return deep; }
function solid(G, T) {
  T.m = []; for (const k of [0, 1, 2]) { const [ax, az] = ISLES[k].a, m = new Mover('tilly:' + k, ax * 2, 40, az * 2, 2, isleShape(k)); m.q = new THREE.Quaternion(); m.skin_ = true; m.bone = R => R.isle[k]; T.m.push(m); }
  for (let i = 0; i < BODY.length - 1; i++) { const n = BODY[i][5], m = new Mover('tilly:' + n + i, BODY[i][1] * 2, 60, 60, 7, bodyShape(i)); m.q = new THREE.Quaternion(); m.skin_ = true; m.bone = R => R.M[n]; T.m.push(m); } T.climb = new Climb(T); T.m.push(...T.climb.m); G.ph.movers.push(...T.m);
}
function settle(T, dt) { T.climb.step(dt); for (const m of T.m) { const x = m.pos.x, y = m.pos.y, z = m.pos.z; m.bone(T.rig).decompose(m.pos, m.q, a); if (dt > 0) { m.vel.set((m.pos.x - x) / dt, (m.pos.y - y) / dt, (m.pos.z - z) / dt); if (m.vel.lengthSq() > 3600) m.vel.set(0, 0, 0); } m.on = m.pos.y > -40 && T.st !== 'lure' && m.want !== false && T.rig.S.stand > .5 && !(T.fly?.up && (m.tag === 7 && !m.want || m.tag === 2 && T.fly.T - T.fly.t > .6)); /* nothing of her catches him on his way up */ } for (const k of [0, 1, 2]) T.spot[k].set(0, isleY(k, 0, 0) + .2, 0).applyMatrix4(T.rig.isle[k]); }
// she stands at x, z, looking along yaw, her waist y over the sea
export function lay(T, x, z, yaw, y) { T.rig.put(x, z, yaw, y); T.y = y; T.mid.set(x, 0, z); }
export const asleep = { stand: 1, lift: 0, nod: -.2, lid: 0, low: 0, swim: 0, flap: .05 }, calm = { stand: 1, lift: 1, nod: -.12, lid: .45, low: .4, swim: 0, flap: .1, brow: 0, dy: DEEP.up };
// once in the whole game, wherever it was: Pell Quay is one place by day and another in the morning
const met = G => { if (!G.done.has('tilly') && ['quay', 'dawn'].some(p => G.at?.[p]?.done?.includes('tilly'))) G.done.add('tilly'); return G.done.has('tilly'); };
export function fresh(G) {
  const S = state(G), done = met(G), T = S.tilly = { G, st: done ? 'back' : 'sleep', t: 0, rig: new Rig(), spot: [v(), v(), v()], mid: v(), y: 0, beat: 0, bt: 0, n: 0, get round() { return min(2, this.n); }, kept: { n: 0, seen: false }, waves: [], move: null, i: 0, pose: asleep, k: 1.2, dark: 0, sway: { side: 0, lean: 0 } }; solid(G, T); flat(T); home(T); return T;
}
export function home(T) { const H = T.G.done.has('tilly') ? BACKHOME : HOME; T.st = T.G.done.has('tilly') ? 'back' : 'sleep'; T.t = 0; T.soon = false; unlean(T); T.pose = { ...asleep, dy: DEEP.sleep }; Object.assign(T.rig.S, T.pose); T.rig.v = 0; T.rig.eye = null; T.climb.close(); lay(T, H.p[0], H.p[1], H.yaw, DEEP.sleep); T.rig.step(0, T.pose); settle(T, 0); }
// ---- her breath, only seen and never heard (the user did not like the heartbeat it once was): T.beat jumps to 1 with each and dies away
export const PULSE = 1.5; function pulse(T, dt) { const f = T.st === 'fight' ? 1.35 + T.round * .18 : T.st === 'back' ? .62 : 1, was = T.bt; T.bt += dt * f / PULSE; T.beat = max(0, T.beat - dt * 3.2); for (const at of [0, .24]) if (Math.floor(T.bt - at) > Math.floor(was - at)) { T.beat = at ? .62 : 1; if (T.st !== 'back' || T.heard) T.G.emit('tillybeat', { k: T.beat, p: T.mid }); } }
const dist = T => hypot(T.G.hero.pos.x - T.mid.x, T.G.hero.pos.z - T.mid.z);
// ---- the board throws him through the air to a spot: he can't miss it
// back: backwards, he keeps looking where he came from
// up at her: not straight at the place, or he flies through her neck. He goes round her, outside of everything she has (her head reaches far out to the front), and comes down on it from above. a: where he should be at k (0 to 1)
const smooth = (x, y, k) => { k = clamp((k - x) / (y - x)); return k * k * (3 - 2 * k); };
function bow(T, q, B, k) {
  const R = T.rig, C = R.base; q.from ??= B.pos.clone(); const x0 = q.from.x - C.x, z0 = q.from.z - C.z, x1 = q.to.x - C.x, z1 = q.to.z - C.z, r0 = hypot(x0, z0), r1 = hypot(x1, z1), w0 = atan2(x0, z0), w = w0 + (q.turn ??= wrap((q.side ?? atan2(x1, z1)) - w0)) * smooth(.04, .74, k), r = r0 + (r1 - r0) * smooth(0, .8, k), front = abs(wrap(w - R.yaw)), wide = 78 + 50 * smooth(1.1, .5, front), out = smooth(0, .2, k) * smooth(.86, .6, k), rr = r + max(0, wide - r) * out;
  a.set(C.x + sin(w) * rr, 0, C.z + cos(w) * rr); const e = smooth(.76, .87, k); a.x += (q.to.x - a.x) * e; a.z += (q.to.z - a.z) * e;
}
export function fling(T, to, high, o = {}) { const G = T.G, B = state(G).ride, H = G.hero; if (!B.rider) { H.st = 'air'; B.spent = false; B.out(H); } const g = 23, y = B.pos.y, up = Math.sqrt(2 * g * max(2, high - y)), dn = Math.sqrt(2 * g * max(.5, high - to.y)); B.on = null; B.up = B.spent = true; B.hop = false; B.vel.y = up; T.fly = { to: to.clone(), T: (up + dn) / g, t: 0, high, peak: up / g, ...o }; G.emit('tillyfling', { p: B.pos.clone() }); }
// where he comes down on a step: not under the edge of the next one, or he grabs that
const FRONT = l => min(1.4, l.d / 2 - 1.2), foot = (l, o) => o.set(0, .1, FRONT(l) + .15);
// the end of the way up: off the board and on his feet on the step he had reached, whatever pushed at him on the last bit
function land(T, l, B) { const H = T.G.hero; B.off(true); b.copy(H.pos).applyMatrix4(M.copy(l.M).invert()); b.set(clamp(b.x, 1 - l.w / 2, l.w / 2 - 1), .04, clamp(b.z, FRONT(l), l.d / 2 - 1.1)).applyMatrix4(l.M); H.pos.copy(b); H.vel.set(l.m.vel.x, min(0, l.m.vel.y), l.m.vel.z); B.up = false; H.glide = true; /* cam.js */ }
function flying(T, dt) { const q = T.fly, B = state(T.G).ride; if (!q) return; q.t += dt; const l_ = q.up && T.climb.reach?.[T.round]; if (l_ && B.rider) { if (q.t > q.T - dt * .5 && (B.pos.distanceTo(q.to) < 1.3 || q.t > q.T + .35)) { /* he falls no faster than anybody, so it may take a moment longer */ T.fly = null; land(T, l_, B); if (q.end) q.end(); return; } B.up = true; } else if (q.up && B.rider && (q.t > q.T + .4 || q.t > q.T - dt * .5 && B.pos.distanceTo(q.to) < 1.3)) { /* not down on her island in time: he is set there */ T.fly = null; B.off(true); T.G.hero.pos.copy(q.to); T.G.hero.vel.set(0, -6, 0); B.up = false; T.G.hero.glide = true; if (q.end) q.end(); return; } if (!B.rider || q.t > .3 && !B.up || q.t > q.T + 1) { T.fly = null; if (q.back && B.rider) { const s = 7; B.vel.x = sin(B.yaw) * s; B.vel.z = cos(B.yaw) * s; } if (q.end) q.end(); return; } const l = max(.12, q.T - q.t); if (q.on) q.on(q); if (q.up) bow(T, q, B, clamp((q.t + dt) / q.T)); if (q.up) { /* up as if thrown, and down onto it wherever it is by then: she is still getting up */ const t = q.t + dt, u = q.T - q.peak, top = max(q.high, q.to.y + 6), y0 = q.y0 ??= B.pos.y, y = t < q.peak ? y0 + (top - y0) * (1 - (1 - t / q.peak) ** 2) : top - (top - q.to.y) * (min(1, (t - q.peak) / u)) ** 2; B.vel.y = clamp((y - B.pos.y) / dt, -90, 130); } if (q.up && q.T - q.t > .3) { B.vel.x = (a.x - B.pos.x) / dt; B.vel.z = (a.z - B.pos.z) / dt; const w = hypot(B.vel.x, B.vel.z), f = min(1, 130 / (w || 1)); B.vel.x *= f; B.vel.z *= f; } else { B.vel.x = (q.to.x - B.pos.x) / l; B.vel.z = (q.to.z - B.pos.z) / l; } const w = atan2(B.vel.x, B.vel.z); if (!q.back && hypot(B.vel.x, B.vel.z) > 3) B.yaw = wrap(B.yaw + clamp(wrap(w - B.yaw), -4 * dt, 4 * dt)); }
// a spot on the open place of island k, on the side where he is
export const beach = (T, k, o = v(), out = 4) => { const m = T.rig.isle[k]; b.copy(T.G.hero.pos).applyMatrix4(M.copy(m).invert()); const l = hypot(b.x, b.z) || 1, x = b.x / l * out, z = b.z / l * out; return o.set(x, isleY(k, x, z) + .3, z).applyMatrix4(m); };
// ---- one step before everybody moves
export function before(G, dt, I) {
  const S = state(G), T = S.tilly ?? fresh(G), H = G.hero, B = S.ride; if (!B) return; T.t += dt; pulse(T, dt); storm(T, dt); G.edge = T.st === 'sleep' || T.st === 'lure' ? clamp(1 - (dist(T) - 60) / (HEAR - 60)) : 0;
  if (T.st === 'fight' && !G.foes.includes(T.f)) { quit(T); return; }
  if (B.rider && !B.on && !T.zone) alongRocks(B); flying(T, dt); if ((T.st === 'sleep' || T.st === 'back') && !T.off && !H.dead && !H.lock) afloat(T, dt, B); const on = !!T.zone && G.fight === T.zone, wild = T.wild = T.st === 'lure' || T.st === 'intro' || on || T.st === 'end';
  // out here the sea never costs him anything: before his feet get wet the board is under them
  if (wild && !B.rider && !H.dead && !H.lock && H.pos.y < 1.1 + swell(H.pos.x, H.pos.z) && H.st !== 'ground' && !H.seat) { B.spent = false; B.out(H); B.up = true; B.spent = false; G.emit('mount', {}); }
  G.only = wild || T.st === 'sleep' && T.heard > 0 && T.heard < 14 && dist(T) < HEAR ? 'ti_' : undefined; STEP[T.st]?.(T, dt, H, B, I);
  /* asleep and a long way off she only breathes: four times slower is enough, and nothing of her is asked whether he bumps into it */ const off = (T.st === 'sleep' || T.st === 'back') && !T.fly && dist(T) > OFF; if (off !== !!T.off) { T.off = off; const L = G.ph.movers; if (off) for (const m of T.m) { const i = L.indexOf(m); if (i >= 0) L.splice(i, 1); } else L.push(...T.m); } T.owe = (T.owe || 0) + dt; if (!off || T.owe > 4 / 61) { const d = T.owe; T.owe = 0; T.rig.step(d, T.pose, T.k); if (T.rig.S.stand > .5) T.mid.set(T.rig.base.x, 0, T.rig.base.z); else T.mid.copy(T.rig.p[6]); settle(T, d); } tide(T, dt);
}
// out there nothing is ever a fall that costs something
export const low = G => { const T = get(G); return T && T.wild ? -80 : undefined; };
// a mark on the sea: only a ring (tilly_make.js), a red floor as big as that would hide the water
const mark_ = (G, p, r, k) => { p.quiet = true; G.warn(p, r, k); };
const awake = T => { const d = T.G.done; return d.has('beat') || !T.G.fight && !(state(T.G).course?.on) && !T.G.quiet; };
// how fast he comes at her, m/s
const closing = (T, H, B) => { const x = T.mid.x - H.pos.x, z = T.mid.z - H.pos.z, l = hypot(x, z) || 1; return B.rider ? (B.vel.x * x + B.vel.z * z) / l : 0; };
// her way out: first the way he is going, so that he never has to turn round for her, then through one of the two gaps between the old rocks and out to the open sea
const GAPS = [LEAD, [[395, 45], [470, 52], [560, 66], [660, 82], [760, 40], [850, -90], [925, -260], [980, -420]]];
function leadOff(T, H, B) {
  const o = T.rig.base, p = v(o.x, 0, o.z), L = []; let h = hypot(B.vel.x, B.vel.z) > 8 ? atan2(B.vel.x, B.vel.z) : atan2(p.x - H.pos.x, p.z - H.pos.z); const W = GAPS[cos(h) < -.35 ? 0 : 1], off = () => wrap(atan2(W[0][0] - p.x, W[0][1] - p.z) - h), far = abs(off()) > 1.9; /* toward the town there is no room for her */
  for (let i = 0; i < 6; i++) { const d = off(); if (i && abs(d) < .5 || hypot(W[0][0] - p.x, W[0][1] - p.z) < 110) break; const m = far ? .85 : i ? .6 : .25; h += clamp(d, -m, m); p.x += sin(h) * 80; p.z += cos(h) * 80; for (let k = 0; k < 8; k++) { const r = rockAt(p.x, p.z); if (r.d > 60) break; p.x += r.x * 12; p.z += r.z * 12; } L.push(p.clone()); }
  T.dip = 0; T.wakeAt = 0; T.nearWas = NaN; T.lead = new T.rig.way.constructor(); T.lead.add(v(o.x, 0, o.z)).through(L.concat(W.map(([x, z]) => v(x, 0, z)), [v(SEA.p[0] + 130, 0, SEA.p[1] - 40)]));
}
// she sets off, and he after her
export function setOff(T) { const G = T.G; T.st = 'lure'; T.t = 0; leadOff(T, G.hero, state(G).ride); T.ls = 0; T.lv = 0; G.emit('tillygoes', {}); }
// along her way, as fast as T.lv says
export function glide(T, dt) { const R = T.rig; T.ls += T.lv * dt; T.lead.at(T.ls, R.base); T.lead.at(T.ls + 14, a); if (a.distanceTo(R.base) > 2) R.yaw = wrap(R.yaw + clamp(wrap(atan2(a.x - R.base.x, a.z - R.base.z) - R.yaw), -.7 * dt, .7 * dt)); }
// how much sea there is between her three islands and the rocks, now and on the next bit of her way (she needs a moment to go under)
const O2 = {}, room = T => { const R = T.rig; let l = 1e9; for (const d of [0, .3, .6, .9, 1.2]) { const s = T.ls + max(T.lv, 12) * d; T.lead.at(s, b); T.lead.at(s + 14, c); const w = d ? clamp(wrap(atan2(c.x - b.x, c.z - b.z) - R.yaw), -.7 * d, .7 * d) : 0, q = sin(w), p = cos(w); for (const m of R.isle) { const x = m.elements[12] - R.base.x, z = m.elements[14] - R.base.z; l = min(l, rockAt((d ? b.x : R.base.x) + x * p + z * q, (d ? b.z : R.base.z) + z * p - x * q, O2).d - 23); } } return l; };
const STEP = {
  // the scene is asked for, it begins as soon as he stands on something. Should it never come, she goes without it
  stir(T) { if (T.t > 10) setOff(T); },
  sleep(T, dt, H, B) {
    const G = T.G, d = dist(T); if (!awake(T) || H.dead || H.lock) return; const c = closing(T, H, B), first = G.shown && !G.said.has('ti_woke'); if (d < HEAR && H.pos.x > 90) { T.heard = (T.heard || 0) + dt; }
    /* a moment before: all of her has to be there by then (tilly_make.js) */ T.soon = d < NEAR + 40 && T.heard > (first ? 0 : d < 80 ? 1 : 4) || d < NEAR + 75 && c > 12;
    /* the first time a short scene shows how they wake up (tilly_film.js, tillyoff). After it he goes after them */ if (first) { if (B.rider && !B.on && (c > 12 ? d - c * .5 < NEAR - 8 : d < NEAR && T.heard > 2)) { T.st = 'stir'; T.t = 0; G.said.add('ti_woke'); /* kept in the save: it comes once */ G.emit('tillystirs', {}); } return; }
    /* whoever comes fast is noticed in time: she is off before he is there */ if (d < NEAR && B.rider && (T.heard > (d < 80 ? 2.5 : 6) || c > 12 && T.heard > 1 && d - c * 1.4 < 100)) { setOff(T); say(G, 'ti_goes', 1.6); }
  },
  // three islands swim ahead of him, never out of his sight, and wait when he falls back. The way is long enough for one talk
  lure(T, dt, H, B) { /* nothing ever holds him off out here. Where he would run into her islands they go under before him, she swims on beneath the water and comes up again farther ahead, the way he is going */
    const G = T.G, R = T.rig, d = dist(T) - 58; const near = dist(T), tight = min(rockAt(R.base.x, R.base.z, O_).d, rockAt(T.lead.at(T.ls + (T.t < 7 ? 20 : 45), a).x, a.z, O_).d, 58 + room(T)); /* too narrow for her: she goes under the water there, at first only at the last moment, so that he sees what he is after */ T.nearing = damp(T.t < dt * 1.5 ? closing(T, H, B) : T.nearing, (T.nearWas - near) / dt || 0, 6, dt); T.nearWas = near; const away = cos(R.yaw - atan2(T.mid.x - H.pos.x, T.mid.z - H.pos.z)) > .55; /* else her way out to sea leads towards him, and she goes under in good time */ if (!T.dip && !T.gone && (near - max(0, T.nearing) * (T.t < 1 || !away ? 1.6 : 1) < 97 || tight < 58)) { T.dip = T.t || .01; T.slim = tight < 58 && near > 97; } else if (T.dip && T.t - T.dip > 1.2 && near > (T.slim ? 105 : 127) && near - T.nearing > (T.slim ? 101 : 119) && tight > 63 && R.base.x > 210) { T.dip = 0; G.emit('tillyup', {}); } if (T.dip && T.t > (T.wakeAt || 0)) { T.wakeAt = T.t + .45; G.emit('tillywake', { p: v(R.base.x, .3, R.base.z) }); } /* the sea boils over her, so that he sees where she is */ T.pose = { ...asleep, dy: T.gone ? DEEP.hid : T.dip ? DEEP.dip : DEEP.sleep }; T.k = { all: 1, dy: T.dip ? 1.3 : T.gone ? .5 : 1 }; const left = T.lead.end - 130 - T.ls, want = d > 420 ? 0 : max(clamp(50 - (d - 26) * .42, 9, 54), /* at first she keeps well ahead of him, so that he sees what he is after */ T.t < 9 && near < 210 && B.rider && away ? min(46, hypot(B.vel.x, B.vel.z) * .92) : 0); T.lv = damp(T.lv, T.dip && !away && R.S.dy > -129 ? 6 /* towards him only once she is deep enough */ : T.dip ? max(want, near < 142 && !T.slim ? 80 : 0) : want, T.dip ? 2.4 : .8, dt);
    if (T.t > (G.said.has('ti_woke') ? 4 : 9)) say(G, 'ti_after'); if (d > 520 || G.fight || state(G).course?.on) { home(T); return; }
    const off = hypot(H.pos.x - SEA.p[0], H.pos.z - SEA.p[1]); if (left < 90 && off > 300 && !T.gone) /* she lets him come nearer first */ T.lv = damp(T.lv, left < 40 ? 0 : 7, 2, dt); else if (left < 60) T.gone = true;
    glide(T, dt); if (T.gone && R.S.dy < DEEP.sleep - 34 && off < 330 && G.stands()) { T.gone = false; arrive(T); }
  },
  intro() { }, end() { },
  back(T) { T.heard = dist(T) < HEAR; },
  fight(T, dt, H, B, I) { fight(T, dt, H, B, I); },
};
// she is under him now, and the scene begins. first false: he has seen it already
export function arrive(T, first = !T.kept.seen) {
  const G = T.G, H = G.hero, S = state(G); T.st = 'intro'; T.t = 0; T.kept.seen = true; if (!T.checkWas) T.checkWas = G.check; const k = T.check ??= { id: 'tilly', as: T.checkWas?.id, p: v(SEA.p[0] - 190, .3, SEA.p[1] + 80), yaw: atan2(190, -80), r: 0 }; if (!G.checks.includes(k)) G.checks.push(k); G.check = k; G.emit('check', { id: 'tilly' });
  T.zone = { id: 'tilly', p: v(SEA.p[0], 0, SEA.p[1]), size: [SEA.r, 200, SEA.r], ring: [SEA.p[0], SEA.p[1], SEA.r + 160], box: true, round: true, hands: true, boss: 'tilly', ride: true, on: true, fin: false, wave: 0, left: 1, waves: [[]], inside: () => true }; G.zones.tilly = T.zone; G.fight = T.zone;
  const f = T.f = G.spawnAt('tilly', SEA.p[0], 0, SEA.p[1], T.zone); f.drop = false; f.st = 'enter'; f.T = T; f.dead = false; T.n = T.kept.n; T.climb.reset(T.n); f.hp = f.max * (1 - T.climb.done); T.i = 0; T.waves.length = 0; T.move = null; T.fly = null; lay(T, SEA.p[0], SEA.p[1], 0, DEEP.hid); G.emit('tillycomes', { first, f }); if (!G.shown || !first) begin(T);
}
export function begin(T) { if (T.st !== 'intro') return; T.st = 'fight'; T.t = 0; T.f.st = 'on'; T.f.s = 0; T.pose = calm; if (T.rig.S.dy < -40) T.rig.S.dy = DEEP.hid; go(T, 'stalk'); }
function leaveZone(T) { const G = T.G; delete G.zones.tilly; if (G.fight === T.zone) G.fight = null; T.zone = null; T.fly = null; T.waves.length = 0; G.foes = G.foes.filter(f => f !== T.f); if (T.f) G.emit('gone', { f: T.f }); T.move = null; }
function uncheck(T) { const G = T.G, i = G.checks.indexOf(T.check); if (i >= 0) G.checks.splice(i, 1); if (G.check === T.check) { G.check = T.checkWas || G.checks[0]; G.emit('check', { id: G.check.id }); } T.checkWas = null; }
// he has begun again (he stands on the water where the check is), or he has ridden away
function quit(T) { const G = T.G; leaveZone(T); if (G.check === T.check && !G.hero.dead) { again(T); } else { uncheck(T); home(T); } }
export function again(T) { const G = T.G, B = state(G).ride, H = G.hero; H.put(T.check.p.x, .3, T.check.p.z, T.check.yaw); H.st = 'air'; B.rider = null; B.spent = false; B.pos.copy(H.pos); B.yaw = T.check.yaw; B.vel.set(0, 0, 0); B.up = false; B.mount(H); arrive(T, false); }
export function flee(T) { const f = T.f; G_emit(T, 'tillylost', {}); leaveZone(T); uncheck(T); home(T); T.heard = 0; if (f) f.gone = true; }
const G_emit = (T, k, o) => T.G.emit(k, o);
// ---- the fight
function next(T) { const P = PLAN[T.round], m = P[T.i++ % P.length]; go(T, m); }
export function go(T, m) { T.move = { m, t: 0, k: 0 }; T.f.st = 'on'; T.climb.close(); if (m !== 'leap' && T.rig.S.stand < 1) stand(T); INIT[m]?.(T, T.move, T.G.hero, state(T.G).ride); G_emit(T, 'tillydoes', { m }); }
// inside the ring, seen from its middle
const keep = (p, r = SEA.r - 40) => { const x = p.x - SEA.p[0], z = p.z - SEA.p[1], l = hypot(x, z); if (l > r) { p.x = SEA.p[0] + x / l * r; p.z = SEA.p[1] + z / l * r; } return p; };
const speed = B => hypot(B.vel.x, B.vel.z), heading = (H, B) => speed(B) > 5 ? atan2(B.vel.x, B.vel.z) : H.yaw;
const ahead = (H, B, t, o = v()) => o.set(H.pos.x + B.vel.x * t, 0, H.pos.z + B.vel.z * t);
// a spot d away from where he will be, as near to the direction w as the ring allows: at its edge she comes up beside him, never on him
const open = (H, B, lead, w, d, r) => { const p = ahead(H, B, lead); for (let i = 0; i < 21; i++) { const u = w + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3, x = p.x + sin(u) * d, z = p.z + cos(u) * d; if (hypot(x - SEA.p[0], z - SEA.p[1]) < r || i === 20) return p.set(x, 0, z); } };
function wave(T, w) { w.t = 0; w.r ??= 0; T.waves.push(w); G_emit(T, 'tillywave', { w }); return w; }
// a wall or a ring that runs over the water
function waves(T, dt, H, B) {
  const G = T.G; for (const w of [...T.waves]) {
    w.t += dt; w.r = (w.r || 0) + w.v * dt; const x = H.pos.x - w.p.x, z = H.pos.z - w.p.z, low = H.pos.y - swell(H.pos.x, H.pos.z); if (w.r > w.max) { T.waves.splice(T.waves.indexOf(w), 1); continue; } if (w.did || w.home || H.dead || H.lock) continue;
    if (w.k === 'ring') { const d = hypot(x, z); if (abs(d - w.r) < 3 && low < 1.1) /* on the crest itself, unless he is in the air over it */ { w.did = 1; if (B.rider) { B.up = true; B.vel.y = 9; B.pos.y += .4; } G.hurt(9, null, 1); G.emit('tillysoak', { p: H.pos.clone() }); } }
    else { const s = sin(w.yaw), q = cos(w.yaw), f = x * s + z * q, side = x * q - z * s; if (abs(side) > w.w || abs(f - w.r) > 3.2 || low > w.h * .5 + 1.5) continue; w.did = 1; const u = -(B.vel.x * s + B.vel.z * q); if (B.rider && u > (T.wet ? 0 : WALL.fast)) { /* whoever has been washed away once only has to face it the second time */ T.wet = 0; w.rode = 1; G.emit('tillyrode', { p: H.pos.clone() }); up_(T, max(H.pos.y, T.rig.p[11].y) + (T.round === 2 ? 26 : 10)); T.rode = 1; } else { T.wet = 1; G.hurt(WALL.hurt, null, 1); if (B.rider) { B.up = true; B.pos.y += .5; const [X, Z] = inwards(H.pos, s, q); B.vel.set(X * 26, 13, Z * 26); } G.emit('tillysoak', { p: H.pos.clone() }); } }
  }
}
// what falls on him or comes past low over the water: from one spot to the next, r thick, up to h high
const near2 = (p, A, B_) => { const x = B_.x - A.x, z = B_.z - A.z, k = clamp(((p.x - A.x) * x + (p.z - A.z) * z) / (x * x + z * z || 1)); return { d: hypot(p.x - A.x - x * k, p.z - A.z - z * k), y: A.y + (B_.y - A.y) * k, x: A.x + x * k, z: A.z + z * k }; };
// asleep she lies in the water like a beach. At full pace the board can't rise as fast as her sides do and would slip in under her skin. So he looks a moment ahead: what it can climb at this pace it rides up on, anything steeper holds him off like a rock, and he slides along it
const DN = new V3(0, -1, 0), CLIMB = { t: .07, up: 13, step: .5, k: 1.1 };
function skinY(ph, x, y, z) { a.set(x, y + 22, z); for (let i = 0; i < 6; i++) { const l = a.y - y + 1.5, h = l > 0 && ph.ray(a, DN, l); if (!h) return -9; if (h.mover?.skin_) return h.p.y; a.y = h.p.y - .05; } return -9; }
function afloat(T, dt, B) {
  if (!B.rider || B.on || T.fly || dist(T) > 112) return; const p = B.pos, v = B.vel, ph = T.G.ph, sp = hypot(v.x, v.z), S = (x, z) => skinY(ph, x, p.y, z), y0 = S(p.x, p.z), out = (x, z) => { const w = (X, Z) => max(p.y - 1.5, S(X, Z)), X = w(x - 1, z) - w(x + 1, z), Z = w(x, z - 1) - w(x, z + 1), l = hypot(X, Z); return l > .05 ? [X / l, Z / l] : sp > .1 ? [-v.x / sp, -v.z / sp] : [0, 0]; }, hold = (n, o) => { const u = v.x * n[0] + v.z * n[1]; if (u < 0) { v.x -= n[0] * u; v.z -= n[1] * u; } p.x += n[0] * o; p.z += n[1] * o; };
  if (y0 > p.y + .05) { if (y0 < p.y + 1.3) { p.y = min(y0, p.y + 24 * dt); v.y = max(0, v.y); } else return hold(out(p.x, p.z), 30 * dt); }
  /* and a steep side right beside him */ for (const w of [PI / 2, -PI / 2, PI / 4, -PI / 4]) { const q = (sp > .3 ? atan2(v.x, v.z) : B.yaw) + w, x = p.x + sin(q) * .8, z = p.z + cos(q) * .8; if (S(x, z) > max(p.y, y0) + 1.3) hold(out(x, z), 6 * dt); }
  if (sp < .3) return; for (const d of [.6, 1.2, sp * CLIMB.t]) { const x = p.x + v.x / sp * d, z = p.z + v.z / sp * d, y = S(x, z); if (y - max(p.y, y0) > min(CLIMB.step + CLIMB.up * d / sp, .35 + CLIMB.k * d)) return hold(out(x, z), d < 1 ? 3 * dt : 0); }
}
// far out nothing throws him further out, or she would beat him out of her own sea
function inwards(p, x, z) { const l = hypot(x, z) || 1, X = SEA.p[0] - p.x, Z = SEA.p[1] - p.z, d = hypot(X, Z) || 1, k = clamp((d - 200) / 100); x = x / l * (1 - k) + X / d * k * 1.3; z = z / l * (1 - k) + Z / d * k * 1.3; const m = hypot(x, z) || 1; return [x / m, z / m]; }
export function knock(T, n, x, z, k = 1) { const H = T.G.hero, B = state(T.G).ride; if (H.dead || H.lock || T.fly || T.safe > 0) return false; T.safe = 2.2; T.G.hurt(n, null, 1); if (B.rider) { /* close to her he is always thrown away from her, never on through her */ const R = T.rig.base, X = H.pos.x - R.x, Z = H.pos.z - R.z, D = hypot(X, Z) || 1, m = hypot(x, z) || 1, c = T.rig.S.stand > .9 ? clamp((148 - D) / 35) : 0; x = x / m * (1 - c) + X / D * c; z = z / m * (1 - c) + Z / D * c; if (!c) [x, z] = inwards(H.pos, x, z); const l = hypot(x, z) || 1; B.up = true; B.pos.y = max(B.pos.y, .4 + swell(B.pos.x, B.pos.z)); B.vel.set(x / l * 30 * k, 14, z / l * 30 * k); } T.G.emit('tillysoak', { p: H.pos.clone() }); return true; }
// whoever is under her when all of her comes down out of the air
export const FAT = [3, 9, 17, 29, 44, 56, 64, 67, 46, 34, 27, 22];
function crush(T, H, n) { const R = T.rig; for (let i = 2; i < 12; i++) { const p = R.p[i], r = FAT[i], x = H.pos.x - p.x, z = H.pos.z - p.z; if (hypot(x, z) < r * .9 && abs(H.pos.y + 1 - p.y) < r * .7 && p.y > -r) { knock(T, n, x, z); return; } } }
const unlean = T => { const S = T.rig.S; for (const k of ['lean', 'side', 'wring', 'nyaw', 'turn', 'cock', 'jaw', 'throat', 'roll', 'twist', 'arch', 'dy']) S[k] = 0; };
// when she sinks or comes up, the water she pushes aside carries him along: her islands never come down on him. And whoever sits on her when it isn't his turn is shaken off
function clear(T, dt, H, B) {
  const q = T.move; if (!q || q.m === 'on' || q.m === 'down' || q.m === 'leap' || T.fly || H.dead || H.lock || T.rig.S.stand < 1 || q.wave?.rode) { T.sat = 0; return; } let sat = false;
  const X0 = B.pos.x, Z0 = B.pos.z; for (const k of [0, 1, 2]) { const p = b.setFromMatrixPosition(T.rig.isle[k]), r = 40, x = H.pos.x - p.x, z = H.pos.z - p.z, d = hypot(x, z) || 1; if (d < 24 && H.pos.y > p.y - 4 && H.pos.y < p.y + 16 && (B.rider ? !B.up : H.st === 'ground')) sat = true; else if (B.rider && H.pos.y < 6 && p.y > -36 && p.y < 26 && d < r) { const w = min(r - d, 46 * dt); B.pos.x += x / d * w; B.pos.z += z / d * w; const u = (B.vel.x * x + B.vel.z * z) / d; if (u < 0) { B.vel.x -= x / d * u; B.vel.z -= z / d * u; } } }
  // nobody rides through her: her islands, her body and her arms (together never faster than 64 m a second, or the picture jumps) while she isn't hitting with them, push him aside as the water round a rock does
  if (B.rider && H.pos.y < 60) { const R = T.rig, off = (px, py, pz, r) => { const h = r * r - (py - H.pos.y) ** 2; if (h <= 0) return; const o = Math.sqrt(h) + 5, x = H.pos.x - px, z = H.pos.z - pz, d = hypot(x, z) || 1; if (d > o) return; const w = min(o - d, 60 * dt); B.pos.x += x / d * w; B.pos.z += z / d * w; const u = (B.vel.x * x + B.vel.z * z) / d; if (u < 0) { B.vel.x -= x / d * u; B.vel.z -= z / d * u; } };
    for (let i = 3; i < 9; i++) for (const f of [0, .5]) { const p = R.p[i], n = R.p[i + 1]; off(p.x + (n.x - p.x) * f, p.y + (n.y - p.y) * f, p.z + (n.z - p.z) * f, FAT[i] * .85); }
    if (B.up || T.safe > 0 || q.m === 'pant' || q.m === 'soothe' || q.m === 'stalk') for (const h of R.hand) for (let k = 0; k < 6; k++) { const f = k / 5; off(h.el.x + (h.w.x - h.el.x) * f, h.el.y + (h.w.y - h.el.y) * f, h.el.z + (h.w.z - h.el.z) * f, 10); } const l = hypot(B.pos.x - X0, B.pos.z - Z0), most = 64 * dt; if (l > most) { B.pos.x = X0 + (B.pos.x - X0) * most / l; B.pos.z = Z0 + (B.pos.z - Z0) * most / l; } }
  T.sat = sat ? (T.sat || 0) + dt : 0; if (T.sat > .3) { T.sat = 0; const R = T.rig, x = H.pos.x - R.base.x, z = H.pos.z - R.base.z, [X, Z] = inwards(H.pos, x, z), l = hypot(x, z) + 80; if (!B.rider) { H.st = 'air'; H.pull = null; } fling(T, keep(v(R.base.x + X * l, .2, R.base.z + Z * l), SEA.r + 30), H.pos.y + 8, {}); }
}
// back on her feet, under the water, where she went down
const stand = T => { const p = T.rig.p[6], q = keep(b.set(p.x, 0, p.z), SEA.r - 60); unlean(T); lay(T, q.x, q.z, atan2(T.G.hero.pos.x - q.x, T.G.hero.pos.z - q.z), DEEP.hid); };
const ANGRY = { lid: .7, low: .45, brow: -1 };
// she turns to him and wades after him: want is how far away she likes to have him, w how fast she turns, s how fast she wades
function follow(T, dt, H, want, w = .5, s = 26, at = H.pos) { const R = T.rig, x = at.x - R.base.x, z = at.z - R.base.z, l = hypot(x, z) || 1, d = wrap(atan2(x, z) - R.yaw); R.yaw = wrap(R.yaw + clamp(d * 1.6, -w, w) * dt); T.wade = damp(T.wade || 0, clamp((l - want) * .8, -s, s), 1.6, dt); R.base.x += x / l * T.wade * dt; R.base.z += z / l * T.wade * dt; keep(R.base, SEA.r - 30); return l; }
const local = (T, p, o = v()) => { const R = T.rig, x = p.x - R.base.x, z = p.z - R.base.z, s = sin(R.yaw), k = cos(R.yaw); return o.set(x * k - z * s, p.y, x * s + z * k); };       // x to her left, z ahead of her
const hang = s => ({ at: 'sea', p: v(s * 106, 2, 50), f: v(s * .1, -.25, 1), n: v(0, -1, 0), curl: .3 }), high = (s, x = 66, y = 158, z = 46) => ({ at: 'sea', p: v(s * x, y, z), f: v(-s * .12, .75, .6), n: v(0, -.6, 1), curl: .15, k: 1.5 }), two = (s, X, Y) => s > 0 ? [X, Y] : [Y, X];
const INIT = {
  stalk(T, q) { q.for = T.rig.S.dy < -60 ? 3.4 : 1.6; },
  // one arm goes up as high as a church tower, its shadow follows him, and then it comes down
  slam(T, q, H) { local(T, H.pos, a); q.s = abs(a.x) > 8 ? Math.sign(a.x) : random() < .5 ? 1 : -1; q.p = H.pos.clone().setY(0); },
  // one arm lies on the water and comes round like the hand of a clock
  sweep(T, q, H) { local(T, H.pos, a); q.s = a.x > 0 ? -1 : 1; q.near = 99; },
  // both fists at once, and what they throw up comes at him as wide as a street is long
  wall(T, q) { T.rode = 0; say(T.G, 'ti_wall', .3); },
  // she bends down and drinks the sea
  gulp(T, q) { q.mouth = v(); say(T.G, 'ti_gulp', .15); },
  // only the three islands look out, they come after him, and three times a hand shoots up under him
  grab(T, q) { q.n = 0; q.p = null; q.g = 0; },
  // she has dived. Something comes at him under the water, shoots out, and all of her goes over his head
  leap(T, q) { q.wait = 1; },
  pant(T, q) { q.for = 11; if (T.said_ropes = (T.said_ropes || 0) + 1) say(T.G, 'ti_hurt', .6); },
  // she has felt that something is gone, and looks at him
  soothe(T, q) { q.from = T.rig.S.lean; },
  // he is up on her
  on(T, q) { q.fell = 0; T.bolt = T.bolt ? { t: BOLT.first, p: null, k: 0, n: T.bolt.n } : null; for (const p of T.climb.P) p.glow = 0; q.isle = UP[T.round]; T.climb.begin(T.round); say(T.G, T.round === 2 ? 'ti_neck' : 'ti_chain', 1); },
};
function leapNow(T, q, H, B) {
  const h = heading(H, B), out = atan2(SEA.p[0] - H.pos.x, SEA.p[1] - H.pos.z), sd = sin(out - h) > 0 ? 1 : -1; q.wait = 0; q.t = 0; q.yaw = h + sd * (PI / 2 - .25); keep(ahead(H, B, 4.7, q.p = v()), SEA.r - 90); const s = sin(q.yaw), k = cos(q.yaw), A = (f, y) => v(q.p.x + s * f, y, q.p.z + k * f), W = T.rig.way; W.clear(); /* first only her islands race at him through the water, then they go down, and then she is there */ for (let i = -130; i <= 0; i++) W.add(A(-430 + i * 3, -34 - 56 * min(1, -i / 40))); W.through([A(-345, -25), A(-250, -38), A(-165, 0), A(-82, 52), A(0, LEAP.top), A(82, 52), A(165, 0), A(270, -66), A(400, -120), A(900, -120)]); unlean(T); T.rig.S.stand = 0; T.rig.S.swim = .3; T.rig.s = 390; T.rig.v = LEAP.v; T.rig.snap = 1; q.in = A(-152, 0); q.out = A(165, 0); G_emit(T, 'tillybelow', { p: q.in });
}
// the moment before a blow: she has the arm up, and everything goes quiet
const still_ = (T, q, t, hit) => { if (!q.hush && t > hit - 1.35 && t < hit) { q.hush = 1; G_emit(T, 'tillyhush', { s: hit - t }); } };
// the sea and her breath rock her, more in a storm: slow enough that he stands firm. T.sway: that part of side and lean by itself, for the horizon in the camera
const sway = T => { const k = .35 + .65 * (T.storm || 0), t = T.clock || 0; T.sway.side = k * (.055 * sin(t * .62) + .013 * sin(t * 1.27 + 1)) /* her shoulders are 62 m out: more would throw them up too fast to stand on */; T.sway.lean = k * (.045 * sin(t * .43 + 2) + .012 * sin(t * 1.9)); };
// lightning goes into the iron that sticks in her. It glows for GLOW seconds before: whoever still has it in his light then gets some of it. Nobody else does
export const BOLT = { glow: 1.7, /* the very first one */ slow: 2.7, first: 5, every: [6, 10], hurt: 9 };
function bolts(T, dt, H) {
  const G = T.G, B = T.bolt ??= { t: BOLT.first, p: null, k: 0 }; if (B.p) { if (B.p.gone) { B.p.glow = 0; B.p = null; B.t = BOLT.every[0]; return; } B.k += dt / (B.n ? BOLT.glow : BOLT.slow); B.p.glow = min(1, B.k); if (B.k < 1) return; B.n = 1; const p = B.p, at = p.end.clone(); p.glow = 0; B.p = null; B.t = BOLT.every[0] + random() * (BOLT.every[1] - BOLT.every[0]); flare(T, .7); const got = p.held && H.pull?.id === p.id; if (got) { H.pull = null; p.held = 0; G.hurt(BOLT.hurt, null, .5); } G.emit('tillystrike', { p: at, got }); return; }
  if ((B.t -= dt) > 0) return; const L = T.climb.left(T.round), p = L.find(p => p.held) || L.reduce((m, p) => !m || p.p.distanceTo(H.pos) < m.p.distanceTo(H.pos) ? p : m, null); if (!p) return; /* what is nearly out comes out */ if (p.held && (1 - p.k) * p.sec < BOLT.glow + .4) { B.t = 1; return; }
  B.p = p; B.k = 0; G.emit('tillyglow', { p: p.end.clone(), piece: p }); if (p.end.distanceTo(H.pos) < 22) say(G, 'ti_glow', 0);
}
// as she holds herself while he is up there, hands on the water
const still = (T, curl = .1) => ({ ...calm, ...STILL[T.round || 1], low: .7, side: T.sway.side, lean: STILL[T.round || 1].lean + T.sway.lean, hands: [1, -1].map(s => ({ at: 'sea', p: v(s * 112, 0, 62), f: v(s * .2, 0, 1), n: v(0, -1, 0), curl })) });
const MOVE = {
  stalk(T, q, dt, H) { follow(T, dt, H, 135, .6, 30); T.rig.eye = H.pos; T.pose = { ...calm, ...ANGRY, lean: .12, nod: -.36, hands: [hang(1), hang(-1)] }; T.k = { all: 1.8, dy: q.for > 2 ? .9 : 1.6 }; if (q.t > q.for) next(T); },
  slam(T, q, dt, H, B) {
    /* first she has to be near enough: with her arm up she comes on, and only then it begins to count */ if (q.t > .8 && !q.near) { const x = H.pos.x - T.rig.base.x, z = H.pos.z - T.rig.base.z; q.wait = (q.wait || 0) + dt; if (hypot(x, z) < FAR + 34 || q.wait > 3.5) q.near = 1; else q.t = .8; } const G = T.G, R = T.rig, t = q.t, s = q.s, hit = SLAM.hit; R.eye = H.pos; if (t < SLAM.lock) { follow(T, dt, H, FAR, .9, q.near ? 58 : 75); ahead(H, B, min(.7, hit - t), b); q.p.lerp(keep(b, SEA.r + 30), t < .1 ? 1 : 1 - Math.exp(-7 * dt)); } else follow(T, dt, H, FAR - 4, .3, 60, q.p);
    /* it falls like something that heavy: slowly at first, and it touches the water at the very moment of the blow */ const FALL = .42, u = clamp((t - hit + FALL) / FALL), p = local(T, q.p, a).clone(), up = t < hit - FALL, /* first the arm goes up beside her head, then it swings out over him and hangs there */ over = t > hit - 2.75, /* beside her face, never before it */ above = { at: 'sea', p: v(p.x * .8 + s * SIDE, HANG, p.z - 82), f: v(p.x * .003, .28, 1), n: v(0, -1, .28), curl: .12, k: 3.6 }, w = u ** 2.2, mix = (x, y) => x + (y - x) * w, down = { at: 'sea', p: v(p.x * .8 + s * SIDE + (p.x * .06 - s * SIDE) * min(1, u * 1.5) /* over him first, then down */, mix(HANG, 3), mix(p.z - 82, p.z - 46)), f: v(p.x * .004, mix(.28, -.05), 1), n: v(0, -1, mix(.28, 0)), curl: 0, k: 45 };
    if (t < hit) mark_(G, q.p, SLAM.r, t / hit); /* down to her shoulders in the sea: so her eyes are in the picture with him, under the hand */ T.pose = { ...calm, ...ANGRY, dy: CROUCH, lean: up ? -.10 : .42, wring: up ? s * -.22 : s * .20, side: up ? s * -.06 : 0, nod: up ? -.35 : -.45, jaw: up ? .1 : .3, hands: two(s, up ? over ? above : high(s) : down, hang(-s)) }; T.k = { all: up ? 1.25 : 7, dy: 1.6 }; still_(T, q, t, hit);
    // the water it pushes aside carries him out from under the hand while it lies there: he is never inside it, and neither is the camera
    if (t > hit - .4 && t < hit + 1.6 && B.rider && !T.fly && !H.dead && !H.lock) { const h = R.hand[s > 0 ? 0 : 1], n = near2(H.pos, h.el, c.set(0, 0, 0).applyMatrix4(R.M['finB' + (s > 0 ? 'L' : 'R')])), r = 32; if (n.d < r && H.pos.y < 20) { let x = H.pos.x - n.x, z = H.pos.z - n.z, l = hypot(x, z); { /* away from her, so that the hand lies between them and he looks at it */ const X = H.pos.x - R.base.x, Z = H.pos.z - R.base.z, m = hypot(X, Z) || 1; x = x / (l || 1) * .45 + X / m; z = z / (l || 1) * .45 + Z / m; l = hypot(x, z) || 1; } const o = min(r - n.d, 52 * dt); B.pos.x += x / l * o; B.pos.z += z / l * o; const u = (B.vel.x * x + B.vel.z * z) / l; if (u < 0) { B.vel.x -= x / l * u; B.vel.z -= z / l * u; } } }
    if (t > hit && !q.did) { q.did = 1; G.emit('tillyslam', { p: q.p.clone(), k: .7 }); const x = H.pos.x - q.p.x, z = H.pos.z - q.p.z; if (hypot(x, z) < SLAM.r && H.pos.y < 14 + max(0, swell(H.pos.x, H.pos.z))) knock(T, SLAM.hurt, x, z); wave(T, { k: 'ring', p: q.p.clone(), v: 46, max: 170, h: 5 }); } if (t > hit + 1.7) next(T);
  },
  sweep(T, q, dt, H) {
    const G = T.G, R = T.rig, t = q.t, s = q.s, u = clamp((t - SWEEP.go) / (SWEEP.end - SWEEP.go)), e = u * u * (3 - 2 * u); R.eye = H.pos; if (t < SWEEP.go) follow(T, dt, H, 98, .5, 40); else T.wade = 0;
    // the hand runs round from beside her to the other side in front of her
    const w = s * (1.75 - 2.75 * e), r = SWEEP.r * .82, on = t > SWEEP.go - .5, H1 = { at: 'sea', p: v(sin(w) * r, on ? 3 : 16, cos(w) * r), f: v(sin(w), -.02, cos(w)), n: v(-s * cos(w) * .75, -.65, s * sin(w) * .75), curl: .1, k: t < SWEEP.go ? 1.7 : 14 };
    T.pose = { ...calm, ...ANGRY, lean: .48, wring: s * (.55 - 1.1 * e), nod: -.35, dy: -14, hands: two(s, H1, hang(-s)) }; T.k = { all: 3, dy: 1.6 };
    if (t > SWEEP.go) { const h = R.hand[s > 0 ? 0 : 1], tip = c.set(0, 0, 0).applyMatrix4(R.M['finB' + (s > 0 ? 'L' : 'R')]), n = near2(H.pos, h.el, tip), B = state(G).ride; q.arm = 1; if (n.d < 22 && B.rider && B.up && !T.fly && H.pos.y > .9 + swell(H.pos.x, H.pos.z) && u < .97 && !q.over) { /* whoever jumps as it comes is lifted over by the water it pushes ahead */ q.over = 1; T.safe = 1.6; B.vel.y = max(B.vel.y, 27); G.emit('tillyover', { p: H.pos.clone() }); } else if (n.d < 11 && H.pos.y < 11 + max(0, swell(H.pos.x, H.pos.z)) && u < .97) knock(T, SWEEP.hurt, -cos(w) * s + n.x * 0, sin(w) * s); if (!q.whoosh) { q.whoosh = 1; G.emit('tillysweep', { h }); } }
    if (t > SWEEP.end + .7) next(T);
  },
  wall(T, q, dt, H) {
    const G = T.G, R = T.rig, t = q.t, hit = WALL.hit, up = t < hit - .5; R.eye = H.pos; if (T.fly?.up || q.wave?.rode) T.wade = 0; /* he is on his way up at her: she neither walks nor turns, or she walks through him */ else follow(T, dt, H, t < hit ? 190 : 150, t < hit - .5 ? .9 : .15, 48); T.pose = { ...calm, ...ANGRY, dy: up ? DEEP.tall : -6, lean: up ? -.2 : .55, nod: up ? -.05 : -.4, jaw: up ? .5 : .2, lid: 1, hands: up ? [high(1, 34, 168, 40), high(-1, 34, 168, 40)] : [1, -1].map(s => ({ at: 'sea', p: v(s * 26, t < hit + .25 ? 3 : -34, 104), f: v(0, 0, 1), n: v(0, -1, 0), curl: .5, k: 14 })) }; T.k = { all: up ? 1.1 : 7, dy: up ? .9 : 5 }; still_(T, q, t, hit);
    if (t < hit) { q.w0 ??= v(); q.w0.set(R.base.x + sin(R.yaw) * 112, 0, R.base.z + cos(R.yaw) * 112); mark_(G, q.w0, 34, t / hit); } else if (!q.did) { q.did = 1; const p = q.w0.clone(), yaw = atan2(H.pos.x - p.x, H.pos.z - p.z); q.wave = wave(T, { k: 'wall', p, yaw, w: WALL.w, h: WALL.h, v: WALL.v, max: 330 }); G.emit('tillyslam', { p, k: 1 }); const x = H.pos.x - p.x, z = H.pos.z - p.z; if (hypot(x, z) < 32) knock(T, SLAM.hurt, x, z); }
    if (q.wave?.rode) T.pose = { ...still(T), lid: 1, brow: -.4 }, T.k = { all: 2 };
    if (q.wave?.rode) { if (!T.fly && !state(G).ride.up || t > hit + 14) go(T, 'on'); } else if (q.did && (q.wave.did && t > hit + 4 || q.wave.r > min(300, hypot(H.pos.x - q.wave.p.x, H.pos.z - q.wave.p.z) + 40))) go(T, 'stalk');
  },
  gulp(T, q, dt, H, B) {
    const G = T.G, R = T.rig, t = q.t, on = sm(GULP.open - .3, GULP.open + .5, t) * (1 - sm(GULP.end - .5, GULP.end, t)); q.on = on; R.eye = H.pos; follow(T, dt, H, 150, t < GULP.open ? .7 : .22, t < GULP.open ? 46 : 5); q.mouth.set(0, -5, 34).applyMatrix4(R.M.head);
    still_(T, q, t, GULP.end); T.pose = { ...calm, dy: -40, lean: .62, lift: .32, nod: -.02 - .08 * on, lid: t < GULP.open ? .9 : .7 + .3 * on, low: .5, brow: on > .5 ? 1 : -1, jaw: on, throat: sm(GULP.open, GULP.end - 1, t) * 1.15, turn: clamp(wrap(atan2(H.pos.x - R.p[11].x, H.pos.z - R.p[11].z) - R.yaw) * .7, -.5, .5), hands: [1, -1].map(s => ({ at: 'sea', p: v(s * 74, 0, 76), f: v(-s * .3, -.1, 1), n: v(0, -1, 0), curl: .2 })) }; T.k = { all: 2.6, dy: 1.6, throat: 2 };
    if (t > GULP.open - .2 && !q.did) { q.did = 1; G.emit('tillygulp', { on: true, p: q.mouth }); } const x = q.mouth.x - H.pos.x, z = q.mouth.z - H.pos.z, d = hypot(x, z) || 1;
    if (on > .01 && B.rider && !T.fly && !H.dead && !H.lock) { const k = GULP.pull * on * clamp(1.15 - d / GULP.far, .25, 1); B.pos.x += x / d * k * dt; B.pos.z += z / d * k * dt; }
    // nobody gets into a mouth that is still shut: until it is wide open he slides along before it
    if (B.rider && !T.fly && !H.dead && !H.lock && H.pos.y < 14 && t > .6) { const wide = on > .5 && R.S.jaw > .82, r = GULP.r + 13; if (wide && !q.bite && d > GULP.r && (d - GULP.r) / max(12, (B.vel.x * x + B.vel.z * z) / d + GULP.pull * on) < .75) { q.bite = 1; G_emit(T, 'tillyhush', { s: .7 }); } if (wide ? d < GULP.r : false) { swallow(T, q); return; } if (!wide && t < GULP.end - 1 && d < r) { const w = min((r - d) * min(1, dt * 9), 60 * dt); B.pos.x -= x / d * w; B.pos.z -= z / d * w; const u = (B.vel.x * x + B.vel.z * z) / d; if (u > 0) { B.vel.x -= x / d * u * min(1, dt * 8); B.vel.z -= z / d * u * min(1, dt * 8); } } }
    if (t > GULP.end) { if (!q.out) { q.out = 1; G.emit('tillygulp', { on: false, p: q.mouth }); } T.pose = { ...calm, lid: .3, throat: .3, hands: [hang(1), hang(-1)] }; if (t > GULP.end + 1.4) next(T); }
  },
  // in there it is dark for a moment. Then he comes out at the top, on a fountain: a way up that costs something
  down(T, q, dt, H, B) {
    const G = T.G, R = T.rig, t = q.t; q.top ??= v(); q.top.set(0, 13, 47).applyMatrix4(R.M.head); T.pose = { ...calm, dy: -10, lift: 1, nod: t < 1.1 ? .05 : -.1, lid: t < 1.1 ? .15 : 1, brow: t < 1.1 ? 0 : 1, throat: t < 1.1 ? 1.2 : 0, hands: [hang(1), hang(-1)] }; T.k = { all: 3.4, throat: 7 };
    if (q.did) T.pose = { ...still(T), lid: 1, brow: 1 }, T.k = { all: 2.2 };
    if (!q.did) { b.set(0, -6, 10).applyMatrix4(R.M.head); H.lock = true; H.hid = true; B.pos.copy(b); B.vel.set(0, 0, 0); B.up = true; H.pos.copy(b); if (t > 1) { q.did = 1; H.lock = H.hid = false; B.pos.copy(q.top); H.pos.copy(q.top); G.hurt(GULP.hurt, null, .5); G.emit('tillyblow', { p: q.top.clone() }); if (!H.dead) up_(T, q.top.y + 24); } } else if (!T.fly && !B.up || t > 9) go(T, 'on');
  },
  grab(T, q, dt, H, B) {
    const G = T.G, R = T.rig, t = q.t; q.g += dt; R.eye = H.pos; const off = follow(T, dt, H, 116, .8, q.p ? 44 : 75, q.p || H.pos); /* sunk to her chin she watches him, and feels for him with one arm under the water */ T.pose = { ...calm, ...ANGRY, dy: SUNK, lift: 1, lean: .05, nod: -.30, lid: .8 }; T.k = { all: 3, dy: 1.7 };
    if (!q.p) { if (R.S.dy < SUNK + 14 && q.t > 1 && (off < 145 || q.t > 5)) { q.p = H.pos.clone().setY(0); q.g = 0; q.up = 0; q.bulge = 0; q.hush = 0; q.s = q.n % 2 ? -1 : 1; } return; }
    const g = q.g; if (g < GRAB.lock) q.p.lerp(keep(ahead(H, B, (GRAB.hit - g) * .92, b), SEA.r - 20), g < .05 ? 1 : min(1, dt * 9)); const y = g < GRAB.hit - .55 ? -70 : g < GRAB.hit - .1 ? -22 : g < GRAB.hit + 1.7 ? 58 : -70; T.pose.hands = two(q.s, { at: 'world', p: v(q.p.x, y, q.p.z), f: v(-sin(R.yaw) * .1, 1, -cos(R.yaw) * .1), n: v(-sin(R.yaw), 0, -cos(R.yaw)), curl: g < GRAB.hit + .45 ? -.1 : 1.5, k: y > 0 ? 9 : g < GRAB.hit ? 4 : 3 }, hang(-q.s));
    still_(T, q, g, GRAB.hit); if (g < GRAB.hit) { mark_(G, q.p, GRAB.r, g / GRAB.hit); if (!q.bulge) { q.bulge = 1; G.emit('tillybulge', { p: q.p, k: 0 }); } } else if (!q.up) { q.up = 1; G.emit('tillybreach', { p: q.p.clone(), big: 1, out: 1, hand: 1 }); const x = H.pos.x - q.p.x, z = H.pos.z - q.p.z; if (hypot(x, z) < GRAB.r && H.pos.y < 12 + max(0, swell(H.pos.x, H.pos.z))) knock(T, GRAB.hurt, x || 1, z, 1.2); wave(T, { k: 'ring', p: q.p.clone(), v: 40, max: 120, h: 3.6, did: 1 }); }
    if (q.up && g > GRAB.hit + 2.5) { if (++q.n >= GRAB.n) return go(T, 'stalk'); q.p = null; }
  },
  leap(T, q, dt, H, B) {
    const G = T.G, R = T.rig, t = q.t; if (q.wait) { T.pose = { ...calm, ...ANGRY, dy: DEEP.hid, lift: .4, lean: .3 }; T.k = { all: 2, dy: 1.5 }; if (R.S.dy < -150) leapNow(T, q, H, B); return; }
    T.pose = { ...ANGRY, stand: 0, lid: .9, swim: .4, spread: .7, flap: .5, jaw: t > 3.1 && t < 6.6 ? .4 : 0, dy: 0 }; T.k = 4; R.eye = H.pos; if (t < 2.8) mark_(G, q.in, 34 + 7.5 * t, clamp(t / 2.8)); /* out she comes, and down she comes */ if (t > 5) { if (!q.two) { q.two = 1; q.hush = 0; } still_(T, q, t, 7.63); } else still_(T, q, t, 3.07);
    if (!q.a && R.nose.y > 0) { q.a = 1; G.emit('tillybreach', { p: q.in.clone(), big: 1, out: 1 }); } if (!q.b && q.a && t > 4.2 && R.nose.y < 0) { q.b = 1; G.emit('tillybreach', { p: q.out.clone(), big: 1 }); wave(T, { k: 'ring', p: q.out.clone(), v: LEAP.ring[0], max: LEAP.ring[1], h: 5.5 }); } if (!q.c && q.b && R.p[4].y < 8) { q.c = 1; G.emit('tillybreach', { p: q.out.clone(), big: 1 }); wave(T, { k: 'ring', p: q.out.clone(), v: LEAP.ring[0], max: LEAP.ring[1], h: 6.5 }); }
    crush(T, H, LEAP.hurt); if (t > 12.7) go(T, 'stalk');
  },
  // out of breath: she only stands there and heaves. The best moment for the ropes
  pant(T, q, dt, H) { const br = sin(T.t * 2.2); if (q.t < 1) follow(T, dt, H, 120, .25, 14); else T.wade = 0; T.rig.eye = H.pos; T.pose = { ...calm, lean: .16 + .03 * br, lift: .97, nod: -.3, lid: .5, low: .7, brow: .3, jaw: .28 + .12 * br, throat: .3 + .25 * br, hands: [hang(1), hang(-1)] }; T.k = { all: 1.6, dy: 1.4 }; const held = T.climb.P.some(p => p.held && p.kind === 'tow'); if (q.t > q.for && !held || q.t > q.for + 14) next(T); },
  // for a moment it is quiet. Then the next thing hurts
  soothe(T, q, dt, H) { const t = q.t; T.wade = 0; T.rig.eye = H.pos; T.pose = { ...calm, lean: .10, lift: 1, nod: t < 3 ? -.42 : -.1, lid: t < .6 ? 1 : .64, low: .1, brow: 1, jaw: .06, throat: .25 * sin(min(PI, t)), cock: .10 * sin(min(PI, t * .8)), hands: [hang(1), hang(-1)] }; T.k = { all: 1.5 }; if (t > 4.4) { if (T.round) { const b0 = PLAN[T.round]; T.i = 0; } next(T); } },
  // he stands on her. Whatever she wants to do, she holds still: he is pulling where it hurts
  on(T, q, dt, H, B) {
    const G = T.G, k = q.isle, R = T.rig, br = sin(T.t * 1.9), C = T.climb, hurts = C.P.find(p => p.held); sway(T); if (!q.end && !T.fly && !B.rider) bolts(T, dt, H); T.wade = 0; R.eye = null; T.pose = { ...still(T, hurts ? .9 : .1), lid: hurts ? 1 : .3, brow: hurts ? -.4 : .4, jaw: hurts ? .2 + .3 * hurts.k : .10 + .05 * br, throat: .15 + .12 * br }; T.k = { all: 2.2, hands: 1.6 };
    const wet = B.rider && !T.fly && !B.up && H.pos.y < 3 + swell(H.pos.x, H.pos.z); if (B.rider && !q.end && !T.fly && H.pos.y > 20 && !B.up) { B.off(true); H.vel.multiplyScalar(.35); H.vel.y = 5; }
    // and nobody gets into her: whoever slips through her skin, on her steep sides or where two of her bones bend apart, is outside again at once
    if (H.cling && !B.rider && within(T, H.pos) > 1.2) H.cling = null; /* he hangs on an edge and she bends into him: he lets go */
    if (!B.rider && !T.fly && !H.hook && !H.pull && !H.cling && !H.lock && (H.st === 'ground' || H.st === 'air')) { q.in = max(0, (q.in || 0) - dt * 2); if (within(T, H.pos, b) > .5) { q.in += .1; if (q.in > .28) { /* pushed in again and again, where an island and her side press on him: back to where he landed or rested last */ q.in = 0; (T.climb.start(T.round, b) || beach(T, k ?? 0, b)); H.pos.copy(b); H.pos.y += .3; H.vel.set(0, 0, 0); } else for (let i = 0; i < 3; i++) { c.copy(b).sub(H.pos).normalize(); H.pos.copy(b).addScaledVector(c, .05); const u = H.vel.dot(c); if (u < 0) H.vel.addScaledVector(c, -u); if (within(T, H.pos, b) < .5) break; } } }
    // she moves under him: whoever has got a little way into the ground of an island is put back on top of it. In the air too: her shoulder comes up faster than he falls at the top of a hop, and then the ground is past his feet between two steps
    if (!B.rider && !T.fly && (H.st === 'ground' || H.st === 'air')) for (const I of [0, 1, 2]) { const [ax, az] = ISLES[I].a; a.copy(H.pos).applyMatrix4(M.copy(R.isle[I]).invert()); if (hypot(a.x / ax, a.z / az) > (H.st === 'air' ? .9 : .75)) continue; const y = isleY(I, a.x, a.z); if (a.y < y - .12 && a.y > y - 5) { a.y = y + .02; H.pos.copy(a.applyMatrix4(R.isle[I])); if (H.vel.y < 0) H.vel.y = 0; } }
    // the same with a step: one that comes back or bends up under him lifts him, he never stands in it
    if (!B.rider && !T.fly && !H.cling && (H.st === 'ground' || H.st === 'air')) for (const l of C.L) { if (!l.m || l.R !== T.round) continue; a.copy(H.pos).applyMatrix4(M.copy(l.M).invert()); if (abs(a.x) < l.w / 2 && a.z < l.d / 2 && a.z > -l.d / 2 - 4 && a.y < -.12 && a.y > (abs(a.x) < l.w / 2 - .3 && a.z < l.d / 2 - .3 ? -2.1 : -1.65)) { a.y = .02; a.z = max(a.z, .3 - l.d / 2); H.pos.copy(a.applyMatrix4(l.M)); if (H.vel.y < 0) H.vel.y = 0; break; } }
    // he has gone past something, and there is nothing more to do up here: a shrug, and he is at the wide step before it
    q.low = !q.end && !B.rider && !T.fly && !H.lock && !H.hook && C.past(T.round) ? (q.low || 0) + dt : 0; if (q.low > 2.2) { q.low = 0; H.pull = null; C.back(T.round, true); up_(T, H.pos.y + 9); return; }
    /* fallen onto her other shoulder or her back, where no step begins: she carries him back to the step he had reached */ q.lost = !q.end && !wet && !B.rider && !T.fly && !H.lock && !H.hook && !H.pull && H.st === 'ground' && C.next(T.round).i < 0 && (c.setFromMatrixPosition(T.rig.isle[UP[T.round]]), hypot(H.pos.x - c.x, H.pos.z - c.z) > 36) && (c.setFromMatrixPosition(T.rig.isle[1]), H.pos.y < c.y - 12) ? (q.lost || 0) + dt : 0; if (q.lost > 3) { q.lost = 0; up_(T, H.pos.y + 9); return; }
    q.fell = wet ? q.fell + dt : 0; if (q.fell > .8 && !q.end) { T.i = max(0, PLAN[T.round].lastIndexOf('wall')); return go(T, 'stalk'); }
    if (q.end) { const s = q.t - q.end; T.pose = { ...T.pose, lid: 1, brow: 1, jaw: .5 * (1 - sm(1, 2, s)), side: s < .9 ? .02 * sin(s * 26) : 0 }; if (T.n > 2) { if (s > 2.6) finish(T); return; }
      // she takes him off with a shrug, not in anger
      if (s > 2.4 && !q.off) { q.off = 1; if (!B.rider && !H.dead && !H.lock && H.pos.y > 6) { const w = R.yaw + clamp(wrap(atan2(H.pos.x - R.base.x, H.pos.z - R.base.z) - R.yaw), -1.6, 1.6); /* straight away from her, not across her chest */ keep(b.set(R.base.x + sin(w) * 150, .2, R.base.z + cos(w) * 150), SEA.r + 40); H.st = 'air'; H.pull = null; fling(T, b, H.pos.y + 9, { off: 1 }); } } if (s > 3.2) go(T, 'soothe'); }
  },
};
// up onto her: to the island whose heart is due, or, if it is the one on her head, to where the climb goes on
function up_(T, high) { const R = T.round, l = T.climb.reach?.[R], at = o => T.climb.start(R, o) ? (l ? foot(l, o).applyMatrix4(l.M) : o) : beach(T, UP[R] ?? 0, o), y = T.climb.start(R, v()) ? T.climb.reach[R].rest0.y : 92 /* where it is once she stands still: as the wave throws him she is still bent low */, to = at(v()); fling(T, to.setY(y), max(high, y + 16), { on: Q => at(Q.to) }); T.fly.up = 1; if (l) T.fly.side = T.rig.yaw + atan2(l.out0.x, l.out0.z); /* in to it from the side it looks to */ }
function swallow(T, q) { const G = T.G; G.emit('tillygulp', { on: false, p: q.mouth }); G.emit('tillyswallow', { p: q.mouth.clone() }); T.move = { m: 'down', t: 0 }; say(G, 'ti_inside', 2.6); }
// nothing he has takes anything from her, and out there he has put it all away
export function soft(f, k, from, o) { o.clang = 1; return 0; }
// what he has just pulled out: she is that much less angry, and after the last of a round she stops
function out(T, p) { flare(T); const G = T.G, f = T.f, q = T.move, L = T.climb.left(T.round); f.hp = max(1, f.max * (1 - T.climb.done)); if (p.id === 'h0' || p.id === 'h1') { if (L.length) say(G, 'ti_one', .8); } if (L.length) return; T.n++; T.kept.n = min(2, T.n); T.i = 0; if (q.m === 'on') q.end = q.t; else { say(G, 'ti_more', 1.2); go(T, 'soothe'); } }
function fight(T, dt, H, B, I) {
  const G = T.G, q = T.move, f = T.f; T.safe = max(0, (T.safe || 0) - dt); if (H.dead || !q) return; if (G.quiet) return; q.t += dt; f.s += dt; if (f.st === 'enter') return; if (q.m === 'on' || !T.round && T.rig.S.stand > .5) { const p = T.climb.work(dt, I, T.round); if (p) out(T, p); if (T.move !== q || T.st !== 'fight') return; } waves(T, dt, H, B); clear(T, dt, H, B); if (!T.move || T.move !== q) return; MOVE[q.m](T, q, dt, H, B); if (T.st !== 'fight') return; if (T.move?.m !== 'on') f.pos.setFromMatrixPosition(T.rig.M.head);
  edge(T, dt, H, B);
}
// out of her sea nobody rides by mistake: a big breaker comes in from outside, lifts him and carries him back towards her. No wall, no harm, and her anger stays as it is
export const EDGE = { warn: SEA.r + 10, on: SEA.r + 40, max: SEA.r + 85, v: 34, h: 13, w: 95, back: 235, high: 24 };
function edge(T, dt, H, B) {
  const G = T.G, x = H.pos.x - SEA.p[0], z = H.pos.z - SEA.p[1], l = hypot(x, z) || 1, X = x / l, Z = z / l; T.edgeT = max(0, (T.edgeT || 0) - dt); if (l > 1200) return flee(T); /* he is somewhere else altogether */ if (l < SEA.r - 20) T.far = 0; if (H.dead || H.lock || H.rail || H.hook || T.fly) return; const V = B.rider ? B.vel : H.vel, out = V.x * X + V.z * Z, low = H.pos.y - swell(H.pos.x, H.pos.z) < 14;
  if (l > EDGE.warn && out > 6 && !T.far) { T.far = 1; say(G, 'ti_far'); }
  const w = T.waves.find(w => w.home); if (!w && l > EDGE.on && out > 4 && low && !T.edgeT) { const d = 62 + out * .5; T.edgeT = 2.5; wave(T, { k: 'wall', home: 1, p: v(H.pos.x + X * d, 0, H.pos.z + Z * d), yaw: atan2(-X, -Z), w: EDGE.w, h: EDGE.h, v: EDGE.v, max: d + 90 }); }
  const met = w && !w.did && (H.pos.x - w.p.x) * -X + (H.pos.z - w.p.z) * -Z < w.r + 5; if (!met && l < EDGE.max) return;
  if (!low) { /* he glides high over it: the storm leans against him, more and more */ const k = clamp((l - EDGE.max) / 30); if (out > -12 * k) { V.x -= X * (out + 12 * k) * min(1, 5 * dt); V.z -= Z * (out + 12 * k) * min(1, 5 * dt); } if (l > EDGE.max + 30) { const o = l - EDGE.max - 30; (B.rider ? B.pos : H.pos).add(c.set(-X * o, 0, -Z * o)); } return; }
  if (w) w.did = 1; /* back in: straight towards the middle, but beside her and not on her */ const R = T.rig.base, at = atan2(X, Z); let to = null; for (let i = 0; i < 15 && !to; i++) { const u = at + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .16; b.set(SEA.p[0] + sin(u) * EDGE.back, .2, SEA.p[1] + cos(u) * EDGE.back); if (T.rig.S.stand < .5 || hypot(b.x - R.x, b.z - R.z) > 135) to = b; } to ??= b;
  T.safe = max(T.safe, 3.5); if (!B.rider) H.pull = null; fling(T, to, H.pos.y + EDGE.high, { home: 1 }); G.emit('tillyrode', { p: H.pos.clone() });
}
// she is tired out. Nobody dies here
export function finish(T) { const G = T.G, f = T.f, z = T.zone; if (T.st === 'end') return; f.dead = true; f.hp = 0; T.pearl = T.spot[1].clone(); leaveZone(T); uncheck(T); T.st = 'end'; T.t = 0; G.hero.inv = 9; T.pose = { ...calm, lift: .7, lid: .35, low: .7 }; T.k = 1.4; T.climb.close(); G.bounty(f.pos.clone(), 'tilly'); G.emit('tillytired', { p: f.pos.clone() }); if (!G.shown) over(T); }
// after the scene: she sleeps again, not quite where she was, and he has what she coughed up
export function over(T, p) { const G = T.G; if (G.done.has('tilly')) return; G.done.add('tilly'); home(T); const B = state(G).ride, H = G.hero; H.lock = false; if (B.rider && H.seat !== B) B.rider = null; if (!B.rider && H.pos.y < 3 + swell(H.pos.x, H.pos.z)) { B.spent = false; B.out(H); } G.emit('tillysleeps', {}); if (ARMS.clam) G.reward('clam', p || H.pos.clone().setY(H.pos.y + 3)); }
export const kind = { hp: HP, r: 4.6, h: 4.5, mid: 1.6, speed: 0, wash: 700, xp: 700, dmg: 13, heavy: 2, solder: 0, boss: 1, tells: 1, aim: [1.8, 1.8], soft, title: 'Big Tilly' };
