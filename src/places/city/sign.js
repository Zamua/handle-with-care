// The toast shop: the way up its tower, the clock's hand that serves as its butter knife, and the lorry the hand falls into.
// The rules are in the first half and also run in node; `make` draws. What stands there: bake/city_parts/sign.py; the moving things: bake/city_gears/sign.py
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { haul } from '../../sim/pull.js'; import { Round } from '../city_life.js'; import films from './sign_film.js'; import { due } from './start.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, exp, PI } = Math, rad = PI / 180, ease = x => x * x * (3 - 2 * x), clamp = (x, l, h) => min(h, max(l, x));
// cradle: seconds it waits at each end and for one way. pop: seconds on the toaster until it goes off, how fast it throws him. lorry: metres from the kerb to its middle, speeds (nobody after it, in a bend, he is close, he is far, and how much slower it gets the longer the chase lasts). pull: from how near and how long until the hand is out
export const S = { wait: 1.5, ride: 4.2, hold: .55, throw: 23.2, lane: 5.6, cruise: 9, bend: 15, run: 28.2, far: 8, tire: 11, reach: 10.5, side: 4.2, pull: 10, drop: 1.7, len: 8.6, fall: 23 };
const st = G => G.toast;
export default {
  id: 'sign',
  ent(G, e) { if (e.k !== 'toast') return false; const T = G.toast ??= {}; T[e.id] = { p: new V3(...e.p), a: e.a * rad, up: e.up }; return true; },
  before(G, dt, I) { const T = st(G); if (!T) return; if (!T.on) begin(G, T); cradle(G, T, dt); toaster(G, T, dt); bolt(G, T); lorry(G, T, dt, I); butter(G, T, dt); shop(G, T); if (G.done.has('g:loose')) G.city.goals?.hand?.set(T.L.o.x, T.L.y, T.L.o.z); },
  make: draw, films,
  who: { rusk: ['Mr Rusk', 2, 230, 'city_face.webp', 8], churn: ['Mrs Churn', 3, 400, 'city_face.webp', 8] },
  names: { g_crumb: 'The first crumb', g_jam: 'Jam, nearly empty' },
  talk: {
    g_shop: [['hob', 'Look up there! That\'s the hand from the big clock!'], ['rusk', 'Is it? I thought it was a butter knife.'], ['rusk', 'You can have it if you climb up and get it. I\'ve run out of butter anyway.'], ['dennis', 'Look, the toast goes all the way up!']],
    g_chase: [['dennis', 'Get right behind it, and your wrench can pull the hand out!']],
    g_caught: [['churn', 'What was that doing in my butter?'], ['hob', 'Sorry! It fell off the sign at the toast shop. They\'ve run out of butter.'], ['churn', 'Have they? Then I\'ll drive over and bring them some!']],
    g_butter: [['rusk', 'Look, butter! Now I can make proper toast again!']],
  },
};
// ---------------------------------------------------------------- what a saved game says has happened, and all that moves
function begin(G, T) {
  T.on = true; const { cradle: c, toaster: t } = T; c.m = new Mover('g:cradle', 3.5, .3, 2.5, 3); c.m.yaw = c.a; c.m.pos.copy(c.p); c.t = 0; c.k = 0; t.m = new Mover('g:pop', 2.7, .2, 1.8, 3); t.m.yaw = t.a; t.m.pos.set(t.p.x, t.p.y + 1.44, t.p.z); t.t = 0; t.y = 0; G.ph.movers.push(c.m, t.m);
  const b = G.city.streets.blocks, B = [3, 4, 9, 10].map(i => b[i]), x0 = min(...B.map(q => q[0] - q[2] / 2)), x1 = max(...B.map(q => q[0] + q[2] / 2)), z0 = min(...B.map(q => q[1] - q[3] / 2)), z1 = max(...B.map(q => q[1] + q[3] / 2)), Y = G.city.streets.p[1];
  const L = T.L = { way: new Round((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 + S.lane, (z1 - z0) / 2 + S.lane, 8), s: 0, v: S.cruise, y: Y + .1, o: { x: 0, z: 0, yaw: 0 }, m: new Mover('g:lorry', 2.5, 1.62, 8.6, 11), gap: 999, pull: 0, drops: [], dropT: 1, st: 'go' }; L.m.r = 6; L.m.full = true; G.ph.movers.push(L.m);
  // its cab stands higher than the load, and on that lies a slab of butter: [width, height, length, top, how far ahead]
  L.cab = [[2.3, 1.3, 1.45, 2.85, 2.85], [1.9, .7, .95, 3.52, 2.75]].map(([w, h, l, top, z], i) => { const m = new Mover('g:cab' + i, w, h, l, 11); m.full = true; m.vel = L.m.vel; m.at0 = [top, z]; G.ph.movers.push(m); return m; });
  L.under = (z1 + S.lane - 8) - T.hand.p.z; L.s = L.under - 260; place(L);
  T.hand.st = G.done.has('part:hand') ? 'gone' : G.done.has('g:loose') ? 'in' : 'up'; T.hand.t = 0; const o = T.o = G.valves.find(o => o.id === 'hand'); if (T.hand.st !== 'up' && o) { o.k = 1; o.st = 'done'; o.up = 0; } if (T.hand.st === 'gone') { L.st = 'home'; park(G, T); }
}
// one pillar of the train stands in the lorry's lane: it steers round it
const PILLAR = [248, -200], lane = (L, s, o) => { L.way.at(s, 0, o); const u = clamp((26 - hypot(o.x - PILLAR[0], o.z - PILLAR[1])) / 16, 0, 1), out = -1.6 * u * u * (3 - 2 * u); return out ? L.way.at(s, out, o) : o; }, AHEAD = {};
const place = L => { const o = lane(L, L.s, L.o), n = lane(L, L.s + .5, AHEAD), m = L.m; o.yaw = Math.atan2(n.x - o.x, n.z - o.z); m.pos.set(o.x, L.y + 1.62, o.z); m.yaw = o.yaw; for (const c of L.cab) { const [y, z] = c.at0; c.pos.set(o.x + sin(o.yaw) * z, L.y + y, o.z + cos(o.yaw) * z); c.yaw = o.yaw; } };
const park = (G, T) => { T.L.s = T.L.under - (T.hand.p.z - T.shop.p.z) + 9; place(T.L); T.L.v = 0; T.L.m.vel.set(0, 0, 0); };
// up and down, and it waits below until he is on it, so nobody has to run after it
function cradle(G, T, dt) {
  const c = T.cradle, m = c.m, H = G.hero, on = H.st === 'ground' && H.gnd?.mover === m || H.cling?.mover === m, y0 = m.pos.y; c.on = on; const low = c.k <= 0, top = c.k >= 1;
  if (low || top) { c.t += dt; if (low ? on && c.t > .35 : c.t > (on ? 2.6 : S.wait) && (!on || c.t > 6)) { c.dir = low ? 1 : -1; c.t = 0; c.k += c.dir * 1e-4; G.emit('cradle', { p: m.pos.clone() }); } else if (low && !on) c.t = 0; }
  else { c.k = clamp(c.k + c.dir * dt / S.ride, 0, 1); if (c.dir > 0 && !on && H.pos.y < m.pos.y - 2.5) c.dir = -1; if (c.k === 0 || c.k === 1) c.t = 0; }
  m.pos.y = c.p.y + c.up * ease(c.k); m.vel.set(0, dt > 0 ? (m.pos.y - y0) / dt : 0, 0);
}
// it lowers him a little, and then it is done
function toaster(G, T, dt) {
  const t = T.toaster, m = t.m, H = G.hero, on = H.st === 'ground' && H.gnd?.mover === m, y0 = m.pos.y; if (t.fly > 0) { t.fly -= dt; t.y += (1.1 - t.y) * min(1, dt * 26); } else { t.t = on ? t.t + dt : 0; t.y += ((on ? -.10 * min(1, t.t / .3) : 0) - t.y) * min(1, dt * 7); if (on && t.t > S.hold && !H.lock) { t.fly = .5; t.t = 0; H.st = 'air'; H.kind = 'high'; H.gnd = null; H.jumps = 1; H.tAir = .1; H.co = H.buf = 0; H.cling = null; H.vel.set(0, S.throw, 0); H.pos.set(t.p.x, H.pos.y + .3, t.p.z); H.apex = H.pos.y; G.emit('pop', { p: m.pos.clone() }); } }
  m.pos.y = t.p.y + 1.44 + t.y; m.vel.set(0, t.fly > 0 ? 0 : dt > 0 ? (m.pos.y - y0) / dt : 0, 0);
}
// the bolt at the end of the arm holds the hand
// the hand lets go, and the lorry is just far enough away to be under it in time
export function loose(G) { const T = st(G); if (!T.on) begin(G, T); if (T.hand.st !== 'up') return; G.done.add('g:loose'); T.hand.st = 'swing'; T.hand.t = 0; const L = T.L; L.st = 'go'; L.v = 11; L.s = L.under - L.v * (SWING + drop(T)); }
// the bolt stays in the floor until Dot has told him about the clock
function bolt(G, T) { const h = T.hand, H = G.hero; if (T.o && h.st === 'up') { const now = due(G, 'hand'); T.o.after = now ? null : 'dot'; if (!now) { T.o.st = 'wait'; T.o.up = 0; } } if (h.st === 'up' && T.o?.k >= 1 && !H.turn) { loose(G); G.emit('say', { id: 'g_drop' }); } }
// it swings until it hangs, then it falls. The lorry comes along under it at that very moment
export const SWING = 1.15, drop = T => Math.sqrt(2 * (T.hand.p.y - 7.2 - T.L.y - 1.5) / S.fall);
// in a scene the game stands still, so the film calls this
export function falls(G, dt) {
  const T = st(G), h = T.hand, L = T.L; if (h.st === 'swing' || h.st === 'fall') { h.t += dt; if (h.t >= SWING) h.st = 'fall'; if (h.t >= SWING + drop(T)) { h.st = 'in'; h.t = 0; L.jolt = 1; G.emit('stuck', { p: new V3(L.o.x, L.y + 1.7, L.o.z) }); } } else if (h.st === 'in') h.t += dt; roll(L, dt, 11);
}
const roll = (L, dt, to) => { L.v += clamp(to - L.v, -16 * dt, 9 * dt); L.s += L.v * dt; place(L); L.m.vel.set(sin(L.o.yaw) * L.v, 0, cos(L.o.yaw) * L.v); };
// how far ahead the next bend begins, 0 in it
const bend = L => { const W = L.way; let s = (L.s % W.len + W.len) % W.len, k = 0; while (k < 3 && s >= W.L[k & 1] + W.A) { s -= W.L[k & 1] + W.A; k++; } return max(0, W.L[k & 1] - s); };
function lorry(G, T, dt, I) {
  const L = T.L, h = T.hand, H = G.hero, B = G.city.board, ride = B?.rider === H; if (h.st === 'swing' || h.st === 'fall') return falls(G, dt); L.jolt = max(0, (L.jolt || 0) - dt * 1.6);
  if (L.st === 'home') { L.v = 0; L.m.vel.set(0, 0, 0); return; }
  const x = H.pos.x - L.o.x, z = H.pos.z - L.o.z, s = sin(L.o.yaw), c = cos(L.o.yaw), a = x * s + z * c, side = x * c - z * s, d = L.gap = hypot(x, z), low = abs(H.pos.y - L.y) < 4.5; let to = S.cruise;
  if (L.st === 'stop') { roll(L, dt, 0); L.t += dt; if (L.t > 14 && d > 75) { L.st = 'home'; park(G, T); G.done.add('g:butter'); } return; }
  // the chase is on as soon as he sits on the board and is anywhere near. It never gets away from him for good
  L.hunt = h.st === 'in' && ride && d < 190; if (L.hunt) { L.age = (L.age || 0) + dt; const tired = clamp((L.age - 25) / 45, 0, 1.6) * S.tire; to = d > 75 ? S.far : d > 40 ? S.run - 4 - tired / 2 : S.run - tired; const q = bend(L); to = min(to, Math.sqrt(S.bend * S.bend + 2 * 11 * q)); }
  else if (h.st === 'in' && d > 60) to = S.cruise;
  // on foot he may stand in the way
  if (!ride && low && a > 3 && a < 15 && abs(side) < 2) { to = 0; L.honk = (L.honk ?? 0) - dt; if (L.honk < 0) { L.honk = 2.5; G.emit('honk', { p: L.m.pos.clone() }); } }
  roll(L, dt, to); if (h.st !== 'in') return;
  if (L.hunt && d < 60 && !G.said.has('g_chase')) { G.said.add('g_chase'); G.emit('say', { id: 'g_chase' }); }
  const rear = -a - S.len / 2; L.near = low && !H.dead && (rear > -S.len * 1.6 && rear < S.reach && abs(side) < S.side); L.pull = clamp(L.pull + (L.near ? dt / S.pull : -dt * .012), 0, 1); if (L.near) haul(G, dt, I, 'hand', new V3(L.o.x - s * 1.6, L.y + 8.8 + ease(L.pull) * 1.1, L.o.z - c * 1.6), L.pull, { auto: true }); if (L.near !== L.was) { L.was = L.near; if (L.near) G.emit('pulls', { p: L.m.pos.clone() }); }
  if (L.pull >= 1) { h.st = 'out'; h.t = 0; h.from = new V3(L.o.x, L.y + 2.6, L.o.z); L.st = 'stop'; L.t = 0; L.near = false; G.done.add('part:hand'); G.emit('gothand', { p: h.from.clone() }); G.emit('say', { id: 'g_caught' }); G.later.push([1.2, () => G.emit('part', { id: 'hand', p: h.from.clone() })]); }
}
// blocks of butter slide off the back while he is after it: jump, or go round
function butter(G, T, dt) {
  const L = T.L, H = G.hero, B = G.city.board; if (T.hand.st === 'out') { T.hand.t += dt; if (T.hand.t > 1.1) T.hand.st = 'gone'; }
  if (L.hunt && L.gap < 48 && L.st === 'go' && T.hand.st === 'in') { L.dropT -= dt; if (L.dropT < 0) { L.dropT = S.drop * (.8 + Math.random() * .5); L.n = (L.n || 0) + 1; const s = sin(L.o.yaw), c = cos(L.o.yaw), e = [-1.1, .9, 0, -1.6, 1.7][L.n % 5]; L.drops.push({ p: new V3(L.o.x - s * 4.6 + c * e * .5, L.y + 1.2, L.o.z - c * 4.6 - s * e * .5), v: new V3(s * L.v * .55 + c * e * 1.6, 2.4, c * L.v * .55 - s * e * 1.6), t: 0, yaw: L.o.yaw, spin: (L.n % 2 ? 1 : -1) * 3 }); G.emit('slab', { p: L.m.pos.clone() }); } }
  for (const q of L.drops) { q.t += dt; if (q.flat) continue; q.v.y -= 20 * dt; q.p.addScaledVector(q.v, dt); q.yaw += q.spin * dt; if (q.p.y < L.y - .1) { q.p.y = L.y - .1; q.v.y = q.v.y < -3 ? -q.v.y * .3 : 0; const k = exp(-3.2 * dt * (q.v.y ? 6 : 1)); q.v.x *= k; q.v.z *= k; q.spin *= k; }
    const p = H.pos; if (hypot(p.x - q.p.x, p.z - q.p.z) < 1.25 && p.y - q.p.y < .8 && p.y - q.p.y > -1) { q.flat = true; q.t = min(q.t, 3); q.p.y = L.y - .08; if (B?.rider === H) { B.vel.multiplyScalar(.5); B.wobV += (L.n % 2 ? 1 : -1) * 9; B.bobV += 1; } G.emit('squash', { p: q.p.clone() }); } }
  if (L.drops[0]?.t > 9) L.drops.shift();
}
function shop(G, T) {
  const H = G.hero, d = T.shop.p.distanceTo(H.pos), say = id => { G.said.add(id); G.emit('say', { id }); }; if (H.lock || H.dead || G.fight) return; if (T.hand.st === 'up') { if (d < 7.5 && due(G, 'hand') && !G.said.has('g_shop') && H.st === 'ground') say('g_shop'); } else if (T.L.st === 'home' && d < 7.5 && !G.said.has('g_butter')) say('g_butter');
}
// ---------------------------------------------------------------- pictures and sounds
function draw(X) {
  const { THREE: T3, snd } = X, KIND = { part_hand: 1, sgn_cradle: 1, sgn_pop: 1, sgn_pat: 2, sgn_butter: 10, sgn_splat: 10, sgn_lorry: 1 }, W = {}; for (const k in KIND) W[k] = new X.Gear(X.R, k, KIND[k]);
  const M = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(0, 0, 0, 'YXZ'), a = new V3(), b = new V3(), one = new V3(1, 1, 1), sz = new V3(), Z = new V3(0, 0, 1); let driver = null, time = 0;
  const put = (k, p, yaw = 0, pitch = 0, roll = 0, s = 1) => W[k].add(M.compose(p, q.setFromEuler(e.set(pitch, yaw, roll)), sz.setScalar(s))), butterfall = (p, n, s = 4) => { for (let i = 0; i < n; i++) X.fx.p({ x: p.x, y: p.y + .3, z: p.z, vx: X.rnd(-s, s), vy: X.rnd(2, 6), vz: X.rnd(-s, s), g: 15, life: .7, s0: .14, s1: .06, c: [1, .82, .25], k: 1.2, kind: 5 }, false); };
  // the hand in the sign: its hole at the platform, its tip down into the toast. lean: from hanging straight down towards the tower
  const LEAN = .92, hang = (p, lean, k = 1) => { e.set(0, PI / 2, 0); q.setFromEuler(e); q.multiply(QB.setFromAxisAngle(Z, PI + lean)); W.part_hand.add(M.compose(p, q, sz.setScalar(k))); }, QB = new T3.Quaternion();
  return {
    leave() { for (const k in W) W[k].dispose(); }, reset() { driver = null; },
    on: {
      cradle({ p }) { snd('motor', p); }, pop({ p }) { snd('toast', p); snd('high', p); X.fx.puff(p, 12, '#f3e2c4', .5, 3.5, .7); X.fx.sparks(p, 10, '#ffb84a', 6); X.cam.hit(.3); }, stuck({ p }) { snd('splat', p); snd('land', p, 1); X.shake?.(.35); butterfall(p, 40, 6); }, pulls({ p }) { snd('whoosh', p); }, slab({ p }) { snd('toss', p); },
      squash({ p }) { snd('splat', p); X.cam.hit(.3); butterfall(p, 26); }, gothand({ p }) { snd('double', p); X.audio.sting('found'); X.fx.star(p, 2.4, '#ffe08a'); X.fx.ringUp(p, 4, '#ffe08a', .5); X.cam.hit(.3); butterfall(p, 30, 5); },
    },
    tick(dt, G) {
      time += dt; const T = st(G); if (!T?.on) return; for (const k in W) W[k].begin(); const L = T.L, h = T.hand, C = X.R.cam.position, H = G.hero, fx = X.fx; put('sgn_cradle', T.cradle.m.pos, T.cradle.a); put('sgn_pop', T.toaster.m.pos, T.toaster.a);
      const wob = (L.jolt || 0) * sin(time * 26) * .05, y = L.y + sin(time * 2.2) * .03 - (L.jolt || 0) * .25; put('sgn_lorry', a.set(L.o.x, y, L.o.z), L.o.yaw, -clamp(L.v / 30, 0, 1) * .02, wob);
      // where the hand is
      if (h.st === 'up') hang(h.p, LEAN); else if (h.st === 'swing') { const t = h.t; hang(h.p, LEAN * cos(min(t, SWING) / SWING * PI / 2 * 1.0) * (t < SWING ? 1 : 0)); } else if (h.st === 'fall') { const t = h.t - SWING; hang(b.set(h.p.x + (L.way.x - L.way.a - h.p.x) * min(1, t), h.p.y - S.fall / 2 * t * t, h.p.z), 0); }
      else if (h.st === 'in') { const k = L.pull, w = sin(time * 23) * .05 * (L.near ? 1 : .2) + sin(max(0, 1 - h.t) * 20) * .10 * max(0, 1 - h.t), s = sin(L.o.yaw), c = cos(L.o.yaw); e.set(-k * .5 + w * .4, L.o.yaw, PI + .14 + w); q.setFromEuler(e); W.part_hand.add(M.compose(b.set(L.o.x - s * 1.6, y + 7.9 + ease(k) * 1.1, L.o.z - c * 1.6), q, one)); b.y += .9; if (X.rnd(0, 1) < dt * 6 && C.distanceTo(b) < 160) fx.p({ x: b.x + X.rnd(-.5, .5), y: b.y - X.rnd(0, 5), z: b.z + X.rnd(-.5, .5), vy: .6, life: .6, s0: .35, s1: .05, c: [1, .85, .4], k: 4, kind: 3 });
 }
      else if (h.st === 'out') { const k = ease(min(1, h.t / 1.1)); e.set(h.t * 7, h.t * 5, 0); W.part_hand.add(M.compose(b.lerpVectors(h.from, a.set(H.pos.x, H.pos.y + 1.2, H.pos.z), k).setY(b.y + sin(k * PI) * 3), q.setFromEuler(e), sz.setScalar(1 - k * .97))); }
      if (L.st === 'home') for (const s of [1, -1]) put('sgn_pat', a.set(T.hand.p.x + 9.6, T.hand.p.y - 5.2, T.shop.p.z + 4.6 + s * .55), s > 0 ? 0 : PI);
      for (const p of L.drops) if (p.flat) put('sgn_splat', p.p, p.yaw, 0, 0, min(1, 9 - p.t)); else put('sgn_butter', p.p, p.yaw, 0, 0, clamp(9 - p.t, .01, 1));
      // the driver gets out and has a look
      const life = G.city.life; if (life) { const out = L.st === 'stop' && L.v < .5; if (out && !driver) { const s = sin(L.o.yaw), c = cos(L.o.yaw); driver = { who: 'keeper', x: L.o.x + s * 2.6 - c * 2.0, y: L.y - .1, z: L.o.z + c * 2.6 + s * 2.0, yaw: 0, off: .3, size: 1.02, tint: [1, .95, .85], clip: 'talk' }; life.talk.push(driver); } if (driver) { driver.yaw = atan2(H.pos.x - driver.x, H.pos.z - driver.z); if (L.st !== 'stop') { life.talk.splice(life.talk.indexOf(driver), 1); driver = null; } } }
      for (const k in W) W[k].end();
    },
  };
}
