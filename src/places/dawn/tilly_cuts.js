// Which parts of Big Tilly are drawn at all. She is 250 m long, and near her most of her is beside the picture, behind the camera or deep under water. Her triangles lie sorted by the bone they follow; before each drawing the bones that can't be seen in it are left out. No shape changes by it.
// A corner between two bones lies somewhere between where each of them alone would put it, so a part is out of the picture only if the balls of all bones that pull at it are beyond one and the same side of it.
import * as THREE from 'three';
const { max, hypot } = Math, GAP = 900;   // so many numbers between two parts are rather drawn along than drawn apart
// sorted once, for as long as the model is in memory. P: per bone [bone, balls: [bone, x, y, z, r], ...], L: per shape, where each part begins and ends
const sorted = M => {
  if (M.parts) return M.parts; const A = M.G.attributes, bi = A.bi, bw = A.bw, n = M.bones.length, B = Array.from({ length: n }, () => new Map()), g = (a, i, k) => a.array[i * a.itemSize + k];
  const L = M.L.map((G, l) => {
    const I = G.index.array, T = I.length / 3, W = new Float32Array(n), own = new Uint8Array(T), num = new Uint32Array(n + 1); for (let t = 0; t < T; t++) { let b = 0, w = -1; for (let c = 0; c < 3; c++) for (let k = 0; k < 4; k++) W[g(bi, I[t * 3 + c], k)] += g(bw, I[t * 3 + c], k); for (let c = 0; c < 3; c++) for (let k = 0; k < 4; k++) { const j = g(bi, I[t * 3 + c], k); if (W[j] > w) { w = W[j]; b = j; } } for (let c = 0; c < 3; c++) for (let k = 0; k < 4; k++) W[g(bi, I[t * 3 + c], k)] = 0; own[t] = b; num[b + 1] += 3; }
    for (let b = 0; b < n; b++) num[b + 1] += num[b]; const at = num.slice(), X = new I.constructor(I.length); for (let t = 0; t < T; t++) { const o = at[own[t]]; at[own[t]] += 3; for (let c = 0; c < 3; c++) { const i = I[t * 3 + c]; X[o + c] = i; for (let k = 0; k < 4; k++) if (g(bw, i, k) > 0) { const j = g(bi, i, k); let s = B[own[t]].get(j); if (!s) B[own[t]].set(j, s = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let q = 0; q < 3; q++) { const x = g(A.position, i, q); if (x < s[q]) s[q] = x; if (x > s[q + 3]) s[q + 3] = x; } } } }
    I.set(X); G.index.needsUpdate = true; G.clearGroups(); G.addGroup(0, I.length, 0); return num;
  });
  const P = B.map(m => [...m].map(([j, s]) => ({ j, x: (s[0] + s[3]) / 2, y: (s[1] + s[4]) / 2, z: (s[2] + s[5]) / 2, r: hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]) / 2 }))); return M.parts = { P, L };
};
export class Cuts {
  constructor(B) { const { P, L } = sorted(B.M); this.B = B; this.L = L; this.P = P.map(L => L.map(q => ({ ...q, w: new THREE.Vector3(), R: 0 }))); this.top = new Float32Array(P.length).fill(1e9); this.wet = null; this.low = -1e9; this.pool = new Map(); for (const G of B.M.L) this.pool.set(G, Array.from({ length: P.length }, () => ({ start: 0, count: 0, materialIndex: 0 }))); }
  // where the balls are now: once, after her bones have moved
  place() { const U = this.B.u.uBones.value; this.P.forEach((L, i) => { let t = -1e9; for (const q of L) { const a = U[q.j * 3], b = U[q.j * 3 + 1], c = U[q.j * 3 + 2]; q.w.set(a.x * q.x + a.y * q.y + a.z * q.z + a.w, b.x * q.x + b.y * q.y + b.z * q.z + b.w, c.x * q.x + c.y * q.y + c.z * q.z + c.w); q.R = q.r * 1.02 * max(hypot(a.x, b.x, c.x), hypot(a.y, b.y, c.y), hypot(a.z, b.z, c.z)) + .5; t = max(t, q.w.y + q.R); } this.top[i] = t; }); }
  // low: nothing is seen that lies wholly below that height
  in(F, i, low) { const L = this.P[i]; if (!L.length || this.top[i] < low) return false; for (const p of F.planes) { let out = true; for (const q of L) if (p.distanceToPoint(q.w) > -q.R) { out = false; break; } if (out) return false; } return true; }
  any(F) { for (let i = 0; i < this.P.length; i++) if (this.in(F, i, this.low)) return true; return false; }
  // what of this shape is drawn in this picture. False: nothing
  pick(G, F) { const l = this.B.M.L.indexOf(G), D = G.groups; if (l < 0) return this.any(F); const N = this.L[l], K = this.pool.get(G); let n = 0, g = null; for (let i = 0; i < this.P.length; i++) if (N[i + 1] > N[i] && this.in(F, i, this.low)) { if (g && N[i] - g.start - g.count <= GAP) g.count = N[i + 1] - g.start; else { g = K[n]; g.start = N[i]; g.count = N[i + 1] - N[i]; D[n++] = g; } } if (n) D.length = n; return n > 0; }
  // from the first to the last of it, in one piece. wet: per bone, only where water runs over her
  span(l, F, low, wet, out) { const N = this.L[l]; let a = -1, b = 0; for (let i = 0; i < this.P.length; i++) if (N[i + 1] > N[i] && this.P[i].some(q => wet[q.j] >= .02) && this.in(F, i, low)) { if (a < 0) a = N[i]; b = N[i + 1]; } out.start = max(0, a); out.count = a < 0 ? 0 : b - a; return out.count > 0; }
}
