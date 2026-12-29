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
const made = extra => { const D_ = { ...D, ...extra }; return [mat(WORLD_V, worldF(SURFACE), { defines: { ...D_ } }), mat(WORLD_V, worldF(SURFACE), { ...two, defines: { ...D_, CUT: 1 } }), mat(DEPTH_WORLD_V, `precision highp float; out vec4 o; void main(){o=vec4(1.);}`, { ...two, defines: D }), mat(DEPTH_WORLD_V, DEPTH_WORLD_F, { ...two, defines: D }), mat(WORLD_V, worldF(SURFACE), { defines: { ...D_, ROCK: 1 } }), mat(WORLD_V, worldF(SURFACE), { defines: { ...D_, GLASS: 1 } })]; }, mats = (way = '') => M4[way] ??= made(way && { [way]: 1 });   // way: what stands between the camera and Hob makes way: 'FADE' as the town does, 'GIVE' as somebody as big as a house does (shaders.js)
// how many times its own size away it is less than a point and a half of the picture; and less than seven: then it has no soft shade and nothing mirrors it (R.deep: the depth is being drawn)
const ball = new THREE.Sphere(), DOT = 900, SPECK = 200; let eye = null, sight = 0, dot = DOT; const seen = (F, S, i) => { ball.center.set(S[i * 4], S[i * 4 + 1], S[i * 4 + 2]); ball.radius = S[i * 4 + 3]; if (eye) { const d = ball.center.distanceTo(eye); if (d > ball.radius * dot || sight && d > sight) return false; } return F.intersectsSphere(ball); }, swap = (a, i, j) => { for (let k = 0; k < 4; k++) { const x = a[i * 4 + k]; a[i * 4 + k] = a[j * 4 + k]; a[j * 4 + k] = x; } };
// the same handling as Many in model.js: begin, add(matrix, r, g, b), end
export class Gear {
  constructor(R, name, max, way) {
    this.R = R; const F = own?.J.things[name] ? own : rk?.J.things[name] ? rk : sea?.J.things[name] ? sea : W, k = F.J.things[name], m = mats(way); this.near = k.near; this.max = max;
    this.L = k.lods.map(c => { const g = shape(F.arr, c), G = new THREE.InstancedBufferGeometry(), kinds = sortKinds(g); G.groups = g.groups; for (const n in g.attributes) G.setAttribute(n, g.attributes[n]); G.setIndex(g.index); G.instanceCount = 0; const A = KEYS.map(n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(n, a); return a; }), o = new THREE.Mesh(G, kinds.map(q => m[q ? 3 + q : k.leaf])); o.name = name; o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; R.scene.add(o); R.addCaster(o, m[2 + k.leaf]); const l = { G, A, m: o, n: 0, at: [c.e, ...c.lo], ball: g.boundingSphere, r: g.boundingSphere.radius, S: new Float32Array(max * 4) }; o.within = F => (G.instanceCount = this.upTo(l, F)) > 0; o.all = () => { G.instanceCount = l.n; }; return l; });
  }
  begin() { for (const l of this.L) l.n = 0; }
  add(M, r = 1, g = 1, b = 1, own = 1) {   // own: 2 for things whose light has nothing to do with the lamps of the town
    const e = M.elements, p = this.R.cam.position, far = this.near * ({ high: 1.3, mid: 1, low: .6, least: .3 }[this.R.qn] || 1), l = this.L[Math.hypot(e[12] - p.x, e[13] - p.y, e[14] - p.z) > far ? this.L.length - 1 : 0]; if (l.n >= this.max) return;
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
