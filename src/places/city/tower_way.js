// The way up through the clock tower, from where he stands to the next thing to get to: the marker points there (goals.js), and the lift he needs calls him (tower_draw.js). Heights count from the top of the steps
const max = Math.max, abs = Math.abs;
// n: how far along he is, at: { x, y, z } in the world, lift: which one he has to stand in now
export function wayUp(G) {
  const T = G.tower, H = G.hero; if (!T?.o || T.war || G.done.has('struck')) return null; const o = T.o, x = H.pos.x - o.x, z = H.pos.z - o.z, y = T.hy ?? H.pos.y - o.y, side = max(abs(x), abs(z)), on = id => G.done.has('d:clock-' + id), to = (n, X, Y, Z, lift) => ({ n, at: { x: o.x + X, y: o.y + Y, z: o.z + Z }, lift }), bolt = (n, id) => { const p = G.valves.find(v => v.id === 'clock-' + id)?.p; return p ? { n, at: p } : null; }, ride = (n, i, exit) => { const l = T.lifts[i]; return !l ? null : l.in(H.pos) ? { n, at: { x: o.x + exit[0], y: o.y + exit[1], z: o.z + exit[2] } } : { n, at: l.m.pos, lift: i }; };
  if (side > 15 || y < 6.5 && side > 11.5) return null; if (y < 6.5) return to(0, 3, 1.5, 9.4); if (!on('wheel')) return bolt(1, 'wheel');
  if (y < 29) return ride(2, 0, [-6.6, 30, -3.4]); if (y < 43) return to(3, 3, 43.6, -3); if (y < 47.5) return to(4, -2.7, 45.4, -3.6); if (!on('pendulum')) return bolt(5, 'pendulum');
  if (H.gnd?.mover === T.tray) return to(8, 7.6, 56.2, 0); if (y < 49.2) return to(6, -7.6, 49.7, 5.6); if (y < 51.2) return to(7, -7.6, 51.6, 2.4); if (y < 55.8) return { n: 8, at: T.tray.pos }; if (y < 91.5) return ride(9, 1, [6.6, 92.4, -3.4]);
  if (y < 94.4) return to(10, -6.4, 94.8, .4); if (y < 97) return to(11, -7.6, 97.3, 5); return bolt(12, 'hand');
}
