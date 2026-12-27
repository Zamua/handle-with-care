// What is said in the street and is not for him: talks between two who stand together, calls to him, and what sellers shout. It stands over their heads (city_make.js) and is never waited for
import { HEARD as OLD } from '../city_talk.js'; import { HEARD, HAIL } from './people_talk.js'; import { dice } from '../city_life.js';
const { hypot, abs, min, floor } = Math, NEAR = 7.5, GONE = 26, AGAIN = 600, ALL = [...OLD, ...HEARD], SHOPS = { arcade: [20, 1], tea: [27, 1], socks: [19, -1], bowling: [12, -1], soup: [23, 1] };   // a shop's sign: its block, and on which side of the block it is
export const TALKS = ALL;
const small = w => w === 'child', be = (o, who) => { if (small(who) !== small(o.who)) o.size = small(who) ? .80 : .97; o.who = who; };
// once, before anybody is seen: every pair gets a talk that fits the place, and becomes the two who say it
function cast(G, S) {
  const L = S.life, B = S.streets.blocks, q = dice(911), deal = {}, by = {}; ALL.forEach((t, i) => (by[t.at] ??= []).push(i)); const block = o => B.findIndex(([x, z, w, d]) => abs(o.x - x) <= w / 2 + 1 && abs(o.z - z) <= d / 2 + 1);
  const give = (a, b, at) => { let D = deal[at]; if (!D?.length) { D = deal[at] = [...by[at]]; for (let i = D.length - 1; i > 0; i--) { const j = floor(q() * (i + 1)); [D[i], D[j]] = [D[j], D[i]]; } } const i = D.pop(), K = [...new Set(ALL[i].L.map(l => l[0]))]; a.pair = { i, who: [a, b] }; be(a, K[0]); be(b, K[1]); };
  // pairs on the pavement are marked (turn, group); those at stalls and in rooms are found by who stands close to whom
  const at = o => { const k = B[block(o)]?.[4]; return k === 'P' ? 'park' : k === 'K' ? 'market' : k === 'H' && o.z > 290 ? 'sea' : 'street'; }; for (const o of L.talk) if (o.turn === 0) give(o, L.talk[o.group + 1], at(o));
  const free = L.talk.filter(o => o.turn === undefined && !o.mine), used = new Set();
  for (const o of free) { if (o.clip !== 'talk' || used.has(o)) continue; const m = free.filter(p => p !== o && !used.has(p) && abs(p.y - o.y) < 1).map(p => [hypot(p.x - o.x, p.z - o.z), p]).sort((a, b) => a[0] - b[0])[0]; if (!m || m[0] > 3.4) continue; const b = block(o), [x, z, , , k] = B[b] || [], shop = Object.keys(SHOPS).find(s => SHOPS[s][0] === b && (o.z - z) * SHOPS[s][1] > 0); if (k === 'K') { used.add(o); used.add(m[1]); give(m[1], o, 'market'); if (o.who !== 'keeper') be(o, 'keeper'); }
    else if (shop && by[shop].length && !L.talk.some(p => p.pair?.i === by[shop][0])) { used.add(o); used.add(m[1]); give(o, m[1], shop); } }
}
// lines: [[kind, text]], by: who says each of them
export function tell(S, L, by) { if (S.hear) quiet(S); S.hear = { L, by, i: 0, t: 0, on: by[0], far: 0 }; turn(S.hear); }
function turn(q) { q.on = q.by[q.i]; for (const o of new Set(q.by)) if (o.clip === 'talk' || o.clip === 'stand') { o.said ??= o.clip; o.clip = o === q.on ? 'talk' : 'stand'; } }
function quiet(S) { for (const o of new Set(S.hear.by)) if (o.said) { o.clip = o.said; o.said = null; } S.hear = null; }
export function overhear(G, S, dt) {
  const L = S.life, p = G.hero.pos, fast = S.board?.rider && S.board.v > 7; if (!L) return;   // nobody is overheard at full speed
  if (!S.cast) { S.cast = true; cast(G, S); }
  const q = S.hear; if (q) { q.t += dt; const l = q.L[q.i]; if (q.t > (q.len ?? .9 + l[1].length * .062)) { q.t = 0; q.len = undefined; q.i++; if (q.i >= q.L.length) { quiet(S); S.hush = 2.5; return; } turn(q); } q.far = hypot(q.on.x - p.x, q.on.z - p.z); if (q.far > GONE || fast) { quiet(S); S.hush = 1; } return; }
  if (G.fight || fast || (S.hush = (S.hush ?? 1) - dt) > 0) return; S.hush = .3; const heard = S.heard ??= {}; let b = null, bd = NEAR; for (const o of L.talk) { if (!o.pair || heard[o.pair.i] > G.time || abs(o.y - p.y) > 2.5) continue; const d = hypot(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; b = o; } }
  if (b) { const T = ALL[b.pair.i].L, a = T[0][0]; heard[b.pair.i] = G.time + AGAIN; tell(S, T, T.map(l => b.pair.who[l[0] === a ? 0 : 1])); return; }
  // now and then one of them means him
  S.call = (S.call ?? 12) - .3; if (S.call > 0) return; const ride = !!S.board?.rider, H = HAIL.map((h, i) => [h, i]).filter(([h, i]) => !(S.called ??= new Set()).has(i) && (h.at(-1) === 'ride' ? ride : h.at(-1) === 'foot' ? !ride : true)); if (!H.length) return;
  for (const [h, i] of H) { const w = L.walk.find(w => w.who === h[0][0] && abs(w.x - p.x) < 7 && abs(w.z - p.z) < 7 && hypot(w.x - p.x, w.z - p.z) > 1.6 && abs(p.y - L.Y) < 2.5); if (!w) continue; const T = h.filter(Array.isArray), Y = L.Y + .16, by = { who: w.who, size: w.size, y: Y, get x() { return w.x; }, get z() { return w.z; } }; S.called.add(i); S.call = 35 + i * 4; tell(S, T, T.map((l, k) => k ? him(G) : by)); return; }
}
// what he or Dennis answers stands over him
export const him = G => ({ who: 'hob', size: 1, get x() { return G.hero.pos.x; }, get y() { return G.hero.pos.y; }, get z() { return G.hero.pos.z; } });
