// The parts of the city. Each is one file here (what happens) and one in bake/city_parts (what stands there), so that several people can build at the same time.
// A part: { id, ent(G, e), before(G, dt, I), after(G, dt, I), make(X) -> { on, tick(dt, G), reset(), leave(), who, go, over }, who, names, talk, near, films(X), cast, more, heard }. All of it may be left out. more: things for the world, as in its entity list ({ k, p }), never lines
import start from './start.js'; import sign from './sign.js'; import people from './people.js'; import park from './park.js'; import tower from './tower.js'; import grind from './grind.js'; import wash from './wash.js'; import longrail from './longrail.js'; import sky from './sky_draw.js';
export const PARTS = [start, sign, people, park, tower, grind, wash, longrail, sky];
export const all = k => Object.assign({}, ...PARTS.map(p => p[k] || {})), list = k => PARTS.flatMap(p => p[k] || []);
// what the drawing sides of all parts do, as one
export function join(X) {
  const L = PARTS.map(p => p.make?.(X)).filter(Boolean), on = {}; for (const l of L) for (const [k, f] of Object.entries(l.on || {})) { const was = on[k]; on[k] = was ? e => { was(e); f(e); } : f; }
  return { on, tick(dt, G) { for (const l of L) l.tick?.(dt, G); }, reset() { for (const l of L) l.reset?.(); }, leave() { for (const l of L) l.leave?.(); }, ...Object.fromEntries(['who', 'go', 'over'].map(k => [k, Object.assign({}, ...L.map(l => l[k] || {}))])) };
}
