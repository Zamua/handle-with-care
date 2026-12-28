// The opening's two scenes as films. What the words mean: src/film.js
import * as THREE from 'three'; import { duo } from '../../film.js'; import { LINES } from './start_story.js';
export default K => {
  const { act, snd, v, sm } = K, { sin, cos, PI, min, max } = Math, H = () => K.G.hero, hob = K.hob, go = () => K.own.go, Y = v(0, 1, 0), qa = new THREE.Quaternion();
  const den = (p, yaw, lean = 0) => { const a = act.den ??= { p: v(), q: new THREE.Quaternion() }; a.p.copy(p); a.q.setFromAxisAngle(Y, yaw + PI).multiply(qa.setFromEuler(new THREE.Euler(lean, 0, 0))); K.hob.b.dennis.s.setScalar(.001); }, back = () => { act.den = null; K.hob.b.dennis.s.setScalar(1); };
  const lamp = (a = .6, r = 1.8, y = .5, k = 1, col = '#ffe0b4') => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + a) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + a) * r]; }, col, r: 4, k }), from = (a, r, y = 0, w = 'hob') => () => { const h = H(), p = K.who(w, v()); return [p.x + sin(h.yaw + a) * r, p.y + y, p.z + cos(h.yaw + a) * r]; };
  const roof = () => K.G.checks.find(c => c.id === 'roof'), fly = v(), UPY = .12;
  // the balloon goes from one place to another, he stands in it. seat: Dennis stands on the box beside him and turns his back to him
  const ride = (a, b, sec, yaw, seat) => (t, dt) => { const k = min(1, t / sec); fly.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + sin(K.T * .9) * .10, a[2] + (b[2] - a[2]) * k); go().balloon(fly); const h = H(); h.pos.set(fly.x + .30, fly.y + UPY, fly.z - .25); h.vel.set(0, 0, 0); h.yaw = yaw; h.st = 'ground'; h.lock = true; h.landT = 9; if (seat) { const c = cos(.5), s = sin(.5), x = -.55, z = .55; den(v(fly.x + x * c + z * s, fly.y + 1.02, fly.z - x * s + z * c), yaw + (seat === 2 ? 0 : PI * .9), 0); } };
  const TO = [8, 66.0, -34], A = [36, 104, 128], B1 = [34, 94, 92], C = [30, 88, 60], D = [22, 76, 6];
  const arrive = {
    lines: LINES.arrive, light: [lamp()],
    start() { K.music('calm'); K.G.quiet = true; K.stage.van.on = false; },
    shots: [
      { t: 6.2, card: ['Overmuch', ''], light: [], each: ride(A, B1, 6.2, PI - .5), cam: { at: [16, 98, 168], look: [48, 92, 40], to: { at: [8, 108, 150], look: [80, 84, -57] }, ease: 'io', mm: 24, hand: .12, f: 14 } },
      { say: 0, pre: .5, post: .3, each: ride(B1, C, 13, PI - .5, 1), cam: { at: from(-.9, 2.3, .15), look: ['dennis', 0, .05, 0], to: { at: from(-.8, 2.0, .12) }, ease: 'lin', mm: 36, hand: .25, f: 4, focus: 'dennis' }, do: [[.1, () => hob.clock.set('talk', 1)]] },
      { say: 1, pre: .4, post: .5, mood: 'ok', each: ride([33.3, 92.7, 85], C, 11, PI - .5, 1), cam: { at: from(-.45, 1.75, .02), look: ['hob', 0, -.10, 0], mm: 46, hand: .25, f: 3 }, light: [lamp(-.8)], do: [[1.0, () => hob.gesture('open')]] },
      // the whole city, down the great street to the clock
      { say: 2, pre: 2.2, post: .4, light: [], each: ride(C, D, 9, 1.9, 2), cam: { at: from(PI - .55, 3.2, .75), look: from(-.1, 14, -1.6), to: { at: from(PI - .5, 2.6, .60) }, ease: 'lin', mm: 25, hand: .15, f: 14 }, do: [[2.4, () => hob.clock.set('happy', 3)]] },
      { say: 3, pre: .3, post: .6, mood: 'ok', go: back, each: ride([25, 82, 30], D, 9, 1.9), ...duo(H, .42, 1.8, { col: '#ffe0b4' }) },
      { t: 1.9, play: 1, light: [], go() { back(); const c = roof(); go().balloon(v(TO[0] - 3.2, TO[1] + .4, TO[2] + 3.4)); go().drift(); H().put(c.p.x, c.p.y + .05, c.p.z, c.yaw); K.cam.snap(H(), c.yaw); snd('land', c.p, .3); }, cam: { at: [2.5, 70.5, -31.5], look: [30, 68, -40], mm: 26, f: 14, play: 1 } },
    ],
    end() { back(); },
  };
  // Dot comes along the pavement much too fast, and past him
  const goal = () => K.G.city.goals.dot, dotAt = v(), P0 = () => { const g = goal(); return [g.x, g.y, g.z]; };
  const stand = () => { const h = H(), g = goal(); if (h.seat) K.G.city.board.off(); h.put(g.x - 1.6, g.y + .02, g.z - 3.4, 0); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; h.yaw = Math.atan2(1.6, 3.4); }, onBoard = (z, x = 0, yaw = PI) => { const g = goal(), B = K.G.city.board; B.pos.set(g.x + .7 + x, g.y + .04, g.z + z); B.yaw = yaw; B.vel.set(0, 0, 0); go().dot(dotAt.set(B.pos.x, B.pos.y + .34, B.pos.z).clone(), yaw); };
  const rest = () => { const g = goal(), B = K.G.city.board, n = K.G.other.find(e => e.k === 'npc' && e.id === 'dot'); B.pos.set(g.x + .8, g.y + .04, g.z + 2.9); B.yaw = 2.6; go().dot(v(...n.p), n.a * PI / 180); }, toDot = { at: () => { const g = goal(); return [g.x - 1.0, g.y + 2.0, g.z - 1.4]; }, col: '#ffe8c8', r: 4, k: 1 };
  // the board on the pavement, with Dennis on it from way 1 on. up: how high it floats over where it lay
  const B = () => K.G.city.board, BM = new THREE.Matrix4(), lay = (way, up = 0) => { const b = B(); K.own.riding.lay(BM.makeRotationAxis(Y, b.yaw).setPosition(b.pos.x, b.pos.y + .22 + up, b.pos.z), way); }, near = () => { rest(); const b = B(), h = H(); h.pos.set(b.pos.x - 1.9, goal().y + .02, b.pos.z - 1.7); h.yaw = Math.atan2(b.pos.x - h.pos.x, b.pos.z - h.pos.z); h.vel.set(0, 0, 0); };
  // x to its right, z to its nose
  const board = (x, y, z) => () => { const b = B(), s = sin(b.yaw), c = cos(b.yaw); return [b.pos.x + c * x + s * z, b.pos.y + y, b.pos.z - s * x + c * z]; }, toBoard = { at: board(1.2, 2.2, -1.2), col: '#ffe8c8', r: 4, k: 1 };
  const face = (a, r, h) => () => { const g = goal(); return [g.x + sin(a) * r, g.y + h, g.z + cos(a) * r]; };
  const c6dot = {
    lines: LINES.c6dot, light: [lamp()],
    start() { K.G.quiet = true; stand(); },
    shots: [
      { t: 1.7, light: [], go() { stand(); snd('horn', goal()); }, each(t) { const k = sm(0, 1, t / 1.7); onBoard(34 - 30 * k + (t > 1.2 ? sin(t * 30) * .03 : 0)); }, cam: { at: face(-2.75, 4.6, .75), look: face(0, 6, .8), mm: 30, hand: .3, f: 9 }, do: [[1.15, () => snd('squeak', goal())]] },
      { say: 0, pre: .2, post: .35, light: [toDot], go: () => { }, each(t) { onBoard(4 - 2.6 * sm(0, 1, t / .7), 0, PI + .5 * sm(0, 1, t / .7)); }, cam: { at: face(-2.6, 3.0, .95), look: ['dot', 0, -.12, 0], mm: 38, hand: .25, f: 4, focus: 'dot' } },
      { say: 1, pre: .2, post: .35, go: rest, ...duo(H, .5, 1.8), do: [[.1, () => hob.clock.set('happy', 3)]] },
      { say: 2, pre: .3, post: .4, light: [toDot], cam: { at: face(-2.95, 2.1, .85), look: ['dot', 0, -.10, 0], to: { at: face(-2.95, 1.9, .82) }, ease: 'lin', mm: 42, hand: .2, f: 3.4, focus: 'dot' } },
      { say: 3, pre: .3, post: .3, mood: 'ok', cam: { at: from(.42, 1.7, .02), look: ['hob', 0, -.10, 0], mm: 44, hand: .22, f: 3 }, light: [lamp(.9)] },
      { say: 4, pre: .4, post: .5, light: [], cam: { at: face(-2.2, 3.4, .5), look: () => { const p = K.who('dot', v()); return [p.x + 5, p.y + 3.4, p.z - 3]; }, to: { look: () => { const p = K.who('dot', v()); return [p.x + 5, p.y + 6.5, p.z - 3]; } }, wait: 1.2, ease: 'io', mm: 24, hand: .15, f: 14 } },
      { say: 5, pre: .2, post: .4, ...duo(H, .5, 1.75), mood: 'wide' },
      { say: 6, pre: .3, post: .4, light: [toDot], cam: { at: face(-2.75, 2.2, .9), look: ['dot', 0, -.10, 0], to: { at: face(-2.8, 1.8, .84) }, ease: 'lin', mm: 40, hand: .2, f: 3.4, focus: 'dot' } },
      { say: 7, pre: .3, post: .7, light: [toDot], cam: { at: face(-1.2, 3.6, .8), look: face(.3, 2.2, .45), to: { at: face(-.9, 3.3, .7) }, ease: 'io', mm: 32, hand: .2, f: 7 }, do: [[1.5, () => { snd('double', goal()); }]] },
      // Dennis has an idea: off Hob's back, over to the board, and the straps snap shut
      { say: 8, pre: .15, post: .25, ...duo(H, .5, 1.75), do: [[.1, () => hob.clock.set('happy', 3)]] },
      { t: 2.0, light: [toBoard], go() { near(); snd('double', H().pos); }, each(t) { lay(t < 1.15 ? min(.999, max(0, (t - .15) / 1.0)) : 1, t > 1.15 ? -.05 * sin(min(1, (t - 1.15) / .25) * PI) : 0); if (t < 1.1 && t > .15) { hob.jet(fly); for (let i = 0; i < 2; i++) K.fx.p({ x: fly.x, y: fly.y, z: fly.z, vx: K.rnd(-.6, .6), vy: -2.5, vz: K.rnd(-.6, .6), life: .22, s0: .15, s1: .04, c: [1, .6, .2], k: 4, kind: 0 }); } }, cam: { at: board(1.9, 1.05, -1.5), look: board(-.3, .75, .5), to: { look: board(0, .30, 0) }, d: 1.3, ease: 'io', mm: 28, hand: .25, f: 6, focus: board(0, .3, -.3) }, do: [[1.15, () => { snd('clack', B().pos); snd('land', B().pos, .5); K.shake(.12); }], [1.45, () => snd('fit', B().pos)]] },
      { say: 9, pre: .1, post: .35, light: [toDot], go: () => lay(1), each: () => lay(1), cam: { at: face(-2.75, 2.2, .9), look: ['dot', 0, -.10, 0], to: { at: face(-2.8, 1.85, .84) }, ease: 'lin', mm: 40, hand: .2, f: 3.4, focus: 'dot' }, do: [[.5, () => snd('clack', goal(), .7)], [1.2, () => snd('fit', goal())]] },
      { say: 10, pre: .15, post: .9, light: [toBoard], go: () => lay(1), each(t) { lay(1, .02 + .02 * sin(t * 2.4)); }, cam: { at: board(1.0, 1.05, -1.55), look: board(0, .22, -.42), to: { at: board(.75, .95, -1.35) }, ease: 'lin', mm: 38, hand: .2, f: 3.6, focus: board(0, .3, -.5) }, do: [[.1, () => hob.clock.set('happy', 4)]] },
      // and it jumps onto his back
      { t: 1.5, light: [lamp(PI - .6)], go() { near(); lay(1); }, each(t) { if (t < .45) lay(1, .02 + sm(0, .45, t) * .12); else if (K.own.riding.lies) { K.own.riding.take(); snd('whoosh', H().pos); snd('high', H().pos); } }, cam: { at: from(PI - .55, 2.7, .25), look: ['hob', 0, -.35, 0], to: { at: from(PI - .45, 2.4, .2) }, ease: 'lin', mm: 32, hand: .25, f: 6 }, do: [[.94, () => { snd('clack', H().pos); K.shake(.1); hob.gesture?.('open'); }]] },
      { say: 11, pre: .3, post: 1.0, mood: 'ok', ...duo(H, -.5, 1.9), do: [[.1, () => hob.clock.set('happy', 4)]] },
    ],
    end() { K.own.riding.forget(); go().dot(null); },
  };
  return { arrive, c6dot };
};
