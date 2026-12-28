// The quick way from the hill down to the harbor: a zip line from the top street over the steps, so that nobody walks back through what lies behind him. It slides like every other line
import * as THREE from 'three'; import { Line } from '../../gfx/line.js'; const V3 = THREE.Vector3;
const PTS = [[-141, 31.4, 23], [-130, 31.8, 22], [-120, 30.6, 21], [-111, 28.6, 20], [-103, 25.6, 20], [-95.5, 22.2, 20], [-84, 16, 20], [-74, 12.6, 20], [-66, 10.5, 20], [-60, 7.6, 20], [-53, 4.4, 20.5]];
export const LINE = new THREE.CatmullRomCurve3(PTS.map(p => new V3(...p)), false, 'centripetal').getSpacedPoints(60);
export default {
  id: 'downline', more: [{ k: 'rail', p: [0, 0, 0], pts: PTS, id: 'downhill', free: 1 }],
  make({ R }) { const l = new Line(R, LINE, LINE.filter((_, i) => i % 10 === 0)); return { tick(dt, G) { l.tick(G); }, leave() { l.dispose(); } }; },
};
