// The long rail from the toast shop back to the clock: down the middle of the avenue, where nobody drives, over the two streets it crosses, under the beam of the trains, to the tower's front door. It slides like every other rail of the city (grind.js). One line of points here gives the way as well as the drawing
import * as THREE from 'three'; import { Many, models } from '../../gfx/model.js'; import { made } from '../../gfx/fence.js';
const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
const WAY = [[42, 5.2, -241], [42, 5.6, -234], [42, 9.3, -218], [42, 9.1, -204], [42, 7.9, -190], [42, 7.7, -160], [42, 8, -136], [42, 9.3, -119], [42, 9.2, -102], [42, 8.3, -88], [44, 8.4, -70], [51, 8.4, -55.5], [60, 7.6, -45.2], [65, 7.2, -40.8], [75, 6.6, -35.5], [90, 6.1, -32]];
export const LINE = new THREE.CatmullRomCurve3(WAY.map(p => new V3(...p)), false, 'centripetal').getSpacedPoints(84);
// where it stands on a post: every fifth point, not where somebody drives
const FEET = LINE.filter((p, i) => i % 5 === 0 && !(p.z > -219 && p.z < -205) && !(p.z > -119 && p.z < -101) && !(p.x > 47 && p.x < 55.5));
export default {
  id: 'longrail', more: [{ k: 'grinds', more: true, p: [0, 0, 0], L: [['r', ...LINE.flatMap(p => p.toArray().map(v => +v.toFixed(3)))]] }],
  make(X) {
    const { R } = X, m = new THREE.Matrix4(), q = new THREE.Quaternion(), tube = (r, h, n) => new THREE.CylinderGeometry(r, r, h, n), GOLD = [.86, .50, .07], IRON = [.10, .12, .16]; if (!models.longrail) { made('longrail', [[tube(.075, 1, 10).rotateX(Math.PI / 2), GOLD]]); made('longpost', [[tube(.07, 1, 8).translate(0, -.5, 0), IRON]]); made('longfoot', [[tube(.24, .12, 12).translate(0, .06, 0), IRON]]); }
    const n = LINE.length - 1, bar = new Many(R, 'longrail', n, true, .01), post = new Many(R, 'longpost', FEET.length, true, .01), foot = new Many(R, 'longfoot', FEET.length, true, .01); let set = false;
    return {
      leave() { for (const k of [bar, post, foot]) k.dispose(); },
      tick(dt, G) {
        if (set || !G) return; set = true; bar.begin(); post.begin(); foot.begin();
        for (let i = 0; i < n; i++) { const a = LINE[i], b = LINE[i + 1], l = a.distanceTo(b); bar.add(m.lookAt(b, a, UP).scale(new V3(1, 1, l * 1.02)).setPosition(a.clone().add(b).multiplyScalar(.5).setY((a.y + b.y) / 2 - .075))); }
        for (const p of FEET) { const h = G.ph.ray(new V3(p.x, p.y - .2, p.z), new V3(0, -1, 0), 20, true), y = h ? h.p.y : 4; post.add(m.compose(new V3(p.x, p.y - .1, p.z), q.identity(), new V3(1, p.y - .1 - y, 1))); foot.add(m.compose(new V3(p.x, y, p.z), q, new V3(1, 1, 1))); }
        bar.end(); post.end(); foot.end();
      },
    };
  },
};
