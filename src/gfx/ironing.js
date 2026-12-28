// The ironing board when nobody rides it: it stands at the snowboard hire, he shows it to the world in both hands, and from then on it hangs on his back beside Dennis.
// However it gets from one place to the next, it is seen on its way: out of the snow, from his back to his feet, to his lap in the lift, and back again.
import * as THREE from 'three'; import { sm } from './pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { sin, cos, PI } = Math, v = (x, y, z) => new V3(x, y, z), UP = v(0, 1, 0), ONE = v(1, 1, 1);
// on his back, seen from his chest: flat against it and slantwise, from one shoulder to the other hip, its striped side out. Dennis hangs across it on the outside, so that the two of them make a cross and each has room (dev/slung.mjs). p: its middle, turn: how far its nose leans to the shoulder, lean: how far the nose leans away from his head
// den: Dennis on it, seen from where he hangs without it: to the side, up, out, and how far he leans the other way
export const HANG = { p: v(.04, -.05, -.15), turn: .80, lean: -.10, s: .58, den: [0, 0, .05, .80], peek: [.07, .09, 0], high: .19, arm: .9, hand: 0, elbow: 0, low: .08 }, TIME = { back: .34, feet: .20, lap: .30, hands: .30 }, X = v(0, 0, 0), N = v(0, 0, 0), U = v(0, 0, 0), S = v(1, 1, 1);
// tuck: 0 to 1, rolled up into a ball: then it lies straight across, or its ends would dig into the ground
export const hang = (side, tuck, out) => { const a = HANG.turn + (PI / 2 - HANG.turn) * tuck; U.set(sin(a) * side, cos(a), -Math.tan(HANG.lean) * (1 - tuck)).normalize(); N.set(0, 0, -1).addScaledVector(U, U.z).normalize(); X.crossVectors(N, U); return out.makeBasis(X, N, U).scale(S.setScalar(HANG.s)).setPosition(HANG.p.x * side, HANG.p.y - HANG.low * tuck, HANG.p.z); };
// the board as rows of balls, for his gills and his tail to keep off
export const BALLS = []; for (let z = -.72; z < .80; z += .13) for (const x of z > .6 || z < -.6 ? [0] : [-.13, 0, .13]) BALLS.push({ c: v(x, .02, z), r: .085 });
// the end of Dennis's strap stands off Hob's jacket and would come through the board: under the board it lies flat. Only when that changes his skin is sent to the card again
let strap = null; const stub = (hob, on) => {
  const M = hob.B?.M; if (!M || on === !!strap?.on) return; const P = M.G.attributes.position; if (strap?.P !== P) { const { bi, bw } = M.G.attributes, c = M.bones.findIndex(b => b.n === 'chest'); strap = { P, on: false, at: [] }; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (z < -.16 && z > -.22 && x > -.13 && x < -.03 && y > .60 && y < .70 && bi.array[i * 4] === c && bw.array[i * 4] > 250) strap.at.push([i, z]); } }
  strap.on = on; for (const [i, z] of strap.at) P.setZ(i, on ? -.158 : z); P.needsUpdate = true;
};
const FEET = new M4().makeTranslation(0, -.045, 0), LAP = new M4().compose(v(0, .27, .20), new Q4().setFromAxisAngle(UP, PI / 2), ONE), HANDS = new M4().makeBasis(v(0, .87, .5), v(0, .5, -.87), v(1, 0, 0)).setPosition(0, 1.04, .37), GRIP = { L: v(-.10, .02, .34), R: v(-.10, .02, -.34) };
export class Ironing {
  // feet: where the board lies under him
  constructor(hob, feet = FEET) { this.hob = hob; this.under = feet; this.M = new M4(); this.at = new M4(); this.rel = new M4(); this.mode = null; this.k = 1; this.side = 1; this.eye = v(0, 0, 0); this.scene = this.close = false; this.a = [v(0, 0, 0), new Q4(), v(1, 1, 1)]; this.b = [v(0, 0, 0), new Q4(), v(1, 1, 1)]; }
  target(mode, stand) { const B = this.hob.B; return mode === 'stand' ? T.copy(stand) : mode === 'back' ? T.multiplyMatrices(B.b.chest.w, hang(this.side, this.hob.tuck || 0, this.at)) : T.multiplyMatrices(B.root, mode === 'feet' ? this.under : mode === 'lap' ? LAP : HANDS); }
  // mode: stand, hands, feet, lap, back or null. Gives back where the board is, or null
  step(dt, mode, stand, scene) {
    const { hob, a, b } = this, root = hob.B.root; hob.slung = mode === 'back' ? this : null; stub(hob, !!hob.slung); if (!mode) { this.mode = null; hob.load = 0; this.free(); return null; }
    // in play Dennis climbs up on the other side; a scene has told him which side to take, so there the board makes room
    // from close up and from in front there is only his face to look at, and a dark board behind his head would be in the way. That changes only where the film cuts
    const C = hob.R.cam.position, cut = this.scene !== !!scene || C.distanceToSquared(this.eye) > .3; this.eye.copy(C); this.scene = !!scene; if (!scene) this.close = false; else if (cut) { hob.B.at('head', X); N.copy(C).sub(X); U.set(0, 0, 1).transformDirection(root); this.close = N.length() < 3.4 && N.dot(U) > 0; }
    if (scene ? cut : (hob.pk || 0) < .02) this.side = scene && hob.pside === 1 ? -1 : 1; hob.load = mode === 'back' && !scene ? this.side : 0;
    if (mode !== this.mode) { const far = !this.mode || mode === 'stand'; if (!far) this.rel.copy(root).invert().multiply(this.M); this.k = far ? 1 : 0; this.mode = mode; if (mode !== 'hands') this.free(); }
    this.target(mode, stand); if (this.k < 1) { this.k = Math.min(1, this.k + dt / TIME[mode]); const k = sm(0, 1, this.k), h = sin(k * PI); F.multiplyMatrices(root, this.rel).decompose(...a); T.decompose(...b); a[0].lerp(b[0], k); a[0].y += h * (mode === 'feet' ? .10 : .32); a[1].slerp(b[1], k); a[2].lerp(b[2], k); T.compose(...a); }
    this.M.copy(T); if (mode === 'hands') { this.held = true; for (const s of 'LR') hob.reach(X.copy(GRIP[s]).applyMatrix4(T), s); } return T;
  }
  // the place is left: the board stays behind
  leave() { if (this.hob) this.step(0, null); } // at the very start the place is built once before he is there
  free() { if (this.held) { this.held = false; this.hob.reach(null); } }
}
const T = new M4(), F = new M4();
