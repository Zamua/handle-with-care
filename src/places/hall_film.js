// The storage hall's scenes as films. What the words mean: src/film.js. The words themselves: hall_story.js
import { LINES } from './hall_story.js';
export default K => {
  const { act, snd, v, sm, stage } = K, { sin, cos, PI, max } = Math, H = () => K.G.hero, hob = K.hob, go = () => K.own.go, E = PI / 2;
  const put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, walk = (x, y, z, s, face) => { act.walk = { to: v(x, y, z), v: s, face }; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); }, turn = (yaw, sec = .6) => { act.turn = { from: H().yaw, to: yaw, t: 0, d: sec }; };
  const lamp = (a = .6, r = 1.8, y = .5, k = 1, col = '#ffe0b4') => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k });
  const before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; }, behind = (a, r, y = 0) => () => { const h = H(), p = K.who('dennis', v()); return [p.x - sin(h.yaw + a) * r, p.y + y, p.z - cos(h.yaw + a) * r]; };
  // ---- locked in, in the dark. Dennis's light comes up
  const glow = (k0, k1) => ({ at: ['dennis', -.5, .5, .2], col: '#ffcf8a', r: 9, k: t => .02 + 1.1 * sm(k0, k1, t) });
  const arrive = {
    lines: LINES.arrive,
    start() { put(-13.2, 24.02, 0, E + PI); hob.watch(null); go().lamp(0); },
    shots: [
      { t: 2.2, card: ['The Storage Hall', ''], light: [glow(9, 10)], cam: { at: [-11.03, 25.05, -.56], look: [-12.85, 24.87, 0], mm: 42, f: 3 } },
      { say: 0, pre: 1.3, cut: .40, light: [glow(.3, 1.2)], cam: { at: behind(.30, 1.9, .3), look: ['dennis', 0, .12, 0], to: { at: behind(.27, 1.6, .25) }, ease: 'lin', mm: 42, hand: .25, f: 2.8, focus: 'dennis' }, each: t => go().lamp(sm(.3, 1.2, t)), do: [[.35, () => hob.clock.set('happy', 1.5)], [.4, () => snd('tink', v(-14, 25, 0))]] },
      { on: 1, post: .6, light: [glow(-1, 0)], go() { turn(E + 5.2, 1.6); }, cam: { at: [-9.0, 28.9, -1.6], look: [-13.2, 25.0, .1], to: { at: [-8.7, 28.3, -1.4] }, ease: 'lin', mm: 27, hand: .2, f: 7, focus: 'hob' }, do: [[.8, () => hob.gesture('open')]] },
      { say: 1, pre: .4, post: .5, light: [lamp(-.8, 1.7, .4, .9), glow(-1, 0)], mood: 'ok', go() { H().yaw = E; act.turn = null; }, cam: { at: before(.42, 1.75, -.06), look: ['hob', 0, -.10, 0], to: { at: before(.39, 1.6, -.06) }, ease: 'lin', mm: 48, hand: .25, f: 3 }, do: [[1.1, () => hob.gesture('point')]] },
      { say: 2, pre: .3, post: .4, light: [glow(-1, 0)], go() { H().yaw = E + 2.7; }, cam: { at: behind(-.3, 1.75, .15), look: ['dennis', 0, .14, 0], to: { at: behind(-.27, 1.6, .15) }, ease: 'lin', mm: 48, hand: .25, f: 2.8, focus: 'dennis' }, do: [[.1, () => hob.clock.set('happy', 5)]] },
      { say: 3, pre: .3, post: .9, light: [{ at: [-1.6, 31.6, 0], col: '#a9c8ff', r: 6, k: 1.4 }, glow(-1, 0)], go() { H().yaw = E; hob.watch(v(-1, 31.5, 0)); }, cam: { at: [-15.1, 25.9, .75], look: [-8, 27.0, 0], to: { at: [-14.9, 26.0, .75], look: [-1.0, 31.2, 0] }, ease: 'io', mm: 26, hand: .2, f: 9 } },
    ],
    end() { hob.watch(null); },
  };
  // ---- he stands with his back to them, hands on his hips
  const up = { at: [534, 8.5, 5], col: '#cfe0ff', r: 9, k: 1.3 }, warm = [lamp(-.8, 1.9, .5, .8)];
  const boss = {
    lines: LINES.boss, light: warm,
    start() { go().boss(); put(523.5, 4.05, 0, E); hob.watch(v(543, 10, 0)); },
    shots: [
      { t: 3.4, light: [up], go: () => walk(527.6, 4, 0, 1.3, E), cam: { at: [518.6, 5.0, 2.6], look: [543, 9.6, 0], to: { at: [519.8, 4.9, 2.4], look: [543, 10.4, 0] }, ease: 'lin', mm: 24, hand: .15, f: 9 } },
      { say: 0, pre: 1.0, post: .5, light: [{ at: [537.5, 9.8, 3.2], col: '#ffe6c8', r: 9, k: 1.5 }], go() { put(527.6, 4.05, 0, E); stay(); snd('squeak', v(543, 10, 0), .7); }, cam: { at: [535.4, 6.0, 3.6], look: ['stacker', 0, -.9, 0], to: { at: [535.8, 6.3, 3.3], look: ['stacker', 0, -.4, 0] }, ease: 'io', mm: 30, hand: .25, f: 6 }, do: [[.15, () => go().turned()]] },
      { say: 1, pre: .35, post: .5, mood: 'ok', cam: { at: before(.38, 1.9, .35), look: ['hob', 0, -.10, 0], to: { at: before(.35, 1.75, .32) }, ease: 'lin', mm: 48, hand: .25, f: 3 }, do: [[.9, () => hob.gesture('point')]] },
      { say: 2, pre: .4, post: .5, light: [{ at: ['stacker', -3, .8, 2.4], col: '#ffe6c8', r: 7, k: 1.4 }], cam: { at: ['stacker', -4.6, -1.0, 2.1], look: ['stacker', 0, -.15, 0], to: { at: ['stacker', -4.2, -.9, 1.9] }, ease: 'lin', mm: 42, hand: .2, f: 4 } },
      { say: 3, pre: .4, post: .7, light: [{ at: [525.6, 6.0, 1.6], col: '#ffe0b4', r: 4, k: 1 }], go() { hob.watch(null); H().yaw = E + .5; }, cam: { at: behind(.3, 1.9, -.05), look: ['dennis', .1, .22, 0], mm: 40, hand: .25, f: 2.8, focus: 'dennis' }, do: [[.1, () => hob.clock.set('happy', 5)]] },
      { say: 4, pre: .5, post: .3, light: [{ at: ['stacker', -2.6, -1.4, 1.2], col: '#ffd0a0', r: 7, k: 1.5 }], go() { H().yaw = E; hob.watch(v(543, 11, 0)); }, cam: { at: ['stacker', -3.6, -2.3, .9], look: ['stacker', 0, 0, 0], to: { at: ['stacker', -2.9, -1.8, .7] }, ease: 'lin', mm: 34, hand: .35, f: 4 } },
      { t: 1.9, light: [up], go: () => go().roar(), mood: 'wide', cam: { at: [521.6, 5.2, -1.7], look: [543, 9.4, 0], mm: 24, hand: 1, f: 9 }, do: [[.15, () => hob.gesture('startle')]] },
    ],
    end() { hob.watch(null); },
  };
  // ---- the door rolls away and it is day outside
  const OUT = 552.9, day = (k = 1.2) => ({ at: () => { const h = H(); return [h.pos.x + 2.4, h.pos.y + 2.0, h.pos.z + 1.2]; }, col: '#e6f0ff', r: 6, k });
  const ending = {
    lines: LINES.ending, light: [day()],
    start() { go().after(); put(528, 4.05, 0, E); hob.watch(v(552, 14, 0)); hob.hold?.(null); },
    shots: [
      { t: 5.4, go: () => go().open(), cam: { at: [517.5, 6.0, 4.4], look: [552, 15.5, 2], to: { at: [520.5, 5.4, 3.4], look: [552, 14.0, 0] }, ease: 'io', mm: 22, hand: .2, f: 11 }, do: [[.3, () => hob.gesture('startle')]] },
      { say: 0, pre: .4, cut: .36, mood: 'ok', go() { H().yaw = E + .45; hob.clock.set('happy', 8); }, cam: { at: behind(.3, 1.8, 0), look: ['dennis', .05, .16, 0], to: { at: behind(.27, 1.65, 0) }, ease: 'lin', mm: 42, hand: .25, f: 3, focus: 'dennis' } },
      { on: 1, post: 1.6, light: [{ at: [459.5, 17.8, -16.4], col: '#fff0dc', r: 9, k: 2.4 }, { at: [454, 17.8, -16.8], col: '#fff0dc', r: 8, k: 2 }], go: () => go().folk(1), cam: { at: [463.4, 16.9, -15.2], look: [457.2, 16.4, -20], to: { at: [465.6, 18.4, -12.6], look: [457.6, 17.6, -20] }, ease: 'io', mm: 32, hand: .2, f: 9 } },
      { say: 1, pre: .5, cut: .40, go() { go().folk(0); H().yaw = E; go().train(3.6); hob.watch(v(OUT + 38, 5, 20)); snd('horn', v(OUT + 30, 6, 20)); }, cam: { at: before(.42, 1.7, -.04), look: ['hob', 0, -.08, 0], mm: 48, hand: .2, f: 3 }, do: [[.7, () => hob.gesture('point')]] },
      { on: 1, post: .9, cam: { at: [545, 8.2, 7], look: [OUT + 39, 5.4, 12], to: { at: [547.5, 7.8, 5], look: [OUT + 39, 5.4, 2] }, ease: 'lin', mm: 26, hand: .2, f: 11 } },
      { say: 2, pre: .3, post: .9, light: [], go: () => go().train(8.6), cam: { at: () => [OUT + 27.5, 6.6, K.who('baker', v()).z - 2.6], look: ['baker', .4, -.35, 0], mm: 34, hand: .5, f: 5 } },
      { say: 3, pre: .4, post: .5, mood: 'ok', go() { put(509.6, 4.35, 3.2, E - .25); hob.watch(v(506.4, 5.4, 2.6)); }, light: [{ at: [513, 7, 4], col: '#e6f0ff', r: 7, k: 1.3 }], cam: { at: [513.2, 5.5, 5.4], look: [508.9, 5.15, 2.9], to: { at: [512.7, 5.5, 5.2] }, ease: 'lin', mm: 34, hand: .25, f: 4, focus: 'hob' }, do: [[1.0, () => hob.gesture('both')], [1.2, () => snd('door', v(506, 5, 2))]] },
      { t: 3.0, light: [{ at: [512, 8, 3], col: '#e6f0ff', r: 9, k: 1.2 }], go() { go().drive(); }, cam: { at: [523, 5.0, 5.4], look: ['van', 0, .7, 0], mm: 28, hand: .5, f: 9, lag: 12 } },
      { say: 4, off: 1, pre: .2, post: 1.6, light: [], go: () => go().train(13.5), cam: { at: [568, 5.4, 10.5], look: ['van', 0, .8, 0], to: { at: [566, 6.2, 9] }, ease: 'lin', mm: 28, hand: .4, f: 9, lag: 10 } },
    ],
    end() { hob.watch(null); },
  };
  return { arrive, boss, ending };
};
