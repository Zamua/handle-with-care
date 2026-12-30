// The small errands of the city he has said yes to (people.js): what is to be done now, in a few words, whose spot it is, and where. For the light over the spot, the tag on the screen, the pause page and the map
export function wishes(G) {
  const P = G.city?.people; if (!P?.spots) return []; const by = P.by, D = G.done, S = P.spots, on = id => D.has('a:' + id) && !D.has('e:' + id), L = [], add = (id, t, who, ...at) => L.push({ id, t, who, at: at.filter(Boolean) });
  if (on('soup')) P.soup > 0 ? add('soup', 'Bring Mr Reed his soup', 'Mr Reed', by.reed) : add('soup', 'Get fresh soup from the cook', 'The cook', by.cook); if (on('dog')) P.dog.on ? add('dog', 'Bring Poppy her dog', 'Poppy', by.poppy) : add('dog', 'Find Poppy\'s dog', 'The dog', P.dog); if (on('beach')) add('beach', 'Take the waiter to the sea', 'The sea', S.sea);
  if (on('keys')) add('keys', 'Bring the Pickles their key', 'The Pickles', by.pickle); if (on('lights')) add('lights', 'Knock on Lola\'s lights', 'Lola', ...S.lamps.filter((l, i) => !P.lamps[i])); if (on('hat')) add('hat', 'Bring the cat her hat, slowly', 'The cat', P.cat);
  if (on('pigeons')) add('pigeons', 'Make the pigeons fly up', 'Pigeons', flock(G, by.moss)); if (on('jump')) add('jump', 'Jump the canal from the ramp', 'The ramp', S.ramp);
  const k = L.findIndex(o => o.id === P.now); if (k > 0 && !(L[0].id === 'soup' && P.soup > 0)) L.unshift(...L.splice(k, 1)); return L;      // hot soup can't wait
}
// the nearest pigeon that still sits, near enough to her to count
function flock(G, moss) { let o = null, b = 1e9; const H = G.hero.pos; for (const f of G.city.fauna?.birds || []) { const d = f.up > 0 || Math.hypot(f.x - moss.x, f.z - moss.z) > 70 ? 1e9 : Math.hypot(f.x - H.x, f.z - H.z); if (d < b) { b = d; o = f; } } return o ? { x: o.x, y: moss.y, z: o.z } : moss; }
