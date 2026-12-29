// What is said while he plays, and when. A line comes only while its moment lasts: what it talks about is near, in the picture and still ahead of him, and nothing more urgent goes on. The moments: src/places/when.js. No page in here, dev/moments.mjs tests it
const { hypot, abs } = Math;
export const PATIENCE = 9, STUCK = 20, LEFT = 8, NEAR_FOE = 16;
// a fight, or a robot close by that is awake
export const danger = G => !!G.fight || G.foes.some(f => !f.dead && !f.gone && f.st !== 'sleep' && abs(f.pos.y - G.hero.pos.y) < 8 && hypot(f.pos.x - G.hero.pos.x, f.pos.z - G.hero.pos.z) < NEAR_FOE);
// 'now', 'later' (it may still come), 'never' (its thing is done or behind him). p, r: where the talk begins; a queued one is let go when he has left that spot
export function fits(G, id, p, r = 6) {
  const W = G.when?.[id]; if (G.only && !id.startsWith(G.only)) return 'later'; if (!W) return 'now'; if (W.over?.(G)) return 'never'; if (G.hero.dead || G.hero.lost) return 'later';
  if (!W.war && danger(G) || W.ok && !W.ok(G) || p && p.distanceTo(G.hero.pos) > (W.far ?? r + LEFT)) return 'later';
  if (W.see) { const q = typeof W.see === 'function' ? W.see(G) : G.hero.pos.clone().fromArray(W.see); if (!q || G.sees && !G.sees(q)) return 'later'; } return 'now';
}
// is he looking towards q? Left and right it must be in the picture, but it may be a little above it, like a ring over his head: the line makes him look up. cam: the camera, q: a point that is changed
export const ahead = (cam, q) => { cam.updateMatrixWorld(); q.applyMatrix4(cam.matrixWorldInverse); return q.z < 0 && abs(q.x) < hypot(q.y, q.z) * .92 / cam.projectionMatrix.elements[0] && Math.atan2(abs(q.y), -q.z) < 1; };
export class Chat {
  // o: line(who, text) shows one and gives back the seconds it stands after its last word, typing(dt) goes on with it, hush() clears it, prep(lines), of(id): the lines of a talk, help: ids only for one who is stuck, small: ids only for a quiet moment
  constructor(o) { this.o = o; this.clear(); }
  clear() { this.q = []; this.next = []; this.help = null; this.cur = null; this.id = null; this.t = 0; this.wait = 0; this.on = false; }
  get busy() { return this.on || this.q.length > 0; }
  // never begun, so it was not said: its moment may come again
  drop(G, n) { if (n && !this.o.help.has(n.id)) { G.said.delete(n.id); G.said.delete('t:' + n.id); } }
  // a scene begins: what was waiting is let go. Gives back what was being said
  cut(G) { const h = this.q.length || this.on ? { id: this.id, q: this.on && this.cur ? [this.cur, ...this.q] : this.q.slice() } : null; for (const n of this.next) this.drop(G, n); this.clear(); return h; }
  resume(G, h) { if (!h?.q.length || fits(G, h.id) !== 'now') return; this.id = h.id; this.q = h.q.concat(this.q); this.wait = .5; }
  start(id, L) { this.id = id; this.q = L.map(x => x.slice()); this.o.prep(L); this.wait = .25; this.on = false; }
  // s: the spot in the place where it begins, if it has one
  say(G, T, id, force, s) {
    const L = this.o.of(id); if (!L) return; if (force) { for (const n of this.next) this.drop(G, n); this.next = []; this.help = null; return this.start(id, L); } const p = (s?.p || G.hero.pos).clone(), r = s ? s.r : 14, W = G.when?.[id];
    if (this.o.help.has(id)) { this.help = { id, p, r: s ? s.r : 6, t: 0 }; return; }
    const f = fits(G, id, p, r); if (f === 'never') return; if (!this.busy && f === 'now') return this.start(id, L); if (this.o.small.has(id)) return this.drop(G, { id }); this.next.push({ id, p, r, till: T + (W?.wait ?? PATIENCE) });
  }
  step(G, T, dt) {
    // help: only the seconds count in which it would be of use to him
    const N = this.help; if (N) { const f = fits(G, N.id, N.p, N.r); if (f === 'never' || N.p.distanceTo(G.hero.pos) > N.r + LEFT) this.help = null; else if (f === 'now' && (N.t += dt) > STUCK && !this.busy) { this.help = null; this.start(N.id, this.o.of(N.id)); } }
    // somewhere only one kind of talk counts (G.only): whoever still speaks of other things stops
    if (G.only && this.id && (this.on || this.q.length) && !this.id.startsWith(G.only)) { this.q = []; this.on = false; this.cur = null; this.o.hush(); }
    const typing = this.o.typing(dt); if (this.next.length) this.next = this.next.filter(n => { const gone = T > n.till || fits(G, n.id, n.p, n.r) === 'never'; if (gone) this.drop(G, n); return !gone; });
    // a fight has begun: whoever speaks ends his sentence, the rest is for quieter times
    if (this.q.length && this.cur && G.fight && G.when?.[this.id] && !G.when[this.id].war) this.q = [];
    if (this.on) { if (!typing && (this.t -= dt) <= 0) { this.on = false; this.wait = .12; if (!this.q.length) { this.cur = null; this.o.hush(); } } return typing; }
    if (!this.q.length) { const i = this.next.findIndex(n => fits(G, n.id, n.p, n.r) === 'now'); if (i >= 0) { const [n] = this.next.splice(i, 1); this.start(n.id, this.o.of(n.id)); this.wait = .6; } return typing; }
    // between the asking and the first word something may have come up
    if ((this.wait -= dt) > 0) return typing; const [w, t] = this.cur = this.q.shift(); this.t = this.o.line(w, t); this.on = true; return typing;
  }
}
