// Who is out before sunrise: everybody. They look up. Nobody stands on the floor of the last fight
import day, { PAIRS } from './quay_people.js'; import { HEARD, HAIL, HOORAY } from './dawn_talk.js'; const SPOT = { first: [0, 4], second: [0, 3, 2], third: [3, 1] } /* where the other spots have a house in the way */;
const { sin, cos, hypot } = Math, FLOOR = [-35.5, 33, 19], free = p => !(p[1] < 5 && hypot(p[0] - FLOOR[0], p[2] - FLOOR[1]) < FLOOR[2]), n = {}, stay = day.stay.filter(e => !e.at && free(e.p)).map((e, i) => e.do === 'sweep' || e.do === 'sing' ? e : i % 3 === 0 ? { ...e, do: 'gaze', group: undefined, a: 70 + i % 5 * 10 } : e);
for (const t of HEARD) { const i = n[t.at] = (n[t.at] ?? -1) + 1, e = PAIRS[t.at]?.filter(e => free(e.p))[SPOT[t.at]?.[i] ?? i]; if (e) stay.push({ ...e, at: t.at, group: 2, who: [...new Set(t.L.map(l => l[0]))], a: i * 77 }); }
const ways = day.ways.map(w => ({ ...w, P: w.P.filter(free) })).filter(w => w.P.length > 1);
// along the wall over the sea, on the piers and round the rock
const at = (x, y, z, a, o) => ({ p: [x, y, z], a, ...o }); for (let i = 0; i < 7; i++) stay.push(at(-20.8, 3.2, 54 + i * 2.6, 90 + i % 3 * 12 - 12, { do: i % 3 ? 'gaze' : 'point' })); stay.push(at(64, 3, 1.4, 150, { group: 3 }), at(77.6, 3, -14, 20, { group: 2 }), at(67.4, 3, -16.8, 180, { do: 'lookout' }),
  // on the bare side of the lighthouse rock
  at(90.2, 6.2, 55.6, -120, { group: 2 }), at(87.4, 6.2, 38.6, 140, { do: 'gaze' }));
// on the piers, looking out at the three islands (east): the fishermen
const PIER = [at(-1.4, 2.77, 29.9, 180), at(-9.4, 2.77, 61.9, 200), at(-2, 2.77, 7.2, 160)]; HEARD.filter(t => t.at === 'pier').forEach((t, i) => stay.push({ ...PIER[i], at: 'pier', group: 2, wide: .78, who: [...new Set(t.L.map(l => l[0]))] })); // and one at the near end, who calls out to Hob from there
stay.push(at(-15.8, 2.77, 34.6, 0, { do: 'fish', who: 'fisher', hail: 'line' }));
export default { ...day, seed: 10, stay, heard: HEARD, hail: HAIL, hooray: HOORAY, ways };
