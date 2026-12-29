// The scene in the ballroom: somebody has come to visit, for the first time. What the words mean: src/film.js. The words: LINES.doorman in ship_story.js
import { duo } from '../../film.js'; import { LINES } from '../ship_story.js'; import { introduce } from '../../intro.js'; import { door, stand, OUT } from './door_banner.js';
export default K => {
  const { act, snd, v } = K, { sin, cos, PI, min } = Math, H = () => K.G.hero, R = () => K.G.ballroom, hob = K.hob, go = () => K.own.go, WARM = '#ffd9a0', put = (x, z, yaw) => { const h = H(); h.put(x, 40.02, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.gliding = false; h.lock = true; h.landT = 9; }, lamp = (a = .6, r = 1.8, y = .5, k = 1, col = WARM) => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k }), big = (k = 1.2, x = -2.4, y = .8, z = 3) => ({ at: ['doorman', x, y, z], col: WARM, r: 8, k }), before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; };
  const face = yaw => { const r = R(); r.yaw = yaw; if (r.f) { r.f.yaw = yaw; r.f.pos.copy(r.pos); } }, dm = (say, o = {}) => ({ say, off: 0, light: [big()], ...o });
  const him = stand(R), doorman = {
    lines: LINES.doorman, light: [big()],
    start() { const r = R(); K.G.quiet = true; K.music('calm'); r.pos.set(60, 40, 17); face(PI); r.open = 0; go().doorpose('idle', 99); act.walk = null; put(60, 45, PI); },
    shots: [
      // a dancing floor, and somebody at the far end with his back to it
      { t: 3.4, light: [big(.8, 2, 0, 4)], each: t => { const h = H(), z = 45 - min(t, 2.9) * 2.0; h.pos.set(60, 40.02, z); h.yaw = PI; h.vel.set(0, 0, t < 2.9 ? -2.0 : 0); h.lock = true; }, cam: { at: [61.3, 41.5, 50.2], look: [60, 41.9, 24], to: { at: [61.6, 41.4, 43.6], look: [60, 42.4, 17] }, ease: 'io', mm: 24, hand: .2, f: 12 }, do: [[1.9, () => snd('step', H().pos, .5)]] },
      // he hears them
      { t: 2.5, light: [big(1, 1.6, .4, 2.6)], go() { put(60, 24.4, PI); }, each: t => { const k = min(1, Math.max(0, (t - 1.0) / .75)), e = k * k * (3 - 2 * k); face(PI + (e < 1 ? -PI * e : -PI)); }, cam: { at: [63.0, 42.2, 23.6], look: ['doorman', 0, -.9, 0], to: { at: [62.2, 42.5, 23.0] }, ease: 'lin', mm: 27, hand: .25, f: 5 }, do: [[.45, () => snd('squeak', R().pos, .6)], [.9, () => snd('wood', R().pos, .6)], [1.7, () => { go().doorpose('wide', 1.2); snd('ding', R().pos, .6); }]] },
      dm(0, { pre: .25, post: .35, go() { face(0); go().doorpose('wide', 1.6); }, cam: { at: [58.4, 41.0, 21.6], look: ['doorman', 0, -.55, 0], to: { at: [58.8, 41.3, 20.9], look: ['doorman', 0, -.30, 0] }, ease: 'io', mm: 28, hand: .22, f: 5 }, do: [[1.8, () => go().doorpose('clap', .5)], [2.5, () => go().doorpose('post', 1.8)], [4.4, () => go().doorpose('bow', .8)]] }),
      { say: 1, pre: .4, post: .4, mood: 'ok', light: [lamp(-.8)], go() { hob.watch(R().pos.clone().setY(43.6)); }, cam: { at: before(-.42, 1.9, -.05), look: ['hob', 0, -.10, 0], to: { at: before(-.36, 1.7, -.05) }, ease: 'lin', mm: 46, hand: .22, f: 3 }, do: [[.6, () => hob.gesture('open')]] },
      // and out of the crack of his own front door comes a light, and a little snow
      dm(2, { pre: .3, post: .9, light: [big(1.1, 2.6, .6, 3)], go() { face(0); go().doorpose('open', 9); }, each: t => { const r = R(), k = min(1, Math.max(0, (t - 2.3) / .6)); r.open = k * .62; r.worlds = ['snow']; if (k > .2 && Math.random() < .5) K.fx.p({ x: 60 + (Math.random() - .5), y: 41 + Math.random() * 1.8, z: 18.3, vx: (Math.random() - .5) * 2, vy: .3, vz: 3 + Math.random() * 3, life: .9, s0: .05, s1: .02, c: [.86, .93, 1], k: 1, kind: 0 }, true); }, cam: { at: [61.9, 41.3, 23.0], look: ['doorman', 0, -.7, 0], to: { at: [61.2, 41.5, 21.6], look: ['doorman', 0, -1.15, 0] }, ease: 'io', mm: 26, hand: .25, f: 5 }, do: [[2.2, () => { snd('door', R().pos); snd('gust', R().pos, .5); }]] }),
      { t: 1.9, light: [lamp(.7)], ...duo(H, .55, 1.95, { col: '#cfe2ff' }), mood: 'wide', go() { R().open = .6; }, do: [[.2, () => hob.clock.set('happy', 1.8)], [.9, () => hob.peek?.(1)]] },
      // and over to whoever plays: here is where over() puts Hob
      { t: 1.9, card: ['The Doorman', 'May I take your coat?'], light: [big(1.2)], go() { R().open = 0; R().pos.set(60, 40, 17 + OUT); face(0); put(60, 34, PI); go().doorpose('post', 1.5); }, cam: { at: [60.9, 42.2, 39.2], look: [60, 42.0, 20], to: {}, wait: .05, ease: 'io', mm: 22, hand: .3, f: 12, play: 1 } },
    ],
    end() { const r = R(); r.show = null; r.logs.length = 0; hob.watch(null); K.G.quiet = false; r.open = 0; r.worlds = []; },
  };
  return { doorman: introduce(K, doorman, { name: 'The Doorman', col: '#c8322a', foe: () => him, go() { face(0); hob.watch(null); }, act: door, light: [big(1.3)] }) };
};
