// The moves that belong to one of the two Foremen alone: only the rules (src/gfx/foreman.js shows them). f.s is the time in the move, every length is here, the drawing reads the same numbers.
// shake (the Foreman): like a wet dog, and the furniture comes out of the stolen houses on his back. perch (the Night Foreman): a trunk comes down, he is up on it, looks for Hob with his lamp and drops on him. timber: he holds it upright, bites it through and lets it fall. bowl: a log from behind, over his head, and it rolls
import * as THREE from 'three'; import { sweep, thump, ahead } from './hurl.js'; import { wrap } from './hero.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x);
export const SHAKE = { from: .85, every: .19, fly: 1.9, look: 1.15, r: 1.75 }, PERCH = { call: .55, land: .95, jump: 1.15, on: 1.55, off: 2.95, air: .78, rest: .95, r: 3.4, high: 5.2 }, TIMBER = { call: .55, land: .95, grip: 1.25, bite: [1.75, 2.35], push: 3.0, down: 3.65, end: 4.6, far: 4.3, off: 1.2, long: 15, r: 1.5 }, BOWL = { take: .45, go: 1.12, one: 1.75, w: 3.4, v: 10.5, wide: 5, fast: 13, hang: .5 },
  // mow: he takes the trunk he has felled by its end, draws it back and goes round once with it, close over the ground
  MOW = { grip: .42, back: 1.02, go: 1.16, round: 2.0, end: 3.62, again: .46, hold: 4.3, long: 11.5, len: 13, r: .95, high: 1.15 };
