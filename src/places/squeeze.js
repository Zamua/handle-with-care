// The Squeeze, last of the Heap: the middle of a press' roof is its head. It bangs its fists on the roof until one of them sticks; then its eye stands open, and whoever swings out on its own hook and is pushed gets it right in there. Three times.
// Only rules, runs in node. The drawing is heap_sq.js. Everything is reckoned in the roof's own frame: x along it, z towards the eye's side, y above the roof
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { ahead } from '../sim/hurl.js'; import OWN from './heap_own.json'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, sign, exp, PI } = Math;
export const [PX, DEEP, PZ, ANG] = OWN.press, ROOF = DEEP + 136.05, YAW = ANG * PI / 180, C = cos(YAW), S = sin(YAW);
export const out = (x, y, z, o = new V3()) => o.set(PX + x * C + z * S, ROOF + y, PZ - x * S + z * C), into = (p, o = new V3()) => o.set((p.x - PX) * C - (p.z - PZ) * S, p.y - ROOF, (p.x - PX) * S + (p.z - PZ) * C);
// gap: half of it. head: where its middle hangs. eye: how far the eye is in front of that. hook: height and depth. fist: half its width, its height
export const Q = { gap: 11, end: 42, deep: 16, head: [0, 4, -17], eye: 9.5, hook: [8.2, -2], fist: 2.7, tall: 5, up: 11, rest: [17, 8, -19] };
// round by round: its blows, always in the same order, the last one sticks (two rows take turns). aim: how long a mark goes with him, open: how long the fist sticks, how far and how fast the hook runs, ring: a wave runs out from every blow, who comes to help
// bang: out from under it late. cross: the same with the other fist, sooner. clap: both of them from the sides, out of the lane, towards its eye or away from it, or high over them. late: held back, and heavier
export const ROUND = [{ plan: [['bang', 'clap', 'late']], aim: 1.15, open: 11, run: 0, w: 1 }, { plan: [['bang', 'clap', 'bang', 'late']], aim: 1.0, open: 10, run: 4.5, w: .8, ring: 1, help: ['fetcher', 'fetcher'] }, { plan: [['bang', 'cross', 'clap', 'late'], ['clap', 'bang', 'cross', 'late']], aim: .92, open: 9, run: 7, w: 1.05, ring: 1, help: ['buzzer', 'fetcher'] }];
// still: how long a mark lies before the blow. held: how much longer it waits. first: how much more time before the first of them. set, clap, lock, rush: when both fists come down, when they meet, how long before that the lane lies still, how fast they come. wide: how far apart they start
export const BLOW = { still: .5, held: .7, first: .45, lie: .4, r: 3.9, big: 4.7, set: .6, clap: 1.3, lock: .42, rush: .22, wide: 9.5, stay: .55 };
const TIME = { enter: 6.6, again: 1.6, fall: .15, reel: 2.2, wait: 11, crush: 3.4, fling: 1.05 }, a = new V3(), l = new V3(), E = new V3();
const mover = (G, id, w, h, d) => { const m = new Mover('heap:' + id, w, h, d, 3); m.on = false; m.yaw = YAW; G.ph.movers.push(m); return m; };
const place = (m, x, y, z, dt) => { out(x, y, z, a); if (dt > 0 && m.on) { m.vel.copy(a).sub(m.pos).divideScalar(dt); if (m.vel.lengthSq() > 900) m.vel.set(0, 0, 0); } else m.vel.set(0, 0, 0); m.pos.copy(a); };
export const boss = G => G.foes.find(f => f.t === 'squeeze');
// thrown back off its eye, or shaken off its hook: over to the roof on that side, whatever he presses meanwhile
const fling = (G, side, x = 19) => { const H = G.hero, K = G.sq; if (H.hook) { H.hook = null; H.emit('unhook', {}); } H.leave('double'); H.jumps = 3; H.shot = false; H.m = null; H.inv = max(H.inv, TIME.fling + .5); into(H.pos, l); K.fling = { t: 0, to: out(side * x, .1, max(-6, min(9, l.z + 6))) }; };
export function begin(G) { const z = G.zones.squeeze; G.clearBoss(); const again = G.said.has('squeezed'); G.said.add('squeezed'); const f = G.spawnAt('squeeze', ...out(...Q.head).toArray(), z, YAW); f.drop = false; f.pos.copy(out(...Q.head)); f.phase = G.sq.round || 0; /* a new try goes on with the round he had got to */ f.hp = f.max * (3 - f.phase) / 3; f.first = !again; f.to('enter'); f.fists = [-1, 1].map(s => ({ s, p: new V3(s * Q.rest[0], -14, Q.rest[2]), st: 'rest', t: 0 })); f.open = 0; f.out = 0; f.hx = 0; z.left = 1; z.wave = 0; z.waves = [[]]; z.ring = [PX, PZ, 45]; G.sq.shake = 0; G.sq.fling = null; G.emit('squeezein', { f, first: f.first }); return f; }
// every step, before Hob moves
export function before(G, dt, I) {
  const K = G.sq ??= { M: null, hung: -9, shot: -9, shake: 0, fling: null, low: G.floorY }, H = G.hero, z = G.zones.squeeze; if (!z) return; K.M ??= { head: mover(G, 'head', 20, 18, 16), fists: [mover(G, 'fistA', 5.4, 4.8, 5.4), mover(G, 'fistB', 5.4, 4.8, 5.4)] };
  let f = boss(G); if (G.fight === z && !f && !z.fin) f = begin(G); const on = !!f && !f.dead, h = G.hooks.find(h => h.id === 'hook0'); G.floorY = (on || z.fin) && H.pos.y > 60 && abs(into(H.pos, l).x) < 60 && abs(l.z) < 40 ? ROOF - 12 : K.low;
  // its hook hangs from the boom on its head
  if (h) { const R = ROUND[min(2, f?.phase || 0)]; h.v ??= new V3(); if (on && f.out >= 1 && !/crush/.test(f.st)) { K.ht = (K.ht || 0) + dt; f.hx += (R.run * sin(K.ht * R.w) - f.hx) * min(1, dt * 2.5); out(f.hx, Q.hook[0], Q.hook[1], a); if (h.p.y > 0 && dt > 0) h.v.copy(a).sub(h.p).divideScalar(dt); else h.v.set(0, 0, 0); h.p.copy(a); } else { if (H.hook?.h === h) fling(G, sign(into(H.pos, l).x) || 1); h.p.set(PX, -500, PZ); h.v.set(0, 0, 0); } }
  if (K.fling) { const q = K.fling; q.t += dt; const T = TIME.fling - q.t; if (T < .06 || H.dead || H.lost || H.hook || H.st === 'ground' && q.t > .2) K.fling = null; else { if (I) { I.x = I.z = 0; I.jump = I.melee = I.blow = I.grip = false; } H.vel.set((q.to.x - H.pos.x) / T, (q.to.y - H.pos.y) / T + 15 * T, (q.to.z - H.pos.z) / T); } }
  if (H.hook?.h === h && h) { const was = K.pushed; K.hung = G.time; K.pushed = H.hook.shot; K.shake += dt; /* the push goes for the eye if he means it at least roughly */ if (H.hook.shot && !was && f) { into(a.copy(H.pos).add(H.vel), l); const vz = l.z - into(H.pos, a).z; const sz = K.stick ? K.stick[0] * S + K.stick[1] * C : 0, sl = K.stick ? hypot(...K.stick) : 0; if (sl > .2 ? sz / sl < -.35 : vz < -1.5) { K.home = 1.5; } } } else { K.pushed = false; K.shake = max(0, K.shake - dt * 2); }
  if (K.home > 0) { K.home -= dt; if (!f || K.fling || H.st === 'ground' || H.lost || H.dead) K.home = 0; else { eye(f, E); E.sub(H.pos); E.y = 0; const v = max(H.hook ? 12 : 10, hypot(H.vel.x, H.vel.z)), d = E.length() || 1, w = min(1, dt * 9); H.vel.x += (E.x / d * v - H.vel.x) * w; H.vel.z += (E.z / d * v - H.vel.z) * w; } }
  if (I) K.stick = [I.x || 0, I.z || 0]; if (H.hook?.shot || H.st === 'air' && H.shot) K.shot = G.time;
  // what is solid of it
  K.M.head.on = on && f.out > .9; if (on) place(K.M.head, Q.head[0], Q.head[1] + 9, Q.head[2], dt); K.M.fists.forEach((m, i) => { const q = f?.fists[i]; m.on = on && !!q && /lie|stuck/.test(q.st); if (q) place(m, q.p.x, q.p.y + 4.8, q.p.z, 0); if (m.on && !K.fling) beside(H, q); });
}
// nobody stays inside a fist: he comes out on the nearest side, but never over the edge
const beside = (H, q) => { into(H.pos, l); const x = l.x - q.p.x, z = l.z - q.p.z, r = Q.fist + .5; if (abs(x) > r - .25 || abs(z) > r - .25 || l.y > 4.4 || l.y < -.5) return; const s = sign(x) || 1, free = abs(q.p.x + s * r) > Q.gap + .5 && abs(q.p.x + s * r) < Q.end - .8; if (!q.pair && abs(x) > abs(z) && free) out(q.p.x + s * r, l.y, l.z, H.pos); else out(l.x, l.y, q.p.z + (sign(z) || 1) * r, H.pos); };
export const eye = (f, o = new V3()) => out(Q.head[0], Q.head[1], Q.head[2] + Q.eye, o);
const ease = k => k * k * (3 - 2 * k);
function step(dt, d, to, H) {
  const G = this.G, K = G.sq, st = this.st, s = this.s, R = ROUND[min(2, this.phase)], F = this.fists, L = into(H.pos, new V3()), side = this.side0 = abs(L.x) > 6 ? sign(L.x) : this.side0 || 1, go = (q, x, y, z, k) => { const w = 1 - exp(-dt * k); q.p.x += (x - q.p.x) * w; q.p.y += (y - q.p.y) * w; q.p.z += (z - q.p.z) * w; }; this.yaw = YAW; this.moveV = 0; if (!K) return;
  const rest = (q, k = 3) => { /* round its head on the way back, never through it */ const by = min(1, max(0, (q.p.x * q.s - 13.6) / 2.4)); go(q, q.s * Q.rest[0], Q.rest[1] + sin(this.age * 1.3 + q.s) * .6, by < 1 && q.p.z > Q.rest[2] + 2 ? max(Q.rest[2], -4 + (Q.rest[2] + 4) * by) : Q.rest[2], k); }, bang = () => { const P = R.plan; this.L = P[(this.turn_ = (this.turn_ ?? -1) + 1) % P.length]; this.n = 0; this.sd = 0; this.mark = null; this.to('aim'); };
  this.open = max(0, min(1, this.open + dt * (st === 'hot' ? 3.5 : -4))); this.weak = st === 'hot'; for (const q of F) { q.t += dt; const lying = st === 'aim' && this.mv === 'clap' && /aim|lie/.test(q.st); q.r = (q.r || 0) + ((lying ? 1 : 0) - (q.r || 0)) * min(1, dt * 9); if (q.st !== 'lie') q.pair = 0; if (st !== 'aim') q.tr = 0; }
  // he comes against its eye, or against the lid
  if (this.out >= 1 && !K.fling && !H.dead && !H.lost && !/enter|crush/.test(st) && H.st !== 'ground') {
    const at = L.z - (Q.head[2] + Q.eye), near = abs(L.x) < 7.5 && L.y > -4.5 && L.y < 10 && at < 2 && at > -2.5, shot = G.time - K.shot < 1.3, swung = G.time - K.hung < 1.6;
    if (near && shot) { const p = H.pos.clone(); p.y += .7; const good = st === 'hot' && swung; fling(G, -(this.from || side)); if (good) this.sqStruck(p); else { G.emit('squeezetock', { f: this, p, open: st === 'hot' }); if (st === 'hot') this.s = min(this.s, R.open - 5); } return; }
  }
  if (H.st === 'ground' && abs(L.x) > Q.gap) this.from = sign(L.x);
  // nobody hides on its hook
  if (K.shake > 5 && st !== 'hot' && H.hook) { K.shake = 0; G.emit('squeezeshrug', { f: this }); G.hurt(5, eye(this, a).clone(), 0); fling(G, -(this.from || side)); }
  if (st === 'enter') { const T = this.first ? TIME.enter : TIME.again; this.out = min(1, s / (this.first ? 4.4 : T - .8)); for (const q of F) if (this.out > .55) rest(q, 4); if (s > T) { this.out = 1; bang(); } return; }
  if (st === 'aim') {
    const mv = this.mv = this.L[this.n], first = this.n ? 0 : BLOW.first; if (!this.sd) { this.sd = side; const own = F.find(q => q.s === side), far = F.find(q => q !== own); this.q = mv === 'cross' ? far : own; this.q2 = far; for (const q of F) if (q === this.q || mv === 'clap') { q.st = 'aim'; q.t = 0; } else if (q.st !== 'rest') { q.st = 'up'; q.t = 0; } } const q = this.q, sd = this.sd;
    for (const o of F) if (o.st === 'rest') rest(o); else if (o.st === 'up' && o.t > .2) o.st = 'rest';
    const next = () => { this.n++; this.s = 0; this.did = 0; this.sd = 0; this.mark = null; };
    // where he will be, in the roof's own frame, and not off it
    const aim = (t, x0, x1, z0) => { into(ahead(G, t, a), l); this.mark ??= new V3(); this.mark.set(sd * max(x0, min(x1, l.x * sd)), 0, max(z0, min(Q.deep - 3, l.z))); };
    if (mv === 'clap') {
      const o = this.q2, T = BLOW.clap + first, c = s < T - BLOW.lock || !this.mark ? (aim(T - s, 20, 33, -8), this.mark) : this.mark, xa = min(Q.end - 2.4, c.x * sd + BLOW.wide), xb = max(Q.gap + 3.4, c.x * sd - BLOW.wide), k = max(0, (s - T + BLOW.rush) / BLOW.rush), y = s < BLOW.set + first ? 3.4 : 0, inside = q => abs(L.x - q.p.x) < Q.fist + .5 && abs(L.z - q.p.z) < Q.fist + .5 && L.y < 4.3 && L.y > -1;
      this.lane ??= [0, 1, 2].map(() => new V3()); if (s < T) this.lane.forEach((p, i) => G.warn(out(c.x + (i - 1) * 3.9, .02, c.z, p), 3.0, s / T)); q.face = -sd; o.face = sd;
      if (q.st === 'aim') { if (k <= 0) { go(q, sd * xa, y, c.z, y ? 9 : 22); { /* forward first, then across, past the corner of its head */ const free = o.p.z > -6.5 || o.p.x * sd > -13; go(o, free ? sd * xb : -sd * max(14.2, -o.p.x * sd), y, max(c.z, free ? -99 : -4), y ? 9 : 22); } if (!y && !this.did) { this.did = 1; for (const u of F) { G.emit('squeezeset', { f: this, p: out(u.p.x, 0, u.p.z) }); if (inside(u)) G.hurt(this.k.dmg * .7, out(u.p.x, 0, u.p.z), 1.6); } } }
        else { const e = min(1, k) ** 2, g = Q.fist + .04; q.p.set(sd * (xa + (c.x * sd + g - xa) * e), 0, c.z); o.p.set(sd * (xb + (c.x * sd - g - xb) * e), 0, c.z); if (F.some(inside) || k >= 1 && abs(L.x - c.x) < 3.2 && abs(L.z - c.z) < Q.fist + .5 && L.y < 4.3 && L.y > -1) G.hurt(this.k.dmg, out(c.x, 0, c.z), 2.2);
          if (k >= 1) { const p = out(c.x, 0, c.z); for (const u of F) { u.st = 'lie'; u.t = 0; u.pair = 1; } G.smash(p, 3.2, { hot: true }); G.emit('squeezeclap', { f: this, p: p.setY(p.y + 2.6) }); } } }
      else if (q.t > BLOW.stay) next(); return;
    }
    const late = mv === 'late', T = R.aim * (mv === 'cross' ? .8 : 1) + first + (late ? BLOW.held : 0), low = late ? 5 : 3;
    if (q.st === 'aim') { if (s < T - BLOW.still || !this.mark) aim(T + TIME.fall - s, Q.gap + low, Q.end - 2, mv === 'cross' ? -8 : 3 - Q.deep); this.spotP ??= new V3(); out(this.mark.x, .02, this.mark.z, this.spotP); const back = late && s > T - BLOW.held - .35; q.tr = back ? 1 : 0;
      go(q, this.mark.x, Q.up + (back ? 5 : 0) + (s > T - BLOW.still ? 1.6 : 0), this.mark.z, 9); G.warn(this.spotP, late ? BLOW.big : BLOW.r, min(1, s / T), 1); if (s > T) { q.st = 'fall'; q.t = 0; q.tr = 0; q.y0 = q.p.y; q.p.x = this.mark.x; q.p.z = this.mark.z; } }
    // it comes from above, so a jump is no way out
    else if (q.st === 'fall') { const k = min(1, q.t / TIME.fall); q.p.y = q.y0 * (1 - k * k); if (k >= 1) { q.p.y = 0; q.t = 0; const p = out(q.p.x, 0, q.p.z), dx = abs(L.x - q.p.x), dz = abs(L.z - q.p.z); if ((late ? hypot(dx, dz) < BLOW.big : max(dx, dz) < Q.fist + .55) && L.y < 9 && L.y > -1) { G.hurt(this.k.dmg, p, 2.2); } G.smash(p, 3.2, { hot: true }); q.st = late ? 'stuck' : 'lie'; G.emit('squeezebang', { f: this, p, stuck: late }); if (R.ring || late) G.ring(p, 13, 9.5); if (late) { this.sd = 0; this.to('hot'); K.shake = 0; G.emit('squeezestuck', { f: this, p }); } } }
    else if (q.t > BLOW.lie) next(); return;
  }
  for (const q of F) if (q.st !== 'stuck') { if (q.st === 'up' && q.t < .45) continue; q.st = 'rest'; if (st !== 'crush') rest(q); }
  if (st === 'hot') { this.spot = eye(this, this.spot || new V3()); const T = R.open; if (s > T - 1.2 && !this.did) { this.did = 1; G.emit('squeezetug', { f: this }); } if (s > T && !(H.hook && s < T + 2.5) && !K.fling) { this.sqFree(); this.to('loose'); G.emit('squeezeloose', { f: this }); } return; }
  this.spot = null; if (st === 'loose') { if (s > .8) bang(); return; }
  if (st === 'reel') { if (s > .5 && !this.did) { this.did = 1; this.sqFree(); G.sq.round = ++this.phase; const N = ROUND[this.phase]; for (const [i, t] of (N.help || []).entries()) { out(-(this.from || side) * (30 + 3 * (i % 2)), .1, (i - 1) * 7, a); G.spawnAt(t, a.x, a.y, a.z, G.zones.squeeze); } G.emit('squeezeround', { f: this, ph: this.phase }); } /* its helpers first, then it goes on itself: nobody has to learn its blows with a robot at his heels */ if (s > TIME.reel && (s > TIME.wait || !G.foes.some(f => f !== this && f.zone === this.zone && !f.dead))) bang(); return; }
  if (st === 'crush') { const k = ease(min(1, max(0, (s - .7) / 1.5))); for (const q of F) { q.st = 'rest'; const x = q.s * (17 - 13.5 * k); go(q, x, 2, Q.head[2], 12); } this.small = k; if (s > 2.3 && !this.did) { this.did = 1; G.emit('squeezecube', { f: this, p: out(...Q.head) }); } if (s > TIME.crush) { this.hp = 0; this.die({ whole: true }); } }
}
export const cast = { squeeze: { kind: { as: 'buzzer', hp: 1500, r: 5.2, h: 9, mid: 0, aim: 0, speed: 0, wash: 700, xp: 700, dmg: 12, heavy: 2, boss: 1, long: 0, fly: 1, tells: 1, title: 'The Squeeze',
  // shots do something only while the eye is open, and never more than up to the next round: that takes a push
  shut: f => f.st !== 'hot', soft(f, k, from, o) { if (f.st !== 'hot') { o.clang = 1; return 0; } const low = f.max * (2 - f.phase) / 3 + 1; o.weak = 1; return min(k, max(0, f.hp - low) / 2); } },
  step, draw() { this.B.on = false; }, more: {
  // right in the eye
  sqStruck(p) { const G = this.G, n = this.hp - this.max * (2 - this.phase) / 3; this.hp = this.phase === 2 ? 1 : this.max * (2 - this.phase) / 3; this.flash = 1; this.spot = null; G.emit('squeezehit', { f: this, p, n, ph: this.phase }); if (this.phase === 2) { this.sqFree(); this.to('crush'); for (const f of G.foes) if (f !== this && f.zone === this.zone && !f.dead) f.hit(9999, null); } else this.to('reel'); },
  sqFree() { for (const q of this.fists) if (q.st === 'stuck') { q.st = 'up'; q.t = 0; } this.mark = null; },
} } };
