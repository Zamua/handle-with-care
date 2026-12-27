// Two faces in one plane that look the same way flicker: which of them is seen changes from pixel to pixel. Faces that also show the same picture in the same place are let through, nobody can tell them apart. No page, any place.
// node dev/check/twice.mjs [places] [folder of the .bin files]: by itself, with the area of every spot
import fs from 'fs'; import { pathToFileURL } from 'url';
const NEAR = .0021, CELL = .5, LEAST = 5, PER = 32 / 32767, fl = Math.floor;      // metres apart; side of a cell; square metres of a spot from which on it counts
export default async function twice({ J, arr }) {
  const spots = new Map(), look = (name, put) => (x, y, z, m2) => { const p = put ? put(x, y, z) : [x, y, z], k = name + (put ? '' : ':' + p.map(v => fl(v / 6)).join()), s = spots.get(k) || spots.set(k, { at: [0, 0, 0], m2: 0, name }).get(k); s.m2 += m2; for (let a = 0; a < 3; a++) s.at[a] += p[a] * m2; };
  const parts = Map.groupBy(J.chunks.filter(c => !c.leaf && !c.far), c => c.own || (c.tower ? 'tower' : '')); for (const [own, L] of parts) lying(L, arr, look(own));
  // a scattered thing once, told where the first of its kind stands
  for (const k of J.kinds || []) if (!k.leaf && k.n) { const M = arr(Float32Array, k.m); lying([k.lods[0]], arr, look('kind ' + k.name, (x, y, z) => [0, 1, 2].map(r => M[r * 4] * x + M[r * 4 + 1] * y + M[r * 4 + 2] * z + M[r * 4 + 3]))); }
  return [...spots.values()].filter(s => s.m2 > LEAST).sort((a, b) => b.m2 - a.m2).map(s => ({ at: s.at.map(v => +(v / s.m2).toFixed(1)), what: `${s.m2.toFixed(1)} m2 lie twice in one plane${s.name ? ` (${s.name})` : ''}`, m2: s.m2 }));
}
function lying(chunks, arr, tell) {
  const T = [], C = chunks.map(c => ({ P: arr(Uint16Array, c.p), K: arr(Uint8Array, c.c), U: arr(Int16Array, c.uv), I: arr(c.big ? Uint32Array : Uint16Array, c.i), c }));
  // t: corners, normal, distance, area, chunk, first index
  C.forEach(({ P, I, c }, ci) => { const s = c.e / 65535, V = new Float64Array(9); for (let i = 0; i < I.length; i += 3) { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) V[a * 3 + b] = P[I[i + a] * 4 + b] * s + c.lo[b]; const ax = V[3] - V[0], ay = V[4] - V[1], az = V[5] - V[2], bx = V[6] - V[0], by = V[7] - V[1], bz = V[8] - V[2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z); if (l > .002) T.push([...V, x / l, y / l, z / l, (x * V[0] + y * V[1] + z * V[2]) / l, l / 2, ci, i]); } });
  const cell = (x, y, z) => (x + 4096) * 67108864 + (y + 4096) * 8192 + z + 4096, grid = new Map();
  T.forEach((t, i) => { const lo = [0, 1, 2].map(k => fl((Math.min(t[k], t[k + 3], t[k + 6]) - .01) / CELL)), hi = [0, 1, 2].map(k => fl((Math.max(t[k], t[k + 3], t[k + 6]) + .01) / CELL)); for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { if (Math.abs((x + .5) * CELL * t[9] + (y + .5) * CELL * t[10] + (z + .5) * CELL * t[11] - t[12]) > CELL * .9) continue; const k = cell(x, y, z), a = grid.get(k); a ? a.push(i) : grid.set(k, [i]); } });
  // where the point lies in the triangle, as shares of its corners; null: outside
  const inside = (t, x, y, z) => { const w = []; for (let a = 0; a < 9; a += 3) { const b = (a + 3) % 9, ex = t[b] - t[a], ey = t[b + 1] - t[a + 1], ez = t[b + 2] - t[a + 2], px = x - t[a], py = y - t[a + 1], pz = z - t[a + 2], q = (ey * pz - ez * py) * t[9] + (ez * px - ex * pz) * t[10] + (ex * py - ey * px) * t[11]; if (q < 1e-4) return null; w[(a / 3 + 2) % 3] = q / (2 * t[13]); } return w; };
  const shows = (t, w) => { const { P, K, U, I } = C[t[14]], v = [0, 1, 2].map(a => I[t[15] + a]), mix = (A, n, o) => v.reduce((s, q, a) => s + A[q * n + o] * w[a], 0); return [P[v[0] * 4 + 3] & 63, mix(U, 2, 0) * PER, mix(U, 2, 1) * PER, mix(K, 4, 0), mix(K, 4, 1), mix(K, 4, 2)]; }, off = (a, b) => Math.abs(a - b - Math.round(a - b));
  T.forEach((t, i) => { const m = Math.min(400, Math.ceil(t[13] * 12)); for (let q = 0; q < m; q++) { let a = (q * .754877666 + .37) % 1, b = (q * .569840291 + .21) % 1; if (a + b > 1) { a = 1 - a; b = 1 - b; } const x = t[0] + (t[3] - t[0]) * a + (t[6] - t[0]) * b, y = t[1] + (t[4] - t[1]) * a + (t[7] - t[1]) * b, z = t[2] + (t[5] - t[2]) * a + (t[8] - t[2]) * b; let mine;
    for (const j of grid.get(cell(fl(x / CELL), fl(y / CELL), fl(z / CELL))) || []) { if (j === i) continue; const u = T[j]; if (t[9] * u[9] + t[10] * u[10] + t[11] * u[11] < .9995) continue; const h = x * u[9] + y * u[10] + z * u[11] - u[12]; if (Math.abs(h) > NEAR) continue; const w = inside(u, x - u[9] * h, y - u[10] * h, z - u[11] * h); if (!w) continue;
      mine ||= shows(t, [1 - a - b, a, b]); const o = shows(u, w); if (mine[0] === o[0] && off(mine[1], o[1]) < .02 && off(mine[2], o[2]) < .02 && [3, 4, 5].every(k => Math.abs(mine[k] - o[k]) < 6)) continue; tell(x, y, z, t[13] / m / 2); break; } } });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { load } = await import('./load.mjs'); let bad = 0;
  for (const id of process.argv[2].split(',')) { const L = await twice(load(id, `${process.argv[3] || 'public'}/${id}.bin`)); bad += L.length; console.log(`${L.length ? 'BAD' : 'ok '} ${id}: ${L.length} spots, ${L.reduce((s, l) => s + l.m2, 0).toFixed(0)} m2`); for (const l of L.slice(0, +(process.env.N || 8))) console.log('  ', l.at.join(' '), l.what); }
  process.exit(bad ? 1 : 0);
}
