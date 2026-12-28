// The points that reel him in (k: 'hook', reel: true), all of them, on the way and on the side: the beam pulls him straight there and he flies on past it. Rules in REEL and onReel (src/sim/hero.js) and reels() (src/sim/game.js), the test is dev/reel.mjs
// still: lifts that no longer go: their floor stays, so that nobody falls where they went up. turned: swing points that became points that reel (p and all else as given here). add: new ones
// a point: len = from how far away, way = [x, z] where he flies on to (he can't take it from beyond), out and up = how fast, pale = the sky behind it is so bright that it needs a dark patch and more size, bend = how far the stick may turn that (a small place to land), from = where he stands when he takes it, onto = where he lands (both for the test only, as is check, where he starts last; from2: he takes it hanging from that swing point)
const point = (id, p, way, from, onto, o = {}) => ({ k: 'hook', reel: true, id, p, way, from, onto, len: 14, ...o });
export const REELS = {
  wood: { still: ['u2', 'lp_west2'], add: [point('g1', [136.4, 22.4, -88.8], [-.3, -.95], [140.2, 12, -84.7], [134.6, 20, -94], { len: 13, out: 6, up: 8.5 }), point('p_boot', [-80.7, 14.8, 98.6], [-.2, -1], [-80, 2.4, 104.3], [-80.8, 12.1, 97.8], { len: 18, out: 4, up: 3, bend: 0, gets: 'boot' }), point('p_spoon', [-20, 28.2, 25.8], [-.6, .8], [-4, 17.5, 18], [-21, 24.2, 27], { len: 22, out: 2, up: 1, bend: 0, gets: 'spoon' })] },   // the first one of all: over the lift of the second tree, a floor under the whole way; p_: to Lost Property
  hall: { still: ['up1', 'up2'], add: [point('g1', [485.6, 14.8, -83], [-1, 0], [490, 4, -83], [481, 12, -83], { out: 5.5, up: 7, check: 'works' }), point('g2', [374.5, 28.9, 38.4], [.05, -1], [372.8, 16.6, 41.8], [374.6, 26.6, 35.6], { out: 7.5, up: 2.5, bend: .1, check: 'lightside', low: 3 })] },   // up to the belts; up to the shelves by the lamp
  snow: { add: [point('g1', [0, 309.8, 55.6], [0, -1], [0, 300, 66.4], [0, 305, 52], { len: 15, out: 7, up: 4, bend: .15, check: 'wagon' })] },   // onto the roofs of the train, beside the crates
  city: { add: [point('g1', [98, 13, 159.6], [1, .2], [89, 4.2, 159.6], 'g2', { out: 9, up: 9, len: 16, check: 'street' }), point('g2', [106.5, 25.4, 164.4], [.3, 1], 'g1', [107, 22.2, 170], { out: 9, up: 4, len: 18, check: 'street' })] },   // two in a row, out of the street up to a roof
  dawn: { turned: { gap: { way: [0, -1], from: [63, 8, -19.6], onto: [63, 3, -39], len: 15, out: 14, up: 8, check: 'pier1' } } },
  // the middle one of a row, or the last: swing, grapple, swing
  cloud: { turned: { h2: { way: [-.98, -.2], from: 'h1', onto: [16, 11, -138], len: 18, out: 18, up: 9, pale: true, check: 'net' } } },
  works: { turned: { k2: { way: [-.1, 1], from: 'k1', onto: 'k3', len: 18, out: 10, up: 6, check: 'rings' } } },
  home: { turned: { hill2: { way: [-.06, -1], from: [-143.2, 43, 56.2], onto: 'hill3', len: 18, out: 12, up: 6, check: 'street' } } },
  ship: { turned: { k2: { way: [-.4, .9], from: 'k1', onto: [-78, 20, -25], len: 18, out: 16, up: 8, check: 'rings' } } },
};
export function reel(id, P) {
  const L = REELS[id]; if (!L || P.fix) return; const still = new Set(L.still), turned = L.turned || {}, less = P.less;
  P.fix = e => e.k === 'lift' && still.has(e.id) ? { ...e, to: [0, 0, 0], sway: [0, 0, 0], bob: 0 } : e.k === 'hook' && turned[e.id] ? { ...e, reel: true, ...turned[e.id] } : e;
  P.more = [...(P.more || []), ...(L.add || [])];
}
