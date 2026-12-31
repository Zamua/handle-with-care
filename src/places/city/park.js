// The parks. North: the children's swing is the pendulum of the big clock. Swing high, jump on the swan, ride it, land among robots while the swing sweeps them off the lawn; then the swan is the new swing. South: a Spotter goes round. How it looks: park_make.js
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { Foe } from '../../sim/foes.js'; import { turn, wrap } from '../../sim/hero.js'; import make from './park_make.js'; import { due } from './start.js'; import films from './park_film.js'; import { WHO, TALK, HEARD } from './park_talk.js'; import { tell } from './overhear.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, sqrt } = Math, a = new V3(), DOWN = new V3(0, -1, 0), clamp = (x, l, h) => min(h, max(l, x)), sm = (l, h, x) => { x = clamp((x - l) / (h - l), 0, 1); return x * x * (3 - 2 * x); };
// L: from the pin to the middle of the bob, DROP: from there to the plank, HANG: the ropes of the swan, T: seconds there and back. A: how far it swings (radians): with children, by itself with Hob, at most, let go in the fight
export const K = { L: 12.3, DROP: 2.1, HANG: 13.5, T: 5.8, kids: .36, own: .55, most: .94, wild: 1.08, over: 8.0, deck: .40, belly: 1.6 };
const boxes = L => { const T = []; for (const [x0, x1, y0, y1, z0, z1] of L) T.push(...new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed().attributes.position.array); return T; };
const BOB = [], b8 = new THREE.CylinderGeometry(1.5, 1.5, .5, 10).rotateX(PI / 2).translate(0, K.DROP, 0).toNonIndexed().attributes.position.array; BOB.push(...b8);
// a closed or an open way through points, run through at even speed
class Way { constructor(P, closed) { this.c = new THREE.CatmullRomCurve3(P.map(p => new V3(...p)), closed, 'centripetal'); this.c.arcLengthDivisions = 300; this.len = this.c.getLength(); this.closed = closed; } at(s, o) { const u = this.closed ? ((s / this.len) % 1 + 1) % 1 : clamp(s / this.len, 0, 1); return this.c.getPointAt(u, o); } dir(s, o) { const u = this.closed ? ((s / this.len) % 1 + 1) % 1 : clamp(s / this.len, 0, 1); return this.c.getTangentAt(u, o); } }
// for the scene of the swap: all six look back over the tail, where the camera is
const POSE = [[-.66, .15, 0, PI - .25, 'talk'], [.66, .1, 0, PI + .25, 'stand'], [0, -.45, 0, PI, 'talk'], [-.42, 1.08, .06, PI, 'sit'], [.42, 1.08, .06, PI, 'sit'], [.02, .5, 0, PI, 'stand']];
export class Park {
  constructor(G, e) {
    const [x, y, z] = e.p; this.G = G; this.p = new V3(x, y, z); this.pin = new V3(x, y + e.top, z); this.tree = new V3(e.tree[0], y + e.tree[2], e.tree[1]); this.t = 0; this.a = 0; this.w = 0; this.A = K.kids; this.ph = 0; this.kids = []; this.ev = null; this.carry = null; this.help = 0;
    this.seat = new Mover('parkseat', 2.6, .16, 3.4, 3, [...boxes([[-1.3, 1.3, -.16, 0, -1.7, 1.7]]), ...BOB]); this.seat.r = 4;
    this.swan = new Mover('parkswan', 2.4, 1.9, 4.8, 3, boxes([[-1.2, 1.2, -1.9, 0, -1.9, 1.5], [-.7, .7, -1.5, .1, 1.5, 2.2], [-1.12, -1.02, 0, .5, -1.8, 1.4], [1.02, 1.12, 0, .5, -1.8, 1.4], [-1.05, 1.05, 0, .5, -1.95, -1.85], [-.4, .4, 0, 2.6, 1.55, 2.2]])); this.swan.r = 4; G.ph.movers.push(this.seat, this.swan);
    // round over the pond and close by the end of the swing, where it goes slowly
    const Q = (dx, h, dz) => [x + dx, y + h, z + dz]; this.loop = new Way([Q(12.9, K.over, 6), Q(12.8, K.over, 0), Q(12.9, K.over, -6), Q(17, 9.4, -12), Q(27, 12, -13), Q(43, 14, -6), Q(53, 14.5, 8), Q(54, 14.5, 27), Q(42, 14.5, 38), Q(27, 13.5, 36), Q(16, 11, 22), Q(13.4, 8.6, 13)], true);
    this.s = 0; this.lift = 6; this.v = 5; this.yaw = this.roll = this.pitch = 0; this.on = 0; this.hit = new Map(); this.mode = 'swing'; this.look();
  }
  // where things stand, from what has been done
  look() { const D = this.G.done; this.mode = D.has('part:pendulum') ? 'done' : D.has('z:park1') ? 'swap' : D.has('park:swan') ? 'fight' : 'swing'; }
  get zone() { return this.G.zones.park1; }
  say(id) { const G = this.G; if (G.race || G.said.has(id)) return false; G.said.add(id); G.emit('say', { id }); return true; }
  // ---- the swing: a is its angle, + is towards the pond
  hang(dt, a_) { const s = this.seat, L = K.L, x = this.pin.x + L * sin(a_), y = this.pin.y - L * cos(a_) - K.DROP, z = this.pin.z; if (dt > 0) { s.vel.set((x - s.pos.x) / dt, (y - s.pos.y) / dt, 0); if (s.vel.lengthSq() > 900) s.vel.set(0, 0, 0); } this.w = dt > 0 ? wrap(a_ - this.a) / dt : 0; this.a = a_; s.pos.set(x, y, z); }
  swing(dt, I) {
    const H = this.G.hero, on = this.rides(this.seat), W = 2 * PI / K.T, q = I && hypot(I.x, I.z) > .3 ? I.x * Math.sign(cos(this.ph)) : 0; this.up = on; let to = this.mode === 'swing' ? K.kids : 0, k = .06; // they hold it still for him when he comes
    if (I && !on && this.G.done.has('park:met') && abs(H.pos.x - this.p.x) < 7 && abs(H.pos.z - this.p.z) < 7 && H.pos.y < this.p.y + 4) { to = .03; k = .22; }
    if (on && I) { to = this.G.done.has('park:met') && q > .3 ? K.most : max(K.own, min(this.A, K.most) - .02); k = q > .3 ? .13 : this.A > K.own ? .03 : .07; if (!I.jump && !I.dodge) { I.x *= .12; I.z *= .35; } } this.A += clamp(to - this.A, -k * dt, k * dt); this.ph += W * dt; this.hang(dt, this.A * sin(this.ph));
  }
  rides(m) { const H = this.G.hero; return H.st === 'ground' && H.gnd?.mover === m && !H.seat; }
  // ---- the swan
  put(dt, p, yaw, roll = 0, pitch = 0) { const m = this.swan; if (dt > 0) { m.vel.set((p.x - m.pos.x) / dt, (p.y - m.pos.y) / dt, (p.z - m.pos.z) / dt); if (m.vel.lengthSq() > 1600) m.vel.set(0, 0, 0); this.turned = wrap(yaw - m.yaw); this.roll += (roll - this.roll) * min(1, dt * 3); this.pitch += (pitch - this.pitch) * min(1, dt * 3); } m.pos.copy(p); m.yaw = yaw; }
  circle(dt) {
    const G = this.G, H = G.hero, met = G.done.has('park:met'), L = this.loop, s = ((this.s % L.len) + L.len) % L.len, near = s < 13 || s > L.len - 3, wait = near && met && this.up && this.A > .6 && this.held < 9; this.held = near ? (this.held || 0) + (wait ? dt : 0) : 0;
    const go = wait ? s > 4 && s < 8 ? .35 : 2.4 : near ? 3.6 : met && this.up ? 13 : 8; this.v += (go - this.v) * min(1, dt * 2); this.s += this.v * dt; this.lift += ((met ? 0 : 6) - this.lift) * min(1, dt * .8); L.at(this.s, a); const d = L.dir(this.s, this.d ??= new V3()); a.y += this.lift + sin(this.t * 1.3) * .10; const yaw = turn(this.swan.yaw, atan2(d.x, d.z), dt * 2.2); this.put(dt, a, yaw, clamp(-wrap(yaw - this.swan.yaw) / max(dt, .001) * .18, -.16, .16), clamp(-d.y * .4, -.12, .12));
    if (this.rides(this.swan) && met) { this.on += dt; if (this.on > .7) this.start(); } else this.on = 0;
  }
  // he sits on it: up in a wide turn round the park, over the tops of the trees, then low over the pond and down on the lawn
  start() {
    const m = this.swan.pos, P = this.p, f = this.d, Q = (dx, h, dz) => [P.x + dx, P.y + h, P.z + dz]; this.mode = 'ride'; this.G.done.add('park:swan'); this.rt = 0; this.rs = 0; this.rv = max(2, this.v);
    this.way = new Way([m.toArray(), [m.x + f.x * 6, m.y + .5, m.z + f.z * 6], Q(18, 10, -13), Q(34, 14, -13), Q(52, 20, 0), Q(56, 26, 24), Q(38, 32, 40), Q(10, 38, 44), Q(-12, 43, 30), Q(-14, 45, 8), Q(4, 44, -8), Q(28, 39, -10), Q(48, 31, 2), Q(52, 22, 22), Q(40, 13, 36), Q(24, 7.6, 32), Q(12, 5.4, 23), Q(3.5, 3.4, 15), Q(0, K.belly - .02, 10.2)]); this.G.emit('swango', { p: m.clone() }); this.say('p_ride');
  }
  flight(dt) {
    const W = this.way, left = W.len - this.rs; this.rt += dt; const go = min(13.5, 1.0 + left * .42); this.rv += clamp(go - this.rv, -9 * dt, 3.4 * dt); this.rs = min(W.len, this.rs + this.rv * dt); W.at(this.rs, a); const d = W.dir(this.rs, this.d), flat = hypot(d.x, d.z) > .2, yaw = turn(this.swan.yaw, left < 9 ? -PI / 2 : flat ? atan2(d.x, d.z) : this.swan.yaw, dt * 1.7), bank = clamp(-wrap(yaw - this.swan.yaw) / max(dt, .001) * .28, -.2, .2); this.put(dt, a, yaw, left < 6 ? 0 : bank, left < 8 ? 0 : clamp(-d.y * .5, -.18, .18));
    if (this.rs / W.len > .46) this.say('p_top'); if (left < .03 || this.rt > 60) { this.mode = 'fight'; this.G.emit('swanland', { p: this.swan.pos.clone() }); this.landed(); }
  }
  rest() { a.set(this.p.x, this.p.y + K.belly - .02, this.p.z + 10.2); return a; }
  landed() { const G = this.G, z = this.zone; this.swan.vel.set(0, 0, 0); if (!z || z.fin) return; z.on = true; this.spy = this.lamp(this.p.x + 15, this.p.y + 9, this.p.z + 14, 'swan'); G.later.push([1.0, () => this.say('p_land')], [3.6, () => { if (!z.fin && z.wave < 0) z.on = false; }]); }
  // ---- let go by the children: from the tree house over the whole lawn. Whoever stands there is knocked over, Hob too
  wild(dt) {
    const G = this.G, z = this.zone, H = G.hero, ev = this.ev ??= { st: 'rest', t: 1.5 }; ev.t -= dt; if (ev.st === 'rest') { this.A += (0.05 - this.A) * min(1, dt * .8); this.ph += 2 * PI / K.T * dt; this.hang(dt, this.A * sin(this.ph)); if (ev.t < 0 && z.wave > 0 && this.kids.every(k => k.home)) { ev.st = 'pull'; ev.t = ev.d = 3.0; ev.a = this.a; this.say('p_duck'); G.emit('swingpull', { p: this.tree.clone() }); } return; }
    if (ev.st === 'pull') { const k = 1 - max(0, ev.t) / ev.d; this.hang(dt, ev.a + (-K.wild - ev.a) * k * k * (3 - 2 * k)); for (const x of [-8, -4, 0, 4, 8]) G.warn((this.marks ??= {})[x] ??= new V3(this.p.x + x, this.p.y + .05, this.p.z), 2.3, k); if (ev.t < 0) { ev.st = 'go'; ev.t = K.T * 3.25; ev.ph = -PI / 2; G.emit('swinggo', { p: this.seat.pos.clone() }); this.hit.clear(); } return; }
    const last = sm(0, K.T * .75, ev.t), was = this.w; ev.ph += 2 * PI / K.T * dt; this.A = K.wild * last; this.hang(dt, this.A * sin(ev.ph)); if (was * this.w < 0) this.hit.clear(); if (ev.t < 0) { this.ev = { st: 'rest', t: 4.5 }; this.ph = ev.ph; return; } this.knock();
  }
  knock() {
    const G = this.G, s = this.seat.pos, v = abs(this.w) * K.L; if (v < 4) return; const from = a.set(s.x - Math.sign(this.w) * 2, s.y, s.z).clone(), at = (p, r, h) => { const x = abs(p.x - s.x), z = abs(p.z - s.z), y0 = p.y, y1 = p.y + h; return x < 1.3 + r && z < 1.7 + r && y0 < s.y + .2 && y1 > s.y - .2 || x < 1.5 + r && z < .35 + r && y0 < s.y + 3.4 && y1 > s.y; };
    for (const f of [...G.foes]) if (!f.dead && !this.hit.has(f) && at({ x: f.pos.x, z: f.pos.z, y: f.k.fly ? f.pos.y - f.k.h / 2 : f.pos.y }, f.k.r, f.k.h)) { this.hit.set(f, 1); from.z = s.z - clamp(f.pos.z - s.z, -1, 1) * .3; f.hit(f.max * .7 + 4, from, { push: 13, lift: 9 }); G.emit('swinghit', { p: f.mid.clone(), k: 1 }); this.count = (this.count || 0) + 1; }
    const H = G.hero; if (!H.dead && !H.lock && H.gnd?.mover !== this.seat && !this.hit.has(H) && at(H.pos, .32, 1.2) && G.hurt(10, from, 2.2)) { this.hit.set(H, 1); G.emit('swinghit', { p: H.pos.clone().setY(H.pos.y + .8), k: .6 }); }
  }
  // ---- the swan as a swing, all of them on it
  hung(dt) { this.ph += 2 * PI / K.T * dt; const to = K.kids * .9; this.A += clamp(to - this.A, -.05 * dt, .05 * dt); const g = this.A * sin(this.ph); this.a = g; a.set(this.pin.x + K.HANG * sin(g), this.pin.y - K.HANG * cos(g), this.pin.z); this.put(dt, a, PI / 2); this.seat.on = false; }
  // the scene of the swap is over, or was skipped
  finish() { const G = this.G; if (G.done.has('part:pendulum')) return; this.mode = 'done'; this.carry = null; this.A = max(this.A, .2); G.done.add('part:pendulum'); G.emit('part', { id: 'pendulum', p: G.hero.pos.clone() }); }
  // ---- the children: each has a place to be, and runs there
  wake() { const G = this.G, S = G.city; if (this.kids.length) return; S.wake(); if (S.life) { this.cast(S.life.talk); people(G, S, this); this.snap(); } }
  cast(L) { const P = this.p, g = (x, z) => this.G.ph.ray(new V3(x, P.y + 3, z), DOWN, 9, true)?.p.y ?? P.y; this.goal = new V3(P.x + 9.5, g(P.x + 9.5, P.z + 7.6), P.z + 7.6); this.foot = new V3(this.tree.x + 3.6, P.y, this.tree.z + 1.2); for (let i = 0; i < 6; i++) { const k = { who: 'child', x: 0, y: 0, z: 0, yaw: 0, clip: 'stand', off: (i * .37) % 1, size: i === 2 ? .92 : .74 + (i * 7 % 5) * .03, tint: [[1, .86, .8], [.8, .95, 1.05], [1.05, 1, .8], [.86, 1.05, .86], [1, .82, 1], [1.05, .92, .72]][i], i, path: [], home: false }; const w = this.want(i); k.x = w.x; k.y = w.y; k.z = w.z; k.yaw = w.yaw; this.kids.push(k); L.push(k); } }
  want(i) {
    const P = this.p, s = this.seat.pos, w = (this.W ??= {}); w.ride = null; w.clip = 'stand'; const lawn = j => { const q = [[9.5, 7.6], [7.6, 9.4], [11.2, 5.6], [5.4, 10.2], [12.2, 8.8], [3.2, 10.8]][j]; w.x = P.x + q[0]; w.z = P.z + q[1]; w.y = P.y + .06; w.yaw = atan2(-q[0], -q[1]); w.clip = (this.t * .4 + j * 1.7) % 4 < 1.4 ? 'talk' : 'stand'; };
    if (this.mode === 'done' || this.hold === 'swan') { const m = this.swan, [x, z, y, yaw, clip] = (this.hold === 'swan' ? POSE : [[-.42, -1.42, .06, 0, 'sit'], [.42, -1.42, .06, 0, 'sit'], [0, .55, 0, .3, 'talk'], [-.42, 1.08, .06, PI, 'sit'], [.42, 1.08, .06, PI, 'sit'], [.55, -.5, 0, -1.2, 'talk']])[i], c = cos(m.yaw), n = sin(m.yaw); w.x = m.pos.x + x * c + z * n; w.z = m.pos.z - x * n + z * c; w.y = m.pos.y + y; w.yaw = m.yaw + yaw; w.clip = clip; w.ride = m; return w; }
    if (this.mode === 'fight' && this.zone?.fin !== true) { const q = i / 6 * 6.28 + .5, T = this.tree; w.x = T.x + sin(q) * 1.7; w.z = T.z + cos(q) * 1.7; w.y = T.y; w.yaw = PI / 2; w.clip = (this.t + i) % 3 < 1.5 ? 'talk' : 'stand'; w.tree = true; return w; } w.tree = false;
    if (i < 2 && !this.up && this.mode === 'swing') { w.x = s.x; w.z = s.z + (i ? 1.25 : -1.25); w.y = s.y; w.yaw = this.w > 0 ? PI / 2 : -PI / 2; w.yaw = PI / 2; w.ride = this.seat; return w; } lawn([4, 5, 0, 1, 2, 3][i]); return w;
  }
  play(dt) {
    const T = this.tree, H = this.G.hero; for (const k of this.kids) {
      const w = this.want(k.i), y = k.y - this.p.y; let gx = w.x, gy = w.y, gz = w.z, climb = false; if (w.tree && y < 4 && hypot(k.x - this.foot.x, k.z - this.foot.z) > .4 && !k.climb) { gx = this.foot.x; gz = this.foot.z; gy = this.foot.y; } else if (w.tree && y < T.y - this.p.y - .1) { k.climb = climb = true; gx = this.foot.x; gz = this.foot.z; gy = T.y + .02; } else if (!w.tree && y > .6 && !w.ride && hypot(k.x - T.x, k.z - T.z) < 5) { gx = this.foot.x; gz = this.foot.z; gy = hypot(k.x - gx, k.z - gz) > .5 ? k.y : this.foot.y; climb = true; } else k.climb = false;
      const x = gx - k.x, Y = gy - k.y, z = gz - k.z, d = hypot(x, Y, z), v = (climb ? 4 : 5.2) * dt; k.home = false; if (k.stuck && w.ride) { k.x = w.x; k.y = w.y; k.z = w.z; k.yaw = w.yaw; k.clip = w.clip; k.home = true; continue; } k.stuck = false;
      if (d < max(v, .12) || w.ride && d < 1.4) { k.x = gx; k.y = gy; k.z = gz; if (gx === w.x && gz === w.z) { k.home = true; k.clip = w.clip; k.yaw = turn(k.yaw, k.i === 2 && !w.ride && !w.tree && hypot(H.pos.x - k.x, H.pos.z - k.z) < 9 ? atan2(H.pos.x - k.x, H.pos.z - k.z) : w.yaw, dt * 6); k.stuck = !!w.ride; } } else { k.x += x / d * v; k.y += Y / d * v; k.z += z / d * v; k.clip = 'walk'; if (hypot(x, z) > .1) k.yaw = turn(k.yaw, atan2(x, z), dt * 10); }
    }
  }
  snap() { for (const k of this.kids) { const w = this.want(k.i); k.x = w.x; k.y = w.y; k.z = w.z; k.yaw = w.yaw; k.clip = w.clip; k.stuck = !!w.ride; k.climb = undefined; k.home = true; } }
  // what goes on whether he plays or watches a scene
  live(dt) { this.t += dt; if (this.mode === 'swing') { this.swing(dt); this.circle(dt); } else if (this.mode === 'done' || this.hold === 'swan') this.hung(dt); this.play(dt); }
  step(dt, I) {
    const G = this.G, H = G.hero, z = this.zone, far = hypot(H.pos.x - this.p.x, H.pos.z - this.p.z); this.t += dt; this.far = far; if (z && this.mode !== 'fight' && !z.fin) z.on = true; this.seat.on = this.mode !== 'done'; this.swan.on = true;
    if (far > 190 && this.mode !== 'ride') return; const met = G.done.has('park:met');
    if (this.mode === 'swing') { this.swing(dt, I); this.circle(dt); if ((met || due(G, 'pendulum')) && !G.race && !G.fight && !H.dead && !H.lock) { if (!met && far < 34) this.say('p_see'); if (!met && !H.seat && H.st === 'ground' && hypot(H.pos.x - this.goal.x, H.pos.z - this.goal.z) < 5.5 && abs(H.pos.y - this.goal.y) < 2.5) { G.done.add('park:met'); G.emit('say', { id: 'p_meet' }); } } if (met && far < 26 && (this.help += dt) > 20) this.say('p_high'); }
    else if (this.mode === 'ride') { this.swing(dt); this.flight(dt); }
    else if (this.mode === 'fight') { this.put(dt, this.rest(), -PI / 2); if (z.fin) { this.mode = 'swap'; this.ev = null; this.wait = 2.6; G.later.push([.8, () => this.say('p_gone')]); } else if (G.fight === z) { this.wild(dt); this.away = far > 34 ? (this.away || 0) + dt : 0; if (this.away > 5) { this.away = 0; this.ev = null; G.clearFight(); } } else { this.ev = null; this.A += (.08 - this.A) * min(1, dt); this.ph += 2 * PI / K.T * dt; this.hang(dt, this.A * sin(this.ph)); } }
    else if (this.mode === 'swap') { this.put(dt, this.rest(), -PI / 2); this.A += (.06 - this.A) * min(1, dt); this.ph += 2 * PI / K.T * dt; this.hang(dt, this.A * sin(this.ph)); this.wait = (this.wait ?? 1) - dt; if (this.wait < 0 && far < 24 && H.st === 'ground' && !H.seat && !H.dead && !H.lock && !G.fight && !this.asked) { this.asked = true; G.emit('say', { id: 'p_swap' }); } }
    else { this.hung(dt); if (far < 13 && !G.fight && !G.race && G.done.has('met:dot') && !this.greet) { this.greet = true; if (!this.say('p_hi')) G.emit('say', { id: 'p_hi2' }); } else if (far > 60) this.greet = false; }
    this.play(dt); if (H.dead) this.on = 0;
  }
  // he can't walk off the plank by mistake, only jump. What stands on the swan turns with it, and whoever jumps off the swing keeps its speed
  after() {
    const H = this.G.hero, m = this.swan; if (this.rides(m) && this.turned && (this.mode === 'swing' || this.mode === 'ride')) { const q = this.turned, x = H.pos.x - m.pos.x, z = H.pos.z - m.pos.z, c = cos(q), s = sin(q); H.pos.x = m.pos.x + x * c + z * s; H.pos.z = m.pos.z - x * s + z * c; H.yaw += q; this.spun = (this.spun || 0) + q; } this.turned = 0;
    const on = this.rides(this.seat), s = this.seat.pos; if (on) { H.pos.x = clamp(H.pos.x, s.x - 1.1, s.x + 1.1); H.pos.z = clamp(H.pos.z, s.z - 1.5, s.z + 1.5); } if (this.was && !on && H.st === 'air' && H.vel.y > 1) H.vel.x += this.seat.vel.x * .8; this.was = on;
  }
  // a Spotter, up there and with nothing to do but look
  lamp(x, y, z, beat) { const f = new Foe(this.G, 'spotter', x, y, z, 0, null); f.home.set(x, y, z); f.beat = beat; f.to('patrol'); this.G.foes.push(f); this.G.emit('spawn', { f, drop: false }); return f; }
}
// ---- the Spotter of the south park, and the van it calls
class Watch {
  constructor(G, e) { this.G = G; this.p = new V3(...e.p); this.r = e.r; this.next = 0; this.crew = []; }
  step(dt) {
    const G = this.G, H = G.hero, d = hypot(H.pos.x - this.p.x, H.pos.z - this.p.z); if (this.f?.dead) { this.f = null; this.next = G.time + 170; } if (this.f && !G.foes.includes(this.f)) this.f = null;
    if (!this.f && d < 85 && d > 24 && G.time > this.next) { this.f = G.city.park.lamp(this.p.x + this.r, this.p.y + 5.6, this.p.z, { p: this.p, r: this.r }); } else if (this.f && d > 125) this.gone(this.f), this.f = null; if (this.f && d < 24 && !G.fight && !H.lock) G.city.park.say('p_lamp');
    for (const f of G.foes) if (f.t === 'spotter' && f.st !== 'patrol') f.to('patrol');
    const v = this.van; if (v) { v.t += dt; if (v.t < 1.7) G.warn(v.p, 2.6, v.t / 1.7, 1); if (v.t > 1.9 && v.n < 3 && v.t > 1.9 + v.n * .3) { const w = v.yaw + (v.n - 1) * .8, f = new Foe(G, 'mover', v.p.x + sin(w) * 2.6, v.p.y + .3, v.p.z + cos(w) * 2.6, w, null); f.to('alert'); f.vel.set(sin(w) * 5, 5, cos(w) * 5); f.gnd = false; f.leap = true; G.foes.push(f); this.crew.push(f); G.emit('spawn', { f, drop: false }); v.n++; } if (v.t > 5.5) this.van = null; }
    if (this.crew.length) { this.crew = this.crew.filter(f => !f.dead && G.foes.includes(f)); for (const f of [...this.crew]) if (hypot(f.pos.x - H.pos.x, f.pos.z - H.pos.z) > 46) this.gone(f); else if (f.st === 'sleep') f.wake(); }
  }
  gone(f) { f.gone = true; this.G.emit('gone', { f }); const F = this.G.foes, i = F.indexOf(f); if (i >= 0) F.splice(i, 1); }
  // it comes down on firm ground near him, never on him
  call(p) { const G = this.G; if (this.van || this.crew.length > 2) return; for (let i = 0; i < 12; i++) { const w = i * 2.4 + G.time, r = 8 + i * .4, h = G.firm(p.x + sin(w) * r, p.y + 1, p.z + cos(w) * r); if (!h || !G.ph.clear(new V3(h.x, h.y + 2, h.z), new V3(h.x, h.y + 30, h.z))) continue; this.van = { t: 0, n: 0, p: h.clone(), yaw: atan2(p.x - h.x, p.z - h.z) }; G.emit('vancall', { p: h }); return; } }
}
// ---- those who talk in the parks
function people(G, S, P) {
  const L = S.life; P.pairs = HEARD.map(h => { const [x, z] = h.at, g = h.gap || .55, w = h.look ? atan2(h.look[0] - x, h.look[1] - z) : 0, y = G.ph.ray(new V3(x, 12, z), DOWN, 14, true)?.p.y ?? 4; const who = [0, 1].map(i => { const s = i ? 1 : -1, o = { mine: true, who: h.who[i], x: x + (h.look ? cos(w) * s * g : 0), y, z: z + (h.look ? -sin(w) * s * g : s * g), yaw: h.look ? w - s * .5 : i ? PI : 0, clip: 'stand', off: (x * .13 + i * .4) % 1 + 1, size: .95 + i * .06, tint: [1, .97, .95] }; o.off %= 1; o.y = G.ph.ray(new V3(o.x, 12, o.z), DOWN, 14, true)?.p.y ?? y; L.talk.push(o); return o; }); return { h, x, y, z, who, till: 0, L: h.L.map(([k, t]) => [h.who[k === 'a' ? 0 : 1], t]), by: h.L.map(([k]) => who[k === 'a' ? 0 : 1]) }; });
}
function hear(G, S, P) { if (S.hear || S.board?.rider && S.board.v > 7 || G.fight || G.hero.dead || (S.hush ?? 1) > .3) return; const p = G.hero.pos; for (const q of P.pairs) { if (q.till > G.time || abs(q.y - p.y) > 2.5 || q.h.park && P.mode !== 'swing' && P.mode !== 'done') continue; const d = hypot(q.x - p.x, q.z - p.z); if (d > 7.5) continue; q.till = G.time + 90; tell(S, q.L, q.by); return; } }
// ---- how a Spotter goes about it: its light walks round. Whoever stays in it for two seconds is reported. It follows slower than one can run
const SPOT = { see: 2.0, r: 2.5, walk: 2.1, chase: 2.9, high: 5.6 };
const spotter = {
  kind: { hp: 26, r: .7, h: 1.3, mid: -.25, speed: 3, wash: 90, xp: 30, dmg: 0, fly: 1 },
  step(dt, d, to, H) {
    const G = this.G, P = G.city.park, b = this.beat || { p: this.home, r: 6 }, L = this.light ??= new V3(this.pos.x, this.home.y - SPOT.high, this.pos.z); this.see ??= 0; this.w = (this.w ?? 0) + dt * SPOT.walk / (b.r || 6); this.calm = max(0, (this.calm || 0) - dt); let gx, gz, v = SPOT.walk * 1.3;
    if (b === 'swan') { gx = P.swan.pos.x; gz = P.swan.pos.z; v = 5; if (P.mode === 'done' || P.zone?.fin) { this.die({ sea: true }); return [0, 0]; } }
    else { const h = hypot(H.pos.x - L.x, H.pos.z - L.z), in_ = h < SPOT.r && abs(H.pos.y - L.y) < 3.2 && !H.dead && !this.calm && (this.clearT = (this.clearT || 0) - dt) < 9; this.in = in_; if (in_) { if (!this.see) G.emit('spotin', { f: this }); this.see += dt; } else this.see = max(0, this.see - dt * .9); if (this.see >= SPOT.see) { this.see = 0; this.calm = 16; G.emit('spotcall', { f: this }); G.city.watch?.call(H.pos); P.say('p_caught'); }
      const chase = this.see > .05 && hypot(H.pos.x - b.p.x, H.pos.z - b.p.z) < b.r + 14; if (chase) { gx = H.pos.x; gz = H.pos.z; v = SPOT.chase; } else { gx = b.p.x + sin(this.w) * b.r; gz = b.p.z + cos(this.w) * b.r; } }
    const x = gx - L.x, z = gz - L.z, l = hypot(x, z); if (l > .02) { const k = min(1, v * dt / l); L.x += x * k; L.z += z * k; } if ((this.lt = (this.lt || 0) - dt) < 0) { this.lt = .15; const f = G.ph.ray(new V3(L.x, this.home.y - SPOT.high + 2.6, L.z), DOWN, 8, true); this.ly = f ? f.p.y : L.y; } L.y += ((this.ly ?? L.y) - L.y) * min(1, dt * 8);
    // it hangs a little beside its light. fly in Foe.step counts from the higher one of floor and Hob, so take that off again
    this.hover = this.home.y - (this.gy ?? this.home.y - 2.7); this.yaw = turn(this.yaw, atan2(L.x - this.pos.x, L.z - this.pos.z), dt * 3); const ox = L.x - sin(this.w * .7) * 1.5 - this.pos.x, oz = L.z - cos(this.w * .7) * 1.5 - this.pos.z, q = hypot(ox, oz) || 1, s = min(6, q * 1.6); return [ox / q * s, oz / q * s];
  },
  // one of the flying robots, with the lamp hung under it in place of its gun: src/places/city/park_make.js draws that
  draw(dt, t, f, b, fx, G, LX, LZ, TW) { this.drone(dt, t, f, b, fx, G, LX, LZ, TW); b.gun?.s.setScalar(.001); },
};
export default {
  id: 'park', who: WHO, talk: TALK, cast: { spotter }, make, films,
  ent(G, e) { if (e.k === 'swing') { G.city.park = new Park(G, e); return true; } if (e.k === 'spotpark') { G.city.watch = new Watch(G, e); return true; } return false; },
  before(G, dt, I) { const S = G.city, P = S?.park; if (!P) return; if (!P.ready) { P.ready = true; G.obst = G.obst.filter(o => o.r.id !== 'parkwire'); } P.wake(); if (!P.kids.length) return; P.step(dt, I); if (!G.done.has('beat')) S.watch?.step(dt); hear(G, S, P); },
  after(G) { G.city?.park?.after(); },
};
