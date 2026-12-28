// node dev/dawn-chase.mjs: the way back over the bay three times: bits of the ship really fall, a mark is there before each, nobody is held up for long, nothing is left behind
process.env.PLACE = 'dawn'; const { start, THREE } = await import('./home-kit.mjs'), { boarder } = await import('./board-kit.mjs'); let ok = true; const check = (c, ...m) => { if (!c) { ok = false; console.log('  !!', ...m); } };
for (let r = 0; r < 3; r++) {
  let fell = 0, hit = 0, unseen = 0; const K = start({}, { silent: 1, on(k, d) { if (k === 'splashed') { fell++; if (!K.G.warns.some(w => Math.hypot(w.p.x - d.p.x, w.p.z - d.p.z) < .5)) unseen++; } if (k === 'bump') hit++; } }), { G, H } = K, S = G.dawn, C = S.course, movers = G.ph.movers.length;
  for (const id of ['market', 'hill', 'rock']) { G.done.add('lit:' + id); G.done.add('z:' + id); G.zones[id].fin = true; } G.done.add('one'); K.wait(.2); H.put(C.p.x, C.p.y + .1, C.p.z, C.yaw); S.ride.rider = null; S.ride.pos.copy(C.p); S.ride.yaw = C.yaw; S.ride.vel.set(0, 0, 0); C.i = 0;
  const B = boarder(K, THREE), t = K.T; for (const q of C.L) B.to(q.p.x, q.p.y > 1 ? 3.2 : 0, q.p.z, { near: q.r - 3, stay: 1, v: 1, till: () => G.done.has('chased') }); const T = K.T - t; if (H.seat) B.off(); K.wait(16);
  console.log('  run', r + 1, T.toFixed(0) + 's', 'fell', fell, 'bumps', hit, 'without a mark', unseen, 'left', S.bits.length, 'movers', G.ph.movers.length - movers);
  check(G.done.has('chased'), 'not over'); check(fell >= 8, 'too few fell'); check(!unseen, 'no mark'); check(!S.bits.length, 'something is left'); check(T < 60, 'held up');
}
console.log(ok ? 'THE WAY BACK WORKS' : 'NOT YET'); process.exit(ok ? 0 : 1);
