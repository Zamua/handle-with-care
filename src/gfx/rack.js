// what holds Dennis to the back of the van: a plate on the doors, a cradle with legs down to the bumper and two straps right round him. One piece, in the space of the van (z to the front), made once
import * as THREE from 'three'; import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { Many, models } from './model.js';
const STEEL = [.40, .42, .46, .42, 1], EDGE = [.78, .80, .82, .30, 1], WEB = [.95, .47, .12, .85, 0], RUB = [.16, .16, .17, .80, 0];
const paint = (g, [r, q, b, rough, metal]) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, c = new Uint8Array(n * 4), m = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { c.set([r * 255, q * 255, b * 255, rough * 255], i * 4); m.set([metal * 255, 0, 235, 0], i * 4); } g.setAttribute('col', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('mr', new THREE.BufferAttribute(m, 4, true)); return g; };
// h: height of his axis, z: his middle, r: his radius, door: where the doors are
export function rackOf(R, h, z, r, door) {
  const P = [], box = (x, y, zz, a, b, c, col, rx = 0, round = .008) => P.push(paint(new RoundedBoxGeometry(a, b, c, 2, Math.min(round, a / 2.1, b / 2.1, c / 2.1)).rotateX(rx).translate(x, y, zz), col));
  const bolt = (x, y, zz, back) => P.push(paint(new THREE.CylinderGeometry(.017, .019, .018, 6).rotateX(Math.PI / 2).translate(x, y, zz), EDGE)), low = h - r - .045, back = z - .24, long = door - back;
  box(0, h - .07, door + .03, .50, .40, .12, STEEL, 0, .012); for (const x of [-.20, .20]) for (const y of [-.22, .08]) bolt(x, h + y, door - .038);
  for (const x of [-.115, .115]) { box(x, low, (door + back) / 2, .045, .045, long, STEEL); const y0 = low - .01, y1 = .56, z0 = door - long * .72, z1 = door - .07; box(x, (y0 + y1) / 2, (z0 + z1) / 2, .036, .036, Math.hypot(y0 - y1, z0 - z1), STEEL, Math.atan2(y0 - y1, z1 - z0)); box(x, y1, z1, .09, .05, .10, STEEL); }
  for (const k of [-.11, .11]) {
    box(0, low + .012, z + k, .33, .05, .085, STEEL); for (const s of [-1, 1]) P.push(paint(new RoundedBoxGeometry(.10, .035, .08, 2, .01).rotateZ(s * .62).translate(s * .095, h - r * .80 - .012, z + k), RUB));
    // over the top of him from one side to the other, then straight down to the cradle
    const W = .052, pts = [[r + .002, -W / 2], [r + .013, -W / 2], [r + .013, W / 2], [r + .002, W / 2], [r + .002, -W / 2]].map(p => new THREE.Vector2(...p)); P.push(paint(new THREE.LatheGeometry(pts, 28, Math.PI / 2, Math.PI).toNonIndexed().rotateX(Math.PI / 2).translate(0, h, z + k), WEB));
    for (const s of [-1, 1]) { box(s * (r + .0075), (h + low) / 2, z + k, .012, h - low + .01, W, WEB, 0, .003); box(s * (r + .010), low + .035, z + k, .03, .05, W + .02, EDGE); } box(r + .013, h + .01, z + k, .022, .075, W + .024, EDGE);
  }
  const G = mergeGeometries(P.map(g => { g.computeVertexNormals(); return g; })); G.setIndex([...Array(G.attributes.position.count).keys()]); G.computeBoundingSphere(); models.rack = { name: 'rack', G, L: [G], bones: [], e: 1 };
  return new Many(R, 'rack', 1);
}
