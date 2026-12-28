// What only happens in the last level: three places one after the other, then the ship comes down, then the way back over the bay, then the last fight. No drawing in here, it runs in node too.
// How far the story is stands in G.done: 'lit:market', 'lit:hill', 'lit:rock' (a place is all right again; whoever finishes one calls right(G, id, p)), 'one' (the ship is down), 'chased' (he is back at the harbor front, or at the machine), then as everywhere 'z:bay', 'beat', 'end'
import { PARTS } from './dawn/parts.js'; import { state as town } from './home_rules.js';
export const SPOTS = ['market', 'hill', 'rock'], state = G => { town(G); return G.dawn ??= { ride: null, course: null }; };
export const isRight = (G, id) => G.done.has('lit:' + id), allRight = G => SPOTS.every(id => isRight(G, id));
// a place waits until the one before it is all right again. What an older game has begun out of turn goes on
export const due = (G, id) => { const i = SPOTS.indexOf(id); return i < 1 || isRight(G, SPOTS[i - 1]) || G.zones[id]?.fin; };
export function right(G, id, p) { if (isRight(G, id)) return; G.done.add('lit:' + id); G.emit('lamps', { id, p }); }
// how light it is, 0 to 1: a step for every place, more when the ship is down, more after the fight. The sun itself comes in the last scene
export const light = G => G.done.has('end') ? 1 : G.done.has('beat') ? .72 : G.done.has('one') ? .46 : SPOTS.filter(id => isRight(G, id)).length * .12;
export default {
  ent(G, e) { const S = state(G); if (e.k === 'districts') { S.districts = e.L; return true; } for (const p of PARTS) if (p.ent?.(G, e)) return true; return false; },
  held(G, z) { return !due(G, z.id) || z.id === 'bay' && (!G.done.has('chased') || !!G.hero.seat) || PARTS.some(p => p.held?.(G, z)); },
  // a spot that a fall takes him back to, if a part has one that is not firm ground
  perch(G) { for (const p of PARTS) { const q = p.perch?.(G); if (q) return q; } return null; },
  low(G) { for (const p of PARTS) { const y = p.low?.(G); if (y !== undefined) return y; } return G.floorY; },
  before(G, dt, I) { const S = state(G); if (allRight(G) && !G.done.has('one') && !G.fight) { S.wait = (S.wait ?? 3.2) - dt; if (S.wait <= 0 && G.hero.st === 'ground' && !G.hero.lock && !G.hero.dead && !G.hero.seat) { G.done.add('one'); S.fresh = true; G.emit('shipdown', {}); }
      // he rides about and waits for something to happen: the board puts him down where there is firm ground
      else if (S.wait < -5 && G.hero.seat === S.ride && S.ride?.rider && !G.hero.lock && !S.ride.up && !S.ride.on && S.ride.ground > 2 && S.ride.v < 14) S.ride.off(); } for (const p of PARTS) p.before?.(G, dt, I); },
  after(G, dt, I) { for (const p of PARTS) p.after?.(G, dt, I); },
};
// what the drawing of a figure asks the game for, when it is not one of the game's own foes
export const mild = G => ({ G, hero: G.hero, ph: G.ph, foes: [], zones: G.zones, emit() { } });
