// node dev/first-shot.mjs: the first shot, however he is turned: it goes where the camera looks, soon, and also when the press was only one step long. Without a page
import fs from 'fs'; import esbuild from 'esbuild'; await esbuild.build({ entryPoints: ['dev/sim.js'], bundle: true, format: 'esm', platform: 'node', outfile: '/tmp/view/fs.mjs', logLevel: 'warning' }); const { Game, PLACES } = await import('/tmp/view/fs.mjs'), dt = 1 / 60;
const B = fs.readFileSync('public/hall.bin'), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), P = PLACES.hall, W = { J: JSON.parse(Buffer.from(buf, 4, n)), arr: (T, [a, l]) => new T(buf, 4 + n + a, l), more: P.more, less: P.less }; let bad = 0;
const { sin, cos, PI, acos, min } = Math;
for (const [name, x, z] of [['running on', 0, 1], ['sideways', 1, 0], ['the other way', -1, 0], ['towards the camera', 0, -1], ['aslant towards it', .7, -.7]]) for (const press of [1, 40]) for (const air of [false, true]) {
  const G = new Game(W, () => { }, { arms: { tacker: { lvl: 1, ammo: 200 } }, cur: 'tacker', said: ['locks'] }, P), H = G.hero; G.quiet = true; H.put(532, 4.1, -8, 0); G.foes.length = 0; let first = 0, off = 0, worst = 0, held = 0;
  const step = o => { const m = H.pos.clone(); m.y += .9; m.x += sin(H.yaw) * .4; m.z += cos(H.yaw) * .4; const p = H.pos.clone(); p.y += .9; p.z += 40; const n0 = G.stats.shots; G.step(dt, { x, z, face: 0, held: air, ...o }, { f: null, p }, m); if (G.stats.shots > n0) { const v = G.shots.at(-1).v.clone().normalize(), d = p.sub(m).normalize(); worst = Math.max(worst, acos(min(1, v.dot(d))) * 180 / PI); return true; } };
  for (let i = 0; i < 50; i++) step({ jump: air && i === 45 }); for (let i = 1; i < 60; i++) { if (step({ fire: i <= press }) && !first) first = i; } const ok = first && first <= 5 && worst < 3 && (press > 1 || G.stats.shots === 1); if (!ok) bad++;
  console.log(ok ? 'ok ' : 'BAD', name, press > 1 ? 'held' : 'tapped', air ? 'in the air' : '', `first after ${((first - 1) * dt * 1000).toFixed(0)} ms, ${worst.toFixed(1)} degrees off, ${G.stats.shots} shots`);
}
console.log(bad ? 'NOT YET' : 'ALL GOOD'); process.exit(bad);
