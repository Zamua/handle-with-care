// Sculpted models (bake/modelkit.py) and their bones.
import * as THREE from 'three';
import { U, DEPTH_SKIN_V, DEPTH_F } from './shaders.js'; import { SKIN_V, SKIN_F } from './charshade.js';
import { mat } from './render.js'; import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4;
export const models = {}, unpack = MeshoptDecoder.ready;      // wait for unpack before readModels: the bodies in people.bin are packed
// ---- pictures. A model may carry uv and tex: { C, N, M } (webp inside the same file) or the name of a model whose pictures it shares. Phones take them at half size
const PIX = {}, one1 = (...c) => { const t = new THREE.DataTexture(new Uint8Array(c), 1, 1); t.needsUpdate = true; return t; }; let grey;
function pix(R, name) {
  const M = models[name]; if (typeof M.tex === 'string') return pix(R, M.tex); if (PIX[name]?.from === M) return PIX[name]; grey ??= [one1(128, 128, 128, 255), one1(128, 128, 150, 255), one1(0, 255, 0, 255), one1(255, 150, 0, 255)];
  const old = PIX[name], P = PIX[name] = { from: M, uC: { value: grey[0] }, uN: { value: grey[1] }, uM: { value: grey[M.rest ? 3 : 2] } }; if (old) for (const k of ['uC', 'uN', 'uM']) if (!grey.includes(old[k].value)) old[k].value.dispose(); const half = R.qn === 'low' || R.qn === 'least';
  P.ready = Promise.all(['C', 'N', 'M'].map(async k => { const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; let im = await createImageBitmap(M.pics[k], o); if (half && im.width > (k === 'M' ? 512 : 256)) { const s = await createImageBitmap(im, { ...o, resizeWidth: im.width >> 1, resizeHeight: im.height >> 1, resizeQuality: 'medium' }); im.close(); im = s; }
    const t = new THREE.Texture(im); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = R.q.aniso; t.wrapS = t.wrapT = M.rest ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; if (k === 'C') t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; R.r.initTexture(t); im.close?.(); P['u' + k].value = t; })); return P;
}
// waits until the pictures of these models (all of them without names) are on the card
export const pictures = (R, names = Object.keys(models)) => Promise.all(names.filter(n => models[n]?.tex).map(n => pix(R, n).ready));
export const look = (R, M, u) => { if (!M.tex) return { uniforms: u }; const { uC, uN, uM } = pix(R, M.name); return { uniforms: Object.assign(u, { uC, uN, uM }), defines: { TEX: M.rest ? 2 : 1 } }; };
export function readModels(buf) {
  const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n;
  for (const [k, m] of Object.entries(J)) {
    const a = (T, [at, len, bytes, st]) => { if (!bytes) return new T(buf, o + at, len); const r = new T(len); MeshoptDecoder[T === Uint16Array && st === 2 ? 'decodeIndexBuffer' : 'decodeVertexBuffer'](new Uint8Array(r.buffer), r.byteLength / st, st, new Uint8Array(buf, o + at, bytes)); return r; }, G = new THREE.BufferGeometry(), P = a(Uint16Array, m.p), p = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) for (let c = 0; c < 3; c++) p[i * 3 + c] = m.lo[c] + P[i * 4 + c] / 65535 * m.e;
    G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a(Int8Array, m.nn), 4), 3, 0, true));
    if (m.c) G.setAttribute('col', new THREE.BufferAttribute(a(Uint8Array, m.c), 4, true)); G.setAttribute('mr', new THREE.BufferAttribute(m.m ? a(Uint8Array, m.m) : new Uint8Array(m.n * 4).map((_, i) => i % 4 === 2 ? 255 : 0), 4, true)); if (m.bi) { G.setAttribute('bi', new THREE.BufferAttribute(a(Uint8Array, m.bi), 4, false)); G.setAttribute('bw', new THREE.BufferAttribute(a(Uint8Array, m.bw), 4, true)); }
    if (m.uv) G.setAttribute('uv', new THREE.BufferAttribute(a(Uint16Array, m.uv), 2, true)); if (m.rest) G.setAttribute('side', new THREE.InterleavedBufferAttribute(G.attributes.normal.data, 1, 3, true)); if (m.tex && typeof m.tex !== 'string') m.pics = Object.fromEntries(Object.entries(m.tex).map(([k, [at, len]]) => [k, new Blob([new Uint8Array(buf, o + at, len)])])); G.setIndex(new THREE.BufferAttribute(a(Uint16Array, m.i), 1)); const L = [G]; for (const q of m.lod || []) { const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(new THREE.BufferAttribute(a(Uint16Array, q), 1)); L.push(g); }
    G.computeBoundingSphere(); G.computeBoundingBox(); models[k] = { ...m, name: k, G, L, bones: m.bones.map(([n, p, x, y, z]) => ({ n, p, r: new V3(x, y, z) })) };
  }
  return models;
}
const own = () => ({ uTint: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlash: { value: 0 }, uFade: { value: 1 }, uSplat: { value: new THREE.Vector4(0, 0, 0, 0) }, uGlowCol: { value: new V3(1, 1, 1) }, uGilt: { value: 0 } });
// the same body in stiff pieces, for when it flies apart: every corner follows one bone only, and what spans two of them is left out, or it would stretch from piece to piece
const STICK = /^(fing|thumb|indx|midd|ring|twist|clav|neck|jaw|lid|eye|brow|low|lip|cheek|tongue|toe)/;
export function pieces(M) {
  if (M.cut) return M.cut; const { bi, bw } = M.G.attributes, n = bi.count, up = M.bones.map((b, i) => { while (STICK.test(M.bones[i].n) && M.bones[i].p >= 0) i = M.bones[i].p; return i; }), I = new Uint8Array(n * 4), W = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { let k = 0; for (let j = 1; j < 4; j++) if (bw.array[i * 4 + j] > bw.array[i * 4 + k]) k = j; I[i * 4] = up[bi.array[i * 4 + k]]; W[i * 4] = 255; }
  const A = new THREE.BufferAttribute(I, 4, false), B = new THREE.BufferAttribute(W, 4, true); return M.cut = M.L.map(G => { const g = new THREE.BufferGeometry(), q = G.index.array, o = []; for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setAttribute('bi', A); g.setAttribute('bw', B); for (let i = 0; i < q.length; i += 3) { const a = I[q[i] * 4]; if (a === I[q[i + 1] * 4] && a === I[q[i + 2] * 4]) o.push(q[i], q[i + 1], q[i + 2]); } g.setIndex(new THREE.BufferAttribute(new Uint16Array(o), 1)); g.boundingSphere = G.boundingSphere; return g; });
}
// one body with bones. Poses are set as turns relative to the bone above; flush() works out the rest
const none = M => M.none ??= (() => { const G = new THREE.BufferGeometry(), L = M.L.at(-1); for (const k in L.attributes) G.setAttribute(k, L.attributes[k]); G.setIndex(L.index); G.setDrawRange(0, 0); return G; })();
export class Body {
  constructor(R, name) {
    const M = this.M = models[name], n = M.bones.length; this.R = R; this.u = { ...own(), uBones: { value: Array.from({ length: n * 3 }, () => new THREE.Vector4()) } };
    this.mat = mat(SKIN_V(n), SKIN_F, look(R, M, this.u)); this.dmat = mat(DEPTH_SKIN_V(n), DEPTH_F, { uniforms: this.u, side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(M.G, this.mat); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; R.scene.add(this.mesh); R.addCaster(this.mesh, this.dmat);
    this.B = M.bones.map((b, i) => ({ n: b.n, p: b.p, r: b.r, l: b.p < 0 ? b.r.clone() : b.r.clone().sub(M.bones[b.p].r), q: new Q4(), o: new V3(), s: new V3(1, 1, 1), w: new M4(), loose: null })); this.b = Object.fromEntries(this.B.map(b => [b.n, b])); this.root = new M4(); this.flush();
    if (M.L.length > 1) { this.mesh.updateMatrixWorld = () => { const i = this.far(), L = this.L ?? M.L; this.mesh.L = [this.seen() ? L[i] : none(M), L[Math.max(i, 1)]]; }; this.mesh.updateMatrixWorld(); }   // called once a frame when the camera stands where it will be for the picture
  }
  // from here on it is in pieces
  split() { this.L = pieces(this.M); this.mesh.geometry = this.L[0]; if (this.mesh.L) this.mesh.updateMatrixWorld(); }
  get on() { return this.mesh.visible; } set on(v) { this.mesh.visible = !!v; }
  flush() { // root: where the whole body is. Every bone's w is its place in the world
    const m = Body.m ??= new M4(), t = Body.t ??= new V3(), U = this.u.uBones.value; this.B.forEach((b, i) => { t.copy(b.l).add(b.o); m.compose(t, b.q, b.s); if (b.loose) b.w.copy(b.loose); else b.w.multiplyMatrices(b.p < 0 ? this.root : this.B[b.p].w, m); const e = b.w.elements, r = b.r, x = e[12] - e[0] * r.x - e[4] * r.y - e[8] * r.z, y = e[13] - e[1] * r.x - e[5] * r.y - e[9] * r.z, z = e[14] - e[2] * r.x - e[6] * r.y - e[10] * r.z; U[i * 3].set(e[0], e[4], e[8], x); U[i * 3 + 1].set(e[1], e[5], e[9], y); U[i * 3 + 2].set(e[2], e[6], e[10], z); });
    this.mat.uniformsNeedUpdate = this.dmat.uniformsNeedUpdate = true;
  }
  // which mesh for this distance: metres count for a body of 1.4 m, bigger ones keep their detail for longer. Phones start with the second
  // a root made tiny hides the body around one loose part: that part is still full size
  far() { const e = this.root.elements, c = U.uCam.value, k = Math.hypot(e[4], e[5], e[6]), z = 1.4 / (this.M.e * (k > .001 ? k : 1)), d = Math.hypot(e[12] - c.x, e[13] - c.y, e[14] - c.z) * (z < 1 ? z ** .6 : z), small = this.R.qn === 'low' || this.R.qn === 'least'; return Math.min(d < (small ? 1.6 : 3.4) ? 0 : d < (small ? 7 : 16) ? 1 : d < (small ? 14 : 34) ? 2 : 3, this.M.L.length - 1); }
  // is any of him in the picture? In pieces he always counts as seen
  seen() { if (this.L || this.R.whole || !this.R.fr) return true; const e = this.root.elements, s = Math.hypot(e[4], e[5], e[6]), b = Body.ball ??= new THREE.Sphere(); if (s < .001) return true; b.center.set(e[12] + e[4] * this.M.e * .5, e[13] + e[5] * this.M.e * .5, e[14] + e[6] * this.M.e * .5); b.radius = this.M.e * s * 1.6 + (this.wide || .6); return this.R.fr.intersectsSphere(b); }
  at(n, out = new V3(), off) { const b = this.b[n]; if (off) return out.copy(off).applyMatrix4(b.w); return out.setFromMatrixPosition(b.w); }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.mat.dispose(); this.dmat.dispose(); }
}
// a stiff thing: a weapon in a hand, a machine
export class Prop {
  constructor(R, name, shadow = true) { const M = this.M = models[name]; this.R = R; this.u = own(); this.mat = mat(SKIN_V(0), SKIN_F, look(R, M, this.u)); this.mesh = new THREE.Mesh(M.G, this.mat); R.scene.add(this.mesh); if (shadow) { this.dmat = mat(DEPTH_SKIN_V(0), DEPTH_F, { side: THREE.DoubleSide }); R.addCaster(this.mesh, this.dmat); } }
  get on() { return this.mesh.visible; } set on(v) { this.mesh.visible = !!v; }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.mat.dispose(); this.dmat?.dispose(); }
}
const INSTL = o => ({ ...o, defines: { ...o.defines, INST: 1 } });
// many of the same: crates, washers, pieces that fly off
export class Many {
  constructor(R, name, max, shadow = true) {
    this.R = R; this.max = max; const M = models[name], G = this.G = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'col', 'mr', 'uv', 'side']) if (M.G.attributes[k]) G.setAttribute(k, M.G.attributes[k]); G.setIndex(M.G.index); this.A = ['iA', 'iB', 'iC', 'iX'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(k, a); return a; }); G.instanceCount = 0;
    this.u = own(); this.mat = mat(SKIN_V(0), SKIN_F, INSTL(look(R, M, this.u))); this.mesh = new THREE.Mesh(G, this.mat); this.mesh.frustumCulled = false; R.scene.add(this.mesh); if (shadow) R.addCaster(this.mesh, this.dmat = mat(DEPTH_SKIN_V(0), DEPTH_F, { side: THREE.DoubleSide, defines: { INST: 1 } })); this.n = 0; this.dirty = true;
  }
  begin() { this.n = 0; }
  add(m, r = 1, g = 1, b = 1, a = 1) { if (this.n >= this.max) return; const i = this.n++ * 4, e = m.elements, [A, B, C, X] = this.A.map(x => x.array); A[i] = e[0]; A[i + 1] = e[4]; A[i + 2] = e[8]; A[i + 3] = e[12]; B[i] = e[1]; B[i + 1] = e[5]; B[i + 2] = e[9]; B[i + 3] = e[13]; C[i] = e[2]; C[i + 1] = e[6]; C[i + 2] = e[10]; C[i + 3] = e[14]; X[i] = r; X[i + 1] = g; X[i + 2] = b; X[i + 3] = a; }
  end() { this.G.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const a of this.A) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; } }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.G.dispose(); this.mat.dispose(); this.dmat?.dispose(); }
}
export { V3, Q4, M4, U };
