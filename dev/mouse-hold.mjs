// Does the game get hold of the mouse, also when the browser refuses at first? The real Input in an empty page of a real Chrome window.
// Only on Linux, because it moves the mouse and presses Esc: xvfb-run -a node dev/mouse-hold.mjs (needs xdotool)
import http from 'http'; import fs from 'fs'; import { execFileSync } from 'child_process'; import { chromium, CHROME } from './chrome.mjs';
if (process.platform !== 'linux') { console.log('only on Linux'); process.exit(1); }
const dir = 'src';
const page = `<body style="margin:0"><canvas id=c style="position:fixed;inset:0;width:100%;height:100%;background:#234"></canvas><div id=stick><i></i></div>${['bJ','bF','bM','bC','bW','bR','pauseB'].map(i=>`<b id=${i} class=tb></b>`).join('')}<button id=go style="position:fixed;left:10px;top:10px;display:none">Go on</button>
<script type=module>import {Input} from '/input.js'; const I=window.I=new Input(document.getElementById('c')); const go=document.getElementById('go');
I.binds={map:{Mouse0:'fire',KeyW:'u',Escape:'pause'},pad:{}}; window.log=[]; const rq=Element.prototype.requestPointerLock; Element.prototype.requestPointerLock=function(...a){const p=rq.apply(this,a); p?.then?.(()=>log.push('ok'),e=>log.push(e.name+': '+e.message)); return p;};
window.play=()=>{go.style.display='none';I.on=true;I.clear();I.grab();}; window.stop=()=>{I.on=false;I.release();go.style.display='block';}; go.onclick=play;
window.turn=0; if(location.search)setTimeout(play,300); setInterval(()=>{const e=I.e;I.e={}; if(e.pause&&I.on)stop(); turn+=Math.abs(I.look[0]);I.look=[0,0];},16);</script>`;
const s = http.createServer((q, r) => { if (q.url.split('?')[0] === '/') { r.setHeader('content-type', 'text/html'); r.end(page); } else { try { const b = fs.readFileSync(dir + q.url); r.setHeader('content-type', 'text/javascript'); r.end(b); } catch { r.statusCode = 404; r.end(); } } }).listen(0); const U = 'http://localhost:' + s.address().port;
const b = await chromium.launch({ executablePath: CHROME, headless: false, args: ['--no-sandbox'] }), W = t => new Promise(r => setTimeout(r, t)); let bad = 0;
const st = async (p, n, want) => { const v = await p.evaluate(() => ({ held: !!document.pointerLockElement, free: I.free, on: I.on, log: log.splice(0) })); const ok = v.held === want; if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', n, JSON.stringify(v)); };
const fresh = async () => { const p = await b.newPage(); await p.goto(U); await p.waitForFunction('window.play'); await p.mouse.move(400, 300); return p; };
{ const p = await b.newPage(); await p.goto(U + '/?auto'); await W(1200); // nobody has pressed anything, as after the opening
const cdp = await p.context().newCDPSession(p), peek = async () => (await cdp.send('Runtime.evaluate', { userGesture: false, returnByValue: true, expression: '({held:!!document.pointerLockElement,free:I.free,log:log.splice(0)})' })).result.value;
{ const v = await peek(); if (v.held || !v.free) bad++; console.log(!v.held && v.free ? 'ok ' : 'BAD', 'refused at first', JSON.stringify(v)); } await p.mouse.move(400, 300); await p.mouse.down(); const shot = (await cdp.send('Runtime.evaluate', { userGesture: false, returnByValue: true, expression: 'I.fireB' })).result.value; if (!shot) bad++; console.log(shot ? 'ok ' : 'BAD', 'that click shoots'); await p.mouse.up(); await W(500); { const v = await peek(); if (!v.held) bad++; console.log(v.held ? 'ok ' : 'BAD', 'a click alone takes it', JSON.stringify(v)); } await p.close(); }
let p = await b.newPage(); await p.goto(U + '/?auto'); await W(1200); // nobody has pressed anything, as after the opening
const cdp = await p.context().newCDPSession(p), peek = async () => (await cdp.send('Runtime.evaluate', { userGesture: false, returnByValue: true, expression: '({held:!!document.pointerLockElement,free:I.free,log:log.splice(0)})' })).result.value;
console.log('begins without a press', JSON.stringify(await peek())); await p.mouse.move(300, 300); await p.mouse.move(420, 300); await p.keyboard.down('w'); await W(600); await p.keyboard.up('w'); { const v = await peek(); if (!v.held) bad++; console.log(v.held ? 'ok ' : 'BAD', 'then a key takes it', JSON.stringify(v)); }
await p.mouse.click(400, 300); await W(500); { const v = await peek(); if (!v.held) bad++; console.log(v.held ? 'ok ' : 'BAD', 'then a click takes it', JSON.stringify(v)); } await p.close();
p = await fresh(); await p.evaluate(() => { play(); }); await W(400); await p.mouse.click(400, 300); await W(500); await st(p, 'a click takes the mouse', true);
// Esc by the browser (what Esc does while the mouse is held), then straight back
await p.bringToFront(); execFileSync('xdotool', ['key', 'Escape']); await W(250); await st(p, 'Esc lets go', false);
await p.mouse.click(30, 20); await W(300); await st(p, 'straight after Esc (told only)', false); await W(2500); await st(p, 'held 2.8 s after going on', true);
await p.evaluate(() => stop()); await W(200); await st(p, 'pause lets go', false); await p.evaluate(() => { play(); stop(); }); await W(3000); await st(p, 'pause during a try: stays free', false);
await p.evaluate(() => { I.on = true; }); await p.keyboard.press('w'); await W(500); await st(p, 'a key during a scene leaves the mouse alone', false);
await b.close(); s.close(); console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
