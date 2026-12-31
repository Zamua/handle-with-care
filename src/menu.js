// Keys and gamepad on every page of buttons: arrows, d-pad or left stick go to the nearest button that way, Enter or the pad's lower button presses it, Esc on the title's pages or the pad's right button goes back.
const { abs, max, min, hypot } = Math, $ = i => document.getElementById(i);
const WAY = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, PAD = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] };
// the box to go to from box `a`, as its place in L, or -1. Up and down go round at the ends, but not while held; where all stand in one row they go along it. free: a map, where nothing stands in rows, so left and right may lead anywhere on that side
export function nearest(a, L, [x, y], held = false, free = false) {
  const v = !!y, s = x + y, m = r => v ? (r.top + r.bottom) / 2 : (r.left + r.right) / 2, w = r => v ? (r.left + r.right) / 2 : (r.top + r.bottom) / 2, gap = r => v ? max(0, r.left - a.right, a.left - r.right) : max(0, r.top - a.bottom, a.top - r.bottom); let best = -1, bd = Infinity;
  const look = f => L.forEach((r, i) => { if (r === a) return; const d = f(r); if (d < bd) { bd = d; best = i; } });
  look(r => { const d = (m(r) - m(a)) * s; return d < 6 || !v && gap(r) > 0 ? Infinity : d + gap(r) * 3 + abs(w(r) - w(a)) * .3; });
  if (best < 0 && free) look(r => { const d = (m(r) - m(a)) * s; return d < 6 ? Infinity : d + gap(r) * 2; });
  if (best < 0 && v && !held) look(r => { const d = (m(a) - m(r)) * s; return d < 6 ? Infinity : gap(r) * 3 + abs(w(r) - w(a)) * .3 - d; }); if (best < 0 && v && L.every(r => abs(m(r) - m(a)) < 6)) { const i = L.indexOf(a) + s, n = L.length; best = n < 2 || held && (i < 0 || i >= n) ? -1 : (i + n) % n; } return best;
}
export class Menu {
  constructor(ui, mode, leave) {
    this.ui = ui; this.mode = mode; this.leave = leave; this.was = {}; this.by = false; this.since = 0; this.pg = null;
    addEventListener('pointerdown', () => this.dark(), true); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && hypot(e.movementX, e.movementY) > 2) this.dark(); }, true);
  }
  get on() { return !!this.ui.pg && this.mode() !== 'load'; }
  get list() { return [...$(this.ui.pg).querySelectorAll('button,input')].filter(b => !b.disabled && b.offsetWidth); }
  // the mouse or a finger takes over: nothing stays lit, but the keys go on from the same button
  dark() { this.by = false; document.querySelector('.lit')?.classList.remove('lit'); }
  light(b) { document.querySelector('.lit')?.classList.remove('lit'); this.by = true; b.classList.add('lit'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); this.keep(b); }
  keep(b) { const L = this.list; this.was[this.ui.pg] = { b, t: b.textContent, i: L.indexOf(b), n: L.length }; }
  // where to begin on a page: where he was on it, also when it has been made anew meanwhile, else its main button
  first(L) { const q = this.was[this.ui.pg], P = $(this.ui.pg); return (q && (L.includes(q.b) ? q.b : q.t && L.find(b => b.textContent === q.t))) || P.querySelector('.here') || q && this.ui.pg !== 'title' && q.n === L.length && L[q.i] || P.querySelector('#sG .on') || (this.ui.pg === 'end' || this.ui.pg === 'saves') && P.querySelector('.go') || L[0]; }
  now(L) { const b = document.activeElement; return L.includes(b) ? b : null; }
  // every picture: a page that is new or made anew lights its button, if keys or pad are in use
  step() {
    const p = this.on ? this.ui.pg : null; if (p !== this.pg) { if (!this.pg) { this.since = performance.now(); this.was = {}; } this.pg = p; } if (!p || !this.by) return;
    const L = this.list, b = this.now(L); if (b) { if (!b.classList.contains('lit')) this.light(b); } else if (L.length) this.light(this.first(L));
  }
  move(d, held) {
    const L = this.list, b = this.now(L); if (!L.length) return; if (!b || !this.by) { this.light(b || this.first(L)); return; }
    if (d[0] && b.type === 'range') { b.value = +b.value + d[0] * b.step; b.dispatchEvent(new Event('input')); b.dispatchEvent(new Event('change')); return; }
    const R = L.map(x => x.getBoundingClientRect()), i = nearest(R[L.indexOf(b)], R, d, held, this.ui.pg === 'trip'); if (i >= 0) { this.light(L[i]); this.ui.snd('ui'); }
  }
  // a page that has only just come up in the middle of the game is not pressed by accident
  press() { if (performance.now() - this.since < 400) return; const L = this.list, b = this.now(L); if (!b || !this.by && !b.matches(':focus-visible')) { if (L.length) this.light(b || this.first(L)); return; } if (b.id === 'cin') $('cgo').click(); else if (b.tagName === 'BUTTON') { this.keep(b); b.click(); } }
  back() { const P = $(this.ui.pg), p = this.ui.pg, b = p === 'shop' ? $('sX') : p === 'bouts' || p === 'races' ? P.querySelector('.bX') : p === 'title' ? P.querySelector('.list button:last-child') : p === 'pause' || p === 'end' ? null : P.querySelector('.bt.go'); if (b) b.click(); else if (p === 'pause') this.leave(); }
  // true: the key was for the page
  key(e) {
    if (!this.on || e.ctrlKey || e.metaKey || e.altKey) return false; const d = WAY[e.code], type = e.target.type === 'text';
    if (d) { if (type && d[0]) return false; e.preventDefault(); this.move(d, e.repeat); return true; }
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (!e.repeat) { if (type) this.by = true; this.press(); } return true; }
    if (e.code === 'Escape' && this.mode() === 'title') { if (!e.repeat) this.back(); return true; }
    if (e.code === 'Tab') this.dark(); return false;
  }
  // `fresh`: the button that has just gone down
  pad(p, fresh) {
    if (fresh === 0) return this.press(); if (fresh === 1) return this.back();
    const i = [12, 13, 14, 15].find(i => p.buttons[i]?.pressed), [x, y] = p.axes, l = this.way ? .35 : .55, d = PAD[i] || (max(abs(x), abs(y)) < l ? null : abs(x) > abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]), n = performance.now(); let held = false;
    if (!d) { this.way = null; return; } if (this.way === d.join()) { if (n < this.next) return; this.next = n + 170; held = true; } else { this.way = d.join(); this.next = n + 420; } this.move(d, held);
  }
}
