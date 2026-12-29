// What only happens in the great ship: whole rooms that a bolt brings, and one short ride on the board. All the rest is what the levels before have taught, with their own rules: belts (hall), slides (snow), warm air (cloud), copper that moves or lets go (works), lifts (city).
// Runs without a page. G.ship holds the rooms and the board; ship_make.js draws them
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { Hover } from '../sim/hover.js'; import hall from './hall_rules.js'; import cloud from './cloud_rules.js'; import works from './works_rules.js'; import { Slide, ride, rideAfter } from './snow_rules.js'; import { Elevator } from './city_rules.js'; import shaker from './home/shaker.js'; import { PARTS } from './ship/parts.js'; import { push } from '../sim/ride.js';
const V3 = THREE.Vector3, { sin, cos, min, max, hypot, abs, atan2, PI } = Math, NONE = () => false;
export const state = G => G.ship ??= { rooms: [], board: null, dash: null, lifts: [] };
const sm = k => k * k * (3 - 2 * k);
// a room out of somebody's house: hangs at `from`, comes to p as far as its bolt is turned, over `via` if there is one. Floor, two walls, a roof; open where one walks through. hooks: swing points that hang under it
export class Room {
  constructor(G, e) {
    const [w, h, d] = e.size; this.id = e.id; this.by = e.by; this.to = new V3(...e.p); this.from = new V3(...e.from); this.via = e.via && new V3(...e.via); this.k = G.done.has('r:' + e.by) ? 1 : 0; this.pos = new V3(); this.vel = new V3(); this.hooks = e.hooks || [];
    this.M = [[0, 0, 0, w, .6, d], [-w / 2 + .15, h, 0, .3, h, d], [w / 2 - .15, h, 0, .3, h, d], [0, h + .3, 0, w + .3, .3, d + .3]].map(([x, y, z, a, b, c]) => { const m = new Mover('room:' + e.id, a, b, c, 3); m.at0 = new V3(x, y, z); G.ph.movers.push(m); return m; }); this.put(0);
  }
  at(k, o) { const { from: a, to: b, via: v } = this; k = sm(k); return v ? o.copy(a).multiplyScalar((1 - k) ** 2).addScaledVector(v, 2 * k * (1 - k)).addScaledVector(b, k * k) : o.lerpVectors(a, b, k); }
  put(dt) { const p = this.pos, x = p.x, y = p.y, z = p.z; this.at(this.k, p); if (dt > 0) this.vel.set(p.x - x, p.y - y, p.z - z).divideScalar(dt); for (const m of this.M) { m.pos.copy(p).add(m.at0); m.vel.copy(this.vel); } }
  step(G, dt) {
    const o = G.valves.find(o => o.id === this.by), to = o ? o.k : this.k, was = this.k; this.k += (to - this.k) * min(1, dt * 6); if (to - this.k < .002) this.k = max(this.k, to); this.put(dt); if (was < 1 && this.k >= 1) G.emit('roomhome', { r: this });
    if (this.hooks.length) { this.H ??= this.hooks.map(id => { const h = G.hooks.find(h => h.id === id); return { h, d: h.p.clone().sub(this.to) }; }); for (const { h, d } of this.H) { h.p.copy(this.pos).add(d); h.low = this.k < 1; } }
  }
}
// the corridor bends, so the board goes round the bends by itself while he only goes forward. The more he steers, the less it does
const BEND = [[-60, 63.6], [-44, 74.6], [-22, 84], [0, 87.4], [24, 84], [42, 73], [49, 66]], AHEAD = 11;
// the spot on its middle line AHEAD metres on from p, and in d how far p is from that line
const along = (p, D, o = {}) => {
  let P = D.p, best = 1e9, q = null; // the nearest place on the middle line, and from there on along it
  for (const [i, e] of BEND.entries()) { const ax = i ? BEND[i - 1][0] : P.x, az = i ? BEND[i - 1][1] : P.z, ux = e[0] - ax, uz = e[1] - az, k = max(0, min(1, ((p.x - ax) * ux + (p.z - az) * uz) / (ux * ux + uz * uz))), d = hypot(ax + ux * k - p.x, az + uz * k - p.z); if (d < best) { best = d; q = [i, k]; } }
  let [i, k] = q, left = AHEAD, tx, tz; for (;;) { const ax = i ? BEND[i - 1][0] : P.x, az = i ? BEND[i - 1][1] : P.z, e = BEND[i], l = hypot(e[0] - ax, e[1] - az), r = l * (1 - k); if (r >= left || i === BEND.length - 1) { k = min(1, k + left / l); tx = ax + (e[0] - ax) * k; tz = az + (e[1] - az) * k; break; } left -= r; i++; k = 0; }
  o.x = tx; o.z = tz; o.d = best; return o;
};
const lead = (B, D, I) => {
  const f = I.face ?? B.yaw, s = sin(f), c = cos(f), x = I.z * s - I.x * c, z = I.x * s + I.z * c; if (!B.rider || B.on || B.up || !(z > .3 || B.boost && z > -.25)) return;
  const { x: tx, z: tz } = along(B.pos, D), d = atan2(tx - B.pos.x, tz - B.pos.z) - B.yaw, w = atan2(sin(d), cos(d)); if (abs(w) > 1.6) return; // he has turned round: his own business
  const e = max(-1, min(1, x + max(-1, min(1, -w * 2.4)) * (1 - min(1, abs(x))) ** 2)); I.x = z * s - e * c; I.z = z * c + e * s;
};
// the ride on his own board: he may get on and off anywhere from the landing before the corridor to its other end, where he comes off by himself. HALL: how far to the side of its middle line that reaches, LAND: how far round the start, NEAR: there the action button gets it out too
const NEAR = 4.5, HALL = 6, LAND = 13, within = (p, D, m = 1) => {
  const y = p.y - D.p.y; if (y < -4 || y > 7 || hypot(p.x - D.to.x, p.z - D.to.z) < D.r + m) return false; return along(p, D).d < HALL || y > -1 && hypot(p.x - D.p.x, p.z - D.p.z) < LAND;
}, dash = (G, S, dt, I) => {
  const H = G.hero, B = S.board, D = S.dash; if (!B) return; if (B.rider && H.seat !== B) B.rider = null;
  if (B.rider) { G.owns = true; if (H.dead) B.off(); else if (hypot(B.pos.x - D.to.x, B.pos.z - D.to.z) < D.r) { B.off(true); H.vel.x *= .45; H.vel.z *= .45; G.emit('dashend', {}); } else if (!within(B.pos, D, 0)) B.off(true); if (!B.up && B.rider) { H.safe.copy(B.pos); H.safeYaw = B.yaw; } B.boost = push(B, dt, !!I.fire) && !H.lock; B.drift = !!(I.low || I.crouch); if (B.rider && B.t > .5 && !H.lock) { G.canRide = true; if (I.ride) B.off(B.up); } if (B.rider) lead(B, D, I); I.fire = I.melee = I.throw = I.act = I.ride = I.blow = I.crouch = I.dodge = false; return; }
  B.boost = B.drift = false; B.own(H); if (!within(H.pos, D)) return; G.owns = true; G.offer = !S.rode; if (!(G.canRide = B.ready(H))) return;
  const near = !G.near && hypot(D.p.x - H.pos.x, D.p.z - H.pos.z) < NEAR; if (near) G.near = { k: 'ride', p: D.p }; if (!(I.ride || near && I.act)) return;
  I.act = I.ride = false; B.out(H); if (!B.up) { const q = along(H.pos, D); B.yaw = B.way = atan2(q.x - H.pos.x, q.z - H.pos.z); } S.rode = true; G.offer = false; G.near = null; G.canRide = false; G.emit('mount', {});
};
// has he come as far as this check
const been = (G, id) => G.checks.indexOf(G.check) >= G.checks.findIndex(c => c.id === id);
const init = G => { G.set = true; G.starts = {}; for (const o of G.valves) if (G.done.has('r:' + o.id)) { o.k = 1; o.st = 'done'; o.up = 0; const l = G.lifts.find(l => l.id === o.lift); if (l) l.wound = 1; } };
export default {
  // the glass hall begins only for somebody who has come out of the last fight before it
  held: (G, z) => z.boss && !G.done.has('d:out') || PARTS.some(p => p.held?.(G, z)), wait: (G, z) => PARTS.some(p => p.wait?.(G, z)),
  ent(G, e) {
    const S = state(G); for (const p of PARTS) if (p.ent?.(G, e)) return true;
    if (e.k === 'room') { S.rooms.push(new Room(G, e)); return true; } if (e.k === 'elevator') { const l = new Elevator(G, e); l.by = e.by; S.lifts.push(l); return true; }
    if (e.k === 'board') { const p = new V3(...e.p), yaw = (e.a || 0) * PI / 180; S.board = new Hover(G.ph, p, yaw, null); (S.dash ??= {}).p = p.clone(); S.dash.yaw = yaw; return true; } if (e.k === 'dash') { S.dash = { ...S.dash, to: new V3(...e.to), r: e.r }; return true; }
    if (e.k === 'slide') { const Q = G.snow ??= { slides: [], ice: [], winds: [], men: [], disc: { a: 0, w: 0 }, t: 0 }; Q.slides.push(new Slide(e)); return true; }
    if (e.k === 'belt') return hall.ent(G, e); if (e.k === 'wind' || e.k === 'gust' || e.k === 'tell') return cloud.ent(G, e); return ['wheel', 'plate', 'spin', 'turnhall', 'strip'].includes(e.k) && works.ent(G, e);
  },
  // a long fall with nothing below it is over. Wherever there is a floor he lands and looks for the way up
  low(G) { const H = G.hero, p = H.pos; if (H.lock || H.rail || H.hook || H.tilt) return -14; /* thrown over the banister in the middle of the ballroom's fight: back into it, not on to whatever lies 40 m below */ if (G.fight?.id === 'ball' && p.y < 36) return p.y + 1; return H.st === 'air' && !H.gliding && H.vel.y < -15 && p.y < H.safe.y - 14 && !G.ph.ray(p.clone(), new V3(0, -1, 0), 60, true) ? p.y + 1 : -14; },
  before(G, dt, I) {
    if (!G.set) init(G); const S = state(G), H = G.hero; G.copper ??= []; G.belts ??= []; G.bells ??= []; for (const o of G.valves) if (o.k >= 1 && !G.done.has('r:' + o.id)) { G.done.add('r:' + o.id); G.emit('starts', { id: o.id }); }
    hall.before(G, dt, I); cloud.before(G, dt, I); const B = G.belts; G.belts = []; works.before(G, dt, I); G.belts = B; if (G.snow) { G.snow.t += dt; if (!H.seat) ride(G, G.snow, dt, I); }
    for (const r of S.rooms) r.step(G, dt); for (const l of S.lifts) { l.off = l.by && !(l.by.startsWith('check:') ? been(G, l.by.slice(6)) : G.done.has('r:' + l.by)); if (!l.off) l.step(G, dt); } dash(G, S, dt, I); shaker.before(G, dt, I); /* a jump gets him out of its fists, and when it falls he is free */ for (const p of PARTS) p.before?.(G, dt, I); G.floorY = -14;
  },
  after(G, dt, I) {
    hall.after(G, dt, I); cloud.after(G, dt, I); if (G.snow && !G.hero.seat) rideAfter(G, G.snow, dt);
    for (const p of PARTS) p.after?.(G, dt, I);
  },
};
