// How the Stacker moves: eight metres of head clerk who carries a box as big as a room. The rules of the fight are in src/places/hall_cast.js, the lengths of the moves in src/places/stacker_moves.js; this only shows them.
// His boots are planted and only leave the ground in steps (gait); hips, back, shoulders and arms follow from which boot carries him. On top of that lie the moves (CLIPS). While he holds the box, the box has a way of its own
// through the air and his hands hold on to it: the arms are worked out from where it is, never the other way round, so it can't slide in his hands.
// Places are in the body's own space: x to his left, z forward, metres. Turns: + pitch bows, + yaw turns to his left, + roll lifts his left side.
import * as THREE from 'three'; import { Prop } from './model.js'; import { MOVE, BIG } from '../places/stacker_moves.js';
import { eu, damp, clamp, sm, mix, reach, curve, Spring, wrap } from './pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, PI, max, min, random, hypot, exp, sqrt, floor } = Math, TAU = PI * 2;
const v = (x, y, z) => new V3(x, y, z), rnd = (a, b) => a + random() * (b - a), UP = v(0, 1, 0), ONE = v(1, 1, 1);
const a = new V3(), b0 = new V3(), b1 = new V3(), qa = new Q4(), qb = new Q4(), qc = new Q4(), M0 = new THREE.Matrix4(), ex = new V3(), ey = new V3(), ez = new V3();
// ---- his measures: hips and ankles above the floor, half the width between the boots, how long a leg gets, from the ankle to the ball of the foot
const HIP = 3.15, ANKLE = .62, WIDE = .98, LEG = 2.44, BALL = .74, HANG = { L: [2.18, 2.62, .25], R: [-2.18, 2.62, .25] };
// where the hands take the box: the hold in its side, and its lower rim when it is over his head. Up there it stands on his hands
const HOLD = [1.72, 1.62, 0], RIM = [1.70, .02, 0], OVER = [8.72, .15, 0];
// ---- the moves. Time, then: up, forward, hips pitch yaw roll, back pitch yaw roll, neck (metres it slides out), head pitch, yaw, jaw
const N = 12, still = t => [t, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], CARRY = t => [t, -.12, 0, -.04, 0, 0, -.06, 0, 0, -.35, 0, 0, .25];
const BENT = t => [t, -1.05, .42, .50, 0, 0, .82, 0, 0, .25, .10, 0, .2];
const CLIPS = {
  // down to it with the knees first, hands into the holds, a heave off the floor, and over his head in one go
  lift: { body: [still(0), [.16, -.55, .25, .20, 0, 0, .42, 0, 0, .1, .1, 0, 0], [.34, -1.10, .45, .46, 0, 0, .80, 0, 0, .1, .1, 0, .1], [.44, -1.16, .30, .50, 0, 0, .78, 0, 0, 0, 0, 0, .5], [.62, -.62, -.25, .12, 0, 0, .22, 0, 0, -.2, -.2, 0, .8], [.80, -.10, -.30, -.16, 0, 0, -.26, 0, 0, -.35, -.2, 0, .8], [.94, .06, 0, -.02, 0, 0, -.02, 0, 0, -.35, 0, 0, .4], [1.02, -.26, .05, .02, 0, 0, .02, 0, 0, -.35, 0, 0, .2], CARRY(MOVE.lift)],
    box: [[.35, 0, 3.6, 0], [.46, .12, 3.45, -.04], [.62, 2.5, 3.0, -.16], [.80, 6.6, 1.9, -.22], [.94, 9.0, .35, .04], [1.02, 8.5, .10, .02], [1.1, ...OVER]], hold: [.22, .35], rim: [.60, .84] },
  // rears back with it, and claps it down with everything he has. What it stands on is the mark, however far that is
  slam: { body: [CARRY(0), [.10, -.40, -.05, -.06, 0, 0, -.12, 0, 0, -.35, 0, 0, .5], [.24, .02, -.42, -.26, 0, 0, -.42, 0, 0, -.35, .1, 0, 1], [.36, .08, .25, .06, 0, 0, .10, 0, 0, -.3, .1, 0, 1], [.5, -.86, .72, .42, 0, 0, .74, 0, 0, 0, .1, 0, .5], [.57, -1.10, .72, .50, 0, 0, .90, 0, 0, 0, .15, 0, .1], [.70, -.98, .60, .46, 0, 0, .78, 0, 0, .1, .05, 0, .1], BENT(1.0)],
    box: [[0, ...OVER], [.10, 8.45, .05, -.05], [.24, 8.80, -.85, -.42], [.33, 8.4, .8, .05], [.42, 5.0, 2.9, .26], [.5, 0, 3.6, 0]], hold: [-1, -1], rim: [.40, .30] },
  again: { body: [BENT(0), [.10, -1.15, .30, .50, 0, 0, .80, 0, 0, 0, 0, 0, .4], [.25, -.50, -.20, .10, 0, 0, .18, 0, 0, -.2, 0, 0, .8], [.36, -.05, -.25, -.14, 0, 0, -.22, 0, 0, -.35, 0, 0, .5], [.46, .02, 0, 0, 0, 0, 0, 0, 0, -.35, 0, 0, .3], CARRY(MOVE.again)],
    box: [[0, 0, 3.6, 0], [.08, .15, 3.5, -.05], [.22, 2.8, 3.0, -.18], [.36, 7.0, 1.7, -.20], [.47, 8.95, .3, .04], [MOVE.again, ...OVER]], hold: [-1, -1], rim: [.18, .34] },
  // got him! A hand on the lid, two pats, an ear to it, and it jumps under his ear
  caught: { body: [BENT(0), [.28, -.10, -.10, -.06, 0, 0, -.10, 0, 0, .1, -.1, 0, .8], [.48, -.30, .45, .14, -.06, 0, .34, -.10, 0, .1, .1, 0, .5], [.80, -.30, .45, .14, -.06, 0, .32, -.10, 0, .15, .1, 0, .6], [1.12, -.80, .55, .26, .10, -.08, .56, .20, -.20, .5, .1, .5, 0], [1.38, -.82, .55, .26, .10, -.08, .56, .20, -.20, .55, .1, .5, 0], [1.48, .05, -.30, -.12, 0, 0, -.22, 0, 0, .9, -.2, 0, 1.1], [1.66, -.25, -.10, 0, 0, 0, .05, 0, 0, .5, 0, 0, .8], BENT(MOVE.caught)] },
  // it comes loose all at once: he sits back into nothing, arms going round, and catches himself
  free: { body: [BENT(0), [.08, -.75, -.10, .20, 0, 0, .35, 0, 0, .2, 0, 0, .8], [.22, -.60, -.75, -.30, .06, .06, -.42, .06, .08, .5, -.1, 0, 1.1], [.40, -.42, -.55, -.22, -.05, -.05, -.24, -.10, -.08, .6, .1, 0, 1], [.58, -.30, -.10, .10, 0, 0, .18, 0, .03, .1, .1, 0, .6], still(MOVE.free)] },
  // a kettle on the boil: stamps his boots, then the head shoots up on its mast and he yells; and he points at who is to blame
  roar: { body: [still(0), [.14, -.45, 0, .08, 0, 0, .26, 0, 0, -.35, .2, 0, 0], [.30, -.10, 0, 0, .05, .10, .10, -.12, -.06, -.3, .1, .1, .1], [.42, -.42, 0, .06, 0, 0, .22, 0, 0, -.35, .2, 0, .1], [.58, -.10, 0, 0, -.05, -.10, .10, .12, .06, -.3, .1, -.1, .1], [.70, -.42, 0, .06, 0, 0, .22, 0, 0, -.35, .2, 0, .1], [.86, -.75, -.1, .16, 0, 0, .42, 0, 0, -.35, .3, 0, 0], [1.04, .08, .05, -.10, 0, 0, -.30, 0, 0, 1.35, -.40, 0, 1.3], [1.72, .05, .05, -.08, 0, 0, -.26, 0, 0, 1.45, -.36, 0, 1.3], [1.88, -.55, .30, .16, -.05, 0, .30, -.10, 0, -.35, .1, 0, .2], [1.98, -.38, .30, .12, .20, 0, .22, .35, 0, -.1, 0, 0, .7], [2.2, -.36, .28, .12, .18, 0, .20, .32, 0, 0, 0, 0, .6], still(MOVE.roar)] },
  dead: { body: [still(0), [.10, .05, -.30, -.18, .1, .05, -.36, .2, .1, .9, -.3, .2, 1.2], [.24, -.60, -.10, .05, -.1, -.06, .10, -.2, -.12, .6, .1, -.3, 1], [.40, -1.45, .10, .20, 0, -.05, .50, .1, -.1, .8, .5, 0, .8], [.7, -1.55, .15, .24, 0, -.06, .62, .1, -.12, .7, .7, .1, .4]] },
};
for (const c of Object.values(CLIPS)) { c.B = curve(c.body); c.end = c.body.at(-1)[0]; if (c.box) c.P = curve(c.box); }
// a throw: back over the shoulder into the rack, up with one, and forward over his head. Time 0 is where he lets go
const THROW = curve([[-.62, -1.5, 4.4, 1.4], [-.42, -1.9, 7.0, -.4], [-.30, -1.0, 6.6, -1.35], [-.20, -1.7, 7.6, -1.0], [-.08, -1.9, 8.2, .3], [0, -1.3, 7.3, 1.9], [.08, -.5, 5.2, 2.7], [.20, .1, 4.0, 2.0], [.40, -1.3, 4.0, 1.5]]);
// tugging at a box that is stuck: at it, a pull, it slips out of his hands, he gets his breath back
const TUG = 1.5, PULL = curve([[0, ...BENT(0).slice(1)], [.16, -1.26, .60, .56, 0, 0, .84, 0, 0, .1, .15, 0, .1], [.34, -.92, .10, .40, 0, 0, .66, 0, 0, .1, .05, 0, .5], [.80, -.80, -.08, .40, 0, 0, .60, 0, 0, .1, -.05, 0, .8], [.92, -.72, -.55, .16, 0, 0, .28, 0, 0, .5, -.1, 0, 1], [1.05, -1.05, .10, .56, 0, 0, .92, 0, 0, .3, .3, 0, .7], [1.30, -1.0, .34, .52, 0, 0, .88, 0, 0, .3, .2, 0, .8], BENT(TUG)]);

