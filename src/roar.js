// The Foreman's voice and his chest, worked out sample by sample: too rough for a few oscillators. Each gives a mono track at the rate asked for.
const { sin, cos, exp, PI, tanh, min, max, floor, abs } = Math, TAU = PI * 2, at = (K, t) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < t) i++; const [a, x] = K[i], [b, y] = K[i + 1], u = min(1, max(0, (t - a) / (b - a))); return x + (y - x) * u * u * (3 - 2 * u); };
const dice = s => () => (s = s * 16807 % 2147483647) / 2147483647, level = (X, top) => { let m = 0; for (const x of X) m = max(m, abs(x)); for (let i = 0; i < X.length; i++) X[i] *= top / m; return X; };
// a yell: a rough throat (every second pulse weaker, none quite as long as the last), a mouth that opens and closes, an iron chest that hums along and an air horn far down in it
export function yell(sr) {
  const T = 1.75, N = floor(T * sr), O = new Float32Array(N), rnd = dice(77), F0 = [[0, 82], [.10, 128], [.30, 176], [.62, 158], [1.05, 140], [1.4, 96], [T, 58]], LOUD = [[0, 0], [.07, .75], [.24, 1], [.9, .92], [1.28, .55], [T, 0]];
  const MOUTH = [[[0, 330], [.22, 820], [.95, 760], [1.5, 420]], [[0, 820], [.22, 1380], [.95, 1240], [1.5, 780]], [[0, 2250], [.22, 2700], [1.5, 2300]], [[0, 3400], [1.5, 3500]]], WIDE = [110, 150, 230, 320], GAIN = [2.6, 2.1, .42, .16], y1 = [0, 0, 0, 0], y2 = [0, 0, 0, 0], A = [0, 0, 0, 0], B = [0, 0, 0, 0], G = [0, 0, 0, 0];
  const IRON = [93, 187, 262, 413, 588].map(f => ({ c: 2 * exp(-PI * 9 / sr) * cos(TAU * f / sr), d: exp(-TAU * 9 / sr), a: 0, b: 0, g: (1 - exp(-PI * 9 / sr)) * 2 * sin(TAU * f / sr) })); let ph = 0, n = 0, len = 1, amp = 1, lp = 0, hp = 0, last = 0;
  for (let i = 0; i < N; i++) {
    const t = i / sr; ph += at(F0, t) * (1 + .035 * sin(TAU * 6.8 * t)) * len / sr; if (ph >= 1) { ph -= 1; n++; len = 1 + (rnd() - .5) * .13; amp = (n & 1 ? .52 : 1) * (.8 + rnd() * .4); }
    const open = ph < .62 ? sin(PI * ph / .62) ** 2 * (1 - ph) * 1.7 : 0, air = (rnd() * 2 - 1) * (.05 + .20 * open), src = (open * amp + air) - last * .92; last = open * amp + air;
    if (i % 32 === 0) for (let k = 0; k < 4; k++) { const f = at(MOUTH[k], t), r = exp(-PI * WIDE[k] / sr); A[k] = 2 * r * cos(TAU * f / sr); B[k] = -r * r; G[k] = (1 - r) * 2 * sin(TAU * f / sr) * GAIN[k] * 12; }
    let s = 0; for (let k = 0; k < 4; k++) { const y = src * G[k] + A[k] * y1[k] + B[k] * y2[k]; y2[k] = y1[k]; y1[k] = y; s += y; }
    let iron = 0; for (const q of IRON) { const y = s * q.g + q.c * q.a - q.d * q.b; q.b = q.a; q.a = y; iron += y; }
    let horn = 0; if (t > .06 && t < 1.35) for (const f of [174, 233, 247]) horn += ((t * f * (1 - .02 * t)) % 1 - .5); horn *= at([[.06, 0], [.2, .10], [.95, .08], [1.35, 0]], t);
    const x = tanh((s * 1.6 + iron * .32 + horn) * at(LOUD, t) * 5); lp += (x - lp) * .62; hp += (lp - hp) * .045; O[i] = lp - hp;
  }
  return level(O, .95);
}
// one blow on an iron tank: a skin that gives, the ring of the plate, the rivets
export function tank(sr) {
  const N = floor(.75 * sr), O = new Float32Array(N), rnd = dice(5), M = [[104, .55, 7], [171, .7, 8], [238, .95, 9], [327, 1, 9], [438, .9, 10], [561, .85, 12], [742, .75, 14], [983, .55, 18], [1370, .42, 24], [1910, .26, 34]].map(m => [...m, rnd() * TAU]); let lp = 0;
  for (let i = 0; i < N; i++) { const t = i / sr; let s = 0; for (const [f, a, d, p] of M) s += a * exp(-t * d) * sin(TAU * f * (t + .010 * (1 - exp(-t * 40))) + p); lp += ((rnd() * 2 - 1) - lp) * .35; O[i] = tanh((s * .42 + lp * 1.9 * exp(-t * 55) + sin(TAU * (64 * t + 1.6 * (1 - exp(-t * 26)))) * .7 * exp(-t * 13)) * 1.5) * min(1, i / 40) * (1 - i / N); }
  return level(O, .95);
}
