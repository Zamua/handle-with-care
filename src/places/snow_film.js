// The scenes on Whistle Mountain, shot like a film. The engine and every field: src/film.js. The words: snow_story.js
import { introduce } from '../intro.js'; import { duo } from '../film.js'; import { LINES } from './snow_story.js';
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
      // out of the door and past us, sideways; then from the side, where one sees what the snow does to the van and the van to the snow
      { t: 1.12, light: [], go: () => go().crash(), cam: { at: [26.2, 107.1, 94.6], look: () => vanAt().lerp(v(32, 108, 81), .25), mm: 24, hand: .8, f: 7 } },
      { t: 4.9, light: [], cam: { at: [23.3, 107.6, 94.4], look: () => vanAt().lerp(v(28, 107.4, 98), .45), to: { at: [23.9, 107.9, 94.9], look: () => vanAt().lerp(v(28, 107.2, 98), .35) }, ease: 'lin', mm: 25, hand: .5, f: 7, lag: 9 } },
      // Hob comes up out of the drift, with Dennis, who went into it head first
      { say: 0, pre: 1.7, post: .5, go() { put(25.6, G0, 99.6, toVan + PI); hob.on = false; hob.watch(null); }, do: [[.5, () => { go().burst(25.6, 99.6); hob.clock.set('panic', 1.0); }], [1.3, () => { hob.gesture('hips'); }]], each: t => { H().pos.y = G0 - 1.1 * (1 - sm(.5, .72, t)) + .16 * sin(sm(.62, .95, t) * PI); }, light: [lamp(.6, 1.9, .5, .8)], cam: { at: [23.3, 107.45, 101.4], look: [25.6, 107.0, 99.6], to: { at: [23.6, 107.35, 101.1] }, ease: 'io', mm: 36, hand: .25, f: 4 } },
      { say: 1, pre: 1.2, post: .5, mood: 'tired', cam: { at: [23.0, 107.55, 96.6], look: [27.0, 107.15, 98.55], to: { at: [23.2, 107.5, 96.8] }, ease: 'lin', mm: 23, hand: .25, f: 5, focus: 'hob' }, light: [lamp(.6, 1.9, .5, .8)], do: [[.45, () => { go().jolt(); hob.gesture('startle'); }], [1.6, () => hob.gesture('open')]] },
      { say: 2, off: 1, pre: .5, cut: .32, go() { hob.watch(null); go().ring(-.62); go().horn(); }, mood: 'ok', cam: { at: before(-.5, 1.8, -.05), look: ['hob', 0, -.10, 0], mm: 46, hand: .25, f: 3 }, light: [lamp(-1.1)], do: [[.3, () => hob.watch(v(0, 131, 62))], [.45, () => turn(toTrain, .6)]] },
      { on: 1, post: 1.3, light: [], go() { put(25.6, G0, 99.6, toTrain); hob.watch(v(0, 131, 62)); }, cam: { at: [28.4, 106.9, 104.2], look: [9, 122, 70], to: { at: [27.9, 107.1, 103.4], look: [7, 124.5, 68] }, ease: 'io', mm: 24, hand: .2, f: 11 } },
      { say: 3, pre: .4, post: .9, mood: 'ok', cam: { at: before(.45, 1.85, -.12), look: ['hob', 0, -.10, 0], to: { at: before(.40, 1.6, -.10) }, ease: 'lin', mm: 48, hand: .2, f: 3 }, light: [lamp(.9)], do: [[1.0, () => hob.gesture('point')]] },
      // and off he wades, past the van that stays behind
      { t: 2.3, light: [], go() { hob.watch(null); walk(22, G0, 101, 2.0, -PI / 2); }, cam: { at: [20.6, 107.5, 104.6], look: ['hob', .5, -.2, -.3], mm: 27, hand: .3, f: 8, lag: 6 } },
    ],
    end() { stay(); hob.watch(null); },
  };
  // ---- up to the top: through the tunnel, up past the station, and off the train, which does not stop there. Nobody says a word
  const Y0 = 150.75, SPOT = v(8.0, Y0, 33.8), last = v(), out = v(), on = (x, z, y = 0) => () => { const p = go().aboard(x, z, out); return [p.x, p.y + y, p.z]; };
  const aboard = (x, z, side = 0) => () => { const h = H(); go().aboard(x, z, h.pos); h.vel.set(0, 0, 0); h.yaw = go().heading() + side; h.st = 'ground'; };
  const eng = (up = 3) => () => { const p = go().onLine(go().way().s, out); return [p.x, p.y + up, p.z]; };
  // the leap: from the edge of the wagon in a curve over the fence, then on two boots through the snow until he stands
  const LEAP = [.42, .92, .75], leap = (t, dt) => {
    const h = H(), [t0, d, slide] = LEAP, k = (t - t0) / d, way = v(); if (t < t0) { go().aboard(-1.0 - 1.3 * sm(.1, t0, t), 1.5, h.pos); last.copy(h.pos); h.st = 'ground'; h.vel.set(0, 0, 0); } way.subVectors(SPOT, last).setY(0); const l = way.length(); way.divideScalar(l); const land = l - 1.5;
    h.yaw = Math.atan2(way.x, way.z) + (t < t0 ? (1 - sm(0, .3, t)) * .9 : 0); if (t < t0) return;
    if (k < 1) { h.st = 'air'; h.kind = 'jump'; h.tAir = t - t0; h.pos.copy(last).addScaledVector(way, land * k).setY(last.y + (Y0 - last.y) * k + 4 * 1.5 * k * (1 - k)); h.vel.copy(way).multiplyScalar(land / d).setY((Y0 - last.y + 6 * (1 - 2 * k)) / d); return; }
    const q = Math.min(1, (t - t0 - d) / slide), e = 1 - (1 - q) ** 2; if (h.st === 'air') { h.landV = .8; h.landT = 0; snd('land', h.pos); snd('snowpuff', h.pos); K.fx.puff(h.pos, 14, '#eef4fb', .6, 3, .7, 1); K.cam.hit(.25); } h.st = 'ground'; h.pos.copy(last).addScaledVector(way, land + 1.5 * e).setY(Y0); h.vel.copy(way).multiplyScalar(q < 1 ? 3 * (1 - q) / slide * .5 : 0); if (q < 1 && Math.random() < dt * 40) K.fx.puff(h.pos, 1, '#eef4fb', .35, 1.6, .5, .8);
  };
  const summit = {
    lines: [], light: [lamp()],
    start() { stay(); const h = H(); h.yaw = PI; h.pos.y = 300.02; h.st = 'ground'; go().tunnel(-164); },
    shots: [
      // the mouth of the tunnel comes, and it is dark
      { t: 2.75, light: [], go: () => hob.watch(v(0, 303, -140)), cam: { at: () => { const h = H().pos; return [h.x + 3.2, 303.6, h.z + 6.5]; }, look: [-.4, 301.9, -118], to: { at: () => { const h = H().pos; return [h.x + 1.6, 302.7, h.z + 4.4]; } }, ease: 'io', mm: 24, hand: .6, f: 9 }, do: [[.5, () => hob.gesture('startle')], [2.3, () => go().dark(1)]] },
      // out of it again: he and Dennis ride into the morning
      { t: 3.3, light: [], go() { go().climb(32, 13); go().thin(true); go().dark(0); hob.watch(null); aboard(-.5, 3.2)(); }, each: aboard(-.5, 3.2), cam: { at: on(1.3, -1.6, 2.5), look: on(-.6, 12, 1.5), to: { at: on(2.0, -2.6, 3.1), look: on(-2.6, 12, 1.3) }, ease: 'io', mm: 24, hand: .6, f: 9 }, do: [[.9, () => go().whistle()], [1.4, () => hob.gesture('cheer')]] },
      // the whole train, up the hill and past
      { t: 2.7, light: [], go: () => go().thin(false), each: aboard(-.5, 3.2), cam: { at: [15.4, 152.0, 50.4], look: eng(2.6), mm: 27, hand: .5, f: 11, lag: 14 }, do: [[1.5, () => K.cam.hit(.35)], [1.6, () => go().thin(true)]] },
      // the station goes by, and nobody brakes
      { t: 1.7, go() { go().jumpTo(104, 104); go().thin(true); go().speed(12, 9); hob.watch(v(0, 153, 36)); }, each: aboard(-.9, 2.6, .5), cam: { at: on(1.0, 5.0, 1.75), look: ['hob', 0, -.05, 0], mm: 34, hand: .5, f: 5, focus: 'hob' }, light: [], do: [[.25, () => hob.gesture('double')], [.5, () => hob.clock.set('panic', 1.2)]] },
      // so he jumps
      { t: 2.9, light: [], go() { hob.watch(null); go().thin(false); }, each: leap, cam: { at: [2.4, 152.5, 36.2], look: ['hob', 0, -.4, 0], to: { at: [3.2, 152.0, 35.9] }, ease: 'io', mm: 27, hand: .45, f: 9, lag: 11 }, do: [[LEAP[0], () => { snd('jump', H().pos); hob.clock.set('panic', .9); }], [2.3, () => hob.gesture('sigh')]] },
      // the engine has left its wagons behind and goes to its place
      { t: 4.3, light: [], go() { put(5.4, Y0, 33.0, PI + .1); go().jumpTo(186, 150); go().speed(10, 6); go().gate(1); go().whistle(); hob.watch(v(0, 153, 0)); }, cam: { at: [-5.6, 151.5, -5.4], look: [.2, 152.4, -19], to: { at: [-6.6, 152.0, 4.6], look: [.2, 152.5, .4] }, ease: 'io', mm: 24, hand: .4, f: 9 }, do: [[2.1, () => go().speed(4, 6)], [3.0, () => { go().gate(0); snd('steam', v(0, 151, 0)); K.fx.puff(v(2, 150.6, 1), 10, '#f2f4f8', .9, 3, 1.2, .6); K.fx.puff(v(-2, 150.6, 1), 10, '#f2f4f8', .9, 3, 1.2, .6); }]] },
      // and there he stands before it
      { t: 2.6, light: [], go() { put(2.6, Y0, 32.4, PI); hob.watch(v(0, 153, 0)); }, cam: { at: [4.0, 152.5, 36.6], look: [.6, 152.0, 14], mm: 26, to: {}, hand: .3, f: 9, wait: .9, focus: 'hob', play: 1 } },
    ],
    end() { hob.watch(null); stay(); },
  };
  // ---- the engine at the end of the line
  const Y = 150.05, light1 = [lamp(-.8, 1.9, .5, .8)];
  const boss = introduce(K, {
    lines: LINES.boss, light: light1,
    start() { go().boss(); put(0, Y, 21.5, PI); },
    shots: [
      { t: 3.0, light: [], go: () => walk(0, Y, 17.6, 1.35, PI), cam: { at: [2.7, 151.6, 26.0], look: [-.4, 152.3, 0], to: { at: [2.4, 151.3, 24.6] }, ease: 'lin', mm: 24, hand: .15, f: 8, focus: 'hob' } },
      { say: 0, pre: .7, post: .5, light: [], go() { put(0, Y, 17.6, PI); stay(); snd('trainhorn', v(0, 153, -8)); }, cam: { at: ['boss', 3.8, .2, 9.4], look: ['boss', 0, 1.1, 0], to: { at: ['boss', 3.0, .1, 7.8] }, ease: 'lin', mm: 30, hand: .35, f: 6 } },
      { say: 1, pre: .3, post: .6, mood: 'ok', cam: { at: before(.38, 2.0, .10), look: ['hob', 0, -.12, 0], to: { at: before(.34, 1.8, .08) }, ease: 'lin', mm: 46, hand: .25, f: 3 }, do: [[.7, () => hob.gesture('open')]] },
      { say: 2, pre: .8, post: .7, light: [], cam: { at: ['boss', -3.0, 1.0, 8.2], look: ['boss', 0, 1.5, 0], to: { at: ['boss', -2.6, 1.1, 7.4] }, ease: 'lin', mm: 40, hand: .3, f: 5 } },
      { say: 3, pre: .9, post: .8, ...duo(H, .5, 1.95, { col: '#ffe4c0', k: .8 }), do: [[1.0, () => hob.clock.set('happy', 6)]] },
      // now he is awake
      { say: 4, pre: .9, post: .6, light: [], do: [[.35, () => { act.boss.awake = true; snd('squeak', act.boss.pos, .6); }]], cam: { at: ['boss', 1.1, 1.6, 7.2], look: ['boss', 0, 1.6, 0], to: { at: ['boss', .8, 1.7, 6.0] }, ease: 'lin', mm: 40, hand: .3, f: 5 } },
      { t: 3.2, card: ['The Big Plough', 'Does not stop here'], light: [], go() { go().roar(); }, cam: { at: [2.6, 151.3, 21.6], look: [0, 152.6, -4], wait: 1.9, mm: 21, to: {}, hand: .8, f: 6, focus: 'boss', play: 1 } },
    ],
  }, { name: 'The Big Plough', sub: 'Does not stop here', col: '#d8342c', foe: () => act.boss, back: 5.6, cam: { a: .30, r: 11, y: 1.0, look: 3.0, mm: 26 }, act: 'spin' });
  // ---- and after it
  const W = [-15.2, Y, 32.4], bal = [-17, 39];
  const ride = () => { const s = S(), h = H(); h.pos.set(bal[0] + (s.bal || 0) * .12, s.balY + .04, bal[1]); h.vel.set(0, 0, 0); };
  const PULL = 2.9;   // how far from the middle of the train they walk
  const ending = {
    lines: LINES.ending, light: light1,
    start() { go().after(); stay(); put(1.7, Y, 14.6, PI + .12); go().master([-1.5, Y, 12.4], PI - .1, 'hold'); hob.watch(v(0, 152.6, 7)); K.music?.('calm'); },
    shots: [
      { say: 0, pre: 1.6, post: .8, light: [], cam: { at: [3.6, 151.0, 17.4], look: [-.1, 152.2, 7], to: { at: [3.1, 151.1, 16.4] }, ease: 'lin', mm: 28, hand: .2, f: 6, focus: 'plough' }, do: [[.1, () => snd('steam', v(0, 152, 5))]] },
      { say: 1, pre: .4, cut: .52, light: [{ at: [-1.2, 152.4, 15.4], col: '#ffe4c0', r: 5, k: .8 }], go() { go().master([-2.3, Y, 13.2], .9, 'hold'); }, cam: { at: ['master', 1.3, .10, 2.1], look: ['master', 0, -.06, 0], to: { at: ['master', 1.15, .08, 1.9] }, ease: 'lin', mm: 42, hand: .2, f: 3 } },
      // the two of them pull the blanket over it like a bed being made. Hob's right hand and the station master's left wing are on the train's side
      { on: 1, post: 2.0, light: [], go() { put(PULL, Y, 1.3, 0); go().master([-PULL, Y, 1.3], 0, 'pull'); go().bed(0); hob.watch(null); walk(PULL, Y, 5.0, 1.15, 0); }, each() { const h = H(); S().post.p.z = h.pos.z; hob.reach(v(h.pos.x - .42, Y + .95, h.pos.z - .18), 'R'); }, cam: { at: [-2.0, 156.6, 12.2], look: [0, 151.9, 3.0], to: { at: [-1.6, 155.9, 12.0], look: [0, 151.8, 4.0] }, ease: 'io', mm: 26, hand: .15, f: 9, focus: 'plough' } },
      { t: 3.6, light: [], go() { go().bed(1); stay(); hob.reach(null); put(2.9, Y, 7.4, PI + .75); hob.watch(v(0, 153, 5)); go().master([-2.65, Y, 5.6], .1, 'pat'); }, cam: { at: [-5.0, 152.2, 13.0], look: [-.2, 153.0, 4.4], to: { at: [-4.6, 152.2, 12.4], look: [-.2, 153.3, 4.4] }, ease: 'lin', mm: 23, hand: .15, f: 8, focus: 'plough' }, do: [[.5, () => go().bed(2)], [.6, () => snd('steam', v(0, 152, 5))]] },
      { say: 2, pre: 1.0, post: .6, light: [{ at: [6.6, 152.6, 15.6], col: '#ffe4c0', r: 5, k: .12 }], go() { go().bun([5.2, Y, 13.4], -.9); put(1.7, Y, 14.6, 1.65); hob.watch(null); }, cam: { at: [2.5, 151.35, 15.6], look: ['baker', 0, -.14, 0], to: { at: [2.8, 151.35, 15.2] }, ease: 'lin', mm: 38, hand: .2, f: 3.2, focus: 'baker' } },
      { t: 4.4, light: [], cam: { at: [-5, 154.6, 17], look: [22, 154.2, -14], to: { at: [-8, 156.5, 13], look: [28, 154.6, 0] }, ease: 'io', mm: 26, hand: .1, f: 12 } },
      { say: 3, pre: .4, post: .5, go() { go().ambrose([-3.0, Y, 17.2], 1.75); put(1.4, Y, 16.6, -1.45); }, light: [{ at: [-1.4, 152.6, 18.6], col: '#ffe4c0', r: 5, k: .8 }], cam: { at: ['ambrose', 2.0, -.05, 1.5], look: ['ambrose', 0, -.06, 0], to: { at: ['ambrose', 1.8, -.05, 1.35] }, ease: 'lin', mm: 40, hand: .2, f: 3 } },
      { say: 4, pre: .4, post: .6, mood: 'ok', cam: { at: before(-.45, 1.9, -.05), look: ['hob', 0, -.10, 0], to: { at: before(-.40, 1.7, -.05) }, ease: 'lin', mm: 46, hand: .2, f: 3 }, light: [lamp(-.9)], do: [[2.0, () => hob.gesture('open')]] },
      // the wagon with the poster
      { say: 5, pre: .9, cut: .40, go() { put(W[0] + 1.5, W[1], W[2], PI + .15); hob.watch(v(-15.5, 153, 27.4)); }, light: [], cam: { at: [-12.0, 151.4, 36.2], look: [-15.0, 152.4, 28], to: { at: [-12.6, 151.6, 35.2] }, ease: 'lin', mm: 28, hand: .2, f: 7, focus: 'hob' } },
      { on: 1, post: 1.0, light: [], cam: { at: [-15.2, 152.8, 34.6], look: [-15.4, 152.95, 29], to: { at: [-15.4, 152.95, 33.2] }, ease: 'lin', mm: 40, hand: .15, f: 9 } },
      { say: 6, pre: .3, post: .9, mood: 'wide', go() { turn(PI + 1.0, .5); }, cam: { at: before(.42, 1.7, -.05), look: ['hob', 0, -.08, 0], to: { at: before(.40, 1.45, -.05) }, ease: 'lin', mm: 50, hand: .25, f: 3 }, light: [lamp(.9)], do: [[.7, () => hob.gesture('double')]] },
      // he is on his way already
      { say: 7, pre: 1.5, post: .7, light: [{ at: () => { const p = K.who('stowe', v()); return [p.x + 2, p.y + .6, p.z + 1]; }, col: '#ffe4c0', r: 5, k: .9 }], go: () => go().off(), cam: { at: ['big', 8.4, 2.6, 1.6], look: ['big', 0, 3.2, 0], to: { at: ['big', 3.7, 1.95, .7], look: ['big', 0, 1.75, 0] }, d: 2.2, ease: 'io', mm: 32, hand: .35, f: 5, focus: 'stowe' } },
      { t: 3.0, light: [], go() { hob.watch(K.who('big', v())); H().yaw = 4.3; }, each: () => hob.watch(K.who('big', v())), cam: { at: [-10.6, 151.0, 36.4], look: [-20, 158, 16], to: { look: [-21, 160, 14] }, ease: 'lin', mm: 24, hand: .3, f: 9 } },
      { say: 8, pre: .4, post: .5, go() { put(-14.4, Y, 35.8, -.73); hob.watch(v(-17, 152, 39)); }, cam: { at: denCam(PI - .85, 2.0, .5), look: ['dennis', -.5, .22, .5], to: { at: denCam(PI - .75, 2.2, .55) }, ease: 'lin', mm: 30, hand: .2, f: 6, focus: 'dennis' }, light: [{ ...denL, at: denCam(PI - .3, 1.5, .8) }], do: [[1.6, () => hob.clock.set('happy', 4)]] },
      { say: 9, pre: 1.0, post: .4, mood: 'happy', go() { ride(); H().yaw = 1.2; hob.watch(null); }, each: ride, cam: { at: ['balloon', 2.3, .45, 1.6], look: ['hob', 0, 0, 0], mm: 38, hand: .2, f: 3.4, to: { at: ['balloon', 2.1, .42, 1.45] }, ease: 'lin' }, light: [lamp(.7)], do: [[.5, () => hob.gesture('point')]] },
      { t: 6.4, light: [], go() { go().away(); hob.watch(v(-17, 200, 0)); }, each: ride, cam: { at: [-9.8, 151.2, 41.5], look: ['balloon', 0, 1.6, 0], to: { at: [-8.8, 151.0, 43.5], look: ['balloon', 0, 1.0, 0] }, ease: 'io', mm: 24, hand: .25, f: 9, focus: 'balloon' }, do: [[.3, () => hob.gesture('both')], [2.4, () => go().horn()]] },
    ],
    end() { hob.watch(null); },
  };
  return { arrive, summit, boss, ending };
};