const spot = (f, d, w = f.yaw, o = new V3()) => o.set(f.pos.x + sin(w) * d, f.home.y, f.pos.z + cos(w) * d), keep = (f, p, r) => { const z = f.home, x = p.x - z.x, y = p.z - z.z, l = hypot(x, y); if (l > r) { p.x = z.x + x / l * r; p.z = z.z + y / l * r; } return p; };
export function shake(f, dt, face, next, ph) {
  const G = f.G, H = G.hero, n = 7 + ph * 2, E = SHAKE, u = f.s, end = E.from + n * E.every; f.moveV = 0; f.wag = end; if (u < E.from) face(2.6);
  if (u > E.from + f.n * E.every && f.n < n) { const i = f.n++, w = rnd(0, 2 * PI), r = i % 3 ? rnd(2.6, 7) : 0, p = keep(f, new V3(H.pos.x + sin(w) * r + (r ? 0 : H.vel.x * .5), f.home.y, H.pos.z + cos(w) * r + (r ? 0 : H.vel.z * .5)), G.lead ? 17 : 12.5);
    G.lob(f, a.set([-1.6, 1.6, 0][i % 3], 8.6, -1.2), p, 9, E.fly); const q = G.lobs.at(-1); q.item = i % 7; q.r = E.r; }
  if (u > end + E.look) next();
}
// a trunk falls out of the sky and stands
function trunk(f, d, u, E, r) { const G = f.G, T = f.trunk ??= { f, p: spot(f, d), y: 20, tilt: 0, yaw: f.yaw, st: 'fall', cut: 0, len: G.lead && f.st === 'timber' ? MOW.len : 15 }; if (T.st === 'fall') { G.warn(T.p, r, min(1, u / E.land), 1); T.y = max(0, 26 * (1 - ((max(0, u - .25)) / (E.land - .25)) ** 2)); if (u >= E.land) { T.y = 0; T.st = 'up'; thump(G, T.p.clone(), .9); if (hypot(G.hero.pos.x - T.p.x, G.hero.pos.z - T.p.z) < r && G.hero.pos.y < T.p.y + 3) G.hurt(9, T.p.clone(), 1.6); } } return T; }
export function perch(f, dt, face, next, ph) {
  const G = f.G, H = G.hero, E = PERCH, z = f.home, u = f.s; f.moveV = 0;
  if (!f.trunk && !f.did) { const w = atan2(f.pos.x - H.pos.x, f.pos.z - H.pos.z); f.trunk = { f, p: keep(f, spot(f, 4.6, w + .5), 11.5), y: 20, tilt: 0, yaw: w, st: 'fall', cut: 0 }; } const T = f.trunk && trunk(f, 4, u, E, 2.0);
  if (u < E.jump) { face(3.4, atan2(T.p.x - f.pos.x, T.p.z - f.pos.z)); return; }
  // where he hangs: on Hob's side of it, and he turns with him
  if (u < E.off) { f.up = true; const w = f.hw = f.did ? f.hw + max(-1.6 * dt, min(1.6 * dt, wrap(atan2(H.pos.x - T.p.x, H.pos.z - T.p.z) - f.hw))) : atan2(H.pos.x - T.p.x, H.pos.z - T.p.z), to = a.set(T.p.x + sin(w) * 1.5, z.y + E.high, T.p.z + cos(w) * 1.5); if (!f.did) { f.did = 1; f.from = f.pos.clone(); G.emit('bound', { f }); }
    const k = min(1, (u - E.jump) / (E.on - E.jump)); f.pos.lerpVectors(f.from, to, k); f.pos.y += 5 * k * (1 - k); const e = f.yaw; f.yaw = wrap(f.yaw + wrap(w - f.yaw) * min(1, dt * (k < 1 ? 9 : 5))); f.yv = 0; if (k >= 1 && f.did === 1) { f.did = 2; G.emit('clung', { f, T }); } T.lean = f.did > 1 ? sin((u - E.on) * 5) * .05 * max(0, 1 - (u - E.on) * .7) + .05 : 0; T.yaw = w;
    if (u > E.off - .55) { const m = f.mark ??= new V3(); keep(f, ahead(G, E.off + E.air - u, m).setY(z.y), G.lead ? 12.3 : 10.5); G.warn(m, E.r, (u - E.off + .55) / (.55 + E.air), 1); } return; }
  if (f.did < 3) { f.did = 3; f.from = f.pos.clone(); T.st = 'over'; T.t = 0; T.yaw = f.hw + PI; G.emit('bound', { f }); }
  if (T && T.st === 'over') { T.t += dt; T.tilt = min(PI * .62, .05 + 1.6 * T.t * T.t); if (T.t > .95) { T.y -= dt * 22 * (T.t - .8); if (T.t > 1.6) { T.st = 'gone'; f.trunk = null; } } }
  const t = u - E.off; if (t < E.air) { if (t < (G.lead ? .13 : .22)) keep(f, ahead(G, E.air - t, f.mark).setY(z.y), G.lead ? 12.3 : 10.5); G.warn(f.mark, E.r, (t + .55) / (.55 + E.air), 1); f.pos.lerpVectors(f.from, f.mark, t / E.air); f.pos.y += 9 * (t / E.air) * (1 - t / E.air); f.up = true; return; }
  if (f.did === 3) { f.did = 4; f.up = false; f.pos.copy(f.mark); G.emit('pound', { p: f.mark.clone(), k: 1.6 }); sweep(G, f.mark, 4, f.yaw); G.smash(f.mark, 3.4, { hot: true, boss: 1 }); if (hypot(H.pos.x - f.mark.x, H.pos.z - f.mark.z) < E.r && H.pos.y - z.y < 2.2) G.hurt(f.k.dmg * 1.3, f.mark.clone(), 2.6); G.ring(f.mark.clone(), 17, 10 + ph); }
  if (t > E.air + E.rest) { f.from = null; next(); }
}
export function timber(f, dt, face, next, ph) {
  const G = f.G, H = G.hero, E = TIMBER, on = !!G.lead, u = f.s; f.moveV = 0; /* where the place asks for more, he wastes no time over it */ if (on && u > E.land && u < E.push - .6) f.s += dt * .45; const T = f.did > 8 ? f.trunk : trunk(f, E.far, u, E, 2.0); if (!T) { next(); return; }
  /* he stands side on, Hob at his left: one sees him bite, draw back and hit it from behind, and it falls towards Hob */
  if (u < E.push - (on ? .15 : .5)) { const p = ahead(G, on ? min(1, max(0, E.down - u)) : 0); face(u < E.land || on ? 3 : 1.5, atan2(p.x - f.pos.x, p.z - f.pos.z) - E.off); if (T.st === 'up' || u < .4) { spot(f, E.far, f.yaw, T.p); T.yaw = atan2(H.pos.x - T.p.x, H.pos.z - T.p.z); T.yaw = f.yaw + max(.6, min(1.9, wrap(T.yaw - f.yaw))); } } 
  for (const [i, t] of E.bite.entries()) if (u > t && T.cut === i) { T.cut++; G.emit('bitten', { f, T, i }); }
  /* it leans to where it will fall, and that goes with him until he hits it */ if (on && T.st === 'up' && u > E.bite[1] - .3) { const p = ahead(G, max(0, E.down - u)), w = atan2(p.x - T.p.x, p.z - T.p.z); T.yaw = f.yaw + max(.15, min(2.6, wrap(w - f.yaw))); T.lean = .07 * min(1, (u - E.bite[1] + .3) * 2); } if (T.st !== 'up') T.lean = 0;
  if (u > E.bite[on ? 1 : 0] && f.did < 9) { const W = f.along ??= [0, 1, 2, 3, 4].map(() => new V3()), k = min(1, (u - E.bite[on ? 1 : 0]) / (E.down - E.bite[on ? 1 : 0])); W.forEach((p, i) => { p.set(T.p.x + sin(T.yaw) * (2.2 + i * 2.8), f.home.y, T.p.z + cos(T.yaw) * (2.2 + i * 2.8)); G.warn(p, E.r, k); }); }
  if (u > E.push && T.st === 'up') { T.st = 'timber'; G.emit('timber', { f, T }); }
  if (T.st === 'timber') { const k = min(1, (u - E.push) / (E.down - E.push)); T.tilt = PI / 2 * (.2 * k + .8 * k ** 2.4); if (k >= 1) { T.st = 'down'; f.did = 9; const x = H.pos.x - T.p.x, y = H.pos.z - T.p.z, on = x * sin(T.yaw) + y * cos(T.yaw), off = abs(x * cos(T.yaw) - y * sin(T.yaw)); if (on > -1 && on < (T.len || E.long) && off < E.r && H.pos.y - f.home.y < 1.7) G.hurt(f.k.dmg * 1.4, a.copy(T.p).lerp(H.pos, .6).clone(), 2.6); for (const q of [3, 7, 11]) sweep(G, new V3(T.p.x + sin(T.yaw) * q, f.home.y, T.p.z + cos(T.yaw) * q), 3, T.yaw); G.emit('felled', { T, long: T.len || E.long }); } }
  if (T.st === 'down') { const k = u - E.down; T.tilt = PI / 2 - .10 * abs(sin(k * 9)) * max(0, 1 - k * 1.6); }
  if (on && u > E.down + .32) { T.tilt = PI / 2; f.to('mow'); f.n = 0; return; }
  if (u > E.end) { f.trunk = null; G.emit('trunkgone', { T }); }
}
// the felled trunk goes round once, over the ground: jump it. In the last part of the fight it comes back the other way
export function mow(f, dt, face, next, ph) {
  const G = f.G, H = G.hero, E = MOW, T = f.trunk, u = f.s, z = f.home; f.moveV = 0; if (!T) { next(); return; } const e = x => x * x * (3 - 2 * x), put = () => spot(f, E.hold, f.yaw, T.p);
  if (!f.did) { f.did = 1; T.stump ??= T.p.clone(); T.lean = 0; f.w0 = T.yaw; f.y0 = f.yaw; f.u0 = f.n ? u : 0; const w = wrap(atan2(H.pos.x - f.pos.x, H.pos.z - f.pos.z) - T.yaw); f.dir = f.n ? -f.dir : abs(w) < .02 ? 1 : Math.sign(w); }
  const d = f.dir; if (u < E.go) { /* his hands go down to it, then he draws it back, away from where it will go */
    if (u > E.grip && f.did === 1) { f.did = 2; if (T.stump) { G.emit('stumpgone', { p: T.stump }); T.stump = 0; } G.emit('gripped', { f, T }); }
    const u1 = max(f.u0, E.grip * .6), k = e(min(1, (u - f.u0) / (E.back - f.u0))), q = e(max(0, min(1, (u - u1) / (E.back - u1)))); T.yaw = f.w0 - d * .5 * q; f.yaw = f.y0 + wrap(f.w0 - d * .5 + d * .30 - f.y0) * k; put(); T.y = .15 * q; /* where the trunk will come along, from the first moment on */ G.over(f, { c: f.home.y === f.pos.y ? f.pos : a.copy(f.pos).setY(z.y).clone(), w: f.w0 - d * .5, dir: d, r0: E.hold, r1: E.hold + E.long, k: u / E.go }); f.y1 = f.yaw; return; }
  const q = min(1, (u - E.go) / E.round), t0 = T.yaw; if (q < 1) { if (f.did === 2) { f.did = 3; G.emit('mow', { f, T }); } if (q < .93) G.over(f, { c: f.pos, w: f.yaw, dir: d, r0: E.hold, r1: E.hold + E.long, k: 1 }); const k = q < .18 ? q * q / .2952 : q > .82 ? 1 - (1 - q) ** 2 / .2952 : (q - .09) / .82; f.yaw = f.y1 + d * 2 * PI * k; T.yaw = f.yaw - d * .30 * (1 - e(q)); put(); T.y = .15;
    const hit = p => { const x = p.x - T.p.x, y = p.z - T.p.z, on = x * sin(T.yaw) + y * cos(T.yaw), off = abs(x * cos(T.yaw) - y * sin(T.yaw)); return on > -1.5 && on < E.long && off < max(E.r, abs(wrap(T.yaw - t0)) * on * .5 + .35) && p.y - z.y < E.high; };
    for (const i of [4, 8, 11]) G.smash(a.set(T.p.x + sin(T.yaw) * i, z.y + .5, T.p.z + cos(T.yaw) * i), 1.2); if (hit(H.pos)) G.hurt(f.k.dmg, a.copy(T.p).lerp(H.pos, .7).clone(), 2.2); for (const o of G.foes) if (!o.dead && !o.k.boss && hit(o.pos)) o.die({ flat: true }); return; }
  f.yaw = wrap(f.yaw); if (ph > 1 && !f.n) { f.n = 1; f.did = 0; f.s = E.again; return; } if (u > E.end) { f.trunk = null; G.emit('trunkgone', { T }); next(); }
}
export function bowl(f, dt, face, next, ph) {
  const G = f.G, E = G.lead ? { ...BOWL, w: BOWL.wide, v: BOWL.fast } : BOWL, u = f.s; f.moveV = 0; /* the last one he holds up a moment longer */ if (G.lead && ph && f.n === 1 && u > .84 && u < .9) { f.hang = (f.hang || 0) + dt; if (f.hang < E.hang) f.s -= dt; } else f.hang = 0;
  if (G.lead) { const p = ahead(G, max(0, E.go - u) + max(0, f.d - 5.4) / E.v); face(u < E.go - .25 ? 4 : .3, atan2(p.x - f.pos.x, p.z - f.pos.z)); } else face(u < E.go - .3 ? 3 : .3); if (u > E.take && !f.log_ && f.did < 1) { f.did = 1; f.log_ = { p: f.pos.clone(), d: new V3(sin(f.yaw), 0, cos(f.yaw)), w: E.w, y: 0, v: 0, t: 0, spin: 0, st: 'held', f, hit: false, far: 0 }; G.logs.push(f.log_); G.emit('logup', { f }); }
  const q = f.log_; if (q && u < E.go) { q.d.set(sin(f.yaw), 0, cos(f.yaw)); const m = f.lane ??= [0, 1, 2].map(() => new V3()); if (G.lead) G.over(q, { p: spot(f, 6, f.yaw, m[0]), d: q.d, w: q.w, k: (u - E.take) / (E.go - E.take), far: 8 }); else m.forEach((p, i) => G.warn(spot(f, 6 + i * 3.4, f.yaw, p), 1.7, (u - E.take) / (E.go - E.take))); }
  if (q && u >= E.go) { f.log_ = null; q.st = 'roll'; q.v = E.v; q.y = 0; q.free = 1; spot(f, 5.4, f.yaw, q.p); G.emit('logland', { q }); }
  if (u > E.one) { if (++f.n < 2 + min(1, ph)) { f.s = 0; f.did = 0; } else next(); }
}
export const FEATS = { shake, perch, timber, mow, bowl };
