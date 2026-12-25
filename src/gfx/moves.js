// How Hob holds himself, as numbers: poses, the keys of his steps, his blows and his gestures. hobgfx.js mixes them and puts them on his bones.
// A pose is a row of channels. Turns are radians. Feet: metres from where the model's feet rest. Hands: lengths of his arm from the shoulder.
// Everything that belongs to a side is written as "outwards", so the same words fit both.
import { curve, clamp, mix, sm } from './pose.js';
const { sin, cos, PI, abs, max, min } = Math;
const BODY = ['hx', 'hy', 'hz', 'rx', 'ry', 'rz', 'sx', 'sy', 'sz', 'cx', 'cy', 'cz', 'nx', 'ny', 'nz', 'level'];
// foot: x out, y up, z ahead, pitch (heel up), turned out, toe, knee out. arm: x y z, elbow x y z, wrist turn x y z and how much it counts (else the hand follows the arm), curl, first finger, spread, clavicle up and ahead, body (1: the hand stays with the body, not with the chest)
const SIDE = ['fx', 'fy', 'fz', 'fp', 'fw', 'ft', 'fk', 'ax', 'ay', 'az', 'ex', 'ey', 'ez', 'wx', 'wy', 'wz', 'wf', 'cu', 'ci', 'sp', 'ku', 'kf', 'ab'];
export const C = { n: BODY.length + SIDE.length * 2, L: {}, R: {} }; BODY.forEach((k, i) => { C[k] = i; }); SIDE.forEach((k, i) => { C.L[k] = BODY.length + i; C.R[k] = BODY.length + SIDE.length + i; });
export const FOOT = [0, 1, 2, 3, 4, 5, 6], pose = () => new Float64Array(C.n);
// {hy, L: {..}, R: {..}, B: {..}} -> [[channel, value], ...]. arm: [swing ahead, out, elbow] is worked out here
export function fk(sw, out, el, tw = 0) { const ux = sin(out), uy = -cos(out) * cos(sw), uz = cos(out) * sin(sw), f = sw + el, fx = sin(out) * .4 - sin(tw), l = Math.hypot(fx, cos(f), sin(f)); return [ux * .554 + fx / l * .446, uy * .554 - cos(f) / l * .446, uz * .554 + sin(f) / l * .446, ux * .554 + .02, uy * .554 + sin(sw) * .1, uz * .554 - cos(sw) * .1 - .05]; }
const ARM = ['ax', 'ay', 'az', 'ex', 'ey', 'ez'];
export function P(o) { const L = []; for (const k in o) if (k === 'L' || k === 'R' || k === 'B') for (const s of k === 'B' ? ['L', 'R'] : [k]) for (const q in o[k]) { if (q === 'arm') fk(...o[k].arm).forEach((v, i) => L.push([C[s][ARM[i]], v])); else { if (!(q in C[s])) throw Error('channel ' + q); L.push([C[s][q], o[k][q]]); } } else { if (!(k in C)) throw Error('channel ' + k); L.push([C[k], o[k]]); } return L; }
export const put = (A, L, w = 1) => { for (const [i, v] of L) A[i] += (v - A[i]) * w; return A; }, add = (A, L, w = 1) => { for (const [i, v] of L) A[i] += v * w; return A; }, blend = (A, B, w) => { if (w > 0) for (let i = 0; i < A.length; i++) A[i] += (B[i] - A[i]) * w; return A; };
const base = pose(); base[C.level] = .85; put(base, P({ B: { ex: .3, ey: -.6, ez: -.6, fk: .12, cu: .35, ax: .3, ay: -.9 } })); export const full = o => { const A = base.slice(); return put(A, P(o)); };

