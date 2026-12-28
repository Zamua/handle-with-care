// node dev/economy.mjs: what every place holds, without playing it: robots and their hit points (that is what a weapon learns from), washers as they are paid out, solder, and what the weapon it opens costs. From the same rules as the game. Bosses come on top: 5000 to 5600 times tough, washers and solder in the last column (dev/bounty.mjs)
import fs from 'fs'; import esbuild from 'esbuild'; fs.mkdirSync('/tmp/view', { recursive: true }); const O = '/tmp/view/eco' + process.pid + '.mjs';
await esbuild.build({ stdin: { contents: "export * from './dev/sim.js'; export { HAUL } from './src/places/dawn/haul.js'", resolveDir: '.' }, bundle: true, format: 'esm', platform: 'node', outfile: O, logLevel: 'error' }); const { Game, PLACES, HAUL } = await import(O), { ARMS } = await import('../src/sim/arms.js');
for (const [id, P] of Object.entries(PLACES)) {
  const B = fs.readFileSync(`public/${id}.bin`), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), W = { J: JSON.parse(Buffer.from(buf, 4, n)), arr: (T, [a, l]) => new T(buf, 4 + n + a, l), more: P.more, less: P.less };
  const G = new Game(W, () => { }, {}, P), F = {}; let hp = 0, wash = 0, sol = 0;
  const kind = {}; const probe = t => kind[t] ??= G.spawnAt(t, 0, 0, 0, null, 0).k;
  for (const z of Object.values(G.zones)) for (const w of z.waves || []) for (const e of w || []) { const k = probe(e.t); F[e.t] = (F[e.t] || 0) + 1; const h = Math.round(k.hp * G.tough); hp += h; wash += k.wash; sol += k.solder || 0; }
  const c = {}; for (const q of G.crates) c[q.t] = (c[q.t] || 0) + 1; const box = (c.w || 0) * 21 + (c.m || 0) * 60, lost = G.lost.length;
  const work = id === 'dawn' ? Object.values(HAUL) : [], add = k => work.reduce((s, h) => s + (h[k] || 0), 0);
  console.log(id.padEnd(6), 'tough', G.tough, 'hp', hp, '| washers robots', Math.round(wash * G.rate), 'puzzles', Math.round(add('wash') * G.rate), 'crates', Math.round(box * G.rate), P.sells ? `opens ${P.sells} at ${ARMS[P.sells].price}` : 'opens nothing', '| solder robots', sol, 'puzzles', add('solder'), 'lost', lost, '| boss', (G.bounty({ clone: () => ({}) }, 'x'), G.owed('money') + ' + ' + G.owed('solder')), '|', JSON.stringify(F), JSON.stringify(c)); }
process.exit(0);
