// All that stands far off in a place, drawn in one go. A place is some 300 pieces of up to 3 kinds of stuff each, and every one of them was a drawing of its own: 630 for a town seen from the water, most of the page's work. Here the far shapes of all of them lie in one list of corners, and what is in view is drawn as stretches of that list, one call for each kind.
// Only the picture itself. Depth and shadows stay with the single pieces: joined they took the card a quarter longer in narrow streets (measured on the mini, dawn:lane).
// A piece leaves the list and is drawn by itself as soon as it shows a finer shape or has been moved.
import * as THREE from 'three'; import { gone } from '../load.js'; import { free } from './world.js';
export class Far {
  // L: the pieces. Has to come before their numbers go to the card. by: the materials of the three kinds
  // under: colors ('r,g,b') of slabs that lie 4 mm beneath their paving. From 60 m on the depth can't tell the two apart, so here they lie 2 cm lower
  constructor(R, L, by, under) {
    this.R = R; const t0 = performance.now(), parts = this.parts = [], box = new THREE.Box3(), P = L.filter(m => { const u = m.userData; return u.kinds && !u.own && !u.tower && !u.small && m.layers.isEnabled(1); }); if (P.length < 8) { this.mesh = null; return; }
    for (const m of P) box.union(m.userData.box); const s = box.getSize(new THREE.Vector3()), O = box.min; let nv = 0, ni = 0;
    for (const m of P) { const u = m.userData, G = u.lod?.[2] || m.geometry, I = G.index.array, to = new Int32Array(G.attributes.position.count).fill(-1); for (let i = 0; i < I.length; i++) if (to[I[i]] < 0) to[I[i]] = nv++; parts.push({ m, u, G, to, at: m.matrixWorld.clone(), k: [0, 0, 0, 0, 0, 0], main: false }); ni += I.length; }
    const /* whole numbers over so wide a place would be steps of 5 to 25 mm, and a thin strip on a wall would sink into it */ Q = new Float32Array(nv * 4), N = new Int8Array(nv * 4), uv = new Int16Array(nv * 2), T = new Uint8Array(nv * 4), B = new Uint8Array(nv * 4), X = new Uint32Array(ni), F = this.G = new THREE.BufferGeometry(); let o = 0;
    for (const p of parts) {
      const { m, G, to } = p, A = G.attributes, q = A.position.data.array, n = A.normal.data.array, w = A.uv.array, t = A.tint.array, g = A.gi.array, e = m.scale.x / 65535, c = m.position, at = [c.x - O.x, c.y - O.y, c.z - O.z];
      for (let v = 0; v < to.length; v++) { const j = to[v]; if (j < 0) continue; for (let k = 0; k < 3; k++) Q[j * 4 + k] = q[v * 4 + k] * e + at[k]; Q[j * 4 + 3] = q[v * 4 + 3]; for (let k = 0; k < 4; k++) { N[j * 4 + k] = n[v * 4 + k]; T[j * 4 + k] = t[v * 4 + k]; B[j * 4 + k] = g[v * 4 + k]; } if (Array.isArray(under) && under.includes(`${t[v * 4]},${t[v * 4 + 1]},${t[v * 4 + 2]}`)) Q[j * 4 + 1] -= .02; uv[j * 2] = w[v * 2]; uv[j * 2 + 1] = w[v * 2 + 1]; }
      // k: where each kind begins and how long it is
      const I = G.index.array; for (const g of G.groups) { const k = m.userData.kinds[g.materialIndex]; p.k[k * 2] = o; p.k[k * 2 + 1] = g.count; for (let i = g.start; i < g.start + g.count; i++) X[o++] = to[I[i]]; } gone(to.buffer); p.to = p.G = null;
    }
    const a = new THREE.InterleavedBuffer(Q, 4), b = new THREE.InterleavedBuffer(N, 4), I_ = THREE.InterleavedBufferAttribute, put = (n, x) => F.setAttribute(n, x); put('position', new I_(a, 3, 0)); put('layer', new I_(a, 1, 3)); put('normal', new I_(b, 3, 0, true)); put('glow', new I_(b, 1, 3, true)); put('uv', new THREE.BufferAttribute(uv, 2, true)); put('tint', new THREE.BufferAttribute(T, 4, true)); put('gi', new THREE.BufferAttribute(B, 4, true)); F.setIndex(new THREE.BufferAttribute(X, 1)); F.boundingSphere = new THREE.Sphere(s.clone().multiplyScalar(.5), s.length() / 2);
    this.sets = [0, 1, 2].map(k => ({ g: { start: 0, count: 3, materialIndex: k }, S: new Int32Array(P.length), C: new Int32Array(P.length), n: 0, all: 0 })); F.groups = this.sets.map(s => s.g); this.order = [...parts];
    const m = this.mesh = new THREE.Mesh(F, Object.assign([...by], { transparent: false })); m.name = 'far'; m.position.copy(O); m.updateMatrixWorld(); m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.off = 60; m.userData.box = box; R.scene.add(m); m.within = F => !!this.mesh && this.pick(F); /* cleared away already, but still in the list until the next place is there */
    // three.js draws the first stretch of each kind and has everything in place then; the others follow in one call
    const gl = R.r.getContext?.(), ext = gl?.getExtension?.('WEBGL_multi_draw'); let calls = 0; m.onBeforeRender = r => { calls = r.info.render.calls; }; m.onAfterRender = (r, s, cam, G, mat, group) => { if (R.whole || r.info.render.calls === calls) return; /* somebody left the first one out (gauge.js) */ const q = this.sets[group.materialIndex], n = q.n - 1; if (n < 1) return; if (ext) ext.multiDrawElementsWEBGL(gl.TRIANGLES, q.C, 1, gl.UNSIGNED_INT, q.S, 1, n); else for (let i = 1; i <= n; i++) gl.drawElements(gl.TRIANGLES, q.C[i], gl.UNSIGNED_INT, q.S[i]); const f = r.info.render; f.calls++; f.triangles += (q.all - q.C[0]) / 3; };
    free(F); this.made = `${(performance.now() - t0).toFixed(0)} ms, ${((nv * 32 + ni * 4) / 1e6).toFixed(1)} MB`;
  }
  // once a picture, when every piece knows how far off it is and which shape it shows. off: every piece by itself, to compare (dev/far.mjs)
  step() {
    if (!this.mesh) return; if (this.R.whole) { this.part(); return; } /* while the loading picture fades nobody asks what is in view: every piece by itself */ for (const p of this.parts) { const { m, u } = p, ok = !this.off && m.visible && m.matrixWorld.equals(p.at), main = ok && (u.lod ? u.away === 2 : u.off > 14) && !u.close; if (main !== p.main) { p.main = main; if (main) m.layers.disable(0); else m.layers.enable(0); } }
  }
  // which stretches of each kind the picture needs, from near to far, so that what is hidden is not painted (as nearFirst in world.js)
  pick(F) {
    const R = this.R, Z = this.sets, O = this.order; for (const s of Z) s.n = s.all = 0; for (let i = 1; i < O.length; i++) { const p = O[i], d = p.u.off; let j = i - 1; while (j >= 0 && O[j].u.off > d) { O[j + 1] = O[j]; j--; } O[j + 1] = p; }
    for (const p of O) { const u = p.u; if (!p.main || u.hid || R.sight && !u.mark && u.off > R.sight || !F.intersectsBox(u.box)) continue; for (let k = 0; k < 3; k++) { const c = p.k[k * 2 + 1]; if (!c) continue; const s = Z[k]; s.S[s.n] = p.k[k * 2] * 4; s.C[s.n++] = c; s.all += c; } } this.mesh.userData.off = O.find(p => p.main)?.u.off ?? 60;
    const g = this.G.groups; g.length = 0; for (const s of Z) if (s.n) { s.g.start = s.S[0] / 4; s.g.count = s.C[0]; g.push(s.g); } return g.length > 0;
  }
  // every piece by itself again, until the next step
  part() { if (!this.mesh) return; this.G.groups = this.sets.map(s => s.g); for (const p of this.parts) { p.main = false; p.m.layers.enable(0); } }
  dispose() { if (!this.mesh) return; this.R.scene.remove(this.mesh); this.G.dispose(); this.mesh = null; this.parts = this.order = []; }
}
