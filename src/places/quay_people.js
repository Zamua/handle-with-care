// The people of Pell Quay: who walks where, who stands where, and which part of town is which. How they move and are heard: src/gfx/people.js; what they say: quay_talk.js.
// Everybody looks for the ground when the place begins, and who would stand in a wall is left out, so the town may change under them.
import { HEARD, HAIL, HOORAY } from './quay_talk.js';
const { sin, cos, hypot, atan2, PI } = Math, DEG = 180 / PI;
// the middle of the streets: x, height, z. The second and the third are ROUND in bake/quay.py
export const FIRST = [[-101, 17, -26], [-101, 17, 56]], SECOND = [[-80, 112], [-108, 84], [-121, 50], [-121, -40], [-116, -78], [-98, -100], [-70, -110], [-42, -106], [-18, -96]].map(([x, z]) => [x, 23.5, z]), THIRD = [[-100, 136], [-128, 104], [-142.8, 60], [-142.8, -40], [-138, -88], [-110, -121], [-72, -132], [-36, -127], [-8, -116]].map(([x, z]) => [x, 30, z]);
// a spot u metres along a street and out metres to the right of its middle (the bay is on the right). turn: which way he looks, 0 is the bay
export const on = (P, u, out, turn = 0) => { for (let i = 0; i + 1 < P.length; i++) { const [x, y, z] = P[i], [X, , Z] = P[i + 1], l = hypot(X - x, Z - z); if (u > l && i + 2 < P.length) { u -= l; continue; } const a = (X - x) / l, b = (Z - z) / l; return { p: [x + a * u - b * out, y, z + b * u + a * out], a: atan2(-b, a) * DEG + turn }; } };
const SHIP = [-58, -190], to = (p, q) => atan2(q[0] - p[0], q[1] - p[2]) * DEG, stay = [], add = (o, ...e) => stay.push(...e.map(e => ({ ...e, ...o })));
const at = (x, y, z, a = 0) => ({ p: [x, y, z], a }), ship = (o, ...L) => add(o, ...L.map(e => ({ ...e, a: to(e.p, SHIP) })));
// ---- the talks: a pair for each, in the part of town where it belongs
export const PAIRS = {
  lane: [at(-70.4, 8, 29.5)],
  front: [at(-24.5, 3.2, 14), at(-41, 3.2, 8.6), at(-21.5, 3.2, 31), at(-40, 3.2, 22), at(-24, 3.2, 41), at(-21, 3.2, 55), at(-40, 3.2, -5), at(-37, 3.2, 53)],
  first: [at(-98.6, 17, 28), at(-103.4, 17, 1), at(-98.4, 17, 9), at(-103.6, 17, 17), at(-103.8, 17, 44), at(-98.8, 17, -18)],
  second: [on(SECOND, 96, 2.8), on(SECOND, 128, -3.4), on(SECOND, 62, 3), on(SECOND, 166, 3), on(SECOND, 214, -2.6), on(SECOND, 258, 3)],
  third: [on(THIRD, 154, -3), on(THIRD, 128, 4), on(THIRD, 178, 4.2), on(THIRD, 92, -3.6), on(THIRD, 226, 3.6), on(THIRD, 160, 2.4)],
  market: [at(-82, 11, -46.5), at(-79.4, 11, -64)],
};
{ const n = {}; for (const t of HEARD) { const i = n[t.at] = (n[t.at] ?? -1) + 1, e = PAIRS[t.at]?.[i]; if (e) add({ at: t.at, group: 2, who: [...new Set(t.L.map(l => l[0]))], a: i * 77 }, e); } }
// ---- others in twos and threes
add({ group: 3 }, at(-45, 3.2, 38), at(-25, 3.2, 66), at(-47, 3.2, -8), at(-31, 3.2, 28), at(-102.5, 17, 36), on(SECOND, 30, -2), on(SECOND, 188, 2), on(SECOND, 290, -2), on(THIRD, 40, 3), on(THIRD, 110, 1), on(THIRD, 262, -3), on(THIRD, 300, 2));
add({ group: 2 }, at(-33, 3.2, 19), at(-48, 3.2, 54), at(-28, 3.2, -10), at(-99, 17, 51), on(SECOND, 112, -3), on(SECOND, 236, 3), on(THIRD, 66, -4), on(THIRD, 200, -3), on(THIRD, 336, 3));
// ---- shops on the first street; the harbor front marks its own (spot, below)
for (const z of [8.5, 24, -16]) add({ do: 'talk', who: 'keeper' }, at(-104.9, 17, z, 90)), add({ do: 'stand' }, at(-101.9, 17, z + .3, -90));
// the singer and those who stop to listen
add({ do: 'sing', who: 'singer' }, at(-28.5, 3.2, 26, 200)); add({ do: 'clap' }, at(-31.1, 3.2, 22.8, 38), at(-27.1, 3.2, 22.2, -20)); add({ do: 'stand' }, at(-29.5, 3.2, 21.6, 12), at(-32.3, 3.2, 24.4, 66), at(-28.3, 3.2, 21, -4));
// ---- at the walls over the bay
add({ do: 'lookout' }, ...[-21, -4.4, 11, 32, 40.6, 53].map((z, i) => at(-96.4, 17, z, 90 + (i % 3 - 1) * 14)), ...[44, 84, 104, 141, 178, 203, 246, 280, 312].map((u, i) => on(SECOND, u, 5.0, (i % 3 - 1) * 14)), ...[30, 72, 118, 149, 186, 216, 252, 290, 322, 350].map((u, i) => on(THIRD, u, 6.2, (i % 3 - 1) * 14)));
// ---- look, up there!
ship({ do: 'point', who: 'child' }, at(-26.6, 3.2, 35), on(SECOND, 150, 1)); ship({ do: 'gaze' }, at(-27.8, 3.2, 35.8), on(SECOND, 151.6, 1.6), at(-100, 17, -12), on(THIRD, 236, 1)); ship({ do: 'point' }, at(-99, 17, -13), on(THIRD, 238, 0), at(-73, 8, 27.6));
// ---- at their doors
add({ do: 'sweep' }, at(-51, 3.2, 8, 90), at(-105.4, 17, 31, 90), on(SECOND, 136, -4.6), on(SECOND, 200, -4.6), on(THIRD, 100, -5.6), on(THIRD, 250, -5.6)); add({ do: 'lean' }, at(-51.2, 3.2, 33, 90), at(-51.2, 3.2, 62, 90), at(-105.8, 17, 50, 90), on(SECOND, 108, -5), on(SECOND, 180, -5), on(THIRD, 140, -6), on(THIRD, 210, -6));
add({ do: 'hop', who: 'child' }, at(-44, 3.2, 14, 40), on(SECOND, 121, -1, 30), on(THIRD, 172, -2, 200)); add({ do: 'stand' }, at(-49.5, 3.2, 3, 70), at(-104.8, 17, -8, 90), on(SECOND, 70, -4.4), on(THIRD, 128, -5.4));

