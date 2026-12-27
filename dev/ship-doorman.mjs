// node dev/ship-doorman.mjs: the ballroom with the real rules and without pictures: every attack comes, only the open door lets anything through, nobody is caught by a wall or the kitchen, a second try begins afresh, and the way on opens. python3 bake/ship.py dry first
import { start, THREE } from './ship-kit.mjs'; // each part runs in a process of its own: fight1, fight2, fight3, change0 to change3, again
const part = process.argv[2]; if (!part) { const { spawn } = await import('child_process'); let n = 0; await Promise.all(['fight1', 'fight2', 'fight3', 'change0', 'change1', 'change2', 'change3', 'again'].map(p => new Promise(ok => { let o = ''; const q = spawn('node', ['dev/ship-doorman.mjs', p]); q.stdout.on('data', d => o += d); q.stderr.on('data', d => o += d); q.on('close', c => { if (c) n++; console.log(o.trimEnd()); ok(); }); }))); console.log(n ? 'NOT YET' : 'THE BALLROOM WORKS'); process.exit(n ? 1 : 0); }
const V3 = THREE.Vector3, bad = [], no = (...m) => { bad.push(m.join(' ')); console.log('  !!', ...m); };
const DONE = ['r:room1', 'r:room2', 'r:room3', 'z:belts', 'z:stairs'], play = (more = [], o = {}) => { const K = start({ done: [...DONE, ...more] }, { at: 'clocks', silent: true, ...o }); K.R = K.G.ballroom; const was = K.bad; K.bad = (...m) => { was(...m); bad.push(m.join(' ')); }; K.put = (x, z, y = 40.05) => K.H.put(x, y, z, K.H.yaw); return K; };
const enter = K => { K.put(60, 45); K.wait(.3); if (!K.G.zones.ball.on) no('the fight does not begin'); };
const inside = K => K.G.ph.movers.find(m => m.on && !m.crate && m.has(new V3(K.H.pos.x, K.H.pos.y + .8, K.H.pos.z), .1));
// ---- whole fights
if (part.startsWith('fight')) {
  const seen = {}, took = { open: 0, shut: 0 }; let hurt = 0, lowest = 99, K, last = null; K = play([], { on: (k, d) => { if (k === 'dooropen') for (const w of d.w) seen[w] = (seen[w] || 0) + 1; if (['matdown', 'logout', 'beltout', 'ballburst', 'parcel', 'logcrash', 'guest', 'ballphase', 'hostbow'].includes(k)) seen[k] = (seen[k] || 0) + 1; if (k === 'hit' && d.f.t === 'doorman') took[K.R.open > .5 ? 'open' : 'shut'] += d.n; } }); enter(K); const { G, H, R } = K, z = G.zones.ball; let t = 0, hp = H.hp;
  while (!z.fin && t < 170) { const f = G.closest(H.pos, 60), d = Math.hypot(R.pos.x - H.pos.x, R.pos.z - H.pos.z) || 1, far = d > 9 ? .8 : d < 5 ? -.8 : 0, c = Math.hypot(60 - H.pos.x, 29 - H.pos.z) || 1, home = c > 14 ? .8 : 0; K.tick({ x: Math.sin(K.T * .7) * .5 + (R.pos.x - H.pos.x) / d * far + (60 - H.pos.x) / c * home, z: Math.cos(K.T * .7) * .5 + (R.pos.z - H.pos.z) / d * far + (29 - H.pos.z) / c * home, held: true, jump: Math.random() < .015 }); if (H.hp < hp) hurt += hp - H.hp; hp = H.hp; lowest = Math.min(lowest, H.pos.y); t += 1 / 60; if (R.pos.y !== 40) no('he has left the floor', R.pos.y); if (!isFinite(H.pos.x)) { no('not a number'); break; } const m = inside(K); last = m ? (last || 0) + 1 / 60 : 0; if (last > .4) { no('Hob is stuck in', m.id, K.at()); last = 0; } }
  if (!z.fin) no('not won in', t.toFixed(0)); console.log(part, t.toFixed(0) + 's', JSON.stringify(seen), 'taken with the door open', took.open.toFixed(0), 'shut', took.shut.toFixed(0), 'hurt', hurt.toFixed(0), 'lowest', lowest.toFixed(1), 'falls', G.stats.falls);
  for (const k of ['snow', 'logs', 'belt', 'guest', 'logout', 'beltout', 'ballburst', 'hostbow']) if (!seen[k]) no('never came:', k); if (took.shut > took.open * .25) no('too much goes through the shut door');
  K.wait(12); if (!G.doors.ballout.open || R.st !== 'post') no('he does not hold the door', R.st); if (!K.go(60, 12.6, { t: 20 })) no('not to the door'); K.ride(60, 8.2, { z: -1 }); if (H.pos.z > -40) no('not at the house', K.at());
}
// ---- the change, with Hob in every corner of it
const spots = []; for (const x of [43.2, 46, 60, 74, 76.8, 77.5]) for (const z of [11.6, 16.6, 20, 29, 38, 41, 46.5]) spots.push([x, z]);
const mine = part.startsWith('change') ? spots.filter((_, i) => i % 4 === +part[6]) : [];
for (const [x, z] of mine) {
  const K = play(), { G, H, R } = K; enter(K); K.put(x, z); K.R.f.pos.set(60, 40, 29); K.R.due = 1; K.R.f.st = 'move'; let t = 0; while (R.ev < 6 && t < 9) { const s = Math.sign(60 - x) || 1; K.tick({ x: t % 1 < .5 ? -s * .7 : 0, z: 0, fire: false }); t += 1 / 60; } if (R.ev < 6) { no('no change', x, z); continue; }
  if (H.pos.y < 39.9 && !H.chute && !H.lost) no('fell at', x, z, K.at()); const m = inside(K); if (m) no('caught in', m.id, 'from', x, z, K.at()); const p = H.pos.clone(); for (let i = 0; i < 90; i++) K.tick({ x: Math.sign(60 - p.x) * .9, z: Math.sign(29 - p.z) * .5, fire: false }); if (H.pos.distanceTo(p) < 1.5) no('cannot leave', x, z, K.at());
}
if (mine.length) console.log(part, mine.length, 'places');
if (part === 'again') { // ---- he loses, and tries again
  const K = play(), { G, H, R } = K; enter(K); R.f.pos.set(60, 40, 29); R.due = 1; R.f.st = 'move'; K.wait(8); if (R.k.kitchen < 1 || !G.zones.ball.inside(84, 28, .5)) no('the kitchen is not there'); G.respawn(); K.wait(.5); if (R.k.kitchen || R.k.west || R.f || G.zones.ball.on || R.phase || G.foes.some(f => !f.gone && f.t === 'doorman')) no('the second try does not begin afresh', JSON.stringify(R.k), R.st); if (R.pos.z !== 17) no('he does not wait again'); enter(K); K.wait(3); if (!R.f || R.f.hp < R.f.max * .8) no('no second fight'); console.log('second try'); }
if (part === 'again') { // ---- won before: open, he stands there
  const K = play(['z:ball', 'd:ballout']), { G, H, R } = K; K.wait(.3); if (R.st !== 'post' || R.k.kitchen !== 1 || G.zones.ball.on) no('after loading it is not as it was'); console.log('as it was', [...G.found].join(' '));
  K.put(72, 59); K.go(78, 59); if (H.pos.x < 77) no('not into the little room', K.at()); }
process.exit(bad.length ? 1 : 0);
