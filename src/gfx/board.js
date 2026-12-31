// Hob on his board and on the chair of the lift: how he stands, bends and holds on. The numbers come from sim/board.js, the bones from hobgfx.js
import { C, P, full, put, blend } from './moves.js'; import { damp, clamp, sm } from './pose.js'; import * as THREE from 'three';
const { sin, cos, abs, max, min, exp, atan, PI } = Math, v = (x, y, z) => new THREE.Vector3(x, y, z), TAU = PI * 2;
// left foot ahead, so he faces to the right and looks over his shoulder. The feet stay on the board whatever he does
const FEET = { L: { fx: -.105, fz: .235, fw: -1.15, fk: .75 }, R: { fx: -.105, fz: -.255, fw: 1.35, fk: .75 } };
const feet = (o, l, r) => full({ ...o, L: { ...FEET.L, ...l }, R: { ...FEET.R, ...r } });
export const RIDE = feet({ hy: -.095, hx: .01, rx: .20, ry: -1.02, sx: .20, sy: .22, cx: .10, cy: .30, level: .9 }, { arm: [.45, 1.05, .55, -.2], cu: .25, sp: .6 }, { arm: [-.35, 1.10, .60, -.1], cu: .3, sp: .5 });
const LOW = feet({ hy: -.225, hx: .02, rx: .48, ry: -1.02, sx: .42, sy: .15, cx: .22, cy: .22, level: .9 }, { arm: [.95, .55, .75, .2], cu: .5 }, { arm: [-1.0, .55, .55], cu: .5 });      // knees bent for a jump
const FAST = feet({ hy: -.185, hx: .0, hz: .05, rx: .42, ry: -.80, sx: .50, sy: .20, cx: .22, cy: .28, level: .95 }, { arm: [1.10, .25, 1.35, .3], cu: .7 }, { arm: [-1.15, .30, .35], cu: .6 });  // small against the wind
const TOE = feet({ hy: -.12, hx: -.06, rx: .10, ry: -1.12, sx: .05, sy: .22, cx: -.04, cy: .34, level: .72 }, { arm: [.75, 1.30, .30, -.2], cu: .15, sp: .8 }, { arm: [.35, .62, .22], cu: .1, sp: .8 });      // right turn: over his toes, the back hand near the snow
const HEEL = feet({ hy: -.20, hx: .11, rx: .60, ry: -1.10, sx: .34, sy: .30, cx: .10, cy: .36, level: .72 }, { arm: [.95, .95, .30], cu: .2, sp: .7 }, { arm: [.55, 1.30, .35], cu: .15, sp: .8 });            // left turn: he sits back into it
const STOP = feet({ hy: -.17, hx: .10, rx: .50, ry: -1.15, sx: .20, sy: .3, cx: .05, cy: .35, level: .85 }, { arm: [.6, 1.45, .3], cu: 0, sp: 1 }, { arm: [.1, 1.5, .3], cu: 0, sp: 1 });
const FLOAT = feet({ hy: -.10, rx: .26, ry: -.95, sx: .16, sy: .25, cx: .04, cy: .30, level: .9 }, { arm: [.25, 1.75, .35], cu: .1, sp: .9 }, { arm: [-.05, 1.65, .45], cu: .1, sp: .9 });
const HOLD = feet({ hy: -.265, hx: .02, rx: .62, ry: -1.02, sx: .52, sy: .10, cx: .26, cy: .12, level: .85 }, { arm: [-.35, 1.95, .25], cu: .1, sp: .9 }, { arm: [.6, .5, .2], cu: 1 });                          // one hand on the board
const BALL = feet({ hy: -.265, rx: .60, ry: -1.02, sx: .60, sy: .20, cx: .35, cy: .22, nx: .4, level: .3 }, { arm: [1.0, .35, 1.2, .3], cu: .8 }, { arm: [.8, .35, 1.2, .3], cu: .8 });
const SIT = full({ hy: -.30, hz: -.02, rx: -.10, sx: .10, cx: .08, level: .9, B: { fx: .005, fy: -.17, fz: .30, fp: .25, fw: .12, fk: .15, arm: [.7, .25, .7], cu: .7 } });
// riding backward: his feet stay where they are, and above them he is his own mirror image, so that he looks over the other shoulder
const ARMS = ['ax', 'ay', 'az', 'ex', 'ey', 'ez', 'wx', 'wy', 'wz', 'wf', 'cu', 'ci', 'sp', 'ku', 'kf', 'ab'], TURN = ['sy', 'cy', 'ny', 'hz', 'rz', 'sz', 'cz', 'nz'];
function switched(A, w) { const to = (i, x) => { A[i] += (x - A[i]) * w; }; to(C.ry, -PI - A[C.ry]); for (const k of TURN) to(C[k], -A[C[k]]); for (const k of ARMS) { const l = A[C.L[k]], r = A[C.R[k]]; to(C.L[k], r); to(C.R[k], l); } }
export class Rider {
  constructor() { this.e = this.f = this.up = this.hold = this.spin = this.pitch = this.roll = this.dip = this.dipV = this.sw = this.low = this.cut = this.go = this.rail = this.side = 0; this.n = 0; }
  // fills A, gives back how the whole of him is turned about a point cen above the board, and what his hands hold
  step(dt, t, h, A) {
    const B = h.board, k = clamp((B.v - 6) / 20), q = this; q.l = damp(q.l || 0, B.up ? 0 : B.e, 12, dt); /* th: how the board lies over the way he goes. A bend to the right is one over his toes, and riding backward one over his heels */ const own = B.snow, th = own ? B.tail + B.spin : 0 /* the hoverboard adds its own (hover.js) */, ct = cos(th), st = sin(th); q.e = damp(q.e, B.up ? 0 : B.e * ct, 12, dt); q.sw = damp(q.sw, own && B.sw ? 1 : 0, 11, dt); q.low = damp(q.low, own && B.duck && !B.on ? 1 : 0, 10, dt); q.cut = damp(q.cut, B.cut || 0, 11, dt); q.go = damp(q.go, own && B.boost ? 1 : 0, 9, dt); q.rail = damp(q.rail, own && B.on ? 1 : 0, 12, dt); q.f = damp(q.f, B.up ? 0 : B.f, 6, dt); q.up = damp(q.up, B.up && B.airT > .06 ? 1 : 0, B.up ? 11 : 16, dt); q.spin = damp(q.spin, B.up ? clamp(B.vs / 6, -1, 1) : 0, 9, dt);
    if (h.landT < q.land0) q.dipV -= 1.2 + (h.landV || 0) * 4.6; q.land0 = h.landT; q.dipV += (-q.dip * 170 - q.dipV * 15) * dt; q.dip += q.dipV * dt; if (B.up && !q.was) { q.n++; q.dipV += B.power ? 1.5 : .3; } q.was = B.up;
    A.set(RIDE); const e = q.e, hard = min(1, abs(e) * (.45 + .55 * k) + q.cut * .35 * abs(ct)); blend(A, FAST, max(0, q.f, q.go, q.low) * .85 * (1 - abs(e))); if (q.rail > .01) blend(A, STOP, q.rail * .75); blend(A, e > 0 ? TOE : HEEL, hard); blend(A, STOP, max(0, -q.f)); blend(A, LOW, B.up ? 0 : max(sm(0, 1, B.load), q.low * .45 * (1 - q.cut))); A[C.hy] -= .05 * q.cut * (1 - q.low * .3);
    // in the air: arms wide, and when there is time a hand on the board
    const flip = B.rolled > 0 && B.rolled < 1 ? 1 : 0; q.ball = damp(q.ball || 0, flip, 12, dt); const time = B.up && B.airT > .20 && (B.left ?? 0) > .24 && !flip && (B.power || B.duck) ? 1 : 0; q.hold = damp(q.hold, time, time ? 10 : 9, dt); if (q.up > .01) { blend(A, FLOAT, q.up); blend(A, HOLD, q.up * q.hold); blend(A, BALL, q.ball); A[C.cy] += q.spin * -.35; A[C.ny] += q.spin * -.5; }
    if (q.sw > .01) switched(A, q.sw);
    // small things: the snow under him shakes him, his arms look for balance, his head turns into the bend
    const g = 1 - q.up, sh = g * (.3 + k * .7), w1 = sin(t * 2.7) * .6 + sin(t * 4.9 + 1) * .4; A[C.hy] += (sin(t * 23) * .5 + sin(t * 37 + 2) * .5) * .006 * sh + sin(t * 3.1) * .010 * g + clamp(q.dip, -.17, .07); A[C.sx] -= clamp(q.dip, -.2, .1) * 1.3; A[C.cx] -= clamp(q.dip, -.2, .1) * .8; A[C.cy] += w1 * .05 * g; A[C.ny] += -B.steer * .38 * g; A[C.nz] += e * .16;
    for (const [s, i] of [['L', 1], ['R', -1]]) { const wob = clamp(abs(B.wob) * 3) * sin(t * 19 + i); A[C[s].ay] += (w1 * i * .09 + sin(t * 21 + i) * .018 * sh) * (1 - q.hold) + wob * .5 - clamp(q.dip, -.1, .1) * 2.4; A[C[s].az] += wob * .35 + sin(t * 1.9 + i * 1.3) * .06 * g; }
    q.pitch = damp(q.pitch, -atan(B.slope), 22, dt); q.roll = damp(q.roll, B.up ? 0 : atan(B.bank) * .85, 16, dt); const lean = q.l * (.20 + .34 * k) * (1 + .45 * q.cut) + (own && B.on ? sin(t * 3.1) * .05 : 0), p = q.pitch, r = q.roll + lean + clamp(B.wob, -.5, .5) * .55; /* the slope of the way and the lean into the bend, as one who stands across to them has them */
    const T = q.hold * q.up; const back = q.sw > .5; return { flipX: p * ct - r * st + B.flip, flipZ: p * st + r * ct, cen: .50 * q.ball, gw: T, grab: T > .02 ? q.n % 2 ? { [back ? 'L' : 'R']: v(-.20, .05, back ? .02 : -.02) } : { [back ? 'R' : 'L']: v(.17, .06, back ? -.30 : .30) } : null };
  }
  sit(dt, t, h, A) { if (h.seat.pose) return h.seat.pose(dt, t, h, A); A.set(SIT); const s = h.seat, u = sin(t * 2.3); A[C.L.fz] += u * .05; A[C.R.fz] -= u * .05; A[C.L.fy] += abs(u) * .015; A[C.cy] += sin(t * .8) * .12; A[C.ny] += sin(t * .8) * .25; return { flipX: s.sway, flipZ: s.sway * .4, cen: 1.6, gw: 1, grab: { L: v(.30, .30, .26), R: v(-.30, .30, .26) } }; }
}
// what the board leaves in the snow: a row of places, broken where he flew
export class Track {
  constructor() { this.L = []; }
  add(p, x, z, w, on) { const l = this.L.at(-1); if (!on) { if (l && l.length) this.L.push([]); return; } const s = l || (this.L.push([]), this.L[0]), o = s.at(-1); if (o && o.p.distanceToSquared(p) < .5) return; s.push({ p: p.clone(), x: x * w, z: z * w }); let n = 0; for (const q of this.L) n += q.length; while (n > 130) { this.L[0].shift(); n--; if (!this.L[0].length && this.L.length > 1) this.L.shift(); } }
  draw(ink) { for (const s of this.L) { if (s.length < 2) continue; const M = s.map(q => v(q.p.x, q.p.y + .035, q.p.z)); for (const k of [-1, 1]) ink.band(s.map(q => v(q.p.x + q.x * k, q.p.y + .035, q.p.z + q.z * k)), M, '#8fabd6', .6); } }
}
