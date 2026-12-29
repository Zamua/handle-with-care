// he rides at her islands from many sides, without a page: nothing may push or turn him, and she must be ahead of him, never under him
process.env.PLACE = 'dawn'; process.env.BIN = 'public/dawn.bin'; const { start, PLACES } = await import('./home-kit.mjs'), { player } = await import('./tilly-bot.mjs'), SAY = process.env.SAY;
const from = [[96, -40], [120, 90], [150, 140], [262, 170], [262, -170], [420, 60], [420, -90], [200, -150]]; let bad = 0;
for (const [x, z] of from) for (const pace of [1, 0]) {
  const K = start({ done: ['lit:market', 'lit:hill', 'lit:rock', 'z:market', 'z:hill', 'z:rock', 'one', 'chased', 'beat', 'end', 'z:bay'], arms: { tacker: { lvl: 1, ammo: 99 } }, cur: 'tacker' }, { silent: true, on(k) { if (/tillyfling|tillyup/.test(k)) seen.push(k); } }), seen = [], { G, H, tick } = K; tick(); const S = G.dawn, B = S.ride, T = S.tilly, bot = player(K, PLACES.dawn.tillyTests, 'idle'); H.put(x, .4, z, 1); B.rider = null; H.seat = null; B.pos.copy(H.pos); B.mount(H);
  let push = 0, least = 1e9, slow = 0, vx = 0, vz = 0, fast = 0, woke = 0, most = 0, dips = 0, was = 0, up = 0, n = 0; const yaw = Math.atan2(262 - x, -z);
  for (let i = 0; i < 60 * 60 && !T.zone; i++) {
    const on = T.st === 'lure', c = T.rig.base; tick(bot.steer(on && T.t > 2 ? Math.atan2(c.x - H.pos.x, c.z - H.pos.z) : yaw, { fire: !!pace })); const v = Math.hypot(B.vel.x, B.vel.z), d = Math.hypot(H.pos.x - c.x, H.pos.z - c.z);
    if (T.fly) push++; if (i > 90 && fast > 20 && v < fast * .72) slow++; if (i > 90) push = Math.max(push, Math.hypot(B.vel.x - vx, B.vel.z - vz) > 2.5 ? push + 1 : push); fast = v; vx = B.vel.x; vz = B.vel.z;
    if (on) { woke ||= i / 60; n++; if (T.rig.S.dy > -125) { least = Math.min(least, d); up++; } most = Math.max(most, d); if (T.dip && !was) dips++; was = T.dip; }
    if (SAY && i % 60 === 59) console.log((i / 60).toFixed(0), T.st, 'he', K.at(), v.toFixed(0), 'she', c.x.toFixed(0), c.z.toFixed(0), 'gap', d.toFixed(0), T.lv?.toFixed(0), T.dip ? 'under' : '', T.rig.S.dy.toFixed(0)); }
  const good = !push && !slow && least > 74 && most < 330 && T.zone; if (!good) bad++; console.log(good ? 'good' : 'BAD ', x, z, pace ? 'full' : 'easy', 'woke', woke.toFixed(1), 'pushed', push, 'slowed', slow, 'nearest', least.toFixed(0), 'farthest', most.toFixed(0), 'dives', dips, 'seen', (up / n).toFixed(2), T.st); }
console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
