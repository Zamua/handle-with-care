// How he hauls at something with the light out of his wrench (sim/pull.js, h.pull): what he held goes over his shoulder and the wrench comes back with that hand, he throws the light at the thing, plants his boots and leans back into it, heave after heave. Let go, he rocks back, and the wrench goes the way it came. On a board only his arms and shoulders do it
import { C, P, put } from './moves.js'; import { PULL } from '../sim/pull.js'; import { sm, mix, clamp, back, damp, wrap } from './pose.js';
const { sin, cos, atan2, hypot, min, max, PI } = Math;
// seconds after letting go: the light is back, the wrench goes over the shoulder, is away (what he held before comes back with the same hand), the arm is down
const OFF = { back: .22, over: .33, away: .38, end: .56 }, DRAWN = .07;
// the arm with the wrench: a round him (left is plus), e up, r how far out
const aim = (a, e, r, k = 0) => ({ ax: -sin(a) * cos(e) * r - .20, ay: sin(e) * r - .04, az: cos(a) * cos(e) * r, ex: .7, ey: -.5, ez: -.5, wx: PI / 2 - e, wy: -a, wz: 0, wf: 1, cu: 1, ab: 1, ku: .12 + k * .2, kf: .12 - k * .3 });
const OVER = { ax: .50, ay: .36, az: -.40, ex: .9, ey: -.3, ez: -.5, wx: -1.2, wy: -.25, wz: 0, wf: 1, ab: 1, cu: 1, ku: .35, kf: -.1 };
const WIND = P({ hx: -.03, hy: -.04, hz: -.04, rx: -.04, ry: -.30, sx: -.05, cx: -.08, cy: -.38, L: { fz: .10 } }), CAST = P({ hx: .02, hy: -.07, hz: .06, rx: .14, ry: .14, sx: .06, cx: .08, cy: .34, L: { fx: .03, fz: .24, fy: 0, fp: 0, fw: .15, fk: .35 }, R: { fx: .03, fz: -.14, fy: 0, fp: .25, fw: .5, fk: .3 } });
const BODY = s => P({ hx: 0, hy: -.13 - s * .06, hz: -.05 - s * .09, rx: -.12 - s * .20, ry: -.20 - s * .14, rz: 0, sx: -.02 - s * .05, cx: .04 - s * .10, cy: .10 - s * .30, nx: .12 + s * .12, L: { fx: .04, fz: .26, fy: 0, fp: -.04 - s * .12, fw: .15, fk: .45 }, R: { fx: .05, fz: -.20, fy: 0, fp: 0, fw: .75, fk: .5 } });
// the other way about: he leans into it from the back foot, the arm goes out straight, and every shove comes out of the legs
const SHOVE = s => P({ hx: 0, hy: -.20 + s * .03, hz: .06 + s * .17, rx: .26 + s * .26, ry: -.08 + s * .16, rz: 0, sx: .05 + s * .06, cx: .10 + s * .10, cy: -.12 + s * .30, nx: -.10 - s * .14, L: { fx: .05, fz: .30, fy: 0, fp: 0, fw: .12, fk: .7 }, R: { fx: .06, fz: -.42, fy: 0, fp: .30 + s * .20, fw: .5, fk: .3 } });
const RIDE = s => P({ cx: -.02 - s * .08, cy: .06 - s * .20 }), ROCK = P({ hy: -.07, hz: -.10, rx: -.20, cx: -.10, cy: -.20, nx: .10, L: { fz: .20, fp: -.22, ax: .60, ay: -.10, az: .30, cu: .1, sp: .8 }, R: { fz: -.24 } });
export class Haul {
  constructor() { this.q = null; this.st = null; this.t = 0; this.s = 0; this.a = this.e = 0; this.size = 1; this.two = 0; this.gave = false; }
  // is the wrench in his hand because of this
  get out() { return this.st === 'on' && (!this.kept || this.t > DRAWN) || this.st === 'off' && this.t < (this.kept ? OFF.away : 9); }
  // lays it over A. busy: he does something else with his hands now
  step(dt, h, hob, A, { ground, ride, mv, busy }) {
    const q = h.pull; if (q && q !== this.q) { this.kept = !(hob.tool === 'wrench' && !h.bare) || this.st === 'off' && this.kept; this.gun = hob.tool === 'gun' || this.st === 'off' && this.gun; this.q = q; this.st = 'on'; this.t = 0; this.s = 0; hob.ease(.09); }
    if (!q && this.q) { this.won = this.q.k > .9 && this.q.held; this.pushed = this.q.push; this.q = null; this.st = 'off'; this.t = 0; this.gave = false; hob.ease(.08); }
    this.two = 0; if (!this.st) return; this.t += dt; const t = this.t, on = this.st === 'on', stand = ground && !ride ? 1 - mv : 0;
    if (!on && (busy || t > OFF.end)) { this.st = null; hob.ease(.14); if (this.gun && hob.tool === 'wrench' && !busy) hob.use('gun'); return; }
    if (on) { hob.use('wrench'); const dx = q.p.x - h.pos.x, dz = q.p.z - h.pos.z; this.a = wrap(atan2(dx, dz) - h.yaw); this.e = clamp(atan2(q.p.y - h.pos.y - .8, hypot(dx, dz)), -.5, 1.1); }
    else if (this.gun && this.kept && !this.gave && t > OFF.away) { this.gave = true; hob.use('gun'); }
    // the chest turns as far as it can, the arm does the rest
    const a = clamp(this.a, -1.9, 1.5), e = this.e, tw = ride ? clamp(a, -.8, .8) : 0; this.s = damp(this.s, on && q.held ? q.s : 0, 22, dt); const s = this.s;
    if (on) {
      const w = sm(0, .08, t), c = back(clamp((t - .10) / (PULL.hit - .10))), g = sm(PULL.hit - .01, PULL.tight, t); put(A, WIND, w * stand); if (ride) A[C.cy] += tw * .6 * w; put(A, P({ R: OVER }), w);
      if (t > .10) { put(A, CAST, c * stand); put(A, P({ R: aim(a, e, .98) }), c); if (stand) put(A, P({ L: { ax: .50, ay: -.50, az: -.34, cu: .35 } }), c * stand); }
      if (g > 0) { put(A, q.push ? SHOVE(s) : BODY(s), g * stand); if (ride) for (const [i, v] of RIDE(s)) A[i] += v * g; const r = q.push ? mix(.62, 1, s) : mix(.84, .50, s); put(A, P({ R: aim(a, e * .8, r, s) }), g); if (stand) A[C.R.fy] += sin(g * PI) * .05 * stand; this.two = ride ? 0 : g * stand; }
      // the pull runs through his arms
      if (q.held) { const z = (.25 + .75 * s) * .016, T = q.t; A[C.R.ay] += sin(T * 53) * z; A[C.R.ax] += sin(T * 41 + 1) * z; A[C.cx] += sin(T * 47) * z * .4; }
      this.size = this.kept ? sm(DRAWN - .02, DRAWN + .06, t) : 1; return;
    }
    const f = 1 - sm(this.kept ? OFF.away : .16, this.kept ? OFF.end : .40, t), rock = sin(clamp(t / .36) * PI) * (this.pushed ? 0 : this.won ? 1 : .45) * stand; put(A, ROCK, rock); if (ride) A[C.cy] += tw * .6 * f;
    const up = this.kept ? sm(OFF.back - .02, OFF.over, t) : 0; put(A, P({ R: aim(a * (1 - up), e + .25 * sin(clamp(t / OFF.back) * PI), mix(.62, .5, up)) }), f * (1 - up)); if (up) put(A, P({ R: OVER }), f * up); this.size = this.kept ? 1 - sm(OFF.over - .02, OFF.away, t) : 1;
  }
}
