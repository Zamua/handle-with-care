// Rematches and what they bring, as he sees them: the page with every boss he has beaten (from Nan's machine, there he can also fight; from the pause page only to look and to change), the fight, the page after it. The rules are in sim/bouts.js, the looks in gfx/dye.js.
// The story waits meanwhile: nothing of a rematch is written into its save but the book, what he wears and what his weapons have learned.
import { BOUTS, IDS, FEATS, HARDER, Bout, boutSave, beaten, enter, fine, has, learned } from './sim/bouts.js'; import { LOOKS, put as dress, worn } from './gfx/dye.js'; import { newLook, WORD, clearSpot } from './newlook.js';
const $ = i => document.getElementById(i), { sin, cos, PI, min, max, exp, abs, atan2 } = Math, el = (t, h = '', c = '') => { const e = document.createElement(t); e.innerHTML = h; if (c) e.className = c; return e; };
const PIECE = WORD, NEXT = 4.5; // seconds from the last blow to the page
// Nan asks, Dennis tells. It gets bigger every time, so the boss does too
const ASK = b => `Tell me about ${b.name.replace(/^The /, 'the ')} again, love.`;
// what there is to do, as badges: a cup, a stopwatch, a shield
const pic = d => `<svg viewBox="0 0 48 48"><path d="${d}" fill="none" stroke="var(--n)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="var(--c)" stroke="var(--c)" stroke-width="1.5" stroke-linejoin="round"/></svg>`, ICON = {
  win: pic('M14 8h20v5h7c0 9-4 13-9 14-2 3-4 4-6 5v4h7v5H15v-5h7v-4c-2-1-4-2-6-5-5-1-9-5-9-14h7z'), clean: pic('M24 6l15 5c1 14-3 24-15 31C12 35 8 25 9 11z'),
  fast: `<svg viewBox="0 0 48 48"><g fill="var(--c)" stroke="var(--n)" stroke-width="3" stroke-linejoin="round"><path d="M19 4h10v6H19zM36 9l5 5-4 4-5-5z"/><circle cx="24" cy="27" r="16"/></g><path d="M24 17v11l7 4" fill="none" stroke="var(--n)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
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
  open(from) { const { X } = this, L = this.list; if (!L.length) return; X.store(); this.from = from; if (!L.includes(this.sel)) this.sel = L.at(-1); const H = X.G.hero; this.yaw = H.yaw; this.dir = null; this.glide = null; X.mode = 'log'; X.ui.page('bouts'); this.fill(); }
  close() { const { X } = this, H = X.G.hero; H.yaw = this.yaw; X.cut(); X.snd('ui'); if (this.from === 'shop') { X.mode = 'shop'; X.ui.page('shop'); X.ui.fillShop(); } else { X.mode = 'pause'; X.ui.page('pause'); } }
  fill() {
    const { X } = this, q = X.saves.read(), book = q.book, id = this.sel, b = BOUTS[id], o = book[id], L = LOOKS[id], bt = (t, f, c = 'bt') => { const e = el('button', t, c); e.onclick = f; return e; };
    $('boL').replaceChildren(...this.list.map(k => { const e = bt(`<span>${BOUTS[k].name}</span><i>${FEATS.map(f => `<u class="${book[k]?.f.includes(f.k) ? 'on' : ''}"></u>`).join('')}</i>`, () => { this.sel = k; X.snd('ui'); this.fill(); }, k === id ? 'here' : ''); return e; }));
    // a goal, and under it the pieces it brings, each to put on and take off
    const rows = FEATS.map(f => { const got = !!o?.f.includes(f.k), e = el('div', `<s>${got ? TICK : ''}</s><span>${f.text(b)}</span><p></p>`, 'ft' + (got ? ' got' : '')); e.lastChild.append(...f.pieces.map(p => { const mine = has(book, id, p), on = mine && q.wear[p] === id, c = bt(`<em>${PIECE[p]}</em>`, () => { if (!mine) return X.snd('no'); const s = X.saves.read(); if (on) delete s.wear[p]; else s.wear[p] = id; this.keep(s); X.snd('fit'); this.fill(); }, 'pc' + (mine ? ' got' : '') + (on ? ' on' : '')); if (mine) c.style.background = strip(id); c.setAttribute('aria-pressed', on); return c; })); return e; });
    $('boR').replaceChildren(el('h3', `${L.name}<small>${o ? `${fine(o.t)}<i>Damage ${o.d}</i>` : ''}</small>`), ...rows); const F = $('boF'); F.replaceChildren(...[this.from === 'shop' && el('p', ASK(b), 'lb'), this.from === 'shop' && bt('Rematch', () => { X.snd('ui'); this.start(id); }, 'bt go'), bt('Back', () => this.close(), 'bt bX')].filter(Boolean)); $('boL').querySelector('.here')?.scrollIntoView({ block: 'nearest' });
  }
  // into the save, and at once onto him
  keep(s) { const { X } = this; X.saves.write(s); if (X.G && !this.on) { X.G.book = s.book; X.G.wear = s.wear; } dress(s.wear); }
  // he stands on the left of the page and looks at the camera. From where there is most room
  room() { const { G } = this.X, P = G.hero.pos, y = this.yaw0; let top = -1, dir = y; const e = P.clone().setY(P.y + 1.1); for (let i = 0; i < 24; i++) { const a = y + (i + 1 >> 1) * (i % 2 ? 1 : -1) * PI / 12, d = e.clone().set(sin(a), 0, cos(a)), r = min(4.2, G.ph.ray(e, d, 5)?.d ?? 5) - abs(i) * .02; if (r > top) { top = r; dir = a; } } return { dir, far: max(1.5, min(3.6, top - .3)) }; }
  view(raw) {
    const { X } = this, { G, R, cam } = X, H = G.hero, C = R.cam, P = H.pos; if (this.dir === null) { this.yaw0 = this.yaw ?? H.yaw; Object.assign(this, this.room()); if (H.st === 'ground' && !H.tilt && !H.rail && !H.seat && !H.board) H.yaw = this.dir - .25; X.cut(); }
    const wide = C.aspect > 1.15, d = this.far, s = sin(this.dir), k = cos(this.dir), off = wide ? .30 * C.aspect * d * .66 : 0, p = C.position, f = this.glide; let fov = 36, e = 1; if (f) { f.t += raw; const q = min(1, f.t / .9); e = q * q * (3 - 2 * q); fov = f.fov + (36 - f.fov) * e; if (q >= 1) this.glide = null; } p.set(P.x + s * d, P.y + 1.15, P.z + k * d); C.up.set(0, 1, 0); cam.lookAt.set(P.x + k * off, P.y + (wide ? .78 : .1), P.z - s * off); if (e < 1) { p.lerpVectors(f.p, p, e); cam.lookAt.lerpVectors(f.l, cam.lookAt, e); } C.lookAt(cam.lookAt); /* light of his own, or he is only a shadow in a dark place */ e = P.clone(); X.fx.fill(0, e.set(P.x + s * 2 + k * 1.1, P.y + 2, P.z + k * 2 - s * 1.1), '#fff0dc', 5, 1); if (this.shows) H.bare = true; if (C.fov !== fov) { C.fov = fov; C.updateProjectionMatrix(); }
  }
  // ---- the fight. The place of the boss is loaded, as it was when he came to him
  async start(id, tries = 1) {
    const { X } = this, b = BOUTS[id]; if (this.busy) return; this.busy = true; if (!this.on) { const H = X.G.hero; this.kept = { p: H.pos.clone(), yaw: this.yaw ?? H.yaw, place: X.G.place }; }
    this.lens = null; const s = boutSave(X.saves.read(), id); this.on = new Bout(id, tries); try { if (tries === 1) await X.settle(b.place, s); X.newGame(s); const G = X.G; X.ui.page(); X.begin(); G.quiet = false; if (b.put) G.hero.put(...b.put); G.zones[b.zone].on = true;
      if (id === 'foreman') { X.go.boss(); X.over.boss(); } else if (id === 'tow') { X.own.go.twboss(); X.own.over.boss(); } else if (id === 'stowe') { X.own.go.greatstowe(); X.own.over.ship_boss(); } else if (id === 'engine') X.own.over.boss(); else { X.own.go.boss(); X.own.over.boss(); }
      this.on.begin(G); X.music('boss'); } finally { this.busy = false; }
  }
  // after the game's step
  step(dt, raw) {
    const o = this.on; if (!o?.on || this.busy) return; const was = o.won, H = this.X.G.hero; if (this.free() && this.X.G.ph.floor(H.pos.x, H.pos.y + .5, H.pos.z, 1.5)?.n.y > .97) (o.safe ||= H.pos.clone()).copy(H.pos); o.step(this.X.G, dt); if (o.won && !was) this.win(); if (o.won && o.out > NEXT - .5) this.X.ui.hush(); if (!o.won || (o.out += raw) < NEXT) return;
    if (this.free() || o.out > NEXT + 1.2) this.close_();
  }
  // what he has won goes onto him first, then the page. Who hangs on a wall, flies or has fallen is put where he last stood upright
  close_() {
    const { X } = this, o = this.on, { G } = X, H = G.hero, up = this.free(), y = H.yaw; if (o.closed) return; o.closed = true; X.ui.hush(); if (up || o.safe) { const p = (up ? H.pos : o.safe).clone(), tilt = H.tilt; H.put(p.x, p.y, p.z, y); H.st = 'ground'; H.hp = max(1, H.hp); X.R.fade0 = 0; if (tilt) X.cut(); if (o.id === 'duo') X.wrecks(); /* two of them, all over the yard */ if (o.id === 'engine') G.done.add('cleared'); /* the benches and boats he threw about are gone */
      const c = this.lens = { yaw: y, ...clearSpot(G, y, [X.beaten].filter(Boolean)) }; if (c.p.distanceTo(p) > .1) { H.put(c.p.x, c.p.y, c.p.z, y); H.st = 'ground'; X.cut(); } if (o.res.pieces.length) { o.shown = true; X.play('newlook', true); if (X.mode === 'scene') return; } } this.page();
  }
  // (with the magnet boots on he has a frame of his own, also on level floor)
  free() { const H = this.X.G.hero; return !H.dead && !(H.tilt && H.tilt.up.y < .97) && !H.rail && !H.hook && !H.turn && !H.m && this.X.G.stands(); }
  film(K) { const o = this.on, q = this.X.saves.read(), { G } = K, wear = { ...worn }; if (!o?.won) return null; const w = this.lens; return newLook(K, { id: o.id, pieces: o.res.pieces, wear, gun: G.arms[G.cur] ? G.cur : Object.keys(q.arms)[0], dir: w.dir, far: w.far, arc: w.arc, sg: w.sg }); }
  // counted at once, whatever comes after it
  win() { const { X } = this, o = this.on, s = learned(X.saves.read(), X.G); o.res = enter(s.book, o.id, o.sum); for (const p of o.res.pieces) s.wear[p] = o.id; X.saves.write(s); }
  // he is down: the same again, as often as he likes
  lost() { const o = this.on; if (o.won) return this.close_(); this.learn(); this.start(o.id, o.tries + 1); }
  learn() { const { X } = this; if (!this.on?.won) X.saves.write(learned(X.saves.read(), X.G)); }
  // he himself on the left with everything on, one card on the right: how long, how much harm, and the three badges, the new ones drop in one by one
  get shows() { return !!this.on?.seen; }
  page() {
    const { X } = this, o = this.on, { sum: s, res: r, b, id } = o, E = $('end'), all = this.book[id].f, H = X.G.hero, C = X.R.cam, L = LOOKS[id], bt = (t, f, c = 'bt') => { const e = el('button', t, c); e.onclick = () => { X.snd('ui'); f(); }; return e; };
    X.ui.film(false); X.ui.bars(false); dress(X.saves.read().wear); o.seen = !!this.lens && o.closed; this.yaw = H.yaw; this.dir = null; this.glide = null; if (o.seen) { this.yaw0 = this.lens.yaw; H.yaw = this.lens.dir - .25; this.dir = this.lens.dir; this.far = this.lens.far; const f = C.position.clone().set(0, 0, -this.far).applyQuaternion(C.quaternion).add(C.position); this.glide = { p: C.position.clone(), l: f, fov: C.fov, t: 0 }; }
    X.stop(); X.mode = 'end'; o.on = false; if (X.hob && o.seen) { X.hob.look1('lift', 2.5); X.hob.gesture('both'); } X.audio.sting('done'); X.music('title');
    const rec = (name, v, now, was) => `<div><small>${name}</small><b>${v}</b>${was === undefined ? '' : now ? '<em>New best</em>' : `<u>Best ${was}</u>`}</div>`; let n = 0;
    E.innerHTML = `<div class="rc"><h1>${b.name}</h1><div class="rs">${rec('Time', fine(s.t), r.time, r.was ? fine(r.was.t) : undefined)}${rec('Damage', s.d, r.least, r.was?.d)}</div><div class="rb">${FEATS.map(f => { const got = all.includes(f.k), nu = r.fresh.includes(f.k); return `<div class="${got ? 'got' : ''}${nu ? ' new' : ''}" style="--d:${(.45 + (nu ? n++ : 0) * .28).toFixed(2)}s"><i${got ? ` style="background:${strip(id)}"` : ''}>${ICON[f.k]}</i><span>${f.text(b)}</span></div>`; }).join('')}</div><div class="rk"></div></div>`;
    E.querySelector('.rk').append(bt('Again', () => { this.start(id, o.tries + 1); }), bt('Done', () => this.back(), 'bt go')); E.classList.add('bout'); X.ui.page('end'); for (let i = 0; i < n; i++) setTimeout(() => { if (this.on === o && X.mode === 'end') X.snd('fit'); }, 560 + i * 280);
  }
  // the lines on the pause page during a fight
  menu(resume, more) { return [['Go on', resume], ['Start again', () => { this.X.unpause(); this.lost(); }], ...more, ['Stop', () => { this.X.unpause(); this.learn(); this.back(); }]]; }
  // back into the story, to the very spot
  async back() { const { X } = this, k = this.kept, s = X.saves.read(); if (this.busy) return; this.busy = true; try { await X.settle(s.place, s); this.on = null; X.newGame(s); $('end').classList.remove('bout'); X.ui.page(); const H = X.G.hero; if (k && X.G.place === k.place) { H.put(k.p.x, k.p.y + .05, k.p.z, k.yaw); X.cam.snap(H, k.yaw); } this.yaw = undefined; X.begin(); } finally { this.busy = false; } }
}
