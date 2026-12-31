// Hob's own house at the edge of the ship. A grab on a chain takes its roof off in the middle of the fight and beats about with it. Whoever is under it is flat, robots too; only where Dennis once fell through it there is still a hole.
// When the fight is won the roof is put back, a little crooked, and the teapot can be taken from the armchair. It stood on the roof until the roof went up: then it slid into the hole and fell through. Somebody's door stands in the lane: whoever rings there gets help, once. What stands there: bake/ship_parts/house.py
import { FLOORMARKS } from '../../floormarks.js'; import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { DO } from '../home/calls.js'; import { KIND } from '../home/neighbors.js'; import { models } from '../../gfx/model.js'; import { duo } from '../../film.js'; import { TALK } from '../ship_story.js'; import { POT as SIZE } from './cast.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, sign, random, PI } = Math, clamp = (x, a, b) => min(b, max(a, x)), ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, wrap = d => atan2(sin(d), cos(d)), a = new V3(), b = new V3();
// seconds of each thing the roof does; high: how far over the ground it hangs, most: its speed there; X, Z: how far its middle may go
export const LID = { come: 2.4, grip: .5, shake: 1.5, lift: 2.6, seek: 2.4, aim: 1.7, fall: .5, lie: 1.5, up: 1.2, hover: 3.4, over: 2.6, down: 2.8, high: 9.5, most: 9, X: [46, 60], Z: [-59.6, -48], dmg: 12 };
// the roof seen from its middle: half as wide and deep, how thick; the hole: its middle and half its size. reach: from the grab to the underside. rest: where the grab hangs
export const ROOF = { w: 7.75, d: 4.2, h: 1.42, hole: [-1.2, -.6], half: [.9, .85], reach: 6.4, rest: [53, 71, -55], crook: .035 };
// the teapot: on the roof, seen from the lid's middle; where it goes over the edge of the hole; where it hits the rug; and the armchair it bounces into. slide: seconds into the lift, drop and hop: how long it falls and bounces
export const TEA = { roof: [.75, 1.42, .1], edge: [-.75, 1.42, -.45], rug: [48.95, 44.08, -69.75], chair: [50.52, 44.49, -71.6], yaw: -.35, slide: 1.25, drop: .95, hop: .55 };
const mix = (o, p, q, k) => o.set(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k);
// where the neighbors come out, and where each one stands to help
const DOOR = [71.2, -52], STEP = [68.7, -52], SPOTS = [['oakley', 64, -53.4], ['baker', 65, -58.6], ['finch', 65.4, -47.6]];
const state = G => G.house9 ??= { lid: null, bell: null, pot: null, go: false, t: 0, nb: { st: 'wait', t: 0, door: 0, L: [] } };
const once = (G, id) => { if (G.said.has(id)) return; G.said.add(id); G.emit('talk9', { id }); };

