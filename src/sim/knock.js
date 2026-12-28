// The big round button that only a thrown wrench reaches. It looks the same in every place (bake/bolt.py, src/gfx/knock.js), hangs too high or too far off for a blow, and always does something he sees happen. No drawing in here.
// In `more` of a place: { k: 'knock', id, p: [the middle of its face], a: where it looks, in degrees, like a bolt's }, and what it does, one of
//   opens: <door> · drops: { what: <weapon>, p: [on the ground], from: <how high it hangs>, post: [the foot of the hoist] } · nothing, then the rules of the place ask G.done.has('n:' + id)
// and, for a harder one: way: [x, y, z], T: it goes there and back in T seconds · sec: it stays in for so long only · set: a name, all buttons of that name must be in at once · after: <fight>, dark until that is won · reach: from farther off than the others · big: so many times the size, on a dark board, for one far off before a bright sky
import * as THREE from 'three'; import { Mover } from './phys.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, acos, PI } = Math, a = new V3(), b = new V3(), rad = PI / 180, wrap = d => atan2(sin(d), cos(d));
// reach: from how far he can throw at it, at any level of the wrench · wide: how far off the way he looks it may be, to the side (radians) · r: how near the wrench must come · words: so many he has hit before nothing is said about it any more · down: seconds the cage takes, up: and the lid of it
export const KNOCK = { reach: 16, wide: .52, r: .85, words: 3, down: 1.25, up: 1.1, round: .95 };
export function knock(G, e, x, y, z) {
  const yaw = (e.a || 0) * rad, o = { id: e.id, p: new V3(x, y, z), p0: new V3(x, y, z), yaw, n: new V3(sin(yaw), 0, cos(yaw)), way: e.way && new V3(...e.way), T: e.T || 6, ph: e.ph || 0, sec: e.sec, reach: e.reach, big: e.big || 1, set: e.set, after: e.after, opens: e.opens, post: e.post, t: 0, left: 0, k: 0, in: false, done: G.done.has('n:' + e.id) || !!e.opens && G.done.has('d:' + e.opens) };
  const q = e.drops; if (q) {
    // who has the thing already finds an empty hoist. Who has knocked it down but not taken it finds it on the ground
    const has = !!G.arms[q.what]; if (has) o.done = true; const c = o.cage = { what: q.what, p: new V3(...q.p), from: q.from, foot: new V3(...q.post), y: o.done ? 0 : q.from, lid: o.done ? q.from : 0, st: o.done ? 'open' : 'hung', t: 0 };
    if (!has) { c.pick = { what: q.what, p: c.p.clone().setY(c.p.y + c.y), held: !o.done }; G.pick.push(c.pick); } const m = new Mover('hoist:' + o.id, .34, 6, .34, 11); m.pos.set(c.foot.x, c.foot.y + 6, c.foot.z); G.ph.movers.push(m);
  }
  o.in = o.done; o.k = o.done ? 1 : 0; G.knocks.push(o); return o;
}
const live = (G, o) => !o.done && !o.in && (!o.after || !!G.zones[o.after]?.fin);
export const ready = live;
// which one a throw would go to now: before him, in reach, nothing in between. Up and down does not count, on a phone the view is level
export function mark(G, yaw, from) {
  // somebody who is after him and stands before him comes first
  for (const f of G.foes) if (!f.dead && !f.gone && f.st !== 'sleep' && f.st !== 'work' && f.d < 12 && abs(wrap(atan2(f.pos.x - from.x, f.pos.z - from.z) - yaw)) < .45) return null;
  let best = null, bd = KNOCK.wide; for (const o of G.knocks) if (live(G, o)) { a.copy(o.p).sub(from); const l = a.length(); if (l > (o.reach || KNOCK.reach) || a.dot(o.n) > 0) continue; const d = abs(wrap(atan2(a.x, a.z) - yaw)); if (d < bd && G.ph.clear(from.clone(), b.copy(o.p).addScaledVector(o.n, .25).clone(), 2)) { bd = d; best = o; } } return best;
}
// the one he had before him when he pressed: his arm takes a moment, and one that moves may be behind something by then
export const meant = G => G.aimKnock || (G.wasKnock && G.time - G.wasAt < .4 && live(G, G.wasKnock) ? G.wasKnock : null);
// the wrench has gone from p0 to p1: does it meet one on the way
export function struck(G, p0, p1) {
  for (const o of G.knocks) if (live(G, o)) { a.copy(p1).sub(p0); const l = a.lengthSq(), k = l ? max(0, min(1, b.copy(o.p).sub(p0).dot(a) / l)) : 0; if (b.copy(p0).addScaledVector(a, k).distanceTo(o.p) < KNOCK.r * o.big) { press(G, o); return o; } } return null;
}
export function press(G, o) {
  o.in = true; o.t = 0; o.at = G.time; o.left = o.sec || 0; const all = o.set ? G.knocks.filter(q => q.set === o.set) : [o], full = all.every(q => q.in); G.stats.knocks = (G.stats.knocks || 0) + 1; if (full) for (const q of all) { q.done = true; q.left = 0; G.done.add('n:' + q.id); } G.emit('buttonhit', { o, full, n: all.filter(q => q.in).length, of: all.length });
  if (!full) return; for (const q of all) { if (q.opens) G.later.push([.35, () => G.open(q.opens)]); if (q.cage) { q.cage.st = 'down'; q.cage.t = -.30; } }
}
export function knockStep(G, dt, yaw) {
  const H = G.hero; for (const o of G.knocks) {
    o.t += dt; if (o.way && !o.done) { const k = (1 - cos((G.time / o.T + o.ph) * 2 * PI)) / 2; o.p.copy(o.p0).addScaledVector(o.way, k); }
    if (o.in && !o.done && o.sec && (o.left -= dt) <= 0) { o.in = false; o.left = 0; o.t = 0; G.emit('knockout', { o }); } o.k += ((o.in ? 1 : 0) - o.k) * min(1, dt * (o.in ? 30 : 9));
    const c = o.cage; if (!c || c.st === 'open' || c.st === 'hung') continue; c.t += dt; if (c.t < 0) continue;
    // down: it gives way, falls, and the brake of the winch catches it just over the ground. Whoever stands under it is moved aside
    if (c.st === 'down') { const k = min(1, c.t / KNOCK.down), q = k < .8 ? (k / .8) ** 2 * .94 : .94 + .06 * (1 - (1 - (k - .8) / .2) ** 2); c.y = c.from * (1 - q); if (c.pick) c.pick.p.y = c.p.y + c.y; const dx = H.pos.x - c.p.x, dz = H.pos.z - c.p.z, d = hypot(dx, dz); if (d < KNOCK.round + .4 && c.y < 2.4 && H.pos.y < c.p.y + 1.5) { const s = 7 * dt; H.pos.x += (d > .05 ? dx / d : 0) * s; H.pos.z += (d > .05 ? dz / d : 1) * s; } if (k >= 1) { c.st = 'lid'; c.t = -.18; c.y = 0; G.emit('cagedown', { o }); } }
    else { const k = min(1, c.t / KNOCK.up); c.lid = c.from * k * k * (3 - 2 * k); if (c.pick && c.lid > 1.2) c.pick.held = false; if (k >= 1) { c.st = 'open'; c.lid = c.from; } }
  }
  G.aimKnock = !G.knocks.length || H.dead || H.lock || H.thrown || H.tilt || H.hook || H.rail || H.turn || H.seat || H.board || G.calm ? null : mark(G, yaw, a.copy(H.pos).setY(H.pos.y + .75).clone()); if (G.aimKnock) { G.wasKnock = G.aimKnock; G.wasAt = G.time; }
}
