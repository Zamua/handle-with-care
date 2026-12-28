// The last fight: the ship's own beam machine on the harbor front. What it does: engine_rules.js, who helps: engine_help.js, inside the beam: engine_air.js. How it looks: engine_make.js, its entrance: engine_film.js
import * as R from './engine_rules.js'; import make from './engine_make.js'; import films from './engine_film.js'; import { draw } from './engine_look.js'; import { state } from '../dawn_rules.js';
export const { wake, begin, get } = R;
export default {
  id: 'engine', make, films, lend: ['hall_models.bin', 'snow_models.bin', 'cloud_models.bin', 'home_models.bin'],
  before: R.before, after: R.after,
  // as long as the light carries him he cannot be lost
  low(G) { return R.get(G)?.air ? -50 : undefined; },
  cast: { engine: { kind: { hp: R.HP, r: 2.4, h: 11, mid: 4.8, speed: 3, wash: 700, xp: 700, dmg: 13, heavy: 2, solder: 0, boss: 1, tells: 1, aim: [4.8, 4.6], soft: R.soft, mark: R.mark, shut: R.cold }, step: R.step, draw } },
  place: { bossName: 'Stowe\'s engine', tests: { wake: R.wake, begin: R.begin, finish: R.finish, get: R.get, offers: R.offers, floor: R.floor, state } },
};
