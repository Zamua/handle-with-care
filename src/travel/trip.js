// Where the van goes, and what a save looks like after he has gone from one place to another. Knows nothing of pictures, so it can be tried without a page (dev/trip.mjs)
// q: a save, as G.save() gives it: { place, done, at: { place: { done, .. } }, open }
const ORDER = ['quay', 'wood', 'hall', 'snow', 'cloud', 'city', 'works', 'home', 'ship', 'dawn', 'heap', 'rust', 'twice'];
// ---- the second story, on Sheen: its places in their order, and those that are there to be played. The others stand on the map with 'Coming soon'
export const SHEEN = ['heap', 'rust', 'twice', 'mint', 'nest'], THERE = SHEEN.filter(id => ORDER.includes(id));
// the places the van stands in. What he left there stays as it was, finished or not
export const STOPS = ['quay', 'wood', 'snow', 'cloud', 'city', 'ship', 'dawn', 'heap'];
// the spots on the map, and which of them a place belongs to: the storage hall lies inside Whistle Mountain, the clockworks under Overmuch, and Pell Quay is one place by day, by night and in the morning
export const SPOT = { quay: 'quay', home: 'quay', ship: 'quay', dawn: 'quay', wood: 'wood', hall: 'snow', snow: 'snow', cloud: 'cloud', city: 'city', works: 'city', heap: 'sheen', rust: 'sheen', twice: 'sheen' };
const did = (q, id) => (q?.place === id ? q.done : q?.at?.[id]?.done) || [];
export const over = (q, id) => did(q, id).some(k => k === 'end' || k === 'again');
export const been = (q, id) => q.place === id || !!q.at?.[id] || !!q.open?.includes(id);
// is the hoverboard his? Dot gives it to him in Overmuch, and from then on he always has it with him
export const boarded = q => did(q, 'city').includes('met:dot') || ['works', 'home', 'ship', 'dawn'].some(p => q?.place === p || q?.at?.[p]);
// where the story goes on: the last place he has reached, or the one after it. null: he has seen it all
export const story = q => { const i = ORDER.findLastIndex(id => been(q, id)); return ORDER[i] === 'dawn' && !opened(q) || !over(q, ORDER[i]) ? ORDER[i] : ORDER[i + 1] || null; };
// has he opened the parcel that stands beside the van after the first story? From then on he knows of Sheen
export const opened = q => [...(q?.place === 'dawn' ? q.said : q?.at?.dawn?.said) || []].includes('parcel') || THERE.some(id => been(q, id));
// Sheen's own map: what stands on it. to: he can go there, on: the story goes on there, soon: not built yet. null: he doesn't know of it
export const sheen = q => { if (!opened(q)) return null; const s = story(q); return Object.fromEntries(SHEEN.map(id => [id, { soon: !THERE.includes(id), on: s === id, here: q.place === id, to: THERE.includes(id) && id !== q.place && (been(q, id) || s === id) ? id : null }])); };
// In the story the van gets stuck in the snow on Whistle Mountain. Once he has the hoverboard it is his again, and stands on a spot of its own: x, y, z, where its nose points, how far a wall is. In the morning at Pell Quay it is back in its yard after the end
const PARK = { snow: [14.5, 106, 89, 0], cloud: [3, 20, 62, 180], city: [24.1, 4.2, -62, 180], dawn: [-71.9, 8, 43.2, 180, 1.6], heap: [-4.4, 0, -7.2, 15] };
export const parked = q => PARK[q.place] && (q.place === 'heap' || (q.place === 'dawn' ? q.done.includes('end') : boarded(q))) ? PARK[q.place] : null;
// may he take the van here: at Pell Quay the story has to be done, or its own first flight would be spoiled. In the forest the van is broken when he comes down for the first time: until he has done something there
export const mayFly = q => q.place === 'quay' ? over(q, 'quay') || !!q.at?.wood : q.place === 'wood' ? q.done.length > 0 : q.place === 'ship' ? !over(q, 'ship') : !!parked(q);
// Nan stands beside the van wherever it lands, as soon as there is a boss to tell her about: then nobody has to walk through a whole place for a rematch. x, y, z, where she looks (checked by dev/nan-spots.mjs, which also finds spots)
export const NAN = { quay: [-78.9, 8, 40.2, 120], wood: [4.3, 2.54, 80, 180], snow: [19.5, 105.98, 87, 315], cloud: [-2, 20, 64, 135], city: [22, 4.16, -56.5, 180], dawn: [-78.9, 8, 40.2, 120] };
// what he can pick on the map: { spot: { to, more, here, on } }. more: a second place at the same spot, on: the story goes on there ('to' or 'more')
export function choices(q) {
  const s = story(q), L = {}, know = id => been(q, id) || s === id, put = (k, to, more) => { if (to === q.place) to = null; if (to || more) L[k] = { to, more, on: s && s === to ? 'to' : s && s === more ? 'more' : null }; };
  put('quay', been(q, 'dawn') || s === 'dawn' ? 'dawn' : ['home', 'ship'].includes(s) ? s : know('quay') ? 'quay' : null); put('wood', know('wood') ? 'wood' : null);
  put('snow', know('snow') ? 'snow' : know('hall') ? 'hall' : null, know('snow') && been(q, 'hall') ? 'hall' : null); put('cloud', know('cloud') ? 'cloud' : null); put('city', know('city') ? 'city' : null, know('works') ? 'works' : null); if (opened(q)) L.sheen = { to: null, more: null, sheet: 'sheen', on: SHEEN.includes(s) && SPOT[q.place] !== 'sheen' ? 'to' : null }; return L;
}
// why he can't take it now, in a few words for the pause menu: where the story has it. null: he can, or there is nothing to tell yet
export const gone = q => vanFrom(q) ? null : q.place === 'home' ? 'in the post' : q.place === 'dawn' ? 'after the end' : ['snow', 'cloud', 'city'].includes(q.place) ? 'in the snow' : null;
// they fly: from beside the van to another spot
export const flies = (from, to) => STOPS.includes(from) && SPOT[from] !== SPOT[to];
// where the van is that takes him away from here: the one here, or that of the place he went in from on foot. null: there is none
export const vanFrom = q => parked(q) || ['quay', 'wood', 'ship'].includes(q.place) && mayFly(q) ? q.place : ['rust', 'twice'].includes(q.place) ? 'heap' : ['hall', 'works'].includes(q.place) && boarded(q) && been(q, SPOT[q.place]) ? SPOT[q.place] : null;
// no place starts anew. van: he goes there by van. back: he goes on where he was, first: he has never been there
export function trip(q, id, PLACES, van = false) {
  const b = q.at[id], P = PLACES[id], back = !!b, o = { ...q, at: { ...q.at, [q.place]: { check: q.check, done: q.done, said: q.said, gone: q.gone } } }; delete o.at[id];
  /* a place he has finished has nothing left to go on with: he is beside the van */ Object.assign(o, back ? b.done.includes('end') && (van || !P.stays) ? { ...b, check: P.first } : b : { check: P.first, done: [], gone: [], said: q.said.filter(k => k.startsWith('t:')) }); o.open = [...new Set([...q.open, q.place, id])]; o.place = id; return { q: o, back, first: !b };
}
