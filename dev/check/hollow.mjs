// Drawn walls without a body: houses, trunks, stacks, anything as high as his chest that Hob walks straight through, on all ground he gets to (resets.mjs tells which). Gives back one entry for each thing.
// node dev/check/hollow.mjs <places>: all of them by themselves, with how often he crosses each
import * as THREE from 'three'; import { pathToFileURL } from 'url'; import resets from './resets.mjs'; const V = THREE.Vector3, HIGH = [.5, .9, 1.3], DEEP = 1, WIDE = .5, OFTEN = 3, SOFT = /^(pine|cafe|shop|s_coat|bay)\d*$/;   // how far he must get into it (rocks and rough walls stand out from their bodies by a hand or two), and how far it must go on to both sides: posts, chairs and lamps don't count; what he crosses less than three times is a corner; soft: branches, parasols, awnings, coats, the struts of a rack
export async function find(C) {
  const G = C.game, { L, near4 } = await resets({ ...C, game: G, reach: true }), S = C.seen(), out = new Map(), o = new V(), d = new V(), from = new V();
  for (const c of L) for (const e of near4(c, 1.2)) {
    if (!e.on || e.lost) continue; let first = null, n = 0;
    // along the ground from one spot to the next, at three heights: nothing solid in the way, but something to be seen
    for (const h of HIGH) { o.set(c.x, c.y + h, c.z); d.set(e.x, e.y + h, e.z).sub(o); const l = d.length(); d.divideScalar(l); const s = S.hit(o, d, l); if (!s || s.back || G.ph.ray(from.copy(o), d, Math.max(l, s.d + DEEP), false)) break; first ??= s; n++; }
    if (n < HIGH.length) continue; if (![WIDE, -WIDE].every(w => { from.set(c.x + d.z * w, c.y + HIGH[1], c.z - d.x * w); const s = S.hit(from, d, first.d + .7); return s && !s.back && !G.ph.ray(from, d, s.d + DEEP, false); })) continue;
    const name = S.name(first), k = first.own ? name + first.which : [first.p.x, first.p.y, first.p.z].map(v => Math.floor(v / 6)).join(' '), q = out.get(k) || out.set(k, { at: first.p.toArray(), name, n: 0, tint: first.tint }).get(k); q.n++;
  }
  return [...out.values()].sort((a, b) => b.n - a.n);
}
export default async C => (await find(C)).filter(q => q.n >= OFTEN && !SOFT.test(q.name)).map(q => ({ at: q.at, what: `${q.name === 'place' ? 'a wall' : q.name} he walks through` }));
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const { load } = await import('./load.mjs'); for (const id of process.argv.slice(2)) { const L = await find(load(id)); console.log(id, L.length); for (const q of L) console.log('  ', q.at.map(v => v.toFixed(1)).join(' ').padEnd(22), q.name.padEnd(10), q.n, q.tint.join(',')); } process.exit(0); }
