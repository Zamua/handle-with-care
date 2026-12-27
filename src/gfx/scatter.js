// What stands about by the hundred: pots, plants, goods, tiles of grass. One shape, many places; far away a simpler one, further away nothing.
import * as THREE from 'three';
import { mat } from './render.js'; import { hide } from '../sim/hide.js'; import { U, worldF } from './shaders.js'; import { WORLD_V, SURFACE, DEPTH_WORLD_V, DEPTH_WORLD_F } from './surface.js'; import { shape, sortKinds, free } from './world.js';
const KEYS = ['iA', 'iB', 'iC', 'iT', 'iG'], fr = new THREE.Frustum(), M = new THREE.Matrix4(), box = new THREE.Sphere(), CROWN = /^crown/;
export class Scatter {
  constructor(R, W, world) {
    this.R = R; const F = worldF(SURFACE), two = { side: THREE.DoubleSide }, both = f => [{ INST: 1, SINK: 1 }, { INST: 1 }].flatMap(f);      // each twice: what goes down with the ground, and the crown of a tree that is pulled out of it
    this.mats = both(I => [mat(WORLD_V, F, { defines: { ...I } }), mat(WORLD_V, F, { ...two, defines: { ...I, CUT: 1 } })]); this.deep = both(I => [mat(DEPTH_WORLD_V, `precision highp float; out vec4 o; void main(){o=vec4(1.);}`, { ...two, defines: I }), mat(DEPTH_WORLD_V, DEPTH_WORLD_F, { ...two, defines: I })]); this.sets = []; U.uSink.value = 0; this.at = new THREE.Vector3(1e9, 0, 0); this.dir = new THREE.Vector3();
    for (const k of W.J.kinds) {
      const src = { m: hide(W.hide, k.name, W.arr(Float32Array, k.m)), t: W.arr(Uint8Array, k.t), g: W.arr(Uint8Array, k.g) }, L = k.lods.map(c => this.make(c, k, W)); this.sets.push({ k, L, src, cells: k.cells.map(c => ({ from: c[0], n: c[1], s: new THREE.Sphere(new THREE.Vector3(c[2], c[3], c[4]), c[5]) })) });
    }
  }
  // one step of nearness: a mesh whose list of places is filled as he walks
  make(c, k, W) {
    const g = shape(W.arr, c), G = new THREE.InstancedBufferGeometry(), glass = !k.leaf && c.glass !== 0 && sortKinds(g).includes(2); for (const n in g.attributes) G.setAttribute(n, g.attributes[n]); G.setIndex(g.index); G.instanceCount = 0; const A = {}; for (const n of KEYS) { const col = n === 'iT' || n === 'iG', a = new THREE.InstancedBufferAttribute(col ? new Uint8Array(k.n * 4) : new Float32Array(k.n * 4), 4, col); a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(n, a); A[n] = a; }
    const j = (k.leaf ? 1 : 0) + (CROWN.test(k.name) ? 2 : 0), m = new THREE.Mesh(G, glass ? this.panes(g, G) : this.mats[j]); m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.still = !!k.big; G.boundingSphere = g.boundingSphere; free(g); this.R.scene.add(m); if (k.cast) this.R.addCaster(m, this.deep[j]); return { m, G, A, n: 0, at: c.at };
  }
  // windows and lit screens on scattered things have the small shader of glass; the rest of the thing keeps its own
  panes(g, G) { G.groups = g.groups; if (!this.glass) { this.glass = mat(WORLD_V, worldF(SURFACE), { defines: { INST: 1, SINK: 1, GLASS: 1 } }); this.mats.push(this.glass); } const L = [], P = g.attributes.position.data.array, I = g.index.array; for (const q of g.groups) L[q.materialIndex] = (P[I[q.start] * 4 + 3] & 63) > 39 ? this.glass : this.mats[0]; return L; }
  // the ground goes down by h, and all that grows on it (what lies higher than 100 is another room)
  sink(h) { U.uSink.value = h; if (Math.abs(h - (this.h || 0)) > 3 || !h) { this.h = h; this.at.x = 1e9; } }
  step(cam, focus, O) {
    if (this.off) { if (this.at.x < 1e8) { this.at.x = 1e9; for (const s of this.sets) for (const l of s.L) l.m.visible = false; } return; }
    const p = cam.position; cam.getWorldDirection(this.dir); if (this.was && this.was.fov === cam.fov && this.at.distanceToSquared(p) < .25 && this.dir.dot(this.was) > .9995 && this.q === this.R.qn) return; this.at.copy(p); this.was = this.dir.clone(); this.was.fov = cam.fov; this.q = this.R.qn;
    cam.updateMatrixWorld(); fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const far = { high: 1, mid: .8, low: .5, least: .38 }[this.R.qn] || .8, low = far < .7 ? 1 : 0;
    for (const s of this.sets) {
      for (const l of s.L) l.w = 0; const k = s.k, end = k.far * far, step = k.near * far;
      for (const c of s.cells) {
        if (this.h > 60 && c.s.center.y < 100 && !CROWN.test(k.name)) continue;
        const d = Math.max(0, p.distanceTo(c.s.center) - c.s.radius * .6); if (d > end) continue; box.copy(c.s); box.radius += .6; if (!fr.intersectsSphere(box) && !(k.cast && focus && focus.distanceTo(c.s.center) < 16 + c.s.radius)) continue; if (O && d > 10) { const q = c.s.center, r = c.s.radius; if (O.box(q.x - r, q.y - r, q.z - r, q.x + r, q.y + r, q.z + r)) continue; }
        const l = s.L[Math.min(s.L.length - 1, (d < step ? 0 : 1) + (low && s.L.length > 1 && d > step * .25 ? 1 : 0))]; let n = c.n; if (k.thin && d > end * .5) n = Math.ceil(n * (1 - (d - end * .5) / (end * .55))); { const W = l.W ??= [], w = l.w; if (W[w] !== c.from || W[w + 1] !== n) { W[w] = c.from; W[w + 1] = n; l.new = true; } l.w += 2; }
      }
      // a list is filled and sent again only if other cells are in it than before: when he turns, most stay as they are
      for (const l of s.L) { if (l.w !== l.was) l.new = true; l.was = l.w; if (!l.new) { l.m.visible = l.n > 0; continue; } l.new = false; l.n = 0; for (let i = 0; i < l.w; i += 2) this.put(l, s.src, l.W[i], l.W[i + 1]); l.G.instanceCount = l.n; l.m.visible = l.n > 0; if (l.n) for (const n of KEYS) { const a = l.A[n]; a.clearUpdateRanges(); a.addUpdateRange(0, l.n * 4); a.needsUpdate = true; } }
    }
  }
  put(l, s, from, n) { const { iA, iB, iC, iT, iG } = l.A, m = s.m, [e, x, y, z] = l.at; for (let i = from; i < from + n; i++) { const o = l.n++ * 4, q = i * 12; [iA, iB, iC].forEach((a, r) => { const b = q + r * 4; a.array[o] = m[b] * e; a.array[o + 1] = m[b + 1] * e; a.array[o + 2] = m[b + 2] * e; a.array[o + 3] = m[b] * x + m[b + 1] * y + m[b + 2] * z + m[b + 3]; }); for (let j = 0; j < 4; j++) { iT.array[o + j] = s.t[i * 4 + j]; iG.array[o + j] = s.g[i * 4 + j]; } } }
  dispose() { for (const s of this.sets) for (const l of s.L) { this.R.scene.remove(l.m); this.R.dropCaster(l.m); l.G.dispose(); } [...this.mats, ...this.deep].forEach(m => m.dispose()); }
}
