// Pell Quay: late morning, low haze over the sea, a big ringed neighbour in the sky
export default {
  id: 'quay', name: 'Pell Quay', sub: 'Low Tilly', sea: [-210, -175, 130, 130], floor: -2.5,
  env: { az: 300, el: 42, sun: [1, .90, .74], sunI: 3.6, zen: [.10, .30, .66], hor: [.42, .66, .82], haze: [.60, .72, .78], hazeSun: [1., .78, .48], gnd: [.26, .23, .18], fog: [.0011, .05, 0, .0007], cloud: .42, exposure: .92, sat: 1.08, bloom: 1, rays: .16 },
  night: { az: 40, el: 48, sun: [.52, .68, 1], sunI: .62, zen: [.008, .020, .060], hor: [.030, .062, .115], haze: [.030, .058, .10], hazeSun: [.05, .08, .14], gnd: [.012, .016, .026], gi: [.07, .10, .17], fog: [.0022, .05, 0, .0012], cloud: .30, stars: 1, exposure: 1.35, sat: 1.0, bloom: 1.5, rays: .05 },
  planets: [{ at: [.62, .34, -.72], r: .30, a: [.95, .62, .42], b: [.98, .86, .66], ax: [.35, 1, .25], ring: 1.1, haze: .42 }, { at: [-.35, .42, -.84], r: .055, a: [.75, .82, .88], b: [.92, .92, .9], haze: .4 }, { at: [.9, .52, .28], r: .035, a: [.9, .7, .6], b: [.95, .85, .75], haze: .45 }],
};
