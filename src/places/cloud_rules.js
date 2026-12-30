// What only Fairweather does: warm air that carries him, a deck that tips, painted scenery that comes and goes, and robots that fall when their balloon bursts.
// Runs without a page. The state lies in G.sky; cloud.js draws it
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { ride } from './cloud_vast.js'; import { strong } from './cloud_strong.js';
const V3 = THREE.Vector3, { min, max, hypot, sin, cos, atan2, random, PI, abs } = Math, clamp = (x, a, b) => min(b, max(a, x));
const sky = G => G.sky ??= { winds: [], gusts: [], flats: [], falls: [], tells: [], tilt: { st: 'level', t: 0, k: 0, x: 1, z: 0, n: 0 }, set: -1, setT: 0 };
export const STAGE = [0, -120], TIP = { calm: 5.5, creak: 1.5, hold: 4.6, back: 1.3, slide: 3.3 };
const fin = (G, id) => !id || G.zones[id]?.fin || G.done.has('z:' + id);
// the deck lets go on one side: everything on it slides down, stands against the ropes, and it comes level again
function tip(G, S, dt) {
  const q = S.tilt, z = G.zones.deck, on = G.fight === z && z?.wave >= 1 && !z.fin; q.t += dt;
  if (q.st === 'level') { q.k = max(0, q.k - dt); if (on && q.t > (q.n ? TIP.calm : 1.6)) { const H = G.hero.pos, w = q.n % 2 ? atan2(z.p.x - H.x, z.p.z - H.z) + (random() - .5) : random() * 6.28; q.x = sin(w); q.z = cos(w); q.st = 'creak'; q.t = 0; q.n++; G.emit('creak', { q }); } }
  else if (q.st === 'creak') { q.k = .10 * min(1, q.t / .3) + .05 * sin(q.t * 9); if (q.t > TIP.creak || !on) { q.st = on ? 'down' : 'back'; q.t = 0; if (on) { G.emit('tip', { q }); if (!G.said.has('c_tilt')) { G.said.add('c_tilt'); G.emit('say', { id: 'c_tilt' }); } } } }
  else if (q.st === 'down') { const u = min(1, q.t / .9); q.k = .1 + .9 * u * u * (3 - 2 * u); if (q.t > TIP.hold || !on) { q.st = 'back'; q.t = 0; q.k0 = q.k; G.emit('level', { q }); } }
  else { const u = min(1, q.t / TIP.back); q.k = (q.k0 ?? q.k) * (1 - u * u * (3 - 2 * u)); if (u >= 1) { q.st = 'level'; q.t = 0; q.k = 0; } }
  const v = q.st === 'level' || q.st === 'creak' ? 0 : TIP.slide * q.k; if (!z) return; const H = G.hero, here = p => abs(p.y - z.p.y) < 1.2 && hypot(p.x - z.p.x, p.z - z.p.z) < 17;
  if (v && H.st === 'ground' && !H.dodge && !H.gnd?.mover && here(H.pos)) { const a = I => I; H.pos.x += q.x * v * dt; H.pos.z += q.z * v * dt; }
  for (const f of G.foes) if (v && f.zone === z && !f.k.fly && f.gnd && here(f.pos)) { const k = f.k.heavy ? .4 : 1, x = f.pos.x + q.x * v * k * dt, y = f.pos.z + q.z * v * k * dt; if (hypot(x - z.p.x, y - z.p.z) < 14.6) { f.pos.x = x; f.pos.z = y; } }
  for (const c of G.crates) { if (!here(c.p)) continue; const w = c.m.vel; w.set(0, 0, 0); if (!v || c.vy) continue; const x = c.p.x + q.x * v * 1.25 * dt, y = c.p.z + q.z * v * 1.25 * dt; if (hypot(x - z.p.x, y - z.p.z) > 15.9 || G.valves.some(o => hypot(x - o.p.x, y - o.p.z) < 2.6 && abs(o.p.y - c.p.y) < 3) || G.crates.some(o => o !== c && abs(o.p.y - c.p.y) < .8 && hypot(o.p.x - x, o.p.z - y) < .95 && (o.p.x - c.p.x) * q.x + (o.p.z - c.p.z) * q.z > 0)) continue; w.set(q.x * v * 1.25, 0, q.z * v * 1.25); c.p.x = c.m.pos.x = x; c.p.z = c.m.pos.z = y; }
}
// painted trees and waves let down from above: something to hide behind, but never for long
function scenery(G, S, dt) {
  if (!S.flats.length) return; const z = G.zones.back, on = G.fight === z && !z.fin, H = G.hero; if (on) { S.setT -= dt; if (S.setT <= 0) { S.set = (S.set + 1) % 2; S.setT = 11; G.emit('scenery', { set: S.set }); if (S.set === 0 && !G.said.has('c_paint2')) G.said.add('c_paint2'); } } else { S.set = -1; S.setT = 1; }
  for (const q of S.flats) { const down = q.set === S.set, y0 = q.y; let to = down ? 0 : 1; q.v = to < q.h ? max(-1.1, q.v - dt * 3) : to > q.h ? min(.9, q.v + dt * 2) : 0;
    let h = clamp(q.h + q.v * dt, 0, 1); if (down && h > 0 && h < .55) G.warn(q.p, 1.9, 1 - h); if (down && q.h > .14 && h <= .2 && under(q, H.pos, .5)) { h = max(h, .2); q.v = 0; }        // it waits for him to step out
    if (q.h > 0 && h === 0) { q.v = 0; G.emit('flatland', { q }); for (const f of G.foes) if (!f.dead && !f.k.fly && under(q, f.pos, f.k.r)) f.pos.z += f.pos.z > q.p.z ? .8 : -.8; } q.h = h; q.m.pos.y = q.p.y + q.tall + h * 15; q.m.on = h < .5;
    // he ran under it at the last moment: it comes down beside him, on the side he is on, and never around him
    const p = H.pos, z = p.z - q.p.z; if (q.m.on && abs(z) < .2 && abs(p.x - q.p.x) < q.w / 2 && p.y < q.m.pos.y - .1 && p.y + 1.2 > q.m.pos.y - q.tall) { p.z = q.p.z + (z < 0 ? -.55 : .55); H.vel.z = 0; } }
}
const under = (q, p, r) => abs(p.x - q.p.x) < q.w / 2 + r && abs(p.z - q.p.z) < .3 + r && p.y < q.p.y + 5 && p.y > q.p.y - 1;
export default {
  ent(G, e) {
    const S = sky(G), p = new V3(...e.p); if (e.k === 'wind') { const by = e.by || (hypot(p.x - 56.4, p.z + 4.6) < .5 ? 'air' : undefined) /* a button starts this one */; S.winds.push({ ...e, by, p, s: by && !G.done.has('d:' + by) && !G.done.has('n:' + by) ? 0 : 1, a: random() * 6 }); return true; } if (e.k === 'gust') { S.gusts.push({ ...e, p }); return true; } if (e.k === 'tell') { S.tells.push({ ...e, p }); return true; }
    if (e.k === 'flat') { const m = new Mover('flat', e.w, e.h, .36, 11); m.pos.set(p.x, p.y + e.h + 15, p.z); m.on = false; G.ph.movers.push(m); S.flats.push({ id: e.id, set: e.set, p, w: e.w, tall: e.h, h: 1, v: 0, m }); return true; }
    return false;
  },
  // how far down he may fall: a good way past the last place he stood, when there is nothing under him
  low(G) { const H = G.hero, S = sky(G), p = H.pos; if (H.lock || H.rail || H.hook || p.y < 0) return G.floorY; if (H.st === 'air' && H.vel.y < -14 && p.y < H.safe.y - 13 && !G.ph.ray(p.clone(), new V3(0, -1, 0), 60, true)) return p.y + 1;
    // the stage is shut until he comes through the curtain
    if (!fin(G, 'back') && G.check?.id !== 'stage' && hypot(p.x - STAGE[0], p.z - STAGE[1]) < 32 && p.y > 39 && p.z > -139) return p.y + 1; return G.floorY; },
  before(G, dt, I) {
    const S = sky(G), H = G.hero, p = H.pos; let up = null;
    for (const w of S.winds) {
      let to = 1; if (w.by) { const o = G.valves.find(o => o.opens === w.by); to = o ? o.k : G.done.has('n:' + w.by) || G.zones.deck?.on || fin(G, 'deck') ? 1 : 0; if (o && o.k >= 1) G.done.add('d:' + w.by); } if (w.beat) { const [T, on, at] = w.beat, u = (G.time / T + at) % 1; to = u < on ? 1 : 0; w.soon = u > 1 - .9 / T; } w.s += clamp(to - w.s, -dt * 1.8, dt * 2.6); w.a += dt * (1.5 + w.s * 17);
      const top = w.p.y + w.h; if (w.s > .2 && p.y > w.p.y - 1 && p.y < top + 1.2 && hypot(p.x - w.p.x, p.z - w.p.z) < w.r + .25) up = max(up ?? -9, min(w.v * w.s, (top - p.y) * 2.4));
    }
    H.wind = up; if (up !== null && H.st === 'air' && H.jumps > 1 && H.gliding) H.jumps = 1;      // the wind gives him his second jump back
    if (H.gliding) for (const g of S.gusts) if (p.y > g.p.y && p.y < g.p.y + g.h && hypot(p.x - g.p.x, p.z - g.p.z) < g.r) { p.x += g.push[0] * dt; p.z += g.push[1] * dt; }
    tip(G, S, dt); scenery(G, S, dt); ride.step(G, dt); strong.step(G, dt, I);
    // no balloon, no flying: down he goes, onto whoever is there
    for (const f of G.foes) { if (f.t === 'floater' && f.dead && !f.fell) { f.fell = true; if (!f.lastHit?.sea) { S.falls.push({ p: f.pos.clone(), v: 1, t: 0, yaw: f.yaw }); G.emit('pop', { p: f.pos.clone() }); } } if (f.t === 'auction' && !f.guard) guard(G, f); }
    for (const q of [...S.falls]) { q.t += dt; q.v += 26 * dt; const y = q.p.y, h = G.ph.ray(q.p.clone(), new V3(0, -1, 0), q.v * dt + .7); q.p.y -= q.v * dt; if (h || q.p.y < 2) { S.falls.splice(S.falls.indexOf(q), 1); if (h) { q.p.y = h.p.y + .3; G.blast(q.p.clone(), 2.7, 46, { push: 8, hero: G.fight?.boss ? 0 : 7 /* not in the middle of the Auctioneer's string */, big: true }); } } }
  },
  after(G) { const H = G.hero; if (!H.dead && !G.fight) for (const s of sky(G).tells) if (!G.said.has(s.id) && fin(G, s.after) && s.p.distanceTo(H.pos) < s.r && G.fits(s)) { G.said.add(s.id); G.emit('say', { id: s.id, s }); } },
};
// while he holds a house before him nothing gets through from the front
function guard(G, f) { f.guard = true; const hit = f.hit; f.hit = function (n, from, o = {}) { if (this.shield && from && abs(Math.atan2(sin(atan2(from.x - this.pos.x, from.z - this.pos.z) - this.yaw), cos(atan2(from.x - this.pos.x, from.z - this.pos.z) - this.yaw))) < 1.15) { G.emit('housed', { f: this, p: o.p }); return 0; } return hit.call(this, n, from, o); }; }
