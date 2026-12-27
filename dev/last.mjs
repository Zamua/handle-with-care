// node dev/last.mjs: the scene of every weapon's last level, on its own: once to the end, once with a press right at the start. Is the game back afterwards, is Hob safe for a moment, and how long did building and drawing take?
import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import esbuild from 'esbuild';
const mac = process.platform === 'darwin', D = fs.mkdtempSync('/tmp/last');
await esbuild.build({ entryPoints: { app: 'src/main.js' }, bundle: true, format: 'esm', outdir: D, target: 'es2022', logLevel: 'warning', alias: { hearthsync: './vendor/hearthsync/src/index.ts' } });
const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') return r.setHeader('content-type', 'text/html'), r.end(fs.readFileSync('pwa/index.html')); const f = [D + u, `public${u}`, `pwa${u}`].find(f => fs.existsSync(f)); if (!f) { r.statusCode = 404; return r.end(); } if (u.endsWith('.js')) r.setHeader('content-type', 'text/javascript'); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ executablePath: process.env.CHROME || (mac ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/opt/pw-browsers/chromium'), args: mac ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('PAGE ERROR', (e.stack || e.message).slice(0, 400)); });
await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction(() => window.ready, null, { timeout: 90000 });
const L = await p.evaluate(arms => {
  window.HOLD = true; const g = window.game, gl = g.R.r?.getContext?.() || document.getElementById('c').getContext('webgl2'), px = new Uint8Array(4), poll = g.I.poll, out = []; g.newGame({}); g.begin(); const tick = K => { g.I.poll = dt => ({ ...poll.call(g.I, dt), ...K }); g.tick(1 / 60); g.I.poll = poll; }; for (let i = 0; i < 60; i++) tick({});
  for (const early of [0, 1]) for (const arm of arms) {
    if (arm !== 'crank') { if (!g.G.arms[arm]) g.G.give(arm); g.G.arms[arm].lvl = 5; } for (let i = 0; i < 5; i++) tick({}); g.rises.push({ arm, lvl: 5 }); let n = 0, build = 0, was = false, at = 0; const T = [];
    do { const had = !!g.up()?.F, t0 = performance.now(); tick(early && was && at > .6 && at < .63 ? { jump: true } : {}); if (g.up()?.on) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const ms = performance.now() - t0; if (!had && g.up()?.F) build = ms; if (g.up()?.F?.on) { was = true; at = g.up().F.t; T.push(ms); } n++; } while ((n < 5 || g.up()?.on) && n < 1200);
    T.sort((a, b) => a - b); out.push({ arm, early, s: +(n / 60).toFixed(1), stage: was, back: !g.up().on, safe: +g.G.hero.inv.toFixed(2), build: +build.toFixed(0), mid: +T[T.length >> 1]?.toFixed(1), worst: +T.at(-1)?.toFixed(0) });
  } return out;
}, (process.argv[2] || 'tacker,paint,horn,phone,cables,flat,piano,toast').split(','));
for (const l of L) { const ok = l.stage && l.back && l.safe > 1 && (l.early ? l.s < 7 : l.s > 7); if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', l.arm.padEnd(7), l.early ? 'skipped' : 'whole  ', `${l.s} s, safe ${l.safe}, build ${l.build} ms, picture ${l.mid} ms, longest ${l.worst} ms`); }
console.log(bad ? bad + ' bad' : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
