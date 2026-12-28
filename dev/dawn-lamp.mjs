// PLACE=dawn node dev/dawn-lamp.mjs [part]: the lighthouse stretch in the rules alone, without pictures. First: python3 bake/dawn.py dry. Parts: way (all of it), climb, rings, down, fall, red, silk, under, after, lost
process.env.PLACE = 'dawn'; const { start, THREE } = await import('./home-kit.mjs'), { lampway } = await import('./lamp-way.mjs'), pick = process.argv[2]; let bad = 0; const NO = { silent: true };
const part = (n, f) => { if (pick && pick !== n) return; console.log(n); const r = f(); if (r === false) { bad++; console.log('  NO', n); } else console.log('  ok', n); };
const won = { done: ['z:rock'] }, at = (save = won, o = {}) => { const K = start({ check: 'rock', ...save }, { ...NO, ...o }); K.wait(.6); return { K, L: lampway(K, THREE) }; };
part('way', () => { const { K, L } = at({}, { silent: false }); K.fight('rock'); const t = K.T; const r = L.all(); console.log('   from the fight to the ground', (K.T - t).toFixed(0) + 's'); return r && K.ok; });
part('climb', () => { const { K, L } = at({ ...won, check: 'rock2' }); return L.climb() && K.ok; });
part('rings', () => { const { K, L } = at({ ...won, check: 'rock2' }); K.H.put(78 + Math.sin(3.28) * 3.8, 36.2 + 18.95, 63.5 + Math.cos(3.28) * 3.8, 2.4); K.wait(.3); return L.rings() && K.ok; });
part('down', () => { const { K, L } = at({ ...won, check: 'rock2' }); K.H.put(L.S.deckP.x + 1.8, 36.2 + 29.6, L.S.deckP.z, 0); K.wait(.3); return L.down() && K.ok; });
(await import('./dawn-lamp-more.mjs')).more(part, at, won);
console.log(bad ? bad + ' BAD' : 'ALL RIGHT'); process.exit(bad ? 1 : 0);
