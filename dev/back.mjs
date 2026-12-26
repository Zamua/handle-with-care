// node dev/back.mjs: falls into the sea always end on firm ground, also with a safe spot that is gone and under a container at the edge
import fs from 'fs'; import esbuild from 'esbuild'; fs.mkdirSync('/tmp/view', { recursive: true }); const OUT = '/tmp/view/back' + process.pid + '.mjs'; await esbuild.build({ entryPoints: ['src/sim/game.js'], bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'error' }); const { Game } = await import(OUT);
let bad = 0;
for (const place of ['quay', 'wood']) {
  const B = fs.readFileSync(`public/${place}.bin`), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), J = JSON.parse(Buffer.from(buf, 4, n)), P = (await import(`../src/places/${place}.js`)).default;
  const G = new Game({ J, more: P.more, less: P.less, arr: (T, [a, l]) => new T(buf, 4 + n + a, l) }, () => {}), H = G.hero, run = s => { for (let t = 0; t < s; t += 1 / 60) G.step(1 / 60, { x: 0, z: 0 }); };
  const say = (what, ok) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', place, what, H.st, H.pos.toArray().map(v => v.toFixed(1)).join(' ')); }, home = G.checks[1].p.clone();
  const fall = (what, x, y, z) => { H.put(home.x, home.y + .1, home.z); run(1); H.safe.set(x, y, z); H.pos.set(300, 2, 300); run(5); say(what, H.st === 'ground' && H.pos.y > G.floorY); };
  fall('plain fall', home.x, home.y, home.z); fall('safe spot in the air', 300, 30, 300); fall('safe spot under water', 300, -5, 300);
  H.put(home.x, home.y + .1, home.z); run(1); let worst = 0; for (const c of G.checks) for (let k = 0; k < 8; k++) { H.hp = 50; H.put(c.p.x, c.p.y + .1, c.p.z); run(.6); G.beside({ p: c.p, yaw: k * Math.PI / 4 }); run(1.2); if (H.st !== 'ground' && H.pos.y < c.p.y - 3) { G.foes.length = 0; G.fight = null; run(4); if (H.st !== 'ground') worst++; } }
  say('pushed out from under containers', !worst);
  // onto a lift he winds himself and off it into the water: back to the landing beside it, not to the last checkpoint
  if (place === 'wood') for (const [id, x, z] of [['u1', -5.4, 3.1], ['u3', 146.6, -119.1]]) { const o = G.valves.find(o => o.id === id), y = o.p.y; H.hp = 50; G.foes.length = 0; G.fight = null; H.lock = false; H.put(x, y + .4, z); run(1); for (let t = 0; t < 3 && Math.hypot(o.p.x - H.pos.x, o.p.z - H.pos.z) > 1.6; t += 1 / 60) { const d = Math.hypot(o.p.x - H.pos.x, o.p.z - H.pos.z); G.step(1 / 60, { x: (o.p.x - H.pos.x) / d * .6, z: (o.p.z - H.pos.z) / d * .6 }); } H.hp = 50; H.pos.set(300, 2, 300); run(5); say('fell off ' + id, H.st === 'ground' && Math.hypot(o.p.x - H.pos.x, o.p.z - H.pos.z) < 9 && Math.abs(H.pos.y - y) < 2); }
}
process.exit(bad ? 1 : 0);
