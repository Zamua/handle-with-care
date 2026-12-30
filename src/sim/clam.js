// The Thunderclam: the shell snaps open, the pearl beats, and a ring runs out over the ground from Hob, through walls and everybody. Small robots are pressed flat, heavy ones thrown down, a boss loses a share of all he has.
// G.beats: the rings under way, { p: where it began, r: how far it is, R: how far it goes, t: below 0 it waits, i, n: which of how many, hit: who has had it }
import { Vector3 as V3 } from 'three'; import { ARMS, at } from './arms.js'; import { tide, tideStep } from './parts.js';
const { min, max, hypot, abs } = Math, a = new V3();
export const BEAT = { open: .15, every: .46, go: 46, slow: 26, high: 8, down: 1.7 };
export const share = (w, i = 0) => (w.lvl > 4 ? [.06, .04, .04][i] : at('clam', 'share', w.lvl)) * (w.up[1] ? 1.25 : 1), reach = w => at('clam', 'r', w.lvl) * (w.up[2] ? 1.15 : 1);
export const rest = w => ARMS.clam.wait[w.up[0] ? 1 : 0]; // seconds from one shot to the next
export function openClam(G, w, dmg) {
  w.wait = rest(w);
  const n = w.lvl > 4 ? 3 : 1, R = reach(w); G.hero.inv = max(G.hero.inv, BEAT.open + BEAT.every * (n - 1) + .9);
  for (let i = 0; i < n; i++) G.beats.push({ p: null, r: 0, R: R * (n > 1 ? .8 + .1 * i : 1), t: -BEAT.open - i * BEAT.every, i, n, hit: new Set(), dmg: dmg * (i ? .6 : 1), part: share(w, i), lvl: w.lvl });
  G.emit('clamopen', { n, lvl: w.lvl });
}
// it goes on while he looks at the weapon wheel, when all else stands still (main.js)
export function restStep(G, dt) { const w = G.arms.clam; if (w?.wait > 0 && !(w.wait = max(0, w.wait - dt))) G.emit('clamready', {}); }
export function beatStep(G, dt) {
  restStep(G, dt);
  const L = G.beats; if (!L.length) return; if (G.hero.dead) for (const b of L) if (b.t < 0) b.t = 99;
  for (const b of L) {
    b.t += dt; if (b.t < 0 || b.t > 50) continue;
    if (!b.p) { b.p = G.hero.pos.clone(); G.emit('bigbeat', { b }); }
    if (b.back) { tideStep(G, b, dt, BEAT.high); continue; }
    const q = b.r / b.R, was = b.r; b.r = min(b.R, b.r + (BEAT.go + (BEAT.slow - BEAT.go) * q) * dt);
    for (const f of [...G.foes]) {
      if (f.dead || f.gone || b.hit.has(f)) continue; const d = max(0, hypot(f.pos.x - b.p.x, f.pos.z - b.p.z) - f.k.r); if (d > b.r || abs(f.pos.y - b.p.y) > BEAT.high + (f.k.boss ? f.k.h : 0)) continue; b.hit.add(f);
      const o = { arm: 'clam', splash: 1, push: 9, lift: 5 }, big = f.k.boss, n = big ? f.max * b.part : f.k.heavy ? b.dmg * (G.tough || 1) : f.max * 9; if (!big && !f.k.heavy) o.flat = o.pressed = true;
      const k = f.hit(n, b.p, o); G.credit('clam', k); if (!f.dead && f.k.heavy && !big) f.stag = max(f.stag, BEAT.down); G.emit('ringhit', { f, p: a.set(f.pos.x, f.pos.y + (f.k.h || 1) * .4, f.pos.z).clone(), big });
    }
    // what they have thrown goes out in it
    for (const s of G.shots) if (s.foe && !s.dead && hypot(s.p.x - b.p.x, s.p.z - b.p.z) < b.r) { s.life = 0; s.foe = false; G.emit('puff', { p: s.p.clone() }); }
    for (const l of [...G.lobs]) if (l.p && hypot(l.p.x - b.p.x, l.p.z - b.p.z) < b.r) { G.lobs.splice(G.lobs.indexOf(l), 1); G.emit('puff', { p: l.p.clone() }); }
    let n = 0; for (const q of [...G.crates]) { if (n > 5 || q.dead) continue; const d = hypot(q.p.x - b.p.x, q.p.z - b.p.z); if (d < b.r && d > was - 6 && abs(q.p.y - b.p.y) < 4) { n++; G.breakCrate(q, { hot: true }); } }
    if (b.r >= b.R && !tide(G, b)) b.t = 99;
  }
  G.beats = L.filter(b => b.t < 50);
}
