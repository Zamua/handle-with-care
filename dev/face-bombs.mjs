// node dev/face-bombs.mjs: the faces of the Sergeant, his class and the small bomb beside the talk box -> public/works_face2.webp, three in a row
import { chromium, CHROME, GL } from './chrome.mjs'; import http from 'http'; import fs from 'fs'; import esbuild from 'esbuild';
fs.mkdirSync('/tmp/view', { recursive: true }); const src = fs.readFileSync('dev/icons.js', 'utf8') + `
import { Bombs } from '../src/gfx/bombs.js'; new Bombs({ scene: new THREE.Scene(), gl: r, addCaster() { } }, 1); pics.bomb = pics.hob;
const HAT = new THREE.Matrix4().makeTranslation(0, .34, 0).multiply(new THREE.Matrix4().compose(new V3(0, .40, -.04), new THREE.Quaternion().setFromEuler(new THREE.Euler(.10, 0, .05)), new V3(1.2, 1.2, 1.2)));      // his body bone, then as in src/places/works_foes.js
window.three = () => { const n = 192, c = document.createElement('canvas'); c.width = n * 3; c.height = n; const x = c.getContext('2d'), B = [[-.21, .57, -.46], [.21, .99, -.05]], bomb = (face, turn, X, Y, s) => x.drawImage(icon('bomb', 384, 384, Math.PI + turn, .06, B, face), X, Y, s, s);
  x.drawImage(icon('packer', n, n, .32, .04, [[-.40, .24, -.3], [.40, 1.04, .35]], 0, [['drillhat', HAT]]), 0, 0);
  x.save(); x.beginPath(); x.rect(n, 0, n, n); x.clip(); bomb(1, .25, n - 14, 8, 120); bomb(1, -.25, n + 86, 8, 120); bomb('0:09', 0, n + 30, 52, 134); x.restore();
  bomb('0:09', -.35, n * 2 + 8, 20, 176); return c.toDataURL('image/webp', .9); };`;
await esbuild.build({ stdin: { contents: src, resolveDir: 'dev' }, bundle: true, format: 'esm', outfile: '/tmp/view/faces-bombs.js', target: 'es2022', logLevel: 'warning' });
const s = http.createServer((q, r) => { const u = q.url; if (u === '/') return r.setHeader('content-type', 'text/html'), r.end('<body><script type="module" src="faces-bombs.js"></script>'); const f = [`/tmp/view${u}`, `public${u}`].find(f => fs.existsSync(f)); if (!f) { r.statusCode = 404; return r.end(); } if (u.endsWith('.js')) r.setHeader('content-type', 'text/javascript'); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', ...GL, '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log(e.stack)); await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
fs.writeFileSync(process.argv[2] ?? 'public/works_face2.webp', Buffer.from((await p.evaluate(() => three())).split(',')[1], 'base64')); await b.close(); process.exit(0);
