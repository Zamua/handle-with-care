// The parts of the last level. Each is one file here (what happens) and one in bake/dawn_parts (what stands there), so that several people can build at the same time.
// A part: { id, ent(G, e), before(G, dt, I), after(G, dt, I), held(G, z), make(X) -> { on, tick(dt, G), reset(), leave(), who, go, over }, who, names, talk, films(X), cast, more, lend (model files of other levels, as 'hall_models.bin') }. All of it may be left out
import calls from '../home/calls.js'; import ride from './ride.js'; import sky from './sky.js'; import lamp from './lamp.js'; import stack from './stack.js'; import chase from './chase.js'; import engine from './engine.js'; import carry from './carry.js'; import tilly from './tilly.js'; import haul from './haul.js'; import downline from './downline.js'; import cast from './cast.js'; import end from './end.js'; import scenes from './scenes.js';
export const PARTS = [calls, ride, tilly, chase, sky, carry, lamp, stack, haul, downline, engine, cast, end, scenes];
export const all = k => Object.assign({}, ...PARTS.map(p => p[k] || {})), list = k => PARTS.flatMap(p => p[k] || []);
// what the drawing sides of all parts do, as one
export const join = X => merge(PARTS.map(p => p.make?.(X)).filter(Boolean));
export function merge(L) {
  const on = {}; for (const l of L) for (const [k, f] of Object.entries(l.on || {})) { const was = on[k]; on[k] = was ? e => { was(e); f(e); } : f; }
  return { on, riding: L.find(l => l.riding)?.riding, tick(dt, G) { for (const l of L) l.tick?.(dt, G); }, reset() { for (const l of L) l.reset?.(); }, leave() { for (const l of L) l.leave?.(); }, ...Object.fromEntries(['who', 'go', 'over'].map(k => [k, Object.assign({}, ...L.map(l => l[k] || {}))])) };
}
