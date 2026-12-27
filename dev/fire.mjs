// node dev/fire.mjs [places]: every weapon and every wrench move is used on robots in the real page, at the first and the last level. A fault in what the page draws or plays shows up as BAD
import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import esbuild from 'esbuild';
const D = fs.mkdtempSync('/tmp/fire'); await esbuild.build({ entryPoints: { app: 'src/main.js' }, bundle: true, format: 'esm', outdir: D, target: 'es2022', logLevel: 'warning', alias: { hearthsync: './vendor/hearthsync/src/index.ts' } });
const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') return r.setHeader('content-type', 'text/html'), r.end(fs.readFileSync('pwa/index.html')); const f = [D + u, `public${u}`, `pwa${u}`].find(f => fs.existsSync(f)); if (!f) { r.statusCode = 404; return r.end(); } if (u.endsWith('.js')) r.setHeader('content-type', 'text/javascript'); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0; const say = (n, E) => { if (E.length) bad++; console.log(E.length ? 'BAD' : 'ok ', n, E.join('; ')); };
for (const pl of process.argv[2]?.split(' ') || ['quay', 'wood', 'hall', 'snow', 'cloud']) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => { bad++; console.log('PAGE ERROR', (e.stack || e.message).slice(0, 400)); }); await p.goto(`http://localhost:${s.address().port}/?fps=0${pl !== 'quay' ? '&place=' + pl : ''}`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 });
  say(pl, await p.evaluate(pl => {
    window.HOLD = true; const E = [], g = game, dt = 1 / 60, poll = g.I.poll.bind(g.I); g.set.q = 'least'; g.R.frame = () => { }; g.I.kind('key'); let add = {}; g.I.poll = d => Object.assign(poll(d), add);
    const use = (name, arm, lvl, wr, f, sec, hits = true) => {
      g.newGame({ place: pl, check: '', open: [pl], arms: { [arm]: { lvl, ammo: 60 } }, cur: arm, wrench: { lvl: wr, xp: 0 } }); g.begin(); for (let i = 0; g.scene() && i < 9; i++) { g.skip(); g.tick(dt); } const G = g.G, H = G.hero, z = Object.values(G.zones).find(z => z.boss); g.G.quiet = true; H.put(z.p.x, z.p.y + .1, z.p.z - 5, 0); for (const f of G.foes) f.gone = true; G.foes.length = 0; G.catchUp?.();
      const F = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [Math.sin(k * .785) * (k % 2 ? 4 : 1.5), Math.cos(k * .785) * (k % 2 ? 4 : 1.5)]).map(([x, d]) => { const f = G.spawnAt('mover', H.pos.x + x, H.pos.y, H.pos.z + d, null, Math.PI); f.hp = f.max = 4000; f.drop = false; return f; });
      try { for (let i = 0; i < sec * 60; i++) { add = f(i, H); H.hp = H.hpMax; H.yaw = i < 20 ? 0 : H.yaw; g.tick(dt); } } catch (e) { E.push(name + ': ' + e.stack.slice(0, 200)); } add = {}; if (hits && pl === 'quay' && F.every(f => f.hp === 4000)) E.push(name + ' hits nobody');
    };
    for (const arm of ['tacker', 'paint', 'horn', 'toast', 'phone', 'cables', 'flat', 'piano']) for (const l of [1, 5]) use(arm + ' ' + l, arm, l, 1, i => ({ fire: i > 25 && i % 60 < 45 }), 5, arm !== 'phone' && arm !== 'flat');
    for (const w of [1, 2, 3, 4, 5]) { use('blows ' + w, 'tacker', 1, w, i => ({ melee: i > 20 && i % 16 === 0 }), 2.5); use('throw ' + w, 'tacker', 1, w, i => ({ throw: i === 25 }), 4); use('slam ' + w, 'tacker', 1, w, i => ({ jump: i === 25, held: i > 24 && i < 45, melee: i === 45 }), 2.5); }
    return E;
  }, pl)); await p.close();
}
console.log(bad ? bad + ' bad' : 'all good'); await b.close(); fs.rmSync(D, { recursive: true }); process.exit(bad ? 1 : 0);
