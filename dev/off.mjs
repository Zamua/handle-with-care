// Off every rail, wherever he is on it, with one press: node dev/off.mjs [place ...] [-v]. On foot on all rails and long rides of a place, and with the board on the lines of the places that have some. No page. Ends with ALL GOOD
import { load } from './check/load.mjs'; import { lay } from '../src/sim/rides.js'; import { Vector3 } from 'three';
const V = process.argv.includes('-v'), ALL = ['quay', 'wood', 'hall', 'snow', 'cloud', 'city', 'works', 'home', 'ship', 'dawn'], L = process.argv.slice(2).filter(a => a !== '-v'), none = { f: null, p: new Vector3() }, z0 = new Vector3(), dt = 1 / 60, { hypot, abs, round, sin, cos, atan2, min } = Math; let bad = 0;
const is = (what, ok, ...m) => { if (!ok) bad++; if (!ok || V) console.log(ok ? 'ok  ' : 'BAD ', what, ...m); }, f1 = p => p.toArray().map(v => v.toFixed(1)).join(' ');
// where the stick points, seen along the rail: ahead, to the right. again: a second press on the way up
const WAYS = { right: [0, 1], left: [0, -1], slanting: [.6, .8], back: [-1, 0], twice: [0, 0, 1] };
for (const id of L.length ? L : ALL) {
  const C = load(id), G0 = C.fresh({}), ids = G0.rails.map((r, i) => i), n = { rails: ids.length, jumps: 0, off: 0, over: 0, ground: 0, back: 0, other: 0 };
  // one game for a whole rail: a new one takes long. Nobody fights, all gates are open
  const ev = [], G = C.fresh({ done: Object.values(G0.zones).map(z => 'z:' + z.id) }, (k, d) => ev.push([k, d])), H = G.hero; G.quiet = true; for (const z of Object.values(G.zones)) z.fin = true; for (const c of G.crates) c.dead = true;
  const step = I => { G.foes.length = 0; G.fight = null; H.hp = 9999; G.step(dt, { x: 0, z: 0, face: H.yaw, ...I }, none, z0); };
  for (const r of G.rails) {
    const own = id === 'snow' && G.rails.length && r.ground; if (own) { is(`${r.id}: has a jump of its own (src/places/snow_catch.js)`, true); continue; }
    const N = Math.max(3, min(8, round(r.len / 15)));
    for (const [way, [f, s, again]] of Object.entries(WAYS)) for (let i = 0; i < N; i++) {
      const at = 3 + (r.len - 12) * (i + .5) / N, name = `${id} ${r.id} at ${at.toFixed(0)} of ${r.len.toFixed(0)} m, ${way}`; if (at > r.len - 6) continue; n.jumps++;
      G.settle?.(); G.wet = G.down = false; H.lock = H.dead = false; H.put(...r.at(at).toArray()); r.off = 0; H.ride(r, at); H.rail.v = r.ride ? 12 : 15; for (let k = 0; k < 6; k++) step({}); if (!H.rail) { is(name, false, 'he is not on it', H.st); continue; }
      const p0 = H.pos.clone(), r0 = H.rail.r, v0 = H.rail.v, d = hypot(H.vel.x, H.vel.z), nx = H.vel.x / d, nz = H.vel.z / d, I = { x: nx * f - nz * s, z: nz * f + nx * s };
      step({ ...I, jump: true, held: true }); if (again) { is(name, H.rail?.r === r0, 'one press with nothing on the stick only hops'); for (let k = 0; k < 9; k++) step({ held: true }); step({ jump: true, held: true }); }
      // a rail beside it, that way: he goes over to that one, and the next press takes him off
      if (H.rail && (H.rail.r !== r0 || H.rail.want)) { n.over++; continue; }
      if (H.rail?.fall) { n.jumps--; continue; } /* run into something on a long ride before he could */
      if (H.rail) { is(name, r.ride && s && r.ride.soon(H.rail, s), 'he stays on it'); n.over++; continue; } n.off++;
      const v = hypot(H.vel.x, H.vel.z); is(name, v > v0 * (way === 'back' ? .5 : .85), 'pace', v0.toFixed(1), v.toFixed(1)); is(name, H.jumps < 2, 'has his second jump left');
      ev.length = 0; let caught = null, away = 0, t = 0; /* on something to stand on, by his fingers on an edge, or on an awning that throws him up again */ const safe = () => H.st === 'ground' && !H.lost && !H.chute && !H.lock || !!H.cling || ev.some(e => e[0] === 'bounce'); for (; t < 14; t += dt) { step(t < .5 ? { ...I, held: false } : {}); if (H.rail && caught === null) { caught = [t, H.rail.r]; } if (t < 1) away = Math.max(away, r0.near(H.pos).d); if (t > .1 && safe()) break; if (caught) break; }
      if (![H.pos.x, H.pos.y, H.pos.z].every(Number.isFinite)) is(name, false, 'not a place'); if (caught) { if (caught[1] === r0) { n.back++; is(name, caught[0] > 1.1, 'the same rail has him again after', caught[0].toFixed(2)); } else n.other++; } else { is(name, safe(), 'ends on the ground', H.st, f1(H.pos), 'from', f1(p0)); if (safe()) n.ground++; } if (s && !again && !caught && t > .5) is(name, away > 1.5, 'away from it', away.toFixed(1));
    }
  }
  console.log(`${id}: ${n.rails} rails, ${n.jumps} jumps, off ${n.off}, over to the next one ${n.over}; then on the ground or brought back ${n.ground}, on another rail ${n.other}, much later on the same ${n.back}`);
  if (!C.J.ents.some(e => e.k === 'grinds') && !G.city) continue;
  // with the board
  try { G.enter?.('street'); } catch { } for (let i = 0; i < 40; i++) step({}); const B = G.city?.board || G.ship?.board; if (!B?.lines) { console.log(id, 'no board here'); continue; }
  const q = { lines: 0, off: 0, on: 0 }, p = new Vector3(), d = new Vector3(), S = B.lines.L.filter(l => l.len > 24), every = Math.max(1, S.length / 90 | 0);
  S.forEach((l, i) => { if (i % every) return; q.lines++; for (const e of [1, -1]) { const s = l.len * .4; if (B.rider) B.off(); B.on = null; B.last = null; B.lines.at(l, s, p, d); const yaw = atan2(d.x, d.z); H.put(p.x, p.y, p.z, yaw); B.pos.copy(p); B.yaw = yaw; B.mount(H); B.t = 1; B.freeT = 0; B.up = false; B.vel.set(sin(yaw) * 18, 0, cos(yaw) * 18); B.v = 18; B.on = { l, s, dir: 1, v: 18, t: 1, off: new Vector3(), tail: 0, k: l.k, e: 0, c: 0, b: 0, bv: 0, slip: 0, seed: 0, way: yaw, fall: 0 };
    const go = (f, a, o) => B.step(dt, { x: sin(B.yaw) * f - cos(B.yaw) * a, z: cos(B.yaw) * f + sin(B.yaw) * a, face: B.yaw, held: false, ...o }); go(1, 0); if (B.on?.l !== l) return; go(.6, e, { jump: true }); const nm = `${id} board, line ${l.k} at ${f1(p)}, ${e > 0 ? 'right' : 'left'}`; is(nm, !B.on, 'off it'); let c = null; for (let t = 0; t < 1.2 && c === null; t += dt) { go(1, t < .25 ? e : 0); if (B.on?.l === l) c = t; } is(nm, c === null, 'the same line has it again after', c); c === null ? q.off++ : q.on++; } });
  console.log(`${id}, board: ${q.lines} of ${S.length} long lines, ${q.off} jumps off, ${q.on} caught again`);
}
console.log(bad ? 'NOT YET: ' + bad : 'ALL GOOD'); process.exit(bad ? 1 : 0);
