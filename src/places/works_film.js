// The scenes of the clockworks as films. What the words mean: src/film.js. The words themselves: works_story.js
import * as THREE from 'three'; import { introduce } from '../intro.js'; import { glass } from './works_intro.js'; import { duo } from '../film.js'; import { LINES } from './works_story.js';
export default K => {
  const { act, snd, v, sm } = K, { sin, cos, PI, min, max, abs } = Math, H = () => K.G.hero, hob = K.hob, go = () => K.own.go, S = () => K.own.people.S;
  const put = (x, y, z, yaw) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; }, walk = (x, y, z, s, face) => { act.walk = { to: v(x, y, z), v: s, face }; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); }, turn = (yaw, sec = .6) => { act.turn = { from: H().yaw, to: yaw, t: 0, d: sec }; };
  const WARM = '#ffdca0', lamp = (a = .6, r = 1.8, y = .5, k = 1, col = WARM) => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k }), before = (a, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; }, by = (n, x, y, z, k = 1) => ({ at: [n, x, y, z], col: WARM, r: 4.5, k });
  const hopping = (L, k = 1) => { for (const [i, o] of L.entries()) { o.y0 ??= o.y; o.y = o.y0 + max(0, sin(K.T * 9 + i * 2.1)) * .16 * k; } };
  // ---- the lift has stopped. It is dark, and then her lamps come on, one after the other, all the way to the round window
  const arrive = {
    lines: LINES.arrive, light: [lamp()],
    start() { K.music(null); K.G.quiet = true; go().light(.03); put(-30, 60.02, -14.2, 0); S().tock = [-28.4, 60, -13.8, .3]; hob.watch(null); snd('door', v(-30, 62, -16)); },
    shots: [
      { t: 7.4, card: ['Tock\'s Clockworks', 'Under Overmuch'], light: [], each: t => go().light(.03 + .97 * (sm(.9, 1.1, t) * .16 + sm(1.7, 1.9, t) * .20 + sm(2.5, 2.7, t) * .26 + sm(3.3, 3.7, t) * .38)), do: [[1, () => snd('switch', v(-30, 70, 0))], [1.8, () => snd('switch', v(0, 70, 20))], [2.6, () => snd('switch', v(0, 74, 50))], [3.4, () => { snd('switch', v(0, 80, 90)); K.music('calm'); }]], cam: { at: [-33.4, 66.4, -14.6], look: [-6, 78, 90], to: { at: [-31.5, 72.5, -8], look: [0, 108, 420] }, ease: 'io', wait: 1.6, mm: 22, hand: .1, f: 14 } },
      { say: 0, pre: .5, post: .4, light: [by('tock', 1.4, .5, 1.4)], go() { put(-30, 60.02, -9.8, .25); S().tock = [-28.3, 60, -9.4, -.5]; hob.watch(v(-28.3, 61.3, -9.4)); }, cam: { at: ['tock', -.62, .02, 1.95], look: ['tock', 0, -.10, 0], to: { at: ['tock', -.55, .02, 1.7] }, ease: 'lin', mm: 42, hand: .2, f: 3 } },
      { say: 1, pre: .4, post: .5, go() { hob.watch(v(0, 90, 200)); }, ...duo(H, .5, 1.85, { col: WARM }), do: [[.1, () => hob.clock.set('happy', 4)]] },
      { say: 2, pre: .4, cut: .42, light: [by('tock', 1.4, .5, 1.4)], go() { S().tock = [-28.3, 60, -9.4, .1]; }, cam: { at: ['tock', -.9, .05, 1.9], look: ['tock', 0, -.08, 0], mm: 44, hand: .2, f: 3 } },
      { on: 1, post: 1.3, light: [], cam: { at: [-5, 157, 545], look: [0, 150, 768], to: { at: [0, 151, 668] }, ease: 'io', mm: 32, hand: .1, f: 14 } },
      { say: 3, pre: .3, post: .4, mood: 'wide', go() { hob.watch(v(-28.3, 61.3, -9.4)); }, cam: { at: before(.42, 1.75, -.04), look: ['hob', 0, -.10, 0], to: { at: before(.38, 1.55, -.04) }, ease: 'lin', mm: 46, hand: .2, f: 3 }, light: [lamp(.9)], do: [[.4, () => hob.gesture('open')]] },
      { say: 4, pre: .4, cut: .36, light: [by('tock', 1.4, .5, 1.4)], go() { S().tock = [-28.3, 60, -9.4, -.3]; }, cam: { at: ['tock', -.7, .06, 1.9], look: ['tock', 0, -.08, 0], mm: 44, hand: .2, f: 3 } },
      { on: 1, post: .9, light: [], go() { snd('ding', v(-40, 56, 29), .6); }, cam: { at: [-35.5, 65.5, 5], look: [-40.2, 58, 29], to: { at: [-37.6, 61.4, 15.6], look: [-40.2, 55.2, 29] }, ease: 'io', mm: 30, hand: .12, f: 10 } },
      { say: 5, pre: .4, post: .7, light: [by('tock', 1.4, .5, 1.4)], go() { S().tock = [-28.3, 60, -9.4, -.3]; }, cam: { at: ['tock', -.85, .02, 1.6], look: ['tock', 0, -.08, 0], to: { at: ['tock', -.75, .02, 1.4] }, ease: 'lin', mm: 46, hand: .2, f: 3 } },
      { t: 2.2, light: [], go() { hob.watch(null); H().yaw = .8; }, cam: { at: [-32.4, 62.2, -14.4], look: ['hob', 0, 0, 0], to: {}, wait: .4, mm: 28, hand: .2, f: 6, play: 1 } },
    ],
    end() { hob.watch(null); go().light(1); S().tock = null; K.G.quiet = false; },
  };
  // ---- the lesson
  const Y = 90, SX = 23, SZ = 388.8, HZ_ = 366.2, serg = o => Object.assign(S().sarge ??= { p: v(SX, Y, SZ), yaw: PI }, o), row = (r, c) => S().bombs[r * 8 + c];
  const flee = (o, i, t, dt) => { const u = t - .25 - (47 - i) * .022; if (u < 0) return; o.yaw += (PI - o.yaw) * min(1, dt * 8); o.z -= dt * min(3.6, 1.4 + u); o.x += (SX + (o.x - SX) * .4 - o.x) * dt * .25; o.y = max(Y, min(o.y0, Y + .34 - u * .8)) + abs(sin(u * 8 + i)) * .24; o.roll = sin(u * 8 + i) * .14; };
  const school = {
    lines: LINES.school, light: [lamp()],
    start() { K.G.quiet = true; put(SX, Y + .02, HZ_ - 3.4, 0); S().bombs = K.own.look.pupils.map(o => ({ x: o.x, y: o.y, z: o.z, y0: o.y, yaw: sin(o.at) * .1, s: 1.5 })); S().sarge = null; serg({}); hob.watch(null); },
    shots: [
      { say: 0, pre: 1.6, post: .3, light: [{ at: [SX + 2, Y + 3, SZ - 2], col: WARM, r: 7, k: 1.2 }], go: () => walk(SX, Y, HZ_, 1.6, 0), each: t => serg({ p: v(SX - 1.6 + min(3.2, t * .9), Y, SZ), yaw: t < 3.4 ? PI / 2 + .3 : PI, v: t < 3.5 ? .9 : 0 }), cam: { at: [SX + 4.4, Y + 2.7, 371.6], look: [SX - .6, Y + 1.0, 390], to: { at: [SX + 3.2, Y + 1.9, 374.4] }, ease: 'io', mm: 28, hand: .15, f: 9, focus: 'serge' } },
      { say: 1, pre: .15, post: .3, light: [{ at: [SX, Y + 3, 384], col: WARM, r: 8, k: 1.2 }], each: () => hopping(S().bombs), cam: { at: [SX + 2.2, Y + 1.25, 386.4], look: [SX - .4, Y + .7, 377], mm: 26, hand: .25, f: 7, focus: () => [SX, Y + .6, 381] } },
      { say: 2, pre: .5, post: .4, light: [by('serge', -1.4, .7, -1.6)], go() { stay(); put(SX, Y + .02, HZ_, 0); serg({ p: v(SX + .5, Y, SZ), yaw: PI, v: 0 }); }, each: t => serg({ dip: .16 * sm(0, .3, t) }), cam: { at: ['serge', -.7, -.05, -2.1], look: ['serge', 0, -.24, 0], to: { at: ['serge', -.5, -.12, -1.75] }, ease: 'out', mm: 40, hand: .3, f: 3.4 } },
      { say: 3, pre: .5, post: .6, mood: 'ok', ...duo(H, .5, 1.8, { col: WARM }), do: [[.2, () => hob.clock.set('happy', 3)]] },
      // one in the last row has turned round
      { say: 4, pre: .8, post: .6, light: [{ at: [SX - .6, Y + 1.6, 368.6], col: WARM, r: 4, k: 1 }], go() { S().pip = 3; }, each(t, dt) { const o = row(0, 3); o.yaw += (PI + .25 - o.yaw) * min(1, dt * 7); o.y = o.y0 + max(0, sin((t - .8) * 9)) * .10; }, cam: { at: () => { const o = row(0, 3); return [o.x - .5, Y + .95, o.z - 1.75]; }, look: () => { const o = row(0, 3); return [o.x, Y + .68, o.z]; }, mm: 38, hand: .2, f: 3 } },
      { say: 5, pre: .6, post: 1.0, ...duo(H, -.5, 1.7, { col: WARM }) },
      { say: 6, pre: .9, post: .8, light: [{ at: [SX - .6, Y + 1.6, 368.6], col: WARM, r: 4, k: 1 }], go() { snd('tink', H().pos, .5); }, each(t) { const o = row(0, 3), u = max(0, min(1, t / .45)); o.y = Y + (.34) * (1 - u) + sin(u * PI) * .3 + (u >= 1 ? max(0, sin((t - .9) * 8)) * .10 : 0); o.z = 370.5 - 1.1 * u; for (const [i, c] of [1, 2, 4, 5, 6].entries()) { const q = row(0, c); q.yaw += (PI - q.yaw) * .06 * (t > .5 + i * .3 ? 1 : 0); } }, cam: { at: [SX - 1.8, Y + .70, 367.5], look: () => { const o = row(0, 3); return [o.x, Y + .42, o.z]; }, mm: 32, hand: .2, f: 4 } },
      // and then all of them
      { say: 7, pre: 1.1, post: .3, light: [by('serge', -1, 1.2, -1.6), { at: [SX, Y + 3, 380], col: WARM, r: 8, k: 1.1 }], go() { serg({ dip: 0 }); S().bombs.forEach(o => { o.y0 = Y + .34; }); }, each(t, dt) { S().bombs.forEach((o, i) => flee(o, i, t, dt)); serg({ dip: sin(K.T * 14) * .08, p: v(SX + .5, Y + abs(sin(K.T * 9)) * .10, SZ) }); }, cam: { at: [SX + 2.4, Y + 1.9, SZ + 1.4], look: [SX - .6, Y + .6, 376], mm: 27, hand: .3, f: 8, focus: 'serge' }, do: [0, 1, 2, 3, 4, 5].map(i => [.3 + i * .07, () => snd('tink', H().pos, .5)]) },
      { say: 8, pre: .3, post: 1.5, light: [{ at: [SX, Y + 2.6, 366], col: WARM, r: 7, k: 1.2 }], each(t, dt) { S().bombs.forEach((o, i) => flee(o, i, t + 2.6, dt)); serg({ dip: 0, p: v(SX + .5 + max(0, t - .8) * 1.6, Y, SZ), yaw: t > .8 ? PI / 2 : PI, v: t > .8 ? 1.6 : 0 }); }, cam: { at: [SX + 2.2, Y + .55, HZ_ - 3.0], look: [SX - .2, Y + .75, HZ_ + 5], mm: 26, hand: .25, f: 7, focus: 'hob' } },
      { t: 1.6, light: [], cam: { at: before(PI - .5, 3.6, .5), look: ['hob', 0, 0, 0], to: {}, mm: 32, hand: .2, f: 6, play: 1 } },
    ],
    end() { stay(); S().bombs = null; S().sarge = null; K.G.done.add('free'); K.own.people.trail.clear(); for (let i = 0; i < 24; i++) K.own.people.trail.add(v(SX, Y, HZ_ - 13 + i * .52)); K.G.quiet = false; },
  };
  // ---- somebody is in there already, and thinks that he is alone
  const PX = 16, PZ = 435, STO = PI + .35;
  const pots = {
    lines: LINES.pots, light: [lamp()],
    start() { K.G.quiet = true; put(3.4, Y + .02, 414.6, .55); hob.watch(null); K.stowe(PX, Y, PZ, STO); act.st.mood = 'low'; S().pot = 1; K.music('calm'); },
    shots: [
      { t: 5.2, light: [{ at: [PX - 2, Y + 3.4, PZ - 2], col: WARM, r: 7, k: 1.4 }], cam: { at: [15.6, Y + 2.8, 411], look: [15.2, Y + 13, 446], to: { at: [14.6, Y + 1.5, 424.5], look: [15.8, Y + 1.7, PZ] }, ease: 'io', mm: 23, hand: .1, f: 12 }, do: [[2.6, () => snd('tink', v(PX, Y + 1, PZ), .7)]] },
      { say: 0, pre: .7, post: 1.0, light: [by('stowe', -1.2, .4, -1.9, 1.1)], cam: { at: ['stowe', -.9, -.10, -2.3], look: ['stowe', 0, -.22, 0], to: { at: ['stowe', -.8, -.12, -2.0] }, ease: 'lin', mm: 40, hand: .15, f: 3.2 } },
      { say: 1, pre: .9, cut: .50, light: [by('stowe', -1.2, .4, -1.9, 1.0)], cam: { at: ['stowe', .4, -.06, -1.95], look: ['stowe', 0, .04, 0], to: { at: ['stowe', .3, -.04, -1.7] }, ease: 'lin', mm: 46, hand: .12, f: 2.8 } },
      { on: 1, post: 1.8, light: [{ at: [39.6, 94.2, 419.2], col: WARM, r: 4, k: .8 }], cam: { at: [37.6, 93.1, 420.2], look: [41.9, 93.2, 419.5], to: { at: [39.7, 93.2, 419.7] }, ease: 'lin', mm: 38, hand: .08, f: 5 } },
      // what he wears on his chain
      { say: 2, pre: 1.0, post: 1.6, light: [by('stowe', -.9, .1, -1.6, 1.1)], go() { act.st.mood = 'low'; S().pot = 0; }, cam: { at: ['stowe', -.35, -.62, -1.15], look: ['stowe', .02, -.62, -.10], to: { at: ['stowe', -.30, -.10, -1.75], look: ['stowe', 0, .06, 0] }, wait: 1.5, d: 3.0, ease: 'io', mm: 52, hand: .08, f: 3 } },
      { say: 3, pre: .7, post: 1.5, light: [by('stowe', -1.2, .5, -1.6)], go() { act.st.mood = null; S().pot = 1; }, each(t) { const s = act.st; if (!s) return; const a = sm(1.3, 2.9, t); s.yaw = STO + (.25 - PI) * a; const q = max(0, t - 2.5); s.p.set(PX + sin(s.yaw) * q * 1.4, Y, PZ + cos(s.yaw) * q * 1.4); }, cam: { at: [PX - 2.8, Y + 1.1, PZ - 4.2], look: ['stowe', 0, -.3, 0], mm: 32, hand: .15, f: 5, focus: 'stowe' } },
      { say: 4, pre: .8, post: 1.2, ...duo(H, .5, 1.75, { col: WARM, k: .8 }), go() { if (act.stowe) act.stowe.B.on = false; act.st = null; K.music(null); hob.watch(v(PX, Y + 3, PZ)); } },
      // Hob does not answer at once
      { t: 3.4, mood: 'ok', light: [lamp(-.8, 1.7, .4, .8)], cam: { at: before(-.36, 1.6, -.03), look: ['hob', 0, -.08, 0], to: { at: before(-.30, 1.35, -.03) }, ease: 'lin', mm: 50, hand: .08, f: 2.6 } },
      { say: 5, pre: .2, post: 1.3, light: [{ at: ['dennis', .4, .6, -1.0], col: WARM, r: 3, k: .8 }], cam: { at: before(PI - .85, 1.5, -.08), look: ['dennis', 0, .14, 0], mm: 44, hand: .08, f: 2.6, focus: 'dennis' } },
      { say: 6, pre: .9, post: .8, mood: 'ok', go() { hob.watch(null); K.music('calm'); }, light: [lamp(.8)], cam: { at: before(.40, 1.9, -.02), look: ['hob', 0, -.10, 0], mm: 44, hand: .12, f: 3 } },
      { t: 1.6, light: [], cam: { at: before(PI - .5, 3.4, .5), look: ['hob', 0, 0, 0], to: {}, mm: 32, hand: .15, f: 6, play: 1 } },
    ],
    end() { if (act.stowe) act.stowe.B.on = false; act.st = null; S().pot = 0; K.G.quiet = false; hob.watch(null); K.music('calm'); },
  };
  // ---- the round window has shut behind them
  const D0 = 136, BX = 0, BZ0 = 774;
  // introduced, he stands again where he stood
  const back = () => { const f = act.boss; if (f?.z0 !== undefined) { f.z = f.z0; f.z0 = undefined; } };
  const boss = introduce(K, {
    lines: LINES.boss, light: [lamp(-.6, 1.9, .5, .9)],
    start() { go().boss(); act.boss.show = 0; put(BX, D0 + .05, BZ0, 0); },
    shots: [
      { t: 2.4, light: [{ at: [0, 142, 780], col: WARM, r: 9, k: 1.3 }], cam: { at: [2.6, D0 + .7, 777.6], look: ['serge', 0, -3.6, 0], to: { at: [2.4, D0 + .9, 777.2], look: ['serge', 0, .2, 0] }, ease: 'io', mm: 26, hand: .2, f: 7, focus: 'serge' }, do: [[.4, () => { snd('slam', v(0, 137, 788)); K.shake(.5); }], [1.3, () => { snd('slam', v(0, 137, 788)); K.shake(.5); }]] },
      { say: 0, pre: .3, post: .4, light: [by('serge', -2, .5, -3.4, 1.3)], cam: { at: ['serge', -1.6, -1.1, -4.6], look: ['serge', 0, -.75, 0], to: { at: ['serge', -1.3, -1.1, -3.9] }, ease: 'lin', mm: 36, hand: .3, f: 4 } },
      { say: 1, pre: .4, post: .5, ...duo(H, .5, 1.85, { col: WARM }) },
      { say: 2, pre: .3, post: .5, light: [by('serge', 2, .5, -3.4, 1.3)], cam: { at: ['serge', 1.7, -1.5, -4.2], look: ['serge', 0, -.75, 0], mm: 40, hand: .3, f: 4 } },
      { say: 3, pre: .4, post: .5, mood: 'ok', cam: { at: before(-.32, 1.8, .06), look: ['hob', 0, -.10, 0], to: { at: before(-.30, 1.55, .06) }, ease: 'lin', mm: 46, hand: .25, f: 3 }, do: [[.6, () => hob.gesture('open')]] },
      { say: 4, pre: .5, post: .2, light: [{ at: [0, 142, 780], col: WARM, r: 9, k: 1.3 }], go() { act.boss.show = 1; }, cam: { at: [-1.6, D0 + .6, 779], look: ['serge', 0, -1.2, 0], to: { at: [-1.2, D0 + .5, 779.6] }, ease: 'lin', mm: 24, hand: .35, f: 7, focus: 'serge' } },
      { t: 2.2, light: [], go() { back(); const f = act.boss; f.show = 0; f.to('roar'); f.phase = 0; snd('roar', f.pos); K.shake(1); }, cam: { at: [1.6, D0 + 1.1, 777.2], look: [0, 139.6, 788], wait: 1.7, mm: 22, to: {}, hand: .8, f: 7, focus: 'serge', play: 1 } },
    ],
    end() { back(); const f = act.boss; if (f) f.show = 0; },
  }, { name: 'The Sergeant', col: '#d8402c', foe: () => act.boss, act: glass, light: [{ at: [0, 143, 776], col: WARM, r: 13, k: 1.5 }] });
  // ---- his spring is empty. Somebody has to wind him
  const E0 = v(0, D0, 782.6), ring = () => Array.from({ length: 9 }, (_, i) => { const w = PI * (.12 + .76 * (i / 8)) + PI, r = 2.1 + (i % 2) * .5; return { x: E0.x + cos(w) * r, y: D0, z: E0.z + sin(w) * r * .8 + .2, y0: D0, yaw: 0, s: 1.3 }; });
  // close to his face the lens stands among them: those in front of him step back behind it, the next two to the side
  const apart = () => ring().map((o, i) => (i > 2 && i < 6 ? o.z -= 2.2 : i === 2 || i === 6 ? o.x *= 1.5 : 0, o));
  const ending = {
    lines: LINES.ending, light: [lamp(-.7)],
    start() { act.boss = null; go().wreck(true); go().shut(); K.G.quiet = true; K.music(null); stay(); put(-2.9, D0 + .05, 779.4, .72); hob.watch(v(0, D0 + .9, 782.6)); S().bombs = []; S().sarge = null; serg({ p: E0.clone(), yaw: PI, v: 0, down: 0, key: 0 }); hob.on = true; },
    shots: [
      { say: 0, pre: 1.2, post: 1.6, light: [by('serge', -1.2, .8, -1.6)], each(t) { const k = sm(5.2, 2.2, t), u = min(t, 4.4); serg({ p: v(0, D0, 784.2 - 1.6 * sm(0, 4.6, t)), v: .8 * k * abs(sin(u * 2.4)), down: sm(3.6, 5.0, t), key: u * 2.4 * k }); if (t > 4.9) { const f = min(1, (t - 4.9) / .4); serg({ hat: v(.55 * f, D0 + 1.1 * (1 - f * f) + .02, 782.6 - .5 * f) }); } }, do: [[1.2, () => snd('tick', E0)], [2.3, () => snd('tick', E0)], [3.6, () => snd('tick', E0, .6)], [5.2, () => snd('land', E0, .4)]], cam: { at: ['serge', -1.0, .1, -2.7], look: ['serge', 0, -.20, 0], to: { at: ['serge', -.9, .0, -2.3] }, ease: 'lin', mm: 36, hand: .12, f: 4 } },
      { say: 1, pre: .9, post: .4, light: [{ at: [0, 138.2, 779.6], col: WARM, r: 5, k: 1.1 }], go() { const L = S().bombs = ring(); for (const [i, o] of L.entries()) { o.x1 = o.x; o.z1 = o.z; o.z = 772 - i % 3; o.t0 = i * .08; } }, each(t) { for (const o of S().bombs) { const u = sm(0, 1.5, t - o.t0); o.z = 772 + (o.z1 - 772) * u; o.y = D0 + (u < 1 ? abs(sin(t * 9 + o.t0 * 20)) * .24 : 0); } const p = S().bombs[0]; if (t > 1.8) p.y = D0 + max(0, sin(t * 8)) * .08; }, cam: { at: [-.7, D0 + .95, 784.9], look: [-.1, D0 + .45, 780.6], to: { at: [-.6, D0 + .95, 784.7] }, ease: 'lin', mm: 28, hand: .15, f: 6, focus: 'pip' } },
      { say: 2, pre: .4, post: .5, mood: 'ok', ...duo(H, .5, 1.75, { col: WARM }) },
      { t: 3.4, light: [by('serge', 1.2, .8, 1.4)], go() { const o = S().bombs[4]; o.x = .1; o.z = 783.5; o.yaw = PI; S().bombs[5].x = -.45; S().bombs[5].z = 783.6; S().bombs[5].yaw = PI - .3; }, each(t) { const u = sm(.5, 2.9, t); serg({ key: -u * 9, down: 1 - .7 * u }); for (const i of [4, 5]) S().bombs[i].y = D0 + .10 + abs(sin(t * 7 + i)) * .16; }, do: [.6, 1.0, 1.4, 1.8, 2.2, 2.6].map(t => [t, () => snd('tick', E0)]), cam: { at: [1.8, D0 + 1.15, 785.3], look: [0, D0 + .62, 782.8], to: { at: [1.5, D0 + 1.05, 785.0] }, ease: 'lin', mm: 38, hand: .12, f: 4 } },
      { say: 3, pre: .7, post: .6, light: [by('serge', -1.2, .8, -1.6)], go() { S().bombs = apart(); }, each: t => serg({ down: .3 - .3 * sm(0, 1, t) }), cam: { at: ['serge', .5, .0, -2.1], look: ['serge', 0, -.20, 0], to: { at: ['serge', .4, -.02, -1.9] }, ease: 'lin', mm: 44, hand: .12, f: 3.2 } },
      { say: 4, pre: .4, post: .7, light: [{ at: [0, 138, 780.4], col: WARM, r: 5, k: 1.1 }], go() { S().bombs = ring(); }, each: () => hopping(S().bombs, 1.1), cam: { at: [.9, D0 + .9, 784.2], look: [0, D0 + .35, 780.4], mm: 26, hand: .2, f: 6, focus: 'pip' } },
      { say: 5, pre: 1.4, post: 2.4, light: [by('serge', -1.2, .8, -1.6)], go() { S().bombs = apart(); }, each: t => serg({ dip: .22 * sm(1.6, 2.6, t) }), cam: { at: ['serge', -.30, -.04, -1.75], look: ['serge', 0, -.22, 0], to: { at: ['serge', -.24, -.06, -1.55] }, ease: 'lin', mm: 46, hand: .08, f: 3 }, do: [[.4, () => K.music('title')]] },
      // the bombs come close, and one of them fetches his hat
      { t: 4.2, light: [{ at: [-1, 138.4, 779.6], col: WARM, r: 6, k: 1.1 }], go() { S().bombs = ring(); serg({ dip: 0 }); }, each(t) { const L = S().bombs; L.forEach((o, i) => { const u = sm(.2 + i * .1, 1.6 + i * .1, t); o.x = E0.x + (ring0[i].x - E0.x) * (1 - .45 * u); o.z = E0.z + (ring0[i].z - E0.z) * (1 - .45 * u); o.y = D0 + (u > 0 && u < 1 ? abs(sin(t * 9 + i)) * .2 : 0); }); if (t > 2.2) { const f = min(1, (t - 2.2) / .5); serg(f < 1 ? { hat: v(.55 * (1 - f), D0 + .02 + 1.12 * f + sin(f * PI) * .5, 782.1 + .5 * f) } : { hat: null }); } }, do: [[2.75, () => snd('fit', E0)]], cam: { at: [2.7, D0 + 1.7, 777.8], look: [-.1, D0 + .8, 782.4], to: { at: [2.4, D0 + 1.6, 778.3] }, ease: 'lin', mm: 32, hand: .1, f: 6, focus: 'serge' } },
      { t: 2.0, light: [], go() { hob.watch(null); H().yaw = .3; }, cam: { at: before(PI - .4, 3.6, .6), look: ['hob', 0, 0, 0], to: {}, mm: 32, hand: .12, f: 6, play: 1 } },
    ],
    end() { stay(); hob.watch(null); S().bombs = null; if (S().sarge) serg({ p: v(3.4, D0 + .35, 784), yaw: PI + .6, v: 0, dip: 0, down: 0, hat: null, key: undefined }); K.G.quiet = false; },
  }, ring0 = ring();
  // ---- her bench
  const B = 136.4, TOP = B + .95, DP = v(.2, TOP + .20, 819.0), Q = yaw => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw + PI, 0)), den = yaw => { act.den = { p: DP.clone(), q: Q(yaw) }; hob.b.dennis.s.setScalar(.001); }, tk = (yaw = -1.0) => { S().tock = [1.45, B, 817.75, yaw]; }, TL = by('tock', -1.4, .5, -1.6), DL = { at: [-.5, TOP + 1.0, 817.9], col: WARM, r: 3.4, k: 1 };
  const onTock = (x, r, o = {}) => ({ light: [TL], go: () => tk(-1.9), cam: { at: ['tock', -r * 1.05, .02, x], look: ['tock', 0, .03, 0], to: { at: ['tock', -r * 1.05 + .2, .02, x * .9] }, ease: 'lin', mm: 44, hand: .10, f: 2.9 }, ...o }), onDennis = (x, r, o = {}) => ({ light: [DL], cam: { at: [DP.x + x, DP.y + .16, DP.z - r], look: [DP.x, DP.y + .02, DP.z], to: { at: [DP.x + x * .9, DP.y + .14, DP.z - r + .2] }, ease: 'lin', mm: 46, hand: .08, f: 2.9 }, ...o });
  const bench = {
    lines: LINES.bench, light: [lamp()],
    start() { K.G.quiet = true; K.music('title'); put(-1.0, B + .02, 817.2, .55); hob.watch(DP); den(PI); tk(); S().bombs = []; S().trolley = null; },
    shots: [
      { say: 0, pre: 1.2, post: .7, light: [DL, TL], cam: { at: [-3.4, B + 1.9, 814.4], look: [.3, B + 1.15, 818.6], to: { at: [-2.7, B + 1.75, 815.0] }, ease: 'io', mm: 32, hand: .1, f: 5 }, do: [[.4, () => snd('fit', DP)]] },
      // the plate that says what he is
      { say: 1, pre: 1.0, post: 1.6, light: [DL], go() { den(-.15); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PI - .15, 0)); S().num = { p: v(DP.x, DP.y - .01, DP.z - .245), q }; snd('squeak', DP, .5); }, cam: { at: [DP.x - .25, DP.y + .22, DP.z - 1.35], look: [DP.x, DP.y, DP.z - .2], to: { at: [DP.x - .06, DP.y + .05, DP.z - .72] }, ease: 'io', mm: 48, hand: .06, f: 4 } },
      { say: 2, pre: .7, post: .9, go() { S().num = null; den(PI + .15); hob.clock.set('happy', 1.4); }, ...onDennis(-.35, 1.35) },
      { say: 3, pre: .5, post: .8, ...onTock(-.7, 1.7) },
      { say: 4, pre: 1.3, post: 1.2, ...onDennis(.25, 1.2) },
      { say: 5, pre: 1.5, post: .9, ...onTock(-.45, 1.45), go: () => tk(-1.7) },
      { say: 6, pre: .7, post: .9, light: [TL, { at: [1.6, B + 3.2, 823.6], col: WARM, r: 5, k: 1.3 }], go() { tk(.5); }, cam: { at: [-.6, B + 1.7, 815.9], look: [1.9, B + 1.35, 819], to: { at: [2.3, B + 2.45, 823.4], look: [2.6, B + 2.55, 825.9] }, ease: 'io', wait: .9, d: 2.6, mm: 34, hand: .1, f: 5 }, do: [[.8, () => K.own.people.tock.g.gesture('point')]] },
      { say: 7, pre: .8, post: .5, go() { tk(-1.0); hob.clock.set('panic', 1); }, ...onDennis(-.3, 1.3) },
      { say: 8, off: 1, pre: .7, post: .7, light: [{ at: [-5.4, B + 4, 820.4], col: WARM, r: 5, k: 1 }], go() { snd('tannoy'); hob.watch(v(-7, B + 3.4, 822)); }, cam: { at: [-8.7, B + 3.25, 822.5], look: [-6.4, B + 3.4, 821.3], to: { at: [-9.4, B + 2.75, 822.5], look: [-3.6, B + 2.3, 820.0] }, ease: 'io', wait: 2.6, d: 3.2, mm: 32, hand: .12, f: 9 } },
      { say: 9, pre: 2.2, post: 1.6, mood: 'ok', light: [lamp(-.7, 1.7, .4, .9)], go() { hob.watch(DP); }, cam: { at: before(-.40, 1.6, -.02), look: ['hob', 0, -.08, 0], to: { at: before(-.32, 1.35, -.02) }, ease: 'lin', mm: 48, hand: .08, f: 2.8 } },
      { say: 10, pre: .7, post: .5, ...onDennis(-.25, 1.3) },
      { say: 11, pre: .5, post: .9, ...onTock(-.6, 1.6) },
      { say: 12, pre: .7, post: .6, mood: 'ok', light: [lamp(.8, 1.7, .4, .9)], cam: { at: before(.40, 1.75, -.02), look: ['hob', 0, -.10, 0], mm: 46, hand: .1, f: 3 }, do: [[.3, () => hob.gesture('finger')]] },
      { say: 13, pre: 1.0, post: 1.1, light: [{ at: [-1.6, B + 2.2, 806.6], col: WARM, r: 6, k: 1.2 }], go() { act.den = null; hob.b.dennis.s.setScalar(1); if (act.dennis) act.dennis.on = false; hob.watch(null); H().yaw = PI + .1; const L = S().bombs = Array.from({ length: 7 }, (_, i) => ({ x: [-1.0, 1.0, -1.1, 1.1, -.5, .5, 0][i], y: B, z: [.9, .9, -.7, -.7, 1.35, 1.35, 1.75][i], yaw: 0, s: 1.3 })); S().trolley = { p: v(0, B, 800), yaw: 0 }; L.forEach(o => { o.dz = o.z; }); snd('metal', v(0, B, 803), .5); }, each(t) { const z = 800 + 7.4 * sm(0, 1.9, t); S().trolley.p.z = z; S().trolley.rattle = t < 1.9 ? 1 : 0; S().bombs.forEach((o, i) => { o.z = z + o.dz; o.y = B + abs(sin(t * 9 + i * 1.7)) * (t < 1.9 ? .20 : .07); }); }, cam: { at: [-2.3, B + 1.2, 811.6], look: [0, B + .75, 806.4], to: { at: [-2.0, B + 1.15, 811.0] }, ease: 'lin', mm: 30, hand: .15, f: 6, focus: 'trolley' } },
      // up and away, through all of it
      { t: 7.2, light: [{ at: ['trolley', 1.6, 2.2, 1.8], col: WARM, r: 5, k: 1 }], go() { S().up = 1; snd('motor'); K.music('title'); S().tock = [4.4, B, 812, -2.2]; }, each(t) { const u = t / 7.2, e = u * u * (3 - 2 * u), p = S().trolley.p.set(-2 - 10 * e, 141 + 46 * e, 752 - 62 * e); S().trolley.yaw = PI + .2; S().trolley.rattle = 1; const h = H(); h.put(p.x, p.y + .90, p.z, PI + .2); h.st = 'ground'; h.lock = true; h.landT = 9; h.vel.set(0, 0, 0); }, cam: { at: [6.5, 146, 733], look: ['trolley', 0, 1.2, 0], to: { at: [-1, 177, 712] }, ease: 'io', mm: 27, hand: .12, f: 9, focus: 'trolley' } },
      // nobody speaks. The clock
      { t: 6.4, go() { S().near = 1; }, light: [{ at: ['dennis', .3, .5, .9], col: WARM, r: 3, k: .9 }], each(t) { const p = S().trolley.p.set(-14, 190 + t * 1.1, 684 - t * 2.2), h = H(); h.put(p.x, p.y + .90, p.z, PI + .2); h.st = 'ground'; h.lock = true; h.landT = 9; h.vel.set(0, 0, 0); }, do: [[1.2, () => K.music(null)], [2.9, () => { hob.clock.time = '0:04'; hob.clock.set('time', 0); snd('tick', H().pos); }]], cam: { at: ['dennis', -.45, .22, 1.55], look: ['dennis', 0, .04, 0], to: { at: ['dennis', -.25, .14, 1.05] }, ease: 'lin', mm: 48, hand: .06, f: 2.6, focus: 'dennis' } },
    ],
    end() { stay(); hob.watch(null); act.den = null; hob.b.dennis.s.setScalar(1); const s = S(); s.num = s.trolley = s.bombs = s.tock = null; s.up = s.near = 0; K.G.quiet = false; put(-3, B + .02, 810, 2.6); K.G.hero.lock = false; },
  };
  return { arrive, school, pots, boss, ending, bench };
};
