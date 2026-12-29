// From the city on he has the rocket board with him, whatever place he is in: on his back, and under his feet where the place lets him. Two lines in a place: rules: carried(rules, o), make: worn(make). o.free(G): may he ride here and now. o.board(G): the place has a board of its own rules, which is his. o.when(G): only then he has it at all (a place from before he got it)
import * as THREE from 'three'; import { Hover } from '../sim/hover.js'; import { ride, told } from '../sim/ride.js'; import { Riding } from '../gfx/riding.js';
const O = new THREE.Vector3(), board = (G, o) => G.deck ??= Object.assign(o.board?.(G) || new Hover(G.ph, O, 0, null), { mine: true });
export const carried = (rules, o = {}) => ({
  ...rules, deck: G => o.when && !o.when(G) ? null : board(G, o), // there from the first picture on, also in a scene before the first step
  before(G, dt, I) { if (o.when && !o.when(G)) { rules.before?.(G, dt, I); return; } const B = board(G, o); G.canRide = G.owns = G.offer = false; if (!o.board) ride(G, B, dt, I, { shut: !o.free?.(G), never: !o.free }); rules.before?.(G, dt, I); },
  after(G, dt, I) { rules.after?.(G, dt, I); if (G.deck) told(G, G.deck); },
});
// what a place draws, and the board with it. bare(G): scenes in which it would be in the way. What the place returns may still have to be made, so it is added to and not copied
export const worn = (make, bare) => X => {
  const P = make(X), riding = new Riding(X), { tick, leave, reset, on = {} } = P; P.riding = riding; P.on = { ...on }; for (const [k, f] of Object.entries(riding.on)) P.on[k] = on[k] ? e => { on[k](e); f(e); } : f;
  P.tick = (dt, G) => { tick?.call(P, dt, G); const B = G?.rules?.deck?.(G); if (B) riding.tick(dt, B, !bare?.(X, G)); }; P.leave = () => { riding.leave(); leave?.call(P); }; P.reset = () => { reset?.call(P); riding.trail[0].length = riding.trail[1].length = 0; }; return P;
};
