import films from './quay_film.js';
import people from './quay_people.js';
import * as HILL from './quay_hill.js';
import front from './quay_front.js';
import bay from './rides/quay.js';
import rules from './quay_trail.js';
// Pell Quay: late morning, low haze over the sea, a big ringed neighbour in the sky
// crates off the path (dev/more.mjs finds the spots), and what is not in the baked file: x, y, z, the lowest two and the one on top
const HEAPS = [[-101, 17.48, -37, 'wmw'], [-96, 17.48, -43, 'wws'], [-93, 8, 30, 'wwa'], [-93, 11, -53, 'wwb'], [-93, 8, 50, 'wm'], [-90, 11, -36, 'www'], [-87, 11, -58, 'wsw'], [-86, 8, 28, 'ww'], [-81, 10.2, -14, 'wwa'], [-81, 11, -71, 'wwm'], [-78, 11, -57, 'aw'], [-75, 10.2, -21, 'wws'], [-75, 8, 50, 'www'], [-72, 17.88, -9, 'mwm'], [-66.3, 17.88, -1.4, 'mms'], [-70, 11, -57, 'sa'], [-68, 8, 49, 'wwm'], [-68, 8, 28, 'www'], [-62, 11, -71, 'wwa'], [-60, 11, -36, 'www'], [55.8, 3, -9.6, 'wwm'], [55.8, 3, -1, 'wwa'], [55, 3, -40, 'wws'], [58, 3, -6, 'ww'], [63, 6.2, 62, 'aww'], [66, 3, -70, 'awa'], [68, 6.2, 67, 'ws'], [74, 3, -39, 'wmw'], [75, 6.2, 68, 'wwm'], [76, 3, -75, 'wwb'], [80, 3, -11, 'asw'], [81, 3, -16.4, 'wwm'], [83, 6.2, 67, 'aws'], [84, 3, -75, 'mw'], [91, 6.2, 39, 'aws'], [96, 6.2, 49, 'wwm']];
const more = HEAPS.flatMap(([x, y, z, t], i) => { const a = i * 1.3, c = Math.cos(a) * .47, d = Math.sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, y + .92, z] : [x + (j ? c : -c), y, z + (j ? d : -d)] })); });
// what a wave brings besides what is baked in: men on top of the containers, and containers let down full of them
const post = (wave, x, y, z, a) => ({ k: 'foe', zone: 'pier1', wave, t: 'mover', p: [x, y, z], a, post: 1 });
more.push({ k: 'box', zone: 'market', wave: 1, p: [-65, 11, -58], a: -75, foes: ['packer', 'packer', 'packer', 'mover', 'packer'] }, post(2, 77, 5.4, -58, -90), post(2, 77, 7.9, -63, -90), post(2, 57, 5.45, -44, 90), { k: 'box', zone: 'pier2', wave: 2, p: [62, 3, -3], a: 100, foes: ['lifter', 'packer', 'packer'] }, { k: 'box', zone: 'pier2', wave: 2, wait: 7, p: [77, 3, -7], a: -90, foes: ['lifter', 'packer', 'packer'] });
// the bolt that lifts the gate of the cable car, in the open in front of it (the baked entry is the old hand wheel in the corner)
more.push({ k: 'valve', id: 'shutter', opens: 'shutter', after: 'market', p: [-58.4, 11.02, -58], a: 90, to: [-54.0, -58] });
// one winds the ring of the crane up out of the water, one lets the barrier at the end of the harbour down
more.push({ k: 'valve', id: 'gap', hook: 'gap', after: 'pier1', p: [63, 3.02, -40.4], a: 0, to: [63, -36.2] }, { k: 'valve', id: 'bar2', opens: 'bar2', after: 'pier2', p: [71.4, 3.02, .2], a: 0, to: [72.4, 4.4] });
// his tacker hangs in a cage over the way out of the yard, and only the round button up on the hoist lets it down: here he learns to throw the wrench (src/sim/knock.js). The baked one lay in the lane
more.push({ k: 'knock', id: 'tacker', p: [-74.6, 11.2, 29.42], a: 0, drops: { what: 'tacker', p: [-77.8, 8.02, 29], from: 3.6, post: [-74.6, 8, 29] } }, { k: 'say', id: 'q_hung', p: [-78, 8, 36], r: 7 }, { k: 'say', id: 'q_knock', p: [-78, 8, 34], r: 9 });
const less = e => e.k === 'pickup' || e.k === 'valve' && e.p[2] === -65.6 || e.zone === 'market' && e.wave === 1 && e.t === 'packer' || e.zone === 'pier1' && e.wave === 2 && e.t === 'mover' && !e.post || e.zone === 'pier2' && e.wave === 2 && e.t === 'lifter';
// the people of the town (src/gfx/folk.js). Who has no model yet is left out
const folk = (who, x, y, z, a, act, ...to) => more.push({ k: 'folk', who, p: [x, y, z], a, act, to: to.length ? to : undefined });
folk('keeper', -88.5, 11.05, -48.5, 75, 'lean'); folk('baker', -89.3, 11.05, -56, 200, 'chat'); folk('keeper', -85.7, 11.05, -67.5, 10, 'lean'); folk('fisher', -60.5, 11.05, -37.3, 200, 'lean');
folk('elder', -86.5, 11.05, -55.8, 253, 'chat'); folk('local', -86.4, 11.05, -45.4, 265, 'chat'); folk('child', -86.6, 11.05, -44.2, 250, 'chat');
folk('singer', -70.4, 11.05, -66.6, 210, 'chat'); folk('sailor', -71.6, 11.05, -68.2, 40, 'chat'); folk('baker', -77.4, 11.05, -67.4, 0, 'sweep');
folk('fisher', -57.6, 11.05, -44, 180, 'carry', [-57.6, 11.05, -52], [-64, 11.05, -44]); folk('clerk', -84, 11.05, -63, 90, 'stroll', [-68, 11.05, -64], [-60, 11.05, -56], [-62, 11.05, -44], [-84, 11.05, -41]); folk('child', -83, 11.05, -52, 0, 'stroll', [-74, 11.05, -61.6], [-83, 11.05, -56]);
// round the fountain and under the palms, where everybody walks past
folk('elder', -68.2, 11.05, -60.6, 320, 'chat'); folk('sailor', -69.6, 11.05, -59.4, 130, 'chat'); folk('child', -75.4, 11.05, -47.6, 200, 'chat'); folk('singer', -76.4, 11.05, -46.2, 150, 'chat'); folk('local', -66.6, 11.05, -47.4, 270, 'stroll', [-73, 11.05, -44.6], [-79.5, 11.05, -45.6], [-72, 11.05, -56.5]);
// one waits on the bench for the next car, one fishes off the pier: the sea is under his line
folk('elder', -38.6, 15.05, -55.4, 90, 'sit'); folk('fisher', 50.75, 3.05, -50.4, 270, 'fish');
more.push(...HILL.more, ...front.more);
const { sin, cos } = Math;
export default {
  names: { ...HILL.NAMES, ...front.names }, make: HILL.make, rules,
  films, people, shopdoor: [-81.6, 8, 41.72, Math.PI, 1.42],   // opens by itself when Hob comes near (doorway() in main.js)
  rooms: [...HILL.rooms, [-84.1, -76.5, 45.2, 49.4, 7.8, 11.4, [-81.35, 10.1, 47.2]], [-83.7, -81.1, 41.8, 45.2, 7.8, 10.8, [-82.4, 10.2, 43.2]], [-80.1, -74.7, 41.8, 44.4, 7.8, 11.4, [-77.4, 10.3, 42.8]]],   // inside Hob's house: living room, hall, workshop
  holes: [[-79.8, 46.2, 1.7]],   // in Hob's roof (sim/ledge.js)
  lead: 1, plan: [['heave', '+charge'], [['shake', '+charge'], ['heave', '+sweep']], [['heave', '+sweep', '+charge'], ['shake', '+heave', '+charge']]],
  beaten: { zone: 'light', t: 'foreman', who: 'foreman', at: [72, 6.2, 50, 2.35] },
  gifts: { found: 'tacker', market: 'paint' }, finds: { tilly: 'clam' }, sells: 'horn',   // gifts: the weapon that comes with a won fight (by zone); found: lies in the open. sells: what Nan has for sale once the boss is beaten, one a place. The toaster waits for place 6
  vanAt: [-71.9, 8, 43.2, 180, 1.6],   // the bake has it 0.9 m deep in the wall of the shop (which is at x -73.5, so 1.6 from the middle of the van)
  sayAt: { gate: [-78, 8, 37.5, 5], light: [74, 3.6, 22.4, 4] },   // where a talk begins, if elsewhere than in the bake: at the start, and with the lighthouse in full view
  // the lighthouse, which Stowe has by the end. Its hole and the earth round it are in the bake, under its foot
  taken: { by: 'end', at: [78, 63.5, 5.65], over: 6.3, y: 6.2, lost: { glasses: 'lp_light6' } /* it lay on the gallery: now on the last raft that led there */, tag: 7, left: [[4.95, -.2], [4.85, .02], [4.55, .2], [4.1, .46], [3.6, .42], [2.9, .2], [1.8, .09], [.8, .07], [0, .07]] },
  staged: ['market'],   // these words are a scene, played as soon as the fight of the same name is on (and before it moves)
  // crates that are something else than the bake says: x, y, z, kind. Explosive ones moved away from an edge he would be blown off
  crateAs: [[60, 3, 2.6, 'w'], [65.3, 3, -47.2, 'w'], [-90, 11, -66, 'b']],
  more, less, runs: [bay], doors: [[-94.6, 11.05, -50.6], [-77.6, 11.05, -72.8], [-94.2, 11.05, -61], [-68, 11.05, -72.6], [-54.6, 11.05, -47], [-66, 11.05, -34]],
  id: 'quay', gear: 'home_gear.bin', deep: true, prey: 3.4, name: 'Pell Quay', sub: 'Low Tilly', sea: [-210, -175, 130, 130], floor: -2.5, arena: [78, 52, 17.9], gate: [[69.2, 34.75], [78.5, 33.3]],
  env: { az: 272, el: 30, amb: [1.42, 1.85, 2.6], sun: [1, .73, .43], sunI: 7.8, zen: [.055, .20, .60], hor: [.52, .74, 1.10], haze: [.52, .64, .86], hazeSun: [1.05, .56, .26], gi: [3.4, 3.2, 3.5], gnd: [.19, .18, .27], fog: [.0007, .05, 0, .0009], air: .22, cloud: .44, exposure: .74, sat: 1.18, bloom: 1.25, rays: .30 },
  night: { az: 40, el: 48, sun: [.52, .68, 1], sunI: 1.0, zen: [.008, .020, .060], hor: [.030, .062, .115], haze: [.030, .058, .10], hazeSun: [.05, .08, .14], gnd: [.012, .016, .026], gi: [.20, .27, .42], fog: [.0022, .05, 0, .0012], cloud: .30, stars: 1, exposure: 1.7, sat: 1.0, bloom: 1.5, rays: .05 },
  next: 'wood', first: 'yard', houses: true, barge: [-58, 92, -190],
  edges: [[[7, -66, 1], [13, -98, 1], [13, -121, 1], [2, -133, 1], [-11.5, -137.9, 2], [-31, -144.8, 2], [-73.6, -150.4, 2], [-119.4, -136.9, 2], [-154.9, -95.6, 2], [-155.6, -89.5, 1], [-161.3, -40.7, 1], [-161.3, -30, 1], [-174.6, -30, 1], [-174.6, 23, 1], [-161.3, 23, 1], [-161, 63.5, 1], [-143.9, 113.5, 1], [-113.9, 148.2, 1], [-66, 131, 1], [-60, 110, 1], [-52, 88]], [[130, -105, 1], [119, -104, 1], [116, -95, 1], [110, -85.5, 1], [110, -77, 1], [100, -74.5, 1], [82, -76.3, 1], [62, -77, 1], [52, -77, 1], [44, -79.5, 1], [41, -76, 1], [33, -63]]],
  end: { h: 'After that ship!', back: 'Back to the quay' },
  title: { hob: [-80.4, 8.02, 37.8, 2.4], fill: [-79.4, 10.2, 35.2], cam: (t, tall) => [[-77.4 + sin(t) * 1.4, 9.35, 34.4 + cos(t * .8) * .5], [tall ? -81.4 : -83.6 + sin(t * .7) * .4, tall ? 8.6 : 9.3, 39.6], tall ? 52 : 42] },
  life: {
    jets: { at: [-74, 11, -53], arcs: [[8, 1.80, 13.46, 2.85, 11.64, .16, .10], [4, .86, 14.36, 1.35, 13.48, .10, .07]], falls: [[1.77, 13.42, 1.98, 11.62], [.90, 14.36, 1.02, 13.46]] },
    gulls: [[-70, 24, -56, 22, 9], [-30, 20, -30, 34, 9], [64, 17, -40, 26, 10], [78, 30, 60, 18, 7]], pigeons: [-79.5, 11.02, -50.5, 3.6, 15],
    steam: [[-65.2, 13.2, -71.6], [-88.6, 12.3, -46.6], [-76, 11.9, -70.8]], sails: [[23, -4, 23, 32, 90, 1.5, 0], [40, 84, -40, 96, 120, 1.7, 1], [130, 20, 118, -40, 110, 1.6, 2], [30, -52, 0, -20, 100, 1.15, 3], [150, 90, 84, 106, 150, 2., 0], ...front.sails],
    lanes: [[[-260, 74, -190], [260, 58, 40], 11, 46, 9], [[300, 66, 60], [-240, 86, -210], 9, 52, 10], [[140, 46, 260], [160, 52, -300], 8, 40, 7]],
  },
  planets: [{ at: [.62, .34, -.72], r: .30, a: [.95, .62, .42], b: [.98, .86, .66], ax: [.35, 1, .25], ring: 1.1, haze: .42 }, { at: [-.35, .42, -.84], r: .055, a: [.75, .82, .88], b: [.92, .92, .9], haze: .4 }, { at: [.9, .52, .28], r: .035, a: [.9, .7, .6], b: [.95, .85, .75], haze: .45 }],
};
