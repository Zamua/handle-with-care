// The two scenes in the park. What the words mean: src/film.js. The words themselves: park_talk.js
import { duo } from '../../film.js'; import { LINES } from './park_talk.js';
export default K => {
  const { act, snd, v, sm } = K, { sin, cos, PI } = Math, H = () => K.G.hero, hob = K.hob, go = () => K.own.go.park, P = () => go().p;
  const put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, ground = (x, z, y) => K.G.ph.floor(x, y + 1.5, z, 5)?.p.y ?? y;
  const lamp = (a = .6, r = 1.8, y = .5, k = 1, col = '#ffe0b4') => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k }), before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; };
  const Q = (x, y, z) => () => { const p = P().p; return [p.x + x, p.y + y, p.z + z]; }, U = Math.atan2(9.5, 7.6), kid = (a, r, y) => () => { const p = K.who('midge', v()); return [p.x + sin(U + a) * r, p.y + y, p.z + cos(U + a) * r]; }, onKid = { at: kid(.7, 1.6, .5), col: '#ffe0b4', r: 4, k: 1 };
  const onSwan = (x, y, z) => () => { const p = P().swan.pos; return [p.x + x, p.y + y, p.z + z]; };   // hung over the swan, so that one looks down into it
  // Hob outside, Midge between him and the swing: whoever looks at her sees it behind her
  const place = () => { const g = P().goal, r = 2.3, x = g.x + sin(U) * r, z = g.z + cos(U) * r; put(x, ground(x, z, g.y) + .02, z, U + PI); hob.watch(v(g.x, g.y + 1.0, g.z)); };
  const p_meet = {
    lines: LINES.p_meet, light: [lamp()], start() { K.G.quiet = true; P().wake(); place(); P().snap(); },
    shots: [
      { t: 3.0, light: [], cam: { at: Q(19, 2.0, 15), look: Q(0, 6.0, 0), to: { at: Q(17.5, 2.6, 14), look: Q(0, 6.6, 0) }, ease: 'lin', mm: 22, hand: .15, f: 14 } },
      { say: 0, pre: .3, post: .4, light: [onKid], cam: { at: kid(.32, 2.1, .12), look: ['midge', 0, -.04, 0], to: { at: kid(.28, 1.8, .10) }, ease: 'lin', mm: 34, hand: .2, f: 4, focus: 'midge' } },
      { say: 1, pre: .4, post: .4, mood: 'ok', cam: { at: before(-.38, 1.9, .02), look: ['hob', 0, -.12, 0], to: { at: before(-.34, 1.65, .02) }, ease: 'lin', mm: 44, hand: .2, f: 3.2 }, light: [lamp(-.8)], do: [[1.2, () => hob.gesture('open')]] },
      { say: 2, pre: .4, post: .4, light: [onKid], cam: { at: kid(-.5, 3.0, .35), look: ['midge', -.5, .15, 0], to: { at: kid(-.42, 2.7, .3) }, ease: 'lin', mm: 28, hand: .2, f: 7, focus: 'midge' } },
      { say: 3, cut: .5, pre: .3, light: [onKid], cam: { at: kid(.30, 1.8, .06), look: ['midge', 0, -.02, 0], mm: 40, hand: .2, f: 3.4, focus: 'midge' } },
      { on: 1, say: 3, post: 1.2, light: [], go() { const p = P(); p.s = p.loop.len * .75; p.lift = 1; }, each() { hob.watch(K.who('swan', v())); }, cam: { at: Q(8.5, 1.6, 2.5), look: 'swan', lag: 6, mm: 32, hand: .25, f: 12 } },
      { say: 4, pre: .4, post: .3, ...duo(H, .5, 1.8, { col: '#ffe0b4' }), mood: 'wide', do: [[.1, () => hob.clock.set('panic', .8)]] },
      { say: 5, pre: .25, post: .8, light: [onKid], cam: { at: kid(.24, 1.6, .06), look: ['midge', 0, -.02, 0], to: { at: kid(.22, 1.45, .06) }, ease: 'lin', mm: 42, hand: .2, f: 3.2, focus: 'midge' } },
    ],
    end() { hob.watch(null); K.G.quiet = false; K.G.done.add('park:met'); },   // however it was started: else it would begin again at once
  };
  const p_swap = {
    lines: LINES.p_swap, light: [lamp()], start() { const p = P().p, x = p.x - .6, z = p.z + 10.6; K.G.quiet = true; P().wake(); go().hold(true); put(x, ground(x, z, p.y) + .02, z, PI); hob.watch(K.who('midge', v())); },
    shots: [
      { t: 2.4, light: [], cam: { at: Q(2.6, 3.4, -15), look: Q(0, 4.6, 0), to: { at: Q(2.2, 3.6, -13.6), look: Q(0, 4.2, 0) }, ease: 'lin', mm: 24, hand: .15, f: 12 }, do: [[.3, () => snd('chest', P().p)]] },
      { say: 0, pre: .2, post: .7, light: [{ at: onSwan(-1.8, 2.6, -.6), col: '#ffe0b4', r: 6, k: 1.1 }], cam: { at: onSwan(-3.0, 2.1, -.45), look: onSwan(.2, .7, 0), to: { at: onSwan(-2.7, 1.9, -.35) }, ease: 'lin', mm: 28, hand: .2, f: 8 } },
      { say: 1, pre: .4, post: .5, mood: 'ok', light: [lamp(-.8)], cam: { at: before(-.36, 1.85, .0), look: ['hob', 0, -.12, 0], to: { at: before(-.32, 1.65, .0) }, ease: 'lin', mm: 44, hand: .2, f: 3.2 }, do: [[.7, () => hob.gesture('both')]] },
      { t: 1.8, light: [], go() { hob.watch(v(...Q(1, .4, 8)())); }, cam: { at: Q(9.6, 2.9, 4.2), look: Q(1.4, .5, 8.6), to: { at: Q(8.8, 2.7, 4.6), look: Q(.4, .6, 8.8) }, ease: 'lin', mm: 24, hand: .15, f: 10 } },
      { say: 2, pre: .2, post: .4, ...duo(H, .5, 1.8, { col: '#ffe0b4' }), mood: 'wide', do: [[.1, () => hob.clock.set('panic', .6)]] },
      { say: 3, pre: .5, post: .6, mood: 'ok', light: [lamp(-.7)], cam: { at: before(-.30, 1.6, -.02), look: ['hob', 0, -.10, 0], to: { at: before(-.28, 1.45, -.02) }, ease: 'lin', mm: 48, hand: .2, f: 3 }, do: [[.5, () => hob.gesture('finger')]] },
      // four of the post's little fliers, and off it goes over the city
      { t: 9.2, light: [], go() { go().carry(); }, each() { hob.watch(K.who('mail', v())); }, cam: { at: Q(-12.5, 2.2, 6.5), look: 'mail', lag: 5, to: { at: Q(-11.5, 2.8, 5.5), look: 'mail', mm: 26 }, ease: 'io', mm: 24, hand: .15, f: 14 }, do: [[1.6, () => snd('squeak', P().p)], [4.4, () => snd('high', P().p)]] },
    ],
    end() { hob.watch(null); K.G.quiet = false; go().hold(false); },
  };
  return { p_meet, p_swap };
};
