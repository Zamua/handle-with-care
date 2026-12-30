// Where the goal is (places/goals.js): a marker that floats over it with the distance. The map is in map.js.
// The marker comes for a few seconds with every new goal and after every pause. Against a boss it also comes when nothing he does has helped for a while, and stays until something does
import { goalOf, dozing } from './places/goals.js';
const { sin, cos, min, max, abs, hypot, round } = Math, clamp = (x, l, h) => min(h, max(l, x)), LONG = 7, STUCK = 14;
export class GoalMark {
  constructor(v) { this.v = v; this.t = this.ask = this.idle = 0; this.key = this.done = null; this.e = document.getElementById('gm'); this.arrow = this.e.firstChild; this.text = this.e.lastChild; }
  reset() { this.t = this.ask = this.idle = 0; this.g = this.key = this.done = null; }
  see(k) { if (k !== this.on) { this.on = k; this.e.classList.toggle('on', !!k); } }
  show(t = LONG) { this.t = max(this.t, t); this.ask = 0; }
  // on: whether he is playing. busy: the place shows its own signs (the city), or nothing should be over the picture now
  // note: the message on the screen (its width and lower edge). While it covers the marker's spot the marker is away, and its time stands still
  step(dt, note, G, cam, w, h, on, busy) {
    if (on) { if (!this.off) this.t -= dt; this.idle += dt; }
    if ((this.ask -= dt) <= 0) {
      this.ask = .25; this.doze = on && dozing(G); /* the words beside that bolt say where to go */ const R = on && document.getElementById('tl').getBoundingClientRect(); if (R) { this.tx = R.right; this.ty = R.bottom; } const g = this.g = goalOf(G); if (g) { const key = g.over ? 'over' : g.i + '|' + g.steps.filter(s => s.ok && !s.tip).length + '|' + (g.way ?? ''); if (key !== this.key) { this.key = key; if (!g.over) this.show(); }
        // a boss: has anything changed since
        const T = g.tip || g.way !== undefined && { n: g.way, hp: 0 }; if (!T) { this.idle = 0; this.done = null; } else { const d = this.done; if (!d || T.n !== d.n || T.hp < d.hp - 1) { this.done = { n: T.n, hp: T.hp }; this.idle = 0; } } }
    }
    const g = this.g, p = g?.at, k = on && !busy && p && !G.hero.lock && !G.hero.dead && !(G.near && hypot(p.x - G.hero.pos.x, p.y - G.hero.pos.y, p.z - G.hero.pos.z) < 6) && !this.doze && (this.t > 0 || this.idle > STUCK || g.stay) ? 1 : 0; if (!k) { this.off = false; this.see(0); return; }
    this.bar = (this.boss ??= document.getElementById('boss')).classList.contains('on'); const H = G.hero.pos, d = hypot(p.x - H.x, p.y - H.y, p.z - H.z), up = g.tip ? .3 : 2.4, q = this.v.set(p.x, p.y + up, p.z).project(cam); let { x, y } = q; const behind = q.z > 1, X = .88, side = behind || abs(x) > X, clear = document.body.classList.contains('touch') ? px => 2 * px / h - 1 : () => -1; /* px: how high a phone's round buttons reach there */
    const lefty = document.body.classList.contains('lefty'), low = max(.16, clear(272)), edge = lefty ? (x * .5 + .5) * w : w - (x * .5 + .5) * w;
    // beside the picture: on the right above the buttons of a phone, on the left below the numbers
    if (side) { x = (behind ? x < 0 : x > 0) ? X : -X; y = x > 0 && !lefty ? clamp(y, low, max(.45, low)) : lefty && x < 0 ? clamp(y, low, max(.45, low)) : clamp(y, -.34, min(-.12, 1 - 460 / h)); } else y = clamp(y, max(-.45, edge < 135 ? clear(272) : edge < 285 ? clear(250) : -1), 1 - 2 * max(g.tip || this.bar ? 195 : 124, (this.ty || 0) + 64 - 2 * max(0, (x * .5 + .5) * w - (this.tx || 0) - 46)) / h);   // below the pause button, the boss's bar and, on the left, the numbers
    const a = side ? (x > 0 ? -90 : 90) : 0, sx = (x * .5 + .5) * w; this.off = !!note && abs(sx - w / 2) < note.w / 2 + 44 && (.5 - y * .5) * h - 60 < note.b; this.see(this.off ? 0 : 1); if (this.off) return; this.e.style.transform = `translate(${((x * .5 + .5) * w).toFixed(1)}px,${((.5 - y * .5) * h).toFixed(1)}px)`; if (a !== this.a) { this.a = a; this.arrow.style.setProperty('--a', a + 'deg'); }
    // over a round button it would hide the very thing he has to see
    { const c = !side && d < 19 && G.knocks?.some(o => (!o.done || G.time - o.at < .6 /* just hit */) && hypot(o.p.x - p.x, o.p.y - p.y, o.p.z - p.z) < 1.5 /* some move */); if (c !== this.cover) { this.cover = c; this.e.style.visibility = c ? 'hidden' : ''; } }
    const t = d < 3 ? '' : round(d) + ' m'; if (t !== this.said) this.text.textContent = this.said = t;
  }
}
