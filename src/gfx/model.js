// Sculpted models (bake/modelkit.py) and their bones.
import * as THREE from 'three';
import { U, SKIN_V, SKIN_F, DEPTH_SKIN_V, DEPTH_F } from './shaders.js';
import { mat } from './render.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4;
export const models = {};
export function readModels(buf) {
  const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n;
  for (const [k, m] of Object.entries(J)) {
    const a = (T, [at, len]) => new T(buf, o + at, len), G = new THREE.BufferGeometry(), P = a(Uint16Array, m.p), p = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) for (let c = 0; c < 3; c++) p[i * 3 + c] = m.lo[c] + P[i * 4 + c] / 65535 * m.e;
    G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a(Int8Array, m.nn), 4), 3, 0, true));
    G.setAttribute('col', new THREE.BufferAttribute(a(Uint8Array, m.c), 4, true)); G.setAttribute('mr', new THREE.BufferAttribute(a(Uint8Array, m.m), 4, true)); G.setAttribute('bi', new THREE.BufferAttribute(a(Uint8Array, m.bi), 4, false)); G.setAttribute('bw', new THREE.BufferAttribute(a(Uint8Array, m.bw), 4, true)); G.setIndex(new THREE.BufferAttribute(a(Uint16Array, m.i), 1));
    G.computeBoundingSphere(); G.computeBoundingBox(); models[k] = { ...m, name: k, G, bones: m.bones.map(([n, p, x, y, z]) => ({ n, p, r: new V3(x, y, z) })) };
  }
  return models;
}
const own = () => ({ uTint: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlash: { value: 0 }, uFade: { value: 1 }, uSplat: { value: new THREE.Vector4(0, 0, 0, 0) }, uGlowCol: { value: new V3(1, 1, 1) } });
// one body with bones. Poses are set as turns relative to the bone above; flush() works out the rest
export class Body {
  constructor(R, name) {
    const M = this.M = models[name], n = M.bones.length; this.R = R; this.u = { ...own(), uBones: { value: Array.from({ length: n * 3 }, () => new THREE.Vector4()) } };
    this.mat = mat(SKIN_V(n), SKIN_F, { uniforms: this.u }); this.dmat = mat(DEPTH_SKIN_V(n), DEPTH_F, { uniforms: this.u, side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(M.G, this.mat); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; R.scene.add(this.mesh); R.addCaster(this.mesh, this.dmat);
    this.B = M.bones.map((b, i) => ({ n: b.n, p: b.p, r: b.r, l: b.p < 0 ? b.r.clone() : b.r.clone().sub(M.bones[b.p].r), q: new Q4(), o: new V3(), s: new V3(1, 1, 1), w: new M4(), loose: null })); this.b = Object.fromEntries(this.B.map(b => [b.n, b])); this.root = new M4(); this.flush();
  }
  get on() { return this.mesh.visible; } set on(v) { this.mesh.visible = !!v; }
  flush() { // root: where the whole body is. Every bone's w is its place in the world
    const m = Body.m ??= new M4(), t = Body.t ??= new V3(), U = this.u.uBones.value; this.B.forEach((b, i) => { t.copy(b.l).add(b.o); m.compose(t, b.q, b.s); if (b.loose) b.w.copy(b.loose); else b.w.multiplyMatrices(b.p < 0 ? this.root : this.B[b.p].w, m); const e = b.w.elements, r = b.r, x = e[12] - e[0] * r.x - e[4] * r.y - e[8] * r.z, y = e[13] - e[1] * r.x - e[5] * r.y - e[9] * r.z, z = e[14] - e[2] * r.x - e[6] * r.y - e[10] * r.z; U[i * 3].set(e[0], e[4], e[8], x); U[i * 3 + 1].set(e[1], e[5], e[9], y); U[i * 3 + 2].set(e[2], e[6], e[10], z); });
    this.mat.uniformsNeedUpdate = this.dmat.uniformsNeedUpdate = true;
  }
  at(n, out = new V3(), off) { const b = this.b[n]; if (off) return out.copy(off).applyMatrix4(b.w); return out.setFromMatrixPosition(b.w); }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.mat.dispose(); this.dmat.dispose(); }
}
// a stiff thing: a weapon in a hand, a machine
export class Prop {
  constructor(R, name, shadow = true) { const M = this.M = models[name]; this.R = R; this.u = own(); this.mat = mat(SKIN_V(0), SKIN_F, { uniforms: this.u }); this.mesh = new THREE.Mesh(M.G, this.mat); R.scene.add(this.mesh); if (shadow) { this.dmat = mat(DEPTH_SKIN_V(0), DEPTH_F, { side: THREE.DoubleSide }); R.addCaster(this.mesh, this.dmat); } }
  get on() { return this.mesh.visible; } set on(v) { this.mesh.visible = !!v; }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.mat.dispose(); this.dmat?.dispose(); }
}
// many of the same: crates, washers, pieces that fly off
export class Many {
  constructor(R, name, max, shadow = true) {
    this.R = R; this.max = max; const M = models[name], G = this.G = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'col', 'mr']) G.setAttribute(k, M.G.attributes[k]); G.setIndex(M.G.index); this.A = ['iA', 'iB', 'iC', 'iX'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(k, a); return a; }); G.instanceCount = 0;
    this.u = own(); this.mat = mat(SKIN_V(0), SKIN_F, { uniforms: this.u, defines: { INST: 1 } }); this.mesh = new THREE.Mesh(G, this.mat); this.mesh.frustumCulled = false; R.scene.add(this.mesh); if (shadow) R.addCaster(this.mesh, this.dmat = mat(DEPTH_SKIN_V(0), DEPTH_F, { side: THREE.DoubleSide, defines: { INST: 1 } })); this.n = 0; this.dirty = true;
  }
  begin() { this.n = 0; }
  add(m, r = 1, g = 1, b = 1, a = 1) { if (this.n >= this.max) return; const i = this.n++ * 4, e = m.elements, [A, B, C, X] = this.A.map(x => x.array); A[i] = e[0]; A[i + 1] = e[4]; A[i + 2] = e[8]; A[i + 3] = e[12]; B[i] = e[1]; B[i + 1] = e[5]; B[i + 2] = e[9]; B[i + 3] = e[13]; C[i] = e[2]; C[i + 1] = e[6]; C[i + 2] = e[10]; C[i + 3] = e[14]; X[i] = r; X[i + 1] = g; X[i + 2] = b; X[i + 3] = a; }
  end() { this.G.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const a of this.A) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; } }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.G.dispose(); this.mat.dispose(); this.dmat?.dispose(); }
}
export { V3, Q4, M4, U };
