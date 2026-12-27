// The fence where a place ends (place.edges, src/sim/edge.js): posts that stand on the ground, two rails between them. In snow every post has a cap of it.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { Many, models } from './model.js'; import { sides } from '../sim/edge.js';
const V3 = THREE.Vector3, UP = new V3(0, 1, 0), DOWN = new V3(0, -1, 0), WOOD = [.36, .22, .12], RAIL = [.29, .175, .095], SNOW = [.93, .96, 1], m = new THREE.Matrix4(), q = new THREE.Quaternion(), H = 1.12;
const paint = (g, col) => { const n = g.attributes.position.count, c = new Uint8Array(n * 4), k = new Uint8Array(n * 4), P = g.attributes.position; for (let i = 0; i < n; i++) { const s = .90 + .16 * Math.abs(Math.sin(P.getX(i) * 37 + P.getY(i) * 11 + P.getZ(i) * 23)); c.set([...col.map(v => Math.min(255, v * s * 255)), 225], i * 4); k.set([0, 0, 240, 0], i * 4); } g.deleteAttribute('uv'); g.setAttribute('col', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('mr', new THREE.BufferAttribute(k, 4, true)); return g; };
const post = snow => { const L = [paint(new THREE.CylinderGeometry(.075, .095, H + .5, 7, 3).translate(0, (H - .5) / 2, 0), WOOD), paint(new THREE.ConeGeometry(.078, .07, 7).translate(0, H + .035, 0), RAIL)]; if (snow) L.push(paint(new THREE.SphereGeometry(.115, 9, 5, 0, 7, 0, 1.6).scale(1, .75, 1).translate(0, H + .01, 0), SNOW)); return L; };
const rail = snow => { const L = [paint(new THREE.BoxGeometry(.055, .115, 1, 1, 1, 4), RAIL)]; if (snow) L.push(paint(new THREE.BoxGeometry(.075, .035, .96, 1, 1, 4).translate(0, .072, 0), SNOW)); return L; };
const make = (name, L) => { const G = mergeGeometries(L.map(g => g.toNonIndexed())); G.setIndex([...Array(G.attributes.position.count).keys()]); G.computeBoundingSphere(); models[name] = { name, G, L: [G], bones: [], e: 1 }; };
export class Fence {
  constructor(R, G, edges, snow) {
    const S = sides(edges).filter(s => s.fence); if (!S.length) return; make('fencepost', post(snow)); make('fencerail', rail(snow)); const P = [], B = [];
    for (const s of S) { const n = Math.max(1, Math.round(s.l / 1.9)); let a = null; for (let i = 0; i <= n; i++) { const k = i / n, x = s.a + (s.x - s.a) * k, z = s.b + (s.z - s.b) * k, h = ground(G, x, z), b = new V3(x, h, z); P.push(b); if (a) for (const u of [.52, .97]) B.push([a.clone().setY(a.y + u * H), b.clone().setY(b.y + u * H)]); a = b; } }
    this.p = new Many(R, 'fencepost', P.length); this.b = new Many(R, 'fencerail', B.length); this.p.begin(); P.forEach((p, i) => { const w = Math.sin(i * 12.9) * .05; this.p.add(m.compose(p, q.set(w, Math.sin(i * 7) * .7, w * .7, 1).normalize(), new V3(1, 1, 1))); }); this.p.end();
    this.b.begin(); for (const [a, b] of B) { const d = b.clone().sub(a), l = d.length(); this.b.add(m.lookAt(b, a, UP).scale(new V3(1, 1, l * 1.03)).setPosition(a.add(b).multiplyScalar(.5))); } this.b.end();
  }
  dispose() { this.p?.dispose(); this.b?.dispose(); }
}
// the ground there, not the roof over it: the lowest surface that he could stand on
function ground(G, x, z) { let y = 400, best = 0; for (let i = 0; i < 12; i++) { const h = G.ph.ray(new V3(x, y, z), DOWN, 600, true); if (!h) break; best = h.p.y; y = h.p.y - .05; } return best; }
