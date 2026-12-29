// The way to a goal, spot by spot, where a straight line would send him into a wall or past the stairs. goals.js asks here where the marker goes next.
// WAYS[place][words of the step]: the spots he walks to, one after the other: [x, y, z, words] (words '': something that moves takes him there, at rest there is no floor), or a function(G) that gives { x, y, z, now } for what moves. Taken from ways really walked (dev/marks.mjs tries them). Nothing is remembered: how far he is follows from where he stands, so a fall, an old save or a way of his own can't break it
const { hypot, abs, sin, cos, PI } = Math, HIGH = 2.2, V = (x, y, z, now, hold) => ({ x, y, z, now, hold }), valve = (G, id) => G.valves.find(o => o.id === id);
// level 8: Finch, and once he has been called his balloon, which waits down there
const finch = G => { if (!G.done.has('finch')) return V(-126.4, 23.5, 14.2, 'Finch has a balloon', true); const o = G.home?.balloons?.find(o => o.id === 'finch'); return o ? o.m.pos : V(-119.4, 23.8, 10.4); };
// the small house on the square, that turns its way up round the tower once the robots are beaten
const turning = G => { const m = G.hill?.turn?.m; return m ? { x: m.pos.x, y: m.pos.y, z: m.pos.z, now: 'The little house goes up' } : V(-156, 36, 5); };
export const WAYS = {
  quay: { 'Go over the roofs to the market': [[-86, 11, -40]], 'Ride the rail to the harbour': [[-42, 15, -58]], 'Cross to the lighthouse': [[71.4, 3, .2], [74, 3, 10], [74, 3.6, 22]] },
  wood: { 'Climb up into the trees': [[0, 2.6, 53], [3, 3, 24], [-8, 10.6, 7], [-2.7, 10.5, 1.7]], 'Swing across to the big tree': [[168, 5, -20], [166, 6, -84]],
    'Climb the big tree': [[162, 6, -80], [146, 12, -81], [141, 12, -84], [134, 20, -94], [140, 28, -115], [150, 27.8, -120]] },
  hall: { 'Look along the shelves': [[368, 30.1, -3], [391, 30, 2], [406, 32.2, 12], [420, 30, 4]], 'Get down to the big door': [[436, 30, 0]],
    'Bolt in the parcel works': [[486, 4, 5], [500, 4, -39], [500, 4.3, -70], [495, 4, -82], [483, 12, -83], [455, 12.3, -83], [403, 12.3, -83]],
    'Bolt past the houses': [[379.4, 14, -78.4], [459, 4, -9], [485, 4, 2], [500, 4, 38], [499, 9.2, 48], [496, 10.6, 70], [486, 14.2, 67], [488, 17, 23], [499, 18.6, 27], [509, 18.6, 50], [504, 31.8, 72]],
    'Bolt past the lighthouse': [[497, 36.4, 89.5], [450, 4, 0], [398, 4, 3], [385, 4, 25], [390, 12.8, 54], [379, 12.8, 53], [390, 32, 31], [492, 30, -1]] },
  cloud: { 'Start the fan': [[4, 22, 9], [15, 22, 2], [24, 28, 0], [31, 28, 0], [46, 33, -3]], 'Get down to the nets': [[120, 53, -35], [118, 61, -51], [106, 69, -46], [108, 77, -38], [109.4, 77, -50.2]],
    'Take a house up to the theatre': [[62, 11, -129], [15, 11, -136], [6, 11, -165], [0, 16.4, -171]] },
  works: { 'Climb the copper': [[-40, 60, 14], [-40, 53, 25], [-25, 53, 23], [-23, 60, 8], [4, 60, 10], [6, 69.7, 15], [0, 69.6, 37], [0, 60.1, 41], [1, 70.6, 58], [-3, 66.7, 74], [3, 70.7, 88], [7, 64.7, 92]], 'Cross the first hall': [[13, 60.2, 107], [12, 70, 109], [10, 70, 136]],
    'Wake the big wheel': [[26, 60.2, 187], [20, 70, 198], [20, 77, 199]], 'Ride the wheel up': [[21, 77, 213], [21, 96.3, 228], [21, 95.8, 240]], 'Get past the painting line': [[29, 91.1, 269], [30, 91.1, 303]], 'Go on through the factory': [[9, 90, 371], [-3, 90, 373]],
    'Get past the teapots': [[-4, 90, 432], [15, 90, 434], [8, 90, 470], [20, 90.6, 474]], 'Run through the wheel': [[12, 112, 496], [11, 112, 527], [20, 112, 529], [20, 123, 550], [20, 139, 556], [20, 155, 551], [20, 166.9, 536], [33, 168, 531], [31, 155.6, 549]], 'Get to the workbench': [[0, 118.8, 762], [0, 135.8, 763]] },
  home: { 'Lamps at the harbour': [[74, 6.2, 33], [74, 3.6, 23], [74, 3, 10]], 'Lamps in the market': [[56, 3, -8], [53, 8, -15], [62, 8, -19], [65, 3, -56], [54, 3, -56], [-40, 15, -61]],
    'Lamps on the hill': [[-76, 11.3, -28], [-99, 17, -19], [-103, 17, 34], [-117, 23.5, 34], finch, [-118.6, 35.7, 17.6, ''], [-121, 36.3, 34], [-143, 43, 57], [-144, 42, 17], [-144.5, 30, 9], [-160, 30, 7], turning, [-148.7, 41, -9.3], [-146, 42.6, -1], [-155, 46.7, 1], [-155, 49.2, -9]],
    'Lamps at the harbour front': [[-148, 52.7, -4], [-35, 3.4, -11], [-26, 3.2, 7]], 'Knock at the house on the crane': [[-29.4, 3.2, 54], [-99, 17, 56]] },
  ship: { 'Find a way in': [[15, 10, 70]], 'Move the living room': [[63, 10, 59], [65, 10.1, 36], [65, 10, 11], [60, 10, 9.5], [36, 17, 4.5, ''], [44, 22.1, -10.2], [66, 22, -14]], 'Move the next room': [[65, 22, -23], [64, 22, -48], [72, 22, -53], [38, 21.2, -64], [18, 18, -86], [2, 15.9, -87], [-18, 12.2, -71], [-44, 8, -65]],
    'Take the last room up': [[-62, 24, -76], [-78, 20, -25], [-92, 20.2, -11], [-91, 28, 4], [-91, 31, 23], [-88, 20, 30]], 'Get through the ballroom': [[-72, 38.3, 61], [-56, 38.3, 61], [-40, 38.4, 80], [-8, 39.5, 85], [38, 39.7, 78], [60, 40, 62]], 'Save Hob\'s shop': [[60, 40, 14], [58, 44, -44]], 'Go down to his door': [[37, 44, -56], [7, 38, -54]], 'Get through to Mr Stowe': [[0, 28, -25.4, 'Walk in, it\'s open']] },
  dawn: { 'Help at the market': [[-53, 3.5, 19], [-72, 8.6, 14], [-71, 10.5, -3], [-77, 10.5, -13], [-71, 11.3, -46], [-81, 11.9, -60], [-83, 18.7, -65, ''], [-85, 18.7, -55], [-89, 25.9, -65], [-80.5, 26.1, -62], [-91, 33.5, -61]],
    'Help on the hill': [[-75, 11.3, -33], [-77, 8.3, 36], [-72, 7.9, 55], [-68, 4.8, 64], [-74, 8.1, 81], [-99, 17, 61], [-101, 17, 12]],
    'Help at the lighthouse': [[-141, 30, 22], [-53, 3.2, 20.5], [-22, 3.4, 34], [-19, 3, 60], [-8, .3, 65], [56, .3, 71], [64, 5.7, 67], [73, 6.2, 60]], 'Get back to the harbour': [[73, 6.2, 53], [78, 6.6, 44], [70, 6.2, 34], [66, .3, 24], [-8, .3, 62], [-19, 3, 61]] },
};
// the next spot on the way to `to`, and which one it is. stop(p): the way ends before the first spot of which this is true
const d2 = (a, b) => (a.x - b.x) ** 2 + ((a.y - b.y) * HIGH) ** 2 + (a.z - b.z) ** 2;
export function along(G, L, to, stop) {
  const p = G.hero.pos; let P = L.map(q => typeof q === 'function' ? q(G) : V(...q)); const cut = stop ? P.findIndex(stop) : -1; if (cut >= 0) P = P.slice(0, cut); else { let b = -1, m = 64; P.forEach((q, i) => { const d = d2(q, to); if (d < m) { m = d; b = i; } }); if (b >= 0) P = P.slice(0, b); } P.push(to);
  let n = 0, best = d2(p, P[0]); for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], x = b.x - a.x, y = (b.y - a.y) * HIGH, z = b.z - a.z, l = x * x + y * y + z * z || 1, t = Math.min(1, Math.max(0, ((p.x - a.x) * x + (p.y - a.y) * HIGH * y + (p.z - a.z) * z) / l)), d = (p.x - a.x - x * t) ** 2 + ((p.y - a.y) * HIGH - y * t) ** 2 + (p.z - a.z - z * t) ** 2; if (d < best - .01) { best = d; n = t > 0 ? i + 1 : i; } }
  /* a spot where he has to do something first: nothing behind it counts while he is down there */ const h = P.findIndex(q => q.hold); if (h >= 0 && n > h && p.y < P[h].y + 3) n = h;
  while (n < P.length - 1 && !P[n].hold && hypot(P[n].x - p.x, P[n].z - p.z) < 3 && abs(P[n].y - p.y) < 2) n++; return { n, at: P[n] };
}
// ---- level 10, where what he has to do moves about: market, hill and lighthouse
const market = G => { const S = G.stack, o = ['stack1', 'stack2', 'stack3'].map(id => valve(G, id)).find(o => o && o.k < 1); if (o || !S?.p) return null; return S.rail?.off > 1e8 ? { n: 'roof', at: V(S.p.x, S.roof(), S.p.z, 'Stand on the roof') } : { n: 'slide', at: G.hero.pos.y > S.roof() - 6 && S.rail?.pt?.[0] || G.checks.find(k => k.id === 'market')?.p }; };
const hill = G => {
  const c = G.dawn?.carry, z = G.zones, p = G.hero.pos; if (!c || p.y < 14 || p.x > -92) return null; if (c.over) return { n: 'lamps', at: valve(G, 'lamps_hill')?.p };
  if (!z.hill?.fin) { const L = G.dawn.hauls?.L.find(l => l.free && l.L)?.L, l = L?.filter(l => l.t < 0).find(l => l.on.every(i => L[i].t >= 0)); return l ? { n: 'heap' + l.i, at: l.c } : null; }
  if (c.here === 'tree' && c.tree.k < 1) return { n: 'tree', at: p.z > c.tree.p.z + .4 ? c.tree.thin : c.tree.thick }; if (c.here === 'hook') { const i = c.hooks.findIndex(h => h.k < 1); if (i >= 0) return { n: 'rope' + i, at: c.hooks[i].p }; }
  if (c.phase === 'tip') { const q = G.hero.pos.clone().set(c.low * 3.1, 2.9, -3.3).applyQuaternion(c.m.q).add(c.m.pos); return { n: 'tip', at: q }; } return { n: 'house', at: c.m.pos };
};
// which balloon he was on last
const on = new WeakMap(), ORDER = ['y1', 'r1', 'y2', 'r2', 'y3'];
const lamp = G => {
  const S = G.lamp, H = G.hero, p = H.pos; if (S && G.zones.rock?.on && !G.zones.rock.fin) { const m = G.dawn?.hauls?.L.find(l => l.next && l.p && l.all), n = m?.next(); if (!n || p.distanceTo(m.p) > 32) return null; return H.pull?.id === 'moor' ? { n: 'post' + m.on, at: V(n[0], S.c.y, n[1], 'Pull the chest to the lamp post') } : { n: 'chest' + m.on, at: V(m.c.x, m.c.y, m.c.z, 'Pull the chest to the lamp post') }; }
  if (!S || S.st !== 'hangs' || !G.zones.rock?.fin || hypot(p.x - S.c.x, p.z - S.c.z) > 45) return null; const h = p.y - S.c.y - S.y, l = hypot(p.x - S.c.x, p.z - S.c.z);
  if (h > -.6 && l < 9) { const i = S.last + 1, w = S.way[i]; if (!w || h > S.deckH - 1) return { n: 'bolt', at: S.bolt?.p }; const q = S.pieces.find(q => q.i === i), a = (q ? q.w : w[1]) * PI / 180; return { n: 'w' + i, at: V(S.c.x + sin(a) * 5.6, S.c.y + S.y + (q ? q.h : w[2]), S.c.z + cos(a) * 5.6) }; }
  if (H.st === 'ground') { const i = ORDER.findIndex(id => S.balloons.find(b => b.id === id)?.m === H.gnd?.mover); if (i >= 0) on.set(G, i + 1); else if (h < -20) on.set(G, 0); }
  const i = on.get(G) || 0, b = S.balloons.find(b => b.id === ORDER[i]); if (b) return { n: 'b' + i, at: b.m.pos }; const w = S.way[0], a = w[1] * PI / 180; return { n: 'w0', at: V(S.c.x + sin(a) * 5.6, S.c.y + S.y + w[2], S.c.z + cos(a) * 5.6) };
};
export const NOW = { dawn: { 'Help at the market': market, 'Help on the hill': hill, 'Help at the lighthouse': lamp } };
