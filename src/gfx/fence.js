// The fence where a place ends (place.edges, src/sim/edge.js): posts that stand on the ground, two rails between them. In snow every post has a cap of it.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { Many, models } from './model.js'; import { layout, FENCE as H } from '../sim/edge.js';
const V3 = THREE.Vector3, UP = new V3(0, 1, 0), WOOD = [.36, .22, .12], RAIL = [.29, .175, .095], SNOW = [.93, .96, 1], m = new THREE.Matrix4(), q = new THREE.Quaternion();
const paint = (g, col, k01 = [0, 0, 240, 0]) => { const n = g.attributes.position.count, c = new Uint8Array(n * 4), k = new Uint8Array(n * 4), P = g.attributes.position; for (let i = 0; i < n; i++) { const s = .90 + .16 * Math.abs(Math.sin(P.getX(i) * 37 + P.getY(i) * 11 + P.getZ(i) * 23)); c.set([...col.map(v => Math.min(255, v * s * 255)), 225], i * 4); k.set(k01, i * 4); } g.deleteAttribute('uv'); g.setAttribute('col', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('mr', new THREE.BufferAttribute(k, 4, true)); return g; };
const post = snow => { const L = [paint(new THREE.CylinderGeometry(.075, .095, H + .5, 7, 3).translate(0, (H - .5) / 2, 0), WOOD), paint(new THREE.ConeGeometry(.078, .07, 7).translate(0, H + .035, 0), RAIL)]; if (snow) L.push(paint(new THREE.SphereGeometry(.115, 9, 5, 0, 7, 0, 1.6).scale(1, .75, 1).translate(0, H + .01, 0), SNOW)); return L; };
const rail = snow => { const L = [paint(new THREE.BoxGeometry(.055, .115, 1, 1, 1, 4), RAIL)]; if (snow) L.push(paint(new THREE.BoxGeometry(.075, .035, .96, 1, 1, 4).translate(0, .072, 0), SNOW)); return L; };
const make = (name, L) => { const G = mergeGeometries(L.map(g => g.toNonIndexed())); G.setIndex([...Array(G.attributes.position.count).keys()]); G.computeBoundingSphere(); models[name] = { name, G, L: [G], bones: [], e: 1 }; };
// other plain things made of coloured shapes, to be put up with Many. mr: how it shines, as a fence post does if left out
export const made = (name, L) => make(name, L.map(([g, col, mr]) => paint(g, col, mr)));
export class Fence {
  constructor(R, G, edges, snow) {
    const { posts, rails } = layout(edges, G.ph), P = posts.map(p => new V3(...p)), B = rails.map(L => L.map(p => new V3(...p))); if (!P.length) return; make('fencepost', post(snow)); make('fencerail', rail(snow));
    this.p = new Many(R, 'fencepost', P.length, true, .02); this.b = new Many(R, 'fencerail', B.length, true, .02); this.p.begin(); P.forEach((p, i) => { const w = Math.sin(i * 12.9) * .05; this.p.add(m.compose(p, q.set(w, Math.sin(i * 7) * .7, w * .7, 1).normalize(), new V3(1, 1, 1))); }); this.p.end();
    this.b.begin(); for (const [a, b] of B) { const d = b.clone().sub(a), l = d.length(); this.b.add(m.lookAt(b, a, UP).scale(new V3(1, 1, l * 1.03)).setPosition(a.add(b).multiplyScalar(.5))); } this.b.end();
  }
  dispose() { this.p?.dispose(); this.b?.dispose(); }
}
