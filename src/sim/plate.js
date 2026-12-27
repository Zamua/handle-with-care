// Robots on copper walls and ceilings. Each of them lives in a frame laid on his plate (f.tilt): his step, a hit and his picture are worked out in there, as on level ground. f.pos and f.vel are always in the world outside of within()
import * as THREE from 'three'; import { Frame, Tilted, facing } from './tilt.js'; const V3 = THREE.Vector3, { sin, cos, atan2 } = Math, a = new V3(), b = new V3(), n0 = new V3();
// the game, as seen from his plate
const view = (G, F, f) => { const V = Object.create(G), H = Object.create(G.hero), said = []; H.pos = F.in(G.hero.pos); H.vel = F.near(G.hero.vel); { const d = F.near(facing(G.hero, a), a); H.yaw = atan2(d.x, d.z); } H.tilt = null; return Object.defineProperties(V, Object.getOwnPropertyDescriptors({ hero: H, ph: F.fph ??= new Tilted(G.ph, F), floorY: -1e9, said, foes: G.foes.map(q => q === f ? f : { o: q, pos: F.in(q.pos), k: q.k, dead: q.dead, t: q.t, st: q.st }),
  emit: (n, d) => { said.push(() => G.emit(n, d)); }, onDead: (q, o) => { said.push(() => G.onDead(q, o)); }, rouse: q => { said.push(() => G.rouse(q)); }, hurt: (n, from, k) => G.hurt(n, from && F.out(from), k), smash: (p, r, o) => G.smash(F.out(p), r, o), busy: t => G.busy(t), held: q => { const w = F.out(q.pos); return G.phones.some(p => p.on && !q.k.boss && p.p.distanceTo(w) < p.r); },
  // straight at his chest, wherever he stands
  fire(q, off, speed, dmg, lead = .4, look = 'bolt') { const s = sin(q.yaw), c = cos(q.yaw), p = F.out(new V3(q.pos.x + off.x * c + off.z * s, q.pos.y + off.y, q.pos.z - off.x * s + off.z * c)), T = G.hero, up = T.tilt ? T.tilt.up : a.set(0, 1, 0), t = p.distanceTo(T.pos) / speed * lead, v = T.pos.clone().addScaledVector(T.vel, t).addScaledVector(up, .62).sub(p).setLength(speed); G.shots.push({ k: look, foe: true, p, v, t: 0, dmg, r: .22, life: 3 }); said.push(() => G.emit('foeshot', { f: q, p, v })); }, lob() { } })); };
export function within(f, fn) {
  const F = f.tilt, G = f.G, z = f.zone, V = f.G = view(G, F, f); f.in = true; F.in(f.pos, f.pos); F.in(f.home, f.home); F.near(f.vel, f.vel); if (z) f.zone = Object.create(z, { box: { value: null }, inside: { value: () => true } });
  try { return fn(V); } finally { f.in = false; F.out(f.pos, f.pos); F.out(f.home, f.home); F.far(f.vel, f.vel); f.G = G; f.zone = z; for (const s of V.said) s(); }
}
// put him on the plate with this normal; yaw as he would face if it were tipped back to the ground
export function mount(f, n) { const F = f.tilt = new Frame(); F.lean(n0.copy(n).normalize(), 9, f.pos, b.set(0, 0, 1)); return f; }
// one step. When his plate lets go he falls like anybody else
export function plateStep(f, dt) {
  if (f.led) return f.led(dt); const F = f.tilt; if (!F || f.k.boss) return f.step(dt); const h = f.gnd && f.G.ph.ray(a.copy(f.pos).addScaledVector(F.up, .4).clone(), n0.copy(F.up).negate().clone(), .9); if (h?.mover && h.mover.mag === false) { const d = F.far(new V3(sin(f.yaw), 0, cos(f.yaw))); f.tilt = null; f.yaw = atan2(d.x, d.z); f.gnd = false; f.stag = 1.2; f.pos.addScaledVector(F.up, f.k.r + .3 + Math.max(0, -F.up.y) * (f.k.h + .3)); f.vel.copy(F.up).multiplyScalar(1.5); return f.step(dt); }
  if (h?.mover?.at && h.mover.sp) f.pos.addScaledVector(h.mover.at(f.pos, b), dt); within(f, () => f.step(dt));
}
// does a shot from p along d (l long) meet him? How far along, or nothing
export function shotAt(f, p, d, l, r) { const F = f.tilt, P = F.in(p), D = F.near(d), M = F.in(f.pos), k = Math.min(l, Math.max(0, (M.x - P.x) * D.x + (M.y + f.k.h / 2 - P.y) * D.y + (M.z - P.z) * D.z)); P.addScaledVector(D, k); return Math.hypot(P.x - M.x, P.z - M.z) < f.k.r + r + .12 && Math.abs(P.y - M.y - f.k.h / 2) < f.k.h / 2 + .22 ? k : null; }
