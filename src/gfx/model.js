// Sculpted models (bake/modelkit.py) and their bones.
import { gone } from '../load.js'; import { adopt } from './squeeze.js'; import * as THREE from 'three';
import { U, DEPTH_SKIN_V, DEPTH_F } from './shaders.js'; import { SKIN_V, SKIN_F } from './charshade.js'; import { dye } from './dye.js';
import { mat } from './render.js'; import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'; import { MeshoptSimplifier as MS } from 'meshoptimizer/simplifier';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4;
export const models = {}, unpack = MeshoptDecoder.ready;      // wait for unpack before readModels: the bodies in people.bin are packed
// ---- pictures. A model may carry uv and tex: { C, N, M } (webp inside the same file) or the name of a model whose pictures it shares. Phones take them at half size
// The card holds all of them small, and in full only those of whom he has in front of him: who has just been made or stands in the picture gets his at once, who has not been seen for a while gives them back
const PIX = {}, one1 = (...c) => { const t = new THREE.DataTexture(new Uint8Array(c), 1, 1); t.needsUpdate = true; return t; }; let grey;
function pix(R, name) {
  const M = models[name]; if (typeof M.tex === 'string') return pix(R, M.tex); if (PIX[name]?.from === M) return PIX[name]; grey ??= [one1(128, 128, 128, 255), one1(128, 128, 150, 255), one1(0, 255, 0, 255), one1(255, 150, 0, 255), one1(150, 150, 150, 255)];
  const old = PIX[name], P = PIX[name] = { from: M, name, t: 0, big: null, uC: { value: grey[0] }, uN: { value: grey[1] }, uM: { value: grey[M.rest ? 3 : 2] }, uZ: { value: grey[4] } }; P.uC.pix = P; if (old) drop(old);
  P.ready = send(R, P, M.bones.length ? 256 : 128).then(L => { P.small = L; if (!P.big) put(P, L); }); return P;
}
const KS = ['C', 'N', 'M'], US = ['uC', 'uN', 'uM', 'uZ'], put = (P, L) => US.forEach((k, i) => { if (L[i]) P[k].value = L[i]; }), drop = P => { P.gone = true; US.forEach((k, i) => { P[k].value = grey[k === 'uZ' ? 4 : i]; }); for (const t of [...P.small || [], ...P.big || []]) t.dispose(); P.small = P.big = null; };
// the three pictures of a model on the card, at most max points wide
// slow: in the middle of play, so one picture at a time goes to the card, one in each frame.
// Where the card can (R.squeeze) they are packed there: colour, relief (x and y; the third number in a picture of its own, uZ), and what it is made of
const HOW = { C: [['colour']], N: [['two', [0, 1]], ['one', [2]]], M: [['three']] }, turn = () => new Promise(r => line.push(r));
const line = []; async function squeeze(R, im, k, slow, own) {
  const gl = R.r.getContext(), Z = R.squeeze, W = im.width, H = im.height, lv = Math.floor(Math.log2(Math.max(W, H))) + 1, jobs = HOW[k], raw = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, raw); gl.texStorage2D(gl.TEXTURE_2D, lv, k === 'C' ? gl.SRGB8_ALPHA8 : gl.RGBA8, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, im); im.close?.(); gl.generateMipmap(gl.TEXTURE_2D); const job = Z.cook(raw, W, H, lv, jobs); gl.deleteTexture(raw); R.r.resetState();
  if (slow) { await turn(); await turn(); } const ids = jobs.map(([how]) => Z.room(how, W, H, lv, 0, R.q.aniso, own.wrap === THREE.RepeatWrapping ? gl.REPEAT : gl.CLAMP_TO_EDGE)); Z.serve(job, ids); R.r.resetState(); return ids.map(id => { const t = new THREE.Texture(); t.wrapS = t.wrapT = own.wrap; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = false; return adopt(R, t, id); });
}
function send(R, P, max = 1e4, slow = false) {
  const M = P.from, half = R.qn === 'low' || R.qn === 'least';
  return Promise.all(KS.map(async k => { const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; let im = await createImageBitmap(M.pics[k], o); let w = Math.min(half && im.width > (k === 'M' ? 512 : 256) ? im.width >> 1 : im.width, max), h = Math.max(1, Math.round(im.height * w / im.width)); if (R.squeeze) { w = Math.max(4, w & ~3); h = Math.max(4, h & ~3); } if (w !== im.width || h !== im.height) { const s = await createImageBitmap(im, { ...o, resizeWidth: w, resizeHeight: h, resizeQuality: 'medium' }); im.close(); im = s; }
    if (slow) await turn(); if (R.squeeze && !slow) await R.squeeze.gate(im.width * im.height); if (R.squeeze) return squeeze(R, im, k, slow, { wrap: M.rest ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping }); const t = new THREE.Texture(im); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = R.q.aniso; t.wrapS = t.wrapT = M.rest ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; if (k === 'C') t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; R.r.initTexture(t); im.close?.(); return [t]; })).then(L => [L[0][0], L[1][0], L[2][0], ...L[1].slice(1)]);
}
const full = (R, P) => P.coming ??= send(R, P, 1e4, true).then(L => { P.coming = null; if (P.gone) { L.forEach(t => t.dispose()); return; } P.big = L; put(P, L); }, e => { P.coming = null; console.warn(P.name, e); });
// so far away (metres for something 1.4 m tall, at the usual width of the lens) the small pictures show just as much
const SMALL = 18, lens = R => Math.tan(R.cam.fov * Math.PI / 360) / .577;
// R.sort says who is in the scene (P.t: the second he was there last). all: wait until everybody has his pictures
// is somebody close by whose full pictures are still on their way
export const due = () => { const now = performance.now() / 1000; return Object.values(PIX).some(P => now - P.t < 1 && !P.big); };
// dark: nothing is to be seen just now, so they needn't go to the card one by one
let round = 0; export const REST = 40; export function refresh(R, all, dark) {
  if (all) R.flood = setInterval(() => line.splice(0).forEach(f => f()), 10); else if (dark) line.splice(0).forEach(f => f()); else line.shift()?.();
  if (!all && ++round % 4) return; const now = performance.now() / 1000, L = []; for (const P of Object.values(PIX)) if (now - P.t < 1 && !P.big) L.push(full(R, P)); else if (P.big && P.small && now - P.t > REST) { put(P, P.small); P.big.forEach(t => t.dispose()); P.big = null; }
  if (all) return Promise.all(L).finally(() => clearInterval(R.flood));
}
// waits until the pictures of these models (all of them without names) are on the card
export const pictures = (R, names = Object.keys(models)) => Promise.all(names.filter(n => models[n]?.tex).map(n => pix(R, n).ready));
export const look = (R, M, u) => { if (!M.tex) return { uniforms: u }; const P = pix(R, M.name), { uC, uN, uM, uZ } = P; P.t = performance.now() / 1000; return { uniforms: Object.assign(u, { uC, uN, uM, uZ }), defines: { TEX: M.rest ? 2 : 1, ...R.squeeze && { NZ: 1 } } }; };
// the handles were made for a hand twice as big as his: drawn in his hand they were as thick as his fist and reached down to his knees. Below the housing (y .034) the handle becomes thinner and shorter, the trigger and its guard come back with it; what lies further out stays where it is
export const HANDLE = { x: .56, y: .72, z: .50 };
function slim(p, hose) {
  const { x: kx, y: ky, z: kz } = HANDLE, st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, sq = (d, k, r, R) => { const a = Math.abs(d), s = Math.sign(d); return a < r ? d * k : a < R ? s * (r * k + (a - r) * (R - r * k) / (R - r)) : d; };
  for (let i = 0; i < p.length; i += 3) { let x = p[i]; const y = p[i + 1], z = p[i + 2]; if (hose && z < -.03 && y < .055) x = p[i] = x - .05 * st(-.03, -.075, z) * (1 - st(.02, .055, y)); if (y > .034 || Math.abs(x) > .07 || z > .12 || z < -.10) continue; const w = st(.034, .012, y) * (1 - st(.045, .07, Math.abs(x))), u = (1 - st(.045, .07, Math.abs(x))) * (1 - st(.08, .12, z)) * (1 - st(-.07, -.10, z)), c = y * .21 - .004, Y = y - (y - .034) * (1 - ky) * u, C = Y * .21 - .004; p[i] = x + (sq(x, kx, .028, .07) - x) * w; p[i + 1] = Y; p[i + 2] = z + (C + sq(z - c, kz, .036, .10) - z) * w; }
}
// what a place brought with it: a later place that needs it brings it again
export const brought = () => Object.entries(models).filter(([, M]) => M.own); export function sendHome(R, L) { for (const [n, M] of L) { const P = PIX[n]; if (P?.from === M) { drop(P); delete PIX[n]; } if (models[n] === M) delete models[n]; setTimeout(() => { M.L.forEach(g => g.dispose()); M.cut?.forEach(g => g.dispose()); M.plain?.G.dispose(); M.none?.dispose(); }, 5000); } }
export function readModels(buf, own = false) {
  const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n;
  for (const [k, m] of Object.entries(J)) {
    const a = (T, [at, len, bytes, st]) => { if (!bytes) return new T(buf.slice(o + at, o + at + len * T.BYTES_PER_ELEMENT)); const r = new T(len); MeshoptDecoder[T === Uint16Array && st === 2 ? 'decodeIndexBuffer' : 'decodeVertexBuffer'](new Uint8Array(r.buffer), r.byteLength / st, st, new Uint8Array(buf, o + at, bytes)); return r; }, G = new THREE.BufferGeometry(), P = a(Uint16Array, m.p), p = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) for (let c = 0; c < 3; c++) p[i * 3 + c] = m.lo[c] + P[i * 4 + c] / 65535 * m.e;
    if (/^w5?_/.test(k)) slim(p, k === 'w_tacker'); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a(Int8Array, m.nn), 4), 3, 0, true));
    if (m.c) G.setAttribute('col', new THREE.BufferAttribute(a(Uint8Array, m.c), 4, true)); G.setAttribute('mr', new THREE.BufferAttribute(m.m ? a(Uint8Array, m.m) : new Uint8Array(m.n * 4).map((_, i) => i % 4 === 2 ? 255 : 0), 4, true)); if (m.bi) { G.setAttribute('bi', new THREE.BufferAttribute(a(Uint8Array, m.bi), 4, false)); G.setAttribute('bw', new THREE.BufferAttribute(a(Uint8Array, m.bw), 4, true)); }
    /* the walking toaster's floor: dark steel with a crumb tray, not the bare red of its rim */ if (k === 'toaster' && G.attributes.col) { const C = G.attributes.col.array, N = G.attributes.normal, Q = G.attributes.mr.array; for (let i = 0; i < m.n; i++) if (N.getY(i) < -.6 && p[i * 3 + 1] > .28 && p[i * 3 + 1] < .36) { const t = Math.abs(p[i * 3]) < .10 && Math.abs(p[i * 3 + 2]) < .16; C.set(t ? [92, 96, 102, 90] : [40, 41, 46, 150], i * 4); Q[i * 4] = t ? 220 : 0; } }
    if (m.uv) G.setAttribute('uv', new THREE.BufferAttribute(a(Uint16Array, m.uv), 2, true)); if (m.rest) G.setAttribute('side', new THREE.InterleavedBufferAttribute(G.attributes.normal.data, 1, 3, true)); if (m.tex && typeof m.tex !== 'string') m.pics = Object.fromEntries(Object.entries(m.tex).map(([k, [at, len]]) => [k, new Blob([new Uint8Array(buf, o + at, len)])])); G.setIndex(new THREE.BufferAttribute(a(Uint16Array, m.i), 1)); const L = [G]; for (const q of m.lod || []) { const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(new THREE.BufferAttribute(a(Uint16Array, q), 1)); L.push(g); }
    G.computeBoundingSphere(); G.computeBoundingBox(); models[k] = { ...m, name: k, own, G, L, bones: m.bones.map(([n, p, x, y, z]) => ({ n, p, r: new V3(x, y, z) })) };
  }
  gone(buf); return models;
}
const own = () => ({ uTint: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlash: { value: 0 }, uFade: { value: 1 }, uSplat: { value: new THREE.Vector4(0, 0, 0, 0) }, uGlowCol: { value: new V3(1, 1, 1) }, uGilt: { value: 0 } });
// the same body in stiff pieces, for when it flies apart: every corner follows one bone only, and what spans two of them is left out, or it would stretch from piece to piece
const STICK = /^(fing|thumb|indx|midd|ring|twist|clav|neck|jaw|lid|eye|brow|low|lip|cheek|tongue|toe)/;
export function pieces(M) {
  if (M.cut) return M.cut; const { bi, bw } = M.G.attributes, n = bi.count, up = M.bones.map((b, i) => { while (STICK.test(M.bones[i].n) && M.bones[i].p >= 0) i = M.bones[i].p; return i; }), I = new Uint8Array(n * 4), W = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { let k = 0; for (let j = 1; j < 4; j++) if (bw.array[i * 4 + j] > bw.array[i * 4 + k]) k = j; I[i * 4] = up[bi.array[i * 4 + k]]; W[i * 4] = 255; }
  const A = new THREE.BufferAttribute(I, 4, false), B = new THREE.BufferAttribute(W, 4, true); return M.cut = M.L.map(G => { const g = new THREE.BufferGeometry(), q = G.index.array, o = []; for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setAttribute('bi', A); g.setAttribute('bw', B); for (let i = 0; i < q.length; i += 3) { const a = I[q[i] * 4]; if (a === I[q[i + 1] * 4] && a === I[q[i + 2] * 4]) o.push(q[i], q[i + 1], q[i + 2]); } g.setIndex(new THREE.BufferAttribute(new Uint16Array(o), 1)); g.boundingSphere = G.boundingSphere; return g; });
}
// who is so big, or comes so close to the camera, that he turns see-through where he stands before Hob or right at the lens, and how near that begins (GIVE in charshade.js)
export const GIVES = { packer: 1.2, foreman: 1.5, stacker: 1.5, plough: 1.5, auction: 1.5 };
// one body with bones. Poses are set as turns relative to the bone above; flush() works out the rest
const none = M => M.none ??= (() => { const G = new THREE.BufferGeometry(), L = M.L.at(-1); for (const k in L.attributes) G.setAttribute(k, L.attributes[k]); G.setIndex(L.index); G.setDrawRange(0, 0); return G; })();
export class Body {
  constructor(R, name, way) {
    const M = this.M = models[name], n = M.bones.length; this.R = R; this.u = { ...own(), uBones: { value: Array.from({ length: n * 3 }, () => new THREE.Vector4()) } };
    this.way = way || GIVES[name] || ''; this.mat = mat(SKIN_V(n), SKIN_F, dye(name, look(R, M, this.u))); if (this.way) { this.mat.defines = { ...this.mat.defines, GIVE: this.way }; this.mat.uniforms.uWaits = { value: 0 }; /* here, or three never sends it */ } this.dmat = mat(DEPTH_SKIN_V(n), DEPTH_F, { uniforms: this.u, side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(M.G, this.mat); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; R.scene.add(this.mesh); R.addCaster(this.mesh, this.dmat);
    this.B = M.bones.map((b, i) => ({ n: b.n, p: b.p, r: b.r, l: b.p < 0 ? b.r.clone() : b.r.clone().sub(M.bones[b.p].r), q: new Q4(), o: new V3(), s: new V3(1, 1, 1), w: new M4(), loose: null })); this.b = Object.fromEntries(this.B.map(b => [b.n, b])); this.root = new M4(); this.flush(); this.mesh.near = () => this.far(true) * lens(R) < SMALL; this.mesh.within = F => this.seen(F);
    if (M.L.length > 1) { this.mesh.updateMatrixWorld = () => { const i = this.far(), L = this.L ?? M.L; this.mesh.L = [this.seen() ? L[i] : none(M), L[this.fine?.() ? i : Math.max(i, 1)]]; }; this.mesh.updateMatrixWorld(); }   // called once a frame when the camera stands where it will be for the picture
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
  far(raw) { const e = this.root.elements, c = U.uCam.value, k = Math.hypot(e[4], e[5], e[6]), z = 1.4 / (this.M.e * (k > .001 ? k : 1)), d = Math.hypot(e[12] - c.x, e[13] - c.y, e[14] - c.z) * (z < 1 ? z ** .6 : z), small = this.R.qn === 'low' || this.R.qn === 'least'; if (raw) return d; return Math.min(d < (small ? 1.6 : 3.4) ? 0 : d < (small ? 7 : 16) ? 1 : d < (small ? 14 : 34) ? 2 : 3, this.M.L.length - 1); }
  // is any of him in the picture? In pieces he always counts as seen
  seen(F = this.R.fr) { if (this.L || this.R.whole || !F) return true; const e = this.root.elements, s = Math.hypot(e[4], e[5], e[6]), b = Body.ball ??= new THREE.Sphere(); if (s < .001) return true; { const d = Math.hypot(e[12] - U.uCam.value.x, e[13] - U.uCam.value.y, e[14] - U.uCam.value.z), z = this.R.sight; if (d > this.M.e * s * (this.R.deep ? 100 : 450) || z && d > z) return false; /* a point and a half, or lost in the storm */ } b.center.set(e[12] + e[4] * this.M.e * .5, e[13] + e[5] * this.M.e * .5, e[14] + e[6] * this.M.e * .5); b.radius = this.M.e * s * 1.6 + (this.wide || .6); return F.intersectsSphere(b); }
  at(n, out = new V3(), off) { const b = this.b[n]; if (off) return out.copy(off).applyMatrix4(b.w); return out.setFromMatrixPosition(b.w); }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.mat.dispose(); this.dmat.dispose(); }
}
// a stiff thing: a weapon in a hand, a machine
export class Prop {
  constructor(R, name, shadow = true) { /* a gun without a picture must not stop a scene (an old guns.bin): then it looks like the first one */ const M = this.M = models[name] || (console.warn('no model', name), models[/^w5_/.test(name) ? 'w5_tacker' : 'w_tacker']); this.R = R; this.u = own(); this.mat = mat(SKIN_V(0), SKIN_F, dye(name, look(R, M, this.u))); this.mesh = new THREE.Mesh(M.G, this.mat); this.mesh.near = () => { const e = this.mesh.matrixWorld.elements, c = R.cam.position, r = (M.G.boundingSphere || (M.G.computeBoundingSphere(), M.G.boundingSphere)).radius * Math.hypot(e[0], e[1], e[2]); return Math.hypot(e[12] - c.x, e[13] - c.y, e[14] - c.z) * lens(R) < SMALL * Math.max(.7, r / .7); }; R.scene.add(this.mesh); if (shadow) { this.dmat = mat(DEPTH_SKIN_V(0), DEPTH_F, { side: THREE.DoubleSide }); R.addCaster(this.mesh, this.dmat); } }
  get on() { return this.mesh.visible; } set on(v) { this.mesh.visible = !!v; }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.mat.dispose(); this.dmat?.dispose(); }
}
const INSTL = o => ({ ...o, defines: { ...o.defines, INST: 1 } });
// the same thing with far fewer triangles, less than half a hundredth of its size off: what has pictures brings its own. off: that far from it nobody can tell them apart
function plainer(M, part) {
  if (M.plain !== undefined) return M.plain; const G = M.G, r = (G.boundingSphere || (G.computeBoundingSphere(), G.boundingSphere)).radius, I = new Uint32Array(G.index.array); if (M.tex) return M.plain = M.L[1] ? { G: M.L[1], off: r * 15 } : null; if (I.length < 180) return M.plain = null;
  const Q = G.attributes, n = Q.position.count, P = new Float32Array(n * 3), A = new Float32Array(n * 9); for (let i = 0; i < n; i++) { P[i * 3] = Q.position.getX(i); P[i * 3 + 1] = Q.position.getY(i); P[i * 3 + 2] = Q.position.getZ(i); [Q.normal, Q.col, Q.mr].forEach((a, k) => { if (!a) return; A[i * 9 + k * 3] = a.getX(i); A[i * 9 + k * 3 + 1] = a.getY(i); A[i * 9 + k * 3 + 2] = a.getZ(i); }); }
  const [X, e] = MS.simplifyWithAttributes(I, P, 3, A, 9, [.02, .02, .02, .3, .3, .3, .1, .1, .1].map(w => w * r), null, 60, part * r, ['ErrorAbsolute', 'Permissive']); if (X.length > I.length * .7) return M.plain = null;
  const g = new THREE.BufferGeometry(); for (const k in Q) g.setAttribute(k, Q[k]); g.setIndex(new THREE.BufferAttribute(new G.index.array.constructor(X), 1)); g.boundingSphere = G.boundingSphere; return M.plain = { G: g, off: Math.max(r * 15, e * 2400) };
}
// many of the same: crates, washers, pieces that fly off. Those further away are drawn with the plainer shape
export class Many {
  constructor(R, name, max, shadow = true, part = .004) {
    this.R = R; this.max = max; const M = this.M = models[name], F = this.far = plainer(M, part); this.u = own(); this.mat = mat(SKIN_V(0), SKIN_F, INSTL(look(R, M, this.u))); if (shadow) this.dmat = mat(DEPTH_SKIN_V(0), DEPTH_F, { side: THREE.DoubleSide, defines: { INST: 1 } }); this.D = new Float32Array(max * 16); this.n = 0; this.dirty = true;
    this.L = [M.G, ...F ? [F.G] : []].map(g => { const G = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'col', 'mr', 'uv', 'side']) if (g.attributes[k]) G.setAttribute(k, g.attributes[k]); G.setIndex(g.index); const A = ['iA', 'iB', 'iC', 'iX'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(k, a); return a; }); G.instanceCount = 0; const m = new THREE.Mesh(G, this.mat); m.name = name; m.frustumCulled = false; R.scene.add(m); const l = { G, A, m, n: 0 }; if (shadow) { R.addCaster(m, this.dmat); m.within = F => this.any(l, F); } return l; });
    this.mesh = this.L[0].m; this.G = this.L[0].G; this.at = new V3(1e9, 0, 0); this.mesh.updateMatrixWorld = () => this.part();       // called once a frame when the camera stands where it will be for the picture
  }
  begin() { this.n = 0; }
  add(m, r = 1, g = 1, b = 1, a = 1) { if (this.n >= this.max) return; const i = this.n++ * 16, e = m.elements, D = this.D; for (let k = 0; k < 3; k++) { D[i + k * 4] = e[k]; D[i + k * 4 + 1] = e[4 + k]; D[i + k * 4 + 2] = e[8 + k]; D[i + k * 4 + 3] = e[12 + k]; } D[i + 12] = r; D[i + 13] = g; D[i + 14] = b; D[i + 15] = a; }
  end() { this.mesh.visible = this.n > 0; this.dirty = true; }
  // who is near and who is far. What stands still is sorted anew only when the camera has gone half a metre
  part() {
    const D = this.D, [N, F] = this.L; if (F) F.m.visible = this.mesh.visible && F.n > 0; if (!this.mesh.visible && !this.dirty) return; const c = this.R.cam.position, k = lens(this.R); if (!this.dirty && (!F || this.k === k && this.at.distanceToSquared(c) < .25)) return; this.dirty = false; this.at.copy(c); this.k = k; for (const l of this.L) l.n = 0;
    for (let i = 0; i < this.n; i++) { const o = i * 16; let l = N; if (F) { const x = D[o + 3] - c.x, y = D[o + 7] - c.y, z = D[o + 11] - c.z, s = this.far.off / k; if (x * x + y * y + z * z > s * s * Math.max(D[o] * D[o] + D[o + 4] * D[o + 4] + D[o + 8] * D[o + 8], D[o + 1] * D[o + 1] + D[o + 5] * D[o + 5] + D[o + 9] * D[o + 9], D[o + 2] * D[o + 2] + D[o + 6] * D[o + 6] + D[o + 10] * D[o + 10])) l = F; } const j = l.n++ * 4; for (let q = 0; q < 4; q++) { const a = l.A[q].array; a[j] = D[o + q * 4]; a[j + 1] = D[o + q * 4 + 1]; a[j + 2] = D[o + q * 4 + 2]; a[j + 3] = D[o + q * 4 + 3]; } }
    for (const l of this.L) { l.G.instanceCount = l.n; if (l.n) for (const a of l.A) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * 4); a.needsUpdate = true; } } if (F) F.m.visible = this.mesh.visible && F.n > 0;
  }
  // does one of them reach in there?
  any(l, F) {
    const b = Body.ball ??= new THREE.Sphere(), s = this.M.G.boundingSphere || (this.M.G.computeBoundingSphere(), this.M.G.boundingSphere), r = s.radius + s.center.length(), [A, B, C] = l.A.map(a => a.array);
    for (let i = 0; i < l.n * 4; i += 4) { b.center.set(A[i + 3], B[i + 3], C[i + 3]); b.radius = r * Math.sqrt(Math.max(A[i] ** 2 + B[i] ** 2 + C[i] ** 2, A[i + 1] ** 2 + B[i + 1] ** 2 + C[i + 1] ** 2, A[i + 2] ** 2 + B[i + 2] ** 2 + C[i + 2] ** 2)) + .1; const d = b.center.distanceTo(this.R.cam.position), z = this.R.sight; if (d > b.radius * (this.R.deep ? 200 : 900) || z && d > z) continue; if (F.intersectsSphere(b)) return true; } return false;
  }
  dispose() { for (const l of this.L) { this.R.scene.remove(l.m); this.R.dropCaster(l.m); l.G.dispose(); } this.mat.dispose(); this.dmat?.dispose(); }
}
export { V3, Q4, M4, U };
