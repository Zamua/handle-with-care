// node dev/steps.mjs: made-up phones play "Best" (src/pace.js): ms = page + points * share, shown at 60 a second. How smooth it is and how many points are left. No page needed
import { Pace } from '../src/pace.js';
const kept = o => ({ o, getItem: k => o[k] ?? null, setItem: (k, v) => { o[k] = String(v); } }), P = { least: .5e6, low: .75e6, mid: 1.05e6, high: 1.9e6 };
function play(name, ms, sec = 120, store = {}, phone = true) {
  const p = new Pace(phone, P, kept(store)); p.chosen('high'); let t = 0, n = 0, late = 0, first = 0, changes = 0, pts = 0, clock = 0;
  while (t < sec) { const cost = ms(t, p.scale); clock += 0; const dt = Math.max(1, Math.ceil(cost / 16.67 - .02)) / 60; t += dt; n++; pts += p.scale * p.scale * dt; if (dt > .02) { late++; if (t < 10) first++; } if (p.step(dt, false)) changes++; }
  console.log(name.padEnd(46), `${(n / t).toFixed(1)} a second, late ${(late / n * 100).toFixed(1)} % (first 10 s: ${first}), points ${(pts / t * 100).toFixed(0)} %, scale at the end ${p.scale.toFixed(2)}, changes ${changes}`); return store;
}
play('fast phone, 12 ms', (t, k) => 4 + 8 * k * k); const S = play('22 ms at all points', (t, k) => 5 + 17 * k * k); play('  the same, next evening', (t, k) => 5 + 17 * k * k, 120, S);
play('28 ms at all points', (t, k) => 5 + 23 * k * k); play('40 ms, too much for any', (t, k) => 5 + 35 * k * k); play('14 ms, and a fight of 24 ms at 30 to 60 s', (t, k) => 5 + (t > 30 && t < 60 ? 19 : 9) * k * k);
play('every third picture dearer: 14 and 22', (t, k) => { const w = Math.floor(t * 60) % 3 ? 0 : 8; return 5 + (9 + w) * k * k; }); play('gets warm: 14 to 26 in two minutes', (t, k) => 5 + (9 + t / 10) * k * k); play('saving power, always 30', () => 30);
