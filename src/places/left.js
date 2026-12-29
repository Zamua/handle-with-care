// Lost Property he never found at Pell Quay by day or by night, or on the big ship, before those were over: after the end it lies about in the morning town, so that everything can still be found. Where it lay before, with the rafts that lead there; what was on the ship came down with it and lies beside the things from the night
// dev/left.mjs plays the way to each of them
import { LOST } from './lost.js';
const BY = { teapot: 0, kite: 0, cat: 0, globe: 0, tuba: 0, t_glasses: 0, t_anchor: 0, t_sandwich: 0, t_flag: 0, t_mill: 0, brolly: 0, bottle: 0, glasses: 0, trumpet: 'lp_market', welly: 'lp_sea3' }, NIGHT = ['n_base1', 'n_base2', 'n_base3', 'n_base4', 'n_front1', 'n_front2', 'n_front3', 'n_front4', 'n_hill1', 'n_hill2', 'n_hill3', 'n_hill4'], SHIP = ['s9_base1', 's9_base2', 's9_base3', 's9_base4', 's9_moves1', 's9_moves2', 's9_moves3', 's9_moves4', 's9_door1', 's9_door2', 's9_house1', 's9_house2'];
// no way leads there in the morning town (the lighthouse is gone, for one): these lie beside another piece instead
const BESIDE = { glasses: [62.8, 21.12, -47.6], t_sandwich: [-111.3, 35.75, 94.5], n_front4: [-71.9, 28.12, -7.9], s9_moves4: [-48.8, 21.22, -37.6], n_hill1: [-2.3, 42.61, -117.6], s9_door1: [-152.8, 42.93, -80.6] };
export const SPOTS = { n_front2: [-37.6, 11.42, 50.2] };   // where the bake of the night has it
export function left(q) {
  if (!q.done?.includes('end')) return []; const found = new Set(q.lost || []), L = [], rafts = new Map(), set = id => { for (const r of LOST[id].add) if (!rafts.has(r.id)) rafts.set(r.id, r); }, put = (id, at0) => { const at = BESIDE[id] || at0; L.push(typeof at === 'string' ? { k: 'lost', id, p: rafts.get(at).p, on: at } : { k: 'lost', id, p: at, own: 1 }); };
  const day = Object.keys(BY).filter(id => !found.has(id)); if (day.length) set('quay'); for (const id of day) put(id, BY[id] || LOST.quay.at[id]);
  const night = [...NIGHT, ...SHIP].filter(id => !found.has(id)); if (night.length) set('home'); for (const id of night) { const i = SHIP.indexOf(id), n = i < 0 ? id : NIGHT[i], at = LOST.home.on[n] || LOST.home.at[n] || SPOTS[n]; put(id, i < 0 || typeof at === 'string' ? at : [at[0] + .5, at[1], at[2] + .3]); }
  return [...rafts.values(), ...L];
}
