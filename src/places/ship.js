// Stowe's great ship from inside: a maze of rooms taken out of other people's houses. Every move of the journey comes back here once
import rules from './ship_rules.js'; import make, { env } from './ship_make.js'; import { PARTS, all, list } from './ship/parts.js'; import { WHO, NAMES, TALK } from './ship_story.js'; import { carried, worn } from './carry.js';
const { sin, cos } = Math;
export default {
  id: 'ship', dry: true, live: true, boots: true, magnets: true, name: 'The Great Ship', sub: 'Everybody else\'s rooms', first: 'hatch', sea: [-110, -110, 110, 110], floorY: -14, water: { shallow: [.03, .04, .06], deep: [.01, .015, .025], calm: .1 },
  env, make: worn(make), rules: carried(rules, { board: G => G.ship.board }), films: X => Object.assign({}, ...PARTS.map(p => p.films?.(X) || {})), who: { ...WHO, ...all('who') }, names: { ...NAMES, ...all('names') }, talk: { ...TALK, ...all('talk') }, cast: all('cast'), more: list('more'), roam: true, planets: [],
  tough: 3.2, arena: [0, 0, 22.5], clock: '0:03', clockEnd: '0:02', next: 'dawn', boss: 'ship_boss', barge: [0, 900, 0],
  gear: 'ship_gear.bin', models: 'ship_models.bin', also: 'home_models.bin', end: { h: '', back: 'Back to the ship' }, title: { hob: [2, 10.02, 76, Math.PI + .4], fill: [4, 12, 72], cam: (t, tall) => [[5 + sin(t) * .8, 11.8, 81 + cos(t * .8) * .5], [tall ? 0 : -2, 12.4, 70], tall ? 56 : 46] },
  ...Object.assign({}, ...PARTS.map(p => p.place || {})),
  guest: { wrench: { lvl: 4 }, suit: ['boots', 'gloves', 'vest', 'pads'], money: 6200, solder: 9, lvl: 11, cur: 'tacker', open: ['quay', 'ship'], at: { quay: { check: 'light', done: ['end'], said: [], gone: [] } }, said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 4, ammo: 110 }, paint: { lvl: 4, ammo: 18 }, horn: { lvl: 4, ammo: 14 }, phone: { lvl: 3, ammo: 5 }, cables: { lvl: 3, ammo: 60 } } },
};
