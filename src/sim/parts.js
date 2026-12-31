// The parts hidden in finished places: one for each gun, and each does something only that gun would do. Rules only, no drawing (gfx/parts.js). G.parts: the guns whose part he has, for good (saved)
import { Vector3 as V3 } from 'three'; import { ARMS, at, onHold, power } from './arms.js'; import { Foe } from './foes.js';
const { min, max, hypot, abs, sin, cos, random } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x);
// model: how it is called in parts.bin
export const PARTS = {
  tacker: { name: 'Ball of Wool', model: 'p_wool', does: 'Ties robots together' }, horn: { name: 'Snooze Button', model: 'p_snooze', does: 'Sends robots to sleep' }, cables: { name: 'Spare Battery', model: 'p_battery', does: 'Robots get up and help you' },
  clam: { name: 'Little Moon', model: 'p_moon', does: 'The wave comes back' }, paint: { name: 'Paint Roller', model: 'p_roller', does: 'Robots slip on the paint' }, phone: { name: 'Party Line', model: 'p_line', does: 'One hit reaches the whole queue' },
};
// wool: keep: seconds a robot stays on the thread, wait: from the second one to the pull, again: until the next, far: how long the thread may be, most: how many hang on it, hit: how many tacks it is worth
// nap: seconds, for a heavy one, and how much harder the blow that wakes him is · pal: seconds until it is flat, until it gets up, until the next one, what it does times what it did to him
// slick: seconds, how long, half as wide, until the same one slips again · line: how much the others in the queue feel · tide: from how far out it comes back, how fast, what it does of the first, of a boss's share
export const PART = { wool: { keep: 3.5, wait: .4, again: 1.5, far: 14, most: 4, hit: 4 }, nap: { sec: 4.5, heavy: 2, hard: 1.5 }, pal: { sec: 13, up: 1.3, again: 5, hard: 3 }, slick: { sec: 7, long: 9, w: 1.35, again: 2.2 }, line: .5, tide: { from: 1.4, go: 30, k: .35, boss: .4 } };
export const partsOf = (G, s) => { G.parts = new Set((s.parts || []).filter(k => PARTS[k])); G.wool = { L: [], t: 0, cool: 0 }; G.slicks = []; G.pals = []; G.palT = 0; };
export function putPart(G, id) { if (!PARTS[id] || G.parts.has(id)) return false; G.parts.add(id); G.emit('fitted', { arm: id }); return true; }
export const clearParts = G => { G.wool.L.length = 0; G.slicks.length = 0; G.pals.length = 0; };
const small = f => !f.k.boss && !f.k.heavy;
// a robot has been hit: called at the end of Foe.hit, with what it took
export function felt(G, f, k, o) {
  if (!k || f.tilt || f.k.boss || o.line) return; const P = G.parts;
  if (P.has('phone') && G.held(f)) for (const q of [...G.foes]) if (q !== f && !q.dead && !q.gone && !q.tilt && G.held(q) && q.pos.distanceTo(f.pos) < 20) { /* held ones take more anyway, so that is taken off first */ const n = q.hit(k * PART.line / onHold(G), null, { line: 1, splash: 1, arm: 'phone' }); G.credit('phone', n); G.emit('partyline', { a: f.mid.clone(), b: q.mid.clone() }); }
  if (o.arm === 'tacker' && P.has('tacker') && !f.dead) tie(G, f);
  if (o.arm === 'cables' && P.has('cables') && f.dead && small(f) && !f.pal && !o.sea && ['packer', 'mover', 'drone'].includes(f.t) && G.time > G.palT && G.pals.length < (G.arms.cables?.lvl > 4 ? 2 : 1)) { G.palT = G.time + PART.pal.again; const t = f.t, p = f.pos.clone(), yaw = f.yaw; if (!f.k.fly) G.later.push([PART.pal.up, () => rise(G, t, p, yaw)]); else { const g = G.ph.floor(p.x, p.y + .5, p.z, 14); if (g) p.y = g.p.y; G.later.push([PART.pal.up, () => rise(G, t, p, yaw)]); } }
}
// ---- the wool: whoever is tacked hangs on the thread, and as soon as there are two of them it pulls tight
function tie(G, f) { const W = G.wool, w = W.L.find(q => q.f === f); if (w) { w.t = G.time; return; } if (W.cool > G.time || W.L.length >= PART.wool.most || W.L.length && !W.L.some(q => q.f.mid.distanceTo(f.mid.clone()) < PART.wool.far)) return; W.L.push({ f, t: G.time }); if (W.L.length === 2) W.t = G.time; G.emit('stitch', { f, n: W.L.length }); }
function woolStep(G) {
  const W = G.wool, K = PART.wool; if (!W.L.length) return; W.L = W.L.filter(q => !q.f.dead && !q.f.gone && G.time - q.t < K.keep); if (W.L.length < 2 || G.time - W.t < K.wait) return;
  const L = W.L.map(q => q.f), big = L.find(f => f.k.heavy), p = new V3(); if (big) p.copy(big.pos); else { for (const f of L) p.add(f.pos); p.divideScalar(L.length); }
  W.L = []; W.cool = G.time + K.again; const w = G.arms.tacker, dmg = w ? power('tacker', w) * K.hit : 0;
  for (const f of L) { if (f === big || f.k.heavy) { f.stag = max(f.stag, .6); continue; } a.copy(p).sub(f.pos); const l = hypot(a.x, a.z); f.stag = max(f.stag, 1.1); if (l > .3) { const v = min(15, l * 2.6 + 3); f.vel.x = a.x / l * v; f.vel.z = a.z / l * v; } if (!f.k.fly) { f.vel.y = 5; f.gnd = false; f.leap = false; } if (f.st !== 'sleep') f.to('move'); }
  G.emit('yank', { L, p: p.clone() }); G.later.push([.32, () => { let n = 0; for (const f of L) if (!f.dead && !f.gone) { n++; G.credit('tacker', f.hit(dmg, p, { arm: 'tacker', line: 1, splash: 1 })); } if (n) G.emit('bonk', { p: p.clone() }); }]);
}
// ---- the snooze button: after the horn has got him he nods off, until something hits him
export function doze(G, f) { if (f.dead || f.k.boss || f.tilt || f.gone || !G.parts.has('horn')) return; const was = f.doze > 0; f.doze = f.k.heavy ? PART.nap.heavy : PART.nap.sec; f.to('sleep'); f.leap = false; if (!was) G.emit('doze', { f }); }
// ---- the battery: a robot broken by the cables gets up again on his side, until it is flat. It is a robot like the others, but the one it sees as Hob is another robot
function rise(G, t, p, yaw) {
  if (G.hero.dead) return; const E = Object.create(G), who = { pos: p.clone(), vel: new V3(), dead: false }, f = new Foe(E, t, p.x, p.y, p.z, yaw, null), D = PART.pal.hard * (G.tough || 1); f.pal = true; f.left = PART.pal.sec; f.who = who; f.to('move'); f.wait = .4;
  Object.assign(E, { foes: [f], hero: who, fight: null, hard: 0, busy: () => 0, held: () => false, smash: () => 0, rouse() { }, hurt: n => { const q = f.foe; if (!q || q.dead) return false; G.credit('cables', q.hit(n * D, f.pos, { arm: 'cables', push: 7, lift: 4, line: 1 })); return true; },
    fire: (o, off, speed, dmg) => { const q = f.foe; if (!q || q.dead) return; const s = sin(f.yaw), c = cos(f.yaw), m = new V3(f.pos.x + off.x * c + off.z * s, f.pos.y + off.y, f.pos.z - off.x * s + off.z * c), v = q.mid.clone().sub(m).setLength(26); G.shots.push({ k: 'tack', arm: 'cables', p: m, v, t: 0, dmg: dmg * D, r: .16, life: 1.6, home: q, pal: true }); G.emit('palshot', { p: m, v }); } });
  const own = f[t]; f[t] = function (dt, d, to, H) { if (this.foe) return own.call(this, dt, d, to, H); this.st = 'move'; this.yaw += Math.atan2(sin(to - this.yaw), cos(to - this.yaw)) * min(1, dt * 7); return d > 3.2 ? [sin(to) * this.k.speed * .9, cos(to) * this.k.speed * .9] : [0, 0]; };
  G.pals.push(f); G.emit('spawn', { f }); G.emit('palup', { f });
}
function palStep(G, dt) {
  for (const f of [...G.pals]) {
    const E = f.G; f.left -= dt; if (!f.foe || f.foe.dead || f.foe.gone || f.foe.pos.distanceTo(f.pos) > 24) { let b = null, bd = 20; for (const q of G.foes) if (!q.dead && !q.gone && !q.tilt && q.st !== 'sleep' && q.st !== 'enter' && abs(q.pos.y - f.pos.y) < 6) { const d = q.pos.distanceTo(f.pos); if (d < bd) { bd = d; b = q; } } if (b !== f.foe) { f.foe = b; if (!b && f.st !== 'leap') f.to('move'); } }
    const o = f.foe || G.hero; f.who.pos.copy(o.pos); f.who.vel.copy(o.vel); E.foes[0] = f; f.step(dt); E.foes = [f];
    if (f.left <= 0 || f.dead || f.pos.distanceTo(G.hero.pos) > 60) { f.dead = true; f.to('dead'); G.pals.splice(G.pals.indexOf(f), 1); G.emit('dead', { f, o: { quiet: true }, p: f.mid.clone() }); G.emit('palflat', { p: f.mid.clone() }); }
  }
}
// ---- the roller: where the tin comes down it leaves a stripe, along the way it flew, and whoever sets a wheel on it is off his feet
export function roll(G, s, p) {
  if (!G.parts.has('paint') || s.k !== 'tin') return; const l = hypot(s.v.x, s.v.z) || 1, x = s.v.x / l, z = s.v.z / l, L = [], K = PART.slick; let y = p.y;
  for (let i = 0; i <= 8; i++) { const d = (i / 8 - .35) * K.long, f = G.ph.floor(p.x + x * d, y + 1, p.z + z * d, 2.6); if (!f || f.n.y < .7) { if (d < 0) { L.length = 0; continue; } break; } L.push(f.p.clone()); if (d >= 0) y = f.p.y; } if (L.length < 3) return;
  if (G.slicks.length > 3) G.slicks.shift(); const q = { L, x, z, t: 0, col: s.col, had: new Map() }; G.slicks.push(q); G.emit('stripe', { q });
}
function slickStep(G, dt) {
  const K = PART.slick; for (const q of [...G.slicks]) { q.t += dt; if (q.t > K.sec) { G.slicks.splice(G.slicks.indexOf(q), 1); continue; } if (q.t < .2) continue; const A = q.L[0], B = q.L[q.L.length - 1], len = hypot(B.x - A.x, B.z - A.z);
    for (const f of G.foes) { if (f.dead || f.gone || f.tilt || f.k.boss || f.k.fly || !f.gnd || f.moveV < .8 || (f.slipT || 0) > G.time) continue; const dx = f.pos.x - A.x, dz = f.pos.z - A.z, u = dx * q.x + dz * q.z; if (u < -.3 || u > len + .3 || abs(dx * q.z - dz * q.x) > K.w + f.k.r * .5) continue; const y = q.L[min(q.L.length - 1, max(0, Math.round(u / len * (q.L.length - 1))))].y; if (abs(f.pos.y - y) > .8) continue;
      f.slipT = G.time + K.again; const s = f.vel.x * q.x + f.vel.z * q.z < 0 ? -1 : 1, v = f.k.heavy ? 6 : 10, w = G.arms.paint; if (f.t === 'lifter') { f.to('stun'); G.emit('crash', { f }); } else { if (f.st !== 'sleep') f.to('move'); f.stag = max(f.stag, 1.15); } f.vel.x = q.x * s * v; f.vel.z = q.z * s * v; G.credit('paint', f.hit((w ? power('paint', w) : 30) * .25, null, { arm: 'paint', splash: 1, line: 1 })); G.emit('skid', { f }); }
  }
}
// ---- the little moon: the last ring turns round out there and comes home with everybody in it. True: it is on its way back
export function tide(G, b) { if (b.back || !G.parts.has('clam') || b.i !== b.n - 1) return false; b.back = true; b.hit = new Set(); b.drag = []; b.r = b.R * PART.tide.from; G.emit('tide', { b }); return true; }
export function tideStep(G, b, dt, high) {
  const K = PART.tide; b.r -= K.go * dt; for (const f of [...G.foes]) { if (f.dead || f.gone || b.hit.has(f)) continue; const d = hypot(f.pos.x - b.p.x, f.pos.z - b.p.z); if (d < b.r || d > b.R * K.from + 2 || abs(f.pos.y - b.p.y) > high + (f.k.boss ? f.k.h : 0)) continue; b.hit.add(f); const big = f.k.boss, k = f.hit(big ? f.max * b.part * K.boss : b.dmg * K.k * (f.k.heavy ? G.tough || 1 : .12), null, { arm: 'clam', splash: 1, line: 1 }); G.credit('clam', k); if (!f.dead && !big && !f.tilt) { b.drag.push(f); if (f.st !== 'sleep') f.to('move'); } }
  for (const f of b.drag) if (!f.dead && !f.gone) { const x = b.p.x - f.pos.x, z = b.p.z - f.pos.z, l = hypot(x, z) || 1, v = l < 2.4 ? 0 : min(K.go, l * 6) * (f.k.heavy ? .55 : 1); f.stag = max(f.stag, 1.6); f.vel.x = x / l * v; f.vel.z = z / l * v; }
  if (b.r < 1) { b.r = 1; b.rest = (b.rest || 0) + dt; if (b.rest > .4) { for (const f of b.drag) f.vel.set(0, min(0, f.vel.y), 0); b.t = 99; } }
}
export function partStep(G, dt) { if (!G.parts.size) return; woolStep(G); if (G.pals.length) palStep(G, dt); if (G.slicks.length) slickStep(G, dt); }
