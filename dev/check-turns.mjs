// after the end every checkpoint counts again: where two overlap, only one of them may speak
process.env.PLACE = 'dawn'; process.env.BIN = 'public/dawn.bin'; const { start } = await import('./home-kit.mjs'); let bad = 0, n = 0;
const K = start({ done: ['lit:market', 'lit:hill', 'lit:rock', 'z:market', 'z:hill', 'z:rock', 'one', 'chased', 'beat', 'end', 'z:bay'], arms: { tacker: { lvl: 1, ammo: 99 } }, cur: 'tacker' }, { silent: true, on(k) { if (k === 'check') n++; } }), { G, H, tick } = K; G.roam = true; tick();
for (const k of G.checks) { H.pos.copy(k.p); H.pos.y += .05; H.vel.set(0, 0, 0); for (let i = 0; i < 30; i++) tick(); n = 0; for (let i = 0; i < 180; i++) tick(); if (n > 1) { bad++; console.log('TAKES TURNS', k.id, n); } }
console.log(bad ? bad + ' BAD' : 'all good, ' + G.checks.length + ' places'); process.exit(bad ? 1 : 0);
