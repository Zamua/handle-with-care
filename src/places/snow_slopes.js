// Whistle Mountain against the clock: four ways down from the peak, chosen at the board beside the ski lift. The slopes themselves are baked (bake/snow_slopes.py, the long one bake/snow_run.py); what stands and rolls on them only during a race is put there from here: hurdles to jump, gates to steer through, snowballs that cross. Clock, gates, record and solder: src/sim/races.js. src/gfx/slopes.js draws it
import * as THREE from 'three'; import { Board, B as NUM } from '../sim/board.js'; import { Mover } from '../sim/phys.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, round, floor } = Math, a = new V3(), d = new V3(), DOWN = new V3(0, -1, 0);
export const BAR = { w: 3, h: .72, over: .10, slow: .5 }, GATE = { half: 2.7, miss: 1, push: 1.6 }, BALL = { r: 1.35, slow: .45, along: 12, out: 9 }, START = 11, FINISH = 46;
// goal in seconds, solder once. bars: [metres down, from, to: metres left of the middle]; gates: [metres down, how far left]; balls: [metres down, seconds for one crossing, where in it it begins, from which side]
export const SLOPES = [
  { id: 's4', name: 'Hurdles', goal: 28, solder: 1, mark: 0, tone: '#3c9a52', bars: [[74, -9, 9], [104, -3, 15], [166, -15, 3], [272, -16, 16], [300, -16, -1], [318, 1, 16], [400, -16, 16], [470, -16, 4], [504, -4, 16], [596, -16, 16], [628, -13, 13]] },
  { id: 's5', name: 'Slalom', goal: 40, solder: 1, mark: 1, tone: '#3b82d6', gates: [[70, 5], [104, -6], [140, 6], [176, -2], [212, 4], [276, -7], [312, 6], [350, -5], [388, 7], [426, -6], [464, 6], [502, -7], [540, 5], [580, 0], [648, 7], [684, -6], [720, 6], [756, -5], [792, 4]] },
  { id: 's2', name: 'The long run', goal: 66, solder: 2, mark: 1, tone: '#e8842a', bars: [[180, -21, 21], [336, -4, 17], [668, -14, 14], [800, -9, 9], [932, -9, 9], [1044, -10, 10], [1176, -4, 17], [1348, -17, 6], [1472, 2, 17], [1580, -13, 13]], balls: [[80, 4.2, 0, 1], [210, 4, .5, -1], [1226, 3.8, .2, 1], [1500, 3.8, .6, -1]] },
  { id: 's6', name: 'Snowballs', goal: 32, solder: 2, mark: 2, tone: '#23262d', bars: [[152, -14, 14], [300, -14, 2], [470, -14, 14], [640, -14, 14], [776, -2, 14]], balls: [[88, 3.6, 0, 1], [124, 3.4, .5, -1], [262, 3.4, .1, 1], [336, 3.2, .6, -1], [366, 3.2, .1, 1], [442, 3.2, .4, -1], [500, 3.2, .8, 1], [600, 3, .2, -1], [668, 3, .7, 1], [750, 3, .3, -1], [806, 3.2, .6, 1]] },
];
const floorAt = (ph, x, y, z) => ph.ray(a.set(x, y + 7, z), DOWN, 16, true)?.p.y ?? null;
// so many metres down, so far left of the middle: o, and which way it goes there
export function spot(L, s, side, o = new V3()) { L.at(s, o); L.dir(s, d); const l = hypot(d.x, d.z); o.x += d.z / l * side; o.z -= d.x / l * side; return atan2(d.x, d.z); }
// what belongs to a course on its slope
export function lay(G, c, L) {
  const ph = G.ph, bars = [], flags = [], balls = [];
  for (const [s, u, v] of c.bars || []) { const n = max(1, round((v - u) / BAR.w)), w = (v - u) / n; for (let i = 0; i < n; i++) { const side = u + (i + .5) * w, p = new V3(), yaw = spot(L, s, side, p), y = floorAt(ph, p.x, p.y, p.z); if (y !== null) bars.push({ s, side, half: w / 2, p: p.setY(y), yaw, t: 0 }); } }
  for (const [s, side] of c.gates || []) { const g = { s, side, t: 0, ok: null, P: [] }; for (const k of [-1, 1]) { const p = new V3(), yaw = spot(L, s, side + k * GATE.half, p); p.y = floorAt(ph, p.x, p.y, p.z) ?? p.y; g.P.push(p); g.yaw = yaw; } flags.push(g); }
  for (const [s, T, ph0, from] of c.balls || []) balls.push({ s, T, ph0, from, w: L.wideAt(s) + BALL.out, p: new V3(), y: null, roll: 0, gone: 0, on: false });
  return { c, L, bars, flags, balls, was: START, t: 0 };
}
const stumble = (H, B, slow) => { const w = L => L.dir(B.s, d), v = w(B.L), l = hypot(v.x, v.z); B.v = max(6, B.v * slow); H.stun = .3; B.late = true; B.sw = false; B.wobV = 10; H.emit('bump', { nx: -v.x / l, nz: -v.z / l, k: .7 }); };
const slope = (G, id) => G.snow?.slides.find(l => l.id === id);
export default {
  at: { p: [-82.9, 96.05, 62.2], r: 2.2, say: 'Slopes', i: 'board' },
  list: G => SLOPES.filter(c => slope(G, c.id)).map(c => ({ ...c, line: c.line ??= slope(G, c.id).P.filter((p, i, P) => !(i % 6) || i === P.length - 1).map(p => [p.x, p.z]) })),
  start(G, race) {
    const S = G.snow, H = G.hero, L = slope(G, race.c.id), p = new V3(), yaw = spot(L, START, 0, p); race.open = true; S.wipe = 0; S.on = null; H.seat = H.board = null; for (const w of L.wash) { if (w.c) { const i = G.coins.indexOf(w.c); if (i >= 0) G.coins.splice(i, 1); w.c = null; } w.got = false; }
    H.lock = false; H.put(p.x, (floorAt(G.ph, p.x, p.y, p.z) ?? p.y) + .02, p.z, yaw); H.vel.set(0, 0, 0); H.st = 'ground'; H.board = S.on = new Board(H, L, START, 6); S.gate = L.gates[0]; S.race = lay(G, race.c, L); S.race.end = L.len - FINISH;
  },
  // the balls roll also while he waits for the start, so that he sees them
  roll(G, race, dt) {
    const q = G.snow.race; if (!q) return; const H = G.hero; q.t += dt; for (const b of q.bars) if (b.t) b.t += dt; for (const g of q.flags) if (g.t) g.t += dt;
    for (const b of q.balls) { const k0 = q.t / b.T + b.ph0, k = k0 % 1, n = floor(k0); if (n !== b.n) { b.n = n; b.gone = 0; b.y = null; } if (b.gone) { b.gone += dt; b.on = false; continue; } const at = b.s + BALL.along * k; b.on = abs(at - (H.board?.s ?? -1e3)) < 190; if (!b.on) continue; b.yawTo = spot(q.L, at, b.from * b.w * (1 - 2 * k), b.p) - b.from * PI / 2; const y = floorAt(G.ph, b.p.x, b.p.y, b.p.z) ?? b.p.y; b.y = b.y === null ? y : b.y + (y - b.y) * min(1, dt * 14); b.p.y = b.y + BALL.r * .92; b.roll += dt * 2 * b.w / b.T / BALL.r; b.big = min(1, k * 9, (1 - k) * 9); }
  },
  after(G, race, dt) {
    const S = G.snow, H = G.hero, B = H.board, q = S.race; if (!B) { if (!S.wipe) race.fail(); return; } if (S.wipe) { q.was = B.s; return; } const s0 = q.was, s1 = B.s, side = B.n.side; q.was = s1;
    if (s1 < s0 || s1 - s0 > 6) return;
    for (const b of q.bars) if (!b.t && b.s > s0 && b.s <= s1 && abs(side - b.side) < b.half + .25) { if (H.pos.y < b.p.y + BAR.h - BAR.over) { b.t = .001; stumble(H, B, BAR.slow); G.emit('barhit', { b }); break; } else G.emit('barover', { b }); }
    for (const g of q.flags) if (!g.t && g.s > s0 && g.s <= s1) { g.t = .001; g.ok = abs(side - g.side) < GATE.half + .35; if (g.ok) { B.v = min(NUM.top, B.v + GATE.push); G.emit('flagpass', { g }); } else race.penalty(GATE.miss, H.pos); }
    for (const b of q.balls) if (b.on && !b.gone && hypot(H.pos.x - b.p.x, H.pos.y + .7 - b.p.y, H.pos.z - b.p.z) < BALL.r + .42) { b.gone = .001; stumble(H, B, BALL.slow); G.emit('ballhit', { b }); }
    if (s1 >= q.end) race.finish();
  },
  stop(G) { const S = G.snow, H = G.hero; S.race = null; S.wipe = 0; S.on = null; H.board = null; H.lock = false; },
};
// the board with the map of the slopes stands in the way like any other
export function sign(G) { const S = G.snow; if (!S || S.sign) return; const m = S.sign = new Mover('slopes', 2.5, 2.4, .3, 3); m.pos.set(...SIGN.p); m.pos.y += 2.4; m.yaw = SIGN.yaw; G.ph.movers.push(m); }
export const SIGN = { p: [-84.7, 96, 61.0], yaw: 1.0 };
