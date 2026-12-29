// The loading bar. Fetching the files is only its first part; then comes work that stops the page for seconds, and nothing the page itself moves would go on. So for that time the browser gets a movement of its own, as long as the same work took here the last time, and it only gets slower if it lasts longer
const KEY = 'hob.wait', { min, max } = Math, round = x => Math.round(x * 100) / 100, pos = k => `translateX(${(k - 1) * 100}%)`;
export class LoadBar {
  constructor(slot) { this.el = slot.querySelector('b'); try { this.was = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { this.was = {}; } this.k = 0; }
  // all: bytes to come, kind: the first load of the page or the way to another place, which take differently long
  start(all, kind) { const w = this.was[kind]; this.kind = kind; this.all = all; this.got = 0; this.t = performance.now(); this.busy = false; this.steps = []; this.share = w ? min(.85, max(.15, w[0] / (w[0] + w[1]))) : kind === 'start' ? .8 : .5; /* the very first time everything has to come over the network */ this.move(0, 0); }
  move(k, secs) { this.run?.cancel(); this.run = null; this.k = k; this.el.style.transition = secs ? `transform ${secs}s` : 'none'; this.el.style.transform = pos(k); }
  on(n) { if (this.busy) return; this.got += n; const k = min(1, this.got / this.all) * this.share; if (k - this.k > .004) this.move(k, .25); }
  // the files are here. Two pictures' time, so that the movement has begun before the page stops
  async work() {
    if (this.busy) return; this.busy = true; this.t1 = performance.now(); const w = max(1, this.was[this.kind]?.[1] || 8), a = this.share, at = a + (.985 - a) * .85; this.move(a, 0);
    this.run = this.el.animate([{ transform: pos(a), offset: 0 }, { transform: pos(at), offset: .3 }, { transform: pos(.985), offset: 1 }], { duration: w * 1100 / .3, fill: 'forwards' });
    await new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r(); })); });
  }
  // a part of the work is done: how long it took, for the table of Measure
  step(name) { if (this.steps) { const t = performance.now(); this.steps.push([name, round((t - (this.t2 || this.t1 || this.t)) / 1000)]); this.t2 = t; } }
  end() { const t = performance.now(), w = [round((this.t1 - this.t) / 1000), round((t - this.t1) / 1000), this.steps]; this.t2 = 0; this.steps = null; this.move(1, .15); this.was = { ...this.was, [this.kind]: w }; try { localStorage.setItem(KEY, JSON.stringify(this.was)); } catch { } }
  // for the table of Measure: files, then work, and the two longest parts of it
  text() { const w = this.was[this.kind]; return w ? `loading ${w[0].toFixed(1)} + ${w[1].toFixed(1)} s: ${[...w[2] || []].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([n, s]) => `${n} ${s.toFixed(1)}`).join(', ')}` : ''; }
}
