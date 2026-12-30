// What is drawn from the lists of a place and is not always solid (bins, lamps, barrels, benches), round the machines of Nan's and where bosses are fought: the film of a bought gun keeps clear of it. Read while the file of the place is still there (readWorld in gfx/world.js lets it go afterwards)
const { max, abs } = Math;
export function things(W) {
  const { J } = W, E = [...(J.ents || []), ...(W.more || [])], at = E.filter(e => e.k === 'vendor').map(e => [...e.p, 13, 6]), L = []; /* and where bosses are fought: after a rematch he shows himself there */ for (const e of E) if (e.k === 'zone' && e.boss) at.push([...e.p, max(e.size[0], e.size[2]) + 8, 14]); if (!at.length) return L;
  for (const k of J.kinds || []) {
    const { lo, hi } = k.lods[0], pole = /^(tree|pine|palm|lamp|signal)/.test(k.name), r = pole ? .35 : max(hi[0], hi[2], -lo[0], -lo[2]); if (k.thin && !k.big || r < .15 || r > 2.6 || hi[1] < .45) continue; const M = W.arr(Float32Array, k.m);
    for (let i = 0; i < M.length; i += 12) { const x = M[i + 3], y = M[i + 7], z = M[i + 11]; if (at.some(p => abs(x - p[0]) < p[3] && abs(z - p[2]) < p[3] && abs(y - p[1]) < p[4])) L.push({ x, z, r, y0: y + lo[1], y1: y + hi[1] }); }
  } return L;
}
