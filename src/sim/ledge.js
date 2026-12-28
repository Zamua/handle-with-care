// Edges. A low one he steps onto by himself. A high one he catches with both hands and hangs from: forward or jump pulls him up, back or crouch lets go.
import * as THREE from 'three'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2 } = Math, UP = new V3(0, 1, 0), DOWN = new V3(0, -1, 0), a = new V3(), b = new V3();
// hang: from the edge down to his feet. reach: how high over his feet an edge may be. step: up to here he needs no hands. beat: how long he hangs before a stick that is still held forward counts
export const L = { hang: 1.12, reach: 1.85, old: 1.60, step: .9, near: [.38, .55], far: [.72, .88], snap: .10, beat: .28, pull: .46, again: .45 };
// from the middle of his body to where it goes: nothing built between
const open = (H, to, y) => { a.copy(H.pos); a.y += .62; b.copy(to).sub(a); b.y += y; const l = b.length(); return l < .01 || !H.ph.ray(a, b.divideScalar(l).clone(), l, true); };
const flat = n => { const l = hypot(n.x, n.z) || 1; return new V3(n.x / l, 0, n.z / l); }, smooth = x => x * x * (3 - 2 * x);
// an edge in this direction, with room on top and a wall under it. Doors and walls that only keep him in (tag 11) have none
function find(H, dx, dz) {
  const p = H.pos, ph = H.ph; for (const d of [...L.near, ...L.far]) {
    const h = ph.ray(a.set(p.x + dx * d, p.y + L.reach + .02, p.z + dz * d), DOWN, L.reach - .25); if (!h || h.n.y < .8 || h.d < .02 || h.mover?.tag === 11) continue; const up = h.p.y - p.y, far = d > L.near[1] || up > L.old; if (up < .3 || far && up < L.step) continue;
    if (ph.ray(b.copy(h.p).setY(h.p.y + .06).clone(), UP, 1.2)) continue; if (!ph.ray(a.set(p.x + dx * (d + .32), h.p.y + .5, p.z + dz * (d + .32)), DOWN, .7) || ph.ray(b.set(p.x, h.p.y + .5, p.z).clone(), b.set(dx, 0, dz).clone(), d + .32)) continue;
    // a roof or a floor between his head and the edge: he is under it, not beside it
    if (ph.ray(a.set(p.x, p.y + .9, p.z), UP, h.p.y + .5 - p.y - .9)) continue;
    const w = ph.ray(a.set(p.x, h.p.y - .1, p.z), b.set(dx, 0, dz), d + .35); if (!w || w.mover?.tag === 11 || abs(w.n.y) > .4 || -(w.n.x * dx + w.n.z * dz) < .4) continue; return { h, w, up, d, far };
  } return null;
}
// where he would hang, or null when something is in the way of his body or he could as well stand there
function spot(H, { h, w }) {
  // a roof may stick out over its wall: e is the outermost point of what he holds
  const n = flat(w.n), ph = H.ph; let lo = -.12, hi = .4; for (let i = 0; i < 6; i++) { const k = (lo + hi) / 2, r = ph.ray(a.set(w.p.x + n.x * k, h.p.y + .3, w.p.z + n.z * k), DOWN, .45); if (r && abs(r.p.y - h.p.y) < .12) lo = k; else hi = k; }
  const e = new V3(w.p.x + n.x * lo, h.p.y, w.p.z + n.z * lo), p = new V3(e.x + n.x * .28, h.p.y - L.hang, e.z + n.z * .28); if (p.y < (H.lowY ?? -1e9) + .1 || ph.ray(a.set(p.x, h.p.y - .3, p.z), DOWN, L.hang - .25)) return null;
  for (const y of [.35, .8]) { b.set(p.x, p.y + y, p.z); ph.push(b, .28); if (hypot(b.x - p.x, b.z - p.z) > .12) return null; }
  const to = ph.ray(a.set(w.p.x - n.x * .34, h.p.y + .5, w.p.z - n.z * .34), DOWN, .7);
  // nobody pulls himself up through a wall into something hollow
  if (to) { a.set(e.x + n.x * .1, h.p.y + .5, e.z + n.z * .1); b.set(to.p.x - a.x, 0, to.p.z - a.z); const l = b.length(); if (l > .01 && ph.ray(a, b.divideScalar(l).clone(), l)) return null; }
  return { n, p, e, to: to && to.n.y > .8 && abs(to.p.y - h.p.y) < .15 ? to.p.clone() : h.p.clone() };
}
// holes [x, z, r] of a place are there to be dropped into: whoever comes from above does not catch the far side, whoever jumps up from below does
export function ledge(H, I, wl) {
  if (H.edgeT > 0 || H.m?.slam || H.dead || H.lock) return; const go = wl > .3; if (!go && H.strafe) return; const x = go ? I.x / wl : sin(H.yaw), z = go ? I.z / wl : cos(H.yaw);
  for (const t of [0, .45, -.45]) {
    const dx = x * cos(t) + z * sin(t), dz = z * cos(t) - x * sin(t), q = find(H, dx, dz); if (!q || t && q.up < L.step || !go && q.up < L.step) continue; const s = q.up >= L.step ? spot(H, q) : null; if (s && !open(H, s.p, .62)) continue; if (!s && (q.far || t || !go)) continue;
    if (H.holes?.some(([x, z, r]) => hypot(H.pos.x - x, H.pos.z - z) < r) && H.apex > q.h.p.y - .3) continue; const to = s ? s.to : new V3(q.h.p.x + dx * .1, 0, q.h.p.z + dz * .1); to.y = q.h.p.y + .01; if (H.may && !H.may(to)) continue; const m = q.h.mover;
    H.cling = { t: 0, len: s ? L.pull : q.up > .9 ? .36 : .22, from: H.pos.clone(), to, up: q.up, mover: m, at: m?.pos.clone() }; if (s) H.cling.hung = true, H.cling.hold = { t: 0, p: s.p, e: s.e, n: s.n, yaw: H.yaw }; else H.yaw = atan2(dx, dz);
    H.vel.set(0, 0, 0); H.gliding = false; H.m = H.dodge = null; H.kind = 'fall'; H.buf = 0; H.emit('grab', { up: q.up, hang: !!s }); return;
  }
}
export function drop(H, k = 0) { const n = H.cling?.hold?.n; H.cling = null; H.edgeT = L.again; H.leave('fall'); H.jumps = 1; if (n) H.vel.set(n.x * k, 0, n.z * k); }
export function onCling(H, dt, I) {
  const c = H.cling, q = c.hold, p = H.pos; if (I.jump) H.buf = .2; else H.buf = max(0, H.buf - dt);
  // what he holds on to may move, or be gone
  if (c.mover) { const m = c.mover; b.copy(m.pos).sub(c.at); c.at.copy(m.pos); if (!m.on || !H.ph.movers.includes(m) || b.lengthSq() > 1) return drop(H); for (const v of [c.from, c.to, q?.p, q?.e]) if (m.ride) v?.applyMatrix4(m.ride); else v?.add(b); }
  if (q) {
    q.t += dt; H.tAir += dt; const k = smooth(min(1, q.t / L.snap)), yaw = atan2(-q.n.x, -q.n.z); p.lerpVectors(c.from, q.p, k); H.yaw = q.yaw + atan2(sin(yaw - q.yaw), cos(yaw - q.yaw)) * k; if (k < 1) return;
    const on = -(I.x * q.n.x + I.z * q.n.z), low = c.mover && H.ph.ray(a.set(p.x, p.y + .5, p.z), DOWN, .48);
    if (H.lock || H.buf > 0 || low || on > .45 && q.t > L.beat) { c.hold = null; c.t = 0; c.from.copy(p); H.buf = 0; H.emit('pull', {}); } else if (on < -.45 || I.crouch) { H.emit('letgo', {}); drop(H, 2.2); } return;
  }
  c.t += dt; const t = min(1, c.t / c.len), y = smooth(min(1, t / .7)), f = smooth(max(0, (t - .4) / .6)); p.set(c.from.x + (c.to.x - c.from.x) * f, c.from.y + (c.to.y - c.from.y) * y, c.from.z + (c.to.z - c.from.z) * f);
  if (t >= 1) { const go = hypot(I.x, I.z) > .3 ? 3 : .8; H.cling = null; H.st = 'ground'; H.kind = 'run'; H.tGnd = 0; H.jumps = 0; H.gnd = H.floor(.4, .3); H.vel.set(sin(H.yaw) * go, 0, cos(H.yaw) * go); }
}
