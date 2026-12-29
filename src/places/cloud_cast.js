// Who works in Fairweather and nowhere else: how they think (step) and how they look (draw). `this` is the Foe in step and the FoeGfx in draw
import * as THREE from 'three'; import { wrap, turn } from '../sim/hero.js'; import { Auctioneer, CALL, SALE, LOTS, HOUSE } from './cloud_boss.js'; import { eu, sm, clamp as cl } from '../gfx/pose.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x), clamp = (x, a, b) => min(b, max(a, x)), CAKE = 5, floor_ = Math.floor; export { CAKE };
export default {
  // a robot under a balloon. He drifts over Hob and lets parcels go
  floater: {
    kind: { hp: 36, r: .7, h: 2.3, mid: 0, speed: 3.9, wash: 46, xp: 18, dmg: 8, fly: 1 },
    step(dt, d, to, H) {
      const G = this.G; this.hover = 4.9; this.yaw = turn(this.yaw, to, dt * 3);
      if (this.st === 'wind') { if (this.s > .75 && !this.did) { this.did = 1; const k = min(1, 2.6 / max(d, .1)); G.lob(this, a.set(0, -1, 0), new V3(this.pos.x + (H.pos.x - this.pos.x) * k, H.pos.y, this.pos.z + (H.pos.z - this.pos.z) * k), this.k.dmg, .95); } if (this.s > 1.2) { this.to('move'); this.wait = rnd(1.5, 2.6); } return [0, 0]; }
      /* one thing at a time: no parcels while the floor is for sale */ if (this.s > (this.wait || .8) && d < 4.5 && !(G.sale && G.time - G.sale.t < .2) && G.busy('floater') < 2) { this.to('wind'); G.emit('wind', { f: this }); return [0, 0]; }
      const q = to + (d < 2 ? 1.6 * this.side : .35 * this.side), v = this.k.speed * (d > 7 ? 1.25 : .8); return [sin(q) * v, cos(q) * v];
    },
    // hangs from his balloon: the basket swings after it, the propeller is always a little too small
    draw(dt, t, f, b, fx, G, LX, LZ, TW) {
      const w = f.st === 'wind' ? sm(0, .7, f.s) : 0, gone = f.st === 'wind' && f.did, tx = this.sp('tx', cl(this.lf * .05 + this.az * .012, -.5, .5) - w * .15, dt, 26, 4), tz = this.sp('tz', cl(-this.ll * .05 - this.ax * .012, -.5, .5), dt, 26, 4), nap = 1 - this.up;
      eu(b.body.q, tx + LX * 1.2, TW + sin(t * .8 + this.wk) * .1, tz + LZ * 1.2 + sin(t * 1.3 + this.wk) * .05); b.body.o.y = sin(t * 1.9 + this.wk) * .06 + (gone ? sin(min(1, (f.s - .75) * 4) * PI) * .16 : 0) - nap * .1; eu(b.balloon.q, -tx * .8, 0, -tz * .8); const k = 1 + sin(t * 2.1 + this.wk) * .012 + this.jolt * .10 * sin(t * 38), q = 1 / Math.sqrt(k); b.balloon.s.set(q, k, q);
      this.pr = (this.pr || 0) + dt * (12 + this.mv * 5); eu(b.prop.q, 0, 0, this.pr); const at = f.toH === undefined ? 0 : cl(wrap(f.toH - f.yaw), -1, 1); eu(b.head.q, .25 + w * .35 + nap * .4 - this.jolt * .3, at * .8 + sin(t * 1.1 + this.wk) * .2, sin(t * 1.7 + this.wk) * .06); const open = gone ? 1 : 0; this.op = this.sp('op', open, dt, 260, 18); eu(b.armL.q, -w * .3 - this.op * .3, 0, this.op * .7); eu(b.armR.q, -w * .3 - this.op * .3, 0, -this.op * .7); b.box.s.setScalar(gone ? .001 : f.st === 'wind' ? 1 : min(1, max(.001, (f.s - .3) * 3)));
    },
  },
  // the Auctioneer has four moves. Going, going, gone: a rap to his right, a rap to his left, and with the third word he leaps and the hammer comes down on Hob. Floor sale: he points out slices of the floor. Everything must go: he digs in a chest with his back to Hob and flings it all over his shoulder. House for sale: a house drops over him, and he hops after Hob in it
  // Their times are in cloud_boss.js, where they are drawn
  auction: {
    kind: { hp: 4300, r: 1.9, h: 6.4, mid: 3.4, speed: 3.6, wash: 900, xp: 900, dmg: 15, heavy: 2, solder: 3, boss: 1, aim: [4.0, 2.7] },
    step(dt, d, to, H) {
      const G = this.G, z = this.home, ph = this.hp > this.max * .66 ? 0 : this.hp > this.max * .33 ? 1 : 2; if (ph !== this.phase) { if (this.phase !== undefined) { this.shield = 0; G.sale = null; this.pos.y = z.y; this.to('roar'); this.plan = null; this.fresh = 1; G.emit('roar', { f: this, ph }); const L = ph === 1 ? ['packer', 'packer', 'packer', 'floater', 'floater'] : ['mover', 'mover', 'floater', 'floater', 'drone']; L.forEach((t, i) => G.spawnAt(t, z.x + sin(i * 1.26) * 10, z.y, z.z + cos(i * 1.26) * 10)); } this.phase = ph; }
      const st = this.st, face = r => { this.yaw = turn(this.yaw, to, dt * r); }, floor = (x, z_) => { const l = hypot(x - z.x, z_ - z.z), R = 13.6; return l > R ? [z.x + (x - z.x) / l * R, z.z + (z_ - z.z) / l * R] : [x, z_]; };
      if (st === 'enter') return; if (st === 'roar') { face(1.5); if (this.s > 2.4) this.next(ph); return; }
      if (st === 'move') { if (this.s < dt * 1.5 || !this.goal) { this.tic = ((this.tic ?? -1) + 1) % 3; const w = atan2(this.pos.x - z.x, this.pos.z - z.z) + (this.way = -(this.way || 1)) * rnd(1, 2), r = rnd(3, 6); this.goal = new V3(z.x + sin(w) * r, z.y, z.z + cos(w) * r); } const ex = this.goal.x - this.pos.x, ez = this.goal.z - this.pos.z, l = hypot(ex, ez), T = 1.4 - ph * .15, v = min(l * 1.7, (this.k.speed + ph * .7) * min(1, this.s * 2.5)) * (this.s > T - .4 ? .25 : 1); face(2.2); if (l > .1) { this.pos.x += ex / l * v * dt; this.pos.z += ez / l * v * dt; } this.moveV = v; if (this.s > T) { this.moveV = 0; if (!this.plan?.length) return this.next(ph); this.to(this.plan.shift()); this.n = 0; } return; }
      this.moveV = 0;
      const near = (p, r, y = 2.6) => hypot(H.pos.x - p.x, H.pos.z - p.z) < r && H.pos.y - z.y < y, at = (x, y, p) => p.set(this.pos.x + cos(this.yaw) * x + sin(this.yaw) * y, z.y, this.pos.z - sin(this.yaw) * x + cos(this.yaw) * y), word = W => { while (this.n < W.length && this.s > W[this.n]) { G.emit('call', { f: this, w: this.n === W.length - 1 ? 'gone' : 'going', n: this.n }); this.n++; } }, jump = (u, h) => { /* the body goes from this.from to this.land in a high arc */ const q = clamp(u, 0, 1), A = this.from, L = this.land; this.pos.set(A.x + (L.x - A.x) * q, z.y + h * 4 * q * (1 - q), A.z + (L.z - A.z) * q); }; if (st !== 'gavel' && st !== 'house') this.pos.y = z.y;
      // ---- going, going, gone
      if (st === 'gavel') {
        if (!this.did) { this.did = 1; this.n = 0; this.words = CALL.words[ph]; this.raps = 0; this.mark ??= new V3(); this.rap ??= [new V3(), new V3()]; this.from ??= new V3(); this.land ??= new V3(); this.size = 4 - ph * .35; }
        const W = this.words, up = W[2], hit = up + CALL.fly, i = this.raps; word(W);
        if (i < 2) { const T = W[i], p = this.rap[i]; if (this.s < T - .34) { face(2.6); at(...CALL.at[i], p); } if (this.s > T - .7) G.warn(p, 2.1, clamp((this.s - T + .7) / .7, 0, 1)); if (this.s >= T) { this.raps++; G.emit('rap', { f: this, p: p.clone() }); G.smash(p, 1.8); if (near(p, 2.1, 1.4)) G.hurt(this.k.dmg * .7, p, 1.6); } return; }
        if (this.s < up) { /* he crouches, and the ring runs after Hob until he leaves the ground */ face(4); const [x, y] = floor(H.pos.x + H.vel.x * .3, H.pos.z + H.vel.z * .3), k = this.s < W[1] + .06 ? 1 : min(1, dt * 7); this.mark.set(this.mark.x + (x - this.mark.x) * k, z.y, this.mark.z + (y - this.mark.z) * k); G.warn(this.mark, this.size, clamp((this.s - W[1]) / (hit - W[1]), 0, 1)); return; }
        if (this.did === 1) { this.did = 2; this.from.copy(this.pos); const w = atan2(this.mark.x - this.pos.x, this.mark.z - this.pos.z), [x, y] = floor(this.mark.x - sin(w) * CALL.reach, this.mark.z - cos(w) * CALL.reach); this.land.set(x, z.y, y); G.emit('upsy', { f: this }); }
        if (this.s < hit) { this.yaw = turn(this.yaw, atan2(this.mark.x - this.pos.x, this.mark.z - this.pos.z), dt * 12); jump((this.s - up) / CALL.fly, 3.2); G.warn(this.mark, this.size, clamp((this.s - W[1]) / (hit - W[1]), 0, 1)); return; }
        if (this.did === 2) { this.did = 3; jump(1, 0); const p = this.mark.clone(); G.emit('pound', { p, k: 1.4 }); G.smash(p, 3); if (near(p, this.size + .1)) G.hurt(this.k.dmg, p, 2.2); G.ring(p, 13 + ph * 3, 8.5 + ph); }
        if (this.s > hit + (this.plan?.length ? CALL.stuck : .2)) this.next(ph); return;
      }
      // ---- the floor sale: the stage is cut like a cake. He points out the pieces that are sold, one after the other; when his hammer comes down they go up in the air, the others are safe
      if (st === 'sell') {
        if (!this.did) { this.did = 1; this.n = this.told = 0; this.face0 = undefined; const w = atan2(H.pos.x - z.x, H.pos.z - z.z), W = CAKE; this.cut = w - PI / W; this.sold = [0, ph > 1 ? 2 : 1, 3].slice(0, 1 + ph); if (random() < .5) this.sold = this.sold.map(i => -i); let n = 0; const L = this.lot ??= Array.from({ length: 18 }, () => new V3()); for (const i of this.sold) for (const [q, l] of [[.5, 3.4], [.27, 7.6], [.73, 7.6], [.18, 12], [.5, 12], [.82, 12]]) { const u = this.cut + (i + q) * 2 * PI / W; L[n++].set(z.x + sin(u) * l, z.y, z.z + cos(u) * l); } for (const q of L) q.quiet = 1; /* cloud.js draws the slices, in gold */ this.from = this.pos.clone(); }
        const { say, hit } = SALE, m = this.sold.length, go = sm(0, .62, this.s); this.pos.x = this.from.x + (z.x - this.from.x) * go; this.pos.z = this.from.z + (z.z - this.from.z) * go; this.moveV = this.s < .6 ? hypot(z.x - this.from.x, z.z - this.from.z) * 1.6 : 0; word(SALE.words);
        while (this.told < m && this.s > say[this.told]) { this.told++; G.emit('lotup', { f: this, n: this.told }); } const i = min(m - 1, this.s < say[this.told] - .3 ? max(0, this.told - 1) : this.told);
        if (this.s < hit) { const b = hit - SALE.spin; if (this.s > b) { /* once round on his wheel, and up */ this.face0 ??= this.yaw; this.yaw = this.face0 + 2 * PI * sm(b, hit - SALE.spun, this.s); const u = clamp((this.s - hit + SALE.leap) / SALE.leap, 0, 1); this.pos.y = z.y + 3.5 * 4 * u * (1 - u); if (this.did === 1) { this.did = 1.5; G.emit('whirl', { f: this }); } } else this.yaw = turn(this.yaw, this.s > say[m - 1] + .3 ? to : this.cut + (this.sold[i] + .5) * 2 * PI / CAKE, dt * 9); G.sale = { f: this, cut: this.cut, sold: this.sold.slice(0, this.told), k: this.sold.map((q, j) => clamp((this.s - say[j]) / (hit - say[j]), 0, 1)), t: G.time }; for (let j = 0; j < this.told * 6; j++) G.warn(this.lot[j], 2.15, G.sale.k[j / 6 | 0]); }
        else if (this.did < 2) { this.did = 2; this.pos.y = z.y; this.yaw = this.face0; G.sale = null; const up = p => { if (hypot(p.x - z.x, p.z - z.z) > 16.4 || abs(p.y - z.y) > 3) return false; const w = atan2(p.x - z.x, p.z - z.z) - this.cut, i = floor_(((w % (2 * PI)) + 2 * PI) % (2 * PI) / (2 * PI) * CAKE); return this.sold.some(q => (q + CAKE) % CAKE === i); }; G.emit('pound', { p: at(...SALE.at, new V3()), k: 1.8 }); G.emit('sold', { cut: this.cut, sold: [...this.sold], L: this.lot.slice(0, m * 6).map(q => q.clone()) }); if (up(H.pos) && H.pos.y - z.y < 1.2) { G.hurt(this.k.dmg, z, 1.2); if (!H.dead) H.vel.y = 13; } for (const f of [...G.foes]) if (!f.k.boss && !f.k.fly && !f.dead && up(f.pos)) f.die({ flat: true }); }
        if (this.s > hit + SALE.end) this.next(ph); return;
      }
      // ---- everything must go: his back to Hob, head down in the chest, and it all comes flying over his shoulder. The grand piano comes last
      if (st === 'lots') {
        if (!this.did) { this.did = 1; this.n = 0; this.many = 4 + ph * 2; } const m = this.many, T = LOTS.big(m), late = this.s > T + LOTS.turn; this.yaw = turn(this.yaw, late ? to : to + PI, dt * (this.s < .7 || late ? 7 : .8));
        while (this.n < m && this.s > LOTS.at(this.n)) { const i = this.n++, [x, y] = floor(H.pos.x + (i % 3 ? rnd(-5, 5) : H.vel.x * .4), H.pos.z + (i % 3 ? rnd(-5, 5) : H.vel.z * .4)); G.lob(this, a.set(1.3, 5.2, -1.1), new V3(x, z.y, y), 11, 1.3); const q = G.lobs.at(-1); q.snow = true; q.lot = i % LOTS.kinds; }
        if (this.n === m && this.s > T) { this.n++; const [x, y] = floor(H.pos.x, H.pos.z), p = new V3(x, z.y, y); G.lob(this, a.set(0, 6.2, -.8), p, 15, 1.45); const q = G.lobs.at(-1); q.snow = true; q.lot = 'piano'; q.r = 3.2; q.spin = 0; G.emit('heaveho', { f: this }); G.later.push([1.45, () => G.emit('grand', { p })]); }
        if (this.s > T + LOTS.end) this.next(ph); return;
      }
      // ---- a house drops over him and he hops after Hob in it. It turns slowly, so run round behind it
      if (st === 'house') {
        if (!this.did) { this.did = 1; this.n = 0; this.hop = 0; this.hops = 2 + ph; this.mark ??= new V3(); this.from ??= new V3(); this.land ??= new V3(); this.pos.y = z.y; } const E = HOUSE, u = this.s - E.first - this.n * E.each, end = E.first + this.hops * E.each;
        if (this.s < E.drop) { face(2.5); G.warn(this.mark.copy(this.pos), 3.2, this.s / E.drop); return; } if (this.did === 1) { this.did = 2; this.shield = 1; G.emit('homedrop', { f: this, p: this.pos.clone() }); if (near(this.pos, 3.3)) G.hurt(8, this.pos, 1.6); }
        if (this.n < this.hops) {
          if (u < E.squat) { face(1.1 + ph * .15); this.hop = 0; if (u > 0) { let [x, y] = floor(H.pos.x + H.vel.x * .3, H.pos.z + H.vel.z * .3); const l = hypot(x - this.pos.x, y - this.pos.z), q = min(1, E.far / max(l, .1)); this.mark.set(this.pos.x + (x - this.pos.x) * q, z.y, this.pos.z + (y - this.pos.z) * q); G.warn(this.mark, 3.1, u / (E.squat + E.air)); } }
          else { if (!this.hop) { this.hop = 1; this.from.copy(this.pos); this.land.copy(this.mark); G.emit('homehop', { f: this }); } jump((u - E.squat) / E.air, 3.4); G.warn(this.mark, 3.1, min(1, u / (E.squat + E.air))); if (u >= E.squat + E.air) { this.hop = 0; this.n++; this.pos.y = z.y; const p = this.pos.clone(); G.emit('pound', { p, k: 1.2 }); G.emit('homeland', { f: this }); G.smash(p, 3); if (near(p, 3.2)) G.hurt(this.k.dmg, p, 2.2); G.ring(p, 11 + ph * 2, 8 + ph); } }
        }
        else { this.pos.y = z.y; if (this.s > end + E.tip && this.shield) { this.shield = 0; G.emit('hometip', { f: this }); } if (this.s > end + E.end) return this.next(ph); }
        /* nobody stands inside its walls */ if (this.shield) { const x = H.pos.x - this.pos.x, y = H.pos.z - this.pos.z, l = hypot(x, y) || .1; if (l < 3.3 && H.pos.y < this.pos.y + 4 && H.pos.y + 1 > this.pos.y && !H.dead) { const k = min(3.3 - l, dt * 14) / l, [p, q] = floor(H.pos.x + x * k, H.pos.z + y * k); H.pos.x = p; H.pos.z = q; } } return;
      }
      if (st === 'hot') { if (this.s > 5 - ph * .3) { G.emit('cool', { f: this }); this.next(ph); } return; }
      this.next(ph);
    },
    draw(dt, t, f, b, fx, G, LX, LZ, TW) { (this.boss ??= new Auctioneer(this)).step(dt, t, fx, G, LX, LZ, TW); },
  },
};