// ---- standing: the weight is on one leg, nothing is even
export const STAND = full({ hx: .016, hy: -.012, rz: .05, ry: .10, rx: .02, sx: .02, sz: -.05, cz: -.045, cy: -.05, cx: .01, L: { fx: .048, fz: -.03, fw: .34, arm: [-.05, .28, .55, .1], cu: .42, sp: .1, wz: 0 }, R: { fx: .070, fz: .055, fw: .48, fk: .3, arm: [-.12, .34, 1.15, .22], cu: 1, wx: .75, wy: .2, wz: .25, wf: .7 } });
// ready for trouble: low, wide, on his toes
export const READY = full({ hy: -.065, hz: -.01, rx: .16, ry: -.18, sx: .06, cx: .06, cy: -.10, B: { fw: .3, fk: .35 }, L: { fx: .045, fz: .075, arm: [.35, .55, 1.35, .3], cu: .55, sp: .3 }, R: { fx: .05, fz: -.085, fp: .22, arm: [-.35, .55, 1.6, .15], cu: 1, wx: .45, wy: .1, wz: .2, wf: .7 } });
export const CROUCH = full({ hy: -.185, hz: -.045, rx: .42, sx: .22, cx: .14, B: { fw: .35, fk: .55, fx: .045 }, L: { fz: .11, arm: [.75, .45, 1.1, .3], cu: .4, sp: .3 }, R: { fz: -.10, fp: .55, arm: [.15, .55, 1.5, .1], cu: 1, wx: .5, wf: .7 } });

// ---- steps: one leg, from the moment the heel comes down. phase, ahead, up, pitch, toe (legs long)
export const RUN = { feet: curve([[0, .52, .02, -.30, .25], [.045, .24, 0, .0, 0], [.13, -.27, .02, .12, 0], [.235, -.80, .26, .98, 0], [.33, -.90, .50, 1.55, -.1], [.46, -.58, .62, 1.55, -.15], [.60, .06, .54, .80, 0], [.73, .60, .48, .15, .15], [.86, .84, .28, -.22, .3], [.95, .70, .09, -.36, .35]], 1), off: .24, stride: 2.45,
  // twice each round: height, lean
  hip: curve([[0, -.036, .03], [.16, -.098, .075], [.46, -.004, .04], [.72, .056, -.035]], 1),
  // the arm on the side of the leg that has just come down: swing, out, elbow, across
  arm: curve([[0, -1.18, .38, 1.35, .05], [.14, -1.02, .36, 1.45, .05], [.36, .30, .26, 1.75, .35], [.50, 1.02, .22, 1.95, .75], [.64, .92, .22, 2.05, .8], [.86, -.45, .32, 1.55, .15]], 1) };
export const WALK = { feet: curve([[0, .55, .03, -.34, .3], [.07, .42, 0, 0, 0], [.30, -.05, 0, .02, 0], [.50, -.46, .03, .22, 0], [.62, -.66, .22, .80, 0], [.72, -.36, .30, .68, 0], [.84, .22, .20, .08, .15], [.95, .56, .10, -.32, .3]], 1), off: .56, stride: 1.02,
  hip: curve([[0, -.020, .0], [.2, -.026, .01], [.6, .002, 0], [.8, -.004, 0]], 1), arm: curve([[0, -.50, .24, .45, .1], [.25, -.15, .22, .5, .15], [.5, .45, .2, .8, .3], [.75, .05, .22, .6, .2]], 1) };

