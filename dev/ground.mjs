// node dev/ground.mjs <places>: is there a floor to be seen that has no body? No page needed
import { load } from './check/load.mjs'; import check from './check/ground.mjs';
let bad = 0; for (const id of process.argv.slice(2)) { const C = load(id), L = await check({ id, J: C.J, P: C.P, buf: Buffer.from(C.buf), game: C.game }); bad += L.length; console.log(L.length ? 'BAD' : 'ok ', id); for (const q of L) console.log('    ', q.at.map(v => v.toFixed(1)).join(' '), q.what); }
console.log(bad ? bad + ' WRONG' : 'ALL GOOD'); process.exit(bad ? 1 : 0);
