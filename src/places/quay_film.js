// Pell Quay's scenes as films. What the words mean: src/film.js. The words themselves: src/story.js
import * as THREE from 'three'; import { LINES } from '../story.js';
export default K => {
  const { act, snd, v, rnd, sm, R, ui, audio, stage } = K, { sin, cos, PI, min, max, exp, hypot, atan2 } = Math, H = () => K.G.hero, hob = K.hob, fx = K.fx, qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), Y = v(0, 1, 0), Z = v(0, 0, 1), X = v(1, 0, 0);
  const night = K.place.night, day = K.place.env, FLOOR = 8.02, warm = '#ffc27a', moon = '#8fb4ff';
  // Dennis on his own. yaw: where his clock looks, tip: 0 upright, 1 on his side (across the way he rolls), spin: round himself
  const den = (p, yaw, tip = 0, spin = 0, lean = 0, side = 0) => { const a = act.den ??= { p: v(), q: new THREE.Quaternion() }; a.p.copy(p); a.q.setFromAxisAngle(Y, yaw + PI).multiply(qa.setFromAxisAngle(Z, tip * PI / 2)).multiply(qb.setFromAxisAngle(Y, spin)).multiply(qc.setFromEuler(new THREE.Euler(lean, 0, side))); hob.b.dennis.s.setScalar(.001); };
  const alone = v(-80.9, 8.34, 38.3), gate = v(-78.2, 8.28, 43.4), look = p => atan2(p[0] - act.den.p.x, p[2] - act.den.p.z);
  // he comes out of the gate on his side, runs out of push, stands up and rocks like a bottle
  const rollOut = t => {
    const T = 2.5, k = min(1, max(0, t) / T), e = 1 - (1 - k) ** 2.2, p = gate.clone().lerp(alone, e); p.x += sin(e * PI) * .55; const way = atan2(alone.x - gate.x, alone.z - gate.z), left = (1 - e) * gate.distanceTo(alone) / .24, up = sm(T - .12, T + .28, t), w = max(0, t - T - .1), rock = exp(-w * 2.1) * (w > 0 ? 1 : 0), face = 2.55;
    p.y = FLOOR + .24 + up * .08 + (t < .35 ? 0 : 0); den(p, way + (face - way) * up, 1 - up, left * (1 - up), sin(w * 11) * .30 * rock, cos(w * 9) * .26 * rock); act.den.r = { t, k };
    if (k < 1 && Math.random() < .5) fx.p({ x: p.x + rnd(-.1, .1), y: p.y + .15, z: p.z, vy: rnd(.3, .8), vx: rnd(-.2, .2), life: rnd(.6, 1.4), s0: .12, s1: .5, c: [.35, .33, .36], k: .5, kind: 2 }, false);
  };
  const smoke = (p, n = 1, s = 1) => { for (let i = 0; i < n; i++) fx.p({ x: p.x + rnd(-.3, .3) * s, y: p.y, z: p.z + rnd(-.3, .3) * s, vx: rnd(-.15, .25), vy: rnd(.5, 1.1), vz: rnd(-.2, .1), life: rnd(1.6, 3), s0: .3 * s, s1: 1.3 * s, c: [.30, .30, .36], k: .42, kind: 2 }, false); };
  const hole = v(-79.8, 12.9, 46.2), dark = () => { for (const g of K.foes.values()) g.B.on = false; }, beep = n => { hob.clock.time = `0:0${n}`; hob.clock.set('time', 0); snd('beep', act.den.p); act.pulse = 1; };
  const put = (x, z, yaw, y = x > 0 ? 6.25 : FLOOR) => { const h = H(); h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; };
  const walk = (x, z, s, face) => { act.walk = { to: v(x, 8, z), v: s, face }; }, stay = () => { act.walk = null; H().vel.set(0, 0, 0); };
  const door = k => { act.door = k; }, turn = (yaw, sec = .6) => { act.turn = { from: H().yaw, to: yaw, t: 0, d: sec }; };
  // light on faces: from the side of the lens and from behind
  const lantern = { at: [-82.6, 10.5, 40.4], col: warm, r: 6.5, k: .28 }, glow = { at: () => !act.den ? [-80, 2, 40] : [act.den.p.x + sin(2.55) * .5, 8.5, act.den.p.z + cos(2.55) * .5], col: '#ff4a22', r: 2.2, k: () => .10 + (act.pulse = (act.pulse || 0) * .93) * .55 }, out = { at: [-82.2, 9.9, 42.2], col: '#ffb765', r: 7, k: () => (act.door || 0) * 1.1 }, nightRim = { at: [-84.5, 11, 41.8], col: moon, r: 6, k: .9 };
  const nightSet = () => { R.env(night); K.G.quiet = true; stage.still = true; stage.barge.on = false; dark(); hob.on = false; act.door = 0; };
  const D = 'dennis', FY = 2.55;   // where Dennis looks when he has come to rest
  const intro = {
    lines: LINES.intro, light: [lantern, glow, out],
    start() { nightSet(); K.music('night'); act.f = null; hob.clock.time = '0:09'; },
    shots: [
      // the sky, down over the sleeping market; across from it the one shop with its lights on
      { t: 4.8, cam: { at: [-85.2, 12.6, 39.6], look: [-62, 36, -10], to: { at: [-84.0, 10.6, 37.4], look: [-74.5, 9.6, 10] }, mm: 24, hand: .1, f: 16 } },
      { t: 3.4, cam: { at: [-76.2, 8.5, 31.0], look: [-80.4, 10.8, 42], to: { at: [-76.9, 8.75, 32.6], look: [-80.2, 11.5, 42] }, mm: 27, ease: 'lin', f: 4, focus: [-80.5, 10, 41.6] }, do: [[1.0, () => { snd('fall'); act.f = { t: 0, at: hole }; }]] },
      // the flower boxes and the lantern begin to tremble
      { t: 1.0, cam: { at: [-84.4, 10.6, 37.2], look: [-81.2, 14.3, 42], to: { look: [-80.4, 14.6, 42] }, mm: 40, ease: 'in', hand: 1.4, roll: .10, f: 4, focus: [-81.4, 14, 41.6] } },
      { t: 2.5, cam: { at: [-85.6, 8.45, 32.6], look: [-80.0, 11.6, 43], to: { at: [-85.8, 8.45, 32.2] }, ease: 'out', mm: 30, hand: .6, f: 5, focus: [-80, 11, 42] }, each: t => { if (act.f?.hit && t > .9) smoke(hole, Math.random() < .25 ? 1 : 0, 1.6); } },
      // nothing. Then something comes out of the gate
      { t: 5.2, go() { act.f = null; hob.clock.time = '0:09'; hob.clock.set('time', 0); rollOut(-1); }, cam: { at: [-81.35, 8.26, 36.35], look: [-78.6, 8.75, 42.4], to: { look: [-80.6, 8.42, 39.2] }, wait: 1.3, d: 2.6, mm: 38, hand: .2, f: 2, rack: [1.4, 3.3, alone], focus: [-78, 9, 42.4] }, light: [{ at: [-77.8, 9.6, 41.6], col: warm, r: 6, k: 1.1 }, glow, { at: [-82.4, 9.2, 39.6], col: moon, r: 4, k: .8 }],
        do: [[.55, () => { snd('crate', v(-78, 9, 44)); }], [.8, () => snd('metal', v(-78, 9, 44))], [1.0, () => snd('tink', v(-78, 9, 44))], [3.7, () => snd('clack', alone)], [3.95, () => snd('clack', alone, .6)], [4.15, () => snd('clack', alone, .4)]], each(t) { rollOut(t - 1.1); if (t < 2.2 && Math.random() < .5) fx.puff(v(-78 + rnd(-1.4, 1.4), 8.5, 42.2), 1, '#8d8378', .8, 1.6, 1.4, .3); smoke(alone, Math.random() < .04 ? 1 : 0, .4); } },
      { say: 0, pre: .5, cut: .80, cam: { at: [-80.15, 8.34, 36.75], look: [D, .02, .06, 0], to: { at: [-80.25, 8.36, 36.98] }, ease: 'lin', mm: 62, hand: .15, f: 5 }, do: [[.5, () => beep(9)], [1.25, () => beep(8)], [2.0, () => beep(7)]] },
      // over his shoulder: the light in the door, and who comes out of it
      { on: 1, t: 5.0, go() { hob.on = true; hob.mood = 'tired'; put(-82.45, 42.62, PI); hob.watch(v(-82.2, 9.0, 30)); door(0); }, cam: { at: [-80.35, 8.60, 36.3], look: [-81.75, 9.05, 41.4], to: { at: [-80.5, 8.60, 36.9] }, ease: 'io', mm: 38, hand: .2, f: 2.6, focus: [-82.2, 9.1, 41.5] },
        do: [[.55, () => { snd('clack', v(-82.2, 9, 41.6)); hob.gesture('door', 'R'); }], [.75, () => { act.swing = { t: 0, d: 1.0 }; snd('squeak', v(-82.2, 9, 41.6), .5); }], [1.9, () => hob.watch(v(-86, 9, 37))], [2.45, () => { hob.watch(v(-78, 9, 37)); walk(-82.15, 40.5, 1.05, 2.6); }], [3.7, () => hob.watch(alone)], [4.0, () => hob.gesture('startle')]],
        each(t) { const w = (act.door || 0) * 1.42; if (t > .3 && t < 1.25) hob.reach(v(-81.6 - cos(w) * 1.06, 9.05, 41.74 + sin(w) * 1.06), 'L'); else hob.reach(null); } },
      { t: 1.5, go() { put(-82.15, 40.5, 2.6); stay(); hob.watch(alone); }, mood: 'wide', cam: { at: ['hob', 1.05, -.12, -1.95], look: ['hob', .10, -.10, 0], to: { at: ['hob', .98, -.12, -1.80] }, ease: 'lin', mm: 50, hand: .3, f: 3.5 }, do: [[.5, () => hob.gesture('peek')]] },
      { say: 1, pre: .35, post: .55, cam: { at: [-80.2, 8.36, 36.9], look: [D, .02, .06, 0], mm: 66, hand: .12, f: 5 }, do: [[.35, () => beep(7)]] },
      { say: 2, pre: .25, post: .35, mood: 'angry', cam: { at: ['hob', .98, -.12, -1.75], look: ['hob', .10, -.09, 0], mm: 55, hand: .3, f: 3.5 } },
      { say: 3, pre: .3, post: .4, cam: { at: [-81.75, 9.35, 39.5], look: [D, 0, .02, 0], to: { at: [-81.7, 9.3, 39.4] }, ease: 'lin', mm: 44, hand: .5, f: 4 }, do: [[.3, () => { act.wob = 1; }]] },
      // from below: him, and what is left of it
      { say: 4, pre: 1.0, post: .7, go() { put(-82.0, 38.6, .5); hob.watch(v(-79.8, 13, 43)); }, mood: 'sad', cam: { at: [-83.0, 8.35, 36.5], look: [-81.0, 11.3, 41.5], to: { at: [-83.1, 8.35, 36.3] }, ease: 'lin', mm: 25, hand: .3, f: 5, focus: 'hob' }, light: [{ at: [-83.2, 9.6, 37.4], col: moon, r: 5, k: .7 }, glow, { at: [-79, 14.6, 43.4], col: '#ff8a4a', r: 4, k: .7 }], each: () => smoke(hole, Math.random() < .10 ? 1 : 0, .8) },
      { say: 5, pre: .25, cut: .52, go() { put(-81.9, 39.6, 2.45); hob.watch(alone); }, mood: 'ok', cam: { at: [-79.3, 8.42, 37.35], look: [-81.1, 8.72, 38.75], to: { at: [-79.45, 8.42, 37.3] }, ease: 'lin', mm: 34, hand: .2, f: 2.6, focus: D } },
      { on: 1, post: 1.2, mood: 'ok', cam: { at: ['hob', .75, -.06, -1.85], look: ['hob', .06, -.09, 0], to: { at: ['hob', .68, -.06, -1.62] }, ease: 'lin', mm: 55, hand: .3, f: 3.5 }, do: [[.3, () => hob.look1('flat', 1.4)], [1.3, () => hob.watch(v(-79, 10.5, 24))], [2.3, () => hob.gesture('sigh')]] },
      // he goes in. The bomb looks after him, and follows
      { say: 6, pre: .2, post: 2.6, mood: 'tired', go() { put(-81.9, 39.6, 2.45); hob.watch(null); turn(-.18, .7); den(alone, look([-82.2, 0, 41.6])); }, cam: { at: [-80.2, 8.55, 34.9], look: [-81.7, 9.15, 41], to: { at: [-80.2, 8.75, 34.2] }, ease: 'io', mm: 35, hand: .15, f: 3.2, focus: 'hob' },
        do: [[.75, () => walk(-82.35, 43.6, 1.25, 0)]], each(t) { const u = t - 2.7; if (u > 0) { const n = 3, j = min(n - .001, u / .62), i = Math.floor(j), k = j - i, a = alone.clone().lerp(v(-82.3, 8.34, 42.7), (i + sm(.15, .85, k)) / n); a.y += sin(PI * sm(.1, .9, k)) * .34; den(a, look([-82.2, 0, 44]), 0, 0, .25 * sin(k * PI * 2)); act.hop ??= -1; if (i !== act.hop) { act.hop = i; snd('double', a); for (let q = 0; q < 6; q++) fx.p({ x: a.x, y: a.y - .3, z: a.z, vx: rnd(-.6, .6), vy: rnd(-2.4, -.8), vz: rnd(-.6, .6), life: rnd(.15, .35), s0: .13, s1: .04, c: [1, rnd(.4, .7), .15], k: 3, kind: 0 }); fx.puff(a, 2, '#cfc4b0', .25, 1, .5); } } } },
      // ---- morning: the same roof, and what has come in the night
      { t: 4.4, go() { act.hop = undefined; act.f = null; act.door = 0; act.den = null; R.env(day); K.music('calm'); stage.still = false; stage.barge.on = true; for (const g of K.foes.values()) g.B.on = true; hob.on = false; stay(); hob.mood = 'ok'; }, light: [], cam: { at: [-80.6, 13.7, 49.0], look: [-78, 13.6, 30], to: { at: [-78.0, 21.0, 60.0], look: [-70, 26, -30] }, ease: 'io', mm: 24, hand: .1, f: 9 }, card: ['Pell Quay', 'Low Tilly'] },
      { say: 7, off: 1, pre: 1.0, cut: .36, light: [], go() { snd('tannoy'); }, cam: { at: [-70, 15, 20], look: () => [stage.bargeAt.x, stage.bargeAt.y - 6, stage.bargeAt.z], to: { at: [-68, 15, 18] }, ease: 'lin', mm: 62, hand: .3, f: 12 } },
      // the yellow van, and its owner
      { on: 1, cut: .74, go() { hob.on = true; put(-81.6, 40.4, 2.0); hob.watch(v(-74, 9, 42)); den(v(-80.8, 8.34, 39.7), 2.2); hob.gesture('hips'); }, cam: { at: [-69.4, 8.6, 37.2], look: [-72.6, 9.2, 43], to: { at: [-70.0, 8.6, 37.9] }, ease: 'lin', mm: 32, hand: .25, f: 4 }, light: [] },
      { on: 1, post: .7, cam: { at: ['hob', 1.5, -.10, -1.6], look: ['hob', .02, -.12, 0], to: { at: ['hob', 1.4, -.10, -1.45] }, ease: 'lin', mm: 50, hand: .3, f: 3.2 }, light: [{ at: [-79.6, 10.0, 38.2], col: '#ffe9cc', r: 5, k: 1.0 }], do: [[1.2, () => hob.watch(v(-80.8, 8.3, 39.7))], [1.9, () => hob.look1('away', 1)]] },
      // up goes a house
      { say: 8, off: 1, pre: .5, cut: .56, light: [], go() { snd('beam'); act.house = { t: 0, p: v(-60, 13, -34), M: new THREE.Matrix4().makeTranslation(-60, 13, -34) }; K.shake(.45); }, cam: { at: [-76.5, 11.5, -45.5], look: [-61, 16.5, -34], to: { at: [-76.9, 11.45, -45.9], look: [-60, 24, -34] }, ease: 'in', mm: 24, hand: .9, f: 11 } },
      { on: 1, post: .3, light: [], cam: { at: [-79.5, 13.4, 14], look: () => [-60, 17 + act.house.y - 13, -34], mm: 60, hand: .5, f: 9, lag: 3 } },
      { say: 9, off: 1, pre: .3, post: .5, go() { put(-81.7, 38.0, PI - .3); hob.watch(v(-64, 24, -34)); den(v(-80.75, 8.34, 37.8), PI - .3, 0, 0, -.25); }, cam: { at: [-83.0, 8.75, 41.3], look: [-79.6, 10.9, 30], to: { at: [-82.9, 8.65, 41.0], look: [-79.4, 11.4, 30] }, ease: 'lin', mm: 28, hand: .25, f: 5, focus: 'hob' }, light: [{ at: [-83.6, 10.4, 39.6], col: '#ffd9a0', r: 5, k: .9 }] },
      { say: 10, pre: .5, post: .5, mood: 'wide', go() { hob.watch(v(-70, 15.5, 14)); }, cam: { at: ['hob', .70, -.10, -2.0], look: ['hob', .06, -.10, 0], to: { at: ['hob', .58, -.10, -1.65] }, ease: 'lin', mm: 52, hand: .3, f: 3.5 }, light: [{ at: [-80.4, 10, 36.6], col: '#fff0d8', r: 4.5, k: 1.2 }], do: [[2.2, () => hob.look1('wry', 1.4)]] },
      { say: 11, pre: .2, post: .55, go() { den(v(-80.75, 8.34, 37.8), PI + .15); hob.watch(v(-80.75, 8.3, 37.8)); }, cam: { at: [-80.35, 8.36, 35.0], look: [-81.12, 8.74, 38], to: { at: [-80.42, 8.36, 35.2] }, ease: 'lin', mm: 42, hand: .2, f: 2, focus: D, rack: [2.1, 2.7, 'hob'] }, light: [{ at: [-79.8, 9.6, 36.2], col: '#fff0d8', r: 4.5, k: 1.2 }] },
      // the crank, the bomb on his back, and off
      { say: 12, pre: 1.15, post: 1.9, mood: 'ok', go() { put(-81.7, 38.0, PI - .1); hob.watch(null); hob.play('spin', 1.4); act.hopOn = 0; }, light: [{ at: [-80.2, 9.7, 35.8], col: '#fff0d8', r: 5, k: 1.2 }], cam: { at: [-81.2, 8.35, 35.3], look: [-81.6, 8.95, 38], wait: 2.3, mm: 34, to: {}, hand: .25, f: 2.8, focus: 'hob', play: 1 },
        each(t) { const u = t - 1.75; if (u < 0) { den(v(-80.75, 8.34, 37.8), PI - .1); return; } const k = min(1, u / .5), b = K.back(); if (k < 1) { const p = v(-80.75, 8.34, 37.8).lerp(b.p, sm(0, 1, k)); p.y += sin(k * PI) * .75; den(p, PI - .1, 0, 0, sin(k * PI) * .6); act.den.q.slerp(b.q, k * k); if (!act.hopOn) { act.hopOn = 1; snd('double', p); fx.puff(p, 4, '#cfc4b0', .3, 1.4, .5); } } else if (act.den) { act.den = null; hob.b.dennis.s.setScalar(1); snd('caught', H().pos); hob.gesture('catch'); hob.sq.kick(-3); hob.clock.set('happy', 1.6); } } },
    ],
    end() { act.hopOn = undefined; },
  };
  // ---- the lighthouse, and who is in charge of it
  const sun = [{ at: ['hob', 1.2, .7, 1.6], col: '#fff0d8', r: 4, k: 1.0 }], roar = () => { const f = act.boss; if (f) { f.to('roar'); f.phase = 0; snd('roar', f.pos); K.shake(1); } };
  const boss = {
    lines: LINES.boss, light: sun,
    start() { K.go.boss(); put(77.2, 39.6, 0); hob.watch(v(78, 12.6, 52)); },
    shots: [
      // from under the machine: a small person comes across the empty square
      { t: 3.1, light: [], go: () => walk(77.4, 42.6, 1.35, 0), cam: { at: [80.2, 6.5, 57.6], look: [77.6, 7.3, 43], to: { at: [79.7, 6.5, 57.0] }, ease: 'lin', mm: 34, hand: .15, f: 3, focus: 'hob' }, do: [[2.3, () => hob.gesture('peek')]] },
      { say: 0, pre: .7, post: .5, light: [], go() { put(77.4, 42.6, 0); stay(); snd('squeak', v(78, 10, 52), .6); }, cam: { at: [76.5, 6.75, 40.3], look: [77.6, 8.2, 46], to: { at: [76.45, 6.7, 40.0], look: [77.9, 11.6, 52] }, d: 1.7, ease: 'io', mm: 24, hand: .35, f: 6, focus: 'boss' } },
      // what he sees of Hob
      { say: 1, pre: .35, post: .45, mood: 'ok', cam: { at: ['hob', .55, .75, 2.05], look: ['hob', 0, -.14, 0], to: { at: ['hob', .5, .7, 1.85] }, ease: 'lin', mm: 48, hand: .25, f: 3 }, do: [[1.5, () => hob.gesture('point')]] },
      { say: 2, pre: .3, cut: .60, light: [], cam: { at: ['boss', -2.2, -1.5, -6.4], look: ['boss', 0, -.1, 0], to: { at: ['boss', -2.0, -1.3, -5.7] }, ease: 'lin', mm: 44, hand: .35, f: 5, roll: .03 } },
      { on: 1, post: .9, mood: 'ok', cam: { at: ['hob', -.60, .05, 1.65], look: ['hob', 0, -.10, 0], to: { at: ['hob', -.54, .03, 1.48] }, ease: 'lin', mm: 52, hand: .25, f: 3 }, light: [{ at: ['hob', -1.4, .7, 1.4], col: '#fff0d8', r: 4, k: 1 }], do: [[.5, () => hob.look1('flat', 1.4)], [1.1, () => hob.gesture('scratch')]] },
      // so he turns round, for the other one to say it
      { say: 3, pre: 1.15, post: .9, cam: { at: [78.35, 7.05, 45.1], look: ['dennis', 0, .16, 0], to: { at: [78.2, 7.05, 44.85] }, ease: 'lin', mm: 48, hand: .2, f: 2.6, focus: 'dennis' }, light: [{ at: ['hob', 1.4, .5, 1.6], col: '#fff0d8', r: 4, k: 1 }], do: [[.15, () => { hob.watch(null); turn(PI * .92, .75); }], [1.0, () => hob.clock.set('happy', 6)]] },
      { t: .9, light: [], cam: { at: ['boss', .3, -.7, -4.6], look: ['boss', 0, -.05, 0], mm: 50, hand: .3, f: 5 } },
      { t: 3.2, light: [], card: ['The Foreman', 'Acting Site Manager'], go() { turn(0, .45); roar(); }, cam: { at: [75.4, 6.75, 39.2], look: [78, 10.9, 52], wait: 1.9, mm: 22, to: {}, hand: .8, f: 6, focus: 'boss', play: 1 } },
    ],
  };
  // ---- the end of the quay
  // what is left of him: his head, on the ground
  const HEAD = v(73.6, 6.2, 48.6); let wreck = null;
  const lay = on => { if (on) { const B = wreck ??= new K.Body(R, 'foreman'); B.on = true; B.root.makeScale(1e-4, 1e-4, 1e-4).setPosition(HEAD); const t = K.T, talk = ui.who === 'foreman' && ui.sp ? .25 + .25 * sin(t * 15) : 0; B.b.cab.loose = new THREE.Matrix4().compose(v(HEAD.x, HEAD.y + .30, HEAD.z), qa.setFromEuler(new THREE.Euler(.10 - talk * .12, 2.35, .20)), v(1, 1, 1)); B.b.jaw.q.setFromEuler(new THREE.Euler(talk, 0, 0)); B.flush(); if (Math.random() < .25) smoke(v(HEAD.x, HEAD.y + 1.4, HEAD.z), 1, .4); if (Math.random() < .05) fx.sparks(v(HEAD.x + rnd(-.5, .5), HEAD.y + .6, HEAD.z), 3, '#ffd27a', 3); } else if (wreck) wreck.on = false; };
  const beam = { at: [78, 13, 60], col: '#8fefff', r: 26, k: .9 };
  const stoweTurn = (yaw, sec) => { act.stTurn = { from: act.st.yaw, to: yaw, t: 0, d: sec }; };
  const ending = {
    lines: LINES.ending, light: sun,
    start() { K.go.after(); H().lock = true; R.env(day); K.G.quiet = true; stay(); act.at = { cab: o => o.copy(HEAD).setY(HEAD.y + 1.4), top: o => o.set(78, 24 + (act.tower ? 46 * min(1, act.tower.t / 4.6) ** 2.4 : 0), 63.5) }; hob.watch(HEAD); },
    shots: [
      { say: 0, pre: 1.5, post: 1.0, each: () => lay(1), go() { put(77.75, 45.65, -.92); }, light: [], cam: { at: [78.0, 7.0, 43.1], look: [74.4, 7.35, 48.0], to: { at: [77.8, 6.95, 43.35] }, ease: 'lin', mm: 30, hand: .2, f: 3, focus: 'cab' } },
      // the light begins to hum
      { t: 1.7, light: [beam], go() { snd('beam'); act.tower = { t: 0 }; K.shake(.5); }, cam: { at: [73.6, 6.5, 57.6], look: [77.6, 7.9, 63.4], to: { look: [77.8, 9.6, 63.4] }, ease: 'in', mm: 26, hand: 1.1, f: 8 }, each(t) { lay(1); if (Math.random() < .16) fx.puff(v(78 + rnd(-4, 4), 6.3, 62 + rnd(-2, 1)), 1, '#cfc4b0', .7, 1.4, 1, .5); } },
      { t: 2.8, light: [beam], go() { lay(0); put(77, 44.6, .06); hob.watch(null); }, cam: { at: [75.6, 6.9, 40.6], look: [78, 15, 63.5], to: { at: [75.4, 6.75, 39.4], look: [78, 36, 63.5] }, ease: 'io', mm: 21, hand: .5, f: 9 } },
      { say: 1, pre: 1.0, post: .6, go() { hob.watch(v(80, 40, 66)); }, mood: 'sad', cam: { at: ['hob', .62, -.22, 2.0], look: ['hob', .02, -.08, 0], to: { at: ['hob', .55, -.22, 1.65] }, ease: 'lin', mm: 50, hand: .25, f: 3 }, light: [{ at: ['hob', .4, 1.8, 1.2], col: '#9ff0ff', r: 5, k: t => .7 + .5 * sin(t * 2.1) }, { at: ['hob', -1.3, .5, 1.4], col: '#fff0d8', r: 4, k: .7 }], do: [[.2, () => { act.tower = null; }]] },
      // a voice from the side, before we see whose
      { say: 2, off: 1, pre: .2, cut: .28, mood: 'ok', go() { K.go.stowe(); act.st.p.set(70.2, 6.2, 51.0); act.st.yaw = -2.5; }, cam: { at: ['hob', .55, -.18, 1.68], look: ['hob', .02, -.08, 0], mm: 50, hand: .25, f: 3 }, do: [[.45, () => hob.watch(v(70.2, 7.4, 51))]] },
      { on: 1, post: .5, light: [{ at: [69.4, 8.4, 47.6], col: '#fff0d8', r: 5, k: .8 }], cam: { at: [68.3, 7.55, 47.2], look: ['stowe', 0, -.20, 0], to: { at: [68.5, 7.5, 47.5] }, ease: 'lin', mm: 42, hand: .2, f: 3.2 } },
      { say: 3, pre: .6, post: .5, light: [], go() { K.go.measure(); act.st.yaw = 2.6; snd('squeak', v(71, 6.4, 53), .5); }, cam: { at: [73.0, 6.6, 48.6], look: [70.2, 7.15, 51.2], to: { at: [72.7, 6.6, 48.85] }, ease: 'lin', mm: 34, hand: .2, f: 4, focus: 'stowe' } },
      // he sees Hob. Hob has been there all the time
      { say: 4, pre: 1.25, post: .7, go() { act.st.tape = false; act.st.yaw = -2.6; put(75.2, 47.15, -.92); hob.watch(null); }, light: [{ at: [71.6, 8.2, 47.8], col: '#fff0d8', r: 4.5, k: .8 }], cam: { at: [75.75, 7.45, 44.9], look: ['stowe', .15, -.12, 0], to: { at: [75.65, 7.45, 45.05] }, ease: 'lin', mm: 56, hand: .2, f: 3, focus: 'stowe' }, do: [[.45, () => stoweTurn(2.36, .7)]] },
      { t: 3.0, light: [beam], go() { K.go.stoweup(); hob.watch(null); }, cam: { at: [74.6, 6.6, 44.2], look: [70.3, 7.6, 51], to: { look: [70.2, 27, 53] }, ease: 'in', mm: 24, hand: .4, f: 8 } },
      // ---- home, and a van that will not go
      { say: 5, pre: 1.5, post: .5, mood: 'tired', go() { K.go.van(); act.stTurn = null; hob.watch(stage.vanP.clone().add(v(0, 1.1, 0))); hob.gesture('hips'); }, light: [{ at: [-75.6, 10, 38.4], col: '#fff0d8', r: 5, k: .9 }], cam: { at: [-78.2, 8.9, 37.0], look: [-73.0, 9.05, 41.6], to: { at: [-77.6, 8.9, 37.3] }, ease: 'lin', mm: 34, hand: .25, f: 3.4, focus: 'hob' }, do: [[2.4, () => hob.gesture('sigh')]] },
      { say: 6, pre: .3, post: .35, light: [{ at: [-75.2, 9.9, 38.6], col: '#fff0d8', r: 4, k: 1 }], cam: { at: [-75.3, 8.62, 38.3], look: ['dennis', 0, .18, 0], to: { at: [-75.2, 8.62, 38.4] }, ease: 'lin', mm: 48, hand: .2, f: 2.6, focus: 'dennis' } },
      { say: 7, pre: .3, post: 1.3, mood: 'ok', light: [{ at: [-75.6, 9.9, 41.8], col: '#fff0d8', r: 4, k: 1 }], cam: { at: ['hob', -1.55, -.10, 1.15], look: ['hob', 0, -.10, 0], to: { at: ['hob', -1.4, -.10, 1.0] }, ease: 'lin', mm: 52, hand: .2, f: 3 }, do: [[1.3, () => { const h = H(); hob.watch(v(h.pos.x - 2 * sin(h.yaw) - 1.4, 8.9, h.pos.z - 1.2)); }], [1.75, () => hob.look1('wry', 2)]] },
      { say: 8, pre: .7, post: 1.0, light: [{ at: [-74.4, 9.8, 37.8], col: '#fff0d8', r: 4, k: 1 }], cam: { at: [-74.25, 8.72, 37.85], look: ['dennis', 0, .14, 0], to: { at: [-74.2, 8.72, 38.0] }, ease: 'lin', mm: 52, hand: .2, f: 2.4, focus: 'dennis' } },
      { t: 1.7, light: [], go() { K.go.fly(); }, cam: { at: [-68.6, 8.4, 36.2], look: [-73.0, 9.3, 42.4], mm: 28, hand: 1.0, f: 7, roll: .05, to: { at: [-68.4, 8.4, 35.8] } } },
      { t: 3.0, light: [], cam: { at: [-81, 14.3, 47.5], to: { at: [-80.6, 15.2, 49] }, look: () => { const p = stage.van.root.elements; return [p[12], p[13], p[14]]; }, mm: 30, hand: .5, f: 11, lag: 6 } },
    ],
    end() { lay(0); act.at = null; act.stTurn = null; },
  };
  return { intro, boss, ending };
};
