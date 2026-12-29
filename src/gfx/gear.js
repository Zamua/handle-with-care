// Things that move or break, of the same stuff as the town (bake/gear.py): crates, the shutter. Their light comes from the air where they stand.
import * as THREE from 'three';
import { mat } from './render.js'; import { worldF } from './shaders.js'; import { WORLD_V, SURFACE, DEPTH_WORLD_V, DEPTH_WORLD_F } from './surface.js'; import { shape, readWorld, sortKinds } from './world.js';
const KEYS = ['iA', 'iB', 'iC', 'iT'], D = { INST: 1, AIR: 1 }, two = { side: THREE.DoubleSide }; let W = null, own = null, sea = null, rk = null, M4 = {};
// boats.bin, for places with water to sail on, stays once it is there
// rocket.bin: the rocket board, the same everywhere
export const rocketGear = buf => { rk = readWorld(buf); };
export const boatGear = buf => { if (buf) sea ??= readWorld(buf); };
// a place may bring moving things of its own (id_gear.bin, named in the place as gear): they are looked up first
export const readGear = buf => { W = readWorld(buf); }, placeGear = buf => { own = buf ? readWorld(buf) : null; }, gearLayers = () => [...W.J.layers, ...own?.J.layers || [], ...sea?.J.layers || [], ...rk?.J.layers || []];
const made = extra => { const D_ = { ...D, ...extra }; return [mat(WORLD_V, worldF(SURFACE), { defines: { ...D_ } }), mat(WORLD_V, worldF(SURFACE), { ...two, defines: { ...D_, CUT: 1 } }), mat(DEPTH_WORLD_V, `precision highp float; out vec4 o; void main(){o=vec4(1.);}`, { ...two, defines: D }), mat(DEPTH_WORLD_V, DEPTH_WORLD_F, { ...two, defines: D }), mat(WORLD_V, worldF(SURFACE), { defines: { ...D_, ROCK: 1 } }), mat(WORLD_V, worldF(SURFACE), { defines: { ...D_, GLASS: 1 } })]; }, mats = (way = '') => M4[way] ??= made(way && (way === 'EARTH' ? { VAST: 2 } : { [way]: 1 }));   // way: what stands between the camera and Hob makes way: 'FADE' as the town does, 'GIVE' as somebody as big as a house does (shaders.js), 'VAST' an anchor as big as a house, 'EARTH' the island under it
// how many times its own size away it is less than a point and a half of the picture; and less than seven: then it has no soft shade and nothing mirrors it (R.deep: the depth is being drawn)
const ball = new THREE.Sphere(), DOT = 900, SPECK = 200; let eye = null, sight = 0, dot = DOT; const seen = (F, S, i) => { ball.center.set(S[i * 4], S[i * 4 + 1], S[i * 4 + 2]); ball.radius = S[i * 4 + 3]; if (eye) { const d = ball.center.distanceTo(eye); if (d > ball.radius * dot || sight && d > sight) return false; } return F.intersectsSphere(ball); }, swap = (a, i, j) => { for (let k = 0; k < 4; k++) { const x = a[i * 4 + k]; a[i * 4 + k] = a[j * 4 + k]; a[j * 4 + k] = x; } };
// the same handling as Many in model.js: begin, add(matrix, r, g, b), end
export class Gear {
  constructor(R, name, max, way) {
    this.R = R; const F = own?.J.things[name] ? own : rk?.J.things[name] ? rk : sea?.J.things[name] ? sea : W, k = F.J.things[name], m = mats(way); this.near = k.near; this.max = max;
    this.L = k.lods.map(c => { const g = shape(F.arr, c), G = new THREE.InstancedBufferGeometry(), kinds = sortKinds(g); G.groups = g.groups; for (const n in g.attributes) G.setAttribute(n, g.attributes[n]); G.setIndex(g.index); G.instanceCount = 0; const A = KEYS.map(n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(n, a); return a; }), o = new THREE.Mesh(G, kinds.map(q => m[q ? 3 + q : k.leaf])); o.name = name; o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; R.scene.add(o); R.addCaster(o, m[2 + k.leaf]); const l = { G, A, m: o, n: 0, at: [c.e, ...c.lo], kinds, leaf: k.leaf, ball: g.boundingSphere, r: g.boundingSphere.radius, S: new Float32Array(max * 4) }; o.within = F => (G.instanceCount = this.upTo(l, F)) > 0; o.all = () => { G.instanceCount = l.n; }; return l; });
  }
  begin() { for (const l of this.L) l.n = 0; }
  add(M, r = 1, g = 1, b = 1, own = 1) {   // own: 2 for things whose light has nothing to do with the lamps of the town
    const e = M.elements, p = this.R.cam.position, far = this.near * (this.calm ?? 1) * ({ high: 1.3, mid: 1, low: .6, least: .3 }[this.R.qn] || 1), l = this.L[Math.hypot(e[12] - p.x, e[13] - p.y, e[14] - p.z) > far ? this.L.length - 1 : 0]; if (l.n >= this.max) return;
    const i = l.n++ * 4, [s, x, y, z] = l.at; for (let k = 0; k < 3; k++) { const a = l.A[k].array, u = e[k], v = e[4 + k], w = e[8 + k]; a[i] = u * s; a[i + 1] = v * s; a[i + 2] = w * s; a[i + 3] = u * x + v * y + w * z + e[12 + k]; } const t = l.A[3].array; t[i] = r; t[i + 1] = g; t[i + 2] = b; t[i + 3] = own;
  }
  // where each of them is, and those the camera saw last come first: what is in nobody's view need not be drawn
  order(l) {
    const A = l.A[0].array, B = l.A[1].array, C = l.A[2].array, S = l.S, c = l.ball.center, F = this.R.fr; eye = this.R.cam.position; sight = this.R.sight; dot = DOT; for (let i = 0; i < l.n * 4; i += 4) { for (let k = 0; k < 3; k++) { const a = l.A[k].array; S[i + k] = a[i] * c.x + a[i + 1] * c.y + a[i + 2] * c.z + a[i + 3]; } S[i + 3] = l.r * Math.sqrt(Math.max(A[i] ** 2 + B[i] ** 2 + C[i] ** 2, A[i + 1] ** 2 + B[i + 1] ** 2 + C[i + 1] ** 2, A[i + 2] ** 2 + B[i + 2] ** 2 + C[i + 2] ** 2)) * 1.03 + .3; }
    if (!F || l.n < 2) return; let i = 0, j = l.n - 1; for (;;) { while (i < j && seen(F, S, i)) i++; while (i < j && !seen(F, S, j)) j--; if (i >= j) return; for (const a of l.A) swap(a.array, i, j); swap(S, i, j); }
  }
  upTo(l, F) { eye = this.R.cam.position; sight = this.R.sight; dot = this.R.deep ? SPECK : DOT; let n = l.n; while (n && !seen(F, l.S, n - 1)) n--; return n; }
  end() { for (const l of this.L) { if (l.n) this.order(l); l.G.instanceCount = l.n; l.m.visible = l.n > 0; if (l.n) for (const a of l.A) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * 4); a.needsUpdate = true; } } }
  dispose() { for (const l of this.L) { this.R.scene.remove(l.m); this.R.dropCaster(l.m); l.G.dispose(); } }
}
// many things that lie still together, as one shape: a drawing for each kind of material instead of one or two for each thing. P: [Gear, matrix, l], l: which of its shapes. at: the frame they all move with, place() says where that is now
export class Joined {
  constructor(R, P, at, name) {
    this.R = R; const m = mats(), back = at.clone().invert(), X = new THREE.Matrix4(), S = new THREE.Matrix4(), v = new THREE.Vector3(), T = new Map(); let n = 0; const L = P.map(([K, M, l = K.L.length - 1]) => { const s = K.L[l], [e, x, y, z] = s.at, q = { s, A: s.G.attributes, o: n, X: X.multiplyMatrices(back, M).multiply(S.makeScale(e, e, e).setPosition(x, y, z)).clone() }; n += q.A.position.count; for (const g of s.G.groups) { const k = s.kinds[g.materialIndex] ? 3 + s.kinds[g.materialIndex] : s.leaf; if (!T.has(k)) T.set(k, []); T.get(k).push([q, g]); } return q; });
    const G = this.G = new THREE.InstancedBufferGeometry(), put = (k, a, s, unit) => { const b = new THREE.BufferAttribute(a, s, unit); G.setAttribute(k, b); return b.array; }, pos = put('position', new Float32Array(n * 3), 3), nor = put('normal', new Float32Array(n * 3), 3), one = { layer: put('layer', new Float32Array(n), 1), glow: put('glow', new Float32Array(n), 1) }, uv = put('uv', new Int16Array(n * 2), 2, true), tint = put('tint', new Uint8Array(n * 4), 4, true), gi = put('gi', new Uint8Array(n * 4), 4, true);
    for (const { A, o, X } of L) { uv.set(A.uv.array, o * 2); tint.set(A.tint.array, o * 4); gi.set(A.gi.array, o * 4); for (let i = 0; i < A.position.count; i++) { v.fromBufferAttribute(A.position, i).applyMatrix4(X).toArray(pos, (o + i) * 3); v.fromBufferAttribute(A.normal, i).transformDirection(X).toArray(nor, (o + i) * 3); for (const k in one) one[k][o + i] = A[k].getX(i); } }
    const I = new Uint32Array([...T.values()].flat().reduce((c, [, g]) => c + g.count, 0)), use = [...T.keys()]; let c = 0; use.forEach((k, j) => { const c0 = c; for (const [q, g] of T.get(k)) { const J = q.s.G.index.array; for (let i = 0; i < g.count; i++) I[c++] = J[g.start + i] + q.o; } G.addGroup(c0, c - c0, j); }); G.setIndex(new THREE.BufferAttribute(I, 1)); G.computeBoundingSphere(); G.instanceCount = 1;
    this.A = KEYS.map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(4).fill(1), 4); a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(k, a); return a; }); this.ball = G.boundingSphere.clone(); const o = this.m = new THREE.Mesh(G, use.map(k => m[k])); o.name = name; o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; o.within = F => F.intersectsSphere(this.ball); R.scene.add(o); R.addCaster(o, m[2]); const E = R.casters?.find(q => q[0] === o); if (E) E[2] = use.map(k => m[k === 1 ? 3 : 2]); this.place(at);
  }
  place(M) { const e = M.elements; for (let k = 0; k < 3; k++) { const a = this.A[k]; for (let i = 0; i < 4; i++) a.array[i] = e[i * 4 + k]; a.needsUpdate = true; } this.ball.copy(this.G.boundingSphere).applyMatrix4(M); }
  dispose() { this.R.scene.remove(this.m); this.R.dropCaster(this.m); this.G.dispose(); }
}
Gear.Joined = Joined;
