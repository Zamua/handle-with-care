// Walls that stop him and can't be seen: from every spot he gets to in eight directions, what is solid within three metres must have something drawn beside it. What only the game draws (movers) is listed by name, for a look by hand
// node dev/check/unseen.mjs <places>: lists them
import { Vector3 as V } from 'three'; import { pathToFileURL } from 'url'; import reach from './reach.mjs'; const FAR = 3, SLACK = .7, OFTEN = 4, UP = [.5, 1.1];
export async function find(C) {
  const G = C.game, S = C.seen(), L = await reach({ ...C, game: G }), out = [], o = new V(), D = Array.from({ length: 8 }, (_, i) => new V(Math.sin(i * Math.PI / 4), 0, Math.cos(i * Math.PI / 4)));
  for (const c of L) for (const d of D) {
    let h = null; for (const u of UP) { h = G.ph.ray(o.set(c.x, c.y + u, c.z), d, FAR, false); if (!h || h.back || Math.abs(h.n.y) > .5) { h = null; break; } if (!h.mover && S.bvh.closestPointToPoint(h.p.clone()).distance < SLACK) { h = null; break; } } if (!h) continue;
    const name = h.mover ? h.mover.id : 'place', e = out.find(e => e.name === name && Math.hypot(e.at[0] - h.p.x, e.at[1] - h.p.y, e.at[2] - h.p.z) < (h.mover ? 1e3 : 7)); if (e) e.n++; else out.push({ at: h.p.toArray(), name, tag: h.tag, n: 1 });
  }
  return out.filter(e => e.n >= OFTEN).sort((a, b) => b.n - a.n);
}
export default async C => (await find(C)).filter(q => q.name === 'place').map(q => ({ at: q.at, what: 'a wall that stops him but is not drawn' }));
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const { load } = await import('./load.mjs'); for (const id of process.argv.slice(2)) { const L = await find(load(id)); console.log(id, L.length); for (const q of L) console.log('  ', q.at.map(v => v.toFixed(1)).join(' ').padEnd(22), q.name.padEnd(12), 'tag', q.tag, 'x', q.n); } process.exit(0); }
