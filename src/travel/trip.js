// What a save looks like after he has gone from one place to another. Knows nothing of pictures, so it can be tried without a page (dev/trip.mjs)
// the places the van flies between. What he left there stays as it was, finished or not
export const STOPS = ['quay', 'wood'];
export const flies = (from, to) => from !== to && STOPS.includes(from) && STOPS.includes(to);
// may he take the van here: the first place has to be done, or the story's own first flight would be spoiled. In the forest the van is broken when he comes down for the first time: until he has done something there
export const mayFly = (id, done, at = {}) => STOPS.includes(id) && (id === 'quay' ? done.has('end') || !!at.wood : done.size > 0);
// q: the save, from G.save(). words: what has been said in a place that starts anew. van: he flies there. back: he goes on where he was, new: he has never been there
export function trip(q, id, PLACES, words, van = false) {
  const b = q.at[id], P = PLACES[id], back = !!b && (van || !b.done.includes('end') || !!P.stays), o = { ...q, at: { ...q.at, [q.place]: { check: q.check, done: q.done, said: q.said, gone: q.gone } } }; delete o.at[id];
  /* a stop he has finished has nothing left to go on with: he is beside the van */ Object.assign(o, back ? van && b.done.includes('end') ? { ...b, check: P.first } : b : { check: P.first, done: b ? ['again'] : [], gone: [], said: b ? words(P) : q.said.filter(k => k.startsWith('t:')) }); o.open = [...new Set([...q.open, q.place, id])]; o.place = id; return { q: o, back, first: !b };
}
