// Whoever else speaks in a scene: his line drives him. Words push the beat, each half sentence gets a new look and a new gesture, and while others talk he listens.
import { damp, clamp, Spring, eu } from './pose.js'; import { loudAt } from '../speech.js'; const { random, abs, sin } = Math;
export class Voice {
  constructor(who) { this.who = who; this.t = random() * 9; this.sp = null; this.at = 0; this.i = 0; this.on = 0; this.beat = new Spring(190, 13); this.nodS = new Spring(120, 9); this.arm = [new Spring(90, 11), new Spring(90, 11)]; this.want = [0, 0]; this.turn = this.toT = 0; this.tilt = this.toL = 0; this.lean = this.toN = 0; this.up = 0; this.mouth = 0; }
  // ui.sp: the line on the screen, letter by letter. out: beat, nod, L, R (arms 0 to 1), turn, tilt, lean, up (surprise), mouth
  step(dt, ui) {
    this.t += dt; const sp = ui.sp, mine = !!sp && ui.who === this.who, going = mine && sp.n < sp.text.length; if (sp !== this.sp) { this.sp = sp; this.at = 0; this.i = 0; if (mine) this.phrase(sp.text); }
    if (sp) while (this.at < Math.min(sp.n, sp.text.length)) { const c = sp.text[this.at], w = /\w/.test(c) && !/[\w']/.test(sp.text[this.at - 1] || ' '); if (mine) { if (w) this.beat.kick(1.6 + random() * 1.6); if (/[,.!?]/.test(c)) { this.nodS.kick(c === '?' ? -1.6 : 1.5); if (c === '?' || c === '!') this.up = 1; if (this.at < sp.text.length - 2) this.phrase(sp.text.slice(this.at)); } } else if (/[.!?]/.test(c)) { this.nodS.kick(c === '?' ? -1.2 : 1.8); if (c !== '.') this.up = .8; } this.at++; }
    if (!going) { this.want[0] = this.want[1] = 0; this.toT = 0; this.toN = mine || !sp ? 0 : .35; if (!sp) this.toL = 0; }
    this.on = damp(this.on, going ? 1 : 0, 9, dt); this.mouth = damp(this.mouth, going ? sp.loud ? Math.min(1, loudAt(sp, sp.t + .03) * 1.25) : .3 + abs(sin(this.t * 13)) * .7 : 0, sp?.loud ? 30 : 22, dt); this.up = damp(this.up, 0, 1.8, dt); this.turn = damp(this.turn, this.toT, 6, dt); this.tilt = damp(this.tilt, this.toL, 5, dt); this.lean = damp(this.lean, this.toN, 5, dt); this.beat.step(0, dt); this.nodS.step(0, dt); this.L = this.arm[0].step(this.want[0], dt); this.R = this.arm[1].step(this.want[1], dt); this.nod = this.nodS.x; return this;
  }
  phrase(s) { const q = this.i++ % 4, k = random() < .5 ? 0 : 1, no = /^\W*(no|not|don't|can't|never)\b/i.test(s); this.want = q === 1 ? [.9, .9] : k ? [1, .15] : [.15, 1]; this.toT = no ? -.4 : (random() - .5) * .55; this.toL = (random() < .5 ? -1 : 1) * (.05 + random() * .10); this.toN = clamp(random() * 1.4 - .3, 0, 1); }
}
// the small feelers on a snail's cheeks: they lift and spread as the mouth opens, and sway a little when it is shut
export const feelers = (j, t, V) => { const m = V.mouth, x = V.beat.x * .3 - m * .20 - V.up * .30, y = m * .16; eu(j.feelL.q, sin(t * 1.5) * .08 + x, sin(t * 1.1) * .07 + y, 0); eu(j.feelR.q, sin(t * 1.4 + 1) * .08 + x, sin(t * 1.0 + 2) * .07 - y, 0); };
