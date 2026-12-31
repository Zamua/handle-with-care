// The rules of the Twice Works: every rope here runs over a wheel, and what hangs on its other end goes up when Hob hangs on this one: a floor to stand on, a shutter, the next hook. One is let go like a cork, some run round on a chain, and on foot there are belts and stamps.
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { before as control, after as controlled } from './control.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, PI } = Math, a = new V3();
// how fast a rope runs, up while he hangs on it and back when he has let go; how a floor sinks under him; the latch: how long it holds him, how fast it goes, what it gives him at the top; a stamp: when in its round it comes down
export const ROPE = { up: 1.5, back: 5.2, sink: .13, wait: .5 }, PAIR = { go: 2.6, back: 6.2, hold: 6, reach: .5 }, CORK = { wait: .4, acc: 30, v: 13.5, rest: 1.2, back: 7, off: 12.5 }, STAMP = { warn: .9, down: .12, lie: .55, up: .9 };
export const state = G => G.twice ??= { folk: [], ropes: [], pairs: [], corks: [], rings: [], belts: [], stamps: [], gy: null, end: 0 };
const ease = k => k * k * (3 - 2 * k), mover = (G, id, size, p, yaw = 0, tag = 3) => { const m = new Mover('twice:' + id, ...size, tag); m.pos.copy(p); m.yaw = yaw * PI / 180; G.ph.movers.push(m); return m; };
const hook = (G, id, p) => { const h = { p: new V3(...p), len: 6.2, id, reel: false, v: new V3() }; G.hooks.push(h); return h; }, put = (h, x, y, z, dt) => { if (dt > 0) h.v.set((x - h.p.x) / dt, (y - h.p.y) / dt, (z - h.p.z) / dt); if (h.v.lengthSq() > 500) h.v.set(0, 0, 0); h.p.set(x, y, z); };
const lay = (m, x, y, z, dt) => { if (dt > 0) m.vel.set((x - m.pos.x) / dt, (y - m.pos.y) / dt, (z - m.pos.z) / dt); if (m.vel.lengthSq() > 500) m.vel.set(0, 0, 0); m.pos.set(x, y, z); };
export const seat = (r, k, t, o) => { const w = (k / r.n + t / r.T) * 2 * PI; o.set(sin(w) * r.r, r.y - r.tilt * cos(w - r.at), cos(w) * r.r); return w; };
export default {
  ent(G, e) {
    const S = state(G), p = new V3(...e.p); switch (e.k) {
      case 'folk': S.folk.push({ who: e.who, p, yaw: (e.a || 0) * PI / 180, act: e.act }); return true;
      case 'rope': S.ropes.push({ id: e.id, h: hook(G, e.id, e.p), p, sink: e.sink, gate: !!e.gate, q: new V3(...e.q), up: e.up, k: 0, t: 0, m: mover(G, e.id + 'm', e.size, new V3(...e.q), e.yaw) }); { const q = S.ropes.at(-1); q.h.haul = () => q.k < .98 ? 'Hang on' : G.hero.hook?.shot ? '' : 'Swing'; } return true;
      case 'pair': S.pairs.push({ id: e.id, a: hook(G, e.id + 'a', e.p), b: hook(G, e.id + 'b', e.q), p, q: new V3(...e.q), sink: e.sink, up: e.up, k: 0 }); return true;
      case 'cork': S.corks.push({ id: e.id, h: hook(G, e.id, e.p), p, up: e.up, y: 0, v: 0, t: 0, st: 'rest' }); return true;
      case 'ring': { const r = { id: e.id, r: e.r, y: e.p[1], tilt: e.tilt, at: e.at * PI / 180, n: e.n, T: e.T, L: [] }; for (let k = 0; k < e.n; k++) r.L.push(hook(G, e.id + k, (seat(r, k, 0, a), a).toArray())); S.rings.push(r); return true; }
      case 'belt': { const m = mover(G, e.id, e.size, p, e.yaw), w = e.run * PI / 180, v = new V3(sin(w) * e.v, 0, cos(w) * e.v); m.at = () => v; m.belt = v; S.belts.push({ id: e.id, m, v: e.v, run: w, s: 0 }); return true; }
      case 'stamp': S.stamps.push({ id: e.id, p, r: e.r, up: e.up, T: e.T, ph: e.ph, y: e.up, m: mover(G, e.id, [e.r * 1.7, 3, e.r * 1.7], new V3(p.x, p.y + e.up + 3, p.z), e.yaw), hit: false }); return true;
    } return false;
  },
  before(G, dt, I) {
    const S = state(G), H = G.hero, on = H.st === 'ground' ? H.gnd?.mover : null, mine = H.hook?.h; H.has.two = true; if (dt <= 0) return;
    // a press for a hook he is not near enough to yet is no blow
    if (I && (I.melee || I.blow) && H.st === 'air' && (!G.hunted() || !G.ph.floor(H.pos.x, H.pos.y + .4, H.pos.z, 14)) && G.hooks.some(h => !h.low && h.p.distanceTo(H.pos) < 30)) I.melee = I.blow = false;
    // how far down is lost: from where he last stood
    if (H.dead || S.puts !== H.puts) { S.gy = null; S.puts = H.puts; } if (H.dead) ; else if (H.st === 'ground' && !on && !H.lost) S.gy = S.gy === null ? H.pos.y : max(H.pos.y, S.gy - 30 * dt); if (S.gy !== null && H.st === 'ground' && !on && H.pos.y < S.gy - 6) S.gy = H.pos.y; G.floorY = S.gy === null ? -24 : S.gy - 18;
    for (const q of S.ropes) { const his = mine === q.h, stands = on === q.m; if (his && !q.on) G.emit('pulled', { q }); q.on = his; q.t = stands ? q.t + dt : 0; q.k = his ? min(1, q.k + dt / ROPE.up) : max(0, q.k - dt * (stands ? q.t > ROPE.wait ? ROPE.sink : 0 : 1 / ROPE.back)); const e = ease(q.k); if (q.k === 1 && !q.top) G.emit('hauled', { q }); q.top = q.k === 1; put(q.h, q.p.x, q.p.y - q.sink * e, q.p.z, dt); lay(q.m, q.q.x, q.q.y + q.up * e, q.q.z, dt); }
    for (const q of S.pairs) { const A = mine === q.a, B = mine === q.b; if (A && !q.on) G.emit('pulled', { q }); q.on = A; q.k = A ? min(1, q.k + dt / PAIR.go) : max(0, q.k - dt / (B ? PAIR.hold : PAIR.back)); const e = ease(q.k); put(q.a, q.p.x, q.p.y - q.sink * e, q.p.z, dt); put(q.b, q.q.x, q.q.y + q.up * e, q.q.z, dt); q.b.low = !B && q.k < PAIR.reach; }
    for (const q of S.corks) {
      const his = mine === q.h; q.t += dt; if (q.st === 'rest') { if (!his) q.t = 0; else if (q.t > CORK.wait) { q.st = 'go'; q.t = 0; q.v = 0; G.emit('cork', { q }); } } else if (q.st === 'go') { q.v = min(CORK.v, q.v + CORK.acc * dt); q.y = min(q.up, q.y + q.v * dt); if (q.y >= q.up) { q.st = 'top'; q.t = 0; if (his) { H.hook = null; H.leave('double'); H.swung = true; H.jumps = 1; H.shot = false; H.vel.y = CORK.off; G.emit('corkpop', { q }); H.emit('unhook', {}); } } }
      else if (q.st === 'top') { if (q.t > CORK.rest) q.st = 'back'; } else if ((q.y = max(0, q.y - CORK.back * dt)) === 0) { q.st = 'rest'; q.t = 0; } put(q.h, q.p.x, q.p.y + q.y, q.p.z, dt); q.h.low = q.st === 'top' || q.st === 'back';
    }
    for (const r of S.rings) r.L.forEach((h, k) => { const w = seat(r, k, G.time, a); put(h, a.x, a.y, a.z, dt); const d = Math.atan2(sin(w - r.at), cos(w - r.at)); h.low = mine !== h && (d < -.7 || d > 1.5); /* folded up where nobody needs it */ });
    for (const b of S.belts) b.s += b.v * dt;
    for (const q of S.stamps) { const t = (G.time / q.T + q.ph) % 1 * q.T, D = STAMP, d = q.T - D.lie - D.up - D.down, y = t < d ? q.up : t < d + D.down ? q.up * (1 - ((t - d) / D.down) ** 2) : t < d + D.down + D.lie ? 0 : q.up * ease((t - d - D.down - D.lie) / D.up); const x = H.pos.x - q.p.x, z = H.pos.z - q.p.z, under = max(abs(x), abs(z)) < q.r + .2 && abs(H.pos.y - q.p.y) < 2; if (t > d - D.warn && t < d) G.warn(q.p, q.r, 1 - (d - t) / D.warn, 1); if (t >= d + D.down && !q.hit) { q.hit = true; if (under) { G.hurt(9, q.p, 1.2); const l = hypot(x, z) || 1, k = (q.r + .7) / max(abs(x), abs(z), .1); if (l < q.r) { H.pos.x = q.p.x + x * k; H.pos.z = q.p.z + z * k; } } G.emit('stamped', { q, under }); } if (t < d) q.hit = false; q.y = y; q.m.on = y < 2 && t > d + D.down; lay(q.m, q.p.x, q.p.y + y + 3, q.p.z, dt); }
    control(G, dt, I);
  },
  after(G, dt) { for (const f of G.foes) if (f.dead && f.loot) { G.pay(f.mid.clone(), f.loot); f.loot = 0; } controlled(G, dt); },
};
