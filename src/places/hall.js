// The storage hall: cold blue air, warm windows, shelves that go up into the dark. A small daylight at the far end
import { WHO, NAMES, TALK, NEAR } from './hall_story.js'; import films from './hall_film.js'; import rules from './hall_rules.js'; import cast from './hall_cast.js'; import look from './hall_make.js';
const YB = 29.4;
// crates off the path and small finds that are not in the baked file: x, y, z, the lowest two and the one on top
const HEAPS = [[1.4, 30, -5.6, 'wwa'], [21, 30, -1.4, 'ww'], [24.5, 30, 0, ''], [40.6, 30, 5.4, 'wm'], [56.4, 30, -5.4, 'wwa'], [63.4, 30, -5.2, 'ww'], [99, YB, -5.6, 'wwm'], [126.4, YB, -5.6, 'wws'], [126.4, YB, 5.8, 'ww'], [204, YB, 5.4, 'wm'], [290, 12, -14, 'wwa'], [290, 12, 14, 'mw'], [385.4, 14, 5.4, 'wwm'], [446, 21.6, 4.8, 'ww'], [472, 28.4, 3.4, 'wa'], [516, 4, -14, 'was'], [516, 4, 14, 'aws'], [544, 4, -14.6, 'saw'], [544, 4, 14.6, 'was'], [530, 4, 16.6, 'aa']];
const more = HEAPS.flatMap(([x, y, z, t], i) => { const a = i * 1.3, c = Math.cos(a) * .47, d = Math.sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, y + .92, z] : [x + (j ? c : -c), y, z + (j ? d : -d)] })); });
for (const [id, ...p] of [['h_bag', -15.6, 24, -5.6], ['h_skate', 36, 35.2, 0], ['h_cake', 122.6, 34.0, -4.6], ['h_bowl', 11.6, 30, -.6], ['h_cup', 60.4, 30.92, -4.6], ['h_socks', 187.2, YB, -11.8], ['h_alarm', 300, 12, 14.4], ['h_cat', 397.4, 17.8, -3.6], ['h_boat', 451.4, 23.3, 1.8], ['h_key', 463.4, 26.7, 4.8], ['h_glove', 491.4, 30, 0], ['h_globe', 516.4, 4, 17.4]]) more.push({ k: 'lost', id, p });
// one alone, before there are many
more.push({ k: 'foe', zone: 'one', wave: 0, t: 'sticker', p: [123.6, YB, 3.2], a: -90 }, { k: 'foe', zone: 'two', wave: 0, t: 'sticker', p: [200, YB, -3.6], a: 0 }, { k: 'foe', zone: 'three', wave: 0, t: 'sticker', p: [442, 21.6, 3.6], a: -90 }, { k: 'foe', zone: 'three', wave: 0, t: 'packer', p: [444.6, 21.6, 0], a: -90 }, { k: 'foe', zone: 'four', wave: 0, t: 'mover', p: [471.6, 28.4, -1], a: -90 });
const drop = (zone, wave, x, y, z, a, ...foes) => more.push({ k: 'box', zone, wave, p: [x, y, z], a, foes }); drop('cross', 2, 160.5, YB, 0, 90, 'packer', 'packer', 'sticker', 'sticker'); drop('sort', 1, 321, 12, -10, 0, 'packer', 'packer', 'packer'); drop('sort', 2, 302, 12, 10, 180, 'sticker', 'sticker', 'packer', 'packer');
// bolts for his wrench: the hatch, all the belts, and the shelf with the van
// who lives on the shelves
for (const [who, x, y, z, a, act, id] of [['baker', 107, YB, .3, 0, 'sweep', 'baker'], ['elder', 15.2, 30, -.9, 20, 'lean'], ['child', 40, 35.2, -3.4, 60, 'sit'], ['local', 51, 30, -1.2, 10, 'chat'], ['singer', 52.5, 30, -.8, -60, 'chat'], ['fisher', 112.6, YB, 4.6, 0, 'lean'], ['clerk', 397.6, 14, .2, 0, 'sweep'], ['sailor', 446, 21.6, -1.8, -60, 'lean']]) more.push({ k: 'folk', who, id, p: [x, y, z], a, act });
more.push({ k: 'valve', id: 'hatch', opens: 'hatch', p: [-3.7, 30.02, -4.4], a: 60, to: [-.6, 0] }, { k: 'valve', id: 'cross', opens: 'bar2', after: 'cross', p: [184.6, YB + .02, -5], a: 90, to: [189.2, 0] }, { k: 'valve', id: 'sort', after: 'sort', p: [332.2, 12.02, -7.4], a: 90, to: [340.6, 0] }, { k: 'valve', id: 'van', lift: 'van', turns: 4, p: [501, 30, -1.6], a: 90 });
export default {
  more, less: () => false,
  id: 'hall', next: 'snow', name: 'The Storage Hall', sub: 'Unit 4118', first: 'room', sea: [-60, -160, 560, 160], water: { shallow: [.03, .04, .06], deep: [.01, .015, .025], calm: .1, mirror: [.2, .25, .35] }, models: 'hall_models.bin', shutter: 'shutter2',
  tough: 1.9, arena: [532, 0, 17.2], boss: 'hall_boss', bossName: 'The Stacker', barge: [140, 400, -190], who: WHO, names: NAMES, talk: TALK, near: NEAR, films, cast, rules,
  end: { h: 'The street is on a train', back: 'Back to the hall' },
  guest: { money: 5200, solder: 6, lvl: 8, cur: 'tacker', open: ['quay', 'wood', 'hall'], at: { quay: { check: 'light', done: ['end'], said: [], gone: [] }, wood: { check: 'top', done: ['end'], said: [], gone: [] } }, said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 4, ammo: 110 }, paint: { lvl: 3, ammo: 16 }, horn: { lvl: 3, ammo: 12 }, toast: { lvl: 2, ammo: 5 }, phone: { lvl: 2, ammo: 4 }, cables: { lvl: 2, ammo: 90 }, flat: { lvl: 1, ammo: 40 } } },
  ...look,
};
