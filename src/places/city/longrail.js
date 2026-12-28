// The long rail from the toast shop back to the clock: down the middle of the avenue, where nobody drives, over the two streets it crosses, under the beam of the trains, to the tower's front door. It slides like every other rail of the city (grind.js). One line of points here gives the way as well as the drawing
import * as THREE from 'three'; import { Line } from '../../gfx/line.js';
const V3 = THREE.Vector3;
const WAY = [[42, 5.2, -241], [42, 5.6, -234], [42, 9.3, -218], [42, 9.1, -204], [42, 7.9, -190], [42, 7.7, -160], [42, 8, -136], [42, 9.3, -119], [42, 9.2, -102], [42, 8.3, -88], [44, 8.4, -70], [51, 8.4, -55.5], [60, 7.6, -45.2], [65, 7.2, -40.8], [75, 6.6, -35.5], [90, 6.1, -32]];
export const LINE = new THREE.CatmullRomCurve3(WAY.map(p => new V3(...p)), false, 'centripetal').getSpacedPoints(84);
// where it stands on a post: every fifth point and the end, not where somebody drives
const FEET = LINE.filter((p, i) => (i % 5 === 0 || i === LINE.length - 1) && !(p.z > -219 && p.z < -205) && !(p.z > -119 && p.z < -101) && !(p.x > 47 && p.x < 55.5));
export default {
  id: 'longrail', more: [{ k: 'grinds', more: true, p: [0, 0, 0], L: [['r', ...LINE.flatMap(p => p.toArray().map(v => +v.toFixed(3)))]] }],
  make({ R }) { const l = new Line(R, LINE, FEET); return { tick(dt, G) { l.tick(G); }, leave() { l.dispose(); } }; },
};