export class Lid {
  constructor(G, e) {
    this.G = G; this.home = new V3(...e.p); this.p = this.home.clone(); this.y0 = this.home.y - 3.4; this.zone = e.zone; this.hole = [0, 0, 1.7]; G.hero.holes = [this.hole];
    // a box this small, so that nobody who stands under it counts as stuck in it
    const m = this.m = new Mover('lid', .1, .1, .1, 3, e.shape); m.r = 10; G.ph.movers.push(m); this.g = new V3(...ROOF.rest); this.to_ = new V3(); this.from = new V3(); this.reset(G.done.has('z:' + e.zone));
  }
  reset(won) { this.p.copy(this.home); this.g.set(...ROOF.rest); this.grip = 0; this.falls = 0; this.mark = null; this.tea = { st: won ? 'chair' : 'roof', t: 0, at: new V3(), from: [0, 0, 0] }; this.yaw = won ? ROOF.crook : 0; this.to('home'); this.set(0); }
  to(st) { this.st = st; this.t = 0; this.from.copy(this.p); }
  set(dt) {
    const { m, p } = this; if (dt > 0) m.vel.copy(p).sub(m.pos).divideScalar(dt); else m.vel.set(0, 0, 0); m.pos.copy(p); m.yaw = this.yaw; const H = this.G.hero; this.rider = H.st === 'ground' && H.gnd?.mover === m;
    m.on = !(this.st === 'fall' || this.st === 'down') || this.rider; this.hole[0] = p.x + ROOF.hole[0]; this.hole[1] = p.z + ROOF.hole[1];
  }
  over(q, m = 0) { return abs(q.x - this.p.x) < ROOF.w + m && abs(q.z - this.p.z) < ROOF.d + m; }
  inHole(q, m = .35) { return abs(q.x - this.p.x - ROOF.hole[0]) < ROOF.half[0] + m && abs(q.z - this.p.z - ROOF.hole[1]) < ROOF.half[1] + m; }
  // the teapot rides on the roof, slides into the hole while that goes up, falls through on to the rug and bounces into the armchair. at: seen from the lid while it is on it, after that in the world
  pot(dt) {
    const e = this.tea, G = this.G; if (e.st === 'chair') return; e.t += dt;
    if (e.st === 'roof') { mix(e.at, TEA.roof, TEA.roof, 0); if (this.st === 'shake') e.at.y += .07 * abs(sin(this.t * 19)); if (this.st === 'lift') { e.st = 'slide'; e.t = 0; } }
    else if (e.st === 'slide') { const k = min(1, e.t / TEA.slide); mix(e.at, TEA.roof, TEA.edge, k * k); if (k >= 1) { e.st = 'drop'; e.t = 0; e.at.add(this.p); e.from = e.at.toArray(); G.emit('teadrop', { p: e.at.clone() }); } }
    else if (e.st === 'drop') { const k = min(1, e.t / TEA.drop); mix(e.at, e.from, TEA.rug, k); e.at.y = e.from[1] + (TEA.rug[1] - e.from[1]) * k * k; if (k >= 1) { e.st = 'hop'; e.t = 0; G.emit('tealand', { p: e.at.clone() }); } }
    else { const k = min(1, e.t / TEA.hop); mix(e.at, TEA.rug, TEA.chair, k).y += 3.2 * k * (1 - k); if (k >= 1) { e.st = 'chair'; once(G, 'k9_fell'); } }
  }
  // out to the nearest side
  out(q, r) { const x = q.x - this.p.x, z = q.z - this.p.z, X = ROOF.w + r - abs(x), Z = ROOF.d + r - abs(z); if (X < Z) q.x += (sign(x) || 1) * X; else q.z += (sign(z) || 1) * Z; }
  // the hole comes down three to five metres from him, so that he can see it and get there
  pick() { const H = this.G.hero.pos, w = this.w ??= random() * 2 * PI, r = 3.2 + 1.4 * sin(w * 3) ** 2; this.to_.set(clamp(H.x + sin(w) * r - ROOF.hole[0], ...LID.X), this.y0 + LID.high, clamp(H.z + cos(w) * r - ROOF.hole[1], ...LID.Z)); }
  land(won) {
    const G = this.G, H = G.hero, y0 = this.y0; this.falls++; G.emit('lidland', { p: this.p.clone() });
    if (!H.dead && !this.rider && this.over(H.pos, .3)) {
      if (this.inHole(H.pos) && H.pos.y < y0 + 2.4) { const [x, z] = this.hole, r = .42; H.pos.x = clamp(H.pos.x, x - ROOF.half[0] + r, x + ROOF.half[0] - r); H.pos.z = clamp(H.pos.z, z - ROOF.half[1] + r, z + ROOF.half[1] - r); G.emit('lidmiss', { p: H.pos.clone() }); once(G, 'k9_missed'); }
      else if (H.pos.y > y0 + 1.1) H.pos.y = max(H.pos.y, y0 + ROOF.h + .02); else { if (!won) { G.hurt(LID.dmg, this.p, 1.2); G.emit('lidhit', {}); once(G, 'k9_hole'); } this.out(H.pos, .5); }
    }
    for (const f of [...G.foes]) { if (f.dead || f.pos.y > y0 + 2.2 || !this.over(f.pos, .1) || this.inHole(f.pos, .1)) continue; if (f.t === 'packer') { f.die({ flat: true }); continue; } f.hit(f.k.heavy ? 160 : 260, this.p, {}); if (!f.dead) this.out(f.pos, f.k.r + .15); }
    for (const x of [-5.8, -2, 2, 5.8]) for (const z of [-2.1, 2.1]) G.smash(a.set(this.p.x + x, y0 + .5, this.p.z + z), 2.2);
  }
  step(dt) {
    const G = this.G, H = G.hero, z = G.zones[this.zone], p = this.p, st = this.st, fin = !!z.fin, T = LID; this.t += dt; const k = min(1, this.t / (T[st] || 1));
    // he fell and starts again: so does it
    if (z.wave < 0 && !fin && st !== 'home') this.reset(false);
    else if (st === 'home') { if (z.on && z.wave > 0 && !fin) { this.to('come'); this.g0 = this.g.clone(); G.emit('lidcome', {}); } else this.away(dt); }
    else if (st === 'come') { this.g.lerpVectors(this.g0, a.copy(this.home).setY(this.home.y + ROOF.reach), ease(k)); if (k >= 1) { this.to('grip'); G.emit('lidgrip', { p: this.g.clone() }); } }
    else if (st === 'grip') { this.grip = ease(k); if (k >= 1) { this.to('shake'); G.emit('lidshake', { p: p.clone() }); once(G, 'k9_roof'); } }
    else if (st === 'shake') { p.y = this.home.y + .05 + .05 * sin(this.t * 31); if (k >= 1) { this.to('lift'); G.emit('lidoff', { p: p.clone() }); } }
    else if (st === 'lift') { p.y = this.from.y + (this.y0 + T.high - this.from.y) * ease(k); if (k >= 1) this.to(fin ? 'over' : 'seek'); }
    else if (fin && ['seek', 'aim', 'hover'].includes(st)) { this.mark = null; this.to('over'); }
    else if (st === 'seek') { if (this.t < T.seek * .75 || this.t === dt) this.pick(); a.copy(this.to_).sub(p); const l = a.length(), v = min(T.most, l * 3.4); if (l > .01) p.addScaledVector(a, min(1, v * dt / l)); if (k >= 1 && l < .3) { this.w = null; p.copy(this.to_); this.to('aim'); G.emit('lidaim', { p: p.clone() }); } }
    else if (st === 'aim') { this.mark = { k }; p.y = this.from.y + .9 * ease(k * 1.4); if (k >= 1) this.to('fall'); }
    else if (st === 'fall') { this.mark = { k: 1 }; p.y = this.from.y + (this.y0 - this.from.y) * k * k; if (k >= 1) { p.y = this.y0; this.mark = null; this.land(fin); this.to('lie'); } }
    else if (st === 'lie') { if (k >= 1) { this.to('up'); G.emit('lidup', { p: p.clone() }); } }
    else if (st === 'up') { p.y = this.from.y + (this.y0 + T.high - this.from.y) * ease(k); if (k >= 1) this.to(fin ? 'over' : 'hover'); }
    else if (st === 'hover') { const n = state(G).nb.st; if (n === 'come' || n === 'help') this.t = min(this.t, T.hover * .6); if (k >= 1) this.to('seek'); }
    else if (st === 'over') { p.lerpVectors(this.from, a.copy(this.home).setY(this.y0 + T.high), ease(k)); if (k >= 1) this.to('down'); }
    else if (st === 'down') {
      p.y = this.from.y + (this.home.y - this.from.y) * ease(k); this.yaw = ROOF.crook * ease(k); if (k >= 1) {
        p.copy(this.home); if (!this.rider && this.over(H.pos, .3) && H.pos.y > p.y - .9 && H.pos.y < p.y + 2) { H.pos.y = p.y + ROOF.h + .05; H.vel.y = 0; }
        this.grip = 0; this.g0 = null; this.to('home'); G.emit('lidback', { p: p.clone() }); once(G, 'k9_back'); }
    }
    if (this.st !== 'home' && this.st !== 'come') this.g.copy(p).y += ROOF.reach; this.set(dt); this.pot(dt);
  }
  // the grab, when it carries nothing, goes back up over the lane
  away(dt) { this.grip = max(0, this.grip - dt * 2); b.set(...ROOF.rest).sub(this.g); const l = b.length(); if (l > .01) this.g.addScaledVector(b, min(1, min(7, l * 1.2) * dt / l)); }
}

