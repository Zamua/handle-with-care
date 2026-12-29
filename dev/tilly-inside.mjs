// node dev/tilly-inside.mjs [n]: up on her shoulders and her neck he runs, jumps and glides about at random, and climbs now and then, n times a round, without a page. He may fall off, but never be inside her. FROM=, FPS=, V=1
process.env.PLACE = 'dawn'; process.env.BIN ||= 'public/dawn.bin'; const { start, THREE, PLACES } = await import('./home-kit.mjs'), { player } = await import('./tilly-bot.mjs'), R = PLACES.dawn.tillyTests, V = THREE.Vector3, N = +(process.argv[2] || 10), from = +(process.env.FROM || 0); let bad = 0, all = 0;
for (const round of [1, 2]) for (let s = from; s < from + N; s++) {
  let h = s * 7919 + round * 104729 + 1; const rnd = () => (h = (h * 48271) % 2147483647) / 2147483647, K = start({ done: ['lit:market', 'lit:hill', 'lit:rock', 'z:market', 'z:hill', 'z:rock', 'one', 'chased', 'beat', 'end', 'z:bay'], arms: { tacker: { lvl: 1, ammo: 99 } }, cur: 'tacker' }, { silent: true, on() { } }), { G, H, tick } = K, S = G.dawn; tick(); const B = S.ride, T = S.tilly; H.put(100, .4, -40, 1.57); B.pos.copy(H.pos); B.mount(H); T.kept.n = round; H.put(860, .4, -380, 1.9); B.pos.copy(H.pos); B.mount(H); T.w = new V(); R.arrive(T, false);
  const bot = player(K, R, 'ram'), t0 = K.T; let deep = 0, where = '', n = 0, on = 0, mode = 0, till = 0, I = {}, run = 0;
  while (K.T - t0 < 170 && T.st === 'fight' && T.n === round) {
    H.hp = H.hpMax; T.clock = K.T + s * 1.7; const up = T.move?.m === 'on' && !T.fly && !B.rider; if (up) on += 1; if (K.T > till) { till = K.T + .4 + rnd() * 2.5; mode = rnd() < .45 ? 0 : 1; const w = rnd() * 6.28, k = rnd() < .2 ? 0 : 1; I = { x: Math.sin(w) * k, z: Math.cos(w) * k, held: rnd() < .7 }; }
    if (up && mode) tick({ ...I, jump: rnd() < .05 }); else tick(bot.think());
    if (T.move?.m === 'on' && !T.fly && !B.rider && !H.hook && !H.pull) { const d = R.within(T, H.pos); if (d <= (H.cling ? 1.8 : .8)) run = 0; else { run++; if (run > 4) n++; if (d > deep) { deep = d; where = `${T.move.t.toFixed(1)}s ${H.st} at ${K.at()}`; } } }
  }
  all++; const b = n > 0; /* a single step nobody sees */ if (b) bad++; if (b || process.env.V) console.log(b ? 'BAD ' : 'good', 'round', round, 'try', s, 'steps up there', on, 'inside for longer', n, deep ? 'deepest ' + deep.toFixed(1) + ' m, ' + where : '');
}
console.log(bad ? `${bad} of ${all} BAD` : `all ${all} good`); process.exit(bad ? 1 : 0);
