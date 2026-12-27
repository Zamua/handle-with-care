// Gordon Stowe, wherever he turns up: body from his Voice, face from his Face, and feelers, claws and legs that never quite stand still.
import { Body } from './model.js'; import { Voice } from './voice.js'; import { Face } from './face.js'; import { eu, damp, Spring } from './pose.js'; const { sin, cos, abs, max, min, hypot, PI } = Math;
export class Stowe {
  constructor(R) { this.B = new Body(R, 'stowe'); this.V = new Voice('stowe'); this.F = new Face(this.B.b, { k: 1.7, s: 2.1, wide: .46, brow: .8, sit: -.004 }); this.T = 0; this.claw = 0; this.feel = new Spring(60, 5); }
  // up: he hangs in the beam. tape: he measures. mood: his face while nobody speaks, see face.js. look: turn of the head on top
  step(dt, ui, { up = 0, tape, mood, look = 0 } = {}) {
    const T = this.T += dt, j = this.B.b, V = this.V, E = (n, x, y = 0, z = 0) => j[n] && eu(j[n].q, x, y, z); V.step(dt, ui); this.F.rest = up ? 'wide' : mood; this.F.step(dt, ui, 'stowe', V); const bt = V.beat.x; this.feel.step(bt * .5 - V.up * .8, dt); this.look = damp(this.look || 0, look, 5, dt);
    // he scuttles: the way he covers drives the legs, three down and three up, and the shell sways behind
    const m = this.B.root.elements, dx = m[12] - (this.x ?? m[12]), dz = m[14] - (this.z ?? m[14]), d = hypot(dx, dz), on = d < .6 && dt > 0; this.x = m[12]; this.z = m[14]; this.v = damp(this.v || 0, on ? d / dt : 0, 14, dt); this.ph = ((this.ph || 0) + (on ? d : 0) / .62) % 1; const go = min(1, this.v / 1.1), l = hypot(m[8], m[10]) || 1; if (on && d > 1e-4) { this.fz = damp(this.fz || 0, (dx * m[8] + dz * m[10]) / l / d, 12, dt); this.fx = damp(this.fx || 0, (dx * m[10] - dz * m[8]) / l / d, 12, dt); } const fz = (this.fz || 0) * go, fx = (this.fx || 0) * go, W = this.ph * PI * 2; if (j.chest) j.chest.o.y = abs(sin(W)) * .045 * go;
    E('chest', fz * .14 + sin(T * 1.6) * .03 + V.lean * .16 - V.up * .10 + bt * .10 + (tape ? .5 : 0), sin(T * .8) * .06 + V.turn * .55 + (V.L - V.R) * -.10 + this.look * .3, V.tilt * .6 - fx * .12 + sin(W) * .05 * go); E('head', bt * .22 + V.nod * .16 - V.up * .10 - (tape ? .25 : 0) - min(this.F.wide, this.F.m[0] * this.F.k) * .38, sin(T * .7) * .10 + V.turn * .7 + this.look * .7, sin(T * 1.1) * .03 + V.tilt * 1.4); E('shell', sin(T * 1.6) * .02 - bt * .05 - abs(cos(W)) * .07 * go, sin(W) * .06 * go, -V.tilt * .4 - sin(W - .7) * .10 * go);
    for (const [n, x] of [['L', 1], ['R', -1]]) {
      const e = x > 0 ? V.L : V.R, w = up ? .8 : 0; E('eye' + n, sin(T * 1.3 + x) * .08 - V.up * .35 - bt * .3 + this.F.f.up * -.10, sin(T * .9 + x) * .12 + V.turn * .3, x * (V.up * -.2 - this.F.f.up * .10 + this.F.f.in * .12));
      E('arm' + n, -.20 + sin(T * 1.7 + x) * .05 - e * .6 - bt * .5 * e + (tape ? .5 : 0) - w * (.5 + sin(T * 5 + x * 2) * .3), x * e * .26, x * (.05 + e * .36 + w * .4)); E('fore' + n, -e * .42 - bt * .4 * e - w * .3, x * e * .35); E('claw' + n, sin(T * 1.9 + x) * .08 - e * .5 + bt * .8 * e, 0, x * e * .4); E('pinch' + n, 0, x * -max(0, e * .35 * abs(sin(T * 4)) + bt * .3 + w * .3 * abs(sin(T * 9 + x))));
      E('palp' + n, sin(T * 5 + x) * .12 + V.mouth * .30, x * V.mouth * .25, sin(T * 4.1 + x) * .10); E('feel' + n, sin(T * 1.4 + x) * .12 + this.feel.x * .35, sin(T * 1.1 + x * 2) * .16, x * this.feel.x * -.15);
      for (let i = 0; i < 3; i++) { const w = W + ((i + (x > 0 ? 0 : 1)) % 2) * PI, up = max(0, sin(w)) * go, sw = -cos(w); E(`leg${i}${n}`, 0, -x * sw * .55 * fz, up * .55 * x + sw * .32 * fx + sin(T * 2 + i * 1.3 + x) * .03 * (up ? 8 : 1) - V.turn * .12 + max(0, sin(T * 7 + i * 2.1 + x * 1.5)) * abs(V.toT - V.turn) * .5 * x); }
    }
    this.B.flush();
  }
}
