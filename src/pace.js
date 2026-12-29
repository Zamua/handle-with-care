// "Auto": holds the picture smooth without anybody seeing how. First a few points less, at once and in small steps; only if that is not enough a simpler picture. What a machine could do is remembered
// A kind of picture somebody chose himself stays that kind: only its points give way, while it has to be, and further on a phone, whose points nobody can count (render.js draws the lines sharp again). How many were right is remembered too, so that the next evening doesn't begin with a stumble
const LV = ['least', 'low', 'mid', 'high'], LOW = .78, STEP = .92, { min, max, sqrt } = Math;
export class Pace {
  constructor(phone, points, kept = localStorage) { this.top = phone ? 2 : 3; this.kept = kept; this.points = points; this.lv = min(this.top, max(0, +(kept.getItem('hob.lv') ?? (phone ? 1 : 2)) || 0)); this.scale = 1; this.fps = 60; this.slow = this.fast = this.fails = this.rest = 0; this.hold = 3; this.up = 1e9; this.from = 0; this.lv0 = 0; this.idle = 40; this.phone = phone; this.own = null; this.trial = 0; }
  get name() { return LV[this.lv]; }
  to(lv) { this.scale = min(1, max(LOW, this.scale * Math.sqrt(this.points[LV[this.lv]] / this.points[LV[lv]]))); this.lv = lv; this.kept.setItem('hob.lv', lv); this.rest = 1.5; this.from = 0; return 'lv'; }
  // a kind chosen by hand (null: Auto). Begins with the points that were right last time
  chosen(q) { q = q === 'auto' ? null : q; if (q === this.own) return; this.own = q; this.from = this.trial = 0; this.hold = 3; this.rest = 1.5; this.scale = q ? max(this.low, min(1, +(this.kept.getItem('hob.pt.' + q)) || (this.phone && q === 'high' ? .85 : 1))) : 1; }
  get low() { return this.own && this.phone ? { high: .68, mid: .74 }[this.own] || LOW : LOW; }
  keep() { if (this.own) this.kept.setItem('hob.pt.' + this.own, this.scale.toFixed(3)); return 'scale'; }
  // only the points of a chosen kind. How far down at once follows from how late the pictures come, or it would take several steps, each with new pictures on the card
  points_() {
    const low = this.own === 'high' && this.phone && this.fps > 46 ? .85 : this.low;   // below 85 % one begins to see it: only where it would stutter otherwise
    // were all the points back for nothing? They stay only if it is no slower with them
    if (this.trial) { const t = this.trial; this.trial = 0; if (this.fps < 27) { this.scale = t; this.from = 0; this.rest = 90; return this.keep(); } this.rest = this.idle *= 3; return; }
    if (this.fps < 54) {
      this.fast = 0; if ((this.slow += this.dt) < .5) return; this.slow = 0; this.from ||= this.fps;
      if (this.scale > low + .005) { if (this.up < 6) this.hold = min(120, this.hold * 2.5); this.scale = max(low, this.scale * max(.8, min(.94, sqrt(this.fps / 60)))); this.rest = .8; return this.keep(); }
      // at the end of it, and nothing gained: perhaps the machine is saving power and shows 30 whatever is drawn. All points back for a try
      if (this.fps > 28 && this.fps < 32 && this.fps < this.from * 1.06) { this.trial = this.scale; this.scale = 1; this.from = 0; this.rest = 1.5; return 'scale'; } this.rest = 3; return;
    }
    this.slow = max(0, this.slow - this.dt * .5); if (this.fps < 58) { this.fast = 0; return; } this.from = 0;
    if (this.scale < 1 && (this.fast += this.dt) > this.hold) { this.fast = 0; this.up = 0; this.scale = min(1, this.scale / .94); this.rest = .8; return this.keep(); }
  }
  // what changed, if anything: 'lv' the kind of picture, 'scale' only its points
  step(dt, auto) {
    if (dt > .3) return; this.fps += (1 / max(dt, .004) - this.fps) * min(.12, dt * 2.6); if (!auto && !this.own) return; this.up += dt; if ((this.rest -= dt) > 0) return; if (!auto) { this.dt = dt; return this.points_(); }
    if (this.fps < 53) {
      this.fast = 0; if ((this.slow += dt) < (this.scale > LOW ? .6 : 1.8)) return; this.slow = 0; if (!this.from) { this.from = this.fps; this.lv0 = this.lv; }
      if (this.scale > LOW) { if (this.up < 6) this.hold = min(90, this.hold * 2.5); this.scale = max(LOW, this.scale * STEP); this.rest = .7; return 'scale'; }
      // neither fewer points nor a simpler picture did anything, and it stands still at 30: the machine is saving power and shows no more. Back to the good picture, for longer every time
      if (this.fps > 28 && this.fps < 32 && this.fps < this.from * 1.06 && (this.lv < this.lv0 || !this.lv)) { const lv = this.lv0; this.to(lv); this.scale = 1; this.fails--; this.rest = this.idle *= 3; return 'lv'; }
      if (this.fps < 48 && this.lv) { const f = this.from; this.fails++; this.to(this.lv - 1); this.from = f; return 'lv'; } this.rest = 3; return;
    }
    this.slow = max(0, this.slow - dt); if (this.fps < 57.5) { this.fast = 0; return; } this.from = 0; this.fast += dt;
    if (this.scale < 1) { if (this.fast > this.hold) { this.fast = 0; this.up = 0; this.scale = min(1, this.scale / STEP); this.rest = .7; return 'scale'; } } else if (this.fast > 9 && this.fails < 2 && this.lv < this.top) { this.fast = 0; this.up = 0; return this.to(this.lv + 1); }
  }
}
// the slowest pictures so far and where they were (settings: Show speed). In brackets what the page itself took of it, x how often there, + how many shaders were made
export class Slowest {
  constructor(el) { this.el = el; this.L = []; this.t = 0; this.mean = 16; this.own = 0; }
  // ms from picture to picture, js of it in the page. mean, own: both as they usually are
  step(ms, js, now, where) { this.own += (min(js, 60) - this.own) * .03; this.mean += (min(ms, 60) - this.mean) * .03; if (ms > 24 && ms > this.mean * 1.45 && ms < 3000) { const w = where(), o = this.L.find(l => l.w === w), n = (o?.n || 0) + 1; if (o) this.L.splice(this.L.indexOf(o), 1); const top = o && o.ms > ms ? o : { ms, js, w }; top.n = n; this.L.push(top); this.L.sort((a, b) => b.ms - a.ms); this.L.length = min(this.L.length, 8); } if (now - this.t < 250) return; this.t = now; return true; }
  show(head, on = true) { this.el.textContent = !on ? '' : [head, ...this.L.map(l => `${l.ms.toFixed(0)} ms (${l.js.toFixed(0)}) ${l.w}${l.n > 1 ? ' x' + l.n : ''}`)].join('\n'); }
}
