// Loose snow that gives way: a field of heights over hard ground. Whatever is driven through it presses it down and pushes it out in front and to the sides, and what gets too steep slides down.
// It is the same snow as the mountain's (surface.js, SNOW) and gets its light from the air. Every step is 1/60 s, so the same way through it always leaves the same shape.
import * as THREE from 'three';
import { mat } from './render.js'; import { worldF } from './shaders.js'; import { WORLD_V, SURFACE, DEPTH_WORLD_V } from './surface.js';
const { sin, cos, min, max, abs, exp, floor, hypot, sqrt } = Math, V3 = THREE.Vector3, INV = new THREE.Matrix4(), T = new V3(), step1 = 1 / 60;
const hash = (i, j) => { const x = sin(i * 127.1 + j * 311.7) * 43758.5453; return x - floor(x); }, ease = t => t * t * (3 - 2 * t);
export const noise = (x, z) => { const i = floor(x), j = floor(z), u = ease(x - i), w = ease(z - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - w) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * w; };
const def = { ROCK: 1, SNOW: 1, LOOSE: 1, INST: 1, AIR: 1 };
const shell = (G, max_) => { const I = new THREE.InstancedBufferGeometry(); for (const k in G.attributes) I.setAttribute(k, G.attributes[k]); I.setIndex(G.index); const A = ['iA', 'iB', 'iC', 'iT'].map((k, j) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max_ * 4), 4); a.setUsage(THREE.DynamicDrawUsage); I.setAttribute(k, a); if (j < 3) a.array[j] = 1; else a.array.fill(1); return a; }); I.instanceCount = 1; return [I, A]; };
const dress = (G, n) => { const c = new Uint8Array(n * 4).fill(168); G.setAttribute('layer', new THREE.BufferAttribute(new Float32Array(n).fill(7), 1)); G.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(n), 1)); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); G.setAttribute('tint', new THREE.BufferAttribute(c, 4, true)); G.setAttribute('gi', new THREE.BufferAttribute(c.slice(), 4, true)); return G; };

