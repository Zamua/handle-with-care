// A rope bridge that gives way under who walks on it. It hangs still in the baked file: its corners are taken out of the place while that loads (loosen) and moved here.
// What is solid stays where it hangs. Whoever stands on it is drawn as far off as the board under him (lend, back), so that feet and boards stay together and no rule of the game changes.
import * as THREE from 'three';
const { sin, cos, min, max, abs, PI, hypot, floor, exp } = Math, clamp = (x, l, h) => min(h, max(l, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// a swinging that dies down: how fast (rad/s), how soon it is over
const swing = (w, z) => ({ x: 0, v: 0, w, z });
export class Sway {
  // a, b: the two ends, sag: how deep it hangs, w: half its width
  constructor({ a, b, sag, w }) {
    this.a = a; this.sag = sag; this.w = w; this.L = hypot(b[0] - a[0], b[2] - a[2]); this.d = [(b[0] - a[0]) / this.L, (b[2] - a[2]) / this.L]; this.pieces = []; this.T = 0; this.foot = 0; this.on = null; this.out = { x: 0, y: 0, z: 0 }; this.lent = [];
    this.up = [swing(7.4, .12), swing(12, .13), swing(17, .16)]; this.roll = [swing(8.4, .085), swing(13.5, .12)]; this.side = swing(5.4, .10); this.all = [...this.up, ...this.roll, this.side];
  }
  // where a point is on it: how far along (0 to 1), how far to the side, how high above the boards
  at(x, y, z) { const X = x - this.a[0], Z = z - this.a[2], t = (X * this.d[0] + Z * this.d[1]) / this.L; return [t, X * this.d[1] - Z * this.d[0], y - this.a[1] + this.sag * 4 * t * (1 - t)]; }
  // takes its triangles out of a chunk. Returns what stays there and the piece that moves, or null
  loosen(G, c) {
    const Q = G.attributes.position.data.array, I = G.index.array, k = c.e / 65535, n = Q.length / 4, P = new Map(), { a, d, L, w } = this; if (c.leaf || c.far || c.tower || [0, 2].some(j => c.lo[j] > max(a[j], a[j] + d[j >> 1] * L) + 2 || c.hi[j] < min(a[j], a[j] + d[j >> 1] * L) - 2)) return null;
    const own = new Uint8Array(n); for (let i = 0; i < n; i++) { const X = Q[i * 4] * k + c.lo[0] - a[0], Z = Q[i * 4 + 2] * k + c.lo[2] - a[2]; if (abs(X * d[1] - Z * d[0]) > w + .4 || abs(X * d[0] + Z * d[1] - L / 2) > L * .52) continue; const p = this.at(Q[i * 4] * k + c.lo[0], Q[i * 4 + 1] * k + c.lo[1], Q[i * 4 + 2] * k + c.lo[2]); if (p[0] > -.012 && p[0] < 1.012 && abs(p[1]) < w + .32 && p[2] > -.5 && p[2] < 1.65) { own[i] = 1; P.set(i, p); } }
    const num = new Map(), its = i => own[I[i]] && own[I[i + 1]] && own[I[i + 2]]; let q = 0; for (let i = 0; i < I.length; i += 3) if (its(i)) q += 3; if (!q) return null;
    const go = new I.constructor(q), stay = new I.constructor(I.length - q); for (let i = 0, g = 0, s = 0; i < I.length; i += 3) if (its(i)) { go[g++] = I[i]; go[g++] = I[i + 1]; go[g++] = I[i + 2]; } else { stay[s++] = I[i]; stay[s++] = I[i + 1]; stay[s++] = I[i + 2]; }
    const X = Uint16Array.from(go, i => { if (!num.has(i)) num.set(i, num.size); return num.get(i); }), m = num.size, pos = new Float32Array(m * 4), nn = new Int8Array(m * 4), F = new THREE.BufferGeometry(), N = G.attributes.normal.data.array, rest = new Float32Array(m * 3), R = new Float32Array(m * 8), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const [i, j] of num) { const [t, s, h] = P.get(i); for (let q = 0; q < 3; q++) { const v = Q[i * 4 + q] * k + c.lo[q]; rest[j * 3 + q] = pos[j * 4 + q] = v; lo[q] = min(lo[q], v); hi[q] = max(hi[q], v); } pos[j * 4 + 3] = Q[i * 4 + 3]; nn.set(N.subarray(i * 4, i * 4 + 4), j * 4); const u = clamp(t, 0, 1) * PI; R.set([sin(u), sin(u * 2), sin(u * 3), s, h], j * 8); }
    const PB = new THREE.InterleavedBuffer(pos, 4), NB = new THREE.InterleavedBuffer(nn, 4); PB.setUsage(THREE.DynamicDrawUsage); F.setAttribute('position', new THREE.InterleavedBufferAttribute(PB, 3, 0)); F.setAttribute('layer', new THREE.InterleavedBufferAttribute(PB, 1, 3)); F.setAttribute('normal', new THREE.InterleavedBufferAttribute(NB, 3, 0, true)); F.setAttribute('glow', new THREE.InterleavedBufferAttribute(NB, 1, 3, true));
    for (const n of ['uv', 'tint', 'gi']) { const A = G.attributes[n], z = A.itemSize, q = new A.array.constructor(m * z); for (const [i, j] of num) for (let e = 0; e < z; e++) q[j * z + e] = A.array[i * z + e]; F.setAttribute(n, new THREE.BufferAttribute(q, z, A.normalized)); }
    F.setIndex(new THREE.BufferAttribute(X, 1)); const mid = lo.map((v, j) => (v + hi[j]) / 2); F.boundingSphere = new THREE.Sphere(new THREE.Vector3(...mid), hypot(...lo.map((v, j) => hi[j] - v)) / 2 + 1);
    G.setIndex(new THREE.BufferAttribute(stay, 1)); const piece = { ...c, own: 'bridge', e: 1, lo: [0, 0, 0] }; this.pieces.push({ PB, pos, rest, R, m }); return [F, piece, lo.map(v => v - .6), hi.map(v => v + .6)];
  }
  // how far the bridge is off at a place: s to the side, h above the boards. S: the three sines of the way along
  shift(s1, s2, s3, s, h, o) { const f = this.roll[0].x * s1 + this.roll[1].x * s2, l = this.side.x * s1 - h * f; o.y = this.up[0].x * s1 + this.up[1].x * s2 + this.up[2].x * s3 + s * f; o.x = l * this.d[1]; o.z = -l * this.d[0]; return o; }
  // the same for somebody on it. In a jump he comes away from it bit by bit
  bob(p) { const [t, s, h] = this.at(p.x, p.y, p.z), o = this.out; if (t <= 0 || t >= 1 || abs(s) > this.w + .3 || h < -.6 || h > 1.3) return null; const u = t * PI, k = 1 - sm(.12, 1.3, h); this.shift(sin(u), sin(u * 2), sin(u * 3), s, 0, o); o.x *= k; o.y *= k; o.z *= k; return o; }
  // a push at t along and s to the side, as a change of speed (m/s)
  push(t, s, v, turn = 0, side = 0) { const u = t * PI; this.up.forEach((q, i) => { q.v += v * sin(u * (i + 1)) / (i + 1); }); this.roll.forEach((q, i) => { q.v += (s * v * .5 + turn) * sin(u * (i + 1)); }); this.side.v += side * sin(u); }
  // H: the hero, ph: where he is in his step (0 to 1, a foot comes down at 0 and at a half), foes: who else may stand on it
  step(dt, H, ph, foes, cam) {
    if (!this.pieces.length || !(dt > 0)) return; dt = min(dt, .1); const near = hypot(cam.x - this.a[0], cam.z - this.a[2]) < 90, T = this.T += dt, load = [0, 0, 0], tilt = [0, 0], put = (p, k) => { const [t, s, h] = this.at(p.x, p.y, p.z); if (t <= 0 || t >= 1 || abs(s) > this.w + .3 || abs(h) > .5) return null; const u = t * PI; for (let i = 0; i < 3; i++) load[i] -= .27 * k * sin(u * (i + 1)) / (i + 1) ** 2; for (let i = 0; i < 2; i++) tilt[i] -= .10 * k * s / this.w * sin(u * (i + 1)); return [t, s]; };
    for (const f of foes) if (!f.dead && !f.k.fly) put(f.pos, f.k.heavy ? 1.5 : 1);
    const on = H.st === 'ground' ? put(H.pos, 1) : null, sp = hypot(H.vel.x, H.vel.z), was = this.on;
    if (on) {
      const n = floor(ph * 2 % 2), k = min(1, sp / 6), e = n ? 1 : -1; if (!was) this.push(on[0], on[1], -.5 - (H.landV || 0) * (H.landT < .1 ? 4.5 : 0), .25 * e); else if (sp > 1 && n !== this.foot) this.push(on[0], on[1], -.42 * k, .95 * k * e, .6 * k * e); this.foot = n;
      // Dennis does not keep still
      const u = sin(on[0] * PI); tilt[0] += .022 * u * (sin(T * 8.1) + .5 * sin(T * 3.3)); load[0] += .010 * u * sin(T * 7.1);
    } else if (was && H.vel.y > 2) this.push(was[0], was[1], -.55);
    this.on = on; tilt[0] += .004 * sin(T * 1.3) + .002 * sin(T * 8.2); const aim = [...load, ...tilt, .012 * sin(T * .9)], n = Math.ceil(dt * 240), s = dt / n; for (let j = 0; j < n; j++) this.all.forEach((q, i) => { q.v += ((aim[i] - q.x) * q.w * q.w - 2 * q.z * q.w * q.v) * s; q.x += q.v * s; });
    const lim = [.55, .22, .12, .17, .10, .22]; this.all.forEach((q, i) => { if (abs(q.x) > lim[i]) { q.x = clamp(q.x, -lim[i], lim[i]); q.v *= .5; } }); if (near) this.draw();
  }
  draw() { const o = this.out; for (const { PB, pos, rest, R, m } of this.pieces) { for (let j = 0; j < m; j++) { const r = j * 8; this.shift(R[r], R[r + 1], R[r + 2], R[r + 3], R[r + 4], o); pos[j * 4] = rest[j * 3] + o.x; pos[j * 4 + 1] = rest[j * 3 + 1] + o.y; pos[j * 4 + 2] = rest[j * 3 + 2] + o.z; } PB.needsUpdate = true; } }
  // for the time of drawing, who stands on it is where the board is. bob: how much of that is height, for the feet
  lend(q) { const o = this.bob(q.pos); q.bob = o ? o.y : 0; if (!o) return; this.lent.push([q, q.pos.x, q.pos.y, q.pos.z]); q.pos.x += o.x; q.pos.y += o.y; q.pos.z += o.z; }
  back() { for (const [q, x, y, z] of this.lent) q.pos.set(x, y, z); this.lent.length = 0; }
}
