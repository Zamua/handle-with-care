// Things that Hob can walk into although they look as solid as a rock: from everywhere he can walk to, a look to all sides at the height of his knees, his chest and over his head. Something drawn that is at least 60 cm thick, with nothing solid in it, is a fault. No leaves and no cloth: those are thin or marked as such
import { Vector3 as V } from 'three'; import { ground } from './under.mjs';
const FAR = 1.5, UPS = [.5, 1, 1.5], SIDES = Array.from({ length: 8 }, (_, i) => new V(Math.cos(i * Math.PI / 4), 0, Math.sin(i * Math.PI / 4)));
export default async ctx => {
  const G = ctx.game, S = ctx.seen(), ph = G.ph, found = new Map(), o = new V(), q = new V();
  for (const c of ground(G, ctx.J)) for (const d of SIDES) {
    let n = 0, at = null, by = null; for (const up of UPS) { o.set(c.x, c.y + up, c.z); const h = S.hit(o, d, FAR); if (!h || h.back || ph.ray(o, d, h.d + .6, true)) continue; const out = S.hit(q.copy(h.p).addScaledVector(d, .02), d, 30); if (!out?.back || out.d < .6) continue; n++; at ??= h.p.toArray(); by ??= S.name(h); }
    if (n < 3) continue; const k = at.map(v => Math.round(v / 3)).join(' '), e = found.get(k) || found.set(k, { at, by, n: 0 }).get(k); e.n++;
  }
  return [...found.values()].sort((a, b) => b.n - a.n).map(e => ({ at: e.at.map(v => +v.toFixed(1)), n: e.n, what: `${e.by} looks solid, but he walks into it` }));
};
