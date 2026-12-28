// Dot's board: over the streets, the stairs and the water of the bay. He has it on his back wherever he goes, one button gets it out and puts it away (src/sim/ride.js). And the way back from the rock once the ship is down: G.dawn.course.
// { k: 'ride', p, a }: there is one. { k: 'course', id, p, a, L: [[x, y, z, how near], ...] }: from p he has to come by all of them, one after the other
import * as THREE from 'three'; import { Hover } from '../../sim/hover.js'; import { ride, told } from '../../sim/ride.js'; import { Riding } from '../../gfx/riding.js'; import { state, isRight } from '../dawn_rules.js'; const V3 = THREE.Vector3, { hypot, PI } = Math, UP = new V3(0, 1, 0), SAFE = new V3();
// in the scenes at the end nobody has anything on his back any more. state(G).bare: at the start, until Dot has given it to him
const HOME = new Set(['ending', 'ring', 'kettle', 'things']);
export const mount = G => { const B = state(G).ride, H = G.hero; if (!B || B.rider) return; B.mount(H); G.near = null; G.emit('mount', {}); };
// at the start of the way back: both of them on the rock, looking at the town
export function begin(G) { const S = state(G), C = S.course, B = S.ride; if (!C) return; G.hero.put(C.p.x, C.p.y + .1, C.p.z, C.yaw); B.rider = null; B.pos.copy(C.p); B.yaw = C.yaw; B.vel.set(0, 0, 0); B.up = false; C.i = 0; C.on = true; mount(G); }
// where he has to climb on foot: the tower on the market and the lighthouse, until they are right again, and the carried house
const foot = (G, H) => { const D = state(G), T = G.stack, L = G.lamp, near = (p, r, up) => hypot(H.pos.x - p.x, H.pos.z - p.z) < r && H.pos.y > p.y + up; return !!D.rise || T && !isRight(G, 'market') && near(T.p, 15, 1.5) || L && !isRight(G, 'rock') && near(L.c, 16, 1.5) || !!D.carry?.aboard(H); };
export default {
  id: 'ride',
  ent(G, e) { const S = state(G); if (e.k === 'ride') { S.ride = new Hover(G.ph, new V3(...e.p), (e.a || 0) * PI / 180); return true; } if (e.k === 'course') { S.course = { p: new V3(...e.p), yaw: (e.a || 0) * PI / 180, L: e.L.map(([x, y, z, r]) => ({ p: new V3(x, y, z), r })), i: 0, on: false }; return true; } return false; },
  before(G, dt, I) {
    const S = state(G), H = G.hero, B = S.ride, C = S.course; G.canRide = false; if (!B) return;
    if (C && G.done.has('one') && !G.done.has('chased')) { C.on = true; const q = C.L[C.i]; if (q && hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < q.r) { C.i++; G.emit('passed', { i: C.i, p: q.p }); if (C.i >= C.L.length) { C.on = false; G.done.add('chased'); G.check = G.checks.find(k => k.id === 'bay') || G.check; G.emit('check', { id: 'bay' }); G.emit('chased', {}); } } } else if (C) C.on = false;
    if (G.fight && G.fight === G.zones.bay && !G.fight.inside(H.safe.x, H.safe.z, -1)) { const c = G.checks.find(k => k.id === 'bay'); if (c) { H.safe.copy(c.p); H.safeYaw = c.yaw; } } // whoever falls into the sea during the last fight comes back on the quay, never where the fight holds him over the water
    // the last fight is on foot. And only firm ground, clear of the sea, is a place to come back to
    const arena = G.done.has('chased') && !G.done.has('beat') && !!G.zones.bay?.inside(H.pos.x, H.pos.z, 3), firm = !!B.rider && B.ground > 1.2 && !!G.firm(B.pos.x, B.ground, B.pos.z), was = SAFE.copy(H.safe), yaw = H.safeYaw;
    // the whole town is out of doors: a narrow lane, an eave or the pier is no room, and takes nothing away from him
    B.look = 1; B.in = false;
    ride(G, B, dt, I, { shut: foot(G, H) || arena && (!B.rider || B.ground > 2), keep: G.near?.k === 'part' }); if (B.rider && !firm) { H.safe.copy(was); H.safeYaw = yaw; }
    // he slipped through a gap between two houses: the hill is hollow
    if (B.rider && B.water && !B.up && (S.under = (S.under || 0) + dt) > .25) { S.under = 0; const h = G.ph.ray(B.pos, UP, 70, 2); if (h && h.p.y > 7) { B.pos.copy(H.safe); B.yaw = H.safeYaw; B.vel.set(0, 0, 0); } }
  },
  after(G) { const B = state(G).ride; if (B) told(G, B); },
  make(X) {
    const riding = new Riding(X); return {
      riding, reset() { riding.trail[0].length = riding.trail[1].length = 0; }, leave() { riding.leave(); }, on: { ...riding.on, passed({ p }) { X.snd('tink', p); } },
      tick(dt, G) { const B = state(G).ride; if (!B) return; riding.tick(dt, B, true); if (riding.rocket) riding.rocket.on = !(X.mode === 'scene' && (state(G).bare || HOME.has(X.scene?.id))); },
    };
  },
};
