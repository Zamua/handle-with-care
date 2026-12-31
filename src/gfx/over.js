// The sign for "jump over this": amber like the shockwaves, arrows on the ground that run the way the thing comes. (Red rounds mean: get out of here.) G.over(id, o) in sim/game.js asks for it anew in every step.
// { c, w, dir, r0, r1 }: something sweeps round c, now at the angle w. { p, d, w }: something comes along d, w is half as wide as it. k: 0 to 1, how near. far: how far ahead the arrows reach, radians or metres
import * as THREE from 'three'; import { FLOORMARKS } from '../floormarks.js';
const V3 = THREE.Vector3, { sin, cos, min, max, hypot, PI } = Math, COL = [3.2, 1.55, .28], BASE = [.62, .24, .02], EDGE = [.05, .02, .01], up = .13;
// the glow lies on a painted line with a dark edge: on dark ground the glow is what one sees, on bright ground light on light would not show without the paint
const line = (fx, P, w, a, cam) => { fx.ink.strip(P, w * 3, EDGE, typeof a === 'function' ? q => min(1, a(q) * 1.1) : min(1, a * 1.1), cam); fx.ink.strip(P, w * 1.4, BASE, a, cam); fx.rib.strip(P, w, COL, a, cam); };
const arrow = (fx, x, y, z, dx, dz, s, a, cam) => line(fx, [new V3(x - dx * s * .55 + dz * s, y, z - dz * s * .55 - dx * s), new V3(x + dx * s * .45, y, z + dz * s * .45), new V3(x - dx * s * .55 - dz * s, y, z - dz * s * .55 + dx * s)], .10, a, cam);
// { p, d, far, from, hatch }: not to be jumped but to be left: a lane with hatching that runs out along it as it gets near (k), leaning to one side (hatch: 1 or -1)
// run: 1 or -1: instead of hatching arrowheads that run out along it or in, for a lane that carries along whoever stands on it. They glow, for a dark floor
const RED = [.75, .015, .01], DARK = [.10, .004, .004], GLOW = [1.6, .02, .01], hatched = (fx, G, o, cam, T) => {
  const { p, d, w } = o, n = Math.ceil((o.far - o.from) / 1.7), put = (l, s) => new V3(p.x + d.x * l + d.z * s, p.y, p.z + d.z * l - d.x * s), high = [...Array(n + 3)].map((_, i) => max(0, ...[-w, w].map(s => { const q = put(o.from + i * 1.7, s), h = G.ph.floor(q.x, q.y + 3.2, q.z, 3.6); return h ? h.p.y - p.y : 0; }))) /* the snow lies higher than the planks */;
  const at = (l, s) => { const q = (l - o.from) / 1.7, i = min(n + 1, q | 0), v = put(l, s); v.y += up + high[i] + (high[i + 1] - high[i]) * min(1, q - i); return v; }, go = min(1, o.k * 1.5) * n;
  if (o.run) { for (const s of [-w, w]) fx.rib.strip([...Array(n + 1)].map((_, i) => at(min(o.far, o.from + i * 1.7), s)), .16, GLOW, .9, cam); for (let i = 0; i < go; i++) { const l = o.from + .9 + (i + ((T * 1.8 * o.run) % 1 + 1) % 1) * 1.7; if (l + .9 > o.far) break; fx.rib.strip([-1, 0, 1].map(s => at(l + (s ? 0 : .8 * o.run), w * .72 * s)), .16, GLOW, .9, cam); } return; }
  const paint = (P, W) => { fx.ink.strip(P, W * 1.5, DARK, .55, cam); fx.ink.strip(P, W, RED, 1, cam); }; /* a dark edge: on snow thin red alone turns pink */
  for (const s of [-w, w]) paint([...Array(n + 1)].map((_, i) => at(min(o.far, o.from + i * 1.7), s)), s * o.hatch > 0 ? .36 : .20);
  for (let i = 0; i < go; i++) { const l = o.from + i * 1.7; if (l + 1.2 > o.far) break; paint([...Array(5)].map((_, j) => at(min(o.far, l + .6 * j), w * o.hatch * (j / 2 - 1))), .24); } };
export function overs(fx, G, T, cam) {
  if (!FLOORMARKS.on) return;
  for (const o of G.overs) { if (o.hatch) { hatched(fx, G, o, cam, T); continue; } const k = .45 + .55 * min(1, o.k ?? 1), run = (T * 1.6) % 1, H = G.hero.pos;
    if (o.c) { const c = o.c, y = c.y + up, r = min(o.r1 - 1, max(o.r0 + 1, hypot(H.x - c.x, H.z - c.z))), far = o.far ?? 2.3, step = 1.9 / r; for (const e of [-1.3, 1.3]) line(fx, [...Array(25)].map((_, i) => { const w = o.w + o.dir * far * i / 24; return new V3(c.x + sin(w) * (r + e), y, c.z + cos(w) * (r + e)); }), .07, q => k * (1 - q), cam);
      for (let i = 0; (i + run) * step < far; i++) { const q = (i + run) * step, w = o.w + o.dir * q; arrow(fx, c.x + sin(w) * r, y, c.z + cos(w) * r, cos(w) * o.dir, -sin(w) * o.dir, .85, k * (1 - q / far) * min(1, q * 6), cam); } continue; }
    const p = o.p, d = o.d, y = p.y + up, n = max(1, Math.round(o.w / 1.5)), L = o.far || 4.4; line(fx, [new V3(p.x + d.z * o.w, y, p.z - d.x * o.w), new V3(p.x - d.z * o.w, y, p.z + d.x * o.w)], .10, k, cam);
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const s = ((i + .5) / n * 2 - 1) * o.w, q = (j + run) / 2; arrow(fx, p.x + d.z * s + d.x * q * L, y, p.z - d.x * s + d.z * q * L, d.x, d.z, .75, k * (1 - q) * min(1, q * 6), cam); } }
}
