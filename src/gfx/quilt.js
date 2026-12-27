// The patchwork blanket for the engine at the end of the line. Two people take it by its front corners and walk it from the cab roof up to its chin, so it is real cloth: a net of points that hangs, slides over the engine and is worked out while one looks.
// All places are in the engine's own space (nose to +z, metres); the mesh stands where the engine stands. Folded: the same blanket as a pile, to be carried.
import * as THREE from 'three'; import { DEPTH_SKIN_V, DEPTH_F } from './shaders.js'; import { SKIN_V, SKIN_F } from './charshade.js'; import { mat } from './render.js';
const { sin, cos, min, max, abs, PI, hypot, floor, sqrt } = Math, clamp = (x, l = 0, h = 1) => min(h, max(l, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, hash = (a, b) => { const x = sin(a * 127.1 + b * 311.7) * 43758.5453; return x - floor(x); };
// ---- how it looks: 18 patches across, 12 along, the front row is a white sheet turned over it
const NU = 18, NV = 12, PATCH = ['#a32a1c', '#c98a1c', '#1c5f66', '#cdb88c', '#4c3278', '#b8566c', '#356e32', '#1f3a6c'];
let pics;
function pictures(R) {
  if (pics) return pics; const S = 64, W = NU * S, H = NV * S, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); let last = [];
  for (let j = 0; j < NV; j++) for (let i = 0, was = -1; i < NU; i++) {
    const x = i * S, y = j * S; let k = floor(hash(i, j) * 8); while (k === was || k === last[i]) k = (k + 3) % 8; was = last[i] = k; g.fillStyle = PATCH[k]; g.fillRect(x, y, S, S); const q = floor(hash(i + 40, j) * 5); g.save(); g.beginPath(); g.rect(x, y, S, S); g.clip(); g.fillStyle = g.strokeStyle = k === 3 ? '#a32a1c' : '#e2d2ac'; g.globalAlpha = .62;
    if (q === 0) for (let a = 0; a < 16; a++) { g.beginPath(); g.arc(x + (a % 4) * 16 + 8, y + (a >> 2) * 16 + 8, 3.4, 0, 7); g.fill(); } if (q === 1) for (let a = 0; a < 4; a++) g.fillRect(x + a * 16 + 5, y, 6, S); if (q === 2) { g.globalAlpha = .34; for (let a = 0; a < 4; a++) { g.fillRect(x + a * 16, y, 8, S); g.fillRect(x, y + a * 16, S, 8); } }
    if (q === 3) { g.lineWidth = 5; for (let a = -4; a < 5; a += 2) { g.beginPath(); g.moveTo(x + a * 16, y); g.lineTo(x + a * 16 + S, y + S); g.stroke(); } } g.restore();
  }
  g.strokeStyle = 'rgba(255,246,224,.85)'; g.lineWidth = 2; g.setLineDash([6, 5]); for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) g.strokeRect(i * S + 5, j * S + 5, S - 10, S - 10);
  g.setLineDash([]); g.fillStyle = '#d9d2c2'; g.fillRect(0, H - S, W, S); g.fillStyle = '#c8412f'; g.fillRect(0, H - S * .22, W, S * .07);
  // relief: every patch is a small cushion with a ditch round it
  const w = W / 2, h = H / 2, s = S / 2, hq = (x, y) => { if (y >= h - s) return .55; const u = (x % s) / s * 2 - 1, v = (y % s) / s * 2 - 1; return (1 - u ** 4) * (1 - v ** 4) * (1 + .10 * sin(x * .9) * sin(y * .7)); }, N = new Uint8Array(w * h * 4), M = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = (hq((x + w - 1) % w, y) - hq((x + 1) % w, y)) * 1.5, b = (hq(x, max(0, y - 1)) - hq(x, min(h - 1, y + 1))) * 1.5, l = 1 / hypot(a, b, 1); N[i] = 127.5 + 127 * a * l; N[i + 1] = 127.5 + 127 * b * l; N[i + 2] = 235; N[i + 3] = 255; M[i + 1] = 255 * (.55 + .45 * sm(0, .5, hq(x, y))); M[i + 2] = 64; M[i + 3] = 255; }
  const set = t => { t.flipY = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = R.q.aniso; t.needsUpdate = true; return t; }, C = set(new THREE.CanvasTexture(c)); C.colorSpace = THREE.SRGBColorSpace; pics = { uC: { value: C }, uN: { value: set(new THREE.DataTexture(N, w, h)) }, uM: { value: set(new THREE.DataTexture(M, w, h)) } }; for (const k in pics) R.r.initTexture(pics[k].value); return pics;
}
const cloth = R => mat(SKIN_V(0), SKIN_F, { defines: { TEX: 1 }, uniforms: { ...pictures(R), uTint: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlash: { value: 0 }, uFade: { value: 1 }, uSplat: { value: new THREE.Vector4(0, 0, 0, 0) }, uGlowCol: { value: new THREE.Vector3(1, 1, 1) }, uGilt: { value: 0 } } }), dress = (G, n) => { const m = new Uint8Array(n * 4); for (let i = 0; i < n; i++) m[i * 4 + 2] = 255; G.setAttribute('mr', new THREE.BufferAttribute(m, 4, true)); G.setAttribute('col', new THREE.BufferAttribute(new Uint8Array(n * 4).fill(255), 4, true)); };
class Thing {
  put(R, G) { this.R = R; this.mat = cloth(R); this.dmat = mat(DEPTH_SKIN_V(0), DEPTH_F, { side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(G, this.mat); this.mesh.frustumCulled = false; R.scene.add(this.mesh); R.addCaster(this.mesh, this.dmat); this.on = false; }
  get on() { return this.mesh.visible; } set on(v) { this.mesh.visible = !!v; }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.mesh.geometry.dispose(); this.mat.dispose(); this.dmat.dispose(); }
}
// ---- the pile: five folds on each other
export class Folded extends Thing {
  constructor(R) {
    super(); const P = [], N = [], T = [], I = [], a = 14, b = 28; for (let l = 0; l < 5; l++) { const o = P.length / 3, hx = .30 - .008 * (l % 2), hz = .20 - .006 * ((l + 1) % 2), hy = .036, y0 = l * .066; for (let j = 0; j <= a; j++) for (let i = 0; i <= b; i++) { const t = (j / a - .5) * PI, f = i / b * 2 * PI, e = (c, p) => Math.sign(c) * abs(c) ** p, cx = e(cos(f), .28) * e(cos(t), .5), cz = e(sin(f), .28) * e(cos(t), .5), cy = e(sin(t), .8); P.push(cx * hx, y0 + cy * hy + .010 * sin(cx * 5 + l * 2) * (1 - abs(cz)), cz * hz); const n = new THREE.Vector3(e(cos(f), 1.5) * cos(t) / .8, sin(t) * 1.6, e(sin(f), 1.5) * cos(t)).normalize(); N.push(n.x, n.y, n.z); T.push((4 * l % 11 + 1.5 + cx * 1.6 + (cy < 0 ? .04 : 0)) / NU + .06, (2 * l % 7 + 2.5 + cz * 1.2 + cy * .04) / NV); } for (let j = 0; j < a; j++) for (let i = 0; i < b; i++) { const q = o + j * (b + 1) + i; I.push(q, q + b + 1, q + 1, q + 1, q + b + 1, q + b + 2); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); dress(G, P.length / 3); G.setIndex(I); this.put(R, G);
  }
}
// ---- the blanket
const A = 51, B = 27, W = 10, L = 4.9, NN = A * B, THICK = .035, SUB = 6;
export class Quilt extends Thing {
  constructor(R) {
    super(); const p = this.p = new Float32Array(NN * 3), I = [], uv = new Float32Array(NN * 4), at = (i, j) => j * A + i, C = []; this.o = new Float32Array(NN * 3); this.n = new Float32Array(NN * 3); this.w = new Float32Array(NN).fill(1); this.hold = [[], []];
    const link = (a, b, l, k) => C.push(a, b, l, k), dx = W / (A - 1), dz = L / (B - 1); for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const n = at(i, j); uv[n * 2] = i / (A - 1); uv[n * 2 + 1] = j / (B - 1); uv[(n + NN) * 2] = 1 - i / (A - 1); uv[(n + NN) * 2 + 1] = j / (B - 1); if (i) link(n, n - 1, dx, 1); if (j) link(n, n - A, dz, 1); if (i && j) { link(n, n - A - 1, hypot(dx, dz), .25); link(n - 1, n - A, hypot(dx, dz), .25); } if (i > 1) link(n, n - 2, dx * 2, .06); if (j > 1) link(n, n - 2 * A, dz * 2, .06); if (i && j) { const a = n - A - 1, b = n - A, c = n - 1; I.push(a, c, b, b, c, n, a + NN, b + NN, c + NN, b + NN, n + NN, c + NN); } }
    const rim = (a, b) => I.push(a, b, a + NN, b, b + NN, a + NN); for (let i = 1; i < A; i++) { rim(at(i - 1, B - 1), at(i, B - 1)); rim(at(i, 0), at(i - 1, 0)); } for (let j = 1; j < B; j++) { rim(at(0, j - 1), at(0, j)); rim(at(A - 1, j), at(A - 1, j - 1)); }
    this.C = Float32Array.from(C); this.at = at; const G = new THREE.BufferGeometry(); this.P = new THREE.BufferAttribute(new Float32Array(NN * 6), 3).setUsage(THREE.DynamicDrawUsage); this.N = new THREE.BufferAttribute(new Float32Array(NN * 6), 3).setUsage(THREE.DynamicDrawUsage); G.setAttribute('position', this.P); G.setAttribute('normal', this.N); G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); dress(G, NN * 2); G.setIndex(I); this.put(R, G); this.reset();
  }
  // thrown over the back of the cab: its front edge on the roof, the rest hangs down behind
  reset() { const { p, o, at } = this; for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const n = at(i, j) * 3, u = (i / (A - 1) - .5) * W, s = (1 - j / (B - 1)) * L, t = max(0, abs(u) - 1.75), b = max(0, s - 1.35); p[n] = Math.sign(u) * min(abs(u), 1.75 + t * .12); p[n + 1] = max(.05, 4.42 - t - b); p[n + 2] = -1.6 - min(s, 1.35) - b * .12; } o.set(p); this.rest = 0; this.free(); }
  free() { this.w.fill(1); this.hold = [[], []]; this.rest = 0; }
  // side 0 is -x, 1 is +x: that front corner is in somebody's hand now
  grip(side) { const c = side ? A - 1 : 0, d = side ? -1 : 1; this.hold[side] = [[c, B - 1], [c + d, B - 1], [c, B - 2], [c + d, B - 2]].map(q => this.at(...q)); for (const n of this.hold[side]) this.w[n] = 0; this.rest = 0; }
  // out of the engine: the cab with snow on its roof, the boiler with its dome, the frame, the funnel, the floor
  out(n) {
    const p = this.p, x = p[n], y = p[n + 1], z = p[n + 2], T = .05; let r;
    if (y < T) p[n + 1] = T;
    if (z > -2.92 - T && z < -.42 + T && abs(x) < 1.72 + T) { const top = 4.12 + .20 * sqrt(max(0, 1 - (x / 1.6) ** 2 - ((z + 1.65) / 1.15) ** 2)) + T; if (y < top && y > 1.2) { const a = top - y, b = 1.72 + T - abs(x), c = z + 2.92 + T, d = -.42 + T - z, m = min(a, b, c, d); if (m === a) p[n + 1] = top; else if (m === b) p[n] = Math.sign(x) * (1.72 + T); else if (m === c) p[n + 2] = -2.92 - T; else p[n + 2] = -.42 + T; return 1; } }
    if (z > -.5 && z < 2.42) { r = hypot(x, y - 2.35); const R = (z > 1.95 ? 1.25 : 1.19) + T; if (r < R && r > .01) { p[n] = x / r * R; p[n + 1] = 2.35 + (y - 2.35) / r * R; return 1; } r = hypot(x, z - .15); if (r < .42 + T && y < 4.12 + T && y > 3.3) { const a = 4.12 + T - y, b = .42 + T - r; if (a < b || r < .01) p[n + 1] = 4.12 + T; else { p[n] = x / r * (.42 + T); p[n + 2] = .15 + (z - .15) / r * (.42 + T); } return 1; } r = hypot(x, z - 1.6); if (r < .5 && y > 3.3) { p[n] = x / max(r, .01) * .5; p[n + 2] = 1.6 + (z - 1.6) / max(r, .01) * .5; return 1; } }
    if (z > -2.7 && z < 2.6 && abs(x) < 1.70 + T && y < 1.50 + T && y > .2) { const a = 1.50 + T - y, b = 1.70 + T - abs(x); if (a < b) p[n + 1] = 1.50 + T; else p[n] = Math.sign(x) * (1.70 + T); return 1; }
    return 0;
  }
  // hands: where the two corners are, [-x side, +x side], each a point or nothing
  step(dt, hands) {
    if (this.rest > 5) return; const { p, o, w, C, hold } = this; if (!hold[0].length && !hold[1].length) this.rest += dt; dt = min(dt, 1 / 30); const rub = hold[0].length || hold[1].length ? .12 : .8, h = dt / SUB, g = -9.8 * h * h, drag = 1 - 2.2 * h, dx = W / (A - 1), dz = L / (B - 1), from = hold.map(q => q.length ? [p[q[0] * 3], p[q[0] * 3 + 1], p[q[0] * 3 + 2]] : 0);
    for (let s = 1; s <= SUB; s++) {
      for (let i = 0; i < NN; i++) if (w[i]) { const n = i * 3; for (let c = 0; c < 3; c++) { const x = p[n + c], v = clamp((x - o[n + c]) * drag, -.03, .03); o[n + c] = x; p[n + c] = x + v + (c === 1 ? g : 0); } }
      hold.forEach((q, e) => { if (!q.length || !hands?.[e]) return; const k = s / SUB, H = hands[e], F = from[e], d = e ? -1 : 1, x = F[0] + (H.x - F[0]) * k, y = F[1] + (H.y - F[1]) * k, z = F[2] + (H.z - F[2]) * k; q.forEach((i, a) => { const n = i * 3; p[n] = o[n] = x + d * (a & 1) * dx * .5; p[n + 1] = o[n + 1] = y + (a & 1) * dx * .6; p[n + 2] = o[n + 2] = z - (a >> 1) * dz * .8; }); });
      // the middle of the front edge comes along with the hands, up to the funnel: cloth alone would hang behind there
      if (hold[0].length && hands?.[0]) for (let i = 2, z = (hands[0].z + hands[1].z) / 2; i < A - 2; i++) for (let j = B - 3; j < B; j++) { const n = this.at(i, j) * 3, u = abs(i / (A - 1) * 2 - 1), t = min(z - .55 * (1 - u), 1.02 + 1.2 * sm(.16, .5, u)) - (B - 1 - j) * dz, d = t - p[n + 2]; if (d > 0) p[n + 2] += min(d * .05, .012); }
      for (let i = 0; i < C.length; i += 4) { const a = C[i], b = C[i + 1], wa = w[a], wb = w[b], q = wa + wb; if (!q) continue; const m = a * 3, n = b * 3, x = p[m] - p[n], y = p[m + 1] - p[n + 1], z = p[m + 2] - p[n + 2], l = sqrt(x * x + y * y + z * z) || 1e-6, k = (l - C[i + 2]) / l * C[i + 3] / q; p[m] -= x * k * wa; p[m + 1] -= y * k * wa; p[m + 2] -= z * k * wa; p[n] += x * k * wb; p[n + 1] += y * k * wb; p[n + 2] += z * k * wb; }
      for (let i = 0; i < NN; i++) if (w[i]) { const n = i * 3; if (this.out(n)) for (let c = 0; c < 3; c++) o[n + c] += (p[n + c] - o[n + c]) * rub; }
    }
    if (this.on) this.draw();
  }
  draw() {
    const { p, n, at } = this, P = this.P.array, N = this.N.array; for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = at(min(i + 1, A - 1), j) * 3, b = at(max(i - 1, 0), j) * 3, c = at(i, min(j + 1, B - 1)) * 3, d = at(i, max(j - 1, 0)) * 3, q = at(i, j) * 3, ax = p[a] - p[b], ay = p[a + 1] - p[b + 1], az = p[a + 2] - p[b + 2], cx = p[c] - p[d], cy = p[c + 1] - p[d + 1], cz = p[c + 2] - p[d + 2], x = cy * az - cz * ay, y = cz * ax - cx * az, z = cx * ay - cy * ax, l = 1 / (hypot(x, y, z) || 1); n[q] = x * l; n[q + 1] = y * l; n[q + 2] = z * l; }
    for (let i = 0; i < NN * 3; i++) { P[i] = p[i] + n[i] * THICK * .6; P[i + NN * 3] = p[i] - n[i] * THICK * .4; N[i] = n[i]; N[i + NN * 3] = -n[i]; } this.P.needsUpdate = this.N.needsUpdate = true;
  }
}
