// node dev/city-climb.mjs: a player climbs every way up the houses, landing by landing, with run, jump, second jump and grab. Needs `python3 bake/city.py dry solid` first
import fs from 'fs'; import esbuild from 'esbuild'; import * as THREE from 'three'; const OUT = `/tmp/city${process.pid}.mjs`; await esbuild.build({ stdin: { contents: `export { Game } from './src/sim/game.js'; export { PLACES } from './src/places/index.js'; export * as THREE from 'three';`, resolveDir: '.' }, bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'warning' }); const { Game, PLACES } = await import(OUT); fs.rmSync(OUT);
const B = fs.readFileSync('/tmp/city_solid.f32'), P = new Float32Array(B.buffer.slice(B.byteOffset, B.byteOffset + B.length)), ents = JSON.parse(fs.readFileSync('/tmp/city_ents.json')), W = { J: { ents, col: { p: 0, l: 1 } }, less: PLACES.city.less, arr: (T, w) => w ? new Uint8Array(P.length / 9) : P };
const dt = 1 / 60, mz = new THREE.Vector3(); let bad = 0; const G = new Game(W, () => { }, { lvl: 7, done: ['met:dot'], arms: {}, cur: null }, PLACES.city), H = G.hero; G.enter('street'); const st = I => G.step(dt, { x: 0, z: 0, face: H.yaw, ...I }, { f: null, p: mz }, mz); for (let i = 0; i < 30; i++) st();
for (const [n, e] of G.city.ways.entries()) {
  const L = e.w; let up = 0, note = ''; H.put(...L[0], 0); for (let i = 0; i < 20; i++) st();
  for (let k = 1; k < L.length; k++) {
    const [x, y, z] = L[k]; let ok = false; for (let tryy = 0; tryy < 3 && !ok; tryy++) { let j = 0; for (let i = 0; i < 300; i++) { const a = x - H.pos.x, b = z - H.pos.z, d = Math.hypot(a, b), on = H.st === 'ground' && !H.cling; if (on && Math.abs(H.pos.y - y) < (e.walk ? .5 : .35) && d < (e.walk ? .45 : 1.6)) { ok = true; break; } const out = L[k][1] - H.pos.y > .5 && d < 1.2 && !H.cling ? .4 : 1, jump = e.walk ? false : on ? i % 20 === 5 : H.cling ? true : H.vel.y < 1 && H.jumps < 2 && j++ % 10 === 0; st({ x: d > .15 ? a / d * out : 0, z: d > .15 ? b / d * out : 0, face: Math.atan2(a, b), jump, held: true }); } if (!ok && tryy < 2) { H.put(...L[k - 1], 0); for (let i = 0; i < 20; i++) st(); } }
    if (!ok) { note = `stuck at ${k} of ${L.length - 1}, wants ${L[k].join(' ')}, is ${H.pos.toArray().map(v => v.toFixed(1)).join(' ')} ${H.st}`; break; } up = k;
  }
  if (up < L.length - 1) bad++; console.log(up === L.length - 1 ? 'ok  ' : 'BAD ', e.walk ? 'stairs' : 'way', n, 'at', e.p.map(v => Math.round(v)).join(' '), up, note);
}
console.log(bad ? 'FAILED ' + bad : 'ALL GOOD'); process.exit(bad ? 1 : 0);
