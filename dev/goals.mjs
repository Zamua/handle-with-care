// node dev/goals.mjs: the goal on the pause page (src/places/goals.js). At every checkpoint of every level there is one, with a step to do and a place for it; done one after the other they go forward only; at the end nothing is open. Without a page, a few seconds. On a real way: NODE_OPTIONS="--import ./dev/goaltell.mjs" node dev/walk-<place>.mjs. Pictures: dev/goal-look.mjs
import { load, lib_ } from './check/load.mjs'; const { PLACES, GOALS, goalOf } = lib_; let bad = 0, n = 0; const is = (w, ok, x = '') => { n++; if (!ok) { bad++; console.log('BAD', w, x); } };
for (const id in PLACES) {
  const C = load(id), G0 = C.fresh({}), all = GOALS[id]; is(`${id} has no goals`, all); if (!all) continue; const stages = all.flatMap(([, ...S]) => S).map(s => Array.isArray(s[0]) ? s : [s]);
  for (const [g] of all) is(`${id}: "${g}" is too long`, g.length <= 34); for (const q of stages.flat()) { is(`${id}: "${q[0]}" is too long`, q[0].length <= 33); const p = q[2](G0); is(`${id}: "${q[0]}" has no place`, p && [p.x, p.y, p.z].every(Number.isFinite), JSON.stringify(p)); }
  const good = (w, G) => { const g = goalOf(G); is(`${w}: nothing to do`, g && !g.over && g.steps.some(s => !s.ok) && g.at, JSON.stringify(g)); is(`${w}: too many steps`, g.steps.length <= 3); return g; };
  // every checkpoint, as in an old save that knows nothing else, and in a level played again
  for (const k of G0.checks) for (const done of [[], ['again']]) good(`${id} at ${k.id}`, C.fresh({ check: k.id, done }));
  // a save from every fight and bolt
  const F = Object.keys(G0.zones).filter(z => !G0.zones[z].boss).map(z => 'z:' + z), B = G0.valves.flatMap(o => ['r:' + o.id, ...(o.opens ? ['d:' + o.opens] : []), ...(o.lamps ? ['lit:' + o.lamps] : []), ...(o.hook ? ['b:' + o.hook] : [])]); for (const d of [...F, ...B]) good(`${id} with ${d}`, C.fresh({ check: G0.checks[0].id, done: [d] }));
  // the way through: from checkpoint to checkpoint with what lies behind him; the stage never goes back
  let i = -1; if (!G0.roam) for (const k of G0.checks) { const G = C.fresh({ check: k.id }), g = good(`${id} on the way at ${k.id}`, G); is(`${id}: goes back at ${k.id}`, g.i >= i, i + ' to ' + g.i); i = g.i; }
  for (const k of ['beat', 'end']) { const g = goalOf(C.fresh({ check: G0.checks.at(-1).id, done: [k] })); is(`${id}: something is open after ${k}`, g.over && g.steps.every(s => s.ok) && !g.at, JSON.stringify(g)); }
}
console.log(bad ? bad + ' bad of ' + n : 'all good, ' + n + ' checks'); process.exit(bad ? 1 : 0);
