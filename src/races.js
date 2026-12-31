// Runs against the clock as he sees them, in any place that has some: the list with what each one pays, the count, the clock, the page after it. The rules and what a place has to bring: src/sim/races.js.
// It all happens in the place as it stands. Afterwards he is back on the spot where he asked
import { Race, OUT, coursesOf, recordOf } from './sim/races.js'; import { fine } from './sim/bouts.js'; import { PIC, icon } from './ui.js';
const $ = i => document.getElementById(i), { min, max, hypot, atan2, cos, sin, PI, ceil } = Math, el = (t, h = '', c = '') => { const e = document.createElement(t); e.innerHTML = h; if (c) e.className = c; return e; }, nap = ms => new Promise(r => setTimeout(r, ms));
const WATCH = '<svg class="sw" viewBox="0 0 48 48"><g fill="currentColor"><path d="M19 3h10v7H19zM36 8l5 5-4 4-5-5z"/><circle cx="24" cy="27" r="17"/></g><path d="M24 17v11l7 4" fill="none" stroke="#fbf0d3" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>', TICK = '<svg class="ok" viewBox="0 0 24 24"><path d="M4 13l5 6L20 5" fill="none" stroke="#10242e" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 13l5 6L20 5" fill="none" stroke="#ffc93c" stroke-width="3.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// how hard it is, as on a sign at a slope: a green dot, a blue square, a black diamond
const MARK = ['<circle cx="12" cy="12" r="8.500" fill="#4db35a"/>', '<path d="M4 4h16v16H4z" fill="#3b82d6"/>', '<path d="M12 1l11 11-11 11L1 12z" fill="#10181d"/>'].map(p => `<svg class="mk" viewBox="0 0 24 24">${p.replace('/>', ' stroke="#fff8e6" stroke-width="2.200"/>')}</svg>`);
const spool = (n, c = '') => `<b class="pay ${c}"><i class="ic" style="${icon(PIC.solder)}"></i>${n}</b>`;
// the way from above, in a field of 100 by 100. One that leads somewhere is turned so that it runs from the top to the bottom
export function way(L, tone = '#e0451a') {
  if (!L?.length) return ''; const p = L[0], q = L.at(-1), X = L.map(v => v[0]), Z = L.map(v => v[1]), big = max(max(...X) - min(...X), max(...Z) - min(...Z)), w = hypot(q[0] - p[0], q[1] - p[1]) > big * .35 ? PI / 2 - atan2(q[1] - p[1], q[0] - p[0]) : 0, T = L.map(([x, z]) => [x * cos(w) - z * sin(w), x * sin(w) + z * cos(w)]), x0 = min(...T.map(v => v[0])), x1 = max(...T.map(v => v[0])), y0 = min(...T.map(v => v[1])), y1 = max(...T.map(v => v[1])), k = 76 / max(x1 - x0, y1 - y0, 1), P = T.map(v => [50 + (v[0] - (x0 + x1) / 2) * k, 50 + (v[1] - (y0 + y1) / 2) * k]);
  let d = `M${P[0].map(v => v.toFixed(1))}`; for (let i = 1; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; d += `Q${a.map(v => v.toFixed(1))} ${((a[0] + b[0]) / 2).toFixed(1)},${((a[1] + b[1]) / 2).toFixed(1)}`; } const [ex, ey] = P.at(-1); d += `L${ex.toFixed(1)},${ey.toFixed(1)}`;
  return `<svg class="way" viewBox="0 0 100 100"><path d="${d}" fill="none" stroke="#fff8e6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${tone}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${P[0][0].toFixed(1)}" cy="${P[0][1].toFixed(1)}" r="5" fill="#fff8e6" stroke="#10242e" stroke-width="2.500"/><g transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)})"><path d="M0 0v-19" stroke="#10242e" stroke-width="3" stroke-linecap="round"/><path d="M1-19h15v10H1z" fill="#fff8e6" stroke="#10242e" stroke-width="1.500"/><path d="M1-19h5v5H1zM11-19h5v5h-5zM6-14h5v5H6z" fill="#10242e"/></g></svg>`;
}
// X: what main.js lends (the same as to the rematches)
export class Races {
  constructor(X) { this.X = X; this.kept = null; this.busy = false; this.shown = {}; }
  // the run that is on, also while its last page is shown
  get on() { return this.X.G?.race || null; }
  put(k, v, f) { if (this.shown[k] !== v) { this.shown[k] = v; f(v); } }
  // ---- the list
  open() { const { X } = this, H = X.G.hero; if (this.busy || this.on || !coursesOf(X.G).length) return; this.kept = { p: H.pos.clone(), yaw: H.yaw }; X.store(); X.snd('ui'); this.list(); }
  list() { const { X } = this; X.stop(); X.mode = 'race'; this.hud(false); this.fill(); X.ui.page('races'); }
  button(t, f, c = 'bt') { const e = el('button', t, c); e.onclick = () => { if (this.busy) return; this.X.snd('ui'); f(); }; return e; }
  fill() {
    const { X } = this, { G } = X, L = coursesOf(G), first = L.find(c => !recordOf(G, c)?.paid) || L[0], row = el('div', '', 'crs');
    row.append(...L.map(c => { const o = recordOf(G, c); return this.button(`<span class="nm">${MARK[c.mark] || ''}<b>${c.name}</b></span>${way(c.line, c.tone)}<span class="gl">${WATCH}<b>${fine(c.goal)}</b></span><span class="gt">${o?.paid ? TICK : spool(c.solder)}</span><small>${o ? `Best ${fine(o.t)}` : '&nbsp;'}</small>`, () => this.start(c), 'cr' + (o?.paid ? ' got' : '') + (c === first ? ' here' : '')); }));
    $('races').className = 'ov pg' + ($('races').classList.contains('on') ? ' on' : ''); $('races').replaceChildren(row, this.button('Leave', () => this.leave(), 'bt go bX'));
  }
  // ---- off and away: dark, there, light
  async dark(f) { const { X } = this, g = X.G; if (this.busy) return; this.busy = true; X.R.fade0 = 1; try { await nap(330); if (X.G === g) await f(); } finally { X.R.fade0 = 0; this.busy = false; } }
  away() { const { X } = this, H = X.G.hero; X.begin(); X.cut(); X.cam.snap(H, H.yaw); X.music('fight'); this.shown = {}; this.hud(true); this.ends = false; }
  start(c) { return this.dark(() => this.go(c)); }
  go(c) { const { X } = this; X.G.race?.stop(); X.G.settle(); new Race(X.G, c); this.away(); }
  again() { return this.dark(() => { const { X } = this, r = this.on; if (!r) return; if (X.G.hero.dead) X.G.respawn(); X.G.settle(); r.again(); this.away(); }); }
  // back to where he asked. page: to the list there
  leave(page = false) { if (!this.on) return this.X.begin(); return this.dark(() => { const { X } = this, k = this.kept, H = X.G.hero; X.G.settle(); this.on.stop(); H.put(k.p.x, k.p.y + .05, k.p.z, k.yaw); H.st = 'ground'; X.cut(); X.begin(); X.cam.snap(H, k.yaw); this.hud(false); X.store(); if (page) this.list(); }); }
  // another game begins
  off() { this.hud(false); this.kept = null; }
  // ---- the clock
  hud(on) { document.body.classList.toggle('race', on); if (!on) $('cnt').textContent = ''; }
  step(raw) {
    const r = this.on; if (!r || this.busy) return; if (r.st === 'lost') return void this.again(); if (r.st === 'done' && r.out > OUT && !this.ends) { this.ends = true; return this.page(); }
    const late = r.time > r.goal, C = $('clk'); this.put('t', fine(r.time), v => { C.querySelector('.now').textContent = v; }); this.put('late', late, v => C.classList.toggle('late', v)); this.put('goal', r.key, () => { C.querySelector('.goal').innerHTML = WATCH + `<b>${fine(r.goal)}</b>` + (recordOf(this.X.G, r.c)?.paid ? '' : spool(r.c.solder)); }); this.put('n', r.gates.length > 1 ? `${r.n}/${r.gates.length}` : '', v => { C.querySelector('.n').textContent = v; });
  }
  big(t, c = '') { const e = $('cnt'); e.className = ''; void e.offsetWidth; e.textContent = t; e.className = 'go ' + c; }
  get says() {
    const { X } = this; return { races: () => this.open(), racecount: ({ n }) => { this.big(n); X.snd('tick'); }, racego: () => { this.big('Go!', 'out'); X.snd('ding'); }, racegate: ({ g }) => { X.snd('ding', null, .7); X.fx.ringUp(g.at, 3, '#ffd36a', .5); },
      racefault: ({ sec }) => { this.big('+' + sec, 'out bad'); X.snd('no'); }, racelost: () => X.snd('no'), raceend: ({ race: r }) => { this.big(fine(r.res.t), 'out' + (r.res.won ? '' : ' bad')); X.audio.sting(r.res.won ? 'won' : 'done'); X.store(); } };
  }
  // ---- the page after it
  page() {
    const { X } = this, r = this.on, { c, res: q } = r, P = $('races'); X.stop(); X.ui.hush(); X.mode = 'race'; this.hud(false); X.music('title');
    const rs = `<div class="rs"><div><small>Time</small><b class="${q.won ? '' : 'bad'}">${fine(q.t)}</b>${q.was === undefined ? '' : q.best ? '<em>New best</em>' : `<u>Best ${fine(q.was)}</u>`}</div><div><small>To beat</small><b>${fine(c.goal)}</b></div></div>`;
    P.className = 'ov pg res'; P.innerHTML = `<div class="rc"><h1>${c.name}</h1>${rs}<div class="won">${q.pay ? spool('+' + q.pay, 'new') : q.won || recordOf(X.G, c).paid ? '' : spool(c.solder, 'not')}</div><div class="rk"></div></div>`;
    const again = this.button('Again', () => this.again(), 'bt' + (q.won ? '' : ' go')), done = this.button('Done', () => this.leave(), 'bt bX' + (q.won ? ' go' : '')), more = coursesOf(X.G).length > 1 && this.button('Others', () => this.others()); P.querySelector('.rk').append(...[again, more, done].filter(Boolean)); X.ui.page('races'); if (q.pay) setTimeout(() => X.snd('fit'), 420);
  }
  others() { return this.leave(true); }
  // Esc and the pad's back button
  back() { $('races').querySelector('.bX')?.click(); }
  // the lines on the pause page meanwhile
  menu(resume, more) { return [['Go on', resume], ['Start again', () => { this.X.unpause(); this.again(); }], ...more, ['Stop', () => { this.X.unpause(); this.leave(); }]]; }
}
