// node dev/sea.mjs <outdir> WxH <shots.json>: the sea from anywhere, as pictures or as short films. P=place, Q=low|mid|high, DPR=n, SRC=other source folder (for before and after), ONLY=name,name
// a shot: { n: name, hob: [x, y, z, yaw], cam: [x, y, z], at: [x, y, z], fov, film: seconds, to: [cam x, y, z] (the camera goes there in a film), js: run first, hud: 1 }
import { chromium } from './chrome.mjs'; import http from 'http'; import fs from 'fs'; import { spawn } from 'child_process'; import esbuild from 'esbuild';
const [, , out, sz, file] = process.argv, [w, h] = sz.split('x').map(Number), mac = process.platform === 'darwin', E = process.env, D = fs.mkdtempSync('/tmp/sea'); fs.mkdirSync(out, { recursive: true });
await esbuild.build({ entryPoints: { app: (E.SRC || 'src') + '/main.js' }, bundle: true, format: 'esm', outdir: D, target: 'es2022', logLevel: 'warning', alias: { hearthsync: './vendor/hearthsync/src/index.ts' } });
const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') return r.setHeader('content-type', 'text/html'), r.end(fs.readFileSync('pwa/index.html')); const f = [D + u, `public${u}`, `pwa${u}`].find(f => fs.existsSync(f)); if (!f) { r.statusCode = 404; return r.end(); } if (u.endsWith('.js')) r.setHeader('content-type', 'text/javascript'); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ executablePath: E.CHROME || (mac ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/opt/pw-browsers/chromium'), args: mac ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +E.DPR || 1 })).newPage(), P = E.P || 'quay';
p.on('console', m => { const t = m.text(); if (!/GL Driver|useProgram|404|ERR_|hearth/.test(t)) console.log(t.slice(0, 1500)); }); p.on('pageerror', e => console.log('PAGE ERROR', (e.stack || e.message).slice(0, 600)));
await p.goto(`http://localhost:${s.address().port}/?fps=0&place=${P}`); await p.waitForFunction(() => window.ready && window.game?.newGame, null, { timeout: 180000 });
await p.evaluate(([q, P]) => {
  window.HOLD = true; const g = window.game; g.set.q = q; g.R.quality(q); g.R.size(innerWidth, innerHeight); g.I.kind('key'); g.newGame({ place: P }); g.begin(); g.skip && g.skip(); const f = g.R.frame.bind(g.R); g.R.frame = (...a) => { const v = window.V; if (!v) return f(...a); const C = g.R.cam; C.position.set(...v.cam); C.up.set(0, 1, 0); C.lookAt(...v.at); C.fov = v.fov || 60; C.updateProjectionMatrix(); C.updateMatrixWorld(true); C.matrixWorldInverse.copy(C.matrixWorld).invert(); return f(...a); };
  window.run = (v, n, dt = 1 / 30) => { const G = g.G, H = G.hero; window.V = v; for (let i = 0; i < n; i++) { G.foes.length = 0; if (G.says) G.says.length = 0; H.hp = 50; g.tick(dt); } };
  window.go = v => { const G = g.G, H = G.hero; if (v.js) (0, eval)(v.js); H.put(v.hob[0], v.hob[1], v.hob[2], (v.hob[3] || 0) * Math.PI / 180); g.cam().snap(H, H.yaw); run(v, 45); };
}, [E.Q || 'high', P]);
const hide = on => p.evaluate(on => document.querySelectorAll('body > *:not(canvas)').forEach(e => { if (!e.querySelector('canvas')) e.style.visibility = on ? 'hidden' : ''; }), on), snap = q => p.screenshot({ type: 'jpeg', quality: q });
for (const v of JSON.parse(fs.readFileSync(file))) {
  if (E.ONLY ? !E.ONLY.split(',').includes(v.n) : (v.p || 'quay') !== P) continue;
  try {
    await p.evaluate(v => go(v), v); await p.waitForTimeout(120); await hide(!v.hud); if (!v.film) { await p.evaluate(v => run(v, 2), v); fs.writeFileSync(`${out}/${v.n}.jpg`, await snap(92)); console.log(v.n); continue; }
    const n = v.film * 30, ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${out}/${v.n}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) { const k = i / n, e = k * k * (3 - 2 * k), c = v.to ? v.cam.map((x, j) => x + (v.to[j] - x) * e) : v.cam, a = v.at2 ? v.at.map((x, j) => x + (v.at2[j] - x) * e) : v.at; await p.evaluate(q => run(q, 1), { ...v, cam: c, at: a }); if (!ff.stdin.write(await snap(94))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(v.n, n);
  } catch (e) { console.log('ERR', v.n, e.message.slice(0, 400)); }
}
await b.close(); s.close(); fs.rmSync(D, { recursive: true }); process.exit(0);
