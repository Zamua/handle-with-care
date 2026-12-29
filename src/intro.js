// How a boss is introduced: first he shows himself, then a canvas with his name is pulled across in front of him, time nearly stands still for as long as it takes to read it, and then he deals with it from behind, with his hands.
// introduce(K, film, o) puts that before the last shot of his scene, the one that ends as the camera of the game. A boss whose way is not made yet keeps the card with his name.
//   name, col: what is printed on it. foe(): the boss (src/sim/foes.js). go(): what has to be so before it begins. act: one of the ways below, or a way of its own
// A way: at: when the canvas comes, pace(t): how fast time runs then, z, y: how far in front of him it hangs and how high its middle is, tall: half its height by half the picture's, wide: its width by the picture's (or size: half its width and half its height in metres), room: how much of the picture the name takes, hole: see Flag, sheet(R): another stuff than canvas (src/gfx/sign.js), shots: [{ t, at, look, mm, ... }], come(c, t): how it arrives (else a canvas is pulled taut), start(c), step(c, t, dt), cloth(c): after that, once everybody stands where he is drawn
// keep(flag, K): what is broken stays lying through the last shot, and is handed over then
// A shot with flow: seconds comes without a cut (film.js)
// The clock t runs through all its shots. Places are his own: x to his left (which is right in the picture), y above the ground, z in front of him. c: { K, f, g, flag, bone(name, x, y, z), loc(x, y, z), once(second, fn) }
import * as THREE from 'three'; import { angle } from './film.js'; import { Flag } from './gfx/flag.js'; import { Sign } from './gfx/sign.js'; import { curve } from './gfx/pose.js';
const V3 = THREE.Vector3, { sin, cos, tan, PI, min, max, exp, random } = Math, UP = new V3(0, 1, 0), sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + random() * (b - a);
// he holds the canvas behind his hand, at the wrist: the hand is through the hole and stays in front of it
const back = (p, F) => p.clone().addScaledVector(F.n0, -.95), DUST = '#cfc4b0';
const num = (x, t) => typeof x === 'function' ? x(t) : x, path = (...rows) => { const F = curve(rows); return (k, t) => F(t, []).slice(0, 3); }, line = (...rows) => { const F = curve(rows); return t => F(t, [])[0]; }, ramp = (...R) => t => { let i = 0; while (i < R.length - 2 && R[i + 1][0] <= t) i++; const [a, x] = R[i], [b, y] = R[i + 1]; return mix(x, y, min(1, max(0, (t - a) / (b - a)))); };
const E_AT = path([4.05, -2.8, 3.4, 15.6], [4.10, -1.8, 3.3, 15.4], [4.155, 2.8, 2.9, 15.0], [4.40, 1.8, 3.2, 14.2], [5.10, -.8, 3.5, 13.0], [5.22, .6, 2.4, 14.2], [5.38, -3.2, 2.2, 13.6]);
// a jolt of the lens: it jumps by k at second s and comes back
const jolt = (t, s, k, back = 9) => t < s ? 0 : k * exp(-(t - s) * back);
const PLANK = ['#c98d50', '#a8703a', '#e2b377', '#2c6fd6', '#fff0c4'], P1 = new V3(), S1 = new V3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
// earth thrown up where a post goes in
const clods = (c, x) => c.K.fx.scrap(c.loc(x, .2, 4.9), 12, ['#5a4632', '#6f5a40', '#4a3a2a'], false, 6);
const dust = (c, x, z, n, w) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), r = rnd(0, w); c.K.fx.puff(c.loc(x + cos(a) * r, .15, z + sin(a) * r), 1, DUST, rnd(.5, 1.2), rnd(2, 5), rnd(.7, 1.3), .8); } };
// the wooden board in his hands: up, towards us, how it leans (its upper edge to his mouth). And its halves: rolled, turned, leaning
const LIFT = curve([[3.28, 0, 0, 0], [3.42, 0, 0, .04], [3.56, 1.6, .2, .10], [3.72, 1.9, .3, -.25], [3.95, 1.0, .3, -.95], [4.07, 1.0, -.1, -1.0], [4.14, .8, -.1, -1.0], [4.34, .7, .4, -.95], [4.47, 1.1, -.7, -1.0], [4.52, 1.0, -.7, -1.0]]);
const TURN = curve([[4.50, 0, 0, 0], [4.62, .1, -.1, .2], [4.80, .5, -.2, .6], [5.60, .45, -.2, .6], [5.86, .5, .2, .7], [6.0, .1, -.1, .5], [6.05, 0, -.05, .4]]);
// the cardboard sign: where its middle is, how it leans, and how far its sides are turned: folded up, open, round, and then the box in his hands
const CARD = curve([[1.96, 1.1, 10, 4.1, 0, 3.05, -3.05, 3.05], [2.10, 1.1, 2.35, 4.1, 0, 3.05, -3.05, 3.05], [2.16, 1.1, 2.35, 4.1, 0, 3.0, -3.0, 3.0], [2.36, 0, 2.35, 4.1, 0, 0, 0, 0], [3.38, 0, 2.35, 4.1, 0, 0, 0, 0], [3.52, .4, 2.35, 4.1, 0, -1.57, 0, 0], [3.64, .5, 2.35, 4.1, 0, -1.57, .2, .1], [3.80, 1.0, 2.35, 4.05, 0, -1.57, 1.57, .1], [3.92, 1.1, 2.0, 4.0, 0, -1.57, 1.57, 1.57], [4.0, 1.1, 1.36, 4.0, 0, -1.57, 1.57, 1.57], [4.76, 1.1, 1.36, 4.0, 0, -1.57, 1.57, 1.57], [4.90, 1.1, 5.2, 3.8, -.2, -1.57, 1.57, 1.57], [5.04, 1.1, 8.7, 1.7, -.3, -1.57, 1.57, 1.57], [5.18, 1.1, 8.9, 1.2, -.42, -1.57, 1.57, 1.57], [5.24, 1.1, 7.2, 3.6, .1, -1.57, 1.57, 1.57], [5.31, 1.1, 1.36, 5.3, .05, -1.57, 1.57, 1.57]]);
// where the engine stands: he comes in, backs away, comes through
const RUN = curve([[0, -9.5], [.12, -8.6], [.46, 1.2], [.56, 2.1], [.70, 1.9], [1.44, 1.2], [2.10, .8], [2.44, .6], [2.62, -1.2], [2.90, -7.4], [3.04, -8.4], [3.55, -9.0], [3.72, -8.8], [3.86, -4.6], [4.00, 1.95], [4.20, 5.4], [4.44, 7.4], [4.58, 7.9], [4.72, 7.6], [6, 7.6]]), ICE = ['#bfeaf8', '#7cc4e4', '#eefaff', '#4a9cc4'];
const SWING = (s, k, f) => k * exp(-s * .9) * sin(s * f * 2 * PI);
export const WAYS = {
  // the Foreman: runs his claw through it, takes it by the hole with both hands and pulls until it goes
  burst: {
    at: 2.30, wide: 1.7, room: .66, z: 5.7, y: 3.35, tall: .35, hole: [.515, .55], r: .21,
    // time rushes, and nearly stops on every beat
    pace: ramp([0, 1], [.58, 1.3], [.70, .30], [.92, .24], [.97, 1.9], [1.08, 1.9], [1.10, .30], [1.22, .45], [1.36, 1.3], [2.28, 1.7], [2.56, 1.7], [2.60, .22], [2.90, .28], [2.98, 1.3], [3.36, 1.4], [3.43, .42], [3.60, .42], [3.68, 1.3], [3.84, 1.1], [3.89, .28], [3.97, .26], [4.01, 1.7], [4.06, 1.5], [4.08, .10], [4.155, .13], [4.18, 1.7], [4.45, 1.5], [4.62, .8], [5.10, .65], [5.16, 1.7], [5.22, 1.4], [5.24, .13], [5.36, .17], [5.42, 1.6], [5.62, 1], [6.18, 1], [6.32, 1.5], [6.46, .32], [6.62, .28], [6.67, 2], [6.76, 2], [6.78, .28], [6.92, .45], [7.05, 1.2]),
    // and the camera pushes in, whips round him and is thrown back
    shots: [
      // low, round him while he goes up, and right in front of his fists when he comes down
      { t: 1.50, at: path([0, -7.5, .5, 9.5], [.58, -5.6, .45, 11.2], [.92, -2.6, .5, 12.6], [1.08, -1.4, .6, 13.4], [1.50, -.4, .9, 14.6]), look: path([0, 0, 3.2, 1.5], [.58, 0, 5.6, 1], [.92, .1, 7.2, .5], [1.08, 0, 2.6, 2.5], [1.50, 0, 2.6, 2.5]), mm: t => 20 + 5 * sm(.6, .92, t) - 4 * sm(1.0, 1.08, t) + jolt(t, 1.08, 5, 7), roll: line([0, -.16], [.92, .10], [1.08, -.05], [1.5, 0]), hand: .8, f: 9, blur: .9 },
      // off the ground and round to the front in one whip, and there it is, right in our face
      { t: 1.84, at: path([1.50, 13.0, .8, 4.0], [1.80, 13.5, 1.6, 9.5], [2.12, 6.5, 2.6, 16.8], [2.32, 1.2, 2.3, 18.4], [2.56, -.7, 2.2, 18.2], [2.62, -.8, 2.2, 16.6], [2.92, .7, 2.5, 15.9], [3.34, 1.0, 3.0, 15.4]), look: path([1.50, 0, 3, 2], [1.95, 0, 5.4, 1], [2.32, 0, 4.6, 3], [2.62, 0, 4.3, 4], [3.34, 0, 4.5, 4]), mm: t => 25 + jolt(t, 2.56, 4, 10), roll: line([1.50, .20], [2.12, .10], [2.50, -.07], [2.62, .03], [2.92, -.02], [3.34, 0]), hand: .5, f: 22, blur: 1 },
      // over the edge of it: his eyes
      { t: .52, at: path([3.34, 1.6, 5.4, 14.6], [3.43, 1.2, 6.2, 12.4], [3.86, .5, 6.3, 11.6]), look: path([3.34, .2, 5.0, 4], [3.43, .1, 6.6, 3], [3.86, 0, 6.7, 3]), mm: line([3.34, 28], [3.43, 50], [3.86, 56]), roll: line([3.34, 0], [3.43, -.07], [3.86, -.03]), hand: .8, f: 9, blur: 1 },
      // behind him: the claw drawn back, and along with it when it goes
      { t: .19, at: path([3.86, 9.6, 5.6, -7.6], [3.97, 9.2, 5.8, -6.6], [4.05, 9.0, 5.4, -3.6]), look: path([3.86, 4.6, 6.4, -1], [3.97, 4.2, 6.2, 0], [4.05, 2.2, 4.8, 5]), mm: 21, roll: line([3.86, .10], [3.97, .14], [4.05, -.06]), hand: .6, f: 9, blur: 1 },
      // it comes at us. Round the tip of it, and then it goes through and throws us back
      { t: 1.33, at: (k, t) => { const [x, y, z] = E_AT(k, t); return [x, y, z + 2.4 * (1 - exp(-max(0, t - 4.16) * 14)) * (1 - sm(4.25, 5.1, t))]; }, look: path([4.05, .6, 4.1, 7], [4.155, .7, 4.1, 8], [4.40, .2, 4.4, 5], [5.10, 0, 4.7, 5], [5.38, 0, 5.8, 4]), mm: t => 26 + [4.70, 4.82, 4.92, 5.00, 5.07, 5.13].reduce((n, s) => n + jolt(t, s, 1.6, 12), 0) - jolt(t, 5.20, 5, 10), roll: line([4.05, -.12], [4.155, .08], [4.45, -.04], [4.80, .05], [5.10, -.05], [5.22, .06], [5.38, -.08]), hand: 1, f: 12, blur: 1 },
      // right under his chin
      { t: .90, at: path([5.38, -4.2, 1.5, 14.6], [5.62, -2.6, 2.2, 13.4], [6.28, -1.0, 2.6, 12.2]), look: path([5.38, 0, 5.8, 4.5], [5.62, 0, 5.7, 5], [6.28, 0, 5.5, 5]), mm: t => 23 + jolt(t, 5.42, 5, 6), roll: line([5.38, .14], [5.70, -.08], [6.28, .03]), hand: 1.2, f: 12, blur: .8 },
      // and all of it into the ground
      { t: 1.20, at: path([6.28, -8.4, .7, 11.2], [6.62, -5.4, .5, 13.4], [6.76, -3.8, .6, 14.6], [7.48, -2.6, 1.0, 16.4]), look: path([6.28, 0, 5.6, 3], [6.62, 0, 7.4, 1.5], [6.76, 0, 2.6, 3], [7.48, 0, 3.0, 3]), mm: t => 21 + jolt(t, 6.76, 5, 7), roll: line([6.28, -.12], [6.62, .09], [6.76, -.06], [7.48, 0]), hand: .9, f: 12, blur: .9 },
    ],
    start(c) { c.f.show = { n: 'burst', t: 0 }; },
    step(c, t, dt) {
      for (const x of [1.08, 4.16, 5.20, 6.76]) c.once(x, () => { c.K.R.white = .22; }); for (const x of [2.10, 3.36, 5.36, 6.30]) c.once(x, () => c.K.snd('whoosh', c.f.pos, .8)); c.once(2.57, () => c.K.shake(.6));
      const { K, f, flag: F } = c, { fx } = K, fist = c.bone('fist'), claw = c.bone('hook');
      const chips = p => fx.scrap(p, 14, ['#8d8474', '#b8ab98', '#6b655c'], false, 7), floor = (x, z, n, w) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), r = rnd(0, w); fx.puff(c.loc(x + cos(a) * r, .15, z + sin(a) * r), 1, DUST, rnd(.5, 1.2), rnd(2, 5), rnd(.7, 1.3), .8); } };
      // he comes through it: two steps towards us
      if (t > 5.32) { const k = 1.9 * sm(5.32, 5.64, t); f.pos.copy(c.home).addScaledVector(c.fwd, k); }
      c.once(1.08, () => { K.snd('slam', f.pos); K.snd('boom', f.pos, .9); K.shake(1); floor(-2.9, 4.8, 12, 1.6); floor(3, 5, 12, 1.6); fx.skirt?.(c.loc(0, .1, 4.9), 5, DUST, .8, 26); chips(c.loc(-2.9, .3, 5)); chips(c.loc(3, .3, 5)); });
      c.once(1.72, () => K.snd('squeak', f.pos, .6)); if (!F.on) return;
      const H = F.h * 2, hole = F.r * H * 1.35;
      c.once(3.52, () => { K.snd('squeak', f.pos, .5); fx.puff(c.bone('cab', 0, -.4, 2.2), 5, '#d9d4cc', .5, 1.8, .6); }); c.once(3.80, () => K.snd('squeak', claw, .8)); c.once(3.97, () => K.snd('whoosh', claw, 1.2));
      if (!c.through && t > 4.02 && c.near(claw) > this.z + 1.7) { c.through = t; F.tear(hole); K.snd('slam', claw, .8); K.snd('rip', claw, 1.4); K.shake(1); F.shed(claw, 6, 6); fx.puff(claw, 6, '#e9dcc0', .4, 3, .5); }
      if (c.through) {
        c.once(4.34, () => { F.grip('claw', back(claw, F), 1.7, 1, .32); K.snd('crumple', claw); K.shake(.2); }); c.once(4.53, () => { F.grip('fist', back(fist, F), 1.8, -1, .32); K.snd('strain', fist); });
        // thread by thread
        const J = [4.70, 4.82, 4.92, 5.00, 5.07, 5.13]; J.forEach((x, i) => c.once(x, () => { F.tear(hole + H * .045 * (i + 1)); K.snd('rip', c.loc(0, 5, this.z), .4 + i * .08); K.shake(.18 + i * .05); F.shed(c.loc(rnd(-.4, .4), this.y + (i & 1 ? 1 : -1) * (.6 + i * .2), this.z + 1.2), 2, 3, F.ax.clone().multiplyScalar(i & 1 ? 1 : -1)); }));
        if (t > 5.18) F.tear(mix(hole + H * .27, F.reach + 1, sm(5.16, 5.33, t))); c.once(5.19, () => { K.snd('rip', f.pos, 1.8); K.snd('taut', f.pos, 1.4); K.shake(1); for (let i = -3; i <= 3; i++) F.shed(c.loc(i & 1 ? 1 : -1, this.y + i / 3 * F.h, this.z + 1.4), 4, 8, F.ax.clone().multiplyScalar(i & 1 ? 1 : -1).addScaledVector(F.n0, .15), [F.hole[0], .5 + i * .14]); }); c.once(5.28, () => K.snd('rip', f.pos, 1.4)); c.once(5.50, () => K.shake(1)); c.once(5.75, () => K.shake(.8)); c.once(6.0, () => K.shake(.5));
        // and down with it
        c.once(6.28, () => { F.loose(1); F.loose(2); K.snd('taut', f.pos, 1.2); K.snd('whoosh', f.pos); }); c.once(6.76, () => { K.snd('slam', f.pos, .7); K.snd('boom', f.pos, .7); K.snd('crumple', f.pos, .9); K.shake(1); floor(-3.2, 5.2, 14, 1.8); floor(3.4, 5.4, 14, 1.8); fx.skirt?.(c.loc(0, .1, 5.2), 6, DUST, .8, 28); F.shed(c.loc(-3, 1.2, 5.6), 5, 5); F.shed(c.loc(3, 1.2, 5.6), 5, 5); }); c.once(6.90, () => { F.drop('claw'); F.drop('fist'); });
      }
    },
    // what of him the canvas feels. His fist and his claw are blocks (measured on the model, and a little more)
    cloth(c) {
      const { flag: F, g } = c, fist = c.bone('fist'), claw = c.bone('hook'), side = !!c.through; F.move('claw', back(claw, F)); F.move('fist', back(fist, F));
      F.solids([{ m: g.b.fist.w, c: [.09, -.87, .45], e: [1.24, 1.05, 1.16], side }, { m: g.b.hook.w, c: [0, -.7, 0], e: [1.0, 1.15, .95], side }, { p: c.bone('fore').lerp(fist, .45), r: .8 }, { p: c.bone('boom2').lerp(claw, .55), r: .6 }, { p: c.bone('cab', 0, .3, 1.0), r: 1.7 }, { p: c.bone('hull', 0, 1.2, .6), r: 2.3 }]);
    },
  },
  // the Night Foreman eats trees, and it is made of wood: takes it by both ends, pulls it out of the ground, bites the middle out of it, chews, spits, and claps what is left together
  chomp: {
    at: 2.02, size: [5.0, 1.95], room: .84, z: 4.9, y: 3.0, sheet: R => new Sign(R, 'wood', { bite: 1.15 }),
    pace: ramp([0, 1], [.40, 1.3], [.62, .35], [.74, .30], [.80, 1.4], [.94, .32], [1.04, 1.5], [1.22, .32], [1.32, 1.7], [1.58, 1.9], [1.62, .30], [1.76, .5], [2.00, 1.6], [2.26, 1.8], [2.30, .20], [2.62, .26], [2.72, 1.2], [3.20, 1.5], [3.30, .30], [3.42, .4], [3.52, 1.6], [3.72, 1.3], [3.86, .5], [4.02, .35], [4.07, 1.6], [4.10, .10], [4.20, .15], [4.24, 1.4], [4.46, 1.6], [4.50, .11], [4.60, .16], [4.66, 1.6], [4.86, 1.1], [5.50, 1.1], [5.60, .30], [5.66, .30], [5.70, 1.4], [5.92, .6], [6.00, 2], [6.05, .12], [6.20, .2], [6.28, 1.2]),
    shots: [
      { t: 1.62, at: path([0, 6.5, .6, 10.5], [.62, 4.0, .7, 11.0], [.94, 1.5, .8, 11.4], [1.22, -1.4, .7, 11.8], [1.62, -2.6, .6, 13.0]), look: path([0, 0, 3.6, 1.5], [.62, 0, 5.6, 1.5], [1.22, 0, 5.8, 1.5], [1.62, 0, 3.0, 2.5]), mm: t => 24 + jolt(t, .66, 6, 9) + jolt(t, .94, 6, 9) + jolt(t, 1.22, 6, 9) + jolt(t, 1.60, 7, 7), roll: line([0, .14], [.66, -.06], [.94, .07], [1.22, -.07], [1.62, .02]), hand: .8, f: 9, blur: .9 },
      { t: 1.58, at: path([1.62, -10.5, 1.0, 8.5], [1.95, -6.0, 1.3, 15.0], [2.24, -.8, 1.6, 15.6], [2.36, .3, 1.8, 14.2], [2.66, .8, 2.4, 13.2], [3.20, .5, 2.8, 12.6]), look: path([1.62, 0, 4.4, 2], [2.05, 0, 5.4, 3], [2.28, 0, 3.6, 4.5], [3.20, 0, 3.8, 4.5]), mm: t => 25 + jolt(t, 2.27, 5, 9), roll: line([1.62, -.18], [2.05, -.06], [2.27, .06], [2.40, -.02], [3.20, .01]), hand: .6, f: 20, blur: 1 },
      { t: .66, at: path([3.20, 9.4, 1.0, 9.8], [3.32, 7.4, .9, 11.4], [3.86, 5.6, 1.4, 12.2]), look: path([3.20, 1.5, 3.2, 4.5], [3.32, .6, 3.2, 4.5], [3.86, 0, 5.0, 4]), mm: t => 24 + jolt(t, 3.29, 6, 9), roll: line([3.20, .12], [3.32, -.05], [3.60, .06], [3.86, -.02]), hand: 1, f: 12, blur: 1 },
      { t: .40, at: path([3.86, -4.4, 8.6, 10.6], [4.08, -3.0, 8.3, 9.8], [4.26, -2.2, 8.0, 10.4]), look: path([3.86, 0, 5.8, 3.4], [4.26, 0, 5.2, 4.0]), mm: t => 30 + jolt(t, 4.10, 8, 8), roll: line([3.86, -.10], [4.08, -.03], [4.13, .06], [4.26, 0]), hand: 1, f: 8, blur: .9 },
      { t: .50, at: path([4.26, 4.2, 4.2, 11.8], [4.48, 2.6, 4.0, 11.2], [4.76, 1.0, 3.9, 13.6]), look: path([4.26, .2, 5.2, 4.0], [4.50, 0, 5.2, 4.2], [4.76, 0, 5.2, 4]), mm: t => 28 + jolt(t, 4.50, 8, 7), roll: line([4.26, .10], [4.48, .04], [4.53, -.07], [4.76, 0]), hand: 1.1, f: 9, blur: 1 },
      { t: .98, at: path([4.76, 1.0, 3.9, 13.6], [5.10, -.6, 4.3, 11.8], [5.56, -1.4, 4.6, 10.4], [5.74, -1.2, 4.5, 11.4]), look: path([4.76, 0, 5.2, 4], [5.10, 0, 5.6, 3.5], [5.74, 0, 5.6, 3.5]), mm: t => 25 + [4.90, 5.12, 5.34].reduce((n, s) => n + jolt(t, s, 2, 12), 0) + jolt(t, 5.61, 6, 8), roll: line([4.76, 0], [5.10, -.05], [5.56, .05], [5.74, -.04]), on: 1, hand: .7, f: 9, blur: .9 },
      { t: 1.36, at: path([5.74, 7.4, .8, 11.4], [5.98, 4.6, .7, 13.2], [6.05, 3.0, .9, 13.4], [6.40, 1.4, 1.2, 13.8], [7.10, .6, 1.6, 13.6]), look: path([5.74, 0, 5.0, 3], [6.05, 0, 4.0, 4.5], [6.40, 0, 4.4, 4], [7.10, 0, 4.6, 3]), mm: t => 23 + jolt(t, 6.05, 7, 6), roll: line([5.74, .14], [5.98, -.04], [6.08, .07], [6.40, -.03], [7.10, 0]), hand: 1, f: 12, blur: 1 },
    ],
    start(c) { c.f.show = { n: 'chomp', t: 0 }; },
    // it drops out of the sky and rams its posts into the ground
    come(c, t) {
      const F = c.flag, k = min(1, max(0, (t - 2.02) / .25)), s = t - 2.27; F.pose(0, 9 * (1 - k * k), 0, s > 0 ? .10 * exp(-s * 5) * sin(s * 30) : -.16 * (1 - k), 0, s > 0 ? .03 * exp(-s * 5) * sin(s * 23) : .06 * (1 - k));
      c.once(2.02, () => c.K.snd('whoosh', c.f.pos)); c.once(2.27, () => { const { K } = c; K.snd('slam', c.f.pos, .8); K.snd('wood', c.f.pos, 1.2); K.shake(1); K.R.white = .2; K.audio?.sting?.('found'); for (const x of [-3.3, 3.3]) { dust(c, x, 4.4, 3, .4); clods(c, x); } });
    },
    step(c, t) {
      const { K, f, flag: F } = c, { fx } = K, wood = (p, n, v = 7) => { fx.scrap(p, n, PLANK, true, v); fx.puff(p, max(2, n >> 2), '#d8b98c', .35, 2, .6); };
      for (const [x, s] of [[.66, -1], [.94, 1], [1.22, -1]]) c.once(x, () => { K.snd('metal', f.pos, .7); K.snd('boom', f.pos, .5); K.shake(.4); K.R.white = .08; const p = c.bone('hull', s * 1.3, -.4, 1.9); fx.sparks(p, 12, '#ffd27a', 6); });
      c.once(1.60, () => { K.snd('slam', f.pos); K.snd('boom', f.pos, .8); K.shake(1); K.R.white = .2; dust(c, -2.9, 4.8, 12, 1.6); dust(c, 3, 5, 12, 1.6); }); if (!F.on) return;
      // both ends at once, and out of the ground
      c.once(3.29, () => { K.snd('wood', f.pos, .8); K.snd('metal', f.pos, .6); K.shake(.8); K.R.white = .14; for (const x of [-1, 1]) wood(c.loc(x * F.w, 3.2, 5), 6, 4); });
      c.once(3.50, () => { K.snd('slam', f.pos, 1.3); K.snd('strain', f.pos); K.shake(.6); for (const x of [-3.3, 3.3]) { dust(c, x, 5, 10, .8); fx.scrap(c.loc(x, .2, 5), 10, ['#5a4632', '#6f5a40', '#4a3a2a'], false, 7); } });
      if (t > 3.28 && !c.halves) { const u = LIFT(t, []), s = t - 3.29, w = .05 * exp(-s * 8) * sin(s * 60) + (s > .1 && s < .3 ? .02 * sin(t * 90) : 0), [n, m] = [4.10, 4.50].map(x => t > x ? exp(-(t - x) * 9) * sin((t - x) * 48) : 0); F.pose(w, u[0], u[1], u[2] + .05 * (n + m), w * .4, .03 * (n - m)); }
      const gone = l => { l.k = 0; }, bite = (rows, k) => { const p = c.bone('jaw', 0, .1, 1.5); for (const l of F.L) if (l.mid && rows.includes(l.row)) { if (l.row === 0) c.stick = l; else gone(l); } K.snd('wood', p, .7); K.snd('slam', p, 1.5); K.snd('crumple', p, 1.2); K.shake(1); K.R.white = .16; wood(p, 26, 8); wood(p.clone().add(new V3(0, .4, 0)), 14, 5); };
      c.once(4.10, () => bite([3, 2])); c.once(4.33, () => K.snd('whoosh', f.pos, .8));
      c.once(4.50, () => { bite([1, 0]); K.snd('rip', f.pos, .6); c.halves = [-1, 1].map(s => { const n = s < 0 ? 'fist' : 'hook'; return { n, s, L: F.gather(l => l.half === s, c.bone(n)) }; }); if (c.stick) c.stick.st = 2; });
      for (const x of [4.90, 5.12, 5.34]) c.once(x, () => { const p = c.bone('jaw', 0, .2, 1.4); K.snd('wood', p, 1.1 + rnd(-.1, .2)); K.shake(.2); wood(p, 7, 3); });
      c.once(5.60, () => { const p = c.bone('jaw', 0, .4, 1.6); K.snd('whoosh', p, 1.3); K.snd('puff', p); K.shake(.4); wood(p, 16, 9); if (c.stick) { const to = K.R.cam.position.clone().sub(p).normalize(); F.loosen(c.stick, to.multiplyScalar(17).add(new V3(0, 2.6, 0)), new V3(5, 9, 3)); c.stick = null; } });
      c.once(5.92, () => K.snd('whoosh', f.pos, .7));
      c.once(6.05, () => { const p = c.loc(0, 4.0, 4.6); F.burst(p, 19, c.fwd, 99, l => l !== c.stick && l.k > 0); c.halves = []; K.snd('wood', p, .6); K.snd('slam', p, .8); K.snd('boom', p, .8); K.shake(1); K.R.white = .3; for (let i = 0; i < 4; i++) wood(c.loc(rnd(-1, 1), rnd(3.2, 5.4), 5.4), 22, 13); fx.skirt?.(c.loc(0, .1, 5), 6, DUST, .8, 26); });
    },
    cloth(c) {
      // each half goes with its hand; how it turns is his wrist's
      const { flag: F, t } = c; if (c.halves) for (const { n, s, L } of c.halves) { const [a, b, r] = TURN(t, []), q = new THREE.Quaternion().setFromAxisAngle(F.n0, s * a).multiply(new THREE.Quaternion().setFromAxisAngle(UP, s * b)).multiply(new THREE.Quaternion().setFromAxisAngle(F.ax, r)); F.swing(L, c.bone(n), q); }
      if (c.stick?.st === 2) { c.g.b.jaw.w.decompose(P1, Q1, S1); F.lead(c.stick, c.bone('jaw', .2, .40, 2.0), Q1.multiply(Q2.setFromEuler(new THREE.Euler(-1.35, .1, .5)))); c.stick.k = .8; }
      F.push([{ p: c.bone('fist'), r: 1.2 }, { p: c.bone('hook'), r: 1.0 }, { p: c.bone('cab', 0, 0, .8), r: 1.7 }]);
    },
  },
  // the Stacker puts everything in boxes, and a sign of cardboard is a box already: he folds it, shuts it, and brings it down
  fold: {
    at: 1.96, size: [4.4, 2.35], room: .80, z: 4.1, y: 2.35, sheet: R => new Sign(R, 'card'),
    pace: ramp([0, 1], [.26, 1.3], [.30, .35], [.40, .5], [.46, 1.4], [.57, .35], [.68, .5], [.76, 1.5], [.98, 1.7], [1.04, .30], [1.30, .55], [1.58, 1], [1.70, 1.7], [2.08, 1.7], [2.11, .30], [2.17, .5], [2.22, 1.5], [2.38, 1.2], [2.44, .30], [2.68, .28], [2.80, .9], [3.04, .55], [3.12, 1.6], [3.34, 1.7], [3.38, .45], [3.44, 1.7], [3.52, 1.2], [3.55, .5], [3.62, 1.7], [3.84, 1.2], [3.90, .5], [3.98, 1.7], [4.08, 1.6], [4.11, .5], [4.15, 1.6], [4.19, 1.5], [4.22, .5], [4.28, 1.7], [4.36, .35], [4.41, 1.9], [4.45, 1.6], [4.47, .13], [4.55, .2], [4.62, 1.7], [4.92, 1.5], [5.06, .5], [5.18, .30], [5.23, 1.8], [5.29, 1.9], [5.31, .11], [5.42, .2], [5.52, 1.3], [5.88, 1.5], [6.30, 1.1]),
    shots: [
      { t: 1.80, at: path([0, 5.6, .6, 8.6], [.32, 4.6, .5, 9.4], [.60, 2.2, .6, 9.8], [.92, -.4, .9, 10.4], [1.06, -1.0, 1.0, 11.0], [1.80, -2.2, 1.2, 12.6]), look: path([0, .2, 4.6, .6], [.32, 0, 4.4, .6], [.60, 0, 4.8, .4], [.92, 0, 5.4, .4], [1.06, 0, 6.6, .2], [1.80, 0, 5.4, .8]), mm: t => 24 + jolt(t, .30, 5, 9) + jolt(t, .58, 5, 9) - 4 * sm(.94, 1.04, t) + jolt(t, 1.04, 6, 6), roll: line([0, .16], [.30, .04], [.58, -.06], [.95, .05], [1.05, -.07], [1.80, .02]), hand: .8, f: 9, blur: .9 },
      { t: 1.38, at: path([1.80, 8.5, 1.0, 8.6], [2.04, 4.6, 1.5, 13.0], [2.12, 2.4, 1.7, 14.2], [2.40, -.6, 2.4, 13.4], [2.50, -.7, 2.6, 13.4], [2.72, .1, 3.4, 13.2], [3.18, .5, 4.6, 13.2]), look: path([1.80, 0, 4.2, 2], [2.10, 0, 3.9, 3.4], [2.45, 0, 4.0, 3.8], [2.72, 0, 4.2, 3.4], [3.18, 0, 4.9, 2.8]), mm: t => 25 + jolt(t, 2.10, 4, 9) + jolt(t, 2.36, 3, 9), roll: line([1.80, .18], [2.10, -.05], [2.40, .03], [2.72, -.01], [3.18, .02]), hand: .5, f: 18, blur: 1 },
      { t: .82, at: path([3.18, -8.0, 6.0, 10.8], [3.38, -6.4, 6.4, 11.4], [3.60, .6, 7.2, 12.6], [3.84, 5.6, 6.8, 11.2], [4.00, 6.2, 6.2, 10.0]), look: path([3.18, -.4, 4.4, 2.4], [3.60, 0, 4.0, 2.4], [4.00, 0, 4.1, 2.2]), mm: t => 25 + [3.38, 3.52, 3.66, 3.80, 3.92].reduce((n, s) => n + jolt(t, s, 2, 12), 0), roll: line([3.18, -.12], [3.38, .04], [3.64, -.04], [3.84, .08], [4.00, .03]), hand: .9, f: 10, blur: 1 },
      { t: .60, at: path([4.00, 4.4, 5.6, 9.4], [4.36, 1.6, 4.6, 10.2], [4.46, .8, 4.8, 9.6], [4.60, .5, 5.0, 10.2]), look: path([4.00, 0, 3.9, 2.4], [4.36, 0, 4.9, 2.2], [4.46, 0, 3.6, 2.8], [4.60, 0, 3.6, 2.8]), mm: t => 27 + jolt(t, 4.10, 3, 12) + jolt(t, 4.20, 3, 12) + jolt(t, 4.46, 9, 8), roll: line([4.00, .10], [4.20, -.05], [4.36, .04], [4.47, -.07], [4.60, 0]), hand: 1, f: 8, blur: 1 },
      { t: .64, at: path([4.60, -6.4, 1.0, 7.4], [4.90, -5.0, .7, 9.4], [5.06, -3.6, .6, 10.6], [5.24, -2.6, .5, 11.4]), look: path([4.60, 0, 3.2, 2.8], [4.90, 0, 5.4, 2.0], [5.06, 0, 7.4, 1.0], [5.24, 0, 7.2, 1.2]), mm: 24, roll: line([4.60, -.14], [4.90, .06], [5.24, .10]), hand: 1, f: 10, blur: 1 },
      { t: 1.66, at: path([5.24, 1.6, 1.4, 12.0], [5.31, .8, 1.0, 12.8], [5.50, .2, 1.3, 14.6], [5.90, .2, 2.4, 13.6], [6.90, .4, 3.4, 11.8]), look: path([5.24, 0, 6.6, 1.4], [5.31, 0, 2.6, 3.4], [5.50, 0, 2.8, 3.2], [5.90, 0, 4.8, 1.6], [6.90, 0, 5.6, .6]), mm: t => 24 + jolt(t, 5.31, 8, 6), roll: line([5.24, .10], [5.32, -.07], [5.50, .03], [6.90, 0]), hand: .9, f: 11, blur: 1 },
    ],
    start(c) { c.f.show = { t: 0 }; },
    // it comes down folded up, and falls open to both sides
    come(c, t) {
      c.once(1.96, () => c.K.snd('whoosh', c.f.pos)); c.once(2.10, () => { c.K.snd('boxed', c.f.pos, .8); c.K.snd('land', c.f.pos); c.K.shake(.5); dust(c, 0, 4.1, 9, 1.4); }); c.once(2.26, () => c.K.snd('whoosh', c.f.pos, 1.4));
      c.once(2.36, () => { c.K.snd('boxed', c.f.pos, 1.2); c.K.shake(.7); c.K.R.white = .18; c.K.audio?.sting?.('found'); dust(c, -3.4, 4.1, 6, .9); dust(c, 3.4, 4.1, 6, .9); });
    },
    step(c, t) {
      const { K, f, flag: F } = c, { fx } = K, bits = (p, n, v = 5) => { fx.scrap(p, n, ['#c19462', '#a87d4c', '#d9b483'], false, v); fx.puff(p, 3, '#d8c09a', .35, 1.8, .6); };
      for (const [x, s] of [[.30, 1], [.58, -1]]) c.once(x, () => { K.snd('slam', f.pos, 1.1); K.shake(.7); K.R.white = .08; dust(c, s, .6, 8, .9); }); c.once(1.02, () => { K.snd('whistle', f.pos); K.snd('steam', f.pos); K.shake(.8); K.R.white = .12; }); if (!F.on) return;
      c.once(3.38, () => { K.snd('boxed', f.pos, 1.3); K.shake(.2); }); for (const [x, s] of [[3.52, -1], [3.80, 1], [3.92, 1]]) c.once(x, () => { K.snd('boxed', f.pos, .8 + x % 1 * .3); K.shake(.45); K.R.white = .05; bits(c.loc(s, 2.4, 3), 5); });
      for (const [x, s] of [[4.10, 1], [4.20, -1]]) c.once(x, () => { K.snd('land', f.pos, 1.2); K.snd('boxed', f.pos, 1.4); K.shake(.35); bits(c.loc(s * .6, 3.5, 2.8), 4); });
      c.once(4.38, () => K.snd('whoosh', f.pos)); c.once(4.46, () => { const p = c.loc(0, 3.6, 2.9); K.snd('slam', p); K.snd('boxed', p, .6); K.shake(1); K.R.white = .2; bits(p, 10, 7); fx.skirt?.(c.loc(0, .1, 2.9), 3, DUST, .7, 18); });
      c.once(4.78, () => { K.snd('strain', f.pos); K.snd('whoosh', f.pos, .8); }); c.once(5.22, () => K.snd('whoosh', f.pos, .7));
      c.once(5.31, () => { const p = c.loc(0, .9, 4.3); for (const l of F.L) { // it comes apart at its edges, and every side falls the way it faced
        const n = new V3(0, 0, l.side ? -.4 : 1).applyQuaternion(l.q); F.loosen(l, new V3(n.x * rnd(7, 10), l.side ? rnd(5, 10) : rnd(2, 4), n.z * rnd(7, 10)).addScaledVector(F.ax, l.side ? rnd(-6, 6) : 0), new V3(n.z, rnd(-.4, .4), -n.x).multiplyScalar(l.side ? rnd(5, 9) : rnd(1.5, 3))); } K.snd('slam', p, .8); K.snd('boom', p, .9); K.snd('boxed', p, .5); K.snd('crumple', p, .7); K.shake(1); K.R.white = .3; dust(c, 0, 4.3, 22, 2.6); bits(p, 34, 11); fx.skirt?.(c.loc(0, .1, 4.3), 6, DUST, .9, 28); });
      for (const x of [6.00, 6.12, 6.24]) c.once(x, () => { K.snd('land', f.pos, 1.5); fx.puff(c.bone('handL').lerp(c.bone('handR'), .5), 3, '#d8c09a', .25, 1, .5); });
    },
    cloth(c) {
      const { flag: F, t } = c; if (t >= 5.31) { F.push([{ p: c.bone('handL'), r: .7 }, { p: c.bone('handR'), r: .7 }, { p: c.bone('footL'), r: .8 }, { p: c.bone('footR'), r: .8 }]); return; }
      const [x, y, z, rx, a0, a1, a2] = CARD(t, []), s = t - 2.36, w = s > 0 ? .10 * exp(-s * 6) * sin(s * 40) : 0, u = [4.10, 4.20, 4.45, 4.45].map(x => 1.57 * sm(x - .09, x, t)), d = 1.57 * sm(3.86, 3.96, t), M = new THREE.Matrix4().makeBasis(F.ax, UP, F.n0).setPosition(c.loc(x, y, z)).multiply(new THREE.Matrix4().makeRotationX(rx));
      // up: the two side flaps first, then the back one and the front one
      F.box(M.multiply(new THREE.Matrix4().makeTranslation(0, 0, 0)), [a0 + w, a1 - w, a2 + w], [u[1], u[2], u[0], u[3] * .98], [d, d, d, d]);
    },
  },
  // the Big Plough does not stop for anything: a slab of ice grows out of the snow in front of him, he backs away from it, and comes through it at full steam
  ram: {
    at: 1.62, size: [5.2, 1.7], room: .86, z: 6.1, y: 1.66, sheet: R => new Sign(R, 'ice', { hit: [.5, .42] }),
    pace: ramp([0, 1.2], [.34, 1.8], [.50, 1.8], [.56, .35], [.72, .4], [.80, 1.5], [.90, .45], [1.30, .6], [1.44, 1.7], [1.86, 1.7], [1.92, .30], [2.02, .26], [2.30, .28], [2.42, 1.4], [2.80, 1.7], [2.88, .5], [3.02, .5], [3.10, 1.6], [3.40, 1.8], [3.56, 1.7], [3.62, .32], [3.72, .30], [3.77, 1.9], [3.985, 1.9], [4.00, .09], [4.07, .11], [4.10, .35], [4.18, .22], [4.24, 1.6], [4.50, 1.5], [4.60, .45], [4.74, .5], [4.84, 1.4], [4.98, .5], [5.30, .7], [5.40, 1.1]),
    shots: [
      // out of his own steam, straight at us, and he stops with his nose in the lens
      { t: 1.44, at: path([0, 3.2, .7, 12.5], [.50, 1.4, .6, 11.6], [.62, .8, .7, 11.4], [.88, -1.4, 1.0, 10.6], [1.44, -2.4, 1.3, 10.4]), look: path([0, 0, 2.6, -8], [.50, 0, 2.4, 1], [.62, 0, 2.4, 2], [1.44, 0, 2.7, 1.8]), mm: t => 24 - 4 * sm(.2, .5, t) + jolt(t, .54, 8, 7) + jolt(t, .90, 5, 5), roll: line([0, .10], [.50, -.08], [.60, .07], [.88, -.04], [1.44, .03]), hand: .9, f: 9, blur: 1 },
      { t: 1.00, at: path([1.44, -9.0, .8, 9.0], [1.66, -5.6, 1.0, 14.4], [1.88, -.9, 2.4, 16.8], [1.98, .2, 3.4, 15.6], [2.40, .7, 4.6, 14.4], [2.44, .7, 4.6, 14.3]), look: path([1.44, 0, 2.2, 4], [1.88, 0, 2.2, 5.5], [2.44, 0, 2.3, 5.5]), mm: t => 25 + jolt(t, 1.90, 5, 9), roll: line([1.44, -.20], [1.70, .06], [1.90, -.05], [2.02, .02], [2.44, -.01]), hand: .5, f: 20, blur: 1 },
      // beside him as he backs away
      { t: .60, at: path([2.44, 8.6, 1.5, 8.6], [2.80, 7.6, 1.2, 4.0], [3.04, 6.4, 1.0, .6]), look: path([2.44, .6, 2.4, 5.0], [2.80, 0, 2.4, -1.5], [3.04, 0, 2.6, -5.0]), mm: 24, roll: line([2.44, .12], [2.80, -.05], [3.04, .04]), hand: .9, f: 9, blur: 1 },
      // his eyes. The wheels spin
      { t: .58, at: path([3.04, 1.7, 1.2, 1.0], [3.62, .9, 1.7, -.6]), look: path([3.04, 0, 2.2, -7], [3.62, 0, 2.7, -7]), mm: t => 30 + 5 * sm(3.4, 3.7, t), roll: line([3.04, -.08], [3.62, .05]), hand: 1.4, f: 6, blur: .8, focus: [0, 2.8, -7] },
      // over the ice, with him coming
      { t: .355, at: path([3.62, 4.2, 5.4, 11.4], [3.80, 3.2, 4.2, 12.4], [3.975, 1.6, 2.4, 13.6]), look: path([3.62, 0, 2.8, -4], [3.80, 0, 2.6, 0], [3.975, 0, 2.3, 5]), mm: line([3.62, 30], [3.975, 24]), roll: line([3.62, .14], [3.975, -.08]), hand: 1.2, f: 12, blur: 1 },
      // through it
      { t: .505, at: path([3.975, 1.6, 2.4, 13.6], [4.08, -2.4, 1.6, 14.2], [4.20, -5.6, 1.2, 14.6], [4.48, -8.0, 1.4, 16.4]), look: path([3.975, 0, 2.3, 5], [4.08, 0, 2.4, 6.4], [4.20, 0, 2.4, 7.4], [4.48, 0, 2.4, 8.2]), mm: t => 23 + jolt(t, 4.00, 7, 9), roll: line([3.975, -.08], [4.05, .09], [4.20, -.05], [4.48, .08]), hand: 1.2, f: 14, blur: 1 },
      // and stands there steaming, with ice coming down round him
      { t: 1.32, at: path([4.48, -4.6, .8, 18.4], [4.62, -3.2, .7, 17.8], [4.90, -1.6, 1.0, 17.0], [5.80, -.4, 1.4, 16.4]), look: path([4.48, 0, 2.6, 8.0], [4.90, 0, 2.7, 8.4], [5.80, 0, 2.8, 8.2]), mm: t => 24 + jolt(t, 4.56, 6, 7) + jolt(t, 4.92, 5, 5), roll: line([4.48, .12], [4.62, -.06], [4.92, .05], [5.80, 0]), hand: 1, f: 12, blur: 1 },
    ],
    start(c) { c.f.show = { n: 'ram', t: 0, fast: 0, bell: 0, roar: 0, wh: 0 }; c.z = RUN(0, []); },
    come(c, t) {
      const F = c.flag, k = sm(1.62, 1.90, t), s = t - 1.90; F.pose(s < 0 ? .04 * sin(t * 160) : 0, -4.6 * (1 - k), 0, 0, 0, s > 0 ? .012 * exp(-s * 6) * sin(s * 50) : .02 * sin(t * 90) * (1 - k));
      c.once(1.62, () => { c.K.snd('crumple', c.f.pos, .5); c.K.snd('boom', c.f.pos, .7); c.K.shake(.6); }); if (s < -.05) for (const x of [-4, 0, 4]) c.K.fx.puff(c.loc(x + rnd(-1, 1), .2, 6.1), 1, '#eef6ff', .5, 2.2, .7, 1.4);
      c.once(1.90, () => { c.K.snd('slam', c.f.pos, 1.2); c.K.snd('ice', c.f.pos); c.K.shake(.9); c.K.R.white = .2; c.K.audio?.sting?.('found'); });
    },
    step(c, t, dt) {
      const { K, f, flag: F } = c, { fx } = K, S = f.show, z = RUN(t, [])[0], v = (z - (c.z1 ?? z)) / max(dt, .001); f.pos.copy(c.home).addScaledVector(c.fwd, z); f.du = z - (c.z1 ?? z); f.run = v; c.z1 = z;
      S.fast = v > 6 ? 1 : 0; S.bell = sm(2.90, 3.05, t) * (1 - sm(3.66, 3.72, t)); S.roar = max(sm(.76, .90, t) * (1 - sm(1.36, 1.5, t)), sm(4.80, 4.92, t) * (1 - sm(5.6, 5.8, t))); S.wh = t > .84 && t < 1.34 || t > 3.45 && t < 3.72 || t > 4.88 && t < 5.5 ? 1 : 0;
      const spray = (n, k) => { for (let i = 0; i < n; i++) fx.puff(c.loc((i & 1 ? 1 : -1) * rnd(1.9, 3), rnd(.1, .4), z + rnd(2.6, 3.8)), 1, '#eef6ff', rnd(.35, .7), rnd(2, 4) * k, rnd(.35, .65), 1.4); };
      if (t < .5 || Math.abs(v) > 5) spray(1, 1);
      c.once(.02, () => K.snd('trainhorn', f.pos, 1.1)); c.once(.52, () => { K.snd('slam', f.pos); K.snd('strain', f.pos); K.shake(1); K.R.white = .18; spray(14, 1.5); fx.sparks(c.loc(1.4, .2, z), 16, '#ffd27a', 7); fx.sparks(c.loc(-1.4, .2, z), 16, '#ffd27a', 7); }); c.once(.88, () => { K.snd('trainhorn', f.pos, .8); K.snd('roar', f.pos); K.shake(.9); K.R.white = .1; });
      if (!F.on) return;
      c.once(2.44, () => { K.snd('steam', f.pos); K.snd('metal', f.pos, .6); }); for (const x of [2.56, 2.70, 2.84]) c.once(x, () => K.snd('bell', f.pos)); for (const x of [3.10, 3.22, 3.34, 3.46]) c.once(x, () => { K.snd('strain', f.pos, 1.2); K.shake(.25); spray(4, 1); fx.sparks(c.loc(1.4, .2, z - 1), 10, '#ffd27a', 6); fx.sparks(c.loc(-1.4, .2, z - 1), 10, '#ffd27a', 6); }); c.once(3.46, () => K.snd('trainhorn', f.pos)); c.once(3.74, () => { K.snd('whoosh', f.pos, .7); K.snd('boom', f.pos, 1.2); K.shake(.6); });
      c.once(4.00, () => { const p = c.loc(0, 1.4, 4.6); F.burst(p, 24, c.fwd); for (const l of F.L) l.v.y += rnd(1, 6); c.broke = 1; K.snd('slam', p, .8); K.snd('boom', p, .8); K.snd('glass', p, .7); K.snd('ice', p, .8); K.shake(1); K.R.white = .34; for (let i = -3; i <= 3; i++) { fx.scrap(c.loc(i * 1.3, rnd(.8, 3.4), 6.2), 14, ICE, false, 12); fx.puff(c.loc(i * 1.3, rnd(.6, 3.2), 6.2), 4, '#eaf7ff', .6, 4, .9); } });
      c.once(4.16, () => K.snd('glass', f.pos, 1)); c.once(4.30, () => K.snd('glass', f.pos, 1.3)); c.once(4.56, () => { K.snd('strain', f.pos); K.snd('slam', f.pos, 1.1); K.shake(.8); K.R.white = .12; spray(12, 1.5); }); c.once(4.90, () => { K.snd('trainhorn', f.pos, .7); K.snd('roar', f.pos); K.shake(1); K.R.white = .1; });
    },
    cloth(c) {
      // his eyes shine through the ice, and what is loose bounces off him
      const { flag: F, t } = c, on = c.broke ? .5 : .55 + .9 * c.f.show.bell; ['eyeL', 'eyeR'].forEach((n, i) => { const p = c.bone(n, 0, 0, .3); F.mat.uniforms.uG.value[i].set(p.x, p.y, p.z, on); });
      if (c.broke) { const w = c.fwd.clone().multiplyScalar(c.f.run); F.push([{ p: c.bone('jaw', 0, .2, 1.0), r: 2.1, v: w }, { p: c.bone('jaw', 1.4, 0, .6), r: 1.2, v: w }, { p: c.bone('jaw', -1.4, 0, .6), r: 1.2, v: w }, { p: c.bone('cab', 0, .8, .6), r: 2.2 }, { p: c.bone('cab', 0, .6, -1.4), r: 2.1 }]); }
    },
  },
  // the Auctioneer: going, going, gone. A plate of brass on two chains, and his hammer
  gong: {
    at: 1.50, size: [4.5, 1.42], room: .84, z: 5.55, y: 2.85, sheet: R => new Sign(R, 'brass'),
    pace: ramp([0, 1.1], [.62, 1.8], [.80, 1.6], [.86, .35], [1.12, .45], [1.20, 1.6], [1.72, 1.7], [1.76, .30], [1.86, .26], [2.16, .28], [2.26, 1.2], [2.50, .45], [2.60, 1.6], [2.70, 1.6], [2.735, .22], [2.80, .3], [2.88, 1.5], [3.14, 1.6], [3.165, .20], [3.24, .3], [3.32, 1.5], [3.60, 1.8], [3.92, .35], [4.02, .30], [4.08, 1.8], [4.13, 1.8], [4.15, .08], [4.22, .10], [4.26, .35], [4.34, .6], [4.44, 1.6], [4.90, 1.3], [5.04, .5], [5.40, .8], [5.60, 1]),
    shots: [
      { t: 1.30, at: path([0, -6.0, .6, 8.4], [.40, -3.6, .5, 9.6], [.84, .2, .7, 10.6], [1.30, 1.6, 1.0, 11.6]), look: path([0, 0, 2.4, .6], [.40, 0, 3.6, .6], [.84, 0, 4.6, .6], [1.30, 0, 4.5, .8]), mm: t => 24 + jolt(t, .82, 7, 7), roll: line([0, -.18], [.40, .08], [.82, -.07], [1.30, .02]), hand: .8, f: 9, blur: 1 },
      { t: 1.28, at: path([1.30, 10.0, .9, 8.6], [1.54, 6.4, 1.6, 14.0], [1.74, 1.2, 2.2, 16.4], [1.84, -.2, 3.6, 14.6], [2.20, -.6, 4.4, 13.4], [2.58, -.3, 4.7, 12.8]), look: path([1.30, 0, 4.4, 2], [1.54, 0, 4.8, 4], [1.76, 0, 3.8, 5], [2.58, 0, 4.0, 5]), mm: t => 26 + jolt(t, 1.75, 4, 9), roll: line([1.30, .20], [1.60, .08], [1.76, -.05], [1.88, .02], [2.58, 0]), hand: .5, f: 19, blur: 1 },
      // going
      { t: .42, at: path([2.58, -7.8, 4.6, 7.8], [2.74, -6.4, 4.2, 9.2], [3.00, -5.0, 4.0, 10.2]), look: path([2.58, -.4, 4.2, 3.4], [2.74, -.6, 3.6, 5.2], [3.00, 0, 3.7, 5.0]), mm: t => 25 + jolt(t, 2.72, 7, 8), roll: line([2.58, -.12], [2.72, .06], [3.00, -.02]), hand: 1, f: 9, blur: 1 },
      // going
      { t: .42, at: path([3.00, 7.6, 2.6, 8.4], [3.17, 6.0, 2.8, 10.0], [3.42, 4.4, 3.0, 11.0]), look: path([3.00, .4, 4.2, 3.4], [3.17, .6, 3.4, 5.2], [3.42, 0, 3.8, 4.6]), mm: t => 25 + jolt(t, 3.15, 7, 8), roll: line([3.00, .12], [3.15, -.06], [3.42, .02]), hand: 1, f: 9, blur: 1 },
      // once round with it
      { t: .67, at: path([3.42, 6.8, 5.6, 7.6], [3.80, 4.4, 6.4, 9.0], [4.09, 1.6, 6.0, 10.0]), look: path([3.42, 0, 4.0, 1.5], [3.80, 0, 5.2, 1.0], [4.09, 0, 5.2, 2.4]), mm: 25, roll: line([3.42, .10], [3.80, -.05], [4.09, .06]), hand: 1.1, f: 9, blur: 1 },
      // gone
      { t: .41, at: path([4.09, .3, 2.5, 13.0], [4.16, -.2, 2.3, 13.6], [4.28, -1.0, 1.8, 14.8], [4.50, -2.0, 1.2, 16.0]), look: path([4.09, 0, 3.5, 5], [4.28, 0, 3.9, 5], [4.50, 0, 4.3, 3]), mm: t => 24 + jolt(t, 4.14, 9, 7), roll: line([4.09, .04], [4.15, -.09], [4.30, .06], [4.50, -.03]), hand: 1.2, f: 12, blur: 1 },
      { t: 1.40, at: path([4.50, -5.8, .8, 9.4], [4.86, -3.4, .8, 10.6], [5.00, -2.4, .9, 11.0], [5.90, -1.0, 1.3, 11.4]), look: path([4.50, 0, 4.2, 1.4], [5.00, 0, 4.6, 1.0], [5.90, 0, 4.6, 1.0]), mm: t => 24 + jolt(t, 5.0, 5, 6), roll: line([4.50, -.12], [4.90, .05], [5.90, 0]), hand: .9, f: 9, blur: .9 },
    ],
    start(c) { c.f.show = { n: 'gong', t: 0 }; },
    // it drops until the chains catch it
    come(c, t) {
      const F = c.flag, k = min(1, max(0, (t - 1.50) / .24)), s = t - 1.74; if (!c.sold) F.pose(0, 9 * (1 - k * k) + (s > 0 ? -.22 * exp(-s * 7) * sin(s * 40) : 0), 0, s > 0 ? SWING(s, .020, 1.6) + (t > 2.72 ? SWING(t - 2.72, .05, 1.1) : 0) + (t > 3.15 ? SWING(t - 3.15, .06, 1.0) : 0) : 0, 0, s > 0 ? .02 * exp(-s * 3) * sin(s * 14) : .03 * (1 - k), [0, 10]);
      c.once(1.50, () => { c.K.snd('chain', c.f.pos); c.K.snd('whoosh', c.f.pos); }); c.once(1.74, () => { c.K.snd('gong', c.f.pos, 1.3); c.K.snd('metal', c.f.pos); c.K.shake(.8); c.K.R.white = .2; c.K.audio?.sting?.('found'); });
    },
    step(c, t) {
      const { K, f, flag: F } = c, { fx } = K, head = () => c.bone('gavel', 0, 0, 3.1);
      // round and round on his one wheel, and still, at once
      f.yaw = c.yaw + (t < .84 ? -PI * 4 * (1 - sm(-.35, .82, t)) : t > 3.36 && t < 4.14 ? PI * 2 * sm(3.40, 4.12, t) : 0);
      c.once(.03, () => K.snd('whoosh', f.pos, .8)); c.once(.36, () => K.snd('whoosh', f.pos, 1)); c.once(.82, () => { K.snd('slam', f.pos, 1.2); K.snd('horn', f.pos); K.shake(.7); K.R.white = .16; fx.sparks(c.loc(0, .2, .4), 24, '#ffd27a', 7); dust(c, 0, .4, 10, 1); }); if (t < .8 || t > 3.4 && t < 4.1) fx.sparks(c.loc(0, .15, 0), 2, '#ffd27a', 6);
      if (!F.on) return;
      const hit = (x, at, k, r, y) => c.once(at, () => { const p = head(), X = Math.max(-F.w * .7, Math.min(F.w * .7, x)); F.dent(X, y, k, r); K.snd('gong', p, 1.1 - k * .3); K.snd('metal', p, .8); K.snd('slam', p, 1.2 - k * .2); K.shake(.55 + k * .3); K.R.white = .10 + k * .12; fx.sparks(p, 20 + k * 20, '#ffe0a0', 9); });
      c.once(2.62, () => K.snd('whoosh', f.pos, 1.2)); hit(-1.5, 2.72, .55, .95, .1); c.once(3.06, () => K.snd('whoosh', f.pos, 1.1)); hit(1.5, 3.15, .65, 1.0, .1); c.once(3.44, () => K.snd('whoosh', f.pos, .7)); c.once(4.08, () => K.snd('whoosh', f.pos, .6)); hit(0, 4.14, 1.15, 1.9, 0);
      c.once(4.14, () => { c.sold = 1; const P = F.L[0]; F.loosen(P, c.fwd.clone().multiplyScalar(13).add(new V3(0, 5.0, 0)), F.ax.clone().multiplyScalar(-6.5)); K.snd('boom', f.pos, .7); K.snd('chain', f.pos, 1.3); K.shake(1); K.R.white = .34; for (const x of [-3.2, 3.2]) fx.sparks(c.loc(x, 4.8, this.z), 30, '#ffe0a0', 10); fx.skirt?.(head(), 5, '#ffe2a0', .8, 26); });
      if (c.sold) { const s = t - 4.14; F.pose(0, .5 * (1 - exp(-s * 9)), 0, SWING(s, .10, .9), 0, .05 * exp(-s) * sin(s * 7), [0, 10]); }
      F.thud = (l, v) => { K.snd('gong', l.p, 1.5); K.snd('metal', l.p, .6); K.shake(min(.7, v * .06)); fx.sparks(l.p, 14, '#ffe0a0', 6); };
      c.once(5.0, () => { K.snd('horn', f.pos); K.shake(.6); K.R.white = .1; });
    },
    cloth() { },
  },
};
export function introduce(K, film, { name, col, foe, go, act, light = [] }) {
  const A = typeof act === 'string' ? WAYS[act] : act; if (!A) return film; const start0 = film.start, end0 = film.end, last = film.shots.at(-1), asp = () => K.R.cam.aspect; let flag = null, c = null, wide = 0, left = false;
  const loc = (x, y, z, out = new V3()) => { const s = sin(c.yaw), q = cos(c.yaw); return out.set(c.home.x + x * q + z * s, c.home.y + y, c.home.z - x * s + z * q); };
  // as wide as the picture and a little more, wherever the camera stands when it comes
  const size = () => { const s = A.shots.find((s, i) => (s.t0 = A.shots.slice(0, i).reduce((n, q) => n + q.t, 0)) + s.t > A.at), k = (A.at - s.t0) / s.t, d = s.at(k, A.at)[2] - A.z; if (A.size) return A.size; const h = tan(angle(num(s.mm, A.at), asp()) * PI / 360) * d; return [h * asp() * A.wide, h * A.tall]; };
  const print = () => { if (!flag || Math.abs(wide - asp()) < .01) return; wide = asp(); const [w, h] = size(); flag.write(name, col, w / h, .5, A.size ? A.room : A.room / A.wide); flag.cut(w, h); K.R.r.compile(flag.mesh, K.R.cam, K.R.scene); };
  // painted and cut behind the loading picture already (R.ahead, gfx/rehearse.js): in play it would stop the picture
  let ready = null; const make = () => { flag?.end(); flag = A.sheet ? A.sheet(K.R) : new Flag(K.R, { hole: A.hole, r: A.r }); wide = 0; print(); }; K.R.ahead = () => { make(); ready = flag; return () => { /* not if the scene has it already */ if (ready) { flag.end(); ready = flag = null; } }; };
  const cam = (s, t0) => { const at = f => () => { const u = min(1, max(0, (c.t - t0) / s.t)), p = typeof f === 'function' ? f(u, c.t) : f; return loc(...p); }; return { at: at(s.at), look: at(s.look), mm: () => num(s.mm, c.t), roll: () => num(s.roll, c.t) || 0, blur: () => num(s.blur, c.t) || 0, hand: s.hand, f: s.f, focus: () => loc(...(s.focus || [0, 4.8, A.z - .8])) }; };
  const begin = () => { K.slow = 1; const f = foe(); go?.(); K.hob.on = false; const g = K.foes.get(f); c = { K, f, g, flag, t: 0, was: -1, yaw: f.yaw, home: f.pos.clone(), fwd: new V3(sin(f.yaw), 0, cos(f.yaw)), loc, bone: (n, x, y, z) => g.B.at(n, new V3(), x === undefined ? undefined : new V3(x, y, z)), near: p => (p.x - c.home.x) * c.fwd.x + (p.z - c.home.z) * c.fwd.z, once: (s, fn) => { if (c.t >= s && c.was < s) fn(); } }; print(); A.start(c); };
  const each = (_, dt) => {
    if (!c || !flag || dt <= 0) return; c.was = c.t; c.t += dt; const t = c.t, s = A.pace(t);
    if (t >= A.at && !c.hung) { c.hung = 1; flag.hang({ o: loc(0, A.y, A.z), x: new V3(cos(c.yaw), 0, -sin(c.yaw)), n: c.fwd, floor: c.home.y }); if (!A.come) K.snd('unroll', c.f.pos); } if (A.come) A.come(c, t); else c.once(A.at + .27, () => { K.snd('taut', c.f.pos, 1.2); K.shake(.35); K.audio?.sting?.('found'); });
    K.slow = s; A.step(c, t, dt);
  };
  const after = dt => { if (!flag || dt <= 0) return; flag.drift(dt); if (!flag.on || !c && !(left && A.keep)) return; if (c) A.cloth(c); flag.step(dt); };
  // a press on the button leaves all of it
  let t0 = 0; const shots = A.shots.map((s, i) => { const q = { t: s.t, light, on: i ? 1 : undefined, flow: s.flow, each, cam: cam(s, t0) }; if (!i) q.go = begin; t0 += s.t; return q; });
  const tidy = () => { K.slow = 1; const f = foe(); if (f && c) { f.show = null; f.yaw = c.yaw; f.pos.copy(c.home); } K.hob.on = true; c = null; }, off = () => { tidy(); if (left && A.keep && flag?.on) A.keep(flag, K); else flag?.end(); left = false; flag = null; wide = 0; }, { card, ...rest } = last;
  // tidy: for whoever leaves the scene without ending it
  return { ...film, tidy: off, after, shots: [...film.shots.slice(0, -1), ...shots, { ...rest, go() { tidy(); left = true; if (!A.keep) flag?.gone(); last.go?.(); } }], start() { if (ready !== flag || !flag) make(); ready = null; print(); start0?.(); }, end() { off(); end0?.(); } };
}
