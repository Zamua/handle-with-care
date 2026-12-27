// What only happens on Whistle Mountain: slides, icicles, wind, a train that never stands still, a floor that turns. G.snow holds all of it, snow.js draws it
import * as THREE from 'three'; import { K } from '../sim/hero.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, a = new V3(), b = new V3(), c = new V3(), wrap = d => atan2(sin(d), cos(d)), clamp = (x, l, h) => min(h, max(l, x));
export const TRAIN = 250, DECK = 300, GAP = -40.4, WIND = { calm: 2.4, warn: .9, blow: 1.9 }, PLOUGH = { every: 15, bell: 2, v: 20, back: 9 };
export class Slide {
  constructor(e) { this.id = e.id; this.w = e.w; this.jumps = e.jumps; this.P = e.pts.map(p => new V3(...p)); this.L = [0]; for (let i = 1; i < this.P.length; i++) this.L.push(this.L[i - 1] + this.P[i].distanceTo(this.P[i - 1])); this.len = this.L.at(-1); this.gates = [2.2, ...this.jumps.map(([s, g]) => s + g + 5)]; }
  seg(s) { const L = this.L; let i = min(L.length - 2, max(0, s / this.len * (L.length - 1) | 0)); while (i > 0 && L[i] > s) i--; while (i < L.length - 2 && L[i + 1] < s) i++; return i; }
  at(s, o = new V3()) { const i = this.seg(s); return o.lerpVectors(this.P[i], this.P[i + 1], clamp((s - this.L[i]) / (this.L[i + 1] - this.L[i]), 0, 1)); }
  dir(s, o = new V3()) { return this.at(min(this.len, s + 1.5), o).sub(this.at(max(0, s - 1.5), c)).normalize(); }
  // how far along, how far beside (left is positive), how high over the line. from: where he was, so that a bend further down is not taken for this one
  near(p, from) { let B = 1e9, s = 0; const lo = from === undefined ? 0 : this.seg(max(0, from - 8)), hi = from === undefined ? this.P.length - 2 : this.seg(min(this.len, from + 14)); for (let i = lo; i <= hi; i++) { const u = this.P[i], v = this.P[i + 1], x = v.x - u.x, z = v.z - u.z, t = clamp(((p.x - u.x) * x + (p.z - u.z) * z) / (x * x + z * z), 0, 1), d = (p.x - u.x - x * t) ** 2 + (p.z - u.z - z * t) ** 2; if (d < B) { B = d; s = this.L[i] + (this.L[i + 1] - this.L[i]) * t; } } const q = this.at(s, a), n = this.dir(s, b); return { s, d: Math.sqrt(B), side: (p.x - q.x) * n.z - (p.z - q.z) * n.x, up: p.y - q.y }; }
}
const state = G => G.snow ??= { slides: [], ice: [], winds: [], men: [], disc: { a: 0, w: 0 }, t: 0 };
// ---------------------------------------------------------------- down the mountain on a dustbin lid
function slideOn(G, S, dt, I) {
  const H = G.hero, busy = H.rail || H.hook || H.turn || H.cling || H.dead || H.lock; let q = S.on;
  if (!q) { if (busy || H.st !== 'ground') return; for (const L of S.slides) { const n = L.near(H.pos); if (n.s > 2 && n.s < L.len - 7 && n.d < L.w * .85 && abs(n.up) < 1.8) { q = S.on = { L, s: n.s, v: clamp(hypot(H.vel.x, H.vel.z), 5, 12), t: 0, gate: L.gates.findLast(g => g <= n.s + .5) ?? 2.2 }; G.emit('slide', { L }); break; } } if (!q) return; }
  const L = q.L, n = L.near(H.pos, q.s); if (busy || n.s > L.len - 4 || n.d > L.w * 1.7 || n.up < -9) { S.on = null; if (!busy) G.emit('slideend', { L }); return; }
  q.t += dt; q.s = n.s; q.n = n; for (const g of L.gates) if (n.s > g + 1 && g > q.gate && H.st === 'ground') q.gate = g;
  const D = L.dir(n.s, a), l = hypot(D.x, D.z), dx = D.x / l, dz = D.z / l, slope = -D.y / l, wl = min(1, hypot(I.x, I.z)), f = wl > .05 ? I.x * dx + I.z * dz : 0, e = wl > .05 ? I.x * dz - I.z * dx : 0; q.f = f; q.e = e;
  const to = clamp(13 + slope * 17 + f * (f > 0 ? 3 : 5), 8, 25) * clamp((L.len - n.s) / 12, .45, 1); q.v += (to - q.v) * min(1, dt * (to > q.v ? 1.1 : 1.6)); q.slope = slope;
  // the banks push back
  const over = max(0, abs(n.side) - L.w * .62), vs = e * 9.5 - Math.sign(n.side) * min(9.5, over * 9), sp = H.gliding ? K.glide : K.run, x = dx * q.v + dz * vs, z = dz * q.v - dx * vs; I.x = x / sp; I.z = z / sp; I.crouch = I.aim = I.fire = I.melee = I.throw = I.dodge = I.blow = false; H.shootT = 0; H.dodge = null; H.m = null; if (H.vel.y < 0) I.held = false; q.was = H.st; q.vx = x; q.vz = z;
}
function slideAfter(G, S, dt) {
  const H = G.hero, q = S.on; H.slide = q ? { lean: q.e || 0, v: q.v } : null; if (!q) return; const up = max(0, -q.slope) * q.v; if (q.was === 'ground' && H.st === 'air') { if (H.kind === 'fall') { H.vel.y = up + .6; G.emit('hop', {}); } else if (H.kind === 'jump') H.vel.y += up * .6; }
  if (H.st === 'ground' && H.gnd) { H.pos.y = H.gnd.p.y; H.yaw = atan2(H.vel.x, H.vel.z); } if (H.wallN && H.wallN[0] * q.vx + H.wallN[1] * q.vz < -q.v * .5 && q.t > .3) { if (!(q.bump > G.time)) { q.bump = G.time + 1; G.hurt(6, null); G.emit('bump', {}); } q.v = max(4, q.v * .4); }
  const g = q.L.at(q.gate, a), d = q.L.dir(q.gate, b); H.safe.set(g.x, g.y + .3, g.z); H.safeYaw = atan2(d.x, d.z); G.smash(c.set(H.pos.x + sin(H.yaw) * .8, H.pos.y + .4, H.pos.z + cos(H.yaw) * .8), .8, { hot: true });
}
// ---------------------------------------------------------------- the train
function train(G, S, dt, I) {
  const H = G.hero, on = H.pos.y > TRAIN; if (!on) { if (S.train) { S.train = false; S.tun = null; } return; } if (!S.train) { S.train = true; for (const f of G.foes) if (f.pos.y < TRAIN) { f.gone = true; G.emit('gone', { f }); } G.foes = G.foes.filter(f => !f.gone); }
  // wind from the left: it is heard first, then it pushes. Low down it hardly gets him
  S.wind = 0; S.gust = 0; for (const w of S.winds) { const T = WIND.calm + WIND.warn + WIND.blow; if (abs(H.pos.z - w.p[2]) > w.size[2] + 1 || S.rear !== undefined) { w.t = 0; continue; } const o = w.t || 0; w.t = (o + dt) % T; const k = w.t - WIND.calm; if (k > 0 && o <= WIND.calm) G.emit('gust', { w }); S.gust = k > 0 ? min(1, k / WIND.warn) : 0; if (k > WIND.warn) { S.wind = min(1, (k - WIND.warn) / .25, (T - w.t) / .3 + .1); if (!H.rail && !H.hook && !H.turn && !H.lock) { const v = (H.st === 'air' ? 4.2 : H.crouch ? .5 : 2.7) * S.wind; H.pos.x += w.dir[0] * v * dt; H.pos.z += w.dir[2] * v * dt; } for (const f of G.foes) if (!f.dead && abs(f.pos.z - w.p[2]) < w.size[2]) f.pos.x += w.dir[0] * S.wind * dt * (f.k.fly ? 2 : 0); } }
  // tunnels, as long as he is up on the roofs
  const roof = H.pos.y > DECK + 4 && H.pos.z < 55 && H.pos.z > 20; if (!S.tun && roof && !H.dead && (S.tunT = (S.tunT ?? 1.2) - dt) < 0) { S.tun = { z: H.pos.z - 74, hit: false, bell: false }; }
  if (S.tun) { const q = S.tun; q.z += 24 * dt; const l = (H.pos.z - q.z - 15) / 24; if (!q.bell && l < 1.7) { q.bell = true; G.emit('tunnel', { q }); } q.in = abs(H.pos.z - q.z) < 15; if (q.in && !q.hit && H.pos.y > DECK + 4.3 && !H.crouch && !H.rail) { q.hit = true; G.hurt(9, a.set(H.pos.x, H.pos.y, H.pos.z - 2).clone(), 1.6); } for (const f of [...G.foes]) if (!f.dead && f.pos.y + f.k.h > DECK + 6.2 && abs(f.pos.z - q.z) < 15) f.die({ flat: true }); if (q.z > 110) { S.tun = null; S.tunT = 3.4; } }
  // robots come out of the van behind him until he has uncoupled it
  const o = G.valves.find(o => o.id === 'couple'), past = G.check && (G.check.id === 'front' || G.check.id === 'top'); if (past && S.rear === undefined) { S.rear = 99; if (o) { o.k = 1; o.st = 'done'; } }
  if (o && S.van && S.rear === undefined) { if (o.k >= 1) { S.rear = 0; G.emit('uncoupled', {}); for (const f of G.foes) if (f.pos.z > GAP - .4) { f.gone = true; G.emit('gone', { f }); } G.foes = G.foes.filter(f => !f.gone); } else if (H.pos.z < GAP + .5 && !H.dead) { S.vanT = (S.vanT ?? 1.2) - dt; if (S.vanT < 0 && G.foes.filter(f => f.boxcar && !f.dead).length < 3 && (S.vanN = (S.vanN || 0) + 1) < 13) { S.vanT = 2.3; const x = (Math.random() - .5) * 1.6, f = G.spawnAt('packer', x, DECK + .1, S.van.p[2] + .4, null, PI); f.drop = false; f.boxcar = true; f.vel.set(x, 6.4, -9.5); f.leap = true; f.gnd = false; G.emit('vandoor', { f }); } } }
  else if (S.rear !== undefined) S.rear += dt;
}
// the second train draws level, and over they come
function boarders(G, S, dt) {
  const z = G.zones.flat; if (!z) return; const live = z.on && !z.fin; S.side = clamp((S.side || 0) + (live ? dt / 1.6 : -dt / 2.5), 0, 1); if (!live && !S.side) return; if (z.wave !== S.sideW) { S.sideW = z.wave; let i = 0; for (const f of G.foes) if (f.zone === z && !f.k.fly && !f.dead) { f.over = { t: (z.wave ? .5 : 1.5) + i++ * .28, to: f.home.clone() }; f.pos.set(11.6, DECK, f.home.z); f.vel.set(0, 0, 0); f.to('alert'); f.gnd = true; } }
  for (const f of G.foes) if (f.over && !f.dead) { f.over.t -= dt; if (f.over.t > 0) { f.pos.set(11.6, DECK, f.over.to.z); f.vel.set(0, 0, 0); f.s = 0; f.stag = 0; } else { const T = .95; f.vel.set((f.over.to.x - f.pos.x) / T, 12.5 * T, 0); f.gnd = false; f.leap = true; f.over = null; G.emit('leap', { f }); } }
}
// ---------------------------------------------------------------- the snowplough in the yard
function plough(G, S, dt) {
  const q = S.plough; if (!q) return; const z = G.zones.yard, H = G.hero, go = z?.on && !z.fin && z.wave > 0; if (q.st === 'off') { if (go) { q.t += dt; if (q.t > 2.5) { q.st = 'bell'; q.t = 0; G.emit('ploughbell', { q }); } } return; } q.t += dt;
  if (q.st === 'bell') { for (let i = 0; i < 6; i++) G.warn(q.w[i], 2.2, min(1, q.t / PLOUGH.bell)); if (q.t > PLOUGH.bell) { q.st = 'run'; q.v = PLOUGH.v; q.hit = false; G.emit('ploughrun', { q }); } return; }
  if (q.st === 'run') { const left = q.x1 - q.x; q.v = left < 9 ? max(1, PLOUGH.v * Math.sqrt(max(0, left) / 9)) : PLOUGH.v; q.x += q.v * dt; const near = (p, r) => abs(p.z - q.z) < 2 + r && p.x > q.x - 3 && p.x < q.x + 3.6 + r && p.y < q.y + 3; if (!q.hit && q.v > 5 && near(H.pos, .3)) { q.hit = true; G.hurt(20, a.set(H.pos.x - 1, H.pos.y, q.z + (H.pos.z > q.z ? -1.5 : 1.5)).clone(), 2.6); } for (const f of [...G.foes]) if (!f.dead && q.v > 5 && !f.k.fly && near(f.pos, f.k.r)) f.k.heavy ? (!q.lift && (q.lift = true, f.hit(f.max * .5, a.set(q.x, q.y, q.z).clone(), { splash: 1, push: 14 }))) : f.die({ flat: true }); G.smash(c.set(q.x + 3, q.y + .6, q.z), 1.8, { hot: true }); if (left < .1 || q.t > 9) { q.st = 'stand'; q.t = 0; G.emit('ploughstop', { q }); } }
  else if (q.st === 'stand') { if (q.t > 1) { q.st = 'back'; q.lift = false; } } else if (q.st === 'back') { q.x -= PLOUGH.back * dt; q.v = -PLOUGH.back; if (q.x < q.x0) { q.x = q.x0; q.v = 0; q.st = 'off'; q.t = -(PLOUGH.every - 9.5) + 2.5; } }
}
// off the train and on the platform, at the check before the turntable
export const OFF = [2.6, 150.75, 32.4];
export function arrive(G) { const S = state(G), H = G.hero, k = G.checks.find(c => c.id === 'top'); H.lock = false; H.put(...OFF, PI); H.vel.set(0, 0, 0); S.lift = false; S.tun = null; for (const f of G.foes) if (f.pos.y > TRAIN) { f.gone = true; G.emit('gone', { f }); } G.foes = G.foes.filter(f => !f.gone); if (k && G.check !== k) { G.check = k; G.emit('check', { id: k.id }); } G.emit('top', {}); }
export default {
  ent(G, e) {
    const S = state(G); if (e.k === 'slide') { const L = new Slide(e); S.slides.push(L); // washers down the middle of the way, in long bends
      for (let s = 12, i = 0; s < L.len - 12; s += 2.6, i++) { if (i % 12 > 7 || L.jumps.some(([j, g]) => s > j - 1 && s < j + g + 1)) continue; const p = L.at(s, new V3()), d = L.dir(s, a), k = sin(s * .085 + (L.id === 's1' ? 0 : 1)) * L.w * .42; p.x += d.z * k; p.z -= d.x * k; p.y += .55; G.coins.push({ k: 'money', v: 2, look: 'washer', p, vel: new V3(), t: 1, spin: i, on: 0, fy: null, rest: true, near: 1.9 }); } }
    else if (e.k === 'icicle') S.ice.push({ p: new V3(...e.p), foot: e.foot, y: 0, v: 0, st: 'hang', t: 0, at: new V3(e.p[0], e.foot, e.p[2]) }); else if (e.k === 'wind') S.winds.push({ ...e, t: 0 }); else if (e.k === 'snowman') S.men.push({ p: new V3(...e.p), a: (e.a || 0) * PI / 180, s: e.sc || 1, on: true });
    else if (e.k === 'plough') { const [x, y, z] = e.p; S.plough = { x, x0: x, x1: e.to[0], y, z, st: 'off', t: 0, v: 0, w: [...Array(6)].map((_, i) => new V3(x + 8 + i * (e.to[0] - x - 4) / 6, y, z)) }; } else if (e.k === 'arm') S.arm = { p: new V3(...e.p), h: e.h, k: 0 }; else if (e.k === 'van5') S.van = e; else if (e.k === 'up') S.up = e; else if (e.k === 'climb') S.climb = new Slide(e); else if (e.k === 'window') S.window = e; else return false; return true;
  },
  before(G, dt, I) {
    const S = state(G), H = G.hero, p = H.pos; S.t += dt; slideOn(G, S, dt, I); train(G, S, dt, I); boarders(G, S, dt); plough(G, S, dt);
    // how deep is too deep, here
    let y = .25; if (!G.wet) { if (S.on) y = S.on.L.at(S.on.s, a).y - 8; else if (p.y > TRAIN) y = S.rear > .5 && S.rear < 98 && p.z > GAP + .2 || S.rear > 98 && p.z > GAP + .2 ? 900 : 294; else if (hypot(p.x, p.z) < 46) y = 140; else if (p.x > 14 && p.x < 104 && p.z < -110) y = 17; } G.floorY = y;
    for (const q of S.ice) { q.t += dt; if (q.st === 'hang') { if (!H.dead && hypot(p.x - q.p.x, p.z - q.p.z) < 3.4 && p.y < q.p.y && p.y > q.foot - 2) { q.st = 'shake'; q.t = 0; G.emit('crack', { q }); } } else if (q.st === 'shake') { G.warn(q.at, 1.1, q.t / 1.1); if (q.t > .6) { q.st = 'fall'; q.v = 0; } } else if (q.st === 'fall') { G.warn(q.at, 1.1, 1); q.v += 30 * dt; q.y += q.v * dt; if (q.y >= q.p.y - q.foot - 1.2) { q.st = 'gone'; q.t = 0; G.emit('icefall', { p: q.at }); if (hypot(p.x - q.at.x, p.z - q.at.z) < 1.2 && abs(p.y - q.foot) < 2) G.hurt(8, q.at, 1.2); for (const f of [...G.foes]) if (!f.dead && !f.k.boss && f.pos.distanceTo(q.at) < 1.3 + f.k.r) f.hit(60, q.at, { push: 5, lift: 4 }); G.smash(q.at, 1); } } else if (q.t > 8) { q.st = 'hang'; q.y = 0; q.t = 0; } }
    for (const m of S.men) { if (m.on && m.p.distanceTo(p) < 1.25 * m.s) { m.on = false; m.t = G.time; G.emit('snowman', { m }); G.pay(a.copy(m.p).setY(m.p.y + .8).clone(), 12); } else if (!m.on && G.time - m.t > 40 && m.p.distanceTo(p) > 30) m.on = true; }
    // the arm of the old signal brings the swing point round over the hole
    if (S.arm) { const o = G.valves.find(o => o.hook === 'arm'), h = o?.h || G.hooks.find(h => h.id === 'arm'); if (h) { const t = h.at0 ??= h.p.clone().setY(h.top ?? h.p.y), k = o ? o.k : 1, x = t.x - S.arm.p.x, z = t.z - S.arm.p.z, w = atan2(x, z) + (1 - k) * 1.9, r = hypot(x, z); S.arm.yaw = w; S.arm.r = r; S.arm.k = k; h.p.set(S.arm.p.x + sin(w) * r, t.y, S.arm.p.z + cos(w) * r); } }
    // the floor that turns takes everybody along
    const D = S.disc; if (D.w) { D.a = wrap(D.a + D.w * dt); const go = q => { const x = q.x, z = q.z; if (hypot(x, z) < 13) { const s = sin(D.w * dt), k = cos(D.w * dt); q.x = x * k + z * s; q.z = z * k - x * s; } }; if (p.y > 145 && p.y < TRAIN) { if (H.st === 'ground' && !H.lock) go(p); for (const f of G.foes) if (!f.k.boss && f.gnd && !f.k.fly) go(f.pos); } }
  },
  after(G, dt, I) {
    const S = state(G), H = G.hero; slideAfter(G, S, dt);
    // the cable goes into the cloud and comes out over the train
    if (H.rail?.r.id === 'cable' && H.rail.s > H.rail.r.len - 5) { const r = G.rails.find(r => r.id === 'line'); H.rail.r.off = G.time + 1; H.rail.r = r; H.rail.s = 1; H.rail.y = H.rail.vy = 0; r.at(1, H.pos); H.safe.set(0, DECK + .2, 76); H.safeYaw = PI; G.emit('train', {}); }
    const z = G.zones.flat; if (z?.fin && G.doors.bar3 && !G.doors.bar3.open) G.open('bar3');
    // the last wagon: through the tunnel and up. The scene `summit` shows it and calls `arrive` when he stands on the platform; without a picture (tests) he is there at once
    if (S.up && !S.lift && H.pos.y > TRAIN && H.pos.z < S.up.p[2] + 1.5 && H.st === 'ground' && !H.dead && !H.lock) { S.lift = true; H.lock = true; S.film = false; G.emit('goup', {}); if (!S.film) G.later.push([1.1, () => arrive(G)]); }
  },
};
