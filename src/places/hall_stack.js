// House of boxes: the Stacker's tower. He piles big boxes up beside him and shoves the lot over; where it will lie is marked on the floor from the moment he leans back. Whoever shoots it to pieces before that leaves him nothing to push. Rules first, then how it is drawn
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { Many } from '../gfx/model.js';
const V3 = THREE.Vector3, { sin, cos, abs, min, max, hypot, PI } = Math, a = new V3();
export const PILE = { w: 1.7, h: 1.55, scale: 3.1, hp: 55, dmg: 13 };
const all = G => G.piles ??= [];
const drop = (G, s) => { for (const m of s.M) { const i = G.ph.movers.indexOf(m); if (i >= 0) G.ph.movers.splice(i, 1); } s.M.length = 0; };
export function burst(G, s) { const L = all(G), i = L.indexOf(s); if (i < 0) return; L.splice(i, 1); drop(G, s); s.gone = 1; G.emit('pilegone', { s }); }
// one more box on this tower, or the first of a new one
export function place(G, p, yaw, q) {
  if (q?.gone) return q; if (!q) { q = { p: p.clone(), yaw, n: 0, M: [], turns: [], hp: 0, fall: 0, t: G.time }; all(G).push(q); } q.turns.push(((q.n * 7) % 5 - 2) * .07); q.n++; q.t = G.time; q.hp += PILE.hp;
  const m = new Mover('pile', PILE.w, PILE.h, PILE.w, 3); m.glass = true; /* the camera looks through them */ m.pos.set(q.p.x, q.p.y + q.n * PILE.h, q.p.z); m.yaw = q.yaw; m.hurl = q; q.burst = () => burst(G, q); G.ph.movers.push(m); q.M.push(m);
  /* nobody ends up inside a box */
  const H = G.hero, x = H.pos.x - q.p.x, z = H.pos.z - q.p.z, l = hypot(x, z) || 1; if (l < 1.5 && H.pos.y < m.pos.y - .1 && H.pos.y > m.pos.y - PILE.h - 1) { H.pos.x = q.p.x + x / l * 1.6; H.pos.z = q.p.z + z / l * 1.6; } return q;
}
// it goes that way: so many seconds until he pushes, so many until it lies. Marked from now on
export function topple(G, s, w, lead, fall) { if (s.fall || s.gone) return; s.fall = 1e-4; s.dir = w; s.T = lead + fall; s.k0 = lead / s.T; }
export function clear(G) { for (const s of [...all(G)]) burst(G, s); }
export function piles(G, dt, on) {
  if (!G.piles) return; if (!on) { if (G.piles.length) clear(G); return; }
  const H = G.hero; for (const s of [...all(G)]) { if (!s.fall) continue; const S = sin(s.dir), C = cos(s.dir), L = s.n * PILE.h; s.fall += dt / s.T; if (!s.tips && s.fall >= s.k0) { s.tips = 1; drop(G, s); G.emit('piletip', { s }); } s.marks ??= Array.from({ length: s.n + 1 }, () => new V3()); s.marks.forEach((m, i) => { const r = .8 + (i + .4) * PILE.h; m.set(s.p.x + S * r, s.p.y, s.p.z + C * r); G.warn(m, 1.3, min(1, s.fall)); });
    if (s.fall >= 1) { const x = H.pos.x - s.p.x, z = H.pos.z - s.p.z, l = x * S + z * C, o = x * C - z * S; if (!H.dead && !H.lock && l > -.2 && l < L + 1.4 && abs(o) < 1.3 && H.pos.y < s.p.y + 1.5) G.hurt(PILE.dmg, a.set(H.pos.x - S, H.pos.y, H.pos.z - C).clone(), 1.8); G.emit('piledown', { s, p: s.marks[s.n] }); burst(G, s); } }
}
// how far a box leans when that much of the fall is over; e: 0 the lowest, 1 the highest. It starts with a jerk, because he is behind it
export const lean = (k, e) => { const u = min(1, k * (.86 + .28 * e)); return k <= 0 ? 0 : min(PI / 2, u < .3 ? .24 * (u / .3) ** .75 : .24 + ((u - .3) / .7) ** 1.8 * (PI / 2 - .24)); };
const up = new V3(0, 1, 0), c0 = new V3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), M = new THREE.Matrix4(), b = new V3(), c = new V3(), ax = new V3();
export class Piles {
  constructor(R) { this.many = new Many(R, 'parcel', 10); (this.many.mat.defines ??= {}).GIVE = 1; }
  step(G) {
    const m = this.many; m.begin();
    for (const s of G?.piles || []) { const k = s.fall > (s.k0 || 0) ? (s.fall - s.k0) / (1 - s.k0) : 0, S = sin(s.dir || 0), C = cos(s.dir || 0), wob = k ? 0 : (s.wob || 0) * sin(G.time * 6.5), T = G.time - s.t; ax.set(cos(s.dir ?? s.yaw), 0, -sin(s.dir ?? s.yaw));
      // each box leans a little further than the one under it: the tower bends before it goes, and comes down like a whip
      b.copy(s.p); for (let i = 0; i < s.n; i++) { const e = s.n > 1 ? i / (s.n - 1) : 1, w = k ? lean(k, e) : wob * (.25 + e) * .5, h = PILE.w / 2 * (k ? min(1, w * 2.2) : 0), top = i === s.n - 1 ? max(0, 1 - T * 6) : 0; q1.setFromAxisAngle(ax, w); q0.setFromAxisAngle(up, s.yaw + (s.turns[i] || 0)).premultiply(q1);
        a.set(0, 1, 0).applyQuaternion(q1); if (!i && w) { /* the lowest turns about its front edge */ a.set(-S * h, 0, -C * h).applyQuaternion(q1); b.x += S * h + a.x; b.y += a.y; b.z += C * h + a.z; a.set(0, 1, 0).applyQuaternion(q1); } c0.copy(b); c0.y += top * .12; m.add(M.compose(c0, q0, c.set(PILE.scale, PILE.scale * (1 - top * .10), PILE.scale))); b.addScaledVector(a, PILE.h); } }
    m.end();
  }
  dispose() { this.many.dispose(); }
}
