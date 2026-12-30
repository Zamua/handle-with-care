// Weapons that are held and let go. The toaster: while the button is down a mark on the floor shows where it will stand, letting go throws it there. The night light: it charges for as long as the button is down, letting go fires it, straight at what is in the middle of the picture. Nothing helps to aim either of them.
// G.hold: { arm, t: how long, k: how far it is charged (0 to 1), spot: { p, n, T } where the toaster will stand and how long it flies, or null, to: where the light would hit, go: let go }
import { Vector3 as V3 } from 'three'; import { unspin } from './spin.js'; import { ARMS, at, power } from './arms.js'; import { facing } from './tilt.js'; import { shotAt } from './plate.js';
const { min, max, hypot, abs } = Math, a = new V3(), b = new V3(), c = new V3(), UP = new V3(0, 1, 0);
export const HELD = { toast: 1, lamp: 1 }, TOSS = { far: 15, g: 20, out: .22 /* seconds until it leaves his hand */ };
export const full = w => ARMS.lamp.load[w.up[2] ? 1 : 0], force = k => .14 + .86 * k ** 1.5, wide = k => .14 + .34 * k;
// nothing is thrown or fired, nothing is lost
export const unhold = G => { G.hold = null; unspin(G); };
const busy = G => { const H = G.hero; return G.calm || H.dead || H.lock || H.cling || H.hook || H.turn || H.board || H.seat || H.lost || H.chute || H.m && H.m.t < .3; };
// the middle of a robot, as the other shots take it
const mid = (f, out) => out.set(f.mid.x, f.k.fly ? f.pos.y : f.pos.y + f.k.h / 2, f.mid.z);
// from where he looks and where to; beside him, not behind him, so that nothing between the camera and his back counts. Without a camera (tests): from the weapon at what is aimed at
const look = (G, aim, m) => { if (!aim.dir) return { o: m.clone(), d: aim.p.clone().sub(m).normalize() }; const o = aim.eye.clone(), d = aim.dir.clone(); return { o: o.addScaledVector(d, max(0, b.copy(G.hero.pos).sub(aim.eye).dot(d))), d }; };
// a throw that is at p after T seconds
export const lob = (m, p) => { const T = .36 + hypot(p.x - m.x, p.z - m.z) / 24 + max(0, p.y - m.y) * .05; return { T, v: new V3((p.x - m.x) / T, (p.y - m.y) / T + TOSS.g * T / 2, (p.z - m.z) / T) }; };
export const along = (m, v, t, out = new V3()) => out.set(m.x + v.x * t, m.y + v.y * t - TOSS.g * t * t / 2, m.z + v.z * t);
const free = (G, m, p) => { const { T, v } = lob(m, p), n = 7; let q = m.clone(); for (let i = 1; i <= n; i++) { const e = along(m, v, T * i / n); if (i === n) e.y += .25; if (!G.ph.clear(q, e, 2)) return false; q = e; } return true; };
// the place on the floor he looks at, or the nearest to it that he can reach
export function spot(G, aim, m) {
  const H = G.hero, { o, d } = look(G, aim, m), h = G.ph.ray(o, d, 60, 2), p = h ? h.p.clone() : o.clone().addScaledVector(d, 60), low = G.rules?.low?.(G) ?? G.floorY; if (h && h.n.y < .6) p.addScaledVector(h.n, .5);
  const x = p.x - H.pos.x, z = p.z - H.pos.z, l = hypot(x, z), f = min(1, TOSS.far / (l || 1));
  for (let i = 0; i < 7; i++) { const k = f * (1 - i / 6), X = H.pos.x + x * k, Z = H.pos.z + z * k, near = !i && f === 1 && h, y = near ? p.y + .4 : max(H.pos.y, min(p.y, H.pos.y + 3)) + 1.2, q = G.ph.floor(X, y, Z, near ? 5 : 9); if (!q || q.n.y < .7 || q.p.y < low - .1) continue; const g = q.p.clone(), n = q.n.clone(); if (i === 6 || free(G, m, g)) return { p: g, n, T: lob(m, g).T }; }
  return null;
}
// what the middle of the picture lies on: a robot, a wall, or far away
export function sight(G, aim, m) {
  const { o, d } = look(G, aim, m), h = G.ph.ray(o, d, 70, 2); let far = h ? h.d : 70, f = null;
  for (const q of G.foes) { if (q.dead || q.gone) continue; if (q.tilt) { const k = shotAt(q, o, d, far, 0); if (k !== null && k < far) { far = k; f = q; } continue; } mid(q, a).sub(o); const t = a.dot(d); if (t <= 0 || t - q.k.r > far) continue; c.copy(o).addScaledVector(d, t).sub(mid(q, a)); if (hypot(c.x, c.z) < q.k.r && abs(c.y) < q.k.h / 2 + .1 && t < far + q.k.r) { far = t; f = q; } }
  return { p: o.addScaledVector(d, far), f };
}
// true: the weapon in his hand is one of these and is dealt with
export function holdStep(G, dt, I, aim, muzzle) {
  const id = G.cur, w = G.arms[id], H = G.hero, no = busy(G); if (G.hold && (G.hold.arm !== id || no)) unhold(G); if (!HELD[id] || w.ammo <= 0) return false;
  G.due = 0; let q = G.hold; if (!q) { if (!I.fire || no) return true; q = G.hold = { arm: id, t: 0, k: 0, spot: null, to: null, late: 0 }; }
  H.shootT = .55; if (!I.fire) q.go = true; const ready = G.cool <= 0; if (ready && !q.go) q.t += dt;
  if (id === 'toast') q.spot = spot(G, aim, muzzle); else { const was = q.k; q.k = min(1, q.t / full(w)); q.to = sight(G, aim, muzzle); if (q.k === 1 && was < 1) G.emit('lampfull', { p: muzzle.clone() }); }
  if (!q.go || !ready) return true;
  // a short tap while he looks elsewhere: he turns round first
  if (q.late < .07 && !H.rail && b.copy(q.spot?.p || q.to?.p || aim.p).sub(muzzle).setY(0).normalize().dot(facing(H, a)) < .2) { q.late += dt; return true; }
  unhold(G); if (id === 'toast' && !q.spot) { G.emit('dry', { arm: id }); G.cool = .3; return true; }
  G.cool = at(id, 'rate', w.lvl); w.ammo--; G.stats.shots++; (id === 'toast' ? toss : beam)(G, q, w, muzzle); return true;
}
function toss(G, q, w, muzzle) {
  const { p } = q.spot, dmg = power('toast', w); G.emit('tossed', { p }); G.hero.shootT = .95;
  G.later.push([TOSS.out, () => { const m = muzzle.clone(), { T, v } = lob(m, p); G.shots.push({ k: 'toaster', arm: 'toast', p: m.clone(), m, v, T, to: p, t: 0, dmg, r: .2, life: 9, lay: true, yaw: G.hero.yaw }); G.emit('shot', { arm: 'toast', p: m, d: v.clone().normalize(), lvl: w.lvl }); }]);
}
// straight through everybody and every crate in its way, until a wall
function beam(G, q, w, muzzle) {
  const id = 'lamp', H = G.hero, L = w.lvl, k = q.k, m = muzzle.clone(), d = q.to.p.clone().sub(m), r = wide(k), dmg = power(id, w) * force(k), rays = [], met = []; if (d.length() < .6 || d.normalize().dot(facing(H, a)) < -.3) d.copy(facing(H, a));
  const s = new V3(d.z, 0, -d.x).normalize(); for (const f of L > 4 && k === 1 ? [0, -1, 1] : [0]) {
    const e = d.clone().addScaledVector(s, f * .30).normalize(), h = G.ph.ray(m.clone(), e.clone(), ARMS.lamp.reach, 2), len = h ? h.d : ARMS.lamp.reach;
    for (const g of [...G.foes]) { if (g.dead || g.gone) continue; let t = null; if (g.tilt) t = shotAt(g, m, e, len, r); else { const near = (p, R, Y) => { const u = min(len, max(0, a.copy(p).sub(m).dot(e))); a.copy(m).addScaledVector(e, u).sub(p); return hypot(a.x, a.z) < R + r && abs(a.y) < Y + r ? u : null; }; t = near(mid(g, c), g.k.r, g.k.h / 2); if (t === null && g.spot) t = near(g.spot, .4, .4); }
      if (t === null) continue; const p = m.clone().addScaledVector(e, t); met.push({ f: g, p }); G.credit(id, g.hit(dmg * (f ? .6 : 1), H.pos, { arm: id, p, ...(k > .3 && { push: 9 * k, lift: 4 * k }) })); }
    for (const g of [...G.crates]) { if (g.dead) continue; c.set(g.p.x, g.p.y + .46, g.p.z); const t = a.copy(c).sub(m).dot(e); if (t > 0 && t < len + .5 && c.distanceTo(a.copy(m).addScaledVector(e, t)) < .5 + r) G.breakCrate(g, { hot: true }); }
    if (h) G.smash(h.p.clone(), .5, { hot: true });
    rays.push({ d: e, len, n: h?.n.clone() });
  }
  G.emit('laser', { p: m, rays, k, met, lvl: L, r }); G.emit('shot', { arm: id, p: m, d, lvl: L, k });
}
