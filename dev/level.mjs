// node dev/level.mjs <places|all> [-v]: everything a level has to pass before it is handed over, without a page, one process for each check. The checks are the files dev/check/{CHECKS}.mjs: default async ({ id, J, P, buf, arr, fresh, seen, game }) => [{ at: [x, y, z], what }]
// dev/check/known.json: { place: { check: [[x, y, z, 'why it may stay'], ...] } }. "bake: ..." waits for the next bake and is counted by itself. A fault within a metre and a half of such a spot is let through
import fs from 'fs'; import { spawn } from 'child_process'; import { cpus } from 'os';
const CHECKS = ['clip', 'rails', 'bare', 'people', 'ground', 'holes', 'under', 'twice', 'resets', 'hollow', 'husk', 'stairs', 'fit'].filter(c => fs.existsSync(`dev/check/${c}.mjs`)), args = process.argv.slice(2);
if (args[0] === '--one') {
  const [, c, id, out] = args, { load } = await import('./check/load.mjs'), C = load(id); C.jumps = 100; let L; try { L = await (await import(`./check/${c}.mjs`)).default(C); } catch (e) { L = [{ at: [0, 0, 0], what: 'the check broke: ' + e.stack.split('\n').slice(0, 3).join(' ') }]; }
  fs.writeFileSync(out, JSON.stringify(L.map(({ at, what, kind }) => ({ at, what, kind })))); process.exit(0);
}
const all = fs.readFileSync('src/places/index.js', 'utf8').match(/entries\(\{ ([^}]+) \}/)[1].split(', '), full = args.includes('-v'), only = args.find(a => a.startsWith('only='))?.slice(5).split(','), ids = args.includes('all') ? all : args.filter(a => all.includes(a)), known = JSON.parse(fs.readFileSync('dev/check/known.json'));
if (!ids.length) { console.log('which place? ' + all.join(' ')); process.exit(1); }
const odd = only ? 0 : (await import('./events.mjs')).check(); // events of one name, over all of src
const jobs = ids.flatMap(id => CHECKS.filter(c => !only || only.includes(c)).map(c => ({ id, c, out: `/tmp/level-${process.pid}-${id}-${c}.json` }))), queue = [...jobs];
await Promise.all(Array.from({ length: Math.max(1, Math.min(4, cpus().length)) }, async () => { for (let j; j = queue.shift();) await new Promise(ok => { let err = ''; const p = spawn(process.execPath, ['dev/level.mjs', '--one', j.c, j.id, j.out], { stdio: ['ignore', 'ignore', 'pipe'] }), late = setTimeout(() => p.kill(), 480e3); p.stderr.on('data', d => err += d); p.on('close', () => { clearTimeout(late); try { j.L = JSON.parse(fs.readFileSync(j.out)); fs.rmSync(j.out); } catch { j.L = [{ at: [0, 0, 0], what: 'the check did not finish. ' + err.slice(0, 200) }]; } ok(); }); }); }));
let bad = odd; for (const id of ids) {
  const mine = jobs.filter(j => j.id === id), rows = []; let ok = 0, wait = 0; for (const j of mine) for (const f of j.L) { const k = (known[id]?.[j.c] || []).find(k => Math.hypot(k[0] - f.at[0], k[1] - f.at[1], k[2] - f.at[2]) < 1.5); if (k) { if (k[3].startsWith('bake')) wait++; else ok++; if (!full) continue; } else bad++; rows.push(`  ${j.c.padEnd(7)}${f.at.map(v => (+v).toFixed(1)).join(' ').padEnd(22)}${f.what}${k ? '   (' + k[3] + ')' : ''}`); }
  const n = rows.length; console.log(`${mine.some(j => j.L.some(f => !(known[id]?.[j.c] || []).some(k => Math.hypot(k[0] - f.at[0], k[1] - f.at[1], k[2] - f.at[2]) < 1.5))) ? 'BAD' : 'ok '} ${id}: ${mine.map(j => j.c + ' ' + j.L.length).join(', ')}; ${ok} known, ${wait} wait for a bake`); for (const r of full ? rows : rows.slice(0, 40)) console.log(r); if (!full && n > 40) console.log(`  and ${n - 40} more, -v shows all`);
}
console.log(bad ? `NOT YET: ${bad} faults` : 'ALL GOOD'); process.exit(bad ? 1 : 0);
