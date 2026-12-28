// The scenes of the great ship that belong to nobody else's part: they arrive, somebody opens a door, he waits for them before the glass hall, and the two scenes after the last fight. What the words mean: src/film.js
import * as THREE from 'three'; import { duo } from '../../film.js'; import { LINES } from '../ship_story.js'; import { curve } from '../../gfx/pose.js'; import { loose, HOME, RAIL } from './loose.js'; import { MID, SIZE } from '../../gfx/tin.js'; import { SMALL } from './cast.js';
export default K => {
  const { act, snd, v, sm, hob } = K, { sin, cos, PI, min, max, random } = Math, H = () => K.G.hero, cast = () => K.own.go.cast(), S = () => cast().S, WARM = '#ffd9a0', COOL = '#bcd0ff';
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
      // the door opens and nobody seems to be there; one has to look lower down. This is the first time that anybody sees him
      { t: 3.2, light: [{ at: [54.6, 12.2, 65.8], col: WARM, r: 5, k: 1.3 }], go() { K.G.open('coats'); snd('door', v(DX, FY + 2, DZ)); hob.watch(v(58, FY + 2.6, DZ)); S().derek = { p: v(57.7, FY, DZ), yaw: -PI / 2, look: 0, bow: 0 }; }, cam: { at: before(PI - .5, 1.5, .28), look: [57.6, 13.4, 67], to: { at: before(PI - .42, 1.2, .2), look: [57.6, 10.9, 67] }, wait: 1.7, d: 1.0, ease: 'io', mm: 36, hand: .15, f: 5 }, do: [[2.0, () => hob.watch(v(57.7, FY + .9, DZ))]] },
      { t: 3.4, light: [glow('derek', .7, 1.4, 1.3, .6)], each: t => { S().derek.bow = sm(1.7, 2.3, t) * (1 - sm(2.6, 3.2, t)) * .6; }, cam: { at: fore('derek', .5, 1.5, .45), look: ['derek', 0, -.55, 0], to: { at: fore('derek', .32, 1.75, .92), look: ['derek', 0, -.02, 0] }, wait: .2, d: 1.5, ease: 'io', mm: 36, hand: .12, f: 3 } },
      { say: 3, pre: .1, post: .3, mood: 'ok', ...duo(H, -.5, 1.75, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 3)]] },
      { say: 4, off: 1, pre: .2, post: .2, go() { S().derek.bow = 0; }, each: t => { S().derek.look = -.9 * sm(.2, .8, t); }, light: [glow('derek', .7, 1.4, 1.3, .5)], cam: { at: fore('derek', .35, 1.6, .98), look: ['derek', 0, -.10, 0], to: { at: fore('derek', .28, 1.35, .95) }, ease: 'lin', mm: 44, hand: .15, f: 3 } },
      { say: 5, pre: .3, cut: .8, light: [glow('derek', .7, 1.4, 1.3, .5)], cam: { at: fore('derek', .28, 1.35, .95), look: ['derek', 0, -.08, 0], mm: 44, hand: .15, f: 3 } },
      { on: 1, t: 2.6, light: [{ at: [57.4, 12.4, 65.4], col: WARM, r: 5, k: 1 }], go() { const d = S().derek; d.yaw = PI / 2; d.look = 0; d.hurry = .4; }, each(t, dt) { S().derek.p.x += dt * min(1.15, t * 1.6); S().derek.p.z -= dt * .25 * t; }, cam: { at: before(PI - .42, 1.2, .2), look: ['derek', 0, -.1, 0], mm: 32, hand: .15, f: 5, focus: 'derek' } },
      { say: 6, pre: .2, post: .4, go() { S().derek = null; }, ...duo(H, .45, 1.6, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 4)], [.5, () => hob.play('nod', 1)]] },
      { say: 7, pre: .2, post: .7, cam: { at: before(-.40, 1.7, -.02), look: ['hob', 0, -.10, 0], to: { at: before(-.34, 1.5, -.02) }, ease: 'lin', mm: 46, hand: .15, f: 3 } },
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
      { say: 2, pre: .4, post: .8, light: [glow('derek', .7, 1.4, 1.3, .3)], cam: { at: fore('derek', .34, 1.45, .94), look: ['derek', 0, -.06, 0], to: { at: fore('derek', .26, 1.2, .93) }, ease: 'lin', mm: 46, hand: .12, f: 2.8 } },
      { say: 3, pre: .5, post: .4, go() { S().derek.bow = 0; }, cam: { at: before(-.44, 1.7, -.02), look: ['hob', 0, -.10, 0], to: { at: before(-.36, 1.45, -.02) }, ease: 'lin', mm: 46, hand: .15, f: 3 } },
      { say: 4, pre: .4, post: .5, light: [glow('derek', -.7, 1.4, 1.3, .3)], each: t => { S().derek.bow = .3 * sm(.2, .7, t) * (1 - sm(1.1, 1.6, t)); }, cam: { at: fore('derek', -.46, 1.45, .94), look: ['derek', 0, -.08, 0], to: { at: fore('derek', -.38, 1.25, .93) }, ease: 'lin', mm: 48, hand: .12, f: 2.8 } },
      { say: 5, pre: .4, post: .5, mood: 'ok', cam: { at: before(.42, 1.6, -.02), look: ['hob', 0, -.10, 0], to: { at: before(.34, 1.35, -.02) }, ease: 'lin', mm: 48, hand: .12, f: 3 }, do: [[1.4, () => hob.play('nod', 1)]] },
      // it takes him a moment
      { say: 6, pre: 1.3, post: 1.2, light: [glow('derek', .7, 1.4, 1.3, .35)], go() { S().derek.bow = 0; S().derek.mood = 'wide'; }, each: t => { if (t > 1.2) S().derek.mood = ''; S().derek.bow = .35 * sm(3.2, 3.8, t); }, cam: { at: fore('derek', .30, 1.3, .93), look: ['derek', 0, -.06, 0], to: { at: fore('derek', .22, 1.0, .93) }, ease: 'lin', mm: 48, hand: .1, f: 2.6 } },
      { say: 7, pre: .3, post: .3, mood: 'ok', go() { S().derek.bow = 0; }, ...duo(H, -.48, 1.7, { col: WARM }) },
      { say: 8, pre: .8, post: 1.0, light: [glow('derek', .7, 1.4, 1.3, .3)], cam: { at: fore('derek', .34, 1.35, .94), look: ['derek', 0, -.07, 0], to: { at: fore('derek', .24, 1.0, .93) }, ease: 'lin', mm: 50, hand: .1, f: 2.6 } },
      { say: 9, pre: .5, post: .8, light: [glow('derek', -.7, 1.4, 1.3, .3)], go() { hob.pside = 1; /* the board's nose, and the teapot on it, is on his right from now on: turned here, where nobody sees it */ }, each: t => { S().derek.look = .8 * sm(.6, 1.6, t) * (1 - sm(3.2, 4, t)); }, cam: { at: fore('derek', -.5, 1.45, .92), look: ['derek', 0, -.08, 0], to: { at: fore('derek', -.42, 1.2, .92) }, ease: 'lin', mm: 48, hand: .12, f: 2.8 } },
      { t: 1.9, light: [lamp(-1.1, 1.3, .1, 1.2)], go() { K.G.done.add('teapot'); }, cam: { at: ['pot', -1.0, .10, .7], look: ['pot', 0, -.12, 0], to: { at: ['pot', -.75, .04, .55] }, ease: 'io', mm: 50, hand: .15, f: 3, focus: 'pot' } },
      { say: 10, pre: .3, post: .5, light: [glow('derek', .7, 1.4, 1.3, .3)], go() { Object.assign(S().derek, { look: -.25, bow: .25, mood: 'wide' }); }, cam: { at: fore('derek', .30, 1.3, .92), look: ['derek', 0, -.06, 0], mm: 48, hand: .12, f: 2.8 } },
      { say: 11, pre: .3, post: .5, go() { S().derek.bow = 0; }, cam: { at: before(-.42, 1.7, -.02), look: ['hob', 0, -.10, 0], to: { at: before(-.36, 1.5, -.02) }, ease: 'lin', mm: 46, hand: .15, f: 3 } },
      { say: 12, pre: .9, post: 1.1, light: [glow('derek', -.7, 1.4, 1.3, .3)], go() { S().derek.mood = ''; }, cam: { at: fore('derek', -.36, 1.35, .94), look: ['derek', 0, -.08, 0], to: { at: fore('derek', -.28, 1.0, .94) }, ease: 'lin', mm: 50, hand: .1, f: 2.6 } },
      { say: 13, pre: .3, post: .3, mood: 'wide', ...duo(H, -.48, 1.7, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 4)]] },
      { say: 14, pre: .3, post: .3, go() { hob.watch(v(0, 31, 0)); }, cam: { at: before(PI - .5, 2.9, .12), look: [0, 30.4, -14], to: { at: before(PI - .44, 2.6, .2) }, ease: 'io', mm: 30, hand: .15, f: 8 }, light: [] },
      { say: 15, pre: .4, post: .8, light: [glow('derek', .7, 1.4, 1.3, .3)], go() { S().derek.mood = 'low'; hob.watch(v(.6, 28.8, -27.9)); }, cam: { at: fore('derek', .42, 1.6, .98), look: ['derek', 0, -.10, 0], to: { at: fore('derek', .32, 1.3, .95) }, ease: 'lin', mm: 46, hand: .15, f: 3 } },
      // along the rim and out of the picture, he does not go in with them
      { t: 2.6, light: [], go() { Object.assign(S().derek, { yaw: PI / 2, look: 0, hurry: .4, mood: '' }); hob.watch(null); K.music('calm'); }, each(t, dt) { S().derek.p.x += dt * min(1.8, t * 1.8); }, cam: { at: before(PI - .5, 3.0, .35), look: ['hob', .2, .1, 0], mm: 36, hand: .2, f: 6 } },
      { t: 1.4, light: [], go() { S().derek = null; }, cam: { at: before(PI - .5, 3.0, .35), look: ['hob', 0, 0, 0], to: {}, mm: 30, hand: .2, f: 6, play: 1 } },
    ],
    end() { hob.watch(null); S().derek = null; K.G.quiet = false; },
  };
  // ---- the last layer is off. It is very quiet
  // where everybody stands: Hob, Mr Stowe at first and at last, the pot (its spout points along x), the tip of a claw when it holds the lid's knob over the pot, and Derek, who comes closer
  const HX = 0, HZ = 4.1, CZ = 1.3, PZ = 2.75, KNOB = v(0, GY + .312, PZ), STAND = [.85, 3.05, -.62], NIGH = [-.75, 1.95, .60], AFAR = [-1.55, .75, .55];
  // his last two things: the lid in his left claw and the key in his right one, both close to his chest
  const hugL = () => ({ l: [.10, .70, .42], e: [.4, -1, 0], f: [.75, -.3, 0], k: 1, arc: .10 }), hugR = () => ({ l: [-.13, .74, .40], e: [.4, -1, 0], f: [.35, -.35, 0], k: 1 });
  const stage = () => { const s = S(); s.crab = { p: v(0, GY, CZ), yaw: 0, curl: 1, shut: 1, mood: 'low', L: hugL(), R: hugR() }; s.lid = 'L'; Object.assign(s.key, { on: true, held: 'R', turn: 0 }); s.derek = { p: v(AFAR[0], GY, AFAR[1]), yaw: AFAR[2], look: 0, mood: 'low' }; };
  const pot = o => Object.assign(S().pot ??= { p: v(0, GY, PZ), yaw: 0, lid: 0 }, o), crab = o => Object.assign(S().crab, o), claw = (n, o) => Object.assign(S().crab[n], o);
  // he is at a place, and on his way along one: rows of [second, x, z, yaw]
  const at = ([x, z, yaw]) => { S().crab.p.set(x, GY, z); S().crab.yaw = yaw; }, way = rows => { const f = curve(rows), o = []; return t => { f(min(t, rows.at(-1)[0]), o); at(o); }; };
  const near = (n, x, y, z) => ({ at: [n, x, y, z], col: WARM, r: 4, k: .55 }), glide = t => { const d = S().derek, k = sm(0, 1, t); d.p.set(AFAR[0] + (NIGH[0] - AFAR[0]) * k, GY, AFAR[1] + (NIGH[1] - AFAR[1]) * k); d.yaw = AFAR[2] + (NIGH[2] - AFAR[2]) * k; };
  const W1 = way([[.6, 0, CZ, 0], [1.5, 0, 1.78, 0], [2.5, 0, 2.28, 0]]), W2 = way([[.6, 0, 2.28, 0], [1.4, .42, 2.12, .35], [2.4, .92, 2.55, .1], [3.3, STAND[0], STAND[1], STAND[2]]]);
  // Hob holds the pot in both hands, or lets go of it
  const hands = () => { const h = H(), p = S().pot.p, y = h.yaw; for (const [n, x] of [['L', 1], ['R', -1]]) hob.reach(v(p.x + cos(y) * .17 * x, p.y + .16, p.z - sin(y) * .17 * x), n); };
  const ending = {
    lines: LINES.ending, light: [lamp(.6, 1.8, .5, .9)],
    start() { K.G.quiet = true; K.music(null); K.own.go.stowe?.()?.show(false); stage(); put(HX, GY + .02, HZ + 1.3, PI); hob.on = true; hob.watch(v(0, 28.6, CZ)); },
    shots: [
      { t: 4.6, light: [{ at: [2.2, 31.4, 5.2], col: WARM, r: 14, k: 1.2 }, { at: [1.6, 30.6, 7.2], col: WARM, r: 7, k: .6 }], cam: { at: [5.6, 33.5, 9.5], look: [0, 28.8, 1.6], to: { at: [3.4, 30.0, 6.4], look: [0, 28.6, 2] }, ease: 'io', mm: 28, hand: .08, f: 7 }, do: [[1.2, () => walk(HX, GY, HZ, 1.0, PI)]] },
      { say: 0, pre: .6, post: .9, light: [near('small', .9, .7, 1.0)], go() { stay(); put(HX, GY + .02, HZ, PI); }, cam: { at: ['small', -.40, .16, 1.7], look: ['small', 0, .02, 0], to: { at: ['small', -.32, .12, 1.4] }, ease: 'lin', mm: 48, hand: .1, f: 2.8 } },
      // Hob comes with the pot in both hands, crouches, and sets it down
      { t: 5.0, light: [near('pot', 1.3, 1.0, .1), near('small', 1.0, .8, .6)], go() { pot({ p: v(HX, GY + .62, HZ - .47) }); walk(HX, GY, 3.22, .9, PI); hob.watch(KNOB); }, each(t, dt) { const h = H(); if (t < 2.5) { h.crouch = t > 1.0; S().pot.p.set(h.pos.x, GY + .62 * (1 - sm(1.05, 2.15, t)), h.pos.z - .47); if (t > .9) S().pot.p.z += (PZ - S().pot.p.z) * sm(1.1, 2.1, t); hands(); } else { h.crouch = t < 2.75; hob.reach(null); S().pot.p.set(0, GY, PZ); if (t > 3.2) { act.walk = null; const u = min(HZ, h.pos.z + dt * .8 * sm(3.2, 3.6, t)); h.vel.set(0, 0, u < HZ ? .8 : 0); h.pos.z = u; } } }, do: [[2.15, () => { K.G.done.add('given'); snd('tink', v(0, GY, PZ), .6); }], [3.0, () => hob.watch(v(0, 28.8, CZ))]], cam: { at: [3.3, 28.80, 3.0], look: [0, 28.58, 2.85], to: { at: [3.0, 28.66, 3.1], look: [0, 28.55, 2.9] }, ease: 'io', mm: 30, hand: .1, f: 5, focus: 'pot' } },
      { say: 1, pre: .3, post: .5, mood: 'ok', go() { const h = H(); h.crouch = false; hob.reach(null); stay(); put(HX, GY + .02, HZ, PI); }, cam: { at: before(.40, 1.7, -.04), look: ['hob', 0, -.10, 0], to: { at: before(.34, 1.5, -.04) }, ease: 'lin', mm: 46, hand: .12, f: 3 } },
      { t: 3.4, light: [near('small', .9, .7, 1.0)], each: t => crab({ shut: 1 - sm(.6, 1.5, t), curl: 1 - .55 * sm(1.6, 3.0, t), mood: t > 1.4 ? 'wide' : 'low' }), cam: { at: ['small', .28, .08, 1.35], look: ['small', 0, .05, 0], to: { at: ['small', .22, .06, 1.1] }, ease: 'lin', mm: 54, hand: .08, f: 2.6 } },
      { say: 2, pre: .8, cut: .42, light: [near('small', .9, .7, 1.0)], go() { crab({ shut: 0, curl: .45, look: 0 }); }, cam: { at: ['small', -.5, .14, 1.4], look: ['small', 0, .02, 0], to: { at: ['small', -.42, .10, 1.2] }, ease: 'lin', mm: 50, hand: .1, f: 2.8 } },
      { on: 1, post: 1.1, light: [{ at: [.9, 29.1, 3.5], col: WARM, r: 3, k: 1 }], cam: { at: [1.05, 28.62, 3.45], look: ['pot', .14, -.03, 0], to: { at: [.80, 28.50, 3.25], look: ['pot', .20, -.05, 0] }, ease: 'io', mm: 54, hand: .08, f: 3 } },
      { say: 3, pre: .2, post: .3, ...duo(H, .48, 1.75, { col: WARM }) },
      // he looks at the lid he has kept for so long, brings it to the pot, and sets it on
      { t: 6.8, light: [{ at: [1.0, 29.2, 3.2], col: WARM, r: 3.4, k: 1.1 }], go() { claw('L', { p: KNOB.clone(), m: 0 }); }, each(t) { W1(t); crab({ curl: .45 * (1 - sm(.3, 1.4, t)), nod: .26 * sm(0, .5, t) * (1 - sm(.8, 1.4, t)) + .24 * sm(2.2, 3.2, t), mood: t > 4.8 ? '' : 'low' }); claw('L', { m: sm(2.6, 4.5, t) }); if (t > 4.55) { S().lid = null; pot({ lid: 1 }); } }, do: [[4.55, () => snd('tink', v(0, GY, PZ))]], cam: { at: [2.35, 28.92, 3.6], look: [0, 28.54, 2.1], to: { at: [1.85, 28.80, 3.45], look: [.05, 28.55, 2.5] }, d: 4.8, ease: 'io', mm: 34, hand: .08, f: 3.6 } },
      { say: 4, pre: 1.0, post: 1.5, light: [near('small', .9, .7, 1.0)], go() { crab({ curl: 0, nod: .16, mood: 'glad' }); }, cam: { at: ['small', .50, .06, 1.10], look: ['small', 0, -.04, 0], to: { at: ['small', .42, .03, .95] }, ease: 'lin', mm: 50, hand: .08, f: 2.8 } },
      // the claw stays on it for a while
      { say: 5, pre: 2.4, post: .9, light: [{ at: [-1.0, 29.2, 3.6], col: WARM, r: 3.4, k: 1 }], go() { crab({ mood: 'low' }); }, each: t => crab({ nod: .26 * (1 - sm(2.2, 3.0, t)), look: -.7 * sm(2.3, 3.2, t) }), cam: { at: [-.95, 28.62, 3.95], look: [0, 28.36, 2.72], to: { at: [-.85, 28.72, 3.75], look: [0, 28.72, 2.45] }, d: 2.6, ease: 'io', mm: 40, hand: .06, f: 3 } },
      { say: 6, pre: 2.0, post: 1.9, light: [glow('derek', -.7, 1.4, 1.2, .3), near('small', -.4, .6, .9)], each: t => { glide(t / 1.9); S().derek.bow = .25 * sm(1.4, 2.0, t); }, cam: { at: [-1.75, 28.98, 4.75], look: [-.25, 28.56, 2.25], to: { at: [-1.6, 28.90, 4.5] }, ease: 'lin', mm: 43, hand: .06, f: 5, focus: 'derek' } },
      // and then the other thing he has kept: he goes to Hob and holds it out to him
      { say: 7, pre: 3.4, post: .6, light: [near('key', .6, .7, .5), near('small', .8, .6, .8)], go() { hob.watch(v(STAND[0], 28.72, STAND[1])); claw('R', { p: v(.42, GY + .60, 3.60), m: 0 }); }, each(t) { W2(t); claw('L', { m: 1 - sm(0, .8, t) }); claw('R', { m: sm(2.2, 3.4, t) }); S().key.turn = -.5 * sm(2.2, 3.4, t); crab({ look: 0, nod: .24 * sm(1.6, 2.2, t) * (1 - sm(2.8, 3.6, t)) }); }, cam: { at: [2.15, 28.92, 4.55], look: [.72, 28.64, 3.15], to: { at: [1.75, 28.80, 4.45], look: [.62, 28.66, 3.25] }, ease: 'io', mm: 42, hand: .08, f: 4, focus: 'small' } },
      { say: 8, pre: .3, post: 1.2, mood: 'ok', ...duo(H, -.46, 1.65, { col: WARM }), do: [[.05, () => hob.clock.set('happy', 5)]] },
    ],
    end() { stay(); hob.watch(null); hob.reach(null); H().crouch = false; K.G.done.add('given'); },
  };
  // ---- and then the key on its way back to Dennis begins to slide
  const tilt = (a, b, t) => .16 * sm(a, b, t), M = [20.6, GY, 11.6], FROM = v(), TURN = 2.46, INTO = [.44, 3.55];
  // where the tin is behind him and over the floor when he sits in it, and both of Hob's hands on it
  const SEAT = -MID.z * SMALL, TALL = MID.y * SMALL, hold = () => { const p = S().tin.p, y = H().yaw; for (const [n, x] of [['L', 1], ['R', -1]]) hob.reach(v(p.x + cos(y) * .10 * SIZE * SMALL * x, p.y, p.z - sin(y) * .10 * SIZE * SMALL * x), n); };
  const house = t => { S().loose = t; const o = loose(t, HO); return o; }, HO = {}, dust = (o, dz, n = 2, s = 1.1) => { for (const x of [-7, -2.5, 2.5, 7]) if (random() < .4) K.fx.puff(v(o.x + x, o.y + .1, o.z + dz), n, '#cfc4b0', s, 2.2, 1.1, 1.2); };
  // nobody is left standing in the lane when the house comes down it
  const clear = G => { const inLane = f => f.pos.y > HOME[1] - 1 && f.pos.y < HOME[1] + 5 && Math.abs(f.pos.x - HOME[0]) < 20 && Math.abs(f.pos.z - HOME[2] - 13) < 18; for (const f of G.foes) if (inLane(f)) { f.gone = true; G.emit('gone', { f }); } G.foes = G.foes.filter(f => !f.gone); };
  const tipping = {
    lines: LINES.tipping, light: [lamp(.6, 1.8, .5, 1)],
    start() { const s = S(); clear(K.G); K.G.quiet = true; K.music('fight'); stage(); K.G.done.add('given'); at(STAND); crab({ curl: 0, shut: 0, mood: '', R: { ...hugR(), p: v(.42, GY + .60, 3.60) }, L: { ...hugL(), k: 0 } }); s.lid = null; s.key.turn = -.5; s.tin = null; glide(1); s.pot = null; pot({ lid: 1 }); put(HX, GY + .02, HZ, PI); hob.watch(null); s.rise = 0; },
    shots: [
      { t: 2.6, light: [], go() { snd('beam', v(0, 20, 0)); }, each: t => { K.cam.shake = max(K.cam.shake, .35 * sm(.3, .9, t)); }, cam: { at: [9, 34, 14], look: [0, 30, 0], to: { at: [8, 33.4, 13] }, ease: 'lin', mm: 24, hand: .4, f: 10, roll: t => tilt(.4, 2.4, t) } },
      { say: 0, pre: .1, post: .2, mood: 'wide', cam: { at: before(.45, 1.7, -.02), look: ['hob', 0, -.08, 0], mm: 40, hand: .5, f: 3, roll: () => .15 }, do: [[.1, () => hob.clock.set('panic', 2)]] },
      { say: 1, pre: .1, cut: .5, light: [glow('derek', .7, 1.4, 1.2, .3)], go() { Object.assign(S().derek, { hurry: 1, mood: 'wide', bow: 0 }); }, cam: { at: fore('derek', .30, 1.35, .96), look: ['derek', 0, -.08, 0], mm: 42, hand: .5, f: 3, roll: () => -.12 } },
      // down in the belly the beam is on, and one thing after the other comes up in it
      { on: 1, t: 3.4, post: .5, light: [{ at: [30, 16, 16], col: WARM, r: 60, k: 14 }, { at: [0, -2, 0], col: COOL, r: 50, k: 16 }], go() { S().rise = 1; snd('beam', v(0, 0, 0)); }, cam: { at: [47, 17, 30], look: [0, 4, 0], to: { at: [42, 15, 26], look: [0, 10, 0] }, ease: 'io', mm: 24, hand: .4, f: 12, roll: () => .10 } },
      { say: 2, pre: .1, post: .15, light: [glow('crab', .5, 1.2, 1.3, .6)], go() { crab({ mood: 'cross', look: -.8 }); }, cam: { at: fore('crab', -.35, 1.35, .90), look: ['small', 0, -.02, 0], mm: 44, hand: .5, f: 3, roll: () => .13 } },
      { say: 3, pre: .2, post: .6, light: [glow('derek', -.7, 1.4, 1.2, .3)], go() { Object.assign(S().derek, { hurry: .3, mood: 'low' }); }, each: t => { S().derek.bow = .35 * sm(1.6, 2.3, t); }, cam: { at: fore('derek', -.35, 1.25, .92), look: ['derek', 0, -.06, 0], to: { at: fore('derek', -.3, 1.05, .92) }, ease: 'lin', mm: 48, hand: .35, f: 2.8, roll: () => -.10 } },
      // the key: out of his claw, over the floor, faster and faster
      { say: 4, pre: 1.0, post: .1, light: [{ at: ['key', .5, 1.2, .5], col: WARM, r: 4, k: 1.3 }], go() { crab({ mood: 'wide', look: 0 }); FROM.set(0, 0, 0); }, each: t => {
        const s = S().key; if (t < .30) { K.cam.shake = max(K.cam.shake, .5); return; } if (s.held) { s.held = null; FROM.copy(s.p); } const f = t - .30, u = max(0, f - .3), k = min(1, u * u * .10); s.p.set(FROM.x + (M[0] - FROM.x) * k, max(GY + .03, FROM.y - 5.5 * f * f), FROM.z + (M[2] - FROM.z) * k); s.q.setFromEuler(new THREE.Euler(PI / 2 * sm(0, .3, f), -.5, u * 3.2, 'YXZ')); claw('R', { k: 1 - sm(.35, .9, t) }); crab({ nod: .3 * sm(.3, .7, t) }); if (u > 0 && u % .4 < .02) snd('tink', s.p, .4);
      }, do: [[.62, () => snd('tink', v(.4, GY, 3.6))]], cam: { at: ['key', -2.0, .75, -1.25], look: ['key', 0, .10, 0], to: { at: ['key', -1.2, .40, -.75] }, ease: 'lin', mm: 30, hand: .35, f: 4, roll: () => .16, focus: 'key' } },
      { t: 3.0, light: [{ at: [19.2, 29.6, 10.2], col: WARM, r: 5, k: 1.2 }], go() { S().key.held = null; crab({ nod: 0 }); claw('R', { k: 0 }); }, each: t => { const s = S().key, k = 1 - sm(0, .8, t) * 1.0; s.p.set(M[0] - 3.4 * k * .87, GY + .03, M[2] - 3.4 * k * .49); s.q.setFromEuler(new THREE.Euler(PI / 2, 0, 11 + t * 4)); if (t > .85) s.on = false; if (t > 1.1) K.cam.shake = max(K.cam.shake, .5 * (1 - sm(2.2, 3, t))); }, do: [[.8, () => snd('clack', v(...M))], [1.1, () => { snd('boltlock', v(...M)); snd('slam', v(...M)); K.cam.hit(1); K.fx.sparks(v(M[0] - .6, GY + .6, M[2] - .3), 34, '#ffd27a', 7); }], [1.9, () => { snd('gong', v(...M)); K.fx.sparks(v(M[0] - .4, GY + 1.6, M[2] - .2), 18, '#ffb050', 6); }]], cam: { at: [16.4, 28.9, 11.6], look: [20.9, 29.0, 11.8], to: { at: [17.2, 28.7, 11.4] }, ease: 'io', mm: 30, hand: .3, f: 5, roll: () => .12 } },
      { say: 5, pre: .3, cut: .5, light: [], go() { hob.watch(v(.6, 29, -26)); snd('crumple', v(40, 44, -50)); }, cam: { at: [1.6, 29.1, 6.6], look: [-2.4, 29.3, -20], mm: 32, hand: .45, f: 8, roll: () => .10 }, off: 1 },
      // it trembles, tears loose, and comes down the lane
      { on: 1, t: 3.6, post: .1, light: [{ at: [44, 48.5, -58], col: WARM, r: 12, k: 2.6 }], each: t => { const o = house(t); K.cam.shake = max(K.cam.shake, .3 + .4 * sm(.4, 3, t)); if (t > .1) dust(o, 5, t < .6 ? 3 : 2); }, do: [[.05, () => snd('strain', v(50, 44, -64))], [.5, () => { snd('slam', v(50, 44, -64)); K.fx.scrap(v(44, 44.4, -64), 12, ['#8b5a30', '#6a4f3e', '#cfc4b0'], true, 4, 1.4); K.fx.scrap(v(56, 44.4, -64), 12, ['#8b5a30', '#6a4f3e', '#cfc4b0'], true, 4, 1.4); }], [1.5, () => snd('strain', v(50, 44, -60))]], cam: { at: [49.4, 45.6, -43.6], look: [50, 47, -66], to: { at: [49.2, 45.4, -42.8], look: [50, 46.9, -60] }, ease: 'io', mm: 24, hand: .4, f: 12, roll: () => .08 } },
      // through the railing, and over the edge
      { t: 2.55, light: [{ at: [42, 49, -36], col: WARM, r: 16, k: 4 }], each: t => { const T = 5.15 + t, o = house(T); K.cam.shake = max(K.cam.shake, .45); dust(o, 5, 2, 1.3); if (T > RAIL - .15 && T < RAIL + 1.6 && random() < .5) K.fx.scrap(v(o.x + random() * 15 - 7.5, 44.6, -41.8), 3, ['#3a2c22', '#8b5a30', '#e0b04a'], true, 6, 1.8); }, do: [[RAIL - 5.15, () => { const p = v(50, 44.8, -42); snd('slam', p); snd('metal', p); snd('crumple', p); K.cam.hit(1); for (const x of [44, 47, 50, 53, 56]) { K.fx.scrap(v(x, 45, -41.9), 9, ['#3a2c22', '#8b5a30', '#e0b04a'], true, 7, 2); K.fx.sparks(v(x, 45, -41.9), 10, '#ffd27a', 7); K.fx.puff(v(x, 44.4, -41.6), 5, '#cfc4b0', 1.5, 3, 1.4, 1); } }], [1.9, () => snd('strain', v(50, 44, -40))]], cam: { at: [36.5, 46.6, -28.5], look: [50, 46, -45], to: { at: [36.5, 45.6, -27.5], look: [50, 44.6, -40] }, ease: 'io', mm: 26, hand: .4, f: 12, roll: () => .06 } },
      // from far below: down it comes
      { t: 1.6, light: [{ at: [52, 30, -24], col: COOL, r: 26, k: 4 }, { at: [44, 40, -30], col: WARM, r: 16, k: 5 }], go() { snd('whoosh', v(50, 40, -38)); }, each: t => { house(7.7 + t); if (random() < .5) K.fx.scrap(v(43 + random() * 14, 43, -41), 2, ['#3a2c22', '#8b5a30', '#e0b04a'], true, 3, 2); }, cam: { at: [45, 16, -15], look: [50, 42, -39], to: { look: [50, 31, -34] }, ease: 'lin', mm: 24, hand: .4, f: 14, roll: () => -.06 } },
      { say: 6, pre: .9, post: .3, light: [glow('crab', .5, 1.2, 1.3, .6)], go() { S().loose = 30; crab({ curl: 0, mood: 'wide', look: 0 }); K.cam.hit(.9); snd('slam', v(44, 6, -30)); snd('crumple', v(44, 6, -30)); hob.watch(v(STAND[0], 28.7, STAND[1])); }, each: t => crab({ curl: .8 * sm(.5, 1.3, t) }), cam: { at: fore('crab', .30, 1.4, .90), look: ['small', 0, -.02, 0], mm: 44, hand: .4, f: 3, roll: () => .11 } },
      // an empty tin of soup, large enough for somebody small
      { say: 7, pre: .5, post: .5, mood: 'ok', light: [lamp(-.7, 1.7, .4, .9)], go() { put(HX, GY + .02, HZ, TURN); S().tin = { p: v(), yaw: TURN, tilt: -.5 }; snd('clonk', H().pos); }, each: t => { const k = sm(0, .7, t); S().tin.p.set(sin(TURN) * (.30 + .16 * k), GY + .50 + .16 * k, HZ + cos(TURN) * (.30 + .16 * k)); hold(); }, cam: { at: before(.62, 2.1, .02), look: ['hob', 0, -.20, 0], to: { at: before(.56, 1.95, 0) }, ease: 'lin', mm: 36, hand: .35, f: 4, roll: () => -.08 } },
      // held for him like a coat. He backs into it
      { t: 5.2, light: [{ at: [2.0, 29.4, 2.6], col: WARM, r: 4, k: 1.1 }, near('small', .3, .6, -.8)], go() { crab({ mood: '', look: 0, nod: 0 }); S().tin.tilt = 0; H().crouch = true; hob.watch(null); }, each(t) {
        const w = 1 - sm(.4, 2.2, t), c = S().crab, k = sm(1.9, 2.4, t); at([INTO[0] + (STAND[0] + .05 - INTO[0]) * w, INTO[1] + (STAND[1] - .06 - INTO[1]) * w, TURN]); c.tin = k; c.curl = .8 * (1 - sm(.2, 1.4, t)); c.look = .8 * sm(.3, .9, t) * (1 - sm(1.8, 2.3, t)); c.high = .03 * sm(.6, 1.4, t) * (1 - sm(1.9, 2.4, t)); if (t > 2.4) { c.mood = 'glad'; const q = max(0, t - 2.7); c.yaw = TURN + (q < 1.1 ? sin(q / 1.1 * PI * 4) * .07 * (1 - q / 1.1) : 0); c.nod = -.12 * sm(3.6, 4.2, t); }
        S().tin.p.set(INTO[0] - sin(TURN) * SEAT, GY + TALL, INTO[1] - cos(TURN) * SEAT); if (t < 2.6) hold(); else { hob.reach(null); H().crouch = t < 2.9; }
      }, do: [[2.1, () => snd('clonk', v(INTO[0], GY + .4, INTO[1]))], [2.75, () => snd('clack', v(INTO[0], GY + .4, INTO[1]), .5)], [3.3, () => snd('clack', v(INTO[0], GY + .4, INTO[1]), .4)]], cam: { at: [3.25, 28.95, 4.35], look: [.40, 28.60, 3.65], to: { at: [2.95, 28.88, 4.0], look: [.38, 28.62, 3.65] }, ease: 'io', mm: 34, hand: .3, f: 5, focus: 'small', roll: () => .08 } },
      // and Dennis has gone one minute further
      { say: 8, pre: 1.5, post: 1.5, mood: 'wide', go() { S().tin = null; crab({ tin: 1 }); hob.reach(null); H().crouch = false; put(HX, GY + .02, HZ, 3.6); hob.watch(null); K.music(null); hob.clock.time = '0:02'; }, ...duo(H, .30, 1.35, { mm: 56, f: 2.8, col: WARM, hand: .3 }), do: [0, 1, 2, 3, 4, 5].map(i => [.2 + i, () => snd('tick', H().pos)]) },
      { say: 9, pre: .5, post: 1.6, mood: 'ok', go() { hob.watch(v(-5, 28.7, .7)); }, cam: { at: before(.40, 1.75, -.02), look: ['hob', 0, -.10, 0], to: { at: before(.32, 1.4, -.02) }, ease: 'lin', mm: 46, hand: .25, f: 3 }, do: [0, 1, 2, 3].map(i => [.7 + i, () => snd('tick', H().pos)]) },
    ],
    end() { stay(); hob.watch(null); hob.reach(null); H().crouch = false; const s = S(); s.rise = 0; s.tin = s.lid = null; s.loose = undefined; s.crab = s.derek = s.pot = null; s.key.on = false; s.key.held = null; K.G.quiet = false; },
  };
  return { arrive, coats, derek, ending, tipping };
};
