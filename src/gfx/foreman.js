// How the Foreman moves: a crane that walks on its fists like a gorilla, with other people's houses on its back. The rules of the fight are in src/sim/foes.js, this only shows them.
// Fists and feet are planted on the ground and only leave it in steps (gait); the body takes its sway, roll, twist and bob from which of them carry it. On top of that lie the moves of the fight (CLIPS): what the
// pelvis, the spine, the head and the fists do over time. The spine comes a little after the pelvis and the head after the spine, so nothing starts or stops all at once.
// Places are in the body's own space: x to his left, z forward. Turns: + pitch bows, + yaw turns to his left, + roll lifts his left side.
import * as THREE from 'three'; import { eu, damp, clamp, sm, mix, reach, curve, Spring, wrap } from './pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, PI, max, min, random, hypot, exp } = Math, v = (x, y, z) => new V3(x, y, z), rnd = (a, b) => a + random() * (b - a), UP = v(0, 1, 0), ONE = v(1, 1, 1);
const qa = new Q4(), qb = new Q4(), qc = new Q4(), a = new V3(), b0 = new V3(), b1 = new V3(), P0 = new V3(), W0 = new V3();
const FLOOR = { fist: 1.85, grab: 1.75, footL: .42, footR: .42 };
// where fists and feet rest: fist (his right), grab (his left), feet. walk, run: when in a stride each of them comes down. Walking, a foot is followed by the fist across from it; running, both fists land and then both feet
const REST = [{ n: 'fist', x: -3.75, z: 2.75, walk: .12, run: 0 }, { n: 'grab', x: 4.0, z: 2.95, walk: .62, run: .12 }, { n: 'footL', x: 1.85, z: -1.65, walk: 0, run: .50 }, { n: 'footR', x: -1.85, z: -1.65, walk: .5, run: .60 }];
const LIE = [-.62, -.6, .45, 0, 0, .55, .05, .06, -.42, .12, .05], SPREAD = { fist: [-1.6, 1.8], grab: [1.7, 2.2], footL: [.5, -.6], footR: [-.5, -.6] };
const WAIST = v(0, 4.15, -.90), BASE = [-.42, 0, .02, 0, 0, -.06, 0, 0, 0, 0, .05];
// ---- the moves. body: time, pelvis up, forward, pitch, yaw, roll, spine pitch, yaw, roll, head pitch, yaw, jaw. fist, grab: [leaves the ground, comes down, [time, on the chest (1) or in the body's space (0), x, y, z]...]
const CLIPS = {
  // up on his hind legs, and down with both fists
  stamp: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.20, -.42, -.20, .10, 0, 0, .18, 0, 0, -.10, 0, .1], [.52, .55, -.05, -.38, .05, .02, -.40, .06, .03, -.05, 0, .6], [.74, .74, -.05, -.44, .03, 0, -.50, .04, 0, -.28, 0, 1.1], [.86, .50, .30, -.22, 0, 0, -.42, 0, 0, -.10, 0, .9], [.95, -.40, .62, .24, 0, 0, .26, 0, 0, .10, 0, .3], [1.04, -.66, .60, .28, 0, 0, .38, 0, 0, .22, 0, .2], [1.40, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .1]],
    fist: [[.20, .95, [.20, 0, -3.75, 1.85, 2.9], [.36, .3, -4.5, 4.3, 2.0], [.56, 1, -3.7, 7.9, 4.4], [.75, 1, -2.2, 9.7, 3.3], [.87, .8, -2.3, 8.9, 5.6], [.95, 0, -2.7, 1.85, 4.5]]],
    grab: [[.23, .95, [.23, 0, 4.0, 1.75, 2.9], [.39, .3, 5.2, 4.8, 2.0], [.59, 1, 4.2, 8.9, 5.0], [.77, 1, 2.6, 11.2, 4.0], [.88, .8, 2.7, 9.6, 6.4], [.95, 0, 2.9, 1.75, 4.7]]] },
  // the grab is swung back over his shoulder and thrown on the wire. The last key is the mark
  hook: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.30, -.22, .10, .05, -.08, -.03, .10, -.12, -.04, 0, 0, .1], [.66, .28, -.35, -.18, .26, .06, -.22, .46, .12, -.05, -.25, .5], [.98, .36, -.46, -.22, .32, .08, -.30, .60, .15, -.10, -.35, .9], [1.10, .12, .10, -.05, -.05, 0, -.10, .32, .06, 0, -.1, .8], [1.20, -.42, .50, .20, -.28, -.08, .30, -.46, -.16, .10, .2, .3], [1.32, -.55, .52, .22, -.30, -.10, .36, -.54, -.18, .16, .25, .2], [1.75, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .1]],
    grab: [[.34, 1.20, [.34, 0, 4.0, 1.75, 2.6], [.52, .4, 6.2, 4.6, 1.0], [.74, 1, 5.6, 9.2, -.6], [1.00, 1, 4.2, 11.6, -.4], [1.10, 1, 3.4, 11.0, 4.6], [1.20, 0, 0, 1.75, 0]], [1.34, 1.72, [1.34, 0, 0, 1.75, 0], [1.52, 0, 4.4, 3.6, 5.6], [1.72, 0, 4.0, 1.75, 2.95]]] },
  // half up, and what lies on the rack goes over his shoulder one after the other (throws, below)
  load: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.18, -.30, .05, .06, 0, 0, .14, 0, 0, 0, 0, 0], [.55, .42, -.12, -.30, -.08, -.03, -.36, -.18, -.06, 0, .15, .4]] },
  // the grab goes round over the ground, all the way out
  sweep: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.42, .10, -.30, -.12, .20, .06, -.10, .40, .10, 0, -.3, .5], [.78, -.55, .10, .10, -.06, -.05, .20, -.12, -.08, .02, .1, .5]] },
  // he calls for a log: one fist up, a roar at the sky, and the fist on the floor
  log: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.12, -.25, 0, .06, 0, 0, .12, 0, 0, .05, 0, .1], [.34, .45, -.12, -.30, -.10, -.05, -.36, -.26, -.10, -.35, .1, 1.1], [.42, .30, .10, -.16, 0, 0, -.16, -.05, 0, -.2, 0, 1], [.50, -.40, .42, .18, .10, .05, .28, .26, .10, .1, -.1, .5], [.60, -.52, .40, .20, .12, .06, .34, .30, .12, .12, -.1, .3], [1.15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .1]],
    fist: [[.12, .50, [.12, 0, -3.75, 1.85, 2.75], [.24, .5, -4.6, 5.6, 2.0], [.35, 1, -3.0, 9.8, 3.6], [.43, .8, -2.7, 9.0, 5.8], [.50, 0, -2.6, 1.85, 5.0]]] },
  // up, beats his chest, falls back on his fists and roars at them who did it
  roar: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.16, -.45, -.10, .10, 0, 0, .20, 0, 0, .1, 0, .1], [.48, .62, -.08, -.42, 0, 0, -.42, 0, 0, -.10, 0, .7], [.70, .70, -.10, -.44, 0, 0, -.48, 0, 0, -.22, 0, 1.0], [1.45, .66, -.12, -.44, 0, 0, -.48, 0, 0, -.30, 0, 1.1], [1.60, .40, .30, -.22, 0, 0, -.30, 0, 0, -.05, 0, .5], [1.72, -.50, .62, .20, 0, 0, .22, 0, 0, .0, 0, .3], [1.92, -.62, .70, .12, 0, 0, .12, 0, 0, -.22, 0, 1.25], [2.25, -.50, .60, .10, 0, 0, .10, 0, 0, -.20, 0, 1.2], [2.55, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .1]],
    fist: [[.18, 1.72, [.18, 0, -3.75, 1.85, 2.75], [.36, .5, -4.6, 4.6, 2.8], [.56, 1, -3.3, 5.4, 4.2], [1.42, 1, -3.3, 5.6, 4.0], [1.60, .8, -4.0, 7.4, 5.2], [1.72, 0, -3.5, 1.85, 4.2]]], grab: [[.21, 1.72, [.21, 0, 4.0, 1.75, 2.95], [.39, .5, 5.0, 4.8, 2.8], [.58, 1, 3.4, 5.4, 4.4], [1.42, 1, 3.4, 5.6, 4.2], [1.60, .8, 4.2, 7.8, 5.4], [1.72, 0, 3.7, 1.75, 4.4]]] },
  // ---- three for his scenes (f.show = { n, t: 0 }). A stamp, up, and the grab points at them
  point: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.16, .20, -.15, -.12, 0, .04, -.16, .10, .05, 0, 0, 0], [.34, -.50, .20, .14, 0, -.03, .20, 0, -.04, .05, 0, 0], [.62, .30, -.05, -.20, -.10, -.02, -.16, -.22, -.04, -.04, .05, 0], [.80, .22, .25, -.12, -.12, -.02, -.06, -.30, -.05, .02, .08, 0], [2.6, .24, .22, -.13, -.11, -.02, -.07, -.28, -.05, .02, .06, 0], [3.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
    fist: [[.05, .33, [.05, 0, -3.75, 1.85, 2.75], [.18, 0, -3.8, 4.2, 3.0], [.33, 0, -3.6, 1.85, 3.3]]], grab: [[.42, 3.0, [.42, 0, 4.0, 1.75, 2.95], [.60, 0, 4.4, 5.2, 4.0], [.80, 0, .2, 4.3, 9.4], [1.1, 0, .3, 4.5, 8.7], [1.35, 0, .1, 4.2, 9.5], [2.6, 0, .2, 4.3, 9.2], [3.0, 0, 4.0, 1.75, 2.95]]] },
  // insulted: all the way up, and then both fists on his chest
  proud: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.18, -.40, -.05, .10, 0, 0, .18, 0, 0, .1, 0, 0], [.62, .74, -.08, -.40, 0, 0, -.40, 0, 0, .10, 0, 0], [1.4, .72, -.08, -.40, 0, 0, -.42, 0, 0, .14, 0, 0], [3.1, .70, -.10, -.42, 0, 0, -.46, 0, 0, .06, 0, 0], [3.45, .30, .30, -.16, 0, 0, -.20, 0, 0, 0, 0, 0], [3.62, -.42, .50, .16, 0, 0, .20, 0, 0, 0, 0, 0], [4.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
    fist: [[.18, 3.6, [.18, 0, -3.75, 1.85, 2.75], [.45, .5, -4.8, 4.4, 2.4], [.80, 1, -4.6, 4.4, 2.6], [1.35, 1, -4.6, 4.5, 2.6], [1.62, 1, -3.3, 5.4, 4.2], [3.05, 1, -3.3, 5.6, 4.0], [3.42, .8, -4.0, 6.2, 4.6], [3.6, 0, -3.6, 1.85, 3.6]]], grab: [[.20, 3.62, [.20, 0, 4.0, 1.75, 2.95], [.48, .5, 5.2, 4.6, 2.4], [.82, 1, 4.8, 4.5, 2.8], [1.35, 1, 4.8, 4.6, 2.8], [1.64, 1, 3.4, 5.4, 4.4], [3.05, 1, 3.4, 5.6, 4.2], [3.42, .8, 4.2, 6.4, 4.8], [3.62, 0, 3.8, 1.75, 3.7]]] },
  // right down to them, over both fists
  lean: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.22, .22, -.20, -.10, 0, 0, -.12, 0, 0, 0, 0, 0], [.80, -.95, 1.15, .30, 0, .03, .42, .05, .03, .02, 0, 0], [1.05, -.88, 1.08, .28, 0, .03, .39, .05, .03, .04, 0, 0], [4.5, -.95, 1.18, .30, 0, .02, .42, .02, .02, .02, 0, 0]] },
  // before a charge: half up, one fist on the floor, then low over the hind legs
  charge: { body: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [.14, -.28, 0, .06, 0, 0, .12, 0, 0, 0, 0, .1], [.36, .38, -.15, -.28, -.10, -.04, -.34, -.26, -.08, -.1, .1, .9], [.52, -.38, .35, .16, .08, .04, .24, .22, .08, -.05, 0, .5], [.72, -.45, -.10, .06, 0, 0, .10, 0, 0, -.12, 0, .3], [.95, -.62, -.70, -.06, 0, 0, .10, 0, 0, -.10, 0, .7], [1.12, -.05, .30, .02, 0, 0, -.08, 0, 0, 0, 0, .8], [1.35, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .7]],
    fist: [[.14, .52, [.14, 0, -3.75, 1.85, 2.75], [.26, .5, -4.7, 5.2, 2.0], [.37, 1, -3.4, 9.2, 3.4], [.45, .8, -3.2, 8.4, 5.4], [.52, 0, -3.3, 1.85, 4.3]]] },
};
for (const c of Object.values(CLIPS)) { c.B = curve(c.body); c.end = c.body.at(-1)[0]; for (const n of ['fist', 'grab']) c[n] = (c[n] || []).map(([up, dn, ...k]) => ({ up, dn, k, F: curve(k) })); }
// one throw: let go in front, through, back over the shoulder to the rack
const THROW = curve([[0, -2.5, 7.9, 5.2], [.20, -1.5, 5.4, 4.8], [.45, -3.9, 5.6, 2.2], [.72, -3.5, 9.3, -.6], [.88, -2.9, 9.9, 1.8]], 1), BEAT = 3.6;
// over the edge of a floor from below (f.climb: { t: seconds, y: height of the floor, x, z: the edge }): one fist, the grab, and then he pulls himself up. Hands and feet: time, to his left, above the floor, in from the edge.
// at: how far under the floor he still is, and how far in from the edge. down: when a limb comes to rest up there
const CLIMB = { at: curve([[0, -11, -3.4], [1.5, -10.4, -3.3], [2.3, -10.7, -3.3], [3.1, -5.0, -2.4], [3.75, -1.2, .5], [4.2, -.25, 2.3], [4.6, 0, 2.7]]), down: { fist: .82, grab: 1.78, footL: 3.62, footR: 4.12 },
  body: curve([[0, -.3, 0, -.20, .10, 0, -.15, .10, 0, -.30, 0, .1], [.6, 0, 0, -.22, .14, .05, -.20, .14, .06, -.30, 0, .2], [1.7, 0, 0, -.18, 0, 0, -.22, 0, 0, -.32, 0, .4], [2.3, -.3, 0, -.10, 0, 0, -.10, 0, 0, -.34, 0, .3], [3.1, .1, 0, .12, .05, .05, .10, .05, .04, -.36, 0, .9], [3.7, .1, 0, .30, -.05, -.04, .30, -.05, -.04, -.30, 0, .8], [4.2, -.55, .1, .22, 0, 0, .24, 0, 0, -.15, 0, .3], [4.7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .1]]),
  fist: curve([[0, -4.4, -5, -2.6], [.36, -4.6, 4.8, -.9], [.64, -4.2, 5.6, 1.6], [.82, -3.75, 1.85, 3.5]]), grab: curve([[0, 4.4, -6, -2.6], [1.10, 4.8, -4.5, -2.6], [1.36, 5.0, 5.2, -1.0], [1.60, 4.6, 6.0, 1.6], [1.78, 4.0, 1.75, 3.6]]),
  footL: curve([[0, 1.7, -11, -2.6], [2.7, 1.8, -9.6, -2.2], [3.1, 2.5, -3.6, -1.7], [3.4, 2.4, 1.9, -.4], [3.62, 1.95, .42, 1.1]]), footR: curve([[0, -1.7, -12, -2.6], [3.0, -1.8, -9, -2.4], [3.5, -2.5, -3, -1.7], [3.85, -2.4, 2.0, -.3], [4.12, -1.95, .42, 1.1]]) };
