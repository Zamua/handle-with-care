// The scenes at the clock tower as films. What the words mean: src/film.js. The words themselves: tower_story.js
import { duo } from '../../film.js'; import { introduce } from '../../intro.js'; import { tow } from './tow_banner.js'; import { env } from '../city_make.js'; import { LINES } from './tower_story.js'; import { onlookers } from './onlookers.js'; import { own } from './tower_boss.js'; import { DUSK } from './dusk.js'; import { CHANGE, LOCKS } from './tow_robot.js'; import { Leap } from './tower_leap.js';
export default K => {
  const { act, snd, v, sm, R } = K, { sin, cos, PI, min, max } = Math, H = () => K.G.hero, hob = K.hob, go = () => K.own.go, O = () => K.G.tower.o, w = (x, y, z) => { const o = O(); return [o.x + x, o.y + y, o.z + z]; }, at = (x, y, z) => () => w(x, y, z);
  const put = (x, y, z, yaw) => { const h = H(); h.put(...w(x, y, z), yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.gliding = false; h.lock = true; h.landT = 9; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); }, turn = (yaw, sec = .6) => { act.turn = { from: H().yaw, to: yaw, t: 0, d: sec }; };
  const lamp = (a = .6, r = 1.8, y = .5, k = 1, col = '#ffe0b4') => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k }), before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; };
  const hobs = (say, o = {}) => ({ say, pre: .4, post: .5, mood: 'ok', cam: { at: before(-.34, 1.75, -.02), look: ['hob', 0, -.10, 0], to: { at: before(-.30, 1.55, -.02) }, ease: 'lin', mm: 48, hand: .22, f: 3 }, light: [lamp(-.8)], ...o }), den = (say, o = {}) => ({ say, pre: .35, post: .45, ...duo(H, .5, 1.75, { col: '#ffe0b4' }), ...o });
  // ---- the hands go on, the bell, and a whole city that stands still and looks up
  let seers = null; const none = () => ({ at: w(9, 100, 41), look: w(0, 106, 12), up: w(0, 107, 12), to: w(10, 100.5, 43), light: w(4, 104, 30) }), one = i => seers.close[i] || none(), all = () => seers.wide || none(); const face = (i, o) => ({ ...o, light: [{ at: () => one(i).light, col: '#ffe0b4', r: 5, k: 1 }], cam: { at: () => one(i).at, look: () => one(i).look, to: { at: () => one(i).to }, ease: 'lin', mm: 40, hand: .25, f: 4 } });
  let leap = null; const fall = (t, dt) => { const h = H(); leap.pose(t, dt); if (h.brake?.on) { const a = v(); hob.jet(a); for (let i = 0; i < dt * 120; i++) K.fx.p({ x: a.x, y: a.y, z: a.z, vx: K.rnd(-.7, .7), vy: h.vel.y - K.rnd(4, 11), vz: K.rnd(-.7, .7), life: K.rnd(.08, .22), s0: .17, s1: .03, c: [1, K.rnd(.45, .85), .2], k: 3, kind: 0 }); K.fx.lamp(a, '#ff9a3a', 5, .55, .06); } };
  const strike = {
    lines: LINES.strike, light: [lamp()],
    start() { stay(); seers = onlookers(K.G, O()); go().twlook(0); K.G.quiet = true; K.music('calm'); put(1.6, 100, 8.2, 0); hob.watch(v(...w(1, 106, 11))); },
    shots: [
      { t: 2.6, light: [{ at: at(-1, 102.6, 5.6), col: '#ffdca0', r: 8, k: 1.2 }], cam: { at: at(-4.0, 101.6, 2.2), look: at(1.8, 104.2, 11.5), to: { at: at(-3.4, 101.4, 3.4) }, ease: 'io', mm: 22, hand: .2, f: 9 }, do: [[.5, () => snd('clonk', v(...w(0, 105, 11)))], [1.1, () => snd('tick', H().pos)], [2.1, () => snd('tick', H().pos)]] },
      den(0, { pre: .2, mood: 'wide', do: [[.1, () => hob.clock.set('happy', 2)]] }),
      { t: 4.4, light: [], cam: { at: at(7, 99, 37), look: at(0, 105.6, 12), to: { at: at(11, 101, 45), look: at(0, 107.4, 12) }, ease: 'io', mm: 26, hand: .15, f: 14 }, do: [[.6, () => go().twbell(5)], [1.6, () => go().twlook(1)]] },
      // in the streets
      face(0, { t: 2.6 }),
      { t: 3.6, light: [], cam: { at: () => all().at, look: () => all().look, to: { look: () => all().up }, ease: 'io', d: 2.8, mm: 20, hand: .2, f: 16 } },
      face(1, { t: 2.4 }),
      den(1, { pre: .5 }), hobs(2, { pre: .6, post: 1.0, do: [[.8, () => hob.gesture('open')]] }),
      // something pulls
      { t: 2.2, light: [lamp(.6, 2.2)], go() { snd('horn', H().pos); snd('trainhorn', H().pos, .6); }, cam: { at: before(.5, 3.4, .5), look: ['hob', 0, -.3, 0], mm: 30, hand: .5, f: 5 }, do: [[.7, () => { K.shake(1); snd('beam', H().pos); snd('slam', H().pos, .7); hob.clock.set('panic', 1.5); hob.watch(null); hob.play('ouch', .8); }]] },
      den(3, { mood: 'wide' }), hobs(4, { post: .7, mood: 'cross', do: [[.2, () => hob.watch(v(...w(12, 60, 50)))]] }),
      // out through the clock and down to him, all in one picture: so one sees that the street is right below (tower_leap.js)
      { t: Leap.LEN, light: [{ at: () => leap.cam().at.toArray(), col: '#ffe0b4', r: 9, k: .8 }], go() { hob.watch(null); const f = go().twboss(); leap = new Leap(K.G, f); leap.pose(0, 0); hob.clock.set('panic', 1.2); }, each: (t, dt) => fall(t, dt), cam: { at: () => leap.cam().at.toArray(), look: () => leap.cam().look.toArray(), mm: t => leap.mm(t), hand: .35, f: 14, focus: 'hob' },
        do: [[Leap.UP, () => snd('whoosh', H().pos)], [Leap.UP + 1.5, () => { snd('horn', f_().pos); snd('motor', f_().pos); }], [Leap.PULL, () => { snd('whoosh', H().pos, 1.2); hob.clock.set('happy', 1.5); }], [Leap.DOWN, () => { const p = H().pos; snd('slam', p, .5); K.fx.puff(p, 12, '#cfc4b0', .6, 3.4, .7); K.shake(.3); hob.watch(v(f_().pos.x, f_().pos.y + 3, f_().pos.z)); }], [Leap.TAUT, () => { snd('taut', f_().pos, 1.2); snd('beam', O()); K.shake(.6); K.fx.puff(f_().pos, 16, '#cfc4b0', 1, 4, .9); }], [Leap.TAUT + .35, () => snd('horn', f_().pos)]] },
    ],
    end() { leap?.end(); leap = null; go().twlook(0); hob.watch(null); K.G.quiet = false; },
  };
  // ---- the biggest tow truck there is has found something to tow
  const f_ = () => act.boss, big = (k = 1.3, x = -4, y = 2.6, z = 3) => [{ at: ['tow', x, y, z], col: '#ffe0b4', r: 9, k }];
  const boss = {
    lines: LINES.boss, light: [lamp()],
    start() { go().twboss(); const f = f_(); f.look = H().pos; put(4, -.84, 33, PI / 4); hob.watch(v(f.pos.x, f.pos.y + 3, f.pos.z)); },
    shots: [
      { say: 0, pre: 1.6, post: .5, off: 1, light: big(1.4), go() { snd('horn', f_().pos); snd('motor', f_().pos); }, cam: { at: ['tow', -9.0, -1.9, 9.5], look: ['tow', .5, 1.6, -5], to: { at: ['tow', -7.6, -2.1, 8.0], look: ['tow', 1.0, 1.2, -4] }, ease: 'io', mm: 21, hand: .3, f: 9, focus: 'tow' }, do: [[.5, () => { K.shake(.7); snd('beam', O()); }]] },
      hobs(1, { mood: 'cross', go() { put(4, -.84, 33, Math.atan2(f_().pos.x - O().x - 4, f_().pos.z - O().z - 33)); hob.watch(v(f_().pos.x, f_().pos.y + 3, f_().pos.z)); }, do: [[.7, () => hob.gesture('both')]] }),
      { say: 2, cut: .42, pre: .4, light: big(), cam: { at: ['tow', -5.6, -1.0, 1.6], look: ['tow', .6, -.4, 0], to: { at: ['tow', -5.0, -.9, 1.4] }, ease: 'lin', mm: 30, hand: .3, f: 5, focus: 'tow' } },
      { on: 1, light: [], cam: { at: at(-19, 2.0, 46), look: at(-1, 13, 8), to: { at: at(-18, 2.2, 44), look: at(0, 34, 4) }, ease: 'io', mm: 22, hand: .25, f: 12 }, post: .5 },
      den(3, { mood: 'wide' }),
      { say: 4, pre: .5, post: .5, light: big(1.5, -3, 1.2, 4), cam: { at: ['tow', -3.6, -2.3, -2.4], look: ['tow', .4, .1, .6], to: { at: ['tow', -3.0, -2.2, -2.0] }, ease: 'lin', mm: 26, hand: .3, f: 6, focus: 'tow' } },
      { t: 3.0, card: ['The Tow Truck'], light: big(1.5), go() { const f = f_(); f.to('roar'); f.phase = 0; snd('roar', f.pos); snd('horn', f.pos); K.shake(1); }, cam: { at: ['tow', -6.4, -2.2, -4.2], look: ['tow', 1, .5, 0], wait: 1.7, mm: 22, to: {}, hand: .8, f: 8, focus: 'tow', play: 1 } },
    ],
    end() { hob.watch(null); const f = f_(); if (f) f.look = null; },
  };
  // ---- he gets up. Places are his own: x to his left, z ahead, y from the ground. run: his clock goes (the seconds are in tow_robot.js)
  let run = 0; const his = (x, y, z) => () => { const p = own(f_(), x, y, z); return [p.x, p.y, p.z]; }, key = (x, y, z, k = 1.5, col = '#ffe0b4') => ({ at: his(x, y, z), col, r: 12, k }), SND = { stamp: p => { snd('slam', p, 1.2); snd('boom', p, .6); K.shake(.7); }, lock: p => { snd('metal', p, 1.1); snd('clonk', p, 1.2); K.shake(.2); }, fist: p => { snd('clang', p, 1.1); K.shake(.3); }, roar: p => { snd('roar', p, 1.3); snd('horn', p, 1.2); K.shake(1); } };
  const change = {
    lines: LINES.change, light: [],
    start() {
      const f = f_(), o = O(), h = H(), r = 24.2; run = 0; f.to('change'); f.look = h.pos; if (h.seat) K.G.city.board?.off(); K.G.quiet = true; stay(); const w0 = Math.atan2(f.pos.x - o.x, f.pos.z - o.z), s = Math.sign(sin(Math.atan2(h.pos.x - o.x, h.pos.z - o.z) - w0)) || 1, w1 = w0 + s * .56;
      put(sin(w1) * r, 0, cos(w1) * r, 0); h.yaw = Math.atan2(f.pos.x - h.pos.x, f.pos.z - h.pos.z); f.yaw = h.yaw + PI; f.toH = f.yaw; hob.watch(v(f.pos.x, f.pos.y + 3, f.pos.z)); snd('motor', f.pos);
    },
    step(dt) { const f = f_(); if (!f || f.st !== 'change') return; const t0 = f.s; f.s = run ? min(CHANGE - .02, f.s + dt) : 0; f.talk = K.ui.sp && K.ui.who === 'tow' ? .10 + .34 * Math.abs(sin(K.T * 8.5)) * (.6 + .4 * sin(K.T * 3.1)) : .04; for (const [t, n] of LOCKS) if (t0 < t && f.s >= t) SND[n](own(f, 0, 3, 0)); if (t0 < .55 && f.s >= .55) { snd('motor', f.pos, 1.5); snd('high', f.pos, .7); } if (t0 < 1.4 && f.s >= 1.4) { snd('slam', f.pos, .8); K.shake(.5); snd('squeak', f.pos, 1); } hob.watch(own(f, 0, f.s < 1 ? 3 : 7, 0)); },
    shots: [
      { say: 0, pre: .35, post: .15, light: [key(-3, 4, 7)], cam: { at: his(-2.6, 1.3, 9.6), look: his(.1, 2.5, 3), to: { at: his(-2.0, 1.2, 8.4) }, ease: 'lin', mm: 34, hand: .4, f: 5 } },
      // up on his tail
      { t: 1.80, light: [key(5, 3, 8, 3), key(-5, 6, 5, 2.4, '#9fc4ff')], go() { run = 1; }, cam: { at: his(6.6, .6, 11.6), look: his(0, 2.4, 0), to: { at: his(5.6, .5, 11.2), look: his(0, 5.0, -.5) }, d: 1.5, ease: 'io', mm: 25, roll: t => -.10 + .10 * sm(.6, 1.4, t), hand: .7, f: 9, blur: .5 } },
      // one boot, the other
      { t: 1.25, light: [key(3, 3, 6), key(-5, 5, -4, 1.4, '#9fc4ff')], cam: { at: his(-3.6, .45, 8.4), look: his(0, 2.2, 0), to: { at: his(-3.0, .5, 10.2), look: his(0, 4.8, 0) }, ease: 'io', mm: 21, roll: .06, hand: .8, f: 7 } },
      // wheels, a fist, the crane over his shoulder
      { t: 1.25, light: [key(4, 8, 7), key(-5, 9, -4, 1.4, '#9fc4ff')], cam: { at: his(6.4, 4.6, 9.2), look: his(.7, 6.4, .3), to: { at: his(2.4, 4.4, 10.2), look: his(-.2, 6.4, .3) }, ease: 'io', mm: 28, roll: -.05, hand: .5, f: 5, blur: .5 } },
      // and there he is
      { t: 1.75, light: [key(-4, 3, 8, 1.7), key(5, 9, -4, 1.6, '#9fc4ff')], cam: { at: his(-3.4, .7, 11.0), look: his(0, 4.4, 0), to: { at: his(-2.4, .6, 9.6), look: his(0, 5.6, 0) }, ease: 'out', mm: 21, roll: t => .07 * (1 - sm(.4, .8, t)), hand: .9, f: 9 } },
      { t: 1.5, light: [key(-4, 3, 8, 1.4)], cam: { at: his(-1.6, 1.3, 20), look: his(0, 4.4, 0), wait: .3, mm: 24, to: {}, hand: .5, f: 9, play: 1 } },
    ],
    end() { hob.watch(null); K.G.quiet = false; const f = f_(); if (f) { f.look = null; f.talk = 0; } },
  };
  // ---- quiet
  const dusk = DUSK, late = { ...dusk, sunI: .8, sun: [1, .38, .30], zen: [.02, .035, .15], hor: [.30, .15, .32], haze: [.12, .09, .22], hazeSun: [.5, .2, .2], gi: [1.05, 1.0, 1.9], stars: .9, exposure: 1.05, bloom: 1.5 }, night = { ...dusk, gi: [2.2, 1.95, 2.6], sunI: 1.6, exposure: 1.12 };
  // Mrs Tock walks: from here to there in so many seconds
  let T0 = 0, tk = null; const P = () => K.own.go, tock = (x, z, yaw, y = 0) => { tk = [...w(x, y, z), yaw]; P().twtock(tk); }, step = (x0, z0, x1, z1, sec, yaw, wait = 0) => (t, dt) => { const u = min(1, max(0, (t - wait) / sec)), on = u > 0 && u < 1, h = tockG().h; const q = w(x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u); h.pos.set(...q); h.vel.set(on ? (x1 - x0) / sec : 0, 0, on ? (z1 - z0) / sec : 0); h.yaw = yaw; }, tockG = () => K.own.go.twwho();
  const SX = 179, SY = 116.3, SZ = -78, warm = (x, y, z, k = 1.2, r = 5) => ({ at: at(x, y, z), col: '#ffca86', r, k }), tl = (dx = 1.2, dz = 1.6) => ({ at: ['tock', dx, .5, dz], col: '#ffd8a0', r: 4.5, k: 1.15 });
  const seen = (say, x, z, o = {}) => ({ say, pre: .4, post: .6, light: [tl(-x * .8, z)], cam: { at: ['tock', x, -.02, z], look: ['tock', 0, -.06, 0], to: { at: ['tock', x * .88, -.02, z * .88] }, ease: 'lin', mm: 46, hand: .18, f: 3 }, ...o });
  // the lift goes down all the time, whichever picture one is in
  const DY = 1.25, lift = (t, dt) => { const y = 90.5 - (K.T - T0) * DY; P().twlift(y); const h = H(), p = w(5.95, y, -6.45); h.pos.set(...p); h.vel.set(0, 0, 0); h.yaw = -.5; h.st = 'ground'; h.lock = true; h.landT = 9; const g = tockG().h; g.pos.set(...w(7.25, y, -6.75)); g.vel.set(0, 0, 0); };
  const inLift = (x, y, z) => () => { const h = H().pos; return [h.x + x, h.y + y, h.z + z]; }, pass = (k = 2.2) => ({ at: () => { const h = H().pos, u = (K.T * .42) % 1; return [h.x - 1.2, h.y - 3 + u * 8, h.z + 2.4]; }, col: '#ffb878', r: 6, k: () => k * sin(((K.T * .42) % 1) * PI) });
  const both = { at: inLift(-.2, 2.0, 2.2), col: '#ffd8a0', r: 5.5, k: 1.3 };
  const ending = {
    lines: LINES.ending, light: [lamp(-.7)],
    start() { act.boss = null; K.beaten(false); K.G.quiet = true; K.music('calm'); stay(); R.env(dusk); P().twwave(0, .10); P().twcable(false); P().twhang(true); P().twdoor(0, true); put(1.2, 0, 21.5, PI); hob.watch(v(...w(-7.2, 5, 13.5))); K.G.city.board && (K.G.city.board.pos.set(...w(9, .1, 27))); },
    shots: [
      { say: 0, pre: 2.2, post: 1.2, light: [warm(-4.5, 1.6, 19, 1.5, 9)], cam: { at: at(-3.6, .7, 25.6), look: at(-7.1, 9.6, 14.0), to: { at: at(-4.4, .55, 23.4), look: at(-7.1, 7.6, 14.2) }, ease: 'io', mm: 23, hand: .2, f: 9 }, do: [[.4, () => snd('squeak', v(...w(-7, 8, 14)))], [1.9, () => snd('steam', v(...w(-7, 8, 14)), .5)]] },
      // the great door
      { t: 4.6, light: [warm(0, 2.6, 15.5, 1.6, 9)], go() { P().twdoor(1); tock(0, 13.6, 0); hob.watch(v(...w(0, 1.4, 14))); }, each: step(0, 13.4, 0, 17.8, 2.6, 0, 1.7), cam: { at: at(3.4, 1.9, 26.2), look: at(.3, 1.7, 14), to: { at: at(2.9, 1.7, 24.6), look: at(.2, 1.4, 15.4) }, ease: 'io', mm: 28, hand: .15, f: 7 } },
      seen(1, -.9, 2.0, { go() { tock(0, 17.8, 0); } }), hobs(2, { do: [[.4, () => hob.gesture('open')]] }), seen(3, .95, 1.9, { post: .8 }),
      // she sees who is looking over his shoulder. Nobody says anything
      { t: 3.4, light: [lamp(.7, 1.8, .4, .9)], ...duo(H, .5, 1.7, { col: '#ffd8a0', k: .9 }), each: t => { if (t > .9) hob.peek(.3); }, do: [[.6, () => hob.look1('lift', 1.4)]] },
      { t: 4.0, light: [tl()], each: step(0, 17.8, .15, 19.9, 2.4, .1, .5), cam: { at: ['tock', -1.0, .0, 2.3], look: ['tock', 0, -.02, 0], to: { at: ['tock', -.6, -.02, 1.55] }, ease: 'io', mm: 46, hand: .12, f: 2.8, focus: 'tock' }, do: [[2.7, () => tockG().g.play('give', 1.6)], [3.2, () => snd('tink', H().pos, .6)]] },
      seen(4, -.62, 1.5, { pre: .6, post: 1.2, go() { tock(.15, 19.9, .1); K.music('title'); } }), den(5, { pre: .7, post: .9 }), seen(6, .7, 1.6, { post: 1.0 }), hobs(7, { pre: .7, post: .8 }),
      // she listens to him. He looks back from there, so they are face to face
      { t: 4.2, light: [tl(-1.2, 1.4)], go() { tock(2.15, 22.35, -.95); }, cam: { at: at(-.2, 1.40, 24.0), look: at(1.75, 1.22, 21.9), to: { at: at(.1, 1.36, 23.7) }, ease: 'lin', mm: 44, hand: .1, f: 4 }, do: [.8, 1.8, 2.8, 3.8].map(t => [t, () => snd('tick', H().pos, 1.2)]) },
      seen(8, 0, 0, { pre: .8, post: .8, light: [tl(-1.2, 1.4)], cam: { at: at(.6, 1.42, 24.5), look: at(1.9, 1.28, 22.1), to: { at: at(.7, 1.42, 24.2) }, ease: 'lin', mm: 44, hand: .15, f: 4 } }),
      seen(9, 0, 0, { post: .8, light: [tl(-1.2, 1.4)], cam: { at: at(1.0, 1.42, 24.4), look: ['tock', 0, -.05, 0], to: { at: at(1.1, 1.42, 24.2) }, ease: 'lin', mm: 52, hand: .15, f: 3 } }), den(10, { pre: .8, post: .7 }), seen(11, 0, 0, { pre: .9, post: 1.0, light: [tl(-1.2, 1.4)], cam: { at: at(1.0, 1.44, 24.2), look: ['tock', 0, -.05, 0], to: { at: at(1.15, 1.44, 23.9) }, ease: 'lin', mm: 56, hand: .12, f: 2.8 } }),
      // it strikes, and the lamps come on, street after street
      { t: 3.2, light: [], go() { R.env(late); P().twbell(6); hob.watch(v(...w(0, 60, 0))); }, cam: { at: at(5.5, 1.5, 30), look: at(0, 20, 10), to: { at: at(5.7, 1.7, 30.6), look: at(0, 66, 6) }, ease: 'io', mm: 22, hand: .12, f: 14 } },
      { t: 8.4, light: [], go() { P().twwave(0, .10); }, each: t => { P().twwave(620 * (max(0, t - .5) / 7.4) ** 1.5, .10); }, cam: { at: at(-34, 128, 78), look: at(10, 74, -30), to: { at: at(-58, 158, 118), look: at(6, 50, -60) }, ease: 'io', mm: 22, hand: .06, f: 14 }, do: [1.2, 2.3, 3.3, 4.2, 5, 5.7].map((t, i) => [t, () => snd('switch', R.cam.position, .7 - i * .07)]) },
      // one who has found himself a tower too
      { say: 12, pre: 2.2, post: .6, light: [{ at: [SX - 2.6, SY + 2.0, SZ + 1.4], col: '#ffe0c8', r: 5, k: 1.3 }], go() { R.env(night); P().twwave(); P().twtock(null); K.stowe(SX, SY, SZ, -PI / 2); act.st.mood = 'cross'; T0 = K.T; }, each: t => dome(t), cam: { at: [SX - 4.3, SY + .95, SZ + 1.7], look: [SX, SY + 1.5, SZ], to: { at: [SX - 3.9, SY + .95, SZ + 1.6] }, ease: 'lin', mm: 36, hand: .18, f: 5 } },
      { say: 13, pre: .5, post: 1.3, light: [{ at: [SX - 2.0, SY + 1.6, SZ + 1.8], col: '#ffe0c8', r: 5, k: 1.3 }], each: t => dome(9 + t, sin(t * 9) * .07), cam: { at: [SX - 2.5, SY + 1.0, SZ + .9], look: [SX, SY + 1.32, SZ], to: { at: [SX - 2.3, SY + 1.0, SZ + .8] }, ease: 'lin', mm: 40, hand: .2, f: 3.6 } },
      // down
      { t: 3.4, light: [pass(), both], go() { P().twdome(null); if (act.stowe) act.stowe.B.on = false; act.st = null; hob.watch(null); T0 = K.T; P().twtock([...w(7.25, 90, -6.75), -.35]); snd('motor', R.cam.position, .8); }, each: lift, cam: { at: inLift(-3.1, 1.2, 6.2), look: inLift(.5, 1.0, 0), to: { at: inLift(-2.6, 1.3, 5.0) }, ease: 'io', mm: 28, hand: .08, f: 7 } },
      { say: 14, pre: .5, post: 1.0, light: [pass(1.2), { at: inLift(.6, 1.9, 1.5), col: '#ffd8a0', r: 3.5, k: .8 }], each: lift, cam: { at: inLift(.5, 1.45, 2.5), look: ['tock', 0, -.05, 0], to: { at: inLift(.6, 1.45, 2.3) }, ease: 'lin', mm: 42, hand: .08, f: 3 } },
      { t: 5.4, light: [pass(), both], go() { K.music(null); }, each: lift, cam: { at: inLift(-1.6, 2.6, 6.6), look: inLift(.7, .6, 0), to: { at: inLift(-1.0, 1.6, 6.0) }, ease: 'io', mm: 26, hand: .06, f: 8 } },
      { t: 4.6, light: [pass(.8), { at: ['dennis', -.4, .3, .9], col: '#ffb878', r: 3, k: .8 }], each: (t, dt) => { lift(t, dt); hob.peek(1.6); }, cam: { ...duo(H, .62, 1.45).cam, mm: 50, hand: .06, f: 2.6 }, do: [[2.3, () => { hob.clock.time = '0:05'; hob.clock.set('time', 0); snd('tick', H().pos, 1.3); }]] },
      { say: 15, pre: 1.6, post: 1.2, ...duo(H, .5, 1.6, { col: '#ffc890', k: .7 }), each: lift }, { say: 16, pre: 1.0, post: 2.2, mood: 'ok', light: [lamp(-.7, 1.7, .3, .8, '#ffc890'), pass(.8)], each: lift, cam: { at: before(.42, 1.65, -.04), look: ['hob', 0, -.08, 0], to: { at: before(.38, 1.42, -.04) }, ease: 'lin', mm: 48, hand: .08, f: 2.6 } },
      // the lift goes on without us
      { t: 5.6, light: [pass(1.2), both], go() { const y = H().pos.y; act.at = { ...(act.at || {}), high: o => o.set(...w(3.6, 0, .2)).setY(y + 2.2) }; }, each: lift, cam: { at: ['high'], look: inLift(.5, 1.2, 0), hand: .05, mm: 26, f: 9 }, do: [[3.4, () => { R.fade0 = 1; }]] },
    ],
    end() { stay(); hob.watch(null); act.at = null; R.fade0 = 0; P().twlift(undefined); P().twhang(false); P().twtock(null); P().twdome(null); P().twwave(); P().twdoor(0, true); P().twcable(true); R.env(env); const h = H(); h.put(...w(1.2, .05, 24), 0); },
  };
  // it comes down on him on its rope, too big by a head: over his eyes, then to his chin
  function dome(t, wob = 0) { const B = act.stowe?.B; if (!B) return; if (t < .2) dome.did = 0; const p = B.at('head', v()), u = sm(.3, 1.7, t), s = t > 1.7 ? Math.exp(-(t - 1.7) * 5) * sin((t - 1.7) * 26) * .05 : 0; p.y += 2.4 * (1 - u) - .20 + s + wob * .4; p.k = .62; p.roll = .05 + wob; p.tilt = wob * .6; if (t > 1.7 && !dome.did) { dome.did = 1; snd('clang', p, .8); } P().twdome(p); }
  return { strike, change, boss: introduce(K, boss, { name: 'The Tow Truck', col: '#e8542a', foe: f_, act: tow, light: big(1.5) }), ending };
};
