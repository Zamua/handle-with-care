// Tall Acre's scenes as films. What the words mean: src/film.js. The words themselves: wood_story.js
import * as THREE from 'three'; import { duo } from '../film.js'; import { Ride } from '../gfx/ride.js'; import { LINES } from './wood_story.js'; import { climb, CLIMBED } from '../gfx/foreman.js';
export default K => {
  const { act, snd, v, rnd, sm, R, ui } = K, { sin, cos, PI, min, max } = Math, H = () => K.G.hero, hob = K.hob, fx = K.fx, go = () => K.own.go, stage = K.stage, Q4 = THREE.Quaternion, E3 = THREE.Euler;
  const put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, walk = (x, y, z, s, face) => { act.walk = { to: v(x, y, z), v: s, face }; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); }, turn = (yaw, sec = .6) => { act.turn = { from: H().yaw, to: yaw, t: 0, d: sec }; };
  const back = (r, up = 0) => { const h = H(); return v(h.pos.x - sin(h.yaw) * r, h.pos.y + up, h.pos.z - cos(h.yaw) * r); };
  // light that stands so far before a face (a: to his left or right of the way he looks)
  const lamp = (a = .6, r = 1.8, y = .5, k = 1, col = '#ffe0b4') => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k }), before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; };
  // ---- a van arrives
  const vanAt = () => { const e = stage.van.root.elements; return v(e[12], e[13] + .8, e[14]); }, she = [-.6, 2.6, 67.2], toHer = PI + .62, toVan = .80;
  const ride = new Ride({ R, stage, hob, act, fx });
  const arrive = {
    lines: LINES.arrive, light: [lamp()],
    start() { go().sky(); },
    shots: [
      { t: 4.6, card: ['Tall Acre', 'Muchelm'], light: [], cam: { at: [21, 21, 66], look: [6, 21, -10], to: { at: [15.5, 9.5, 61], look: [8, 11.5, 0] }, ease: 'io', mm: 24, hand: .1, f: 14 } },
      { t: 3.3, light: [], go: () => go().crash(), each(t) { ride.strap(t < 1.3 ? .5 + .9 * (sin(t * 21) > -.3) : t < 2.2 ? .25 * max(0, sin(t * 17)) : 0); }, cam: { at: [-2.6, 3.0, 67.4], look: () => vanAt(), mm: 27, to: { at: [-1.8, 3.0, 68.2] }, ease: 'out', hand: .9, f: 7, lag: 14 } },
      // the dust settles. The one who gave the directions
      { say: 0, pre: 1.3, post: .5, ...duo(H, .5, 2.0), go() { ride.off(); go().out(); put(3.0, 2.7, 72.0, toVan); hob.watch(null); hob.gesture('hips'); }, do: [[.2, () => hob.clock.set('panic', 1.0)]] },
      { say: 1, pre: 1.2, post: .5, mood: 'tired', cam: { at: before(-.55, 1.85, -.10), look: ['hob', 0, -.10, 0], to: { at: before(-.52, 1.7, -.10) }, ease: 'lin', mm: 50, hand: .25, f: 3 }, light: [lamp(-1.1)], do: [[.35, () => { snd('metal', v(6.8, 3, 75)); hob.gesture('startle'); }], [.6, () => snd('tink', v(6.8, 3, 75))], [.78, () => snd('tink', v(6.8, 3, 75))]] },
      // a voice behind him
      { say: 2, off: 1, pre: .3, cut: .42, go() { go().post(); H().yaw = toVan; hob.watch(null); }, mood: 'ok', cam: { at: before(-.52, 1.7, -.10), look: ['hob', 0, -.10, 0], mm: 50, hand: .25, f: 3 }, light: [lamp(-1.1)], do: [[.55, () => { hob.watch(v(...she).setY(3.6)); }], [.8, () => turn(toHer, .7)]] },
      { on: 1, post: .5, go() { put(2.3, 2.7, 71.2, toHer); }, light: [{ at: [1.4, 4.4, 68.0], col: '#ffe0b4', r: 5, k: 1 }], cam: { at: [-1.0, 3.35, 69.5], look: ['ambrose', -.1, -.12, 0], to: { at: [-.95, 3.35, 69.3] }, ease: 'lin', mm: 38, hand: .2, f: 3.2 } },
      { say: 3, pre: .35, post: .5, mood: 'ok', go() { hob.watch(null); }, cam: { at: [.95, 3.6, 68.5], look: [2.15, 3.45, 71.1], to: { at: [1.0, 3.6, 68.62] }, ease: 'lin', mm: 40, hand: .25, f: 2.6, focus: 'hob' }, light: [lamp(.7)], do: [[1.5, () => hob.gesture('both')]] },
      { say: 4, pre: .7, post: .5, light: [{ at: [1.1, 4.3, 68.2], col: '#ffe0b4', r: 4, k: 1.1 }], cam: { at: ['ambrose', 1.0, -.10, 1.55], look: ['ambrose', 0, .02, 0], to: { at: ['ambrose', .92, -.10, 1.38] }, ease: 'lin', mm: 48, hand: .2, f: 3 } },
      { t: 1.3, light: [lamp(-.8)], cam: { at: before(.45, 1.65, -.08), look: ['hob', 0, -.08, 0], mm: 52, hand: .2, f: 3 }, do: [[.25, () => hob.look1('flat', 1.2)]] },
      { say: 5, pre: .3, cut: .60, light: [{ at: [1.1, 4.3, 68.2], col: '#ffe0b4', r: 5, k: 1 }], cam: { at: [2.9, 3.05, 66.4], look: [.6, 3.35, 69.3], to: { at: [2.6, 3.05, 66.0] }, ease: 'lin', mm: 30, hand: .2, f: 5 } },
      { on: 1, post: 1.1, light: [], go() { hob.watch(v(30, 14, 20)); }, cam: { at: [3.4, 3.3, 74.2], look: [.9, 3.9, 66], to: { at: [3.2, 4.5, 77.0], look: [4.5, 4.9, 50] }, ease: 'io', mm: 26, hand: .15, f: 9 } },
    ],
    end() { ride.off(); hob.watch(null); },
  };
  // ---- at the top of the tree
  const TOP = 38.05, HY = PI - .25, light1 = [lamp(-.8, 1.9, .5, .9)];
  // the floor is empty when he gets there. Somebody knocks from below, and comes up over the edge. Whoever has seen it once only sees the end of it when he tries again
  const EDGE = [154 + .988 * 17.35, 38, -100 - .156 * 17.35], IN = -1.414, HB = v(151, TOP, -88.2), toEdge = Math.atan2(EDGE[0] - HB.x, EDGE[2] - HB.z), B = () => act.boss, below = (t = 0) => { const f = B(); f.yaw = IN; f.climb = { t, x: EDGE[0], y: EDGE[1], z: EDGE[2] }; climb(f, t); };
  const home = () => { const f = B(); if (!f) return; f.climb = f.show = null; f.pos.set(154, 38, -100); f.yaw = .2; }, knock = k => { const p = v(EDGE[0], 30, EDGE[2]); snd('boom', p, .5 * k); snd('slam', p, .8 * k); K.shake(.55 * k); for (let i = 0; i < 9 * k; i++) { const w = rnd(0, 6.28), r = rnd(5, 16.5); fx.puff(v(154 + sin(w) * r, 38.1, -100 + cos(w) * r), 2, '#d9bf95', .5, 1.6, .7, 1.2); } };
  // from the edge to the middle, on all fours
  const comes = (t, T) => { const f = B(), k = sm(0, T, t), x0 = EDGE[0] + sin(IN) * 2.7, z0 = EDGE[2] + cos(IN) * 2.7; f.climb = null; f.pos.set(x0 + (154 - x0) * k, 38, z0 + (-100 - z0) * k); f.yaw = IN + (.2 - IN) * sm(T * .25, T, t); };
  const again = { lines: [], light: light1, shots: [], start() { go().boss(); below(CLIMBED); put(151, TOP, -88.2, HY); hob.watch(v(154, 44, -100)); }, end() { home(); hob.watch(null); } };
  const show = n => { const f = B(); if (f) f.show = n ? { n, t: 0 } : null; };
  let seen = null; const boss = {
    lines: LINES.boss, light: light1,
    start() { go().boss(); below(); K.music('night'); put(151.6, TOP, -101.2, -.05); },
    shots: [
      { t: 3.5, light: [], go() { walk(151, 38, -88.2, 4.7, -.05); }, cam: { at: [149.1, 38.9, -98.6], look: () => { const p = H().pos; return [p.x, p.y + .95, p.z]; }, to: { at: [148.6, 38.8, -84.4] }, ease: 'lin', mm: 28, hand: .3, f: 7, focus: 'hob' }, do: [[2.7, () => { stay(); knock(.8); }]] },
      { t: 2.6, mood: 'ok', go() { const p = H().pos; put(p.x, TOP, p.z, -.05); stay(); }, light: [lamp(.6)], cam: { at: before(.45, 1.75, -.06), look: ['hob', 0, -.08, 0], to: { at: before(.42, 1.6, -.06) }, ease: 'lin', mm: 46, hand: .3, f: 3 }, do: [[.25, () => hob.watch(v(152, 38, -84))], [1.0, () => { hob.mood = 'wide'; knock(1.2); hob.gesture('startle'); hob.clock.set('panic', 1.2); }], [1.5, () => hob.watch(v(EDGE[0], 40, EDGE[2]))], [1.75, () => turn(toEdge, .6)]] },
      { t: 4.75, light: [], go() { put(151, TOP, -88.2, toEdge); K.music('boss'); hob.watch(v(EDGE[0], 42, EDGE[2])); }, each: t => { below(min(t + .05, CLIMBED)); }, cam: { at: [160.6, 38.9, -96.4], look: [169.6, 39.9, -103.0], to: { at: [158.6, 38.6, -95.2], look: [168.4, 43.4, -102.0] }, ease: 'io', wait: 1.6, mm: 24, hand: .5, f: 9, focus: [168, 41, -101] } },
      { t: 3.6, light: [], each: t => comes(t, 3.5), cam: { at: [147.6, 38.5, -91.8], look: [164, 42.0, -101.5], to: { at: [147.9, 38.5, -91.2], look: [153.6, 42.6, -99.6] }, ease: 'io', mm: 24, hand: .6, f: 8, focus: 'boss' }, do: [[1.2, () => turn(HY, 1.6)]] },
      { say: 0, pre: .95, post: .35, light: [], go() { home(); B().yaw = -.32; show('point'); put(151, TOP, -88.2, HY); stay(); hob.watch(v(154, 44, -100)); snd('squeak', v(154, 42, -100), .6); }, do: [[.33, () => { snd('boom', v(150.5, 38, -97), .6); snd('slam', v(150.5, 38, -97), .7); K.shake(.6); }], [.42, () => hob.gesture('startle')]], cam: { at: [149.0, 38.7, -85.4], look: [152.2, 40.2, -92], to: { at: [148.9, 38.65, -85.1], look: [153.6, 42.8, -100] }, d: 1.1, mm: 24, hand: .35, f: 6, focus: 'boss' } },
      { say: 1, pre: .4, post: .45, ...duo(H, .5, 1.95), do: [[.3, () => hob.look1('flat', 2.5)]] },
      { say: 2, pre: .62, post: .6, light: [], go() { B().yaw = -.1; show('proud'); }, cam: { at: [148.6, 38.7, -87.6], look: () => { const p = K.who('boss', v()); return [153.8, p.y * .55 + 41 * .45, -100]; }, to: { at: [149.0, 38.6, -88.6] }, ease: 'lin', mm: 27, hand: .35, f: 7, focus: 'boss' } },
      { say: 3, pre: .35, post: .5, mood: 'ok', go() { show(); }, cam: { at: before(.35, 2.0, .35), look: ['hob', 0, -.12, 0], to: { at: before(.33, 1.8, .32) }, ease: 'lin', mm: 48, hand: .25, f: 3 }, do: [[.6, () => hob.gesture('open')]] },
      // he comes up to them and puts his face in front of theirs
      { say: 4, pre: 1.75, post: .7, go() { home(); }, each: t => { const f = B(), k = sm(0, 1.15, t); f.pos.set(154 - 1.5 * k, 38, -100 + 5.5 * k); f.yaw = .2 - .36 * k; if (t > .95 && !f.show) show('lean'); }, do: [[.5, () => K.shake(.4)], [1.0, () => K.shake(.4)], [1.7, () => { hob.look1('flat', 3); }]], light: [], cam: { at: [145.8, 39.2, -88.6], look: [151.6, 40.6, -92.2], to: { at: [146.4, 38.9, -87.6], look: [151.2, 39.9, -90.4] }, ease: 'io', d: 1.8, mm: 25, hand: .4, f: 7, focus: 'hob' } },
      { say: 5, pre: .3, post: .35, ...duo(H, .5, 1.6, { hand: .15 }), go() { home(); hob.watch(v(153.4, 43.5, -97)); }, do: [[.05, () => hob.clock.set('huh', .5)]] },
      { say: 6, pre: .75, post: .6, mood: 'smug', cam: { at: before(-.62, 3.0, -.42), look: ['hob', 0, -.20, 0], to: { at: before(-.55, 2.7, -.40) }, ease: 'lin', mm: 48, hand: .25, f: 4 }, do: [[.15, () => { snd('metal', H().pos, .7); hob.play('spin', 1.4); }]] },
      { t: 3.2, light: [], card: ['The Night Foreman', 'He steals trees'], go() { home(); go().roar(); }, cam: { at: [148.4, 38.65, -85.0], look: [153.6, 42.4, -100], wait: 1.9, mm: 22, to: {}, hand: .8, f: 6, focus: 'boss', play: 1 } },
    ],
    end() { seen = K.G; home(); hob.watch(null); },
  }; again.shots = [boss.shots[3], { ...boss.shots.at(-1), go() { boss.shots.at(-1).go(); } }];
  // ---- and the end of it
  const HEAD = v(153.6, 38, -93.4), qa = new Q4();
  const lay = on => K.beaten(!!on);
  const F = 142.25, herL = [{ at: [60.6, 145, -21.4], col: '#ffd9a0', r: 6, k: 1.2 }], doorL = { at: [60, 145.5, -10], col: '#cfe4ff', r: 12, k: 1.2 };
  const ending = {
    lines: LINES.ending, light: [lamp(-.8, 1.9, .5, .9)],
    start() { go().after(); K.G.quiet = true; stay(); act.at = { cab: o => o.copy(HEAD).setY(HEAD.y + 1.4) }; put(151.4, TOP, -88.6, PI - .43); hob.watch(HEAD); },
    shots: [
      { say: 0, pre: 1.4, post: .9, light: [{ at: [153.6, 40.4, -90.2], col: '#ffe0b4', r: 5, k: .8 }], each: () => lay(1), cam: { at: [151.75, 39.0, -86.1], look: [153.0, 39.05, -92.6], to: { at: [151.85, 38.95, -86.35] }, ease: 'lin', mm: 32, hand: .2, f: 3, focus: 'cab' } },
      { t: 2.1, light: [], go() { lay(0); hob.watch(v(154, 66, -112)); go().hatch(); }, cam: { at: [150.3, 38.5, -85.4], look: [152.2, 40.6, -92], to: { at: [150.1, 38.35, -84.9], look: [154, 60, -100] }, ease: 'io', mm: 21, hand: .6, f: 9 } },
      { say: 1, pre: .35, post: .45, ...duo(H, .5, 1.8, { col: '#bfeeff', k: 1.3, hand: .5 }), do: [[.05, () => hob.clock.set('panic', 1.2)]] },
      // from outside: the whole tree goes into the ship
      { t: 5.3, light: [{ at: () => [100, (K.swallow ?? 70) - 60, -200], col: '#ffe0b0', r: 170, k: 9 }, { at: () => [140, (K.swallow ?? 70) - 100, -140], col: '#ffd9a8', r: 130, k: 5 }], go() { go().swallow(); hob.watch(null); }, cam: { at: () => [112, (K.swallow ?? 70) - 92, -268], look: () => [154, (K.swallow ?? 70) - 26, -100], mm: 24, hand: .3, f: 16 } },
      // ---- inside: it comes down with a thud, and there are houses up to the roof
      { t: 1.9, mood: 'wide', go() { go().hall(); go().landed(); put(59.2, F, -22.4, .5); hob.gesture('startle'); }, light: [...herL], cam: { at: before(.35, 2.1, .10), look: ['hob', 0, -.16, 0], mm: 34, hand: 1, f: 4 }, do: [[.6, () => hob.watch(v(50, F + 8, -8))], [1.2, () => hob.watch(v(72, F + 9, -8))]] },
      // up along the whole tree, from its foot to the frog on top of it, and on to the houses
      { t: 7.2, light: [{ at: [60.5, 137, -13], col: '#ffe6bc', r: 20, k: 3 }, { at: [42, 150, -14], col: '#ffe2b0', r: 16, k: 1.6 }, { at: [57, 149, -14], col: '#fff0d8', r: 16, k: 1.8 }], go: () => hob.watch(v(40, 160, -20)), cam: { at: [65.5, 131.6, -3.5], look: [60, 134.6, -24], to: { at: [58, 142.6, 14], look: [57.5, 146.5, -26] }, ease: 'io', wait: .7, mm: 21, hand: .1, f: 14 } },
      { say: 2, pre: .9, cut: .05, mood: 'ok', go() { put(59.2, F, -22.4, -.35); hob.watch(v(30, 144, -14)); }, light: [...herL], cam: { at: before(-.30, 1.7, -.08), look: ['hob', 0, -.08, 0], to: { at: before(-.28, 1.55, -.08) }, ease: 'lin', mm: 50, hand: .2, f: 3 } },
      { on: 2, post: 1.5, light: [{ at: [27, 146, -16], col: '#ffd9a0', r: 9, k: 2.4 }], cam: { at: [38, 142.6, -4], look: [25, 144.4, -26], to: { at: [35.5, 142.6, -7] }, ease: 'lin', mm: 30, hand: .2, f: 9 } },
      // heavy shoes on the stone floor, before anybody is seen. Then he comes round the trunk himself
      { t: 1.15, mood: 'ok', go() { K.own.go.stowe(); act.st.p.set(50.4, 140.05, -12.4); put(59.2, F, -22.4, -.35); hob.watch(v(30, 144, -14)); }, each: t => { act.st.p.x = 50.4 + 1.6 * t; }, light: [...herL], do: [[.35, () => { hob.watch(v(56, F, -14)); }]], cam: { at: before(-.05, 1.6, -.10), look: ['hob', 0, -.10, 0], to: { at: before(-.04, 1.45, -.10) }, ease: 'lin', mm: 48, hand: .3, f: 3 } },
      { say: 3, off: 1, pre: 3.4, cut: .5, go() { put(59.2, F, -22.4, .32); }, each: t => { const q = 1 - max(0, 1 - t / 3.3) ** 1.5; act.st.p.set(57.15 + 4.65 * q, 140.05, -13.05 - 1.55 * q); act.st.yaw = PI + .1 - 1.3 * (1 - sm(2.1, 3.4, t)); }, light: [doorL, { at: [61.0, 142.8, -17.2], col: '#ffe6c8', r: 7, k: 1 }], do: [[3.2, () => snd('squeak', v(61.8, 140, -14.6), .5)], [.5, () => { hob.watch(v(62, F + .4, -14)); turn(.32, .6); }]], cam: { at: [63.9, 140.75, -17.6], look: ['stowe', 0, -.28, 0], to: { at: [63.5, 141.05, -17.2], look: ['stowe', 0, -.14, 0] }, ease: 'io', mm: 30, hand: .35, f: 7, focus: 'stowe' } },
      { on: 3, post: .4, light: [doorL, { at: [61.2, 142.6, -17.0], col: '#ffe6c8', r: 4, k: .9 }], cam: { at: ['stowe', -.55, -.12, -2.4], look: ['stowe', 0, -.16, 0], to: { at: ['stowe', -.5, -.12, -2.1] }, ease: 'lin', mm: 40, hand: .2, f: 4 } },
      { say: 4, pre: .45, post: .8, mood: 'ok', light: [...herL], cam: { at: before(-.38, 1.75, -.10), look: ['hob', 0, -.10, 0], to: { at: before(-.35, 1.6, -.10) }, ease: 'lin', mm: 46, hand: .2, f: 3 }, do: [[.1, () => hob.gesture('hips')], [.3, () => hob.clock.set('happy', 2)]] },
      { say: 5, pre: .4, post: .5, light: [doorL, { at: [61.2, 142.4, -17.0], col: '#ffe6c8', r: 4, k: 1 }], cam: { at: ['stowe', -.75, -.10, -2.0], look: ['stowe', 0, -.10, 0], to: { at: ['stowe', -.68, -.10, -1.8] }, ease: 'lin', mm: 48, hand: .2, f: 3 } },
      { t: 4.4, light: [], go() { K.own.go.door(); put(59.2, F, -22.4, 0); hob.watch(null); }, cam: { at: [59.8, 143.3, -27.6], look: [60.3, 145.4, -10], to: { at: [59.8, 143.1, -26.6], look: [60.3, 143.0, -10] }, ease: 'lin', mm: 24, hand: .2, f: 9 } },
      // in the dark: Dennis asks, and Hob holds up his wrench
      { say: 6, pre: 1.3, post: .3, go() { K.own.go.dark(); R.env({ ...K.place.dark }); hob.clock.set('time', 0); hob.torch.set(0); }, light: [{ at: ['dennis', .05, .1, -.7], col: '#6f8fc0', r: 3, k: .14 }, { at: [60.4, 145.2, -18.6], col: '#6f8fc0', r: 9, k: .12 }, { at: [52, 147, -21], col: '#ffe9a8', r: 14, k: 0 }], cam: { at: [58.35, F + .95, -24.6], look: ['dennis', .10, .16, 0], to: { at: [58.2, F + 1.0, -24.9] }, ease: 'lin', mm: 40, hand: .15, f: 3, focus: 'dennis' } },
      { t: 4.4, light: [lamp(-.6, 1.8, .2, .1), { at: [60.4, 145.2, -18.6], col: '#6f8fc0', r: 9, k: .12 }, { at: [52, 147, -21], col: '#ffe9a8', r: 14, k: 0 }], each: t => hob.torch.set(t > .3 ? 1 : 0, sm(1.0, 1.7, t)), do: [[1.0, () => snd('tink', v(59, F + 1.8, -22.4))], [1.5, () => { hob.clock.set('happy', 9); }]], cam: { at: before(.55, 2.1, .1), look: ['hob', 0, .22, 0], to: { at: before(.42, 3.4, .35), look: ['hob', 0, .16, 0] }, ease: 'io', wait: 1.6, mm: 36, hand: .15, f: 4, focus: 'hob' } },
    ],
    end() { lay(0); act.at = null; hob.torch.set(0); },
  };
  return { arrive, get boss() { return seen === K.G ? again : boss; }, ending };
};
