// Round a mast: the beam takes hold of a ring that runs round it, he flies round and round, faster and faster, and letting go flings him off the way he is flying just then. Dennis 2's push makes him faster, higher and flung further.
// A hook with h.mast = { r: how far out he flies, s: which way round if he comes straight at it (1 or -1), turns: how far he has gone round it since he took hold }, h.aims = [[x, y, z], ...]: where one can get to from here. Roughly that way is enough, and the ring lights up (h.mast.hot)
import { Vector3 as V3 } from 'three'; const { sin, cos, min, max, abs, hypot, atan2, PI, exp } = Math, a = new V3();
// w: how fast round (rad/s) without and with the push, get: how soon he is that fast, low: how far under the ring he hangs then, off and up: how hard he is flung, see: how far beside the way to a target still counts (rad), early: so long before it a press waits for it (s), arm: his hands over his feet
export const MAST = { w: [2.45, 3.3], get: 2.4, low: [2.9, 1.7], off: [13.5, 17.5], up: [9.2, 10.6], see: .42, early: .34, arm: 1.1, r: 5 };
const wrap = d => atan2(sin(d), cos(d));
export function grab(H) {
  const q = H.hook, h = q.h, M = h.mast, x = H.pos.x - h.p.x, z = H.pos.z - h.p.z, an = atan2(x, z), r = max(.8, hypot(x, z)), vt = H.vel.x * cos(an) - H.vel.z * sin(an), s = abs(vt) > 1.6 ? Math.sign(vt) : M.s || 1;
  q.mast = { a: an, r, s, w: min(MAST.w[1], max(.7, abs(vt) / max(r, 3))), vy: max(-6, min(6, H.vel.y)) }; M.turns = 0; M.hot = false;
}
// the target he would be flung at now: { to, d: how far beside it he flies, before: it comes up only in a moment }
export function target(H) {
  const q = H.hook, m = q.mast, L = q.h.aims; if (!L?.length) return null; const yaw = m.a + m.s * PI / 2; let best = null;
  for (const t of L) { const d = wrap(atan2(t[0] - H.pos.x, t[2] - H.pos.z) - yaw) * m.s, k = d >= -MAST.see * .8 && d <= MAST.see ? 0 : d > 0 ? d - MAST.see : 9; if (!best || k < best.k) best = { to: t, d, k }; } return best;
}
export function onMast(H, dt, I) {
  const q = H.hook, h = q.h, M = h.mast, m = q.mast, p = H.pos, v = H.vel, c = h.p, n = q.shot ? 1 : 0, was = new V3(p.x, p.y + .62, p.z), x0 = p.x, y0 = p.y, z0 = p.z; q.t += dt; if (q.wait && I.grip) q.wait = false;
  if (I.jump && !q.shot && q.t > .1) { q.shot = true; I.jump = false; m.w = max(m.w, MAST.w[1] * .9); H.emit('jump', { kind: 'long', line: true }); }
  m.w += (MAST.w[n] - m.w) * min(1, dt * MAST.get); m.a += m.s * m.w * dt; m.r += ((M.r || MAST.r) - m.r) * min(1, dt * 2.6); M.turns += m.w * dt / (2 * PI);
  const y = c.y - MAST.arm - MAST.low[n], want = max(-9, min(9, (y - p.y) * 4)); m.vy += (want - m.vy) * min(1, dt * 7); p.set(c.x + sin(m.a) * m.r, p.y + m.vy * dt, c.z + cos(m.a) * m.r); const gx = p.x, gz = p.z; H.whole(was); if (!H.hook) return; if (hypot(gx - p.x, gz - p.z) > .3) { m.s = -m.s; m.a = atan2(p.x - c.x, p.z - c.z); m.w *= .6; } /* something is in the way: back round the other way */
  if (dt > 0) v.set((p.x - x0) / dt, (p.y - y0) / dt, (p.z - z0) / dt); const top = m.w * m.r * 1.4 + 6; if (v.length() > top) v.setLength(top); const yaw = m.a + m.s * PI / 2; H.yaw += wrap(yaw - H.yaw) * min(1, dt * 12);
  const t = target(H); M.hot = !!t && t.k === 0; if (q.t < .15 || !(I.jump || q.off || m.let)) return; if (H.lock || H.dead) return;
  // off he goes. A little too early: he goes round the last bit
  m.let = (m.let || 0) + dt; if (t && t.k > 0 && t.k < m.w * MAST.early && m.let < MAST.early) return;
  const w = t && t.k === 0 ? atan2(t.to[0] - p.x, t.to[2] - p.z) : yaw, s = MAST.off[n]; H.hook = null; M.hot = false; H.leave('double'); H.swung = H.flung = true; H.jumps = 1; H.yaw = w; v.set(sin(w) * s, MAST.up[n], cos(w) * s); H.emit('jump', { kind: 'double' }); H.emit('unhook', {});
}
