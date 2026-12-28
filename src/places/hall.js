// The storage hall: cold blue air, warm windows, shelves that go up into the dark. A street on a shelf, then a square with three ways off it, one to each bolt of the round door
import { WHO, NAMES, TALK, NEAR } from './hall_story.js'; import films from './hall_film.js'; import rules, { gates } from './hall_rules.js'; import cast from './hall_cast.js'; import look from './hall_make.js'; import * as VAST from './hall_vast.js'; import people from './hall_people.js';
const more = [];
// who lives on the shelves
for (const [who, x, y, z, a, act, id] of [['baker', 429, 30, .3, 0, 'sweep', 'baker'], ['elder', 387.2, 30, -.9, 20, 'lean'], ['child', 410.4, 35.2, -2.2, 60, 'sit'], ['fisher', 434.4, 30, 4.4, 0, 'lean'], ['clerk', 370, 14, -84.6, 180, 'sweep'], ['local', 365.4, 4, -1.6, 10, 'chat'], ['singer', 367, 4, -1.2, -60, 'chat'], ['sailor', 509.6, 30, 61, -90, 'lean']]) more.push({ k: 'folk', who, id, p: [x, y, z], a, act });
more.push(...gates, ...VAST.more);      // always last: a saved game knows crates by their number
export default {
  rides: VAST.rides, recast: VAST.recast,
  cores: Array.from({ length: 12 }, (_, i) => [515.44 + i, 3.5, 72.76, 516.38 + i, 4.24 + i * .588, 75.24]),   // the stairs up to the ship are hollow in the bake
  more, less: () => false,
  id: 'hall', next: 'snow', name: 'The Storage Hall', sub: 'Unit 4118', first: 'room', sea: [-60, -160, 560, 160], water: { shallow: [.03, .04, .06], deep: [.01, .015, .025], calm: .1, mirror: [.2, .25, .35] }, models: 'hall_models.bin', shutter: 'shutter2',
  crateAs: [[448.13, 12, -71.4, 'w'], [428, 4, -9.6, 'w'], [427, 4, 9.8, 'w'], [516.64, 4, 15.3, 'b']],
  tough: 1.9, roam: true, prey: 3, arena: [532, 0, 17.2], boss: 'hall_boss', bossName: 'The Stacker', barge: [140, 400, -190], who: WHO, names: { ...NAMES, ...VAST.NAMES }, people, life: VAST.life, talk: TALK, near: NEAR, films, cast, rules,
  end: { h: 'The street is on a train', back: 'Back to the hall' },
  sells: 'cables',
  guest: { wrench: { lvl: 3 }, suit: ['boots', 'gloves'], money: 5200, solder: 6, lvl: 8, cur: 'tacker', open: ['quay', 'wood', 'hall'], at: { quay: { check: 'light', done: ['end'], said: [], gone: [] }, wood: { check: 'top', done: ['end'], said: [], gone: [] } }, said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 4, ammo: 110 }, paint: { lvl: 3, ammo: 16 }, horn: { lvl: 3, ammo: 12 }, phone: { lvl: 2, ammo: 4 } } },
  ...look,
};
