// Washers in the city, where there are no crates to break: along the rails of the streets, on the beam of the trains, and paid out for every piece of Lost Property (they lie on rafts, so nothing may roll away) and every piece of the clock. Numbers: DESIGN.md, "Balance"
import * as THREE from 'three'; import { Lines } from '../../sim/grind.js'; import { PIECES } from './start.js'; const V3 = THREE.Vector3, d = new V3();
// n: how many in a row, gap: metres between them, v: what one is worth, every: metres from group to group on the beam, lost: for a piece of Lost Property, part: for a piece of the clock, near: they are there from here on, far: and until here
export const PAY = { n: 6, gap: 3, v: 5, every: 98, lost: 48, part: 240, near: 130, far: 150 };
// { id, L: [{ p, v }] } for every group. A group counts as had with the first one he takes, so it does not come back when he does
export function washers(G) {
  const S = G.city, R = [], row = (T, l, id, mid, n) => R.push({ id, L: Array.from({ length: n }, (_, i) => { const p = T.at(l, mid + (i - (n - 1) / 2) * PAY.gap, new V3(), d); p.y += .75; return { p, v: PAY.v }; }) });
  if (S.grinds) { const T = new Lines(S.grinds.filter(l => l[0] === 'r')); T.L.forEach((l, i) => { if (l.len > 1000) for (let k = 0; k < (l.len / PAY.every | 0); k++) row(T, l, 'b' + k, k * PAY.every + 20, 3); else if (l.len > 60 && l.len < 200) row(T, l, 'r' + i, l.len / 2, PAY.n); }); }
  return R.filter(g => !G.done.has('w:' + g.id));
}
export default {
  id: 'wash',
  after(G) {
    const S = G.city, H = G.hero, D = G.done; if (!S) return; const W = S.wash ??= { L: washers(G), had: new Set(PIECES.filter(k => D.has('part:' + k))), found: new Set(G.found) };
    for (const g of W.L) for (const w of g.L) { if (w.got) continue; if (w.c) { if (!w.c.on && G.coins.includes(w.c)) { if (w.p.distanceTo(H.pos) > PAY.far) { G.coins.splice(G.coins.indexOf(w.c), 1); w.c = null; } } else { w.got = true; w.c = null; D.add('w:' + g.id); } } else if (w.p.distanceTo(H.pos) < PAY.near) G.coins.push(w.c = { k: 'money', v: w.v, look: 'washer', p: w.p.clone(), vel: new V3(), t: 1, spin: w.p.x + w.p.z, on: 0, fy: null, rest: true, near: 2.3 }); }
    if (G.found.size > W.found.size) for (const id of G.found) if (!W.found.has(id)) { W.found.add(id); const n = G.coins.length; G.pay(H.pos.clone().setY(H.pos.y + .8), PAY.lost, 'nut'); for (const q of G.coins.slice(n)) q.on = .01; }
    if (!H.lock && !H.dead && !H.seat && H.st === 'ground' && !S.board?.rider) for (const k of PIECES) if (D.has('part:' + k) && !W.had.has(k)) { W.had.add(k); G.pay(H.pos.clone().setY(H.pos.y + .8), PAY.part, 'nut'); }
  },
};
