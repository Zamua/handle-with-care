// One of Hob's soup tins, empty and open, for somebody small to live in. It is the tin he picks up for his health (soup in arms.bin): its top is cut out, and it gets an inside.
import * as THREE from 'three'; import { models, Prop } from './model.js'; const V3 = THREE.Vector3, { hypot, sin, cos } = Math;
const TOP = .1175, HOLE = .0905, WALL = .006;      // the disc of the top: above, within; how thick the tin is
function open() {
  const { G } = models.soup, A = G.attributes, I = G.index.array, P = A.position, N = A.normal, K = ['uv', 'mr', 'col', 'side'].filter(k => A[k]), O = { p: [], n: [], i: [], ...Object.fromEntries(K.map(k => [k, []])) }, p = new V3(), n = new V3(), r = i => hypot(P.getX(i), P.getZ(i)), y = i => P.getY(i), get = (a, i, k) => [a.getX, a.getY, a.getZ, a.getW][k].call(a, i);
  let steel = 0; for (let i = 0; i < P.count; i++) if (y(i) > TOP && r(i) < r(steel) || y(steel) <= TOP) steel = i;
  // a corner of the old one: moved by f, seen from the other side (back), with the bare metal of the top (bare)
  const put = (i, f, back, bare) => { p.set(P.getX(i), P.getY(i), P.getZ(i)); n.set(N.getX(i), N.getY(i), N.getZ(i)); if (back) n.negate(); f?.(p, n); O.p.push(p.x, p.y, p.z); O.n.push(n.x, n.y, n.z); for (const k of K) for (let c = 0; c < A[k].itemSize; c++) O[k].push(get(A[k], bare && k !== 'side' ? steel : i, c)); return O.p.length / 3 - 1; };
  const tri = (t, f, back, bare) => { const q = t.map(i => put(i, f, back, bare)); if (back) q.reverse(); O.i.push(...q); };
  const inside = p => { const k = hypot(p.x, p.z); if (k > 1e-5) { const s = Math.max(0, k - WALL) / k; p.x *= s; p.z *= s; } if (p.y < -.1) p.y += WALL; };
  for (let j = 0; j < I.length; j += 3) { const t = [I[j], I[j + 1], I[j + 2]]; if (t.every(i => y(i) > TOP && r(i) < HOLE)) continue; tri(t); if (t.every(i => y(i) < .118 && (r(i) > .094 || y(i) < -.1))) tri(t, inside, true, true); }
  const g = new THREE.BufferGeometry(), set = (k, a, s, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, norm)); set('position', new Float32Array(O.p), 3); set('normal', new Float32Array(O.n), 3); for (const k of K) set(k, new Float32Array(O[k]), A[k].itemSize); g.setIndex(O.i); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
export class Tin extends Prop {
  constructor(R) { if (!models.opentin) { const G = open(); models.opentin = { ...models.soup, G, L: [G] }; } super(R, 'opentin'); this.mesh.matrixAutoUpdate = false; this.on = false; }
  put(m) { this.mesh.matrix.copy(m); this.mesh.matrixWorldNeedsUpdate = true; this.on = true; }
}
// where he wears it, seen from his own place on the floor: behind him, the bottom a little higher than the opening. Then where its middle is, for whoever holds it
const BACK = .30, W = new V3(1, 0, 0), UP = new V3(0, cos(BACK), sin(BACK)), FACE = new V3(0, -sin(BACK), cos(BACK)), s = Math.SQRT1_2;
export const SIZE = 2.4, HALF = .128 * SIZE, MOUTH = new V3(0, .64, -.10), MID = MOUTH.clone().addScaledVector(FACE, -HALF);
export const WORN = new THREE.Matrix4().makeBasis(UP.clone().multiplyScalar(s).addScaledVector(W, -s), FACE, UP.clone().multiplyScalar(s).addScaledVector(W, s)).scale(new V3(SIZE, SIZE, SIZE)).setPosition(MID);
// the same tin seen from its own middle, for whoever holds it out
export const OUT = WORN.clone().setPosition(0, 0, 0);