export default {
  seed: 5, sea: .04, heard: HEARD, hail: HAIL, hooray: HOORAY, stay,
  // out: how far from the middle each of its two ways runs, n: how many on each, carry: how many of them have a crate in their arms
  ways: [
    { P: FIRST, out: [2.2, 3.1], n: [8, 8], carry: .15 }, { P: SECOND, out: [1.8, 3.9], n: [19, 19], carry: .1 }, { P: [[-106, 30, 129.2], ...THIRD.slice(1)], out: [2.2, 4.4], n: [19, 21], carry: .08 },
    { P: [[-22.8, 3.2, -13], [-22.8, 3.2, 67]], out: [.6, 1.4], n: [7, 7] }, { P: [[-48, 3.2, 12], [-48, 3.2, 27], [-46, 3.2, 31], [-46, 3.2, 57]], out: [.9], n: [9], carry: .2 }, { P: [[-34.5, 3.2, -8.5], [-34.5, 3.2, 6.5]], out: [2.5], n: [6], carry: .2 }, { P: [[-24, 3.2, 18], [-54, 3.2, 18]], out: [1], n: [6] },
    // up through the whole town, from the water to the bell tower, and down again
    { P: [[-23, 3.2, 32], [-30, 3.2, 19], [-44, 3.2, 18], [-54, 3.2, 18.5], [-57.5, 3.2, 20], [-67.5, 8, 20], [-75, 8, 19.5], [-83.3, 8, 19.5], [-95.6, 17, 19.5], [-101, 17, 24], [-101, 17, 33], [-107, 17, 34], [-115.6, 23.5, 34], [-121, 23.5, 30], [-121, 23.5, 15], [-127, 23.5, 12], [-135.8, 30, 12], [-142, 30, 5], [-143.5, 30, -4]], out: [1.1, 2.1], n: [10, 8], carry: .2 },
    { P: [[-101, 17, -14], [-107, 17, -6], [-115.6, 23.5, -6], [-121, 23.5, -14], [-121, 23.5, -30], [-127, 23.5, -34], [-135.8, 30, -34], [-142.8, 30, -42]], out: [1.2], n: [7] },
    { P: [[-79, 23.5, -107], [-79, 23.5, -114.4], [-79, 30, -124.2], [-79, 30, -130]], out: [1.1], n: [5] },
    // crates from the boats to the fish hall
    { P: [[-4, 2.75, 4], [-18, 2.75, 4], [-21, 3.2, 4], [-29, 3.2, 4]], out: [.8], n: [6], carry: .8, who: ['sailor', 'fisher', 'local'], sharp: 1 }, { P: [[-17, 2.97, 71.4], [-7, 2.97, 71.6], [4, 2.97, 68.8], [11, 2.97, 63.6]], out: [.8], n: [5] },
  ],
  chase: [{ p: [-41.2, 3.2, 63], r: 3.6, n: 4 }, { p: [-121, 23.5, -10], r: 2.5, n: 3 }, { p: [-143, 30, 24], r: 2.7, n: 3 }],
  area: (x, y, z) => y < 5.5 ? 'front' : y < 14 ? z < -33 ? 'market' : 'lane' : y < 20.5 ? 'first' : y < 27 ? 'second' : 'third',
  // what the builders of the front and the hill mark in their lists: { k: 'spot', t, p, a }. p: on the ground, a: which way whoever is there looks (degrees, 0 is +z)
  spot(e, q) {
    const [x, y, z] = e.p, a = (e.a || 0) / DEG, s = sin(a), c = cos(a), go = (f, r, t = 0) => at(x + s * f + c * r, y, z + c * f - s * r, (e.a || 0) + t);
    if (e.t === 'stall') return [{ ...go(-1.25, 0), do: 'talk', who: e.who || 'keeper' }, ...q() < .75 ? [{ ...go(1.5, -.5, 180), do: 'stand' }] : [], ...q() < .5 ? [{ ...go(1.6, .6, 165), do: 'stand' }] : []];
    if (e.t === 'bench') return [-.5, .5].filter(() => q() < .65).map(r => ({ ...go(0, r), do: 'sit', seat: 1 }));
    if (e.t === 'table') return (x > -60 ? y > 6 ? [3, 123] : [20, 250] : [0, 180]).map(t => ({ ...at(x + sin(a + t / DEG) * .75, y, z + cos(a + t / DEG) * .75, (e.a || 0) + t + 180), do: 'sit', seat: 1 }));   // where the chairs are: vast_front.py, vast_hill_streets.py
    if (e.t === 'pair') return [{ ...go(0, 0), group: 2 }]; if (e.t === 'edge') return [{ ...go(0, 0), do: 'sit', edge: 1 }];
    return [{ ...go(0, 0), do: { work: 'hammer', door: 'lean', wall: 'lookout', fish: 'fish', sweep: 'sweep' }[e.t] || 'stand', who: e.who }];
  },
};
