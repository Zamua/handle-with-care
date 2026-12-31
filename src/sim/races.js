// Runs against the clock: the snow slopes of level 4, and whatever another place brings. Here are the clock, the gates in their order, time added for a fault, the record and the solder. Nothing is drawn, no page is needed; the pages are in src/races.js.
//
// A place takes part with `races` in its rules (G.rules.races):
//   at      { p: [x, y, z], r, say?, i? }, or a function of G that gives it or null: where he asks for the list
//   list    [{ id, name, goal, solder, line, mark?, tone? }], or a function of G: goal in seconds, solder once for beating it, line [[x, z], ...] is the way as seen from above, for the card, mark: 0 easy, 1 middling, 2 hard
//   start(G, race)           puts him at the start (H.put, on his board) and gives race.gates if there are any. Called again for every new try, so it first puts away what the last one left
//   step(G, race, dt, I)     every step while the clock runs, before he moves (optional). after(G, race, dt): the same after he has moved
//   roll(G, race, dt)       every step, also while it counts, for what moves by itself on the way (optional)
//   stop(G, race)            it is over or given up: take away what belongs to it. He himself is put back to where he asked
// and calls, whenever it is time:
//   race.penalty(sec, p)     a fault: time on top (p: where, a Vector3)
//   race.pass()              the next gate counts as passed. Not needed for gates with a place and a radius, those are looked after here
//   race.finish()            he is there. Passing the last gate does it too, unless race.open is set
//   race.fail()              this try is lost: it begins again from the start
// gates: [{ p: [x, y, z], r, yaw? }] only count in their order. One with a yaw is also where he comes back to after a fall.
import * as THREE from 'three'; const V3 = THREE.Vector3, { max, min, floor, hypot } = Math, a = new V3(), ab = new V3(), ap = new V3();
export const COUNT = 3, OUT = 1.5;      // the count before the start, and how long he rides on after the finish before the page comes
const num = (v, hi) => typeof v === 'number' && isFinite(v) && v > 0 ? min(hi, v) : 0, val = (v, G) => typeof v === 'function' ? v(G) : v;
// ---- the record in the save: { 'snow/s4': { t: best time, paid: 1 once the solder is his } }
export function racesFrom(raw) { const r = {}; if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const [k, o] of Object.entries(raw).slice(0, 80)) { const t = k.length < 40 && o && typeof o === 'object' ? num(o.t, 1e4) : 0; if (t) r[k] = o.paid ? { t, paid: 1 } : { t }; } return r; }
// two devices: the better time counts. Whether it is paid goes with the solder, which comes from `a`
export function racesMerge(a = {}, b = {}) { const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const t = min(a[k]?.t ?? 1e9, b[k]?.t ?? 1e9); r[k] = a[k]?.paid ? { t, paid: 1 } : { t }; } return r; }
export const coursesOf = G => val(G.rules?.races?.list, G) || [], keyOf = (G, c) => `${G.place}/${c.id}`, recordOf = (G, c) => G.races[keyOf(G, c)];
// what he sees is what counts: tenths of a second
export const tenths = t => floor(t * 10 + 1e-6) / 10;
// where he can ask for the list right now
export function spotOf(G) { const o = val(G.rules?.races?.at, G); if (!o) return null; const p = G.hero.pos; return hypot(p.x - o.p[0], p.z - o.p[2]) < (o.r || 2.4) && Math.abs(p.y - o.p[1]) < 1.8 ? { k: 'race', i: o.i || 'board', say: o.say || 'Race', p: a.clone().set(...o.p) } : null; }
export class Race {
  constructor(G, c) { this.G = G; this.c = c; this.key = keyOf(G, c); this.goal = c.goal; this.quiet0 = G.quiet; this.again(); }
  // from the start, also after a lost try
  again() { const { G } = this; this.t = 0; this.more = 0; this.n = 0; this.gates = []; this.marks = []; this.faults = 0; this.open = false; this.st = 'wait'; this.w = COUNT; this.res = null; this.out = 0; this.was = null; G.race = this; G.quiet = true; G.near = null; G.rules.races.start(G, this); for (const g of this.gates) g.at ??= new V3(...g.p); this.was = G.hero.pos.clone(); }
  // he stands still while it counts
  get wait() { return this.st === 'wait'; }
  get time() { return this.t + this.more; }
  get next() { return this.gates[this.n] || null; }
  count(dt) { this.G.rules.races.roll?.(this.G, this, dt); const k = Math.ceil(this.w); this.w -= dt; const m = Math.ceil(this.w); if (this.w <= 0) { this.st = 'run'; this.G.emit('racego', { race: this }); } else if (m !== k || !this.said) { this.said = true; this.G.emit('racecount', { n: m }); } }
  before(dt, I) { this.G.rules.races.roll?.(this.G, this, dt); if (this.st === 'run') this.G.rules.races.step?.(this.G, this, dt, I); }
  after(dt) {
    const { G } = this, H = G.hero; if (this.st === 'done') { this.out += dt; return; } this.t += dt; G.rules.races.after?.(G, this, dt); if (this.st !== 'run') return;
    // at full speed he goes a metre in a step: what counts is the way he came
    const g = this.next; if (g) { ab.subVectors(H.pos, this.was); ap.subVectors(g.at, this.was); const l = ab.lengthSq(), k = l > 0 ? max(0, min(1, ap.dot(ab) / l)) : 0; if (l < 400 && a.copy(this.was).addScaledVector(ab, k).distanceTo(g.at) < g.r) this.pass(); } this.was.copy(H.pos);
    const b = this.gates[this.n - 1]; if (b && b.yaw !== undefined && H.st !== 'ground') { H.safe.copy(b.at); H.safeYaw = b.yaw; }
  }
  pass() { if (this.st !== 'run' || this.n >= this.gates.length) return; const g = this.gates[this.n++]; this.marks.push(this.time); this.G.emit('racegate', { g, n: this.n, of: this.gates.length }); if (this.n === this.gates.length && !this.open) this.finish(); }
  penalty(sec, p = this.G.hero.pos) { if (this.st !== 'run') return; this.more += sec; this.faults++; this.G.emit('racefault', { sec, p }); }
  fail() { if (this.st === 'run') { this.st = 'lost'; this.G.emit('racelost', { race: this }); } }
  // the record and the solder at once, whatever comes after it
  finish() {
    if (this.st !== 'run') return; this.st = 'done'; const { G, c } = this, t = tenths(this.time), old = G.races[this.key], won = t <= c.goal, pay = won && !old?.paid ? c.solder : 0;
    this.res = { t, won, pay, was: old?.t, best: !old || t < old.t }; G.races[this.key] = { t: min(t || .1, old?.t ?? 1e9), ...(old?.paid || won ? { paid: 1 } : {}) }; G.solder += pay; G.emit('raceend', { race: this });
  }
  stop() { const { G } = this; if (G.race !== this) return; G.rules.races.stop?.(G, this); G.race = null; G.quiet = this.quiet0; }
}
