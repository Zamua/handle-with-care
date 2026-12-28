// Bodies for what the bake only drew: houses, trunks and rocks that were scenery until Hob got there. src/places/bodies.js, written by dev/check/body.mjs: { place: { kinds: { name: [corners in centimetres, nine to a triangle] }, at: the same, where they stand } }.
// Every one of a kind gets the body of its kind. Gives back the corners in metres, or nothing
import ALL from '../places/bodies.js';
export function bodies(W, id) {
  const spec = ALL[id]; if (!spec) return null; const L = [], put = (c, m) => { const v = new Float32Array(c.length); for (let i = 0; i < c.length; i += 3) { const x = c[i] / 100, y = c[i + 1] / 100, z = c[i + 2] / 100; for (let r = 0; r < 3; r++) v[i + r] = m ? m[r * 4] * x + m[r * 4 + 1] * y + m[r * 4 + 2] * z + m[r * 4 + 3] : [x, y, z][r]; } L.push(v); };
  for (const k of W.J.kinds || []) { const c = spec.kinds?.[k.name]; if (c) { const M = W.arr(Float32Array, k.m); for (let i = 0; i < k.n; i++) put(c, M.subarray(i * 12, i * 12 + 12)); } }
  if (spec.at?.length) put(spec.at); const P = new Float32Array(L.reduce((n, v) => n + v.length, 0)); let o = 0; for (const v of L) { P.set(v, o); o += v.length; } return P;
}
