// His wrench as a lamp: he holds it up and the light in its head shines. set(arm, glow) says how far he lifts it and how bright it is, both 0 to 1; a scene or a dark place does that.
import * as THREE from 'three'; import { P } from './moves.js'; import { models } from './model.js';
const { min, max, sin, exp } = Math, UP = P({ R: { ax: .42, ay: .62, az: .42, ex: .9, ey: -.6, ez: .1, wx: .10, wz: -.12, wf: 1, cu: 1, ci: 0, sp: 0, ku: .25, kf: .1 } }), COL = '#9fe0ff', BLUE = [.09, .66, 1], WHITE = [.80, .97, 1];
export class Torch {
  constructor() { this.to = this.arm = this.up = this.glow = this.bright = 0; this.busy = 0; this.at = new THREE.Vector3(); }
  set(arm, glow = arm) { this.to = arm; this.bright = glow; }
  off() { this.set(0); this.up = this.arm = this.glow = 0; }
  // is the wrench in his hand because of the light
  get held() { return this.up > .02; }
  // the arm, laid over whatever the rest of him does. With a weapon out, or while the wrench is at work, it has to wait
  pose(A, hob, h, m, dt) {
    const work = m || h.hook || h.turn || h.pull || h.dead || h.rail || h.cling || hob.aim > .1 || hob.shotT > 0; this.busy = work ? .7 : max(0, this.busy - dt); const on = this.to > 0 && !this.busy; if (on && hob.tool === 'gun' && !hob.free) hob.use('wrench');
    this.up += ((on ? this.to : 0) - this.up) * (1 - exp(-dt * (work ? 22 : 7))); if (this.up < .004) this.up = 0; const k = this.up * this.up * (3 - 2 * this.up); if (k > 0) for (const [i, v] of UP) A[i] += (v - A[i]) * k;
  }
  // the light itself, the fourth of the lamps that stay (a scene has the first three)
  shine(dt, hob, fx) {
    this.glow += (this.bright - this.glow) * (1 - exp(-dt * 9)); const g = this.glow, c = hob.crank, p = this.at; if (g < .004) { this.glow = 0; return; } this.t = (this.t || 0) + dt; const f = g * (1 + sin(this.t * 7.3) * .02 + sin(this.t * 17.1) * .015);
    if (c.on) p.set(...(models.crank.muzzle || [0, .55, .1])).multiplyScalar(c.mesh.scale.x).applyQuaternion(c.mesh.quaternion).add(c.mesh.position); else p.setFromMatrixPosition(hob.b.handR.w); if (c.on) { fx.p({ x: p.x, y: p.y, z: p.z, now: 1, life: 1, s0: .46, s1: .46, c: BLUE, k: 1.1 * f, kind: 9, pow: .01 }); fx.p({ x: p.x, y: p.y, z: p.z, now: 1, life: 1, s0: .16, s1: .16, c: WHITE, k: 5 * f, kind: 0, pow: .01 }); }
    p.y += .25; fx.fill(3, p, COL, 12, .75 * f);
  }
}
