// Somebody who rides a long ride (src/sim/rides.js) and sees what is coming
// look: how many metres ahead he reads, slow: seconds before his thumb does it
export const player = (slow, rnd = Math.random) => { let plan = null, rest = 0; return (q, R, t) => {
  if (!q || q.u === undefined || q.fall) { plan = null; return; } if (rest > t) return; if (plan) { if (t < plan.t) return; const w = plan.w; plan = null; rest = t + .12; return w; } if (q.hop || q.y > 0) return;
  const u = q.u, v = q.v, T = R.things.filter(o => o.up && o.r === q.r && o.u > u - 1).sort((a, b) => a.u - b.u), hard = T.find(o => o.k === 'block' || o.k === 'cart'), stop = Math.min(q.r.last ? 1e9 : q.r.u1, hard ? hard.u - 2 : 1e9), soft = T.find(o => (o.k === 'low' || o.k === 'bar' || o.k === 'gift') && o.u - u < v * .32 + 1);
  if (soft && !plan) return soft.k === 'bar' ? { duck: 1 } : { jump: 1 };
  if (stop - u < v * 1.6) { const free = [1, -1].map(d => [d, R.beside(q.r, u, q.r.side(u), d, v)]).filter(([, o]) => o).map(([d, o]) => { const n = R.things.filter(x => x.up && x.r === o.r && x.u > u && (x.k === 'block' || x.k === 'cart')).map(x => x.u); return [d, Math.min(o.r.last ? 1e9 : o.r.u1, ...n)]; }).filter(([, e]) => e > stop + 1).sort((a, b) => b[1] - a[1]); if (free.length) plan = { t: t + slow, w: { side: free[0][0] } }; } }; };
// the same as buttons for Game.step: rides from where he hangs until he is off it
export const press = (H, t, think) => { const R = H.rail?.r.ride; if (!R) return {}; const w = think(H.rail, R, t) || {}, d = R.way.dir(R.u), l = Math.hypot(d.x, d.z), s = w.side || 0; return { x: -d.z / l * s, z: d.x / l * s, jump: !!w.jump, low: !!w.duck }; };