// ---- in the air
export const LEAP = [ // going up, floating, coming down. a: the leg that swings ahead (L here)
  full({ hy: .02, rx: .20, ry: -.22, sx: -.04, cx: -.08, cy: .30, L: { fx: 0, fy: .27, fz: .27, fp: .25, arm: [-1.1, .75, .9], cu: .5, sp: .5 }, R: { fx: .01, fy: -.02, fz: -.34, fp: 1.25, arm: [1.35, .35, 1.2, .3], cu: 1, wx: -.2, wf: .4 } }),
  full({ hy: .03, rx: .10, ry: -.12, sx: .04, cx: .02, cy: .18, L: { fx: .02, fy: .25, fz: .22, fp: .1, arm: [-.35, 1.25, .7], cu: .25, sp: .7 }, R: { fx: .03, fy: .20, fz: -.24, fp: 1.1, arm: [.5, 1.1, 1.0, .1], cu: 1, wx: .3, wf: .4 } }),
  full({ hy: .02, rx: -.02, ry: .06, sx: .10, cx: .06, L: { fx: .03, fy: .02, fz: .20, fp: -.25, arm: [.3, 1.75, .5], cu: .2, sp: .8 }, R: { fx: .04, fy: .13, fz: -.02, fp: .35, arm: [.2, 1.65, .7], cu: 1, wx: .5, wf: .4 } })];
export const HOP = [ // the same from standing
  full({ hy: .03, rx: -.06, sx: -.08, cx: -.10, L: { fx: 0, fy: .02, fz: -.05, fp: 1.2, arm: [2.55, .95, .15], cu: .15, sp: .7 }, R: { fx: .01, fy: .16, fz: .12, fp: .55, arm: [2.2, .95, .35], cu: 1, wx: -.4, wf: .3 } }),
  full({ hy: .02, rx: .12, sx: .10, cx: .05, L: { fx: .04, fy: .21, fz: .06, fp: .7, arm: [.4, 1.35, .6], cu: .25, sp: .7 }, R: { fx: .04, fy: .26, fz: .14, fp: .35, arm: [.4, 1.25, .8], cu: 1, wx: .3, wf: .4 } }),
  full({ hy: .02, rx: .04, sx: .12, cx: .05, L: { fx: .05, fy: .04, fz: .10, fp: .0, arm: [.3, 1.8, .45], cu: .2, sp: .8 }, R: { fx: .05, fy: .02, fz: .04, fp: .25, arm: [.3, 1.7, .65], cu: 1, wx: .5, wf: .4 } })];
export const TUCK = full({ hy: 0, rx: .30, sx: .55, cx: .40, nx: .5, level: .15, B: { fx: -.01, fy: .27, fz: .16, fp: .55, fk: .35, arm: [1.0, .25, 1.15, .25], cu: .85 }, R: { cu: 1 } });
export const STAR = full({ hy: .02, rx: -.05, sx: -.12, cx: -.10, L: { fx: .10, fy: .10, fz: .10, fp: .5, arm: [.3, 1.9, .25], cu: 0, sp: 1 }, R: { fx: .09, fy: .06, fz: -.12, fp: 1.0, arm: [.1, 1.8, .35], cu: 1, wf: .2 } });
export const LAYOUT = full({ hy: .02, rx: -.12, sx: -.16, cx: -.18, level: .3, L: { fy: .02, fz: -.10, fp: 1.35, arm: [2.75, .8, .12], cu: .2 }, R: { fy: .06, fz: -.03, fp: 1.3, arm: [2.55, .8, .25], cu: 1, wf: .2 } });
export const LONG = full({ hy: .02, rx: 1.02, sx: -.08, cx: -.12, level: .75, L: { fx: 0, fy: .10, fz: -.10, fp: 1.3, arm: [2.75, .25, .15], cu: .1, sp: .4 }, R: { fx: .01, fy: .16, fz: .06, fp: 1.0, arm: [-.35, .5, .5], cu: 1, wx: .6, wf: .4 } });
export const GLIDE = full({ hy: .02, rx: .34, sx: -.05, cx: -.14, level: .8, L: { fx: .03, fy: .14, fz: -.16, fp: 1.0, fk: .3, arm: [.35, 1.72, .30, -1.1], cu: .1, sp: .9 }, R: { fx: .03, fy: .20, fz: -.06, fp: .8, fk: .3, arm: [.35, 1.66, .4, -1], cu: 1, wx: .3, wf: .4 } });
export const RAIL = full({ hy: -.20, hz: -.05, rx: .34, ry: -.95, sy: .30, cy: .30, ny: .28, sx: .16, nx: -.14, L: { fx: -.095, fz: .24, fp: .0, fw: -.5, fk: .7, arm: [.55, 1.62, .25, -1.1], cu: .15, sp: .9 }, R: { fx: -.10, fz: -.22, fp: .22, fw: 1.1, fk: .8, arm: [-.45, 1.45, .5, -1.0], cu: 1, wx: .2, wf: .5 } });
export const HANG = full({ hy: .0, rx: .0, sx: -.05, cx: -.05, level: .7, B: { ku: .5, cu: 1 }, L: { fy: .12, fz: -.10, fp: 1.0 }, R: { fy: .20, fz: -.02, fp: .8 } });
export const DEAD = full({ hy: -.36, hz: .02, rx: 1.35, rz: .15, sx: .15, cx: .10, nx: .2, ny: .9, level: .1, L: { fx: .03, fy: .0, fz: -.42, fp: 1.4, arm: [1.7, .9, .7], cu: .3 }, R: { fx: .07, fy: .02, fz: -.36, fp: 1.4, arm: [.5, .9, .6], cu: .4 } });

