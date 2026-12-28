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
await p.evaluate(([touch, q, flat, full]) => { window.HOLD = true; const g = game; if (flat) { g.R.frame = () => { }; document.getElementById('c').style.display = 'none'; document.body.style.background = 'linear-gradient(#7fb4c9,#b98d63 55%,#6d6470)'; } if (q !== 'medium') g.set.q = q; g.I.kind(touch ? 'touch' : 'key'); window.fast = t => { const f = g.R.frame; g.R.frame = () => { }; for (let i = 0; i < t * 60; i++) g.tick(1 / 60); g.R.frame = f; }; window.see = () => g.tick(1e-4); window.play = () => { const arms = {}; (full ? ['tacker', 'paint', 'horn', 'toast', 'phone', 'cables', 'flat', 'piano', 'cuckoo', 'lamp'] : ['tacker', 'paint', 'horn', 'phone', 'cables']).forEach((k, i) => { arms[k] = { lvl: full ? 5 : [3, 2, 1, 4, 5][i], xp: 40, ammo: [64, 9, 5, 4, 30][i] || 3, up: [1, 0, 0] }; }); g.newGame({ money: 4820, solder: 3, arms, cur: 'tacker' }); g.begin(); g.G.quiet = true; for (const k of ['gate', 'lane', 'idle', 'idle2', 'idle3']) g.G.said.add(k); g.G.says && (g.G.says.length = 0); fast(1); g.G.hero.hp = g.G.hero.hpMax * .66; fast(.5); g.G.lost.splice(0, 3); g.G.wrench.lvl = full ? 5 : 3; g.G.wrench.xp = 40; g.G.xp = 90; }; }, [touch, process.env.Q || 'medium', process.env.FLAT, process.env.FULL]);
await p.addStyleTag({ content: '#fps{display:none}' });
const S = {
  title: () => { fast(1); see(); },
  options: () => { [...document.querySelectorAll('#title .menu button')].find(b => b.textContent === 'Settings').click(); },
  saves: () => { document.querySelector('#opts .bt').click(); [...document.querySelectorAll('#title .menu button')].find(b => b.textContent === 'Saves').click(); },
  play: () => { document.querySelector('#saves .bt').click(); play(); see(); },
  prompt: () => { game.ui.prompt({ i: 'cart', t: 'New gun' }); game.ui.float(innerWidth * .42, innerHeight * .42, 0); game.ui.tip('F', 'Hit the crates'); },
  got: () => { game.ui.prompt(); game.ui.tip(''); game.ui.got(1, 'Emulsion', 'V3', 9e5); },
  talk: () => { document.getElementById('got').classList.remove('on'); const u = game.ui; u.line('dennis', 'I am a bomb, but I have never been any trouble to anybody.'); u.sp.at = null; u.all(); },
  boss: () => { game.ui.hush(); const B = document.getElementById('boss'); B.classList.add('on'); B.firstElementChild.textContent = 'The Night Foreman'; B.querySelector('i').style.width = '62%'; },
  crowd: () => { const H = game.G.hero; H.hpMax = H.hp = 160; fast(.1); const u = game.ui, d = document.createElement('div'), f = document.createElement('div'); u.line('dennis', 'The cable is held by three clamps! Get close, and pull them off with the wrench.'); u.sp.at = null; u.all(); d.id = 'pot'; d.textContent = 'Soup 0:41'; d.style.opacity = 1; f.id = 'bub'; f.textContent = 'Hot noodles! They\'re longer than you are!'; f.style.opacity = 1; document.body.append(d, f); window.bub = (x, y) => { f.n = 0; const [a, b] = u.aside(f, x, y, 1, 1); f.style.transform = `translate(${a}px,${b}px) translate(-50%,-100%)`; }; setTimeout(() => bub(170, 150), 350); },
  soup: () => { document.getElementById('boss').classList.remove('on'); game.ui.hush(); setTimeout(() => bub(innerWidth * .45, 60), 350); },
  wheel: () => { document.getElementById('pot').remove(); document.getElementById('bub').remove(); game.ui.wheel(game.G); game.ui.point('paint'); },
  shop: () => { game.ui.unwheel(); game.openShop(game.G.vendors[0]); fast(1.2); see(); },
  buy: () => { const G = game.G; game.ui.onLeave(); for (const k of ['horn', 'phone', 'cables']) delete G.arms[k]; G.stock = () => new Set(['horn', 'phone']); G.money = 2150; game.openShop(G.vendors[0]); fast(1.2); see(); },
  dear: () => { game.G.money = 900; game.ui.fillShop(); },
  pause: () => { document.getElementById('sX').click(); fast(1.5); see(); game.pause ? game.pause(true) : document.getElementById('pauseB').click(); fast(.1); },
  goal3: () => { const o = game.G.place; game.G.place = 'home'; game.G.done.add('lit:harbour'); game.G.done.add('lit:market'); game.ui.board(game.G); game.map().put(game.G); game.G.place = o; },
  map: () => { document.getElementById('pM').click(); }, mark: () => { document.querySelector('#map .bt').click(); game.resume(); fast(.6); see(); }, mark2: () => { game.cam().yaw += 2.4; game.pause(true); game.resume(); fast(.6); see(); },
  pause2: () => { game.pause(true); },
  keys: () => { game.ctl.open('pause'); },
  ear: () => { if (game.I.kind0 !== 'touch') document.querySelector('[data-id=jump] .ky').click(); else { game.ctl.left = true; game.ctl.write(); game.ctl.lay(); game.ctl.draw('touch'); game.ctl.pick('bJ'); } },
  gamepad: () => { game.ctl.left = false; game.ctl.write(); game.ctl.lay(); game.ctl.draw('pad'); },
  end: () => { game.ctl.close(); game.ui.page(null); fast(.1); game.ending?.(); },
  card: () => { game.ui.page(null); game.ui.card('Pell Quay', 'Low Tilly'); game.ui.skip(true); },
  words: () => { const u = game.ui; u.card(); u.film(true); u.bars(true); u.skip(true); u.sub('This is a line of a scene that takes two rows on a phone, no more than that.', 'dennis'); },
  words3: () => { game.ui.sub('This is the longest line that a scene can have. It goes on for so long that it needs three whole rows on a phone, and it must still stay clear of the two buttons in the corner of the picture.', 'dennis'); },
  level: () => { game.ui.bars(false); game.ui.film(false); game.ui.skip(false); document.body.classList.add('up'); game.ui.up('Emulsion', 'V3', ['hit', '+20%']); },
  levels: () => { document.body.classList.remove('up'); game.ui.up(); game.ui.page('title'); game.ui.menu('title', [...['Pell Quay', 'Tall Acre', 'The Storage Hall', 'Whistle Mountain', 'Fairweather', 'Overmuch', 'The Clockworks', 'A Level of Ours', 'The Longest Name', 'The Last of All'].map(t => [t, () => { }]), ['Back', () => { }]], true); },
  load: () => { document.body.classList.remove('up'); game.ui.up(); const l = document.getElementById('load'); l.className = 'ov'; l.style.display = ''; document.getElementById('lb').firstElementChild.style.width = '58%'; },
};
console.log(await p.evaluate(() => 'warmed in ' + Math.round(game.ui.warmed) + ' ms, ready after ' + Math.round(performance.now()) + ' ms'));
for (const [k, f] of Object.entries(S)) { try { await p.evaluate(f); } catch (e) { console.log('ERR', k, e.message.slice(0, 300)); } if (only.length && !only.includes(k)) continue; await p.waitForTimeout(600); await p.screenshot({ path: `${out}/${k}.jpg`, type: 'jpeg', quality: 92, timeout: 120000 }); console.log(k); }
await b.close(); s.close();