export class SnowBank {
  // box: x0, z0, x1, z1. ground(x, z): the hard ground. loose(x, z): how deep the snow lies on it. lumps: how many can fly at once
  constructor(R, [x0, z0, x1, z1], cell, ground, loose, lumps = 90) {
    this.R = R; this.x0 = x0; this.z0 = z0; this.c = cell; const nx = this.nx = floor((x1 - x0) / cell) + 1, nz = this.nz = floor((z1 - z0) / cell) + 1, n = nx * nz; this.g = new Float32Array(n); this.h0 = new Float32Array(n); this.rough = new Float32Array(n); this.in = new Uint8Array(n);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = x0 + i * cell, z = z0 + j * cell; this.g[k] = ground(x, z); this.h0[k] = this.g[k] + max(0, loose(x, z)); this.rough[k] = .85 + .22 * hash(i, j) + .5 * noise(x * 2.3, z * 2.3); }
    this.h = this.h0.slice(); const G = dress(new THREE.BufferGeometry(), n), P = this.P = new Float32Array(n * 3), N = this.N = new Float32Array(n * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6); let o = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; P[k * 3] = x0 + i * cell; P[k * 3 + 2] = z0 + j * cell; if (i < nx - 1 && j < nz - 1) { I.set((i + j) & 1 ? [k, k + nx, k + 1, k + 1, k + nx, k + nx + 1] : [k, k + nx, k + nx + 1, k, k + nx + 1, k + 1], o); o += 6; } }
    G.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage)); G.setIndex(new THREE.BufferAttribute(I, 1)); [this.G] = shell(G, 1); const F = worldF(SURFACE), two = { side: THREE.DoubleSide };
    this.mats = [mat(WORLD_V, F, { defines: def }), mat(DEPTH_WORLD_V, 'precision highp float; out vec4 o; void main(){o=vec4(1.);}', { ...two, defines: { INST: 1 } })]; const add = g => { const m = new THREE.Mesh(g, this.mats[0]); m.frustumCulled = false; m.matrixAutoUpdate = false; R.scene.add(m); R.addCaster(m, this.mats[1]); return m; }; this.mesh = add(this.G); this.mesh.frustumCulled = true; { const r = hypot(x1 - x0, z1 - z0) / 2 + 4; this.G.boundingSphere = new THREE.Sphere(new V3((x0 + x1) / 2, ground((x0 + x1) / 2, (z0 + z1) / 2) + 1, (z0 + z1) / 2), r); }
    // a lump: a ball with dents
    const B = new THREE.IcosahedronGeometry(1, 3); B.deleteAttribute('uv'); const p = B.attributes.position, a = new V3(); for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); a.multiplyScalar(.70 + .55 * noise(a.x * 1.7 + 9, a.y * 1.7 + a.z * 1.3) + .16 * noise(a.x * 5 + 3, a.z * 5 - a.y * 4)); p.setXYZ(i, a.x, a.y, a.z); } B.computeVertexNormals(); B.setIndex([...Array(p.count).keys()]); { const L = new Map(), nn = B.attributes.normal, key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(q => q.toFixed(3)).join(); for (let i = 0; i < p.count; i++) { const q = L.get(key(i)) || L.set(key(i), new V3()).get(key(i)); q.x += nn.getX(i); q.y += nn.getY(i); q.z += nn.getZ(i); } for (let i = 0; i < p.count; i++) { const q = L.get(key(i)); a.copy(q).normalize(); nn.setXYZ(i, a.x, a.y, a.z); } }
    [this.LG, this.LA] = shell(dress(B, p.count), lumps); this.lmesh = add(this.LG); this.most = lumps; this.L = []; this.seed = 7; this.acc = 0; this.taken = 0; this.fresh = true; this.draw();
  }
  rnd(a = 0, b = 1) { this.seed = this.seed * 16807 % 2147483647; return a + (b - a) * this.seed / 2147483647; }
  reset() { this.h.set(this.h0); this.L.length = 0; this.seed = 7; this.fresh = true; const T = this.G.attributes.tint; T.array.fill(168); T.needsUpdate = true; }
  get on() { return this.mesh.visible; } set on(v) { this.mesh.visible = this.lmesh.visible = !!v; }
  // the height of the snow there
  at(x, z) { const u = min(this.nx - 1.001, max(0, (x - this.x0) / this.c)), w = min(this.nz - 1.001, max(0, (z - this.z0) / this.c)), i = floor(u), j = floor(w), a = u - i, b = w - j, k = j * this.nx + i, h = this.h; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + this.nx] * (1 - a) + h[k + this.nx + 1] * a) * b; }
  // something stiff in the snow. M: where it stands, L: boxes in its own space [x0, x1, y, z0, z1], y is the underside. (vx, vz): where it is going. Gives back how much snow it moved, in cubic metres
  press(M, L, vx = 0, vz = 0, spread = .42) {
    const { nx, nz, c, x0, z0, h } = this, e = M.elements, s = hypot(vx, vz), dx = s ? vx / s : 0, dz = s ? vz / s : 0; INV.copy(M).invert(); const m = INV.elements; let V = 0, lo = [1e9, 1e9], hi = [-1e9, -1e9]; this.in.fill(0);
    for (const [a, b, , p, q] of L) for (const X of [a, b]) for (const Z of [p, q]) { const x = e[0] * X + e[8] * Z + e[12], z = e[2] * X + e[10] * Z + e[14]; lo = [min(lo[0], x), min(lo[1], z)]; hi = [max(hi[0], x), max(hi[1], z)]; }
    const R = 1.5, i0 = max(1, floor((lo[0] - R - x0) / c)), i1 = min(nx - 2, floor((hi[0] + R - x0) / c)), j0 = max(1, floor((lo[1] - R - z0) / c)), j1 = min(nz - 2, floor((hi[1] + R - z0) / c)), ring = []; let W = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * nx + i, x = x0 + i * c, z = z0 + j * c, X = m[0] * x + m[4] * e[13] + m[8] * z + m[12], Z = m[2] * x + m[6] * e[13] + m[10] * z + m[14]; let far = 9, nX = 0, nZ = 0;
      for (const [a, b, y, p, q] of L) { const ex = X < a ? X - a : X > b ? X - b : 0, ez = Z < p ? Z - p : Z > q ? Z - q : 0; if (!ex && !ez) { const Y = max(this.g[k] + .02, e[1] * X + e[5] * y + e[9] * Z + e[13]); this.in[k] = 1; far = 0; if (h[k] > Y) { V += h[k] - Y; h[k] = Y; } } else { const d = hypot(ex, ez); if (d < far) { far = d; nX = ex / d; nZ = ez / d; } } }
      if (far > 0 && far < R) { const wx = e[0] * nX + e[8] * nZ, wz = e[2] * nX + e[10] * nZ, f = wx * dx + wz * dz, w = exp(-far / spread) * (.10 + max(0, f) ** 1.5 + .35 * (1 - abs(f))) * this.rough[k]; ring.push(k, w); W += w; }
    }
    if (V > 0 && W) for (let i = 0; i < ring.length; i += 2) if (!this.in[ring[i]]) h[ring[i]] += V * ring[i + 1] / W * .86; this.slide(i0, i1, j0, j1, 3); if (V > .2) this.soft(i0, i1, j0, j1); this.mark(i0, i1, j0, j1); return V * c * c;
  }
  // the teeth are taken off where something has gone through
  soft(i0, i1, j0, j1) { const { h, nx } = this; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * nx + i; if (this.in[k]) continue; let s = 0, n = 0; for (const o of [1, nx, -1, -nx, nx + 1, nx - 1, 1 - nx, -1 - nx]) if (!this.in[k + o]) { s += h[k + o]; n++; } if (n > 3) h[k] += (s / n - h[k]) * .035; } }
  // only what has changed is worked out again
  mark(i0, i1, j0, j1) { const d = this.dirt ??= [1e9, -1, 1e9, -1]; d[0] = min(d[0], i0); d[1] = max(d[1], i1); d[2] = min(d[2], j0); d[3] = max(d[3], j1); }
  // too steep: it slides down, but not into what stands there
  slide(i0, i1, j0, j1, times) { const { h, g, nx, rough } = this, a = this.c * 1.05; for (let t = 0; t < times; t++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * nx + i; if (this.in[k]) continue; for (const o of [1, nx, -1, -nx]) { const q = k + o, d = h[k] - h[q] - a * rough[k]; if (d > 0 && !this.in[q]) { const w = min(d * .24, max(0, h[k] - g[k])); h[k] -= w; h[q] += w; } } } }
  // a round heap, or a hollow: k metres high in the middle
  heap(x, z, r, k) { const { nx, nz, c } = this, n = Math.ceil(r / c * 1.6), a = Math.round((x - this.x0) / c), b = Math.round((z - this.z0) / c); for (let j = max(1, b - n); j <= min(nz - 2, b + n); j++) for (let i = max(1, a - n); i <= min(nx - 2, a + n); i++) { const d = hypot(this.x0 + i * c - x, this.z0 + j * c - z) / r, q = j * nx + i; if (d < 1.6 && !this.in[q]) this.h[q] = max(this.g[q], this.h[q] + k * exp(-d * d * 2.6) * (.6 + .4 * this.rough[q])); } this.mark(a - n, a + n, b - n, b + n); }
  // its color there, 0 to 255: loose snow piled up on snow would not be seen
  shade(x, z, r, C) { const { nx, nz, c } = this, T = this.G.attributes.tint, n = Math.ceil(r / c), a = Math.round((x - this.x0) / c), b = Math.round((z - this.z0) / c); for (let j = max(0, b - n); j <= min(nz - 1, b + n); j++) for (let i = max(0, a - n); i <= min(nx - 1, a + n); i++) if (hypot(this.x0 + i * c - x, this.z0 + j * c - z) < r) { const k = (j * nx + i) * 4; for (let o = 0; o < 3; o++) T.array[k + o] = C[o]; } T.needsUpdate = true; }
  // only a crust is left there
  flat(x, z, r) { const { nx, nz, c } = this, n = Math.ceil(r / c), a = Math.round((x - this.x0) / c), b = Math.round((z - this.z0) / c); for (let j = max(1, b - n); j <= min(nz - 2, b + n); j++) for (let i = max(1, a - n); i <= min(nx - 2, a + n); i++) { const d = hypot(this.x0 + i * c - x, this.z0 + j * c - z) / r, q = j * nx + i; if (d < 1) { const y = this.h0[q] + .10 * this.rough[q] * (1 - d); if (this.h[q] > y) this.h[q] += (y - this.h[q]) * min(1, (1 - d) * 2.2); } } this.mark(a - n, a + n, b - n, b + n); }
  // a lump of snow in the air. on(p) when it comes down, else it makes a small heap
  toss(x, y, z, vx, vy, vz, s, on) { if (this.L.length >= this.most) this.L.shift(); this.L.push({ p: new V3(x, y, z), v: new V3(vx, vy, vz), s, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(this.rnd(0, 6), this.rnd(0, 6), 0)), w: new V3(this.rnd(-1, 1), this.rnd(-1, 1), this.rnd(-1, 1)).normalize(), r: this.rnd(1, 6), f: [this.rnd(.8, 1.2), this.rnd(.65, 1), this.rnd(.8, 1.2)], on }); return this.L.at(-1); }
  tick() {
    for (let i = this.L.length - 1; i >= 0; i--) { const l = this.L[i]; if (l.held) continue; l.v.y -= 10.5 * step1; l.p.addScaledVector(l.v, step1); Q.setFromAxisAngle(l.w, l.r * step1); l.q.premultiply(Q); if (l.on) { if (l.on(l)) this.L.splice(i, 1); } else if (l.v.y < 0 && l.p.y < this.at(l.p.x, l.p.z) + l.s * .2) { this.heap(l.p.x, l.p.z, l.s * 1.25, l.s * .55); this.L.splice(i, 1); } }
  }
  // once a picture
  draw() {
    if (this.fresh || this.dirt) { const { h, g, P, N, nx, nz, c } = this, all = this.fresh, d = this.dirt || [0, 0, 0, 0], i0 = all ? 0 : max(0, d[0] - 2), i1 = all ? nx - 1 : min(nx - 1, d[1] + 2), j0 = all ? 0 : max(0, d[2] - 2), j1 = all ? nz - 1 : min(nz - 1, d[3] + 2); this.fresh = false; this.dirt = null;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * nx + i; P[k * 3 + 1] = h[k] - .09 * max(0, 1 - (h[k] - g[k]) / .05); }
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * nx + i, a = P[(i ? k - 1 : k) * 3 + 1] - P[(i < nx - 1 ? k + 1 : k) * 3 + 1], b = P[(j ? k - nx : k) * 3 + 1] - P[(j < nz - 1 ? k + nx : k) * 3 + 1], l = 1 / sqrt(a * a + b * b + 4 * c * c); N[k * 3] = a * l; N[k * 3 + 1] = 2 * c * l; N[k * 3 + 2] = b * l; }
      for (const q of [this.G.attributes.position, this.G.attributes.normal]) { if (all) q.clearUpdateRanges(); else if (j1 >= j0) q.addUpdateRange(j0 * nx * 3, (j1 - j0 + 1) * nx * 3); else continue; q.needsUpdate = true; } }
    const [A, B, C, D] = this.LA.map(a => a.array); let n = 0; for (const l of this.L) { M1.compose(l.p, l.q, T.set(...l.f).multiplyScalar(l.s * .62)); if (l.M) M1.premultiply(l.M); const e = M1.elements, i = n++ * 4; for (let k = 0; k < 4; k++) { A[i + k] = e[k * 4]; B[i + k] = e[k * 4 + 1]; C[i + k] = e[k * 4 + 2]; } /* c: its color, so that it stands out from the snow it rolls over */ const c = l.c; for (let k = 0; k < 3; k++) D[i + k] = c ? c[k] : 1; } this.LG.instanceCount = n; this.lmesh.visible = this.mesh.visible && n > 0; if (n) for (const a of this.LA) a.needsUpdate = true;
  }
  dispose() { for (const m of [this.mesh, this.lmesh]) { this.R.scene.remove(m); this.R.dropCaster(m); m.geometry.dispose(); } for (const m of this.mats) m.dispose(); }
}
const Q = new THREE.Quaternion(), M1 = new THREE.Matrix4();
