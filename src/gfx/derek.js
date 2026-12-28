// Derek, wherever he turns up: on his own foot (level nine and after), or on Mr Stowe's shell, where he is taken for a flower
import * as THREE from 'three'; import { Body } from './model.js'; import { Voice } from './voice.js'; import { Face } from './face.js'; import { eu, damp, Spring } from './pose.js'; const { sin, cos, PI } = Math, LID = new THREE.Quaternion();
// a sea anemone: sways all the time like something in the water, speaks slowly, and his ten arms follow late
export class Derek {
  constructor(R) { this.B = new Body(R, 'derek'); this.V = new Voice('derek'); this.F = new Face(this.B.b, { k: .8, s: .8, wide: .30 }); this.T = 0; this.lag = [new Spring(18, 3.4), new Spring(18, 3.4)]; this.look = 0; }
  step(dt, ui, { look = 0, hurry = 0, bow = 0, mood, shut = 0 } = {}) {
    const T = this.T += dt, b = this.B.b, V = this.V, E = (n, x, y = 0, z = 0) => eu(b[n].q, x, y, z); V.step(dt, ui); this.F.rest = mood; this.F.step(dt, ui, 'derek', V); this.look = damp(this.look, look, 3, dt); const s = sin(T * (.9 + hurry * 3)), c = cos(T * (.7 + hurry * 2.4)), n = V.nod * .5 + V.beat.x * .10, sx = this.lag[0].step(n + bow, dt), sz = this.lag[1].step(s * .10 + V.tilt * .5, dt);
    E('stalk1', c * .03 + bow * .10 + hurry * .16, this.look * .2, s * .05); E('stalk2', n * .5 + bow * .45 - hurry * .10, this.look * .3, sin(T * .9 - .7) * .06); E('head', n * .7 + bow * .35 + sin(T * 1.3) * .015, this.look * .5 + V.turn * .35, V.tilt * .7 + sin(T * .9 - 1.4) * .05); E('tie', -n * .3, 0, sin(T * 1.1) * .04);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + .16, w = sin(T * 1.25 - a * 1.4) * .16 + V.mouth * .10 * sin(T * 9 + i), o = .06 + .10 * sin(T * .6 + i * 2.2) + V.up * .25; E('t' + i, cos(a) * (w + o) - sx * .55, 0, -sin(a) * (w + o) - sz * .9); }
    if (shut) for (const n of ['lidL', 'lidR']) b[n].q.slerp(eu(LID, 1.25), shut); this.B.flush();
  }
}
// on the shell: he dozes, and looks up when he is called or says something himself. place: over the joint of the shell, in Stowe's own measure
const AT = new THREE.Vector3(0, .50, -.10), Q = new THREE.Quaternion(), S = new THREE.Vector3(), M = new THREE.Matrix4();
export class Rider {
  constructor(R) { this.D = new Derek(R); this.shut = 1; this.T = 0; }
  get on() { return this.D.B.on; } set on(v) { this.D.B.on = v; }
  // called: his name is being said
  step(dt, ui, shell, { called } = {}) { const T = this.T += dt, B = this.D.B, mine = !!ui.sp && ui.who === 'derek'; this.shut = damp(this.shut, called || mine || this.awake ? 0 : 1, called || mine ? 9 : 2.5, dt); B.root.copy(shell.w).multiply(M.compose(AT, eu(Q, sin(T * 1.2) * .04, 0, sin(T * .9) * .05), S.setScalar(.52 / (B.M.e || .6)))); this.D.step(dt, ui, { shut: this.shut }); }
  dispose() { this.D.B.dispose(); }
}
