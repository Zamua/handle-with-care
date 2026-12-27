// The scenes on Whistle Mountain, shot like a film. The engine and every field: src/film.js. The words: snow_story.js
import { LINES } from './snow_story.js';
export default K => {
  const { act, snd, v, sm } = K, { sin, cos, PI } = Math, H = () => K.G.hero, hob = K.hob, go = () => K.own.go, S = () => K.own.S, stage = K.stage;
  const put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, walk = (x, y, z, s, face) => { act.walk = { to: v(x, y, z), v: s, face }; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); }, turn = (yaw, sec = .6) => { act.turn = { from: H().yaw, to: yaw, t: 0, d: sec }; };
  // a warm light before a face, a camera so far before it (a: to his left or right of the way he looks), one behind his shoulder where Dennis is
  const lamp = (a = .6, r = 1.8, y = .5, k = .8, col = '#ffe4c0') => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k }), before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; };
  const denCam = (a, r, y = .2) => () => { const h = H(), p = K.who('dennis', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; }, denL = { at: denCam(PI + .5, 1.5, .9), col: '#ffe4c0', r: 4, k: .8 };
  // ---- out of the great door and into the snow
  const G0 = 106.05, toVan = 1.95, toTrain = -2.72, vanAt = () => { const e = stage.van.root.elements; return v(e[12], e[13] + .9, e[14]); };
  const arrive = {
    lines: LINES.arrive, light: [lamp()],
    start() { go().sky(); },
    shots: [
      { t: 5.2, card: ['Whistle Mountain', 'All trains go round and round'], light: [], cam: { at: [-46, 150, 158], look: [-4, 122, 30], to: { at: [-26, 137, 140], look: [2, 122, 40] }, ease: 'io', mm: 26, hand: .1, f: 14 }, do: [[1.2, () => go().horn()]] },
      { t: 3.9, light: [], go: () => go().crash(), cam: { at: [21.5, 108.6, 98.5], look: () => vanAt(), mm: 26, to: { at: [22.0, 109.4, 101.5] }, ease: 'out', hand: .9, f: 7, lag: 12 } },
      { say: 0, pre: 1.2, post: .5, go() { go().out(); put(25.6, G0, 99.6, toVan); hob.watch(vanAt()); hob.gesture('hips'); }, cam: { at: denCam(PI + .62, 1.75, .28), look: ['dennis', 0, .02, 0], to: { at: denCam(PI + .55, 1.55, .25) }, ease: 'lin', mm: 42, hand: .25, f: 2.8, focus: 'dennis' }, light: [denL], do: [[.2, () => hob.clock.set('panic', 1.0)]] },
      { say: 1, pre: .8, post: .6, mood: 'tired', cam: { at: before(-.62, 1.95, -.05), look: ['hob', 0, -.12, 0], to: { at: before(-.55, 1.75, -.05) }, ease: 'lin', mm: 46, hand: .25, f: 3 }, light: [lamp(-1.1)], do: [[.3, () => { snd('metal', vanAt()); hob.gesture('startle'); }], [1.2, () => hob.gesture('open')]] },
      { say: 2, off: 1, pre: .5, cut: .32, go() { hob.watch(null); go().ring(-.62); go().horn(); }, mood: 'ok', cam: { at: before(-.5, 1.8, -.05), look: ['hob', 0, -.10, 0], mm: 46, hand: .25, f: 3 }, light: [lamp(-1.1)], do: [[.3, () => hob.watch(v(0, 131, 62))], [.45, () => turn(toTrain, .6)]] },
      { on: 1, post: 1.3, light: [], go() { put(25.6, G0, 99.6, toTrain); hob.watch(v(0, 131, 62)); }, cam: { at: [28.4, 106.9, 104.2], look: [9, 122, 70], to: { at: [27.9, 107.1, 103.4], look: [7, 124.5, 68] }, ease: 'io', mm: 24, hand: .2, f: 11 } },
      { say: 3, pre: .4, post: .9, mood: 'ok', cam: { at: before(.45, 1.85, -.12), look: ['hob', 0, -.10, 0], to: { at: before(.40, 1.6, -.10) }, ease: 'lin', mm: 48, hand: .2, f: 3 }, light: [lamp(.9)], do: [[1.0, () => hob.gesture('point')]] },
    ],
    end() { hob.watch(null); },
  };
  // ---- the engine at the end of the line
  const Y = 150.05, light1 = [lamp(-.8, 1.9, .5, .8)];
  const boss = {
    lines: LINES.boss, light: light1,
    start() { go().boss(); put(0, Y, 21.5, PI); },
    shots: [
      { t: 3.0, light: [], go: () => walk(0, Y, 17.6, 1.35, PI), cam: { at: [2.7, 151.6, 26.0], look: [-.4, 152.3, 0], to: { at: [2.4, 151.3, 24.6] }, ease: 'lin', mm: 24, hand: .15, f: 8, focus: 'hob' } },
      { say: 0, pre: .7, post: .5, light: [], go() { put(0, Y, 17.6, PI); stay(); snd('trainhorn', v(0, 153, -8)); }, cam: { at: ['boss', 3.8, .2, 9.4], look: ['boss', 0, 1.1, 0], to: { at: ['boss', 3.0, .1, 7.8] }, ease: 'lin', mm: 30, hand: .35, f: 6 } },
      { say: 1, pre: .3, post: .6, mood: 'ok', cam: { at: before(.38, 2.0, .10), look: ['hob', 0, -.12, 0], to: { at: before(.34, 1.8, .08) }, ease: 'lin', mm: 46, hand: .25, f: 3 }, do: [[.7, () => hob.gesture('open')]] },
      { say: 2, pre: .8, post: .7, light: [], cam: { at: ['boss', -3.0, 1.0, 8.2], look: ['boss', 0, 1.5, 0], to: { at: ['boss', -2.6, 1.1, 7.4] }, ease: 'lin', mm: 40, hand: .3, f: 5 } },
      { say: 3, pre: .9, post: .8, cam: { at: denCam(PI - .75, 1.8, .25), look: ['dennis', 0, .05, 0], mm: 44, hand: .2, f: 2.6, focus: 'dennis' }, light: [{ ...denL, at: denCam(PI - .3, 1.5, .8) }], do: [[1.0, () => hob.clock.set('happy', 6)]] },
      { say: 4, pre: .9, post: .6, light: [], cam: { at: ['boss', 1.1, 1.6, 7.2], look: ['boss', 0, 1.6, 0], to: { at: ['boss', .8, 1.7, 6.0] }, ease: 'lin', mm: 40, hand: .3, f: 5 } },
      { t: 3.2, light: [], card: ['The Big Plough', 'Does not stop here'], go() { go().roar(); }, cam: { at: [2.6, 151.3, 21.6], look: [0, 152.6, -4], wait: 1.9, mm: 21, to: {}, hand: .8, f: 6, focus: 'boss', play: 1 } },
    ],
  };
  // ---- and after it
  const W = [-15.2, Y, 32.4], bal = [-17, 39];
  const ride = () => { const s = S(), h = H(); h.pos.set(bal[0] + (s.bal || 0) * .12, s.balY + .04, bal[1]); h.vel.set(0, 0, 0); };
  const ending = {
    lines: LINES.ending, light: light1,
    start() { go().after(); stay(); put(1.7, Y, 14.6, PI + .12); go().master([-2.3, Y, 13.2], PI - .1); hob.watch(v(0, 152.6, 7)); K.music?.('calm'); },
    shots: [
      { say: 0, pre: 1.6, post: .8, light: [], cam: { at: [3.6, 151.0, 17.4], look: [-.1, 152.2, 7], to: { at: [3.1, 151.1, 16.4] }, ease: 'lin', mm: 28, hand: .2, f: 6, focus: 'plough' }, do: [[.1, () => snd('steam', v(0, 152, 5))]] },
      { say: 1, pre: .4, cut: .52, light: [{ at: [-1.2, 152.4, 15.4], col: '#ffe4c0', r: 5, k: .8 }], go() { go().master([-2.3, Y, 13.2], .9); }, cam: { at: ['master', 1.3, .10, 2.1], look: ['master', 0, -.06, 0], to: { at: ['master', 1.15, .08, 1.9] }, ease: 'lin', mm: 42, hand: .2, f: 3 } },
      { on: 1, post: 1.6, light: [], go() { go().master([-2.3, Y, 13.2], PI - .1); go().bed(); }, cam: { at: [-5.2, 152.0, 15.8], look: [0, 152.3, 6.6], to: { at: [-4.6, 152.2, 14.9], look: [0, 152.5, 6] }, ease: 'io', mm: 26, hand: .15, f: 7, focus: 'plough' } },
      { say: 2, pre: 1.0, post: .6, light: [{ at: [6.6, 152.6, 15.6], col: '#ffe4c0', r: 5, k: .12 }], go() { go().bun([5.2, Y, 13.4], -.9); H().yaw = 1.65; hob.watch(null); }, cam: { at: [2.5, 151.35, 15.6], look: ['baker', 0, -.14, 0], to: { at: [2.8, 151.35, 15.2] }, ease: 'lin', mm: 38, hand: .2, f: 3.2, focus: 'baker' } },
      { t: 4.4, light: [], cam: { at: [8.6, 154.6, 19.6], look: [0, 154.2, -24], to: { at: [3, 156.5, 19], look: [-6, 154.6, -29] }, ease: 'io', mm: 26, hand: .1, f: 12 } },
      { say: 3, pre: .4, post: .5, go() { go().ambrose([-3.0, Y, 17.2], 1.75); put(1.4, Y, 16.6, -1.45); }, light: [{ at: [-1.4, 152.6, 18.6], col: '#ffe4c0', r: 5, k: .8 }], cam: { at: ['ambrose', 2.0, -.05, 1.5], look: ['ambrose', 0, -.06, 0], to: { at: ['ambrose', 1.8, -.05, 1.35] }, ease: 'lin', mm: 40, hand: .2, f: 3 } },
      { say: 4, pre: .4, post: .6, mood: 'ok', cam: { at: before(-.45, 1.9, -.05), look: ['hob', 0, -.10, 0], to: { at: before(-.40, 1.7, -.05) }, ease: 'lin', mm: 46, hand: .2, f: 3 }, light: [lamp(-.9)], do: [[2.0, () => hob.gesture('open')]] },
      // the wagon with the poster
      { say: 5, pre: .9, cut: .40, go() { put(W[0] + 1.5, W[1], W[2], PI + .15); hob.watch(v(-15.5, 153, 27.4)); }, light: [], cam: { at: [-12.0, 151.4, 36.2], look: [-15.0, 152.4, 28], to: { at: [-12.6, 151.6, 35.2] }, ease: 'lin', mm: 28, hand: .2, f: 7, focus: 'hob' } },
      { on: 1, post: 1.0, light: [], cam: { at: [-15.2, 152.8, 34.6], look: [-15.4, 152.95, 29], to: { at: [-15.4, 152.95, 33.2] }, ease: 'lin', mm: 40, hand: .15, f: 9 } },
      { say: 6, pre: .3, post: .9, mood: 'wide', go() { turn(PI + 1.0, .5); }, cam: { at: before(.42, 1.7, -.05), look: ['hob', 0, -.08, 0], to: { at: before(.40, 1.45, -.05) }, ease: 'lin', mm: 50, hand: .25, f: 3 }, light: [lamp(.9)], do: [[.7, () => hob.gesture('double')]] },
      // he is on his way already
      { say: 7, pre: 1.5, post: .7, light: [{ at: () => { const p = K.who('stowe', v()); return [p.x + 2, p.y + .6, p.z + 1]; }, col: '#ffe4c0', r: 5, k: .9 }], go: () => go().off(), cam: { at: ['big', 8.4, 2.6, 1.6], look: ['big', 0, 3.2, 0], to: { at: ['big', 3.7, 1.95, .7], look: ['big', 0, 1.75, 0] }, d: 2.2, ease: 'io', mm: 32, hand: .35, f: 5, focus: 'stowe' } },
      { t: 3.0, light: [], go() { hob.watch(K.who('big', v())); H().yaw = 4.3; }, each: () => hob.watch(K.who('big', v())), cam: { at: [-10.6, 151.0, 36.4], look: [-20, 158, 16], to: { look: [-21, 160, 14] }, ease: 'lin', mm: 24, hand: .3, f: 9 } },
      { say: 8, pre: .4, post: .5, go() { put(-14.4, Y, 35.8, -.73); hob.watch(v(-17, 152, 39)); }, cam: { at: denCam(PI - .85, 2.0, .5), look: ['dennis', -.5, .45, .5], to: { at: denCam(PI - .75, 2.2, .55) }, ease: 'lin', mm: 30, hand: .2, f: 6, focus: 'dennis' }, light: [{ ...denL, at: denCam(PI - .3, 1.5, .8) }], do: [[1.6, () => hob.clock.set('happy', 4)]] },
      { say: 9, pre: 1.0, post: .4, mood: 'happy', go() { ride(); H().yaw = 1.2; hob.watch(null); }, each: ride, cam: { at: ['balloon', 2.3, .45, 1.6], look: ['hob', 0, 0, 0], mm: 38, hand: .2, f: 3.4, to: { at: ['balloon', 2.1, .42, 1.45] }, ease: 'lin' }, light: [lamp(.7)], do: [[.5, () => hob.gesture('point')]] },
      { t: 6.4, light: [], go() { go().away(); hob.watch(v(-17, 200, 0)); }, each: ride, cam: { at: [-9.8, 151.2, 41.5], look: ['balloon', 0, 1.6, 0], to: { at: [-8.8, 151.0, 43.5], look: ['balloon', 0, 1.0, 0] }, ease: 'io', mm: 24, hand: .25, f: 9, focus: 'balloon' }, do: [[.3, () => hob.gesture('both')], [2.4, () => go().horn()]] },
    ],
    end() { hob.watch(null); },
  };
  return { arrive, boss, ending };
};
