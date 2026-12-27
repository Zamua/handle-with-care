// Gordon Stowe, wherever he turns up: body from his Voice, face from his Face, feelers and claws that never quite stand still, and six legs that carry him (legs.js).
import { Body } from './model.js'; import { Voice } from './voice.js'; import { Face } from './face.js'; import { eu, damp, Spring } from './pose.js'; import { Legs } from './legs.js'; const { sin, cos, abs, max, min, PI } = Math;
export class Stowe {
  constructor(R, name = 'stowe') { this.B = new Body(R, name); this.V = new Voice('stowe'); this.F = new Face(this.B.b, { k: 1.7, s: 2.1, wide: .46, brow: .8, sit: -.004 }); this.T = 0; this.claw = 0; this.feel = new Spring(60, 5); this.G = new Legs(this.B); this.lag = new Spring(24, 5); this.sway = new Spring(24, 5); }
  // up: he hangs in the beam. tape: he measures. mood: his face while nobody speaks, see face.js. look: turn of the head on top. ride: the floor under him moves. tuck: under 1 he stands with his legs drawn in. onstep(place, how hard): a shoe comes down
  step(dt, ui, { up = 0, tape, mood, look = 0, ride, tuck } = {}) {
    const T = this.T += dt, j = this.B.b, V = this.V, E = (n, x, y = 0, z = 0) => j[n] && eu(j[n].q, x, y, z); V.step(dt, ui); this.F.rest = up ? 'wide' : mood; this.F.step(dt, ui, 'stowe', V); const bt = V.beat.x; this.feel.step(bt * .5 - V.up * .8, dt); this.look = damp(this.look || 0, look, 5, dt);
    // the way he covers drives the legs; the body rides on them, and shell, arms and feelers come after
    const G = this.G; G.tap = this.onstep; G.before(dt, { up, ride, tuck, cross: mood === 'cross' && V.on < .1 }); const go = G.go, run = G.run, fz = G.fz, fx = G.fx, W = G.W; this.lag.step(max(-3, min(3, G.az)) * .05, dt); this.sway.step(-G.roll.x * 1.1 - G.turn * .05, dt); const lz = max(-.2, min(.2, this.lag.x)), lx = max(-.2, min(.2, this.sway.x));
    E('chest', fz * run * .12 - go * .05 + lz * .35 + sin(T * 1.6) * .03 + V.lean * .16 - V.up * .10 + bt * .10 + (tape ? .5 : 0), sin(T * .8) * .06 + V.turn * .55 + (V.L - V.R) * -.10 + this.look * .3, V.tilt * .6 - fx * .06 - G.roll.x * .55); E('head', bt * .22 + V.nod * .16 - V.up * .10 - (tape ? .25 : 0) - min(this.F.wide, this.F.m[0] * this.F.k) * .38 + go * .04 - fz * run * .10 - lz * .25, sin(T * .7) * .10 + V.turn * .7 + G.turn * .10 + this.look * .7, sin(T * 1.1) * .03 + V.tilt * 1.4 - G.roll.x * .45); E('shell', sin(T * 1.6) * .02 - bt * .05 - lz * .8, sin(W - .9) * .03 * go - G.turn * .05, -V.tilt * .4 + lx);
    for (const [n, x] of [['L', 1], ['R', -1]]) {
      const e = x > 0 ? V.L : V.R, w = up ? .8 : 0, aw = go * (1 - e), sw = sin(W + (x > 0 ? 0 : PI)); E('eye' + n, sin(T * 1.3 + x) * .08 - V.up * .35 - bt * .3 + this.F.f.up * -.10, sin(T * .9 + x) * .12 + V.turn * .3, x * (V.up * -.2 - this.F.f.up * .10 + this.F.f.in * .12));
      E('arm' + n, -.20 + sin(T * 1.7 + x) * .05 - e * .6 - bt * .5 * e + (tape ? .5 : 0) - w * (.5 + sin(T * 5 + x * 2) * .3) + aw * .10 + sw * .05 * aw, x * (e * .26 - aw * .20), x * (.05 + e * .36 + w * .4)); E('fore' + n, -e * .42 - bt * .4 * e - w * .3 - aw * .34 + sw * .05 * aw, x * (e * .35 - aw * .55)); E('claw' + n, sin(T * 1.9 + x) * .08 - e * .5 + bt * .8 * e, 0, x * e * .4); E('pinch' + n, 0, x * -max(0, e * .35 * abs(sin(T * 4)) + bt * .3 + w * .3 * abs(sin(T * 9 + x))));
      E('palp' + n, sin(T * 5 + x) * .12 + V.mouth * .30, x * V.mouth * .25, sin(T * 4.1 + x) * .10); E('feel' + n, sin(T * 1.4 + x) * .12 + this.feel.x * .35 - lz * 1.2 - run * .3 + sin(W - 1.6) * .05 * go, sin(T * 1.1 + x * 2) * .16, x * this.feel.x * -.15);
    }
    G.after(); this.B.flush();
  }
}
