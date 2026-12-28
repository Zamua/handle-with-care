// The house on the crane: it hangs beside the first street and is shaken until all three lamps on the crane are on. Then its door can be opened. Once he is inside the crane carries it off, tips it, and the furniture slides; over Hob's lane the ropes snap, it falls through the net, and its four walls fall outwards.
// Only the rules. Inside, everything is worked out in the house's own space: u to its right (x), y above its floor, w to its front (z). S.p is the middle of its floor, S.q how it hangs
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { ready, tear, state } from '../home_rules.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, min, max, abs, hypot, PI, sign } = Math, clamp = (x, a, b) => min(b, max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, a = new V3(), b = new V3(), c = new V3(), qi = new Q4(), qd = new Q4();
export const SIZE = { u: 4.5, w: 4, h: 4.2, wall: .22, floor: .35 }, IN = [SIZE.u - SIZE.wall, SIZE.w - SIZE.wall], DOOR = { w: .9, h: 2.75 };
export const HANG = [-89.8, 18.3, 1.5], DROP = [-80.4, 27.3], REST = 8.3, OVER = 21.8, MAST = [-93.2, -7.6], JIB = 37, SAG = 14.9;
// what stands in it: half its width, half its depth, its height, where it stands at first
export const THINGS = [['wardrobe', .75, .38, 2.1, 1.6, -3.2], ['sofa', 1.05, .46, .86, 1.4, 3.0], ['table', .82, .56, .76, 1.5, .2], ['dresser', .62, .32, .96, -1.6, -3.3], ['chair', .5, .5, .92, 3.4, 1.5], ['chest', .52, .34, .5, -2.2, 3.2], ['clock', .3, .26, 2.0, 3.8, -2.4]];
// the ride. When the floor begins to tip, where to (x, z), how steep; between them it hangs level again
const RIDE = 27.5, TIPS = [[2.6, 1, .15, .19], [6.7, -1, -.2, .24], [10.6, .25, 1, .25], [14.2, -.2, -1, .28], [17.8, 1, .4, .30], [21.2, -1, .5, .33], [24.6, .3, -1, .26]], TIP = { up: 1.15, hold: 1.5, down: .7 };
const box = (x0, x1, y0, y1, z0, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed().attributes.position.array, join = L => { const n = L.reduce((s, l) => s + l.length, 0), o = new Float32Array(n); let i = 0; for (const l of L) { o.set(l, i); i += l.length; } return o; };
const shell = () => { const { u, w, h, wall: t, floor: f } = SIZE, D = DOOR; return join([box(-u, u, -f, 0, -w, w), box(u - t, u, 0, h, -w, w), box(-u, u, 0, h, -w, -w + t), box(-u, u, 0, h, w - t, w), box(-u, -u + t, 0, h, -w, -D.w), box(-u, -u + t, 0, h, D.w, w), box(-u, -u + t, D.h, h, -D.w, D.w)]); };
export class House {
  constructor(G) {
    this.p = new V3(...HANG); this.q = new Q4(); this.v = new V3(); this.om = new V3(); this.lean = new V3(); this.G = G; const at = this.at.bind(this), mk = (id, r, shape, tag = 3) => { const m = new Mover(id, r, r, r, tag, shape); m.r = r; m.pos = this.p; m.q = this.q; m.vel = this.v; m.at = at; m.on = false; G.ph.movers.push(m); return m; }, { u, w, h, wall: t } = SIZE;
    this.m = mk('house', 9, shell()); this.lid = mk('house:lid', 9, box(-u - .3, u + .3, h, h + .3, -w - .3, w + .3)); this.door = mk('house:door', 6, box(-u + .04, -u + .16, 0, DOOR.h, -DOOR.w, DOOR.w));
    this.flat = [new Mover('house:floor', u * 2, .3, w * 2, 3), ...[[u + h / 2, 0, h, w * 2], [-u - h / 2, 0, h, w * 2], [0, w + h / 2, u * 2, h], [0, -w - h / 2, u * 2, h]].map(([x, z, sx, sz]) => { const m = new Mover('house:wall', sx, .2, sz, 3); m.pos.set(DROP[0] + x, 8.2, DROP[1] + z); return m; })]; this.flat[0].pos.set(DROP[0], REST, DROP[1]); for (const m of this.flat) { m.on = false; G.ph.movers.push(m); }
    this.L = THINGS.map(([id, hu, hw, th, x, z]) => { const m = new Mover('thing:' + id, hu * 2, th, hw * 2, 3), o = { id, hu, hw, h: th, u: x, w: z, u0: x, w0: z, vu: 0, vw: 0, m }; m.q = new Q4(); m.crate = true; m.at = (p, o2 = new V3()) => this.at(p, o2).add(c.set(o.vu, 0, o.vw).applyQuaternion(this.q)); m.on = false; G.ph.movers.push(m); return o; });
    this.set(G.done.has('net') ? 'gone' : 'shake');
  }
  set(st) { this.st = st; this.t = 0; if (st === 'shake' || st === 'calm') { this.open = 0; this.roof = true; this.flop = 0; this.slip = null; this.lean.set(0, 0, 0); this.p.set(...HANG); for (const o of this.L) { o.u = o.u0; o.w = o.w0; o.vu = o.vw = 0; } } const on = st !== 'gone' && st !== 'flop' && st !== 'flat'; this.m.on = on; this.lid.on = on && this.roof; for (const o of this.L) o.m.on = on; if (!on) this.door.on = false; for (const m of this.flat) m.on = st === 'flat'; this.flat[0].on ||= st === 'flop'; }
  // how fast a spot of it moves
  at(p, o = new V3()) { return o.copy(this.om).cross(a.copy(p).sub(this.p)).add(this.v); }
  in(p, o) { return o.copy(p).sub(this.p).applyQuaternion(qi.copy(this.q).invert()); }
  out(p) { return p.applyQuaternion(this.q).add(this.p); }
  get riding() { return this.st === 'ride' || this.st === 'net' || this.st === 'drop'; }
  before(dt, I) {
    const G = this.G, H = G.hero; if (this.st === 'gone' || this.st === 'flat') return; const t = this.t += dt, p0 = b.copy(this.p), q0 = qd.copy(this.q), L = this.lean; let x = HANG[0], y = HANG[1], z = HANG[2], swing = 1.2; const near = hypot(H.pos.x - HANG[0], H.pos.z - HANG[2]) < 60;
    if (this.st === 'shake') { if (!near && !(G.time < .1)) return; if (ready(G)) { this.set('calm'); G.emit('housecalm', { p: this.p }); } else { const k = max(0, sin(t * .9)) ** 2; L.set(sin(t * 7.1) * .05 * k, 0, sin(t * 5.3 + 1) * .09 * k); y += abs(sin(t * 6.4)) * .22 * k; if (k > .5 && (this.rattle = (this.rattle || 0) - dt) < 0) { this.rattle = .42; G.emit('rattle', { p: this.p, k }); } } }
    if (this.st === 'calm') { L.multiplyScalar(1 - min(1, dt * 3)); const at = this.step ??= new V3(HANG[0] - SIZE.u - 1, HANG[1], HANG[2]); if (!this.knock) { if (at.distanceTo(H.pos) < 1.9 && !H.dead && !H.lock && !G.near) { G.near = { k: 'part', say: 'Knock', i: 'door', p: at, h: 2.2 }; if (I.act) { I.act = false; this.knock = 1e-6; G.emit('knock', { p: at.clone().setY(at.y + 1.3) }); } } } else { this.knock += dt; if (this.knock > .8) { if (!this.open) G.emit('houseopen', { p: at }); this.open = min(1, this.open + dt * 2.2); } this.in(H.pos, a); if (this.open === 1 && abs(a.x) < IN[0] - 1 && abs(a.z) < IN[1] && a.y > -.3 && a.y < 3) { this.st = 'shut'; this.t = 0; G.emit('houseshut', { p: at }); } } }
    else if (this.st === 'shut') { this.open = max(0, this.open - dt * 3.4); if (t > 1.3) { this.st = 'ride'; this.t = 0; this.knock = 0; G.emit('houseride', {}); } }
    else if (this.st === 'ride') {
      const k = sm(1.2, RIDE - 1.6, t); let lx = 0, lz = 0; for (const [i, [t0, tx, tz, n]] of TIPS.entries()) { const s = t - t0; if (s < 0 || s > TIP.up + TIP.hold + TIP.down) continue; if (this.tip !== i) { this.tip = i; G.emit('housetip', { i, x: tx, z: tz }); } const e = sm(0, TIP.up, s) * (1 - sm(TIP.up + TIP.hold, TIP.up + TIP.hold + TIP.down, s)) * n, l = hypot(tx, tz); lx += tx / l * e; lz += tz / l * e; }
      L.set(lx + sin(t * 1.7) * .012, 0, lz + sin(t * 1.3) * .012); const w = sm(0, 4, t); x += (DROP[0] - HANG[0]) * k; z += (DROP[1] - HANG[2]) * k; y += (OVER - HANG[1]) * w + sin(t * 2.1) * .12 * w; swing = 4 * w + 1.2 * (1 - w);
      if (t > RIDE) { this.st = 'net'; this.t = 0; this.roof = false; this.lid.on = false; this.vy = 0; this.y1 = this.p.y; const N = state(G).net; if (N?.top) N.top.pos.y = -20; G.emit('snap', { p: this.p.clone().setY(this.p.y + SIZE.h) }); }
    } else if (this.st === 'net') { // down into the net: it gives, holds it for a moment, and gives way
      x = DROP[0]; z = DROP[1]; const s = SAG + .35; if (!this.caught) { this.vy -= 26 * dt; y = this.y1 + (this.dy = (this.dy || 0) + this.vy * dt); if (y < 16.4) { this.caught = 1e-6; this.y2 = y; G.emit('netcatch', { p: this.p.clone() }); } } else { this.caught += dt; const u = this.caught; y = s + (this.y2 - s) * Math.exp(-u * 5) * cos(u * 9) - .25 * sm(.6, 1.5, u); L.set(sin(u * 5) * .07, 0, cos(u * 4) * .05); if (u > 1.55) { this.st = 'drop'; this.t = 0; this.vy = -1; tear(G, this.p.clone()); } }
      const N = state(G).net; if (N?.dent && this.caught) { N.dent.p.set(x, y - .35, z); N.dent.t = 0; N.dent.k = 1.3 * min(1, this.caught * 8); N.dent.wide = 6.4; } L.multiplyScalar(this.caught ? 1 : 1 - min(1, dt * 6));
    } else if (this.st === 'drop') { x = DROP[0]; z = DROP[1]; this.vy -= 26 * dt; y = max(REST, this.p.y + this.vy * dt); L.multiplyScalar(1 - min(1, dt * 7)); if (y <= REST) { y = REST; L.set(0, 0, 0); this.land = true; } }
    else if (this.st === 'flop') { x = DROP[0]; y = REST; z = DROP[1]; const k = max(0, t - .75); this.flop = min(1, (k / .8) ** 2); if (this.flop === 1) { this.set('flat'); G.bossAt = 40; G.emit('houseflat', { p: this.p }); return; } if (k > 0 && !this.cr) { this.cr = true; G.emit('houseflop', { p: this.p }); } }
    const l = hypot(L.x, L.z); if (l > 1e-5) this.q.setFromAxisAngle(a.set(L.z / l, 0, -L.x / l), l); else this.q.identity(); this.p.set(x - L.x * swing, y, z - L.z * swing);
    // its speed, for whoever stands in it
    if (dt > 1e-5) { this.v.copy(this.p).sub(p0).divideScalar(dt); qi.copy(this.q).multiply(q0.invert()); const s = 2 / dt * (qi.w < 0 ? -1 : 1); this.om.set(qi.x * s, qi.y * s, qi.z * s); if (this.v.length() > 40) { this.v.set(0, 0, 0); this.om.set(0, 0, 0); } }
    // the camera may go out through its walls once he is in (what is in its way is not drawn, see finale_make.js)
    this.m.thru = this.lid.thru = this.door.thru = this.st === 'shut' || this.riding;
    this.door.on = this.m.on && this.open < .35; if (this.st === 'shake' || this.st === 'calm' || this.st === 'shut') { this.put(); return; }
    this.slide(dt); this.put();
    if (this.land) { this.land = false; this.v.set(0, 0, 0); this.om.set(0, 0, 0); this.set('flop'); this.cr = false; H.stun = 0; if (H.st === 'ground') H.gnd = null; G.emit('houseland', { p: this.p.clone() }); for (const o of this.L) G.emit('smashed', { id: o.id, p: this.out(new V3(o.u, o.h / 2, o.w)) }); }
  }
  put() { for (const o of this.L) { o.m.pos.set(o.u, o.h, o.w).applyQuaternion(this.q).add(this.p); o.m.q.copy(this.q); o.m.vel.copy(this.v); } }
  // the furniture follows the floor
  slide(dt) {
    const G = this.G, L = this.lean, free = this.st !== 'ride'; for (const o of this.L) {
      const l = hypot(L.x, L.z), v = hypot(o.vu, o.vw), grip = o.id === 'wardrobe' || o.id === 'sofa' ? .115 : .09; if (l < grip && v < .15) { o.vu = o.vw = 0; continue; } const ac = 15; o.vu += L.x * ac * dt; o.vw += L.z * ac * dt; const f = min(v, 1.25 * dt); if (v > 1e-4) { o.vu -= o.vu / v * f; o.vw -= o.vw / v * f; } if (free) { o.vu *= 1 - min(1, dt * 3); o.vw *= 1 - min(1, dt * 3); }
      o.u += o.vu * dt; o.w += o.vw * dt; if (v > 1 && (o.sq = (o.sq || 0) - dt) < 0) { o.sq = .35; G.emit('scrape', { p: this.out(a.set(o.u, .1, o.w)).clone(), k: v }); }
    }
    for (let n = 0; n < 3; n++) { this.walls(); for (let i = 0; i < this.L.length; i++) for (let j = 0; j < i; j++) { const A = this.L[i], B = this.L[j], x = A.u - B.u, z = A.w - B.w, ox = A.hu + B.hu + .03 - abs(x), oz = A.hw + B.hw + .03 - abs(z); if (ox <= 0 || oz <= 0) continue; if (ox < oz) { const s = sign(x) || 1; A.u += s * ox / 2; B.u -= s * ox / 2; const m = (A.vu + B.vu) / 2; if ((A.vu - B.vu) * s < 0) A.vu = B.vu = m; } else { const s = sign(z) || 1; A.w += s * oz / 2; B.w -= s * oz / 2; const m = (A.vw + B.vw) / 2; if ((A.vw - B.vw) * s < 0) A.vw = B.vw = m; } } } this.walls();
  }
  walls() { for (const o of this.L) { const U = IN[0] - o.hu - .02, W = IN[1] - o.hw - .02; if (abs(o.u) > U) { if (o.vu * o.u > 0) { this.bang(o, abs(o.vu)); o.vu *= -.16; } o.u = clamp(o.u, -U, U); } if (abs(o.w) > W) { if (o.vw * o.w > 0) { this.bang(o, abs(o.vw)); o.vw *= -.16; } o.w = clamp(o.w, -W, W); } } }
  bang(o, v) { if (v > 1.4) this.G.emit('housebang', { id: o.id, p: this.out(new V3(o.u, o.h * .5, o.w)), k: min(1, v / 5) }); }
  // after his own step: he slides too, what slides pushes him, and he stays inside
  after(dt) {
    const G = this.G, H = G.hero; if (this.st !== 'shut' && !this.riding && !(this.st === 'flop' && this.t < .75)) return; const p = this.in(H.pos, c).clone(), R = .37, U = IN[0] - R, W = IN[1] - R; if (H.dead) return;
    if (abs(p.x) > 7 || abs(p.z) > 7 || abs(p.y) > 9) { this.set(ready(G) ? 'calm' : 'shake'); this.knock = 0; this.tip = undefined; this.caught = 0; this.dy = 0; return; }      // he is somewhere else: a saved game, or he started again
    // in the air he goes along with the room
    if (H.st !== 'ground') { this.at(H.pos, a).multiplyScalar(dt); H.pos.add(a); this.in(H.pos, p); }
    const S = this.slip ??= [0, 0], on = H.st === 'ground' && !H.dodge ? 1 : .3; S[0] += (this.lean.x * 13 * on - S[0] * 1.7) * dt; S[1] += (this.lean.z * 13 * on - S[1] * 1.7) * dt; p.x += S[0] * dt; p.z += S[1] * dt; p.x = clamp(p.x, -U, U); p.z = clamp(p.z, -W, W);
    for (const o of this.L) { if (p.y > o.h - .12 || p.y + 1.5 < 0) continue; const x = p.x - o.u, z = p.z - o.w, ox = o.hu + R - abs(x), oz = o.hw + R - abs(z); if (ox <= 0 || oz <= 0) continue; const side = ox < oz ? 0 : 1, s = sign(side ? z : x) || 1, v = side ? o.vw : o.vu, q = side ? 'z' : 'x', lim = side ? W : U, to = side ? o.w + s * (o.hw + R) : o.u + s * (o.hu + R); p[q] = clamp(to, -lim, lim);
      if (v * s > 2.7 && H.hp > 14 && G.hurt(6, this.out(a.set(o.u, .5, o.w)).clone(), 1.1)) G.emit('bumped', { id: o.id, p: H.pos.clone() });
      if (abs(p[q] - to) > .001) { if (side) { o.w = p.z - s * (o.hw + R); if (v * s > 0) o.vw = 0; } else { o.u = p.x - s * (o.hu + R); if (v * s > 0) o.vu = 0; } } else if (v * s > 0 && v * s > 3) { if (side) o.vw *= .985; else o.vu *= .985; } }
    // between two pieces: he and they give way by halves, so that nothing stands in him
    for (let n = 0; n < 6; n++) { let free = true; for (const o of this.L) { if (p.y > o.h - .12) continue; const x = p.x - o.u, z = p.z - o.w, ox = o.hu + R - abs(x), oz = o.hw + R - abs(z); if (ox < .02 || oz < .02) continue; free = false; if (ox < oz) { const s = sign(x) || 1; p.x = clamp(p.x + s * ox / 2, -U, U); o.u = clamp(o.u - s * ox * .55, -IN[0] + o.hu, IN[0] - o.hu); } else { const s = sign(z) || 1; p.z = clamp(p.z + s * oz / 2, -W, W); o.w = clamp(o.w - s * oz * .55, -IN[1] + o.hw, IN[1] - o.hw); } } if (free) break; }
    p.y = clamp(p.y, 0, this.roof ? SIZE.h - 1.55 : 60); if (p.y === 0 && H.st === 'air' && H.vel.y < -14) H.vel.y = -14; H.pos.copy(this.out(p)); this.put();
  }
}
