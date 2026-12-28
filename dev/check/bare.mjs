// Is every rail Hob can slide on drawn? Looks down from just over it, every half metre: something has to be there, all the way. A chain that the game draws itself (the ent `chain` of the same name) counts, a long ride does (src/gfx/rides.js), and what is named in OWN
import { Vector3 } from 'three';
const OWN = { snow: ['line'], dawn: ['downhill'] };   // the rail beside the train: Catch.line, drawn in src/places/snow.js; the zip line: src/places/dawn/downline.js
export default async ({ id, J, game: G, seen }) => {
  const S = seen(), out = [], down = new Vector3(0, -1, 0), chains = new Set(J.ents.filter(e => e.k === 'chain').map(e => e.id));
  for (const r of G.rails) {
    if (r.ride || chains.has(r.id) || OWN[id]?.includes(r.id)) continue; let a = null, n = 0, N = 0; const L = []; for (let s = .5; s < r.len - 1; s += .5) {
      const p = r.at(s), d = r.dir(s), l = Math.hypot(d.x, d.z) || 1, on = [0, .05, -.05].some(k => S.hit(new Vector3(p.x + d.z / l * k, p.y + .25, p.z - d.x / l * k), down, .75)); N++; if (on) { a = null; continue; } n++; if (a) a.b = s; else L.push(a = { a: s, b: s, p });
    }
    for (const q of L) if (q.b - q.a >= 1) out.push({ at: [q.p.x, q.p.y, q.p.z], what: `rail ${r.id}: nothing drawn from ${q.a.toFixed(0)} to ${q.b.toFixed(0)} of ${r.len.toFixed(0)} m` });
  } return out;
};
