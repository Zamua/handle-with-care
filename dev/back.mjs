// node dev/back.mjs: falls into the sea always end on firm ground, also with a safe spot that is gone and under a container at the edge
import fs from 'fs'; import esbuild from 'esbuild'; fs.mkdirSync('/tmp/view', { recursive: true }); const OUT = '/tmp/view/back' + process.pid + '.mjs'; await esbuild.build({ entryPoints: ['src/sim/game.js'], bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'error' }); const { Game } = await import(OUT);
let bad = 0;
for (const place of ['quay', 'wood']) {
  const B = fs.readFileSync(`public/${place}.bin`), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), J = JSON.parse(Buffer.from(buf, 4, n)), P = (await import(`../src/places/${place}.js`)).default;
  const G = new Game({ J, more: P.more, less: P.less, arr: (T, [a, l]) => new T(buf, 4 + n + a, l) }, () => {}), H = G.hero, run = s => { for (let t = 0; t < s; t += 1 / 60) G.step(1 / 60, { x: 0, z: 0 }); };
  const say = (what, ok) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', place, what, H.st, H.pos.toArray().map(v => v.toFixed(1)).join(' ')); }, home = G.checks[1].p.clone();
  const fall = (what, x, y, z) => { H.put(home.x, home.y + .1, home.z); run(1); H.safe.set(x, y, z); H.pos.set(300, 2, 300); run(5); say(what, H.st === 'ground' && H.pos.y > G.floorY); };
  fall('plain fall', home.x, home.y, home.z); fall('safe spot in the air', 300, 30, 300); fall('safe spot under water', 300, -5, 300);
  H.put(home.x, home.y + .1, home.z); run(1); let worst = 0; for (const c of G.checks) for (let k = 0; k < 8; k++) { H.put(c.p.x, c.p.y + .1, c.p.z); run(.6); G.beside({ p: c.p, yaw: k * Math.PI / 4 }); run(1.2); if (H.st !== 'ground' && H.pos.y < c.p.y - 3) worst++; }
  say('pushed out from under containers', !worst);
}
process.exit(bad ? 1 : 0);
