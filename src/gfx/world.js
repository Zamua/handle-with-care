// A baked place (bake/worldkit.py): pictures of surfaces, chunks of stone, light in the corners, light in the air, and what is scattered about in it.
import { gone } from '../load.js'; import { adopt } from './squeeze.js'; import { bodies } from '../sim/bodies.js'; import { things } from '../sim/things.js'; import { Hides } from './hides.js'; import * as THREE from 'three';
import { U, worldF } from './shaders.js';
import { WORLD_V, SURFACE, DEPTH_WORLD_V, DEPTH_WORLD_F, NAMES, SLOTS } from './surface.js';
import { Scatter } from './scatter.js'; import { Sway } from './sway.js';
import { mat } from './render.js'; import { Far } from './far.js'; import { MeshoptSimplifier as MS } from 'meshoptimizer/simplifier';
const img = (b, o) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...o });
// once the card has it, the page need not keep it as well: for shapes (what is read later must not come through here) and for pictures of plain numbers
const whole = a => { if (a && a.byteLength === a.buffer.byteLength) gone(a.buffer); }, let_go = function () { whole(this.array); this.array = null; }; export const free = G => { for (const a of [G.index, ...Object.values(G.attributes)]) (a.data || a).onUpload(let_go); return G; };
export const sent = t => { t.onUpdate = () => { whole(t.image.data); t.source.data = { data: null, width: t.image.width, height: t.image.height, depth: t.image.depth }; t.onUpdate = null; }; return t; };
const pixels = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.globalCompositeOperation = 'copy'; x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, im.width, im.height).data; im.close(); c.width = c.height = 1; return d; };
// surf.bin holds every surface there is (bake/surf.py). A place names those it uses; swap puts one in the stead of another
let have = '';
// three pictures of a surface become a layer in each of two textures (without l: two pictures): colour and C.g, B and C.r
function weaver(gl, S) {
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, '#version 300 es\n' + s); gl.compileShader(x); return x; }, p = gl.createProgram(), V = sh(gl.VERTEX_SHADER, `void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,0.,1.);}`), F = sh(gl.FRAGMENT_SHADER, `precision highp float;precision highp sampler2D;uniform sampler2D A,B,C;layout(location=0) out vec4 a;layout(location=1) out vec4 b;void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(C,q,0);a=vec4(texelFetch(A,q,0).rgb,c.g);b=vec4(texelFetch(B,q,0).rgb,c.r);}`);
  gl.attachShader(p, V); gl.attachShader(p, F); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('weaver ' + gl.getProgramInfoLog(p) + gl.getShaderInfoLog(F)); const fb = gl.createFramebuffer(), va = gl.createVertexArray(), T = [0, 1, 2].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, S, S); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; });
  return {
    put(im, ids, l) {
      gl.useProgram(p); gl.bindVertexArray(va); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); im.forEach((x, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, T[k]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, x); gl.uniform1i(gl.getUniformLocation(p, 'ABC'[k]), k); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); ids.forEach((id, k) => l < 0 ? gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + k, gl.TEXTURE_2D, id, 0) : gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + k, id, 0, l)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); for (const c of [gl.BLEND, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.CULL_FACE]) gl.disable(c); gl.colorMask(true, true, true, true); gl.viewport(0, 0, S, S); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    end() { T.forEach(t => gl.deleteTexture(t)); gl.deleteFramebuffer(fb); gl.deleteVertexArray(va); gl.deleteProgram(p); gl.deleteShader(V); gl.deleteShader(F); }
  };
}
export async function loadSurfaces(R, buf, noise, used = NAMES.slice(0, 16), swap = {}) {
  if (!U.uNoise.value) { const N = pixels(await img(noise)), n = new THREE.DataTexture(new Uint8Array(N), 512, 512, THREE.RGBAFormat); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.minFilter = THREE.LinearMipmapLinearFilter; n.magFilter = THREE.LinearFilter; n.generateMipmaps = true; n.needsUpdate = true; U.uNoise.value = sent(n); }
  const S = R.q.tex || (R.qn === 'high' || R.qn === 'mid' && !matchMedia('(pointer:coarse)').matches ? 1024 : 512), L = [...new Set(['plaster', ...used])].filter(n => NAMES.includes(n)), key = S + L.join() + JSON.stringify(swap); if (key === have) { gone(buf); return; } have = key; for (const u of [U.uTexA, U.uTexB]) { u.value?.dispose(); u.value = null; }
  const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = J.at, pic = (l, k) => img(new Blob([new Uint8Array(buf, 4 + n + at[l][k][0], at[l][k][1])], { type: 'image/webp' }), { resizeWidth: S, resizeHeight: S, resizeQuality: 'medium', imageOrientation: 'flipY' });
  const mk = () => { const t = new THREE.DataArrayTexture(null, S, S, L.length); t.format = THREE.RGBAFormat; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = R.q.aniso; t.generateMipmaps = false; return t; }, tA = mk(), tB = mk(), gl = R.r.getContext(), weave = weaver(gl, S), lay = new Array(SLOTS).fill(0);
  const Z = R.squeeze, lv = Math.log2(S) + 1;
  // woven on the card, one after the other: read back into the page they were 800 MB of waste at every new place, and Safari was slow to clear that away
  const tmp = Z && [0, 1].map(() => { const id = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, id); gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, S, S); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST); return id; }), ids = Z ? [Z.room('four', S, S, lv, L.length, R.q.aniso), Z.room('two', S, S, lv, L.length * 2, R.q.aniso)] : [tA, tB].map(t => { const id = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, id); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, lv, gl.RGBA8, S, S, L.length); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const e = R.r.extensions.get('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D_ARRAY, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(R.q.aniso, R.r.capabilities.getMaxAnisotropy())); return id; });
  for (let l = 0; l < L.length; l++) {
    const src = swap[L[l]] || L[l], [A, B, C] = await Promise.all([0, 1, 2].map(k => pic(src, k)));
    if (Z) await Z.gate(3 * S * S); R.r.resetState(); weave.put([A, B, C], tmp || ids, tmp ? -1 : l); if (Z) { tmp.forEach(id => { gl.bindTexture(gl.TEXTURE_2D, id); gl.generateMipmap(gl.TEXTURE_2D); }); Z.serve(Z.cook(tmp[0], S, S, lv, [['four']]), [[ids[0], l]]); Z.serve(Z.cook(tmp[1], S, S, lv, [['two', [0, 1]], ['two', [2, 3]]]), [[ids[1], l * 2], [ids[1], l * 2 + 1]]); } R.r.resetState(); for (const x of [A, B, C]) x.close(); lay[NAMES.indexOf(L[l])] = l;
  }
  weave.end(); gone(buf); tmp?.forEach(id => gl.deleteTexture(id)); [tA, tB].forEach((t, k) => { if (!Z) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, ids[k]); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); } adopt(R, t, ids[k]); }); R.r.resetState(); U.uTexA.value = tA; U.uTexB.value = tB; U.uLay.value = lay;
}
// slim(): the place stands, only what is solid is still asked for (once, by the first game: src/sim/phys.js keeps it with the place), and the file can go
export function readWorld(buf) { const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n, kept = new Map(); return { J, arr: (T, q) => { if (kept.has(q)) return kept.get(q); const [at, len, s] = q; return s ? thick(T, buf, o + at, len, s) : new T(buf.slice(o + at, o + at + len * T.BYTES_PER_ELEMENT)); }, slim(id) { this.more_ ??= bodies(this, id) || []; this.things_ ??= things(this); for (const [T, q] of [[Float32Array, J.col.p], [Uint8Array, J.col.l]]) kept.set(q, this.arr(T, q)); gone(buf); buf = null; }, spent() { kept.clear(); } }; }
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
  const used = [0, 1, 2].filter(k => N[k]), at = [0, N[0], N[0] + N[1]]; used.forEach((k, j) => G.addGroup(at[k], N[k], j)); if (used.length > 1) { const S = I.slice(); for (let i = 0; i < n; i += 3) { const l = P[S[i] * 4 + 3] & 63, k = l === 7 || l === 8 || l === 21 ? 1 : l > 39 ? 2 : 0; I[at[k]++] = S[i]; I[at[k]++] = S[i + 1]; I[at[k]++] = S[i + 2]; } whole(S); }
  return used;
}
// the same chunk with far fewer triangles, never more than 7 cm off, for when it is far away. Light and tint count too, so that nothing changes color; the edges stay, so that no gap opens to its neighbor
let dim;
export const farReady = MS.ready;
// (big: only those of the chunk at hand are kept)
let corners = [], pool = []; function cornersOf(G, c) {
  const key = G.attributes.position; if (corners[0] === key) return corners[1]; const Q = key.data.array, g = G.attributes.gi.array, t = G.attributes.tint.array, N = G.attributes.normal.data.array, uv = G.attributes.uv.array, n = Q.length / 4, k = .4 / 255; if (n * 14 > pool.length) { if (pool.buffer) gone(pool.buffer); pool = new Float32Array(n * 18); } const P = pool.subarray(0, n * 3), A = pool.subarray(n * 3, n * 14);
  for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = Q[i * 4 + j] / 65535 * c.e; A[i * 11 + j] = g[i * 4 + j] * k; A[i * 11 + 3 + j] = t[i * 4 + j] * k / 2; A[i * 11 + 6 + j] = N[i * 4 + j] / 127; } A[i * 11 + 9] = uv[i * 2] / 1023.97; A[i * 11 + 10] = uv[i * 2 + 1] / 1023.97; } const o = { P, A }; corners = [key, o]; return o;
}
const FAR = [.2, .07, [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0]], MID = [.25, .022, [1, 1, 1, 1, 1, 1, .055, .055, .055, .3, .3]];       // how many stay at least, how far off they may be, what a change of light, tint, direction and picture counts for
// its corners' numbers in 32 bits, good until the next one asks
let wide = new Uint32Array(0); const wider = G => { const I = G.index.array; if (I.length > wide.length) { gone(wide.buffer); wide = new Uint32Array(I.length * 1.5 | 0); } wide.set(I); return wide.subarray(0, I.length); };
// Working these out took a fourth of all the work of loading, so build.mjs does it beforehand (dev/plainer.mjs) and they come along with the place: W.plain, a Map from key(...) to the corners' numbers. What isn't in it is worked out here. The sum shows whether it was made from the same triangles
const sumOf = a => { let s = 0; for (let i = 0; i < a.length; i++) s = s * 31 + a[i] | 0; return s; }; let taking = null; export const take = f => { taking = f; };
const less = (I, g, how, tape, k, f) => { const S = I.subarray(g.start, g.start + g.count); if (!tape && !taking) return f(S); const key = `${k}${how}${g.materialIndex}:${g.count}:${sumOf(S)}`; const X = tape?.get(key) || f(S); taking?.(key, X); return X; };
function farther(G, c, [part, off, W], tape, k) {
  if (G.index.count < 1200) return null; const I = wider(G);
  const L = G.groups.map(q => [less(I, q, W === MID[2] ? 'm' : 'f', tape, k, S => { const { P, A } = cornersOf(G, c); return MS.simplifyWithAttributes(S, P, 3, A, 11, W, null, Math.floor(q.count * part / 3) * 3, off, ['LockBorder', 'ErrorAbsolute', 'Sparse'])[0]; }), q.materialIndex]), all = L.reduce((a, l) => a + l[0].length, 0); if (all > I.length * .85) return null;
  const F = new THREE.BufferGeometry(), X = new G.index.array.constructor(all); let o = 0; for (const [a, m] of L) { X.set(a, o); F.addGroup(o, a.length, m); o += a.length; whole(a); } for (const k in G.attributes) F.setAttribute(k, G.attributes[k]); F.setIndex(new THREE.BufferAttribute(X, 1)); F.boundingSphere = G.boundingSphere; return F;
}
// for the mirror, a picture 128 points wide: only the bulk of it
function bulk(G, c, tape, k) {
  if (G.index.count < 1200) return null; const I = wider(G), L = G.groups.map(q => [less(I, q, 'b', tape, k, S => MS.simplify(S, cornersOf(G, c).P, 3, Math.floor(q.count * .06 / 3) * 3, .4, ['ErrorAbsolute', 'Sparse'])[0]), q.materialIndex]), F = new THREE.BufferGeometry(), X = new G.index.array.constructor(L.reduce((a, l) => a + l[0].length, 0)); let o = 0;
  for (const [a, m] of L) { X.set(a, o); F.addGroup(o, a.length, m); o += a.length; whole(a); } for (const k in G.attributes) F.setAttribute(k, G.attributes[k]); F.setIndex(new THREE.BufferAttribute(X, 1)); F.boundingSphere = G.boundingSphere; return F;
}
// a full piece is cut into squares of 18 m, high and low apart, so that only what stands near is drawn in full. All of them use the same corners
function quarter(G, c) {
  const I = G.index.array, n = I.length / 3, Q = G.attributes.position.data.array, k = c.e / 65535; if (c.leaf || c.far || c.tower || c.own || n < 14000) return [[G, c.lo, c.hi]]; const by = new Map(), own = new Uint16Array(n), N = [], [x0, y0, z0] = c.lo;
  // which square each triangle lies in. Lists of numbers here were 130 MB of waste for one place
  for (let t = 0; t < n; t++) { const p = I[t * 3] * 4, q = I[t * 3 + 1] * 4, r = I[t * 3 + 2] * 4, x = Math.floor(((Q[p] + Q[q] + Q[r]) / 3 * k + x0) / 18), z = Math.floor(((Q[p + 2] + Q[q + 2] + Q[r + 2]) / 3 * k + z0) / 18), up = (Q[p + 1] + Q[q + 1] + Q[r + 1]) / 3 * k + y0 - y0 > 26, id = ((x + 4096) * 8192 + z + 4096) * 2 + (up ? 1 : 0); let j = by.get(id); if (j === undefined) { by.set(id, j = N.length); N.push(0); } own[t] = j; N[j]++; }
  const order = N.map((_, j) => j).sort((a, b) => N[b] - N[a]), few = order.filter(j => N[j] < 1500), L = order.filter(j => N[j] >= 1500).map(j => [j]); if (few.length) L.push(few); if (L.length < 2) { gone(own.buffer); return [[G, c.lo, c.hi]]; }
  const to = [], at = []; const cut = L.map(l => { let m = 0; for (const j of l) { at[j] = m; m += N[j] * 3; } const X = new I.constructor(m); for (const j of l) to[j] = X; return X; }); for (let t = 0; t < n; t++) { const j = own[t], X = to[j], o = at[j]; X[o] = I[t * 3]; X[o + 1] = I[t * 3 + 1]; X[o + 2] = I[t * 3 + 2]; at[j] = o + 3; } gone(own.buffer); whole(I);
  return cut.map(X => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < X.length; i++) for (let j = 0, v = X[i] * 4; j < 3; j++) { const p = Q[v + j]; if (p < lo[j]) lo[j] = p; if (p > hi[j]) hi[j] = p; }
    const F = new THREE.BufferGeometry(); for (const a in G.attributes) F.setAttribute(a, G.attributes[a]); F.setIndex(new THREE.BufferAttribute(X, 1)); const m = new THREE.Vector3(...lo.map((v, j) => (v + hi[j]) / 131070)); F.boundingSphere = new THREE.Sphere(m, Math.hypot(...lo.map((v, j) => (hi[j] - v) / 131070))); return [F, lo.map((v, j) => v * k + c.lo[j]), hi.map((v, j) => v * k + c.lo[j])]; });
}
// what hides the most is drawn first: people and things, then the place from near to far, then all that has holes in it (leaves, grass). Drawings of depth alone stay sorted by shader
const nearFirst = (a, b) => { const p = a.material.userData, q = b.material.userData; return a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (p.rank || 0) - (q.rank || 0) || (p.rank ? (a.object.userData.off || 0) - (b.object.userData.off || 0) : 0) || a.material.id - b.material.id || a.z - b.z || a.id - b.id; };
// a piece that stands behind a house: nothing to see, but still a shadow
const NONE = new THREE.BufferGeometry(); NONE.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0); NONE.setDrawRange(0, 0);
const b1 = new THREE.Box3(), dir = new THREE.Vector3(), way = new THREE.Ray(), hit = new THREE.Vector3();
export class WorldGfx {
  constructor(R, W) {
    this.R = R; const { J, arr } = W, F = worldF(SURFACE), two = { side: THREE.DoubleSide }, D = [mat(DEPTH_WORLD_V, `precision highp float; out vec4 o; void main(){o=vec4(1.);}`, two), mat(DEPTH_WORLD_V, DEPTH_WORLD_F, two)]; this.chunks = []; this.small = [];
    // stains lie on what is there: drawn after it, blended into it, and still part of the solid picture
    const stain = mat(WORLD_V, F, { defines: { STAIN: 1, CUT: 1 }, depthWrite: false, extra: { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 } });
    this.mats = [mat(WORLD_V, F, {}), mat(WORLD_V, F, { ...two, defines: { FADE: 1, CUT: 1 } }), stain, ...D];
    // plain, hills, glass; and the same three for what is close to the camera, where points drop out that hide him
    const K = [{}, { ROCK: 1, ...(J.snow && { SNOW: 1 }) }, { GLASS: 1 }], by = [this.mats[0], ...K.slice(1).map(d => mat(WORLD_V, F, { defines: d }))], fade = K.map(d => mat(WORLD_V, F, { defines: { ...d, FADE: 1 } })); this.mats.push(...by.slice(1), ...fade); this.by = by; this.fade = fade; for (const m of [...by, ...fade]) m.userData.rank = 1; this.mats[1].userData.rank = 3; R.r.setOpaqueSort(nearFirst);
    const mid = R.qn === 'high' || R.qn === 'mid';
    this.sway = W.sway ? new Sway(W.sway) : null; const all = J.chunks.flatMap(c => { const G = shape(arr, c), up = W.lift?.[c.own]; if (up) { /* baked too dark: more of the light that came off other things, never more than `most` */ const [k, most] = up, g = G.attributes.gi.array; for (let i = 0; i < g.length; i++) if (i % 4 < 3) g[i] = Math.max(g[i], Math.min(most, g[i] * k)); } const loose = this.sway?.loosen(G, c); return [...quarter(G, c).map(q => [c, ...q]), ...loose ? [[loose[1], loose[0], loose[2], loose[3]]] : []]; });
    const fresh = []; for (const [c, G, lo, hi] of all) {
      const k = J.chunks.indexOf(c), kinds = c.leaf ? null : sortKinds(G), m = new THREE.Mesh(G, kinds ? kinds.map(k => by[k]) : this.mats[c.leaf]), u = m.userData; u.kinds = kinds; const live = c.own === 'bridge' || !!c.own && (c.own.endsWith('_l') || J.chunks.some(q => q.own === c.own + '_l')) /* light arrows and the dark ones 3 cm below: a simpler shape leaves some out or lifts them */ || W.live && !!c.own, N = kinds && !live && mid && !c.far && farther(G, c, MID, W.plain, k), Z = kinds && !live && farther(N || G, c, FAR, W.plain, k); if (N || Z) { u.lod = [G, N || G, Z || N]; m.L = [G, G]; } u.bulk = kinds && !live ? bulk(Z || N || G, c, W.plain, k) : null; u.box = new THREE.Box3(new THREE.Vector3(...lo), new THREE.Vector3(...hi)); m.scale.setScalar(c.e); m.position.set(...c.lo); m.updateMatrixWorld(); m.matrixAutoUpdate = false; R.scene.add(m); if (c.leaf === 2) m.renderOrder = 2; else if (!c.far && !c.small) R.addCaster(m, D[c.leaf]); if (c.small) this.small.push(m); u.small = !!c.small; u.big = hi[1] - lo[1] > 22; u.tower = c.tower; u.own = c.own; u.back = !!c.far; u.mark = u.back || !!c.tower || !c.leaf && hi[1] - lo[1] > 26; u.still = true; this.chunks.push(m); if (c.own !== 'bridge') fresh.push(G, ...u.lod || [], u.bulk);
    }
    R.far = this.far = W.far ? new Far(R, this.chunks, by, W.far) : null; for (const g of new Set(fresh)) if (g) free(g);
    // the box of a piece is closer to it than the ball round it. What has moved from where it was built has no box
    for (const m of this.chunks) { const u = m.userData, at = m.matrixWorld.clone(), wide = u.box.clone().expandByScalar(.4); if (u.own !== 'bridge') m.within = F => (!R.sight || u.mark || u.off < R.sight) /* further than one sees in a storm only what towers up is a shape in the haze */ && (!m.matrixWorld.equals(at) || F.intersectsBox(wide)); } R.town = this; R.pieces = this.chunks.filter(m => !m.layers.isEnabled(1)).map(m => [m]); if (this.far?.mesh) R.pieces.push([this.far.mesh]);
    W.plain = null; corners = []; if (pool.buffer) gone(pool.buffer); pool = []; gone(wide.buffer); wide = new Uint32Array(0);
    { const h = J.ents?.find(e => e.k === 'hides'); this.eye = new THREE.Vector3(1e9, 0, 0); this.hides = h ? new Hides(h.L) : null; this.loose = !!h?.own;   // own: pieces that move about are never taken for hidden
    if (h) for (const m of this.chunks) if (!m.L) m.L = [m.geometry, m.geometry]; } this.scatter = J.kinds ? new Scatter(R, W, this) : null; this.scatter?.mats.forEach((m, i) => { m.userData.rank = 2 + i * 2; });
    const p = J.probe, t = new THREE.Data3DTexture(arr(Uint8Array, p.d), ...p.n); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uProbe.value = sent(t); U.uProbeLo.value.set(...p.lo); U.uProbeSz.value.set(...p.n.map(x => x * p.cell)); this.probe = t;
  }
  // does a piece reach into the way from the camera to him? Only there points drop out, and a shader that drops points keeps the card from passing over what is hidden
  between(box, p) { const h = U.uHero.value; if (h.w < -.5) return false; const o = U.uFoe.value; if (o.w > .01) { b1.copy(box).expandByScalar(2); dir.set(o.x, o.y, o.z).sub(p); const l = dir.length(); if (l > 7) { way.set(p, dir.divideScalar(l)); if (way.intersectBox(b1, hit) && hit.distanceTo(p) < Math.min(l - 7, 11)) return true; } } b1.copy(box).expandByScalar(.8 + 1.2 * U.uGive.value); dir.set(h.x, h.y, h.z).sub(p); const l = dir.length(); if (l > 11.2 + 3 * U.uGive.value) return false; if (b1.containsPoint(p)) return true; way.set(p, dir.divideScalar(l)); return !!way.intersectBox(b1, hit) && hit.distanceTo(p) < l; }
  // once a picture, before it is drawn
  step(focus) {
    const qn = this.R.qn, p = this.R.cam.position, edge = { high: 60, mid: 34, low: 24, least: 18 }[qn] || 42, full = { high: 11, mid: 9 }[qn] || 12, far = { high: 48, mid: 32, low: 24, least: 18 }[qn] || 38;
    const O = this.hides; O?.see(p); let turn = 0; const cut = this.eye.distanceToSquared(p) > 16; this.eye.copy(p);   // after a cut everything is looked at anew at once, or walls are missing for a few pictures
    for (const m of this.chunks) {
      if (O) { const u = m.userData, b = u.box; u.own_ ??= m.L[0]; if (cut) u.off = b.distanceToPoint(p); if ((turn++ + O.n) % (u.hid ? 2 : 5) === 0 || cut || O.off) u.hid = u.off > 6 && !u.back && !(this.loose && u.own) && O.box(b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z); }
      const u = m.userData, k = u.kinds, e = u.off = u.box.distanceToPoint(p), n = e < 1.3 + .8 * U.uGive.value || e < (U.uFoe.value.w > .01 ? 11 : 9) && this.between(u.box, p); if (O && !u.lod) m.geometry = m.L[0] = u.hid ? NONE : u.own_; if (!k) continue;
      if (u.lod) { const w = u.away || 0, f = u.back || e > edge * (w > 1 ? .92 : 1) ? 2 : e > full * (w > 0 ? .85 : 1) ? 1 : 0; if (f !== u.away) { u.away = f; m.geometry = m.L[0] = u.lod[f]; } m.L[1] = u.lod[u.back || e > 9 ? 2 : 1]; if (O) m.geometry = m.L[0] = u.hid ? NONE : u.lod[f]; }
      if (n !== !!u.close) { u.close = n; k.forEach((q, i) => { m.material[i] = (n ? this.fade : this.by)[q]; }); }
    }
    this.far?.step(); U.uFine.value = qn === 'high' || qn === 'mid' ? 1 : 0; for (const m of this.small) m.visible = m.userData.box.distanceToPoint(p) < far && !m.userData.hid; this.scatter?.step(this.R.cam, focus, O);
  }
  // the mirror of the surroundings is a small picture: far shapes for everything, no small things, and beyond 40 m only what is big
  rough(on) { for (const m of this.chunks) { const u = m.userData; if (u.bulk) { if (on) { u.shown = m.geometry; m.geometry = u.bulk; } else m.geometry = u.shown; } } if (on) { this.lit = this.chunks.filter(m => { const u = m.userData; return m.visible && (u.small || u.off > 40 && !u.back && !u.tower && !u.big); }); for (const m of this.lit) m.visible = false; } else for (const m of this.lit) m.visible = true; }
  dispose() { for (const m of this.chunks) { this.R.scene.remove(m); this.R.dropCaster(m); m.geometry.dispose(); m.userData.own_?.dispose(); /* hidden just now: it shows an empty one */ m.userData.lod?.forEach(g => g.dispose()); m.userData.bulk?.dispose(); } this.far?.dispose(); this.scatter?.dispose(); this.mats.forEach(m => m.dispose()); this.probe.dispose(); /* its numbers are gone already: a picture drawn before the next place is there must not ask for them again */ if (U.uProbe.value === this.probe) U.uProbe.value = dim ??= (() => { const t = new THREE.Data3DTexture(new Uint8Array(4).fill(90), 1, 1, 1); t.needsUpdate = true; return t; })(); }
}
export { makeSea, seaY, HULLS } from './sea.js';
