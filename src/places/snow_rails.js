// Rails along the long run in level 4: he comes down on one and slides, forward, backward or with the board across (rules: sim/grind.js, sim/board.js). All of it is made here from the snow as it lies, so it needs no bake
import * as THREE from 'three'; import { Lines, GR } from '../sim/grind.js'; const V3 = THREE.Vector3, { min, max, hypot, abs } = Math, DOWN = new V3(0, -1, 0), a = new V3(), d = new V3();
// [from, to: metres down the run, how far left of its middle at the start and at the end, how far it swings out in between]
export const RAILS = { s2: [[108, 138, 3, 3], [238, 312, 6, 5, 1.5], [688, 722, -5, -5], [858, 902, 0, 0], [1112, 1146, -4, -4], [1248, 1294, 7, 7], [1406, 1450, -3, 3], [1492, 1524, 4, 4], [1518, 1552, -1, -1]], s4: [[420, 454, 6, 6]], s6: [[606, 636, 5, 5], [728, 762, -6, -6]] };
const HIGH = .55, STEP = 2;
// how high the snow is there; null: a hole
const snow = (ph, p) => { const h = ph.ray(a.set(p.x, p.y + 5, p.z), DOWN, 9, true); return h && h.n.y > .5 ? h.p.y : null; };
export function rails(G, L) {
  if (L.lines || !RAILS[L.id]) return L.lines; L.rails = RAILS[L.id].map(([s0, s1, l0, l1, out = 0]) => {
    const n = Math.round((s1 - s0) / STEP), P = [], Y = []; for (let i = 0; i <= n; i++) { const k = i / n, s = s0 + (s1 - s0) * k, p = L.at(s, new V3()), side = l0 + (l1 - l0) * k * k * (3 - 2 * k) + Math.sin(k * Math.PI) * out; L.dir(s, d); const m = hypot(d.x, d.z); p.x += d.z / m * side; p.z -= d.x / m * side; p.s = s; P.push(p); Y.push(snow(G.ph, p)); }
    // over a hole it runs straight from edge to edge, elsewhere smoothly over the snow, never close enough to touch it. Its start bends down so that he gets on without a jump
    const T = Y.slice(); for (let i = 0; i <= n; i++) if (T[i] === null) { let u = i - 1, w = i; while (w <= n && Y[w] === null) w++; T[i] = u < 0 ? Y[w] : w > n ? T[u] : T[u] + (Y[w] - T[u]) / (w - u); }
    let H = T.map(y => y + HIGH); for (let q = 0; q < 30; q++) H = H.map((y, i) => i && i < n ? max((H[i - 1] + H[i + 1]) / 2 * .5 + y * .5, T[i] + HIGH * .75) : y); H[0] = T[0] + .16; P.forEach((p, i) => { p.y = H[i]; });
    return { P, foot: Y, s0, s1 };
  });
  // washers over them, for who stays on
  for (const r of L.rails) for (let i = 3; i < r.P.length - 1; i += 3) L.wash.push({ s: r.P[i].s, p: r.P[i].clone(), h: .1, air: true, c: null, got: false });
  return L.lines = new Lines(L.rails.map(r => ['r', ...r.P.flatMap(p => [p.x, p.y + GR.sink, p.z])]));
}
