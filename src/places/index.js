import { KIND, Foe } from '../sim/foes.js'; import { book } from './book.js';
import quay from './quay.js'; import wood from './wood.js'; import hall from './hall.js'; import snow from './snow.js'; import cloud from './cloud.js'; import city from './city.js'; import works from './works.js'; import home from './home.js'; import ship from './ship.js'; import dawn from './dawn.js'; import heap from './heap.js'; import rust from './rust.js'; import twice from './twice.js'; import { quayOut, outside } from './quay_out.js'; import { hide } from './lost.js'; import { reel } from './reels.js'; import NUDGE from './nudge.json'; import { CALLS, WHEN } from './when.js';
// in the order of the story. A place that is not built yet exports null: it is left out, and the one before it ends with "To be continued"
export const PLACES = Object.fromEntries(Object.entries({ quay, wood, hall, snow, cloud, city, works, home, ship, dawn, heap, rust, twice }).filter(([, P]) => P));
// the last ones are the second story, on Sheen: they have two: true
// the place as a save finds it: Pell Quay is another one once he has the hoverboard (quay_out.js)
export const placeOf = (id, q) => id === 'quay' && outside(q) ? quayOut(PLACES.quay) : PLACES[id];
// draft: true: one can visit it by link (?place=), but no level leads there, and nothing of it is fetched ahead
export const after = P => { const N = PLACES[P?.next]; return N && !N.draft ? N : null; };
// who works only there: cast: { name: { kind, step(dt, d, to, H), draw(dt, t, f, b, fx, game, LX, LZ, TW) } }. kind as in KIND, step as the methods of Foe, draw as those of FoeGfx (joined in main.js)
for (const P of Object.values(PLACES)) for (const [n, c] of Object.entries(P.cast || {})) { if (KIND[n]) throw new Error('two of ' + n); KIND[n] = c.kind; Foe.prototype[n] = c.step; Object.assign(Foe.prototype, c.more); }
// on Sheen Hob has the weapons that he gets there, and no others: their models come along to every place there
const GUNS2 = ['spin.bin', 'bottle.bin', 'two.bin']; for (const P of Object.values(PLACES)) if (P.two) P.lend = [...new Set([...(P.lend || []), ...GUNS2])];
book.lost = Object.values(PLACES).flatMap(P => Object.keys(P.names || {}));
// when each line fits
for (const [id, P] of Object.entries(PLACES)) { P.when = WHEN[id]; P.calls = CALLS[id]; }
// the lost things, where they are hard to get to
for (const [id, P] of Object.entries(PLACES)) hide(id, P);
// the points that reel him in
for (const [id, P] of Object.entries(PLACES)) reel(id, P);
// crates moved out of what they stuck in, by their number: how far [x, y, z], and where [x, z] it was then; a crate that a new bake put elsewhere stays there (dev/check/nudge.mjs writes it)
for (const [id, P] of Object.entries(PLACES)) P.nudge = NUDGE[id];
