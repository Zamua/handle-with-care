// Animals in the city: dogs out with somebody, cats that would rather be alone, pigeons on the squares, ducks on the ponds. No drawing here: draw() hands out bodies, legs, tails and wings
import { dice, Round } from './city_life.js';
const { sin, cos, PI, min, max, abs, hypot, atan2 } = Math, wrap = d => atan2(sin(d), cos(d));
const DOGS = [[.86, .60, .36], [.98, .93, .84], [.30, .24, .22], [.72, .70, .72], [.95, .74, .46]], CATS = [[1, .60, .28], [.22, .21, .25], [.96, .94, .90], [.62, .60, .62]], BIRDS = [[.62, .66, .74], [.52, .54, .62], [.80, .78, .78], [.56, .60, .72]];
export const FLOCK = 7;
export class Fauna {
  constructor(life, blocks) {
    const q = dice(404), pick = L => L[Math.floor(q() * L.length)], Y = this.Y = life.Y; this.t = 0; this.life = life;
    // a dog walks beside every ninth grown-up, a child beside every seventh
    this.dogs = []; life.walk.forEach((w, i) => { if (i % 9 === 4 && w.who !== 'child') { w.dog = true; this.dogs.push({ w, x: 0, z: 0, yaw: 0, ph: q() * 6, col: pick(DOGS), size: .8 + q() * .55, side: q() < .5 ? 1 : -1, v: 0 }); } });
    this.cats = []; this.birds = []; this.ducks = [];
    for (const [x, z, w, d, k] of blocks) {
      const P = new Round(x, z, w / 2, d / 2, 2.2), n = k === 'P' ? 1 : k === 'M' ? 2 : k === 'K' ? 2 : 0; for (let i = 0; i < n; i++) { const c = { P, s: q() * P.len, to: 0, x: 0, z: 0, yaw: 0, v: 0, ph: q() * 6, col: pick(CATS), size: .95 + q() * .25, face: q() * 6.28 }; c.to = c.s; this.cats.push(c); }
      // every flock has a few places of its own to come down on
      const F = k === 'C' ? [[-30, -33], [33, 28], [-34, 24]] : k === 'K' ? [[-34, 30], [35, -30], [-35, -29]] : k === 'P' ? [[w / 2 - 3.4, 20], [w / 2 - 3.4, -20]] : k === 'H' ? [[-w / 2 + 7, d / 2 - 5], [w / 2 - 7, d / 2 - 5]] : null; if (F) for (let j = 0; j < (F.length > 2 ? 2 : 1); j++) { const f = { spots: F.map(([a, b]) => [x + a, z + b]), i: j, x: x + F[j][0], z: z + F[j][1], up: 0, L: [] }; for (let i = 0; i < FLOCK; i++) f.L.push({ a: q() * 6.28, r: .5 + q() * 1.9, s: q() * 9, yaw: q() * 6.28, size: .95 + q() * .25, col: pick(BIRDS), k: .7 + q() * .6 }); this.birds.push(f); }
      if (k === 'P') for (let i = 0; i < 4; i++) this.ducks.push({ x, z, y: Y + .42, r: 4 + i * 1.5, a: q() * 6.28, v: (i % 2 ? 1 : -1) * (.35 + q() * .2), col: i % 3 ? [1, .98, .92] : [.62, .50, .38], size: i === 3 ? .7 : 1 });
    }
  }
  step(dt, p, board) {
    this.t += dt; const Y = this.Y, near = (x, z, r) => abs(x - p.x) < r && abs(z - p.z) < r;
    for (const d of this.dogs) { const w = d.w; if (!near(w.x, w.z, 90)) { d.far = true; continue; } const c = cos(w.yaw), s = sin(w.yaw), x = w.x + s * .55 + c * d.side * .75, z = w.z + c * .55 - s * d.side * .75; if (d.far) { d.x = x; d.z = z; d.yaw = w.yaw; d.far = false; continue; } const a = x - d.x, b = z - d.z, l = hypot(a, b), v = min(5, l * 5); d.v += (v - d.v) * min(1, dt * 8); if (l > .01) { d.x += a / l * min(l, d.v * dt); d.z += b / l * min(l, d.v * dt); } d.yaw += wrap((l > .12 ? atan2(a, b) : w.yaw) - d.yaw) * min(1, dt * 7); d.ph += d.v * dt * 9 / d.size; }
    // a cat sits by the wall; when somebody comes close it goes a few houses further
    for (const c of this.cats) { c.P.at(c.s, -4.45, o); c.x = o.x; c.z = o.z; const d = hypot(c.x - p.x, c.z - p.z); if (d > 60) { c.v = 0; continue; } const gap = c.to - c.s; if (abs(gap) < .1 && d < 2.6) { const ahead = c.P.at(c.s + 3, -4.45, o); c.to = c.s + (hypot(ahead.x - p.x, ahead.z - p.z) > d ? 1 : -1) * (9 + (c.ph * 7 % 8)); c.fled = this.t; } c.v += ((abs(gap) > .1 ? min(6.5, abs(gap) * 3 + .4) : 0) - c.v) * min(1, dt * 9); if (abs(gap) > .02) c.s += Math.sign(gap) * min(abs(gap), c.v * dt); const run = c.P.at(c.s, -4.45, o).yaw + (gap < 0 ? PI : 0), rest = o.yaw + PI / 2 * (c.face > 3 ? .6 : 1.3); c.yaw += wrap((c.v > .3 ? run : rest) - c.yaw) * min(1, dt * 9); c.ph += c.v * dt * 13; }
    // pigeons: up all at once, a round in the air, and down somewhere else on the same square
    for (const f of this.birds) { const d = min(hypot(f.x - p.x, f.z - p.z), board ? hypot(f.x - board.pos.x, f.z - board.pos.z) : 99); if (f.up > 0) { f.up += dt / 6.4; if (f.up >= 1) { f.up = 0; f.x = f.x1; f.z = f.z1; } } else if (d < 4.6 && abs(p.y - Y) < 3) { f.up = 1e-3; const free = f.spots.map((_, i) => i).filter(i => i !== f.i && !this.birds.some(g => g !== f && g.spots[0][0] === f.spots[0][0] && g.i === i)), i = free[0] ?? f.i; f.i = i; [f.x1, f.z1] = f.spots[i]; f.gone = true; } }
    for (const d of this.ducks) d.a += d.v * dt / d.r * (1 + .5 * sin(this.t * .7 + d.r));
  }
  // put(kind, x, y, z, yaw, colour, pitch, roll, size)
  draw(put, seen, far) {
    const Y = this.Y + .16, T = this.t, legs = (x, y, z, yaw, col, S, hw, hl, amp, ph) => { const s = sin(yaw), c = cos(yaw); for (let i = 0; i < 4; i++) { const a = i & 1 ? 1 : -1, b = i & 2 ? 1 : -1, X = a * hw * S, Z = b * hl * S; put('leg', x + c * X + s * Z, y, z - s * X + c * Z, yaw, col, sin(ph + (a * b > 0 ? 0 : PI)) * amp, 0, S); } }, tail = (x, y, z, yaw, col, S, back, up, wag) => put('tail', x - sin(yaw) * back * S, y + up * S, z - cos(yaw) * back * S, yaw, col, -.75, wag, S);
    for (const d of this.dogs) { if (d.far || !seen(d.x, Y + .4, d.z, 1, 70 * far)) continue; const S = d.size, h = Y + .36 * S + abs(sin(d.ph)) * .02 * min(1, d.v); put('dog', d.x, h, d.z, d.yaw, d.col, sin(d.ph * 2) * .02 * d.v, 0, S); legs(d.x, h, d.z, d.yaw, d.col, S, .085, .20, min(.6, d.v * .4), d.ph); tail(d.x, h, d.z, d.yaw, d.col, S, .31, .09, sin(T * 11 + d.ph) * .5); }
    for (const c of this.cats) { if (!seen(c.x, Y + .3, c.z, 1, 55 * far)) continue; const S = c.size, run = min(1, c.v / 2), h = Y + (.12 + .10 * run) * S; put('cat', c.x, h, c.z, c.yaw, c.col, 0, 0, S); if (run > .1) legs(c.x, h, c.z, c.yaw, c.col, S * .62, .10, .22, .8 * run, c.ph); tail(c.x, h, c.z, c.yaw, c.col, S * .9, .24, .05, sin(T * 1.7 + c.face * 3) * .5); }
    for (const f of this.birds) { if (!seen(f.x, Y + 3, f.z, 12, 60 * far)) continue; const u = f.up; for (const [i, b] of f.L.entries()) {
      let x = f.x + sin(b.a) * b.r, z = f.z + cos(b.a) * b.r, y = Y + .01, yaw = b.yaw, pitch = 0, roll = 0; if (u > 0) { const k = max(0, min(1, (u - i * .012) / .92)), e = k * k * (3 - 2 * k), w = k * 6.6 + b.a * .3, R = sin(k * PI) * (5 + b.k * 3), X = x, Z = z, at = kk => { const ee = kk * kk * (3 - 2 * kk), ww = kk * 6.6 + b.a * .3, r = sin(kk * PI) * (5 + b.k * 3); return [X + (f.x1 - f.x) * ee + sin(ww) * r, Z + (f.z1 - f.z) * ee + cos(ww) * r]; }, n = at(min(1, k + .01)), m = at(k); [x, z] = m; y += sin(k * PI) ** .7 * (5.5 + b.k * 2.5); if (k > 0 && k < 1) yaw = atan2(n[0] - m[0], n[1] - m[1]); roll = -.35 * sin(k * PI); pitch = k < .3 ? -.5 * (1 - k / .3) : 0; const flap = sin(T * 38 * b.k + b.s) * (k > .75 ? 1 : .8), c = cos(yaw), s = sin(yaw); for (const g of [1, -1]) put('wing', x + c * .05 * g, y + .15 * b.size, z - s * .05 * g, g > 0 ? yaw : yaw + PI, b.col, 0, flap * .9 + .2, b.size); }
      else { const t = T * b.k + b.s, p = t % 4, walk = sin(t * .31) * .7; pitch = p < 1.6 ? max(0, sin(p / 1.6 * PI * 4)) * .75 : 0; yaw = b.yaw + walk; x += sin(b.yaw + walk) * .25 * sin(t * .4); z += cos(b.yaw + walk) * .25 * sin(t * .4); }
      put('pigeon', x, y, z, yaw, b.col, pitch, roll, b.size); } }
    for (const d of this.ducks) { const x = d.x + sin(d.a) * d.r, z = d.z + cos(d.a) * d.r; if (seen(x, d.y, z, 1, 60 * far)) put('duck', x, d.y + .015 * sin(T * 2 + d.r), z, d.a + (d.v > 0 ? PI / 2 : -PI / 2), d.col, 0, .05 * sin(T * 2.4 + d.a), d.size * 1.25); }
  }
}
const o = { x: 0, z: 0, yaw: 0 };
