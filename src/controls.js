// What every key, pad button and touch button does, and the page where it is changed. All of it is kept on this device with the other settings (`set.keys`, `set.pad`, `set.touch`), and only what differs from the usual
const $ = i => document.getElementById(i), { min, max, round, hypot } = Math, el = (t, c = '', h = '') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; };
// id, name, usual keys, usual pad buttons. An id is what src/input.js listens for
export const ACTS = [
  ['u', 'Forward', ['KeyW', 'ArrowUp']], ['d', 'Back', ['KeyS', 'ArrowDown']], ['l', 'Left', ['KeyA', 'ArrowLeft']], ['r', 'Right', ['KeyD', 'ArrowRight']],
  ['jump', 'Jump', ['Space'], [0]], ['c', 'Duck, drift, brake', ['ShiftLeft', 'KeyC'], [1, 6]], ['use', 'Use, swing', ['KeyE']], ['m', 'Wrench', ['KeyF', 'Mouse1'], [2]], ['thr', 'Throw wrench', ['KeyR']],
  ['fire', 'Fire, go', ['Mouse0', 'KeyX'], [7, 5]], ['w', 'Weapons', ['Tab'], [3]], ['last', 'Last weapon', ['KeyQ']], ['ride', 'Board', ['KeyV'], [12]], ['pause', 'Pause', ['KeyP'], [9]]
];
const PADNAME = { m: 'Wrench, use' }, BY = Object.fromEntries(ACTS.map(a => [a[0], a])), usual = (id, pad) => BY[id][pad ? 3 : 2] || [];
// both keys of a pair are one
export const same = c => c.replace(/^(Shift|Alt)Right$/, '$1Left');
// what a browser or the game itself needs: Ctrl with W would close the page
const TAKEN = /^(Escape|Enter|Meta|OS|Control|ContextMenu|F\d+$|CapsLock|Unidentified|$)/;
const WORD = { Mouse0: 'Click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Shift', AltLeft: 'Alt', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: '\'', Backquote: '`', Comma: ',', Period: '.', Slash: '/', IntlBackslash: '<' };
const XB = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L stick', 'R stick', '↑', '↓', '←', '→'], PS = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', '↑', '↓', '←', '→'];
// the touch buttons: name, how wide, and where the middle lies, counted from the corner of the safe area
const TB = { bF: ['Fire, go', 94, 129, 77], bJ: ['Jump', 82, 39, 135], bM: ['Wrench', 74, 37, 47], bC: ['Duck, drift, brake', 60, 213, 62], bW: ['Weapons', 70, 121, 167], bR: ['Board', 58, 48, 209] };
const num = (v, a, b) => typeof v === 'number' && isFinite(v) ? max(a, min(b, v)) : null;
export class Controls {
  constructor(I, ui, set, keep, snd) {
    this.I = I; this.ui = ui; this.set = set; this.keep = keep; this.snd = snd; this.ear = null; this.sel = null; this.read(); I.binds = this; this.lay();
    addEventListener('resize', () => this.lay()); navigator.keyboard?.getLayoutMap?.().then(m => { this.names = m; }).catch(() => { });
    const was = I.onKind; I.onKind = k => { was?.(k); if (ui.pg === 'keys' && !this.ear) this.draw(k === 'touch' ? 'touch' : k); };
    for (const id in TB) this.drag($(id), id); $('keys').addEventListener('pointerdown', e => { if (e.target === $('keys') && this.kind === 'touch' && this.size) { this.pick(null); this.size.word.textContent = 'Size'; } });
  }
  // what is kept may come from an older game: anything odd is left out
  read() {
    const L = (kept, pad) => Object.fromEntries(ACTS.filter(a => a[pad ? 3 : 2]).map(([id]) => { const w = kept?.[id]; return [id, Array.isArray(w) && w.length && w.every(x => pad ? Number.isInteger(x) && x >= 0 && x < 17 : typeof x === 'string' && !TAKEN.test(x)) ? w.slice(0, 2) : [...usual(id, pad)]]; }));
    this.keys = L(this.set.keys, false); this.pad = L(this.set.pad, true); const t = this.set.touch || {}; this.left = !!t.left; this.at = {}; for (const id in TB) { const q = t.b?.[id], x = num(q?.x, 0, 4000), y = num(q?.y, 0, 4000), s = num(q?.s, .6, 1.7); if (x !== null && y !== null && s !== null) this.at[id] = { x, y, s }; }
    // kept by an older game: a usual button that he has given to something else stays there, and Duck, which moved up when the aim button went (2026-12-28), stays below where his own button is in its way
    for (const [M, kept] of [[this.keys, this.set.keys], [this.pad, this.set.pad]]) for (const id in M) if (!kept?.[id]) { const own = M[id].filter(c => !Object.keys(M).some(o => o !== id && kept?.[o] && M[o].includes(c))); if (own.length) M[id] = own; }
    { const c = TB.bC; if (!this.at.bC && Object.entries(this.at).some(([id, q]) => hypot(q.x - c[2], q.y - c[3]) < (TB[id][1] * q.s + c[1]) / 2 - 7)) this.at.bC = { x: 214, y: 38, s: 1 }; }
    this.map = {}; for (const id in this.keys) for (const c of this.keys[id]) this.map[c] = id;
  }
  write() { const diff = (now, pad) => Object.fromEntries(Object.entries(now).filter(([id, w]) => w.join() !== usual(id, pad).join())); this.set.keys = diff(this.keys, false); this.set.pad = diff(this.pad, true); this.set.touch = { left: this.left, b: this.at }; this.keep(); this.read(); }
  // ---- names, for this page and for every hint on the screen
  word(c) { return WORD[c] || (/^Key|^Digit/.test(c) ? (this.names?.get(c) || c.replace(/^Key|^Digit/, '')).toUpperCase() : c.replace(/^Numpad/, 'Num ')); }
  button(i) { const g = [...(navigator.getGamepads?.() || [])].find(g => g?.connected); return (/054c|playstation|dualsense|dualshock|^wireless controller/i.test(g?.id || '') ? PS : XB)[i] ?? 'Button ' + (i + 1); }
  // {jump} in a hint becomes the key that does it now
  hint(t) { const pad = this.I.kind0 === 'pad', one = id => { if (id === 'move') return pad ? 'Left stick' : ['u', 'l', 'd', 'r'].map(k => this.word(this.keys[k][0])).join(' '); if (!pad) return this.word(this.keys[id][0]); return this.button(this.pad[{ use: 'm', thr: 'm' }[id] || id]?.[0]); }; return t.replace(/\{(\w+)\}/g, (_, id) => one(id)); }
  // ---- a new key. Answers true when it was taken
  put(id, n, c, pad) {
    const M = pad ? this.pad : this.keys, was = M[id][n], other = Object.keys(M).find(k => M[k].includes(c));
    if (other === id) { if (was !== c && was !== undefined) { M[id].reverse(); this.write(); } return true; }
    if (other) { const i = M[other].indexOf(c); if (was !== undefined) M[other][i] = was; else if (M[other].length > 1) M[other].splice(i, 1); else { this.no(other); return false; } }
    M[id][n] = c; this.write(); return true;
  }
  no(id) { this.snd('no'); const r = $('keys').querySelector(`[data-id="${id}"]`); if (r) { r.classList.remove('no'); void r.offsetWidth; r.classList.add('no'); } }
  hear(id, n, pad) {
    this.deaf(); this.snd('ui'); const b = $('keys').querySelector(`[data-id="${id}"]`).querySelectorAll('.ky')[n]; b.classList.add('ear'); b.textContent = '...';
    this.ear = c => { if (c === null || !pad && typeof c === 'number') { this.deaf(); this.draw(this.kind); return; } if (pad !== (typeof c === 'number')) return; if (!pad) { c = same(c); if (TAKEN.test(c)) { this.no(id); return; } } if (this.put(id, n, c, pad)) { this.deaf(); this.snd('fit'); this.draw(this.kind); } };
  }
  deaf() { this.ear = null; }
  // ---- the touch buttons
  safe() { let p = this.probe; if (!p) { p = this.probe = el('div'); p.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;left:var(--l);right:var(--r);top:var(--t);bottom:calc(var(--b0) + var(--x))'; document.body.append(p); } return p.getBoundingClientRect(); }
  spot(id) { const [, w, x, y] = TB[id], q = this.at[id] || { x, y, s: 1 }, S = this.safe(), r = w * q.s / 2; return { s: q.s, r, x: max(min(r, x) - 2, min(S.width - r, q.x)), y: max(r - 2, min(S.height - r, q.y)) }; }
  lay() {
    document.body.classList.toggle('lefty', this.left); const plain = !this.left && !Object.keys(this.at).length;
    for (const id in TB) { const b = $(id), st = b.style; if (plain) { st.left = st.right = st.bottom = st.scale = ''; continue; } const q = this.spot(id), w = TB[id][1], side = `calc(var(--${this.left ? 'l' : 'r'}) + ${(q.x - w / 2).toFixed(1)}px)`; st.left = this.left ? side : 'auto'; st.right = this.left ? 'auto' : side; st.bottom = `calc(var(--b) + ${(q.y - w / 2).toFixed(1)}px)`; st.scale = q.s === 1 ? '' : q.s; }
  }
  // a button pushed onto another slides off it. False when there is no room for it
  room(id, q) {
    const S = this.safe(), r = TB[id][1] * q.s / 2; for (let i = 0; i < 24; i++) { let hit = false; for (const o in TB) if (o !== id) { const p = this.spot(o), dx = q.x - p.x, dy = q.y - p.y, d = hypot(dx, dy) || 1, over = r + p.r - 7 - d; if (over > .5) { hit = true; q.x += dx / d * over; q.y += dy / d * over; } } q.x = max(r, min(S.width - r, q.x)); q.y = max(r, min(S.height - r, q.y)); if (!hit) return true; } return false;
  }
  drag(b, id) {
    let from = null; const live = () => this.ui.pg === 'keys' && this.kind === 'touch';
    b.addEventListener('pointerdown', e => { if (!live()) return; e.preventDefault(); b.setPointerCapture?.(e.pointerId); this.pick(id); const q = this.spot(id); from = { x: e.clientX, y: e.clientY, q, old: this.at[id] }; });
    b.addEventListener('pointermove', e => { if (!from) return; const dx = (e.clientX - from.x) * (this.left ? 1 : -1), dy = from.y - e.clientY; if (!from.go && hypot(dx, dy) < 5) return; from.go = true; const S = this.safe(), r = from.q.r; this.at[id] = { x: max(r, min(S.width - r, from.q.x + dx)), y: max(r, min(S.height - r, from.q.y + dy)), s: from.q.s }; this.lay(); });
    const up = () => { if (!from) return; const f = from; from = null; if (!f.go) return; if (this.room(id, this.at[id])) { this.write(); this.snd('ui'); } else { if (f.old) this.at[id] = f.old; else delete this.at[id]; this.snd('no'); } this.lay(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  }
  pick(id) { this.sel = id; for (const k in TB) $(k).classList.toggle('pick', k === id); const i = this.size; if (i && id) { i.value = this.spot(id).s; i.fill(); i.word.textContent = TB[id][0] + ' size'; } }
  // ---- the page
  open(back) { this.back = back; this.sel = null; const k = this.I.kind0; this.ui.page('keys'); this.draw(k === 'touch' || k === 'pad' ? k : k || matchMedia('(pointer:coarse)').matches ? k || 'touch' : 'key'); }
  close() { this.deaf(); document.body.classList.remove('lay'); this.pick(null); this.size = null; }
  slider(t, v, lo, hi, f) { const l = el('label'), n = el('span'), i = el('input'); n.textContent = t; i.type = 'range'; i.min = lo; i.max = hi; i.step = .05; i.value = v; i.word = n; i.fill = () => i.style.setProperty('--v', (i.value - lo) / (hi - lo) * 100); i.fill(); i.oninput = () => { i.fill(); f(+i.value); }; l.append(n, i); l.i = i; return l; }
  pair(t, O, now, f) { const l = el('label'), n = el('span'), g = el('div', 'sg'); n.textContent = t; for (const [w, x] of O) { const b = el('button', x === now ? 'on' : ''); b.textContent = w; b.onclick = () => { this.snd('ui'); for (const c of g.children) c.classList.toggle('on', c === b); f(x); }; g.append(b); } l.append(n, g); return l; }
  draw(kind) {
    this.deaf(); this.kind = kind; const P = $('keys'), X = P.querySelector('.bx'), pad = kind === 'pad', touch = kind === 'touch', set = this.set, there = [...(navigator.getGamepads?.() || [])].some(g => g?.connected), old = X.querySelector('.rows')?.scrollTop || 0; X.replaceChildren(el('h2', 'tp', 'Controls')); P.className = 'ov pg on ' + kind; document.body.classList.toggle('lay', touch); this.size = null;
    const look = el('div', 'look'); look.append(this.slider('Look speed', set.sens, .4, 2, v => { set.sens = v; this.keep(); }), this.pair('Up and down', [['Normal', false], ['Flipped', true]], !!set.inv, v => { set.inv = v; this.keep(); }));
    if (there || pad) { const hand = this.I.touch || matchMedia('(pointer:coarse)').matches ? ['Touch', 'touch'] : ['Keys', 'key'], g = this.pair('', [hand, ['Gamepad', 'pad']], pad ? 'pad' : hand[1], v => this.draw(v)); g.className = 'tabs'; X.append(g); }
    if (touch) {
      look.append(this.pair('Buttons', [['Left', true], ['Right', false]], this.left, v => { this.left = v; this.write(); this.lay(); this.draw('touch'); }));
      // one button, or with none chosen all of them together, the gaps between them growing with them
      const all = Object.keys(TB), base = Object.fromEntries(all.map(id => [id, this.spot(id)])), was = { ...this.at }, l = this.slider('Size', 1, .7, 1.6, v => {
        if (this.sel) { const id = this.sel, q = this.spot(id), n = { x: q.x, y: q.y, s: v }, old = this.at[id]; this.at[id] = n; if (!this.room(id, n)) { if (old) this.at[id] = old; else delete this.at[id]; l.i.value = q.s; l.i.fill(); } }
        else for (const id of all) { const q = base[id], s = max(.6, min(1.7, q.s * v)); this.at[id] = { x: q.x * s / q.s, y: q.y * s / q.s, s }; } this.lay();
      }); l.i.onchange = () => { if (!this.sel && !all.every(id => { const q = this.spot(id); this.at[id] = { x: q.x, y: q.y, s: q.s }; return this.room(id, this.at[id]); })) { this.at = was; this.snd('no'); } this.write(); this.lay(); if (!this.sel) this.draw('touch'); }; this.size = l.i; look.append(l);
      const i = $('bW').firstElementChild; if (!i.style.cssText) i.style.cssText = this.ui.gun0; for (const id in TB) $(id).dataset.n = TB[id][0]; this.pick(this.sel);
    } else {
      const R = el('div', 'rows'), row = (id, name, W, fixed) => { const r = el('div', 'kr', `<span>${name}</span>`); if (id) r.dataset.id = id; W.forEach((w, n) => { const b = el(fixed?.[n] ? 'k' : 'button', fixed?.[n] ? 'still' : 'ky' + (w ? '' : ' free')); b.textContent = w || '+'; if (!fixed?.[n]) { b.setAttribute('aria-label', name); b.onclick = () => this.hear(id, n, pad); } r.append(b); }); R.append(r); };
      if (pad) { row(null, 'Run', ['Left stick'], [1]); row(null, 'Look', ['Right stick'], [1]); }
      for (const [id, name, , pb] of ACTS) { if (pad && !pb) continue; const L = (pad ? this.pad : this.keys)[id].map(c => pad ? this.button(c) : this.word(c)); if (id === 'pause' && !pad) { row(id, name, [L[0], 'Esc'], [0, 1]); continue; } if (L.length < 2) L.push(''); row(id, pad && PADNAME[id] || name, L); }
      if (!pad) { row(null, 'Next weapon', ['Wheel'], [1]); row(null, 'Pick weapon', ['1 - 0'], [1]); } X.append(R); R.scrollTop = old;
    }
    X.append(look); const F = el('div', 'foot'), b = (t, c, f) => { const q = el('button', c); q.textContent = t; q.onclick = f; F.append(q); };
    b('Reset', 'bt', () => { this.snd('ui'); if (touch) { this.at = {}; this.left = false; this.sel = null; } else if (pad) this.pad = {}; else this.keys = {}; for (const [id, , k, p] of ACTS) { this.keys[id] ??= [...k]; if (p) this.pad[id] ??= [...p]; } set.sens = 1; set.inv = false; this.write(); this.lay(); this.draw(kind); });
    b('Done', 'bt go', () => { this.snd('ui'); this.close(); this.back === 'title' ? this.ui.page('title') : this.ui.page('pause'); }); X.append(F);
  }
}
