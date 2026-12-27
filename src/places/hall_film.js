// The storage hall's scenes as films. What the words mean: src/film.js. The words themselves: hall_story.js
import { introduce } from '../intro.js'; import { duo } from '../film.js'; import { Ride } from '../gfx/ride.js'; import { LINES } from './hall_story.js';
export default K => {
  const { act, snd, v, sm, stage } = K, { sin, cos, PI, max, min } = Math, H = () => K.G.hero, hob = K.hob, go = () => K.own.go, E = PI / 2;
  const put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, walk = (x, y, z, s, face) => { act.walk = { to: v(x, y, z), v: s, face }; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); }, turn = (yaw, sec = .6) => { act.turn = { from: H().yaw, to: yaw, t: 0, d: sec }; };
  const lamp = (a = .6, r = 1.8, y = .5, k = 1, col = '#ffe0b4') => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k });
  const before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; }, behind = (a, r, y = 0) => () => { const h = H(), p = K.who('dennis', v()); return [p.x - sin(h.yaw + a) * r, p.y + y, p.z - cos(h.yaw + a) * r]; };
  // ---- locked in, in the dark. He holds up his wrench and it begins to shine
  const arrive = {
    lines: LINES.arrive,
    start() { put(358.8, 24.02, 0, E + PI); hob.watch(null); go().lamp(0); },
    shots: [
      { t: 2.2, card: ['The Storage Hall', ''], cam: { at: [360.97, 25.05, -.56], look: [359.15, 24.87, 0], mm: 42, f: 3 } },
      { say: 0, pre: 1.3, cut: .40, ...duo(H, .5, 1.95, { k: .35 }), each: t => go().lamp(sm(.55, 1.3, t), 1), do: [[1.3, () => hob.clock.set('happy', 1.5)], [.55, () => snd('tink', v(358, 25, 0))]] },
      { on: 1, post: .6, go() { turn(E + 5.2, 1.6); }, cam: { at: [363, 28.9, -1.6], look: [358.8, 25.0, .1], to: { at: [363.3, 28.3, -1.4] }, ease: 'lin', mm: 27, hand: .2, f: 7, focus: 'hob' }, do: [[.8, () => hob.gesture('open')]] },
      { say: 1, pre: .4, post: .5, light: [lamp(-.8, 1.7, .4, .5)], mood: 'ok', go() { H().yaw = E; act.turn = null; }, cam: { at: before(.42, 1.75, -.06), look: ['hob', 0, -.10, 0], to: { at: before(.39, 1.6, -.06) }, ease: 'lin', mm: 48, hand: .25, f: 3 }, do: [[1.1, () => hob.gesture('point')]] },
      { say: 2, pre: .3, post: .4, ...duo(H, -.5, 1.85, { light: [lamp(-.8, 1.7, .4, .45)] }), do: [[.1, () => hob.clock.set('happy', 5)]] },
      { say: 3, pre: .3, post: .9, light: [{ at: [370.4, 31.6, 0], col: '#a9c8ff', r: 6, k: 1.4 }], go() { H().yaw = E; hob.watch(v(371, 31.5, 0)); }, cam: { at: [356.9, 25.9, .75], look: [364, 27.0, 0], to: { at: [357.1, 26.0, .75], look: [371, 31.2, 0] }, ease: 'io', mm: 26, hand: .2, f: 9 } },
    ],
    end() { hob.watch(null); },
  };
  // ---- down on the square: the train stands behind the open door, until Stowe sees who is there
  const g = () => go(), D = [552, 15, 0], cold = { at: [540, 14, 6], col: '#e6f0ff', r: 16, k: 1.6 };
  const locks = {
    lines: LINES.locks,
    start() { put(486, 4.05, 3, E); hob.watch(v(552, 12, 0)); g().way(1); g().hold(0); },
    shots: [
      { t: 2.6, light: [cold], go: () => walk(490.5, 4, 2.4, 2.2, E), cam: { at: [474, 7.4, -.6], look: [552, 9.0, 1.5], to: { at: [477.4, 6.8, .2] }, ease: 'io', mm: 28, hand: .2, f: 11 } },
      { say: 0, pre: .2, post: .4, ...duo(H, .5, 1.95), mood: 'ok', go() { stay(); H().yaw = E; hob.clock.set('happy', 4); }, do: [[1.0, () => hob.gesture('point')]] },
      { say: 1, pre: .7, post: .3, light: [{ at: [545, 11.7, -26], col: '#ffe2c0', r: 8, k: 1.8 }], go() { g().office(1); hob.watch(v(549, 10, -28)); snd('tannoy'); }, cam: { at: [541.6, 10.4, -26.6], look: [549, 10.55, -28.5], to: { at: [543.4, 10.5, -27.2] }, ease: 'lin', mm: 44, hand: .25, f: 5 } },
      { t: 3.2, light: [cold], go() { g().office(0); hob.watch(v(552, 12, 0)); snd('door', v(552, 10, 10)); put(497, 4.05, 1, E); walk(505, 4, 0, 5.4, E); }, each: t => g().way(1 - sm(.1, 2.5, t)), cam: { at: [491.5, 6.6, 6.4], look: [552, 16, 4], to: { at: [499, 5.6, 4.2], look: [552, 17, 0] }, ease: 'io', mm: 22, hand: .5, f: 11 }, do: [[2.5, () => { K.shake(1); snd('slam', v(552, 10, 0)); stay(); }]] },
      { t: 2.6, light: [cold], cam: { at: [521, 9, 5], look: [552, 21, 0], to: { at: [523.5, 9.4, 3.6], look: [552, 23, 0] }, ease: 'lin', mm: 20, hand: .6, f: 11 }, do: [[.35, () => g().hold(1)], [1.0, () => g().hold(2)], [1.65, () => { g().hold(3); snd('siren', v(552, 20, 0)); }]] },
      { say: 2, pre: .3, post: .3, mood: 'ok', go() { put(505, 4.05, 0, E); stay(); }, light: [lamp(-.8, 1.8, .4, .6)], cam: { at: before(.40, 1.8, -.02), look: ['hob', 0, -.08, 0], to: { at: before(.36, 1.7, -.02) }, ease: 'lin', mm: 48, hand: .2, f: 3 } },
      { say: 3, pre: .2, post: .5, ...duo(H, -.5, 1.9), do: [[.1, () => hob.clock.set('happy', 5)]] },
    ],
    end() { hob.watch(null); g().office(0); },
  };
  // ---- he stands with his back to them, hands on his hips
  const up = { at: [534, 8.5, 5], col: '#cfe0ff', r: 9, k: 1.3 }, warm = [lamp(-.8, 1.9, .5, .8)];
  const boss = introduce(K, {
    lines: LINES.boss, light: warm,
    start() { go().boss(); put(523.5, 4.05, 0, E); hob.watch(v(543, 10, 0)); },
    shots: [
      { t: 3.4, light: [up], go: () => walk(527.6, 4, 0, 1.3, E), cam: { at: [518.6, 5.0, 2.6], look: [543, 9.6, 0], to: { at: [519.8, 4.9, 2.4], look: [543, 10.4, 0] }, ease: 'lin', mm: 24, hand: .15, f: 9 } },
      { say: 0, pre: 1.0, post: .5, light: [{ at: [537.5, 9.8, 3.2], col: '#ffe6c8', r: 9, k: 1.5 }], go() { put(527.6, 4.05, 0, E); stay(); snd('squeak', v(543, 10, 0), .7); }, cam: { at: [535.4, 6.0, 3.6], look: ['stacker', 0, -.9, 0], to: { at: [535.8, 6.3, 3.3], look: ['stacker', 0, -.4, 0] }, ease: 'io', mm: 30, hand: .25, f: 6 }, do: [[.15, () => go().turned()]] },
      { say: 1, pre: .35, post: .5, mood: 'ok', cam: { at: before(.38, 1.9, .35), look: ['hob', 0, -.10, 0], to: { at: before(.35, 1.75, .32) }, ease: 'lin', mm: 48, hand: .25, f: 3 }, do: [[.9, () => hob.gesture('point')]] },
      { say: 2, pre: .4, post: .5, light: [{ at: ['stacker', -3, .8, 2.4], col: '#ffe6c8', r: 7, k: 1.4 }], cam: { at: ['stacker', -4.6, -1.0, 2.1], look: ['stacker', 0, -.15, 0], to: { at: ['stacker', -4.2, -.9, 1.9] }, ease: 'lin', mm: 42, hand: .2, f: 4 } },
      { say: 3, pre: .4, post: .5, ...duo(H, .5, 1.95, { col: '#ffe0b4' }), go() { H().yaw = E; hob.watch(null); }, do: [[.1, () => hob.clock.set('happy', 5)]] },
      { t: 1.9, light: [up], go: () => go().roar(), mood: 'wide', cam: { at: [521.6, 5.2, -1.7], look: [543, 9.4, 0], mm: 24, hand: 1, f: 9 }, do: [[.15, () => hob.gesture('startle')]] },
    ],
    end() { hob.watch(null); },
  }, { name: 'The Stacker', sub: 'Everything goes in a box', col: '#2f8f9d', foe: () => act.boss, back: 4, cam: { a: .24, r: 13, y: 1.4, look: 4.7, mm: 26 }, light: [up], act: 'file' });
  // ---- the door rolls away and it is day outside
  const OUT = 552.9, day = (k = 1.2) => ({ at: () => { const h = H(); return [h.pos.x + 2.4, h.pos.y + 2.0, h.pos.z + 1.2]; }, col: '#e6f0ff', r: 6, k });
  // the way of the van: down from its shelf, over the floor, out through the round door and round to the train
  const RD = 4, VAN_YAW = PI / 3, ROAD = [[506.4, 2.6], [508.0, 3.32], [510.0, 3.45], [513.5, 2.95], [522, 1.6], [534, .5], [546, .05], [557, 0], [566, -1.9], [574, -7.6], [578.6, -16], [580, -26], [580, -60], [580, -100]], ride = new Ride({ R: K.R, stage, hob, act, fx: K.fx }), rel = (x, y, z) => ride.rel(x, y, z); let burn = 0;
  // the snow outside, point by point as bake/hall_gear.py lays it (outside), and the end of the floor before it
  const DX = 6, DZ = 220 / 33, hill = (i, j) => { const x = i * DX, z = j * DZ - 110, k = min(1, x / 20); return -1.2 - .06 * x + 2.5 * sin(z * .05 + x * .03) * k + 1.2 * sin(x * .16 + z * .11) * k; }, snow = (x, z) => { const p = max(0, x - 552.3) / DX, q = (z + 110) / DZ, i = Math.floor(p), j = Math.floor(q), a = p - i, b = q - j, A = hill(i, j), D = hill(i + 1, j + 1); return RD + (b > a ? A + (hill(i, j + 1) - A) * (b - a) + (D - A) * a : A + (hill(i + 1, j) - A) * (a - b) + (D - A) * b); };
  const floor = (x, z) => x < 510.2 ? RD + .32 : x < 554 ? RD + .02 : snow(x, z) + .05, dust = dt => { if (Math.random() < dt * 40) { const p = rel(K.rnd(-.7, .7), .1, -1.6), out = p.x > 554; if (ride.air) return; K.fx.puff(p, 1, out ? '#eef4fb' : '#b8b4ac', out ? .8 : .5, 1.4, .8, .5); } };
  const ending = {
    lines: LINES.ending, light: [day()],
    start() { go().after(); put(528, 4.05, 0, E); hob.watch(v(552, 14, 0)); hob.hold?.(null); },
    shots: [
      { t: 5.4, go: () => go().open(), cam: { at: [517.5, 6.0, 4.4], look: [552, 15.5, 2], to: { at: [520.5, 5.4, 3.4], look: [552, 14.0, 0] }, ease: 'io', mm: 22, hand: .2, f: 11 }, do: [[.3, () => hob.gesture('startle')]] },
      { say: 0, pre: .4, cut: .36, ...duo(H, .5, 1.95), mood: 'ok', go() { H().yaw = E; hob.clock.set('happy', 8); } },
      { on: 1, post: 1.6, light: [{ at: [459.5, 17.8, -40.4], col: '#fff0dc', r: 9, k: 2.4 }, { at: [454, 17.8, -40.8], col: '#fff0dc', r: 8, k: 2 }], go: () => go().folk(1), cam: { at: [463.4, 16.9, -39.2], look: [457.2, 16.4, -44], to: { at: [465.6, 18.4, -36.6], look: [457.6, 17.6, -44] }, ease: 'io', mm: 32, hand: .2, f: 9 } },
      { say: 1, pre: .5, cut: .40, go() { go().folk(0); H().yaw = E; go().train(3.6); hob.watch(v(OUT + 38, 5, 20)); snd('horn', v(OUT + 30, 6, 20)); }, cam: { at: before(.42, 1.7, -.04), look: ['hob', 0, -.08, 0], mm: 48, hand: .2, f: 3 }, do: [[.7, () => hob.gesture('point')]] },
      { on: 1, post: .9, cam: { at: [545, 8.2, 7], look: [OUT + 39, 5.4, 12], to: { at: [547.5, 7.8, 5], look: [OUT + 39, 5.4, 2] }, ease: 'lin', mm: 26, hand: .2, f: 11 } },
      { say: 2, pre: .3, post: .9, light: [], go: () => go().train(8.6), cam: { at: () => [OUT + 27.5, 6.6, K.who('baker', v()).z - 2.6], look: ['baker', .4, -.35, 0], mm: 34, hand: .5, f: 5 } },
      { say: 3, pre: .4, post: .5, mood: 'ok', go() { put(509.6, 4.35, 3.2, E - .25); hob.watch(v(506.4, 5.4, 2.6)); }, light: [{ at: [513, 7, 4], col: '#e6f0ff', r: 7, k: 1.3 }], cam: { at: [513.2, 5.5, 5.4], look: [508.9, 5.15, 2.9], to: { at: [512.7, 5.5, 5.2] }, ease: 'lin', mm: 34, hand: .25, f: 4, focus: 'hob' }, do: [[1.0, () => hob.gesture('both')], [1.2, () => snd('door', v(506, 5, 2))]] },
      // Dennis goes on the back of it, the way he likes it
      { t: 2.1, light: [{ at: () => rel(-1.6, 1.9, -3.8).toArray(), col: '#e6f0ff', r: 5, k: 1.2 }], go() { const q = rel(1.0, 0, -3.15); put(q.x, q.y, q.z, VAN_YAW + .55); hob.hold('crank'); snd('crank', q); hob.clock.set('happy', 3); }, each(t) { ride.strap(); const d = ride.seat(), w = t * 9; hob.watch(d); hob.reach(t < 1.6 ? d.clone().add(v(0, .20 + .07 * sin(w), .06 * cos(w))) : null, t < 1.6 ? 'R' : undefined); }, do: [[.4, () => snd('fit', ride.seat(), 0)], [.85, () => snd('fit', ride.seat(), 0)], [1.3, () => snd('fit', ride.seat(), 1)], [1.65, () => hob.gesture('nod')]], cam: { at: () => rel(-1.25, 2.15, -4.5), look: () => rel(.30, 1.20, -2.6), to: { at: () => rel(-1.0, 2.05, -4.3) }, ease: 'lin', mm: 30, hand: .3, f: 4, focus: () => ride.seat() } },
      // a cough, a spark, and off across the empty floor
      { t: 3.5, light: [{ at: () => rel(0, 1.4, -3.4).toArray(), col: '#ff9a3c', r: 5, k: t => t < .7 ? (t > .25 && t < .35 ? 1.2 : 0) : 1.2 }], go() { hob.reach(null); hob.hold(null); hob.watch(null); go().drive(); snd('motor', rel(0, 1, 0)); ride.start(ROAD, floor); burn = 0; ride.land = hit => { if (rel(0, 0, 0).x > 554) { snd('snowpuff', rel(0, 0, 0)); K.shake(min(.5, hit * .06)); K.fx.puff(rel(0, .1, 0), 14, '#eef4fb', .9, 5, 1); } }; }, each(t, dt) { burn = t > .25 && t < .35 ? .25 : t > .7 ? min(1, (t - .7) * 2.4) : 0; ride.shake = t < 1.1 ? .012 * burn : 0; ride.go(dt, t > .75 ? 17 : 0, 2.0); ride.strap(burn); if (t > .7) dust(dt); }, do: [[.25, () => { snd('tacker', rel(0, 1, -2)); K.fx.puff(ride.tail(), 3, '#5a5660', .2, 1, .7); }], [.72, () => { snd('boom', rel(0, 1, -2), .6); snd('high', rel(0, 1, 0)); K.shake(.5); K.fx.puff(ride.tail(), 10, '#cfc4b0', .5, 6, 1); }]], cam: { at: [519.8, 5.0, -2.6], look: () => rel(0, 1.0, .2), mm: 27, hand: .5, f: 9, lag: 9 } },
      { say: 4, off: 1, pre: .2, post: 1.6, light: [], go() { go().train(13.5); burn = 1; }, each(t, dt) { ride.go(dt, 17); ride.strap(burn); dust(dt); }, cam: { at: [568, 5.4, 10.5], look: () => rel(0, .8, 0), to: { at: [566, 6.2, 9] }, ease: 'lin', mm: 28, hand: .4, f: 9, lag: 10 } },
    ],
    end() { ride.off(); hob.reach(null); hob.hold(null); hob.watch(null); },
  };
  return { arrive, locks, boss, ending };
};