// ---- the neighbors. Each comes out of the door, goes to a place, does twice what they can do (home/calls.js), and goes back
const PATH = (x, z) => [DOOR, STEP, [x, z]];
function along(P, s, n, y) { for (let i = 1; i < P.length; i++) { const [x0, z0] = P[i - 1], [x1, z1] = P[i], l = hypot(x1 - x0, z1 - z0); if (s <= l || i === P.length - 1) { const k = min(1, s / l); n.away.p.set(x0 + (x1 - x0) * k, y, z0 + (z1 - z0) * k); n.away.yaw += wrap(atan2(x1 - x0, z1 - z0) - n.away.yaw) * .2; return s >= l && i === P.length - 1; } s -= l; } }
const aim = n => { const q = n.L[0]?.pos, w = q ? wrap(atan2(q.x - n.p.x, q.z - n.p.z) - n.yaw) : 0; n.face = n.yaw + clamp(w, -1.2, 1.2); n.mouth.set(n.p.x + sin(n.face) * 1.2, n.p.y + 1, n.p.z + cos(n.face) * 1.2); };
function ring(G, S) { const N = S.nb, y = S.bell.y; N.st = 'come'; N.t = 0; N.L = SPOTS.map(([who, x, z], i) => { const yaw = atan2(53 - x, -56 - z); return { id: who + '9', who, p: new V3(x, y, z), yaw, face: yaw, r: 34, st: 'wait', t: 0, L: [], mouth: new V3(), lamp: new V3(x, y + 2.3, z), P: PATH(x, z), s: -.8 - i * 1.5, n: 0, go: 'in', away: { p: new V3(DOOR[0], y, DOOR[1]), yaw: -PI / 2 } }; }); G.emit('ring9', { p: S.bell }); once(G, 'b9_oakley'); }
function neighbors(G, S, dt) {
  const N = S.nb, z = G.zones.shop; if (N.st === 'wait' || N.st === 'done') { N.door = max(0, N.door - dt * 2); if (N.st === 'done' && z.wave < 0 && !z.fin) N.st = 'wait'; return; }
  if (z.wave < 0 && !z.fin) { N.st = 'wait'; N.L = []; return; } N.t += dt; N.door = min(1, N.door + dt * 3); let busy = 0;
  for (const n of N.L) {
    n.t += dt; if (n.go === 'gone') continue; busy++;
    if (n.go === 'in') { n.s += dt * 3.6; if (n.s > 0 && along(n.P, n.s, n, n.p.y)) { n.away = null; n.go = 'at'; n.st = 'wait'; n.t = 0; } }
    else if (n.go === 'back') { n.s += dt * 3.6; if (along(n.R, n.s, n, n.p.y)) n.go = 'gone'; }
    else if (n.st === 'do') { DO[n.who].step(G, n, dt); if (n.t > DO[n.who].T) { n.st = 'rest'; n.t = 0; n.L = []; n.n++; } }
    else if (n.t > (n.st === 'wait' ? .5 : 2.2)) {
      if (z.fin || n.n >= 2 || N.t > 22) { n.go = 'back'; n.s = 0; n.R = [...n.P].reverse(); n.away = { p: n.p.clone(), yaw: n.yaw }; once(G, 'b9_bye'); }
      else { n.L = DO[n.who].pick(G, n); if (n.L.length) { aim(n); n.hit = 0; n.st = 'do'; n.t = 0; if (n.who === 'baker') once(G, 'b9_baker'); } else { n.st = 'rest'; n.t = 1.2; n.n += .5; } }
    }
  }
  N.st = N.L.some(n => n.go === 'at') ? 'help' : N.L.some(n => n.go === 'in') ? 'come' : 'leave'; if (!busy) { N.st = 'done'; N.L = []; G.emit('shut9', { p: S.bell }); }
}

