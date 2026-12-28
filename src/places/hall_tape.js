// The fence of parcel tape round the Stacker's square: it comes up out of the floor when the fight begins and goes down again after it. He is held just inside it (arena in hall.js), so what stops him can be seen
import * as THREE from 'three'; import { Many } from '../gfx/model.js'; import { made } from '../gfx/fence.js'; import { RING } from './stacker_moves.js';
const V3 = THREE.Vector3, { sin, cos, PI, min, max } = Math, YELLOW = [.95, .60, .05], BLACK = [.05, .05, .06], IRON = [.14, .16, .20], H = 2.5, X0 = 532, Y0 = 4, WALL = 550.4, R1 = RING + .5, N = 40;
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), pole = (r, h, y, n = 10) => new THREE.CylinderGeometry(r, r, h, n).translate(0, y, 0);
export class Tape {
  constructor(R) {
    made('tapepost', [[new THREE.CylinderGeometry(.26, .32, .14, 14).translate(0, .07, 0), IRON], ...Array.from({ length: 8 }, (_, i) => [pole(.075, .3, .14 + .15 + i * .3), i % 2 ? BLACK : YELLOW]), [pole(.1, .1, H + .06), IRON]]);
    made('tapeband', Array.from({ length: 12 }, (_, i) => [box(.03, .17, 1 / 12, 0, 0, (i + .5) / 12 - .5), i % 2 ? BLACK : YELLOW]));
    // no post where the big door stands: there its wall is the end
    const P = Array.from({ length: N }, (_, i) => { const w = i / N * 2 * PI; return new V3(X0 + cos(w) * R1, Y0, sin(w) * R1); }), ok = p => p.x < WALL; this.P = P.filter(ok); this.B = []; const wall = Math.sqrt(R1 * R1 - (WALL - X0) ** 2);
    P.forEach((p, i) => { const q = P[(i + 1) % N]; if (ok(p) && ok(q)) this.B.push([p, q]); else if (ok(p) || ok(q)) { const e = ok(p) ? p : q; this.B.push([e, new V3(WALL, Y0, Math.sign(e.z) * wall)]); } });
    this.post = new Many(R, 'tapepost', this.P.length, true, .01); this.band = new Many(R, 'tapeband', this.B.length * 2, true, .01); this.k = 0; this.was = -1; this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.s = new V3(); this.a = new V3(); this.b = new V3(); this.up = new V3(0, 1, 0);
  }
  // on: up or down. still: at once, for scenes. load: drawn once while the place loads
  step(dt, on, still, load, fx, T) {
    this.k = load ? 1 : still ? (on ? 1 : 0) : on ? min(1, this.k + dt * 1.6) : max(0, this.k - dt * 1.6); const { k, post, band, m, q, a, b, s } = this, y = -(H + .3) * (1 - k * k * (3 - 2 * k));
    if (k !== this.was) { this.was = k; post.begin(); band.begin(); if (k > 0) { for (const p of this.P) post.add(m.compose(a.copy(p).setY(p.y + y), q.identity(), s.set(1, 1, 1))); for (const [p, r] of this.B) for (const h of [.95, 1.95]) { a.copy(p); b.copy(r); const l = a.distanceTo(b); band.add(m.lookAt(b, a, this.up).scale(s.set(1, 1, l)).setPosition(a.add(b).multiplyScalar(.5).setY(Y0 + h + y))); } } post.end(); band.end(); }
    if (k === 1 && !load) for (let i = 0; i < this.P.length; i += 2) if ((T * 1.4 + i * .13) % 1 < .5) fx.flash(a.copy(this.P[i]).setY(Y0 + H + .2), .5, '#ffb03a', .05);
  }
  dispose() { this.post.dispose(); this.band.dispose(); }
}
