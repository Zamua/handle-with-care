// PLACE=dawn node dev/dawn-lamp.mjs [part]: the lighthouse stretch in the rules alone, without pictures. First: python3 bake/dawn.py dry. Parts: way (all of it), climb, thumbs, down, fall, back, inside, red, silk, under, after, lost
process.env.PLACE = 'dawn'; const { start, THREE } = await import('./home-kit.mjs'), { lampway } = await import('./lamp-way.mjs'), pick = process.argv[2]; let bad = 0; const NO = { silent: true };
const part = (n, f) => { if (pick && pick !== n) return; console.log(n); const r = f(); if (r === false) { bad++; console.log('  NO', n); } else console.log('  ok', n); };
const won = { done: ['z:rock'] }, at = (save = won, o = {}) => { save = { ...save, done: ['lit:market', 'lit:hill', ...save.done || []] }; const K = start({ check: 'rock', ...save }, { ...NO, ...o }); K.wait(.6); return { K, L: lampway(K, THREE) }; };
part('way', () => { const { K, L } = at({}, { silent: false }); K.fight('rock'); const t = K.T; const r = L.all(); console.log('   from the fight to the ground', (K.T - t).toFixed(0) + 's'); return r && K.ok; });
part('climb', () => { const { K, L } = at({ ...won, check: 'rock2' }); const t = K.T; const r = L.climb() && L.top(); console.log('    up in', (K.T - t).toFixed(0) + 's, falls', L.falls); return r && K.ok && !L.falls; });
part('thumbs', () => { let n = 0, f = 0, T = 0; for (let i = 0; i < 12; i++) { const { K, L } = at({ ...won, check: 'rock2' }), t = K.T; if (L.climb({ sloppy: 35, wait: i % 3 * .3, quiet: true }) && L.top({ sloppy: 35 })) n++; f += L.falls; T += K.T - t; } console.log('    ', n, 'of 12 up there, falls', f, 'seconds', (T / 12).toFixed(0)); return n === 12; });
part('down', () => { const { K, L } = at({ ...won, check: 'rock2' }); K.H.put(L.S.deckP.x + 1.8, 36.2 + 29.6, L.S.deckP.z, 0); K.wait(.3); return L.down() && K.ok; });
(await import('./dawn-lamp-more.mjs')).more(part, at, won);
console.log(bad ? bad + ' BAD' : 'ALL RIGHT'); process.exit(bad ? 1 : 0);
