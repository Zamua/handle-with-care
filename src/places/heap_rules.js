// The rules of the Heap: Dennis 2 pushes and does not glide, hooks travel on their cranes, what the small robots have pinched comes back, and what the second climb is made of: beds that throw him up, baskets that sink under him, a big wheel
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { before as squeeze } from './squeeze.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, PI } = Math;
const state = G => G.heap ??= { folk: [], fires: [], end: 0, pads: [], sinks: [], wheels: [] };
// bed: how hard one throws him, and how long one that is hoisted takes to come up. sink: how long a basket holds still, how fast it goes down, how far, and how fast it comes back
export const BED = { up: 19, rise: 2.6 }, SINK = { wait: .35, v: 3.4, far: 9, back: 5 };
const mover = (G, id, size, p) => { const m = new Mover('heap:' + id, size[0], size[1], size[2], 3); m.pos.copy(p); G.ph.movers.push(m); return m; };
export const cab = (w, k, t, o) => { const a = k * 2 * PI / w.n - t * 2 * PI / w.T; return o.set(w.p.x + cos(a) * w.r, w.p.y + sin(a) * w.r, w.p.z); };
const to = (m, x, y, z, dt) => { if (dt > 0) m.vel.set((x - m.pos.x) / dt, (y - m.pos.y) / dt, (z - m.pos.z) / dt); m.pos.set(x, y, z); if (m.vel.lengthSq() > 400) m.vel.set(0, 0, 0); };
export default {
  // the gorge: whoever has dropped below everything he could stand on is brought back. Its ground comes up again towards the far end and at the sides, so one height for all of it would leave him down there
  low(G) { const H = G.hero, { x, y, z } = H.pos; if (z < 93 || H.lock || H.hook) return G.floorY; return abs(x - 10) > 74 ? 62 : z < 215 ? -3 : z < 300 ? 6 : 13; },
  ent(G, e) {
    const S = state(G), p = new V3(...e.p); if (e.k === 'folk') { S.folk.push({ who: e.who, p, yaw: (e.a || 0) * PI / 180, act: e.act }); return true; } if (e.k === 'fires') { S.fires = e.L.map(p => new V3(...p)); return true; }
    if (e.k === 'bed') { const q = { id: e.id, p, r: e.r, up: e.up || BED.up, after: e.after, k: 1, t: 9 }; if (e.after) { q.k = 0; q.low = e.low; q.m = mover(G, e.id, e.size, p); q.m.pos.y = p.y - e.low; } S.pads.push(q); return true; }
    if (e.k === 'sink') { S.sinks.push({ id: e.id, p, m: mover(G, e.id, e.size, p), t: 0, d: 0, on: false }); return true; }
    if (e.k === 'wheel') { const w = { id: e.id, p, r: e.r, n: e.n, T: e.T, L: [] }; for (let k = 0; k < e.n; k++) w.L.push(mover(G, e.id + k, e.size, cab(w, k, 0, new V3()))); S.wheels.push(w); return true; }
    return false;
  },
  before(G, dt, I) {
    const S = state(G), H = G.hero, on = H.st === 'ground' ? H.gnd?.mover : null, a = new V3(); H.has.two = true; squeeze(G, dt, I);
    // a press for a point he is not near enough to yet is no blow: he would drop like a stone. The press waits for the point (wish in game.js)
    if (I && (I.melee || I.blow) && H.st === 'air' && (!G.hunted() || !G.ph.floor(H.pos.x, H.pos.y + .4, H.pos.z, 14) /* over the gorge a blow is never meant, fight or not */) && G.hooks.some(h => h.p.distanceTo(H.pos) < 30)) I.melee = I.blow = false;
    for (const q of S.pads) { q.t += dt; if (q.after) { if (G.zones[q.after]?.fin && q.k < 1) q.k = min(1, q.k + dt / BED.rise); const e = q.k * q.k * (3 - 2 * q.k); to(q.m, q.p.x, q.p.y - q.low * (1 - e), q.p.z, dt); if (q.k < 1) continue; }
      if (H.st === 'ground' && !H.lock && !H.dead && abs(H.pos.y - q.p.y) < .4 && hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < q.r) { H.leave('high'); H.jumps = 1; H.shot = false; H.vel.y = q.up; H.pos.y += .05; q.t = 0; G.emit('bedjump', { q }); } }
    for (const q of S.sinks) { const his = on === q.m; if (his && !q.on) G.emit('basket', { q }); q.on = his; q.t = his ? q.t + dt : 0; q.d = his ? min(SINK.far, q.d + (q.t > SINK.wait ? min(1, (q.t - SINK.wait) * 3) : 0) * SINK.v * dt) : max(0, q.d - SINK.back * dt * (H.hook || H.st === 'air' ? .6 : 1)); to(q.m, q.p.x, q.p.y - q.d, q.p.z, dt); }
    for (const w of S.wheels) w.L.forEach((m, k) => { cab(w, k, G.time, a); to(m, a.x, a.y, a.z, dt); });
  },
  after(G, dt) {
    const S = state(G), H = G.hero; for (const f of G.foes) if (f.dead && f.loot) { G.pay(f.mid.clone(), f.loot); f.loot = 0; }
    if (G.zones.squeeze?.fin && !H.dead && !S.over) { S.end += dt; if (S.end > 9 && H.st === 'ground') { S.over = true; G.emit('finished', {}); } }
  },
};
