// Fairweather's scenes as films. What the words mean: src/film.js. The words themselves: cloud_story.js
import { introduce } from '../intro.js'; import { duo } from '../film.js'; import { LINES } from './cloud_story.js';
export default K => {
  const { act, snd, v, sm, ui, R } = K, { sin, cos, PI, min, max } = Math, H = () => K.G.hero, hob = K.hob, go = () => K.own.go, S = () => K.own.S, stage = K.stage;
  const put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, walk = (x, y, z, s, face) => { act.walk = { to: v(x, y, z), v: s, face }; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); }, turn = (yaw, sec = .6) => { act.turn = { from: H().yaw, to: yaw, t: 0, d: sec }; };
  const lamp = (a = .6, r = 1.8, y = .5, k = 1, col = '#ffe0b4') => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k }), before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; };
  // ---- a balloon comes out of the clouds with a box under it, and two on the box
  let T0 = 0; const fly = v(0, 0, 0), ride = (x0, y0, z0, x1, y1, z1, sec, yaw) => (t, dt) => { const k = min(1, t / sec); fly.set(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sin(K.T * .9) * .12, z0 + (z1 - z0) * k); go().fly(fly); const h = H(); h.pos.set(fly.x, fly.y + 1.84, fly.z); h.vel.set(0, 0, 0); h.yaw = yaw; h.st = 'ground'; h.lock = true; h.landT = 9; };
  const near = ride(26, 25, 104, 22, 24.6, 97, 14, PI + .42), DUSK = 1, B = 40;
  const arrive = {
    lines: LINES.arrive, light: [lamp()],
    start() { go().set(0); K.music('calm'); K.G.quiet = true; stage.van.on = false; },
    shots: [
      { t: 5.4, card: ['Fairweather', 'Upper Muchelm'], light: [], each: ride(38, 15, 116, 31, 25, 105, 5.4, PI + .42), cam: { at: [52, 27, 134], look: [33, 27, 100], to: { at: [47, 32, 126], look: [22, 32, 70] }, ease: 'io', mm: 24, hand: .12, f: 14 } },
      { say: 0, pre: .7, post: .35, each: near, cam: { at: before(PI - .85, 1.75, -.12), look: ['dennis', 0, .16, 0], to: { at: before(PI - .75, 1.55, -.12) }, ease: 'lin', mm: 38, hand: .25, f: 3.2, focus: 'dennis' }, do: [[.1, () => hob.clock.set('happy', 3)]] },
      { say: 1, pre: .4, post: .5, mood: 'ok', each: near, cam: { at: before(-.35, 1.7, -.05), look: ['hob', 0, -.10, 0], mm: 48, hand: .25, f: 3 }, light: [lamp(-.8)], do: [[.7, () => hob.gesture('open')]] },
      // the sale is on
      { say: 2, off: 1, pre: 1.0, post: .5, light: [], each: near, go() { snd('horn', v(-5.6, 24, 56)); }, cam: { at: [-3.4, 21.4, 60.6], look: [-5.4, 21.7, 56.4], to: { at: [-4.0, 21.5, 59.8], look: [-5.5, 21.8, 56.4] }, ease: 'lin', mm: 34, hand: .2, f: 6 }, do: [[3.4, () => { snd('metal', v(0, 50, -140)); K.shake(.3); }]] },
      { say: 3, pre: .3, post: .4, ...duo(H, .5, 1.8, { col: '#ffe0b4' }), mood: 'wide', each: near, do: [[.1, () => hob.clock.set('panic', 1)]] },
      { say: 4, pre: .4, post: .5, mood: 'ok', each: near, cam: { at: before(-.30, 1.55, -.04), look: ['hob', 0, -.08, 0], to: { at: before(-.28, 1.35, -.04) }, ease: 'lin', mm: 50, hand: .2, f: 2.8 }, light: [lamp(-.8)] },
      { say: 5, pre: .3, post: 1.6, light: [], each: near, cam: { at: [23.6, 31, 101.4], look: [6, 38, -60], to: { at: [22.6, 32, 99.6], look: [0, 48, -130], mm: 72 }, ease: 'io', mm: 28, hand: .15, f: 12 } },
    ],
    end() { go().set(undefined); },
  };
  // ---- the curtain is up and everybody looks
  const boss_ = () => act.boss, HX = 0, HZ = -132.4, seat = (deg, row = 0) => { const a = deg * PI / 180, r = 19.6 + row * 2.4; return [sin(a) * r, B + .92 + row * 1.1, -120 + cos(a) * r]; }, plumAt = seat(26), plum = o => { K.own.plum.put(...plumAt, Math.atan2(HX - plumAt[0], HZ + 4 - plumAt[2])); S().at = { ...(S().at || {}), plum: K.own.plum.yaw }; };
  const face = (yaw, sec) => { const f = boss_(), y0 = f.yaw, t0 = K.T; S().turn = () => { const k = sm(0, 1, (K.T - t0) / sec); f.yaw = y0 + (yaw - y0) * k; }; }, tick = () => S().turn?.();
  const boss = introduce(K, {
    lines: LINES.boss, light: [lamp(-.6, 1.9, .5, .9)],
    start() { go().boss(); go().set(DUSK); const f = boss_(); f.yaw = 0; f.show = 1; put(HX, B + .05, HZ - 6, 0); plum(); S().turn = null; K.own.buyers.cheer(.5); },
    shots: [
      { say: 0, pre: 1.4, post: .7, light: [{ at: [3, 45, -112], col: '#ffe0b4', r: 9, k: 1.4 }], cam: { at: [7.5, 42.2, -103.5], look: [.6, 43.8, -119], to: { at: [5.6, 41.8, -106], look: [.4, 44.0, -119] }, ease: 'lin', mm: 28, hand: .2, f: 7, focus: 'boss' }, do: [[1.2, () => K.own.buyers.cheer(1)]] },
      { say: 1, pre: .5, post: .5, mood: 'ok', go() { walk(HX, B, HZ, 2.4, 0); }, cam: { at: before(.30, 2.1, .1), look: ['hob', 0, -.12, 0], mm: 42, hand: .3, f: 3 }, do: [[.9, () => hob.gesture('open')], [1.0, () => face(PI, 1.1)]], each: tick },
      { say: 2, pre: .4, post: .5, light: [{ at: [plumAt[0] - 1.6, plumAt[1] + 2.4, plumAt[2] - 1.6], col: '#ffe0b4', r: 5, k: 1.2 }], go() { stay(); put(HX, B + .05, HZ, 0); }, each: tick, cam: { at: ['plum', -1.1, .05, -2.0], look: ['plum', 0, -.12, 0], to: { at: ['plum', -1.35, .05, -1.5] }, ease: 'lin', mm: 42, hand: .2, f: 3.2 } },
      { say: 3, pre: .5, post: .5, light: [{ at: [2, 45, -125], col: '#ffe0b4', r: 8, k: 1.2 }], go() { boss_().yaw = PI; S().turn = null; boss_().show = 0; }, cam: { at: ['boss', 2.6, -2.2, -4.6], look: ['boss', 0, -.3, 1.4], to: { at: ['boss', 2.3, -2.0, -4.0] }, ease: 'lin', mm: 30, hand: .3, f: 5 } },
      { say: 4, pre: .4, post: .5, mood: 'ok', cam: { at: before(-.32, 1.9, .10), look: ['hob', 0, -.12, 0], to: { at: before(-.30, 1.6, .10) }, ease: 'lin', mm: 48, hand: .25, f: 3 }, do: [[1.0, () => hob.gesture('finger')]] },
      { say: 5, pre: .5, post: .3, light: [{ at: [-2, 45, -125], col: '#ffe0b4', r: 8, k: 1.2 }], cam: { at: [2.0, B + .8, -134.8], look: [.2, 43.2, -120], to: { at: [1.5, B + .7, -134.2], look: [.1, 43.8, -120] }, ease: 'lin', mm: 24, hand: .3, f: 7, focus: 'boss' }, do: [[.6, () => K.own.buyers.cheer(1)]] },
      { t: 3.0, card: ['The Auctioneer', 'Everything must go'], light: [], go() { const f = boss_(); f.to('roar'); f.phase = 0; snd('roar', f.pos); snd('horn', f.pos); K.shake(1); K.own.buyers.cheer(1); }, cam: { at: [1.4, B + 1.0, -133.6], look: [0, 44.2, -120], wait: 1.7, mm: 22, to: {}, hand: .8, f: 7, focus: 'boss', play: 1 } },
    ],
    end() { const f = act.boss; if (f) { f.show = 0; f.yaw = PI; } S().at = null; S().turn = null; go().set(undefined); },
  }, { name: 'The Auctioneer', sub: 'Everything must go', col: '#8a3fa0', foe: () => act.boss, back: 3.6, cam: { a: .26, r: 11, y: 1.0, look: 3.7, mm: 26 }, go: () => K.own.buyers.cheer(1), act: 'sold' });
  // ---- sold
  const hx = -.6, hz = -124.6, roof = () => K.own.finch.head(v());
  const ending = {
    lines: LINES.ending, light: [lamp(-.7, 1.9, .5, .9)],
    start() { act.boss = null; go().set(DUSK); go().up(); go().wreck(true); K.G.quiet = true; K.music('calm'); stay(); act.at = { lot: o => o.set(0, B + 4.5, -120.4) }; put(hx, B + .05, hz, .15); plum(); hob.watch(v(0, B + 3.6, -119)); K.own.buyers.cheer(.3); },
    shots: [
      { say: 0, pre: 1.5, post: 1.0, light: [{ at: [1.6, 44.6, -123.4], col: '#ffe0b4', r: 6, k: 1.2 }], cam: { at: [2.3, B + 1.7, -127.8], look: [-.1, 42.9, -119.6], to: { at: [2.0, B + 1.8, -127.2] }, ease: 'lin', mm: 27, hand: .2, f: 6, focus: 'lot' }, do: [[.3, () => snd('metal', v(0, 41, -119))], [3.0, () => K.own.buyers.cheer(1)]] },
      { say: 1, pre: .6, post: .4, light: [{ at: [plumAt[0] - 1.6, plumAt[1] + 2.4, plumAt[2] - 1.6], col: '#ffe0b4', r: 5, k: 1.2 }], cam: { at: ['plum', -1.4, .05, -1.6], look: ['plum', 0, -.12, 0], mm: 44, hand: .2, f: 3 } },
      { say: 2, pre: .3, post: .5, mood: 'ok', go() { hob.watch(v(...plumAt).setY(42.4)); turn(.36, .5); }, cam: { at: before(-.40, 1.8, 0), look: ['hob', 0, -.10, 0], to: { at: before(-.36, 1.6, 0) }, ease: 'lin', mm: 46, hand: .25, f: 3 }, do: [[.6, () => hob.gesture('both')]] },
      { say: 3, pre: .4, post: .8, light: [{ at: [plumAt[0] - 1.6, plumAt[1] + 2.4, plumAt[2] - 1.6], col: '#ffe0b4', r: 5, k: 1.2 }], cam: { at: ['plum', -1.9, .25, -2.2], look: ['plum', .3, .0, 1.0], to: { at: ['plum', -2.3, .4, -2.7] }, ease: 'lin', mm: 34, hand: .25, f: 5, focus: 'plum' }, do: [[.7, () => K.own.buyers.cheer(1)], [2.4, () => K.own.buyers.cheer(1)]] },
      { say: 4, pre: .5, post: .5, go() { S().post = true; K.own.post.p.set(-3.4, B, -121.6); K.own.post.yaw = PI - .7; hob.watch(v(-3.4, 41.6, -121.6)); }, light: [{ at: [-3.8, 42.6, -124.2], col: '#ffe0b4', r: 5, k: 1.2 }], cam: { at: ['ambrose', 1.3, -.10, -1.9], look: ['ambrose', 0, -.02, 0], to: { at: ['ambrose', 1.15, -.10, -1.65] }, ease: 'lin', mm: 42, hand: .2, f: 3.4 } },
      // his house lets go of the theatre
      { say: 5, pre: .8, post: .9, light: [], go() { hob.watch(null); K.own.finch.put(1.4, B, -168.6, .1); S().at = { ...S().at, finch: .1 }; S().roof = 0; K.own.finch.g.play('cheer', 1.6); }, each: (t, dt) => { S().roof = max(0, t - 1.6) ** 2 * .10; }, cam: { at: [3.6, B + .9, -160.4], look: [.8, B + 1.2, -170], to: { at: [3.4, B + .7, -160.0], look: [.8, B + 2.0, -170] }, ease: 'lin', mm: 34, hand: .2, f: 8, focus: 'finch' } },
      // nobody says anything
      { t: 6.4, light: [], go() { S().roof = undefined; S().at = null; S().post = false; go().wreck(false); go().home(); go().homeAt(0, 7, 0); K.music('title'); }, cam: { at: [4, 41.6, -128], look: [4, 44, -92], to: { at: [4, 42.2, -127.2], look: [4, 56, -92] }, ease: 'io', mm: 23, hand: .1, f: 14 } },
      // one who is not glad
      { say: 6, pre: 1.0, post: .5, light: [{ at: [3.4, 42.4, -147.6], col: '#ffe0c8', r: 4.5, k: 1.2 }], go() { go().wreck(false); K.stowe(2.4, B, -149.6, -.1); act.st.mood = 'cross'; go().homeAt(0, -10, 0); }, cam: { at: ['stowe', .9, -.12, 2.1], look: ['stowe', 0, -.12, 0], to: { at: ['stowe', .8, -.12, 1.9] }, ease: 'lin', mm: 44, hand: .2, f: 3 } },
      { say: 7, pre: .5, post: .4, mood: 'ok', go() { put(.4, B + .05, -145.2, PI - .43); hob.watch(v(2.4, B + 1.5, -149.6)); }, light: [lamp(-.7)], cam: { at: before(.38, 1.75, -.02), look: ['hob', 0, -.08, 0], to: { at: before(.34, 1.55, -.02) }, ease: 'lin', mm: 48, hand: .2, f: 2.8 } },
      { say: 8, pre: .5, post: 1.0, light: [{ at: [3.4, 42.4, -147.6], col: '#ffe0c8', r: 4.5, k: 1.2 }], cam: { at: ['stowe', -.8, -.16, 2.0], look: ['stowe', 0, -.12, 0], to: { at: ['stowe', -.6, -.18, 1.6] }, ease: 'lin', mm: 44, hand: .2, f: 3 } },
      // he turns on his six heels and marches off, low and close enough to see every shoe
      { t: 4.4, light: [{ at: ['stowe', 1.6, .5, 1.8], col: '#ffe0c8', r: 4.5, k: 1 }], go() { hob.watch(null); }, each: t => { const s = act.st; if (!s) return; s.yaw = -.1 + PI * .93 * sm(.3, 1.7, t); const q = max(0, t - 1.3), w = 1.55 * (q < .6 ? q * q / 1.2 : q - .3); s.p.set(2.4 + sin(2.82) * w, B, -149.6 + cos(2.82) * w); }, cam: { at: [4.5, B + .50, -146.9], look: ['stowe', 0, -.62, 0], to: { at: [4.2, B + .62, -148.3], look: ['stowe', 0, -.48, 0] }, ease: 'io', mm: 30, hand: .2, f: 6, focus: 'stowe' } },
      // evening on the pier
      { say: 9, pre: 2.4, post: 2.2, light: [lamp(-.9, 1.7, .3, .7, '#ffc890')], go() { if (act.stowe) act.stowe.B.on = false; act.st = null; put(0, 20.05, 69.4, 0); hob.watch(v(14, 34, 160)); go().home(); go().homeAt(4, -6, 230); }, cam: { at: [-1.5, 21.6, 64.2], look: [1.6, 23.2, 80], to: { at: [-1.2, 21.4, 65.4], look: [1.4, 23.0, 80] }, ease: 'lin', mm: 28, hand: .08, f: 9 } },
      // nobody speaks for a while
      { t: 4.6, light: [], cam: { at: [3.4, 22.6, 61.6], look: [1.0, 23.6, 90], to: { at: [3.0, 22.7, 62.6], look: [1.0, 24.6, 90] }, ease: 'io', mm: 24, hand: .06, f: 14 } },
      { t: 4.4, mood: 'ok', light: [{ at: ['dennis', 0, .3, -.8], col: '#ffb878', r: 3, k: .8 }], cam: { at: ['dennis', .35, .25, -1.5], look: ['dennis', 0, .06, 0], to: { at: ['dennis', .22, .18, -1.05] }, ease: 'lin', mm: 50, hand: .08, f: 2.4, focus: 'dennis' }, do: [[.9, () => K.music(null)], [2.2, () => { hob.clock.time = '0:06'; hob.clock.set('time', 0); snd('tick', H().pos); }]] },
      { say: 10, pre: 1.0, post: 1.0, ...duo(H, .5, 1.6, { col: '#ffc890', k: .8 }), do: [[.1, () => hob.look1('lift', 1.4)]] },
      { say: 11, pre: 2.0, post: 1.2, mood: 'ok', light: [lamp(-.7, 1.7, .3, .8, '#ffc890')], cam: { at: before(-.34, 1.7, -.04), look: ['hob', 0, -.08, 0], to: { at: before(-.30, 1.45, -.04) }, ease: 'lin', mm: 50, hand: .1, f: 2.6 } },
      { say: 12, pre: .9, post: 2.8, light: [{ at: ['dennis', 0, .3, -.8], col: '#ffb878', r: 3, k: .8 }], cam: { at: before(PI - .85, 1.6, -.10), look: ['dennis', 0, .12, 0], to: { at: before(PI - .78, 1.4, -.10) }, ease: 'lin', mm: 44, hand: .08, f: 2.6, focus: 'dennis' } },
      { say: 13, pre: .4, post: 1.6, mood: 'ok', light: [lamp(.7, 1.7, .3, .8, '#ffc890')], cam: { at: before(.34, 1.6, -.04), look: ['hob', 0, -.08, 0], to: { at: before(.30, 1.35, -.04) }, ease: 'lin', mm: 50, hand: .1, f: 2.6 } },
      // one more house goes by
      { t: 3.8, light: [{ at: ['dennis', 0, .3, -.8], col: '#ffb878', r: 3, k: .8 }], cam: { at: ['dennis', .22, .18, -1.15], look: ['dennis', 0, .10, 0], to: { at: ['dennis', .34, .28, -1.55] }, ease: 'lin', mm: 46, hand: .08, f: 2.6, focus: 'dennis' }, go() { K.music('title'); }, do: [[.6, () => hob.clock.set('happy', 1.6)], [2.4, () => hob.clock.set('time', 0)]] },
      { say: 14, pre: .6, post: .8, mood: 'ok', light: [lamp(.7)], cam: { at: before(.40, 2.1, -.02), look: ['hob', 0, -.10, 0], mm: 44, hand: .12, f: 3 } },
      { t: 6.0, light: [{ at: ['dennis', 0, .5, -1.0], col: '#ffb878', r: 3, k: .8 }], go() { turn(PI, .8); }, do: [[.9, () => walk(0, 20, 58, 1.7, PI)]], cam: { at: [.7, 21.4, 73.4], look: [0, 21.0, 64], to: { at: [.8, 21.9, 73.9], look: [0, 21.7, 60] }, ease: 'io', mm: 30, hand: .08, f: 9, focus: 'dennis' } },
    ],
    end() { stay(); hob.watch(null); act.at = null; S().roof = undefined; go().gone(); go().set(undefined); },
  };
  return { arrive, boss, ending };
};
