// node dev/machines.mjs [places]: the film of a bought gun at every machine of Nan's, without a page: a free place to stand, one shot with both of them, nothing in front of the camera, and the game's own camera not in the machine afterwards. The file of the place is let go first, as in the game
import fs from 'fs'; import esbuild from 'esbuild'; const O = '/tmp/machines' + process.pid + '.mjs'; let bad = 0;
await esbuild.build({ stdin: { contents: `export { Game, PLACES } from './dev/sim.js'; export { award } from './src/award.js'; export { readWorld } from './src/gfx/world.js';`, resolveDir: '.' }, bundle: true, format: 'esm', platform: 'node', outfile: O, logLevel: 'error', loader: { '.json': 'json' } });
globalThis.window = globalThis; globalThis.location = { search: '' }; globalThis.document = { createElement: () => ({ getContext: () => ({}), style: {} }) };
const { Game, PLACES, award, readWorld } = await import(O), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), { sin, cos, atan2, hypot, PI } = Math;
for (const id of process.argv[2]?.split(' ') || Object.keys(PLACES)) {
  const P = PLACES[id], B = fs.readFileSync(`public/${id}.bin`), W = readWorld(B.buffer.slice(B.byteOffset, B.byteOffset + B.length)); W.more = P.more; W.less = P.less; W.slim(id); const G = new Game(W, () => { }, { done: ['again'] }, P); G.foes.length = 0;
  G.vendors.forEach((V, i) => {
    const E = [], H = G.hero, V3 = H.pos.constructor; H.pos.set(V.p.x + sin(V.yaw) * 1.9, V.p.y + .05, V.p.z + cos(V.yaw) * 1.9);
    const K = { v: (...a) => new V3(...a), sm: () => 0, rnd: () => 0, wrap, fx: {}, snd() { }, G, hob: {}, banner: { side: 1, ready() { } }, act: {}, R: { cam: { aspect: 1.78, position: new V3() } }, Prop: class { mesh = { position: new V3() }; } }; let A; try { A = award(K, { arm: 'horn', vend: { o: V } }); } catch (e) { bad++; return console.log('BAD', id, i, e.stack.split('\n').slice(0, 3).join(' ')); }
    const p = H.pos, d = hypot(p.x - V.p.x, p.z - V.p.z), way = wrap(atan2(V.p.x - p.x, V.p.z - p.z)), chest = new V3(p.x, p.y + 1, p.z); if (d < 1.9 || d > 3.4) E.push('stands ' + d.toFixed(1) + ' from it'); if (A.shots.length !== 4) E.push('shots ' + A.shots.length); if (A.shots[1].cam.mm !== 20) E.push('no shot with both');
    let dir = 0; for (const c of A.shots.slice(1).flatMap(q => [q.cam.at, q.cam.to?.at])) if (c) { dir = atan2(c.x - p.x, c.z - p.z); if (hypot(c.x - V.p.x, c.z - V.p.z) < 1.6) E.push('camera in the machine'); if (!G.ph.clear(c.clone(), chest.clone(), 0)) E.push('something before the camera'); if (W.things_.some(q => hypot(q.x - c.x, q.z - c.z) < q.r && c.y > q.y0 && c.y < q.y1)) E.push('camera in a thing'); }
    if (hypot(p.x - sin(dir) * 5 - V.p.x, p.z - cos(dir) * 5 - V.p.z) < 2) E.push('the game\'s camera in the machine'); if (E.length) bad++; console.log(E.length ? 'BAD' : 'ok ', id, i, `stands ${d.toFixed(1)}, camera ${Math.round(wrap(dir - way) * 180 / PI)} degrees off`, [...new Set(E)].join('; '));
  });
}
fs.rmSync(O); console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
