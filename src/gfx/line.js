// A rail or a zip line that no bake knows of: a round bar along points that lie close together, and thin posts with a foot under some of them. What slides on it is the place's business
import * as THREE from 'three'; import { Many, models } from './model.js'; import { made } from './fence.js';
const V3 = THREE.Vector3, UP = new V3(0, 1, 0), GOLD = [.86, .50, .07], IRON = [.10, .12, .16];
export class Line {
  constructor(R, points, feet) {
    const tube = (r, h, n) => new THREE.CylinderGeometry(r, r, h, n); if (!models.longrail) { made('longrail', [[tube(.075, 1, 10).rotateX(Math.PI / 2), GOLD]]); made('longpost', [[tube(.07, 1, 8).translate(0, -.5, 0), IRON]]); made('longfoot', [[tube(.24, .12, 12).translate(0, .06, 0), IRON]]); }
    this.P = points; this.F = feet; this.bar = new Many(R, 'longrail', points.length - 1, true, .01); this.post = new Many(R, 'longpost', feet.length, true, .01); this.foot = new Many(R, 'longfoot', feet.length, true, .01);
  }
  // once, as soon as there is ground to stand on
  tick(G) {
    if (this.set || !G) return; this.set = true; const { P, F, bar, post, foot } = this, m = new THREE.Matrix4(), q = new THREE.Quaternion(); for (const k of [bar, post, foot]) k.begin();
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1]; bar.add(m.lookAt(b, a, UP).scale(new V3(1, 1, a.distanceTo(b) * 1.02)).setPosition(a.clone().add(b).multiplyScalar(.5).setY((a.y + b.y) / 2 - .075))); }
    for (const p of F) { const h = G.ph.ray(new V3(p.x, p.y - .2, p.z), new V3(0, -1, 0), 20, true); if (!h) continue; post.add(m.compose(new V3(p.x, p.y - .1, p.z), q, new V3(1, p.y - .1 - h.p.y, 1))); foot.add(m.compose(new V3(p.x, h.p.y, p.z), q, new V3(1, 1, 1))); }
    for (const k of [bar, post, foot]) k.end();
  }
  dispose() { for (const k of [this.bar, this.post, this.foot]) k.dispose(); }
}
