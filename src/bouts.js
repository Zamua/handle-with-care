// Rematches and what they bring, as he sees them: the page with every boss he has beaten (from Nan's machine, there he can also fight; from the pause page only to look and to change), the fight, the page after it. The rules are in sim/bouts.js, the looks in gfx/dye.js.
// The story waits meanwhile: nothing of a rematch is written into its save but the book, what he wears and what his weapons have learned.
import { BOUTS, IDS, FEATS, HARDER, Bout, boutSave, beaten, clock, enter, feats, fine, has, learned } from './sim/bouts.js'; import { LOOKS, put as dress } from './gfx/dye.js';
const $ = i => document.getElementById(i), { sin, cos, PI, min, max, exp, abs, atan2 } = Math, el = (t, h = '', c = '') => { const e = document.createElement(t); e.innerHTML = h; if (c) e.className = c; return e; };
const PIECE = { coat: 'Clothes', crank: 'Wrench', guns: 'Guns', board: 'Hoverboard', dennis: 'Dennis' }, NEXT = 4.5; // seconds from the last blow to the page
// Nan asks, Dennis tells. It gets bigger every time, so the boss does too
const ASK = b => `Tell me about ${b.name.replace(/^The /, 'the ')} again, love.`, TOLD = ['And he was as big as a house!', 'As big as two houses, Nan!', 'And this time he could fly. Nearly.', 'You should have been there, Nan!'];
const TICK = '<svg viewBox="0 0 24 24"><path d="M4 13l5 6L20 5" fill="none" stroke="#10242e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 13l5 6L20 5" fill="none" stroke="#ffc93c" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const strip = id => { const L = LOOKS[id]; return `linear-gradient(100deg,${L.coat} 0 38%,${L.a} 38% 52%,${L.scarf} 52% 66%,${L.legs} 66% 84%,${L.cap} 84%)`; };
// X: what main.js lends (see there)
export class Bouts {
  constructor(X) { this.X = X; this.on = null; this.sel = null; this.from = null; }
  get list() { const q = this.X.saves.read() || {}, L = new Set([...beaten(q), ...Object.keys(q.book || {})]); return IDS.filter(id => L.has(id)); }
  get book() { return this.X.saves.read()?.book || {}; }
  // the look on everything he has. Called for every new game too
  wear(q) { if (!this.on) dress(q?.wear || {}); }
  // ---- the page. from: 'shop', 'pause' or 'end'
  open(from) { const { X } = this, L = this.list; if (!L.length) return; X.store(); this.from = from; if (!L.includes(this.sel)) this.sel = L.at(-1); const H = X.G.hero; this.yaw = H.yaw; this.dir = null; X.mode = 'log'; X.ui.page('bouts'); this.fill(); }
  close() { const { X } = this, H = X.G.hero; H.yaw = this.yaw; X.cut(); X.snd('ui'); if (this.from === 'shop') { X.mode = 'shop'; X.ui.page('shop'); X.ui.fillShop(); } else { X.mode = 'pause'; X.ui.page('pause'); } }
  fill() {
    const { X } = this, q = X.saves.read(), book = q.book, id = this.sel, b = BOUTS[id], o = book[id], L = LOOKS[id], bt = (t, f, c = 'bt') => { const e = el('button', t, c); e.onclick = f; return e; };
    $('boL').replaceChildren(...this.list.map(k => { const e = bt(`<span>${BOUTS[k].name}</span><i>${FEATS.map(f => `<u class="${book[k]?.f.includes(f.k) ? 'on' : ''}"></u>`).join('')}</i>`, () => { this.sel = k; X.snd('ui'); this.fill(); }, k === id ? 'here' : ''); return e; }));
    const rows = FEATS.map(f => { const got = !!o?.f.includes(f.k), on = got && q.wear[f.piece] === id, e = bt(`<s>${got ? TICK : ''}</s><span>${f.text(b)}</span><b style="${got ? `background:${strip(id)}` : ''}"><em>${PIECE[f.piece]}</em></b>`, () => { if (!got) return X.snd('no'); const s = X.saves.read(); if (on) delete s.wear[f.piece]; else s.wear[f.piece] = id; this.keep(s); X.snd('fit'); this.fill(); }, 'ft' + (got ? ' got' : '') + (on ? ' on' : '')); e.setAttribute('aria-pressed', on); return e; });
    $('boR').replaceChildren(el('h3', `${L.name}<small>${o ? `${fine(o.t)}<i>Damage ${o.d}</i>` : ''}</small>`), ...rows); const F = $('boF'); F.replaceChildren(...[this.from === 'shop' && el('p', ASK(b), 'lb'), this.from === 'shop' && bt('Rematch', () => { X.snd('ui'); this.start(id); }, 'bt go'), bt('Back', () => this.close(), 'bt bX')].filter(Boolean)); $('boL').querySelector('.here')?.scrollIntoView({ block: 'nearest' });
  }
  // into the save, and at once onto him
  keep(s) { const { X } = this; X.saves.write(s); if (X.G && !this.on) { X.G.book = s.book; X.G.wear = s.wear; } dress(s.wear); }
  // he stands on the left of the page and looks at the camera. From where there is most room
  view(raw) {
    const { X } = this, { G, R, cam } = X, H = G.hero, C = R.cam, P = H.pos; if (this.dir === null) { let top = -1; this.dir = this.yaw; const e = P.clone().setY(P.y + 1.1); for (let i = 0; i < 24; i++) { const a = this.yaw + (i + 1 >> 1) * (i % 2 ? 1 : -1) * PI / 12, d = e.clone().set(sin(a), 0, cos(a)), r = min(4.2, G.ph.ray(e, d, 5)?.d ?? 5) - abs(i) * .02; if (r > top) { top = r; this.dir = a; } } this.far = max(1.5, min(3.6, top - .3)); if (H.st === 'ground' && !H.tilt && !H.rail && !H.seat && !H.board) H.yaw = this.dir - .25; X.cut(); }
    const wide = C.aspect > 1.15, d = this.far, s = sin(this.dir), k = cos(this.dir), off = wide ? .30 * C.aspect * d * .66 : 0; C.position.set(P.x + s * d, P.y + 1.15, P.z + k * d); C.up.set(0, 1, 0); cam.lookAt.set(P.x + k * off, P.y + (wide ? .78 : .1), P.z - s * off); C.lookAt(cam.lookAt); if (C.fov !== 36) { C.fov = 36; C.updateProjectionMatrix(); }
  }
  // ---- the fight. The place of the boss is loaded, as it was when he came to him
  async start(id, tries = 1) {
    const { X } = this, b = BOUTS[id]; if (this.busy) return; this.busy = true; if (!this.on) { const H = X.G.hero; this.kept = { p: H.pos.clone(), yaw: this.yaw ?? H.yaw, place: X.G.place }; }
    const s = boutSave(X.saves.read(), id); this.on = new Bout(id, tries); try { if (tries === 1) await X.settle(b.place, s); X.newGame(s); const G = X.G; X.ui.page(); X.begin(); G.quiet = false; if (b.put) G.hero.put(...b.put); G.zones[b.zone].on = true;
      if (id === 'foreman') { X.go.boss(); X.over.boss(); } else if (id === 'tow') { X.own.go.twboss(); X.own.over.boss(); } else if (id === 'stowe') { X.own.go.greatstowe(); X.own.over.ship_boss(); } else if (id === 'engine') X.own.over.boss(); else { X.own.go.boss(); X.own.over.boss(); }
      this.on.begin(G); X.music('boss'); } finally { this.busy = false; }
  }
  // after the game's step
  step(dt, raw) { const o = this.on; if (!o?.on || this.busy) return; const was = o.won; o.step(this.X.G, dt); if (o.won && !was) this.win(); if (o.won && (o.out += raw) > NEXT) this.page(); }
  // counted at once, whatever comes after it
  win() { const { X } = this, o = this.on, s = learned(X.saves.read(), X.G); o.res = enter(s.book, o.id, o.sum); for (const f of FEATS) if (o.res.fresh.includes(f.k)) s.wear[f.piece] = o.id; this.keep(s); }
  // he is down: the same again, as often as he likes
  lost() { const o = this.on; if (o.won) return this.page(); this.learn(); this.start(o.id, o.tries + 1); }
  learn() { const { X } = this; if (!this.on?.won) X.saves.write(learned(X.saves.read(), X.G)); }
  page() {
    this.X.ui.film(false); this.X.ui.bars(false);
    const { X } = this, o = this.on, { sum: s, res: r, b, id } = o, E = $('end'), all = this.book[id].f, bt = (t, f, c = 'bt') => { const e = el('button', t, c); e.onclick = () => { X.snd('ui'); f(); }; return e; }; X.stop(); X.mode = 'end'; o.on = false; X.audio.sting('done'); X.music('title');
    const best = (now, was, f) => now ? '<em>Best</em>' : `<em class="no">Best ${f(was)}</em>`; E.innerHTML = `<h1>${b.name}</h1><table class="bt_"><tr><td>Time</td><td>${fine(s.t)}</td><td>${best(r.time, r.was?.t, fine)}</td></tr><tr><td>Damage</td><td>${s.d}</td><td>${best(r.least, r.was?.d, x => x)}</td></tr><tr><td>Hits</td><td>${s.h}</td><td></td></tr></table><div class="fts">${FEATS.map(f => `<div class="${all.includes(f.k) ? 'got' : ''}${r.fresh.includes(f.k) ? ' new' : ''}"><s>${all.includes(f.k) ? TICK : ''}</s><span>${f.text(b)}</span>${r.fresh.includes(f.k) ? `<b style="background:${strip(id)}"><em>${PIECE[f.piece]}</em></b>` : ''}</div>`).join('')}</div><p>${TOLD[(this.book[id].n - 1) % TOLD.length]}</p>`;
    E.append(bt('Again', () => { this.start(id, o.tries + 1); }), bt('Done', () => this.back(), 'bt go')); E.classList.add('bout'); X.ui.page('end');
  }
  // the lines on the pause page during a fight
  menu(resume, more) { return [['Go on', resume], ['Start again', () => { this.X.unpause(); this.lost(); }], ...more, ['Stop', () => { this.X.unpause(); this.learn(); this.back(); }]]; }
  // back into the story, to the very spot
  async back() { const { X } = this, k = this.kept, s = X.saves.read(); if (this.busy) return; this.busy = true; try { await X.settle(s.place, s); this.on = null; X.newGame(s); $('end').classList.remove('bout'); X.ui.page(); const H = X.G.hero; if (k && X.G.place === k.place) { H.put(k.p.x, k.p.y + .05, k.p.z, k.yaw); X.cam.snap(H, k.yaw); } this.yaw = undefined; X.begin(); } finally { this.busy = false; } }
}
