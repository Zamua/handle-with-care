// Where the goal is (places/goals.js): a marker that floats over it with the distance. The map is in map.js, how it stays on its spot in pin.js.
// It is there as long as there is somewhere to go. Only against a boss it comes for a few seconds, and when nothing he does has helped for a while, and stays until something does
import { goalOf } from './places/goals.js'; import { Pin, free } from './pin.js';
const { max, hypot, round } = Math, LONG = 7, STUCK = 14, far = (a, b) => hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export class GoalMark {
  constructor(v) { this.v = v; this.pin = new Pin; this.t = this.ask = this.idle = this.back = this.moves = 0; this.key = this.done = null; this.e = document.getElementById('gm'); this.arrow = this.e.firstChild; this.text = this.e.lastChild; }
  reset() { this.t = this.ask = this.idle = this.back = this.moves = 0; this.g = this.key = this.done = null; this.pin.hide(); }
  see(k) { if (k !== this.on) { this.on = k; this.e.classList.toggle('on', !!k); } if (!k) this.pin.hide(); }
  show(t = LONG) { this.t = max(this.t, t); this.ask = 0; }
  // the goal of this moment. One spot back on the same way only counts when it stays so for a while, or the marker hops to and fro where two parts of the way pass each other
  find(G, dt) {
    const n = goalOf(G), o = this.g; if (o && n && !n.tip && !o.tip && !G.fight && n.i === o.i && o.at && n.at && parseInt(n.way) < parseInt(o.way) && (this.back += dt) < 1.5) return o; this.back = 0;
    const d = o?.at && n?.at && n.way === o.way ? far(n.at, o.at) : 0; this.moves = d > .002 && d < 4 ? .6 : this.moves - dt; return this.g = n;
  }
  // it would stand on a boss's chest or face, and that is where one sees what comes. Then only when he is stuck
  onBoss(G, p) { return !!G.fight?.boss && G.foes.some(f => f.k.boss && !f.dead && hypot(f.pos.x - p.x, f.pos.z - p.z) < f.k.r + 1.2 && p.y > f.pos.y - 1.5 && p.y < f.pos.y + (f.k.h || 4) + 1.5); }
  // on: whether he is playing. busy: the place shows its own signs (the city), or nothing should be over the picture now
  // note: the message on the screen (its width and lower edge). The marker lets it shine through
  step(dt, note, G, cam, w, h, on, busy) {
    if (on) { this.t -= dt; this.idle += dt; } this.gap = (this.gap || 0) + dt;
    if ((this.ask -= dt) <= 0) {
      const g = this.find(G, this.gap); this.gap = 0; this.ask = this.moves > 0 ? 0 : .25;   // what moves is asked for every picture, or the marker would follow it in jerks
      if (g) { const key = g.over ? 'over' : g.i + '|' + g.steps.filter(s => s.ok && !s.tip).length + '|' + (g.way ?? ''); if (key !== this.key) { this.key = key; if (!g.over) this.show(); this.ask = 0; }
        // a boss: has anything changed since
        const T = g.tip; if (!T) { this.idle = 0; this.done = null; } else { const d = this.done; if (!d || T.n !== d.n || T.hp < d.hp - 1) { this.done = { n: T.n, hp: T.hp }; this.idle = 0; } } }
    }
    // the words over a thing stand where the marker would be
    const g = this.g, p = g?.at, H = G.hero.pos, d = p && far(p, H), said = p && G.near && d < 6 && (!G.near.p || far(G.near.p, p) < 3); if (!(on && !busy && p && !G.hero.lock && !G.hero.dead && !said && !(!g.tip && G.fight && G.foes.some(f => f.k.chief && !f.dead && f.zone === G.fight)) /* a boss in a fight of another kind: it would hide his face, and that is where one sees what comes */ && (g.tip && (this.idle > STUCK || g.stay) || !this.onBoss(G, p) && (!g.tip || this.t > 0)))) return this.see(0);
    this.see(1); const bar = (this.boss ??= document.getElementById('boss')).classList.contains('on'), F = free(w, h); if (bar) F.top = 98; const q = this.pin.step(dt, cam, this.v.set(p.x, p.y + (g.tip ? .3 : 2.4), p.z), w, h, F);
    this.e.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; if (q.a !== this.a) { this.a = q.a; this.arrow.style.setProperty('--a', q.a + 'deg'); } if (q.side !== this.side) { this.side = q.side; this.e.classList.toggle('r', q.side > 0); this.e.classList.toggle('l', q.side < 0); }
    // over a message, or over a round button he has to see and hit, it is only a shade
    const dim = !!note && Math.abs(q.x - w / 2) < note.w / 2 + 44 && q.y - 60 < note.b || !q.side && d < 19 && !!G.knocks?.some(o => (!o.done || G.time - o.at < .6 /* just hit */) && far(o.p, p) < 1.5 /* some move */); if (dim !== this.dim) { this.dim = dim; this.e.classList.toggle('dim', dim); }
    const t = d < 3 ? '' : round(d) + ' m'; if (t !== this.said) this.text.textContent = this.said = t;
  }
}
