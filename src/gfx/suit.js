// What Hob wins and wears: the suit, one mesh on his own bones of which only the pieces he owns are drawn, and what grows on his wrench.
import * as THREE from 'three'; import { mat } from './render.js'; import { DEPTH_SKIN_V, DEPTH_F } from './shaders.js'; import { SKIN_V, SKIN_F } from './charshade.js'; import { models, look, Prop, V3, Q4, M4 } from './model.js'; import { SUIT } from '../sim/kit.js';
// a triangle belongs to the piece whose bone holds it
const WHOSE = [[/^(shin|foot|toe)/, 'boots'], [/^(twist|hand|fore|fing|thumb|indx|midd|ring)/, 'gloves'], [/^(chest|spine|hips)/, 'vest'], [/^(arm|clav)/, 'pads'], [/^(head|neck)/, 'helmet']];
export function wear(M, own) {
  const key = SUIT.filter(p => own.has(p.id)).map(p => p.id).join(' '); M.sets ??= {}; if (M.sets[key]) return M.sets[key]; const { bi, bw } = M.G.attributes, of = M.of ??= (() => { const w = M.bones.map(b => WHOSE.find(q => q[0].test(b.n))?.[1]); return Array.from({ length: bi.count }, (_, i) => { let k = 0; for (let j = 1; j < 4; j++) if (bw.array[i * 4 + j] > bw.array[i * 4 + k]) k = j; return w[bi.array[i * 4 + k]]; }); })();
  return M.sets[key] = M.L.map(G => { const g = new THREE.BufferGeometry(), q = G.index.array, o = []; for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); for (let i = 0; i < q.length; i += 3) if (own.has(of[q[i]])) o.push(q[i], q[i + 1], q[i + 2]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(o), 1)); g.boundingSphere = G.boundingSphere; return g; });
}
// where a piece sits, in the model's own metres: for the film in which it flies to him
export function middle(M, id) { const L = wear(M, new Set([id])).at(-1), P = L.attributes.position, b = new THREE.Box3(), v = new V3(); for (const i of L.index.array) b.expandByPoint(v.fromBufferAttribute(P, i)); return b; }
const own = u => ({ uTint: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlash: { value: 0 }, uFade: u.uFade, uSplat: u.uSplat, uGlowCol: { value: new V3(1, 1, 1) }, uGilt: { value: 0 }, uBones: u.uBones });
export class Suit {
  constructor(R, B) {
    const M = this.M = models.suit, n = M.bones.length; this.R = R; this.B = B; this.own = new Set(); this.u = own(B.u); this.mat = mat(SKIN_V(n), SKIN_F, look(R, M, this.u)); this.dmat = mat(DEPTH_SKIN_V(n), DEPTH_F, { uniforms: this.u, side: THREE.DoubleSide }); this.L = wear(M, this.own); const m = this.mesh = new THREE.Mesh(this.L[0], this.mat); m.frustumCulled = false; m.matrixAutoUpdate = false; R.scene.add(m); R.addCaster(m, this.dmat); m.visible = false;
    m.updateMatrixWorld = () => { const L = this.L, i = Math.min(B.far(), L.length - 1), s = B.seen(); m.L = [L[i], L[Math.max(i, Math.min(1, L.length - 1))]]; if (!s) m.L[0] = this.none ??= wear(M, new Set())[0]; }; m.updateMatrixWorld();
  }
  set(ids) { const s = new Set(ids); if (s.size === this.own.size && [...s].every(k => this.own.has(k))) return; this.own = s; this.L = wear(this.M, s); this.mesh.geometry = this.L[0]; this.mesh.updateMatrixWorld(); }
  // after his bones are set
  step() { this.mesh.visible = this.own.size > 0 && this.B.on; this.mat.uniformsNeedUpdate = this.dmat.uniformsNeedUpdate = true; }
  dispose() { this.R.scene.remove(this.mesh); this.R.dropCaster(this.mesh); this.mat.dispose(); this.dmat.dispose(); }
}
// where its head sits on the handle, in its own metres
export const HUB = .520; const T0 = new M4();
// the wrench as it is at a level: the old one with everything on it that was won so far
export class Grown { constructor(R) { this.R = R; this.P = []; this.lvl = 1; }
  at(lvl) { this.lvl = lvl; while (this.P.length < lvl - 1) { const p = new Prop(this.R, 'crank' + (this.P.length + 2)); p.on = false; p.mesh.matrixAutoUpdate = false; this.P.push(p); } }
  // busy: 0 to 1, he is swinging it. fold: 0 to 1, drawn in small round the head, so that it goes into a bolt
  follow(o, dt = 0, busy = 0, fold = 0) { const m = o.mesh; if (m.matrixAutoUpdate) m.updateMatrix(); this.o = (this.o || 0) + (busy - (this.o || 0)) * Math.min(1, dt * 14);
    this.P.forEach((p, i) => { p.on = m.visible && i < this.lvl - 1; if (!p.on) return; const M = p.mesh.matrix.copy(m.matrix), l = i + 2, s = 1 - fold * .45; T0.makeTranslation(0, HUB, 0); M.multiply(T0); M.multiply(T0.makeScale(s, s, s * (l === 5 ? 1 + .14 * this.o : 1))); M.multiply(T0.makeTranslation(0, -HUB, 0)); }); }
  get meshes() { return this.P.map(p => p.mesh); } dispose() { for (const p of this.P) p.dispose(); } }
// pieces of the suit on their way to him: stiff in the air, and k (0 to 1) bends them onto the bones they will sit on, so that they arrive exactly there
export class Loose {
  constructor(R, B, ids) { const n = models.suit.bones.length, bones = Array.from({ length: n * 3 }, () => new THREE.Vector4()); this.to = B.u.uBones.value; this.bones = bones; this.on = true; const me = this, box = new THREE.Box3(); this.S = new Suit(R, { u: { uBones: { value: bones }, uFade: { value: 1 }, uSplat: { value: new THREE.Vector4() } }, far: () => 0, seen: () => true, get on() { return me.on; } }); this.S.set(ids); for (const id of ids) box.union(middle(models.suit, id)); this.c = box.getCenter(new V3()); this.r = box.getSize(new V3()).length() / 2; this.m = new M4(); this.t = new M4(); }
  at(p, q, s, k = 0) { const m = this.m.compose(p, q, (this.v ??= new V3()).set(s, s, s)).multiply(this.t.makeTranslation(-this.c.x, -this.c.y, -this.c.z)); const e = m.elements; for (let i = 0; i < this.bones.length; i += 3) for (let j = 0; j < 3; j++) { const a = this.bones[i + j], b = this.to[i + j]; a.set(e[j], e[4 + j], e[8 + j], e[12 + j]).lerp(b, k); } this.S.step(); }
  dispose() { this.S.dispose(); }
}
