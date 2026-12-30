// Two for One: a price gun. Whoever gets a label is taped to the robot nearest to him, and for a while what one of them takes the other takes too, from whatever weapon. When one goes, the other gets a last helping free.
// G.twos: [{ L: robots on one tape, t: seconds it still holds, n: how many go on it }]. A robot on a tape has f.two = that tape
import { Vector3 as V3 } from 'three'; import { at } from './arms.js';
const { min, max } = Math, a = new V3();
export const TWO = { reach: 11 /* so far the tape goes */, slack: 2.6, pull: 26, free: .45 /* of all the first one had: what the last helping is */ };
export const room = w => at('two', 'link', w.lvl) + (w.up[2] ? 1 : 0);
const fit = f => !f.dead && !f.gone && !f.spun && !f.boxed && !f.two;
const near = (G, q) => { let b = null, bd = TWO.reach; for (const f of G.foes) if (fit(f)) for (const g of q.L) { const d = f.mid.distanceTo(g.mid) - f.k.r - g.k.r; if (d < bd) { bd = d; b = f; } } return b; };
const join = (G, q, f) => { f.two = q; q.L.push(f); if (!f.k.boss && !f.k.heavy) f.stag = max(f.stag, .45); if (f.st === 'sleep') { f.wake(); G.rouse?.(f); } };
// a label has met him
export function label(G, f) {
  const w = G.arms.two; if (!w || f.dead) return; let q = f.two; if (!q) { q = { L: [], t: 0, n: room(w) }; join(G, q, f); (G.twos ??= []).push(q); } q.t = at('two', 'hold', w.lvl); const was = q.L.length; while (q.L.length < q.n) { const g = near(G, q); if (!g) break; join(G, q, g); } G.emit(q.L.length > was ? 'taped' : 'labelled', { f, L: q.L, q });
}
// f has lost k: the others on the tape lose their share. Called at the end of every hit (foes.js); o.free is such a share itself and is not passed on again
export function share(f, k, o, from) {
  const G = f.G, q = f.two; if (o.arm === 'two' && !o.free) label(G, f); const t = f.two; if (!t || o.free || k <= 0) return; const w = G.arms.two; if (!w) return;
  const part = at('two', 'share', w.lvl), got = n => g => { const p = g.mid.clone(), c = g.hit(n, from || f.pos, { arm: 'two', free: 1, p }); if (c > 0) G.credit('two', c * .5); return c; };
  for (const g of [...t.L]) if (g !== f && !g.dead) got(k * part)(g);
  if (f.dead) { const L = t.L.filter(g => g !== f && !g.dead); if (L.length) { const g = L.sort((x, y) => x.mid.distanceTo(f.mid) - y.mid.distanceTo(f.mid))[0], n = f.max * TWO.free; G.later.push([.16, () => { if (g.dead) return; G.emit('freebie', { f: g, a: f.mid.clone(), b: g.mid.clone() }); got(n)(g); }]); } }
}
export function twoStep(G, dt) {
  const T = G.twos; for (let i = T.length - 1; i >= 0; i--) {
    const q = T[i]; q.t -= dt; for (const f of q.L) if (f.dead || f.spun) f.two = null; q.L = q.L.filter(f => f.two === q); if (!q.L.length || q.t <= 0) { for (const f of q.L) f.two = null; T.splice(i, 1); if (q.L.length > 1) G.emit('untaped', { L: q.L }); continue; }
    // somebody with a label and nobody on the other end waits for the next one who comes by
    if (q.L.length === 1) { const g = near(G, q); if (g) { join(G, q, g); G.emit('taped', { f: q.L[0], L: q.L, q }); } }
    // the tape is tight: it draws the light ones together
    for (let j = 1; j < q.L.length; j++) { const f = q.L[j - 1], g = q.L[j], d = a.copy(g.mid).sub(f.mid), l = d.length(), s = l - f.k.r - g.k.r - TWO.slack; if (s <= 0) continue; if (l > TWO.reach * 1.8 + f.k.r + g.k.r) { g.two = null; q.L.splice(j, 1); j--; continue; } const k = min(1, s / 3) * TWO.pull * dt / l; for (const [x, m] of [[f, 1], [g, -1]]) if (!x.k.boss && !x.post) { const u = m * k * (x.k.heavy ? .15 : 1); x.vel.x += d.x * u; x.vel.z += d.z * u; } }
  }
}
export const untape = G => { for (const q of G.twos || []) for (const f of q.L) f.two = null; G.twos = []; };