// ---- moves with a beginning and an end. Each channel runs through its own keys; one that is not named stays with what the body is doing. '+': on top of it
export class Clip {
  constructor(len, keys, o = {}) { this.len = len; this.in = o.in ?? .10; this.out = o.out ?? .16; this.hold = o.hold; const T = {}; this.plus = !!o.plus; for (const [t, q] of keys) for (const [i, v] of P(q)) (T[i] ??= []).push([t, v]); this.T = Object.entries(T).map(([i, r]) => [+i, curve(r)]); }
  put(A, t, len = this.len, w = 1) { const k = min(1, t / this.in) * (this.hold ? 1 : min(1, max(0, (len - t) / this.out))) * w, e = k * k * (3 - 2 * k), s = t * this.len / len, o = Clip.o; if (e <= 0) return; for (const [i, f] of this.T) { f(s, o); if (this.plus) A[i] += o[0] * e; else A[i] += (o[0] - A[i]) * e; } }
}
Clip.o = [0];
// landing: how far he goes down depends on how hard it was
export const LAND = new Clip(.42, [[0, { hy: -.02, rx: 0, sx: 0, cx: 0, nx: 0, B: { ay: .25, ax: .15 } }], [.075, { hy: -.17, hz: -.03, rx: .30, sx: .22, cx: .16, nx: .15, B: { ay: -.10, ax: .25, az: -.1, fk: .5 } }], [.20, { hy: -.075, rx: .10, sx: .10, cx: .04, B: { ay: .0, ax: .08 } }], [.32, { hy: .012, rx: -.03, sx: -.02, cx: -.03, nx: -.03, B: { ay: 0, ax: 0, fk: 0 } }], [.42, { hy: 0, hz: 0, rx: 0, sx: 0, cx: 0, nx: 0, B: { az: 0 } }]], { plus: true, in: .03, out: .1 });
// he was fast and stops: heels in, arms ahead of him, then he comes back up over his feet
export const BRAKE = new Clip(.52, [[0, { rx: .1, sx: 0, hy: -.03, hz: 0 }], [.10, { rx: -.30, sx: .10, cx: .16, hy: -.10, hz: -.075, L: { fz: .13, fp: -.35, arm: [1.0, .8, .6], cu: .1, sp: 1 }, R: { fz: .02, fp: .1, arm: [.7, .8, 1.0] } }], [.24, { rx: .12, sx: .12, cx: .06, hy: -.075, hz: -.02, L: { fz: .09, fp: 0, arm: [.3, .7, .8], cu: .3, sp: .5 }, R: { fz: -.02, fp: 0, arm: [.1, .6, 1.1] } }], [.38, { rx: .0, sx: .0, cx: -.02, hy: -.01, hz: 0, L: { arm: [0, .35, .6] }, R: { arm: [-.05, .4, 1.1] } }]], { in: .06, out: .2 });
export const HURT = new Clip(.42, [[0, { rx: 0, cx: 0, nx: 0 }], [.06, { hy: -.07, hz: -.05, rx: -.22, sx: .18, cx: .34, nx: -.42, nz: .2, L: { ax: .75, ay: .15, az: .35 }, R: { ax: .35, ay: .1, az: .1 } }], [.2, { hy: -.05, hz: -.02, rx: .06, sx: .14, cx: .16, nx: .15, nz: -.1, L: { ax: .3, ay: 0, az: .2 }, R: { ax: .1, ay: 0, az: 0 } }], [.42, { hy: 0, hz: 0, rx: 0, sx: 0, cx: 0, nx: 0, nz: 0, L: { ax: 0, ay: 0, az: 0 }, R: { ax: 0 } }]], { plus: true, in: .02, out: .12 });

