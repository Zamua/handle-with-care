// A clumsy hand on the swing points: node dev/hooks.mjs [tries]. Lets go at a random moment, holds roughly forward, asks for the next point late or early, more than once
import fs from 'fs'; import { createServer } from 'http'; const N = +process.argv[2] || 40;
import * as THREE from 'three'; import { Game } from '../src/sim/game.js'; import { readWorld } from '../src/gfx/world.js'; import { PLACES } from '../src/places/index.js';
const load = id => { const b = fs.readFileSync(`public/${id}.bin`), W = readWorld(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); W.more = PLACES[id].more; W.less = PLACES[id].less; return W; };
let s = 1; const rnd = (a, b) => { s = s * 16807 % 2147483647; return a + (s / 2147483647) * (b - a); };
const run = (id, name, start, goal, pts) => { const W = load(id), G = new Game(W, () => { }, { done: ['b:gap'] }, PLACES[id]), H = G.hero; let ok = 0, back = 0, wet = 0, took = 0;
  for (let n = 0; n < N; n++) { for (const f of G.foes) f.gone = true; H.hp = H.hpMax; H.put(...start); G.time = 0; const I = (o = {}) => ({ x: 0, z: 0, look: [0, 0], ...o }); for (let i = 0; i < 30; i++) G.step(1 / 60, I()); let t = 0, ask = rnd(.1, .7), go = rnd(.8, 2.6), dir = rnd(-.45, .45), last = null, seen = new Set, done = false, fell = G.stats.falls;
    while (t < 14) { const a = Math.atan2(goal[0] - H.pos.x, goal[2] - H.pos.z) + dir, hk = H.hook; const o = I({ x: Math.sin(a), z: Math.cos(a), held: true }); if (hk) { if (hk.h !== last) { if (seen.has(hk.h)) back++; seen.add(hk.h); last = hk.h; go = rnd(.8, 2.6); dir = rnd(-.45, .45); } go -= 1 / 60; if (go < 0) { o.jump = true; ask = rnd(.05, .7); last = null; } } else { ask -= 1 / 60; if (ask < 0) { o.act = true; ask = rnd(.2, .5); } }
      G.step(1 / 60, o); t += 1 / 60; if (G.stats.falls > fell) { wet++; break; } if (H.st === 'ground' && Math.hypot(H.pos.x - goal[0], H.pos.z - goal[2]) < goal[3]) { ok++; took += t; done = true; break; } } }
  console.log(name.padEnd(28), 'across', (ok / N * 100).toFixed(0) + ' %', 'fell', (wet / N * 100).toFixed(0) + ' %', 'taken back to an earlier point', back, 'seconds', (took / max1(ok)).toFixed(1)); }; const max1 = x => Math.max(1, x);
run('quay', 'harbor gap', [63, 3.1, -37.2, 0], [63, 3, -20, 5]);
run('wood', 'wood, all three', [168, 5.1, -25.5, 3.14], [164, 5, -82, 6]);
run('wood', 'wood, second to third', [168, 5.1, -46.8, 3.14], [164, 5, -82, 6]);