export default {
  id: 'house',
  place: { also: 'home_models.bin', shopdoor: [50.6, 44, -65.12, 0, 1.42], rooms: [[46.4, 54.1, -72.8, -68.5, 43.8, 47.3, [50.35, 46.1, -70.75]], [50, 52.8, -68.6, -65, 43.8, 46.8, [51.4, 46.2, -66.6]], [43.7, 49.1, -67.7, -65, 43.8, 47.4, [46.4, 46.3, -66.2]]] },
  ent(G, e) { const S = state(G); if (e.k === 'lid') S.lid = new Lid(G, e); else if (e.k === 'ring9') S.bell = new V3(...e.p); else if (e.k === 'pot9') { S.pot = new V3(...e.p); S.at = new V3(...e.at); } else return false; return true; },
  // they are heard searching before they see him
  held: (G, z) => z.id === 'shop' ? !state(G).go : !!z.boss && G.done.has('round9') && !G.done.has('teapot'),
  // the roof has to come down once before the last of them come, and twice before it is over
  wait: (G, z) => z.id === 'shop' && z.wave > 0 && !!state(G).lid && state(G).lid.falls < z.wave,
  before(G, dt, I) {
    const S = state(G), H = G.hero, z = G.zones.shop, L = S.lid; if (!L || !z) return; const here = H.pos.x > 35 && H.pos.x < 70 && H.pos.z > -75 && H.pos.z < -41.5 && H.pos.y > 42.5 && H.pos.y < 56;
    if (!z.fin) { if (H.rail && H.pos.z < -8 && H.pos.x > 58 && H.pos.y > 44) once(G, 'k9_house'); if (here && H.st !== 'rail') { S.t += dt; if (S.t > .3) { once(G, 'k9_house'); } if (S.t > .5) { once(G, 'o9_sock'); once(G, 'o9_rug'); } if (S.t > 7 || H.pos.z < -53 || G.foes.some(f => f.zone?.id === 'search' && f.st !== 'sleep' && f.st !== 'work')) S.go = true; } }
    // those who were searching drop everything and join in
    if (z.on && !z.fin && z.wave === 0) for (const f of G.foes) if (f.zone?.id === 'search' && !f.dead) { f.zone = z; z.left++; f.wake(); } if (z.fin) G.done.add('z:search');
    // a wave that had to wait for the roof
    if (z.on && !z.fin && z.wave > 0 && !(z.left > 0) && L.falls >= z.wave) { S.next = (S.next || 0) + dt; if (S.next > 1.2) { S.next = 0; G.nextWave(z); } } else S.next = 0;
    L.step(dt); neighbors(G, S, dt);
    if (!H.dead && !H.lock && !G.near) {
      if (S.nb.st === 'wait' && z.on && !z.fin && S.bell && hypot(H.pos.x - S.bell.x, H.pos.z - S.bell.z) < 2.4 && abs(H.pos.y - S.bell.y) < 1.5) { G.near = { k: 'part', say: 'Ring', i: 'bell', p: S.bell, h: .6 }; if (I.act) { I.act = false; ring(G, S); } }
      if (z.fin && L.st === 'home' && !G.done.has('teapot') && S.pot && hypot(H.pos.x - S.pot.x, H.pos.z - S.pot.z) < 2.1 && abs(H.pos.y - S.at.y) < 1) { G.near = { k: 'part', say: 'Take', i: 'hand', p: S.pot, h: .8 }; if (I.act) { I.act = false; G.done.add('teapot'); G.emit('teapot', { p: S.pot.clone() }); } }
    }
    // the way out opens only for somebody who has got what he came for
    const v = G.valves.find(v => v.id === 'out'); if (v && v.k < 1) { if (!G.done.has('teapot')) v.st = 'under'; else if (v.st === 'under') { v.st = 'wait'; v.t = 0; } }
    // whoever has flown round it finds the gate open from the other side, and still has to fetch the teapot
    if (H.pos.x < 35.6 && H.pos.x > 29 && abs(H.pos.z + 56) < 4 && abs(H.pos.y - 43.5) < 2.5 && !G.doors.out?.open && !G.done.has('d:out')) { G.done.add('round9'); if (v) { v.k = 1; v.st = 'done'; v.up = 0; } G.open('out'); }
  },
  make(X) {
    const M = new THREE.Matrix4(), N = new THREE.Matrix4(), R = new THREE.Matrix4(), E = new THREE.Euler(), P0 = new V3(50, 47.4, -69), G0 = new V3(...ROOF.rest), POT = new V3(...TEA.chair), ARMS = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => new V3(-z * .5, 0, x).normalize()); let sx = 0, sz = 0, L = [], S9 = null, gone = false; let tea = null; const LM = new THREE.Matrix4(), dust9 = p => X.fx.puff(p.clone(), 6, '#cbbfa8', .5, 3, .5);
    const near = p => max(0, 1 - p.distanceTo(X.G.hero.pos) / 30), dust = (p, n = 26) => { for (const [x, z] of [[-6, -3], [6, -3], [-6, 3], [6, 3], [0, 3.6], [0, -3.6]]) X.fx.puff(a.set(p.x + x, p.y + .2, p.z + z).clone(), n / 6 | 0, '#cbbfa8', .8, 5, .8); };
    // the frame on the ground under it: what it will hit, and the one place in it where nothing comes down
    const LINE = (P, w, c, k) => X.fx.rib.strip(P, w, c, k, X.R.cam.position), box_ = (x, y, z, w, d) => { const P = []; for (const [i, j, k, l] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) for (let u = 0; u < 8; u++) P.push(new V3(x + w * (i + (k - i) * u / 8), y, z + d * (j + (l - j) * u / 8))); P.push(P[0].clone(), P[1].clone()); return P; };
    const mark = (l, T) => { const { x, z } = l.p, y = l.y0 + .1, k = l.mark.k, f = .5 + .3 * sin(T * 14); if (!FLOORMARKS.on) { /* only its shadow, and the light that falls through the hole in the roof */ const hx = x + ROOF.hole[0], hz = z + ROOF.hole[1], s = .8 * k * k, up = new V3(x, 1e5, z), row = (x0, x1, z0, z1) => { if (x1 > x0 && z1 > z0) X.fx.ink.strip([x0, (x0 + x1) / 2, x1].map(q => new V3(q, y - .05, (z0 + z1) / 2)), (z1 - z0) / 2 * 1.15, [.012, .012, .016], s, up); }; row(x - 7.6, x + 7.6, z - 4.1, hz - .9); row(x - 7.6, x + 7.6, hz + .9, z + 4.1); row(x - 7.6, hx - .95, hz - .9, hz + .9); row(hx + .95, x + 7.6, hz - .9, hz + .9); X.fx.lamp?.(a.set(hx, y + 1, hz), '#fff0c8', 5, 1.1, .05); return; } LINE(box_(x, y, z, 7.6, 4.1), .10, [3.4, .35, .12], .9); LINE(box_(x, y, z, 7.6 * k, 4.1 * k), .06, [3.4, .35, .12], f); const hx = x + ROOF.hole[0], hz = z + ROOF.hole[1]; LINE(box_(hx, y + .02, hz, .95, .9), .12, [.5, 2.6, 3.2], 1); X.fx.marks.once(new V3(hx, y - .06, hz), 1.1, '#7fe6ff', 2, .5 + .5 * sin(T * 9), .8); X.fx.lamp?.(a.set(hx, y + 1, hz), '#9feaff', 5, 1.1, .05); };
    const clear = () => { for (const o of L) o.dispose(); L = []; }, own = () => X.own;
    const bodies = (S, dt, G) => {
      const N9 = S.nb.L; if (!N9.length) { if (L.length) clear(); return; } if (!models.porch8) return; if (S9 !== N9) { clear(); S9 = N9; }
      // the porch and the lamp of the harbor stay at home
      if (!L.length) L = N9.map(n => { const o = new KIND[n.who](X, n); for (const k of [o.stand, o.lamp]) { k.on = false; o.L.splice(o.L.indexOf(k), 1); k.dispose(); } o.light = () => { }; return o; });
      for (const o of L) { const n = o.n; if (n.go === 'gone') { o.show(false); o.g.on = o.g.B.on = false; continue; } if (!n.away) o.home.copy(n.p); o.step(dt, G); }
    };
    return {
      leave() { clear(); tea?.dispose(); tea = null; }, reset() { clear(); S9 = null; },
      on: {
        talk9({ id }) { X.say(id); }, lidcome() { X.snd('beam', X.G.hero.pos, .8); X.snd('metal', G0); }, lidgrip({ p }) { X.snd('clang', p); X.cam.hit(.25); }, lidshake({ p }) { X.snd('crumple', p); X.cam.hit(.5); dust(p, 18); },
        lidoff({ p }) { X.snd('slam', p); X.snd('crumple', p, .9); X.cam.hit(.6); dust(p, 40); X.fx.scrap(p.clone().setY(p.y + .4), 26, ['#c9a878', '#8a6a4c', '#efdcb2'], true, 7, 1.2); }, lidaim({ p }) { X.snd('beam', p, .6); },
        lidland({ p }) { X.snd('boom', p, .7); X.snd('slam', p); X.cam.hit(.35 + .6 * near(p)); dust(p, 54); X.fx.scrap(p.clone().setY(p.y + .5), 14, ['#efdcb2', '#c9a878', '#c85a3a'], true, 6, 1.1); }, lidmiss() { X.snd('whoosh', X.G.hero.pos); X.hob.clock.set('happy', 2); }, lidhit() { X.hob.clock.set('panic', 2); },
        lidup({ p }) { X.snd('metal', p); }, lidback({ p }) { X.snd('slam', p); X.snd('clack', p); X.cam.hit(.4 * near(p) + .1); dust(p, 30); }, ring9({ p }) { X.snd('ding', p); X.snd('ding', p); X.snd('door', p); }, shut9({ p }) { X.snd('door', p); }, teadrop({ p }) { X.snd('tink', p); X.snd('whoosh', p, .5); }, tealand({ p }) { X.snd('tink', p); X.snd('clack', p, .6); dust9(p); }, teapot() { X.store?.(); X.play('pot'); },
      },
      tick(dt, G) {
        const S = G.house9, l = S?.lid; if (!l) return; const T = G.time, m = own().move; if (!m) return;
        // it swings a little behind the grab
        const v = l.m.vel, to = l.st === 'lie' || l.st === 'home' ? 0 : 1; sx += ((to ? clamp(-v.z * .018, -.13, .13) + sin(T * 1.3) * .012 : 0) - sx) * min(1, dt * 3.2); sz += ((to ? clamp(v.x * .018, -.13, .13) + cos(T * 1.1) * .012 : 0) - sz) * min(1, dt * 3.2); const flat = l.st === 'fall' ? 1 - min(1, l.t / LID.fall) : l.st === 'lie' || l.st === 'home' ? 0 : l.st === 'grip' || l.st === 'come' ? 0 : l.st === 'up' || l.st === 'lift' ? min(1, l.t) : l.st === 'down' ? 1 - ease(l.t / LID.down) : 1, jit = l.st === 'shake' ? sin(T * 37) * .012 : 0;
        const turn = () => R.makeRotationFromEuler(E.set(sx * flat + jit, 0, sz * flat + jit)); a.copy(l.p).y += ROOF.reach; M.makeTranslation(a.x, a.y, a.z).multiply(turn()).multiply(N.makeTranslation(0, -ROOF.reach, 0)).multiply(N.makeRotationY(l.yaw)).multiply(N.makeTranslation(-P0.x, -P0.y, -P0.z)); const HH = X.act.hobhouse; LM.copy(M).multiply(N.makeTranslation(P0.x, P0.y, P0.z)); if (HH) M.premultiply(HH); m('lid', M);
        // a scene may take the whole house away: act.hobhouse is where to. The leaf of its front door is drawn by the game and stays out of sight meanwhile
        if (HH || gone) { gone = !!HH; m('hobhouse', HH || M.identity()); X.place.shopdoor[1] = HH ? -500 : 44; }
        const loose = l.st === 'home' || l.st === 'come' ? .02 : 1; M.makeTranslation(l.g.x, l.g.y, l.g.z).multiply(R.makeRotationFromEuler(E.set(sx * flat * loose, 0, sz * flat * loose))); const at = M.clone(); m('grab', M.multiply(N.makeTranslation(-G0.x, -G0.y, -G0.z)));
        for (let i = 0; i < 4; i++) m('arm' + i, M.copy(at).multiply(N.makeRotationAxis(ARMS[i], (1 - l.grip) * .30)).multiply(N.makeTranslation(-G0.x, -G0.y, -G0.z)));
        if (l.mark) mark(l, T);
        // the leaf of the neighbors' door turns on its hinge
        const d = ease(S.nb.door) * 1.75; m('door9', M.makeTranslation(69.74, 0, -52.71).multiply(N.makeRotationY(d)).multiply(R.makeTranslation(-69.74, 0, 52.71)));
        // the teapot: on the roof, on its way down, in the armchair, in his hands in the scene, and after that at Dennis's side
        const q = X.act.pot9, e = l.tea, in9 = e.st === 'chair', near9 = !!q || !G.done.has('teapot') && X.R.cam.position.distanceTo(POT) < 70; if (near9 && !tea && models.potside) { tea = new X.Body(X.R, 'potside'); tea.b.strap.s.setScalar(1e-4); tea.b.lid.s.setScalar(1e-4); }
        if (tea) { tea.on = near9; if (near9) {
          if (q || in9) tea.root.makeRotationY(q ? q.yaw : TEA.yaw).scale(a.setScalar(SIZE)).setPosition(q ? q.p : POT);
          // it rattles and tips over the edge, turns once in the air and once more on its way into the chair
          else { const k = e.st === 'slide' ? e.t / TEA.slide : 0, r = e.st === 'drop' ? .5 + 5.78 * e.t / TEA.drop : e.st === 'hop' ? 6.28 * ease(e.t / TEA.hop) : .5 * k * k + (l.st === 'shake' ? .12 * sin(T * 31) : 0); tea.root.makeRotationFromEuler(E.set(0, TEA.yaw, r)).scale(a.setScalar(SIZE)).setPosition(e.at); if (e.st === 'roof' || e.st === 'slide') tea.root.premultiply(LM); else if (random() < dt * 40) X.fx.p({ x: e.at.x, y: e.at.y + .1, z: e.at.z, vy: .2, life: .8, s0: .12, s1: 0, c: [1, .85, .5], k: 3, kind: 3 }); }
          tea.flush(); } }
        if (!q && !G.done.has('teapot') && in9 && G.zones.shop?.fin && random() < dt * 6) X.fx.p({ x: POT.x + (random() - .5) * .5, y: POT.y + random() * .4, z: POT.z + .1 + random() * .2, vy: .3, life: .9, s0: .07, s1: 0, c: [1, .85, .5], k: 3, kind: 3 });
        // the lane is wide and dark: a lamp goes along with him, and a second one with whoever is nearest
        const H = G.hero, p = H.pos, lane = p.x > 36 && p.x < 70 && p.z > -74 && p.z < -42 && p.y > 43 && p.y < 60; if (lane && !G.quiet && !H.lock && !H.dead && !X.place.rooms.some(([x0, x1, z0, z1]) => p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1 && p.y < 47)) {
          const c = X.R.cam.position, k = 1.6 / max(1, hypot(c.x - p.x, c.z - p.z)); X.fx.fill(1, a.set(p.x + (c.x - p.x) * k, p.y + 2.7, p.z + (c.z - p.z) * k), '#ffe2b8', 7.5, .85);
          let f = null, d = 18; for (const q of G.foes) if (!q.dead && q.st !== 'sleep') { const l = q.pos.distanceTo(p); if (l < d) { d = l; f = q; } } if (f) { const w = 1.4 / max(1, hypot(c.x - f.pos.x, c.z - f.pos.z)); X.fx.fill(2, a.set(f.pos.x + (c.x - f.pos.x) * w, f.pos.y + 1.8 + (f.k.h || f.k.r * 2), f.pos.z + (c.z - f.pos.z) * w), '#ffd9a0', 7, .5); }
        }
        bodies(S, dt, G);
      },
    };
  },
  films(K) {
    const { act, snd, v, sm, hob } = K, H = () => K.G.hero, WARM = '#ffdca0', put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, SH = v(...TEA.chair), POT_ = { p: v(), yaw: 0 }, room = [{ at: [50.35, 46.2, -70.6], col: WARM, r: 6, k: 1 }], by = (x, y, z) => { const h = H(), s = sin(h.yaw), c = cos(h.yaw); return v(h.pos.x + x * c + z * s, h.pos.y + y, h.pos.z - x * s + z * c); },
      // he has it in both hands, y over the ground and z before him: one on each side, the spout away from him
      hold = (y, z) => { const p = act.pot9 = POT_; p.p.copy(by(0, y, z)); p.yaw = H().yaw - PI / 2; hob.reach(by(-.18, y + .10, z), 'R'); hob.reach(by(.18, y + .10, z), 'L'); }, down = () => { act.pot9 = null; hob.reach(null); };
    const pot = {
      lines: TALK.k9_pot, light: room, start() { K.G.quiet = true; act.pot9 = { p: SH.clone(), yaw: TEA.yaw }; put(50.3, 44.03, -70.8, PI - .27); hob.watch(SH); K.music('calm'); },
      shots: [
        { say: 0, pre: 1.0, post: .4, light: [...room, { at: [50.9, 45.6, -70.9], col: WARM, r: 2.6, k: .8 }], cam: { at: [51.75, 45.35, -70.1], look: [50.5, 44.72, -71.5], to: { at: [51.4, 45.15, -70.5] }, ease: 'io', mm: 34, hand: .15, f: 3, focus: [50.52, 44.7, -71.6] } },
        { say: 1, pre: 1.5, post: .5, go() { hob.watch(null); hold(.50, .74); snd('fit'); }, each(t) { const k = sm(.1, 1.0, t); H().yaw = PI - .27 - (PI - .67) * sm(.8, 1.9, t); hold(.50 + .22 * k, .74 - .30 * k); }, cam: { at: [48.7, 45.35, -69.2], look: ['hob', 0, -.18, 0], to: { at: [49.2, 45.3, -69.2] }, ease: 'io', mm: 34, hand: .2, f: 4 } },
        { say: 2, pre: .5, post: .4, go() { down(); put(51.4, 44.03, -71.2, .1); hob.watch(null); snd('clack', H().pos, .5); }, ...duo(H, .5, 1.8, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 5)]] },
        { say: 3, pre: .5, post: .6, mood: 'ok', cam: { at: [50.6, 45.45, -69.5], look: ['hob', 0, -.10, 0], to: { at: [50.8, 45.42, -69.7] }, ease: 'lin', mm: 44, hand: .2, f: 3 } },
      ],
      end() { down(); hob.watch(null); put(51.2, 44.03, -70.6, .1); H().lock = false; K.G.quiet = false; K.store?.(); K.gameCam?.(); },
    };
    return { pot };
  },
};
