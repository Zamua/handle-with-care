// How he stands on the hoverboard: the same stance as on the snow (gfx/board.js), over a street that is much smoother. Numbers from sim/hover.js
import { Rider } from './board.js'; import { C } from './moves.js';
const { sin, cos, min, abs } = Math;
// On a rail he leans the way the stick and the bend say, seen along the rail, also when the board lies across it (tail). The further off balance, the wider his arms go
export function pose(B, q = new Rider()) {
  const S = Object.create(B); let le = 0, on = 0, b = 0; return (dt, t, h, A) => {
    h.yaw += B.tail + B.spin; const o = B.on, k = 1 - Math.exp(-10 * dt), T = B.tail, c = cos(T), s = sin(T), w = (.20 + .34 * min(1, B.v / 26)); on += ((o ? 1 : 0) - on) * k; le += ((o ? B.e : 0) - le) * k; b += ((o ? o.b : 0) - b) * k; S.e = o ? B.e * c : B.e;
    const r = q.step(dt, t, { board: S, landT: h.landT, landV: h.landV }, A); if (on < .01) return r;
    r.flipZ += le * c * w * .45; r.flipX -= le * s * w * .40; A[C.hz] -= le * s * .06; A[C.nz] += le * .12 * on; const a = abs(b) * .45 + abs(le) * .18, u = sin(t * 13) * Math.max(0, abs(b) - .5) * .5; A[C.L.ay] += (a - b * .45 * c + u) * on; A[C.R.ay] += (a + b * .45 * c - u) * on; A[C.sx] += abs(b) * .10; return r;
  };
}
