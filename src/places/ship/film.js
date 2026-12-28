// The scenes of the great ship that belong to nobody else's part: they arrive, somebody opens a door, he waits for them before the glass hall, and the two scenes after the last fight. What the words mean: src/film.js
import * as THREE from 'three'; import { duo } from '../../film.js'; import { LINES } from '../ship_story.js';
export default K => {
  const { act, snd, v, sm, hob } = K, { sin, cos, PI, min, max, abs } = Math, H = () => K.G.hero, cast = () => K.own.go.cast(), S = () => cast().S, WARM = '#ffd9a0', COOL = '#bcd0ff';
  const put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, walk = (x, y, z, s, face) => { act.walk = { to: v(x, y, z), v: s, face }; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); };
  const lamp = (w = .6, r = 1.8, y = .5, k = 1, col = WARM) => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + w) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + w) * r]; }, col, r: 4, k }), before = (w, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + w) * r, p.y + y, p.z + cos(h.yaw + w) * r]; };
  // in front of one of the others: o as he stands in S, h how high the camera is over his feet
  const fore = (n, w, r, h) => () => { const o = S()[n]; return [o.p.x + sin(o.yaw + w) * r, o.p.y + h, o.p.z + cos(o.yaw + w) * r]; }, glow = (n, w, r, h, k = 1, col = WARM) => ({ at: fore(n, w, r, h), col, r: 4, k });
  // ---- the hatch. Rooms and rooms, all round and up into the dark
  const oak = (w, r, y = .05) => () => { const p = K.who('oakley', v()), a = 215 * PI / 180 + w; return [p.x + sin(a) * r, p.y + y, p.z + cos(a) * r]; };
  const arrive = {
    lines: LINES.arrive, light: [lamp()],
    start() { K.G.quiet = true; K.music('title'); hob.on = true; hob.watch(null); put(1.4, 10.02, 84, PI); snd('motor', K.stage.vanP); },
    shots: [
      { t: 6.6, card: ['The Great Ship', 'Everybody else\'s rooms'], light: [], cam: { at: [7, 13, 103], look: [0, 26, 0], to: { at: [3, 21, 86], look: [-8, 47, 0] }, ease: 'io', mm: 20, hand: .12, f: 14 }, do: [[1.6, () => snd('door', K.stage.vanP)]] },
      { say: 0, pre: .3, post: .5, go() { hob.watch(v(-30, 40, 0)); }, ...duo(H, .5, 1.85, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 3)]] },
      { say: 1, pre: .3, cut: .5, light: [{ at: oak(.6, 1.9, .5), col: WARM, r: 4.5, k: 1.2 }], cam: { at: oak(-.4, 1.9), look: ['oakley', 0, -.06, 0], to: { at: oak(-.32, 1.7) }, ease: 'lin', mm: 42, hand: .2, f: 3 } },
      { on: 1, post: .9, light: [], cam: { at: [-14, 14.6, 71], look: [-30, 19, 86], to: { at: [-18, 17.4, 74], look: [-31, 18.6, 87] }, ease: 'io', mm: 30, hand: .12, f: 8 } },
      { say: 2, pre: .3, post: .4, mood: 'wide', go() { hob.watch(v(40, 44, -40)); }, cam: { at: before(.42, 1.75, -.04), look: ['hob', 0, -.10, 0], to: { at: before(.36, 1.55, -.04) }, ease: 'lin', mm: 46, hand: .2, f: 3 } },
      { say: 3, pre: .2, post: .4, light: [{ at: [11.6, 12.4, 89.6], col: WARM, r: 5, k: 1.2 }], cam: { at: [10.9, 11.5, 89.4], look: ['baker', 0, -.08, 0], to: { at: [11.3, 11.5, 89.8] }, ease: 'lin', mm: 36, hand: .2, f: 3 } },
      { say: 4, pre: .5, post: .2, go() { hob.watch(v(0, 34, 0)); }, cam: { at: before(PI - .55, 2.6, .55), look: [0, 31, 0], to: { at: before(PI - .5, 2.2, .7), mm: 40 }, ease: 'io', mm: 26, hand: .15, f: 9 }, light: [] },
      { t: 3.6, light: [], cam: { at: [0, 26, 58], look: [0, 38, 0], to: { at: [0, 34, 44], look: [0, 36, 0] }, ease: 'io', mm: 34, hand: .1, f: 12 } },
      { say: 5, pre: .3, post: .5, mood: 'low', cam: { at: before(-.45, 1.65, -.02), look: ['hob', 0, -.10, 0], to: { at: before(-.38, 1.45, -.02) }, ease: 'lin', mm: 48, hand: .15, f: 3 } },
      { say: 6, off: 1, pre: .4, post: .6, light: [], go() { hob.clock.set('panic', 1); K.cam.hit(.25); }, cam: { at: [2, 33, 52], look: [0, 37, 0], to: { at: [0, 35.5, 38] }, ease: 'io', mm: 36, hand: .2, f: 12 } },
      { t: 2.2, light: [], go() { hob.watch(null); K.music('calm'); }, cam: { at: before(PI - .5, 3.6, .5), look: ['hob', 0, 0, 0], to: {}, wait: .4, mm: 28, hand: .2, f: 6, play: 1 } },
    ],
    end() { hob.watch(null); K.G.quiet = false; K.music('calm'); },
  };
  // ---- the hall of coats: a door that cannot be opened from this side
  const DX = 56, DZ = 67, FY = 10, open = dt => { const d = K.G.doors.coats; if (d.open && d.k < 1) { d.k = min(1, d.k + dt / 1.8); d.m.on = d.k < .9; } };
  const coats = {
    lines: LINES.coats, light: [lamp()], step: open,
    start() { K.G.said.add('coats'); K.G.quiet = true; put(52, FY + .02, DZ + .2, PI / 2); hob.watch(null); },
    shots: [
      { t: 3.8, light: [], go() { put(45.6, FY + .02, DZ + .5, PI / 2); walk(51.6, FY, DZ + .3, 1.7, PI / 2); }, cam: { at: [25, 12.4, 69.4], look: [50, 11.6, 67], to: { at: [33.5, 11.9, 67.6], look: [54, 11.4, 67] }, ease: 'io', mm: 26, hand: .15, f: 9 } },
      { say: 0, pre: .2, post: .4, go() { stay(); put(51.8, FY + .02, DZ + .2, PI / 2); }, ...duo(H, .5, 1.85, { col: WARM }) },
      { say: 1, pre: .3, post: .5, mood: 'low', cam: { at: before(-.55, 1.8, .02), look: ['hob', 0, -.12, 0], to: { at: before(-.48, 1.6, .02) }, ease: 'lin', mm: 42, hand: .2, f: 3 }, do: [[1.6, () => snd('clack', v(DX, FY + 2, DZ))]] },
      { say: 2, off: 1, pre: 1., post: .4, light: [{ at: [53.6, 13, 67.4], col: WARM, r: 7, k: 2.2 }], cam: { at: before(PI + .62, 2.3, .34), look: [56, 11.5, 67], to: { at: before(PI + .52, 1.8, .26) }, ease: 'io', mm: 30, hand: .15, f: 6 }, do: [[.1, () => snd('step', v(58, FY, DZ))], [.9, () => snd('step', v(57.6, FY, DZ))]] },
      { t: 2.8, light: [{ at: [54.6, 12.2, 65.8], col: WARM, r: 5, k: 1.3 }], go() { K.G.open('coats'); snd('door', v(DX, FY + 2, DZ)); S().derek = { p: v(57.7, FY, DZ), yaw: -PI / 2, look: 0, bow: 0 }; }, each: t => { S().derek.bow = sm(1.5, 2.1, t) * (1 - sm(2.3, 2.8, t)) * .5; }, cam: { at: before(PI - .5, 1.5, .28), look: [57.6, 11.2, 67], to: { at: before(PI - .42, 1.2, .2), look: [57.6, 10.9, 67] }, ease: 'io', mm: 32, hand: .15, f: 5 } },
      { say: 3, pre: .1, post: .3, mood: 'ok', ...duo(H, -.5, 1.75, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 3)]] },
      { say: 4, off: 1, pre: .2, post: .2, go() { S().derek.bow = 0; }, each: t => { S().derek.look = -.9 * sm(.2, .8, t); }, light: [glow('derek', .7, 1.4, 1.3, .5)], cam: { at: fore('derek', .35, 1.6, .98), look: ['derek', 0, -.10, 0], to: { at: fore('derek', .28, 1.35, .95) }, ease: 'lin', mm: 44, hand: .15, f: 3 } },
      { say: 5, pre: .3, cut: .8, light: [glow('derek', .7, 1.4, 1.3, .5)], cam: { at: fore('derek', .28, 1.35, .95), look: ['derek', 0, -.08, 0], mm: 44, hand: .15, f: 3 } },
      { on: 1, t: 2.6, light: [{ at: [57.4, 12.4, 65.4], col: WARM, r: 5, k: 1 }], go() { const d = S().derek; d.yaw = PI / 2; d.look = 0; d.hurry = .4; }, each(t, dt) { S().derek.p.x += dt * min(1.15, t * 1.6); S().derek.p.z -= dt * .25 * t; }, cam: { at: before(PI - .42, 1.2, .2), look: ['derek', 0, -.1, 0], mm: 32, hand: .15, f: 5, focus: 'derek' } },
      { say: 6, pre: .2, post: .8, ...duo(H, .45, 1.6, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 4)], [.5, () => hob.play('nod', 1)]] },
      { t: 1.6, light: [], cam: { at: before(PI - .5, 3.4, .5), look: ['hob', 0, 0, 0], to: {}, mm: 30, hand: .2, f: 6, play: 1 } },
    ],
    end() { stay(); hob.watch(null); S().derek = null; const d = K.G.doors.coats; if (!d.open) K.G.open('coats'); d.k = 1; d.m.on = false; K.G.quiet = false; },
  };
  // ---- before the glass hall
  const GY = 28, ask = { p: () => v(.6, GY, -27.9) };
  const derek = {
    lines: LINES.derek, light: [lamp(.6, 1.8, .5, 1)],
    start() { K.G.said.add('derek'); K.G.done.add('teapot'); K.G.quiet = true; K.music(null); put(1, GY + .02, -30.6, 0); hob.watch(null); S().derek = { p: ask.p(), yaw: PI, look: 0, bow: 0 }; },
    shots: [
      { t: 3.4, light: [glow('derek', .8, 1.6, 1.4, .3)], each: t => { S().derek.bow = sm(1.6, 2.2, t) * (1 - sm(2.5, 3.1, t)) * .6; }, cam: { at: [-4.2, 29.7, -32.4], look: [.9, 29.0, -28.4], to: { at: [-3.2, 29.2, -31.6], look: [.8, 28.8, -28.6] }, ease: 'io', mm: 28, hand: .12, f: 6 } },
      { say: 0, pre: .2, post: .4, light: [glow('derek', .7, 1.4, 1.3, .3)], cam: { at: fore('derek', .42, 1.75, .98), look: ['derek', 0, -.12, 0], to: { at: fore('derek', .36, 1.5, .96) }, ease: 'lin', mm: 42, hand: .15, f: 3 } },
      { say: 1, pre: .2, post: .4, mood: 'ok', go() { hob.watch(v(.6, 28.8, -27.9)); }, ...duo(H, .5, 1.8, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 3)]] },
      { say: 2, pre: .5, post: .8, light: [glow('derek', -.7, 1.4, 1.3, .3)], each: t => { S().derek.look = .8 * sm(.6, 1.6, t) * (1 - sm(3.2, 4, t)); }, cam: { at: fore('derek', -.5, 1.45, .92), look: ['derek', 0, -.08, 0], to: { at: fore('derek', -.42, 1.2, .92) }, ease: 'lin', mm: 48, hand: .12, f: 2.8 } },
      { t: 1.9, light: [lamp(-1.1, 1.3, .1, 1.2)], go() { K.G.done.add('teapot'); hob.pside = 1; /* the board's nose, and the teapot on it, is on his right now */ }, cam: { at: ['pot', -1.0, .10, .7], look: ['pot', 0, -.12, 0], to: { at: ['pot', -.75, .04, .55] }, ease: 'io', mm: 50, hand: .15, f: 3, focus: 'pot' } },
      { say: 3, pre: .3, post: .5, light: [glow('derek', .7, 1.4, 1.3, .3)], go() { Object.assign(S().derek, { look: -.25, bow: .25, mood: 'wide' }); }, cam: { at: fore('derek', .30, 1.3, .92), look: ['derek', 0, -.06, 0], mm: 48, hand: .12, f: 2.8 } },
      { say: 4, pre: .3, post: .5, go() { S().derek.bow = 0; }, cam: { at: before(-.42, 1.7, -.02), look: ['hob', 0, -.10, 0], to: { at: before(-.36, 1.5, -.02) }, ease: 'lin', mm: 46, hand: .15, f: 3 } },
      { say: 5, pre: .9, post: 1.1, light: [glow('derek', -.7, 1.4, 1.3, .3)], go() { S().derek.mood = ''; }, cam: { at: fore('derek', -.36, 1.35, .94), look: ['derek', 0, -.08, 0], to: { at: fore('derek', -.28, 1.0, .94) }, ease: 'lin', mm: 50, hand: .1, f: 2.6 } },
      { say: 6, pre: .3, post: .3, mood: 'wide', ...duo(H, -.48, 1.7, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 4)]] },
      { say: 7, pre: .3, post: .3, go() { hob.watch(v(0, 31, 0)); }, cam: { at: before(PI - .5, 1.7, .42), look: [0, 31.4, -8], to: { at: before(PI - .44, 1.4, .5) }, ease: 'io', mm: 30, hand: .15, f: 8 }, light: [] },
      { say: 8, pre: .4, post: .8, light: [glow('derek', .7, 1.4, 1.3, .3)], go() { S().derek.mood = 'low'; hob.watch(v(.6, 28.8, -27.9)); }, cam: { at: fore('derek', .42, 1.6, .98), look: ['derek', 0, -.10, 0], to: { at: fore('derek', .32, 1.3, .95) }, ease: 'lin', mm: 46, hand: .15, f: 3 } },
      { t: 2.6, light: [], go() { S().derek.yaw = 0; S().derek.hurry = .3; hob.watch(null); K.music('calm'); }, each(t, dt) { S().derek.p.z += dt * min(1.1, t * 1.4); }, cam: { at: before(PI - .5, 3.4, .5), look: ['hob', 0, 0, 0], to: {}, wait: .9, mm: 30, hand: .2, f: 6, play: 1 } },
    ],
    end() { hob.watch(null); S().derek = null; K.G.quiet = false; },
  };
  // ---- the last layer is off. It is very quiet
  const HX = 0, HZ = 4.1, CZ = 1.3, PZ = 2.75;
  const stage = () => { const s = S(); s.crab = { p: v(0, GY, CZ), yaw: 0, curl: 1, shut: 1, ride: true, mood: 'low' }; s.derek = { p: v(-1.55, GY, .75), yaw: .55, look: 0, mood: 'low' }; };
  const pot = o => Object.assign(S().pot ??= { p: v(0, GY, PZ), yaw: .9, lid: 0 }, o), crab = o => Object.assign(S().crab, o);
  const near = (n, x, y, z) => ({ at: [n, x, y, z], col: WARM, r: 4, k: .55 });
  const ending = {
    lines: LINES.ending, light: [lamp(.6, 1.8, .5, .9)],
    start() { K.G.quiet = true; K.music(null); K.own.go.stowe?.()?.show(false); stage(); put(HX, GY + .02, HZ + 1.3, PI); hob.on = true; hob.watch(v(0, 28.6, CZ)); },
    shots: [
      { t: 4.6, light: [{ at: [2.2, 31.4, 5.2], col: WARM, r: 14, k: 1.2 }, { at: [1.6, 30.6, 7.2], col: WARM, r: 7, k: .6 }], cam: { at: [5.6, 33.5, 9.5], look: [0, 28.8, 1.6], to: { at: [3.4, 30.0, 6.4], look: [0, 28.6, 2] }, ease: 'io', mm: 28, hand: .08, f: 7 }, do: [[1.2, () => walk(HX, GY, HZ, 1.0, PI)]] },
      { say: 0, pre: .6, post: .9, light: [near('small', .9, .7, 1.0)], go() { stay(); put(HX, GY + .02, HZ, PI); }, cam: { at: ['small', .55, .16, 1.7], look: ['small', 0, .02, 0], to: { at: ['small', .42, .12, 1.4] }, ease: 'lin', mm: 48, hand: .1, f: 2.8 } },
      { t: 3.2, light: [near('small', 1.0, .8, 2.2)], go() { hob.play('give', 1.4); }, do: [[1.0, () => { pot({}); K.G.done.add('given'); snd('tink', v(0, GY, PZ), .6); }]], cam: { at: [2.2, 28.75, 3.6], look: [0, 28.45, 2.5], to: { at: [1.9, 28.6, 3.4], look: [0, 28.35, 2.4] }, ease: 'io', mm: 34, hand: .1, f: 4 } },
      { say: 1, pre: .3, post: .5, mood: 'ok', cam: { at: before(.40, 1.7, -.04), look: ['hob', 0, -.10, 0], to: { at: before(.34, 1.5, -.04) }, ease: 'lin', mm: 46, hand: .12, f: 3 } },
      { t: 3.4, light: [near('small', .9, .7, 1.0)], each: t => crab({ shut: 1 - sm(.6, 1.5, t), curl: 1 - .55 * sm(1.6, 3.0, t), mood: t > 1.4 ? 'wide' : 'low' }), cam: { at: ['small', .28, .08, 1.35], look: ['small', 0, .05, 0], to: { at: ['small', .22, .06, 1.1] }, ease: 'lin', mm: 54, hand: .08, f: 2.6 } },
      { say: 2, pre: .8, cut: .42, light: [near('small', .9, .7, 1.0)], go() { crab({ shut: 0, curl: .45, look: 0 }); }, cam: { at: ['small', -.5, .14, 1.4], look: ['small', 0, .02, 0], to: { at: ['small', -.42, .10, 1.2] }, ease: 'lin', mm: 50, hand: .1, f: 2.8 } },
      { on: 1, post: 1.1, light: [{ at: [.9, 29.1, 3.5], col: WARM, r: 3, k: 1 }], cam: { at: [1.05, 28.62, 3.45], look: ['pot', .12, 0, 0], to: { at: [.85, 28.52, 3.3] }, ease: 'io', mm: 54, hand: .08, f: 3 } },
      { say: 3, pre: .2, post: .3, ...duo(H, .48, 1.75, { col: WARM }) },
      // he takes it off his chain, and it goes on
      { t: 4.6, light: [{ at: [.9, 29.2, 3.4], col: WARM, r: 3.4, k: 1.1 }], go() { crab({ p: v(0, GY, CZ + .28) }); pot({ lid: 1, lift: 2.2 }); }, each: t => { crab({ hand: sm(.2, 1.2, t) * (1 - sm(3.4, 4.2, t)) }); pot({ lift: .95 * (1 - sm(.6, 2.7, t)) + .012 * sin(t * 30) * (t > 2.2 && t < 2.7 ? 1 : 0) }); }, do: [[2.72, () => snd('tink', v(0, GY, PZ))]], cam: { at: [1.35, 28.85, 3.7], look: [0, 28.42, 2.5], to: { at: [1.0, 28.6, 3.35], look: ['pot', 0, .02, 0] }, ease: 'io', mm: 46, hand: .08, f: 3.4 } },
      { say: 4, pre: .9, post: 1.4, light: [near('small', .9, .7, 1.0)], go() { crab({ hand: 0, curl: .3, mood: 'glad' }); }, cam: { at: ['small', .36, .10, 1.2], look: ['small', 0, .04, 0], to: { at: ['small', .28, .08, 1.0] }, ease: 'lin', mm: 54, hand: .08, f: 2.6 } },
      // he tries. Lid off, round to the back, and in with him; and again; and then he stands beside it
      { t: 5.2, light: [near('pot', 1.0, 1.0, .9)], go() { crab({ p: v(0, GY, CZ + .28), yaw: 0, curl: 0, mood: '', ride: false }); snd('tink', v(0, GY, PZ), .4); pot({ lid: 0 }); }, each(t) { const u = sm(.4, 1.9, t), w = sm(2.0, 2.8, t), q = sm(3.0, 4.0, t); crab({ p: v(-.75 * u * (1 - w), GY + .40 * w, CZ + .28 + (PZ - CZ - .28) * u), yaw: PI * .9 * sm(1.2, 2.1, t), pitch: -.42 * w + .10 * sin(t * 9) * q, curl: .5 * q, ride: w > 0, tuck: 1 - .45 * w }); pot({ roll: .05 * sin(t * 11) * q }); if (t > 3 && t % .6 < .02) snd('squeak', v(0, GY, PZ), .3); }, cam: { at: [2.7, 29.1, 4.6], look: [0, 28.6, 2.5], to: { at: [2.3, 28.9, 4.3], look: [0, 28.65, 2.6] }, ease: 'io', mm: 34, hand: .08, f: 5 } },
      { t: 2.4, mood: 'low', go() { hob.watch(v(0, 28.8, PZ)); }, ...duo(H, -.44, 1.75, { col: WARM }) },
      { t: 3.6, light: [near('pot', 1.0, 1.0, .9)], each(t) { const w = 1 - sm(.7, 1.5, t); crab({ p: v(.62 * (1 - w), GY + .40 * w, PZ + .10 * (1 - w) - .35 * (1 - w)), yaw: PI * .9 - 1.9 * sm(.8, 1.9, t), pitch: -.42 * w, curl: .5 + .1 * sin(t * 2), ride: true, tuck: 1 - .45 * w, mood: 'low' }); pot({ roll: 0, yaw: .9 }); }, cam: { at: [2.4, 28.95, 4.4], look: [.2, 28.6, 2.6], to: { at: [2.0, 28.75, 4.2] }, ease: 'io', mm: 36, hand: .06, f: 5 } },
      { say: 5, pre: 1.2, post: .6, light: [near('small', .7, .7, 1.0)], go() { crab({ curl: .25, look: .3 }); }, cam: { at: ['small', .1, .06, 1.35], look: ['small', 0, .02, 0], to: { at: ['small', .06, .04, 1.1] }, ease: 'lin', mm: 54, hand: .06, f: 2.6 } },
      { say: 6, pre: .9, post: 1.9, light: [glow('derek', .7, 1.4, 1.2, .3)], go() { Object.assign(S().derek, { p: v(-.55, GY, 1.75), yaw: .9 }); }, cam: { at: [1.9, 28.95, 4.6], look: [.05, 28.62, 2.2], to: { at: [1.6, 28.85, 4.3] }, ease: 'lin', mm: 42, hand: .06, f: 5, focus: 'derek' } },
      // and then he takes the other thing off his chain
      { say: 7, pre: 1.3, post: .5, light: [near('small', .7, .7, 1.0)], go() { crab({ p: v(.35, GY, PZ - .1), yaw: .05, curl: .1, look: 0, mood: '', pitch: 0, ride: true }); S().key.on = true; hob.watch(v(.35, 28.6, PZ)); }, each: t => { const k = sm(.2, 1.2, t); crab({ hand: k }); S().key.p.set(.35 + .30, GY + .42 + .10 * k, PZ + .30 + .12 * k); S().key.q.setFromEuler(new THREE.Euler(0, sin(t * 1.7) * .5, sin(t * 2.3) * .08)); }, cam: { at: [1.75, 28.75, 4.2], look: [.42, 28.62, 2.9], to: { at: [1.4, 28.7, 3.95] }, ease: 'io', mm: 44, hand: .08, f: 3.4, focus: 'key' } },
      { say: 8, pre: .3, post: 1.2, mood: 'ok', ...duo(H, .46, 1.65, { col: WARM }), do: [[.05, () => hob.clock.set('happy', 5)]] },
    ],
    end() { stay(); hob.watch(null); K.G.done.add('given'); },
  };
  // ---- and then the cup on the table begins to slide
  const tilt = (a, b, t) => .16 * sm(a, b, t), M = [20.6, GY, 11.6];
  const tipping = {
    lines: LINES.tipping, light: [lamp(.6, 1.8, .5, 1)],
    start() { const s = S(); K.G.quiet = true; K.music('fight'); if (!s.crab) stage(); K.G.done.add('given'); s.crab = { p: v(.35, GY, PZ - .1), yaw: .05, ride: true, curl: .1 }; s.derek = { p: v(-.9, GY, 1.9), yaw: .6 }; pot({ p: v(-.35, GY, PZ + .2), lid: 1, lift: 0, roll: 0 }); s.key.on = true; s.key.p.set(.65, GY + .5, PZ + .42); s.key.q.identity(); put(HX, GY + .02, HZ, PI); hob.watch(null); s.tip = 0; s.rise = 0; },
    step(dt) { const s = S(); s.t = (s.t || 0) + dt; },
    shots: [
      { t: 2.6, light: [], go() { snd('beam', v(0, 20, 0)); }, each: t => { K.cam.shake = max(K.cam.shake, .35 * sm(.3, .9, t)); }, cam: { at: [9, 34, 14], look: [0, 30, 0], to: { at: [8, 33.4, 13] }, ease: 'lin', mm: 24, hand: .4, f: 10, roll: t => tilt(.4, 2.4, t) } },
      { say: 0, pre: .1, post: .2, mood: 'wide', cam: { at: before(.45, 1.7, -.02), look: ['hob', 0, -.08, 0], mm: 40, hand: .5, f: 3, roll: () => .15 }, do: [[.1, () => hob.clock.set('panic', 2)]] },
      { say: 1, pre: .1, cut: .5, light: [glow('derek', .7, 1.4, 1.2, .3)], go() { Object.assign(S().derek, { hurry: 1, mood: 'wide' }); }, cam: { at: fore('derek', .45, 1.5, .96), look: ['derek', 0, -.08, 0], mm: 42, hand: .5, f: 3, roll: () => -.12 } },
      // down in the belly the beam is on, and one thing after the other comes up in it
      { on: 1, t: 3.4, post: .5, light: [{ at: [30, 16, 16], col: WARM, r: 60, k: 14 }, { at: [0, -2, 0], col: COOL, r: 50, k: 16 }], go() { S().rise = 1; snd('beam', v(0, 0, 0)); }, cam: { at: [47, 17, 30], look: [0, 4, 0], to: { at: [42, 15, 26], look: [0, 10, 0] }, ease: 'io', mm: 24, hand: .4, f: 12, roll: () => .10 } },
      { say: 2, pre: .1, post: .15, light: [near('small', .7, .7, 1.0)], go() { crab({ curl: 0, mood: 'cross', look: -.6 }); }, cam: { at: ['small', .5, .12, 1.4], look: ['small', 0, .02, 0], mm: 44, hand: .5, f: 3, roll: () => .13 } },
      { say: 3, pre: .2, post: .6, light: [glow('derek', -.7, 1.4, 1.2, .3)], go() { Object.assign(S().derek, { hurry: .3, mood: 'low', look: .5 }); }, cam: { at: fore('derek', -.35, 1.25, .92), look: ['derek', 0, -.06, 0], to: { at: fore('derek', -.3, 1.05, .92) }, ease: 'lin', mm: 48, hand: .35, f: 2.8, roll: () => -.10 } },
      // the key: out of his claw, over the floor, faster and faster
      { say: 4, pre: 1.0, post: .1, light: [{ at: ['key', .5, 1.2, .5], col: WARM, r: 4, k: 1.3 }], go() { crab({ hand: 0, mood: 'wide' }); snd('tink', v(1, GY, 3)); }, each: t => { const u = max(0, t - .35), k = min(1, u * u * .10), s = S().key; s.p.set(.65 + (M[0] - .65) * k, GY + .03 + max(0, .5 - t * t * 5), PZ + .42 + (M[2] - PZ - .42) * k); s.q.setFromEuler(new THREE.Euler(PI / 2 * sm(0, .3, t), 0, u * 3.2)); if (u > 0 && u % .4 < .02) snd('tink', s.p, .4); }, cam: { at: ['key', -1.6, .55, -1.0], look: ['key', 0, .04, 0], to: { at: ['key', -1.1, .35, -.7] }, ease: 'lin', mm: 30, hand: .35, f: 4, roll: () => .16, focus: 'key' } },
      { t: 3.0, light: [{ at: [19.2, 29.6, 10.2], col: WARM, r: 5, k: 1.2 }], go() { S().key.k = 1.5; }, each: t => { const s = S().key, k = 1 - sm(0, .8, t) * 1.0; s.p.set(M[0] - 3.4 * k * .87, GY + .03, M[2] - 3.4 * k * .49); s.q.setFromEuler(new THREE.Euler(PI / 2, 0, 11 + t * 4)); if (t > .85) s.on = false; if (t > 1.1) K.cam.shake = max(K.cam.shake, .5 * (1 - sm(2.2, 3, t))); }, do: [[.8, () => snd('clack', v(...M))], [1.1, () => { snd('boltlock', v(...M)); snd('slam', v(...M)); K.cam.hit(1); K.fx.sparks(v(M[0] - .6, GY + .6, M[2] - .3), 34, '#ffd27a', 7); }], [1.9, () => { snd('gong', v(...M)); K.fx.sparks(v(M[0] - .4, GY + 1.6, M[2] - .2), 18, '#ffb050', 6); }]], cam: { at: [16.4, 28.9, 11.6], look: [20.9, 29.0, 11.8], to: { at: [17.2, 28.7, 11.4] }, ease: 'io', mm: 30, hand: .3, f: 5, roll: () => .12 } },
      { say: 5, pre: .3, cut: .5, light: [], go() { S().loose = 0; hob.watch(v(.6, 29, -26)); snd('crumple', v(40, 44, -50)); }, cam: { at: [1.6, 29.1, 6.6], look: [.6, 29.3, -20], mm: 34, hand: .45, f: 8, roll: () => .10 }, off: 1 },
      { on: 1, t: 2.8, post: .3, light: [], each: t => { S().loose = t; }, cam: { at: [34, 60, -38], look: [50, 47, -68], to: { at: [33, 59, -37], look: [55, 41, -72] }, ease: 'io', mm: 28, hand: .4, f: 12, roll: () => .08 } },
      { say: 6, pre: .2, post: .3, light: [near('small', .7, .7, 1.0)], go() { crab({ curl: .8, mood: 'wide', look: 0 }); }, cam: { at: ['small', .4, .12, 1.35], look: ['small', 0, .02, 0], mm: 46, hand: .4, f: 3, roll: () => .11 } },
      { say: 7, pre: .3, post: .3, mood: 'ok', go() { S().box = { p: v(.35, GY, PZ + .25), yaw: .05 }; crab({ s: .44, p: v(.35, GY - .10, PZ - 9) }); hob.watch(v(.35, 28.4, PZ)); }, cam: { at: before(-.40, 1.75, -.06), look: ['hob', 0, -.12, 0], mm: 42, hand: .4, f: 3, roll: () => -.08 }, do: [[.4, () => { hob.play('give', 1.2); snd('clack', H().pos); }]] },
      { t: 2.4, light: [{ at: [1.2, 29.3, 4.0], col: WARM, r: 4, k: 1.2 }], go() { crab({ p: v(.35, GY + .02, PZ + .22), yaw: .05, curl: .55, tuck: .55, mood: 'glad' }); snd('land', v(.35, GY, PZ), .5); }, cam: { at: [1.7, 28.95, 4.5], look: [.35, 28.45, 2.95], to: { at: [1.45, 28.8, 4.25] }, ease: 'io', mm: 42, hand: .35, f: 4, roll: () => .08 } },
      { say: 8, pre: .6, post: 2.6, mood: 'wide', go() { hob.watch(null); K.music(null); hob.clock.time = '0:02'; }, ...duo(H, .30, 1.35, { mm: 56, f: 2.8, col: WARM, hand: .3 }), do: [0, 1, 2, 3, 4, 5].map(i => [.2 + i, () => snd('tick', H().pos)]) },
    ],
    end() { stay(); hob.watch(null); const s = S(); s.rise = 0; s.box = null; s.loose = undefined; s.crab = s.derek = s.pot = null; s.key.on = false; K.G.quiet = false; },
  };
  return { arrive, coats, derek, ending, tipping };
};
