// The rules of the Rust Sea: sails that throw him up, the capstan with its long arms, the ring that climbs its mast while he flies round it. Dennis 2 pushes and does not glide. The last fight is in salvager.js
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { before as salvager } from './salvager.js'; const V3 = THREE.Vector3, UP = new V3(0, 1, 0), { min, max, abs, hypot, PI } = Math;
const state = G => G.rust ??= { folk: [], pads: [], boom: null, end: 0 };
// how hard a sail throws him; how fast a ring that has been lifted comes down again when nobody hangs on it
export const SAIL = 19, SINKS = 5;
export default {
  // the big wrecks far out are only to be looked at: whoever lands on one is brought back, or he would be out there with nothing but water round him
  low(G) { const H = G.hero; return abs(H.pos.x) > 44 && H.st === 'ground' && !H.lock ? 60 : G.floorY; },
  ent(G, e) {
    const S = state(G), p = new V3(...e.p); if (e.k === 'folk') { S.folk.push({ who: e.who, p, yaw: (e.a || 0) * PI / 180 }); return true; }
    if (e.k === 'sail') { S.pads.push({ id: e.id, p, r: e.r, up: e.up || SAIL, t: 9 }); return true; }
    if (e.k === 'boom') { const B = S.boom = { p, len: e.len, w: 2 * PI / e.T, a: 0, L: [0, 1].map(i => { const m = new Mover('rust:boom' + i, i ? 2 * e.len : e.w, .34, i ? e.w : 2 * e.len, 3); m.pos.copy(p); if (i) m.pos.y -= .004; m.spin(UP, 2 * PI / e.T, m.pos); G.ph.movers.push(m); return m; }) }; B.a = 0; return true; }
    return false;
  },
  before(G, dt, I) {
    const S = state(G), H = G.hero; H.has.two = true; salvager(G, dt, I);
    // a press for a ring he is not near enough to yet is no blow: he would drop like a stone
    if (I && (I.melee || I.blow) && H.st === 'air' && G.hooks.some(h => h.p.distanceTo(H.pos) < 30) && (!G.hunted() || !G.ph.floor(H.pos.x, H.pos.y + .4, H.pos.z, 14))) I.melee = I.blow = false;
    for (const q of S.pads) { q.t += dt; if (H.st === 'ground' && !H.lock && !H.dead && abs(H.pos.y - q.p.y) < .4 && hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < q.r) { H.leave('high'); H.jumps = 1; H.shot = false; H.vel.y = q.up; H.pos.y += .05; q.t = 0; G.emit('sailjump', { q }); } }
    if (S.boom) { S.boom.a += S.boom.w * dt; for (const m of S.boom.L) m.turn(dt); }
    // a ring that climbs: as long as he flies round
    for (const h of G.hooks) if (h.mast?.rise) { const M = h.mast; M.y0 ??= h.p.y; h.v ??= new V3(); const on = H.hook?.h === h, y = on ? min(M.y0 + M.rise, h.p.y + M.v * dt * min(1, H.hook.t * 1.5)) : max(M.y0, h.p.y - SINKS * dt * (H.st === 'air' && H.pos.distanceTo(h.p) < 26 ? 0 : 1)); M.full = y > M.y0 + M.rise - 3; M.aims ??= h.aims; h.aims = M.full ? M.aims : null; h.v.set(0, dt > 0 ? (y - h.p.y) / dt : 0, 0); if (on !== M.on) { M.on = on; if (on) G.emit('winch', { h }); } h.p.y = y; }
  },
  after(G, dt) {
    const S = state(G), H = G.hero; for (const f of G.foes) if (f.dead && f.loot) { G.pay(f.mid.clone(), f.loot); f.loot = 0; }
    if (G.zones.salvager?.fin && !H.dead && !S.over) { S.end += dt; if (S.end > 12 && H.st === 'ground') { S.over = true; G.emit('finished', {}); } }
  },
};
