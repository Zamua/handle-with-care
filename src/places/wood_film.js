// Tall Acre's scenes as films. What the words mean: src/film.js. The words themselves: wood_story.js
import * as THREE from 'three'; import { LINES } from './wood_story.js';
export default K => {
  const { act, snd, v, rnd, sm, R, ui } = K, { sin, cos, PI, min, max } = Math, H = () => K.G.hero, hob = K.hob, fx = K.fx, go = () => K.own.go, stage = K.stage, Q4 = THREE.Quaternion, E3 = THREE.Euler;
  const put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, walk = (x, y, z, s, face) => { act.walk = { to: v(x, y, z), v: s, face }; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); }, turn = (yaw, sec = .6) => { act.turn = { from: H().yaw, to: yaw, t: 0, d: sec }; };
  const back = (r, up = 0) => { const h = H(); return v(h.pos.x - sin(h.yaw) * r, h.pos.y + up, h.pos.z - cos(h.yaw) * r); };
  // light that stands so far before a face (a: to his left or right of the way he looks)
  const lamp = (a = .6, r = 1.8, y = .5, k = 1, col = '#ffe0b4') => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k }), before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; };
  // ---- a van arrives
  const vanAt = () => { const e = stage.van.root.elements; return v(e[12], e[13] + .8, e[14]); }, she = [-.6, 2.6, 67.2], toHer = PI + .62, toVan = .80;
  const arrive = {
    lines: LINES.arrive, light: [lamp()],
    start() { go().sky(); },
    shots: [
      { t: 4.6, card: ['Tall Acre', 'Muchelm'], light: [], cam: { at: [21, 21, 66], look: [6, 21, -10], to: { at: [15.5, 9.5, 61], look: [8, 11.5, 0] }, ease: 'io', mm: 24, hand: .1, f: 14 } },
      { t: 3.3, light: [], go: () => go().crash(), cam: { at: [-2.6, 3.0, 67.4], look: () => vanAt(), mm: 27, to: { at: [-1.8, 3.0, 68.2] }, ease: 'out', hand: .9, f: 7, lag: 14 } },
      // the dust settles. The one who gave the directions
      { say: 0, pre: 1.3, post: .5, go() { go().out(); put(3.0, 2.7, 72.0, toVan); hob.watch(v(6.8, 3.4, 75.5)); hob.gesture('hips'); }, cam: { at: [1.35, 3.25, 70.1], look: ['dennis', .12, .16, .1], to: { at: [1.45, 3.25, 70.22] }, ease: 'lin', mm: 42, hand: .25, f: 2.6, focus: 'dennis' }, light: [{ at: [1.2, 4.2, 71.4], col: '#ffe0b4', r: 4, k: 1.1 }], do: [[.2, () => hob.clock.set('panic', 1.0)]] },
      { say: 1, pre: 1.2, post: .5, mood: 'tired', cam: { at: before(-.55, 1.85, -.10), look: ['hob', 0, -.10, 0], to: { at: before(-.52, 1.7, -.10) }, ease: 'lin', mm: 50, hand: .25, f: 3 }, light: [lamp(-1.1)], do: [[.35, () => { snd('metal', v(6.8, 3, 75)); hob.gesture('startle'); }], [.6, () => snd('tink', v(6.8, 3, 75))], [.78, () => snd('tink', v(6.8, 3, 75))]] },
      // a voice behind him
      { say: 2, off: 1, pre: .3, cut: .42, go() { go().post(); H().yaw = toVan; hob.watch(null); }, mood: 'ok', cam: { at: before(-.52, 1.7, -.10), look: ['hob', 0, -.10, 0], mm: 50, hand: .25, f: 3 }, light: [lamp(-1.1)], do: [[.55, () => { hob.watch(v(...she).setY(3.6)); }], [.8, () => turn(toHer, .7)]] },
      { on: 1, post: .5, go() { put(2.3, 2.7, 71.2, toHer); }, light: [{ at: [1.4, 4.4, 68.0], col: '#ffe0b4', r: 5, k: 1 }], cam: { at: [-1.0, 3.35, 69.5], look: ['ambrose', -.1, -.12, 0], to: { at: [-.95, 3.35, 69.3] }, ease: 'lin', mm: 38, hand: .2, f: 3.2 } },
      { say: 3, pre: .35, post: .5, mood: 'ok', go() { hob.watch(null); }, cam: { at: [.95, 3.6, 68.5], look: [2.15, 3.45, 71.1], to: { at: [1.0, 3.6, 68.62] }, ease: 'lin', mm: 40, hand: .25, f: 2.6, focus: 'hob' }, light: [lamp(.7)], do: [[1.5, () => hob.gesture('both')]] },
      { say: 4, pre: .7, post: .5, light: [{ at: [1.1, 4.3, 68.2], col: '#ffe0b4', r: 4, k: 1.1 }], cam: { at: ['ambrose', 1.0, -.10, 1.55], look: ['ambrose', 0, .02, 0], to: { at: ['ambrose', .92, -.10, 1.38] }, ease: 'lin', mm: 48, hand: .2, f: 3 } },
      { t: 1.3, light: [lamp(-.8)], cam: { at: before(.45, 1.65, -.08), look: ['hob', 0, -.08, 0], mm: 52, hand: .2, f: 3 }, do: [[.25, () => hob.look1('flat', 1.2)]] },
      { say: 5, pre: .3, cut: .60, light: [{ at: [1.1, 4.3, 68.2], col: '#ffe0b4', r: 5, k: 1 }], cam: { at: [2.9, 3.05, 66.4], look: [.6, 3.35, 69.3], to: { at: [2.6, 3.05, 66.0] }, ease: 'lin', mm: 30, hand: .2, f: 5 }, do: [[.4, () => hob.play('give', 1.4)]] },
      { on: 1, post: 1.1, light: [], go() { hob.watch(v(30, 14, 20)); }, cam: { at: [3.4, 3.3, 74.2], look: [.9, 3.9, 66], to: { at: [3.2, 4.5, 77.0], look: [4.5, 4.9, 50] }, ease: 'io', mm: 26, hand: .15, f: 9 } },
    ],
    end() { hob.watch(null); },
  };
  // ---- at the top of the tree
  const TOP = 38.05, HY = PI - .25, light1 = [lamp(-.8, 1.9, .5, .9)];
  const boss = {
    lines: LINES.boss, light: light1,
    start() { go().boss(); put(150.4, TOP, -85.4, HY); hob.watch(v(154, 44, -100)); },
    shots: [
      { t: 3.0, light: [], go: () => walk(151, 38, -88.2, 1.25, HY), cam: { at: [156.4, 39.0, -108], look: [151.8, 40.8, -90], to: { at: [156.2, 39.0, -107.4] }, ease: 'lin', mm: 26, hand: .15, f: 8, focus: 'hob' } },
      { say: 0, pre: .6, post: .5, light: [], go() { put(151, TOP, -88.2, HY); stay(); snd('squeak', v(154, 42, -100), .6); }, cam: { at: [149.0, 38.7, -85.4], look: [152.2, 40.2, -92], to: { at: [148.9, 38.65, -85.1], look: [153.6, 42.8, -100] }, d: 1.7, mm: 24, hand: .35, f: 6, focus: 'boss' } },
      { say: 1, pre: .35, post: .6, mood: 'ok', cam: { at: before(.35, 2.0, .55), look: ['hob', 0, -.12, 0], to: { at: before(.33, 1.8, .5) }, ease: 'lin', mm: 48, hand: .25, f: 3 }, do: [[.8, () => hob.gesture('open')]] },
      { say: 2, pre: 1.0, post: .7, light: [], cam: { at: ['boss', 2.4, -1.6, 6.6], look: ['boss', 0, -.1, 0], to: { at: ['boss', 2.2, -1.4, 6.0] }, ease: 'lin', mm: 44, hand: .3, f: 5 } },
      { t: 1.4, mood: 'ok', cam: { at: before(-.40, 1.6, 0), look: ['hob', 0, -.08, 0], mm: 52, hand: .2, f: 3 }, do: [[.3, () => hob.look1('flat', 1.3)]] },
      { say: 3, pre: 1.1, post: .9, cam: { at: () => { const h = v(151, TOP, -88.2), y = HY + .30; return [h.x + sin(y) * 2.3, h.y + .82, h.z + cos(y) * 2.3]; }, look: ['dennis', 0, .16, 0], mm: 46, hand: .2, f: 2.6, focus: 'dennis' }, light: [{ at: [152.4, 39.8, -90.2], col: '#ffe0b4', r: 4, k: 1 }], do: [[.12, () => { hob.watch(null); turn(-.18, .75); }], [1.0, () => hob.clock.set('happy', 6)]] },
      { say: 4, pre: .5, post: .7, light: [], cam: { at: ['boss', .4, -.75, 5.2], look: ['boss', 0, -.05, 0], to: { at: ['boss', .3, -.6, 4.6] }, ease: 'lin', mm: 48, hand: .25, f: 5 } },
      { t: 3.2, light: [], card: ['The Night Foreman', 'Relief Cover'], go() { turn(HY, .45); go().roar(); H().yaw = -.18; }, cam: { at: [148.4, 38.65, -85.0], look: [153.6, 42.4, -100], wait: 1.9, mm: 22, to: {}, hand: .8, f: 6, focus: 'boss', play: 1 } },
    ],
  };
  // ---- and the end of it
  const palm = () => hob.H.R.palm.clone().applyMatrix4(hob.b.handR.w).add(v(0, .06, 0)), hold = () => { const h = H(), s = sin(h.yaw), c = cos(h.yaw); hob.reach(v(h.pos.x + s * .40 - c * .02, h.pos.y + .74, h.pos.z + c * .40 + s * .02), 'R'); };
  const HEAD = v(153.6, 38, -93.4), qa = new Q4(); let wreck = null;
  const lay = on => { if (!on) { if (wreck) wreck.on = false; return; } const B = wreck ??= new K.Body(R, 'foreman'); B.on = true; B.u.uTint.value.set(.03, .15, .30, .66); B.root.makeScale(1e-4, 1e-4, 1e-4).setPosition(HEAD); const talk = ui.who === 'night' && ui.sp ? .25 + .25 * sin(K.T * 15) : 0; B.b.cab.loose = new THREE.Matrix4().compose(v(HEAD.x, HEAD.y + .30, HEAD.z), qa.setFromEuler(new E3(.10 - talk * .12, -.40, -.20)), v(1, 1, 1)); B.b.jaw.q.setFromEuler(new E3(talk, 0, 0)); B.flush(); if (Math.random() < .2) fx.p({ x: HEAD.x + rnd(-.3, .3), y: HEAD.y + 1.6, z: HEAD.z, vy: rnd(.5, 1), life: rnd(1.6, 3), s0: .15, s1: .6, c: [.30, .30, .36], k: .42, kind: 2 }, false); if (Math.random() < .05) fx.sparks(v(HEAD.x, HEAD.y + .6, HEAD.z + .8), 3, '#ffd27a', 3); };
  const F = 142.25, ladder = [66, F + .9, -20.4], herL = [{ at: [60.6, 145, -21.4], col: '#ffd9a0', r: 6, k: 1.2 }], doorL = { at: [60, 145.5, -10], col: '#cfe4ff', r: 12, k: 1.2 };
  const ending = {
    lines: LINES.ending, light: [lamp(-.8, 1.9, .5, .9)],
    start() { go().after(); K.G.quiet = true; stay(); act.at = { cab: o => o.copy(HEAD).setY(HEAD.y + 1.4) }; put(151.4, TOP, -88.6, PI - .43); hob.watch(HEAD); },
    shots: [
      { say: 0, pre: 1.4, post: .9, light: [{ at: [153.6, 40.4, -90.2], col: '#ffe0b4', r: 5, k: .8 }], each: () => lay(1), cam: { at: [151.75, 39.0, -86.1], look: [153.0, 39.05, -92.6], to: { at: [151.85, 38.95, -86.35] }, ease: 'lin', mm: 32, hand: .2, f: 3, focus: 'cab' } },
      { say: 1, pre: .9, post: .5, mood: 'wide', go() { lay(0); hob.watch(v(154, 66, -112)); }, light: [{ at: [150.4, 39.8, -86.0], col: '#ffe0b4', r: 4, k: 1 }], cam: { at: [150.2, 38.62, -86.6], look: ['dennis', .10, .22, 0], to: { at: [150.3, 38.6, -86.75] }, ease: 'lin', mm: 42, hand: .2, f: 3, focus: 'dennis' } },
      { t: 3.9, light: [], go: () => go().hatch(), cam: { at: [150.3, 38.5, -85.4], look: [152.2, 40.6, -92], to: { at: [150.1, 38.35, -84.9], look: [154, 60, -100] }, ease: 'io', mm: 21, hand: .6, f: 9 } },
      // ---- inside
      { t: 5.0, light: [], go: () => go().hall(), cam: { at: [40, 144.4, 5], look: [57, 146.6, -26], to: { at: [33, 149.5, 14], look: [54, 149.5, -26] }, ease: 'io', mm: 24, hand: .1, f: 12 } },
      { t: 2.7, go() { put(59.2, F, -22.4, 1.3); hob.watch(null); }, light: herL, mood: 'ok', cam: { at: [56.9, F + 1.2, -21.5], look: [62.5, F + .95, -22.1], to: { at: [57.1, F + 1.18, -21.5] }, ease: 'lin', mm: 38, hand: .2, f: 2, focus: 'hob', rack: [1.0, 1.7, ladder] }, do: [[.7, () => hob.watch(v(...ladder))]] },
      { say: 2, pre: .4, post: .6, light: herL, cam: { at: before(-.35, 1.7, -.08), look: ['hob', 0, -.08, 0], mm: 50, hand: .2, f: 3 }, do: [[.5, () => hob.gesture('point')]] },
      { say: 3, off: 1, pre: .3, cut: .36, go() { K.own.go.her(); H().yaw = 1.3; }, light: [...herL], cam: { at: before(-.35, 1.7, -.08), look: ['hob', 0, -.08, 0], mm: 50, hand: .2, f: 3 }, do: [[.4, () => hob.watch(v(62.6, F + 1.1, -23.6))], [.6, () => turn(1.95, .6)]] },
      { on: 1, post: .5, light: [{ at: [61.0, 144.4, -22.2], col: '#ffd9a0', r: 4.5, k: 1.3 }], cam: { at: ['ambrose', -1.35, -.05, 1.5], look: ['ambrose', .05, -.10, 0], to: { at: ['ambrose', -1.2, -.05, 1.35] }, ease: 'lin', mm: 42, hand: .2, f: 3 } },
      { say: 4, pre: 1.0, cut: .52, light: herL, mood: 'ok', go() { K.own.go.letters(); H().yaw = 1.95; }, each: () => hold(), cam: { at: () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw) * .52 - cos(h.yaw) * .34, p.y + .06, p.z + cos(h.yaw) * .52 + sin(h.yaw) * .34]; }, look: () => { const h = H(); return palm().add(v(sin(h.yaw) * .07, 0, cos(h.yaw) * .07)); }, mm: 33, hand: .4, f: 4 } },
      { on: 1, post: 1.1, mood: 'wide', light: [{ at: [60.9, 144, -22.0], col: '#ffd9a0', r: 4, k: 1.2 }], cam: { at: before(.4, 1.6, -.04), look: ['hob', 0, -.08, 0], to: { at: before(.38, 1.4, -.04) }, ease: 'lin', mm: 52, hand: .2, f: 3 }, do: [[.8, () => hob.watch(v(62.6, F + 1.1, -23.6))]], each: () => hold() },
      { say: 5, pre: .4, post: 1.2, light: [{ at: [61.0, 144.4, -22.2], col: '#ffd9a0', r: 4.5, k: 1.3 }], cam: { at: ['ambrose', -.95, -.08, 1.6], look: ['ambrose', 0, .06, 0], to: { at: ['ambrose', -.85, -.05, 1.4] }, ease: 'lin', mm: 50, hand: .2, f: 2.6 } },
      // somebody has been standing in the door
      { say: 6, off: 1, pre: .5, cut: .34, mood: 'ok', go() { K.own.go.stowe(); hob.reach(null); H().yaw = 1.95; }, light: herL, cam: { at: [58.2, 143.35, -20.0], look: [61, 143.15, -23.0], mm: 32, hand: .2, f: 5 }, do: [[.75, () => { hob.watch(v(61.8, F + .4, -14.6)); }], [1.0, () => turn(.32, .6)]] },
      { on: 1, post: .5, light: [doorL, { at: [61.2, 142.6, -17.0], col: '#ffe6c8', r: 4, k: .9 }], cam: { at: [59.7, 141.0, -18.2], look: ['stowe', 0, -.30, 0], to: { at: [59.9, 141.0, -17.9] }, ease: 'lin', mm: 34, hand: .2, f: 4 } },
      { say: 7, pre: .7, post: .9, light: [{ at: [61.0, 144.4, -21.4], col: '#ffd9a0', r: 4.5, k: 1.3 }], cam: { at: ['ambrose', -.80, -.06, 1.5], look: ['ambrose', 0, .06, 0], mm: 50, hand: .15, f: 2.8 } },
      { say: 8, pre: .5, post: .6, light: [doorL, { at: [61.2, 142.4, -17.0], col: '#ffe6c8', r: 4, k: 1 }], cam: { at: ['stowe', -.75, -.10, -2.0], look: ['stowe', 0, -.10, 0], to: { at: ['stowe', -.68, -.10, -1.8] }, ease: 'lin', mm: 50, hand: .2, f: 3 } },
      { t: 4.6, light: [], go() { K.own.go.door(); put(59.2, F, -22.4, 0); hob.watch(null); }, cam: { at: [59.8, 143.2, -29.4], look: [60.3, 145.4, -10], to: { at: [59.8, 143.0, -28.4], look: [60.3, 143.0, -10] }, ease: 'lin', mm: 24, hand: .2, f: 9 } },
      { say: 9, pre: 1.5, post: 2.4, go() { K.own.go.dark(); R.env({ ...K.place.dark }); hob.clock.set('time', 0); }, light: [{ at: ['dennis', .05, .1, -.7], col: '#ff9a3a', r: 5, k: t => .06 + 1.05 * sm(2.2, 4.4, t) }, { at: [60.4, 145.2, -18.6], col: '#6f8fc0', r: 9, k: .12 }, { at: [52, 147, -21], col: '#ffe9a8', r: 14, k: 0 }], cam: { at: [58.35, F + .95, -24.6], look: ['dennis', .10, .16, 0], to: { at: [57.6, F + 1.25, -26.6] }, ease: 'io', wait: 2.4, mm: 40, hand: .15, f: 3, focus: 'dennis' } },
    ],
    end() { lay(0); act.at = null; },
  };
  return { arrive, boss, ending };
};
