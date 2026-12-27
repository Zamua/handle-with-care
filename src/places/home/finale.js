// The last way and the last fight: the house on the crane (house.js), the two brothers (duo.js), and the end up to the van (finale_film.js). What of it is seen: finale_make.js
import { House } from './house.js'; import { spawn, begin, direct, duo } from './duo.js'; import { state } from '../home_rules.js'; import make from './finale_make.js'; import films from './finale_film.js'; import { ARMS } from '../../sim/arms.js';
export { spawn, begin, duo };
export default {
  id: 'finale', make, films,
  ent(G, e) { if (e.k !== 'craneHouse') return false; state(G).house = new House(G); return true; },
  // the brothers wait until the walls have come down
  held(G, z) { const h = state(G).house; return z.id === 'yard' && !!h && h.st !== 'flat' && h.st !== 'gone'; },
  before(G, dt, I) { state(G).house?.before(dt, I); direct(G, dt); },
  after(G, dt) { state(G).house?.after(dt); },
  place: { tests: { spawn, begin }, gear: 'home_gear.bin', also: 'home_cast.bin', ...(ARMS.lamp ? { gifts: { yard: 'lamp' } } : {}), bossName: 'The Two Foremen', beaten: { zone: 'yard', t: 'foreman', who: 'night', at: [-78.2, 8, 24.4, .35], fall: .9, sink: 0 } },
};
