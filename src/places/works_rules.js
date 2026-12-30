// What only happens in the works: copper that moves, wheels that a bolt sets going, a hall that turns by a quarter, copper that lets go one side after the other, the round window. Always with a tick before. Runs without a page; works.js draws what is in G.copper, G.turn, G.dial, G.belts and G.arms
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { MAG } from '../sim/tilt.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, PI, abs, min, max, hypot } = Math, X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1), rad = PI / 180, a = new V3();
// how long before copper lets go it ticks
export const TICK = .9;
// the hall that turns: seconds until it moves once its first robots are gone, and how long it takes for the quarter
export const TURN = { wait: 1.6, long: 7 };
// copper that lets go in the second fight: seconds from one side to the next, how long a side stays off, and the order (0 floor, 1 and 3 walls, 2 ceiling)
export const SIDES = { every: 4.2, off: 2.8, order: [1, 2, 3, 2] };
// the Sergeant's "Left! Right!" (works_cast.js, works_foes.js): how many calls, seconds to each blow, how far it reaches
export const DRILL = { calls: ['LR', 'LRl', 'LRrL'], beat: [1.35, 1.2, 1.05], hold: .6, still: .6, reach: 8.2 };
const ease = k => k * k * (3 - 2 * k), quad = (p, a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d);
// a band of copper round an axis (x of the shape): r outside, r0 inside (0: no inside), w wide
const band = (r, r0, w, n = 36, more = 0) => { const p = [], P = (i, q, s) => { const a = i / n * PI * 2; return [s * w / 2 + (s > 0 ? more : 0), q * cos(a), q * sin(a)]; }; for (let i = 0; i < n; i++) { if (r) quad(p, P(i, r, -1), P(i, r, 1), P(i + 1, r, 1), P(i + 1, r, -1)); if (r0) quad(p, P(i, r0, -1), P(i, r0, 1), P(i + 1, r0, 1), P(i + 1, r0, -1)); if (r) for (const s of [-1, 1]) quad(p, P(i, r0, s), P(i, r, s), P(i + 1, r, s), P(i + 1, r0, s)); } return p; };
// a wheel that lies flat, top at 0
const disc = (r, h, n = 40) => { const p = [], P = (i, y) => { const a = i / n * PI * 2; return [r * sin(a), y, r * cos(a)]; }; for (let i = 0; i < n; i++) { p.push(0, 0, 0, ...P(i, 0), ...P(i + 1, 0), 0, -h, 0, ...P(i + 1, -h), ...P(i, -h)); quad(p, P(i, -h), P(i + 1, -h), P(i + 1, 0), P(i, 0)); } return p; };
// the hall that turns, as bake/works_way.py draws it: four sides, a door low in front, one behind that only stands low once +x is down
const hall = H => { const p = [], T = .5, box = (x, y, z, w, h, d, turn) => { const g = new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z); if (turn) g.rotateZ(PI / 2); p.push(...g.toNonIndexed().attributes.position.array); }; box(0, -H - T, 0, 2 * H + 1, T, 2 * H); box(0, H, 0, 2 * H + 1, T, 2 * H); box(-H - T / 2, -H, 0, T, 2 * H, 2 * H); box(H + T / 2, -H, 0, T, 2 * H, 2 * H); for (const [z, t] of [[-H - .25, 0], [H + .25, 1]]) { box(0, -H + 5, z, 2 * H, 2 * H - 5, .5, t); for (const s of [-1, 1]) box(s * (H + 2.5) / 2, -H, z, H - 2.5, 5, .5, t); } return p; };
const add = (G, m, tag) => { if (tag !== undefined) m.tag = tag; G.ph.movers.push(m); return m; };
const init = G => { G.set = true; /* saves from before the boots had to be found: whoever was further than the lift has them */ if (!G.done.has('boots') && (G.check && G.check.id !== 'lift' || [...G.done].some(k => /^(r:|z:|beat|end|again)/.test(k)))) G.done.add('boots'); G.starts = {}; for (const e of G.W.J.ents) if (e.k === 'valve' && e.starts) G.starts[e.starts] = e.id; for (const o of G.valves) if (G.done.has('r:' + o.id)) { o.k = 1; o.st = 'done'; o.up = 0; } };
// is what this bolt sets going already going
export const going = (G, id) => !G.starts?.[id] || G.done.has('r:' + G.starts[id]);
export default {
  // the second robots come when the hall lies still
  wait: (G, z) => z.id === G.turn?.e.zone && z.wave === 0 && G.turn.k < 1,
  ent(G, e) {
    G.copper ??= []; G.belts ??= []; G.arms_ ??= []; let m; const yaw = (e.a || 0) * rad;
    if (e.k === 'wheel') { m = new Mover('wheel:' + e.id, e.w, e.r * 2, e.r * 2, MAG, band(e.r, e.r0 || 0, e.w, e.r > 14 ? 72 : 48)); m.pos.set(...e.p); m.q = new Q4().setFromAxisAngle(Y, yaw); m.r = e.r + e.w; m.spin(X.clone().applyQuaternion(m.q), e.v, m.pos); }
    else if (e.k === 'plate') { m = new Mover('plate:' + e.id, e.size[0], e.size[1], e.size[2], MAG); m.pos.set(...e.p); m.q = new Q4(...e.q); }
    else if (e.k === 'spin') { m = new Mover('spin:' + e.id, e.r * 2, e.h, e.r * 2, 3, disc(e.r, e.h)); m.pos.set(...e.p); m.q = new Q4(); m.spin(Y, e.v, m.pos); }
    else if (e.k === 'drum') { m = new Mover('drum', e.w, e.r * 2, e.r * 2, MAG, band(0, e.r, e.w, 48, e.more)); m.pos.set(...e.p); m.q = new Q4().setFromAxisAngle(Y, PI / 2); m.r = e.r + e.w; m.spin(Z, 0, m.pos); }
    if (m) { add(G, m); G.copper.push({ id: e.id, k: e.k, m, e, on: true, t: 0, v: 0, p0: m.pos.clone() }); return true; }
    if (e.k === 'turnhall') { m = new Mover('turn', e.half * 2, e.half * 2, e.half * 2, 3, hall(e.half)); m.pos.set(...e.p); m.q = new Q4(); m.r = e.half * 1.8; m.spin(Z, 0, m.pos); add(G, m); G.turn = { e, m, k: 0, t: 0, p: m.pos.clone() }; return true; }
    if (e.k === 'dial') { m = new Mover('dial', e.r * 2, .4, e.r * 2, 11, disc(e.r - .1, .4).map((v, i, l) => i % 3 === 1 ? -l[i + 1] : i % 3 === 2 ? l[i - 1] : v)); m.pos.set(...e.p); m.yaw = 0; add(G, m); const g = new Mover('gate', e.r * 2, e.r * 2, .3, 11); g.pos.set(e.p[0], e.p[1] + e.r, e.p[2] + 28.2); add(G, g); G.dial = { e, m, gate: g, k: 0, up: 0, p: m.pos.clone() }; return true; }
    if (e.k === 'belt') { m = new Mover('belt:' + e.id, ...e.size, 3); m.pos.set(...e.p); m.yaw = yaw; m.vel.set(sin(yaw) * e.v, 0, cos(yaw) * e.v); add(G, m); G.belts.push({ id: e.id, e, m, p: m.pos, yaw, L: e.size[2], v: e.v, run: 0 }); return true; }
    if (e.k === 'boots') { G.stand = { p: new V3(...e.p), yaw }; return true; }
    if (e.k === 'arm') { G.arms_.push({ id: e.id, p: new V3(...e.p), yaw, at: e.at, t: 0, spray: 0 }); return true; }
    if (['cogs', 'shafts', 'pends', 'clocks', 'chain', 'things', 'horn', 'hanging', 'pupils', 'pots', 'strip'].includes(e.k)) { (G.show ??= []).push(e); return true; } if (e.k === 'tell') { (G.tells ??= []).push({ ...e, p: new V3(...e.p) }); return true; } return false;
  },
  before(G, dt) {
    const H = G.hero; if (!G.set) init(G); G.floorY = (G.check ? G.check.p.y : 60) - 46; if (G.check) G.floorY = min(G.floorY, H.safe.y - 40);
    // copper only holds him once he has found the boots. A later checkpoint without them can't be: then he gets them quietly
    if (!G.done.has('boots')) { const s = G.stand; if (!s || G.check && G.check.id !== 'lift') G.done.add('boots'); else if (!H.dead && !H.lock && H.st === 'ground' && hypot(H.pos.x - s.p.x, H.pos.z - s.p.z) < 2.2 && abs(H.pos.y - s.p.y) < 1.8) { G.done.add('boots'); G.emit('gotboots', { p: s.p.clone() }); } } G.boots = G.done.has('boots');
    for (const o of G.valves) if (o.k >= 1 && !G.done.has('r:' + o.id)) { G.done.add('r:' + o.id); G.emit('starts', { id: o.id }); }
    const F = G.fight; if (!F?.boss) G.drumV = 0; for (const id of ['turn', 'plates']) if (G.zones[id]) G.zones[id].rides = true; G.sideT = F?.id === 'plates' && !F.fin ? (G.sideT || 0) + dt : 0;
    for (const c of G.copper || []) {
      if (c.k === 'wheel' || c.k === 'spin') { const run = going(G, c.id); c.v += ((run ? 1 : 0) - c.v) * min(1, dt * (G.time < .5 ? 99 : .8)); c.m.sp = c.e.v * c.v; if (c.k === 'spin') c.m.w = c.m.sp; else c.on = c.m.mag = run; c.m.turn(dt); continue; }
      if (c.k === 'drum') { c.m.sp += ((G.drumV || 0) - c.m.sp) * min(1, dt * .8); c.m.turn(dt); continue; }
      let on = true, soon = false; const s = c.e.side;
      if (s !== undefined) { if (G.sideT > 5) { const t = G.sideT - 5, i = t / SIDES.every | 0, u = t % SIDES.every, now = SIDES.order[i % 4], next = SIDES.order[(i + 1) % 4]; on = !(now === s && u < SIDES.off); soon = on && next === s && u > SIDES.every - TICK; } }
      else if (c.e.on) { const t = (G.time + (c.e.at || 0)) % (c.e.on + c.e.off); on = t < c.e.on; soon = on && t > c.e.on - TICK; c.t = t; }
      if (soon && !c.soon) G.emit('tick', { c }); if (on !== c.on) G.emit(on ? 'plateon' : 'plateoff', { c }); c.soon = soon; c.on = on; c.m.mag = on;
    }
    // the hall: turns once its first robots are gone. For whoever comes from the front again it stands as before
    const T = G.turn; if (T) { const z = G.zones[T.e.zone], h = T.e.half, inside = abs(H.pos.z - T.p.z) < h + .2 && abs(H.pos.x - T.p.x) < h + 1, past = H.pos.z > T.p.z + h; if (!inside && !past && !z.on) { T.k = 0; T.t = 0; T.m.a = 0; T.m.sp = 0; T.said = false; T.m.turn(0); } else if (past && z.fin && T.k < 1 || inside && z.fin && T.k === 0 && G.time < 2) T.k = 1, T.m.a = -PI / 2, T.m.sp = 0, T.m.turn(0);
      else if (T.k < 1 && (F === z && z.wave === 0 && !(z.left > 0) || z.fin)) { T.t += dt; if (T.t > TURN.wait - TICK && !T.said) { T.said = true; G.emit('turning', { on: true }); } if (T.t > TURN.wait) { const k = min(1, T.k + dt / TURN.long), w = -(ease(k) - ease(T.k)) * PI / 2; T.k = k; T.m.sp = dt > 0 ? w / dt : 0; T.m.turn(dt); if (k >= 1) { T.m.sp = 0; T.m.a = -PI / 2; T.m.turn(0); G.emit('turning', { on: false }); if (F === z) G.nextWave(z); } } } T.moving = T.k > 0 && T.k < 1; }
    // the round window turns on its middle, and shuts while they fight behind it
    const D = G.dial; if (D) { const open = going(G, 'dial') && !(F?.boss); D.k = max(0, min(1, D.k + (open ? dt / 3 : -dt / 1.2))); if (G.time < .5 && open) D.k = 1; D.m.yaw = ease(D.k) * PI / 2; D.m.w = 0; D.gate.on = !(G.done.has('beat') || G.done.has('end') || G.zones.boss?.fin); }
    for (const b of G.belts || []) b.run += b.v * dt;
    // arms with paint: a second of brushing, then a rest. He is red for a while when he stands under one
    for (const o of G.arms_ || []) { o.t = (G.time + o.at) % 3.2; o.spray = o.t < 1.3 ? 1 : 0; if (o.spray && !H.dead) { a.set(o.p.x + sin(o.yaw) * 3.4, 0, o.p.z + cos(o.yaw) * 3.4); if (hypot(H.pos.x - a.x, H.pos.z - a.z) < 1.5 && abs(H.pos.y - o.p.y) < 2) { if (!(H.red > 3)) G.emit('painted', { p: H.pos }); H.red = 6; } } } if (H.red > 0) H.red -= dt;
    if (!H.dead && !F) for (const s of G.tells || []) if (!G.said.has(s.id) && G.done.has('z:' + s.after) && s.p.distanceTo(H.pos) < s.r && G.fits(s)) { G.said.add(s.id); G.emit('say', { id: s.id, s }); }
    // the very first Winder has almost run down
    for (const f of G.foes) if (f.t === 'winder' && f.run === undefined && f.pos.z < 114) f.run = 2.5;
  },
};
