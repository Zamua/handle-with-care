// Under a quay there is a roof and walls, but water below: the board has to stay under him there. node dev/quay-under.mjs
const { load } = await import('./check/load.mjs'); const { ride, room } = await import('../src/sim/ride.js'); const C = load('city'), G = C.game, H = G.hero; let out = 0; const p = H.pos.clone().set(-368, 0, 101), closed = room(G.ph, p);
const go = water => { const B = { rider: H, water, t: 2, pos: p, yaw: 0, floor: () => p.y, off() { out++; this.rider = null; }, own() { }, ready: () => false }; H.seat = B; H.pos.copy(p); out = 0; ride(G, B, .016, {}, {}); H.seat = null; return out; };
const wet = go(true), dry = go(false), ok = closed && !wet && dry; console.log(ok ? 'ALL GOOD' : 'FAILED', { closed, wet, dry }); process.exit(ok ? 0 : 1);
