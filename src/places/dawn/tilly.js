// Big Tilly, the secret far out on the sea. What she does: tilly_rules.js, her bones: tilly_rig.js, how she is drawn: tilly_make.js and tilly_sea.js, her two scenes: tilly_film.js
import * as R from './tilly_rules.js'; import make from './tilly_make.js'; import films from './tilly_film.js';
export default {
  id: 'tilly', before: R.before, low: R.low, held: (G, z) => z.id === 'tilly', lend: ['tilly.bin'], make, films,
  cast: { tilly: { kind: R.kind, step() { }, draw() { } } },
  place: { tillyTests: R },
};
