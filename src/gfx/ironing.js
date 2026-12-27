// The ironing board when nobody rides it: it stands at the snowboard hire, he shows it to the world in both hands, and from then on it hangs on his back beside Dennis.
// However it gets from one place to the next, it is seen on its way: out of the snow, from his back to his feet, to his lap in the lift, and back again.
import * as THREE from 'three'; import { sm } from './pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { sin, PI } = Math, v = (x, y, z) => new V3(x, y, z), UP = v(0, 1, 0), ONE = v(1, 1, 1);
// on his back, seen from his chest: beside Dennis and level with him, so that neither the two of them nor his arms, gills and tail touch it (tools/backcloud.mjs). The board's long side is up, its striped side looks back
const HANG = { p: v(.33, .20, -.50), turn: .22, lean: .03, s: .70 }, TIME = { back: .34, feet: .20, lap: .30, hands: .30 }, X = v(0, 0, 0), N = v(0, 0, 0), U = v(0, 0, 0);
const hang = (side, HANG) => { U.set(sin(HANG.lean) * side, 1, 0).normalize(); N.set(sin(HANG.turn) * side, 0, -1); N.addScaledVector(U, -N.dot(U)).normalize(); X.crossVectors(N, U); return new M4().compose(v(HANG.p.x * side, HANG.p.y, HANG.p.z), new Q4().setFromRotationMatrix(new M4().makeBasis(X, N, U)), ONE.clone().multiplyScalar(HANG.s)); };
const both = h => ({ 1: hang(1, h), [-1]: hang(-1, h) }), BACK = both(HANG), FEET = new M4().makeTranslation(0, -.045, 0), LAP = new M4().compose(v(0, .27, .20), new Q4().setFromAxisAngle(UP, PI / 2), ONE), HANDS = new M4().makeBasis(v(0, .87, .5), v(0, .5, -.87), v(1, 0, 0)).setPosition(0, 1.04, .37), GRIP = { L: v(-.10, .02, .34), R: v(-.10, .02, -.34) };
export class Ironing {
  // feet: where the board lies under him, at: how it hangs on his back, if not like the one from the snowboard hire
  constructor(hob, feet = FEET, at) { this.hob = hob; this.under = feet; this.worn = at ? both({ ...HANG, ...at }) : BACK; this.M = new M4(); this.rel = new M4(); this.mode = null; this.k = 1; this.side = 1; this.eye = v(0, 0, 0); this.scene = this.close = false; this.a = [v(0, 0, 0), new Q4(), v(1, 1, 1)]; this.b = [v(0, 0, 0), new Q4(), v(1, 1, 1)]; }
  target(mode, stand) { const B = this.hob.B; return mode === 'stand' ? T.copy(stand) : mode === 'back' ? T.multiplyMatrices(B.b.chest.w, this.worn[this.side]) : T.multiplyMatrices(B.root, mode === 'feet' ? this.under : mode === 'lap' ? LAP : HANDS); }
  // mode: stand, hands, feet, lap, back or null. Gives back where the board is, or null
  step(dt, mode, stand, scene) {
    const { hob, a, b } = this, root = hob.B.root; if (!mode) { this.mode = null; hob.load = 0; this.free(); return null; }
    // in play Dennis climbs up on the other side; a scene has told him which side to take, so there the board makes room
    // from close up and from in front there is only his face to look at, and a dark board behind his head would be in the way. That changes only where the film cuts
    const C = hob.R.cam.position, cut = this.scene !== !!scene || C.distanceToSquared(this.eye) > .3; this.eye.copy(C); this.scene = !!scene; if (!scene) this.close = false; else if (cut) { hob.B.at('head', X); N.copy(C).sub(X); U.set(0, 0, 1).transformDirection(root); this.close = N.length() < 3.4 && N.dot(U) > 0; }
    if (scene ? cut : (hob.pk || 0) < .02) this.side = scene && hob.pside === 1 ? -1 : 1; hob.load = mode === 'back' && !scene ? this.side : 0;
    if (mode !== this.mode) { const far = !this.mode || mode === 'stand'; if (!far) this.rel.copy(root).invert().multiply(this.M); this.k = far ? 1 : 0; this.mode = mode; if (mode !== 'hands') this.free(); }
    this.target(mode, stand); if (this.k < 1) { this.k = Math.min(1, this.k + dt / TIME[mode]); const k = sm(0, 1, this.k), h = sin(k * PI); F.multiplyMatrices(root, this.rel).decompose(...a); T.decompose(...b); a[0].lerp(b[0], k); a[0].y += h * (mode === 'feet' ? .10 : .32); a[1].slerp(b[1], k); a[2].lerp(b[2], k); T.compose(...a); }
    this.M.copy(T); if (mode === 'hands') { this.held = true; for (const s of 'LR') hob.reach(X.copy(GRIP[s]).applyMatrix4(T), s); } return T;
  }
  // the straps that hold it, once it hangs there: a matrix, or null
  strap(out) { return this.mode === 'back' && this.k >= 1 && !this.close ? out.copy(this.hob.B.b.chest.w).multiply(F.makeScale(this.side, 1, 1)) : null; }
  free() { if (this.held) { this.held = false; this.hob.reach(null); } }
}
const T = new M4(), F = new M4();
