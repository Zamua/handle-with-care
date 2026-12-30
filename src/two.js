// Hob & Dennis and Hob & Dennis 2 were one game for a day, with one save. split(q): that save as two, { one, two }, or null if there is nothing of the second game in it. Knows no page (dev/apart.mjs)
import { SHEEN } from './travel/trip.js'; import { ARMS } from './sim/arms.js';
const on = id => SHEEN.includes(id), pick = (o, f) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => f(k))), two = k => !!ARMS[k]?.two, none = { check: '', done: [], said: [], gone: [] };
export function split(q) {
  const at = q.at || {}, arms = q.arms || {}, open = q.open || [], been = SHEEN.filter(id => q.place === id || at[id] || open.includes(id));
  if (!been.length) return null;
  const here = on(q.place), rest = ({ check, done, said, gone }) => ({ check, done, said, gone }), tips = (q.said || []).filter(k => k.startsWith('t:'));
  // ---- the second one goes on where he was on Sheen last
  const p2 = here ? q.place : SHEEN.findLast(id => at[id]) || been[0], mine = pick(arms, two), cur = [q.cur, q.was].find(k => mine[k]) || Object.keys(mine)[0] || '';
  const b = { ...q, place: p2, ...(here ? rest(q) : at[p2] || { ...none, said: tips }), at: pick(at, id => on(id) && id !== p2), open: open.filter(on), arms: mine, cur, was: '', book: {}, wear: {}, parts: [], run: 1 };
  // ---- the first one is back at Pell Quay, or wherever the van left him
  const p1 = here ? at.dawn ? 'dawn' : Object.keys(at).findLast(id => !on(id)) || 'quay' : q.place, old = pick(arms, k => !two(k)), was = [q.cur, q.was].find(k => old[k]) || Object.keys(old)[0] || '', a = { ...q, place: p1, ...(here ? at[p1] || { ...none, said: tips } : rest(q)), at: pick(at, id => !on(id) && id !== p1), open: open.filter(id => !on(id)), arms: old, cur: was, was: '' };
  a.said = a.said.filter(k => k !== 'parcel'); return { one: a, two: b };
}
// how the second game begins
export const START = { place: 'heap', check: '', done: [], gone: [], said: ['t:boom', 't:hot', 't:solder'], at: {}, open: ['heap'], money: 0, solder: 0, xp: 0, lvl: 5, wrench: { lvl: 4, xp: 0 }, arms: {}, cur: '' };
// ... and where its opening is told: Pell Quay, everybody back at home. Never kept
export const BEFORE = { ...START, place: 'dawn', check: 'quay', done: ['lit:market', 'lit:hill', 'lit:rock', 'chased', 'beat', 'end'], open: ['dawn'] };
