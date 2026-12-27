// The parts of the great ship. Each is one file here (what happens) and one in bake/ship_parts (what stands there), so that several people can build at the same time.
// A part: { id, ent(G, e), held(G, z), wait(G, z), before(G, dt, I), after(G, dt, I), make(X) -> { on, tick(dt, G), reset(), leave(), who, go, over }, who, names, talk, films(X), cast, more, place }. All of it may be left out
import base from './base.js';
import moves from './moves.js';
import doorman from './doorman.js';
import house from './house.js';
import stowe from './stowe.js';
export const PARTS = [base, moves, doorman, house, stowe];
export const all = k => Object.assign({}, ...PARTS.map(p => p[k] || {})), list = k => PARTS.flatMap(p => p[k] || []);
// what the drawing sides of all parts do, as one
export function join(X) {
  const L = PARTS.map(p => p.make?.(X)).filter(Boolean), on = {}; for (const l of L) for (const [k, f] of Object.entries(l.on || {})) { const was = on[k]; on[k] = was ? e => { was(e); f(e); } : f; }
  return { on, tick(dt, G) { for (const l of L) l.tick?.(dt, G); }, reset() { for (const l of L) l.reset?.(); }, leave() { for (const l of L) l.leave?.(); }, ...Object.fromEntries(['who', 'go', 'over'].map(k => [k, Object.assign({}, ...L.map(l => l[k] || {}))])) };
}
