// node dev/lesson.mjs [picture dir] (W=keys or W=touch: only that half): the hints for jumping twice and gliding at the start of Pell Quay (src/lesson.js), in the page, by keys and by touch: they come after his first steps, stand until he has done it, never stand for ever, come once more at the cart and at the first gap, and not in an old save
import { chromium, CHROME, GL } from './chrome.mjs'; import http from 'http'; import fs from 'fs'; import esbuild from 'esbuild';
const D = fs.mkdtempSync('/tmp/lesson'), out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true }); await esbuild.build({ entryPoints: { app: 'src/main.js' }, bundle: true, format: 'esm', outdir: D, target: 'es2022', logLevel: 'warning', alias: { hearthsync: './vendor/hearthsync/src/index.ts' } });
const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') return r.setHeader('content-type', 'text/html'), r.end(fs.readFileSync('pwa/index.html')); const f = [D + u, `public${u}`, `pwa${u}`].find(f => fs.existsSync(f)); if (!f) { r.statusCode = 404; return r.end(); } if (u.endsWith('.js')) r.setHeader('content-type', 'text/javascript'); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', ...GL, '--ignore-gpu-blocklist'] }); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok ' : 'BAD', n, v ? '' : JSON.stringify(x)); };
for (const touch of [false, true]) {
  const w = touch ? 'touch' : 'keys'; if (process.env.W && process.env.W !== w) continue; const c = await b.newContext({ viewport: touch ? { width: 844, height: 390 } : { width: 1280, height: 720 }, hasTouch: touch, isMobile: touch }), p = await c.newPage(); p.setDefaultTimeout(200000); p.on('pageerror', e => ok('no error', false, e.stack.slice(0, 400)));
  await p.goto(`http://localhost:${s.address().port}/?fps=0`); await p.waitForFunction(() => window.ready);
  await p.evaluate(touch => {
    const g = game; window.HOLD = true; g.set.q = 'least'; g.R.frame = () => { }; if (touch) g.I.kind('touch'); const poll = g.I.poll.bind(g.I); window.ask = {}; g.I.poll = dt => { const q = poll(dt); Object.assign(q, ask); if (ask.jump) ask.jump = 0; return q; };
    window.fresh = (check = 'yard', done = []) => { g.newGame({ money: 0, check, done, arms: {} }); if (!window.begun) { begun = 1; g.begin(); } if (g.mode !== 'play') { g.skip(); g.mode = 'play'; document.body.classList.add('play'); } g.I.on = true; g.I.free = true; g.G.quiet = true; g.ui.tip(); };
    window.go = s => { for (let i = 0; i < s * 60; i++) g.tick(1 / 60); }; window.tip = () => { const e = document.getElementById('tip'); return e.classList.contains('on') ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }; window.lit = () => document.getElementById('bJ').classList.contains('hint');
    window.walk = s => { ask = { x: 0, y: 1 }; go(s); ask = {}; go(.2); };
    window.twice = hold => { ask = { jump: 1, held: true }; go(.3); ask = { jump: 1, held: true }; go(.5); ask = { held: hold }; go(1.6); ask = {}; go(.6); };
  }, touch);
  const ev = f => p.evaluate(f), pic = async n => out && p.screenshot({ path: `${out}/${w}-${n}.png` }), J = touch ? /^jump twice$/i : /^space jump twice$/i, L = touch ? /^hold jump to glide$/i : /^hold space glide$/i;
  await ev(() => { fresh(); go(1); }); ok(w + ': nothing before he walks', !/jump|glide/i.test(await ev(() => tip())), await ev(() => tip()));
  await ev(() => walk(.9)); let t = await ev(() => tip()); ok(w + ': jump twice', J.test(t), t); ok(w + ': the button is lit', await ev(() => lit())); await pic('jump');
  await ev(() => { ask = { jump: 1 }; go(1); }); t = await ev(() => tip()); ok(w + ': one jump is not enough', J.test(t), t);
  await ev(() => { twice(false); go(.4); }); t = await ev(() => tip()); ok(w + ': then glide', L.test(t), t); await pic('glide');
  await ev(() => twice(true)); t = await ev(() => tip()); ok(w + ': gone once he has glided', !t && !await ev(() => lit()) && await ev(() => game.G.said.has('t:glide')), t);
  await ev(() => { twice(true); go(2); }); ok(w + ': and stays away', !await ev(() => tip()));
  // he does nothing of it
  await ev(() => { fresh(); walk(.9); go(10); }); t = await ev(() => tip()); ok(w + ': not for ever', !t, t);
  await ev(() => { game.G.hero.put(-79, 8.1, 8, 3.14); go(.5); }); t = await ev(() => tip()); ok(w + ': once more at the cart', J.test(t), t); await ev(() => { game.G.hero.put(-86.4, 14.5, .8, 3.14); game.G.foes.length = 0; game.G.said.add('t:jump'); go(1); }); t = await ev(() => tip()); ok(w + ': glide at the gap', L.test(t), t);
  await ev(() => { fresh('market'); walk(.6); go(1); }); t = await ev(() => tip()); ok(w + ': not for one who is past it', !/jump twice|glide/i.test(t), t); await c.close();
}
await b.close(); s.close(); console.log(bad ? bad + ' BAD' : 'ALL GOOD'); process.exit(bad ? 1 : 0);
