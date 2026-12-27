// node dev/face-city.mjs: the faces beside the talk box in the city, eight in a row -> public/city_face.webp. A last entry is a colour laid over it, for bodies that wear one in the game
import { chromium, CHROME, GL } from './chrome.mjs'; import http from 'http'; import fs from 'fs'; import esbuild from 'esbuild';
const src = fs.readFileSync('dev/icons.js', 'utf8').replace("'snow_models.bin']", "'snow_models.bin', 'wood_models.bin', 'cloud_models.bin', 'works_models.bin', 'city_models.bin']") + '\nwindow.models_ = () => models;';
await esbuild.build({ stdin: { contents: src, resolveDir: 'dev' }, bundle: true, format: 'esm', outfile: '/tmp/view/faces.js', target: 'es2022', logLevel: 'warning' });
const s = http.createServer((q, r) => { const u = q.url; if (u === '/') return r.setHeader('content-type', 'text/html'), r.end('<body><script type="module" src="faces.js"></script>'); const f = [`/tmp/view${u}`, `public${u}`].find(f => fs.existsSync(f)); if (!f) { r.statusCode = 404; return r.end(); } if (u.endsWith('.js')) r.setHeader('content-type', 'text/javascript'); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', ...GL] }), p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); p.on('console', m => console.log(m.text())); await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
const F = { ambrose: [[-.32, .85, -.1], [.32, 1.72, .6]], singer: [[-.26, 1.42, -.2], [.26, 1.96, .35]], baker: null, keeper: null, child: null, drone: null, elder: null };
// a head is what stands above the neck
const L = [['ambrose', .3, .02, F.ambrose, 0, '#33bfff57'], ['singer', -.35, .05, F.singer, 0, '#ff8cb84d'], ['baker', .3, .02], ['keeper', -.3, .02], ['child', .3, .02], ['drone', .4, .1], ['tock', .3, .02], ['tow', -.3, .02]];
const url = await p.evaluate(async L => {
  const c = document.createElement('canvas'), n = 192, x = c.getContext('2d'); c.width = n * 8; c.height = n;
  for (let i = 0; i < L.length; i++) {
    let [k, ry, rx, box, face, tint] = L[i]; const M = models_()[k]; if (!M) { console.log('no body', k); continue; }
    if (!box) { const b = M.G.boundingBox, h = M.bones.find(b => b.n === 'head' || b.n === 'neck'); if (h) { const y = h.r.y, t = b.max.y - y, w = t * .62; box = [[h.r.x - w, y - t * .12, h.r.z - w], [h.r.x + w, b.max.y, h.r.z + w]]; } }
    const d = document.createElement('canvas'); d.width = d.height = n; const y = d.getContext('2d'); y.drawImage(icon(k, n, n, ry, rx, box, face), 0, 0); if (tint) { y.globalCompositeOperation = 'source-atop'; y.fillStyle = tint; y.fillRect(0, 0, n, n); } x.drawImage(d, i * n, 0);
  } return c.toDataURL('image/webp', .9); }, L);
fs.writeFileSync(process.argv[2] ?? 'public/city_face.webp', Buffer.from(url.split(',')[1], 'base64')); await b.close(); process.exit(0);
