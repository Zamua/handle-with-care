// node dev/inhand.mjs: what Hob holds in the built game (dist), by touch and by keys, targeting and not: a swing leaves the wrench in his hand until he fires, targets anew or picks a weapon
import { chromium, CHROME, GL } from './chrome.mjs';
import http from 'http'; import fs from 'fs'; import path from 'path';
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', json: 'application/json' };
const s = http.createServer((q, r) => { let p = path.join('dist', decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(8894);
const b = await chromium.launch({ executablePath: CHROME, args: [...GL, '--no-sandbox', '--ignore-gpu-blocklist'] }); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n, v ? '' : JSON.stringify(x)); };
for (const touch of [true, false]) for (const aim of [false, true]) {
  const c = await b.newContext({ viewport: { width: 951, height: 585 }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), er = [], W = ms => p.waitForTimeout(ms); p.on('pageerror', e => er.push(e.message)); await p.goto('http://localhost:8894/', { timeout: 90000 }); await p.waitForFunction(() => window.ready, null, { timeout: 200000 });
  await p.evaluate(() => { game.R.quality('least'); game.newGame({ done: ['z:pier1'], arms: { tacker: { lvl: 1, ammo: 90 } } }); game.begin(); if (game.mode !== 'play') game.mode = 'play'; for (const k of ['render', 'draw', 'frame']) if (typeof game.R[k] === 'function') game.R[k] = () => { }; game.G.foes.length = 0; });
  const st = () => p.evaluate(() => { const h = game.hob(), H = game.G.hero; return { mode: game.mode, wrench: h.crank.on, gun: !!h.props[h.held]?.on, strafe: !!H.strafe, m: !!H.m }; }), cd = await c.newCDPSession(p), send = (type, L) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: L.map(([x, y], i) => ({ x, y, id: 3 + i })) });
  const tap = async (id, key) => { if (!touch) return p.keyboard.press(key, { delay: 60 }); const at = await p.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id); await send('touchStart', [at]); await W(80); await send('touchEnd', []); };
  const target = async on => { if (touch) return tap('bA'); await p.mouse.move(500, 300); await p.mouse[on ? 'down' : 'up']({ button: 'right' }); }, n = (touch ? 'touch' : 'keys') + (aim ? ', targeting: ' : ': '); let a;
  await W(800); if (aim) { await target(true); await W(500); } a = await st(); ok(n + 'the weapon first', a.gun && !a.wrench && a.strafe === aim, a);
  await tap('bM', 'KeyF'); await W(1800); a = await st(); ok(n + 'a swing leaves the wrench in his hand', a.wrench && !a.gun && !a.m && a.strafe === aim, a);
  if (aim) { await target(false); await W(500); a = await st(); ok(n + 'also when he stops', a.wrench && !a.strafe, a); await target(true); await W(500); a = await st(); ok(n + 'the weapon again on targeting anew', a.gun && !a.wrench && a.strafe, a); await tap('bM', 'KeyF'); await W(1200); }
  if (touch) await tap('bF'); else { await p.mouse.down(); await W(80); await p.mouse.up(); } await W(500); a = await st(); ok(n + 'the weapon again on firing', a.gun && !a.wrench, a); if (er.length) ok('no errors', 0, er); await c.close();
}
await b.close(); s.close(); process.exit(bad);
