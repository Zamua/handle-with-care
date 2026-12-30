// A sign on the picture for a spot in the world (goalmark.js, city/start.js). While the spot is in the picture the sign stands exactly on it. Outside it waits at the left or right edge, at the height where the spot will come in if he turns that way, so it hardly moves while he turns, and goes over without a jump.
// Whatever does jump (another spot, the other side) is caught up with softly
const { min, max, abs, hypot, atan2, acos, sin, cos, PI, exp } = Math, clamp = (x, l, h) => min(h, max(l, x)), EDGE = .9, OUT = .93, wrap = a => a - 2 * PI * Math.round(a / 2 / PI);
// where the edge is free: below the numbers on the left and the words of whoever talks on the right, above the round buttons of a phone. Measured four times a second
const box = { ty: 0, card: 0, at: -1e9 };
export function free(w, h) {
  const c = document.body.classList, touch = c.contains('touch'), lefty = c.contains('lefty'), n = performance.now(), E = i => document.getElementById(i);
  if (n - box.at > 250) { box.at = n; box.ty = E('tl').getBoundingClientRect().bottom; const e = E('say'), r = touch && e.classList.contains('on') && e.getBoundingClientRect(); box.card = r && r.right > w * .9 && r.top < h * .3 ? r.bottom + 44 : 0; }
  const side = s => { const card = s > 0 ? box.card : 0, low = touch && s === (lefty ? -1 : 1) ? c.contains('board') ? min(h * .28, h - 272) : max(h - 272, min(card, h - 200)) : max(h * .66, card), top = s > 0 ? max(h * .275, 124, card) : box.ty + 64; return [min(top, max(low, 64)), max(low, 64)]; };
  return { l: side(-1), r: side(1), top: 64, low: h - 12 };
}
export class Pin {
  constructor() { this.x = this.y = this.a = this.side = this.ox = this.oy = 0; this.live = false; this.p = { x: 0, y: 0, z: 0 }; }
  hide() { this.live = false; }
  // p: the spot. F: free(). Afterwards x, y: where on the picture, a: how far its tip is turned, side: -1, 0, 1
  step(dt, cam, p, w, h, F) {
    const V = cam.matrixWorldInverse.elements, P = cam.projectionMatrix.elements, kx = P[0], ky = P[5], c = [0, 1, 2].map(i => V[i] * p.x + V[i + 4] * p.y + V[i + 8] * p.z + V[i + 12]), z = max(1e-6, -c[2]), X = kx * c[0] / z, Y = ky * c[1] / z, was = this.side, seen = c[2] < -.05 && abs(X) < (this.live && !was ? OUT : EDGE);
    let x = X, y = Y, a = 0, side = 0;
    if (!seen) {
      // turn the spot round the upright line until it stands at the edge: that is where it will come in
      const U = [V[4], V[5], V[6]], k = U[0] * c[0] + U[1] * c[1] + U[2] * c[2], up = U.map(q => q * k), r = c.map((q, i) => q - up[i]), s = [U[1] * c[2] - U[2] * c[1], U[2] * c[0] - U[0] * c[2], U[0] * c[1] - U[1] * c[0]];
      const go = d => { const f = v => kx * v[0] + d * EDGE * v[2], A = f(r), B = f(s), C = -f(up), l = hypot(A, B); if (l < 1e-6 || abs(C) > l) return null; let best = null; for (const n of [1, -1]) { const t = wrap(atan2(B, A) + n * acos(C / l)), v = i => up[i] + r[i] * cos(t) + s[i] * sin(t); if (v(2) < -1e-4 && (!best || abs(t) < best.t)) best = { t: abs(t), y: ky * v(1) / -v(2) }; } return best; }, L = go(-1), R = go(1);
      if (L || R) { /* how far round he has to turn, to the right more than 0. Close behind him it stays on the side where it was */ const f = [U[0] * U[2], U[1] * U[2], U[2] * U[2] - 1], th = atan2(r[0] * (f[1] * U[2] - f[2] * U[1]) + r[1] * (f[2] * U[0] - f[0] * U[2]) + r[2] * (f[0] * U[1] - f[1] * U[0]), r[0] * f[0] + r[1] * f[1] + r[2] * f[2]); side = !L ? 1 : !R ? -1 : was && this.live && abs(th) > PI - .7 ? was : th < 0 ? -1 : 1; x = side * EDGE; y = (side < 0 ? L : R).y; }
      else { x = clamp(c[0] * kx / max(hypot(...c), 1e-6), -EDGE, EDGE); y = c[1] > 0 ? 9 : -9; }   // right above or below him
    }
    x = clamp(x, -EDGE, EDGE); x = (x * .5 + .5) * w; y = (.5 - y * .5) * h;
    if (side) { const [t, l] = side < 0 ? F.l : F.r; y = clamp(y, t, l); a = side > 0 ? -90 : 90; } else { a = y < F.top - (this.a === 180 ? 10 : 40) ? 180 : 0; y = clamp(y, F.top, F.low); }
    const q = this.p; if (!this.live) this.ox = this.oy = 0; else if (side !== was || F.top !== this.top || side && (side < 0 ? F.l : F.r)[0] !== this.band || hypot(p.x - q.x, p.y - q.y, p.z - q.z) > 1.2) { this.ox = this.x - x; this.oy = this.y - y; }
    const e = exp(-dt * 11); this.ox *= e; this.oy *= e; if (abs(this.ox) + abs(this.oy) < .3) this.ox = this.oy = 0;
    q.x = p.x; q.y = p.y; q.z = p.z; this.top = F.top; this.band = (side < 0 ? F.l : F.r)[0]; this.x = x + this.ox; this.y = y + this.oy; this.a = a; this.side = side; this.live = true; return this;
  }
}
