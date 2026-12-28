// The points that reel him in (k: 'hook', reel: true), all of them, on the way and on the side: the beam pulls him straight there and he flies on past it. Rules in REEL and onReel (src/sim/hero.js) and reels() (src/sim/game.js), the test is dev/reel.mjs
// still: lifts that no longer go: their floor stays, so that nobody falls where they went up. turned: swing points that became points that reel (p and all else as given here). add: new ones
// a point: len = from how far away, way = [x, z] where he flies on to (he can't take it from beyond), out and up = how fast, from = where he stands when he takes it, onto = where he lands (both for the test only; from2: he takes it hanging from that swing point)
const point = (id, p, way, from, onto, o = {}) => ({ k: 'hook', reel: true, id, p, way, from, onto, len: 14, ...o });
export const REELS = {
  wood: { still: ['u2'], add: [point('g1', [136.4, 22.4, -88.8], [-.3, -.95], [140.2, 12, -84.7], [134.6, 20, -94], { len: 13, out: 6, up: 8.5 })] },   // the first one of all: over the lift of the second tree, a floor under the whole way
};
export function reel(id, P) {
  const L = REELS[id]; if (!L || P.fix) return; const still = new Set(L.still), turned = L.turned || {}, less = P.less;
  P.fix = e => e.k === 'lift' && still.has(e.id) ? { ...e, to: [0, 0, 0], sway: [0, 0, 0], bob: 0 } : e.k === 'hook' && turned[e.id] ? { ...e, reel: true, ...turned[e.id] } : e;
  P.more = [...(P.more || []), ...(L.add || [])];
}
