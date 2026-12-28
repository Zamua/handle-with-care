// node dev/voiced.mjs [places]: the built game in real time: every recording of a place decodes, and in each scene, and in one that follows it at once, every recorded line starts once. Needs build.mjs first
import { CHROME, GL } from './chrome.mjs'; import { chromium } from './chrome.mjs'; import http from 'http'; import fs from 'fs';
const T = { js: 'text/javascript', html: 'text/html', json: 'application/json' }, s = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html'; const f = 'dist' + u; if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[u.split('.').pop()] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }).listen(0);
const V = JSON.parse(fs.readFileSync('src/voices.json')), S = { quay: ['intro', 'market', 'boss', 'ending'], wood: ['arrive', 'boss', 'ending'], hall: ['arrive', 'locks', 'boss', 'ending'], snow: ['arrive', 'boss', 'ending'], cloud: ['arrive', 'boss', 'ending'], city: ['arrive', 'c6dot'], works: ['arrive', 'school', 'pots', 'boss', 'ending', 'bench'], home: ['arrive', 'boss', 'ending'], ship: ['arrive', 'coats', 'derek', 'tipping', 'ship_boss', 'ending'], dawn: ['arrive', 'one', 'boss', 'ending', 'ring', 'kettle', 'things'] }, want = process.argv.slice(2); let bad = 0;
// the last level has more scenes than two, and each needs what came before it
const DAWN = id => { const L = ['lit:market', 'lit:hill', 'lit:rock', 'z:market', 'z:hill', 'z:rock'], fight = [...L, 'one', 'chased']; return { arrive: { check: 'quay', done: [] }, one: { check: 'rock', done: L }, boss: { check: 'bay', done: fight } }[id] || { check: 'quay', done: [...fight, 'z:bay', 'beat'] }; };
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', ...GL, '--autoplay-policy=no-user-gesture-required'] });
await Promise.all((want.length ? want : Object.keys(S)).map(async pl => {
  const p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', e => { bad++; console.log('PAGE ERROR', pl, e.message); }); await p.addInitScript(() => localStorage.setItem('hob.set', JSON.stringify({ q: 'least' })));
  await p.goto(`http://localhost:${s.address().port}/?place=${pl}`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 }); await p.mouse.click(5, 5); await p.evaluate(() => { game.newGame({ place: game.place.id }); game.begin(); }); await p.waitForFunction(() => game.audio.ready && game.audio.c.state === 'running', null, { timeout: 30000 });
  const ids = Object.keys(V).filter(n => (V[n].p || 'quay') === pl), off = await p.evaluate(async ([ids]) => { const E = []; for (const n of ids) { const e = await game.audio.take(`snd/voice/${n}.mp3`).catch(() => null); if (!e) E.push(n + ' missing'); else if (e.duration < .2) E.push(n + ' empty'); } return E; }, [ids]);
  if (off.length) bad++; console.log(off.length ? 'NO ' : 'ok ', pl, ids.length, 'recordings', off.join(', '));
  for (const id of S[pl]) {
    const r = await p.evaluate(async ([id, pl, own]) => {
      const g = game, a = g.audio, n = []; g.R.frame = () => { }; g.newGame({ place: pl, said: ['locks'], check: g.G.checks.at(id === 'arrive' || id === 'intro' || id === 'market' ? 0 : -1).id, ...(id === 'ending' ? { done: [...Object.keys(g.G.zones).map(z => 'z:' + z), 'beat', 'end'] } : {}), ...own }); g.begin(); for (let i = 0; g.scene() && i < 9; i++) { g.skip(); g.tick(1 / 60); }
      const sp = a.speak0 ??= a.speak; n.length = 0; a.speak = function (x, t) { if (g.scene()) n.push([Math.round(x.duration * 100), t || 0]); return sp.call(this, x, t); }; for (const z of Object.values(g.G.zones)) if (z.boss) z.on = true;
      if (id === 'market') { const z = g.G.zones.market; z.on = true; g.G.fight = z; g.G.said.add(id); g.G.wave(z, 0); } g.G.said.add(id); g.play(id); if (!g.scene()?.F) return { err: 'no scene' }; const T = performance.now(), F = new Set(); while (g.scene() && performance.now() - T < 200000) { F.add(g.scene().F); await new Promise(r => setTimeout(r, 100)); }
      return { lines: [...F].flatMap(f => f.lines.map(l => l.slice(0, 2))), n, s: (performance.now() - T) / 1000 | 0 };
    }, [id, pl, pl === 'dawn' ? DAWN(id) : {}]);
    if (r.err) { bad++; console.log('NO ', pl, id, r.err); continue; }
    let h; const name = (w, t) => { h = 5381; for (const c of w + '|' + t) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return w + '_' + h.toString(36); }, rec = r.lines.filter(([w, t]) => V[name(w, t)]).length, ok = r.n.length === rec; if (!ok) bad++; console.log(ok ? 'ok ' : 'NO ', pl, id, r.s + ' s', 'lines', r.lines.length, 'recorded', rec, 'started', r.n.length, ok ? '' : JSON.stringify(r.n));
  }
}));
console.log(bad ? bad + ' BAD' : 'all good'); await b.close(); process.exit(bad ? 1 : 0);
