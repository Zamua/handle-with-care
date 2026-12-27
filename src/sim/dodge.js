// Where people would walk or stand in a bench, a tree or the corner of a house, they go round it: src/places/nudge.json, people: [[x, y, z, dx, dz, r], ...]. Within half of r all of (dx, dz), then less and less. No dx: nobody is there (written by dev/check/dodge.mjs)
const C = 16, NONE = [], fl = Math.floor, key = (i, j) => (i + 512) * 1024 + j + 512, GRIDS = new WeakMap();
// a big town has hundreds of them: only those of the square he is in are looked at, in their order
const near = (L, x, z) => { let g = GRIDS.get(L); if (!g || g.n !== L.length) { GRIDS.set(L, g = { n: L.length, m: new Map() }); for (const e of L) for (let i = fl((e[0] - e[5]) / C); i <= fl((e[0] + e[5]) / C); i++) for (let j = fl((e[2] - e[5]) / C); j <= fl((e[2] + e[5]) / C); j++) { const k = key(i, j); g.m.has(k) ? g.m.get(k).push(e) : g.m.set(k, [e]); } } return g.m.get(key(fl(x / C), fl(z / C))) || NONE; };
export function dodge(L, p) {
  if (L) for (const [x, y, z, dx, dz, r] of near(L, p[0], p[2])) { if (dx === null) continue; const d = Math.hypot(p[0] - x, p[2] - z); if (d >= r || Math.abs(p[1] - y) > 2.5) continue; const u = Math.min(1, 2 - 2 * d / r), k = u * u * (3 - 2 * u); p[0] += dx * k; p[2] += dz * k; } return p;
}
export const nobody = (L, p) => !!L && near(L, p[0], p[2]).some(([x, y, z, dx, , r]) => dx === null && Math.hypot(p[0] - x, p[2] - z) < r && Math.abs(p[1] - y) < 2.5);
