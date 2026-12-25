// node dev/box.mjs: enemies under and inside a container let down into a fight, and the edge of the first boss fight
import fs from 'fs'; import esbuild from 'esbuild'; 
await esbuild.build({ entryPoints: ['src/sim/game.js'], bundle: true, format: 'esm', platform: 'node', outfile: '/tmp/view/bx.mjs', logLevel: 'warning' }); const { Game } = await import('/tmp/view/bx.mjs'); const THREE = await import('three');
const pl = (await import('../src/places/quay.js')).default;
const B = fs.readFileSync('public/quay.bin'), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), J = JSON.parse(Buffer.from(buf, 4, n)), W = { J, arr: (T, [a, l]) => new T(buf, 4 + n + a, l), more: pl.more, less: pl.less };
const mz = new THREE.Vector3(), dt = 1/60;
const boxes = pl.more.filter(e => e.k === 'box');
for (const e of boxes) for (const how of ['under', 'inside']) for (let r = 0; r < 4; r++) {
  let back = 0, sq = 0; const G = new Game(W, (k, d) => { if (k === 'back2') back++; if (k === 'dead' && d.o.flat) sq++; }, {}, pl), H = G.hero; H.hpMax = H.hp = 9999; const z = G.zones[e.zone]; H.put(z.p.x, z.p.y + .2, z.p.z, 0); for (const f of G.foes) if (f.zone === z) f.gone = 1; G.foes = []; G.fight = z; z.on = true; G.wave(z, e.wave); for (const f of G.foes) f.pos.y = -90, f.dead = true; G.foes = [];
  const a = r * 1.57, foe = () => { const f = G.spawnAt('mover', e.p[0], e.p[1] + .1, e.p[2], z); f.pos.y = e.p[1] + .1; return f; }; let f = how === 'under' ? foe() : null; if (f) f.wait = 99;
  let t = 0; while (t < 14) { if (how === 'under' && !f.dead && G.drops[0]?.st === 'down') f.pos.set(e.p[0], e.p[1] + .1, e.p[2]); if (how === 'inside' && !f && G.drops[0]?.st === 'open') { for (const o of G.foes) o.dead = true; f = foe(); } H.hp = 9999; const p = mz.set(H.pos.x, H.pos.y + .9, H.pos.z); G.step(dt, { x: 0, z: 0, face: 0 }, { f: null, p: new THREE.Vector3() }, p); t += dt; }
  console.log(e.zone, how, 'squashed', sq, 'back', back, f.dead ? 'dead' : f.pos.toArray().map(v => v.toFixed(1)).join(' '), 'inside now', G.drops[0]?.m?.has(f.mid));
}
// boss edge
{ const G = new Game(W, () => {}, {}, pl), H = G.hero; H.hpMax = H.hp = 9999; const z = G.zones.light; for (let i = 0; i < 24; i++) { H.put(77.4, 6.3, 42.6, 0); G.fight = z; z.boss = 'x'; const a = i / 24 * 6.283; let m = 0; for (let t = 0; t < 5; t += dt) { G.step(dt, { x: Math.cos(a), z: Math.sin(a), held: true, jump: Math.random() < .05, face: 0 }, { f: null, p: new THREE.Vector3() }, mz.copy(H.pos)); m = Math.max(m, Math.hypot(H.pos.x - 78, H.pos.z - 52)); } process.stdout.write(m.toFixed(1) + '/' + H.pos.y.toFixed(1) + ' '); } console.log(); }