// ---- gestures. play(name, seconds)
const palm = { cu: .05, sp: .6, wf: .85 };
export const ACTS = {
  shrug: new Clip(1.3, [[0, { cx: 0, nz: 0 }], [.28, { cx: -.06, sx: .02, nz: .20, nx: -.08, B: { ku: .55, ax: .85, ay: -.30, az: .48, ex: .5, ey: -.7, ez: -.2, wx: -.1, wy: .7, wz: -1.45, ...palm } }], [.75, { cx: -.05, nz: .24, B: { ku: .6, ax: .90, ay: -.27, az: .46, wx: -.15, wy: .8, wz: -1.5 } }], [1.0, { cx: .02, nz: .05, B: { ku: 0, ax: .6, ay: -.6, az: .35 } }]], { in: .2, out: .3 }),
  point: new Clip(1.6, [[0, { cy: 0 }], [.16, { cy: -.25, rx: -.03, R: { ax: .45, ay: -.25, az: .15 } }], [.32, { cy: .34, rx: .10, ry: .10, sx: .05, nx: .05, R: { ax: .12, ay: .12, az: .98, ex: .5, ey: -.6, ez: 0, cu: .95, ci: -1, wx: -.05, wy: 0, wz: -.9, wf: .9, ku: .2, kf: .3 } }], [1.1, { cy: .30, rx: .08, ry: .08, R: { ax: .14, ay: .10, az: .97, cu: .95, ci: -1 } }], [1.4, { cy: 0, R: { ax: .4, ay: -.5, az: .4 } }]], { in: .12, out: .3 }),
  // knocks on the bomb behind him
  tap: new Clip(1.5, [[0, { ny: 0 }], [.30, { ny: -.75, nx: .05, nz: -.12, cy: -.15, sz: -.06, R: { ax: .30, ay: .12, az: -.52, ex: .9, ey: .3, ez: .1, cu: 1, wf: .2, ku: .5 } }], [.42, { R: { az: -.34 } }], [.52, { R: { az: -.55 } }], [.64, { R: { az: -.34 } }], [.74, { R: { az: -.55 } }], [.86, { ny: -.7, R: { az: -.38 } }], [1.15, { ny: -.25, cy: 0, R: { ax: .5, ay: -.3, az: .1 } }]], { in: .2, out: .3 }),
  scratch: new Clip(1.9, [[0, { nz: 0 }], [.32, { nz: -.26, nx: .16, ny: -.2, sz: -.05, L: { ax: .22, ay: 1.08, az: .10, ex: 1, ey: .3, ez: .1, cu: .55, ku: .55, wf: .3 } }], [.45, { L: { ay: 1.16 } }], [.56, { L: { ay: 1.05 } }], [.68, { L: { ay: 1.16 } }], [.80, { L: { ay: 1.05 } }], [.92, { L: { ay: 1.16 } }], [1.04, { L: { ay: 1.06 } }], [1.3, { nz: -.22, nx: .10, L: { ay: 1.08, ax: .3 } }]], { in: .22, out: .4 }),
  spin: new Clip(1.4, [[0, {}], [.2, { cz: -.08, nx: .14, ny: -.3, R: { ax: .55, ay: -.05, az: .45, ex: .7, ey: -.7, ez: -.2, wf: 1, wy: 0, wz: 0, wx: 0 } }], [1.05, { nx: .12, ny: -.25, R: { ax: .52, ay: -.08, az: .45, wx: PI * 6 } }], [1.18, { nx: 0, R: { ay: -.3, wx: PI * 6 + .3 } }]], { in: .12, out: .001 }),
  cheer: new Clip(1.6, [[0, { hy: -.03 }], [.14, { hy: -.11, rx: .15, sx: .1, B: { ay: -.6, az: .2 } }], [.34, { hy: .035, rx: -.12, sx: -.1, cx: -.16, nx: -.18, R: { ax: .30, ay: 1.0, az: .1, ex: .7, ey: .2, ez: .3, cu: 1, wx: -.2, wf: .8, ku: .6 }, L: { ax: .45, ay: -.2, az: .32, ex: .8, ey: -.5, ez: -.4, cu: 1, fp: .5 } }], [.55, { hy: -.02, R: { ay: .82 } }], [.75, { hy: .025, R: { ay: 1.0 } }], [.95, { hy: -.02, R: { ay: .84 } }], [1.2, { hy: 0, cx: -.08, nx: -.1, R: { ay: .95 } }]], { in: .1, out: .3 }),
  hips: new Clip(2, [[0, {}], [.3, { cx: -.06, nz: .06, sz: .05, B: { ax: .52, ay: -.72, az: -.04, ex: 1, ey: -.1, ez: -.5, cu: .8, wf: .3 } }], [1.7, { cx: -.04, B: { ax: .52, ay: -.72 } }]], { in: .25, out: .3 }),
  give: new Clip(1.5, [[0, {}], [.35, { rx: .10, cx: .06, B: { ax: -.02, ay: -.45, az: .82, ex: .8, ey: -.6, ez: 0, cu: .25, wz: -1.5, wf: .8 } }], [1.1, { B: { ay: -.42 } }]], { in: .2, out: .3 }),
  // standing about
  strap: new Clip(2.4, [[0, {}], [.45, { cx: -.04, cz: .05, nx: .12, ny: .2, L: { ax: -.28, ay: -.12, az: .42, ex: .9, ey: -.6, ez: .1, cu: .9, wf: .1 } }], [.8, { cz: .10, cy: .08, L: { ay: -.02, az: .46 } }], [1.0, { cz: -.02, hy: .008, L: { ay: -.20 } }], [1.7, { cx: -.02, L: { ay: -.14 } }]], { in: .3, out: .45 }),
  stretch: new Clip(2.8, [[0, {}], [.6, { cx: -.10, sx: -.06, nx: -.10, L: { ax: .5, ay: .75, az: .1, ex: 1, ey: .3, ez: .1, cu: .6 }, R: { ax: .5, ay: .6, az: -.05, ex: 1, ey: .2, ez: 0 } }], [1.3, { hy: .02, cx: -.24, sx: -.14, rx: -.06, nx: -.30, nz: .12, L: { ax: .42, ay: .98, az: -.05, cu: .1, sp: .9, fp: .3 }, R: { ax: .5, ay: .85, az: -.2, fp: .3 } }], [1.8, { hy: .015, cx: -.22, nx: -.28 }], [2.2, { hy: -.03, cx: .06, sx: .05, nx: .06, B: { ax: .4, ay: -.8, az: .1, fp: 0 } }]], { in: .35, out: .5 }),
  check: new Clip(3, [[0, {}], [.4, { nx: .32, ny: -.28, cx: .06, R: { ax: .10, ay: -.38, az: .62, ex: .8, ey: -.7, ez: -.2, wx: -.1, wy: .9, wz: -.1, wf: 1 }, L: { ax: .02, ay: -.45, az: .72, ex: .9, ey: -.6, ez: 0, cu: .5 } }], [1.1, { nx: .34, nz: .16, R: { wz: -.8 } }], [1.6, { nz: -.1, R: { wz: .4 } }], [2.0, { L: { ay: -.35, az: .70 } }], [2.1, { L: { ay: -.46 } }], [2.4, { nx: .2 }]], { in: .35, out: .45 }),
  peer: new Clip(2.8, [[0, {}], [.4, { ny: .70, cy: .22, nx: -.06, hx: .02 }], [1.1, { ny: .75, nx: .02 }], [1.55, { ny: -.65, cy: -.20, nx: -.05 }], [2.2, { ny: -.70, nx: .04 }]], { in: .3, out: .5 }),
};
// ---- while he talks: hands and head, one for each stress, chosen by what the words are like
export const SAY = {
  chop: new Clip(.62, [[0, { nx: 0, L: { ax: .30, ay: -.42, az: .62 } }], [.12, { nx: -.05, L: { ax: .32, ay: -.24, az: .60, ex: .7, ey: -.8, ez: -.2, cu: .12, sp: .15, wz: .15, wf: .8 } }], [.24, { nx: .12, cx: .04, L: { ay: -.52, az: .70 } }], [.4, { nx: .03, L: { ay: -.44, az: .64 } }]], { in: .12, out: .22 }),
  open: new Clip(1.05, [[0, {}], [.20, { nz: .10, cx: -.03, ku: 0, L: { ax: .55, ay: -.40, az: .60, ex: .7, ey: -.7, ez: -.3, wy: .4, wz: -1.35, wf: .85, cu: .08, sp: .5, ku: .15 } }], [.55, { nz: .14, L: { ax: .74, ay: -.42, az: .56, wy: .6 } }], [.8, { nz: .06, L: { ax: .6, ay: -.55, az: .5 } }]].map(([t, o]) => { const { ku, ...r } = o; return [t, r]; }), { in: .2, out: .32 }),
  both: new Clip(1.15, [[0, {}], [.2, { nx: -.06, cx: -.05, B: { ax: .48, ay: -.36, az: .56, ex: .7, ey: -.7, ez: -.3, ku: .2 }, L: { wy: .5, wz: -1.3, wf: .85, cu: .06, sp: .6 } }], [.5, { nx: .05, B: { ax: .72, ay: -.44, az: .52, ku: .35 } }], [.85, { nx: 0, B: { ax: .6, ay: -.5, ku: .1 } }]], { in: .18, out: .34 }),
  two: new Clip(1.25, [[0, {}], [.2, { nx: -.06, cx: -.05, B: { ax: .48, ay: -.36, az: .56, ex: .7, ey: -.7, ez: -.3, ku: .25, wy: .5, wz: -1.3, wf: .85, cu: .04, sp: .6 } }], [.42, { nx: .05, nz: .06, L: { ax: .74, ay: -.38, az: .52, ku: .4 }, R: { ax: .62, ay: -.46, az: .50, ku: .3 } }], [.62, { L: { ay: -.46 }, R: { ay: -.36, ax: .70 } }], [.95, { nx: 0, nz: 0, B: { ax: .6, ay: -.5, ku: .1, cu: .15 } }]], { in: .18, out: .36 }),
  thumb: new Clip(1.0, [[0, {}], [.22, { ny: .12, cy: .10, L: { ax: .48, ay: .02, az: .10, ex: .9, ey: -.5, ez: -.1, cu: 1, sp: 0, wx: -1.2, wy: 1.2, wf: .6 } }], [.38, { L: { az: -.06, ay: .06 } }], [.55, { L: { az: .06 } }], [.7, { L: { az: -.02 } }]], { in: .2, out: .3 }),
  finger: new Clip(.95, [[0, {}], [.18, { nx: -.06, L: { ax: .26, ay: -.06, az: .52, ex: .6, ey: -.8, ez: -.2, cu: .95, ci: -1, wx: -1.05, wf: .9 } }], [.30, { nx: .12, L: { ay: -.16, wx: -.65 } }], [.42, { nx: 0, L: { ay: -.05, wx: -1.05 } }], [.54, { nx: .10, L: { ay: -.16, wx: -.65 } }]], { in: .16, out: .28 }),
  nod: new Clip(.5, [[0, { nx: 0 }], [.12, { nx: -.08 }], [.26, { nx: .20, cx: .03 }], [.4, { nx: -.02, cx: 0 }]], { plus: true, in: .06, out: .1 }),
  shake: new Clip(.9, [[0, { ny: 0 }], [.14, { ny: .26, nx: .06 }], [.34, { ny: -.28 }], [.54, { ny: .22 }], [.72, { ny: -.08, nx: 0 }]], { plus: true, in: .08, out: .16 }),
  tilt: new Clip(1.1, [[0, { nz: 0 }], [.25, { nz: .22, nx: -.05, cz: .03 }], [.8, { nz: .20 }]], { plus: true, in: .1, out: .3 }),
  lean: new Clip(1.2, [[0, { rx: 0 }], [.3, { rx: .14, cx: .05, nx: -.08, hz: .015 }], [.85, { rx: .12, nx: -.06 }]], { plus: true, in: .1, out: .3 }),
};
export { FEEL };
// ---- faces: lid (0 open, 1 shut), brow up, brow turned in (cross), lower lid, corners up and out, jaw, lip ends of the scale are -1 and 1
const FEEL = { ok: { lid: .08 }, air: { lid: -.08, up: .45, wide: .25, jaw: .03 }, angry: { lid: .30, up: -.7, in: .9, low: .35, corn: -.45, jaw: .02 }, hurt: { lid: .75, up: -.3, in: -.4, low: .7, corn: -.7, jaw: .3, wide: .5 }, sad: { lid: .38, up: .35, in: -.9, corn: -.7 }, tired: { lid: .55, up: -.2, in: -.2, corn: -.25 }, wide: { lid: -.25, up: 1, in: -.2, corn: -.1, jaw: .16 }, happy: { lid: .15, up: .5, low: .55, corn: .9, wide: .4 }, fight: { lid: .22, up: -.35, in: .6, low: .3, corn: -.2, wide: .3 }, effort: { lid: .36, up: -.5, in: .8, low: .6, jaw: .22, wide: .9, corn: -.1 } };
// mouth shapes by letter: jaw, wide (corners out), round (corners in, lips ahead), closed lips, tongue
export const MOUTH = { a: [.34, .15, 0, 0, 0], e: [.20, .55, 0, 0, .1], i: [.14, .75, 0, 0, .1], o: [.30, -.2, .8, 0, 0], u: [.12, -.4, 1, 0, 0], y: [.13, .6, 0, 0, .1], m: [0, 0, 0, 1, 0], b: [0, .1, 0, 1, 0], p: [0, .1, 0, 1, 0], f: [.05, .2, 0, .5, 0], v: [.05, .2, 0, .5, 0], w: [.07, -.4, 1, 0, 0], l: [.18, .2, 0, 0, 1], t: [.08, .3, 0, 0, .8], d: [.10, .3, 0, 0, .8], n: [.08, .25, 0, 0, .8], s: [.05, .5, 0, 0, 0], r: [.10, -.1, .5, 0, .3], ' ': [.03, 0, 0, .2, 0], '.': [0, 0, 0, .4, 0], ',': [.02, 0, 0, .3, 0] };
export const OTHER = [.12, .2, 0, 0, .2];
