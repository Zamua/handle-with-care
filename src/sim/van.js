// The yellow van as something solid, in every place: he can climb its bonnet, stand on the roof and walk over the rack. Measured from the model (bake/van.py), z to the front
import * as THREE from 'three'; import { Mover } from './phys.js';
const TOP = 2.05, OUT = [[-2.12, 0], [-2.12, TOP], [.9, TOP], [1.2, 1.87], [1.62, 1.23], [2, 1.1], [2.2, .6], [2.2, 0]];
// boxes: x, y, z from and to. The rack, the poles on it, the spool, the toolbox, a barrel on each side
const ON = [[-.85, TOP, -2.1, .85, 2.14, .85], [-.75, TOP, -2, -.3, 2.24, .6], [-.3, TOP, -.85, .25, 2.3, -.5], [-.25, TOP, .05, .25, 2.31, .55], [.95, 0, -2.05, 1.26, 1.05, -.9], [-1.26, 0, -2.05, -.95, 1.05, -.9]];
// tilt: nose down and leaning over, in radians, where it does not stand level
// gap: how far a wall stands from the middle of it on its left (x > 0). What lies between is filled, or he could get wedged behind it
export function solidVan(gap, tilt) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(OUT.map(p => new THREE.Vector2(...p))), { depth: 1.9, bevelEnabled: false }).translate(0, 0, -.95).rotateY(-Math.PI / 2), P = [...(g.index ? g.toNonIndexed() : g).attributes.position.array];
  for (const [x0, y0, z0, x1, y1, z1] of gap ? [...ON, [.9, 0, -2.12, gap, TOP, 2.2]] : ON) P.push(...new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed().attributes.position.array);
  if (tilt) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt[0], 0, tilt[1], 'YXZ')), p = new THREE.Vector3(); for (let i = 0; i < P.length; i += 3) p.fromArray(P, i).applyQuaternion(q).toArray(P, i); }
  for (let i = 1; i < P.length; i += 3) P[i] -= TOP; const m = new Mover('van', 1.9, TOP, 4.3, 3, P); m.tilt = tilt; return m;
}
// p: the ground under it, as it is drawn
export const parkVan = (m, x, y, z, yaw) => { m.pos.set(x, y + TOP, z); m.yaw = yaw; return m; };
