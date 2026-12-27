// How much time passes from one picture to the next. The browser's clock is rounded (Safari: to whole milliseconds) and calls late now and then, but a screen shows its pictures in an even beat. Moved by the raw times everything runs a little too far in one picture and too short in the next, and that is seen as a fine shiver
const LAST = 40;
export class Even {
  constructor() { this.L = []; this.p = 0; this.owe = 0; }
  // raw: seconds as measured. Gives back whole beats of the screen as long as it keeps one, else what was measured. Over time both add up to the same
  step(raw) {
    const L = this.L; if (raw > .003 && raw < .07) { L.push(raw); if (L.length > LAST) L.shift(); } if (L.length < 12) return raw;
    // the beat: the mean of those that lie close to the shorter ones. Dropped pictures (two or three beats) do not count
    const S = [...L].sort((a, b) => a - b), q = S[S.length * .3 | 0]; let n = 0, s = 0; for (const x of L) if (Math.abs(x - q) < q * .10 + .0011) { s += x; n++; } if (n < L.length * .4) { this.p = this.owe = 0; return raw; }
    const p = s / n; this.p = Math.abs(p - this.p) > p * .08 ? p : this.p + (p - this.p) * .1; const k = Math.max(1, Math.round((raw + this.owe) / this.p)), to = k * this.p, off = raw + this.owe - to;
    if (k > 4 || Math.abs(off) > this.p * .45) { this.owe = 0; return raw; } const back = Math.max(-.02 * to, Math.min(.02 * to, off * .06)); this.owe = off - back; return to + back;
  }
}
