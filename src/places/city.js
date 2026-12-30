// The city: an island of towers in the low sun after rain, streets full of people and cars that float, and a board to cross it with
import rules from './city_rules.js'; import make, { env } from './city_make.js'; import { PARTS, all, list } from './city/parts.js';
const { sin, abs } = Math;
// crates only where he fights with his weapons, by the swans: with empty hands he can't break any
const less = e => e.k === 'crate' && !(abs(e.p[0] + 46) < 15.5 && abs(e.p[2] + 182) < 15.5);
export default {
  id: 'city', deep: true, far: true, next: 'works', fast: (G, was) => { const B = G.city?.board; return !!B?.rider && B.v > (was ? 5 : 15); }, clock: '0:06', clockEnd: '0:05', name: 'Overmuch', sub: 'Everyone is in a hurry', first: 'roof', sea: [-520, -520, 520, 520], water: { shallow: [.20, .42, .46], deep: [.05, .16, .24], calm: .8 }, gear: 'city_gear.bin', also: 'wood_models.bin', swap: { leaves: 'citysigns' }, env, make, rules, films: X => Object.assign({}, ...PARTS.map(p => p.films?.(X) || {})), who: all('who'), names: all('names'), talk: all('talk'), near: all('near'), cast: all('cast'), more: list('more'), less,
  barge: [260, 330, -520], vanAt: [0, -40, 0, 0],
  tough: 3, lead: 1, arena: 16, floorY: .25, roam: true, models: 'city_models.bin', planets: [], end: { sky: true, h: 'The clock goes again', back: 'Back to the city' },
  title: { hob: [58.4, 4.2, 60, 2.6], fill: [59.4, 6.2, 62], cam: (t, tall) => [[57.2 + sin(t) * .5, 5.5, 64.6], [tall ? 60 : 62 + sin(t * .7) * .4, 7.6, 40], tall ? 58 : 50] },
  // a visit by link shows the city as it is after the story, so that nothing is given away
  guest: { check: 'street', done: ['met:dot', 'c6:asked', 'c6:table', 'part:wheel', 'park:met', 'park:swan', 'z:park1', 'part:pendulum', 'g:loose', 'g:butter', 'part:hand', 'tower:in', 'd:clock-wheel', 'd:clock-pendulum', 'd:clock-hand', 'struck', 'towed', 'z:tower', 'beat', 'end'], wrench: { lvl: 4 }, suit: ['boots', 'gloves', 'vest', 'pads'], money: 5200, solder: 9, lvl: 9, cur: 'tacker', open: ['quay', 'wood', 'hall', 'snow', 'cloud', 'city'], at: { quay: { check: 'light', done: ['end'], said: [], gone: [] } }, said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 4, ammo: 110 }, paint: { lvl: 3, ammo: 18 }, horn: { lvl: 3, ammo: 14 }, toast: { lvl: 1, ammo: 12 } } },
  ...Object.assign({}, ...PARTS.map(p => p.place || {})),
};
