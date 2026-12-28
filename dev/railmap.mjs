// Every rail of a level: length, ends, drops, what lies on it, and where another one runs within reach
import { load } from './check/load.mjs';
const f = v => (+v).toFixed(0);
for (const id of process.argv.slice(2)) {
  const { game: G, P } = load(id); console.log('== ' + id, 'more grinds:', (P.more || []).filter(e => e.k === 'grinds').length);
  for (const r of G.rails) { const a = r.at(0), b = r.at(r.len), ob = G.obst.filter(o => o.r === r).length, side = {};
    for (const o of G.rails) if (o !== r) { let n = 0, s0 = null, s1; for (let s = 0; s < r.len; s += 2) { const q = o.near(r.at(s)); if (q.d < 7.5 && q.s > .5 && q.s < o.len - .5) { n++; s0 ??= s; s1 = s; } } if (n) side[o.id] = `${f(s0)}-${f(s1)}`; }
    console.log(`${r.id} len ${f(r.len)} ${r.free ? 'free' : ''} obst ${ob} (${f(a.x)} ${f(a.y)} ${f(a.z)}) -> (${f(b.x)} ${f(b.y)} ${f(b.z)})`, JSON.stringify(side)); } }
