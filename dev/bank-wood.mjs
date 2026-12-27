// node dev/bank-wood.mjs [x from] [to]: the gate of the camp is shut. Runs and jumps at the wall of trunks along the north bank from everywhere, and round both its ends. Nobody may get to the ropes behind it
import fs from 'fs'; import esbuild from 'esbuild'; fs.mkdirSync('/tmp/view', { recursive: true }); const OUT = `/tmp/view/bank${process.pid}.mjs`; await esbuild.build({ entryPoints: ['dev/sim.js'], bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'warning' }); const { Game, PLACES } = await import(OUT), THREE = await import('three'), dt = 1 / 60;
const P = PLACES.wood, B = fs.readFileSync('public/wood.bin'), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), J = JSON.parse(Buffer.from(buf, 4, n)); let hook = false; const G = new Game({ J, more: P.more, less: P.less, arr: (T, [a, l]) => new T(buf, 4 + n + a, l) }, e => { if (e === 'h:hook') hook = true; }, {}, P), H = G.hero; G.quiet = true;
const none = { f: null, p: new THREE.Vector3() }, mz = new THREE.Vector3(); let bad = 0, tries = 0;
const [x0, x1] = [+process.argv[2] || 140, +process.argv[3] || 246]; for (let x = x0; x <= x1; x += 3) for (const [z, y] of [[-14, 12], [-14, 6.5]]) for (const w of [PI(180), PI(160), PI(200), PI(120), PI(240)]) for (const wait of [.15, .5]) {
  const h = G.ph.floor(x, y, z, 9, true); if (!h) continue; G.settle(); H.lock = H.dead = G.down = G.wet = false; H.hp = 50; hook = false; H.put(x, h.p.y + .05, z, w); tries++; let low = false;
  for (let t = 0; t < 4 && !H.lost; t += dt) { G.foes.length = 0; G.fight = null; const j = t < .3 ? Math.abs(t - wait) < dt / 2 : Math.abs((t - wait) % .45) < dt / 2; G.step(dt, { x: Math.sin(w), z: Math.cos(w), face: w, jump: j, held: true }, none, mz); if (hook || H.st === 'ground' && H.pos.z < -20.4 && H.pos.x < 215) { low = true; break; } }
  if (low) { bad++; if (bad < 12) console.log('  over it from', x, z, 'to', H.pos.toArray().map(v => v.toFixed(1)).join(' '), hook ? 'on a rope' : ''); }
}
function PI(d) { return d * Math.PI / 180; }
console.log(bad ? 'BAD' : 'ok ', tries, 'tries,', bad, 'past the wall'); process.exit(bad ? 1 : 0);
