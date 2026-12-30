// Spin Cycle: the drum of a washing machine. While the button is down it pulls robots in, and whoever is in goes round and round; letting go throws them out one after the other, at the others. With nobody in it, it throws a wet bundle of washing.
// G.spin: { t: how long, L: robots in the drum, by: robots on their way in, k: how full (0 to 1) }. A robot in its power has f.spun: 'in' (being pulled), 'drum' (inside) or 'out' (thrown)
import { Vector3 as V3 } from 'three'; import { ARMS, at, power } from './arms.js'; import { facing } from './tilt.js';
const { min, max, hypot, sin, cos, PI } = Math, a = new V3(), b = new V3(), c = new V3(), UP = new V3(0, 1, 0);
export const SPIN = { see: .62 /* cosine of how far to the side it reaches */, in: 1.15, most: 3.2 /* seconds until it opens by itself */, gap: .10, v: 27, small: .34, tick: .25 };
export const room = w => at('spin', 'hold', w.lvl) + (w.up[2] ? 1 : 0);
const loose = f => !f.dead && !f.gone && !f.k.boss && !f.k.heavy && !f.spun && !f.boxed && f.fold <= 0;
// back on his feet, wherever he is
const free = (G, f, stag = .8) => { f.spun = null; f.shrink = 1; f.leap = false; f.stag = stag; f.gnd = false; f.to('move'); if (f.k.fly) f.gy = null; };
export const unspin = G => { const q = G.spin; if (!q) return; G.spin = null; for (const f of [...q.L, ...q.by]) if (f.spun && f.spun !== 'out') { const H = G.hero; if (f.spun === 'drum') { f.pos.copy(H.pos).addScaledVector(facing(H, a), .9); f.pos.y += .3; G.ph.push(c.copy(f.pos).setY(f.pos.y + .5), f.k.r); f.pos.x = c.x; f.pos.z = c.z; } free(G, f); } };
// true once he holds it: from here on nobody else deals with it
export function spinStep(G, dt, I, aim, m) {
  const w = G.arms.spin, H = G.hero, A = ARMS.spin, d = c.copy(aim.p).sub(m); if (d.length() < .6) d.copy(facing(H, a)); d.normalize(); const dir = d.clone();
  let q = G.spin; if (!q) { if (!I.fire || G.cool > 0) return true; q = G.spin = { t: 0, L: [], by: [], k: 0, tick: 0 }; G.emit('spinon', { p: m }); }
  q.t += dt; H.shootT = .55; const n = room(w), far = at('spin', 'reach', w.lvl), dmg = power('spin', w); q.n = n;
  if (I.fire) {
    // who is before it is pulled off his feet
    if (q.L.length + q.by.length < n) { let best = null, bs = 1e9; for (const f of G.foes) { if (!loose(f)) continue; a.copy(f.mid).sub(m); const l = a.length(); if (l > far + f.k.r) continue; const k = a.dot(dir) / (l || 1); if (k < SPIN.see && l > 2) continue; const s = l * (1.6 - k); if (s < bs && G.ph.clear(m, f.mid.clone(), 2)) { bs = s; best = f; } } if (best) { best.spun = 'in'; best.s = 0; best.leap = false; best.pullT = 0; best.rx = 0; if (best.st === 'sleep') G.rouse?.(best); q.by.push(best); G.emit('sucked', { f: best }); } }
    // heavy ones only shake, and lose a little paint
    if ((q.heavy = (q.heavy || 0) - dt) < 0) { q.heavy = .2; for (const f of G.foes) if (!f.dead && (f.k.heavy || f.k.boss)) { a.copy(f.mid).sub(m); const l = a.length() - f.k.r; if (l < far && a.normalize().dot(dir) > SPIN.see) G.credit('spin', f.hit(dmg * .10, H.pos, { arm: 'spin', p: f.mid.clone() })); } }
  }
  q.by = q.by.filter(f => { if (f.dead || f.spun !== 'in') return false; f.pullT += dt; a.copy(m).addScaledVector(dir, .5).sub(f.mid); const l = a.length(), v = min(24, 5 + f.pullT * 34); if (l < SPIN.in || l < v * dt) { f.spun = 'drum'; q.L.push(f); f.shrink = SPIN.small; G.credit('spin', f.hit(dmg * .25, H.pos, { arm: 'spin' })); G.emit('gulp', { f, n: q.L.length, of: n }); return false; }
    if (f.pullT > 1.6 || !I.fire && l > 4) { free(G, f, .4); return false; } a.multiplyScalar(v * dt / l); f.pos.add(a); f.yaw += dt * 16; f.shrink = min(1, max(SPIN.small, l / 4)); f.vel.set(0, 0, 0); return true; });
  q.k = q.L.length / n; q.L = q.L.filter(f => !f.dead);
  // round and round, before the mouth of it
  const s = a.set(dir.z, 0, -dir.x).normalize().clone(), u = b.crossVectors(dir, s).negate().clone(); q.L.forEach((f, i) => { const w_ = q.t * 15 + i * 2 * PI / max(1, q.L.length), r = q.L.length > 1 ? .34 : .16; f.pos.copy(m).addScaledVector(dir, .42).addScaledVector(s, cos(w_) * r).addScaledVector(u, sin(w_) * r); f.pos.y -= f.k.mid * SPIN.small; f.yaw += dt * 19; f.vel.set(0, 0, 0); });
  if ((q.tick += dt) > SPIN.tick) { q.tick = 0; for (const f of [...q.L]) { const k = min(dmg * .12, f.hp - 1); if (k > 0) G.credit('spin', f.hit(k, H.pos, { arm: 'spin' })); } }
  if (I.fire && q.t < SPIN.most + (q.L.length < n && q.by.length ? .4 : 0)) return true;
  // out with them
  for (const f of q.by) free(G, f, .4); q.by = []; const L = q.L; G.spin = null; G.cool = at('spin', 'rate', w.lvl); w.ammo--; G.stats.shots++;
  if (!L.length) { G.flying.push({ p: m.clone(), v: dir.clone().multiplyScalar(SPIN.v), t: 0, dmg: dmg * .55, r: 2, to: aim.f }); G.emit('shot', { arm: 'spin', p: m.clone(), d: dir, lvl: w.lvl, k: 0 }); return true; }
  const mark = [aim.f, ...G.foes.filter(f => f !== aim.f && !f.dead && !f.spun && a.copy(f.mid).sub(m).normalize().dot(dir) > .5).sort((x, y) => x.mid.distanceTo(m) - y.mid.distanceTo(m))].filter(f => f && !f.dead && !L.includes(f));
  L.forEach((f, i) => { f.spun = 'out'; G.later.push([i * SPIN.gap, () => { if (f.dead) return; const e = dir.clone(), t = mark[mark.length ? i % mark.length : 0]; if (t) e.copy(t.mid).sub(m).normalize(); f.pos.copy(m).addScaledVector(e, .6); f.pos.y -= f.k.mid * .5; G.flying.push({ f, p: f.mid.clone(), v: e.multiplyScalar(SPIN.v), t: 0, dmg, r: at('spin', 'r', w.lvl), to: t }); G.emit('shot', { arm: 'spin', p: m.clone(), d: e.clone().normalize(), lvl: w.lvl, k: 1 }); }]); }); return true;
}
// what is in the air: a robot or a bundle of washing. It goes off at whatever it meets
export function flyStep(G, dt) {
  const L = G.flying; for (let i = L.length - 1; i >= 0; i--) {
    const q = L[i], f = q.f; q.t += dt; if (f?.dead) { L.splice(i, 1); continue; } if (q.to && !q.to.dead && q.t < .8) { a.copy(q.to.mid).sub(q.p).normalize().multiplyScalar(SPIN.v); q.v.lerp(a, min(1, dt * 5)); } else q.v.y -= 11 * dt;
    const l = q.v.length() * dt, h = G.ph.ray(q.p.clone(), a.copy(q.v).normalize().clone(), l + .3); let hit = !!h; q.p.addScaledVector(q.v, h ? max(0, h.d - .35) / (l || 1) * dt : dt); for (const g of G.foes) if (g !== f && !g.dead && !g.spun && g.mid.distanceTo(q.p) < g.k.r + .7) hit = true; if (f) { f.pos.copy(q.p); f.pos.y -= f.k.mid; f.shrink = min(1, SPIN.small + q.t * 4); f.yaw += dt * 14; f.vel.copy(q.v); }
    if (!hit && q.t < 1.5 && q.p.y > G.floorY) continue; L.splice(i, 1); const p = q.p.clone(); G.emit('spinhit', { p, r: q.r, f }); if (f) { free(G, f, .9); f.vel.copy(q.v).multiplyScalar(-.12); f.vel.y = 4; }
    for (const g of [...G.foes]) { if (g.dead || g.spun) continue; const e = g === f ? 0 : max(0, g.mid.distanceTo(p) - g.k.r); if (e > q.r) continue; G.credit('spin', g.hit(q.dmg * (g === f ? .9 : 1 - .4 * e / q.r), p, { arm: 'spin', splash: true, ...(g === f ? {} : { push: 9, lift: 5 }) })); } G.smash?.(p, q.r * .8, { hot: true });
  }
}
