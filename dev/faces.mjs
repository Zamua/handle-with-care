// node dev/faces.mjs [list|json]: everybody who speaks in the talk box has a face of their own. Without a page, a second. Goes through every line of play of every place, with the table of speakers as main.js builds it, whichever place was open before. list: prints who has which
import fs from 'fs'; import esbuild from 'esbuild'; const OUT = `node_modules/.faces${process.pid}.mjs`;
const any = () => { const f = function () { }; return new Proxy(f, { get: (o, k) => k === Symbol.toPrimitive ? () => 1 : k === Symbol.iterator ? function* () { } : k === 'then' ? undefined : k in o && !['length', 'name', 'prototype'].includes(k) ? o[k] : k === 'prototype' ? o.prototype : (o[k] = any()), apply: () => any(), construct: () => any(), set: (o, k, x) => { o[k] = x; return true; } }); }; globalThis.document = any(); globalThis.window = globalThis;
await esbuild.build({ stdin: { contents: `export { TALK, WHO } from './src/story.js'; export { PLACES } from './src/places/index.js';`, resolveDir: '.' }, bundle: true, format: 'esm', platform: 'node', external: ['three'], outfile: OUT, logLevel: 'error' });
const { TALK, WHO, PLACES } = await import('../' + OUT); fs.rmSync(OUT); let bad = 0, n = 0; const all = [];
// two who may look the same, because their bodies in the game are the same one, or because it is him
const SAME = [['tannoy', 'stowe'], ['mover2', 'mover'], ['penny', 'poppy'], ['news', 'poppy'], ['lola', 'plum'], ['hatter', 'cook'], ['crablook', 'crabbrine']], alike = (a, b) => SAME.some(p => p.includes(a) && p.includes(b));
// a file only one may borrow from the first sheet: these five are who is on it, and Stowe behind his loudspeaker
const FIRST = { hob: 0, dennis: 1, red: 1, nan: 2, stowe: 3, tannoy: 3, foreman: 4 };
const no = (...a) => { bad++; console.log('NO ', ...a); };
for (const p of Object.values(PLACES)) {
  const W = { ...WHO, ...(p.two ? { dennis: WHO.dennis2 } : {}), ...p.who }, own = p.talk || {}, by = {}, T = { ...(p.id === 'quay' ? TALK : {}), ...own };
  for (const [id, L] of Object.entries(T)) for (const [who] of L) (by[who] ??= []).push(id);
  for (const k in p.who || {}) if (WHO[k]) no(p.id, k, 'stands in src/story.js already; from here it would go along into the other places');
  const at = {}; for (const [who, ids] of Object.entries(by)) { n++; const e = W[who]; if (!e) { no(p.id, who, 'is in no table:', ids[0]); continue; }
    const [name, i, , file = 'faces.webp', of = file === 'faces.webp' ? 5 : 1] = e, k = `${file}#${of > 1 ? i : 0}`; all.push([p.id, who, e]); if (process.argv[2] === 'list') console.log(p.id.padEnd(6), who.padEnd(10), name.padEnd(20), k, ids.length);
    if (!fs.existsSync('public/' + file)) no(p.id, who, 'no such file', file); if (of > 1 && i >= of) no(p.id, who, 'beyond the row', k); if (file === 'faces.webp' && FIRST[who] !== i) no(p.id, who, 'borrows a face of the first sheet', k); if (at[k] && !alike(who, at[k])) no(p.id, `${who} has the face of ${at[k]}`, k, ids[0]); at[k] ??= who; }
}
if (process.argv[2] === 'json') console.log(JSON.stringify(all)); console.log(bad ? bad + ' BAD' : `ok: ${n} speakers`); process.exit(bad ? 1 : 0);
