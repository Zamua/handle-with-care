// How the two that work only in the storage hall move. Both are joined to FoeGfx (src/gfx/foegfx.js), so this = FoeGfx; the bodies come from bake/hall_models.py
import * as THREE from 'three'; import { Stacker } from '../gfx/stacker.js'; import { eu, damp, clamp, sm, mix, out, reach } from '../gfx/pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, PI, max, min, random } = Math, TAU = PI * 2, v = (x, y, z) => new V3(x, y, z), T = new V3(), qa = new Q4(), qb = new Q4();
// ---- a crate, until it is none: it shivers a little, then the lid goes up, legs come out and it jumps
function sticker(dt, t, f, b, fx, G, LX, LZ, TW) {
  const o = this.open = damp(this.open || 0, f.out ? 1 : 0, 13, dt), hid = 1 - o, run = clamp(this.mv / 5) * (f.gnd ? 1 : 0), w = f.st === 'wind' ? sm(0, .3, f.s) : 0, leap = f.st === 'leap' ? 1 : 0, rest = f.st === 'rest' ? 1 : 0, un = f.st === 'unfold' ? sin(clamp(f.s / .45) * PI) : 0; this.ph = (this.ph + this.mv * dt / .85) % 1; const p = this.ph * TAU;
  if (!f.out) { const q = (t * .43) % 1, k = q < .16 ? sin(q / .16 * PI) : 0; b.body.o.set(sin(t * 47) * .010 * k, -.298, 0); eu(b.body.q, 0, sin(t * 53) * .022 * k, sin(t * 41) * .016 * k); }
  else { b.body.o.set(0, -.298 * hid + abs(sin(p)) * .07 * run - w * .12 + un * .12, -w * .08); eu(b.body.q, this.sp('px', run * .10 + w * -.28 + leap * .42 + rest * .06 * sin(t * 12), dt, 220, 14) + LX, TW + sin(p) * .10 * run, LZ + cos(p) * .09 * run + (f.stag > 0 ? sin(t * 40) * .12 : 0)); }
  const lid = this.sp('lid', f.out ? .34 + .12 * run * abs(sin(p)) + w * .30 + leap * .55 + un * .7 + this.jolt * .5 + max(0, sin(t * 9)) * .05 : 0, dt, 260, 13); eu(b.lid.q, -max(0, lid), 0, 0); b.eyes.o.y = -.24 * hid + .10 * o + w * .05; eu(b.eyes.q, -run * .08 + w * .22, sin(t * 1.7) * .16 * (1 - run) * o, sin(t * .9) * .05);
  const s = max(.02, o); for (const [n, x, z, k] of [['FL', 1, 1, 0], ['BR', -1, -1, .08], ['FR', -1, 1, .5], ['BL', 1, -1, .58]]) { const q = (this.ph + k) % 1, up = q > .5 ? sin((q - .5) * TAU) : 0, sw = q < .5 ? mix(1, -1, q * 2) : -cos((q - .5) * TAU), L = b['leg' + n], F = b['foot' + n]; L.s.setScalar(s); L.o.y = .26 * hid; eu(L.q, -sw * .62 * run + leap * (z > 0 ? -.8 : .8) + w * z * -.3, 0, x * (w * .22 + un * .3)); F.o.y = up * .11 * run + (f.gnd ? w * .11 : 0); eu(F.q, sw * .45 * run + (f.gnd ? 0 : .5), 0, 0); }
  b.arm.s.setScalar(.001);
}
// the last fight's boss: all of it is in src/gfx/stacker.js
function stacker(dt, t, f, b, fx, G, LX, LZ, TW) { (this.boss ??= new Stacker(this, (p, k = 1) => { G.emit('foot', { p }); if (k > 1.3) G.emit('thud', { p: p.clone(), k: k * .5 }); })).step(dt, t, fx, G, LX, LZ, TW); }
export default { sticker, stacker };
