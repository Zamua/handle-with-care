// Pell Quay just before sunrise: everybody comes home. The last level
import rules from './dawn_rules.js'; import make from './dawn_make.js'; import { env } from './dawn_light.js'; import { PARTS, all, list } from './dawn/parts.js'; import people from './dawn_people.js'; import { WHO, NAMES, TALK } from './dawn_story.js'; import * as HILL from './quay_hill.js'; import front from './quay_front.js';
const { sin, cos, hypot } = Math, FLOOR = [-35.5, 33, 16], off = e => e.k !== 'lost' && !(e.p[1] < 6 && hypot(e.p[0] - FLOOR[0], e.p[2] - FLOOR[1]) < FLOOR[2] + 2);
export default {
  id: 'dawn', deep: true, name: 'Pell Quay', sub: 'First light', first: 'quay', sea: [-210, -175, 130, 130], floor: -2.5, water: { shallow: [.20, .22, .28], deep: [.05, .07, .13] }, gear: 'dawn_gear.bin',
  env, make, rules, films: X => Object.assign({}, ...PARTS.map(p => p.films?.(X) || {})), people, who: { ...WHO, ...all('who') }, names: { ...NAMES, ...all('names') }, talk: { ...TALK, ...all('talk') }, cast: all('cast'), more: [...HILL.more, ...front.more].filter(off).concat(list('more')), rooms: HILL.rooms, roam: true, live: true,
  cores: [[-69.97, 10.1, -10.45, -69.62, 18, -4.95]],   // the crack between two stacks of containers, too narrow for him
  tough: 3.3, arena: FLOOR, clock: '0:02', clockEnd: '7:00', next: null, boss: 'dawn_boss', barge: [30, 60, 20],
  stays: true, // once it is over the place stays open as it is, and he can go on walking in it
  end: { h: '', back: 'Back to the quay' }, title: { hob: [-23, 3.22, 30, 1.2], fill: [-21, 5.4, 32], cam: (t, tall) => [[-19 + sin(t) * .8, 4.8, 33 + cos(t * .8) * .5], [tall ? -23.6 : -25, 4.5, tall ? 29.4 : 27.4], tall ? 52 : 44] },
  planets: [{ at: [-.62, .34, -.50], r: .30, a: [.95, .62, .42], b: [.98, .86, .66], ax: [.35, 1, .25], ring: 1.1, haze: .55 }],
  ...Object.assign({}, ...PARTS.map(p => p.place || {})), boats: true, lend: [...new Set(list('lend'))], // model files of other levels that a part needs
  guest: { wrench: { lvl: 5 }, money: 6400, solder: 9, lvl: 12, cur: 'tacker', open: ['quay', 'dawn'], at: { quay: { check: 'light', done: ['end'], said: [], gone: [] } }, said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 5, ammo: 110 }, paint: { lvl: 4, ammo: 18 }, horn: { lvl: 4, ammo: 14 }, phone: { lvl: 4, ammo: 5 }, cables: { lvl: 4, ammo: 60 } } },
};