// lying down he rests on his chin: the jaw lies flat, the head is laid back over it, and its height comes from the underside of the jaw (corners, from the hinge of the jaw), so it opens his mouth upwards (dev/chin.mjs)
const CHIN = -.20, JAW = [[-1.2, -.95, -.2], [1.2, -.95, -.2], [-1.2, -.94, 1.75], [1.2, -.94, 1.75]].map(q => v(...q));
export const CLIMBED = 4.7;
// where he is at that second of it
export const climb = (f, t) => { const c = f.climb, X = CLIMB.at(t, []); c.t = t; f.pos.set(c.x + sin(f.yaw) * X[1], c.y + X[0], c.z + cos(f.yaw) * X[1]); };
export class Foreman {
  constructor(g, thud) {
    this.g = g; this.thud = thud; this.L = REST.map(r => ({ ...r, hand: r.n[0] !== 'f' || r.n[1] === 'i', p: null, t: 1, d: .4, h: 1, w: 1, yw: g.f.yaw, from: v(0, 0, 0), l: v(r.x, FLOOR[r.n], r.z), fr: 0, lift: 0, cy: 0 })); this.S = {}; this.off = []; this.wob = [0, 1, 2].map(i => [new Spring(60 - i * 9, 3.2), new Spring(66 - i * 9, 3.2)]); this.hat = [new Spring(130, 7), new Spring(130, 7)]; this.puffT = 0; this.ph0 = 0; this.vel = v(0, 0, 0); this.om = 0; this.out = null; this.err = null; this.et = 9; this.lt = 0; this.beat = 0; this.dip = new Spring(120, 13); this.nod = new Spring(95, 10);
    // the night shift has the same machine and nobody's houses
    this.own = g.f.G?.place !== 'wood'; if (!this.own) for (const n of ['houseA', 'houseB', 'houseC']) g.b[n].s.setScalar(0);
  }
  sp(n, to, dt, k = 60, d = 11) { return (this.S[n] ??= new Spring(k, d, to)).step(to, dt); }
  // something comes off him: it flies to a place, bounces and stays there upright
  shed(n, to, sec = 1.15, up = 5, spin = 1) { const b = this.g.b[n]; if (this.off.some(o => o.b === b) || !b || b.s.x < .5) return; this.g.B.flush(); const p = v(), q = new Q4(), s = v(); b.w.decompose(p, q, s); this.off.push({ b, n, p0: p.clone(), q0: q, p, to, sec, up, t: 0, spin: spin * PI * 2 * (random() < .5 ? -1 : 1), yaw: rnd(-.5, .5), hit: 0 }); }
  fly(dt, fx, G) {
    for (const o of this.off) {
      o.t += dt; const k = min(1, o.t / o.sec), hop = o.t > o.sec ? max(0, sin((o.t - o.sec) / .5 * PI)) * (o.t < o.sec + .5 ? .55 : 0) : 0; o.p.lerpVectors(o.p0, o.to, k); o.p.y = mix(o.p0.y, o.to.y, k) + 4 * o.up * k * (1 - k) + hop;
      qa.setFromAxisAngle(UP, o.yaw + this.g.f.yaw * 0); qb.copy(o.q0).slerp(qa, sm(.2, 1, k)); if (o.spin) qb.premultiply(qa.setFromAxisAngle(a.set(.4, .3, 1).normalize(), o.spin * (1 - k) * k * 1.2)); if (o.t > o.sec) qb.premultiply(qa.setFromAxisAngle(a.set(1, 0, .4).normalize(), sin((o.t - o.sec) * 17) * .09 * max(0, 1 - (o.t - o.sec) * 1.4)));
      (o.b.loose ??= new THREE.Matrix4()).compose(o.p, qb, ONE); const n = o.t > o.sec + .5 ? 2 : o.t > o.sec ? 1 : 0; if (n > o.hit) { o.hit = n; const big = o.n[0] === 'h'; fx.puff(o.p, big ? 16 : 6, '#cfc4b0', big ? 1.2 : .6, big ? 4 : 2, .9); fx.scrap(a.copy(o.p).setY(o.p.y + .4), big ? 16 : 8, big ? ['#c4482e', '#e6c587', '#8d8474'] : ['#e0a21e', '#54565a'], big, 5); this.thud(o.p, big ? 1.4 : .8); if (big && n === 1) G?.smash(o.to, 2.2, {}); }
    }
  }
  // sheds what the fight has knocked off so far. ph: 0, 1, 2
  damage(ph, G, fx) {
    const was = this.ph ?? ph; this.ph = ph; const f = this.g.f, spot = (ang, r) => v(f.home.x + sin(ang) * r, f.home.y, f.home.z + cos(ang) * r);
    for (let i = was + 1; i <= ph; i++) { this.shed(i === 1 ? 'houseB' : 'houseC', spot(...(i === 1 ? [-1.95, 15.4] : [1.75, 14.6])), 1.25, 3.4, .35); this.shed(i === 1 ? 'plateA' : 'plateB', spot(i === 1 ? -1.2 : .9, 13.5), .95, 2.5, 2); if (i === 2) this.eye = 0; for (const [q] of this.wob) q.kick(4); }
  }
  // he is done for: the last house slides off and lands on its feet, and he goes down after it
  last() { const f = this.g.f; if (this.own) this.shed('houseA', v(f.home.x + 6.5, f.home.y, f.home.z - 9.5), 1.7, 2.6, 0); }
  // in a scene he lies there without what the fight has knocked off him
  bare() { this.ph = 2; this.eye = 0; for (const n of ['houseA', 'houseB', 'houseC', 'plateA', 'plateB']) this.g.b[n].s.setScalar(0); }
  // he yells as the mouth opens: at second `at` of the move
  cry(at, s, dt, G, k) { if (s >= at && s - dt < at) G?.emit('yell', { f: this.g.f, k }); }
  // a fist or a foot comes down
  land(q, k, fx) { this.dip.kick(-(q.hand ? 1.1 : .7) * k); this.nod.kick((q.hand ? .55 : -.30) * k); fx.puff(a.copy(q.p).setY(this.g.f.pos.y + .1), (q.hand ? 5 : 3) + (k > 1.5 ? 9 : 0), '#b8ab98', .6 + k * .22, 1.4 + k * .9, .8); this.thud(q.p, k); }
  // ---- the steps. The stride runs on while he moves; a limb that is due swings to where it will be needed, half a stance ahead
  gait(dt, fx, free) {
    const f = this.g.f, q0 = this.last_ ??= { p: f.pos.clone(), y: f.yaw }, ix = (f.pos.x - q0.p.x) / dt, iz = (f.pos.z - q0.p.z) / dt; if (hypot(ix, iz) > 40) { q0.p.copy(f.pos); for (const q of this.L) q.p = null; } else { this.vel.x = damp(this.vel.x, ix, 14, dt); this.vel.z = damp(this.vel.z, iz, 14, dt); } this.om = damp(this.om, clamp(wrap(f.yaw - q0.y) / dt, -5, 5), 12, dt); q0.p.copy(f.pos); q0.y = f.yaw;
    const sp = this.speed = hypot(this.vel.x, this.vel.z), eff = max(sp, abs(this.om) * 3.0), run = this.run = damp(this.run || 0, sm(5, 7.5, sp), 9, dt), R = run > .5, T = mix(mix(1.55, .92, sm(1, 6, eff)), .74, run), duty = mix(.66, .40, run), go = eff > .45, half = this.half = damp(this.half || 0, go ? duty * T * .5 : 0, 9, dt);
    const spot = (q, y, o) => { const c = cos(y), s = sin(y), x = q.x * (1 - run * .12); return o.set(f.pos.x + x * c + q.z * s, f.pos.y, f.pos.z - x * s + q.z * c); };
    // set off with the limb that has been left furthest behind
    if (go && !this.go) { let m = -9; for (const q of this.L) if (q.p && !free[q.n]) { spot(q, f.yaw, a); const e = ((a.x - q.p.x) * this.vel.x + (a.z - q.p.z) * this.vel.z) / (sp + .01) + (q.hand ? 0 : .15); if (e > m) { m = e; this.ph0 = (R ? q.run : q.walk) + duty; } } for (const q of this.L) q.cy = -1; } this.go = go; if (go) this.ph0 += dt / T;
    let busy = this.L.filter(q => q.t < 1).length, far = null, fd = .6;
    for (const q of this.L) {
      if (!q.p) { q.p = spot(q, f.yaw, v()); q.yw = f.yaw; q.t = 1; } if (free[q.n]) continue;
      const start = (d, h) => { q.t = 0; q.d = d; q.h = h; q.from.copy(q.p); q.y0 = q.yw; };
      if (go) { const u = this.ph0 - (R ? q.run : q.walk) + 4, n = Math.floor(u); if (u - n >= duty && q.cy !== n && q.t >= 1) { q.cy = n; start((1 - duty) * T, mix(q.hand ? .95 : .55, q.hand ? 1.5 : 1.25, run) * clamp(eff / 2, .6, 1)); } }
      else if (q.t >= 1) { const e = q.p.distanceTo(spot(q, f.yaw, a)); if (e > fd) { fd = e; far = () => start(q.hand ? .46 : .38, q.hand ? .8 : .45); } }
      if (q.t < 1) {
        q.t = min(1, q.t + dt / q.d); const left = (1 - q.t) * q.d, y = f.yaw + this.om * left, to = spot(q, y, b0), ah = left + half, rx = to.x - f.pos.x, rz = to.z - f.pos.z, st = half; to.x += this.vel.x * ah + this.om * rz * st; to.z += this.vel.z * ah - this.om * rx * st;
        const k = q.t, e = k * k * (3 - 2 * k) * .55 + sm(.08, .86, k) * .45; q.p.lerpVectors(q.from, to, e); q.yw = q.y0 + wrap(y - q.y0) * sm(.1, .9, k); if (q.t >= 1) this.land(q, mix(.45 + .12 * min(sp, 4), 2.1, run), fx);
      }
    }
    if (far && !busy) far();
    for (const q of this.L) q.w = damp(q.w, q.t < 1 || free[q.n] ? 0 : 1, 13, dt);
  }
  // the side an elbow points to turns there at its own pace: a hand that passes close by that side would throw it over in one picture. Returns the pole for reach()
  bend(q, from, L, pole, dt) { const d = b0.copy(L).sub(from).normalize(); pole.addScaledVector(d, -pole.dot(d)); const sure = pole.length() / 1.6; if (sure > .02) pole.normalize(); if (!q.pole) return (q.pole = pole.clone()); q.pole.addScaledVector(d, -q.pole.dot(d)).normalize(); const w = Math.acos(clamp(q.pole.dot(pole), -1, 1)); if (w > 1e-3 && sure > .02) q.pole.applyAxisAngle(d, Math.sign(d.dot(b1.crossVectors(q.pole, pole))) * w * (1 - exp(-dt * 16 * min(1, sure * 2)))); return pole.copy(q.pole); }
  step(dt, t, fx, G, LX, LZ, TW) {
    if (dt < 1e-4) { if (this.out) return; dt = 1e-3; }
    const g = this.g, f = g.f, b = g.b, st = f.st, s = f.s, enter = st === 'enter', H = G.hero, ph = f.phase || 0, fast = 1 - ph * (st === 'hook' ? .04 : .13), [fist, grab, fL, fR] = this.L; f.stag = 0; if (!enter && f.phase !== undefined) this.damage(ph, G, fx);
    const bl = g.blow, hit = bl ? sm(0, .15, bl.t) * (1 - sm(.28, 1.15, bl.t)) : 0, sd = g.side, weak = f.hp < f.max * .3 ? 1 : 0, show = enter && f.show, C = CLIPS[show ? show.n : st], cy = cos(f.yaw), sy = sin(f.yaw), local = (m, y) => { const x = m.x - f.pos.x, z = m.z - f.pos.z; return v(x * cy - z * sy, y, x * sy + z * cy); };
    // ---- which moment of the move it is
    let u = s; if (show) u = show.t += dt; if (st === 'hook' || st === 'stamp' || st === 'sweep') u = s / fast; if (st === 'log') u = s < 1.5 * (1 + ph) ? s % 1.5 : 1.5; const now = show ? show.n : st, cut = now !== this.st0 || u < this.u0 - .2; this.st0 = now; this.u0 = u;
    const free = {}; if (C) for (const n of ['fist', 'grab']) for (const w of C[n]) if (u >= w.up && u < w.dn) free[n] = w; const thr = st === 'load' && s > .34 && s < .7 + (f.n0 || 9) * .36, spin = st === 'sweep' && u > .16 && s < .9 + 3.1 * fast; if (thr) free.fist = 1; if (spin) free.grab = 1; const cl = f.climb; if (cl) for (const q of this.L) free[q.n] = cl; else if (this.cl) for (const q of this.L) q.free = false; this.cl = cl;
    this.gait(dt, fx, free);
    // ---- the body, from the limbs that carry it
    const lz = q => q.l.z - q.z, run = this.run, W = q => q.w, br1 = sin(t * 1.7), idle = 1 - sm(.3, 1.2, this.speed), P = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], hd = clamp(lz(grab) - lz(fist), -5, 5), ft = clamp(lz(fL) - lz(fR), -5, 5), hands = (W(fist) + W(grab)) / 2, feet = (W(fL) + W(fR)) / 2, len = clamp((lz(fist) + lz(grab) - lz(fL) - lz(fR)) / 2, -3.5, 3.5), arch = q => q.w * min(9, lz(q) ** 2);
    P[0] = -.055 * (arch(fist) + arch(grab) + arch(fL) + arch(fR)) * .5 * (1 - run) + run * (.55 * (1 - max(hands, feet)) - .10) + br1 * .035 * idle; P[1] = 0; P[2] = run * (hands - feet) * .26 + .02; P[3] = -ft * .055 * (1 - run); P[4] = (W(fL) - W(fR)) * .085 * (1 - run);
    P[5] = run * (-len * .085 + (feet - hands) * -.10) + br1 * -.022 * idle; P[6] = -hd * .075 * (1 - run * .6) - P[3]; P[7] = (W(grab) - W(fist)) * .10 * (1 - run) - P[4] * .8; P[8] = run * -.12; P[10] = run * .5;
    let px = (W(fL) - W(fR) + (W(grab) - W(fist)) * .8) * .24 * (1 - run) + sin(t * .55) * .10 * idle;
    if (weak && !enter) { P[0] -= .16 + W(fist) * .16 * (1 - idle); P[4] -= .05; P[7] -= .05 + sin(t * 2.4) * .02; P[8] += .06; }
    // ---- the moves of the fight on top
    const M = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], X = [], add = (i, x) => { M[i] += x; }; let brow = 0, op = 0;
    if (C) { C.B(u, X); for (let i = 0; i < 5; i++) M[i] = X[i]; C.B(max(0, u - .035), X); for (let i = 5; i < 8; i++) M[i] = X[i]; C.B(max(0, u - .075), X); for (let i = 8; i < 10; i++) M[i] = X[i]; M[10] = C.B(u, X)[10]; brow = 1; }
    if (cl) { CLIMB.body(cl.t, X); for (let i = 0; i < 11; i++) M[i] = X[i]; brow = 1; op = .5 * sm(1.0, 1.3, cl.t) * (1 - sm(1.5, 1.6, cl.t)); }
    const hold = (from, len) => 1 - sm(from, from + len, s);      // moves that stay in their last pose until the rules let go
    if (st === 'load') { const e = hold(.7 + (f.n0 || 9) * .36 - .1, .5), q = (s - .7) / .36, k = sm(.35, .7, s) * e; for (let i = 0; i < 11; i++) M[i] *= e; add(6, (sin(q * 2 * PI + .9) * .30 + .1) * k); add(5, cos(q * 2 * PI + .5) * .10 * k); add(3, sin(q * 2 * PI + 1.4) * .12 * k); add(0, cos(q * 2 * PI + .9) * -.10 * k); add(7, sin(q * 2 * PI + 1.2) * .06 * k); add(10, (.3 + .4 * cos(q * 2 * PI)) * k); }
    if (st === 'sweep') { const e = hold(.9 + 3.1 * fast - .25, .4), k = sm(.7, 1.1, u) * e, d = f.dir || 1; for (let i = 0; i < 11; i++) M[i] *= e; add(7, d * .12 * k); add(4, d * .06 * k); add(6, -d * .22 * k); add(9, d * .35 * k); add(0, sin(s * 9) * .06 * k); op = sm(.3, .7, u) * e; }
    if (st === 'roar') { const k = sm(.50, .62, s) * (1 - sm(1.38, 1.5, s)), q = s * BEAT * 2 * PI, r = sm(1.75, 1.9, s) * (1 - sm(2.2, 2.45, s)); add(6, sin(q) * .10 * k); add(7, sin(q + .5) * .05 * k); add(9, sin(s * 44) * .05 * (k + r)); add(8, sin(s * 37) * .03 * r); const n = Math.floor(s * BEAT * 2); if (k > .5 && n !== this.beat) { this.beat = n; this.nod.kick(-.5); const p = g.B.at('hull', b0, a.set((n & 1 ? -1 : 1) * 1.3, -.4, 1.9)); fx.sparks(p, 5, '#ffd27a', 4); G?.emit('chest', { p, k: n & 1 ? -1 : 1 }); } this.cry(1.70, s, dt, G, 1); op = .2; }
    if (show?.n === 'proud') { const k = sm(1.62, 1.72, u) * (1 - sm(3.0, 3.1, u)), q = u * BEAT * 2 * PI, n = Math.floor(u * BEAT * 2); add(6, sin(q) * .10 * k); add(7, sin(q + .5) * .05 * k); if (k > .5 && n !== this.beat) { this.beat = n; this.nod.kick(-.5); const p = g.B.at('hull', b0, a.set((n & 1 ? -1 : 1) * 1.3, -.4, 1.9)); fx.sparks(p, 5, '#ffd27a', 4); G?.emit('chest', { p, k: n & 1 ? -1 : 1 }); } }
    if (st === 'log') { op = .4; this.cry(.20, u, dt, G, .7); } if (st === 'hook') op = sm(.4, .9, u) * (1 - sm(1.12, 1.2, u)); if (st === 'stamp') op = .3 * sm(.4, .7, u) * (1 - sm(.85, .95, u));
    // run hot: he sits back on his haunches and gasps, his mouth falls open and one sees the fire
    if (st === 'hot') { const k = sm(0, .6, s), p = s * 2 * PI * 1.15, h = sin(p) * .5 + sin(p * 2 + .6) * .14; add(0, (-.62 + h * .10) * k); add(1, -.45 * k); add(2, -.16 * k); add(5, (.34 - h * .11) * k); add(8, (-.12 - h * .10) * k); add(4, sin(s * 1.3) * .035 * k); add(7, sin(s * 1.3 + 1) * .05 * k); add(9, sin(s * .9) * .16 * k); add(10, (.85 + h * .35) * k); brow = -1; if (random() < dt * 26) for (const n of [-1.6, -1.2]) fx.puff(g.B.at('hull', a, b0.set(n, 3.3, .2)), 1, '#f2f4f6', .7, .8, 1.1, 5); if (random() < dt * 14) fx.sparks(g.B.at('cab', a, b0.set(0, -.8, 1.6)), 2, '#ff8a3a', 3); }
    // beaten: his arms give way, he lies on his chest with his chin on the floor
    const dn = f.down === undefined ? 0 : sm(0, .8, f.down) + .06 * sin(PI * clamp((f.down - .8) / .2)) * -1; if (f.down !== undefined) { const tk = this.tk = this.sp('tk', f.talk || 0, dt, 230, 13); LIE.forEach((x, i) => add(i, x * dn)); brow = -1; add(4, sin(t * 7) * .05 * (1 - dn)); add(7, sin(t * 5.3) * .07 * (1 - dn)); add(10, .25 * (1 - dn) + (f.talk || 0) * .9); add(8, CHIN * dn - tk * .45 + br1 * .012); }
    if (enter) { add(10, f.talk ?? 0); add(9, sin(t * .8) * .06); add(8, sin(t * .53) * .04); }
    if (hit) { add(0, -.22 * hit); add(1, -.35 * hit); add(2, -.06 * hit); add(4, sd * .07 * hit); add(5, -.20 * hit); add(6, sd * .26 * hit); add(7, sd * .16 * hit); add(8, -.12 * hit); add(9, sd * .55 * hit); M[10] = max(M[10], .7 * hit); px += sd * .4 * hit; brow = -1; }
    // the steps go through springs, the moves come as they are; when one move breaks off another, what is left of it dies away
    const K = [[90, 12], [40, 10], [75, 10], [60, 10], [60, 9], [60, 8.5], [55, 8.5], [55, 8.5], [70, 11], [60, 10], [200, 18]], raw = P.map((x, i) => BASE[i] + this.sp('p' + i, x, dt, ...K[i]) + M[i]); if (cut && this.out) { this.err = raw.map((x, i) => this.out[i] - x); this.et = 0; } if (this.err) { this.et += dt; const e = (1 + 11 * this.et) * exp(-11 * this.et); for (let i = 0; i < 11; i++) raw[i] += this.err[i] * e; } this.out = raw.slice(); const o = raw, pxs = this.sp('px', px, dt, 50, 10), dip = this.dip.step(0, dt), nod = this.nod.step(0, dt), lean = this.sp('ln', clamp(-g.az * .012, -.16, .16), dt, 50, 9), bank = this.sp('bk', clamp(this.om * -.06, -.12, .12), dt, 40, 9);
    if ((this.puffT -= dt) < 0) { this.puffT = weak ? .16 : .34; fx.puff(g.B.at('hull', a, b0.set(random() < .5 ? -2.0 : -1.4, 3.5, .15)), 1, weak ? '#2c2d31' : '#6d6a68', .34, .5, 1.4, 1.8); } if (weak && !enter) { if (random() < dt * 9) fx.puff(g.B.at('hull', a, b0.set(rnd(-1.4, 1.4), 1.2, rnd(-.6, .6))), 2, '#3c3f45', 1.1, .7, 1.7, 2.6); if (random() < dt * 2.2) fx.sparks(g.B.at('cab', a, b0.set(-.5, .2, 1.8)), 6, '#ffd27a', 4); if (random() < dt * 1.6) fx.sparks(g.B.at('arm', a), 7, '#ffd27a', 5); }
    // the pelvis stands somewhere, the spine bends at the waist, and the chest is where that takes it
    const hull = b.hull, pel = b.pelvis, Qp = eu(qb, o[2] + lean, o[3] + TW * .2, o[4] + bank + LZ * .2).clone(), Qh = Qp.clone().multiply(eu(qa, o[5] + nod * .35 + LX * .4, o[6] + TW * .3, o[7] + bank * .5 + LZ * .4)), Pp = v(pxs, pel.r.y + o[0] + dip * .5, pel.r.z + o[1]); W0.copy(WAIST).sub(pel.r).applyQuaternion(Qp).add(Pp); const Hp = v(0, 0, 0).copy(hull.r).sub(WAIST).applyQuaternion(Qh).add(W0);
    hull.o.copy(Hp).sub(hull.r); hull.q.copy(Qh); qc.copy(Qh).invert(); pel.q.copy(qc).multiply(Qp); pel.o.copy(Pp).sub(Hp).applyQuaternion(qc).sub(pel.r).add(hull.r);
    // the head keeps its eyes on him, whatever the chest does
    const pitch = o[2] + o[5], twist = o[3] + o[6], roll = o[4] + o[7], ty = wrap(Math.atan2(H.pos.x - f.pos.x, H.pos.z - f.pos.z) - f.yaw), look = f.down === undefined ? clamp(clamp(ty, -1.1, 1.1) - twist, -.85, .85) : 0; eu(b.cab.q, this.sp('c0', -pitch * .82 + .10, dt, 110, 13) + o[8] + LX * .7 - nod * .5 + g.jolt * sin(t * 40) * .03, this.sp('c1', look * (st === 'hot' ? .3 : 1), dt, 48, 10) + o[9], this.sp('c2', -roll * .75, dt, 70, 9)); b.cab.o.set(0, 0, this.sp('cz', st === 'roar' && s > 1.75 ? .35 : pitch * -.12, dt, 90, 12)); eu(b.jaw.q, this.sp('jw', o[10], dt, 230, 13) * .62 + abs(nod) * .10, 0, 0);
    if (dn > 0) { const Ey = new THREE.Euler().setFromQuaternion(qa.copy(Qh).multiply(b.cab.q), 'YXZ'), wide = .10 + (this.tk || 0) * .62 + br1 * .012, flat = min(1, dn), Qi = qc.copy(Qh).invert(); b.cab.q.slerp(qb.copy(Qi).multiply(eu(new Q4(), -wide, Ey.y, .05)), flat); b.jaw.q.slerp(eu(qb, 0, Ey.y, 0).premultiply(new Q4().copy(Qh).multiply(b.cab.q).invert()), flat); const Qc = qa.copy(Qh).multiply(b.cab.q), Pc = b0.copy(b.cab.l).add(b.cab.o).applyQuaternion(Qh).add(Hp), Qj = qb.copy(Qc).multiply(b.jaw.q), Pj = b1.copy(b.jaw.l).add(b.jaw.o).applyQuaternion(Qc).add(Pc); let low = 9; for (const q of JAW) low = min(low, a.copy(q).applyQuaternion(Qj).y + Pj.y); b.cab.o.add(a.set(0, (-.03 - low) * flat, 0).applyQuaternion(qc.copy(Qh).invert())); }
    const br = this.sp('br', brow, dt, 160, 13); for (const [n, k] of [['browL', 1], ['browR', -1]]) { eu(b[n].q, 0, 0, k * (br > 0 ? .10 * br : .52 * br)); b[n].o.y = br > 0 ? -.07 * br : -.10 * br; } b.eyeR.s.setScalar(this.eye === 0 ? .001 : 1);
    // what is loose on him lags behind: the hat, and the houses, the top one most
    const cp = pitch + nod * .35, cr = roll + bank; eu(b.hat.q, clamp(this.hat[0].step(cp, dt) - cp, -.3, .3) * .5, 0, clamp(this.hat[1].step(cr, dt) - cr, -.3, .3) * .5); ['houseB', 'houseC', 'houseA'].forEach((n, i) => { const [x, z] = this.wob[i], up = i === 2 ? 1 : .55; eu(b[n].q, clamp((x.step(cp - dip * .12, dt) - cp) * .30, -.14, .14) * up, 0, clamp((z.step(cr, dt) - cr) * .45, -.14, .14) * up + sin(t * 1.1 + i) * .008); });
    // with a house gone from under it Mrs Oakley's sags to that side, with both gone it sits on the rack
    if (this.own) { const p = this.ph || 0, o = b.houseA.o; o.set(this.sp('ox', p === 1 ? -.30 : 0, dt, 70, 7), this.sp('oy', [0, -.50, -2.05][p], dt, 70, 7), 0); b.houseA.q.multiply(eu(qb, 0, 0, this.sp('oz', p === 1 ? .20 : 0, dt, 60, 6))); }
    // ---- fists and feet
    const chest = (p, o) => o.copy(p).sub(hull.r).applyQuaternion(Qh).add(Hp), mark = f.mark ? local(f.mark, FLOOR.grab) : v(3, FLOOR.grab, 7);
    for (const q of this.L) {
      const F = free[q.n], y0 = FLOOR[q.n], was = q.free; q.free = !!F; let L = q.l;
      if (F && F === cl) {
        CLIMB[q.n](cl.t, X); a.set(cl.x + X[0] * cy + X[2] * sy, cl.y + X[1], cl.z - X[0] * sy + X[2] * cy); L.copy(local(a, a.y - f.pos.y)); q.p.set(a.x, cl.y, a.z); q.t = 1; q.yw = f.yaw; q.cy = -1; q.dy = 0; const dn = CLIMB.down[q.n], big = q.hand;
        if (cl.t >= dn && (q.cd ?? 0) < dn) { this.dip.kick(big ? -1.6 : -1); this.nod.kick(big ? 1 : .4); fx.puff(b0.copy(q.p).setY(cl.y + .15), big ? 12 : 7, '#c9ad84', .8, big ? 6 : 3, .8); if (big) fx.scrap(b0.setY(cl.y + .4), 18, ['#6b4a2c', '#8a6a3c', '#c89a66'], true, 7); G.emit('pound', { p: q.p.clone(), k: big ? 1 : .5 }); } q.cd = cl.t;
      } else if (F) {
        if (!was) { q.lift = 0; q.l0 = q.l.clone(); } q.lift += dt; let on = 1; if (F.F) { F.F(u, X); on = X[0]; a.set(X[1], X[2], X[3]); if (st === 'hook') { const i = F.k.findIndex(k => !k[1] && !k[2]); if (i > 0) { const k0 = F.k[i - 1], e = clamp((u - k0[0]) / (F.k[i][0] - k0[0])); if (e > 0) { on = 1 - e * e; a.set(...k0.slice(2)); b1.copy(a); chest(b1, b0).lerp(mark, e * e); a.copy(b0); on = 0; } } else if (u < 1.66) a.lerp(b1.copy(mark), 1 - sm(1.34, 1.66, u)); } }
        else if (st === 'load') { THROW(((s - .7) / .36 % 1 + 1) % 1, X); a.set(X[0], X[1], X[2]); }
        else { const e = sm(.16, .5, u), k = sm(.55, .95, u), d = f.dir || 1; a.set(mix(mix(4, 6.6, e), 3.2 - d * 1.6, k), mix(1.75 + sin(e * PI) * 1.4, 1.42 + abs(sin(s * 11)) * .12, k), mix(mix(2.95, -.4, e), 10.9, k)); on = 0; if (k > .9 && random() < dt * 30) { g.B.at('hook', b0); fx.sparks(b0.setY(f.pos.y + .2), 3, '#ffd27a', 4); } }
        chest(a, b0); a.lerp(b0, on); if (st === 'roar') { const k = sm(.50, .60, s) * (1 - sm(1.36, 1.46, s)), c = sin(s * BEAT * 2 * PI + (q.n === 'fist' ? 0 : PI)), m = (q.n === 'fist' ? -1 : 1), z = c > 0 ? c ** .6 : 0; if (k) { chest(b1.set(m * mix(1.75, 3.5, z), mix(4.35, 5.1, z), mix(2.55, 4.3, z)), b0); a.lerp(b0, k); } }
        a.y = max(a.y, y0 - .4); L.copy(q.l0).lerp(a, sm(0, .16, q.lift)); q.p.set(f.pos.x + L.x * cy + L.z * sy, f.pos.y, f.pos.z - L.x * sy + L.z * cy); q.t = 1; q.yw = f.yaw; q.cy = -1;
      } else {
        if (was && q.hand) { if (st === 'load' || (st === 'hook' && u > 1.5) || L.y > y0 + 1.2 && !(C && u > .4)) { q.t = 0; q.d = .4; q.h = 0; q.from.copy(q.p); q.y0 = q.yw; q.dy = L.y - y0; } else { this.land(q, 2.4, fx); q.dy = 0; } }
        const k = q.t < 1 ? sin(PI * q.t ** .85) * q.h + (q.dy || 0) * (1 - sm(0, 1, q.t)) : 0; if (q.t >= 1) q.dy = 0; L.copy(local(q.p, y0 + k)); if (dn) { const e = clamp(dn); L.x += SPREAD[q.n][0] * e; L.z += SPREAD[q.n][1] * e; }
      }
      // where a limb goes from one hold to the next (planted, a move, a move broken off) it does not jump: what it is off by dies away
      if (q.L1 && cl === this.cl0 && (was !== q.free || cut)) { q.e = b0.copy(q.L1).sub(L).clone(); q.et = 0; } if (q.e) { q.et += dt; const e = (1 + 15 * q.et) * exp(-15 * q.et); L.addScaledVector(q.e, e); if (e < .003) q.e = null; } (q.L1 ??= v()).copy(L);
      const air = q.air = damp(q.air || 0, cl ? (cl.t < CLIMB.down[q.n] ? 1 : 0) : clamp((L.y - y0) / 2.2) * (q.free ? 1 : .0), 16, dt), sw = q.t < 1 ? q.t : 0, yw = clamp(wrap(q.yw - f.yaw), -.9, .9);
      if (q.hand) {
        // the shoulder blade slides: forward with the reach, up when the arm bears weight
        const B = q.n === 'fist' ? b.arm : b.boom, m = q.n === 'fist' ? -1 : 1; B.o.set(0, this.sp('sy' + m, q.w * .20 + (q.free ? clamp((L.y - 5) * .08, 0, .4) : -.10), dt, 90, 12), this.sp('sz' + m, clamp((L.z - q.z) * .15, -.40, .50), dt, 90, 13));
        const from = P0.copy(B.l).add(B.o).applyQuaternion(Qh).add(Hp);
        if (q.n === 'fist') { reach(g.B, b.arm, b.fore, b.fist, from, Qh, L, this.bend(q, from, L, a.set(-1.1, .15, -1.3).lerp(b1.set(-1.5, -.1, -.4), air), dt), eu(qb, sw ? mix(.95, -.35, sm(.25, .85, sw)) * sin(min(1, sw * 1.15) * PI) : 0, yw + .1, 0)); if (air > 0) b.fist.q.slerp(eu(qb, st === 'roar' && s < 1.45 ? -.5 : -.25, 0, 0), air); }
        else {
          reach(g.B, b.boom, b.boom2, b.hook, from, Qh, L, this.bend(q, from, L, a.set(.55, 1, -.55).lerp(b1.set(1.5, .35, -.25), air), dt), eu(qb, 0, yw, 0)); b.hook.o.set(0, 0, 0);
          // what the jib can't reach the wire does
          const Q1 = qa.copy(Qh).multiply(b.boom.q), e1 = b.boom2.l.clone().applyQuaternion(Q1).add(P0), Q2 = Q1.clone().multiply(b.boom2.q), tip = b.hook.l.clone().applyQuaternion(Q2).add(e1), d = L.clone().sub(tip); if (d.length() > .02) b.hook.o.copy(d.applyQuaternion(Q2.invert())); const w1 = this.sp('op', op + sin(PI * sw) * .25, dt, 300, 24); for (let i = 0; i < 4; i++) { const w = i * PI / 2 + .5; b['tal' + i].q.setFromAxisAngle(a.set(sin(w), 0, -cos(w)), w1 * .85); }
        }
      } else { const e = q.n.slice(-1), k = e === 'L' ? 1 : -1; a.copy(b['hip' + e].l).applyQuaternion(Qp).add(Pp); P0.copy(a); reach(g.B, b['hip' + e], b['knee' + e], b['foot' + e], P0, Qp, L, a.set(k * .85, .5, 1.4), eu(qb, sw ? mix(.75, -.30, sm(.2, .8, sw)) * sin(PI * min(1, sw * 1.1)) : max(0, -(L.z - q.z) - .9) * .22, yw + k * .24, 0)); }
    }
    // the rams point at each other, whatever the joint between them does
    g.B.flush(); for (const [x, y] of [['ramA', 'ramB'], ['jrAL', 'jrBL'], ['jrAR', 'jrBR']]) { const A = b[x], B = b[y]; a.setFromMatrixPosition(B.w).sub(b0.setFromMatrixPosition(A.w)).normalize(); for (const [q, o, k] of [[A, B, 1], [B, A, -1]]) { const d = a.clone().multiplyScalar(k).applyQuaternion(qa.setFromRotationMatrix(g.B.B[q.p].w).invert()); q.q.setFromUnitVectors(b0.copy(o.r).sub(q.r).normalize(), d); } }
    this.cl0 = cl; this.fly(dt, fx, G);
  }
}
