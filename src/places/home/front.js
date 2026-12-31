// The harbor front by night. The house on four legs: it stands over the square, gets up when half of the first robots are gone or after a while and strides to and fro. Where a foot comes down is marked, and whoever is under it is flat, robots too.
// When the fight is won it goes to its place and kneels. Whoever walks in is carried up to the roofs. What stands there: bake/home_parts/front.py
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { state, lit } from '../home_rules.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, sign, PI } = Math, a = new V3();
// step: metres its body goes with one pair of feet, T: seconds for that, plant: how long all four stand, lift: how high a foot goes. r: how far a foot reaches, low: how far it goes down to kneel, up: seconds for that, wait: how long he stands in it before it goes, sleep: how long into the fight it stands still at most
export const WALK = { step: 2, T: 1.35, plant: .22, lift: 1.5, r: 1.55, low: 4.12, up: 3.2, wait: .7, sleep: 12, dmg: 9 };
const ease = k => k * k * (3 - 2 * k), rod = (x, z) => { const p = []; for (const [w, h, y] of [[1.7, .34, .34], [.34, 5.9, 5.9]]) p.push(...new THREE.BoxGeometry(w, h, w).translate(x, y - h / 2, z).toNonIndexed().attributes.position.array); return p; };
export class Walker {
  constructor(G, e) {
    this.G = G; const [X, Y, Z] = e.p, [lx, lz] = e.legs; this.X = X; this.Y = Y; this.Z = Z; this.gy = e.ground; this.lo = e.lo; this.hi = e.hi; this.lx = lx; this.lz = lz;
    // boxes this small, so that nobody who stands between the legs counts as stuck in it
    const add = (n, tag, shape, r) => { const m = new Mover(n, .1, .1, .1, tag, shape); m.r = r; G.ph.movers.push(m); return m; };
    this.m = add('walker', 3, e.shape, 9); this.feet = [[[1, 1], [-1, -1]], [[1, -1], [-1, 1]]].map((L, i) => ({ L, m: add('foot' + i, 11, L.flatMap(([sx, sz]) => rod(sx * lx, sz * lz)), 9), x: 0, y: 0, from: 0 }));
    const won = G.done.has('z:square'); this.x = this.x0 = won ? X : e.x0; this.dir = 1; this.y = won ? -WALK.low : 0; this.st = won ? 'low' : 'still'; this.t = 0; this.pair = 0; for (const f of this.feet) f.x = f.from = this.x; this.set(0);
  }
  to(st) { this.st = st; this.t = 0; }
  set(dt) { const m = this.m, put = (m, x, y) => { a.copy(m.pos); m.pos.set(x, y, this.Z); if (dt > 0) m.vel.copy(m.pos).sub(a).divideScalar(dt); }; put(m, this.x, this.Y + this.y); for (const f of this.feet) put(f.m, f.x, this.gy + f.y); }
  spots(f, x = f.x) { return f.L.map(([sx, sz]) => (this.marks ??= [new V3(), new V3()])[sx > 0 ? 0 : 1].set(x + sx * this.lx, this.gy, this.Z + sz * this.lz)); }
  // under its floor, or in the way of it
  under(p, m = 0) { return abs(p.x - this.x) < 5.4 + m && abs(p.z - this.Z) < 4.7 + m && p.y < this.Y + this.y - .2; }
  inside(H) { return H.st === 'ground' && H.gnd?.mover === this.m && abs(H.pos.x - this.x) < 3.3 && abs(H.pos.z - this.Z) < 2.6 && abs(H.pos.y - this.Y - this.y) < .5; }
  // on its way home, after the fight, it hurts nobody any more and only pushes him aside
  stamp(f) {
    const G = this.G, H = G.hero; for (const q of this.spots(f)) {
      const p = q.clone(), d = o => hypot(o.x - p.x, o.z - p.z); G.emit('hstep', { p }); G.smash(p.clone().setY(p.y + .4), 1.1, { hot: true });
      if (d(H.pos) < WALK.r && abs(H.pos.y - p.y) < 1.2 && !H.dead) { if (!G.zones.square.fin) G.hurt(WALK.dmg, p, 1.8); const l = d(H.pos) || 1, x = (H.pos.x - p.x) / l || 1, z = (H.pos.z - p.z) / l; H.pos.x = p.x + x * max(l, 1.35); H.pos.z = p.z + z * max(l, 1.35); }
      for (const o of [...G.foes]) if (!o.dead && !o.k.boss && !o.k.fly && d(o.pos) < WALK.r + .1 && abs(o.pos.y - p.y) < 1.5) o.t === 'packer' ? o.die({ flat: true }) : o.hit(120, p, { push: 9, lift: 5 });
    }
  }
  // one pair goes from where it stands to where the body will be, the other stays where it is
  stride(dt, goal) {
    const f = this.feet[this.pair], T = WALK.T; if (this.t - dt <= 0) { const d = goal - this.x; this.x0 = this.x; this.go = sign(d) * min(WALK.step, abs(d)); f.from = f.x; f.goal = this.x + this.go + (abs(d) > WALK.step ? this.go / 2 : 0); }
    const k = min(1, this.t / T), on = this.t < T; this.x = this.x0 + this.go * ease(k); f.x = f.from + (f.goal - f.from) * ease(min(1, k / .8)); f.y = on ? WALK.lift * (k < .8 ? sin(k / .8 * PI / 2) ** .7 : 1 - ((k - .8) / .2) ** 2) : 0;
    if (on) for (const p of this.spots(f, f.goal)) this.G.warn(p, WALK.r, k, 1); else if (this.t - dt < T) this.stamp(f); this.y = on ? 0 : -.12 * sin(min(1, (this.t - T) / WALK.plant) * PI);
    if (this.t >= T + WALK.plant) { this.t = 0; this.pair = 1 - this.pair; return abs(goal - this.x) < .01 && this.feet.every(f => abs(f.x - this.x) < .01); } return false;
  }
  step(dt) {
    const G = this.G, H = G.hero, z = G.zones.square; this.t += dt;
    if (this.st === 'still') { if (z.fin) this.to('home'); else if (z.wave > 0 || z.wave === 0 && (z.left <= 3 || (this.on = (this.on || 0) + dt) > WALK.sleep)) { this.on = 0; this.to('wake'); G.emit('hwake', { p: this.m.pos.clone() }); } }
    else if (this.st === 'wake') { this.y = .10 * sin(this.t * 34) * max(0, 1 - this.t / 1.3); if (this.t > 1.5) { this.y = 0; this.to('walk'); } }
    else if (this.st === 'walk') {
      // he fell and starts again: so does it
      if (z.wave < 0 && !z.fin) { this.x = this.W0 ?? this.x; this.y = 0; for (const f of this.feet) { f.x = this.x; f.y = 0; } this.pair = this.on = 0; this.to('still'); }
      else { this.stride(dt, z.fin ? this.X : this.dir > 0 ? this.hi : this.lo); if (this.t === 0) { if (z.fin) this.st = 'home'; else if (abs((this.dir > 0 ? this.hi : this.lo) - this.x) < .01) this.dir *= -1; } }
    }
    else if (this.st === 'home') { if (this.stride(dt, this.X)) { this.y = 0; this.to('high'); this.rode = true; } }
    else if (this.st === 'high') { const on = this.inside(H); if (!on) this.rode = false; const back = !on && H.pos.y < this.gy + 2.5 && !this.under(H.pos, .3) && this.t > 1; if (back || on && !this.rode && (this.on = (this.on || 0) + dt) > WALK.wait * 1.6) { this.rode = on; this.to('down'); G.emit('hkneel', { p: this.m.pos.clone() }); } if (!on) this.on = 0; }
    else if (this.st === 'low') { const on = this.inside(H); if (!on) this.rode = false; this.on = on && !this.rode ? (this.on || 0) + dt : 0; if (this.on > WALK.wait) { this.rode = true; this.to('up'); G.emit('hrise', { p: this.m.pos.clone() }); } }
    else { // up or down; it waits when he stands under it
      if (this.st === 'down' && this.under(H.pos)) this.t = max(0, this.t - dt); const k = min(1, this.t / WALK.up); this.y = -WALK.low * (this.st === 'up' ? 1 - ease(k) : ease(k)); if (k >= 1) { const d = this.st === 'up' ? 'high' : 'low'; this.on = 0; this.to(d); G.emit('hset', { p: this.m.pos.clone(), low: d === 'low' }); } }
    this.set(dt);
  }
}
// the front comes after the hill: until its lamps are on, the house that lies across the way is boarded up and nobody waits on the square. Whoever is already inside gets out. From the quay before it a balloon goes up to the street that leads to the hill
const boards = G => { const p = G.hero.pos, d = G.doors.shutter; if (d && !d.open && (lit(G, 'hill') || lit(G, 'front') || G.zones.square.fin || p.x > -44 && p.x < -18 && p.z > 10.4 && p.z < 17.2 && p.y < 7)) G.open('shutter'); };
export default {
  id: 'front', place: { live: true }, held: (G, z) => z.id === 'square' && !lit(G, 'hill'),
  more: [{ k: 'door', id: 'shutter', p: [-24.75, 3.4, 10.1], a: 0, w: 4.2, h: 2.75 }, { k: 'balloon', id: 'onward', p: [-47.5, 3.2, -10], to: [-99, 17, -14], over: 5.5 }],
  ent(G, e) { if (e.k !== 'walker') return false; G.done.add('lit:sleeper'); const w = state(G).walker = new Walker(G, e); w.W0 = e.x0; return true; },
  before(G, dt) { boards(G); state(G).walker?.step(dt); },
  make(X) {
    const { THREE, snd } = X, W = X.world(), own = {}, A = new THREE.Matrix4(); for (const m of W.chunks) { const n = m.userData.own; if (n === 'walker' || /^(foot|slide)_[ab]$/.test(n || '')) { m.updateMatrix(); (own[n] ??= []).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); } }
    const move = (n, x, y) => { A.makeTranslation(x, y, 0); for (const o of own[n] || []) { o.m.matrix.multiplyMatrices(A, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(A); } }, near = p => max(0, 1 - p.distanceTo(X.G.hero.pos) / 28);
    return {
      on: {
        hwake({ p }) { snd('beam', p, 1.2); snd('steam', p); X.cam.hit(.5); if (!X.G.said.has('h_walks')) { X.G.said.add('h_walks'); X.say('h_walks'); } }, hstep({ p }) { snd('slam', p, .8); X.cam.hit(.55 * near(p)); X.fx.puff(p, 10, '#8d8a86', .6, 3.4, .6); },
        hkneel({ p }) { snd('steam', p); snd('beam', p, .5); }, hrise({ p }) { snd('steam', p); snd('beam', p, .6); }, hset({ p, low }) { snd(low ? 'slam' : 'metal', p, .6); X.cam.hit(.3 * near(p)); },
      },
      tick(dt, G) { const w = G.home?.walker; if (!w) return; move('walker', w.x - w.X, w.y); ['a', 'b'].forEach((k, i) => { const f = w.feet[i]; move('foot_' + k, f.x - w.X, f.y); move('slide_' + k, f.x - w.X, w.y); }); },
    };
  },
};
