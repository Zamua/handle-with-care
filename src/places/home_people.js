// Who is out at night: the people of the town (quay_people.js), but only where the lamps are on. The light comes, and so do they
import day, { PAIRS } from './quay_people.js'; import { HEARD, HAIL, HOORAY } from './home_talk.js';
export const night = { dusk: null };          // home_make.js puts the map of the lamps here
// a house kneels in the middle of the harbor front: nobody stands or walks there
const under = p => p[1] < 5 && p[0] > -44.5 && p[0] < -30.5 && p[2] > 17.5 && p[2] < 30.5, stay = day.stay.filter(e => !e.at && !under(e.p)), n = {};
for (const t of HEARD) { const i = n[t.at] = (n[t.at] ?? -1) + 1, e = PAIRS[t.at]?.[i]; if (e) stay.push({ ...e, ...under(e.p) && { p: [-26, 3.2, 34] }, at: t.at, group: 2, who: [...new Set(t.L.map(l => l[0]))], a: i * 77 }); }
// the way up through the town passes Hob's lane, and that is shut in: only what lies above it is left
const ways = day.ways.map(w => w.P.some(p => p[1] === 8) ? { ...w, P: w.P.slice(w.P.findIndex(p => p[0] === -101)) } : w.P.every(p => p[2] === 18) ? { ...w, P: w.P.map(p => [p[0], p[1], 15.4]) } : w);
// two pairs that would lean into a wall or stand over a dip in the paving here
for (const e of stay) for (const [x, z, X, Z] of [[-145.8, -5.1, -141.6, -5.1], [-40.2, 9.4, -42, 7.6]]) if (Math.hypot(e.p[0] - x, e.p[2] - z) < 1.2) e.p = [X, e.p[1], Z];
// on the two piers, where nobody is by day
const at = (x, z, a, o) => ({ p: [x, 3, z], a, ...o });
stay.push(at(64, 1.4, 150, { group: 3 }), at(77.6, -14, 20, { group: 2 }), at(80.4, -8, -90, { do: 'point', who: 'child' }), at(60.4, -13.4, 60, { do: 'sweep', who: 'keeper' }), at(67.4, -16.8, 180, { do: 'lookout' }), at(72, -16.8, 170, { do: 'lookout' }));
// everybody comes to the wall above Hob's lane once its lamps are on, and looks down
for (let i = 0; i < 24; i++) stay.push({ p: [i % 3 === 2 ? -97.5 : -96.45, i % 3 === 2 ? 17 : 17.2, 21.4 + i * .92], a: 90 + (i * 37 % 40) - 20, do: ['cheer', 'clap', 'wave', 'point', 'clap', 'cheer', 'stand'][i % 7], at: 'lane' });
// where the robots' own lamps burn from the start (district `sleeper`, bake/home_parts/front.py) people come out only when the harbor front is lit
const robots = (d, p) => { const [id, b] = d.L?.[0] || []; return id === 'sleeper' && d.on[d.index('front')]?.r < 0 && p.x > b[0] - 3 && p.x < b[1] + 3 && p.z > b[2] - 3 && p.z < b[3] + 3; };
// in front of a neighbor's porch nobody gets between him and Hob
const free = G => (G.home?.neighbors || []).map(n => ({ x: n.p.x + Math.sin(n.yaw) * 2, y: n.p.y, z: n.p.z + Math.cos(n.yaw) * 2, r: 4 }));
export default { ...day, seed: 8, free, stay, heard: HEARD, hail: HAIL, hooray: HOORAY, awake: p => { const d = night.dusk; return !d || robots(d, p) ? 0 : p.area === 'lane' ? d.at(-81, 40) : d.at(p.x, p.z); }, ways: [...ways, { P: [[58, 3, -7], [80, 3, -7]], out: [2.4], n: [8], carry: .3 }] };
