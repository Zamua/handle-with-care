// The last fight: what the machine does, and what can be done about it. No drawing in here, it runs in node too.
// Three parts (E.ph). 0: it walks about on the harbor front, stamps, rolls its paddle wheels out and looks at things with its big lens, and what the lens looks at goes up. 1: everybody helps, each once (engine_help.js), and every one of them opens it for a few seconds. 2: inside the beam (engine_air.js).
// It can only be hurt while something on it glows: while it stands open (st 'hot', how says in which way it came to that: hatch, kneel, bow, sit, hold, split, float, blind, strip) or at a weak spot (weak: knee, lid). Everything else bounces off and takes nothing, and nothing glows that takes nothing (offers). What is left of it (hp) never falls below floor(): it takes everybody.
import * as THREE from 'three'; import { wrap } from '../../sim/hero.js'; import { state } from '../dawn_rules.js'; import { crew, ready } from './engine_help.js'; import { Air } from './engine_air.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, clamp = (x, l = 0, h = 1) => min(h, max(l, x)), ease = u => u * u * (3 - 2 * u), a = new V3(), b = new V3();
export const C = [-35.5, 3.2, 33], AWAY = 6.5, HP = 5400, FIRST = .88, LAST = .20, SHARE = (FIRST - LAST) / 8;
// tramp: one boot, hit seconds after it went up. hang: the other one, held back. Until `still` seconds before it lands the mark goes where he is running to. WHEEL: out as far as far, and with whip the machine goes round with it and the chain comes over the floor
export const STOMP = { tramp: 1.35, hang: 2.2, still: .75, r: 2.6, rest: 3.6 }, WHEEL = { wind: 1.65, still: .6, far: 13, v: 12.5, r: 1.5, whip: .75, round: 3.9, w: 3.0, reel: 1.5, low: 3.4 }, GAZE = { first: .55, aim: .5, still: .68, on: .5, r: 2.4, hold: 1.15, up: 6.5 }, DROP = { t: 1.35, still: .68, every: .75, r: 1.9, n: 2 }, REST = 1.5, DRY = 5, KNOCK = .012, PEEK = { r: 2.5, t: 1.25, again: 24 };
// how high the place is that can be hurt, by the way it stands open
export const OPEN = { hatch: 4.6, kneel: 3.2, bow: 3.4, sit: 3.4, hold: 4.6, split: 2.8, float: 6.6, blind: 4.6, strip: 4.6 }, KNEE = 3.1, LID = 5.2;
// what stands round the floor and goes up: [kind, x, z, yaw]
export const THINGS = [['bench', -22.4, 37.2, -1.7], ['bench', -29.4, 46.9, -2.7], ['bench', -43.4, 21.0, .6], ['lamp', -23.8, 27.6, 0], ['lamp', -48.6, 36.4, 0], ['lamp', -37.6, 47.9, 0], ['lamp', -32.4, 18.4, 0], ['boat', -23.4, 41.6, .5], ['boat', -26.6, 20.2, -.7], ['boat', -49.2, 31.2, .1], ['tub', -40.6, 47.0, 0], ['tub', -46.0, 40.6, 1], ['tub', -28.2, 19.2, 2], ['bike', -45.8, 24.6, 1.2]];
// how far out the light and what falls from it reach: as far as he can go
const WIDE = 17;
export const get = G => state(G).engine, once = (G, id, t = 0) => { if (G.said.has(id)) return; G.said.add(id); G.later.push([t, () => G.emit('say', { id })]); };
export const left = E => E.crew.filter(n => !n.done).length;
export const floor = E => { const m = E.f.max; return m * (E.ph === 0 ? FIRST - .01 : LAST + SHARE * max(0, left(E) - (E.f.by ? 1 : .5))); };
// how much may go before somebody has to help, and whether that is enough to be worth opening
const room = E => max(0, E.f.hp - floor(E)), CRUMB = .012;
export const offers = E => room(E) > E.f.max * CRUMB;
// nothing opens any more until a bell is rung
export const dry = E => E.on && E.ph === 1 && !E.over && left(E) > 0 && !E.f.by && !/hot|held/.test(E.f.st) && !offers(E);
// for the bar: how far down it can go now, and whether nothing counts at the moment
export const mark = f => f.E && f.E.ph < 2 ? floor(f.E) / f.max : 0, cold = f => !!f.E && f.E.ph < 2 && f.st !== 'hot' && !f.weak;
// the first time it shows a weak spot it leaves him so much longer to find it
const FIRST_LOOK = 2.5, CALL = 8;
const show = (f, k) => { const E = f.E; if (f.weak === k || !offers(E)) return; f.weak = k; f.kn = 0; E.more = E.seen[k] ? 0 : FIRST_LOOK; E.seen[k] = 1; f.G.emit('engineweak', { k }); if (!f.G.fightless) once(f.G, k === 'lid' ? 'w_top' : 'w_leg', .05); };
const inside = (p, r) => { const x = p.x - C[0], z = p.z - C[2], l = hypot(x, z); if (l > r) { p.x = C[0] + x / l * r; p.z = C[2] + z / l * r; } return p; };
/* where the machine itself may stand: never so far to the west or south that Hob and the camera are left without room at the edge */ const keep = p => { inside(p, AWAY); p.x = max(p.x, WEST); p.z = min(p.z, SOUTH); return p; }, WEST = -39.4, SOUTH = 34.5;
export function wake(G) {
  const S = state(G), z = G.zones.bay; clean(G); G.fight = z; G.clearBoss?.(); const f = G.spawnAt('engine', C[0] - 2, C[1], C[2], z, PI / 2); f.st = 'enter'; f.drop = false; f.home.set(...C); f.phase = 0; z.left = 1; z.wave = 0; z.waves = [[]]; f.k = { ...f.k, aim: [4.6, 4.6] };
  // whoever has already helped has helped, also when Hob has to begin again
  const kept = S.kept ??= { ph: 0, done: [] }, E = S.engine = { G, f, ph: 0, i: 0, t: 0, on: false, kept, crew: crew(G), things: S.things ??= THINGS.map(([k, x, y, w], i) => ({ i, k, home: new V3(x, C[1], y), p: new V3(x, C[1], y), yaw: w, yaw0: w, st: 'stand', t: 0, spin: 0 })), beam: null, wheel: null, air: null, seen: {}, more: 0, dull: 0, call: 0, peek: 0, peekT: 0, rel: 0 };
  for (const n of E.crew) n.done = kept.done.includes(n.id); E.ph = min(1, kept.ph); f.hp = E.ph ? max(f.max * LAST + 1, floor(E)) : f.max; f.E = E; return f;
}
export function begin(G) { const E = get(G), f = E.f; if (E.on) return; E.on = true; E.t = 0; G.hero.lock = false; f.to('roar'); f.wait = 1; f.phase = E.ph; if (E.kept.ph === 2) into(E); else G.emit('engineon', {}); }
export function clean(G) { const E = get(G); if (!E) return; E.air?.clear(); G.done.delete(ready); G.hero.wind = null; const N = state(G).neighbors || G.home?.neighbors; if (N) for (const n of E.crew) { const i = N.indexOf(n); if (i >= 0) N.splice(i, 1); } for (const q of E.things) { q.st = 'stand'; q.p.copy(q.home); q.yaw = q.yaw0; q.t = 0; } state(G).engine = null; }
// it stands open
export function open(f, how, T, by) { f.to('hot'); f.full = 0; f.how = how; f.T = T; f.by = by || null; f.r0 = min(room(f.E), by ? f.max * SHARE * 1.5 : 1e9); f.took = 0; f.kn = 0; f.wheel = null; f.foot = null; if (by) f.E.strung = max(0, (f.E.strung || 0) - 1); else if (f.last) f.E.strung = 2; f.q = null; f.k.aim = [OPEN[how], OPEN[how]]; f.E.wheel = null; drop(f.E); f.G.emit('hot', { f }); f.G.emit('engineopen', { how, by }); }
// However strong his gun is, what may go in one opening takes this many seconds, so that every hit counts as long as it stands open (shorter when somebody holds it, there are eight of them)
const LASTS = f => f.by ? 3.2 : 4.6;
// a blow that finds it shut only makes it ring. At the knee and at the lid it hurts, and enough of it brings the machine down. Whoever keeps shooting at the shut machine is told
export function soft(f, k, from, o) {
  // held wide open by somebody it takes more, so that also a weak gun is done in time
  const E = f.E; if (!E) return k; if (E.ph === 2 || !E.on) { o.clang = 1; return 0; } const r = room(E); if (f.st === 'hot') { E.dull = 0; if (r < 1 || f.full) return min(.05, f.hp); const may = f.r0 * min(1, (f.s + .3) / LASTS(f)) - f.took, n = min(r, k * (f.by ? 3.4 : 2.4), max(may, r * .01)); f.took += n; return n / 2; }
  if (f.weak) { f.kn += k; if (f.kn > f.max * KNOCK) { const lid = f.weak === 'lid'; f.weak = null; f.G.later.push([0, () => { if (f.st !== 'hot' && f.st !== 'held' && !f.dead) open(f, lid ? 'bow' : 'kneel', 6); }]); } o.weak = 1; E.dull = 0; return min(k * .8, r * .3); }
  o.clang = 1; if (++E.dull === 14 && !dry(E)) once(f.G, 'b_shut'); return 0;
}
// What it does comes in strings: + = straight on from the one before. The two strings of a part take turns, always in this order, so that one can learn them; each ends with something standing open. Before the first helper, then with everybody still to come, then with the last four
const PLAN = [[['tramp', '+hang'], ['gaze']], [['tramp', '+hang', '+wheel'], ['tramp', '+gaze']], [['tramp', '+tramp', '+hang', '+wheel'], ['hang', '+gaze']]];
// where he will be in t seconds if he just runs on: straight on, or round the machine as he does (round). Whoever only ever runs one way runs into it, whoever stops, turns or rolls once the mark stands still is out of it
const soon = (H, t, o) => { const l = hypot(H.vel.x, H.vel.z), k = t * min(1, 7 / (l || 1)); return o.set(H.pos.x + H.vel.x * k, C[1], H.pos.z + H.vel.z * k); };
const soonRound = (f, H, t) => { const x = H.pos.x - f.pos.x, z = H.pos.z - f.pos.z, l = max(2.5, hypot(x, z)), w = atan2(x, z), v = clamp((H.vel.x * z - H.vel.z * x) / l, -7, 7); soon(H, t, b); return w + (v / l * t + wrap(atan2(b.x - f.pos.x, b.z - f.pos.z) - w)) / 2; };
// when the wheel is out, when the chain comes round, when it is reeled in
const times = (w, E) => { const T = w.out = WHEEL.wind + w.far / WHEEL.v; w.whip = E.ph ? T + WHEEL.whip : 0; w.back = w.whip ? w.whip + WHEEL.round / WHEEL.w + .2 : T + .35; w.end = w.back + WHEEL.low; return w; };
// the next move of the string
function does(f, m) {
  const E = f.E, q = f.q; f.wait = REST; f.last = !q.length; if (m === 'tramp' || m === 'hang') { let n = 0; if (m === 'tramp') while (q[n] === '+tramp' || q[n] === '+hang') n++; const i = m === 'hang' ? 1 : n ? (n + 1) % 2 : 0, w = i ? -.35 : .35, hit = STOMP[m]; f.to('stomp'); f.foot = { p: new V3(f.pos.x + sin(f.yaw + w) * 3.5, C[1], f.pos.z + cos(f.yaw + w) * 3.5), i, hit, hang: m === 'hang' ? 1 : 0, end: hit + .18 }; m = 'stomp'; }
  else if (m === 'wheel') { f.to(m); E.side = -(E.side || 1); f.wheel = E.wheel = times({ side: E.side, p: new V3(), from: new V3(), dir: f.yaw, far: WHEEL.far, k: 0, spin: 0, marks: [...Array(6)].map(() => new V3()) }, E); }
  else { f.to('gaze'); E.beam = { p: new V3(f.pos.x + sin(f.yaw) * 6, C[1], f.pos.z + cos(f.yaw) * 6), k: 0, held: 0, i: 0, n: E.ph ? 3 : 2, t: -GAZE.first }; }
  f.G.emit('enginedoes', { f, m });
}
const next = f => { if (f.q?.length) return does(f, f.q.shift().slice(1)); f.q = null; f.E.strung = 2; f.to('guard'); if (f.E.ph && !offers(f.E)) f.wait = DRY; };
export function step(dt, d, to, H) {
  const f = this, G = f.G, E = f.E; f.stag = 0; f.moveV = 0; if (!E || E.ph === 2 || f.st === 'enter') return; const s = f.s, face = v => { f.yaw = wrap(f.yaw + clamp(wrap(to - f.yaw), -v * dt, v * dt)); }, walk = (x, z, v, up = 5) => { const X = x - f.pos.x, Z = z - f.pos.z, l = hypot(X, Z); f.vg = (f.vg || 0) + clamp((l > .2 ? min(v, l * 2) : 0) - (f.vg || 0), -9 * dt, up * dt); if (l > .05) { f.pos.x += X / l * f.vg * dt; f.pos.z += Z / l * f.vg * dt; } keep(f.pos); f.moveV = f.vg; return l; };
  if (f.st !== 'hot' && f.st !== 'stomp' && f.st !== 'wheel') f.weak = null; if (f.st !== 'hot') f.k.aim[0] = f.weak === 'knee' ? KNEE : f.weak === 'lid' ? LID : 4.8;
  if (f.weak && E.more > 0 && s > (f.foot || f.wheel)?.end - .8) { E.more -= dt; f.s -= dt; }
  if (f.st === 'roar') { if (s > 2.1) { f.to('guard'); } return; }
  if (f.st === 'alert' || f.st === 'move') return f.to('guard');
  if (f.st === 'held') { if (s > 6) f.to('guard'); return; }
  if (f.st === 'hot') { if (f.how === 'blind') { f.yaw = wrap(f.yaw + sin(s * 1.9) * dt * 1.5); f.moveV = 1.5; f.pos.x += sin(f.yaw) * 1.2 * dt; f.pos.z += cos(f.yaw) * 1.2 * dt; keep(f.pos); } const full = f.hp - floor(E) < 1 || f.took > f.r0 - 1; if (full && !f.full) { f.full = 1; f.T = min(f.T, s + .9); G.emit('enginefull', { by: f.by }); } if (s > f.T) shut(f); return; }
  if (f.st === 'shake') { if (s > 1.15) { f.to('guard'); f.wait = 1.4; } return; }
  if (f.st === 'center') { face(1); if (walk(C[0], C[2], 3.4) < .3 || s > 4) { f.pos.set(...C); into(E); } return; }
  if (f.st === 'stomp') {
    // a boot goes up, comes along over the way he is running, and down. The one that is held back comes half down, goes up once more, and then there is a wave to jump. The left leg carries everything meanwhile, and its knee is not good
    const q = f.foot; if (!q) { f.to('guard'); return; } if (s < q.hit - STOMP.still) { q.p.lerp(soon(H, q.hit - s, a), min(1, dt * 14)); inside(q.p, 13.6); face(2.6); if (hypot(q.p.x - f.pos.x, q.p.z - f.pos.z) > 4.2) walk(q.p.x, q.p.z, 7, 18); }
    else if (s < q.hit && hypot(q.p.x - f.pos.x, q.p.z - f.pos.z) > 4.2) walk(q.p.x, q.p.z, 7, 18);
    if (s < q.hit) G.warn(q.p, STOMP.r, s / q.hit); else if (!f.did) { f.did = 1; if (q.hang) G.ring(q.p.clone(), 15, 9); G.smash(q.p, STOMP.r, {}); if (hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < STOMP.r && H.pos.y < C[1] + 2.4) G.hurt(q.hang ? 10 : 8, q.p, 1.6); G.emit('enginefoot', { p: q.p.clone(), k: q.hang ? 2.6 : 1.7 }); if (f.last && offers(E)) { q.end = q.hit + STOMP.rest; show(f, 'knee'); } }
    if (s > q.end) { f.foot = null; next(f); } return;
  }
  if (f.st === 'wheel') {
    // one of its paddle wheels rolls out on its chain to where he will be. Then the chain drops on to the floor, it draws it back a little and goes round with it: everything on the floor has to jump. While it reels it in it is bent over, and the lid on its back rattles
    const w = f.wheel, W = WHEEL; if (!w) { f.to('guard'); return; } const put = r => { w.p.set(f.pos.x + sin(w.at) * r, C[1], f.pos.z + cos(w.at) * r); inside(w.p, 12.6); };
    if (s < W.wind - W.still) { const l = hypot(H.pos.x - f.pos.x, H.pos.z - f.pos.z), far = W.far / W.v * (1 - (1 - min(.95, max(0, l - 3) / W.far)) ** (1 / 1.6)), to = soonRound(f, H, W.wind - s + far); f.yaw = wrap(f.yaw + clamp(wrap(to - f.yaw), -3.4 * dt, 3.4 * dt)); w.from.set(f.pos.x + sin(f.yaw) * 3 + cos(f.yaw) * 2.4 * w.side, C[1], f.pos.z + cos(f.yaw) * 3 - sin(f.yaw) * 2.4 * w.side); w.p.copy(w.from); b.set(f.pos.x + sin(to) * max(5, l), 0, f.pos.z + cos(to) * max(5, l)); w.dir = w.roll = atan2(b.x - w.p.x, b.z - w.p.z); /* as far as the square goes, but not into its edge */ const x = w.p.x - C[0], z = w.p.z - C[2], c = x * sin(w.dir) + z * cos(w.dir); w.far = clamp(Math.sqrt(max(0, c * c + 12.7 ** 2 - x * x - z * z)) - c, 4, W.far); times(w, E); }
    else if (s >= W.wind && s < w.out + .02 || s >= W.wind && !w.whip) { const t = s - W.wind, T = w.out - W.wind, k = t < T ? 1 - (1 - t / T) ** 1.6 : s < w.back ? 1 : max(0, 1 - ease(clamp((s - w.back) / 1.1))); w.p.set(w.from.x + sin(w.dir) * w.far * k, C[1], w.from.z + cos(w.dir) * w.far * k); w.spin += (k - w.k) * w.far / 2.1; w.k = k; hub(f, w, H, 10); }
    else if (w.whip && s >= w.out) {
      if (!w.d) { w.at = atan2(w.p.x - f.pos.x, w.p.z - f.pos.z); w.len = hypot(w.p.x - f.pos.x, w.p.z - f.pos.z); w.a0 = w.at; w.y0 = wrap(f.yaw - w.at); w.d = Math.sign(wrap(atan2(H.pos.x - f.pos.x, H.pos.z - f.pos.z) - w.at)) || 1; G.emit('enginechain', { p: w.p.clone() }); }
      const u = s - w.whip, D = W.round / W.w, back = .30 * ease(clamp((s - w.out - .1) / (W.whip - .15))), was = w.at; let g = -back; if (u > 0) { const k = clamp(u / D); g = -.30 + (W.round + .30) * (k < .15 ? k * k / .3 : (k - .075)) / .925; } w.at = w.a0 + w.d * g; w.low = clamp((s - w.out) / .25); f.yaw = wrap(w.at + w.y0 * (1 - w.low));
      w.roll = w.dir + wrap(w.at + w.d * PI / 2 - w.dir) * clamp((s - w.out) / .5); if (s < w.back) { const e = min(w.len, 12); put(e); w.spin += abs(wrap(w.at - was)) * e / 2.1 * (u > 0 ? 1 : -1); w.edge = hypot(w.p.x - f.pos.x, w.p.z - f.pos.z); /* over it, not away from it: the amber arrows */ if (u < D) G.over(f, { c: a.set(f.pos.x, C[1], f.pos.z).clone(), w: w.at, dir: w.d, r0: 2.4, r1: w.edge, k: clamp((s - w.out) / W.whip) }); if (u >= 0) { if (!f.did) { f.did = 1; G.emit('enginewhip', { p: f.pos.clone() }); } chain(f, E, w, was, H); hub(f, w, H, 9); } }
      else { const k = 1 - ease(clamp((s - w.back) / W.reel)); w.k = k; w.low = clamp(1 - (s - w.back) * 2.5); w.roll = w.at + w.d * PI / 2 * clamp(1 - (s - w.back) * 3); put(3 + (min(w.edge, 12) - 3) * k); w.spin -= dt * 4; }
    }
    if (s > w.back && !w.shown) { w.shown = 1; if (offers(E)) show(f, 'lid'); else w.end = w.back + W.reel + .1; }
    if (s < w.out + .1) for (let i = 0; i < 6; i++) { const m = w.marks[i]; if (s < W.wind - W.still) { const q = (i + .6) / 6 * w.far; m.set(w.from.x + sin(w.dir) * q, C[1], w.from.z + cos(w.dir) * q); } if (s < W.wind + .1 + w.far / W.v * (1 - (1 - (i + .6) / 6) ** (1 / 1.6))) G.warn(m, W.r, clamp(s / W.wind)); }
    if (s > w.end) { f.wheel = null; next(f); } return;
  }
  if (f.st === 'gaze') { gaze(f, E, dt, H, face); return; }
  // ---- between two things it walks after him, never quite up to him
  f.st = 'guard'; face(1.1); const x = H.pos.x - f.pos.x, z = H.pos.z - f.pos.z, l = hypot(x, z) || 1; if (l > 7.5) walk(H.pos.x - x / l * 6.5, H.pos.z - z / l * 6.5, 3.6); else walk(f.pos.x, f.pos.z, 0); under(f, E, dt, H);
  if (f.st !== 'guard' || H.dead || H.lock) return; if (E.ph === 1 && !left(E) && E.t > 2) { if (!E.all) { E.all = 1; E.allT = 0; once(G, 'b_all', .1); } if ((E.allT += dt) > 1.9) f.to('center'); return; }
  if (s > (f.wait ?? REST)) { const k = E.ph === 0 ? 0 : left(E) > 4 ? 1 : 2, P = PLAN[k], i = E.turn ??= {}; f.q = P[(i[k] = (i[k] ?? -1) + 1) % P.length].slice(); does(f, f.q.shift()); }
}
// the wheel itself, wherever it rolls
function hub(f, w, H, n) { const G = f.G; if ((w.hit || 0) < G.time && hypot(H.pos.x - w.p.x, H.pos.z - w.p.z) < WHEEL.r && H.pos.y < C[1] + 3.6) { w.hit = G.time + 1.2; G.hurt(n, w.p, 1.5); } G.smash(w.p, 1.6, {}); }
// the chain on the floor, from was to where it is now. What stands about hops over it, and so should he
function chain(f, E, w, was, H) {
  const G = f.G, by = p => { const x = p.x - f.pos.x, z = p.z - f.pos.z, l = hypot(x, z), g = wrap(atan2(x, z) - was) * w.d; return l > 2.4 && l < w.edge + .4 && g > -.02 && g <= abs(wrap(w.at - was)) + .02; };
  if (by(H.pos) && H.pos.y < C[1] + .6 && (w.hit || 0) < G.time) { w.hit = G.time + .8; G.hurt(8, f.pos, 1.8); }
  for (const o of E.things) if (o.st === 'stand' && !o.hop && by(o.p)) { o.hop = 1e-3; G.emit('enginehop', { o }); }
}
// the lens. It looks where he is running to, holds still, and there the light comes on; then the next one. Whoever stands in it is taken up and spat out. It also takes what stands about, and when it is done that comes down again, one after the other, where he is running to
function gaze(f, E, dt, H, face) {
  const G = f.G, q = E.beam, Z = GAZE; once(G, 'phase1', 3);
  if (!q) { /* the light is out: what was up comes down, then the hatch springs open */ face(1.2); if (E.things.some(o => o.st === 'wait')) return; if (E.n = (E.n || 0) + 1) once(G, 'w_eye', 4); if (offers(E)) { open(f, 'hatch', E.seen.hatch ? 5.5 : 7); E.seen.hatch = 1; f.q = null; } else next(f); return; }
  face(2.6); if (q.held > 0) {
    q.held += dt; q.k = 1; if (H.dead || H.rail || H.hook || H.turn) q.held = 9; else { if (H.st === 'ground') H.leave('fall'); H.jumps = 1; H.vel.x = (q.p.x - H.pos.x) * 5; H.vel.z = (q.p.z - H.pos.z) * 5; H.vel.y += (Z.up - H.vel.y) * min(1, dt * 7); H.wind = Z.up; }
    if (q.held > Z.hold) { if (q.held < 9) { H.inv = 0; G.hurt(9, f.pos, 2.2); G.emit('enginespit', { p: H.pos.clone() }); } drop(E); } return; }
  q.t += dt; const T = Z.aim + Z.still, t = q.t; if (t < Z.aim) { soon(H, T - max(0, t), a); inside(a, WIDE); q.p.lerp(a, min(1, dt * (t < .1 ? 7 : 14))); } q.k = t > T ? 1 : .30 * ease(clamp((t + Z.first) / .3)); q.on = t > T; if (t > 0 && t < T) G.warn(q.p, Z.r, t / T);
  if (q.on) { if (q.lit !== q.i) { q.lit = q.i; G.emit('enginelook', { p: q.p.clone() }); let o = null, l = 8; for (const e of E.things) if (e.st === 'stand') { const d = hypot(e.p.x - q.p.x, e.p.z - q.p.z); if (d < l) { l = d; o = e; } } if (o && E.things.filter(o => o.st === 'up').length < DROP.n) { o.st = 'up'; o.t = 0; o.from = o.p.clone(); G.emit('enginetake', { o }); if (o.k === 'bench') once(G, 'b_bench', 1); } }
    if (t < T + .22 && hypot(H.pos.x - q.p.x, H.pos.z - q.p.z) < Z.r && H.pos.y < C[1] + 5 && H.inv <= 0 && !H.dead && !H.lock && !H.rail && !H.hook && !H.turn) { q.held = dt; G.emit('enginelift', { p: H.pos.clone() }); once(G, 'b_up', .15); return; }
    if (t > T + Z.on) { q.t = 0; if (++q.i >= q.n) drop(E); } }
  under(f, E, dt, H);
}
// right between its boots it can't see him. It bends down to look, further, and sits down
function under(f, E, dt, H) { E.peekT -= dt; const in_ = hypot(H.pos.x - f.pos.x, H.pos.z - f.pos.z) < PEEK.r && H.pos.y < C[1] + 2 && E.peekT <= 0 && offers(E); E.peek = clamp(E.peek + (in_ ? dt : -dt * 1.5), 0, PEEK.t); f.peek = E.peek / PEEK.t; if (E.peek >= PEEK.t) { E.peek = 0; E.peekT = PEEK.again; open(f, 'sit', 4.6); f.G.emit('enginesit', { p: f.pos.clone() }); once(f.G, 'b_sit', 1.2); const l = hypot(H.pos.x - f.pos.x, H.pos.z - f.pos.z) || 1; H.vel.x = (H.pos.x - f.pos.x) / l * 11 + sin(f.yaw) * 5; H.vel.z = (H.pos.z - f.pos.z) / l * 11 + cos(f.yaw) * 5; H.vel.y = 6; H.leave('fall'); H.jumps = 1; } }
// the light goes out, and what was in it comes down
function drop(E) { E.beam = null; let i = 0; for (const o of E.things) if (o.st === 'up') { o.st = 'wait'; o.t = -i++ * DROP.every; o.mark = new V3(); } }
function shut(f) { const E = f.E, G = f.G, by = f.by; if (room(E) < f.max * CRUMB) f.hp = min(f.hp, floor(E)); f.by = null; f.full = 0; f.to('shake'); f.how = null; if (by && !by.done) { by.done = 1; E.kept.done.push(by.id); G.emit('engineloose', { n: 8 - left(E), by }); if (left(E) === 4) once(G, 'b_more', 1.2); if (left(E) === 6) once(G, 'b_told', 1.2); } if (E.ph === 0 && f.hp <= f.max * FIRST) phase(E); }
function phase(E) { if (E.ph) return; E.ph = E.kept.ph = 1; E.i = 0; E.t = 0; const f = E.f; f.phase = 1; f.hp = min(f.hp, f.max * FIRST); f.to('roar'); E.G.emit('roar', { f, ph: 1 }); }
// ---- a helper is there: whatever it was doing, it stops
export function hold(E, n) { const f = E.f; if (f.st === 'hot') shut(f); phase(E); drop(E); f.q = null; f.wheel = E.wheel = null; f.foot = null; f.weak = null; f.to('held'); f.by = null; f.who = n.id; }
// two helpers come after each whole string, no more: whoever rings at once would never meet one
export const free = E => !!E && E.on && E.ph < 2 && !!E.strung && !E.f.dead && E.t > 5 && (/guard|stomp|wheel|gaze|shake/.test(E.f.st) || E.f.st === 'hot' && !!E.f.full);
// ---- into the light
export function into(E) { const f = E.f, G = E.G; E.ph = E.kept.ph = 2; f.phase = 2; f.hp = f.max * LAST; f.pos.set(...C); f.to('beam'); f.gone = true; drop(E); G.done.delete(ready); E.air = new Air(E, C); G.emit('enginebeam', { E }); once(G, 'phase2', 1.6); }
// the block of houses that stands on the floor of the fight: up it goes in the scene (engine_film.js) and stays up until it is won, also when Hob has to begin again; then it comes down as gently as everything else
function block(G, dt) { const S = state(G), q = S.at?.block, E = get(G); if (!q) return; const up = E && !E.over ? !E.air?.rel : S.kept && !G.done.has('beat'), y = S.blockY || 0, d = (up ? 70 : 0) - y, v = up ? min(26, 3 + y * 1.6) : clamp(y * .32, .7, 9); S.blockY = y + (abs(d) < v * dt ? d : Math.sign(d) * v * dt); q.y = S.blockY; q.yaw = S.blockY * .006; }
// once a step, before everybody moves
export function before(G, dt, I) {
  block(G, dt);
  const S = state(G), E = get(G); if (!E) return; const f = E.f, H = G.hero; if (!E.over && !G.foes.includes(f)) { clean(G); return; } if (!E.air) H.wind = null; if (!E.on) return; E.t += dt; if (E.over) return;
  if (E.ph === 0 && E.t > 60) phase(E); if (free(E) && left(E)) G.done.add(ready); else G.done.delete(ready); for (const n of E.crew) { if (n.done) { n.st = 'rest'; n.t = 0; } else if (n.st === 'rest') { n.st = 'wait'; n.t = 0; } }
  // nobody has been called for a while: the bells ring by themselves, sooner when nothing else can be done, and three times at most somebody says so
  if (E.ph === 1 && left(E) && !f.by && !/hot|held/.test(f.st)) { if ((E.idle = (E.idle || 0) + dt * (dry(E) ? 2 : 1)) > CALL && free(E)) { E.idle = 0; if (/^(0|2|6)$/.test(E.call++)) G.emit('say', { id: left(E) < 8 ? 'b_bell2' : 'b_bells' }); G.emit('enginecall', {}); } } else if (f.by) { E.idle = 0; E.call = 0; }
  // whoever stands where it has fallen is put aside
  if (f.st === 'hot' && !/hatch|blind|strip|hold|float/.test(f.how) && !H.lock) { const x = H.pos.x - f.pos.x, z = H.pos.z - f.pos.z, l = hypot(x, z) || 1; if (l < 3 && H.pos.y < C[1] + 4) { const k = min(3 - l, 9 * dt); H.pos.x += x / l * k; H.pos.z += z / l * k; } }
  things(E, dt); if (E.air) E.air.before(dt, I); else if (!H.lock && H.pos.y < C[1] + 1) for (const o of E.things) if (o.st === 'stand') { const x = H.pos.x - o.p.x, z = H.pos.z - o.p.z, l = hypot(x, z) || 1, r = o.k === 'lamp' ? .55 : .95; if (l < r) { const k = min(r - l, 7 * dt); H.pos.x += x / l * k; H.pos.z += z / l * k; } }
}
function things(E, dt) {
  const G = E.G, f = E.f, H = G.hero; for (const o of E.things) { o.t += dt; if (o.st === 'up') { const q = E.beam, u = ease(clamp(o.t / 1.7)), w = o.i * 1.9 + o.t * .9, r = 3.2; a.set(f.pos.x + sin(f.yaw) * 3 + sin(w) * r, C[1] + 11.5 + sin(o.t * 2 + o.i) * .5, f.pos.z + cos(f.yaw) * 3 + cos(w) * r); if (q || u >= 1) o.p.lerpVectors(o.from, a, u); o.spin += dt * (1 + u); }
    else if (o.st === 'wait') { if (o.t < 0) { o.p.y += sin(o.t * 6 + o.i) * dt * .6; continue; } if (!o.at) o.at = o.p.clone(); if (o.t < DROP.t - DROP.still) inside(soon(H, DROP.t - o.t, o.mark), WIDE); G.warn(o.mark, DROP.r, clamp(o.t / DROP.t), 1); const u = clamp(o.t / DROP.t), k = u * u; o.p.set(o.at.x + (o.mark.x - o.at.x) * ease(u), o.at.y + (o.mark.y - o.at.y) * k, o.at.z + (o.mark.z - o.at.z) * ease(u)); if (u >= 1) { o.st = 'stand'; o.at = null; o.t = 0; o.p.copy(o.mark); if (hypot(H.pos.x - o.p.x, H.pos.z - o.p.z) < DROP.r && H.pos.y < C[1] + 2) G.hurt(7, o.p, 1.2); G.smash(o.p, 1.8, {}); G.emit('enginedrop', { o }); } } else if (o.st === 'stand' && o.hop) { o.hop += dt; const u = o.hop / .5; o.p.y = C[1] + max(0, 4 * u * (1 - u)) * 1.1; if (u >= 1) { o.hop = 0; o.p.y = C[1]; G.emit('engineback', { o }); } } else if (o.st === 'stand' && o.spin) o.spin = abs(o.spin % (2 * PI)) < .1 ? 0 : (o.spin % (2 * PI)) * (1 - min(1, dt * 9)); }
}
export function after(G, dt) { const E = get(G); E?.air?.after?.(dt); }
// ---- it has given everything back. It isn't beaten, it is only told to stop: nothing bursts
export function finish(E) {
  if (E.over) return; const G = E.G, z = G.zones.bay, f = E.f; E.over = true; E.air?.clear(); f.st = 'calm'; f.dead = true; f.hp = 0; G.foes = G.foes.filter(o => o !== f); z.left = 0; z.fin = true; G.fight = null; G.hero.inv = 9; G.done.delete(ready); G.done.add('z:bay'); G.done.add('beat'); G.bounty(f.pos.clone().setY(f.pos.y + f.k.h * .7), 'bay'); G.emit('enginecalm', { p: f.pos.clone() });
}
