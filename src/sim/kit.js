// What Hob carries besides guns: his wrench, which learns with use, and a suit won piece by piece. Numbers and rules only. game.js calls in from where things happen.
import * as THREE from 'three'; import { PACE } from './arms.js'; const V3 = THREE.Vector3, { sin, cos, min, max, hypot } = Math, a = new V3(), b = new V3();
// dmg and need by level. need: damage done with it until the next one; a bolt turned counts as much as `bolt`
export const WRENCH = { id: 'crank', name: 'Wrench', best: 'Torque of the Town', col: '#ff8a2c', dmg: [1, 1.2, 1.4, 1.65, 2], need: [900, 4000, 9000, 15000], bolt: 100 };
// one piece a place, in a fight that gives no gun
// The armor waits for a new look: with ARMOR on it is won, worn and shown again (build.mjs then packs suit.bin too)
export const ARMOR = false;
const ALL = [{ id: 'boots', name: 'Boots', of: 'quay', zone: 'pier1' }, { id: 'gloves', name: 'Gloves', of: 'wood', zone: 'camp' }, { id: 'vest', name: 'Vest', of: 'hall', zone: 'sort' }, { id: 'pads', name: 'Shoulders', of: 'snow', zone: 'yard' }, { id: 'helmet', name: 'Helmet', of: 'cloud', zone: 'back' }];
export const SUIT = ARMOR ? ALL : [], PIECE = Object.fromEntries(SUIT.map(p => [p.id, p]));
// each piece takes this much off a hit, and has a trick: the boots roll on (hero.js), the gloves bat shots back, the vest answers a hit with a blast, the lamps on the shoulders shoot by themselves, the helmet stands him up again once a fight. How far washers and boxes fly to the gloves
export const SOFT = .05, BURST = { r: 4.6, dmg: 14, wait: 2 }, DART = { every: 2.4, r: 15, dmg: 11 }, RISE = { t: 6, hp: .5, r: 7 }, PULL = [7.5, 13], PULL2 = [3.2, 6];
const over = d => ['beat', 'end', 'again'].some(k => d.includes(k)), doneAt = (G, id) => id === G.place ? [...G.done] : G.at[id]?.done || [];
export const kitOf = (G, s) => { G.suit = new Set((s.suit || []).filter(k => PIECE[k])); G.wrench = s.wrench ? { lvl: min(5, max(1, s.wrench.lvl || 1)), xp: s.wrench.xp || 0 } : { lvl: 1, xp: 0 }; G.hero.wlvl = G.wrench.lvl; G.burstT = 0; G.dartT = 1; G.spared = null; G.gold = 0; dress(G); };
const dress = G => { G.hero.steady = G.suit.has('vest'); G.hero.boots = G.suit.has('boots'); };
// games saved before there were such things get what the places behind them would have given
export const dueSuit = G => SUIT.filter(p => { const d = doneAt(G, p.of); return !G.suit.has(p.id) && (over(d) || d.includes('z:' + p.zone)); }).map(p => p.id);
export const dueWrench = G => [1, 2, 3, 3, 4, 4][ALL.filter(p => over(doneAt(G, p.of))).length];
export const won = (G, zone) => SUIT.find(p => p.of === G.place && p.zone === zone && !G.suit.has(p.id))?.id;
export function put(G, id) { G.suit.add(id); dress(G); G.emit('worn', { id }); }
// ---- the wrench
export const force = G => WRENCH.dmg[G.wrench.lvl - 1] * (1 + G.lvl * .06) * (G.gold > 0 ? 1.5 : 1);
const own = G => 1 + G.lvl * .06;
export function teach(G, n) { const w = G.wrench; if (!n || w.lvl >= 5) return; w.xp += n * PACE; const need = WRENCH.need[w.lvl - 1]; if (w.xp >= need) { w.xp -= need; G.hero.wlvl = ++w.lvl; G.emit('levelup', { arm: 'crank', lvl: w.lvl }); } }
// the third blow: from the second level a shock runs out where he lands, at the fifth the ground splits in a lane ahead of him
export const LANE = { len: 8.4, wide: 2.1 };
export function third(G, hits) {
  const H = G.hero, L = G.wrench.lvl; if (L > 1 && L < 5) { const r = 3.7; for (const f of [...G.foes]) if (!f.dead && !hits.has(f) && !f.k.fly && Math.abs(f.pos.y - H.pos.y) < 1.4 && hypot(f.pos.x - H.pos.x, f.pos.z - H.pos.z) < r + f.k.r) teach(G, f.hit(14 * force(G), H.pos, { push: 7, lift: 4, arm: 'crank' })); G.emit('quake', { p: H.pos.clone(), r }); }
  if (L > 4) { const v = new V3(sin(H.yaw), 0, cos(H.yaw)), w = G.ph.ray(a.copy(H.pos).setY(H.pos.y + 1), b.copy(v), LANE.len, true), len = w ? w.d : LANE.len; for (const f of [...G.foes]) if (!f.dead) { const x = f.pos.x - H.pos.x, z = f.pos.z - H.pos.z, l = x * v.x + z * v.z, s = Math.abs(x * v.z - z * v.x); if (l > -.5 && l < len + f.k.r && s < LANE.wide + f.k.r && f.pos.y - H.pos.y < 4 && H.pos.y - f.pos.y < 2.5) { a.copy(H.pos).addScaledVector(v, l - 1.2); teach(G, f.hit((hits.has(f) ? 26 : 50) * force(G), a, { push: 9, lift: 9, arm: 'crank' })); } } for (let d = 1; d < len; d += 1.4) G.smash(a.copy(H.pos).addScaledVector(v, d).setY(H.pos.y + .5), 1.5, {}); G.emit('split', { p: H.pos.clone(), v, len }); }
}
// a slam from the air at the fourth level: lightning into every robot around, one after the other
export function storm(G, p) { if (G.wrench.lvl < 4) return; const L = G.foes.filter(f => !f.dead && f.pos.distanceTo(p) < 10).sort((x, y) => x.pos.distanceTo(p) - y.pos.distanceTo(p)).slice(0, 6); L.forEach((f, i) => G.later.push([.06 + i * .07, () => { if (f.dead) return; const at = f.mid.clone(); G.emit('strike', { p: at, f }); teach(G, f.hit(24 * force(G), at, { push: .1, lift: 5, arm: 'crank' })); }])); }
// a thrown one from the third level on stops in the first robot, or at the end of its way when one is near, and turns there: it draws the light ones in, saws, and throws them off when it leaves
export const SAW = { t: 1.3, r: 5.5, dmg: 6 };
export const saw = (G, q) => { if (G.wrench.lvl < 3 || q.saw || !G.closest(q.p, SAW.r - 1)) return false; q.saw = { t: 0, n: 0 }; q.p.y += .15; G.emit('saw', { q }); return true; };
export function sawStep(G, q, dt) {
  const s = q.saw, o = s.t; s.t += dt; const bite = Math.floor(s.t / .2) > Math.floor(o / .2); for (const f of [...G.foes]) if (!f.dead && !f.k.boss) { const x = q.p.x - f.pos.x, z = q.p.z - f.pos.z, l = hypot(x, z); if (l > SAW.r || Math.abs(f.pos.y - q.p.y) > 4) continue; if (!f.k.heavy) { f.stag = max(f.stag, .25); const k = min(8, 3 + (SAW.r - l) * 1.4) * (l > .9 ? 1 : 0); f.vel.x = (x * k - z * 4) / (l || 1); f.vel.z = (z * k + x * 4) / (l || 1); if (f.k.fly) f.pos.y += (q.p.y + .3 - f.pos.y) * min(1, dt * 3); } }
  if (bite) for (const f of [...G.foes]) if (!f.dead && hypot(f.pos.x - q.p.x, f.pos.z - q.p.z) < 1.7 + f.k.r && Math.abs(f.mid.y - q.p.y) < 2) { teach(G, f.hit(SAW.dmg * force(G), q.p, { arm: 'crank' })); G.emit('sawn', { p: f.mid.clone().lerp(q.p, .5) }); }
  if (s.t > SAW.t || q.call) { for (const f of [...G.foes]) if (!f.dead && hypot(f.pos.x - q.p.x, f.pos.z - q.p.z) < 2.6 + f.k.r && Math.abs(f.mid.y - q.p.y) < 2.5) teach(G, f.hit(14 * force(G), q.p, { push: 10, lift: 6, arm: 'crank' })); G.emit('sawend', { p: q.p.clone() }); q.saw.over = true; q.back = true; q.t = .5; }
}
export function kitStep(G, dt) {
  const H = G.hero; dress(G); if (G.spared && G.fight && G.spared !== G.fight.id) G.spared = null;
  G.burstT = max(0, G.burstT - dt); G.gold = max(0, G.gold - dt); if (G.gold > 0) H.inv = max(H.inv, .1);
  if (H.dodge && G.suit.has('boots')) { const q = H.dodge; if (q.ball && (q.w = (q.w || 0) + dt) > .8) { q.w = 0; q.hits?.clear(); } const D = q.hits ??= new Set(); for (const f of [...G.foes]) if (!f.dead && !D.has(f) && !f.k.boss && f.pos.distanceTo(H.pos) < f.k.r + (q.ball ? .95 : .75) && (q.ball || !f.k.heavy)) { D.add(f); f.hit((q.ball ? 15 : 8) * own(G), H.pos, { push: q.ball ? 13 : 9, lift: q.ball ? 7 : 5 }); G.emit('bowl', { f, p: f.mid.clone() }); } if (q.ball) G.smash(a.copy(H.pos).setY(H.pos.y + .4), .9, {}); }
  // the gloves: what flies at him while he swings goes back to where it came from, or to the nearest one, three times as hard
  if (G.suit.has('gloves') && H.m && !H.m.throw) { const y = H.pos.y + .7, near = p => hypot(p.x - H.pos.x, p.z - H.pos.z) < 2.3 && Math.abs(p.y - y) < 1.9, back = (p, dmg, speed) => { const o = G.closest(p, 24), v = o ? o.mid.clone().sub(p) : new V3(sin(H.yaw), 0, cos(H.yaw)); return { k: 'back', p: p.clone(), v: v.setLength(speed), t: 0, dmg: dmg * 3 * own(G), r: .25, life: 2, home: o }; }; for (const s of [...G.shots]) if (s.foe && near(s.p)) { G.shots.splice(G.shots.indexOf(s), 1, back(s.p, s.dmg, max(24, s.v.length() * 1.6))); G.emit('bat', { p: s.p.clone() }); } for (const q of [...G.lobs]) if (near(q.p)) { G.lobs.splice(G.lobs.indexOf(q), 1); G.shots.push(back(q.p, q.dmg, 22)); G.emit('bat', { p: q.p.clone() }); } }
  // the shoulders: two bolts of light at a time, each at one of its own if there are two
  if (G.suit.has('pads') && !H.lock && !H.dead && (G.dartT -= dt) <= 0) { const p = H.pos.clone().setY(H.pos.y + 1.05), L = G.foes.filter(f => !f.dead && f.st !== 'sleep' && f.mid.distanceTo(p) < DART.r && G.ph.clear(p.clone(), f.mid.clone(), 2)).sort((x, y) => x.mid.distanceTo(p) - y.mid.distanceTo(p)); G.dartT = L.length ? DART.every : .25; if (L.length) [1, -1].forEach((s, i) => G.later.push([i * .13, () => { const f = L[i % L.length], q = new V3(H.pos.x + cos(H.yaw) * .32 * s, H.pos.y + .98, H.pos.z - sin(H.yaw) * .32 * s), v = f.mid.clone().sub(q).setLength(9).add(b.set(cos(H.yaw) * 3 * s, 2, -sin(H.yaw) * 3 * s)).setLength(26); G.shots.push({ k: 'ray', p: q, v, t: 0, dmg: DART.dmg * own(G), r: .14, life: 1.2, home: f }); G.emit('dart', { p: q.clone(), v, s }); }])); }
  { const m = H.m; if (m?.dash) { m.met ??= new Set(); for (const f of [...G.foes]) if (!f.dead && !m.met.has(f) && f.pos.distanceTo(H.pos) < f.k.r + 1.15) { m.met.add(f); teach(G, f.hit(12 * force(G), H.pos, { push: 12, lift: 6, arm: 'crank' })); G.emit('bowl', { f, p: f.mid.clone() }); } G.smash(a.copy(H.pos).setY(H.pos.y + .5), 1.2, {}); } }
}
// ---- a hit on Hob: [what is left of it, how far it throws him], or null when it does not count
const throwOff = (G, r, n, o) => { const H = G.hero; for (const f of [...G.foes]) if (!f.dead && f.pos.distanceTo(H.pos) < r + f.k.r) f.hit(n * own(G), H.pos, o); for (const L of [G.shots, G.lobs]) for (const s of [...L]) if ((s.foe || L === G.lobs) && s.p.distanceTo(H.pos) < r) L.splice(L.indexOf(s), 1); };
export function soften(G, n, k) {
  const H = G.hero; if (H.inv > 0 || H.dead || H.lock) return [n, k]; n = Math.max(1, Math.round(n * (1 - SOFT * G.suit.size)));
  if (n >= H.hp && G.suit.has('helmet') && G.spared !== (G.fight?.id || 'road')) { G.spared = G.fight?.id || 'road'; H.hp = Math.round(H.hpMax * RISE.hp); G.gold = RISE.t; H.inv = .3; throwOff(G, RISE.r, 20, { push: 15, lift: 9 }); G.emit('spared', {}); return null; }
  if (G.suit.has('vest') && !G.burstT) { G.burstT = BURST.wait; G.later.push([.05, () => { if (H.dead) return; throwOff(G, BURST.r, BURST.dmg, { push: 13, lift: 6 }); G.emit('burst', { p: H.pos.clone(), r: BURST.r }); }]); } return [n, k];
}
