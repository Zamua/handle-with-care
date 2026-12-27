// node dev/stay.mjs [places] [jumps]: dev/check/resets.mjs by itself: ground that sends him back, ground without a way out
import fs from 'fs'; import esbuild from 'esbuild'; import check from './check/resets.mjs'; fs.mkdirSync('/tmp/view', { recursive: true }); const OUT = `/tmp/view/ground${process.pid}.mjs`; await esbuild.build({ entryPoints: ['dev/sim.js'], bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'warning' }); const { Game, PLACES } = await import(OUT); let bad = 0;
for (const id of (process.argv[2] || Object.keys(PLACES).join()).split(',')) {
  const t = Date.now(), P = PLACES[id], B = fs.readFileSync(`public/${id}.bin`), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), J = JSON.parse(Buffer.from(buf, 4, n)), game = new Game({ J, more: P.more, less: P.less, arr: (T, [a, l]) => new T(buf, 4 + n + a, l) }, () => {}, {}, P);
  const found = await check({ id, J, buf, game, jumps: +(process.argv[3] || 400), log: s => console.log(`    ${id}: ${s}`) }); bad += found.length; console.log(found.length ? 'BAD' : 'ok ', `${id}: ${found.length} findings, ${((Date.now() - t) / 1000).toFixed(0)} s`); for (const f of found.slice(0, +(process.argv[4] || 30))) console.log('    ', f.at.map(v => v.toFixed(1)).join(' '), f.what);
}
process.exit(bad ? 1 : 0);
