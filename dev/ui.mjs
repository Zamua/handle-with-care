// node dev/ui.mjs outdir WxH[t] [names]: pictures of every screen of the interface. INS=right,bottom gives the page the safe areas of a phone. Q: the quality of the picture behind it. FULL=1: every weapon at its last level, with the longest names. FLAT=1: no 3D at all, which is enough to judge the interface; the full pictures are made on the Mac
import os from 'os'; import { chromium } from './chrome.mjs'; import http from 'http'; import fs from 'fs'; import esbuild from 'esbuild';
const mac = os.platform() === 'darwin', A = process.env.SRC ? process.env.SRC + '/' : ''; // SRC: another copy of src and pwa, to compare
const [, , out, sz, ...only] = process.argv, touch = sz.endsWith('t'), [w, h] = sz.replace('t', '').split('x').map(Number), D = fs.mkdtempSync('/tmp/uishots'); fs.mkdirSync(out, { recursive: true });
await esbuild.build({ entryPoints: { app: `${A}src/main.js` }, bundle: true, format: 'esm', outdir: D, target: 'es2022', logLevel: 'warning', alias: { hearthsync: './vendor/hearthsync/src/index.ts' } });
const [ir, ib] = (process.env.INS || '0,0').split(','), page = () => fs.readFileSync(`${A}pwa/index.html`, 'utf8').replaceAll('env(safe-area-inset-right)', ir + 'px').replaceAll('env(safe-area-inset-bottom)', ib + 'px');
const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') return r.setHeader('content-type', 'text/html'), r.end(page()); const f = [D + u, `public${u}`, `${A}pwa${u}`].find(f => fs.existsSync(f)); if (!f) { r.statusCode = 404; return r.end(); } if (u.endsWith('.js')) r.setHeader('content-type', 'text/javascript'); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ executablePath: process.env.CHROME || (mac ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/opt/pw-browsers/chromium'), args: mac ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: +process.env.DPR || 1 })).newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.stack.slice(0, 500)));
p.setDefaultTimeout(180000); await p.goto(`http://localhost:${s.address().port}/?fps=0`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 });
// the clock stands still: the picture behind is drawn only when a script asks for it
await p.evaluate(([touch, q, flat, full]) => { window.HOLD = true; const g = game; if (flat) { g.R.frame = () => { }; document.getElementById('c').style.display = 'none'; document.body.style.background = 'linear-gradient(#7fb4c9,#b98d63 55%,#6d6470)'; } if (q !== 'medium') g.set.q = q; g.I.kind(touch ? 'touch' : 'key'); window.fast = t => { const f = g.R.frame; g.R.frame = () => { }; for (let i = 0; i < t * 60; i++) g.tick(1 / 60); g.R.frame = f; }; window.see = () => g.tick(1e-4); window.play = () => { const arms = {}; (full ? ['tacker', 'paint', 'horn', 'toast', 'phone', 'cables', 'flat', 'piano'] : ['tacker', 'paint', 'horn', 'phone', 'cables']).forEach((k, i) => { arms[k] = { lvl: full ? 5 : [3, 2, 1, 4, 5][i], xp: 40, ammo: [64, 9, 5, 4, 30][i] || 3, up: [1, 0, 0] }; }); g.newGame({ money: 4820, solder: 3, arms, cur: 'tacker' }); g.begin(); g.G.quiet = true; for (const k of ['gate', 'lane', 'idle', 'idle2', 'idle3']) g.G.said.add(k); g.G.says && (g.G.says.length = 0); fast(1); g.G.hero.hp = g.G.hero.hpMax * .66; fast(.5); g.G.lost.splice(0, 3); g.G.wrench.lvl = full ? 5 : 3; g.G.wrench.xp = 40; g.G.xp = 90; }; }, [touch, process.env.Q || 'medium', process.env.FLAT, process.env.FULL]);
await p.addStyleTag({ content: '#fps{display:none}' });
const S = {
  title: () => { fast(1); see(); },
  options: () => { [...document.querySelectorAll('#title .menu button')].find(b => b.textContent === 'Settings').click(); },
  saves: () => { document.querySelector('#opts .bt').click(); [...document.querySelectorAll('#title .menu button')].find(b => b.textContent === 'Saves').click(); },
  play: () => { document.querySelector('#saves .bt').click(); play(); see(); },
  prompt: () => { game.ui.prompt('Nan\'s'); game.ui.tip('F', 'Hit the crates'); },
  got: () => { game.ui.prompt(''); game.ui.tip(''); game.ui.got(1, 'Emulsion', 'V3', 9e5); },
  talk: () => { document.getElementById('got').classList.remove('on'); const u = game.ui; u.line('dennis', 'I am a bomb, but I have never been any trouble to anybody.'); u.sp.at = null; u.all(); },
  boss: () => { game.ui.hush(); const B = document.getElementById('boss'); B.classList.add('on'); B.firstElementChild.textContent = 'The Foreman'; B.querySelector('i').style.width = '62%'; },
  wheel: () => { document.getElementById('boss').classList.remove('on'); game.ui.wheel(game.G); game.ui.point('paint'); },
  shop: () => { game.ui.unwheel(); game.openShop(game.G.vendors[0]); fast(1.2); see(); },
  pause: () => { document.getElementById('sX').click(); fast(1.5); see(); game.pause ? game.pause(true) : document.getElementById('pauseB').click(); fast(.1); },
  end: () => { game.ui.page(null); fast(.1); game.ending?.(); },
  card: () => { game.ui.page(null); game.ui.card('Pell Quay', 'Low Tilly'); game.ui.skip(true); },
  level: () => { game.ui.card(); game.ui.skip(false); document.body.classList.add('up'); game.ui.up('Emulsion', 'V3', ['hit', '+20%']); },
  load: () => { document.body.classList.remove('up'); game.ui.up(); const l = document.getElementById('load'); l.className = 'ov'; l.style.display = ''; document.getElementById('lb').firstElementChild.style.width = '58%'; },
};
console.log(await p.evaluate(() => 'warmed in ' + Math.round(game.ui.warmed) + ' ms, ready after ' + Math.round(performance.now()) + ' ms'));
for (const [k, f] of Object.entries(S)) { try { await p.evaluate(f); } catch (e) { console.log('ERR', k, e.message.slice(0, 300)); } if (only.length && !only.includes(k)) continue; await p.waitForTimeout(600); await p.screenshot({ path: `${out}/${k}.jpg`, type: 'jpeg', quality: 92, timeout: 120000 }); console.log(k); }
await b.close(); s.close();
