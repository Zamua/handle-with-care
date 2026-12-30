// node dev/bossbars.mjs: every boss of every level has a life bar with his own name, and is introduced with his name before the fight. In a few seconds, without a page. Whoever is big enough to need a bar (2000 health or more) but is no boss to the rules needs a title in his kind.
// INTRO: why somebody has no introduction with a sign
import fs from 'fs'; import esbuild from 'esbuild'; const OUT = `/tmp/bossbars${process.pid}.mjs`;
await esbuild.build({ stdin: { contents: "export { PLACES } from './src/places/index.js'; export { KIND } from './src/sim/foes.js'; export { barOf } from './src/bossbar.js';", resolveDir: '.' }, bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'error', loader: { '.png': 'dataurl' }, alias: { hearthsync: './vendor/hearthsync/src/index.ts' } });
const { PLACES, KIND, barOf } = await import(OUT); fs.unlinkSync(OUT);
const INTRO = { salvager: 'its own scene shows it, rust_sv.js', control: 'its own scene shows it, control_show.js', squeeze: 'its own scene shows it, heap_sq.js', engine: 'decided so: no name banner in its opening scene' };
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(d + '/' + f.name) : f.name.endsWith('.js') ? [d + '/' + f.name] : []);
const signs = files('src/places').flatMap(f => { const s = fs.readFileSync(f, 'utf8'); return s.includes('introduce(K') ? [...s.matchAll(/name: (?:'((?:[^'\\]|\\.)+)'|"([^"]+)")[^\n]{0,60}col: '#/g)].map(m => (m[1] || m[2]).replace(/\\/g, '')) : []; });
let bad = 0; const say = (ok, id, what) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'BAD  ') + id.padEnd(8) + what); }, short = s => s.replace(/^The (Two )?/, '');
for (const [id, P] of Object.entries(PLACES)) {
  const L = Object.entries(P.cast || {}).map(([t, c]) => [t, c.kind]).filter(([, k]) => k && (k.boss || k.hp >= 2000)); if (!L.some(([, k]) => k.boss) && (P.boss || id === 'quay')) L.push(['foreman', KIND.foreman]);
  if (process.env.V) for (const [t, c] of Object.entries(P.cast || {})) if (c.kind?.hp >= 300) console.log('     ', id, t, c.kind.hp, c.kind.heavy || 0); if (!L.length) say(false, id, 'no boss at all');
  for (const [t, k] of L) { const f = { t, k, st: 'move' }, b = barOf({ foes: [f] }, P.bossName), own = k.title || P.bossName || (id === 'quay' ? 'The Foreman' : ''); say(b?.f === f, id, `${t}: life bar`); say(!!own && b?.name === own, id, `${t}: his own name in it, "${b?.name || ''}"`); say(!barOf({ foes: [{ ...f, st: 'enter' }] }, P.bossName), id, `${t}: no bar before the fight`); say(signs.some(n => short(n) === short(own)) || INTRO[t], id, `${t}: introduced with his name${INTRO[t] ? ' (' + INTRO[t] + ')' : ''}`); }
}
console.log(bad ? `NOT YET: ${bad}` : 'EVERY BOSS HAS HIS BAR AND HIS ENTRANCE'); process.exit(bad ? 1 : 0);
