// The parts of the town by night. Each is one file here (what happens) and one in bake/home_parts (what stands there), so that several people can build at the same time.
// A part: { id, ent(G, e), before(G, dt, I), after(G, dt, I), held(G, zone): it may not begin yet, make(X) -> { on, tick(dt, G), scene(dt): while a scene runs, reset(), leave(), who, go, over }, who, names, talk, films(X), cast, more, spots }. All of it may be left out
import calls from './calls.js'; import shaker from './shaker.js'; import fights from './fights.js'; import neighbors from './neighbors.js'; import night from './night.js'; import hill from './hill.js'; import front from './front.js'; import finale from './finale.js';
export const PARTS = [calls, shaker, fights, neighbors, night, hill, front, finale];
export const all = k => Object.assign({}, ...PARTS.map(p => p[k] || {})), list = k => PARTS.flatMap(p => p[k] || []);
// what the drawing sides of all parts do, as one
export function join(X) {
  const L = PARTS.map(p => p.make?.(X)).filter(Boolean), on = {}; for (const l of L) for (const [k, f] of Object.entries(l.on || {})) { const was = on[k]; on[k] = was ? e => { was(e); f(e); } : f; }
  return { on, tick(dt, G) { for (const l of L) l.tick?.(dt, G); }, reset() { for (const l of L) l.reset?.(); }, leave() { for (const l of L) l.leave?.(); }, scene(dt, sc) { for (const l of L) l.scene?.(dt, sc); }, ...Object.fromEntries(['who', 'go', 'over'].map(k => [k, Object.assign({}, ...L.map(l => l[k] || {}))])) };
}
