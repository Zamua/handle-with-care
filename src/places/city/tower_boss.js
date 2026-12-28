// The Tow Truck: first round the block at the end of his cable, then on the square. How he thinks; tower_draw.js and tow_moves.js show it.
// The state lies in G.tower.war: { mode: 'chase' | 'arena', clamps, cars, hook, beam }
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { turn, wrap } from '../../sim/hero.js'; import { haul } from '../../sim/pull.js'; import { Round, SIZE } from '../city_life.js'; import { Truck } from './tow_moves.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random, sign } = Math, clamp = (x, l, h) => min(h, max(l, x)), rnd = (a, b) => a + random() * (b - a), ease = (x, to, k, dt) => x + (to - x) * (1 - Math.exp(-k * dt)), a = new V3(), b = new V3();
export const PREY = 4.2, RING = 27, EDGE = 37.6, HALF = [1.75, 4.6], PULL = { near: 12, hold: 18, time: .9 }, HOOK = { aim: .95, v: 34, far: 40, r: .95, stuck: 5.2 }, CLAMPS = [[1.85, 1.75, -1.2], [-1.85, 1.75, -1.2], [0, 1.95, -4.75]];
const PAINT = [[.95, .96, 1], [.98, .42, .34], [.22, .62, .72], [1, .72, .30], [.94, .62, .74], [.55, .78, .60]], KINDS = ['car', 'taxi', 'sport', 'van'];
// a point in his own space: x to his left, z ahead
export const own = (f, x, y, z, o = new V3()) => o.set(f.pos.x + cos(f.yaw) * x + sin(f.yaw) * z, f.pos.y + y, f.pos.z - sin(f.yaw) * x + cos(f.yaw) * z);
// the floor of the square: three low steps, then the pavement, the kerb and the road
const ground = (T, x, z) => { const r = hypot(x - T.o.x, z - T.o.z), e = max(abs(x - T.o.x) - T.w[0], abs(z - T.o.z) - T.w[1]), s = (q, w) => clamp((q - r) / w + .5, 0, 1); return T.o.y - 1 + (e < -.6 ? .16 : .16 * clamp(-e / .6, 0, 1)) + .84 * s(30.4, 2.4); };
export function war(G, T) {
  if (T.war) return T.war; const e = G.city.streets?.blocks.find(q => q[4] === 'C') || [T.o.x, T.o.z, 87, 90]; T.w = [e[2] / 2, e[3] / 2]; T.path = new Round(e[0], e[1], e[2] / 2 + 5.6, e[3] / 2 + 5.6, 12);
  // his street is empty of other cars while he is in it
  const L = G.city.life?.loops, l = L?.find(l => hypot(l.x - e[0], l.z - e[1]) < 5); if (l && !T.kept) { T.kept = [l, l.C.slice()]; for (const c of l.C) if (c.m) { c.m.on = false; c.m.pos.y = -50; } l.C.length = 0; }
  // the way in is shut, and the heap of stones beside the door is no place to stand on
  const wall = (x, y, z, w, h, d) => { const m = new Mover('tw:shut', w, h, d, 11); m.pos.set(x, y, z).add(T.o); m.glass = true; G.ph.movers.push(m); return m; };
  return T.war = { mode: G.done.has('towed') ? 'arena' : 'chase', clamps: CLAMPS.map(p => ({ p, k: 0, off: false })), cars: [], hook: null, beam: null, s: 0, v: 0, t: 0, miss: 0, shut: [wall(7.8, 15, 16.6, 12.5, 13.4, 6), wall(0, 13.4, 12.6, 5.6, 5.4, 1.4)] };
}
export function clear(G, T) {
  G.grabs = false; const W = T.war; if (!W) return; for (const m of [...W.shut, ...W.cars.map(c => c.m)]) { const i = G.ph.movers.indexOf(m); if (i >= 0) G.ph.movers.splice(i, 1); } if (T.kept) { const [l, C] = T.kept; l.C.push(...C); for (const c of C) if (c.m) c.m.on = true; T.kept = null; } G.arena = T.arena0; if (T.goal0) G.city.goals.tower.copy(T.goal0); const B = G.city.board; if (B) B.shut = false; T.war = null;
}
// everything of the fight that is not the truck himself: where one may go, the wrench that pulls, cars that lie about
export function fight(G, T, dt, I) {
  const f = G.foes.find(f => f.t === 'tow'), z = G.zones.tower; if (!f || G.fight !== z) return; const W = war(G, T), H = G.hero, B = G.city.board; T.arena0 ??= G.arena; W.t += dt; W.f = f; const g = G.city.goals?.tower; if (g) { T.goal0 ??= g.clone(); if (W.mode === 'chase') g.copy(f.pos).setY(f.pos.y + 2.4); }   // in the chase the sign that shows the way shows him
  G.arena = W.mode === 'chase' ? [T.o.x, T.o.z, 1e4] : [T.o.x, T.o.z, EDGE];
  z.ride = W.mode !== 'arena'; G.grabs = W.mode === 'chase'; if (B) { B.shut = !z.ride; if (B.shut && B.rider) B.off(true); } W.beam = null;
  if (W.mode === 'chase' && !H.dead && !H.lock && f.st === 'chase') {
    let best = null, bd = PULL.near; for (const c of W.clamps) { if (c.off) continue; own(f, ...c.p, a); const d = a.distanceTo(b.copy(H.pos).setY(H.pos.y + .9)); if (d < PULL.hold && H.pull?.id === 'clamp' + W.clamps.indexOf(c)) { best = c; break; } if (d < bd) { bd = d; best = c; } } W.close = best; if (best) G.near = { k: 'part', say: 'Hold to pull', i: 'pull', p: own(f, ...best.p, new V3()), h: 1 }; const n = best && haul(G, dt, I, 'clamp' + W.clamps.indexOf(best), own(f, ...best.p, b), best.k); if (best && I.grip) { best.k = min(1, best.k + n / PULL.time); W.beam = best; if (B?.rider) { own(f, best.p[0] * 2.6, 0, best.p[2], a); /* the light tows him along: his pace becomes the truck's, and left to itself the board looks where the truck goes */ const v = B.vel, k = min(1, dt * 2.5); v.x += (sin(f.yaw) * W.v - v.x) * k; v.z += (cos(f.yaw) * W.v - v.z) * k; if (abs(B.steer) < .3) B.yaw += wrap(f.yaw - B.yaw) * min(1, dt * 2.5); }
      if (best.k >= 1) { best.off = true; const n = W.clamps.filter(c => c.off).length; G.emit('clamp', { p: own(f, ...best.p), n, f }); if (n === 3) { G.done.add('towed'); f.to('skid'); W.mode = 'turn'; W.from = f.pos.clone(); W.yaw0 = f.yaw; } } } for (const c of W.clamps) if (!c.off && c !== W.beam) c.k = max(0, c.k - dt * .12);
  } else W.close = null;
  for (const c of [...W.cars]) roll(G, T, W, c, dt);
}
// a car that has fallen off, or was thrown: it comes down, slides, lies there for a while and is in the way
function roll(G, T, W, c, dt) {
  const H = G.hero; c.t += dt; if (!c.down) { if (c.to) G.warn(c.to, 2.3, clamp(c.t / c.T, 0, 1)); c.v.y -= 20 * dt; c.p.addScaledVector(c.v, dt); c.rx += c.w[0] * dt; c.rz += c.w[1] * dt; const y = ground(T, c.p.x, c.p.z); if (c.p.y <= y) { c.p.y = y; c.down = true; c.at = c.t; G.emit('carland', { p: c.p.clone() }); if (H.pos.distanceTo(c.p) < 2.5) G.hurt(10, c.p, 1.6); c.m.on = true; } }
  else { const k = Math.exp(-2.4 * dt); c.v.x *= k; c.v.z *= k; c.p.x += c.v.x * dt; c.p.z += c.v.z * dt; c.p.y = ground(T, c.p.x, c.p.z); c.rx = ease(c.rx, Math.round(c.rx / (2 * PI)) * 2 * PI, 7, dt); c.rz = ease(c.rz, Math.round(c.rz / (2 * PI)) * 2 * PI, 7, dt); if (hypot(c.v.x, c.v.z) > 4 && hypot(H.pos.x - c.p.x, H.pos.z - c.p.z) < 2.3 && H.pos.y < c.p.y + 1.4) G.hurt(8, c.p, 1.4); }
  c.m.pos.copy(c.p).y += SIZE[c.kind][1]; c.m.yaw = c.yaw; if (c.t > c.life || c.hit) { W.cars.splice(W.cars.indexOf(c), 1); const i = G.ph.movers.indexOf(c.m); if (i >= 0) G.ph.movers.splice(i, 1); G.emit('cargone', { p: c.p.clone(), hit: c.hit }); }
}
function drop(G, W, p, v, o = {}) { const kind = o.kind || KINDS[random() * 4 | 0], S = SIZE[kind], m = new Mover('tw:car', S[0], S[1], S[2], 3); m.on = false; m.glass = true; m.pos.set(p.x, -60, p.z); G.ph.movers.push(m); W.cars.push({ kind, col: kind === 'taxi' ? [1, .8, .22] : PAINT[random() * PAINT.length | 0], p: p.clone(), v, t: 0, yaw: o.yaw ?? random() * 6.28, rx: 0, rz: 0, w: [rnd(-5, 5), rnd(-4, 4)], m, life: o.life ?? 8, to: o.to, T: o.T || 1 }); }
// thrown so that it is there after T seconds
const toss = (p, to, T) => new V3((to.x - p.x) / T, (to.y - p.y) / T + 10 * T, (to.z - p.z) / T);
// the next thing of his plan, after a short way along the ring
const next = f => { f.two = f.st === 'hook' && f.two; f.to('move'); };
export default {
  tow: {
    kind: { hp: 5000, r: 2.9, h: 4.6, mid: 2.1, speed: 12, wash: 1100, xp: 1100, dmg: 15, heavy: 2, solder: 4, boss: 1, aim: [2.4, 2.0] },
    step(dt, d, to, H) {
      const G = this.G, T = G.tower, W = war(G, T), st = this.st, p = this.pos, ph = this.hp > this.max * .66 ? 0 : this.hp > this.max * .33 ? 1 : 2; this.moveV = 0; if (st === 'enter') return;
      const face = (y, r) => { const q = turn(this.yaw, y, dt * r); this.steer = clamp(wrap(y - this.yaw) * 1.4, -.6, .6); this.yaw = q; }, go = v => { W.v = v; p.x += sin(this.yaw) * v * dt; p.z += cos(this.yaw) * v * dt; }, sit = () => { p.y = ease(p.y, ground(T, p.x, p.z), 14, dt); };
      if (st === 'roar') { W.v = ease(W.v, 0, 6, dt); sit(); if (this.s > 1.9) W.mode === 'chase' ? this.to('chase') : next(this); return; }
      // ---- round the block, the cable behind him. He is never so far off that one cannot catch up, and never lets himself be passed for long
      if (st === 'chase') {
        const L = T.path; if (!W.on) { W.on = true; let bs = 0, bd = 1e9; for (let s = 0; s < L.len; s += 2) { const o = L.at(s), q = hypot(o.x - p.x, o.z - p.z); if (q < bd) { bd = q; bs = s; } } W.s = bs; W.v = 0; W.next = 2.6; W.odd = 0; W.off = { x: p.x, z: p.z, k: 1 }; }
        const n = W.clamps.filter(c => c.off).length, want = d > 60 ? 4.5 : d > 34 ? 10 : d > 18 ? 13 : d > 9 ? 15 + n * .8 : 16.5 + n * .8; /* slower than the board without its boost (K.cruise), also in the bends */ W.v = ease(W.v, want * (W.beam ? .86 : 1), 1.5, dt); W.s += W.v * dt; const o = L.at(W.s, sin(W.t * .5) * 1.0, {}), q = W.off; q.k = max(0, q.k - dt * .5); const k = q.k * q.k * (3 - 2 * q.k); this.steer = clamp(wrap(o.yaw - this.yaw) * 3, -.6, .6); this.yaw = k ? turn(this.yaw, o.yaw, dt * 3) : turn(this.yaw, o.yaw, dt * 9); p.x = o.x + (q.x - o.x) * k; p.z = o.z + (q.z - o.z) * k; sit(); bump(G, this, H, W.v);
        if ((W.next -= dt) < 0 && !W.lash) { W.odd = 1 - W.odd; W.next = 3.4 - n * .5; if (W.odd || d > 22) { own(this, rnd(-.6, .6), 1.6, -5.4, a); drop(G, W, a.clone(), new V3(sin(this.yaw) * W.v * .35, 3.5, cos(this.yaw) * W.v * .35), { yaw: this.yaw + rnd(-.8, .8), life: 6 }); G.emit('cardrop', { p: a.clone() }); } else { const t = .95; W.lash = { t: 0, T: t, to: new V3(H.pos.x + H.vel.x * t * .8, H.pos.y, H.pos.z + H.vel.z * t * .8) }; G.emit('crane', { f: this }); } }
        const l = W.lash; if (l) { l.t += dt; l.to.y = ground(T, l.to.x, l.to.z); if (l.t < l.T) G.warn(l.to, 2.4, l.t / l.T); else if (!l.did) { l.did = 1; G.emit('hookland', { p: l.to.clone() }); if (H.pos.distanceTo(l.to) < 2.5) G.hurt(9, l.to, 1.4); } if (l.t > l.T + .5) W.lash = null; } return;
      }
      // ---- the cable is off: he spins round and jumps the kerb onto the square
      if (st === 'skid') {
        if (!this.did) { this.did = 1; W.lash = null; W.from = p.clone(); W.yaw0 = this.yaw; const w = atan2(p.x - T.o.x, p.z - T.o.z); W.to = new V3(T.o.x + sin(w) * RING, 0, T.o.z + cos(w) * RING); W.in = w + PI; }
        const k = clamp(this.s / 1.9, 0, 1), e = k * k * (3 - 2 * k); p.x = W.from.x + (W.to.x - W.from.x) * e; p.z = W.from.z + (W.to.z - W.from.z) * e; this.yaw = W.yaw0 + wrap(W.in - W.yaw0) * min(1, e * 1.3) + sin(k * PI) * .5; W.v = 14 * sin(k * PI); sit(); if (this.s > 2.1) { W.mode = 'arena'; this.pull = null; this.to('roar'); G.emit('roar', { f: this, ph: 3 }); G.emit('arena', { f: this }); } return;
      }
      W.mode = 'arena'; if (ph !== this.phase) { const was = this.phase; this.phase = ph; if (was !== undefined && ph > was) { this.plan = null; W.hook = null; this.to('roar'); G.emit('roar', { f: this, ph }); (ph === 1 ? ['packer', 'packer', 'packer'] : ['mover', 'packer', 'packer', 'drone']).forEach((t, i) => { const w = atan2(p.x - T.o.x, p.z - T.o.z) + PI / 2 + i * .5; G.spawnAt(t, T.o.x + sin(w) * 24, T.o.y, T.o.z + cos(w) * 24); }); return; } }
      const w = atan2(p.x - T.o.x, p.z - T.o.z), h = atan2(H.pos.x - T.o.x, H.pos.z - T.o.z);
      // ---- along the ring to a place from where he sees Hob, but not close
      if (st === 'move') { if (!this.did) { this.did = 1; const s = sign(wrap(w - h)) || 1; this.aimW = h + s * rnd(.5, .95); this.way = sign(wrap(this.aimW - w)) || 1; } const off = wrap(this.aimW - w), r = hypot(p.x - T.o.x, p.z - T.o.z); if (abs(off) > .09 && this.s < 3.2) { const s = sign(off); face(w + s * (PI / 2 + clamp((r - RING) * .12, -.6, .6)), 2.6); go(ease(W.v, (12 + ph * 2) * (abs(wrap(w + s * PI / 2 - this.yaw)) > 1.2 ? .35 : 1), 3, dt)); } else { go(ease(W.v, 0, 6, dt)); if (W.v < 1.2 || this.s > 4) { this.plan?.length || (this.plan = (G.plan || [['hook', 'cars', 'hook', 'drive']])[ph].slice()); this.to(this.plan.shift()); } } sit(); bump(G, this, H, W.v); return; }
      sit(); if (st !== 'drive') W.v = ease(W.v, 0, 7, dt);
      // ---- the hook: a line on the ground, then it flies. It comes back with whoever it has caught, or it sticks
      if (st === 'hook') {
        if (!this.did) { this.did = 1; W.hook = { st: 'aim', p: own(this, 0, 4, 2), dir: to, l: 0 }; G.emit('crane', { f: this }); } const q = W.hook; if (!q) return this.to('move'); bump(G, this, H, 0); const T1 = HOOK.aim - ph * .13;
        if (q.st === 'aim') { if (this.s < T1 - .25) q.dir = turn(q.dir, atan2(H.pos.x + H.vel.x * .25 - p.x, H.pos.z + H.vel.z * .25 - p.z), dt * 7); q.k = min(1, this.s / T1); this.crane = q.dir; if (this.s >= T1) { q.st = 'fly'; q.l = 3; G.emit('throw', { p: own(this, 0, 3.6, 0) }); } }
        else if (q.st === 'fly') { const l0 = q.l; q.l += HOOK.v * dt; const x = sin(q.dir), z = cos(q.dir), y = T.o.y + 1.1, hit = G.ph.ray(a.set(p.x + x * l0, y, p.z + z * l0), b.set(x, 0, z), q.l - l0 + .4, true); q.p.set(p.x + x * q.l, y, p.z + z * q.l); if (!q.got && !H.dead && hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < HOOK.r + .3 && H.pos.y < T.o.y + 1.7 && G.hurt(14, a.set(p.x, y, p.z), 1)) q.got = true;
          if (hit) { q.p.copy(hit.p); W.miss = 0; q.st = 'stuck'; this.to('hot'); G.emit('hot', { f: this }); G.emit('stuck', { p: q.p.clone() }); return; } if (q.l > HOOK.far || hypot(q.p.x - T.o.x, q.p.z - T.o.z) > EDGE + 1) { if (++W.miss >= 3) { W.miss = 0; q.p.y = T.o.y; q.st = 'stuck'; this.to('hot'); G.emit('hot', { f: this }); G.emit('stuck', { p: q.p.clone() }); return; } q.st = 'back'; } if (q.got) q.st = 'back'; }
        else { q.l -= 26 * dt; const x = sin(q.dir), z = cos(q.dir); q.p.set(p.x + x * q.l, T.o.y + 1.1, p.z + z * q.l); if (q.got && q.l > 7 && !H.dead && H.st !== 'rail') shove(G, H, (q.p.x - H.pos.x) * min(1, dt * 7), (q.p.z - H.pos.z) * min(1, dt * 7)); if (q.l < 4) { W.hook = null; const again = ph && !this.two && random() < .6; this.two = again; again ? this.to('hook') : next(this); } } return;
      }
      // ---- a row of cars across his way
      if (st === 'cars') { bump(G, this, H, 0); const n = 4 + ph; if (!this.did) { this.did = 1; this.n = 0; const x = H.pos.x + H.vel.x * .5, z = H.pos.z + H.vel.z * .5; this.row = [x, z, random() < .5 ? to + PI / 2 : to]; G.emit('crane', { f: this }); } this.crane = to; if (this.n < n && this.s > .7 + this.n * .2) { const i = this.n++ - (n - 1) / 2, [x, z, y] = this.row, q = new V3(x + sin(y) * i * 4.4, T.o.y, z + cos(y) * i * 4.4), r = hypot(q.x - T.o.x, q.z - T.o.z); if (r > 16 && r < EDGE - 1.5) { own(this, 0, 5, -2, a); drop(G, W, a, toss(a, q, 1.15), { to: q, T: 1.15, life: 7.5, yaw: y + PI / 2 }); G.emit('cardrop', { p: a.clone() }); } } if (this.s > 1.4 + n * .2) next(this); return; }
      // ---- straight through: he turns, the wheels scream, and off he goes
      if (st === 'drive') {
        bump(G, this, H, W.v); if (!this.did) { this.did = 1; W.v = 0; G.emit('rev', { f: this }); } const T1 = 1.15 - ph * .12; if (this.did === 1) { if (this.s < T1 - .2) face(atan2(H.pos.x + H.vel.x * .3 - p.x, H.pos.z + H.vel.z * .3 - p.z), 3.4); for (let i = 1; i <= 5; i++) { const q = (this.path_ ??= [])[i] ??= new V3(); own(this, 0, 0, 2 + i * 5, q); q.y = T.o.y; if (hypot(q.x - T.o.x, q.z - T.o.z) < EDGE) G.warn(q, 1.7, min(1, this.s / T1)); } if (this.s > T1) { this.did = 2; this.run = 0; G.emit('dash', { f: this }); } return; }
        if (this.did === 2) { const v = ease(W.v, 27 + ph * 2, 5, dt); go(v); this.run += v * dt; for (const c of W.cars) if (c.down && hypot(c.p.x - p.x, c.p.z - p.z) < 4) c.hit = true; const x = p.x - T.o.x, z = p.z - T.o.z, r = hypot(x, z), out = (x * sin(this.yaw) + z * cos(this.yaw)) > 0; if (r < 20.5 && !out) { this.did = 3; this.s = 0; W.v = -5; G.emit('crash', { f: this, p: own(this, 0, 1, 4.6) }); } else if (r > 33 && out || this.run > 60) { this.did = 4; this.s = 0; } return; }
        go(ease(W.v, 0, this.did === 3 ? 4 : 6, dt)); if (this.did === 4 && hypot(p.x - T.o.x, p.z - T.o.z) > 34.5) { p.x -= sin(this.yaw) * W.v * dt; p.z -= cos(this.yaw) * W.v * dt; } if (this.s > (this.did === 3 ? 1.5 : .7)) { if (ph === 2 && !this.two) { this.two = true; this.to('drive'); } else { this.two = false; next(this); } } return;
      }
      if (st === 'hot') { bump(G, this, H, 0); const q = W.hook; if (q) this.crane = atan2(q.p.x - p.x, q.p.z - p.z); if (this.s > HOOK.stuck - ph * .4) { W.hook = null; G.emit('cool', { f: this }); next(this); } return; }
      next(this);
    },
    draw(dt, t, f, b_, fx, G, LX, LZ, TW) { (this.boss ??= new Truck(this)).step(dt, t, fx, G, LX, LZ, TW); },
  },
};
// pushed along, but never into a wall. true if there was room
function shove(G, H, x, z) { const l = hypot(x, z); if (l < 1e-5) return true; const r = G.ph.ray(a.copy(H.pos).setY(H.pos.y + .8), b.set(x / l, 0, z / l), l + .42, true), k = r ? max(0, min(l, r.d - .42)) : l; H.pos.x += x / l * k; H.pos.z += z / l * k; return k > l - .02; }
// he is nine metres long: whoever stands in his way is pushed aside, and hurt when he is fast. On the board one bounces off
function bump(G, f, H, v) {
  if (H.dead || H.lock || H.pos.y > f.pos.y + 3.4) return; const dx = H.pos.x - f.pos.x, dz = H.pos.z - f.pos.z, c = cos(f.yaw), s = sin(f.yaw), x = dx * c - dz * s, z = dx * s + dz * c, w = HALF[0] + .45, l = HALF[1] + .45; if (abs(x) > w || abs(z) > l) return; const side = w - abs(x) < l - abs(z), ox = side ? sign(x || 1) * (w - abs(x)) : 0, oz = side ? 0 : sign(z || 1) * (l - abs(z)), mx = ox * c + oz * s, mz = -ox * s + oz * c, B = G.city.board; if (B?.rider === H) { B.pos.x += mx; B.pos.z += mz; if (side) { B.vel.x += sign(x) * c * 3; B.vel.z -= sign(x) * s * 3; } } else if (!shove(G, H, mx, mz) && side) { const k = -sign(x || 1) * (w + abs(x)); shove(G, H, k * c, -k * s); }   // no room on that side: out on the other
  if (v > 8 && !(B?.rider === H && side)) G.hurt(f.st === 'drive' ? 16 : 8, f.pos, 2);
}
