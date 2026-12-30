// Pell Quay by night: the town of the first level with its lamps out, and the way home through it
import rules, { ridable } from './home_rules.js'; import make, { env } from './home_make.js'; import { PARTS, all, list } from './home/parts.js'; import people from './home_people.js'; import { WHO, NAMES, TALK } from './home_story.js'; import { carried, worn } from './carry.js';
const { sin, cos } = Math;
export default {
  id: 'home', lead: 1, boats: true, deep: true, name: 'Pell Quay', sub: 'By night', first: 'rock', sea: [-210, -175, 130, 130], floor: -2.5, cores: [[-18.6, 3.22, 10.17, -17.52, 9.93, 16.83]], water: { shallow: [.03, .10, .14], deep: [.004, .018, .034] },
  env, make: worn(make), rules: carried(rules, { free: ridable }), films: X => Object.assign({}, ...PARTS.map(p => p.films?.(X) || {})), people, who: { ...WHO, ...all('who') }, names: { ...NAMES, ...all('names') }, talk: { ...TALK, ...all('talk') }, cast: all('cast'), more: list('more'), roam: true,
  tough: 3, arena: [-80.4, 27.3, 13.8], clock: '0:04', clockEnd: '0:03', next: 'ship', boss: 'home_boss', barge: [-70, 92, 20],
  end: { h: '', back: 'Back to the quay' }, title: { hob: [80, 6.22, 44, 2.4], fill: [81, 8.4, 42], cam: (t, tall) => [[83 + sin(t) * .8, 7.6, 40.6 + cos(t * .8) * .5], [tall ? 79 : 77, 7.4, 46], tall ? 52 : 44] },
  planets: [{ at: [-.62, .34, -.50], r: .30, a: [.95, .62, .42], b: [.98, .86, .66], ax: [.35, 1, .25], ring: 1.1, haze: .42 }, { at: [.42, .62, -.5], r: .05, a: [.82, .86, .95], b: [.95, .95, .95], haze: .3 }],
  ...Object.assign({}, ...PARTS.map(p => p.place || {})),
  guest: { wrench: { lvl: 4 }, money: 5600, solder: 9, lvl: 10, cur: 'tacker', open: ['quay', 'home'], at: { quay: { check: 'light', done: ['end'], said: [], gone: [] } }, said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 4, ammo: 110 }, paint: { lvl: 4, ammo: 18 }, horn: { lvl: 4, ammo: 14 }, phone: { lvl: 3, ammo: 5 }, cables: { lvl: 3, ammo: 60 } } },
};
