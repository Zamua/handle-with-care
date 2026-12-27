// A baked place (bake/worldkit.py): pictures of surfaces, chunks of stone, light in the corners, light in the air, and what is scattered about in it.
import { Hides } from './hides.js'; import * as THREE from 'three';
import { U, worldF, COMMON, SHADOW } from './shaders.js';
import { WORLD_V, SURFACE, DEPTH_WORLD_V, DEPTH_WORLD_F, NAMES, SLOTS } from './surface.js';
import { Scatter } from './scatter.js'; import { Sway } from './sway.js';
import { mat } from './render.js'; import { MeshoptSimplifier as MS } from 'meshoptimizer/simplifier';
const img = (b, o) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...o });
let CV; const pixels = (im, keep) => { const c = keep ? CV ??= document.createElement('canvas') : document.createElement('canvas'); if (c.width !== im.width || c.height !== im.height || !keep) { c.width = im.width; c.height = im.height; } const x = c.getContext('2d', { willReadFrequently: true }); x.globalCompositeOperation = 'copy'; x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, im.width, im.height).data; im.close(); if (!keep) c.width = c.height = 1; return d; };
// surf.bin holds every surface there is (bake/surf.py). A place names those it uses; swap puts one in the stead of another
let have = '';
export async function loadSurfaces(R, buf, noise, used = NAMES.slice(0, 16), swap = {}) {
  if (!U.uNoise.value) { const N = pixels(await img(noise)), n = new THREE.DataTexture(new Uint8Array(N), 512, 512, THREE.RGBAFormat); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.minFilter = THREE.LinearMipmapLinearFilter; n.magFilter = THREE.LinearFilter; n.generateMipmaps = true; n.needsUpdate = true; U.uNoise.value = n; }
  const S = R.q.tex || (R.qn === 'high' || R.qn === 'mid' && !matchMedia('(pointer:coarse)').matches ? 1024 : 512), L = [...new Set(['plaster', ...used])].filter(n => NAMES.includes(n)), key = S + L.join() + JSON.stringify(swap); if (key === have) return; have = key; for (const u of [U.uTexA, U.uTexB]) { u.value?.dispose(); u.value = null; }
  const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = J.at, pic = (l, k) => img(new Blob([new Uint8Array(buf, 4 + n + at[l][k][0], at[l][k][1])], { type: 'image/webp' }), { resizeWidth: S, resizeHeight: S, resizeQuality: 'medium', imageOrientation: 'flipY' });
  const mk = () => { const t = new THREE.DataArrayTexture(null, S, S, L.length); t.format = THREE.RGBAFormat; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = R.q.aniso; t.generateMipmaps = false; return t; }, tA = mk(), tB = mk(), gl = R.r.getContext(), a = new Uint8Array(S * S * 4), b = new Uint8Array(S * S * 4), lay = new Array(SLOTS).fill(0);
  // sent up one by one, so that a phone never holds them all twice
  const ids = [tA, tB].map(t => { const id = gl.createTexture(), lv = Math.log2(S) + 1; gl.bindTexture(gl.TEXTURE_2D_ARRAY, id); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, lv, gl.RGBA8, S, S, L.length); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const e = R.r.extensions.get('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D_ARRAY, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(R.q.aniso, R.r.capabilities.getMaxAnisotropy())); return id; });
  for (let l = 0; l < L.length; l++) {
    const src = swap[L[l]] || L[l], [A, B, C] = (await Promise.all([0, 1, 2].map(k => pic(src, k)))).map(x => pixels(x, true).slice()); for (let i = 0; i < a.length; i += 4) { a[i] = A[i]; a[i + 1] = A[i + 1]; a[i + 2] = A[i + 2]; a[i + 3] = C[i + 1]; b[i] = B[i]; b[i + 1] = B[i + 1]; b[i + 2] = B[i + 2]; b[i + 3] = C[i]; }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); ids.forEach((id, k) => { gl.bindTexture(gl.TEXTURE_2D_ARRAY, id); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, l, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, k ? b : a); }); lay[NAMES.indexOf(L[l])] = l;
  }
  [tA, tB].forEach((t, k) => { gl.bindTexture(gl.TEXTURE_2D_ARRAY, ids[k]); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); const p = R.r.properties.get(t); p.__webglTexture = ids[k]; p.__webglInit = true; p.__version = t.version; t.addEventListener('dispose', () => gl.deleteTexture(ids[k])); }); R.r.resetState(); U.uTexA.value = tA; U.uTexB.value = tB; U.uLay.value = lay;
}
export function readWorld(buf) { const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n; return { J, arr: (T, [at, len, s]) => s ? thick(T, buf, o + at, len, s) : new T(buf, o + at, len) }; }
// a corner is told as the step from the one before it, high and low bytes apart (thin in bake/worldkit.py)
function thick(T, buf, at, len, s) {
  const a = new T(len), w = a.BYTES_PER_ELEMENT, x = new { 1: Uint8Array, 2: Uint16Array, 4: Uint32Array }[w](a.buffer), b = new Uint8Array(buf, at, len * w), n = len / s; let q = 0;
  for (let c = 0; c < s; c++) for (let i = 0, v = 0, k = c; i < n; i++, q++, k += s) { let d = b[q]; for (let j = 1; j < w; j++) d |= b[q + j * len] << 8 * j; v = v + ((d >>> 1) ^ -(d & 1)) | 0; x[k] = v; } return a;
}
// the numbers of a chunk or of a scattered thing as a geometry
export function shape(arr, c) {
  const G = new THREE.BufferGeometry(), P = new THREE.InterleavedBuffer(arr(Uint16Array, c.p), 4), N = new THREE.InterleavedBuffer(arr(Int8Array, c.nn), 4); G.setAttribute('position', new THREE.InterleavedBufferAttribute(P, 3, 0, true)); G.setAttribute('layer', new THREE.InterleavedBufferAttribute(P, 1, 3, false)); G.setAttribute('normal', new THREE.InterleavedBufferAttribute(N, 3, 0, true)); G.setAttribute('glow', new THREE.InterleavedBufferAttribute(N, 1, 3, true));
  G.setAttribute('uv', new THREE.BufferAttribute(arr(Int16Array, c.uv), 2, true)); G.setAttribute('tint', new THREE.BufferAttribute(arr(Uint8Array, c.c), 4, true)); G.setAttribute('gi', new THREE.BufferAttribute(arr(Uint8Array, c.g), 4, true)); G.setIndex(new THREE.BufferAttribute(arr(c.big ? Uint32Array : Uint16Array, c.i), 1));
  const h = [0, 1, 2].map(k => (c.hi[k] - c.lo[k]) / c.e / 2); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(...h), Math.hypot(...h)); return G;
}
// triangles of the same kind of surface side by side, so that each kind can have its own small shader: 0 plain, 1 hills, 2 glass
export function sortKinds(G) {
  const I = G.index.array, P = G.attributes.position.data.array, n = I.length, kind = i => { const l = P[I[i] * 4 + 3] & 63; return l === 7 || l === 8 || l === 21 ? 1 : l > 39 ? 2 : 0; }, N = [0, 0, 0]; for (let i = 0; i < n; i += 3) N[kind(i)] += 3;
  const used = [0, 1, 2].filter(k => N[k]), at = [0, N[0], N[0] + N[1]]; used.forEach((k, j) => G.addGroup(at[k], N[k], j)); if (used.length > 1) { const S = I.slice(); for (let i = 0; i < n; i += 3) { const l = P[S[i] * 4 + 3] & 63, k = l === 7 || l === 8 || l === 21 ? 1 : l > 39 ? 2 : 0; I[at[k]++] = S[i]; I[at[k]++] = S[i + 1]; I[at[k]++] = S[i + 2]; } }
  return used;
}
// the same chunk with far fewer triangles, never more than 7 cm off, for when it is far away. Light and tint count too, so that nothing changes color; the edges stay, so that no gap opens to its neighbor
export const farReady = MS.ready;
const corners = new WeakMap(); function cornersOf(G, c) {
  const key = G.attributes.position; if (corners.has(key)) return corners.get(key); const Q = key.data.array, g = G.attributes.gi.array, t = G.attributes.tint.array, N = G.attributes.normal.data.array, uv = G.attributes.uv.array, n = Q.length / 4, P = new Float32Array(n * 3), A = new Float32Array(n * 11), k = .4 / 255;
  for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = Q[i * 4 + j] / 65535 * c.e; A[i * 11 + j] = g[i * 4 + j] * k; A[i * 11 + 3 + j] = t[i * 4 + j] * k / 2; A[i * 11 + 6 + j] = N[i * 4 + j] / 127; } A[i * 11 + 9] = uv[i * 2] / 1023.97; A[i * 11 + 10] = uv[i * 2 + 1] / 1023.97; } const o = { P, A }; corners.set(key, o); return o;
}
const FAR = [.2, .07, [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0]], MID = [.25, .022, [1, 1, 1, 1, 1, 1, .055, .055, .055, .3, .3]];       // how many stay at least, how far off they may be, what a change of light, tint, direction and picture counts for
function farther(G, c, [part, off, W]) {
  const I = new Uint32Array(G.index.array); if (I.length < 1200) return null; const { P, A } = cornersOf(G, c);
  const L = G.groups.map(q => [MS.simplifyWithAttributes(I.slice(q.start, q.start + q.count), P, 3, A, 11, W, null, Math.floor(q.count * part / 3) * 3, off, ['LockBorder', 'ErrorAbsolute', 'Sparse'])[0], q.materialIndex]), all = L.reduce((a, l) => a + l[0].length, 0); if (all > I.length * .85) return null;
  const F = new THREE.BufferGeometry(), X = new G.index.array.constructor(all); let o = 0; for (const [a, m] of L) { X.set(a, o); F.addGroup(o, a.length, m); o += a.length; } for (const k in G.attributes) F.setAttribute(k, G.attributes[k]); F.setIndex(new THREE.BufferAttribute(X, 1)); F.boundingSphere = G.boundingSphere; return F;
}
// for the mirror, a picture 128 points wide: only the bulk of it
function bulk(G, c) {
  const I = new Uint32Array(G.index.array); if (I.length < 1200) return null; const { P } = cornersOf(G, c), L = G.groups.map(q => [MS.simplify(I.slice(q.start, q.start + q.count), P, 3, Math.floor(q.count * .06 / 3) * 3, .4, ['ErrorAbsolute', 'Sparse'])[0], q.materialIndex]), F = new THREE.BufferGeometry(), X = new G.index.array.constructor(L.reduce((a, l) => a + l[0].length, 0)); let o = 0;
  for (const [a, m] of L) { X.set(a, o); F.addGroup(o, a.length, m); o += a.length; } for (const k in G.attributes) F.setAttribute(k, G.attributes[k]); F.setIndex(new THREE.BufferAttribute(X, 1)); F.boundingSphere = G.boundingSphere; return F;
}
// a full piece is cut into squares of 18 m, high and low apart, so that only what stands near is drawn in full. All of them use the same corners
function quarter(G, c) {
  const I = G.index.array, n = I.length / 3, Q = G.attributes.position.data.array, k = c.e / 65535; if (c.leaf || c.far || c.tower || c.own || n < 14000) return [[G, c.lo, c.hi]]; const by = new Map();
  for (let t = 0; t < n; t++) { const f = j => (Q[I[t * 3] * 4 + j] + Q[I[t * 3 + 1] * 4 + j] + Q[I[t * 3 + 2] * 4 + j]) / 3 * k + c.lo[j], id = Math.floor(f(0) / 18) + ',' + Math.floor(f(2) / 18) + ',' + +(f(1) - c.lo[1] > 26); let l = by.get(id); if (!l) by.set(id, l = []); l.push(t); }
  let L = [...by.values()].sort((a, b) => b.length - a.length); const few = L.filter(l => l.length < 1500); L = L.filter(l => l.length >= 1500); if (few.length) L.push(few.flat()); if (L.length < 2) return [[G, c.lo, c.hi]];
  return L.map(l => { const X = new I.constructor(l.length * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; l.forEach((t, i) => { for (let a = 0; a < 3; a++) { const v = X[i * 3 + a] = I[t * 3 + a]; for (let j = 0; j < 3; j++) { const p = Q[v * 4 + j]; if (p < lo[j]) lo[j] = p; if (p > hi[j]) hi[j] = p; } } });
    const F = new THREE.BufferGeometry(); for (const a in G.attributes) F.setAttribute(a, G.attributes[a]); F.setIndex(new THREE.BufferAttribute(X, 1)); const m = new THREE.Vector3(...lo.map((v, j) => (v + hi[j]) / 131070)); F.boundingSphere = new THREE.Sphere(m, Math.hypot(...lo.map((v, j) => (hi[j] - v) / 131070))); return [F, lo.map((v, j) => v * k + c.lo[j]), hi.map((v, j) => v * k + c.lo[j])]; });
}
// what hides the most is drawn first: people and things, then the place from near to far, then all that has holes in it (leaves, grass). Drawings of depth alone stay sorted by shader
const nearFirst = (a, b) => { const p = a.material.userData, q = b.material.userData; return a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (p.rank || 0) - (q.rank || 0) || (p.rank ? (a.object.userData.off || 0) - (b.object.userData.off || 0) : 0) || a.material.id - b.material.id || a.z - b.z || a.id - b.id; };
// a piece that stands behind a house: nothing to see, but still a shadow
const NONE = new THREE.BufferGeometry(); NONE.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0); NONE.setDrawRange(0, 0);
export class WorldGfx {
  constructor(R, W) {
    this.R = R; const { J, arr } = W, F = worldF(SURFACE), two = { side: THREE.DoubleSide }, D = [mat(DEPTH_WORLD_V, `precision highp float; out vec4 o; void main(){o=vec4(1.);}`, two), mat(DEPTH_WORLD_V, DEPTH_WORLD_F, two)]; this.chunks = []; this.small = [];
    // stains lie on what is there: drawn after it, blended into it, and still part of the solid picture
    const stain = mat(WORLD_V, F, { defines: { STAIN: 1, CUT: 1 }, depthWrite: false, extra: { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 } });
    this.mats = [mat(WORLD_V, F, {}), mat(WORLD_V, F, { ...two, defines: { FADE: 1, CUT: 1 } }), stain, ...D];
    // plain, hills, glass; and the same three for what is close to the camera, where points drop out that hide him
    const K = [{}, { ROCK: 1, ...(J.snow && { SNOW: 1 }) }, { GLASS: 1 }], by = [this.mats[0], ...K.slice(1).map(d => mat(WORLD_V, F, { defines: d }))], fade = K.map(d => mat(WORLD_V, F, { defines: { ...d, FADE: 1 } })); this.mats.push(...by.slice(1), ...fade); this.by = by; this.fade = fade; for (const m of [...by, ...fade]) m.userData.rank = 1; this.mats[1].userData.rank = 3; R.r.setOpaqueSort(nearFirst);
    const mid = R.qn === 'high' || R.qn === 'mid';
    this.sway = W.sway ? new Sway(W.sway) : null; const all = J.chunks.flatMap(c => { const G = shape(arr, c), loose = this.sway?.loosen(G, c); return [...quarter(G, c).map(q => [c, ...q]), ...loose ? [[loose[1], loose[0], loose[2], loose[3]]] : []]; });
    for (const [c, G, lo, hi] of all) {
      const kinds = c.leaf ? null : sortKinds(G), m = new THREE.Mesh(G, kinds ? kinds.map(k => by[k]) : this.mats[c.leaf]), u = m.userData; u.kinds = kinds; const live = c.own === 'bridge' || W.live && !!c.own, N = kinds && !live && mid && !c.far && farther(G, c, MID), Z = kinds && !live && farther(N || G, c, FAR); if (N || Z) { u.lod = [G, N || G, Z || N]; m.L = [G, G]; } u.bulk = kinds && !live ? bulk(Z || N || G, c) : null; u.box = new THREE.Box3(new THREE.Vector3(...lo), new THREE.Vector3(...hi)); m.scale.setScalar(c.e); m.position.set(...c.lo); m.updateMatrixWorld(); m.matrixAutoUpdate = false; R.scene.add(m); if (c.leaf === 2) m.renderOrder = 2; else if (!c.far && !c.small) R.addCaster(m, D[c.leaf]); if (c.small) this.small.push(m); u.small = !!c.small; u.big = hi[1] - lo[1] > 22; u.tower = c.tower; u.own = c.own; u.back = !!c.far; u.still = true; this.chunks.push(m);
    }
    { const h = J.ents?.find(e => e.k === 'hides'); this.eye = new THREE.Vector3(1e9, 0, 0); this.hides = h ? new Hides(h.L) : null; if (h) for (const m of this.chunks) if (!m.L) m.L = [m.geometry, m.geometry]; } this.scatter = J.kinds ? new Scatter(R, W, this) : null; this.scatter?.mats.forEach((m, i) => { m.userData.rank = 2 + i * 2; });
    const p = J.probe, t = new THREE.Data3DTexture(arr(Uint8Array, p.d), ...p.n); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uProbe.value = t; U.uProbeLo.value.set(...p.lo); U.uProbeSz.value.set(...p.n.map(x => x * p.cell)); this.probe = t;
  }
  // once a picture, before it is drawn
  step(focus) {
    const qn = this.R.qn, p = this.R.cam.position, edge = { high: 60, mid: 34, low: 24, least: 18 }[qn] || 42, full = { high: 11, mid: 9 }[qn] || 12, far = { high: 48, mid: 32, low: 24, least: 18 }[qn] || 38;
    const O = this.hides; O?.see(p); let turn = 0; const cut = this.eye.distanceToSquared(p) > 16; this.eye.copy(p);   // after a cut everything is looked at anew at once, or walls are missing for a few pictures
    for (const m of this.chunks) {
      if (O) { const u = m.userData, b = u.box; u.own_ ??= m.L[0]; if (cut) u.off = b.distanceToPoint(p); if ((turn++ + O.n) % (u.hid ? 2 : 5) === 0 || cut || O.off) u.hid = u.off > 6 && !u.back && O.box(b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z); }
      const u = m.userData, k = u.kinds, e = u.off = u.box.distanceToPoint(p), n = e < 9; if (O && !u.lod) m.geometry = m.L[0] = u.hid ? NONE : u.own_; if (!k) continue;
      if (u.lod) { const w = u.away || 0, f = u.back || e > edge * (w > 1 ? .92 : 1) ? 2 : e > full * (w > 0 ? .85 : 1) ? 1 : 0; if (f !== u.away) { u.away = f; m.geometry = m.L[0] = u.lod[f]; } m.L[1] = u.lod[u.back || e > 9 ? 2 : 1]; if (O) m.geometry = m.L[0] = u.hid ? NONE : u.lod[f]; }
      if (n !== !!u.close) { u.close = n; k.forEach((q, i) => { m.material[i] = (n ? this.fade : this.by)[q]; }); }
    }
    U.uFine.value = qn === 'high' || qn === 'mid' ? 1 : 0; for (const m of this.small) m.visible = m.userData.box.distanceToPoint(p) < far && !m.userData.hid; this.scatter?.step(this.R.cam, focus, O);
  }
  // the mirror of the surroundings is a small picture: far shapes for everything, no small things, and beyond 40 m only what is big
  rough(on) { for (const m of this.chunks) { const u = m.userData; if (u.bulk) { if (on) { u.shown = m.geometry; m.geometry = u.bulk; } else m.geometry = u.shown; } } if (on) { this.lit = this.chunks.filter(m => { const u = m.userData; return m.visible && (u.small || u.off > 40 && !u.back && !u.tower && !u.big); }); for (const m of this.lit) m.visible = false; } else for (const m of this.lit) m.visible = true; }
  dispose() { for (const m of this.chunks) { this.R.scene.remove(m); this.R.dropCaster(m); m.geometry.dispose(); m.userData.lod?.forEach(g => g.dispose()); m.userData.bulk?.dispose(); } this.scatter?.dispose(); this.mats.forEach(m => m.dispose()); this.probe.dispose(); }
}
// the sea: small waves, sky in it, foam where it is shallow
export async function makeSea(R, depth, box, o = {}) {
  const d = pixels(await img(depth)), n = Math.round(Math.sqrt(d.length / 4)), a = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) a[i] = d[i * 4]; const t = new THREE.DataTexture(a, n, n, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const p = [], ix = [], nr = 40, na = 64; for (let i = 0; i <= nr; i++) { const r = i ? 4 * Math.pow(1.17, i) - 3 : 0; for (let j = 0; j < na; j++) { const f = j / na * 6.28318; p.push(Math.sin(f) * r, 0, Math.cos(f) * r); } } for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const q = i * na + j, s = i * na + (j + 1) % na; ix.push(q, q + na, s, s, q + na, s + na); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix);
  const m = new THREE.Mesh(G, mat(COMMON + `uniform vec4 uBox;uniform float uY;out vec3 vP;void main(){vec3 p=position;p.xz+=floor(uCam.xz/4.)*4.;float t=uTime;float k=exp(-length(position.xz)*.012);p.y+=k*(sin(p.x*.35+t*1.1)*.07+sin(p.z*.27+p.x*.13+t*.9)*.08);p.y+=uY;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, COMMON + SHADOW + /* glsl */`uniform sampler2D uDeep; uniform vec4 uBox; uniform vec3 uShal,uDark; uniform float uCalm; uniform vec3 uMirror; in vec3 vP; out vec4 o;
vec2 slope(vec2 p){float t=uTime;vec2 s=vec2(0.);s+=(texture(uNoise,p*.031+vec2(t*.011,t*.006)).rg-.5)*1.0;s+=(texture(uNoise,p*.083-vec2(t*.017,-t*.012)).gb-.5)*.8;s+=(texture(uNoise,p*.27+vec2(-t*.03,t*.041)).br-.5)*.5;return s;}
void main(){vec3 V=uCam-vP;float d=length(V);V/=d;vec2 s=slope(vP.xz)*mix(.55,.16,smoothstep(20.,260.,d))*uCalm;vec3 N=normalize(vec3(s.x,1.,s.y));vec2 q=(vP.xz-uBox.xy)/(uBox.zw-uBox.xy);float h=(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)?texture(uDeep,q+s*.0015).r*8.-7.:-7.;float dp=max(0.,-h);
 float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 r=reflect(-V,N);r.y=abs(r.y)+.02;vec3 sky=skyBase(normalize(r))*uMirror;float sh=shadowAt(vP,vec3(0.,1.,0.),1.);
 vec3 body=mix(uShal,uDark,1.-exp(-dp*.55))*(.35+.65*sh)*(luma(uSunCol)*.22+.25);body+=uShal*.35*smoothstep(.05,.5,s.x+s.y)*exp(-d*.01);vec3 c=mix(body,sky,F*.9);vec3 H=normalize(V+uSun);c+=uSunCol*pow(max(dot(N,H),0.),mix(420.,140.,smoothstep(10.,200.,d)))*3.*sh;
 float w=texture(uNoise,vP.xz*.11+uTime*.012).r*.6+texture(uNoise,vP.xz*.37-uTime*.02).g*.4;float line=sin(dp*5.-uTime*1.3+w*5.)*.5+.5;float f=smoothstep(1.15,.0,dp)*smoothstep(.40,.62,w*.75+line*.35)+smoothstep(.22,.0,dp);c=mix(c,(uSunCol*sh*.26+ambientSky())*.95,clamp(f,0.,1.)*.85);
 o=vec4(air(c,vP),0.);}`.replace('void main(){vec3 V', 'vec3 ambientSky(){return mix(uHor,uZen,.4);}\nvoid main(){vec3 V'), { uniforms: { uY: { value: 0 }, uMirror: { value: new THREE.Vector3(...(o.mirror || [1, 1, 1])) }, uCalm: { value: o.calm || 1 }, uDeep: { value: t }, uBox: { value: new THREE.Vector4(...box) }, uShal: { value: new THREE.Vector3(...(o.shallow || [.10, .52, .50])) }, uDark: { value: new THREE.Vector3(...(o.deep || [.010, .13, .20])) } } })); m.frustumCulled = false; m.renderOrder = 5; m.userData.still = true; R.scene.add(m); return m;
}