export class Stacker {
  constructor(g, thud) {
    this.g = g; this.thud = thud; this.S = {}; this.off = []; this.L = ['L', 'R'].map((n, i) => ({ n, s: i ? -1 : 1, p: null, t: 1, d: .4, h: .5, w: 1, yw: g.f.yaw, from: v(0, 0, 0), l: v(0, ANKLE, 0), cy: -1, roll: 0 })); this.ph0 = 0; this.vel = v(0, 0, 0); this.om = 0; this.err = null; this.et = 9; this.out = null; this.dip = new Spring(130, 11); this.nod = new Spring(100, 9);
    this.H = { L: { p: v(...HANG.L), v: v(0, 0, 0), k: 0, c: .3 }, R: { p: v(...HANG.R), v: v(0, 0, 0), k: 0, c: .3 } }; this.boxLag = [new Spring(70, 7), new Spring(60, 6), new Spring(60, 6)]; this.blink = 2; this.shake = 0; this.dt = 0; this.bP = v(0, 0, 3.6); this.bQ = new Q4(); this.hop = new Spring(420, 13); this.tip = new Spring(260, 9);
    this.box = new Prop(g.B.R, 'bigbox'); this.box.mesh.frustumCulled = false; this.parcel = new Prop(g.B.R, 'parcel'); this.box.on = this.parcel.on = false;
  }
  dispose() { this.box.dispose(); this.parcel.dispose(); }
  sp(n, to, dt, k = 60, d = 11) { return (this.S[n] ??= new Spring(k, d, to)).step(to, dt); }
  last() { this.end = 1; }
  land(q, k, fx) { this.dip.kick(-1.0 * k); this.nod.kick(.45 * k); this.tip.kick(rnd(-.1, .1) * k); fx.puff(a.set(q.p.x, this.g.f.pos.y + .1, q.p.z), 3 + (k > 1.3 ? 6 : 0), '#b8b4ac', .5 + k * .2, 1.3 + k, .7); this.thud(q.p, k); }
  // ---- the steps. While he moves the stride runs on, and a boot that is due swings to where it will be needed; standing, a boot that is left behind catches up. at: where the boots want to be, away from the usual place
  gait(dt, fx, at, quick) {
    const f = this.g.f, q0 = this.was ??= { p: f.pos.clone(), y: f.yaw }, ix = (f.pos.x - q0.p.x) / dt, iz = (f.pos.z - q0.p.z) / dt;
    if (hypot(ix, iz) > 40) for (const q of this.L) q.p = null; else { this.vel.x = damp(this.vel.x, ix, 16, dt); this.vel.z = damp(this.vel.z, iz, 16, dt); } this.om = damp(this.om, clamp(wrap(f.yaw - q0.y) / dt, -5, 5), 12, dt); q0.p.copy(f.pos); q0.y = f.yaw;
    const sp = this.speed = hypot(this.vel.x, this.vel.z), eff = max(sp, abs(this.om) * 1.5), run = this.run = damp(this.run || 0, sm(5, 7.5, sp), 9, dt), duty = this.duty = mix(.62, .36, run), T = min(mix(mix(1.30, .92, sm(1, 5.5, eff)), .60, run), 2.3 / (duty * max(sp, .1))), go = eff > .5;
    const spot = (q, y, o) => { const c = cos(y), s = sin(y), x = q.s * WIDE * (1 - run * .35) + at[q.n][0], z = at[q.n][1]; return o.set(f.pos.x + x * c + z * s, f.pos.y, f.pos.z - x * s + z * c); };
    if (go && !this.go) { let m = -9; for (const q of this.L) if (q.p) { spot(q, f.yaw, a); const e = ((a.x - q.p.x) * this.vel.x + (a.z - q.p.z) * this.vel.z) / (sp + .01); if (e > m) { m = e; this.ph0 = (q.s > 0 ? 0 : .5) + duty; } q.cy = -1; } } this.go = go; if (go) this.ph0 += dt / T; this.gw = damp(this.gw || 0, go ? 1 : 0, 9, dt);
    const busy = this.L.some(q => q.t < 1); let far = null, fd = .22;
    for (const q of this.L) {
      if (!q.p) { q.p = spot(q, f.yaw, v(0, 0, 0)); q.yw = f.yaw; q.t = 1; } const start = (d, h) => { q.t = 0; q.d = d; q.h = h; q.from.copy(q.p); q.y0 = q.yw; };
      if (go) { const u = this.ph0 - (q.s > 0 ? 0 : .5) + 4, n = floor(u); const off = hypot(q.p.x - f.pos.x, q.p.z - f.pos.z), lag = q.t >= 1 && (off > 2.0 || !busy && off > 1.6);     // a boot too far away from him comes along at once
         if (lag && u - n < duty) { this.ph0 += duty - (u - n); start((1 - duty) * T, mix(.42, .85, run)); q.cy = floor(this.ph0 - (q.s > 0 ? 0 : .5) + 4); } else if (u - n >= duty && q.cy !== n && q.t >= 1) { q.cy = n; start((1 - duty) * T, mix(.42, .85, run) * clamp(eff / 2, .5, 1)); } } else if (q.t >= 1) { const e = q.p.distanceTo(spot(q, f.yaw, a)) + abs(wrap(f.yaw - q.yw)) * .5; if (e > fd) { fd = e; far = () => start(quick ? .20 : .36, quick ? .35 : .40); } }
      if (q.t < 1) {
        q.t = min(1, q.t + dt / q.d); const left = (1 - q.t) * q.d, y = f.yaw + this.om * left, to = spot(q, y, b0), st = go ? duty * T * .5 : 0, ah = left + st, rx = to.x - f.pos.x, rz = to.z - f.pos.z; to.x += this.vel.x * ah + this.om * rz * st; to.z += this.vel.z * ah - this.om * rx * st;
        const k = q.t; q.p.lerpVectors(q.from, to, k * k * (3 - 2 * k) * .6 + sm(.05, .85, k) * .4); q.yw = q.y0 + wrap(y - q.y0) * sm(.1, .9, k); if (q.t >= 1) this.land(q, mix(.35 + .12 * min(sp, 5), 1.5, run), fx);
      }
    }
    if (far && (!busy || quick)) far(); for (const q of this.L) q.w = damp(q.w, q.t < 1 ? 0 : 1, 16, dt);
  }
  step(dt, t, fx, G, LX, LZ, TW) {
    if (dt < 1e-4) { if (this.out) return; dt = 1e-3; }
    const g = this.g, f = g.f, b = g.b, st = f.dead ? 'dead' : f.st, H = G.hero, ph = f.phase || 0, C = CLIPS[st], cy = cos(f.yaw), sy = sin(f.yaw), box = f.box, wait = st === 'enter', third = x => Array.isArray(x) ? x[ph] : x; f.stag = 0;
    if (st !== this.st0) { this.st0 = st; this.err = this.out && this.now ? this.now.slice() : null; this.et = 0; this.cut = 1; this.n0 = 0; this.pat = 0; this.dt = 0; } this.dt += dt; const s = f.dead ? this.dt : f.st === 'enter' ? this.dt : f.s, u = s;
    const local = (p, o = a) => { const x = p.x - f.pos.x, z = p.z - f.pos.z; return o.set(x * cy - z * sy, p.y - f.pos.y, x * sy + z * cy); }, world = (p, o = a) => o.set(f.pos.x + p.x * cy + p.z * sy, f.pos.y + p.y, f.pos.z - p.x * sy + p.z * cy);
    // ---- what he is doing with his boots besides walking
    const at = { L: [0, 0], R: [0, 0] }, spread = (w, l, r) => { at.L[0] = w; at.R[0] = -w; at.L[1] = l; at.R[1] = r; }; let quick = false, kick = null;
    const tug = st === 'hot' ? floor(max(0, s - .25) / TUG) : -1, tu = st === 'hot' ? max(0, s - .25) % TUG : 0, brace = tug % 3 === 1 && st === 'hot';
    if (st === 'slam' && u > .16) { spread(.22, -.35, .95); quick = true; } else if (st === 'hot' || st === 'lift' && u < .5 || st === 'caught' || st === 'again' && u < .2) spread(.28, .62, st === 'caught' ? .2 : .05); else if (st === 'aim' || st === 'lift' || st === 'again') spread(.12, .1, -.1); else if (st === 'broom') spread(.42, .4, -.3); else if (st === 'roar') spread(.30, 0, 0); else if (st === 'parcel') spread(.15, .75, -.45); else if (st === 'dead') { spread(.3, .5, -.8); quick = true; } else if (wait) spread(.06, 0, 0);
    this.gait(dt, fx, at, quick);
    // boots he lifts on the spot: when he stamps, and when he braces one against the box
    const up = { L: 0, R: 0 }; if (st === 'roar') for (const [n, t0] of [['L', .30], ['R', .58]]) { const k = (s - t0 + .15) / .28; if (k > 0 && k < 1) up[n] = sin(PI * k ** 1.4) * 1.1; if (k >= 1 && k - dt / .28 < 1) this.land(this.L[n === 'L' ? 0 : 1], 2.6, fx); }
    const foot = brace ? sm(.02, .16, tu) * (1 - sm(.80, .92, tu)) : 0;
    // ---- the body, from the boots that carry it
    const run = this.run, gw = this.gw, idle = 1 - gw, p = this.ph0 * TAU, P = Array(N).fill(0), br = sin(t * 1.55), wk = gw * (1 - run), rn = gw * run, amp = clamp(this.speed / 3.4, .4, 1);
    P[0] = -.05 + br * .035 * idle + wk * amp * (-.08 - .09 * cos(2 * p + .5)) + rn * (-.18 - .24 * cos(4 * PI * (this.ph0 - this.duty / 2) + .2)); P[1] = rn * .10;
    P[2] = .02 + wk * .05 + rn * .16; P[3] = -cos(p) * (.13 * wk + .20 * rn); P[4] = sin(p) * (.085 * wk + .05 * rn) + idle * sin(t * .5) * .012;
    P[5] = .03 + br * .014 * idle + wk * .03 + rn * .10; P[6] = -P[3] * 1.9; P[7] = -P[4] * 1.5; P[8] = br * .025 * idle - rn * .10; P[9] = 0; P[11] = rn * .3; let px = sin(p + .15) * (.26 * wk + .10 * rn) + idle * sin(t * .5) * .10;
    // ---- the move on top
    const M = Array(N).fill(0), X = [], add = (i, x) => { M[i] += x; }, late = (F, u) => { F(u, X); for (let i = 0; i < 5; i++) M[i] = X[i]; F(max(0, u - .025), X); for (let i = 5; i < 8; i++) M[i] = X[i]; F(max(0, u - .05), X); for (let i = 8; i < 11; i++) M[i] = X[i]; M[11] = F(u, X)[11]; };
    let brow = 0, lid = 0, look = 1, px2 = 0, hold = 0, rim = 0, wob = 0; const hands = { L: null, R: null };      // hands: [x, y, z, how much the fingers curl, 1 = in the body's space instead of the chest's]
    if (C) { late(C.B, u); if (st !== 'free' && st !== 'dead') brow = 1; if (C.hold) { hold = C.hold[0] < 0 ? 1 : sm(...C.hold, u); rim = st === 'slam' ? 1 - sm(.30, .42, u) : sm(...C.rim, u); } }
    if (st === 'aim') { CARRY(0).slice(1).forEach((x, i) => { M[i] = x; }); hold = rim = 1; brow = 1; const k = sm(.1, .5, s); add(5, -.06 * k); add(9, .1 * k); add(7, sin(s * 7) * .03 * k); lid = .4; }
    if (st === 'hot') {
      const k = brace ? 1 : 0, tr = sm(.30, .40, tu) * (1 - sm(.78, .84, tu)); late(PULL, tu); hold = 1 - sm(.82, .88, tu) + sm(1.32, 1.48, tu); add(0, k * foot * .18); add(5, k * foot * -.10); add(4, k * foot * .08);
      if (tug % 3 === 2) { const w = sin(tu * 15) * tr; add(3, w * .16); add(6, w * .22); add(4, w * .10); wob = w * .09; } px2 = sin(s * 47) * .022 * tr; add(5, sin(s * 41) * .012 * tr); add(9, sin(s * 38) * .05 * tr); const gasp = sm(.95, 1.1, tu) * (1 - sm(1.3, 1.5, tu)); add(5, sin(s * 13) * .05 * gasp); add(11, sin(s * 13) * .4 * gasp); this.shake = tr; brow = mix(1, -1, max(gasp, sm(.80, .88, tu) * (1 - sm(1, 1.2, tu)))); lid = mix(-.4, .8, sm(.80, .88, tu) * (1 - sm(1.0, 1.1, tu))); if (gasp > .3) lid = -.3; look = .25;
      const n = tug * 2 + (tu > .30 ? 1 : 0); if (n !== this.n0) { this.n0 = n; if (tu > .30) { this.tip.kick(-1.6); G?.emit('tug', { f, p: box?.p }); } } if (tr > .5 && random() < dt * 26 && box) { const w = rnd(0, TAU); fx.puff(a.set(box.p.x + sin(w) * 1.8, box.p.y + .1, box.p.z + cos(w) * 1.8), 1, '#c9c4ba', .4, 1.2, .6); }
      if (tu >= .86 && tu - dt < .86) { this.tip.kick(1.5); this.dip.kick(-1.2); } if (hold < .5) { const q = sm(.95, 1.1, tu); hands.L = [1.15, 1.75, 1.35, .5, 1]; hands.R = tug % 2 ? [-1.15, 1.75, 1.35, .5, 1] : [mix(-1.6, -.62, q), mix(3.6, 6.5, q), mix(1.2, 1.35, q), .7, 0]; }   // hands on his knees, or a wipe over the brow
      if (random() < dt * 5) { g.B.at('cab', a, b0.set(rnd(-.9, .9), .9, -.5)); fx.puff(a.clone(), 1, '#e8eef4', .35, .8, .8, 1.6); }
    }
    if (st === 'caught') { const k = sm(.18, .40, u) * (1 - sm(1.42, 1.50, u)), k2 = sm(.40, .52, u) * (1 - sm(1.0, 1.1, u)), pt = max(0, sin((u - .50) / .30 * PI)); if (k) hands.L = [.80, BIG.h + .50, 2.35, .1, 1]; if (k2) hands.R = [-.55, BIG.h + .45 + pt * 1.0, 2.35, 0, 1]; else if (u > 1.0 && u < 1.42) hands.R = [-2.3, 3.2, .2, .4, 1]; if (u > 1.42 && u < 1.8) { hands.L = [2.5, 6.6, 1.0, 0, 0]; hands.R = [-2.5, 6.6, 1.0, 0, 0]; }
      for (const x of [.50, .80, 1.10]) if (u >= x && u - dt < x) { this.hop.kick(-.5); G?.emit('pat', { p: box?.p, f }); } for (const x of [1.40, 1.62]) if (u >= x && u - dt < x) { this.hop.kick(3.6); this.tip.kick(rnd(-1.5, 1.5)); G?.emit('knock', { p: box?.p, f }); } brow = u > 1.4 ? -1 : -.2; lid = u > 1.4 ? 1 : u > 1.05 ? -.7 : .1; look = 0; hold = sm(1.76, 1.88, u); }
    if (st === 'free') { const c = u * 15, k = 1 - sm(.50, .72, u); if (u < .06) hold = 1; else if (k > 0) { hands.L = [2.7 + .4 * cos(c), 6.4 + 1.5 * sin(c), .3 + 1.5 * cos(c), 0, 0]; hands.R = [-2.7 - .4 * cos(c + 2.4), 6.4 + 1.5 * sin(c + 2.4), .3 + 1.5 * cos(c + 2.4), 0, 0]; } if (this.cut) { this.hop.kick(5.5); this.tip.kick(-3); } brow = -1; lid = .9; }
    if (st === 'roar') {
      const y = sm(.95, 1.08, u) * (1 - sm(1.72, 1.86, u)), pt = sm(1.84, 1.98, u) * (1 - sm(2.22, 2.4, u)), q = sin(s * 38) * .10; hands.L = y > .5 ? [2.5, 3.5 + q, -1.0, 1, 0] : [2.1, 4.5 + q, 1.5, 1, 0]; hands.R = pt > .1 ? [-.75, 5.7, 3.6, .2, 0] : y > .5 ? [-2.5, 3.5 - q, -1.0, 1, 0] : [-2.1, 4.5 - q, 1.5, 1, 0]; if (u > 2.25) hands.L = hands.R = null; add(9, sin(s * 46) * .04 * y); add(10, sin(s * 39) * .05 * y); lid = mix(.1, 1, y); look = 1 - y; this.point = pt;
      if (u >= .98 && u - dt < .98) G?.emit('yell', { f, k: 1 }); if (y > .4 && random() < dt * 60) for (const x of [-1, 1]) { g.B.at('cab', a, b0.set(x * .95, .4, 0)); fx.p({ x: a.x, y: a.y, z: a.z, vx: (x * cy) * rnd(4, 7), vy: rnd(1, 3), vz: -x * sy * rnd(4, 7), life: .6, s0: .2, s1: .9, c: [.9, .94, 1], k: .5, kind: 0 }); }
    } else this.point = 0;
    if (st === 'parcel') {
      const Z = MOVE.parcel, ev = third(Z.every), n = third(Z.n); let i = min(n - 1, max(0, Math.round((s - Z.first) / ev))), w = (s - Z.first - i * ev); const sq = .62 / max(.42, ev) < 1 ? 1 : .62 / ev; if (i < n - 1 && w > ev - .42 / sq) { i++; w -= ev; } const q = clamp(w * (w < 0 ? sq : 1), -.62, .4), dn = sm(.2, .6, s - Z.first - (n - 1) * ev), on = sm(0, .2, s) * (1 - dn); THROW(q, X); const [x, y, z] = X; hands.R = on > .05 ? [x, y, z, q > -.32 && q < 0 ? .75 : .15, 0] : null; hands.L = on > .05 ? [2.0, mix(5.8, 4.2, sm(-.1, .1, q)), mix(2.3, .4, sm(-.1, .1, q)), .2, 0] : null;
      const back = sm(-.6, -.3, q) * (1 - sm(-.14, .02, q)), fwd = sm(-.12, .06, q) * (1 - sm(.12, .4, q)); add(3, (-.22 * back + .20 * fwd) * on); add(6, (-.42 * back + .50 * fwd) * on); add(5, (-.20 * back + .34 * fwd) * on); add(2, (-.08 * back + .10 * fwd) * on); add(1, (-.28 * back + .34 * fwd) * on); add(0, (-.10 * back - .22 * fwd) * on); add(7, (.10 * back - .08 * fwd) * on); this.inHand = q > -.31 && q < -.005 && on > .3; brow = .6;
    } else this.inHand = false;
    if (st === 'broom') { const w = MOVE.broom.wind, k = sm(0, w * .7, s) * (1 - sm(w + third(MOVE.broom.turn) - .15, w + third(MOVE.broom.turn) + .1, s)), wd = sm(.2, w - .1, s) * (1 - sm(w - .1, w + .15, s)), d = f.dir || 1; add(0, -.62 * k); add(1, -.35 * k); add(2, .22 * k); add(5, .42 * k); add(6, (-d * .5 * wd + d * .16 * (1 - wd)) * k); add(3, -d * .2 * wd * k); add(8, .2 * k); if (k > .1) { hands.R = [-.20, 2.72, .75, .9, 1]; hands.L = [.24, 2.28, 2.05, .9, 1]; } brow = 1; look = .5; add(0, sin(s * 9) * .04 * k); }
    if (wait) { hands.L = [1.05, 3.6, -1.05, .5, 0]; hands.R = [-1.05, 3.6, -1.05, .5, 0]; add(5, -.07); add(8, .15 + sin(t * .4) * .15); const k = sm(.02, .1, f.jaw || 0); this.tk = damp(this.tk || 0, (f.jaw || 0) > .03 ? 1 : 0, 4, dt); if (this.tk > .1) hands.L = [mix(1.05, 2.0, this.tk), mix(3.6, 5.1 + sin(t * 2.6) * .35, this.tk), mix(-1.05, 1.7, this.tk), .25, 0]; add(10, sin(t * .7) * .12); }
    if (st === 'dead') { brow = -1; lid = u < .3 ? 1 : -.6; look = 0; hands.L = [2.6, 5.6 - u * 5, .8, 0, 0]; hands.R = [-2.6, 5.8 - u * 5, .6, 0, 0]; }
    if (f.jaw) add(11, f.jaw * 1.1);
    // a hard blow throws him to its side
    const bl = g.blow, hit = bl ? sm(0, .06, bl.t) * (1 - sm(.18, .8, bl.t)) : 0, sd = g.side; if (hit) { add(0, -.16 * hit); add(1, -.25 * hit); add(4, sd * .06 * hit); add(5, -.16 * hit); add(6, sd * .22 * hit); add(7, sd * .14 * hit); add(8, .35 * hit); add(10, sd * .4 * hit); M[11] = max(M[11], .8 * hit); px += sd * .3 * hit; brow = -1; lid = max(lid, .8 * hit); }
    // steps go through springs, moves come as they are; when one move breaks off another, what is left of the old one dies away
    const K = [[110, 13], [60, 11], [80, 11], [90, 13], [80, 12], [65, 9], [65, 9], [65, 9], [80, 9], [70, 10], [60, 10], [260, 20]], step_ = P.map((x, i) => this.sp('p' + i, x, dt, ...K[i])); if (this.cut) { this.cut = 0; if (this.err) this.err = this.err.map((x, i) => x - M[i]); } let mv = M; if (this.err) { this.et += dt; const e = (1 + 13 * this.et) * exp(-13 * this.et); mv = M.map((x, i) => x + this.err[i] * e); if (this.et > 1) this.err = null; } this.now = mv.slice(); const o = this.out = mv.map((x, i) => x + step_[i]);
    const dip = this.dip.step(0, dt), nod = this.nod.step(0, dt), acc = this.sp('ac', clamp(-g.az * .012, -.18, .18), dt, 50, 9), bank = this.sp('bk', clamp(this.om * -.07, -.14, .14) * (st === 'broom' ? .4 : 1), dt, 40, 9); px += px2;
    // ---- hips. They come down as far as the boots that carry him need it
    const Qh = eu(qb, o[2] + acc * .5 + LX * .15, o[3] + TW * .2, o[4] + bank + LZ * .2).clone(), Ph = v(px, HIP + o[0] + dip * .4, o[1]);
    { let need = 9; for (const q of this.L) { const h = local(q.p, b1), n = q.n, J = a.copy(b['thigh' + n].l).applyQuaternion(Qh); const dx = h.x - Ph.x - J.x, dz = h.z - Ph.z - J.z, r = max(0, abs(dz) - .55), e = min(LEG * LEG - .05, dx * dx + r * r); if (q.w > .3 || q.t > .8) need = min(need, ANKLE + sqrt(LEG * LEG - e) - J.y + (1 - q.w) * .5 + (abs(dz) > .5 ? .25 * min(1, abs(dz) - .5) : 0)); } this.nd = this.nd === undefined || need < this.nd ? damp(this.nd ?? need, need, 40, dt) : damp(this.nd, need, 14, dt); Ph.y = min(Ph.y, max(this.nd, HIP - 1.25)); }
    eu(b.hips.q, 0, 0, 0); b.hips.q.copy(Qh); b.hips.o.copy(Ph).sub(b.hips.r); const Qm = Qh.clone().multiply(eu(b.mast.q, o[5] * .42 + LX * .15, o[6] * .4 + TW * .2, o[7] * .5 + bank * .2)), Pm = v(0, 0, 0).copy(b.mast.l).applyQuaternion(Qh).add(Ph), Qc = Qm.clone().multiply(eu(b.chest.q, o[5] * .58 + nod * .3 + acc * .5 + LX * .25, o[6] * .6 + TW * .3, o[7] * .5 + LZ * .3)), Pc = v(0, 0, 0).copy(b.chest.l).applyQuaternion(Qm).add(Pm), chest = (p, o) => o.copy(p).sub(b.chest.r).applyQuaternion(Qc).add(Pc);
    // ---- the head on its mast. It stays level and keeps its eyes on Hob, whatever the back does
    const nk = clamp(this.sp('nk', o[8] - dip * .25, dt, 170, 13), -.42, 1.7); b.neck.o.set(0, nk * .5, 0); b.neck2.o.set(0, nk * .5, 0); chest(b.cab.r, a); const hx = local(H.pos, b0).x, hz = b0.z, hy = b0.y + 1 - a.y, ty = Math.atan2(hx, hz), tp = clamp(-Math.atan2(hy, max(2.5, hypot(hx, hz - a.z))), -.4, .9);
    const lk = this.sp('lk', wait ? 0 : look, dt, 50, 12), hyw = this.sp('hy', clamp(ty, -1.35, 1.35) * lk, dt, 60, 11) + o[10], hpt = this.sp('hp', mix(st === 'caught' || st === 'hot' ? .55 : 0, tp * .75, lk), dt, 70, 12) + o[9] - nod * .5 + LX * .4, hr = o[7] * .55 + bank * .3 + LZ * .5 + (st === 'caught' && u > 1.05 && u < 1.45 ? -.35 : 0); this.hr = damp(this.hr || 0, hr, 14, dt); b.cab.q.copy(qc.copy(Qc).invert()).multiply(eu(qa, hpt + g.jolt * sin(t * 40) * .03, hyw, this.hr));
    eu(b.jaw.q, max(0, this.sp('jw', o[11], dt, 420, 24)) * .42, 0, 0); eu(b.tache.q, -max(0, o[11]) * .10 + this.sp('tq', nod * .6, dt, 260, 9), 0, sin(t * 21) * .03 * clamp(o[11])); b.tache.o.y = max(0, o[11]) * .05;
    if ((this.blink -= dt) < 0) this.blink = rnd(1.6, 4.2); const bk = this.blink < .13 ? sin(this.blink / .13 * PI) : 0, ld = this.sp('ld', lid, dt, 260, 20) - bk * 1.6, w0 = this.sp('bw', brow, dt, 170, 14); for (const [n, x] of [['L', 1], ['R', -1]]) { const e = b['lid' + n]; eu(e.q, -max(0, ld) * 1.35, 0, x * w0 * .10); e.o.set(0, min(0, max(-1, ld)) * .27, 0); eu(b['brow' + n].q, 0, 0, x * (w0 > 0 ? .36 * w0 : .30 * w0)); b['brow' + n].o.y = (w0 > 0 ? -.06 : -.16) * w0; const p = b['pup' + n]; p.o.x = this.sp('ex', clamp((ty - hyw) * .25 * lk, -.11, .11), dt / 2, 200, 18); p.o.y = this.sp('ey', st === 'hot' || st === 'caught' ? -.09 : -.04, dt / 2, 200, 18); }
    const hat = max(0, this.sp('ht', nk > 1 ? .26 : 0, dt, 150, 7) + max(0, -dip) * .25 + g.jolt * .12); b.hat.o.y = hat; eu(b.hat.q, -hat * .5 + nod * .15, 0, this.sp('hz', LZ + this.tip.x * .1, dt, 180, 8) * .4);
    eu(b.rack.q, this.sp('rk', nod * .25 + dip * .05, dt, 90, 7), 0, this.sp('rz', -bank - o[4] * .3, dt, 90, 7) * .5); eu(b.duster.q, this.sp('dx', acc + nod * .8, dt, 55, 4), 0, this.sp('dz', o[7] + bank * 2 + TW, dt, 45, 4) * .6);
    // ---- the box: in the air it goes its own way, a little behind him; on the floor the rules say where
    if (box) {
      const air = box.st === 'held', B = this.box; B.on = true; const hop = max(-.10, this.hop.step(0, dt)), tip = this.tip.step(0, dt);
      if (air !== this.air0) { this.air0 = air; if (air) this.quart = (this.quart || 0) + (this.near || 0); }
      if (air) {
        this.res = damp(this.res || 0, 0, 7, dt);
        if (C?.P) { C.P(u, X); a.set(0, X[0], X[1]); let pt = X[2]; if (f.mark && st === 'slam') { const e = sm(.12, .5, u), m = local(f.mark, b1); a.x += m.x * e; a.z += (m.z - 3.6) * e; } else if (st === 'lift' || st === 'again') { const e = 1 - sm(st === 'lift' ? .35 : 0, st === 'lift' ? .8 : .4, u), m = local(box.p, b1); a.x += m.x * e; a.z += (m.z - 3.6) * e; } this.bp = pt; } else { a.set(0, OVER[0], OVER[1]); this.bp = 0; }
        const car = st === 'aim' ? 1 : 0; a.y += (this.boxLag[0].step(step_[0] * 1.5 + dip * .5, dt)) * (car || .3); a.x += px * .6 * car; const q1 = this.boxLag[1].step(acc * .8 + (st === 'aim' ? .02 : 0), dt), q2 = this.boxLag[2].step(bank * 1.2 - step_[4] * .5, dt); this.bP.copy(a); this.bQ.copy(eu(qa, this.bp + q1 * (car || .3), this.res, q2 * (car || .3))); B.mesh.position.copy(world(this.bP, b0)); B.mesh.quaternion.setFromAxisAngle(UP, f.yaw).multiply(this.bQ).multiply(qb.setFromAxisAngle(UP, (this.quart || 0) + (air ? 0 : this.near)));
      } else {
        const y = Math.abs(hop) * .35 * (hop > 0 ? 1 : -.3), sunk = st === 'hot' || st === 'slam' ? -.10 : 0; this.sunk = damp(this.sunk || 0, sunk, st === 'slam' ? 60 : 8, dt); local(box.p, this.bP); this.bP.y += y + this.sunk; const wy = wrap(box.yaw - f.yaw); this.near = Math.round(wy / (PI / 2)) * PI / 2; this.res = wy - this.near; const tr = st === 'hot' ? this.shake * hold : 0; this.bQ.copy(eu(qa, clamp(tip, -1, 1) * .05 + tr * .055 + sin(s * 43) * .010 * tr, this.res, wob)); if (tr) this.bP.y += tr * .05; B.mesh.position.copy(world(this.bP, b0)); B.mesh.quaternion.setFromAxisAngle(UP, f.yaw).multiply(this.bQ).multiply(qb.setFromAxisAngle(UP, (this.quart || 0) + (air ? 0 : this.near)));
      }
      box.m?.compose(B.mesh.position, B.mesh.quaternion, ONE); if (f.dead && this.dt > .3) { this.gone = min(1, (this.gone || 0) + dt * 2.5); B.mesh.scale.setScalar(max(.001, 1 - this.gone)); if (this.gone >= 1) B.on = false; }
    } else this.box.on = false;
    // ---- arms. Free, they swing against the legs and trail a little; on the box they are where the box is
    const sw = -cos(p) * (.62 * wk * amp + 1.25 * rn), Qy = this.bQ; for (const [n, x] of [['L', 1], ['R', -1]]) {
      const h = this.H[n], S = hands[n], z = x * sw, fr = S ? a.set(S[0], S[1], S[2]) : a.set(x * (2.18 + .10 * wk + rn * -.1), 2.62 + rn * 1.35 + abs(z) * .28 + br * .03 * idle, .28 + z + rn * .5); if (S?.[4]) { b1.copy(fr); b1.sub(Pc).applyQuaternion(qc.copy(Qc).invert()).add(b.chest.r); fr.copy(b1); } const kf = st === 'roar' || st === 'free' || st === 'caught' || st === 'parcel' && x < 0 ? 520 : 190, kd = kf > 400 ? 40 : 21, d2 = min(dt, .033); for (let i = 0; i < 2; i++) { h.v.x += ((fr.x - h.p.x) * kf - h.v.x * kd) * d2 / 2; h.v.y += ((fr.y - h.p.y) * kf - h.v.y * kd) * d2 / 2; h.v.z += ((fr.z - h.p.z) * kf - h.v.z * kd) * d2 / 2; h.p.addScaledVector(h.v, d2 / 2); }
      const T = chest(h.p, v(0, 0, 0)), clav = b['clav' + n], arm = b['arm' + n]; h.k = damp(h.k, box && hold > .5 ? 1 : 0, st === 'hot' && hold < .5 ? 40 : 24, dt); const k = h.k, over = sm(4, 7.5, this.bP.y);
      // the shoulder goes with the reach: up with the box over his head, forward when he bends down to it
      eu(clav.q, 0, x * -.0, 0); clav.o.set(-x * .10 * over * k, this.sp('cu' + n, .42 * over * k + (S && !S[4] ? clamp((S[1] - 5) * .10, 0, .35) : 0) - nod * .1, dt, 120, 13), this.sp('cz' + n, clamp((h.p.z) * .12, -.25, .35) * (1 - k) + .30 * k * (1 - over), dt, 120, 13)); const J = v(0, 0, 0).copy(clav.r).add(clav.o).add(arm.l), P0 = chest(J, v(0, 0, 0)); let end = null;
      if (k > .001) {
        const side = x, qz = -.62, G0 = b0.set(side * mix(HOLD[0], RIM[0], rim), mix(HOLD[1], RIM[1], rim), qz * (1 - rim)).applyQuaternion(Qy).add(this.bP), fd = b1.copy(G0).sub(P0); ex.set(side, 0, 0).applyQuaternion(Qy).multiplyScalar(side * x); fd.addScaledVector(ex, -fd.dot(ex)).normalize(); const W = ez.copy(G0).addScaledVector(fd, -.98).addScaledVector(ex, x * .10); T.lerp(W, k); ey.copy(fd).negate(); ez.crossVectors(ex, ey).normalize(); this.gap = max(this.gap || 0, k > .99 ? T.distanceTo(P0) - 3.12 : 0); end = qa.setFromRotationMatrix(M0.makeBasis(ex, ey, ez)).clone();
      }
      const pole = b1.set(x * mix(.9, 1.5, k), mix(-.25, .15, over * k), mix(-1.2, -.7, k)); reach(g.B, arm, b['fore' + n], b['hand' + n], P0, Qc.clone().multiply(clav.q), T, pole, end); const hd = b['hand' + n]; if (end && k < .999) hd.q.slerp(qa.identity(), 1 - k); if (k < .5) hd.q.multiply(eu(qa, clamp(h.v.z * -.03, -.5, .5) + (this.point && x < 0 ? -.1 : 0), 0, 0));
      const c = this.sp('fc' + n, mix(S ? S[3] : .32 + .3 * rn + (st === 'roar' ? .6 : 0), .22, k), dt, 260, 24); eu(b['fing' + n].q, 0, 0, -x * c * 1.35); eu(b['ftip' + n].q, 0, 0, -x * c * 1.5); eu(b['thumb' + n].q, 0, 0, -x * c * .7);
    }
    // the parcel he is about to throw
    this.parcel.on = !!this.inHand; if (this.inHand) { g.B.root.compose(a.copy(f.pos), qa.setFromAxisAngle(UP, f.yaw), ONE); g.B.flush(); g.B.at('handR', a, b0.set(.25, -.95, 0)); this.parcel.mesh.position.copy(a); this.parcel.mesh.quaternion.setFromAxisAngle(UP, f.yaw + 1); this.parcel.mesh.scale.setScalar(1.6); }
    // ---- legs and boots: the heel comes up as the hip passes over, and the toes stay
    for (const q of this.L) {
      const n = q.n, L = local(q.p, q.l), J = v(0, 0, 0).copy(b['thigh' + n].l).applyQuaternion(Qh).add(Ph), sw = q.t < 1 ? q.t : 0; let pit = 0, y = ANKLE, zf = 0; const dz = L.z - J.z, reachy = hypot(L.x - J.x, dz, J.y - ANKLE), roll = q.t >= 1 ? clamp(max(-dz - .35, 0) * .75 + max(0, reachy - LEG) * 1.2, 0, .85) : 0; q.roll = q.t < 1 ? damp(q.roll, 0, 9, dt) : damp(q.roll, roll, 22, dt); pit = q.roll; if (sw) { pit = q.roll * (1 - sm(.2, .7, sw)) + mix(0, -.38, sm(.45, .85, sw)) * (this.go ? 1 : .3); this.hl = 0; } else if (this.go) { q.st = (q.st ?? 0) + dt; pit += -.38 * (1 - sm(0, .10, q.st)); } if (sw) q.st = 0;
      if (pit > 0) { y = ANKLE * cos(pit) + BALL * sin(pit); zf = BALL * (1 - cos(pit)) - ANKLE * sin(pit) * -.0; } else y = ANKLE + sin(-pit) * .55; if (sw) y += sin(PI * sw ** .9) * q.h; y += up[n]; L.y = y; L.z += zf; let yw = clamp(wrap(q.yw - f.yaw), -.9, .9) + q.s * .14, Q = eu(qa, pit + (up[n] ? -.25 * up[n] : 0), yw, 0).clone();
      if (n === 'R' && foot > 0 && box) { a.set(-.55, 1.35, this.bP.z - BIG.w / 2 - .70); L.lerp(a, foot); Q.slerp(eu(qa, -1.35, 0, 0), foot); }
      const thigh = b['thigh' + n]; reach(g.B, thigh, b['shin' + n], b['foot' + n], J, Qh, L, a.set(q.s * (.22 + max(0, -o[0]) * .35), .15, 1.1), Q); eu(b['toe' + n].q, q.t >= 1 && !up[n] ? -max(0, pit) : 0, 0, 0);
    }
    // where his head is, for whoever aims at it
    chest(b.cab.r, a); f.headY = a.y + nk + .5; f.tall = 1;
  }
}
