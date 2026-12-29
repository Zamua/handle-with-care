// Takes drawn shapes apart and gives them bodies, for body.mjs and open.mjs
import * as THREE from 'three'; import { ConvexHull } from 'three/examples/jsm/math/ConvexHull.js'; const V = THREE.Vector3, cm = v => Math.round(v * 100);
// the pieces of a heap of triangles: what shares a corner belongs together
export const pieces = (v, I) => { const at = new Map(), up = []; const root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, id = I_ => { const k = [0, 1, 2].map(j => Math.round(v[I_ * 3 + j] * 200)).join(' '); let q = at.get(k); if (q === undefined) { at.set(k, q = up.length); up.push(q); } return q; }; const T = []; for (let i = 0; i < I.length; i += 3) { const a = id(I[i]), b = id(I[i + 1]), c = id(I[i + 2]); up[root(a)] = root(b); up[root(b)] = root(c); T.push(a); } const out = new Map(); T.forEach((a, t) => { const r = root(a); (out.get(r) || out.set(r, []).get(r)).push(t); }); return [...out.values()].map(L => L.map(t => [0, 1, 2].map(j => new V().fromArray(v, I[t * 3 + j] * 3)))); };
export const size = T => new THREE.Box3().setFromPoints(T.flat()).getSize(new V()).toArray().sort((a, b) => b - a);
export const body = (T, exact = process.env.EXACT) => {
  const own = () => T.flatMap(t => t.flatMap(p => p.toArray().map(cm))); if (exact || size(T)[2] < .02) return own();
  // round things need no more than their corners in some directions
  let P = [...new Map(T.flat().map(p => [p.toArray().map(cm).join(' '), p])).values()]; const full = P; if (P.length > 40) { const S = new Set(); for (let i = 0; i < 60; i++) { const y = 1 - (i + .5) / 30, r = Math.sqrt(1 - y * y), d = new V(Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r); S.add(P.reduce((a, b) => b.dot(d) > a.dot(d) ? b : a)); } P = [...S]; }
  let H; try { H = new ConvexHull().setFromPoints(P); } catch { return own(); } if (H.faces.length < 4) return own(); const mid = new V(); let deep = 0; for (const t of T) { mid.copy(t[0]).add(t[1]).add(t[2]).divideScalar(3); deep = Math.max(deep, Math.min(...H.faces.map(f => -f.distanceToPoint(mid)))); } if (deep > .25 && T.length < 400) return own();
  return H.faces.flatMap(f => { const out = []; const p = []; let e = f.edge; do { p.push(e.head().point); e = e.next; } while (e !== f.edge); for (let i = 1; i + 1 < p.length; i++) out.push(...[p[0], p[i], p[i + 1]].flatMap(q => q.toArray().map(cm))); return out; });
};
