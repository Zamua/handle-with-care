// Floors nobody sees: he stands on firm ground, and what is drawn lies more than a quarter of a metre lower. One entry for each patch. node dev/check/float.mjs <places>
import { Vector3 } from 'three'; import { pathToFileURL } from 'url'; const GAP = .25, C = .5, MIN = 1.5, DOWN = new Vector3(0, -1, 0), p = new Vector3();
export default find; async function find(CC) {
  const G = CC.game, S = CC.seen(), SEA = G.floorY ?? .25, bad = new Map(), done = new Set();
  for (const s of await (await import('./reach.mjs')).default({ ...CC, game: G })) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const i = Math.round((s.x + a * C) / C), j = Math.round((s.z + b * C) / C), k = `${i} ${j} ${Math.round(s.y)}`; if (done.has(k)) continue; done.add(k);
    p.set(i * C + .013, s.y + .9, j * C + .017); const g = G.ph.ray(p, DOWN, 1.8, true); if (!g || g.mover || g.n.y < .8 || g.p.y < SEA + .1) continue; const h = S.hit(p, DOWN, 40), d = h ? g.p.y - h.p.y : 40; if (d > GAP) bad.set(`${i} ${j} ${Math.round(g.p.y * 2)}`, { i, j, y: g.p.y, d }); }
  const out = []; while (bad.size) { const [k0, q0] = bad.entries().next().value, T = [q0], L = []; bad.delete(k0); while (T.length) { const q = T.pop(); L.push(q); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const k = `${q.i + a} ${q.j + b} ${Math.round(q.y * 2) + c}`, w = bad.get(k); if (w) { bad.delete(k); T.push(w); } } }
    const m2 = L.length * C * C; if (m2 < MIN) continue; L.sort((a, b) => a.d - b.d); const m = L[L.length >> 1]; out.push({ m2, at: [m.i * C, m.y, m.j * C], what: `${m2.toFixed(0)} m2 of floor nobody sees, what is drawn lies ${m.d.toFixed(1)} m lower` }); }
  return out.sort((a, b) => b.m2 - a.m2);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const { load } = await import('./load.mjs'); for (const id of process.argv.slice(2)) { const L = await find(load(id)); console.log(id, L.length, 'patches'); for (const q of L.slice(0, +process.env.N || 12)) console.log('  ', q.at.map(v => v.toFixed(1)).join(' ').padEnd(22), q.what); } process.exit(0); }
