// His board: over the streets, the stairs and the water of the bay. He has it on his back wherever he goes, one button gets it out and puts it away (src/sim/ride.js). And the way back from the rock once the ship is down: G.dawn.course.
// { k: 'ride', p, a }: there is one. { k: 'course', id, p, a, L: [[x, y, z, how near], ...] }: from p the buoys show the way by all of them. They only show it: whoever leaves some out is not sent back, and any other way over counts as well (across)
import * as THREE from 'three'; import { Hover } from '../../sim/hover.js'; import { ride, told } from '../../sim/ride.js'; import { Riding } from '../../gfx/riding.js'; import { state, isRight } from '../dawn_rules.js'; const V3 = THREE.Vector3, { hypot, max, PI } = Math, UP = new V3(0, 1, 0), SAFE = new V3();
// in the scenes at the end nobody has anything on his back any more
const HOME = new Set(['ending', 'ring', 'kettle', 'things']);
export const mount = G => { const B = state(G).ride, H = G.hero; if (!B || B.rider) return; B.mount(H); G.near = null; G.emit('mount', {}); };
// at the start of the way back: both of them on the rock, looking at the town
export function begin(G) { const S = state(G), C = S.course, B = S.ride; if (!C) return; G.hero.put(C.p.x, C.p.y + .1, C.p.z, C.yaw); B.rider = null; B.pos.copy(C.p); B.yaw = C.yaw; B.vel.set(0, 0, 0); B.up = false; C.i = 0; C.on = true; S.fresh = false; mount(G); }
// where he has to climb on foot: the tower on the market and the lighthouse, until they are right again, and the carried house
const foot = (G, H) => { const D = state(G), T = G.stack, L = G.lamp, near = (p, r, up) => hypot(H.pos.x - p.x, H.pos.z - p.z) < r && H.pos.y > p.y + up; return !!D.rise || T && !isRight(G, 'market') && near(T.p, 15, 1.5) || L && !isRight(G, 'rock') && near(L.c, 16, 1.5) || !!D.carry?.aboard(H); };
// where the machine wades and waits (engine_make.js draws it there: CLIMB, WAIT), and how near he is to it when it notices him
const WADE = [[8.5, 49.5], [-6.5, 46]], NOTICE = 18, LAG = 25;
const byIt = (p, r = NOTICE) => { const [[x0, z0], [x1, z1]] = WADE, x = x1 - x0, z = z1 - z0, k = Math.min(1, Math.max(0, ((p.x - x0) * x + (p.z - z0) * z) / (x * x + z * z))); return hypot(p.x - x0 - x * k, p.z - z0 - z * k) < r; };
// the last two points of the way over: clear of the pier, straight at the open quay. (dawn.py has the same ones from the next bake on)
const LAST = [[0, 0, 14, 12], [-25, 3.2, 20, 10]], EDGE = -17.5, UP_ = .62;
// at the wall of the quay the board hops up by itself: from the water it looks like a dead end
function hop(G, B, I, dt) {
  const S = state(G), p = B.pos, v = -B.vel.x, near = p.x - EDGE; if ((S.hop = (S.hop || 0) - dt) > 0) { I.held = true; return; } if (!B.rider || B.up || !B.water || p.z < 8 || p.z > 60 || near < -1) { S.lean = 0; return; }
  // sliding along the wall he has no speed towards it: then it counts that he pushes at it for a moment
  S.lean = near < 1.6 && -I.x > .25 ? (S.lean || 0) + dt : 0; if (S.lean < .2 && (v < 1.5 || near > max(1.6, v * UP_))) return;
  const k = v < 1.5 ? 0 : B.vel.z / v; for (const d of [0, .5, 1]) { const x = p.x + (EDGE - 1.5 - p.x) * d; if (G.ph.ray(new V3(x, p.y + .6 + (x < EDGE + .3 ? 3.6 : 0), p.z + (p.x - x) * k), UP, 6, 2)) return; } I.jump = I.held = true; S.hop = .9; S.lean = 0;
}
// ashore on the harbor front, on foot or on the board
const ashore = (H, B) => H.pos.x < -17 && H.pos.x > -62 && H.pos.z > 8 && H.pos.z < 60 && H.pos.y > 2.5 && (B.rider ? !B.up && B.ground > 2 : H.st === 'ground');
// the way over the bay, however he takes it: by the buoys, straight across, on foot over the wreck. S.fresh: the ship has just come down and the scene has not put him on the rock yet (dawn_rules.js)
function across(G, S, C, H, B, dt) {
  if (H.dead || H.lock || G.quiet) return; C.on = true; if (S.fresh) { if (hypot(H.pos.x - C.p.x, H.pos.z - C.p.z) > 12) return; S.fresh = false; } let i = C.i; for (let j = C.i; j < C.L.length; j++) if (hypot(H.pos.x - C.L[j].p.x, H.pos.z - C.L[j].p.z) < C.L[j].r && (C.L[j].p.y < 1 || H.pos.y > 2.5 && H.pos.x < EDGE - 1 /* on the quay, not on the water below it */)) { i = j + 1; break; }
  if (i > C.i) { C.i = i; S.lag = 0; G.emit('passed', { i, p: C.L[i - 1].p }); }
  // on the board he can't do anything out there: he hears at once where to go
  if (B.rider && C.i < 6 && byIt(H.pos, 9) && !S.told) S.lag = LAG;
  if (C.i >= C.L.length || ashore(H, B) || !B.rider && H.st === 'ground' && byIt(H.pos)) { C.i = C.L.length; C.on = false; S.lag = 0; G.done.add('chased'); G.check = G.checks.find(k => k.id === 'bay') || G.check; G.emit('check', { id: 'bay' }); G.emit('chased', {}); }
}
export default {
  id: 'ride',
  ent(G, e) { const S = state(G); if (e.k === 'ride') { S.ride = new Hover(G.ph, new V3(...e.p), (e.a || 0) * PI / 180); return true; } if (e.k === 'course') { S.course = { p: new V3(...e.p), yaw: (e.a || 0) * PI / 180, L: [...e.L.slice(0, -2), ...LAST].map(([x, y, z, r]) => ({ p: new V3(x, y, z), r })), i: 0, on: false }; return true; } return false; },
  before(G, dt, I) {
    const S = state(G), H = G.hero, B = S.ride, C = S.course; G.canRide = G.owns = false; if (!B) return;
    if (C && G.done.has('one') && !G.done.has('chased')) { hop(G, B, I, dt); across(G, S, C, H, B, dt); } else if (C) C.on = false;
    // it comes for him when he is right beside it. Until the fight begins somebody says where to go when he takes his time, three times at most
    if (G.done.has('one') && !G.done.has('beat') && !S.fresh) { if (G.fight || H.lock || H.dead || G.quiet) S.lag = 0; else if ((S.lag = (S.lag || 0) + dt) > LAG && (S.told = (S.told || 0) + 1) <= 3) { S.lag = -LAG; G.emit('say', { id: 'd_chase' }); } G.bossAt = G.done.has('chased') && !B.rider && byIt(H.pos) ? 48 : 0; }
    if (G.fight && G.fight === G.zones.bay && !G.fight.inside(H.safe.x, H.safe.z, -1)) { const c = G.checks.find(k => k.id === 'bay'); if (c) { H.safe.copy(c.p); H.safeYaw = c.yaw; } } // whoever falls into the sea during the last fight comes back on the quay, never where the fight holds him over the water
    // the last fight is on foot. And only firm ground, clear of the sea, is a place to come back to
    const arena = G.done.has('chased') && !G.done.has('beat') && !!G.zones.bay?.inside(H.pos.x, H.pos.z, 3), firm = !!B.rider && B.ground > 1.2 && !!G.firm(B.pos.x, B.ground, B.pos.z), was = SAFE.copy(H.safe), yaw = H.safeYaw;
    // the whole town is out of doors: a narrow lane, an eave or the pier is no room, and takes nothing away from him
    B.look = 1; B.in = false;
    ride(G, B, dt, I, { shut: foot(G, H) || arena && (!B.rider || B.ground > 2), keep: G.near?.k === 'part' }); if (B.rider && !firm) { H.safe.copy(was); H.safeYaw = yaw; }
    // he slipped through a gap between two houses: the hill is hollow
    if (B.rider && B.water && !B.up && !S.tilly?.wild /* she jumps right over him */ && (S.under = (S.under || 0) + dt) > .25) { S.under = 0; const h = G.ph.ray(B.pos, UP, 70, 2); if (h && h.p.y > 7) { B.pos.copy(H.safe); B.yaw = H.safeYaw; B.vel.set(0, 0, 0); } }
  },
  after(G) { const B = state(G).ride; if (B) told(G, B); },
  make(X) {
    const riding = new Riding(X); return {
      riding, reset() { riding.trail[0].length = riding.trail[1].length = 0; }, leave() { riding.leave(); }, on: { ...riding.on, passed({ p }) { X.snd('tink', p); } },
      tick(dt, G) { const B = state(G).ride; if (!B) return; riding.tick(dt, B, true); if (riding.rocket) riding.rocket.on = !(X.mode === 'scene' && HOME.has(X.scene?.id)); },
    };
  },
};
