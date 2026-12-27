// Who works in Fairweather and nowhere else: how they think (step) and how they look (draw). `this` is the Foe in step and the FoeGfx in draw
import * as THREE from 'three'; import { wrap, turn } from '../sim/hero.js'; import { Auctioneer } from './cloud_boss.js'; import { eu, sm, clamp as cl } from '../gfx/pose.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x), clamp = (x, a, b) => min(b, max(a, x));
export default {
  // a robot under a balloon. He drifts over Hob and lets parcels go
  floater: {
    kind: { hp: 36, r: .7, h: 2.3, mid: 0, speed: 3.9, wash: 46, xp: 18, dmg: 8, fly: 1 },
    step(dt, d, to, H) {
      const G = this.G; this.hover = 4.9; this.yaw = turn(this.yaw, to, dt * 3);
      if (this.st === 'wind') { if (this.s > .75 && !this.did) { this.did = 1; const k = min(1, 2.6 / max(d, .1)); G.lob(this, a.set(0, -1, 0), new V3(this.pos.x + (H.pos.x - this.pos.x) * k, H.pos.y, this.pos.z + (H.pos.z - this.pos.z) * k), this.k.dmg, .95); } if (this.s > 1.2) { this.to('move'); this.wait = rnd(1.5, 2.6); } return [0, 0]; }
      if (this.s > (this.wait || .8) && d < 4.5 && G.busy('floater') < 2) { this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; }
      const q = to + (d < 2 ? 1.6 * this.side : .35 * this.side), v = this.k.speed * (d > 7 ? 1.25 : .8); return [sin(q) * v, cos(q) * v];
    },
    // hangs from his balloon: the basket swings after it, the propeller is always a little too small
    draw(dt, t, f, b, fx, G, LX, LZ, TW) {
      const w = f.st === 'wind' ? sm(0, .7, f.s) : 0, gone = f.st === 'wind' && f.did, tx = this.sp('tx', cl(this.lf * .05 + this.az * .012, -.5, .5) - w * .15, dt, 26, 4), tz = this.sp('tz', cl(-this.ll * .05 - this.ax * .012, -.5, .5), dt, 26, 4), nap = 1 - this.up;
      eu(b.body.q, tx + LX * 1.2, TW + sin(t * .8 + this.wk) * .1, tz + LZ * 1.2 + sin(t * 1.3 + this.wk) * .05); b.body.o.y = sin(t * 1.9 + this.wk) * .06 + (gone ? sin(min(1, (f.s - .75) * 4) * PI) * .16 : 0) - nap * .1; eu(b.balloon.q, -tx * .8, 0, -tz * .8); const k = 1 + sin(t * 2.1 + this.wk) * .012 + this.jolt * .10 * sin(t * 38), q = 1 / Math.sqrt(k); b.balloon.s.set(q, k, q);
      this.pr = (this.pr || 0) + dt * (12 + this.mv * 5); eu(b.prop.q, 0, 0, this.pr); const at = f.toH === undefined ? 0 : cl(wrap(f.toH - f.yaw), -1, 1); eu(b.head.q, .25 + w * .35 + nap * .4 - this.jolt * .3, at * .8 + sin(t * 1.1 + this.wk) * .2, sin(t * 1.7 + this.wk) * .06); const open = gone ? 1 : 0; this.op = this.sp('op', open, dt, 260, 18); eu(b.armL.q, -w * .3 - this.op * .3, 0, this.op * .7); eu(b.armR.q, -w * .3 - this.op * .3, 0, -this.op * .7); b.box.s.setScalar(gone ? .001 : f.st === 'wind' ? 1 : min(1, max(.001, (f.s - .3) * 3)));
    },
  },
  // the Auctioneer. Going, going, gone: three words, a ring on the floor, a hammer
  auction: {
    kind: { hp: 5200, r: 1.9, h: 6.4, mid: 3.4, speed: 3.6, wash: 900, xp: 900, dmg: 15, heavy: 2, solder: 3, boss: 1, aim: [4.0, 2.7] },
    step(dt, d, to, H) {
      const G = this.G, z = this.home, ph = this.hp > this.max * .66 ? 0 : this.hp > this.max * .33 ? 1 : 2; if (ph !== this.phase) { if (this.phase !== undefined) { this.shield = 0; this.to('roar'); G.emit('roar', { f: this, ph }); const L = ph === 1 ? ['packer', 'packer', 'packer', 'floater', 'floater'] : ['mover', 'mover', 'floater', 'floater', 'drone']; L.forEach((t, i) => G.spawnAt(t, z.x + sin(i * 1.26) * 10, z.y, z.z + cos(i * 1.26) * 10)); } this.phase = ph; }
      const st = this.st, face = r => { this.yaw = turn(this.yaw, to, dt * r); }, floor = (x, z_) => { const l = hypot(x - z.x, z_ - z.z), R = 13.6; return l > R ? [z.x + (x - z.x) / l * R, z.z + (z_ - z.z) / l * R] : [x, z_]; };
      if (st === 'enter') return; if (st === 'roar') { face(1.5); if (this.s > 2.4) this.next(ph); return; }
      if (st === 'move') { if (this.s < dt * 1.5 || !this.goal) { const w = atan2(this.pos.x - z.x, this.pos.z - z.z) + (this.way = -(this.way || 1)) * rnd(1, 2), r = rnd(3, 6); this.goal = new V3(z.x + sin(w) * r, z.y, z.z + cos(w) * r); } const ex = this.goal.x - this.pos.x, ez = this.goal.z - this.pos.z, l = hypot(ex, ez), T = 1.7 - ph * .3, v = min(l * 1.7, (this.k.speed + ph * .7) * min(1, this.s * 2.5)) * (this.s > T - .4 ? .25 : 1); face(2.2); if (l > .1) { this.pos.x += ex / l * v * dt; this.pos.z += ez / l * v * dt; } this.moveV = v; if (this.s > T) { this.moveV = 0; if (!this.plan?.length) return this.next(ph); this.to(this.plan.shift()); this.n = 0; } return; }
      this.moveV = 0;
      // ---- the hammer. words: when each is said, the last one falls
      if (st === 'gavel') {
        if (!this.did) { this.did = 1; const g = ph && random() < .5 ? 1 : 0; this.words = ph === 0 ? [0, 1.1, 2.2] : g ? [0, .85, 1.7, 2.55] : [0, .55, 1.1]; this.n = 0; this.mark ??= new V3(); this.size = 4.4; this.from = this.pos.clone(); }
        const W = this.words, last = W.length - 1, hit = W[last] + .42; while (this.n < W.length && this.s > W[this.n]) { G.emit('call', { f: this, w: this.n === last ? 'gone' : 'going', n: this.n }); this.n++; }
        this.size = max(2.9, 4.4 - (this.n - 1) * (1.5 / max(1, last))); if (this.n <= last) { face(3); const [x, y] = floor(H.pos.x + H.vel.x * .34, H.pos.z + H.vel.z * .34), k = min(1, dt * (this.s < .3 ? 30 : 4.6)); this.mark.x += (x - this.mark.x) * k; this.mark.z += (y - this.mark.z) * k; this.mark.y = z.y; this.from.copy(this.pos); }
        else if (this.s < hit) { const u = clamp((this.s - W[last]) / .4, 0, 1), dx = this.mark.x - this.from.x, dz = this.mark.z - this.from.z, l = hypot(dx, dz) || 1, go = max(0, l - 4.2); this.yaw = turn(this.yaw, atan2(dx, dz), dt * 14); this.pos.x = this.from.x + dx / l * go * u; this.pos.z = this.from.z + dz / l * go * u; this.moveV = go; }
        if (this.s < hit) G.warn(this.mark, this.size, this.s / hit); else if (this.did === 1) { this.did = 2; const p = this.mark.clone(); G.emit('pound', { p, k: 1.4 }); G.smash(p, 3); if (hypot(H.pos.x - p.x, H.pos.z - p.z) < this.size + .1 && H.pos.y - z.y < 2.6) G.hurt(this.k.dmg, p, 2.2); G.ring(p, 13 + ph * 3, 8.5 + ph); }
        if (this.s > hit + (this.plan?.length ? .8 : .25)) this.next(ph); return;
      }
      // ---- lots: he throws whatever is for sale
      if (st === 'lots') { face(2.4); const n = 4 + ph * 2; if (this.s > .7 + this.n * .34 && this.n < n) { const i = this.n++, [x, y] = floor(H.pos.x + (i ? rnd(-5, 5) : 0), H.pos.z + (i ? rnd(-5, 5) : 0)); G.lob(this, a.set(2, 5.4, 1.8), new V3(x, z.y, y), 11, 1.3); } if (this.s > 1.4 + n * .34) this.next(ph); return; }
      // ---- the hammer goes round low: jump
      if (st === 'swing') { const T = 1.9 - ph * .15, W = .85; if (this.s < W) face(2); else { const q = (this.s - W) / T; this.sw = q; const dir = this.dir ||= 1; this.yaw += dt * 2 * PI / T * dir; if (d < 7 && abs(wrap(to - this.yaw)) < .3 && H.pos.y - z.y < 1.0) G.hurt(this.k.dmg * .8, this.pos, 1.8); if (q >= (ph === 2 ? 2 : 1)) { this.dir *= -1; this.next(ph); } } return; }
      // ---- a stolen house held up before him. He turns slowly, so run round him
      if (st === 'house') { this.shield = this.s > .5 && this.s < 7.2 ? 1 : 0; this.yaw = turn(this.yaw, to, dt * (.62 + ph * .1)); if (this.s > 1 + this.n * .42 && this.s < 6.8) { const i = this.n++; if (i % 4 < 3) G.fire(this, a.set(i % 2 ? 1.6 : -1.6, 1.2, 2.6), 12, 7, .3, 'tape'); } if (this.s > 7.8) this.next(ph); return; }
      if (st === 'hot') { if (this.s > 5 - ph * .3) { G.emit('cool', { f: this }); this.next(ph); } return; }
      this.next(ph);
    },
    draw(dt, t, f, b, fx, G, LX, LZ, TW) { (this.boss ??= new Auctioneer(this)).step(dt, t, fx, G, LX, LZ, TW); },
  },
};
