// Pell Quay: late morning, low haze over the sea, a big ringed neighbour in the sky
// crates off the path (dev/more.mjs finds the spots), and what is not in the baked file: x, y, z, the lowest two and the one on top
const HEAPS = [[-101, 17.48, -37, 'wmw'], [-96, 17.48, -43, 'wws'], [-93, 8, 30, 'wwa'], [-93, 11, -53, 'wwb'], [-93, 8, 50, 'wm'], [-90, 11, -36, 'www'], [-87, 11, -58, 'wsw'], [-86, 8, 28, 'ww'], [-81, 10.2, -14, 'wwa'], [-81, 11, -71, 'wwm'], [-78, 11, -57, 'aw'], [-75, 10.2, -21, 'wws'], [-75, 8, 50, 'www'], [-72, 17.88, -9, 'mwm'], [-70, 11, -57, 'sa'], [-68, 8, 49, 'wwm'], [-68, 8, 28, 'wbw'], [-62, 11, -71, 'wwa'], [-60, 11, -36, 'www'], [53, 3, -11, 'wwm'], [53, 3, -1, 'wwa'], [55, 3, -40, 'wws'], [58, 3, -6, 'ww'], [63, 6.2, 62, 'aww'], [66, 3, -70, 'awa'], [68, 6.2, 67, 'ws'], [74, 3, -39, 'wmw'], [75, 6.2, 68, 'wwm'], [76, 3, -75, 'wwb'], [80, 3, -11, 'asw'], [81, 3, -18, 'wwm'], [83, 6.2, 67, 'aws'], [84, 3, -75, 'mw'], [91, 6.2, 39, 'aws'], [96, 6.2, 49, 'wwm']];
const more = HEAPS.flatMap(([x, y, z, t], i) => { const a = i * 1.3, c = Math.cos(a) * .47, d = Math.sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, y + .92, z] : [x + (j ? c : -c), y, z + (j ? d : -d)] })); });
more.push({ k: 'pickup', what: 'horn', p: [-66.3, 17.88, -1.4] });
export default {
  more,
  id: 'quay', name: 'Pell Quay', sub: 'Low Tilly', sea: [-210, -175, 130, 130], floor: -2.5,
  env: { az: 300, el: 42, sun: [1, .90, .74], sunI: 3.6, zen: [.10, .30, .66], hor: [.42, .66, .82], haze: [.60, .72, .78], hazeSun: [1., .78, .48], gnd: [.26, .23, .18], fog: [.0011, .05, 0, .0007], cloud: .42, exposure: .92, sat: 1.08, bloom: 1, rays: .16 },
  night: { az: 40, el: 48, sun: [.52, .68, 1], sunI: 1.0, zen: [.008, .020, .060], hor: [.030, .062, .115], haze: [.030, .058, .10], hazeSun: [.05, .08, .14], gnd: [.012, .016, .026], gi: [.20, .27, .42], fog: [.0022, .05, 0, .0012], cloud: .30, stars: 1, exposure: 1.7, sat: 1.0, bloom: 1.5, rays: .05 },
  planets: [{ at: [.62, .34, -.72], r: .30, a: [.95, .62, .42], b: [.98, .86, .66], ax: [.35, 1, .25], ring: 1.1, haze: .42 }, { at: [-.35, .42, -.84], r: .055, a: [.75, .82, .88], b: [.92, .92, .9], haze: .4 }, { at: [.9, .52, .28], r: .035, a: [.9, .7, .6], b: [.95, .85, .75], haze: .45 }],
};
